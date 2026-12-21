# 零售Data+AI应用发布选型 FAQ：Git合并、数据层升级与应用切流是三件事，编译绿不代表生产可用

> [English](retail-data-ai-release-promotion-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/retail-data-ai-release-promotion/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/retail-data-ai-release-promotion/cards.zh-CN.html)
> 合成只读会员经营问数应用发布设计；无云deployment、CI/workflow创建、实际会员访问、营销触发或数据库迁移。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：Git可版本化受支持item/environment配置，但environment Git sync先入staging仍需publish，跨workspace pool/connection不能假定自动对应；deployment pipeline与Git sync也不是同一发布动作。[P1][P2]
- **Databricks**：12-16 immutable bundle deployments为PublicPreview，可冻结run使用的文件；12-18新Apps默认zero-downtime，但runtime依赖、health、持久状态和Gold兼容性仍须设计。[P3][P4]
- **Snowflake**：当前dbt project的mutable live、依赖安装/auto-compile、execution writeback和per-query结果是不同版本边界；部署成功不是结果验证或历史数据回滚。[P5][P6]
- **GCP / AWS**：Dataform compilation不访问BigQuery，不等于SQL/IAM有效；Glue IaC定义的ScriptLocation也不是脚本内容、角色、数据状态同时不可变。[P7][P8][P9]
- **共同门禁**：用统一release manifest绑定代码、build、环境映射、数据contract与权限证据；平台原生工具负责不同范围，不假装所有平台都托管同一种Web app。

## 🎯 客户与架构师 Q&A

### Q1: 零售会员经营问数从dev升到prod，究竟升什么？

应用code/build、prompt/model/tool配置、Gold schema/指标口径、索引contract、source连接映射与权限证据分别版本化，secret只保留安全引用不入Git。OLTP→铜/银/金的数据刷新与应用发布分开，生产会员数据不因CI复制到dev。本文参考合同分compile、query validation、data assertions、permission scope、app health、rollback compatibility六类门禁，不是五家云统一规定的六项认证。

### Q2: Fabric同步完Git就代表线上environment一致吗？

不代表。Environment Git只覆盖目前受支持library与Spark设置，sync写staging，需要publish才生效；pipeline部署会保留已发布状态。Custom pool ID在不同workspace不能按同ID直接解析，deployment pipeline对custom pool也有特定限制。RTI Direct Ingestion跨workspace连接需重绑；source-control成功不等于目标连接、容量或权限已验收。[P1][P2]

### Q3: Databricks两个最新发布能力分别解决什么？

Immutable bundle deployments当前PublicPreview，通过只读snapshot避免正在运行job的文件被后续deploy改变，不自动冻结数据、secrets或所有外部模型alias。Apps零停机先build/start新版本再切new requests，失败继续旧版，但无health check时进程存活不等于可服务。新Apps不预装Python库，需声明完整dependencies；本地文件/内存也不会随redeploy保留。两个能力都不把Gold schema或业务写入纳入同一原子事务。[P3][P4]

### Q4: Snowflake dbt project要如何绑定可追溯发布？

当前文档的project object有一个mutable live；工作区编辑不会自动更新，需deploy。打包依赖与经approved external access自动deps/compile是不同路径，execution writeback可能再改变live的target/log。保存实际code/依赖/compile配置与per-query execution artifacts，别把live路径当永久版本；parallel executions要避免共享writeback路径互相覆盖。重新部署代码不自动撤销已执行的数据变化。[P5][P6]

### Q5: 为什么Dataform compile绿和Glue stack更新都不够？

Dataform编译在不访问BigQuery的环境解析JS/SQLX/依赖，不能验证GoogleSQL、列存在或IAM；BigQuery dry run才检查相应静态SQL/资源/权限，但不会执行data assertions。执行还另有data状态。Glue job定义引用S3脚本、role、connections、runtime与参数；应绑定实际脚本版本/内容及目标映射，不能以同一ScriptLocation或IaC更新成功证明数据/身份/依赖一致。[P7][P8][P9]

### Q6: 本地参考门禁能证明什么？

