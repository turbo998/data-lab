# 金融 Data+AI 灾备选型 FAQ：数据副本还在，为什么报表、权限与问数服务仍可能没恢复？

> [English](finance-data-ai-regional-recovery-boundary-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/finance-data-ai-regional-recovery-boundary/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/finance-data-ai-regional-recovery-boundary/cards.zh-CN.html)
> 金融分析/问数灾备架构与合成预算；不复制数据、创建区域资源、切流、改权限、触发failover或报告实测RPO/RTO。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先定业务恢复范围**：关键报表/问数能在获准地域、正确权限与可接受水位下运行，才是业务恢复；只看到数据副本不是终点。
- **HA、区域DR和坏数据恢复是不同问题**：同区多AZ不等于跨区，复制也可能复制错误，需要独立版本/备份与恢复合同。[P1][P3][P9]
- **选A自管受治理备区**：团队能覆盖代码/数据/身份/依赖与演练；选B原生managed DR**且范围/资格适配**：减少部分编排负担，但不能假定全部应用与保护已覆盖。
- **Fabric按item核恢复**：OneLake DR开关、Power BI可读、notebook/job/语义/外部依赖重建与home region约束分开。[P1][P2]
- **当前Databricks不是只有DIY，也不是无限制managed**：入口gated，Genie资产与会话/索引/模型endpoint范围不同，row/mask/ABAC复制有Private Preview限制。[P3][P4]
- **五平台别混恢复名词**：Snowflake replication/failover group、BQ managed DR/普通replica、Redshift Multi-AZ/跨区snapshot各有条件，不能统一承诺零丢失。

## 🎯 客户与架构师 Q&A

### Q1: 金融经营报表恢复，应该从哪个业务验收点算？

先由owner批准RPO（能接受的数据丢失窗口）与RTO（业务恢复时限），再列关键指标、数据水位、允许受众/地域、完整结果与只读/可写范围。恢复点要关联原始来源、Gold发布和查询/文档索引版本，而不只是storage最后复制时间。报表能打开但指标旧、Data Agent缺工具、文档权限不对或身份服务不可用，均不等于该业务已恢复。未给出/未测的目标与结果保留未知，本轮不替金融机构批准监管容忍度。

### Q2: 多AZ、跨区副本和备份为什么不能互相代替？

多AZ主要处理同一区域内的故障，区域DR需要合格备区与数据/控制面恢复；坏数据或误操作还需要可用版本/备份，不能指望把同一错误复制两份就解决。[P1][P3][P9] 应拆region outage、依赖/网络故障、误删/损坏和不可用索引等场景。RPO/RTO与合规地域按完整应用评审，不把某引擎在AZ故障下的原生零RPO说成跨区金融应用无丢失，也不因为地区名字叫multi-region就认定已做regional DR。

### Q3: Fabric开了DR，为什么还要恢复代码、配置和引用？

OneLake开关有容量/配对区域与数据范围，外部存储不由它自动覆盖；Power BI与其他items的可用行为也不同。[P1] 体验级指南要求按lakehouse/notebook/job/function等恢复，源代码、运行配置、刷新/调度、对象引用与外部依赖并非一个开关全部复原；文中流程还假设tenant home region可用。[P2] 用版本控制与获准备份保管所需资产、记录实际item支持与ID/连接重绑定。数据可经API读取不证明所有SQL、Agent、模型和定时任务正常；按确切item类型验，不把某一种Agent限制套给所有Agent。

### Q4: Databricks managed DR当前能替代哪些脚本，哪些不能？

当前官方推荐合格AWS/Azure跨区场景优先managed DR，但要申请gated访问；它可选复制UC metadata/managed data与workspace资产，external table只复制metadata，存储/网络准备仍有客户责任。[P3][P4] Jobs在备区暂停，warehouse/cluster为停止状态；Genie Agent资产列入范围，不包含会话历史；AI Search index、ML model/serving endpoint及部分流水线不在同一复制范围。Row filters、column masks和ABAC复制有Private Preview/不支持组合，可能使恢复点不前进。不能为了让RPO状态变绿移除保护，应设计获准替代或判此路径不合格。

