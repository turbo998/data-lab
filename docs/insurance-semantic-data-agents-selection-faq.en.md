# Insurance analytics FAQ: business definitions, executable metrics, Agent context and current rights are four layers

> [中文](insurance-semantic-data-agents-selection-faq.md) · [H5](enterprise-data-ai-20261226/insurance-semantic-data-agents/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/insurance-semantic-data-agents/cards.en.html)
> Premium/policy/claim-operations questions and synthetic support. No real customers/PHI/financial data, model runs, actuarial/claims/payment approvals or benchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze definitions before Agents**: period/status/currency/grain/source completeness differ.
- **Fabric Agent/IQ reuse semantics with scope**: GA queries/config/templates/ontology Preview separate, source executes metrics, graph optional. [A1–A4]
- **Genie/UC and Cortex/semantics/ontology differ**: verified logic/learned context/steward definitions/query each has owner. [A5–A9]
- **Google/AWS context doesn't grant reads**: metadata/data aspects/Agent roles/Topic modes/joins RLS differ. [A10–A12]
- **Open Text SQL owns its guards**: unknown/missing source/rights HOLD, no un measured accuracy/P95/actions.

## 🎯 Customer and architect Q&A

### Q1: What definitions must insurance analytics freeze?

Limit operational analytics, not actuarial/claims decisions. Define premium/policy/claim grain, status/period/currency/organization/channel/corrections/cutoff/source owners. Raw → silver quality → approved gold. Definition explains words, executable metrics implement queries, context guides routing, current identity permits reads. Prompts cannot replace all four; unknown scope HOLD.

### Q2: Do Fabric Agent/IQ make all metrics reproducible?

GA Agent current-user read-only queries/semantic Read differ from initial Write/config/templates Preview, source/region/English/output limits. [A1][A2] IQ Preview definitions/bindings/source owned DAX are not query engine; instance graph is optional, routine aggregates need not materialize. [A4] Named versions don't freeze data/roles/releases and old experience retires Jan31. Test metrics/completeness/current rights/caches separately.

### Q3: Why aren't templates/trusted assets golden answers?

Prep AI import changes active context/excludes verified answers/later edits not auto sync. Authored template DAX doesn't freeze schemas/data/policies. [A2] Routing/source instructions/topics have different scope and aren't strong policy. [A3] Genie examples/functions/agent knowledge/UC/Pages/learned context differ; trusted logic is not current truth and benchmarks are evaluation-only. [A5–A7] Actual versioned canonical s/negative questions/source-role evidence need runs, no fake accuracy.

### Q4: How do Snowflake context/tools affect answers?

Preview Ontology governs approved concepts/representations, Semantic View executes metrics, Cortex Sense is learned context; no automatic bound expression resync yet. [A8] Tool accept/warnings/discovered omissions/reject checked types differ. [A9] Required insurance source/metric/version missing means HOLD, not fluent proof. Query/table/semantic/physical SQL/current roles each tested, ontology approval doesn't grant claim/pay rights.

### Q5: How choose BigQuery/Quick/open Text SQL?

lookup Context supplies metadata/profiles/joins/DQ, not query execution or SELECT; metadata/data aspect roles differ, unauthorized can be empty. [A10] Agent/data/log roles and metric sources separate. [A11] Topics enrich datasets/relations/RLS, but SPICE/Direct Query cannot mix and inner joins affect grain. [A12] Native assets first. Open paths own trusted identity/read-only query guards/parameters/schema/metrics/budgets/audit/RAG/MLOps—not free prompt protection.

### Q6: What PoC/TCO gates cannot prices replace?

Approved same-question tests cover definitions/periods/currency/grain/late/canonical s/versions/templates/import/trusted/e val/ontology drift/graph/tools/roles/caches/languages/regions. Actual model/SQL quality/refusals/P95 need sealed runs, unknown here. No insurance actions. Quote data/semantics/context/query/BI/AI/optional graph/review/audits/overlap. Synthetic A7800+70N/B23800+30N cross400thousand support units/35800 each, not API prices or ROI.

