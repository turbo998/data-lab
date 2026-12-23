# Financial number presentation / 财报数值展示合同

[中文 FAQ](../finance-number-presentation-selection-faq.md) ·
[English FAQ](../finance-number-presentation-selection-faq.en.md) ·
[中文工作台](finance-number-presentation/workbench.zh-CN.html) ·
[English workbench](finance-number-presentation/workbench.en.html)

## Reproduce / 本地复现

```powershell
node docs\enterprise-data-ai-20261223\render-finance.cjs
node --test docs\enterprise-data-ai-20261223\financial-number.test.cjs docs\enterprise-data-ai-20261223\onboarding-funnel.test.cjs docs\enterprise-data-ai-20261223\active-union.test.cjs docs\enterprise-data-ai-20261223\business-calendar.test.cjs docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261220\render.test.cjs
```

The local contract is deliberately narrower than native parsers: declared
en-US/de-DE, leading minus, at most30 integer/six fractional digits, reviewed
three-digit grouping, units/thousands/millions and declared USD/EUR.
Unsupported syntax or absent metadata remains review-required, not guessed.

Integer coefficients preserve exact decimal values and apply declared scale
without binary floating-point or currency conversion. The normalized string
does not preserve display formatting; retain raw source text separately.
It can still exceed a chosen native target's precision/scale. No target fit,
currency truth, period/GAAP context, actual report or posting is certified.

中文：本地是有界窄语法示例，不复刻所有地区格式或native parser。原值、格式、
币种与倍率缺失时显式待核；不补0。整数系数保留精确数值但不保留展示样式，原文须
另存；规范化字符串仍可能不适合某目标类型，必须独立验目标精度/scale、财务上下文
与批准范围。不进行换汇、过账或投资判断。

`finance-evidence.json` seals synthetic cases separately from the standard
budget report. All context/target-fit/posting flags remain false.
Diagrams retain [official icon terms](catalog-icon-notice.md).
