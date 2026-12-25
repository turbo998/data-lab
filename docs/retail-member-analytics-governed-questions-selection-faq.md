# 零售会员分析与问数选型 FAQ：先统一净销售额和门店权限，再选 Fabric、Genie 或 Cortex

> [English](retail-member-analytics-governed-questions-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/retail-member-analytics-governed-questions/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/retail-member-analytics-governed-questions/cards.zh-CN.html)
> 企业零售参考设计；公开官方合同与明确合成工程预算，不是厂商性能排名、真实客户结果或生产授权。 Verified: 2026-12-25. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **已有 Power BI 和 OneLake，优先评估 Fabric 原生问数**：复用受治理语义模型；只有会员、订单、门店等关系问题确实需要时才引入 Ontology。Data Agent GA 不等于所有 IQ 子功能 GA。[R1–R3]
- **已有 Unity Catalog 和数据工程/推荐团队，优先评估 Genie**：保留现有湖仓和指标资产，避免为了换聊天界面重建平台；区分结构化 Chat 与可接文档的 Agent mode。[R4]
- **主数据在 Snowflake，优先评估 Cortex Analyst**：使用原生 semantic views 和当前执行角色；不要把结构化问数服务当全能文档 RAG。[R5]
- **Google/AWS 主栈客户优先验证本云闭环**：BigQuery 可围绕数据源与 verified queries 构建问数；AWS 需明确 S3/Redshift 湖仓与 Quick BI 的分工，不把组合架构叫同一个SKU。[R6–R8]
- **推荐服务和经营问数分开**：经营人员要可解释指标，在线推荐要低延迟特征、同意管理与交易应用控制。一个会聊天的 Agent 不能替代推荐线上服务或授权营销触达。

## 🎯 客户与架构师 Q&A

### Q1: 客户要“全渠道会员画像和实时推荐”，为什么不直接选一个最强 Data Agent？

这是三个交付物：会员身份与同意管理、受治理经营分析、面向用户的在线推荐。先定义会员主键、匿名事件映射、渠道订单粒度、退货/税费口径和门店可见范围。问数服务读金层指标；推荐服务消费获准特征并由业务应用执行。不要将分析画像直接作为CRM合并、营销触达或订单写回命令。

### Q2: Fabric 的最小可行架构是什么，Ontology 是否必选？

POS/电商/CRM进入原始铜层；银层处理订单去重、退货和合法会员映射；金层输出明确净销售额、复购率和渠道维度。Power BI semantic model承载指标与安全；Data Agent提供只读问数。[R1] Ontology用于关系/实体语义，而不是为了普通销售汇总强行加一层；它仍为preview。[R2] 单个门店、区域经理和集团读者分别验证有效源权限，分享Agent不自动分享底层数据。

### Q3: 为什么一组漂亮示例题不足以确认问数方案能上线？

至少核“销售”指净额还是毛额、退货跨期、会员跨渠道去重、同名门店、无权区域、无数据、中文输入和期间追问。Fabric当前概念文档建议英文且声明不支持非英文；中文FAQ不表示产品已通过中文验收。[R1] 专门文档把advanced DAX generation标为GA，把query templates与源配置标为preview；导入Prep for AI后不继续读原配置，verified answers也不自动导入。[R3] 固定问题匹配、自由问法、权限和数据水位分别验收。

### Q4: Genie、Cortex、BigQuery和AWS怎样比较才不会变成产品宣传？

统一业务问题集和金层口径，再比较各自的原生源、有效身份、可展示SQL/指标证据、部署地区和操作责任。Genie新文档已使用Genie Agents名称，Chat结构化与Agent mode文档/工具能力不同。[R4] Cortex Analyst推荐semantic views并生成结构化SQL；原生角色和推理地区另核。[R5] BigQuery的数据上下文、instructions和verified queries需要测试，不保证答案正确。[R6] AWS的湖仓与BI数据集RLS是不同层，dataset owner与reader看到的数据可能不同。[R7][R8]

### Q5: 什么时候才值得自建 Text-to-SQL + 文档 RAG？

当一个获准应用必须跨不同云、需要固定结果合同/自定义审批，或问数与产品手册等文档必须在统一体验中结合时考虑。保留平台适配器，结构化问题走只读指标查询，文档走独立权限过滤检索，再分别给出处、版本和新鲜度；不要先把整表和文档塞入同一提示词。Fabric Data Agent不直接支持PDF/DOCX/TXT，必须独立设计文档路径。[R1] 自建提高灵活性，也新增身份、评测、查询限额和审计维护责任。

### Q6: TCO拐点与PoC怎么定义，多少用户就应该迁移？

不存在一个通用用户数门槛。先记录日/峰值问题数、每次扫描量、缓存、并发、容量忙闲、BI作者/读者、AI推理与工程支持，再用同币种报价工作表比较周期成本。Fabric美元字段本轮未取得，保持未知；BigQuery按扫描/slot计费，AWS按用户/会话/问题等计费，单位不可直接相除。[R10–R12] 合成A=1800+90N、B=5200+30N，仅比较原生问数维护与自建共享编排的教学工程预算，不是五平台报价。线上推荐、驻留、权限或准确率不通过时，便宜也不应选。

