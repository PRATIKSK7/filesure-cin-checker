# Validation Specification — Indian CIN & LLPIN Checker

**Document Status:** Phase 2.2 Audited Specification (Pre-Implementation)  
**Scope:** Browser-local structural parsing and reference-table validation for Indian Corporate Identification Numbers (**CIN**) and domestic Limited Liability Partnership Identification Numbers (**LLPIN**).

---

## 1. What This Tool Cannot Verify (Compliance & Technical Boundaries)

This application performs **offline format and reference-table inspection only**. It **cannot** and **does not** verify any of the following:

1. **Legal Existence or Registration:** A `VALID_FORMAT` result never proves that a company or LLP is registered with the Ministry of Corporate Affairs (MCA). Format validity reflects syntactic and reference-table conformance only.
2. **Entity Status:** Cannot determine whether an entity is `Active`, `Strike Off`, `Under Liquidation`, `Amalgamated`, `Dissolved`, or `Inactive for e-filing`.
3. **No Cryptographic or Mathematical Checksum:** Neither Indian CINs nor LLPINs contain a check digit (unlike GSTIN or PAN/Aadhaar Verhoeff checksums). A mistyped digit in the registration serial or industry code can still pass as `VALID_FORMAT`.
4. **Cross-Entity Consistency:** Cannot verify whether a CIN matches a specific company name, registered office address, current listing status on NSE/BSE, or current business activity.
5. **Live MCA Master Data:** Official existence and status verification requires querying MCA's Master Data service (`https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html`).
6. **LLPIN Metadata Inference:** An LLPIN is a sequential registry identifier and encodes **no** state/ROC jurisdiction, incorporation year, listing status, industry code, or company classification. All such fields must remain `null` (`—` / Not applicable) for LLPINs.

---

## 2. Five Final Policy Decisions

All rules across this specification strictly adhere to these five settled policies:

1. **Lowercase Input Policy:**
   - Uppercase normalization is permitted during internal normalization.
   - `rawInput` must always be preserved untouched; never silently mutate the displayed original identifier.
   - Record an informational note (`LOWERCASE_NORMALIZED`, severity `INFO`).
   - Lowercase input alone **never** downgrades a result to `CHECK`; an otherwise valid lowercase CIN/LLPIN remains `VALID_FORMAT`.
2. **State/ROC Codes Evidence Policy:**
   - Distinguish **MCA-documented state/UT abbreviations** (used in MCA statistical/reporting bulletins and the CDM portal) from **codes with credible evidence of actual CIN issuance**. Do not assume an MCA statistical abbreviation automatically proves CIN issuance at positions `[6..7]`.
   - Current codes with credible CIN issuance evidence remain `VALID_FORMAT`.
   - Confirmed secondary-source-supported historical CIN codes (`OR`, `UR`, `TG`, `DD`, `DN`) remain `VALID_FORMAT` with an `INFO` note (`CIN_HISTORICAL_STATE_CODE`).
   - MCA-documented abbreviations and secondary aliases whose actual/consistent CIN issuance remains unverified (`CG`, `UK`, `UA`, `DH`, `LA`, `LD`, `LH`) produce `CHECK` (`WARNING`: `CIN_UNVERIFIED_STATE_CODE`), never `INVALID`.
   - Any other unrecognized 2-letter alphabetic `[A-Z]{2}` state code produces `CHECK` (`WARNING`: `CIN_UNRECOGNIZED_STATE_CODE`), never `INVALID`.
3. **Batch Duplicate Policy:**
   - The **first occurrence** of a normalized identifier retains its individual validation status (`VALID_FORMAT`, `CHECK`, or `INVALID`).
   - **Subsequent occurrences** (2nd, 3rd, etc.) are downgraded to `CHECK` with `BATCH_DUPLICATE_IDENTIFIER` warning, **unless already `INVALID`** (`INVALID` rows remain `INVALID`).
   - Duplicate metadata (`isDuplicate`, `duplicateCount`, `occurrenceIndex`) is exposed separately on **all** occurrences (including the 1st) to support UI filtering and auditing.
4. **NIC Industry Code Policy:**
   - Embed verified two-digit division-level reference descriptions from MoSPI's NIC-2008 publication (`nic_2008_17apr09.pdf`) and documented NIC-2004 historical divisions.
   - Malformed non-numeric industry segments (`![0-9]{5}`) are `INVALID`.
   - Numeric 5-digit codes that are `00000` or have an unrecognized 2-digit division produce `CHECK` (`WARNING`), never `INVALID`.
   - Acknowledge MoSPI's publication of **NIC-2025** (6-digit structure, November 2025), and explicitly **do not assume** NIC-2025 is used in 5-digit MCA CIN issuance.
5. **Synthetic Samples Policy:**
   - Any built-in `"Load Sample"` preset must contain **synthetic structural test patterns only**, explicitly labeled in the UI as synthetic format test cases—never actual or fabricated registered company records.

---

## 3. Source-Evidence Audit Table

Each rule or claim used by this specification is audited individually below. Secondary blogs/compliance portals alone never qualify a claim as officially verified, and MCA statistical state tables do not prove CIN positional issuance rules.

