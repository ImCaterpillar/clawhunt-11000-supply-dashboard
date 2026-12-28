// MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
import React from 'react';
import type { FilterState } from '../utils/metrics';
import { dataset } from '../store/filterStore';

interface Props {
  filter: FilterState;
  dark: boolean;
  onToggleDark: () => void;
  dispatch: (a: any) => void;
}

export default function FilterToolbar({ filter, dark, onToggleDark, dispatch }: Props) {
  return (
    <section className="toolbar panel" data-testid="filter-toolbar" aria-label="复合筛选工具栏">
      <div className="toolbar-top">
        <div className="chip-group" role="group" aria-label="大区筛选" data-testid="filter-region">
          <span className="chip-label">大区</span>
          {dataset.regions.map((r, i) => (
            <button key={r} type="button" data-testid={`region-btn-${i}`}
              className={`chip ${filter.regions.includes(i) ? 'active' : ''}`}
              aria-pressed={filter.regions.includes(i)}
              onClick={() => dispatch({ type: 'toggleRegion', index: i })}>{r}</button>
          ))}
        </div>
        <div className="chip-group" role="group" aria-label="渠道筛选" data-testid="filter-channel">
          <span className="chip-label">渠道</span>
          {dataset.channels.map((c, i) => (
            <button key={c} type="button" data-testid={`channel-btn-${i}`}
              className={`chip ${filter.channels.includes(i) ? 'active' : ''}`}
              aria-pressed={filter.channels.includes(i)}
              onClick={() => dispatch({ type: 'toggleChannel', index: i })}>{c}</button>
          ))}
        </div>
      </div>

      <div className="toolbar-mid">
        <div className="field">
          <label htmlFor="start-date">开始日期</label>
          <input id="start-date" data-testid="start-date" type="date" min="2024-01-01" max="2025-12-31"
            value={filter.startDate} onChange={e => dispatch({ type: 'setDate', field: 'startDate', value: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="end-date">结束日期</label>
          <input id="end-date" data-testid="end-date" type="date" min="2024-01-01" max="2025-12-31"
            value={filter.endDate} onChange={e => dispatch({ type: 'setDate', field: 'endDate', value: e.target.value })} />
        </div>
        <div className="seg-group" role="group" aria-label="时间粒度">
          {(['day', 'week', 'month'] as const).map(g => (
            <button key={g} type="button" data-testid={g === 'day' ? 'granularity-day' : g === 'month' ? 'granularity-month' : 'gran-week'} data-alias={`gran-${g}`}
              className={`seg-btn ${filter.granularity === g ? 'active' : ''}`}
              aria-pressed={filter.granularity === g}
              onClick={() => dispatch({ type: 'setGranularity', value: g })}>{g === 'day' ? '日' : g === 'week' ? '周' : '月'}</button>
          ))}
        </div>
        <label className="switch-label">
          <input type="checkbox" data-testid="toggle-anomalies" checked={filter.showAnomalies}
            onChange={e => dispatch({ type: 'setShowAnomalies', value: e.target.checked })} />
          异常点标注
        </label>
        <label className="switch-label">
          <input type="checkbox" data-testid="toggle-anomaly-only" checked={filter.anomalyOnly}
            onChange={e => dispatch({ type: 'setAnomalyOnly', value: e.target.checked })} />
          仅看异常桶
        </label>
        <button type="button" className="btn-secondary" data-testid="dark-toggle" aria-pressed={dark}
          onClick={onToggleDark}>{dark ? '☀ 浅色模式' : '🌙 暗色模式'}</button>
      </div>

      <div className="toolbar-bot">
        <input type="search" placeholder="搜索品类名称 / 编码（如 锂电 / C06）..." aria-label="搜索品类"
          data-testid="category-search" className="search-input" value={filter.search}
          onChange={e => dispatch({ type: 'setSearch', value: e.target.value })} />
        <label className="field-inline">排序
          <select data-testid="sort-select" aria-label="排序字段" value={filter.sortBy}
            onChange={e => dispatch({ type: 'setSortBy', value: e.target.value })}>
            <option value="revenue">营收额</option>
            <option value="orders">订单量</option>
            <option value="onTimeRate">准时交付率</option>
            <option value="avgOrderValue">客单价</option>
            <option value="name">品类名称</option>
          </select>
        </label>
        <select data-testid="sort-dir-select" aria-label="排序方向" value={filter.sortDir}
          onChange={e => dispatch({ type: 'setSortDir', value: e.target.value as 'asc' | 'desc' })}>
          <option value="desc">降序</option>
          <option value="asc">升序</option>
        </select>
        <button type="button" className="btn-secondary" data-testid="reset-btn"
          onClick={() => dispatch({ type: 'reset' })}>重置筛选</button>
      </div>
    </section>
  );
}
