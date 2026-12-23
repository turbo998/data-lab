# Retail business-day FAQ: one UTC event can belong to different business dates; ingestion date is not a close policy

> [中文](retail-business-calendar-close-selection-faq.md) · [H5](enterprise-data-ai-20261223/retail-business-calendar-close/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/retail-business-calendar-close/cards.en.html)
> Public official sources, hand-authored UTC intervals and synthetic governance budgets. No cloud SQL, timezone database or model execution; no financial close, native DST, completeness or approval claim. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Choose the business contract before the function**: event instant, store civil date, business-day label, ingestion time and approved close revision are different fields. DATE(timestamp) is not a universal business-day definition.
- **Choose A, explicit application logic**, for few stores, one consumer and stable policy. Pin input types, source zone and session settings rather than relying on defaults. [T1–T5]
- **Choose B, a shared versioned calendar table**, for regional stores, multiple BI/agent consumers and replay. Match store/version and half-open UTC intervals; unknowns stay held rather than falling back to UTC dates.
- **Synthetic counterexample**: the same 2026-12-22T19:30Z event maps to Dec 22 under cutoff-04-v1 and Dec 23 under cutoff-03-v2. The instant did not change, and no approved close was reopened.
- **Timezone rules are not operating policy**: DST, holidays, closures and overnight trading require a reviewed calendar. The local demo reads explicit UTC intervals; it does not calculate IANA rules or authorize a daily close.

## 🎯 Customer and architect Q&A

### Q1: Why can teams place the same overnight order on different dates?

One team may use UTC date, another store-local midnight, another the trading cutoff, while a CDC pipeline partitions by ingestion date. In an explicitly UTC+08 teaching example, UTC19:30 is next-day local 03:30; a 04:00 cutoff and a 03:00 cutoff produce different business labels. Each field can serve a purpose, but business reports must reference the same approved policy. An ingestion partition can optimize scans without silently redefining sales business date.

### Q2: Is there a timezone conversion expression portable across all five platforms?

No. Fabric Warehouse persisted date/time types differ from expression support; datetimeoffset conversion support is not support for a persisted Warehouse column and is not every Fabric engine's contract. [T1] Databricks convert_timezone operates on TIMESTAMP_NTZ, converting other inputs to NTZ first and using session zone when source is omitted. [T2] Snowflake overloads and NTZ/LTZ/TZ semantics differ. [T3] BigQuery TIMESTAMP is an absolute instant whose civil representation needs a zone. [T4] Redshift defaults an omitted source to UTC, but fixed-offset abbreviations differ from seasonal IANA names. [T5] Validate the actual path's types, zone, precision and boundaries rather than copying universal SQL.

### Q3: How can a calendar align BI, Text-to-SQL and policy RAG?

The control plane maintains store ID, calendar version, business-date label, start_utc, end_utc, policy approval/effectivity and the timezone-rule version used to generate boundaries. The data plane retains immutable UTC events and assigns start<=event<end. Gold snapshots bind calendar version, source watermark and reviewed close scope. Semantic models and data agents query that business date rather than letting a model interpret yesterday. RAG can explain policy; approved calendar/query logic assigns the numbers. This module writes neither transaction systems nor financial ledgers.

### Q4: Why not cut every UTC window into 24 hours across DST?

Civil days and trading periods are not always 24 hours. Repeated or nonexistent local times need explicit timezone and disambiguation rules. Generate a reviewed calendar using the selected engine/library's actual rules, then preserve its UTC boundaries and version. This study's hand-authored23/25-hour windows test interval arithmetic and half-open matching only. They are not native timezone conversions, verification of a jurisdiction's DST rules or cross-cloud interoperability measurements.

### Q5: Should late events or a changed cutoff automatically recompute yesterday's approved close?

Do not silently overwrite an approved snapshot. Preserve occurrence and ingestion times, apply a separately agreed late/correction policy and produce a revision candidate with affected stores/dates, source scope and approval state. A new cutoff does not authorize reopening. Keep old and new calendar versions so historical answers remain explainable. Overlaps, gaps, unknown stores and unknown versions remain explicit conflicts/unmapped states; never choose the first row or current UTC date as a success-shaped fallback.

### Q6: What cost and acceptance boundary keeps the design proportionate?

