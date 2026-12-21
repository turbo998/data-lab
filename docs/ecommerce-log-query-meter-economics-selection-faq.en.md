# Ecommerce log-query economics FAQ: CUs, DBUs, credits and TiB are not equivalent compute, and list prices do not rank total cost

> [中文](ecommerce-log-query-meter-economics-selection-faq.md) · [H5](enterprise-data-ai-20261221/ecommerce-log-query-meter-economics/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/ecommerce-log-query-meter-economics/cards.en.html)
> Public billing observations plus synthetic query/migration budgets; no logs, cloud queries, load tests, customer quotes or actual savings. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** requires operation/category/meter scope. Observed eastus Warehouse OD isUSD0.234 per catalog CU-hour, already including its multiplier, not an F64 instance rate.[L1][L2]
- **Databricks** pricing depends on cloud/plan/type; dynamic numeric prices didn't load, so unknown stays null.[L6][L8]
- **Snowflake** credits/warehouse minimums/serverless/services differ; contract USD per credit remains unverified.[L7]
- **BigQuery** offers TiB/slots; observed IowaUSD6.25/TiB and eligible account1TiB allowance differ from free-per-project assumptions, LIMIT or RLS dry-run zeros.[L3][L4]
- **Athena** engine3 scan/capacity differs from DuckDB Preview compute; publicUSD5/printed-TB examples aren't all-region/all-engine quotes.[L5]

## 🎯 Customer and architect Q&A

### Q1: What workload should ecommerce operations compare?

Match approved fields/redaction/tenant rights/windows/columns/partitions/joins/outputs/concurrency/cold-hot cache. Compare complete cost per successful business answer, not dollars per vendor unit. StoredTB, logicalTiB, compressed scannedbytes, CU/slots/DPUs/credits have different denominators; don't invent byte/compute conversions without billing definitions.

### Q2: How avoid multiplying Fabric OD rates twice?

Dec22 Retail GET returns eastus/USD Fabric Capacity/Data Warehouse OD On-Demand Usage CU,1Hour,0.234,effectiveOct1,2026. Learn says OD retailPrice/unitPrice already include multipliers; apply mappings only when deriving from regional PAYG CU-hours. Synthetic100CU-hours cost23.40USD, not another1.3 multiplier or an F64 total. Other operations/storage/network/licenses remain separate.[L1][L2]

### Q3: What are BigQuery allowance/LIMIT/dry-run traps?

Observed Iowa on-demand is6.25USD/TiB with eligible first1TiB/month/account, not per-project. Synthetic10TiB costs56.25USD with allowance unused versus62.50 after used, query compute only. LIMIT doesn't reduce scanned columns automatically; cache/pruning/minimums affect bills. RLS dry runs can return0bytes, not proof actual queries are free.[L3][L4]

### Q4: Is Athena always5USD perTB?

No. Current engine3 scan examples use5USD/printedTB with separate minimums and Capacity Reservations. DuckDB engine is Preview/compute-billed. Our10printed-TB example is50USD, not equivalent toBQ10TiB in bytes/work/region, so it isn't a winner ranking.[L5]

### Q5: How proceed without Databricks/Snowflake dollar quotes?

Keep null explicit. Snowflake warehouse starts/resumes have60-second minima then per-second billing; repeated resumes incur minima; serverless/services differ. Databricks cloud/plan/warehouse types affect pricing and unloaded tables aren't zero. Collect usage plus scoped contract rates before total estimates; credits/DBUs aren't fixed vCPU-hours or query counts.[L6][L7][L8]

### Q6: Why can lower monthly spend cost more in year one?

Separate synthetic migration assumptions:120000USD one-time, old25000/month,new18000,3-month old overlap. Transition195000,steady saving7000/month,simple payback27.86months;12-month old300000 versus migration411000. These aren't public rates/vendor savings and exclude discounting/growth/tax/risk.

### Q7: How choose on-demand versus commitments?

Evaluate on-demand for sparse/variable/prunable workloads and capacity for stable concurrency, using peak queues/isolation rather than monthly averages. Match queries and collect native bytes/CU/DBU/credit/slot/DPU/cache/retry data, then region/currency/agreements. Shared versus dedicated synthetic paths cross400-thousand queries/month, not a measured cost/performance inflection.

## 🧭 Architecture, decision tree and sequence

Approved logs define matched query contracts. Native usage meters bind to scoped rate/region/agreements and complete charges; capacity and migration overlap remain separate decisions.

