# 金融监管数据产品选型 FAQ：源截止、获准报送版本与监管回执是三条证据链

> [English](financial-regulatory-data-products-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/financial-regulatory-data-products/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/financial-regulatory-data-products/cards.zh-CN.html)
> 监管报送数据准备与解释架构参考，含合成支持预算；不使用真实金融/客户数据，不给法定口径/期限，不提交、修订或认证报送，不测云性能。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先冻结业务截止与source完整性，不先冻一个timestamp**：账户/交易/余额/对手方/币种及更正需要可追溯mapping与获准schema。
- **历史查询不等获准report release**：Fabric UTC/latestschema、Delta log/data、Snowflake object/edition、BQ snapshot与AWS history各有scope。[L1–L7]
- **原版、修订版和最新经营问数分开**：release保存data/schema/SQL/metrics/roles/approval引用，后续更正不覆盖旧receipt。
- **锁定archive不代当前read或法律批准**：WORM/record/retention按对象策略核，不解保护、不把保留天数写成监管统一要求。[L8][L9]
- **AI只读解释当前允许的版本与差异**：生成/校验、提交、平台收到、监管受理与业务批准分别登记；unknownHOLD，不自动报送。[L10]

## 🎯 客户与架构师 Q&A

### Q1: 金融客户要可审计监管报表，架构师先定义哪三种时间？

业务期间/截止决定哪些交易余额属于本次报送；源接收/修订时间决定截止时已掌握哪些事实；平台data/schema/SQL/metric版本决定报告如何复现。先把loan/account/transaction/counterparty与currency映射的owner、完整性、高水位、补数/late更正明确，不能只有一个“截至午夜”timestamp。铜层保留获准原事实与源keys，银层检查关联/币种/版本，金层按批准的报送mapping构造数据产品。法定规则、格式、deadline与签批由客户合格负责人决定，本研究不指定法规或真实金额。

### Q2: 为什么Fabric Time Travel和更长retention不能自动满足报送复现？

Fabric statement-wide FOR TIMESTAMP AS OF以UTC查询历史data，当前schema参与，Warehouse与SQLendpointpreview及retention路径不同。[L1] 历史查询不证明源已关账、mapping/SQL/语义版本没变或当时用户roles复原。Warehouse默认30、范围1–120calendar days是技术配置，实际time_travel_retention_cutoff_date与设置可不同，调长不会恢复已清理历史。[L2] 要保存获准release的源version/完整性、schema/SQL/metrics与approval/receipt，必要archive按策略设计；不因需要复现而撤销currentRLS或延长所有敏感副本无审查。

### Q3: Databricks、Snowflake与BigQuery的历史版本有哪些不等价？

Databricks log与data retention需同时满足，默认30/7不同，in-commit timestamp改善copy/replication后timestamp解析，但不证明业务截止或全源已齐。[L3] Snowflake历史查询用current schema、edition与permanent/transient/temp窗口不同，Fail-safe不是普通自助history。[L4] BigQuerysnapshot data只读但metadata、expiry/access可改，region/org、streamingbuffer/外部表/view限制与crossregionfullcopy成本不同。[L5] 平台snapshot不自动保存审批、模型/语义、client缓存和监管回执；按报告对象清单与原始source引用核，而不是数history天数。

### Q4: AWS history/Synced能否证明报告是监管当时接受的版本？

不能。Zero-ETL history默认off、按supportedsource/type开，active/create/deleteUTC记录source变化，DroppedSource保留与成本不同；记录版本并不是业务validtime或报送批准。[L6] SVV_INTEGRATION_TABLE_STATE的Synced、checkpoint、Failed/Resync/DroppedSource是replication状态，且superuser可见，不应该直接把该视图权限扩给所有报告读者。[L7] 原source各database/表完整性、currency/key/更正和cutoff仍独立。监管submitID/receipt/ack/error/acceptance来自获准传输/监管接口，不能由一个warehouse green推“已受理”。

### Q5: 报送原版、修订版、archive与Agent解释怎样配合？

以releaseID串联获准source范围、data/schema/SQL/metric版本、审批人/职责、生成hash、提交payload版本及独立receipt；修订版有parent release/更正理由，保留旧版而不覆盖回执。最新经营问数与旧版解释要清楚标识，不让聊天上下文自动选latest。BlobWORM与SharePointrecord/hold/附件/version规则不同；保留内容可能进系统PreservationHoldlibrary，不自行改/移/删这些副本或去标签。[L8][L9] Archive防篡改不授read或法律资格；Agent按当前rights只读allowedversion与差异，不能提交、更改监管结论或复活已撤角色。[L10]

