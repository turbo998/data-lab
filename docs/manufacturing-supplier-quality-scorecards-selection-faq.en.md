# Supplier scorecards FAQ: data-rule scores, finalized inspection pass rates and procurement actions differ

> [中文](manufacturing-supplier-quality-scorecards-selection-faq.md) · [H5](enterprise-data-ai-20261226/manufacturing-supplier-quality-scorecards/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/manufacturing-supplier-quality-scorecards/cards.en.html)
> Procurement/receiving-quality Data+AI design with synthetic outcomes/support. No real inspections, native scans, supplier sanctions, PO writes or cloud benchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze supplier/order/lot/inspection grain**: quality, delivery, price and pending work are separate.
- **Two denominators on one synthetic cohort**:6pass/2fail/2pending gives75% finalized pass and80% completion.
- **Fabric keys do not enforce de duplication**: Warehouse PK/FK/UNIQUE are NOT ENFORCED. [D1]
- **DQ actions/scans measure different things**: warn/drop/fail, D MFs, Data Scans and D QD L do not replace business outcomes. [D2–D6]
- **Read-only AI explains approved scorecards**: ERP/QMS reviewers own sanctions, releases and payments. [D7]

## 🎯 Customer and architect Q&A

### Q1: What makes a supplier scorecard fair?

Freeze supplier/site/product/PO-line/receipt/inspection keys, lot/unit grain, period/timezone, re tests/corrections and cutoff. Define quality/delivery/price/completion separately, not an arbitrary AI score. Raw authoritative ERP/WMS/QMS evidence feeds silver keys/units/status/versions and gold original/finalized/pending/unknown denominators. Business owners approve policies; technical rule pass scores are not actual product quality.

### Q2: How can75% pass and80% complete both be correct?

In the synthetic ten inspections, six pass, two fail and two pending. Finalized pass is6/8=75%; completion8/10=80%. Pending is not failed and excluding it does not mean100% completion. Normalized declarations do not verify physical tests, sampling or supplier identity. Empty/all-pending/unknown/incomplete/immature HOLD; known finalized all-fail can be0. Real retest/grain/weight contracts need business approval.

### Q3: Do Fabric keys/Lake flow expectations guarantee correct gold?

No. Fabric key constraints are declared NOT ENFORCED, not automatic de dupe/integrity. [D1] Lake flow warns/keeps, drops before target or fails a relevant update; flow scope/metrics differ, and ordinary expressions exclude cross-table sub queries. [D2] Prepare validated joins and quarantine, saving input/dropped/corrected counts. Dropping failed inspections cannot shrink business denominators to improve supplier ratings. Current rights/output scope are separate.

### Q4: Do Snowflake/Google checks detect supplier deterioration?

D MFs measure data properties; expectations define pass/fail. Volume/freshness anomalies are not supplier product faults. Schedule/server less/logging/table/reader/share/trial scope matters. [D3] Knowledge Catalog Data Scans have row thresholds, aggregate results, rules-based scores and supported table/sampling/filter/incremental scope. [D4] They monitor data, not QM S truth/PO mappings/finalized denominators/current audiences. Success does not prove complete sources or qualified goods.

### Q5: Why do Glue scores/composite OR differ from order predicates?

Glue scores count passed rules, not passed inspections; Catalog/ETL sources, failed-row and incremental features differ. [D5] D QD L composite defaults combine column/table rules; explicit ROW changes evaluation and ratio/threshold rules have limits. [D6] Overview and specific Dynamic Rules support differ, so actual entry/version PoC stays required. Recommendations/anomalies are not supplier forecasts; preserve failures and approvals, not automatic PO/sanctions.

### Q6: How validate and price this architecture?

Approved synthetic/de identified cases cover duplicates/re tests/pending/unknown/empty/fan out/drop-denominators/late/s can scope/current roles/caches/exports with versioned canonical SQL. Fabric Agent reads scoped structured gold, not QMS/procurement controls. [D7] Quote scans/frequency/logs/compute/storage/BI/AI/review/audits/migration overlap. Synthetic A6400+80N/B18400+30N crosses at240 thousand support units/25600 each, not native prices or supplier performance.

