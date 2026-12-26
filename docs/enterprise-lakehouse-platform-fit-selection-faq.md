# 企业湖仓五平台全景 FAQ：已有生态、工作负载、治理责任与完整 TCO 决定选型

> [English](enterprise-lakehouse-platform-fit-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/enterprise-lakehouse-platform-fit/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/enterprise-lakehouse-platform-fit/cards.zh-CN.html)
> 主流行业 Data+AI 平台选型参考与合成预算；没有真实企业数据/迁移/云query/model、性能价格benchmark或平台总成本排名。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Microsoft/PBI/Entra生态与集成团队**：Fabric可优先验证SaaS/OneLake/BI-RTI-ML组成，但capacity/来源/权限/Preview合同不能忽略。[A1–A3][A15]
- **Spark/工程/ML/多引擎团队**：Databricks的Delta/UC与batch-stream/ML/BI可优先验证；native/foreign/compute/ops与开放格式出口分开。[A4–A6]
- **SQL分析/共享数据产品团队**：SnowflakemanagedSQL/warehouse/Snowpark/Cortex/分享可优先；Iceberg/catalog/region/edition/全费用仍要核。[A7–A9]
- **GCP数据仓库/SQL-Python/AI生态**：BQserverless与IAM/Knowledge/slots/BigLake组成可优先，不能把管理服务等零治理/全部methods相同。[A10][A11]
- **AWS既有源与云服务团队**：S3Tables/Glue-LF/IAM/Athena-Redshift/ML-AI/Quick按业务组合，多服务控制/账单/运维与DR仍自担。[A12–A14]

## 🎯 客户与架构师 Q&A

### Q1: 架构师怎样先画主流业务，而不是先选五个logo？

固定零售会员/订单、金融经营/反欺诈证据、制造供应链/维护、SaaS嵌入式分析或医疗商业scope；业务keys/grain/period/单位、OLTP权威、sourcecomplete/as_of与legalpurpose。Copper留获准raw/events/docs，silver质量/identity/幂等，goldcanonicalmetrics/权限；structuredSQL问数与文档RAG/onlinefeatures分别接。Controlplane负责catalog/context/identity/policy/version/budget/审计，dataplane实际query/stream/model。已有云/skills/BI/identity与运营owner决定可承受tradeoff，不从平台名字推断所有copy、权限、SLA或业务写权。

### Q2: Fabric与Databricks的客户分界怎么讲清楚？

Fabric适合重Microsoft/PBI/Entra已有投资、希望少自建服务集成的团队；OneLake与SaaSexperiences可复用data，但capacity/consumer/throttling/on-demand、native source/type/DDL、currentroles/Preview、DataAgent语言/region/rows都须核。[A1–A3][A15] Databricks适合有Spark/ML/工程、复杂batch-stream与open-data需求的团队，Delta/UC提供平台核心。[A4] 但warehouse/ML/online/nativegateway/compute-billing/治理成熟度不相同，open-formatmanaged/foreign/client/feature条件需PoC。[A5][A6] 两者都有SQL/ML/BI，不能只以“是否支持Spark/AI”选，也不能用既有license忽略人力/迁移/审计。

### Q3: Snowflake与BigQuery的分界是什么，哪些宣传不可当证据？

SQL-centric治理/数据共享、已有Snowflakewarehouse/Snowpark/Cortex与businessmetrics团队可先验证managedstorage/独立compute/sharing。[A7][A8] Iceberg/externalcatalog/ownstorage、platformfeature/region/DR/egress与recipientgovernance不同，文件开放不等0locking或全部app可搬。[A9] BQ适合GCP既有data/SQL-Python/AI/IAM与serverless分析，compute-storage、KnowledgeCatalog、BI/ML/ingestion/interfaces有丰富组成。[A10] On-demand/slots/commitment/query-budget/region/metadata methods各核，serverless不等0Ops/0idlecost/无限tenantcap。[A11] Vendor快/低TCO文案不是我们的nativebench；看客户同工作负载/rights/报价与运营，不给绝对性能/费用榜。

### Q4: AWS Lakehouse为何应讲composition，而不是同一个单品？

AWS可围绕S3Tables/Glue/LF+IAM、Athena/Redshift、sourcezeroETL、SageMaker/Bedrock与Quick组合，适合AWS既有OLTP/存储/安全/团队技能。[A12–A14] LF是governancecomponent不是所有data/ML能力，tablebucket/IRC/format、queryengine、services/roles/currentdata各有scope；sourceintegration不等全zero-copy/0fees。多服务给选择空间也增加identity/catalog/账单/observability/DR/迁移owner责任。先定客户end-to-end SLA/数据authority与技能，再核每个feature，不用“全AWS服务都已集成/同权限”一笔带过。

### Q5: 生态锁定与迁移路径如何写成客户能验收的资产清单？

