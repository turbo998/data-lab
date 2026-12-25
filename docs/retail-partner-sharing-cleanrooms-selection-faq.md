# 零售品牌/渠道协同选型 FAQ：共享数据、受控联合分析和自然语言问数是三种合同

> [English](retail-partner-sharing-cleanrooms-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/retail-partner-sharing-cleanrooms/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/retail-partner-sharing-cleanrooms/cards.zh-CN.html)
> 企业零售伙伴协同参考与合成维护预算；不共享真实会员/渠道数据、不运行clean room或身份匹配，不认证匿名化或授权营销激活。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **只要伙伴可读获准数据产品，先评估原生sharing/shortcut**：固定数据粒度、受众、用途、地域、更新与退出，不把read-only/zero-copy当“不可能复制输出”。[C1–C3][C6][C9]
- **必须限制联合计算而不让伙伴直接读原数据，再评估clean room**：核参与者、代码/template、join/aggregation/output和结果保存；不同规则允许不同输出，不默认只有汇总。[C4][C8][C10]
- **自然语言伙伴问数单独评审**：Genie Clean Room Beta的daily prompt limit限制频率，不限制每答案数据量；回答可含row-level内容，关闭下载不防复制。[C5]
- **跨租户/区域身份与数据路径分开**：Fabricprovider治理不自动执行到consumer；Snowflake同区direct share与跨区replica不同；Databricks open与native协议支持/身份不同。[C1][C3][C6][C7]
- **匹配、汇总或最低群组不证明匿名化/因果/触达权**：获准分析结果、输出披露和CRM/广告activation各有业务与隐私批准。

## 🎯 客户与架构师 Q&A

### Q1: 品牌和零售渠道要联合分析会员/销量，先选共享还是clean room？

先确定伙伴是否可以直接读取具体数据产品。若获准交付渠道/SKU/期间销量或库存表，可用sharing实现读取合同；若只允许联合统计/指定查询而不允许原始会员列表，需受控计算/输出合同。自然语言问数是消费体验，不改变允许的计算或披露范围。先写出join键、粒度、允许columns/queries、接收者、用途、保留/退出与activation边界，再选产品。

### Q2: Fabric的cross-tenant share是否把源RLS、标签和DLP一并送到伙伴？

外部share以in-place只读shortcut提供数据，但provider治理不自动转成consumer本地政策；consumer可控制其租户谁读取，甚至分享给guest，访问可能跨地域。[C1] 源端阻止shared-data访问的政策仍有作用，不能由此推定consumer标签继承/导出加密全部相同。OneLake不同身份路径也不同：Direct Lake over SQL/T-SQL delegated模式使用calling owner，User identity/Direct Lake over OneLake是不同路径。[C2] 因此“零拷贝+源权限”一句不足以设计伙伴受众。

### Q3: Databricks OpenSharing与Clean Rooms/Genie有什么关键分界？

OpenSharing原生Databricks-to-Databricks与open协议、可共享assets和身份方式不同。[C3] Standard clean room以central serverless和代码审批限制计算，输出表/结果仍需要content审核，packaged/Genie provider-consumer例外不能套用相等权限模型。[C4] Genie Clean Room Beta共享agent和数据，provider更新需sync；daily prompt限额不限制每答案信息量，回答能返回row-level，禁下载不防阅读/复制。[C5] 不将chat UI或clean-room名称当aggregation-only保证。

### Q4: Snowflake、BigQuery和AWS怎么比较分享与计算合同？

Snowflake同区direct share不复制消费者数据、consumer付query compute；跨区sharing通过replica/auto-fulfillment，地域副本/刷新/费用另核。[C6][C7] Snowflake clean room有owner/provider/runner与edition/template/output合同，owner不自动有run权。[C8] BigQuerylisting产生read-only linked dataset，本轮仅官方搜索证据，未取得完整egress/地域细则，不宣称阻止所有导出。[C9] AWSaggregation、list、custom rules不同：list可出row lists，custom要核approved template，各表更严格约束合并；没有规则不能query。[C10]

### Q5: 如何防止一次获准分析变成未经批准的披露或广告名单？

把analysis execution、result disclosure和activation三层分开。限制输入columns/join和计算模板，审核输出粒度、可推断信息、来源/期间/版本、接收者与用途；明确结果保存/导出/后续计算与撤销。匿名ID、hash匹配或minimum cohort都不能单独认证匿名化；高匹配率/描述性销量不证明因果收益。伙伴问数仅消费获准结果，不直接把row列表发CRM或广告平台。本文不实现隐私机制，也不认证任何真实数据。

