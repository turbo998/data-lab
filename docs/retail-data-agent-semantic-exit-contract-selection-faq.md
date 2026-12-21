# 零售Data Agent迁移选型 FAQ：表能搬、YAML能读，不代表指标、权限与问答行为可直接搬

> [English](retail-data-agent-semantic-exit-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/retail-data-agent-semantic-exit-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/retail-data-agent-semantic-exit-contract/cards.zh-CN.html)
> 合成零售经营问数迁移与预算场景；无租户访问、SQL/DAX执行、模型调用、配置导入、数据搬迁或生产切换。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先保业务合同**：先写清净收入、退款、营业日/时区、币种、门店粒度、数据水位和可见范围，再决定保留原生语义服务还是重建；开放表格式只覆盖部分数据层退出成本。
- **Fabric内迁也要验**：Prep data for AI导入只复制支持的schema/instructions，不导入verified answers；导入后本agent不再实时读取原配置，重复导入会覆盖已有配置。模板/配置Preview不能与标准runtime的Advanced DAX GA混称。[P1][P2]
- **Databricks / Snowflake**：二者都有可读YAML，但metric-view语法、SQL表达式、关联、聚合与执行权限不同；格式相同不是可互导或指标等价证明。[P3][P4]
- **GCP / AWS**：Google有structured context、持久/inline context和参数化示例；AWS此处是Redshift query editor v2的admin JSON/curated queries。两者不等于一个通用语义层文件或所有agent入口。[P5][P6]
- **五层分别验收**：数据/表合同、业务指标、原生语义对象/示例、身份授权、应用API/交付。保留版本化业务规范和获准合成/脱敏问答样例，不把全部逻辑只藏在prompt中。
- **看退出全成本**：合成500千次/月时新路径每月少8000USD，但180000迁移与三个月旧路径重叠后，24个月仍多78000USD；需33.75个月回本，不是厂商报价。

## 🎯 客户与架构师 Q&A

### Q1: 客户说“以后要能换云”，合同里应该写什么？

以零售经营负责人询问“本月华东门店净收入”为例，固定退款确认时点、退货归属、营业日/时区、币种与汇率版本、门店/商品粒度、迟到修正和当前受众权限。分别列可导出数据、指标定义、native对象、示例/模板、身份映射、应用协议与保留期。要求相同业务合同下结果/拒答/未知状态的验收，不只要求导出Parquet、SQL文本或一个YAML文件。

### Q2: Fabric自己内部的配置导入，为什么也不是无损迁移？

当前原文中，支持的AI schema/instructions可从Prep data for AI复制到agent，verified answers不导入或自动转模板。导入改变本agent采用的配置，后续model端编辑不会自动同步；再次导入会覆盖agent现有配置。应保留原visual的measures/groupings/filters，人工复核重建DAX示例/参数并回归。标准Advanced DAX生成与Preview配置/模板是不同状态，不能用一个GA字样覆盖全部能力。[P1][P2]

### Q3: Databricks与Snowflake都写YAML，为何还要重建与核对？

YAML只是序列化形式。Databricks metric views使用自己的source/joins/fields/measures与MEASURE查询语义；version是grammar版本，不是业务指标revision。Wildcard按create时展开，后续parent新增字段不会仅因文件可读就自动继承。Snowflake新实现推荐schema-level semantic views，旧stage YAML仍兼容；native关系、指标表达式、verified queries、OWNER/CALLER权限和访问修饰要单独审查。不能只重命名字段后宣称DAX、Databricks和Snowflake结果/权限等价。[P3][P4]

### Q4: Google与AWS的上下文示例能直接充当迁移后的指标服务吗？

Google为BigQuery提供结构化table/column context、routines和question/SQL示例，published_context与inline_context生命周期不同；匹配时可执行既有/参数化query，要验证参数类型、匹配边界与实际matched_query。AWS此处比较Redshift query editor v2的SQL authoring assistant，admin上传JSON、annotations/curated queries，不是声称所有AWS agent有同一semantic endpoint。保留英文/region/connected-source等入口限制与独立权限核验，不把生成提示、执行模板和受治理指标对象画等号。[P5][P6]

### Q5: 怎样做不会夸大互通性的迁移PoC？

先由业务owner冻结带版本的输入/预期输出与允许误差，再对每条路径记录effective identity、数据as-of、native object revision、query/参数、result grain和显式失败。覆盖退货/零值/缺失、跨期、不同门店权限、汇总/明细、不支持问题与新旧模板冲突。相同答案文字、编译成功或文件hash相同都不能代替数值/粒度/权限对照。本轮只有架构/成本静态验证，未执行五云query，不能报告迁移正确率。

