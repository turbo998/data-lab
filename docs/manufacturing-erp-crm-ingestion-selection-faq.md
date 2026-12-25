# 制造ERP/CRM订单协同选型 FAQ：Mirroring、CDC、SaaS连接器和业务对账不同

> [English](manufacturing-erp-crm-ingestion-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/manufacturing-erp-crm-ingestion/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/manufacturing-erp-crm-ingestion/cards.zh-CN.html)
> 制造订单-交付-回款Data+AI参考与合成集成维护预算；未连接真实ERP/CRM、运行CDC或验证源权限/删除完整性，不实施订单/付款写回。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定订单/明细/交付/发票/回款粒度与源截至时间**：CRM商机不是ERP订单，取消/退款不应自动删除或补零；铜银金负责业务对账，连接器只解决部分采集。
- **适用源的native Mirroring可省管道，但不是所有API/零拷贝**：database复制、metadata引用与open写入不同；AzureSQL既有CDC冲突与target权限需单独核。[I1][I14]
- **SAP Datasphere镜像、ADF ODP、SaaS API与Debezium路径不同**：源资格、变化/删除、checkpoint、staging、权限和重放责任先判断，别按“实时”名字选。[I4–I7][I11]
- **Fivetran MAR是scope内每月distinctkey，不是总表大小或更新次数**：多destination/connection/table不能全局合并；Salesforce删除并非全对象完整，当前价格/免费条款未核。[I12][I13]
- **五平台native入口和分析费用不同**：Lakeflow类型/状态、Snowflakefiles/rows、Datastream源模式、AWS当前selectedapps+DB都要核；ZeroETL不替代业务语义/权限/问数模型。[I7–I10]

## 🎯 客户与架构师 Q&A

### Q1: ERP、CRM、发票与回款要给业务问数，先做哪一步？

先确定订单头/明细、交付、发票和付款的业务键、粒度、币种/期间与source截至时间。CRM商机变化不等于已下订单；取消与退款是业务状态/金额，不应自动抹掉记录或把未知补0。铜层保留获准原始变化与来源，银层处理key/order/delete/schema与对账，金层定义获准指标和当前read/RLS。Data Agent/RAG只消费获准模型/文档并给source/as-of；采集成功不等于每条业务关系完整，更不授权ERP订单或付款写回。

### Q2: 何时选Fabric Mirroring，什么时候不能拿它替换既有CDC/API？

适用source需要低维护的分析副本，可先评估native mirror；database复制、metadata shortcut引用、open写入不是同合同。[I1] AzureSQL仅writableprimary，不能与既有CDC/SynapseLink等并用，sourceRLS/对象权限/DDM/labels不自动到OneLake；不能直接关既有CDC为mirror求green。[I14] BigQueryMirroring当前GA且SQLendpoint只读，但无PK变化可能reseed/backoff，低活动poll最多1h，history/tempdataset/GCS权限与Google成本要核。[I2][I3] SAPviaDatasphere要经过replicationflow/ADLS，并有PremiumOutbound费用，不是genericSAPAPI或所有费用免费。[I4]

### Q3: ADF/FabricDF与Debezium+Kafka怎么取舍？

已有ADF、SAPODP或业务调度/transform需求，按factoryCDCresource、mapping-nativeCDC、incrementalcolumn或customwatermark选择；pipelinebatch与CDCresourcecontinuous不同。Rename/activity/debug可resetcheckpoint，explicitkey要按source唯一。[I5] SAPODP的staging是connector内部，不把它当普通业务入口；多变化同key顺序、ODQ/hierarchy与source资格独立。[I6] Debezium+Kafka适合需要事件分发/重放且能承担connector/topic/schema/retention/DLQ运维的团队；initialsnapshot与resume/delete不同于任意全history，DDL不作为该PGCDC事件输出。[I11] 不把timestamp增量当完整harddelete捕获，也不把brokerexactlyonce当业务writeback授权。

### Q4: Fivetran遇到大表是否一定贵，删除是否一定完整？

