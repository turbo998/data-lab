# 企业 Data+AI 灾备选型 FAQ：表能读不等于应用恢复，跨区复制也会复制坏数据

> [English](multi-cloud-data-ai-recovery-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/multi-cloud-data-ai-recovery-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/multi-cloud-data-ai-recovery-contract/cards.zh-CN.html)
> 合成SaaS分析/RAG灾备与预算；未执行真实failover、停服、数据恢复或跨区部署。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有BI/OneLake时按具体体验保护数据和恢复代码/配置；OneLake toggle不覆盖外部数据，paired/home region与手工恢复边界明确。Warehouse8h恢复点不是整个应用RPO/RTO。[M1][M2][M3]
- **Databricks**：当前推荐在AWS/Azure适用范围内评估Managed DR，但需account-team准入；外部数据、AI Search/Serving/ML及流式资产不全覆盖，RLS/CLS/ABAC复制还存在Private Preview限制。[M4][M5]
- **Snowflake**：按edition区分database/share复制与failover/account对象；Business Critical+能力和Client Redirect可减少切换配置，不能自动恢复外部应用与依赖。[M6][M7]
- **BigQuery / AWS**：BigQuery Managed DR需Enterprise Plus，服务恢复目标有前提且hard/soft不同；AWS备份/恢复、pilot light、warm standby各自决定责任/成本，不能把存储复制当整套业务恢复。[M8][M9][M10]
- **共同门禁**：OLTP、Gold口径、文档/index/embedding、身份策略、jobs/连接/路由分别列RPO/RTO与恢复版本。开放流量前验权限和水位，不能为了成功查询取消RLS或用旧答案假装实时。

## 🎯 客户与架构师 Q&A

### Q1: 客户到底需要恢复哪个业务？

以B2B SaaS客户分析/RAG为例，订单事务、销售指标、文档解释与客服问答有不同容忍度。先定义何时可恢复只读、何时允许写入和哪些功能必须暂停。RPO是可接受丢失的状态窗口，RTO是恢复业务的时间目标；一张表的备份或一个模型endpoint在线不能代表整个业务可用。

### Q2: 怎么防止复制了数据却忘了恢复控制平面？

清单包括源OLTP恢复、bronze/silver/gold水位、SQL/语义定义、docs/index/embedding版本、身份/行列政策、密钥引用、jobs/触发器、连接与DNS/客户端路由。数据平面复制和控制平面恢复分别验证。已有copy可以是旧状态或坏状态；保留独立point-in-time备份与重述/重放规则，而非只依赖持续复制。[M4][M10]

### Q3: Fabric DR开关能直接恢复所有体验吗？

不能。开关针对OneLake数据，外部源另管，且需要支持的paired region/home-region条件。Power BI灾后只读不等于可refresh/publish；Lakehouse/Warehouse/Apps/pipelines/models等按体验恢复，代码/配置/连接/数据职责不同。普通Warehouse自动restore points需active/unpaused，8h RPO不是跨区完整应用恢复目标。[M1][M2][M3]

### Q4: Databricks Managed DR是否无需任何准备？

服务管理受支持数据/metadata与workspace资产的复制，但账户须准入，需预备两个workspace/metastore、secondary storage和网络。External table/volume多为metadata-only；ML/Serving/AI Search、流式pipeline、发布的dashboard等有排除项。Policy/ABAC复制Private Preview失败可阻塞RPO，不能为推进RPO取消生产保护；secondary compute运行限制也影响DIY补充。[M4][M5]

### Q5: Snowflake为什么要把edition与连接路由分开？

Database/share replication并不自动授权failover。Failover group与account对象等通常需Business Critical+，不同对象/策略需按矩阵核验。Replication group的point-in-time一致性是组内对象合同。Client Redirect使用connection对象与稳定URL，private DNS、client与外部应用仍须准备。不能把一个成功连接当作权限、任务和RAG都恢复。[M6][M7]

### Q6: BigQuery的5分钟/15分钟可以写进应用SLA吗？

不能直接照搬。文档服务RTO为发起failover后的5分钟，RPO目标15分钟需满足bandwidth/无user error等条件；initial backfill不适用。Managed DR需Enterprise Plus，只有baseline备用compute有相应保障，autoscale受secondary可用性影响。Hard failover可能丢未复制数据/ACL；soft需两区可用。Scheduled queries、region job history、policy tags与绑定另验。[M8][M9]

### Q7: 恢复了RAG索引，为什么hybrid query仍可能失败？

还依赖源文档、索引schema、embedding/vectorizer/model endpoint、network与调用身份。当前Foundry IQ (Azure AI Search)是single-region，跨区同步/路由与backup sample/rebuild由客户负责。Vectorizer失败可使整个hybrid query失败，不自动变关键词；semantic rankerpartial与query rewrite fallback是不同机制。降级须事先批准并显示缺口，不能悄悄无权限/无引用返回旧答案。[M11]

