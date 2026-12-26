# 投研混合问答 FAQ：结构化指标与财报 RAG 必须对齐期间、币种、版本和读权

> [English](financial-hybrid-answer-evidence-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/financial-hybrid-answer-evidence/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/financial-hybrid-answer-evidence/cards.zh-CN.html)
> 公开财报/获准经营指标的结构化问数+文档RAG架构与合成预算；没有实际投研/客户资料、SQL/模型/索引/交易运行或投资建议。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **结构化gold负责受审指标，RAG负责说明/出处**：收入/利润/同比的grain、currency/period、restatement与source/as_of必须明确，不让quote代计算。
- **同一句答案绑定两套evidence**：SQLDAX/queryresult与DocID/parent/chunk/version/hash/citation、identity/policy/coverage不同，缺任一HOLD。
- **五平台入口不是一个同snapshot/权限产品**：Fabricstructured+独立Search，Genie+AISearch，AnalystSQL+Search，BQquery+独立RAG，AWSquery+KB各核。[H1–H10]
- **Sourcepolicy不能一概当index/currentreaderpolicy**：ABAC派生、owner-rights、ACLrefresh、cache/history/retention和consumer另审。
- **Conflict不以新timestamp/向量score自动裁决**：期间/单位/修订不同先复核，未测quality/P95/citations/ROI不填0，交易authority独立。

## 🎯 客户与架构师 Q&A

### Q1: 投研问“上季收入为何下降”，结构化与RAG各回答什么？

先固定issuer/legalentity/shareclass、consolidatedscope、quarter/fiscal/calendar、currency/unit、gross/net、restatement、同比/环比和approvedsources/as_of。Gold/canonicalSQLDAX提供受审指标与计算；RAG提供对应报告版本的管理层说明/风险/脚注和citation，不让相似chunk或LLM自己补财报数字。Original/approvedintent、query/schema/metricversion与DocID/source/hash/parent/chunk/ACL/coverage同答案绑定。缺来源/权限/完整/期间币种不猜0；冲突先showevidence/复核，不自动给投资/交易建议。

### Q2: 五平台怎么搭两路证据，尤其queryreader与索引身份？

FabricDataAgent当前readonly/currentuser/English/structured、不直接PDFDOCXTXT，SearchdocRAG独立合同；schemaRead与realquery/read、sameRegion/chatcap另核。[H1–H3] GenieChatstructured/AgentfilesMCP与UC、AISearchDeltaSync/Direct/derivedABAC分别管，sourceABAC不自动applyindex。[H4–H6] CortexAnalyst返回SQLtextsuggestions，执行/sourceSELECT另管，CortexSearchowner-rights/materialization/refresh不等当前readerRLS。[H7][H8] BQparams/currentcaller/roles与独立docRAG、AWSstructuredquery与KBdirect/source同步各有scope。[H9][H10] 不能借宽index/ownercache补reader被拒的内容；two-sourceauthority/period/version与source/derived/cache生命周期分别验。

### Q3: 混合答案发生冲突、数据迟到或报告更正时如何PoC/TCO？

Buildapprovedquestion/metric/query与DocID/version/period/currency/ACL集合，核sourcecomplete/as_of、restatements、tables/chunks变更/删除、negativepermission/identity、index覆盖/lag、citation对应原文、conversation/cappedresult、summary/cache/retention/Revocation、parenttools与humanapproval。新uploadtimestamp不等新财报期或允许读，vectorrank/verifiedquery不证明businesscorrect；冲突HOLD且记录两套evidence，不平均/选择看起来合理值。没有nativefinancialaccuracy/latency/token/quality/citationbenchmark。SyntheticA11000+26N/B22000+4N在500千证据支持单元各24000美元，非nativeprice/ROI；全价含query/BI/AI/embedding/search/index/egress/caches/log/治理/复核/双跑，reader/region/报价待客户PoC。

## 🧭 架构、决策树与时序

Approvedintent→goldquery + approvedDocRAG→currentrights/source/period/currency/version→conflict/coveragegate→citedanswer/review；transactionauthority独立。

```mermaid
flowchart TD
 A[Financialintent] --> M[Issuer/metric/period/currency]
 M --> Q[Approvedgoldquery]
 M --> D[ApproveddocRAG]
 Q --> E[Rights/source/version/coverage]
 D --> E
 E --> C{Evidence一致且当前可读?}
 C -->|否| H[HOLD/showconflict]
 C -->|是| R[Citedanswer/review]
 R -.-> T[Noautomatictrade]
```

```mermaid
flowchart LR
 I[Approvedintent] --> Q[Gold/canonicalquery]
 I --> D[Docs/parent/chunks]
 Q --> E[Queryevidence]
 D --> C[Citationevidence]
 A[Currentidentity/ACL] -.-> E
 A -.-> C
 E --> V[Period/currency/version/coverage]
 C --> V
 V --> R[Conflictgate/review]
 L[Cache/retention/Revocation] -.-> R
```

