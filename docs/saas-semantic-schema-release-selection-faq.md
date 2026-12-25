# SaaS订阅指标上线选型 FAQ：schema兼容、业务口径与Agent默认版本不是同一个发布

> [English](saas-semantic-schema-release-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/saas-semantic-schema-release/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/saas-semantic-schema-release/cards.zh-CN.html)
> SaaS订阅/留存指标版本参考与合成运维预算；未修改真实tables/Agent或执行部署/回滚，不保证零停机或native指标准确率。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **只加可空字段且业务含义不变，仍要核旧consumer与数据完整性**：新字段NULL不是0，读写/stream/cache/权限兼容要验，不从DDL成功推全客户正常。
- **付费用户/活跃订阅/期间/退款口径变更应明确新metric/gold版本**：保留旧消费者合同与可核对历史，不用同列名静默替换业务含义。
- **Fabricdeploy复制metadata而非数据/完整权限**：initialrefresh、gateway/ownership、roleassignments/credentials、stageindex autobinding分别核，PreviewUI不是全部ALM成熟。[V1][V2]
- **Databricksreaderstreams/schema/history与SnowflakeLIVE/defaultalias不同**：Schema更新可终止streams/旧row不重算；AgentinitialV1-only无版本请求可用LIVE，配置immutable不冻结data/RLS。[V3–V6]
- **五平台数据/语义/Agent/cache/identity与rollback各有scope**：BigQueryschema、Athena读schema、GlueMV版本不自动同步全部客户。先受审contract/canary再推广，不从green上线认证零停机。[V7–V9]

## 🎯 客户与架构师 Q&A

### Q1: SaaS“付费用户”从曾付款改成期末有效订阅，为什么不能只改一个SQL表达式？

这是业务含义、期间与denominator变化，不只是schema格式。先冻结新旧定义/退款/取消/续费与source截止，给metric/gold/semantic/Agent明确版本并保留老consumer合同。相同字段名静默变含义会让历史dashboard、缓存、报表和聊天混用。用获准固定cohort/期间对比canonicalqueries与说明，定义迁移/异议窗口；模型解释不代替业务批准。本文不判断哪种定义正确，也不运行实际客户数据。

### Q2: 新增列或auto schema evolution为什么还会影响流与历史指标？

Databricks当前schemaupdate与并发writers冲突，可终止readingstreams；新列旧rows为NULL，不是自动回填正确值。[V3] Streamingtablequery修改不重算历史row，staticdimension变化也不重算旧join。[V4] Nullable/type/rename/columnmapping、producer/consumer兼容与checkpoint/retention要核；明确per-write配置，不用globalautoMerge掩盖全部变化。需要backfill/correction时先审核source范围和单writer，不以metadata列消失认证物理数据已删除。

### Q3: Fabricpipeline显示部署成功，为何prod权限/连接/数据还是不同？

Deployment主要拷metadata，初次stage需要refresh与gatewaymapping；deployuser会成为克隆semanticmodelowner、新workspaceadmin，prodcurrentidentity须复核。[V1] 现有target内容overwrite可保持ID/URL/permissions，但data/roleassignments/schedules/credentials等不复制；不能把dev访问当prod授权。跨pipelineautobind按stageposition且stagecount匹配，不按“Test/Prod”名字，参数rule还可能改变binding。Agentsemanticconfig/templates为Preview，PrepAI import切active配置且verifiedanswers不导入，后续模型改动不自动更新Agent。[V2] Data/semantics/permissions/Agent各验收。

### Q4: SnowflakeAgentnamedversion是不是永远稳定的历史答案，未指定版本是否一定immutable？

Namedversion冻结Agentconfig，不冻结underlyingdata/schema/currentroles，也不认证metric或citation。[V5][V6] Initial CREATE/CREATE OR REPLACE只有VERSION$1和LIVE时，无版本请求走LIVE；即便DEFAULTshortcut是VERSION$1也不同。出现更晚committedversion后无版本请求走DEFAULT；默认通常latestcommitted，aliases可改变，因此prod应明确pin/alias与受审promote。不要在生产重复CREATE OR REPLACE把版本重置；回退configalias不自动undo数据迁移、已导出答案或schema/权限变化。

### Q5: BigQuery与AWS为什么不能把schema操作当所有consumer升级？

BigQuery官方搜索验证addition/mode/nestedRECORD与inlineschema限制，nullable字段不是历史完整或全部app兼容，本班未做实际Google部署。[V7] Athena是schema-on-read，metadata不rewrite原数据，CSV/Parquet/ORC等按name/ordinal和partitionproperties有不同兼容性，不能因查询跑过一次就认证旧fields/顺序。[V8] Glue5.1+与6.1能力不同，6.1replaceMVdefinition可fullrefresh并保name/grants，systemmanagedMV不支持schemaevolution。[V9] Producerdata、MV/gold、BI/Agent、缓存/导出与currentidentity分别列出依赖，不用单个nativefeature当整条SaaS发布。

