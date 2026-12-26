# 制造维护业务 Data+AI FAQ：事件、预测线索、工单审批与结果反馈是四层

> [English](manufacturing-maintenance-operations-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/manufacturing-maintenance-operations/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/manufacturing-maintenance-operations/cards.zh-CN.html)
> 维护工单/资产状态/班次/备件经营分析与合成预算；没有设备/员工/传感器数据、模型推理、设备控制、机械参数或维护安全/停机收益实测。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定维护业务合同**：asset/workorder/status/period、班次/备件/成本和sourceowner，预测只是受审计划线索，不自动控制设备。
- **批量PREDICT与online推理不是一个入口**：MLflow/signature/model版本、sourcefeatures/时点、currentreader与batch/endpoint责任分开。[A1–A6]
- **Endpointhealth不等维护模型正确**：logs/metrics/capture、delayedclosedworkorders/labels、drift与业务结果要不同证据。[A4–A9]
- **五平台数据/ML/CMMS组合需端到端验收**：sourcecontext、gold、model/BI与human审批和反馈，不能从一张referencegraph认证SLA/ROI。
- **未知source/过期context/modelerrorHOLD**：不默认健康/可用或自动创建执行工单，所有设备处置由受审维护系统与合格人员决定。

## 🎯 客户与架构师 Q&A

### Q1: 预测性维护研究怎样聚焦商业闭环而不落入机械/物理参数？

只研究Data+AI运营合同：asset/workorderID、状态/时间、计划窗口、备件可用性、批准班次/费用与实际完成结果，不写设备参数或控制方法。Copper保获准业务events/context，silver做keys/质量/时点，gold统一工单/成本/可用性口径，ML线索与SQL/RAG说明交给维护planner。正式工单审批、现场安全、设备操作与维修authority独立；预测输出不等已验证故障或安全指令。缺source/context/权限不当0或自动判健康，员工信息purpose/最小化也须批准。

### Q2: 实时events与dailycontext如何避免“看板实时等全部事实实时”？

Fabric参考把events与CMMS/班次/备件context结合，KQL/OneLake/ML/BI形成运营视图，但reference宣称subsecond/效果不是本研究SLA。[A1] 冻结event/arrival/as_of与context版本、asset/workorderkeys、sourcecomplete和late/corrections。实时event可能配旧班次/备件/费用；gold窗口/版本/currentreader要可审。Sourcecapture/streamcommit/query可见与业务可执行计划不同，不能因endpoint/eventstreamgreen认证资源已准备或现场安全。

### Q3: Fabric、AzureML与Databricks怎么划分batch/online/ML责任？

PREDICT是batch scoring，要求MLflow/signatures/支持flavors且不支持multitensor；input/outputmapping与生成notebook需要核，不是任意模型或realtimeHTTP服务。[A2] OnlineAzureML另有model/scoring/environment/deployment/auth/network/监控/费用，customer模型与CMMSapproval不由平台提供。[A3] DatabricksownMLflow/onlinefeatures/Serving/scalezero/limits与batch/dataflow不同。[A5] Existinglake/team可优先，但feature/model时点、schemas/roles、cold/timeout/rollback、RAG证据和plannerauthority各验，不以一体化代安全/质量认证。

### Q4: 模型监控怎样连接工单结果，而不是只看服务绿灯？

Databrickshealthmetrics、build/service logs与opt-inUCrequests/responses/traces不同；默认loglevel/retention/capture要核，endpoint正常不证明模型正确。[A4] SnowflakeRegistry管理modelversion/metadata/roles及warehouse/SPCSinference，部分MLFunctions/UI模型不是同API；registry里metric也需真实sealed评测来源。[A6] 维护labels通常等workorder完成/复核后形成，不能把未闭合工单当负例或把缺capture当无异常。计划/审批/执行结果与model/sourceversion关联，质量/drift/资源SLA与业务停机/成本结果单独分析，未经实验/证据不写收益。

### Q5: Google/AWS组成与legacy监控如何评审？

