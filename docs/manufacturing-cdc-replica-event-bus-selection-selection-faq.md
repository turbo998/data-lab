# 制造业 CDC 选型 FAQ：要的是分析副本还是业务事件总线，为什么不能都叫“实时同步”？

> [English](manufacturing-cdc-replica-event-bus-selection-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/manufacturing-cdc-replica-event-bus-selection/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-cdc-replica-event-bus-selection/cards.zh-CN.html)
> 采购/库存数据交付架构与合成预算；不启用CDC、创建publication/slot/topic、切换同步方法、改保护或连接生产数据库。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先问下游要什么**：经营看板/问数要获准当前分析产品；多服务订阅、重放与业务处理要显式事件合同。两个需求可以并存，但不是一个Mirror按钮。
- **选A托管分析复制**：来源/对象/保护与目标平台匹配、主要消费是Gold分析；**选B工程CDC/事件层**：需要获准多消费/路由/重放且团队能承担broker、sink与消费端。不能只比“延迟很低”。
- **行更改不是业务事件**：库存行update不天然等于可执行补货/扣货命令；必要时采用获准应用outbox/业务事件与独立消费者，不让CDC直接批准交易。[P4][P5]
- **Mirror也分三类**：database复制、metadata shortcut引用、open mirroring落变更合同不同；Snowflake来源的managed表、Iceberg与view又有区别。[P1][P3]
- **Fivetran/ADF不能一概而论**：Fivetran逻辑与Query-Based不同，方法切换需历史同步；ADF连续CDC资源、native CDC、incremental/watermark也不同。[P6–P9]
- **五平台按来源与交付职责选**：Fabric、Lakeflow、Openflow、Datastream、DMS都有具体source/target/network与恢复责任，数据复制不等于策略/事件语义全复制。

## 🎯 客户与架构师 Q&A

### Q1: 为什么同一批库存变化，财务看板和采购服务需要不同交付？

看板通常关心经核对的当前库存/期间变化和水位；服务订阅还关心事件类型、实体键、顺序范围、重放、重试与副作用。数据库行更改只是技术事实，不能自动推导业务意图或给下游扣货/付款授权。先定义分析产品与业务事件的各自owner、范围、保留和恢复合同。二者可以共享获准capture基础，但要分清current table、change journal、消息分发与领域事件；不要因为有CDC就省掉业务服务。

### Q2: 什么时候先看Fabric Mirror，什么时候评估Debezium+Kafka？

既有Fabric且来源适配、主要要OneLake当前视图与分析，可优先核Mirror；它不自动提供任意应用consumer group/事件保留/重放接口。[P1] 需要显式事件分发/多消费、开放sink或自控回放时，评估Debezium+Kafka及消费者/Silver工程；Debezium还可用Server/embedded Engine，不是永远必须部署Kafka。[P4] 如果确需业务事件，应用outbox配合路由是已有模式，但仍须事件ID、重复处理与业务副作用合同。[P5] 不从组件名字推导全链路exactly-once或无限历史，analytics-only与运营事件范围不能偷换后比价。

### Q3: Fabric Snowflake/PG来源有哪些不能跨组件套用的条件？

Azure PostgreSQL此页面针对Flexible Server，已GA且有私网/gateway路径，compute tier与HA/version条件仍需核；不能推广到任意托管PG。[P2] Snowflake来源中managed表是复制，Iceberg是metadata/shortcut路线，views与materialized views按文档周期同步，不能都当相同实时水位。源Snowflake细粒度安全要在Fabric目标重新配置。[P3] 当前受限制inline-unload环境可用storage integration staging，保留控制按获准路径配置，不关闭源限制“让它能连”；它也不消除staging。认证/网络/保护按来源核，不把Cosmos或其他源的identity支持套到Snowflake。

### Q4: Fivetran逻辑/Query-Based，ADF watermark/native CDC到底差在哪？

Fivetran当前官方检索内容列Logical与Query-Based，Teleport已被替代，FAQ说切换方法需historical sync；本轮官网直读406，具体删除/版本/连接限制留项目完整核验，不伪称已测。[P6][P7] ADF文档则区分可连续运行的CDC factory resource、connector-qualified native mapping-flow CDC，以及auto incremental/客户watermark pipeline。Timestamp/key watermark筛修改区间，本身不凭空产生已删行；Change Tracking/native CDC有各自支持合同，因此不能说ADF只能轮询或不能抓delete。[P8][P9] 方法/源/目标和保留一起选，不为避免初始同步擅自换权限或跳过对账。

