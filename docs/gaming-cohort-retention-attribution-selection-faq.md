# 游戏/SaaS 留存归因选型 FAQ：同一4人cohort，精确D7为25%，截至D10滚动为75%

> [English](gaming-cohort-retention-attribution-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/gaming-cohort-retention-attribution/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/gaming-cohort-retention-attribution/cards.zh-CN.html)
> 企业游戏/SaaS产品分析参考；合成玩家ID与离线业务定义核对，非真实留存、广告因果效果、云性能或营销授权。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先命名留存定义，再讨论实时与平台**：D7当天活跃、D7及以后截至观察日、7天内活跃不是同一指标；展示cohort日历、活动事件、身份版本和观察截止。
- **同一合成4人cohort：D7只有p1，1/4=25%；D7到D10有p1/p2/p3，3/4=75%**：差异来自定义不是性能改善。重复投递与cohort外用户不增加分子。
- **未到D7、分母空或来源未声明完整保持HOLD**：空cohort不发布0%或100%，watermark不证明全渠道事件已齐。[G8]
- **五平台均先实现相同身份/事件/期间合同**：exact distinct与approx count不同，adding daily counts不等于retained cohort；近似函数标注方法/版本，不虚构精度排名。[G1–G7]
- **归因报表是描述性，不是广告增量收益**：曝光/点击/安装归属规则、同意与时间窗另核；留存提升不自动证明广告因果效果或授权触达。

## 🎯 客户与架构师 Q&A

### Q1: 产品经理要“D7留存”，为什么需要澄清而不是直接生成SQL？

确定cohort基于注册、安装还是首玩，玩家按账户、设备还是获准身份映射；D0日历/时区、active事件、D7当天还是rolling、观察截止与迟到更正规则都要固定。自然语言“7日留存”不能默默在三种定义间切换。Data Agent只读问数并不自动懂这些业务合同，必须复用获准指标和显示完整scope。[G9]

### Q2: 端到端事件与湖仓如何设计，实时看板和正式cohort报表怎么分？

游戏/应用事件保留event_id、业务时间、player键和版本进入铜层；银层去重、身份映射、测试流量/活动资格和迟到更正；金层固定cohort成员和metric版本。实时看板显示provisional观察，正式报表显示观察截止/完整性和更正版本。广告曝光/点击归因、平台费用和因果实验另为合同，不混进活跃分母。数据/控制平面分开：身份/同意、指标版本、权限、审计和预算不由事件内容决定。

### Q3: 25%与75%的合成例是怎么算的，哪里不能外推？

cohort为p1/p2/p3/p4，p1在relative day7活跃，p2在8，p3在9，p4未活跃；p1重复同event_id不增加人，p5不属于cohort被排除。exact-day7分子1，on-or-after7但不超过观察day10分子3。函数只消费输入的relative day/active/完整性声明，不解析真实时区、不验证身份、不证明源完整或广告效果。snapshot截至10不同于未来无限滚动，不能把结果说成全生命周期留存。

### Q4: exact、approx和每天活跃人数相加，五平台选型怎么讲清？

exact DISTINCT按获准玩家键去重，COUNT(*)数事件；daily distinct标量相加仍重复跨日玩家。[G1][G3] KQLdcount、Databricks/Snowflake/BigQuery/Redshift近似distinct有不同合同，不把名字相似当同精度/可合并状态。[G2][G4–G7] 近似可以用于大规模趋势，但正式cohort是否允许近似由业务合同决定；需要保留可合并state时用原生支持的state接口，不能把一个估计数字当玩家集合。本文不实现HLL或跨引擎sketch转换。

### Q5: 为什么渠道A留存更高不等于广告更有效，何时能发布营销结论？

先核渠道assignment、归因时间窗、曝光/点击/安装匹配、获准同意、cohort可比性和缺失。自选择、地区、设备、版本与营销活动可能同时变化，描述性留存不能证明增量效果。要回答因果问题需单独设计获准实验/比较并审核统计和业务证据；本研究无真实广告数据/实验，不选赢者、不批准触达或自动提高投放。

### Q6: 什么时候用流，TCO与PoC怎么定义？

