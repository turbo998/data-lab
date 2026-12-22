# Healthcare revenue-cycle FAQ: why is a successful FHIR export not cash received or analysis-ready data?

> [中文](healthcare-revenue-cycle-fhir-analytics-contract-selection-faq.md) · [H5](enterprise-data-ai-20261222/healthcare-revenue-cycle-fhir-analytics-contract/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/healthcare-revenue-cycle-fhir-analytics-contract/cards.en.html)
> Commercial healthcare architecture and synthetic budgets only; no patient/claim data, clinical advice, automated adjudication/payments, compliance certification or cloud tests. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Separate business facts**: Claim requests, ClaimResponse adjudication, payment allocation and EOB reporting are not interchangeable with cash receipts. [P1]
- **Choose A for approved periodic releases when bulk meets requirements**: qualified version/history/delete exports. Choose B for change-driven operations: source-qualified changes plus reconciliation. Neither replaces financial authority.
- **FHIR compatibility is not metric correctness**: preserve source identity/revisions, profiles/extensions, claim/item grain, units, statuses, references and watermarks.
- **Qualify current delivery lifecycle**: new Fabric healthcare-solution customers use the customer-managed package; current managed support ends December 31, 2027, not Fabric or AHDS FHIR retirement. [P2]
- **Avoid outdated export assumptions**: AHDS documents optional history/soft-delete exports and conditional system _till snapshots with combination limits. [P3]
- **Compare source and analytics roles across five platforms**, not native FHIR streaming, export packages and generic JSON ingestion as the same connector.

## 🎯 Customer and architect Q&A

### Q1: Why is a claim amount not necessarily cash revenue?

HL7 R4 separates Claim requests, ClaimResponse adjudication, PaymentNotice status, PaymentReconciliation allocation and EOB benefit reporting. [P1] Define submitted, adjudicated, allocated and received amounts separately and reconcile with approved ledger/settlement authorities. An EOB or processing state is not a bank receipt. Claim/item/adjudication/payment batches can have different grains; array expansion must not multiply header totals. This explains data contracts, not accounting recognition, insurance entitlements or clinical decisions.

### Q2: What belongs in Bronze, Silver, Gold and agents?

Protected Bronze retains approved resources/manifests, source/type/id/version, extraction scope and watermarks under necessary retention, not automatic permanent sensitive-data storage. Silver validates project FHIR versions/profiles, terminology/extensions, references, revisions/deletes, money/units and grain. Gold publishes approved operational facts with completeness/unknown states. Agents query approved metrics; policy-document RAG needs separate ACL/audience checks rather than sending raw FHIR to models. Parsable JSON is not validated FHIR or business meaning.

### Q3: Is AHDS bulk export always current-only with no deletes?

No. Current docs include _since, a system-level _till snapshot under retained/enabled-history conditions, and includeAssociatedData for _history or _deleted, incompatible with _typeFilter. [P3] These are not universal FHIR-server options, nor do soft-deleted records prove complete hard-purge capture. If required scope and history options conflict, use an approved alternative or stop, never drop protections for complete history. Exports contain multiple unordered files and patient/group scopes can duplicate resources; file presence is not final status/manifest/scope acceptance.

### Q4: Can new customers still be promised the old managed Fabric healthcare template?

Qualify current delivery policy. From October 1, 2026 only existing customers can deploy the current managed healthcare data solutions; new customers use the downloadable customer-managed package. Managed support ends December 31, 2027. [P2] Include deployment/upgrades/mapping/monitoring/backfills/migration responsibilities rather than repeating an old one-click managed demo. This concerns that solution's delivery model, not retirement of Fabric or AHDS FHIR. Qualify source services and analytical packages separately.

### Q5: Which GCP and AWS capture boundaries need separate acceptance?

Cloud Healthcare streams creates/updates/patches/deletes, but changes from Cloud Storage imports are not streamed automatically. Design backfills/restores explicitly. Current-resource views differ from version tables, bulk-before-stream can omit automatic views, and Analytics-to-V2 needs new datasets/configuration/backfill/cutover. [P4] HealthLake requires its own _since/_until/filter/status/OperationOutcome checks. A skipped mandatory business filter blocks publication even if files exist or lenient handling was used. Filters do not replace authorization. [P5] Do not transfer parameter, delete or snapshot semantics between sources.

### Q6: Does JSON support in Databricks/Snowflake prove native FHIR CDC?

No. Auto Loader processes cloud files/JSON and progress, not automatically FHIR export, profile validation, references or every source deletion; file order is not guaranteed. [P6] Snowflake JSON/VARIANT provides loading/query building blocks, not proof of a particular managed source connector or Claim/EOB payment semantics. [P7] Approved FHIR delivery can feed these engines, followed by Silver/Gold/semantics. Leave dedicated connectors unverified rather than declaring them absent from two generic pages. Compare capture, analysis, terminology/business validation and operations end to end.

