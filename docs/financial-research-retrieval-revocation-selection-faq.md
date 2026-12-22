# 金融投研混合 RAG 选型 FAQ：撤销文档权限后，旧摘要、引用和指标还能继续展示吗？

> [English](financial-research-retrieval-revocation-selection-faq.en.md) · [H5](enterprise-data-ai-20261222/financial-research-retrieval-revocation/workbench.zh-CN.html) · [7-Card](enterprise-data-ai-20261222/financial-research-retrieval-revocation/cards.zh-CN.html)
> 合成投研协作与预算；只设计权限/新鲜度验收，不查询真实财报、客户资料或生产身份，不进行模型或云端基准。 Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 核心选型结论速览

- **两条腿分别授权**：财报结构化指标走受治理SQL/DAX等查询，研究文档走检索；两条路径都应以可信身份和明确版本执行，不能互相代替权限证据。
- **先选现有主栈，再验撤权闭环**：Fabric/Power BI与Entra主栈可优先评估受支持的原生权限检索；Databricks或Snowflake已有数据则先核查其索引/服务身份与调用者边界，不为向量库迁移全部数据。
- **GA不能覆盖全部源**：Azure Search REST2026-10-01的若干ACL能力已GA，Purview标签与OneLake源权限另有Preview范围；Google源访问控制页面仍标Preview。[P1][P5]
- **App能读不等于用户能读**：Databricks App的service principal索引授权与Snowflake Cortex Search的owner-rights都需要额外审查最终受众；不要把SQL权限结果套到检索路径。[P3][P4]
- **检索、引用、缓存、会话一起验**：新请求必须重新验证当前受众；权限同步失败、未知或过期按政策停止受影响内容，不把已保存摘要当永远可公开。
- **合成预算交点500千次/月**：A=6000+24N，B=12000+12N；仅比较两种治理服务假设，不表示哪个向量底座更便宜、更快或更安全。

## 🎯 客户与架构师 Q&A

### Q1: 分析师调岗后，新搜索不返回文档就够了吗？

不够。还要盘点原文、子chunk、reranker输入、生成摘要、引用预览、对话历史、下载文件和应用缓存。新检索的权限不等于旧产物的受众策略；由内容owner定义撤权后哪些仍可保留、谁可重新展示、是否清除或重新审批。已被合法接收者导出的副本不能靠搜索索引自动收回。本轮仅给出设计与验收，不接触真实用户或执行删除。

### Q2: 财报数字与文档引用为什么要走两条授权路径？

财报指标应固定issuer、期间、币种、口径和发布版本，在批准的结构化来源执行；文档路径按文档/页/chunk与受众检索。Fabric Data Agent中的Ontology是上下文，底层来源按请求者权限运行SQL/KQL/DAX。[P2] 这不意味着另一个检索服务、服务主体或已经导出的解释文本也自动具有相同权限。合并答案前同时检查两条证据，缺一条应明确部分回答或拒答，不能靠模型补齐。

### Q3: Azure AI Search原生ACL与字符串过滤有何实际区别？

当前原文将应用提供身份字符串的security filters，与原生Entra token及受支持的ACL/RBAC元数据核验区分。SharePoint ACL、部分ADLS/Blob及push ACL在2026-10-01 API已GA；Purview标签、OneLake源权限要分别看Preview边界。权限必须来自可信连接器/授权发布者，chunk投影保留正确元数据与来源；普通文档字段不能因为同名就当授权依据。权限metadata保持同步是独立门禁，配置修正不代表已存权限自动更新。[P1]

### Q4: Databricks与Snowflake已有数据，应该怎样选？

先复用现有治理/数据运维能力，再核对具体检索执行身份。Databricks当前名称为AI Search（原Vector Search）；App resource给应用service principal授予目录/schema/index所需权限，这证明应用可查询，不证明每个终端用户可看全部片段。[P3] Snowflake Cortex Search使用owner-rights，消费者需service及父对象USAGE；不能把结构化查询的caller RBAC与搜索服务混为一谈。[P4] 可按获准受众分隔服务/索引或在可信后端实施审查过的范围控制，同时做撤权/负向回归。

### Q5: GCP与AWS是自动继承所有源权限吗？

不是。Google此处源访问控制仍Preview，需身份提供方/Workforce映射并在创建data store时选择受控模式；不能在既有store直接开关。[P5] Bedrock Managed KB明确ACL-aware filtering不是完整授权，应用必须验证终端身份。预过滤与实时源核验按connector区别，S3/Custom没有实时核验；Retrieve遇ACL失败可表现为空/更少结果而不报错，因此空结果不能断言原文不存在，ServiceNow等核验配置也要单独验收。[P6]

### Q6: pgvector、Milvus和Qdrant何时更合理？

已有PostgreSQL且能共同管理文档、ACL映射和查询角色时，pgvector+全文检索可降低组件数；但PostgreSQL需正确启用RLS/策略，owner、superuser/BYPASSRLS路径单独审查，向量索引不解决身份治理。[P7][P8] 独立向量负载需要独立生命周期/运维时可评估Milvus/Qdrant；Milvus partition-key不是tenant RBAC，Qdrant自托管需配置认证、网络、TLS与审计。不要把collection访问权、tenant过滤或物理分区当成源文档ACL实时同步。[P9][P10]

