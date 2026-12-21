# 零售商品主数据与AI上下文选型 FAQ：商品同义词不是SKU合并，包装、单位与批准对照表先于问数

> [English](retail-product-master-context-crosswalk-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/retail-product-master-context-crosswalk/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/retail-product-master-context-crosswalk/cards.zh-CN.html)
> 合成商品目录架构与预算；无真实商家数据、GTIN分配、商品合并、价格更新或实际上下文导入。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：已有PIM/ERP/BI时，以批准的商品/SKU对照Gold为事实，Ontology Preview帮助理解名称与关系，再由有权源执行SQL/KQL/DAX；它不是MDM写入端。[M2]
- **Databricks**：多渠道映射/质量工程可用Gold与Unity Ontology modeled knowledge；learned snippets帮助发现但不替代商品owner批准，外部BI元数据另评审可见范围。[M3][M4][M5]
- **Snowflake**：语义视图适合治理粒度与聚合路径，结构校验不证明实际key唯一、pack映射正确或供应商属性可信。[M6]
- **BigQuery / AWS**：Knowledge Catalog发现技术资产/业务context，Glue DQ验证数据规则；catalog entry不是一条商品记录，质量scorecard不自动生成MDM黄金记录。[M7][M8]
- **共同门禁**：定义product family、variant、sellable SKU、包装层级与单位。相似名称只提候选，生产join使用有来源/生效期/批准版本的crosswalk，不把箱数与件数直接相加。[M1]

## 🎯 客户与架构师 Q&A

### Q1: 为什么同一商品在五个渠道看起来都是五个名字？

PIM、ERP、供应商目录、电商平台和POS的标识范围不同。Product family指系列，variant含规格/颜色等，sellable SKU还绑定渠道/包装/单位。先明确业务粒度与owner，再维护对照表；不是把名称翻译一致或向量相似度高就合并库存与销售。缺失单位/包装必须unknown，不能默认一箱等于一件。

### Q2: 包装层级为什么会影响AI问数结果？

合成反例：一个渠道卖single，另一个卖six-unit case。两行数量都为1，不代表总共2件；只有经批准、带生效期的换算关系才能用于件数指标。GS1公开规则也区分pack/case数量变化的标识管理；本研究不分配或验证任何真实GTIN。GTIN、商家SKU和产品系列不能互相当同一key。[M1]

### Q3: 端到端主数据架构怎么分工？

Bronze保留source system/key/version与供应商声明；Silver规范属性/单位/包装并检测重复/冲突；商品owner批准effective-dated crosswalk与conversion；Gold按明确定义的grain提供销售/库存/目录查询。AI提出疑似同义词/缺属性建议，MDM/PIM独立审批执行并回执。不要让聊天记忆直接改master或回写price。

### Q4: Fabric Ontology与Unity Ontology是不是同一种主数据服务？

都不能直接等同MDM。Fabric当前integration是Preview语义context，源执行SQL/KQL/DAX，更新context有refresh边界。Unity区分人工modeled与自动learned knowledge，modeled通常更优先；MCP可提draft page但仍需人review/publish。Context正确也不证明产品记录真实、唯一、单位一致，必须连到批准Gold。[M2][M3][M5]

### Q5: 把Power BI定义导入Unity以后权限就自动跟过去吗？

不能这样承诺。当前官方external-knowledge文档说Power BI metadata通过OAuth M2M变成learned snippets，来自外部源的snippets对account用户可见，而非按原BI工具ACL逐一继承。导入前审核定义/字段名/商业条款是否适合该范围，必要时不启用该connection；元数据可见性与底层数据query授权分开验。[M3][M4]

### Q6: Snowflake语义校验、GCP目录与Glue规则各自证明什么？

Snowflake验证expression/relationship/grain的定义规则，有self/cycle/multiple-path限制，不能由创建成功推出所有源key真实唯一。Knowledge Catalog表示dataset/table等技术资产并附business aspects/质量scorecards，不是SKU登记系统。Glue ReferentialIntegrity等可检验对照规则，但规则、分母与权威参考表仍由业务定义。三者互补而非等价MDM。[M6][M7][M8]

