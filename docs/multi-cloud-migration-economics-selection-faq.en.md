# Five-cloud lakehouse migration FAQ: lower monthly cost does not guarantee first-year savings

> [中文](multi-cloud-migration-economics-selection-faq.md) · [H5](enterprise-data-ai-20261220/multi-cloud-migration-economics/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/multi-cloud-migration-economics/cards.en.html)
> Public price observations plus synthetic usage/migration assumptions; not contract quotes, cloud benchmarks or guaranteed savings. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Prefer coexistence before wholesale migration** for existing Fabric BI and Databricks engineering. Validate metadata-mirror/shortcut objects, semantics and access, not assumed zero latency/cost.[P8]
- **Compare matched workloads in their governed data home**. CU, DBU, credits, slots/TiB and DPU/TB are not equivalent compute units.[P1][P2][P4][P5][P6]
- **Open formats reduce only some lock-in**. Files/tables do not migrate metrics, RLS/CLS, indexes, UDFs, models or operations. External readers/views/recovery need acceptance.[P9][P10][P12]
- **Cross-cloud references may move/cache data**. BigQuery connections differ from Omni and may bring data/cache into GCP regions. Validate residency/egress first.[P11]
- **Evaluate the migration horizon**. One-time work, overlap, rebuilds and labor can outweigh steady monthly savings. Report calculations use sealed synthetic assumptions, not vendor savings.

## 🎯 Customer and architect Q&A

### Q1: When migrate versus coexist?

Business growth, governance, team efficiency or unmet capability should drive migration, not unit price alone. Existing BI/engineering can first validate a bounded data product in coexistence. Prove matched workload/responsibility requirements and domain rollback before full migration.

### Q2: Why not rank the five unit prices?

Meters, occupancy, query mix, pruning, cache, runtime, minimum billing and licenses differ. CU-hour, DBU, credit and TiB prices have different denominators. Starting prices are not quotes, and quotes do not prove throughput or cost per correct business answer.[P1][P2][P3][P4][P5][P6]

### Q3: Does Fabric F0/on-demand make compute free?

No. On-demand remains Preview for supported categories and separate meters; F0 has no provisioned CUs, not no compute/storage cost. Retail on-demand rates already include multipliers. Spend limits are not hard caps and running work continues billing. Do not assume all F64 production workloads transfer unchanged.[P7]

### Q4: Why no exact F64 hourly price?

The live pricing page returned placeholders and a guessed armSkuName=F64 API filter was empty, not proof of no price. Retain the verified Eventhouse meter without calling it an F64 quote. Obtain exact SKU/region/currency/offer and meter usage; missing prices remain null, not zero.[P1][P3]

### Q5: Does Fabric/Databricks coexistence migrate all metrics?

Mirrored UC synchronizes supported catalog objects with shortcuts; views/metric views are excluded and updates may propagate later. Align metrics, timezone, policy, cache and BI models separately. Reading Delta does not migrate all semantics/governance.[P8]

### Q6: What limits external Iceberg/REST views?

External engines execute compatible view SQL and require referenced-object rights. Databricks Iceberg REST excludes views with FGAC/UDF/custom resolution. Customer-managed Snowflake external-volume storage has no Snowflake Fail-safe. Open catalogs do not promise identical functions/policies across engines.[P9][P10]

### Q7: How do BigQuery connections differ from Omni?

Cross-cloud connections bring remote data into BigQuery and can cache blocks in the GCP connection region, disabled by default. Omni uses a different remote-compute/no-movement path. Decide from real query/cache flows when source-cloud residency is required.[P11]

### Q8: How is payback calculated?

Include one-time conversion/validation/training, old-platform overlap, copies/indexes, network, support and labor. Compare consistent horizons, not only steady monthly bills. The example starts new-platform spending while old runs for the stated overlap; payback is from that start, undiscounted and without risk. Nonpositive savings produce no positive payback.

### Q9: How does BigQuery free usage apply?

Apply the first 1 TiB per account/month to total billable bytes, not once per project. Examples assume query minimum/rounding rules already reflected and use 6.25 USD/TiB. Storage/AI/BI Engine/network/reservations are excluded, so this is not full project cost.[P2]

