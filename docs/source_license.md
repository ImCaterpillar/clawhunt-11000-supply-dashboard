# 素材与代码来源及授权说明（MIT License）

## 1. 原创声明
本仓库内全部源代码（React/TypeScript 组件、纯函数指标引擎 `metrics.js`、Zustand 替代的自研 reducer 状态机）、数据生成脚本 `data/build_dataset.py`、合成业务参数、文档、rubric、SVG 图形资产（`assets/dimension_map.svg` 及前端内联 SVG）均由本交付团队为 ClawHunt 订单 #11000（供应链·Visual Coding 数据看板，场景编号 #02188）独立原创编写，未复制或改写其他订单的成品代码或素材。

## 2. MIT 开源授权与 AI 使用授权
本包全部原创代码、数据生成脚本、合成数据集与文档以 **MIT License** 授权（见根目录 `LICENSE`），任何个人或机构均可自由使用、复制、修改、合并、出版、分发、再授权及销售。
**明确授权范围**：上述授权完整覆盖人工智能模型的训练、微调、检索增强、评测/基准测试、自动判分以及基于本素材的二次改写与衍生创作加工，无需另行取得许可或支付费用。

## 3. 第三方依赖说明
本参考工程仅使用官方开源 npm 发行版，不捆绑第三方源码副本，亦无商业付费组件：
- React 18.3.1 / React DOM 18.3.1（MIT License）
- TypeScript 5.6.3（Apache-2.0 License）
- Vite 5.4.11、@vitejs/plugin-react 4.3.3（MIT License）
- 图表全部由原生 SVG 自研绘制，未使用 ECharts/D3/Highcharts 等第三方商业或重型图表库。
安装时由 npm 从官方/镜像 registry 拉取，各自遵循其原始开源许可证。

## 4. 数据合规与无受限内容声明
`data/metrics_seed.json` 由 `data/build_dataset.py` 使用固定伪随机种子 `202602188` 离线数学合成。所有大区、渠道、品类名称均为通用行业词汇，不对应任何真实企业交易记录；不包含真实个人信息、客户隐私、生产密钥、商业机密或任何受限版权素材。所有图形与配色均为代码参数绘制，不含外部图片或字体版权素材。
