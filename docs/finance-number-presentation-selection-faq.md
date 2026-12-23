# 财报Data+AI输入选型 FAQ：同一个“1,234”可以是1234，也可以是1.234

> [English](finance-number-presentation-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/finance-number-presentation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/finance-number-presentation/cards.zh-CN.html)
> 公开官方来源、手写合成展示字符串与合成预算。仅有限格式/声明倍率规范化；未运行原生parser或模型，不验证真实财报、币种真实性、期间/GAAP、目标类型适配或会计过账。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先保留原文与展示合同**：数字字符串、number convention、报告倍率、币种和来源修订一起入铜层；不能先删逗号/句点再问AI它代表什么。
- **选A：已有ETL内显式格式/类型配置**，适合少量稳定来源；Fabric/Power Query的culture、Databricks fmt、Snowflake精度/scale、BigQuery语法和Athena CSV合同各自核实，不复制一个万能转换。[N1–N7]
- **选B：共享版本化数值候选规范化层**，适合多来源、多应用与反复修订；只把语法与声明倍率变成精确候选，再独立审财务事实/期间/币种与发布范围，不把parser当财报认证。
- **合成反例**：同样raw_value=1,234、币种都声明USD，en-US约定得到1234，de-DE约定得到1.234；没有约定就保留未知，USD不能替代格式元数据。
- **成功也可能改变值**：Snowflake TRY_TO_DECIMAL默认scale0；函数能返回数字不表示保留了原小数。[N4] 错误变NULL也不能无条件再变0；工作台保留“—”与已知0的区别。

## 🎯 客户与架构师 Q&A

### Q1: 财报RAG能读懂“收入1,234”，为什么还需要结构化规范化？

同一文本可能使用不同千分位/小数分隔符，表头还可能标USD in thousands或millions。检索到片段只证明文本存在，不能替代数字格式、倍率、币种、期间和指标上下文。将原句、表头、来源修订与字段证据一起保留，银层生成typed candidate；经财务/数据负责人核口径后，金层才向Text-to-SQL和RAG提供同一批准事实。模型不应凭语言印象猜格式或把解析错误补成0。

### Q2: Power Query能自动识别类型，为什么还要显式culture与输出类型？

自动类型检测和项目locale有其作用，但跨区域文件不能依赖操作者机器或项目默认值。Number.FromText提供culture参数控制解释；Dataflow Gen2使用Power Query，因此这个ETL入口应固定并版本化格式策略。[N1][N7] Power Query Decimal Number是二进制浮点，Fixed Decimal是另一精度/小数位合同，不可只看UI都叫“小数”。[N2] 财报精确值还要核输出到湖仓/SQL/API的目标类型，不能承诺任意native转换都无损。

### Q3: Databricks、Snowflake、BigQuery和AWS的TRY/parse可以互换吗？

不能。Databricks try_to_number按显式fmt生成相应DECIMAL(p,s)，格式不匹配返回NULL。[N3] Snowflake格式、precision、scale分开，默认scale0，官方示例345.123默认得到345；要保留小数须显式选择scale。[N4] BigQuery PARSE_NUMERIC文档允许的分组/符号语法并不等于本文严格三位分组合同，也有自身舍入规则；本轮仅核官方搜索片段，未跑native SQL。[N5] Athena OpenCSV SerDe另有separator/quote/escape和类型反序列化合同，invalid→NULL选项还可能掩盖数据问题。[N6]

### Q4: 本地工作台支持什么，什么情况必须挂起？

本例只支持声明为en-US或de-DE的有限语法：前导负号、最多30位整数/6位小数、合规三位分组；倍率只认units/thousands/millions，币种只认声明的USD/EUR。括号负数、货币符号、科学计数法、额外空白或其他地区格式不猜测，而是needs_review。缺约定/倍率/币种、缺值或“—”也不补0。计算用精确整数系数输出十进制字符串，不经JS浮点；但这不是所有国家的标准parser，也不认证源头声明或目标SQL精度。

### Q5: 数值规范化以后，还差哪些财务和AI验收？

还要核同一事实的指标定义、期间/instant-duration、合并范围、币种、报告倍率、修订/批准状态以及SQL/API目标类型。本文不做FX换算、GAAP判断、会计过账或投资建议。规范化1234.56只说明这份展示合同下的值，不证明可以与另一来源相加。展示原数、标准值、单位/币种、期间与来源引用；Data Agent应查询获准事实，不独立重解释原始PDF数字。

