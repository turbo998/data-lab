# SaaS onboarding paths / SaaS 产品入门路径

[中文 FAQ](../saas-onboarding-funnel-order-selection-faq.md) ·
[English FAQ](../saas-onboarding-funnel-order-selection-faq.en.md) ·
[中文工作台](saas-onboarding-funnel-order/workbench.zh-CN.html) ·
[English workbench](saas-onboarding-funnel-order/workbench.en.html)

## Reproduce / 本地复现

```powershell
node docs\enterprise-data-ai-20261223\render-funnel.cjs
node --test docs\enterprise-data-ai-20261223\onboarding-funnel.test.cjs docs\enterprise-data-ai-20261223\active-union.test.cjs docs\enterprise-data-ai-20261223\business-calendar.test.cjs docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261220\render.test.cjs
```

The local reference contract is deliberately narrow: one synthetic subject,
first supplied signup, workspace then first_query, intervening events allowed,
and an inclusive total deadline from that first entry. Repeated signup does not
restart the window. It does not implement a general row-pattern language or
replicate any vendor's default behavior.

All UTC inputs have millisecond precision and a `Z` suffix. Tied event times need
unique declared source sequence keys; event-ID spelling is not order evidence.
Duplicate event IDs, mixed subject scope or unknown metric versions are explicit
holds. Key uniqueness is not source authenticity.

No source watermark, complete-population denominator, actual conversion rate,
causal experiment or consent decision is evaluated. An incomplete supplied trace
is not a churn label. Every result retains
`marketing_action_authorized=false` and `source_completeness_verified=false`.

中文：本地只实现一个明确教学合同，不是通用MATCH_RECOGNIZE或厂商默认语义。
同刻事件没有受审来源的唯一顺序键就保留未知，不按event_id猜测；本程序也不验证
来源键真实性。局部前缀不等于流失，命中轨迹不证明完整转化率或因果提升，
且始终不授权营销触达。

`funnel-evidence.json` seals hand-authored trace results separately from the
standard synthetic budget report. Diagrams retain
[official icon terms](catalog-icon-notice.md). No native KQL, SQL, stream service
or model is executed.