### Q6: 为什么月费便宜，24个月反而更贵？

明确合成同cohort预算：A=10000+40N，B=12000+20N，N为千次获准问数/月；N=500时A30000、B22000，稳态交点100。另设迁移180000、旧路径重叠3个月，再加90000，过渡合计270000；每月差8000，回本33.75个月。24个月旧路径720000，新路径528000+270000=798000，多78000。此处迁移式从新路径运行起点计时，重叠旧路径另加，避免漏算或重复算；真实授权/compute/query/模型/网络/人力费率均待quote。

### Q7: 怎样降低锁定，又不重复造五套平台？

把业务定义、测试cohort、数据/权限合同和owner决策保存在版本库；原生语义定义、模板、身份与API由小范围provider adapter负责映射，而不是追求最小公分母万能DSL。短期保留现有受治理语义服务可降低重写；确有第二平台业务需求时再做获准并行读、差异清单、回退和旧对象/历史会话退租。数据层开放能降低部分退出摩擦，但语义、授权、操作与应用层仍有真实成本。

## 🧭 架构、决策树与时序

业务定义与验收合同是共同基线；原生语义对象/模板、身份和API分别映射。双跑必须获准，差异未关不能以导入成功签切换。

```mermaid
flowchart TD
 A[零售Data Agent迁移] --> B[冻结业务指标/权限/水位合同]
 B --> C{有第二平台业务必要性?}
 C -->|否| K[保留受治理原生语义服务]
 C -->|是| M[映射数据/指标/对象/身份/API]
 M --> P[获准并行验证数值/粒度/拒答]
 P --> G{差异与成本已获批?}
 G -->|否| R[保留旧路径/修复差异]
 G -->|是| O[受控切换/回退/退租]
 K --> T[定期维护可导出业务与验收资产]
 O --> T
```

```mermaid
flowchart LR
 B[Versioned retail business contract] --> D[Approved Gold/data contract]
 B --> E[Expected results/rights/as-of cases]
 D --> O[Existing native semantic service]
 D --> N[Target native objects/templates]
 I[Effective identity mappings] --> O
 I --> N
 O --> A[Existing application adapter]
 N --> C[Target application adapter]
 A --> V[Matched values/grain/denial checks]
 C --> V
 E --> V
 V --> G[Owner cutover/rollback decision]
 T[Migration/overlap/retirement TCO] --> G
```

```mermaid
sequenceDiagram
 participant B as Business owner
 participant M as Migration team
 participant O as Existing path
 participant N as Target path
 participant G as Review gate
 B->>M: Versioned metrics/rights/as-of/expected outputs
 M->>N: Rebuild reviewed native definitions and examples
 M->>O: Approved matched-cohort questions
 M->>N: Same approved scope and data watermark
 O-->>G: Values/grain/identity/status
 N-->>G: Values/grain/identity/status
 G-->>B: Explicit differences and full horizon cost
 Note over B,G: Import or matching prose does not authorize cutover
```

![零售语义迁移：业务合同与五层退出验收](enterprise-data-ai-20261221/retail-data-agent-semantic-exit-contract/architecture.zh-CN.svg)

**开放表格式、可读YAML、导入成功或prompt复用，都不自动保留业务指标、有效权限、执行行为和应用交付合同。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 迁移/锁定边界 | 工程运维责任 | TCO/待验项 |
| --- | --- | --- | --- | --- |
| Fabric [P1][P2] | 已有Power BI指标与经营问数 | DAX/visual verified answers与agent模板不同 | Import覆盖/active配置/Preview/source scope | 保留语义服务或重建/双跑/许可 |
| Databricks [P3] | UC Gold与metric views | Native YAML/MEASURE/grammar/runtime | Joins/聚合/版本/parent展开/权限 | Compute/定义维护/重写cohort |
| Snowflake [P4] | Native governed semantic views | Schema objects/legacy YAML/rights modes | Expressions/verified queries/RBAC/导入 | Warehouse/model/objects/退出 |
| GCP [P5] | BigQuery CA应用 | Structured/published/inline context与示例 | Params/matching/routines/data rights | API/query/重建/业务对照 |
| AWS [P6] | Redshift SQL作者 | Query-editor context不是通用agent服务 | Admin JSON/curated queries/入口限制 | Editor/query/adapter与重验 |

