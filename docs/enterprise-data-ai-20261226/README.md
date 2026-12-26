# 企业 Data+AI 架构选型研究 · 2026-12-26

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [财产保险报案资料选型 FAQ：字段提取、证据齐备与理赔批准是三道门](../insurance-property-claims-intake-selection-faq.md) | 原始证据、解析结果、corefacts、问数/RAG与保险责任/支付不同。页/字段/partial/当前权限逐段验收。 |
| [制造供应商评分选型 FAQ：数据规则通过率、已决质检合格率与采购决定不同](../manufacturing-supplier-quality-scorecards-selection-faq.md) | 业务检验结果、数据校验、gold分母、AI解释与采购authority独立；保留缺项与更正，不以score替代批准。 |
| [零售退货退款选型 FAQ：申请、收货、结算与退款授权必须分层](../retail-returns-refund-reconciliation-selection-faq.md) | OLTP/payment authority、复制状态、分析对账、只读问数与case审批独立；保留event和snapshot合同，不从一个green推全部成功。 |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261226\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