### Q6: 怎样做可控发布/回退，TCO评审避免遗漏什么？

区分schema-compatible与semantic-breaking，记录data/source/schema/metric/Agent/model/connection/policy的确切版本，逐tenant/cohort/canonicalquery测unknown/NULL、missingcolumns、history、模板参数、role正负访问和cache/export。保持oldcontract与singleactivewriter，先canary/影子对比，经批准promote，回退要核持久data/backfill/checkpoint与已发结果，不能只换alias。成本含dualrun/backfill、streamrestart/fullrefresh、query/BI/AI、存储/cache、identity/审计/支持和客户迁移。A/B200consumer只是合成维护预算，没有zero-downtime或native模型验证。

## 🧭 架构、决策树与时序

SaaSproducer数据与schema/语义分层；旧/新gold、BI/Agent与cache保明确合同/版本，currentidentity独立。影子/canary对比后受审promote，单writer与数据回退不由configalias自动完成。

```mermaid
flowchart TD
 A[SaaS订阅/留存指标升级] --> B[冻结旧/新metric合同与currenttenant]
 B --> C{仅兼容schema改变?}
 C -->|是| S[Producer/consumer nullable type stream检查]
 C -->|否| V[新gold/semantic/Agent明确版本]
 S --> H[History/backfill/checkpoint与cache/export]
 V --> H
 H --> P[Pin消费者/默认Agent版本和currentroles]
 P --> R{Canonicalquery/tenant/canary证据齐?}
 R -->|否| X[HOLD;不补0不静默覆盖]
 R -->|是| G[批准promote与单activewriter]
 G --> D[Rollback数据/配置/已发结果分别计划]
```

```mermaid
flowchart LR
 B[Approved old/new metric definitions] --> D[Producer/schema compatibility]
 D --> O[Old gold/consumer contract]
 D --> N[New gold/backfill/versions]
 O --> C[BI Agent cache consumers]
 N --> C
 C --> T[Canonical queries/current tenant tests]
 T --> R[Approved canary/promote]
 R --> A[Explicit production version/alias]
 P[Identity policy sourceperiod history checkpoint] -.-> D
 P -.-> T
 A --> K[Separate data/config rollback and correction]
```

```mermaid
sequenceDiagram
 participant B as SaaS metric owner
 participant D as Data pipeline
 participant A as BI/Agent consumer
 participant T as Release tester
 participant R as Reviewer
 B->>D: Approved old/new definition/version
 D-->>A: Compatible old/new gold contract
 A-->>T: Actual version/query/cache/role evidence
 T-->>R: History/NULL/tenant/canary comparison
 R-->>A: Approved promote orHOLD
 Note over B,R: Config version/alias doesn't freeze data or undo migrated persistent state
```

![SaaS指标：数据/schema→语义/Agent→受审版本发布](enterprise-data-ai-20261225/saas-semantic-schema-release/architecture.zh-CN.svg)

**Schema、业务语义、source历史、Agent默认版本、current权限与回滚不同；本研究不修改生产数据或承诺零停机。**

## 📊 平台与架构选型矩阵

| 平台 | Schema/数据 | 语义/consumer | 身份/版本 | 发布/回退 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [V1][V2] | Metadata复制≠data；refresh/gateway | PBI/Agentconfig与PrepAI不同 | Targetpermissions/roleassignments/currentowner独立 | Stageindex/bind/canary/数据回退 | Dualrun/fullrefresh/query/AI/迁移 |
| Databricks [V3][V4] | Schema冲突/stream终止；NULL/history | Oldrows/staticjoins不自动重算 | Per-write/version/currentUC | Backfill/checkpoint/consumer/单writer | Restart/recompute/storage/AI/治理 |
| Snowflake [V5][V6] | Data/schema不被Agentconfig冻结 | Semanticmetrics与LIVE/named/default | InitialV1-onlyunversioned走LIVE；currentroles | Explicitpin/alias；数据回退另核 | Data/refresh/query/Agent/审计 |
| BigQuery [V7] | Schema/mode/addition有界；实际待核 | Gold/MV/BI/Agent兼容另核 | Source/consumer/currentrole与版本 | Canonicalqueries/canary/backfill | Query/backfill/storage/AI/支持 |
| AWS [V8][V9] | Schemaonread≠rewrite；Glue版本不同 | MVreplace/fullrefresh与系统managed限制 | Name/grants保持不认证currenttenant | Format/partition/consumer/回退 | Refresh/storage/query/AI/迁移 |

