# 制造伙伴数据共享选型 FAQ：零复制、只读和撤权，为什么不等于控制对方全部下游数据？

> [English](manufacturing-partner-sharing-recipient-governance-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/manufacturing-partner-sharing-recipient-governance/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/manufacturing-partner-sharing-recipient-governance/cards.zh-CN.html)
> 供应链伙伴共享架构与合成预算；不创建share/recipient、不发邀请、不传数据、不改权限，也不测试任何租户或保护边界。 Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先发布获准Gold数据产品，再选共享方式**：按伙伴、字段、粒度、用途、版本与保留约束最小化，绝不因平台支持共享就开放整座原始湖。
- **选A：双方原生身份/引擎/地域适配且需持续消费**，评估受治理native share；选B：少量异构伙伴与获准版本交付，评估受控快照/文件。两者都需下游受众和处置合同。
- **只读是源对象不可修改，不是不能产生派生物**；撤销未来源访问也不自动证明此前获准导出/报表/训练产物已处置。
- **零复制要限定路径**：Fabric shortcut、BigQuery linked dataset、Snowflake同区share是各自合同；Snowflake跨区/云auto-fulfillment明确有复制与刷新成本。[P1][P3–P5]
- **治理不自动跨边界**：Fabric provider标签/DLP不自动在consumer tenant执行，源侧限制仍可能阻断消费；AWS可见catalog也不等于已获底层数据权限。[P1][P6][P7]
- **五平台按recipient能力比较**：OpenSharing开放接收与平台间接收不同；BigQuery egress与consumer edition有明确边界，不能只比较“支持共享”。[P2][P5]

## 🎯 客户与架构师 Q&A

### Q1: 为什么先建伙伴Gold产品，而不是直接共享库存原表？

制造企业给供应商的需求/库存协同通常只需获准SKU、地点、期间与聚合粒度，不必包含其他伙伴、采购价格或原始交易。明确business owner批准的数据范围、用途、受众、发布版本与保留，再选原生视图/表或独立交付产品。若通道不能表达要求的行列/身份合同，应发布获准最小化产品或停止该路径，而不是降低保护、把消费端自律当技术控制。共享经营数据也不等于授予供应商库存预留或采购执行权。

### Q2: 只读与可撤权，为什么不是所有下游都能收回？

只读限制被共享源对象的修改；未来源访问的撤销是另一个控制。接收方此前获准生成的报表、导出、缓存、特征或模型产物需要各自受众、保留、撤回与处置证据，不能仅凭一个share被撤销就声称全链路删除完成。本研究不提供绕过导出限制的方法，也没有尝试任何访问。若业务不允许交付原始行级数据，应先评估满足要求的受限查询/协作模式与输出审批，而不是承诺普通共享自动提供不可复制能力。

### Q3: Fabric外部共享和Power BI B2B是同一权限透传吗？

不是。当前Fabric外部共享以对方lakehouse中的OneLake shortcut访问源，双方tenant管理员需分别允许创建/接收；它不同于Entra B2B共享Power BI语义模型。[P1] Provider的源侧限制仍可阻止访问，但标签可见性/继承、导出加密和类似Purview/DLP行为不自动在consumer tenant执行；对方负责本租户受众与合规，可再授予其他用户访问。不能把邀请某个人等同只允许该个人最终消费。方案评审要核真正的接收组织、下游授权owner和地域流向，不把provider全部策略说成已跨租户透传。

### Q4: 跨云还能一概宣传零复制、零网络费吗？

不能。Snowflake同区direct share通过元数据/服务层共享，跨区域或云listing auto-fulfillment会复制到远端secure share area，并有刷新与额外成本。[P3][P4] Fabric文档提醒consumer访问可能跨地理边界。[P1] OpenSharing开放客户端的部署位置、查询/读取路径和网络成本也须按具体配置核，不能因为协议开放就把数据传输当免费。[P2] BigQuery共享的linked dataset与跨区/Omni配置仍要匹配实际位置与支持合同；源存储、消费者计算、必要复制与网络分别计，不统一换算厂商计费单位。

### Q5: Databricks、BigQuery和AWS有哪些容易漏掉的接收方门槛？

当前Databricks入口重定向OpenSharing，Databricks-to-Databricks和Databricks-to-Open支持资产/接收身份不同；不能把动态view、模型或平台审计范围都套到任意开放客户端。[P2] BigQuery sharing的listing/subscription/linked dataset角色分开；可显式限制支持的export/copy/destination路径，但这不是事后处置全部产物的证明。受行列/masking保护的共享表在Standard reservation可能不能查询，需按原文核on-demand/Enterprise路径。[P5] AWS Lake Formation通过RAM与LF/Catalog/IAM等多层授予，resource link元数据不自动给SELECT；direct与account级级联授权还可能并存。[P6][P7]

