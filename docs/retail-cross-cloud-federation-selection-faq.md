# 零售多云经营分析选型 FAQ：就地查询、缓存与统一湖仓副本是不同成本/权限合同

> [English](retail-cross-cloud-federation-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/retail-cross-cloud-federation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/retail-cross-cloud-federation/cards.zh-CN.html)
> 零售多云Data+AI参考与合成运维预算；未运行跨云查询、复制/cache或权限/地域PoC，不宣称零数据移动、零egress或等价性能。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Adhoc/迁移验证可先就地查询，高频经营分析再评估受治理副本**：衡量源OLTP压力、remotecompute、网络、cache、时效/完整性与团队责任，不按“zero-copy”名字决定。
- **Source-resident不等于从未在别处保存数据**：OneLakefilecache、Googlecrosscloudcache/globaltemporaryresults与分析gold副本分别核地域/保留/退出。[F1][F8][F9]
- **Identity passthrough、delegatedconnection和tablepolicy不同**：OneLakeSQLdelegatedowner、外部shortcut、BigLakeserviceaccount、UC foreigncatalog与Athena connector各自验收。[F2–F4][F7][F10]
- **Open table/catalog互通要落到具体path/client/read/write/version**：DatabricksSnowflakecatalogread/fallback与HorizonIRC支持矩阵不是同合同；Icebergstorage/Fail-safe/外部volume责任不同。[F4–F6]
- **五平台入口不等相同SLA/成本或企业语义**：对账与goldmetrics/Agentscope仍独立，remotequery失败不让模型猜全公司数据，完整报价空白保持unknown。

## 🎯 客户与架构师 Q&A

### Q1: 总部零售数据分布多个云，先联邦查询还是全部复制到一处？

先确定业务查询是临时探索/迁移PoC还是高频经营看板/问数，以及源OLTP可承受负载、数据时效、完整性、身份与地域边界。Adhoc可以减少先建管道的工作，高频重复分析可能更适合受治理gold副本、缓存或catalog直接读。复制有同步/storage/修正成本，联邦有remotecompute/egress/可用性依赖；都需要同一获准指标/期间。先保护结账交易，再按真实查询形状/并发/remotebytes与团队能力选，不把source在原处等于没有数据移动。

### Q2: OneLake shortcut真的零副本、源RLS永远按终端用户执行吗？

Shortcut是pointer，外部文件可cache在Fabricworkspace，retention1–28日且访问重置，较新sourcefile会更新cache。[F1] 默认same-tenant可passthrough，external/crosstenant是delegated；DirectLakeoverSQL/TSQLdelegated使用itemowner而非终端user targetidentity。OneLakeroles仍按模式限制用户，但Admin/Member/Contributor与Viewer不同，producer/consumerRLS/CLS还有约束，不能概括全量透传。[F2] 删除shortcut不删target，删除shortcut内部且有targetwrite可删真实target；本研究不执行。核SQL/Useridentity、source/consumer、缓存地域和当前角色。

### Q3: Databricksquery与catalogfederation为何成本/性能路径不同？

Queryfederation通过JDBC pushdown在remoteDB和Databricks都执行；catalogfederation直接读objectstorage，只在Databrickscompute执行，仍有storage/network费用与源资格。[F3] Bothfederation是readonly，Sparkdatasourcewrite另路，不能让BI/Agent自动把queryroute当交易write。SnowflakemanagedIceberg可走catalogdirectread，non-Iceberg或不符合路径会fallback到Snowflakequery，版本/auth/authorizedpaths/storagecredential/refresh需核。[F4] Fallback改变真实compute/费用和权限路径，不能只看catalog创建成功，也不关certificate checks求连接green。

### Q4: Snowflake/Horizon/Iceberg是否保证任意五平台、RLS和backup无缝兼容？

不是。Snowflake-managedstorage与customerexternalvolume的保护/计费不同：前者permanent对象可有Fail-safe，后者storage/保护由customer/provider负责；crosscloud/region仍有compute/services/egress。[F5] HorizonIRC可给合格externalenginesread/write，但具体engine/catalog/clientmatrix、auth与权限要核。Snowflake页面UCnotannounced/Fabricindevelopment，与Databricks另一catalogfederation文档不应扁平合并成“都支持”或“都不支持”；指定protocol/path/version、read/write/fallback并PoC。[F4][F6] Catalog/tableformat不自动复制企业语义、sourcepolicy、全应用DR或长期归档。

### Q5: BigQuery/BigLake与AWSAthena有哪些会影响“就地”判断的细节？

BigLake用serviceaccountdelegation连接storage，tablefinegrainpolicy与用户直接storageaccess分开，普通external/EXTERNAL_QUERY路径不同。[F7] Googlecrosscloudcache可在queryregion存at-rest块，globalqueries会复制remote结果到primarytemp表；region/opt-in/retention/资格本班只搜索核，不能说所有方案完全不复制。[F8][F9] Athena有Gluefederatedcatalog和AthenaDataCatalog两类，2026-04-21后某些新Glueconnectors无需Lambda，而custom/旧类仍需；readonly、views/SecretsManager/privateendpoint/passthrough限制依source核。[F10] 不沿用“所有Athena联邦都Lambda”或“只copy一次就零egress”。

