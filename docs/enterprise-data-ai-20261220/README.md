# 企业 Data+AI 架构选型研究 · 2026-12-20

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [车联网运营看板选型 FAQ：最后已知状态、历史遥测与实际车辆状态不能混为一谈](../connected-vehicle-operations-selection-faq.md) | Microsoft：IoT Hub设备身份/遥测接入 + Fabric Eventhouse/Gold运营指标，适合已有Microsoft BI团队；device twin是最后已知状态，desired/reported不等于实际完成。[V1][V2] |
| [供应链需求预测选型 FAQ：预测销量不是采购量，缺货、缺数与真实零需求要分开](../demand-forecast-to-procurement-selection-faq.md) | Fabric：已有Power BI金层与数据团队时，评估notebook/MLflow批预测、版本化forecast tables与问数。教程不是生产需求准确率，Data Agent消费结果而不自动训练/下采购单。[D1][D2] |
| [游戏留存与实时归因选型 FAQ：先固定 cohort 与迟到事件政策，再选择 Kappa、Lambda 和五平台](../gaming-retention-streaming-selection-faq.md) | Fabric RTI：需要快速建立事件运营看板、现有 Microsoft BI 团队时入围 Eventstream/Eventhouse；正式留存口径由金层规则控制，不以“实时”名字自动获得完整数据。[G1] |
| [保险投研混合 RAG 选型 FAQ：指标由 SQL 计算，解释由授权文档引用，二者不能互相代替](../insurance-financial-hybrid-rag-selection-faq.md) | Azure / Microsoft 团队：Fabric 金层指标 + Foundry IQ（Azure AI Search）文档检索，适合已建立 Microsoft 身份/文档治理的客户；按原生 ACL 支持的具体来源/API 验收。[R1][R2] |
| [制造库存同步选型 FAQ：镜像、Kafka CDC 与托管接入先验删除/变更契约，再谈实时](../inventory-cdc-contracts-selection-faq.md) | Fabric Mirroring 入围：现有支持的交易库、分析主要落 Fabric、希望少管理接入组件。数据库镜像是复制，元数据镜像才通过 shortcut 引用；不要都叫零拷贝。[C1] |
| [设备预测性维保选型 FAQ：异常分数不是故障原因，模型评分与工单审批分开闭环](../maintenance-model-to-work-order-selection-faq.md) | Fabric：Eventhouse/金层分析 + 可版本化 MLflow 批量评分 + 受控工单流程入围。不要新建 Fabric Anomaly Detector：12-01 起不可创建，2027-01-01 后事件停止。[M1][M2][M3] |
| [五云湖仓迁移与 TCO 选型 FAQ：月费更低不保证第一年省钱，开放表格式不迁移业务语义](../multi-cloud-migration-economics-selection-faq.md) | 先选共存，不默认整体搬迁：已有 Fabric/Power BI 与 Databricks 数据工程可评估 metadata mirror/shortcuts；先验证对象支持、语义与访问路径，不能因零复制就承诺零延迟或零成本。[P8] |
| [银行支付反欺诈选型 FAQ：在线风险服务与分析问数分离，超时和缺特征不能默认为安全](../payment-fraud-online-decision-selection-faq.md) | Microsoft 路径：Azure ML 在线模型与受控特征服务承担同步风险评分；Fabric/Eventhouse/Data Agent 负责异步分析与调查问数。不要让通用问数 agent 进入每笔支付的授权关键路径。[F1][F2][F3] |
| [医药商业合规分析选型 FAQ：区域行权限、成本列保护与对外披露是三条独立门禁](../pharma-commercial-governance-selection-faq.md) | Fabric：内部商业团队已有 Power BI/Entra 时入围；行/列数据权限、item protection 与对外输出分开设计。Protection policies 不支持 guest/external 用户，也不覆盖所有 Power BI item，不能将 label 当跨企业共享万能控制。[H1][H2] |
| [金融监管报送选型 FAQ：血缘图不是完整证据，时间旅行不是长期不可变档案](../regulatory-report-evidence-selection-faq.md) | Fabric：已有SQL/Power BI报送金层时复用指标与流水线；workspace lineage便于排查，但不能代替原始数据、查询版本与审批档案。[R1][R9] |
| [零售智能问数选型 FAQ：先统一净销售额与门店权限，再比较 Fabric、Genie 和 Cortex](../retail-governed-data-agents-selection-faq.md) | 优先 Fabric：已有 Power BI 指标与 Microsoft 身份体系、主要需求是门店经理问数。复用净销售额、退货口径和 RLS；Data Agent GA 不代表 Foundry Fabric IQ 接入也 GA。[S1][S2] |
| [零售实时推荐选型 FAQ：召回、排序与可购买资格分层，推荐结果不是库存或价格承诺](../retail-retrieval-ranking-eligibility-selection-faq.md) | Microsoft：Fabric 金层商品/指标 + Azure AI Search hybrid candidates + 独立 ranking/eligibility 服务；已有 Microsoft 数据团队时入围，但向量检索不是完整个性化推荐。[S1][S2][S3] |
| [B2B SaaS 嵌入式分析选型 FAQ：签发 token 不等于租户隔离，数据权限与容量隔离要分开](../saas-embedded-tenant-isolation-selection-faq.md) | Fabric / Power BI：已有语义模型、客户需要熟悉的 BI 体验时优先。小范围共享模型可评估 dynamic RLS；独立客户模型/工作区用于更强管理隔离。新方案按官方建议评估独立 customer service principals，profiles 仍可选且非弃用。[E1][E2][E3] |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261220\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