### Q6: 如何评估TCO和落地，而不是建一个过度复杂的数值服务？

少量稳定来源可用ETL内的受审格式profile，保存错误与原值；多团队复用、多个格式版本和大量修订时再比较共享层。PoC覆盖相同字符串双格式、缺元数据、默认scale、小数精度、已知0/缺失、倍率和非法分组，再核native引擎输出与错误流。本例A=1800+6N、B=7800+2N在1500个报表检查批次相交，只是合成工程预算，不是厂商报价、吞吐拐点或应建服务的许可。

## 🧭 架构、决策树与时序

铜层存原始展示字符串和表头/来源；控制面定义格式、倍率与类型profile；银层生成精确候选与显式异常；独立上下文审核后，金层事实同时服务结构化问数与文档解释。

```mermaid
flowchart TD
 A[财报/CSV/PDF数字输入] --> B{格式/倍率/币种元数据明确?}
 B -->|否| C[needs_review; 保留原文/未知]
 B -->|是| D{少量稳定来源?}
 D -->|是| E[ETL内受审culture/fmt/type profile]
 D -->|多应用/版本复用| F[共享版本化候选规范化层]
 E --> G[核错误/精度/目标类型]
 F --> G
 G --> H[独立财务上下文与发布审核]
 H --> I[金层事实供SQL问数和RAG解释; 不自动过账]
```

```mermaid
flowchart LR
 D[Authorized report and CSV/PDF source] --> B[Bronze raw strings headers and citations]
 C[Control plane: convention scale currency and parser version] --> S[Silver exact candidate or explicit review]
 B --> S
 S --> T[Native target precision/type checks]
 T --> R[Independent metric period currency and revision review]
 R --> G[Gold approved structured fact]
 G --> Q[Text-to-SQL or semantic metric]
 G --> A[RAG explanation with source and units]
 U[Raw evidence] --> A
```

```mermaid
sequenceDiagram
 participant D as Source report
 participant P as Preparation pipeline
 participant R as Fact reviewer
 participant A as Data agent
 D->>P: Raw string plus header/source metadata
 P->>P: Pin convention, scale, currency and parser profile
 P-->>R: Exact candidate or explicit missing/grammar/type hold
 R->>R: Verify metric period scope revision and target fit
 R-->>A: Approved fact and evidence, not a raw parse shortcut
 Note over D,A: No real financial report, native parser, FX or posting is executed here
```

![财报输入：展示格式、数值候选与批准事实分层](enterprise-data-ai-20261223/finance-number-presentation/architecture.zh-CN.svg)

**原文命中、native parse成功或候选数值已规范化，都不能单独认证币种、期间/GAAP、目标类型可容纳或财务事实正确，也不授权过账。**

## 📊 平台与架构选型矩阵

| 平台入口 | 适用画像 | 格式/类型边界 | 运维与生态 | 成本/PoC待核 |
| --- | --- | --- | --- | --- |
| Fabric Dataflow Gen2 / Power Query [N1][N2][N7] | 已有Power Query报表准备团队 | 显式culture；Number与Fixed Decimal合同不同 | profile/CI-CD版本与目标SQL类型分别核 | 容量/转换/错误复核；无native精度认证 |
| Databricks [N3] | Delta/SQL数据准备团队 | try_to_number的fmt决定格式和p/s | 保留raw、fmt版本与NULL错误原因 | SQL/作业/回放/治理；不默认TRY即正确 |
| Snowflake [N4] | Warehouse财务数据与Cortex应用 | 默认scale0；format/precision/scale独立 | 显式小数位和异常队列；检查舍入 | warehouse/刷新/重建与财务审核 |
| Google BigQuery [N5] | BigQuery财报结构化事实 | PARSE_NUMERIC接受语法不等于源格式合同 | 原始字符串、精度/舍入和错误证据 | 扫描/slots/转换/审核；本轮搜索证据 |
| AWS S3 + Athena [N6] | CSV湖仓与按需查询 | SerDe分隔/引号/转义和反序列化分开 | invalid→NULL不可隐瞒错误；不可无条件补0 | 读取/转换/源修复/审核；非所有AWS引擎 |

native parser的语法、NULL行为、精度和默认值不同。本文不声称自有窄语法等同这些API，也不以某个成功解析结果认证财报。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N为报表格式检查批次；A来源内受审ETL profile预算1800+6N，B共享候选规范化预算7800+2N。仅工程/治理假设，不是云服务费、财务收益或测得加速；native计算、存储、来源修复与财务审核要另核。

