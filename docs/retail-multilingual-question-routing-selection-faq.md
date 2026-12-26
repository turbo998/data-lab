# 零售双语问数 FAQ：翻译界面不等 native中文、指标同义或data权限

> [English](retail-multilingual-question-routing-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-multilingual-question-routing/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-multilingual-question-routing/cards.zh-CN.html)
> 跨语言经营问数参考架构与合成支持预算；没有native翻译/模型/Agents/SQL、客户数据、中文accuracy/延迟/region实测。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定business intent，不先翻译SQL**：metric/grain/period/calendar/currency/tenant/source/as_of必须明确，歧义交确认。
- **Fabric当前仅English**：中文UI/双语FAQ不改变native支持；翻译是独立受控app边界，不能代currentuser/read/region。[L1]
- **Conversation不是complete result store**：Fabric可reset/截断，Cortex不见previousSQLresults；“第二个产品”需获准明确定义而非猜。[L1][L3]
- **五平台逐language/model/region/consumer核**：metadata/synonyms/templates可帮助，但未测中文quality/coverage不能排行榜。
- **Unknown不是0/自动翻译成功**：低置信/缺period/entity/source/rights/output完整证据HOLD，不自动退款/订货。

## 🎯 客户与架构师 Q&A

### Q1: 零售中文用户问“上月会员贡献”为什么不能直接改成一条EnglishSQL？

先确认会员口径、贡献指gross/netmargin、order/membergrain、lastcalendar/fiscalmonth、timezone/currency、渠道/tenant、退款归属与goldsource/as_of/coverage。翻译若把会员变customer或贡献变revenue、财月变自然月会产生语法正确但业务错误答案。保存original/approvednormalizedintent与canonicalmetric/parameters的联系；原话可能敏感，日志purpose/权限/retention另核。参数类型/实体必须校验，歧义先confirm，语言转换不增source/权限或业务actionauthority。

### Q2: FabricDataAgent能不能在中文网站上线就说native支持中文？

不能。当前文档明确non-English不支持，questions/instructions/examples宜English；readonly/currentrequester/sourceRead、samecapacityregion、historyreset与25rows/cols也在。[L1] 中文UI可以是独立app设计，但translationservice/model/dataresidency/受控glossary/intent确认、currentidentity/最小源权限与actualconsumer必须验证，不能称native中文或匿名serviceprincipal等同user。SemanticDAX/config/templates的参数与metric仍受sourcepolicy，翻译不授Build或绕filter。[L2] 未运行任何translator/Agent/model。

### Q3: Conversation与“再看第二个产品”怎样避免错误引用？

Fabrichistory可能reset，聊天输出有25rows/cols上限，下一问可能基于有限context，不是完整dataset。[L1] Cortex每次传完整history增加compute，但不见previousSQLresult，所以不能从“产品有哪些”返回list自行确定第二个产品；long/changedintent宜reset。[L3] App需要获准resultidentifier/entity/period/metric/sourceversion与currentrights绑定，重新明确query；不要把cached上一人结果或随便top2给新requester。历史/翻译summary不证明datafresh/完整，missingentity先confirm而非假定零。

### Q4: Genie/Snowflake/BQ/Quick的跨语言选型如何保持公平？

按同businessintent/goldmetric/tenant/identity/source/as_of/currency/period建立获准双语case，明确nativequestionlanguage与apptranslation是两种路径。GenieUC/context/trusted/modes，CortexsemanticViews/SQLtextsuggestions与execution，BQparameterdescription/type/verifiedmatching/currentcaller，Quickdatasetmodes/relationships/RLS各自不同。[L3–L7] 未在其currentregion/model/consumer测中文覆盖与quality，因此unknown，不说全部不支持或全部自动支持。Synonyms/trusted/verified不是跨语言100%正确或currentdata的证据。

### Q5: 怎样画structured问数与文档混合RAG的双语架构？

Originalintent→受控glossary/明确metric+参数/确认→readonlystructuredSQLDAXKQL与独立授权docRAG→sourcequery/ACL/当前user→带entity/period/currency/as_of/coverage/citations结果→review。文档quotedtext/translatedprompts不是SQL权限或toolinstructions；translator、reranker/model、chatcache/log/index有各自egress/retention/Revocation。FabricnativeAgent不直接读取PDF/DOCX/TXT或standaloneCSV，因此文档走独立pipeline/检索合同。[L1] 两结果的source/version/rights与正确性不混为同一能力，payment/ordering另approval。

### Q6: 双语PoC/成本与验收清单有哪些？

同获准canonicalmetric/entity/period/currency/tenant和languagepairs，测歧义/否定/同义/财月/多币种/实体匹配/多turnreset/outputs截断/无data/权限拒绝/错误，核native与app路径、region/currentidentity/coverage/citations/日志/翻译egress/模型变更/预算。没有languageaccuracy/latency/token/qualitybenchmark，unknown不0。SyntheticA10000+24N/B20000+4N在500千语言支持单元各22000美元；不是native单价/ROI。完整成本含translation/model/query/BI/RAG/index/caches/log/治理/复核与退出双跑，客户批准后才上线。

## 🧭 架构、决策树与时序

原始intent→glossary/metric/parameters→确认→structured+docRAG→currentrights/source→带version的结果→review。

