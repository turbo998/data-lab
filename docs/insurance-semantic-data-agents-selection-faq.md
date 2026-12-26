# 保险经营问数选型 FAQ：业务定义、可执行指标、Agent上下文与当前权限是四层

> [English](insurance-semantic-data-agents-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/insurance-semantic-data-agents/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/insurance-semantic-data-agents/cards.zh-CN.html)
> 保险经营保费/件数/理赔运营指标问数参考与合成维护预算；无真实客户/PHI/财务数据，不跑模型评测，不作精算、核赔、支付或监管批准。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定保费/保单/理赔口径，再选Agent**：period、status、currency、机构/渠道、grain和sourcecomplete不同，业务词典不代正确数据。
- **Fabric Data Agent+IQ适合既有语义投资**：GA查询与配置/模板/ontologyPreview分开，指标仍由source执行，Graph不是所有问题必需。[A1–A4]
- **Genie+UC与Cortex+SemanticView/BusinessOntology作用不同**：trustedlogic、learnedcontext、stewardapproved定义和可执行query各有owner/version。[A5–A9]
- **Google/AWS的上下文/Topic不自动授data权限**：lookupmetadata/data-aspects、Agentroles、SPICE/DirectQuery/joins/RLS按入口核。[A10–A12]
- **开源Text-to-SQL需自担语义、身份和queryguard**：业务未知/缺源/无权HOLD，原生read-only不能泛化所有Agent，未实测不填accuracy或P95。

## 🎯 客户与架构师 Q&A

### Q1: 保险经营团队问“本月保费/赔案为何变化”，架构先冻结什么？

限定经营运营而非精算/核赔决定，定义written/earned/paid等客户批准口径、policy/claim/transactiongrain、状态/期间/currency、机构/渠道、退保/更正/late/cutoff与sourceowner。铜层保留获准原事实，银层keys/质量/版本，金层固定指标与权限。业务definition解释词，executablemetric实现SQL/DAX，Agentcontext帮助routing，currentidentity决定可读范围，四层不能用一段prompt替代。没有批准口径或来源完整性就HOLD，不让LLM自定义“保费”或把缺data当0。

### Q2: Fabric Data Agent和IQ Ontology是否自动让所有指标可复现？

DataAgentGA按currentuser只读SQL/DAX/KQL，semanticRead不需Build，但配置初始Write、querytemplates等仍Preview；5sources、同capacityregion、English与聊天输出限制需核。[A1][A2] IQOntologyPreview保存definition/binding，sourceownedDAX仍由源model执行，不是独立generalqueryengine；instancegraph不会默认materialize，routine聚合不必复制进Graph。[A4] namedOntology版本不冻结data/roles/SQL或报告release，旧experience1月31retire需迁移计划。上下文选择/metric/业务sourcecomplete/currentrights与历史cache单独验，不因为ontology创建green就说metrics正确或当前可读。

### Q3: PrepAI、模板和Genie trustedassets怎样避免“黄金答案”误解？

Fabric PrepAIimport会改变该Agentactivecontext，后续modelsettings不自动同步，verifiedanswers不import；匹配template执行authoredDAX不生成新query，但schema/modeldata/currentpolicy仍可变。[A2] Agentlevel routing与sourceinstructions、SQLtopics/semantic支持不同，不能把authoring文本当强policy。[A3] Genie examples/functions、agentlocalknowledge、UCsemantics/Pages/metricviews和learnedknowledge有不同作用；trustedasset是作者verifiedlogic，benchmarks是evaluationonly，不训练context。[A5–A7] 同问题集要有versionedcanonicalqueries/拒绝case与source/role证据，未跑不写“准确率”；example适用条件也要核。

### Q4: Snowflake Ontology、Semantic Views和Cortex缺工具怎样影响保险问数？

BusinessOntologyPreview治理跨模型concept/approvednode/representation，SemanticView提供executablemetrics，CortexSense是learnedcontext；当前未有boundexpression自动drift/resync，不认为source变更后定义必同步。[A8] CortexAgenttoolcontexts不同，accept可用其余tool继续答，namedwarning/discoveredomission与rejectcheckedtypes不同。[A9] 保险指标题要explicit requiredmetric/source/version；缺义/缺tool/HOLD，而非流畅回答即业务正确。Schema/table/semanticview/physicalSQL的currentroles分别核，不能拿本体approve当data写权或核赔/支付authority。

### Q5: BigQuery/Quick与开源Text-to-SQL怎样选？

KnowledgeCatalog lookupContext给metadata/joins/profiles/DQ/relatedassets，不是queryengine；metadata-read与data-aspect权限不同，未授权可能empty，不自动给sourceSELECT。[A10] BigQueryAgent/data/logroles与currentcaller分开，选择knowledgeassets不代受审metric。[A11] AWSQuickTopic支持enricheddatasets/relationships/custominstructions、datasetRLS和runtimejoins，但SPICE/DirectQuery不能同Topic混、visualinnerjoin会影响grain。[A12] Existingnativeassets够用时先收敛。OpenTextSQL可支持特定模型/语言/自定义queryguard，但需可信identity、只读/allowlistedqueries、parameter/schema/metric、budget/error/audit、documentRAG与MLOps责任，不能只说开源免费或prompt防写；真实PoC后选。

### Q6: PoC/TCO怎样比较，哪些是不能用价格抵消的门禁？