比较具体原生组件的迁移责任，不把SQL authoring assistant、data agent、模板和语义指标对象当同一产品层。

## 🧪 业务规模、TCO 拐点与七卡报告

A保留旧路径与B重建新语义路径均为synthetic全预算，N千次获准问数/月；N500得到30000/22000，migration另计180000+3个月旧路径90000。无任何native云报价。

`A = 10000 + volume × 40; B = 12000 + volume × 20`

| 千次同scope问数/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 14,000 | 14,000 |
| 500 | 30,000 | 22,000 |
| 2,000 | 90,000 | 52,000 |

合成稳态预算交点: **100** thousand approved matched questions/month. 100千次稳态交点不是迁移回本；指定500千次cohort的含重叠回本是33.75个月。

固定业务/身份/as-of，逐层比较指标数值、单位、粒度、拒答/未知、模板匹配与source配置版本；原生执行未测，不能声明五云互通或准确率。


### Migration horizon / 迁移期限

合成假设：一次性迁移 USD 180,000，旧平台月费 USD 30,000，新平台月费 USD 22,000，旧平台重叠运行 3 个月。

迁移加双跑成本 USD **270,000**；稳定月度节省 USD **8,000**；从新平台开始运行起的简单回本期：**33.75 个月**。24 个月内：旧路径 USD **720,000**，迁移路径 USD **798,000**。无正节省时无正回本期；未包含折现、增长、税费和风险。


## 🛠️ 售前与生产落地 Checklist

- [ ] 冻结净收入/退款/时区/币种/粒度与水位
- [ ] 分别盘点数据/指标/对象/身份/API退出资产
- [ ] 原生grammar版本和业务revision分开
- [ ] 确认Import复制/覆盖与非同步行为
- [ ] 重建verified-answer/模板并测参数匹配
- [ ] 获准双跑覆盖零值/缺失/跨期与权限
- [ ] 计重写/旧路径重叠/回退/退租的全周期
- [ ] 差异未关不切换，未知报价不当零

### 每日能力突破雷达（已核验与未核验分开）

当前原文核验：Fabric模型配置导入不带verified answers且不自动同步，query模板/配置仍Preview；Databricks grammar版本与parent wildcard展开有独立约束；Snowflake推荐native semantic views、旧YAML兼容；Google支持参数化匹配query，AWS比较的是query editor v2上下文。不冒称今天新发布或已完成跨云迁移。[P1–P6]

### Sources / 来源

- **[P1] [Fabric semantic model source configuration and import](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Advanced DAX standard-runtime GA versus configuration/query-template previews. Import copies supported schema/instructions, not verified answers, changes active settings and can overwrite agent configurations; it is not live synchronization.; accessed 2026-12-22.
- **[P2] [Fabric data agent example queries](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-example-queries)** — Static examples, preview templates and data-source/runtime scopes differ. Do not equate Power BI verified-answer visuals with directly executed authored DAX.; accessed 2026-12-22.
- **[P3] [Databricks metric view YAML reference](https://docs.databricks.com/aws/en/uc-semantics/metric-views/yaml-reference)** — Native joins/fields/measures/MEASURE expressions and versioned grammar. Specification version is not business revision; wildcard expansion at creation has runtime/spec requirements and is not automatic later parent-schema synchronization.; accessed 2026-12-22.
- **[P4] [Snowflake semantic view YAML specification](https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec)** — Schema-level views recommended for new implementations; legacy staged YAML remains compatible. Expressions, verified queries, imports, access modifiers and OWNER/CALLER rights remain native semantics, not portable YAML contracts.; accessed 2026-12-22.
- **[P5] [BigQuery Conversational Analytics authored context](https://docs.cloud.google.com/gemini/data-agents/conversational-analytics-api/data-agent-authored-context-bq)** — Structured schemas, examples, routines and system instructions; published_context versus per-request inline_context, semantic matching and parameterized example-query execution. Not a foreign semantic model importer.; accessed 2026-12-22.
- **[P6] [Amazon Q generative SQL in Redshift query editor v2](https://docs.aws.amazon.com/redshift/latest/mgmt/query-editor-v2-generative-ai.html)** — Administrator-provided native JSON context, curated questions/SQL, annotations and connected-database authoring assistant. Not equivalent to every AWS agent API or a cross-platform governed semantic runtime.; accessed 2026-12-22.

> 企业零售语义迁移/退出成本架构；只执行本地生成、成本复算与布局/封存校验，无云query、模型accuracy或互通benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