## 🧭 Architecture, decision tree and sequence

Approved facts → gold → definitions/executable metrics → context/bindings → current rights Agent → review. Graph optional, finance/claims authority separate.

```mermaid
flowchart TD
 A[Insurancequestions] --> M[Metric/grain/period/source]
 M --> S[Existingexecutablemetrics]
 S --> C{Cross-domaincontext needed?}
 C -->|Yes| O[Approvedontology/bindings]
 C -->|No| E[Focusedcontext/examples]
 O --> G{Graphexecution needed?}
 G -->|Yes| P[Optionalapprovedmaterialization]
 G -->|No| E
 P --> E
 E --> R[Roles/tools/language/regions]
 R --> V{Canonicals/rights tested?}
 V -->|No| H[HOLD noguesses]
 V -->|Yes| Q[Readonlyexplanations]
```

```mermaid
flowchart LR
 F[Approvedfacts] --> S[Silver/gold]
 S --> M[Executablemetrics]
 D[Stewarddefinitions] --> B[Bindings/context]
 M --> B
 B --> A[Agentrouting]
 I[Currentidentity/RLS] -.-> A
 A --> Q[Sourcequeries]
 Q --> R[Reviewedanswers]
 G[Optionalgraph] -.-> A
 R --> N[Noinsuranceactions]
```

```mermaid
sequenceDiagram
 participant U as User
 participant A as Agent
 participant M as Metricsource
 participant C as Contextowner
 U->>A: Scopedquestion/identity
 C-->>A: Definitions/bindings
 A->>M: Readonlyquery/template
 M-->>A: Facts/error/HOLD
 A-->>U: Allowedmetricexplanation
 Note over U,C: Contextisn'taccuracy/authorityproof
```

![Insurance questions: definitions, metrics, context and rights](enterprise-data-ai-20261226/insurance-semantic-data-agents/architecture.en.svg)

**Definitions/queries/context/graph/current rights/releases/authority differ. Prompts aren't controls.**

## 📊 Platform and architecture decision matrix

| Composition | Metrics | Context | Rights/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/IQ [A1–A4] | Source DAX/SQL | Ontology/templates Preview | Read/Write/region/English | Imports/roles/graph | CU/BI/AI/context |
| Databricks [A5–A7] | UC metrics/Pages | Examples/learned | Trusted not current facts | E val/canonical s/rights | Query/AI/semantic |
| Snowflake [A8][A9] | Semantic execution | Ontology/Cortex Sense | Tools/warnings/drift | Required metrics/roles | Query/AI/context |
| Google [A10][A11] | BQ approved metrics | lookup Context | Metadata/data/log roles | Scope/SQL/rights | Query/AI/catalog |
| AWS [A12] | SPICE/Direct Query | Topics/enrichment | Modes/RLS/joins | Grain/current data | Data set/query/AI |

Not Agent/ontology accuracy rankings. Metrics/context/authors/users/data/open path responsibilities differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand question-support units.A7800+70N/B23800+30N. Cross400/35800 each, not API/ROI/SLA.

`A = 7800 + volume × 70; B = 23800 + volume × 30`

| Thousand question-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 14,800 | 26,800 |
| 400 | 35,800 | 35,800 |
| 800 | 63,800 | 47,800 |

Synthetic analytics crossover: **400** thousand question-maintenance units. 400 is budget, not accuracy/financial eligibility/native price.

No Agents/models/SQL/DAX/ontology/customer data. Quality/refusals/rights/regions/languages/P95 require approved P oCs.


## 🛠️ Presales and production checklist

- [ ] Approve insurance purpose/metrics
- [ ] Grain/period/currency/sources
- [ ] Version executable queries
- [ ] Context/binding owners
- [ ] GA/config/template Preview separate
- [ ] Imports/trusted/e val/drift
- [ ] Optional graph not default
- [ ] Roles/RLS/required tools tests
- [ ] Language/regions/cache/export
- [ ] No actions/full cost governance

