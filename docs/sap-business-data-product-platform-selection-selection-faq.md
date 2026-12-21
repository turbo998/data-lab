# 制造财务与供应链SAP Data+AI选型 FAQ：数据产品共享、落地复制与事务回写分开设计

> [English](sap-business-data-product-platform-selection-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/sap-business-data-product-platform-selection/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/sap-business-data-product-platform-selection/cards.zh-CN.html)
> 合成制造企业SAP数据产品、财务分析与迁移预算；无SAP租户连接、授权/许可变更、云查询、数据复制、订单或财务过账。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：SAP Datasphere先将选定来源复制到ADLS，再由Fabric merge到OneLake，是明确两阶段read-only分析副本，不因zero-ETL名称变成不复制或直接操作S/4HANA。[S1][S2]
- **Databricks**：既有UC workspace可用BDC Connector/OpenSharing取获准data products并同步部分semantic metadata；不能把comments/keys/tags等同完整SAP业务权限、指标或事务API。[S3]
- **Snowflake**：SAP Snowflake与既有account的BDC Connect不同；通用跨cloud/region支持不能推广到私网路径，后者当前有same-AWS-region、Business Critical+等要求。[S4][S5]
- **BigQuery**：官方原文明示2026-07-28GA，但技术路径要求Enterprise Plus，并有FGAC/产品名、metadata refresh与可选cross-cloud cache约束；零拷贝不是零延迟/永不落地。[S6][S7]
- **AWS**：已公告BDC Connect forAthena，不能写成“只有ETL”；它与HANA federated connector、Glue OData读/增量、以及Datasphere读取AWS的反方向不同。客户当前GA/region/engine/entitlement仍须单独取证。[S8][S9][S10][S11][S12]
- **共同门禁**：按已安装/授权产品、company/period/currency/unit语义、有效身份、支持region与完整成本选型；bidirectional发布data product不是向ERP开采购单。

## 🎯 客户与架构师 Q&A

### Q1: 制造CFO与供应链负责人实际需要什么应用？

把SAP财务/库存/采购数据产品与非SAP渠道/供应商数据结合，回答同company、fiscal period、币种、单位、stock状态下的经营问题，再以获准文档RAG解释政策与证据。先确认权威业务对象、数据产品owner、as-of与目标权限，别从几十张raw table直接推导可执行业务结论。问数是只读；采购/付款动作通过独立获准ERP流程与批准人执行。

### Q2: Fabric SAP mirroring是否意味着没有landing/源费用？

不是。官方两阶段为Datasphere replication flow→ADLS Gen2，再经shortcut供Fabric mirroring持续merge到OneLake，SQL analytics endpoint只读。Fabric replication compute免费和capacity相关storage allowance不覆盖全部账单，query算力照常，Datasphere Premium Outbound Integration定价也适用。需核验source object、initial/delta/load频率与ADLS授权，不把副本水位当OLTP事务读。[S1][S2]

### Q3: Databricks的数据产品语义是否自动等于业务正确与合规？

BDC Connector需要双方admin配对、UC/OpenSharing设置与产品授权；当前文档列明comments、keys与governance tags等metadata同步。仍须核验joins、fiscal calendar、currency conversion、单位与权限映射，不能由标签存在推断全部业务规则正确。选用该connector还应审阅向SAP披露workload usage/operations信息的合同与治理范围；本研究不采集任何实际组织用量。[S3]

### Q4: Snowflake跨云可用，为什么金融/制造私网评审仍可能不通过？

一般integration支持商业region中的跨cloud/region产品共享，但VPS、Gov、中国部署有该integration的排除项；它的private connectivity目前限定Snowflake AWS与SAP tenant同region、Business Critical+且非trial。Control/storage端点及费用不同，SAP侧private requirement在CONNECT时评估，既有连接不是自动随source policy切换。不能把普通connect成功当当前private-path已验收，更不能由bidirectional产品发布推导ERP事务回写。[S4][S5]

### Q5: BigQuery GA之后还有什么具体架构限制？

