# 零售 OLTP 同步选型 FAQ：Mirroring、Debezium/Kafka、Fivetran 与 ADF 先比语义再比成本

> [English](retail-oltp-cdc-platforms-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-oltp-cdc-platforms/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-oltp-cdc-platforms/cards.zh-CN.html)
> 会员/订单分析同步架构与合成预算；无真实交易/PII、生产 CDC/Kafka/数据库操作或云延迟实测，不授权营销、库存预留或退款。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **只需受支持来源的当前分析副本、已有 Fabric 团队**：先验 Mirroring 的对象/类型/删除/DDL/身份，不把零 ETL 当零拷贝、零费用或业务 SLA。[A1–A4]
- **要可重放变更流、多消费者和自定义处理**：Debezium+Kafka 可控，但源日志、快照、重复/幂等、sink 与值班是自己的责任；EOS 不等业务端到端一次。[A5][A6]
- **很多 SaaS/数据库、偏托管 connector**：Fivetran 先看每月活跃 key、目标/连接与重同步合同，不拿 updates 次数当 MAR。[A7][A8]
- **已有 ADF 转换/编排**：区分 CDC 顶层 Preview、Copy/水位与 Fabric；source/target/SHIR/complex/持续费用逐项核。[A9]
- **五云目标选型不能只看 capture**：Lakeflow gateway/apply、Openflow journal/软删、BQ merge/append、AWS zero-ETL source/state/history 都有不同读权与时效门禁。[A10–A16]

## 🎯 客户与架构师 Q&A

### Q1: 零售会员、订单、退货同步，业务先问什么？

先决定要当前状态还是完整变更记录、运营看板还是实时决策；明确 key/机构租户、版本/时间、更新/删除/TTL/更正、初始覆盖与新表、权限和保留。铜层留获准原始记录与 source position，银层做幂等、质量和 schema 合同，金层固定会员/订单口径再供 BI/Agent。当前副本不是事件审计账本，捕获 checkpoint 不是 gold 可查询时间；source outage、缺表/NULL/不支持操作不能默认为业务0。下单、退款、营销权限仍在交易系统，不能因为复制成功自动执行。

### Q2: Fabric 四类 Mirroring 来源有哪些容易误判的分界？

Azure SQL 只读副本不支持，CDC/SynapseLink 可能互斥；1000表、类型/精度/LOB、DDL reseed 和源 RLS/列权限/掩码不透传需验。[A1] Azure PostgreSQL 是特定 Flexible Server/版本/层级/primary，HA/PITR/MVU、tableowner/replication、DDL restart/full reseed、TRUNCATE/类型/精度NULL不同，不是所有Postgres。[A2] Cosmos 是 NoSQL 与连续备份/写hub等条件；普通delete与TTL删除不同，keyrotation、identity/私网/CMK/类型NULL不能忽略。[A3] Snowflake 管理表/Iceberg/views/其他对象不同；views12小时、backoff、stage/gateway、identifiercase、DDL重载/compute/egress不适合承诺所有订单秒级实时。[A4] 所有来源的目标读权、字段质量/coverage、计费和业务freshness单独验。

### Q3: Debezium+Kafka 为什么不是“开源且端到端 exactly-once”？

PostgreSQL 快照接 WAL、offset/表topic；日志保留、snapshot restart、generated columns/DDL、专用 replication 身份与目标消费处理需运维。[A5] 默认 at-least-once，没有内部dedup；KafkaConnect distributed/版本/配置/connector条件可参与EOS，官方仍列knownedgecases。[A6] 这不证明每个数据库、sink、业务写副作用和故障恢复都一次。设计固定key/version/idempotentapply、错误隔离、retention budget/replay/runbook和重启/乱序/duplicate/delete/schema/源压力测试。只看broker“送到”不是用户看板或授权交易闭环，不默认给CDC超级权限。

### Q4: Fivetran、ADF 与自建CDC怎样用同一账单比较？

