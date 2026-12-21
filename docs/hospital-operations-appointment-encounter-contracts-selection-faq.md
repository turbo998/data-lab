# 医院运营Data+AI选型 FAQ：预约不等于就诊，FHIR资源条数不能直接当门诊服务量

> [English](hospital-operations-appointment-encounter-contracts-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/hospital-operations-appointment-encounter-contracts/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/hospital-operations-appointment-encounter-contracts/cards.zh-CN.html)
> 仅合成非临床运营架构与预算；无患者/医护数据、诊疗建议、临床评分、真实预约或FHIR读写调用。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：微软BI/数据团队可复用healthcare medallion/FHIR R4 Silver模式，但内部Bronze staging不是稳定公共API或多年不可变档案，运营Gold须单独定义。[H4]
- **Databricks**：多来源HIS/FHIR文件与更新工程可用规范化Gold/UC治理；本方案是analytics架构，不把lakehouse query接口称为临床FHIR事务服务。[H5]
- **Snowflake**：既有仓内团队可处理授权JSON/VARIANT并做受治理SQL；会存嵌套FHIR JSON不等于已验证profile、资源关系或患者用途权限。[H6]
- **BigQuery / AWS**：GCP FHIR store→BQ streaming需补齐CloudStorage import路径与schema迁移；AWS HealthLake→S3 NDJSON要核验完整export scope/类型/修改时点，再进入分析Gold。[H7][H8]
- **共同门禁**：选定FHIR版本/医院profile与资源粒度，区分Appointment、Encounter、取消/改期、唯一服务对象与资源更新。只给获准运营人员最小聚合指标，临床与预约动作留原系统。[H1][H2]

## 🎯 客户与架构师 Q&A

### Q1: 医院运营负责人问“今天服务了多少”到底在问什么？

预约数、到达数、已完成Encounter、唯一服务对象数和资源更新条数是不同指标。先固定院区/科室/服务日期时区、纳入状态、取消改期和跨科室规则，再由运营owner批准分母。FHIR Appointment是计划，一次预约可关联多个Encounter；单纯join并count行会放大或漏计。这里不评估诊疗质量、疾病或个人风险。[H1][H2]

### Q2: 为什么不能从booked、arrived或空Slot直接给承诺？

Appointment booked不是服务已发生，arrived也不是完成就诊；Encounter还可能预先planned或按机构不同粒度拆分。HL7也明确Slot可用不保证一定能book，原系统还需权限/其他资源与业务规则。看板和AI只能解释当前分析版本，真实改约/预约与临床操作要回HIS/FHIR权威服务有权执行，不从Gold自动安排。[H1][H2]

### Q3: 端到端架构怎样避免把FHIR标准当统一业务模型？

来源HIS/FHIR接口或授权export保留namespace、resource type/id、源版本、lastUpdated和profile版本；Silver做关系、状态、local code/timezone映射与未知值处理；Gold定义获准的行政服务指标。FHIR规范解决交换结构，不替代本地统计口径。clinical详情与运营聚合权限分区，发布还需来源覆盖/水位、删除/更正与用途审计。

### Q4: Azure旧FHIR服务与Fabric Bronze有哪些生命周期误读？

当前官方FAQ说Azure API for FHIR已在2026-09-30deprecated，2025-04-01后不能新建，迁移目标是Azure Health Data Services FHIR service，特殊延期需support确认；不是把新FHIR service也一并判为弃用。Fabric healthcare源文件与内部staging不同，后者可在Silver成功后purge且不应自建依赖其内部schema；Bronze名称不自动等于永久审计档案。[H3][H4]

### Q5: GCP streaming开了，历史导入和schema升级是否自动齐？

不是。CloudStorage批量import的变更不stream到BQ，要单独制定seed/backfill与控制对账。Analytics与AnalyticsV2对extensions/contained resources处理和存储不同，旧dataset不能直接原地改为V2，需新dataset/stream config并处理双跑。表可含历史版本，默认current-resource view与直接扫全部rows的含义不同；lastUpdated也不是Appointment服务日期。[H7]

### Q6: AWS export、Databricks和Snowflake各有什么边界？