[合成输出](enterprise-data-ai-20261221/retail-data-ai-release-promotion/release-gate.json)中compile标记passed，但另外五类检查缺失，结果hold。release-promotion-gate.cjs只检查调用方提供的revision labels与证据scope是否一致；所有检查通过也只到owner review，不会批准deployment或独立认证passed。它能演示旧权限证据、新环境映射、unknown和compile-only为何不能混成全绿，不能替代真正云端验收。

### Q7: 怎样做灰度、回滚与真实TCO评审？

旧/新app并存期间Gold与tool contract应兼容，切流/缓存失效/consumer授权/结果口径分步批准；回退code不等于恢复数据，若要求复现结果要另存query/as-of/source水位而非只data-contract版本。比较同样六类gate、客户/环境数量、并行验证与证据保留。A逐item人工协调与B统一versioned release在120次gate检查/月相交仅为合成运维预算；build/runtime/compute/双跑/存储/恢复另计。

## 🧭 架构、决策树与时序

OLTP湖仓刷新、data-layer定义发布与应用切流通过release manifest协调，但不伪称一个Git merge能原子冻结全部数据、身份、依赖与外部服务。

```mermaid
flowchart TD
 A[零售会员经营问数发布] --> B[Code/build/config/data/rights manifest]
 B --> C{既有data工程生态?}
 C -->|Fabric| F[Git staging/publish与pool/connection绑定]
 C -->|Databricks| D[Immutable bundle Preview/Apps切流]
 C -->|Snowflake| S[dbt live/deps/writeback/execution artifacts]
 C -->|GCP| G[Dataform compile/dry run/execute分层]
 C -->|AWS| W[Glue IaC/script/role/runtime绑定]
 F --> V[六类gate绑定同一候选版本]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> R[Owner批准/兼容切流/独立数据恢复]
```

```mermaid
flowchart LR
 T[OLTP transactions] --> B[Bronze/Silver/Gold refresh]
 B --> G[Versioned Gold/index contracts]
 C[App/prompt/tool code] --> M[Release manifest/build/dependencies]
 M --> V[Isolated compile/SQL/data/rights checks]
 G --> V
 P[Production identity/connections] --> V
 V --> O[Owner review]
 O --> A[Old/new app compatible cutover]
 G --> A
 A --> E[Evidence/cache/result controls]
 E --> R[Code rollback versus data recovery]
```

```mermaid
sequenceDiagram
 participant M as Release manifest
 participant D as Data layer
 participant V as Validation
 participant A as App versions
 participant O as Owner
 M->>D: Approved definitions and destination mapping
 D-->>V: Actual data-contract/config versions
 M->>V: Code/build/dependencies/rights binding
 V->>V: Compile,SQL,data,permissions,health,compatibility
 V-->>O: Complete matched evidence or hold
 O->>A: Approved compatible traffic cutover
 A-->>O: Actual deployment and result evidence
 Note over D,A: Application cutover isn't atomic data rollback
```

![零售问数：版本合同先于数据层升级与应用切流](enterprise-data-ai-20261221/retail-data-ai-release-promotion/architecture.zh-CN.svg)

**Git merge、编译、目标环境绑定、数据验证与应用切流是不同状态；代码回滚不自动回滚业务数据。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用团队 | 原生版本边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | BI/RTI与Spark运营 | Git staging/publish/部署路径不同 | Pool/connection/capacity/rights与item支持 | 受支持item/验证/人工重绑 |
| Databricks [P3][P4] | Data+AI工程与Apps | Immutable bundle Preview与app切流不同scope | CLI/runtime/deps/health/持久状态/data兼容 | Build/compute/双跑/验证 |
| Snowflake [P5][P6] | 仓内dbt团队 | Mutable live/auto-compile/writeback不同 | 依赖/配置/target/log/per-query证据 | Warehouse/CI隔离/保留 |
| GCP [P7] | Dataform/BigQuery团队 | Compile不验证SQL/schema/IAM | Commit/overrides/SA/dry-run/execute分层 | 编译/查询/验证/环境治理 |
| AWS [P8][P9] | Glue/IaC团队 | Job定义非S3 code/data snapshot | 脚本/role/connections/runtime/参数固定 | Build/ETL/双环境/证据 |

比较data-layer promotion与配套应用release责任，不把Dataform、dbt或Glue当同一种交互Web app hosting。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A逐item人工协调与B统一versioned release协调，volume为gate检查/月，同六类证据/客户环境/保留。Build、runtime、cloud compute、双跑与恢复实际费用未报价另计。

