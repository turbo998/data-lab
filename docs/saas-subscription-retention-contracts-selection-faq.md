# SaaS订阅留存选型 FAQ：NRR110%与GRR80%可以同时成立，MRR不等会计收入

> [English](saas-subscription-retention-contracts-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/saas-subscription-retention-contracts/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/saas-subscription-retention-contracts/cards.zh-CN.html)
> SaaS经常性收入/cohort数据产品参考，只含封存合成归一化USD金额与维护预算；无真实客户/账单，不做收入确认、税务、催收或客户流失预测。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先固定客户群体与MRR归一化合同**：customer/subscription/invoice/payment、monthlyunits/currency/discount/trial/pastdue与截止版本不同。
- **NRR与GRR不是同一增长指标**：合成opening200、retained220、逐客户cap后gross160，NRR110%/GRR80%；new50排除，不截断NRR到100%。
- **Billing Analytics配置与导出不自动同口径**：discount/active definitions、UsageMRRPreview、UTC预制报告与账户timezone图表须核。[M1–M3]
- **五平台采集与语义层需保留businessgold**：CRMcopy/公式字段、streams/metricviews/Agent不是billinghistory或会计确认；native接口权限分别核。[M4–M10]
- **AI只读解释获准群体与版本**：Unknown/空opening/不完整/未成熟HOLD，不自动停服、催收、改价或给个体churn概率。

## 🎯 客户与架构师 Q&A

### Q1: SaaS经营团队说“订阅增长”，架构师先分清哪些对象？

Customer可有多个subscription；subscription状态、invoice、payment、entitlement与会计收入不同。冻结MRR定义（monthly-normalized、同currency、discount/trial/usage/pastdue范围）、openingcohort、报告期间/时区、reactivation/expansion/contraction/churn和latecorrection。Stripeactive不总意味着发票paid，pausecollection与pausedstatus不同。[M1][M2] 铜层保留获准billing事件/快照及CRM续约证据，银层keys/version/周期规范化，金层按批准合同算群体指标；当前产品资格由权威entitlements服务而非MRRdashboard决定。

### Q2: NRR110%与GRR80%怎么算，为什么新客户50不能补进留存？

合成opening客户A100/B100，closingA160/B60。Opening200，retained220，NRR220/200=110%；GRR逐客户排除expansion：min(160,100)+min(60,100)=160，再160/200=80%。不能对总retained与opening取min得到100%GRR。Expansion60/contraction40可同时发生，新客户opening0/closing50不属于openingcohort，50单列不进NRR/GRR。只核已归一化USD cents输入，不做真实FX/价格周期/税/discount解析；unknown、空opening、未成熟或不完整HOLD，真实allchurn0可为0，不授权客户动作。

### Q3: Stripe原生MRR和导出为什么可能与企业gold不同？

当前BillingAnalytics允许配置discount与active定义，默认MRR包括active/pastdue、排除tax/free/metered，usageMRR另有Preview；trialitem/多subscription等也有范围。[M3] 预制report UTC日期与dashboard账户timezone、固定schema报告与metricfilters不同，不能拿一份download当全部页面当前范围。保留definition/config/priceperiod/sourceversion及更正证据，明确企业NRR/GRR合同与Stripe原生metric不一概等同。MRR是经常性合同/订阅描述，不证明cashcollected、invoicebalance或会计收入确认，财务/税务审核独立。

### Q4: Fabric或Databricks采集CRM后能否直接预测churn/复原MRR？

不能。FabricSalesforcecopy用具体BulkAPI/SOQL/object/report合同，read与sinkupsert不同，CRMconnector不自动提供Stripe完整billingevents。[M4] LakeflowSalesforce有incremental/SCD2/UC，但formula默认fullsnapshot，特定增强与schema限制另核。[M5] Stripeevents可走获准EventGrid/EventBridge/API，先验证来源、ID/版本/late/replay，再与CRMkeys关联。[M2] UCmetricviews/semanticmodels统一approvedgold，array/one-to-manyfanout不能重复MRR；模型预测还需独立labels/PIT/验证，不能从描述NRR推个体流失概率。[M6][M10]

### Q5: Snowflake、BigQuery与AWS怎样选择，权限能统一按底表SELECT理解吗？

SnowflakeSemanticView标准SQL/AGG与SEMANTIC_VIEW语法、普通view的SELECT和EXECUTE AS CALLER底表权限不同；CortexAgent生成physicalSQL又需核实际toolcontext，不能外推为所有入口同权。[M7] BigQueryagent/data/logroles/currentcaller与queryjoins/AIcost独立，goldcohort与logvisibility另设。[M8] AWSGluezero-ETL列明SaaS/source/targets及selfmanagedDB只到Redshift，不能说所有SaaS包括Stripe都自动同步；事件/API采集旁路与CRMsource分别设计。[M9] 五家都需要versionedbillinggold、当前tenant/finance权限与unsupported/missingHOLD；“少ETL”不省业务定义。

