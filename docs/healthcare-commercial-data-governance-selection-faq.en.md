# Healthcare commercial analytics FAQ: a BAA is not whole-application compliance certification

> [中文](healthcare-commercial-data-governance-selection-faq.md) · [H5](enterprise-data-ai-20261225/healthcare-commercial-data-governance/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/healthcare-commercial-data-governance/cards.en.html)
> Procurement, service-operations and pharma-channel reference. No real PHI/patients, clinical decisions, legal audit or compliance certification; synthetic support budgets are not quotes. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Scope mainstream commercial analytics, not diagnosis or treatment effects**: procurement/inventory, operating aggregates and channel/contracts. Classify actual fields/linkages/purpose rather than trusting an operations-data label.
- **For US HIPAA, qualify roles, BAA and each service/feature scope**: contracts do not certify customer configuration, every AI feature or applications. Other jurisdictions require separate legal review. [H1][H2][H6][H7]
- **Prefer minimum necessary approved aggregates to copying personal records**: restricted bronze/silver and approved gold/semantics differ; documents/prompts/logs/exports/caches are data paths too.
- **Narrow candidates by existing assets and actual contract scope**: Fabric in-scope/preview; Databricks cloud/profile; Snowflake edition/BAA; Google/AWS current covered/eligible feature exclusions. [H3–H8]
- **Only compare TCO after purpose/access/control gates**: pseudonymous IDs, encryption, RLS, cohort thresholds and read-only agents do not alone establish anonymity, disclosure rights or legal compliance.

## 🎯 Customer and architect Q&A

### Q1: Why classify procurement/channel analytics before platform choice?

SKU/inventory/contract analytics can be commercial, but contacts, service records or patient linkages change risk and legal roles. Inventory fields, sources, personal linkage, purpose, recipients, retention/deletion and regions. Exclude unnecessary personal data and publish only approved aggregates. This study does not de-identify real records or make clinical/personal health decisions.

### Q2: How can an architecture avoid safe gold tables with unsafe downstream copies?

Restrict minimal raw/silver data with effective row/column controls; publish approved procurement/operations/channel metrics with versions/lineage. BI/read-only questions consume approved models; document retrieval needs matching purpose/rights. Inventory prompts, model processing, tool results, logs, exports, subscriptions and caches as derived paths. Aggregate outputs still need audience/purpose review; cohort thresholds do not prove anonymity.

### Q3: Which five-platform HIPAA contracts cannot be conflated?

Microsoft's BAA applies to in-scope services and does not certify customer solutions; Fabric security controls do not prove every AI/preview PHI scope. [H1–H3] The Databricks source here is AWS-specific, with active BAA, per-workspace profile and preview/region exceptions—not Azure/GCP parity. [H4] Snowflake Business Critical supports sensitive PHI and requires a signed BAA before storage; edition features differ. [H5] Google covered/pre-GA and AWS eligible/GA/exclusion rules differ and retain customer configuration duties. [H6–H8]

### Q4: Do encryption, RLS and read-only agents approve external sharing?

No. Encryption protects content, RLS/OLS scopes one read path and read-only limits source changes; none approves a new purpose/recipient. Agent source access may produce aggregates/text/exports needing audience/grain/purpose review. [H9] Customers must validate deployment controls. BAA, a compliance badge or a successful query does not replace application/privacy review.

### Q5: What data and failure cases belong in a presales PoC?

Begin with wholly synthetic commercial records/documents, no real patients/contacts. Test procurement/regional/group identities, denied columns/contracts, granular aggregates, citations and prompt/log/export/cache/revocation paths. Real data requires customer legal/privacy approval of scope and configuration. Unknown contracts, unsupported preview or unclear cross-region inference HOLD; do not fall back to public/elevated interfaces.

### Q6: Why include control operations in TCO?

