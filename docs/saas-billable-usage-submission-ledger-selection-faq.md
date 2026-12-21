# B2B SaaS按量计费选型 FAQ：使用日志不是账单，分析湖仓、合同额度与计量提交账本分开

> [English](saas-billable-usage-submission-ledger-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/saas-billable-usage-submission-ledger/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/saas-billable-usage-submission-ledger/cards.zh-CN.html)
> 合成SaaS计费架构与预算；无真实客户/订阅、usage上报、发票、收款或Marketplace配置变更。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：微软BI/运营团队可用Eventstreams/Eventhouse与Gold分析usage，但外部计费仍需合同/额度服务与独立提交账本，触发alert不代表收费成功。[U1][U2][U5]
- **Databricks**：多来源usage/回放工程可用流式Gold；foreachBatch默认at-least-once，batchId去重不是跨重跑/外部API的永久业务幂等合同。[U6]
- **Snowflake**：仓内usage对账可用Streams/Tasks；stream是offset与变化集，不是保存每次submission/receipt/uncertain状态的业务账本。[U7]
- **BigQuery / AWS**：连续查询或Flink可加工usage，结算窗口、agreement身份、额度与API逐record结果仍由应用协调，不能用engine exactly-once承诺账单只收一次。[U3][U8][U9]
- **共同门禁**：raw event、billable quantity、submitted quantity、accepted记录、invoice与实际settlement分别对账。按provider/API版本/合同周期处理身份、窗口、去重与修正，不把云成本chargeback当客户应付。

## 🎯 客户与架构师 Q&A

### Q1: 这与内部FinOps分摊有什么不同？

内部成本归属回答谁消耗了云资源；客户按量计费回答合同允许向哪个订阅/协议收什么单位、超过多少included allowance。两者计价单位、时间与责任不同。保留业务event ID、server可信tenant→agreement映射、维度/单位、发生时间和合同版本，不能从浏览器传入的customer ID或云账单自动推导客户应付。

### Q2: 端到端为什么需要两份Gold和一个操作账本？

Bronze保留raw usage与去重证据；Silver验证event/tenant/unit/时间；analytics Gold可重算报表，billable Gold固定合同与窗口后给候选usage。独立submission ledger记录request版本、scope、quantity、attempt/unknown、provider receipt与后续对账，outbox交worker上报。报表重跑不能自动重发外部计费。LLM只解释账单来源，不决定额度或增删usage。

### Q3: Microsoft Marketplace为什么不能每个业务请求直接报一次？

当前是每resource+dimension+calendar hour一条usage，先聚合该小时数量；事件24小时上报窗口与plan当前/过去24小时有效性是两条独立门禁，均须满足。Publisher还负责按subscription term与included quantities计算overage。Accepted只表示记录供后续billing，不是已开票/收款。不能靠第二条同小时事件补差或偷偷把旧用量改成新时间。[U1][U2]

### Q4: AWS计量接口的旧集成知识现在有哪些陷阱？

当前官方文档要求新SaaS集成使用CustomerAWSAccountId/LicenseArn支持Concurrent Agreements，不再以旧CustomerIdentifier/ProductCode照搬。新license-based请求不要同时提交legacy ProductCode，同客户同小时双轨可能重复billing。普通usage event age须小于24小时，但月底还受次月1日06:00UTC的更早截止；不是一律旧版六小时事件窗口。[U3]

### Q5: AWS batch HTTP200和Stripe返回event是否就够？

不够。AWS要逐条看Results与UnprocessedRecords，某条超窗口可让整batch不处理；invalid先修正，暂未处理记录保持原业务身份协调重试，不能盲目全量造新ID。Stripe这里特指v2同步校验、异步处理，identifier唯一性仅rolling24h，时间允许过去35天或未来5分钟。接口接受不等于计量summary已更新、invoice已产生或款项结清；不要把这些窗口套到别的版本。[U3][U4]

### Q6: 流引擎exactly-once与业务不重复收费差在哪？