### Q7: How should privacy, TCO and PoCs be evaluated?

Map collection/transfer/storage/use/sharing/retention/disposition and minimize identity/health fields for the approved commercial purpose. Removing names or aggregation does not automatically establish anonymity, nor do FHIR labels enforce every downstream right. Qualified privacy/compliance professionals determine applicable requirements, assessments and approval; this is not legal/clinical advice. At matched resources/profiles, freshness, revisions/deletes, protection/recovery, synthetic A=2500+90N and B=9500+20N cross at N=100 million changes/month, not quotes. Include APIs/exports/backfills/replay/storage/transformations/terminology/access/audits/AI boundaries/customer operations. Test manifests, duplicates/order, late changes/deletes, filter warnings, references, schema migrations and denied access; unknown is not zero.

## 🧭 Architecture, decision tree and sequence

Qualified FHIR capture feeds protected Bronze, resource/profile/reference checks and distinct claim/adjudication/payment/cash Gold products. Analytics does not replace business or professional authority.

```mermaid
flowchart TD
 A[Healthcare revenue-cycle analytics] --> B[Approve purpose profiles sensitive scope watermark]
 B --> C{Periodic release and qualified bulk sufficient?}
 C -->|Yes| D[Approved exports with history/delete/version contracts]
 C -->|Change-driven and source-qualified| E[Changes plus periodic reconciliation]
 D --> F[Check status manifests scope duplicates versions deletes]
 E --> F
 F --> G[Silver profiles references units and grain]
 G --> H{Unknown or failed scope/completeness/protection?}
 H -->|Yes| I[Explicit quarantine/block; never zero defaults]
 H -->|No| J[Distinct claim/adjudication/payment/cash Gold]
 J --> K[Authorized BI/agent; separate professional approval]
```

```mermaid
flowchart LR
 F[FHIR source and scoped exchange] --> E[Qualified export/stream adapter]
 E --> B[Protected Bronze manifests and resource versions]
 B --> S[Silver profiles references versions deletes]
 L[Authorized payment/ledger facts] --> G[Gold distinct operational financial metrics]
 S --> G
 P[Purpose privacy audience retention controls] --> B
 P --> G
 G --> A[Authorized BI/Data Agent]
 D[Approved policy documents with separate ACL] --> A
 A --> R[Bounded answer with watermark and unknowns]
 R --> O[Separate privacy/finance/clinical authority]
```

```mermaid
sequenceDiagram
 participant O as Approved source
 participant C as Capture adapter
 participant S as Silver verifier
 participant G as Gold consumer
 O->>C: Qualified export/change operation
 C->>C: Check final status manifest warnings scope and watermark
 C-->>S: Versioned resources with source identity
 S->>S: Validate profiles references deletes and grain
 alt Failed required scope or incomplete evidence
 S-->>G: Explicit blocked/unknown state
 else Qualified business product
 S-->>G: Distinct claim/adjudication/payment facts
 end
 Note over O,G: Design only; no patient data, exports, grants or financial/clinical actions
```

![Healthcare analytics: exchange, lakehouse and financial facts](enterprise-data-ai-20261222/healthcare-revenue-cycle-fhir-analytics-contract/architecture.en.svg)

**Successful FHIR exchange is not cash, complete metrics or compliance approval; JSON parsing is not FHIR CDC; source parameters and delivery lifecycles differ.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Source/semantics boundary | Engineering/protection | TCO/PoC |
| --- | --- | --- | --- | --- |
| AHDS+Fabric [P2][P3] | Azure FHIR and Fabric analytics | Export parameters/manifests; new solution customers use a customer-managed package | Profiles/history/deletes/filter combinations/customer operations | FHIR/exports/ADLS/capacity/backfills/upgrades; not old managed promises |
| Databricks [P6] | Lakehouse teams with approved FHIR delivery | JSON files are not source FHIR CDC/profile checks | Adapters/revisions/order/references and Gold definitions | Exports/ingestion/SQL/storage/terminology/on-call; connector unverified |
| Snowflake [P7] | Warehouse with controlled FHIR delivery | VARIANT does not establish source connectors/payment meaning | Capture/flatten grain/transformations/semantics/audiences | Source/transport/load/warehouse/mapping/protection; unmeasured |
| GCP [P4] | Cloud Healthcare and BigQuery | Native streams exclude Cloud Storage-import changes | Current views/version tables/V2 migration/grants/error logs | FHIR/BQ/streams/backfills/dual-run/governance; no measured SLO |
| AWS HealthLake [P5] | FHIR source plus S3 analytical path | Async NDJSON export with source-specific filters | Final states/OperationOutcome/required scope/protection | FHIR/export/S3/transforms/queries/audits; no inferred complete CDC |

