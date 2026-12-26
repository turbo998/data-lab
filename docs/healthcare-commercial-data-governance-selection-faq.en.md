# Healthcare commercial-analytics FAQ: data classification, service eligibility and application compliance are distinct gates

> [中文](healthcare-commercial-data-governance-selection-faq.md) · [H5](enterprise-data-ai-20261226/healthcare-commercial-data-governance/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/healthcare-commercial-data-governance/cards.en.html)
> Procurement, supplier settlement and contract analytics with synthetic budgets. No patients/PHI, real commercial data, cloud processing, clinical models or treatment/payment actions. Not legal or medical advice. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate commercial and protected data first.** A healthcare label does not automatically classify every procurement table as PHI; patient joins require renewed approval.
- **Contracts and eligible services do not certify applications.** BAA, profiles/editions, regions/features, identities, logs and customer processes differ. [A1–A7]
- **Minimize commercial gold and contract RAG.** Approve purposes, institutions, departments, suppliers, periods, currencies and readers.
- **Five providers have different scope requirements.** In-scope services, workspace profiles, editions, listed products and exclusions must be confirmed. [A1–A10]
- **Unknown classification, contracts or rights HOLD.** Readonly business evidence is not purchasing, payment or clinical authority.

## 🎯 Customer and architect Q&A

### Q1: Why classify procurement/settlement data before AI?

Limit the use to commercial operations, not patient decisions. Define institution/department/supplier/grain/period/currency, source owners, confidential fields, purposes, retention and rights. Patient joins, documents, prompts/logs, exports, indexes or features can change the classification and need qualified privacy/legal review. [A1] Approved raw → minimized silver/gold → canonical SQL and contract evidence. Unknown classification is not anonymous; do not upload unauthorized data.

### Q2: How do BAA, service eligibility and application compliance differ?

A BAA defines provider responsibilities; in-scope services describe eligibility. Customers still implement purposes, identities, safeguards, retention, notifications, audit and actual use. [A1–A6] Microsoft states that a BAA does not automatically make an application compliant; policy dashboards provide only partial control views. [A1][A2] NIST PF is a voluntary risk tool, not a legal basis or certification. [A8] Qualified customer teams determine jurisdiction and evidence; vendor badges, encryption and RLS are not a complete conclusion.

### Q3: What Microsoft/Databricks feature and metadata boundaries matter?

Cloud/PowerBI scope does not automatically establish every Fabric Data Agent, IQ or search feature's coverage. Confirm contracts, APIs/Preview, regions and use; older Azure guidance is not the latest whole-service list. [A1][A2] Roles/labels/engines and delegated search identity have independent limits. [A9][A10] Databricks requires an active BAA and profile per PHI workspace, limited previews and actual regional releases. Sensitive names/tags/jobs/Git fields may be outside the boundary. [A3] Separate ordinary readers, ETL, publishers and exports.

### Q4: How compare Snowflake, Google and AWS without compliance rankings?

Snowflake PHI guidance involves Business Critical, BAA-before-storage and actual edition/features/regions/contracts. [A4] Google listed products and customer implementation are distinct; evidence here is indexed only. [A5] AWS's current eligible list has exclusions and BAA/shared-responsibility conditions; its older whitepaper is archived. [A6][A7] Compare the same purposes, data, recipients, retention and controls against real agreements. No customer program or audit was verified, so no most-compliant or certified ranking is justified.

### Q5: How keep commercial SQL/RAG from expanding sensitive access?

Minimize approved columns and document corpora; bind trusted IDs, source/version and permission owners. The control plane governs identities, purposes, contracts, policies and audit; actual SQL/BI/Agent/retrieval enforces current reader rights. Publishers are not ordinary readers. Native filters/masks, copied ACLs, caches, revocation, versions, exports and backups need separate contracts. [A9][A10] Prompts, labels and schema selection are not security or de-identification proof. Unknown sources/rights HOLD; no elevated fallback or clinical/payment actions.

