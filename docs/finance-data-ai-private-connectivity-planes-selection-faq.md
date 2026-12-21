# 金融Data+AI私网接入选型 FAQ：入站、出站、身份与处理地点是四张图，Private Link不能一键包办

> [English](finance-data-ai-private-connectivity-planes-selection-faq.en.md) · [H5](enterprise-data-ai-20261221/finance-data-ai-private-connectivity-planes/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261221/finance-data-ai-private-connectivity-planes/cards.zh-CN.html)
> 合成投研问数网络架构与预算；无端点/网关部署、DNS或防火墙变更、真实网络请求探测或金融数据访问。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **Fabric**：先区分workspace/tenant inbound与managed outbound endpoint，再按item/source/client支持表选组合。Data Agent私网source可用不意味着Copilot/Studio集成、semantic model与deployment pipeline都支持同一路径。[N1][N2]
- **Databricks**：Azure serverless private network gateway已在12-15GA，可经VNet到on-prem；但PrivateLink/service endpoints有更高优先级，AzureStorage流量不能笼统说全经gateway。[N3][N9]
- **Snowflake**：outbound private endpoint与Data Connectivity Proxy不是同路线。DCP可解决不开放inbound的私有source接入，但agent仍需连public DCP host，不能当完全private-backbone等价方案。[N4][N5]
- **BigQuery / AWS**：VPC Service Controls是独立于IAM的服务perimeter；Glue API endpoint、SparkConnect session与job读写S3/ERP是不同data path。网络通不等于source行列/文档权限通过。[N6][N7][N8]
- **共同门禁**：把frontend→SaaS入站、serverless→source/model出站、每跳identity与region/log/output画开。财报/ERP/RAG文档查询仍需最小用途与源权限；不为满足demo而擅自开放公网。

## 🎯 客户与架构师 Q&A

### Q1: 金融客户说“全私网”需要先澄清什么？

分别定义用户/门户到平台的inbound、平台compute到ERP/文档/model的outbound、控制面metadata/admin API与实际数据面的范围，以及允许处理/日志/结果地点。还要规定DNS、proxy、跨region与hybrid路径的审批边界。Private endpoint、无inbound端口和数据不经公网不是同一句话；网络路径也不自动证明用户授权或数据驻留。

### Q2: 端到端身份与数据流如何设计？

企业frontend验证最终用户与用途，orchestrator只携带必要scope；query/retrieval分别使用获准user/service身份访问结构化Gold与文档索引，模型endpoint单独核验processing region与retention。每个source连线附network path、DNS、identity、数据scope与observability；结果/缓存/导出遵守同一权限合同。网络故障明确失败，不把空结果/未过滤service身份当成功替代。

### Q3: Fabric哪几种private概念不能混为一谈？

Workspace inbound支持矩阵与tenant private links不同；managed private endpoints是特定workload出站能力。当前workspace路径不支持Power BI semantic models与deployment pipelines，metadata/admin等也有不同network scope。Data Agent可连受支持source且cross-workspace要显式连通/满足token-region条件，但SQL跨region private access和Microsoft Copilot/Studio集成有不支持项。不能从Data Agent列在support表就承诺整套财报Copilot端到端私网。[N1][N2]

### Q4: Databricks新gateway是否把serverless所有出站都收进客户防火墙？

不能泛化。它当前需Premium且仅支持特定region，能到VNet及可路由on-prem。路径优先级是specific PrivateLink rules、service endpoints、gateway，再到default egress；AzureStorage服务访问不能被gateway覆盖，需按该source的private endpoint规则设计。12-15GA与12-1开始billing不同，NCC/region/目标DNS和数据源权限都要验，不靠稳定IP替代数据库身份。[N3][N9]

### Q5: Snowflake DCP为什么可能不满足严格private-only客户？

DCP在客户网络运行agent并主动出站连Snowflake，不要求开放inbound；但当前文档明确agent连public DCP hostnames，不能通过PrivateLink连接agent。它与CSP-native outbound private endpoint的路径/edition/prerequisite不同，不能因都叫private connectivity就等同。按客户允许的public outbound/代理/数据处理政策选择；endpoint/data processed、agent运营与故障恢复都进TCO。[N4][N5]

### Q6: GCP perimeter和AWS endpoint policy各自负责什么？

