# 多租户 SaaS 数据升级选型 FAQ：schema 兼容不等于指标、权限与检索兼容

> [English](saas-schema-semantic-evolution-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/saas-schema-semantic-evolution/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/saas-schema-semantic-evolution/cards.zh-CN.html)
> 合成SaaS版本升级与预算；未修改真实schema、停止pipeline、重播客户数据或部署新版本。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有Gold/BI可采用版本化数据合同，但PostgreSQL镜像现有表DDL需stop/restart、可能全表reseed，源权限也不继承；不能以加一列很简单估整个升级。[E1][E10]
- **Databricks**：schema evolution/column mapping有明确写入/流读取边界；CREATE OR REPLACE VIEW可清除tag/direct policy，consumer feature版本也不同，升级需数据与策略一起验。[E2][E3][E4]
- **Snowflake**：file/Snowpipe自动schema与Openflow CDC不是同机制；rename可变drop/add并保留旧列，新列老行NULL，precision/type错误可停复制。[E5][E6]
- **BigQuery / AWS**：BigQuery新增/类型/index/metadata规则分开，AI index Preview限制schema/备份操作；Glue兼容mode验证producer/consumer数据格式，不证明Gold指标或所有历史读者不变。[E7][E8][E9]
- **共同门禁**：原schema、业务语义、权限、索引与客户端版本分别记录；默认值不掩盖unknown，dual-version按批准合同切换，rollback保留新写入与审批证据。

## 🎯 客户与架构师 Q&A

### Q1: 客户真正担心升级后哪个行为变了？

多租户客户不同步升级，新增字段可能让旧报表空值、重复join或改变销售/税费口径。先定义producer schema、public数据合同、semantic metric与consumer最低版本。新增字段虽然可读取，也可能改变计算、过滤和导出权限；不能以DDL成功作为客户体验验收。

### Q2: 怎么区分兼容变更与业务语义变更？

字段新增/nullable/type范围属于结构合同；净销售改含税、业务日切换、订单与发货日期、缺失值含义属于semantic合同。明确哪些版本保持旧结果，哪些新metric要显式发布。保留原值与质量标记，不用NULL→0或补默认值伪装完整迁移，旧客户也不能因新字段自动获得更多数据。

### Q3: Fabric镜像为什么可能需要重播预算？

当前Azure PostgreSQL镜像现有表add/remove/type DDL不直接支持，需stop/restart；starting会reseed所有表。Source权限不传播，部分类型/precision可缺失或NULL，需对账而非当真实空值。镜像schema、Gold/BI measure、data-agent template与source权限分别验收；操作要授权并评估暂停/积压，本研究不执行。[E1][E10]

### Q4: Databricks自动evolution是否可以全session打开？

官方更推荐逐次write的WITH SCHEMA EVOLUTION/mergeSchema而非session全局开关。Schema更新与并发write冲突，会终止读该表的stream。Column mapping/type widening和消费者版本另外核验。View replace可能清掉governed tags/direct policies，不能为修SQL临时扩大权限；变更前后策略、consumer与Gold结果同时验证。[E2][E3][E4]

### Q5: Snowflake为什么同样rename会出现新旧两列？

Openflow把rename当drop/add，旧列保留soft-deleted名字，新列不对老行自动backfill。新的current列NULL不等于原值不存在；按批准版本映射/重算，不能静默丢历史。File/COPY/Snowpipe的automatic schema有自身参数/privilege/架构限制，ordinaryINSERT不自动evolve；SchemaEvolutionRecord缺失也不证明没有变化。[E5][E6]

### Q6: BigQuery schema更新和AI index如何一起处理？

新增字段有nullable/repeated限制，INFORMATION_SCHEMA可能滞后，可用tables.get核对当前schema，但这不验证业务结果。AI index Preview不支持在保有index时drop/rename/change indexed columns，copy/clone/snapshot也受限制。先计划index重建/模型/权限与恢复合同，再迁移消费者；不假定DDL免费就升级免费。[E7][E8]

### Q7: Glue Registry通过BACKWARD是不是所有历史客户都安全？

不。Mode与checkpoint决定比较哪个producer/consumer版本，BACKWARD/FORWARD/FULL及ALL系列范围不同。格式可deserialize不证明字段单位、join、metric或权限不变，兼容新旧两版也不自动覆盖长期保留的所有历史版本。Registry免费不取消Kafka/Kinesis/Flink、重放、存储、验证与on-call成本。[E9]

### Q8: 如何安排dual-version、cutover与rollback？

