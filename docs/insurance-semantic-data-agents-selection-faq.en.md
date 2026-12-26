# Insurance analytics FAQ: business definitions, executable metrics, Agent context and current rights are four layers

> [中文](insurance-semantic-data-agents-selection-faq.md) · [H5](enterprise-data-ai-20261226/insurance-semantic-data-agents/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/insurance-semantic-data-agents/cards.en.html)
> Premium/policy/claim-operations questions andsynthetic support. No realcustomers/PHI/financialdata, modelruns, actuarial/claims/payment approvals orbenchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Freeze definitions beforeAgents**:period/status/currency/grain/source completeness differ.
- **FabricAgent/IQreuse semantics withscope**:GAqueries/config/templates/ontologyPreview separate, sourceexecutesmetrics, graphoptional. [A1–A4]
- **Genie/UC andCortex/semantics/ontology differ**:verifiedlogic/learnedcontext/stewarddefinitions/queryeachhasowner. [A5–A9]
- **Google/AWScontext doesn'tgrantreads**:metadata/dataaspects/Agentroles/Topicmodes/joinsRLS differ. [A10–A12]
- **OpenTextSQL owns itsguards**:unknown/missingsource/rightsHOLD, no unmeasuredaccuracy/P95/actions.

## 🎯 Customer and architect Q&A

### Q1: What definitions must insurance analytics freeze?

Limit operationalanalytics, notactuarial/claimsdecisions. Define premium/policy/claimgrain, status/period/currency/organization/channel/corrections/cutoff/sourceowners. Raw → silverquality → approvedgold. Definitionexplainswords, executablemetrics implementqueries, contextguidesrouting, current identity permitsreads. Prompts cannotreplaceallfour; unknownscopeHOLD.

### Q2: Do FabricAgent/IQmake allmetrics reproducible?

GA Agentcurrent-user read-onlyqueries/semanticRead differfrominitialWrite/config/templatesPreview, source/region/English/outputlimits. [A1][A2] IQPreviewdefinitions/bindings/sourceownedDAX arenotqueryengine; instancegraphisoptional, routineaggregatesneednotmaterialize. [A4] Namedversions don'tfreeze data/roles/releases andoldexperience retiresJan31. Test metrics/completeness/current rights/caches separately.

### Q3: Why aren't templates/trustedassets golden answers?

PrepAIimport changesactivecontext/excludesverifiedanswers/latereditsnotautosync. AuthoredtemplateDAXdoesn'tfreeze schemas/data/policies. [A2] Routing/sourceinstructions/topics have differentscopeandaren'tstrongpolicy. [A3] Genieexamples/functions/agentknowledge/UC/Pages/learnedcontext differ; trustedlogicis notcurrenttruth andbenchmarksareevaluation-only. [A5–A7] Actualversionedcanonicals/negativequestions/source-role evidence needruns, nofakeaccuracy.

### Q4: How do Snowflake context/tools affect answers?

PreviewOntology governsapprovedconcepts/representations, SemanticViewexecutesmetrics, CortexSenseislearnedcontext; no automaticboundexpressionresyncyet. [A8] Toolaccept/warnings/discoveredomissions/rejectcheckedtypes differ. [A9] Requiredinsurance source/metric/versionmissingmeansHOLD, notfluentproof. Query/table/semantic/physicalSQL/current roles eachtested, ontologyapprovaldoesn'tgrantclaim/payrights.

### Q5: How choose BigQuery/Quick/openTextSQL?

lookupContext suppliesmetadata/profiles/joins/DQ, notqueryexecutionorSELECT; metadata/dataaspectroles differ, unauthorizedcanbeempty. [A10] Agent/data/logroles andmetricsources separate. [A11] Topics enrichdatasets/relations/RLS, butSPICE/DirectQuerycannotmix andinnerjoins affectgrain. [A12] Nativeassetsfirst. Openpaths owntrustedidentity/read-onlyqueryguards/parameters/schema/metrics/budgets/audit/RAG/MLOps—notfreepromptprotection.

### Q6: What PoC/TCO gates cannotprices replace?

Approvedsame-questiontests coverdefinitions/periods/currency/grain/late/canonicals/versions/templates/import/trusted/eval/ontologydrift/graph/tools/roles/caches/languages/regions. Actualmodel/SQLquality/refusals/P95 needsealedruns, unknownhere. Noinsuranceactions. Quote data/semantics/context/query/BI/AI/optionalgraph/review/audits/overlap. SyntheticA7800+70N/B23800+30Ncross400thousandsupportunits/35800 each, notAPIprices orROI.

## 🧭 Architecture, decision tree and sequence

Approvedfacts → gold → definitions/executablemetrics → context/bindings → current rightsAgent → review. Graphoptional, finance/claims authority separate.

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

![Insurance questions: definitions, metrics, context andrights](enterprise-data-ai-20261226/insurance-semantic-data-agents/architecture.en.svg)

**Definitions/queries/context/graph/current rights/releases/authority differ. Promptsaren'tcontrols.**

## 📊 Platform and architecture decision matrix

| Composition | Metrics | Context | Rights/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/IQ [A1–A4] | SourceDAX/SQL | Ontology/templatesPreview | Read/Write/region/English | Imports/roles/graph | CU/BI/AI/context |
| Databricks [A5–A7] | UCmetrics/Pages | Examples/learned | Trustednotcurrentfacts | Eval/canonicals/rights | Query/AI/semantic |
| Snowflake [A8][A9] | Semanticexecution | Ontology/CortexSense | Tools/warnings/drift | Requiredmetrics/roles | Query/AI/context |
| Google [A10][A11] | BQapprovedmetrics | lookupContext | Metadata/data/logroles | Scope/SQL/rights | Query/AI/catalog |
| AWS [A12] | SPICE/DirectQuery | Topics/enrichment | Modes/RLS/joins | Grain/currentdata | Dataset/query/AI |

NotAgent/ontologyaccuracy rankings. Metrics/context/authors/users/data/openpath responsibilities differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandquestion-supportunits.A7800+70N/B23800+30N. Cross400/35800 each, notAPI/ROI/SLA.

`A = 7800 + volume × 70; B = 23800 + volume × 30`

| Thousand question-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 14,800 | 26,800 |
| 400 | 35,800 | 35,800 |
| 800 | 63,800 | 47,800 |

Synthetic analytics crossover: **400** thousand question-maintenance units. 400 isbudget, notaccuracy/financialeligibility/native price.

No Agents/models/SQL/DAX/ontology/customerdata. Quality/refusals/rights/regions/languages/P95 requireapprovedPoCs.


## 🛠️ Presales and production checklist

- [ ] Approveinsurancepurpose/metrics
- [ ] Grain/period/currency/sources
- [ ] Versionexecutablequeries
- [ ] Context/bindingowners
- [ ] GA/config/templatePreview separate
- [ ] Imports/trusted/eval/drift
- [ ] Optionalgraphnotdefault
- [ ] Roles/RLS/requiredtools tests
- [ ] Language/regions/cache/export
- [ ] Noactions/fullcostgovernance

### Daily capability radar (verified vs unverified)

FreshDecember 11Fabriccontext, IQsource/graph, December 23UC, OntologyPreview, lookupContext/Topics. [A1–A12] NodocsrenamingasDecember 26/27launch/benchmark.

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

> For insuranceBI/Data+AI/semantics/identity. Public/synthetic, noactuarial/claimsdata/actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