### Q7: 如何做不夸大能力的撤权PoC？

用获准的合成资料，为两个角色建立可重复访问案例；记录可信身份、源权限revision、索引/ACL同步时间、query范围、chunk/source版本、引用与会话受众。分别测试直接文档/子chunk、调岗移组、显式拒绝、撤回文档、权限服务超时、旧缓存/会话再次打开、导出交付及跨租户同名用户。不假设成功同步覆盖所有群组传播；记录实际观测与未知，不把设计测试项写成已通过的安全测评。

### Q8: 怎样衡量TCO，而不是只比较向量存储单价？

A为现有主栈内补齐受控检索，B为专用受治理检索服务；N千次同scope问答/月。固定预算包括计划内身份接入、权限同步与值班，单位预算假设含检索/模型/网络，但不是供应商实价。还要列重切片/重嵌入、ACL-only更新、重复索引、审计保留、撤权验证、缓存失效与退出迁移。只有在同语料/权限/召回目标下测P95和成本才有可比性，本轮不提供准确率或生产安全认证。

## 🧭 架构、决策树与时序

可信身份进入结构化指标与文档检索两个数据面；权限控制面维护ACL版本与撤权；合并答案、引用和会话产物各有明确受众与保留策略。

```mermaid
flowchart TD
 A[投研数字加文档问答] --> B[识别可信用户/受众与资料版本]
 B --> C{现有主栈满足具体源权限合同?}
 C -->|是| D[优先现有受治理检索路径]
 C -->|否| E[专用检索或受审自建身份/ACL服务]
 D --> F[分别验结构化与文档权限]
 E --> F
 F --> G{撤权/未知/旧产物策略已验?}
 G -->|否| H[限制受众或停止受影响答案]
 G -->|是| I[Owner审查上线与持续回归]
```

```mermaid
flowchart LR
 U[Authenticated research user] --> B[Trusted application backend]
 I[Identity and policy control plane] --> B
 B --> S[Governed structured query]
 B --> R[Scoped hybrid retrieval]
 G[Gold issuer/period/currency/revision] --> S
 D[Approved document chunks/source versions] --> R
 P[ACL publication and revocation evidence] --> R
 S --> V[Answer evidence merger]
 R --> V
 V --> C[Audience-scoped answers and citations]
 C --> H[Session/cache/export lifecycle policy]
```

```mermaid
sequenceDiagram
 participant U as Research analyst
 participant B as Trusted backend
 participant S as Structured source
 participant R as Document retrieval
 participant P as Policy evidence
 U->>B: Question under current identity
 B->>P: Current audience and permission evidence
 B->>S: Approved issuer/period/currency query
 B->>R: Authenticated and scoped retrieval
 S-->>B: Values and native query scope
 R-->>B: Permitted chunks/source revisions or explicit uncertainty
 B-->>U: Supported answer and permitted citations
 Note over B,P: Reopening old answers needs a separate audience policy
```

![投研指标、文档检索与撤权传播边界](enterprise-data-ai-20261222/financial-research-retrieval-revocation/architecture.zh-CN.svg)

**应用能访问索引、引用存在或源SQL已授权，都不证明文档片段、旧摘要、缓存和导出产物当前可向该用户展示。**

## 📊 平台与架构选型矩阵

| 平台/检索底座 | 适用客户 | 授权边界 | 工程与运维 | 延迟并发/TCO待验 |
| --- | --- | --- | --- | --- |
| Fabric + Azure Search [P1][P2] | Power BI/Entra与受支持内容源 | 查询调用者与检索ACL不同；GA/Preview分开 | 源/子chunk权限、同步、会话受众 | capacity/search/AI/ACL更新；同scope P95未测 |
| Databricks AI Search [P3] | UC数据与Databricks Apps | 应用service principal索引权非终端ACL证明 | 索引/embedding端点授权、后端受众控制 | endpoint/模型/同步/审计；原生并发待测 |
| Snowflake Cortex Search [P4] | 已有warehouse与Cortex消费 | owner-rights与service USAGE | 服务数据范围、刷新、引用与消费者分隔 | warehouse/index/服务+审控；P95待测 |
| GCP Agent Search [P5] | Google/Workforce身份与内容源 | 源ACL Preview；创建store时选择 | 身份映射/acl_info/重建与撤权验证 | 搜索/索引/生成/同步与迁移；无SLA推断 |
| AWS Bedrock Managed KB [P6] | AWS应用与受支持connector | 应用认证；实时ACL按connector | 受信身份、group同步、失败/空结果区别 | 摄取/检索/生成/实时核验；同scope测试 |
| PostgreSQL pgvector [P7][P8] | 既有PG团队、可控检索范围 | RLS/角色/owner例外；向量非身份层 | 全文融合、索引/备份、权限与召回 | 数据库/人力/模型；不凭向量数给容量线 |
| Milvus / Qdrant [P9][P10] | 独立向量运维与生命周期团队 | 分区、tenant过滤、collection权限各异 | 身份网关/ACL同步/私网/审计/灾备 | 独立集群+运维+重复数据+治理；实测后选 |

