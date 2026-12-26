# Research-document Data+AI FAQ: batch completion, per-document evidence and interactive S LAs differ

> [中文](financial-document-batch-and-questions-selection-faq.md) · [H5](enterprise-data-ai-20261226/financial-document-batch-and-questions/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/financial-document-batch-and-questions/cards.en.html)
> Authorized report-processing/structured-question design with synthetic adapter receipts/support. No real/internal uploads, models/API benchmarks, investment advice or publishing. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate batch preparation and online questions**: docs/licenses/versions/fields/citations/gold/current reads differ.
- **Job complete isn't all success**: match IDs/errors/missing/schema/citations, not output order.
- **Azure24 hours is a target**: model/region/quota/cancel partial/work charges differ,50%headline isn't full TCO. [J1]
- **SQL AI/A sync/native payloads differ**: COMPLETED errors, NULL rows, Google/AWS formats/tools cope need adapters. [J2–J8]
- **Rerun/publication approvals separate**:5expected/4returned/3success/1error/1missing is synthetic, not model results. [J9]

## 🎯 Customer and architect Q&A

### Q1: Why not batch every research question?

Scope licensed/approved documents, versions/pages/language/current audiences/retention. Tasks can prepare fields/summaries asynchronously, while interactive facts/RAG require own freshness/latency/identity contracts. Raw → silver per request quality → versioned gold → read-only allowed facts. Job completion doesn't verify all docs/quality/on lineS LA, and doesn't authorize publishing or investment actions.

### Q2: What mean Azure24 h/discount/quota?

Global/Data Zone Batch has model/region/en queued quota contracts.24his a target, not expiry; cancel remaining work/keep completed and pay completed work. [J1] 50%vs Global Standard doesn't halve every storage/query/network/review bill. Model tables are older, not all new model availability; qualify deployment/API/input model/geography/customer approval. Output order differs, usecustom_id. No jobs run here.

### Q3: Why differ Databricks A sync and SQL AI success?

Compute/inference billing, Classic SQL/runtime/function interfaces differ. [J2] A sync GA uses listed functions/UC refs/params/custom IDs; COMPLETED can contain errors, FAILEDhasnooutput_ref, no service failed retry. [J3] Snowflake NULL row errors may not fail query; error_details/models/roles/schema adherence differ. [J4][J5] Native adapters preserve IDs/errors and validate versions/required facts/citations, not exit0/100%as all good.

### Q4: What differ Google/AWS payloads and tools?

Google JSON L/service agent/models/output regions and native IDs require verified mapping, notuniversalcustom_id. [J6] Bedrock Invoke Model/Converse differs, not provisioned; Converse tool Config unsupported while model native Invoke Model tool formats differ. [J7] record Id/model Output/error/processed manifest are not accuracy. [J8] Batch tool requests don't automatically execute; missing/unknown HOLD, rights/license/retention separate.

### Q5: How manage partials/reruns/publication?

Freeze document/task/version/expected IDs. Match results by ID, keep known errors/missing/unknown/validation, not row order or zero defaults. Reruns need approved scope/i dem potency/versions/completed work costs, not blind all-job repeat. Schema/citation/current reads/review gate approved gold/releases. Fabric Agent structured questions differ from parser/scheduler/RAG. [J9] Local validation is a declaration, not model/source/publication proof.

### Q6: What PoC/TCO avoid fake benchmarks?

Approved tests cover license/version/IDs/out of order/duplicates/extra/missing/errors/job terminal/files/schema/citations/roles/cache/cancel/rerun/regions. Actual model quality/latency/tokens/cost need sealed runs, unknown here. Quote compute/models/queues/pages/data/history/BI/RAG/review/audits/overlap. Synthetic A4000+40N/B14000+20N cross500thousand support units/24000 each, not API prices/performance/benefits.

## 🧭 Architecture, decision tree and sequence

Approved docs/expected IDs → native queue/adapter → per request errors/validation → approved gold → scoped interactive questions. Rerun/publish/finance authority separate.

```mermaid
flowchart TD
 A[ResearchDataAI] --> B{Onlineorbatch?}
 B -->|Online| Q[Currentfacts/RAG/contracts]
 B -->|Batch| D[Approveddocs/tasks/expectedIDs]
 D --> N[Nativeadapter]
 N --> R[PerID errors/schema/citations]
 R --> V{Completevalidatedreadable?}
 V -->|No| H[HOLD/reviewnoblindrepeat]
 V -->|Yes| G[Approvedgold]
 G --> Q
 Q --> P[Separateuse/publicationapproval]
```

