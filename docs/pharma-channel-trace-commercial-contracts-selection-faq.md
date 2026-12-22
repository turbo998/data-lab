# 医药商业渠道选型 FAQ：收到追溯事件，为何还不能说药品已售出、已回款或已合规？

> [English](pharma-channel-trace-commercial-contracts-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/pharma-channel-trace-commercial-contracts/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/pharma-channel-trace-commercial-contracts/cards.zh-CN.html)
> 合成医药商业流通与伙伴共享；无患者/处方/客户数据，不验证真实药品、不确认收入、不作法规合规认证。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先拆3本账**：物流追溯事件、商业订单/发票与结算回款分别保留；扫描或收货事件不是患者使用、收入确认或款项结清。
- **选A：少量伙伴、周期性交付可接受**，先用版本化私有文件/数据产品合同，明确完整性、单位、时间与更正；不为接口名称先迁云。
- **选B：伙伴多、同生态、高频消费**，评估原生私有共享/订阅，发布最小获准投影与当前访问策略；live共享也需来源截止与报表版本。
- **标准字段不自动证明业务事实**：EPCIS eventTime与repository recordTime不同；errorDeclaration可能沿用原eventID，不能套用任意eventID去重把更正吞掉。[P1]
- **五平台共享不是同一权限合同**：Fabric consumer治理、OpenSharing资产范围、Snowflake对象分享、BigQuery linked dataset和Redshift读写权限要分别验。[P3–P8]
- **合成伙伴预算交点50家**：A=1000+120N，B=6000+20N；只展示合同维护/共享服务预算，不代表哪家云更便宜或哪种架构合规。

## 🎯 客户与架构师 Q&A

### Q1: 一个渠道经营看板，为什么要保留物流、销售与回款三种事实？

同一批货的包装、出库、到货和更正可以产生多条事件；商业订单、发票、贷项、回款又有不同键和状态。三条收发/扫描记录不代表三倍销量。合成10箱、每箱12个销售包装，在版本化单位合同下是120个包装，而不是按三条事件得到360；即使确认收货，也不等于医院/药店已售出或患者实际使用。收入、付款、退货与渠道库存由相应业务owner确定。

### Q2: EPCIS标准能替代业务合同和合规评审吗？

不能。公开EPCIS2.0标准用于跨系统可见性事件；eventTime描述事件时刻，recordTime是repository记录的簿记时间，不是实际业务发生或财务过账时间。eventID有可选与errorDeclaration例外，错误声明可关联同一原ID；去重必须保留更正语义，不能简单丢掉同ID第二条。[P1] DSCSA是美国相关药品追溯框架示例，适用范围、当前政策/例外和证据留存应由合规团队核对FDA原文，不能以云产品或格式校验宣称合规。[P2]

### Q3: Fabric与Databricks共享，售前应特别提示什么？

Fabric外部数据分享是Fabric-to-Fabric只读shortcut路径，不是Power BI B2B；来源与接收tenant各有治理责任，provider标签/DLP等不会自动在consumer执行，接收方可再授予其用户访问。来源端限制仍可能阻止访问；创建/修改share的policy也不等于下游导出策略。[P3][P4] Databricks当前OpenSharing可包含多类数据/AI资产，整个schema共享还可能包含未来新增资产，必须审阅对象/recipient/视图条件，不把旧Delta Sharing简单口号当所有模式的同一合同。[P5]

### Q4: Snowflake、GCP与AWS差异会影响业务边界吗？

Snowflake文档路径分享选定对象、consumer imported database只读，接收角色和跨region/listing机制需按实际方案确认。[P6] BigQuery sharing（原Analytics Hub）以shared/linked dataset或topic subscription工作，dataset只读不表示提取结果可以任意再分发。[P7] Redshift datashare有producer/consumer及WITH PERMISSIONS粒度，并有读写选项；不要笼统写所有datashare都只读，应明确本方案仅允许的动作与对象。[P8] 任一平台撤销来源共享都不能自动收回之前合法导出的副本。

### Q5: 端到端数据产品应该怎样设计？