分钟级运营异常/实时活动监控可用流；成熟D7cohort需要时间积累，不能靠更快pipeline提前知道未来行为。五平台按现有数据/BI团队与相同active/identity/calendar定义PoC，测迟到/纠错、权限和完整查询P95。成本含事件采集/保留、身份/同意、stream/batch、queries/BI、AI、回溯重算与支持。A=3000+180N/B=15000+60N仅合成原生指标维护/共享多应用维护，N指标/cohort模板，100是算术交点，不是玩家规模或性能门槛。

## 🧭 架构、决策树与时序

事件铜银层处理唯一投递和获准玩家映射，金层保存固定cohort/active/日历/观察截止与版本；实时provisional与成熟发布分开。渠道归因和因果实验不从留存数自动推断。

```mermaid
flowchart TD
 A[游戏/SaaS留存与归因] --> B[固定cohort 玩家身份 active 日历]
 B --> D{D7是当天还是截至观察日滚动?}
 D -->|当天| E[exact-day predicate]
 D -->|滚动| R[on-or-after target且不超过截止]
 E --> M{cohort成熟/分母/来源范围已核?}
 R --> M
 M -->|否或未知| H[HOLD; 不补0]
 M -->|是| Q[按业务允许的exact或approx方法]
 Q --> V[相同合同五平台PoC与TCO]
 V --> P[描述性报表]
 P --> C{需要广告因果结论/触达?}
 C -->|是| X[单独获准实验/用途/审批]
 C -->|否| N[保留描述性与版本]
```

```mermaid
flowchart LR
 E[Application/game events] --> B[Bronze stable event IDs]
 B --> S[Silver approved identity active events corrections]
 S --> C[Fixed cohort and metric/calendar version]
 C --> Q[Explicit exact or approximate query]
 Q --> M[Observation cutoff maturity completeness]
 M --> R[Versioned descriptive retention]
 A[Ad touch/attribution rules] --> D[Separate attribution dataset]
 D --> V[Noncausal comparison unless separate experiment]
 R --> V
 P[Identity consent access audit budgets] -.-> S
 P -.-> R
```

```mermaid
sequenceDiagram
 participant E as Game/app events
 participant D as Data platform
 participant B as Product analyst
 E->>D: Stable player/event and business-time declarations
 D->>D: Deduplicate map approved identities
 D->>D: Fix cohort active predicate calendar method cutoff
 B->>D: Explicit exact-day or rolling retention
 D-->>B: Count denominator version and observed-through or HOLD
 Note over B,D: Faster streams cannot observe future retention or prove advertising causality
```

![游戏/SaaS：五平台事件到cohort留存](enterprise-data-ai-20261225/gaming-cohort-retention-attribution/architecture.zh-CN.svg)

**事件唯一不等于玩家唯一；精确日与滚动定义不同；distinct标量不可任意相加；成熟/完整/权限与归因因果性分别核。**

## 📊 平台与架构选型矩阵

| 平台 | 适用客户资产 | 事件/指标路径 | 方法/权限边界 | 性能/质量验收 | TCO责任 |
| --- | --- | --- | --- | --- | --- |
| Microsoft Fabric [G1][G2][G9] | Power BI/OneLake/Eventhouse | 事件规范化+固定cohort语义 | exact count preview与dcount估计分开；用户权 | 日历/成熟/去重/迟到/完整P95 | 事件/存储/查询/BI/AI/支持 |
| Databricks [G3][G4] | Delta/工程/ML团队 | Lakeflow+SQLcohort指标 | COUNT DISTINCT与approx方法不同；UCscope | identity/active/cutoff/approx标注 | stream/jobs/SQL/BI/AI/回溯支持 |
| Snowflake [G5] | 已入仓事件与SQL团队 | 规范事件+SQLcohort指标 | exact与HLL估计/state不同；角色政策 | 重复/窗口/状态/方法版本 | 采集/warehouse/storage/BI/支持 |
| BigQuery [G6][G8] | Google事件/分析团队 | Dataflow/BigQuery金层 | approx aggregate非stored sketch；row/column权 | watermark/late/cutoff/定义一致 | 事件/worker/query或slots/BI/支持 |
| AWS lakehouse [G7] | AWS事件/Redshift团队 | 事件档案+query/cohort金层 | exact/approx函数合同；方法/身份独立 | 源函数PoC/成熟/去重/迟到 | 流/存储/query/Quick/支持 |