Fivetran MAR 按连接/目标/表等范围的月活跃key计数，同key当月反复更新不每次重计；初始历史与增量/重同步变更计费不同。[A7][A8] 当前仅官方检索摘要核验，fullpage406，价格/产品/合同必须再确认，不填freeplan或单价。ADF CDC顶层PublicPreview有特定source/target、SHIR/complex不支持/lastpublishedconfig；运行处理时GeneralPurpose4vCore费用，不能泛化Copy/水位到全保真CDC或Fabric同功能。[A9] Kafka算broker/Connect/source日志/存储/网络/人力，托管要算connector/source/目标compute/重载/审计/迁移双跑。业务N、MAR、events、GB、CU/vCore不是等价单位，先用完整报价工作表，而非用频率/更新次数给全部平台排名。

### Q5: Lakeflow、Openflow、Datastream、AWS 目标有哪些业务语义差别？

Lakeflow classic gateway持续capture并收费，UCstage30天与serverlessapply调度不同；停apply不等停source日志压力。Postgres node/slot failover可能缺数据，即使同名slot/green也不能当覆盖证明。[A10][A11] Openflow 当前+changejournal、identitykey、softdelete/ignoredTRUNCATE、新增列旧行不回填、rename/drop历史列与支持key-change要按最新body，旧检索描述已不同；单node/runtime/sourceauth另验。[A12] BQ merge保当前无完整history，noPK/append-only事件和staleness/LOB中间变化要核；当前仅官方indexed摘要，fullTLS未取，不承诺latency。[A13][A14] AWSnative/app/selfmanagedsource各有region条件；defaultSynced/readonlybase、history例外/keys/collation/无ingesttransform、删除source后FAILED仍可读旧data不等当前。[A15][A16] Query角色、gold语义、source完整与time freshness不同，不让Agent凭旧facts做实时动作。

### Q6: PoC/TCO的硬门禁怎么写？

先列获准sources/tables/columns/identity、fullsnapshot/key/deletes/TTL/rename/precisionNULL/LOB、initial coverage/增量/replay/schema/停机/HA/node/PITR/重载、source日志与存储压力、端到端gold可读时间和currentRLS/CLS。对影子订单检查canonicalcounts/金额/更正，不以捕获数或connectorgreen代业务正确。所有native latency/throughput/repetitions在这里未知。合成支持A3200+48N/B16400+15N在N400百万处理单元各22400；不是MAR/CU/events单位或nativepricing。全价包括source/connector/query/BI/AI/网络/运维/重载/迁移，保留源权威与零业务动作。

## 🧭 架构、决策树与时序

会员订单OLTP→受审capture/snapshot→铜银gold→currentrights BI/Agent；capture offset、sink可读、业务freshness与交易authority分开。

```mermaid
flowchart TD
 A[会员订单分析同步] --> K[Keys/删除/TTL/schema/历史合同]
 K --> F{受支持source/只需当前分析副本?}
 F -->|是| M[优先核managedmirroring/zeroETL]
 F -->|否| E{需事件重放/多消费者?}
 E -->|是| D[DebeziumKafka/幂等sink/值班]
 E -->|否| S[SaaSconnector/ADF模式]
 M --> G[Snapshot/类型/coverage/权利]
 D --> G
 S --> G
 G --> V{Gold时效/完整/成本已验?}
 V -->|否| H[HOLD;不猜业务0]
 V -->|是| R[ReadonlyBI/Agent/sourceauthority]
```

```mermaid
flowchart LR
 S[RetailOLTP] --> C[Approvedcapture]
 C --> B[Bronze/positions/errors]
 B --> G[Silver/goldcanonical]
 G --> Q[BI/Agentqueries]
 I[Currentidentity/policy] -.-> Q
 P[Retention/schema/coverage] -.-> C
 Q --> R[Reviewedanalytics]
 S --> A[Transactionauthority]
 R -.-> N[Noautomaticwrites]
```

```mermaid
sequenceDiagram
 participant S as Source
 participant C as Capture
 participant G as Gold
 participant U as User
 S->>C: Snapshot/changes/positions
 C->>G: Validatedrecords/errors
 G-->>U: Allowedcurrentfacts/HOLD
 Note over S,U: Capturecheckpointnotgoldfreshness/authority
```