### Q5: Snowflake复制了表，就不能恢复检索？还是所有东西都会跟着恢复？

两种笼统说法都不对。Replication group与可promote的failover group不同，选定组内对象可获point-in-time一致性，但edition与对象支持有明确要求。[P5] Cortex Search当前可以随父database复制；replication-group的服务状态/可查与计费不同于failover-group在promote前暂停。[P6] 因而不能一概说索引必重建，也不能说一个数据库副本自动恢复了所有外部模型、应用路由、身份、consumer或入湖任务。核对象清单、能力/edition、复制周期、激活、访问拒绝与实际业务水位，仍需演练。

### Q6: BQ与AWS哪些“看似灾备”的配置其实不是同一合同？

BQ multi-region位置本身不等于跨区复制；普通dataset replication与managed DR不同。网络恢复后已核managed全文：Enterprise Plus、backfill/paired reservation及hard/soft条件分开；hard可丢未复制数据与ACL，soft要求双区可用并等复制；备区保证范围是reservation baseline，autoscale另受可用性影响，scheduled queries不会自动改到新位置，需恢复计划。[P7][P8] Redshift Multi-AZ是同区RG/RA3的AZ可用性，跨区snapshot copy则需在目标区从快照恢复新cluster。[P9][P10] S3/Glue、外部schema、网络、BI/Agent与模型服务还需各自计划，不把一个warehouse能力推广整个AWS Lakehouse。

### Q7: TCO与演练要包含哪些，而不是只算备份GB？

同一关键数据产品/地域/保护/RPO-RTO与恢复范围合格后，N个关键产品/月；合成A自管=3000+200N、B匹配原生managed=9000+100N，在60相交，非厂商价格。计双区存储/复制、standby compute、恢复扩容、网络、索引/模型、权限/密钥引用、代码/配置/调度、演练/值班及failback。原生某项standby/serving计费优惠不等于复制与全链路免费。获准演练应覆盖备区就绪、恢复点、允许/拒绝、数据/文档水位、完整查询、暂停/重启与恢复后对账；无演练不填实际RPO/RTO。不能为恢复切到未批准地域、关闭身份/掩码或让分析问数执行资金操作。

## 🧭 架构、决策树与时序

数据、控制/身份、作业/语义、索引/模型与应用路由作为可核验依赖分别恢复；金融业务只在获准地域、权限、水位与恢复合同通过后开放。

```mermaid
flowchart TD
 A[金融报表与问数恢复] --> B[批准业务范围/RPO/RTO/地域/权限]
 B --> C[盘点数据/代码/策略/作业/检索/模型/路由]
 C --> D{native DR资格与对象覆盖匹配?}
 D -->|是| E[原生复制/编排加未覆盖依赖计划]
 D -->|否| F[合规自管备区或停止不合格路径]
 E --> G[获准隔离演练与恢复点验证]
 F --> G
 G --> H{数值/拒绝/水位/完整性均通过?}
 H -->|否| I[显式受限/不可用; 不关闭保护]
 H -->|是| J[Owner批准业务只读/可写范围]
 J --> K[监控与failback对账]
```

```mermaid
flowchart LR
 B[Approved business recovery contract] --> P[Primary data and application]
 P --> D[Qualified secondary data replication point]
 P --> C[Code configuration identity policy recovery]
 P --> A[Index model and agent dependency recovery]
 D --> V[Secondary acceptance gate]
 C --> V
 A --> V
 R[Approved region network and capacity readiness] --> V
 V --> S[Bounded report and agent service]
 V --> N[Explicit stale/unknown/unavailable state]
 S --> F[Controlled failback and reconciliation]
 O[Separate transaction/funds authority] --> S
```