分别列data formats/catalog/currentversion、SQL/DAX/语义metric、pipelines/jobs/CDC/sourcehistory、BI/apps/identity/permissions、Agentcontext/templates/models/onlinefeatures、logs/retention/DR、share/exports/commerciallicenses。Native逻辑、复制/开放文件/metadatavirtualization/跨cloudsharing各有不同保留和出口，不因为一张table能读就算平台迁移完成。[A3][A6][A8][A9][A13] Use shadow workloads、canonicalcounts/amounts/time/role负测、source祖先与版本receipt、old/newoverlap；unsupported/unknownHOLD，迁移不通过宽角色/漏列/默认0解决。

### Q6: 五平台TCO/PoC怎样比较，哪些是hardgate？

相同获准业务规模、sourcefreshness/质量/permissions、query/stream/ML/BI/Agent与业务SLA，用同currency/period和完整报价；compute/store/ingest/network/BI/AI/ops、license/privacy/audit、migration/oldoverlap与standby/DR都算。CU、DBU、credits、bytes/slots、RPU/KPU不是等价算力；paper中nativeperformance/prices/ROI未测，不填0/榜单。合成A15000+55N/B37500+10N在N500千platform-support单元各42500，不是五家nativeprices。Hardgate先核jurisdiction/region/features、source/schema/metric、roles/currentidentity、team/运维、consumer/authority与出口；没有source/rights合格不能靠价格抵消。

## 🧭 架构、决策树与时序

Business/既有生态→OLTP与medalliongold→structuredSQL+RAG/ML/BI→currentidentity/governance→source/SLA/成本/迁移验收；五平台比较不是logo/benchmark。

```mermaid
flowchart TD
 A[EnterpriseDataAI] --> B[业务/source/SLA/skills/identity]
 B --> F{既有生态与workload主导?}
 F -->|Microsoft/PBI| M[优先验证Fabric]
 F -->|Spark/ML工程| D[优先验证Databricks]
 F -->|SQLsharing| S[优先验证Snowflake]
 F -->|GCPwarehouse| G[优先验证BigQuery]
 F -->|AWSsource/services| W[验证AWScomposition]
 M --> H[Source/rights/region/全价/出口hardgates]
 D --> H
 S --> H
 G --> H
 W --> H
 H --> V{CustomerPoC合格?}
 V -->|否| R[HOLD;不单价抵消]
 V -->|是| P[Approvedplatform/operatingplan]
```

```mermaid
flowchart LR
 B[Business/estate] --> S[ApprovedOLTP/docs/events]
 S --> G[Medallion/canonicalgold]
 G --> Q[SQL/BI/Agents]
 G --> M[Features/ML]
 S --> R[ApproveddocumentRAG]
 I[Currentidentity/policy/catalog] -.-> Q
 I -.-> M
 I -.-> R
 Q --> E[Customer evidence]
 M --> E
 R --> E
 C[Fullquotes/skills/SLA/exit] -.-> E
```

```mermaid
sequenceDiagram
 participant B as Business
 participant A as Architect
 participant P as Platform
 participant O as Owner
 B->>A: Scope/estate/SLA
 A->>P: Approvedsameworkloads/roles
 P-->>A: Facts/errors/contracts
 A->>O: FullTCO/PoC/exit evidence
 O-->>A: Approvedselection/HOLD
 Note over B,O: Featuresnotcomparablebenchmarksorauthority
```

![五平台选型：business、生态、治理与全价](enterprise-data-ai-20261226/enterprise-lakehouse-platform-fit/architecture.zh-CN.svg)

**OLTPauthority、data formats/catalog、query/streams/models、currentpolicy/consumer、全TCO/SLA与平台出口不同。**

## 📊 平台与架构选型矩阵

| 平台 | 客户/生态 | 核心架构 | 责任/限制 | PoC门禁 | TCO/出口 |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A3][A15] | Microsoft/PBI/Entra | SaaS/OneLake/experiences | Capacity/Preview/sourcepolicy | Nativepaths/roles/region | CU/license/AI/迁移 |
| Databricks [A4–A6] | Spark/ML/工程 | Delta/UC/SQLstreamsML | Compute/client/ops | Formats/quality/roles | DBU/VM/AI/出口 |
| Snowflake [A7–A9] | SQL/data-products | Managedstorage/warehouses | Catalog/sharing/edition | Query/consumer/region | Credits/allservices/出口 |
| BigQuery [A10][A11] | GCP/SQLPython/AI | Serverless/storagecompute | Bytes/slots/IAM/methods | Sameworkload/rights | Query/store/AI/出口 |
| AWS [A12–A14] | AWSsource/services | Lakehousecomposition | Multiservice/identity/ops | Endtoendcontracts | RPUs/services/network/出口 |

客户画像是建议优先PoC，不是成熟度/性能/费用/锁定度评级；所有selection依customerhardgates与完整quote。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千platform支持单元；A15000+55N/B37500+10N，500时各42500。非五平台nativeprices/ROI/等价算力。

`A = 15000 + volume × 55; B = 37500 + volume × 10`

| 千platform支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 20,500 | 38,500 |
| 500 | 42,500 | 42,500 |
| 1,000 | 70,000 | 47,500 |