BigQuery VPC-SC限制服务资源的进出范围，IAM仍决定主体/资源权限，privateIP接入又是另一层。AWS endpoint policy不替代identity/resource policies；Glue API endpoint也不自动覆盖SparkConnect session、job读取ERP/S3/KMS与output路径。为每条获准链路列权限和network依赖，采用合成scope的正负验收，不将一个endpoint存在当完整数据保护证明。[N6][N7][N8]

### Q7: 如何评审PoC和TCO而不做生产探测？

本轮仅公开source/静态架构与本地artifact校验，无DNS/端口/云账号测试。真正PoC要在授权隔离环境验证正确/错误scope、DNS、inbound/outbound、unsupported client、region/token、失败/撤权与日志/结果访问。合成A共用approved网络路径与B分域网络/身份协调在375千次访问检查/月相交；网络hour/bytes、数据服务query、model、运维与独立恢复另计，不引用未获报价的带宽/SLA。

## 🧭 架构、决策树与时序

企业frontend入站与serverless出站分图，ERP/文档/model每跳分别验证identity、network、region与scope；控制面与数据面不因单一Private Link配置自动统一。

```mermaid
flowchart TD
 A[金融财报/ERP/文档问数] --> B[Inbound/outbound/identity/location合同]
 B --> C{既有平台与允许拓扑?}
 C -->|Fabric| F[Workspace/tenant/managed endpoints/item矩阵]
 C -->|Databricks| D[Serverless gateway/route priority]
 C -->|Snowflake| S[CSP private endpoint vs DCP]
 C -->|GCP| G[Perimeter/IAM/private access分层]
 C -->|AWS| W[API/session/source-output endpoints]
 F --> V[每跳DNS/权限/region/client/日志验收]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[批准路径/明确unsupported 不擅开public]
```

```mermaid
flowchart LR
 U[Enterprise user/network] --> I[Approved inbound app path]
 I --> O[Orchestrator/control-plane scope]
 O --> C[Serverless data-plane compute]
 C --> N[Approved outbound route/DNS]
 N --> E[Private ERP/structured Gold]
 N --> D[Authorized document index]
 N --> M[Approved model endpoint]
 E --> R[Scoped result]
 D --> R
 M --> R
 P[Identity/row-column-doc ACL/region/retention] --> C
 P --> R
 R --> A[Audit/cache/export controls]
```

```mermaid
sequenceDiagram
 participant U as Frontend
 participant O as Orchestrator
 participant N as Network path
 participant S as Sources/model
 participant R as Result gate
 U->>O: Authenticated user/purpose/scope
 O->>N: Approved workload/client route
 N->>S: Source-authenticated scoped request
 S-->>R: Authorized content/result or explicit failure
 R->>R: Check scope/version/output/log policy
 R-->>U: Approved response with source evidence
 Note over O,S: Network path does not replace identity or processing-region rules
```

![金融问数：入站、出站、身份与处理地点分离](enterprise-data-ai-20261221/finance-data-ai-private-connectivity-planes/architecture.zh-CN.svg)

**网络连通、privateIP、稳定出口IP或无inbound listener都不等于源授权、零公网、数据驻留或端到端支持。**

## 📊 平台与架构选型矩阵

| 平台路径 | 适用客户 | 网络/身份边界 | 工程运维责任 | TCO/验收 |
| --- | --- | --- | --- | --- |
| Fabric [N1][N2] | 微软BI/数据金融客户 | Workspace/tenant/inbound/outbound支持不同 | Item/client/token/region/DNS/metadata scope | Endpoints/容量/query/运维 |
| Databricks [N3][N9] | Azure serverless+hybrid | Gateway非所有storage traffic；路由优先级 | Premium/NCC/region/source权限/目标policy | Gateway/bytes/compute/网络运营 |
| Snowflake [N4][N5] | 仓内数据/私有source | DCP public-outbound与private endpoint不同 | Feature/edition/agent/region/credentials | Endpoints/data processed/agent运营 |
| GCP [N6] | BigQuery服务perimeter | VPC-SC非IAM/非单一privateIP功能 | 服务进出/主体/region/存储与model路径 | Query/network/多project治理 |
| AWS [N7][N8] | Glue/私有源analytics | API/session/data paths；endpoint policy非IAM替代 | DNS/角色/bucket/source/输出scope | Endpoints/数据/compute/状态运维 |

不以private标签评安全分数；按每跳能力与金融客户的具体网络/用途合同做可验证选择。

## 🧪 业务规模、TCO 拐点与七卡报告

