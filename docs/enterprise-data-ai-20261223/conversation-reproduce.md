# Enterprise data follow-ups / 企业多轮问数

[中文 FAQ](../enterprise-data-agent-followup-selection-faq.md) ·
[English FAQ](../enterprise-data-agent-followup-selection-faq.en.md) ·
[中文工作台](enterprise-data-agent-followup/workbench.zh-CN.html) ·
[English workbench](enterprise-data-agent-followup/workbench.en.html)

## Reproduce / 本地复现

```powershell
node docs\enterprise-data-ai-20261223\render-conversation.cjs
node --test docs\enterprise-data-ai-20261223\financial-number.test.cjs docs\enterprise-data-ai-20261223\onboarding-funnel.test.cjs docs\enterprise-data-ai-20261223\active-union.test.cjs docs\enterprise-data-ai-20261223\business-calendar.test.cjs docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261220\render.test.cjs
```

This is a document/guidance-only comparison of specific public entry points.
It does not implement a universal conversation SDK, natural-language scope
parser, authorization service, query executor or result cache.

Existing structural/seal/CSP checks validate these rendered artifacts; coupled
synthetic code tests from other rounds are not conversation or model tests.
The H5 selector presents guidance and synthetic integration budgets only.
Native follow-up behavior requires separately authorized case-level acceptance.

中文：本文只对比已核具体入口，不实现NLP scope解析、通用SDK、授权或SQL执行。
结构/封存和本地页面通过不能证明真实追问的口径继承、权限或结果正确；
其他轮次合成模块的检查也不算本轮对话/模型测试。图标条款保留在
[官方图标说明](catalog-icon-notice.md)；无真实历史、内部材料或凭据。