### Q10: How avoid cheaper but incorrect migration?

Freeze business questions, semantic version, snapshot/watermark, identity/cache rules and concurrency. Reconcile metrics/results/denials/exports and measure P95, correct-answer cost and operations hours. SQL success, type conversion or an opened dashboard is not acceptance. Switch only reviewed data domains.

## 🧭 Architecture, decision tree and sequence

Do not blindly dual-write OLTP. Run old/new analytics against one contract, reconcile semantics/access/residency/cost, and switch consumers by domain with rollback.

```mermaid
flowchart TD
 A[Multi-cloud platform selection] --> B{Current platform meets business/governance?}
 B -->|Yes| C[Coexist/optimize first]
 B -->|No| M[Domain migration]
 C --> F[Fabric/Databricks metadata shortcuts]
 C --> O[Snowflake Iceberg / BigQuery / AWS catalog]
 M --> P[Freeze semantics identity residency contract]
 P --> D[Matched dual-run parity + complete TCO]
 D --> H{Credible benefit within buyer horizon?}
 H -->|Yes and accepted| S[Domain cutover/rollback]
 H -->|No or unverified| R[Coexist/reestimate]
 O --> G[Verify actual movement/cache/reader rights]
```

```mermaid
flowchart LR
 T[OLTP/source data] --> C[Shared ingestion/contract]
 C --> O[Old gold analytics]
 C --> N[New gold/reference path]
 O --> V[Metric/access/type/output reconciliation]
 N --> V
 V --> A[Domain consumer cutover]
 A --> R[Rollback old path]
 P[Identity semantic version residency/cache] --> O
 P --> N
 B[Compute ingestion storage network labor bills] --> V
 L[Migration horizon overlap rebuild cost] --> V
```

```mermaid
sequenceDiagram
 participant O as Old analytics
 participant N as New analytics
 participant V as Acceptance/cost reconciliation
 participant H as Business/architecture owners
 O->>V: Same-snapshot metrics identities denials bills
 N->>V: Same-snapshot metrics identities denials bills
 V->>V: Align types semantics policies residency load
 V-->>H: Differences horizon TCO evidence gaps
 H->>N: Approved domain cutover
 Note over O,N: Analytics migration does not blindly dual-write OLTP; rollback/retention explicit
```

![Coexistence/migration validates format, semantics/policy and complete bills](enterprise-data-ai-20261220/multi-cloud-migration-economics/architecture.en.svg)

**Open formats do not migrate semantics/access; unmatched workloads or missing quotes cannot support savings/SLA promises.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/coexistence path | Performance/governance acceptance | Build/operate cost | TCO/lock-in |
| --- | --- | --- | --- | --- |
| Fabric [P1][P7][P8] | Power BI/Entra; UC metadata shortcuts or domain migration | Objects/propagation/language/policy/on-demand Preview; no measurements | BI reuse; cross-stack policy/support remain | CU/on-demand/licenses/storage/network; other meter not F64 quote |
| Databricks [P4][P9] | Engineering/ML/UC; REST/views and SQL apps | External dialect/underlying access/FGAC-UDF limits; matched load | Engineering strength; multi-engine semantics/index migration | DBU not CU; selected cloud/tier/SKU/infra scope |
| Snowflake [P6][P10][P13] | SQL/governed sharing; managed/external Iceberg | External recovery/query/refresh/policy paths | Warehouse/serverless/sharing support components | Credits/resume minima/storage/transfer; external no Fail-safe |
| BigQuery [P2][P11] | GCP SQL; choose cross-cloud or Omni explicitly | Data/cache movement, scans/slots, identity/region | Managed SQL with semantic/connection policy work | TiB/slot-hour not generic compute; AI/storage/network extra |
| AWS [P5][P12] | S3/Redshift/Glue Iceberg + integrated engines | Actual LF reader/format/engine/query path | Multiple services/engines/governance on-call | Athena TB/DPU plus S3/Glue/network/labor; not one lakehouse SKU |

