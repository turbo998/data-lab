# 投研文档Data+AI选型 FAQ：批量完成、逐文档证据与交互问数SLA是三层

> [English](financial-document-batch-and-questions-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/financial-document-batch-and-questions/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/financial-document-batch-and-questions/cards.zh-CN.html)
> 获准财报/研报批量加工与结构化问数参考，含合成adapter回执与维护预算；不上传真实/内部文档，不跑模型/APIbenchmark，不提供投资建议或发布摘要。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先分夜间资料加工与交互问数**：batch非onlineSLA，raw文档/许可/版本、字段/摘要/引用、structuredgold和当前readscope独立。
- **Job完成不等所有request成功**：custom/recordID映射、error/unknown/missing与schema/citations需逐文档核，不能按返回行顺序关联。
- **AzureBatch24小时是target而非expiry/交互承诺**：Global/DataZone/region/model/quota、取消partial和已完成费用各核，不把50%headline套全账单。[J1]
- **SQL AI/Async APIs与各providerpayload不同**：DatabricksCOMPLETED可有失败，SnowflakeNULL可不使query失败，Google/Bedrock输入输出/工具范围分别适配。[J2–J8]
- **发布/重跑与AI解释独立批准**：合成5expected/4returned/3success/1error/1missing是回执例子，不是模型成绩；当前权限/金融review与摘要使用另审。[J9]

## 🎯 客户与架构师 Q&A

### Q1: 投研团队要夜间处理大量资料，为什么不能把所有问数也塞batch？

先限定获准public/licensed/corporate资料scope，原始文档、语言/页/version/expiry/retention、读者权限与任务contract明确。批量字段/摘要/分类可异步加工，实时结构化指标问数和当前文档RAG交互需要自己的freshness/并发/错误/identity合同。铜层保留原证据，银层typedfields/逐request质量，gold固定指标/来源/版本，chat只读allowedfacts。Batchcompleted不保证资料全部成功、业务解释正确或交互SLA；不能自动发投研建议、发布未审摘要或用内部课件公开demo。

### Q2: AzureBatch的24小时、折扣与quota应该怎样理解？

当前公开文档描述Global/DataZoneBatch、model/region和独立enqueuedtokenquota；24小时是target，超过不自动expire，可取消剩余工作并保留已完，完成工作仍收费。[J1] 50%比GlobalStandard是范围限定headline，不等全部storage/network/query/review费用减半。页面model表较旧，不能据此宣布所有新模型/region都支持；API/deploymentname/inputfile每行model、数据处理/存储geography与客户批准另核。Output不按input顺序，custom_id用来映射；source/data/role与实际run结果都待获准PoC，本研究不调用。

### Q3: Databricks Async与Snowflake SQL AI为什么不能共用success-shaped检查？

DatabricksAIquerycompute和modelinference可能分别收费，ClassicSQL/runtime/函数接口有独立约束。[J2] AsyncGA API指定函数、UCvolumeJSONL/参数位置、不能inlinebinary，有custom_id逐行response/error；COMPLETED可含failedrequests、FAILED无output_ref，service不retry失败项。[J3] SnowflakeAI_COMPLETE默认某row失败NULL而query可完成，return_error_details提供value/error，model/role/输入不同；structuredschema不证明事实/引用正确。[J4][J5] Adapter先按native合同保存原response/ID/error，再做schema/文档version/requiredcitations核，不把SQLexit0、percentcomplete100当全成功。

### Q4: Google与AWSbatch的native字段和工具调用有什么边界？

GoogleGCS JSONL、serviceagent读取、model/job/输出GCS或BQ及region约束不同，不假定原生就是custom_id；adapter需要可验证input/output映射。[J6] AWSbatch使用InvokeModel或Converse、不是provisionedmodels；Converse的toolConfig不支持，但InvokeModel可能按modelnative工具格式，不能一概说batch都没tools。[J7] recordId输出modelOutput/error，manifestprocessed包含success与error，不是模型正确率。[J8] 不让batch生成toolrequests直接执行金融动作，缺ID/不完整/unknownHOLD，原生异步与当前客户scope/许可/retention独立。

### Q5: 如何在低成本pipeline中处理partial、重跑与发布？

固定sourceDoc/task/version/requestID与expectedmanifest，输出逐ID匹配，保留成功/失败/未完成/validationunknown，不能把缺行当0或排序相邻配对。重跑只按获准缺项/错误scope与idempotency/版本策略，明确已完成重复推理/费用风险；service未retry不意味着客户端该盲目全跑。Schema/citation/typedvalues/当前读权与人审核证据才进入approvedgold/摘要release，publication有独立授权。DataAgent只读structuredsources，documentRAG/解析与scheduler不同。[J9] 本地syntheticadaptervalidations是输入声明，不认证source/model或自动发布。

### Q6: PoC/TCO怎样覆盖模型和Data+AI全链，不误写成benchmark？

