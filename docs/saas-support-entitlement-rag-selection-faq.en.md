# SaaS support FAQ: current plan entitlement, document access and ticket actions need separate evidence

> [中文](saas-support-entitlement-rag-selection-faq.md) · [H5](enterprise-data-ai-20261226/saas-support-entitlement-rag/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/saas-support-entitlement-rag/cards.en.html)
> Multitenant support SQL/RAG design and synthetic maintenance. No real accounts/plans/tickets/Agents, tenant-isolation certification or model/cloud benchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Verify current tenant/user/plan in authoritative services**: prompts, metadata and chat history are not eligibility.
- **Separate Fabric facts and Search documents**: operation callers and delegated document users differ. [S1–S3]
- **Modes/tool contexts/Agent roles matter**: successful answers do not prove required evidence or shareable outputs. [S4–S8]
- **Managed and custom KB permissions differ**: native connectors/ACLs, filters and hybrid-store scope are separate. [S9][S10]
- **Unknown/authorization errors HOLD**: no missing-token/unfiltered/elevated fallback; business actions remain separate.

## 🎯 Customer and architect Q&A

### Q1: What must a support answer verify first?

Trusted backend identity/tenant mapping and authoritative current plan, validity, feature flags and operations. Gold explains historical metrics, not live eligibility. Retrieve documents by current access/product version/audience. Compose minimum facts/citations; unknown/stale/missing evidence stays explicit. User-supplied tenant IDs, prompts, document metadata and chat history cannot grant scope or change subscriptions.

### Q2: What are Microsoft's token/API/chunk boundaries?

Fabric Agent uses current-user read-only structured sources, not direct files, andhas region/language/output limits. [S3] Listed SharePoint/ADLS/Blob/pushACL flows areGA in2026-10-01; Purview/OneLake remain separate. [S1][S2] Authorization allows Search operations; the delegated header evaluates document users, not ingestion/app authority. Preserve trusted source/permission mappings on chunks; content fields cannot grant access. Direct search/lookups/KB/MCP differ, anderrors cannotremove identity or use elevated fallback.

### Q3: Can Genie folder filters prove tenant isolation?

No. Chat structured/Agent files differ. File analysis uses whole managed volumes, current-user READ VOLUME andqualified regions/entitlements; folder subsets cannot be attached. [S4][S5] Partition approved products/volumes or define controlled retrieval, then test tenants/roles. Automatic index sync isn't a revocation SLA. Trusted assets are verified logic, not current entitlement; benchmarks are evaluation-only.

### Q4: Why can Cortex/BigQuery answers lack required evidence?

Cortex has tool-specific contexts andgeneral-LLM answers withouttools. Defaultaccept warns on named failures, mayomit discovered resources, andreject doesnotprecheckall custom/SQL/code. [S6][S7] Required entitlement/policy evidence mustgate support answers. BigQuery Agent/data/log roles differ; log writer access doesn'tgrant customer source access. [S8] Test tenancy, query/retrieval, stored outputs andactions separately. This reference restricts actions, not aclaimthat allnativeAgents are read-only.

### Q5: How choose ManagedKB versus custom retrieval?

Bedrock ManagedKB provides listed native connectors/ACLs exceptWebCrawler, withothermanagedfeatures. CustomKB doesnotinheritthatdocument-permission contract. [S9] Filters/operators/reservedfields andHYBRID stores/textfields differ; chunk limits aren'tfinalcounts. [S10] Self-built Postgres/vector paths need trusted tenant/source ACL/chunks/citations/cache/revocation contracts, notLLM-authored authfilters. Pass isolation/evidence gates before costs.

### Q6: How validate costs and business actions?

Approved tests covertenant/role/plan/version changes, missing tools/warnings, ACL grants/sync/lookups/citations/volumes/caches/exports/regions. Unknown eligibility is notguessed anderrors never escalate. CanonicalSQL/documents/corefacts agree. Ticket actions require separate intent, leasttoolscope, idempotent receipts andapproval. Actualquality/recall/P95 need runs. Synthetic A3600+30N/B15600+10N crosses600thousand supportunits/21600 each, not tokenprices orservicebenefits.