### Q6: 生产PoC/TCO要验证什么，而不是只证明SELECT能跑？

固定currentcaller/connectionowner、query形状/时效/语义、remote扫描与cache/副本地域；测warm/cold、fallback、源压力、授权撤销、source/schema变化、partialremote失败、key/日期对账和退出。查OneLakerole/consumerRLS、UC/SourceDB路径、catalogclient支持、BigLake/Athena权限与write禁止，不从SQL成功认证全企业权限。成本含remote/localcompute、egress/cache/storage、catalog/API、同步/运维、BI/AI/审计、迁移双跑。A/B150dataproducts只合成维护预算；真实SLA/省钱与法律地域资格未验。

## 🧭 架构、决策树与时序

多云零售数据通过querypushdown、catalog/objectread或获准副本进入统一经营语义。源端身份/负载、query/caches/副本地域、currentconsumerread与fallback各自验收；写回另路。

```mermaid
flowchart TD
 A[零售多云经营分析] --> B[冻结source压力 时效 身份 region与指标]
 B --> C{临时adhoc/迁移探索?}
 C -->|是| Q[核queryfederation/pushdown]
 C -->|否| R{已具备可读catalog/objectpath?}
 R -->|是| K[核catalog/objectread与client支持]
 R -->|否| M[核获准分析副本与同步]
 Q --> F[Remote/localcost fallback cache/临时copy]
 K --> F
 M --> F
 F --> P{Current权限/地域/完整性已验?}
 P -->|否| H[HOLD/partial;不猜全公司数据]
 P -->|是| S[Gold BI/Agent获准消费]
 S --> X[完整PoC/TCO与独立write/退出]
```

```mermaid
flowchart LR
 S[Approved retail multi-cloud sources] --> Q[Query pushdown]
 S --> C[Catalog/object-storage reads]
 S --> M[Authorized analytical replicas]
 Q --> R[Remote/local compute and results]
 C --> R
 M --> R
 R --> P[Cache/temp/replica region andlifecycle]
 P --> G[Approved gold/semantic versions]
 G --> A[Current-authorized BI/Agent asof/coverage]
 I[Identity owner delegation sourcepressure fallback] -.-> Q
 I -.-> C
 I -.-> A
 A --> X[Separate operational writes/exit approval]
```

```mermaid
sequenceDiagram
 participant U as Retail analyst
 participant E as Query engine
 participant S as Remote source/catalog
 participant P as Data policy/lifecycle
 U->>E: Currentauthorized metrics/asof request
 E->>S: Approvedconnection/objectread/pushdown
 S-->>E: Result orfallback/partialfailure
 E->>P: Cache/temp/replica region andscope
 P-->>U: Reviewed scoped result orHOLD
 Note over U,P: Source-resident does not mean no copied results/caches or guaranteed access inheritance
```

![多云零售：就地/缓存/副本→获准经营语义](enterprise-data-ai-20261225/retail-cross-cloud-federation/architecture.zh-CN.svg)

**Source-resident、query临时结果、filecache与gold副本不同；source/consumer身份、访问撤销与write授权独立。**

## 📊 平台与架构选型矩阵

| 平台路径 | 客户/访问模式 | 真实compute/data | 身份/治理 | PoC/边界 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [F1][F2] | M365/OneLake统一入口 | Pointer/cache或mirrorcopy；schema同步 | User/delegatedowner；role与producer/consumer限制 | Target/revoke/cache/内部delete/region | Compute/cache/egress/copy/BI/治理 |
| Databricks [F3][F4] | UC adhoc/混合migration | Query双compute；catalogobjectread；fallback | Connection/UC/source/authorizedpath不同 | Client/version/tabletype/actualpath | Remote+local/egress/catalog/运维 |
| Snowflake [F5][F6] | Iceberg/openengine与SQL | Storage/catalog/IRC不同；crosscloudcost | Existingroles/policies/vendedcred需route验 | 外部client支持/managedexternal保护 | Compute/services/API/storage/egress |
| Google [F7–F9] | External/BigLake/global查询 | Delegatedread/cache/tempresultcopy | Table/storageaccess与region/optin不同 | FullAPI/region/privacy待PoC | Compute/storage/cache/egress/治理 |
| AWS [F10] | Athena多source读取 | Gluefederated/Lambdaconnector不同 | Source/currentcaller/LakeFormation路径核 | Readonly/SecretsManager/passthrough | Query/source/connector/spill/egress |

不是五平台zero-copy/最高性能榜。相同源驻留或openformat不能当相同路径、RLS/DR/region与收费资格。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N跨云dataproducts；分散query支持A=5000+90N，整合catalog/copy支持B=14000+30N。只是维护假设，非remote/localcompute或真实egress价。