## 🧭 Architecture, decision tree and sequence

ERP/WMS/QMS → raw versions → silver DQ/quarantine → gold business denominators → current-rights BI/read-only AI → reviewed procurement. Technical DQ is not product quality.

```mermaid
flowchart TD
 A[Supplier scorecards] --> B[Keys grain cutoff]
 B --> D[Silver checks/current rights]
 D --> N{Complete mature sources?}
 N -->|No| H[HOLD retain denominator]
 N -->|Yes| G[Gold finalized/pending]
 G --> P{Finalized denominator exists?}
 P -->|No| U[Unknown pass rate]
 P -->|Yes| Q[Pass andcompletion separately]
 Q --> I[Scoped read-only AI]
 I --> R[Approved ERP/QMS review]
```

```mermaid
flowchart LR
 E[ERP orders] --> R[Raw keys/versions]
 W[WMS receipts] --> R
 Q[QMS results/retests] --> R
 R --> S[Silver joins/DQ/quarantine]
 S --> G[Gold denominators]
 G --> A[Scoped BI/Agent]
 A --> P[Procurement review]
 C[Rules/scanscope] -.-> S
 I[Identity/policies] -.-> A
 P --> N[No automaticactions]
```

```mermaid
sequenceDiagram
 participant O as Source owners
 participant D as DQ pipeline
 participant G as Gold metrics
 participant R as Reviewer
 O-->>D: Approved keys/results
 D-->>G: Valid/quarantine counts/scope
 G-->>R: Finalized/pending/unknown orHOLD
 R->>R: Currentrights/businesspolicy
 Note over O,R: Rule score isnot product quality
```

![Supplier scorecards: data checks and product outcomes](enterprise-data-ai-20261226/manufacturing-supplier-quality-scorecards/architecture.en.svg)

**Business results, data validation, denominators, AI explanations and authority differ. Keep missing/corrected evidence.**

## 📊 Platform and architecture decision matrix

| Path | DQ mechanism | Gold/denominator | Operations | PoC gates | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [D1][D7] | SQL/NOT ENFORCED | Independent integrity/semantic | Source/target rights | Duplicates/joins/user | CU/BI/AI/checks |
| Databricks [D2] | Warn/drop/fail | Quarantine/input scope | Flow/fail metrics | Re tests/drops/joins | DBU/state/logs |
| Snowflake [D3] | DMF+expectation | Measurements not goods | Schedule/server less/kinds | Actual s can/roles | DMF/logging/AI |
| Google [D4] | Data S can/templates | Rows/aggregates/rule scores | Tables/filter/incremental | Scope/denominators | S can/query/review |
| AWS [D5][D6] | Catalog/ETL/D QD L | Rules not inspections | ROW/column/dynamic | Entry/version/failed rows | DPU/s can/logs |

Not DQ maturity/supplier rankings. Native scope/actions/rights and business metrics differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand scorecard-support units.A=6400+80N/B=18400+30N. Cross240/25600 each. Not s can prices or procurement benefits.

`A = 6400 + volume × 80; B = 18400 + volume × 30`

| Thousand scorecard-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 10,400 | 19,900 |
| 240 | 25,600 | 25,600 |
| 500 | 46,400 | 33,400 |

Synthetic scorecard crossover: **240** thousand scorecard-maintenance units. 240 is arithmetic, not quality threshold or supplier eligibility.

No real inspections/native D Q/supplier PII/ERP writes. Completeness/identity/results/actual P95 need approved P oCs.


## 🛠️ Presales and production checklist

- [ ] Fix supplier/order/inspection grain
- [ ] Version re tests/corrections/cutoff
- [ ] Separate finalized/pending/unknown
- [ ] Rule scores not product pass
- [ ] Keep drop/quarantine evidence
- [ ] Qualify sampling/filter/incremental
- [ ] Test roles/caches/exports
- [ ] Record dynamic-support conflict
- [ ] Authority owns procurement actions
- [ ] Quote scans/logs/BI/AI/review/overlap

