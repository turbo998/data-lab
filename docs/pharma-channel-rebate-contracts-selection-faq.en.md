# Pharma channel FAQ: contract interpretation, net sales, accruals and approved payables differ

> [中文](pharma-channel-rebate-contracts-selection-faq.md) · [H5](enterprise-data-ai-20261226/pharma-channel-rebate-contracts/workbench.en.html) · [7-Card](enterprise-data-ai-20261226/pharma-channel-rebate-contracts/cards.en.html)
> Commercial-channel/procurement-contract Data+AI design and synthetic support. No patients/PHI/real contracts/invoices, clinical/legal/payment actions or benchmarks. Verified: 2026-12-27. `provenance=synthetic`, `independently_reproduced=false`, `cloud_benchmark_executed=false`.

## 📌 Executive selection boundaries

- **Scope commercial purpose and actual fields**: operating data, hashes/aggregates are not automatic anonymity.
- **Contracts/facts/accruals/payables differ**: preserve versions, units/currency/periods/returns andERPapproval.
- **Fabric/Purview coverage needs actual qualification**: sources/gold/exports/AI/logs/caches differ; oldbackgroundisn'tcurrentfeatureproof. [H1][H2][H7]
- **Cloud/edition/features/regions/contracts differ**: U.S.HIPAA is notglobalapplicationcertification. [H3–H6]
- **AI explains approvedfacts/ambiguity read-only**:unknownHOLD, finance/legalowners approve, notautomaticcredits/payments. [H8–H11]

## 🎯 Customer and architect Q&A

### Q1: Why not reuse a generic sales dashboard?

Limit commercialpurpose, no patient/clinicaldata. Classifyactual contacts/accounts/banking/prices/contracts andlinkages, notdepartmentlabels/hash/aggregates. Fix channel/product/unit/invoice/credit/currency/period/return/correctionkeys. Restrictedraw → silverquality → goldnet/candidate/payables. Salesaggregates cannotauthorizepayments orclinicaldecisions.

### Q2: Can contract RAG decide rebates/legal duties?

RAGprovides current-readable versions/citations, parsertypedfields, approvedSQLcandidatearithmetic, andfinance/legalreview. Qualify attachments/effectiveperiods/tiers/units/tax/returns/duplicates/credits.CUAPI/models/regions/grounding/confidence aren't legalaccuracy. [H10] Keepprotections; missing/ambiguous/conflictingevidenceHOLD. ActualERPapproval/settlementreceipts separate.

### Q3: Does Microsoft BAA guidance certify the solution?

Fabricgovernance/Purviewlabels/DLP/audit/agents andsupportedexports needactualscope. [H7] Source/gold/structuredAgent/documentRAG/current rights differ. [H11] Microsoftbackground/auditpointer metadataisold, notcurrentindividualfeaturecoverage; customer audits/BAA/regions/configuration required. [H1][H2] U.S.PHIrolesandcommercialpurpose differ, noblanketcertification/protectionbypass.

### Q4: What differ in Databricks/Snowflake?

Determine realPHI/roles, notallpharmadataPHI orcommercialautomaticallyexempt.AWSDatabricksrequires profile/BAA/perworkspaceregion/preview controls; customfields mayleaveboundary, notallcloudparity. [H3] Snowflakeeditions/BAA don'tqualify everyCortex/tool/customerapp. [H4] Rowpolicycontext/ownerlookup andwritescope differ; testcurrentaudiences/exports/caches/ERPauthority. [H8]

### Q5: Do Google/AWS eligible lists approve every AI feature?

No. GoogleDecember 10products/footnotes andBAA/sharedresponsibility differfrominfrastructurescope/customercompliance; BQ RLS/IAM/edition contracts remain. [H5][H9] AWSDecember 24servicefeatureexceptions donotproveavailability/newcustomereligibility; A2Iworkforces andmaintenance aredifferentgates. [H6] No realPHI/BAAacceptancehere. Qualifiedprivacy/legalowners reviewjurisdiction/preview/tools/logs/regions; unknownHOLD.

### Q6: How validate business and TCO?

