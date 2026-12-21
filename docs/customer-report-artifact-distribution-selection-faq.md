# B2B客户报表分发选型 FAQ：看板权限不会自动跟随PDF，导出、文件访问与交付回执分开治理

> [English](customer-report-artifact-distribution-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/customer-report-artifact-distribution/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/customer-report-artifact-distribution/cards.zh-CN.html)
> 合成报表交付架构与预算；无真实客户报表、文件导出、签名链接、订阅/邮件/Teams发送或存储权限变更。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric / Power BI**：复用已有受治理报表与RLS export，但异步任务、effective identity、格式/敏感标签与service principal能力分别验；不为导出成功而剥离保护。[A1]
- **Databricks**：AI/BI subscriptions可生成PDF及tabular附件，但shared data permissions下filter不是安全边界；individual权限订阅只允许用户订自己，不能按旧shared流程群发。[A2]
- **Snowflake**：查询与stage文件交付分层，GET_PRESIGNED_URL不证明文件已存在，URL过期上限依赖stage/storage路径；链接不是收件人当前授权检查或已下载文件撤回。[A3]
- **BigQuery / AWS**：Cloud Storage/S3文件是独立访问对象，BQ可能留下失败任务的已完成shards，Athena API权限不等于S3对象权限。必须建立自己的完整artifact manifest与delivery gate。[A4][A5]
- **共同门禁**：可信tenant/recipient绑定、导出时和交付前权限复核、report/data/semantic版本、scope隔离cache、文件完整性与审计；生成成功不代表已正确送达，更不自动撤回已保存副本。

## 🎯 客户与架构师 Q&A

### Q1: 为什么客户门户看板安全，离线报表仍可能错发？

交互查询按某个身份与权限运行，异步导出可能排队后以服务身份执行；文件随后被cache、保存在对象存储或发到群组。它们是新的时间点和访问对象。用服务端tenant→recipient/contract映射，分别记录request、rendered artifact、access grant与delivery receipt，不信任浏览器传入的customer ID、filter或邮件地址决定数据scope。

### Q2: 端到端导出队列怎么设计？

请求先认证/授权并固定tenant、recipient、report/semantic/data版本与as-of；worker按相同scope导出并等待终态；验证完整页/行、格式与文件元数据，生成独立artifact manifest；交付前再确认当前entitlement和授权目标，只在通过后授予短期访问/发送。Cache按tenant/权限版本/报表与数据版本隔离；重试复用同job/artifact身份，uncertain回执明确保留。

### Q3: Power BI export的权限与标签能一套参数跑到底吗？

不能。这里讨论report exportToFile的PDF/PPTX/PNG，paginated报告是另一API合同。RLS export有语义模型/工作区权限前提并需正确identity scope；bookmark/filter仅定义呈现，不能代替RLS。当前文档还规定带sensitivity label报告不能由service principal导出PDF/PPTX，PNG不支持标签。遇到保护/能力不匹配应明确blocked并走获准支持路径，不能去标签或用未保护格式绕过。任务成功取文件URL也不是外部交付回执。[A1]

### Q4: Databricks按每客户设置filter订阅就能隔离了吗？

不能。Shared data permissions下query使用publisher数据权限，schedule filters只改变快照显示；不构成recipient底层数据隔离。Individual data permissions配合底层row filters/column masks时，用户只能self-subscribe，不能由编辑者替别人批量订阅。PDF、CSV/TSV/Excel附件和channel里的PNG也需同scope审阅；群组/通知destination不是一个客户身份的天然替代。[A2]

### Q5: Snowflake签名URL为什么还要校验文件和当前授权？

函数可对不存在的path生成URL，所以先验证artifact已完成、属于正确scope、内容/metadata匹配。默认/最大TTL取决于stage/storage，当前OneLake和AWS-role路径的上限不能套其他通用最大值。签名链接只是文件访问机制，不在每次读取时自动查询你应用的客户授权；短期expiry不等于收回已下载/转发副本。不要把URL或凭据写入公开日志。[A3]

