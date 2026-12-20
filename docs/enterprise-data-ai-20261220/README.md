# 企业 Data+AI 架构选型研究 · 2026-12-20

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [车联网运营看板选型 FAQ：最后已知状态、历史遥测与实际车辆状态不能混为一谈](../connected-vehicle-operations-selection-faq.md) | 最后已知数据不是当前车辆事实；缺报/过期保持unknown，分析不控制或操作车辆。 |
| [全渠道 Customer 360 选型 FAQ：画像匹配不是登录身份，合并客户不自动合并用途授权](../customer360-identity-consent-selection-faq.md) | 画像ID不验证登录者；匹配与merge不自动授权新用途、跨账户访问或营销触达。 |
| [供应链需求预测选型 FAQ：预测销量不是采购量，缺货、缺数与真实零需求要分开](../demand-forecast-to-procurement-selection-faq.md) | 预测不是采购或付款授权；缺货/缺数不默认为零需求，业务计划必须独立审核。 |
| [企业混合检索底座选型 FAQ：向量找相似，SQL算指标，权限与引用不能交给相似度决定](../enterprise-hybrid-retrieval-substrates-selection-faq.md) | 相似度、metadata字段与guardrail不是授权或事实正确性证明；结构化约束、版本与引用分别验收。 |
| [跨国企业 Data+AI 驻留选型 FAQ：数据存储地不是推理地，同名 EU/Geo 也不是同一边界](../enterprise-inference-residency-contract-selection-faq.md) | 存储、推理、传输与日志是不同合同；同名Geo和加密不证明同国家，低价/高可用不授权放宽地域。 |
| [游戏留存与实时归因选型 FAQ：先固定 cohort 与迟到事件政策，再选择 Kappa、Lambda 和五平台](../gaming-retention-streaming-selection-faq.md) | 未成熟 cohort 不计作流失；归因不是因果，运营看板不授权触达或奖励。 |
| [保险投研混合 RAG 选型 FAQ：指标由 SQL 计算，解释由授权文档引用，二者不能互相代替](../insurance-financial-hybrid-rag-selection-faq.md) | 授权指标 + 授权文档才可组合；无证据不补造金额，研究答案不执行投资或监管报送。 |
| [制造库存同步选型 FAQ：镜像、Kafka CDC 与托管接入先验删除/变更契约，再谈实时](../inventory-cdc-contracts-selection-faq.md) | 复制成功不是库存承诺；缺删除、缺水位或未对账时暂停下游自动补货。 |
| [设备预测性维保选型 FAQ：异常分数不是故障原因，模型评分与工单审批分开闭环](../maintenance-model-to-work-order-selection-faq.md) | 异常或预测不直接控制设备；维修、停机与备件操作必须经过原业务和现场安全流程。 |
| [制造批次追溯 Data+AI 选型 FAQ：业务流转事实不是数据血缘，SOP 引用不授权处置库存](../manufacturing-lot-traceability-actions-selection-faq.md) | 数据血缘、business关系与SOP引用不是同一证据；摘要或缺失边不证明完整影响范围，也不授权库存处置。 |
| [企业 Data+AI 灾备选型 FAQ：表能读不等于应用恢复，跨区复制也会复制坏数据](../multi-cloud-data-ai-recovery-contract-selection-faq.md) | 复制、数据可读与业务恢复是不同状态；坏数据可复制，权限/模型/任务缺口不能用成功查询掩盖。 |
| [五云湖仓迁移与 TCO 选型 FAQ：月费更低不保证第一年省钱，开放表格式不迁移业务语义](../multi-cloud-migration-economics-selection-faq.md) | 开放格式不等于开放语义/权限；未匹配负载或缺报价时不承诺省钱和性能。 |
| [中英企业问数选型 FAQ：翻译不等于同口径，语义层与身份不能由聊天历史自动继承](../multilingual-data-agent-semantic-contract-selection-faq.md) | 翻译、语义context与schema选择都不改变身份或权限；语言流畅、query可执行与完整正确结果是不同门禁。 |
| [银行支付反欺诈选型 FAQ：在线风险服务与分析问数分离，超时和缺特征不能默认为安全](../payment-fraud-online-decision-selection-faq.md) | 模型评分不是支付授权；超时/未知不填零风险，真实支付操作由已批准业务政策控制。 |
| [医药商业合规分析选型 FAQ：区域行权限、成本列保护与对外披露是三条独立门禁](../pharma-commercial-governance-selection-faq.md) | 可查询不等于可披露或付款；异常不等于违规，分析不处理患者级诊断或自动处罚。 |
| [金融监管报送选型 FAQ：血缘图不是完整证据，时间旅行不是长期不可变档案](../regulatory-report-evidence-selection-faq.md) | 依赖图、文件哈希和运营恢复分别提供不同证据；任何单一功能都不自动证明完整报送合规。 |
| [零售智能问数选型 FAQ：先统一净销售额与门店权限，再比较 Fabric、Genie 和 Cortex](../retail-governed-data-agents-selection-faq.md) | 只读分析不执行订单、调价、会员合并；未知权限或过期数据必须拒绝或降级。 |
| [零售批流湖仓选型 FAQ：铜银金是质量分层，Lambda/Kappa 是处理路径，实时不取消重算](../retail-medallion-batch-stream-contract-selection-faq.md) | 质量分层、处理路径与事务授权不同；实时聚合、checkpoint或target lag不证明完整Gold或业务成功。 |
| [零售实时推荐选型 FAQ：召回、排序与可购买资格分层，推荐结果不是库存或价格承诺](../retail-retrieval-ranking-eligibility-selection-faq.md) | 推荐不是库存/价格承诺；缺候选或缺score不放宽权限，不串用户个性化结果。 |
| [零售客服 Data+AI 选型 FAQ：政策解释不授权退款，用户确认也不能替代订单权限与业务审批](../retail-support-entitlement-actions-selection-faq.md) | 政策引用、用户确认、API接受与业务成功分别验证；未知执行结果不能用新请求或虚假成功掩盖。 |
| [B2B SaaS 嵌入式分析选型 FAQ：签发 token 不等于租户隔离，数据权限与容量隔离要分开](../saas-embedded-tenant-isolation-selection-faq.md) | 浏览器不能自选租户权限；token 正确不证明数据隔离或计算配额已经生效。 |
| [多租户 SaaS 数据升级选型 FAQ：schema 兼容不等于指标、权限与检索兼容](../saas-schema-semantic-evolution-selection-faq.md) | 兼容格式、成功DDL与正确业务升级是不同状态；权限、未知值、历史读者与新写入不能被默认值或回退删除掩盖。 |
| [供应链数据共享选型 FAQ：明细数据产品、受控汇总和跨区域副本不是同一种合同](../supplier-data-sharing-contracts-selection-faq.md) | 明细与汇总不能互换；零拷贝不等于零费用，邀请/撤销不证明全部消费者或副本状态。 |
| [多租户分析 FinOps 选型 FAQ：查询归属不是客户账单，预算告警不是总费用硬上限](../tenant-analytics-chargeback-selection-faq.md) | 平台用量不是客户售价；残差不是idle证明，未知价格不等于零，预算告警不自动提供总账硬cap。 |
| [企业资金预测选型 FAQ：预计回款不是可用现金，Finance insights 退役必须与核心现金管理区分](../treasury-cashflow-forecast-contract-selection-faq.md) | 实际现金、预计收付与授权动作是三份合同；forecast、聊天建议和支付成功不能互相替代。 |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261220\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
