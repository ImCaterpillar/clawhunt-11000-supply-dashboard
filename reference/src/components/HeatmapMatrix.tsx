// MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
import React from 'react';

interface Props {
  hm: { rows: number[]; cols: string[]; cells: { regionIndex: number; region: string; month: string; value: number }[]; max: number };
  selectedRegions: number[];
  onToggleRegion: (idx: number) => void;
}

export const DARK_STOPS = [[30, 58, 138], [14, 165, 233], [250, 204, 21]];

export function colorFor(ratio: number) {
  const r = Math.max(0, Math.min(1, ratio));
  const stops = DARK_STOPS;
  const seg = r < 0.5 ? 0 : 1;
  const t = r < 0.5 ? r * 2 : (r - 0.5) * 2;
  const c = stops[seg].map((v, i) => Math.round(v + (stops[seg + 1][i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

export default function HeatmapMatrix({ hm, selectedRegions, onToggleRegion }: Props) {
  const max = Math.max(1, hm.max);
  const cols = hm.cols.length ? hm.cols : ['2025-01'];
  const lookup = new Map(hm.cells.map(c => [`${c.regionIndex}|${c.month}`, c.value]));
  const names = ['华东', '华南', '华北', '西南', '西北'];
  return (
    <section className="panel" data-testid="panel-heatmap">
      <div className="panel-head">
        <h3>大区 × 月份履约热力矩阵</h3>
        <div className="heat-legend" data-testid="heatmap-legend" aria-label="连续色阶图例">
          <svg data-testid="heatmap-svg" viewBox="0 0 160 18" style={{ width: 130, height: 16 }} aria-label="连续热力色阶"><defs><linearGradient id="hmGrad"><stop offset="0%" stopColor="#1e3a8a" /><stop offset="50%" stopColor="#0ea5e9" /><stop offset="100%" stopColor="#facc15" /></linearGradient></defs><rect x="0" y="2" width="160" height="14" rx="5" fill="url(#hmGrad)" /></svg>
          <span>低</span>
          <span className="legend-gradient" style={{ background: 'linear-gradient(90deg, rgb(30,58,138), rgb(14,165,233), rgb(250,204,21))' }} />
          <span>高 (¥{(max / 10000).toFixed(0)}万)</span>
        </div>
      </div>
      <div className="heatmap-wrap">
        <table className="heatmap-table" data-testid="heatmap-table">
          <thead>
            <tr>
              <th>大区</th>
              {cols.map(m => <th key={m}>{m.slice(5)}月</th>)}
            </tr>
          </thead>
          <tbody>
            {hm.rows.map(ri => {
              const active = selectedRegions.length === 0 || selectedRegions.includes(ri);
              return (
                <tr key={ri} className={active ? '' : 'row-dim'} data-testid={`heat-row-${ri}`}>
                  <td>
                    <button type="button" className="region-link" onClick={() => onToggleRegion(ri)} data-testid={`heat-region-btn-${ri}`}>
                      {selectedRegions.includes(ri) ? '● ' : ''}{names[ri]}
                    </button>
                  </td>
                  {cols.map(m => {
                    const v = lookup.get(`${ri}|${m}`) || 0;
                    return (
                      <td
                        key={m}
                        className="heat-cell"
                        data-testid={`heat-cell-${ri}-${m}`}
                        data-region={ri}
                        data-month={m}
                        data-value={v}
                        style={{ backgroundColor: colorFor(v / max) }}
                        title={`${names[ri]} ${m}: ¥${v.toLocaleString('en-US')}`}
                      >
                        <span className="heat-cell-text">{(v / 10000).toFixed(0)}</span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
