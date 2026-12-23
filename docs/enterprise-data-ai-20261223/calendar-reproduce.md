# Retail business calendar / 零售营业日合同

[中文 FAQ](../retail-business-calendar-close-selection-faq.md) ·
[English FAQ](../retail-business-calendar-close-selection-faq.en.md) ·
[中文工作台](retail-business-calendar-close/workbench.zh-CN.html) ·
[English workbench](retail-business-calendar-close/workbench.en.html)

## Reproduce / 本地复现

```powershell
node docs\enterprise-data-ai-20261223\render-calendar.cjs
node --test docs\enterprise-data-ai-20261223\business-calendar.test.cjs docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261220\render.test.cjs
```

The renderer reuses the established architecture-selection report contract.
`calendar-evidence.json` separately seals local interval examples. Source, event
and calendar data are synthetic. UTC inputs require exactly millisecond precision
and a `Z` suffix; offset-free local time and invalid dates are rejected.

The function validates all supplied rows, then selects the requested store/version.
Overlaps or duplicate interval IDs in that selected set block assignment; missing
coverage returns an explicit unmapped state. An event matches `start <= event < end`.
It does not generate timezone rules, infer missing policies, certify source
completeness, aggregate sales or authorize daily close. Its output always includes
`daily_close_authorized=false`.

中文：渲染器复用现有七卡与预算合同，区间示例另存并封存在
`calendar-evidence.json`。输入、区间与预算均为合成。UTC格式必须精确到毫秒并以
`Z` 结尾；不猜测无时区本地时间。先验证所有提供的区间，再选择门店/日历版本，
该集合中重叠或重复ID会显式挂起；没有命中就返回未归属，不默认成当前日期。
命中只代表半开区间归属，不代表源完整、销售聚合或日结批准。

The diagrams reuse the unchanged official Fabric icon documented in
[the icon notice](catalog-icon-notice.md). No substitute vendor icons are drawn.
Cloud latency and native DST interoperability remain unmeasured.

图标来源与使用条款见上述说明；未绘制替代服务图标。未开展云时延、
原生DST转换或跨云一致性测试。
