# 企业 Data Agent 应用选型 FAQ：HTTP 200、SQL 成功，为什么还不能展示“全量总额”？

> [English](enterprise-data-agent-result-completeness-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/enterprise-data-agent-result-completeness/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/enterprise-data-agent-result-completeness/cards.zh-CN.html)
> 合成结果元数据与应用预算；不调用云API、不读取真实查询结果、token或临时下载URL，不进行模型准确率评测。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **拆4层验收**：传输HTTP、语句执行、结果集取全、业务范围/指标正确，各自有证据；任一层成功都不能代替下一层。
- **总额尽量由可信来源聚合**：在正确权限/粒度/币种/时间下执行批准的SUM/measure，别把前端第一页明细求和当全公司指标。
- **选A：少数应用、同一路径**，可用成熟SDK和薄适配器；选B：多应用、多平台、严格审计，评估共享查询/导出服务，但不合并用户身份绕过权限或限额。
- **成功也可能部分**：Power BI DAX API可HTTP200带有限数据/嵌套错误；Databricks状态请求HTTP200也可能FAILED。不能只检查status code。[P1][P2]
- **分页不等于任意重跑**：固定result/job/statement ID、schema和scope取各页；过期/失败显式处理，不能把重新执行后的不同结果拼进旧结果。
- **合成反例**：声明总100行只拿到50行，执行SUCCEEDED仍不完整；即使拿到全部声明50行，truncated=true仍需复核，不能把限流结果说成全业务数据。

## 🎯 客户与架构师 Q&A

### Q1: 客户要全公司销售总额，前端应拿全表后SUM吗？

通常应在可信语义/数据库来源执行获准聚合，再把数值、单位、范围、水位和版本作为结果返回。前端分页更适合明细展示/获准导出，不应悄悄把第一页、TopN或省略行的表格当全量。SQL里的LIMIT改变了查询本身的范围；即使该结果集全部取完且truncated=false，也不能证明它回答了“全公司”。必须独立验业务分母和指标。

### Q2: Power BI/Fabric主栈为什么HTTP200也可能要停止展示？

当应用选择Power BI Execute Queries这一DAX路径时，官方文档允许HTTP200同时返回有限数据和嵌套error；它不是Fabric Data Agent API，不能把限额直接套到所有Fabric入口。当前此API每query最多100000行或1000000 values、15MB，另有每用户请求限额及一个query/table限制。调用者需受支持的read/build等授权；service principal不支持此处RLS或SSO模型，不能为吞吐把受限数据改成共享服务身份。[P1]

### Q3: Databricks的SUCCEEDED与truncated要怎样一起读？

先读status.state；GA状态路径对FAILED/CANCELED/CLOSED也能返回200。SUCCEEDED通常给manifest与首chunk，不是全部结果。核对chunks、行偏移/计数、后续chunk和truncated；API row_limit/byte_limit与SQL LIMIT含义不同。所选warehouse-qualified v2 chunk路径在当前文档为Public Preview，不能与GA路径混称。临时external links含短期凭据，不记录到日志/公开报表，也不在会话间当长期下载地址。[P2–P4]

### Q4: Snowflake、BigQuery和Redshift是否只是换个nextToken字段？

不是。Snowflake异步状态、多个statement handles和结果partitionInfo是不同层；多语句200消息不等于已经收到每条语句的数据。[P5] BigQuery先确认jobComplete，totalRows是完整结果行数的字符串，pageToken表示后续页，job/location也要对应；errors不一定代表最终失败，按原生状态分类warnings/fatal。[P6] Redshift JSON结果有暂存期，NextToken取后续Records，ColumnMetadata/TotalNumRows与语句状态分别处理。[P7] 使用对应SDK/类型适配，不制造万能原生响应schema。

### Q5: 怎样防止重复页、断页、类型丢失和未知被当零？

把statement/job身份、schema、scope与source revision绑定；记录页/chunk身份、偏移或原生cursor链，避免重试页重复汇总或跨job拼接。保留SQL NULL/BLANK和空结果的差异，金额用合适decimal类型，大计数不要先转失真的浮点数。离线result-coverage.cjs只检查归一化的声明计数/连续范围/标志，使用精确十进制字符串；它不是provider SDK，不验证行payload、SQL正确或权限。transport_complete只是内部元数据相容，不是业务认证。

