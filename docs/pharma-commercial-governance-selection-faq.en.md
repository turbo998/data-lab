# Pharma commercial analytics FAQ: regional rows, cost columns and external disclosure are separate gates

> [中文](pharma-commercial-governance-selection-faq.md) · [H5](enterprise-data-ai-20261220/pharma-commercial-governance/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/pharma-commercial-governance/cards.en.html)
> Synthetic distributor transactions/rebate case; no patient or clinician personal records, diagnosis or legal certification. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** fits internal Power BI/Entra commercial teams. Separate row/column data rights, item protection and external outputs; protection policies do not support guests or every BI item.[H1][H2]
- **Databricks** fits complex ingestion and UC ABAC. Test governed tags, compute/run-as and derived tables; source ABAC does not protect AI Search indexes.[H3]
- **Snowflake** fits warehouse metrics/governed sharing. Tag policies/tokenization require explicit edition/type/base mapping; tokenization is not anonymization.[H4][H5][H6]
- **BigQuery / AWS** fit existing data homes. Policy Tag Manager API is not deprecated with catalog migration; Lake Formation depends on integrated engines and permission combinations, not arbitrary S3 reads.[H7][H8][H9][H10]
- **Common rule**: rebate anomalies are review leads, not violations. Read access authorizes neither disclosure, payment nor evidence deletion.

## 🎯 Customer and architect Q&A

### Q1: What commercial problem is solved?

Reconcile distributor sales, returns, discounts and contract rebates. Regional managers see their region; cost columns require appropriate roles. Default PoCs use synthetic product/distributor/invoice aggregates, excluding patient/clinician payments or clinical data. Sensitive purposes require separate privacy/compliance review.

### Q2: Why separate rows, columns, labels and disclosure?

RLS scopes transactions; column denial/masking scopes values/objects; item protection governs assets. Seeing regional sales does not authorize costs or public contract-related statistics. Disclosure needs purpose, recipient, reidentification and authorization review. Technical control is not a legal conclusion.

### Q3: Do Fabric labels protect everything?

No. Protection policies support native Fabric items/semantic models, not other BI reports/dashboards, and do not support guest/external users. Issuer exceptions apply. CI/CD uses workspace permissions, not these label controls, and propagation can take 24h. Test deployment/sharing/revocation separately.[H1]

### Q4: Why test pipelines and Search separately?

Pipeline refresh uses owner/run-as identity and may permanently materialize filtered/masked values, changing completeness. Official docs say source ABAC does not apply to AI Search indexes: they sync all source rows and do not enforce those row/column policies during serving. Use minimized fields, trusted query scope or isolation; UC tags do not certify retrieval access.[H3]

### Q5: What are Snowflake tag/tokenization boundaries?

Policies depend on object/type/signature/conditions and precedence; semantic-view masking maps to base tables/columns. Dec 10 GA support is not every combination's GA. Ingestion tokenization requires Enterprise+, and reversible designs/purposes retain privacy obligations; do not claim irreversible anonymity.[H4][H5][H6]

### Q6: Do warehouse policies replace app authorization?

BigQuery combines dataset and policy-tag rights with supported identity/edition paths. Lake Formation applies to integrated read engines; mixed grants can expand visibility. Direct storage, app caches and exports need separate constraints. Diagram actual readers, service identities, tables/storage and outputs.[H7][H8][H9][H10]

### Q7: Can AI determine violations or approve rebates?

Not automatically in this design. SQL reconciles gaps, retrieval supplies contract versions, and models explain evidence/uncertainty. Compliance reviews; original finance services validate amount, state, identity and idempotency before execution. Scores, similar contracts or read access do not authorize payment or penalties.

### Q8: How is audit evidence managed?

Retain provenance, contract/metric/rule/policy versions, query identity, decisions and watermarks. Minimize logs/answers under retention policy; responsible teams decide deletion/legal holds, not TTL/tokenization. Sensitive data, automated decisions or international transfer require qualified privacy/legal review. This guide gives no legal determination.

## 🧭 Architecture, decision tree and sequence