Assess openness at files/tables, catalogs, dialect, semantics, policies and operations. Public rates are billing baselines, not rankings. Verify actual billed-byte definitions for AWS example TB and GCP TiB.

## 🧪 Workload scale, TCO crossover and seven-card report

The generic A/B workbench is synthetic implementation cost with thousand effective analytical requests/month, separate from public vendor rates below. Rates are not equivalent compute. Query/migration examples use synthetic usage/cost assumptions.

`A = 2500 + volume × 1; B = 500 + volume × 6`

| Thousand analytical requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,600 | 1,100 |
| 400 | 2,900 | 2,900 |
| 1,600 | 4,100 | 10,100 |

Synthetic implementation crossover: **400** thousand requests/month. Not vendor performance/contract payback. Complete migration needs one-time/overlap/rebuild costs, actual usage meters, quality and support.

PoC targets, not measurements: identical snapshot/watermark/semantics/timezone/identity/concurrency/cache; reconcile metrics/denials/exports and measure P95/correct-answer cost. Compare full buyer horizon; missing quotes remain null.

### Public rate observations / 公开计费基线

Prices are public list/example observations, not customer quotes or equivalent compute units.

| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |
| --- | --- | --- | --- |
| Microsoft Fabric | F64 provisioned capacity | not verified / 未核价 | eastus query; Pricing page returned placeholders; guessed armSkuName=F64 API filter returned zero rows. Not proof of no price; no rate inferred.; [P1] |
| Microsoft Fabric | Eventhouse Capacity Usage CU | 0.18 USD/metered CU-hour | eastus; Public Consumption meter observation, not F64 capacity quote. On-demand API rates already include their mapped multiplier.; [P3] |
| Databricks | Data Warehousing starting price | 0.22 USD/DBU | not selected; Advertised starting price, not selected cloud/tier/region or Azure Databricks quote; actual SKU and infrastructure inclusion must be checked.; [P4] |
| Google BigQuery | On-demand queries | 6.25 USD/TiB scanned | us-central1 displayed; First 1 TiB/account/month free; query minimums and billed bytes matter; excludes storage/AI/BI Engine.; [P2] |
| Google BigQuery | Enterprise slots PAYG | 0.06 USD/slot-hour | us-central1 displayed; Public default rate; not equivalent to CU or DBU; commitment/consumption model and allocation need matching.; [P2] |
| AWS Athena | Engine 3 scanned-data example | 5 USD/TB in official example | example, not separately selected; Public pricing example; normalize billing bytes and region before comparing. S3/Glue/network extra; DuckDB preview uses a different meter.; [P5] |
| Snowflake | Enterprise on-demand credit | 3 USD/credit | AWS US East Northern Virginia displayed; Public pricing guide rate, not contract quote. Warehouse/serverless/cloud-service/storage costs and resume minima separate.; [P6] |

| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |
| --- | --- | --- | --- | --- |
| BigQuery below account quota | 0.5 TiB/account/month | 1 | 0 | 0 |
| BigQuery analytical workload | 100 TiB/account/month | 1 | 99 | 618.75 |
| BigQuery larger analytical workload | 500 TiB/account/month | 1 | 499 | 3,118.75 |

### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 60,000, old monthly USD 18,000, new monthly USD 15,000, old-platform overlap 2 months.

Transition cost USD **96,000**; steady monthly saving USD **3,000**; simple payback from new-platform start: **32 months**. At 12 months: old USD **216,000**, migrated USD **276,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Define business drivers and coexistence-first strategy
- [ ] Freeze matched data/semantics/identity/load/cache
- [ ] Validate formats/catalogs/dialects/semantics/policies separately
- [ ] Resolve BigQuery/Omni and cache residency
- [ ] Obtain exact cloud/region/tier/SKU/offer quotes
- [ ] Check quotas/minimum billing/multipliers/double counting
- [ ] Include one-time migration/overlap/rebuild/network/labor/support
- [ ] Review domain cutover/rollback and preserve OLTP control

### Daily capability radar (verified vs unverified)

