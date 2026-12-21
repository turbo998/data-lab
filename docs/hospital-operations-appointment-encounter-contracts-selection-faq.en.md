# Hospital operations FAQ: appointments are not encounters, and FHIR resource counts are not service volumes

> [中文](hospital-operations-appointment-encounter-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261221/hospital-operations-appointment-encounter-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261221/hospital-operations-appointment-encounter-contracts/cards.en.html)
> Synthetic nonclinical operations design/budgets; no patient/staff data, medical recommendations, clinical scoring, bookings or FHIR calls. Verified: 2026-12-22. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Fabric** supports healthcare medallion/FHIR R4 silver patterns, but internal staging isn't a stable public API or permanent archive.[H4]
- **Databricks** fits authorized mult-source engineering/Gold, not an asserted operational FHIR server.[H5]
- **Snowflake** supports nested JSON/VARIANT patterns, not automatic profile/relationship/purpose validation.[H6]
- **BigQuery/AWS** require explicit bulk-versus-stream/schema or HealthLake export/resource-time contracts before Gold metrics.[H7][H8]
- **Shared gate**: selected FHIR/profile versions, namespaces, distinct appointments/encounters/cancellations/unique subjects/update events; minimal authorized operational aggregates, no clinical actions.[H1][H2]

## 🎯 Customer and architect Q&A

### Q1: What does how-many-served-today mean?

Bookings, arrivals, completed encounters, unique subjects and resource updates differ. Approve facility/department/local dates/statuses/cancellations/cross-department grains. One appointment can lead to multiple encounters, so joined rows inflate counts. No diagnoses, care quality or individual risk is evaluated.[H1][H2]

### Q2: Why don't booked/arrived/free slots guarantee services?

Booked isn't performed, arrived isn't completed, and encounters can be planned or locally aggregated differently. HL7 says available slots don't guarantee booking; permissions/resources/business rules remain in source systems. BI/AI explains analytical versions, not automatic bookings or clinical operations.[H1][H2]

### Q3: How keep standards separate from business semantics?

Authorized HIS/FHIR exports retain namespace/type/ID/source version/lastUpdated/profile. Silver validates relationships/statuses/local codes/timezones/unknowns; Gold defines approved administrative metrics. Exchange structures don't define local denominators or purposes. Separate clinical detail from operational aggregates and validate coverage/updates/deletes/use audits.

### Q4: What lifecycle mistakes matter on Azure?

Current FAQ says Azure API for FHIR deprecatedSep30,2026 with no new deployments afterApr1,2025; AHDS FHIR service is the migration target and extensions need support. Don't call the newer service deprecated. Fabric source files differ from internal transient staging, which can be purged after silver; don't depend on internal schemas or assume all bronze is permanent immutable evidence.[H3][H4]

### Q5: Does GCP streaming include backfills and schema upgrades?

No. CloudStorage import changes don't stream toBQ; plan seed/backfill controls. Analytics/V2 differ in extensions/contained resources/storage; existing datasets/configs don't convert in place, so plan new paths/dual runs. Current-resource views differ from scanning history and lastUpdated isn't the appointment service date.[H7]

### Q6: What are AWS/Databricks/Snowflake boundaries?

HealthLake exports authorized NDJSON by resource type; modification-time filters aren't daily-visit windows. Databricks/Snowflake process authorized files/changes but still require profiles/namespaces/array grains/versions/deletes. Standard formats/cloud branding don't automatically authorize clinical details for operations users.[H5][H6][H8]

### Q7: How evaluate without actual clinical data?

Use synthetic administrative resources for one-to-many encounters/cancellations/reschedules/planned states/duplicates/late updates/local days/bulk-stream/profiles/purpose controls. No patient records, models orFHIR calls means no clinic-efficiency/accuracy claims. Shared Gold versus dedicated cross-institution coordination crosses300-million checks/month synthetically; real compliance/regions/quotes remain separate.

## 🧭 Architecture, decision tree and sequence

Authorized HIS/FHIR resources pass namespace/profile/version validation into silver and approved operational Gold. AI reads minimal aggregates; clinical/booking actions stay authoritative.

```mermaid
flowchart TD
 A[Nonclinical operations analytics] --> B[FHIR/profile/namespace/metric grain]
 B --> C{Hospital data estate?}
 C -->|Fabric| F[Healthcare silver/Gold/staging boundaries]
 C -->|Databricks| D[Authorized ingestion/version engineering]
 C -->|Snowflake| S[JSON/typed Gold/profile checks]
 C -->|GCP| G[FHIR-BQ bulk/stream/schema]
 C -->|AWS| W[HealthLake/S3 export scope]
 F --> V[Status/duplicates/timezones/purpose/coverage]
 D --> V
 S --> V
 G --> V
 W --> V
 V --> H[Approved aggregates/original actions]
```

```mermaid
flowchart LR
 E[Authorized HIS/FHIR] --> B[Bronze namespace/version/scope]
 B --> S[Silver profiles/status/relationships]
 S --> Q[Unknown/duplicates/gap review]
 S --> G[Approved operations Gold]
 P[Purpose/role/local date definitions] --> G
 G --> A[Authorized BI/questions]
 Q --> R[Release/owner review]
 R --> A
 A --> H[Business explanations only]
 C[Original clinical/booking services] --> L[Independent actions/receipts]
```

```mermaid
sequenceDiagram
 participant E as Sources
 participant S as Silver
 participant G as Gold
 participant O as Operations owner
 participant A as BI/AI
 E->>S: Authorized profiles/namespaces/versions
 S->>G: States/relations/unknown/watermarks
 O->>G: Approved grain/status/date/purpose
 A->>G: Authorized aggregate query
 G-->>A: Metrics/release/as-of/gaps
 Note over E,A: No clinical inference or automatic bookings
```

