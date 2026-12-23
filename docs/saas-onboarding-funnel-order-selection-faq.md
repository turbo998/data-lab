# SaaS产品入门漏斗选型 FAQ：三个事件都出现，不等于按顺序完成了注册到首次查询

> [English](saas-onboarding-funnel-order-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/saas-onboarding-funnel-order/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/saas-onboarding-funnel-order/cards.zh-CN.html)
> 公开官方来源、手写合成单主体事件与合成预算。未运行原生行模式、KQL插件、流服务或模型；不输出真实转化率、因果提升、投放/触达批准或厂商性能。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先定义漏斗，不先画三根柱子**：注册A→创建工作区B→首次查询C，要明确主体/租户、首次入口锚点、总时限、是否允许中间其他事件、同刻事件顺序和一主体计几次。
- **选A：在已有数据平台维护受审原生查询**，适合少量漏斗、周期性运营复盘和单一应用；平台各有KQL漏斗或行模式合同，不是三个独立COUNT相除。[F1–F5]
- **选B：共享版本化漏斗计算/发布服务**，适合多产品消费者、多版本与修订/回放；服务可以批处理或按需增量，实时性、迟到和源覆盖必须另验，不能因为有服务就声称流式SLA。
- **合成反例**：C先发生、B其次、A最后，三个事件类型都存在，但A后的有序前缀只有1步；不能算完成。
- **缺少顺序证据就保留未知**：同一毫秒A/B没有可解释的源顺序键，不以event_id字母顺序制造业务先后。匹配一条序列也不证明全窗口转化率或因果效果。

## 🎯 客户与架构师 Q&A

### Q1: 为什么分别统计注册、工作区、查询人数，再相除会得到错误漏斗？

三个集合可以来自不同用户、不同窗口或不同先后次序。即使都来自同一主体，C/B/A逆序出现也只证明事件存在，不证明A→B→C。必须先按获准租户和主体分区，再按声明时间与顺序证据构造路径，最后按指标定义去重到用户/账号/会话。原生MATCH_RECOGNIZE的match行数不是业务主体数；一个主体可以产生多次匹配，输出模式也可能一匹配多行。[F2–F5]

### Q2: 首次入口、重复注册和120分钟窗口，应该由谁定义？

产品与数据负责人共同定义并版本化。本例固定first-entry：以供应轨迹中第一条signup为锚点；workspace与first_query依序出现，允许其他事件插入；整个路径必须在该锚点后120分钟内完成，截止端点包含在内。后来的signup不重置计时。这只是一份明确教学合同，不是所有厂商默认语义。若业务要每次入口、会话重启或每步各120分钟，应改成另一指标版本，并为原生查询重做验收。

### Q3: 五平台的原生漏斗/行模式能否只换表名？

不能。Fabric Eventhouse KQL funnel_sequence_completion按bin、ID、序列和从第一步量起的period输出各阶段dcount，不能把本例单主体检查等同于它的聚合输出。[F1] Databricks当前文档为Beta、Runtime19+，本版只支持SKIP PAST LAST ROW，不能照搬其他引擎的重叠匹配策略。[F2] Snowflake提供不同rows-per-match与skip选项，宽泛回溯模式还可能增加计算成本。[F3] BigQuery明确ORDER BY全相同时可任意排序，需补业务上可解释的顺序证据。[F4] AWS这里核的是Athena engine3的行模式，不是全部Lakehouse引擎。[F5]

### Q4: 同一毫秒的A和B，可以按event_id排个序保证可复现吗？

技术上稳定排序不一定代表业务真实顺序。只有当order_key来自受审且适用于该主体轨迹的来源序列，才可用于本合同的同刻消歧；否则应返回ordering_unknown，不虚构完成或失败。设备时钟漂移、跨设备拼接、重复event_id、身份切换与迟到修订，也要保留证据和版本。本文仅检查声明键的存在/唯一，不验证SDK真实性、全链路时钟或真实用户身份。

### Q5: 观察到prefix_only就是产品流失，可以自动发营销消息吗？

不是。轨迹可能缺失、尚未覆盖完整窗口或被权限过滤；本模块没有data watermark或来源完整性认证。prefix_only仅说明提供的轨迹没有按本合同找到完整路径，不是客户流失标签或因果结论。营销触达还涉及同意、资格与独立审批，本文始终marketing_action_authorized=false。若要比较版本改动是否提升转化，应设计受控实验与正确分母，不能用前后两张漏斗替代因果验证。

