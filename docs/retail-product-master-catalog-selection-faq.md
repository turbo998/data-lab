# 零售商品主数据选型 FAQ：统一目录、统一业务语义与获准SKU主档是三件事

> [English](retail-product-master-catalog-selection-faq.en.md) · [H5](enterprise-data-ai-20261225/retail-product-master-catalog/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261225/retail-product-master-catalog/cards.zh-CN.html)
> 零售ERP/电商/渠道商品主数据与Data+AI参考，合成支持预算；无真实商品/PII或ERP合并、价格/补货写回，不认证匹配精度或客户收益。 Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先决定谁维护权威商品主档**：已有ERP/MDM优先保持authority，分析gold用获准productID/crosswalk；目录/AI不要自动改商品或订单。
- **统一catalog不自动统一SKU/单位/包装/有效期**：metadata注册、受审businessconcept、sourceattribute与goldenrecord各有owner、版本与change流程。
- **五平台有丰富governance/context，不等五种同质MDM**：Fabricdomains不改访问，UC/Horizon/Knowledge/Glue的native对象与权限分别核。[P1–P6]
- **匹配候选不是获准合并**：AWSER规则/ML/provider各有scope；normalization可能改变有意义SKU，保留sourcekey/映射/审计，不用score直接merge。[P7]
- **Gold语义与DataAgent只读消费**：approvedcrosswalk/attributeprovenance/pack/channel/currentrights，unknown/conflictHOLD；240千复核只是合成维护交点。

## 🎯 客户与架构师 Q&A

### Q1: ERP、电商和渠道各有SKU，应该先买统一catalog还是MDM？

先确定订单/定价/采购使用的权威productmaster及负责部门、sourceproductkeys、属性owner/更新权、pack/unit/channel/有效期与跨系统workflow。已有ERP/MDM保持operationalauthority，Data+AI消费获准changes/gold/crosswalk；只有分析统一视图且流程简单时，可做受审crosswalk/属性版本，不把catalog当自动合并器。复杂多部门创建/变更/审批/退出/回滚需求应评估正式MDM/主数据服务，与五云分析/治理平台是不同层。不能只因目录找到同名商品，就改交易主档或订单。

### Q2: 统一目录、业务语义和goldenrecord分别解决什么问题？

目录定位哪些dataassets/schema/owner/lineage可被发现和读取；semanticterms/metrics定义“商品”“组合包”“可售”等获准meaning；goldenrecord/crosswalk保存权威productID、原sourcekey、属性provenance、单位/包装/渠道有效期、冲突/批准/更正版本。三者连接但不等价。两个source同名不证明同SKU，同SKU文字不证明同pack；unknown不可填默认单位或把NULL当0。分析gold统一消费、原raw/sourcekey保留，price/inventory/采购currentstate另核，不因语义页authoritative就给写authority。

### Q3: Fabric、Databricks和Snowflake有哪些真实边界？

Fabricdomains逻辑分组workspace/items与委托部分治理，domainassignment明确不改itemvisibility/access，所有tenantusers能见domains不表示能读数据。[P1] UC治理tables/views/volumes/models/services及lineage/quality，managed/external lifecycle不同；当前Pages/业务concept可为人/Genie提供语义，不自动修复源SKU。[P2][P3] Horizoncontext/semanticviews与BusinessOntologyPreview支持approvedmeaning，catalog/外部Icebergclient/auth/rowpolicies按实际入口验证，不以概览anyengine语言认证所有消费者。[P4] Goldproductcontract与sourcewrite仍独立，DataAgentcurrentread/语言/region各核。

### Q4: Google与AWS目录为什么不是旧式schema列表，也不等商品MDM？

KnowledgeCatalog已更名自DataplexUniversalCatalog，官方currentsearch有businesscontext/governance/contextgraph；体验/metadata迁移描述不证明ERPproductrows已搬或客户问数改善。[P5] 本轮Googlefullpage有transport失败，不填nativePoC成绩。Gluecurrent目录已有businessglossary/lineage/dataquality/Schema/LakeFormation/多engine集成及read-onlymetadata系统表，不应写成只有旧metastore。[P6] 这些帮助发现/质量/政策与上下文，不自动批准sourceproductmerge；externalclient/region/IAM/实际gold/currentrights需各测。

### Q5: AWSER或相似度模型能自动确定哪个SKU应该合并吗？

