# 零售智能问数选型 FAQ：先统一净销售额与门店权限，再比较 Fabric、Genie 和 Cortex

> [English](retail-governed-data-agents-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/retail-governed-data-agents/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/retail-governed-data-agents/cards.zh-CN.html)
> 合成架构与成本教学案例；不是云平台性能实测、厂商报价或生产批准。 Verified: 2026-12-20. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **优先 Fabric**：已有 Power BI 指标与 Microsoft 身份体系、主要需求是门店经理问数。复用净销售额、退货口径和 RLS；Data Agent GA 不代表 Foundry Fabric IQ 接入也 GA。[S1][S2]
- **优先 Databricks**：数据工程与机器学习团队已在 Unity Catalog 工作，需将分析、特征和开发工作流放在一起。Genie Chat 与 Agent mode 的文档能力不同，不能混称。[S4]
- **优先 Snowflake / BigQuery**：数据与治理已驻留对应平台，业务以 SQL 指标问答为主；不要为了聊天界面再跨云复制一套交易明细。[S5][S6]
- **AWS / 开源自建**：AWS 数据资产与 IAM/Lake Formation 已成熟，或需要自定义审计/模型/部署约束时评估组合架构；自建意味着额外负责语义维护、授权、评测和运行费用。[S7]
- **共同红线**：会员个人信息、促销资格和订单写入不由模型自行决定。问数会话不是购买、调价或客户合并的事务接口。

## 🎯 客户与架构师 Q&A

### Q1: 客户真正要解决什么问题？

门店经理问“上周净销售额为何下降”，总部问“会员复购来自哪个渠道”。先定义退款归属日期、含税/不含税、币种、门店范围及会员同意用途；同一指标在报表与聊天里必须用同一份受治理定义。成功指标是正确且可授权的答案，而不是生成了 SQL。

### Q2: 已有 Power BI，为什么不直接把表交给通用模型？

裸表缺少净销售额、同店口径、退货和日期关系；语义模型表达这些定义。Fabric Data Agent 可以查询模型，Read 权限足够，RLS/CLS 仍适用；共享 agent 并不授予底层数据。经理与管理员必须分别做负向越权测试。[S1]

### Q3: Fabric Data Agent、Fabric IQ 与 Foundry 工具是一回事吗？

不是。Data Agent 是问数项；Fabric IQ 组织实体、关系和语义上下文；Foundry Fabric IQ 是连接已发现 MCP 服务器的预览工具。旧 Foundry Fabric Data Agent 工具页标记 2026-11-06 弃用，不等于 Data Agent 产品弃用。发现 API 返回端点与 audience，不返回权限；连接身份决定访问范围，不能假定所有路径自动透传最终用户。[S1][S2][S3]

### Q4: 中文导购能直接使用这些方案吗？

当前 Fabric Data Agent 官方限制明确不支持非英语。中文 FAQ 是学习材料，不是中文产品验收。若加翻译层，必须保留原问题、译文、币种/日期/实体对照与语义回归测试；不满足时返回人工确认或受治理报表。不能用中文网页沙盘冒充产品已支持中文。[S1]

### Q5: Genie 与 Cortex Analyst 的边界在哪？

Genie Chat 聚焦结构化 SQL；Agent mode 可结合 Unity Catalog volumes 与外部 MCP，但需单独验证模式、身份、区域和成本。Cortex Analyst 聚焦能用 SQL 回答的问题，新项目优先 semantic views；它不会自然继承上轮 SQL 结果中的“第二个产品”指代。含政策文档的导购解释应有独立授权检索支路。[S4][S5]

### Q6: 如何防止聊天绕过门店权限？

请求必须携带可信身份与门店授权范围，SQL 在对应调用身份/受控角色执行，禁止管理员连接为全体用户服务。授权缓存键至少包含主体、租户、策略版本和数据范围；撤权时失效。返回的 SQL、结果行、检索片段、引用与导出都要测，不能只检查 UI 菜单隐藏。

### Q7: 什么规模开始自建更便宜？

没有通用用户数拐点。先固定问题组合、峰值并发、有效查询量和维护工时，再填入同区域、同许可、同 SLA 的合同报价。下面仅比较假设的两条实施路径，不把美元假设绑定到任何厂商；高查询量不自动意味着质量或授权达标。

## 🧭 架构、决策树与时序

交易与分析分离：OLTP 保留订单事务；分析层接入后按铜/银/金整理；模型只消费金层口径。身份策略贯穿查询、检索和输出。

