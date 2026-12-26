# 零售问数上线 FAQ：配置可部署不等 data、current rights 与结果可发布

> [English](retail-data-agent-release-gates-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-data-agent-release-gates/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-data-agent-release-gates/cards.zh-CN.html)
> 零售经营问数发布/回退的 Data+AI 参考与合成预算；没有真实workspace/tenant/data、Git平台连接/native部署/Agent/SQL/model运行，不认证生产质量。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Release先绑定business/source/metric版本**：questions/grain/period/tenant、golddata/schema/context/templates、policy/model/consumer和rollbackreceipt不同。
- **Dev/test/prod与draft/published是两类状态**：放到productionworkspace不等可消费，复制definition不授data或当前roles。[A1–A4]
- **ALMidentity不等queryidentity**：FabricSPN支持限定ALM，不能因此用其作为任意Chat/数据reader；consumer当前user/来源权限另核。[A1][A4]
- **配置roundtrip与新Preview合同要实际验**：semantictemplates/文件结构/列选择支持可能不同，pairing/依赖/order/连接/region不能从部署green推断。
- **五平台的语义发布与完整AppRelease不同**：Genie/semanticViews/BQ/Quick还需currentdata/roles/queries/consumer测试，未测HOLD不造accuracy/P95。

## 🎯 客户与架构师 Q&A

### Q1: 零售问数发布最小release manifest包括什么？

固定customerpurpose、tenant/currentidentity、question/canonicalmetric/grain/period/currency、source/version/complete/as_of、schema/context/examples/templates、policy/roles/model、app/BI/Agentconsumer、deploymentenvironment和rollback目标。分别批准definition可部署、source/currentrights可用、同问题集可正确解释、实际consumer可访问、运维/成本/回退。Source/tree/配置变更不等data刷新/全部permissions或businessapproval；unknown/缺source不当0。Authority仍只读经营问数，不因prod发布自动预留、付款或执行外部tools。

### Q2: FabricGit/stages与draft/published怎样避免半上线？

Sourcecontrol当前Preview，Git用于workspace配置version；deploymentpipelines做分stagepromotion，同tenant、supporteditems/PreviewUI与optionalplans/pairing有条件。[A1][A2] Draft与publishedfolder分别管理，按受控draft生成published，不直接编辑后者；进入prodworkspace的unpublishedagent仍不能consumer使用，devpublished只限获准tester。[A1] Deploygreen不代data/links/roles、sourcecapacityregion、semanticmodel/warehouse/lakehouse依赖、运维history/caches或同问题集。实际source/消费者/rollbackreceipt各验，不复制一个文件就宣布生产ready。

### Q3: 为什么deploymentserviceprincipal不该直接变成Chat的datareader？

FabricDataAgentSPN支持限ALM/git/deployment，文档明确不扩展非ALMfeature；actualrequester/currentdataread与tenantpolicy另有边界。[A1][A4] ALM管理identity可以改definition/环境，但不能拿其管理权限代enduser源权限。UI/app/orchestrator/BI/M365入口、parenttools与readonlyDataAgent不同，publish不授underlyingdata，region/English/output限制都在。[A4] Source/data/reader/ETL/publisher和releaseapprover分开，权限错误HOLD、不回退宽角色或无filter，不据此认证所有consumer。

### Q4: 新semanticconfig/templates与ALMroundtrip有哪些当前待核点？

SemanticSourcePreview可config/templates，PrepAIimport改变activecontext、不importverifiedanswers、futureedits不live，Q&Areplacement步骤待更新。[A3] 同日ALM文件guide描述semanticfewshots/columnselection与previewsource功能不同，不能自己猜文件contract或说所有新feature已roundtrip。需要用actualUI/API export/import、draft→published、sourceReferences、dependency/order/pairing、env/secretrefs/VariableLibrary支持、permissions/region验证并保真实diff/receipt。[A1–A3] 缺兼容证据HOLD，不通过手改published/broaddata/ignoredcolumns绕过。

