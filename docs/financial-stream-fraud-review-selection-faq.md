# 金融流式反欺诈选型 FAQ：秒级候选复核、状态恢复与付款授权必须分开

> [English](financial-stream-fraud-review-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/financial-stream-fraud-review/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/financial-stream-fraud-review/cards.zh-CN.html)
> 金融交易事件候选复核Data+AI参考/合成维护预算；无真实支付/PII/模型训练/准确率或cloudP95测量，不执行冻结、拒付、封号或法律判断。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先分付款在线决策与事件后候选复核**：前者需要获准权威支付/风控服务与真实整链SLA，DataAgent解释和OLAPdashboard不是默认拒付器。
- **StructuredStreamingRT与microbatch按场景核**：currentdirectRT是updatemode，Delta不是其source/sink；Lakeflow/compute/runtime另有矩阵，不套旧pipeline。[F3][F4]
- **SnowflakeTARGET_LAG最低60秒且best-effort**：是相对base的stalenesstarget，不是固定每60秒刷新或所有Snowflake秒级限制。[F5]
- **BigQueryCQ已支持部分stateful，AWScheckpoint也有restore条件**：不能沿用无JOIN惯性或把applicationexactlyonce等外部案件/支付只执行一次。[F6][F7]
- **Alert→受审case→权威结果→训练/指标反馈分开**：eventID/update/replay/watermark、当前权限/身份、未知数据HOLD；无获准labels/P95不填欺诈概率或收益。

## 🎯 客户与架构师 Q&A

### Q1: 金融客户说实时反欺诈，如何避免买错架构？

先确定是在付款返回前决策、事件后秒/分钟候选复核，还是日级风险分析；冻结业务期间/事件时间、当前状态/数据完整性、误拒/漏报/人工capacity、获准时延/恢复与实际authority。严格在线路径要专门当前operationaldecisionservice、规则/模型版本与权威支付receipt，任何streamengine都需真实整链验证；不能用dashboard/查询快或DataAgent回答代支付SLA。事后复核用流式候选→受审case→实际结果，铜银金保留版本/purpose；自然语言问数和policyRAG解释独立，不自动封号、拒付、下发金融动作。

### Q2: FabricEventhouse/DataAgent能承担当场交易批准吗？

Eventhouse适合stream/timebased分析与事件复核，SQLendpoint要OneLakeavailability/schemasync，输入/到达/查询/AI/case各段完整性与freshness不同。[F1] Suspend/wakeup与CapacityPlanner最低保活调度影响warm/cost，官网产品句不代整应用100%SLA或本研究P95。FabricAgent当前read-only、requestinguser/Purview与region/English/output限制，不触发Eventhousejobs/notebooks/写workflow。[F2] 可解释获准候选/指标/历史，不能把回答当模型判定或付款批准；实际支付/案件写回按权威服务与负责人批准。

### Q3: DatabricksRT模式是否直接让原DeltaLakehousepipeline更快？

不能直接套。当前directStructuredStreamingRTreference只支持update，不支持append/complete，Delta不是source/sink，foreachBatch/directserverlessjobs也不支持；Lakeflowclassic/serverless有独立requirements。[F4] Kafka/EventHubs等source/output与runtime/operator按具体表核。RTlongbatch边处理边输出，checkpoint/metrics在边界，长间隔增加failure replay/观测延迟；microbatch对秒/分钟分析和成本/恢复可能更合适。[F3] Update语义要映射稳定case/event/version与幂等receipts，不重复建案；官网100x/5ms不作customer成绩，不移除tenantpolicy求低时延。

### Q4: Snowflake与BigQuery的SQL持续管道是否都只适合分钟报表？

不能一概而论。Snowflake标准dynamic-tableTARGET_LAG最低60秒，best-effortstalenesstarget、非固定refreshclock，DOWNSTREAM没有真正consumer不会autorefresh；不能据此声称所有Snowflakepath都是60秒。[F5] BigQuerycurrentCQ已支持部分statefulJOIN/aggregate/window，APPENDS与CHANGES有具体input/output条件；CONTINUOUSreservation、jobruntime2dayuser/150dayserviceaccount和restart/highwater/SQL限制要核。[F6] Googlefullfetch失败，只有官方search证据，不填实测能力/价格/客户SLA；若业务strict在线或unsupportedops，另选获准stream/operational路径并PoC。

### Q5: AWSFlinkcheckpoint/“exactlyonce”能保证支付或案件一次吗？