Include classification/purpose, source/target access, keys/network, audit, retention/deletion, models/documents, feature/regions, contracts, recovery and ongoing reviews. Existing assets may reduce adapters, not brand-based zero compliance cost. Synthetic A=4000+120N/B=12000+40N model single-platform versus reusable-control support, with N data products;100 is arithmetic, not a legal/eligibility/production threshold.

## 🧭 Architecture, decision tree and sequence

Purpose-classified commercial sources feed restricted minimum-necessary bronze/silver and approved gold/semantic models. Models/documents/logs/exports/caches are separately inventoried; contracts/purpose/audience/identity/regions form the control plane.

```mermaid
flowchart TD
 A[Healthcare commercial analytics] --> B[Limit procurement inventory operations channels]
 B --> C{Protected personal fields/linkages?}
 C -->|Unknown| H[Classify/legal review HOLD]
 C -->|No| N[Minimum commercial data]
 C -->|Yes| P[Qualify legal roles contracts features regions]
 P --> E{Actual path eligible and purpose approved?}
 E -->|No/unknown| H
 E -->|Yes| D[Restricted source layers approved gold]
 N --> D
 D --> Q[Review BI AI documents logs exports caches]
 Q --> V[Identity retention deletion recovery PoC]
 V --> T[Complete control TCO and reviewed release]
```

```mermaid
flowchart LR
 S[Purpose-classified sources] --> B[Restricted minimal bronze/silver]
 B --> G[Approved aggregates and semantics]
 G --> A[BI read-only questions]
 D[Authorized commercial docs] --> R[Independent retrieval]
 A --> O[Audience/purpose output review]
 R --> O
 O --> C[Approved exports and scoped cache]
 L[Prompts results logs retention] --> V[Derived-flow review]
 P[Contracts features regions effective identity] -.-> B
 P -.-> A
 P -.-> V
```

```mermaid
sequenceDiagram
 participant B as Business owner
 participant P as Privacy/legal reviewers
 participant D as Data/app team
 B->>P: Fields purpose recipients retention regions
 P-->>D: Approved scope or HOLD
 D->>D: Qualify services/features/customer controls
 D->>D: Synthetic identity/log/export/cache PoC
 D-->>P: Evidence and unresolved paths
 P-->>B: Reviewed scope, not blanket compliance
 Note over P,D: No real PHI or clinical decisions in this study
```

![Healthcare commerce: contracts and data paths](enterprise-data-ai-20261225/healthcare-commercial-data-governance/architecture.en.svg)

**Service eligibility, customer configuration, purpose, output recipients and ongoing compliance require distinct evidence. Local storage does not certify every model/log/derived path.**

## 📊 Platform and architecture decision matrix

| Platform | Commercial fit | Scope qualification | Customer controls | Acceptance/scale | TCO ownership |
| --- | --- | --- | --- | --- | --- |
| Fabric [H1–H3][H9] | Power BI/OneLake operations | Qualify each in-scope/AI/preview; no blanket certification | Sources/rows/columns/models/logs/exports/regions | Identities/purpose/derived paths/retention/recovery | Data/BI/AI/network/audit/control support |
| Databricks [H4] | UC/engineering governance | AWS source here; BAA/profile/exceptions | Per-workspace storage/egress/metadata | Specific cloud/feature/region controls | Platform/AI/profile/keys/audit/support |
| Snowflake [H5] | SQL commercial metrics/contracts | Business Critical/BAA/edition features | Roles/rows/columns/tools/logs | Source/derived reads/recovery/retention | Edition/warehouse/storage/AI/controls |
| Google BigQuery [H6] | Google metrics/Looker | Current covered products/pre-GA limits | Configuration/access/metadata/AI flows | Features/regions/outputs/logs | Query/BI/AI/control/contracts/support |
| AWS lakehouse [H7][H8] | AWS data/apps | Active BAA/current eligible/GA exclusions | Each component identity/encryption/logs/network | Components/models/outputs/retention/recovery | Data/BI/AI/control/audit/support |

