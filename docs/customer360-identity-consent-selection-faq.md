# 全渠道 Customer 360 选型 FAQ：画像匹配不是登录身份，合并客户不自动合并用途授权

> [English](customer360-identity-consent-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/customer360-identity-consent/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/customer360-identity-consent/cards.zh-CN.html)
> 合成零售会员画像与预算；未处理真实个人记录、匹配客户或执行营销触达。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有Microsoft BI/交易数据时，用镜像与Silver/Gold构建画像；Customer Insights是独立应用路径，许可与实施另评。数据复制不完成客户实体识别或用途授权。[C1][C3][C4]
- **Databricks**：多渠道工程团队可用Lakeflow维护版本化profile/link维度；AUTO CDC处理SCD历史，不是把相似记录自动认定为同一个人。[C5]
- **Snowflake / BigQuery**：仓内画像可减少搬运，第三方identity provider需单独授权、合同与验证；in-place不等于第三方无读取权限，legacy clean room路线需迁移。[C6][C7][C8][C11]
- **AWS**：Glue/S3数据可评估Entity Resolution规则、ML或provider路线；GetMatchId查已处理规则匹配记录，不是登录令牌或营销同意。[C9][C10]
- **共同门禁**：保留源ID、匹配依据、规则版本与merge/split历史；模糊匹配待审，激活时独立核验当前用途/渠道政策，不能用画像更新周期代替授权时效。

## 🎯 客户与架构师 Q&A

### Q1: 为什么不能只把CRM、会员与订单按一个字段join？

人、账户、家庭、门店会员和设备不是同一粒度。共享联系方式、重复登记与渠道变化都可能造成错合并。先定义客户实体与业务主键；订单等一对多活动独立关联，不能混进profile表后将一位客户的多笔交易当重复客户。匹配规则与业务owner先于平台选择。[C1]

### Q2: Dedup、matching与字段合并有什么不同？

Dedup清理同一源内重复；matching建立跨源实体关系；merge决定统一profile保留哪些字段。地址/联系字段逐列选赢家可能拼成不存在的组合，要按字段组采用一致来源或明确merge policy。保留原值、来源与规则版本，不能把最新字段自动理解为已验证事实。[C1][C2]

### Q3: 统一CustomerId能永久当交易主键吗？

不能假定永远不变。Customer Insights一般保持ID，但规则/数据引发merge或split时存在例外，并提供PreviousCustomerId。保留原交易ID和带有效时间的映射，跨版追踪新旧profile；回溯报表与在线账户授权使用各自合适的键，别静默重写历史交易归属。[C1]

### Q4: 匹配率越高就越好吗？

不一定。错误合并会将别人的交易、偏好或权限混在一起，错误拆分则损害归因与服务。先用获授权、可复核的样本评估错合并/错拆分及业务损失，分开共享联系方式、缺值和规则变更。模型confidence或provider ID不是登录身份；模糊关系应待审而不是自动授予账户访问。

### Q5: 怎么防止客户撤回后仍然触达？

画像Gold与当前用途/渠道政策分离。激活网关使用当次可信主体和政策版本，核验适用用途、授权/合法基础、渠道偏好及撤回/抑制状态；政策未知或冲突则暂缓。合法基础不只有consent，需按用途由privacy owner确定。Merge不能把一个来源的同意扩散给所有账户或用途。

### Q6: 不搬数据是否意味着无需第三方评审？

不是。BigQuery框架由provider service account读input、写output，remote function负责启动流程；具体provider可能走批作业而非同步调用，并另计provider费用。Snowflake connector文档也要求客户处理必要权利/同意和第三方条款。限定字段、用途、地域、读取/输出权限与合同，不复制真实个人样例到公开报告。[C6][C7][C8]

### Q7: Lakeflow SCD与AWS实时lookup能代替MDM吗？

不能直接等同。AUTO CDC维护已有key的SCD状态/历史，feed与snapshot还需共同排序域和支持的edition；实体匹配规则另管。GetMatchId针对已处理rule workflow的匹配关系，不能证明最新输入已完成匹配、实际登录者相同或具备当前触达授权。保留匹配、数据与政策三个独立水位。[C5][C9][C10]

### Q8: 选型成本和生命周期怎么做预算？

固定profile/源记录、比较关系量、重跑频率、增量/全量、provider调用、历史保留与人工待审。Fabric镜像replication免费范围不覆盖所有query/source费用；第三方ID许可不默认包含在仓库计算中。Snowflake旧UI已禁止新建legacy clean room，2027-02-01/06-01还有退出节点；新方案验证迁移与当前Collaboration/native支持，不沿用旧教程。[C4][C8][C9][C11]

