# Retail product master FAQ: synonyms do not merge SKUs; packaging, units and approved crosswalks precede AI context

> [中文](retail-product-master-context-crosswalk-selection-faq.md) · [H5](enterprise-data-ai-20261221/retail-product-master-context-crosswalk/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/retail-product-master-context-crosswalk/cards.en.html)
> Synthetic catalog design/budgets; no merchant data, GTIN assignment, product merges, prices or actual context imports. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** uses approved gold mappings with Preview Ontology context and authorized source-native SQL/KQL/DAX, not MDM writes.[M2]
- **Databricks** fits engineering plus modeled Unity context; learned snippets don't replace owner approval and external metadata needs visibility review.[M3][M4][M5]
- **Snowflake** validates semantic grain/relationships, not actual product identities or mapping truth.[M6]
- **BigQuery /AWS** provide technical catalog/context or rule checks, not automatic SKU golden records.[M7][M8]
- **Shared gate**: product family/variant/sellableSKU/pack/unit, authoritative effective-dated approved crosswalks. Similar names propose candidates, not inventory merges.[M1]

## 🎯 Customer and architect Q&A

### Q1: Why does one product have five channel names?

PIM/ERP/suppliers/marketplaces/POS use different identity scopes. Families, variants and sellable SKUs have different grains; packaging and units matter. Define owners/grains before mapping. Translations/vector similarity don't authorize merging sales/stock. Missing packaging/unit stays unknown, not one case equals one item.

### Q2: How do packaging levels change analytics?

Synthetic example: one channel sells singles, another six-unit cases. Two rows with quantity1 don't mean two base units. Only approved effective-dated conversions support that metric. GS1 public guidance distinguishes packaging quantity changes in identifier management. We assign/validate no real GTIN; GTIN, seller SKU and family aren't interchangeable keys.[M1]

### Q3: What is the end-to-end master-data design?

Bronze retains source/key/version and supplier assertions. Silver normalizes attributes/pack/units and flags conflicts. Product owners approve effective-dated crosswalks/conversions; Gold exposes explicit sales/inventory/catalog grains. AI proposes synonyms/missing attributes; original PIM/MDM independently approves changes and records receipts, never chat memory updating master/prices.

### Q4: Are Fabric and Unity Ontology MDM equivalents?

No. Fabric's integration is Preview semantic context; source engines execute SQL/KQL/DAX with refresh boundaries. Unity distinguishes modeled versus learned knowledge, ranking modeled higher. MCP draft pages still require review/publication. Correct context doesn't prove product truth/key uniqueness/units; bind it to approved Gold.[M2][M3][M5]

### Q5: Do imported Power BI definitions inherit source ACLs?

Do not promise that. Current external-knowledge docs state OAuthM2M metadata becomes learned snippets available to all account users, not per-source-tool ACL inheritance. Review names/definitions/commercial metadata for that scope or leave the connection disabled. Metadata visibility and underlying data-query authorization are separate gates.[M3][M4]

### Q6: What do semantic validation/catalogs/Glue rules prove?

Snowflake checks expression/relationship/grain structure with self/cycle/multi-path limits, not product mapping certification. Knowledge Catalog represents technical assets/aspects/quality, not SKU registration. Glue ReferentialIntegrity can test specified references, but business owners define authoritative data/rules/denominators. These complement MDM rather than replace it.[M6][M7][M8]

### Q7: How compare quality and costs honestly?

Use authorized/synthetic variants/packaging/conversions/same-name-different-SKU/missing attributes/effective dates/locales/access. Test complete joins, quantity conservation, duplicates/unknowns/rollback. No model calls means no matching precision/recall. Shared gold/context suits stable catalogs; dedicated MDM coordination suits complex channels. The400-thousand monthly catalog-check crossover is synthetic.

## 🧭 Architecture, decision tree and sequence

PIM/ERP/channel records enter silver; owner-approved SKU/pack/unit crosswalks form Gold. Context assists querying; corrections return to original PIM approval.

```mermaid
flowchart TD
 A[Multi-channel retail products] --> B[Family/variant/SKU/pack/unit]
 B --> C[Authoritative approved effective crosswalk]
 C --> D{Analytics/context estate?}
 D -->|Fabric| F[Gold/Ontology Preview/source rights]
 D -->|Databricks| U[Modeled vs learned/external metadata]
 D -->|Snowflake| S[Semantic grain/relationships]
 D -->|BigQuery| G[Knowledge Catalog/Gold SQL]
 D -->|AWS| W[Glue DQ/Gold/context]
 F --> V[Pack-unit-grain/unknown/access tests]
 U --> V
 S --> V
 G --> V
 W --> V
 V --> H[Owner approval/original PIM]
```

```mermaid
flowchart LR
 E[PIM/ERP/channel sources] --> B[Bronze keys/versions]
 B --> S[Silver attributes/pack/unit quality]
 S --> H[Owner-approved crosswalk/validity]
 H --> G[Gold catalog/metric grain]
 G --> Q[Authorized SQL/full results]
 C[Ontology/semantic/catalog context] --> Q
 Q --> A[Read-only questions/metrics]
 A --> P[Correction candidates/gap tickets]
 P --> H
 H --> M[Original PIM approvals/receipts]
```

```mermaid
sequenceDiagram
 participant E as Sources
 participant H as Product owner
 participant G as Gold
 participant C as Context
 participant Q as Query
 E->>H: Versions/pack-unit/conflicts
 H->>G: Approved crosswalk/conversion/validity
 G->>C: Definitions/synonyms approved for scope
 Q->>C: Authorized versioned context
 Q->>G: Explicit-grain source-authorized query
 G-->>Q: Results/unknown/mapping version
 Note over H,Q: Synonym candidates don't merge SKUs/update PIM
```