**Evidence Classifications:**
- **Officially Supported:** Directly established by a primary Government of India / statutory URL (`mca.gov.in`, `mcacdm.nic.in`, `mospi.gov.in`, `pib.gov.in`, `indiacode.nic.in`, `data.gov.in`, `microdata.gov.in`).
- **Secondary-Source Supported:** Consistently documented across CA/CS/legal compliance references and empirical registry mirrors, but lacking a direct official MCA grammar PDF establishing the exact CIN/LLPIN rule.
- **Unverified:** Lacks sufficient official or consistent empirical proof for CIN issuance.
- **Engineering Assumption:** Deterministic software design boundary or UX tolerance rule (not an official MCA rule).
- **Out of Scope:** Explicitly excluded from domestic CIN/LLPIN format validation.

| # | Claim Audited | Classification | Official Source URL (If Found) | What Official Source Establishes (vs. Gap) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **21-character CIN structure & 6 positional segments** (`[LU]`, 5-digit NIC, 2-char State, 4-digit Year, 3-char Class, 6-digit ROC serial) | **Officially Supported (Existence & Statutory Use)** + **Secondary-Source Supported (Positional Grammar)** | `https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html`<br>`https://www.indiacode.nic.in`<br>`https://www.data.gov.in` | MCA portal confirms 21-char CIN Master Data lookup; Companies Act 2013 Sec. 12(3)(c) mandates printing CIN; `data.gov.in` MCA Company Master Data datasets expose live 21-char CINs alongside State, Category, Listing, and Date fields. **Gap:** No single public MCA PDF documents the exact byte-offset grammar. |
| **2** | **12 Company Classification codes** (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `ULL`, `ULT`, `GAP`, `GAT`) | **Secondary-Source Supported** *(with statutory entity backing)* | `https://www.indiacode.nic.in`<br>`https://www.data.gov.in` | Companies Act 2013 defines underlying legal categories (e.g., Sec. 2(62) OPC, Sec. 2(68) Private, Sec. 2(71) Public, Sec. 2(45) Govt., Sec. 8 Non-Profit, Sec. 2(92) Unlimited); `data.gov.in` MCA datasets show empirical codes. **Gap:** No official MCA public document guarantees these 12 codes are an exhaustive closed set—hence unrecognized `[A-Z]{3}` codes must be `CHECK`, not `INVALID`. |
| **3** | **MCA-documented State/UT abbreviations vs. CIN issuance codes** (`CG`, `UK`, `DH`, `LA`, `LD`, `TS`, etc.) | **Officially Supported (MCA Statistical/CDM Abbreviations)** / **Secondary-Source Supported (CIN Usage)** / **Unverified (CIN Issuance for `CG`, `UK`, `DH`, `LA`, `LD`, `LH`, `UA`)** | `https://www.mca.gov.in/bin/dms/getdocument?mds=ufb472J7Xw4%252BNuStNOdCTQ%253D%253D&type=open`<br>`https://mcacdm.nic.in`<br>`https://www.mca.gov.in`<br>`https://www.data.gov.in` | MCA's *Monthly Information Bulletin on Corporate Sector* PDF and the MCA Corporate Data Management (`mcacdm.nic.in`) portal establish MCA-standardized 2-letter statistical/reporting abbreviations for states/UTs (including `CG`, `UK`, `DH`, `LA`, `LD`, `TS`). `mca.gov.in` and `data.gov.in` establish RoC jurisdictions and company records. **Gap:** Statistical/CDM state abbreviations are **not** a CIN grammar spec—for example, `CG` and `UK` appear in MCA statistical tables while issued CINs historically use `CT` and `UT`/`UR`. Therefore, codes lacking established CIN issuance (`CG`, `UK`, `UA`, `DH`, `LA`, `LD`, `LH`) must produce `CHECK`, not `VALID_FORMAT` or `INVALID`. |
| **4** | **Telangana (`TS`/`TG`), Odisha (`OD`/`OR`), Uttarakhand (`UT`/`UR`), Merged UTs (`DD`/`DN`/`DH`), Ladakh (`LA`/`LH`) & Lakshadweep (`LD`)** | **Secondary-Source Supported** (`TS`, `TG`, `OD`, `OR`, `UT`, `UR`, `DD`, `DN`) / **Officially Supported (Reporting Only) & Unverified for CIN Issuance** (`DH`, `LA`, `LD`, `UK`, `CG`) | `https://www.mca.gov.in/bin/dms/getdocument?mds=ufb472J7Xw4%252BNuStNOdCTQ%253D%253D&type=open`<br>`https://mcacdm.nic.in`<br>`https://www.mca.gov.in` | MCA Bulletin / CDM reports document `TS`, `DH`, `LA`, `LD`, `CG`, `UK` as state/UT reporting abbreviations. **Gap:** No official MCA circular URL establishes exact CIN transition rules (`TG`→`TS`, `OR`→`OD`, `UR`→`UT`), post-merger `DH` vs `DD`/`DN`, or consistent `LA`/`LH`/`LD` CIN issuance. Historical `TG`, `OR`, `UR`, `DD`, `DN` have credible secondary/empirical CIN support (`VALID_FORMAT` + `INFO`); `CG`, `UK`, `UA`, `DH`, `LA`, `LD`, `LH` remain `CHECK`. |
| **5** | **NIC-2004 & NIC-2008 coexistence in CINs; NIC-2025 status** | **Officially Supported (NIC Standards)** + **Secondary-Source Supported (MCA CIN NIC-2004/2008 usage)** | `https://www.mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf`<br>`https://nicfinder.mospi.gov.in/`<br>`https://microdata.gov.in/`<br>`https://www.pib.gov.in/PressReleasePage.aspx?PRID=2191142` | MoSPI PDF establishes NIC-2008's 5-digit hierarchy (2-digit Division to 5-digit Sub-class). `microdata.gov.in` & `nicfinder.mospi.gov.in` document NIC-2004 & NIC-2008. PIB `PRID=2191142` establishes MoSPI released 6-digit **NIC-2025** in Nov 2025 (UN ISIC Rev. 5). **Gap:** Neither MoSPI nor MCA states that 5-digit CINs use NIC-2025; retention of NIC-2004 in older CINs is secondary/empirically supported. |
| **6** | **1857 historical registration & pre-1857 lower bound** | **Secondary-Source Supported** (1857 examples) / **Engineering Assumption** (`< 1857` warning floor) | *None found on primary MCA/IndiaCode URLs for CIN year bounds* | Secondary corporate registries document 1857-incorporated Indian companies on MCA. `< 1857` as a boundary is an engineering assumption—therefore numeric years `< 1857` emit `CHECK` rather than `INVALID`. |
| **7** | **Future-year validation rule (`year > currentYear`)** | **Engineering Assumption** (temporal logic) | `https://www.mca.gov.in` | MCA assigns CINs upon incorporation; an incorporation year strictly greater than the actual dynamic current calendar year (`new Date().getFullYear()`) cannot reflect an already-issued registration (subject to client clock accuracy). |
| **8** | **OPC incorporation-year consistency (`OPC` + `year < 2014`)** | **Officially Supported (Statutory Origin)** + **Unverified (Conversion CIN behavior)** | `https://www.indiacode.nic.in` | Companies Act, 2013 (Sec. 2(62)) introduced One Person Company (implemented 2014). **Gap:** Official MCA behavior on whether a pre-2014 private company converting to OPC retains its historical incorporation year in its CIN is unverified—hence `OPC` with `year < 2014` must emit `CHECK`, not `INVALID`. |
| **9** | **Canonical LLPIN structure (`AAA-1234`) & unhyphenated (`AAA1234`) variants** | **Officially Supported (Existence & Form FiLLiP)** + **Secondary-Source Supported (`AAA-1234`)** + **Engineering Assumption (`AAA1234` normalization)** | `https://www.mca.gov.in/content/mca/global/en/mca/llp-e-filing.html`<br>`https://www.indiacode.nic.in/handle/123456789/2023?view_type=search&col=` | LLP Act, 2008 and MCA LLP e-filing portal establish statutory LLP registration via Form FiLLiP and LLPIN issuance. **Gap:** No public MCA PDF specifies `[A-Z]{3}-[0-9]{4}` or unhyphenated input tolerance. Unhyphenated `AAA1234` normalization to `AAA-1234` (`CHECK`) is an engineering assumption. |
| **10** | **FCRN / FLLPIN identification & out-of-scope handling** | **Officially Supported (Existence & Form 27)** + **Unverified (Exact Grammar)** + **Out of Scope** | `https://www.mca.gov.in/content/mca/global/en/mca/llp-e-filing.html` | MCA LLP portal confirms Foreign LLP filings (Form 27 / FLLPIN). **Gap:** No official MCA regex specification exists publicly for all FCRN/FLLPIN formats. Handled strictly as **Out of Scope** (`INVALID` when matching the documented narrow heuristic `^F-?[0-9]{4,6}$`). |
| **11** | **All-zero serials (`000000` CIN / `0000` LLPIN)** | **Engineering Assumption** | *None found on primary MCA URLs* | Sequential registry counters typically begin at `1`; no official MCA document proves `000000` or `0000` cannot appear in legacy/test data—hence emitted as `CHECK`, never `INVALID`. |

