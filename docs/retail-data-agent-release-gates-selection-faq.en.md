# Retail Data Agent release FAQ: deployable configuration is not publishable data, current rights or results

> [中文](retail-data-agent-release-gates-selection-faq.md) · [H5](enterprise-data-ai-20261226/retail-data-agent-release-gates/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/retail-data-agent-release-gates/cards.en.html)
> Release/rollback architecture and synthetic budgets. No real workspaces/tenants, Git-platform links, deployments, Agents/SQL/models or production-quality certification. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Bind releases to business/source/metric versions.** Gold/schema/context/templates, policies/models, consumers and rollback evidence differ.
- **Stages and draft/published are separate states.** Production workspace is not published consumption; copied definitions do not grant data. [A1–A4]
- **ALM identity is not query identity.** Fabric service principals are scoped to ALM; current users/source grants remain separate. [A1][A4]
- **Roundtrip new Preview contracts.** File structures, semantic templates, columns, pairing/dependencies/connections/regions need tests.
- **Five semantic releases are not complete app releases.** Current data/roles/questions/consumers need evidence; no accuracy or P95 runs occurred.

## 🎯 Customer and architect Q&A

### Q1: What must a retail release manifest bind?

Approve purposes, tenants/current identities, questions/canonical metrics/grain/periods/currencies, sources/versions/coverage/as-of, schema/context/templates, policies/roles/models, consumers, environments and rollback targets. Separately validate deployable definitions, readable current data, correct same-question results, actual consumer access and operating approval. Configuration versions do not refresh all data or roles. Unknown sources are not zero; publishing does not grant reservations/payments/tools.

### Q2: How separate Git/stages and draft/published?

Source control is Preview; Git tracks workspace definitions while pipelines promote stages with tenant/item/plan/pairing conditions. [A1][A2] Generate published content from controlled drafts; do not edit published files directly. Unpublished Agents in production are still unavailable to consumers; development publication is restricted to approved testers. [A1] Green deployment does not verify data/links/roles/regions/dependencies/history/caches or questions. Source, consumers and rollback receipts remain separate.

### Q3: Why not make deployment principals conversational readers?

Fabric service principals are supported only for ALM, not all non-ALM Agent features. [A1][A4] Management identity changes definitions/environments; requesting-user rights govern queries. Apps/orchestrators/BI/M365/parent tools have independent contracts. Publication does not grant underlying data or remove language/region/output limits. Separate managers, readers, publishers and approvers; errors HOLD without broad-role/unfiltered fallback.

### Q4: What configuration roundtrip remains to validate?

Preview semantic templates/configuration, PrepAI imports and pending Q&A replacement steps differ from same-date ALM file examples. [A3] Do not infer complete support from file descriptions. Test actual UI/API export/import, draft/publication, source references, dependencies/order/pairing, supported variables/secrets, permissions and regions. [A1–A3] Keep diffs and receipts; missing compatibility HOLD without editing published content or widening access.

### Q5: How test other platform releases?

Genie context/trusted logic/evaluation and UC/current roles differ; copies do not freeze data. [A5] Semantic Views are metadata/metrics with physical data/query and Cortex/BI consumers separate. [A6] BQ author/user/source/log roles, publication, verified parameters and caller identity differ; Quick dataset modes/joins/RLS are not complete application releases. [A7][A8] Every environment needs approved questions/sources/roles/consumers and rollback evidence.

### Q6: What do release PoCs and TCO prove?

Approved cases cover canonical queries, schema/context/templates/matching, freshness/coverage, roles/negatives/errors, language/regions, stages/publication/consumers, roundtrip/connections/pairing, AI changes and rollback/monitoring/budget/audit. Native accuracy/P95/deployment/rights/rollback were not measured. Synthetic A12000+30N/B24000+6N cross at500 thousand support units and USD27000 each, not rates or release ROI. Include data/query/BI/AI, test environments, governance/logs/audit/rollback and overlap.

## 🧭 Architecture, decision tree and sequence

Release manifest → staged definitions → data/current-rights/canonical questions → published consumers → approved release/rollback.

```mermaid
flowchart TD
 A[Agent release] --> M[Questions/metrics/sources/versions]
 M --> D[Draft/config/ALM scope]
 D --> S[Stages/dependencies/roundtrip]
 S --> Q[Data/current rights/questions]
 Q --> C{Published consumer and quality pass?}
 C -->|No| H[HOLD no green assumptions]
 C -->|Yes| R[Approved release/rollback]
 D -.-> I[ALM is not query identity]
```