```mermaid
sequenceDiagram
 participant O as Business owner
 participant D as DR coordinator
 participant R as Recovery components
 participant V as Acceptance gate
 O->>D: Approved scope residency RPO RTO and protection
 D->>R: Authorized replication/promotion/rebuild plan
 R-->>V: Data points identities policies jobs indexes model routes
 V->>V: Check values denials watermarks completeness and readiness
 alt Any required evidence fails
 V-->>O: Explicit limited/unavailable service
 else Approved recovery evidence passes
 V-->>O: Reviewable business-reopen decision
 end
 O->>D: Approved failback and reconciliation plan
 Note over O,R: Design only; no regional resources, failover, grants or financial operations executed
```

![金融Data+AI区域恢复：副本到业务可用的距离](enterprise-data-ai-20261222/finance-data-ai-regional-recovery-boundary/architecture.zh-CN.svg)

**AZ高可用不是区域DR；数据副本不是完整应用；原生恢复点不是金融业务水位；任何保护/地域不匹配都不能靠降级解决。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | HA/DR与对象边界 | 责任/治理 | TCO/演练 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | 既有Fabric/Power BI金融分析 | OneLake复制/Power BI行为与各item恢复不同 | home/paired region、外部数据、代码/ID/调度与依赖 | BCDR存储/操作、重建容量/索引/值班；非全应用自动恢复 |
| Databricks [P3][P4] | 合格AWS/Azure managed或获准DIY | gated managed复制选定UC/资产；模型/index等另计划 | external metadata-only；row/mask/ABAC Private Preview边界 | 复制/备区/未覆盖组件/演练；不移除策略换绿色状态 |
| Snowflake [P5][P6] | 匹配edition/对象/region group | replication与可promote failover不同；Cortex可有复制 | 组内一致性、激活状态、外部身份/应用/来源依赖 | 复制/storage/compute/serving/流量与failback分别计 |
| BigQuery [P7][P8] | 满足managed DR条件的关键SQL产品 | multi-region≠复制；普通replica≠managed全区恢复 | Enterprise Plus/backfill/hard-soft、未复制ACL/调度与baseline范围 | 存储/复制/容量/应用恢复；原文已核，RPO/RTO未测 |
| AWS Redshift/Lakehouse [P9][P10] | AWS关键warehouse与外部湖依赖 | Multi-AZ同区；跨区snapshot restore新cluster | region/快照水位、外部schema/S3/Glue/BI/Agent各核 | 双区/复制/恢复计算/依赖/值班；不推广AZ零RPO |

先比较同一业务与治理范围，再看合格恢复路径；不把平台原生SLA、目标、参数和本轮未测结果混成一列。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N关键业务产品，固定获准地域/保护/RPO-RTO与恢复依赖。A合规自管备区，B资格匹配的原生managed DR，不指品牌；实际复制/compute/演练/值班需报价。

`A = 3000 + volume × 200; B = 9000 + volume × 100`

| 合格关键数据产品/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,000 | 10,000 |
| 60 | 15,000 | 15,000 |
| 200 | 43,000 | 29,000 |

合成恢复实施预算交点: **60** matched critical data products/month. 60产品仅为固定假设预算线交点，不是原生灾备限制、恢复时间或监管容忍度。

未创建备区/复制/切流/恢复或测权限、数据丢失和时限；无实测RPO/RTO、SLA验证或金融合规批准。BQ managed原文已在网络恢复后核对，不代表演练通过。


## 🛠️ 售前与生产落地 Checklist

- [ ] Owner批准业务范围/RPO/RTO/地域/只读写边界
- [ ] 区分AZ、区域DR、损坏恢复与failback
- [ ] 盘点表、策略、代码、作业、语义、index/model/agent依赖
- [ ] 按当前原生资格/edition/对象与Private Preview核覆盖
- [ ] 保护不匹配就替代/停止，不关闭RLS/掩码/身份
- [ ] 验源/Gold/文档恢复点与完整查询及允许/拒绝
- [ ] 演练容量/连接/暂停/重启/对账与业务开放
- [ ] 计双端复制、compute、流量、恢复与演练/值班成本

### 每日能力突破雷达（已核验与未核验分开）

