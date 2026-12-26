# SaaS 企业问数选型 FAQ：语义口径、SQL生成、执行身份与结果证据是四个合同

> [English](saas-question-to-sql-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/saas-question-to-sql-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/saas-question-to-sql-contract/cards.zh-CN.html)
> 多租户嵌入式经营问数与native/open-source架构比较、合成支持预算；没有实际tenant/LLM/SQL/数据库或平台quality/latency评测，不认证SQL安全或业务动作。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定客户问题与gold指标口径**：Net/Gross、grain/period/currency、tenant/keys/sourcecomplete、拒绝与解释需求，不能让LLM自行重定义metric。
- **Native适合已治理平台与受支持入口**：FabricDataAgent、Genie、CortexAnalyst、BQAgent、QuickTopic对scope/语义/生成执行/身份/consumer各有合同。[A1–A8]
- **CortexSQL返回不等结果，readonlytool不等parentagentreadonly**：APIcaller、queryuser、模型服务、数据roles和appauthority必须分别验。
- **OpenSource需要自担完整闭环**：LLMquerychecker不是权限边界；受审有限querytemplates/参数、readonly源角色、预算/限制/审计/身份与质量需要客户实现。[A9]
- **同问题集PoC后才能谈accuracy/P95/TCO**：没有本研究native/model运行，缺source/metric/rolesHOLD，不把顺畅答复当正确/可执行。

## 🎯 客户与架构师 Q&A

### Q1: SaaS问数为什么先freeze四类合同？

业务metric/语义解释问题；query生成选择SQL/DAX/KQL/模板；实际执行身份/源roles决定可读data；结果证据/sourceversion/完整性决定能否发布。固定tenant/currentidentity、Net-v-Gross/grain/period/currency/状态/keys、sourceowner/cutoff/纠正与canonicalqueries，不能一段prompt替代所有。Controlplane管理受审context/templates/version、权限/预算/审计，dataplane在nativeengine执行受限query并返回可溯源facts。Customerapp/parentagent能否写或调外部tools另有authority，DataAgentreadonly不自动传给全部父应用。

### Q2: FabricDataAgent+IQ什么时候比selfbuild更适合？

已有Fabricgold/PBI/KQL/ontology且English/samecapacityregion/readscope满足时先核nativeGA只读currentuser、最多5sources、聊天25rows/cols而非完整export，lakehousefiles要先成tables/unstructuredfiles不直接支持。[A1] AdvancedDAXGA、semanticconfig/templatesPreview、PrepAIimport/reimport/laterchanges/verifiedanswers不import不同；instanceindex当前依Q&A，文档承诺退休后replacement但新steps尚未写，不推断整个DataAgentretired。[A2] IQ定义/binding不代metric源或queryengine。Nativecontext/schema选择不授DataRead，不把model不能选/语言限制用selfbuild包装就说已验证；客户同问题集/权限/region/consumerPoC后选。

### Q3: Genie与CortexAnalyst怎样避免把trusted/SQLresponse当黄金结果？

Genieagent-local知识与UCmetadata不同，trustedasset是author验证logic，benchmarks只evaluation不训练context；Chatstructured与Agentfiles/MCP、subagentsBeta有scope区别。[A3] 同问题/相似问题的example/parameters/functions和nondeterminism不同，不能说所有responses确定。[A4] CortexAnalyst推荐SemanticViews、legacyYAML仍兼容，API/sourceSELECT/roles/regions与生成SQL/execution不同。[A5] RESTmessage可返回text/suggestions/sql，SQLblock不是结果dataset；applicationqueryexecution/currentuser/identity/RLS/预算与结果证据还要实现。[A6] 任何“verifiedqueryused”不冻结currentdata/roles或认证本研究accuracy。

### Q4: Google/Quick与OpenTextSQL怎样选，哪些scope容易混？

BQAgentCreate/Edit/Use、source/data/knowledge/logroles、publishedconsumer/billing与currentcaller不同，largejoins/AIfunctions/query频率影响cost，metadatainstructions不改source或授源权限。[A7] QuickTopic是datasets/semantic/relationships/currentRLS，SPICE/DirectQuery不能同Topic混、runtimejoin/grain/owner-viewer不同，不当任意SQLAPI。[A8] OpenFramework可自选模型/语言/queries/tools，但docs明确generatedSQL执行有风险、最小权限只能缓解；schema discovery/LLMchecker/retry/HITL不能代nativeRLS/CLS或SQL安全。[A9] Existingnativeassets够用先收敛，否则按自己可承担的identity/guard/context/质量/运营责任评估。