Engine checkpoint/transaction能约束其参与的状态和sink，但外部HTTP请求可能已成功而本地回执丢失。Databricks foreachBatch默认at-least-once；Snowflake消费stream推进offset也不能原子提交外部Marketplace收费。需要长期业务event/scope账本、同payload重试与provider查询/对账，明确uncertain，不以silent success/新timestamp掩盖。本文不实际发请求。[U6][U7][U9]

### Q7: 五平台怎么选与怎么做PoC？

先复用现有data estate：Fabric偏运营BI联动，Databricks偏usage重放工程，Snowflake偏仓内对账，BigQuery偏GCP持续处理，AWS偏Flink/Marketplace集成。所有路径都要用相同synthetic events测试重复/迟到、订阅变更、月末/额度、fraction单位、batch部分结果与回执丢失；不宣称厂商天然完成商业计费。TCO包含pipeline、历史/重算、ledger/outbox/worker、API运维、账单人审；合成100百万事件/月交点不是provider报价。

## 🧭 架构、决策树与时序

使用事件经Silver形成可重算分析与固定合同的billable Gold；submission ledger/outbox隔离外部计量副作用，provider回执、发票与结算再分别对账。

```mermaid
flowchart TD
 A[B2B SaaS usage计费] --> B[合同/单位/term/额度/可信agreement]
 B --> C{既有usage数据底座?}
 C -->|Fabric| F[RTI/Gold/运营BI]
 C -->|Databricks| D[流式Gold/回放工程]
 C -->|Snowflake| S[Streams/SQL对账]
 C -->|BigQuery| G[持续处理/Gold]
 C -->|AWS| W[Flink/S3/usage工程]
 F --> L[独立ledger/outbox/provider worker]
 D --> L
 S --> L
 G --> L
 W --> L
 L --> H[API窗口/逐条回执/发票结算对账]
```

```mermaid
flowchart LR
 E[Server usage events] --> B[Bronze event identity]
 B --> S[Silver tenant/unit/time质量]
 S --> A[Analytics Gold 可重算]
 S --> G[Billable Gold 固定合同/窗口]
 C[订阅/协议/额度/term版本] --> G
 G --> L[Submission ledger/outbox]
 L --> W[Provider API worker]
 W --> R[Receipt/error/uncertain]
 R --> L
 L --> F[Accepted/invoice/settlement对账]
 A --> Q[只读问数解释]
 F --> Q
```

```mermaid
sequenceDiagram
 participant E as Usage
 participant G as Billable Gold
 participant L as Ledger
 participant P as Provider
 participant F as Finance
 E->>G: 可信event/tenant/unit/time
 G->>L: 固定agreement/term/hour scope与quantity
 L->>P: 同identity/payload的版本化submission
 P-->>L: 逐条accepted/error或无确定回执
 L->>L: 明确uncertain并对账，不造新usage
 L-->>F: Accepted记录与来源证据
 F->>F: Invoice/settlement独立核验
 Note over E,F: 报表重跑与API副作用隔离
```

![SaaS计费：事件、合同、提交账本与财务结果分离](enterprise-data-ai-20261221/saas-billable-usage-submission-ledger/architecture.zh-CN.svg)

**分析计数、计量Accepted、客户发票和实际收款不是同一状态；报表重算不能自动重发外部usage。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 不能自动保证 | 额外操作组件 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [U5] | 微软RTI/运营BI | Alert/查询不是计费回执 | 合同服务/ledger/outbox/worker | RTI/capacity/状态存储/人审 |
| Databricks [U6] | Usage流/复杂重放 | BatchId非永久业务计费幂等 | 业务event账本/外部回执协调 | Streaming/jobs/SQL/ledger运营 |
| Snowflake [U7] | 仓内usage核对 | Stream offset非submission ledger | 持久提交状态/窗口worker | Warehouse/tasks/history/对账 |
| BigQuery [U8] | GCP持续usage处理 | Export不是外部计量原子事务 | Agreement/额度/状态机/worker | Slots/query/storage/操作服务 |
| AWS [U3][U9] | Flink/Marketplace团队 | Checkpoint非billing最终性 | License/window/逐record状态账本 | Flink/S3/ledger/worker/review |