## 🧭 架构、决策树与时序

交易/会员进入Bronze；Silver维护源键、质量与候选关系；Gold保存有依据的profile及活动关联。当前用途/渠道政策在激活网关独立执行，不由画像历史自动继承。

```mermaid
flowchart TD
 A[全渠道会员画像] --> B{既有数据与团队?}
 B -->|Microsoft BI| F[Fabric Silver/Gold或Customer Insights独立评]
 B -->|跨域工程| D[Databricks版本化profile/link]
 B -->|SQL仓库| S[Snowflake / BigQuery provider另评]
 B -->|Glue/S3| W[AWS Entity Resolution规则/ML/provider]
 F --> C[定义实体/规则/待审/merge split]
 D --> C
 S --> C
 W --> C
 C --> P[保留源键与profile历史]
 P --> G[当前主体/用途/渠道政策网关]
 G --> H[获授权激活或暂缓]
 A --> N[Hash或provider ID不等于匿名/登录/同意]
```

```mermaid
flowchart LR
 S[CRM/会员/渠道] --> B[Bronze源键/时间]
 T[订单活动] --> B
 B --> Q[Silver质量/去重/活动分离]
 Q --> L[匹配关系/依据/规则版本]
 L --> H[模糊关系人审]
 H --> G[Gold profile/merge split历史]
 Q --> A[活动事实]
 G --> R[BI/推荐候选]
 A --> R
 R --> X[当前身份/用途/渠道网关]
 P[政策/撤回/抑制服务] --> X
 X --> E[获授权激活]
 C[原交易键/映射/执行证据] --> G
```

```mermaid
sequenceDiagram
 participant S as 源记录
 participant M as 匹配/人审
 participant G as 画像Gold
 participant A as 激活网关
 participant P as 当前政策
 S->>M: 源ID/实体粒度/质量/规则
 M-->>G: 已审关系与merge split版本
 G-->>A: 候选画像/活动与数据水位
 A->>P: 当次可信主体 用途 渠道
 P-->>A: 当前适用政策与撤回/抑制
 A->>A: 允许或暂缓，记录政策版本
 Note over G,A: 画像merge不传播其他用途授权
```

![Customer 360：实体关系、画像属性与用途授权分离](enterprise-data-ai-20261220/customer360-identity-consent/architecture.zh-CN.svg)

**画像ID不验证登录者；匹配与merge不自动授权新用途、跨账户访问或营销触达。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与画像路径 | 身份/政策验收 | 开发运维成本 | TCO与锁定度 |
| --- | --- | --- | --- | --- |
| Fabric [C1][C3][C4] | 镜像 + Silver/Gold；Customer Insights另评 | 复制非匹配；profile与活动/源键分离 | BI复用；规则/待审/当前政策仍负责 | Capacity/query/source costs/独立许可；非零总成本 |
| Databricks [C5] | Lakeflow profile/link维度 + 工程规则 | SCD与entity matching不同；序列/版本/权限 | 跨域工程可控；规则与政策服务维护 | Compute/jobs/history/待审；API/edition边界 |
| Snowflake [C6][C11] | 仓内画像 + provider/clean room另评 | 第三方权利/同意；legacy生命周期 | SQL复用，provider与新Collaboration路线验证 | Warehouse/provider license/迁移/运营；不是免费ID |
| BigQuery [C7][C8] | SQL画像 + in-place provider | Provider读input写output，invocation不同 | 少ETL，但第三方接入/用途/权限需维护 | Scans/slots/provider billing/history/人审 |
| AWS [C9][C10] | Glue/S3 + rule/ML/provider matching | Match ID不认证主体或政策，增量/全量分开 | 服务减少匹配实现；准备/规则/激活仍负责 | Records/workflow/provider license/storage/review |

五个平台比较同一实体定义、错误合并/拆分与激活政策合同。Hash/编码后的可关联ID不自动匿名；本研究不给法律认证。[C12]

## 🧪 业务规模、TCO 拐点与七卡报告

合成A=较轻共享画像作业，B=独立版本化关系作业；volume为千条待处理关系/月，双方都须满足同一待审/授权门禁，不是provider价格或实测匹配率。

`A = 800 + volume × 6; B = 3200 + volume × 2`

| 千条关系处理/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 200 | 2,000 | 3,600 |
| 600 | 4,400 | 4,400 |
| 2,400 | 15,200 | 8,000 |

合成画像作业成本交点: **600** thousand link records/month. 还需纳入源记录/比较数量、全量重跑、provider费用、历史和人审；预算交点不证明实体准确率。

