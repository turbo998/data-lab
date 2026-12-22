# 金融报送可重现选型 FAQ：能查历史、快照只读，为什么还不等于一个完整的受控报送档案？

> [English](finance-regulatory-report-reproducible-evidence-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/finance-regulatory-report-reproducible-evidence/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/finance-regulatory-report-reproducible-evidence/cards.zh-CN.html)
> 财务/监管报告证据架构与合成预算；无真实报送/账户数据、法律/会计意见、保留策略变更、锁定、导出或云端测试。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先保提交时点的完整证据包**：原提交产物、获准输入版本、水位/期间、SQL/DAX/指标/汇率定义、schema/runtime、受众与审阅记录，而不只记一个表timestamp。
- **Time Travel、snapshot、backup、WORM不同**：历史查询受窗口/对象限制，数据只读不代表metadata/期限不可变，锁定存储也不证明报告计算正确。[P1–P7]
- **选A来源原生版本/backup加同等受控封包**：同平台、依赖少且保留/恢复条件可验证；**选B独立规范化报告产品封包**：跨工具/长期重现与交付需求更强。两者都不能省掉批准的档案控制。
- **不能把所有平台说成都没有immutable能力**：Snowflake当前Backups有可选retention lock，和Time Travel/Fail-safe不同；是否覆盖本报告全部对象/引用/审批仍要核。[P3–P5]
- **固化数据不自动固化语义和权限**：当前schema、外部引用、模板/模型配置、审批产物与后来修订要分别记录，不能重跑今天的Agent就冒充当时提交件。
- **法定期限与合规结论不在本研究代定**：由专业owner批准适用要求、地域、保留/hold与处置，产品第三方评估不自动认证客户整套方案。

## 🎯 客户与架构师 Q&A

### Q1: 为什么保留了当时的数据，报表重跑仍可能不一样？

相同数据timestamp之外，指标定义、汇率/日历、schema、UDF/外部引用、SQL/DAX、runtime与格式/舍入都可能变。先保存实际提交产物和审阅/批准关联，再保存可解释它的输入与定义版本。重述/更正生成新报告版本并解释差异，不覆盖原提交证据。Data Agent会话或今天生成的SQL不是过去财务批准的替代；这里设计数据/证据流程，不给出会计确认或监管解释。

### Q2: Time Travel为什么不能直接当多年档案？

Fabric Warehouse按配置窗口保留，Lakehouse SQL endpoint又受自己的维护/可用条件；历史查询仍受schema与权限，返回的是当前schema下可用历史列。[P1] Databricks明确提醒table history不是长期归档备份，历史log可见与该版本data可读是两回事。[P2] Snowflake Time Travel同样有有限retention/edition/对象条件，当前schema与历史data不同。[P3] 不把默认窗口当法定期限，也不靠改变/缩短保留或绕过维护规则满足另一项成本目标；先按获准需求选择真实可保留/恢复的方案。

### Q3: Snowflake Fail-safe、Backups、clone是不是同一种保险？

不是。Fail-safe是最后手段的provider best-effort恢复，不是Time Travel过期后的常规历史查询。[P4] 当前Backups是离散不可修改snapshot，可附retention lock防提前删除；该lock不可撤回，长期费用与对象依赖需先审。[P5] Backup/clone/Time Travel各有对象与外部引用范围，Backups不含account级users/roles等全部环境。不能说Snowflake只有短期恢复、没有immutable选项，也不能把原生lock说成已封住所有报表逻辑、外部引用与审批。正式配置应由获准管理员与合规/数据owner设计，本轮不创建或删除任何对象。

### Q4: BQ只读snapshot和S3 Object Lock各自证明什么？

BQ官方检索原文说snapshot data只读，但metadata、access policy和expiration可更新，可restore为可写standard table；只读数据不是不可到期/删除的WORM档案。此页面直读失败，具体源/项目限制要核完整原文。[P6] S3 Object Lock保护指定object version，未自动固定某个key未来指向的latest内容，也不校验报告业务逻辑。[P7] 将具体版本/文件清单与受保护产物对应，保留/hold按批准要求，模式和管理员权能另审，不提供规避或移除保护的方法。两者都不是单独的客户合规证明。

### Q5: 一个可重现报送包至少要写明哪些边界？

这是建议合同：package/report/revision与期间、提交/更正关系、实际输出文件和具体版本/完整性清单；来源与snapshot/backup/version及业务水位；查询/参数、语义/汇率/日历/schema/runtime revision；范围/币种/缺失与对账结果；批准人角色/流程证据、访问受众、获准保留/hold与恢复测试。只存必要字段，不把密钥/凭据或不必要个人数据写进manifest。Manifest是关联证据，不自行实施WORM、授权或法律批准；恢复后还需验证真实可读、范围与数值，而非只看文件存在。

### Q6: 五个平台该怎么搭，而不是把所有表另存CSV？

