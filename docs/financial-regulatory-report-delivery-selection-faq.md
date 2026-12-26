# 金融监管报表交付 FAQ：问数聊天、query完整结果、报送审批与接收收据分开

> [English](financial-regulatory-report-delivery-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/financial-regulatory-report-delivery/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/financial-regulatory-report-delivery/cards.zh-CN.html)
> 监管经营报表交付参考与合成预算；没有真实监管/客户/PII数据、query/导出/上传/报送、native完整性/延迟实测或法律合规认证。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先冻结reportcontract，不以聊天allrows代报送**：form/version/实体/期间/currency、批准metric/schema/query/source/as_of/coverage、读权/报送authority明确。
- **Fabricchat当前25rows×25cols上限**：conversation不是完整dataset，SQLendpoint/querypipeline是独立路径，不宽角色绕限。[R1][R2]
- **Five query APIs与聊天/SQL生成不同**：DBXstatus/chunks/truncation/expiry、CortexSQLnotdataset、BQpages与AthenaNextToken/resultS3各核。[R3–R6]
- **完整下载不等source完整/业务正确/监管接收**：sourcewatermark、snapshot、keys/amounts/schema/checksum与recipientreceipt独立。
- **报送artifact/下载link也是data资产**：reader/results/storage/签名URL/retention/审批不同，未测HOLD，不造100%coverage或P95。

## 🎯 客户与架构师 Q&A

### Q1: 金融监管经营报表最小交付manifest是什么，AI问数在哪层？

固定监管/客户批准form/schema/version、reportingentity/period/calendar/currency/unit、metric/canonicalquery、source/version/as_of/complete/watermark、expectedrecords/keys/controltotals、reader/ETL/publisher/recipient与reportauthority。Queryresultpages/chunks、schema/types/decimal/null、checksum/file/retention、审批/发送/接收/更正收据各有状态。AI可帮助解释指标/异常或生成待审query，不能用聊天toprows/summary当fullresult、自动修金额或直接报送。Source完整、query完整、artifact完整、businessreview、recipientaccept五gate分别验证；unknown/empty/失败不默认0或成功，不认证任何监管法规。

### Q2: 五平台query/result与下载权限有什么关键区别？

Fabricchat限制25rows/cols，history影响后问；warehouse/SQLendpoint有TSQL连接/查询工具，不等DataAgent完整导出、所有reader都需broadContributor。[R1][R2] DBXStatementExecution有status/statementID、manifest/schema/rowoffset/chunkcounts/truncated、inline25MiB与EXTERNAL_LINKS；需取全chunks、URL有expiry/持有读权、最后chunk后statementclosed，不能复用expired或把token带到externaldownload。[R3] CortexAnalyst返回SQL/text/suggestions，执行/sourceSELECT与实际result另管。[R4] BQindexed说明pageToken/maxResults/pages/destination，fullbody未取不认证所有当前limits。[R5] AthenaGetQueryResults不execute，NextToken/MaxResults≤1000/S3GetObject与DATA_MANIFEST支持querytypes不同；有S3读可直接取result，即使APIaction被拒，所以resultlocation权限独立。[R6] 不运行任何API/下载或权限修改。

### Q3: 全量分页、失败重试、报表更正与TCO怎样验？

用获准synthetic/脱敏同reportcontract核sourcecomplete/watermark、稳定query/snapshot/version与keys/金额/controltotals；分页/chunks有去重/offset/总数/bytes/hash/schema、truncated/error/expiry/闭合，不能一页200即完整或重跑新source拼旧pages。Retriedartifact与新的reportrevision/审批不能混同；actualstorage/resultreader与source/consumerpolicy另核，signedlinks不进公开日志。发送与接收receipt、拒绝/更正/retention与authority独立。没有nativefullcoverage/accuracy/P95/报送成功实测。合成A15000+28N/B25000+8N在500千交付支持单元各29000美元，非nativeprice/ROI；全价含query/BI/AI/分页/存储/egress/connector/审计/复核/双跑，法规/模板/region/报价由客户确认。

## 🧭 架构、决策树与时序

Reportcontract→approvedsource/query→fullpages/chunks→artifact/reconciliation→humanapproval→recipientreceipt；聊天解释与报送authority不同。

```mermaid
flowchart TD
 A[Approvedreportcontract] --> S[Source/version/watermark]
 S --> Q[Approvedstablequery]
 Q --> P[Fullpages/chunks/schema]
 P --> C[Keys/totals/hash/coverage]
 C --> V{Source/artifact/rights已验?}
 V -->|否| H[HOLD;不chat/allrows推断]
 V -->|是| R[Humanreview/authority]
 R --> T[Recipientreceipt/revision]
```

