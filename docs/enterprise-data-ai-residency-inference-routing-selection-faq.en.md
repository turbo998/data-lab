# Multinational retail agents FAQ: why do inference, history and consumers need separate residency contracts from the lakehouse?

> [中文](enterprise-data-ai-residency-inference-routing-selection-faq.md) · [H5](enterprise-data-ai-20261223/enterprise-data-ai-residency-inference-routing/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/enterprise-data-ai-residency-inference-routing/cards.en.html)
> Synthetic residency architecture and offline contract checks; no customer data, cloud calls, settings/SCP changes or compliance approval. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Storage, inference, retained history and downstream consumption are separate boundaries**: a lakehouse location does not locate every prompt/result.
- **Choose A for qualified home/approved-geography routes**, or B for bounded cross-region routing only when every candidate, processor and retention scope is approved. Ineligible routes cannot win on price.
- **Defaults, Geos and regions differ**: Snowflake organization history, Databricks workspace/profile defaults and AWS geographic profiles need actual qualification. [P3–P7]
- **Fabric provider and consumer scopes differ**: Azure OpenAI, OpenAI-operated subprocessors, processing/history settings and non-Fabric consumers require distinct review. [P1][P2]
- **No-persistence is not universal**: Snowflake describes transient inference payloads; Bedrock model-specific retention, Fabric history and consumer storage differ. [P1][P5][P6][P8]
- **The worksheet checks supplied declarations, not cloud routing or law**: four synthetic cases return within/outside/review/outside, with no vendor-region mapping or automatic authorization.

## 🎯 Customer and architect Q&A

### Q1: Why can summaries cross a boundary while original lakehouse data stays put?

Agents may send permitted query results, schema, document fragments and conversation as inference payloads. Originals need not move for their content to be transmitted. Inventory retrieval, inference, history/diagnostics/applicable abuse retention and consumers separately, with regions/processors/retention/purpose/identity. Read permission does not approve any model destination; approved geography does not grant data rights. No customer or actual retail records are used.

### Q2: Is an EU Fabric capacity plus one disabled switch enough?

No single label covers all AI experiences. Current settings distinguish Microsoft-operated Azure OpenAI, OpenAI-operated subprocessors, cross-boundary processing and storage for selected conversational experiences. [P1][P2] Provider commitments and exclusions are offering-specific. Foundry/Copilot Studio/M365/MCP consumers have their own processing/storage contracts, even if another Microsoft service. Review actual tenant/capacity settings and function scope; no settings or conversations were accessed.

### Q3: How do workspace region, Databricks Geo and GPU endpoints differ?

Regional compute and Designated Services have different contracts. AWS Geo groups need not be single countries, and Azure-specific Geographies cannot inherit AWS mappings. [P3][P11] Cross-Geo defaults also depend on location/compliance profiles. Current service footnotes include country-specific behavior, possible same-Geo cross-region Custom Model Serving GPU execution under capacity shortage and separately placed Unity Search copies. [P4] Do not generalize a regional warehouse or custom-model label into strict regional isolation for all AI.

### Q4: Are Snowflake and AWS cross-region controls the same switch?

Snowflake uses account-level home/cloud/geography/global bounds with defaults depending on account/organization history, not per-user/session overrides. Its transient payload description does not govern application history. [P5] Bedrock profiles define model/source/candidate destinations and IAM/SCP requirements; profiles are not Provisioned Throughput. An inferenceRegion log locates a particular logged request, not every future candidate. [P6][P7] Qualify the entire allowed set first. If policy fails, use another qualified route or HOLD rather than weakening organization controls.

### Q5: Why distinguish BigQuery SQL remote models from Gemini assistants?

Job/remote-model location constraints and assistant/data-engineering feature jurisdictions are separate API contracts. Official indexed evidence describes AI.GENERATE_TEXT co-location constraints and feature/model/version-dependent Gemini processing. [P9][P10] Direct Google retrieval and customer endpoint/region/quota inspection were unavailable. Do not promote dataset/job location or a global hostname into proof of all inference/history boundaries; keep missing feature-specific evidence unknown.

### Q6: What do four offline cases establish?

A synthetic policy permits processing zones a/b, storage only a, approved-platform and at most 24 hours. A with inference a/b and history a/24 is within_declared_contract. B with history b/72 is outside despite inference a. C with unknown destinations/retention and incomplete inventory needs_review. D with an unapproved processor is outside despite zone a. Labels are opaque, not vendor availability. The module checks supplied sets/hours and claimed completeness, not real routing/configuration, undiscovered copies, law or authorization. The worksheet and sealed summary.json expose inputs/results; editable budgets remain independent.

### Q7: How should TCO and PoC avoid rewarding wider unapproved routing?