### Q6: 哪些状态应该让Data Agent明确告诉用户？

至少区分执行中、执行不可用/失败、部分页、被截断、未知总行数、覆盖不一致、已取全结果集以及业务口径待核。没有下一页标志不必然证明无遗漏，需要原生完整性证据；查询完成也不自动允许导出或给另一受众缓存。超时/过期时给出可追踪状态和获准恢复路径，不静默换身份、无边界重试或重跑写操作。

### Q7: 共享查询服务与各应用适配，怎样比TCO和性能？

A为每应用维护受审适配，B为共享查询/导出服务，N个应用；合成A=2000+200N、B=8000+50N在40应用相交，非产品门槛或省钱承诺。共享服务也带来集中故障/配额管理和身份传播责任。计SQL/语义计算、分页网络、结果保留、导出存储、SDK升级、审计与值班。PoC覆盖200带error、成功首chunk、截断、重复/断页、过期、NULL与权限；端到端P95计完整答案，不仅首包。

## 🧭 架构、决策树与时序

可信用户与指标合同进入受审查询；provider适配保留原生状态/类型/分页证据，结果完整性与业务口径分别门控，最后按当前受众发布。

```mermaid
flowchart TD
 A[企业问数或明细导出] --> B{能在可信来源聚合?}
 B -->|是| C[获准原生measure/aggregate]
 B -->|明细必需| D[固定result身份与原生分页]
 C --> E[核状态/嵌套error/截断与类型]
 D --> E
 E --> F{结果集完整且业务scope匹配?}
 F -->|否或未知| G[显式partial/pending/review; 不补总额]
 F -->|是| H[按当前受众发布可追溯答案]
```

```mermaid
flowchart LR
 U[Authenticated business question] --> Q[Reviewed semantic/query contract]
 Q --> P[Native provider execution]
 P --> A[Version-specific SDK/adapter]
 A --> S[Execution state and typed result pages]
 S --> T[Transport coverage evidence]
 T --> B[Business scope/value/denominator checks]
 I[Current audience/export policy] --> B
 B --> R[Answer with provenance or explicit unavailable state]
 C[Result retention and scoped recovery] --> A
```

```mermaid
sequenceDiagram
 participant U as Business user
 participant B as Trusted backend
 participant P as Native provider
 participant V as Result verifier
 U->>B: Approved metric/scope
 B->>P: Reviewed query under effective identity
 P-->>B: Statement/job state and result metadata
 B->>P: Fetch remaining pages for same result if required
 B->>V: Typed values plus state/limits/coverage evidence
 V-->>B: Transport complete or explicit review reasons
 B-->>U: Supported business answer only after scope checks
 Note over B,V: Metadata consistency is not permission or SQL certification
```

![企业问数：执行、结果取全与业务答案合同](enterprise-data-ai-20261222/enterprise-data-agent-result-completeness/architecture.zh-CN.svg)

**HTTP200、SUCCEEDED、truncated=false或全部分页，都不能单独证明业务口径、权限、源完整性与全量总额正确。**

## 📊 平台与架构选型矩阵

| 平台读取路径 | 适用画像 | 成功/分页边界 | 工程与治理 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Power BI/Fabric主栈 [P1] | 语义模型DAX应用读路径 | 200可带部分错误；不是全部Agent入口的限制 | read/build/RLS适用性、嵌套error与类型 | 语义计算/请求限额/受审聚合；完整答案P95 |
| Databricks SQL [P2–P4] | SQL warehouse/Genie结果消费 | 状态/manifest/chunks/truncated与版本分开 | statement身份、短期链接、typed decode/恢复 | SQL/分页/保留/SDK与值班；首包非完成时延 |
| Snowflake SQL API [P5] | Cortex应用执行生成SQL的受审路径 | 异步、多语句handles与partition不是同一层 | 原生状态/partitionInfo、schema/权限/导出 | warehouse/网络/结果生命周期；完整结果验 |
| GCP BigQuery API [P6] | BigQuery/CA应用结果读取 | jobComplete、totalRows和pageToken各司其职 | job/location、warnings/fatal、精确计数与schema | query scan/slots+分页网络/保留/治理 |
| AWS Redshift Data API [P7] | AWS warehouse与服务端分析应用 | 执行状态、暂存JSON结果、NextToken不同 | statement身份、ColumnMetadata和TotalNumRows | compute/暂存/网络/SDK/审计；同scope P95 |