获准synthetic/脱敏文件任务集核document/license/version、expectedIDs/outoforder/duplicates/extra/missing/error/unknown、jobterminal/outputfiles、schema/citations/currentrole/cache/export、取消/重跑/region。真实模型质量/每文档时延/成本需同任务集跑并封存，未运行保持null；本研究只有referencearchitecture。真实报价含tokens/页/compute/modelqueue、ingest/history/storage、query/BI/检索、SRE/审计/人工review与迁移双跑；batchheadline不是统一TCO排名。合成支持A4000+40N/B14000+20N在N500千资料维护单位各24000，不是模型token价、throughput或财务收益。

## 🧭 架构、决策树与时序

获准raw文档/任务/expectedIDs→nativebatch/SQLadapter→逐文档response/error/validation→approvedgold/摘要版本→当前rights交互问数/RAG；重跑/发布/金融authority独立。

```mermaid
flowchart TD
 A[投研资料DataAI] --> B{交互SLA还是批量任务?}
 B -->|交互| Q[Currentfacts/RAG/online合同]
 B -->|批量| D[获准docs/tasks/expectedIDs]
 D --> N[Nativebatch/SQLadapter]
 N --> R[逐ID response/error/schema/citations]
 R --> V{完整已核且当前可读?}
 V -->|否| H[HOLD/review;无盲重跑]
 V -->|是| G[Approvedgold/摘要release]
 G --> Q
 Q --> P[使用/发布/金融authority另审]
```

```mermaid
flowchart LR
 D[Approveddocs/tasks] --> M[Expectedmanifest/versions]
 M --> A[Nativeadapter/queue]
 A --> R[Perrequestresponses/errors]
 R --> V[Schema/citations/currentread]
 V --> G[Approvedgold/release]
 G --> Q[InteractiveAgent/RAG]
 I[Identity/license/retention] -.-> D
 I -.-> Q
 X[Missing/unknown/partial] --> H[HOLD]
 G --> P[Separatepublish/review]
```

```mermaid
sequenceDiagram
 participant O as Evidenceowner
 participant A as Batchadapter
 participant N as Providerjob
 participant R as Reviewer
 O-->>A: Approvedtasks/IDs/versions
 A-->>N: Separatelyapprovednativeinput
 N-->>A: Results/errors/status
 A-->>R: IDcoverage/validation orHOLD
 R->>R: Currentrights/quality/approval
 Note over O,R: Nojob/modelexecutioninthisresearch
```

![投研资料：batch回执、gold与交互问数分层](enterprise-data-ai-20261226/financial-document-batch-and-questions/architecture.zh-CN.svg)

**Batchjob、request回执、输出质量、source/currentrights、gold/问数与使用/发布批准不同；本例不执行任何模型。**

## 📊 平台与架构选型矩阵

| 组合 | Native批量 | 回执合同 | 权限/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Foundry [J1][J9] | Global/DataZoneBatch | custom_id/outoforder/partial | Model/region/quota/currentAgent | Doc/ID/target/quality | Tokens/store/query/人工 |
| Databricks [J2][J3] | SQL/AI Async指定函数 | UCinput/output/errors | COMPLETED!=allgood/runtime | Params/ID/refs/currentrights | Compute/model/UCstorage |
| Snowflake [J4][J5] | SQL AIrowprocessing | NULL/value/error/schema | Roles/model/inputtypes | Requiredvalues/citations/IDs | Warehouse/model/tokens |
| Google [J6] | GCS/BQbatchjob | Nativeinput/outputmapping | Serviceagent/region/model | ExpectedIDs/outputscope | Batch/model/store/query |
| AWS [J7][J8] | InvokeModel/Converse | recordId/output/error/manifest | NoPT/toolformats/modelregion | Processed!=quality/currentscope | Model/S3/adapter/人工 |

不是五模型benchmark、统一50%价格或batchSLA榜。Job/row/queue/quality与Data+AI查询和授权各有合同。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千资料维护单位；A4000+40N/B14000+20N，500时各24000。不是token价格、模型质量、nativequeue吞吐或收益。

`A = 4000 + volume × 40; B = 14000 + volume × 20`

| 千资料维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,000 | 16,000 |
| 500 | 24,000 | 24,000 |
| 1,000 | 44,000 | 34,000 |

合成资料batch维护交点: **500** thousand document-maintenance units. 500是支持预算，不是模型batchlimit、quota、SLA或price。

没有模型/API/job/SQLbench执行、真实文档/数据上传；accuracy/latency/tokens/nativecost/sourcequality/region/currentrights均未验证。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分batch与交互SLA/sourcepurpose
- [ ] Doc/license/version/task/expectedIDs
- [ ] NativeAPI/model/region/queue独立核
- [ ] Adapter参数/输入输出schema
- [ ] 乱序/duplicate/extra/missing/error/HOLD
- [ ] Jobterminal不代逐文档成功
- [ ] Schema/citations/currentread质量review
- [ ] 取消/重跑scope/idempotency/费用
- [ ] Approvedgold/发布/金融authority独立
- [ ] 全价含queue/model/DataAI/审计/人工/双跑

