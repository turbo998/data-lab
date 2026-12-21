# 企业 Data+AI 架构选型研究 · 2026-12-21

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [保险理赔关账 Data+AI 选型 FAQ：已付、准备金变动与总账控制分开，历史查询不等于批准的关账证据](../insurance-claims-close-reconciliation-selection-faq.md) | 表历史、关账证据与财务批准不是一回事；控制差为零也不消除未定价、未映射或未覆盖scope。 |
| [采购发票三方匹配选型 FAQ：PO、收货与发票要先对齐，CDC恢复不等于补齐业务历史](../procurement-invoice-receipt-matching-selection-faq.md) | CDC在运行、单价匹配或AI解释合理，都不证明收货数量完整，更不等于付款批准。 |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261221\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
