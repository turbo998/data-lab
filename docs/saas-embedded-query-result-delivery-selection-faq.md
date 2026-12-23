# SaaS嵌入式分析选型 FAQ：HTTP200、SQL成功和拿完全部结果，为什么是三道不同门禁？

> [English](saas-embedded-query-result-delivery-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/saas-embedded-query-result-delivery/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/saas-embedded-query-result-delivery/cards.zh-CN.html)
> 公开具体API合同与合成集成预算；无租户查询、实际结果、下载链接、模型调用、数据导出或权限更改。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先拆四层完成**：HTTP响应、查询执行、结果集交付、业务范围正确分别验；一页有数据不等于全结果，更不等于全业务数据。
- **真实文档反例**：Power BI semantic-model Execute Queries在超限/多表等条件下可HTTP200同时返回limited data和error；只检查status code会把部分结果当完整。[Q1]
- **选A原生单入口受控交付**：少量嵌入应用、原生结果生命周期足够时优先。**选B版本化结果服务**：多消费者/大结果/可恢复交付时评估，但不能制造五云通用pageToken或绕过底层权限。
- **truncated=false也不是全部业务行**：原SQL/DAX可能含TOP/LIMIT/过滤、聚合或权限范围；totalRows通常描述选定query的结果集，而非源表大小或业务全集。[Q2–Q5]
- **展示预览应直说预览**：缺页、超限、过期、错误或当前权限未知时保留partial/unknown，不静默给出完整总计或自动降权取数。

## 🎯 客户与架构师 Q&A

### Q1: 为什么客户看到了第一张表，Data Agent还是不能说“全部客户已分析完”？

先确认返回的是哪条获准查询、哪个执行/结果引用、什么schema、源范围/水位和当前用户。一个响应页只证明交付了那部分结果；查询本身还可能只取前N行或一个租户。一条SUM返回一行也不代表只扫描了一行业务事实。业务完整性必须从受审问题/指标/过滤/权限与源对账判断，不能从row count或模型流畅回答推断。

### Q2: Fabric/Power BI路径为什么特别需要检查body里的错误？

这里具体核的是Power BI semantic-model Execute Queries，不是所有Fabric/Data Agent/SQL入口。官方说明只支持DAX，且超结果表/行等限制可能返回limited data、嵌套error和HTTP200。[Q1] 当前文档还规定最多100000行或1000000 values，以及15MB等限制；宽表更早触限。必须逐层检查response/query/table错误与已交付范围，不发明此接口没有的万能pageToken。确需另一受支持查询/导出或受审分片路径时，也要重新验身份、范围与一致性，不能为接口方便撤掉RLS/SSO。

### Q3: Databricks和Snowflake的manifest/partition是业务总计吗？

Databricks区分statement状态、结果manifest与chunk；row_limit/byte_limit触发的truncated标识要看，但SQL自身LIMIT形成的合法小结果不一定标truncated。[Q2][Q3] 因而还需审原query scope。Snowflake SQL API按statement handle核执行和resultSetMetaData/partitionInfo，再按实际分区合同取结果；一个返回partition不是所有partition。[Q4] 结果集metadata说明这个query的输出，不认证业务全集；重新提交查询也不自动复用同一快照。本文只核官方索引，没有执行两家API或构建统一SDK。

### Q4: BigQuery和Athena的token能用一个统一循环硬套吗？

不应。BigQuery getQueryResults的jobComplete可能false，totalRows表示完整query result set行数，pageToken继续该结果，不是源表COUNT或所有客户总数。[Q5] Athena GetQueryResults使用QueryExecutionId/NextToken及其ResultSet合同；UpdateCount不能不核statement type就冒充SELECT总行数。[Q6] token、offset、handle和状态必须由选定API适配，不能只要HTTP200就把无rows当空业务。保留类型/NULL、schema映射、重复/漏页与失败状态，并按实际过期/重试政策恢复，不读取或传播不属于当前授权的结果。

### Q5: 权限、临时结果链接和序列化有什么容易遗漏的责任？

原生结果读取身份、源查询身份、对象存储/导出及应用接收人分别核；不要把一个handle/token看作脱离身份的业务权限。临时链接若含访问能力就按敏感凭证处理，不放公共日志、页面源码或模型上下文。NULL/缺列、精确decimal、大整数和时间类型应按schema解释，不把缺失当0或用不安全数值转换。Q1的includeNulls默认false说明“没看到字段”也要先看序列化合同，而非宣布源值为0。[Q1] 本文没有实际链接、凭证或数据。

