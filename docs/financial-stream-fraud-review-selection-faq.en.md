# Financial stream review FAQ: candidates, state recovery and payment authority differ

> [中文](financial-stream-fraud-review-selection-faq.md) · [H5](enterprise-data-ai-20261225/financial-stream-fraud-review/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/financial-stream-fraud-review/cards.en.html)
> Public financial-eventreview design/synthetic maintenance.No realpayments/PII/models/accuracy/cloud P95, no freezes, declines, accountactions orlegaljudgments. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate before-payment decisions andpost-event review**: qualifiedoperational authority/fullSLA, not dashboard/Agent declines.
- **Qualify RT/microbatch**: directRTupdateonly, noDelta source/sink;Lakeflow/compute/runtime matrix differs. [F3][F4]
- **DTminimum60 seconds isbest-effortstaleness**: not refreshclock orallSnowflake latency. [F5]
- **CQ has some stateful;Flink restore hasconditions**: no oldnoJOIN assumption orapplicationstate asallbusinesswrites once. [F6][F7]
- **Alert → reviewcase → actualreceipt → labels differ**: IDs/updates/replay/currentrights;unknownHOLD.No untestedfraudprobabilities/benefits.

## 🎯 Customer and architect Q&A

### Q1: How scope real-time fraud before platform selection?

Distinguish before-payment decisions, post-event seconds/minutes review anddailyanalysis.Freeze eventtime/state/completeness, false-decline/miss/human-capacity, latency/recovery andauthority.Strictonline needsapproved operationalservices/rules/models/actualreceipts andfull PoCs.Anyengine must qualify;fastqueries/Agentanswers aren'tpaymentSLA.Post-event flows keepcandidate/review/outcome/goldversions withreadonlypolicyRAG, no automaticfinancialactions.

### Q2: Can Fabric Eventhouse/Agent approve currenttransactions?

Eventhouse supportsstream/timebasedreview;OneLake/schemasync/SQL andarrival/query/AI/casefreshness differ. [F1] Warm/suspend/minimums affectcost, not full100percentSLA ormeasuredP95.Agentread-only/currentuser/Purview/regions/language/output doesn'ttriggerjobs/notebooks/writes. [F2] Explain approvedcases/history, notfraudprobabilities/paymentapproval.Authorityservices ownactualwrites/receipts.

### Q3: Can RT just accelerate an existing Delta pipeline?

DirectRTreference isupdate-only, noDelta source/sink, foreachBatch ordirectserverlessjobs.Lakeflowpaths haveotherrequirements. [F4] Qualify Kafka/EventHubs/runtime/operators/sinks.RToutputswithinlongbatches;boundarycheckpoints/metrics changefailure replay/observability.Microbatch canfitseconds/minutes/cost/recovery. [F3] Updates needstableevent/case/version andidempotentreceipts, no duplicatecases.Vendor100x/5 ms isn'tcustomerbenchmark;keep tenantpolicy.

### Q4: Are Snowflake/BigQuery SQL pipelines both minute-only?

No.StandardDTminimum60 seconds isbest-effortstaleness, notclock;DOWNSTREAMwithnorealconsumerdoesn'tautorefresh, notallSnowflakepaths. [F5] CurrentCQsupportssomeJOIN/aggregate/windows withAPPENDS/CHANGES/input/output/job/reservation constraints and2/150dayruntime/restartscope. [F6] Googlefullfetchfailed;officialsearchisn't nativePoC/prices/SLA.Unsupported/strictonline needsotherapproved stream/operationalpath.

### Q5: Does checkpoint exactly-once mean one payment/case?

Enabledcheckpoints restoreapplicationstate;snapshot/restoreconditions coverupdates/scaling/maintenance withtypes/version/account/region scope. [F7] Not everyKafka/DB/CRM/payment businesswriteonce.Test eventIDs/updates/caseIDs/receipts/replay/duplicates/late/cancellation/reversal/outage independently.Authorityservices ownidempotency;analysis/LLMs don'twritepayments.Checkpointintervalisn'talertP95/RTO ormodel/current access certification.

