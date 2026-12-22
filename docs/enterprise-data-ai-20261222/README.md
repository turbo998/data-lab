# 企业 Data+AI 架构选型研究 · 2026-12-22

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [零售经营问数选型 FAQ：2 笔各 100 美元订单，关联促销后为何变成 300 美元？](../retail-order-grain-fanout-selection-faq.md) | 关联成功、查询可编译、键声明或Ontology关系都不证明金额正确；重叠campaign成员金额不能直接相加。 |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261222\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