![零售 CDC：先定来源语义，再选五平台目标](enterprise-data-ai-20261226/retail-oltp-cdc-platforms/architecture.zh-CN.svg)

**Source log/snapshot、capture checkpoint、sink/query可见、业务goldfreshness、currentrights与交易authority不同。**

## 📊 平台与架构选型矩阵

| 目标/路径 | 输入与语义 | Latency/并发 | 治理/运维 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A4][A9] | Mirroring/ADFmode不同 | 视对象/端到端待测 | 源权限不自动透传 | Types/DDL/TTL/reseed | CU/source/connector/审计 |
| Databricks [A10][A11] | Gateway/stage/apply | Capture!=query待测 | Classic/serverless/UC | Slot/node/coverage | Alwaysgateway/apply/BI/AI |
| Snowflake [A12][A7] | Openflow/currentjournal | 调度/目标待测 | Identitykey/softdelete | TRUNCATE/schema/历史 | Runtime/query/重载/AI |
| Google [A13][A14] | BQmerge/appendonly | Staleness/待测 | PK/操作/角色 | History/LOB/覆盖 | Capture/merge/query/AI |
| AWS [A15][A16] | Source/target/history | Source-specific待测 | Synced/roles/collation | Keys/FAILED旧data | Source/query/lake/BI/AI |

Mirroring/Debezium/Fivetran/ADF是capture/集成选项，五云是目标组成；两维不能拿native名称作同一SLA/成本榜。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N百万处理单元；A3200+48N/B16400+15N，400时各22400。不是MAR/events/CU/vCore或nativeprice。

`A = 3200 + volume × 48; B = 16400 + volume × 15`

| 百万处理单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,000 | 17,900 |
| 400 | 22,400 | 22,400 |
| 1,000 | 51,200 | 31,400 |

合成CDC支持交点: **400** million processing units. 400是教学预算，不证明source/sink可靠、性能或平台原价。

未跑nativeCDC/Kafka/数据库/SQL；source压力、时效/P95、完整性/权限/删除/恢复/报价待获准PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 当前副本/事件history业务目的
- [ ] Source/版本/表列keys/tenant
- [ ] Snapshot/更正/delete/TTL合同
- [ ] 类型/精度NULL/LOB/schema门禁
- [ ] Logs/offsets/retention/idempotence
- [ ] HA/node/PITR/reseedrunbook
- [ ] Capture→goldfreshness分别测
- [ ] Currentroles/RLS/CLS/network
- [ ] MAR/events/CU/vCore价格不混
- [ ] Sourceauthority/迁移双跑审计

### 每日能力突破雷达（已核验与未核验分开）

FreshCosmos12月21、Lakeflow12月23、Openflow最新schema/identitykeybody与olderindex不同；ADF仍Preview。[A1–A16] Fivetran/Google仅officialindexed字段核，fullpages未取，不冒充价格/latency测量或当天launch。

### Sources / 来源

