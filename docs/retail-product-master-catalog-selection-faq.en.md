# Retail product master FAQ: catalogs, business meaning and approved SKU masters are different

> [中文](retail-product-master-catalog-selection-faq.md) · [H5](enterprise-data-ai-20261225/retail-product-master-catalog/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/retail-product-master-catalog/cards.en.html)
> ERP/channel product Data+AI design and synthetic support. No real products/PII, merges, pricing or order writes; no matching accuracy or customer benefit certified. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Identify the product authority first**: existing ERP/MDM owns operations; approved product IDs/crosswalks feed gold. Catalogs/AI do not automatically change products.
- **Catalogs do not reconcile SKUs, packs, units and validity**: metadata, business concepts, source attributes and golden records have independent owners/versions.
- **Five rich governance/context layers are not five equivalent MDM tools**: domains, UC, Horizon, Knowledge and Glue need native qualification. [P1–P6]
- **Matching candidates are not approved merges**: normalization, rules, ML and providers have different scopes; retain original keys and reviewed mappings. [P7]
- **Gold and Agents consume approved meaning read-only**: current rights and conflicts matter. The240-thousand-review crossover is synthetic.

## 🎯 Customer and architect Q&A

### Q1: Should different channel SKUs lead to a catalog or MDM purchase?

Identify operational product/attribute owners, keys, packs, units, channels, validity and approval workflows. Keep existing ERP/MDM authority and feed approved changes/crosswalks to analytics. Simple analytical harmonization can use reviewed versioned mappings; complex create/change/approve/exit workflows need a separate MDM evaluation. Catalog discovery does not authorize product/order changes.

### Q2: What distinguishes catalogs, semantics and golden records?

Catalogs locate assets/schema/owners/lineage/access. Semantics defines approved meanings. Golden records/crosswalks preserve authoritative IDs, original keys, attribute provenance, pack/unit/channel validity and approvals/corrections. Same names or normalized text do not prove identical products/packs. Unknowns stay unknown; retain raw keys. Current prices/inventory/operational writes remain separate.

### Q3: What are Fabric/Databricks/Snowflake boundaries?

Fabric domains group items and delegate governance but do not change item visibility/access; visible domains do not grant reads. [P1] UC governs assets, lifecycle, lineage and quality; Pages can define authoritative concepts, not repair source SKUs. [P2][P3] Horizon semantics/Business Ontology Preview and external clients/policies need actual-path tests, not universal overview claims. [P4] Product contracts and source writes remain separate.

### Q4: Why are Google/AWS catalogs more than schema lists but not product MDM?

Knowledge Catalog replaces the Dataplex Universal Catalog name and adds business context/governance; metadata-experience transition is not ERP migration or measured AI benefit. [P5] Google full pages failed transport; search is not PoC. Current Glue includes business context, lineage, quality, schema, Lake Formation and read-only metadata tables. [P6] These support discovery/policies, not approved source merges. Test clients/regions/rights/gold separately.

### Q5: Can entity matching automatically choose SKU merges?

AWS ER offers product-code rules/ML/providers, normalization and S3 match groups, not ERP writes. [P7] Keep original keys and normalization/rule versions; meaningful punctuation/packs can conflict. Preconfigured consumer-field ML does not prove product matching. Provider licenses, incremental rules and existing-match lookup differ. Review synthetic same-name/different-pack, reused keys and channel conflicts. No approved labels means no precision/probabilities; hashing is not anonymity.

### Q6: How release gold/Agents and validate TCO?

Approved changes → raw keys → silver quality → reviewed mapping/provenance → versioned gold/semantics → current-audience BI/Agent. Operational products/prices/orders remain separate. Test packs/units/currency/channels/validity/duplicates/late/reversal/outages/reseeds/current roles/canonicals/history/cache/export. Unapproved conflicts HOLD. Fabric Agent is read-only with language/region/output limits. [P8] Quote scans/quality/matching/licenses/integration/review/audits/AI/BI/network/exit;240 is synthetic, not native price or accuracy.

## 🧭 Architecture, decision tree and sequence

ERP/MDM authority and gold differ. Preserve source keys/provenance, reviewed mappings/semantics and current reads; AI only explains allowed records.

```mermaid
flowchart TD
 A[Inconsistent channel SKUs] --> O[Authority owners and scope]
 O --> B{Existing ERP/MDM?}
 B -->|Yes| S[Approved source changes/crosswalk]
 B -->|No| R{Complex master workflows?}
 R -->|Yes| M[Evaluate MDM;analytics separate]
 R -->|No| G[Reviewed analytical gold]
 S --> Q[Keys packs units channels validity]
 M --> Q
 G --> Q
 Q --> C[Catalog semantics current reads]
 C --> V{Approved mappings/roles/canonicals?}
 V -->|No| H[HOLD, no SKU guesses]
 V -->|Yes| I[Read-only BI/Agent]
```

```mermaid
flowchart LR
 E[ERP/MDM authority] --> R[Raw keys/changes]
 R --> S[Silver quality]
 S --> M[Reviewed mappings/provenance]
 M --> G[Gold/semantics]
 G --> A[Read-only BI/Agent]
 C[Catalog/lineage/owners] -.-> G
 I[Current audience/policy] -.-> A
 W[Products/prices/orders] -.-> E
 M --> H[Conflict/unknown/HOLD]
 A --> N[No automatic merges/orders]
```

