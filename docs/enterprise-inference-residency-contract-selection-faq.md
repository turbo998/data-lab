# 跨国企业 Data+AI 驻留选型 FAQ：数据存储地不是推理地，同名 EU/Geo 也不是同一边界

> [English](enterprise-inference-residency-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261220/enterprise-inference-residency-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261220/enterprise-inference-residency-contract/cards.zh-CN.html)
> 合成跨国SaaS架构与预算；未传输真实数据、调用模型或修改跨区/账号/组织策略。 Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Microsoft/Fabric**：容量/OneLake/home region与Foundry模型processing类型分开；Global、DataZone、geography不是同范围，外部orchestrator和存储/处理开关另验，不默认全部本地。[G1][G2][G3]
- **Databricks**：regional compute与Designated Services Geo不同，cross-Geo/default与feature matrix要逐项核验；Europe包含UK/Switzerland，不能当EU国家名单。[G4][G5]
- **Snowflake**：Cortexrouting为account-level，ANY_REGION/default cohorts与客户允许范围独立；account storage和transient inference不同，跨cloud走mTLS不意味着未跨境。[G6]
- **BigQuery/GCP**：DataAgent资源/Conversation与model processing看具体endpoint/source/commitment；global不提供同样驻留约束，jurisdictional ML与service data/transit范围不同。[G7][G8][G9]
- **AWS**：Geographic/global inference profile明确候选regions，manual region enablement不构成拒绝路由策略；IAM/SCP、abuse/log存储与客户端fallback另验，不因低价放宽边界。[G10][G11]

## 🎯 客户与架构师 Q&A

### Q1: 客户真正要求“数据不出境”的哪种状态？

先把OLTP/湖仓、agent context/history、文档/index、model prompts/results、日志/abuse data、备份与支持数据画成inventory。分别标at rest、in use、in transit、允许国家/地区与服务条款范围，privacy/合规owner批准。资源创建地域、加密、数据不训练模型，都不能单独证明所有状态在同一国家；本研究不作法律认证。

### Q2: 怎么避免不同客户tenant共用一个过宽routing？

从可信tenant合同查允许的source/model/storage/processing集合，不用客户端标签或用户临时确认扩大地域。先筛支持的model/type/endpoint，再比较成本与quota；某平台控制项account-scoped时，不能假装每request可收紧到另一tenant范围。采用共同最小合法范围或独立资源/账号，并验证cache/history/日志，不混用跨地域结果。[G6]

### Q3: Fabric/Foundry为什么不能只看capacity region？

Fabric部分home metadata不会随Multi-Geo全部迁移；data-agent processing/storing settings与外部调用服务边界独立。FoundryGlobal可能在任意Azureregion推理，DataZone限制指定zone，Standard/Regional Provisioned为geography范围而非一定单region。Model/type availability与条款另核验，AzureEU boundary可含EFTA，不能照搬其它vendor的EU定义。[G1][G2][G3]

### Q4: Databricks workspace在EU就所有AI都只在该region吗？

不。regional classic/serverless compute与Designated Services Geo是不同边界，feature/model matrix和cross-Geo设置决定处理位置。部分non-US/EU且无compliance profile的workspace默认允许cross-Geo；EuropeGeo还包括UK/Switzerland。Unity Search setup选择的Geo可与workspace不同，preview通常遵守相应setting，但不能据workspace标签推断所有AI可本地使用。[G4][G5]

### Q5: Snowflake账单和存储都在本区，推理也一定本区吗？

不是。CORTEX_ENABLED_CROSS_REGION控制Global/cloud/geography/disabled，且account-level。某些new commercial组织/账号默认ANY_REGION，实际effective值必须核验。Source说明payload transient到处理region、不持久化于该region；同cloud用backbone、跨cloud用mTLS公网，仍是跨区/跨cloud处理。费用按请求region且inference无egress fee，不代表数据共享/复制也免费。[G6]

### Q6: GCPregional endpoint能保证所有资源/来源/模型同region吗？

不能泛化。DataAgent/Conversation的at-rest与jurisdictional ML按source/endpoint范围，service identifiers/labels与transit不在同承诺；global无同等约束。Endpoint hostname与request location要匹配，Lookerus-east4的ML可在USmulti-region，source数据库位置独立。Gemini模型processing还要看model/endpoint支持，EUmulti-region排除UK/Switzerland；某thinking选项切preview model，需要重新核验。[G7][G8][G9]

### Q7: Bedrock没有手动启用某region，是否就不会路由过去？

不是。Inference profile可以使用未手动启用的destination。Geographic/global候选范围不同，IAM/SCP要按source、profile和所有candidate destinations共同验证，不能为修失败盲目扩大ORGregion allowlist。SourceCloudTrail可记录inferenceRegion；部分model的abuse存储可能在destination。只允许已批准profile和fallback，禁用未满足合同的路径而不是悄悄Global兜底。[G10][G11]

