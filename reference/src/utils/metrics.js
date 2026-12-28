// MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
// Pure metric & OLAP-style cross-filter functions (plain ESM JS shared by TS & Node tests).

export const DAY_MS = 86400000;

export function idxToDate(ds, idx) {
  return ds.dates[idx];
}

export function dateToIdx(ds, str) {
  return ds.dates.indexOf(str);
}

export function monthKey(dateStr) {
  return dateStr.slice(0, 7);
}

export function weekKey(dateStr) {
  const d = new Date(dateStr + 'T00:00:00Z');
  const day = (d.getUTCDay() + 6) % 7; // Monday=0
  const mon = new Date(d.getTime() - day * DAY_MS);
  return mon.toISOString().slice(0, 10);
}

export function bucketKey(dateStr, gran) {
  if (gran === 'month') return monthKey(dateStr);
  if (gran === 'week') return weekKey(dateStr);
  return dateStr;
}

export function emptyFilter(ds) {
  const lastDate = ds.dates[ds.dates.length - 1];
  const year = lastDate.slice(0, 4);
  return {
    regions: [], channels: [], categories: [],
    startDate: `${year}-01-01`,
    endDate: `${year}-12-31`,
    granularity: 'month',
    showAnomalies: true,
    anomalyOnly: false,
    search: '',
    sortBy: 'revenue',
    sortDir: 'desc'
  };
}

export function matchBase(row, f) {
  // row: [dayIdx, ri, ci, ki, rev, ord, onTime, so]
  if (f.regions.length && !f.regions.includes(row[1])) return false;
  if (f.channels.length && !f.channels.includes(row[2])) return false;
  if (f.categories.length && !f.categories.includes(row[3])) return false;
  return true;
}

export function filterRows(ds, f, opts = {}) {
  const s = dateToIdx(ds, f.startDate);
  const e = dateToIdx(ds, f.endDate);
  const lo = s < 0 ? 0 : s;
  const hi = e < 0 ? ds.dates.length - 1 : e;
  const anomalyBuckets = opts.anomalyBuckets || null;
  const out = [];
  for (const r of ds.rows) {
    if (r[0] < lo || r[0] > hi) continue;
    if (!matchBase(r, f)) continue;
    if (f.anomalyOnly && anomalyBuckets && !anomalyBuckets.has(bucketKey(ds.dates[r[0]], f.granularity))) continue;
    out.push(r);
  }
  return out;
}

export function filterRangeRows(ds, f, lo, hi) {
  const out = [];
  for (const r of ds.rows) {
    if (r[0] >= lo && r[0] <= hi && matchBase(r, f)) out.push(r);
  }
  return out;
}

export function sumMetrics(rows) {
  let revenue = 0, orders = 0, onTime = 0, stockout = 0;
  for (const r of rows) { revenue += r[4]; orders += r[5]; onTime += r[6]; stockout += r[7]; }
  return {
    revenue,
    orders,
    onTimeRate: orders ? round2(onTime / orders * 100) : 0,
    stockoutRate: orders ? round2(stockout / orders * 100) : 0,
    avgOrderValue: orders ? round2(revenue / orders) : 0
  };
}

export function round2(x) {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}

export function pctChange(cur, prev) {
  if (prev === null || prev === undefined || prev === 0) return null;
  return round2((cur - prev) / prev * 100);
}

export function computeKpis(ds, f) {
  const s = dateToIdx(ds, f.startDate), e = dateToIdx(ds, f.endDate);
  const curRows = filterRows(ds, { ...f, anomalyOnly: false });
  const cur = sumMetrics(curRows);
  const span = e - s + 1;
  const prevRows = s - span >= 0 ? filterRangeRows(ds, f, s - span, s - 1) : [];
  const prev = sumMetrics(prevRows);
  const yoyRows = s - 365 >= 0 ? filterRangeRows(ds, f, s - 365, e - 365) : [];
  const yoyBase = sumMetrics(yoyRows);
  const hasPrev = s - span >= 0;
  const hasYoy = s - 365 >= 0;
  return {
    ...cur,
    momRevenue: hasPrev ? pctChange(cur.revenue, prev.revenue) : null,
    yoyRevenue: hasYoy ? pctChange(cur.revenue, yoyBase.revenue) : null,
    momOrders: hasPrev ? pctChange(cur.orders, prev.orders) : null,
    yoyOrders: hasYoy ? pctChange(cur.orders, yoyBase.orders) : null,
    prevRevenue: prev.revenue,
    yoyRevenueBase: yoyBase.revenue,
    prevOnTimeRate: prev.onTimeRate,
    prevRowsCount: prevRows.length
  };
}

export function buildTimeSeries(ds, f) {
  const s = Math.max(0, dateToIdx(ds, f.startDate));
  const e = dateToIdx(ds, f.endDate);
  const buckets = new Map();
  for (let d = s; d <= e; d++) {
    const k = bucketKey(ds.dates[d], f.granularity);
    if (!buckets.has(k)) buckets.set(k, { key: k, revenue: 0, orders: 0, onTime: 0, stockout: 0 });
    const b = buckets.get(k);
    b._raw = true;
  }
  for (const r of ds.rows) {
    if (r[0] < s || r[0] > e || !matchBase(r, f)) continue;
    const k = bucketKey(ds.dates[r[0]], f.granularity);
    const b = buckets.get(k);
    if (b) { b.revenue += r[4]; b.orders += r[5]; b.onTime += r[6]; b.stockout += r[7]; }
  }
  return Array.from(buckets.values()).sort((a, b) => a.key.localeCompare(b.key)).map(b => ({
    key: b.key, revenue: b.revenue, orders: b.orders,
    onTimeRate: b.orders ? round2(b.onTime / b.orders * 100) : 0
  }));
}

