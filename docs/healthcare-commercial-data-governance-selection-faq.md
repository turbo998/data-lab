# 医疗集团商业经营分析 FAQ：数据分类、服务资格与应用合规是不同门禁

> [English](healthcare-commercial-data-governance-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/healthcare-commercial-data-governance/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/healthcare-commercial-data-governance/cards.zh-CN.html)
> 医院采购/供应商结算/合同经营分析的 Data+AI 参考与合成预算；没有患者/PHI/真实商业数据、云处理或临床模型/诊疗动作，不提供法律或医疗建议。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先分非临床商业数据与受保护数据**：医疗行业标签不自动把每张采购表变PHI；联接患者/可识别健康信息前必须重新分类与审批。[A1]
- **合同/服务scope不等应用合规**：BAA、edition/profile、region/features、身份/日志/派生物与客户流程分别验，不贴“HIPAA compliant”标签就发布。[A1–A7]
- **Commercial gold + 合同RAG先最小化**：批准purpose、机构/部门/供应商/期间/币种/字段，canonicalSQL指标与文档出处分层，ordinaryreader/ETL/indexpublisher分开。
- **五平台的资格与原生governance不同**：Microsoftin-scope、DBXworkspaceprofile/Preview、Snowflakeedition、Googlelistedproducts、AWScurrenteligible/exclusions逐项确认。[A1–A10]
- **未知classification/合同/requiredsource/currentrightsHOLD**：只读经营问答，不自动采购、支付或诊疗；预算和vendor资格不认证客户solution。

## 🎯 客户与架构师 Q&A

### Q1: 医院采购/结算/合同问数，为什么先问purpose和数据分类？

限定商业运营：合同/供应商/机构采购与结算指标，不做诊断、治疗或患者决策。固定机构/部门/supplier/period/currency/grain、sourceowner、字段保密/用途/retention和当前读权。行业标签不自动等PHI，但患者/可识别健康信息join、文档、prompt/log、exports/index/modelfeatures可能改变分类，需qualifiedprivacy/legal重新评审。[A1] Copper保获准原facts/docs，silverkeys/质量/最小化，goldcanonicalSQL指标与合同RAG出处分层；未知分类不上传或默认匿名，未授权数据不进入AI/日志或公开资产。

### Q2: BAA、认证/服务资格与应用合规有什么不同？

BAA定义provider服务处理PHI的合同责任，in-scope/eligible产品是服务资格；客户还要落实purpose、身份、技术/行政流程、保留/通知/审计和实际use。[A1–A6] Microsoft说明没有HHS认可的CSP-HIPAAcertification标准且BAA不使客户应用自动合规；AzurePolicy等只是部分控制视图。[A1][A2] NISTPrivacyFramework是自愿riskmanagement，不是法律依据/认证。[A8] 先由客户privacy/legal判适用jurisdiction和数据purpose，再查实际合同/服务/feature/region与控制证据。不要以vendorbadge、encrypt、RLS或一个greenpolicy代完整合规结论。

### Q3: Microsoft与Databricks选型怎样处理currentfeature/metadata边界？

Microsoftin-scope云服务/PowerBI与新FabricDataAgent/IQ/检索feature不能自动等同coverage，具体service/Preview/API/region、BAA/DPA与应用pipeline需核；olderAzure参考不当最新全服务清单。[A1][A2] OneLakeRLS/CLS/labels/filterblock/broadworkspace权限、Searchcaller/delegateduser和permissionfreshness各有边界。[A9][A10] DBX处理PHI需activeBAA与每workspacecomplianceprofile、支持regions/特定Preview；matrix tick可能在实际release前，不直接当已部署。[A3] Names/tags/jobs/GitIDs/metadata可能在边界外，不能含敏感信息；classic/serverless/ETL/index/exports与实际reader独立，不靠产品名称认证pipeline。

### Q4: Snowflake、Google与AWS怎样比较，而不是做合规等级榜？

SnowflakeBusinessCritical与PHI、BAAbeforestore、edition治理/region/DR/contract不同；不能把standard或所有Cortex功能自动归eligible。[A4] GoogleBAA与listedproducts、客户implementation和其余第三方服务分开，当前只核officialindexed字段，无客户合同/featurePoC。[A5] AWS12月24currenteligiblelist、features/exclusions与BAAbeforePHI、sharedresponsibility需核，archived白皮书不当新技术依据。[A6][A7] 同purpose/data/region/接收方/retention/controls与真实合同清单比，而非vendorlogo/checkbox。没有直接客户legal程序、审计或保护性处理证据，不给“最合规/已HIPAAcertified”评级。

### Q5: Commercial SQL+合同RAG怎样防止敏感数据扩散与权限漂移？

