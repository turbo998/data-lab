# Retail collaboration contracts / 零售合作分析合同

[中文 FAQ](../retail-clean-room-contract-selection-faq.md) ·
[English FAQ](../retail-clean-room-contract-selection-faq.en.md) ·
[中文工作台](retail-clean-room-contract/workbench.zh-CN.html) ·
[English workbench](retail-clean-room-contract/workbench.en.html)

## Reproduce / 本地复现

```powershell
node docs\enterprise-data-ai-20261223\render-collaboration.cjs
node --test docs\enterprise-data-ai-20261223\onboarding-funnel.test.cjs docs\enterprise-data-ai-20261223\active-union.test.cjs docs\enterprise-data-ai-20261223\business-calendar.test.cjs docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261220\render.test.cjs
```

This round reuses the established selection, budget and seven-card renderer.
It adds no privacy checker, native API client or authorization algorithm.
The existing renderer suite checks bilingual six-section FAQs, source-shaped
reports, CSP hashes, card count and file seals. The coupled synthetic examples
in the other rounds remain separate from this document-only contract study.

The H5 selector displays architecture guidance; it does not inspect a tenant,
test an actual clean-room configuration, process identities or approve disclosure.
Budget defaults are synthetic engineering/governance assumptions, not cloud prices.
Native feature behavior and permissions require a separately authorized PoC.

中文：本轮是公开原生合同的架构比较，未增加隐私checker或授权算法。
结构/封存与页面交互检查不能证明真实租户、Clean Room、匿名化或合规通过。
选择器只解释架构；预算是合成工程假设，不是云报价。实际隐私/法律和生产验收
应按合作目的、数据与地区由合适负责人另行完成。

Diagrams retain [official icon terms](catalog-icon-notice.md).
No internal material, real customer data or credentials are included.