Fabric用合格历史/clone能力定位来源，再补定义/输出与受控档案；Databricks固定可保留的表版本、代码/运行环境与发布产物，不把history当永久backup；Snowflake区分Time Travel、Fail-safe与可锁Backups，再补未覆盖对象/引用；BQ用合格snapshot与明确expiration/访问设计，不把read-only标签当锁；AWS用获准Redshift UNLOAD等导出或来源快照加S3版本/保留控制，查询manifest仍不包含全部语义/审批。[P1–P8] 不盲目复制所有数据，按报告必要范围选格式与恢复工具，治理/保护不匹配就换合格实现而非降级。

### Q7: 怎样公平算TCO与验收？

两条预算路径都必须包含同样批准的输入保留、输出/定义封包、访问/保留/hold与恢复证据，Time-Travel-only不合格。N个相同体量/保留/审阅/恢复范围报告包/月，合成A原生版本+封包=2000+300N，B独立规范化封包=11000+75N，在40包相交，非厂商报价。计历史/backup存储、独立版本、查询/封包、保留锁定成本、外部依赖、审阅/对账、恢复/退出与运维。PoC测试窗口外可读、schema/指标/FX修订、输出与原提交比对、拒绝与过期/hold处置、恢复和更正版本。未执行，不声称法规通过、还原成功率或性能。

## 🧭 架构、决策树与时序

获准输入版本、计算定义与原提交产物组成可审核报告包；原生历史/backup与档案保留/访问控制各自验收，修订不覆盖原始提交证据。

```mermaid
flowchart TD
 A[金融报送重现与留证] --> B[专业owner批准范围/期间/地域/保留/hold]
 B --> C[保存原提交产物及输入/定义/审批版本]
 C --> D{原生版本/backup范围满足要求?}
 D -->|是| E[原生保留加同等受控封包]
 D -->|跨工具/依赖需独立| F[规范化报告产品与获准档案]
 E --> G[核retention/锁定/访问/外部引用与恢复]
 F --> G
 G --> H{窗口/数值/受众/批准证据均合格?}
 H -->|否| I[显式缺口; 不冒称合规/可重现]
 H -->|是| J[批准归档与恢复程序]
 J --> K[更正生成新版本; 不覆盖原提交]
```

```mermaid
flowchart LR
 D[Approved source versions and watermarks] --> C[Versioned calculation and reconciliation]
 M[Metric FX calendar schema runtime definitions] --> C
 C --> O[Actual submitted output versions]
 O --> P[Reviewable report package manifest]
 D --> P
 M --> P
 A[Approval roles and submission/correction evidence] --> P
 P --> R[Qualified native backup and/or controlled archive]
 G[Approved access retention hold and residency controls] --> R
 R --> V[Restore and value/audience verification]
 V --> N[Reviewed reproduction or new correction version]
```

```mermaid
sequenceDiagram
 participant O as Reporting owner
 participant C as Calculation pipeline
 participant A as Qualified archive
 participant R as Reviewer
 O->>C: Approved scope period input/definition revisions
 C->>C: Reconcile values coverage units and output
 C-->>R: Actual submission artifact and evidence package
 R-->>A: Approved artifact/version and retention/access contract
 A-->>R: Object-specific preservation and recovery evidence
 R->>A: Authorized reproduction request
 A-->>R: Preserved inputs definitions and original output
 R->>R: Compare scope/values and record corrections as new revision
 Note over O,A: No financial data, exports, locks, holds or retention changes executed
```

![金融报送：数据历史到完整报告证据包](enterprise-data-ai-20261222/finance-regulatory-report-reproducible-evidence/architecture.zh-CN.svg)

**历史可查不等于长期档案；只读不是WORM；锁定数据不证明语义/审批正确；manifest不替代实际控制或法律意见。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 历史/保全边界 | 证据与治理责任 | TCO/PoC重点 |
| --- | --- | --- | --- | --- |
| Fabric [P1] | Warehouse/SQL endpoint财务分析 | 窗口/item/schema条件不同；历史查询非完整报告包 | 输入/语义/输出revision、实际受众与档案控制 | 历史/clone/封包/存储/恢复；不把默认window当法律期 |
| Databricks [P2] | 版本化湖仓与代码/数据工程 | history log与data retention不同，不作长期backup替代 | 表版本/时间、定义/runtime、批准输出与必要留证 | 数据/log/备份/封包/恢复/退出与运维 |
| Snowflake [P3–P5] | SQL财务产品与原生Backups | Time Travel、Fail-safe、Backups/retention lock分开 | 锁不可撤/对象与外部引用/account资产不全包 | 保留/backup/storage/查询/封包/审阅；不否认原生immutable |
| BigQuery [P6] | 只读snapshot与合格归档设计 | data只读但metadata/access/expiration可变，非WORM证明 | 官方索引证据；具体源/权限/生命周期全文待项目核 | snapshot/封包/档案/恢复/语义；未跑cloud测试 |
| AWS Redshift+S3 [P7][P8] | 受控结果导出与对象保全 | UNLOAD结果与manifest、Object Lock版本作用域不同 | 具体object version、最小访问、保留/hold与定义/审批 | query/export/storage/versions/锁定/恢复/对账；无合规认证 |