Minimized transactions/contracts reconcile into gold metrics. Trusted identities/policy versions accompany every read path. Query, retrieval, output and finance execution are reviewed independently.

```mermaid
flowchart TD
 A[Commercial compliance analytics] --> B{Data/identity home?}
 B -->|Internal Power BI| F[Fabric RLS/CLS + item controls]
 B -->|UC ingestion| D[ABAC + separate Search scope]
 B -->|Warehouse tags/sharing| S[Snowflake policies + controlled output]
 B -->|GCP| G[BigQuery row/column controls]
 B -->|AWS| W[Supported-engine Lake Formation filters]
 A --> P[Purpose classification recipients evidence inventory]
 F --> T[Test reads derivatives output execution separately]
 D --> T
 S --> T
 G --> T
 W --> T
```

```mermaid
flowchart LR
 T[Transactions/rebate ledger] --> S[Silver keys amounts contract reconciliation]
 C[Approved contracts] --> S
 S --> G[Gold metrics]
 G --> Q[Governed SQL/BI]
 C --> R[Separately authorized retrieval]
 Q --> E[Evidence and discrepancies]
 R --> E
 E --> H[Compliance/finance review]
 H --> X[Original finance identity/state/idempotency]
 P[Identity regional/column purpose/tag policies] --> Q
 P --> R
 O[Output recipients retention gates] --> E
```

```mermaid
sequenceDiagram
 participant U as Regional analyst
 participant Q as Metric query
 participant R as Contract retrieval
 participant H as Reviewer
 participant F as Finance service
 U->>Q: Regional request and effective identity
 U->>R: Contract question and separate scope
 Q-->>U: Allowed metrics and rule version
 R-->>U: Allowed clauses and contract version
 U->>H: Anomaly evidence/gaps, not violation judgment
 H->>F: Approved business request
 F->>F: Identity state amount idempotency checks
 Note over U,F: Disclosure/payment/deletion are not extensions of read rights
```

![Commercial analytics separates metrics, access and disclosure/payment controls](enterprise-data-ai-20261220/pharma-commercial-governance/architecture.en.svg)

**Read access is not disclosure/payment authority; anomalies are not violations, and analytics is not clinical diagnosis or automated penalties.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/access path | Governance/quality acceptance | Build/operate cost | TCO/migration |
| --- | --- | --- | --- | --- |
| Fabric [H1][H2] | Internal BI + row/column/item controls | Guests/unsupported BI items/issuer/CI-CD/propagation | Microsoft semantics/governance reuse; output review remains | Licenses/capacity/policy maintenance/review; no universal external control |
| Databricks [H3] | UC ABAC + pipeline + separate Search | Tags/compute/run-as; Search does not inherit ABAC | Shared engineering; separate derivative/index policy | Pipeline/SQL/index/testing; recipient policies revalidated |
| Snowflake [H4][H5][H6] | Warehouse tag/row/mask + governed app | Precedence/base semantic mapping/edition; tokens not anonymity | Central policies with sharing/output/detokenization owners | Edition/warehouse/external functions/review/support |
| BigQuery [H7][H8] | Row policies + column tags + dataset rights | Combined rights/reader; Policy Tag API not deprecated | GCP IAM reuse; catalog migration split from policy service | Slots/scans/governance/AI/network; policies not format-portable |
| AWS [H9][H10] | Supported engines + Lake Formation | Grants/table/partition/nested limits; direct reads separate | Catalog/IAM/LF/engine layers | Processing/storage/query/governance/review; not universal filtering |

Technical entitlements, labels and legal anonymity/compliance are different conclusions. Public PoCs contain no real sensitive records; responsible owners approve purpose/output.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic review cases/month for A/B paths, not policy/SKU quotes. Add review labor, quality losses, indexes, queries, retention/legal holds and cross-cloud traffic.

`A = 1000 + volume × 2.5; B = 3000 + volume × 1.25`

| Review cases/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 400 | 2,000 | 3,500 |
| 1,600 | 5,000 | 5,000 |
| 4,000 | 11,000 | 8,000 |

