# Pharmaceutical distribution FAQ: why do trace events not prove sales, settlement or regulatory compliance?

> [中文](pharma-channel-trace-commercial-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261222/pharma-channel-trace-commercial-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261222/pharma-channel-trace-commercial-contracts/cards.en.html)
> Synthetic commercial distribution/sharing; no patient, prescription or customer data, product verification, revenue recognition or compliance certification. Verified: 2026-12-23. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Keep three ledgers**: trace visibility, commercial orders/invoices and settlement. Scanning/receiving is not dispensing, recognized revenue or paid cash.
- **Choose A for few partners and periodic delivery**: version private files/data products with completeness, units, timing and corrections before migrating clouds.
- **Choose B for many frequent same-ecosystem consumers**: assess native private shares/subscriptions with minimal projections and current policies; live access still needs report versions.
- **Standard fields do not certify facts**: EPCIS eventTime differs from repository recordTime; error declarations can reuse an eventID and must not disappear as naive duplicates. [P1]
- **Five sharing products have different contracts**: provider/consumer governance, objects, recipients and read/write options require native checks. [P3–P8]
- **Synthetic crossover is 50 partners**: A1000+120N versus B6000+20N models ownership budgets, not provider prices or compliance.

## 🎯 Customer and architect Q&A

### Q1: Why separate trace, commercial and settlement facts?

Packing, shipping, receiving and corrections can create multiple events for one movement. Orders, invoices, credits and cash have different keys/states. Synthetic 10 cases×12 packs=120 packs, not 360 because three events were observed. Receiving does not prove distributor sell-out or patient use. Owners define recognized sales, payment, returns and channel inventory.

### Q2: Does EPCIS replace business contracts or compliance review?

No. Public EPCIS2.0 describes visibility events. eventTime is event chronology; recordTime is repository bookkeeping, not the physical event or financial posting. Optional eventID has error-declaration exceptions, so correction semantics must survive deduplication. [P1] DSCSA is a US regulatory-context example; qualified owners must confirm applicability, current exceptions/policies and evidence obligations from FDA sources. Cloud features or valid formats do not certify compliance. [P2]

### Q3: What should Fabric/Databricks customers verify?

Fabric external sharing uses Fabric-to-Fabric read-only shortcuts, not Power BI B2B. Provider governance does not automatically execute in consumers; recipient administrators control their audiences, while source restrictions still matter. Share-creation policy is not downstream export governance. [P3][P4] OpenSharing supports multiple data/AI asset types with object/recipient requirements; whole-schema sharing can include future additions. Use reviewed asset scope rather than generalizing older Delta Sharing descriptions. [P5]

### Q4: How do Snowflake, Google and AWS differ?

Snowflake's documented selected-object path creates read-only imported data with consumer RBAC and separate region/listing delivery mechanisms. [P6] BigQuery sharing uses linked datasets or topic subscriptions; read-only datasets do not approve unrestricted exports. [P7] Redshift producer/consumer grants, WITH PERMISSIONS and read/write options need explicit configuration. Do not call every datashare universally read-only. [P8] Revoking a share cannot automatically recall already exported copies.

### Q5: What should the end-to-end product contain?

Bronze retains partners/contracts, original keys, event/record/ingestion times and correction links. Silver normalizes product/lot/pack units, zones, sources and states. Reconcile trace, commercial and settlement facts independently before publishing watermarked Gold. Share only approved rows/columns/time scope under purpose/audience/region/retention/revocation/correction/redistribution contracts. Agents read approved aggregates, not product-release, payment or regulatory-submit tools.

### Q6: When is native sharing cheaper than periodic delivery?

Check ecosystems, frequency, redistribution, recovery and team ownership first. Synthetic A costs 1000+120 per partner/month; B6000+20 per partner. At10/50/200 partners totals are 2200/6200,7000/7000 and 25000/10000. These assumptions include planned mapping/support, not quotes or a universal 50-partner threshold. Add connectors, source/consumer compute, cross-region transfers, frozen history, permissions/contracts, audit and exit. Test corrections, duplicates, units, missing reports, excess fields, revocation and reproduction—not just connectivity.