### Q6: BigQuery/Athena导出何处最容易把“查询成功”误认为“文件齐了”？

BQ分片数量/大小可变且无原生_SUCCESS/manifest，失败任务可能留下已finalized shards；不能按folder非空就交付。新写入数据不自动加入正在跑的extract，文件类型与INT64/CSV嵌套/排序合同也要明确。Athena GetQueryResults只是读取已执行query结果，S3输出权限独立于API且分页要收全。目的存储、保留、加密与收件scope要单独审批，不从SQL RLS推断文件访问。[A4][A5]

### Q7: 怎样做PoC和TCO？

用合成tenant/report数据验证跨租户cache、排队中撤权、错recipient、部分页/分片、过期链接、标签不支持、重复retry与unknown delivery；不向真实地址发样本。比较相同格式/页行/大小、并发、保留与审阅：A共享导出编排适合有限客户，B独立artifact/delivery协调适合多tenant大量交付。合成300千份报表/月交点不是provider费用或送达成功率。

## 🧭 架构、决策树与时序

可信请求经export worker形成版本化私有artifact，终态/完整性和当前权限通过后才交付；query、对象访问、通知回执与副本保留分别审计。

```mermaid
flowchart TD
 A[B2B客户报表分发] --> B[Trusted tenant/recipient/report/scope]
 B --> C{既有报表与数据底座?}
 C -->|Fabric-PowerBI| F[Export RLS/格式/标签/API gate]
 C -->|Databricks| D[Shared vs individual subscription]
 C -->|Snowflake| S[Stage artifact/URL路径合同]
 C -->|BigQuery| G[Export终态/全部shards/对象IAM]
 C -->|AWS| W[Athena result/API-S3权限]
 F --> V[Artifact完整性/当前权限/recipient gate]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[获准交付/真实回执/保留责任]
```

```mermaid
flowchart LR
 U[Authorized portal request] --> P[Server tenant-recipient scope]
 P --> Q[Export queue/job identity]
 Q --> W[Scoped render/query worker]
 W --> A[Private versioned artifact]
 W --> E[Explicit errors/partial/unsupported]
 A --> M[Artifact manifest/pages/shards/hash]
 M --> G[Current entitlement/delivery gate]
 P --> G
 G --> D[Authorized destination/access]
 D --> R[Receipt/uncertain/expiry audit]
 R --> L[Retention/revocation/copy responsibility]
```

```mermaid
sequenceDiagram
 participant U as Portal
 participant Q as Queue
 participant W as Export worker
 participant G as Delivery gate
 participant D as Destination
 U->>Q: Authorized tenant/recipient/report/as-of
 Q->>W: Scoped versioned export job
 W-->>G: Complete artifact/manifest or explicit failure
 G->>G: Recheck current entitlement/target/scope
 G->>D: Approved file access or delivery
 D-->>G: Actual receipt or uncertain outcome
 Note over U,D: Filters/URL creation aren't recipient authorization
```

![客户报表：查询身份、导出文件、访问授权与交付分离](enterprise-data-ai-20261221/customer-report-artifact-distribution/architecture.zh-CN.svg)

**看板filter、export成功或signed URL都不等于收件人当前有权看到文件；已下载内容不能靠撤销查询权限自动收回。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 查询/文件边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [A1] | 既有BI与客户报表 | RLS/标签/格式/SP/API各有前提 | Job终态/identity/文件保护/交付gate | Capacity/export/storage/分发review |
| Databricks [A2] | AI/BI周期快照 | Shared filter非隔离；individual self-only | 订阅模式/附件/recipient/权限scope | Warehouse/render/cache/通知治理 |
| Snowflake [A3] | 仓内SQL/stage文件 | URL不验证存在/不等于业务entitlement | Artifact验证/stage/TTL/授权proxy | Warehouse/storage/egress/worker |
| BigQuery [A4] | GCP批量数据报表 | 失败残留shards/无原生完成marker | Job/shard完整性/格式/CloudStorage IAM | Query/export/对象/应用render |
| AWS [A5] | Athena/S3报表服务 | API与S3结果权限不同 | 分页/结果位置/IAM/交付审计 | Scan/S3/render/权限服务 |