不是五平台零停机、schema覆盖或nativeAgent准确率榜。平台ALM能帮助发布，但实际业务口径/currentidentity/历史/消费者必须验证。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N需迁移的SaaSconsumers；分散版本维护A=5200+80N，整合contract/canary维护B=17200+20N。只是假设支持，不是部署/回退/模型价格。

`A = 5200 + volume × 80; B = 17200 + volume × 20`

| 迁移consumer数N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 40 | 8,400 | 18,000 |
| 200 | 21,200 | 21,200 |
| 400 | 37,200 | 25,200 |

合成版本维护交点: **200** SaaS consumers. 200仅维护算术；不是零停机、schema兼容、modelaccuracy或真实价格阈值。

未修改生产schema/权限、运行deploy/backfill/rollback或测nativeSLA/Agent；无零停机证据，unknown/HOLD保留。


## 🛠️ 售前与生产落地 Checklist

- [ ] Old/newmetric meaning/grain/period批准
- [ ] 区分compatible与semantic-breaking变更
- [ ] Producer/readers/NULL/types/streams核
- [ ] Oldhistory/backfill/checkpoint/correction明确
- [ ] Gold/BI/Agent/cache/export版本绑定
- [ ] Currenttenant/owner/roleassignments独立验
- [ ] 显式Agentpin/default/alias且不resetprod
- [ ] Canonicalquery/tenantpositive-negative/canary证据
- [ ] Singlewriter/promote/rollback独立批准
- [ ] 补dualrun/restart/refresh/query/AI/客户迁移报价

### 每日能力突破雷达（已核验与未核验分开）

本班Databricks12月23说明schema终止readerstreams与newcolumnsNULL，不能以自动evolution当零停机。[V3] Snowflake当前initialV1/LIVE/default与Fabricstageindex/metadata-copy合同已核。[V1][V5] Glue6.1能力按版本限定；无12月25/26launch或本研究部署突破。[V9]

### Sources / 来源

- **[V1] [Fabric deployment process](https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/understand-the-deployment-process)** — Fetched:metadata notdata,initialrefresh/gatewaymapping/ownership;existingtargetID/URL/permissions retained,roleassignments/credentials/schedules notcopied. Autobindingcrosspipeline usesstageindex/samecount notdisplaynames;newUI/plansPreview.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V2] [Fabric Agent semantic configurations](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — Fetched:templates/configsPreview versusDAXGA;PrepAIimports switchactiveconfig/verifiedanswers excluded/lateredits notautosynced. Source schema selection isn'tpermissions.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V3] [Databricks schema evolution](https://docs.databricks.com/aws/en/tables/update-schema)** — Fetched December23:schemachanges conflictwriters/terminatestreamreaders;newcolumns existingrowsNULL;per-write evolution preferred,rename/type/drop have specificrequirements. Metadata dropdoesn'tphysicallyerasefiles.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V4] [Databricks streaming history](https://docs.databricks.com/aws/en/ldp/concepts/streaming-tables)** — Fetched December23:queryupdates don'treprocess oldrows,staticjoins don'trecompute dimensions;fullrefresh/source/history implications mustreview. Not zero-downtime semanticmigration.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V5] [Cortex Agent versioning](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-versioning)** — Fetched:LIVE mutable/named versions immutable/default aliases;initial VERSION$1-only unversioned traffic served LIVE;CREATE OR REPLACE resets initial state. Agent config snapshot isn't underlying data/schema/access snapshot.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V6] [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Fetched:logicalfacts/metrics/dimensions/relationships;Cortexreadsdefinitions/physicaldata,semanticview ismetadata. Businessrules/permissions/versionedconsumers separate.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V7] [BigQuery schema updates](https://docs.cloud.google.com/bigquery/docs/managing-table-schemas)** — Current officialsearch:nullable/repeatedaddition andinline schemamode/record restrictions,not arbitraryhistory rewriting. FullGoogleretrieval unavailable;actualdeploy/consumerbehavior nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V8] [Athena schema-on-read](https://docs.aws.amazon.com/athena/latest/ug/handling-schema-updates-chapter.html)** — Fetched:schemasappliedonread notrewritingdata;format/name-versus-ordinal andpartitionproperties differ. Tablealter success isn't metric/consumer compatibility.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[V9] [Glue materialized views](https://docs.aws.amazon.com/glue/latest/dg/materialized-views.html)** — Fetched:5.1+base,6.1specificincremental/replace/LFfeatures;replace definitionfullrefresh/name/grantsretained,systemmanaged schemaevolution unsupported. Not universalSQL/Agent migration.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向SaaS产品/指标、Data/AI、identity、SRE与客户成功负责人；公开参考/合成预算，不执行上线/回退或认证业务结果。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
