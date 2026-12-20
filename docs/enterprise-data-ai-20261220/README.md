# 企业 Data+AI 架构选型研究 · 2026-12-20

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [制造库存同步选型 FAQ：镜像、Kafka CDC 与托管接入先验删除/变更契约，再谈实时](../inventory-cdc-contracts-selection-faq.md) | Fabric Mirroring 入围：现有支持的交易库、分析主要落 Fabric、希望少管理接入组件。数据库镜像是复制，元数据镜像才通过 shortcut 引用；不要都叫零拷贝。[C1] |
| [零售智能问数选型 FAQ：先统一净销售额与门店权限，再比较 Fabric、Genie 和 Cortex](../retail-governed-data-agents-selection-faq.md) | 优先 Fabric：已有 Power BI 指标与 Microsoft 身份体系、主要需求是门店经理问数。复用净销售额、退货口径和 RLS；Data Agent GA 不代表 Foundry Fabric IQ 接入也 GA。[S1][S2] |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261220\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