HealthLake $export是有权bulk输出NDJSON，每个S3对象单resource type，_since/_until基于资源修改时间，不能直接当当日门诊时间窗口。Databricks/Snowflake可接授权文件/更新并规范Gold，但仍负责FHIR/profile验证、跨namespace ID、嵌套array粒度与版本/删除处理；标准数据格式或云平台标签不自动授予运营人员clinical详情权限。[H5][H6][H8]

### Q7: PoC与TCO怎么设计才能不触及真实诊疗？

只用合成行政资源测试预约→多个Encounter、取消改期、planned/实际状态、重复/迟到、当地日期边界、bulk导入与streaming差异、profile/用途权限与完整聚合。没有患者记录、模型推断或FHIR调用，不报门诊效率/准确率改善。合成A共享运营Gold与B独立跨机构数据协调在300百万资源检查/月相交，固定同scope/保留/review；实际合规、区域与价格另验。

## 🧭 架构、决策树与时序

HIS/授权FHIR资源经namespace/profile/版本校验进入Silver，Gold只发布批准运营粒度与聚合；AI解释有权数据，临床/预约动作不走分析副本。

```mermaid
flowchart TD
 A[非临床门诊运营分析] --> B[FHIR版本/profile/namespace/指标粒度]
 B --> C{既有医院数据底座?}
 C -->|Fabric| F[Healthcare Silver/运营Gold staging边界]
 C -->|Databricks| D[授权ingest/版本/关系工程]
 C -->|Snowflake| S[JSON-typed Gold/profile校验]
 C -->|GCP| G[FHIR-BQ stream与bulk/schema差异]
 C -->|AWS| W[HealthLake export/S3 scope]
 F --> V[状态/重复/时区/用途/覆盖验收]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[批准运营聚合 原系统执行动作]
```

```mermaid
flowchart LR
 E[HIS/FHIR authorized sources] --> B[Bronze namespace/version/scope]
 B --> S[Silver profile/status/relations]
 S --> Q[Unknown/duplicates/gap review]
 S --> G[Gold approved operations metrics]
 P[Purpose/role/local date definitions] --> G
 G --> A[Authorized BI/read-only questions]
 Q --> R[Release readiness/owner review]
 R --> A
 A --> H[Business explanation only]
 C[Original clinical/booking services] --> L[Independent authorized actions/receipts]
```

```mermaid
sequenceDiagram
 participant E as Sources
 participant S as Silver
 participant G as Gold
 participant O as Operations owner
 participant A as BI/AI
 E->>S: Authorized resources/profile/namespace/versions
 S->>G: Validated states/relations/unknowns/watermarks
 O->>G: Approved grain/status/date/purpose rules
 A->>G: Authorized aggregate query
 G-->>A: Metrics/release/as-of/gaps
 Note over E,A: No clinical inference or automatic bookings
```

![医院运营：预约、就诊、资源版本与聚合权限分离](enterprise-data-ai-20261221/hospital-operations-appointment-encounter-contracts/architecture.zh-CN.svg)

**FHIR资源条数、预约与实际就诊不同；标准结构、平台治理或去标识化都不自动定义用途授权与业务服务量。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用医院团队 | 不是哪种保证 | 工程/治理责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [H3][H4] | 微软BI/healthcare数据团队 | 内部staging非稳定API/永久档案 | AHDS迁移/profile/运营Gold/用途 | Ingest/Spark/BI/保留/review |
| Databricks [H5] | 多源更新/湖仓工程 | Analytics非原HIS/FHIR事务服务 | Namespace/arrays/版本/删除/Gold | Pipelines/SQL/存储/治理 |
| Snowflake [H6] | 仓内行政分析 | VARIANT可存非profile/用途已认证 | Typed mapping/粒度/权限/controls | Warehouse/加载/存储/review |
| GCP [H7] | HealthcareAPI/BigQuery团队 | Bulk import非stream；schema V2需新路径 | Backfill/current view/双跑/日期 | FHIR/BQ/stream/storage/权限 |
| AWS [H8] | HealthLake/S3分析团队 | Export资源scope非行政指标窗口 | 授权/export完整性/resource/Gold | FHIR/export/S3/query/review |

比较同FHIR版本/profile、行政指标/状态/时间与最小权限；不做临床效果、合规认证或患者服务能力排名。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享运营Gold与B独立跨机构协调；volume为百万行政资源检查/月，固定profile/更新/保留/权限/review。非患者数量、cloud报价或临床效果。

