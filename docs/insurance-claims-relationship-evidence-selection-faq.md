# 保险理赔关系证据选型 FAQ：图谱、SQL关系查询、Ontology与文档RAG不是同一种数据产品

> [English](insurance-claims-relationship-evidence-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/insurance-claims-relationship-evidence/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/insurance-claims-relationship-evidence/cards.zh-CN.html)
> 合成理赔调查架构与预算；无个人/设备/地址数据、关系图加载、云query、风险打分、自动拒赔或graph算法/难度研究。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先选业务模型**：相同联系方式、地址、经纪人或设备只是一种待解释关联，不证明同一自然人或欺诈。事实边、规则推断与模型建议分开，人审决定后续获准动作。
- **Fabric**：OneLake表映射node/edge与read-optimized graph有建模/加载/刷新生命周期；Data Agent的graph-powered reasoning单独是Preview，不能从通用Agent GA推断该integration全GA。[G1][G2]
- **Databricks / Snowflake**：GraphFrames是Spark图分析、Unity Ontology是业务context；既有Snowflake可先用bounded SQL关系/层级查询。本轮不把context、DAG或SQL支持当等价专用graph engine，也不宣称厂商不存在别的路径。[G3][G4][G5]
- **BigQuery**：logical graph在底表/视图上查询，继承其支持的RLS/列控制/Mask语义；大规模分析图与Spanner Graph在线操作场景不同。[G6]
- **AWS**：Neptune Analytics与Neptune Database面向分析调查和operational graph等不同角色，不能把分析样例或vendorQPS当理赔在线SLA。[G7]
- **共同门禁**：按实体grain、关系类型/时效/来源、授权scope、模型版本、水位、查询深度/fan-out与人审合同选型，而不是图可视化更复杂就更可靠。

## 🎯 客户与架构师 Q&A

### Q1: 理赔调查到底需要图谱回答什么？

调查员需要可解释地查看某次理赔与获准保单、索赔事件、服务机构或共享联系对象之间的关系，并核对来源与生效时间。Person、账户、家庭、机构与设备必须分类型，不能把同地址或多claims直接合并成同一身份。关系证据用于人工复核，不作自动拒赔/拒保或个人欺诈定性；实际用途、敏感字段与访问需privacy/legal/data owner批准。

### Q2: 何时SQL足够，何时图模型更省工程心力？

少量固定关系、已知join路径、成熟仓库团队可先用受控SQL和关系表；动态多跳/多类型关系反复出现时，再评property graph与明确node/edge映射。Ontology帮助解释业务术语，文档RAG帮助检索政策/证据文字，都不能自动生成已核实的实体关系事实。表达式更短、图更漂亮或LLM说明更流畅不等于匹配/结论正确。

### Q3: Fabric graph是否只是OneLake上一个不需刷新的图标？

不是。模型保存会从lakehouse表ingest并构建read-optimized queryable graph，node/edge/key/mapping等结构变化可能全量reload/rebuild，要治理source→graph水位与权限。Native GQL/REST与Data Agent NL2GQL Preview分别核验；现有CU、不需独立graph SKU也不等于免费，load/refresh/query与cache storage有成本和最低storage footprint。不要沿overview简述推断完全无内部representation或实时事务一致性。[G1][G2]

### Q4: Databricks Ontology、GraphFrames和Snowflake SQL如何合理定位？

Unity Ontology提供业务context，不因名称就等于理赔property-graph查询/更新服务。GraphFrames用Spark DataFrames做已知图分析，runtime/library、输入快照、产物与在线serving要另管。Snowflake本轮只核验joins/递归CTE/CONNECT BY的关系/层级路径，适合范围清楚的warehouse调查；有cycle/深度/fan-out时设边界和超时，不把它当已测任意图数据库，也不依据搜索结果否认其他能力。[G3][G4][G5]

### Q5: GCP/AWS的analysis与operational graph为何不应混测？

BQ Graph定位大规模历史/全局分析，Spanner Graph面向online operational需求，不能把两者相同schema/language误读成相同执行/SLA或无需数据同步。Neptune Analytics可分析lake/graph数据集，Database承担operational graph等不同任务；数据加载/更新、持久性、权限、服务路径与成本分别评审。所有厂商规模/latency宣传都不是本轮测量。[G6][G7]

