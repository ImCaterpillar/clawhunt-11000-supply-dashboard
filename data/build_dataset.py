# -*- coding: utf-8 -*-
# MIT License - Copyright (c) 2026 ClawHunt #11000 Contributors
# Deterministic synthetic supply-chain dataset generator (no external deps).
import json, math, random, hashlib
from pathlib import Path
from datetime import date, timedelta

SEED = 202602188
REGIONS = ["华东", "华南", "华北", "西南", "西北"]
CHANNELS = ["直营", "经销", "电商", "跨境"]
CATEGORIES = [
    {"code": "C01", "name": "精密轴承"},
    {"code": "C02", "name": "伺服电机"},
    {"code": "C03", "name": "工业传感器"},
    {"code": "C04", "name": "铝合金型材"},
    {"code": "C05", "name": "特种包装箱"},
    {"code": "C06", "name": "锂电电芯"},
]
START = date(2024, 1, 1)
DAYS = 731  # 2024-01-01 .. 2025-12-31 inclusive


def build():
    rng = random.Random(SEED)
    base_rev = [42000, 68000, 51000, 76000, 33000, 95000]
    region_mult = [1.35, 1.20, 1.10, 0.85, 0.70]
    channel_mult = [1.15, 1.25, 1.30, 0.90]
    rows = []
    for i in range(DAYS):
        d = START + timedelta(days=i)
        dow, m = d.weekday(), d.month
        weekend = 0.62 if dow >= 5 else 1.0
        season = 1.0 + 0.12 * math.sin((m - 2) / 12.0 * 2 * math.pi)
        q4_push = 1.22 if (m in (11, 12)) else 1.0
        year_growth = 1.16 if d.year == 2025 else 1.0
        for ri, r in enumerate(REGIONS):
            for ci, c in enumerate(CHANNELS):
                for ki in range(len(CATEGORIES)):
                    noise = rng.uniform(0.88, 1.12)
                    promo = 1.45 if (d.month in (6, 11) and 15 <= d.day <= 18) else 1.0
                    shock = 1.0
                    if date(2025, 8, 11) <= d <= date(2025, 8, 16) and r == "华南":
                        shock = 0.28
                    if date(2025, 5, 19) <= d <= date(2025, 5, 24) and r == "华东" and c == "跨境":
                        shock = 2.85
                    if date(2025, 10, 9) <= d <= date(2025, 10, 12) and r == "华北" and ki == 5:
                        shock = 3.2
                    rev = int(round(base_rev[ki] * region_mult[ri] * channel_mult[ci] * weekend * season * q4_push * year_growth * noise * promo * shock / 120.0))
                    ord_cnt = max(3, int(round(rev / (650 + ki * 90) * rng.uniform(0.92, 1.08))))
                    on_time = max(0, int(round(ord_cnt * rng.uniform(0.90, 0.985) * (0.62 if shock < 0.5 else 1.0))))
                    so = min(ord_cnt, int(round(ord_cnt * rng.uniform(0.008, 0.045) * (3.8 if shock < 0.5 else (0.3 if shock > 1.5 else 1.0)))))
                    rows.append([i, ri, ci, ki, rev, ord_cnt, min(on_time, ord_cnt), so])
    dates = [(START + timedelta(days=i)).isoformat() for i in range(DAYS)]
    return {
        "meta": {
            "id": 11000, "scene": "供应链", "code": "#02188", "seed": SEED,
            "start": dates[0], "end": dates[-1], "days": DAYS,
            "generator": "data/build_dataset.py", "license": "MIT",
            "note": "All data is synthetic and generated offline from a fixed PRNG seed."
        },
        "regions": REGIONS, "channels": CHANNELS, "categories": CATEGORIES,
        "dates": dates, "rows": rows,
        "row_schema": ["day_index", "region_index", "channel_index", "category_index", "revenue", "orders", "on_time_orders", "stockout_orders"]
    }


def write_svg_asset(ds, out):
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="960" height="300" viewBox="0 0 960 300" font-family="sans-serif">',
             '<rect width="960" height="300" fill="#0f172a"/>',
             '<text x="28" y="44" fill="#f8fafc" font-size="22" font-weight="700">供应链多维运营数据驾驶舱 · 数据口径与维度结构 (#02188)</text>']
    for i, r in enumerate(ds["regions"]):
        x = 40 + i * 180
        parts.append(f'<rect x="{x}" y="80" width="160" height="52" rx="8" fill="#1e293b" stroke="#38bdf8"/>')
        parts.append(f'<text x="{x+80}" y="112" text-anchor="middle" fill="#e2e8f0" font-size="16">{r}大区</text>')
    for j, c in enumerate(ds["categories"]):
        y = 160 + (j // 3) * 56
        x = 40 + (j % 3) * 300
        parts.append(f'<rect x="{x}" y="{y}" width="280" height="44" rx="6" fill="#172554" stroke="#60a5fa"/>')
        parts.append(f'<text x="{x+140}" y="{y+27}" text-anchor="middle" fill="#bfdbfe" font-size="15">{c["code"]} · {c["name"]}</text>')
    parts.append('</svg>')
    Path(out).write_text("\n".join(parts), encoding="utf-8")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    ds = build()
    raw = json.dumps(ds, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    (root / "data" / "metrics_seed.json").write_bytes(raw)
    ref_data = root / "reference" / "src" / "data"
    ref_data.mkdir(parents=True, exist_ok=True)
    (ref_data / "metrics_seed.json").write_bytes(raw)
    write_svg_asset(ds, root / "assets" / "dimension_map.svg")
    print(f"seed_sha256={hashlib.sha256(raw).hexdigest()} rows={len(ds['rows'])} bytes={len(raw)}")
