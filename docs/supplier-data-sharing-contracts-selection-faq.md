# 供应链数据共享选型 FAQ：明细数据产品、受控汇总和跨区域副本不是同一种合同

> [English](supplier-data-sharing-contracts-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/supplier-data-sharing-contracts/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/supplier-data-sharing-contracts/cards.zh-CN.html)
> 合成供应链共享架构与预算；未共享真实数据、发送邀请或创建任何云端协作。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：双方Fabric租户可用OneLake只读shortcut共享明细；受邀个人不代表只能他读取，消费者访问/标签/DLP要独立治理，源端限制仍可能阻止读取。[S1]
- **Databricks**：当前文档入口使用OpenSharing，适合开放客户端或D2D协作；数据/视图/AI资产和身份方式按协议核验，email Beta不是新协议，也不支持OIDC邀请。[S2][S3]
- **Snowflake / BigQuery**：同平台明细数据产品可复用read-only share或linked dataset；Snowflake跨区域listing需auto-fulfillment复制，BigQuery订阅方不能snapshot linked表。[S4][S5][S6]
- **受控汇总**：仅允许联合统计/重叠分析时评估Clean Rooms，而不是直接交付订单/库存明细；AWS analysis rule与Snowflake具体API/Preview门禁要明确。[S7][S8][S9]
- **共同门禁**：先定义SKU/单位/as-of/schema、允许用途/组织、输出和费用承担。共享访问可撤销，但不能默认收回已合法复制/导出的数据；库存报告也不是供货预留承诺。

## 🎯 客户与架构师 Q&A

### Q1: 供应商需要库存明细还是联合统计？

补货协同需要可解释的SKU、单位、数量、时间与供应状态；品牌联合归因可能只允许汇总，不应暴露逐笔订单。先写清数据粒度、用途、可允许输出与留存，再选live share、批准的materialized delivery或clean room。聚合结果不能直接替代SKU可用库存和原采购事务。

### Q2: 一个数据产品合同要写哪些字段？

源owner、schema/版本、单位、业务时间、源水位、质量与缺失语义、更新/重述规则、允许消费者组织/用途、输出/导出限制及费用承担。消费者需检查查询时的source/replica水位，不能把catalog可发现或邀请接受当数据已刷新。版本稳定性与最新数据是不同需求。

### Q3: Fabric邀请一个外部用户，权限只给他吗？

不能这样理解。External sharing采用Fabric-to-Fabric机制，不同于Power BI semantic model的Entra B2B共享；消费租户自身控制其用户访问，sharer不能控制那里的最终ACL。Provider治理不会自动流入consumer，标签/DLP/合规需后者配置；源端限制仍可能防止外部读取。必须评审整个组织边界，而非只核对受邀邮箱。[S1]

### Q4: OpenSharing开放客户端就拥有全部D2D功能吗？

不应假定。D2D与Databricks-to-Open资产/客户端/数据特性支持不同，UC内置服务与自管开源server责任不同。Bearer与OIDC也有不同生命周期。当前email invitation为Beta，是配送/接受方式而非新协议，且不支持OIDC invitation。若不允许直接读底层数据，需验证视图materialization/filtering路径，不只检查页面显示。[S2][S3]

### Q5: 跨云零拷贝是不是不花流量费？

不是。Snowflake同区域direct share不复制；cross-cloud listing auto-fulfillment会复制到SSA，并按刷新产生额外成本。OpenSharing跨云/区域读取可能产生egress，SecureConnect会改变计费方。BigQuery共享管理无额外费，但publisher存储、subscriber查询和适用网络/复制仍需核验。逻辑共享、物理路径与费用承担分别画清。[S2][S4][S5][S6]

### Q6: Clean room里空结果能当零库存或零重叠吗？

不能。AWS aggregation/list/custom规则有不同SQL与输出边界，查询组合执行更严格控制；隐私threshold抑制的结果不标示被移除。空输出可能是抑制、无符合记录或其他数据状态，业务不能自动写成零。Clean room配置不替代用途权利、主体权限或数据质量评审。[S7][S8]

### Q7: Snowflake新native路径能直接接管旧clean room吗？

当前native SQL是Preview，offerings/collaboration/template/code规格用3.0.0，analysis仍2.0.0。既有Collaboration API资源继续工作，但不能直接由native命令管理或互换资源；upgrade path尚待后续。Preview缺local offerings/向Snowflake账号激活且不支持government/VPS。Legacy退出日期单独遵守，异步create/join须看完成状态。[S9][S10][S11]

### Q8: 撤销共享与控制成本怎么验收？