### Q6: PoC/TCO如何覆盖可运营性，不能只比查询快？

用获准synthetic/脱敏数据核late/backfill/修订、错误counterpartykey/currency、缺源/unknown、schema更新、旧release与currentrole负测、cache/export/受保护archive和独立submitreceipt。生成成功/提交成功/接收/业务受理分开，空数据不当zero暴露，未经核验不说“合规”。真实预算含ingest/history/双版本、query/BI/AI、archive/hold、审计/复核/传输adapter、迁移双跑与演练；native CU/DBU/credit/slot/RPU不等价。合成支持A10000+80N/B24000+40N在N350千release维护单位各38000，不是法规成本、实际报送费用或性能拐点。

## 🧭 架构、决策树与时序

获准source业务截止/接收版本→铜银金数据产品→release data/schema/SQL/approval→独立获准提交/receipt；旧版解释与latestanalytics分开，archive/currentread不等报送批准。

```mermaid
flowchart TD
 A[监管数据产品需求] --> B[获准业务口径/cutoff/source范围]
 B --> C[Keys/currency/完整性/version]
 C --> V{源与mapping已核?}
 V -->|否| H[HOLD;不填zero或合规]
 V -->|是| G[Gold+release schema/SQL/approval]
 G --> R[独立获准submitID/receipt]
 R --> E[原版/修订parent/审计]
 E --> Q[Currentrights只读解释]
 Q --> T[Archive对象策略与完整TCO]
```

```mermaid
flowchart LR
 S[Approvedsource facts] --> B[Bronze received/version]
 B --> M[Silver keys/currency/quality]
 M --> G[Gold mapping/cutoff]
 G --> R[Approvedrelease data/schema/SQL]
 R --> X[Separatesubmit adapter/receipt]
 R --> A[Protectedarchive]
 R --> Q[Currentrights Agent/BI]
 C[Corrections/parentrelease] --> R
 I[Identity/approval/retention] -.-> A
 I -.-> Q
 X --> N[No AI regulator acceptance]
```

```mermaid
sequenceDiagram
 participant S as Source owner
 participant G as Data product owner
 participant R as Reporting approver
 participant T as Submit adapter
 participant A as Read-only Agent
 S-->>G: Approvedcutoff/version/completeness
 G-->>R: Release/data/schema/SQL evidence orHOLD
 R-->>T: Separatelyapprovedpayload
 T-->>R: Actualsubmit/receipt/error
 R-->>A: Allowedrelease/correction references
 Note over S,A: Generation/transport/acceptance aredifferent
```

![监管数据：source截止、release与回执分层](enterprise-data-ai-20261226/financial-regulatory-data-products/architecture.zh-CN.svg)

**业务截止、source版本、平台history、获准release与监管receipt独立；currentidentity/法律批准/retention按对象核。**

## 📊 平台与架构选型矩阵

| 平台路径 | 历史/数据 | release控制 | 权限/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [L1][L2] | UTC/data/current schema | Gold/schema/SQL/approval | Warehouse/endpoint/retention | 实际cutoff/source/currentrights | CU/history/BI/AI/archive |
| Databricks [L3] | Delta data+log/incommit | Versionedgold/UC/SQL | History非长期archive | Copy/schema/parentrelease | History/DBU/retention/审计 |
| Snowflake [L4] | Object/edition/current schema | Release/roles/semantic | TimeTravel≠Fail-safe | Retention/metadata/receipt | Storage/credits/AI/archive |
| Google [L5] | Snapshot readonlydata | Release/mapping/versions | Mutablemetadata/expiry/region | Buffer/copy/currentpolicy | Snapshotcopies/query/AI |
| AWS [L6][L7] | History/state/checkpoint | Gold/release/approval | Defaultoff/source/types/viewrights | Actualscope/submitreceipt | Versions/query/storage/adapter |

五平台历史功能不是统一法定保留或监管认证。Source/data/controlplane/archive与真实受理接口须逐项核，不按schema/时间天数排名。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千release维护单位；A10000+80N/B24000+40N，350时各38000。不代表监管报价、法律期限或查询throughput。

`A = 10000 + volume × 80; B = 24000 + volume × 40`

