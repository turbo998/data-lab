# Enterprise Data+AI architecture selection · 2026-12-26

> Public official sources plus explicitly synthetic costs. No cloud performance tests. Each guide answers one enterprise architecture decision.

[中文](README.md) · [H5](index.en.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [Banking fraud-pipeline FAQ: transaction authority, feature time, risk signals and human review are separate layers](../banking-risk-streams-and-review-selection-faq.en.md) | Authority, capture/commit, feature time, signals, evidence/current rights, review and financial effects differ. |
| [Five-platform enterprise lakehouse FAQ: existing estate, workloads, governance and complete TCO determine fit](../enterprise-lakehouse-platform-fit-selection-faq.en.md) | OLTP authority, formats/catalogs, engines/models, current policies/consumers, costs/SLAs and exits differ. |
| [Research-document Data+AI FAQ: batch completion, per-document evidence and interactive S LAs differ](../financial-document-batch-and-questions-selection-faq.en.md) | Jobs/receipts/quality/source/rights/gold/questions/publication differ. No models executed. |
| [Financial-report RAG lifecycle FAQ: manage documents, chunks, rights, caches and deletion receipts together](../financial-rag-document-lifecycle-selection-faq.en.md) | Sources/chunks/gold, content/ACLs, query rights, caches/stores/references and finance authority have distinct contracts. |
| [Regulatory data products FAQ: source cutoffs, approved releases and regulator receipts are separate evidence](../financial-regulatory-data-products-selection-faq.en.md) | Business cutoffs, source versions, history, releases and receipts differ. Current identity/legal approval/retention are object-specific. |
| [Gaming analytics FAQ: Lambda and Kappa both need provisional dashboards and finalized cohort contracts](../gaming-lambda-kappa-analytics-selection-faq.en.md) | History/replay, ACKs, processing/commit, query visibility, final cohorts, rights and rewards have separate contracts. |
| [Healthcare commercial-analytics FAQ: data classification, service eligibility and application compliance are distinct gates](../healthcare-procurement-controls-selection-faq.en.md) | Purposes/classification, provider contracts, native controls, customer legal programs and clinical/payment authority differ. |
| [Property claims in take FAQ: extraction, complete evidence and claim approval are separate gates](../insurance-property-claims-intake-selection-faq.en.md) | Evidence, parsed fields, core facts, answers and liability/payment authority differ. Qualify pages/schema/errors/current rights. |
| [Insurance analytics FAQ: business definitions, executable metrics, Agent context and current rights are four layers](../insurance-semantic-data-agents-selection-faq.en.md) | Definitions/queries/context/graph/current rights/releases/authority differ. Prompts aren't controls. |
| [Manufacturing maintenance Data/AI FAQ: events, model signals, work-order approval and closed feedback are four layers](../manufacturing-maintenance-operations-selection-faq.en.md) | Events/context, signals, health/quality, work-order approval, labels and equipment/safety authority differ. |
| [Order backlog FAQ: transaction flows, periodic balances and milestone snapshots are different facts](../manufacturing-order-backlog-snapshots-selection-faq.en.md) | Flows/balances/milestones, source completeness, refresh, answers and ERP authority differ. Unknown HOLD. |
| [Supplier-data sharing FAQ: in-place access, cross-cloud copies, consumer governance and procurement authority differ](../manufacturing-supplier-data-sharing-selection-faq.en.md) | Product scope, share pointers, regional copies, consumer policies, derivatives, freshness and authority differ. |
| [Supplier scorecards FAQ: data-rule scores, finalized inspection pass rates and procurement actions differ](../manufacturing-supplier-quality-scorecards-selection-faq.en.md) | Business results, data validation, denominators, AI explanations and authority differ. Keep missing/corrected evidence. |
| [P harm a channel FAQ: contract interpretation, net sales, accruals and approved payable s differ](../pharma-channel-rebate-contracts-selection-faq.en.md) | Purpose/privacy, coverage, facts/contracts, candidates/payable s, AI and approval differ. Unknown HOLD. |
| [Retail campaign FAQ:5% versus6% is descriptive, not verified incremental impact](../retail-campaign-experiment-metrics-selection-faq.en.md) | Assignment/exposure, counts, descriptive rates, causal review, purpose and activation differ. No percentages as winners. |
| [Group retail data-access FAQ: qualify current rights separately for copies, BI, Agents and indexes](../retail-cross-engine-data-permissions-selection-faq.en.md) | Source/query/files, RLS/CLS/masks, engines, ETL/index/caches, management/authority differ. |
| [Retail Data Agent release FAQ: deployable configuration is not publishable data, current rights or results](../retail-data-agent-release-gates-selection-faq.en.md) | Stages, drafts/publication, data versions, management/query identity, quality/consumers and authority differ. |
| [Franchise portals FAQ: embed URLs, data identities, licensing and AI are separate contracts](../retail-franchise-embedded-analytics-selection-faq.en.md) | Portal/native/data identity, session, license, AI/outputs/actions differ. No URL strings as rights evidence. |
| [Retail multilingual questions FAQ: translated UI is not native Chinese, metric equivalence or data authority](../retail-multilingual-question-routing-selection-faq.en.md) | Original/native language, semantic metrics, current reader, history/results, document RAG and action authority differ. |
| [Retail OLT P replication FAQ: compare Mirroring, Debezium/Kafka, Fivetran and ADF semantics before costs](../retail-oltp-cdc-platforms-selection-faq.en.md) | Logs/snapshots, capture positions, sink/query visibility, gold freshness/current rights/authority differ. |
| [Retail Feature Store FAQ: offline point-in-time features and online latest values are different queries](../retail-online-feature-store-selection-faq.en.md) | PIT/latest/exact/freshness/model quality/catalog/consent/authority differ. |
| [Retail multi-engine lakehouse FAQ: open formats are not catalogs, write rights, complete schemas or platform migration](../retail-open-table-interoperability-selection-faq.en.md) | Formats, catalog authority, metadata, client operations, FGA, business semantics and migration have distinct contracts. |
| [Retail retrieval FAQ: semantic similarity, exact SK Us, current sale ability and access are four gates](../retail-product-hybrid-retrieval-selection-faq.en.md) | Indexes/models/SK Us/filters, current rights/commerce, candidates and checkout authority differ. Unknown not default sell able. |
| [Retail refund FAQ: requests, returned goods, settlements and payment authority differ](../retail-returns-refund-reconciliation-selection-faq.en.md) | Payment authority, replication, reconciliation, read-only answers and case approvals differ. Events and snapshots need explicit contracts. |
| [SaaS analytics cost FAQ: attribution, budget alerts, compute limits and business SLAs are four contracts](../saas-analytics-cost-controls-selection-faq.en.md) | Tenant rights, attribution, native controls, full invoices and business SLAs are distinct contracts. |
| [SaaS analytics recovery FAQ: readable data, runnable workloads, current rights and customer SLAs differ](../saas-analytics-recovery-contract-selection-faq.en.md) | HA/DR, backups, readable data, runnable workloads, current identity and customer objectives differ. |
| [SaaS data-product exit FAQ: references, authorized copies, application migration and retained-copy exit differ](../saas-data-product-exit-sharing-selection-faq.en.md) | Reads, licensed copies, formats, applications, current rights and exit differ. Each needs approval/receipts. |
| [Enterprise SaaS question-to-SQL FAQ: semantics, query generation, execution identity and result evidence are four contracts](../saas-question-to-sql-contract-selection-faq.en.md) | Semantics, generation, execution identity, result completeness, consumers and parent authority differ. |
| [Subscription retention FAQ:110% NRR and80% GRR coexist; MRR is not accounting revenue](../saas-subscription-retention-contracts-selection-faq.en.md) | Status/monthly MRR/retention/cash/accounting/features/actions differ. No qualification from percentages. |
| [SaaS support FAQ: current plan entitlement, document access and ticket actions need separate evidence](../saas-support-entitlement-rag-selection-faq.en.md) | Identity/eligibility, source reads, tools, stored outputs and actions differ. Unknown/errors HOLD without changing subjects. |
| [Supply-chain stock FAQ: readable quantities, source freshness, ATP and reservation authority differ](../supplychain-stock-evidence-selection-faq.en.md) | Declared quantities, source clocks, capture/apply/query, rights, full ATP and ERP commits differ. |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261226\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