## 🧭 架构、决策树与时序

交易数据进入铜银金湖仓，金层指标与只读问数复用同一业务定义；在线推荐另走获准特征与应用服务。控制平面负责身份、原生数据政策、指标版本、评测、审计和预算。

```mermaid
flowchart TD
 A[零售会员与经营问数] --> B{主要数据/BI资产在哪?}
 B -->|Power BI + OneLake| F[Fabric原生语义模型+Data Agent]
 B -->|Unity Catalog| D[Genie+现有湖仓]
 B -->|Snowflake| S[Cortex Analyst+semantic views]
 B -->|Google/AWS| C[本云湖仓+原生问数/BI]
 F --> P{关系语义确有必要?}
 P -->|是| O[单独评审Ontology preview]
 P -->|否| V[统一指标/权限/语言PoC]
 D --> V
 S --> V
 C --> V
 O --> V
 V --> X{必须跨云或结合文档?}
 X -->|是| H[平台适配+独立文档RAG]
 X -->|否| N[保留原生路径]
 H --> R[推荐服务与业务命令独立]
 N --> R
```

```mermaid
flowchart LR
 T[POS Ecommerce CRM] --> B[Bronze raw events]
 B --> S[Silver orders returns and member mapping]
 S --> G[Gold governed business metrics]
 G --> M[Native semantic or metric layer]
 M --> A[Read-only Data Agent]
 A --> E[Answer with scope source and freshness]
 S --> F[Approved features]
 F --> O[Separate recommendation serving]
 I[Trusted identity native policies and consent] -.-> M
 I -.-> O
 V[Metric versions evaluation budgets and audit] -.-> A
```

```mermaid
sequenceDiagram
 participant U as Store manager
 participant A as Authenticated application
 participant M as Native metric/query service
 participant P as Native policy
 U->>A: Ask member net sales for approved stores
 A->>A: Resolve current identity metric period and language
 A->>M: Read-only scoped question
 M->>P: Evaluate effective source access
 P-->>M: Allowed source scope
 M-->>A: Answer/query evidence and data version
 A-->>U: Show scope freshness and limitations or clarification
 Note over A,M: No CRM merge marketing activation or recommendation writeback
```

![零售：五平台湖仓与问数路径](enterprise-data-ai-20261225/retail-member-analytics-governed-questions/architecture.zh-CN.svg)

**身份与业务用途、指标粒度与版本、数据新鲜度、问数语言和在线服务SLA必须分别验收；语义、权限与写回权不是同一件事。**

## 📊 平台与架构选型矩阵

| 平台 | 适合客户与业务 | 数据与AI路径 | 权限/成熟度 | 延迟与并发验收 | TCO与迁移 |
| --- | --- | --- | --- | --- | --- |
| Microsoft Fabric [R1–R3] | Power BI/OneLake主栈；门店经营分析 | 语义模型+只读Data Agent；关系需求另评Ontology | Data Agent GA；Ontology/模板preview；按有效用户核源 | 完整路径P95、峰值问数和刷新水位实测；无本轮成绩 | 容量/存储/BI/AI/运维；不把原生整合算零成本 |
| Databricks [R4][R9] | Unity Catalog主栈；工程与推荐团队 | 湖仓+Genie；Chat与Agent mode分开 | 原生源权限；新名称/功能按云与阶段核 | SQL与Agent完整延迟分别量测；不引用宣传值 | SQL/工程/AI/BI连接/运维；复用既有团队资产 |
| Snowflake [R5] | Snowflake已有销售/客户指标 | Semantic views+Cortex Analyst | 当前角色与推理地区另核；SQL生成和执行分层 | 查询延迟、排队、追问与结果范围分别测 | Warehouse/AI/存储/应用维护；迁移指标和权限 |
| Google BigQuery [R6][R11] | Google数据与营销分析主栈 | BigQuery+Agent上下文/verified queries | 按源与应用身份验；生成答案需验证 | 扫描量、slot排队、缓存和完整问数P95分别测 | 扫描或slot+存储+AI/BI/运维；不等价CU |
| AWS Lakehouse [R7][R8][R12] | S3/Redshift与AWS工程主栈 | Iceberg/目录+Quick BI；组件分工明确 | 湖仓策略与BI RLS分开；owner≠reader | BI缓存/刷新/查询/问数完整路径测 | 各组件+会话/问题/用户+SPICE与运维；不是单SKU |

这是客户资产与工程职责的选型矩阵，不是统一评分榜。没有测得五平台性能；部署地区、版本、成熟度和合同价必须在客户PoC重新确认。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N为需要维护的受治理指标/问题模板数。A原生入口维护预算=1800+90N；B自建共享编排预算=5200+30N。全部是假设工程支持成本，不含完整云账单，也不把B的低边际预算当实测效率。