### Q6: 怎样保证关系证据不是“看到连线就定罪”？

每条事实关系保留source record、实体类型、valid/known时间、owner与关系版本；规则/模型推断标为derived/待审，不自动变成事实或登录授权。图query需按案scope/tenant/字段权限裁剪，核验节点、边与路径是否完整；高连接度的公共服务机构/共享联系对象要能解释。RAG引用只能证明引用的内容，不证明关系因果或个人责任，输出有异议与复核流程。

### Q7: PoC与TCO怎么选择？

固定同获准实体/边、snapshot/watermark、路径范围、fan-out、权限、更新/撤销与结果控制数，评已知关系、缺失边/重复键、角色变更、结构重建、cold/warm与审查证据。合成A仓内关系协调与B专用graph读模型协调在600千次有界检查/月相交仅为治理预算；native query/Spark/graph加载/刷新/存储/serve/人审实际费用另计，未测precision、recall、query性能或欺诈损失。

## 🧭 架构、决策树与时序

权威理赔事实与已审实体映射构建有时效的关系层，SQL或图查询与业务context/RAG分别提供证据，最终由有权调查员复核，而非图结果直接触发拒赔。

```mermaid
flowchart TD
 A[获准理赔关系调查] --> B[实体grain/事实边/时间/权限]
 B --> C{关系复杂度与既有团队?}
 C -->|固定有限join| S[Warehouse SQL有界关系查询]
 C -->|重复多类型/多跳| G[Property graph或Spark分析]
 S --> V[同scope/水位/结果控制数]
 G --> V
 O[Ontology业务context] --> E[解释证据]
 R[Policy文档RAG] --> E
 V --> E
 E --> H[调查员复核 不自动拒赔]
 H --> A1[独立获准业务流程]
```

```mermaid
flowchart LR
 C[Claims/policies/source records] --> Q[Quality and typed entity keys]
 Q --> M[Reviewed node/edge mappings]
 M --> S[Bounded SQL relations]
 M --> G[Graph read model]
 G --> R[Scoped path/pattern evidence]
 S --> R
 O[Modeled business context] --> E[Evidence explanation]
 D[Authorized policy documents] --> E
 R --> E
 P[Case/tenant rights/time/fan-out] --> R
 E --> H[Human investigator review]
 H --> A[Audit/dispute/authorized action]
 W[Source/graph versions and watermarks] --> R
```

```mermaid
sequenceDiagram
 participant O as Data owner
 participant M as Relationship model
 participant Q as Query tool
 participant E as Evidence
 participant H as Investigator
 O->>M: Approved entity/relationship facts and scope
 M->>M: Validate keys/types/times/refresh version
 Q->>M: Authorized case-scoped pattern
 M-->>E: Facts/paths plus completeness/provenance
 E->>E: Separate inferred links and policy citations
 E-->>H: Explainable evidence with uncertainty
 H->>H: Review alternatives and business authority
 Note over Q,H: A link isn't identity or fraud proof
```

![理赔调查：实体grain、事实关系、query与人工复核](enterprise-data-ai-20261221/insurance-claims-relationship-evidence/architecture.zh-CN.svg)

**共享联系对象不等于同一身份或欺诈，Ontology/context与RAG不是已审关系事实，图query也不是业务决定。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用业务 | 关系/语义边界 | 工程/治理责任 | TCO/待验项 |
| --- | --- | --- | --- | --- |
| Fabric [G1][G2] | OneLake关系调查 | Graph模型/representation与NL2GQL Preview不同 | Key/edge/结构reload/水位/实际权限 | CU load-refresh-query/cache storage |
| Databricks [G3][G4] | 湖仓Spark分析/context | GraphFrames分析≠Ontology context≠online graph | Runtime/快照/业务映射/serve与产物 | Spark/存储/刷新/线上服务 |
| Snowflake [G5] | 既有仓内有界调查 | SQL层级/关系路径非任意graph性能证明 | Cycle/depth/fan-out/时间/权限 | Warehouse/物化/审查/治理 |
| BigQuery [G6] | 历史/全局graph分析 | Logical graph与Spanner operational分开 | Edition/源RLS/语义/同步与query范围 | Query/源storage/operational另算 |
| AWS [G7] | Lake/graph调查与在线应用 | Neptune Analytics与Database定位不同 | 加载/更新/时效/权限/服务边界 | Graph资源/加载/storage/ops/人审 |

