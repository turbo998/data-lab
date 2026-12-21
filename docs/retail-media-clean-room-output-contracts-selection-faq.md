# 零售媒体联合分析选型 FAQ：共享数据、受限计算与结果激活是三份合同，Clean Room名称不自动授权输出

> [English](retail-media-clean-room-output-contracts-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/retail-media-clean-room-output-contracts/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/retail-media-clean-room-output-contracts/cards.zh-CN.html)
> 合成零售媒体协作架构/预算；无客户标识、伙伴数据、协作查询、个人名单、广告激活或真实数据外发。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric路径**：若只需向伙伴交付批准汇总，可用Gold与外部sharing；OneLake只读shortcut不是专用clean-room查询/输出控制，不能当其他产品的同功能替代。[C1]
- **Databricks**：双方已有UC/serverless时评估批准notebook协作；general room、packaged与Genie Beta的角色/审批不同，输出表与答案scope必须独立review。[C2][C3][C4]
- **Snowflake**：新方案应按Collaboration API的owner/provider/runner与版本化resources设计，旧Provider/Consumer路径有明确退役表，不继续照搬旧UI教程。[C5][C6]
- **BigQuery / AWS**：GCP需核验template-only默认分批发布及创建时选项，AWS要明确aggregation/list/custom分析规则、可查询/收结果/付费者。不是创建一个room就自动只出匿名汇总。[C7][C8][C9][C10]
- **共同门禁**：限定聚合测量用途、批准join/模板/参数/数据版本与输出接收方，保留审计/撤回/已复制结果责任。匹配overlap不证明广告增量，更不自动授权个人激活。

## 🎯 客户与架构师 Q&A

### Q1: 零售商与品牌到底想联合回答什么？

本场景只研究经批准的campaign覆盖/重叠与产品销售汇总，不输出个人名单或敏感画像。各方保留权威数据与purpose/retention授权，先约定计量窗口、商品/订单口径、允许的聚合输出及接收方。数据overlap或归因join不是随机实验，不能自动称广告增量ROI；需要增量证据时另做符合业务合同的实验。

### Q2: 为什么普通sharing不等于clean room？

普通sharing决定别人能读哪些数据；clean-room分析控制限制能跑什么代码/模板及能得到什么结果；activation决定是否把结果保存/发到指定账号或下游。Fabric external share是跨tenant实时只读shortcut，和Power BI B2B语义模型分享不同，provider标签/DLP不自动在consumer执行，地理访问也可能跨边界。适合批准可共享的Gold，不代替受限计算合同。[C1]

### Q3: Databricks说no-trust就能不看notebook与输出吗？

不能。General Clean Rooms需协作者审批代码，column metadata可见，run results与output tables可含批准代码写出的数据。Runner-only与shared output schema的接收范围/可见时点不同。Packaged与Genie模式还是provider/consumer例外，不能借general equal-privilege/no-trust描述保证全部变体。各方还需要Databricks/UC/serverless/OpenSharing与可达数据。[C2][C3]

### Q4: Genie Clean Room每日prompt limit算隐私预算吗？

不是。它当前Beta，provider同步agent更新后recipient才看到新版本。Prompt limit限制提问频率，不限制每个答案的信息量；禁下载也不等于不能读/复制答案。应只挂recipient本来就允许收到的curated/aggregated资产，审阅agent instructions/data scope，不让自然语言接口取代批准输出规则。[C4]

### Q5: Snowflake新旧clean room有什么售前风险？

Legacy UI自2026-10-01不能创建新legacy rooms，2027-02-01 UI不可访问且旧API不能新建，2027-06-01全部legacy access结束。新Collaboration API里owner不自动有run/provider权限，resources版本化但collaboration本身不版本化，data offering是live view不是snapshot。需另存run输入水位、resource versions/approvals与输出合同；provider Enterprise/activation条件也进TCO。[C5][C6]

### Q6: GCP与AWS是不是默认都只允许聚合结果？

不是可跨产品泛化的结论。BigQuery当前默认template限制在project/region分批发布，创建时query restriction设置不可事后改变；analysis rules只适用于特定view路径，templates/egress controls仍需核验。AWS aggregation、list、custom用途与输出不同，没有analysis rule的configured table不能query；更严格的跨表规则仍应满足。按配置验收，不把room名称或预算告警当隐私认证。[C7][C8][C9]