### Q7: 怎么测评与选型而不编造准确率？

用授权/合成的变体、不同包装、单位换算、同名异物、缺属性、生效期变化、locale与权限例子；验证完整join、数量守恒、重复/unknown与批准版本回滚。没有模型调用就不报匹配precision/recall。TCO固定SKU/渠道数、变更量、复核比例与保留期：A共享Gold/context适合稳定目录，B独立MDM协调适合复杂多渠道；合成400千次目录检查/月交点不是厂商效果。

## 🧭 架构、决策树与时序

PIM/ERP/渠道目录进入Silver，批准的SKU/pack/unit对照表形成Gold；语义context辅助查询，候选修正回到商品owner/PIM审批。

```mermaid
flowchart TD
 A[零售多渠道商品统一] --> B[Family/variant/SKU/pack/unit定义]
 B --> C[权威来源与批准effective crosswalk]
 C --> D{既有分析/context底座?}
 D -->|Fabric| F[Gold +Ontology Preview/源权限]
 D -->|Databricks| U[Unity modeled vs learned/外部metadata gate]
 D -->|Snowflake| S[Semantic grain/relationship]
 D -->|BigQuery| G[Knowledge Catalog发现/Gold SQL]
 D -->|AWS| W[Glue DQ/Gold/查询context]
 F --> V[同pack-unit-grain/unknown/权限验收]
 U --> V
 S --> V
 G --> V
 W --> V
 V --> H[Owner批准 原PIM执行]
```

```mermaid
flowchart LR
 E[PIM/ERP/渠道源] --> B[Bronze来源key/version]
 B --> S[Silver属性/pack/unit质量]
 S --> H[Owner批准crosswalk/生效期]
 H --> G[Gold catalog/metric grain]
 G --> Q[有权SQL/完整目录结果]
 C[Ontology/semantic/catalog context] --> Q
 Q --> A[只读问数/指标]
 A --> P[候选修正/缺口工单]
 P --> H
 H --> M[原PIM审批执行/回执]
```

```mermaid
sequenceDiagram
 participant E as Sources
 participant H as Product owner
 participant G as Gold
 participant C as Context
 participant Q as Query
 E->>H: Source versions/pack-unit/冲突
 H->>G: 批准crosswalk/conversion/effective版本
 G->>C: 允许共享的定义/同义词
 Q->>C: 取有权context与版本
 Q->>G: 源权限查询明确grain
 G-->>Q: 结果/unknown/映射版本
 Note over H,Q: 候选同义词不自动合并SKU或更新PIM
```

![商品目录：粒度、包装单位、批准映射与AI语义分离](enterprise-data-ai-20261221/retail-product-master-context-crosswalk/architecture.zh-CN.svg)

**名称相似、语义关系或catalog质量分数都不证明商品身份；批准的粒度、单位与生效期决定能否合并计算。**

## 📊 平台与架构选型矩阵

| 平台/context | 适用客户 | 不是哪种保证 | 工程治理责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [M2] | OneLake/BI/Gold复用 | Ontology Preview不是MDM/执行端 | Crosswalk/源权限/context刷新 | Pipeline/SQL/context/owner复核 |
| Databricks [M3][M4][M5] | 多渠道工程+Unity context | Learned snippets非master批准 | Modeled质量/外部metadata范围/drafts | Jobs/SQL/context/映射运营 |
| Snowflake [M6] | 仓内语义/目录SQL | 结构合法非源key/商品认证 | Grain/路径/真实数据质量/owner | Warehouse/测试/context/治理 |
| BigQuery [M7] | GCP资产发现/数据产品 | 技术entry非SKU黄金记录 | Gold/业务aspects/quality/权限 | 扫描/query/metadata/运营 |
| AWS [M8] | S3/Glue DQ与既有PIM | 规则通过非自动实体裁决 | 权威reference/rules/完整例外 | Glue/SQL/存储/人审 |

同product grain/pack/unit/locale/effective范围比较；context质量与商品数据质量独立量化。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共享Gold/context与B独立多渠道MDM协调，volume为千次目录/映射检查/月；匹配同grain/权限/owner复核，不是软件报价。

