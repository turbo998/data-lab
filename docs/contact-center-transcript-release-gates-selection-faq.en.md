# Contact-center analytics FAQ: successful redaction jobs do not authorize release; separate raw, reviewed and aggregate data

> [中文](contact-center-transcript-release-gates-selection-faq.md) · [H5](enterprise-data-ai-20261221/contact-center-transcript-release-gates/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/contact-center-transcript-release-gates/cards.en.html)
> Synthetic service-quality design/budgets; no actual recordings, PII detection or worker scoring, and no privacy certification. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric +Azure Language** fits Microsoft BI/post-call jobs with separately approved text, not inline voice interception or universal language support.[Q1][Q2]
- **Databricks** offers SQL text processing; default v1 and opt-in Beta v2 differ in types/errors. Query success doesn't mean every row succeeded.[Q3][Q7]
- **Snowflake** fits governed materialized Cortex text outputs, with English/country/length/error/span gates.[Q4]
- **BigQuery +SDP /AWS** require explicit detectors or Comprehend English/Spanish locate-versus-redact contracts, not automatic warehouse anonymization.[Q5][Q6]
- **Shared gate**: product/process aggregates, not worker profiling or discipline. Bind purpose/language/model/policy/chunk completeness/errors/review; no detections is not no sensitive data.

## 🎯 Customer and architect Q&A

### Q1: What business questions should the client answer?

Aggregate recurring product issues and service-process friction by product/region/time with authorized order context. Define purposes/source authorization/retention and minimize identifiable customer/worker data. No sensitive personal inferences, worker rankings, automatic discipline or real customer decisions; raw recordings aren't public learning material.

### Q2: Why separate raw, review and release zones?

Restricted bronze retains necessary source versions/audit. Jobs generate candidate text/entities/errors/model-policy versions; failures and unsupported inputs are quarantined. Reviewed silver minimizes fields, Gold exposes governed aggregates. Masking doesn't remove raw access; spans/job errors/SQL previews/debug logs must not enter broadly accessible zones.

### Q3: Does Chinese support make Conversation PII GA-ready?

No. Current conversation API/model are Preview; support differs by feature/version. New Preview lists Mandarin/Cantonese;2024-11-01 GA lists English/French/German/Spanish. Text PII's broader list doesn't transfer. Submit/poll/retrieve is asynchronous post-call processing, not blocking sensitive audio live.[Q1][Q2]

### Q4: How can ai_mask upgrades break consumers?

No explicit version means v1 STRING; opt-in v2 returns VARIANT with response/metadata.version/error_message. Failed rows can return null response while the query continues; null/empty input can return null response and error. Preserve input presence/version/error/status. Null isn't no PII, and failures must never fall back to raw text.[Q3][Q7]

### Q5: Do Snowflake/GCP/AWS cover all PII equally?

No. AI_REDACT works best English with US/some UK/CA categories, best-effort. SDP requires infoTypes/thresholds/custom patterns and doesn't guarantee detection/compliance. Comprehend supports English/Spanish; real-time location isn't synchronous redacted-document output. Test country formats/typos/mixed languages/multi-turn/length boundaries on authorized data.[Q4][Q5][Q6]

### Q6: How validate chunked conversations?

Keep conversation/turn/chunk IDs, coordinate systems/order/source/model/policy versions and expected counts. All required chunks must succeed under the approved contract before review. Never drop failed chunks and claim completeness. Test cross-chunk references/identifiers; offsets from old or already altered text aren't valid for new text/audio versions.

### Q7: How evaluate quality without invented accuracy?

This study tests generation/CSP/cost arithmetic/browser layouts, not detection models. A real PoC needs owner-approved synthetic/authorized labels by language/country/category, empty/errors/long/mixed/cross-chunk cases, denominators, reviewer outcomes and residual release risk. Entity confidence isn't whole-document leakage probability.

### Q8: How compare TCO across character/token meters?

Match turns/lengths/transcription/chunks/languages/retries/review/retention, not only conversation counts. Shared batch suits stable post-call; dedicated coordination suits multilingual/multichannel isolation. Include transcription/redaction/storage/SQL/models/quarantine/reruns/review. The500-thousand monthly conversation crossover is synthetic, not rates, real-time SLA or accuracy evidence.

## 🧭 Architecture, decision tree and sequence

Separate restricted raw from approved text. Async jobs return explicit per-chunk errors; completeness and review precede Gold process metrics and authorized questions.

```mermaid
flowchart TD
 A[Product/service-process analytics] --> B[Purpose/language/country/retention]
 B --> C{Data and processing estate?}
 C -->|Fabric| F[Azure Language async/Preview gate]
 C -->|Databricks| D[ai_mask versions/row errors]
 C -->|Snowflake| S[AI_REDACT categories/length/errors]
 C -->|BigQuery| G[SDP infoTypes/thresholds/custom]
 C -->|AWS| W[Comprehend EN-ES/async redact]
 F --> V[All chunks/status/review/release scope]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Approved Gold/authorized BI]
```

```mermaid
flowchart LR
 E[Authorized transcripts] --> B[Restricted bronze/raw versions]
 B --> P[PII job/model/policy/language]
 P --> C[Candidate text/chunk status]
 C --> Q[Quarantine errors/unsupported]
 C --> H[Authorized completeness/quality review]
 H --> S[Approved minimal silver]
 S --> G[Gold product/process aggregates]
 G --> A[Authorized read-only BI]
 L[Audit/retention/withdrawal versions] --> B
 L --> S
 L --> A
```

