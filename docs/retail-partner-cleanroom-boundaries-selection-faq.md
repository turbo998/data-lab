# 零售品牌与渠道联合分析 FAQ：Clean Room、直接 sharing 与授权 activation 不同

> [English](retail-partner-cleanroom-boundaries-selection-faq.en.md) · [H5](enterprise-data-ai-20261226/retail-partner-cleanroom-boundaries/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261226/retail-partner-cleanroom-boundaries/cards.zh-CN.html)
> 品牌/渠道联合营销分析的 Data+AI 参考与合成预算；没有真实会员、PII/客户/cleanroom、notebook/SQL/ML或privacy/因果ROI实测。 Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **先批准协作用途和输出，不先交换会员raw**：campaign/member/entity/grain/period/source/保留期、谁贡献/运行/付费/接收/activation固定。
- **CleanRoom不等直接share**：approvedcode/templates/rules/outputs不同；Fabricexternalsharing是另一架构，不能贴nativecleanroom标签。[C1–C5]
- **Owner、provider、runner、payer权限不同**：Snowflakeowner不自动runner/provider，AWSquerypayer可分，Databricks普通与packaged/GenieBeta不同。[C1–C3]
- **Aggregate/approved不是天然匿名与合法**：metadata、outputs/重复查询/activation/caches/exports/日志/retention仍需purpose与治理。[C1–C6]
- **跨云原地/复制/费用与snapshot分别验**：liveofferings、regionfulfillment、externalcompute/egress不凭cleanroomgreen消失；未测HOLD。

## 🎯 客户与架构师 Q&A

### Q1: 品牌与渠道的联合营销归因，先签什么data/analysis合同？

定义业务问题是reach/overlap/转化关联还是因果incrementality，entitymatching/legalpurpose/consent、campaign/membergrain/period/退款/迟到更正、source/as_of/完整/字段scope、approvedtemplates/code/output/小群体风险。Provider、owner、runner、payer、outputrecipient/activation与revoke/retention/audit不同。不要把hashID/聚合/cleanroom名字当匿名或授权；通过联合query不证明因果ROI/客群不歧视或可自动营销名单。最小goldproducts与受审分析优先，AI/BI只读获准outputs，未处理实际个人数据。

### Q2: DatabricksCleanRooms是不是任意渠道都能参加且owner随意跑code？

当前所有collaborator需Databricksworkspace/serverless/UC/OpenSharing，ordinarycentralcleanroom不让participants直接看他方data，但能看columns/types/metadata并跑approvednotebooks；Delta/managedIcebergtables等asset有条件。[C1] 普通no-trust要求collaboratorapproval/latestapprovedversion，creator不独占run权；packaged/GenieCleanRoomsBeta是provider-consumer例外，不能沿用完全平等假设。网络/PrivateEndpoint/SecureConnect、serverless/region、10collaborators/删除生命周期需核。Outputtable/notebook结果可以包含data，不能说approvedcode就保证匿名/无export/无retention或任意外部workspace都可参加。

### Q3: SnowflakeCleanRooms如何区分owner、provider、runner与live数据？

Owner建collaboration/邀角色，不自动runner/provider且无elevatedrun权限；provider供dataofferings、runner跑sharedtemplates，YAML/spec/roles/data/template/codespec不同。[C2] Provider与跨accountactivation需Enterprise，Standard可以有条件参与，trial不支持。Dataoffering是liveview不是snapshot，analysisrunner承担analysis费，crossregion可需auto-fulfillment。Collaboration本身不versioned，resource/角色可变，实际release/analysismanifest要保存source/time/spec/code/roles/outputs/approvalreceipt；owner绿色或模板名不证明结果版本/合规/因果质量。

### Q4: AWS与BigQuery的分析规则，怎样避免直接共享raw被误叫CleanRoom？

AWSCleanRooms关联configuredtables/models/IDnamespaces，用approvedtemplates/SQL/PySpark、analysisrules/outputconstraints、logs以及可选DP/ML/实体能力，配置queryrunner/payer。[C3] Sources不只S3：Snowflake/Databricks集成有条件且externalquery可另有providercompute/egress，不是全部零搬运/免费。BQofficialindexed说明linkedreadonly、分析规则只可在views设置；分享tables/matviews/unruledviews会给rawaccess，不能因为放在cleanroom就自动aggregationprotected。[C4] Fullbody未取，仅indexed范围，不认证所有engine/权限/出站；DP参数/重复querybudget和consumer输出需独立客户核验。