HIPAA is US law, not a global universal rule. Compare public scope checks and engineering ownership, not customer legal findings or production certification.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N data products; single-platform control support A=4000+120N, reusable-control support B=12000+40N. Not BAA/license/audit prices or proof of compliance.

`A = 4000 + volume × 120; B = 12000 + volume × 40`

| Business data products N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,200 | 12,400 |
| 100 | 16,000 | 16,000 |
| 300 | 40,000 | 24,000 |

Synthetic control-support crossover: **100** business data products. 100 is teaching arithmetic, not anonymity/compliance/eligibility or production scale.

No PHI/patients/contacts accessed, no real access/compliance deployment or legal review. Commercial architecture and synthetic budgets only, not clinical/personal health decisions.


## 🛠️ Presales and production checklist

- [ ] Limit mainstream commercial purpose, no clinical decisions
- [ ] Classify actual fields/linkages/minimum necessity
- [ ] Customer counsel confirms jurisdictions/roles/contracts
- [ ] Qualify services/features/regions, not badges
- [ ] Separate restricted sources/approved outputs/audience
- [ ] Inventory prompts/models/results/logs/exports/caches
- [ ] Validate effective identities/rows/columns/keys/network
- [ ] IDs/cohort thresholds do not prove anonymity
- [ ] Contract retention/deletion/revocation/recovery/review
- [ ] Compare TCO only after purpose/control gates

### Daily capability radar (verified vs unverified)

No verified December 25/26 launch. AWS eligibility page is updatedDecember 24 and Google covered listingDecember 10; these are scope-review dates, not same-day GA or certification. [H6][H8] Databricks AWS docs retain preview/region exceptions and per-workspace profile duties. [H4] Verified scope is not automatic PHI support for new AI.

### Sources / 来源

- **[H1] [Microsoft HIPAA/HITECH offering](https://learn.microsoft.com/en-us/compliance/regulatory/offering-hipaa-hitech)** — Official page fetched: BAA applies to in-scope services; using Microsoft/BAA does not establish customer HIPAA compliance; no HHS-approved product certification standard.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H2] [Azure HIPAA offering](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us)** — Official page fetched: US HIPAA roles, in-scope services/BAA and shared/customer duties; policy compliance is partial, not whole-application assurance.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H3] [Fabric security overview](https://learn.microsoft.com/en-us/fabric/security/security-overview)** — Official page fetched: identity, network, encryption, governance and multi-Geo layers. This does not independently certify every Fabric AI/preview feature for PHI.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H4] [Databricks HIPAA on AWS](https://docs.databricks.com/aws/en/security/privacy/hipaa)** — Official page fetched: active BAA before PHI, compliance security profile per workspace, preview/region exceptions and shared responsibility. Do not extrapolate AWS rules to other clouds.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H5] [Snowflake editions](https://docs.snowflake.com/en/user-guide/intro-editions)** — Official page fetched: Business Critical supports sensitive PHI needs; signed BAA required before PHI storage; editions and security features differ. Not blanket app compliance.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H6] [Google HIPAA shared responsibility and covered products](https://cloud.google.com/security/compliance/hipaa)** — Official page fetched: BAA/shared responsibility, BigQuery covered-product listing updatedDecember10,2026 and pre-GA limitations; resource metadata must avoid PHI/credentials.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H7] [AWS HIPAA eligibility and BAA](https://aws.amazon.com/compliance/hipaa-compliance/)** — Official page fetched: BAA, eligible-service scope and customer configuration responsibilities; there is no CSP HIPAA certification.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H8] [AWS HIPAA eligible services](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/)** — Official page fetched: list last updatedDecember24,2026, feature exclusions/GA boundaries and active BAA requirement before PHI; timestamp is not a launch or whole-application audit.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H9] [Fabric Data Agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Official page fetched this shift: governed read-only data questions and source/user/region/language limitations; source access does not authorize publishing derived sensitive outputs.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> Healthcare procurement/operations/channel reference for customer privacy/legal/data/app review. Public sources and synthetic budgets, not legal advice or compliance certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