撤销将来访问不等于召回已下载/导出的副本；还要核验缓存/令牌、保存结果、留存协议与下游处置。费用按每方compute、存储、视图filter/materialization、跨云流量、replica刷新和取回记录；AWS runner与payer可不同，payer未必有runner的CloudTrail事件。BigQuery usage metrics也不覆盖所有读API。[S2][S6][S7]

## 🧭 架构、决策树与时序

Gold产品明确业务粒度与版本；控制平面审批组织/用途/输出和费用。数据平面分别标出live read、跨区域replica/批准导出与受控aggregate，消费者保留来源/质量证据再进入业务计划。

```mermaid
flowchart TD
 A[供应链合作] --> B{需要什么输出?}
 B -->|SKU/订单明细| D{消费底座?}
 D -->|Fabric租户| F[OneLake external shortcut]
 D -->|Databricks或开放客户端| O[OpenSharing协议/功能验收]
 D -->|Snowflake / BigQuery| S[Direct share / linked dataset]
 B -->|批准联合统计| C[Clean room规则/模板/输出]
 B -->|跨区域或批准导出| R[Replica/export法律与费用评审]
 F --> G[共同合同 源水位 消费ACL]
 O --> G
 S --> G
 C --> G
 R --> G
 G --> P[获授权计划 原系统执行]
```

```mermaid
flowchart LR
 S[OLTP/业务历史] --> G[Gold SKU/订单/质量]
 G --> C[Owner合同/组织/用途/输出/费用]
 C --> L[In-place只读]
 C --> R[区域replica/批准导出]
 C --> A[受控聚合/clean room]
 L --> Q[Consumer身份/ACL/水位]
 R --> Q
 A --> Q
 Q --> B[获授权业务计划]
 B --> E[原ERP审批/事务]
 P[源限制/消费治理/协议与审计] --> C
 P --> Q
```

```mermaid
sequenceDiagram
 participant P as 数据owner
 participant C as 共享控制面
 participant R as 消费方
 participant B as 业务计划
 P->>C: Schema/用途/组织/输出/水位/费用
 C-->>R: 待接受共享或协作（非完成证明）
 R->>R: 检查完成状态 角色与数据质量
 R->>C: 获授权查询/模板
 C-->>R: 数据/聚合及可解释来源状态
 R->>B: 有证据的计划（非供货预留）
 Note over C,R: 撤销新访问不自动召回已保存副本
```

![供应链共享：控制平面、数据路径与消费方治理分离](enterprise-data-ai-20261220/supplier-data-sharing-contracts/architecture.zh-CN.svg)

**明细与汇总不能互换；零拷贝不等于零费用，邀请/撤销不证明全部消费者或副本状态。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 业务与消费路径 | 治理/输出边界 | 开发运维成本 | TCO与跨区责任 |
| --- | --- | --- | --- | --- |
| Fabric [S1] | Fabric双方明细/OneLake shortcut | 消费tenant治理独立；源限制仍可阻止 | 少staging；组织级访问和消费者ACL需审 | Query/存储/跨地读取/治理，非全免费 |
| Databricks [S2][S3] | D2D或开放客户端read-only | 协议/资产支持不同；view/direct access需验 | UC或自管server；Bearer/OIDC/email Beta分开 | Filter/materialization payer因模式不同；egress |
| Snowflake [S4][S5][S9] | 同region share、跨region listing、受控分析 | 明细share与clean room不同；native Preview | SQL/share/catalog；新旧API与规格独立 | Consumer compute；跨区SSA复制/刷新/额外费 |
| BigQuery [S6] | Sharing linked datasets / Pub/Sub | 共享RLS/CLS有edition门槛；linked snapshot不支持 | 低ETL；IAM在linked dataset层与读取路径 | Publisher storage / subscriber queries；metrics有缺口 |
| AWS Clean Rooms [S7][S8] | Glue/S3/Snowflake/Databricks受控分析 | Aggregation/list/custom；抑制结果不标为零 | 表规则/模板/身份/审计需各方协商 | Clean Room compute + source compute/egress；runner/payer独立 |

按相同SKU粒度、source cutoff、允许输出与消费者组织比较。不用一个可访问链接证明所有用户安全，也不把共享界面等同采购预留。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A=受控live查询，B=批准materialized交付；volume为GB逻辑消费/月（非必然网络传输）。双方需符合相同用途/输出门禁；不允许复制时B不能因便宜入选。

`A = 400 + volume × 3; B = 1600 + volume × 1`