- **[A1] [Azure SQL Mirroring limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Freshprimaryonly/CDC-SynapseLink-conflict/1000tables/sourceRLS-columnmasknotpropagated/typeprecisionLOB/DDLreseed;notallSQLtypes/freeendtoendSLA.; accessed 2026-12-27.
- **[A2] [Azure PostgreSQL Mirroring limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql-limitations)** — Fresh14–18/nonBurstable/primary/HA17+/1000tables/owner-replicationpermissionsnotpropagated/DDLrestart-reseed/truncateunsupported/precisionNULL;notallPostgres/providers.; accessed 2026-12-27.
- **[A3] [Cosmos DB Mirroring limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-cosmos-db-limitations)** — FreshDecember21NoSQL/7or30daycontinuousbackup/notmultiwrite/identitykeyrotation/writehub/deletesvsTTL/NULLtypes/endpointlimits;notallAPI/privateCMKcontracts.; accessed 2026-12-27.
- **[A4] [Snowflake Mirroring limits](https://learn.microsoft.com/en-us/fabric/mirroring/snowflake-limitations)** — Freshauth/cases/gateway/staging/objectmatrix/views12h/backoffhour/DDLreseed/compute-egress;notzero-copy/currentonlineSLA ornativePrivateLink.; accessed 2026-12-27.
- **[A5] [Debezium PostgreSQL](https://debezium.io/documentation/reference/stable/connectors/postgresql.html)** — Freshsnapshot/WALoffset/topics/dedicatedprivileges/generated-column/DDL/retention/failure semantics;nointernalenginecode reproduced.; accessed 2026-12-27.
- **[A6] [Debezium exactly-once](https://debezium.io/documentation/reference/stable/configuration/eos.html)** — Freshatleastonce/nointernaldedup/Connect3.3+distributed/config/listedconnectors/knownedgecases;notendtoendbusinessE2Eguarantee.; accessed 2026-12-27.
- **[A7] [Fivetran MAR](https://fivetran.com/docs/core-concepts/usage-based-pricing)** — Officialindexedsummaryfresh:uniqueidentifiersperconnection/table/month,initialhistoricalvsincremental/re-syncchanges;fullpage406,contract/pricesnotverified.; accessed 2026-12-27.
- **[A8] [Fivetran usage](https://fivetran.com/docs/core-concepts/usage-based-pricing/tracking-and-optimizing-usage)** — Officialindexedsummary:frequencydoesnotchangeMARfor sameactivekeys,monthreset;notallproduct/freeplanprices,quoteacceptancepending.; accessed 2026-12-27.
- **[A9] [ADF CDC resource](https://learn.microsoft.com/en-us/azure/data-factory/concepts-change-data-capture-resource)** — FreshPublicPreview/source-targetlists/nocomplex/SHIRunsupported/lastpublishedconfig/4GeneralPurposevCoreswhileprocessing;notallADF/Fabricorfreecontinuous.; accessed 2026-12-27.
- **[A10] [Lakeflow database connectors](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/cdc-overview)** — FreshDecember23continuousclassicgateway/UCstage30days/serverlessapply/classicchargesidle/network/source-specific;notallconnectorssameGA/failover/SLA.; accessed 2026-12-27.
- **[A11] [PostgreSQL connector limits](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/postgresql-limits)** — Freshofficialindexedsummary:source-node/slotfailovercanmiss/fullrefresh/names/250recommendation;connectoroverviewmax-vsrecommendedneedsverification,notgreenfullcoverage.; accessed 2026-12-27.
- **[A12] [Openflow PostgreSQL](https://docs.snowflake.com/en/en/user-guide/data-integration/openflow/connectors/postgres/about)** — Fresh11–18/sourceproviders/singlenode/auth/identitykey/current+journal/softdelete/truncateignored/newcolumnsnohistoricalbackfill/schemarenamechanges;oldindexdiffersfromfreshbody.; accessed 2026-12-27.
- **[A13] [Datastream BigQuery](https://docs.cloud.google.com/datastream/docs/configure-bigquery-destination)** — Officialindexedsummaryfresh:mergecurrentnohistory/appendonlyevents/primarykey/rowstaleness;fullpageTLS unavailable,noactualqueryperformanceverified.; accessed 2026-12-27.
- **[A14] [Datastream destination behavior](https://docs.cloud.google.com/datastream/docs/destination-bigquery)** — Officialindexedsummaryfresh:noPKappendonly/operationmetadata/PKchanges/LOBintermediatecapturesource-specific;fullpageTLS unavailable.; accessed 2026-12-27.
- **[A15] [Redshift zero-ETL](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl-using.html)** — Freshnative/app/selfmanagedsourcecatalog/initialthenreplication/region/pricingseparate;zeroETLisnotallfree/instant/SaaStransactions.; accessed 2026-12-27.
- **[A16] [Redshift zero-ETL considerations](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl.reqs-lims.html)** — FreshdefaultSynced/readonlybase/historyexception/sourcekeys/collation/noingesttransform/source-specificlatency/retention;historicalqueryabledataafterFAILEDnotcurrent.; accessed 2026-12-27.

> 零售DataIntegration/DBA/平台/BI/AI/identity共同评审；公开合同/合成预算，无交易CDC执行或PII。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
