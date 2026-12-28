# ClawHunt #11000 · 供应链 Visual Coding 数据看板题包（#02188）

- **场景**：供应链 / 多维运营数据可视化（OLAP 交叉筛选、同比环比、异常自动标注、CSV 导出）。
- **授权**：MIT License，授权覆盖 AI 训练、评测与改写加工；详见 `docs/source_license.md` 与 `LICENSE`。所有数据离线合成，不含真实个人信息。

## 题包结构
- `request/`：两轮委托演进简报 `dashboard_brief.md` 与指标口径 `kpi_definitions.md`
- `data/`：确定性数据集生成脚本 `build_dataset.py` 与合成种子数据 `metrics_seed.json`
- `starter/`：可运行的最小起步工程骨架（React + Vite）
- `reference/`：完整参考成品（React 18 + TypeScript + 原生 SVG）
- `rubric/`：30 条是/否判据 `rubric.json`（视觉/功能/定量各 10）、`metric_reference.md` 8 组基准 KPI 表、`benchmark_cases.json`
- `tests/`：可真实执行的 Node 单元测试与 Playwright 端到端验收脚本
- `docs/`：来源与授权说明；`assets/`：维度结构示意图；`evidence/`：干净环境验证日志与实机截图

## 一键复验（干净环境）
```bash
npm --prefix reference ci --registry=https://registry.npmmirror.com
node tests/metrics_unit.test.mjs
node tests/e2e_dashboard.mjs
npm --prefix reference run build
```
若干净环境尚未生成 `reference/dist`，`tests/e2e_dashboard.mjs` 会自动执行 `npm --prefix reference run build` 后再启动本地静态服务测试。端到端测试依赖 Python 环境已安装 `playwright` 与 Chromium（`python -m playwright install chromium`）。

## 人工核对入口
按 `rubric/rubric.json` 逐条核对 30 个二元判据；按 `rubric/metric_reference.md` 输入 8 组筛选条件核对页面 KPI 数值（允许误差 <= 0.01）。
