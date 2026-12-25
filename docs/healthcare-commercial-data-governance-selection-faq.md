# 医疗与医药商业分析选型 FAQ：先限定数据用途和服务范围，BAA不是整套应用合规证书

> [English](healthcare-commercial-data-governance-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/healthcare-commercial-data-governance/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/healthcare-commercial-data-governance/cards.zh-CN.html)
> 医疗采购、服务运营与医药渠道商业分析参考；无真实PHI/患者数据、无临床决策、无法律审计或合规认证，合成预算不构成正式报价。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先选主流商业范围，不做患者诊断或疗效推断**：医院采购/库存、服务运营汇总、医药渠道与合同分析；是否含PHI由真实字段、关联和用途审查，不凭“运营数据”标签豁免。
- **美国HIPAA场景先核角色、BAA和每项服务/feature范围**：BAA不证明客户配置、所有AI功能或应用合规；其他司法辖区另由法务确认。[H1][H2][H6][H7]
- **能只用最小必要汇总就不复制原始个人数据**：受限铜银层与获准金层/语义模型分离，文档/问数、prompt、日志、导出与缓存也属于数据路径。
- **按已有平台与合同范围收敛五候选**：Fabric逐项核in-scope与preview；Databricks按具体cloud/profile；Snowflakeedition+BAA；Google/AWS核current covered/eligible list和feature排除。[H3–H8]
- **只有合规/身份/用途门禁通过，才比较TCO**：匿名ID、RLS、加密、最小群组或“只读Agent”都不能单独证明匿名化、授权披露或法律合规。

## 🎯 客户与架构师 Q&A

### Q1: 医院采购或医药渠道分析，为什么仍要先做数据与用途分类？

采购SKU、渠道库存和合同金额通常可设计为商业分析，但供应商/联系人、服务单据或可关联患者的字段可能改变数据风险与法律角色。先列字段、来源、能否关联个人、允许用途、接收者、保留/删除和地区。优先排除不必要个人字段，只提供获准业务汇总。本文不认定任何真实数据已脱敏，也不作临床效果、患者诊断或个人医疗风险判断。

### Q2: 端到端Data+AI架构如何避免“金层脱敏了，其他地方仍泄露”？

受限源数据进入最小必要铜银层，身份与行列政策限制原始数据；金层按批准的采购/运营/渠道合同聚合，并维护版本与血缘。BI/只读问数仅消费获准模型；文档RAG另核同一用途与文档权。prompt、模型处理、tool results、日志、导出、订阅和缓存都登记为派生路径，不能只检查湖仓静态数据。共享金层也须审核受众/用途，不能用小群组阈值证明匿名化。

### Q3: 五平台的公开HIPAA合同有什么不能混说的区别？

Microsoft明确BAA针对in-scope services且不保证客户应用合规；Fabricsecurity文档提供技术控制，不能据此断言所有FabricAI/preview在PHI合同范围。[H1–H3] 本轮Databricks来源为AWS版本，需active BAA、每workspace compliance security profile和preview/region例外；不能外推Azure/GCP。[H4] SnowflakeBusiness Critical文档支持敏感PHI并要求存储前签BAA，editionfeature不同。[H5] Google列表与pre-GA限制、AWSeligible services与排除/GA条件各自核对；服务名被列出也不免除customerconfiguration。[H6–H8]

### Q4: 加密、RLS和Data Agent只读，能否自动批准外部分享？

不能。加密保护数据，RLS/OLS限制某条读取路径，只读限制源写入，它们都不决定新用途/接收者是否获准。Data Agent按用户源权限读，但输出可能生成汇总、文本或导出，仍要核用途、粒度、内容与受众。[H9] 真实权限/日志/密钥/保留控制由客户部署验收；BAA、产品合规徽章或一次查询成功不能替代应用/隐私评审。

### Q5: 售前PoC应该用什么数据和失败情形？

先用完全synthetic商业数据和无真实联系人/患者的文档验证业务/架构。测试不同采购/区域/集团身份、受限列、无权合同、细分汇总、文档引用、prompt/log/export/cache和撤权。再由客户隐私/法务批准真实数据、服务范围与配置后进入受控PoC。未知合同、unsupported preview或不明跨Region推理应HOLD，不通过就停该路径，不能转到公开或高权限备用接口。

### Q6: TCO为什么必须包括合规运营，而不是只比平台许可证？

