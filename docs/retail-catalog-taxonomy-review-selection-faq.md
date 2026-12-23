# 零售商品目录属性抽取选型 FAQ：750 mL 不是 1500 mL，结构合规也不等于允许上架

> [English](retail-catalog-taxonomy-review-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/retail-catalog-taxonomy-review/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/retail-catalog-taxonomy-review/cards.zh-CN.html)
> 公开官方来源 + 手写合成商品/候选记录 + 合成预算。没有调用抽取模型、云端API或PIM，不提供模型准确率、性能排名或上架批准。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **选A：在现有湖仓按批次处理**，适合供应商文件已入仓、商品运营有审阅队列的团队；保留原始描述，再用Fabric、Databricks、Snowflake或BigQuery的抽取能力生成候选，而不是直接覆盖商品主数据。[S1–S4]
- **选B：独立受治理抽取服务**，适合多个渠道共享合同、要求独立版本/回放和队列治理的团队；可接Bedrock等模型API，但要自管编排、证据适配、重试、成本和PIM提交边界。[S5]
- **先锁定单品粒度**：单瓶750 mL、2瓶套装，单品净含量仍是750 mL。套装总量是另一个派生字段；不能让模型把两个字段混写。
- **三版合同分开**：源文件版本、输出schema版本、商品taxonomy版本分别记录；类目枚举变更不是改一个prompt就可以无审核上线。
- **结构验证与证据核对之后仍人工复核**：引用确实出现在原文，不证明它描述的是当前商品、当前包装或正确字段。模型自报confidence也不能直接当上架许可。
- **本地示例**：0.75 L与750 mL都规范化为750 mL；缺失净含量保留null。源码始终返回publication_authorized=false，不存在自动发布路径。

## 🎯 客户与架构师 Q&A

### Q1: 客户已经有PIM和供应商Excel，为什么还要增加候选层？

PIM是获准商品事实的记录系统，不应成为模型试错区。供应商文本、图片和表格先进入铜层原件；银层保存抽取候选、原文片段、源版本、模型/提示词/配置版本、错误状态；商品运营审核通过后，金层才发布批准版本给搜索、导购和BI。抽取失败、字段缺失、类目待映射必须可见，不能通过空字符串、0或默认类目伪装成完整商品。

### Q2: Fabric、Databricks、Snowflake的extract能否用同一种JSON直接替换？

不能。Fabric pandas ai.extract返回DataFrame，可用ExtractLabel指定类型、properties与max_items；当前文档说明无匹配返回null，raw_col可保留原始响应信息。[S1] Databricks v2.1的每个标量字段是包含value的Field对象，引用和confidence为可选信息，外层还有error_message/metadata；不能把整个Field当商品值。[S2] Snowflake AI_EXTRACT返回response/error，可请求citations/scoring，但当前JSON schema标量仅支持string，业务数值仍需显式解析和单位核对。[S3] 三者都必须经过产品入口专用适配器，再进入自有候选合同。

### Q3: BigQuery和AWS Lakehouse如何接入，而不是硬拼一个五云评分榜？

BigQuery AI.GENERATE_TABLE可按output_schema产生类型化列，需逐行检查status并保留缺失NULL；集成后已恢复直取并核全文的输出/地域/错误节，确认query job成功仍可能有逐行RESOURCE_EXHAUSTED。[S4] 这不是客户实际区域/模型/配额验收；S7教程仍仅索引核对。AWS Lakehouse承担S3/表目录和分析组织，本身不是抽取模型；可由应用编排Bedrock结构化输出，把候选写回受治理表/队列。核所选模型/API的schema、停止原因和完整响应；Anthropic structured output与citations还不兼容。[S5] 不授予PIM写权限，也不编造模型优胜。

### Q4: 多语言、单位和单品/套装怎样处理才不会把商品规格改错？

保留原语言与原文值。规范单位采用受审映射，例如本示例只认mL、ml、毫升、L、升；oz/ML/g不猜测。750 mL和0.75 L可精确转换，但2瓶不是容量乘数，除非明确计算另一个套装总量字段。包装旧版与新版同时出现、净含量与毛重混用或翻译有歧义时交人工。示例只验证字面片段和声明版本，即使750 mL来自“旧包装”，仍只能进入人工审阅，不能自证语义正确。

### Q5: taxonomy与输出schema谁负责？为什么不直接让模型猜最近的类目？

商品治理团队拥有带稳定ID和生效版本的taxonomy；应用团队拥有输出schema及迁移兼容合同；供应商拥有来源修订。新类目、合并/拆分类目和必填字段改变要有映射表、待处理清单、回放计划和回滚版本。旧taxonomy候选必须显式挂起，不能因为显示名称相似就静默改写。证据队列保留未映射值，审核决定可追溯；ontology/语义模型可以消费批准类目，不替代商品维护审批。

### Q6: schema通过、引用命中、confidence很高，为什么还是不能自动上架？