```mermaid
flowchart TD
 A[零售智能问数] --> B{主要数据与指标已在哪?}
 B -->|Power BI + Microsoft 身份| F[Fabric 语义模型与 Data Agent]
 B -->|Unity Catalog + 数据工程/ML| D[Databricks Genie Agents]
 B -->|Snowflake SQL| S[Cortex Analyst semantic views]
 B -->|BigQuery| G[Conversational analytics]
 B -->|AWS 湖仓或特定部署约束| W[受治理 AWS/自建组合]
 F --> P{语言与预览接入可接受?}
 P -->|否| R[保留报表/人工入口]
 P -->|是| T[验证口径 权限 成本]
```

```mermaid
flowchart LR
 subgraph DP[数据平面]
 O[订单 POS OLTP] --> I[接入 铜层]
 I --> C[银层 清洗/退货对齐]
 C --> M[金层 净销售额/同店指标]
 M --> Q[Fabric / Genie / Cortex / BigQuery / AWS SQL]
 K[促销政策文档] --> R[独立授权检索]
 Q --> A[带引用的答案]
 R --> A
 end
 subgraph CP[控制平面]
 E[身份 租户 门店权限] --> V[查询角色与行列策略]
 V --> Q
 V --> R
 U[语义版本 审计 成本预算] --> Q
 end
 A --> H[人工审核]
 H -.独立事务 API.-> O
```

```mermaid
sequenceDiagram
 participant U as 门店经理
 participant G as 身份与策略网关
 participant A as 问数编排
 participant Q as 受治理查询引擎
 participant R as 文档检索
 U->>G: 问题 + 认证身份
 G->>A: 主体 门店范围 策略版本
 A->>Q: 只读指标查询（有效调用身份）
 Q-->>A: 聚合结果 + 水位
 A->>R: 政策检索（同一权限范围）
 R-->>A: 允许的片段 + 文档版本
 A-->>U: 答案 来源 水位/不确定性
 Note over U,Q: 数据过期或越权则不返回结果；写入另走业务审批
```

![零售问数：数据平面与身份/治理控制平面分离](enterprise-data-ai-20261220/retail-governed-data-agents/architecture.zh-CN.svg)

**只读分析不执行订单、调价、会员合并；未知权限或过期数据必须拒绝或降级。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与实现路径 | 延迟/并发验收 | 开发运维成本 | 生态/迁移与 TCO |
| --- | --- | --- | --- | --- |
| Microsoft Fabric [S1][S2] | Power BI 语义模型 + Data Agent；Foundry IQ 接入 Preview | 按真实门店问题测 P50/P95；无本研究实测 | 复用指标；新增身份路径和语言评测 | 已有 Microsoft 团队可能少维护一层；容量/许可/跨域处理单独算 |
| Databricks [S4] | Unity Catalog + Genie Agents；Chat/Agent mode 分开 | 按所用 SQL warehouse 与 mode 实测 | 语义库、数据工程和 ML 同团队；管理模式复杂度 | 保留 Delta/开放数据路径；agent 配置与治理仍需迁移 |
| Snowflake [S5] | semantic views + Cortex Analyst + 应用 | SQL 执行与 API 多轮成本分别测 | 少自建 SQL 生成；仍维护语义/角色/应用 | 计入 warehouse、Cortex 调用、存储；不要把 API 免费等同执行免费 |
| Google BigQuery [S6] | 数据 agents + verified queries + glossary | 同分区/查询限额/并发策略测 | 托管查询；语义上下文与评测不可省 | 扫描量/slots、AI、跨云网络分别核价 |
| AWS / 自建 [S7] | S3/Redshift + Glue/Lake Formation + 受控 SQL Agent | 端到端而非单次模型延迟 | 负责更多编排、授权和 on-call；可精确控制 | 计入多个服务、支持、迁移与运维；不是 Fabric Agent 的单一对等 SKU |

矩阵是架构适配建议，不是性能排行榜。零拷贝引用与托管复制不同；开放表格式不自动迁移权限、语义或聊天历史。

## 🧪 业务规模、TCO 拐点与七卡报告

合成预算模型，单位为每月有效问数请求。A 假设低固定费/较高变动费；B 假设高固定费/较低变动费。数字是教学输入，不是任何云厂商价格，且未包含应由项目填写的许可、存储、网络、人工和质量损失。

`A = 800 + volume × 0.06; B = 2000 + volume × 0.03`

| 每月有效问数请求 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10,000 | 1,400 | 2,300 |
| 40,000 | 3,200 | 3,200 |
| 100,000 | 6,800 | 5,000 |

