# 多租户SaaS Data+AI成本分摊 FAQ：资源用量、租户归属和客户账单是三种记录

> [English](saas-data-ai-cost-attribution-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/saas-data-ai-cost-attribution/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/saas-data-ai-cost-attribution/cards.zh-CN.html)
> SaaS成本治理参考与本地合成整数分账本；未读取真实账单/usage或收费。案例USD100是教学输入，非云发票或完整native高精度计费转换。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先用可信应用上下文关联tenant/request/query/job，而非只信client tag**：资源/用户/workspace不等SaaS租户，分账metadata不能代替RLS或合同收费权。
- **Usage、list/effective cost与invoice分别对账**：单位/价格时间、add-ons、retractions/restatements、税/网络/存储/共享成本不自动合并，null不能补0。[B1–B8]
- **合成USD100账单：已归属45、剩余55，15是已知未映射、1条未定价**：refund-a保留-5，tenant-a净25、tenant-b已知20；55不自动等idle或任意客户费用。
- **五平台原生粒度与延迟不同**：CU、DBU/decimalcost、credits、bytes/slots、RPU时间不能互当等价货币；queryattribution也不覆盖全账单。[B1–B8]
- **先showback与异议复核，再考虑contractualchargeback**：保留scope/版本/归属规则、共享池与未知项，不让DataAgent猜未分类费用或自动开客户发票。

## 🎯 客户与架构师 Q&A

### Q1: SaaS每个客户用了多少Data/AI，直接把query tag当tenant ID就行吗？

应用server应从已验证identity/业务上下文生成tenant/request/job/query映射，跨重试/异步/连接池保留trace与规则版本。Client可填写的tag不是身份凭证，也不证明请求真的属于该客户；user/serviceprincipal、workspace或warehouse亦不等tenant。Opaque映射要独立治理，避免在globaltags或日志写个人/敏感内容。先把usage归属与currenttenantRLS、客户合同/收费批准分开，不能从一个“cost_center”标签推导全部。

### Q2: 合成USD100为什么有45已归属、55剩余，不能把剩余标闲置？

输入tenant-a30、tenant-b20、tenant-a退款-5，已归属45；invoice100减45得55。另有15已知但tenant未映射，tenant-b还有1条amount=null未定价；已知tenant-a净25、tenant-b20。Refund不得截成0，unknown价格不补0，残差可能混有unmapped/unpriced、费用scope、税/discount/period或missingrecords，不能从差额认证idle。这里是preparedintegercent教学账本，不读取原生decimalusage，也不认证发票、定价或用户映射。

### Q3: Fabric与Databricks原生metadata怎样帮助分摊，哪些地方会重复或漏算？

FabricMetrics显示item/workspace/user/operation与CU processingtime，当前GA窗口14日，average排除paused或未报数据时间，carryforward与billedoverage不同，不是每SaaStenant账单。[B1] Databricksusage有recordID/SKU/unit/metadata/tags/identity及correctiontypes，ORIGINAL通常12h可见。[B2] CostTable为Beta，按related_usage_record_id→usage.record_id关联，oneusage可有usage/add-on/correction多行；list/effectivecost不同，effective_cost可null。[B3] 不把cost多行错误join成重复usage，也不把missingprice/未成熟日结补0。

### Q4: Snowflake、BigQuery和Redshift为什么不能只sum查询费用就开客户账单？

SnowflakeQUERY_ATTRIBUTION_HISTORY按资源权重分配querycompute，含同一分钟部分gap、不含全部idle，也排除storage/transfer/cloudservices/serverless/AI等；短query/Adaptive另有范围，最多8hdelay。[B4] Object/querytags帮助归属，不认证tenant或完整invoice。[B5] BigQueryjobs必须regionqualified，SCRIPT父/子可能重复slots/bytes，total_bytes_billed也不能识别SKU，本班仅官方搜索未跑真实costing。[B6] RedshiftServerlessusage是workgroup/RPU汇总，transaction未结束charged_seconds可0，querysuccess还非commit；regularuser只见ownquery，不能用片段认证全账单。[B7][B8]

### Q5: 共享容量、idle、AI和运维怎么做公平showback？

先划exclusive/shared/unmapped/unpriced池，再定可解释的分摊policy：基于获准计量权重、明确固定服务费或内部成本承担，不把业务选择包装成平台自动事实。Querycompute、AI/token/answer、BI会话、storage、network、后台refresh与SRE不同scope，保存unit/价格期间、规则版本与可重放凭据。重试、退款、cache命中、parent/child、correction与异步owner必须测试。没证据的pool留review；DataAgent可以解释已批准分账与来源，不猜unknowntenant或代客户收费。

### Q6: TCO/生产评审怎样选平台和支持规模？

