# 企业 Data+AI 架构选型研究 · 2026-12-26

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [银行实时反欺诈架构 FAQ：交易权威、特征时点、风险线索与人工复核分层](../banking-risk-streams-and-review-selection-faq.md) | Transactionauthority、capture/commit、features时点、model线索、SQL/RAG/currentrights、review与资金sideeffect不同。 |
| [企业湖仓五平台全景 FAQ：已有生态、工作负载、治理责任与完整 TCO 决定选型](../enterprise-lakehouse-platform-fit-selection-faq.md) | OLTPauthority、data formats/catalog、query/streams/models、currentpolicy/consumer、全TCO/SLA与平台出口不同。 |
| [投研文档Data+AI选型 FAQ：批量完成、逐文档证据与交互问数SLA是三层](../financial-document-batch-and-questions-selection-faq.md) | Batchjob、request回执、输出质量、source/currentrights、gold/问数与使用/发布批准不同；本例不执行任何模型。 |
| [投研混合问答 FAQ：结构化指标与财报 RAG 必须对齐期间、币种、版本和读权](../financial-hybrid-answer-evidence-selection-faq.md) | Queryresults、docchunks/citations、currentreader/source/derived/cache、sameperiod/version、conflict与businessauthority不同。 |
| [投研财报 RAG 生命周期 FAQ：原文、chunk、权限、缓存与删除收据必须一起管理](../financial-rag-document-lifecycle-selection-faq.md) | Source/chunk/gold、contentsync/ACLrevoke、querycurrentroles、cache/derived/storedelete与金融authority各有合同。 |
| [金融监管数据产品选型 FAQ：源截止、获准报送版本与监管回执是三条证据链](../financial-regulatory-data-products-selection-faq.md) | 业务截止、source版本、平台history、获准release与监管receipt独立；currentidentity/法律批准/retention按对象核。 |
| [金融监管报表交付 FAQ：问数聊天、query完整结果、报送审批与接收收据分开](../financial-regulatory-report-delivery-selection-faq.md) | Source完整、query完整、分页artifact、businesscorrectness、下载/存储rights与recipientaccept/报送authority不同。 |
| [游戏留存实时分析 FAQ：Lambda 与 Kappa 都要区分 provisional 看板和 finalized 口径](../gaming-lambda-kappa-analytics-selection-faq.md) | Rawhistory/replay、capture/ACK、process/commit、queryvisible、cohortfinal、currentrights与reward/marketingauthority不同。 |
| [医疗集团商业经营分析 FAQ：数据分类、服务资格与应用合规是不同门禁](../healthcare-procurement-controls-selection-faq.md) | 商业purpose/classification、providercontract/eligible服务、nativecontrols、客户legalcompliance与clinical/付款authority不同。 |
| [财产保险报案资料选型 FAQ：字段提取、证据齐备与理赔批准是三道门](../insurance-property-claims-intake-selection-faq.md) | 原始证据、解析结果、corefacts、问数/RAG与保险责任/支付不同。页/字段/partial/当前权限逐段验收。 |
| [保险经营问数选型 FAQ：业务定义、可执行指标、Agent上下文与当前权限是四层](../insurance-semantic-data-agents-selection-faq.md) | 业务definition、source/executablemetric、Agentcontext/可选Graph、currentrights/报告release与金融authority不同；不能用prompt替代控制。 |
| [制造维护业务 Data+AI FAQ：事件、预测线索、工单审批与结果反馈是四层](../manufacturing-maintenance-operations-selection-faq.md) | Events/context、features/model线索、endpointhealth/quality、工单审批/closedlabels、设备/现场authority不同。 |
| [制造订单积压选型 FAQ：订单流量、日结余额与里程碑快照不能混算](../manufacturing-order-backlog-snapshots-selection-faq.md) | 业务flow、余额和milestones、source完整性、native刷新、AI解释与ERP动作不同。未知/HOLD保留原始证据。 |
| [制造供应链数据共享 FAQ：原地分享、跨云复制、接收方治理与采购 authority 分开](../manufacturing-supplier-data-sharing-selection-faq.md) | Providergold/最小产品、sharepointer/跨regioncopy、consumerpolicy/derivedexports、businessfreshness与authority不同。 |
| [制造供应商评分选型 FAQ：数据规则通过率、已决质检合格率与采购决定不同](../manufacturing-supplier-quality-scorecards-selection-faq.md) | 业务检验结果、数据校验、gold分母、AI解释与采购authority独立；保留缺项与更正，不以score替代批准。 |
| [医药渠道返利选型 FAQ：合同解释、净销量、计提与应付结算必须分开](../pharma-channel-rebate-contracts-selection-faq.md) | 商业purpose/隐私分类、nativecoverage、事实与合同、候选/应付、AI解释和法律/付款批准不同；未知HOLD。 |
| [零售营销实验选型 FAQ：5%对6%是描述差异，不自动证明增量或授权触达](../retail-campaign-experiment-metrics-selection-faq.md) | Assignment/exposure、转换counts、描述比例、统计因果、currentpurpose和触达批准分别验收；不从一个percent推赢家。 |
| [集团零售数据权限 FAQ：复制、BI、Agent 与索引必须分别验收当前读权](../retail-cross-engine-data-permissions-selection-faq.md) | Source/query/files、RLS/CLS/mask、authorizedengine、ETL/index/caches、control管理与businessauthority不同。 |
| [零售问数上线 FAQ：配置可部署不等 data、current rights 与结果可发布](../retail-data-agent-release-gates-selection-faq.md) | Definitionstage、draft/published、data/version、ALM/currentqueryidentity、quality/consumer与businessauthority不同。 |
| [零售加盟商门户选型 FAQ：嵌入URL、数据身份、许可与AI问数是四份合同](../retail-franchise-embedded-analytics-selection-faq.md) | Portal身份、nativequery/data权限、嵌入session、license、AI/exports与实际业务动作不同；不能用URL串值证明readscope。 |
| [零售双语问数 FAQ：翻译界面不等 native中文、指标同义或data权限](../retail-multilingual-question-routing-selection-faq.md) | Original/glossary/nativequestionlanguage、semanticmetric、currentqueryidentity、history/results、docRAG与actionauthority不同。 |
| [零售 OLTP 同步选型 FAQ：Mirroring、Debezium/Kafka、Fivetran 与 ADF 先比语义再比成本](../retail-oltp-cdc-platforms-selection-faq.md) | Source log/snapshot、capture checkpoint、sink/query可见、业务goldfreshness、currentrights与交易authority不同。 |
| [零售实时推荐 Feature Store 选型 FAQ：离线时点特征与线上最新特征不是同一查询](../retail-online-feature-store-selection-faq.md) | OfflinePIT、online latest/exactlookup、featurefreshness、modelquality、currentstock/consent和业务authority不同。 |
| [集团零售多引擎湖仓 FAQ：开放表格式不等 catalog、写权、完整 schema 与平台迁移](../retail-open-table-interoperability-selection-faq.md) | Fileformat、catalog权威、currentmetadata、clientread/write、FGA/schema/业务semantics与完整迁移不同。 |
| [零售品牌与渠道联合分析 FAQ：Clean Room、直接 sharing 与授权 activation 不同](../retail-partner-cleanroom-boundaries-selection-faq.md) | Directshare、cleanroomanalysis/metadata/output、currentdata/snapshot、payer/runner、activation与privacy/法律批准不同。 |
| [零售商品混合检索选型 FAQ：语义相似、精确SKU、当前可售与用户读权是四道门](../retail-product-hybrid-retrieval-selection-faq.md) | 数据/index/embedding、SKU/业务filter、currentrights/commerce、候选解释与交易authority不同；unknown不默认可售。 |
| [零售退货退款选型 FAQ：申请、收货、结算与退款授权必须分层](../retail-returns-refund-reconciliation-selection-faq.md) | OLTP/payment authority、复制状态、分析对账、只读问数与case审批独立；保留event和snapshot合同，不从一个green推全部成功。 |
| [多租户 SaaS 分析成本 FAQ：归因、预算提醒、算力上限与业务 SLA 是四个合同](../saas-analytics-cost-controls-selection-faq.md) | Tenantidentity/RLS、成本归因、nativebudget/config/queue、完整bill与业务SLA不是一个自动控制。 |
| [SaaS 分析业务恢复 FAQ：可读数据、可运行工作负载、当前权限与客户 SLA 分层](../saas-analytics-recovery-contract-selection-faq.md) | HA/regionDR、backup/snapshot、data可读、workload运行、currentidentity与customerRPO/RTO不同。 |
| [SaaS 嵌入式问数 FAQ：readonly Data Agent 不等 parent tools、tenant身份或工单写权](../saas-data-agent-tool-boundaries-selection-faq.md) | Appauth/tenant、ALM/publisher/queryreader、model/child/parenttools、cache/exports、工单写权与审批收据不同。 |
| [SaaS数据产品退出选型 FAQ：共享引用、获准迁出、应用迁移与副本退出不是同一件事](../saas-data-product-exit-sharing-selection-faq.md) | 数据read、许可copy、开放format、全应用迁移、currentrights与copyexit不同；每段批准与receipt。 |
| [SaaS 企业问数选型 FAQ：语义口径、SQL生成、执行身份与结果证据是四个合同](../saas-question-to-sql-contract-selection-faq.md) | 业务metric/context、query生成、caller/executeidentity、结果完整/权限、consumer与parent写权不同。 |
| [SaaS订阅留存选型 FAQ：NRR110%与GRR80%可以同时成立，MRR不等会计收入](../saas-subscription-retention-contracts-selection-faq.md) | Billing状态、monthlyMRR、openingretention、cash/accounting、currententitlement和客户动作不同；不能从percent决定资格。 |
| [SaaS客服问数选型 FAQ：当前套餐权益、文档读权与工单动作必须分别验证](../saas-support-entitlement-rag-selection-faq.md) | 身份/权益authority、源读权、nativeAgent/tool、保存答案及业务动作不同；未知/HOLD不换subject求green。 |
| [供应链库存问数 FAQ：可查询数量、source 时效、业务 ATP 与预留 authority 分开](../supplychain-stock-evidence-selection-faq.md) | Declaredquantity、source/record时效、capture/apply/query可见、currentrights、fullATP与ERP业务commit不同。 |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261226\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
