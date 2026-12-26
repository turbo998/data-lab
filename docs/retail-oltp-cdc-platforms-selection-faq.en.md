# Retail OLT P replication FAQ: compare Mirroring, Debezium/Kafka, Fivetran and ADF semantics before costs

> [中文](retail-oltp-cdc-platforms-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-oltp-cdc-platforms/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-oltp-cdc-platforms/cards.en.html)
> Member/order analytics and synthetic budgets. No real transactions/PII/native CDC/Kafka/SQL or latency runs; no marketing/reservations/refunds. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Supported current replica/existing Fabric**: qualify objects/types/deletes/DDL/identity, zero ETL isn't zero-copy/cost/SLA. [A1–A4]
- **Replay/multiple consumers**: Kafka/Debezium own logs/snapshots/i dem potent sinks/on call, EOS isn't E2E business once. [A5][A6]
- **Managed connectors**: Fivetran monthly active keys/connections/resync contracts, updates aren't MAR. [A7][A8]
- **Existing ADF**: CDC Preview/Copy/watermark/Fabric differ, limits/continuous costs. [A9]
- **Five cloud targets**: gateway/apply, journal/soft delete, merge/append and AWS source/state/history differ. [A10–A16]

## 🎯 Customer and architect Q&A

### Q1: What business contract comes first?

Current state versus change history, analytics versus decisions. Define keys/tenants/versions/times/updates/deletes/TTL/corrections/coverage/rights/retention. Raw positions → silver i dem po ten ce/quality → canonical gold → BI/Agent. Current replica isn't audit ledger, capture checkpoint isn't query freshness, missing/NULL isn't zero. Source controls orders/refunds/marketing.

### Q2: Which Fabric source boundaries matter?

SQL primary/CDC conflicts/1000tables/types/LOB/precision/DDL re seed/source policies not propagated. [A1] Specific Azure Postgres versions/tier/primary/HA/PIT R/owner/DDL/full re seed/TRUNCATE/types differ, not all providers. [A2] Cosmos No SQL/continuous backup/write hub/TTL/identity/key rotation/private/CMK/type NULL differ. [A3] Snowflake objects/views12 h/back off/stage/case/DDL re seed/compute egress aren't all instant orders. [A4] Target rights/quality/coverage/costs/freshness separate.

### Q3: Why isn't open CDC free E2E exactly-once?

Postgres snapshot/WAL/offsets/topics/log retention/restarts/generated columns/DDL/dedicated identity/sinks need operations. [A5] Default atleast once/no internal ded up; distributed Connect/version/config/listed connectors participate in EOS with documented edge cases. [A6] Not all DBs/sinks/business side effects/recoveries once. Fixed keys/versions/i dem po ten ce/errors/replay/retention/on call tests remain. Broker delivery isn't analytics or transaction authorization.

### Q4: How compare Fivetran/ADF/Kafka bills?

Fivetran unique monthly keys per connection/target/table, same-key updates not recounted; historical/incremental/resync changes differ. [A7][A8] Official indexed only/full406, prices/contracts unverified.ADF CDC Preview source/target/no SHIR/complex/last published config,4General Purpose v Cores while processing—not all Copy/Fabric. [A9] Kafka adds brokers/Connect/log storage/network/people. Managed paths add source/target/reloads/audit/overlap.N/MAR/events/GB/CU/v Core aren't equivalent, use complete quotes.

### Q5: What target semantics differ?

Lake flow continuous paid classic gateway/30 day stage/server less apply schedules differ, Postgres node/slots can miss after fail over. [A10][A11] Open flow current+journal/keys/soft delete/ignored TRUNCATE/new column no backfill/rename-history/new key changes follow fresh body, older index differs. [A12] BQ merge current/no history, no PK append only/staleness/LOB require qualification, indexed only/full TLS failed. [A13][A14] AWS source/region/default Synced/read-only base/history exceptions/keys/collation/no ingest transform/F AI LED-old query able data differ. [A15][A16] Rights/gold/completeness/freshness independent, no old facts as transactions.

### Q6: What PoC/TCO gates apply?