DataIntegration MAR按同scope/calendar month的distinctprimarykey计，重复更新不重复计同一key；account/destination/connection/table及其他产品scope不同，不能全局去重。[I12] 总表大小、CDC事件数、模型token和MAR不是同单位。Initial/resync/historymode、删除捕获、sourceAPI权限与当前合同需按connector核；本班仅官方搜索、直接页面406，不声明免费窗口/折扣/客户价。Salesforce有replicableobjects、fieldhistory与OpportunityLineItem删除缺口，历史删除可用期有限，不能承诺全对象任意时长补删。[I13]

### Q5: 五平台常见落点有哪些，不要再把AWS zeroETL说成仅支持数据库？

Fabric使用合格Mirroring/ADF或FabricDF并建立gold/语义；DatabricksLakeflow的DB、SaaS、file、query、stream有不同组件/状态，SaaScursor不等DBCDC。[I1][I5][I7] SnowflakeCOPY/Snowpipe消费文件、Streaming消费rows/Kafka，具体sourceCDC/API仍要connector。[I8] BigQueryDatastream有source/write-mode/LOB变化边界，本班完整文档未取得。[I9] AWS现行zeroETL明确包含selectedapps如Salesforce/SAP/ServiceNow以及DB/self-managedsources，不能沿用“只DB”的旧判断；但source/region/Glue/target要求逐项核，不等任意API或业务指标自动完成。[I10]

### Q6: PoC/TCO怎样覆盖管理工具之外的真实工作？

至少测initial+steadychanges、duplicate/reorder/delete、schema/PK变更、source/API停机超history窗口、checkpointrename/debug、权限缩小、恢复与gold对账；DDL/reseed可能影响费用和时效，不在生产盲目reset。核source读者、targetRLS、PII的topic/staging/DLQ保留与DataAgent权限，不推定源权限复制。完整成本含sourcecompute/license/API、ingestion/gateway、storage/retention、network、query/BI/AI、SRE/对账和迁移双跑。A/B150集成连接交点仅合成维护预算；未测latency/云费，报价空白HOLD。

## 🧭 架构、决策树与时序

ERP/CRM及文件/API采集选择source-specific路径；铜层保存获准变化，银层核key/delete/order/schema/完整性，金层语义服务BI/Agent。当前身份、源截止时间和业务写回授权独立。

```mermaid
flowchart TD
 A[制造ERP/CRM订单对账与问数] --> B[冻结业务key/grain/as-of/权限]
 B --> C{源是合格DB或nativeintegration?}
 C -->|是| M[核Mirror/Lakeflow/ZeroETL真实source限制]
 C -->|否| S{SaaSAPI或SAPODP?}
 S -->|SaaSAPI| F[核managedconnector/cursor/delete与MAR]
 S -->|SAPODP| D[ADFmapping/source/checkpoint与staging]
 S -->|其他| K[可运维CDC/batch/customconnector]
 M --> G[Silverkey/delete/schema/完整性对账]
 F --> G
 D --> G
 K --> G
 G --> R{指标/权限/来源获准且已知?}
 R -->|否| H[HOLD;不补零不写回]
 R -->|是| Q[Gold BI/Agent/RAG只读消费]
 Q --> X[完整PoC/TCO与独立业务命令]
```

```mermaid
flowchart LR
 S[Approved ERP CRM file/API sources] --> I[Eligible native/managed/CDC ingestion]
 I --> C[Copper source changes and provenance]
 C --> V[Silver keys deletes order schema completeness]
 V --> G[Gold approved metric/semantic versions]
 G --> B[BI or structured questions]
 D[Approved documents/RAG] --> B
 B --> R[Current identity result as-of or HOLD]
 P[Source readers target RLS checkpoints retention] -.-> I
 P -.-> V
 P -.-> B
 R --> X[Separate authorized ERP/order/payment service]
```

