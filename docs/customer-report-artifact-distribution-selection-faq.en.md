# Customer report distribution FAQ: dashboard rights do not automatically follow PDFs; govern exports, files and delivery separately

> [中文](customer-report-artifact-distribution-selection-faq.md) · [H5](enterprise-data-ai-20261221/customer-report-artifact-distribution/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/customer-report-artifact-distribution/cards.en.html)
> Synthetic report-delivery design/budgets; no actual exports, signed links, subscriptions/messages or storage-permission changes. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric/Power BI** reuses governed exports with separate RLS identity/format/label/service-principal gates; never strip protection to make export succeed.[A1]
- **Databricks** shared-permission filters aren't security; individual-permission subscriptions are self-only, not an old shared bulk-mail workflow.[A2]
- **Snowflake** separates SQL/staged files; URL creation doesn't prove existence and expiry varies by storage path.[A3]
- **BigQuery/AWS** require complete artifact manifests and object-storage rights, not export status or API permissions alone.[A4][A5]
- **Shared gate**: trusted tenant/recipient scope, authorization at request and delivery, versions, isolated caches, complete files and audited receipts/copy retention.

## 🎯 Customer and architect Q&A

### Q1: Why can secure portals still deliver wrong files?

Queries use one identity/time; queued exports may run later as services, then files enter caches/storage/groups. Treat request/render/access/delivery as separate states. Use server-trusted tenant-recipient-contract mappings, not browser customer IDs/filters/addresses as data authorization.

### Q2: What is the end-to-end export queue?

Authorize and pin tenant/recipient/report/semantic/data/as-of. Scoped workers wait for terminal export results, validate complete pages/rows/formats/metadata and create an artifact manifest. Recheck current entitlement/destination before grants/sends. Isolate caches by tenant/rights/report/data versions; preserve job/artifact identities and uncertain delivery rather than blind duplicates.

### Q3: Can one Power BI parameter set handle rights/labels?

No. This topic covers report PDF/PPTX/PNG exportToFile, not paginated-report APIs. RLS exports have model/workspace prerequisites and identity scope; filters/bookmarks aren't RLS. Current docs prohibit service-principal PDF/PPTX export of labeled reports; PNG doesn't support labels. Unsupported protected routes must block or use an authorized supported path, never strip labels/downgrade protection. File retrieval isn't delivery confirmation.[A1]

### Q4: Do per-customer Databricks schedule filters isolate data?

No. Shared-permission queries use publisher data rights; filters shape snapshots, not data access. Individual permissions with underlying row/column controls support only self-subscription, not an editor subscribing others. PDF/tabular/channel snapshots need the same scope review, and groups/destinations aren't individual customer identities.[A2]

### Q5: Why validate Snowflake files and current authorization before URLs?

The function can create URLs for nonexistent paths. Verify completed scope/content/metadata first. Default/max TTL vary across stages; OneLake/AWS-role limits aren't the generic maximum. A file URL isn't a fresh application entitlement decision and expiry doesn't recall saved/forwarded copies. Never log signed URLs/credentials publicly.[A3]

### Q6: Where do BigQuery/Athena files diverge from query success?

BQ shard counts/sizes vary with no native_SUCCESS/manifest; failed jobs can leave finalized shards. Nonempty folders aren't complete artifacts. Concurrently loaded data isn't included automatically; types/order/formats matter. Athena GetQueryResults reads previous execution results, with independent S3 permissions and pagination. Approve destination access/retention/protection separately from SQL rights.[A4][A5]

### Q7: How compare PoCs and TCO?

Use synthetic tenants/reports to test cross-scope caches, queue-time revocation, wrong recipients, partial pages/shards, expiry/protection failures and unknown receipts, without actual sends. Match formats/pages/rows/sizes/concurrency/retention/review. Shared exports versus dedicated artifact/delivery coordination cross300-thousand reports/month under synthetic assumptions, not cloud rates or delivery success.

## 🧭 Architecture, decision tree and sequence

Trusted requests produce scoped private artifacts. Terminal completeness and current authorization precede delivery; query rights, object access, receipts and copies are separate.

```mermaid
flowchart TD
 A[Customer report distribution] --> B[Trusted tenant/recipient/report/scope]
 B --> C{BI/data estate?}
 C -->|Fabric-PowerBI| F[Export RLS/format/label/API gates]
 C -->|Databricks| D[Shared vs individual subscriptions]
 C -->|Snowflake| S[Staged files/URL contracts]
 C -->|BigQuery| G[Terminal export/all shards/object IAM]
 C -->|AWS| W[Athena API/S3 rights]
 F --> V[Complete artifacts/current rights/recipients]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Authorized delivery/actual receipts]
```

```mermaid
flowchart LR
 U[Authorized request] --> P[Server tenant-recipient scope]
 P --> Q[Export queue/job identity]
 Q --> W[Scoped query/render worker]
 W --> A[Private versioned artifact]
 W --> E[Explicit partial/error/unsupported]
 A --> M[Manifest/pages/shards/hash]
 M --> G[Current entitlement/delivery gate]
 P --> G
 G --> D[Approved destination/access]
 D --> R[Receipt/uncertain/expiry audit]
 R --> L[Retention/revocation/copy duties]
```

