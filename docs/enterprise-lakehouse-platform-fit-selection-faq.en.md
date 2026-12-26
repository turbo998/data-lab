# Five-platform enterprise lakehouse FAQ: existing estate, workloads, governance and complete TCO determine fit

> [中文](enterprise-lakehouse-platform-fit-selection-faq.md) · [H5](enterprise-data-ai-20261226/enterprise-lakehouse-platform-fit/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/enterprise-lakehouse-platform-fit/cards.en.html)
> Mainstream-industry selection and synthetic support budgets. No real enterprise data, cloud queries/models/migration, measured performance/prices or total-cost ranking. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Microsoft/PBI/Entra estates:** prioritize Fabric PoCs, while qualifying capacity, source, rights, region and Preview contracts. [A1–A3][A15]
- **Spark/ML/engineering estates:** prioritize Databricks Delta/UC paths, while qualifying compute, clients, operations and open-data exits. [A4–A6]
- **SQL/data-product estates:** prioritize Snowflake analytics/sharing, while qualifying catalogs, editions, regions and full charges. [A7–A9]
- **GCP SQL/Python/AI estates:** prioritize BigQuery, while qualifying IAM, slots/bytes, methods and operating responsibilities. [A10][A11]
- **AWS source/service estates:** compose lake/catalog/query/ML/BI services and own cross-service controls, bills, observability and recovery. [A12–A14]

## 🎯 Customer and architect Q&A

### Q1: How choose from business requirements rather than logos?

Freeze approved industry purposes, keys/grain/periods/units, OLTP authority, source completeness/as-of and rights. Raw events/docs → silver identity/quality/idempotence → canonical gold → SQL/RAG/features/BI. Control-plane catalogs/context/policies/versions/budgets govern actual engines. Existing cloud, skills, BI, identity and owners determine tolerable tradeoffs. Names do not establish copy semantics, rights, SLAs or business writes.

### Q2: Where do Fabric and Databricks customer profiles differ?

Microsoft/PBI/Entra investment and integrated-service teams can prioritize Fabric SaaS/OneLake, but capacity/consumer/on-demand, source/DDL/type and roles/Preview/Agent language/region/output contracts remain. [A1–A3][A15] Spark/ML and complex batch-stream/open-data teams can prioritize Delta/UC. [A4] Warehouses, models, online stores, gateways and compute bills have different operating responsibilities; managed/foreign/client/format exits need PoCs. [A5][A6] Both support SQL/ML/BI, so a feature checkbox is insufficient.

### Q3: Where do Snowflake and BigQuery fit?

SQL-centric analytics/sharing and existing warehouse/Snowpark/Cortex teams can prioritize managed storage/independent compute/data products. [A7][A8] External catalogs/storage, regions/editions/recovery/egress and consumer policies differ; open files are not zero lock-in. [A9] GCP SQL/Python/AI/IAM estates can prioritize BigQuery's serverless/storage-compute/catalog/BI interfaces. [A10] Bytes/slots/commitments, budgets, regions and metadata methods need qualification. [A11] Vendor speed/TCO claims are not customer benchmarks; use the same approved workloads and full quotes.

### Q4: Why treat AWS Lakehouse as a composition?

S3 Tables, Glue/LF plus IAM, Athena/Redshift, source zero-ETL, SageMaker/Bedrock and Quick provide choices for AWS-native estates. [A12–A14] Governance components are not the whole platform, and table formats, engines, roles and source freshness differ. Flexibility adds cross-service identity/catalog/billing/monitoring/recovery owners. Start with end-to-end SLA, authority and skills rather than assuming every AWS service is integrated with identical policy or costs.

### Q5: How make lock-in and migration concrete?

Inventory data formats/catalog/version, SQL/DAX/metrics, pipelines/jobs/CDC/history, BI/apps/identity/permissions, Agent context/templates/models/features, logs/retention/DR, shares/exports and licenses. Native logic, managed copies, open files, metadata virtualization and cross-cloud sharing have separate exit contracts. [A3][A6][A8][A9][A13] Shadow workloads, canonical amounts/times/roles, versions and overlap provide evidence. One readable table is not a complete migration; unsupported gaps HOLD without broad rights or missing-zero shortcuts.

### Q6: What must five-platform PoC/TCO compare?

