# 企业字段变更选型 FAQ：血缘图没画出下游，为什么仍不能直接删列或改业务口径？

> [English](enterprise-schema-change-lineage-impact-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/enterprise-schema-change-lineage-impact-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/enterprise-schema-change-lineage-impact-contract/cards.zh-CN.html)
> 企业Data+AI变更影响架构与合成预算；无生产目录扫描、权限扩大、schema修改、删除或上线。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **血缘是已捕获关系，不是全业务依赖清单**：采集路径、时间、身份可见性、外部资产与图展开范围都影响你看到什么。
- **选A原生血缘加受控人工影响评审**：稳定少量产品、owner和外部清单完整；选B统一依赖/变更合同**：跨平台、BI/Agent/API/导出更多且能维护producer、标识和回归。两者都不把“没画出来”当安全批准。
- **Fabric workspace图不等于全域下游**：外部只展示一层upstream，跨workspace downstream另走impact analysis；Viewer与特定连接路径有可见性/覆盖边界。[P1]
- **UC关系出现也不等于业务成功**：当前文档明确事务rollback后lineage事件仍可保留；rename、checkpoint/UDF等各有覆盖限制，图/系统表历史窗口也不同。[P2]
- **OpenLineage接收端不是自动发现器**：GCP API consumer、配置producer与AWS受支持自动路径/外部API要分开，namespace/object mapping和事件新鲜度都需owner维护。[P4][P5]
- **字段改动要回到业务合同**：同名rename、类型/单位/NULL变化、语义/权限、BI/Agent引用与外部消费需要实际回归和批准，不能只看图上节点数量。

## 🎯 客户与架构师 Q&A

### Q1: 血缘图为空，可能分别意味着什么？

可能是真无已登记依赖，也可能是未配置/不支持的采集、未执行过的路径、时间窗口不同、当前身份不可见、外部资产未注册、标识变更或图尚未展开。应同时记录平台/采集配置、capture范围/时间、可见权限、资产revision和已知外部清单，把未知标成未知。Fabric workspace图有跨workspace边界，Snowflake也按权限和逐级展开显示关系。[P1][P3] 不能为补图而默认授予全表数据读取权限，按获准metadata权限和owner协作核清范围。

### Q2: Fabric与Databricks原生血缘具体有哪些不能混淆的边界？

Fabric workspace lineage展示本workspace及一层外部upstream，跨workspace downstream应查独立impact analysis；Viewer看不到data sources，手工Mashup连接路径也有保证范围。[P1] UC可跨同metastore聚合已支持运行路径，外部资产要合格注册，部分Power BI连接有自动记录，不能笼统说外部全不支持。[P2] 当前UC文档还把Catalog Explorer历史保留与system lineage表滚动窗口分开；旧的“所有血缘只留一年”说法不适合直接套用。具体UI时间筛选、API/system表和最早捕获日分别核。

### Q3: 图上有边，为什么仍不证明这次数据或业务任务已成功？

边可以表示对象引用，也可以表示运行时读写/数据移动，语义不同。Snowflake区分materialized movement与非物化object dependency。[P3] Databricks当前文档明确事务随读写发lineage，即使事务rollback事件仍保留；因此不能把一条边当已提交Gold正确或工作流成功。[P2] 同样，存在关系不证明数据质量、新鲜度、源权限、业务用途或模型结果正确。变更评审要另查合格作业/发布/质量收据，必要时保留explicit HOLD，不从图形推断未经验证的成功。

### Q4: GCP和AWS接入OpenLineage，为什么还需维护producer与资产身份？

GCP官方索引明确ProcessOpenLineageRunEvent是consumer，接收由支持工具/服务产生的兼容事件，不是自己扫描所有外部过程；版本与不支持事件类型要按当前合同核。[P4] AWS DataZone对合格Glue/Redshift/配置Spark路径可自动采集，外部活动由相应API/producer补充，不能说所有路径都手动或都自动。[P5] namespace/name/sourceIdentifier、源与catalog资产revision映射不一致会分裂或错接节点；事件到达/历史也不等于依赖清单完整。metadata本身可能含敏感名称/SQL，访问与最小化同样要治理。

### Q5: 删除、rename或改类型/单位时，怎样做可交付的影响分析？

