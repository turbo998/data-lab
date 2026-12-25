# 保险经营问数选型 FAQ：语义上下文、当前权限和完整答案是三个独立合同

> [English](insurance-governed-data-agents-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/insurance-governed-data-agents/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/insurance-governed-data-agents/cards.zh-CN.html)
> 保险经营Data Agent架构与合成维护预算；未调用平台LLM、查询真实保单或做accuracy/token/latency评测。中文H5是离线规则，不证明native中文支持。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定费用/赔付/保费期间、口径、粒度和当前受众**：语义模型、ontology、glossary提供业务上下文，不把模型口头授权当source权限或报送批准。
- **Fabric Data Agent GA不等于所有配套GA或中文可用**：只读、source Read、五source/同region与25行列返回边界；config/templates和Ontology Preview独立。[A1–A3]
- **Genie的知识、trusted assets与benchmarks不同**：agent-local知识不修改UC；evaluation-only benchmark不作为上下文，Chat/Agent/file/Inspect/外部工具合同各核。[A4–A6]
- **Cortex Analyst、Search和Agent不共享同一执行合同**：defaultaccept可用剩余tools继续，discovered不可达资源可静默省略；成功回应不证明全部源已查询。[A7–A9]
- **BigQuery/AWS/native或开源都要测当前read、业务口径与覆盖**：SQL语法成功不代表正确denominator/期间，topic或agent共享不代替源权限，native指标资格也不免TCO/审计。[A10–A12]

## 🎯 客户与架构师 Q&A

### Q1: 保险管理层要问费用率/赔付率，为什么只给schema和一段prompt不够？

先明确已赚/已收保费、发生/已付赔付、费用类别、会计/业务日期、币种、粒度与版本，避免同词不同分母。把获准metrics、join与期间放语义层，ontology/词汇表用于共同业务上下文，当前source权限由数据平台执行。问题要求“全公司”而用户只有某区域权限时，不能把授权子集说成全公司。答案需带scope/as-of、定义、查询/文档出处和missing/partial状态；自然语言说明或语法成功不认证口径、权限、报送或个体赔付决定。

### Q2: Fabric Data Agent+IQ Ontology适合什么边界，哪些GA/权限不能混？

DataAgent当前GA，以requestinguser只读访问SQL/DAX/KQL；semantic查询Read不要求Build，但initial配置需Write，config/examples/templates是Preview。[A1][A2] 匹配template直接执行authoredDAX，并非再生成；PrepAI import切active配置且verifiedanswers不导入，后续模型改动不自动同步。Ontology也是Preview，用definitions/bindings/source-ownedDAX，非通用queryengine，instancegraph需opt-in；旧experience在2027-01-31退役。[A3] DataAgent目前不支持非英语或直接PDF/DOCX/TXT，五source、同capacityregion和25行列chatcap不能当数据全集；中文/跨region与docRAG需独立方案，不从GA推全面支持。

### Q3: Genie为什么不能把benchmarks、trusted asset和文件分析视为一回事？

当前GenieAgents原Spaces基于UC与agent-localknowledge；本地metadata不自动改UC。[A4] Trustedasset是author验证的参数化query/function逻辑，benchmark只是评测，Genie不把benchmarkquestions/SQL用于上下文。Inspect为PublicPreview，不替代口径与当前权限测试。Chat结构化与Agentmode多步/file/MCP不同；文件需整个managedvolume、READVOLUME、workspace/SQLentitlements和region/crossGeo资格，不能只挂某文件或默认externalvolume。[A5] Managers可读用户messages但非queryresults；no-training不等于无处理或所有transcripts私有。[A6]

### Q4: Cortex AgentHTTP成功，为什么还要核工具缺失和具体执行角色？

Analyst以SemanticViews/legacyYAML生成SQL，CORTEX角色、sourceSELECT、searchUSAGE各有要求；Search/custom/code/MCP不同执行context，不能用Agent权限一句盖住。[A7][A8] 无tools的Agent仍能generalLLM对话，不是查到accountdata。Defaulttop-levelorchestration.tool_not_accessible=accept可对namedcheckedtools警告后继续；discovered不可达tools可无警告省略。reject只覆盖prechecked types，SQL/custom/code仍可在运行时失败，不等全部工具ready。[A9] Client要处理warnings、实际queriedscope和latefailures，不能把partial答复发布成完整经营答案；切mode还要正确committedversion/defaultalias，不只编辑LIVE。

### Q5: BigQuery、AWS与开源怎样比较，是否“选项更多就更准确”？

BigQuery当前搜索证据显示SQL/GQL、selectedsources/currentpermission/VPC-SC与noDML/remotefunction，完整部署/隐私配置本班未验证。[A10] AWSQuickSightTopic最多12datasets，SPICE与DQ不混，joins/关系metadata和datasetRLS在runtime执行；owner改配置与viewer问数不同。[A11] 数量上限不是准确率或同一source粒度。开源自建可控制模型、SQL/RAG与UX，但要自己承担DBreadonly/curatedviews、当前身份、参数/timeout/审计、语义版本、覆盖和人审；框架querychecker不代替native授权，也不执行外部trace传敏感数据。[A12] 不用本篇合成工作台冒充五平台benchmark。