![Product catalogs separate grain, pack units, approved mappings and AI context](enterprise-data-ai-20261221/retail-product-master-context-crosswalk/architecture.en.svg)

**Similar names, semantic links or catalog scores don't establish identity; approved grain, units and validity determine aggregation.**

## 📊 Platform and architecture decision matrix

| Platform/context | Buyer | Not a guarantee of | Engineering/governance | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [M2] | OneLake/BI/gold | Preview ontology isn't MDM/execution | Crosswalk/source rights/refresh | Pipeline/SQL/context/owner review |
| Databricks [M3][M4][M5] | Channels/Unity context | Learned snippets aren't master approval | Modeled quality/external scope/drafts | Jobs/SQL/context/mapping operations |
| Snowflake [M6] | Warehouse semantics/SQL | Valid structure isn't product truth | Grain/paths/data quality/owner | Warehouse/tests/context/governance |
| BigQuery [M7] | GCP discovery/data products | Technical entry isn't SKU golden record | Gold/business aspects/quality/access | Scans/query/metadata/operations |
| AWS [M8] | Glue DQ/existing PIM | Passing rules isn't identity adjudication | References/rules/complete exceptions | Glue/SQL/storage/review |

Match product grain/pack/unit/locale/validity; context quality and product-data quality need separate evidence.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared gold/context versus B dedicated multi-channel MDM coordination; thousand checks/month, matched grain/access/review, not software prices.

`A = 2400 + volume × 15; B = 6000 + volume × 6`

| Thousand catalog checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,900 | 6,600 |
| 400 | 8,400 | 8,400 |
| 1,500 | 24,900 | 15,000 |

Synthetic catalog-path crossover: **400** thousand catalog checks/month. Mapping versions/quality/context/review/change receipts included, not matching accuracy or merge benefits.

PoC targets, not measurements: same-name differentSKUs, packs/units/variants/channels/unknown/duplicates/effective mappings/access/stale context/PIM approvals.


## 🛠️ Presales and production checklist

- [ ] Separate family/variant/sellable SKU/pack/unit
- [ ] Retain source assertions and owners; no similarity merges
- [ ] Version crosswalks/conversions/provenance/validity
- [ ] Verify grain/quantity conservation/duplicates/unknowns
- [ ] Separate context-structure and data-quality checks
- [ ] Review actual external BI snippet visibility
- [ ] Define refresh/locale/access/publication/rollback
- [ ] Original PIM approves/executes changes with receipts

### Daily capability radar (verified vs unverified)

Verified this shift: Dec17 Genie Ontology renamed Unity Ontology with external-agent MCP context; Dec16 Ontology Manager GA doesn't publish draft pages automatically. Fabric integration remains Preview/source-native SQL-KQL-DAX. GCP's current name is Knowledge Catalog. Names don't imply equal contracts or tenant enablement.[M2][M3][M5][M7][M9]

### Sources / 来源

- **[M1] [GS1 pack/case quantity rule](https://www.gs1.org/1/gtinrules/en/rule/270)** — Official indexed excerpt confirms packaging quantity changes affect GTIN assignment. Standard text/figures not reproduced; full GS1 page fetch was unavailable.; accessed 2026-12-22.
- **[M2] [Fabric Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Preview context maps entities to SQL/KQL/DAX sources; caller executes with source rights. Context refresh10min/manual, initial entity selection unavailable.; accessed 2026-12-22.
- **[M3] [Unity Ontology](https://learn.microsoft.com/en-us/azure/databricks/unity-ontology/)** — Modeled versus learned knowledge, modeled sources ranked higher. Context snippets are not authoritative product-record reconciliation.; accessed 2026-12-22.
- **[M4] [Unity Ontology external knowledge](https://learn.microsoft.com/en-us/azure/databricks/unity-ontology/external-knowledge-sources/)** — Power BI metadata via OAuth M2M becomes learned snippets; external-source snippets available to all account users, not source-tool ACL inheritance.; accessed 2026-12-22.
- **[M5] [Unity Ontology MCP tools](https://learn.microsoft.com/en-us/azure/databricks/agents/mcp-tools/unity-ontology)** — Caller permissions govern calls; create-page creates a draft for human review/publication, not automatic production data-master updates.; accessed 2026-12-22.
- **[M6] [Snowflake semantic view validation](https://docs.snowflake.com/en/user-guide/views-semantic/validation-rules)** — Expression/grain/relationship structural rules; no self-reference/circular relations, multi-path constraints. Definition validity isn't product mapping certification.; accessed 2026-12-22.
- **[M7] [Knowledge Catalog with BigQuery](https://docs.cloud.google.com/bigquery/docs/use-knowledge-catalog)** — Formerly Dataplex Universal Catalog; technical asset metadata/aspects/quality scorecards/context discovery differ from actual SKU business records.; accessed 2026-12-22.
- **[M8] [AWS Glue Data Quality](https://docs.aws.amazon.com/glue/latest/dg/tutorial-data-quality.html)** — Rule-based ETL checks, primary/reference inputs and ReferentialIntegrity/other multi-dataset rules; rules need business-authoritative expected data.; accessed 2026-12-22.
- **[M9] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec16 Ontology Manager GA; Dec17 Genie Ontology renamed Unity Ontology and external-agent MCP context. Component status doesn't certify every context source or deployment.; accessed 2026-12-22.

> Retail master-data architecture; synthetic budgets/packaging examples, no actual GTINs/catalogs/merges/price changes/external writes. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