```mermaid
flowchart TD
 A[Ecommerce query budgets] --> B[Matched fields/rights/windows/concurrency/results]
 B --> C{Variation and capacity ownership?}
 C -->|Sparse/prunable| O[On-demand PoC]
 C -->|Stable concurrency| R[Capacity/commitment PoC]
 O --> M[Native meters/complete charges]
 R --> M
 M --> F[Fabric OD API multiplier included]
 M --> D[DB scoped rate unverified]
 M --> S[Snow credits/USD/minima]
 M --> G[BQ TiB/slots/allowance/cache]
 M --> W[Athena engine3 vs DuckDB Preview]
 F --> V[Quote/peaks/migration-overlap review]
 D --> V
 S --> V
 G --> V
 W --> V
```

```mermaid
flowchart LR
 E[Approved ecommerce logs] --> G[Typed/partitioned Gold]
 G --> Q[Matched queries/ACL/results]
 Q --> U[Native usage records]
 R[Public observations/contract rates] --> C[Scoped cost controls]
 U --> C
 S[Storage/egress/ingest/AI/review] --> C
 C --> P[On-demand/capacity decision]
 M[Migration/overlap/rollback assumptions] --> P
 P --> H[Owner/FinOps approval]
 L[Effective dates/regions/currency/sources] --> R
```

```mermaid
sequenceDiagram
 participant B as Business
 participant Q as PoC plan
 participant U as Usage
 participant R as Rates
 participant F as FinOps
 B->>Q: Matched scope/ACL/windows/peaks/results
 Q->>U: Planned native-meter collection
 R-->>F: Verified scoped prices or explicit unknown
 U-->>F: Actual usage only after approved PoC
 F->>F: Add storage/network/ops/overlap
 Note over Q,F: This study runs arithmetic, not cloud queries
```

![Log-query TCO separates workloads, native meters, rates and migration](enterprise-data-ai-20261221/ecommerce-log-query-meter-economics/architecture.en.svg)

**Public rates, assumed workloads and actual usage are different evidence; no native-meter/matched-output tests means no lowest-cost ranking.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Meter/quote boundary | Engineering/FinOps | Additional costs |
| --- | --- | --- | --- | --- |
| Fabric [L1][L2] | Shared BI/data estate | Operations/CUs/OD aren't F64 rates | API OD already includes multiplier | Storage/network/OD/licenses/capacity |
| Databricks [L6][L8] | Engineering/SQL/BI | Cloud/plan/type;numeric rate unverified | Collect native usage/scoped quotes | Cloud resources if applicable/storage/network |
| Snowflake [L7] | Warehouse SQL teams | Credits aren'tUSD/queries;minima/services | Quotes/usage/resumes/clusters/load | Storage/serverless/cloud services |
| BigQuery [L3][L4] | Scan or slot teams | TiB/allowance/minimum/cache/slots differ | Billing accounts/pruning/quotas/peaks | Storage/ingest/APIs/AI/egress |
| Athena [L5] | S3/workgroup teams | Engine3 scan/capacity vs Preview compute | Engine/region/rates/billing definitions | S3/Glue/network/federationLambda if used |

Billing units aren't equivalent specifications; different regions/compression/cache examples aren't total-cost rankings.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared on-demand versus B dedicated capacity coordination; thousand matched queries/month with fixed bytes/access/load assumptions, independent of price observations/migration.

`A = 2500 + volume × 20; B = 6500 + volume × 10`

| Thousand matched queries/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 3,500 | 7,000 |
| 400 | 10,500 | 10,500 |
| 1,200 | 26,500 | 18,500 |

Synthetic query-path crossover: **400** thousand matched log queries/month. Real native-meter/queue/peak evidence is required; the crossover isn't capacity or cost certification.

PoC targets, not runs: matched queries/ACL/bytes/regions/cache/minima/peaks/native usage/rates/allowance state/full costs/migration rollback.

### Public rate observations / 公开计费基线

Prices are public list/example observations, not customer quotes or equivalent compute units.

| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |
| --- | --- | --- | --- |
| Microsoft Fabric | Data Warehouse OD On-Demand Usage CU | 0.234 USD / catalog 1 Hour per CU meter | eastus; Consumption;Fabric Capacity;effective2026-10-01;OD multiplier already included;not F64 instance price; [L1] |
| BigQuery | On-demand queries | 6.25 USD / TiB above eligible allowance | Iowa(us-central1) pricing-page default; First1TiB/month/account if eligible/unused;minimums/cache/other costs separate; [L3] |
| Athena engine3 | Official printed-TB scan example | 5 USD / printed TB in example | Pricing-page example;regional quote not independently obtained; Not DuckDB Preview or capacity;no TB/TiB equivalence assumed;S3/Glue extra; [L5] |
| Databricks SQL | Selected cloud/plan/warehouse price | not verified / 未核价 | Not quoted; Dynamic numeric table unavailable;unknown isn't zero/free; [L6] |
| Snowflake | Contract USD per credit | not verified / 未核价 | Contract/cloud/region not quoted; Credit usage semantics verified;dollar rate unresolved; [L7] |

| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |
| --- | --- | --- | --- | --- |
| BQ10TiB,eligible1TiB allowance unused | 10 TiB | 1 | 9 | 56.25 |
| BQ10TiB,allowance already consumed | 10 TiB | 0 | 10 | 62.5 |
| Fabric DW OD100 assumed CU-hours,catalog rate final | 100 catalog CU-hours | 0 | 100 | 23.4 |
| Athena engine3,10 assumed printed TB,official example rate | 10 printed TB;not normalized to BQ bytes | 0 | 10 | 50 |

### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 120,000, old monthly USD 25,000, new monthly USD 18,000, old-platform overlap 3 months.

Transition cost USD **195,000**; steady monthly saving USD **7,000**; simple payback from new-platform start: **27.86 months**. At 12 months: old USD **300,000**, migrated USD **411,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Match semantics/rights/windows/results/peak loads
- [ ] Separate stored/logical/scanned bytes and meter units
- [ ] Preserve rate/source/region/currency/SKU/effective dates
- [ ] Don't multiply final OD API rates again
- [ ] Keep unquoted dollar rates null, not free
- [ ] Review allowance/cache/minimum/cancellation rules
- [ ] Collect all engine/plan/warehouse/additional charges
- [ ] Include migration/overlap/rollback/people; requote

### Daily capability radar (verified vs unverified)

Verified current billing: Dec2 Fabric docs say OD Retail API prices include multipliers; Athena DuckDB is Preview/compute-billed versus engine3 scanning; BQ fluid scaling is opt-in versus default minimums. No same-day launch or cloud comparison measurements.[L2][L3][L5]

### Sources / 来源

- **[L1] [Azure Retail Prices API: Fabric eastus USD](https://prices.azure.com/api/retail/prices?api-version=2023-01-01-preview&currencyCode=USD&$filter=serviceName%20eq%20%27Microsoft%20Fabric%27%20and%20armRegionName%20eq%20%27eastus%27%20and%20priceType%20eq%20%27Consumption%27)** — Live GET observedDec22: Fabric Capacity/Data Warehouse OD On-Demand Usage CU,USD0.234 per1Hour,effectiveOct1,2026. A specific meter, not an F64 hourly instance quote.; accessed 2026-12-22.
- **[L2] [Fabric on-demand meters/multipliers](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing-meters-multipliers)** — Dec2 docs: operations/categories/OD meters, multiplier on regional PAYG CU-hour price. Retail API OD rates already include multiplier; do not multiply twice.; accessed 2026-12-22.
- **[L3] [BigQuery pricing](https://cloud.google.com/bigquery/pricing)** — Iowa default USD6.25/TiB above eligible first1TiB/month/account; per-query/table minimums, LIMIT/cache and slot options. Fluid scaling opt-in differs from default minimums.; accessed 2026-12-22.
- **[L4] [BigQuery cost controls](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)** — Quotas/reservations/max bytes and dry runs; RLS dry-run zero bytes isn't a free actual query.; accessed 2026-12-22.
- **[L5] [Amazon Athena pricing](https://aws.amazon.com/athena/pricing/)** — Current engine3 printed-TB scan example USD5/TB; capacity alternative. DuckDB engine is Preview with compute billing, not the same scan meter. Example isn't a region-specific quote.; accessed 2026-12-22.
- **[L6] [Databricks Lakehouse SQL pricing](https://www.databricks.com/product/pricing/databricks-lakehouse)** — Cloud/plan/warehouse type change billing. Numeric price table did not load in retrieved page, so unit price remains unverified/null, not zero.; accessed 2026-12-22.
- **[L7] [Snowflake compute costs](https://docs.snowflake.com/en/user-guide/cost-understanding-compute)** — Warehouse credits/per-second after60-second resume minimum; serverless/cloud-services/pools separate. USD per credit not verified for a selected contract/cloud/region.; accessed 2026-12-22.
- **[L8] [Databricks SQL warehouse types](https://docs.databricks.com/aws/en/compute/sql-warehouse/warehouse-types)** — Serverless/pro/classic and Lakehouse RT Preview differ; vendor startup/throughput examples not reproduced or compared as measurements.; accessed 2026-12-22.
- **[L9] [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/)** — Requote region/currency/agreement before commitments; public retail observations aren't customer rates or availability guarantees.; accessed 2026-12-22.

> VerifiedDec22,2026. High confidence only in explicit official catalog observations; unloaded/unquoted rates stay unknown and customer totals/performance unverified. Requote in Azure Pricing Calculator/vendor regional agreements before commitments. No actual logs/account usage/cloud workload. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