假设路径成本交点: **40,000** requests/month. 只表示两条线性预算相等；若加入运维、许可、跨云流量或质量损失，交点会改变。等固定费/单位费或负交点明确显示无非负交点。

PoC 目标（非测量）：覆盖退货、门店越权、撤权、含税、币种及中文翻译误解；分别在 1/10/50 并发下记录 P50/P95、拒绝率、SQL/指标正确性和单次总费用。不得把 SQL 成功率当业务正确率。


## 🛠️ 售前与生产落地 Checklist

- [ ] 净销售额、同店、退款日期、币种和业务时区经数据负责人签字
- [ ] 门店经理/总部/撤权用户/服务身份分别通过正负授权测试
- [ ] 确认 native Data Agent 与 Foundry Fabric IQ 接入的发布状态、区域和语言支持
- [ ] 原问题、译文和引用可审计；不向模型泄露不允许的元数据/文档
- [ ] 将交易写入与聊天分析分开，操作走原业务审批和幂等 API
- [ ] 采用同数据、同语义、同并发、同区域报价进行 PoC/TCO 对比
- [ ] 缓存按主体/租户/策略版本隔离；数据水位过期有明确降级
- [ ] 退路为受治理报表和人工；生产使用前由架构与合规负责人审核

### 每日能力突破雷达（已核验与未核验分开）

已核验近期变化：Databricks 12-17 将 Genie Ontology 更名 Unity Ontology，12-18 Genie One live artifacts 为 Beta；BigQuery 12-16 agent recommendation hub GA、12-18 pipeline lineage 默认关闭；Snowflake 12-11 caller's-rights semantic views 为 Preview。[S8][S9][S10] 未核验到 12-20 当日五平台新发布，不能把文档更新时间算作发布或热度排行。Fabric 旧工具弃用是接入迁移议题，不是整个 Data Agent 下线；AWS 按已核验湖仓文档做能力跟踪。[S2][S3][S7]

### Sources / 来源

- **[S1] [Fabric data agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched official documentation: GA; read-only SQL/DAX/KQL; user permissions; English-only limitation; no direct unstructured-file support.; accessed 2026-12-20.
- **[S2] [Connect agents to Fabric IQ (preview)](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/fabric-iq)** — Updated 2026-12-15; preview connection; endpoint discovery and connection identity; cross-boundary warning; no blanket OBO guarantee.; accessed 2026-12-20.
- **[S3] [Legacy Fabric data agent tool in Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/fabric)** — Fetched page states scheduled deprecation on 2026-11-06 and recommends Fabric IQ; this is not deprecation of Fabric Data Agent itself.; accessed 2026-12-20.
- **[S4] [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Updated 2026-12-17; former Genie Spaces; curated semantics; Chat is structured-only, Agent mode can use volumes and MCP; generated SQL read-only.; accessed 2026-12-20.
- **[S5] [Snowflake Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Fetched official documentation: SQL-based structured questions, REST API, semantic views preferred, role privileges and multi-turn limitations.; accessed 2026-12-20.
- **[S6] [BigQuery conversational analytics](https://docs.cloud.google.com/bigquery/docs/conversational-analytics)** — Fetched official documentation: agents, verified queries, glossary and SQL/GQL responses; output must be validated.; accessed 2026-12-20.
- **[S7] [Amazon SageMaker lakehouse architecture](https://docs.aws.amazon.com/sagemaker-lakehouse-architecture/latest/userguide/what-is-smlh.html)** — S3/Redshift, Glue catalog Iceberg interface and Lake Formation permissions; AWS lakehouse is a composed architecture, not a single query-agent equivalent.; accessed 2026-12-20.
- **[S8] [Databricks December 2026 release notes](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — 2026-12-17 Unity Ontology rename; 2026-12-18 live data in Genie One artifacts Beta. Staged rollout; no inferred customer latency.; accessed 2026-12-20.
- **[S9] [BigQuery release notes](https://docs.cloud.google.com/bigquery/docs/release-notes)** — 2026-12-16 recommendation hub GA; 2026-12-18 pipeline lineage is disabled by default and must be enabled.; accessed 2026-12-20.
- **[S10] [Snowflake feature updates](https://docs.snowflake.com/en/release-notes/new-features)** — 2026-12-11 caller's-rights semantic views Preview; assess identity path before adopting; no verified December 20 launch.; accessed 2026-12-20.

> 供企业架构学习与 PoC 设计；云服务实测、合同核价和生产审批仍待客户环境验证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