---

## 4. Three-State Validation Outcome Model & Precedence

Every non-blank input line resolves to one of three mutually exclusive statuses:

| Status | Internal Enum | Meaning | Diagnostic Composition |
| :--- | :--- | :--- | :--- |
| **Valid format** | `VALID_FORMAT` | Passes structural parsing and all confirmed reference/consistency checks. May include benign `INFO` notes (e.g., lowercase uppercased, invisible/leading-trailing NBSP stripped, confirmed historical state code, 1857–1912 year). | `0` Errors, `0` Warnings |
| **Check** | `CHECK` | Passes structural character-class checks, but triggers one or more warnings (internal whitespace stripped, unhyphenated LLPIN normalized, unconfirmed/unrecognized reference code, historical/cross-field anomaly, or 2nd+ batch duplicate). | `0` Errors, `>= 1` Warnings |
| **Invalid** | `INVALID` | Fails mandatory structural length, character-class syntax, temporal future-year constraint, or matches the out-of-scope foreign identifier heuristic. | `>= 1` Errors |

**Precedence:** `ERROR` (`INVALID`) > `WARNING` (`CHECK`) > `INFO` / Clean (`VALID_FORMAT`).

---

## 5. Architecture Boundary: Normalization vs. Structural Parsing vs. Reference Validation

The engine enforces strict three-stage separation and **preserves three distinct representations** on every result record:
- `rawInput`: Exact untouched line from the user (always preserved for display and audit).
- `normalizedInput`: Deterministically normalized string used for parsing and duplicate matching.
- `parsedSegments`: Raw positional tokens extracted by the parser (or `null` if structural slicing is impossible).

### 5.1 Stage 1 — Input Normalization Rules (Exact Diagnostic Mapping)