Use the same approved scale, freshness, quality, rights, queries/streams/models/BI/Agents and business SLA. Include compute/storage/ingestion/network/BI/AI/operations, licenses/privacy/audits, migration/overlap and standby/recovery. CU/DBU/credits/bytes/slots/RPU/KPU are not equivalent compute. Native performance, rates and ROI were not measured. Synthetic A15000+55N/B37500+10N cross at500 thousand support units and USD42500 each, not five prices. Region/source/schema/metric/identity/owners/consumers/authority/exits are hard gates that cost cannot override.

## 🧭 Architecture, decision tree and sequence

Business/estate → approved OLTP and medallion → SQL/RAG/ML/BI → current governance → source/SLA/full-cost/exit evidence.

```mermaid
flowchart TD
 A[Enterprise Data/AI] --> B[Business/sources/SLA/skills/identity]
 B --> F{Dominant estate/workload?}
 F -->|Microsoft/PBI| M[Fabric PoC]
 F -->|Spark/ML| D[Databricks PoC]
 F -->|SQL sharing| S[Snowflake PoC]
 F -->|GCP warehouse| G[BigQuery PoC]
 F -->|AWS sources| W[AWS composition PoC]
 M --> H[Source/rights/region/cost/exit gates]
 D --> H
 S --> H
 G --> H
 W --> H
 H --> V{Customer PoC passes?}
 V -->|No| R[HOLD no price override]
 V -->|Yes| P[Approved operating plan]
```

```mermaid
flowchart LR
 B[Business/estate] --> S[Approved facts/docs/events]
 S --> G[Canonical medallion gold]
 G --> Q[SQL/BI/Agents]
 G --> M[Features/ML]
 S --> R[Approved RAG]
 I[Identity/policy/catalog] -.-> Q
 I -.-> M
 I -.-> R
 Q --> E[Customer evidence]
 M --> E
 R --> E
 C[Full quotes/skills/SLA/exits] -.-> E
```

```mermaid
sequenceDiagram
 participant B as Business
 participant A as Architect
 participant P as Platform
 participant O as Owner
 B->>A: Scope/estate/SLA
 A->>P: Approved workloads/roles
 P-->>A: Facts/errors/contracts
 A->>O: Full cost/PoC/exit evidence
 O-->>A: Selection/HOLD
 Note over B,O: Features are not benchmarks or authority
```

![Platform fit: business, estate, governance and full costs](enterprise-data-ai-20261226/enterprise-lakehouse-platform-fit/architecture.en.svg)

**OLTP authority, formats/catalogs, engines/models, current policies/consumers, costs/SLAs and exits differ.**

## 📊 Platform and architecture decision matrix

| Platform | Estate/profile | Architecture | Responsibilities | PoC | TCO/exit |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A3][A15] | Microsoft/PBI/Entra | SaaS/OneLake | Capacity/Preview/source | Paths/roles/regions | CU/license/AI/exit |
| Databricks [A4–A6] | Spark/ML/engineering | Delta/UC/SQL/ML | Compute/clients/ops | Formats/quality/roles | DBU/VM/AI/exit |
| Snowflake [A7–A9] | SQL/data products | Managed storage/compute | Catalog/share/edition | Consumers/regions | Credits/services/exit |
| BigQuery [A10][A11] | GCP SQL/Python/AI | Serverless/storage-compute | Bytes/slots/IAM/methods | Workloads/rights | Query/store/AI/exit |
| AWS [A12–A14] | AWS sources/services | Lakehouse composition | Multi-service/identity | End-to-end contracts | Services/network/exit |

Profiles suggest PoC order, not maturity/performance/cost/lock-in ratings. Customer hard gates and complete quotes determine selection.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand platform-support units. A15000+55N/B37500+10N cross at500/42500 each, not native prices, ROI or equivalent compute.

`A = 15000 + volume × 55; B = 37500 + volume × 10`

| Thousand platform-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 20,500 | 38,500 |
| 500 | 42,500 | 42,500 |
| 1,000 | 70,000 | 47,500 |

Synthetic platform-support crossover: **500** thousand platform-support units. 500 is not vendor pricing, performance, lock-in or business eligibility evidence.

No native clouds, SQL, models, migration, enterprises or price benchmarks. Business/source/rights/regions/operations/full costs/exits need PoCs.


## 🛠️ Presales and production checklist

- [ ] Purpose/OLTP authority
- [ ] Sources/keys/grain/period/units
- [ ] Medallion/metrics/quality
- [ ] Cloud/BI/identity/skills
- [ ] Features/modes/regions/Preview
- [ ] Readers/consumers/negative gates
- [ ] Same workloads/SLA
- [ ] Full quotes/licenses/privacy/recovery
- [ ] Formats/SQL/BI/AI/jobs/exits
- [ ] Migration/overlap/receipts/HOLD