Approvedsynthetic/deidentifiedtests coverpack/units/contractperiods/duplicateinvoices/returns/corrections/currency/partialapprovals/roles/citations/protection/cache/export. Separate net/candidateaccrual/ERPpayable/settlement, notmodelprobabilities. Quote data/history/parser/index/AI/governance/CMK/regions/review/audits/overlap. Synthetic A8400+50N/B18400+30N crosses500thousandsupportunits/33400 each, not rebates/taxes/prices/P95.

## 🧭 Architecture, decision tree and sequence

Restricted ERP/channel facts and approved contractversions → silver keys/units → gold net/accrual/payable → scoped SQL/RAG → finance/legalreview; authority separate.

```mermaid
flowchart TD
 A[Channelcontracts/rebates] --> P[Commercialpurpose/fields]
 P --> C[Qualifiedprivacy/legal/coverage]
 C --> V{Sources/contracts/readsapproved?}
 V -->|No| H[HOLD keepprotection]
 V -->|Yes| S[Keys/units/currency/versions]
 S --> G[Goldnet/accrual/payable]
 G --> R[ScopedSQL/RAG/citations]
 R --> F[Independentfinance/legalreview]
 F --> N[ERPapproval/receipt noautopayment]
```

```mermaid
flowchart LR
 E[Invoices/credits] --> B[Restrictedbronze]
 C[Approvedcontracts] --> B
 D[Channelreturns] --> B
 B --> S[Silverkeys/periods]
 S --> G[Goldnet/accrual/payable]
 G --> A[ScopedSQL/RAG]
 A --> R[Finance/legalreview]
 I[Classification/policies] -.-> B
 I -.-> A
 R --> P[ERPauthority]
 P --> N[No AIclinical/legal/payment]
```

```mermaid
sequenceDiagram
 participant O as Commercialowner
 participant D as Datapipeline
 participant A as ReadonlyAI
 participant R as Finance/legal
 O-->>D: Approvedfacts/contracts
 D-->>A: Gold/rights/citations orHOLD
 A-->>R: Facts/ambiguities
 R->>R: Contract/eligibility/approval
 R-->>O: ApprovedERPprocedure
 Note over O,R: Citations/BAA donotapprovepayments
```

![Pharma commerce: contracts, facts, accruals and payables](enterprise-data-ai-20261226/pharma-channel-rebate-contracts/architecture.en.svg)

**Purpose/privacy, coverage, facts/contracts, candidates/payables, AI andapproval differ. UnknownHOLD.**

## 📊 Platform and architecture decision matrix

| Composition | Facts/documents | Coverage | Rights/limits | PoC | TCO |
| --- | --- | --- | --- | --- | --- |
| Fabric/Azure [H1][H2][H7] | Gold/contracts/RAG | Purview/audits | Agent/RLS/consumers | Versions/protection | CU/BI/parse/AI |
| Databricks [H3] | Delta/UC/docs | AWSprofile/BAA | Cloud/preview limits | Workspaces/rights | Compute/profile/index |
| Snowflake [H4][H8] | Gold/stages/Cortex | Edition/BAA/feature | Policy/writecontext | Roles/contracts | Storage/credits/AI |
| Google [H5][H9] | BQ/docs/RAG | BAAproducts/footnotes | RLS/IAM/consumer | Actualfeatures/regions | Query/index/AI |
| AWS [H6] | Lakehouse/docs/KB | Eligibleexceptions | Availability/IAM/ACL | Newcustomer/retention | Storage/AI/review |

Notlegal/clinical/rebate/HIPAAcertification rankings.U.S.scope/nativefeatures/customers/commercialpurpose differ.

## 🧪 Workload scale, TCO crossover and seven-card report

Synthetic USD/month:Nthousandcontract-supportunits.A8400+50N/B18400+30N. Cross500/33400 each, notrebates/taxes/APIprices.

`A = 8400 + volume × 50; B = 18400 + volume × 30`

| Thousand contract-maintenance units N | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
| 100 | 13,400 | 21,400 |
| 500 | 33,400 | 33,400 |
| 1,000 | 58,400 | 48,400 |

Synthetic contract-support crossover: **500** thousand contract-maintenance units. 500 isbudgetarithmetic, notlegal/nativeeligibility.

No patients/PHI/realcontracts/invoices/actions. Coverage/roles/rights/parser/RAG/P95 needapprovedcustomerchecks.


## 🛠️ Presales and production checklist

