# SaaS 嵌入式问数 FAQ：readonly Data Agent 不等 parent tools、tenant身份或工单写权

> [English](saas-data-agent-tool-boundaries-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/saas-data-agent-tool-boundaries/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/saas-data-agent-tool-boundaries/cards.zh-CN.html)
> 多租户经营问数与工单action分离的参考架构、合成预算；没有真实用户/token/客户、nativeAgents/SQL/MCP/tools/工单写入或权限验证。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Business目的与tenant/currentreader先可信绑定**：appauth、source/query、Agentmanagement、model/tools、ticketaction与审批身份不同。
- **Readonly child不等readonly parent**：问数结果可解释，创建工单/发通知/退款/导出是独立authority，不由自然语言自动继承。[T1–T7]
- **FabricSPN支持限定ALM**：不能因为管理/部署可用就假定任意consumer非ALMquery可用；actualentry/currentuser/region另验。[T1][T2]
- **五平台入口/管理/read/执行合同不同**：Genie模式、AnalystSQLnotdataset、BQroles/QuickRLS、openSQL权限各核。
- **Denial/unknown不宽角色fallback**：tenant/reader/source/coverage/cache/history不明HOLD，只有获准actionpayload与审计批准才能调用写tool。

## 🎯 客户与架构师 Q&A

### Q1: SaaS用户问“本租户留存下降，帮我开工单”，最小信任链是什么？

可信appauth绑定tenant、currentreader、授权scope/purpose；自然语言/网页/检索文档不自己声明tenant、sourcegrant或toolauthority。问数服务用获准metric/source/as_of/coverage返回readonlyevidence；parentorchestrator只解释，工单创建另核targettenant、字段/收件人/数据最小化、actorauthority、approval/idempotency/audit/实际receipt。App/publisher/sourceETL/query/model/childAgent/action身份分离，结果引用/Cache/history绑定tenant/reader/获准scope与source/policy/version。ReadonlySQL或childguardrail不证明parent写tool、export或logs都readonly；未处理实际token/工单。

### Q2: 五平台原生入口能否沿用一个serviceprincipal或权限wrapper？

不能。FabricDataAgentcurrentuser/sourceRead/readonly、English/region/consumer与ALMSPN限定不同，sourcecontrol文档不支持将ALMSPN推为任意非ALMqueryidentity；published不授data。[T1][T2] GenieChatstructured/AgentfilesMCP、UC/trusted/context与consumer不同，tools/nativeidentity需实际版本验证。[T3] CortexAnalyst返回SQL/text/suggestions，APIcaller与queryexecution/sourceSELECT及parenttools分别核。[T4] BQAgentCreator/Owner/User、source/knowledge/logroles与currentcaller/publish/billing不同，Quicktopicsdataset/modes/owner-viewer/RLS另管。[T5][T6] OpenSQL最低DBpermission必须真实约束，LLMchecker/prompt/retry/HITL不是独立databoundary。[T7] 不假设所有consumer同SPN/OBO/managedidentity支持，缺实证HOLD。

### Q3: PoC怎样验证tenant隔离、错误路径与action成本？

获准synthetic/脱敏同tenant/metric/source数据核真实entry→trustedauth→queryreader→scope/policy→currentresults，测tenant不匹配、permission拒绝/过期/未知、history/cache串context、缺source/coverage、unexpectedtools、同问题/参数与region/language。Error不能retrybroader/unfiltered或用ownercache补读；readonlyrequest与actionapproval/repeat/receipt不同。Nativeidentity/isolation/latency/quality未实测，不填0/百分比榜。合成A18000+22N/B28000+2N在500千tenant支持单元各29000美元，非native费/ROI；完整成本含query/BI/AI/SDK/gateway/log/cache/治理/复核/actions/迁移双跑，客户批准后才生产。

## 🧭 架构、决策树与时序

Trustedappauth/tenant→approvedreadonlyquery→currentevidence→parentreview→独立actionapproval/target→toolreceipt。

```mermaid
flowchart TD
 A[Trustedtenant/auth] --> R[Currentreader/scope]
 R --> Q[Readonlyquery/evidence]
 Q --> V{Rights/source/coverage明确?}
 V -->|否| H[HOLD;不broaderfallback]
 V -->|是| P[Parentreview]
 P --> D{Action有独立authority/approval?}
 D -->|否| E[Explainonly]
 D -->|是| T[Approvedtarget/payload/toolreceipt]
```

```mermaid
flowchart LR
 A[Appauth/tenant] --> R[Queryreader]
 R --> Q[ReadonlyDataAgent]
 S[Approvedsource/metric] --> Q
 Q --> E[Currentevidence]
 E --> P[Parentreview]
 I[Separateactionidentity/approval] -.-> P
 P --> T[Scopedtickettool]
 T --> L[Actualreceipt/audit]
 C[Tenant/cache/history/policy] -.-> E
```