A small consumer set may retain explicit native logic with a common test contract. Repeated fixes across consumers can justify a shared calendar table, version publishing and replay. Count policy maintenance, calendar generation, replay, BI/agent regression, monitoring and operations. Synthetic A=200+5N and B=1800+1N intersect at 400 stores, not a cloud quota or performance threshold. PoC midnight/cutoff sides, precision, abbreviations, DST folds/gaps, late events and policy versions. Source completeness, authorization, real end-to-end P95 and close approval are separate gates.

## 🧭 Architecture, decision tree and sequence

Separate transaction UTC from ingestion metadata. Publish versioned store business-day intervals through the control plane; assign half-open intervals in the data plane. Independent review precedes the close-scope snapshot consumed by BI and agents.

```mermaid
flowchart TD
 A[Regional retail business-day analytics] --> B{Few stores; one consumer; stable cutoff?}
 B -->|Yes| C[Explicit native types/zones plus shared tests]
 B -->|No| D[Shared versioned store calendar]
 C --> E[Pin event UTC and calendar version]
 D --> E
 E --> F{Unique interval; source and approval scope known?}
 F -->|No| G[Unmapped/conflict/revision candidate; no date fallback]
 F -->|Yes| H[Independent close-scope review]
 H --> I[Gold snapshot for BI and agents]
```

```mermaid
flowchart LR
 O[OLTP event UTC] --> B[Bronze immutable events and ingestion metadata]
 C[Control plane: store policy and timezone-rule version] --> V[Versioned business-day UTC intervals]
 B --> S[Silver interval assignment]
 V --> S
 S --> X[Unmapped/conflict/late-event queue]
 S --> R[Independent close-scope review]
 X --> R
 R --> G[Gold approved snapshot plus source watermark]
 G --> P[Power BI / Genie / Cortex / BigQuery / AWS application]
 D[Policy documents] --> A[Hybrid assistant explanation]
 G --> A
```

```mermaid
sequenceDiagram
 participant O as Source events
 participant C as Calendar publisher
 participant L as Lakehouse pipeline
 participant R as Scope reviewer
 participant A as BI or data agent
 C->>L: Store calendar version and approved UTC intervals
 O->>L: Event UTC plus separate ingestion metadata
 L->>L: Match store/version and half-open interval
 L-->>R: Candidate scope, unmapped/conflict and late-event evidence
 R->>L: Separate approved scope revision or explicit hold
 A->>L: Query approved business-date snapshot
 L-->>A: Value with calendar version and source watermark
 Note over C,A: Offline interval assignment is not production close approval
```

![UTC instant, store business day and approved scope are separate](enterprise-data-ai-20261223/retail-business-calendar-close/architecture.en.svg)

**Timezone conversion, interval matching or refresh success establishes neither source completeness nor close approval. The local function performs no timezone conversion or production change.**

## 📊 Platform and architecture decision matrix

| Platform/path | Customer fit | Type/timezone boundary | Operations/migration | Latency/concurrency/TCO to validate |
| --- | --- | --- | --- | --- |
| Microsoft Fabric [T1] | OneLake/Warehouse/Power BI reporting | Persisted types differ from AT TIME ZONE expressions | Pin actual engine, precision, calendar and semantic revision | Scan/capacity/replay/policy operations; P95 unmeasured |
| Databricks SQL [T2][T7] | Delta batch/stream and multiple consumers | Respect NTZ and session-zone defaults | Retain types/session/SQL channel; retest boundaries | SQL/jobs/replay/policies; concurrency needs PoC |
| Snowflake [T3][T6] | Central warehouse and Cortex applications | Separate NTZ/LTZ/TZ and overload semantics | Record actual TZDB version, not a documentation example | Warehouse/refresh/publish/replay; no invented ranking |
| Google BigQuery [T4] | BigQuery analytics and agent consumers | Absolute TIMESTAMP; explicit zone for civil date | Separate partition date and business date; replay contract | Scans/slots/partitions/calendar maintenance |
| AWS Redshift + lakehouse [T5] | S3 and Redshift analytical composition | UTC source default; abbreviations differ from IANA names | Verify each selected Redshift/Athena engine path | Compute/network/replay/calendar; not universal AWS SQL |

Shared contracts versus distributed logic depends on consumers and policy changes, not which cloud understands time. Open calendar tables help migration; native types, session settings, timezone rules and approval history still require explicit acceptance.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: N store policies. A is distributed explicit-logic governance at 200+5N; B is shared calendar publishing/replay governance at 1800+1N. Not service prices or full lakehouse/BI TCO, and no assumed improvement in business error rate.

