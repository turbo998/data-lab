# Enterprise Data+AI architecture selection · 2026-12-26

> Public official sources plus explicitly synthetic costs. No cloud performance tests. Each guide answers one enterprise architecture decision.

[中文](README.md) · [H5](index.en.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [Research-document Data+AI FAQ: batch completion, per-document evidence and interactive SLAs differ](../financial-document-batch-and-questions-selection-faq.en.md) | Jobs/receipts/quality/source/rights/gold/questions/publication differ. Nomodelsexecuted. |
| [Regulatory data products FAQ: source cutoffs, approved releases and regulator receipts are separate evidence](../financial-regulatory-data-products-selection-faq.en.md) | Business cutoffs, source versions, history, releases andreceipts differ. Currentidentity/legalapproval/retention areobject-specific. |
| [Property claims intake FAQ: extraction, complete evidence and claim approval are separate gates](../insurance-property-claims-intake-selection-faq.en.md) | Evidence, parsed fields, core facts, answers and liability/payment authority differ. Qualify pages/schema/errors/current rights. |
| [Insurance analytics FAQ: business definitions, executable metrics, Agent context and current rights are four layers](../insurance-semantic-data-agents-selection-faq.en.md) | Definitions/queries/context/graph/current rights/releases/authority differ. Promptsaren'tcontrols. |
| [Order backlog FAQ: transaction flows, periodic balances and milestone snapshots are different facts](../manufacturing-order-backlog-snapshots-selection-faq.en.md) | Flows/balances/milestones, source completeness, refresh, answers andERPauthority differ. UnknownHOLD. |
| [Supplier scorecards FAQ: data-rule scores, finalized inspection pass rates and procurement actions differ](../manufacturing-supplier-quality-scorecards-selection-faq.en.md) | Business results, data validation, denominators, AI explanations andauthority differ. Keep missing/corrected evidence. |
| [Pharma channel FAQ: contract interpretation, net sales, accruals and approved payables differ](../pharma-channel-rebate-contracts-selection-faq.en.md) | Purpose/privacy, coverage, facts/contracts, candidates/payables, AI andapproval differ. UnknownHOLD. |
| [Retail campaign FAQ:5% versus6% is descriptive, not verified incremental impact](../retail-campaign-experiment-metrics-selection-faq.en.md) | Assignment/exposure, counts, descriptive rates, causal review, purpose andactivation differ. No percentages aswinners. |
| [Group retail data-access FAQ: qualify current rights separately for copies, BI, Agents and indexes](../retail-cross-engine-data-permissions-selection-faq.en.md) | Source/query/files, RLS/CLS/masks, engines, ETL/index/caches, management/authority differ. |
| [Franchise portals FAQ: embed URLs, data identities, licensing and AI are separate contracts](../retail-franchise-embedded-analytics-selection-faq.en.md) | Portal/native/dataidentity, session, license, AI/outputs/actions differ. NoURLstrings asrightsevidence. |
| [Retail OLTP replication FAQ: compare Mirroring, Debezium/Kafka, Fivetran and ADF semantics before costs](../retail-oltp-cdc-platforms-selection-faq.en.md) | Logs/snapshots, capturepositions, sink/queryvisibility, goldfreshness/current rights/authority differ. |
| [Retail Feature Store FAQ: offline point-in-time features and online latest values are different queries](../retail-online-feature-store-selection-faq.en.md) | PIT/latest/exact/freshness/modelquality/catalog/consent/authority differ. |
| [Retail retrieval FAQ: semantic similarity, exact SKUs, current saleability and access are four gates](../retail-product-hybrid-retrieval-selection-faq.en.md) | Indexes/models/SKUs/filters, current rights/commerce, candidates andcheckoutauthority differ. Unknownnotdefaultsellable. |
| [Retail refund FAQ: requests, returned goods, settlements and payment authority differ](../retail-returns-refund-reconciliation-selection-faq.en.md) | Payment authority, replication, reconciliation, read-only answers and case approvals differ. Events and snapshots need explicit contracts. |
| [SaaS data-product exit FAQ: references, authorized copies, application migration and retained-copy exit differ](../saas-data-product-exit-sharing-selection-faq.en.md) | Reads, licensedcopies, formats, applications, current rights andexitdiffer. Eachneedsapproval/receipts. |
| [Subscription retention FAQ:110% NRR and80% GRR coexist; MRR is not accounting revenue](../saas-subscription-retention-contracts-selection-faq.en.md) | Status/monthlyMRR/retention/cash/accounting/features/actions differ. No qualificationfrompercentages. |
| [SaaS support FAQ: current plan entitlement, document access and ticket actions need separate evidence](../saas-support-entitlement-rag-selection-faq.en.md) | Identity/eligibility, source reads, tools, stored outputs andactions differ. Unknown/errors HOLD withoutchanging subjects. |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261226\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