五平台比较的是受治理生成与文件分发组合，不假设每个平台都有同样的原生PDF/邮件功能。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享export编排与B独立多tenant artifact/delivery协调，volume为千报表件/月；固定格式、页行、大小、保留和复核，非vendor报价。

`A = 2000 + volume × 16; B = 5600 + volume × 4`

| 千报表件/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,800 | 5,800 |
| 300 | 6,800 | 6,800 |
| 1,200 | 21,200 | 10,400 |

合成交付路径交点: **300** thousand report artifacts/month. 含render/query、存储、对象访问、egress、review与回执；非导出速度或送达成功率。

PoC目标非真实交付：跨tenant cache、排队撤权、recipient不匹配、partial/shards、标签/格式拒绝、链接到期、重试/unknown receipt与副本责任。


## 🛠️ 售前与生产落地 Checklist

- [ ] Trusted tenant/recipient/contract与report scope来自服务端
- [ ] Request/render/delivery分别保存权限与数据版本
- [ ] Queue/cache/artifact key隔离tenant与授权scope
- [ ] 等待export终态并验证全部页/行/shards
- [ ] 标签/保护不匹配明确拒绝，不降级未保护副本
- [ ] 对象存储/stage/URL权限独立评审且不写secret日志
- [ ] 交付前复核entitlement和获准destination
- [ ] 记录真实receipt/uncertain；expiry不冒充回收已下载文件

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期边界：Databricks12-06订阅文档区分shared filter与individual self-subscription；Power BI11-20文档保留标签/SP导出限制；Snowflake当前OneLake stage URL时限单列；BQ当前文档明确无native完成marker且失败可能残留shards。未声称12-22新launch或真实送达效果。[A1][A2][A3][A4]

### Sources / 来源

- **[A1] [Power BI report export API](https://learn.microsoft.com/en-us/power-bi/developer/embedded/export-to)** — Async export/poll/get, capacity and RLS prerequisites; sensitivity-label/format/service-principal limitations. Not interchangeable with paginated-report APIs.; accessed 2026-12-22.
- **[A2] [Databricks dashboard schedules/subscriptions](https://docs.databricks.com/aws/en/dashboards/share/schedule-subscribe)** — Dec6 docs: shared-permission filters aren't access control; individual-permission schedules only self-subscription. PDF plus optional tabular attachments are durable outputs.; accessed 2026-12-22.
- **[A3] [Snowflake file pre-signed URLs](https://docs.snowflake.com/en/sql-reference/functions/get_presigned_url)** — Stage access and storage-specific expiry; OneLake/AWS-role limits differ from generic maximum. URL generation does not verify file existence.; accessed 2026-12-22.
- **[A4] [BigQuery exports to Cloud Storage](https://docs.cloud.google.com/bigquery/docs/exporting-data)** — Query/export/storage roles, variable shards, no native completion marker/manifest; failed jobs may leave finalized shards. Export precision/order/formats require deliberate validation.; accessed 2026-12-22.
- **[A5] [Athena GetQueryResults](https://docs.aws.amazon.com/athena/latest/APIReference/API_GetQueryResults.html)** — Customer-S3 result access depends on both API and object permissions; API denial alone doesn't revoke S3 access. Get results doesn't execute a query; pagination separate.; accessed 2026-12-22.

> 企业客户报表artifact分发架构；预算/流程合成，没有真实报表、signed URL、收件人、邮件/Teams消息或外部存储写入。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