`A = 2000 + volume × 65; B = 8000 + volume × 15`

| Release gate检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 30 | 3,950 | 8,450 |
| 120 | 9,800 | 9,800 |
| 600 | 41,000 | 17,000 |

合成发布协调交点: **120** release gate checks/month. 只表示相同验证范围的协调预算，不是最省云、发布时间、失败率或零停机SLA。

本地合同检查不是云PoC；实际需验证错环境/旧证据/缺失权限/依赖解析/health/data assertions/双版本兼容，以及独立数据恢复。


## 🛠️ 售前与生产落地 Checklist

- [ ] Release manifest绑定code/build/config/data/rights
- [ ] Secret值不入Git，prod数据不复制到dev
- [ ] 区分Git staging/publish/compile/execute/切流
- [ ] Mutable live/latest alias不当永久immutable版本
- [ ] 所有gate证据绑定实际候选版本与环境
- [ ] Unknown/missing/failed与passed分开保留
- [ ] Health与旧新app/Gold/tool兼容独立验证
- [ ] Owner批准、真实回执和code/data恢复分别记录

### 每日能力突破雷达（已核验与未核验分开）

近期核验：12-16 Databricks immutable bundle deployments为PublicPreview，12-18新Apps默认零停机并需显式依赖；当前Snowflake dbt mutable live与Dataform三阶段验证有明确文档边界。不声称本日新launch、云发布已执行或零停机实测。[P3][P4][P5][P7]

### Sources / 来源

- **[P1] [Fabric environments: Git and deployment pipelines](https://learn.microsoft.com/en-us/fabric/data-engineering/environment-git-and-deployment-pipeline)** — Git sync updates staging, then publish; deployment preserves published state. Custom pool references and deployment limitations require explicit destination mapping.; accessed 2026-12-22.
- **[P2] [Fabric Real-Time Intelligence lifecycle support](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/git-deployment-pipelines)** — Supported items, limited cross-workspace support and Direct Ingestion connection rebinding; not every resource/connection is automatically promoted.; accessed 2026-12-22.
- **[P3] [Databricks December capabilities](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec16 immutable bundle deployments PublicPreview; Dec18 zero-downtime default for new apps. Those features have different scopes.; accessed 2026-12-22.
- **[P4] [Databricks app zero-downtime deployments](https://learn.microsoft.com/en-us/azure/databricks/dev-tools/databricks-apps/zero-downtime-deployments)** — Build/start/cutover/drain behavior, health-check caveats, explicit new-app dependencies and local-state loss; no atomic downstream data migration guarantee.; accessed 2026-12-22.
- **[P5] [Snowflake dbt project objects](https://docs.snowflake.com/en/user-guide/data-engineering/dbt-projects-on-snowflake-understanding-dbt-project-objects)** — Current documented object has mutable live version; deploy/auto-compile/execution/writeback/per-query artifacts differ. No automatic update from workspace edits.; accessed 2026-12-22.
- **[P6] [Snowflake dbt dependencies](https://docs.snowflake.com/en/user-guide/data-engineering/dbt-projects-on-snowflake-dependencies)** — Prebundle dependencies or use approved external access; auto-compile and execution-time integration/writeback are different lifecycle moments.; accessed 2026-12-22.
- **[P7] [Dataform compilation lifecycle](https://docs.cloud.google.com/dataform/docs/configure-compilation)** — Compile/dry-run/execute are separate. Compilation doesn't access BigQuery or validate SQL, schemas or IAM; release/overrides/commitish determine generated artifacts.; accessed 2026-12-22.
- **[P8] [AWS Glue job declaration](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-glue-job.html)** — Job configuration includes role, connections, runtime, arguments and execution settings; code and data remain separate artifacts.; accessed 2026-12-22.
- **[P9] [AWS Glue job script location](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-glue-job-jobcommand.html)** — ScriptLocation identifies an S3 script path. Resource definition alone isn't an immutable script-content or data snapshot.; accessed 2026-12-22.

> 企业零售只读问数的发布架构；合成预算和本地证据一致性demo，不部署CI/应用，不执行云SQL或复制会员数据。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