### Q6: What PoC/TCO evidence is missing?

Use approved synthetic/non-sensitive cases to test purposes/classification, sources/periods/currencies, roles, canonical SQL, document versions, metadata/prompts/logs/indexes/caches/exports/backups, retention/revocation, contracts/profiles/editions/features/regions and failures. No PHI, customer BAA, legal conclusion, native controls, clinical model or audit was processed or certified. Synthetic A10000+28N/B19000+8N cross at450 thousand support units and USD22600 each, not actual compliance rates. Include privacy/legal, data, BI/AI, networks, audit, licenses and overlap.

## 🧭 Architecture, decision tree and sequence

Approved commercial data → classification/minimized gold → current-rights SQL/RAG → reviewed evidence. PHI joins require new approval; eligibility and authority differ.

```mermaid
flowchart TD
 A[Healthcare business analytics] --> P[Purpose/field classification]
 P --> S{Approved non-sensitive scope?}
 S -->|No/unknown| H[HOLD/no processing]
 S -->|Yes| G[Minimized gold/docs]
 G --> C[Contract/service/feature/region]
 C --> I[Readers/logs/index/retention]
 I --> V{Customer/legal gates qualified?}
 V -->|No| H
 V -->|Yes| R[Readonly evidence/no actions]
```

```mermaid
flowchart LR
 D[Approved commercial data] --> P[Purpose/classification]
 P --> G[Minimized gold]
 P --> C[Contract docs]
 G --> Q[Controlled SQL]
 C --> R[Controlled RAG]
 I[Current identity/policy] -.-> Q
 I -.-> R
 Q --> E[Reviewed evidence]
 R --> E
 L[Contract/privacy/retention] -.-> E
 E --> N[No clinical/payment actions]
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant D as Data
 participant A as Agent
 participant L as Privacy/legal
 O->>L: Purpose/classification
 L-->>O: Approved scope/HOLD
 O->>D: Minimized commercial data
 A->>D: Current identity/query
 D-->>A: Evidence/error
 Note over O,L: Eligibility is not application certification
```

![Healthcare business analytics: classification, scope and rights](enterprise-data-ai-20261226/healthcare-commercial-data-governance/architecture.en.svg)

**Purposes/classification, provider contracts, native controls, customer legal programs and clinical/payment authority differ.**

## 📊 Platform and architecture decision matrix

| Provider | Scope/contracts | Commercial Data/AI | Limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Microsoft [A1][A2][A9][A10] | In-scope/BAA/features | Gold/SQL/RAG/BI | Roles/metadata/labels | Actual services/use | Data/AI/privacy/audit |
| Databricks [A3] | BAA/workspace profile | UC/gold/SQL/RAG | Preview/metadata scope | Release/roles/logs | Compute/AI/controls |
| Snowflake [A4] | Edition/BAA | Gold/SQL/Cortex | Features/roles/use | Region/controls | Query/AI/licenses |
| Google [A5] | BAA/listed products | BQ/gold/AI | Customer implementation | Purpose/features | Query/AI/governance |
| AWS [A6][A7] | Current eligible/BAA | Lake/gold/AI | Exclusions/ownership | Services/logs/controls | Data/AI/controls |

Not compliance/security/P95 rankings. Eligibility, actual scope and customer programs require independent evidence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand governance-support units. A10000+28N/B19000+8N cross at450/22600 each, not compliance fees, ROI or eligibility.

`A = 10000 + volume × 28; B = 19000 + volume × 8`

| Thousand governance-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 12,800 | 19,800 |
| 450 | 22,600 | 22,600 |
| 1,000 | 38,000 | 27,000 |

Synthetic commercial-governance crossover: **450** thousand governance-support units. 450 is not legal, clinical, eligibility or pricing evidence.

No PHI, real contracts, native controls, clinical models or audits. Scope, law, rights, quality and timing need qualified customer review.


