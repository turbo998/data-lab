# Retail OLTP replication FAQ: compare Mirroring, Debezium/Kafka, Fivetran and ADF semantics before costs

> [中文](retail-oltp-cdc-platforms-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-oltp-cdc-platforms/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-oltp-cdc-platforms/cards.en.html)
> Member/orderanalytics andsyntheticbudgets. No realtransactions/PII/nativeCDC/Kafka/SQLorlatencyruns; no marketing/reservations/refunds. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Supportedcurrentreplica/existingFabric**:qualifyobjects/types/deletes/DDL/identity, zeroETLisn't zero-copy/cost/SLA. [A1–A4]
- **Replay/multipleconsumers**:Kafka/Debezium ownlogs/snapshots/idempotentsinks/oncall, EOSisn'tE2Ebusinessonce. [A5][A6]
- **Managedconnectors**:Fivetran monthlyactivekeys/connections/resynccontracts, updatesaren'tMAR. [A7][A8]
- **ExistingADF**:CDCPreview/Copy/watermark/Fabric differ, limits/continuouscosts. [A9]
- **Fivecloudtargets**:gateway/apply, journal/softdelete, merge/append andAWSsource/state/history differ. [A10–A16]

## 🎯 Customer and architect Q&A

### Q1: What business contract comes first?

Currentstateversuschangehistory, analyticsversusdecisions. Definekeys/tenants/versions/times/updates/deletes/TTL/corrections/coverage/rights/retention. Rawpositions → silveridempotence/quality → canonicalgold → BI/Agent. Currentreplica isn'tauditledger, capturecheckpointisn'tqueryfreshness, missing/NULLisn't zero. Sourcecontrolsorders/refunds/marketing.

### Q2: Which Fabric source boundaries matter?

SQLprimary/CDCconflicts/1000tables/types/LOB/precision/DDLreseed/sourcepoliciesnotpropagated. [A1] SpecificAzurePostgresversions/tier/primary/HA/PITR/owner/DDL/fullreseed/TRUNCATE/types differ, notallproviders. [A2] CosmosNoSQL/continuousbackup/writehub/TTL/identity/keyrotation/private/CMK/typeNULL differ. [A3] Snowflakeobjects/views12 h/backoff/stage/case/DDLreseed/computeegressaren'tallinstantorders. [A4] Targetrights/quality/coverage/costs/freshnessseparate.

### Q3: Why isn't openCDC free E2Eexactly-once?

Postgressnapshot/WAL/offsets/topics/logretention/restarts/generatedcolumns/DDL/dedicatedidentity/sinksneedoperations. [A5] Defaultatleastonce/nointernaldedup; distributedConnect/version/config/listedconnectorsparticipateinEOSwithdocumentededgecases. [A6] NotallDBs/sinks/businesssideeffects/recoveriesonce. Fixedkeys/versions/idempotence/errors/replay/retention/oncalltests remain. Brokerdeliveryisn'tanalyticsortransactionauthorization.

### Q4: How compare Fivetran/ADF/Kafka bills?

Fivetranunique monthlykeysperconnection/target/table, same-keyupdatesnotrecounted; historical/incremental/resyncchangesdiffer. [A7][A8] Officialindexedonly/full406, prices/contracts unverified.ADFCDCPreview source/target/noSHIR/complex/lastpublishedconfig,4GeneralPurposevCoreswhileprocessing—notallCopy/Fabric. [A9] Kafkaaddsbrokers/Connect/logstorage/network/people. Managedpathsaddsource/target/reloads/audit/overlap.N/MAR/events/GB/CU/vCore aren'tequivalent, usecompletequotes.

### Q5: What target semantics differ?

