# Enterprise Data+AI architecture selection · 2026-12-25

> Public official sources plus explicitly synthetic costs. No cloud performance tests. Each guide answers one enterprise architecture decision.

[中文](README.md) · [H5](index.en.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [Enterprise support hybrid-retrieval FAQ: preserve product codes and document permissions before choosing a vector store](../enterprise-support-hybrid-retrieval-selection-faq.en.md) | Retrieval, authoritative ACLs, answer applicability and index/cache lifecycle are different contracts. Cross-cloud migration revalidates embeddings and permissions, not copied performance. |
| [Financial research mixed-RAG selection FAQ: query metrics with SQL, retrieve explanations, align the disclosure version](../financial-earnings-mixed-rag-selection-faq.en.md) | Company, period, metric definition, currency/unit, release and effective permissions are independent requirements. Citations, SQL success and a continuous thread do not certify alignment or financial truth. |
| [Financial reporting FAQ: historical queries, recovery backups and approved-release archives are different records](../financial-report-release-retention-selection-faq.en.md) | Data time, completeness, semantic/application versions, approval/audience and lifecycle differ.Corrections create new linked releases, not automatic filing/overwrites. |
| [Five-platform TCO FAQ: saving4000 monthly can still cost30000 more over18 months](../five-platform-tco-migration-selection-faq.en.md) | Service contracts and actual meters/usage must align. Missing quotes, unmeasured performance or failed access/recovery cannot approve migration through a single cheap total. |
| [Gaming/SaaS retention FAQ: one four-player cohort gives25% exact D7 and75% rolling through D10](../gaming-cohort-retention-attribution-selection-faq.en.md) | Unique events are not unique players; exact-day and rolling differ; daily scalar distinct counts are not additive; maturity/access and causality need separate evidence. |
| [Healthcare commercial analytics FAQ: a BAA is not whole-application compliance certification](../healthcare-commercial-data-governance-selection-faq.en.md) | Service eligibility, customer configuration, purpose, output recipients and ongoing compliance require distinct evidence. Local storage does not certify every model/log/derived path. |
| [Insurance Data Agent FAQ: semantic context, current permissions and complete answers are independent contracts](../insurance-governed-data-agents-selection-faq.en.md) | Semantics, source access, tool contexts, coverage and filing/individual authority differ. No model evaluation results exist here. |
| [Insurance streaming investigation selection FAQ: separate anomaly leads, case evidence and claim decisions](../insurance-streaming-investigation-selection-faq.en.md) | Event-to-lead, lead-to-review and approval-to-receipt are different SLAs. Exactly-once, checkpoints, Agent ID and human approval do not alone implement end-to-end authority/idempotency. |
| [Manufacturing delivery FAQ: on-time, in-full and order OTIF are different metrics](../manufacturing-delivery-otif-selection-faq.en.md) | Define grain, requested/promised/actual dates, quantities/cancellations, cohort maturity/completeness separately.No penalty authority. |
| [Manufacturing ERP/CRM ingestion FAQ: mirroring, CDC, SaaS connectors and business reconciliation differ](../manufacturing-erp-crm-ingestion-selection-faq.en.md) | Source eligibility, change/delete completeness, checkpoints, gold metrics/current reads differ.Green connections do not establish reconciliation. |
| [Manufacturing inventory CDC selection FAQ: a fresh mirror is not available-to-promise inventory](../manufacturing-inventory-cdc-medallion-selection-faq.en.md) | Freshness, completeness, coherent cross-table versions, target access and command authority are five independent gates. Analytical copies are not authoritative inventory transactions. |
| [Manufacturing maintenance FAQ: close the work-order evidence loop before treating anomalies as failure predictions](../manufacturing-maintenance-business-loop-selection-faq.en.md) | Failure labels, anomalies, maintenance orders and physical controls have distinct authority. Time versions and product lifecycle must be qualified per path. |
| [Pharma commercial review FAQ: ERP facts, OCR fields and contract RAG are not payment/compliance decisions](../pharma-commercial-document-review-selection-faq.en.md) | ERP, extraction, contracts, audiences and payment/expense/legal authority differ.No real documents/PHI/native model tests. |
| [Retail cross-cloud analytics FAQ: in-place queries, caches and curated replicas have different contracts](../retail-cross-cloud-federation-selection-faq.en.md) | Sources, query results, caches and replicas differ.Identity/revocation/current reads and write authority require independent acceptance. |
| [Retail member analytics selection FAQ: govern net sales and store access before choosing Fabric, Genie or Cortex](../retail-member-analytics-governed-questions-selection-faq.en.md) | Identity/purpose, metric grain/version, freshness, question language and online serving SLA need independent acceptance. Semantics, access and command authority are different contracts. |
| [Retail partner collaboration FAQ: data sharing, controlled analysis and natural-language questions are different contracts](../retail-partner-sharing-cleanrooms-selection-faq.en.md) | Raw reads, controlled computation, disclosure and activation differ. Provider/consumer policies, code/agent versions, replicas and result lifecycle need separate acceptance. |
| [Retail peak analytics FAQ: budget alerts are not hard caps, and analytical degradation must not stop checkout](../retail-peak-analytics-cost-controls-selection-faq.en.md) | Budget observations, request blocks, invoices and shutdown approval differ. Identity/RLS, freshness, warm/cold and recovery need separate acceptance. |
| [Retail recommendation FAQ: offline features, online lookup and transaction eligibility are independent contracts](../retail-recommendation-online-features-selection-faq.en.md) | Training PIT, online latest/exact history, model versions, SKU/stock/purpose and order authorization differ.Maintain current tenant/read scope. |
| [SaaS cross-region recovery FAQ: replicas are not tenant isolation, questions or application recovery](../saas-cross-region-data-ai-recovery-selection-faq.en.md) | HA, backup, replication and business recovery differ.Data/metadata/identity/AI/routing/old writers need evidence/current access. |
| [SaaS Data+AI cost FAQ: resource usage, tenant attribution and customer invoices are different records](../saas-data-ai-cost-attribution-selection-faq.en.md) | Units/prices/invoices, trusted tenants, shared policies and billing authority differ.Retain unknown, signed and residual values. |
| [SaaS embedded analytics selection FAQ: tenant routing, data identity and capacity isolation are different boundaries](../saas-embedded-tenant-analytics-selection-faq.en.md) | Authentication, token generation, visible dashboards and spare capacity do not certify tenant data, exports or cache isolation. Test the actual effective customer identity. |
| [SaaS semantic releases FAQ: schema compatibility, business meaning and Agent defaults are separate deployments](../saas-semantic-schema-release-selection-faq.en.md) | Schemas, semantics, history, Agent defaults, current access and rollback differ. No production changes or zero downtime promised. |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261225\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).

Current-shift quotation/CSP checks: `node --test docs\enterprise-data-ai-20261225\render.test.cjs`