平台Gold处理与provider计费API是两层选型；同event/合同/窗口/回执合同测试，不宣称云引擎替代商业ledger。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享usage分析与B独立meter coordination，volume为百万usage事件/月，同合同/去重/对账要求。非provider价目、客户账单或cloud benchmark。

`A = 1800 + volume × 45; B = 4800 + volume × 15`

| 百万usage事件/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,250 | 4,950 |
| 100 | 6,300 | 6,300 |
| 500 | 24,300 | 12,300 |

合成计量路径交点: **100** million usage events/month. 含操作ledger/outbox/回执对账；不是API速率/账单准确率或财务收益。

PoC目标非真实提交：重复/迟到/协议切换/额度/月末、单位精度、逐record结果/uncertain、invoice与settlement分离。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分内部cost allocation与客户billable合同
- [ ] Server可信tenant/agreement/term/维度/单位映射
- [ ] Raw事件、分析Gold、billable Gold版本独立
- [ ] 长期业务identity/ledger/outbox阻止重算重发
- [ ] 按API版本验证event/plan/月末多个窗口
- [ ] 处理fraction单位，不静默截断或重复双轨上报
- [ ] 逐record核对accepted/error/unprocessed/uncertain
- [ ] 发票与结算分别对账，LLM只读解释

### 每日能力突破雷达（已核验与未核验分开）

当班核验当前合同：Microsoft12-17文档明确plan有效窗口与usage24h窗口独立；AWS当前Concurrent Agreements新集成身份、24h事件年龄与月末06:00UTC截止不同于旧six-hour经验；Stripe v2当前同步验证/异步处理与24h唯一性另有范围。不声称本日新发布或实际meter调用。[U1][U3][U4]

### Sources / 来源

- **[U1] [Microsoft Marketplace metering API](https://learn.microsoft.com/en-us/partner-center/marketplace-offers/marketplace-metering-service-apis)** — Dec17 docs: one event/resource/dimension/hour, usage24h window and separate plan-history24h validity. Accepted means recorded for further billing.; accessed 2026-12-22.
- **[U2] [Marketplace metering FAQ](https://learn.microsoft.com/en-us/partner-center/marketplace-offers/marketplace-metering-service-apis-faq)** — Publisher computes overage against subscription term/included quantity; plan changes/cancellation and reporting windows require explicit handling.; accessed 2026-12-22.
- **[U3] [AWS BatchMeterUsage](https://docs.aws.amazon.com/marketplace/latest/APIReference/API_marketplace-metering_BatchMeterUsage.html)** — Current docs: new SaaS integrations use account/license identity,24h event age plus month-end06:00UTC cutoff, per-record Results/UnprocessedRecords; no legacy+license dual submission.; accessed 2026-12-22.
- **[U4] [Stripe v2 meter event](https://docs.stripe.com/api/v2/billing/meter-events/create)** — Synchronous validation/asynchronous processing, identifier uniqueness rolling24h, past35days/up to5min future; not all API versions/products share this contract.; accessed 2026-12-22.
- **[U5] [Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview)** — Event ingestion/analysis/alerting components, not external billing acceptance, contract eligibility or financial finality.; accessed 2026-12-22.
- **[U6] [Databricks foreachBatch](https://docs.databricks.com/aws/en/structured-streaming/foreach)** — At-least-once writes by default; batch deduplication doesn't automatically cover an external billing API or business event replay.; accessed 2026-12-22.
- **[U7] [Snowflake streams](https://docs.snowflake.com/en/user-guide/streams-intro)** — Stream stores an offset, returns net change set, advances through committed DML consumption; not a durable external submission ledger.; accessed 2026-12-22.
- **[U8] [BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Continuous processing/export destinations, source/write-mode requirements; external side-effect and agreement semantics remain application-owned.; accessed 2026-12-22.
- **[U9] [Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Checkpoint/snapshot/restore processing semantics; do not extend an engine guarantee to arbitrary Marketplace HTTP submissions.; accessed 2026-12-22.

> 企业SaaS使用计费架构，全部预算/流程合成；未上报usage、操作真实subscription、生成invoice或执行任何金融交易。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
