# 多租户 SaaS 分析成本 FAQ：归因、预算提醒、算力上限与业务 SLA 是四个合同

> [English](saas-analytics-cost-controls-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/saas-analytics-cost-controls/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/saas-analytics-cost-controls/cards.zh-CN.html)
> 嵌入式 BI/问数的成本与运行治理参考，合成支持预算；没有真实租户账单、云用量/SQL、费用控制动作或节省实测。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先分租户身份与成本归因**：query tag、job owner、billing metadata帮助showback，不自动证明数据隔离或形成客户invoice。
- **共享容量不等每租户硬预算**：Fabric smoothing/consumer throttle、DBX tags/rate/config、Snowflake monitor、BQ quota/slots、AWS RPU各有不同scope。[A1–A12]
- **价格表不等最终账单**：usage单位/时间、contract discounts/credit adjustments、idle/shared/serverless/AI/network/storage要完整对账。[A6–A12]
- **暂停/降配/拒绝也有业务成本**：查询/刷新/续期、region/licensing、source/BI/Agent与业务SLA分别评审，不自动停租户服务。
- **缺报价与未分类成本保留unknown/residual**：不能用不完整query成本排五平台；合成支持交点不表示native价格、强制预算或ROI。

## 🎯 客户与架构师 Q&A

### Q1: SaaS 的嵌入式 BI 与 Data Agent，成本控制先定义什么？

先固定租户/项目/工作负载、请求/后台刷新/导出/AI的身份与归因key、UTC与计费期间、数据与业务SLA、预算owner和动作权限。控制平面管理报价/合同、预算、队列/配额/compute配置、审批审计；数据平面执行受审query/refresh/AI，使用当前租户读权。tenant_id/query tag是归因标签，不代真实身份或RLS。共享idle/minimum、ETL/AI/网络/存储/BI许可保留明确分摊或unallocated，不因缺tag/少日志当零。告警、配置上限、拒绝与暂停是不同动作，先确认运营影响。

### Q2: Fabric的CU smoothing和capacity调整能否当“预算到就停”？

CU秒衡量capacity消耗，不是美元账单或租户级hardcap。Interactive/background平滑、futurecapacity/carryforward、消费capacity的throttle与produceritem不同，on-demand categories又分开计费。[A1] Pause/resume会产生futureusage billing且内容可能不可用；不能当清零免费恢复。PAYG scaling按小时、reserved capacity下调不减少reservedbill；跨F256/F512边界可中断/canceljobs，F64许可变化也可能延迟。[A2] 需要按工作负载隔离/调度、完整cost与SLA测试和获准runbook，不以瞬时utilization或暂停动作证明节省。

### Q3: Databricks usage/budget/rate/compute policies分别做什么？

UsagepolicyPublicPreview用于billing tags，alphabeticaldefault、已有资产不自动分配、futureruns更新、job/pipeline继承与classic覆盖不同，不是硬花费cap。[A3][A4] RateLimitBeta限制某些compute autoscaling；PrivatePreview serverlesscomputepolicy当前Lakebase支持，用config limits/permissions管理新建/后续变更，不会把既有宽配置自动缩小、默认policy仍要治理，data权限独立。[A5] Billing usage/resource/identity/tags/product与datedlist_prices可做估算，但listprice不是实际contractinvoice/allcloudcost，cost systemtableBeta另核。[A6] 限timeout/rate也不能替代全月预算、每租户SLA或计费闭环。

### Q4: Snowflake query attribution与resource monitor漏掉什么？

Objecttags用于专属资源、querytags用于应用代表部门/租户发query，都是归因不是业务data权限。[A7] QueryAttribution记录weighted warehouse compute、可能有8h延迟；同分钟query间隙与idle不同，短query约100ms及adaptive warehouse有不同记录路径，storage/network/cloudservices/serverless/AI等不在该compute列。[A8] Querycost不能直接充当完整invoice；idle分摊方法与未分类residual需要单独批准。ResourceMonitor只覆盖warehouse相关，不覆盖全部serverless/AI，Notify/Suspend/ImmediateCancel动作与cloudservices adjustment各异；预算另看，不承诺任何monitor锁住全部花费。[A9]

### Q5: BigQuery与Redshift能否给同一个“最高花费”按钮？

BQon-demand maximumbytesbilled按预估bytes拒绝、clustered上界可falsepositive；customquota限制日processedbytes，不是所有storage/AI/网络或美元预算。Slots baseline/autoscale/idleborrowing/commitment和计费不同，commitment到期baseline若不调可能转PAYG。[A10][A11] 当前Google仅官方indexed字段核，fullTLS未取、没有tenant账单或单价。Redshift普通workgroup与express配置不同，base/maxcapacity/MaxRPUhours/region/storage与price-performance slider分别核；修改base可能cancelqueries，slider需观察，不代全AWSinvoice或租户隔离。[A12] 用同业务SLA、scope与全费用清单比较，不把CU、DBU、credits、slots、RPU换算成等价算力。

