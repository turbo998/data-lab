# SaaS analytics cache FAQ: live data, snapshots and query reuse have different rights and freshness

> [中文](saas-analytics-live-snapshot-cache-selection-faq.md) · [H5](enterprise-data-ai-20261221/saas-analytics-live-snapshot-cache/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/saas-analytics-live-snapshot-cache/cards.en.html)
> Synthetic multi-tenant analytics/cache economics; no real tenant data, cache operations, cloud queries, revocations or artifact creation/sharing. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric/Power BI** specific Import initial-page query caching respects user/model context; it isn't all Direct Lake, DirectQuery or AI-answer caching. [C1][C2]
- **Databricks** Dec 18 live artifacts are Beta. Live queries use viewer access; snapshots follow artifact visibility, and a page can mix both. [C3][C7]
- **Snowflake** result reuse has privilege/data/config/query conditions and isn't guaranteed. [C4]
- **BigQuery/Athena** security/streaming/edition eligibility and age-based reuse change benefits; young results needn't meet business freshness. [C5][C6]
- **Shared gate**: bind tenant, effective identity, rights revision, query/parameters, source watermarks and semantic/model versions. Govern snapshots separately.

## 🎯 Customer and architect Q&A

### Q1: Why isn't SQL or question text a sufficient cache key?

Identical words can mean different tenants, roles, row/column rights, currencies/times, metrics, document scopes and source versions. Bind approved effective context and revalidate/invalidate under the revocation SLO. Final AI answers also depend on prompts, tools and retrieval evidence; native SQL caching doesn't cover that complete application contract. This design doesn't share results across tenants.

### Q2: How separate Fabric cache and identity layers?

This Power BI cache feature covers Premium/Embedded Import initial pages, not every interaction; cached results respect user/model context. Model refresh versus XMLA/enhanced refresh has different cache effects. Direct Lake separately supports SSO/fixed identities and OneLake/SQL paths. Don't assume every deployment queries all sources as the viewer; embedding still needs the proper semantic/RLS contract. [C1][C2]

### Q3: Do new Genie live artifacts make all sharing per-viewer?

Only live datasets query through each viewer's permitted metric-view interface; direct SELECT on every underlying table isn't always required. Snapshot data follows artifact visibility. One artifact can mix both, so inspect dataset types, timestamps, sources and audiences. Queries run on open/refresh events, not continuously on every open page, and can still use underlying query caches. [C3][C7]

### Q4: How correctly describe Snowflake/BigQuery native reuse?

Snowflake SELECT reuse needs necessary table privileges; SHOW requires the generating role. Query/data/config conditions also apply and don't guarantee a hit. BigQuery eligibility depends on exact text, changes, streaming and security: RLS queries aren't cached and column policies/masking may exclude reuse. Enterprise/Plus cross-user reuse still requires query permissions. None authorizes a custom cross-user answer cache. [C4][C5]

### Q5: Does Athena max-age mean current source data?

Reuse is within a workgroup with query/catalog/database/output and table/result-access conditions. Source changes aren't checked before max reuse age, so young cache can miss the business watermark. Lake Formation/row-column filtering paths have exclusions. Govern S3 result objects' writers, readers and retention; native reuse isn't independent authentication of externally stored result content. [C6]

### Q6: How does hit eligibility change crossover economics?

Sealed synthetic A has fixed 1500 and query unit 10 per thousand views. B has fixed 4500 plus lookup unit 1 and missed-query cost; assumed eligible hit share 0.7 gives unit 1+10×(1−0.7)=4. At 500 thousand views/month each costs 6500. If policy/streaming freshness makes eligible hits zero, B becomes unit 11 with no nonnegative crossover. These aren't measured hits, product rates or latency.

### Q7: What should an approved PoC establish?

Match tenant, rights, semantics, watermarks, change rates and concurrency; separate cold/warm/native/application hits and retain query IDs, cacheHit, source timestamps and effective identities. Test revocation, policy/index/model changes, late data, mixed live/snapshot and invalidation failures. BigQuery cache-hit query charges can disappear while quotas and application/model costs remain. Client speed doesn't prove freshness or authorization. [C5]

## 🧭 Architecture, decision tree and sequence

Govern source watermarks, native query reuse and app-answer/snapshot outputs separately; delivery remains subject to effective identities, freshness and audience contracts.

```mermaid
flowchart TD
 A[SaaS analytics/AI questions] --> B[Identity/tenant/watermark/semantics]
 B --> C{Result path?}
 C -->|Native query| N[Eligibility/rights/freshness]
 C -->|Live artifact| L[Per-dataset viewer/metric interface]
 C -->|Snapshot| S[Creation data/audience/retention]
 C -->|App answer cache| K[Effective context/revocation/invalidation]
 N --> G[Matched evidence PoC]
 L --> G
 S --> G
 K --> G
 G --> O[Owner review/not hit-rate guesses]
```

```mermaid
flowchart LR
 T[OLTP/events] --> M[Gold source watermark]
 U[Tenant viewer/app] --> P[Identity/purpose]
 P --> G[Query/freshness gate]
 M --> G
 V[Semantic/prompt/index/model revisions] --> G
 G --> N[Native query/cache]
 G --> C[Scoped app cache]
 N --> L[Live metric result]
 C --> L
 L --> O[Authorized as-of answer]
 L --> S[Explicit snapshot]
 S --> R[Independent audience/retention]
 I[Revocation/invalidation evidence] --> G
```

