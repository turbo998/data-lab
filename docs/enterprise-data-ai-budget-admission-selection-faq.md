# 企业AI问数成本治理选型 FAQ：告警、拒绝新请求、取消执行与最终账单是四种不同控制

> [English](enterprise-data-ai-budget-admission-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/enterprise-data-ai-budget-admission/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/enterprise-data-ai-budget-admission/cards.zh-CN.html)
> 合成SaaS经营问数预算与准入设计；未创建预算/email/webhook/调度任务、修改云限额、暂停服务或运行收费query/model请求。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric / Azure**：Azure billing budget通常通知不stop；Fabric native on-demand Preview却有category rolling CU-hour准入限制，不能继续笼统说“只有告警”，也不能称硬美元cap。[B1][B2][B3]
- **Databricks**：Unity Gateway可近实时block新请求，当前optional external-model spend为Beta估算；in-flight与excluded routes/meters仍可能继续产生费用，最终invoice不同于预算estimate。[B4]
- **Snowflake**：warehouse monitors和serverless/AI budgets范围不同；当前budgets能trigger custom actions，不是只有通知，但action调用与最终信用消费也不是原子硬封顶。[B5][B6]
- **BigQuery**：custom query quota是近似daily on-demand用量控制，不是monthly总美元上限；project/per-user、时区和其他服务计费必须拆开。[B7]
- **AWS**：AI cost budget现在有特定org/account scope的Bedrock新请求阻断，user/group预算不能同样block；Athena单query scan取消与workgroup聚合通知也不同。[B8][B9][B10]
- **共同门禁**：应用按tenant合同周期、已结算+在途预留+下一请求估算做准入，与native控费和实际meter/发票对账协作；未知价格不当0，禁用未获准绕路。

## 🎯 客户与架构师 Q&A

### Q1: CFO说“预算一万元绝不能多一分钱”，架构师应先澄清什么？

分清合同币种/周期/tenant范围、预估与最终发票、固定资源承诺/存储、query/model与重试/取消费用。任何guardrail都要列清拒绝新工作、是否中断在途、评估延迟与覆盖meter。不能用一个budget名称承诺端到端billing担保；若确需严格合同上限，需可约束的执行量/价格上界、事务性预留与责任约定，而不是只有事后告警。

### Q2: Fabric native spend limit与workspace compute ceiling分别做什么？

普通Azure Cost Management budget不会自动影响资源。Fabric on-demand当前Preview按category rolling24小时CU-hours、每5分钟评估，新工作可能被拒绝，但在途继续并计费，因此不是硬消费/账单cap；storage等另计，部分operation还有限制。Warehouse workspace ceiling限制并发CU，达到后可排队，与category总消耗不同；不能当tenant独享美元额度。当前Preview的approaching-limit alerts也不能当已提供能力。[B1][B2][B3]

### Q3: Unity Gateway预算能否覆盖全部AI路径与tenant标签？

不能泛化。当前支持gateway内pay-per-token、AI Functions/Genie，optional external providers要启用Beta并按token/public-price等估算；provisioned throughput与不经过该gateway的独立serving流量不在同scope。Native按service tags等过滤，request tags不改变budget匹配；共享service principal下的tenant需应用可信映射。Block近实时但近似，不打断已接受请求；Databricks实际usage与external provider invoice分别对账，不为省预算走未批准route。[B4]

### Q4: Snowflake不是只有resource monitor吗？

当前monitors控制warehouse，不能当serverless/AI总开关；standard warehouse的Suspend等在途结束，Suspend Immediate会取消运行语句。Budgets现可按forecast/actual触发owner-rights stored procedure等custom action，必须审阅权限、资源覆盖、失败/重试幂等与触发证据。不能沿用“budgets只发邮件”的旧概括，也不能因为custom action能暂停部分资源就宣称所有Cortex/storage/外部费用封顶。[B5][B6]

### Q5: BigQuery/AWS怎样避免把单位和预算主体看错？

BQ daily custom quota只适用on-demand query且近似，per-user值统一作用于project内用户/SA，不是为某一tenant任意单设；Pacific日界也不是BJT日界。AWS Bedrock blocking要求Organizations management account配置account-level、仅Bedrock/all-model等scope和SCP，不适用于user/group预算，management account自身不受SCP阻断且在途不停止。Athena per-query scan超限取消仍可能收费，workgroup聚合阈值不自动取消query。[B7][B8][B9][B10]

### Q6: 已结算只有8800USD，为何下一次500USD仍应hold？