### Q6: PoC/TCO怎样保住统计口径与客户体验？

获准synthetic/脱敏验证multi-subscription、annualmonthly归一化、discount/trial/pastdue、currency、opening/new/reactivation、late/churn/unknown、fanout、timezone/config变更、currenttenant/role/cache/export与entitlement。CanonicalSQL/版本群体与MRR原生report对账，实际财务确认/税/付款不由Agent决定。真实价含billing/API/CRMingest/history/compute/storage、semantic/BI/AI、review/log/审计/迁移双跑；nativeunits与价格缺项不混为排名。合成支持A4800+60N/B14800+20N在N250千指标维护单位各19800，不是MRR客户收益、token价或性能边界。

## 🧭 架构、决策树与时序

获准billingevents/snapshots+CRM→铜层原keys→银层customer/month/currency/definitions→goldopeningcohort/MRRversions→currenttenantBI/只读AI；entitlement、财务确认与客户动作独立。

```mermaid
flowchart TD
 A[SaaS订阅留存] --> D[冻结monthly/currency/discount/period]
 D --> C[Customer/openingcohort/versions]
 C --> V{完整成熟且金额已知?}
 V -->|否| H[HOLD;不缩分母]
 V -->|是| R[NRR含expansion/GRR逐客户cap]
 R --> N[NewMRR单列排除]
 N --> Q[CurrentrightsBI/只读AI]
 Q --> F[财务/entitlementauthority独立]
```

```mermaid
flowchart LR
 B[Approvedbillingevents] --> R[Rawkeys/versions]
 C[CRMrenewal facts] --> R
 R --> S[Silvermonthly/currency/quality]
 S --> G[Goldopening/retained/gross/new]
 G --> M[Versionedsemanticmetrics]
 M --> A[CurrenttenantBI/AI]
 E[Entitlementauthority] --> P[Currentproductaccess]
 F[Financeaccounting] --> X[Recognizedrevenue/cash]
 A --> N[No automaticcustomeractions]
```

```mermaid
sequenceDiagram
 participant B as Billingowner
 participant D as Datapipeline
 participant G as Metrics
 participant F as Financereviewer
 B-->>D: Approvedevents/config/period
 D-->>G: Normalizedcohort/amounts orHOLD
 G-->>F: NRR/GRR/new/configversions
 F->>F: Separateaccounting/cash/approval
 Note over B,F: Descriptiveretention isn'tcustomerchurnprediction
```

![SaaS订阅：MRR群体、状态与会计/权益分层](enterprise-data-ai-20261226/saas-subscription-retention-contracts/architecture.zh-CN.svg)

**Billing状态、monthlyMRR、openingretention、cash/accounting、currententitlement和客户动作不同；不能从percent决定资格。**

## 📊 平台与架构选型矩阵

| 路径 | 输入/语义 | 群体合同 | 权限/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [M2][M4][M10] | API/SQL/CRM+semantic | Goldmonthly/opening | Copy≠billingevents/readonlyAI | Config/timezone/fanout/roles | Ingest/CU/BI/AI/history |
| Databricks [M5][M6] | API/Lakeflow/metricviews | Delta/UC/definitions | Formula/SCD/schema scope | Monthly/customer/arraygrain | DBU/API/state/BI |
| Snowflake [M7] | Ingest/streams/semantics | Goldretention/versions | View vscaller/physicalSQL | Actualqueryrights/canonical | Warehouse/storage/AI |
| Google [M8] | Ingest/SQL/Agent | Goldarms/currentcaller | Agent/data/logroles | Source/tenant/logscope | Query/AI/storage/治理 |
| AWS [M2][M9] | Events/Glue/lakehouse | Supportedsource+gold | Stripe非自动zeroETL | Source/targets/definitions | Events/source/query/AI |

不是五平台MRR正确率、个体churn预测或会计认证榜。原生billing与customercohort、semanticaccesspaths必须按实际合同核。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千指标维护单位；A4800+60N/B14800+20N，250时各19800。不是订阅价、MRR收益、nativeAPI价或吞吐。

`A = 4800 + volume × 60; B = 14800 + volume × 20`

| 千指标维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 7,800 | 15,800 |
| 250 | 19,800 | 19,800 |
| 600 | 40,800 | 26,800 |

合成订阅指标维护交点: **250** thousand metric-maintenance units. 250只为维护预算，不是cohortsample、财务资格或nativeprice。

未读取真实billing/CRM、运行nativeSQL/Agent或财务/entitlement动作；归一化/来源/identity、会计/税、模型churn/P95均待客户授权PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Customer/subscription/invoice/payment区别
- [ ] Monthly/currency/discount/trial/usage合同
- [ ] Opening/new/reactivation/period版本
- [ ] Rawevents/ID/late/replay验证
- [ ] NRR/逐customerGRR/new排除
- [ ] Zero/empty/unknown/HOLD与fanout
- [ ] UTCexport/账户timezone/config核
- [ ] Currenttenant/finance/querypaths负测
- [ ] Cash/accounting/entitlement动作独立
- [ ] 全价含API/CRM/history/BI/AI/双跑