`A = 2000 + volume × 20; B = 6500 + volume × 5`

| 百万资源检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,400 | 6,600 |
| 300 | 8,000 | 8,000 |
| 1,000 | 22,000 | 11,500 |

合成医院运营路径交点: **300** million administrative resource checks/month. 含接入/关系/重放/Gold/用途review；不推导就诊量、等待时间或医疗质量。

PoC目标非真实分析：预约/多Encounter、取消/改期、planned状态、namespace/profile、当地时区、bulk/stream/schema差异、删除与最小运营权限。


## 🛠️ 售前与生产落地 Checklist

- [ ] 限定非临床行政用途，无真实患者/医护数据
- [ ] 选择FHIR版本与本地profile，不假定R4=最新
- [ ] Appointment/Encounter/唯一对象/更新条数分开
- [ ] Namespace/type/id/source version与local date明确
- [ ] Bulk导入、stream、export/修改时间合同分别验收
- [ ] 内部staging/源文件/长期证据保留不混淆
- [ ] Clinical详情与运营Gold用途/行列权限分区
- [ ] AI只读解释；真实预约/临床动作留权威系统

### 每日能力突破雷达（已核验与未核验分开）

当班核验生命周期：Azure API for FHIR9-30deprecated与AHDS FHIR service不同，不能继续用旧部署页作新客户主线；GCP当前AnalyticsV2需要新dataset/stream路径，CloudStorage import不自动stream；FHIR R4是本方案选定兼容版本，不宣称最新标准或任何本日launch。[H1][H3][H4][H7]

### Sources / 来源

- **[H1] [HL7 FHIR R4 Appointment](https://www.hl7.org/fhir/R4/appointment.html)** — Appointment is a planned booking, may lead to one or more encounters; available slots don't guarantee booking. R4 is a selected version, not latest FHIR.; accessed 2026-12-22.
- **[H2] [HL7 FHIR R4 Encounter](https://www.hl7.org/fhir/R4/encounter.html)** — Planned/actual encounters and organizational aggregation vary; status alone doesn't define every local administrative concept.; accessed 2026-12-22.
- **[H3] [Azure API for FHIR migration FAQ](https://learn.microsoft.com/en-us/azure/healthcare-apis/fhir/migration-faq)** — Current FAQ: deprecatedSep30,2026; no new deployments afterApr1,2025. Migrate to Azure Health Data Services FHIR service, extension assistance via support.; accessed 2026-12-22.
- **[H4] [Fabric healthcare data foundations](https://learn.microsoft.com/en-us/industry/healthcare/healthcare-data-solutions/data-architecture-and-management)** — Medallion/source namespaces/FHIR R4 silver patterns. Internal bronze staging is transient and not a public stable schema/long-term immutable archive.; accessed 2026-12-22.
- **[H5] [Databricks reference architecture](https://docs.databricks.com/aws/en/lakehouse-architecture/reference)** — Authorized file/stream ingestion, normalized Gold, governance and serving patterns; not a claim of native operational FHIR server conformance.; accessed 2026-12-22.
- **[H6] [Snowflake semi-structured ingestion](https://docs.snowflake.com/en/user-guide/semistructured-intro)** — JSON/VARIANT/nested data loading supports engineering patterns, not automatic FHIR profile validation or patient-purpose authorization.; accessed 2026-12-22.
- **[H7] [FHIR changes streaming to BigQuery](https://docs.cloud.google.com/healthcare-api/docs/how-tos/fhir-bigquery-streaming)** — FHIR changes versus CloudStorage import path differ; imports aren't streamed. Analytics/AnalyticsV2 schemas and latest-resource views differ; migration requires new dataset/config.; accessed 2026-12-22.
- **[H8] [HealthLake FHIR export](https://docs.aws.amazon.com/healthlake/latest/devguide/reference-fhir-operations-export.html)** — Authorized bulk exports to S3 NDJSON, each object one resource type. Export scope and modification-time parameters don't equal a business visit metric.; accessed 2026-12-22.

> 企业医院行政运营架构，全部预算/流程合成；无患者数据、诊疗/分诊建议、临床评分、医护绩效画像或真实预约/云调用。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