PoC目标（非测量）：同一获授权样本的错合并/错拆分、共享联系方式/缺值、merge split跨版映射、当前政策撤回/冲突与隔离。测完整数据/匹配/激活水位与成本，无真实个人数据或触达。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义人/账户/家庭/设备粒度及原源键
- [ ] 订单等一对多活动不混成profile去重
- [ ] 分开dedup、跨源matching与字段merge policy
- [ ] 保留规则/依据/有效时间与merge split映射
- [ ] 模糊关系待审，不自动授予账户访问
- [ ] 当前用途/渠道/撤回/抑制在激活时核验
- [ ] 第三方字段/地域/权限/合同与费用独立评审
- [ ] 确认镜像/SCD/lookup与legacy退出节点，TCO含重跑/历史/人工

### 每日能力突破雷达（已核验与未核验分开）

本轮关注可核验演进：Fabric BigQuery mirroring在overview/detail均标GA，但仍物理复制与有source/query成本；Lakeflow 12-16文档覆盖SCD/bitemporal与snapshot/feed排序，不等于MDM；Snowflake legacy UI从2026-10-01已禁止新建，2027-02-01及06-01继续退役。核验日不当发布日期，无本日新发布或真实匹配率声明。[C3][C4][C5][C11]

### Sources / 来源

- **[C1] [Customer Insights data unification](https://learn.microsoft.com/en-us/dynamics365/customer-insights/data/data-unification)** — Nov 11 documentation: profile tables versus one-to-many activities, deduplication/matching/merge, CustomerId merge/split exceptions and PreviousCustomerId.; accessed 2026-12-21.
- **[C2] [Customer Insights merge policies](https://learn.microsoft.com/en-us/dynamics365/customer-insights/data/data-unification-merge-tables)** — Importance/recency policies and grouped fields avoid mixed-source field combinations; no vendor personal example copied.; accessed 2026-12-21.
- **[C3] [Fabric mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/overview)** — Dec 2 documentation: physical database replication versus metadata shortcuts, not an entity-matching or consent guarantee.; accessed 2026-12-21.
- **[C4] [Fabric BigQuery mirroring](https://learn.microsoft.com/en-us/fabric/mirroring/google-bigquery)** — Live overview and detail both say GA; OneLake replication, query charges/source-side costs, not zero-copy or zero total cost.; accessed 2026-12-21.
- **[C5] [Databricks AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc)** — Dec 16 documentation: SCD1/2 and bitemporal/feed-versus-snapshot APIs, editions and common sequence domain. SCD updates are not cross-record identity resolution.; accessed 2026-12-21.
- **[C6] [Snowflake identity connectors](https://docs.snowflake.com/en/user-guide/cleanrooms/connector-identity)** — Legacy connector documentation warns no data-subject consent management, third-party terms and customer responsibilities; not a current native-product support guarantee.; accessed 2026-12-21.
- **[C7] [BigQuery entity resolution](https://docs.cloud.google.com/bigquery/docs/entity-resolution-intro)** — In-place provider resolution, remote-function control plane, provider input read/output write access; no data copy does not mean no third-party access.; accessed 2026-12-21.
- **[C8] [BigQuery entity provider setup](https://docs.cloud.google.com/bigquery/docs/entity-resolution-setup)** — Provider-specific invocation and billing: LiveRamp job requests versus TransUnion procedure; not uniform synchronous matching.; accessed 2026-12-21.
- **[C9] [AWS Entity Resolution](https://docs.aws.amazon.com/entityresolution/latest/userguide/what-is-service.html)** — Rule/ML/provider workflows, Glue inputs/S3 outputs, incremental rule processing and provider license requirements; no scores reproduced.; accessed 2026-12-21.
- **[C10] [AWS GetMatchId](https://docs.aws.amazon.com/entityresolution/latest/apireference/API_GetMatchId.html)** — Returns a corresponding ID for a record processed in a rule-based matching workflow; not authentication or consent.; accessed 2026-12-21.
- **[C11] [Snowflake legacy clean room retirement](https://docs.snowflake.com/en/user-guide/cleanrooms/pc-eol)** — Legacy UI creation ended 2026-10-01; UI access/new API creation ends 2027-02-01; all legacy access ends 2027-06-01. Collaboration API migration distinct from native feature support.; accessed 2026-12-21.
- **[C12] [GDPR Article 4 definitions](https://gdpr-info.eu/art-4-gdpr/)** — Attributed privacy definitions, paraphrased only: pseudonymisation is distinct from guaranteed anonymity. Planning guidance, not legal advice.; accessed 2026-12-21.

> 零售会员Customer 360架构学习；无真实PII、匹配实验或营销触达，隐私说明不替代正式评审。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