### Q5: Selfbuild的最小可落地queryguard怎样画，而不是regex安全承诺？

把少数受审问题先做closedquery_id→canonicalSQL+typedparameters；table/columns/joins由程序固定，tenant/currentprincipal来自可信backend，不来自prompt，日期/limit/currency/metric范围核。Unknown/out-of-scope转明确HOLD或human，不拼接用户table/SQL、不给工具宽writer。Native readonlysource roles/RLS/CLS、querybudget/timeout/row-limit/审核、sourceversion/trace与审计独立，LLMchecker是建议而非securitygate；如果要支持arbitrarygeneratedSQL需专门parser/validator、数据库能力和攻击/权限PoC，不能沿此有限template方案宣布通用SQL安全。这里没有DB/LLM执行或nativeidentity验证。[A9][A10]

### Q6: PoC/TCO怎样比较，哪些numbers现在不可填？

同获准synthetic/non-sensitive问题集核metric歧义/grain/period/currency/keys、canonicalSQL/DAX、sourcecomplete/版本、templates/parameters/matching、multi-turn/cappedoutputs、Genietrusted/evalonly、CortexSQL生成与executionroles、BQlogs/currentcaller、Quickmode/join、tenantnegative/error/expiredcontext、consumerRAG/exports与parenttools。SQLquality/accuracy/拒绝率、token/latency/P95、nativeprices与业务收益均未测，不填0或榜单。合成A9800+40N/B25800+8N在N500千问数支持单元各29800，非API费/accuracy。全价含gold/query/BI/nativeAI或selfbuiltmodel、context治理、guard/identity/审计、人力与双跑，报价unknown不排名。

## 🧭 架构、决策树与时序

Approvedquestions→goldmetric/context/templates→native或selfbuiltquerygen→currentidentity/readonlyengine→source/result证据→review；parenttools/写权独立。

```mermaid
flowchart TD
 A[Enterprisequestions] --> M[固定metric/source/tenant/拒绝合同]
 M --> N{Native平台/入口满足?}
 N -->|是| P[Nativeagent/语义/context]
 N -->|否| S[Selfbuild/受审scope]
 S --> T[Closedtemplates/readonlyroles/guards]
 P --> E[Currentqueryidentity/预算]
 T --> E
 E --> R[Canonicalresults/sourceversion/错误]
 R --> V{同问题集/权限/consumer已验?}
 V -->|否| H[HOLD;无accuracy猜测]
 V -->|是| B[Readonlyevidence;parentauthority独立]
```

```mermaid
flowchart LR
 Q[Approvedquestions] --> C[Goldmetrics/context]
 C --> G[Querygeneration/templates]
 I[Trustedidentity/readonlyroles] -.-> G
 G --> E[Nativeengine/execution]
 B[Budget/timeout/errors] -.-> E
 E --> R[Results/sourceversions]
 R --> V[Reviewedanswer]
 P[Parenttools/writeauthority] -.-> V
```

```mermaid
sequenceDiagram
 participant U as User
 participant A as Agent
 participant E as Engine
 participant O as Owner
 U->>A: Question/currentidentity
 O-->>A: Approvedmetric/context
 A->>E: Scopedquery/template
 E-->>A: Allowedfacts/errors
 A-->>U: Evidence/HOLD
 Note over U,O: SQLgenerationnotresultorparentauthority
```

![企业问数：语义、生成、执行身份与证据分层](enterprise-data-ai-20261226/saas-question-to-sql-contract/architecture.zh-CN.svg)

**业务metric/context、query生成、caller/executeidentity、结果完整/权限、consumer与parent写权不同。**

## 📊 平台与架构选型矩阵

| 组合 | 语义/上下文 | 生成/执行 | 身份/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | Gold/PBI/IQ/context | NativeSQLDAXKQL/templates | English/region/read/output | PrepAI/metric/consumer | CU/AI/BI/治理 |
| Databricks [A3][A4] | UC/agentknowledge | Trustedexamples/functions | Modes/source/currentroles | Nondeterminism/evalonly | Query/AI/context |
| Snowflake [A5][A6] | SemanticViews/legacy | SQLAPI/app执行 | API/source/queryroles | SQL/result/identity | API/query/治理 |
| Google [A7] | BQmetadata/instructions | Nativequeryexecution | Agent/data/logroles | Caller/source/versions | Query/AI/logs |
| AWS/Open [A8–A10] | Topics或自建context | Native/closed/arbitrary区别 | RLS/guard/readonly职责 | Scope/identity/quality | BI/model/guard/ops |