### Daily capability radar (verified vs unverified)

Fresh Fabric experiences/capacity, December23 Databricks lakehouse/formats/controls, Snowflake catalogs/sharing, full-page BigQuery and AWS governance/table/source contracts. [A1–A15] Lists/doc updates are not launches or customer benchmarks.

### Sources / 来源

- **[A1] [Microsoft Fabric overview](https://learn.microsoft.com/en-us/fabric/fundamentals/microsoft-fabric-overview)** — FreshDecember16SaaS/OneLake/engineeringwarehouseRTIscienceBI/EntraPurviewFoundryintegration;notallfeaturesGA/zeroops/SLA.; accessed 2026-12-27.
- **[A2] [Fabric capacity contracts](https://learn.microsoft.com/en-us/fabric/enterprise/throttling)** — Freshcapacity/consumer/smoothing/ondemand/carryforward/costscope;notalltenantcontrolorfullTCO.; accessed 2026-12-27.
- **[A3] [Fabric source Mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Freshsource/coverage/types/DDL/sourcepolicyboundary;zerocopyinternalvsmanagedOLTPcopy different.; accessed 2026-12-27.
- **[A4] [Databricks lakehouse](https://docs.databricks.com/aws/en/lakehouse)** — FreshDecember23Spark/Delta/UC/medallion/batchstreamMLBI/lifecycle;notallformats/roles/compute equivalent.; accessed 2026-12-27.
- **[A5] [Databricks cost controls](https://docs.databricks.com/aws/en/admin/usage/)** — FreshDecember23billing/tags/usagepolicyPublicPreview/rateBeta/budgets;notautomaticTCOorallhardcaps.; accessed 2026-12-27.
- **[A6] [Databricks Iceberg](https://docs.databricks.com/aws/en/iceberg/)** — Freshmanagedforeign/REST/runtime/GA-vPreview/formatfeature/readwrites differences;openformatnotplatformexit.; accessed 2026-12-27.
- **[A7] [Snowflake architecture](https://docs.snowflake.com/en/user-guide/intro-key-concepts)** — Freshmanagedstorage/independentwarehouses/cloudservices/SQLSnowpark/dataengineering/AI/sharing/hybridIceberg;notallcost/permissionssame.; accessed 2026-12-27.
- **[A8] [Snowflake sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Freshreadonlydirectsharing/supportedobjects/consumercompute/readeraccount/regionalfulfillmentdifferent;notfullappmigration.; accessed 2026-12-27.
- **[A9] [Snowflake Iceberg contracts](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Freshmanagedexternal/catalog/storage/rights/maintenance/region/egress/DR;notallopencatalogfreecomplete.; accessed 2026-12-27.
- **[A10] [BigQuery overview](https://docs.cloud.google.com/bigquery/docs/introduction)** — FreshfullpageSQLPython/compute-storage/IAM/KnowledgeCatalog/AI/ingest/openformats/BI/interfaces;notallsubfeaturesGAorqueryperformance measured.; accessed 2026-12-27.
- **[A11] [BigQuery cost controls](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)** — Officialindexedfreshbytes/slots/baseline/autoscale/quotas/commitment;fullpageunverified/nopublicquotesmeasured.; accessed 2026-12-27.
- **[A12] [AWS Lake Formation](https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html)** — FreshS3/Glue/LF plusIAM/integratedengines/hybrid/multisource/share/audit;componentnotwholeLakehouse.; accessed 2026-12-27.
- **[A13] [S3 Tables](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-tables.html)** — Freshtablebucket/Iceberg/s3tables namespace/Glue/direct/engine/maintenance;notallIAMengineformat compatibility.; accessed 2026-12-27.
- **[A14] [Redshift zero-ETL](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl-using.html)** — Freshnative/app/selfmanagedsources/initialreplicate/query/regions/separateprices;notallzero-copy/fees/semantics.; accessed 2026-12-27.
- **[A15] [Enterprise Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshGAreadonlycurrentuser/English/region/output/ALM/Previewcontext;DataAgentnotfullplatform/parentauthority.; accessed 2026-12-27.

> For Cloud/AI architects, business, Data/BI/ML, identity and FinOps. Mainstream public/synthetic research; no exotic science or native promises. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