Normalization operates on each raw line in the following exact order, while preserving `lineNumber` (1-indexed) and `rawInput`:

1. **BOM & Zero-Width Formatting Characters (`\uFEFF`, `\u200B`–`\u200D`, `\u2060`):**
   - Strip everywhere in the line.
   - **Diagnostic:** Emits **`INFO`** (`INVISIBLE_WHITESPACE_STRIPPED`). Does **not** downgrade `VALID_FORMAT`.
2. **Non-Breaking Space (`\u00A0` NBSP) & Leading/Trailing Standard ASCII Whitespace (`' '`, `'\t'`):**
   - Convert `\u00A0` to standard ASCII space `' '`, then `trim()` leading and trailing ASCII whitespace.
   - If the line is now empty (`length === 0`), skip it from validation rows and increment `blankLinesSkipped`.
   - **Diagnostic for leading/trailing standard ASCII whitespace (`' '`, `'\t'`):** **No diagnostic** (standard copy-paste trimming).
   - **Diagnostic if `\u00A0` NBSP was removed at leading/trailing positions** (and no internal whitespace remains): Emits **`INFO`** (`INVISIBLE_WHITESPACE_STRIPPED`). Does **not** downgrade `VALID_FORMAT`.
3. **Internal ASCII Spaces & Tabs (including internal `\u00A0` converted to space):**
   - Strip internal spaces/tabs (`/[ \t]+/g` → `''`).
   - **Diagnostic:** Emits **`WARNING`** (`INPUT_WHITESPACE_CLEANED`) → **`CHECK`**, because official MCA identifiers never contain internal whitespace.
   - *(Note: For LLPINs copied with spaces around the hyphen like `AAA - 1234`, stripping internal spaces yields `AAA-1234` and emits `INPUT_WHITESPACE_CLEANED` → `CHECK`.)*
4. **Arbitrary Punctuation / Characters:**
   - **Strict Rule:** Never silently remove punctuation or non-whitespace characters (`.`, `,`, `/`, `_`, `;`, extra `-`, etc.). Leave them intact in `normalizedInput` so structural parsing rejects them visibly as `INVALID`.
5. **Lowercase ASCII Letters (`a–z`):**
   - Uppercase via `.toUpperCase()`.
   - **Diagnostic:** Emits **`INFO`** (`LOWERCASE_NORMALIZED`) whenever any lowercase ASCII letter was converted. Lowercase alone **never** downgrades `VALID_FORMAT`.

| Normalization Action | Severity | Resulting Status Impact | Diagnostic Code |
| :--- | :--- | :--- | :--- |
| Leading/trailing standard ASCII whitespace (`' '`, `'\t'`) trimmed | None | None (`VALID_FORMAT` preserved) | *(No diagnostic)* |
| BOM (`\uFEFF`), zero-width chars (`\u200B`–`\u200D`, `\u2060`), or leading/trailing NBSP (`\u00A0`) removed | `INFO` | None (`VALID_FORMAT` preserved) | `INVISIBLE_WHITESPACE_STRIPPED` |
| Lowercase ASCII letters (`a–z`) converted to uppercase | `INFO` | None (`VALID_FORMAT` preserved) | `LOWERCASE_NORMALIZED` |
| Internal ASCII spaces, internal tabs, or internal NBSP (`\u00A0`) removed | `WARNING` | Downgrades to `CHECK` (unless `ERROR` present) | `INPUT_WHITESPACE_CLEANED` |
| Arbitrary punctuation / symbols | Not removed | Fails structural check → `INVALID` | *(Structural error in Stage 2/3)* |

### 5.2 Stage 2 — Candidate Classification Precedence & Structural Parsing

Classification runs on `normalizedInput` in **strict top-to-bottom order**. A valid CIN can never enter an LLPIN branch, and a valid LLPIN can never enter a CIN branch:

1. **Foreign Identifier Heuristic (Strict, Narrow):**
   - **Condition:** `^F-?[0-9]{4,6}$`
   - **Action:** Do not broaden beyond this documented heuristic. Classify as `identifierType = 'UNKNOWN'` and emit `ERROR` (`FOREIGN_ENTITY_OUT_OF_SCOPE` → `INVALID`).
2. **Canonical LLPIN:**
   - **Condition:** `^([A-Z]{3})-([0-9]{4})$`
   - **Action:** Route to `llpinParser`. Classify as `identifierType = 'LLPIN'`, extract `{ prefix, registrationNumber, hadHyphen: true }`, canonical form `AAA-1234`.
3. **Unhyphenated LLPIN:**
   - **Condition:** `^([A-Z]{3})([0-9]{4})$`
   - **Action:** Route to `llpinParser`. Classify as `identifierType = 'LLPIN'`, extract `{ prefix, registrationNumber, hadHyphen: false }`, canonical form `AAA-1234`.
4. **CIN-like Candidate:**
   - **Condition:** `normalizedInput.length === 21` OR (`normalizedInput.length >= 16 && normalizedInput.length <= 25 && /^[LU][0-9]/.test(normalizedInput)`) OR (`normalizedInput.length >= 18 && normalizedInput.length <= 24 && /^[A-Z0-9]{18,24}$/.test(normalizedInput) && /[0-9]{4}[A-Z]{3}[0-9]{4,}/.test(normalizedInput)`)
   - **Action:** Route to `cinParser`, classify as `identifierType = 'CIN'`:
     - If `length !== 21` → emit `ERROR` (`CIN_INVALID_LENGTH` → `INVALID`), `parsedSegments = null`.
     - If `length === 21` → slice purely by index without reference-table judgment:
       - `listingStatus`: `slice(0, 1)`
       - `industryCode`: `slice(1, 6)`
       - `stateCode`: `slice(6, 8)`
       - `incorporationYear`: `slice(8, 12)`
       - `companyClassification`: `slice(12, 15)`
       - `registrationNumber`: `slice(15, 21)`