### Q6: How validate effectiveness/TCO honestly?

Approvedsynthetic/controlleddata tests coverlate/update/reversal/roles/outages/replay/case/model/citationversions;privacy/labelpurposeneedsreview. [F8] PITfeatures exclude futureconfirmedoutcomes.ActualFPR/recall/calibration/loss/fullP95 needdenominators/cutoffs/versions, unknownhere.AIexplainsallowed evidence, nofraudprobabilities/actions.Quote stream/state/snapshots/ingest/network/review/BI/AI/audits/warm/replay.210maintenanceunits isarithmetic.

## 🧭 Architecture, decision tree and sequence

Authoritypayments separatefromevents→quality/state→versionedcandidate→reviewcase/receipts→gold/labels;AgentRAGexplainsallowedcurrentevidence.

```mermaid
flowchart TD
 A[Financialfraud requirement] --> B{Before-paymentdecision?}
 B -->|Yes| O[Approvedoperationalauthority/fullSLA]
 B -->|No| C[Posteventreview contract]
 C --> S[NativeRT/microbatch/DT/CQ/Flink matrix]
 S --> Q[IDs/time/updates/state/replay/rights]
 Q --> V{Completeapprovedevidence?}
 V -->|No| H[HOLD,no probabilities/actions]
 V -->|Yes| R[Reviewcases/actualreceipts]
 R --> G[Gold/labels/PIT/read-onlyAI]
 O --> T[RealPoC,nativeheadlineisn'tSLA]
 T --> G
```

```mermaid
flowchart LR
 P[Authoritypayments] --> E[Approvedevents]
 E --> Q[Bronze/silverquality IDs time updates]
 Q --> S[Stream/state/modelversion]
 S --> C[Candidate/casereview]
 C --> R[Approvedauthorityreceipts]
 R --> G[Gold/labels/PIT]
 G --> A[ReadonlyAgent/BI/policyRAG]
 I[Currentidentity/purpose] -.-> C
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
 C->>C: Rights/evidence/approval
 C-->>P: Separatelyapprovedrequest
 P-->>C: Actualreceipt/outcome
 C-->>A: Allowedcase/labels/version
 Note over P,A: No measuredP95/fraudprobability/LLMpaymentauthority
```

![Fraudreview: states,cases andfinancial authority differ](enterprise-data-ai-20261225/financial-stream-fraud-review/architecture.en.svg)

**Onlineauthority andreview/analytics/AI differ.Qualify nativefreshness/state/output/currentrights/cases/receipts.**

## 📊 Platform and architecture decision matrix

| Stack | Nativefreshness/state | Processing | AI/access | PoC/authority | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [F1][F2] | Streaming/KQL/warm | OneLake/schema/SQLscope | Readonly/user/region | Cases/fullfreshness/receipt | Capacity/ingest/BI/AI/review |
| Databricks [F3][F4] | RT/microbatch/replay | Directupdate/noDelta/Lakeflow | Tenant/model/citation | Updates/runtime/sinks | Dedicated/warm/state/replay |
| Snowflake [F5] | DT60sbest-effort | Notclock/consumer | Roles/Cortex/semantics | Actualstaleness/otherpaths | Refresh/warehouse/AI/review |
| BigQuery [F6] | CQsome stateful/jobs | Inputs/SQL/output/reservation | Currentaudience/BI/Agent | Native/restart pending | Slots/ingest/network/AI |
| AWS [F7] | Checkpoint/restore | Notallbusinesssinkonce | IAM/source/AIscope | Replay/case/receipts | KPU/state/snapshot/network |

Not fastest/accuracy/financialqualification/equivalentcompute rankings.Strictonline/review needseparatecontracts/PoCs.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandcandidate-maintenanceunits.Custom A=4800+60N;integratedcase-support B=13200+20N.Notthroughput/loss/model/nativeprices.

`A = 4800 + volume × 60; B = 13200 + volume × 20`

