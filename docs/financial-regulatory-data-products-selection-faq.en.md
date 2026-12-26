# Regulatory data products FAQ: source cutoffs, approved releases and regulator receipts are separate evidence

> [中文](financial-regulatory-data-products-selection-faq.md) · [H5](enterprise-data-ai-20261226/financial-regulatory-data-products/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/financial-regulatory-data-products/cards.en.html)
> Financial reporting-data preparation/explanation with synthetic support. No real customers/financial records, legal definitions/deadlines, submissions/amendments/compliance or cloud benchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze business cutoff/source completeness first**: keys/currency/corrections need approved mappings, not one timestamp.
- **History is not an approved release**: UTC/current schemas, logs/files, object retention, snapshots andzero-ETL states differ. [L1–L7]
- **Original/corrected/latest products differ**: preserve data/schema/SQL/metrics/approval references andreceipts.
- **Archive protections do not grant reads/legal approval**: qualify WORM/record/hold scopes without bypass. [L8][L9]
- **AI explains allowed versions only**: generation, submission, receipt andacceptance areindependent; unknownHOLD. [L10]

## 🎯 Customer and architect Q&A

### Q1: Which clocks must reporting products distinguish?

Business period/cutoff determines included transactions; source receipt/correction determines known facts; platform data/schema/SQL/metric versions determine reproduction. Define account/transaction/counterparty/currency owners, watermarks/completeness/late corrections. Bronze preserves approved facts, silver checks keys/currency/versions, gold implements approved mappings. Qualified customer owners supply legal schemas/deadlines/approvals, not this research.

### Q2: Why do Fabric history/longer retention not prove reproducibility?

UTC statement-wide history uses current schema withWarehouse/endpoint andretention differences, not source close orfrozenmapping/SQL/roles. [L1] Default30/range1–120 calendar days istechnical; actual cutoff can differ andincreases cannot recover cleaneddata. [L2] Preserve approved source/data/schema/SQL/metrics/approval/receipts, andqualify archives/current rights without blanketretention changes.

### Q3: What differs across Databricks/Snowflake/BigQuery?

Delta requires data andlogs; defaults30/7 differ, in-commit timestamps helpcopiedversions notbusinesscompleteclose. [L3] Snowflake usescurrent schema withobject/edition limits; Fail-safe isn'tordinaryhistory. [L4] BQsnapshot contentsare read-only butmetadata/expiry/access mutable; org/region/buffers/external/views/copies differ. [L5] Snapshots do notfreeze approval/semantics/clients/regulator receipts.

### Q4: Does AWS history/Synced prove accepted submission?

No. History isoffbydefault for supported sources/types; UTCactiveversion andretainedtables aren'tbusinessvalidity orapproval. [L6] Table states/checkpoints reportreplication, andviewaccess isprivileged—notallreportreaders. [L7] Sourcecompleteness/currency/keys/cutoffs differ. SubmitIDs/receipts/errors/acceptance mustcome fromapprovedinterfaces, not warehousegreen.

### Q5: How combine originals/corrections/archive/Agent explanations?

ReleaseIDs bind scope, data/schema/SQL/metrics, approvals, payloadhashes andindependentreceipts. Corrections retainparent/reasons/oldreceipts; latestanalytics doesn'tsilentlyreplacehistoricalrelease. ArchiveWORM/SharePointrecords/holds/attachments/versions differ; protectedsystemcopies mustnot beedited/removed. [L8][L9] Currentrights govern allowedhistory, andread-onlyAI cannot submit/amend/restoreoldprivilege. [L10]

### Q6: How validate and budget operational evidence?

Approvedsynthetic/deidentifiedtests coverlate/backfill/corrections, badkeys/currency, missing/unknown, schemachanges, oldreleases/current roles, caches/exports/archives andrealreceiptstates. Generation/transport/acceptance stayseparate, no fakecompliance orzeroexposure. Quote ingestion/history/versions/query/BI/AI/archives/review/audits/adapters/overlap. Synthetic A10000+80N/B24000+40N crosses350thousandsupportunits/38000 each, notregulatoryprices/deadlines/performance.