schema证明格式，字面引用证明某段文本存在，confidence表示模型自身的确定程度；这些都不是供应商事实真实性、商品变体匹配或审核权限。Snowflake表/列表score也不等于每个单元格的已校准正确概率。[S3] 应用要独立检查SKU/源版本、受审单位、品类规则、冲突证据和当前审核人权限。本文离线模块不调用模型、不验证供应商身份/全文语义，所有输出都保留publication_authorized=false。

### Q7: 怎样评估TCO、质量与交付周期，而不是看一次演示？

以同一批脱敏且获准使用的SKU为分母，覆盖中英/混合语种、缺字段、冲突包装、变体、长文、错误类型和新taxonomy；人工标注每字段的正确值与证据。分别测字段正确率、缺失召回、人工复核耗时、失败重试与端到端P95，不能拿schema成功率替代抽取正确率。本轮未做这些模型实验。成本需纳入模型/页数或token、湖仓计算、网络、存储、适配器、人工复核、回放与值班；先用合成预算找敏感项，再取同地区同模型的正式报价。

## 🧭 架构、决策树与时序

供应商原件进入铜层；银层候选保存源/schema/taxonomy版本及逐字段证据；人工复核后由独立PIM提交服务发布金层批准快照，供导购/BI消费。

```mermaid
flowchart TD
 A[供应商商品描述与规格] --> B{已在现有湖仓且可按批处理?}
 B -->|是| C[原生抽取函数加专用适配器]
 B -->|否或跨渠道复用| D[独立队列与抽取服务]
 C --> E[源/schema/taxonomy版本及单位证据检查]
 D --> E
 E --> F{缺失/冲突/新类目?}
 F -->|是| G[修正或映射队列]
 F -->|否| H[商品运营人工复核]
 G --> H
 H --> I[独立批准服务提交PIM; 下游消费批准快照]
```

```mermaid
flowchart LR
 S[Supplier source; immutable revision] --> B[Bronze originals]
 B --> A[Fabric / Databricks / Snowflake / BigQuery extractor]
 B --> W[S3 catalog + Bedrock application path]
 A --> V[Silver: native-envelope adapter and typed candidate]
 W --> V
 C[Control plane: taxonomy/schema/prompt/model versions] -.-> V
 V --> R[Evidence unit conflict checks and review queue]
 R --> H[Authorized merchandise reviewer]
 H --> P[Separate PIM commit service]
 P --> G[Gold approved product snapshot]
 G --> D[Search; shopping assistant; BI]
 P --> L[Decision audit and downstream refresh]
```

```mermaid
sequenceDiagram
 participant S as Supplier feed
 participant B as Candidate backend
 participant X as Selected extractor
 participant H as Merchandise reviewer
 participant P as PIM write service
 S->>B: Source revision and SKU
 B->>X: Versioned schema and approved source text
 X-->>B: Native response or explicit error
 B->>B: Adapt envelope; preserve null; check units and evidence
 B-->>H: Candidate, source context and hold reasons
 H->>P: Separate reviewed change request
 P->>P: Recheck permission, source revision and optimistic concurrency
 P-->>B: Approved product revision or explicit conflict
 Note over B,P: Offline worksheet has no PIM endpoint or approval authority
```

![零售目录：抽取候选与批准商品事实分离](enterprise-data-ai-20261223/retail-catalog-taxonomy-review/architecture.zh-CN.svg)

**候选JSON合法、引用片段存在或模型confidence高，都不等于商品事实正确；本地检查永远不授权上架或改写PIM。**

## 📊 平台与架构选型矩阵

| 平台与集成路径 | 适用客户 | schema/证据边界 | 运维与生态 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Microsoft Fabric [S1] | 原件/商品表已入OneLake的BI与数据工程团队 | ExtractLabel类型与raw_col；仍需候选合同 | 复用湖仓编排；PIM审批独立 | 同区域模型/计算/人工；批次完成与复核队列P95 |
| Databricks [S2][S6] | 已有Delta流水线与ML/数据工程协作 | v2.1 Field.value/引用/错误包络分别适配 | 固定函数版本；追踪配置与回放 | SQL/Serving/重试/运营；不是Genie问数基准 |
| Snowflake [S3] | 商品/供应商数据已在Snowflake，SQL团队主导 | 当前schema标量为string；显式数值解析 | response/error与可选scoring/citations分开 | 抽取/warehouse/人工；列表score不是逐字段质量 |
| Google BigQuery [S4][S7] | BigQuery表与Gemini集成的分析团队 | output_schema与逐行status；缺失保留NULL | 保留输入标识；候选到PIM应用自建 | 模型/查询/连接/人工；函数全文已核，教程仅索引 |
| AWS Lakehouse + Bedrock [S5] | 已有S3/表目录与应用编排团队 | 所选模型/API的schema子集和停止原因 | 队列、适配、审计和审批服务由架构组合 | 模型/编排/存储/网络/人工；不是一个总价SKU |

