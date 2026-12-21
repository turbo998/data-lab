# 零售同店经营问数选型 FAQ：先固定门店名单和可比期间，再让Data Agent解释增长

> [English](retail-comparable-store-cohort-analytics-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/retail-comparable-store-cohort-analytics/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/retail-comparable-store-cohort-analytics/cards.zh-CN.html)
> 合成零售经营与可比门店架构；未访问销售、会员或门店数据，未运行DAX/SQL、模型、回放、云资源或真实经营业绩测量。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **总销售与同店销售不是同一指标**：新店扩张可能推高总额，同时既有可比门店下滑。不能把不同门店集合的本期/上期直接相除，再叫同店增长。
- **先建可追溯Cohort Gold**：业务owner审核门店资格、开闭/改装/迁址、营业日/节假日映射、退款/币种、水位与修订；在两个期间使用同一获准集合，保留cohort/calendar版本。
- **Fabric / Databricks**：用已审模型指标或metric views承载口径，问题示例/模板辅助选取，不让prompt自行发明门店资格；native语法、runtime/Preview与权限独立核验。[C1][C2][C3]
- **Snowflake / GCP**：Semantic views的维度/指标与Google structured context/参数化query是不同层；匹配问句后仍要核对period/cohort参数和实际结果粒度。[C4][C5]
- **AWS**：本轮Redshift query editor是作者SQL辅助；curated query不能替代经营应用、共享指标服务和执行权限。不要把一个editor能力套成所有AWS agent承诺。[C6]
- **不伪造业绩或平台赢家**：合成A各团队重建口径与B共享cohort治理在500千次同scope问数/月相交，仅治理预算；未测查询时延、问数准确率或销售提升。

## 🎯 客户与架构师 Q&A

### Q1: 为什么总销售变好，门店运营负责人却说经营变差？

总额可能包含新店、收购或新增渠道；同店应使用业务owner批准的可比门店与一致期间规则。关店、改装、迁址、营业天数、节假日错位、线上归属和退款重述都会改变解释。先回答问的是总额、同店、每营业日还是另一指标；问题含糊应确认，而不是选一个顺眼结果。此处不给任何真实销售增长数字。

### Q2: Cohort Gold究竟保存什么，能否只在prompt写规则？

保存业务批准的cohort_version、store_id、资格原因/有效期、两个比较期间映射、calendar_version、币种/退款政策和data_watermark。关联到经过控制数校验的销售Gold，保留未知/缺失与明确零值区别。Prompt用于选择/解释已审核口径，不承担唯一业务规则存储，更不能当门店行级权限。相同门店集合与calendar修订应可追溯、可回退。

### Q3: Fabric与Databricks怎样落地，怎样不误导客户？

Fabric优先复用审核后的semantic-model措施与明确source instructions，静态DAX/Preview模板匹配按runtime/source边界验证；schema选择不替代security，模型质量也不会因有agent自动改善。Databricks可用治理后的Gold cohort与metric-view joins/fields/measures承载口径，但native表达式、过滤上下文、版本与查询结果要实测。不声称任一产品自动知道客户的同店资格或完成会计口径批准。[C1][C2][C3]

### Q4: Snowflake与Google如何避免相似问句选到错误业务口径？

Snowflake把审核后的事实、cohort维度、期间关系与指标/verified queries放在适用native对象，明确执行权限；Google用结构化table/column context与带类型参数的示例，检查matched_query及实际参数。总销售、同店、可比营业日和退款后净额不能只当可替换同义词；可变期间不应暗中改变资格规则。两条路径均需固定cohort/calendar、当前身份和水位的数值/粒度验收。[C4][C5]

### Q5: AWS与自建路径的责任边界是什么？

本轮AWS文档范围是Redshift query editor v2的SQL authoring assistant，可由admin提供annotations与curated questions/SQL，并有connected database、English与region等限制。它不是面向全部业务用户的经营问数应用。自建应用仍要提供受治理SQL/指标、身份、结果合同、拒答/澄清、审计与生命周期；不把context列选择或prompt规则当数据授权。[C6]