不是accuracy/SQLsecurity/latency榜；native5组合与open-selfbuild责任单独比较，只有同问题集实测才能定quality。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千问数支持单元；A9800+40N/B25800+8N，500时各29800。非API/token/nativeprice/accuracy。

`A = 9800 + volume × 40; B = 25800 + volume × 8`

| 千问数支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,800 | 26,600 |
| 500 | 29,800 | 29,800 |
| 1,000 | 49,800 | 33,800 |

合成问数运行支持交点: **500** thousand question-support units. 500不证明query正确、SQL安全、nativeprice或ROI。

未调用LLM/SQL/nativeAgents/真实tenant或parser，未验证nativeidentity或security；query/权限/质量/时效/报价待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Metric/grain/period/currency/tenant
- [ ] Approvedgold/sourcecomplete/version
- [ ] Canonicalcontext/templates/matching
- [ ] NativeGAvPreview/语言region/modes
- [ ] Genietrusted/evalonly/CortexSQL结果区别
- [ ] Trustedcaller/queryrole/readonly
- [ ] Budget/timeout/rowlimit/errors
- [ ] Source/result/negative/consumer
- [ ] Parenttools/writeauthority独立
- [ ] 同问题集sealedPoC/全quote

### 每日能力突破雷达（已核验与未核验分开）

FreshFabric12月11semantic/模板/Q&Areplacement说明、Genie12月23context/trusted/evalonly、CortexAPISQLblock、BQfullpagecaller/logs/roles、QuickTopic和openFramework风险说明。[A1–A10] 没有当天launch/模型bench。

### Sources / 来源

- **[A1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshDecember11GA/currentuser/readonlySQLDAXKQL/5sources/English/region/nofiles/25row-columncontext/ALM/PurviewPreview;notallparentagentreadonly/completeexports.; accessed 2026-12-27.
- **[A2] [Fabric semantic templates](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — FreshDecember11GAadvancedDAXvsPreviewauthoredtemplates/config/PrepAIimport/noverifiedanswers/futureeditsnotlive/Q&Aretire promisedreplacementpendingsteps;selectionnotpermission.; accessed 2026-12-27.
- **[A3] [Genie concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshDecember23knowledgeagent-local/UC/trustedlogic/evalonlybenchmarks/Chatstructured/AgentfilesMCP/subagentsBeta;notallmodes/sourcepermission.; accessed 2026-12-27.
- **[A4] [Genie query examples](https://docs.databricks.com/aws/en/genie-agents/tune-quality)** — FreshDecember23static/parameterized/functions/100instructions200snippets/nondeterministic/same-vssimilarquestion;notgoldendata/accuracybench.; accessed 2026-12-27.
- **[A5] [Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Freshsemanticviewsrecommended/legacyYAML/roles/sourceSELECT/regioninference/metadata andwarehouseexecution different;notallconsumeridentity.; accessed 2026-12-27.
- **[A6] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshAPIgeneratesSQL/text/suggestions/semanticinput/multiturn/auth;SQLresponse notresultdataset/applicationexecuteauthority.; accessed 2026-12-27.
- **[A7] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — FreshfullpageCreatorOwnerEditorViewerUser/data/log/API/billing/knowledge roles/currentcaller/instructionmetadata/automaticquerycost;notpublishedagentgrantsdata.; accessed 2026-12-27.
- **[A8] [Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — FreshSPICEvDirectnoMix/datasetsemantic/relationships/12dataset/instructions/ownersviewers/runtimeRLS;notSQLAPI/controlforentireAWS.; accessed 2026-12-27.
- **[A9] [LangChain SQL Agent](https://docs.langchain.com/oss/python/langchain/sql-agent)** — Freshschema/modelgen/check/correct/execute/humanloop/tutorialexplicitSQLrisk/leastpermissionsmitigate noteliminate;notLLMcheckersecurityproof.; accessed 2026-12-27.
- **[A10] [Fabric context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-context)** — Freshschema/routing/sourceinstructions/examples/topics/source-support;promptsnotdataauthority.; accessed 2026-12-27.

> SaaS Data/语义/BI/AI/identity/平台团队评审；公开/synthetic，无实际tenant/LLM/SQL或通用SQL安全认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