AWSER有规则/ML/providerledmatch，允许productcodes用例，inputnormalization和S3matchgroup输出与源ERP操作不同。[P7] Default去特殊字符/空格/大小写可能影响业务意义，保留原sourcekey、normalization版本、规则priority与approvedproductcrosswalk。预配置ML主要consumer字段，不能直接推产品包装/规格匹配；provider需要license，ruleincremental与GetMatchId既有结果lookup也不等全源change/merge。用明确synthetic反例“同名不同pack”“历史/当前SKU”“渠道别名冲突”人审；没有获准labelset不填precision/概率，hash/pseudonym也不认证匿名化。

### Q6: 商品gold与问数如何上线，PoC和TCO该怎么验？

Sourcechanges→rawimmutablekeys→silverquality/normalization→受审mapping/attributeowner→gold版本/语义→currentaudience的BI/DataAgent，订单/价格/库存authority旁路独立。核duplicate/reusedkey/pack-unit/currency/channel/有效期/冲突、late/reverse/unmerge建议、sourceoutage/reseed、currentrole/canonicalquery与history/cache/export，未批准mappingHOLD。FabricAgentread-only/English/region/output限制，不自动merge或写商品。[P8] 真实成本含目录/scan/quality/matching/许可、sourceintegration/支持/人工/审计、AI/BI/网络/退出；240千复核是合成假设，不native价或匹配效果。

## 🧭 架构、决策树与时序

ERP/MDM权威与分析gold分离；sourcekeys/attributeprovenance保留，受审mapping/semanticversion接目录/lineage/currentread，AI只解释允许的主数据状态。

```mermaid
flowchart TD
 A[跨ERP渠道SKU不一致] --> O[确认权威主档/属性owner/业务scope]
 O --> B{已有ERP/MDMauthority?}
 B -->|是| S[保留source;approvedchanges/crosswalk]
 B -->|否| R{复杂创建/变更/批准workflow?}
 R -->|是| M[评估MDM/主数据服务;分析旁路]
 R -->|否| G[受审分析crosswalk/版本gold]
 S --> Q[Keys/pack/unit/channel/有效期/冲突核]
 M --> Q
 G --> Q
 Q --> C[Catalog/semantics/currentread]
 C --> V{Mapping/role/canonical通过?}
 V -->|否| H[HOLD;不猜同SKU]
 V -->|是| I[BI/Agent只读;不自动merge]
```

```mermaid
flowchart LR
 E[ERP/MDMauthority] --> R[Raworiginalkeys/changes]
 R --> S[Silverquality/normalization]
 S --> M[Reviewedmapping/attributeprovenance]
 M --> G[Versionedgold/semantics]
 G --> A[BI/DataAgentreadonly]
 C[Catalog/lineage/owner] -.-> G
 I[Currentaudience/policy] -.-> A
 W[ERPproduct/price/orders] -.-> E
 M --> H[Conflict/unknown/HOLD]
 A --> N[No automaticmerge/pricing/orders]
```

```mermaid
sequenceDiagram
 participant E as ERPowner
 participant D as Dataowner
 participant M as Masterreviewer
 participant A as ReadonlyAgent
 E-->>D: Approvedsourcekeys/attributes/version
 D-->>M: Quality/mapping candidate/conflict
 M-->>D: Approvedcrosswalk/version orHOLD
 D-->>A: Gold/currentscope/semantics
 A-->>M: Allowedexplanation/citations
 Note over E,A: Catalog/matchscore isn't ERPmerge authority
```

![商品主数据：目录、业务定义、crosswalk与authority分开](enterprise-data-ai-20261225/retail-product-master-catalog/architecture.zh-CN.svg)

**目录/dataquality/semantic/matching与商品源authoritativewrites不同；批准mapping再供analysis，不直接合并主档。**

## 📊 平台与架构选型矩阵

| 平台治理层 | Nativecontext | 主数据/匹配 | 当前权限 | PoC/authority | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [P1][P8] | Domains组织不改access | Reviewedcrosswalk/gold独立 | Itemroles/Agentregion/English | Sourcekeys/pack/canonical/批准 | Capacity/quality/AI/人审 |
| Databricks [P2][P3] | UC/governedconceptPages | Productmapping/属性owner | UC/managedexternal/currenttenant | Meaning/sourceversion/role负测 | Compute/governance/支持 |
| Snowflake [P4] | Horizon/semanticviews/ontologyPreview | Sourcegold/审批mapping | Actualengine/role/policy | Client/canonical/ERPauthority | Quality/context/AI/许可 |
| Google [P5] | KnowledgeCatalog新context | Approvedproductgold不同 | Currentnative/callers待PoC | Fullpage/roles/source目标 | Scan/query/quality/支持 |
| AWS [P6][P7] | Gluebusinesscontext/LF/quality | ERrule/ML/provider/matchscope | IAM/LF/license/normalization | Keys/pack/conflict/receipts | Match/quality/scan/人审 |