### Q6: 版本化结果服务该保存什么，是否一定要把全部数据复制出来？

先保存受审query/参数、当前调用scope、native execution/result引用、schema、交付页/分区进度、错误/limit标记及源/结果水位。是否保存实际结果、保存多久和谁可读取由数据/应用负责人按用途与原生生命周期批准，不默认全量复制。查询重跑可能使用更新后的数据；过期后不能把不同执行的页面混成同一个完整快照。共享服务是可选参考设计，不是已实现的五云interoperability或合规归档。

### Q7: PoC与TCO怎样比较，而不只测第一页响应速度？

覆盖HTTP200+error、job未完成、空的合法结果、SQL TOP/LIMIT、宽表/字节限制、多页/中断/重复、过期、schema变更、精确值/NULL和身份切换；分别量首屏、完整交付、查询计算、结果存储/传输和恢复。下面A=2400+30N、B=8400+10N，N千次同scope结果交付/月，在300千次相交，只是合成集成预算，不是API费率、并发上限或云性能。需要完整总计时优先合格服务器端聚合/查询，而非对部分预览自行求和。

## 🧭 架构、决策树与时序

受审业务查询经正确native入口执行；应用分别跟踪execution、result set、交付进度与当前授权，保留limit/error/类型和水位，最后才决定可发布完整结果还是明确预览。

```mermaid
flowchart TD
 A[SaaS嵌入式查询] --> B[核受审query scope与当前身份]
 B --> C[按原生状态核execution]
 C --> D{执行成功且结果无未处理error?}
 D -->|否或未知| E[明确pending/error/partial]
 D -->|是| F[核schema limit flags与结果集分页合同]
 F --> G{需交付范围已完整且获准?}
 G -->|否| E
 G -->|是| H[核业务范围与源/结果水位]
 H --> I[发布完整结果或明确preview; 不混不同执行]
```

```mermaid
flowchart LR
 U[Authorized embedded app] --> Q[Reviewed query and parameters]
 Q --> N[Selected native execution adapter]
 N --> J[Statement/job status]
 J --> R[Result schema handles limits and errors]
 R --> D[Versioned delivery progress and recovery]
 D --> V[Current scope type and completeness review]
 V --> A[Permitted BI/data-agent response]
 E[Partial missing expired or error] --> H[Explicit preview/gap]
 I[Current identity and result audience] --> N
 I --> V
```

```mermaid
sequenceDiagram
 participant U as App user
 participant A as Trusted application
 participant N as Native query service
 participant R as Result delivery
 U->>A: Approved business question
 A->>N: Reviewed query under effective identity
 N-->>A: Execution state or completed-result reference
 A->>R: Actual API continuation under current rights
 R-->>A: Typed pages/partitions plus limits/errors
 A->>A: Reconcile delivery and business scope separately
 A-->>U: Qualified result, preview or explicit gap
 Note over A,R: No actual query, result download or native API call executed
```

![嵌入式分析：执行完成、结果交付与业务完整性分层](enterprise-data-ai-20261223/saas-embedded-query-result-delivery/architecture.zh-CN.svg)

**HTTP200、SUCCEEDED、一页rows、truncated=false或totalRows，都不单独证明已拿完全部结果或覆盖完整业务；token不替代当前权限。**

## 📊 平台与架构选型矩阵

| 入口 | 适用画像 | 完成/交付合同 | 治理与运维 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Power BI semantic-model API [Q1] | Fabric/Power BI语义模型嵌入 | DAX；HTTP200可含limited data/error | 行/value/字节限制、RLS/SSO身份另核 | 完整交付或合格替代入口；不猜通用token |
| Databricks SQL API [Q2][Q3] | Warehouse查询与SaaS应用 | statement/status/manifest/chunk/truncated分开 | query LIMIT与API limit不同；类型/进度保留 | 首屏/全量/限制/恢复；官方索引证据 |
| Snowflake SQL API [Q4] | 仓内查询嵌入应用 | statement handle与partitionInfo分区 | 当前schema/结果身份/分区恢复另核 | query/transfer/结果保留；索引证据 |
| BigQuery REST [Q5] | BigQuery job与嵌入分析 | jobComplete、totalRows与pageToken分开 | 结果集计数非业务全集；类型/当前权限 | query/分页/保留/恢复；索引证据 |
| AWS Athena API [Q6] | S3/Athena查询应用 | execution与GetQueryResults/NextToken分开 | ResultSet与UpdateCount按statement解析 | 扫描/结果S3/传输/恢复；索引证据 |