### Q6: 售前PoC/TCO的硬门禁怎么写？

同获准tenant/workload集核身份/RLS、标签可信/变更/缺tag、query/refresh/AI/idle/background分类、日志latency/corrections、usage/price时间join/币种/税折扣、共享费用分摊与residual、各cap实际scope/拒绝行为、pause/scale/retry/刷新SLA与业务审批。原生成本、P95、拒绝率、节省与tenantinvoice均未实测；Azure工具只做pricing命令发现，未指定SKU不执行retailprice查询，报价仍unknown。合成A7600+60N/B23200+8N在N300千租户工作负载支持单元各25600，不是native费率/预算上限/ROI。全周期含compute/store/ingest/network/BI/AI/ops、迁移与old-overlap。

## 🧭 架构、决策树与时序

可信租户请求→受审query/refresh/AI→usage/标签→完整价与分摊→预算/队列/配置→受审动作；数据权限与归因、告警与hardcap、SLA与invoice分开。

```mermaid
flowchart TD
 A[SaaS分析成本] --> I[固定tenant/rights/workload/SLA]
 I --> U[Usage/完整价/idle/residual]
 U --> C{目的是什么?}
 C -->|归因| T[Trustedtags/showback]
 C -->|提醒| B[Budget/alerts]
 C -->|配置/拒绝| L[Nativequota/rate/compute scope]
 T --> V[对账/权限/缺项]
 B --> V
 L --> V
 V --> Q{SLA/全价/动作已验?}
 Q -->|否| H[HOLD;不猜成本]
 Q -->|是| R[受审运行/业务审批]
```

```mermaid
flowchart LR
 I[Trustedtenantidentity] --> Q[Controlledquery/AI]
 P[DataRLS/CLS] -.-> Q
 Q --> U[Usage/time/tags]
 U --> C[Fullquotes/contract/reconciliation]
 C --> B[Budget/config/scope]
 S[SLA/approval/audit] -.-> B
 B --> R[Approvedrunbook]
 R -.-> Q
```

```mermaid
sequenceDiagram
 participant T as Tenant
 participant Q as Queryengine
 participant C as Costservice
 participant O as Owner
 T->>Q: Currentidentity/scopedrequest
 Q-->>C: Usage/tags/errors
 C->>O: Fullcost/residual/budgetevidence
 O-->>C: Approvedcontrolaction/HOLD
 Note over T,O: Tagsnotidentity;alertsnotallbillhardcap
```

![SaaS分析：归因、预算、算力与SLA分层](enterprise-data-ai-20261226/saas-analytics-cost-controls/architecture.zh-CN.svg)

**Tenantidentity/RLS、成本归因、nativebudget/config/queue、完整bill与业务SLA不是一个自动控制。**

## 📊 平台与架构选型矩阵

| 平台 | 归因 | 控制scope | 遗漏/副作用 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A2] | Workload/CU/time | Capacity/ondemand | Carryforward/许可/resize | Consumer/SLA/fullbill | CU/BI/AI/network |
| Databricks [A3–A6] | Usage/identity/tags | Budget/rate/config各异 | Preview/default/既有资产 | Datedprice/所有cost | DBU/VM/AI/ops |
| Snowflake [A7–A9] | Query/object/meter | Warehousemonitor/budget | Idle/lag/AI/adaptive | Scope/分摊/拒绝 | Credits/allservices |
| Google [A10][A11] | Bytes/slots/jobs | Quota/maxbytes/reservation | Estimate/idle/commitments | SLA/modes/fullbill | Query/store/AI |
| AWS [A12] | RPUhours/otherusage | Workgroupmax/limits | Express/base/region/cancel | Scope/slider/SLA | RPU/store/AI/network |

不是同算力或硬预算能力排名；showback/alerts/rate/config/nativequotas与全账单分开。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千租户工作负载支持单元；A7600+60N/B23200+8N，300时各25600。非nativeprice/cap/ROI。

`A = 7600 + volume × 60; B = 23200 + volume × 8`

| 千租户工作负载支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,600 | 24,000 |
| 300 | 25,600 | 25,600 |
| 1,000 | 67,600 | 31,200 |

合成SaaS运行支持交点: **300** thousand tenant-workload support units. 300不证明真实预算/节省、租户invoice或SLA。