合成平台运行支持交点: **500** thousand platform-support units. 500不是vendor价格/性能、锁定度或business资格测量。

未跑nativecloud/SQL/model/迁移/真实企业或价格benchmark；业务/source/权限/region/运营/全价/出口待客户PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Businesspurpose/OLTPauthority
- [ ] Source/keys/grain/period/units
- [ ] Medallion/canonicalmetrics/quality
- [ ] Existingcloud/BI/identity/skills
- [ ] Nativefeature/mode/region/Preview
- [ ] Actualroles/consumer/negativegates
- [ ] Samequery/stream/model/SLAcases
- [ ] Fullquotes/license/ops/privacy/DR
- [ ] Formats/SQL/BI/AI/jobs/exitplan
- [ ] Migration/oldoverlap/receipt/HOLD

### 每日能力突破雷达（已核验与未核验分开）

FreshFabric12月16integratedexperiences/capacity、DBX12月23lakehouse/formats/controls、Snowflakecloudservices/sharing/Iceberg、BQfullpage、AWSLF/S3Tables/zeroETL。[A1–A15] 不把文档更新/featurelist当当天launch或customerbenchmark。

### Sources / 来源

- **[A1] [Microsoft Fabric overview](https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview)** — FreshDecember16SaaS/OneLake/engineeringwarehouseRTIscienceBI/EntraPurviewFoundryintegration;notallfeaturesGA/zeroops/SLA.; accessed 2026-12-27.
- **[A2] [Fabric capacity contracts](https://learn.microsoft.com/en-us/fabric/enterprise/throttling)** — Freshcapacity/consumer/smoothing/ondemand/carryforward/costscope;notalltenantcontrolorfullTCO.; accessed 2026-12-27.
- **[A3] [Fabric source Mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Freshsource/coverage/types/DDL/sourcepolicyboundary;zerocopyinternalvsmanagedOLTPcopy different.; accessed 2026-12-27.
- **[A4] [Databricks lakehouse](https://docs.databricks.com/aws/en/lakehouse)** — FreshDecember23Spark/Delta/UC/medallion/batchstreamMLBI/lifecycle;notallformats/roles/compute equivalent.; accessed 2026-12-27.
- **[A5] [Databricks cost controls](https://docs.databricks.com/aws/en/admin/usage/)** — FreshDecember23billing/tags/usagepolicyPublicPreview/rateBeta/budgets;notautomaticTCOorallhardcaps.; accessed 2026-12-27.
- **[A6] [Databricks Iceberg](https://docs.databricks.com/aws/en/iceberg/)** — Freshmanagedforeign/REST/runtime/GA-vPreview/formatfeature/readwrites differences;openformatnotplatformexit.; accessed 2026-12-27.
- **[A7] [Snowflake architecture](https://docs.snowflake.com/en/user-guide/intro-key-concepts)** — Freshmanagedstorage/independentwarehouses/cloudservices/SQLSnowpark/dataengineering/AI/sharing/hybridIceberg;notallcost/permissionssame.; accessed 2026-12-27.
- **[A8] [Snowflake sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Freshreadonlydirectsharing/supportedobjects/consumercompute/readeraccount/regionalfulfillmentdifferent;notfullappmigration.; accessed 2026-12-27.
- **[A9] [Snowflake Iceberg contracts](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Freshmanagedexternal/catalog/storage/rights/maintenance/region/egress/DR;notallopencatalogfreecomplete.; accessed 2026-12-27.
- **[A10] [BigQuery overview](https://docs.cloud.google.com/bigquery/docs/introduction)** — FreshfullpageSQLPython/compute-storage/IAM/KnowledgeCatalog/AI/ingest/openformats/BI/interfaces;notallsubfeaturesGAorqueryperformance measured.; accessed 2026-12-27.
- **[A11] [BigQuery cost controls](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)** — Officialindexedfreshbytes/slots/baseline/autoscale/quotas/commitment;fullpageunverified/nopublicquotesmeasured.; accessed 2026-12-27.
- **[A12] [AWS Lake Formation](https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html)** — FreshS3/Glue/LF plusIAM/integratedengines/hybrid/multisource/share/audit;componentnotwholeLakehouse.; accessed 2026-12-27.
- **[A13] [S3 Tables](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html)** — Freshtablebucket/Iceberg/s3tables namespace/Glue/direct/engine/maintenance;notallIAMengineformat compatibility.; accessed 2026-12-27.
- **[A14] [Redshift zero-ETL](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl-using.html)** — Freshnative/app/selfmanagedsources/initialreplicate/query/regions/separateprices;notallzero-copy/fees/semantics.; accessed 2026-12-27.
- **[A15] [Enterprise Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshGAreadonlycurrentuser/English/region/output/ALM/Previewcontext;DataAgentnotfullplatform/parentauthority.; accessed 2026-12-27.

> CloudAI SolutionArchitect/业务/Data/BI/ML/identity/FinOps；主流行业public/synthetic研究，不做生僻科研、native性能或价格承诺。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
