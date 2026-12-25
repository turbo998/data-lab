# SaaS embedded analytics selection FAQ: tenant routing, data identity and capacity isolation are different boundaries

> [中文](saas-embedded-tenant-analytics-selection-faq.md) · [H5](enterprise-data-ai-20261225/saas-embedded-tenant-analytics/workbench.en.html) · [7-Card](enterprise-data-ai-20261225/saas-embedded-tenant-analytics/cards.en.html)
> Enterprise SaaS reference architecture and synthetic support budgets. No real tokens, RLS deployment, native isolation or cloud-load tests; not tenant security certification. Verified: 2026-12-26. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **With existing Power BI reports, evaluate app-owns-data embedding**: trusted backend maps users → customers → workspaces/models/effective identity; design RLS, OLS and customer workspaces separately. [S1–S3]
- **Mix pooled small tenants and dedicated large tenants when justified**: data authorization differs from resource isolation. A dedicated workspace does not imply dedicated capacity, and dedicated capacity does not filter rows.
- **Databricks external embedding is not internal Ask Genie**: shared publisher rights, principal API privileges and external_value filtering differ; Ask Genie is unsupported in external embedding. [S5][S6]
- **Snowflake/BigQuery are not identical embedded-BI products**: design SQL/backend result and identity contracts; Streamlit owner's rights differs from external SaaS; evaluate Looker signed embedding and edition/identity prerequisites. [S7–S10]
- **AWS anonymous embed still needs application authentication/authorization**: backend fixes resource scope/session tags; browsers must not choose tenant tags. Count users, sessions and questions separately. [S11–S13]

## 🎯 Customer and architect Q&A

### Q1: What boundaries must be defined before choosing a platform?

Define customer keys, user membership, allowed reports/models, sensitive columns, export/subscription rights, offboarding and audit retention. Trusted backend routing owns authorization; URL/client tenant values are not evidence. Separate data isolation, identity lifecycle and compute pools. One tenant_id or workspace establishes none universally.

### Q2: When should Power BI use shared-model RLS versus customer workspaces?

Similar metrics/models and limited customization may fit shared RLS/OLS; customer schemas, independent release/recovery/residency or major resource differences justify dedicated models/workspaces. [S1] Current docs recommend dedicated customer principals for new designs with eligible managed-identity/federation trust; profiles remain optional, not deprecated, not independent Entra identities and not Fabric REST identities. [S2][S3] Shared runtimes can use multiple trusted customer identities, so routing/runtime protection remains essential.

### Q3: Does F64 organizational reader licensing mean every SaaS embed requires F64?

No. Organizational user-owns-data reading and external app-owns-data are different scenarios. [S4] License eligibility is neither throughput nor RLS authorization. Test model memory, query/refresh concurrency, duty cycle, Direct Lake/DirectQuery and tenant peaks. Qualify author/embedding contracts and hosting costs. SKU tables do not establish customer-count capacity.

### Q4: What differs in Databricks, Snowflake and Looker embedded applications?

Databricks shared permissions can use publisher data rights; service-principal API scope does not override them. Backend external_value filtering and non-PII external_viewer_id auditing differ. External embedding has no Ask Genie; a separate Conversation API design is needed. [S5][S6] Snowflake SQL API supplies query/status/partitioned results, not ready-made dashboard authorization; Streamlit defaults to owner's rights. [S7][S8] Looker signed embedding needs explicit permissions/models/user context, closed-system and Cloud-core Embed edition checks. [S9]

### Q5: Can AWS anonymous embedding use a customer-supplied tag?

Do not trust browser/customer values as authorization. Authenticate the application user, resolve trusted membership/tenant mapping, then generate allowed resources and session tags on the backend. [S11][S12] Anonymous means not registered in Quick, not unauthenticated SaaS. Tag RLS supports the documented anonymous API, not the registered-user path. Review match-all/OR rules, domains and exports; a working URL does not prove isolation.

### Q6: When should a tenant get dedicated capacity, and where is the TCO crossover?

Measure per-tenant peak/sustained load, data, refresh, SQL scans/cache, questions, exports and background tasks. Compare full-path P95 and impact under identical pooled/dedicated loads. Tenant count is not concurrency, and average tenant P95 is not a per-tenant guarantee. Include BI/users/sessions, compute/storage/ingestion, AI/network/backend/identity/support/migration overlap. Synthetic A=1800+50N/B=12000+8N only model pooled-template versus automated dedicated maintenance;242.86 is arithmetic, not a tenant threshold. Cheap estimates do not waive access gates.

## 🧭 Architecture, decision tree and sequence

