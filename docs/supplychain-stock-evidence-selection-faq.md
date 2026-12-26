# 供应链库存问数 FAQ：可查询数量、source 时效、业务 ATP 与预留 authority 分开

> [English](supplychain-stock-evidence-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/supplychain-stock-evidence/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/supplychain-stock-evidence/cards.zh-CN.html)
> 库存/订单协同 Data+AI 架构与复用合成数量/age练习；无真实库存、ERP/CDC/query、预留/采购/付款操作或native时效实测。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **查询快不等库存新**：库存、reservation/outbound、单位/location、as_of/sourcecomplete/更正和currentrights不同，不能直接库存总数当ATP。
- **把ERP预留权留在权威系统**：湖仓/BI/DataAgent提供受审readfacts与出处，不因数量正值、sharedread或jobgreen自动下单/采购。
- **五平台的capture/apply/query时效不同**：Mirroring、AUTOCDC/snapshots、targetlag、BQapplywatermark/runtimeMerge、Syncedstate逐项核。[A1–A8]
- **合成60只证明声明算术**：120-35-10-15=60，age30policy/age31HOLD、unknown/null、signeddeficit保留；不认证sourceidentity或fullATP。
- **优先闭合业务keys/单位/完整性，再比全价**：ERP/query/AI/网络/运维/历史/迁移价不全保持unknown，不把低latency当成功预留。

## 🎯 客户与架构师 Q&A

### Q1: 实时库存问数为什么不能只SELECT总数然后让Agent预留？

固定SKU/location/单位/tenant、库存状态/版本/as_of、reservation/outbound非重叠口径、安全库存policy、in-transit/leadtime/expiry/合同与sourcecomplete。Copper保获准transactions/events/快照，silver做keys、幂等、迟到更正、质量，gold形成客户批准的available/ATP口径与权限。库存减预留的简单算术只是分析，不含所有业务约束/当前事务竞争；正值不等可承诺。ERP/WMS/OMS受审原子预留/采购authority独立，DataAgent只读证据，不自动执行。缺source/units/age/权限HOLD，不把missing当0。

### Q2: 合成练习的60、HOLD、unknown和负数分别证明什么？

复用原有quantity/age/completenessreference：声明inventory120、reserved35、pendingoutbound10、safety15→60；maxage30是syntheticpolicy，不是cloudSLA。Reservationage31会HOLD，即使保留算术60也不能用于预留；reservedunknown→availableNULL/HOLD，不缩小scope或默认0；inventory50→signedavailable-10，不clip成0。Incomplete flagsHOLD，所有business_write_authorized=false。声明数据不证明realidentity、source全量、事务一致、fullATP、合规或业务批准。仅用于解释代码边界，summary与seal保存实际计算。

### Q3: Fabric与AUTOCDC的当前镜像/快照为何仍需sourcecoverage合同？

SQLMirroring有primary/CDC冲突/表列类型/precision/DDLreseed/coverage与source权限不透传等，querycopy成功不等stock/currentreservation全量。[A1][A6] AUTOCDC与FROM SNAPSHOT的keys/ordering、SCD1统一target、snapshot缺keys可判delete、triggered/数据类型/流条件要核。[A2] 部分库存snapshot不能当完整权威，更正/迟到和reservationstream的sourceposition不同，streamwatermark不证明全部业务events。[A7] 同location/key/单位/时点join与goldcurrentroles都验，不用jobgreen认证ERP state或一次业务预留。

### Q4: Snowflake与BigQuery的freshness设置能否直接作库存SLA？

Snowflaketargetlag是best-effortstaleness，非固定refreshinterval；min60、rootpipeline/协调/Downstream无consumer与软依赖不同，实际lag要测。[A3] BQCDC需defaultstream/protobuf/PK与compute，querymax_staleness/applywatermark/RuntimeMerge影响可见版本、查询cost和pruning；失败apply/delete可能保留数据。[A4] Sourcecapture、sinkapply、query返回、业务as_of不是同一个clock。Inventory与reservation各sourcecurrent/complete/单位key要核，不能拿target或P95query证明全部currentATP，tightauthoritative操作应回ERP正式policy。

### Q5: AWSzeroETL/sharedstock读权与权威库存怎样区分？

