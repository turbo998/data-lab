# Retail catalog candidate study / 零售目录候选研究

[中文 FAQ](../retail-catalog-taxonomy-review-selection-faq.md) ·
[English FAQ](../retail-catalog-taxonomy-review-selection-faq.en.md) ·
[中文工作台](retail-catalog-taxonomy-review/workbench.zh-CN.html) ·
[English workbench](retail-catalog-taxonomy-review/workbench.en.html) ·
[图标条款 / Icon terms](catalog-icon-notice.md)

## Reproduce / 本地复现

From the repository root with Node.js supporting `node:test` / 在仓库根目录执行：

```powershell
node docs\enterprise-data-ai-20261223\render-catalog.cjs
node --test docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261220\render.test.cjs
```

The dated renderer reuses the established 2026-12-20 renderer without changing it.
It adds a local editable candidate worksheet, a separately sealed
`catalog-evidence.json`, and mobile card reflow. `report.json` retains the existing
architecture-selection report contract. Inline JavaScript is newline-normalized
before its CSP hash is calculated. The scoped `.gitattributes` preserves LF bytes.

本专题复用现有渲染器，不改动公共基线；增加可编辑候选检查、独立封存的
`catalog-evidence.json` 和移动端七卡重排。预算仍保存在标准 `report.json`，
不混入模型测试指标。内联脚本先规范换行再计算 CSP 哈希，避免 Windows
工作副本换行导致浏览器拒绝执行。

## Evidence and limits / 证据与局限

- Supplier descriptions and candidate records are hand-authored synthetic fixtures,
  not outputs of an extraction model.
- The module checks exact fields, declared source/schema/taxonomy versions, literal
  evidence and a narrow reviewed unit map. Quote occurrence does not establish
  source truth, category semantics or current packaging.
- Missing values stay null; no output grants publication authority. PIM integration,
  reviewer authentication and optimistic concurrency are architecture requirements,
  not implemented production controls.
- Budget tables are synthetic planning assumptions, not cloud prices or vendor
  performance. Cloud latency and token measurements remain null.

中文：供应商原文与候选均为手写合成示例；本地通过只代表有限字面/版本检查，
不证明模型正确、商品事实或审批权限。PIM、审核身份和并发控制未接入生产。
合成预算不冒充厂商报价；未测时延与 token 保持未知。所有公开页面仅使用
公开来源，不含内部课件或客户数据。
