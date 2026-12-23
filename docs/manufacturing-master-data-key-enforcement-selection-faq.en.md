# Manufacturing master-data FAQ: why can duplicate suppliers and orphan purchases remain after declaring a primary key?

> [中文](manufacturing-master-data-key-enforcement-selection-faq.md) · [H5](enterprise-data-ai-20261223/manufacturing-master-data-key-enforcement/workbench.en.html) · [7-Card](enterprise-data-ai-20261223/manufacturing-master-data-key-enforcement/cards.en.html)
> Synthetic master-key architecture only; no supplier data, cloud SQL, DDL/RELY changes or production operations. Verified: 2026-12-24. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Declarations, write enforcement and quality evidence differ**: migrated OLTP DDL does not guarantee warehouse rejection of duplicates/orphans.
- **Choose A for versioned analytical release checks**, or B for qualified transactional master enforcement plus downstream validation when online integrity is required. Batch checks cannot substitute for immediate rejection.
- **Compare engine/table/constraint scope**: Fabric analytical keys are NOT ENFORCED, Delta NOT NULL/CHECK differ from informational keys, and Snowflake standard/hybrid differ. [P1][P2][P4]
- **RELY is not validation**: optimizer trust can change joins/DISTINCT, and invalid assumptions can change results. [P3][P5–P7]
- **Three synthetic masters/four facts expose scoped issues**: one duplicate compound key, ambiguous f1, orphan f2 and missing required f4; another plant's SUP1 is legitimate.
- **FK and mandatory references differ**: require independent non-null/business rules when every purchase must identify a supplier.

## 🎯 Customer and architect Q&A

### Q1: Why not inherit ERP enforcement after copying to a lakehouse?

Source transactions/schema/rights protect their own boundary. CDC, imports, backfills, plant consolidation and manual repairs enter other paths; the target may treat keys as information. Record actual engine/table type/constraint revision/writers and compound business keys. Supplier numbers can be unique only within company/plant. No actual supplier/ERP data was used.

### Q2: Which Fabric, Delta and Snowflake constraints are enforced?

Fabric's cited Warehouse/SQL endpoint PK/FK/UNIQUE forms are NOT ENFORCED and syntax is not arbitrary SQL Server DDL. [P1] Delta enforces NOT NULL/CHECK while PK/FK and current Preview UNIQUE are informational; qualify runtime/UC/protocol compatibility. [P2] Snowflake standard keys are unenforced but NOT NULL/current CHECK are enforced; hybrid requires/enforces PK and enforces supported FK/UNIQUE. [P4] Do not generalize every product or replace an analytical workload with a different transactional table solely for a PK checkbox.

### Q3: Why can false RELY assumptions make reconciliation harder?

RELY lets supported optimizers use declared keys for join/DISTINCT elimination rather than first validating them. Databricks/Snowflake explicitly assign integrity maintenance to users; invalid assumptions can change results. [P3][P5] BigQuery/Redshift also warn about incorrect results. [P6][P7] Do not invent keys for speed or treat disabling an optimization as a permanent semantic fix. Correct contracts/data releases and independently validate plans and business results. No settings changed.

### Q4: What do three masters and four facts show?

m1/m2 duplicate plant-a/SUP1; m3 is valid plant-b/SUP1. f1 has two matches, f2's plant-a/SUP2 is orphaned, f3 matches once, and f4 is null despite the declared mandatory-reference policy. The function neither selects an arbitrary parent nor invents a default supplier. Sealed summary.json preserves input/results. This checks supplied rows, not source completeness, real snapshot consistency, database enforcement or future concurrent writes.

### Q5: Can FK, NOT NULL and CHECK replace each other?

No. A foreign key can permit a null reference; mandatory business references need separate rules. BigQuery documents that distinction. [P6] NOT NULL does not establish uniqueness/referential integrity, and row CHECK is not cross-table uniqueness. Current Snowflake CHECK accepts TRUE or NULL and rejects FALSE, so required fields still need qualified non-null rules. [P4] Validate parent uniqueness, resolvable references, requiredness, ranges and effective business time separately.

### Q6: How do analytical release checks differ from immediate transactional integrity?

A validates an approved product revision and holds failing Gold releases. Checks/publication must bind to a qualified immutable/versioned scope, not allow uncontrolled writes between them. B enforces the required online contract in a qualified transactional master service/database, then still validates downstream copies/transforms. If every business request must reject violations immediately, batch-only A is ineligible. BI/agents consume approved versions and receive no authority to repair master data or bypass holds.