### Q7: 生产与TCO评审怎样对齐所有伙伴？

先分配data owner、template approver、runner、result receiver、payer；明确源/计算/输出region、元数据可见性、拒绝/抑制结果、版本、撤回与保存副本责任。PoC只用合成scope测试批准/未批准模板、参数/版本变化、输出范围、retention与审计，不做个人重识别或规则绕过。合成A批准汇总交付与B独立协作协调在400千次分析检查/月相交，两者功能不同，交点不能证明sharing等同clean room或厂商最低价。[C5][C10]

## 🧭 架构、决策树与时序

双方Bronze/Silver各自留域，批准最小Gold资产/模板进入受控协作计算；run版本与输出规则复核后，结果交给指定接收方，activation另授权。

```mermaid
flowchart TD
 A[零售媒体联合汇总测量] --> B{只需批准汇总交付?}
 B -->|是| F[Fabric/既有Gold共享 核验consumer治理]
 B -->|需受限联合计算| C[明确purpose/roles/templates/output]
 C --> D{伙伴已有平台?}
 D -->|Databricks| U[General/packaged/Genie Beta区分]
 D -->|Snowflake| S[Collaboration API/资源版本/迁移]
 D -->|BigQuery| G[模板限制发布状态/analysis rules]
 D -->|AWS| W[规则类型/runner-receiver-payer]
 F --> V[同输出scope/region/retention/审计验收]
 U --> V
 S --> V
 G --> V
 W --> V
 V --> H[批准结果交付 activation另授权]
```

```mermaid
flowchart LR
 A[Retailer Bronze/Silver] --> AG[Approved minimal Gold A]
 B[Brand Bronze/Silver] --> BG[Approved minimal Gold B]
 AG --> C[Controlled collaboration compute]
 BG --> C
 T[Approved template/params/resource versions] --> C
 P[Purpose/roles/output/region rules] --> C
 C --> R[Run result/explicit rejection or suppression]
 R --> H[Authorized output review]
 H --> O[Designated aggregate recipient]
 O --> X[Separate approved activation]
 L[Audit/retention/withdrawal/copy contract] --> H
```

```mermaid
sequenceDiagram
 participant A as Owner A
 participant B as Owner B
 participant C as Collaboration
 participant H as Output review
 participant R as Recipient
 A->>C: Approved asset/policy/version
 B->>C: Approved asset/policy/version
 A->>C: Reviewed template/parameters
 B->>C: Required approval
 C-->>H: Versioned run result or explicit restriction
 H->>R: Only authorized output/scope
 Note over C,R: Activation/retained copies need separate approval
```

![联合分析：各方数据、批准计算、受控输出与激活分离](enterprise-data-ai-20261221/retail-media-clean-room-output-contracts/architecture.zh-CN.svg)

**Read-only、no-copy、no-trust或prompt limit不等于匿名化、聚合输出或activation授权；必须核验具体产品变体与配置。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 计算/输出边界 | 协作治理责任 | TCO/迁移 |
| --- | --- | --- | --- | --- |
| Fabric sharing [C1] | 已批准汇总可交付 | 非专用clean-room template控制 | Consumer权限/地理/标签/输出合同 | Gold/query/共享治理；功能不等价 |
| Databricks [C2][C3][C4] | 双方UC/serverless | General notebook vs Genie Beta角色/输出不同 | 代码/agent同步/metadata/output review | Serverless/结果保留/伙伴onboarding |
| Snowflake [C5][C6] | Collaboration API伙伴 | Owner/provider/runner与activation分开 | Resource versions/live数据/迁移/权限 | Edition/warehouse/跨region/迁移 |
| BigQuery [C7][C8] | GCP共享/模板团队 | Default restrictions分批/创建时配置 | Views/rules/TVF approvals/egress | Query/保留/region/模板运营 |
| AWS [C9][C10] | AWS configured-table协作 | Aggregation/list/custom规则不同 | Runner/receiver/payer/结果region | Query compute/输出/日志/伙伴review |

A批准汇总sharing与B受限联合计算不是同功能比价；先满足用途与输出合同，再比较实现与费用。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A批准汇总交付与B独立协作协调，volume为千次分析/输出检查/月，固定相同获准结果scope；不代表两路径privacy能力等价或vendor报价。

`A = 3000 + volume × 30; B = 9000 + volume × 15`