### Q5: Genie/Snowflake/BQ/Quick怎样做跨环境release验证？

Geniecontext/verifiedlogic/benchmarks evalonly/modes与UCsource/currentroles不同，复制query不冻结golddata或readergrant。[A5] SemanticViews是metadata/metrics/relationships与roles接口，definition/source/physicalquery和Cortexconsumer不同，不把versiontag当dataSnapshot。[A6] BQAgentCreator/Owner/User、source/logroles/publish/verifiedqueryparameters/currentcaller都需独立；QuickTopicdataset/modes/joins/owner-viewer/RLS一样不能当完整apprelease。[A7][A8] 保每环境approvedquestion/metric/source/roles/consumer与rollbackevidence，不沿一平台文件/identitypattern到全部。

### Q6: PoC/TCO的发布与回退门禁怎么写？

获准synthetic/脱敏同问题集核versionedgold/canonicalSQLDAX、schema/context/templates参数/matching、datafreshness/complete、roles/negative/errors、language/region、draftpublished/consumer、ALMroundtrip/连接/依赖/pairing、model/AI变更、rollback/监控/预算/审计。Nativeaccuracy/P95/deployment/permissions/rollback成功未测，不填0/榜。合成A12000+30N/B24000+6N在N500千release支持单元各27000，非native费/ROI。全价含gold/query/BI/AI、testdata/环境/治理、logs/audit/回退/迁移双跑；发布authority要客户批准。

## 🧭 架构、决策树与时序

Release manifest→dev/test/prod definition→data/identity/metric同问题集→publishedconsumer→approvedrelease/rollback；ALM管理与queryread不同。

```mermaid
flowchart TD
 A[RetailAgentrelease] --> M[Question/metric/source/versionmanifest]
 M --> D[Draft/config/ALMscope]
 D --> S[Stage/items/dependencies/roundtrip]
 S --> Q[Currentrights/data/同问题集]
 Q --> C{Publishedconsumer/quality通过?}
 C -->|否| H[HOLD;不prodgreen推断]
 C -->|是| R[Approvedrelease/rollbackreceipt]
 D -.-> I[ALMidentity不代queryidentity]
```

```mermaid
flowchart LR
 M[Approvedrelease manifest] --> D[Draft/config]
 D --> S[Test/prod definitions]
 G[Gold/sourceversions] --> Q[Canonicalquestions]
 S --> Q
 I[Currentqueryidentity/policy] -.-> Q
 Q --> C[Publishedconsumer]
 C --> R[Review/release]
 A[ALM/approval/audit/rollback] -.-> R
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant D as Deployment
 participant Q as Querytest
 participant C as Consumer
 O->>D: Approveddefinition/version
 D->>Q: Stage/dependencies
 Q->>C: Currentdata/rights/evidence
 C-->>O: Publishedquestions/negative/HOLD
 O-->>D: Approvedrelease/rollback
 Note over O,C: Deploymentidentitynotqueryauthority
```

![问数上线：definitions、data、rights 与consumer分层](enterprise-data-ai-20261226/retail-data-agent-release-gates/architecture.zh-CN.svg)

**Definitionstage、draft/published、data/version、ALM/currentqueryidentity、quality/consumer与businessauthority不同。**

## 📊 平台与架构选型矩阵

| 组合 | Definition/ALM | Data/query | consumer/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1–A4] | PreviewGit/stage/draft | Currentuser/region | Published≠prod/SPNALM | Roundtrip/deps/questions | CU/AI/test/治理 |
| Databricks [A5] | Context/queryversions | UC/currentroles | Modes/trusted≠truth | Source/roles/consumer | Query/AI/ops |
| Snowflake [A6] | Semanticmetadata/versions | Physicalqueryroles | Cortex/BIseparate | Source/metric/consumer | Query/AI/test |
| Google [A7] | Agentpublish/owner | Source/currentcaller/log | User/verifiedparams | Roles/versions/QA | Query/AI/logs |
| AWS/Open [A8] | Topics/config/app | DatasetRLS/modes | Owner/viewer/joins | Scope/identity/QA | BI/model/guard/ops |