### Q5: Fabricexternalsharing能否当第五种nativeCleanRoom？

不能由externalsharing能力推断。Fabric跨tenant原地只读share/consumerlakehouse与provider/consumer治理、受邀组织scope/geo是直接sharing合同，没在这些sources验证nativeapprovedcode/aggregationrulecleanroom。[C5] 可以选择先在provider生成获准最小aggregate产品再share，或受审复制到已获准partnercleanroom；这叫referencearchitecturealternative，不冒称FabricnativeCleanRoom。Consumerpermissions/derivedexports/caches/AI/retention另核，providerlabels/DLP不是全部透传；memberraw/商业价格和activation需特别批准。

### Q6: PoC/TCO的门禁与失败/HOLD怎么写？

获准synthetic/脱敏pair按purpose/entity/period/gold/as_of核参与资格/edition/region/network、provider/runner/payer、asset/规则/approvedcode版本、raw/metadata/outputscope、重复queries/小群体/retention/撤权/日志/activation、consumerBI/AI和quotas/cost。没有nativeprivacy泄漏、DP效果/quality/P95/因果ROI或客户合规实测。合成A14000+28N/B26000+4N在500千协作支持单元各28000美元，非nativeprice/ROI。全价包括cleanroom/serverless/query、source/replica/storage/egress、licenses/identity/logs/治理/复核/双跑；unknown不0，source/approval未闭合HOLD。

## 🧭 架构、决策树与时序

获准partnergold→用途/角色→share或cleanroom规则/code→approvedoutputs→consumerBI/AI→review/独立activation。

```mermaid
flowchart TD
 A[Retailpartneranalysis] --> P[Purpose/entity/source/outputcontract]
 P --> D{批准directdata access?}
 D -->|是| S[Minimizedshare/copypath]
 D -->|否| C[Qualifiedcleanroom/rules/code]
 C --> R[Participant/roles/edition/region]
 S --> O[Approvedoutput/consumerpolicy]
 R --> O
 O --> V{Privacy/lifecycle/quality/activation通过?}
 V -->|否| H[HOLD;不raw默认或ROI推断]
 V -->|是| B[BI/AIreview]
```

```mermaid
flowchart LR
 G[Partnergold] --> P[Purpose/roles/fieldscope]
 P --> D[Directsharealternative]
 P --> C[Cleanroomapprovedanalysis]
 C --> O[Scopedoutputs]
 D --> O
 I[Identity/rules/region/network] -.-> C
 O --> B[ConsumerBI/AI]
 L[Privacy/retention/audit] -.-> O
 B --> R[Review]
 R --> A[Separateactivationapproval]
```

```mermaid
sequenceDiagram
 participant P as Providers
 participant C as Collaboration
 participant Q as Runner
 participant R as Reviewer
 P->>C: Approvedscope/rules/code
 C->>Q: Allowedanalysis
 Q-->>R: Output/source/time/cost
 R-->>P: Review/HOLD
 Note over P,R: Owner/payer/runner/activation/privacy不同
```

![联合分析：data、approvedanalysis 与outputs/activation分层](enterprise-data-ai-20261226/retail-partner-cleanroom-boundaries/architecture.zh-CN.svg)

**Directshare、cleanroomanalysis/metadata/output、currentdata/snapshot、payer/runner、activation与privacy/法律批准不同。**

## 📊 平台与架构选型矩阵

| 组合 | Data/analysis | Roles/outputs | 限制/运维 | PoC门禁 | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric [C5] | Directaggregate/share替代 | ConsumerTenant治理 | 不是已验nativecleanroom | 产品/出口/权限 | CU/query/复制/BI |
| Databricks [C1] | Central/approvednotebooks | UC/participants/output | AllDBX/10/例外/网络 | Code/版本/metadata | Serverless/网络/治理 |
| Snowflake [C2] | Templates/liveofferings | Owner/provider/runner | Edition/activation/region | Spec/source/time/output | Query/fulfill/license |
| Google [C4] | Linkedviews/rules | Subscriber/aggregates | Tables未保护/indexed | Viewrules/raw/出口 | Query/治理待报价 |
| AWS [C3] | Configuredassets/rules | Runner/payer/outputs | Sources/DP/ML/egress | Rules/code/lifecycle | Query/provider/network |

