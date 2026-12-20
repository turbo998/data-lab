# Enterprise Data+AI architecture selection · 2026-12-20

> Public official sources plus explicitly synthetic costs. No cloud performance tests. Each guide answers one enterprise architecture decision.

[中文](README.md) · [H5](index.en.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [Connected-vehicle operations FAQ: last-known state, history and physical vehicle state are different](../connected-vehicle-operations-selection-faq.en.md) | Microsoft: IoT Hub identity/ingestion + Fabric Eventhouse/gold fits BI teams; twins hold last-known desired/reported metadata, not execution proof.[V1][V2] |
| [Demand forecasting FAQ: forecast sales are not purchase quantities; distinguish stockouts, missing data and zero demand](../demand-forecast-to-procurement-selection-faq.en.md) | Fabric fits existing gold/BI teams using notebook/MLflow batch forecasts and versioned output. Tutorials do not establish production accuracy; Q&A consumes forecasts rather than training/ordering automatically.[D1][D2] |
| [Gaming retention and streaming attribution FAQ: fix cohort and lateness policy before choosing Kappa, Lambda or a platform](../gaming-retention-streaming-selection-faq.en.md) | Fabric RTI fits Microsoft BI teams building operational event dashboards; gold business rules still govern finalized retention.[G1] |
| [Insurance financial-research hybrid RAG FAQ: SQL computes metrics, authorized documents explain them](../insurance-financial-hybrid-rag-selection-faq.en.md) | Microsoft customers: Fabric gold metrics plus Foundry IQ (Azure AI Search), validating native ACL support per source/API.[R1][R2] |
| [Manufacturing inventory CDC FAQ: validate deletes and schema contracts before comparing mirroring, Kafka and managed ingestion](../inventory-cdc-contracts-selection-faq.en.md) | Shortlist Fabric Mirroring for supported sources and a Fabric analytics destination. Database mirroring replicates; metadata mirroring references shortcuts. Do not label both zero-copy.[C1] |
| [Predictive maintenance FAQ: anomaly scores are not diagnoses; separate model evidence from work-order approval](../maintenance-model-to-work-order-selection-faq.en.md) | Fabric: Eventhouse/gold analytics + versioned MLflow batch scoring + controlled work orders. Do not create retiring Anomaly Detector items: blocked from Dec 1, events stop after Jan 1, 2027.[M1][M2][M3] |
| [Five-cloud lakehouse migration FAQ: lower monthly cost does not guarantee first-year savings](../multi-cloud-migration-economics-selection-faq.en.md) | Prefer coexistence before wholesale migration for existing Fabric BI and Databricks engineering. Validate metadata-mirror/shortcut objects, semantics and access, not assumed zero latency/cost.[P8] |
| [Payment-fraud architecture FAQ: separate online risk from analytics; missing features and timeouts are not safe defaults](../payment-fraud-online-decision-selection-faq.en.md) | Microsoft: Azure ML/controlled online features score synchronously; Fabric/Eventhouse/Data Agent supports asynchronous investigation, not transaction authorization.[F1][F2][F3] |
| [Pharma commercial analytics FAQ: regional rows, cost columns and external disclosure are separate gates](../pharma-commercial-governance-selection-faq.en.md) | Fabric fits internal Power BI/Entra commercial teams. Separate row/column data rights, item protection and external outputs; protection policies do not support guests or every BI item.[H1][H2] |
| [Regulatory reporting FAQ: lineage is not complete evidence; time travel is not an immutable archive](../regulatory-report-evidence-selection-faq.en.md) | Fabric reuses SQL/BI gold metrics and pipelines; workspace lineage helps investigation but does not replace source, query-version and approval archives.[R1][R9] |
| [Retail Data Agent selection FAQ: govern net sales and store access before comparing Fabric, Genie and Cortex](../retail-governed-data-agents-selection-faq.en.md) | Prefer Fabric when approved Power BI metrics and Microsoft identities already exist. Reuse net-sales definitions and RLS; GA Data Agent does not make the Foundry Fabric IQ connection GA.[S1][S2] |
| [Retail recommendation FAQ: separate retrieval, ranking and eligibility; recommendations are not stock or price promises](../retail-retrieval-ranking-eligibility-selection-faq.en.md) | Microsoft: Fabric gold data + Azure hybrid candidates + independent ranking/eligibility fits existing teams; vector search is not full personalization.[S1][S2][S3] |
| [B2B SaaS embedded analytics FAQ: token issuance is not tenant isolation](../saas-embedded-tenant-isolation-selection-faq.en.md) | Fabric / Power BI fits existing semantic models. Evaluate dynamic RLS versus customer workspaces/models. New solutions should assess dedicated customer principals; profiles remain optional and are not deprecated.[E1][E2][E3] |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261220\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