### Q6: 撤权和schema变化应怎样验收？

先列出有效来源授权、接收方角色/再授权、共享对象、派生物、消费任务与负责人，设计获准沙箱PoC验证新增访问、已有任务、缓存/导出产物和处置工单的不同结果。AWS有效权限可能是直接与account级授予的并集，不能撤一条就宣称所有路径关闭。[P6] 对新增表/列、view定义与发布版本建立change review，避免伙伴产品无意扩大范围；失败显式阻断新版本，保留上个获准版本的适用水位，不能静默继续声称最新且完整。所有撤权时延/权限结果须实测，本轮没有执行。

### Q7: TCO怎样在native share和受控快照之间比较？

先固定相同获准伙伴产品、发布版本/新鲜度、体量、消费查询、地域、受众与处置义务；这里是版本化供应链协同数据，不是即时库存承诺。N活跃伙伴/月，合成A原生治理=6000+20N、B受控交付=1000+120N，在50伙伴相交。它不是“超过50必须换平台”的规则。实际包括双方许可/容量、recipient接入、源存储、消费者计算、必要复制/网络、版本交付、监控、审计/处置与支持。不能拿不含consumer成本的provider账单对比双端总成本，更不能靠便宜预算抵消地域/治理不合格。

## 🧭 架构、决策树与时序

伙伴最小化Gold经批准后选择原生share或受控版本交付；provider源授权、recipient本地授权和派生物生命周期分开记录。

```mermaid
flowchart TD
 A[制造伙伴数据协同] --> B[批准最小化范围/用途/版本/地域/受众]
 B --> C{允许交付该粒度数据?}
 C -->|否| D[评估受限查询/协作与输出审批; 不发原始数据]
 C -->|是| E{recipient身份/引擎/地域匹配?}
 E -->|是| F[受治理native share]
 E -->|异构或固定交付| G[受控版本快照/文件]
 F --> H[核源授权/对方授权/复制网络与成本]
 G --> H
 H --> I[验撤权与派生物处置的不同证据]
 I --> J{合同与沙箱验收通过?}
 J -->|否| K[停止不合格路径]
 J -->|是| L[Owner批准发布并监控范围变化]
```

```mermaid
flowchart LR
 R[Protected inventory/demand sources] --> G[Partner-scoped approved Gold release]
 G --> N[Qualified native share]
 G --> S[Controlled versioned snapshot]
 N --> C[Recipient local roles and workload]
 S --> C
 P[Provider source access and region policy] --> N
 Q[Recipient governance and purpose owner] --> C
 C --> B[BI exports features and derived artifacts]
 B --> L[Audience retention and disposition evidence]
 V[Release/schema review and effective-grant inventory] --> G
 V --> C
 C --> A[Separate inventory/purchase authority]
```

```mermaid
sequenceDiagram
 participant P as Provider owner
 participant S as Approved share/delivery
 participant R as Recipient owner
 participant D as Derived artifact register
 P->>P: Approve partner scope region purpose release
 P->>S: Publish only approved product under qualified path
 R->>S: Authorized consumption under recipient controls
 S-->>R: Read-only source/version with watermark
 R->>D: Register approved downstream outputs and lifecycle
 P->>S: Authorized stop of future source access
 S-->>P: Path-specific revocation evidence
 P->>R: Separate disposition/retention obligations
 R-->>D: Record verified artifact-specific actions
 Note over P,D: Conceptual review flow only; no invitations, shares, transfers or revocations executed
```

![供应链伙伴共享：源、接收组织与派生物](enterprise-data-ai-20261222/manufacturing-partner-sharing-recipient-governance/architecture.zh-CN.svg)

**只读不是不可派生；源撤权不是全副本处置证明；零复制/权限传播必须限定到平台、路径与地域。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用画像 | 源/接收方边界 | 治理与地域 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric external [P1] | 双方Fabric tenant且匹配共享对象 | 只读OneLake shortcut，非Power BI B2B模型共享 | 源侧限制仍可生效；provider标签/DLP不自动在对方执行 | 双方容量/跨地理消费/recipient治理；下游处置另验 |
| Databricks OpenSharing [P2] | UC接收或异构开放客户端 | 平台间与open路径资产/身份/治理不同 | recipient scope、对象与实际部署/网络；email另为Beta | 源/consumer compute/网络/接入/运维；不强凑资产等价 |
| Snowflake [P3][P4] | 账户间share/listing或reader | 同区direct与跨区auto-fulfillment分开 | 跨区会复制/刷新；reader由provider拥有/付费 | 源存储/consumer warehouse/复制/网络/reader与支持 |
| BigQuery sharing [P5] | listing/subscription/linked dataset体系 | 只读引用；egress限制需显式配置 | 行列/masking与consumer edition、region/对象限制 | 源存储/consumer查询/必要流量/治理；管理费不等于总费零 |
| AWS Lake Formation [P6][P7] | AWS账户/组织/IAM principal | RAM/LF/Catalog/IAM与resource links多层 | direct/account授权并集、底层访问、recipient再授予 | S3/查询/网络/授权运维/审计；catalog可见不是数据可读 |