Lakeflowcontinuouspaidclassicgateway/30 daystage/serverlessapplyschedules differ, Postgresnode/slots canmissafterfailover. [A10][A11] Openflowcurrent+journal/keys/softdelete/ignoredTRUNCATE/newcolumnnobackfill/rename-history/newkeychangesfollowfreshbody, olderindexdiffers. [A12] BQmergecurrent/nohistory, noPKappendonly/staleness/LOBrequirequalification, indexedonly/fullTLSfailed. [A13][A14] AWSsource/region/defaultSynced/read-onlybase/historyexceptions/keys/collation/noingesttransform/FAILED-oldqueryabledata differ. [A15][A16] Rights/gold/completeness/freshness independent, nooldfactsastransactions.

### Q6: What PoC/TCO gates apply?

Approvedsources/columns/identity, snapshots/keys/deletes/TTL/precisionNULL/LOB/schema/replay/outages/HA/PITR/reseed/logpressure/goldqueryfreshness/currentRLS. Shadowcanonicalcounts/amounts/corrections, nogreenconnectorproof. Nativeperformance/repetitionsunknown. SyntheticA3200+48N/B16400+15Ncross400 millionunits/22400each, notMAR/CU/eventsprices. Allsource/connector/query/BI/AI/network/operations/reload/overlapcosts, sourceauthority.

## 🧭 Architecture, decision tree and sequence

RetailOLTP → approvedcapture → bronze/silver/gold → current rightsBI/Agent. Checkpoints/queryfreshness/authority separate.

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

![Retail CDC: qualify sources beforefive targets](enterprise-data-ai-20261226/retail-oltp-cdc-platforms/architecture.en.svg)

**Logs/snapshots, capturepositions, sink/queryvisibility, goldfreshness/current rights/authority differ.**

## 📊 Platform and architecture decision matrix

| Target/path | Inputsemantics | Latency/concurrency | Governance/ops | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A4][A9] | Mirroring/ADFdifferent | Object/E2Eunknown | No automaticpolicycopy | Types/DDL/TTL/reseed | CU/source/connector |
| Databricks [A10][A11] | Gateway/stage/apply | Capture!=queries | Classic/serverless/UC | Slots/node/coverage | Gateway/apply/BI/AI |
| Snowflake [A12][A7] | Current/journal | Schedules/unknown | Keys/softdelete | TRUNCATE/schema | Runtime/query/reload |
| Google [A13][A14] | Merge/appendonly | Staleness/unknown | PK/events/roles | History/LOB/coverage | Capture/merge/query |
| AWS [A15][A16] | Source/target/history | Sourcespecific/unknown | Synced/roles/collation | Keys/oldFAILEDdata | Source/query/BI/AI |

Fourcapture/integrationoptionsandfivecloudtargets aredifferentdimensions, notidenticalSLA/costrankings.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nmillionprocessingunits.A3200+48N/B16400+15Ncross400/22400each. NotMAR/events/CU/vCore/native price.

`A = 3200 + volume × 48; B = 16400 + volume × 15`

| Million processing units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,000 | 17,900 |
| 400 | 22,400 | 22,400 |
| 1,000 | 51,200 | 31,400 |

Synthetic CDC support crossover: **400** million processing units. 400 doesn'tprove reliability/performance/native prices.

No nativeCDC/Kafka/SQL/source pressure/freshness/quality/rights/deletes/recovery/price PoC.


## 🛠️ Presales and production checklist

- [ ] Currentstate/historypurpose
- [ ] Sources/versions/keys/tenants
- [ ] Snapshots/corrections/deletes/TTL
- [ ] Types/precisionNULL/LOB/schema
- [ ] Logs/retention/idempotence
- [ ] HA/nodes/PITR/reseed
- [ ] Capture → goldfreshness
- [ ] Roles/RLS/CLS/network
- [ ] Non-equivalentbillingunits
- [ ] Authority/overlap/audit

### Daily capability radar (verified vs unverified)

FreshCosmosDecember 21/LakeflowDecember 23/Openflowbodydiffersolderindex, ADFstillPreview. [A1–A16] Fivetran/Google indexedonly, notfullprice/performancechecks ordaylaunch.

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

> RetailDataIntegration/DBA/platform/BI/AI/identity. Public/synthetic, no PII/nativechanges. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