当前Databricks managed DR为gated能力，已列Genie Agent资产但排除会话、AI Search index与模型endpoint；row/mask/ABAC复制有Private Preview范围。[P4] Snowflake Cortex Search已支持复制，replication-group与failover-group在激活/计费上不同，不能沿用“所有检索必重建”。[P6] Fabric体验级恢复与home region依赖仍要逐item核验。[P1][P2] 以上均未由本轮演练复现。

### Sources / 来源

- **[P1] [Fabric reliability and regional recovery](https://learn.microsoft.com/en-us/fabric/security/reliability-fabric)** — AZ resilience, OneLake cross-region opt-in, Power BI behavior, home-region dependencies and manual restoration differ. OneLake DR does not cover external storage or automatically restore all item execution. Vendor recovery descriptions are not measured here.; accessed 2026-12-23.
- **[P2] [Fabric experience-specific recovery](https://learn.microsoft.com/en-us/fabric/security/experience-specific-guidance)** — Per-item code/configuration/schedules/references and external dependencies need recovery. The documented recovery plan assumes the tenant home region remains operational; use exact item guidance, not a blanket all-agents guarantee.; accessed 2026-12-23.
- **[P3] [Databricks disaster-recovery strategy](https://docs.databricks.com/aws/en/admin/disaster-recovery)** — Current guidance recommends managed DR for qualified AWS/Azure scope and DIY for exclusions/cross-cloud/active-active requirements. HA, regional DR and corruption recovery differ.; accessed 2026-12-23.
- **[P4] [Databricks managed DR current scope](https://docs.databricks.com/aws/en/admin/managed-disaster-recovery)** — Access is gated. UC managed data/workspace assets are selectable categories; external tables replicate metadata only. Genie Agents are listed but not conversation history; AI Search indexes, model endpoints and other assets are excluded. Row/mask/ABAC replication has Private Preview constraints.; accessed 2026-12-23.
- **[P5] [Snowflake replication and failover groups](https://docs.snowflake.com/en/user-guide/account-replication-intro)** — Replication versus promotable failover groups, selected-object consistency, edition/region groups and account objects have explicit contracts. Database replication does not prove every external application dependency is recovered.; accessed 2026-12-23.
- **[P6] [Cortex Search replication behavior](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-replication)** — Search services can replicate with parent databases. Replication-group serving and failover-group suspension until promotion differ; serving charges and replication charges are separate.; accessed 2026-12-23.
- **[P7] [BigQuery managed disaster recovery](https://docs.cloud.google.com/bigquery/docs/managed-disaster-recovery)** — Full official page reviewed after connectivity recovered: Enterprise Plus/backfill/paired reservations, hard versus soft promotion, potentially unreplicated ACLs, baseline versus autoscaling capacity and scheduled-query recreation are distinct. No failover was performed.; accessed 2026-12-23.
- **[P8] [BigQuery ordinary cross-region dataset replication](https://docs.cloud.google.com/bigquery/docs/data-replication)** — Official indexed excerpts distinguish multi-region location from cross-region redundancy and ordinary replication from managed total-region-outage failover. Not independently exercised.; accessed 2026-12-23.
- **[P9] [Redshift Multi-AZ deployment](https://docs.aws.amazon.com/redshift/latest/mgmt/managing-cluster-multi-az.html)** — Provisioned RG/RA3 Multi-AZ protects against AZ failure within a region. Its documented RPO/SLA scope must not be generalized to a full-region outage or the entire AWS analytical application.; accessed 2026-12-23.
- **[P10] [Redshift cross-region snapshot copies](https://docs.aws.amazon.com/redshift/latest/mgmt/cross-region-snapshot-copy.html)** — Official documentation excerpts describe asynchronous copies and restoring a new cluster in the destination region. This is not the same operation as Multi-AZ endpoint failover.; accessed 2026-12-23.

> 金融分析与问数的恢复边界/预算研究；无灾备演练、区域部署、保护变更、资金动作、模型benchmark或合规认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