`A = 1800 + volume × 90; B = 5200 + volume × 30`

| 指标/问题模板数N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,700 | 5,500 |
| 40 | 5,400 | 6,400 |
| 100 | 10,800 | 8,200 |

合成工程预算交点: **56.67** governed metric/question templates. 约56.67只是线性假设的算术交点，不是迁移用户数、平台容量上限或性能拐点。

本轮未运行任何Data Agent、LLM、云数据库或在线推荐；预算计算器和来源核验不能证明模型准确率、原生权限生效或生产就绪。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确会员主键、订单粒度、净销售额/退货/日历
- [ ] 分开会员身份管理、经营问数与在线推荐
- [ ] 用三类有效用户核门店/列权限与拒绝答案
- [ ] 逐项核Data Agent/语义配置/Ontology的GA或preview
- [ ] 将英文与中文问数验收分开，中文不默认支持
- [ ] 核Prep for AI导入后配置与verified-answer迁移
- [ ] 基于相同指标口径验证自由问法、追问与无数据
- [ ] 每答案显示指标期间、源版本与刷新水位
- [ ] 单独测在线推荐与完整问数路径P95/并发
- [ ] 补齐七类报价、迁移与双跑成本，再作选型

### 每日能力突破雷达（已核验与未核验分开）

今日追踪无已核验的12月25日新发布。最近已核：Databricks 12月17日将Genie Ontology更名Unity Ontology并提供MCP业务上下文；12月18日Genie live artifacts与dashboards为Beta，发布分阶段。[R9] Fabric现行专门文档明确DAX GA与模板preview，也提示Power BI Q&A退休的配置过渡，必须跟踪替代设置而非推断已部署。[R3] 这些是近期能力变化/现行合同，不包装成今日实测突破。

### Sources / 来源

- **[R1] [Fabric data agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Full official page fetched this shift: Data Agent GA; read-only, current-user source access, English-language limitation and no direct unstructured-file support. Does not prove a customer deployment or answer accuracy.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R2] [What is Fabric IQ?](https://learn.microsoft.com/en-us/fabric/iq/overview)** — Official page fetched: OneLake, Power BI semantic models and ontology (preview) are distinct layers; an ontology is not mandatory for every KPI question.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R3] [Configure semantic model sources in Fabric data agent](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Official page fetched: advanced DAX generation GA; source configuration and authored query-template path preview; import switches active configuration and does not import verified answers. Instructions/schema selection are not security controls.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R4] [Genie Agents concepts](https://docs.databricks.com/aws/en/genie-agents/concepts)** — Official page fetched: formerly Genie Spaces; curated Unity Catalog sources, read-only generated SQL and distinct Chat/Agent modes. Agent mode can use configured volumes/connectors; no accuracy or latency measured here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R5] [Cortex Analyst](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst)** — Official page fetched: structured-data text-to-SQL, semantic views recommended for new implementations, role-based access and separate regional inference constraints.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R6] [BigQuery conversational analytics overview](https://cloud.google.com/bigquery/docs/conversational-analytics)** — Official page fetched: source context, instructions and verified queries; generated SQL/GQL and answers require validation. An agent definition does not replace source permissions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R7] [The lakehouse architecture of Amazon SageMaker](https://docs.aws.amazon.com/sagemaker-unified-studio/latest/userguide/lakehouse.html)** — Official page fetched: S3/Redshift, Iceberg and a shared metadata catalog form a composed architecture, not a single Fabric-equivalent SKU.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R8] [AWS Quick row-level security](https://docs.aws.amazon.com/quicksight/latest/user/restrict-access-to-a-data-set-using-row-level-security.html)** — Official page fetched: Enterprise RLS; dataset owners can see all rows; reader rules and NULL/blank behavior must be checked. This is a BI dataset boundary, not universal Lake Formation permission propagation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R9] [December 2026 Azure Databricks release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Official dated page fetched: Unity Ontology rename/MCP on December 17; live Genie artifacts and dashboards Beta on December 18; staged rollout. These are recent documented changes, not a verified December 25 launch.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R10] [Microsoft Fabric pricing](https://azure.microsoft.com/en-us/pricing/details/microsoft-fabric/)** — Official page fetched: capacity and on-demand paths, storage and BI-license categories. Dynamic regional dollar fields were not returned, so no Fabric dollar quote is asserted.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R11] [BigQuery pricing](https://cloud.google.com/bigquery/pricing)** — Official page fetched: query-bytes vs slot-hour compute, storage and other meters. Different units are not equivalent compute; no platform-wide TCO inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[R12] [AWS Quick Sight pricing](https://aws.amazon.com/quick/quicksight/pricing/)** — Official page fetched: per-user/session/question/SPICE and infrastructure-fee categories; promotional/region scope matters. No account-specific quote or total cost inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 供Cloud & AI Solution Architect与数据/应用/身份负责人评审；公开事实与合成预算分开，未给出营销或交易批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