Authenticated users are mapped to customers/allowed resources by a trusted backend. Native token/query contexts carry reviewed data scope; caches bind tenant/user/permission versions. Compute pools and data authorization are governed independently.

```mermaid
flowchart TD
 A[SaaS customer analytics] --> B{Internal user's own BI identity?}
 B -->|Yes| I[Native user identity/source access]
 B -->|No| E[App auth trusted tenant route external embed]
 E --> M{Similar models and metrics?}
 M -->|Yes| P[Shared model RLS/OLS PoC]
 M -->|No or dedicated recovery/residency| D[Customer workspace/model]
 P --> R{Large-tenant resource interference?}
 D --> R
 R -->|Yes| C[Dedicated pool; access tested separately]
 R -->|No| S[Pooled resources and tenant limits]
 C --> V[Cross-tenant cache export offboarding tests]
 S --> V
 I --> V
 V --> H{Access and load gates pass?}
 H -->|No| X[Block release or redesign]
 H -->|Yes| T[Complete horizon quotes and release]
```

```mermaid
flowchart LR
 U[Authenticated SaaS user] --> B[Trusted membership and resource routing]
 B --> A[Native identity/resource adapter]
 A --> M[Tenant model or row/column policy]
 M --> Q[Dashboard or read-only query]
 Q --> C[Tenant user permission-version cache]
 C --> V[Approved embedded response/export]
 P[Capacity queues tenant budgets] -.-> Q
 I[Identity lifecycle policy versions audit] -.-> A
 I -.-> C
```

```mermaid
sequenceDiagram
 participant U as SaaS user
 participant B as Trusted backend
 participant N as Native BI/query service
 U->>B: Authenticated dashboard request
 B->>B: Resolve membership tenant resources policies
 B->>N: Scoped identity or embed-token request
 N-->>B: Documented native-context response
 B->>B: Bind tenant user policy version export scope
 B-->>U: Embedded response or explicit authorization error
 Note over B,N: Client tenant filters are not authorization
```

![SaaS: tenant routing to five analytics paths](enterprise-data-ai-20261225/saas-embedded-tenant-analytics/architecture.en.svg)

**Authentication, token generation, visible dashboards and spare capacity do not certify tenant data, exports or cache isolation. Test the actual effective customer identity.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Data isolation/identity | Embed/AI boundary | Load/governance acceptance | TCO ownership |
| --- | --- | --- | --- | --- | --- |
| Power BI/Fabric [S1–S4] | Power BI/unified-metric SaaS | RLS/OLS or customer models; principal/profile limits | App owns data differs from organizational identity; Agent separate | Effective users/cross-tenant/refresh/memory/peaks | Capacity/authors/embed/data/backend/support |
| Databricks [S5][S6] | UC and SQL/AI BI estate | Shared publisher vs individual data context | No external Ask Genie; API separately | External values/cache/versions/access/load peaks | SQL/embed/API/AI/backend/support |
| Snowflake [S7][S8] | Snowflake metrics/application engineers | Backend roles/routing/results; owner's rights caution | SQL API not ready-made BI; external app separate | Result partitions/tenant scope/cache/policies | Warehouse/cloud services/AI/app/support |
| BigQuery/Looker [S9][S10] | Google/LookML teams | Signed permissions/model and BigQuery policies | Cloud-core Embed edition; question scope separately | Closed system/browser/tenants/scans or slots | Looker contract/BigQuery/AI/app/support |
| AWS/Quick [S11–S13] | AWS/session-based SaaS embedding | Backend IAM/resource scope/tag RLS | Anonymous Quick still authenticated SaaS | Tags/match-all/OR/domains/exports/cache | Sessions/users/questions/SPICE/data/backend |

Not one interchangeable embedding product. Compare routing, data identity and compute isolation separately. No native isolation, concurrency or TCO leaderboard measured.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N customers; pooled-template support A=1800+50N, automated dedicated support B=12000+8N. Excludes complete native capacity/licensing/cloud bills; B marginal cost is assumed, not measured.

`A = 1800 + volume × 50; B = 12000 + volume × 8`

| SaaS customers N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,800 | 12,160 |
| 200 | 11,800 | 13,600 |
| 1,000 | 51,800 | 20,000 |

Synthetic support-budget crossover: **242.86** SaaS customers. About242.86 is teaching arithmetic, not a row-policy/workspace/directory or dedicated-capacity threshold.

No embed tokens, native RLS, tenant deployment or cloud load tests. The worksheet supports architecture/quotation review, not authorization or isolation assurance.


## 🛠️ Presales and production checklist

