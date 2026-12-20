# Payment-fraud architecture FAQ: separate online risk from analytics; missing features and timeouts are not safe defaults

> [中文](payment-fraud-online-decision-selection-faq.md) · [H5](enterprise-data-ai-20261220/payment-fraud-online-decision/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/payment-fraud-online-decision/cards.en.html)
> Synthetic banking risk architecture/budget; no real transactions, trained fraud model or payment/decline execution. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Microsoft**: Azure ML/controlled online features score synchronously; Fabric/Eventhouse/Data Agent supports asynchronous investigation, not transaction authorization.[F1][F2][F3]
- **Databricks**: Online FS plus model/feature serving fits ML teams; automatic lookup, external endpoints and direct Lakebase differ.[F4][F5][F6]
- **Snowflake**: evaluate Postgres online features with a controlled model/policy service; warehouse refresh is not its entire real-time capability, and regional support differs.[F7]
- **GCP / AWS**: BigQuery/history with online serving or SageMaker online/offline stores/endpoints. Latest online values do not prove point-in-time training correctness.[F8][F9][F10]
- **Common gate**: approved auditable business policy and original transactions control payments. Timeouts/missing/stale/version-conflicting evidence has explicit fallback, not generative confidence approval.

## 🎯 Customer and architect Q&A

### Q1: Why two paths?

The synchronous path retrieves approved features, scores and applies policy within a deadline. The asynchronous path builds history, lawful labels and investigations. Lakehouse BI/Q&A cannot replace online SLA or payment transactions; queued events do not mean risk was processed.

### Q2: Can missing features/timeouts default to low risk?

Not implicitly. Define unknown/stale/timeout/version states and the bank's approved review/backup/handling policy. This study does not choose approval/decline policy. Record fallback reason/watermark instead of zero risk or silently cached scores.

### Q3: Are latest online and training features the same?

Online stores often serve latest entity values; training requires then-known/available features. Late events/backfill/dimension revisions can leak future information. Align definitions/event/availability times/model signatures; historical missing values remain unknown.[F6][F8][F9]

### Q4: How choose Databricks serving paths?

Automatic lookup fits logged models in Model Serving; external models/rules can use Feature Serving; direct Lakebase supports database reads with different feature/sync limitations. They are not interchangeable. Lakebase CU and Fabric CU are not equivalent units.[F4][F5]

### Q5: Is Snowflake only periodic warehouse refresh?

No. Postgres-backed online serving is distinct. Offline refresh and online target lag are independent; stream/real-time views differ. Check AWS/Azure availability and GCP/public-sector/China exclusions. Vendor typical P50 is not a customer payment P95/SLA.[F7]

### Q6: How avoid event side effects?

Version transaction keys/source positions/model/policy. Cosmos ordering is per partition key, its processor at-least-once, and latest mode omits intermediate/deleted records. Define investigation replay/deduplication independently from transaction idempotency.[F2]

### Q7: How compare quality?

Use lawful labels with independent time/entity splits. Evaluate false/missed alerts, review workload, business losses/calibration, then feature freshness/P95/P99/timeouts. AUC, accuracy, vector similarity or agent confidence is not payment authority. Publish no real customer transactions.

### Q8: What audit/rollback is needed?

Retain purpose, feature/model/policy versions, watermark, deadline and fallback. Shadow/canary against approved baselines and preserve policy on rollback. Authorized people handle high-impact disputes/review; privacy/compliance reviews automated decisions.

### Q9: What is the cost denominator?

Match eligible scores, updates, peaks, availability, network and review policy. The example's thousand scores/month is synthetic, not a vendor meter; include features/models/sync/investigation/business service/review.

## 🧭 Architecture, decision tree and sequence

Online risk is separate from the analytical lakehouse. Async events build history/features/investigations. Control-plane responsibilities include purpose, identity, versions and explicit degradation.

```mermaid
flowchart TD
 A[Payment fraud] --> B{Online risk or investigation?}
 B -->|Investigation| L[Fabric/Genie/Cortex/BigQuery/BI]
 B -->|Online scoring| P{Existing ML/feature platform?}
 P -->|Microsoft| M[Azure ML + online features]
 P -->|Databricks| D[Online FS + serving]
 P -->|Snowflake| S[Postgres online FS + controlled model]
 P -->|GCP / AWS| G[Online FS + endpoint]
 M --> T[Test deadline freshness versions fallback]
 D --> T
 S --> T
 G --> T
 T --> H[Approved policy/original transaction]
```

```mermaid
flowchart LR
 P[Payment OLTP request] --> F[Online features]
 F --> M[Model scoring]
 M --> R[Approved policy/fallback]
 R --> T[Original idempotent transaction]
 T --> E[Async events]
 E --> H[Lakehouse history/lawful labels]
 H --> X[PIT features/model training]
 X --> F
 H --> A[Investigation BI/Data Agent]
 C[Identity purpose feature/model/policy versions] --> F
 C --> M
 C --> R
```

```mermaid
sequenceDiagram
 participant P as Payment service
 participant F as Online features
 participant M as Versioned model
 participant R as Approved policy
 participant A as Async investigation
 P->>F: Context version deadline
 F-->>P: Features watermark or explicit unknown
 P->>M: Lawful features and signature
 M-->>R: Score/unknown/timeout and evidence
 R-->>P: Approved outcome or fallback
 P-->>A: Idempotent events and decision versions
 Note over P,R: Generative Q&A does not execute payments; missing/timeout is not low risk
```

