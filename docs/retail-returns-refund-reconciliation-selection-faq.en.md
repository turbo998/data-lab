# Retail refund FAQ: requests, returned goods, settlements and payment authority differ

> [中文](retail-returns-refund-reconciliation-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-returns-refund-reconciliation/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-returns-refund-reconciliation/cards.en.html)
> Reverse-logistics and refund design with sealed synthetic amounts and support budgets. No real customers, payments, inventory writes or cloud benchmarks; finance approval remains separate. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze the business grain first**: order lines, return lines, parcels, refund requests and settlements differ.
- **Fabric suits existing SQL/Power BI teams only after source and target gates**: CDC conflicts, re seeds and independent target rights matter. [R1]
- **CT and table deltas are not complete business event logs**: qualify approved events/history for Databricks or Snowflake paths. [R3–R5]
- **Google/AWS still need reconciliation gold**: replication is not joining, closing or current identity. [R6–R8]
- **Agents explain, never refund**: synthetic140 requested/120 settled/20 difference; unknown/immature/incomplete HOLD.

## 🎯 Customer and architect Q&A

### Q1: Why do returned goods not imply an accurate settled refund?

OMS lines, WMS parcels/inspection, service requests and payment/finance approvals/execution/settlement/reversals have different keys, clocks and amounts. Define grain, currency, cutoff, tax/shipping/coupons, partial returns and multiple refunds. Bronze preserves approved original evidence; silver normalizes keys/currency/versions; gold reconciles declared requests and settlement under an approved cutoff. Semantics and questions cannot infer payment from logistics.

### Q2: Does Fabric mirroring preserve source rights and financial completeness?

No. Writable-primary and source-CDC constraints, non propagated RLS/object permissions/masks, DDL re seeds and type/time precision need qualification. [R1] Do not remove protections or truncate financial fields for green. Set and negatively test target raw/gold/semantic/cache rights. Fabric Agent uses current-user read-only access, not the ingestion principal's authority. [R2] Single-table freshness is not a shared OMS/WMS/payment close.

### Q3: Do Databricks/Snowflake capture every refund state transition?

Not from current table changes alone. SQL Server CT captures changed rows, while CDC retains operations with different source load/retention/privileges. [R3][R4] Snowflake streams store offsets and expose minimal changes; SELECT does not advance, committed DML consumption does. [R5] Preserve approved business events/out box or qualified history when intermediate transitions matter. Specify IDs/versions/late/replay and independent consumers, not one shared offset as every consumer's replay.

### Q4: Why can BigQuery/AWS managed replication still produce differences?

CDC ordering/apply/max_staleness affects observed versions; business time is not arrival time. Google full fetch failed, leaving official-search evidence and native P oCs pending. [R6] Current AWS zero-ETL includes databases, applications and self-managed sources. [R7] Read-only destinations, no inline transformations, Synced queries, retained targets and key/collation/independent-database limits still matter. [R8] Do not query incomplete states or truncate fields to force green. Separate gold and current audiences; missing data is not zero refunds.

### Q5: How route differences without accidental refunds?

Record source scope, refund keys, versions/cutoff, missing evidence and current rights per case. Agents explain allowed evidence; payment/finance authorities own approvals, i dem potent execution and receipts. Equal balances do not verify identity/currency/period, and logistics does not verify settlement. Test unknowns, bad joins, reversals, withdrawal and caches. This exercise reads no real PII and certifies no customer settlement.

### Q6: What do the synthetic arithmetic and TCO prove?

Three normalized declarations yield requested10000+5000−1000=14000 cents, settled10000+3000−1000=12000, difference2000. Partial settlements and signed reversals survive; difference is not payable or authorization. Currency/identity/cutoff/completeness remain input declarations. Monthly support A=5600+70N and B=14000+30N cross at210 thousand maintenance units,20300 each. Not native prices/performance. Quote ingestion/history/state/compute/storage/network/BI/AI/review/audits/migration overlap/replay after business and rights gates.