```mermaid
sequenceDiagram
 participant U as Viewer
 participant G as Context gate
 participant C as Query/cache
 participant S as Sources
 participant O as Output
 U->>G: Identity/purpose/parameters
 G->>G: Rights/semantics/source freshness
 G->>C: Approved scoped request
 C->>S: Query when no eligible reusable result
 S-->>C: Result/source evidence
 C-->>O: Native/app hit plus as-of scope
 O-->>U: Authorized result or explicit failure
 Note over C,O: Snapshots have separate audience contracts
```

![SaaS analytics separates identity, watermarks and three result states](enterprise-data-ai-20261221/saas-analytics-live-snapshot-cache/architecture.en.svg)

**Cache hits, live-page labels and faster responses don't establish equal rights, latest source data or real-time outcomes; snapshots are independent data assets.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Cache/identity boundary | Engineering responsibility | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [C1][C2] | Embedded analytics | Specific Import cache; SSO/fixed identities | Refresh/semantic rights/source mapping | Capacity/query/refresh/validation |
| Databricks [C3][C7] | Genie visual analytics | Live Beta viewer rights vs snapshot sharing | Dataset type/metric interface/refresh/audience | Warehouse/metrics/snapshots/governance |
| Snowflake [C4] | Repeated warehouse analysis | SELECT/SHOW/data/config conditions | Actual hits separate from app answers | Query/warehouse/app cache/invalidation |
| BigQuery [C5] | Repeated identical SQL | Security/streaming/edition exclusions | Query IDs/cacheHit/rights/quotas | Misses/app/model/retention |
| Athena [C6] | Age-tolerant S3 analytics | Workgroup/output/age/FGAC limits | Watermarks/result objects/access/invalidation | Scans/lookups/result storage/governance |

Compare matched tenants, rights and freshness, not unmeasured vendor hit rates or latency.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A per-view query versus B eligible cache: query unit 10, lookup unit 1, assumed eligible hit share 0.7 gives B unit 4; thousand views/month. At zero hits change B to 11: the old crossover disappears. Not rates or measured hits.

`A = 1500 + volume × 10; B = 4500 + volume × 4`

| Thousand views/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 2,500 | 4,900 |
| 500 | 6,500 | 6,500 |
| 2,000 | 21,500 | 12,500 |

Synthetic eligible-cache crossover: **500** thousand views/month. Only the sealed 0.7 eligible-hit assumption; recalculate when policy/freshness forbids reuse. No performance/return promise.

Match tenant, identity, semantics and watermarks; separate cold/warm/native/app hits, policy changes, revocation, late data, snapshots and failed invalidation with query/output evidence.


## 🛠️ Presales and production checklist

- [ ] Separate native query, app answer caches and snapshots
- [ ] Bind tenant/identity/rights/parameters/versions/watermarks
- [ ] Validate exact feature paths, not platform-wide promises
- [ ] Inspect every live/snapshot dataset and audience
- [ ] Enforce revocation/freshness and invalidation contracts
- [ ] Include streaming/security exclusions in budgets
- [ ] Govern result-object readers/writers/retention/exports
- [ ] Use actual query/hit/watermark/cost evidence

### Daily capability radar (verified vs unverified)

Recent breakthrough: Dec 18 Genie live artifacts Beta run local metric-view queries with viewer access on open. Snapshot rights/freshness still differ. Native security/source-change exclusions determine feasible cache benefits. No same-day launch, enablement or cloud cache benchmark claimed. [C3][C5][C6][C7]

### Sources / 来源

- **[C1] [Power BI query caching](https://learn.microsoft.com/en-us/power-bi/connect-data/power-bi-query-caching)** — Specific Premium/Embedded Import feature: initial landing page, user/model context, refresh-path differences; not a claim about all Fabric caches.; accessed 2026-12-22.
- **[C2] [Direct Lake security integration](https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-security-integration)** — SSO versus fixed identity, OneLake versus SQL endpoint and semantic-layer permissions are distinct.; accessed 2026-12-22.
- **[C3] [Genie One snapshot and live artifacts](https://learn.microsoft.com/en-us/azure/databricks/genie-one/artifacts)** — Beta/admin opt-in. One artifact can mix live/snapshot datasets; viewer access for live queries differs from snapshot sharing.; accessed 2026-12-22.
- **[C4] [Snowflake persisted query results](https://docs.snowflake.com/en/user-guide/querying-persisted-results)** — SELECT privileges versus SHOW role matching, unchanged data/config/query requirements, non-guaranteed reuse; not a universal app-response cache.; accessed 2026-12-22.
- **[C5] [BigQuery cached query results](https://docs.cloud.google.com/bigquery/docs/cached-results)** — Exact text, data/security exclusions, edition-scoped cross-user reuse and cacheHit billing/quota boundaries.; accessed 2026-12-22.
- **[C6] [Athena query result reuse](https://docs.aws.amazon.com/athena/latest/ug/reusing-query-results.html)** — Workgroup/table/output-access matching, age-based freshness, source changes not checked before max age and unsupported fine-grained-policy paths.; accessed 2026-12-22.
- **[C7] [Databricks December releases](https://learn.microsoft.com/en-us/azure/databricks/release-notes/product/2026/december)** — Dec18 live Genie One artifacts Beta; live per-viewer data doesn't convert embedded snapshot data into live datasets.; accessed 2026-12-22.

> Enterprise read-only SaaS cache architecture with synthetic hits/budgets; no artifact sharing, cache access, cloud queries or revocation tests. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