`A = 5000 + volume × 90; B = 14000 + volume × 30`

| 跨云dataproducts N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 6,800 | 14,600 |
| 150 | 18,500 | 18,500 |
| 400 | 41,000 | 26,000 |

合成维护交点: **150** cross-cloud data products. 150只是维护算术；不是catalog资格、cache收益、SLA或真实价格阈值。

未运行federation/copy/cache、验证source/consumer权限或法律地域；OpenAPI/client兼容与真实cost/P95均待PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 冻结adhoc/高频/时效与源OLTP压力
- [ ] 分query/catalog/object/copy/cache路径
- [ ] Source/user/owner/delegatedidentity明确
- [ ] Currentconsumer/RLS/CLS/role负测
- [ ] Catalog/protocol/client/version/readwrite核
- [ ] 检测fallback与真实compute/data移动
- [ ] Cache/temp/replica地域/保留/撤销评审
- [ ] Source/schema变化与partialfailure显式
- [ ] Gold语义/Agent/asof与写回退出分开
- [ ] 补remote/local/egress/catalog/BI/AI/运维报价

### 每日能力突破雷达（已核验与未核验分开）

本班Databricks12月23说明query/catalog/managedIceberg/fallback不同。[F3][F4] AWS当前某些新Glueconnector无需Lambda，不能沿用旧统一假设。[F10] OneLakecache/delegation与Googletemp/caches不是零数据移动；Horizonclientmatrix仍按具体path核。[F1][F6–F9] 无12月25/26launch或本研究省钱/P95突破。

### Sources / 来源

- **[F1] [OneLake shortcuts](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcuts)** — Fetched:source pointers/schema sync andfilecache1–28days,owner versususer identity modes;externaldelegation;shortcut deletion versusdeleting inside target differs. Copies/cache/egress notuniversally eliminated.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F2] [OneLake shortcut security](https://learn.microsoft.com/en-us/fabric/onelake/onelake-shortcut-security)** — Fetched:shortcut/target permissions,DirectLakeoverSQL/TSQL delegated owner-context exceptions,Admin/Member/Contributor role scope andproducer/consumer RLS/CLS restrictions. External shortcuts alwaysdelegated.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F3] [Databricks query/catalog federation](https://docs.databricks.com/aws/en/query-federation/)** — Fetched December23:query executes remoteJDBC+Databricks,whereas catalogreads objectstorage onDatabrickscompute;bothfederation routes read-only. Spark datasourcewrites separate,source/clientrequirements differ.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F4] [Snowflake catalog federation in Databricks](https://docs.databricks.com/aws/en/query-federation/snowflake-catalog-federation)** — Fetched December23:managedIceberg directread versusnon-Iceberg/fallback query;authorizedpaths,storagecredentials,versions/privileges/refresh andfallbacks. Do not disablecertificate checks to force connectivity.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F5] [Snowflake Iceberg storage/catalog](https://docs.snowflake.com/en/user-guide/tables-iceberg)** — Fetched:Snowflake-managedstorage versusexternalvolume protection/billing;catalogintegration/currentmetadata;crosscloudcompute/egress distinct. Managedpermanentstorage canhaveFail-safe,externalcustomerstorage notsame.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F6] [Snowflake Horizon external engines](https://docs.snowflake.com/en/user-guide/tables-iceberg-access-using-external-query-engine-snowflake-horizon)** — Fetched:RESTcatalogengine read/write withpermissions;clientcatalogmatrix notuniversal,UCnotannounced/Fabricindevelopment inthispage differs fromotherfederation routes. Meter/billingstartqualification pending;no blanketinteroperability/freeAPI assumed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F7] [BigQuery external sources](https://docs.cloud.google.com/bigquery/docs/external-data-sources)** — Current officialsearch:BigLake serviceaccountdelegation separates tableaccess fromstorageaccess;ordinaryexternal/federated paths differ. FullGooglepage unavailable;not allpaths/regions validated.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F8] [Google cross-cloud caches](https://docs.cloud.google.com/lakehouse/docs/about-cross-cloud-data-access)** — Current global officialsearch:remote fileblocks cancache atrest inqueryregion,metadata/access checks andresidency review required. DirectGoogletransport unavailable;no actualcache/policytested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F9] [BigQuery global queries](https://docs.cloud.google.com/bigquery/docs/global-queries)** — Officialsearch:remote subqueryresults copied toprimarytemporarytables withretention/opt-in requirements. Not universalno-copy ordefaultGA/regionqualified;fullcapabilities nottested.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[F10] [Athena federated query](https://docs.aws.amazon.com/athena/latest/ug/federated-queries.html)** — Fetched:Gluecatalog versusAthenaDataCatalog connectors;certainnewGlueconnectors afterApril21,2026 noLambda,others/customLambda;read-onlywrites unsupported,views inGlue,SecretsManagerprivateendpoint/passthrough limitations.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向零售、多云Data/AI、identity、FinOps与合规负责人；公开参考/合成预算，不给出native互通、地域或write批准。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