```mermaid
sequenceDiagram
 participant U as User
 participant Q as Query
 participant D as Docs
 participant R as Reviewer
 U->>Q: Approvedmetric/period/currency/identity
 U->>D: Approveddocs/source/identity
 Q-->>R: Result/version/coverage
 D-->>R: Citation/DocID/version/ACL
 R-->>U: Evidence或conflict/HOLD
 Note over U,R: NojointSnapshotortreatmentauthorityassumed
```

![投研混合答案：query与document双证据合同](enterprise-data-ai-20261226/financial-hybrid-answer-evidence/architecture.zh-CN.svg)

**Queryresults、docchunks/citations、currentreader/source/derived/cache、sameperiod/version、conflict与businessauthority不同。**

## 📊 平台与架构选型矩阵

| 组合 | Structured | DocumentRAG | 权限/版本 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [H1–H3] | SQL/DAX/KQL | IndependentSearch | Currentuser/ACL/source | Period/coverage/consumer | CU/query/search/AI |
| Databricks [H4–H6] | Genie/UC/query | AISearch/DeltaDirect | SourceABAC≠index | Derivedrights/conflict | Query/index/AI |
| Snowflake [H7][H8] | AnalystSQL+execute | CortexSearch | Owner/read/source/refresh | Reader/versions/citation | Query/search/AI |
| Google [H9] | BQparams/query | IndependentRAG | Caller/source/log | Scope/currency/period | Query/RAG/logs |
| AWS/Open [H10] | Approvedquery | KB/source/direct | Sync/cache/identity | Source/ACL/versions | Query/model/index |

不是accuracy/citation/latency/price榜；没有native同snapshot或当前权限透传测试。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千证据支持单元；A11000+26N/B22000+4N在500时各24000。非nativeprice/quality/ROI。

`A = 11000 + volume × 26; B = 22000 + volume × 4`

| 千证据支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,600 | 22,400 |
| 500 | 24,000 | 24,000 |
| 1,000 | 37,000 | 26,000 |

合成投研证据支持交点: **500** thousand evidence-support units. 500不是accuracy/citation/rights/P95/price证据。

未运行SQL/Agents/models/index或客户投研数据；quality/citations/当前rights/region/成本待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Issuer/metric/grain/period/currency
- [ ] Goldquery/source/schema/version
- [ ] DocID/hash/parent/chunk/citation
- [ ] Currentreader/source/derivedACL
- [ ] Coverage/as_of/restatements
- [ ] Conflict/unknown/HOLD
- [ ] Index/cache/retention/Revocation
- [ ] 同问题集/permission负测
- [ ] Fullquote/AI/BI/消费者
- [ ] Review/无自动交易

### 每日能力突破雷达（已核验与未核验分开）

FreshFabricstructured/English/readonly/limits、Searchparent/ACL、Genie/AISearchderivedscope、AnalystSQL输出与CortexSearchowner、BQparams与KBsource生命周期。[H1–H10] 不是financialmodelbenchmark。

### Sources / 来源

- **[H1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshEnglish/read-only/currentuser/structuredSQLDAXKQL/semanticRead/notunstructured/25rowscols/region/history;notcompletefinancialRAG.; accessed 2026-12-27.
- **[H2] [Azure query-time document access](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — FreshDecember11caller/delegateduser/sourceACL/permissions/GAPreviewselectedflows;notallindexrefresh/currentrights/SLA.; accessed 2026-12-27.
- **[H3] [Azure index projections](https://learn.microsoft.com/en-us/azure/search/search-how-to-define-index-projections)** — Freshparent/child/chunks/permissionmapping/generatedkeys/deletionpolicy/refresh;notnativecrossenginejoins.; accessed 2026-12-27.
- **[H4] [Genie agents](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshUC/context/ChatstructuredvsAgentfilesMCP/trusted/evalonly/modes/consumers;notjointsnapshot/currentrightsquality.; accessed 2026-12-27.
- **[H5] [Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/create-ai-search)** — FreshDeltaSyncvsDirect/source/index/standard/betaFullText/targetQPSbest effort;notallnativeRAG/currentdataquality.; accessed 2026-12-27.
- **[H6] [UC ABAC](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — FreshsourceABACnotapplyAIindex/syncall/noqueryrowmask/refreshidentity/sharing;independentderivedscope.; accessed 2026-12-27.
- **[H7] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshSQL/text/suggestions;execution/sourceSELECTdistinct/notdatasetAPI.; accessed 2026-12-27.
- **[H8] [Cortex Search](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Freshowner-rights/refresh/source/TEXTkeys/dedup/materializedresults/lagbest effort;notautomaticreaderRLS.; accessed 2026-12-27.
- **[H9] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — Freshfullparameters/verifiedqueries/currentcaller/source/logroles/cost;notnativeallPDFRAG orsameSnapshot.; accessed 2026-12-27.
- **[H10] [Bedrock direct ingestion](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-direct-ingestion.html)** — FreshcustomvsS3/initialsync/directnotupdateS3/nextsyncoverwrite/no competingjob;notallsource/cache/permissionlifecycle.; accessed 2026-12-27.

> FinancialData/AI/BI、identity、document/metricowner与qualifiedreviewer；公开与synthetic，不处理内部材料。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/). No internal slides, raw customer data, or credentials are included.