先在隔离测试中验证source、Silver、Gold、policy、index、template与consumer；为breaking变更提供v1/v2明确路由和弃用计划。按tenant/合同批准切换，核验水位、行数/金额/分群结果与权限，不让未知状态自动进入新版。Rollback恢复映射/代码/策略与处理new writes，不是简单删除新列；保留审计与成本，本研究只设计流程。

### Q9: TCO与验收应该怎么对齐？

固定客户版本分布、changed bytes、backfill/reseed量、consumer/index重建、停机窗口、延迟与回退要求。计入双版本存储/compute、源读取、缓存/索引、策略测试、对账和人工。比较同一消费者合同，不拿一个低DDL费或兼容mode证明低总成本；旧客户端未支持新table feature时先保留安全旧路径。[E1][E2][E4][E8][E9]

## 🧭 架构、决策树与时序

Producer schema、Silver质量与Gold语义分层；策略/index/消费者版本进入同一变更清单。批准双版本路由与重播后验证水位、结果和权限，回退保留新版写入证据。

```mermaid
flowchart TD
 A[多租户数据升级] --> B{既有数据底座?}
 B -->|Fabric| F[Mirror/reseed +Gold/template合同]
 B -->|Databricks| D[Per-write evolution/streams/policy保留]
 B -->|Snowflake| S[File自动schema与Openflow分开]
 B -->|BigQuery| G[Schema/AI index/metadata边界]
 B -->|AWS| W[Registry mode/checkpoint +pipeline]
 F --> C[Schema semantic policy index consumer版本]
 D --> C
 S --> C
 G --> C
 W --> C
 C --> T[安全dual-version/重播与结果权限验收]
 T --> H[Tenant批准cutover/rollback]
```

```mermaid
flowchart LR
 P[Producer schema] --> S[Silver原值/质量/version]
 S --> G[Gold v1/v2语义]
 G --> C[Consumer合同/路由]
 A[Policy/身份] --> C
 I[Index/model/template版本] --> C
 C --> V[水位/金额/分群/权限验收]
 V --> H[Tenant批准切换]
 H --> R[Rollback/新版写入处理]
 B[Replay/backfill/源读取计划] --> S
 D[变更审计/consumer支持矩阵] --> V
 D --> R
```

```mermaid
sequenceDiagram
 participant P as Producer
 participant S as Silver/Gold
 participant V as 验收
 participant C as 客户版本
 participant R as 回退
 P->>S: 已批准schema/semantic与重播计划
 S->>V: v1/v2水位/结果/policy/index
 V-->>C: 允许版本与已核验边界
 C->>C: 按tenant合同批准cutover
 C-->>R: 新写入/结果/权限证据
 R->>V: 回退mapping/代码/策略与重放验收
 Note over S,C: DDL/registry成功不自动证明业务兼容
```

![SaaS升级：schema、语义、策略与消费者版本分离](enterprise-data-ai-20261220/saas-schema-semantic-evolution/architecture.zh-CN.svg)

**兼容格式、成功DDL与正确业务升级是不同状态；权限、未知值、历史读者与新写入不能被默认值或回退删除掩盖。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与演进路径 | 升级/权限边界 | 开发运维成本 | TCO与回退门禁 |
| --- | --- | --- | --- | --- |
| Fabric [E1][E10] | Mirror/Silver/Gold/BI版本 | PG DDL需restart/reseed；权限不传播；template另验 | 源维护/重播/指标与agent配置协同 | Source/重播/双版本/compute/停用/人审 |
| Databricks [E2][E3][E4] | Per-write schema/column mapping | 写冲突/stream终止；view policy可能清除；client矩阵 | Schema/policy/consumer可代码化，但需协同 | 重播/index/双版本/运行/策略与client升级 |
| Snowflake [E5][E6] | COPY/Snowpipe或OpenflowCDC | Rename soft drop/add；NULL/backfill/precision/记录不同 | Connector与file schema/semantic分别维护 | Source读/warehouse/runtime/reseed/旧新字段/对账 |
| BigQuery [E7][E8] | Schema DDL +语义/AI index | 新增mode/metadata滞后；AI index列/备份限制 | Schema/query/index/恢复与consumer一起迁移 | Query/storage/index/model/rebuild/双版本/人力 |
| AWS [E9] | Registry +数据pipeline/Gold | Mode/checkpoint格式合同，不证明semantic/policy | Producer/consumer/Silver/Gold/权限与历史版本协调 | Registry免费，stream/replay/storage/测试/运营另计 |

按相同consumer版本、语义与权限合同比较。Nullable字段、soft-deleted历史列与metadata滞后不能解释成真实业务零值。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A兼容过渡与B独立dual-version路径预算，volume为GB验证/重播/月（逻辑预算单位），双方同consumer/权限合同。不是provider价目或实际停机/迁移效果。

