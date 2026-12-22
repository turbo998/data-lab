# 企业 Data+AI 架构选型研究 · 2026-12-22

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [电商订单湖仓选型 FAQ：Cosmos DB 的同名 id、TTL 和镜像，为什么不能按关系表直觉处理？](../ecommerce-cosmos-mirror-identity-ttl-selection-faq.md) | id相同不等于同一源item；目标可读JSON不证明源capture；Mirror、feed模式、TTL与历史/处置合同不能混称。 |
| [企业 Data Agent 应用选型 FAQ：HTTP 200、SQL 成功，为什么还不能展示“全量总额”？](../enterprise-data-agent-result-completeness-selection-faq.md) | HTTP200、SUCCEEDED、truncated=false或全部分页，都不能单独证明业务口径、权限、源完整性与全量总额正确。 |
| [企业字段变更选型 FAQ：血缘图没画出下游，为什么仍不能直接删列或改业务口径？](../enterprise-schema-change-lineage-impact-contract-selection-faq.md) | 无edge不是无依赖；有edge不是已提交业务成功；metadata可见不授予数据读取；统一目录不替代原生权限和回归。 |
| [财务自然语言问数选型 FAQ：“本月净收入”为什么不能只靠换一个更强的 Data Agent？](../finance-data-agent-semantic-execution-selection-selection-faq.md) | metadata不是权限；示例不是全量准确率；返回SQL不是执行完成；模板/ontology定义修改不等于财务写权限。 |
| [金融 Data+AI 灾备选型 FAQ：数据副本还在，为什么报表、权限与问数服务仍可能没恢复？](../finance-data-ai-regional-recovery-boundary-selection-faq.md) | AZ高可用不是区域DR；数据副本不是完整应用；原生恢复点不是金融业务水位；任何保护/地域不匹配都不能靠降级解决。 |
| [金融经营问数选型 FAQ：把欧元金额显示成美元，为什么不等于完成换汇？](../finance-fx-rate-grain-reporting-policy-selection-faq.md) | 符号不是汇率；完整算术不是会计批准；显式key练习不推断日期/政策；未知金额或汇率不变成零。 |
| [财务KPI口径发布选型 FAQ：数据没变，为什么仪表盘和Data Agent仍可能报出不同的净收入？](../finance-kpi-semantic-definition-release-contract-selection-faq.md) | 相同数据/指标名不保证相同口径；编译通过不等于业务/权限正确；定义回滚不等于数据或历史权限回滚。 |
| [金融报送可重现选型 FAQ：能查历史、快照只读，为什么还不等于一个完整的受控报送档案？](../finance-regulatory-report-reproducible-evidence-selection-faq.md) | 历史可查不等于长期档案；只读不是WORM；锁定数据不证明语义/审批正确；manifest不替代实际控制或法律意见。 |
| [金融投研混合 RAG 选型 FAQ：撤销文档权限后，旧摘要、引用和指标还能继续展示吗？](../financial-research-retrieval-revocation-selection-faq.md) | 应用能访问索引、引用存在或源SQL已授权，都不证明文档片段、旧摘要、缓存和导出产物当前可向该用户展示。 |
| [游戏与 SaaS 留存选型 FAQ：D7 还没到，为什么不能把留存率写成 0%？](../gaming-retention-cohort-maturity-selection-faq.md) | 未观察完整不是0；跨日边界不是满24小时；滚动活跃、固定群组留存和收入留存不能共用一个模糊指标。 |
| [医疗收入周期分析选型 FAQ：FHIR 导出成功，为什么不等于已到账或经营分析已就绪？](../healthcare-revenue-cycle-fhir-analytics-contract-selection-faq.md) | FHIR交换成功不是到账、指标完整或合规批准；JSON解析不是FHIR CDC；来源参数与交付生命周期不能跨平台套用。 |
| [保险单据 Data+AI 选型 FAQ：表格识别成功，为什么 800、80、880 不能直接相加赔付？](../insurance-document-table-evidence-selection-faq.md) | 解析完成、坐标存在、confidence高或表格JSON合法，都不证明金额、承保责任、真实单据、权限或理赔批准正确。 |
| [保险单据入湖选型 FAQ：PDF解析成表格，为什么还不能直接让Data Agent汇总理赔金额？](../insurance-document-to-sql-evidence-contract-selection-faq.md) | 解析结果不是核验事实；chunk/block不是业务明细键；页数不是页集合；confidence不批准理赔，SQL/RAG不获得原件无限权限。 |
| [制造业 CDC 选型 FAQ：要的是分析副本还是业务事件总线，为什么不能都叫“实时同步”？](../manufacturing-cdc-replica-event-bus-selection-selection-faq.md) | 复制表不是消息总线；行更改不是领域命令；low lag不是全业务一致；源权限、目标策略和消费者副作用各自验收。 |
| [制造库存 CDC 选型 FAQ：加一列为何要重灌，复制绿灯为何不等于库存可用？](../manufacturing-cdc-schema-reseed-selection-faq.md) | CDC在跑、DDL能识别或快照结束，都不证明目标历史值完整、源权限继承或库存承诺可执行。 |
| [制造需求预测选型 FAQ：预测销量 100，为什么不能直接下单补货 80？](../manufacturing-demand-forecast-planning-boundary-selection-faq.md) | 预测值、名义区间或SQL函数成功，不证明真实需求、客户覆盖率、库存服务水平或采购批准。 |
| [制造业 ERP 问数选型 FAQ：零复制联邦查询，为什么仍可能挤占生产数据库？](../manufacturing-erp-federation-source-budget-selection-faq.md) | 零复制不是零源负载；源CPU秒不是响应时延；只读拓扑、执行路径、复制与对象引用各有合同。 |
| [制造库存看板选型 FAQ：昨天库存 1000、今天 100，为什么本期库存不是 1100？](../manufacturing-inventory-snapshot-semiadditive-selection-faq.md) | 库存余额不能跨日期直接求和；原生窗口、最后非空或gap fill都不能证明期末快照完整或业务批准补值。 |
| [制造业维护分析选型 FAQ：发现异常，为什么不等于预测故障，更不能自动批准维修工单？](../manufacturing-maintenance-advisory-business-gates-selection-faq.md) | 异常分数不是故障概率；托管推理不是业务验证；建议不是工单/设备操作批准；既有安全系统与正式操作流程不由本架构取代。 |
| [制造业 Gold 发布选型 FAQ：各条流水线都绿了，为什么库存经营数据产品仍可能不能发布？](../manufacturing-multisource-gold-release-gates-selection-faq.md) | pipeline绿不是全业务正确；DROP成功不是完整总额；native快照不自动同步外部截止；manifest不是跨系统ACID或授权。 |
| [制造伙伴数据共享选型 FAQ：零复制、只读和撤权，为什么不等于控制对方全部下游数据？](../manufacturing-partner-sharing-recipient-governance-selection-faq.md) | 只读不是不可派生；源撤权不是全副本处置证明；零复制/权限传播必须限定到平台、路径与地域。 |
| [支付反欺诈架构选型 FAQ：流处理 exactly-once，为什么仍不能保证只发出一次业务动作？](../payments-fraud-stream-replay-decisions-selection-faq.md) | Exactly-once状态、投递去重、分析lag和业务副作用是不同合同；历史回放不拥有再次执行支付/冻结/通知的权限。 |
| [医药商业渠道选型 FAQ：收到追溯事件，为何还不能说药品已售出、已回款或已合规？](../pharma-channel-trace-commercial-contracts-selection-faq.md) | 标准事件、readonly share或schema校验通过不证明销量、收入、回款、患者使用或法规合规；更正和导出副本要有独立合同。 |
| [零售 CRM 激活选型 FAQ：湖仓里算出客群，为什么不能直接把问数答案写回业务系统？](../retail-analytics-crm-activation-contract-selection-faq.md) | 客群结果不是执行授权；ingestion不等于writeback；upsert不等于完整幂等；规则触发不等于目标业务完成。 |
| [零售客户数据删除选型 FAQ：Gold里查不到，为什么历史副本和RAG片段可能还没结束生命周期？](../retail-data-erasure-derived-copy-lifecycle-selection-faq.md) | 查不到不是全副本清除；逻辑删除不是立即物理处置；父文档删除不是所有chunk完成；法定/不可变保留不能绕过。 |
| [零售集团五平台选型 FAQ：用了开放表格式，为什么迁移指标、权限和问数应用仍要花钱？](../retail-five-platform-open-table-migration-selection-faq.md) | 开放格式不是全应用可移植；读取不是写入权限；转换成功不是字段/水位完整；月费下降不是期限内回本。 |
| [零售智能导购检索选型 FAQ：SKU、权限过滤与候选预算，为什么比“向量库能搜”更重要？](../retail-hybrid-retrieval-filter-budget-selection-faq.md) | top-k不是全库总数；少结果不是无政策；检索score不是概率、权限或价格；过滤不能因召回不足被移除。 |
| [零售经营问数选型 FAQ：2 笔各 100 美元订单，关联促销后为何变成 300 美元？](../retail-order-grain-fanout-selection-faq.md) | 关联成功、查询可编译、键声明或Ontology关系都不证明金额正确；重叠campaign成员金额不能直接相加。 |
| [零售实时推荐选型 FAQ：特征读取很快，为什么仍可能用到过期或当时未知的数据？](../retail-recommendation-feature-time-serving-selection-faq.md) | 快速读取不是新鲜数据；事件时间不是可用时间；历史存储不是完整PIT语义；推荐分数不是交易/授权批准。 |
| [零售历史口径选型 FAQ：门店改属大区，过去的销售额要跟着搬吗？](../retail-territory-history-bitemporal-selection-faq.md) | 存储快照、最新SCD行或最近ASOF匹配，都不自动证明业务生效、当时已知、语义版本和当前权限同时正确。 |
| [SaaS 客户分析选型 FAQ：同叫 serverless，为何一个按扫描量、另一个按活跃计算时间付费？](../saas-analytics-scan-capacity-pricing-selection-faq.md) | Serverless不是计费单位；低单价、预算线交点、暂停成功或spend limit都不能证明满足用户SLO或硬账单封顶。 |
| [SaaS Data+AI 分账 FAQ：查询能归因，为什么仍对不上发票、也不能直接向租户收费？](../saas-data-ai-chargeback-invoice-reconciliation-selection-faq.md) | 用量不是美元；query归因不是全量发票；项目不是应用租户；残差不自动等于idle；客户收费另需合同授权。 |
| [SaaS 嵌入式分析选型 FAQ：客户数据互不可见，为什么仍会被别人的大查询拖慢？](../saas-embedded-analytics-workload-isolation-selection-faq.md) | 数据隔离不是计算预约；query tag不是授权；autoscale上限不是每租户SLA；排队/拒绝不等于金额零。 |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261222\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