封存合成例子：tenant额度10000，已结算8800，在途预留900，下一请求估算500，潜在总量10200，剩余可承诺仅300，故不应仅看settled<budget而放行。这是预算算术而非分布式执行证明；真实实现需原子预留、稳定request ID、限时状态核查与最坏成本约束。Client timeout或cancel accepted不等于云工作终止，不得过早退回在途预留；未知/未定价转review，不补0。

### Q7: 完整TCO和PoC该怎样评审？

同tenant/workspace/region、SQL/model fan-out、并发、价格版本、cache/重试、在途和invoice延迟，测guardrail scope、UTC/Pacific/rolling周期、quota失败、权限/路由变化、action失败与取消回执。A分散人工控费与B统一准入协调在750千次检查/月相交仅为合成治理预算，不是可避免损失/实际节省。原生meter、运行资源、存储、model供应商与治理自身费用分别对账。

## 🧭 架构、决策树与时序

请求准入、native资源guardrails与费用结算是独立控制面；应用跨SQL/检索/model的在途责任不因延迟的预算告警或取消请求自动消失。

```mermaid
flowchart TD
 A[SaaS数据/AI预算合同] --> B[周期/币种/tenant/费用scope]
 B --> C[Settled+reserved+next上界准入]
 C --> D{Native控制?}
 D -->|Fabric| F[Preview category CUh/工作区CU ceiling]
 D -->|Databricks| U[Gateway近似block/external Beta]
 D -->|Snowflake| S[Warehouse monitor/budget actions]
 D -->|BQ| G[Approx daily on-demand quotas]
 D -->|AWS| W[Bedrock account/SCP与Athena scan]
 F --> V[在途/延迟/未覆盖meter/失败回执]
 U --> V
 S --> V
 G --> V
 W --> V
 V --> R[实际usage/invoice与owner评审]
```

```mermaid
flowchart LR
 Q[Tenant approved question] --> I[Trusted tenant/purpose mapping]
 I --> A[Atomic admission/reservation contract]
 P[Price/scope/period versions] --> A
 L[Settled/reserved/unknown ledger] --> A
 A --> N[Native query/model guardrails]
 N --> E[Approved SQL/retrieval/model execution]
 E --> T[Operation IDs/terminal or uncertain]
 T --> L
 M[Native usage/vendor invoices] --> R[Scoped reconciliation]
 R --> L
 R --> O[FinOps/owner exceptions]
 C[Cancellation/new-work rejection scope] --> T
```

```mermaid
sequenceDiagram
 participant U as Tenant request
 participant A as Admission
 participant N as Native controls
 participant E as Execution
 participant R as Reconciliation
 U->>A: Scope/period/estimated cost
 A->>A: Settled+inflight+next check/reserve
 A->>N: Approved request with stable ID
 N->>E: Admit/queue/reject under native scope
 E-->>R: Actual usage and terminal/uncertain receipt
 R->>A: Settle or retain in-flight liability
 Note over A,R: Timeout/alert isn't confirmed cancellation or final invoice
```

![企业问数：tenant准入、原生guardrail与最终费用分离](enterprise-data-ai-20261221/enterprise-data-ai-budget-admission/architecture.zh-CN.svg)

**告警、拒绝新请求、取消已运行工作与最终美元账单是不同语义；在途与未计价成本不能静默归零。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | Native阻断范围 | 工程/FinOps责任 | 剩余费用/待验项 |
| --- | --- | --- | --- | --- |
| Fabric/Azure [B1–B3] | 共享BI/data容量 | Budget通知；OD Preview category新工拒绝/CU排队 | CUh/CU/rolling窗口/tenant映射/覆盖项 | 在途/存储/其他category/账单rate |
| Databricks [B4] | Gateway内AI问数 | 近似block；external估算Beta；route排除 | Service tags/actor/tenant/实际invoice | 在途/provisioned/独立endpoint/估计误差 |
| Snowflake [B5][B6] | Warehouse+Cortex | Warehouse monitor与budget custom actions分开 | Action权限/幂等/trigger/各meter范围 | Serverless/AI/storage/外部费用 |
| BigQuery [B7] | 按需SQL团队 | 近似daily项目/统一per-user quota | 计量单位/Pacific周期/SA/其他服务 | Slots/storage/AI/不同价格操作 |
| AWS [B8–B10] | AWS lakehouse/Bedrock | Org/account Bedrock block；Athena scan取消 | SCP目标/account类型/在途/query回执 | 管理account/既有jobs/S3/已扫描费 |

不把预算产品名当统一硬cap；以实际操作、主体、meter、周期和在途行为匹配客户合同。

## 🧪 业务规模、TCO 拐点与七卡报告