5. **Malformed LLPIN-like Candidate:**
   - **Condition:** `(normalizedInput.includes('-') && normalizedInput.length >= 5 && normalizedInput.length <= 10)` OR `/^[A-Z]{2,4}-?[0-9]{3,5}$/.test(normalizedInput)` OR `(normalizedInput.length === 7 && /^[A-Z0-9]{7}$/.test(normalizedInput))`
   - **Action:** Classify as `identifierType = 'LLPIN'`, `parsedSegments = null`, emit `ERROR` (`LLPIN_INVALID_FORMAT` → `INVALID`).
6. **Unknown Identifier (Fallback):**
   - **Condition:** Any remaining `normalizedInput` (e.g., PAN, GSTIN, random words, arbitrary short/long tokens).
   - **Action:** Classify as `identifierType = 'UNKNOWN'`, `parsedSegments = null`, emit `ERROR` (`UNKNOWN_IDENTIFIER_FORMAT` → `INVALID`).

### 5.3 Stage 3 — Reference-Table & Semantic Validation Rules

Structural syntax (`ERROR` → `INVALID`) is strictly separated from reference-table lookups (`WARNING` → `CHECK` unless invalidity is proven):

#### CIN Rules
1. **Listing Status (`[0]`):** Must be `'L'` or `'U'`. Otherwise → `ERROR` (`CIN_INVALID_LISTING_STATUS`).
2. **Industry Code (`[1..5]`):**
   - Must match `^[0-9]{5}$`. Otherwise → `ERROR` (`CIN_INVALID_INDUSTRY_FORMAT`).
   - If `'00000'` → `WARNING` (`CIN_PLACEHOLDER_INDUSTRY_CODE`) → `CHECK`.
   - Else check 2-digit prefix (`[1..2]`) against MoSPI NIC-2008 & documented NIC-2004 2-digit Divisions:
     - Present → attach division label (`VALID_FORMAT`).
     - Absent → `WARNING` (`CIN_UNRECOGNIZED_NIC_DIVISION`) → `CHECK` (never `INVALID`).
3. **State / UT Code (`[6..7]`):**
   - Must match `^[A-Z]{2}$`. Otherwise → `ERROR` (`CIN_INVALID_STATE_FORMAT`).
   - **Category A — Current Codes with Credible CIN Issuance Evidence (`VALID_FORMAT`):**
     `AN, AP, AR, AS, BR, CH, CT, DL, GA, GJ, HP, HR, JH, JK, KA, KL, MH, ML, MN, MP, MZ, NL, OD, PB, PY, RJ, SK, TN, TR, TS, UP, UT, WB`.
   - **Category B — Secondary-Source-Supported Historical CIN Codes (`VALID_FORMAT` + `INFO` `CIN_HISTORICAL_STATE_CODE`):**
     `OR` (Odisha legacy; modern `OD`), `UR` (Uttarakhand legacy; modern `UT`), `TG` (Telangana initial; modern `TS`), `DD` (Daman & Diu historical), `DN` (Dadra & Nagar Haveli historical).
   - **Category C — MCA-Documented Abbreviations & Secondary Aliases Unverified for Consistent CIN Issuance (`WARNING` `CIN_UNVERIFIED_STATE_CODE` → `CHECK`):**
     `CG` (MCA statistical/CDM abbreviation for Chhattisgarh; CINs use `CT`), `UK` (MCA statistical/CDM abbreviation for Uttarakhand; CINs use `UT`/`UR`), `DH` (MCA statistical/CDM abbreviation for Dadra & Nagar Haveli and Daman & Diu), `LA` (MCA statistical/CDM abbreviation for Ladakh), `LD` (MCA statistical/CDM abbreviation for Lakshadweep; CIN issuance insufficiently established via official CIN spec), `LH` (secondary-cited Ladakh CIN variant), `UA` (secondary-cited Uttaranchal alias).
   - **Category D — Any other `[A-Z]{2}` code (`WARNING` `CIN_UNRECOGNIZED_STATE_CODE` → `CHECK`):**
     Never automatically `INVALID`, because MCA has no published closed CIN state-code enum.
4. **Incorporation Year (`[8..11]`):**
   - Must match `^[0-9]{4}$`. Otherwise → `ERROR` (`CIN_INVALID_YEAR_FORMAT`).
   - Dynamically compute `currentYear = new Date().getFullYear()` at validation time (never hardcode a year).
   - If `year > currentYear` → `ERROR` (`CIN_FUTURE_YEAR`).
   - If `year < 1857` → `WARNING` (`CIN_PRE_1857_OR_ANOMALOUS_YEAR`) → `CHECK`.
   - If `year >= 1857 && year <= 1912` → `INFO` (`CIN_PRE_1913_HISTORICAL_YEAR`); remains `VALID_FORMAT`.