用获准synthetic/脱敏同问题集核metric歧义/period/currency/grain/late、canonicalSQL/DAX、sourceversion、template范围/PrepAIimport、Genietrusted/evalonly、ontologydrift/optionalgraph、toolmissing/warning、currentrole/RLS/CLS、cache/export/consumer与语言/region。只读解释经营事实，不自动精算/核赔/付款。模型/SQL正确率、权限拒绝、端到端P95需实际运行封存，本研究未测。完整价含data/semantic/ontology治理、query/BI/AI/context/graph可选、人工/审计/迁移双跑；合成支持A7800+70N/B23800+30N在N400千问数维护单位各35800，不是token价、accuracy或金融收益。

## 🧭 架构、决策树与时序

获准经营事实→铜银gold→businessdefinition+executablemetric→source/contextbindings→currentrights Agent→受审解释；Graph可选，金融/核赔authority独立。

```mermaid
flowchart TD
 A[保险经营问数] --> M[冻结metric/grain/period/source]
 M --> S[ExistingPBI/UC/Semantic/SQLmetrics]
 S --> C{跨domaindefinitions/bindings需要?}
 C -->|是| O[受审Ontology/context/版本]
 C -->|否| E[FocusedAgentcontext/examples]
 O --> G{关系路径执行需要?}
 G -->|是| P[可选graph/受审scope]
 G -->|否| E
 P --> E
 E --> R[Currentroles/requiredtools/语言region]
 R --> V{同问题集/权限/metric已验?}
 V -->|否| H[HOLD;不猜指标]
 V -->|是| Q[Readonly解释;authority独立]
```

```mermaid
flowchart LR
 F[Approvedinsurancefacts] --> S[Silver/goldquality]
 S --> M[Executablemetrics]
 D[Stewarddefinitions] --> B[Bindings/contextversions]
 M --> B
 B --> A[Agentqueryrouting]
 I[Currentidentity/RLS/CLS] -.-> A
 A --> Q[Sourcequery/allowedfacts]
 Q --> R[Reviewedexplanations]
 G[Optionalgraphscope] -.-> A
 R --> N[Noactuarial/claims/paymentactions]
```

```mermaid
sequenceDiagram
 participant U as User
 participant A as Agent
 participant M as Metricsource
 participant C as Contextowner
 U->>A: Approvedbusinessquestion/currentidentity
 C-->>A: Definitions/bindings/version
 A->>M: Readonlyquery/template
 M-->>A: Allowedfacts/error/HOLD
 A-->>U: Scopedmetric/sourceexplanation
 Note over U,C: Contextisnotdataauthorityoraccuracyproof
```

![保险问数：definition、metric、context与读权分层](enterprise-data-ai-20261226/insurance-semantic-data-agents/architecture.zh-CN.svg)

**业务definition、source/executablemetric、Agentcontext/可选Graph、currentrights/报告release与金融authority不同；不能用prompt替代控制。**

## 📊 平台与架构选型矩阵

| 组合 | 指标/语义 | 上下文 | 权限/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/IQ [A1–A4] | PBI/SQL/DAXsourceowned | Ontology/config/templatesPreview | Read/Write/region/English | PrepAI/metric/role/graphscope | CU/BI/AI/context/治理 |
| Databricks [A5–A7] | UCmetrics/Pages | Examples/knowledge/learned | Trusted!=currentfacts | Evalonly/canonical/rights | Warehouse/AI/semantic/审计 |
| Snowflake [A8][A9] | Semanticexecutable | OntologyPreview/CortexSense | Toolcontext/warnings/drift | Requiredsource/metric/role | Query/AI/context/治理 |
| Google [A10][A11] | BQapprovedmetrics | Knowledge lookupContext | Metadata/data/logroles | Contextscope/source/SQL | Query/AI/metadata/审计 |
| AWS [A12] | QuickSPICE/DirectQuery | Topic/enrichment/relations | No mixedmode/RLS/joins | Grain/currentdata/roles | Dataset/query/AI/治理 |

不是五Agent/ontology成熟度或accuracy榜。Native metric/context/author/user/data权限与openTextSQL责任分别验收。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千问数维护单位；A7800+70N/B23800+30N，400时各35800。不是token/API价格、金融ROI或模型SLA。

`A = 7800 + volume × 70; B = 23800 + volume × 30`

| 千问数维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 14,800 | 26,800 |
| 400 | 35,800 | 35,800 |
| 800 | 63,800 | 47,800 |

合成经营问数维护交点: **400** thousand question-maintenance units. 400是支持预算，不是模型accuracy、金融资格或nativeprice。

未跑Agent/model/SQL/DAX/ontology或处理保险客户数据；metric正确率/拒绝/来源/权限/region/language/P95待获准客户PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 保险经营purpose/metrics先批准
- [ ] Grain/period/currency/status/source合同
- [ ] Executablequery/metric版本
- [ ] Definition/context/bindingsowner
- [ ] GA/config/template/OntologyPreview分开
- [ ] PrepAIimport/trusted/evalonly/drift核
- [ ] Optionalgraph不默认复制instance
- [ ] Currentroles/RLS/CLS/requiredtool负测
- [ ] 语言/region/cache/export/consumer
- [ ] No金融actions/全价治理AI双跑

### 每日能力突破雷达（已核验与未核验分开）

FreshFabric12月11配置/模板/PrepAI与IQsource/optionalgraph、UC12月23semantics、SnowflakeapprovedOntologyPreview、GooglelookupContext与QuickTopic合同已核。[A1–A12] 不把官方名称变动说成12月26/27launch或模型bench。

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

> 面向保险经营/金融BI、DataAI/语义治理/identity团队；公开合同/合成预算，无真实金融或精算/核赔动作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