## 🛠️ Presales and production checklist

- [ ] Commercial purposes/classification
- [ ] Patient joins/prompts/metadata approval
- [ ] Institutions/columns/sources
- [ ] Canonical gold/RAG versions
- [ ] Actual contracts/features/regions
- [ ] Reader/ETL/publisher separation
- [ ] Logs/exports/retention/revocation
- [ ] Current rights/errors/HOLD
- [ ] Customer privacy/legal evidence
- [ ] Full quotes/no clinical/pay actions

### Daily capability radar (verified vs unverified)

Fresh Microsoft scope/responsibility, December23 Databricks profiles/previews and December24 AWS list. Archived guidance and voluntary NIST PF are qualified. [A1–A10] Google indexed evidence is not a new launch or certification.

### Sources / 来源

- **[A1] [Microsoft HIPAA/HITECH](https://learn.microsoft.com/en-us/compliance/regulatory/offering-hipaa-hitech)** — FreshSeptember11PHI/coveredentities/BAA/services/sharedresponsibility/noHHSapprovedCSPcertification/customerapplicationnotautomatic;notallFabricAIfeaturecoverage.; accessed 2026-12-27.
- **[A2] [Azure HIPAA reference](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us)** — Freshaccessolder2024reference/in-scope/BAA/DPA/Policyonlypartial/customerresponsibilities;currentservicecontractscope requiresverification.; accessed 2026-12-27.
- **[A3] [Databricks HIPAA](https://docs.databricks.com/aws/en/security/privacy/hipaa)** — FreshDecember23BAAbeforePHI/complianceprofileperworkspace/metadatafieldboundary/limitedpreviews/regionalmatrixticknotrelease/sharedresponsibility.; accessed 2026-12-27.
- **[A4] [Snowflake editions](https://docs.snowflake.com/en/user-guide/intro-editions)** — FreshBusinessCriticalPHI/BAAbeforestore/edition-governance-controls/VPS/regionprice;notcustomerHIPAAcertification/allAIfeatures.; accessed 2026-12-27.
- **[A5] [Google HIPAA](https://cloud.google.com/security/compliance/hipaa-compliance)** — FreshofficialindexedDecember25BAA/infrastructurecovered/listedproducts/customerimplementation;fullpageunverified/notallthirdpartyAI/DataAgent.; accessed 2026-12-27.
- **[A6] [AWS HIPAA Eligible Services](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/)** — FreshDecember24eligibleservice/features/exclusions/BAAbeforePHI/sharedresponsibility/notallservicesneedednonPHI/currentlistnotapplicationcertification.; accessed 2026-12-27.
- **[A7] [Archived AWS HIPAA whitepaper](https://docs.aws.amazon.com/whitepapers/latest/architecting-hipaa-security-and-compliance-on-aws/architecting-hipaa-security-and-compliance-on-aws.html)** — Freshpageexplicitlyarchived/referscurrenteligibilitylist;notcurrenttechnicalauthority.; accessed 2026-12-27.
- **[A8] [NIST Privacy Framework](https://www.nist.gov/privacy-framework)** — Freshvoluntaryprivacyrisktool/PF1.1materials/purpose-riskgovernance;notlegaladvice/lawfulbasis orcompliancecertification.; accessed 2026-12-27.
- **[A9] [OneLake security](https://learn.microsoft.com/en-us/fabric/onelake/security/table-column-row-security)** — Freshgranularroles/filterblock/workspacebroadgrants/currentengine/rowcolumnlimits;notlabelsasfullPHIprotection.; accessed 2026-12-27.
- **[A10] [Azure Search permission lifecycle](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — FreshselectedGAflows/PurviewPreview/caller-delegateduser/permissionsfreshness/sourcecontracts;notBAAorautomaticcompliance.; accessed 2026-12-27.

> For healthcare commercial Data/BI/AI, identity, privacy/legal and finance. No clinical data, medical advice or certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
