# 医药商业合规分析选型 FAQ：区域行权限、成本列保护与对外披露是三条独立门禁

> [English](pharma-commercial-governance-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/pharma-commercial-governance/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/pharma-commercial-governance/cards.zh-CN.html)
> 合成经销商交易/返利分析案例；不使用患者或医生个人记录，不作医疗诊断或法律合规认证。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：内部商业团队已有 Power BI/Entra 时入围；行/列数据权限、item protection 与对外输出分开设计。Protection policies 不支持 guest/external 用户，也不覆盖所有 Power BI item，不能将 label 当跨企业共享万能控制。[H1][H2]
- **Databricks**：复杂交易/合同摄取、UC 数据工程与统一 ABAC 时入围；治理标签、compute/run-as 与派生表效果需要测试。源表 ABAC 不自动保护 AI Search 索引。[H3]
- **Snowflake**：仓内商业指标与受治理共享时入围；tag-based policies/ingestion tokenization 是有效能力，但 edition、policy type 与 base-table mapping 必须明确，tokenization 不等于匿名化。[H4][H5][H6]
- **BigQuery / AWS**：驻留 GCP 或 AWS 的交易分析优先原生行列策略。BigQuery Policy Tag Manager API 未因 catalog 迁移而弃用；Lake Formation filtering 依赖支持 engine 和权限组合，不能假定保护任意 S3 直读。[H7][H8][H9][H10]
- **共同原则**：异常返利只是审核线索，不是违规结论；授权查看也不等于可对外披露、可自动付款或可删除证据。

## 🎯 客户与架构师 Q&A

### Q1: 本专题解决什么商业问题？

商业合规团队需要核验经销商销售、退货、折扣与合同返利是否能逐项对账。区域经理只能看自己区域，采购/财务成本列只给适当角色。PoC 默认使用合成产品/经销商/发票汇总，不包含患者、医生个人支付或临床数据；需要更敏感用途时另走隐私/合规评审。

### Q2: 为什么行、列、标签与披露要分开？

RLS 约束哪些交易可见，CLS/masking 约束字段值或对象可见，item label/protection 管理资产级访问与处理。一个人可看某区域销量，不代表可看成本，也不代表可公开与合同相关的统计。对外披露必须依据用途、接收方、重识别风险与授权评审；技术控制不是法律结论。

### Q3: Fabric sensitivity label 会自动保护全部内容吗？

不应如此假设。Protection policies 支持 native Fabric items 与 semantic models，但不支持其他 Power BI reports/dashboards；guest/external 用户不被该方案支持，label issuer 等存在明确例外。CI/CD 用 workspace permissions，而不是这些 item label controls；传播可需要 24h。部署/共享/撤权必须分别验证。[H1]

### Q4: 为什么 Databricks pipeline 和 Search 要单独验收？

Pipeline refresh 按 owner/run-as 执行，可能将过滤/掩码永久物化到下游表，影响完整性与分析口径。官方明确源表 ABAC 不应用到 AI Search indexes，索引同步所有源行且 serving 不执行该 row filter/column mask。索引应做字段最小化、可信查询范围过滤或隔离，不能以 UC 标签代替检索权限。[H3]

### Q5: Snowflake tag policy 与 tokenization 的边界在哪？

标签策略按对象/数据类型/签名和规则生效，直接 policy 与 tag policy 有优先级；semantic view 的 masking 必须映射到 base table/column。12-10 的更多 tag-based protection policies GA 不等于全部组合都 GA。Tokenization 发生在 ingestion 且需 Enterprise+；可回解设计与用途仍可能带隐私风险，不宣称不可逆匿名。[H4][H5][H6]

### Q6: BigQuery / Lake Formation 是否可完全替代应用授权？

BigQuery 需要 dataset 与 policy-tag 等组合权限；RLS/CLS 各有 supported usage/edition 边界。Lake Formation filter 只在集成 engine/read paths 生效，权限 grant 混合可能扩大可见性；直接对象存储访问与应用缓存/导出需单独限制。架构师必须画出实际 reader、服务身份、表、存储与输出路径。[H7][H8][H9][H10]

### Q7: AI 可以自动判定经销商违规或批准返利吗？

不能在本设计中自动执行。SQL 计算匹配/缺口，文档检索提供合同条款与版本，模型解释异常并列出证据缺口。合规负责人复核，财务业务系统验证金额、状态、权限与幂等再执行。不得把异常分数、相似合同或有权查询当付款/处罚授权。

### Q8: 审计证据怎么处理？