### Q6: 经营报告和问数该怎样一起验收？

固定cohort/calendar版本、两期水位、币种/退款政策、门店权限与输出粒度。覆盖新开/关店/改装、缺失日、已知零值、退款跨期、节假日重排、迟到修正、无可比基数及越权门店。两期不能各自筛选活跃门店后假称固定cohort；基数缺失或零时显式说明不适用/待确认，而非生成无限百分比或补成零增长。对齐报告与native query结果后才评问答呈现。

### Q7: 规模与TCO怎么估，是否需要为每个团队造一套？

先看已有受治理零售模型、团队能力、频率和业务差异。少量稳定问题可保留获批模板；重复跨团队口径可评共享Cohort Gold/指标与应用治理。合成A=10000+30N、B=17500+15N，N为千次同scope问数/月；N500时两者25000USD，交点500。它是完整治理工程假设，不是每query/model/平台报价；真实许可、容量、source与ops另外quote，延迟/准确率无测量不排名。

## 🧭 架构、决策树与时序

Authoritative交易/门店主数据经业务控制形成带版本cohort/calendar与Gold指标；Data Agent选择并解释获准口径，不能自行重定义资格或越过身份范围。

```mermaid
flowchart TD
 A[零售经营问题] --> B{指标与比较范围明确?}
 B -->|否| Q[确认总额/同店/日均与净额]
 B -->|是| C[获准cohort/calendar/两期水位]
 Q --> C
 C --> G{同集合/可比期间/基数完整?}
 G -->|否| U[显式未知/不适用/待确认]
 G -->|是| M[审核native指标/模板]
 M --> V[当前权限/数值/粒度/控制数]
 V --> O[解释经营差异而非代替业务审批]
```

```mermaid
flowchart LR
 T[Orders/refunds] --> S[Controlled sales Gold]
 D[Store master/closures/remodels] --> C[Owner-approved cohort versions]
 K[Business calendar/period mapping] --> C
 S --> M[Reviewed cohort metrics]
 C --> M
 P[Currency/refund/as-of policies] --> M
 M --> N[Native semantic/query service]
 I[Effective identity/store rights] --> N
 Q[Scoped question] --> A[Agent/source/template routing]
 A --> N
 N --> V[Values/grain/watermark/status checks]
 V --> O[Approved report/answer]
```

```mermaid
sequenceDiagram
 participant O as Retail owner
 participant D as Data product
 participant U as User
 participant A as Data Agent
 participant S as Native service
 O->>D: Approve cohort/calendar/refund revisions
 D->>S: Controlled Gold and reviewed metrics
 U->>A: Scoped business question
 A-->>U: Clarify metric if ambiguous
 A->>S: Approved metric/cohort/period/identity
 S-->>A: Values/grain/versions/watermarks/status
 A-->>U: Approved explanation or explicit unknown
 Note over O,S: A prompt does not approve comparable-store policy
```

![零售同店分析：同一门店集合、可比期间与受治理问数](enterprise-data-ai-20261221/retail-comparable-store-cohort-analytics/architecture.zh-CN.svg)

**销售总额、同店、每营业日与净收入不能仅作同义词；不同门店集合或不完整基数不能被自然语言包装成同店增长。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 口径/权限边界 | 工程运维责任 | TCO/待验项 |
| --- | --- | --- | --- | --- |
| Fabric [C1][C2] | 已有Power BI零售指标 | 模型/DAX/Preview模板不同 | Cohort依赖/measure/权限/匹配 | 容量/模板/共享治理 |
| Databricks [C3] | UC Gold与数据工程团队 | Metric views不自动定义资格 | Gold joins/过滤/版本/结果核验 | Compute/工程/语义维护 |
| Snowflake [C4] | 受治理经营指标 | Native对象/权限模式与query不同 | 关系/指标/verified queries/cohort | Warehouse/model/治理 |
| GCP [C5] | BigQuery CA应用 | Context与匹配query非同店认证 | Typed params/cohort/calendar/rights | Query/API/数据产品/ops |
| AWS [C6] | Redshift SQL作者 | Editor不等经营Agent应用 | 审核SQL/应用/指标/身份/限制 | Query/集成/自建服务 |