先限制approvedcolumns/docs/corpus和可信DocID/source/version/ACLowner，不把所有商业/患者notes整批索引。Controlplane管理identity/purpose/policy/合同/retention/审计，dataplane在actualSQL/BI/Agent/retrieval currentreader执行；ETL/index身份与ordinaryuser不同。NativeRLS/CLS/mask、copiedACL/缓存/权限撤销、source-current/金层完整、schema/embedding/model版本和exports/备份各有合同。[A9][A10] Prompt/schema/labels不是securityboundary或de-identification proof；unknown/缺source/currentrightsHOLD，不回退宽角色/无filter。输出经营证据与出处，不授权采购付款或临床动作。

### Q6: PoC/TCO怎样写，哪些无法由公开文档验证？

先用获准synthetic/non-sensitive数据核classification/purpose、source/字段/period/currency、机构/部门/role、goldcanonical与RAGsource/version、metadata/prompt/log/index/cache/export/backup、retention/revoke、服务contract/profile/edition/feature/region、网络/keys/审计/失败。客户法律适用、BAA、clinicaldataqualification、nativecontrols/性能/质量/合规未被本研究认证，也未处理PHI。合成A10000+28N/B19000+8N在N450千治理支持单元各22600，非真实合规费率/ROI。全价含classification/privacy/legal、data/query/BI/AI/网络、日志审计/retention/许可/迁移；报价不全不能排名。

## 🧭 架构、决策树与时序

Approvedcommercialfacts/docs→classification/minimizedgold→currentrightsSQL+RAG→evidence review；PHIjoin重新审批，BAA/service/controls/legal与clinicalauthority分开。

```mermaid
flowchart TD
 A[Healthcarecommercialanalysis] --> P[Purpose/fields/source分类]
 P --> S{Non-sensitive/approvedscope?}
 S -->|否或未知| H[HOLD;不处理/上传]
 S -->|是| G[Minimizedgold/合同docs]
 G --> C[Service/contract/feature/region]
 C --> I[Currentreader/logs/index/retention]
 I --> V{Customercontrols/legal门禁已验?}
 V -->|否| H
 V -->|是| R[Readonly经营evidence;authority独立]
```

```mermaid
flowchart LR
 D[Approvedcommercialdata] --> P[Purpose/classification]
 P --> G[Minimizedgold]
 P --> C[Approvedcontractdocs]
 G --> Q[ControlledSQL]
 C --> R[ControlledRAG]
 I[Currentidentity/policy] -.-> Q
 I -.-> R
 Q --> E[Reviewedevidence]
 R --> E
 L[Contract/region/privacy/retention] -.-> E
 E --> N[Noclinical/payactions]
```

```mermaid
sequenceDiagram
 participant O as Owner
 participant D as Data
 participant A as Agent
 participant L as Legalprivacy
 O->>L: Purpose/classification/scope
 L-->>O: Approveddata/gates/HOLD
 O->>D: Minimizedcommercialsource
 A->>D: Currentidentity/readonlyquery
 D-->>A: Allowedevidence/error
 Note over O,L: Serviceeligibleisnotapplicationcertification
```

![医疗商业分析：分类、服务scope与currentrights分层](enterprise-data-ai-20261226/healthcare-commercial-data-governance/architecture.zh-CN.svg)

**商业purpose/classification、providercontract/eligible服务、nativecontrols、客户legalcompliance与clinical/付款authority不同。**

## 📊 平台与架构选型矩阵

| 组合 | 资格/合同 | 商业Data+AI | 治理/局限 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Microsoft [A1][A2][A9][A10] | In-scope/BAA/feature | Gold/SQL/RAG/BI | Labels/roles/metadata | Currentservice/region/use | Data/AI/privacy/审计 |
| Databricks [A3] | BAA/workspaceprofile | UC/gold/SQL/RAG | Previews/metadataboundary | Actualrelease/roles/logs | Compute/AI/controls |
| Snowflake [A4] | Edition/BAA | Gold/SQL/Cortex | Feature/roles/contract | Data/use/region/controls | Query/AI/licensing |
| Google [A5] | BAA/listedproducts | BQ/gold/AI | Customerimplementation | Feature/roles/purpose | Query/AI/governance |
| AWS [A6][A7] | Currenteligible/BAA | Lake/gold/AI | Exclusions/sharedresponsibility | Service/use/logs/controls | Data/AI/controls |

不是合规等级/安全/P95榜，provider资格、实际服务scope和客户应用程序要分别验；本研究只处理公开/synthetic。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月：N千治理支持单元；A10000+28N/B19000+8N，450时各22600。非native合规费/ROI/资格。