包含字段/用途分类、源/目标权限、密钥/网络、日志/审计、保留删除、模型/文档路径、feature/region验证、合同管理、恢复和持续审核。选择现有云/平台可能减少适配，但不能按品牌认定合规成本为0。A=4000+120N/B=12000+40N仅合成单平台控制维护/共享控制资产维护，N业务数据产品，100是算术交点，非合规阈值或客户生产规模。未知资格或许可不因预算低而变通过。

## 🧭 架构、决策树与时序

商业源数据按最小必要原则进入受限铜银层，获准金层/语义模型服务BI和问数。模型、文档、日志、导出与缓存另登记数据流；合同/用途/接收者/权限/地区审核组成独立控制平面。

```mermaid
flowchart TD
 A[医疗/医药商业分析] --> B[限定采购 库存 运营 渠道等用途]
 B --> C{字段/关联是否涉及受保护个人数据?}
 C -->|未知| H[分类/法务审核; HOLD]
 C -->|否| N[最小必要商业数据路径]
 C -->|是| P[核法律角色 BAA/合同 服务feature与地区]
 P --> E{具体路径资格与用途获准?}
 E -->|否或未知| H
 E -->|是| D[受限铜银层+获准金层]
 N --> D
 D --> Q[核BI AI 文档 日志 导出 缓存]
 Q --> V[有效身份/保留/删除/恢复PoC]
 V --> T[完整控制运营TCO与受审发布]
```

```mermaid
flowchart LR
 S[Purpose-classified commercial sources] --> B[Restricted minimal bronze/silver]
 B --> G[Approved aggregates and semantic model]
 G --> A[BI and read-only questions]
 D[Authorized commercial documents] --> R[Separate retrieval]
 A --> O[Audience/purpose output review]
 R --> O
 O --> C[Approved output/export and scoped cache]
 L[Prompts tool results logs retention] --> V[Derived-flow review]
 P[Contracts features regions effective identity] -.-> B
 P -.-> A
 P -.-> V
```

```mermaid
sequenceDiagram
 participant B as Business owner
 participant P as Privacy/legal reviewers
 participant D as Data/application team
 B->>P: Fields purpose audience retention/regions
 P-->>D: Approved scope or explicit HOLD
 D->>D: Qualify each service/feature and customer controls
 D->>D: Synthetic PoC identities logs exports cache
 D-->>P: Evidence and unresolved data paths
 P-->>B: Reviewed scope; not blanket platform compliance
 Note over P,D: No real PHI or clinical decisions in this study
```

![医疗商业分析：服务合同与数据路径分层](enterprise-data-ai-20261225/healthcare-commercial-data-governance/architecture.zh-CN.svg)

**服务资格、客户配置、数据用途、输出受众和持续合规是不同证据；地区存储不证明每个模型/日志/派生路径同样合规。**

## 📊 平台与架构选型矩阵

| 平台 | 商业应用适配 | 合同/资格核对 | 客户技术责任 | PoC/规模验收 | TCO责任 |
| --- | --- | --- | --- | --- | --- |
| Microsoft Fabric [H1–H3][H9] | Power BI/OneLake采购运营 | in-scope服务/AI/preview逐项核；非blanket认证 | 源/行列/模型/日志/导出/地区 | 身份/用途/派生路径/保留/恢复 | 数据+BI/AI+网络/审计/持续控制 |
| Databricks [H4] | UC/工程商业数据治理 | 本轮AWS文档；active BAA/profile与例外 | 每workspace配置/存储/出口/metadata | 具体cloud/feature/地区与控制PoC | 平台/数据/AI+profile/密钥/审计/支持 |
| Snowflake [H5] | SQL商业指标/合同分析 | Business Critical/BAA与editionfeature核 | 角色/row/column/应用tool/日志 | 源与派生读取/恢复/保留 | Edition/warehouse/storage/AI+控制运维 |
| Google BigQuery [H6] | Google商业指标/Looker | current covered products与pre-GA限制 | 配置/权限/metadata/AI路径审核 | 每feature/地区/输出/日志验证 | Query/BI/AI+控制/合同/支持 |
| AWS lakehouse [H7][H8] | AWS商业数据/应用 | active BAA/currenteligible/排除与GA | 每组件配置/身份/加密/日志/网络 | 组件/模型/输出/保留恢复 | 底座/BI/AI+控制/审计/支持 |