| 千次协作检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 6,000 | 10,500 |
| 400 | 15,000 | 15,000 |
| 1,200 | 39,000 | 27,000 |

合成协作路径交点: **400** thousand collaboration checks/month. 含伙伴接入、模板review、计算/输出/保留与迁移，不宣称匿名化效果或广告增量。

PoC目标非真实分析：批准模板/参数/资源版本、角色/输出scope、拒绝/抑制、region、retention/副本与撤回、legacy迁移及Genie同步状态。


## 🛠️ 售前与生产落地 Checklist

- [ ] 限定聚合测量purpose，不输出个人名单
- [ ] Data owner/template approver/runner/receiver/payer明确
- [ ] 最小Gold资产/元数据scope获批且版本可复核
- [ ] 区分sharing/general room/Genie Beta/Collaboration API
- [ ] 核验模板/参数/analysis rules与实际egress设置
- [ ] 源/计算/结果region和副本retention单独批准
- [ ] 记录live输入水位/resource版本/run与审计
- [ ] 结果激活另授权；撤回不虚称收回所有已留副本

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期边界：Snowflakelegacy退役时间表要求转Collaboration API；DatabricksGenie Clean Room仍Beta且prompt频率不控制答案信息量；BigQuery默认template-only限制分批发布，不能承诺全部project已启用。Fabric11-24文档明确consumer治理不自动继承。不是本日新launch、匿名化认证或真实campaign结果。[C1][C4][C5][C6][C7]

### Sources / 来源

- **[C1] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Live read-only OneLake shortcut sharing, not B2B semantic-model sharing or clean-room query restrictions. Provider governance doesn't automatically transfer to consumer.; accessed 2026-12-22.
- **[C2] [Databricks Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/)** — UC/serverless/OpenSharing requirements; approved notebooks/metadata/results visible by defined scopes. Packaged/Genie variants differ from general equal-privilege model.; accessed 2026-12-22.
- **[C3] [Databricks output tables](https://docs.databricks.com/aws/en/clean-rooms/output-tables)** — Temporary read-only outputs, runner-only versus shared output schemas differ; copied outputs need their own retention/access contract.; accessed 2026-12-22.
- **[C4] [Genie Clean Room Beta](https://docs.databricks.com/aws/en/clean-rooms/clean-room-genie-agent)** — Provider/recipient roles, synced agent changes and prompt frequency limit; daily prompt count doesn't bound information per answer or enforce aggregation.; accessed 2026-12-22.
- **[C5] [Snowflake collaboration overview](https://docs.snowflake.com/en/user-guide/cleanrooms/overview)** — Owner/provider/runner roles, YAML resources/versioning, live data offerings, runner pays analysis. Data providers need Enterprise; activation has separate conditions.; accessed 2026-12-22.
- **[C6] [Snowflake legacy clean-room retirement](https://docs.snowflake.com/en/user-guide/cleanrooms/pc-eol)** — Legacy UI new creation stoppedOct1,2026; UI retiresFeb1,2027, all legacy accessJune1,2027. Plan Collaboration API migration, not old provider/consumer tutorials.; accessed 2026-12-22.
- **[C7] [BigQuery data clean rooms](https://docs.cloud.google.com/bigquery/docs/data-clean-rooms)** — Default approved-template restrictions phased by project/region; creation-time setting, analysis rules on views and output controls require exact configuration.; accessed 2026-12-22.
- **[C8] [BigQuery approved query templates](https://docs.cloud.google.com/bigquery/docs/query-templates)** — TVF-based approved templates, creator/approver/subscriber and reference restrictions; policies aren't complete privacy certification.; accessed 2026-12-22.
- **[C9] [AWS Clean Rooms analysis rules](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html)** — Configured-table aggregation/list/custom rule types differ; no rule means no queries. Cross-table restrictive controls and template approval apply.; accessed 2026-12-22.
- **[C10] [AWS collaboration abilities and payer](https://docs.aws.amazon.com/clean-rooms/latest/userguide/create-collab-queries.html)** — Query/receive/pay abilities and allowed result regions are distinct; result delivery may cross regions. Documentation contains evolving membership guidance, so no blanket immutability assertion here.; accessed 2026-12-22.

> 企业零售媒体聚合协作设计；无真实个人/伙伴数据、重识别、规则绕过、输出名单或广告activation，也不提供隐私合规认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
