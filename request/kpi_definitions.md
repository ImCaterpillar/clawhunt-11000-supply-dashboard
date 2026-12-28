# KPI 与指标口径定义（#11000 供应链驾驶舱）

以下口径同时适用于 `reference/src/utils/metrics.js`、页面卡片、`rubric/metric_reference.md` 与 `tests/metrics_unit.test.mjs`。所有金额单位为元（页面品类条与热力格以万元缩写显示，KPI 主值显示精确元值千分位）。

| 指标 | 公式 | 精度与边界 |
| --- | --- | --- |
| revenue（营业收入） | 筛选区间内 `sum(row[4])` | 整数元，千分位展示；区间含起止当日 |
| orders（订单量） | `sum(row[5])` | 整数单 |
| onTimeRate（准时交付率 OTD） | `round2(on_time_orders / orders * 100)` | `orders == 0` 时为 0；按订单量加权，非简单日均 |
| stockoutRate（缺货率） | `round2(stockout_orders / orders * 100)` | `orders == 0` 时为 0；CSV 中以两位小数输出 |
| avgOrderValue（客单价） | `round2(revenue / orders)` | `orders == 0` 时为 0 |

## 环比与同比（基期对齐）
- 设当前区间 `[s, e]`（日期索引闭区间），跨度 `span = e - s + 1`。
- 环比基期：紧邻前一段等长窗口 `[s - span, s - 1]`，仅当 `s - span >= 0` 时存在，否则 `momRevenue` / `momOrders` 为 `null`（UI 显示 `--`）。
- 同比基期：`[s - 365, e - 365]`，仅当 `s - 365 >= 0` 时存在，否则为 `null`。
- 变化率：`round2((cur - prev) / prev * 100)`，`prev == 0` 时返回 `null`。同比/环比基期聚合遵循相同大区/渠道/品类过滤（不受异常桶开关影响）。

## 时间桶与导出
- `day`：桶键 `YYYY-MM-DD`；`week`：桶键为该周周一日期 `YYYY-MM-DD`（ISO 周一为一周起点，跨年周归到其周一所在日期）；`month`：桶键 `YYYY-MM`。
- `buildCsvRows` 行数 = 筛选后非空时间桶数 + 1（表头 `CSV_HEADERS` = `date_bucket,revenue,orders,on_time_rate_pct,stockout_rate_pct`）；`buildCsv` 添加 UTF-8 BOM 与 CRLF 换行。

## 异常桶检测（computeAnomalies）
1. 序列桶数 < 4 时不判异常。
2. 全局 IQR 界：Q1 - 1.5×IQR ~ Q3 + 1.5×IQR（IQR 为 0 时退化为 mean ± 2.5×SD）。
3. 同星期对照偏离：取序列内除自身外相同 UTC 星期几的桶营收中位数（样本 < 4 时退化为其余所有桶中位数 `peerMed`），若 `|revenue - peerMed| / peerMed > 0.5` 亦判为异常。
4. 满足 2 或 3 即标为异常点；偏离 peerMed 或高于 high 方向记为 `surge`（橙色/琥珀），低于基准记为 `drop`（红色）。