### Synthetic MRR cohort / 合成MRR群体

合成monthly-normalized USD cents：A100→160/B100→60、新0→50。NRR110%/GRR80%，new50排除。只核声明，不做billing/FX/税/会计或客户identity验证；unknown/emptyopening/未成熟/不完整HOLD。

| Case | State | Opening cents | NRR fraction | GRR fraction |
| --- | --- | --- | --- | --- |
| Opening200USD, retained220USD, gross160USD, new50USD excluded | descriptive-only | 20000 | 1.1 | 0.8 |
| Unknown retained MRR HOLDs | hold | unknown | unknown | unknown |
| Only new customers has no opening denominator | hold | unknown | unknown | unknown |
| Incomplete monthly input HOLDs | hold | unknown | unknown | unknown |

[Sealed declarations/results](enterprise-data-ai-20261226/saas-subscription-retention-contracts/summary.json)

### 每日能力突破雷达（已核验与未核验分开）

FreshStripe定义/config/UTC与UsageMRRPreview、Lakeflow12月23formula/SCD、SnowflakeSemanticView查询权限差异和AWSsource/target矩阵已核。[M1–M9] 一处Fabricguess404已定位correctcopydoc；无12月26/27launch或MRR/churnbenchmark。

### Sources / 来源

- **[M1] [Stripe subscription lifecycle](https://docs.stripe.com/billing/subscriptions/overview)** — Fresh:subscription/invoice/payment/entitlements separate,collection_method canbeactivebeforepaid,pausecollectionnotpausedstatus. Notallsubscriberspaid oraccountingMRR.; accessed 2026-12-27.
- **[M2] [Stripe subscription events](https://docs.stripe.com/billing/subscriptions/webhooks)** — Fresh:asyncevents/verifiedsource andEventBridge/EventGrid destinations;updated/paused/entitlements/invoice events differ. No sourceendpoint orbillingmutation executed.; accessed 2026-12-27.
- **[M3] [Stripe Billing Analytics](https://docs.stripe.com/billing/subscriptions/analytics)** — Fresh:configurableMRR/discount/active definitions,MRR excludesdefaultmetered/tax/free,UsageMRRPreview,UTCexports vsaccounttimezonecharts,fixedreports vsmetricfilters. NotuniversalGRR/NRRdefinition.; accessed 2026-12-27.
- **[M4] [Fabric Salesforce copy](https://learn.microsoft.com/en-us/fabric/data-factory/connector-salesforce-copy-activity)** — Freshsearch:BulkAPI2/SOQL/object/report/sinkwrite scopes;ingestionnotcompletebillingevents orautomaticMRR. Fullpagequalification required beforedeployment.; accessed 2026-12-27.
- **[M5] [Lakeflow Salesforce connector](https://docs.databricks.com/aws/en/ingestion/lakeflow-connect/salesforce-concepts)** — FreshDecember23:incremental/formuladefaultfullsnapshots withspecificenhancement,SCD2/UC/schema restrictions. NotdirectStripeconnector orcompletebusinesscutoff.; accessed 2026-12-27.
- **[M6] [UC metric views](https://docs.databricks.com/aws/en/uc-semantics/metric-views/basic-modeling)** — Freshsource/joins/filters/measures andarrayfanout;notbusinesscohortdefinition orcausalchurnmodel.; accessed 2026-12-27.
- **[M7] [Snowflake semantic query rights](https://docs.snowflake.com/en/user-guide/views-semantic/querying)** — Fresh:standardSQL/AGGvsSEMANTIC_VIEW,normalviewSELECTnotunderlyingtableSELECT,EXECUTE AS CALLER differs;AgentsphysicalSQLpathseparate. Notallrightsidentical.; accessed 2026-12-27.
- **[M8] [BigQuery data agents](https://docs.cloud.google.com/bigquery/docs/create-data-agents)** — Freshagent/data/logroles,currentcaller,joins/AI querycost scope;noautomaticbillingnormalization/accountingorcustomeraction.; accessed 2026-12-27.
- **[M9] [AWS Glue zero-ETL](https://docs.aws.amazon.com/glue/latest/dg/zero-etl-using.html)** — Fresh:SaaS/DBsource andS3Tables/lakehouse/Redshifttargets,supportedselfmanagedDBonlyRedshifttargets;notallSaaSinclud­ingStripe ormetrictransform.; accessed 2026-12-27.
- **[M10] [Fabric semantic models](https://learn.microsoft.com/en-us/fabric/data-warehouse/semantic-models)** — Freshindependentmodels/defaultlifecycle/mode/metrics,notautomaticbillingtruth/currententitlement.; accessed 2026-12-27.

> 面向SaaS经营/财务、DataAI与identity团队；公开合同/合成normalized金额，无真实账单/税/客户动作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
