# 银行实时反欺诈架构 FAQ：交易权威、特征时点、风险线索与人工复核分层

> [English](banking-risk-streams-and-review-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/banking-risk-streams-and-review/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/banking-risk-streams-and-review/cards.zh-CN.html)
> 风险线索/调查经营数据的 Data+ML 参考与合成预算；没有真实交易/客户、模型训练推理、欺诈率/收益测量或冻结/拒付/授信动作。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **交易授权留在受审权威系统**：事件流/feature/模型输出是线索，缺输入/模型timeout不默认为低风险或自动放行/拒付。
- **先固定特征时点与版本，再考虑低延迟**：entity/event/available time、PIT训练/online latest、labels、修正、source完整与age都需批准。[A4][A8][A10]
- **五平台数据/模型/调查路径分开**：Fabric+AzureML、UC/Serving、Snowflakefeature/model、BQ/Dataflow+model、AWSFlink/SageMaker按原生合同验。[A1–A11]
- **Exactly-once/greenendpoint不等风险正确或副作用一次**：pipelinecommit、queryvisibility、caseid/idempotent分发、currentrights/审核与实际资金动作不同。
- **不要为新客户默认选legacyFraudDetector**：官方已不向新客户开放；替代平台本身也不提供本研究已验证的银行模型/SLA。[A9]

## 🎯 客户与架构师 Q&A

### Q1: 实时反欺诈“闭环”应怎样防止DataAgent越过交易authority？

把交易授权/资金控制、风险线索、调查证据和处置审批分开。OLTP受审交易服务保权威；capture/retainedevents→silveridentity/quality→versionedfeatures/model→case线索与currentrights调查界面，goldSQL/合同policyRAG用于解释/出处。研究不自动冻结、拒付、授信或付款；高影响决策走客户正式policy/审核/审计流程。缺source、过期feature、modeltimeout/错误需明确状态与获准fallback，不能填risk0或用LLM随意判“安全”。

### Q2: Feature Store和训练PIT怎样防止只看最新值的误读？

冻结客户批准entity/key、event/arrival/availabletime、交易状态/期间、feature/label/模型/规则版本、迟到/纠正/删除与sourcecomplete。PIT训练取标签当时可用特征，online latest对应当前服务，exacttimestamp/history与ASOF不同，NULL不能随意skip到旧值或默认0。[A4][A8][A10] Featuredefinition一致不保证materialize/publish/window完整或风险质量；inputoverride需可信caller与受审allowlist。模型输出是未自动授权线索，source权利/consent、财务资格和审核另验。

### Q3: Microsoft与Databricks的集成选择边界是什么？

Azure示例是generatedTelco/stream/BI，不是银行欺诈标签、模型效果或SLA；不能复制demo宽manage-key到production。[A1] FabricEventstreams处理路由与AzureMLmanagedonlineendpoint的model/scoring/environment/auth/deployment/network/监控是不同层，Kubernetes自管责任又不同。[A2][A11] DatabricksModelServing需自己的MLflowmodel、runtime/limits/regions/onlinefeatures与trace；LLMs/外部模型另有入口。[A3] Automaticlookup不代inputs可信/featurecoverage或模型质量，scale-to-zero/cold、超时、版本路由与业务fallback要测。[A4] Existing平台/团队可优先，但不能把一体化当已验证银行模型。

### Q4: Snowflake与Google/AWS怎样处理riskfeatures、stream与legacy服务？

SnowflakeonlinePostgres featureview与batch/stream/realtime、refresh/targetlag、producerconsumerroles、cloud/HA/持续费用不同；feature读取与model/investigation证据不是一个SLA。[A5] GoogleDataflow内部committedoutputs不保证晚到完整/所有sink副作用，BQgold/model服务与currentrights分别验。[A6] AWSManagedFlink checkpoint/snapshot与SageMakeronline latest/offlinehistory/IDs/ingest不同；source时点/label/model/latency仍由客户PoC。[A7][A8] FraudDetector2025-11-7起不开放新客户，不把旧名称当新方案默认，也不把SageMaker/其他平台存在当银行风险模型已认证。[A9]

### Q5: 风险线索解释、实时调用与人工review如何保留一致证据？

