# 企业 Data+AI 架构选型研究 · 2026-12-21

> 公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。

[English](README.en.md) · [H5](index.html)

| Topic / 专题 | Decision / 核心边界 |
| --- | --- |
| [客服会话质量分析选型 FAQ：脱敏作业成功不等于可发布，原文、审阅文本与聚合指标分层](../contact-center-transcript-release-gates-selection-faq.md) | 任务成功、零检测和masked文本不是匿名化或发布授权；失败/缺chunk/版本不符必须保留明确状态。 |
| [企业合同文档入湖与RAG选型 FAQ：OCR文本不是合同事实，页码、版本、脚注与处理缺口先对账](../contract-document-page-evidence-ingestion-selection-faq.md) | OCR成功、图表summary或检测到签名都不证明合同完整/适用/有法律效力；页范围和版本不得丢失。 |
| [B2B客户报表分发选型 FAQ：看板权限不会自动跟随PDF，导出、文件访问与交付回执分开治理](../customer-report-artifact-distribution-selection-faq.md) | 看板filter、export成功或signed URL都不等于收件人当前有权看到文件；已下载内容不能靠撤销查询权限自动收回。 |
| [电商跨云经营分析选型 FAQ：就地查询、区域Gold副本与聚合交换，按真实数据路径而非zero-copy标签选](../ecommerce-cross-cloud-analytics-placement-selection-faq.md) | Zero-copy不证明零数据移动、零费用、零cache/临时结果或全权限透传；扫描bytes、wire bytes与账单分母不同。 |
| [电商日志问数成本选型 FAQ：CU、DBU、credit与TiB不是等价算力，公开单价不能直接排TCO赢家](../ecommerce-log-query-meter-economics-selection-faq.md) | 公开rate、合成工作量与真实用量是三类数据；未测原生meter转换和同scope输出，不做五平台最低价或性能排名。 |
| [企业AI问数成本治理选型 FAQ：告警、拒绝新请求、取消执行与最终账单是四种不同控制](../enterprise-data-ai-budget-admission-selection-faq.md) | 告警、拒绝新请求、取消已运行工作与最终美元账单是不同语义；在途与未计价成本不能静默归零。 |
| [金融Data+AI私网接入选型 FAQ：入站、出站、身份与处理地点是四张图，Private Link不能一键包办](../finance-data-ai-private-connectivity-planes-selection-faq.md) | 网络连通、privateIP、稳定出口IP或无inbound listener都不等于源授权、零公网、数据驻留或端到端支持。 |
| [企业财务日报编排选型 FAQ：Retry、Repair与Backfill不是同一操作，调度成功也不保证业务只执行一次](../finance-reporting-workflow-retry-contracts-selection-faq.md) | 任务定义commit、调度重试和业务结果批准是不同状态；未知外部结果不能用新run全量重跑当作已恢复。 |
| [医院运营Data+AI选型 FAQ：预约不等于就诊，FHIR资源条数不能直接当门诊服务量](../hospital-operations-appointment-encounter-contracts-selection-faq.md) | FHIR资源条数、预约与实际就诊不同；标准结构、平台治理或去标识化都不自动定义用途授权与业务服务量。 |
| [保险理赔关账 Data+AI 选型 FAQ：已付、准备金变动与总账控制分开，历史查询不等于批准的关账证据](../insurance-claims-close-reconciliation-selection-faq.md) | 表历史、关账证据与财务批准不是一回事；控制差为零也不消除未定价、未映射或未覆盖scope。 |
| [保险理赔关系证据选型 FAQ：图谱、SQL关系查询、Ontology与文档RAG不是同一种数据产品](../insurance-claims-relationship-evidence-selection-faq.md) | 共享联系对象不等于同一身份或欺诈，Ontology/context与RAG不是已审关系事实，图query也不是业务决定。 |
| [采购发票三方匹配选型 FAQ：PO、收货与发票要先对齐，CDC恢复不等于补齐业务历史](../procurement-invoice-receipt-matching-selection-faq.md) | CDC在运行、单价匹配或AI解释合理，都不证明收货数量完整，更不等于付款批准。 |
| [零售经营分析Agent选型 FAQ：SQL取数、Python计算、沙箱权限与报告交付分开设计](../retail-analyst-sql-python-tool-boundaries-selection-faq.md) | Read-only SQL、代码沙箱、无额外权限与报告可分享不是同一保证；模型自检或exit0也不等于业务结果正确。 |
| [零售同店经营问数选型 FAQ：先固定门店名单和可比期间，再让Data Agent解释增长](../retail-comparable-store-cohort-analytics-selection-faq.md) | 销售总额、同店、每营业日与净收入不能仅作同义词；不同门店集合或不完整基数不能被自然语言包装成同店增长。 |
| [零售Data Agent迁移选型 FAQ：表能搬、YAML能读，不代表指标、权限与问答行为可直接搬](../retail-data-agent-semantic-exit-contract-selection-faq.md) | 开放表格式、可读YAML、导入成功或prompt复用，都不自动保留业务指标、有效权限、执行行为和应用交付合同。 |
| [零售Data+AI应用发布选型 FAQ：Git合并、数据层升级与应用切流是三件事，编译绿不代表生产可用](../retail-data-ai-release-promotion-selection-faq.md) | Git merge、编译、目标环境绑定、数据验证与应用切流是不同状态；代码回滚不自动回滚业务数据。 |
| [零售导购A/B上线选型 FAQ：模型评分不等于转化增量，分组、真实曝光与订单结果要对齐](../retail-experiment-exposure-evidence-selection-faq.md) | 模型run、shadow请求与客户真实曝光不同；没有分母、窗口和数据质量证据，不宣称业务增量。 |
| [电商模型输入选型 FAQ：离线Point-in-Time、线上Latest与Exact-Time查询不是同一种特征可用性](../retail-feature-availability-online-offline-selection-faq.md) | Historical PIT、online latest、exact-time key与actual served features不同；低fetch latency不能证明新鲜度、当时可用或模型准确率。 |
| [零售Gold跨五云多引擎选型 FAQ：能读同一份表不等于任意引擎都能写，开放格式也不迁移权限与口径](../retail-gold-multi-engine-table-interoperability-selection-faq.md) | 格式兼容、metadata存在或一条SELECT成功都不证明双向写、实时一致、权限继承或完整退出能力。 |
| [零售媒体联合分析选型 FAQ：共享数据、受限计算与结果激活是三份合同，Clean Room名称不自动授权输出](../retail-media-clean-room-output-contracts-selection-faq.md) | Read-only、no-copy、no-trust或prompt limit不等于匿名化、聚合输出或activation授权；必须核验具体产品变体与配置。 |
| [零售商品主数据与AI上下文选型 FAQ：商品同义词不是SKU合并，包装、单位与批准对照表先于问数](../retail-product-master-context-crosswalk-selection-faq.md) | 名称相似、语义关系或catalog质量分数都不证明商品身份；批准的粒度、单位与生效期决定能否合并计算。 |
| [SaaS经营看板与AI问数缓存选型 FAQ：Live、Snapshot和Query Cache不同，命中率不能代替权限与新鲜度](../saas-analytics-live-snapshot-cache-selection-faq.md) | 缓存命中、页面live标签与更快响应都不证明同一权限、最新源数据或实时业务结果；snapshot是独立受控数据资产。 |
| [B2B SaaS按量计费选型 FAQ：使用日志不是账单，分析湖仓、合同额度与计量提交账本分开](../saas-billable-usage-submission-ledger-selection-faq.md) | 分析计数、计量Accepted、客户发票和实际收款不是同一状态；报表重算不能自动重发外部usage。 |
| [SaaS客户自助问数API选型 FAQ：用户委托、后台SP身份、工具权限与历史会话是四张授权清单](../saas-data-agent-api-identity-contracts-selection-faq.md) | Read-only、Agent USAGE、平台登录与HTTP200不等终端tenant数据授权；保存的历史内容不是重新验证过的实时query。 |
| [SaaS客户长问数接入选型 FAQ：Accepted、流式片段、Terminal与业务可交付是不同状态](../saas-data-agent-stream-recovery-selection-faq.md) | Streaming结束、done字符串或HTTP200不是业务成功；未知接受、在途和partial不能伪装成未执行、零费用或final答案。 |
| [SaaS经营分析Serving选型 FAQ：看板、自由问数与批处理分池，RT标签不是端到端SLO](../saas-interactive-analytics-workload-isolation-selection-faq.md) | 资源分类不是tenant授权，低执行latency不是源数据实时；回退、排队和失败不能从端到端结果分母中消失。 |
| [SaaS订单处理与运营看板选型 FAQ：平台有OLTP不代表分析副本能处理订单，零ETL也不是零延迟](../saas-oltp-analytics-serving-boundary-selection-faq.md) | 同vendor、SQL join或zero-ETL不等于一个原子事务；订单确认和最终状态验证必须回到权威业务路径。 |
| [SaaS客户退租Data+AI架构选型 FAQ：先阻断访问，再分别完成源、索引、缓存与保留期核销](../saas-tenant-offboarding-data-lifecycle-selection-faq.md) | 撤权、逻辑删除、检索不可见、保留到期与物理清除是不同状态；任一query空结果不证明全域擦除。 |
| [制造财务与供应链SAP Data+AI选型 FAQ：数据产品共享、落地复制与事务回写分开设计](../sap-business-data-product-platform-selection-selection-faq.md) | Zero-copy、语义metadata与bidirectional产品分享不保证零lag、全权限透传、零总费用或可直接事务回写。 |
| [供应链数据产品发布选型 FAQ：Pipeline绿灯不等于库存日报可用，质量、完整性与新鲜度分开验收](../supply-chain-data-product-release-readiness-selection-faq.md) | 任务成功、被drop后的合规数据或缺失quality metrics都不证明库存完整；发布状态必须同时解释来源覆盖与新鲜度。 |

## Reproduce / 本地复现

`node docs\enterprise-data-ai-20261221\render.cjs <topic.json>`

`node --test docs\enterprise-data-ai-20261220\render.test.cjs`

All report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).