`A = 10000 + volume × 28; B = 19000 + volume × 8`

| 千治理支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 12,800 | 19,800 |
| 450 | 22,600 | 22,600 |
| 1,000 | 38,000 | 27,000 |

合成商业DataAI治理交点: **450** thousand governance-support units. 450不证明服务资格、客户合规、clinical安全或价格。

未处理PHI/客户商业明细/合同、运行nativecontrol/clinical模型或审计；服务scope/法律/权限/质量/时效待客户qualified评审。


## 🛠️ 售前与生产落地 Checklist

- [ ] Commercialpurpose/data分类
- [ ] PHIjoin/metadata/prompt重新审批
- [ ] Institution/department/columns/source
- [ ] Canonicalgold/合同RAG版本
- [ ] Currentservice/contract/feature/region
- [ ] Ordinaryreader/ETL/index分离
- [ ] Logs/cache/exports/retention/revoke
- [ ] Currentrights/失败/unknownHOLD
- [ ] Legal/privacy/客户控制证据
- [ ] 全价/许可/无clinical/payactions

### 每日能力突破雷达（已核验与未核验分开）

FreshMicrosoft9月scope/责任与DBX12月23profile/preview、AWS12月24eligiblelist；AWSwhitepaper已archived，NISTvoluntaryPF资料。[A1–A10] Googleindexed字段保留待核，不冒充当天launch/合规certification。

### Sources / 来源

- **[A1] [Microsoft HIPAA/HITECH](https://learn.microsoft.com/en-us/compliance/regulatory/offering-hipaa-hitech)** — FreshSeptember11PHI/coveredentities/BAA/services/sharedresponsibility/noHHSapprovedCSPcertification/customerapplicationnotautomatic;notallFabricAIfeaturecoverage.; accessed 2026-12-27.
- **[A2] [Azure HIPAA reference](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us)** — Freshaccessolder2024reference/in-scope/BAA/DPA/Policyonlypartial/customerresponsibilities;currentservicecontractscope requiresverification.; accessed 2026-12-27.
- **[A3] [Databricks HIPAA](https://docs.databricks.com/aws/en/security/privacy/hipaa)** — FreshDecember23BAAbeforePHI/complianceprofileperworkspace/metadatafieldboundary/limitedpreviews/regionalmatrixticknotrelease/sharedresponsibility.; accessed 2026-12-27.
- **[A4] [Snowflake editions](https://docs.snowflake.com/en/user-guide/intro-editions)** — FreshBusinessCriticalPHI/BAAbeforestore/edition-governance-controls/VPS/regionprice;notcustomerHIPAAcertification/allAIfeatures.; accessed 2026-12-27.
- **[A5] [Google HIPAA](https://cloud.google.com/security/compliance/hipaa-compliance)** — FreshofficialindexedDecember25BAA/infrastructurecovered/listedproducts/customerimplementation;fullpageunverified/notallthirdpartyAI/DataAgent.; accessed 2026-12-27.
- **[A6] [AWS HIPAA Eligible Services](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/)** — FreshDecember24eligibleservice/features/exclusions/BAAbeforePHI/sharedresponsibility/notallservicesneedednonPHI/currentlistnotapplicationcertification.; accessed 2026-12-27.
- **[A7] [Archived AWS HIPAA whitepaper](https://docs.aws.amazon.com/whitepapers/latest/architecting-hipaa-security-and-compliance-on-aws/architecting-hipaa-security-and-compliance-on-aws.html)** — Freshpageexplicitlyarchived/referscurrenteligibilitylist;notcurrenttechnicalauthority.; accessed 2026-12-27.
- **[A8] [NIST Privacy Framework](https://www.nist.gov/privacy-framework)** — Freshvoluntaryprivacyrisktool/PF1.1materials/purpose-riskgovernance;notlegaladvice/lawfulbasis orcompliancecertification.; accessed 2026-12-27.
- **[A9] [OneLake security](https://learn.microsoft.com/en-us/fabric/onelake/security/table-column-row-security)** — Freshgranularroles/filterblock/workspacebroadgrants/currentengine/rowcolumnlimits;notlabelsasfullPHIprotection.; accessed 2026-12-27.
- **[A10] [Azure Search permission lifecycle](https://learn.microsoft.com/en-us/azure/search/search-query-access-control-rbac-enforcement)** — FreshselectedGAflows/PurviewPreview/caller-delegateduser/permissionsfreshness/sourcecontracts;notBAAorautomaticcompliance.; accessed 2026-12-27.

> 医疗集团商业Data/BI/AI/identity/privacy/legal/财务共同评审；无临床数据/医疗建议/合规认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
