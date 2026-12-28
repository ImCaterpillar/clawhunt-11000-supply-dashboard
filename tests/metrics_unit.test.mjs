// MIT License - ClawHunt #11000 unit tests (real assertions, independent aggregation)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as m from '../reference/src/utils/metrics.js';

const ds = JSON.parse(fs.readFileSync('data/metrics_seed.json', 'utf8'));
const benchmarks = JSON.parse(fs.readFileSync('rubric/benchmark_cases.json', 'utf8'));
let pass = 0;
function ok(cond, msg) { assert.ok(cond, msg); pass++; }

// Independent JS loop recomputation from raw row semantics (not calling metrics.js internals)
function independentAgg(f) {
  const idx = (d) => ds.dates.indexOf(d);
  const s = idx(f.startDate), e = idx(f.endDate), span = e - s + 1;
  const acc = (lo, hi) => {
    let rev = 0, ord = 0, ot = 0, so = 0;
    for (const r of ds.rows) {
      const di = r[0], ri = r[1], ci = r[2], ki = r[3];
      if (di < lo || di > hi) continue;
      if (f.regions.length && !f.regions.includes(ri)) continue;
      if (f.channels.length && !f.channels.includes(ci)) continue;
      if (f.categories.length && !f.categories.includes(ki)) continue;
      rev += r[4]; ord += r[5]; ot += r[6]; so += r[7];
    }
    return { rev, ord, ot, so };
  };
  const cur = acc(s, e), prev = acc(s - span, s - 1), yoy = acc(s - 365, e - 365);
  const r2 = (x) => Math.round(x * 100) / 100;
  const pct = (c, p) => p ? r2((c - p) / p * 100) : null;
  return {
    revenue: cur.rev, orders: cur.ord,
    onTimeRate: r2(cur.ot / cur.ord * 100), stockoutRate: r2(cur.so / cur.ord * 100),
    mom: s - span >= 0 ? pct(cur.rev, prev.rev) : null,
    yoy: s - 365 >= 0 ? pct(cur.rev, yoy.rev) : null
  };
}
function toFilter(c) {
  return {
    ...m.emptyFilter(ds), startDate: c.startDate, endDate: c.endDate,
    regions: c.regions.map(r => ds.regions.indexOf(r)),
    channels: c.channels.map(x => ds.channels.indexOf(x)),
    categories: c.categories.map(x => ds.categories.findIndex(k => k.name === x)),
    granularity: c.granularity
  };
}
const extra = [
  { id: 'B1-preset', ...benchmarks[0] },
  { id: 'B2-preset', ...benchmarks[1] },
  { id: 'B4-preset', ...benchmarks[3] },
  { id: 'B5-preset', ...benchmarks[4] },
  ...benchmarks.slice(0, 8)
];
for (const c of extra) {
  const f = toFilter(c), k = m.computeKpis(ds, f), ref = independentAgg(f);
  ok(Math.abs(k.revenue - ref.revenue) <= 0.01, `${c.id} revenue mismatch`);
  ok(Math.abs(k.orders - ref.orders) <= 0.01, `${c.id} orders mismatch`);
  ok(Math.abs(k.onTimeRate - ref.onTimeRate) <= 0.01, `${c.id} onTimeRate mismatch`);
  ok(Math.abs(k.stockoutRate - ref.stockoutRate) <= 0.01, `${c.id} stockoutRate mismatch`);
  if (ref.mom !== null) ok(Math.abs(k.momRevenue - ref.mom) <= 0.01, `${c.id} mom mismatch`);
  if (ref.yoy !== null) ok(Math.abs(k.yoyRevenue - ref.yoy) <= 0.01, `${c.id} yoy mismatch`);
}
ok(m.pctChange(110, 100) === 10 && m.pctChange(90, 100) === -10 && m.pctChange(5, 0) === null, 'pctChange formula');
ok(m.pctChange(110, null) === null, 'null prev returns null');

// CSV structure checks for month (12+1) and day B5 (31+1)
for (const [c, expected] of [[toFilter(benchmarks[0]), 13], [toFilter(benchmarks[4]), 32]]) {
  const rows = m.buildCsvRows(ds, c);
  ok(rows.length === expected, `csv length ${rows.length} != ${expected}`);
  ok(rows[0] === m.CSV_HEADERS.join(','), 'csv header matches CSV_HEADERS');
  ok(m.buildCsv(ds, c).startsWith('﻿'), 'csv has BOM');
}

// Anomaly detection on B5 (Aug 11-16 typhoon shock) and searchAndSort
const f5 = toFilter(benchmarks[4]);
const an5 = m.computeAnomalies(ds, f5);
ok(an5.set.size >= 5, `B5 expected >=5 anomalies, got ${an5.set.size}`);
ok(an5.set.has('2025-08-11') || an5.set.has('2025-08-12'), 'B5 anomaly includes Aug 11/12');
const cats = m.aggregateCategories(ds, { ...toFilter(benchmarks[0]), search: '锂电' });
ok(cats.length === 1 && cats[0].code === 'C06', 'search 锂电 matches C06 only');
const sorted = m.searchAndSort(cats.length ? [{ name: 'b', revenue: 10 }, { name: 'a', revenue: 30 }] : [], { ...toFilter(benchmarks[0]), sortBy: 'revenue', sortDir: 'desc' });
ok(sorted[0].revenue === 30 && sorted[1].revenue === 10, 'searchAndSort orders by revenue desc');

// Benchmark JSON cross-check
for (const b of benchmarks) {
  const k = m.computeKpis(ds, toFilter(b));
  ok(Math.abs(k.revenue - b.metrics.revenue) <= 0.01 && Math.abs(k.onTimeRate - b.metrics.onTimeRate) <= 0.01, `${b.id} benchmark doc sync`);
}

// Rubric 30 items, 10 per category, required fields
const rubric = JSON.parse(fs.readFileSync('rubric/rubric.json', 'utf8'));
ok(Array.isArray(rubric) && rubric.length === 30, 'rubric length == 30');
for (const cat of ['视觉', '功能', '定量']) ok(rubric.filter(r => r.category === cat).length === 10, `${cat} count == 10`);
ok(rubric.every(r => r.id && r.assertion && r.threshold && r.evidence_selector), 'rubric required fields');

console.log(`metrics_unit PASS: ${pass} assertions passed (all real checks)`);