按已有平台/可信映射能力、原生usage/cost粒度、数据延迟/保留/权限与pricing合同选择，而不是比较CU/DBU/credits/RPUs的裸数字。客户tenant独立部署更易归属但提高固定成本，共享更省资源但增加policy/审计/争议处理，不能牺牲tenant隔离。PoC核negative/unmapped/unpriced、corrections、期间/时区、partialvisibility、共享池与invoice残差，未知price保持null。A/B200tenant支持交点是合成维护假设，完整query/BI/AI/storage/network/运维/迁移价仍需报价。

## 🧭 架构、决策树与时序

可信SaaSidentity/request映射与平台usage/cost分层。Normalizeunits/corrections后做signedcent示例归属与残差复核，再产受审showback；客户chargeback/发票与nativeRLS独立。

```mermaid
flowchart TD
 A[SaaS Data/AI成本归属] --> B[可信tenant request query job映射]
 B --> C[核nativeusage unit scope delay]
 C --> P{Price/period/corrections齐?}
 P -->|否| U[Unpriced/unmatured pool;review]
 P -->|是| S[Signed已知成本与可信映射]
 U --> R[Invoice/shared/unmapped residual]
 S --> R
 R --> V{Residual/身份/合同已复核?}
 V -->|否| H[保留review;不猜idle/客户费用]
 V -->|是| K[获准showback与规则版本]
 K --> X[Chargeback/发票独立批准]
```

```mermaid
flowchart LR
 I[Verified SaaS identity/request] --> M[Tenant query/job mapping]
 U[Native usage/cost records] --> N[Unit price period corrections]
 M --> A[Signed allocation/shared policy]
 N --> A
 A --> R[Unknown/unmapped/invoice residual review]
 R --> S[Approved showback/provenance]
 S --> B[DataAgent/BI explanations]
 B --> C[Separately authorized billing]
 P[Current tenant access/privacy/audit] -.-> M
 P -.-> S
```

```mermaid
sequenceDiagram
 participant A as SaaS application
 participant P as Data platform
 participant F as FinOps normalizer
 participant R as Billing reviewer
 participant U as Tenant reader
 A->>P: Verifiedrequest context andopaquequery mapping
 P-->>F: Usage/cost/unit/correction undernative timing
 F-->>R: Signedallocation unknownpool andinvoice residual
 R-->>U: Approvedshowback orreview required
 U->>R: Dispute/contractual billing request
 Note over A,U: Tags are not identity;residual isn't idle;showback isn't billing authority
```

![SaaS成本：可信映射→计量/价格→归属→受审账单](enterprise-data-ai-20261225/saas-data-ai-cost-attribution/architecture.zh-CN.svg)

**计量单位、价格/netinvoice、可信tenant归属、共享policy与客户收费不同；unknown/negative/residual明确保留。**

## 📊 平台与架构选型矩阵

| 平台 | 原生粒度 | 价格/账单边界 | 映射/权限 | PoC/时效 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [B1] | CUtime/item/workspace/users | Carryforward/billedoverage不同；非tenantinvoice | 可信apptrace与currenttenantread | 14日窗口/未报/paused/后台scope | 容量/BI/AI/storage/network/支持 |
| Databricks [B2][B3] | Usagerecord/unit+CostBeta | Oneusage多cost/addon/correction；effectiveNULL | Recordjoin/tags/identity非tenant凭证 | Original12h/partialviews/重复join | DBU/VM/addons/AI/网络/支持 |
| Snowflake [B4][B5] | Query/object/user tags与creditattribution | 不含全部idle/AI/storage/network；不同view | Querytag不认证tenant；rolevisibility | 8hdelay/shortquery/Adaptive/parent | Credit/AI/storage/network/shared/SRE |
| BigQuery [B6] | Regionjobs/bytes/slots/labels | SCRIPT重复/SKU未定；完整价待核 | 可信request/labels与currentread | Region/parent/partial/缓存/费用scope | Query/slots/AI/storage/network/支持 |
| AWS [B7][B8] | RPUusage/querylabels/txn | charged/compute不同；非逐tenantinvoice | Super/ownrows/ID族不同 | Transaction结束/7日retention/汇总 | RPU/storage/ML/network/支持 |

不是五平台实际单位成本榜。原生view加tag能帮助归属，但不证明应用身份、完整invoice或公平共享policy。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N需支持的SaaStenants；独立映射支持A=4400+100N，整合showback支持B=16400+40N。仅维护假设，另有合成USD100账本；不是actualcloudinvoice或客户收费。

`A = 4400 + volume × 100; B = 16400 + volume × 40`

| 支持tenant数N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,400 | 18,000 |
| 200 | 24,400 | 24,400 |
| 400 | 44,400 | 32,400 |