| 千release维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 14,000 | 26,000 |
| 350 | 38,000 | 38,000 |
| 700 | 66,000 | 52,000 |

合成监管release维护交点: **350** thousand release-maintenance units. 350只为支持预算，不是法定规模、可报送资格或nativeprice。

未处理真实金融数据或执行submit/amend/archive保护变更；sourcecomplete、法规/格式/期限、receipt/业务受理、P95均待客户授权验证。


## 🛠️ 售前与生产落地 Checklist

- [ ] 业务期间/接收时间/platform版本分开
- [ ] Counterparty/currency/sourcekeys获准
- [ ] 全源完整性/watermark/late更正
- [ ] Release data/schema/SQL/metric/approval
- [ ] 原版/修订parent/receipt保留
- [ ] Currentrights历史问数/cache/export负测
- [ ] Archive/hold/record按对象策略核
- [ ] Submit/receive/acceptance状态独立
- [ ] 不自动提交或伪填合规/zero
- [ ] 完整价含history/adapter/人工/审计/双跑

### 每日能力突破雷达（已核验与未核验分开）

重新核验Fabric实际retentioncutoff/UTC、Databricks12月23incommittimestamp、BQfullsnapshotmetadata限制及Redshifthistory/state。[L1–L7] Purview12月18retention对象规则单独核。[L9] 未确认12月26/27launch或监管性能bench。

### Sources / 来源

- **[L1] [Fabric time travel](https://learn.microsoft.com/en-us/fabric/data-warehouse/time-travel)** — FreshNovember19:statement-wideUTC/read-only data,latestschema,warehouse vsSQLendpointpreview/retention differs;notbusinessclose orapprovedregulatoryversion.; accessed 2026-12-27.
- **[L2] [Fabric retention](https://learn.microsoft.com/en-us/fabric/data-warehouse/data-retention)** — Fresh:default30/range1–120calendar days;actualcutoff maydiffer andincreasingcannotrestorecleanedhistory. No legalretentionrequirement inferred.; accessed 2026-12-27.
- **[L3] [Databricks table history](https://docs.databricks.com/aws/en/tables/history)** — FreshDecember23:data/logretention different,in-commit timestamps preservecopy/replicatedcommittime;history notlong-termarchive. No customerreproduction orcompleteness.; accessed 2026-12-27.
- **[L4] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Fresh:current schema/queryhistory,object/editionretention limits,AT/BEFORE/droppedrestore,Fail-safe notordinaryhistory. Notsourceclose/legalhold.; accessed 2026-12-27.
- **[L5] [BigQuery snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Freshfullfetch:readonlycontentsbutmutablemetadata/expiry/access,sameorg/region andcopies differ,streambuffer/external/views restrictions. Notall-source approvedrelease orWORM.; accessed 2026-12-27.
- **[L6] [Redshift zero-ETL history](https://docs.aws.amazon.com/redshift/latest/mgmt/zero-etl-history-mode.html)** — Fresh:historydefaultoff,supportedsource/types,active/create/deleteUTC,retainedDroppedSource andstoragecosts;notbusinessvalid-time orautomaticallystableapprovedsubmission.; accessed 2026-12-27.
- **[L7] [Redshift integration state](https://docs.aws.amazon.com/redshift/latest/dg/r_SVV_INTEGRATION_TABLE_STATE.html)** — Fresh:tableSynced/Failed/Deleted/ResyncRequired/Initiated/DroppedSource/checkpoint metadata,superuser visibility;notallreportusers/sourcecompletenessor regulatorreceipt.; accessed 2026-12-27.
- **[L8] [Immutable Blob storage](https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview)** — Publicfirstpartydocument:timebased/hold/container/versionprotectedwrite-delete independentofcurrentread/legalqualification. Protectionneverremoved forpublication.; accessed 2026-12-27.
- **[L9] [Purview SharePoint retention](https://learn.microsoft.com/en-us/purview/retention-policies-sharepoint)** — FreshDecember18:document/list/attachment/recordtypes differ,PreservationHoldlibrary systemcopies notdirectlyedited;versioning/locks/search/retention scope. Notuniversallegalarchive certificate.; accessed 2026-12-27.
- **[L10] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshcurrent-user/read-only/structuredsources;historicaldata access doesn'tgrantoldroles orsubmit/amend regulatory reports.; accessed 2026-12-27.

> 面向金融数据/报送、governance、privacy/identity与SRE；公开来源与合成预算，非监管/法律/财务建议或真实报送。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
