# 零售品牌与渠道联合分析选型 FAQ：只读共享、受控联合计算与自然语言问数是三种合同

> [English](retail-clean-room-contract-selection-faq.en.md) · [H5](enterprise-data-ai-20261223/retail-clean-room-contract/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261223/retail-clean-room-contract/cards.zh-CN.html)
> 公开官方来源与合成编排预算；仅架构选型，不运行Clean Room、身份匹配、隐私算法、真实查询或模型。不作匿名化、合规、结果披露或营销批准。 Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先问允许披露什么**：品牌与零售商是允许对方读获准明细，还是只允许受控分析/结果？两种需求不能因为都写“共享”就用同一种架构。
- **选A：受治理数据分享**，适合允许接收方读取指定数据、能承担其租户治理责任的合作。Fabric external sharing提供只读实时源访问，不等同受控联合计算，也不自动传递提供方全部下游治理。[C1]
- **选B：核验原生Clean Room的执行与输出合同**，适合双方不应直接浏览彼此底层数据的协作；仍需明确允许代码/模板、角色、输出、保留、撤回与地区，不能把产品名称当隐私证明。[C2][C4–C7]
- **选C：跨组织自然语言入口需另审答案边界**：Genie Clean Room为Beta，官方说明答案可能含行级数据或指令信息；prompt次数上限不是每次答案的信息量上限，关闭下载也不能阻止读/复制答案。[C3]
- **本轮不是阈值匿名化演示**：没有最小群组“通过即安全”算法，也不模拟生产授权；H5只展示合同建议与明确合成预算。

## 🎯 客户与架构师 Q&A

### Q1: 客户只想看联合促销的品类汇总，为什么不能直接共享两边明细？

先由数据与隐私负责人确定目的、必要字段、合作主体、允许输出和生命周期。客户若只允许受控汇总，就不要先授予对方通用明细读取再期望报表层补救。控制面定义协作角色、允许模板/代码、版本与输出接收方；数据面在所选原生执行边界里计算；结果披露与营销激活再单独审核。本研究不替客户决定法律基础或匿名化充分性，必要时由专业团队做正式隐私/法律评估。

### Q2: Fabric零拷贝只读共享，为什么不直接叫Clean Room？

因为已核的是不同交付合同。Fabric external sharing在接收租户建指向源数据的OneLake shortcut，提供只读实时访问；提供方下游标签、DLP等治理不会自动跨到消费租户，但源端限制访问的策略仍可阻止外部消费。[C1] 只读限制修改来源，不等于“只能跑获准聚合”或“结果一定不含明细”。本文将它作为共享基线，不宣称它具备其他产品的全部原生Clean Room控制，也不推断其他Azure/Fabric组合绝不存在。

### Q3: Databricks默认Clean Room与Genie Clean Room能套用同一审批模型吗？

不能。默认协作在中心serverless环境运行经批准的notebook，各参与方需满足Databricks/Unity Catalog/OpenSharing等要求；批准代码的输出仍可包含代码写出的数据。[C2] Genie Clean Room是Beta的provider-consumer模式，通过共享的Genie Agent问数，不运行默认notebook/JAR流程。官方明确答案可以含行级数据和指令信息；prompt配额只管提问频率，关闭下载也不是答案披露边界。提供方需先裁剪获准数据，修改Agent后还要按产品机制同步。[C3] 这些是选型与安全配置边界，不是本研究进行过攻击测试。

### Q4: Snowflake、BigQuery和AWS分别要重点核哪一层？

Snowflake要分owner、data provider、analysis runner，核数据offerings、模板、code specs、版本和edition/activation条件；不能把协作owner当作自动有全部运行权。[C4] BigQuery当前完整文档描述默认仅准approved query templates，但该默认在项目/地区分阶段推出，需读取实际room设置；room级查询限制与资源analysis rules不是一层。不能把旧片段里的“直接共享表必定裸读”无条件套到启用query restrictions的room。[C5] AWS aggregation/list/custom规则语义不同，list规则可用于获准行级重叠清单；没有analysis rule的configured table不能query。query runner与payer也可能不同。[C6][C7]

### Q5: 运行成功、结果只有汇总、或者阈值足够大，能否对外宣称已经匿名化合规？

不能。本轮不提供阈值或隐私数学证明。应记录输入许可、字段最小化、允许分析/参数、输出语义、接收方、重复使用范围与保留/撤回证据，并由适当负责人判断。结果也可能被保存到输出表、activation目标、BI缓存或Agent对话；源撤权不自动证明所有派生副本已删除。避免让LLM任意生成并运行超出批准合同的查询；可以把Agent放在受审模板/结果之后，但这只是参考设计，不是已验证的五云Agent集成。

