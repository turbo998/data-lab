# 企业 Data+AI 架构选型研究 · 2026-12-25

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [企业客服知识库混合检索选型 FAQ：先保留产品编码和文档权限，再比较托管 Search 与自建向量库](../enterprise-support-hybrid-retrieval-selection-faq.md) | 检索组件、权威文档ACL、答案适用性和索引/缓存生命周期是不同合同；跨云迁移需重新验证embedding与权限，不直接复制成绩。 |
| [金融投研混合 RAG 选型 FAQ：财报指标用 SQL，管理层解释用检索，两个分支必须对齐披露版本](../financial-earnings-mixed-rag-selection-faq.md) | 公司、期间、指标定义、币种/单位、披露版本与有效权限缺一不可；RAG引用、SQL成功和thread连续不自动证明答案一致或金融正确。 |
| [金融监管/经营报表选型 FAQ：历史查询、恢复备份与已批准报表归档不是一回事](../financial-report-release-retention-selection-faq.md) | 数据时点、业务完整性、应用/语义版本、审批/受众和保留生命周期独立；更正生成新release，不自动覆盖旧记录或报送。 |
| [金融流式反欺诈选型 FAQ：秒级候选复核、状态恢复与付款授权必须分开](../financial-stream-fraud-review-selection-faq.md) | 在线付款服务与候选复核/Analytics/AI不同；native时效/state/output与currentpolicy/case/authority逐段验收。 |
| [五平台 TCO 与迁移选型 FAQ：月费省4000，18个月仍可能多花30000](../five-platform-tco-migration-selection-faq.md) | 服务合同与实际meter/usage必须一致；未知报价、未测性能、权限或恢复未过门禁，不能靠一个成本总数批准迁移。 |
| [游戏/SaaS 留存归因选型 FAQ：同一4人cohort，精确D7为25%，截至D10滚动为75%](../gaming-cohort-retention-attribution-selection-faq.md) | 事件唯一不等于玩家唯一；精确日与滚动定义不同；distinct标量不可任意相加；成熟/完整/权限与归因因果性分别核。 |
| [医疗与医药商业分析选型 FAQ：先限定数据用途和服务范围，BAA不是整套应用合规证书](../healthcare-commercial-data-governance-selection-faq.md) | 服务资格、客户配置、数据用途、输出受众和持续合规是不同证据；地区存储不证明每个模型/日志/派生路径同样合规。 |
| [保险经营问数选型 FAQ：语义上下文、当前权限和完整答案是三个独立合同](../insurance-governed-data-agents-selection-faq.md) | 业务语义、source权限、toolcontext、输出coverage与报送/个体业务权分开；本研究没有模型评测结果。 |
| [保险理赔流式调查选型 FAQ：异常提示、调查证据和赔付决定必须分开](../insurance-streaming-investigation-selection-faq.md) | 事件到线索、线索到审阅、批准到业务回执是不同SLA；exactly-once、checkpoint、Agent ID与人的批准不自动完成端到端授权和幂等。 |
| [制造交付OTIF选型 FAQ：准时率、足量率和订单级OTIF不能混为一个指标](../manufacturing-delivery-otif-selection-faq.md) | 订单/行/运单grain、请求/承诺/到达日期、数量/取消、cohort成熟与source完整性分别定义；计算不授权处罚。 |
| [制造ERP/CRM订单协同选型 FAQ：Mirroring、CDC、SaaS连接器和业务对账不同](../manufacturing-erp-crm-ingestion-selection-faq.md) | Source资格、变化/删除完整性、checkpoint、gold指标与当前read权限分开；完整对账不从连接状态green推导。 |
| [制造库存协同 CDC 选型 FAQ：镜像更新不是可承诺库存，先核源类型、权限和双水位](../manufacturing-inventory-cdc-medallion-selection-faq.md) | 复制新鲜度、来源完整性、跨表一致版本、目标权限与业务命令权是五个独立门禁；分析副本不是权威库存事务。 |
| [制造预测性维护选型 FAQ：先闭合工单证据，不把异常分数当故障概率或设备控制](../manufacturing-maintenance-business-loop-selection-faq.md) | 故障事实/标签、异常候选、维护工单与物理控制分别有权威；数据/模型时间版本和产品生命周期必须按具体路径核。 |
| [医药商业单据审核选型 FAQ：ERP事实、OCR字段与合同RAG不能自动变成付款或合规结论](../pharma-commercial-document-review-selection-faq.md) | ERP事实、解析字段、合同解释、source/output受众与付款/费用/法务权分开；本研究无原单据/PHI或native模型测试。 |
| [零售多云经营分析选型 FAQ：就地查询、缓存与统一湖仓副本是不同成本/权限合同](../retail-cross-cloud-federation-selection-faq.md) | Source-resident、query临时结果、filecache与gold副本不同；source/consumer身份、访问撤销与write授权独立。 |
| [零售会员分析与问数选型 FAQ：先统一净销售额和门店权限，再选 Fabric、Genie 或 Cortex](../retail-member-analytics-governed-questions-selection-faq.md) | 身份与业务用途、指标粒度与版本、数据新鲜度、问数语言和在线服务SLA必须分别验收；语义、权限与写回权不是同一件事。 |
| [零售会员退出选型 FAQ：用途撤回、当前撤权、逻辑删除与副本清除不是同一个动作](../retail-member-revocation-lifecycle-selection-faq.md) | Purpose撤回/currentread、source逻辑变化、派生索引/cache与physicalprotectedcopies不同；scope/合法性/执行各有批准。 |
| [零售品牌/渠道协同选型 FAQ：共享数据、受控联合分析和自然语言问数是三种合同](../retail-partner-sharing-cleanrooms-selection-faq.md) | 原始读取、受控计算、结果披露和营销激活不同；provider/consumer权限、代码/agent版本、地域副本与结果生命周期分别验收。 |
| [零售大促分析成本选型 FAQ：预算告警不是硬上限，降级分析不能停结账](../retail-peak-analytics-cost-controls-selection-faq.md) | 预算观察、请求阻断、账单结算和业务停机批准不同；身份/RLS、时效、warm/cold与恢复分别验收。 |
| [零售商品主数据选型 FAQ：统一目录、统一业务语义与获准SKU主档是三件事](../retail-product-master-catalog-selection-faq.md) | 目录/dataquality/semantic/matching与商品源authoritativewrites不同；批准mapping再供analysis，不直接合并主档。 |
| [零售实时推荐选型 FAQ：离线特征、在线lookup与交易资格是三个独立合同](../retail-recommendation-online-features-selection-faq.md) | 训练PIT、online latest/historicalexact、模型版本、SKU/库存/用途与订单授权独立；保留当前tenant/read范围。 |
| [多租户SaaS问数选型 FAQ：当前数据权限、对话记忆、缓存与导出是不同隐私边界](../saas-agent-memory-cache-privacy-selection-faq.md) | 当前source、thread/nativeuser、appcache、logs/exports与retention/deletion独立；保留内容不从query权限自动认证。 |
| [多租户SaaS灾备选型 FAQ：跨区数据副本不等于租户隔离、问数与应用恢复](../saas-cross-region-data-ai-recovery-selection-faq.md) | HA、备份、regionreplication与业务恢复不同；数据/metadata/identity/AI/routing/旧writer各有证据与当前权限。 |
| [多租户SaaS Data+AI成本分摊 FAQ：资源用量、租户归属和客户账单是三种记录](../saas-data-ai-cost-attribution-selection-faq.md) | 计量单位、价格/netinvoice、可信tenant归属、共享policy与客户收费不同；unknown/negative/residual明确保留。 |
| [SaaS 多租户嵌入式分析选型 FAQ：租户路由、数据身份和容量隔离是三件不同的事](../saas-embedded-tenant-analytics-selection-faq.md) | 认证成功、token生成、报表显示和容量有余量都不证明数据授权/租户范围/导出与缓存隔离；必须按当前客户有效身份验收。 |
| [SaaS计划性区域迁移选型 FAQ：搬数据不等搬整个租户，月费降4000也可能12个月多花12000](../saas-planned-region-migration-selection-faq.md) | Planfulregionalcutover、remotequery和DR不是同合同；data/controlplane/AI/copies分别批准与验收。 |
| [SaaS订阅指标上线选型 FAQ：schema兼容、业务口径与Agent默认版本不是同一个发布](../saas-semantic-schema-release-selection-faq.md) | Schema、业务语义、source历史、Agent默认版本、current权限与回滚不同；本研究不修改生产数据或承诺零停机。 |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261225\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).

Current-shift quotation/CSP checks: `node --test docs\enterprise-data-ai-20261225\render.test.cjs`
