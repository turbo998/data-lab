# Manufacturing counter semantics / 制造累计计数器语义

[中文 FAQ](../manufacturing-counter-quantity-selection-faq.md) ·
[English FAQ](../manufacturing-counter-quantity-selection-faq.en.md) ·
[中文工作台](manufacturing-counter-quantity/workbench.zh-CN.html) ·
[English workbench](manufacturing-counter-quantity/workbench.en.html)

## Reproduce / 本地复现

```powershell
node docs\enterprise-data-ai-20261223\render-counter.cjs
node --test docs\enterprise-data-ai-20261223\production-counter.test.cjs docs\enterprise-data-ai-20261223\financial-number.test.cjs docs\enterprise-data-ai-20261223\onboarding-funnel.test.cjs docs\enterprise-data-ai-20261223\active-union.test.cjs docs\enterprise-data-ai-20261223\business-calendar.test.cjs docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261220\render.test.cjs
```

Only hand-authored two-sample metadata is inspected. Count strings remain exact
integers. Matching identity/version, ordered distinct samples, a known baseline,
declared matching epochs and nondecreasing counts permit a **declared** interval
difference. These checks do not authenticate the device or prove no unreported
reset occurred.

Changed/unknown epochs, missing baselines/counts, decreases and invalid ordering
remain explicit states. No reset repair, rate calculation, shift allocation,
diagnosis, actual native query or device action is implemented.
An interval crossing a shift boundary cannot be precisely allocated from two
readings alone. The three truth/allocation/control flags remain false.

中文：模块仅核声明元数据并计算精确整数差，不认证设备/epoch真实性，也不推断
重置或缺失尾段。未知不补0，累计值下降不取ABS、不补当前值；跨班区间不自动分配。
本轮不是生产现场、工业协议、native SQL或控制实验。

`counter-evidence.json` seals local synthetic cases separately from budget
arithmetic. Diagrams retain [official icon terms](catalog-icon-notice.md).