### Q6: 平台怎么选，PoC和TCO应该比什么？

优先在已拥有受治理事件的引擎做一份受审查询；有多应用、多漏斗版本和反复修订才评估共享服务。PoC覆盖逆序、重复入口、同刻、噪声事件、超窗1毫秒、截止端点、身份/租户冲突和迟到，逐案对比获准参考结果。另验源完整、分母/窗口成熟度、原生引擎版本和端到端P95。本例A=2000+3N、B=8000+N在3000个租户漏斗窗口相交；所有数字是教学预算，不是厂商报价、性能门槛或建设服务的自动批准。

## 🧭 架构、决策树与时序

铜层保留带源顺序证据的事件；控制面定义漏斗版本与主体/窗口；银层做受审原生路径计算，金层发布含来源水位与分母的指标；Agent解释结果但不触发营销。

```mermaid
flowchart TD
 A[SaaS注册到首次查询漏斗] --> B{少量漏斗和周期复盘?}
 B -->|是| C[现有引擎的受审原生查询]
 B -->|多消费者/版本/回放| D[共享版本化计算与发布]
 C --> E[核主体/顺序/锚点/总窗口/skip/output]
 D --> E
 E --> F{顺序和来源范围证据明确?}
 F -->|否| G[未知/冲突/待补源; 不默认失败]
 F -->|是| H[独立核分母与发布范围]
 H --> I[BI和Agent展示带版本指标; 不自动营销]
```

```mermaid
flowchart LR
 E[Authorized product events] --> B[Bronze event UTC and source order]
 C[Control plane: subject identity funnel version and window] --> S[Silver scoped ordered traces]
 B --> S
 S --> U[Unknown-order/duplicate/late revision queue]
 S --> P[Native KQL or row-pattern query]
 P --> R[Review matched subjects denominator and coverage]
 U --> R
 R --> G[Gold approved metric plus version and watermark]
 G --> A[Embedded BI and data agent]
 A --> X[Separate consent and action service if ever required]
```

```mermaid
sequenceDiagram
 participant E as Product telemetry
 participant P as Funnel calculation
 participant R as Metric reviewer
 participant A as BI or data agent
 E->>P: Scoped trace with source-order evidence
 P->>P: Pin first entry, order, total window and metric version
 P-->>R: Matched path or explicit prefix/unknown/contract hold
 R->>R: Verify denominator, coverage and publication scope
 R-->>A: Approved versioned metric or pending evidence
 Note over E,A: Observed path is not a causal effect or outreach approval
```

![产品漏斗：事件存在、路径完成与业务行动分离](enterprise-data-ai-20261223/saas-onboarding-funnel-order/architecture.zh-CN.svg)

**事件存在不等于按序完成，匹配数不等于用户数，局部轨迹不等于完整转化率；分析结果不批准触达或证明因果提升。**

## 📊 平台与架构选型矩阵

| 平台与路径 | 适用画像 | 顺序/窗口/输出边界 | 运维与生态 | 成本/性能待验 |
| --- | --- | --- | --- | --- |
| Fabric Eventhouse KQL [F1] | 已有实时事件与Power BI运营看板 | bin/period/ID与阶段dcount是插件合同 | 保留源顺序/指标版本；不与T-SQL混称 | 容量/扫描/重算/审核；本轮无原生PoC |
| Databricks [F2] | Unity Catalog事件表与SQL团队 | 当前Beta、Runtime19+；本版skip策略受限 | 按实际SQL/runtime/preview设置验收 | SQL/作业/排序/回放；无测量不排名 |
| Snowflake [F3] | Warehouse与Cortex运营分析 | rows-per-match/skip/pattern分开；匹配非用户 | 约束模式与窗口，监控回溯成本 | warehouse/模式复杂度/重建与治理 |
| Google BigQuery [F4] | BigQuery事件分析与嵌入应用 | ORDER BY全相同可任意序；需真实消歧 | 固定主体分区与业务指标合同 | 扫描/slots/排序/回放；搜索证据范围 |
| AWS S3 + Athena3 [F5] | 已有S3分析事件与Athena查询 | engine3支持行模式；不外推所有AWS引擎 | 保存workgroup/engine/SQL合同 | 扫描/排序/分区/重放与治理 |