`A = 2400 + volume × 15; B = 6000 + volume × 6`

| 千次目录检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 3,900 | 6,600 |
| 400 | 8,400 | 8,400 |
| 1,500 | 24,900 | 15,000 |

合成目录路径交点: **400** thousand catalog checks/month. 含映射版本/质量/上下文/复核与变更回执，不宣称匹配准确率或SKU合并收益。

PoC目标非实测：同名异SKU、pack/unit、变体/渠道、未知/重复、跨期映射与权限、context stale、完整指标/批准PIM变更。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分family/variant/sellable SKU/pack/unit
- [ ] 保留source声明与权威owner，不按相似度合并
- [ ] Crosswalk/conversion绑定来源/生效期/批准版本
- [ ] Gold grain/数量守恒/duplicate/unknown可核验
- [ ] Semantic/context定义校验与数据质量分开
- [ ] 审阅外部BI metadata/snippet实际可见scope
- [ ] Context刷新/locale/权限/发布与回滚明确
- [ ] 候选修正由原PIM/MDM审批执行并留回执

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期能力：12-17 Genie Ontology更名Unity Ontology并开放外部agent MCP context；12-16 Ontology Manager GA只说明组件成熟度，draft page不自动发布。Fabric Ontology source仍Preview与SQL/KQL/DAX source-native路径；GCP当前名Knowledge Catalog，不能把各家context/catalog同名视为同产品合同。[M2][M3][M5][M7][M9]

### Sources / 来源

- **[M1] [GS1 pack/case quantity rule](https://www.gs1.org/1/gtinrules/en/rule/270)** — Official indexed excerpt confirms packaging quantity changes affect GTIN assignment. Standard text/figures not reproduced; full GS1 page fetch was unavailable.; accessed 2026-12-22.
- **[M2] [Fabric Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Preview context maps entities to SQL/KQL/DAX sources; caller executes with source rights. Context refresh10min/manual, initial entity selection unavailable.; accessed 2026-12-22.
- **[M3] [Unity Ontology](https://learn.microsoft.com/en-us/azure/databricks/unity-ontology/)** — Modeled versus learned knowledge, modeled sources ranked higher. Context snippets are not authoritative product-record reconciliation.; accessed 2026-12-22.
- **[M4] [Unity Ontology external knowledge](https://learn.microsoft.com/en-us/azure/databricks/unity-ontology/external-knowledge-sources/)** — Power BI metadata via OAuth M2M becomes learned snippets; external-source snippets available to all account users, not source-tool ACL inheritance.; accessed 2026-12-22.
- **[M5] [Unity Ontology MCP tools](https://learn.microsoft.com/en-us/azure/databricks/agents/mcp-tools/unity-ontology)** — Caller permissions govern calls; create-page creates a draft for human review/publication, not automatic production data-master updates.; accessed 2026-12-22.
- **[M6] [Snowflake semantic view validation](https://docs.snowflake.com/en/user-guide/views-semantic/validation-rules)** — Expression/grain/relationship structural rules; no self-reference/circular relations, multi-path constraints. Definition validity isn't product mapping certification.; accessed 2026-12-22.
- **[M7] [Knowledge Catalog with BigQuery](https://docs.cloud.google.com/bigquery/docs/use-knowledge-catalog)** — Formerly Dataplex Universal Catalog; technical asset metadata/aspects/quality scorecards/context discovery differ from actual SKU business records.; accessed 2026-12-22.
- **[M8] [AWS Glue Data Quality](https://docs.aws.amazon.com/glue/latest/dg/tutorial-data-quality.html)** — Rule-based ETL checks, primary/reference inputs and ReferentialIntegrity/other multi-dataset rules; rules need business-authoritative expected data.; accessed 2026-12-22.
- **[M9] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec16 Ontology Manager GA; Dec17 Genie Ontology renamed Unity Ontology and external-agent MCP context. Component status doesn't certify every context source or deployment.; accessed 2026-12-22.

> 企业零售主数据设计；全部预算/包装反例合成，无真实GTIN、商业目录、商品合并、售价修改或外部系统写入。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