对比五个具体入口，不是所有平台都有同一分页API。完整运输不认证生成查询正确、当前业务scope完整或数据可对外披露。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N千次同scope结果交付。A单入口集成2400+30N，B合格共享结果编排8400+10N；不包括所有原生计算、存储、egress或审核，也不假设共享一定省钱。

`A = 2400 + volume × 30; B = 8400 + volume × 10`

| 千次合格结果交付/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,700 | 8,500 |
| 300 | 11,400 | 11,400 |
| 1,000 | 32,400 | 18,400 |

合成结果集成预算交点: **300** thousand matched qualified result deliveries/month. 300千次仅使假设相等，不是native API价格、限流、数据量或并发阈值。

未运行DAX/SQL/job、API、分页、外部链接或真实结果处理。H5只展示指导与合成预算；原生状态、类型/NULL、limit、恢复和权限另验，不能将页面通过当SDK互通测试。


## 🛠️ 售前与生产落地 Checklist

- [ ] 受审问题/指标/query/参数与当前身份明确
- [ ] HTTP、execution、result transport和业务范围分别验
- [ ] 逐层检查错误，不以200或有rows作为完整证据
- [ ] 区分query TOP/LIMIT、API截断与页面大小
- [ ] 按实际handle/token/chunk/partition核漏页/重复/恢复
- [ ] 不混合不同执行或过期后重跑的页面
- [ ] schema解释NULL/精确decimal/大整数/时间，不静默补0
- [ ] 临时访问链接与日志/接收人按敏感能力治理
- [ ] 优先合格服务器端业务聚合，不对部分preview冒算总计
- [ ] 缺页/超限/身份不明时明确preview/partial/unknown

### 每日能力突破雷达（已核验与未核验分开）

当班现行复核：Microsoft完整API页明确HTTP200也可能带limited data与error；Databricks12-10教程索引区分API limit/truncated与原SQL LIMIT；BigQuery索引明确jobComplete与完整result-set totalRows。[Q1–Q5] 这些不是访问日新发布或实测加速，避免Data Agent集成把首屏当全量。

### Sources / 来源

- **[Q1] [Power BI semantic-model Execute Queries](https://learn.microsoft.com/en-us/rest/api/power-bi/datasets/execute-queries)** — Full official page read. DAX-only semantic-model entry, not every Fabric query API. Limits can return limited data plus nested errors with HTTP200; row/value/15MB limits and RLS/SSO service-principal restrictions differ. includeNulls defaultsfalse. No tenant API called.; accessed 2026-12-24.
- **[Q2] [Databricks SQL Statement Execution tutorial](https://docs.databricks.com/aws/en/dev-tools/sql-execution-tutorial)** — Official indexed tutorial independently verified after direct transport failure. Request row_limit/byte_limit can set manifest.truncated; manifest chunks/counts differ from one delivered chunk. Native query LIMIT can still intentionally restrict a nontruncated result.; accessed 2026-12-24.
- **[Q3] [Databricks Statement Execution API](https://docs.databricks.com/api/statement-execution/v2/statement-execution)** — Official indexed API schema independently verified: statement_id/status, manifest total chunks/rows/truncated, per-chunk row offset/count and continuation fields. No SDK adapter, statement or external result link was executed.; accessed 2026-12-24.
- **[Q4] [Snowflake SQL API response handling](https://docs.snowflake.com/en/developer-guide/sql-api/handling-responses)** — Official indexed response/reference sections independently verified; direct retrieval failed. Statement handles/status and resultSetMetaData.numRows/partitionInfo are distinct from one response partition. Subsequent partitions use the selected statement contract; no result fetched.; accessed 2026-12-24.
- **[Q5] [BigQuery jobs.getQueryResults](https://docs.cloud.google.com/bigquery/docs/reference/rest/v2/jobs/getQueryResults)** — Official indexed REST reference independently verified. jobComplete may befalse after waiting; totalRows is the complete query result-set size, possibly larger than one page; pageToken continues results. No native request, price or retention claim.; accessed 2026-12-24.
- **[Q6] [Athena GetQueryResults](https://docs.aws.amazon.com/athena/latest/APIReference/API_GetQueryResults.html)** — Official indexed API and official Markdown rendition independently verified. NextToken continues a truncated page; ResultSet/schema/Rows and UpdateCount are separate fields. Exact full-page/native configuration not independently executed; no generic affected-versus-selected row equivalence assumed.; accessed 2026-12-24.

> SaaS嵌入式分析交付架构与合成预算，非真实查询/导出、SDK认证或云性能报告。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