这是工程职责与数据位置选型，不是五平台模型质量排名。原件/候选可保留开放格式；函数签名、引用坐标、模型ID、类目映射和PIM审批合同仍有迁移成本。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A现有湖仓批处理，B独立共享抽取服务。N为每月变更SKU数。A固定800、处理0.08/SKU；B固定4000、处理0.03/SKU。两者都另计相同人工假设：20%候选×2分钟×30美元/小时=0.20/SKU；故总变动费为0.28/0.23。全部是教学预算，不是厂商报价、质量差异或预期节省。

`A = 800 + volume × 0.28; B = 4000 + volume × 0.23`

| 每月变更SKU数 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5,000 | 2,200 | 5,150 |
| 64,000 | 18,720 | 18,720 |
| 200,000 | 56,800 | 50,000 |

合成稳态预算交点: **64,000** changed SKUs/month. 64000 SKU/月只由上述预算相等得到；不代表产品限额、吞吐拐点或应自动迁移。迁移/双跑、税、汇率、增长与失败率差异另计。

retail-catalog-taxonomy-review.fixtures.json是手写商品和候选，不是模型输出；catalog-review.cjs只查固定字段、声明版本、字面证据和有限单位映射。旧包装片段也可能通过字面检查，必须人工阅读语境。无云时延、token或抽取准确率。


## 🛠️ 售前与生产落地 Checklist

- [ ] 确认原件对外/模型处理授权并按版本保留
- [ ] 锁定SKU变体和单品/套装字段粒度
- [ ] 源/schema/taxonomy版本分别持久化
- [ ] 逐字段保留原文与错误/null，不默认填0
- [ ] 按产品入口适配Field/response/status包络
- [ ] 受审单位表与歧义/新类目挂起
- [ ] 人工审核与PIM写服务分离并校验并发版本
- [ ] 按批准快照更新搜索/导购/BI并可回滚
- [ ] 用标注集测字段质量与人工耗时，不能只测JSON格式

### 每日能力突破雷达（已核验与未核验分开）

当班核验的近期能力：Databricks ai_extract文档（12月2日更新）明确v2.1 Field封装、可选引用/置信分和NULL输入注意点；BigQuery结构化抽取教程（12月10日更新）使用类型化output_schema。[S2][S7] Fabric ExtractLabel与Snowflake现行合同也已核对；后者citations需启用且获准cross-region inference，Bedrock的Anthropic structured output与citations不兼容，不能把同一“带引用JSON”合同跨平台套用。[S1][S3][S5] 未找到可独立确认的12月23日当天新发布，不把访问/更新日期包装成当天突破。

### Sources / 来源

- **[S1] [Fabric pandas ai.extract and ExtractLabel](https://learn.microsoft.com/en-us/fabric/data-science/ai-functions/pandas/extract)** — Official page fetched. ExtractLabel exposes type, properties, max_items and raw_col; missing matches return null. Check the exact pandas/PySpark path and selected runtime.; accessed 2026-12-24.
- **[S2] [Databricks ai_extract](https://docs.databricks.com/aws/en/sql/language-manual/functions/ai_extract)** — Official page fetched; updated Dec 2, 2026. Version 2.1 returns leaf Field objects, optional citation IDs/confidence, and a response/error_message envelope; null input has VARIANT-null caveats.; accessed 2026-12-24.
- **[S3] [Snowflake AI_EXTRACT](https://docs.snowflake.com/en/sql-reference/functions/ai_extract)** — Official page independently rechecked at integration. Current schema scalar is string; response/error and optional citations/scoring differ. Citations require enabled, approved cross-region inference. Table/list scores are not field truth.; accessed 2026-12-24.
- **[S4] [BigQuery AI.GENERATE_TABLE](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/bigqueryml-syntax-generate-table)** — Full official syntax/output/location/error sections independently fetched at canonical integration follow-up. output_schema provides typed columns; missing values can be NULL, and successful jobs can include row errors. No cloud execution, deployed-model or accuracy claim.; accessed 2026-12-24.
- **[S5] [Amazon Bedrock structured outputs](https://docs.aws.amazon.com/bedrock/latest/userguide/structured-output.html)** — Official page independently rechecked at integration. Supported schema/model/API must be checked; truncation can yield incomplete JSON. Anthropic citations are incompatible with this structured-output mode. Shape is not semantic truth or PIM approval.; accessed 2026-12-24.
- **[S6] [Databricks structured outputs](https://docs.databricks.com/aws/en/machine-learning/model-serving/structured-outputs)** — Official page fetched. Supported schema/model/API combinations differ; generic response_format, extraction v2.1 Field envelopes, and product approval are distinct contracts.; accessed 2026-12-24.
- **[S7] [BigQuery structured extraction tutorial](https://docs.cloud.google.com/bigquery/docs/generate-table)** — Official search excerpts verified; updated Dec 10, 2026. Uses AI.GENERATE_TABLE for typed attributes from text. Update date is not a same-day release announcement.; accessed 2026-12-24.

> 商品目录候选治理参考设计；AI辅助整理，需商品治理/应用/平台负责人审核。无客户数据、内部课件、真实模型调用或生产批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