Enabledcheckpoint恢复applicationstate，snapshots/restore配置在updates/scaling/maintenance有具体条件；enhanced与legacy版本/owner/region范围也不同。[F7] 不能从applicationprocessing语义推全部Kafka/DB/CRM/支付sink在业务意义仅执行一次。获准sourceeventID、updateversion、stablecaseID、externalreceipt、replay/duplicate/late/cancel/reversal与outage分开核；幂等业务写由权威service保持，analysis/LLM不直接操作付款。Defaultcheckpointinterval不是整链alertP95或customerRTO，风险model/data/currentrights也不在checkpoint里自动得到认证。

### Q6: 如何做五平台PoC、指标与TCO，不误报反诈效果？

用获准synthetic/脱敏受控事件测试重复/update/late/reversal、currentmember/tenant/role、sourceoutage/backfill/checkpoint/caseReceipt与model/citation版本，真实labelspurpose/治理另审。[F8] 训练按当时可用features/PIT/结果标签，不泄漏未来确认结果；审核队列、FPR/recall/calibration/业务损失与整链P95要真实明确分母/截止/版本，本研究保持未知。AI只解释允许的证据，不给真实欺诈概率或自动处置。TCO含stream/state/snapshots/ingest/网络/case支持/BI/AI/审计、warm容量与replay，210千候选只是合成维护交点。

## 🧭 架构、决策树与时序

交易authority与analysis分离；获准事件→铜银quality/state/update→版本化候选→受审case/权威receipt→gold/model反馈，DataAgent/RAG只读解释当前允许证据。

```mermaid
flowchart TD
 A[金融实时反诈需求] --> B{付款返回前的决策?}
 B -->|是| O[获准operationalservice/authority/整链SLA]
 B -->|否| C[事件后候选复核/分析时效合同]
 C --> S[NativeRT/microbatch/DT/CQ/Flink支持矩阵]
 S --> Q[ID/time/update/state/replay/currentrights]
 Q --> V{完整性/候选/receipt证据已获准?}
 V -->|否| H[HOLD不补零或自动处置]
 V -->|是| R[受审case/权威结果]
 R --> G[Gold/labels/PIT与只读解释]
 O --> T[真实PoC;不以nativeheadline代SLA]
 T --> G
```

```mermaid
flowchart LR
 P[Authoritypayments] --> E[Approvedevents]
 E --> Q[Bronze/silverquality IDs time updates]
 Q --> S[Native stream/state/modelversion]
 S --> C[Candidate/case review]
 C --> R[Approvedauthority receipts]
 R --> G[Gold/labels/PIT]
 G --> A[Read-onlyAgent/BI/policyRAG]
 I[Currentidentity/purpose/policy] -.-> C
 I -.-> A
 X[Checkpoint/replay/idempotency] -.-> S
 X -.-> C
 A --> N[No automaticfinancialcommands]
```

```mermaid
sequenceDiagram
 participant P as Authoritysource
 participant S as Streamowner
 participant C as Casereviewer
 participant A as ReadonlyAgent
 P-->>S: Approvedevent ID/time/version
 S-->>C: Candidate/state/quality orHOLD
 C->>C: Currentrights/evidence/approval
 C-->>P: Separatelyapprovedauthorityrequest
 P-->>C: Actualreceipt/outcome
 C-->>A: Allowedcase/labels/version
 Note over P,A: No measuredP95/fraudprobability orLLMpaymentauthority
```

![反诈候选：事件状态、复核与金融authority分开](enterprise-data-ai-20261225/financial-stream-fraud-review/architecture.zh-CN.svg)

**在线付款服务与候选复核/Analytics/AI不同；native时效/state/output与currentpolicy/case/authority逐段验收。**

## 📊 平台与架构选型矩阵

| 平台路径 | Native时效/状态 | 处理边界 | AI/权限 | PoC/authority | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [F1][F2] | Streaming/KQL；warm/suspend | OneLake/schema/SQL不同 | Readonly/currentuser/region | Case/完整时效/receipt | Capacity/ingest/BI/AI/人审 |
| Databricks [F3][F4] | RT vsmicrobatch/replay | Directupdate/noDelta；Lakeflow不同 | Currenttenant/model/citation | Update/duplicate/runtime/sink | Dedicated/warm/state/replay |
| Snowflake [F5] | DT60s best-efforttarget | Notclock/DOWNSTREAMconsumer | Currentrole/Cortex/semantic | Actualstaleness/othernativepaths | Refresh/warehouse/AI/人审 |
| BigQuery [F6] | CQsome stateful/joblimits | Eligibleinput/SQL/output/reservation | Currentaudience/Agent/BI | Fullnative/restart/highwater待PoC | Slots/stream/network/AI |
| AWS [F7] | Checkpoint/restoreapplication | Notallbusinesssink exactlyonce | CurrentIAM/source/AIscope | Replay/caseid/authorityreceipts | KPU/state/snapshot/network |