Fix allowed regions/processors/retention, task/output quality, identity, capacity/failures and SLO. Synthetic A qualified home implementation = 2500 + 18N and B approved bounded routing = 5500 + 12N intersect at N=500 thousand matched requests/month. These are implementation assumptions, not vendor rates, routing fees or model performance. Ineligible geography is excluded before cost comparison. Include models/capacity, connections, history/logs, approved diagnostics, provider review, cross-service governance, rejection/retries and operations. Authorized synthetic/sandbox PoCs qualify full candidates, effective configuration/model revision, rejection, region logs and all retained/consumer copies. No cloud latency, throughput, availability or prices were measured.

## 🧭 Architecture, decision tree and sequence

Obtain minimal currently permitted context, then separately qualify all routing candidates, processors, history/log and consumer contracts. Unknown/outside states remain HOLD; no automatic geographic fallback or wider rights.

```mermaid
flowchart TD
 A[Multinational retail analytical agent] --> B[Approved regions processors retention purpose]
 B --> C[Inventory every retrieval/model/history/log/consumer candidate]
 C --> D{Evidence complete and all stages qualified?}
 D -->|Unknown| E[HOLD for configuration and service evidence]
 D -->|Outside| F[Qualified alternative or reduced scope; no policy widening]
 D -->|Within| G{Home route meets feature quality and capacity?}
 G -->|Yes| H[Qualified home/geography implementation]
 G -->|Approved bounded route needed| I[Routing only inside qualified bounds]
 H --> J[Authorized synthetic/sandbox acceptance]
 I --> J
 J --> K[Bounded failures retries and per-stage evidence]
```

```mermaid
flowchart LR
 U[Approved caller and purpose] --> Q[Row/column/document rights gate]
 Q --> D[Minimal permitted governed context]
 D --> P[Candidate regions processors and retention contract]
 P --> M[Qualified model processing]
 M --> R[Scoped response]
 M --> H[Approved history/log/abuse retention]
 R --> C[Separately approved consumer]
 C --> S[Consumer storage and access]
 E[Effective config model revision owner evidence] --> P
 E --> H
 E --> S
 X[Unknown or outside remains HOLD] -.-> P
```

```mermaid
sequenceDiagram
 participant O as Data owner
 participant A as Analytical agent
 participant G as Boundary gate
 participant M as Qualified model
 participant C as Consumer
 O->>G: Approved purpose regions processors retention
 A->>A: Minimal currently permitted context
 A->>G: Effective config and all declared candidates
 G-->>A: Qualified declared scope or HOLD
 A->>M: Only separately authorized qualified request
 M-->>A: Scoped result and available evidence
 A->>C: Only approved consumer contract
 Note over O,C: Illustrative only; no data, cloud calls or settings changes
```

![Retail agent residency: retrieval, inference, retention and consumers](enterprise-data-ai-20261223/enterprise-data-ai-residency-inference-routing/architecture.en.svg)

**Local storage is not local inference; Geo is not region; transient inference is not zero consumer retention; location approval is not identity or purpose authorization.**

## 📊 Platform and architecture decision matrix

| Platform | Good fit | Location responsibilities | Not implied | PoC/TCO focus |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | OneLake/Power BI retail agents | Provider/processing/history/consumer separately | Capacity region does not govern external consumers | Effective settings/model delivery/history/downstream |
| Databricks [P3][P4][P11] | UC/SQL/AI Functions/custom models | Workspace regions/Designated Geos/country footnotes | AWS mappings not Azure; custom GPU not universal single region | Service/model/defaults/index copies/capacity/ops |
| Snowflake [P5] | Cortex over governed business data | Account home/cloud/geography/global bounds | Defaults differ; transient not consumer storage | Effective parameter/models/downstream/review |
| GCP [P9][P10] | BigQuery remote models/Gemini features | Job/model location vs feature jurisdiction | Full text unverified; dataset not all inference | Actual API/endpoint/model/version/configuration |
| AWS Bedrock [P6–P8] | Lakehouse context and qualified profiles | Geographic/global candidates/IAM/SCP/retention | Source not processing region; no universal zero retention | Candidate list/logs/model-account retention/consumer |

Compare per-stage contracts and responsibilities, not blanket compliant/noncompliant labels or cost used to excuse policy gaps.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N thousand matched requests after identical region/processor/retention/quality/identity/SLO qualification. A home route, B approved bounded routing. Not vendor prices or observed routing overhead.

`A = 2500 + volume × 18; B = 5500 + volume × 12`

| Thousand matched-scope requests/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 3,400 | 6,100 |
| 500 | 11,500 | 11,500 |
| 2,000 | 38,500 | 29,500 |

Synthetic qualified implementation crossover: **500** thousand matched-scope requests/month. 500 thousand requests is only a budget intersection; ineligible routes are excluded before comparison, not assigned a latency/capacity advantage.

Offline labels/hours do not inspect cloud inventories. No customer data, routing/inference calls, settings/SCP changes, prices/P95 or compliance certification. Google evidence is official-indexed only.


## 🛠️ Presales and production checklist

