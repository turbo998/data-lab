# SaaS客户退租Data+AI架构选型 FAQ：先阻断访问，再分别完成源、索引、缓存与保留期核销

> [English](saas-tenant-offboarding-data-lifecycle-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/saas-tenant-offboarding-data-lifecycle/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/saas-tenant-offboarding-data-lifecycle/cards.zh-CN.html)
> 合成退租与数据生命周期评审；不执行撤权、删除、VACUUM、云API、索引重建或真实客户数据测试。不是法律意见或合规认证。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric + 独立检索服务**：OneLake Lakehouse Delta逻辑删除/维护与Azure AI Search索引生命周期不同。Blob删除识别需从首次indexer run配置，chunk一对多还有独立删除要求。[D1][D2]
- **Databricks**：源DELETE、历史文件清理、Silver/Gold和AI Search索引传播分开；auto-TTL异步不保证精确删除时刻，忽略change commits也不代表下游已删。[D3][D4][D5]
- **Snowflake**：base table变更、Cortex Search refresh与Time Travel/Fail-safe是不同状态；不能以一次query空结果或TARGET_LAG配置当物理清除证明。[D6][D7]
- **BigQuery**：可查询最新表里消失，不等于time-travel/fail-safe已不保留；retention设置、历史访问权限与physical/logical billing要独立核验。[D8]
- **AWS Bedrock**：S3-backed KB直接删doc不删源S3，后续sync可能带回；KB resource、dataDeletionPolicy、vector store与agent关联也不一起消失。[D9][D10]
- **共同门禁**：按tenant资产清单与合法保留要求分别记录access blocked、logical removed、index verified、retention pending/exception和purge证据；不把一个boolean当全域完成。

## 🎯 客户与架构师 Q&A

### Q1: 客户退租时，什么应立即做，什么不能直接承诺？

按事先批准的访问撤销SLO阻断租户用户、服务会话、分享与应用/检索cache交付，再按资产owner批准处理源数据、铜银金副本、索引、导出、日志、备份与第三方副本。需遵守合同/法律保留与immutable hold，例外隔离并留最小审计证据。阻断业务访问不等于立即物理擦除；未核定保留与所有副本，不承诺全域instant delete。

### Q2: 如何防止索引中残留已退租文档？

建立source-document→chunk/index key的映射与删除回执，不能只搜一次TopK没命中就说全删。Azure AI Search当前native Blob soft delete支持ADLS Gen2 Blob container但不支持Azure Files，且有blob versioning、首次run与soft-delete可观察窗口要求；一对多索引不能直接沿用该策略当自动删除保证。Fabric Lakehouse维护又是另一服务/对象生命周期，不能认为OneLake删除已同步清理独立检索。[D1][D2]

### Q3: Databricks auto-TTL为什么不能当精确退租deadline？

它需要相应runtime/predictive optimization，后台异步DELETE/PURGE/VACUUM并非expiration一到就物理消失，必须查实际完成证据。Deletion vectors/历史文件、upstream与silver/gold要分别处理；skipChangeCommits是让stream忽略change commits，不传播source删除。AI Search Delta Sync与Direct Access的更新/删除路径也不同。不能把source维护成功当所有consumer已确认；也不能关闭保留安全检查去凑deadline。[D3][D4][D5]

### Q4: Snowflake与BigQuery保留旧数据是否等于退租用户仍可读取？

不是同一概念。Live/query访问由当前权限和应用控制，受保护retention由服务/对象类型和策略控制。Snowflake适用对象的Time Travel后还有Fail-safe；BQ也有time-travel与不可配置fail-safe。应核对历史访问权限、clone/snapshot/backup与保留到期计划，而不是把物理仍保留推断为租户可访问，或把source DELETE推断为物理完成。Cortex Search还需独立核验实际refresh/index内容。[D6][D7][D8]

### Q5: Bedrock为何可能在下一次sync重新出现已删文档？

S3-backed KB直接删除只针对KB中的document，源S3对象仍在，source sync可再引入；必须按批准source生命周期协调。Delete/Retain dataDeletionPolicy适用于KB/data-source资源删除时的embedding数据处理，不等于vector store资源自身或agent关联已删除。共享vector store更不能因一个tenant退租而整库删除；按tenant隔离边界与owner流程执行。本轮没有执行任何删除。[D9][D10]

### Q6: 如何给客户可审计的完成回执？