### Q8: 怎样比较驻留、可用性与TCO？

先固定允许边界、service/model/version、input/output与保留，排除不合规路径；再比较PAYG/provisioned/batch、quota/备用、network、index/source访问、logging与人工。多地域服务可能提高可用性，但不证明应用SLA或单国家合规。SourceSnowflake/AWS无某项routing fee不等于全架构零流量费，未测latency不能以宣传折扣替代PoC。[G2][G6][G9][G10]

### Q9: 上线与变更必须保存哪些证据？

保存批准country/region映射、endpoint/path、model/deployment/profile、实际routing参数、clientfallback、source/query/权限与history/log配置版本。模型升级、preview切换、Geo成员变化、外部工具接入都重新review；检查拒绝/未知状态和缓存隔离。Logs只在授权范围保留，不复制真实prompts/个人数据到公开研究。预算和diagram不能认证数据驻留。

## 🧭 架构、决策树与时序

Trusted tenant合同先限定来源、存储、processing与日志位置；选择支持的model/endpoint并验证实际路由。SQL/RAG/外部工具与fallback分层，成本只在允许集合内比较。

```mermaid
flowchart TD
 A[跨国客户Data+AI] --> B[定义at rest/in use/transit/log允许范围]
 B --> C{既有平台?}
 C -->|Microsoft/Fabric| M[Home/capacity与Foundrytype分开]
 C -->|Databricks| D[Regional compute/Designated Geo]
 C -->|Snowflake| S[Account routing/default实际值]
 C -->|GCP| G[Source/API/model endpoint承诺]
 C -->|AWS| W[Geographic/global profile与IAM/SCP]
 M --> V[Approved region map/model/version/fallback]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> T[同合同routing/日志/拒绝与成本验收]
```

```mermaid
flowchart LR
 U[Trusted tenant/purpose] --> P[Approved location contract]
 P --> S[Source/Gold/docs/index locations]
 P --> A[Agent context/history storage]
 P --> M[Model/type/profile/endpoint]
 S --> Q[SQL/RAG data]
 A --> Q
 Q --> M
 M --> R[Actual inference region/response]
 R --> L[Approved logs/abuse/retention]
 R --> O[Allowed outputs/cache]
 F[Approved fallback/deny/unknown] --> M
 C[Effective settings/client routing/version evidence] --> P
```

```mermaid
sequenceDiagram
 participant T as Tenant合同
 participant R as Router
 participant S as Source
 participant M as Model
 participant L as 审计
 T->>R: 已批准存储/processing/log范围
 R->>R: 校验endpoint/model/profile与effective设置
 R->>S: 获授权数据与来源位置
 S-->>M: 允许的最小prompt/context
 M-->>L: 实际region/状态与批准日志
 M-->>R: 结果或明确拒绝/未知
 Note over R,M: 不自动切未批准Global/fallback
```

![企业推理：source、存储、processing、日志与fallback分离](enterprise-data-ai-20261220/enterprise-inference-residency-contract/architecture.zh-CN.svg)

**存储、推理、传输与日志是不同合同；同名Geo和加密不证明同国家，低价/高可用不授权放宽地域。**

## 📊 平台与架构选型矩阵

| 平台/架构 | 客户与控制入口 | 驻留/身份边界 | 开发运维成本 | TCO与选择门禁 |
| --- | --- | --- | --- | --- |
| Microsoft/Fabric [G1][G2][G3] | Tenant/home/capacity +Foundrytype | Rest/processing不同；DataZone不等于单国家 | 模型/type/外部orchestrator/历史与身份配置协同 | Token/PTU/batch/source/日志/backup/网络/人审 |
| Databricks [G4][G5] | Regional compute +Designated Geo | Feature/model/crossGeo/default与Europe范围 | Geo配置、feature matrix与Unity Search位置核验 | Compute/inference/index/跨Geo依赖与运维 |
| Snowflake [G6] | Account Cortex routing | Default cohorts/ANY_REGION；transient与storage不同 | Account-scoped参数/tenant合同/client/证据管理 | Request-region credits，无inferenceegress不代表全零费 |
| GCP/BigQuery [G7][G8][G9] | Source/API/model endpoints | Global无同约束；jurisdictional ML/source/transit分开 | Endpoint/path与source/model/version/Logs核验 | Query/model/throughput/storage/网络/配置/人审 |
| AWS Bedrock [G10][G11] | Profile/source/dest IAM/SCP | 手动启region非拒路由；abuse/log目的地另管 | Approved profile/fallback/candidate范围与审计 | Source-region model价/无routing surcharge，存储source另计 |

