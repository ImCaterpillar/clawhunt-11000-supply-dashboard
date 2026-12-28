import React, { useMemo, useState } from 'react';
import seed from '../../data/metrics_seed.json';

type Row = number[];
const ds = seed as unknown as { dates: string[]; regions: string[]; categories: { code: string; name: string }[]; rows: Row[] };

// Starter 骨架：已实现数据加载与月度汇总占位，大区/渠道交叉筛选与图表由解题者补全。
export default function App() {
  const [region, setRegion] = useState<number | 'all'>('all');
  const months = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of ds.rows) {
      if (region !== 'all' && r[1] !== region) continue;
      const mk = ds.dates[r[0]].slice(0, 7);
      if (mk.startsWith('2025-')) map.set(mk, (map.get(mk) || 0) + r[4]);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [region]);
  return (
    <main style={{ fontFamily: 'sans-serif', padding: 24 }} data-testid="starter-root">
      <h1>供应链数据看板（Starter 骨架）</h1>
      <label>大区：
        <select value={String(region)} onChange={e => setRegion(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
          <option value="all">全部</option>
          {ds.regions.map((r, i) => <option key={r} value={i}>{r}</option>)}
        </select>
      </label>
      <ul>
        {months.map(([m, rev]) => <li key={m}>{m}：营收 ¥{rev.toLocaleString()}</li>)}
      </ul>
    </main>
  );
}