function quantile(sorted, q) {
  if (!sorted.length) return 0;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function median(arr) {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function computeAnomalies(ds, f, series) {
  const pts = series || buildTimeSeries(ds, f);
  if (pts.length < 4) return { set: new Set(), detail: {}, bounds: { low: 0, high: 0 } };
  const vals = pts.map(p => p.revenue).sort((a, b) => a - b);
  const q1 = quantile(vals, 0.25), q3 = quantile(vals, 0.75);
  const iqr = q3 - q1;
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
  const low = iqr > 0 ? q1 - 1.5 * iqr : mean - 2.5 * sd;
  const high = iqr > 0 ? q3 + 1.5 * iqr : mean + 2.5 * sd;
  const allMed = median(pts.map(p => p.revenue));
  const dowOf = (key) => new Date((key.length === 10 ? key : key + '-01') + 'T00:00:00Z').getUTCDay();
  const set = new Set();
  const detail = {};
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    let peers = pts.filter((q, j) => j !== i && dowOf(q.key) === dowOf(p.key)).map(q => q.revenue);
    if (peers.length < 4) peers = pts.filter((_, j) => j !== i).map(q => q.revenue);
    const peerMed = peers.length ? median(peers) : allMed;
    const outsideIqr = p.revenue < low || p.revenue > high;
    const shockRatio = peerMed > 0 ? Math.abs(p.revenue - peerMed) / peerMed : 0;
    if (outsideIqr || shockRatio > 0.5) {
      set.add(p.key);
      detail[p.key] = {
        value: p.revenue, low: round2(low), high: round2(high),
        peerMedian: round2(peerMed),
        direction: p.revenue > (outsideIqr ? high : peerMed) ? 'surge' : 'drop',
        z: sd > 0 ? round2((p.revenue - mean) / sd) : 0
      };
    }
  }
  return { set, detail, bounds: { low: round2(low), high: round2(high) } };
}

export function aggregateCategories(ds, f) {
  const rows = filterRows(ds, { ...f, anomalyOnly: false });
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r[3])) map.set(r[3], []);
    map.get(r[3]).push(r);
  }
  let list = [];
  for (const [ki, rs] of map.entries()) {
    const m = sumMetrics(rs);
    list.push({
      key: ki, code: ds.categories[ki].code, name: ds.categories[ki].name,
      label: ds.categories[ki].name, ...m
    });
  }
  // Ensure categories with zero filtered rows still appear (for cross-filter consistency)
  if (list.length === 0) {
    list = ds.categories.map((c, ki) => ({ key: ki, code: c.code, name: c.name, label: c.name, revenue: 0, orders: 0, onTimeRate: 0, stockoutRate: 0, avgOrderValue: 0 }));
  }
  return searchAndSort(list, f, ['name', 'code', 'label']);
}

export function searchAndSort(list, f, searchFields = ['name']) {
  const q = (f.search || '').trim().toLowerCase();
  let out = q ? list.filter(item => searchFields.some(k => String(item[k] ?? '').toLowerCase().includes(q))) : list.slice();
  const dir = f.sortDir === 'asc' ? 1 : -1;
  const by = f.sortBy || 'revenue';
  out.sort((a, b) => {
    const va = a[by] ?? 0, vb = b[by] ?? 0;
    if (typeof va === 'string') return String(va).localeCompare(String(vb), 'zh-CN') * dir;
    return (va - vb) * dir;
  });
  return out;
}

export function buildHeatmap(ds, f) {
  // 5 regions x 12 months (months present in selected range for region metric)
  const s = Math.max(0, dateToIdx(ds, f.startDate));
  const e = Math.min(ds.dates.length - 1, dateToIdx(ds, f.endDate));
  const months = new Set();
  for (let d = s; d <= e; d++) months.add(monthKey(ds.dates[d]));
  const mKeys = Array.from(months).sort();
  const cellMap = new Map();
  for (const r of ds.rows) {
    if (r[0] < s || r[0] > e) continue;
    if (f.channels.length && !f.channels.includes(r[2])) continue;
    if (f.categories.length && !f.categories.includes(r[3])) continue;
    if (f.regions.length && !f.regions.includes(r[1])) continue;
    const mk = monthKey(ds.dates[r[0]]);
    const k = r[1] + '|' + mk;
    cellMap.set(k, (cellMap.get(k) || 0) + r[4]);
  }
  const cells = [];
  let max = 1;
  for (let ri = 0; ri < ds.regions.length; ri++) {
    for (const mk of mKeys) {
      const v = cellMap.get(ri + '|' + mk) || 0;
      if (v > max) max = v;
      cells.push({ regionIndex: ri, region: ds.regions[ri], month: mk, value: v });
    }
  }
  return { rows: ds.regions.map((_, i) => i), cols: mKeys, cells, max };
}

export const CSV_HEADERS = ['date_bucket', 'revenue', 'orders', 'on_time_rate_pct', 'stockout_rate_pct'];

export function buildCsvRows(ds, f) {
  const rows = filterRows(ds, f);
  const agg = new Map();
  for (const r of rows) {
    const k = bucketKey(ds.dates[r[0]], f.granularity);
    if (!agg.has(k)) agg.set(k, []);
    agg.get(k).push(r);
  }
  const lines = [CSV_HEADERS.join(',')];
  const keys = Array.from(agg.keys()).sort();
  for (const k of keys) {
    const m = sumMetrics(agg.get(k));
    lines.push([k, m.revenue, m.orders, m.onTimeRate.toFixed(2), m.stockoutRate.toFixed(2)].join(','));
  }
  return lines;
}

export function buildCsv(ds, f) {
  return '﻿' + buildCsvRows(ds, f).join('\r\n');
}

export function formatMoney(n) {
  return Number(n || 0).toLocaleString('en-US');
}
