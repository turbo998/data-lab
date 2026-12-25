# Retail member analytics selection FAQ: govern net sales and store access before choosing Fabric, Genie or Cortex

> [中文](retail-member-analytics-governed-questions-selection-faq.md) · [H5](enterprise-data-ai-20261225/retail-member-analytics-governed-questions/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/retail-member-analytics-governed-questions/cards.en.html)
> Enterprise retail reference design; public native contracts and explicitly synthetic engineering budgets, not vendor rankings, customer outcomes or production authorization. Verified: 2026-12-25. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **With mature Power BI/OneLake assets, evaluate native Fabric first**: reuse governed semantic models; add ontology only for material entity/relationship needs. Data Agent GA is not GA for every IQ capability. [R1–R3]
- **With Unity Catalog and data/recommendation engineering, evaluate Genie first**: preserve lakehouse and metric assets; distinguish structured Chat from configured Agent-mode file/tool access. [R4]
- **With Snowflake-resident metrics, evaluate Cortex Analyst first**: use semantic views and the current execution role; structured text-to-SQL is not universal document RAG. [R5]
- **For Google/AWS-first estates, validate the native closed loop first**: BigQuery context/verified queries or an explicitly composed AWS lakehouse/Quick BI design. A composition is not one Fabric-equivalent SKU. [R6–R8]
- **Separate online recommendation from analytical questions**: consented features and application serving have their own latency and command boundaries. A conversational agent does not authorize CRM merges, marketing activation or transactions.

## 🎯 Customer and architect Q&A

### Q1: Why not choose one strongest data agent for Customer 360 and real-time recommendations?

These are three deliverables: identity/consent management, governed analytical questions, and online recommendation serving. Define member keys, anonymous-event mapping, order grain, returns/tax treatment and visible stores first. Questions read gold metrics; recommendations consume approved features through an independent business application. Analytical profiles are not CRM-merge, marketing or order-write commands.

### Q2: What is a minimal Fabric architecture, and is ontology mandatory?

POS/ecommerce/CRM enter bronze; silver handles order deduplication, returns and approved member mapping; gold provides explicit net sales, repeat purchases and channel dimensions. A Power BI semantic model owns measures/security and Data Agent provides read-only questions. [R1] Use ontology for actual relationship semantics, not ordinary sales totals; ontology remains preview. [R2] Test store, regional and group users separately. Sharing an agent does not grant source access.

### Q3: Why are polished example questions insufficient for production acceptance?

Test net versus gross sales, cross-period returns, cross-channel members, same-name stores, forbidden regions, empty results, language and period follow-ups. Fabric's current concepts page states no non-English support; an English/Chinese guide is not Chinese product certification. [R1] The dedicated page separates advanced DAX GA from source configuration/query templates preview. Importing Prep for AI switches active configuration and does not import verified answers. [R3] Matching, free-form interpretation, access and freshness are separate tests.

### Q4: How should Genie, Cortex, BigQuery and AWS be compared without a marketing scorecard?

Use the same gold metrics and business questions, then inspect native sources, effective identity, query/metric evidence, deployment region and operational responsibility. Genie Agents is the current name; Chat and Agent-mode document/tool paths differ. [R4] Cortex Analyst recommends semantic views and generates structured SQL; roles and inference region need separate review. [R5] BigQuery context, instructions and verified queries require validation. [R6] AWS lakehouse permissions and Quick dataset RLS are different boundaries; dataset owners and readers may see different rows. [R7][R8]

### Q5: When is custom Text-to-SQL plus document RAG justified?

Consider it when an approved application must span clouds, enforce a custom result/approval contract, or combine metrics and product documents in one experience. Retain native adapters: structured questions use reviewed read-only metrics; documents use a separate permission-filtered retrieval path. Cite each source/version/freshness independently rather than putting entire tables and documents in one prompt. Fabric Data Agent does not directly support PDF/DOCX/TXT. [R1] Custom orchestration adds identity, evaluation, query-limit and audit ownership.

### Q6: What is the TCO crossover or user-count threshold for migration?

There is no universal user threshold. Measure daily/peak questions, scanned bytes, cache, concurrency, capacity duty cycle, BI authors/readers, inference and support. Use same-currency horizon quotations. Fabric dollar fields were unavailable in this fetch; leave them unknown. BigQuery bytes/slots and AWS users/sessions/questions are not interchangeable units. [R10–R12] Synthetic A=1800+90N and B=5200+30N illustrate native-versus-shared orchestration maintenance only, not five-platform quotes. Failed access, language, accuracy, residency or recommendation SLA gates override a cheap estimate.