RedshiftdefaultSynced/read-onlybase、sourcegone后FAILED但olddata可query、keys/collation/history/ingesttransform边界不同。[A5] Synced不证明应用端订单/reservation已完整，UNKNOWN/FAILEDsource不要视为当前库存。Supplierexternalshare是readonly，consumerpolicy/tenant/geo与sourcecontext不同；shareaccepted/livepointer不授ERP预留权。[A8] 保sourceversion/as_of/owner、native错误与reviewstate，reader/ETL/ERPwriter身份隔离。只有获准权威系统检查当前业务约束并commit预留，湖仓仍可做解释/规划/审计。

### Q6: PoC/TCO怎样把quantity、queryP95和预留闭环分开？

获准cases核SKU/location/单位/key、stock/reserved/outbound不重叠、sourceas_of/完整/late/correction/TTL/快照、CDC/reseed/sinkapply/lag/失败、currentroles、ERP正式并发/版本/审批及可追踪receipt。Quantity算术/heldstate、nativefreshness/queryP95、fullATP与commitreservation是独立输出；本研究只跑syntheticreference，不跑ERP/云或预测。合成A10500+22N/B22500+7N在N800千stock支持单元各28100，非nativeprice/库存收益。完整价含source/同步/湖仓query/BI/AI/网络、日志/审计/运维与双跑，报价unknown不排名。

## 🧭 架构、决策树与时序

Approvedstock/orderfacts→keys/单位/as_of/完整gold→currentrights问数→ERPauthority单独审；query速度、声明quantity、sourcefreshness与预留commit不同。

```mermaid
flowchart TD
 A[Inventoryquestions] --> K[SKU/location/单位/key合同]
 K --> S{Stock/reservation完整fresh?}
 S -->|否或未知| H[HOLD;不unknown0]
 S -->|是| Q[Approvedgold/readonlyquestion]
 Q --> V[Sourceversion/rights/业务ATP条件]
 V --> R{需要预留/采购动作?}
 R -->|否| E[受审evidence]
 R -->|是| P[权威ERP正式policy/commit]
 Q -.-> N[数量不自动授写权]
```

```mermaid
flowchart LR
 S[ApprovedERPfacts] --> B[Bronze/silverquality]
 B --> G[Goldkeys/units/as_of]
 G --> Q[ReadonlyBI/Agent]
 I[Currentreader/sourcecomplete] -.-> Q
 Q --> R[Reviewedquantityevidence]
 P[ERPauthority/businessconstraints] --> C[Formalreservationreceipt]
 R -.-> P
 C -.-> S
```

```mermaid
sequenceDiagram
 participant U as User
 participant G as Gold
 participant E as ERP
 U->>G: Currentidentity/SKUquestion
 G-->>U: Quantity/as_of/issues/HOLD
 U->>E: Approvedbusinessrequest
 E-->>U: Formalpolicy/receipt
 Note over U,E: Readquantitynotreservationauthority
```

![库存协同：quantity、source时效与ERPauthority分层](enterprise-data-ai-20261226/supplychain-stock-evidence/architecture.zh-CN.svg)

**Declaredquantity、source/record时效、capture/apply/query可见、currentrights、fullATP与ERP业务commit不同。**

## 📊 平台与架构选型矩阵

| 组合 | 同步/状态 | 可见/时效 | 业务/权限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [A1][A6] | Mirroring/coverage | Gold/currentroles | SourceRLS≠target | Keys/types/reseed/as_of | CU/source/query/AI |
| Databricks [A2][A7] | CDC/snapshot/current | Ordering/late/apply | Partial≠complete | Keys/snapshot/rights | Compute/source/query |
| Snowflake [A3] | Dynamicgold | Best-efforttargetlag | Query≠ERPcommit | Source/lag/units | Ingest/query/AI |
| Google [A4] | CDC/upsertdelete | Applywatermark/runtime | Currentcopy≠fullATP | Failure/cost/pruning | Apply/query/store/AI |
| AWS [A5][A8] | ZeroETL/share/gold | Synced/oldFAILEDdata | Readonly≠writer | Sourceas_of/coverage | Source/query/AI |

不是同30secSLA或ATP/写权榜；syntheticagepolicy与nativefreshness参数不同。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千stock支持单元；A10500+22N/B22500+7N，800时各28100。非nativeprice/ATP/收益。

`A = 10500 + volume × 22; B = 22500 + volume × 7`

| 千库存支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 12,700 | 23,200 |
| 800 | 28,100 | 28,100 |
| 1,500 | 43,500 | 33,000 |

合成库存问数支持交点: **800** thousand stock-support units. 800不证明native同步/querySLA、库存完整、写权或价格。