```mermaid
sequenceDiagram
 participant S as ERP/CRM source
 participant I as Source-specific connector
 participant V as Silver reviewer
 participant G as Gold/semantic service
 participant A as BI or agent reader
 S->>I: Initial/change/API data under approved access
 I-->>V: Keys order/delete/schema/checkpoint scope
 V-->>G: Reconciled known scope or HOLD
 A->>G: Current authorized business question
 G-->>A: Approved metrics/as-of or missing evidence
 Note over S,A: Connector success doesn't prove complete deletes or authorize ERP/payment writes
```

![制造订单协同：采集→铜银金→获准问数](enterprise-data-ai-20261225/manufacturing-erp-crm-ingestion/architecture.zh-CN.svg)

**Source资格、变化/删除完整性、checkpoint、gold指标与当前read权限分开；完整对账不从连接状态green推导。**

## 📊 平台与架构选型矩阵

| 平台落点 | 入口/客户画像 | source/变化边界 | identity/运维 | PoC/时效 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [I1–I6][I14] | Mirror/ADF/FabricDF；M365/SAP现有团队 | DB/metadata/open不同；Datasphere≠ODP | SourceRLS不继承；checkpoint/staging核 | PK/DDLreseed、API/ODP资格/as-of | Source/Datasphere/gateway/query/BI |
| Databricks [I7][I11][I12] | Lakeflow/managed/CDC；UC/stream团队 | DB/SaaS/file/query/stream状态不同 | UCconnection/network与brokerSRE | Initial/incremental/deletes/重放对账 | Gateway/serverless/MAR/compute/SRE |
| Snowflake [I8][I12] | Managedconnector+COPY/pipe/stream | Files/rows非genericERP/SaaSAPI | Stages/role/error记录/source另核 | SourceCDC/API与目标loads分别核 | MAR/GB/compute/storage/network |
| BigQuery [I9][I12] | Datastream/managed/API路径 | Source/write-mode/LOB/history不同 | Source权限/targetpolicy；完整待核 | Deletes/orderedhistory/as-of需PoC | Ingest/query/storage/network/SRE |
| AWS [I10–I12] | ZeroETLselectedapps/DB或CDC/managed | Currentapps覆盖但source/region有界 | Source/Glue/Redshift/IAM另核 | Initial/change/target/业务语义独立 | Source/Glue/Redshift/storage/SRE |

横向比较目标平台并不意味着每个connector支持所有destinations。Fivetran/CDC/ADF具体source-sink版本、许可与权限要核；费用单位也不等价。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N集成连接；轻量native维护A=3600+90N，多源整合维护B=12600+30N。只是维护假设，不是MAR、DBU、GB、API或actual云价。

`A = 3600 + volume × 90; B = 12600 + volume × 30`

| 集成连接N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 5,400 | 13,200 |
| 150 | 17,100 | 17,100 |
| 400 | 39,600 | 24,600 |

合成维护预算交点: **150** integration connections. 150只是维护算术；不是nativeconnector覆盖、freshness或真实价格阈值。

未连接真实源/运行CDC/验证delete、checkpoint、权限或云P95；Fivetran仅搜索事实，真实合同/费用未知保持明确。


## 🛠️ 售前与生产落地 Checklist

- [ ] 订单/明细/交付/发票/回款key与grain明确
- [ ] 分DBCDC/SaaScursor/file/ODP/nativeintegration
- [ ] Source-sink版本/许可/region状态核对
- [ ] 不关既有CDC或安全政策求green
- [ ] Initial/duplicate/order/delete/schema PoC
- [ ] Checkpoint/sourcehistory/rename/debug恢复核
- [ ] Staging/DLQ/PII保留与targetRLS验收
- [ ] MAR按scope而非事件数/表大小估
- [ ] Gold指标/当前read/文档RAG版本明确
- [ ] 补source/ingest/storage/network/BI/AI/SRE报价

### 每日能力突破雷达（已核验与未核验分开）

本班Fabric当前文档确认BigQueryMirroringGA，但key/history/backoff/Google费用仍有边界。[I1–I3] DatabricksLakeflow12月23说明多类connector不同；AWS当前zeroETL有selectedapps及self-managedsources，不能沿用仅DB结论。[I7][I10] 未核到12月25/26launch或本研究CDC性能突破。

### Sources / 来源