非nativeprivacy/accuracy/causalROI/price排名；Fabric是分享替代，Google证据仅officialindexed。

## 🧪 业务规模、TCO 拐点与七卡报告

Synthetic USD/月，N千协作支持单元；A14000+28N/B26000+4N在500时各28000。非nativeprices/匿名或ROI。

`A = 14000 + volume × 28; B = 26000 + volume × 4`

| 千协作支持单元N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 16,800 | 26,400 |
| 500 | 28,000 | 28,000 |
| 1,000 | 42,000 | 30,000 |

合成partner协作支持交点: **500** thousand collaboration-support units. 500不是privacy/analysis/activation/性能或nativeprice证据。

没有实际PII/partnerroom/SQL/notebooks/DP/ML；privacy/法律/因果/quality/region/cost须客户PoC。


## 🛠️ 售前与生产落地 Checklist

- [ ] Purpose/consent/entity/period/source
- [ ] 最小gold与raw/metadata分类
- [ ] Owner/provider/runner/payer分离
- [ ] Platform/edition/region/network
- [ ] Rules/code/spec/version批准
- [ ] Viewrules/outputs/重复query
- [ ] Snapshots/live/latecorrection
- [ ] Exports/retention/revoke/audit
- [ ] BI/AI与activation独立批准
- [ ] Fullquote/无匿名或ROI自动认证

### 每日能力突破雷达（已核验与未核验分开）

FreshDBX12月23OpenSharing/approvednotebooks与GenieBeta例外、SFcollaborationroles/live/nonversioned/edition、AWS多源与payer、BQindexedviewrules边界。[C1–C6] 不是nativeprivacybenchmark或当天launch。

### Sources / 来源

- **[C1] [Databricks Clean Rooms](https://docs.databricks.com/aws/en/clean-rooms/)** — FreshDecember23allcollaboratorsDatabricks/serverless/UC/OpenSharing/approvednotebooks/metadata/outputtables/network;10collaborators;packaged/GenieBetaexceptions;notautomaticanonymousoutputs.; accessed 2026-12-27.
- **[C2] [Snowflake Clean Rooms](https://docs.snowflake.com/en/user-guide/cleanrooms/overview)** — Freshcurrentcollaborationroles/spec/templates/liveofferings/providerEnterprise/activationEnterprise/nottrial/runnercosts/nonversionedcollaborations/regionfulfillment;notallownerprivileges orfrozenresults.; accessed 2026-12-27.
- **[C3] [AWS Clean Rooms](https://docs.aws.amazon.com/clean-rooms/latest/userguide/what-is.html)** — Freshrules/templates/SQLPySpark/logs/DP/ML/entities/configuredsources/S3SnowflakeDatabricks/providercomputeegress/payerseparate;notallnodata-movement/free.; accessed 2026-12-27.
- **[C4] [BigQuery Data Clean Rooms](https://docs.cloud.google.com/bigquery/docs/data-clean-rooms)** — OfficialindexedNovember10/21linkedreadonly/noinitialcopy/analysisrulesonviewsonly;tables/matviews/unruledviewsrawaccess. Twofullbodytransportfailures,notfullnativeverification.; accessed 2026-12-27.
- **[C5] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — FreshNovember24inplaceread/crossTenant/consumerlakehouse/providergovernancenotfullflow/recipientscopereshare/geo;externalsharingnotcleanroomapprovaloraggregateguarantee.; accessed 2026-12-27.
- **[C6] [NIST Privacy Framework](https://www.nist.gov/privacy-framework)** — Currentpublicvoluntaryframework/privacyrisk/lifecycle;notlegaladvice,anonymitycertificateorcustomercompliance.; accessed 2026-12-27.

> Retail品牌/渠道Data/AI/identity/privacy/legal/marketingowner；公开与synthetic，无客户/会员/个人信息。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