### Q8: 灾备是不是所有备用资源都要双倍付费？

按服务实际规则，不统一假设。BigQuery Enterprise Plus对应baseline备用compute不另收同样一份费，但secondary存储/turbo replication收费，备用stale read还需额外compute。Fabric BCDR storage/operations另计；其他平台配置、复制、quota与warm standby成本按scope报价。纳入演练、数据重放、rebuild、failback、模型/权限验证和人力。[M1][M5][M8][M10]

## 🧭 架构、决策树与时序

恢复清单连接OLTP、湖仓Gold与RAG版本；控制平面身份/策略/路由单独恢复。验证只读质量与权限后逐步开放业务，failback保留secondary写入与审批证据。

```mermaid
flowchart TD
 A[客户分析/RAG连续性] --> B{既有数据底座?}
 B -->|Fabric| F[体验级DR与OneLake/外部源分开]
 B -->|Databricks| D[Managed DR准入/排除项评审]
 B -->|Snowflake| S[Edition/复制组/Client Redirect]
 B -->|BigQuery| G[Enterprise Plus与hard/soft]
 B -->|AWS| W[Backup/pilot/warm/active策略]
 F --> C[组件RPO/RTO 版本 身份/策略/路由]
 D --> C
 S --> C
 G --> C
 W --> C
 C --> R[权限 水位 SQL/RAG 模型验收]
 R --> H[批准开放与failback]
```

```mermaid
flowchart LR
 O[OLTP] --> L[湖仓Bronze/Silver/Gold]
 D[批准文档] --> I[RAG索引/embedding]
 L --> P[保护/复制/恢复版本]
 I --> P
 C[代码/身份/策略/Jobs/路由] --> S[Secondary准备与恢复]
 P --> S
 S --> V[只读/权限/语义/模型验收]
 V --> A[批准的应用流量]
 A --> F[写入校验/重放/回切]
 B[独立point-in-time与原系统恢复] --> P
 Q[组件RPO/RTO与数据地域合同] --> V
```

```mermaid
sequenceDiagram
 participant O as 恢复owner
 participant S as Secondary
 participant V as 验收
 participant A as 应用
 participant F as 回切
 O->>S: 已批准版本/水位/代码/策略/路由
 S->>V: 数据/权限/SQL与RAG依赖状态
 V-->>O: 可开放范围与缺口，非全部成功
 O->>A: 批准只读/限定功能或继续暂停
 A-->>F: Secondary写入/重放/审批证据
 F->>V: 回切前重新验一致性与权限
 Note over S,A: 服务RTO不自动成为整套应用承诺
```

![企业灾备：数据状态、控制平面与业务开放分离](enterprise-data-ai-20261220/multi-cloud-data-ai-recovery-contract/architecture.zh-CN.svg)

**复制、数据可读与业务恢复是不同状态；坏数据可复制，权限/模型/任务缺口不能用成功查询掩盖。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与恢复路径 | 覆盖/RPO-RTO边界 | 开发运维成本 | TCO与选择门禁 |
| --- | --- | --- | --- | --- |
| Fabric [M1][M2][M3] | OneLake/BI与体验级手工恢复 | Paired/home region/外部源；8h warehouse点非应用DR | 代码/模型/连接/数据各恢复；双warehouse可另评 | BCDR存储/operations/备用容量/演练/回切 |
| Databricks [M4][M5] | Gated Managed DR；DIY覆盖排除项 | 受支持managed tables/资产；AI/流式排除与policy Private Preview | 两workspace/metastore/storage/network；secondary限制 | 准入报价/复制/预备资源/索引模型/人力 |
| Snowflake [M6][M7] | Replication/failover group + Client Redirect | Edition/对象/组内一致性与client/DNS分开 | 对象/角色/任务/连接验收，外部应用另恢复 | Business Critical+能力/复制/compute/failback |
| BigQuery [M8][M9] | Enterprise Plus Managed DR | 5m服务RTO/15m条件目标；hard数据ACL风险；schedule另管 | Backfill/配对/quota/ACL/policy/作业位置重建 | Baseline备用compute包含；存储/turbo/stale reads另计 |
| AWS [M10] | Backup/restore、pilot、warm、active | 服务数据/控制平面、IaC与各源合同 | 源数据/配置/网络/路由/备份与重放自负责 | 备用强度/跨区复制/演练/恢复/人力 |

不把不同服务的RPO/RTO数字当等价应用SLA。区域故障、数据损坏、凭据/策略缺失与模型故障是不同恢复场景。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A backup/restore与B warm路径预算，volume为GB关键状态/月（逻辑预算输入，非实际replication meter）。双方需满足各自获批准恢复合同，不把便宜路径当满足更严格RTO。

`A = 1000 + volume × 6; B = 6000 + volume × 2`

| GB关键状态/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 500 | 4,000 | 7,000 |
| 1,250 | 8,500 | 8,500 |
| 5,000 | 31,000 | 16,000 |