```mermaid
sequenceDiagram
 participant E as ERP owner
 participant D as Data owner
 participant M as Master reviewer
 participant A as Read-only Agent
 E-->>D: Approved keys/attributes/versions
 D-->>M: Mapping candidates/conflicts
 M-->>D: Approved crosswalk or HOLD
 D-->>A: Gold/current scope/semantics
 A-->>M: Allowed explanation/citations
 Note over E,A: Catalogs/scores are not merge authority
```

![Product data: catalogs, meaning, crosswalks and authority](enterprise-data-ai-20261225/retail-product-master-catalog/architecture.en.svg)

**Catalogs, quality, semantics, matching and source writes differ. Approve mappings before analytics, never automatic source merges.**

## 📊 Platform and architecture decision matrix

| Governance | Native context | Master/matching | Access | PoC/authority | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [P1][P8] | Domains do not grant access | Crosswalk/gold separate | Items/Agent regions/language | Keys/packs/canonicals/approval | Capacity/quality/AI/review |
| Databricks [P2][P3] | UC/governed concepts | Mapping/attribute owners | UC/lifecycle/tenancy | Meaning/source versions/roles | Compute/governance/support |
| Snowflake [P4] | Horizon/semantics/preview | Source gold/approval | Actual engines/roles/policies | Clients/canonicals/authority | Quality/context/AI/licenses |
| Google [P5] | Knowledge context | Approved product gold | Native callers need PoC | Fullpage/roles/source targets | Scans/query/quality/support |
| AWS [P6][P7] | Glue/context/LF/quality | ER rules/ML/providers | IAM/LF/licenses/normalization | Keys/packs/conflict/receipts | Matching/scan/review |

Not equivalent MDM, accuracy/anonymity or lowest-price rankings. Master matching, semantics and source writes have separate owners.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:N thousand reviews. Customcrosswalk support A=5200+75N;integrated review B=16000+30N. Not cloud/matching prices or product limits.

`A = 5200 + volume × 75; B = 16000 + volume × 30`

| Thousand master-data reviews N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 8,950 | 17,500 |
| 240 | 23,200 | 23,200 |
| 500 | 42,700 | 31,000 |

Synthetic master-review crossover: **240** thousand master-data reviews. 240 is support arithmetic, not merge confidence, accuracy or native price.

No real catalog/ER/model/source-master execution. Precision, latency, legal scope and benefits unknown; approved native/mapping PoCs required.


## 🛠️ Presales and production checklist

- [ ] Identify product/attribute authority
- [ ] Retain source keys/provenance
- [ ] Fix packs/units/channel/validity/NULL
- [ ] Qualify normalization/rules/ML/licenses
- [ ] Conflict/duplicates/late/HOLD
- [ ] Reviewed mapping/correction versions
- [ ] Catalogs do not enlarge write authority
- [ ] Current roles/clients/canonicals/caches
- [ ] Read-only AI/no merges/orders
- [ ] Quote scan/quality/match/review/AI

### Daily capability radar (verified vs unverified)

December 14 domains/access, December 23 UC, current Horizon ontology preview/Glue context verified. GoogleDecember 9 search names Knowledge Catalog, not customer migration/benefits. [P1–P6] ER is not automatic source merge;no December 25/26launch or matching benchmark.

### Sources / 来源

- **[P1] [Fabric domains](https://learn.microsoft.com/en-us/fabric/governance/domains)** — Fetched December14:logical workspace/item/domain grouping anddelegatedgovernance;domainassignmentdoesn'tchangevisibility/access. NotproductID/ERPmerge authorization.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P2] [Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/)** — Fetched December23:governance/securables/lineage/quality/audit/AI,managedvs externalassets;notautomaticsourceproduct reconciliation. AWSdocs scope,notallclients/cloudparity.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P3] [Unity Catalog semantics](https://learn.microsoft.com/en-us/azure/databricks/uc-semantics/)** — Official currentsearch December15:domains/subdomains andgovernedPages forbusinessconcepts/GenieOne;authoritativesemantics notautomaticERPmaster writes. Fullspecializedpage notfetched.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P4] [Snowflake Horizon Catalog](https://docs.snowflake.com/en/user-guide/snowflake-horizon)** — Fetched:catalog/context/lineage/quality/roles,semanticviews/BusinessOntologyPreview,externaldata/clientpolicy conditions;notallengine/MDM/application guarantees.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P5] [Google Knowledge Catalog](https://docs.cloud.google.com/knowledge-catalog/docs)** — Officialsearch December9:formerlyDataplexUniversalCatalog,businesscontext/governance/metadata/AIgrounding;name/metadataexperiencechange isn'tERPmasterdata migration ormeasuredhallucination benefit. Googlefullpages transportfailed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P6] [AWS Glue Data Catalog](https://docs.aws.amazon.com/glue/latest/dg/catalog-and-crawler.html)** — Fetched:metadatahub/businessglossary/lineage/schema/dataquality/LakeFormation andsupportedengines,read-onlymetadata systemtables;notauthoritativeproductmerge justfromregistration.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P7] [AWS Entity Resolution](https://docs.aws.amazon.com/entityresolution/latest/userguide/what-is-service.html)** — Fetched:productcodes/rule/ML/providerledmatching,normalizedinputs/S3matchgroups,consumerfield MLmodel,providerlicenses andruleincremental;GetMatchId retrievesexisting matches. NotautomaticERPsourcewrite/anonymous data orcustomer precision.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P8] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched December11:currentuser/read-only/query/semantic,Englishonly/region/outputlimitations;Agentsharing doesn'tgrantdata,notERPmerge/pricing/orderauthority.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For retail product/ERP/MDM/Data+AI/governance owners. Public sources/synthetic budgets, no source writes/model results. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