### Q7: How should TCO and PoC go beyond counting PK declarations?

Fix integrity time, keys/required references, product scope/protection/recovery/release SLO. For equally qualified analytical contracts, synthetic A=1600+40N and B=7600+10N intersect at N=200 approved releases/month. This is not database price, constraint overhead or SQL performance. Exclude batch-only paths when online enforcement is required. Include transactional masters, ingestion/backfills, snapshots/quality scans, held rows, semantics/review, trust maintenance, rollback and operations. Authorized synthetic/sandbox PoCs cover compound keys/nulls/orphans/concurrency/backfills/table types/protocols/releases. No cloud speed, optimizer saving, coverage or procurement metric was measured.

## 🧭 Architecture, decision tree and sequence

Separate authoritative master writes and analytical releases. Enforce required online integrity at qualified transactions, revalidate downstream revisions, and bind checks/publication/consumption to evidence. Optimizer trust does not validate data.

```mermaid
flowchart TD
 A[Manufacturing masters and procurement analytics] --> B[Define compound keys refs and integrity time]
 B --> C{Immediate business-write enforcement required?}
 C -->|Yes| D[Qualified transactional master plus downstream checks]
 C -->|Analytical release only| E[Versioned quality and owner release gate]
 D --> F[Qualify engine table type and actual enforcement]
 E --> F
 F --> G[Unique parents nulls orphans ambiguity checks]
 G --> H{Qualified scope and same-revision publication?}
 H -->|No| I[HOLD; no false RELY or default entities]
 H -->|Yes| J[Approved Gold/semantic revision]
 J --> K[Permitted consumers and maintained trust evidence]
```

```mermaid
flowchart LR
 M[Approved master maintenance] --> T[Qualified transactional enforcement if required]
 T --> L[Governed versioned analytical load]
 S[Approved keys/nullability/source scope] --> Q[Snapshot key and reference checks]
 L --> Q
 Q --> H[Explicit duplicate orphan null ambiguity HOLD]
 Q --> P[Approved versioned Gold]
 P --> B[Permitted BI and Data Agent]
 E[Maintained metadata/optimizer trust] --> Q
 V[Release and recovery evidence] --> P
```

```mermaid
sequenceDiagram
 participant O as Data owner
 participant M as Master service
 participant L as Analytical load
 participant G as Gold gate
 O->>M: Approved write/key contract
 M-->>L: Qualified source/master revision
 L->>G: Declared snapshot and target enforcement scope
 G->>G: Check parents required refs orphan/ambiguity
 G-->>O: Violations/HOLD or supplied-row evidence
 O->>G: Approve qualified revision
 Note over O,G: No suppliers, database writes, DDL or RELY changes
```

![Master integrity: write enforcement versus analytical release](enterprise-data-ai-20261223/manufacturing-master-data-key-enforcement/architecture.en.svg)

**Declared PK is not enforced uniqueness; FK is not mandatory reference; RELY is not validation; supplied-row checks do not certify complete sources or concurrent future writes.**

## 📊 Platform and architecture decision matrix

| Analytical path | Good fit | Enforcement | Selection boundary | PoC/TCO focus |
| --- | --- | --- | --- | --- |
| Fabric Warehouse [P1] | Fabric analytics/semantics | Cited PK/FK/UNIQUE NOT ENFORCED | Not all SQL Server constraints; release checks separate | Keys/ALTER/source/revisions/scans |
| Databricks Delta [P2][P3] | Delta products/UC quality | NOT NULL/CHECK enforced; keys informational | Preview UNIQUE not enforcement; RELY needs validity | Runtime/protocol/candidates/quality/rollback |
| Snowflake [P4][P5] | Standard analytics or qualified hybrid | Standard keys differ from hybrid; NN/CHECK enforced | Qualify table/constraint, not free substitution | Trust/nullability/table/workload scope |
| BigQuery [P6] | BigQuery analytical products | PK/FK unenforced; maintain validity | Nullable FK; invalid assumptions affect results | Source/target quality/copy/schema/plans |
| AWS Redshift [P7] | AWS warehouse relationships | Informational keys; NOT NULL enforced | Planning hints not write rejection | ETL integrity/query assumptions/release ownership |