Compare approved resources and revenue facts, not FHIR servers, export packages, JSON engines, ledgers and compliance approval as one native feature.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N million matched resource changes at fixed profiles/revisions/deletes/approved freshness/protection/recovery. A periodic bulk; B qualified changes/reconciliation. Backfills/customer operations/dual runs require actual quotes.

`A = 2500 + volume × 90; B = 9500 + volume × 20`

| Million eligible resource changes/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 3,400 | 9,700 |
| 100 | 11,500 | 11,500 |
| 500 | 47,500 | 19,500 |

Synthetic capture/governance budget intersection: **100** million matched resource changes/month. 100 million/month is hypothetical; failed freshness/protection makes bulk ineligible regardless of price.

No patient/claim data, FHIR/export/stream/cloud JSON queries or access tests. No clinical/accounting/legal advice, compliance certification, performance or AI accuracy measurements.


## 🛠️ Presales and production checklist

- [ ] Separate requests/adjudication/payments/cash with owners
- [ ] Approve FHIR versions/profiles/resources and necessary sensitive fields
- [ ] Retain source/type/id/version plus manifests/watermarks
- [ ] Qualify source-specific lower/cutoff/history/delete/filter combinations
- [ ] Block failed required scope or manifests
- [ ] Test duplicates/order/late changes/references/grain/units
- [ ] Price current delivery packages/regions/protection/customer responsibilities
- [ ] Evidence privacy lifecycle, agent audiences and professional approval separately

### Daily capability radar (verified vs unverified)

Fabric healthcare solutions now direct new customers to customer-managed packages, with current managed support ending December 31, 2027, not FHIR-service retirement. [P2] AHDS export includes optional history/soft-delete and conditional snapshots, invalidating blanket current-only claims. [P3] GCP specifies import/stream and V2-migration boundaries. [P4] Current-source verification is not a same-day launch or deployment claim.

### Sources / 来源

- **[P1] [HL7 FHIR R4 financial module](https://hl7.org/fhir/R4/financial-module.html)** — Claim requests, ClaimResponse adjudication, payment notices/reconciliation and EOB reporting have different meanings. Financial health information needs safeguards; this informative R4 module is not a local accounting/legal opinion.; accessed 2026-12-23.
- **[P2] [Fabric healthcare data export and delivery-model transition](https://learn.microsoft.com/en-us/industry/healthcare/healthcare-data-solutions/ahds-data-export-overview)** — Current managed healthcare data solutions support ends December31,2027; only existing customers can deploy the managed solution from October1,2026. New customers use the downloadable customer-managed package. This is not retirement of Fabric or the AHDS FHIR service.; accessed 2026-12-23.
- **[P3] [AHDS FHIR export parameters and completion](https://learn.microsoft.com/en-us/azure/healthcare-apis/fhir/export-data)** — Multiple unordered NDJSON files; patient/group exports can duplicate resources. _since, system-only conditional _till snapshot, and optional history/soft-deleted export have distinct contracts; includeAssociatedData is incompatible with _typeFilter.; accessed 2026-12-23.
- **[P4] [Cloud Healthcare FHIR streaming to BigQuery](https://docs.cloud.google.com/healthcare-api/docs/how-tos/fhir-bigquery-streaming)** — Create/update/patch/delete streaming excludes changes from Cloud Storage imports. Current-resource views differ from version tables; bulk-before-stream can leave views absent. Analytics-to-V2 needs a new dataset/configuration and backfill.; accessed 2026-12-23.
- **[P5] [HealthLake FHIR bulk export](https://docs.aws.amazon.com/healthlake/latest/devguide/reference-fhir-operations-export.html)** — NDJSON exports, asynchronous status/error manifests and source-specific _since/_until/filter support. Lenient handling can skip unsupported business filters; mandatory scope must not be approved merely because a job produced files.; accessed 2026-12-23.
- **[P6] [Databricks Auto Loader](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/)** — Cloud-file ingestion supports JSON and checkpointed progress but is not itself FHIR export, profile validation or source-resource delete capture. File processing order is not guaranteed.; accessed 2026-12-23.
- **[P7] [Snowflake semi-structured loading](https://docs.snowflake.com/en/user-guide/semistructured-intro)** — JSON/VARIANT/ARRAY/OBJECT loading and queries are analytical building blocks, not proof of a managed FHIR source connector, terminology validation or payment semantics.; accessed 2026-12-23.

> Commercial healthcare architecture using public sources and synthetic budgets, without PHI, model evaluation, automated adjudication/payments or care actions. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