5. **Company Classification (`[12..14]`):**
   - Must match `^[A-Z]{3}$`. Otherwise → `ERROR` (`CIN_INVALID_CLASS_FORMAT`).
   - If in documented 12 codes (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `ULL`, `ULT`, `GAP`, `GAT`) → attach label (`VALID_FORMAT`).
   - Any other `[A-Z]{3}` → `WARNING` (`CIN_UNRECOGNIZED_CLASSIFICATION`) → `CHECK` (not `INVALID`).
6. **Registration Number (`[15..20]`):**
   - Must match `^[0-9]{6}$`. Otherwise → `ERROR` (`CIN_INVALID_REG_NUMBER`).
   - If `'000000'` → `WARNING` (`CIN_ZERO_REGISTRATION_NUMBER`) → `CHECK`.
7. **Cross-Segment Consistency Checks (Always `WARNING` → `CHECK`):**
   - `companyClassification === 'OPC' && year < 2014` → `CIN_OPC_PRE_2014`.
   - `listingStatus === 'L' && ['PTC', 'OPC', 'ULT'].includes(companyClassification)` → `CIN_LISTED_PRIVATE_CLASS`.

#### LLPIN Rules
1. **Hyphen Normalization:** If `hadHyphen === false` → `WARNING` (`LLPIN_HYPHEN_NORMALIZED`) → `CHECK` (normalized output uses `AAA-1234`).
2. **Zero Sequence:** If `registrationNumber === '0000'` → `WARNING` (`LLPIN_ZERO_SEQUENCE`) → `CHECK`.
3. **Strict Non-Inference:** `listingStatus`, `stateCode`, `incorporationYear`, `companyClassification`, and `industryCode` must all be `null`.

### 5.4 Stage 4 — Batch Duplicate Evaluation
1. Group non-blank rows by `normalizedInput` (for LLPINs, canonical `AAA-1234`).
2. On all rows sharing a `normalizedInput` with count `> 1`, set `isDuplicate = true`, `duplicateCount = count`, and `occurrenceIndex = 1..count`.
3. On rows where `occurrenceIndex >= 2` **and** current status is not `INVALID`, emit `WARNING` (`BATCH_DUPLICATE_IDENTIFIER`) → status becomes `CHECK`.
4. First occurrences (`occurrenceIndex === 1`) and `INVALID` rows retain their Stage 1–3 status.

---

## 6. Final Consistent Validation Decision Table

| Stage | Rule / Condition | Diagnostic Code | Severity | Resulting Row Status |
| :--- | :--- | :--- | :--- | :--- |
| Stage 2 | Foreign pattern matches `^F-?[0-9]{4,6}$` | `FOREIGN_ENTITY_OUT_OF_SCOPE` | `ERROR` | `INVALID` |
| Stage 2 | Does not match CIN-like or LLPIN-like structure | `UNKNOWN_IDENTIFIER_FORMAT` | `ERROR` | `INVALID` |
| Stage 2 | CIN-like candidate with `normalizedInput.length !== 21` | `CIN_INVALID_LENGTH` | `ERROR` | `INVALID` |
| Stage 2 | Malformed LLPIN-like candidate failing `^[A-Z]{3}-?[0-9]{4}$` | `LLPIN_INVALID_FORMAT` | `ERROR` | `INVALID` |
| Stage 3 | CIN `[0]` not in `{L, U}` | `CIN_INVALID_LISTING_STATUS` | `ERROR` | `INVALID` |
| Stage 3 | CIN `[1..5]` not 5 digits | `CIN_INVALID_INDUSTRY_FORMAT` | `ERROR` | `INVALID` |
| Stage 3 | CIN `[6..7]` not 2 ASCII letters | `CIN_INVALID_STATE_FORMAT` | `ERROR` | `INVALID` |
| Stage 3 | CIN `[8..11]` not 4 digits | `CIN_INVALID_YEAR_FORMAT` | `ERROR` | `INVALID` |
| Stage 3 | CIN `[8..11]` numeric year `> new Date().getFullYear()` | `CIN_FUTURE_YEAR` | `ERROR` | `INVALID` |
| Stage 3 | CIN `[12..14]` not 3 ASCII letters | `CIN_INVALID_CLASS_FORMAT` | `ERROR` | `INVALID` |
| Stage 3 | CIN `[15..20]` not 6 digits | `CIN_INVALID_REG_NUMBER` | `ERROR` | `INVALID` |
| Stage 1 | Internal ASCII spaces, tabs, or internal NBSP stripped | `INPUT_WHITESPACE_CLEANED` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 2/3 | Unhyphenated LLPIN (`AAA1234`) normalized to `AAA-1234` | `LLPIN_HYPHEN_NORMALIZED` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | LLPIN digits `0000` | `LLPIN_ZERO_SEQUENCE` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | CIN industry `00000` | `CIN_PLACEHOLDER_INDUSTRY_CODE` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | CIN 2-digit NIC division absent from NIC-2008 & NIC-2004 tables | `CIN_UNRECOGNIZED_NIC_DIVISION` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | CIN state in unverified MCA-abbr/secondary list (`CG, UK, UA, DH, LA, LD, LH`) | `CIN_UNVERIFIED_STATE_CODE` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | CIN `[A-Z]{2}` state not in any documented list | `CIN_UNRECOGNIZED_STATE_CODE` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | CIN year `< 1857` | `CIN_PRE_1857_OR_ANOMALOUS_YEAR` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | CIN `[A-Z]{3}` class not in documented 12 codes | `CIN_UNRECOGNIZED_CLASSIFICATION` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | CIN `OPC` with year `< 2014` | `CIN_OPC_PRE_2014` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | CIN `L` with `PTC`, `OPC`, or `ULT` | `CIN_LISTED_PRIVATE_CLASS` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 3 | CIN serial `000000` | `CIN_ZERO_REGISTRATION_NUMBER` | `WARNING` | `CHECK` (unless `ERROR`) |
| Stage 4 | 2nd+ occurrence of `normalizedInput` in batch (non-`INVALID` row) | `BATCH_DUPLICATE_IDENTIFIER` | `WARNING` | `CHECK` |
| Stage 1 | Leading/trailing ASCII spaces/tabs trimmed | *(None)* | None | **`VALID_FORMAT`** (if clean) |
| Stage 1 | BOM, zero-width chars, or leading/trailing NBSP stripped | `INVISIBLE_WHITESPACE_STRIPPED` | `INFO` | **`VALID_FORMAT`** (if clean) |
| Stage 1 | Lowercase ASCII letters uppercased | `LOWERCASE_NORMALIZED` | `INFO` | **`VALID_FORMAT`** (if clean) |
| Stage 3 | Confirmed historical state code (`OR, UR, TG, DD, DN`) | `CIN_HISTORICAL_STATE_CODE` | `INFO` | **`VALID_FORMAT`** (if clean) |
| Stage 3 | Historical incorporation year `1857..1912` | `CIN_PRE_1913_HISTORICAL_YEAR` | `INFO` | **`VALID_FORMAT`** (if clean) |
| All | 1st occurrence passing all structural & reference checks | *(None / `INFO` only)* | None / `INFO` | **`VALID_FORMAT`** |

