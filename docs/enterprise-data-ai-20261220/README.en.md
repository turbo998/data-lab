# Enterprise Data+AI architecture selection · 2026-12-20

> Public official sources plus explicitly synthetic costs. No cloud performance tests. Each guide answers one enterprise architecture decision.

[中文](README.md) · [H5](index.en.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [Connected-vehicle operations FAQ: last-known state, history and physical vehicle state are different](../connected-vehicle-operations-selection-faq.en.md) | Last-known data is not physical current state; missing/stale remains unknown and analytics never operates vehicles. |
| [Customer 360 FAQ: matched profiles are not login identities; merging customers does not merge purpose authorization](../customer360-identity-consent-selection-faq.en.md) | Profile IDs do not authenticate users; matching/merging never automatically authorize new purposes, account access or activation. |
| [Demand forecasting FAQ: forecast sales are not purchase quantities; distinguish stockouts, missing data and zero demand](../demand-forecast-to-procurement-selection-faq.en.md) | Forecasts do not authorize procurement/payments; missing/stockout is not zero demand and plans require review. |
| [Hybrid retrieval FAQ: vectors find similarity, SQL computes metrics, and scores cannot decide permissions or truth](../enterprise-hybrid-retrieval-substrates-selection-faq.en.md) | Similarity, metadata and guardrails aren't access/truth proof; structured constraints, versions and citations need separate acceptance. |
| [Inference residency FAQ: storage location is not processing location, and identical EU/Geo labels define different boundaries](../enterprise-inference-residency-contract-selection-faq.en.md) | Storage, processing, transit and logs differ; identical Geo/encryption isn't country proof and price/availability doesn't authorize wider routing. |
| [Gaming retention and streaming attribution FAQ: fix cohort and lateness policy before choosing Kappa, Lambda or a platform](../gaming-retention-streaming-selection-faq.en.md) | Immature cohorts are not churn; attribution is not causality, and dashboards do not authorize outreach or rewards. |
| [Insurance financial-research hybrid RAG FAQ: SQL computes metrics, authorized documents explain them](../insurance-financial-hybrid-rag-selection-faq.en.md) | Compose only authorized metrics and documents; no invented amounts, investment execution or regulatory submission. |
| [Manufacturing inventory CDC FAQ: validate deletes and schema contracts before comparing mirroring, Kafka and managed ingestion](../inventory-cdc-contracts-selection-faq.en.md) | Replication success is not a stock promise; missing deletes, watermarks or reconciliation must pause automatic replenishment. |
| [Predictive maintenance FAQ: anomaly scores are not diagnoses; separate model evidence from work-order approval](../maintenance-model-to-work-order-selection-faq.en.md) | Predictions never directly control equipment; repairs, shutdowns and spares follow original business/site safety processes. |
| [Manufacturing traceability FAQ: transaction facts are not data lineage, and SOP citations do not authorize inventory disposition](../manufacturing-lot-traceability-actions-selection-faq.en.md) | Lineage, business edges and SOPs differ; summaries/missing edges prove neither complete impact nor disposition authority. |
| [Data+AI recovery FAQ: readable tables are not a recovered application; replication can copy corruption](../multi-cloud-data-ai-recovery-contract-selection-faq.en.md) | Replication, readable state and business recovery differ; corruption and policy/model/job gaps cannot be hidden by a successful query. |
| [Five-cloud lakehouse migration FAQ: lower monthly cost does not guarantee first-year savings](../multi-cloud-migration-economics-selection-faq.en.md) | Open formats do not migrate semantics/access; unmatched workloads or missing quotes cannot support savings/SLA promises. |
| [Multilingual data Q&A FAQ: translation is not semantic equivalence; chat history does not inherit identity or metric contracts](../multilingual-data-agent-semantic-contract-selection-faq.en.md) | Translation/context/schema selection never changes identity or permissions; fluency, executability and complete correct results differ. |
| [Payment-fraud architecture FAQ: separate online risk from analytics; missing features and timeouts are not safe defaults](../payment-fraud-online-decision-selection-faq.en.md) | Scores are not payment authority; unknown/timeouts are not zero risk. Approved policy controls real transactions. |
| [Pharma commercial analytics FAQ: regional rows, cost columns and external disclosure are separate gates](../pharma-commercial-governance-selection-faq.en.md) | Read access is not disclosure/payment authority; anomalies are not violations, and analytics is not clinical diagnosis or automated penalties. |
| [Regulatory reporting FAQ: lineage is not complete evidence; time travel is not an immutable archive](../regulatory-report-evidence-selection-faq.en.md) | Dependency graphs, content hashes and operational recovery provide different evidence; none alone proves complete regulatory compliance. |
| [Retail Data Agent selection FAQ: govern net sales and store access before comparing Fabric, Genie and Cortex](../retail-governed-data-agents-selection-faq.en.md) | Read-only analytics never places orders, reprices or merges customers; unknown authorization or stale data must deny or degrade. |
| [Retail medallion FAQ: bronze/silver/gold define quality, Lambda/Kappa define processing, and real-time does not remove recomputation](../retail-medallion-batch-stream-contract-selection-faq.en.md) | Quality, processing and transaction authority differ; real-time aggregates/checkpoints/target lag do not prove complete gold or business success. |
| [Retail recommendation FAQ: separate retrieval, ranking and eligibility; recommendations are not stock or price promises](../retail-retrieval-ranking-eligibility-selection-faq.en.md) | Recommendations are not stock/price commitments; missing scores/candidates never widen scope or cross-user personalization. |
| [Retail support FAQ: policy explanations do not authorize refunds, and user confirmation does not replace order access or approval](../retail-support-entitlement-actions-selection-faq.en.md) | Policy citations, confirmation, API acceptance and business success differ; unknown execution cannot be hidden by new requests or fake success. |
| [B2B SaaS embedded analytics FAQ: token issuance is not tenant isolation](../saas-embedded-tenant-isolation-selection-faq.en.md) | The browser cannot choose tenant permissions; a valid token proves neither data isolation nor resource quotas. |
| [SaaS schema evolution FAQ: format compatibility is not metric, permission or retrieval compatibility](../saas-schema-semantic-evolution-selection-faq.en.md) | Format compatibility, DDL success and correct upgrades differ; defaults/rollback deletions cannot hide access, unknowns, historical consumers or new writes. |
| [Supplier data sharing FAQ: detailed products, controlled aggregates and cross-region copies have different contracts](../supplier-data-sharing-contracts-selection-faq.en.md) | Details/aggregates differ; zero-copy is not zero cost, and invitations/revocation do not prove every consumer/copy state. |
| [Tenant analytics FinOps FAQ: query attribution is not a customer invoice; budget alerts are not total-bill caps](../tenant-analytics-chargeback-selection-faq.en.md) | Usage is not customer pricing; residuals aren't idle proof, unknown prices aren't zero, and alerts don't create total-bill caps. |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261220\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