这些原生入口不保证同一SQL或输出schema可通用。先对齐业务合同，再翻译引擎语义；本例没有提供可直接投产的原生查询或流式SLA。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N为租户×漏斗窗口计算单元。A少量应用维护原生查询预算2000+3N；B共享版本化服务预算8000+N。不是云服务价格，不假设共享后漏斗完成率提高；流式源、迟到状态、迁移和全面审批费用需另核。

`A = 2000 + volume × 3; B = 8000 + volume × 1`

| 租户漏斗窗口/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,300 | 8,100 |
| 3,000 | 11,000 | 11,000 |
| 12,000 | 38,000 | 20,000 |

合成治理预算交点: **3,000** tenant-funnel windows/month. 3000仅由两套教学预算相等得到，不是平台并发、吞吐拐点或应建服务的结论。

onboarding-funnel.cjs只查合成单主体、第一入口、可插入噪声的A→B→C与含截止端点的总窗口；非通用MATCH_RECOGNIZE，不输出多主体转化率、不认证源/顺序真实性、不触发营销。未执行KQL、原生SQL、Zerobus或模型。


## 🛠️ 售前与生产落地 Checklist

- [ ] 定义主体、资格、首次入口与活跃事件含义
- [ ] 固定租户/身份/漏斗版本和源水位
- [ ] 明确连续或允许噪声、总窗口或逐步窗口
- [ ] 同刻顺序只用受审源证据，不按event_id猜测
- [ ] 核原生skip与rows-per-match，不把匹配行当用户
- [ ] 重复/迟到/缺源和观察未成熟显式处理
- [ ] 按主体核分母与阶段集合，不用独立COUNT替代路径
- [ ] 真实引擎逐案PoC与P95/费用另测
- [ ] 因果实验、同意资格和营销行动独立审批

### 每日能力突破雷达（已核验与未核验分开）

当班一手追踪：Databricks 12月23日Zerobus persistent streams为Beta并分阶段推出，其限定交付语义不能代替漏斗的主体、顺序和窗口定义。[F6] 当前MATCH_RECOGNIZE文档另明确Beta/Runtime19+与skip限制。[F2] 分清这两条能力线，不宣称客户已部署或本地轨迹检查代表原生兼容性。

### Sources / 来源

- **[F1] [Fabric Kusto funnel_sequence_completion](https://learn.microsoft.com/en-us/kusto/query/funnel-sequence-completion-plugin?view=microsoft-fabric)** — Official page fetched; explicitly applies to Fabric. Bins, sequence periods measured from the first step, ID scope and returned dcount have a native contract; this demo does not reproduce the plugin.; accessed 2026-12-24.
- **[F2] [Databricks MATCH_RECOGNIZE](https://docs.databricks.com/aws/en/sql/language-manual/sql-ref-syntax-qry-select-match-recognize)** — Official page fetched. Currently Beta; Runtime19+ is listed. This release supports SKIP PAST LAST ROW only; PARTITION BY and result modes need native validation.; accessed 2026-12-24.
- **[F3] [Snowflake MATCH_RECOGNIZE](https://docs.snowflake.com/en/sql-reference/constructs/match_recognize)** — Official page fetched. Defines partition/order/pattern/skip/output modes; one row per match is not one business user. Broad backtracking patterns can increase computation cost.; accessed 2026-12-24.
- **[F4] [BigQuery MATCH_RECOGNIZE query syntax](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/query-syntax)** — Official search excerpts verified. ORDER BY controls pattern order; tied expressions may be ordered arbitrarily. No direct Google-page fetch or native SQL PoC is claimed.; accessed 2026-12-24.
- **[F5] [Athena engine version3 row patterns](https://docs.aws.amazon.com/athena/latest/ug/engine-versions-reference-0003.html)** — Official page fetched. Documents MATCH_RECOGNIZE under query syntax enhancements. This is Athena engine3, not every AWS lakehouse engine.; accessed 2026-12-24.
- **[F6] [Databricks December2026 product releases](https://docs.databricks.com/aws/en/release-notes/product/2026/december)** — Official page fetched. Dec23 Zerobus persistent streams Beta and staged rollout are delivery/availability facts, not a customer's funnel-order or conversion-rate acceptance receipt.; accessed 2026-12-24.

> SaaS产品入门路径与平台选型参考设计；合成非个人轨迹，AI辅助整理，需产品/数据负责人审核。不是模型评测、真实转化率或触达许可。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