### Q6: 生产验收与TCO如何防止“回答漂亮但取错数”？

固定已批准问题、正确口径/期间/denominator、当前role正负访问、source缺失/latefailure、25行截断、template匹配/参数、same/crossregion与doc版本，记录真正executedqueries、sourcecoverage和responsewarnings。缺必要源时HOLD或明确partial，不补零/不从generalLLM猜经营金额；高影响报送/个体决定独立人审。预算含query/BI、AI、index/doc处理、semantic/ontology维护、model/Agent版本迁移、治理/审计/支持和权限回归。A/B200业务域交点只是合成维护假设，accuracy/latency/token数据不存在。

## 🧭 架构、决策树与时序

保险经营gold与获准metrics/ontology映射分层，query/RAG各用当前caller权限与specifictoolcontext。输出保留期间/版本/coverage/partial，人审报送/个体业务命令独立。

```mermaid
flowchart TD
 A[保险经营自然语言问数] --> B[冻结metric grain period caller]
 B --> C{已有获准语义/gold?}
 C -->|否| H[先建语义/版本与当前权限]
 C -->|是| S[选择nativeAgent或可运维自建]
 S --> Q[核GA/preview language region files与sources]
 Q --> P[Native当前read与每toolcontext]
 P --> V{必要source/querycoverage已知且完整?}
 V -->|否| X[HOLD或显式partial;不猜金额]
 V -->|是| R[返回metric/period/asof/query/citations]
 R --> B1[报送/个体决定独立人审]
 B1 --> T[实际权限/口径回归与完整TCO]
```

```mermaid
flowchart LR
 G[Approved insurance gold] --> S[Semantic metrics/ontology bindings]
 S --> Q[Current-authorized SQL DAX KQL]
 D[Approved document sources] --> R[Scoped retrieval with toolcontext]
 Q --> C[Coverage/period/version evidence]
 R --> C
 C --> A[Complete scoped answer or explicitpartial/HOLD]
 I[Caller nativepolicies language region tool warnings] -.-> Q
 I -.-> R
 A --> H[Separate human filing/individual decisions]
 V[Semantic/Agent defaultversion and regressions] -.-> S
```

```mermaid
sequenceDiagram
 participant U as Insurance reader
 participant A as DataAgent
 participant Q as Query orretrieval tool
 participant P as Data policy service
 participant R as Reporting reviewer
 U->>A: Question period currentidentity
 A->>P: Native access/configuredscope check
 P-->>Q: Permitted scope or denial
 Q-->>A: Actual results/queriedscope/warnings
 A-->>U: Defined metric/asof/coverage orpartial/HOLD
 U->>R: Separate approved reporting request
 Note over U,R: General knowledge or a successful response does not prove all sources queried
```

![保险问数：语义→当前授权→覆盖→受审答案](enterprise-data-ai-20261225/insurance-governed-data-agents/architecture.zh-CN.svg)

**业务语义、source权限、toolcontext、输出coverage与报送/个体业务权分开；本研究没有模型评测结果。**

## 📊 平台与架构选型矩阵

| 平台路线 | 语义与客户画像 | 当前read/toolcontext | GA/模式/范围 | 验收边界 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A3] | PBIsemantic/gold+OntologyPreview；M365团队 | Requestinguser/RLS；Read vsconfigWrite | DataAgentGA；Englishonly；5sources/同region | Templates/PrepAI/25行列不是全集 | Query/BI/AI/semantic/迁移/审计 |
| Databricks [A4–A6] | UC+agentlocalknowledge；数据/ML团队 | UserUC/READVOLUME；mode/tool另核 | Chat/Agent/files；Inspect/subagentsPreview/Beta | Bench不当context；wholevolume/geo/coverage | Warehouse/AI/files/index/curation/治理 |
| Snowflake [A7–A9] | SemanticViews/Analyst+Search/Agent | Role/SELECT/USAGE与toolcontext不同 | Defaultaccept/precheck/latefailures/versions | Warnings/发现省略/partial非完整 | Query/AI/search/tools/版本/审计 |
| BigQuery [A10] | Views/glossary/verifiedqueries；GCP团队 | Selectedcurrentpermission/VPC-SC | SQL/GQL；完整部署/隐私待核 | 不把搜索证据当actualbenchmark | Query/AI/semantic/隐私/支持 |
| AWS [A11] | QuickSightTopic/关系；AWS分析团队 | DatasetRLS at joins；owner/viewer不同 | 12datasets；SPICE/DQ不混 | 上限/joins不证明口径或accuracy | BI/query/AI/semantic/治理 |

开源见FAQ。Source/dataset上限不是accuracy或等价容量，semantic/ontology不替代授权，nativebench库和本架构研究也不同。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N获准经营业务域；自管context支持A=4800+100N，整合context支持B=16800+40N。仅维护假设，非模型/API/query价格或accuracy。