回执按授权request/tenant scope、资产、源与子chunk键、执行/观察时间、operation状态、index/下游水位、保留或hold例外逐项记录。Unknown/missing/failed/pending不能归零成完成；抽样查询与完整资产核销分开。恢复/重灌/灾备流程必须重放退租抑制/删除合同后再开放serve，避免重新引入旧副本；外发snapshot和第三方副本要有各自责任人与证据。

### Q7: 选型与TCO怎么衡量？

对比相同tenant/资产与副本数量、source→index映射、保留/hold、撤权SLO、失败重试、人审与恢复再抑制范围。合成A逐服务人工核销与B资产manifest协调在300次范围检查/月相交，不是实际擦除时间或删除成功率。保留storage、重建/重嵌入、query/scan、审计和第三方核销成本纳入报价；更便宜的恢复设置未必满足客户业务或法定要求。

## 🧭 架构、决策树与时序

访问阻断是独立控制面；数据面各资产按source/index/副本/缓存/输出/备份的具体生命周期清理并汇总证据，保留例外不能伪装成已purge。

```mermaid
flowchart TD
 A[客户退租批准] --> B[资产清单/tenant scope/保留与hold]
 B --> C[先按批准SLO阻断访问与交付]
 C --> D{资产类型?}
 D -->|Source/Gold| T[逻辑变更/下游传播/安全维护]
 D -->|Retrieval| I[源-文档-chunk映射/同步回执]
 D -->|Cache/export| E[失效/受众/第三方核销]
 D -->|Backup/history| H[保留/hold例外/到期计划]
 T --> V[逐资产verified/pending/failed/unknown]
 I --> V
 E --> V
 H --> V
 V --> R[Owner签核/恢复时重放抑制]
```

```mermaid
flowchart LR
 Q[Approved offboarding request] --> M[Tenant asset manifest]
 M --> A[Access/delivery deny gate]
 M --> S[Authoritative stores/upstream]
 S --> G[Bronze/Silver/Gold copies]
 S --> K[Documents/chunks/indexes]
 G --> C[App/query caches and snapshots]
 K --> C
 M --> E[Exports/third parties/logs]
 M --> B[History/backups/legal holds]
 S --> R[Per-asset evidence ledger]
 G --> R
 K --> R
 C --> R
 E --> R
 B --> R
 R --> O[Owner signoff/pending exceptions]
 R --> D[Restore suppression contract]
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant M as Asset manifest
 participant A as Access gate
 participant D as Data/index owners
 participant R as Receipts
 O->>M: Approved tenant/scope/retention exceptions
 M->>A: Block delivery under approved SLO
 M->>D: Per-asset source/index/copy plan
 D-->>R: Verified operation and downstream evidence
 D-->>R: Pending retention/hold/failure/unknown
 R-->>O: Scoped completion plus unresolved exceptions
 Note over A,R: Access blocked isn't a physical purge certificate
```

![客户退租：访问阻断与多资产生命周期回执](enterprise-data-ai-20261221/saas-tenant-offboarding-data-lifecycle/architecture.zh-CN.svg)

**撤权、逻辑删除、检索不可见、保留到期与物理清除是不同状态；任一query空结果不证明全域擦除。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 删除/保留边界 | 工程/治理责任 | TCO/证据 |
| --- | --- | --- | --- | --- |
| Fabric + Search [D1][D2] | Lakehouse+独立RAG检索 | Delta维护与source/index生命周期不同 | 首次policy/key/chunk映射/retention | 维护/索引/重建/保留storage |
| Databricks [D3][D4][D5] | Medallion/AI Search | Auto-TTL异步；下游/索引路径不同 | Runtime/优化/传播/真实完成证据 | 维护/索引同步/重嵌入/审计 |
| Snowflake [D6][D7] | 仓内数据+Cortex Search | Source/refresh/Time Travel/Fail-safe不同 | Index内容/历史权限/备份/例外 | Warehouse/search/历史storage |
| BigQuery [D8] | BQ生命周期管理 | 最新query与time-travel/fail-safe不同 | 实际对象/访问/保留/快照/账单模型 | 变更/扫描/历史storage/治理 |
| AWS [D9][D10] | S3-backed Bedrock KB | Doc/source/KB/policy/vector-store不同 | 防再摄取/tenant隔离/关联/回执 | 同步/索引/存储/保留/第三方 |

不以一个DELETE API或TopK空结果排删除效率；比较相同资产scope、合规保留与可证明完成边界。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A逐服务核销与B tenant资产manifest协调，volume为范围检查/月，同副本/chunk/hold/SLO/恢复合同；不是真实删除rate或deadline。

`A = 5000 + volume × 40; B = 14000 + volume × 10`