不以同一GQL/graph字样推断相同operators、更新、权限或性能；也不根据未命中搜索断言某厂商无其他图能力。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A仓内关系检查协调与B专用graph读模型协调，volume千次固定scope查询/月；同实体/边/版本/权限/深度与人审合同。Native费率/检测收益未测，不是graph许可报价。

`A = 4000 + volume × 24; B = 16000 + volume × 4`

| 千次有界关系检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,400 | 16,400 |
| 600 | 18,400 | 18,400 |
| 2,500 | 64,000 | 26,000 |

合成关系协调交点: **600** thousand bounded relationship checks/month. 600千次是治理预算交点，不是graph query性能、正确率或欺诈损失拐点。

同获准实体/边/案scope/水位/权限/路径范围，核验重复/缺失/derived关系、结构变化、撤权、query结果和解释；无真实个人图或风险评估。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分人/账户/家庭/机构/设备grain
- [ ] 事实边与规则/模型推断分别标记来源/时间
- [ ] 同地址/联系/设备不自动合并身份或定性
- [ ] SQL、graph、Ontology与RAG各司其职
- [ ] 核验model ingest/refresh/rebuild与source水位
- [ ] 对case/tenant/depth/fan-out/字段授权设范围
- [ ] GA/Preview/region/edition/role按具体feature取证
- [ ] 结论由有权调查员复核，不自动拒赔/拒保

### 每日能力突破雷达（已核验与未核验分开）

近期核验：Fabric12-01原文将graph engine与Data Agent graph-powered reasoning Preview分开；Unity Ontology当前是context层；BigQuery Graph原文区分analytical与Spanner operational并支持底表治理；Neptune两类engine定位不同。未声称今日launch、原生graph性能实测或欺诈模型认证。[G1][G4][G6][G7]

### Sources / 来源

- **[G1] [Fabric graph overview and Data Agent integration](https://learn.microsoft.com/en-us/fabric/graph/overview)** — Property graph/GQL and separately Preview graph-powered Data Agent reasoning; CU/load/refresh/query/cache storage aren't no-cost semantics.; accessed 2026-12-22.
- **[G2] [How Fabric graph works](https://learn.microsoft.com/en-us/fabric/graph/how-graph-works)** — Node/edge/table mappings, ingestion into a read-optimized graph on save, structural-change reload and query/refresh lifecycle.; accessed 2026-12-22.
- **[G3] [Databricks GraphFrames](https://learn.microsoft.com/en-us/azure/databricks/integrations/graphframes/)** — Established Spark DataFrame graph-analysis package/runtime dependency, not an automatic operational graph database or identity-resolution approval.; accessed 2026-12-22.
- **[G4] [Unity Ontology](https://learn.microsoft.com/en-us/azure/databricks/unity-ontology/)** — Governed modeled/learned business context for agents; distinguish it from the claims entity/relationship data plane and approved matching rules.; accessed 2026-12-22.
- **[G5] [Snowflake hierarchical queries](https://docs.snowflake.com/en/user-guide/queries-hierarchical)** — SQL joins/recursive CTE/CONNECT BY for bounded relationship/hierarchy use; not evidence of generic graph database performance or product absence.; accessed 2026-12-22.
- **[G6] [BigQuery Graph](https://docs.cloud.google.com/bigquery/docs/graph-overview)** — Logical graph over tables/views respects underlying controls; analytical workloads differ from Spanner Graph operational use; pricing/edition scope.; accessed 2026-12-22.
- **[G7] [Neptune Analytics versus Database](https://docs.aws.amazon.com/neptune-analytics/latest/userguide/neptune-analytics-vs-neptune-database.html)** — Investigation/analytical graph datasets versus operational graph-serving roles; vendor scale claims aren't reproduced benchmarks.; accessed 2026-12-22.

> 企业保险关系证据架构与透明预算；无个人/地址/设备数据、模型风险评分、图加载、云查询或算法研究，不判断任何个人欺诈或保险资格。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
