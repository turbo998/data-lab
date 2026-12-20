# 中英企业问数选型 FAQ：翻译不等于同口径，语义层与身份不能由聊天历史自动继承

> [English](multilingual-data-agent-semantic-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/multilingual-data-agent-semantic-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/multilingual-data-agent-semantic-contract/cards.zh-CN.html)
> 合成跨语言零售/CFO问数架构与预算；未调用云模型、运行中文准确率测试或查询真实数据。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有Power BI明确measure时可复用semantic model，但Data Agent当前文档English-only；中文gateway是需验证的独立路径，不是原生中文支持。GA DAX与Preview template/import分开。[L1][L2]
- **Databricks**：Genie知识store和trusted assets适合工程curation；其他语言可用但English wrapper可能影响输出，中文仍需同口径实测，Chat/Agent/Flash不要混测。[L4][L5]
- **Snowflake**：Cortex Analyst用semantic views定义metric/relationship；legacy YAML仍支持，不能把中文文档或多语言embedding当中文Text-to-SQL证书，history也不含之前SQL结果。[L6]
- **BigQuery / AWS**：按数据源、API、context version与query engine配置；GCPChat/QueryData支持不同，AWSGenerateQuery不等于完整查询与权限验证，原生中文质量本轮未确认。[L7][L8][L9][L10][L11]
- **共同门禁**：原问题与canonical语义并存，固定metric ID/期间/币种/单位/粒度/tenant与版本。翻译不改身份，歧义先澄清，截断结果不当完整报表。

## 🎯 客户与架构师 Q&A

### Q1: 客户说“上月销售额”为什么中英都可能错？

上月可能是自然月、会计月或最近30天；销售额可能是gross/net、含税/不含税、订单/发货口径。中文万元与英文currency formatting还可能引入倍率差异。先形成批准的metric、calendar、unit、grain与source-cutoff合同，两个语言分别对照同一结果，而不是只比较翻译后的句子是否通顺。

### Q2: 中文gateway应该保留什么？

保存原问题、受控英文/结构化解释、确认的entity/metric/period/unit、可信主体与source/semantic version。只翻译显示文本，不翻译principal/tenant、opaque ID或权限predicate。歧义和missing字段进入澄清/人审，不能自动猜日期、单位、customer scope或将未知数值补零。返回原文与解释的差异，便于用户核对。

### Q3: Fabric有双语说明，是否已经支持原生中文？

不是。当前官方明确不支持non-English；问题、instructions和examples推荐English。本研究提供中文学习资料，不是中文产品认证。自建translation/canonical gateway可作为候选，但需端到端语义/身份/模型/费用PoC，不把英文样本准确率转成中文承诺。Data Agent只读结构化表，不直接解释PDF/CSV files。[L1]

### Q4: Semantic templates与verified answers如何迁移？

Fabric GA DAX generation与Preview template不同：匹配template直接填参数运行authored DAX，不生成新DAX。Prep for AI import切换active配置；verified answers不导入，后续模型配置改动也不会自动影响agent。保留原measures/groupings/filters，重建并测试examples；模型Write配置权限、调用Read/RLS与schema selection不是同一件事。[L2]

### Q5: Ontology与Genie knowledge store是不是数据权限层？

不是。Fabric Ontology Preview提供实体/关系/定义/映射context，SQL/KQL/DAX在underlying source执行，更新有context freshness；它不等于查询endpoint。Genieagent-level knowledge store不改Unity Catalog metadata，trusted assets供回答而benchmarks仅评估，不给模型增加context。Shared semantics、agent-specific hints与source permissions分别管理。[L3][L4]

### Q6: 其它平台的多语言与API怎么验？

Genie文档允许other languages，但English wrapper可能产生英文答复；明确mode/model/metadata语言再测。Cortex Analyst有semantic views/legacy YAML和source roles，本轮未确认原生中文支持，不能据中文文档推断。GCPdata-source context/chat/QueryData不同，AWSGenerateQuery仅转换SQL。每种路径必须使用同一中英问题、semantic契约、权限与结果验收，不能泛称全平台支持中文。[L4][L5][L6][L7][L8][L10]

### Q7: 为什么聊天历史不能替代完整问题与结果？

历史可能截断、重置或改变后续语义。Fabric返回会限制/总结数据，不是完整dataset；Cortex Analyst不能引用之前SQL的结果列表，问“第二个产品”未必有实体证据；GCP也会截断返回并区分source modes。关键问题重发metric/entity/period/context版本，导出完整报表走已授权专用查询/BI路径，不把chat中的top rows当总账。[L1][L6][L8]