先定义变更类型、旧新schema/语义revision、可见/已捕获范围、owner和已知消费合同。UC明确rename后lineage不保留，不能期待自动无缝续接旧节点；用获准迁移登记与回归处理。[P2] 清点SQL/view、pipeline、semantic model、BI、Data Agent配置/示例、API/导出及外部消费者；不是每条prompt或离线文件都会出现在运行血缘中。对grain、NULL、单位、时间口径、权限、兼容层和回滚做获准fixture/消费路径验收，计划owner批准生效和退役窗口，不实际执行任何删列/改表。

### Q6: 统一依赖目录能否替代所有平台权限与测试？

不能。统一目录可保存原生/外部/人工声明关系的来源、版本、时间、owner与未知覆盖，但不应伪装成一个自动正确的万能图。元数据可见性不授予源数据读取，tag/masking图示也不自动执行全部下游保护或批准发布。保留各平台权威资产/权限及实际回归收据，跨平台映射和不可见节点交获准owner处理；不复制秘密SQL或私人名称到公开归档。对未观测、未确认与已废弃关系分状态管理，不能把过期edge永久当活跃消费。

### Q7: TCO与PoC该如何比较，而不是只数图上节点？

N获准变更评审/月；合成A原生图加人工=1500+110N、B依赖合同/编排=6500+10N，在50次/月相交。固定同资产/消费范围、可见性、事件覆盖/新鲜度、owner回执、业务/权限回归与回滚SLO；缺外部覆盖的便宜方案不直接入选。计采集/查询、producer/标识维护、历史存储、敏感metadata保护、外部owner、fixture、变更/回滚与值班。获准合成/沙箱PoC覆盖masked节点、跨workspace、rename、rollback边、未跑过的消费、外部映射与旧edge；本轮无真实扫描、依赖覆盖率、改动成功率或P95。

## 🧭 架构、决策树与时序

原生运行关系、对象依赖和外部声明保留各自来源/范围/版本，经获准资产映射与owner评审形成候选影响清单，再执行独立业务/身份/消费回归与发布批准；图上空白或有边均不自动批准变更。

```mermaid
flowchart TD
 A[企业字段/schema/口径变更] --> B[固定旧新revision与批准资产范围]
 B --> C[查原生capture/时间/权限/图展开范围]
 C --> D[补合格外部关系与owner消费清单]
 D --> E{覆盖/标识/责任已确认?}
 E -->|否| F[显式未知/HOLD; 不扩大权限]
 E -->|是| G{稳定少量产品且人工评审可控?}
 G -->|是| H[原生图加受控人工影响评审]
 G -->|否| I[统一依赖合同/编排与producer维护]
 H --> J[业务/身份/消费回归与回滚验收]
 I --> J
 J --> K[Owner批准范围内发布; 旧依赖分阶段退役]
```

```mermaid
flowchart LR
 N[Native runtime lineage and object dependencies] --> M[Qualified asset/revision mapping]
 E[Configured external producers and owner declarations] --> M
 M --> C[Capture time permissions scope and unknown coverage]
 R[Approved old/new schema and semantic contract] --> I[Candidate consumer impact set]
 C --> I
 I --> T[Business identity compatibility and rollback tests]
 T --> O[Owner-approved release/retirement gate]
 O --> V[Observed consumer revisions and outcomes]
 V --> H[Versioned minimized impact evidence]
```

```mermaid
sequenceDiagram
 participant O as Change owner
 participant C as Lineage/catalog
 participant E as External owners
 participant T as Validation
 O->>C: Approved assets and old/new revisions
 C-->>O: Captured relationships with scope/time/visibility limits
 O->>E: Qualified consumer contract confirmation
 E-->>O: Confirmed dependencies or explicit unknown
 O->>T: Candidate impacts plus business/rights/rollback contract
 T-->>O: Qualified evidence or HOLD
 O->>O: Approve scoped release under existing process
 Note over O,T: No live catalog scans, grants, schema changes or deployments
```

![字段变更：已捕获血缘到获准影响评审](enterprise-data-ai-20261222/enterprise-schema-change-lineage-impact-contract/architecture.zh-CN.svg)

**无edge不是无依赖；有edge不是已提交业务成功；metadata可见不授予数据读取；统一目录不替代原生权限和回归。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 关系来源 | 不可省的边界 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1] | workspace项目与跨workspace评审 | 本地图及一层外部upstream/impact另查 | Viewer/连接路径/跨workspace覆盖不同 | workspace边界/外部owner/回归/权限 |
| Databricks [P2] | UC运行关系与注册外部资产 | 支持查询、模型/外部等合格capture | rename/时间/API scope；rollback边非成功；impact Beta | producer/标识/历史来源/消费与业务收据 |
| Snowflake [P3] | 库内movement与对象依赖 | 原生关系及合格外部/可见图 | 依赖非数据移动；权限/分组/展开影响可见 | 对象支持/可见性/tag与独立回归 |
| GCP [P4] | Knowledge Catalog与合格producer | OpenLineage consumer/API及配置来源 | consumer不自动产生所有运行关系 | 支持事件/namespace/到达/历史/外部覆盖 |
| AWS DataZone [P5] | Glue/Redshift/外部数据产品 | 支持自动路径加OpenLineage APIs | sourceIdentifier/版本/生产者消费者可见不同 | 配置/资产映射/owner/外部事件/回归 |

