# SaaS active-user aggregation / SaaS 活跃用户聚合

[中文 FAQ](../saas-active-users-merge-contract-selection-faq.md) ·
[English FAQ](../saas-active-users-merge-contract-selection-faq.en.md) ·
[中文工作台](saas-active-users-merge-contract/workbench.zh-CN.html) ·
[English workbench](saas-active-users-merge-contract/workbench.en.html)

## Reproduce / 本地复现

```powershell
node docs\enterprise-data-ai-20261223\render-active.cjs
node --test docs\enterprise-data-ai-20261223\active-union.test.cjs docs\enterprise-data-ai-20261223\business-calendar.test.cjs docs\enterprise-data-ai-20261223\catalog-review.test.cjs docs\enterprise-data-ai-20261220\render.test.cjs
```

Only hand-authored non-personal IDs and JavaScript `Set` are used. No HLL,
hashing/sketch algorithm, model or cloud query is implemented or executed.
`activity-evidence.json` records these local examples separately from the standard
synthetic budget report.

The module validates the declared tenant, identity version, metric version and
partition IDs before showing any synthetic aggregate. Duplicate member rows are
idempotent within a partition; duplicate partition identities or mismatched
contracts require review. String identity is case-sensitive. Null IDs are counted
as unknown rows, not silently mapped to a user or asserted to be no activity.
An explicitly empty supplied partition differs from no supplied partitions.

`scalarBounds` returns elementary possible union-size bounds from declared scalar
counts, not statistical confidence intervals. It cannot infer overlap. Large-count
tests use decimal strings and do not allocate corresponding user populations.
No result certifies source completeness or authorizes billing.

中文：只用合成非个人ID和精确集合，不实现或运行sketch/哈希算法。
模块先核声明的租户、身份/指标版本和分区ID；分区内重复身份幂等，重复分区或合同
不匹配挂起。身份大小写保留；NULL单列为未知，已知空分区与缺失分区分开。
标量范围只是可能并集大小的算术边界，不是置信区间，也不能恢复交集。
大整数示例不生成真实用户；所有结果不认证源完整性、不授权计费。

Diagrams reuse the unchanged official Fabric icon in
[the icon notice](catalog-icon-notice.md); other products are named architecture
blocks, not fabricated vendor icons. Native estimation errors, throughput and
latency remain unmeasured.