- **[I1] [Fabric Mirroring overview](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Fetched:database copying versus metadata shortcuts versus open mirroring;BigQuery GA/current source matrix;source-dependent near-real-time,not general SaaS API ingestion or business transforms.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I2] [Fabric BigQuery mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/google-bigquery)** — Fetched:GA OneLake replica/read-only SQL endpoint;replication compute free/capacity storage allowance,regularquerycost andGoogle costs separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I3] [BigQuery mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/google-bigquery-limitations)** — Fetched:primary-key-free updates/deletes can reseed/backoff;idle polling up to1hour;gateway/VNet requirements,export/tempdatasets/GCS permissions andCHANGES history/window restrictions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I4] [SAP mirroring via Datasphere](https://learn.microsoft.com/en-us/fabric/mirroring/sap)** — Fetched:SAP Datasphere replicationflow→ADLSGen2→OneLake;not the same as direct SAPODP connector. SAP Premium Outbound Integration pricing applies.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I5] [ADF CDC approaches](https://learn.microsoft.com/en-us/azure/data-factory/concepts-change-data-capture)** — Fetched:factory CDC resource,mapping-nativeCDC,auto incremental and customwatermark differ;pipelines batch versus CDCresourcecontinuous;name/debug/checkpoint resets and explicit checkpointkeys.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I6] [ADF SAP ODP CDC](https://learn.microsoft.com/en-us/azure/data-factory/connector-sap-change-data-capture)** — Fetched:ODP/SNC/source prerequisites,mappingdataflows preservechangeorder/checkpoints;uniquekey per source;staginginternal not reusable business datasource;hierarchies/ODQsubscription operations limited.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I7] [Databricks Lakeflow Connect](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/)** — Fetched,updatedDecember23:database/SaaS/file/query/stream connectors have different components/release states;initial+incremental where supported,serverless/UC/network policies;API cursor differs from DB CDC.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I8] [Snowflake loading options](https://docs.snowflake.com/en/user-guide/data-load-overview)** — Fetched:bulkCOPY files,Snowpipefile/serverlessGB billing,SnowpipeStreamingrows/Kafkaconnector;not universal source CDC/ERP integration. Crossregioncost anderrorhandling differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I9] [Datastream BigQuery destination](https://docs.cloud.google.com/datastream/docs/destination-bigquery)** — Official current search excerpts:source/write-mode-specific delete/LOB intermediate-change limitations. Full Google retrieval unavailable;no genericSaaS API coverage or complete eventhistory guarantee inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I10] [AWS zero-ETL integrations](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl-using.md)** — Fetched:current supported database,self-managed and selectedapps includeSalesforce/SAP/ServiceNow;Redshiftcluster/Serverless targets;source/region/Glue-specific requirements still apply. Not arbitraryAPI or business semantic transformation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I11] [Debezium PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)** — Fetched:consistentinitialsnapshot/rowchangeevents,resume/retainedsourceposition,sourceprivileges;logicaldecoding doesn't emitDDLchanges. No sourceenginecode implemented.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I12] [Fivetran MAR definition](https://fivetran.com/docs/core-concepts/usage-based-pricing)** — Official searchverified:distinctprimarykeys/month,once within scope,account/destination/connection/table andactivation scopes differ. Direct fetch406;currentdiscounts/free/resync/customerprices notverified.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I13] [Fivetran Salesforce connector](https://fivetran.com/docs/connectors/applications/salesforce)** — Official searchverified:replicableobjectdeleteexceptions,fieldhistory/OpportunityLineItem gaps andfinite deletedrecordavailability;sourcepermissions matter. Direct fetch406;no liveconnector tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[I14] [AzureSQL mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Fetched:writableprimary/sourceCDC conflict,table/type/DDLreseed restrictions;sourceRLS/objectpermissions/DDM/labels notpropagated,crosstenant unsupported,network/SAMI/UAMI qualification.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向制造业务、ERP/CRM、Data/AI、identity与SRE负责人；公开参考/合成预算，不给出源访问、实时SLA或订单/付款授权。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