不是五种同质MDM、匹配精度/匿名化或统一最低成本榜。Catalog/semantic/mastermatching/sourcewrites责任分开。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：N千主数据复核；定制crosswalk支持A=5200+75N，整合masterreview支持B=16000+30N。不是匹配/云报价或商品数量上限。

`A = 5200 + volume × 75; B = 16000 + volume × 30`

| 千主数据复核N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 8,950 | 17,500 |
| 240 | 23,200 | 23,200 |
| 500 | 42,700 | 31,000 |

合成主数据复核交点: **240** thousand master-data reviews. 240只是维护算术；不是mergeconfidence、native价、模型准确率或业务规模阈值。

未运行真实catalog/ER/model或源主档操作，precision/recall/latency/法律scope与客户收益未知；native权限/版本/客户mapping需获准PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] 确认ERP/MDM/product/属性authority
- [ ] 原sourcekey/provenance与gold分开
- [ ] Pack/unit/channel/有效期/NULL合同
- [ ] Normalization/rule/ML/provider/license范围核
- [ ] 冲突/duplicate/reusedkey/late/HOLD
- [ ] 人审mapping/更正/rollback版本
- [ ] Catalog/semantics不扩大sourcewrite
- [ ] Currentrole/client/canonical/cache负测
- [ ] AI只读不merge/定价/下单
- [ ] 补scan/quality/match/人工/支持AI价

### 每日能力突破雷达（已核验与未核验分开）

Fabric12月14domains不改access、UC12月23governance、HorizonBusinessOntologyPreview和Glue新businesscontext已核；Google12月9officialsearch更名KnowledgeCatalog，非客户数据migration/效果。[P1–P6] AWSERscope不是自动主档merge，无12月25/26launch或匹配benchmark。

### Sources / 来源

- **[P1] [Fabric domains](https://learn.microsoft.com/en-us/fabric/governance/domains)** — Fetched December14:logical workspace/item/domain grouping anddelegatedgovernance;domainassignmentdoesn'tchangevisibility/access. NotproductID/ERPmerge authorization.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P2] [Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/)** — Fetched December23:governance/securables/lineage/quality/audit/AI,managedvs externalassets;notautomaticsourceproduct reconciliation. AWSdocs scope,notallclients/cloudparity.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P3] [Unity Catalog semantics](https://learn.microsoft.com/en-us/azure/databricks/uc-semantics/)** — Official currentsearch December15:domains/subdomains andgovernedPages forbusinessconcepts/GenieOne;authoritativesemantics notautomaticERPmaster writes. Fullspecializedpage notfetched.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P4] [Snowflake Horizon Catalog](https://docs.snowflake.com/en/user-guide/snowflake-horizon)** — Fetched:catalog/context/lineage/quality/roles,semanticviews/BusinessOntologyPreview,externaldata/clientpolicy conditions;notallengine/MDM/application guarantees.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P5] [Google Knowledge Catalog](https://docs.cloud.google.com/knowledge-catalog/docs)** — Officialsearch December9:formerlyDataplexUniversalCatalog,businesscontext/governance/metadata/AIgrounding;name/metadataexperiencechange isn'tERPmasterdata migration ormeasuredhallucination benefit. Googlefullpages transportfailed.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P6] [AWS Glue Data Catalog](https://docs.aws.amazon.com/glue/latest/dg/catalog-and-crawler.html)** — Fetched:metadatahub/businessglossary/lineage/schema/dataquality/LakeFormation andsupportedengines,read-onlymetadata systemtables;notauthoritativeproductmerge justfromregistration.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P7] [AWS Entity Resolution](https://docs.aws.amazon.com/entityresolution/latest/userguide/what-is-service.html)** — Fetched:productcodes/rule/ML/providerledmatching,normalizedinputs/S3matchgroups,consumerfield MLmodel,providerlicenses andruleincremental;GetMatchId retrievesexisting matches. NotautomaticERPsourcewrite/anonymous data orcustomer precision.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[P8] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Fetched December11:currentuser/read-only/query/semantic,Englishonly/region/outputlimitations;Agentsharing doesn'tgrantdata,notERPmerge/pricing/orderauthority.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> 面向零售商品/ERP/MDM、DataAI与governance负责人；公开来源/合成预算，无主档操作或模型/客户成绩。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
