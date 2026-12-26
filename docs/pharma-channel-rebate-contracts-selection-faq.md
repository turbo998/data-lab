# 医药渠道返利选型 FAQ：合同解释、净销量、计提与应付结算必须分开

> [English](pharma-channel-rebate-contracts-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/pharma-channel-rebate-contracts/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/pharma-channel-rebate-contracts/cards.zh-CN.html)
> 医药商业渠道/采购合同与返利分析参考，只用公开来源和合成维护预算；无患者/PHI/真实合同或发票，不做临床/药物建议、法律解释或财务付款。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先限定商业purpose与真实字段**：渠道、采购、合同、invoice/credit note仍可能含个人/银行/敏感商业信息，不能以“运营数据”认定匿名或不受治理。
- **合同条款/净销量与计提/应付是不同层**：保留contract版本、期间、商品/单位/currency、退货/更正与获准ERP结果，RAG引用不批准返利。
- **Fabric+Purview适合既有Microsoft治理团队，但要核具体coverage**：source/金层/RLS、supportedexports、AI/日志/caches独立，不靠logo认定合规。[H1][H2][H7]
- **其余四平台按cloud/edition/feature/region/合同核**：AWS/Google/Databricks/Snowflake范围并不等价，U.S.HIPAA不是全球统一认证。[H3–H6]
- **AI只读解释获准事实/条款缺项**：Unknown/conflict/HOLD交财务/法务review，不自动确定合法性、开credit note或执行付款。[H8–H11]

## 🎯 客户与架构师 Q&A

### Q1: 医药商业返利分析为什么不能直接复用普通销售dashboard？

限定渠道/采购/合同履约purpose，不接入patient/clinical数据。核真实字段与关联：联系人、账户、银行、价格、合同、采购记录可能有PII或商业保密，不能由部门标签、hash或aggregate自动认定匿名。统一distributor/product/unit/channel/invoice/credit keys、currency/有效期、退货/撤销/更正。铜层受限原事实/合同版本，银层关联和质量，金层按批准口径给净销量/计提/待复核/ERP应付，不让销售汇总直接生成付款或临床判断。

### Q2: 合同RAG能否给出返利金额、法律义务与财务批准？

RAG给当前允许的原文/版本/citations；extractor给typed字段；业务SQL按获准条款模型计算候选，财务/法务核合同解释与最终资格。合同续版/批注/附件/生效期、tier、计量单位、含税/不含税、退货/重复invoice与credit note要明确，不从一句自然语言自动生成计算或付款。CU extract/classify/generate与grounding有不同API/region/质量范围，confidence/citation不是法律正确率。[H10] Raw合同保护不解除，缺页/歧义/冲突或currentread未知HOLD；ERP账/批准/实际receipt另取。

### Q3: Fabric路径怎样治理，Microsoft BAA页面能否直接作客户验收？

OneLake治理与Purview标签/DLP/audit/agentprotections是协作层，支持的exportpaths与输出/日志/retention要逐一核。[H7] Sourceidentity、铜银/金层RLS/CLS、contractRAG和DataAgent当前user读权独立；Agent只读structuredfacts，不直接解析PDF或执行财务动作。[H11] 本轮MicrosoftHIPAA/background/auditpointer页metadata较旧，不能当最新每服务/featurecoverage；需客户审核currentaudit/BAA/实际region与配置。[H1][H2] 美国coveredentity/PHI/BAA评审与本非临床商业purpose分开，不说全应用“已认证”，不为数据导出绕过保护。

### Q4: Databricks和Snowflake对医药商业/可能PHI场景有哪些差异？

先识别是否涉及PHI和法律角色，不一概认为医药表就是PHI，也不因为商业用途自动排除。DatabricksAWS页面要求BAA/compliancesecurityprofile按workspace启用、preview/region限定，并提示自定义名字/tags等可能在boundary外；不能外推其他cloud。[H3] SnowflakeBusinessCritical/BAA与editionfeature不同，不表示所有Cortex/model/外部tool或customerapp都qualified。[H4] NativeRLS只控制特定query/上下文，Snowflakepolicyownermapping读与queryoperator不同、也不阻全部write；actualcommercialaudience、extracts/cache/retention和ERPauthority单独负测。[H8]

### Q5: Google/AWS的eligible清单可否让所有AI功能默认进入生产？

不可以。Googlefreshlist有December10product与脚注、BAA/sharedresponsibility，infrastructurescope不自动覆盖每个AIfeature/consumer或客户合规；BigQueryRLS也有edition/identity与table/column权限合同。[H5][H9] AWSDecember24eligiblelist按service/featureexceptions与sharedresponsibility，eligibility不证明当前serviceavailability/newcustomer资格，比如A2I workforce排除与maintenance是两道不同门。[H6] 本研究不发送真实PHI或接受BAA，不指定法律期限。任何国家/行业要求由合格客户privacy/legalreview，Preview/外部tools/日志/region未知先HOLD，不改账户求通过。