GoogleDataflow内部committedresults、晚到完整和sink副作用不同；BQgold/自有模型/CMMS流程、currentrights/retention与恢复分别验。[A7] AWSModelMonitor官方不开放新客户，existing功能/capture/modelquality限制不当新方案默认。[A8] 替代文档是自有account中open-sourceAIops/MLflow/Evidently+Quick/CloudWatch与customdata/threshold/delayedgroundtruth示例，需要适配/权限/运维，不能直接叫production-ready或本研究已验证。[A9] 这类组成仍须受审planner/CMMS与业务反馈，不自动订阅邮件、执行maintenance或控制设备。

### Q6: PoC/TCO怎样把模型、运营和设备authority分开？

用获准synthetic/脱敏businesscases核asset/workorderkeys、event/as_of/班次/备件/currentcontext、sourcecoverage/late、features/labels/模型/schemas/版本、batch-v-online/inputmapping、logs/capture/drift、closedworkorderlabels、currentreader/CMMS审批/反馈、cold/timeout/recovery。模型precision/业务误报漏报、query/inferenceP95、维护安全/可用性/停机成本与收益全部未测。合成A9000+24N/B22600+7N在N800千维护支持单元各28200，非nativeprice/ROI。全价含events/context/gold/model/BI/AI/备份审计/调查人力/迁移；设备authority不由DataAgent取得。

## 🧭 架构、决策树与时序

Approvedmaintenanceevents/context→goldfeature/workorderfacts→model线索/SQLRAG→humanplanner/CMMS审批→closedresults反馈；数据/模型质量与设备authority独立。

```mermaid
flowchart TD
 A[MaintenanceDataAI] --> B[Businesskeys/context/purpose]
 B --> V{Source/时点/labels/权限有效?}
 V -->|否或未知| H[HOLD;不猜健康]
 V -->|是| M[Batch/online/ownmodel合同]
 M --> Q[Signals/SQLRAG/evidence]
 Q --> P[Qualifiedplanner/CMMS审批]
 P --> R[Closedworkorder反馈]
 Q -.-> N[不自动设备控制/执行]
```

```mermaid
flowchart LR
 E[Approvedbusinessevents] --> G[Goldworkorderfacts]
 C[Shifts/parts/as_of] --> G
 G --> F[Versionedfeatures/model]
 F --> S[Reviewedsignals]
 G --> Q[SQL/RAGevidence]
 Q --> P[Planner/CMMSapproval]
 S --> P
 I[Currentrights/retention] -.-> P
 P --> R[Closedresults/labels]
 R -.-> F
```

```mermaid
sequenceDiagram
 participant D as Data
 participant M as Model
 participant P as Planner
 participant C as CMMS
 D->>M: Approvedfeatures/context/version
 M-->>P: Signal/unknown/evidence
 P->>C: Formalworkorderapproval
 C-->>P: Closedresults/review
 P-->>D: Approvedfeedback/labels
 Note over D,C: Predictionsnotdevicecontrolauthority
```

![维护业务：events、model、工单审批与结果反馈](enterprise-data-ai-20261226/manufacturing-maintenance-operations/architecture.zh-CN.svg)

**Events/context、features/model线索、endpointhealth/quality、工单审批/closedlabels、设备/现场authority不同。**

## 📊 平台与架构选型矩阵

| 组合 | Data/context | 模型/监控 | 业务反馈 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Microsoft [A1–A3] | Events/gold/CMMScontext | BatchPREDICT/onlineML | Planner/closedlabels | Signatures/as_of/roles | CU/model/BI/治理 |
| Databricks [A4][A5] | UC/features/versions | Serving/opt-incapture | Planner/qualitylabels | Healthvsquality/timeout | Compute/model/日志 |
| Snowflake [A6] | Gold/roles | Registry/warehouseSPCS | Planner/observability | API/model/version/labels | Query/model/审计 |
| Google [A7] | Dataflow/BQgold | Ownmodel/monitor | Planner/CMMS | Late/sinks/context | Process/store/model |
| AWS [A8][A9] | Lake/features | Legacy-v-replacements | Planner/delayedlabels | Availability/capture | Model/monitor/治理 |

不是设备/模型accuracy/安全/ROI榜；CMMS与合格人员authority在各组合中独立。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千维护支持单元；A9000+24N/B22600+7N，800时各28200。非nativeprice/安全/停机收益。