Compare selected engines/table types, not every vendor database. Qualify required integrity timing before costs.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month; N approved releases under matched keys/refs/requiredness/protection/recovery/integrity timing. A versioned analytical checks, B transactional master plus validation. Not database prices.

`A = 1600 + volume × 40; B = 7600 + volume × 10`

| Approved data-product releases/month | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 20 | 2,400 | 7,800 |
| 200 | 9,600 | 9,600 |
| 1,000 | 41,600 | 17,600 |

Synthetic integrity implementation crossover: **200** approved data-product releases/month. 200 releases is a budget intersection; ineligible batch checks cannot replace required online enforcement.

Local synthetic 3 masters/4 facts with declared compound keys/nullability only. No cloud SQL, real enforcement, DDL/RELY, optimizer savings or completeness measurement.


## 🛠️ Presales and production checklist

- [ ] Distinguish online versus release-time integrity
- [ ] Define actual company/plant compound keys/grain
- [ ] Qualify enforcement per engine/table/constraint/version
- [ ] Check uniqueness/nulls/orphans/ambiguity/requiredness
- [ ] Bind validation and release to the same revision
- [ ] Maintain valid RELY assumptions and result acceptance
- [ ] HOLD failures; no arbitrary parent/default entity
- [ ] Match TCO including transactions/quality/review/recovery

### Daily capability radar (verified vs unverified)

Current Databricks UNIQUE is Public Preview and still informational, not newly enforced uniqueness. [P2] Snowflake standard CHECK is now documented as enforced, so old blanket only-NOT-NULL claims are inappropriate; hybrid keys differ. [P4] Optimizer trust has validity prerequisites across the cited engines. [P3][P5–P7] These are current checks, not same-day launch claims.

### Sources / 来源

- **[P1] [Fabric Warehouse and SQL endpoint key constraints](https://learn.microsoft.com/en-us/fabric/data-warehouse/table-constraints)** — The specified PK/FK/UNIQUE forms are NOT ENFORCED; PK/UNIQUE use NONCLUSTERED and constraints are added using ALTER TABLE, not inline CREATE TABLE. Scope is Warehouse/SQL analytics endpoint, not every Fabric storage or transactional service.; accessed 2026-12-24.
- **[P2] [Databricks constraints](https://docs.databricks.com/aws/en/tables/constraints)** — Delta NOT NULL/CHECK are enforced; PK/FK/UNIQUE are informational. Current UNIQUE support is Public Preview with runtime/UC requirements. This does not make informational uniqueness enforced; protocol/client compatibility also needs review.; accessed 2026-12-24.
- **[P3] [Databricks RELY optimization](https://docs.databricks.com/aws/en/sql/user/queries/query-optimization-constraints)** — RELY can allow removal of DISTINCT/joins on supported compute. Owners must maintain validity; unsatisfied constraints can produce incorrect results. Not permission to declare false keys or a reason to disable integrity checks.; accessed 2026-12-24.
- **[P4] [Snowflake constraint types and table categories](https://docs.snowflake.com/en/sql-reference/constraints-overview)** — Standard PK/FK/UNIQUE are not enforced, while NOT NULL and current CHECK constraints are enforced. Hybrid tables require an enforced PK and enforce supported FK/UNIQUE. CHECK true-or-null semantics do not replace NOT NULL. Do not blanket-label all Snowflake constraints informational.; accessed 2026-12-24.
- **[P5] [Snowflake RELY and join elimination](https://docs.snowflake.com/en/user-guide/join-elimination)** — RELY is an assurance that data satisfies key relationships for optimizer use. Invalid key data can change results relative to NORELY. A metadata declaration is not data validation.; accessed 2026-12-24.
- **[P6] [BigQuery primary and foreign keys](https://docs.cloud.google.com/bigquery/docs/primary-foreign-keys)** — Full official page retrieved this round. PK/FK are unenforced and optimizer assumptions require maintained validity. FK nullability differs from a business-required reference; copies/clones/snapshots and schema-change limitations have their own rules.; accessed 2026-12-24.
- **[P7] [Redshift table constraints](https://docs.aws.amazon.com/redshift/latest/dg/t_Defining_constraints.html)** — Uniqueness/PK/FK are informational planning hints; invalid assumptions may produce incorrect query results. NOT NULL is enforced. Redshift is the selected AWS analytical engine here, not a statement about every AWS database or Iceberg writer.; accessed 2026-12-24.

> Master integrity architecture/synthetic checks; not real procurement, database enforcement or SQL benchmarking. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