原生历史、不可变backup、对象WORM与完整报送证据是不同能力层；按批准要求组合，不以品牌标签代替方案审核。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N相同体量/保留/审阅/恢复报告包。A原生版本+同等受控封包，B独立规范化封包；两者均有合格档案控制，不能拿Time-Travel-only直接比。

`A = 2000 + volume × 300; B = 11000 + volume × 75`

| 合格同scope报告包/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,000 | 11,750 |
| 40 | 14,000 | 14,000 |
| 100 | 32,000 | 18,500 |

合成报告封包预算交点: **40** matched evidence packages/month. 40包仅为固定假设预算线相交；不是原生保留上限、法规标准或真实归档报价。

未使用真实报告/账户数据、跑历史/backup/snapshot/export、设置锁/hold/保留或执行恢复；无法规/会计意见、合规认证、恢复率或性能。BQ snapshot为官方索引内容核对。


## 🛠️ 售前与生产落地 Checklist

- [ ] 专业owner批准报告范围/期间/受众/地域与保留hold
- [ ] 保存实际提交件，不用今天Agent结果替代
- [ ] 固定来源、查询/参数、指标/FX/日历/schema/runtime版本
- [ ] 区分历史窗口、snapshot、backup、WORM与审批
- [ ] 核具体原生对象/外部引用及权限/到期范围
- [ ] manifest无凭据且仅含必要元数据
- [ ] 获准恢复核数值/完整性/受众，修订不覆盖原件
- [ ] 同scope计存储、锁定、封包/审阅、恢复/退出TCO

### 每日能力突破雷达（已核验与未核验分开）

当前Snowflake官方明确提供Backups与不可撤回retention lock，不能用Fail-safe的best-effort限制否认其native immutable能力。[P4][P5] Fabric当前历史查询文档区分Warehouse配置窗口与SQL endpoint条件、当前schema；Databricks当前文档直接提示history不作长期档案备份。[P1][P2] 产品控制仍不是客户报告/法律批准，本轮未配置或验证。

### Sources / 来源

- **[P1] [Fabric Warehouse time travel](https://learn.microsoft.com/en-us/fabric/data-warehouse/time-travel)** — Historical reads have retention/schema/permission and item-specific scope. Warehouse configurable retention differs from Lakehouse endpoint file retention; current schema and supported source columns matter. SQL endpoint support has its own Preview/new-sync conditions.; accessed 2026-12-23.
- **[P2] [Databricks table history and time travel](https://docs.databricks.com/aws/en/tables/history)** — Current docs explicitly warn history is not long-term archival backup. Data and log retention differ; source versions/time metadata must survive qualified retention. No maintenance settings were changed.; accessed 2026-12-23.
- **[P3] [Snowflake Time Travel](https://docs.snowflake.com/en/user-guide/data-time-travel)** — Finite retention/edition/object scope, current schema and cloning are distinct from indefinite archival. History does not automatically version all external business definitions or applications.; accessed 2026-12-23.
- **[P4] [Snowflake Fail-safe](https://docs.snowflake.com/en/user-guide/data-failsafe)** — Best-effort provider recovery is not a service for routine historical access after Time Travel. Current docs recommend considering separately controlled Backups.; accessed 2026-12-23.
- **[P5] [Snowflake Backups and retention lock](https://docs.snowflake.com/en/user-guide/backups)** — Native discrete immutable backups and optional irreversible retention lock are real capabilities, not equivalent to Fail-safe. Backups have object/external-reference/account-scope limits; customer reporting/approval evidence remains separate.; accessed 2026-12-23.
- **[P6] [BigQuery table snapshots](https://docs.cloud.google.com/bigquery/docs/table-snapshots-intro)** — Official indexed excerpts confirm read-only snapshot data, mutable metadata/access/expiration and restoration to writable tables. Direct retrieval failed; current project-specific source limitations require full-doc verification. Do not equate read-only with WORM.; accessed 2026-12-23.
- **[P7] [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)** — WORM retention/holds protect specified object versions. New versions and latest-key references differ from the protected version; modes/retention require approved design. No lock/hold/account or retention operations were performed.; accessed 2026-12-23.
- **[P8] [Redshift result export](https://docs.aws.amazon.com/redshift/latest/dg/r_UNLOAD.html)** — UNLOAD writes query results/files/manifests with qualified source and destination permissions/encryption. Exported data does not by itself package metric logic, approvals or archive retention. No export was run.; accessed 2026-12-23.

> 金融报送数据与证据可重现架构；不生成监管申报、不提供法律/会计意见，不测试或规避保留/锁定保护。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