定义trustedrequest/caseID、sourcepositions/feature/model/policyversions、currentreader与合法purpose、nativeerrors/freshness/coverage、审批owner与审计。Eventduplicate/replay与case派发采用受审幂等语义，不能让重放重复执行资金动作。RAG只读policy/资料出处，SQL核结构化facts，不把说明文本当权威阈值或LLM自行改规则。Pipeline日志、ACK、checkpoint、endpointready不是commit/完整/风险正确；外部sideeffects条件需独立验证。[A6][A7] 缺必要证据HOLD，reader/ETL/modelpublisher隔离、cache/revoke/metadata/retention另核。

### Q6: 售前PoC/TCO怎样写，而不是造accuracy/ROI？

用获准synthetic/脱敏案例核source/identity/时点、PIT/labels/featureversions、NULL/expired/late/corrections、duplicate/replay、model/inputs/schema、timeout/cold/mirror/rollback、sink/caseid/currentroles、解释出处/审批/审计。模型质量、误报漏报、业务收益/损失、端到端P50/P95/P99与处置authority分别需实际封存，本研究全部未测。合成A14500+45N/B34500+5N在N500千risk-workload支持单元各37000，非nativeprice、欺诈率或收益。全价包括bus/loghistory、features/model/onlinebaseline、query/BI/RAG、网络/审计/调查人力/迁移，资金动作独立。

## 🧭 架构、决策树与时序

Authorizedtransactionservice→retainedriskfacts→versionedfeatures/model→case/evidence/currentrights→humanpolicyreview；风险线索与资金authority独立。

```mermaid
flowchart TD
 A[Realtimefraudsignals] --> S[Source/identity/time/version合同]
 S --> F{Inputs/feature/model有效?}
 F -->|否或未知| H[HOLD;不risk0]
 F -->|是| M[受审model/rule线索]
 M --> C[CaseID/证据/reader/policy]
 C --> R{Customerreview/authority闭合?}
 R -->|否| H
 R -->|是| P[权威系统按正式policy处置]
 M -.-> N[LLM不改规则/自动资金动作]
```

```mermaid
flowchart LR
 T[Authorizedtransactionservice] --> E[Retainedriskfacts]
 E --> F[Versionedfeatures]
 F --> M[Approvedmodelsignals]
 M --> C[Cases/evidence]
 G[CanonicalgoldSQL] --> C
 D[Approvedpolicydocs/RAG] --> C
 I[Currentreader/policy] -.-> C
 C --> R[Humanreview/audit]
 R -.-> T
```

```mermaid
sequenceDiagram
 participant T as Transactionservice
 participant F as Features
 participant M as Model
 participant R as Reviewer
 T->>F: Authorizedfacts/keys/time
 F-->>M: Features/age/version/error
 M-->>R: Signal/unknown/evidence
 R-->>T: Formalpolicy/authorityonly
 Note over T,R: Model/RAGsignalsnotfinancialauthorization
```

![实时反欺诈：feature、线索、review与交易authority](enterprise-data-ai-20261226/banking-risk-streams-and-review/architecture.zh-CN.svg)

**Transactionauthority、capture/commit、features时点、model线索、SQL/RAG/currentrights、review与资金sideeffect不同。**

## 📊 平台与架构选型矩阵

| 组合 | Data/features | 模型/证据 | 限制/运营 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Microsoft [A1][A2][A11] | Events/gold/featurelayer | OwnAzureML+SQL/RAG | Auth/network/deployment | Inputs/coverage/timeout | CU/model/query/review |
| Databricks [A3][A4][A10] | UC/PIT/onlinefeatures | OwnMLflow/Serving | Lookup/override/cold | Label/time/roles | Compute/store/AI/review |
| Snowflake [A5] | Gold/onlinePostgres | Approvedmodel/SQL/RAG | Cloud/lag/HA/billing | Feature/model/rights | Store/query/model/review |
| Google [A6] | Dataflow/BQfeatures | Ownmodel/SQL/RAG | Late/sinksideeffects | Complete/cases/roles | Process/store/model/review |
| AWS [A7–A9] | Flink/latest/history | SageMaker/custompath | Recovery/legacyavailability | Versions/errors/authority | KPU/store/model/review |

不是accuracy/fraudloss/latency榜；Data+ML平台不提供本研究已验证的银行模型或自动资金authority。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千risk-workload支持单元；A14500+45N/B34500+5N，500时各37000。非nativeprice/风险/ROI。

`A = 14500 + volume × 45; B = 34500 + volume × 5`

| 千风险workload支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 19,000 | 35,000 |
| 500 | 37,000 | 37,000 |
| 1,000 | 59,500 | 39,500 |

合成风险pipeline支持交点: **500** thousand risk-workload support units. 500不证明模型质量、端到端SLA、资金资格或nativeprice。