保留来源、合同版本、指标/规则/策略版本、查询主体、审核决策与数据水位。日志与派生答案遵循最小化和保留政策；删除/法律保全由责任团队决定，不由自动 TTL 或 tokenization 功能代替。资料出境、个人数据、自动决策等需要 qualified privacy/legal review；本 FAQ 不给法律结论。

## 🧭 架构、决策树与时序

交易与合同先最小化、对账后形成金层指标；每一读路径携带可信身份/策略版本；查询、检索、输出与财务执行分别审核。

```mermaid
flowchart TD
 A[商业合规分析] --> B{主要数据/身份底座?}
 B -->|内部 Power BI| F[Fabric RLS/CLS + item controls]
 B -->|UC 工程/复杂摄取| D[Databricks ABAC + 独立 Search scope]
 B -->|仓内共享/标签| S[Snowflake policies + 受控输出]
 B -->|GCP| G[BigQuery row/column policies]
 B -->|AWS| W[支持 engine 的 Lake Formation filters]
 A --> P[用途 数据分类 接收方 证据库存]
 F --> T[读路径/派生物/输出/执行分别验收]
 D --> T
 S --> T
 G --> T
 W --> T
```

```mermaid
flowchart LR
 T[交易/返利 ledger] --> S[Silver 键/金额/合同版本对账]
 C[批准合同] --> S
 S --> G[Gold metrics]
 G --> Q[受治理 SQL/BI]
 C --> R[独立授权文档检索]
 Q --> E[证据与差异说明]
 R --> E
 E --> H[合规与财务人审]
 H --> X[原财务系统 状态/权限/幂等]
 P[身份 区域/列策略 用途/标签] --> Q
 P --> R
 O[输出/接收方/保留门禁] --> E
```

```mermaid
sequenceDiagram
 participant U as 区域合规分析员
 participant Q as 指标查询
 participant R as 合同检索
 participant H as 审核负责人
 participant F as 财务业务系统
 U->>Q: 授权区域请求 + 有效身份
 U->>R: 合同条款问题 + 独立授权范围
 Q-->>U: 允许的指标 + 规则版本
 R-->>U: 允许条款 + 合同版本
 U->>H: 异常证据与缺口（非违规认定）
 H->>F: 已批准业务请求
 F->>F: 权限 状态 金额 幂等校验
 Note over U,F: 对外披露/付款/删除不是查询权限的延伸
```

![医药商业分析：数据口径、行列访问与披露/付款控制分离](enterprise-data-ai-20261220/pharma-commercial-governance/architecture.zh-CN.svg)

**可查询不等于可披露或付款；异常不等于违规，分析不处理患者级诊断或自动处罚。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与访问路径 | 治理/质量验收 | 开发运维成本 | TCO 与迁移 |
| --- | --- | --- | --- | --- |
| Fabric [H1][H2] | 内部商业 BI + 行列/item controls | Guest/非支持 BI item/issuer/CI-CD 与传播边界 | 语义与 Microsoft governance 复用；输出审核仍需 | 许可/容量/政策维护/审核；不作自动跨企业保护承诺 |
| Databricks [H3] | UC ABAC + pipeline + 独立 Search | Governed tags/compute/run-as；Search 不继承 ABAC | 统一工程；派生物/索引授权各自维护 | Pipeline/SQL/index/政策测试；共享 recipient 策略重验 |
| Snowflake [H4][H5][H6] | 仓内标签/row/mask + 受治理应用 | Policy precedence/semantic base mapping/edition；token 非匿名 | 策略集中；共享/输出/回解责任明确 | Edition/warehouse/外部 token函数/审核/支持 |
| BigQuery [H7][H8] | Row access + column tags + 数据权限 | Dataset/tag 组合与实际 reader；Policy Tag API 未弃用 | GCP IAM/治理复用；catalog迁移需拆分 | Slots/scans/治理/AI/网络；策略迁移不是格式迁移 |
| AWS [H9][H10] | 支持 engine + Lake Formation filters | 权限组合/表类型/partition/nested限制；直读另验 | Catalog/IAM/LF/engine 多层配置 | 数据处理/存储/查询/治理/审核；不是任意路径统一过滤 |

技术许可、标签与匿名化/合规是不同结论。公开 PoC 无真实敏感记录；真实项目由数据、隐私与合规责任人批准用途和输出。

## 🧪 业务规模、TCO 拐点与七卡报告

合成每月审核 case 预算 A/B；不是云 policy/SKU 报价。人工复核、质量损失、索引、查询、保留/法律保全与跨云流量需要另行估算。