当前technical guide要求Enterprise Plus，SAP Delta Sharing表不支持FGAC，并限制含特定特殊字符的产品名。Federated catalog是read-only，source metadata/commits要等背景refresh完成才可见，不保证零lag。Cross-cloud cache默认disabled；启用后在query所在Google region暂存文件，涉及独立residency/key-policy限制。接入zero-copy与缓存策略、源权利、消费者查询语义分别评审；不因GA就跳过客户region/产品适配。[S6][S7]

### Q6: AWS这几种SAP箭头如何避免看反？

BDC Connect forAthena是已公告的双向产品集成，本轮未据公告确认客户生产支持矩阵，标待验而不是假定不存在或已全GA。HANA federated connector是Athena读HANA；Glue OData是获准entity的read/track-changes/delta-token取数；Datasphere federateAthena/Redshift则是AWS数据进SAP分析。它们的source负载、token/并发、secret与权限、engine/region、语义与成本不同，不能相互代替验收。[S8][S9][S10][S11][S12]

### Q7: 零拷贝与更低稳定月费为何仍可能不值得立刻迁移？

合成A既有取数路径固定30000/月+60×千变更行，B获准产品路径固定40000+25×千变更行；同1000千行/月时为90000与65000，稳定交点约285.71千行。另设迁移400000、旧路径重叠4个月、观察24个月：迁移/双跑760000，节省25000/月，简单回本30.4个月；24月旧2160000、新2320000，仍多160000。它是完整预算what-if，不是厂商rate；SAP entitlement、query、网络/cache、治理、回滚的实际quote均待客户核验。

### Q8: 真正PoC应封存哪些证据？

同一获准data product/source版本、company/期间/币种/单位、权限/region/network、业务query与freshness目标，核验source变更/删除/重述、schema变化、metadata同步、cache与恢复。保存产品owner批准、有效consumer身份、真实query/水位/账单meter和源控制数；不以公告、metadata存在或query成功认证财务正确性。GA/Preview/announced/tenant enabled与合同价分别列明。

## 🧭 架构、决策树与时序

SAP权威产品或获准取数进入受治理分析层，与非SAP业务和文档证据结合；平台选择不合并产品共享、物理复制与ERP事务执行。

```mermaid
flowchart TD
 A[制造财务/供应链问数] --> B[已授权产品/源对象与业务合同]
 B --> C{既有平台/实际获准路径?}
 C -->|Fabric| F[Datasphere→ADLS→OneLake复制]
 C -->|Databricks| D[BDC/OpenSharing/UC semantics]
 C -->|Snowflake| S[Existing-account BDC/私网特定要求]
 C -->|BigQuery| G[EnterprisePlus/DeltaSharing/refresh/cache]
 C -->|AWS| W[BDC announced/HANA/OData方向区分]
 F --> V[同业务/权限/水位/region/费用PoC]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> O[Owner批准只读答案 ERP动作独立]
```

```mermaid
flowchart LR
 E[SAP authoritative sources] --> P[Authorized BDC data products]
 E --> D[Approved Datasphere extraction]
 D --> A[ADLS landing]
 A --> F[Fabric OneLake replica]
 P --> C[Approved consumer connector/catalog]
 F --> G[Typed business Gold/metrics]
 C --> G
 N[Non-SAP channels/suppliers] --> G
 Q[Approved policy documents] --> R[Scoped hybrid retrieval]
 G --> R
 R --> O[As-of answer/control evidence]
 O --> U[Business owner review]
 U --> X[Separate authorized ERP action path]
 I[Entitlement/identity/region/cache/semantics] --> C
```

```mermaid
sequenceDiagram
 participant S as SAP owner
 participant C as Consumer platform
 participant G as Business model
 participant A as Read-only application
 participant O as Owner
 S->>C: Approved product/source scope
 C->>C: Validate entitlement/region/identity/refresh
 C-->>G: Data plus explicit metadata/watermark
 G->>G: Company/period/currency/unit controls
 A->>G: Authorized structured question
 G-->>A: Scoped facts and evidence
 A-->>O: As-of answer and policy citations
 Note over A,O: Sharing products isn't posting ERP transactions
```

