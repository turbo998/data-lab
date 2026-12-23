# Enterprise Data+AI architecture selection · 2026-12-23

> Public official sources plus explicitly synthetic costs. No cloud performance tests. Each guide answers one enterprise architecture decision.

[中文](README.md) · [H5](index.en.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [Enterprise data-agent follow-up FAQ: conversation continuity is not access to earlier SQL results or a locked business scope](../enterprise-data-agent-followup-selection-faq.en.md) | Conversation ID, saved agent, framework state, historical text or an old result alone certifies neither current rights, scope, freshness nor result references. |
| [Multinational retail agents FAQ: why do inference, history and consumers need separate residency contracts from the lakehouse?](../enterprise-data-ai-residency-inference-routing-selection-faq.en.md) | Local storage is not local inference; Geo is not region; transient inference is not zero consumer retention; location approval is not identity or purpose authorization. |
| [Enterprise multitenant AI batch FAQ: why do accepted large batches still need admission, tenant queues and per-request reconciliation?](../enterprise-multitenant-ai-batch-admission-budget-selection-faq.en.md) | Async submission is not capacity; concurrency is not rights/fairness; COMPLETED is not all success; schema is not truth; output caps are not full invoice limits. |
| [Enterprise RAG migration FAQ: why are equal vector dimensions insufficient to switch only the query embedding endpoint?](../enterprise-rag-embedding-space-migration-selection-faq.en.md) | Equal dimensions are not compatibility; endpoint changes do not re-embed history; ready is not complete/fresh/authorized; online old paths are not perpetual rollback; lower monthly cost is not payback. |
| [Enterprise Data+AI writeback FAQ: why does analytical SQL with ACID not automatically own business commands?](../enterprise-transactional-writeback-authority-selection-faq.en.md) | ACID, fast SELECT, near-real-time, sync success or session ID alone grants no business write authority. Replica freshness and command outcomes differ. |
| [Financial Data+AI input FAQ: the same 1,234 can mean 1234 or 1.234](../finance-number-presentation-selection-faq.en.md) | Retrieved text, native parse success or normalized syntax alone certifies neither currency/context/target fit nor financial truth, and grants no posting authority. |
| [Financial-research history FAQ: why cannot time travel alone distinguish original and restated quarterly disclosures?](../financial-research-reporting-release-history-selection-faq.en.md) | Period, filing time, organizational release and table commit differ. Time travel is not archival/approval; matching timestamps do not prove complete branches or revive access. |
| [Manufacturing analytics FAQ:100 to105 gives a difference of 5;105 to2 does not automatically mean two produced units](../manufacturing-counter-quantity-selection-faq.en.md) | A previous row, declared epoch, nonnegative difference or refresh success certifies neither physical quantity, downtime, exact shift allocation nor control permission. |
| [Manufacturing master-data FAQ: why can duplicate suppliers and orphan purchases remain after declaring a primary key?](../manufacturing-master-data-key-enforcement-selection-faq.en.md) | Declared PK is not enforced uniqueness; FK is not mandatory reference; RELY is not validation; supplied-row checks do not certify complete sources or concurrent future writes. |
| [Multilevel BOM analytics FAQ: why must a shared component contribute through every valid path rather than DISTINCT?](../manufacturing-multilevel-bom-demand-contract-selection-faq.en.md) | Reachability is not quantity; shared parts retain path contributions; missing recipes are not leaves; partial expansion is not complete demand or procurement authority. |
| [Retail business-day FAQ: one UTC event can belong to different business dates; ingestion date is not a close policy](../retail-business-calendar-close-selection-faq.en.md) | Timezone conversion, interval matching or refresh success establishes neither source completeness nor close approval. The local function performs no timezone conversion or production change. |
| [Retail catalog extraction FAQ: 750 mL is not 1500 mL, and valid structure is not approval to publish](../retail-catalog-taxonomy-review-selection-faq.en.md) | Valid candidate JSON, matching quotes or high model confidence do not prove product truth. Local checks never authorize publication or PIM changes. |
| [Retail collaboration FAQ: read-only sharing, controlled joint computation and natural-language answers are different contracts](../retail-clean-room-contract-selection-faq.en.md) | Read-only, no-copy, clean-room naming, prompt quotas or successful execution alone prove neither aggregate-only disclosure, anonymity nor activation approval. |
| [Retail order backfill FAQ: why can reruns duplicate rows, miss corrections or resurrect canceled orders?](../retail-order-correction-idempotent-ingestion-selection-faq.en.md) | Once-delivered is not unique business state; reset is not target clearing; file dedup is not order correction; tombstones/conflicts/unknowns remain explicit. |
| [SaaS active-user FAQ: two daily users plus two daily users can mean three or four unique users](../saas-active-users-merge-contract-selection-faq.en.md) | Exactly-once events do not mean a user appears on only one day. Summed daily distinct counts are not MAU. Merging state proves neither identity, rights, completeness nor billing approval. |
| [SaaS onboarding funnel FAQ: all three event types can exist without completing signup-to-first-query in order](../saas-onboarding-funnel-order-selection-faq.en.md) | Presence is not ordered completion, matches are not users and a partial trace is not a full conversion rate. Analytics neither authorizes outreach nor proves causal uplift. |
| [SaaS tenant-experience FAQ: why is mean tenant P95 not the P95 of all requests?](../saas-tenant-latency-percentile-aggregation-selection-faq.en.md) | Scalar P95 is not additive; counts do not restore distributions. Pooled P95 certifies neither every tenant nor an SLA; estimator/version changes are not measured service changes. |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261223\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