```mermaid
flowchart LR
 M[Release manifest] --> D[Draft/config]
 D --> S[Staged definitions]
 G[Gold/source versions] --> Q[Canonical questions]
 S --> Q
 I[Current identity/policy] -.-> Q
 Q --> C[Published consumer]
 C --> R[Release review]
 A[ALM/approval/audit/rollback] -.-> R
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant D as Deployment
 participant Q as Query test
 participant C as Consumer
 O->>D: Definition/version
 D->>Q: Stage/dependencies
 Q->>C: Current data/rights
 C-->>O: Questions/negative/HOLD
 O-->>D: Release/rollback approval
 Note over O,C: Deployment identity is not query authority
```

![Agent release: definitions, data, rights and consumers](enterprise-data-ai-20261226/retail-data-agent-release-gates/architecture.en.svg)

**Stages, drafts/publication, data versions, management/query identity, quality/consumers and authority differ.**

## 📊 Platform and architecture decision matrix

| Composition | Definitions/ALM | Data/query | Consumer/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A4] | Preview Git/stages | User/regions/sources | Published not production | Roundtrip/dependencies | CU/AI/test/controls |
| Databricks [A5] | Context/query versions | UC/current roles | Modes/trusted logic | Sources/consumers | Query/AI/ops |
| Snowflake [A6] | Semantic metadata | Physical/query roles | Cortex/BI separate | Metrics/consumers | Query/AI/test |
| Google [A7] | Agent publish/owner | Source/caller/log | User/verified params | Roles/versions/QA | Query/AI/logs |
| AWS/Open [A8] | Topics/config/app | Dataset RLS/modes | Owner/viewer/joins | Scope/identity/QA | BI/models/guards |

Not ALM-maturity/quality/price rankings. Environment sources, readers, consumers and rollback require separate evidence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand release-support units. A12000+30N/B24000+6N cross at500/27000 each, not native rates, quality or ROI.

`A = 12000 + volume × 30; B = 24000 + volume × 6`

| Thousand release-support units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 15,000 | 24,600 |
| 500 | 27,000 | 27,000 |
| 1,000 | 42,000 | 30,000 |

Synthetic release-support crossover: **500** thousand release-support units. 500 is not deployment, quality, rights, rollback or pricing proof.

No workspace/Git/native deployment/Agents/SQL/models/customers. Roundtrip, rights, quality, consumers and quotes require PoCs.


## 🛠️ Presales and production checklist

- [ ] Questions/metrics/sources/tenant versions
- [ ] Gold/freshness/coverage/roles
- [ ] Stages/draft/publication
- [ ] ALM/query/approver separation
- [ ] Items/order/pairing/dependencies
- [ ] Templates/config roundtrip
- [ ] Questions/negatives/language/regions
- [ ] Published consumers
- [ ] Rollback/logs/budget/audit receipts
- [ ] Full quotes/no green approval

### Daily capability radar (verified vs unverified)

Fresh December11 SourceControl Preview/ALM identity, December9 pipeline items/plans/pairing, semantic-template differences and consumer contracts. [A1–A8] No native deployment or launch/quality benchmark claims.

### Sources / 来源

- **[A1] [Fabric Data Agent ALM](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-source-control)** — FreshDecember11sourcecontrolPreview/draftpublished/definitions/git/workspace/stages/serviceprincipalALMonly/publishedconsumption/sametenant;notdata/roles/fullsemantictemplatecompatibility.; accessed 2026-12-27.
- **[A2] [Deployment pipelines](https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/intro-to-deployment-pipelines)** — FreshDecember9supporteditems/PreviewUI/optionalplans/order/pairing/notallitems/sametypeunpairedduplicates;notcustomerreadiness orallruntimehistory.; accessed 2026-12-27.
- **[A3] [Semantic configuration preview](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — FreshDecember11semantictemplates/config/PrepAIimport/Q&A/hiddencolumns/sourceroles;ALMfileguide olderfewshotstatementdifferent,roundtripPoC needed.; accessed 2026-12-27.
- **[A4] [Fabric Data Agent behavior](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshcurrentuser/readonly/English/region/output/underlyingsourcegrants/Purview/ALM;productionworkspacealone notpublishedconsumer.; accessed 2026-12-27.
- **[A5] [Genie context/logic](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshDecember23localcontext/UC/trusted/evalonly/modes/consumers;copylogicnotcurrentdata orpermissions.; accessed 2026-12-27.
- **[A6] [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Freshschema-levelmetadata/metrics/roles/sharing/interfaces;semantic definitionversionnotdata/inference/consumerapproval.; accessed 2026-12-27.
- **[A7] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — Freshfullpagepublish/edit/use/knowledge/data/logroles/verifiedqueryparameters/currentcaller;definitionpublished notsourcegrant.; accessed 2026-12-27.
- **[A8] [Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — Freshdatasets/enrichment/relationships/modes/ownersviewers/currentRLS;publish/semanticlogic notfullapprelease.; accessed 2026-12-27.

> For retail Data/BI/AI, ALM, identity and release owners. Public/synthetic; no customer data or native publication. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