- [ ] Define trusted customer/member/resource scope
- [ ] Distinguish internal user owns data/external app owns data
- [ ] Design RLS/OLS/customer models/compute pools separately
- [ ] Qualify principal/profile APIs directory/trust constraints
- [ ] Generate controlled native identities/session tags server-side
- [ ] Review publisher/owner versus caller rights
- [ ] Bind cache keys to tenant/user/policy/data versions
- [ ] Test exports/subscriptions/questions as rigorously as reports
- [ ] Rehearse offboarding/revocation/schema/resource interference
- [ ] Quote native licensing/sessions/data/backend/support under real loads

### Daily capability radar (verified vs unverified)

No verified December 25/26 launch. Current Power BI docs recommend dedicated customer principals for new solutions; profiles remain optional/not deprecated and cannot act as Fabric REST identities. [S2][S3] Current Databricks external embedding excludes Ask Genie. [S5] Review AWS user/session/question promotions and dates instead of calling current docs a same-day release. [S13]

### Sources / 来源

- **[S1] [Security in Power BI embedded analytics](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embedded-row-level-security)** — Official page fetched: RLS/OLS and workspace isolation; app-owns-data embed-token effective identity differs from service-role assignments.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S2] [Multitenancy with dedicated service principals](https://learn.microsoft.com/en-us/power-bi/developer/embedded/multitenancy-service-principals)** — Official page fetched: dedicated customer principals recommended for new designs; managed identity/federation trust constraints; profiles optional/not deprecated and not independent Entra identities.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S3] [Service principal profiles](https://learn.microsoft.com/en-us/power-bi/developer/embedded/embed-multi-tenancy)** — Official page fetched: profiles/customer workspaces/models and resource routing; no Fabric REST API support; shared runtime/principal trust is not cryptographic tenant isolation.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S4] [Power BI Premium capacity and licensing](https://learn.microsoft.com/en-us/fabric/enterprise/powerbi/service-premium-what-is)** — Official page fetched: SKU/semantic model constraints and organizational viewer licensing; app-owns-data embedding is a separate licensing scenario, so F64 is not a universal minimum or performance promise.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S5] [Databricks external dashboard embedding](https://docs.databricks.com/aws/en/dashboards/share/embedding/external-embed)** — Official page fetched: service principal/user-scoped tokens, external_viewer_id audit, external_value dataset filtering; shared publisher rights differ; external embedding does not support Ask Genie.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S6] [Databricks embedding permissions](https://docs.databricks.com/aws/en/dashboards/embedding)** — Official page fetched: shared publisher versus individual data permissions; external embedding token has one-hour validity and applies separate API/data access rules.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S7] [Snowflake SQL API](https://docs.snowflake.com/en/developer-guide/sql-api/intro)** — Official page fetched: query status/cancellation/partitioned result retrieval and API/network policy; a backend SQL API is not an embedded dashboard product or tenant authorization.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S8] [Streamlit owner's rights](https://docs.snowflake.com/en/developer-guide/streamlit/owners-rights)** — Official page fetched: owner-rights default, shared app visibility and separate restricted-caller container option. Not a generic external SaaS embedding guarantee.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S9] [Looker signed embedding](https://cloud.google.com/looker/docs/signed-embedding)** — Official page fetched: application-authenticated users, signed permissions and model scope; Embed edition requirement for Cloud core; closed-system and browser/cookieless setup.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S10] [BigQuery row-level security](https://cloud.google.com/bigquery/docs/row-level-security-intro)** — Official page fetched: row access policies with principal grants and other controls; a shared backend identity does not by itself represent each SaaS tenant.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S11] [AWS Quick anonymous embedding](https://docs.aws.amazon.com/quicksight/latest/user/embedded-analytics-dashboards-for-everyone.html)** — Official page fetched: authenticated application backend generates anonymous embed URLs; Enterprise/session capacity and allowed-domain controls are separate prerequisites.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S12] [AWS Quick tag-based RLS](https://docs.aws.amazon.com/quicksight/latest/user/quicksight-dev-rls-tags.html)** — Official page fetched: supported anonymous API only; trusted backend sets session tags; match-all/OR rules need review. Anonymous in Quick does not mean unauthenticated in the SaaS application.; fetched and reviewed within the 2026-12-25/26 overnight research shift.
- **[S13] [AWS Quick Sight pricing](https://aws.amazon.com/quick/quicksight/pricing/)** — Official page fetched this date: user/session/question/SPICE and infrastructure fees plus promotions; no complete SaaS platform quote inferred.; fetched and reviewed within the 2026-12-25/26 overnight research shift.

> For SaaS application/data/identity/FinOps owners. Public reference design and synthetic budgets only; no native isolation or production approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