- [ ] Approve purpose/data/regions/processors/retention separately
- [ ] Inventory retrieval/inference/history/log/consumer stages
- [ ] Read effective configuration, not defaults/storage region
- [ ] Qualify every candidate and model/version
- [ ] Keep Geo/country/region and AWS/Azure scope distinct
- [ ] HOLD unknowns without widening rights or fallback geography
- [ ] Separate synthetic checks from observed routing and approval
- [ ] Compare only equally qualified quality/protection/SLO paths

### Daily capability radar (verified vs unverified)

Current Fabric settings separate Azure OpenAI/OpenAI-operated delivery and external consumers. Databricks December 18 service footnotes qualify GPU serving/Unity Search beyond generic compute descriptions. [P1–P4] Snowflake offers cloud/geography/global controls with differing defaults; Bedrock geographic documentation includes model-specific destination retention. [P5–P8] These are current verified capabilities/boundaries, not claims all launched today.

### Sources / 来源

- **[P1] [Fabric Copilot and Agent tenant settings](https://learn.microsoft.com/en-us/fabric/admin/service-admin-portal-copilot)** — Current controls distinguish Azure OpenAI and OpenAI-operated subprocessors, cross-boundary processing and conversation storage. Non-Fabric consumers have separate terms/boundaries. Current documented history lifetime applies only to stated experiences; no tenant setting or customer data was accessed.; accessed 2026-12-23.
- **[P2] [OpenAI as a subprocessor in Fabric](https://learn.microsoft.com/en-us/fabric/fundamentals/copilot-openai-subprocessor)** — OpenAI-operated models are distinct from Microsoft-operated Azure OpenAI. Country/region commitments, government/sovereign availability and excluded attestations must be checked per actual offering. This is not a recommendation to enable the option or a general compliance judgment.; accessed 2026-12-23.
- **[P3] [Databricks Geos on AWS](https://docs.databricks.com/aws/en/resources/databricks-geos)** — Workspace regions and Designated-Service Geos differ. Cross-Geo defaults depend on location/compliance profile; do not assume opt-in everywhere. A Geo is not necessarily one country or one cloud region.; accessed 2026-12-23.
- **[P4] [Databricks Designated Services](https://docs.databricks.com/aws/en/resources/designated-services)** — Current service/model/country footnotes matter. Custom Model Serving GPU endpoints may run elsewhere in the same Geo under regional capacity shortage. Unity Search indexed-copy placement can differ from workspaces. No blanket same-region claim is made from the generic compute-plane description.; accessed 2026-12-23.
- **[P5] [Snowflake cross-region inference](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cross-region-inference)** — Routing choices include home-only, cloud/geography bounds and global. Effective defaults depend on account/organization history; account-level control is not a per-user/session override. The documented inference payload is transient, which is not a statement about every downstream consumer or log.; accessed 2026-12-23.
- **[P6] [Bedrock geographic cross-region inference](https://docs.aws.amazon.com/bedrock/latest/userguide/geographic-cross-region-inference.html)** — Profiles define source/candidate destination requirements and geography bounds. Source-region invocation does not imply source-only processing. Model-specific abuse-detection retention, where applicable, can be in the destination region. Existing SCP policy requirements need authorized review; no policies changed.; accessed 2026-12-23.
- **[P7] [Bedrock cross-region inference overview](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html)** — Geographic/global profiles differ; inference profiles currently do not support Provisioned Throughput. CloudTrail additionalEventData.inferenceRegion identifies actual processing for logged requests, not approval of all future candidate regions. No calls, prices or throughput were measured.; accessed 2026-12-23.
- **[P8] [Bedrock model-specific abuse detection](https://docs.aws.amazon.com/bedrock/latest/userguide/abuse-detection.html)** — Retention/review exceptions and eligible ZDR controls are model/account specific; do not repeat a blanket no-prompt-storage claim. This study makes no change to safety/retention controls and uses no model traffic.; accessed 2026-12-23.
- **[P9] [BigQuery AI.GENERATE_TEXT](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-ai-generate-text)** — Official indexed docs specify query/remote-model location constraints. Direct retrieval failed. Query location alone is not used as proof of all inference/history/consumer boundaries; no regional availability claim or cloud invocation.; accessed 2026-12-23.
- **[P10] [Where Gemini in BigQuery processes data](https://docs.cloud.google.com/bigquery/docs/gemini-locations)** — Official indexed docs describe feature-specific jurisdiction/global processing and dynamic endpoint routing by model/version. Direct full-page verification remains unavailable; keep assistant features distinct from SQL remote-model APIs and verify the actual feature's location contract before selection.; accessed 2026-12-23.
- **[P11] [Azure Databricks Geographies](https://learn.microsoft.com/en-us/azure/databricks/resources/databricks-geos)** — Azure-cloud scope is documented separately from AWS Databricks Geos. Do not copy the AWS country/Geo mapping to Azure without checking the Azure-specific service and geography documents.; accessed 2026-12-23.

> Residency architecture/offline synthetic checks; not cloud routing, customer policy or legal verification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