---

## 7. Final Consistent Diagnostic Catalog

### 7.1 Errors (`severity: 'ERROR'` → Status `INVALID`)

| Code | Stage & Target | Trigger Condition | User-Facing Message |
| :--- | :--- | :--- | :--- |
| `FOREIGN_ENTITY_OUT_OF_SCOPE` | Stage 2 / General | Matches `^F-?[0-9]{4,6}$` | Foreign entity identifiers (FCRN/FLLPIN) are outside domestic CIN/LLPIN format scope. |
| `UNKNOWN_IDENTIFIER_FORMAT` | Stage 2 / General | Fails all CIN-like and LLPIN-like rules | Identifier does not match the 21-character CIN or AAA-1234 LLPIN format. |
| `CIN_INVALID_LENGTH` | Stage 2 / CIN | CIN-like candidate with `normalizedInput.length !== 21` | A CIN must be exactly 21 characters (found N). |
| `LLPIN_INVALID_FORMAT` | Stage 2 / LLPIN | LLPIN-like candidate fails `^[A-Z]{3}-?[0-9]{4}$` | Domestic LLPIN must follow `AAA-1234` (3 letters, hyphen, 4 digits). |
| `CIN_INVALID_LISTING_STATUS` | Stage 3 / CIN[0] | Character 1 is not `L` or `U` | Listing status (position 1) must be `L` (Listed) or `U` (Unlisted). |
| `CIN_INVALID_INDUSTRY_FORMAT` | Stage 3 / CIN[1..5] | Positions 2–6 are not 5 ASCII digits | Industry code (positions 2–6) must be 5 numeric digits. |
| `CIN_INVALID_STATE_FORMAT` | Stage 3 / CIN[6..7] | Positions 7–8 are not 2 ASCII letters | State/UT code (positions 7–8) must be 2 alphabetic letters. |
| `CIN_INVALID_YEAR_FORMAT` | Stage 3 / CIN[8..11] | Positions 9–12 are not 4 ASCII digits | Incorporation year (positions 9–12) must be 4 numeric digits. |
| `CIN_FUTURE_YEAR` | Stage 3 / CIN[8..11] | Parsed year `> new Date().getFullYear()` | Incorporation year cannot exceed the current calendar year (based on local system clock). |
| `CIN_INVALID_CLASS_FORMAT` | Stage 3 / CIN[12..14] | Positions 13–15 are not 3 ASCII letters | Company classification (positions 13–15) must be 3 alphabetic letters. |
| `CIN_INVALID_REG_NUMBER` | Stage 3 / CIN[15..20] | Positions 16–21 are not 6 ASCII digits | ROC registration number (positions 16–21) must be 6 numeric digits. |

### 7.2 Warnings (`severity: 'WARNING'` → Status `CHECK`, if no `ERROR`)