合成A共用approved路径与B分域网络/身份协调，volume为千次数据访问检查/月，固定source/region/权限与日志合同。不是网络或云产品报价。

`A = 4000 + volume × 22; B = 10000 + volume × 6`

| 千次数据访问检查/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 5,100 | 10,300 |
| 375 | 12,250 | 12,250 |
| 1,200 | 30,400 | 17,200 |

合成私网协调路径交点: **375** thousand data-access checks/month. 仅合成路径协调预算；实际网关/端点/数据/query/model/恢复账单另外估算，不证明零公网、带宽、SLA或最低总价。

PoC目标非真实探测：每跳DNS/inbound/outbound、源身份/行列文档权限、unsupported item/client、token/region、失败/撤权、输出与日志驻留。


## 🛠️ 售前与生产落地 Checklist

- [ ] 区分inbound/outbound/control-plane/data-plane范围
- [ ] 为每条连线列DNS/region/identity/data scope
- [ ] Workspace/tenant/MPE或gateway能力不互相借用
- [ ] Unsupported client/semantic路径明确blocked，不擅自开public
- [ ] Static egress/privateIP不替代源用户/服务授权
- [ ] 区分DCP出站public tunnel与CSP-native private路径
- [ ] Perimeter/endpoint/IAM/row-column-doc权限分层测试
- [ ] Model/log/output位置、完整费用与恢复合同独立评审

### 每日能力突破雷达（已核验与未核验分开）

当班核验近期能力：AzureDatabricks private network gateway12-15GA、12-1开始billing，routing priority不允许把storage全归gateway；Fabric12-16支持矩阵仍有semantic/deployment/client限制；Snowflake当前DCP与native private endpoint路线不同。未声称12-22新launch、真实网络已通或安全认证。[N1][N3][N5][N9]

### Sources / 来源

- **[N1] [Fabric workspace private-link support](https://learn.microsoft.com/en-us/fabric/security/security-workspace-level-private-links-support)** — Dec16 support matrix: Data Agent/source/client/region restrictions, semantic-model/deployment-pipeline gaps and metadata/control-plane scopes. Workspace and tenant policies differ.; accessed 2026-12-22.
- **[N2] [Fabric managed private endpoints](https://learn.microsoft.com/en-us/fabric/security/security-managed-private-endpoints-overview)** — Outbound support limited to listed workloads/paths; Eventstream path Preview, shortcut/storage limitations. Not the same scope as inbound workspace links.; accessed 2026-12-22.
- **[N3] [Azure Databricks private network gateway](https://learn.microsoft.com/en-us/azure/databricks/security/network/serverless-network-security/private-network-gateway)** — Premium/region requirements, PrivateLink→service-endpoint→gateway routing priority; AzureStorage path isn't overridden. Billing beganDec1.; accessed 2026-12-22.
- **[N4] [Snowflake outbound private connectivity](https://docs.snowflake.com/en/user-guide/private-connectivity-outbound)** — Feature-specific prerequisites and endpoint/data-processed charges; private networking is configured per supported feature/path.; accessed 2026-12-22.
- **[N5] [Snowflake Data Connectivity Proxy](https://docs.snowflake.com/en/user-guide/data-connectivity-proxy)** — DCP differs from CSP-native private endpoints: outbound agent tunnel to public DCP hostnames; PrivateLink connection for the agent isn't supported. Editions/cost/topology differ.; accessed 2026-12-22.
- **[N6] [BigQuery VPC Service Controls](https://docs.cloud.google.com/bigquery/docs/vpc-sc)** — Service perimeters restrict ingress/egress independently of IAM; not identical to private-IP connectivity or row/column permissions.; accessed 2026-12-22.
- **[N7] [AWS Glue interface endpoints](https://docs.aws.amazon.com/glue/latest/dg/vpc-interface-endpoints.html)** — Glue API and glue.sessions SparkConnect paths differ; private API access isn't a complete job data-source/output topology.; accessed 2026-12-22.
- **[N8] [AWS endpoint policies](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html)** — Endpoint policies don't replace identity/resource policies; policies/support/propagation need explicit review.; accessed 2026-12-22.
- **[N9] [Databricks December release notes](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec15 private network gateway GA in supported regions; staged enablement and billing date are separate facts.; accessed 2026-12-22.

> 企业金融Data+AI连接架构与防御性配置评审；预算/流程合成，没有漏洞探测、网络部署、实际数据访问或身份/私网安全认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