### Synthetic inspection cohort / 合成质检群体

Ten normalized declarations:6pass/2fail/2pending. Finalized pass75%, completion80%. Unknown is not pending; pending is not failed. No real tests/source/identity or procurement authority verified.

| Case | State | Declared | Finalized | Finalized pass fraction | Completion fraction |
| --- | --- | --- | --- | --- | --- |
| Six passed, two failed, two pending inspections | review-ready-with-pending | 10 | 8 | 0.75 | 0.8 |
| Unknown result is not pending or failed | hold | 2 | 1 | unknown | unknown |
| All pending has no finalized pass denominator | hold | 1 | 0 | unknown | unknown |
| Incomplete input HOLDs despite known results | hold | 1 | 1 | unknown | unknown |

[Sealed declarations/results](enterprise-data-ai-20261226/manufacturing-supplier-quality-scorecards/summary.json)

### Daily capability radar (verified vs unverified)

Fresh NOT ENFORCED, Lake flow December 23 actions/D MFs; Google full fetch Knowledge tables; Glue Dynamic Rules overview/specific gap retained. [D1–D6] No December 26/27launch or quality benchmark.

### Sources / 来源

- **[D1] [Fabric table constraints](https://learn.microsoft.com/en-us/fabric/data-warehouse/table-constraints)** — Fresh fetch: Warehouse/SQLendpoint PK/UNIQUE nonclustered NOT ENFORCED,FK NOT ENFORCED,ALTER constraints notinlineCREATE. Not automatic source dedupe or supplier-quality certification.; accessed 2026-12-27.
- **[D2] [Lakeflow expectations](https://docs.databricks.com/aws/en/ldp/expectations)** — Fresh December23: warn keepsinvalid,drop removes beforetarget,fail stops/rollsback relevantupdate;failmetrics notrecorded;triggeredparallelflows/continuousdependencies differ. SQLconstraints exclude cross-table subqueries/externalcalls.; accessed 2026-12-27.
- **[D3] [Snowflake data quality checks](https://docs.snowflake.com/en/user-guide/data-quality-intro)** — Fresh:DMFmeasurement vs expectation/outcome,serverless schedule/default hourly,anomalyvolumefreshness notsupplierfault;tablekind/reader/share/trial restrictions and separate logging costs.; accessed 2026-12-27.
- **[D4] [Knowledge Catalog auto data quality](https://docs.cloud.google.com/knowledge-catalog/docs/auto-data-quality-overview)** — Freshfullfetch succeeded:formerlyDataplex,per-tableDataScan,rowlevel threshold vs aggregate,customcross-table SQL,dimensions/templates/scopes;supports listedBigQuery/Iceberg/SAPDelta/Hive—notuniversal connectors.; accessed 2026-12-27.
- **[D5] [AWS Glue Data Quality](https://docs.aws.amazon.com/glue/latest/dg/glue-data-quality.html)** — Fresh:catalogvsETL entrymatrix,rulepassedscore notproductpassrate,failed-recordidentification differs,nested/listlimitations. Overviewdynamicrulesmatrix conflicts with narrowerDQDLnote;actualentryqualification required.; accessed 2026-12-27.
- **[D6] [DQDL specific semantics](https://docs.aws.amazon.com/glue/latest/dg/dqdl.html)** — Fresh:case-sensitive rules,defaultcompositecolumn/table thencombine vs explicitROW,evaluationratio/threshold limitations;specificnoteDynamicRulesonlyETL. Do not silently resolveoverviewconflict as allentrysupport.; accessed 2026-12-27.
- **[D7] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fresh requesting-user/read-only structured sources/Purview,not supplierdisqualification/POwrite/inspectioncontrol;region/language/output separate.; accessed 2026-12-27.

> For procurement/supplier operations/QMS/Data+AI/governance. Public/synthetic, no physical tests/business sanctions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