![制造财务：获准SAP产品、复制/共享与应用批准边界](enterprise-data-ai-20261221/sap-business-data-product-platform-selection/architecture.zh-CN.svg)

**Zero-copy、语义metadata与bidirectional产品分享不保证零lag、全权限透传、零总费用或可直接事务回写。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 架构/能力边界 | 工程/治理责任 | TCO/待验项 |
| --- | --- | --- | --- | --- |
| Fabric [S1][S2] | Datasphere+微软分析 | 两阶段read-only复制非无copy | Source/ADLS/OneLake水位/语义/权限 | Premium Outbound/query/storage/容量 |
| Databricks [S3] | 既有UC/Data+AI | BDC产品与选定metadata同步 | 双admin/业务语义/rights/usage披露 | BDC entitlement/compute/治理 |
| Snowflake [S4][S5] | 既有仓内业务分析 | 一般cross-cloud≠private同AWSregion路径 | Edition/region/endpoints/CONNECT状态 | SAP/warehouse/endpoint/data/ops |
| BigQuery [S6][S7] | BQ/Google数据团队 | GA/EnterprisePlus/FGAC与产品名限制 | Readonly catalog/metadata lag/cache residency | SAP CU/slots/网络/cache/治理 |
| AWS [S8–S12] | AWS lakehouse/SAP团队 | BDC公告、HANA/OData、反向federation不同 | 生产支持/engine/source负载/token/权限 | SAP/Athena/Glue/Lambda/网络/ops |

比较具体已核验路径，不由搜索空结果宣称厂商无该能力；公告/GA与客户region/entitlement/私网支持分别取证。

## 🧪 业务规模、TCO 拐点与七卡报告

A既有取数与B获准产品路径均为合成全预算假设，volume千条相同授权变更行/月，固定query强度/业务scope。1000千行的90000/65000与迁移模型月费一致；native合同rate未核，不作五厂商价排名。

`A = 30000 + volume × 60; B = 40000 + volume × 25`

| 千授权变更行/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 36,000 | 42,500 |
| 1,000 | 90,000 | 65,000 |
| 3,000 | 210,000 | 115,000 |

合成稳定路径交点: **285.71** thousand authorized changed rows/month. 约285.71千行是稳定预算交点；含迁移/双跑的回本另为30.4个月，不能混用。

同授权产品/业务粒度/权限/region/query/freshness；核验复制与metadata水位、cache/变更/控制数/费用/恢复，保留announced与GA不确定性。


### Migration horizon / 迁移期限

合成假设：一次性迁移 USD 400,000，旧平台月费 USD 90,000，新平台月费 USD 65,000，旧平台重叠运行 4 个月。

迁移加双跑成本 USD **760,000**；稳定月度节省 USD **25,000**；从新平台开始运行起的简单回本期：**30.4 个月**。24 个月内：旧路径 USD **2,160,000**，迁移路径 USD **2,320,000**。无正节省时无正回本期；未包含折现、增长、税费和风险。


## 🛠️ 售前与生产落地 Checklist

- [ ] 先确认已安装data product/源对象与许可
- [ ] Company/period/currency/unit/joins由owner验收
- [ ] 复制、共享与ERP事务执行分开设计
- [ ] Metadata同步不自动认证业务语义或权限
- [ ] GA/announced/region/edition/私网逐项核验
- [ ] Zero-copy路径中的cache落地/水位仍需治理
- [ ] SAP费用、compute/网络/治理/回滚纳入quote
- [ ] 迁移/双跑/horizon与稳定月费分别比较

### 每日能力突破雷达（已核验与未核验分开）

当前能力取证更新：Fabric SAP明确两阶段复制与Premium Outbound费用；BQ官方原文为2026-07-28GA，当前技术指南另有EnterprisePlus/FGAC/metadata/cache限制；AWS已公告BDC Connect forAthena，不能按旧ETL-only印象选型。均未声称12-22新launch或云实测。[S1][S6][S7][S8]

### Sources / 来源