Hypothetical cost crossover: **1,600** review cases/month. Equal budgets do not validate automatic compliance; cost savings cannot replace authorization/evidence.

PoC targets, not measurements: regional/cost-column access, issuer/guest/CI-CD paths, index noninheritance, caches/exports, detokenization and approval retries. Measure correctness, denial, propagation and full cost separately.


## 🛠️ Presales and production checklist

- [ ] Use synthetic transactions/contracts, excluding patient/clinician records
- [ ] Separate data categories, purpose, recipients and retention/deletion
- [ ] Test regional rows, cost columns, retrieval and output independently
- [ ] Verify Fabric supported items/issuer/guests/CI-CD
- [ ] Verify UC derivatives and AI Search noninheritance
- [ ] Verify Snowflake type/base mapping/edition/detokenization
- [ ] Verify BigQuery combined rights and AWS engine/grant/direct-read paths
- [ ] Authorized teams review violations/disclosure/payment/penalty/deletion

### Daily capability radar (verified vs unverified)

Verified: Dec 10 Snowflake tag-policy/tokenization GA with multiple tag-based row policies still Preview; Dec 8 Databricks requirements state AI Search does not inherit source ABAC; BigQuery confirms Policy Tag Manager/datacatalog API survives metadata catalog migration.[H3][H5][H6][H8] Fabric propagation/guest/CI-CD and AWS engine/grant combinations are implementation boundaries, not invented Dec 20/21 launches or legal certification.[H1][H9][H10]

### Sources / 来源

- **[H1] [Fabric protection policies](https://learn.microsoft.com/en-us/fabric/governance/protection-policies-overview)** — Supported native items/semantic models; not other Power BI reports/dashboards; guest/external users unsupported; label-issuer exception; CI/CD not integrated; propagation can take 24h.; accessed 2026-12-21.
- **[H2] [Fabric security overview](https://learn.microsoft.com/en-us/fabric/security/security-overview)** — Entra, private-network options, labels/lineage/governance; customer policy configuration and actual path testing still required.; accessed 2026-12-21.
- **[H3] [Unity Catalog ABAC requirements](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — Governed tags/compute requirements, pipeline run-as effects; source ABAC does not apply to AI Search indexes; sharing/recipient policy boundaries.; accessed 2026-12-21.
- **[H4] [Snowflake tag-based masking policies](https://docs.snowflake.com/en/user-guide/tag-based-masking-policies)** — Type/signature/tag conditions and precedence; semantic views require base-table/column tagging, not tags on semantic attributes.; accessed 2026-12-21.
- **[H5] [Snowflake tag-based protection policies GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-12-10-tag-based-policies-ga)** — Dated 2026-12-10: aggregation/row/projection/join tag-policy support GA; multiple tag-based row policies remain Preview.; accessed 2026-12-21.
- **[H6] [Snowflake tokenization policies GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-12-10-tokenization-policies-ga)** — Dated 2026-12-10; tokenization during ingestion, Enterprise Edition or higher; not proof of irreversible anonymization.; accessed 2026-12-21.
- **[H7] [BigQuery row-level security](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro)** — Table row access policies alongside dataset/table/project/column controls; actual identity/edition/usage path matters.; accessed 2026-12-21.
- **[H8] [BigQuery column access control](https://docs.cloud.google.com/bigquery/docs/column-level-security-intro)** — Dataset plus policy-tag permissions; Policy Tag Manager/datacatalog API not deprecated despite metadata catalog migration.; accessed 2026-12-21.
- **[H9] [AWS Lake Formation data filters](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering.html)** — Read filters in integrated engines; filtered SELECT has distinct scope from other data permissions; column/row/cell controls.; accessed 2026-12-21.
- **[H10] [AWS Lake Formation filtering limitations](https://docs.aws.amazon.com/lake-formation/latest/dg/data-filtering-notes.html)** — Engine/table/partition/nested restrictions; broad write/ALL permissions can make row filtering ineffective; union/wildcard grants must be assessed.; accessed 2026-12-21.

> Pharma commercial data architecture only; not legal advice, clinical diagnosis, anonymity certification or production compliance proof. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