### Daily capability radar (verified vs unverified)

Fresh December 11Fabric context, IQ source/graph, December 23UC, Ontology Preview, lookup Context/Topics. [A1–A12] No docs renaming as December 26/27launch/benchmark.

### Sources / 来源

- **[A1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshGA/read-only/currentrequester,semanticReadnotBuild,5sources/English/region/output25row-column limits;notcompleteexports/actuarialorclaims authority.; accessed 2026-12-27.
- **[A2] [Fabric semantic source configuration](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — FreshDecember11:DAXgenerationGA vsauthoredquerytemplates/configPreview,initialWriteauthoring,PrepAIimportchangesactivecontext/excludesverifiedanswers/futureeditsnotautosync;selectionnotpermissions.; accessed 2026-12-27.
- **[A3] [Fabric context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-context)** — FreshDecember11:agent-routing/source-rules/descriptions/examples/topiccontext layers,SQLvssemantic support differs;instructionsnotguaranteedpolicy.; accessed 2026-12-27.
- **[A4] [Fabric IQ Ontology](https://learn.microsoft.com/en-us/fabric/iq/ontology/overview)** — FreshPreviewdefinitions/bindings/source-ownedDAX,optionalgraphmaterialization notdefaultinstancegraph/queryengine;oldexperienceJan31retirement/nameddefinitionsversion notdata restore.; accessed 2026-12-27.
- **[A5] [Genie tuning](https://docs.databricks.com/aws/en/genie-agents/tune-quality)** — FreshDecember23:examples/SQLfunctions/instructions/agentlocalknowledge andnondeterminism/parameters,notcurrentmetricsorautomaticruleguarantee.; accessed 2026-12-27.
- **[A6] [Unity Catalog semantics](https://docs.databricks.com/aws/en/uc-semantics/)** — FreshDecember23:metricviews/domains/Pages/WikisBeta/certificationdeprecation,modeled/learnedUnityOntology contexts;notallfeaturessameGA/executableauthority.; accessed 2026-12-27.
- **[A7] [Genie concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Fresh:trustedassetsverifiedlogicvsbenchmarksevaluationonly,Chat/Agent/filemode/currentusercontext;notallanswersdeterministicorqualitymeasuredhere.; accessed 2026-12-27.
- **[A8] [Snowflake Business Ontology](https://docs.snowflake.com/en/user-guide/snowflake-horizon/business-ontology)** — FreshPreviewapprovedcanonicalnodes/representations,SemanticViewexecutable/CortexSenselearnedcontext separate,noboundexpressionauto-drift-resyncyet;notOWL/operation engine.; accessed 2026-12-27.
- **[A9] [Cortex tool access](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-inaccessible-tool-handling)** — Freshaccept/namedwarnings/discoveredomissions/rejectcheckedtypes,notallrequiredsourcesavailable orcurrentfacts.; accessed 2026-12-27.
- **[A10] [Google context lookup](https://docs.cloud.google.com/knowledge-catalog/docs/retrieve-data-context)** — FreshlookupContext metadata/relationships/profiles/DQ/relatedassets,metadata/data-aspectroles separate andpermissionfiltered/emptyifnone;contextnotSQLexecutionorreadgrant.; accessed 2026-12-27.
- **[A11] [BigQuery data agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — FreshAgent/data/logroles,currentcaller/selectedtables/views/UDFs,scope/querycosts separate;notallmetadataagentpermissionorfinancialapproval.; accessed 2026-12-27.
- **[A12] [AWS Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — FreshSPICE/DirectQuerycannotmixinTopic,12datasets/relationships/enrichment/owner-viewer/runtimeRLS;innerjoinvisual/semanticmetadata notautomaticinsurancemetric truth.; accessed 2026-12-27.

> For insurance BI/Data+AI/semantics/identity. Public/synthetic, no actuarial/claims data/actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