## 🧭 Architecture, decision tree and sequence

Preserve and reconcile trace, commercial and settlement facts separately. Gold publishes approved, versioned channel products while sharing control and business/compliance approval remain distinct.

```mermaid
flowchart TD
 A[Partner channel analytics] --> B[Separate trace/commerce/settlement]
 B --> C{Few partners and periodic delivery acceptable?}
 C -->|Yes| D[A Versioned private files/products]
 C -->|No or frequent same ecosystem| E[B Native private sharing/subscriptions]
 D --> F[Minimal scope/audience/region/corrections/revocation]
 E --> F
 F --> G[Unit/state/coverage/ledger reconciliation]
 G --> H[Owner/compliance review; no automatic release]
```

```mermaid
flowchart LR
 T[Trace events] --> B[Bronze evidence/contracts]
 O[Orders/invoices/credits] --> B
 P[Settlement records] --> B
 B --> S[Silver units/keys/times/corrections]
 S --> G[Reconciled Gold channel product]
 C[Purpose/recipient/region/retention control] --> V[Approved sharing projection]
 G --> V
 V --> R[Consumer governance]
 R --> A[Authorized BI/Data Agent]
 L[Separate business/compliance approval] --> D[Release/payment/reporting systems]
```

```mermaid
sequenceDiagram
 participant P as Trading partner
 participant B as Data product
 participant O as Business owner
 participant S as Private sharing
 participant C as Consumer
 P->>B: Contract-versioned events/corrections
 B->>B: Normalize units and reconcile three fact classes
 B-->>O: Coverage/explicit differences
 O->>S: Approved projection and use/recipient contract
 S-->>C: Native data under current policy
 Note over O,C: Access is not release, payment or compliance approval
```

![Pharma distribution: trace, commerce, settlement and sharing](enterprise-data-ai-20261222/pharma-channel-trace-commercial-contracts/architecture.en.svg)

**A standard event, read-only share or valid schema does not establish sales, revenue, cash, patient use or regulatory compliance; corrections and exports need separate contracts.**

## 📊 Platform and architecture decision matrix

| Platform path | Customer fit | Sharing/rights boundary | Engineering/governance | Latency/concurrency/TCO |
| --- | --- | --- | --- | --- |
| Fabric [P3][P4] | Fabric/OneLake partners | Read-only shortcut; consumer governance separate | Objects/recipient policies/source restrictions/access | Source/consumer workloads/region/audit; live not frozen |
| Databricks OpenSharing [P5] | UC/supported recipient ecosystems | Asset/mode/view requirements differ | Minimal objects; review future whole-schema assets | Compute/mapping/network/contracts/operations |
| Snowflake [P6] | Accounts/reviewed listings | Read-only selected objects; region delivery differs | Provider/consumer roles/revisions/redistribution | Query compute/cross-region/audit/history |
| GCP BigQuery sharing [P7] | Dataset/topic subscription ecosystems | Linked datasets differ from subscriptions | Listings/IAM/row-column scope/approved uses | Query/subscription/region/reproduction; matched tests |
| AWS Redshift [P8] | AWS warehouse partners | Producer/consumer/read-write/WITH PERMISSIONS | Explicit read-only business projection/audiences | Producer/consumer compute/region/operations |

Different ecosystems and regional boundaries; recommend minimal read-only commercial projections without assuming every sharing mode is read-only or cost-free.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month: A periodic partner products/files, B dedicated sharing service; N=approved partners. Quotes, region transfer, licenses, legal/compliance review, audit and exit remain separately scoped.

`A = 1000 + volume × 120; B = 6000 + volume × 20`

| Approved partner count | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 10 | 2,200 | 6,200 |
| 50 | 7,000 | 7,000 |
| 200 | 25,000 | 10,000 |

Synthetic steady-state crossover: **50** approved trading partners. N50 follows this budget only; contract complexity, ecosystem and frequency change it. Not a product or compliance limit.