## 🧭 Architecture, decision tree and sequence

Operational authority is separate from approved events/snapshots → bronze keys → silver grain/currency/version → gold reconciliation → current-audience BI/read-only Agent → reviewed cases and actual receipts.

```mermaid
flowchart TD
 A[Retail refund reconciliation] --> K[Grain keys currency cutoff]
 K --> E{Every state transition needed?}
 E -->|Yes| L[Approved event/history/replay]
 E -->|No| S[Current snapshot/change contract]
 L --> G[Silver/gold and target rights]
 S --> G
 G --> V{Complete mature evidence?}
 V -->|No| H[HOLD unknown not zero]
 V -->|Yes| B[Read-only explanations]
 B --> R[Reviewed cases/authority receipts]
 R --> T[Full TCO/approved PoC]
```

```mermaid
flowchart LR
 O[OMS lines] --> R[Approved raw events/snapshots]
 W[WMS returns] --> R
 P[Payment authority] --> R
 R --> S[Silver keys currency versions]
 S --> G[Gold requests settlements reversals]
 G --> A[Scoped BI/read-only Agent]
 A --> C[Reviewed differences]
 C --> F[Separately approved authority]
 I[Identity/policies/audit] -.-> G
 I -.-> A
 X[Unknown/late/reseed] --> H[HOLD]
```

```mermaid
sequenceDiagram
 participant O as Source owners
 participant D as Data pipeline
 participant A as Read-only Agent
 participant R as Finance reviewer
 participant P as Payment authority
 O-->>D: Approved keys/events/versions
 D-->>A: Gold evidence or HOLD
 A-->>R: Current-scope explanation
 R-->>P: Separate approved request
 P-->>R: Actual receipt
 Note over O,P: Differences never authorize payment
```

![Retail returns: grain, reconciliation and payment authority](enterprise-data-ai-20261226/retail-returns-refund-reconciliation/architecture.en.svg)

**Payment authority, replication, reconciliation, read-only answers and case approvals differ. Events and snapshots need explicit contracts.**

## 📊 Platform and architecture decision matrix

| Path | Input contract | Gold/access | Operations | PoC gates | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [R1][R2] | Primary mirror/CDC conflict | Target RLS/semantics | DDL re seed/types | Grain/completeness/user | CU/storage/BI/AI/review |
| Databricks [R3][R4] | CT/CDC/events | Delta/gold/UC | Source rights/retention/replay | Transitions/versions/keys | DBU/history/support |
| Snowflake [R5] | Ingest/offset changes | Gold/roles/semantics | Consumption/schema/retention | Net changes not all events | Warehouse/ingest/AI |
| BigQuery [R6] | CDC ordering/apply | Gold/current audience | Staleness/runtime merge | Native/cutoff pending | Apply/query/storage/AI |
| AWS [R7][R8] | Supported zero-ETL | Synced/read-only/gold | Independent DBs/retained keys | States/currency/roles | Source/warehouse/Glue/AI |

Not fastest refunds or uniform price rankings. Source rights, events, cross-source cutoffs, native meters and payment authority need separate evidence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand maintenance units. Custom A=5600+70N; integrated B=14000+30N. Crossover210,20300 each. Not native price, payment amount or performance.

`A = 5600 + volume × 70; B = 14000 + volume × 30`

| Thousand maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 9,100 | 15,500 |
| 210 | 20,300 | 20,300 |
| 400 | 33,600 | 26,000 |

Synthetic refund-support crossover: **210** thousand reconciliation-maintenance units. 210 is support arithmetic, not refund authority, payment SLA or native price.

No real CDC/warehouse/payment/Agent or customer records. P95/source completeness/identity/currency/cutoff/legal/settlement need approved customer P oCs. Google full-page failure remains unverified.


## 🛠️ Presales and production checklist