### Q5: 哪些看似运维小改动会影响恢复或历史完整性？

ADF默认checkpoint与pipeline/activity名字有关，重命名或debug行为可能改变起点，需按原文保留正确checkpoint key与发布验证。[P8] Lakeflow数据库connector把持续gateway、staging与apply pipeline拆开，暂停apply不等于capture也暂停或账单为零。[P10] Openflow PG当前state/journal、replication key与源操作各有约束；无合格key时更新/删除不可想当然，TRUNCATE不会自动变成一批delete传播。[P11] PoC用获准合成/沙箱覆盖重启、过期、乱序/重复、snapshot切换、schema与源运维动作，不操作真实业务表来“试一下”。

### Q6: 五个平台与组件怎么选，治理和业务水位由谁兜底？

Fabric核source-specific mirror与目标权限；Databricks核gateway/暂存/apply及Delta产品；Snowflake Openflow核current+journal/keys/操作；Datastream核BQ复制或Cloud Storage变更输出/下游集成；DMS核source/target endpoints与AWS侧要求。[P1][P3][P10–P13] Debezium/Fivetran/ADF是另一个采集/交付维度，可与分析平台组合，不是另五套语义引擎。源访问、捕获身份、landing/consumer与最终用户策略分别留证；每表低lag不自动证明跨表/系统业务一致快照，Gold发布前还需资源范围、键、删除、类型和业务对账。

### Q7: TCO怎样避免把Mirror单表副本和完整Kafka平台硬比？

这里预算只比较同一analytics-only产品交付：N个固定体量/变更率/保留/水位/保护与恢复的来源，合成A托管=1800+180N、B工程CDC加同scope分析sink=8100+75N，在60来源相交，不是连接器真实费率。若必须有运营事件总线，Mirror-only不合格，需给A补齐获准事件路径后重新定scope/报价，不能沿用此预算宣布便宜。计源资源/log保留、initial/reseed、网络/gateway、broker/staging、apply/目标查询、历史/重放、权限/审计、值班和恢复。Fivetran行量、Fabric容量、DBX持续gateway、Kafka资源不能当等价单位。未运行CDC，没有原生吞吐/延迟或实际成本结论。

## 🧭 架构、决策树与时序

当前分析产品与业务事件分流：源适配capture可供Silver/Gold，也可供获准消息路径；领域事件经业务outbox定义，消费副作用与分析读取保持独立权威。

```mermaid
flowchart TD
 A[制造库存/采购数据交付] --> B[定义analytics产品与运营事件需求]
 B --> C{只需获准分析且原生source匹配?}
 C -->|是| D[核托管Mirror/replication]
 C -->|需路由/多消费/重放| E[核工程CDC或合格事件输出]
 D --> F[验源/目标/保护/水位与恢复]
 E --> G[验topic/consumer/sink/retention与副作用]
 F --> H[Silver/Gold键/删除/类型/跨表对账]
 G --> H
 B --> I{需要领域业务事件?}
 I -->|是| J[获准业务outbox/事件合同; 不猜行意图]
 J --> G
 H --> K{同scope且硬门槛通过?}
 K -->|否| L[显式停止/缺口; 不低价补偿]
 K -->|是| M[比较完整TCO并批准消费边界]
```

```mermaid
flowchart LR
 O[Approved OLTP table changes] --> M[Qualified managed analytical replica]
 O --> C[Engineered source-qualified CDC]
 C --> T[Change topics with retention and offsets]
 T --> S[Qualified analytical sink]
 M --> G[Silver/Gold current and approved history]
 S --> G
 A[Authorized application transaction] --> B[Approved business outbox]
 B --> D[Domain-event routing]
 D --> E[Authorized operational consumers]
 G --> Q[BI/Data Agent with watermark]
 P[Source/capture/target/consumer policy contracts] --> M
 P --> T
 P --> E
```

```mermaid
sequenceDiagram
 participant O as Source owner
 participant C as Capture path
 participant A as Analytical sink
 participant E as Event consumer
 O->>C: Approved snapshot/change scope and recovery contract
 C-->>A: Source-qualified changes with keys/revisions
 A->>A: Reconcile types deletes current/history and watermark
 C-->>E: Only approved event delivery when configured
 E->>E: Validate event contract identity replay and effects
 Note over O,E: Domain intent needs explicit application/outbox semantics, not arbitrary row inference
 Note over C,A: No CDC, source configuration, topics or sink calls executed in this study
```