```mermaid
flowchart LR
 C[Reportcontract] --> S[Approvedsource]
 S --> Q[Stablequery/version]
 Q --> P[Pages/chunks]
 P --> A[Artifact/controls]
 I[Source/result/storageidentity] -.-> A
 A --> R[Humanapproval]
 R --> T[Recipientreceipt]
 E[AIexplanationnotauthority] -.-> R
 L[Retain/revise/audit] -.-> T
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant Q as Query
 participant A as Artifact
 participant R as Recipient
 O->>Q: Approvedcontract/version/reader
 Q-->>A: Completepages/chunks或error
 A-->>O: Controls/hash/coverage/HOLD
 O->>R: Approvedreportartifact
 R-->>O: Receipt/拒绝/更正
 Note over O,R: Norealsubmissionornativecompletenessassumed
```

![监管经营报表：source、query、artifact与接收分层](enterprise-data-ai-20261226/financial-regulatory-report-delivery/architecture.zh-CN.svg)

**Source完整、query完整、分页artifact、businesscorrectness、下载/存储rights与recipientaccept/报送authority不同。**

## 📊 平台与架构选型矩阵

| 组合 | Query | Results | Rights/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [R1][R2] | ApprovedTSQL/endpoint | Pipeline非chat | Chatcap/实际reader | Source/全量/controls | CU/query/BI/存储 |
| Databricks [R3] | Statementstatus/ID | Chunks/manifest | Truncated/expiry/links | Offsets/schema/hash | Query/egress/审计 |
| Snowflake [R4] | AnalystSQL与execute | 独立resultadapter | Source/resultrole | Generation≠data | Query/AI/存储 |
| Google [R5] | Query/destination | Pages/pageToken | Indexedonly/source | Full/controls/rights | Query/export/治理 |
| AWS/Open [R6] | QueryExecutionId | NextToken/resultS3 | GetObject/API不同 | Types/全量/reader | Scan/存储/egress |

不是完整性/合规/延迟/价格榜；query/页成功不代source、审批或监管接收。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月，N千交付支持单元；A15000+28N/B25000+8N在500时各29000。非nativeprice/ROI。

`A = 15000 + volume × 28; B = 25000 + volume × 8`

| 千交付支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 17,800 | 25,800 |
| 500 | 29,000 | 29,000 |
| 1,000 | 43,000 | 33,000 |

合成监管交付支持交点: **500** thousand delivery-support units. 500不是fullcoverage/正确性/接收/P95或price证据。

没有实际query/导出/报送/客户数据；source/全量/rights/审批/法规/报价待验。


## 🛠️ 售前与生产落地 Checklist

- [ ] Form/metric/entity/period/currency
- [ ] Source/version/complete/watermark
- [ ] Approvedstablequery/schema
- [ ] Reader/result/storage/links分离
- [ ] Fullpages/chunks/offset/去重
- [ ] Truncation/expiry/errors/HOLD
- [ ] Keys/totals/bytes/hash/control
- [ ] Artifactrevision/retention/audit
- [ ] Humanapproval/recipientreceipt
- [ ] Fullquote/不chat代全量或合规

### 每日能力突破雷达（已核验与未核验分开）

FreshFabricchatcap与TSQL工具、DBX12月23chunks/externallinks、CortexSQLnotdataset、BQindexedpages与AthenaAPI/S3result权限。[R1–R6] 未运行API/下载或监管报送。

### Sources / 来源

- **[R1] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — FreshcurrentEnglish/readonly/25rowscols/history/currentuser/region;chatnotcompleteexport.; accessed 2026-12-27.
- **[R2] [Fabric Warehouse queries](https://learn.microsoft.com/en-us/fabric/data-warehouse/query-warehouse)** — FreshSeptember2TSQLconnection/queryeditor/SQLendpointWarehouseMirrored/surfacearea/workspacecrossquery;notallusersrequirebroadcontributor.; accessed 2026-12-27.
- **[R3] [Databricks Statement Execution](https://docs.databricks.com/aws/en/dev-tools/sql-execution-tutorial)** — FreshDecember23status/statementID/chunks/manifest/schema/offsets/truncated/25MiBinline/externalpresignedlinks/closure/expiry;notunlimitedorcustomerreportapproval.; accessed 2026-12-27.
- **[R4] [Cortex Analyst API](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-analyst/rest-api)** — FreshSQL/text/suggestions;generationvsqueryexecute/dataresult separate.; accessed 2026-12-27.
- **[R5] [BigQuery paged results](https://docs.cloud.google.com/bigquery/docs/paging-results)** — OfficialindexedPT/ESpaging/pageToken/maxResults/destination/queryresults;fullEnglishtransportfailed,notallcurrentlimitsverified.; accessed 2026-12-27.
- **[R6] [Athena GetQueryResults](https://docs.aws.amazon.com/athena/latest/APIReference/API_GetQueryResults.html)** — FreshQueryExecutionId/resultsnotexecute/NextToken/MaxResults1–1000/DATA_MANIFESTonlyspecifiedtypes/S3GetObjectindependent/resultmetadata;notlegalcompleteness.; accessed 2026-12-27.

> FinancialData/BI/AI、reportowner、identity/storage、合规/qualifiedreviewer；public/synthetic，无客户监管数据。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
