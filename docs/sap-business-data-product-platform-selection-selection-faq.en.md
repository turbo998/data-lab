# Manufacturing SAP Data+AI selection FAQ: separate data products, replication and ERP transactions

> [中文](sap-business-data-product-platform-selection-selection-faq.md) · [H5](enterprise-data-ai-20261221/sap-business-data-product-platform-selection/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/sap-business-data-product-platform-selection/cards.en.html)
> Synthetic SAP product, finance/supply-chain and migration design; no tenant access, licensing/identity changes, cloud queries, copying, orders or postings. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** documents Datasphere→ADLS→OneLake replication with read-only analytics, not zero physical copies or direct ERP transactions. [S1][S2]
- **Databricks** existing UC workspaces can consume authorized BDC products and selected metadata through OpenSharing, not automatic complete business/security correctness. [S3]
- **Snowflake** general cross-cloud products differ from same-AWS-region Business Critical+ private connectivity. [S4][S5]
- **BigQuery** official July 28 GA still has Enterprise Plus, FGAC/product-name, refresh and optional regional-cache constraints. [S6][S7]
- **AWS** has announced BDC Connect for Athena; distinguish it from HANA federation, Glue OData and the opposite AWS-to-Datasphere direction. Customer production support remains to verify. [S8–S12]
- **Shared gate**: approved products, company/period/currency/units, identities, regions and costs; bidirectional products aren't ERP posting APIs.

## 🎯 Customer and architect Q&A

### Q1: What application do manufacturing finance and supply-chain owners need?

Combine authorized SAP financial/inventory/procurement products with non-SAP channels/suppliers and approved policy RAG. Match companies, fiscal periods, currencies, units and stock states before answering. Establish owners, as-of semantics and rights; raw-table joins aren't executable business conclusions. Questions are read-only; procurement/payments use separate approved ERP workflows.

### Q2: Does Fabric SAP mirroring remove landing/source costs?

No. Datasphere replication flows land in ADLS; shortcuts feed Fabric's continuous OneLake merge and read-only SQL analytics endpoint. Free Fabric replication compute/capacity-related storage allowances don't cover query compute, all storage or Datasphere Premium Outbound Integration charges. Validate source objects, initial/delta loads, frequencies and ADLS rights; replica watermarks aren't OLTP transaction reads. [S1][S2]

### Q3: Does Databricks product metadata prove business/security correctness?

BDC Connector needs admin pairing, UC/OpenSharing and product authorization. Comments, keys and governance tags synchronize, but joins, fiscal calendars, conversions, units and access mappings still need acceptance. Review documented SAP usage/operations disclosures contractually. This research collects no organizational workloads. [S3]

### Q4: Why can Snowflake cross-cloud access fail a private-path review?

General integration supports commercial-region cross-cloud products with VPS/Gov/China exclusions for this integration. Private connectivity has narrower same-AWS-region, Business Critical+ and nontrial requirements. Control/storage endpoints and charges differ; source-side private requirements are evaluated at CONNECT, not automatically changed for existing connectors. Successful generic connections don't certify private paths or ERP transactional writeback. [S4][S5]

### Q5: What BigQuery limits remain after GA?

The technical guide requires Enterprise Plus, excludes FGAC on SAP Delta Sharing tables and restricts certain product names. Federated catalogs are read-only and new source metadata/commits wait for completed background refresh. Optional cross-cloud caching defaults off and stores files in the query's Google region with distinct residency/key-policy constraints. Zero-copy ingestion, caching, rights and consumer semantics need separate acceptance. [S6][S7]

### Q6: How distinguish the AWS arrows?

BDC Connect for Athena is an announced bidirectional product path; this study doesn't derive customer GA/region/engine entitlement from that announcement. HANA federation reads HANA from Athena; Glue OData reads approved entities with track-change/delta-token options; Datasphere federating Athena/Redshift reads AWS data into SAP analysis. Source load, tokens/concurrency, secrets/rights, support and costs differ. [S8–S12]

### Q7: Why can lower steady monthly budgets fail a migration decision?

Synthetic A is 30000 fixed +60 per thousand changed rows; B is 40000 +25, giving 90000/65000 at 1000 thousand rows and steady crossover near 285.71. With 400000 one-time migration, four old-path overlap months and 24-month horizon, transition is 760000, savings 25000/month, payback 30.4 months: old 2160000 versus new 2320000, still 160000 higher. These are hypothetical full budgets, not vendor rates; actual SAP entitlements, compute/network/cache/governance/recovery quotes remain unresolved.

### Q8: What should a real PoC seal?

Match authorized product/source versions, companies/periods/currencies/units, identities/regions/networks, questions and freshness targets. Check updates/deletes/restatements, schema/metadata refresh, caching and recovery. Retain owner approvals, effective consumers, actual queries/watermarks/meters and source controls. Announcements/metadata/query success don't certify financial correctness; GA, customer enablement and rates stay separate.