Approved sources/columns/identity, snapshots/keys/deletes/TTL/precision NULL/LOB/schema/replay/outages/HA/PIT R/re seed/log pressure/gold query freshness/current RLS. Shadow canonical counts/amounts/corrections, no green connector proof. Native performance/repetitions unknown. Synthetic A3200+48N/B16400+15N cross400 million units/22400each, not MAR/CU/events prices. All source/connector/query/BI/AI/network/operations/reload/overlap costs, source authority.

## 🧭 Architecture, decision tree and sequence

Retail OLT P → approved capture → bronze/silver/gold → current rights BI/Agent. Checkpoints/query freshness/authority separate.

```mermaid
flowchart TD
 A[Retailreplication] --> K[Keys/deletes/TTL/schema/history]
 K --> F{Supportedcurrentreplica?}
 F -->|Yes| M[Managedmirroring/zeroETL]
 F -->|No| E{Replay/multiconsumers?}
 E -->|Yes| D[Kafka/idempotence/oncall]
 E -->|No| S[Connector/ADFmode]
 M --> G[Coverage/types/rights]
 D --> G
 S --> G
 G --> V{Goldfreshness/quality/costtested?}
 V -->|No| H[HOLD]
 V -->|Yes| R[Readonlyanalytics/sourceauthority]
```

```mermaid
flowchart LR
 S[RetailOLTP] --> C[Approvedcapture]
 C --> B[Bronze/positions/errors]
 B --> G[Canonicalgold]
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
 C->>G: Records/errors
 G-->>U: Allowedfacts/HOLD
 Note over S,U: Checkpointisn'tfreshness/authority
```

![Retail CDC: qualify sources before five targets](enterprise-data-ai-20261226/retail-oltp-cdc-platforms/architecture.en.svg)

**Logs/snapshots, capture positions, sink/query visibility, gold freshness/current rights/authority differ.**

## 📊 Platform and architecture decision matrix

| Target/path | Input semantics | Latency/concurrency | Governance/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A4][A9] | Mirroring/ADF different | Object/E2E unknown | No automatic policy copy | Types/DDL/TTL/re seed | CU/source/connector |
| Databricks [A10][A11] | Gateway/stage/apply | Capture!=queries | Classic/server less/UC | Slots/node/coverage | Gateway/apply/BI/AI |
| Snowflake [A12][A7] | Current/journal | Schedules/unknown | Keys/soft delete | TRUNCATE/schema | Runtime/query/reload |
| Google [A13][A14] | Merge/append only | Staleness/unknown | PK/events/roles | History/LOB/coverage | Capture/merge/query |
| AWS [A15][A16] | Source/target/history | Source specific/unknown | Synced/roles/collation | Keys/old F AI LED data | Source/query/BI/AI |

Four capture/integration options and five cloud targets are different dimensions, not identical SLA/cost rankings.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N million processing units.A3200+48N/B16400+15N cross400/22400each. Not MAR/events/CU/v Core/native price.

`A = 3200 + volume × 48; B = 16400 + volume × 15`

| Million processing units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,000 | 17,900 |
| 400 | 22,400 | 22,400 |
| 1,000 | 51,200 | 31,400 |

Synthetic CDC support crossover: **400** million processing units. 400 doesn't prove reliability/performance/native prices.

No native CDC/Kafka/SQL/source pressure/freshness/quality/rights/deletes/recovery/price PoC.


## 🛠️ Presales and production checklist

- [ ] Current state/history purpose
- [ ] Sources/versions/keys/tenants
- [ ] Snapshots/corrections/deletes/TTL
- [ ] Types/precision NULL/LOB/schema
- [ ] Logs/retention/i dem po ten ce
- [ ] HA/nodes/PIT R/re seed
- [ ] Capture → gold freshness
- [ ] Roles/RLS/CLS/network
- [ ] Non-equivalent billing units
- [ ] Authority/overlap/audit

### Daily capability radar (verified vs unverified)

Fresh Cosmos December 21/Lake flow December 23/Open flow body differs older index, ADF still Preview. [A1–A16] Fivetran/Google indexed only, not full price/performance checks or day launch.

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

> Retail Data Integration/DBA/platform/BI/AI/identity. Public/synthetic, no PII/native changes. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