### Synthetic adapter receipts / 合成adapter回执

合成normalizedadapter：5expected IDs，乱序4results中3success/1error，缺e→HOLD。是回执一致性例子，不是nativeAPI/model测试；validations只是声明，accuracy=null、publish/rerun=false。

| Case | State | Expected | Returned | Errors | Missing IDs |
| --- | --- | --- | --- | --- | --- |
| Five expected IDs, four unordered results, one error and one missing | hold | 5 | 4 | 1 | e |
| Complete declared artifact, still not model or publication approval | review-ready | 1 | 1 | 0 | none |
| All returned with an error needs review | review-required | 1 | 1 | 1 | none |
| Nonterminal job HOLDs | hold | 1 | 1 | 0 | none |

[Sealed declarations/results](enterprise-data-ai-20261226/financial-document-batch-and-questions/summary.json)

### 每日能力突破雷达（已核验与未核验分开）

FreshDatabricks12月23AI Functions/AsyncGA、Snowflakemultirowerrors、Googlebatch与BedrockConverse/InvokeModel边界已核。[J2–J8] AzureJune5页面24htarget/partial不当新模型全部支持；无12月26/27launch或模型bench。

### Sources / 来源

- **[J1] [Azure OpenAI batch](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/batch)** — FreshretrievalJune5page:Global/DataZoneBatch separatemodel/region/enqueuedquota,24hour targetnotexpiry,completedworkcharged,cancellationpartial,custom_id/outputnotinputorder. 50percentheadlinevsGlobalStandardnotfullprice/2026modelsassertion.; accessed 2026-12-27.
- **[J2] [Databricks AI Functions](https://docs.databricks.com/aws/en/large-language-models/ai-functions)** — FreshDecember23:querycompute/modelinferencebilling separate,ClassicSQLunsupported/runtimechangeupcoming,taskfunctions/ai_query/asyninterfaces differ. Notallfunctionsbatchsupported.; accessed 2026-12-27.
- **[J3] [Databricks Asynchronous API](https://docs.databricks.com/api/ai-functions/v1/batch)** — FreshGAendpoints:specifiedfunctions/UCvolumeJSONL/custom_id/body-vsparams/inputlimits/noinlinebinary,COMPLETEDcancontainfailedrequests,FAILEDnooutput_ref,service nofailedrequestretry. No APIexecuted.; accessed 2026-12-27.
- **[J4] [Snowflake AI_COMPLETE](https://docs.snowflake.com/en/sql-reference/functions/ai_complete)** — Fresh:models/inputinterfaces/role differ,defaultrowerrorNULLdoesn'tpreventquerycompletion;return_error_details yieldsvalue/error. Notallrowscompleteorerrorsfree.; accessed 2026-12-27.
- **[J5] [Snowflake structured outputs](https://docs.snowflake.com/en/sql-reference/functions/ai_complete-structured-outputs)** — Freshschema/SQLtypeliteral/modeledinput/type constraints,OpenAIadditionalProperties/required rules. Schemaconformance notbusinessfacts/citations correctness.; accessed 2026-12-27.
- **[J6] [Google batch from Cloud Storage](https://docs.cloud.google.com/gemini/platform/models/consumption-options/batch-inference/new-job-from-cloud-storage)** — Freshfullfetch:JSONL/model/resource/serviceagent/outputs toGCS/BQ,outputdataset jobregionmatches,model/global/tuned constraints. Nativepayloadnotuniversalcustom_id;guessedmonitor404unused.; accessed 2026-12-27.
- **[J7] [Bedrock batch](https://docs.aws.amazon.com/bedrock/latest/userguide/batch-inference.html)** — FreshInvokeModel/Converse/batchnotprovisioned,ConversetoolConfigunsupportedvsmodel-nativeInvokeModeltools,structuredoutputs/access/model/region separate. Notallbatch toolcallingimpossible.; accessed 2026-12-27.
- **[J8] [Bedrock output receipts](https://docs.aws.amazon.com/bedrock/latest/userguide/batch-inference-results.html)** — FreshrecordId/modelOutput orerror andmanifest counts;processedincludes successesanderrors,notmodelaccuracy. No jobrun oractualtokens/prices.; accessed 2026-12-27.
- **[J9] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshstructured/currentuser/read-only;notdirectPDF parsing,batchscheduler orfinancial/investmentauthority. Separategold/RAG/currentidentity.; accessed 2026-12-27.

> 面向投研资料运营、DataAI/LLM平台/identity与SRE；公开合同/合成回执，非投资建议或真实模型评测。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