`A = 1800 + volume × 6; B = 7800 + volume × 2`

| 报表检查批次/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,100 | 7,900 |
| 1,500 | 10,800 | 10,800 |
| 5,000 | 31,800 | 17,800 |

合成工程预算交点: **1,500** report-check batches/month. 1500只来自本例预算，不能用来选择未获准格式、降低精度或跳过财务复核。

financial-number.cjs仅验证声明的两类窄语法并应用声明倍率，输出精确十进制字符串。未跑任何native parser/模型；不验证货币真实性、上下文、FX或目标类型。financial_context_verified/native_target_fit_verified/posting_authorized均不被本地通过提升为true。


## 🛠️ 售前与生产落地 Checklist

- [ ] 保留原始字符串、表头、原文引用和source revision
- [ ] 格式约定不能从币种符号或模型印象推断
- [ ] 显式number convention、报告倍率和币种
- [ ] 固定native fmt/culture、precision/scale及目标schema
- [ ] 错误/缺失/未知/已知0分别保留，不无条件COALESCE0
- [ ] JSON/API运输精确值使用合适decimal或字符串合同
- [ ] 对修订报表保留版本并单独复核期间/指标/范围
- [ ] 原生逐案PoC与错误流、精度和真实P95另验
- [ ] SQL问数与RAG共用获准事实；不自动过账

### 每日能力突破雷达（已核验与未核验分开）

当班核验：现行Dataflow Gen2文档说明新项目默认CI/CD/Git，可用于固定profile版本；这是2026年4月起的现行行为，不称作今日新发。[N7] 12月23日Zerobus persistent streams Beta已核，但写入交付语义不能代替数值格式/财报上下文验收。[N8] 本轮追踪native转换默认值与错误合同，不伪造新的精度或性能突破。

### Sources / 来源

- **[N1] [Power Query Number.FromText](https://learn.microsoft.com/en-us/powerquery-m/number-fromtext)** — Official page fetched. Optional culture controls text interpretation; conversion is not verification of the report's currency, unit or financial context.; accessed 2026-12-24.
- **[N2] [Power Query data types](https://learn.microsoft.com/en-us/power-query/data-types)** — Official page fetched. Locale affects conversion; Decimal Number is binary floating-point, while fixed decimal has a different precision/scale contract.; accessed 2026-12-24.
- **[N3] [Databricks try_to_number](https://docs.databricks.com/aws/en/sql/language-manual/functions/try_to_number)** — Official page fetched. Literal fmt defines expected presentation and returned DECIMAL precision/scale; mismatches return NULL. Not a generic culture-inference API.; accessed 2026-12-24.
- **[N4] [Snowflake TRY_TO_DECIMAL](https://docs.snowflake.com/en/sql-reference/functions/try_to_decimal)** — Official page fetched. Default scale is0; conversion failures or NULL input return NULL. Explicit format, precision and scale are separate choices.; accessed 2026-12-24.
- **[N5] [BigQuery conversion functions / PARSE_NUMERIC](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/conversion_functions)** — Official search excerpts verified; direct fetch failed. PARSE_NUMERIC documents permissive grouping/sign rules and fractional rounding. Native acceptance does not prove a source-format contract.; accessed 2026-12-24.
- **[N6] [Athena Open CSV SerDe](https://docs.aws.amazon.com/athena/latest/ug/csv-serde.html)** — Official page fetched. Separator/quote/escape and numeric conversion differ. AWS warns invalid-to-NULL can conceal schema/data issues; a generic NULL-to-zero workaround is not financial evidence.; accessed 2026-12-24.
- **[N7] [Fabric Dataflow Gen2 overview](https://learn.microsoft.com/en-us/fabric/data-factory/dataflows-gen2-overview)** — Official page fetched. Dataflow Gen2 uses Power Query; current page says new items use CI/CD/Git integration by default from April2026. This is not a new Dec23 release claim.; accessed 2026-12-24.
- **[N8] [Databricks December2026 releases](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Official page fetched. Dec23 Zerobus persistent streams Beta is a scoped delivery capability, not a financial presentation/semantic validation guarantee.; accessed 2026-12-24.

> 财报Data+AI输入准备与格式合同参考设计；合成字符串，AI辅助整理，需财务/数据负责人审核。不是会计、投资建议、真实财报或目标类型认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
