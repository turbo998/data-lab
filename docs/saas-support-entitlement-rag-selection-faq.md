# SaaS客服问数选型 FAQ：当前套餐权益、文档读权与工单动作必须分别验证

> [English](saas-support-entitlement-rag-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/saas-support-entitlement-rag/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/saas-support-entitlement-rag/cards.zh-CN.html)
> 多租户SaaS客服的SQL+文档RAG参考与合成维护预算；不读真实客户/账户，不调用工单/账单操作，不跑模型或云benchmark，不认证租户隔离。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先用权威服务核当前tenant/user/plan/feature资格**：订单/订阅事实、客户可读文档、产品版本与ticket权限不能从一个tenant_id字符串或聊天历史推出。
- **Fabric+Foundry IQ适合既有Microsoft治理团队**：结构化Data Agent与检索分开；Search操作caller和document delegateduser是两层identity。[S1–S3]
- **Genie wholevolume、Cortex toolcontext与BigQuery agent角色各有边界**：Agent可答不证明所需权益/文档tool全部执行，也不表示结果可供该客户保存/分享。[S4–S8]
- **AWS ManagedKB与customer-managed路径不能套同一ACL合同**：原生权限/connector、manualfilters和vectorstore hybrid有不同scope。[S9][S10]
- **缺权益/证据或授权失败就明确HOLD**：不省用户token、不扩大filter或换高权principal求答案；问数/解释与实际改plan、退款、工单动作独立。

## 🎯 客户与架构师 Q&A

### Q1: SaaS客户问“我的套餐为什么不能用某功能”，架构先查什么？

可信应用后端验证登录身份/tenant映射，再由权威subscription/entitlement服务取当前plan、有效期、featureflag和允许操作；分析gold负责历史趋势和一致口径，不代实时业务资格。文档另按产品版本、当前读权、supportaudience与sourcepolicy筛选，避免拿内部升级指南或另一tenant的定制条款解释。最小必要事实与可读引用拼答案，缺源/陈旧/unknown明确待复核。Agent不从用户自报tenant_id、prompt文本、文档metadata或旧chat直接构造权限，也不自动更改套餐。

### Q2: Microsoft路径的两个token、GA/Preview与chunk权限怎么核？

FabricDataAgent按请求者只读selectedstructuredsources，不直接读PDF/DOCX/TXT，region/English/output也不同。[S3] Foundry IQ/Search2026-10-01已GA覆盖列明SharePoint/ADLS/Blob/pushACL；Purview/OneLake各自Preview或模型另核，不沿用全部Preview的旧说法。[S1][S2] Authorization授权Searchoperation，可是应用/MI；x-ms-query-source-authorization带delegateduser用于文档权限，不把两者、indexerprincipal或SaaSexternalidentity混为同角色。原始item与生成chunks需保留可信source/permission映射，任意文档字段不能充当grant。Directsearch/lookup/knowledgebase/MCP的合同不同，failedpermission不无token/高权回退。

### Q3: Databricks需要整个volume可读，是否可用folder过滤做tenant边界？

GenieChat结构化与Agentmode文件/MCP不同；fileanalysis要求managedvolume/currentuser READ VOLUME以及region/runtime/entitlements，挂载整个volume不能只挂subsetfolder。[S4][S5] 如果不同客户数据只有folder隔开但用户有全volume读权，应用filter不能直接认证native隔离；按获准volume/data产品分区或设计自己的受控retrieval合同，并做currenttenant/role负测。Index自动sync不是客户撤权SLA。Trustedassets只是作者核过逻辑，benchmark是evaluationonly，不让其伪装当前权益或质量分；问数不会直接维护subscriptionauthority。

### Q4: Snowflake或BigQuery代理能返回答案，为什么仍可能缺关键证据？

CortexAgents按各toolcontext执行，可无tool答generalLLM；top-level tool_not_accessible默认accept，named不可用有warning、discovered可能静默省略，reject也不预检所有custom/SQL/code。[S6][S7] 客服题必须显式要求currententitlement和获准policy证据，缺少时HOLD，不能因为最终自然语言流畅就说已核权益。BigQueryagent create/edit/chat/view与data/日志角色独立，servicewriter对logdataset权限不授客户读源data。[S8] 两条路径的实际tenant身份、semantic/query、保存回答和操作tool分别核。本参考只启用只读解释，不宣称所有nativeAgents intrinsically只读。

### Q5: Bedrock ManagedKB和自己搭pgvector/搜索，权限责任怎么选？

BedrockManagedKB提供列明connector与原生ACL过滤（WebCrawler例外）、SmartParsing/Gateway/observability；customer-managedKB让你控制store/ingest，但不自动拥有同样nativeACL。[S9] Manualmetadatafilters有operator/reservedfields与store条件，HYBRID也依赖支持store和filterabletextfield，chunk上限不等最终结果数。[S10] 自建Postgres/独立vectorstore路线可复用现有team，但可信tenant/currentidentity、源ACL、derivedchunk、citationlookup、cache与revocation都由应用合同保障，不能让LLM自由生成authfilter。先过隔离与证据门禁，再比较运维/成本，不按“开源免费”选。

### Q6: PoC/TCO怎样比较，工单动作如何安全落地？