## 🧭 Architecture, decision tree and sequence

Bronze/silver/gold processing feeds one governed metric definition and read-only analytical question path; online recommendations use separate consented features and application serving. Identity, native policies, metric versions, evaluation, audit and budgets form an independent control plane.

```mermaid
flowchart TD
 A[Retail members and analytical questions] --> B{Where are core data and BI assets?}
 B -->|Power BI and OneLake| F[Fabric semantic model and Data Agent]
 B -->|Unity Catalog| D[Genie on existing lakehouse]
 B -->|Snowflake| S[Cortex Analyst and semantic views]
 B -->|Google or AWS| C[Native lakehouse and questions/BI]
 F --> P{Material relationship requirement?}
 P -->|Yes| O[Review ontology preview separately]
 P -->|No| V[Same-metric access language PoC]
 D --> V
 S --> V
 C --> V
 O --> V
 V --> X{Cross-cloud or document requirements?}
 X -->|Yes| H[Native adapters and independent RAG]
 X -->|No| N[Keep native path]
 H --> R[Separate recommendation and commands]
 N --> R
```

```mermaid
flowchart LR
 T[POS Ecommerce CRM] --> B[Bronze raw events]
 B --> S[Silver orders returns member mapping]
 S --> G[Gold governed metrics]
 G --> M[Native semantic or metric layer]
 M --> A[Read-only Data Agent]
 A --> E[Answer with scope source freshness]
 S --> F[Approved features]
 F --> O[Separate recommendation serving]
 I[Identity native policies and consent] -.-> M
 I -.-> O
 V[Metric versions evaluation budgets audit] -.-> A
```

```mermaid
sequenceDiagram
 participant U as Store manager
 participant A as Authenticated application
 participant M as Native metric/query service
 participant P as Native policy
 U->>A: Ask member net sales for approved stores
 A->>A: Resolve identity metric period and language
 A->>M: Read-only scoped question
 M->>P: Evaluate effective source access
 P-->>M: Allowed source scope
 M-->>A: Answer/query evidence and data version
 A-->>U: Scope freshness limitations or clarification
 Note over A,M: No CRM merge marketing activation or recommendation writeback
```

![Retail: five lakehouse-to-question paths](enterprise-data-ai-20261225/retail-member-analytics-governed-questions/architecture.en.svg)

**Identity/purpose, metric grain/version, freshness, question language and online serving SLA need independent acceptance. Semantics, access and command authority are different contracts.**

## 📊 Platform and architecture decision matrix

| Platform | Customer/business fit | Data and AI path | Access/maturity | Latency/concurrency acceptance | TCO and migration |
| --- | --- | --- | --- | --- | --- |
| Microsoft Fabric [R1–R3] | Power BI/OneLake-first store analytics | Semantic model/read-only Agent; ontology separately | Agent GA; ontology/templates preview; effective source user | Measure full P95, peak questions and freshness; none here | Capacity/storage/BI/AI/support; native integration is not free |
| Databricks [R4][R9] | Unity Catalog and recommendation engineers | Lakehouse/Genie; separate Chat and Agent mode | Native access; qualify cloud and release stage | Measure SQL and full-agent paths separately | SQL/engineering/AI/BI integration/support; preserve existing assets |
| Snowflake [R5] | Snowflake customer/sales metrics | Semantic views/Cortex Analyst | Current role/inference region; generation vs execution | Measure queue/query/follow-up/result scope | Warehouse/AI/storage/app support; migrate metrics and roles |
| Google BigQuery [R6][R11] | Google-first marketing/data estate | BigQuery/agent context/verified queries | Source/application identity; validate generated output | Measure scanned bytes/slot queues/cache/full P95 | Bytes or slots/storage/AI/BI/support; not equivalent CUs |
| AWS Lakehouse [R7][R8][R12] | S3/Redshift/AWS engineering | Iceberg/catalog + Quick BI composition | Lakehouse policy and dataset RLS differ; owner is not reader | Measure BI cache/refresh/query/full questions | Components/users/sessions/questions/SPICE/support; not one SKU |

A customer-asset and engineering-responsibility matrix, not a normalized score leaderboard. No five-platform performance measured. Reconfirm region, version, maturity and contract rates in the customer PoC.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N governed metrics/question templates. A native-entry maintenance=1800+90N; B shared custom orchestration=5200+30N. These are assumed engineering support budgets, not complete cloud bills or measured marginal efficiency.

`A = 1800 + volume × 90; B = 5200 + volume × 30`

| Governed metric/question templates N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,700 | 5,500 |
| 40 | 5,400 | 6,400 |
| 100 | 10,800 | 8,200 |