| GB逻辑消费/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 300 | 1,300 | 1,900 |
| 600 | 2,200 | 2,200 |
| 2,400 | 7,600 | 4,000 |

合成共享路径预算交点: **600** GB logical consumption/month. 分别加存储、query/filter、replica刷新、跨云egress、合同与治理成本；预算交点不证明全平台零拷贝/零费用。

PoC目标（非测量）：同schema/cutoff/组织的权限与输出、源/replica水位、unknown/抑制结果、API完成状态、撤销/缓存/保存副本及每方费用。无真实共享、邀请、数据删除或云部署。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确SKU/订单明细与联合统计输出合同
- [ ] 记录单位/as-of/schema/质量/源与replica水位
- [ ] 源组织、消费ACL/标签/DLP与允许用途分别审核
- [ ] 按协议/客户端核验身份与数据资产支持
- [ ] 跨region live/replica路径与费用分别画清
- [ ] 抑制/空输出保持unknown，不伪装零库存
- [ ] 确认新旧API、Preview规格与完成状态
- [ ] 撤销、已保存副本、runner/payer与完整成本需证据

### 每日能力突破雷达（已核验与未核验分开）

本轮可核验变化：Databricks旧delta-sharing入口转到12-18更新的OpenSharing，email invitation仍Beta且不支持OIDC；Snowflake native SQL为Preview且3.0.0/2.0.0规格不同，不能直接管理既有资源；BigQuery共享安全有edition门槛和usage读取缺口。没有将改名/文档日当协议升级或本日GA发布。[S2][S6][S9]

### Sources / 来源

- **[S1] [Fabric external sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Nov 24: cross-tenant read-only shortcuts, dedicated Fabric authentication; consumer governance independent, source restrictions may still prevent consumption.; accessed 2026-12-21.
- **[S2] [Databricks OpenSharing](https://docs.databricks.com/aws/en/opensharing)** — Dec 18 live entry, legacy delta-sharing URL redirects; protocol/asset/client support differs; email invitations Beta and not OIDC; view billing/materialization and egress vary.; accessed 2026-12-21.
- **[S3] [Databricks-to-Open](https://docs.databricks.com/aws/en/opensharing/share-data-open)** — UC provider, open clients, bearer versus OIDC, eligible direct storage cloud tokens; client/data-feature compatibility needs review.; accessed 2026-12-21.
- **[S4] [Snowflake secure sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Read-only account shares, same-region direct sharing without copy; consumer compute, object access and recipient roles remain.; accessed 2026-12-21.
- **[S5] [Snowflake auto-fulfillment](https://docs.snowflake.com/en/collaboration/provider-listings-auto-fulfillment)** — Cross-region listing fulfillment replicates to secure share areas with extra costs and refresh configuration; not same-region no-copy sharing.; accessed 2026-12-21.
- **[S6] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Former Analytics Hub, linked datasets; publisher storage/subscriber query charges; security/edition constraints, linked-table snapshots unsupported, usage capture gaps.; accessed 2026-12-21.
- **[S7] [AWS Clean Rooms](https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html)** — Configured source data and analysis controls; Snowflake/Databricks sources, source compute/egress costs, query runner and payer can differ.; accessed 2026-12-21.
- **[S8] [AWS analysis rules](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html)** — Aggregation/list/custom types differ; no rule means no query, restrictive rules combined; suppressed output not marked as removed.; accessed 2026-12-21.
- **[S9] [Snowflake native clean rooms](https://docs.snowflake.com/en/user-guide/cleanrooms/native/overview)** — Native SQL Preview, specification 3.0.0 versus analysis 2.0.0; existing app resources not interchangeable; local offerings/result activation not supported in Preview; government/VPS excluded.; accessed 2026-12-21.
- **[S10] [Snowflake native reference](https://docs.snowflake.com/en/user-guide/cleanrooms/native/reference)** — Background creation/join needs status verification, share approvals and roles; admission is not completed provisioning.; accessed 2026-12-21.
- **[S11] [Snowflake legacy retirement](https://docs.snowflake.com/en/user-guide/cleanrooms/pc-eol)** — Legacy UI creation ended Oct1,2026; UI/new legacy API creation ends Feb1,2027; final legacy access ends Jun1,2027.; accessed 2026-12-21.
- **[S12] [Snowflake sharing options](https://docs.snowflake.com/en/guides-overview-sharing)** — Direct share versus listing versus controlled clean room; Open Data Sharing supported format/engine routes must be verified separately.; accessed 2026-12-21.

> 零售/制造供应链共享架构学习；无真实组织邀请/数据共享/采购承诺，不作法规或隐私认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