`A = 9000 + volume × 24; B = 22600 + volume × 7`

| 千维护支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 11,400 | 23,300 |
| 800 | 28,200 | 28,200 |
| 1,500 | 45,000 | 33,100 |

合成maintenance支持交点: **800** thousand maintenance-support units. 800不证明模型、设备健康、安全、ROI或nativeprice。

没有设备/人员/传感器/模型/native工单实测，未控制设备；业务quality/labels/rights/region/报价须qualifiedPoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Businesspurpose/asset/workorderowner
- [ ] Event/context/as_of/单位/keys
- [ ] Sources/late/quality/coverage
- [ ] Feature/label/model/signature版本
- [ ] Batch/online/inputmapping
- [ ] Endpointhealth/capture/quality分开
- [ ] Closedlabels/未成熟不负例
- [ ] Currentreader/planner/CMMSapproval
- [ ] Timeout/recovery/retention/审计
- [ ] 全价/无设备控制或安全认证

### 每日能力突破雷达（已核验与未核验分开）

FreshFabric11月30PREDICTbatch/签名与referencecontext、DBX12月23monitoring、SnowflakeRegistry、AWSModelMonitorclosednew/替代示例已核。[A1–A9] 不把reference性能或sampleproduction说成本研究结果。

### Sources / 来源

- **[A1] [Fabric maintenance architecture](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/architectures/predictive-maintenance)** — Freshreferenceevents/CMMS/shift/parts/context/KQL/ML/BI/notifiedtechnicians;vendorsubsecond/outcomesnotreproduced,noequipmentparamsorcontrolinstructionscopied.; accessed 2026-12-27.
- **[A2] [Fabric PREDICT](https://learn.microsoft.com/en-us/fabric/data-science/model-scoring-predict)** — FreshNovember30batch/MLflow/signatures/flavors/multi-tensorunsupported/mapinputoutput/notebookwizard;notrealtimeHTTPorvalidatedmaintenancemodel.; accessed 2026-12-27.
- **[A3] [Azure ML online endpoints](https://learn.microsoft.com/en-us/azure/machine-learning/concept-endpoints-online?view=azureml-api-2)** — Freshcustommodel/scoring/environment/deployment/auth/monitor/network/cost;notnativeworkorderapproval orphysicalcontrol.; accessed 2026-12-27.
- **[A4] [Databricks model monitoring](https://docs.databricks.com/aws/en/machine-learning/model-serving/monitor-diagnose-endpoints)** — FreshDecember23healthmetrics/buildservicelogs/opt-inUCrequests-responses-traces/retention/loglevels;endpointhealthnotqualityorclosedworkorderlabels.; accessed 2026-12-27.
- **[A5] [Databricks serving](https://docs.databricks.com/aws/en/machine-learning/model-serving/)** — FreshownMLflowmodels/serverless/onlinefeatures/scalezero/limits/metrics;notallLLMsorvalidatedmaintenancequality.; accessed 2026-12-27.
- **[A6] [Snowflake Model Registry](https://docs.snowflake.com/en/developer-guide/snowflake-ml/model-registry/overview)** — Freshversions/metrics/roles/warehouseSPCSinference/supportedmodels/MLfunctionsnotAPI/metadata;registryready notmodeltruth.; accessed 2026-12-27.
- **[A7] [Dataflow pipeline semantics](https://docs.cloud.google.com/dataflow/docs/concepts/exactly-once)** — Freshinternalcommit-vslate/sinksideeffects/logs;custommaintenancequery/model/CMMS authority separate.; accessed 2026-12-27.
- **[A8] [SageMaker monitor availability](https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor.html)** — Freshclosednewcustomers/existingonly/data-modeldrift/capture limitations;notnewcustomerdefault/labelscomplete.; accessed 2026-12-27.
- **[A9] [AWS monitoring replacements](https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor-availability-change.html)** — Freshopen-sourceAIops/MLflowEvidently/QuickCloudWatch/examples/customdatasets/delayedgroundtruth;notproductionqual/ROI/requiredemailenrollment.; accessed 2026-12-27.

> 制造运营/Data/ML/平台/maintenanceplanner/identity共同评审；不展开机械/物理参数或给设备操作建议。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