对比同一零售业务合同下组件与团队责任，不以相似产品名、YAML或prompt判断经营口径等价。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic A分散团队口径与B共享Cohort Gold/问数治理，N千次同scope获准问题/月；10000/17500固定、30/15单位工程预算。Native价格/性能未知，不当零。

`A = 10000 + volume × 30; B = 17500 + volume × 15`

| 千次同scope零售问数/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,000 | 19,000 |
| 500 | 25,000 | 25,000 |
| 2,000 | 70,000 | 47,500 |

合成共享治理预算交点: **500** thousand approved comparable retail questions/month. 500千次、各25000USD是工程假设交点，不证明同店准确率、原生平台费用或销售提升。

同cohort/calendar/身份/两期水位、币种/退款与grain，核验控制数、零值/缺失/无基数、资格修订和拒答；本轮无native query或销售效果测量。


## 🛠️ 售前与生产落地 Checklist

- [ ] 先确认总额/同店/日均/净额问题
- [ ] Owner批准门店资格与可比期间
- [ ] 两期使用同一cohort并保留版本
- [ ] 迟到修正/退款/币种/水位明确
- [ ] 缺失/零/无基数分开，百分比不硬补
- [ ] 指标/模板/参数与门店权限分别验证
- [ ] 同scope比较报告和native query结果
- [ ] 报价/性能/业务效果未知就明确待测

### 每日能力突破雷达（已核验与未核验分开）

当前原文核验：Fabric模型质量/权限与Preview模板仍有独立边界；Databricks和Snowflake提供原生指标/关系定义；Google支持参数化匹配query；AWS所引是Redshift editor上下文。它们不自动批准零售同店cohort；未声称今日launch或测得经营提升。[C1–C6]

### Sources / 来源

- **[C1] [Fabric semantic model source configuration](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Reviewed measures/model-specific source instructions and preview example-query matching; instructions and schema focus do not replace model quality or permissions.; accessed 2026-12-22.
- **[C2] [Fabric example queries and templates](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-example-queries)** — Static examples and runtime/source-specific templates guide different execution paths; matching needs tested boundaries, not arbitrary substitution of business definitions.; accessed 2026-12-22.
- **[C3] [Databricks metric view YAML](https://docs.databricks.com/aws/en/uc-semantics/metric-views/yaml-reference)** — Native joins, fields, filters and measures can encode reviewed definitions; a schema or metric-view name doesn't independently certify a retail cohort or calendar.; accessed 2026-12-22.
- **[C4] [Snowflake semantic view definitions](https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec)** — Native business dimensions, metrics, relationships, verified queries and rights modes; retail eligibility and period policy remain owner-defined data contracts.; accessed 2026-12-22.
- **[C5] [BigQuery CA authored context](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/data-agent-authored-context-bq)** — Structured context and parameterized example queries; matching can execute an existing query, so inspect its scope/parameters/matched_query rather than assuming business equivalence.; accessed 2026-12-22.
- **[C6] [Redshift query editor generative SQL context](https://docs.aws.amazon.com/redshift/latest/mgmt/query-editor-v2-generative-ai.html)** — Curated query/context authoring assistant with connected-database, language and region scope; not a native guarantee of comparable-store metrics or a generic consumer agent.; accessed 2026-12-22.

> 企业零售cohort/calendar与问数架构；所有预算synthetic，只有本地静态、封存和布局验证，不是模型、云查询或业务经营benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