| 退租范围检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 7,000 | 14,500 |
| 300 | 17,000 | 17,000 |
| 1,200 | 53,000 | 26,000 |

合成核销协调交点: **300** offboarding scope checks/month. 只表示检查协调预算；不缩短服务保留、改变legal hold或认证数据已物理清除。

授权隔离PoC：已知tenant资产/child keys、撤权、源/索引/下游完成、pending保留、失败/未知、source再同步与恢复重引入；不做真实客户删除。


## 🛠️ 售前与生产落地 Checklist

- [ ] 批准tenant资产/副本/输出scope与保留要求
- [ ] 先定义并验证访问阻断SLO，不承诺instant purge
- [ ] 索引删除策略从初始配置并维护chunk键映射
- [ ] Source/index/下游/物理维护分别留回执
- [ ] Unknown/missing/pending/failed不计成完成
- [ ] Legal hold/immutable retention例外隔离并记录
- [ ] S3/source sync与灾备恢复防重新引入
- [ ] Shared资源按tenant处理，不整库删别的客户数据

### 每日能力突破雷达（已核验与未核验分开）

近期核验：12-16 Databricks auto-TTL文档明确异步与retention buffer；当前FoundryIQ/Azure Search原文native soft-delete已含ADLS Gen2 Blob，不沿用旧“不支持ADLS”概括，但一对多索引仍有额外删除要求。Fabric管线Maintenance activity仍Preview。未声称今日launch、删时SLA或合规认证。[D1][D2][D4]

### Sources / 来源

- **[D1] [Foundry IQ/Azure AI Search changed and deleted blobs](https://learn.microsoft.com/en-us/azure/search/search-how-to-index-azure-blob-changed-deleted)** — Current native soft-delete scope includes ADLSGen2 Blob containers, not Azure Files; versioning/first-run/retention-window constraints. One-to-many indexing needs explicit index deletions.; accessed 2026-12-22.
- **[D2] [Fabric Delta maintenance](https://learn.microsoft.com/en-us/fabric/data-engineering/lakehouse-table-maintenance)** — Lakehouse Delta maintenance/retention differs from logical deletion and independent retrieval indexes; pipeline Maintenance activity is Preview. Honor retention safety controls.; accessed 2026-12-22.
- **[D3] [Databricks deletion across medallion layers](https://learn.microsoft.com/en-us/azure/databricks/ldp/gdpr)** — DELETE versus physical maintenance and upstream/downstream copies; skipChangeCommits ignores source deletes rather than propagating them.; accessed 2026-12-22.
- **[D4] [Databricks auto-TTL lifecycle](https://learn.microsoft.com/en-us/azure/databricks/tables/operations/auto-ttl)** — Dec16 guide: asynchronous DELETE/PURGE/VACUUM, predictive optimization/runtime requirements, timing not exact; verify actual completion.; accessed 2026-12-22.
- **[D5] [Databricks AI Search index types](https://learn.microsoft.com/en-us/azure/databricks/dev-tools/cli/reference/vector-search-indexes-commands)** — Direct Access record deletion differs from Delta Sync synchronization; source index type and downstream receipt matter.; accessed 2026-12-22.
- **[D6] [Cortex Search refresh lifecycle](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Index materialization/refresh is separate from changing base data; verify search state/content, not a configured TARGET_LAG as deletion proof.; accessed 2026-12-22.
- **[D7] [Snowflake Fail-safe](https://docs.snowflake.com/en/user-guide/data-failsafe)** — Recovery retention differs from live query access; covered objects can remain in nonconfigurable Fail-safe after Time Travel. Not a deletion certificate.; accessed 2026-12-22.
- **[D8] [BigQuery retention](https://docs.cloud.google.com/bigquery/docs/time-travel)** — Time-travel and nonconfigurable fail-safe retain changed/deleted data; object type/settings, permissions and billing must be distinguished.; accessed 2026-12-22.
- **[D9] [Bedrock direct document deletion](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-direct-ingestion-delete.html)** — Deleting S3-backed knowledge-base documents doesn't delete S3 source objects; later sync can reintroduce them.; accessed 2026-12-22.
- **[D10] [Bedrock knowledge-base resource deletion](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-delete.html)** — DELETE/RETAIN data-source policy and KB/vector-store/agent association lifecycles differ; deleting the KB doesn't delete the vector-store resource.; accessed 2026-12-22.

> 企业数据生命周期规划，不是法律意见；实际保留/删除义务由privacy/legal/data owner确认。只有公开资料、合成预算与本地静态校验，无删除、撤权或purge操作。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
