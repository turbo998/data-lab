# Connected-vehicle operations FAQ: last-known state, history and physical vehicle state are different

> [中文](connected-vehicle-operations-selection-faq.md) · [H5](enterprise-data-ai-20261220/connected-vehicle-operations/workbench.en.html) · [7-Card](enterprise-data-ai-20261220/connected-vehicle-operations/cards.en.html)
> Synthetic fleet architecture/budget; no real VIN/location/driving data, vehicle control or safety certification. Verified: 2026-12-21. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Microsoft**: IoT Hub identity/ingestion + Fabric Eventhouse/gold fits BI teams; twins hold last-known desired/reported metadata, not execution proof.[V1][V2]
- **Databricks** fits historical quality/backfill/ML, with distinct streaming/materialized refresh semantics and independent completeness checks.[V3][V4]
- **Snowflake / BigQuery** fit existing SQL data homes; streaming acknowledgements and partitions do not establish query freshness.[V5][V6]
- **AWS** new customers should evaluate modular Connected Mobility/IoT Core paths; FleetWise is closed to new customers and collected data is informational, not vehicle operation.[V8][V9]
- **Common rule**: connected, reporting and service-active cohorts differ. Stale/missing state remains unknown; viewer/purpose controls are separate from device identity and vehicle control.

## 🎯 Customer and architect Q&A

### Q1: What mainstream business questions matter?

Fleet reporting coverage, service issues, maintenance backlog and adoption do not require precise tracks/driving behavior by default. Define registered/activated/entitled cohorts, valid events and observation windows. Do not use only reporting vehicles as the online denominator. PoCs use synthetic assets, not real-driver profiling.

### Q2: Are device twins real-time history?

No. Azure tags/desired/reported/identity have distinct roles and standard-tier requirements. Reported values are last-known; event sequences use telemetry. Desired updates do not prove execution, and reported state may be stale. Keep source timestamps/versions/results.[V1]

### Q3: How combine last-state and history?

Authenticate devices separately from viewers. Bronze retains raw events; silver validates schema/units/IDs/event and receive times/lateness. Gold publishes last-known state and historical KPIs. Point-state services and lakehouse trends share asset definitions, not an assumption that cache equals reality.

### Q4: Streaming versus materialized views?

Streaming provisional metrics need watermark/deduplication/update policy. Materialized refresh recomputes defined query results, not millisecond state or source truth. Late/dimension revisions need authoritative backfill/versioning. SQL success must not classify unreported assets as healthy.[V3][V4]

### Q5: Does Snowpipe ack mean dashboard visibility?

No. Elastic ack means durably buffered append; table/query processing follows. Elastic and Named ordering/delivery contracts differ, with Named semantics within a channel/offset contract. Source duplicates/cross-channel order/gold refresh/BI caches still need end-to-end tests.[V5]

### Q6: Can vehicles directly use Pub/Sub?

Pub/Sub is service-to-service, not an IoT client broker. Use an authenticated gateway to forward allowed telemetry into Pub/Sub/Dataflow/BigQuery. A bus does not provide device certificates, viewer authorization or state semantics.[V7]

### Q7: Is FleetWise available to all new buyers?

No new customers; existing customers may continue. New buyers evaluate current modular guidance and actual operations cost. Documentation generation is not a launch date. FleetWise data is informational and not for operating vehicle functions; this study designs no controls.[V8][V9]

### Q8: How review privacy/access/cost?

Device identities and fleet-viewer entitlements differ. Minimize real location/driving/individual data and review purpose/region/retention/recipients first. Costs depend on frequency/payload/retention/replay/state reads/queries/support, not just assets. Lookback/expiry is not legal deletion authority.

## 🧭 Architecture, decision tree and sequence

Authenticated vehicle gateways are separate from fleet viewers. Bronze/silver/gold retain event/receive time and asset versions; last-state and history consume independently without vehicle-control loops.

```mermaid
flowchart TD
 A[Fleet operations] --> B{Point state or historical cohort?}
 B -->|Point state| S[State store + time/version]
 B -->|Trends/cohorts| H[Gold definitions/history]
 H --> P{Data/team home?}
 P -->|Microsoft| F[IoT Hub + Fabric RTI]
 P -->|Spark/ML| D[Streaming/MV]
 P -->|SQL warehouse| Q[Snowflake / BigQuery]
 P -->|New AWS buyer| W[Modular Connected Mobility]
 W --> X[No assumed FleetWise onboarding]
 A --> R[Define purpose access cohorts unknown]
```

```mermaid
flowchart LR
 V[Synthetic events] --> I[Authenticated gateway/IoT]
 I --> B[Bronze source/event time]
 B --> S[Silver dedup/lateness]
 S --> L[Last-known state store]
 S --> G[Gold historical/cohort KPIs]
 L --> A[Operations app]
 G --> A
 T[Asset identity/cohorts] --> S
 P[Viewer identity purpose region retention] --> A
 A --> H[Business maintenance review]
 X[Independent vehicle safety/control] -.Not written by analytics.-> H
```

```mermaid
sequenceDiagram
 participant V as Synthetic event
 participant I as Gateway
 participant G as State/gold
 participant U as Viewer
 V->>I: Authenticated ID/time/version
 I-->>V: Ingestion ack, not visibility proof
 I->>G: Allowed event/receive time
 G->>G: Dedup/lateness/cohort/watermark
 U->>G: Authorized fleet/region query
 G-->>U: Last-known/trend and time/unknown
 Note over G,U: Desired/stale reported is not completion; no vehicle control
```

![Fleet operations separates ingestion, last-known state and history](enterprise-data-ai-20261220/connected-vehicle-operations/architecture.en.svg)

**Last-known data is not physical current state; missing/stale remains unknown and analytics never operates vehicles.**