### Q6: 如何选平台与比较TCO，而不是只问谁写了“no-copy”？

先选择满足披露合同的路径，再看双方已有账户/数据格式、执行地区、模板/代码审批、输出接收与删除、审计和付费角色。Databricks需参与方生态前提；Snowflake有角色/edition条件；BigQuery需核实际query restrictions；AWS外部数据源可能产生来源计算/egress；Fabric分享需消费方治理。[C1–C7] 合成预算A=4000+10N、B=12000+2N在1000次合作分析作业/月相交，仅用于比较分散双边编排与受控协作编排的运维假设，不是五家等价算力、正式报价或降低披露要求的理由。

## 🧭 架构、决策树与时序

品牌与渠道分别保留获准源数据；控制面定义目的、参与角色、执行地区、允许分析及输出接收；原生协作执行后，先复核结果与生命周期，再向BI/Agent提供获准产物。

```mermaid
flowchart TD
 A[品牌与渠道联合分析] --> B{允许对方直接读指定明细?}
 B -->|是且责任明确| C[受治理分享与消费方控制]
 B -->|否; 只准受控分析| D[核原生Clean Room分析/执行/输出合同]
 B -->|未知| E[隐私/数据/业务负责人先定披露合同]
 D --> F{需要自然语言入口?}
 F -->|是| G[另审Agent数据范围/答案/同步与输出控制]
 F -->|否| H[受审模板或代码]
 C --> I[独立结果/接收方/保留审核]
 G --> I
 H --> I
 I --> J[只发布获准产物; activation另批]
```

```mermaid
flowchart LR
 B[Brand authorized source] --> X[Native resource registration]
 R[Retailer authorized source] --> X
 C[Control plane: purpose roles region templates code and output] --> Q[Allowed analysis scope]
 X --> E[Product-specific collaborative runtime]
 Q --> E
 E --> O[Results output tables or activation candidate]
 O --> V[Independent disclosure and lifecycle review]
 V --> G[Approved aggregate or other explicitly allowed product]
 G --> A[BI or curated agent explanation]
 L[Audit payer and retention records] -.-> V
```

```mermaid
sequenceDiagram
 participant D as Data providers
 participant C as Collaboration control
 participant E as Native runtime
 participant R as Output reviewer
 participant A as Authorized consumer
 D->>C: Purpose, permitted resources and recipient scope
 C->>C: Verify native roles, analysis mode, region and versions
 C->>E: Approved code/template or separately reviewed agent path
 E-->>R: Result and execution evidence
 R->>R: Check disclosure, recipient, retention and activation scope
 R-->>A: Approved output or explicit hold
 Note over D,A: Architecture guidance only; no real data, privacy proof or activation
```

![联合分析：输入访问、允许执行与结果披露三道边界](enterprise-data-ai-20261223/retail-clean-room-contract/architecture.zh-CN.svg)

**只读、零拷贝、Clean Room名称、prompt配额或一次成功查询，都不单独证明只能披露汇总、已匿名化或已获准营销激活。**

## 📊 平台与架构选型矩阵

| 平台与合同 | 适用画像 | 关键边界 | 生态/运维 | TCO/PoC待核 |
| --- | --- | --- | --- | --- |
| Fabric external sharing [C1] | 允许获准数据读取的跨租户合作 | 只读源访问；治理不自动全量跨租户 | 消费方治理、跨区访问和派生结果责任 | 数据/计算/传输/审核；不是原生Clean Room等价声明 |
| Databricks Clean Rooms / Genie [C2][C3] | 参与方具备Databricks协作前提 | 默认notebook批准与Genie Beta合同不同 | 中心serverless、输出表、Agent范围和同步 | 执行/来源访问/存储/代码和答案复核 |
| Snowflake Data Clean Rooms [C4] | 已有Snowflake数据与模板治理 | owner/provider/runner与edition/activation分开 | 资源版本、协作变更与允许结果接收方 | 分析runner费用/许可/复制或跨云/审核 |
| Google BigQuery clean rooms [C5] | BigQuery数据与sharing生态 | room模板限制分阶段；不等于资源analysis rule | 核实际query mode、授权资源与结果egress | 查询/slots/存储/治理；无原生执行测试 |
| AWS Clean Rooms [C6][C7] | AWS或受支持外部源合作 | aggregation/list/custom不同；runner不一定payer | configured tables、模板、规则、日志与结果责任 | 协作计算+来源compute/egress+保留/审核 |

