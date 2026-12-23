# 企业 Data+AI 架构选型研究 · 2026-12-23

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [企业Data Agent多轮问数选型 FAQ：能继续聊天，不等于能读取上一条SQL结果或锁定业务口径](../enterprise-data-agent-followup-selection-faq.md) | conversation_id、保存的agent、框架session、历史文本或一个旧结果，都不能单独认证当前权限、业务口径、新鲜度或结果指代。 |
| [跨国零售经营 Agent 选型 FAQ：湖仓在本地，为什么推理、会话和外部消费者仍要分别核驻留边界？](../enterprise-data-ai-residency-inference-routing-selection-faq.md) | 存储本地不等于推理本地；Geo不等于region；处理不落盘不等于下游不留存；地域允许不等于身份或业务用途获准。 |
| [企业多租户AI批处理选型 FAQ：批次能提交，为什么仍需要准入、租户队列和逐行对账？](../enterprise-multitenant-ai-batch-admission-budget-selection-faq.md) | 异步提交不是容量承诺；并发不是租户授权/公平；COMPLETED不是全成功；schema不是事实正确；输出token上限不是完整账单cap。 |
| [企业知识库RAG迁移选型 FAQ：新旧向量维度相同，为什么仍不能只换查询embedding endpoint？](../enterprise-rag-embedding-space-migration-selection-faq.md) | 同维度不等于兼容空间；endpoint切换不重算历史；ready不等于完整/新鲜/授权；旧路径在线不保证可回滚；月费下降不等于迁移已回本。 |
| [企业Data+AI业务写回选型 FAQ：湖仓SQL有ACID，为什么仍不能把分析副本当业务命令入口？](../enterprise-transactional-writeback-authority-selection-faq.md) | ACID、低延迟SELECT、near-real-time、sync成功或sessionId，都不自动授予业务写权限；副本新鲜度与权威命令结果必须分开。 |
| [财报Data+AI输入选型 FAQ：同一个“1,234”可以是1234，也可以是1.234](../finance-number-presentation-selection-faq.md) | 原文命中、native parse成功或候选数值已规范化，都不能单独认证币种、期间/GAAP、目标类型可容纳或财务事实正确，也不授权过账。 |
| [金融投研历史答案选型 FAQ：同一季度的原始披露与重述版，为什么不能只靠Time Travel区分？](../financial-research-reporting-release-history-selection-faq.md) | 报告期≠公开日≠组织发布时刻≠表commit；Time Travel≠长期归档/业务批准；同墙钟时间不证明多分支完整，历史查询不复活旧权限。 |
| [制造运营数据选型 FAQ：累计读数100到105，差5；105到2不应变成负产量或自动补2](../manufacturing-counter-quantity-selection-faq.md) | 前序行、同epoch声明、非负差或刷新成功，都不单独认证物理产量、停机、精确跨班分配或设备控制许可。 |
| [制造业主数据入仓选型 FAQ：DDL写了PRIMARY KEY，为什么仍可能有重复供应商和悬空采购记录？](../manufacturing-master-data-key-enforcement-selection-faq.md) | 声明PK不等于执行唯一；FK不等于引用必填；RELY不校验数据；声明行集通过不保证完整源或未来并发写入。 |
| [制造业多层BOM问数选型 FAQ：同一个零件出现在两条路径，为什么不能DISTINCT后再算需求？](../manufacturing-multilevel-bom-demand-contract-selection-faq.md) | 可达不等于数量；shared component不是全局去重对象；缺recipe不是叶子；部分展开不是完整毛需求；毛需求不授权采购或物理操作。 |
| [零售跨区域营业日选型 FAQ：同一UTC事件可属于不同营业日，不能用入仓日期代替日结口径](../retail-business-calendar-close-selection-faq.md) | 时间戳转换、区间命中或刷新成功，不证明源完整性，也不授权重开/批准营业日快照；本地函数不执行时区转换或生产改动。 |
| [零售商品目录属性抽取选型 FAQ：750 mL 不是 1500 mL，结构合规也不等于允许上架](../retail-catalog-taxonomy-review-selection-faq.md) | 候选JSON合法、引用片段存在或模型confidence高，都不等于商品事实正确；本地检查永远不授权上架或改写PIM。 |
| [零售品牌与渠道联合分析选型 FAQ：只读共享、受控联合计算与自然语言问数是三种合同](../retail-clean-room-contract-selection-faq.md) | 只读、零拷贝、Clean Room名称、prompt配额或一次成功查询，都不单独证明只能披露汇总、已匿名化或已获准营销激活。 |
| [零售订单补数选型 FAQ：重跑任务为什么会重复、漏更正，甚至让已取消订单重新出现？](../retail-order-correction-idempotent-ingestion-selection-faq.md) | 投递一次不是业务唯一；重置进度不是清目标；文件去重不是订单更正；tombstone/冲突/未知不能静默丢弃。 |
| [零售分钟促销看板选型 FAQ：Watermark过了窗口，为什么仍不能宣称所有门店数据已齐？](../retail-stream-window-finality-selection-faq.md) | bin、ingestion clock、watermark、target lag、refresh成功与业务final是不同证据；技术关窗不证明全源到齐或允许重复行动。 |
| [零售TopN问数选型 FAQ：“前三商品”为什么可以合理返回3、4或5行？](../retail-topn-ties-ranking-policy-selection-faq.md) | 3行不证明回答正确；RANK与DENSE_RANK不是等价换名，唯一tie-breaker可能改变并列组；行号不是业务主键或商业批准。 |
| [SaaS活跃用户选型 FAQ：每天都是2个活跃用户，两天去重可能是3，也可能是4](../saas-active-users-merge-contract-selection-faq.md) | 事件exactly-once不代表用户只在一天出现；每日去重数相加不是MAU。状态合并也不证明身份、权限、源完整或计费批准。 |
| [SaaS嵌入式分析选型 FAQ：HTTP200、SQL成功和拿完全部结果，为什么是三道不同门禁？](../saas-embedded-query-result-delivery-selection-faq.md) | HTTP200、SUCCEEDED、一页rows、truncated=false或totalRows，都不单独证明已拿完全部结果或覆盖完整业务；token不替代当前权限。 |
| [SaaS产品入门漏斗选型 FAQ：三个事件都出现，不等于按顺序完成了注册到首次查询](../saas-onboarding-funnel-order-selection-faq.md) | 事件存在不等于按序完成，匹配数不等于用户数，局部轨迹不等于完整转化率；分析结果不批准触达或证明因果提升。 |
| [SaaS租户体验看板选型 FAQ：平均各租户P95，为什么不等于全部请求的P95？](../saas-tenant-latency-percentile-aggregation-selection-faq.md) | P95标量不是可加事实；加count不还原分布；全请求P95不证明每租户达标，近似/版本变化不等于服务性能变化。 |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261223\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
