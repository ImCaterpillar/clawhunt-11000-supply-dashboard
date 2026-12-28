// MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
// Native SVG line chart with anomaly annotations and YoY/MoM reference hints.
import React from 'react';
import type { SeriesPoint } from '../utils/metrics';

interface Props {
  series: SeriesPoint[];
  anomalies: Record<string, { value: number; direction: string; z: number }>;
  showAnomalies: boolean;
  granularity: string;
}

export default function LineTrendChart({ series, anomalies, showAnomalies, granularity }: Props) {
  const W = 760, H = 300, padL = 78, padR = 24, padT = 26, padB = 48;
  const iw = W - padL - padR, ih = H - padT - padB;
  const maxV = Math.max(1, ...series.map(p => p.revenue));
  const niceMax = Math.ceil(maxV / 1000000) * 1000000 || 1000000;
  const n = series.length;
  const x = (i: number) => padL + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v: number) => padT + ih - (v / niceMax) * ih;
  const points = series.map((p, i) => `${x(i).toFixed(1)},${y(p.revenue).toFixed(1)}`).join(' ');
  const ticks = [0, 0.25, 0.5, 0.75, 1].map(t => ({ v: Math.round(niceMax * t), y: y(niceMax * t) }));
  const labelStep = Math.max(1, Math.ceil(n / 8));

  return (
    <section className="panel chart-panel" data-testid="panel-line">
      <div className="panel-head">
        <h3>营收趋势与异常标注</h3>
        <span className="panel-meta" data-testid="line-point-count">{n} 个{granularity === 'day' ? '日' : granularity === 'week' ? '周' : '月'}度桶</span>
      </div>
      <svg data-testid="line-trend-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="营收折线趋势图" style={{ width: '100%', height: 'auto' }}>
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {ticks.map((t, idx) => (
          <g key={idx}>
            <line x1={padL} x2={W - padR} y1={t.y} y2={t.y} className="grid-line" />
            <text x={padL - 8} y={t.y + 4} textAnchor="end" className="axis-label" fontSize="11">{(t.v / 10000).toFixed(0)}万</text>
          </g>
        ))}
        {n > 0 && <polygon points={`${padL},${padT + ih} ${points} ${W - padR},${padT + ih}`} fill="url(#areaFill)" />}
        {n > 0 && <polyline points={points} fill="none" stroke="#38bdf8" strokeWidth="2.5" data-testid="trend-polyline" />}
        {series.map((p, i) => {
          const an = anomalies[p.key];
          const isAn = showAnomalies && an;
          const stepOk = n <= 12 || i % labelStep === 0 || i === n - 1;
          return (
            <g key={p.key} data-testid={`point-${p.key}`} data-key={p.key} data-value={p.revenue}>
              <circle
                cx={x(i)} cy={y(p.revenue)} r={isAn ? 6 : 3}
                fill={isAn ? (an.direction === 'drop' ? '#ef4444' : '#f59e0b') : '#38bdf8'}
                stroke="#0f172a" strokeWidth="1.5"
                className={isAn ? `anomaly-dot ${an.direction}` : 'normal-dot'}
                data-anomaly={isAn ? 'true' : 'false'}
              />
              {isAn && (
                <g className="anomaly-annotation" data-testid={`anomaly-label-${p.key}`}>
                  <text x={x(i)} y={y(p.revenue) - 12} textAnchor="middle" fill={an.direction === 'drop' ? '#f87171' : '#fbbf24'} fontSize="10" fontWeight="700">
                    {an.direction === 'drop' ? '▼异常跌' : '▲异常峰'}
                  </text>
                  <title>{`${p.key} 异常值 ${p.revenue} (z=${an.z})`}</title>
                </g>
              )}
              {stepOk && (
                <text x={x(i)} y={H - 16} textAnchor="middle" className="axis-label" fontSize="10">{p.key.slice(5)}</text>
              )}
            </g>
          );
        })}
      </svg>
    </section>
  );
}