```mermaid
sequenceDiagram
 participant E as Restricted source
 participant P as PII job
 participant V as Release gate
 participant H as Reviewer
 participant G as Gold
 E->>P: Authorized version/turns/language/policy
 P-->>V: Per-chunk response/error/model
 V->>V: Input/completeness/unsupported/error checks
 V-->>H: Candidate text and quarantine states
 H-->>V: Approve scope or reject
 V->>G: Approved versions/minimal fields only
 Note over E,G: No raw fallback or automatic worker scoring
```

![Service analytics separates raw text, processing, review and release](enterprise-data-ai-20261221/contact-center-transcript-release-gates/architecture.en.svg)

**Job success, zero findings and masked text prove neither anonymity nor release authority; errors/missing chunks/version mismatches remain explicit.**

## 📊 Platform and architecture decision matrix

| Platform/service | Buyer | Language/status limits | Engineering responsibility | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric +Language [Q1][Q2] | Microsoft BI/post-call | Conversation Preview/GA languages differ | Raw isolation/job states/review/Gold | Transcribe/Language/capacity/review |
| Databricks [Q3][Q7] | SQL batch text engineering | v1 STRING/Preview; v2 VARIANT/Beta | Versions/row errors/regions/access | Compute/models/chunks/reruns/review |
| Snowflake [Q4] | Warehouse Cortex text | English/country/length/best-effort | Errors/spans/raw isolation/review | Warehouse/tokens/storage/review |
| BigQuery +SDP [Q5] | GCP configured detection | infoTypes/thresholds aren't guarantees | Templates/data location/Gold gates | Inspect/transform/query/review |
| AWS +Comprehend [Q6] | English/Spanish post-call | Real-time locate vs async redact | Jobs/offsets/chunks/source rights | Transcribe/PII/S3/SQL/review |

Match languages/country categories/length/purpose/model-policy versions, not support lists as accuracy/anonymity evidence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared post-call batch versus B dedicated multilingual release coordination; thousand conversations/month with fixed length/chunk/review assumptions. Not rates or detection results.

`A = 1800 + volume × 12; B = 4800 + volume × 6`

| Thousand conversations/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,000 | 5,400 |
| 500 | 7,800 | 7,800 |
| 2,000 | 25,800 | 16,800 |

Synthetic release-path crossover: **500** thousand conversations/month. Includes quarantine/retries/review/retention, not live voice SLA or PII quality.

PoC targets, not model results: same language/country/policy/model, empty/missing/errors/long/mixed/cross-chunk cases, withdrawals/access/completeness/review.


## 🛠️ Presales and production checklist

- [ ] Define purpose/authorization/retention/owners
- [ ] Separate raw/candidate/approved/Gold rights
- [ ] Verify feature/API/model language maturity
- [ ] Keep response/error/input presence/versions
- [ ] Reconcile conversation/turn/chunk counts/order
- [ ] Quarantine failures; no raw fallback or null-as-clean
- [ ] Review categories/thresholds/residual detection risk
- [ ] Propagate withdrawal/deletion/exports; no worker scoring

### Daily capability radar (verified vs unverified)

Verified this shift: Dec15 ai_mask v2 Beta opt-in/VARIANT/error contract while v1 remains default; Dec16 Azure docs separate conversation Preview and feature-specific language scope. Snowflake English/US-someUKCA and Comprehend EN/ES differ. No same-day launch or measured detection-quality claims.[Q1][Q2][Q3][Q4][Q6][Q7]

### Sources / 来源

- **[Q1] [Azure conversation PII overview](https://learn.microsoft.com/en-us/azure/ai-services/language-service/personally-identifiable-information/conversation-pii-overview)** — Async conversation jobs; API2026-11-15-preview/model2026-04-15-preview terms. Not an inline voice interception service.; accessed 2026-12-22.
- **[Q2] [Azure PII language/version support](https://learn.microsoft.com/en-us/azure/ai-services/language-service/personally-identifiable-information/language-support)** — Text/conversation/document support differ. New conversation Preview includes Mandarin/Cantonese;2024-11-01 GA lists English/French/German/Spanish.; accessed 2026-12-22.
- **[Q3] [Databricks ai_mask](https://learn.microsoft.com/en-us/azure/databricks/sql/language-manual/functions/ai_mask)** — v1 default STRING/Public Preview; opt-in v2 VARIANT/Beta returns response/version/error_message. Null/empty inputs and failed rows aren't clean text.; accessed 2026-12-22.
- **[Q4] [Snowflake AI_REDACT](https://docs.snowflake.com/en/sql-reference/functions/ai_redact)** — Best-effort; works best English, US/some UK/CA PII. Detect spans contain raw text. Limits and per-row error handling need explicit review.; accessed 2026-12-22.
- **[Q5] [Google Sensitive Data Protection concepts](https://docs.cloud.google.com/sensitive-data-protection/docs/concepts-de-identification)** — Explicit infoTypes/custom detectors/thresholds; detectors not perfectly accurate or regulatory guarantee. Inspection quotes can contain sensitive text.; accessed 2026-12-22.
- **[Q6] [Amazon Comprehend PII](https://docs.aws.amazon.com/comprehend/latest/dg/how-pii.html)** — English/Spanish; real-time locate versus asynchronous redaction. Source offsets/entity confidence don't prove every sensitive value was detected.; accessed 2026-12-22.
- **[Q7] [Databricks December release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec15 ai_mask v2 Beta opt-in, v1 remains default. Regional/processing/compliance gates remain product specific, not tenant-enabled evidence.; accessed 2026-12-22.

> Enterprise product/process analytics design; no actual transcripts/PII, sensitive worker inferences/discipline or compliance/anonymity certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