比较可解释的capture、覆盖与变更责任，不把节点数、箭头或catalog开关当业务依赖全集。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N获准评审，固定相同资产/消费/覆盖/身份/owner/回归/回滚合同。A原生图加人工，B统一依赖合同/编排；非vendor费率或覆盖测量。

`A = 1500 + volume × 110; B = 6500 + volume × 10`

| 获准变更评审/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,600 | 6,600 |
| 50 | 7,000 | 7,000 |
| 200 | 23,500 | 8,500 |

合成影响评审实施预算交点: **50** approved change reviews/month. 50次/月只对应预算线，不是依赖覆盖率、发现速度或平台规模上限。

未扫描生产catalog/SQL、提升权限、改schema/删除/部署；无真实依赖覆盖率、发布成功率、完整血缘或P95声明。Google限官方索引证据。


## 🛠️ 售前与生产落地 Checklist

- [ ] 旧新schema/语义revision与变更类型明确
- [ ] capture路径/时间/权限/图边界有证据
- [ ] native/external/manual关系来源分开
- [ ] namespace/资产标识/rename映射经owner核
- [ ] BI/Agent/API/导出外部消费不只看SQL图
- [ ] 有边不当成功、无边不当无依赖
- [ ] 业务/身份/兼容/回滚回归独立验收
- [ ] metadata最小化、未知HOLD与owner发布批准

### 每日能力突破雷达（已核验与未核验分开）

当前UC lineage扩展到合格模型服务/provider与external assets等路径，但impact analysis仍有Beta范围；Catalog Explorer历史与system表窗口、事务rollback仍留边的语义也必须分开。[P2] Fabric workspace图的跨workspace/Viewer边界和GCP OpenLineage consumer/producer分工说明，统一图不等于无盲区。[P1][P4]

### Sources / 来源

- **[P1] [Lineage in Microsoft Fabric](https://learn.microsoft.com/en-us/fabric/governance/lineage)** — Workspace lineage shows local items and one-level external upstream. Other-workspace downstream requires impact analysis. Viewer cannot see data sources; manual Mashup paths have coverage limitations. Absence in the current graph is not proof of no business dependency.; accessed 2026-12-23.
- **[P2] [Lineage in Databricks Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/data-lineage)** — Supported runtime lineage, registered/external assets and some Power BI connections have distinct capture paths. Current docs distinguish Catalog Explorer historical retention from rolling system tables, and list rename/checkpoint/UDF/path/temp limitations. Transaction lineage can persist after rollback; it is not committed-business-success evidence. Impact analysis has Beta scope.; accessed 2026-12-23.
- **[P3] [Snowflake Data Lineage](https://docs.snowflake.com/en/user-guide/ui-snowsight-lineage)** — Tracks both materialized data movement and nonmaterialized object dependencies; permissions, supported objects and graph expansion/grouping govern visibility. Tag/masking views help review but do not automatically approve a schema change or certify full application dependencies.; accessed 2026-12-23.
- **[P4] [Google Knowledge Catalog OpenLineage integration](https://docs.cloud.google.com/knowledge-catalog/docs/open-lineage)** — Official indexed docs distinguish the Data Lineage API as an OpenLineage consumer from configured producers. Supported RunEvent versions are not support for every event type or a promise to discover all external processes. Direct retrieval failed; current project configuration was not inspected.; accessed 2026-12-23.
- **[P5] [Amazon DataZone data lineage](https://docs.aws.amazon.com/datazone/latest/userguide/datazone-data-lineage.html)** — Supported Glue/Redshift/configured Spark paths can capture automatically; external activities can be supplied through OpenLineage-compatible APIs. Namespace/name/sourceIdentifier mapping, history and producer/consumer visibility matter. It does not imply every S3/app/prompt dependency is automatically discovered.; accessed 2026-12-23.

> 字段变更影响架构/合成预算；无生产扫描、权限扩大或上线。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
