// MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
import React from 'react';
import type { CategoryRow, FilterState } from '../utils/metrics';

interface Props {
  items: CategoryRow[];
  filter: FilterState;
  onSort: (by: string) => void;
  onToggleCategory: (index: number) => void;
}

export default function CategoryBarChart({ items, filter, onSort, onToggleCategory }: Props) {
  const maxRev = Math.max(1, ...items.map(i => i.revenue));
  return (
    <section className="panel" data-testid="panel-bar">
      <div className="panel-head">
        <h3>品类营收排行（点击行联动筛选）</h3>
        <span className="panel-meta" data-testid="bar-count">{items.length} 个品类</span>
      </div>
      <div className="bar-legend-row">
        <span>排序字段：</span>
        {['revenue', 'orders', 'onTimeRate', 'avgOrderValue'].map(k => (
          <button
            key={k}
            type="button"
            data-testid={`bar-sort-${k}`}
            className={`mini-btn ${filter.sortBy === k ? 'active' : ''}`}
            onClick={() => onSort(k)}
          >
            {k === 'revenue' ? '营收' : k === 'orders' ? '订单' : k === 'onTimeRate' ? '准时率' : '客单价'}
          </button>
        ))}
      </div>
      <svg data-testid="category-bar-svg" viewBox="0 0 520 56" style={{ width: '100%', height: 56, marginBottom: 8 }} role="img" aria-label="品类营收柱状概览">
        {items.map((it, i) => { const bw = 480 / Math.max(1, items.length); const bh = Math.max(3, (it.revenue / maxRev) * 46); return <rect key={it.code} data-code={it.code} x={i * bw + 8} y={52 - bh} width={Math.max(6, bw - 10)} height={bh} rx="3" fill="#38bdf8" />; })}
      </svg>
      <div className="bar-list" data-testid="bar-list">
        {items.map(item => {
          const selected = filter.categories.includes(item.key);
          return (
            <button
              type="button"
              key={item.key}
              className={`bar-row ${selected ? 'selected' : ''}`}
              data-testid={`bar-row-${item.code}`}
              data-code={item.code}
              data-value={item.revenue}
              data-orders={item.orders}
              onClick={() => onToggleCategory(item.key)}
              aria-pressed={selected}
            >
              <span className="bar-name">{item.name}</span>
              <span className="bar-track">
                <span className="bar-fill" style={{ width: `${Math.max(0.5, (item.revenue / maxRev) * 100)}%` }} />
              </span>
              <span className="bar-value">¥{(item.revenue / 10000).toFixed(1)}万</span>
            </button>
          );
        })}
      </div>
      {items.length === 0 && <div className="empty-hint" data-testid="bar-empty">无匹配品类（搜索条件：{filter.search}）</div>}
    </section>
  );
}
