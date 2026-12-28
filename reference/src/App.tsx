// MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
import React, { useMemo, useReducer, useState, useEffect } from 'react';
import { dataset, filterReducer } from './store/filterStore';
import { emptyFilter, computeKpis, buildTimeSeries, computeAnomalies, aggregateCategories, buildHeatmap, buildCsv, buildCsvRows } from './utils/metrics';
import type { FilterState } from './utils/metrics';
import KpiCards from './components/KpiCards';
import LineTrendChart from './components/LineTrendChart';
import CategoryBarChart from './components/CategoryBarChart';
import HeatmapMatrix from './components/HeatmapMatrix';
import FilterToolbar from './components/FilterToolbar';

const PRESETS: { id: string; label: string; partial: Partial<FilterState> }[] = [
  { id: 'B1', label: 'B1 全国月度', partial: { regions: [], channels: [], categories: [], startDate: '2025-01-01', endDate: '2025-12-31', granularity: 'month', search: '' } },
  { id: 'B2', label: 'B2 华东华南·直营电商', partial: { regions: [0, 1], channels: [0, 2], categories: [], startDate: '2025-01-01', endDate: '2025-12-31', granularity: 'month', search: '' } },
  { id: 'B4', label: 'B4 西南西北·锂电日度', partial: { regions: [3, 4], channels: [], categories: [5], startDate: '2025-01-01', endDate: '2025-12-31', granularity: 'day', search: '' } },
  { id: 'B5', label: 'B5 华南台风8月', partial: { regions: [1], channels: [], categories: [], startDate: '2025-08-01', endDate: '2025-08-31', granularity: 'day', search: '' } }
];

export default function App() {
  const [filter, dispatch] = useReducer(filterReducer, undefined, () => emptyFilter(dataset));
  const [dark, setDark] = useState(true);
  useEffect(() => {
    document.documentElement.classList.toggle('light-mode', !dark);
  }, [dark]);

  const kpi = useMemo(() => computeKpis(dataset, filter), [filter]);
  const fullSeries = useMemo(() => buildTimeSeries(dataset, { ...filter, anomalyOnly: false }), [filter]);
  const anom = useMemo(() => computeAnomalies(dataset, { ...filter, anomalyOnly: false }, fullSeries), [filter, fullSeries]);
  const series = useMemo(() => {
    if (!filter.anomalyOnly) return fullSeries;
    return fullSeries.filter(p => anom.set.has(p.key));
  }, [filter.anomalyOnly, fullSeries, anom]);
  const cats = useMemo(() => aggregateCategories(dataset, filter), [filter]);
  const hm = useMemo(() => buildHeatmap(dataset, filter), [filter]);
  const csvRows = useMemo(() => buildCsvRows(dataset, filter), [filter]);

  const downloadCsv = () => {
    const text = buildCsv(dataset, filter);
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `supply_metrics_${filter.startDate}_${filter.endDate}_${filter.granularity}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const activeCount = filter.regions.length + filter.channels.length + filter.categories.length + (filter.search ? 1 : 0);

  return (
    <div className="app-shell" data-testid="app-root" data-scene="供应链" data-theme={dark ? 'dark' : 'light'}>
      <header className="app-header">
        <div>
          <div className="eyebrow">ClawHunt #11000 · 供应链 Visual Coding #02188</div>
          <h1>供应链多维运营数据驾驶舱</h1>
          <p className="subtitle">确定性合成数据 · OLAP 交叉筛选 · 原生 SVG 自研图表 · 同比/环比与异常自动标注</p>
        </div>
        <div className="header-actions">
          <div className="preset-group" role="group" aria-label="基准筛选预设">
            {PRESETS.map(p => (
              <button key={p.id} type="button" className="preset-btn" data-testid={`preset-${p.id}`}
                onClick={() => dispatch({ type: 'applyPreset', partial: p.partial })}>{p.label}</button>
            ))}
          </div>
          <button type="button" className="btn-primary" data-testid="export-csv-btn" onClick={downloadCsv}>
            ⬇ 导出 CSV ({csvRows.length - 1} 桶)
          </button>
        </div>
      </header>

      <FilterToolbar filter={filter} dark={dark} onToggleDark={() => setDark(d => !d)} dispatch={dispatch} />

      <div className="status-strip" data-testid="status-strip">
        <span data-testid="active-filter-count">激活维度数: {activeCount}</span>
        <span>区间: {filter.startDate} ~ {filter.endDate}</span>
        <span data-testid="anomaly-count">识别异常桶: {anom.set.size}</span><span data-testid="csv-row-count">CSV 行数(含表头): {csvRows.length}</span>
        <span>粒度: {filter.granularity}</span>
      </div>

      <KpiCards kpi={kpi} />

      <div className="grid-main">
        <LineTrendChart series={series} anomalies={anom.detail} showAnomalies={filter.showAnomalies} granularity={filter.granularity} />
        <CategoryBarChart
          items={cats}
          filter={filter}
          onSort={(by) => {
            if (filter.sortBy === by) dispatch({ type: 'setSortDir', value: filter.sortDir === 'desc' ? 'asc' : 'desc' });
            else dispatch({ type: 'setSortBy', value: by });
          }}
          onToggleCategory={(idx) => dispatch({ type: 'toggleCategory', index: idx })}
        />
      </div>

      <HeatmapMatrix hm={hm} selectedRegions={filter.regions} onToggleRegion={(idx) => dispatch({ type: 'toggleRegion', index: idx })} />

      <footer className="app-footer">
        数据范围 {dataset.dates[0]} 至 {dataset.dates[dataset.dates.length - 1]} · 固定随机种子 {String(dataset.meta.seed)} · MIT License · 全部数据离线合成，无真实客户隐私
      </footer>
    </div>
  );
}