`A = 1000 + volume × 2.5; B = 3000 + volume × 1.25`

| 审核 case/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 400 | 2,000 | 3,500 |
| 1,600 | 5,000 | 5,000 |
| 4,000 | 11,000 | 8,000 |

假设路径成本交点: **1,600** review cases/month. 只反映预算相等；不表示自动审核可用，不允许以成本节省替代权限/合规证据。

PoC 目标（非测量）：区域越权、成本列、label issuer/guest 路径、CI/CD 后政策、索引不继承、导出/缓存、tokenization 回解与审批重试；分别测正确率、拒绝行为、策略传播时间与完整成本。


## 🛠️ 售前与生产落地 Checklist

- [ ] 用合成交易/合同样本，默认排除患者/医生个人记录
- [ ] 区分数据类别、处理用途、接收方与保留/删除策略
- [ ] 对区域 RLS、成本列保护、检索与输出分别验收
- [ ] 验证 Fabric protection policy 支持项/issuer/guest/CI-CD
- [ ] 验证 UC ABAC 派生物与 AI Search 不继承的边界
- [ ] 验证 Snowflake type/semantic mapping/edition 与 token 回解
- [ ] 验证 BigQuery dataset/tag 与 AWS engine/grant/direct-read 路径
- [ ] 违规认定、披露、付款、处罚和删除保留由授权团队审核

### 每日能力突破雷达（已核验与未核验分开）

近期已核验：Snowflake 12-10 多类 tag-based protection policies 与 tokenization GA，但多 tag row-policy 仍 Preview；Databricks 12-08 ABAC requirements 明确 AI Search 不继承源表策略；BigQuery column-control 文档明确 Policy Tag Manager/datacatalog API 未随 metadata catalog 迁移而弃用。[H3][H5][H6][H8] Fabric policy propagation/guest/CI-CD 与 AWS read-engine/grant 组合为本轮关键可落地边界，不宣称 12-20/21 当日新功能或法律认证。[H1][H9][H10]

### Sources / 来源

- **[H1] [Fabric protection policies](https://learn.microsoft.com/en-us/fabric/governance/protection-policies-overview)** — Supported native items/semantic models; not other Power BI reports/dashboards; guest/external users unsupported; label-issuer exception; CI/CD not integrated; propagation can take 24h.; accessed 2026-12-21.
- **[H2] [Fabric security overview](https://learn.microsoft.com/en-us/fabric/security/security-overview)** — Entra, private-network options, labels/lineage/governance; customer policy configuration and actual path testing still required.; accessed 2026-12-21.
- **[H3] [Unity Catalog ABAC requirements](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Governed tags/compute requirements, pipeline run-as effects; source ABAC does not apply to AI Search indexes; sharing/recipient policy boundaries.; accessed 2026-12-21.
- **[H4] [Snowflake tag-based masking policies](https://docs.snowflake.com/en/user-guide/tag-based-masking-policies)** — Type/signature/tag conditions and precedence; semantic views require base-table/column tagging, not tags on semantic attributes.; accessed 2026-12-21.
- **[H5] [Snowflake tag-based protection policies GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-12-10-tag-based-policies-ga)** — Dated 2026-12-10: aggregation/row/projection/join tag-policy support GA; multiple tag-based row policies remain Preview.; accessed 2026-12-21.
- **[H6] [Snowflake tokenization policies GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-12-10-tokenization-policies-ga)** — Dated 2026-12-10; tokenization during ingestion, Enterprise Edition or higher; not proof of irreversible anonymization.; accessed 2026-12-21.
- **[H7] [BigQuery row-level security](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro)** — Table row access policies alongside dataset/table/project/column controls; actual identity/edition/usage path matters.; accessed 2026-12-21.
- **[H8] [BigQuery column access control](https://docs.cloud.google.com/bigquery/docs/column-level-security-intro)** — Dataset plus policy-tag permissions; Policy Tag Manager/datacatalog API not deprecated despite metadata catalog migration.; accessed 2026-12-21.
- **[H9] [AWS Lake Formation data filters](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering.html)** — Read filters in integrated engines; filtered SELECT has distinct scope from other data permissions; column/row/cell controls.; accessed 2026-12-21.
- **[H10] [AWS Lake Formation filtering limitations](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering-notes.html)** — Engine/table/partition/nested restrictions; broad write/ALL permissions can make row filtering ineffective; union/wildcard grants must be assessed.; accessed 2026-12-21.

> 面向医药商业团队的数据架构学习；不是法律建议、医疗诊断、匿名化认证或生产合规证明。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