### Q6: TCO/PoC应覆盖什么，什么时候sharing更省心？

若业务已允许伙伴读同粒度数据，native sharing通常减少复制/管道，但跨region、副本、querycompute、consumer治理与合同仍有成本。若要求受控计算，则不能因sharing便宜而放宽披露。PoC测试不同partner/role、未获准模板、结果粒度、源更新、agent sync、撤销、已导出结果与地域范围。成本含数据准备、分享/计算、query/AI、结果保留、region/网络、审批审计与伙伴支持。A=3200+160N/B=11200+60N仅合成native分享/受控计算维护，N伙伴，80是算术交点，非隐私或性能阈值。

## 🧭 架构、决策树与时序

获准业务数据产品或受控分析输入由producer准备；sharing与central计算分支有不同身份/执行合同；输出披露后再核独立activation与生命周期。consumer治理不能推定由源端全量传播。

```mermaid
flowchart TD
 A[零售伙伴联合分析] --> B[冻结用途 粒度 输出与接收者]
 B --> C{伙伴获准直接读数据产品?}
 C -->|是| S[Native sharing; 核consumer身份/政策/地域]
 C -->|否| R[受控分析; 核template/join/output]
 S --> V[源更新/撤销/已导出结果生命周期]
 R --> V
 V --> Q{要自然语言问数?}
 Q -->|是| G[仅获准数据/结果; 核Agent sync/信息范围]
 Q -->|否| O[受审输出合同]
 G --> O
 O --> P{要CRM/广告activation?}
 P -->|是| H[单独同意/用途/批准; 不自动执行]
 P -->|否| N[保留分析/披露范围]
```

```mermaid
flowchart LR
 B[Partner purpose and disclosure agreement] --> D[Approved data products/inputs]
 D --> S[Native sharing/read-only access]
 D --> C[Approved central analysis/templates]
 S --> V[Consumer identity/governance]
 C --> O[Reviewed output scope]
 V --> O
 O --> A[BI or scoped language questions]
 A --> R[Approved disclosure/retention]
 R --> X[Separate authorized activation]
 P[Regions source/output versions revocation audit] -.-> S
 P -.-> C
 P -.-> R
```

```mermaid
sequenceDiagram
 participant P as Data provider
 participant C as Partner consumer
 participant A as Sharing/analysis service
 participant R as Disclosure reviewer
 P->>C: Approved purpose grain fields retention region
 P->>A: Data product or configured analysis input
 C->>A: Authorized read or permitted analysis
 A-->>R: Output with source/template/version scope
 R-->>C: Approved disclosure or HOLD
 Note over P,C: Read-only/live access does not erase exported results or authorize activation
```

![零售伙伴：共享、受控计算与问数分层](enterprise-data-ai-20261225/retail-partner-sharing-cleanrooms/architecture.zh-CN.svg)

**原始读取、受控计算、结果披露和营销激活不同；provider/consumer权限、代码/agent版本、地域副本与结果生命周期分别验收。**

## 📊 平台与架构选型矩阵

| 平台 | 分享/计算路径 | 身份/治理边界 | 输出/AI边界 | 验收与地域 | TCO责任 |
| --- | --- | --- | --- | --- | --- |
| Fabric [C1][C2] | In-place external share/shortcut | Source与consumer政策不同；identity mode核 | 不是aggregation-only；consumer输出另审 | guest/region/revocation/delegated/user mode | 准备/query/BI/AI/consumer治理/支持 |
| Databricks [C3–C5] | OpenSharing或central Clean Rooms | Native/open/packaged/Genie模型不同 | Code/output/Genie同步；prompt非信息cap | protocol/assets/template/输出/region | 准备/serverless/query/AI/结果/审批支持 |
| Snowflake [C6–C8] | Direct share/replica或Clean Rooms | Provider/consumer与owner/provider/runner不同 | Data offer/template/activation分层 | same-region vsreplica、edition/输出/撤销 | query/storage/replica/template/审批支持 |
| BigQuery [C9] | Listing/linked read-only dataset | Subscriber身份/consumerpolicy另核 | 完整egress与AI合同本轮未取得 | 官方搜索证据；完整PoC待核 | 准备/query/BI/网络/consumer治理 |
| AWS [C10] | Configured tables/analysis rules | 各表restrictive rule合并；no rule=no query | Aggregation/list/custom不同输出 | template/joins/rows/threshold/结果生命周期 | compute/数据准备/query/输出/审批审计 |