## 🧭 Architecture, decision tree and sequence

Trusted app identity → current entitlement/facts plusindependently authorized documents → scoped answer/citations/cache; ticket/subscription actions have separateauthority.

```mermaid
flowchart TD
 A[Support question] --> I[Trustedtenant/user/currententitlement]
 I --> P{Eligibility/evidence verified?}
 P -->|No| H[HOLD noguesses]
 P -->|Yes| S[AllowedSQL/docs]
 S --> R[Requiredtools/ACL/version/citations]
 R --> C{Complete currentreadable evidence?}
 C -->|No| E[Unknown/error,noescalation]
 C -->|Yes| Q[Scopedreadonlyanswer]
 Q --> T{Businessaction needed?}
 T -->|Yes| W[Separateapprovedauthority]
 T -->|No| L[Currentcache/log/retention]
```

```mermaid
flowchart LR
 U[Trustedappuser] --> E[Currententitlement]
 U --> I[Query/documentidentity]
 E --> F[Allowedfacts]
 I --> F
 I --> D[ACL/versioned docs]
 F --> A[Readonlycomposition]
 D --> A
 A --> C[Citations/cache/log]
 A --> R[Separateactionapproval]
 R --> P[Authorityreceipts]
 X[Unknown/errors/revocation] --> H[HOLD]
```

```mermaid
sequenceDiagram
 participant U as Trustedapp
 participant E as Entitlementauthority
 participant Q as Querytool
 participant D as Retrievaltool
 participant A as Answerreview
 U->>E: Verifiedidentity/currentrequest
 E-->>U: Eligibility orunknown
 U->>Q: Approveddatascope
 U->>D: Delegatedidentity/version
 Q-->>A: Facts/errors
 D-->>A: Citations/errors
 A-->>U: Scopedanswer orHOLD
 Note over U,A: Noidentityfallback/businesswrites
```

![SaaS support: entitlements, reads, evidence and actions](enterprise-data-ai-20261226/saas-support-entitlement-rag/architecture.en.svg)

**Identity/eligibility, source reads, tools, stored outputs andactions differ. Unknown/errors HOLD withoutchanging subjects.**

## 📊 Platform and architecture decision matrix

| Composition | Facts/documents | Identity | Operations | PoC gates | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Search [S1–S3] | Agent/retrieval separate | Caller/delegateduser | API/chunks/sync/preview | Plan/tokens/lookups | Capacity/index/AI |
| Databricks [S4][S5] | Chat/Agentfiles | UC/users/volumes | Wholevolumes/regions/skip | Tenantpartition/rights | Compute/parse/index |
| Snowflake [S6][S7] | Analyst/Search/tools | Executioncontexts | Accept/warnings/omissions | Requiredevidence | Query/search/AI/log |
| Google [S8] | Tables/customRAG | Agent/data/logroles | Customdocs/consumers | Tenants/logvisibility | Query/AI/retrieval |
| AWS [S9][S10] | Managed/customKB+SQL | NativeACL/manualscope | Connector/store/filter | Plan/ACL/chunks | Ingest/store/model |

Not identicalAgent/identity or tenantcertification rankings. Eligibility, reads, stored answers andactions need separateproof.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousand supportunits.A3600+30N/B15600+10N. Cross600/21600 each. NotAPI/tokenprices/recall/SLA.

`A = 3600 + volume × 30; B = 15600 + volume × 10`

| Thousand support-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,600 | 16,600 |
| 600 | 21,600 | 21,600 |
| 1,200 | 39,600 | 27,600 |

Synthetic support crossover: **600** thousand support-maintenance units. 600 issupport arithmetic, nottenantlimits/model accuracy/native price.

No realAgents/retrieval/identity/tenant tests/tickets. Eligibility/ACL/recall/quality/P95 needapprovedcustomerPoCs.


## 🛠️ Presales and production checklist

