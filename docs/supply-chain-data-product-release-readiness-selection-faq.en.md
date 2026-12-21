# Supply-chain data readiness FAQ: green pipelines do not approve inventory reports; validate quality, completeness and freshness separately

> [中文](supply-chain-data-product-release-readiness-selection-faq.md) · [H5](enterprise-data-ai-20261221/supply-chain-data-product-release-readiness/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/supply-chain-data-product-release-readiness/cards.en.html)
> Synthetic inventory-report design/budgets; no actual stock, quality scans, pipeline runs, procurement/transfers or cloud measurements. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** MLV row FAIL/DROP differs from column validate FAIL/WARN/analyze; profiling isn't a publication gate.[G1]
- **Databricks** defaults to warn/retain; flow modes and missing metrics must be interpreted, not counted as zero failures.[G2]
- **Snowflake** FRESHNESS measures lastDML or max timestamp under defined scheduling semantics, not upstream business completeness.[G3]
- **BigQuery /AWS** require explicit Dataform assertion dependencies or Glue fail actions; defaults don't create a complete blocking chain.[G4][G5]
- **Shared gate**: required inventory/reservation/in-transit/unit inputs, watermarks/heartbeats, rule versions/quarantine and owner approval identify a release.

## 🎯 Customer and architect Q&A

### Q1: Why can green inventory pipelines still produce wrong reports?

Missing warehouse tables, dropped unit fields, warn-only rules, absent metrics or stale Gold can all coexist with completed jobs. Declare company/warehouse/item/unit/as-of and complete source scopes. On-hand/reserved/in-transit/approved availability differ. Missing warehouses aren't zero inventory and must not automatically trigger procurement/transfers.

### Q2: Where should the release gate live?

Bronze records scopes/versions/commit positions/heartbeats; silver validates grains/keys/units/quarantine; Gold computes approved metrics. An independent gate checks required inputs/rule execution/results/drop-warn impact/freshness/approval before exposing a newreleaseID. Previous approved data may remain explicitly stale, never silently relabeled as fresh success.

### Q3: Why isn't Fabric refresh success sufficient?

Row constraints default FAIL; DROP removes invalid rows/counts them. Column validate FAIL can block dependents, WARN continues, analyze only profiles. Runtime/UDF refresh support varies. Rules must cover required inputs/business grains, with dropped-row impact reconciled; compliant remaining data isn't proof of full inventory coverage.[G1]

### Q4: How do Lakeflow actions and metrics differ?

Warn retains invalid rows, drop removes them, fail blocks updates. Triggered parallel flows don't all fail together; continuous dependents have different stop behavior. Fail may record no tracking metrics; unsupported flows/no expectations/no updates/configuration issues also omit metrics, sometimes reported in RUNNING microbatches rather than COMPLETED. Missing isn't0% failure.[G2]

### Q5: How distinguish stale sources from legitimately quiet business?

Separate job time/load time/business event time/source heartbeat/commit watermark. Snowflake's optional timestamp changes FRESHNESS semantics and scheduled times matter. No changes need not indicate failure. Heartbeats/scopes establish source health; newest ingestion isn't all warehouses complete. NULL/NTZ-type errors aren't zero lag or necessarily permission issues.[G3]

### Q6: Why explicitly test GCP/AWS blocking?

Dataform B depending on A doesn't automatically wait for A's assertions; declare assertion dependencies/options with precedence. Glue quality failure doesn't fail jobs by default, so configure actions/output/evidence. Cross-job/table publication still needs a gate/integration test; a checkbox isn't proof that all written targets roll back.[G4][G5]

### Q7: How compare quality and TCO without vendor scores?

Use missing scopes, legitimate no-change periods, duplicate keys/missing units, warn/drop/fail, missing metrics/late data/reruns. Verify statuses/full counts/stale messaging against owner-approved controls. No cloud data is scanned here. Synthetic shared quality/BI versus dedicated release coordination crosses300-million check records/month with fixed scope/rule/review assumptions.

## 🧭 Architecture, decision tree and sequence

Beyond bronze/silver/gold processing, a release gate binds required inputs, heartbeats/watermarks, executed rules and owner approval to a named business release.

```mermaid
flowchart TD
 A[Supply-chain operations reports] --> B[Warehouse/item/unit/as-of/source contract]
 B --> C{Pipeline estate?}
 C -->|Fabric| F[MLV row/column actions]
 C -->|Databricks| D[Expectations/flows/metrics states]
 C -->|Snowflake| S[DMF semantics/types/schedules]
 C -->|BigQuery| G[Assertion dependencies]
 C -->|AWS| W[Explicit Glue quality actions]
 F --> V[Required sources/watermarks/rules/quarantine]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Owner-approved release/explicit stale state]
```

```mermaid
flowchart LR
 E[Stock/reservations/transit/master] --> B[Bronze scope manifest/heartbeats]
 B --> S[Silver grain/key/unit DQ]
 S --> Q[Quarantine/drop-warning controls]
 S --> G[Gold approved metrics]
 G --> R[Independent release readiness]
 B --> R
 Q --> R
 P[Rule versions/execution/owner approval] --> R
 R --> A[BI/Data Agent releaseID]
 R --> F[Explicit blocked/stale states]
 L[Audit/reruns/previous approved versions] --> R
```