### Q8: GCP context修改后为何仍像旧版本？

Staging不是对published的自动merge，更新应提供完整context/data sources；不显式选择STAGING时仍用published。Database QueryData使用context set而非system instructions，BigQuery/Looker不支持该方法。Source table selection不是security，权限要在实际源落实。版本promotion与回退有review，不在一个长会话中默默混用两套定义。[L7][L8]

### Q9: 如何证明跨语言语义而不是宣传准确率？

设计同contract的中文/英文paraphrase、混合SKU、单位/币种、calendar边界、joins/多对多与RLS正负案例。分别检查选源、executed query、metric/过滤/聚合、输出截断与解释；错一项就不能用语言流畅性盖住。比较same mode/model/runtime/context，计入translation、多次SQL、人工澄清、版本测试与on-call。下面数据仅合成budget，未执行模型benchmark。

## 🧭 架构、决策树与时序

原问题与canonical业务合同并存，可信身份独立传递。语义版本选择source-native查询并验证口径/权限，答案回到原语言且标示歧义、截断与未确认支持。

```mermaid
flowchart TD
 A[中英企业问数] --> B{既有语义底座?}
 B -->|Power BI measures| F[Fabric English路径/template Preview]
 B -->|UC工程curation| D[Genie knowledge/trusted assets与mode]
 B -->|Snowflake| S[Semantic views/SQL权限]
 B -->|GCP| G[Source/API/context version明确]
 B -->|AWS/自建| W[GenerateQuery/read-only engine/gateway]
 F --> C[原问题 Metric period unit grain identity]
 D --> C
 S --> C
 G --> C
 W --> C
 C --> T[同语言案例/执行query/结果/权限验收]
 T --> H[确认支持或明确歧义/缺口]
```

```mermaid
flowchart LR
 U[原问题/可信主体] --> C[受控canonical合同]
 C --> S[Shared semantic版本]
 S --> Q[Source-native SQL/DAX/KQL]
 P[源数据/RLS/CLS] --> Q
 A[Agent context/模板/模式版本] --> Q
 Q --> V[口径/权限/截断/数值验收]
 V --> R[原语言解释/差异/缺口]
 U --> I[身份/用途独立透传]
 I --> Q
 B[业务owner/歧义澄清] --> C
 B --> V
```

```mermaid
sequenceDiagram
 participant U as 用户
 participant C as Canonical合同
 participant S as Source query
 participant V as 验收
 participant A as 答案
 U->>C: 原问题与可信identity
 C->>C: 确认metric/period/unit/grain/source版本
 C->>S: 已批准参数/模板或生成query
 S-->>V: 执行语句/结果/权限/截断状态
 V-->>A: 验证结果或明确缺口
 A-->>U: 原语言答案与语义解释
 Note over C,S: Translation/context不认证主体或改变权限
```

![跨语言问数：原问题、语义合同、身份与结果分离](enterprise-data-ai-20261220/multilingual-data-agent-semantic-contract/architecture.zh-CN.svg)

**翻译、语义context与schema选择都不改变身份或权限；语言流畅、query可执行与完整正确结果是不同门禁。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与语义路径 | 语言/权限边界 | 开发运维成本 | TCO与验收门禁 |
| --- | --- | --- | --- | --- |
| Fabric [L1][L2][L3] | Power BI measures/English Data Agent | English-only；模板/Ontology Preview与源权限分开 | 共享measures +active配置/import/模板维护 | Query/translation/curation/版本测试；中文需PoC |
| Databricks [L4][L5] | Knowledge store/trusted assets/Genie modes | Other languages可能English输出；knowledge不改UC | Agent/source context、benchmarks和mode分别维护 | SQL/model/多步/translation/curation；同mode对比 |
| Snowflake [L6] | Semantic views/legacy YAML + Analyst | 中文原生未确认；SQL roles与previous result缺口 | Metric/relationship/verified query与客户端history | Warehouse/inference/context/history/验收/人审 |
| GCP [L7][L8][L9] | Source-specific context/chat/QueryData | Context版本/source方法不同；table选择不作security | 完整staging/published/sets、schema与权限维护 | Queries/model/translation/截断/版本/人工 |
| AWS/自建 [L10][L11] | GenerateQuery +Redshift +canonical gateway | SQL转换非语义/权限证明；中文本轮未确认 | 受限read-only roles/语义字典/结果与语言验收 | Engine/model/gateway/curation/多轮/对账 |