不是同ALM成熟度/quality/price榜；每环境source、currentroles、consumer与回退独立验。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千release支持单元；A12000+30N/B24000+6N，500时各27000。非nativeprice/质量/发布ROI。

`A = 12000 + volume × 30; B = 24000 + volume × 6`

| 千release支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 15,000 | 24,600 |
| 500 | 27,000 | 27,000 |
| 1,000 | 42,000 | 30,000 |

合成问数release支持交点: **500** thousand release-support units. 500不证明native部署、quality、权限、回退或价格。

未连接workspace/Git/native部署/Agents/SQL/models/客户；roundtrip/currentrights/quality/consumer/region/报价待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Question/metric/source/tenant版本
- [ ] Gold完整/freshness/roles
- [ ] Draft/published/stage分离
- [ ] ALM/query/approver分离
- [ ] Item/order/pairing/依赖
- [ ] Sourceconfigs/templates/roundtrip
- [ ] 同问题集/负测/language/region
- [ ] 实际publishedconsumer验证
- [ ] Rollback/logs/budget/审计收据
- [ ] Fullquote/无prodgreen即批准

### 每日能力突破雷达（已核验与未核验分开）

Fresh12月11DataAgentSourceControlPreview/ALM-SPN限制、12月9Deployitem/plan/pairing、semanticPreview与fileguide差异、Genie/SemanticViews/BQ/Quickconsumer合同。[A1–A8] 未声称native部署/当天launch/qualitybench。

### Sources / 来源

- **[A1] [Fabric Data Agent ALM](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-source-control)** — FreshDecember11sourcecontrolPreview/draftpublished/definitions/git/workspace/stages/serviceprincipalALMonly/publishedconsumption/sametenant;notdata/roles/fullsemantictemplatecompatibility.; accessed 2026-12-27.
- **[A2] [Deployment pipelines](https://learn.microsoft.com/en-us/fabric/cicd/deployment-pipelines/intro-to-deployment-pipelines)** — FreshDecember9supporteditems/PreviewUI/optionalplans/order/pairing/notallitems/sametypeunpairedduplicates;notcustomerreadiness orallruntimehistory.; accessed 2026-12-27.
- **[A3] [Semantic configuration preview](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-semantic-model-sources)** — FreshDecember11semantictemplates/config/PrepAIimport/Q&A/hiddencolumns/sourceroles;ALMfileguide olderfewshotstatementdifferent,roundtripPoC needed.; accessed 2026-12-27.
- **[A4] [Fabric Data Agent behavior](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshcurrentuser/readonly/English/region/output/underlyingsourcegrants/Purview/ALM;productionworkspacealone notpublishedconsumer.; accessed 2026-12-27.
- **[A5] [Genie context/logic](https://docs.databricks.com/aws/en/genie-agents/concepts)** — FreshDecember23localcontext/UC/trusted/evalonly/modes/consumers;copylogicnotcurrentdata orpermissions.; accessed 2026-12-27.
- **[A6] [Snowflake semantic views](https://docs.snowflake.com/en/user-guide/views-semantic/overview)** — Freshschema-levelmetadata/metrics/roles/sharing/interfaces;semantic definitionversionnotdata/inference/consumerapproval.; accessed 2026-12-27.
- **[A7] [BigQuery Data Agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — Freshfullpagepublish/edit/use/knowledge/data/logroles/verifiedqueryparameters/currentcaller;definitionpublished notsourcegrant.; accessed 2026-12-27.
- **[A8] [Quick Topics](https://docs.aws.amazon.com/quick/latest/userguide/topics-how-it-works.html)** — Freshdatasets/enrichment/relationships/modes/ownersviewers/currentRLS;publish/semanticlogic notfullapprelease.; accessed 2026-12-27.

> 零售Data/BI/AI/ALM/identity/业务releaseowner评审；public/synthetic，无实际平台部署/发布或客户数据。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