| Thousandcandidate-maintenanceunits N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 7,800 | 14,200 |
| 210 | 17,400 | 17,400 |
| 400 | 28,800 | 21,200 |

Syntheticcandidate maintenance crossover: **210** thousand candidate-maintenance units. 210 isarithmetic, notfraudthreshold/SLA/model/contractprice.

No real cloudstream/model/financialdata.FullP95/FPR/recall/loss/labels/access/paymentauthority/recovery needapprovedPoCs.


## 🛠️ Presales and production checklist

- [ ] Separateonline/review/dailycontracts
- [ ] Freeze purpose/IDs/time/update/reversal
- [ ] Qualify nativeRT/DT/CQ/Flink versions
- [ ] Currenttenant/model/citation/labelPIT
- [ ] Late/duplicate/backfill/replay tests
- [ ] Externalcase/authorityidempotentreceipts
- [ ] Unknown/stale/partialHOLD
- [ ] ReadonlyAI/nofinancialactions
- [ ] ActualP95/modeldenominators pending
- [ ] Quote warm/state/replay/review/AI

### Daily capability radar (verified vs unverified)

December 16directRT matrixdiffers fromoldDelta/foreachBatch;December 10officialCQsearchhas somestateful;DT60sbest-effort/AWScheckpointsverified. [F4–F7] No December 25/26launch ormeasuredfraud/latencyresults.

### Sources / 来源

- **[F1] [Fabric Eventhouse](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/eventhouse)** — Fetched November8:streaming/timebasedanalytics,OneLake/schemaSQLendpoint prerequisites,capacitywarm/suspend/schedule;notpayment/wholeapp SLA ormeasuredscore. Do notuse100percent uptime phrasing asfullservice SLA.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F2] [Fabric Data Agent read-only](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched December11:read-only SQL/DAX/KQL,currentuser/Purview,notEventhouse jobs/actions;English/region/25row-column limits. Notfraudprobability/transactionauthority.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F3] [Databricks real-time mode concepts](https://learn.microsoft.com/en-us/azure/databricks/structured-streaming/real-time/concepts)** — Fetched October13:operationalRTvsanalyticalmicrobatch,checkpoint/metric frequency anddedicatedresource/replaytradeoffs. Vendorupto100x/aslow5ms notusedasbenchmark orcustomer SLA.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F4] [Databricks direct RT reference](https://learn.microsoft.com/en-us/azure/databricks/structured-streaming/real-time/reference)** — Fetched December16:directRTupdatemodeonly,noDelta source/sink,noforeachBatch/directserverlessjobs;Lakeflowpaths differ,source/sink/runtime/operator matrix. No automaticcase/transaction exactlyonce.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F5] [Snowflake dynamic-table target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables/target-lag)** — Fetched:minimum60seconds,best-effortstaleness target notrefreshinterval;DOWNSTREAM withoutrealconsumer doesn'tautorefresh. NotallSnowflake latency orcustomstreaming constraint.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F6] [BigQuery continuous queries](https://docs.cloud.google.com/bigquery/docs/continuous-queries-introduction)** — Currentofficialsearch December10:some statefulJOIN/aggregations/windows,APPENDS/CHANGES scopes,2dayuser/150dayserviceacct jobruntime,CONTINUOUSreservation andinput/output limits. FullGooglepage transportfailed,notPoC/performance.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F7] [AWS Managed Flink fault tolerance](https://docs.aws.amazon.com/managed-flink/latest/java/how-fault.html)** — Fetched:enabledcheckpoints/applicationrestore snapshots/processing semantics,snapshots/types/sameaccountregion/versions differ. Appstateexactlyonce notall externalbusinesswrites;no realFlinkpayments orfailuretest.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F8] [Privacy engineering planning](https://doi.org/10.6028/NIST.IR.8062)** — NISTlifecycle/purposeengineering reference,notlegal/financial/clinicaladvice orautomatichigh-impactdecision authorization.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For financial/insurance risk, Data+AI, privacy/identity/SRE.Public/synthetic, no realpayments/models. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