### Q6: 五平台PoC/TCO怎样围绕返利业务验收？

获准synthetic/脱敏PoC核同商品不同pack/unit、contractversions/期间、invoice duplicates/returns/corrections、currency/tax、partiallyapproved金额、currentdistributor/role与RAGcites、missing/protected/缓存/exports。统一净销量/候选计提/ERP已批准应付和实际settlement，不以modelprobability定支付。真实全价含ingest/query/storage/history、contractparser/index/AI、governance/CMK/region、人工财务/法务review/审计/迁移双跑；价格不齐不排名。合成支持A8400+50N/B18400+30N在N500千合同维护单位各33400，是预算算术，不是返利收益、税务或云P95。

## 🧭 架构、决策树与时序

受限ERP/渠道事实与获准合同版本→铜银quality/keys/units→金层净销量/候选计提/应付→当前允许的SQL+RAG→财务/法务review；临床/法律/付款authority独立。

```mermaid
flowchart TD
 A[医药渠道合同/返利] --> P[限定商业purpose/真实字段]
 P --> C[客户privacy/legalreview与coverage]
 C --> V{源/合同/当前读scope已获准?}
 V -->|否| H[HOLD;不解保护]
 V -->|是| S[Keys/units/currency/versions]
 S --> G[Gold净销量/候选计提/应付]
 G --> R[CurrentSQL+合同RAG/citations]
 R --> F[财务/法务独立review]
 F --> N[ERPapproval/receipt;无自动付款]
```

```mermaid
flowchart LR
 E[ERP invoices/credits] --> B[Restrictedbronze]
 C[Approvedcontractversions] --> B
 D[Channelreturns] --> B
 B --> S[Silverkeys/units/periods]
 S --> G[Goldnet/accrual/payable]
 G --> A[CurrentrightsSQL/RAG]
 A --> R[Finance/legalreview]
 I[Classification/labels/RLS] -.-> B
 I -.-> A
 R --> P[SeparateERPauthority]
 P --> N[No AIclinical/legal/payment]
```

```mermaid
sequenceDiagram
 participant O as Commercialowner
 participant D as Datapipeline
 participant A as ReadonlyAI
 participant R as Finance/legalreview
 O-->>D: Approvedfacts/contracts/versions
 D-->>A: Gold/currentrights/citations orHOLD
 A-->>R: Scopedfacts/ambiguities
 R->>R: Contract/eligibility/approval
 R-->>O: SeparatelyapprovedERPprocedure
 Note over O,R: Citations/BAA donotapprovepayment
```

![医药商业：合同、事实、计提与应付分层](enterprise-data-ai-20261226/pharma-channel-rebate-contracts/architecture.zh-CN.svg)

**商业purpose/隐私分类、nativecoverage、事实与合同、候选/应付、AI解释和法律/付款批准不同；未知HOLD。**

## 📊 平台与架构选型矩阵

| 组合 | 事实/文档 | 治理/coverage | 权限/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Azure [H1][H2][H7] | Gold+typedcontract/RAG | Purview/supportedpaths/currentaudit | DataAgent/RLS/consumer独立 | 当前scope/合同version/保护 | CU/BI/parse/AI/治理 |
| Databricks [H3] | Delta/UC/docs | AWSprofile/BAA/regions | Othercloud/preview不外推 | Workspace/fields/currentrights | Compute/profile/index/审计 |
| Snowflake [H4][H8] | Gold/stage/Cortex | Edition/BAA/feature | Rowpolicy/writecontext不同 | Contract/role/retention | Storage/credits/AI/治理 |
| Google [H5][H9] | BigQuery/docs/RAG | BAAproducts/脚注 | RLS/IAM/edition/consumer | Currentdata/feature/region | Query/scan/index/AI |
| AWS [H6] | Lakehouse/docs/KB | Eligiblefeatures/exceptions | Availability/IAM/ACL独立 | Feature/newcustomer/retention | Source/storage/AI/人工 |

不是法律/临床/返利资格或HIPAA认证榜。U.S.背景、nativefeature、客户privacy配置与本商业purpose必须分开。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千合同维护单位；A8400+50N/B18400+30N，500时各33400。不是返利/税务、API单价或客户收益。

`A = 8400 + volume × 50; B = 18400 + volume × 30`

| 千合同维护单位N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,400 | 21,400 |
| 500 | 33,400 | 33,400 |
| 1,000 | 58,400 | 48,400 |