## 🧭 Architecture, decision tree and sequence

Approved SAP products/extracts feed governed business models with non-SAP facts and documents; platform choice doesn't merge sharing, physical replication and ERP execution.

```mermaid
flowchart TD
 A[Manufacturing finance questions] --> B[Authorized products/sources/business contracts]
 B --> C{Approved platform path?}
 C -->|Fabric| F[Datasphere→ADLS→OneLake]
 C -->|Databricks| D[BDC/OpenSharing/UC]
 C -->|Snowflake| S[BDC/private-specific requirements]
 C -->|BigQuery| G[EnterprisePlus/refresh/cache]
 C -->|AWS| W[Announced BDC/HANA/OData directions]
 F --> V[Matched business/rights/watermark/region/cost PoC]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> O[Read-only owner review/separate ERP actions]
```

```mermaid
flowchart LR
 E[SAP authoritative sources] --> P[Authorized BDC products]
 E --> D[Approved Datasphere extraction]
 D --> A[ADLS landing]
 A --> F[OneLake replicas]
 P --> C[Approved consumer catalog]
 F --> G[Typed Gold/metrics]
 C --> G
 N[Non-SAP business facts] --> G
 Q[Approved documents] --> R[Scoped hybrid retrieval]
 G --> R
 R --> O[As-of facts/control evidence]
 O --> U[Owner review]
 U --> X[Separate ERP action path]
 I[Entitlements/rights/regions/cache/semantics] --> C
```

```mermaid
sequenceDiagram
 participant S as SAP owner
 participant C as Consumer
 participant G as Business model
 participant A as Read-only app
 participant O as Owner
 S->>C: Approved product/source scope
 C->>C: Entitlement/region/identity/refresh checks
 C-->>G: Data/metadata/watermark
 G->>G: Company/period/currency/unit controls
 A->>G: Authorized question
 G-->>A: Scoped facts/evidence
 A-->>O: As-of answer and policy citations
 Note over A,O: Product sharing isn't ERP posting
```

![Manufacturing finance: SAP products, replication/sharing and approvals](enterprise-data-ai-20261221/sap-business-data-product-platform-selection/architecture.en.svg)

**Zero-copy, semantic metadata and bidirectional products guarantee neither zero lag, complete rights propagation, zero total cost nor ERP transactional writeback.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Architecture boundary | Engineering/governance | TCO/checks |
| --- | --- | --- | --- | --- |
| Fabric [S1][S2] | Datasphere/Microsoft | Two-stage read-only replicas | Sources/ADLS/OneLake/semantics/rights | Outbound/query/storage/capacity |
| Databricks [S3] | Existing UC/Data+AI | BDC products/selected metadata | Admins/business semantics/rights/disclosures | BDC/compute/governance |
| Snowflake [S4][S5] | Warehouse business users | Cross-cloud versus specific private scope | Editions/regions/endpoints/CONNECT state | SAP/warehouse/endpoints/data/ops |
| BigQuery [S6][S7] | Google data teams | GA/EnterprisePlus/FGAC/name restrictions | Read-only catalogs/metadata/cache residency | SAP CUs/slots/network/cache |
| AWS [S8–S12] | AWS lakehouse/SAP | BDC announcement/HANA/OData/reverse federation | Production support/engine/source load/tokens/rights | SAP/Athena/Glue/Lambda/network/ops |

Compare specific evidenced paths; search absence isn't product absence, and announcements/GA don't prove customer region, entitlement or private support.

## 🧪 Workload scale, TCO crossover and seven-card report

A existing extraction versus B approved products are synthetic full-budget scenarios, thousand authorized changed rows/month at matched business/query intensity. At 1000, 90000/65000 match migration assumptions; native contract rates remain unquoted.

`A = 30000 + volume × 60; B = 40000 + volume × 25`

| Thousand authorized changes/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 36,000 | 42,500 |
| 1,000 | 90,000 | 65,000 |
| 3,000 | 210,000 | 115,000 |

Synthetic steady-path crossover: **285.71** thousand authorized changed rows/month. About 285.71 thousand rows is a steady-budget threshold; migration/overlap payback is separately 30.4 months.

Match SAP products, business grain, rights, regions, questions and freshness; validate replica/metadata watermarks, caching, changes, controls, costs and recovery while retaining support uncertainty.


### Migration horizon / 迁移期限

Synthetic assumptions: one-time USD 400,000, old monthly USD 90,000, new monthly USD 65,000, old-platform overlap 4 months.

Transition cost USD **760,000**; steady monthly saving USD **25,000**; simple payback from new-platform start: **30.4 months**. At 24 months: old USD **2,160,000**, migrated USD **2,320,000**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.


## 🛠️ Presales and production checklist