`A = 200 + volume × 5; B = 1800 + volume × 1`

| Store policies | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 300 | 1,820 |
| 400 | 2,200 | 2,200 |
| 2,000 | 10,200 | 3,800 |

Synthetic governance-budget crossover: **400** store policies. 400 belongs only to these assumptions, not a quota, performance knee or centralization mandate. Add migration, parallel validation, holiday exceptions and review costs for the actual customer.

business-calendar.cjs checks canonical millisecond UTC instants, store/version, interval geometry and half-open matching. It neither generates timezone rules nor aggregates sales or verifies completeness/reviewer identity. Hand-authored23/25-hour windows are not cloud DST tests. Every output has daily_close_authorized=false.


## 🛠️ Presales and production checklist

- [ ] Separate event UTC, ingestion time, civil time, business day and approval revision
- [ ] Pin native types, precision, source zone and session settings
- [ ] Capture the actual engine/library timezone-rule version
- [ ] Publish store/version-bound half-open UTC intervals
- [ ] Hold overlaps/gaps/unknowns without UTC-date fallback
- [ ] Use a separate late/correction/closure revision policy
- [ ] Make BI and agents query the same approved snapshot
- [ ] PoC midnight/cutoff/DST/precision/version in native engines
- [ ] Accept source watermark, rights, real P95 and close approval separately

### Daily capability radar (verified vs unverified)

Actionable capability verified this shift: Snowflake SYSTEM$GET_TZDB_VERSION reports the session's actual IANA release instead of requiring a hardcoded documentation example. [T6] Databricks Dec 16 release notes list 2026.49 Current and 2026.51 Preview with staged rollout; record actual channel and regress existing queries. [T7] No Dec 23 same-day timezone launch was independently confirmed; update dates and rollout announcements are not deployment receipts.

### Sources / 来源

- **[T1] [Fabric Warehouse data types](https://learn.microsoft.com/en-us/fabric/data-warehouse/data-types)** — Official page fetched; updated Dec1,2026. Persisted date/time/datetime2 differ from expression capabilities; datetimeoffset is not a persisted Warehouse table type. Do not generalize to every Fabric engine.; accessed 2026-12-24.
- **[T2] [Databricks convert_timezone](https://docs.databricks.com/aws/en/sql/language-manual/functions/convert_timezone)** — Official page fetched. Converts TIMESTAMP_NTZ; other input types are converted to NTZ first. Omitted source zone uses the current session zone.; accessed 2026-12-24.
- **[T3] [Snowflake CONVERT_TIMEZONE](https://docs.snowflake.com/en/sql-reference/functions/convert_timezone)** — Official page fetched. Two/three-argument overloads and timestamp variants differ. Most ambiguous abbreviations are unsupported; current active IANA release can be queried.; accessed 2026-12-24.
- **[T4] [BigQuery timestamp functions](https://docs.cloud.google.com/bigquery/docs/reference/standard-sql/timestamp_functions)** — Official search excerpts verified. TIMESTAMP is an absolute instant; civil-time conversions need a zone, normally defaulting to UTC when omitted. Direct Google document fetching was unavailable this shift.; accessed 2026-12-24.
- **[T5] [Amazon Redshift CONVERT_TIMEZONE](https://docs.aws.amazon.com/redshift/latest/dg/CONVERT_TIMEZONE.html)** — Official page fetched. Omitted source defaults to UTC. IANA names follow seasonal rules, while timezone abbreviations use fixed offsets; this is a Redshift path, not every AWS lakehouse engine.; accessed 2026-12-24.
- **[T6] [Snowflake SYSTEM$GET_TZDB_VERSION](https://docs.snowflake.com/en/sql-reference/functions/system_get_tzdb_version)** — Official page fetched. Reports the session's active IANA TZDB release. A documentation example is not evidence of the reader's deployed version.; accessed 2026-12-24.
- **[T7] [Databricks SQL release notes 2026](https://docs.databricks.com/aws/en/sql/release-notes/2026)** — Official page fetched; updated Dec22. Dec16 announces2026.49 Current rollout and2026.51 Preview, not universal deployment or a same-day timezone feature.; accessed 2026-12-24.

> Retail business-day/cross-cloud time-contract reference design, not financial close, native DST certification or production approval. Public sources; AI-assisted synthesis requiring store-operations/data-owner review. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