`A = 4800 + volume × 100; B = 16800 + volume × 40`

| 获准业务域N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,800 | 18,400 |
| 200 | 24,800 | 24,800 |
| 400 | 44,800 | 32,800 |

合成context维护交点: **200** approved business domains. 200只是维护算术；不是accuracy、sourcecap、模型质量或真实SKU阈值。

未运行nativeAgent/LLM或客户权限/指标评测；没有accuracy、token、latency或confidencedata，七卡是架构报告。


## 🛠️ 售前与生产落地 Checklist

- [ ] 冻结metrics/period/grain/denominator与版本
- [ ] Currentrole/source正负访问验收
- [ ] 分queryRead/configWrite与source共享
- [ ] GA/Preview/语言/region/file资格核
- [ ] Templates/参数/PrepAI/verifiedanswers回归
- [ ] Bench与knowledge/trustedassets分开
- [ ] 每toolcontext/precheck/latefailure处理
- [ ] 实际coverage/warnings/partial显式
- [ ] Agent默认版本/alias与语义同步
- [ ] 补query/BI/AI/index/curation/审计报价

### 每日能力突破雷达（已核验与未核验分开）

本班Fabric当前文档确认DataAgentGA但config/templates/OntologyPreview、Englishonly与region/source限制；旧Ontologyexperience2027-01-31退役。[A1–A3] Genie12月23说明Chat/Agent与eval-onlybench；Cortex当前defaultaccept与版本scope需核。[A4][A9] 未核到12月25/26launch或本研究accuracy突破。

### Sources / 来源

- **[A1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched:GA,requesting-user read-only SQL/DAX/KQL,Read not Build for semantic queries;five sources,same-capacity-region restrictions,non-English unsupported,files not direct sources,25-row/column chat cap. Sharing agent doesn't grant source access.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A2] [Fabric semantic source configurations](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Fetched:advancedDAX GA;source configs/example templates Preview and matching executes authored DAX;initialWrite to configure versusRead to query. PrepAI import switches active config,verifiedanswers excluded;modelQ&A retirement requires updated indexing settings.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A3] [Fabric IQ Ontology](https://learn.microsoft.com/en-us/fabric/iq/ontology/overview)** — Fetched:Preview;business definitions/bindings/source-owned DAX metrics;not general query engine or automatic instance-graph materialization. Current flexible entities/versions;old experience retiresJanuary31,2027.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A4] [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Fetched,updatedDecember23:formerlySpaces,UC plus agent-local knowledge store,read-only generated SQL;trusted assets versus evaluation-only benchmarks;Inspect PublicPreview,Chat versusAgent modes andBeta subagents differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A5] [Genie managed-volume analysis](https://docs.databricks.com/aws/en/genie-agents/volumes)** — Fetched:Agent mode only,entire managed volume,READVOLUME/workspace/SQL entitlements,region/cross-Geo;no external/MyFiles volumes. Supported file content isn't generic Chat capability.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A6] [Databricks AI trust](https://docs.databricks.com/aws/en/databricks-ai/databricks-ai-trust)** — Fetched:UC permissions,feature-specific data/residency/partner processing;Genie managers can view messages not queryresults. No-training isn't no processing or universal transcript privacy.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A7] [Cortex Analyst and Semantic Views](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Fetched:SemanticViews recommended;legacy YAML supported;Analyst roles/sourceSELECT/searchUSAGE distinct. Structured SQL generation/execution andcross-region qualification are separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A8] [Cortex Agents](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents)** — Fetched:Analyst/Search/code/custom/MCP tools have different execution contexts;no tools permits general LLM conversation,not account queries. Accuracy/citations not guaranteed;external tools use public internet.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A9] [Inaccessible-tool handling](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-inaccessible-tool-handling)** — Fetched:top-level orchestration.tool_not_accessible defaultaccept/reject/legacy;precheck only named checked types,discovery can omit inaccessible resources without warning;SQL/custom/code fail later. Versioned default spec needs committed version/alias change.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A10] [BigQuery Conversational Analytics](https://docs.cloud.google.com/bigquery/docs/conversational-analytics)** — Current official search:SQL/GQL,selected permitted sources,VPC-SC,no DML/remote functions;glossaries/verifiedqueries andprompt-data processing qualifications. Direct Google retrieval failed;full deployment/privacy/API support not tested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A11] [AWS Quick Sight Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.md)** — Fetched:up12 datasets,SPICE orDirectQuery notmixed in oneTopic,relationships/instructions anddatasetRLS at runtimejoins;Ownerconfig versusViewerquestions. Product current docs use AWSQuick/QuickSight names.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[A12] [Open-source SQL agent reference](https://docs.langchain.com/oss/python/langchain/sql-agent)** — Fetched:generated SQL execution has risks;scope DBpermissions narrowly andreview/human-in-loop. No framework tutorial proves production RLS,security,accuracy or every backend compatibility. No model or external tracing executed here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向保险经营、Data/AI、identity、应用与合规负责人；公开参考/合成预算，不给出nativeaccuracy、中文支持、报送或个体决定批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
