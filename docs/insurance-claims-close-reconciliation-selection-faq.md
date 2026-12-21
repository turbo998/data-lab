# 保险理赔关账 Data+AI 选型 FAQ：已付、准备金变动与总账控制分开，历史查询不等于批准的关账证据

> [English](insurance-claims-close-reconciliation-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/insurance-claims-close-reconciliation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/insurance-claims-close-reconciliation/cards.zh-CN.html)
> 合成理赔分录与成本；只做数据对账设计，不提供精算准备金估计、会计准则意见或真实财务过账。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：理赔/财务已用OneLake与BI时复用Gold和只读问数，Warehouse同statement时间点帮助稳定查询；保留期、最新schema和SQL endpoint Preview另验，不等于跨系统关账。[R1]
- **Databricks**：多来源修订、已知时点与重跑复杂时，工程团队维护版本清单与对账；日志历史、数据保留、作业代码与业务批准须分别封存。[R2][R7]
- **Snowflake**：仓内核算与语义模型适合现有团队，按edition/对象类型核价；Fail-safe不是日常历史查询或财务留档接口。[R3]
- **BigQuery / AWS**：BigQuery snapshot可保留只读表副本但有streaming buffer/metadata范围；Athena以Iceberg snapshot ID重查，VACUUM前核验保留依赖。[R4][R5][R6]
- **共同门禁**：按company/currency/claim/科目/期间，分别对已付和准备金movement进行控制对账。effective_at、known_at、source watermark、模型/SQL/FX/批准版本共同定义关账，不让AI补零或自动过账。

## 🎯 客户与架构师 Q&A

### Q1: 客户到底要解决什么关账问题？

同一理赔在业务台账、准备金变动、赔付记录与总账控制数中可能不同步。先回答差异来自未到账、迟到修订、映射缺失、期间选择还是重复分录，再解释原因。已付金额和准备金movement不是同一指标，不能因一正一负就跨bucket抵销；本文不计算IBNR或给出精算假设。

### Q2: 关账日期和数据被知道的日期为什么要分开？

effective_at决定业务所属期间，known_at决定当次关账时是否已能知道该记录。晚到但回溯生效的修订应进入新的restatement版本，不能悄悄改写已签署版本。Bronze保留来源事件/捕获位置，Silver校验单位/币种/映射，Gold明确原始close与restated close。跨表同一UTC时间点并不证明上游来源水位一致。

### Q3: 五个平台都能time travel，为什么还要close manifest？

表版本只能标记某张表状态。Close manifest还应列来源控制数/水位、每表版本或提取ID、SQL与代码版本、账户映射/FX口径、权限范围、未知行与批准人。Fabric statement快照不自动跨独立语句或外部系统；Delta/ Iceberg各表版本不是业务事务。成功重查不证明账务完整。[R1][R2][R5]

### Q4: Fabric Warehouse、Lakehouse与Snowflake保留期能当同一采购项吗？

不能。Fabric Warehouse当前可配置1–120天/default30，SQL endpoint Preview受Lakehouse VACUUM等不同合同影响；Fabric和Snowflake历史查询使用当前schema，添加/删除列有回查限制。Snowflake Standard通常0/1天，Enterprise永久对象可到90天，临时/瞬态对象仍0/1，超过窗口Fail-safe不能普通查询。保留与历史schema/权限/导出要各自验收。[R1][R3]

### Q5: BigQuery只读snapshot是否就满足不可变财务档案？

不是。它是只读数据快照但description/expiry/access等metadata可改，权限与删除职责仍需单独治理。streaming buffer不被包含，view/materialized view/external table不能直接snapshot。先证明已提交数据完整、来源水位/权限一致，再按客户批准的保留合同归档；快照本身不是WORM或会计认证。[R4]

### Q6: 本地demo实际证实了什么？