![制造CDC：当前视图、变更事件与业务意图](enterprise-data-ai-20261222/manufacturing-cdc-replica-event-bus-selection/architecture.zh-CN.svg)

**复制表不是消息总线；行更改不是领域命令；low lag不是全业务一致；源权限、目标策略和消费者副作用各自验收。**

## 📊 平台与架构选型矩阵

| 路径 | 适用画像 | 交付语义边界 | 责任/治理 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric Mirror [P1–P3] | 来源匹配且主消费为Fabric分析 | database/metadata/open不同；对象水位/目标权限分开 | 源/网络/保护/初始负载；Snowflake策略重配/获准staging | 源/查询/容量/网关/reseed；不是通用event bus |
| Debezium+Kafka [P4][P5] | 能运营事件/消费者/sink的团队 | capture→topics→sinks；domain outbox另有业务合同 | offset/retention/keys/schema/consumer副作用/访问 | broker/Connect/sink/网络/历史/值班；Server/Engine另评估 |
| Fivetran [P6][P7] | 希望托管采集且connector/方法匹配 | Logical/Query-Based不同，切换需historical sync | 官网检索证据，直读406；源/删除/版本/恢复细核 | 许可行量/初始/历史/目标/运维；非统一每源报价 |
| ADF [P8][P9] | 已有集成编排与支持的native CDC源 | 连续CDC资源、native mapping与watermark不同 | checkpoint身份/源方法/转换/target delete语义 | dataflow/活动/扫描/源/恢复；不能一概叫batch-only |
| Databricks Lakeflow [P10] | Lakehouse与受管数据库摄取 | 持续gateway、staging与apply不同阶段 | classic gateway/source log、serverless apply/目标 | gateway闲置也计费、暂存/apply/query/值班 |
| Snowflake Openflow [P11] | PG到Snowflake报告/current+journal | replication key、source操作、journal与state分开 | source identity/截断不传播/故障恢复与schema | runtime/warehouse/源/历史/对账；无全事件保证 |
| GCP Datastream [P12] | GCP复制或合格变更输出 | BQ replica与Cloud Storage events/集成分开 | source族/版本/Preview、私网、下游/回填 | capture/target/Dataflow/网络/历史；不是品牌推断 |
| AWS DMS [P13] | 匹配AWS端点与目标支持的复制 | source/target endpoint合同，不是任意平台总线 | 至少一端AWS的所述路径、源保留/目标语义 | replication/目标/网络/恢复/值班；scope相同再比 |

分析平台、采集组件、消息总线与领域事件是不同维度；按相同获准交付合同组合，不靠产品名宣称等价。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月，仅analytics-only同scope交付；N固定体量/变更率/水位/保留/保护的来源。A托管复制，B工程CDC+同分析sink。运营事件需求须补齐路径后重算，不能用本表跨scope排名。

`A = 1800 + volume × 180; B = 8100 + volume × 75`

| 合格同scope来源/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 3,600 | 8,850 |
| 60 | 12,600 | 12,600 |
| 200 | 37,800 | 23,100 |

合成分析交付预算交点: **60** matched analytical sources/month. 60来源只是固定假设预算线相交；不是连接器上限、原生CDC吞吐或运营事件平台报价。

未连接源、启用CDC/slot/publication、创建topic、切换方法、重启真实pipeline或执行DML；没有吞吐/延迟/保留恢复或真实账单。Fivetran仅官方索引内容核对，直读406。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分清analytics当前/历史与运营/领域事件
- [ ] 逐源核family/version/object/method及保护
- [ ] 固定源/表generation/keys与delete/操作合同
- [ ] capture/gateway、staging、apply、sink和consumer职责分开
- [ ] checkpoint/offset/retention/重启与方法切换有获准计划
- [ ] 不把行变化当扣货/付款命令或自动exactly-once
- [ ] 源策略与目标/consumer受众分别验且不降级保护
- [ ] 同scope计initial/reseed/历史/网络/运维与恢复TCO

### 每日能力突破雷达（已核验与未核验分开）