Bronze保留伙伴、合同版本、事件/接收时间、原业务键与更正关系；Silver按产品/批次/包装层级、单位、时区、伙伴来源和状态分别规范化。物流事件、商业分录、结算流水独立对账，再生成有截止/覆盖状态的Gold渠道视图。对外只共享获准的最小列/行/时间投影，发布数据用途、受众、地域、保留、撤权、差异处理和再分发约定；Agent只读获准聚合，不执行药品放行、付款或监管提交。

### Q6: 何时共享服务比周期文件更省事，TCO怎样验？

先确认双方生态、更新频率、再分发合同、故障恢复和团队能力。合成预算A周期数据产品固定1000 USD/月、每伙伴120，B专用共享服务固定6000、每伙伴20；10家为2200/6200，50家各7000，200家为25000/10000。单位预算假设含计划内映射/支持，不是厂商报价或通用50家门槛。真实还需计连接器、源/目标计算、复制/跨区传输、历史冻结、权限/合同维护、审计和退出。PoC测试更正、重复、单位、缺报、越界字段、撤权及快照重现，不只看连接成功。

## 🧭 架构、决策树与时序

追溯、商业和结算三类原始事实分别留痕与对账；Gold只发布有版本/截止/覆盖的渠道数据产品，伙伴共享控制面与业务审批保持独立。

```mermaid
flowchart TD
 A[医药伙伴渠道分析] --> B[先分追溯/商业/结算事实]
 B --> C{少伙伴且周期交付可接受?}
 C -->|是| D[A 版本化私有数据产品/文件]
 C -->|否或同生态高频| E[B 原生私有共享/订阅]
 D --> F[最小投影/受众/地域/更正/撤权合同]
 E --> F
 F --> G[单位/状态/覆盖与三账对账]
 G --> H[Owner/合规团队审查; 不自动放行]
```

```mermaid
flowchart LR
 T[Trace visibility events] --> B[Bronze evidence/contracts]
 O[Orders/invoices/credits] --> B
 P[Settlement records] --> B
 B --> S[Silver units/keys/times/correction semantics]
 S --> G[Reconciled Gold channel product]
 C[Purpose/recipient/region/retention control] --> V[Approved sharing projection]
 G --> V
 V --> R[Partner consumer governance]
 R --> A[Authorized BI/Data Agent]
 L[Separate business/compliance approval] --> D[Release/payment/reporting systems]
```

```mermaid
sequenceDiagram
 participant P as Trading partner
 participant B as Data product
 participant O as Business owner
 participant S as Private sharing
 participant C as Consumer
 P->>B: Contract-versioned events and corrections
 B->>B: Normalize units; reconcile trace/commercial/settlement separately
 B-->>O: Coverage and explicit differences
 O->>S: Approved minimal projection and recipient/use contract
 S-->>C: Native shared data with current policy
 Note over O,C: Data access is not product release, payment or compliance approval
```

![医药商业渠道：事件、销售、结算与私有共享](enterprise-data-ai-20261222/pharma-channel-trace-commercial-contracts/architecture.zh-CN.svg)

**标准事件、readonly share或schema校验通过不证明销量、收入、回款、患者使用或法规合规；更正和导出副本要有独立合同。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 共享/权限边界 | 工程与治理 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric [P3][P4] | 双方Fabric与OneLake数据产品 | 只读跨tenant shortcut，consumer治理另配 | 对象/recipient policy、来源限制与接收访问 | 源/目标workloads/跨区/审计；live非冻结报表 |
| Databricks OpenSharing [P5] | UC数据与受支持recipient生态 | 数据/AI资产模式与视图条件分别验 | 最小对象，避免whole-schema未来资产意外纳入 | 源/接收compute、映射/网络/合同运维 |
| Snowflake [P6] | 已有双方账户/受审listing路径 | 选定共享对象只读，跨region机制另论 | provider/consumer roles、对象版本/再分发 | query compute/跨区delivery/审计与保留 |
| GCP BigQuery sharing [P7] | BigQuery数据集/事件订阅生态 | linked dataset与topic subscription不同 | listing/IAM/列行限制与获准数据用途 | 查询/流订阅/跨区与重现成本；同scope测 |
| AWS Redshift [P8] | AWS warehouse伙伴与现有账户 | producer/consumer与读写/WITH PERMISSIONS | 明确read-only业务投影、对象与受众 | producer/consumer compute/跨region/运维；非统一零拷贝承诺 |