- [ ] Trusted identitynotprompt/docs
- [ ] Currentplan authority separate
- [ ] SQL/RLS/documentACL checks
- [ ] Caller/delegatedsubject separate
- [ ] Trustedchunk/source mappings
- [ ] Wholevolume/region/entitlements
- [ ] Requiredtoolwarnings/HOLD
- [ ] Managed/customfilters scope
- [ ] Cache/log/export/citations tests
- [ ] Approvedactions/receipts/full TCO

### Daily capability radar (verified vs unverified)

FreshDecember 17/11 SearchGA flows andseparatepreview, December 23 Genievolumes/Cortexcontexts/AWSManagedACLverified. [S1–S10] No December 26/27launch/tenant/modelbenchmark.

### Sources / 来源

- **[S1] [Search document permissions](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview)** — FreshDecember17:2026-10-01 GA for listedSharePoint/ADLS/Blob/pushACL flows;Purview/OneLake distinctpreview;trustedpermission publishers/source mappings andsupportedparsing/chunks matter. NotallSaaStenants automatically isolated.; accessed 2026-12-27.
- **[S2] [Search query authorization](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — FreshDecember11:SearchcallerAuthorization vsdelegateduser x-ms-query-source-authorization separate;anysuccesssupportedgrant andpermissionevaluation errors/refresh/caches differ;directquery/GetDocument/knowledge/MCP contracts distinct. No fallback that removesidentity.; accessed 2026-12-27.
- **[S3] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshread-only selectedstructuredsources/currentuser,notPDF/DOCX/TXT;language/region/history/outputlimitations. Separate subscriptionOLTP/currenteligibility anddocumentretrieval.; accessed 2026-12-27.
- **[S4] [Genie concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshDecember23:Chatstructured vsAgentfiles/MCP,agentlocalknowledge notUCmetadata,trustedassets verifiedlogic vsbenchmarksevaluationonly;notcurrentdata truth orproductentitlement.; accessed 2026-12-27.
- **[S5] [Genie volumes](https://docs.databricks.com/aws/en/genie-agents/volumes)** — FreshDecember23:wholemanagedvolumes notfolder-subset,READ VOLUME/currentuser,mode/region/entitlements/size/skiplimits;indexsync notcustomerrevocationSLA.; accessed 2026-12-27.
- **[S6] [Cortex Agents](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)** — Fresh:structuredAnalyst/unstructuredSearch/custom/code/MCP cancombine,no tools stillgeneralLLM;tool-specificexecutioncontext,externaltools canleaveSnowflake. Thisreferenceintentionallyrestrictsactions,notnativeall-readonlyclaim.; accessed 2026-12-27.
- **[S7] [Cortex inaccessible tools](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-inaccessible-tool-handling)** — Fresh:top-levelacceptdefault,namedwarnings/discoveredomissions,rejectonlycheckedtypes;custom/SQL/code canfaillater. Acompleteanswercannotbeassumedwhenentitlementorpolicytoolismissing.; accessed 2026-12-27.
- **[S8] [BigQuery data agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — Freshfullfetch:agentcreator/editor/user/viewer/logroles separate,requesterpermissions,logdatasetservicewriter/readers separate;tables/views/UDFknowledge notallcustomsupportdoc/actionauthority.; accessed 2026-12-27.
- **[S9] [Bedrock knowledge bases](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html)** — Fresh:Managed vsCustomer-managedKB,listedconnectors/nativeACL exceptWebCrawler onlyManagedscope;Gateway/SmartParsing/agentic/observability differ. Do notextrapolatenativeACL toallcustomstores.; accessed 2026-12-27.
- **[S10] [Bedrock query configuration](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html)** — Fresh:chunkmaxvsreturnedparentcounts,hybridstore/textfieldlimits,manualmetadatafilters/managedreservedfields/operatorlimits;filters aren'tautomatictrustedtenantidentity orcurrentplaneligibility.; accessed 2026-12-27.

> For SaaS support/product/Data+AI/identity/governance. Public/synthetic, noaccounts/businesswrites. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