不是五平台最快反诈、准确率/金融资格或nativebillingunit等价排名。严格在线与秒/分钟复核按客户合同独立PoC。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N千候选维护；定制复核协同A=4800+60N，整合case支持B=13200+20N。不是事件吞吐、误报损失、模型或native价格。

`A = 4800 + volume × 60; B = 13200 + volume × 20`

| 千候选维护N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 7,800 | 14,200 |
| 210 | 17,400 | 17,400 |
| 400 | 28,800 | 21,200 |

合成候选维护交点: **210** thousand candidate-maintenance units. 210只是维护算术；不是fraudthreshold、SLA或模型/客户真实价格。

未运行cloudstream/model或处理真实金融数据；整链P95、FPR/recall/损失、source/labels/currentrights/支付authority与恢复均待客户获准PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分在线支付与事后复核/日分析
- [ ] 冻结purpose/eventID/time/update/reversal合同
- [ ] 按nativeRT/DT/CQ/Flink版本矩阵核
- [ ] Currenttenant/role/model/citation/labelPIT核
- [ ] Late/duplicate/backfill/replay/state测试
- [ ] Externalcase/authority幂等receipts核
- [ ] Unknown/stale/partialHOLD不补概率
- [ ] 只读Agent不拒付/冻结/封号
- [ ] 真实P95与模型分母/截止/版本待PoC
- [ ] 补warm/state/snapshot/replay/人审AI全价

### 每日能力突破雷达（已核验与未核验分开）

DatabricksdirectRT12月16矩阵与旧Delta/foreachBatch惯性不同；BigQuery12月10officialsearch已有部分stateful；Snowflake60s best-efforttarget与AWScheckpointscope已核。[F4–F7] 无12月25/26launch或本研究实时/反诈成绩。

### Sources / 来源

- **[F1] [Fabric Eventhouse](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse)** — Fetched November8:streaming/timebasedanalytics,OneLake/schemaSQLendpoint prerequisites,capacitywarm/suspend/schedule;notpayment/wholeapp SLA ormeasuredscore. Do notuse100percent uptime phrasing asfullservice SLA.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F2] [Fabric Data Agent read-only](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched December11:read-only SQL/DAX/KQL,currentuser/Purview,notEventhouse jobs/actions;English/region/25row-column limits. Notfraudprobability/transactionauthority.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F3] [Databricks real-time mode concepts](https://learn.microsoft.com/en-us/azure/databricks/structured-streaming/real-time/concepts)** — Fetched October13:operationalRTvsanalyticalmicrobatch,checkpoint/metric frequency anddedicatedresource/replaytradeoffs. Vendorupto100x/aslow5ms notusedasbenchmark orcustomer SLA.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F4] [Databricks direct RT reference](https://learn.microsoft.com/en-us/azure/databricks/structured-streaming/real-time/reference)** — Fetched December16:directRTupdatemodeonly,noDelta source/sink,noforeachBatch/directserverlessjobs;Lakeflowpaths differ,source/sink/runtime/operator matrix. No automaticcase/transaction exactlyonce.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F5] [Snowflake dynamic-table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Fetched:minimum60seconds,best-effortstaleness target notrefreshinterval;DOWNSTREAM withoutrealconsumer doesn'tautorefresh. NotallSnowflake latency orcustomstreaming constraint.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F6] [BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Currentofficialsearch December10:some statefulJOIN/aggregations/windows,APPENDS/CHANGES scopes,2dayuser/150dayserviceacct jobruntime,CONTINUOUSreservation andinput/output limits. FullGooglepage transportfailed,notPoC/performance.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F7] [AWS Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Fetched:enabledcheckpoints/applicationrestore snapshots/processing semantics,snapshots/types/sameaccountregion/versions differ. Appstateexactlyonce notall externalbusinesswrites;no realFlinkpayments orfailuretest.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F8] [Privacy engineering planning](https://doi.org/10.6028/NIST.IR.8062)** — NISTlifecycle/purposeengineering reference,notlegal/financial/clinicaladvice orautomatichigh-impactdecision authorization.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向金融/保险风险、DataAI、identity/privacy与SRE候选复核评审；公开参考/合成预算，无真实支付或模型认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