## 🧭 Architecture, decision tree and sequence

Approved business/source cutoff → bronze/silver/gold → versioned release/approvals → independent submission/receipt. History/latest analytics, archive/current rights andacceptance differ.

```mermaid
flowchart TD
 A[Reporting product] --> B[Approveddefinitions/cutoff/sources]
 B --> C[Keys/currency/completeness/versions]
 C --> V{Evidencequalified?}
 V -->|No| H[HOLD notzero/compliance]
 V -->|Yes| G[Gold/release/schema/SQL/approval]
 G --> R[Separateapprovedsubmit/receipts]
 R --> E[Original/correction/audit]
 E --> Q[CurrentrightsreadonlyAI]
 Q --> T[Archivepolicies/fullTCO]
```

```mermaid
flowchart LR
 S[Approved source facts] --> B[Bronzeversions]
 B --> M[Silverquality/keys]
 M --> G[Goldmapping/cutoff]
 G --> R[Approvedrelease]
 R --> X[Submitadapter/receipts]
 R --> A[Protectedarchive]
 R --> Q[CurrentrightsAI/BI]
 C[Corrections/parents] --> R
 I[Identity/approval/retention] -.-> A
 I -.-> Q
 X --> N[No AIacceptance claims]
```

```mermaid
sequenceDiagram
 participant S as Sourceowner
 participant G as Dataowner
 participant R as Approver
 participant T as Submitadapter
 participant A as ReadonlyAI
 S-->>G: Approvedcutoff/versions/completeness
 G-->>R: Releaseevidence orHOLD
 R-->>T: Approvedpayload
 T-->>R: Actualreceipt/error
 R-->>A: Allowedrelease/correction
 Note over S,A: Generation/transport/acceptance differ
```

![Reporting: source cutoffs, releases and receipts](enterprise-data-ai-20261226/financial-regulatory-data-products/architecture.en.svg)

**Business cutoffs, source versions, history, releases andreceipts differ. Currentidentity/legalapproval/retention areobject-specific.**

## 📊 Platform and architecture decision matrix

| Platform | History/data | Release controls | Rights/limits | PoC gates | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [L1][L2] | UTC/current schema | Gold/SQL/approval | Warehouse/endpoint/retention | Actualcutoff/source/rights | CU/history/BI/AI/archive |
| Databricks [L3] | Data/log/incommit | Versionedgold/UC/SQL | Historynotarchive | Copy/schema/parents | Storage/DBU/audits |
| Snowflake [L4] | Object/edition/schema | Release/roles/semantics | HistoryvsFail-safe | Retention/metadata/receipts | Storage/credits/AI |
| Google [L5] | Snapshotread-onlydata | Mappings/versions | Mutablemetadata/regions | Buffer/copies/policies | Copies/query/AI |
| AWS [L6][L7] | History/state/checkpoints | Gold/release/approval | Defaultoff/types/viewrights | Scope/actualreceipts | Versions/query/adapters |

Not universallegalretention/regulatorycertification. Historydays cannotrankcomplete reportingproducts.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandreleasesupportunits.A10000+80N/B24000+40N. Cross350/38000 each, notlegalprices/deadlines/throughput.

`A = 10000 + volume × 80; B = 24000 + volume × 40`

| Thousand release-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 14,000 | 26,000 |
| 350 | 38,000 | 38,000 |
| 700 | 66,000 | 52,000 |

Synthetic reporting-support crossover: **350** thousand release-maintenance units. 350 issupport arithmetic, notlegal/nativeeligibility.

No real financialdata/submissions/amendments/protectionchanges. Source/legal/schema/deadline/receipts/acceptance/P95 requireapprovedcustomer validation.