A/B为合成控费治理协调预算，volume千次准入检查/月；单tenant的10000/8800/900/500例子是独立的usage额度反例，不与治理预算相加。没有真实账单、限额或节省测量。

`A = 3000 + volume × 16; B = 12000 + volume × 4`

| 千次准入检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 4,600 | 12,400 |
| 750 | 15,000 | 15,000 |
| 2,500 | 43,000 | 22,000 |

合成控费协调交点: **750** thousand admission checks/month. 750千次只表示治理协调预算交点，不是账单硬cap、过量损失下降或平台性能优势。

同tenant/price/scope/周期与并发，核验预留一致性、native coverage、在途、quota/action失败、取消终态、unknown成本与最终invoice差异。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义合同币种/周期/tenant与完整费用scope
- [ ] 区分通知/拒新/排队/取消/最终计费
- [ ] Settled+在途预留+下一请求上界共同准入
- [ ] Unknown报价/usage不得补0或自动放行
- [ ] Native service tags/账号/角色不等于tenant标签
- [ ] Preview/Beta与不受控meter/route逐项列明
- [ ] Timeout/cancel request不立即释放在途责任
- [ ] 限额变更/restore由owner批准，保留真实回执

### 每日能力突破雷达（已核验与未核验分开）

近期核验：Fabric12-02原文有Preview category spend limits但明确不是硬cap；Unity Gateway12-17文档含external-model预算Beta与近似阻断；当前Snowflake custom actions与AWS Bedrock account-level blocking也已文档化。不能沿用“预算都只发通知”或“都能硬封顶”的旧概括；未声称本日launch或真实账户已配置。[B2][B4][B6][B9]

### Sources / 来源

- **[B1] [Azure Cost Management budgets](https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets)** — Billing-budget notifications don't stop resources/consumption; cost arrival/evaluation differs from synchronous request admission.; accessed 2026-12-22.
- **[B2] [Fabric on-demand billing framework](https://learn.microsoft.com/en-us/fabric/enterprise/on-demand-billing)** — Preview category CU-hour rolling24h limits/every5min evaluation reject new work, not hard billing caps; in-flight/storage/unsupported-operation caveats.; accessed 2026-12-22.
- **[B3] [Fabric warehouse on-demand controls](https://learn.microsoft.com/en-us/fabric/data-warehouse/on-demand-billing)** — Preview category consumption limit versus workspace concurrent-CU ceiling; queuing/new-operation rejection differ; approaching-limit alerts unavailable in current preview.; accessed 2026-12-22.
- **[B4] [Unity Gateway budgets](https://learn.microsoft.com/en-us/azure/databricks/ai-gateway/budgets)** — Current scope includes optional external-model estimates Beta; approximate blocking, in-flight work, excluded routes/meters and actual invoice reconciliation.; accessed 2026-12-22.
- **[B5] [Snowflake resource monitors](https://docs.snowflake.com/en/user-guide/resource-monitors)** — Warehouse-only monitors versus serverless/AI budgets; standard warehouse suspend and immediate cancellation differ.; accessed 2026-12-22.
- **[B6] [Snowflake budget custom actions](https://docs.snowflake.com/en/user-guide/budgets/custom-actions)** — Current budgets can trigger owner-rights stored procedures on projected/actual thresholds; privileges, retries and action scope require validation.; accessed 2026-12-22.
- **[B7] [BigQuery custom query quotas](https://docs.cloud.google.com/bigquery/docs/custom-quotas)** — Approximate daily on-demand quotas, project versus uniformly applied per-user scope, Pacific reset and billing-unit normalization aren't monthly final-dollar caps.; accessed 2026-12-22.
- **[B8] [AWS budget actions](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-controls.html)** — IAM/SCP/selected-resource actions plus newer Bedrock block capability; not only billing emails or EC2/RDS.; accessed 2026-12-22.
- **[B9] [Bedrock AI-budget blocking](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-action-block-bedrock.html)** — Organization management/account-level/all-model scope and SCP prerequisites; user/group budgets don't block; management account/in-flight work caveats.; accessed 2026-12-22.
- **[B10] [Athena query/workgroup controls](https://docs.aws.amazon.com/athena/latest/ug/workgroups-setting-control-limits-cloudwatch.html)** — Per-query scan limit cancels, aggregate workgroup thresholds notify; canceled work/partial outputs still have cost/lifecycle implications.; accessed 2026-12-22.

> 企业FinOps架构与公开能力核验，预算例子合成；未创建告警邮件、webhook、预算/调度、SCP或实际暂停/取消云工作。无硬费用担保。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