没有tenant账单/usage/price/SQL/云控制实测；费用、权限、scope、SLA与动作审批待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Tenantidentity/RLS与tags分离
- [ ] Workload/period/currency/SLA
- [ ] Usage/resource/product/price时间
- [ ] Idle/AI/network/store/许可完整
- [ ] Corrections/missing/residual
- [ ] Showback/alerts/caps/config分开
- [ ] Preview/default/旧资产检查
- [ ] Native拒绝/暂停/resize副作用
- [ ] 完整报价/迁移old-overlap
- [ ] 受审动作/审计/无unknown0

### 每日能力突破雷达（已核验与未核验分开）

FreshFabric12月16 smoothing/scaling，DBX12月23 usage/rate/privatecomputepolicy，Snowflakeattribution/monitor与AWSworkgroup合同。[A1–A12] Googleindexed字段、retailquote未知；不冒充当天launch/成本benchmark。

### Sources / 来源

- **[A1] [Fabric throttling and smoothing](https://learn.microsoft.com/en-us/fabric/enterprise/throttling)** — FreshDecember16capacity/consumerthrottle/smoothing/overage/carryforward/on-demandcategoriesseparate/pausebilling;notinvoice/savings/tenantcap.; accessed 2026-12-27.
- **[A2] [Fabric capacity scaling](https://learn.microsoft.com/en-us/fabric/enterprise/scale-capacity)** — FreshDecember16PAYGhours/reservations/resizeF256F512jobs/licensingdelay/RBAC;notinstantnoserviceimpactorreservedbillreduction.; accessed 2026-12-27.
- **[A3] [Databricks cost management](https://docs.databricks.com/aws/en/admin/usage/)** — FreshDecember23billingmetadata/tags/usagepolicyPublicPreview/rateBeta/timeout/budgets;rate/budgetnotuniversalhardcurrencycap.; accessed 2026-12-27.
- **[A4] [Databricks usage policies](https://docs.databricks.com/aws/en/admin/usage/budget-policies)** — FreshDecember23tagging/permissions/alphabeticaldefault/futureruns/existingnotauto/pipelinesnotinheritjobs/classicnotcovered;notcostlimit.; accessed 2026-12-27.
- **[A5] [Databricks compute policies](https://docs.databricks.com/aws/en/admin/compute-policies/serverless)** — FreshPrivatePreviewLakebase/configpermissions/limits/defaultpolicy/existingunchanged/databasesrolesseparate;notallserverlessGA/widebudget.; accessed 2026-12-27.
- **[A6] [Databricks billing system tables](https://docs.databricks.com/aws/en/admin/usage/system-tables)** — FreshDecember23resource/identity/tags/product/datedlistprices/costBeta;usage/listprice notcontractinvoice/fullcloudcost.; accessed 2026-12-27.
- **[A7] [Snowflake attribution](https://docs.snowflake.com/en/user-guide/cost-attributing)** — Freshobject/querytags/accountvsorg/queryattribution/idleallocationseparate;querytagnotdataidentityorallbilledcost.; accessed 2026-12-27.
- **[A8] [Query attribution history](https://docs.snowflake.com/en/sql-reference/account-usage/query_attribution_history)** — Fresh8hlag/365days/weightedcompute/gaps/nocoldidle/storage/network/cloudserverlessAI/short<=100msomitted/adaptiveusesothermetering;notpertenantinvoice.; accessed 2026-12-27.
- **[A9] [Snowflake resource monitors](https://docs.snowflake.com/en/user-guide/resource-monitors)** — Freshwarehouseonly/noserverlessAI/budgetseparate/notify-suspendvsimmediate-cancel/cloudadjust/roles;notallbillhardcap.; accessed 2026-12-27.
- **[A10] [BigQuery cost controls](https://docs.cloud.google.com/bigquery/docs/best-practices-costs)** — Officialindexedfreshmaxbytes/on-demand/preflightupperbound/customquotas/slotsbilling/minscale;fullTLSfailed/nopricesverified.; accessed 2026-12-27.
- **[A11] [BigQuery slots](https://docs.cloud.google.com/bigquery/docs/slots)** — Officialindexedfreshbaseline/autoscale/idleborrowing/commitments/expirationtoPAYG;fullpageunverified,nottenantcurrencyhardcap.; accessed 2026-12-27.
- **[A12] [Redshift Serverless capacity](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-capacity.html)** — Freshworkgroupvsexpress/base/max/RPUhours/regions/storagecapacitylimits/querycancellation/sliderlearning;scope-specificcontrolsnotallAWSinvoice.; accessed 2026-12-27.

> SaaS架构/FinOps/Data/BI/AI/identity共同评审；公开合同与合成预算，无真实账单/自动停服务。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