合成商业合同维护交点: **500** thousand contract-maintenance units. 500是支持预算，不是法律门槛、实际返利或nativeprice。

未处理患者/PHI/客户contracts/invoices，不执行clinical/legal/payment动作；coverage、legalrole、currentrights、typedaccuracy/RAG/P95待获准客户验证。


## 🛠️ 售前与生产落地 Checklist

- [ ] 限定商业purpose/分类与最小字段
- [ ] 真实PII/PHI关联不能标签代审
- [ ] Contract/keys/units/currency/期间版本
- [ ] Net/候选计提/批准应付/结算分开
- [ ] CurrentRLS/CLS/docs/AI/cache负测
- [ ] Cloud/edition/API/region/BAA/脚注核
- [ ] Eligible与availability/newcustomer不同
- [ ] 保护/retention/export/审计逐对象核
- [ ] Legal/financeapproval/ERPreceipt独立
- [ ] 补governance/parse/index/人工/双跑全价

### 每日能力突破雷达（已核验与未核验分开）

FreshDatabricks12月23AWSprofile与Google12月10/AWS12月24eligible脚注已核；Fabric/Purview11月24职责明确。[H3–H7] Microsoft旧background/auditpointer不当最新feature认证，无12月26/27launch或商业合规bench。

### Sources / 来源

- **[H1] [Microsoft HIPAA background](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us)** — Freshretrievalbutpageupdated2024:UScoveredentity/BAA/sharedresponsibility,notHHSapprovedCSPcertification. Backgroundonly—notfreshservice/featurecoverage.; accessed 2026-12-27.
- **[H2] [Microsoft audit scope reference](https://learn.microsoft.com/en-us/azure/compliance/offerings/cloud-services-in-audit-scope)** — Freshretrievalof2024pointer tocurrentcertificates/auditappendices;fullSTP/currentfeatureaudit notaccessed. Do notmarkallFabric/AIservices HIPAA-qualified.; accessed 2026-12-27.
- **[H3] [Databricks AWS HIPAA](https://docs.databricks.com/aws/en/security/privacy/hipaa)** — FreshDecember23:BAA/compliancesecurityprofile/workspace andsupportedpreview/regions;customer inputfields mayleaveboundary;AWSscope notallclouds/legaladvice.; accessed 2026-12-27.
- **[H4] [Snowflake editions](https://docs.snowflake.com/en/user-guide/intro-editions)** — Fresh:BusinessCritical/PHI/BAA andeditionfeatures;notallCortexfeatures/regions/customerapplication certified orallcommercialdatamustbePHI.; accessed 2026-12-27.
- **[H5] [Google HIPAA](https://docs.cloud.google.com/docs/security/compliance/hipaa)** — Freshfullfetch:sharedresponsibility/BAA,listupdatedDecember10,productfootnotes/featureconditions. Infrastructure scope notallAIfeatures orcustomerlegalqualification.; accessed 2026-12-27.
- **[H6] [AWS HIPAA eligible reference](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/)** — FreshlistDecember24:eligiblefeatureswithlistedexceptions/sharedresponsibility;generaleligibilitynotavailability/newcustomerqualification. A2Iworkforceexceptions distinctfrommaintenance.; accessed 2026-12-27.
- **[H7] [Fabric Purview governance](https://learn.microsoft.com/en-us/fabric/governance/microsoft-purview-fabric)** — FreshNovember24:OneLakegovernance andPurviewprotection/DLP/audit/agentscope,protectedexportpathssupportedonly;notblanketlegalcertificate orallcopyremoval.; accessed 2026-12-27.
- **[H8] [Snowflake row policies](https://docs.snowflake.com/en/user-guide/security-row-intro)** — Fresh:queryrowvisibility/policyownermappingtables,currentcontext;doesn'tpreventallinserts/visibleupdates/deletes. Notcommercialpaymentauthority.; accessed 2026-12-27.
- **[H9] [BigQuery RLS](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro)** — Fresh:rowpolicies/grantees/currentidentityplusdataset/table/columncontrols,edition/contextseparate. Notfullhistory/export/contractprivacycertification.; accessed 2026-12-27.
- **[H10] [Azure Content Understanding](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/overview)** — Freshtypedextract/classify/generate andAPIversion/region differences;contractfield/groundingnotlegalinterpretation orinvoice/credit-note approval.; accessed 2026-12-27.
- **[H11] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshstructured/currentuser/read-only,notdocumentparsing orERPpaymentauthority;separateRAG/agent/consumerboundaries.; accessed 2026-12-27.

> 面向医药商业/渠道/采购财务、DataAI与privacy/legal；公开合同/合成预算，无PHI或真实合同/付款。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