## 📊 Platform and architecture decision matrix

| Platform/architecture | Buyer/data path | Freshness/quality/access acceptance | Build/operate cost | TCO/lifecycle |
| --- | --- | --- | --- | --- |
| Microsoft [V1][V2] | IoT Hub + Eventhouse/gold + state service | Twin tier/desired/reported/source time; no measurements | Ingestion/BI reuse; state/privacy/dedup remain | Messages/capacity/state/queries/retention/support |
| Databricks [V3][V4] | Streaming/MV/gold + app | Events/dimensions/replay/refresh and completeness separate | Engineering/ML reuse; state/refresh on-call | Continuous/replay/SQL/app/state total |
| Snowflake [V5] | Streaming -> gold/state | Buffered ack vs visibility; channel/source dedup | Managed ingest/SQL, owned last-state/isolation | Uncompressed ingest/storage/query/state/support |
| GCP [V6][V7] | Gateway -> Pub/Sub/Dataflow/BQ | Bus not device broker; timestamps/filters/viewer policy | Analytics reuse; gateway/state on-call | Messages/pipelines/scans/state/network/retention |
| AWS [V8][V9] | IoT Core/MSK/Flink/S3 modular path | No new FleetWise; informational use/region/time | Composable multicomponent ingestion/state/distribution | Messages/state/stream/storage/network/support, not one SKU |

Connectivity, reporting, business service and query freshness differ. Ingestion/refresh success is not cohort completeness, physical truth or safety assurance.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A/B connected assets/month, not vendor vehicle prices. Add telemetry frequency/payload/retention/replay/state/queries/support.

`A = 1500 + volume × 1; B = 4500 + volume × 0.5`

| Connected assets/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 1,000 | 2,500 | 5,000 |
| 6,000 | 7,500 | 7,500 |
| 24,000 | 25,500 | 16,500 |

Synthetic operations crossover: **6,000** connected assets/month. Budget only; no last-state freshness, throughput or safety proof.

PoC targets, not measurements: missing cohorts/stale/duplicates/late events/desired-reported mismatch/ack visibility/viewer regions/recovery. Measure coverage/unknown ratio/full P95 and operations cost.


## 🛠️ Presales and production checklist

- [ ] Define registered/activated/reporting/service cohorts
- [ ] Separate device and viewer identities
- [ ] Retain event/receive/schema/asset versions
- [ ] Separate twin/last-known/history/physical state
- [ ] Test dedup/replay/channel/ack/query contracts
- [ ] Recheck lifecycle; no new FleetWise assumption
- [ ] Review real VIN/location/driving purpose/retention
- [ ] No analytics vehicle controls; include all ingestion/state/analytics cost

### Daily capability radar (verified vs unverified)

Verified availability/contracts: FleetWise closed to new customers; modular guidance generated Dec 19 is not a release date. Nov 24 twin docs distinguish last-known from telemetry; Snowpipe distinguishes channel/ack/query semantics.[V1][V5][V8][V9] Do not repeat old service lists or vendor throughput/latency as reproduced results.

### Sources / 来源

- **[V1] [Azure IoT Hub device twins](https://learn.microsoft.com/en-us/azure/iot-hub/iot-hub-devguide-device-twins)** — Nov 24 docs; twin tags/desired/reported state differ; standard tier; reported properties are last-known state, telemetry messages provide sequences.; accessed 2026-12-21.
- **[V2] [Fabric Real-Time Intelligence](https://learn.microsoft.com/en-us/fabric/real-time-intelligence/overview)** — Eventstream/Eventhouse ingestion and analytics; not certification of full fleet completeness or vehicle actuation.; accessed 2026-12-21.
- **[V3] [Databricks materialized views](https://docs.databricks.com/aws/en/ldp/concepts/materialized-views)** — Recompute/refresh semantics, incremental versus full updates; correct defined query at update does not establish source/business truth.; accessed 2026-12-21.
- **[V4] [Databricks streaming tables](https://docs.databricks.com/aws/en/ldp/concepts/streaming-tables)** — Watermarks, append/AUTO CDC and historical/dimension update limitations; source-event deduplication separate.; accessed 2026-12-21.
- **[V5] [Snowpipe Streaming](https://docs.snowflake.com/en/user-guide/snowpipe-streaming/data-load-snowpipe-streaming-overview)** — Elastic channels durably buffered ack, at-least-once/unordered; named channels ordering/exactly-once within channel/offset contract. Query visibility follows ack.; accessed 2026-12-21.
- **[V6] [BigQuery partitioned tables](https://docs.cloud.google.com/bigquery/docs/partitioned-tables)** — Partition filtering/pruning reduces scanned bytes; expiry is a retention control, not legal deletion authorization.; accessed 2026-12-21.
- **[V7] [Google Pub/Sub overview](https://docs.cloud.google.com/pubsub/docs/overview)** — Async service-to-service bus, not a device/IoT-client broker; gateway/identity path required for vehicle data.; accessed 2026-12-21.
- **[V8] [AWS IoT FleetWise availability and intended use](https://docs.aws.amazon.com/iot-fleetwise/latest/developerguide/what-is-iotfleetwise.html)** — No new customers; existing customers may continue. Collected data informational, not for controlling/operating vehicle functions.; accessed 2026-12-21.
- **[V9] [Connected Mobility on AWS guidance](https://docs.aws.amazon.com/solutions/connected-mobility-on-aws/)** — Documentation generated 2026-12-19; modular IoT Core/MSK/Flink/DynamoDB/S3/distribution/data products. Not a same-day product release or measured SLA.; accessed 2026-12-21.

> Automotive/fleet business architecture only; no real events/vehicle operations/privacy/safety/cloud certification. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