表中是应用的原生查询/结果读取路径，不是声称Fabric、Genie、Cortex、Google和AWS的Agent API可互换。按实际产品入口重新核对合同。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A分散应用适配，B共享受治理查询/导出服务；N个获准应用。固定/单位预算含计划内开发运维假设，不是云报价；统一服务不能池化身份绕过权限/配额。

`A = 2000 + volume × 200; B = 8000 + volume × 50`

| 获准应用数量 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 5 | 3,000 | 8,250 |
| 40 | 10,000 | 10,000 |
| 100 | 22,000 | 13,000 |

合成稳态预算交点: **40** approved consuming applications. 40应用仅对应预算假设，真实拐点取决于调用路径、结果体积、SDK/审计和集中故障成本，不是厂商配额。

本地覆盖示例只验证归一化声明元数据：首50/总100、取全100以及截断50。未调用云API、解析实际行或认证权限/SQL语义；大整数测试不下载相应数量的数据。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分开HTTP/执行/结果取全/业务scope四层
- [ ] 总额优先在可信语义/数据库聚合
- [ ] 核查嵌套error、原生状态和truncated
- [ ] 同result/job身份取页，不混重跑结果
- [ ] 保留精确计数、decimal、NULL/BLANK与schema
- [ ] 原生warnings与fatal按文档分类
- [ ] 下载URL/token不进入日志或公开包
- [ ] 完整答案P95/授权/导出与恢复一起验

### 每日能力突破雷达（已核验与未核验分开）

当前官方API核验：Power BI明确200带有限数据/嵌套错误；DatabricksGA状态路径与warehouse-qualified Public Preview chunk路径是不同范围；Snowflake多语句成功需再取各handle；BigQuery/Redshift各有分页与状态证据。此为现行能力/边界追踪，不声称今天发布或已完成五云interop测试。[P1–P7]

### Sources / 来源

- **[P1] [Power BI Execute Queries API](https://learn.microsoft.com/en-us/rest/api/power-bi/datasets/execute-queries)** — DAX read path, not Fabric Data Agent API. HTTP200 can carry limited data plus nested errors; documented row/value/size/request limits and service-principal RLS/SSO restrictions.; accessed 2026-12-23.
- **[P2] [Databricks Statement Execution status](https://docs.databricks.com/api/statement-execution/v1/get-statement-result.md)** — GA path returns status, manifest and first chunk; terminal FAILED/CANCELED/CLOSED can return HTTP200. Manifest includes counts/chunks/truncated.; accessed 2026-12-23.
- **[P3] [Databricks Statement Execution request](https://docs.databricks.com/api/statement-execution/v1/execute-statement.md)** — row_limit/byte_limit truncation differs from SQL LIMIT semantics. Use the selected endpoint/version's exact contract.; accessed 2026-12-23.
- **[P4] [Databricks warehouse-qualified chunk API](https://docs.databricks.com/api/statement-execution/v2/get-result-data.md)** — This specific warehouse-qualified route is Public Preview, not the same scope as the cited GA status route. Chunk links can contain short-lived credentials and must not be logged.; accessed 2026-12-23.
- **[P5] [Snowflake SQL API response handling](https://docs.snowflake.com/en/developer-guide/sql-api/handling-responses)** — Async status and per-statement handles differ from result partitions; partitionInfo describes remaining partitions. A multi-statement success body need not contain rows.; accessed 2026-12-23.
- **[P6] [BigQuery jobs.getQueryResults](https://docs.cloud.google.com/bigquery/docs/reference/rest/v2/jobs/getQueryResults)** — jobComplete, totalRows string, pageToken and jobReference differ; a page can contain fewer rows than the complete result. errors can include nonfinal warnings.; accessed 2026-12-23.
- **[P7] [Redshift Data API GetStatementResult](https://docs.aws.amazon.com/redshift-data/latest/APIReference/API_GetStatementResult.html)** — JSON results are temporarily cached, NextToken retrieves remaining records, TotalNumRows and ColumnMetadata describe the result. Typed decoding and execution state remain separate.; accessed 2026-12-23.

> 企业分析应用结果合同与离线合成元数据验证；无真实API、凭据、模型benchmark或业务总额认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