- [ ] Freeze line/parcel/refund/payment grain
- [ ] Separate requested/approved/executed/settled/reversed
- [ ] Fix currency/tax/coupons/shipping/partials
- [ ] Define event/snapshot/CT/CDC/offset paths
- [ ] Test target rights/users/caches
- [ ] Late/re seed/duplicate/unknown/HOLD
- [ ] Cross-source cutoff/completeness receipts
- [ ] Separate reviewed i dem potent authority
- [ ] No weakened query states/truncation
- [ ] Quote history/replay/BI/AI/review/overlap

### Synthetic request/settlement review / 合成申请与结算复核

Only normalized refund IDs, signed cents and explicit complete/mature declarations. Preserve partial settlements/reversals; unknown/empty/immature/incomplete HOLD. No refund authority or source/payment verification.

| Case | State | Requested cents | Settled cents | Difference cents |
| --- | --- | --- | --- | --- |
| Three declared refunds with a partial settlement and reversal | review-ready | 14000 | 12000 | 2000 |
| An unknown settlement is not zero | hold | unknown | unknown | unknown |
| Known amounts with incomplete evidence HOLD | hold | unknown | unknown | unknown |
| An immature cutoff HOLDs | hold | unknown | unknown | unknown |

[Sealed declarations/results](enterprise-data-ai-20261226/retail-returns-refund-reconciliation/summary.json)

### Daily capability radar (verified vs unverified)

December 26 fresh references distinguish Fabric rights/re seed, December 23 CT/CDC, stream offsets and current AWS sources/states. [R1][R3–R8] No verified December 26 launch or refund benchmark.

### Sources / 来源

- **[R1] [Fabric Azure SQL Mirroring limitations](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Fresh Microsoft Learn fetch on December26: writable primary, source CDC conflict, RLS/object permissions/masks not propagated, DDL reseeds, precision and type restrictions; no customer lag or source change executed.; accessed 2026-12-26.
- **[R2] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fresh fetch: read-only requesting-user SQL/DAX/KQL and semantic Read, English/region/output restrictions; not refund or inventory authority.; accessed 2026-12-26.
- **[R3] [Databricks SQL Server source setup](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/sql-server-source-setup)** — Fresh December23 page: CT recommended with PK, CT captures changed rows rather than every operation, CDC history/load differs; source setup is not business event completeness.; accessed 2026-12-26.
- **[R4] [Databricks ingestion privileges](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/sql-server-privileges)** — Fresh fetch: dedicated ingestion user and source/variant privileges; ingestion identity does not grant every analyst the same source rights.; accessed 2026-12-26.
- **[R5] [Snowflake streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Fresh fetch: minimal changes between table offsets, stream stores offset not data, SELECT does not advance, committed DML consumption advances; not every intermediate refund business event or automatic source connector.; accessed 2026-12-26.
- **[R6] [BigQuery CDC ingestion](https://docs.cloud.google.com/bigquery/docs/change-data-capture)** — Fresh official search: upserts/deletes, key/ordering/max_staleness and background/runtime-merge tradeoff. Full-page transport failed; no real native PoC or uniform five-platform freshness claim.; accessed 2026-12-26.
- **[R7] [AWS zero-ETL](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl-using.html)** — Fresh fetch lists supported databases, applications and self-managed sources; source-specific regional/configuration qualification, not zero business transformations or free capacity.; accessed 2026-12-26.
- **[R8] [AWS zero-ETL considerations](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl.reqs-lims.html)** — Fresh fetch: destination read-only, no transformations during replication, Synced-state query default, retained targets after source deletion, collation/trailing-key/PK/independent-database restrictions. Do not weaken query-state or truncate fields for a green reconciliation.; accessed 2026-12-26.

> For retail operations/finance/Data+AI/identity/SRE. Public-source and synthetic declarations, AI-assisted synthesis, no actual refunds. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