不是五平台distinct精度榜。先比较业务定义与有效范围，原生函数名、返回标量和底层方法不构成跨平台等价或因果证据。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N需维护的指标/cohort模板；原生维护A=3000+180N，共享多应用维护B=15000+60N。仅假设工程预算，非玩家数、云查询报价或实测人效。

`A = 3000 + volume × 180; B = 15000 + volume × 60`

| 指标/cohort模板N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 4,800 | 15,600 |
| 100 | 21,000 | 21,000 |
| 300 | 57,000 | 33,000 |

合成维护预算交点: **100** metric/cohort templates. 100仅是当前教学预算交点，不是用户、事件规模、并发或实时平台门槛。

只执行synthetic cohort声明函数；不调用云SQL/Agent，不验证真实身份或来源完整，未运行广告实验/近似精度/云性能测试。


## 🛠️ 售前与生产落地 Checklist

- [ ] 明确cohort注册/安装/首玩定义与身份版本
- [ ] 固定active事件和日历/时区规则
- [ ] 精确D7与rolling截止分别命名
- [ ] 去重event但不把event数当玩家数
- [ ] 未成熟/分母空/完整性未知HOLD
- [ ] exact/approx/state方法和版本显式标注
- [ ] 不相加daily distinct标量作cohort
- [ ] 迟到/更正和回溯发布版本可追踪
- [ ] 归因/同意/因果实验与留存分别审
- [ ] 按相同合同补齐查询/流/BI/AI/支持报价

### 每日能力突破雷达（已核验与未核验分开）

未核到12月25/26日新发布。现行KQLcount_distinct页面仍标preview，dcount是估计；BigQuery近似aggregate不返回stored sketch，Databricks/Snowflake/Redshift函数合同分别核。[G1–G7] 这些是方法边界，不包装成今日留存提升或性能突破。

### Sources / 来源

- **[G1] [Fabric KQL count_distinct](https://learn.microsoft.com/en-us/kusto/query/count-distinct-aggregation-function)** — Official page fetched: distinct counts, preview label and limits; exact query syntax does not certify player identity, cohort semantics or source completeness.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G2] [KQL dcount](https://learn.microsoft.com/en-us/kusto/query/dcount-aggregation-function)** — Official page fetched: estimated cardinality, input/order/accuracy behavior differs from exact counts. No provider accuracy benchmark executed here.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G3] [Databricks count](https://docs.databricks.com/aws/en/sql/language-manual/functions/count)** — Official page fetched: DISTINCT/non-NULL semantics; not equivalent to counting events or adding daily active counts.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G4] [Databricks approximate count](https://docs.databricks.com/aws/en/sql/language-manual/functions/approx_count_distinct)** — Official page fetched: approximate distinct and configurable relativeSD; no guarantee of exact cohort denominators or parity across engines.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G5] [Snowflake approximate count](https://docs.snowflake.com/en/sql-reference/functions/approx_count_distinct)** — Official page fetched: deterministic approximate cardinality and related accumulate/combine/estimate interfaces; scalar estimates are not mergeable identity sets.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G6] [BigQuery approximate aggregate functions](https://cloud.google.com/bigquery/docs/reference/standard-sql/approximate_aggregate_functions)** — Official page fetched after correcting an initial404: approximate aggregates differ from exact COUNT DISTINCT and stored mergeable sketches; no fabricated uncertainty or platform ranking.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G7] [Amazon Redshift COUNT](https://docs.aws.amazon.com/redshift/latest/dg/r_COUNT.html)** — Official function page fetched after search correction: exact DISTINCT and APPROXIMATE COUNT DISTINCT differ. A previous guessed URL redirected to the generic guide and was not accepted; vendor example latency is not used as our measurement.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G8] [Dataflow streaming windows](https://cloud.google.com/dataflow/docs/concepts/streaming-pipelines)** — Official page fetched: event times/windows/watermarks/late arrivals; technical close does not certify full player-event collection.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[G9] [Fabric Data Agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Official page fetched: governed read-only questions; prompt intent does not replace approved metric definition, language support or effective source access.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向游戏/SaaS产品与数据架构师；synthetic声明核对非真实留存/营销收益，须业务/身份/隐私负责人审核。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