```mermaid
sequenceDiagram
 participant E as Sources
 participant P as Pipeline
 participant R as Readiness
 participant H as Owner
 participant B as BI
 E->>P: Required scopes/versions/heartbeats
 P-->>R: States/rules/drop/unknown/watermarks
 R->>R: Coverage/freshness/execution/control checks
 R-->>H: Candidate release or explicit gaps
 H-->>R: Approve or reject that version
 R->>B: Approved releaseID/as-of
 Note over P,B: Green runs don't publish missing/stale sources
```

![Inventory reports separate jobs, quality, watermarks and publication](enterprise-data-ai-20261221/supply-chain-data-product-release-readiness/architecture.en.svg)

**Successful jobs, compliant post-drop rows or absent metrics don't prove complete inventory; explain coverage and freshness together.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Default/metric boundary | Engineering responsibility | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [G1] | Medallion/BI teams | Row FAIL/DROP vs column FAIL/WARN/analyze | Rule coverage/dropped rows/refresh/dependencies | Spark/DQ/Gold/release review |
| Databricks [G2][G6] | Flow/observability teams | Default retain; missing metrics aren't zero | Modes/metrics states/control totals | Jobs/SQL/events/coordination |
| Snowflake [G3] | Warehouse monitoring | LastDML vs maxevent; NTZ differs | Business heartbeat/schedules/gates | DMF/query/storage/review |
| BigQuery [G4] | Dataform SQL teams | Table dependency isn't assertion dependency | Explicit assertions/precedence/manifests | Queries/assertions/reruns/ops |
| AWS [G5] | Glue ETL teams | DQ failures don't fail job by default | Actions/output/downstream gates/audit | Glue/metrics/S3/review |

Compare quality actions, observations and business releases separately, not green pipelines as equal production guarantees.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared quality/BI versus B dedicated multipeer publication; million check records/month, matched scopes/rules/review/retention, not rates.

`A = 1200 + volume × 12; B = 4200 + volume × 2`

| Million quality-check records/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 1,440 | 4,240 |
| 300 | 4,800 | 4,800 |
| 1,000 | 13,200 | 6,200 |

Synthetic release-quality crossover: **300** million quality-check records/month. Rules/quarantine/reruns/watermarks/review included, not actual defects, inventory accuracy or performance.

PoC targets, not scans: missing scopes, quiet sources, wrong units/duplicates, warn/drop/fail/missing metrics, late/rerun data, stale releases/dependency blocking.


## 🛠️ Presales and production checklist

- [ ] Declare warehouses/items/units/as-of/required sources
- [ ] Separate heartbeat/commit/event/load/job clocks
- [ ] Retain rule versions/execution/support/states
- [ ] Reconcile warn/drop impact on complete business sets
- [ ] Never turn absent metrics/no updates/failures into zero defects
- [ ] Test explicit Dataform/Glue blocking
- [ ] Gate scope/quality/watermarks/owner approvals
- [ ] Show release/as-of/stale states without false success

### Daily capability radar (verified vs unverified)

Verified this shift: December releases list system.lakeflow.pipeline_events GA for regional progress/quality/errors/deleted-pipeline history, not business approval. Fabric row/column actions differ; Dataform/Glue don't implicitly create assumed blocking chains. No Dec22 launch or measured quality-improvement claim.[G1][G2][G4][G5][G6]

### Sources / 来源

- **[G1] [Fabric MLV data quality](https://learn.microsoft.com/en-us/fabric/data-engineering/materialized-lake-views/data-quality)** — Row FAIL default versus DROP; column validate FAIL/WARN and analyze metrics-only differ. Runtime/UDF refresh support must be checked separately.; accessed 2026-12-22.
- **[G2] [Lakeflow expectations](https://docs.databricks.com/aws/en/ldp/expectations)** — Default warn retains invalid rows; drop removes; fail differs by triggered/continuous flows. Absent metrics can mean unsupported/no updates/failure, not zero defects.; accessed 2026-12-22.
- **[G3] [Snowflake FRESHNESS DMF](https://docs.snowflake.com/en/sql-reference/functions/dmf_freshness)** — Specified timestamp maximum versus last table DML, scheduled run time semantics; NTZ unsupported and cast inside projected query rejected.; accessed 2026-12-22.
- **[G4] [Dataform dependencies](https://docs.cloud.google.com/dataform/docs/dependencies)** — Upstream table dependency doesn't automatically depend on its assertions; explicit assertion dependencies/options required; per-dependency setting takes precedence.; accessed 2026-12-22.
- **[G5] [AWS Glue quality actions](https://docs.aws.amazon.com/glue/latest/dg/data-quality-rule-builder.html)** — Quality failures don't fail job by default; opt-in fail action, original-data versus metric outputs and result location matter.; accessed 2026-12-22.
- **[G6] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — December release notes list system.lakeflow.pipeline_events GA for regional lifecycle/progress/quality/errors, including deleted-pipeline history; not a business publication approval.; accessed 2026-12-22.

> Enterprise supply-chain publication design; synthetic budgets/workflows, no actual inventory, scans, procurement/transfers or cloud runs. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