本矩阵比较披露/执行合同，不给五家打抽象“隐私分”。原生产品前提、分析模式和实际配置优先于品牌名；输出规则不等于法律结论。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N为合作分析作业数。A分散双边编排预算4000+10N，B受控协作编排预算12000+2N。仅教学工程/治理预算，不是任一云的计费SKU；不包含所有原生许可、计算、egress或法律评估。

`A = 4000 + volume × 10; B = 12000 + volume × 2`

| 合作分析作业/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 5,000 | 12,200 |
| 1,000 | 14,000 | 14,000 |
| 5,000 | 54,000 | 22,000 |

合成编排预算交点: **1,000** collaborative analysis jobs/month. 1000只令教学预算相等。披露合同不允许的路径，即使更便宜也不能选；实际报价按双方地区、数据源、执行者/付款者与输出模式补齐。

本轮为文档/架构与预算交互，没有隐私checker、身份匹配、阈值证明、真实Clean Room或Agent调用。PoC计划应分别验证原生角色、允许分析、执行地区、输出/下载/activation、撤回与审计；本地页面通过不能代替这些验收。


## 🛠️ 售前与生产落地 Checklist

- [ ] 先批准目的、数据分类、必要字段与允许披露
- [ ] 区别分享源数据、批准分析与发布结果三层
- [ ] 逐产品核账户/edition/preview与地区条件
- [ ] 区分协作owner、数据provider、runner、payer和输出接收方
- [ ] 保存实际query mode、模板/代码/资源版本与同步证据
- [ ] BigQuery强制模板需求须显式secureDcrEnabled=true；不可用时HOLD，不以省略字段或false降级建room [C5]
- [ ] 复核行级输出可能性，不把prompt/下载开关当披露证明
- [ ] 覆盖输出表、activation、BI缓存与Agent对话生命周期
- [ ] 按实际数据与目的评估是否需正式隐私/法律审查
- [ ] 不把阈值、产品标签或一次成功运行称为匿名化合规证明

### 每日能力突破雷达（已核验与未核验分开）

当班能力追踪：已核Genie Clean Room当前Beta合同，答案可能包含行级数据/指令信息，prompt上限只控频次。[C3] BigQuery完整现行文档已核到默认approved-template限制分阶段推出，必须看实际room配置；这更新了本轮检索中较旧片段的阅读口径。[C5] 不将页面访问日当新功能发布日期，不声称客户已部署。

### Sources / 来源

- **[C1] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Official page fetched. Read-only live OneLake sharing differs from restricted joint computation. Provider governance does not automatically flow into the consumer tenant; source access restrictions remain enforced.; accessed 2026-12-24.
- **[C2] [Databricks Clean Rooms overview](https://docs.databricks.com/aws/en/clean-rooms/)** — Official page fetched. Default collaboration uses central serverless compute and approved notebooks; participants require Databricks/Unity Catalog/OpenSharing. Approved notebook results/output tables can contain data.; accessed 2026-12-24.
- **[C3] [Genie Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/clean-room-genie-agent)** — Official page fetched. Beta provider-consumer model differs from default notebooks. Answers can include row-level data/instruction information; daily prompt limits do not bound answer information.; accessed 2026-12-24.
- **[C4] [Snowflake Data Clean Rooms overview](https://docs.snowflake.com/en/user-guide/cleanrooms/overview)** — Official page fetched. Owner/provider/analysis-runner roles differ; templates/data offerings/code specs are resources. Edition, activation, resource-version and collaboration-change boundaries require separate review.; accessed 2026-12-24.
- **[C5] [BigQuery data clean rooms](https://docs.cloud.google.com/bigquery/docs/data-clean-rooms)** — Full official page independently read over HTTPS during canonical review. Approved-template defaults are phased by project/region and differ from resource rules. When unavailable, omitting secureDcrEnabled can create an unrestricted room; require explicit true when restrictions are mandatory and hold on FAILED_PRECONDITION. No room creation or API was executed.; accessed 2026-12-24.
- **[C6] [AWS Clean Rooms overview](https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html)** — Official page fetched. Analysis runner/payer can differ. Supported source paths include S3/Glue and documented external sources; external Snowflake queries can incur source compute and egress.; accessed 2026-12-24.
- **[C7] [AWS Clean Rooms analysis rules](https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html)** — Official page fetched. Aggregation, list and custom contracts differ. A configured table without an analysis rule cannot be queried; permitted list outputs are not necessarily aggregates.; accessed 2026-12-24.

> 零售合作分析的架构选型与隐私评估准备材料，不是法律意见、正式DPIA、匿名化证明或生产授权；仅公开来源与合成预算，AI辅助整理。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
