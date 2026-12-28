# 参考成品：供应链多维运营数据驾驶舱（#11000 / #02188）

React 18 + TypeScript + Vite 5.4 + 原生 SVG 自研图表，无重型第三方图表库，纯离线运行。

## 环境要求
- Node 20 LTS（>=18 亦可），npm 10+
- 可选端到端测试：Python 3.11/3.12 + `playwright`（chromium）

## 安装与运行
```bash
npm --prefix reference install --registry=https://registry.npmmirror.com
npm --prefix reference run dev       # 开发模式 http://127.0.0.1:5173
npm --prefix reference run build     # tsc 类型检查 + 生产构建（输出 reference/dist）
npm --prefix reference run preview   # 预览生产构建
```

## 功能与交互说明
- 顶部预设：`preset-B1`（全国月度）、`preset-B2`（华东华南·直营电商）、`preset-B4`（西南西北·锂电日度）、`preset-B5`（华南台风 8 月日度）。
- 大区/渠道 chip 多选、日期起止、日/周/月粒度切换（`granularity-day` / `gran-week` / `granularity-month`）、异常标注开关（`toggle-anomalies`）、仅看异常桶、暗/浅色主题（`dark-toggle`）。
- 品类搜索（`category-search`）、排序字段与升降序；点击条形行或热力图大区名可交叉筛选。
- 导出 CSV（`export-csv-btn`）：带 BOM，首行 `CSV_HEADERS`，下载文件可在 Excel 直接打开。

## 目录结构
- `src/utils/metrics.js` / `metrics.ts`：纯函数指标引擎与类型声明门面（Node 测试直接 import `.js`）。
- `src/store/filterStore.ts`：纯 reducer 交叉筛选状态机与数据集单例。
- `src/components/`：FilterToolbar、KpiCards、LineTrendChart、CategoryBarChart、HeatmapMatrix。