Fabric当前PG Flexible Server页面已GA并说明私网/HA与tier条件；Snowflake来源同时列database与Iceberg metadata路径、目标细粒度策略重配及受限制环境的storage integration staging。[P2][P3] Fivetran官方索引内容说Teleport已被Query-Based替代，方法切换需历史同步；官网直读406仍留明确限制。[P6][P7] ADF当前文档区分连续CDC资源与batch pipeline，不能沿用“ADF一律batch”。[P8]

### Sources / 来源

- **[P1] [Fabric mirroring approaches](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Database mirroring replicates data, metadata mirroring references data through shortcuts, and open mirroring accepts qualified change data. Source methods/freshness/billing differ; a current analytical replica is not a generic operational event bus.; accessed 2026-12-23.
- **[P2] [Mirroring Azure PostgreSQL flexible server](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql)** — This specific Azure source is GA, supports qualified private-network paths and excludes Burstable tier; source snapshot/log pressure and HA/version limits still matter. Not arbitrary hosted PostgreSQL equivalence.; accessed 2026-12-23.
- **[P3] [Fabric mirroring from Snowflake](https://learn.microsoft.com/en-us/fabric/mirroring/snowflake)** — Managed-table replication, Iceberg metadata shortcuts and periodic view sync differ. Source granular security must be configured at the target. Storage integration supports restricted staging without disabling inline-unload restrictions; staging remains.; accessed 2026-12-23.
- **[P4] [Debezium architecture](https://debezium.io/documentation/reference/stable/architecture.html)** — Kafka Connect source/sink roles, change topics and alternative Server/Engine deployments are explicit. Do not claim Debezium always requires Kafka or that capture alone implements analytical sinks/business effects.; accessed 2026-12-23.
- **[P5] [Debezium outbox event router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html)** — Application outbox events and connector routing provide a deliberate business-event pattern, distinct from inferring domain intent from arbitrary changed rows. Consumers still need event identity and effect/replay contracts.; accessed 2026-12-23.
- **[P6] [Fivetran PostgreSQL methods](https://fivetran.com/docs/connectors/databases/postgresql)** — Official indexed excerpts list Logical versus Query-Based and state Teleport was replaced. Full direct retrieval returned 406, so specific method/deletion/version restrictions require project verification.; accessed 2026-12-23.
- **[P7] [Fivetran PostgreSQL method switch](https://fivetran.com/docs/connectors/databases/postgresql/troubleshooting/switch-query-based-logical-replication)** — Official indexed FAQ says switching Query-Based/logical methods requires historical sync; direct page returned 406. No switch or source access was attempted.; accessed 2026-12-23.
- **[P8] [Azure Data Factory CDC approaches](https://learn.microsoft.com/en-us/azure/data-factory/concepts-change-data-capture)** — Continuous CDC factory resources, connector-qualified native mapping-flow CDC and auto-incremental/customer watermark patterns differ. Pipeline/activity names affect default checkpoint identity.; accessed 2026-12-23.
- **[P9] [ADF watermark versus Change Tracking](https://learn.microsoft.com/en-us/azure/data-factory/tutorial-incremental-copy-overview)** — Timestamp/key watermark queries and SQL Change Tracking have different change/delete semantics. Do not call all ADF replication timestamp polling or say ADF cannot capture deletes.; accessed 2026-12-23.
- **[P10] [Lakeflow managed database ingestion](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/cdc-overview)** — Continuous classic-compute gateway, staging and serverless apply pipeline have separate ownership/costs. An idle scheduled apply stage does not make the continuously running gateway free.; accessed 2026-12-23.
- **[P11] [Openflow PostgreSQL connector](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/postgres/about)** — Current state plus journal, supported replication identity and source operations differ. TRUNCATE is ignored and not equivalent to propagated row deletes. No database or runtime was changed.; accessed 2026-12-23.
- **[P12] [Google Datastream overview](https://docs.cloud.google.com/datastream/docs/overview)** — BigQuery replication differs from change-event output to Cloud Storage and downstream Dataflow/PubSub integrations. Source families/versions/Preview and target paths must be qualified.; accessed 2026-12-23.
- **[P13] [AWS DMS concepts](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Introduction.html)** — Source/target endpoint replication has explicit constraints, including an AWS endpoint requirement for the described DMS path. It is not an unrestricted any-platform message bus.; accessed 2026-12-23.

> 企业CDC/分析副本/事件总线选型研究；无源配置、数据迁移、消息投递、业务交易、低层引擎源码或云benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
