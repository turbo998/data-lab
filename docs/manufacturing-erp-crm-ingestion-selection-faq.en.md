# Manufacturing ERP/CRM ingestion FAQ: mirroring, CDC, SaaS connectors and business reconciliation differ

> [中文](manufacturing-erp-crm-ingestion-selection-faq.md) · [H5](enterprise-data-ai-20261225/manufacturing-erp-crm-ingestion/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/manufacturing-erp-crm-ingestion/cards.en.html)
> Manufacturing order/delivery/payment Data+AI reference and synthetic support.No real ERP/CRM, CDC, source permissions/delete completeness or operational writes tested. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze order/line/delivery/invoice/payment grain and source cutoff**: opportunities aren't orders, cancellations/refunds shouldn't disappear or become zero;medallion reconciliation differs from ingestion.
- **Native Mirroring reduces work for eligible sources, not everyAPI/zero-copy**:database, metadata andopen differ;existingAzureSQLCDC/targetpermissions need review. [I1][I14]
- **Datasphere mirrors, ADFODP, SaaSAPIs andDebezium differ**:qualify changes/deletes/checkpoints/staging/permissions/replay before realtime labels. [I4–I7][I11]
- **MAR is monthly distinct keys within scope, not table size/update counts**:multiple destinations/connections/tables differ;Salesforce deletes have exceptions and prices unverified. [I12][I13]
- **Five native entry points and fees differ**:Lakeflow types/states, Snowflakefiles/rows, Datastreamsource modes, AWSselectedapps+DB need review.ZeroETL doesn't replace semantics/access/questions. [I7–I10]

## 🎯 Customer and architect Q&A

### Q1: What comes first for ERP/CRM/invoice/payment questions?

Define business keys/grain, currency/period andsource cutoffs for orders/lines/deliveries/invoices/payments.Opportunities aren't orders;cancellation/refund status/amounts must not disappear or become unknown-zero.Copper retains authorized changes/provenance, silver handles keys/order/deletes/schema/completeness, gold defines approved metrics/current read/RLS.Questions/RAG use approved models/documents/as-of.Ingestion success doesn't prove relationships or authorize ERP/payment writes.

### Q2: When does Fabric Mirroring fit, and when can't it replace CDC/APIs?

Eligible sources needing low-maintenance analytical replicas can fit.Databasecopies, metadata shortcuts andopenwrites differ. [I1] AzureSQL writableprimary/existingCDC conflicts andnonpropagatedRLS/object/DDM/labels require review;do not disable existingCDC for green. [I14] BigQueryGA/read-only SQL still has key/reseed/backoff/history/tempdataset/GCS/Googlecost scope. [I2][I3] SAPviaDatasphere uses replicationflow/ADLS andPremiumOutbound fees, not genericSAPAPIs or free total costs. [I4]

### Q3: How should ADF/FabricDF andDebezium+Kafka be chosen?

For existingADF, SAPODP/orchestration/transforms, choose factoryCDC, mappingnative, incrcolumn orcustomwatermark;batchpipelines differ from continuousCDCresource.Renames/debug can reset checkpoints;source-specific keys matter. [I5] SAPODPstaging is internal, not a business source;change order, ODQ/hierarchy/licensing differ. [I6] Debezium/Kafka fits event/replay requirements with connector/topic/schema/retention/DLQ ownership.Initialsnapshot/resume differs from arbitraryhistory, andPGlogicaldecoding doesn't emitDDL. [I11] Watermarks aren't full harddelete capture;broker semantics aren't businesswrite authority.

### Q4: Are big tables necessarily costly withFivetran, and deletes complete?

DataIntegrationMAR tracks distinctprimarykeys per scope/calendar month, repeatedupdates once within scope.Account/destination/connection/table/otherproduct scopes don't globally deduplicate. [I12] Table size, events, tokens andMAR differ.Initial/resync/history/delete/APIpermissions/currentcontracts need connector review.Only officialsearch was available after406;no freewindows/discounts/customerprices claimed.Salesforce replicable/fieldhistory/OpportunityLineItem delete gaps andfinite deleted-record availability prevent universal historical delete guarantees. [I13]

### Q5: What are native landing points, and why isn't AWS zero-ETL only databases?

Fabric uses eligiblemirrors/ADF/FabricDF plusgold/semantics.LakeflowDB/SaaS/file/query/stream have different components/states;APIcursors aren't DB CDC. [I1][I5][I7] SnowflakeCOPY/Snowpipe consume files, Streaming rows/Kafka;source integration still needs connectors. [I8] Datastream has source/write-mode/LOB scope with incomplete full retrieval. [I9] CurrentAWS zero-ETL explicitly supports selectedSalesforce/SAP/ServiceNow apps, DB/self-managed sources, not the obsolete databases-only claim.Source/region/Glue/target requirements remain, not arbitraryAPIs or automaticbusiness metrics. [I10]

### Q6: What must PoC/TCO cover beyond tool management?

Test initial/steadychanges, duplicates/order/deletes, schema/key changes, outage beyondhistory, checkpointrenames/debug, reducedpermissions, recovery/gold reconciliation.Reseeds affect cost/freshness;don't reset production blindly.Review source readers, targetRLS, PII topic/staging/DLQ retention andAgent scope, not inherited permissions.Include sourcecompute/license/API, ingestion/gateway, storage/retention, network, query/BI/AI, SRE/reconciliation, migration/overlap.The150-connection crossover is synthetic support;no cloud latency/prices measured, blankquotes HOLD.

## 🧭 Architecture, decision tree and sequence

Source-specific ERP/CRM/files/API ingestion feeds authorized copper,silver keys/deletes/order/schema/completeness,andapprovedgold/BI/questions.Current identity,cutoffs andoperational authority differ.