Pack counts and partner budgets are synthetic. No EPCIS validation, cloud shares, real rights or regulatory verification ran; performance/revocation/region behavior need an approved PoC.


## 🛠️ Presales and production checklist

- [ ] Separate trace/commerce/settlement and authority
- [ ] Version product/lot/pack/unit contracts
- [ ] Preserve event/record/ingestion/posting times
- [ ] Deduplicate without discarding corrections
- [ ] Minimize objects/rows/columns/time/audiences
- [ ] Review provider/consumer/region/retention/redistribution
- [ ] Test gaps/differences/revocation/exports/reproduction
- [ ] Have qualified owners verify law; technology is not certification

### Daily capability radar (verified vs unverified)

Current checks: Fabric's November 24 text clarifies recipient governance and source restrictions. OpenSharing includes metric views and other data/AI assets; whole-schema scope includes future assets. BigQuery sharing includes datasets/topics. EPCIS2.0 is a 2022 foundation and FDA pages are policy navigation, not today's new laws. [P1–P7]

### Sources / 来源

- **[P1] [GS1 EPCIS2.0 public standard](https://ref.gs1.org/standards/epcis/)** — Public229-page PDF, Release2.0 ratified June2022; selected chronology/eventID/errorDeclaration definitions checked. recordTime is repository bookkeeping, not real-world event time; eventID can repeat for error declarations. Not a new2026 release.; accessed 2026-12-23.
- **[P2] [FDA DSCSA implementation](https://www.fda.gov/drugs/drug-supply-chain-security-act-dscsa/fdas-implementation-drug-supply-chain-security-act-dscsa-requirements)** — Official US drug-tracing policy/guidance navigation. Used only for regulatory context; applicability, current exceptions and compliance determinations require qualified review.; accessed 2026-12-23.
- **[P3] [Fabric external data sharing](https://learn.microsoft.com/en-us/fabric/governance/external-data-sharing-overview)** — Fabric-to-Fabric cross-tenant read-only shortcuts differ from Power BI B2B. Provider governance does not automatically flow to consumer; receiver governs access, with source-side policy enforcement still relevant.; accessed 2026-12-23.
- **[P4] [Fabric external-sharing policy](https://learn.microsoft.com/en-us/fabric/governance/fabric-policies-external-data-sharing)** — Policy evaluates create/modify of shares, with explicit groups/workspaces/labels/recipient-domain conditions. Creation policy is not downstream export or recipient compliance certification.; accessed 2026-12-23.
- **[P5] [Databricks OpenSharing share creation](https://docs.databricks.com/aws/en/opensharing/create-share)** — Current share assets include views, metric views, volumes and AI assets under asset/recipient requirements. Sharing an entire schema can include future assets; use reviewed scope rather than assuming a static list.; accessed 2026-12-23.
- **[P6] [Snowflake Secure Data Sharing](https://docs.snowflake.com/en/user-guide/data-sharing-intro)** — Selected objects and imported databases are read-only in the documented path; consumer RBAC and region/listing mechanisms differ. Not a universal zero-transfer claim for all cross-region delivery.; accessed 2026-12-23.
- **[P7] [BigQuery sharing](https://docs.cloud.google.com/bigquery/docs/analytics-hub-introduction)** — Former Analytics Hub; shared/linked datasets and topic subscriptions are distinct. Read-only linked datasets do not imply approved onward exports, usage or immutable reporting snapshots.; accessed 2026-12-23.
- **[P8] [Redshift datashare permissions](https://docs.aws.amazon.com/redshift/latest/dg/writes-managing-permissions.html)** — Producer/consumer grants and WITH PERMISSIONS affect object access. Read and write sharing options must be deliberately scoped; do not assume all datashares are universally read-only.; accessed 2026-12-23.

> Mainstream pharmaceutical commercial architecture and assumed budgets; no clinical/patient data, authenticity finding, accounting certification, model benchmark or regulatory approval. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