![Hospital operations separates bookings, encounters, versions and aggregate rights](enterprise-data-ai-20261221/hospital-operations-appointment-encounter-contracts/architecture.en.svg)

**Resource updates, bookings and actual encounters differ; standards/governance/de-identification don't define authorized purpose or service counts.**

## 📊 Platform and architecture decision matrix

| Platform/path | Buyer | Not a guarantee | Engineering/governance | TCO/acceptance |
| --- | --- | --- | --- | --- |
| Fabric [H3][H4] | Microsoft healthcare/BI | Staging isn't stable APIs/archive | AHDS migration/profiles/Gold/purpose | Ingest/Spark/BI/retention/review |
| Databricks [H5] | Multisource engineering | Analytics isn't original FHIR transactions | Namespaces/arrays/versions/deletes | Pipelines/SQL/storage/governance |
| Snowflake [H6] | Warehouse administration | VARIANT isn't profile/purpose certification | Typed mapping/grain/access/controls | Warehouse/load/storage/review |
| GCP [H7] | HealthcareAPI/BigQuery | Bulk isn't streamed;V2 needs new paths | Backfill/current views/dual runs/dates | FHIR/BQ/stream/storage/rights |
| AWS [H8] | HealthLake/S3 teams | Export scope isn't metric windows | Authorization/complete resources/Gold | FHIR/export/S3/query/review |

Match FHIR/profile, administrative grain/status/time/minimal rights, not clinical outcomes/compliance certification or patient-service rankings.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic A shared operational Gold versus B cross-institution coordination; million administrative resource checks/month, fixed updates/retention/rights/review, not patient counts/rates.

`A = 2000 + volume × 20; B = 6500 + volume × 5`

| Million resource checks/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,400 | 6,600 |
| 300 | 8,000 | 8,000 |
| 1,000 | 22,000 | 11,500 |

Synthetic operations-path crossover: **300** million administrative resource checks/month. Ingestion/relations/replay/Gold/purpose review included, not visit volume, waiting time or care quality.

PoC targets, not patient analysis: one-to-many appointments/encounters/cancellations/planned status/namespaces/profiles/local days/bulk-stream/schema/deletes/minimal rights.


## 🛠️ Presales and production checklist

- [ ] Restrict nonclinical purposes; no actual patient/staff data
- [ ] Select FHIR/local profiles without callingR4 latest
- [ ] Separate appointments/encounters/subjects/updates
- [ ] Keep namespaces/types/IDs/versions/local dates
- [ ] Validate bulk/stream/export/modification-time contracts
- [ ] Separate internal staging/source files/long-term evidence
- [ ] Isolate clinical detail and operational row/column/purpose rights
- [ ] AI explains; original services approve bookings/actions

### Daily capability radar (verified vs unverified)

Verified lifecycle: old Azure API for FHIRSep30 deprecation differs from AHDS FHIR service; current GCPAnalyticsV2 requires new dataset/config and imports don't stream. R4 is our selected compatible version, not latest-standard or same-day launch evidence.[H1][H3][H4][H7]

### Sources / 来源

- **[H1] [HL7 FHIR R4 Appointment](https://www.hl7.org/fhir/R4/appointment.html)** — Appointment is a planned booking, may lead to one or more encounters; available slots don't guarantee booking. R4 is a selected version, not latest FHIR.; accessed 2026-12-22.
- **[H2] [HL7 FHIR R4 Encounter](https://www.hl7.org/fhir/R4/encounter.html)** — Planned/actual encounters and organizational aggregation vary; status alone doesn't define every local administrative concept.; accessed 2026-12-22.
- **[H3] [Azure API for FHIR migration FAQ](https://learn.microsoft.com/en-us/azure/healthcare-apis/fhir/migration-faq)** — Current FAQ: deprecatedSep30,2026; no new deployments afterApr1,2025. Migrate to Azure Health Data Services FHIR service, extension assistance via support.; accessed 2026-12-22.
- **[H4] [Fabric healthcare data foundations](https://learn.microsoft.com/en-us/industry/healthcare/healthcare-data-solutions/data-architecture-and-management)** — Medallion/source namespaces/FHIR R4 silver patterns. Internal bronze staging is transient and not a public stable schema/long-term immutable archive.; accessed 2026-12-22.
- **[H5] [Databricks reference architecture](https://docs.databricks.com/aws/en/lakehouse-architecture/reference)** — Authorized file/stream ingestion, normalized Gold, governance and serving patterns; not a claim of native operational FHIR server conformance.; accessed 2026-12-22.
- **[H6] [Snowflake semi-structured ingestion](https://docs.snowflake.com/en/user-guide/semistructured-intro)** — JSON/VARIANT/nested data loading supports engineering patterns, not automatic FHIR profile validation or patient-purpose authorization.; accessed 2026-12-22.
- **[H7] [FHIR changes streaming to BigQuery](https://docs.cloud.google.com/healthcare-api/docs/how-tos/fhir-bigquery-streaming)** — FHIR changes versus CloudStorage import path differ; imports aren't streamed. Analytics/AnalyticsV2 schemas and latest-resource views differ; migration requires new dataset/config.; accessed 2026-12-22.
- **[H8] [HealthLake FHIR export](https://docs.aws.amazon.com/healthlake/latest/devguide/reference-fhir-operations-export.html)** — Authorized bulk exports to S3 NDJSON, each object one resource type. Export scope and modification-time parameters don't equal a business visit metric.; accessed 2026-12-22.

> Enterprise administrative operations design with synthetic budgets/workflows; no patient data, medical/triage advice, clinical scores, staff profiling, bookings or cloud calls. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
