// MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
import React from 'react';
import type { KpiSummary } from '../utils/metrics';
import { formatMoney } from '../utils/metrics';

interface Props { kpi: KpiSummary }

function ChangeBadge({ value, label, testId }: { value: number | null; label: string; testId: string }) {
  if (value === null) {
    return <span className="change-badge neutral" data-testid={testId}>{label} --</span>;
  }
  const cls = value > 0 ? 'up-pos' : value < 0 ? 'down-neg' : 'neutral';
  const sign = value > 0 ? '+' : '';
  return (
    <span className={`change-badge ${cls}`} data-testid={testId} data-value={value}>
      {label} {sign}{value.toFixed(2)}%
    </span>
  );
}

export default function KpiCards({ kpi }: Props) {
  return (
    <section className="kpi-grid" data-testid="kpi-cards" aria-label="核心指标卡片">
      <article className="kpi-card" data-testid="kpi-revenue" data-revenue={kpi.revenue}>
        <div className="kpi-title">营业收入（万元折算口径：元）</div>
        <div className="kpi-value revenue-value" data-testid="kpi-revenue-value">¥{formatMoney(kpi.revenue)}</div>
        <div className="kpi-badges">
          <ChangeBadge value={kpi.momRevenue} label="环比" testId="kpi-revenue-mom" />
          <ChangeBadge value={kpi.yoyRevenue} label="同比" testId="kpi-revenue-yoy" />
        </div>
      </article>
      <article className="kpi-card" data-testid="kpi-orders" data-orders={kpi.orders}>
        <div className="kpi-title">订单履约量（单）</div>
        <div className="kpi-value" data-testid="kpi-orders-value">{formatMoney(kpi.orders)}</div>
        <div className="kpi-badges">
          <ChangeBadge value={kpi.momOrders} label="环比" testId="kpi-orders-mom" />
          <ChangeBadge value={kpi.yoyOrders} label="同比" testId="kpi-orders-yoy" />
        </div>
      </article>
      <article className="kpi-card" data-testid="kpi-ontime">
        <div className="kpi-title">准时交付率 OTD</div>
        <div className="kpi-value accent-cyan" data-testid="kpi-ontime-value">{kpi.onTimeRate.toFixed(2)}%</div>
        <div className="kpi-sub">上期基准 {kpi.prevOnTimeRate.toFixed(2)}%</div>
      </article>
      <article className="kpi-card" data-testid="kpi-stockout">
        <div className="kpi-title">缺货率 / 平均客单价</div>
        <div className="kpi-value accent-amber" data-testid="kpi-stockout-value">{kpi.stockoutRate.toFixed(2)}%</div>
        <div className="kpi-sub">客单价 ¥{formatMoney(kpi.avgOrderValue)}</div>
      </article>
    </section>
  );
}