HIPAA是美国法律语境，不作为全球统一合规规则。这里比较公开范围核对与工程责任，不做客户法律结论或生产认证。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N业务数据产品；单平台控制维护A=4000+120N，共享控制资产维护B=12000+40N。仅假设工程预算，非BAA/许可证/合规审计价格，也不证明共享后已合规。

`A = 4000 + volume × 120; B = 12000 + volume × 40`

| 业务数据产品N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 5,200 | 12,400 |
| 100 | 16,000 | 16,000 |
| 300 | 40,000 | 24,000 |

合成控制维护预算交点: **100** business data products. 100仅是教学算术，不是匿名化/法律合规、服务资格或生产规模阈值。

未读取PHI、患者/联系人数据，未做真实权限/合规部署或法律审核；只给商业范围参考与合成成本，不提供临床/个人医疗判断。


## 🛠️ 售前与生产落地 Checklist

- [ ] 限定主流商业用途，不含临床决策
- [ ] 逐字段/关联核个人数据分类与最小必要
- [ ] 由客户法务确认司法辖区/法律角色/合同
- [ ] 逐service/feature/region核范围而非产品徽章
- [ ] 受限铜银层与获准金层/受众分开
- [ ] 核prompt/model/tool/log/export/cache数据流
- [ ] 有效身份/行列/密钥/网络分别验
- [ ] 不以匿名ID/群组阈值证明匿名化
- [ ] 保留删除/撤权/恢复与持续审核入合同
- [ ] 合规/用途门禁通过后才比较完整TCO

### 每日能力突破雷达（已核验与未核验分开）

未核到12月25/26日新发布。AWSeligible services页标December24,2026更新，Googlecovered products页标December10,2026；这是scope复核时间，不是今日GA或客户认证。[H6][H8] DatabricksAWS页面明确preview/region例外与每workspace profile义务。[H4] 仅跟踪已核范围，不宣称新功能自动可处理PHI。

### Sources / 来源

- **[H1] [Microsoft HIPAA/HITECH offering](https://learn.microsoft.com/en-us/compliance/regulatory/offering-hipaa-hitech)** — Official page fetched: BAA applies to in-scope services; using Microsoft/BAA does not establish customer HIPAA compliance; no HHS-approved product certification standard.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H2] [Azure HIPAA offering](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us)** — Official page fetched: US HIPAA roles, in-scope services/BAA and shared/customer duties; policy compliance is partial, not whole-application assurance.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H3] [Fabric security overview](https://learn.microsoft.com/en-us/fabric/security/security-overview)** — Official page fetched: identity, network, encryption, governance and multi-Geo layers. This does not independently certify every Fabric AI/preview feature for PHI.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H4] [Databricks HIPAA on AWS](https://docs.databricks.com/aws/en/security/privacy/hipaa)** — Official page fetched: active BAA before PHI, compliance security profile per workspace, preview/region exceptions and shared responsibility. Do not extrapolate AWS rules to other clouds.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H5] [Snowflake editions](https://docs.snowflake.com/en/user-guide/intro-editions)** — Official page fetched: Business Critical supports sensitive PHI needs; signed BAA required before PHI storage; editions and security features differ. Not blanket app compliance.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H6] [Google HIPAA shared responsibility and covered products](https://cloud.google.com/security/compliance/hipaa)** — Official page fetched: BAA/shared responsibility, BigQuery covered-product listing updatedDecember10,2026 and pre-GA limitations; resource metadata must avoid PHI/credentials.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H7] [AWS HIPAA eligibility and BAA](https://aws.amazon.com/compliance/hipaa-compliance/)** — Official page fetched: BAA, eligible-service scope and customer configuration responsibilities; there is no CSP HIPAA certification.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H8] [AWS HIPAA eligible services](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/)** — Official page fetched: list last updatedDecember24,2026, feature exclusions/GA boundaries and active BAA requirement before PHI; timestamp is not a launch or whole-application audit.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[H9] [Fabric Data Agent concepts](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Official page fetched this shift: governed read-only data questions and source/user/region/language limitations; source access does not authorize publishing derived sensitive outputs.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 医疗采购/运营/渠道商业参考，需客户隐私/法务/数据/应用负责人审核；公开来源与synthetic预算，非法律意见或合规认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
