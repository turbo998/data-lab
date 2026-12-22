# Enterprise Data+AI architecture selection · 2026-12-22

> Public official sources plus explicitly synthetic costs. No cloud performance tests. Each guide answers one enterprise architecture decision.

[中文](README.md) · [H5](index.en.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [Cosmos order analytics FAQ: why do repeated IDs, TTL and mirroring need different contracts from relational rows?](../ecommerce-cosmos-mirror-identity-ttl-selection-faq.en.md) | Same id does not imply the same item; JSON writes do not prove source capture, and Mirror, feed mode, TTL and disposition are separate contracts. |
| [Enterprise Data Agent FAQ: why do HTTP200 and successful SQL not prove a complete business total?](../enterprise-data-agent-result-completeness-selection-faq.en.md) | HTTP200, SUCCEEDED, truncated=false or complete pagination alone does not certify business scope, rights, source completeness or correct totals. |
| [Financial analytics FAQ: why is displaying euros as dollars not a currency conversion?](../finance-fx-rate-grain-reporting-policy-selection-faq.en.md) | Symbols are not rates; complete arithmetic is not accounting approval; assigned keys do not validate dates/policies; unknowns never become zero. |
| [Financial research RAG FAQ: after document access is revoked, may old summaries, citations and metrics still be shown?](../financial-research-retrieval-revocation-selection-faq.en.md) | Application index access, a citation or authorized source SQL does not prove that chunks, old summaries, caches or exports may currently be shown to this user. |
| [Gaming and SaaS retention FAQ: why is an unfinished D7 observation not 0% retention?](../gaming-retention-cohort-maturity-selection-faq.en.md) | Incomplete observation is not zero; crossing midnight is not 24 hours, and rolling activity, fixed-cohort and revenue retention need distinct names. |
| [Healthcare revenue-cycle FAQ: why is a successful FHIR export not cash received or analysis-ready data?](../healthcare-revenue-cycle-fhir-analytics-contract-selection-faq.en.md) | Successful FHIR exchange is not cash, complete metrics or compliance approval; JSON parsing is not FHIR CDC; source parameters and delivery lifecycles differ. |
| [Insurance document FAQ: why do extracted amounts 800, 80 and 880 not authorize a 1760 payout?](../insurance-document-table-evidence-selection-faq.en.md) | Successful parsing, geometry, confidence or valid JSON does not establish amounts, liability, document authenticity, authorization or payout approval. |
| [Manufacturing CDC FAQ: why can adding a column require reseeding, and why is a green connector not usable inventory?](../manufacturing-cdc-schema-reseed-selection-faq.en.md) | Running CDC, detected DDL or a finished snapshot does not prove historical completeness, inherited rights or executable inventory commitments. |
| [Manufacturing demand FAQ: why do a 100-unit forecast and 20 on hand not authorize an 80-unit order?](../manufacturing-demand-forecast-planning-boundary-selection-faq.en.md) | A point forecast, nominal interval or successful SQL function certifies neither demand, measured coverage, stock service nor purchasing authority. |
| [ERP analytics selection FAQ: why can zero-copy federation still consume production database capacity?](../manufacturing-erp-federation-source-budget-selection-faq.en.md) | Zero-copy is not zero source work; CPU seconds are not response time; execution modes, read topology, replicas and object references have different contracts. |
| [Inventory analytics FAQ: if yesterday was 1000 and today 100, why is period inventory not 1100?](../manufacturing-inventory-snapshot-semiadditive-selection-faq.en.md) | Stock balances must not sum across dates; windows, last-non-null and gap filling do not prove complete closing observations or approved imputation. |
| [Partner sharing FAQ: why do zero-copy, read-only and revocation not control every recipient output?](../manufacturing-partner-sharing-recipient-governance-selection-faq.en.md) | Read-only is not no derivatives; revocation is not complete disposition; zero-copy and policy propagation are path/region-specific. |
| [Payment fraud architecture FAQ: why does exactly-once streaming not guarantee one external business action?](../payments-fraud-stream-replay-decisions-selection-faq.en.md) | Exactly-once state, delivery deduplication, analytical lag and external effects are different contracts; historical replay has no authority to repeat payment, hold or notification actions. |
| [Pharmaceutical distribution FAQ: why do trace events not prove sales, settlement or regulatory compliance?](../pharma-channel-trace-commercial-contracts-selection-faq.en.md) | A standard event, read-only share or valid schema does not establish sales, revenue, cash, patient use or regulatory compliance; corrections and exports need separate contracts. |
| [Five-platform retail selection FAQ: why do open tables not make metrics, permissions and agents free to migrate?](../retail-five-platform-open-table-migration-selection-faq.en.md) | Open format is not whole-app portability; reads are not write authority; conversion is not complete/current schema; lower monthly cost is not payback. |
| [Retail hybrid-retrieval FAQ: why do SKUs, filters and candidate budgets matter more than storing vectors?](../retail-hybrid-retrieval-filter-budget-selection-faq.en.md) | Top-k is not corpus count; few hits do not prove no policy; scores are not probability, permission or prices; scope never drops for recall. |
| [Retail analytics FAQ: why do two $100 orders become $300 after joining campaign touches?](../retail-order-grain-fanout-selection-faq.en.md) | A valid join, compiled query, key declaration or Ontology relationship does not certify correct money; overlapping campaign memberships are not additive. |
| [Retail recommendation FAQ: why can fast feature reads still return stale or historically unavailable data?](../retail-recommendation-feature-time-serving-selection-faq.en.md) | Fast is not fresh; event time is not availability; stored history is not all PIT semantics; scores do not approve transactions or access. |
| [Retail history FAQ: when a store changes territory, should its past sales move too?](../retail-territory-history-bitemporal-selection-faq.en.md) | Storage snapshots, a latest SCD row or closest ASOF match do not jointly certify business validity, prior knowledge, semantics and current rights. |
| [SaaS analytics FAQ: why can two serverless services charge for scanned data versus active compute time?](../saas-analytics-scan-capacity-pricing-selection-faq.en.md) | Serverless is not a billing unit; a low rate, budget intersection, successful pause or spend limit does not certify an SLO or hard invoice cap. |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261222\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