可复现命令为 node --test docs\enterprise-data-ai-20261221\close-reconciliation.test.cjs。合成数据在02:00 known cutoff保留USD准备金120000分、已付30000分两组；03:00才知道的-5000分修订被明确排除。EUR未定价保留null而非零，所以整体review，即使两组USD控制差为零。reconciliation.json已封印；这只验证本地整数分与双时点逻辑，不是云端事务或真实准备金。

### Q7: AI如何解释差异而不变成自动财务控制？

受治理SQL计算控制差、数量与unknown，RAG仅引用有权限的理赔/财务政策版本，答案附close ID与完整异常清单入口。LLM不能用相关文档补造缺失金额，不把聊天top rows当全部异常。调整分录需要原ERP有权角色、职责分离、当前状态检查与真实回执；本研究不连接理赔系统或总账。

### Q8: 规模与TCO怎样比较才公平？

固定来源数、close/restate次数、table版本、记录量、并发审阅人、保留期和导出要求。共享SQL/BI路径A适合稳定日批与有限修订；独立工程协调B适合复杂重跑与数据合同。成本含CDC、历史存储、VACUUM协同、重算、SQL/模型、证据导出与财务复核；合成交点是500千次close检查/月，不是厂商性能上限。

## 🧭 架构、决策树与时序

理赔台账与GL控制进入Bronze/Silver/Gold，双时点/版本清单定义关账；SQL对账、政策RAG解释、财务批准和原系统过账保持独立。

```mermaid
flowchart TD
 A[保险理赔关账] --> B[Company currency bucket 双时点 控制数]
 B --> C{既有底座与工程责任?}
 C -->|Fabric| F[Gold/SQL/BI +retention/schema gate]
 C -->|Databricks| D[版本清单/修订重跑/日志和数据]
 C -->|Snowflake| S[Warehouse/edition/对象类型]
 C -->|BigQuery| G[Snapshot completeness/metadata gate]
 C -->|AWS| W[Iceberg snapshot/维护协调]
 F --> V[对账 unknown 完整异常 证据批准]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[原系统有权过账/真实回执]
```

```mermaid
flowchart LR
 E[Claims/GL controls] --> B[Bronze来源事件/水位]
 B --> S[Silver company/currency/bucket]
 S --> G[Gold close/version manifest]
 G --> Q[SQL完整异常/controls]
 P[批准政策] --> R[权限RAG/引用]
 Q --> H[财务复核/版本批准]
 R --> H
 H --> A[原ERP调整/当前状态]
 A --> L[真实回执/证据留档]
 C[Effective/known/SQL/FX/权限版本] --> G
 C --> L
```

```mermaid
sequenceDiagram
 participant E as 来源
 participant G as Close manifest
 participant Q as SQL
 participant H as 财务
 participant A as ERP
 E->>G: 事件/控制数/来源水位
 G->>Q: Effective/known cutoff与每表版本
 Q-->>H: 按company/currency/bucket差异与unknown
 H->>H: 批准原close或独立restatement
 H->>A: 有权调整revision
 A-->>H: 真实过账回执或明确失败
 Note over G,A: 新修订不静默改写已批准close
```

![理赔关账：事实、双时点、对账与批准分离](enterprise-data-ai-20261221/insurance-claims-close-reconciliation/architecture.zh-CN.svg)

**表历史、关账证据与财务批准不是一回事；控制差为零也不消除未定价、未映射或未覆盖scope。**

## 📊 平台与架构选型矩阵

| 平台 | 适用客户/路径 | 时点与证据边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [R1] | 理赔/财务BI/Gold复用 | Statement时点/最新schema；endpoint Preview | 来源水位/retention/完整SQL/批准 | Capacity/query/history/export/review |
| Databricks [R2][R7] | 修订/多来源/重跑工程 | Table logs/data/代码部署合同分开 | Pipeline/版本映射/VACUUM协同 | Jobs/SQL/存储/证据/运营 |
| Snowflake [R3] | 仓内核算/财务SQL | Edition/type retention；Fail-safe非查询 | Scopes/schema/权限/controls | Warehouse/保留存储/导出/人审 |
| BigQuery [R4] | GCP分析与snapshot | 流buffer排除；只读非不可变 | 水位/expiry/IAM/控制数 | Query/snapshot差异块/归档 |
| AWS [R5][R6] | S3/Glue/Iceberg现有团队 | Table snapshot ID非跨表close | Snapshot/文件维护/权限/manifest | Athena扫描/存储/编排/复核 |