按实际recipient能力与已批准数据范围比较；共享源访问、consumer本地授权、派生物处置和地域复制不能混为一个开关。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月；N活跃伙伴，版本/新鲜度、体量、查询、地域与双端治理/处置相同。A治理原生share，B受控版本交付；真实双方许可/计算/复制/网络/支持需报价。

`A = 6000 + volume × 20; B = 1000 + volume × 120`

| 活跃伙伴/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 6,200 | 2,200 |
| 50 | 7,000 | 7,000 |
| 250 | 11,000 | 31,000 |

合成双端交付预算交点: **50** active matched partners/month. 50伙伴只是固定假设预算线相交；不是共享上限、原生产品费用或合规判定。

未创建共享/接收身份、发邀请、查询跨租户、传数据、撤权限或验证处置；没有实测撤权时延、泄漏率或跨云网络费用。


## 🛠️ 售前与生产落地 Checklist

- [ ] Owner批准伙伴最小范围/用途/受众/地域
- [ ] 区分原生share、B2B模型、开放协议与快照交付
- [ ] 按实际接收身份/引擎/edition核对象支持
- [ ] provider源授权与recipient本地治理分别验
- [ ] 明确跨区复制、刷新、查询与网络成本
- [ ] 列出有效授权并处理并存路径
- [ ] 派生物受众/保留/处置不以源撤权替代
- [ ] 新增表列/版本先review，PoC后再批准发布

### 每日能力突破雷达（已核验与未核验分开）

当前Databricks旧Delta Sharing文档入口重定向OpenSharing，且by-email为单独Beta交付方式，不是新的共享协议；本轮没有发送邀请。BigQuery当前称BigQuery sharing（原Analytics Hub），并明确egress选项及受保护表的consumer edition限制。Fabric当前文档明确provider源侧限制与consumer租户治理的不同责任。[P1][P2][P5] 这些是当前原文核验，不声称均为今日首发。

### Sources / 来源

- **[P1] [Fabric external sharing and cross-tenant governance](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Cross-tenant read-only OneLake shortcuts differ from Power BI B2B model sharing. Provider source restrictions can still block access, but provider labels/DLP do not automatically execute in the consumer tenant, which controls downstream audiences.; accessed 2026-12-23.
- **[P2] [Databricks OpenSharing overview](https://docs.databricks.com/aws/en/opensharing)** — The former Delta Sharing docs entry currently redirects here. Databricks-to-Databricks, Databricks-to-Open and customer-managed protocol paths differ in assets, governance and recipient integration; email invitation is separately Beta.; accessed 2026-12-23.
- **[P3] [Snowflake Secure Data Sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Read-only imported databases and provider grants differ from reader accounts and listings. Direct shares are same-region; reader accounts are provider-owned/paid.; accessed 2026-12-23.
- **[P4] [Snowflake listing auto-fulfillment](https://docs.snowflake.com/en/collaboration/provider-listings-auto-fulfillment)** — Cross-cloud/region auto-fulfillment physically replicates products into regional secure share areas with additional costs and refresh contracts. Do not generalize same-region metadata sharing to every geography.; accessed 2026-12-23.
- **[P5] [BigQuery sharing architecture and egress options](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Former Analytics Hub uses listings/subscriptions/linked datasets. Explicit egress restrictions can disable specified export/copy/destination operations. Protected shared tables have on-demand or Enterprise/Enterprise Plus consumer query requirements; Standard reservations are not equivalent.; accessed 2026-12-23.
- **[P6] [Lake Formation cross-account sharing](https://docs.aws.amazon.com/lake-formation/latest/dg/cross-account-permissions.html)** — AWS RAM, Data Catalog/LF grants, direct-principal versus account grants and integrated-engine resource links matter. Effective permissions may include both direct and cascaded account grants.; accessed 2026-12-23.
- **[P7] [Lake Formation underlying shared data access](https://docs.aws.amazon.com/lake-formation/latest/dg/cross-account-read-data.html)** — Catalog visibility alone does not grant data access; recipient acceptance/regrant and applicable IAM/DataAccess permissions remain distinct.; accessed 2026-12-23.

> 供应链伙伴数据产品共享架构；无访问尝试、权限变更、数据外发、保护绕过、合规认证或云benchmark。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