合成恢复路径预算交点: **1,250** GB critical state/month. 分别加存储/复制/备用compute、index/model rebuild、演练、业务暂停与failback；合成交点不证明恢复速度。

PoC目标（非测量）：批准的隔离演练中验证数据损坏/region故障、replica水位、ACL/策略/密钥引用、SQL/模型/index、jobs/路由与failback。无真实failover/停服/数据删除/云部署。


## 🛠️ 售前与生产落地 Checklist

- [ ] 按OLTP/分析/RAG功能定义RPO/RTO与暂停/只读范围
- [ ] 数据版本/水位与独立损坏恢复备份明确
- [ ] 预备secondary compute/quota/network/代码，不临时赌容量
- [ ] 核验managed准入/edition/对象/Private Preview排除项
- [ ] 恢复ACL/RLS/CLS/ABAC与密钥引用，不绕过保护
- [ ] SQL语义、index/embedding/model与引用共同验收
- [ ] 重建schedule/连接/路由，检查hard/soft与地域规则
- [ ] 回切重放/secondary写入与费用/演练人力有owner

### 每日能力突破雷达（已核验与未核验分开）

本轮核验托管演进：Databricks12-08 Managed DR有gated准入、稳定URL与部分资产复制，仍排除AI Search/Serving/多种流式资产且policy复制Private Preview；BigQuery服务5m/15m目标带范围/前提；Foundry IQ (Azure AI Search)12-16可靠性页明确single-region与vectorizer失败边界。未宣称本日GA或实际恢复实测。[M5][M8][M11]

### Sources / 来源

- **[M1] [Fabric reliability](https://learn.microsoft.com/en-us/fabric/security/reliability-fabric)** — Nov 24: OneLake DR switch scope, paired/home-region prerequisites, read-only Power BI, separate BCDR storage/operations and manual recovery.; accessed 2026-12-21.
- **[M2] [Fabric experience recovery](https://learn.microsoft.com/en-us/fabric/security/experience-specific-guidance)** — Item-specific recovery for data, notebooks/models, apps, mirroring, pipelines and connections; app deployment does not restore app data.; accessed 2026-12-21.
- **[M3] [Fabric Warehouse restore points](https://learn.microsoft.com/en-us/fabric/data-warehouse/restore-in-place)** — Active/unpaused automatic8h points and warehouse RPO; in-place overwrite is not cross-region application RTO or immutable archive.; accessed 2026-12-21.
- **[M4] [Databricks DR strategy](https://docs.databricks.com/aws/en/admin/disaster-recovery)** — Dec 3: recommends managed DR for AWS/Azure within scope, DIY for cross-cloud/active-active/uncovered assets; corruption can replicate.; accessed 2026-12-21.
- **[M5] [Databricks managed DR](https://docs.databricks.com/aws/en/admin/managed-disaster-recovery)** — Dec 8: account-team gated, two workspaces/metastores/prepared storage, optional stable URL; external data metadata-only, multiple AI/streaming assets excluded; policy replication Private Preview.; accessed 2026-12-21.
- **[M6] [Snowflake replication/failover](https://docs.snowflake.com/en/user-guide/account-replication-intro)** — Database/share replication all editions; failover/account-object and Cortex Search replication Business Critical+; consistent groups and object caveats differ.; accessed 2026-12-21.
- **[M7] [Snowflake Client Redirect](https://docs.snowflake.com/en/user-guide/client-redirect)** — Connection object/stable URL and primary promotion; supported clients/private DNS need preparation, not automatic full application recovery.; accessed 2026-12-21.
- **[M8] [BigQuery managed DR](https://docs.cloud.google.com/bigquery/docs/managed-disaster-recovery)** — Enterprise Plus/paired locations; service RTO5m after initiation, RPO target15m with prerequisites; hard failover data/ACL risk, schedules/job history and autoscale caveats.; accessed 2026-12-21.
- **[M9] [BigQuery dataset replication](https://docs.cloud.google.com/bigquery/docs/data-replication)** — Multi-region location isn't cross-region redundancy; streaming/upserts best-effort, policy tags/bindings and CMEK/colocation require separate recovery.; accessed 2026-12-21.
- **[M10] [AWS DR options](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html)** — Backup/restore, pilot light, warm standby, active-active with data/control-plane and IaC/backup responsibilities; diagram targets not reproduced.; accessed 2026-12-21.
- **[M11] [Foundry IQ / Azure AI Search reliability](https://learn.microsoft.com/en-us/azure/reliability/reliability-foundry-iq)** — Dec 16: single region, custom multiregion/index synchronization, source needed for rebuild; vectorizer failure can fail hybrid query; semantic partial behavior distinct.; accessed 2026-12-21.

> 面向SaaS客户分析与RAG的业务连续性架构；全部预算合成，未发生真实灾备切换或数据操作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