- **[S1] [Fabric SAP mirroring architecture and costs](https://learn.microsoft.com/en-us/fabric/mirroring/sap)** — Two stages via Datasphere→ADLS→OneLake; read-only analytics. Fabric replication compute/free-storage allowance differs from source Premium Outbound/query/other costs.; accessed 2026-12-22.
- **[S2] [Fabric SAP Datasphere setup](https://learn.microsoft.com/en-us/fabric/mirroring/sap-datasphere-tutorial)** — Datasphere Premium Outbound entitlement, source-object/load selection, ADLS/shortcut/replication are explicit dependencies; no deployment executed.; accessed 2026-12-22.
- **[S3] [Databricks SAP BDC Connector](https://docs.databricks.com/aws/en/opensharing/sap-bdc/)** — Existing UC workspace, SAP/admin pairing, OpenSharing data products and selected semantic metadata sync. Usage/operations disclosures to SAP have contractual governance implications.; accessed 2026-12-22.
- **[S4] [Snowflake SAP integration choices and regions](https://docs.snowflake.com/en/user-guide/data-integration/zero-copy/about-sap-snowflake)** — SAP Snowflake versus existing-account BDC Connect; bidirectional products/cross-cloud differ from narrower private-path availability and excluded deployments.; accessed 2026-12-22.
- **[S5] [Snowflake SAP private connectivity](https://docs.snowflake.com/en/user-guide/data-integration/zero-copy/sap-sql/private-connectivity)** — Same-AWS-region, Business Critical+, nontrial; control/storage paths, source-side requirement and CONNECT-time evaluation. Endpoint/data charges apply.; accessed 2026-12-22.
- **[S6] [SAP BDC Connect for BigQuery GA announcement](https://cloud.google.com/blog/products/sap-google-cloud/sap-and-google-cloud-launch-bdc-connect-for-bigquery)** — Live official body explicitly announces GA July28,2026; older search snippets mentioning preview customers aren't a current Preview determination. Not reproduced performance or customer benefits.; accessed 2026-12-22.
- **[S7] [BigQuery SAP cross-cloud technical requirements](https://docs.cloud.google.com/lakehouse/docs/set-up-cross-cloud-connection-sap-bdc)** — Enterprise Plus; product-name/FGAC restrictions; metadata refresh; read-only federated catalog. Optional cross-cloud caching creates regional stored copies and has separate governance constraints.; accessed 2026-12-22.
- **[S8] [AWS SAP 2026 announcements](https://aws.amazon.com/blogs/awsforsap/sapphire-2026-how-aws-is-helping-sap-customers-move-faster-and-build-more/)** — Announces SAP BDC Connect for Athena. This announcement alone doesn't verify a customer's present GA/region/engine/entitlement matrix.; accessed 2026-12-22.
- **[S9] [Athena SAP HANA federated connector](https://docs.aws.amazon.com/athena/latest/ug/connectors-sap-hana.html)** — A separate documented HANA query path with Glue-connection/Lambda/Secrets Manager/permissions constraints; not identical to BDC Connect.; accessed 2026-12-22.
- **[S10] [Glue SAP OData options](https://docs.aws.amazon.com/glue/latest/dg/sap-odata-connection-options.html)** — Read entities/projections, track-changes and delta-token incremental pulls; not a BDC product-sharing interface.; accessed 2026-12-22.
- **[S11] [Glue SAP OData limits](https://docs.aws.amazon.com/glue/latest/dg/sap-odata-limitations.html)** — ODP token pagination differs from record-based partitioning; don't assume arbitrary concurrency from generic connector labels.; accessed 2026-12-22.
- **[S12] [AWS data into SAP Datasphere direction](https://docs.aws.amazon.com/sap/latest/general/rise-jra-datatovalue-bdc-aws.html)** — Athena/Redshift federation into Datasphere differs from consuming SAP products in AWS; arrows/direction matter.; accessed 2026-12-22.

> 企业SAP数据架构与透明预算；官方source能力范围与本客户启用/quote分开。没有SAP访问、复制、数据分享、凭据/许可变更或业务动作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