架构适配与责任比较，不是安全评分。候选组件处于不同产品层，只有相同语料、有效受众、召回标准和拒绝合同才可比较。

## 🧪 业务规模、TCO 拐点与七卡报告

synthetic USD/月：A现有主栈内补齐受控检索，B专用受治理检索服务；N千次同scope问答/月。所有固定/单位金额均为教学假设，不按品牌映射，不把未报价的权限同步/审计/模型费算零。

`A = 6000 + volume × 24; B = 12000 + volume × 12`

| 千次同scope问答/月 | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 8,400 | 13,200 |
| 500 | 18,000 | 18,000 |
| 2,000 | 54,000 | 36,000 |

合成稳态预算交点: **500** thousand approved hybrid questions/month. 500千次/月只对应当前预算；语料、ACL churn、重嵌入、实时核验与副本数变化会改交点，不是向量库规模阈值。

本轮只验证生成、预算算术、封存与页面；未运行身份/ACL/向量召回或云服务，不能报告撤权时延、泄漏率、accuracy或安全认证。


## 🛠️ 售前与生产落地 Checklist

- [ ] 结构化指标与文档两路都记录有效身份
- [ ] 核查具体源/API/GA或Preview范围
- [ ] ACL来自可信控制面且逐chunk保留关联
- [ ] 区分应用service principal与终端受众
- [ ] 测试撤权、拒绝、同步失败与空结果歧义
- [ ] 会话/缓存/引用/导出有单独受众与保留
- [ ] 同scope测召回、P95、并发与撤权观测
- [ ] unknown保留未知，资料owner批准发布

### 每日能力突破雷达（已核验与未核验分开）

2026-12-22官方核验：Azure文档12月17日明确REST2026-10-01多项ACL GA，并保留Purview/OneLake的Preview差异；Databricks12月15日App页面确认AI Search新名称与应用主体授权；AWS文档明确connector实时核验和Retrieve空结果歧义。不是宣称全部今天发布或已完成租户撤权实测。[P1][P3][P6]

### Sources / 来源

- **[P1] [Foundry IQ/Azure AI Search document access control](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview)** — SharePoint ACL, supported ADLS/Blob permissions and push ACL are GA with REST2026-10-01; Purview labels and OneLake source permissions have separate Preview scope. Chunk projection and trusted permission provenance matter.; accessed 2026-12-22.
- **[P2] [Fabric data agent Ontology context](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-ontology-sources)** — Ontology is context, not execution; underlying SQL/KQL/DAX runs under requester permissions, and source access is not granted by sharing an agent.; accessed 2026-12-22.
- **[P3] [Databricks Apps AI Search resources](https://docs.databricks.com/aws/en/dev-tools/databricks-apps/vector-search)** — Formerly Vector Search. App service principal needs catalog/schema/index grants; adding resources grants app privileges, not an end-user document authorization proof.; accessed 2026-12-22.
- **[P4] [Snowflake Cortex Search overview and privileges](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview)** — Hybrid retrieval; service querying uses owner's rights and service USAGE, distinct from caller-side structured SQL authorization.; accessed 2026-12-22.
- **[P5] [Google Agent Search data-source access control](https://docs.cloud.google.com/generative-ai-app-builder/docs/data-source-access-control)** — Preview identity-provider and ACL integration. Access-controlled setting is selected when a data store is created and cannot be toggled on an existing store.; accessed 2026-12-22.
- **[P6] [Bedrock Managed Knowledge Base ACL awareness](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-managed-acl.html)** — App authenticates end users. Pre-filtering and connector-qualified real-time verification differ; S3/Custom have no real-time verifier. ACL failure can produce empty/fewer Retrieve results without an error.; accessed 2026-12-22.
- **[P7] [PostgreSQL row security policies](https://www.postgresql.org/docs/18/ddl-rowsecurity.html)** — RLS needs enablement and policies; owners normally bypass it, superusers/BYPASSRLS bypass it. Privileges and execution role require explicit testing.; accessed 2026-12-22.
- **[P8] [pgvector official README](https://github.com/pgvector/pgvector)** — Exact/approximate retrieval and PostgreSQL full-text hybrid composition; shared approximate indexes can affect tenant recall/speed. Vector ranking is not an identity provider.; accessed 2026-12-22.
- **[P9] [Milvus multi-tenancy](https://milvus.io/docs/multi_tenancy.md)** — Database/collection/partition/partition-key strategies differ. Partition and partition-key levels do not provide tenant RBAC; physical partitioning is not automatic document authorization.; accessed 2026-12-22.
- **[P10] [Qdrant security and access control](https://qdrant.tech/documentation/security/)** — Authentication, collection-scoped access, network/TLS and auditing require explicit configuration for self-hosted deployments; not a universal source-ACL synchronizer.; accessed 2026-12-22.

> 公开来源的金融投研架构与假设预算；无真实身份、客户语料、向量/模型benchmark或授权认证。 AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