用获准synthetic/脱敏support案例核tenant/role/plan变更、产品版本、缺tool/warning、sourceACL多grant/更新、lookup/citations、wholevolume、cache/chat/export与region/consumer；缺权益不得猜，授权失败无高权fallback。CanonicalSQL、允许文档和coreentitlement一致，实际ticket action要独立用户意图、最小toolscope、idempotentreceipt/审批，不能只靠chat回复。模型答案质量、召回及P95需同获准问题集真实运行，本研究未知。合成支持A3600+30N/B15600+10N，N600千维护单位各21600；真实价另含ingest/index/embedding/query/AI、identity/log/审计/人工、BI与迁移双跑。

## 🧭 架构、决策树与时序

可信app身份→权威currententitlement与allowedqueryfacts；docs/chunks另按currentACL/产品版本检索；答案与citation/cache受审；ticket/subscription动作独立authority/receipt。

```mermaid
flowchart TD
 A[SaaS客服问题] --> I[可信tenant/user和currententitlement]
 I --> P{资格/来源已核?}
 P -->|否| H[HOLD;不猜plan]
 P -->|是| S[允许structuredquery与documentretrieval]
 S --> R[Requiredtools/ACL/version/citations]
 R --> C{证据完整且当前可读?}
 C -->|否| E[明确unknown/error;无高权回退]
 C -->|是| Q[Scopedreadonlyanswer]
 Q --> T{需要业务动作?}
 T -->|是| W[独立获准ticket/plan流程]
 T -->|否| L[Currentcache/log/retention]
```

```mermaid
flowchart LR
 U[Trustedappuser/tenant] --> E[Currententitlementauthority]
 U --> I[Query/documentidentity]
 E --> F[Allowedfacts]
 I --> F
 I --> D[ACL/versioned docs/chunks]
 F --> A[ReadonlyAgentcomposition]
 D --> A
 A --> C[Scopedcitations/cache/log]
 A --> R[Separateactionapproval]
 R --> P[Ticket/planauthority receipts]
 X[Unknown/toolerror/revocation] --> H[HOLD]
```

```mermaid
sequenceDiagram
 participant U as Trustedapp
 participant E as Entitlementauthority
 participant Q as Querytool
 participant D as Retrievaltool
 participant A as Answerreview
 U->>E: Verifiedtenant/user/currentrequest
 E-->>U: Currenteligibility orunknown
 U->>Q: Approvedcurrentdatascope
 U->>D: Delegatedidentity/allowedversion
 Q-->>A: Facts/errors
 D-->>A: Readablecitations/errors
 A-->>U: Scopedanswer orHOLD
 Note over U,A: No identityfallback orautomaticbusinesswrites
```

![SaaS支持：权益、读权、证据与动作分开](enterprise-data-ai-20261226/saas-support-entitlement-rag/architecture.zh-CN.svg)

**身份/权益authority、源读权、nativeAgent/tool、保存答案及业务动作不同；未知/HOLD不换subject求green。**

## 📊 平台与架构选型矩阵

| 组合 | 结构化/文档 | 身份合同 | 运维边界 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric+Search [S1–S3] | StructuredAgent+retrieval | Caller vsdelegateduser | API/ACL/chunk/sync/Preview | Currentplan/source/token/lookup | Capacity/index/AI/identity |
| Databricks [S4][S5] | Chat vsAgentfiles/MCP | UC/currentuser/volume | Wholemanagedvolume/region/skip | Tenantpartition/READ VOLUME | Compute/parse/index/AI |
| Snowflake [S6][S7] | Analyst+Search/tools | Tool-specificcontext | Accept/warnings/omissions | Requiredevidence/noLLMguess | Warehouse/search/AI/log |
| Google [S8] | Agenttables+customRAG | Agent/data/logroles | Customdocs/consumer独立 | Currenttenant/logvisibility | Query/AI/retrieval/治理 |
| AWS [S9][S10] | Managed/customKB+SQL | NativeACL vsmanualscope | Connector/hybrid/filter限制 | Tenant/plan/ACL/parentchunks | Ingest/store/model/identity |

不是同Agent、同identity或租户隔离认证榜；当前套餐authority与SQL/RAG/保存答案/业务action必须分别验证。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千support维护单位；A3600+30N/B15600+10N，600时各21600。不代表token/API价格、召回、客服省时或业务SLA。

`A = 3600 + volume × 30; B = 15600 + volume × 10`

| 千support维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,600 | 16,600 |
| 600 | 21,600 | 21,600 |
| 1,200 | 39,600 | 27,600 |

合成support维护交点: **600** thousand support-maintenance units. 600仅维护预算，不是tenant上限、模型精度或nativeprice。

未跑真实Agents/检索/identity/tenant测试或工单动作；当前权益/ACL完整性/召回/答案质量/P95未知，须获准客户PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 可信tenant/user映射不来自prompt/docs
- [ ] Currentplan/featuresauthority独立
- [ ] SQL/RLS与documentACL当前读核
- [ ] Searchcaller/delegatedsubject分开
- [ ] Trustedchunk/source/permission映射
- [ ] Geniewholevolume/region/entitlements核
- [ ] Cortextoolwarnings/requiredscopeHOLD
- [ ] Managed/customKB合同与filters核
- [ ] Cache/chat/log/export/citation负测
- [ ] 业务动作获准scope/receipt/完整TCO

### 每日能力突破雷达（已核验与未核验分开）

FreshSearch12月17/11页面明确2026-10-01列明ACLGA与Purview/OneLake不同；Genie12月23wholevolume/currentuser、Cortex缺tool和AWSManagedKB nativeACL合同已核。[S1–S10] 未确认12月26/27launch或租户/模型benchmark。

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

> 面向SaaS support/product、DataAI与identity/governance团队；公开合同/合成预算，无客户账户或业务写回。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