- [ ] Confirm installed products/source objects and entitlements
- [ ] Owners validate companies/periods/currencies/units/joins
- [ ] Separate replicas, sharing and ERP execution
- [ ] Metadata isn't full semantic/rights certification
- [ ] Verify GA/announcement/regions/editions/private paths
- [ ] Govern caching/residency/watermarks despite zero-copy
- [ ] Quote SAP, compute/network/governance/recovery
- [ ] Compare migration/overlap/horizons, not monthly rates alone

### Daily capability radar (verified vs unverified)

Current capability evidence: Fabric's two-stage/Premium Outbound path; BigQuery's July 28 GA with current technical restrictions; AWS's announced BDC Connect for Athena challenges stale ETL-only assumptions. No Dec 22 launch or cloud measurements claimed. [S1][S6][S7][S8]

### Sources / 来源

- **[S1] [Fabric SAP mirroring architecture and costs](https://learn.microsoft.com/en-us/fabric/mirroring/sap)** — Two stages via Datasphere→ADLS→OneLake; read-only analytics. Fabric replication compute/free-storage allowance differs from source Premium Outbound/query/other costs.; accessed 2026-12-22.
- **[S2] [Fabric SAP Datasphere setup](https://learn.microsoft.com/en-us/fabric/mirroring/sap-datasphere-tutorial)** — Datasphere Premium Outbound entitlement, source-object/load selection, ADLS/shortcut/replication are explicit dependencies; no deployment executed.; accessed 2026-12-22.
- **[S3] [Databricks SAP BDC Connector](https://docs.databricks.com/aws/en/opensharing/sap-bdc/)** — Existing UC workspace, SAP/admin pairing, OpenSharing data products and selected semantic metadata sync. Usage/operations disclosures to SAP have contractual governance implications.; accessed 2026-12-22.
- **[S4] [Snowflake SAP integration choices and regions](https://docs.snowflake.com/en/user-guide/data-integration/zero-copy/about-sap-snowflake)** — SAP Snowflake versus existing-account BDC Connect; bidirectional products/cross-cloud differ from narrower private-path availability and excluded deployments.; accessed 2026-12-22.
- **[S5] [Snowflake SAP private connectivity](https://docs.snowflake.com/en/user-guide/data-integration/zero-copy/sap-sql/private-connectivity)** — Same-AWS-region, Business Critical+, nontrial; control/storage paths, source-side requirement and CONNECT-time evaluation. Endpoint/data charges apply.; accessed 2026-12-22.
- **[S6] [SAP BDC Connect for BigQuery GA announcement](https://cloud.google.com/blog/products/sap-google-cloud/sap-and-google-cloud-launch-bdc-connect-for-bigquery)** — Live official body explicitly announces GA July28,2026; older search snippets mentioning preview customers aren't a current Preview determination. Not reproduced performance or customer benefits.; accessed 2026-12-22.
- **[S7] [BigQuery SAP cross-cloud technical requirements](https://docs.cloud.google.com/lakehouse/docs/set-up-cross-cloud-connection-sap-bdc)** — Enterprise Plus; product-name/FGAC restrictions; metadata refresh; read-only federated catalog. Optional cross-cloud caching creates regional stored copies and has separate governance constraints.; accessed 2026-12-22.
- **[S8] [AWS SAP 2026 announcements](https://aws.amazon.com/blogs/awsforsap/sapphire-2026-how-aws-is-helping-sap-customers-move-faster-and-build-more/)** — Announces SAP BDC Connect for Athena. This announcement alone doesn't verify a customer's present GA/region/engine/entitlement matrix.; accessed 2026-12-22.
- **[S9] [Athena SAP HANA federated connector](https://docs.aws.amazon.com/athena/latest/ug/connectors-sap-hana.html)** — A separate documented HANA query path with Glue-connection/Lambda/Secrets Manager/permissions constraints; not identical to BDC Connect.; accessed 2026-12-22.
- **[S10] [Glue SAP OData options](https://docs.aws.amazon.com/glue/latest/dg/sap-odata-connection-options.html)** — Read entities/projections, track-changes and delta-token incremental pulls; not a BDC product-sharing interface.; accessed 2026-12-22.
- **[S11] [Glue SAP OData limits](https://docs.aws.amazon.com/glue/latest/dg/sap-odata-limitations.html)** — ODP token pagination differs from record-based partitioning; don't assume arbitrary concurrency from generic connector labels.; accessed 2026-12-22.
- **[S12] [AWS data into SAP Datasphere direction](https://docs.aws.amazon.com/sap/latest/general/rise-jra-datatovalue-bdc-aws.html)** — Athena/Redshift federation into Datasphere differs from consuming SAP products in AWS; arrows/direction matter.; accessed 2026-12-22.

> Enterprise SAP architecture and transparent budgets; official capability scopes differ from customer enablement/quotes. No SAP access, sharing, copying, credential/licensing changes or business actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