不是五个平台匿名化或clean-room隐私强度榜。不同产品允许不同读取/计算/输出；源不复制也不代表结果不能复制。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N伙伴数；native分享维护A=3200+160N，受控计算维护B=11200+60N。仅假设工程预算，非隐私强度、compute价格或伙伴收益。

`A = 3200 + volume × 160; B = 11200 + volume × 60`

| 协作伙伴N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 4,800 | 11,800 |
| 80 | 16,000 | 16,000 |
| 200 | 35,200 | 23,200 |

合成维护预算交点: **80** collaboration partners. 80仅教学算术；不是安全、匿名化、region或performance阈值。

未共享真实数据、运行native分享/clean room/问数或匹配；没有匿名化、跨region、输出保密或营销收益验证。


## 🛠️ 售前与生产落地 Checklist

- [ ] 冻结用途/字段/join/粒度/输出/接收者
- [ ] 先判断可直接读取还是仅受控计算
- [ ] 核producer/consumer身份与本地治理
- [ ] template/code/Agent配置版本与sync明确
- [ ] Aggregation/list/custom输出分别审批
- [ ] prompt/download限制不当信息保密机制
- [ ] 同区引用与跨区replica/网络分别核
- [ ] 撤销不等于已导出结果删除
- [ ] activation同意/用途/业务权独立
- [ ] 补齐prepare/compute/AI/retention/region/审计/支持报价

### 每日能力突破雷达（已核验与未核验分开）

未核到12月25/26日新发布。现行Databricks称OpenSharing，Genie Clean Room为Beta且回答可包含row级信息、prompt限额不限制信息量。[C3][C5] Fabricexternal分享当前consumer治理边界与Snowflake跨regionreplica合同均已核。[C1][C7] 这是当前合同，不包装成今日匿名化突破。

### Sources / 来源

- **[C1] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Official page fetched: in-place cross-tenant read-only shortcuts; provider governance does not automatically execute in consumer tenant, recipient controls local access and data may cross regions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C2] [OneLake shortcut identities](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Official page fetched: internal/external paths and source identity; Direct Lake over SQL/T-SQL delegated mode differs from user identity/Direct Lake over OneLake. Shortcut deletion does not delete source.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C3] [Databricks OpenSharing](https://docs.databricks.com/aws/en/delta-sharing/)** — Official page fetched: current OpenSharing name, Databricks-to-Databricks versus open protocols, recipient/authentication and supported assets differ. Email delivery Beta is not a new protocol.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C4] [Databricks Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/)** — Official page fetched: central serverless compute, collaborator/notebook approvals and output tables; packaged/Genie provider-consumer models differ. Approved output can contain row data.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C5] [Genie Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/clean-room-genie-agent)** — Official page fetched: Beta, provider agent sync, prompts/day limit not information-volume control; answers can include row-level data/instructions and disabling downloads doesn't prevent copying.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C6] [Snowflake secure sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Official page fetched: same-region direct shares/read-only imported DBs and consumer query compute; cross-region uses replication/auto-fulfillment, not universal no-copy.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C7] [Snowflake cross-region sharing](https://docs.snowflake.com/en/user-guide/secure-data-sharing-across-regions-platforms)** — Official page fetched: replica data per region, refresh/replication and residency restrictions; sharing transport is distinct from consumer permissions/purpose.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C8] [Snowflake Data Clean Rooms](https://docs.snowflake.com/en/user-guide/cleanrooms/overview)** — Official page fetched: owner/provider/analysis-runner roles, edition/policy requirements, versioned resources and analysis/activation outputs; owner not automatically runner.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C9] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Official search excerpts verified: listings/linked read-only datasets reference shared datasets without replication. Direct fetch encountered transport failures; no unverified egress/region guarantee inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[C10] [AWS Clean Rooms analysis rules](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html)** — Official page fetched: aggregation/list/custom rules and restrictive controls across tables; list rules can return row lists; no rule means tables cannot be queried.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向零售品牌/渠道与数据/身份/隐私/应用负责人；公开参考与synthetic预算，未给出数据披露、匿名化或营销批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