![Payment risk separates synchronous policy from asynchronous investigation/learning](enterprise-data-ai-20261220/payment-fraud-online-decision/architecture.en.svg)

**Scores are not payment authority; unknown/timeouts are not zero risk. Approved policy controls real transactions.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Online/analytics roles | Quality/freshness/access acceptance | Build/operate cost | TCO/migration |
| --- | --- | --- | --- | --- |
| Microsoft [F1][F2][F3] | Azure ML/features online; Fabric investigation | Versions/deadlines/fallback; Data Agent not authorization endpoint | Online and lakehouse operations | Compute/network/features/analytics/review; no measurements here |
| Databricks [F4][F5][F6] | Online FS + automatic/external/direct paths | Support/sync/PIT/signatures per path | ML reuse; HA/features/deployment on-call | Lakebase CU/serving/pipelines, not Fabric CU |
| Snowflake [F7] | Postgres online features + model/policy | Regions and offline/online/stream timing separately | Warehouse training plus online lifecycle | Store/sync/model/warehouse/network/review |
| GCP [F8] | BigQuery offline + Agent Platform online FS | Latest/history/PIT/deadline/identity | BQ/online/model/business resources | Queries/online nodes/models/network/review |
| AWS [F9][F10] | SageMaker online/offline FS + endpoints | Latest/history/update watermark/fallback | Managed features/models, owned policy | Store reads/writes/storage/endpoints/analytics/review |

Compare one scoring contract, not conversational analytics/warehouse refresh/feature serving as one latency layer. Vendor typical latency is not independent measurement.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A/B paths with thousand eligible scores/month. Not quotes; feature updates/sync/peaks/models/investigation/network/availability/review are not fully included.

`A = 1200 + volume × 4; B = 3600 + volume × 1`

| Thousand eligible scores/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 200 | 2,000 | 3,800 |
| 800 | 4,400 | 4,400 |
| 3,200 | 14,000 | 6,800 |

Synthetic path crossover: **800** thousand scoring requests/month. Budget only. Calibration/deadline/fallback/regulatory requirements remain independent gates.

PoC targets, not measurements: lawful temporal splits/feature availability, missing/stale/timeout/duplicates/version mismatch/rollback. Measure full P95/P99, review burden and request cost.


## 🛠️ Presales and production checklist

- [ ] Separate online risk and analytics; no generative payment authorization
- [ ] Define unknown/stale/timeout/version states and approved fallback
- [ ] Align PIT training and online definitions/signatures/watermarks
- [ ] Verify serving paths/regions/HA
- [ ] Separate replay/deduplication and transaction idempotency
- [ ] Privacy/business owners approve labels/purpose/high-impact policy
- [ ] Audit shadow/canary/rollback versions
- [ ] Include features/models/sync/investigation/network/review in TCO

### Daily capability radar (verified vs unverified)

Verified current capabilities: Dec 8 Databricks Online FS documents Lakebase Autoscaling/HA/CMK and distinct serving paths; Snowflake Postgres online FS has AWS/Azure and GCP/sovereign boundaries; GCP uses BigQuery offline data and AWS separates latest from history.[F4][F5][F7][F8][F9] No same-day launch, comparable P95 or model-effect claim is made.

### Sources / 来源

- **[F1] [Azure ML managed online endpoints](https://learn.microsoft.com/en-us/azure/machine-learning/concept-endpoints-online?view=azureml-api-2)** — Synchronous inference, authentication, deployments/rollouts, monitoring and compute/network cost; no measured payment SLA.; accessed 2026-12-21.
- **[F2] [Cosmos DB change feed](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed)** — Asynchronous incremental consumers; ordering per partition key, not global; latest-version versus all-versions/deletes modes; processor at-least-once.; accessed 2026-12-21.
- **[F3] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Governed read-only conversational analytics, not a deterministic online payment authorization service.; accessed 2026-12-21.
- **[F4] [Databricks Online Feature Stores](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-feature-store)** — Dec 8 docs; Lakebase Autoscaling-backed online feature serving; requirements, CMK/replica/HA conditions; Lakebase CU is not Fabric CU.; accessed 2026-12-21.
- **[F5] [Databricks online feature workflows](https://docs.databricks.com/aws/en/machine-learning/feature-store/online-workflows)** — Model automatic lookup, external Feature Serving and direct Lakebase access are distinct paths; synchronization and runtime support differ.; accessed 2026-12-21.
- **[F6] [Databricks point-in-time joins](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — Training uses then-known feature values; missing historical values stay null, not future-filled.; accessed 2026-12-21.
- **[F7] [Snowflake online feature serving](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — Postgres-backed online features; offline refresh and online target lag separate; AWS/Azure available, GCP/public-sector/China restrictions; vendor latency claims not reproduced.; accessed 2026-12-21.
- **[F8] [BigQuery-backed Google Feature Store](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/featurestore/latest/overview)** — BigQuery offline data with separate online-serving resources/feature views; latest features do not by themselves prove temporal correctness or full latency.; accessed 2026-12-21.
- **[F9] [SageMaker Feature Store](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store.html)** — Online latest records, offline historical records, streaming/batch ingestion; names/metadata must exclude PII; not identical temporal behavior.; accessed 2026-12-21.
- **[F10] [SageMaker real-time inference](https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints.html)** — Managed model endpoints with monitoring/autoscaling; no measured business-quality or payment deadline guarantee.; accessed 2026-12-21.

> Banking risk architecture only; no real transaction/model/payment testing and no customer risk-policy/legal determination. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