共享产品处于不同生态与region边界；本方案建议最小只读商业投影，不推断所有平台所有共享模式都只读或零成本。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A周期伙伴数据产品/文件，B专用共享服务；N家获准伙伴。固定与单位预算均为教学假设，不是报价；跨区、许可、法律/合规审查、审计和退出按实际另核。

`A = 1000 + volume × 120; B = 6000 + volume × 20`

| 获准伙伴数量 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,200 | 6,200 |
| 50 | 7,000 | 7,000 |
| 200 | 25,000 | 10,000 |

合成稳态预算交点: **50** approved trading partners. 50家只对应这组预算；合同复杂度、原生生态和频率可完全改变交点，不是产品限制或合规门槛。

包装数量与伙伴预算为合成讲解。未运行EPCIS校验、云share、真实权限或监管验证；性能、撤权与跨区行为需获准PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 分开追溯/商业/结算与权威业务系统
- [ ] 产品/批次/包装/单位合同有版本
- [ ] 保留event/record/ingest及业务过账时点
- [ ] 事件去重不吞掉error declaration或更正
- [ ] 最小对象/列行/时间投影与获准受众
- [ ] 核查来源/consumer政策、地域、保留与再分发
- [ ] 测试缺报、差异、撤权、旧副本与报表重现
- [ ] 适用法规由合规owner核对；技术成功不等于认证

### 每日能力突破雷达（已核验与未核验分开）

当前官方能力追踪：Fabric外部共享文档11月24日明确接收tenant治理与来源端限制的分工；OpenSharing当前资产范围包含metric views等多类数据/AI资产，whole-schema会覆盖未来资产；BigQuery现名sharing且包括dataset/topic两类。EPCIS2.0为2022基础标准、FDA页面为政策导航，不冒称今日新法规。[P1–P7]

### Sources / 来源

- **[P1] [GS1 EPCIS2.0 public standard](https://ref.gs1.org/standards/epcis/)** — Public229-page PDF, Release2.0 ratified June2022; selected chronology/eventID/errorDeclaration definitions checked. recordTime is repository bookkeeping, not real-world event time; eventID can repeat for error declarations. Not a new2026 release.; accessed 2026-12-23.
- **[P2] [FDA DSCSA implementation](https://www.fda.gov/drugs/drug-supply-chain-security-act-dscsa/fdas-implementation-drug-supply-chain-security-act-dscsa-requirements)** — Official US drug-tracing policy/guidance navigation. Used only for regulatory context; applicability, current exceptions and compliance determinations require qualified review.; accessed 2026-12-23.
- **[P3] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Fabric-to-Fabric cross-tenant read-only shortcuts differ from Power BI B2B. Provider governance does not automatically flow to consumer; receiver governs access, with source-side policy enforcement still relevant.; accessed 2026-12-23.
- **[P4] [Fabric external-sharing policy](https://learn.microsoft.com/en-us/fabric/governance/fabric-policies-external-data-sharing)** — Policy evaluates create/modify of shares, with explicit groups/workspaces/labels/recipient-domain conditions. Creation policy is not downstream export or recipient compliance certification.; accessed 2026-12-23.
- **[P5] [Databricks OpenSharing share creation](https://docs.databricks.com/aws/en/opensharing/create-share)** — Current share assets include views, metric views, volumes and AI assets under asset/recipient requirements. Sharing an entire schema can include future assets; use reviewed scope rather than assuming a static list.; accessed 2026-12-23.
- **[P6] [Snowflake Secure Data Sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Selected objects and imported databases are read-only in the documented path; consumer RBAC and region/listing mechanisms differ. Not a universal zero-transfer claim for all cross-region delivery.; accessed 2026-12-23.
- **[P7] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Former Analytics Hub; shared/linked datasets and topic subscriptions are distinct. Read-only linked datasets do not imply approved onward exports, usage or immutable reporting snapshots.; accessed 2026-12-23.
- **[P8] [Redshift datashare permissions](https://docs.aws.amazon.com/redshift/latest/dg/writes-managing-permissions.html)** — Producer/consumer grants and WITH PERMISSIONS affect object access. Read and write sharing options must be deliberately scoped; do not assume all datashares are universally read-only.; accessed 2026-12-23.

> 主流医药商业渠道数据架构与假设预算；无临床/患者资料、药品真实性判定、财务确认、模型benchmark或法规认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