```mermaid
flowchart TD
 A[ERP/CRM order reconciliation/questions] --> B[Freeze keys grain asof access]
 B --> C{EligibleDB/nativeintegration?}
 C -->|Yes| M[Qualify Mirror/Lakeflow/ZeroETL constraints]
 C -->|No| S{SaaSAPI or SAPODP?}
 S -->|SaaSAPI| F[Managedcursor/delete/MAR scope]
 S -->|SAPODP| D[ADFmapping/source/checkpoint/staging]
 S -->|Other| K[OwnedCDC/batch/customconnector]
 M --> G[Silver keys/delete/schema/completeness]
 F --> G
 D --> G
 K --> G
 G --> R{Metrics/access/provenance known andapproved?}
 R -->|No| H[HOLD;nozerofill/writes]
 R -->|Yes| Q[GoldBI/Agent/RAG readscope]
 Q --> X[CompletePoC/TCO/separatecommands]
```

```mermaid
flowchart LR
 S[ApprovedERP CRM files/APIs] --> I[Eligible native/managed/CDC]
 I --> C[Copperchanges/provenance]
 C --> V[Silverkeys deletes order schema completeness]
 V --> G[Approvedgold/semantic versions]
 G --> B[BI/structured questions]
 D[Approveddocuments/RAG] --> B
 B --> R[Currentidentity/asof/HOLD]
 P[Readers targetRLS checkpoints retention] -.-> I
 P -.-> V
 P -.-> B
 R --> X[Separateauthorized ERP/order/payment]
```

```mermaid
sequenceDiagram
 participant S as ERP/CRMsource
 participant I as Sourceconnector
 participant V as Silverreviewer
 participant G as Goldsemantics
 participant A as BI/Agentreader
 S->>I: Approvedinitial/change/API data
 I-->>V: Keys order/delete/schema/checkpoint scope
 V-->>G: Reconciledknown scope orHOLD
 A->>G: Authorizedbusiness question
 G-->>A: Metrics/asof ormissing evidence
 Note over S,A: Connector success doesn't prove deletes or authorize ERP/payment writes
```

![Manufacturing orders: ingestion→medallion→approved questions](enterprise-data-ai-20261225/manufacturing-erp-crm-ingestion/architecture.en.svg)

**Source eligibility, change/delete completeness, checkpoints, gold metrics/current reads differ.Green connections do not establish reconciliation.**

## 📊 Platform and architecture decision matrix

| Platform | Entry/customer | Source/change boundary | Identity/operations | PoC/freshness | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [I1–I6][I14] | Mirror/ADF/FabricDF;M365/SAP | DB/metadata/open;Datasphere≠ODP | SourceRLS/checkpoints/staging | Key/DDLreseed/API/ODP/asof | Source/Datasphere/gateway/query/BI |
| Databricks [I7][I11][I12] | Lakeflow/managed/CDC;UC/stream | DB/SaaS/file/query/stream states | UC/network/brokerSRE | Initial/incremental/deletes/replay | Gateway/serverless/MAR/compute/SRE |
| Snowflake [I8][I12] | Managedconnector+COPY/pipe/stream | Files/rows aren't all ERP/APIs | Stages/roles/errors/source review | SourceCDC/API andtargetloads | MAR/GB/compute/storage/network |
| BigQuery [I9][I12] | Datastream/managed/API routes | Source/mode/LOB/history | Source/targetpolicy;full review pending | Deletes/orderhistory/asofPoC | Ingest/query/storage/network/SRE |
| AWS [I10–I12] | ZeroETLselectedapps/DB orCDC | Currentapps with source/region limits | Source/Glue/Redshift/IAM | Initial/change/target/semantics | Source/Glue/Redshift/storage/SRE |

Platforms do not imply all connectors support all destinations.Qualify actualsource-sink versions, licenses andpermissions.Fee units differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N integrations.Lightnative support A=3600+90N;multi-source support B=12600+30N.Not MAR/DBU/GB/API oractualcloud rates.

`A = 3600 + volume × 90; B = 12600 + volume × 30`

| Integrationconnections N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 5,400 | 13,200 |
| 150 | 17,100 | 17,100 |
| 400 | 39,600 | 24,600 |

Synthetic support crossover: **150** integration connections. 150 reflects support arithmetic, not connector coverage, freshness orrealprice thresholds.

No real sources/CDC/deletes/checkpoints/access/cloud P95 tested.Fivetransearch facts only;contracts/prices explicitly unknown.


## 🛠️ Presales and production checklist

- [ ] Define order/line/delivery/invoice/payment keys/grain
- [ ] SeparateDBCDC/APIcursor/files/ODP/native
- [ ] Qualify source-sink version/license/regions
- [ ] Do not disable existingCDC/security forgreen
- [ ] PoCinitial/duplicates/order/deletes/schema
- [ ] Test checkpoint/history/rename/debug recovery
- [ ] ProtectPII staging/DLQ/targetRLS
- [ ] EstimateMAR per scope, not events/size
- [ ] Fixgold/current reads/documentRAG versions
- [ ] Quote source/ingest/storage/network/BI/AI/SRE

### Daily capability radar (verified vs unverified)

Fabriccurrentdocs confirm BigQueryMirroringGA with key/history/backoff/Googlecost scope. [I1–I3] LakeflowDecember 23 distinguishes connectors;AWS currentzeroETL includes selectedapps/self-managed, not DB-only. [I7][I10] No December 25/26launch ormeasured CDCbreakthrough.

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

> For manufacturing, ERP/CRM, Data/AI, identity/SRE owners.Public/synthetic reference, not sourceaccess, realtimeSLA or operational authority. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