Verified: Dec 17 external-view docs specify REST/Iceberg reader and FGAC constraints; Fabric UC mirror excludes views/metric views and instantaneous propagation; BigQuery connections can move/cache data, unlike Omni.[P8][P9][P11] Fabric on-demand is Preview and rates already include multipliers; Athena DuckDB Preview uses a distinct compute meter.[P5][P7] No same-day launch or reproduced performance ranking is claimed.

### Sources / 来源

- **[P1] [Microsoft Fabric pricing](https://azure.microsoft.com/en-us/pricing/details/microsoft-fabric/)** — Live page: F64=64 CUs but numeric capacity prices not rendered; capacity/on-demand/storage/network/license scopes differ. No inferred F64 quote.; accessed 2026-12-21.
- **[P2] [BigQuery pricing](https://cloud.google.com/bigquery/pricing)** — Live us-central1 display: on-demand 6.25 USD/TiB with first 1 TiB/account/month free; Enterprise default 0.06 USD/slot-hour; storage/AI/other operations separate.; accessed 2026-12-21.
- **[P3] [Azure public retail prices: Fabric eastus](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20%27Microsoft%20Fabric%27%20and%20armRegionName%20eq%20%27eastus%27)** — Read-only public API, 214 rows and no next page observed; Eventhouse Capacity Usage CU Consumption rate 0.18 USD per one-hour meter. armSkuName F64 filter returned no rows.; accessed 2026-12-21.
- **[P4] [Databricks pricing](https://www.databricks.com/product/pricing)** — Public advertised warehouse starting price 0.22 USD/DBU; Azure rates set by Microsoft; actual SKU/cloud/plan not selected.; accessed 2026-12-21.
- **[P5] [Athena pricing](https://aws.amazon.com/athena/pricing/)** — Engine 3 pricing example uses 5 USD/TB; S3/catalog/network extra. DuckDB engine Preview uses compute, not the same scanned-data model.; accessed 2026-12-21.
- **[P6] [Snowflake pricing guide](https://www.snowflake.com/pricing/pricing-guide/)** — Live default AWS US East N. Virginia: Enterprise 3 USD/credit; standard XS 1 credit/hour; one-minute minimum/per-second warehouse billing.; accessed 2026-12-21.
- **[P7] [Fabric on-demand billing Preview](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing)** — Preview; categories billed outside shared provisioned CUs. Retail meter includes multiplier already; spend limit not a hard cap; F0 supports only documented categories.; accessed 2026-12-21.
- **[P8] [Fabric mirrored Azure Databricks catalog](https://learn.microsoft.com/en-us/fabric/mirroring/azure-databricks)** — Metadata/shortcuts, no data replication; change propagation not instantaneous; views/metric views excluded from catalog selection.; accessed 2026-12-21.
- **[P9] [Databricks external view access](https://docs.databricks.com/aws/en/external-access/views)** — Dec 17 docs: external engine executes compatible view SQL; underlying object rights required. Iceberg REST views with FGAC/UDF/custom resolution unsupported.; accessed 2026-12-21.
- **[P10] [Snowflake Iceberg tables](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Managed versus external-volume storage differ; customer-managed external storage has no Snowflake Fail-safe; compute/refresh/transfer charges remain.; accessed 2026-12-21.
- **[P11] [BigQuery cross-cloud connections](https://docs.cloud.google.com/bigquery/docs/cross-cloud-connections)** — Brings remote data into BigQuery; optional cache in GCP region, disabled by default. Distinct from Omni's remote-compute/no-movement design.; accessed 2026-12-21.
- **[P12] [AWS lakehouse architecture](https://docs.aws.amazon.com/sagemaker-lakehouse-architecture/latest/userguide/what-is-smlh.html)** — Glue Iceberg REST catalog, S3/Redshift and integrated engines/Lake Formation; source format interoperability is not automatic policy/semantic migration.; accessed 2026-12-21.
- **[P13] [Snowflake compute cost](https://docs.snowflake.com/en/user-guide/cost-understanding-compute)** — Warehouse/serverless/compute pools/cloud services separate; resume/minimum billing; cloud-service adjustment calculated daily, not a flat monthly discount.; accessed 2026-12-21.

> Enterprise selection/migration economics only; reverify public rates and customer quotes; no cloud benchmark. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