- [ ] Scopepurpose/classification/minimumfields
- [ ] RealPII/PHIlinkages review
- [ ] Contracts/keys/units/currency/periods
- [ ] Net/accrual/payable/settled separate
- [ ] Currentrights/docs/AI/caches
- [ ] Cloud/API/region/BAA/footnotes
- [ ] Eligible notavailability
- [ ] Protection/retention/exports
- [ ] Finance/legal/receipts independent
- [ ] Quote governance/parser/review/overlap

### Daily capability radar (verified vs unverified)

FreshDecember 23AWSprofile, GoogleDecember 10/AWSDecember 24footnotes, FabricNovember 24responsibilities. [H3–H7] OlderMicrosoftbackgroundnotfeaturecertification. No December 26/27launch/benchmark.

### Sources / 来源

- **[H1] [Microsoft HIPAA background](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us)** — Freshretrievalbutpageupdated2024:UScoveredentity/BAA/sharedresponsibility,notHHSapprovedCSPcertification. Backgroundonly—notfreshservice/featurecoverage.; accessed 2026-12-27.
- **[H2] [Microsoft audit scope reference](https://learn.microsoft.com/en-us/azure/compliance/offerings/cloud-services-in-audit-scope)** — Freshretrievalof2024pointer tocurrentcertificates/auditappendices;fullSTP/currentfeatureaudit notaccessed. Do notmarkallFabric/AIservices HIPAA-qualified.; accessed 2026-12-27.
- **[H3] [Databricks AWS HIPAA](https://docs.databricks.com/aws/en/security/privacy/hipaa)** — FreshDecember23:BAA/compliancesecurityprofile/workspace andsupportedpreview/regions;customer inputfields mayleaveboundary;AWSscope notallclouds/legaladvice.; accessed 2026-12-27.
- **[H4] [Snowflake editions](https://docs.snowflake.com/en/user-guide/intro-editions)** — Fresh:BusinessCritical/PHI/BAA andeditionfeatures;notallCortexfeatures/regions/customerapplication certified orallcommercialdatamustbePHI.; accessed 2026-12-27.
- **[H5] [Google HIPAA](https://docs.cloud.google.com/docs/security/compliance/hipaa)** — Freshfullfetch:sharedresponsibility/BAA,listupdatedDecember10,productfootnotes/featureconditions. Infrastructure scope notallAIfeatures orcustomerlegalqualification.; accessed 2026-12-27.
- **[H6] [AWS HIPAA eligible reference](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/)** — FreshlistDecember24:eligiblefeatureswithlistedexceptions/sharedresponsibility;generaleligibilitynotavailability/newcustomerqualification. A2Iworkforceexceptions distinctfrommaintenance.; accessed 2026-12-27.
- **[H7] [Fabric Purview governance](https://learn.microsoft.com/en-us/fabric/governance/microsoft-purview-fabric)** — FreshNovember24:OneLakegovernance andPurviewprotection/DLP/audit/agentscope,protectedexportpathssupportedonly;notblanketlegalcertificate orallcopyremoval.; accessed 2026-12-27.
- **[H8] [Snowflake row policies](https://docs.snowflake.com/en/user-guide/security-row-intro)** — Fresh:queryrowvisibility/policyownermappingtables,currentcontext;doesn'tpreventallinserts/visibleupdates/deletes. Notcommercialpaymentauthority.; accessed 2026-12-27.
- **[H9] [BigQuery RLS](https://docs.cloud.google.com/bigquery/docs/row-level-security-intro)** — Fresh:rowpolicies/grantees/currentidentityplusdataset/table/columncontrols,edition/contextseparate. Notfullhistory/export/contractprivacycertification.; accessed 2026-12-27.
- **[H10] [Azure Content Understanding](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/overview)** — Freshtypedextract/classify/generate andAPIversion/region differences;contractfield/groundingnotlegalinterpretation orinvoice/credit-note approval.; accessed 2026-12-27.
- **[H11] [Fabric Data Agent](https://learn.microsoft.com/en-us/fabric/data-science/concept-data-agent)** — Freshstructured/currentuser/read-only,notdocumentparsing orERPpaymentauthority;separateRAG/agent/consumerboundaries.; accessed 2026-12-27.

> For pharma commerce/procurement/finance/Data+AI/privacy/legal. Public/synthetic, noPHI/contracts/payments. AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