`A = 1000 + volume × 7; B = 3500 + volume × 2`

| GB验证/重播/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 1,700 | 3,700 |
| 500 | 4,500 | 4,500 |
| 2,000 | 15,000 | 7,500 |

合成演进路径成本交点: **500** GB validation/replay per month. 纳入源读取、双版本、index重建、停用/积压、对账与rollback；交点不证明兼容或业务结果。

PoC目标（非测量）：同版本/tenant的add/rename/type/NULL、stream/CDC、policy/index/template、金额/行数与backfill/cutover/rollback。无真实DDL、停流、删除或部署。


## 🛠️ 售前与生产落地 Checklist

- [ ] 变更前明确producer/public/semantic与consumer版本
- [ ] NULL/默认值与单位/业务口径有owner
- [ ] 验证镜像/CDC DDL/reseed和source权限
- [ ] Per-write evolution、stream与client支持矩阵核验
- [ ] View replace前后governed tags/策略不丢失
- [ ] Index/model/template与schema迁移共测
- [ ] 按tenant安全dual-version与批准切换
- [ ] Rollback处理new writes，TCO含replay/双跑/对账

### 每日能力突破雷达（已核验与未核验分开）

本轮核验：Databricks12-15 schema演进与stream/write冲突、view policy preservation Preview和OpenSharingclient支持不同；FabricPG镜像existing-table DDL需restart/reseed；SnowflakeOpenflowrename soft drop/add与file schema机制不同；BigQueryAI index Preview限制schema/backup操作。未将兼容mode/DDL成功当无停机实测，也未声称本日新发布。[E1][E2][E3][E4][E5][E6][E8]

### Sources / 来源

- **[E1] [Fabric PostgreSQL mirror limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-database-postgresql-limitations)** — Nov 5: existing-table DDL unsupported without stop/restart, restart reseeds tables, source rights not propagated, unsupported/overflow types can be absent/null.; accessed 2026-12-21.
- **[E2] [Databricks schema evolution](https://docs.databricks.com/aws/en/tables/update-schema)** — Dec 15: concurrent-write conflicts/stream-reader termination, per-write evolution preferred, column mapping/type changes and new-column nulls.; accessed 2026-12-21.
- **[E3] [Databricks policy preservation](https://docs.databricks.com/aws/en/data-governance/unity-catalog/abac/requirements)** — CREATE OR REPLACE VIEW can clear governed tags/direct policies unless preservation Preview enabled; policy/runtime/source scopes distinct.; accessed 2026-12-21.
- **[E4] [OpenSharing reader features](https://docs.databricks.com/aws/en/opensharing)** — Provider/recipient client versions and feature support differ; type widening/column mapping not universal consumer compatibility.; accessed 2026-12-21.
- **[E5] [Snowflake file schema evolution](https://docs.snowflake.com/en/user-guide/data-load-schema-evolution)** — COPY/Snowpipe and specific streaming architectures; automatic additions/NOT NULL removal, privileges and tracking limits; ordinary INSERT doesn't auto-evolve.; accessed 2026-12-21.
- **[E6] [Openflow PostgreSQL changes](https://docs.snowflake.com/en/user-guide/data-integration/openflow/connectors/postgres/about)** — Rename is drop/add with soft-deleted historical column, new columns not backfilled; incompatible types/precision stop table replication.; accessed 2026-12-21.
- **[E7] [BigQuery schema updates](https://docs.cloud.google.com/bigquery/docs/managing-table-schemas)** — Added fields nullable/repeated rather than required, schema information can lag, tables.get current; replacing resources/DDL differ.; accessed 2026-12-21.
- **[E8] [BigQuery AI index lifecycle](https://docs.cloud.google.com/bigquery/docs/ai-index-overview)** — Preview with indexed-column rename/drop/type and table-copy/snapshot/clone constraints; dropping/recreating indexes has separate cost/lifecycle.; accessed 2026-12-21.
- **[E9] [AWS Glue Schema Registry](https://docs.aws.amazon.com/glue/latest/dg/schema-registry.html)** — Compatibility modes/checkpoints/data-format contracts and versions; free registry doesn't make streaming/data operations free or semantics invariant.; accessed 2026-12-21.
- **[E10] [Fabric semantic model sources](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Measures/examples/import configurations need retesting after renames/schema changes; source selection isn't authorization or live configuration merge.; accessed 2026-12-21.

> 面向SaaS客户数据版本升级；合成预算与流程设计，不改变真实客户schema、权限或运行状态。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