未跑真实transactions/models/features/冻结拒付/调查处置；质量/时效/权限/policy/region/报价须客户PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Transactionauthority/合法purpose
- [ ] Source/entity/event/availabletime
- [ ] PIT/labels/features/model版本
- [ ] NULL/expired/late/corrections
- [ ] Trustedinputs/override/模型边界
- [ ] Timeout/cold/rollback/fallback审批
- [ ] CaseID/duplicate/replay/sink
- [ ] Currentreader/SQL/RAG证据
- [ ] Policy/审核/审计/retention
- [ ] 质量/费用/时效与资金动作独立

### 每日能力突破雷达（已核验与未核验分开）

FreshAzureendpoint/示例scope、DBX12月23ownmodel/features、Snowflakeonline/PIT、Dataflow/Flink语义，AWSlegacy2025-11-7closednewcustomer已核。[A1–A11] 不是当天launch/风险或性能bench。

### Sources / 来源

- **[A1] [Azure streaming fraud tutorial](https://learn.microsoft.com/en-us/azure/stream-analytics/stream-analytics-real-time-fraud-detection)** — FreshOctober13generatedTelco/EventHubs/StreamAnalytics/BI demonstration,notbanklabels/modelquality/SLA;samplemanage-keynotproductionleastprivilege.; accessed 2026-12-27.
- **[A2] [Azure ML online endpoints](https://learn.microsoft.com/en-us/azure/machine-learning/concept-endpoints-online?view=azureml-api-2)** — FreshmanagedvKubernetes/auth/endpointdeployment/scoring/env/network/monitor/cost/trafficmirroring;notbuilt-infraudlogic orcompletefinancialapproval.; accessed 2026-12-27.
- **[A3] [Databricks Model Serving](https://docs.databricks.com/aws/en/machine-learning/model-serving/)** — FreshDecember23ownMLmodels/MLflow/serverless/onlinefeatures/monitoring/limits/scalezero;notallLLMs/customriskmodelsameprotocol orquality.; accessed 2026-12-27.
- **[A4] [Databricks feature lookup](https://docs.databricks.com/aws/en/machine-learning/feature-store/automatic-feature-lookup)** — Freshloggedmodel/featuretypes/readcredentials/requestoverride/inferencetraces;notuntrustedcallerinputsorfinancialtruth.; accessed 2026-12-27.
- **[A5] [Snowflake online Feature Store](https://docs.snowflake.com/en/developer-guide/snowflake-ml/feature-store/online-feature-store)** — FreshPostgres/batchstreamrealtime/refreshsync/roles/cloud/GA/billing/HA;vendorP50notreproduced orriskcorrectness.; accessed 2026-12-27.
- **[A6] [Dataflow exactly-once](https://docs.cloud.google.com/dataflow/docs/concepts/exactly-once)** — Freshfullpageinternalresults/lateincomplete/external effects/logsnotcommit;notend-to-endfinancialonce.; accessed 2026-12-27.
- **[A7] [Managed Flink recovery](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Freshcheckpoints/snapshots/config/updates-scaling semantics;notcomplete riskfeatures/businesssideeffects.; accessed 2026-12-27.
- **[A8] [SageMaker feature concepts](https://docs.aws.amazon.com/sagemaker/latest/dg/feature-store-concepts.html)** — Freshonline latestEventTime/offlinehistory/IDs/schema/ingest;nottraining-timeoravailabilityproof.; accessed 2026-12-27.
- **[A9] [Amazon Fraud Detector availability](https://docs.aws.amazon.com/frauddetector/latest/ug/what-is-frauddetector.html)** — FreshnoNewCustomersasofNovember7_2025/existingserviceMLdescription;notrecommendnewdeploymentormodelsbenchmark.; accessed 2026-12-27.
- **[A10] [Databricks PIT](https://docs.databricks.com/aws/en/machine-learning/feature-store/time-series)** — FreshPIT/labeltimestamp/notDeltaTimeTravel/noNULLskip/latestvexact;notfuturedata/usecorrectnessguarantee.; accessed 2026-12-27.
- **[A11] [Fabric Eventstreams](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/event-streams/overview)** — FreshDecember24managedprotocols/capture-transform-route/Previewlimits/CU;notbanktransactionauthority orfraudquality.; accessed 2026-12-27.

> 银行Data/ML/平台/风险运营/identity/policyowner评审；公开/synthetic，无客户数据/金融处置或投资建议。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