合成showback支持交点: **200** supported SaaS tenants. 200仅维护算术；不是租户隔离、nativebilling精度或真实价格阈值。

只验证preparedsyntheticintegercents，未读真实usage/invoice或验证tenant映射/税/原生decimal转换；unknown保留review。

### Local synthetic reconciliation / 本地合成对账

本地合成整数分账本，非真实云账单：账单 $100，已归属 $45，剩余 $55（未分类，不自动等于idle），已知未映射 $15；未定价 1 条，未映射 1 条。状态：review。不执行身份验证、税费处理或原生高精度计费转换。

| Record / 记录 | Mapped tenant / 租户映射 | Signed USD / 有符号金额 |
| --- | --- | --- |
| usage-a | tenant-a | 30 |
| usage-b | tenant-b | 20 |
| refund-a | tenant-a | -5 |
| unmapped | unmapped / 未映射 | 15 |
| unpriced-b | tenant-b | unpriced / 未定价 |

| Tenant / 租户 | Known assigned USD / 已知归属 |
| --- | --- |
| tenant-a | 25 |
| tenant-b | 20 |


## 🛠️ 售前与生产落地 Checklist

- [ ] Verifiedtenant/request/job/query关联
- [ ] Tags/logs不放PII且不当身份
- [ ] Unit/SKU/priceperiod/currency明确
- [ ] Original/retract/restate/addon分开
- [ ] Parent/child/重试/cache/异步对账
- [ ] Signedrefund不截0/unknownprice不补0
- [ ] Exclusive/shared/unmapped/unpriced池明确
- [ ] Invoice残差非自动idle或客户费
- [ ] Currenttenantread/policy/version/异议可回放
- [ ] 收费合同/发票批准独立并补完整报价

### 每日能力突破雷达（已核验与未核验分开）

本班Databricks12月23说明CostTableBeta/list/effective/addon/correction，不能沿用usage×单价即完整账单。[B2][B3] Fabric12月18GAmetrics区分carryforward/billedoverage；Snowflakequeryattribution范围与延迟当前已核。[B1][B4] 无12月25/26launch或客户成本节省声明。

### Sources / 来源

- **[B1] [Fabric Capacity Metrics compute](https://learn.microsoft.com/en-us/fabric/enterprise/metrics-app-compute-page)** — Fetched currentDecember18:14-day view,item/workspace/user/CU-time/operations,missing reporting andpaused intervals excluded from averages;carryforward andbilled overage differ. Not application-tenant invoice.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B2] [Databricks billable usage](https://docs.databricks.com/aws/en/admin/system-tables/billing)** — Fetched December23:system.billing.usage hasrecordID/SKU/unit/metadata/tags/identity andcorrectiontypes;original records typically12h;scoped systemviews/runtime requirements differ. Global usage metadata isn't customer tenant authority.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B3] [Databricks cost system table](https://docs.databricks.com/aws/en/admin/system-tables/cost)** — Fetched December23:Beta;cost-to-usage related_usage_record_id join,oneusage manycost/add-on/correctionrows,list/effectivecost anddiscounts;effective_cost cannull. Not no-cost or entirecloud invoice.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B4] [Snowflake query attribution](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history)** — Fetched:weighted querycompute including intra-minute gaps butnot allidle;up8hdelay;excludes storage/transfer/cloudservices/serverless/AItokens,shortqueries andAdaptiveWarehouses require different views.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B5] [Snowflake cost attribution](https://docs.snowflake.com/en/user-guide/cost-attributing)** — Fetched:object/user/querytags forexclusive/shared/application resources,includingSCIM tagmanagement;tagging is attribution metadata,not proof of source identity or application customerbill.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B6] [BigQuery JOBS view](https://docs.cloud.google.com/bigquery/docs/information-schema-jobs)** — Current official search:region-qualifiedjobs,bytes/slots/labels;SCRIPT parent exclusion avoidsdoublecount;total_bytes_billed doesn't identifySKU. DirectGoogleretrieval unavailable;fullscope/pricing nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B7] [Redshift Serverless usage](https://docs.aws.amazon.com/redshift/latest/dg/SYS_SERVERLESS_USAGE.html)** — Fetched:serverless-only,1-minute summary/7dayretention/superusers;chargedseconds aftertransactionend may0while running,compute/chargedseconds differ;aggregate beforecosting.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[B8] [Redshift query history](https://docs.aws.amazon.com/redshift/latest/dg/SYS_QUERY_HISTORY.html)** — Fetched:querylabels/IDs/transactions andregularuserownrows versusadminall;queryID notsameasSTL family andsuccess nottransactioncommit. No native application tenant cost guarantee.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向SaaS/游戏服务、Data/AI、FinOps、identity与财务负责人；公开参考/合成账本，不认证实际tenant收费/税费/节省。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