## 🛠️ Presales and production checklist

- [ ] Separatebusiness/source/platform clocks
- [ ] Approvedcounterparty/currency/keys
- [ ] Sourcecompleteness/watermarks/corrections
- [ ] Release data/schema/SQL/approval
- [ ] Original/correction/receipt lineage
- [ ] Currentrights/history/cache/export tests
- [ ] Archive/hold/recordscope
- [ ] Submit/receive/acceptance independent
- [ ] No auto-submit/fakecompliance/zero
- [ ] Quotehistory/adapters/review/audits/overlap

### Daily capability radar (verified vs unverified)

Fresh Fabriccutoff/UTC, December 23incommit, BQsnapshot metadata andRedshiftstates/history. [L1–L7] December 18Purviewobjectrules separate. [L9] No December 26/27launch orreportingbenchmark.

### Sources / 来源

- **[L1] [Fabric time travel](https://learn.microsoft.com/en-us/fabric/data-warehouse/time-travel)** — FreshNovember19:statement-wideUTC/read-only data,latestschema,warehouse vsSQLendpointpreview/retention differs;notbusinessclose orapprovedregulatoryversion.; accessed 2026-12-27.
- **[L2] [Fabric retention](https://learn.microsoft.com/en-us/fabric/data-warehouse/data-retention)** — Fresh:default30/range1–120calendar days;actualcutoff maydiffer andincreasingcannotrestorecleanedhistory. No legalretentionrequirement inferred.; accessed 2026-12-27.
- **[L3] [Databricks table history](https://docs.databricks.com/aws/en/tables/history)** — FreshDecember23:data/logretention different,in-commit timestamps preservecopy/replicatedcommittime;history notlong-termarchive. No customerreproduction orcompleteness.; accessed 2026-12-27.
- **[L4] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Fresh:current schema/queryhistory,object/editionretention limits,AT/BEFORE/droppedrestore,Fail-safe notordinaryhistory. Notsourceclose/legalhold.; accessed 2026-12-27.
- **[L5] [BigQuery snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Freshfullfetch:readonlycontentsbutmutablemetadata/expiry/access,sameorg/region andcopies differ,streambuffer/external/views restrictions. Notall-source approvedrelease orWORM.; accessed 2026-12-27.
- **[L6] [Redshift zero-ETL history](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl-history-mode.html)** — Fresh:historydefaultoff,supportedsource/types,active/create/deleteUTC,retainedDroppedSource andstoragecosts;notbusinessvalid-time orautomaticallystableapprovedsubmission.; accessed 2026-12-27.
- **[L7] [Redshift integration state](https://docs.aws.amazon.com/redshift/latest/dg/r_SVV_INTEGRATION_TABLE_STATE.html)** — Fresh:tableSynced/Failed/Deleted/ResyncRequired/Initiated/DroppedSource/checkpoint metadata,superuser visibility;notallreportusers/sourcecompletenessor regulatorreceipt.; accessed 2026-12-27.
- **[L8] [Immutable Blob storage](https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview)** — Publicfirstpartydocument:timebased/hold/container/versionprotectedwrite-delete independentofcurrentread/legalqualification. Protectionneverremoved forpublication.; accessed 2026-12-27.
- **[L9] [Purview SharePoint retention](https://learn.microsoft.com/en-us/purview/retention-policies-sharepoint)** — FreshDecember18:document/list/attachment/recordtypes differ,PreservationHoldlibrary systemcopies notdirectlyedited;versioning/locks/search/retention scope. Notuniversallegalarchive certificate.; accessed 2026-12-27.
- **[L10] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshcurrent-user/read-only/structuredsources;historicaldata access doesn'tgrantoldroles orsubmit/amend regulatory reports.; accessed 2026-12-27.

> For financialreporting/Data+AI/governance/privacy/SRE. Public/synthetic, notlegal/accounting/regulatoryadvice. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