按同metric/period/unit/grain/source-cutoff/identity对比，不把双语文档、embedding语言或English benchmark转成中文产品保证。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享semantic/gateway与B独立curation路径预算，volume为千次问数/月，双方同语义/身份合同。不是provider价目或中英模型准确率；translation与人审另计。

`A = 800 + volume × 7; B = 2200 + volume × 3`

| 千次问数/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,500 | 2,500 |
| 350 | 3,250 | 3,250 |
| 1,400 | 10,600 | 6,400 |

合成语义路径成本交点: **350** thousand data questions/month. 纳入翻译、multi-query、澄清、semantic版本测试与运维；交点不证明中文支持或正确率。

PoC目标（非测量）：同contract中英paraphrase/SKU/单位/日历/joins/RLS/CLS正负案例，source/query/结果/截断与context切换。无模型准确率/云时延测试或真实数据查询。


## 🛠️ 售前与生产落地 Checklist

- [ ] 保留原问题与确认的metric/period/unit/grain
- [ ] Opaque ID/tenant/identity不由翻译改写
- [ ] 语言支持按产品/mode/model/region验证
- [ ] GA生成与Preview模板/import/context分开
- [ ] Shared semantic与agent-specific context/version明确
- [ ] Schema/table selection不替代源权限
- [ ] 检查history/截断/完整dataset与显式entity
- [ ] 同样本测试语义/query/结果/权限，TCO含翻译/人审

### 每日能力突破雷达（已核验与未核验分开）

本轮核验：Fabric12-11 GA DAX与Preview query templates/import不同，Q&A instance indexing retirement替代设置仍需后续核验；Ontology12-10 context Preview；Genie12-18知识store/评估benchmarks与语言wrapper分开；GCPstaging完整覆盖/source方法差异可影响实际版本。没有将中文文档或多语言embedding视为原生中文质量认证，也未声称本日新发布。[L1][L2][L3][L4][L7]

### Sources / 来源

- **[L1] [Fabric Data Agent limitations](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Dec 11: English-only, read-only, no direct unstructured files; source regions/output summaries/history and example limits are separate from model correctness.; accessed 2026-12-21.
- **[L2] [Fabric semantic model sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — GA advanced DAX versus Preview authored-query templates; Prep import switches configuration and excludes verified answers; schema selection isn't security.; accessed 2026-12-21.
- **[L3] [Fabric Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Preview semantic context, not query execution endpoint; source-native SQL/KQL/DAX under caller permissions, context refresh/semantic-source limitations.; accessed 2026-12-21.
- **[L4] [Genie Agents concepts](https://learn.microsoft.com/en-us/azure/databricks/genie-agents/concepts)** — Dec 18: agent knowledge store not UC metadata; trusted assets versus evaluation-only benchmarks; other languages possible with English wrappers, not a Chinese accuracy guarantee.; accessed 2026-12-21.
- **[L5] [Genie Agents API modes](https://docs.databricks.com/aws/en/genie-agents/conversation-api)** — Chat/Agent/Management and caller data privileges differ; U2M versus M2M identity, curated contexts and tests required.; accessed 2026-12-21.
- **[L6] [Cortex Analyst semantic views](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Native semantic views preferred over legacy YAML; roles/query execution, multi-turn history lacks prior SQL results; native Chinese support not confirmed here.; accessed 2026-12-21.
- **[L7] [GCP authored context](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/data-agent-system-instructions)** — Structured context depends on data source; database QueryData uses context sets, no system instructions; staging isn't merged and published remains default.; accessed 2026-12-21.
- **[L8] [GCP API limitations](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/known-limitations)** — QueryData doesn't support BigQuery/Looker; source table selection not security; truncation and request/source limits, permissions failures not retried.; accessed 2026-12-21.
- **[L9] [GCP conversational analytics](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/overview)** — Deprecated Data QnA versus current sources/versions and validation guidance; no native Chinese quality claim.; accessed 2026-12-21.
- **[L10] [Bedrock structured data](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-build-structured.html)** — GenerateQuery separates natural-language SQL conversion from retrieval; Retrieve/RetrieveAndGenerate structured orchestration.; accessed 2026-12-21.
- **[L11] [Bedrock query engine permissions](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-prereq-structured.html)** — Redshift query engine/service-role scopes and restricted read-only precautions; generated SQL isn't a semantic or caller-identity proof.; accessed 2026-12-21.

> 面向全球零售/CFO的跨语言问数架构；全部budget合成，不提供实际中文benchmark或产品支持认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