```mermaid
sequenceDiagram
 participant U as Portal
 participant Q as Queue
 participant W as Export worker
 participant G as Delivery gate
 participant D as Destination
 U->>Q: Authorized tenant/recipient/report/as-of
 Q->>W: Scoped versioned export job
 W-->>G: Complete manifest or explicit failure
 G->>G: Recheck entitlement/target/scope
 G->>D: Authorized file access or delivery
 D-->>G: Actual receipt or unknown outcome
 Note over U,D: Filters/URL generation aren't recipient rights
```

![Customer reports separate query identities, files, access grants and delivery](enterprise-data-ai-20261221/customer-report-artifact-distribution/architecture.en.svg)

**Filters, successful exports and signed URLs aren't current recipient authorization; revoking queries doesn't recall downloaded files.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Query/file boundary | Engineering responsibility | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric/Power BI [A1] | Existing customer BI | RLS/label/format/SP/API prerequisites | Terminal job/identity/protection/delivery | Capacity/export/storage/review |
| Databricks [A2] | AI/BI snapshots | Shared filters aren't isolation; individual self-only | Modes/attachments/recipients/scopes | Warehouse/render/cache/notifications |
| Snowflake [A3] | Warehouse staged artifacts | URLs don't prove existence/entitlement | Artifact/stage/TTL/authorized access | Warehouse/storage/egress/workers |
| BigQuery [A4] | GCP batch reports | Partial finalized shards/no native marker | Jobs/shards/formats/object IAM | Query/export/storage/app rendering |
| AWS [A5] | Athena/S3 reporting | API and S3 rights differ | Pagination/locations/IAM/delivery audit | Scans/S3/render/authorization |

Compare governed generation/distribution combinations, not assumptions of identical native PDF/email functionality.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared exports versus B dedicated multitenant artifacts/delivery; thousand reports/month, fixed formats/pages/rows/sizes/retention/review, not rates.

`A = 2000 + volume × 16; B = 5600 + volume × 4`

| Thousand report artifacts/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 50 | 2,800 | 5,800 |
| 300 | 6,800 | 6,800 |
| 1,200 | 21,200 | 10,400 |

Synthetic delivery-path crossover: **300** thousand report artifacts/month. Render/query/storage/access/egress/review/receipts included, not export latency or delivery rates.

PoC targets, not sends: tenant caches/queue revocation/recipients/partials/shards/labels/formats/expiry/retries/uncertain receipts/copy duties.


## 🛠️ Presales and production checklist

- [ ] Trust server tenant/recipient/contracts/report scopes
- [ ] Record rights/data versions at request/render/delivery
- [ ] Isolate caches/artifacts by tenant/authorization scope
- [ ] Wait for terminal jobs and all pages/rows/shards
- [ ] Block unsupported protection; no unprotected substitutes
- [ ] Review object/stage/URL access and secret logging
- [ ] Recheck entitlements/approved destinations before delivery
- [ ] Keep actual/unknown receipts; expiry isn't file recall

### Daily capability radar (verified vs unverified)

Verified current boundaries: Dec6 Databricks docs distinguish shared filters and individual self-subscriptions; Nov20 Power BI docs retain label/SP restrictions; Snowflake separates OneLake-stage expiry; BQ documents no native completion markers and partial finalized shards. No Dec22 launch or actual delivery claims.[A1][A2][A3][A4]

### Sources / 来源

- **[A1] [Power BI report export API](https://learn.microsoft.com/en-us/power-bi/developer/embedded/export-to)** — Async export/poll/get, capacity and RLS prerequisites; sensitivity-label/format/service-principal limitations. Not interchangeable with paginated-report APIs.; accessed 2026-12-22.
- **[A2] [Databricks dashboard schedules/subscriptions](https://docs.databricks.com/aws/en/dashboards/share/schedule-subscribe)** — Dec6 docs: shared-permission filters aren't access control; individual-permission schedules only self-subscription. PDF plus optional tabular attachments are durable outputs.; accessed 2026-12-22.
- **[A3] [Snowflake file pre-signed URLs](https://docs.snowflake.com/en/sql-reference/functions/get_presigned_url)** — Stage access and storage-specific expiry; OneLake/AWS-role limits differ from generic maximum. URL generation does not verify file existence.; accessed 2026-12-22.
- **[A4] [BigQuery exports to Cloud Storage](https://docs.cloud.google.com/bigquery/docs/exporting-data)** — Query/export/storage roles, variable shards, no native completion marker/manifest; failed jobs may leave finalized shards. Export precision/order/formats require deliberate validation.; accessed 2026-12-22.
- **[A5] [Athena GetQueryResults](https://docs.aws.amazon.com/athena/latest/APIReference/API_GetQueryResults.html)** — Customer-S3 result access depends on both API and object permissions; API denial alone doesn't revoke S3 access. Get results doesn't execute a query; pagination separate.; accessed 2026-12-22.

> Enterprise artifact-delivery design with synthetic budgets/workflows; no actual reports, signed links, recipients, messages or external writes. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
