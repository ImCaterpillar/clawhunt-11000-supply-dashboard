# 评分与验收说明（rubric/scoring.md）

## 计分结构
- `rubric/rubric.json` 共 30 条是/否判据：视觉 10 条（V01-V10）、功能 10 条（F01-F10）、定量 10 条（Q01-Q10），三类权重各 1/3（总分 100 分）。
- 每条判据均为二元判定（通过记 1，不通过记 0），含 id、category、assertion、threshold、evidence_selector 五个字段。

## 推荐验收流程
1. 自动验收：在干净环境依次运行 `node tests/metrics_unit.test.mjs`（覆盖 Q01-Q10 数值口径与 rubric 结构）、`node tests/e2e_dashboard.mjs`（覆盖 F01-F10 交互与下载 CSV）、`npm --prefix reference run build`（类型与构建检查）。
2. 人工核对：按 `evidence_selector` 在浏览器 DevTools 或 Playwright 中逐项检查 V01-V10 的视觉阈值（颜色、对比度、标签重叠、图例连续性）。
3. 基准数值比对：使用 `rubric/metric_reference.md` 的 8 组筛选条件核对 KPI 卡片，允许误差 <= 0.01。

## 通过线建议
- 总分 >= 80 分且功能（F）与定量（Q）两类无关键项（F02、F10、Q01-Q08）失败，即判定交付达标。