```mermaid
sequenceDiagram
 participant U as Appuser
 participant Q as Readerquery
 participant P as Parent
 participant T as Actiontool
 U->>Q: Trustedtenant/currentreader
 Q-->>P: Evidence或denial/HOLD
 P-->>U: Explain/requestapproval
 U->>P: Independentactionapproval
 P->>T: Approvedtarget/payload
 T-->>P: Actualreceipt
 Note over U,T: Norealtoolcall;readonlychildnotparentauthority
```

![SaaS问数：currentreader与parent action分层](enterprise-data-ai-20261226/saas-data-agent-tool-boundaries/architecture.zh-CN.svg)

**Appauth/tenant、ALM/publisher/queryreader、model/child/parenttools、cache/exports、工单写权与审批收据不同。**

## 📊 平台与架构选型矩阵

| 组合 | Read入口 | Management/consumer | Tools/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [T1][T2] | Currentuser/readonly | ALMSPN限定/published | Parentaction独立 | Entry/reader/region | CU/query/AI/治理 |
| Databricks [T3] | UC/Geniemode | Context/consumer | FilesMCP/mode需验 | Identity/scope/tools | Query/AI/ops |
| Snowflake [T4] | Analyst/SQLexecute | API/sourceSELECT | Parent不自动readonly | Reader/results/target | Query/AI/gateway |
| Google [T5] | Currentcaller/source | Owner/User/logknowledge | Publish不授data | Roles/consumer/cache | Query/AI/logs |
| AWS/Open [T6][T7] | RLS/DBpermissions | Dataset/appreader | Prompt/checker非边界 | Tenant/tools/errors | BI/model/guards |

非nativeauth/isolation/quality/price排行榜；入口与管理身份须实际PoC，不泛化serviceprincipal支持。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月，N千tenant支持单元；A18000+22N/B28000+2N在500时各29000。非nativeprice/ROI。

`A = 18000 + volume × 22; B = 28000 + volume × 2`

| 千tenant支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 20,200 | 28,200 |
| 500 | 29,000 | 29,000 |
| 1,000 | 40,000 | 30,000 |

合成SaaStenant支持交点: **500** thousand tenant-support units. 500不是isolation/quality/rights/latency或price证据。

没有实际tenant/token/Agents/SQL/MCP/action；identity/isolation/quality/region/fullquote待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Trustedauth/tenant/purpose
- [ ] ALM/publisher/reader/action分离
- [ ] Currentsource/metric/policy
- [ ] Actualconsumer/region/language
- [ ] Cache/history/exports/logscope
- [ ] Denial/unknown/不broadfallback
- [ ] Readonly与actionapproval
- [ ] Target/payload/idempotency
- [ ] Actualreceipt/audit/retention
- [ ] Fullquote/无native认证

### 每日能力突破雷达（已核验与未核验分开）

FreshFabriccurrentuser与ALMSPN限定、GenieChat/AgentfilesMCP、Cortexgeneration/execution、BQroles/QuickRLS与SQLtutorial边界。[T1–T7] 未调用native身份或tool。

### Sources / 来源

- **[T1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshcurrentuser/readonly/sourceRead/Purview/consumerintegration/history/English/region;childreadonlynotallparenttools.; accessed 2026-12-27.
- **[T2] [Fabric Data Agent ALM](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-source-control)** — FreshPreview/SPNALMonlynototherfeatures/publishedconsumer/workspace/stages;noquerySPN assumption.; accessed 2026-12-27.
- **[T3] [Genie agents](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshChatstructuredvsAgentfilesMCP/UC/context/trusted/evalonly/modes/consumers;toolscopeandactualidentitymustqualify.; accessed 2026-12-27.
- **[T4] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshSQL/text/suggestions/APIcaller/queryexecution/sourceSELECTseparate;notallorchestratorsreadonly.; accessed 2026-12-27.
- **[T5] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — FreshCreator/Owner/Editor/Viewer/User/source/knowledge/log/currentcaller/billing;publishnotdatagrant.; accessed 2026-12-27.
- **[T6] [Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — Freshdataset/owner-viewer/RLS/modes/relationships;notappwriteauthority.; accessed 2026-12-27.
- **[T7] [SQL Agent tutorial](https://docs.langchain.com/oss/python/langchain/sql-agent)** — FreshgeneratedSQL/minimumdatabasepermissions/check/retry/HITL examples;LLMcheckerreadonlypromptnotsufficientboundary.; accessed 2026-12-27.

> SaaSData/AI/BI、app/identity与tenant/工单业务owner；public/synthetic，无token/客户信息。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