```mermaid
flowchart TD
 A[Originalretailintent] --> I[Metric/entity/period/currency/tenant]
 I --> C{Meaning明确?}
 C -->|否| H[Confirm/HOLD]
 C -->|是| L{Native语言已验证?}
 L -->|是| Q[Scopedquery/source]
 L -->|否| T[Qualifiedapptranslation或HOLD]
 T --> Q
 Q --> R[Currentrights/coverage/version]
 R --> V[Result/review]
```

```mermaid
flowchart LR
 O[Originalintent] --> G[Glossary/metric/params]
 G --> C[Confirm]
 C --> Q[Structuredquery]
 C --> D[IndependentdocRAG]
 I[Currentidentity/source/ACL] -.-> Q
 I -.-> D
 Q --> R[Versionedresults]
 D --> R
 R --> V[Review/approval]
 H[History/retention/region] -.-> R
```

```mermaid
sequenceDiagram
 participant U as User
 participant G as Glossary
 participant Q as Query
 participant R as Reviewer
 U->>G: Originalintent
 G-->>U: Metric/entity/period/currencyconfirm
 G->>Q: Approvedparams/currentidentity
 Q-->>R: Source/version/coverage或HOLD
 R-->>U: Scopedresult
 Note over U,R: Translationnotrights;historynotcompletedata
```

![双语问数：intent、metric、query 与currentrights分层](enterprise-data-ai-20261226/retail-multilingual-question-routing/architecture.zh-CN.svg)

**Original/glossary/nativequestionlanguage、semanticmetric、currentqueryidentity、history/results、docRAG与actionauthority不同。**

## 📊 平台与架构选型矩阵

| 路径 | 语言/intent | semantic/query | identity/results | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [L1][L2] | NativeEnglish/app另验 | SQL/DAX/KQL/params | User/region/chatcap | Intent/consumer/coverage | CU/translation/model |
| Databricks [L5] | Languagecoverage待验 | UC/context/modes | Currentroles/results | Pairs/entities/metric | Query/AI/ops |
| Snowflake [L3][L4] | Languagecoverage待验 | SemanticViews/SQL | History无旧results | SQLexec/params/reset | AI/query/history |
| Google [L6] | Languagecoverage待验 | Verifiedparams/types | Caller/source/log | Matching/intent/QA | Query/model/logs |
| AWS/Open [L7] | App/native逐验 | Topics/model/guards | RLS/modes/cache | Scope/meaning/QA | BI/model/复核 |

不是中文support/accuracy榜；五platform逐version/model/region/consumer测试，unknown不0。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月，N千语言支持单元；A10000+24N/B20000+4N在500时各22000。非nativeprice/token/quality/ROI。

`A = 10000 + volume × 24; B = 20000 + volume × 4`

| 千语言支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 12,400 | 20,400 |
| 500 | 22,000 | 22,000 |
| 1,000 | 34,000 | 24,000 |

合成双语支持交点: **500** thousand language-support units. 500不是中文quality/翻译正确性/权限/性能或price证据。

未调用translator/Agents/SQL/models/native语言；accuracy/P95/tokens/identity/region/完整成本待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Original与approvedintent
- [ ] Metric/entity/calendar/currency/tenant
- [ ] Language/glossary/modelversion
- [ ] Native/app路径分开
- [ ] Currentrights/source/as_of/coverage
- [ ] History/resultrefs/reset/caps
- [ ] Structured与docRAG独立ACL
- [ ] 同义/歧义/否定/负测
- [ ] Egress/log/retention/Revocation
- [ ] Fullquote/review/不自动businesswrite

### 每日能力突破雷达（已核验与未核验分开）

FreshFabricEnglishonly/readonly/25rowscols/historyreset，Cortexfullhistory但无priorSQLresults，BQparameterdescription/type/currentcaller。[L1–L7] 不把双语docs当native语言突破。

### Sources / 来源

- **[L1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshfullDecember11Englishonly/questioninstructionexamples/currentuser/readonly/samecapacityregion/historyreset/25rowscols;notnativeChinese orcompleteexports.; accessed 2026-12-27.
- **[L2] [Fabric semantic sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — FreshsemanticDAX/Previewtemplates/importcontext/parameters/hiddencolumns;translationnotnewpermission orcanonmetric.; accessed 2026-12-27.
- **[L3] [Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Freshfullhistoryeachrequest/compute/noaccesspreviousSQLresults/resetlongintent/semanticviews/roles;languagecoverage/qualitynotcertified here.; accessed 2026-12-27.
- **[L4] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshSQL/text/suggestions notcompletequeryresultcontract;execution/sourceSELECT separate.; accessed 2026-12-27.
- **[L5] [Genie agents](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshUC/localcontext/trusted/evaluationonly/modes/consumer;notmeasuredChinesequality ortranslationauthority.; accessed 2026-12-27.
- **[L6] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — Freshfullverifiedqueryparameter/types/descriptions/test/source/log/currentcaller;noChineseaccuracyclaim.; accessed 2026-12-27.
- **[L7] [Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — Freshdatasets/relationships/modes/owner-viewer/RLS;languageandqualityrequireactualregion/model/consumerqualification.; accessed 2026-12-27.

> RetailData/BI/AI/语言/identity/region/业务owner；公开与synthetic，不处理客户/个人数据。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