```mermaid
flowchart LR
 D[Approvedtasks] --> M[ExpectedIDs/versions]
 M --> A[Nativeadapter/queue]
 A --> R[Responses/errors]
 R --> V[Schema/citations/rights]
 V --> G[Approvedgold]
 G --> Q[InteractiveAgent/RAG]
 I[Identity/license] -.-> D
 I -.-> Q
 X[Missing/unknown] --> H[HOLD]
 G --> P[Separatereview]
```

```mermaid
sequenceDiagram
 participant O as Evidenceowner
 participant A as Adapter
 participant N as Providerjob
 participant R as Reviewer
 O-->>A: ApprovedIDs/versions
 A-->>N: Separatelyapprovedinput
 N-->>A: Results/errors/status
 A-->>R: Coverage/validation/HOLD
 R->>R: Rights/quality/approval
 Note over O,R: Nojobs/modelsruninthisstudy
```

![Research documents: batch receipts, gold and online questions](enterprise-data-ai-20261226/financial-document-batch-and-questions/architecture.en.svg)

**Jobs/receipts/quality/source/rights/gold/questions/publication differ. No models executed.**

## 📊 Platform and architecture decision matrix

| Composition | Native batch | Receipts | Rights/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Foundry [J1][J9] | Global/Data Zone Batch | custom IDs/partial | Models/regions/quota | Docs/IDs/quality | Tokens/store/review |
| Databricks [J2][J3] | SQL/A sync functions | UC refs/errors | COMPLETED not all good | Params/IDs/rights | Compute/model/storage |
| Snowflake [J4][J5] | SQL AI rows | NULL/value/error | Roles/models/types | Facts/schema/cites | Warehouse/models |
| Google [J6] | GCS/BQ batch | Payload mapping | Agent/regions/model | Expected IDs/outputs | Batch/store/query |
| AWS [J7][J8] | Invoke Model/Converse | record ID/errors/manifest | PT/tool/model scope | Coverage/current rights | Models/S3/review |

Not model benchmarks/uniform discount/SLA rankings. Jobs/rows/queues/quality/data/identity differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N thousand document-support units.A4000+40N/B14000+20N. Cross500/24000 each, not tokens/accuracy/throughput.

`A = 4000 + volume × 40; B = 14000 + volume × 20`

| Thousand document-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,000 | 16,000 |
| 500 | 24,000 | 24,000 |
| 1,000 | 44,000 | 34,000 |

Synthetic batch-support crossover: **500** thousand document-maintenance units. 500 is budget, not batch limits/quota/SLA/price.

No models/API s/jobs/SQL benchmarks/real uploads. Accuracy/latency/tokens/native cost/source/regions/rights unverified.


## 🛠️ Presales and production checklist

- [ ] Separate batch/online scope
- [ ] Docs/license/version/expected IDs
- [ ] Qualify native model/API/regions
- [ ] Adapter params/input/output
- [ ] IDs/extra/missing/errors/HOLD
- [ ] Terminal not all success
- [ ] Schema/citations/rights review
- [ ] Reruns/i dem potency/cost
- [ ] Approved gold/publish authority
- [ ] Quote model/Data+AI/review/overlap

### Synthetic adapter receipts / 合成adapter回执

Synthetic normalized adapter:5expected IDs,4unordered results with3success/1error, missing e → HOLD. Not native API/model tests. Validations are declarations, accuracy=null, publish/rerun=false.

| Case | State | Expected | Returned | Errors | Missing IDs |
| --- | --- | --- | --- | --- | --- |
| Five expected IDs, four unordered results, one error and one missing | hold | 5 | 4 | 1 | e |
| Complete declared artifact, still not model or publication approval | review-ready | 1 | 1 | 0 | none |
| All returned with an error needs review | review-required | 1 | 1 | 1 | none |
| Nonterminal job HOLDs | hold | 1 | 1 | 0 | none |

[Sealed declarations/results](enterprise-data-ai-20261226/financial-document-batch-and-questions/summary.json)

### Daily capability radar (verified vs unverified)

Fresh December 23AI/A sync GA, multi row errors, Google batch/Bedrock tool formats. [J2–J8] Older Azure24h target not all new models. No December 26/27launch/model benchmark.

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

> For research operations/Data+AI/LL M platforms/identity/SRE. Public/synthetic, not investment/model evaluation. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