Synthetic engineering-budget crossover: **56.67** governed metric/question templates. About 56.67 is only the arithmetic crossover of these linear assumptions, not a user migration threshold, capacity limit or measured performance inflection.

No Data Agent, LLM, cloud database or recommendation service ran. Budget arithmetic/source checks do not demonstrate model accuracy, native access enforcement or production readiness.


## 🛠️ Presales and production checklist

- [ ] Define member keys, order grain, net sales, returns and calendars
- [ ] Separate identity management, analytical questions and online serving
- [ ] Test effective store/regional/group users and denied rows/columns
- [ ] Qualify GA/preview per Agent, semantic configuration and ontology
- [ ] Test English and Chinese separately; do not assume Chinese support
- [ ] Verify Prep for AI import and verified-answer migration
- [ ] Test free-form questions, follow-ups and empty results on identical metrics
- [ ] Show metric period, source revision and freshness with answers
- [ ] Measure recommendation and full-question P95/concurrency independently
- [ ] Complete seven quotation categories, migration and overlap before selection

### Daily capability radar (verified vs unverified)

No verified December 25 release found in this check. Recent dated evidence: Unity Ontology rename/MCP on December 17, and Genie live artifacts/dashboards Beta on December 18, with staged rollout. [R9] Fabric's current dedicated guide distinguishes DAX GA and templates preview and notes the Q&A-retirement configuration transition. Track the replacement setting rather than assuming deployment. [R3] Recent changes/current contracts are not fabricated same-day breakthroughs.

### Sources / 来源

- **[R1] [Fabric data agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Full official page fetched this shift: Data Agent GA; read-only, current-user source access, English-language limitation and no direct unstructured-file support. Does not prove a customer deployment or answer accuracy.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R2] [What is Fabric IQ?](https://learn.microsoft.com/en-us/fabric/iq/overview)** — Official page fetched: OneLake, Power BI semantic models and ontology (preview) are distinct layers; an ontology is not mandatory for every KPI question.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R3] [Configure semantic model sources in Fabric data agent](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Official page fetched: advanced DAX generation GA; source configuration and authored query-template path preview; import switches active configuration and does not import verified answers. Instructions/schema selection are not security controls.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R4] [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Official page fetched: formerly Genie Spaces; curated Unity Catalog sources, read-only generated SQL and distinct Chat/Agent modes. Agent mode can use configured volumes/connectors; no accuracy or latency measured here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R5] [Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Official page fetched: structured-data text-to-SQL, semantic views recommended for new implementations, role-based access and separate regional inference constraints.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R6] [BigQuery conversational analytics overview](https://cloud.google.com/bigquery/docs/conversational-analytics)** — Official page fetched: source context, instructions and verified queries; generated SQL/GQL and answers require validation. An agent definition does not replace source permissions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R7] [The lakehouse architecture of Amazon SageMaker](https://docs.aws.amazon.com/sagemaker-unified-studio/latest/userguide/lakehouse.html)** — Official page fetched: S3/Redshift, Iceberg and a shared metadata catalog form a composed architecture, not a single Fabric-equivalent SKU.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R8] [AWS Quick row-level security](https://docs.aws.amazon.com/quicksight/latest/user/restrict-access-to-a-data-set-using-row-level-security.html)** — Official page fetched: Enterprise RLS; dataset owners can see all rows; reader rules and NULL/blank behavior must be checked. This is a BI dataset boundary, not universal Lake Formation permission propagation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R9] [December 2026 Azure Databricks release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Official dated page fetched: Unity Ontology rename/MCP on December 17; live Genie artifacts and dashboards Beta on December 18; staged rollout. These are recent documented changes, not a verified December 25 launch.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R10] [Microsoft Fabric pricing](https://azure.microsoft.com/en-us/pricing/details/microsoft-fabric/)** — Official page fetched: capacity and on-demand paths, storage and BI-license categories. Dynamic regional dollar fields were not returned, so no Fabric dollar quote is asserted.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R11] [BigQuery pricing](https://cloud.google.com/bigquery/pricing)** — Official page fetched: query-bytes vs slot-hour compute, storage and other meters. Different units are not equivalent compute; no platform-wide TCO inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R12] [AWS Quick Sight pricing](https://aws.amazon.com/quick/quicksight/pricing/)** — Official page fetched: per-user/session/question/SPICE and infrastructure-fee categories; promotional/region scope matters. No account-specific quote or total cost inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For Cloud & AI Solution Architects and data/application/identity owners. Public facts and synthetic budgets remain separate; no marketing or transaction approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