同company/currency/bucket、effective/known cutoffs与控制数对比，不把table time travel或SQL执行成功当关账完整认证。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享SQL/BI与B独立版本协调；千次close/restate检查/月，同scope/保留/人审。不是厂商价目、精算结果或真实财务效益。

`A = 2400 + volume × 14; B = 6400 + volume × 6`

| 千次关账检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,800 | 7,000 |
| 500 | 9,400 | 9,400 |
| 2,000 | 30,400 | 18,400 |

合成关账路径交点: **500** thousand close checks/month. 含来源CDC/历史/重算/证据导出/复核，不是吞吐上限或低价厂商结论。

PoC目标，非云测量：双时点/迟到修订、币种/company/bucket隔离、null/zero/缺映射、control差异、保留/完整异常与批准版本。


## 🛠️ 售前与生产落地 Checklist

- [ ] 固定company/currency/bucket/claim/period与control owner
- [ ] Effective与known cutoff都入close manifest
- [ ] 来源watermark/每表版本/SQL/FX/权限可复核
- [ ] 已付与reserve movement不跨组抵销
- [ ] 未知/缺行/未映射不补零；完整异常对账
- [ ] 区分Warehouse/endpoint/edition/对象保留合同
- [ ] 清理历史前验归档依赖与权限/expiry
- [ ] Restatement单独批准；原ERP过账与真实回执

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期发布：Databricks 12-16 immutable bundle deployment仍Public Preview，固定运行中文件不等于业务数据close；12-18 Genie live artifacts仍Beta，每次打开以viewer权限取live数据，不能当已批准快照。Fabric时间旅行页11-19更新的Warehouse/endpoint/schema边界已核读；不声称这些在12-21新发布或本租户已启用。[R1][R7]

### Sources / 来源

- **[R1] [Fabric Warehouse time travel](https://learn.microsoft.com/en-us/fabric/data-warehouse/time-travel)** — Warehouse retention 1–120 days/default30; statement-wide timestamp, current schema and UTC limits. SQL endpoint Preview has different maintenance/metadata requirements.; accessed 2026-12-21.
- **[R2] [Databricks table history](https://docs.databricks.com/aws/en/tables/history)** — Dec15 documentation: retain data and logs, history not long-term archive; runtime/table-type gates apply. No cross-table business close inferred.; accessed 2026-12-21.
- **[R3] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Standard0/1 day; Enterprise permanent objects up to90; transient/temporary0/1. Current schema, Fail-safe not ordinary query access.; accessed 2026-12-21.
- **[R4] [BigQuery table snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Read-only snapshots have mutable metadata/expiry/access; streaming buffer excluded, external/views unsupported. Read-only is not immutable compliance storage.; accessed 2026-12-21.
- **[R5] [Athena Iceberg time travel](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-time-travel-and-version-travel-queries.html)** — Engine3 timestamp/version snapshot syntax; default unzoned time UTC. Snapshot ID is table scope, not an approved multi-table close.; accessed 2026-12-21.
- **[R6] [Athena snapshot maintenance](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-data-optimization.html)** — VACUUM expires snapshots/removes orphan files under table retention. Coordination with evidence retention is required.; accessed 2026-12-21.
- **[R7] [Azure Databricks December release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec16 immutable bundle deployments Public Preview; Dec18 live Genie artifacts Beta run with viewer access. Staged releases aren't guaranteed enabled in a tenant.; accessed 2026-12-21.

> 保险数据与财务对账设计；不提供精算、会计或监管建议。成本/分录合成，没有生产交易、客户信息或真实过账。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