| Code | Stage & Target | Trigger Condition | User-Facing Message |
| :--- | :--- | :--- | :--- |
| `INPUT_WHITESPACE_CLEANED` | Stage 1 / Input | Internal ASCII spaces, tabs, or internal NBSP stripped | Internal whitespace was removed during normalization; verify source formatting. |
| `LLPIN_HYPHEN_NORMALIZED` | Stage 2–3 / LLPIN | Valid `AAA1234` supplied without canonical hyphen | Missing hyphen in LLPIN was normalized to canonical `AAA-1234` format. |
| `LLPIN_ZERO_SEQUENCE` | Stage 3 / LLPIN | Registration digits are `0000` | Sequential digits `0000` are atypical for LLPIN issuance; verify against MCA records. |
| `CIN_PLACEHOLDER_INDUSTRY_CODE` | Stage 3 / CIN[1..5] | Industry code is `00000` | `00000` is not a MoSPI NIC activity code; may be a legacy MCA migration placeholder. |
| `CIN_UNRECOGNIZED_NIC_DIVISION` | Stage 3 / CIN[1..2] | 2-digit NIC division not found in NIC-2008 or documented NIC-2004 divisions | 2-digit NIC division is unrecognized in standard NIC-2008/2004 tables; verify activity code. |
| `CIN_UNVERIFIED_STATE_CODE` | Stage 3 / CIN[6..7] | State code in `{CG, UK, UA, DH, LA, LD, LH}` | Code appears in MCA statistical tables or secondary aliases, but consistent CIN issuance is unverified; verify against MCA Master Data. |
| `CIN_UNRECOGNIZED_STATE_CODE` | Stage 3 / CIN[6..7] | `[A-Z]{2}` not in current, historical, or MCA-abbreviated lists | Unrecognized 2-letter state/UT code; verify against MCA Master Data. |
| `CIN_PRE_1857_OR_ANOMALOUS_YEAR` | Stage 3 / CIN[8..11] | Numeric year `< 1857` | Incorporation year predates the 1857 Joint Stock Companies Act; verify for typo. |
| `CIN_UNRECOGNIZED_CLASSIFICATION` | Stage 3 / CIN[12..14] | `[A-Z]{3}` not in the 12 documented MCA classification codes | Unrecognized 3-letter classification code; verify against MCA Master Data. |
| `CIN_OPC_PRE_2014` | Stage 3 / CIN[8..14] | Class is `OPC` and year `< 2014` | One Person Company (`OPC`) was introduced under the Companies Act, 2013 (effective 2014); verify if converted from an older entity. |
| `CIN_LISTED_PRIVATE_CLASS` | Stage 3 / CIN[0,12..14] | Listing is `L` with `PTC`, `OPC`, or `ULT` | Listed flag `L` paired with private/OPC classification; verify if debt-listed or typo. |
| `CIN_ZERO_REGISTRATION_NUMBER` | Stage 3 / CIN[15..20] | Registration number is `000000` | Serial `000000` is atypical for ROC sequential numbering; verify against MCA records. |
| `BATCH_DUPLICATE_IDENTIFIER` | Stage 4 / Batch | 2nd+ occurrence of `normalizedInput` in batch (unless already `INVALID`) | Duplicate identifier (occurrence #N of M in this batch). |

### 7.3 Informational Notes (`severity: 'INFO'` → Does NOT downgrade `VALID_FORMAT`)

| Code | Stage & Target | Trigger Condition | User-Facing Message |
| :--- | :--- | :--- | :--- |
| `INVISIBLE_WHITESPACE_STRIPPED` | Stage 1 / Input | BOM, zero-width chars, or leading/trailing NBSP stripped | Invisible formatting characters were removed during normalization; original input preserved. |
| `LOWERCASE_NORMALIZED` | Stage 1 / Input | Trimmed input contained lowercase ASCII letters | Lowercase letters were normalized to uppercase; original input preserved. |
| `CIN_HISTORICAL_STATE_CODE` | Stage 3 / CIN[6..7] | State code in `{OR, UR, TG, DD, DN}` | Uses a historical/transitional MCA CIN state/UT code (e.g., `OR` for Odisha, `UR` for Uttarakhand, `TG` for Telangana, `DD`/`DN` for Daman & Diu / Dadra & Nagar Haveli). |
| `CIN_PRE_1913_HISTORICAL_YEAR` | Stage 3 / CIN[8..11] | Year between `1857` and `1912` inclusive | Historical incorporation under pre-1913 Indian Companies Act legislation. |

---

## 8. Unresolved Assumptions List

The following items cannot be settled purely from public static MCA documentation and remain conservatively modeled (using `CHECK` rather than `INVALID` wherever uncertainty exists):

1. **Exhaustiveness of the 12 Company Classification Codes:** No public official MCA enum specification proves that only those 12 3-letter codes exist across legacy migrations (mitigated by emitting `CHECK` for unknown `[A-Z]{3}`).
2. **Actual CIN Issuance for `LA`, `LD`, `LH`, `DH`, `CG`, `UK`, `UA`:** While MCA statistical bulletins and `mcacdm.nic.in` document `CG`, `UK`, `DH`, `LA`, and `LD` as state/UT abbreviations, official MCA circulars confirming their universal issuance at CIN positions `[6..7]` (versus `CT`, `UT`/`UR`, `DD`/`DN`, `JK`/`LH`, `KL`) were not found (mitigated by emitting `CHECK`).
3. **Complete Historical NIC-2004 / NIC-1998 Division Coverage:** While NIC-2008 is backed by MoSPI's official PDF, pre-2008 CINs may carry legacy NIC-1998/2004 divisions (mitigated by emitting `CHECK` on unrecognized 2-digit divisions).
4. **MCA Conversion Behavior for `OPC` Year:** Unverified whether every Private-to-OPC conversion preserves the pre-2014 incorporation year in the regenerated CIN (mitigated by emitting `CHECK`).
5. **Exact Format Variations of FCRN / FLLPIN:** MCA does not publish a public regex spec for foreign entity numbers; foreign detection uses the narrow heuristic `^F-?[0-9]{4,6}$` and marks matches out-of-scope (`INVALID`).
6. **Client System Clock Accuracy:** Future-year checks (`year > new Date().getFullYear()`) depend on the user's browser clock.