只跑复用syntheticquantity/age/completeness函数；未跑ERP/CDC/云query/真实sourceidentity或fullATP。


## 🛠️ 售前与生产落地 Checklist

- [ ] SKU/location/单位/tenantkeys
- [ ] Stock/reservation/outbound非重叠
- [ ] Sourceas_of/version/complete
- [ ] Late/corrections/snapshots/TTL
- [ ] Capture/apply/queryfreshness分离
- [ ] Currentreader/ETL/ERPwriter
- [ ] Unknown/age/incompleteHOLD
- [ ] FullATP/正式ERPpolicy
- [ ] Receipt/并发/审计/恢复
- [ ] 全quote/双跑/非30seccloud承诺

### Synthetic stock evidence / 合成库存证据

复用合成声明：120-35-10-15=60；age30是声明policy，reservation31→HOLD仍不能写。Unknown→NULL，signed-10不clip。不是ERP/CDC/fullATP或identity测试，business_write_authorized始终false。

| Case | State | Declared available units | Issues | Reservation authorized |
| --- | --- | --- | --- | --- |
| Fresh complete declarations:60 units | analysis-ready | 60 | none | false |
| Reservation age31:HOLD | hold | 60 | reservation_age_seconds: exceeds the declared age policy | false |
| Unknown reservations:HOLD | hold | unknown | reserved_units: unknown | false |
| Signed deficit:-10 | analysis-ready | -10 | none | false |
| Incomplete inventory scope:HOLD | hold | 60 | inventory_scope_complete: not declared complete | false |

[Sealed declarations/results](enterprise-data-ai-20261226/supplychain-stock-evidence/summary.json)

### 每日能力突破雷达（已核验与未核验分开）

FreshAUTOCDC12月23sharedordering/snapshot、Snowflaketargetlag语义、BQfullpageapply/runtimeMerge、SQLMirror/Redshiftstate与supplierread共享。[A1–A8] Synthetic30policy不是nativebenchmark。

### Sources / 来源

- **[A1] [Fabric SQL Mirroring limits](https://learn.microsoft.com/en-us/fabric/mirroring/azure-sql-database-limitations)** — Freshprimary/CDCconflict/coverage/types/DDL/sourceRLSnotpropagate;queryablecopy notfullcurrentATP.; accessed 2026-12-27.
- **[A2] [Lakeflow AUTO CDC](https://docs.databricks.com/aws/en/ldp/cdc)** — FreshDecember23CDC/snapshot/currentSCD1/sharedordering/absentkeysdelete/requirements/triggered;partial snapshotnotauthoritativeinventory.; accessed 2026-12-27.
- **[A3] [Snowflake target lag](https://docs.snowflake.com/en/user-guide/dynamic-tables-target-lag)** — Freshbest-effortstalenessnotrefreshinterval/min60/rootpipeline/coordination/downstreamnoschedule/softdependencies;notinventorySLA.; accessed 2026-12-27.
- **[A4] [BigQuery CDC](https://docs.cloud.google.com/bigquery/docs/change-data-capture)** — Freshfullpagedefaultstream/protobuf/PK/upsertdelete/applywatermark/maxstaleness/runtime mergecost/pruning/faileddeletes;notallsourcefresh orERPauthority.; accessed 2026-12-27.
- **[A5] [Redshift zero-ETL](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl.reqs-lims.html)** — FreshSynced/readonlybase/sourcegoneFAILEDolddataqueryable/keys/collation/history/noingesttransform;notstockcomplete/committedreservation.; accessed 2026-12-27.
- **[A6] [OneLake reader policies](https://learn.microsoft.com/en-us/fabric/onelake/security/table-column-row-security)** — Freshgrantmodels/enginefilterblock/roles/CLS/RLS;datareadnotbusinesswriteauthority.; accessed 2026-12-27.
- **[A7] [Databricks watermark](https://docs.databricks.com/aws/en/structured-streaming/watermarks)** — Freshlate/outputs/streamduplicates/multiinputminmax;streamcountnotcomplete businessinventory.; accessed 2026-12-27.
- **[A8] [Supplier sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Freshinplace/consumerpolicy/tenantgeo/readonly;sharingstockdata notcurrent ATP/reservationauthority.; accessed 2026-12-27.

> 供应链Data/ERP-WMS-OMS/BI/AI/identity共同评审；公开/synthetic，无真实库存/预留/采购/付款。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