按真实country/region列表、服务条款与数据状态比较，不能把各vendor EU/Geo或resource所在地作为等价合规证书。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A regional共享与B已批准Geo-routing路径预算，volume为千次推理请求/月；双方先满足同tenant地理合同。Forbidden路径不能因便宜入选，不是provider价格或实际latency。

`A = 1500 + volume × 8; B = 4500 + volume × 2`

| 千次推理请求/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,300 | 4,700 |
| 500 | 5,500 | 5,500 |
| 2,000 | 17,500 | 8,500 |

合成允许路径成本交点: **500** thousand inference requests/month. 另计source/SQL/RAG/history/logs/network/provisioned/备用与review；交点不证明驻留或SLA。

PoC目标（非测量）：批准location/model/profile/identity下检查endpoint/path/effective值/真实routing/fallback/history/日志/拒绝。无真实prompts、跨境传输、policy变更或model calls。


## 🛠️ 售前与生产落地 Checklist

- [ ] Inventory区分at rest/in use/transit/log与service data
- [ ] Tenant批准country/region集合，不仅vendor Geo名称
- [ ] 检查home/capacity/source/agent/model/日志位置
- [ ] 记录model/type/profile/endpoint与实际effective设置
- [ ] 区域支持与身份/IAM/SCP共同核验，不放宽修错
- [ ] Fallback/cache/history只在已批准集合
- [ ] Model/preview/Geo成员/外部工具改变重新review
- [ ] TCO只比较允许路径，未测性能不称合规或SLA

### 每日能力突破雷达（已核验与未核验分开）

本轮核验：FoundryGlobal/DataZone/geography和at-rest不同；Databricks12-18 Designated Services/Unity SearchGeo与regional compute不同；Cortexdefault cohorts和account routing会影响真实processing；GCPDataAgent/模型平台驻留承诺分scope；Bedrockprofiles可路由未手动启用region且abuse存储另验。无本日发布、法律认证或真实传输实测。[G1][G2][G4][G5][G6][G8][G9][G10][G11]

### Sources / 来源

- **[G1] [Fabric data-agent settings](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-tenant-settings)** — Nov30: processing/storing settings and non-Fabric orchestrator boundaries; outside EU/US requirements differ, not all data local by capacity.; accessed 2026-12-21.
- **[G2] [Foundry deployment types](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/deployment-types)** — Global/DataZone/geography processing versus at-rest geography, model/type availability; EU boundary can include EFTA, APAC not one country.; accessed 2026-12-21.
- **[G3] [Fabric home/Multi-Geo](https://learn.microsoft.com/en-us/fabric/security/reliability-fabric)** — Some home-region data remains despite capacity Multi-Geo, OneLake DR/source scopes differ; not universal relocation.; accessed 2026-12-21.
- **[G4] [Databricks Geos](https://docs.databricks.com/aws/en/resources/databricks-geos)** — Designated Services use Geo boundaries, some cross-Geo defaults; regional compute and designated service processing differ; Europe includes UK/Switzerland.; accessed 2026-12-21.
- **[G5] [Databricks Designated Services](https://docs.databricks.com/aws/en/resources/designated-services)** — Dec18: feature/model Geo matrix, cross-Geo and Unity Search setup-location scope; not every AI feature in every workspace region.; accessed 2026-12-21.
- **[G6] [Cortex cross-region inference](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cross-region-inference)** — Account-scoped routing/default cohorts, transient payload versus account storage; same-cloud backbone/cross-cloud mTLS, no inference egress fee per source.; accessed 2026-12-21.
- **[G7] [GCP data-agent endpoints](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/locations)** — Global doesn't constrain at-rest location; regional/multiregional endpoint/path must match, BigQuery/Looker support differs.; accessed 2026-12-21.
- **[G8] [GCP data-agent residency](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/data-residency)** — DataAgent/Conversation at-rest/jurisdictional ML scope excludes service data/transit; Looker us-east4 ML in US, source location independent; thinking can use Preview model.; accessed 2026-12-21.
- **[G9] [Gemini platform residency](https://docs.cloud.google.com/gemini/platform/resources/data-residency)** — Global processing unrestricted, jurisdictional/model-specific boundaries; EU member states exclude UK/Switzerland; not all endpoints guarantee same country.; accessed 2026-12-21.
- **[G10] [Bedrock cross-region inference](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html)** — Geographic/global profiles, source-region pricing/no routing surcharge, manual Region enablement not routing deny; source CloudTrail destination metadata.; accessed 2026-12-21.
- **[G11] [Bedrock geographic profiles](https://docs.aws.amazon.com/bedrock/latest/userguide/geographic-cross-region-inference.html)** — Destination IAM/SCP/profile scopes, prompts/results may move and abuse-detection storage can be destination-specific; no settings changed.; accessed 2026-12-21.

> 跨国企业SaaS数据AI架构学习；全部预算合成，没有真实客户prompts、数据传输或法律合规认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
