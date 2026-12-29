# CIN Checker Project Plan (1)

**User:** Anonymous  
**Created:** 12/28/2026 19:19:25  
**Updated:** 12/29/2026 19:16:34  
**Exported:** 12/29/2026 21:34:16  
**Link:** [https://chatgpt.com/c/6b3268e4-e360-83ec-9e43-9366b0102697](https://chatgpt.com/c/6b3268e4-e360-83ec-9e43-9366b0102697)  

## Prompt:
28/12/2026, 19:15:25

# Validation Specification — Indian CIN & LLPIN Checker

**Document Status:** Phase 2.1 Audited Specification (Pre-Implementation)  
**Scope:** Browser-local structural parsing and reference-table validation for Indian Corporate Identification Numbers (**CIN**) and domestic Limited Liability Partnership Identification Numbers (**LLPIN**).

---

## 1. What This Tool Cannot Verify (Compliance & Technical Boundaries)

This application performs **offline format and reference-table inspection only**. It **cannot** and **does not** verify any of the following:

1. **Legal Existence or Registration:** A `VALID_FORMAT` result never proves that a company or LLP is registered with the Ministry of Corporate Affairs (MCA). Format validity is strictly syntactic and reference-table conformance.
2. **Entity Status:** Cannot determine whether an entity is `Active`, `Strike Off`, `Under Liquidation`, `Amalgamated`, `Dissolved`, or `Inactive for e-filing`.
3. **No Cryptographic or Mathematical Checksum:** Neither Indian CINs nor LLPINs contain a check digit (unlike GSTIN or PAN/Aadhaar Verhoeff checksums). A single mistyped digit in the registration serial or industry code can still pass as `VALID_FORMAT`.
4. **Cross-Entity Consistency:** Cannot verify whether a CIN matches a specific company name, registered office address, current listing status on NSE/BSE, or current business activity.
5. **Live MCA Master Data:** Official existence and status verification requires querying MCA's Master Data service (`https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html`).
6. **LLPIN Metadata Inference:** An LLPIN is a sequential registry identifier and encodes **no** state/ROC jurisdiction, incorporation year, listing status, industry code, or company classification. All such fields must remain `null` (`—` / Not applicable) for LLPINs.

---

## 2. Five Final Policy Decisions

All rules across this specification strictly adhere to the following five settled policies:

1. **Lowercase Input Policy:**
   - Uppercase normalization is permitted during internal normalization.
   - `rawInput` must always be preserved untouched; never silently mutate the displayed original identifier.
   - Record a non-fatal informational normalization note (`LOWERCASE_NORMALIZED`).
   - Lowercase input alone **never** downgrades a result to `CHECK`; an otherwise valid lowercase CIN/LLPIN remains `VALID_FORMAT`.
2. **Legacy & Ambiguous State/ROC Codes Policy:**
   - Accept as `VALID_FORMAT` only current and historical codes supported by credible evidence of actual MCA CIN usage, attaching an informational note for confirmed historical codes (`OR`, `UR`, `TG`, `DD`, `DN`).
   - Flag unconfirmed aliases (`CG`, `UK`, `UA`, `DH`, `LH`) and any other unrecognized 2-letter alphabetic `[A-Z]{2}` state codes as `CHECK` (`WARNING`), not `INVALID`.
   - Do not claim any state code table is "officially verified" without direct official MCA documentation.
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
   - Any built-in `"Load Sample"` preset must contain **synthetic structural test patterns only** (e.g., `U74900MH2018PTC000001`-style test patterns), explicitly labeled in the UI as synthetic format test cases—never actual or fabricated registered company records.

---

## 3. Source-Evidence Audit Table

Each rule or claim used by this specification is audited individually below. Secondary blogs/compliance portals alone never qualify a claim as officially verified.

**Evidence Classifications:**
- **Officially Supported:** Directly established by a primary Government of India / statutory URL (`mca.gov.in`, `mospi.gov.in`, `pib.gov.in`, `indiacode.nic.in`, `data.gov.in`).
- **Secondary-Source Supported:** Consistently documented across CA/CS/legal compliance references and empirical registry usage, but lacking a direct official MCA specification PDF/page establishing the exact rule.
- **Unverified:** Lacks reliable primary or consistent secondary confirmation of actual MCA CIN/LLPIN issuance.
- **Engineering Assumption:** Deterministic software design boundary or UX tolerance rule (not an official MCA rule).
- **Out of Scope:** Explicitly excluded from domestic CIN/LLPIN format validation.

| # | Claim Audited | Classification | Official Source URL (If Found) | What Official Source Establishes (vs. Gap) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **21-character CIN structure & 6 positional segments** (`[LU]`, 5-digit NIC, 2-char State, 4-digit Year, 3-char Class, 6-digit ROC serial) | **Officially Supported (Existence & Statutory Use)** + **Secondary-Source Supported (Positional Grammar)** | `https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html`<br>`https://www.indiacode.nic.in`<br>`https://www.data.gov.in` | MCA portal confirms 21-char CIN Master Data lookup; Companies Act 2013 Sec. 12(3)(c) mandates printing CIN; `data.gov.in` MCA Company Master Data datasets expose live 21-char CINs alongside State, Category, Listing, and Date fields. **Gap:** No single public MCA PDF documents the exact byte-offset grammar. |
| **2** | **12 Company Classification codes** (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `ULL`, `ULT`, `GAP`, `GAT`) | **Secondary-Source Supported** *(with statutory entity backing)* | `https://www.indiacode.nic.in`<br>`https://www.data.gov.in` | Companies Act 2013 defines underlying legal categories (e.g., Sec. 2(62) OPC, Sec. 2(68) Private, Sec. 2(71) Public, Sec. 2(45) Govt., Sec. 8 Non-Profit, Sec. 2(92) Unlimited); `data.gov.in` MCA datasets show empirical codes. **Gap:** No official MCA public document guarantees these 12 codes are an exhaustive closed set—hence unrecognized `[A-Z]{3}` codes must be `CHECK`, not `INVALID`. |
| **3** | **Current & historical State/ROC 2-letter codes** | **Secondary-Source Supported** (for standard & documented historical codes) / **Unverified** (for `CG`, `UK`, `UA`, `DH`, `LH`) | `https://www.mca.gov.in`<br>`https://www.data.gov.in` | `mca.gov.in` establishes ROC jurisdictions and `data.gov.in` publishes RoC-wise Master Data. **Gap:** MCA does not publish an official canonical 2-letter CIN state-code enum. Unrecognized `[A-Z]{2}` codes must therefore produce `CHECK`, not `INVALID`. |
| **4** | **Telangana (`TS`/`TG`), Odisha (`OD`/`OR`), Uttarakhand (`UT`/`UR`), Merged UTs (`DD`/`DN`/`DH`)** | **Secondary-Source Supported** (`TS`, `TG`, `OD`, `OR`, `UT`, `UR`, `DD`, `DN`) / **Unverified** (`DH`, `UK`, `UA`) | `https://www.mca.gov.in` | MCA administers ROCs across reorganized states/UTs. **Gap:** No official MCA circular URL was found documenting the exact CIN transition dates or `DH` usage. Historical `TG`, `OR`, `UR`, `DD`, `DN` have credible secondary/empirical support (`VALID_FORMAT` + historical note); `DH`, `CG`, `UK`, `UA`, `LH` are treated as unverified (`CHECK`). |
| **5** | **NIC-2004 & NIC-2008 coexistence in CINs; NIC-2025 status** | **Officially Supported (NIC Standards)** + **Secondary-Source Supported (MCA CIN NIC-2004/2008 usage)** | `https://www.mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf`<br>`https://nicfinder.mospi.gov.in/`<br>`https://microdata.gov.in/`<br>`https://www.pib.gov.in/PressReleasePage.aspx?PRID=2191142` | MoSPI PDF establishes NIC-2008's 5-digit hierarchy (2-digit Division to 5-digit Sub-class). `microdata.gov.in` & `nicfinder.mospi.gov.in` document NIC-2004 & NIC-2008. PIB `PRID=2191142` establishes MoSPI released 6-digit **NIC-2025** in Nov 2025 (UN ISIC Rev. 5). **Gap:** Neither MoSPI nor MCA states that 5-digit CINs use NIC-2025; retention of NIC-2004 in older CINs is secondary/empirically supported. |
| **6** | **1857 historical registration & proposed 1850 lower bound** | **Secondary-Source Supported** (1857 examples) / **Engineering Assumption** (1850 floor) | *None found on primary MCA/IndiaCode URLs for CIN year bounds* | Secondary corporate registries document 1857-incorporated Indian companies on MCA. `1850` as a hard cutoff is an engineering assumption—therefore years `< 1857` (other than non-numeric) should emit `CHECK` rather than `INVALID`. |
| **7** | **Future-year validation rule (`year > currentYear`)** | **Engineering Assumption** (temporal logic) | `https://www.mca.gov.in` | MCA assigns CINs upon incorporation; an incorporation year strictly greater than the actual dynamic current calendar year (`new Date().getFullYear()`) cannot reflect an already-issued registration (subject to client clock accuracy). |
| **8** | **OPC incorporation-year consistency (`OPC` + `year < 2014`)** | **Officially Supported (Statutory Origin)** + **Engineering Assumption / Unverified (Conversion CIN behavior)** | `https://www.indiacode.nic.in` | Companies Act, 2013 (Sec. 2(62)) introduced One Person Company (implemented 2014). **Gap:** Official MCA behavior on whether a pre-2014 private company converting to OPC retains its historical incorporation year in its CIN is unverified—hence `OPC` with `year < 2014` must emit `CHECK`, not `INVALID`. |
| **9** | **Canonical LLPIN structure (`AAA-1234`) & unhyphenated (`AAA1234`) variants** | **Officially Supported (Existence & Form FiLLiP)** + **Secondary-Source Supported (`AAA-1234`)** + **Engineering Assumption (`AAA1234` normalization)** | `https://www.mca.gov.in/content/mca/global/en/mca/llp-e-filing.html`<br>`https://www.indiacode.nic.in/handle/123456789/2023?view_type=search&col=` | LLP Act, 2008 and MCA LLP e-filing portal establish statutory LLP registration via Form FiLLiP and LLPIN issuance. **Gap:** No public MCA PDF specifies `[A-Z]{3}-[0-9]{4}` or unhyphenated input tolerance. Unhyphenated `AAA1234` normalization to `AAA-1234` (`CHECK`) is an engineering assumption. |
| **10** | **FCRN / FLLPIN identification & out-of-scope handling** | **Officially Supported (Existence & Form 27)** + **Unverified (Exact Grammar)** + **Out of Scope** | `https://www.mca.gov.in/content/mca/global/en/mca/llp-e-filing.html` | MCA LLP portal confirms Foreign LLP filings (Form 27 / FLLPIN). **Gap:** No official MCA regex specification exists publicly for all FCRN/FLLPIN formats. Handled strictly as **Out of Scope** (`INVALID` with explanatory diagnostic when foreign pattern is detected). |
| **11** | **All-zero serials (`000000` CIN / `0000` LLPIN)** | **Engineering Assumption** | *None found on primary MCA URLs* | Sequential registry counters typically begin at `1`; no official MCA document proves `000000` or `0000` cannot appear in legacy/test data—hence emitted as `CHECK`, never `INVALID`. |

---

## 4. Three-State Validation Outcome Model & Precedence

Every non-blank input line resolves to one of three mutually exclusive statuses:

| Status | Internal Enum | Meaning | Diagnostic Composition |
| :--- | :--- | :--- | :--- |
| **Valid format** | `VALID_FORMAT` | Passes structural parsing and all confirmed reference/consistency checks. May include benign `INFO` normalization notes (e.g., lowercase uppercased, confirmed historical state code). | `0` Errors, `0` Warnings |
| **Check** | `CHECK` | Passes structural character-class checks, but triggers one or more warnings (unconfirmed reference value, missing LLPIN hyphen, internal whitespace stripped, historical/cross-field anomaly, or 2nd+ batch duplicate). | `0` Errors, `>= 1` Warnings |
| **Invalid** | `INVALID` | Fails mandatory structural length, character-class syntax, temporal future-year constraint, or matches an out-of-scope foreign identifier pattern. | `>= 1` Errors |

**Precedence:** `ERROR` (`INVALID`) > `WARNING` (`CHECK`) > `INFO` / Clean (`VALID_FORMAT`).

---

## 5. Architecture Boundary: Normalization vs. Structural Parsing vs. Reference Validation

The engine enforces strict three-stage separation and **preserves three distinct representations** on every result record:
- `rawInput`: Exact untouched line from the user.
- `normalizedInput`: Deterministically normalized string used for parsing and duplicate matching.
- `parsedSegments`: Raw positional tokens extracted by the parser (or `null` if structural slicing is impossible).

### 5.1 Stage 1 — Input Normalization Rules
1. Preserve `lineNumber` (1-indexed) and exact `rawInput`.
2. Strip invisible Unicode formatting characters (`\uFEFF` BOM, `\u200B`–`\u200D` zero-width chars, `\u00A0` NBSP converted to space) and `trim()` leading/trailing whitespace.
3. Skip blank lines (`normalized.length === 0`), incrementing `blankLinesSkipped`.
4. Strip internal ASCII spaces **only** (recording `INPUT_WHITESPACE_CLEANED` → `WARNING` / `CHECK`).
   - **Strict Rule:** Never silently strip arbitrary punctuation (`.`, `,`, `/`, `_`, `;`, etc.). Leave non-space punctuation intact so malformed inputs fail structural validation visibly.
   - **Exception for LLPIN hyphen:** Internal spaces immediately around a single hyphen (e.g., `AAA - 1234`) collapse cleanly during space stripping; if the result is `AAA-1234` and original had internal spaces, `INPUT_WHITESPACE_CLEANED` (`CHECK`) is recorded.
5. Uppercase ASCII letters (`toUpperCase()`). If `rawTrimmed !== uppercased`, record `INFO` note `LOWERCASE_NORMALIZED` (does **not** trigger `CHECK`).

### 5.2 Stage 2 — Candidate Classification & Structural Parsing (Zero Reference-Table Logic)
- **Foreign Pattern Check (Heuristic Pre-Screen):** Matches `^F[0-9]{4,6}$` or `^F-[0-9]{4,6}$` → classify as `UNKNOWN` and emit `FOREIGN_ENTITY_OUT_OF_SCOPE` (`ERROR` / `INVALID`).
- **LLPIN Parser (`src/domain/parsers/llpinParser.ts`):**
  - Canonical pattern: `^([A-Z]{3})-([0-9]{4})$` → extracts `{ prefix, registrationNumber, hadHyphen: true }`, canonical form `AAA-1234`.
  - Unhyphenated variant: `^([A-Z]{3})([0-9]{4})$` → extracts `{ prefix, registrationNumber, hadHyphen: false }`, canonical form `AAA-1234`.
  - Malformed LLPIN-like candidate (contains hyphen with 6–9 alphanumeric chars, or 7-char `^[A-Z0-9]{7}$` not matching CIN) → fails structural LLPIN parse (`LLPIN_INVALID_FORMAT`).
- **CIN Parser (`src/domain/parsers/cinParser.ts`):**
  - Invoked when candidate is length 21 without hyphens, OR length 18–24 alphanumeric without hyphens (or starts with `L`/`U` followed by digits).
  - If `length !== 21` → fails structural length check (`CIN_INVALID_LENGTH`).
  - If `length === 21` → slices purely by index without judging validity:
    - `listingStatus`: `slice(0, 1)`
    - `industryCode`: `slice(1, 6)`
    - `stateCode`: `slice(6, 8)`
    - `incorporationYear`: `slice(8, 12)`
    - `companyClassification`: `slice(12, 15)`
    - `registrationNumber`: `slice(15, 21)`

### 5.3 Stage 3 — Reference-Table & Semantic Validation Rules
Structural syntax (`ERROR` / `INVALID`) is strictly separated from reference-table lookups (`WARNING` / `CHECK` unless invalidity is proven):

#### CIN Rules
1. **Listing Status (`[0]`):** Must be `'L'` or `'U'`. Anything else → `ERROR` (`CIN_INVALID_LISTING_STATUS`).
2. **Industry Code (`[1..5]`):**
   - Must match `^[0-9]{5}$`. Otherwise → `ERROR` (`CIN_INVALID_INDUSTRY_FORMAT`).
   - If `'00000'` → `WARNING` (`CIN_PLACEHOLDER_INDUSTRY_CODE`) → `CHECK`.
   - Else check 2-digit prefix (`[1..2]`) against verified MoSPI NIC-2008 & documented NIC-2004 2-digit Divisions:
     - Present → attach division label (`VALID_FORMAT`).
     - Absent → `WARNING` (`CIN_UNRECOGNIZED_NIC_DIVISION`) → `CHECK`.
3. **State / UT Code (`[6..7]`):**
   - Must match `^[A-Z]{2}$`. Otherwise → `ERROR` (`CIN_INVALID_STATE_FORMAT`).
   - **Confirmed Current Codes (`VALID_FORMAT`):** `AN, AP, AR, AS, BR, CH, CT, DL, GA, GJ, HP, HR, JH, JK, KA, KL, LA, LD, MH, ML, MN, MP, MZ, NL, OD, PB, PY, RJ, SK, TN, TR, TS, UP, UT, WB`.
   - **Confirmed Historical Codes (`VALID_FORMAT` + `INFO` note):** `OR` (Odisha legacy; modern `OD`), `UR` (Uttarakhand legacy; modern `UT`), `TG` (Telangana initial; modern `TS`), `DD` (Daman & Diu), `DN` (Dadra & Nagar Haveli).
   - **Unverified / Ambiguous Aliases (`WARNING` → `CHECK`):** `CG`, `UK`, `UA`, `DH`, `LH` (`CIN_AMBIGUOUS_STATE_CODE`).
   - **Any other `[A-Z]{2}` code (`WARNING` → `CHECK`):** `CIN_UNRECOGNIZED_STATE_CODE` (not `INVALID`, because MCA has no published closed enum).
4. **Incorporation Year (`[8..11]`):**
   - Must match `^[0-9]{4}$`. Otherwise → `ERROR` (`CIN_INVALID_YEAR_FORMAT`).
   - Let `currentYear = new Date().getFullYear()` (computed dynamically at evaluation time, never hardcoded).
   - If `year > currentYear` → `ERROR` (`CIN_FUTURE_YEAR`).
   - If `year < 1857` → `WARNING` (`CIN_PRE_1857_OR_ANOMALOUS_YEAR`) → `CHECK` (engineering assumption, not hard `INVALID`).
   - If `year >= 1857 && year <= 1912` → `INFO` note (pre-1913 Companies Act historical registration; remains `VALID_FORMAT`).
5. **Company Classification (`[12..14]`):**
   - Must match `^[A-Z]{3}$`. Otherwise → `ERROR` (`CIN_INVALID_CLASS_FORMAT`).
   - If in documented 12 codes (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `ULL`, `ULT`, `GAP`, `GAT`) → attach label (`VALID_FORMAT`).
   - Any other `[A-Z]{3}` → `WARNING` (`CIN_UNRECOGNIZED_CLASSIFICATION`) → `CHECK` (not `INVALID`, because the 12-code list is secondary-source supported rather than an official closed enum).
6. **Registration Number (`[15..20]`):**
   - Must match `^[0-9]{6}$`. Otherwise → `ERROR` (`CIN_INVALID_REG_NUMBER`).
   - If `'000000'` → `WARNING` (`CIN_ZERO_REGISTRATION_NUMBER`) → `CHECK`.
7. **Cross-Segment Consistency Checks (Always `WARNING` → `CHECK`):**
   - `companyClassification === 'OPC' && year < 2014` → `CIN_OPC_PRE_2014`.
   - `listingStatus === 'L' && ['PTC', 'OPC', 'ULT'].includes(companyClassification)` → `CIN_LISTED_PRIVATE_CLASS` (could reflect debt-listed private company or typo).

#### LLPIN Rules
1. **Format Check:** Must match `^[A-Z]{3}-?[0-9]{4}$` after space/invisible cleanup. Otherwise → `ERROR` (`LLPIN_INVALID_FORMAT`).
2. **Hyphen Normalization:** If `hadHyphen === false` → `WARNING` (`LLPIN_HYPHEN_NORMALIZED`) → `CHECK` (normalized output uses `AAA-1234`).
3. **Zero Sequence:** If `registrationNumber === '0000'` → `WARNING` (`LLPIN_ZERO_SEQUENCE`) → `CHECK`.
4. **Strict Non-Inference:** `listingStatus`, `stateCode`, `incorporationYear`, `companyClassification`, and `industryCode` must all be `null`.

---

## 6. Final Consistent Validation Decision Table

| Rule / Condition | Structural / Semantic Tier | Diagnostic Severity | Resulting Row Status |
| :--- | :--- | :--- | :--- |
| Foreign FCRN/FLLPIN pattern (`F` + 4–6 digits) | Out of Scope | `ERROR` | `INVALID` |
| Unrecognized length/shape (neither CIN-like nor LLPIN-like) | Structural | `ERROR` | `INVALID` |
| CIN normalized length `!== 21` (including unstripped non-space punctuation) | Structural | `ERROR` | `INVALID` |
| CIN `[0]` not in `{L, U}` | Structural | `ERROR` | `INVALID` |
| CIN `[1..5]` non-numeric, `[6..7]` non-alpha, `[8..11]` non-numeric, `[12..14]` non-alpha, `[15..20]` non-numeric | Structural | `ERROR` | `INVALID` |
| CIN incorporation year `> new Date().getFullYear()` | Temporal Logic | `ERROR` | `INVALID` |
| LLPIN candidate fails `[A-Z]{3}-?[0-9]{4}` | Structural | `ERROR` | `INVALID` |
| Internal ASCII spaces stripped during normalization | Normalization | `WARNING` | `CHECK` (unless `ERROR` present) |
| LLPIN valid without canonical hyphen (`AAA1234`) | Normalization | `WARNING` | `CHECK` (unless duplicate/error) |
| LLPIN sequence `0000` or CIN serial `000000` | Engineering Assumption | `WARNING` | `CHECK` |
| CIN industry `00000` or unrecognized 2-digit NIC division | Reference Table | `WARNING` | `CHECK` |
| CIN state `[A-Z]{2}` in unverified aliases (`CG, UK, UA, DH, LH`) or unrecognized | Reference Table | `WARNING` | `CHECK` |
| CIN class `[A-Z]{3}` unrecognized outside documented 12 codes | Reference Table | `WARNING` | `CHECK` |
| CIN year `< 1857` | Engineering Assumption | `WARNING` | `CHECK` |
| CIN `OPC` with year `< 2014`, or `L` with `PTC`/`OPC`/`ULT` | Cross-Segment | `WARNING` | `CHECK` |
| 2nd+ occurrence of identical `normalizedInput` in batch | Batch Duplicate | `WARNING` | `CHECK` (unless already `INVALID`) |
| Lowercase input normalized to uppercase (no other issues) | Normalization | `INFO` | **`VALID_FORMAT`** |
| Confirmed historical state code (`OR, UR, TG, DD, DN`) or 1857–1912 year (no other issues) | Reference Metadata | `INFO` | **`VALID_FORMAT`** |
| 1st occurrence of clean canonical CIN or `AAA-1234` LLPIN | All Checks Passed | None / `INFO` | **`VALID_FORMAT`** |

---

## 7. Final Consistent Diagnostic Catalog

### 7.1 Errors (`severity: 'ERROR'` → Status `INVALID`)

| Code | Target | Trigger Condition | User-Facing Message |
| :--- | :--- | :--- | :--- |
| `UNKNOWN_IDENTIFIER_FORMAT` | General | Does not match CIN-like or LLPIN-like structure | Identifier does not match the 21-character CIN or AAA-1234 LLPIN format. |
| `FOREIGN_ENTITY_OUT_OF_SCOPE` | General | Matches foreign registration heuristic (`^F-?[0-9]{4,6}$`) | Foreign entity identifiers (FCRN/FLLPIN) are outside domestic CIN/LLPIN format scope. |
| `CIN_INVALID_LENGTH` | CIN | CIN-like candidate length `!== 21` | A CIN must be exactly 21 characters (found N). |
| `CIN_INVALID_LISTING_STATUS` | CIN[0] | Character 1 is not `L` or `U` | Listing status (position 1) must be `L` (Listed) or `U` (Unlisted). |
| `CIN_INVALID_INDUSTRY_FORMAT` | CIN[1..5] | Positions 2–6 are not 5 ASCII digits | Industry code (positions 2–6) must be 5 numeric digits. |
| `CIN_INVALID_STATE_FORMAT` | CIN[6..7] | Positions 7–8 are not 2 ASCII letters | State/UT code (positions 7–8) must be 2 alphabetic letters. |
| `CIN_INVALID_YEAR_FORMAT` | CIN[8..11] | Positions 9–12 are not 4 ASCII digits | Incorporation year (positions 9–12) must be 4 numeric digits. |
| `CIN_FUTURE_YEAR` | CIN[8..11] | Parsed year `> new Date().getFullYear()` | Incorporation year cannot exceed the current calendar year (based on local system clock). |
| `CIN_INVALID_CLASS_FORMAT` | CIN[12..14] | Positions 13–15 are not 3 ASCII letters | Company classification (positions 13–15) must be 3 alphabetic letters. |
| `CIN_INVALID_REG_NUMBER` | CIN[15..20] | Positions 16–21 are not 6 ASCII digits | ROC registration number (positions 16–21) must be 6 numeric digits. |
| `LLPIN_INVALID_FORMAT` | LLPIN | LLPIN candidate fails `^[A-Z]{3}-?[0-9]{4}$` | Domestic LLPIN must follow `AAA-1234` (3 letters, hyphen, 4 digits). |

### 7.2 Warnings (`severity: 'WARNING'` → Status `CHECK`, if no `ERROR`)

| Code | Target | Trigger Condition | User-Facing Message |
| :--- | :--- | :--- | :--- |
| `INPUT_WHITESPACE_CLEANED` | Input | Internal ASCII spaces or invisible Unicode characters stripped | Internal whitespace or invisible characters were removed during normalization. |
| `LLPIN_HYPHEN_NORMALIZED` | LLPIN | Valid `AAA1234` supplied without canonical hyphen | Missing hyphen in LLPIN was normalized to canonical `AAA-1234` format. |
| `LLPIN_ZERO_SEQUENCE` | LLPIN | Registration digits are `0000` | Sequential digits `0000` are atypical for LLPIN issuance; verify against MCA records. |
| `CIN_PLACEHOLDER_INDUSTRY_CODE` | CIN[1..5] | Industry code is `00000` | `00000` is not a MoSPI NIC activity code; may be a legacy MCA migration placeholder. |
| `CIN_UNRECOGNIZED_NIC_DIVISION` | CIN[1..2] | 2-digit NIC division not found in NIC-2008 or documented NIC-2004 divisions | 2-digit NIC division is unrecognized in standard NIC-2008/2004 tables; verify activity code. |
| `CIN_AMBIGUOUS_STATE_CODE` | CIN[6..7] | State code is `CG`, `UK`, `UA`, `DH`, or `LH` | Uses an unconfirmed or ambiguous state/UT alias; verify exact MCA CIN state code. |
| `CIN_UNRECOGNIZED_STATE_CODE` | CIN[6..7] | `[A-Z]{2}` not in documented current, historical, or alias lists | Unrecognized 2-letter state/UT code; verify against MCA Master Data. |
| `CIN_PRE_1857_OR_ANOMALOUS_YEAR` | CIN[8..11] | Year `< 1857` | Incorporation year predates the 1857 Joint Stock Companies Act; verify for typo. |
| `CIN_UNRECOGNIZED_CLASSIFICATION` | CIN[12..14] | `[A-Z]{3}` not in the 12 documented MCA classification codes | Unrecognized 3-letter classification code; verify against MCA Master Data. |
| `CIN_OPC_PRE_2014` | CIN[8..14] | Class is `OPC` and year `< 2014` | One Person Company (`OPC`) was introduced under the Companies Act, 2013 (effective 2014); verify if converted from an older entity. |
| `CIN_LISTED_PRIVATE_CLASS` | CIN[0,12..14] | Listing is `L` with `PTC`, `OPC`, or `ULT` | Listed flag `L` paired with private/OPC classification; verify if debt-listed or typo. |
| `CIN_ZERO_REGISTRATION_NUMBER` | CIN[15..20] | Registration number is `000000` | Serial `000000` is atypical for ROC sequential numbering; verify against MCA records. |
| `BATCH_DUPLICATE_IDENTIFIER` | Batch | 2nd or subsequent occurrence of `normalizedInput` in batch | Duplicate identifier (occurrence #N in this batch). |

### 7.3 Informational Notes (`severity: 'INFO'` → Does NOT downgrade `VALID_FORMAT`)

| Code | Target | Trigger Condition | User-Facing Message |
| :--- | :--- | :--- | :--- |
| `LOWERCASE_NORMALIZED` | Input | Trimmed raw input contained lowercase ASCII letters | Lowercase letters were normalized to uppercase for validation; original input preserved. |
| `CIN_HISTORICAL_STATE_CODE` | CIN[6..7] | State code in `{OR, UR, TG, DD, DN}` | Uses a confirmed historical/transitional MCA state/UT code (e.g., `OR` for Odisha, `UR` for Uttarakhand, `TG` for Telangana). |
| `CIN_PRE_1913_HISTORICAL_YEAR` | CIN[8..11] | Year between `1857` and `1912` inclusive | Historical incorporation under pre-1913 Indian Companies Act legislation. |

---

## 8. Unresolved Assumptions List

The following items cannot be settled purely from public static MCA documentation and remain documented assumptions:

1. **Exhaustiveness of the 12 Company Classification Codes:** No public MCA enum specification proves that only those 12 3-letter codes exist across legacy 1956-era migrations (mitigated by emitting `CHECK` rather than `INVALID` for unknown `[A-Z]{3}`).
2. **Exact Cutoff Between `DH` vs `DN`/`DD` and `LA` Issuance:** Whether merged DNHDD uses `DH`, `DN`, or `DD` in newer CINs, and exact ROC issuance start for `LA` (Ladakh), remain unverified by an official MCA circular (`DH` and `LH` emit `CHECK`).
3. **Complete Historical NIC-2004 / NIC-1998 Division Coverage:** While NIC-2008 is backed by MoSPI's official PDF, pre-2008 CINs may carry legacy NIC-1998/2004 divisions (mitigated by emitting `CHECK` rather than `INVALID` on unrecognized 2-digit divisions).
4. **MCA Conversion Behavior for `OPC` Year:** Unverified whether every Private-to-OPC conversion preserves the pre-2014 incorporation year in the regenerated CIN (mitigated by `CHECK` rather than `INVALID`).
5. **Exact Format Variations of FCRN / FLLPIN:** MCA does not publish a public regex spec for foreign entity numbers (`F` + digits); foreign detection uses a conservative heuristic and marks them out-of-scope (`INVALID`).
6. **Client System Clock Accuracy:** Future-year checks (`year > currentYear`) depend on the user's browser clock (`new Date().getFullYear()`).

## Prompt:
28/12/2026, 19:19:24

Analyzed VALIDATION_SPECIFICATION.md:L1-245
Searched "https://www.mca.gov.in" "CG" "UK" "DH" "LA" "LD" "TS" state code OR "Monthly Information Bulletin" OR "Annual Report" PDF
Searched site:mca.gov.in "Monthly Information Bulletin" "State" "Abbreviations" OR "State/UT" PDF
Searched site:mca.gov.in "State-wise" "Companies" "CG" "UK" "DH" "LA" "LD" "TS" PDF
Searched "mca.gov.in/bin/dms/getdocument" "Monthly Information Bulletin" OR "Abbreviations" "State"
Searched "https://www.mca.gov.in" "Monthly Information Bulletin" URL "CG" OR "UK" OR "DH" OR "LA" OR "LD" OR "TS"
Searched "https://www.mca.gov.in" "Annual Report" "State" abbreviations OR "CIN" PDF URL
Searched "mcacdm.nic.in" "State" abbreviations "CG" "UK" "DH" "LA" "LD" "TS" OR "Monthly Information Bulletin"
Searched "LD20" OR "LD19" "PTC" CIN Lakshadweep ROC Ernakulam Kerala
Searched "LA202" "PTC" OR "JK202" Ladakh CIN ROC Jammu MCA
Searched "DH202" OR "DN20" OR "DD20" "PTC" CIN Dadra Daman ROC Goa
Searched "CG20" OR "CT20" "PTC" CIN Chhattisgarh "UK20" OR "UT20" Uttarakhand MCA
Edited VALIDATION_SPECIFICATION.md
Ran verify only spec document exists

I have completed the Phase 2.2 final evidence and consistency audit and updated [VALIDATION_SPECIFICATION.md](file:///Users/pratikskanoj/filesure-cin-checker/docs/VALIDATION_SPECIFICATION.md).

---

### 1. Exact Changes Made

- **Reconciled State/UT Code Evidence Across Sections 2, 3, 5.3, 6, 7, and 8:**
  - Distinguished **MCA-documented statistical/CDM abbreviations** (`CG`, `UK`, `DH`, `LA`, `LD`, `TS`) from **codes with credible evidence of actual CIN issuance** and **secondary-source-supported historical CIN codes**.
  - **Removed `LA` and `LD` from the confirmed current `VALID_FORMAT` CIN list** and moved `CG`, `UK`, `UA`, `DH`, `LA`, `LD`, and `LH` into `CIN_UNVERIFIED_STATE_CODE` (`WARNING` → `CHECK`), retaining `CHECK` wherever actual CIN issuance is not sufficiently established.
  - Preserved confirmed current CIN codes (33 codes) as `VALID_FORMAT`, confirmed secondary-supported historical CIN codes (`OR`, `UR`, `TG`, `DD`, `DN`) as `VALID_FORMAT` + `INFO` (`CIN_HISTORICAL_STATE_CODE`), and any other unrecognized `[A-Z]{2}` code as `CHECK` (`CIN_UNRECOGNIZED_STATE_CODE`), never `INVALID`.
- **Standardized Normalization & Diagnostic Mapping (Sections 5.1, 6, 7):**
  - Leading/trailing standard ASCII whitespace (`' '`, `'\t'`) trimmed → **No diagnostic**.
  - BOM (`\uFEFF`), zero-width chars (`\u200B`–`\u200D`, `\u2060`), and leading/trailing NBSP (`\u00A0`) stripped → **`INFO`** (`INVISIBLE_WHITESPACE_STRIPPED`).
  - Lowercase ASCII letters uppercased → **`INFO`** (`LOWERCASE_NORMALIZED`), never downgrading `VALID_FORMAT`.
  - Internal ASCII spaces, internal tabs, and internal NBSP stripped → **`WARNING`** (`INPUT_WHITESPACE_CLEANED` → `CHECK`).
  - Arbitrary punctuation/symbols are never silently stripped; `rawInput` is always preserved untouched.
- **Defined Explicit Deterministic Candidate Classification Precedence (Section 5.2):**
  1. Foreign identifier heuristic (`^F-?[0-9]{4,6}$` — kept strictly narrow) → `UNKNOWN` + `FOREIGN_ENTITY_OUT_OF_SCOPE` (`INVALID`).
  2. Canonical LLPIN (`^([A-Z]{3})-([0-9]{4})$`) → `LLPIN`.
  3. Unhyphenated LLPIN (`^([A-Z]{3})([0-9]{4})$`) → `LLPIN` (`LLPIN_HYPHEN_NORMALIZED` → `CHECK`).
  4. CIN-like candidate (length `21`, or length `16–25` matching `/^[LU][0-9]/`, or length `18–24` CIN-shaped alphanumeric) → `CIN` (segment parse or `CIN_INVALID_LENGTH`).
  5. Malformed LLPIN-like candidate (`5–10` chars with `-`, `/^[A-Z]{2,4}-?[0-9]{3,5}$/`, or `7`-char alphanumeric) → `LLPIN` (`LLPIN_INVALID_FORMAT` → `INVALID`).
  6. Unknown identifier fallback → `UNKNOWN` (`UNKNOWN_IDENTIFIER_FORMAT` → `INVALID`).
- **Completed Cross-Section Consistency Audit (Sections 5–7):**
  - Aligned every diagnostic's stage, target, trigger condition, severity, and resulting row status 1-to-1 between Section 5, the Decision Table (Section 6), and the Diagnostic Catalog (Section 7).
  - Replaced `CIN_AMBIGUOUS_STATE_CODE` with `CIN_UNVERIFIED_STATE_CODE` for clarity against `CIN_UNRECOGNIZED_STATE_CODE`.

---

### 2. Remaining Unverified Claims

1. **Consistent CIN Issuance for `LA`, `LD`, `LH`, `DH`, `CG`, `UK`, `UA`:** Official MCA reports document `CG`, `UK`, `DH`, `LA`, and `LD` as state/UT abbreviations, and secondary registry mirrors show isolated examples (`LD`, `LH`), but no official MCA CIN specification confirms consistent issuance at positions `[6..7]` — all 7 therefore emit `CHECK`.
2. **Closed Completeness of the 12 Company Classification Codes:** Secondary-source supported; unknown `[A-Z]{3}` codes conservatively emit `CHECK`.
3. **Public MCA Positional BNF / Regex PDF for CIN & LLPIN:** Existence, Master Data, and statutory mandates are officially established, while exact byte-offset grammar and unhyphenated `AAA1234` handling rely on secondary sources and engineering assumptions.
4. **Year `< 1857` Floor & All-Zero Serials (`000000` / `0000`):** Engineering assumptions conservatively handled as `CHECK`, never `INVALID`.
5. **Private-to-OPC Conversion CIN Year Behavior (`OPC` with `< 2014`):** Statutorily anchored in Companies Act, 2013, but conversion retention is unverified and handled as `CHECK`.
6. **Complete FCRN / FLLPIN Format Variations:** Form 27 / Foreign LLP presence on MCA is officially established, but exact regex variants are unverified and out of scope.

---

### 3. Official Source URLs Added or Retained

- **Added in Phase 2.2:**
  - `https://www.mca.gov.in/bin/dms/getdocument?mds=ufb472J7Xw4%252BNuStNOdCTQ%253D%253D&type=open` — MCA *Monthly Information Bulletin on the Corporate Sector* PDF (establishes MCA-standardized state/UT statistical reporting abbreviations such as `CG`, `UK`, `DH`, `LA`, `LD`, `TS`, without defining CIN `[6..7]` issuance rules).
  - `https://mcacdm.nic.in` — Official MCA Corporate Data Management (CDM) Portal (establishes state/UT reporting abbreviations in MCA corporate analytics dashboards, not a CIN positional grammar).
- **Retained from Phase 2.1:**
  - `https://www.mca.gov.in`
  - `https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html`
  - `https://www.mca.gov.in/content/mca/global/en/mca/llp-e-filing.html`
  - `https://www.indiacode.nic.in`
  - `https://www.indiacode.nic.in/handle/123456789/2023?view_type=search&col=`
  - `https://www.data.gov.in`
  - `https://www.mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf`
  - `https://nicfinder.mospi.gov.in/`
  - `https://microdata.gov.in/`
  - `https://www.pib.gov.in/PressReleasePage.aspx?PRID=2191142`

---

### 4. Decisions Still Requiring Approval

All major policy decisions are settled and consistent. Only confirm whether you approve proceeding to **Phase 3 (Implementation)** with the current specification as-is, specifically:
- Keeping `LA` and `LD` (alongside `CG`, `UK`, `UA`, `DH`, `LH`) under `CHECK` (`CIN_UNVERIFIED_STATE_CODE`), and
- Stripping BOM / zero-width chars / leading-or-trailing NBSP as `INFO` (`INVISIBLE_WHITESPACE_STRIPPED`) while flagging internal spaces / internal NBSP as `CHECK` (`INPUT_WHITESPACE_CLEANED`).

---

### 5. Confirmation of Output Restrictions

Verified via `ls -la && ls -la docs`: **no application files, configuration files, or dependencies were created, installed, or modified.** Only [VALIDATION_SPECIFICATION.md](file:///Users/pratikskanoj/filesure-cin-checker/docs/VALIDATION_SPECIFICATION.md) exists in the workspace. Waiting for your approval before starting Phase 3.

## Response:
28/12/2026, 19:19:30 · gpt-6

> **Approving with caveats**
>
> I’m approving Phase 2.2 as a solid design direction. Before implementation, I’m requiring evidence-tier labels for code lists, explicit handling of ambiguous formats, and tests proving normalization, override precedence, future-year checks, and audit output.
>
> **Approved with caveats**
>
> 
>
> Worked for 4s

I approve proceeding to Phase 3, with two safeguards.

**My decisions\:**

1. **Unverified state codes\:** Keep `LA`, `LD`, `LH`, `DH`, `CG`, `UK`, and `UA` as `CHECK`\. This is the safer approach.
2. **Whitespace normalization\:** Approve the distinction\:
   
   - Leading/trailing ASCII whitespace: trim without a diagnostic.
   - Leading/trailing BOM, zero-width characters and NBSP: strip with `INFO`\.
   - Internal spaces, tabs and NBSP: strip with `CHECK`\.
   - Punctuation: never silently remove it.
3. **Historical years and duplicates\:** Retain the existing policies from Phase 2.1.
4. **Reference-table wording\:** Do not describe secondary-source-supported state codes or classification codes as officially verified. The application must distinguish recognized references from proof of MCA registration.

Let's implement incrementally. **Phase 3.1 should establish the project foundation and domain engine, not build the entire interface at once.**

## Antigravity - Phase 3.1

**document: **

Proceed with **Phase 3.1: Project Foundation and Core Validation Engine** for FileSure CIN & LLPIN Checker.

The Phase 2.2 `docs/VALIDATION_SPECIFICATION.md` is approved as the implementation baseline. Read the entire specification before making changes.

### 1. Project setup

Initialize a production-quality frontend project using:

- React
- TypeScript (strict mode)
- Vite
- Tailwind CSS
- Lucide React
- Vitest for unit testing

Use the current stable, mutually compatible package versions.

Create a clean, maintainable structure separating domain logic, reference data, utilities, tests and UI.

Suggested structure:

```text
src/
  domain/
    types/
    normalizers/
    parsers/
    validators/
    references/
    engine/
  utils/
  components/
  hooks/
  styles/
  App.tsx
  main.tsx
tests/
  domain/
  normalizers/
docs/
  VALIDATION_SPECIFICATION.md
```

Adjust the structure if a better architecture is justified.

### 2. Implement the domain engine first

Implement pure TypeScript modules for:

- Input normalization
- Candidate classification
- CIN structural parsing
- LLPIN structural parsing
- CIN reference validation
- LLPIN validation
- Cross-segment consistency checks
- Duplicate detection
- Final status resolution

Keep all domain logic independent of React and browser UI components.

### 3. Mandatory data model

Every non-blank result must preserve:

- `rawInput`
- `normalizedInput`
- `lineNumber`
- `identifierType`
- `status`
- `parsedSegments`
- `diagnostics`
- `isDuplicate`
- `duplicateCount`
- `occurrenceIndex`

For LLPINs, all CIN-only metadata fields must remain `null`.

Use explicit TypeScript types and enums or equivalent discriminated unions. Do not use loosely typed `any`.

### 4. Strict implementation rules

Follow the approved specification exactly.

Important requirements:

- Never claim format validation proves MCA registration.
- Never invent official reference codes or classifications.
- Keep secondary-source-supported and unverified reference entries distinguishable in the code and documentation.
- Unknown alphabetic state and classification codes produce `CHECK`, not `INVALID`.
- Unknown numeric NIC divisions produce `CHECK`, not `INVALID`.
- Lowercase normalization alone must not downgrade a valid result.
- Preserve the original input without mutation.
- Do not silently remove punctuation.
- Future-year validation must use the dynamic system year.
- Preserve the agreed historical-code, duplicate and whitespace rules.
- Do not infer CIN metadata from LLPINs.
- Foreign identifier detection must use only the conservative heuristic documented in the specification.

### 5. Reference data

Create separate, maintainable reference files for:

- Current and historical state/UT codes
- Unverified state/UT aliases
- Company classification codes
- NIC-2004 and NIC-2008 division descriptions

Add evidence classification and source comments to reference entries wherever appropriate.

Do not fabricate missing descriptions or claim exhaustive official coverage.

### 6. Testing requirements

Write meaningful Vitest tests covering:

- Valid canonical CIN
- Valid canonical LLPIN
- Lowercase normalization
- Leading/trailing whitespace
- Internal whitespace
- Invisible Unicode characters
- Malformed lengths
- Invalid character positions
- Unknown state codes
- Historical state codes
- Unknown classification codes
- Unknown NIC divisions
- Future incorporation years
- Pre-1857 years
- OPC before 2014
- Zero registration sequences
- Unhyphenated LLPIN
- Foreign identifier heuristic
- Duplicate identifiers
- Preservation of original input
- LLPIN metadata remaining null

Include boundary and regression tests. Use synthetic identifiers only.

### 7. Performance

Design the batch engine to handle at least 5,000 identifiers efficiently. Avoid unnecessary repeated reference-table construction and quadratic duplicate detection.

Do not introduce Web Workers, virtualization or unnecessary dependencies at this stage.

### 8. Scope restrictions

For this phase:

- Build the project foundation and core domain engine.
- Do not build the complete dashboard or results interface.
- Do not implement deployment.
- Do not create fabricated real-company examples.
- Do not add live MCA API calls.
- Do not add backend services or databases.
- Do not create AI-chat export files yet.
- Preserve the approved validation specification unchanged unless a genuine implementation blocker requires clarification.

### 9. Completion report

When finished, provide:

1. Exact files created and modified.
2. Architecture and module responsibilities.
3. Implemented validation rules.
4. Reference-data evidence limitations.
5. Number of tests written and passed.
6. TypeScript and production build results.
7. Any unresolved issues or deviations from the specification.
8. Confirmation that all test identifiers are synthetic.

Run the tests, type checks and production build. Fix failures before reporting completion.

**Stop after Phase 3.1. Do not start UI development until I review the results and approve the next phase.**

**Next\:** Run this single prompt in Antigravity and share its completion report and any errors. I'll audit the implementation against the approved specification before we move to the interface.

## Prompt:
28/12/2026, 19:26:50

Searching "nic_2008_17apr09.pdf" OR "NIC 2008" all 2-digit divisions "01" "02" "03" ... "99" MoSPI
Searching "NIC 2004" 2 digit division list "01" to "99" MoSPI India
Searched NIC 2008 division 62 63 64 65 66 68 69 70 71 72 73 74 75 77 78 79 80 81 82 84 85 86 87 88 90 91 92 93 94 95 96 97 98 99 MoSPI
Searching NIC 2008 divisions 01 to 33 MoSPI India agriculture mining manufacturing
Searched NIC 2008 divisions 35 to 61 MoSPI India electricity construction wholesale retail transport accommodation
Searched NIC 2004 divisions 01 to 99 differences with NIC 2008 MoSPI India "Division 40" "Division 67" "Division 72"
Searched "Division 01" "Division 10" "Division 20" "Division 30" "Division 36" "Division 37" "Division 38" "Division 39" "NIC 2008" MoSPI
Searched "NIC 2004" "Division 50" "Division 51" "Division 52" "Division 60" "Division 63" "Division 71" "Division 74" MoSPI
Searched "Division 02" "Division 03" "Division 05" "Division 06" "Division 07" "Division 08" "Division 09" "NIC 2008" MoSPI
Searched "Division 11" "Division 12" "Division 13" "Division 14" "Division 15" "Division 16" "Division 17" "Division 18" "Division 19" "NIC 2008"
Searched "Division 21" "Division 22" "Division 23" "Division 24" "Division 25" "Division 26" "Division 27" "Division 28" "Division 29" "Division 31" "Division 32" "Division 33" "NIC 2008"
Created package.json
Ran install project dependencies · Exited with code 1
Ran install project dependencies
Created tsconfig.json
Created tsconfig.app.json
Created tsconfig.node.json
Created vite.config.ts
Created vitest.config.ts
Created index.html
Created index.css
Created main.tsx
Created App.tsx
Created identifier.ts
Created stateCodes.ts
Created companyClassifications.ts
Created nicDivisions.ts
Created inputNormalizer.ts
Created cinParser.ts
Created llpinParser.ts
Created classifier.ts
Created cinValidator.ts
Created llpinValidator.ts
Created validateBatch.ts
Created index.ts
Edited cinValidator.ts
Created inputNormalizer.test.ts
Created parsers.test.ts
Created validationEngine.test.ts
Created performance.test.ts
Ran run typecheck, tests, and build · Exited with code 1
Edited inputNormalizer.test.ts
Ran run typecheck, tests, and build

Phase 3.1 (**Project Foundation and Core Validation Engine**) is complete.

---

### 1. Exact Files Created and Modified

**Project Setup & Configuration:**
- [package.json](file:///Users/pratikskanoj/filesure-cin-checker/package.json) — React 19, TypeScript 5.8, Vite 7.3, Tailwind CSS 4.1 (`@tailwindcss/vite`), Lucide React, Vitest 3.2
- [tsconfig.json](file:///Users/pratikskanoj/filesure-cin-checker/tsconfig.json), [tsconfig.app.json](file:///Users/pratikskanoj/filesure-cin-checker/tsconfig.app.json), [tsconfig.node.json](file:///Users/pratikskanoj/filesure-cin-checker/tsconfig.node.json) (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noUnusedLocals`, `noUnusedParameters`)
- [vite.config.ts](file:///Users/pratikskanoj/filesure-cin-checker/vite.config.ts) & [vitest.config.ts](file:///Users/pratikskanoj/filesure-cin-checker/vitest.config.ts)
- [index.html](file:///Users/pratikskanoj/filesure-cin-checker/index.html), [index.css](file:///Users/pratikskanoj/filesure-cin-checker/src/styles/index.css), [main.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/main.tsx), [App.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/App.tsx) (minimal placeholder shell only)

**Domain Engine (`src/domain/`):**
- [identifier.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/types/identifier.ts) — Strict domain types, diagnostic codes, discriminated candidate/segment unions, result & batch summary models
- [stateCodes.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/references/stateCodes.ts) — Current CIN codes, confirmed historical CIN codes, and unverified MCA/secondary aliases
- [companyClassifications.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/references/companyClassifications.ts) — Documented 12 company classification codes and restricted listing set
- [nicDivisions.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/references/nicDivisions.ts) — NIC-2008 and legacy NIC-2004 2-digit division lookup table
- [inputNormalizer.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/normalizers/inputNormalizer.ts) — Line & batch normalization preserving `rawInput`
- [cinParser.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/parsers/cinParser.ts) — Pure positional 21-char CIN slicer
- [llpinParser.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/parsers/llpinParser.ts) — Pure canonical (`AAA-1234`) & unhyphenated (`AAA1234`) LLPIN parsers
- [classifier.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/parsers/classifier.ts) — Deterministic 6-step candidate classification precedence
- [cinValidator.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/validators/cinValidator.ts) — CIN segment, reference-table, dynamic year, and cross-segment rules
- [llpinValidator.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/validators/llpinValidator.ts) — LLPIN validation with strict CIN metadata non-inference
- [validateBatch.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/engine/validateBatch.ts) — Status resolution, O(N) duplicate detection, and summary aggregation
- [index.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/index.ts) — Public domain API barrel

**Vitest Suite (`tests/`):**
- [inputNormalizer.test.ts](file:///Users/pratikskanoj/filesure-cin-checker/tests/normalizers/inputNormalizer.test.ts)
- [parsers.test.ts](file:///Users/pratikskanoj/filesure-cin-checker/tests/domain/parsers.test.ts)
- [validationEngine.test.ts](file:///Users/pratikskanoj/filesure-cin-checker/tests/domain/validationEngine.test.ts)
- [performance.test.ts](file:///Users/pratikskanoj/filesure-cin-checker/tests/domain/performance.test.ts)

*(Note: [VALIDATION_SPECIFICATION.md](file:///Users/pratikskanoj/filesure-cin-checker/docs/VALIDATION_SPECIFICATION.md) was left untouched.)*

---

### 2. Architecture and Module Responsibilities

The domain layer is completely decoupled from React and browser APIs:
1. **Normalizers** (`normalizeLine`, `normalizeBatchInput`): Preserve `rawInput` and `lineNumber`, skip blank lines, emit diagnostics accurately for invisible chars, internal spaces, and lowercase letters without dropping arbitrary punctuation.
2. **Classifier & Parsers** (`classifyCandidate`, `parseCinSegments`, `parseCanonicalLlpin`, `parseUnhyphenatedLlpin`): Apply the 6-step precedence order and slice raw segments without reference-table logic.
3. **Reference Tables** (`stateCodes.ts`, `companyClassifications.ts`, `nicDivisions.ts`): Pre-constructed `ReadonlyMap`s with explicit `evidenceTier` metadata.
4. **Validators** (`validateCin`, `validateLlpin`): Evaluate syntax (`ERROR` → `INVALID`), reference lookups & cross-segment checks (`WARNING` → `CHECK`), and historical metadata (`INFO`).
5. **Batch Engine** (`validateBatch`, `validateSingleIdentifier`, `resolveValidationStatus`): Resolves status (`ERROR > WARNING > INFO/Clean`), detects duplicates in O(N) using `Map`s, preserves `isDuplicate`/`duplicateCount`/`occurrenceIndex` on all occurrences, and computes `BatchValidationSummary`.

---

### 3. Implemented Validation Rules

Implemented strictly per Phase 2.2 [VALIDATION_SPECIFICATION.md](file:///Users/pratikskanoj/filesure-cin-checker/docs/VALIDATION_SPECIFICATION.md):
- Lowercase normalization (`INFO` `LOWERCASE_NORMALIZED`) and edge ASCII whitespace trimming do not downgrade `VALID_FORMAT`.
- BOM, zero-width chars, and leading/trailing NBSP emit `INFO` (`INVISIBLE_WHITESPACE_STRIPPED`); internal spaces/tabs/internal NBSP emit `WARNING` (`INPUT_WHITESPACE_CLEANED` → `CHECK`).
- Arbitrary punctuation is preserved intact so malformed inputs fail structurally (`INVALID`).
- Narrow foreign identifier heuristic (`^F-?[0-9]{4,6}$`) emits `FOREIGN_ENTITY_OUT_OF_SCOPE` (`INVALID`).
- Unhyphenated LLPIN (`AAA1234`) normalizes to canonical `AAA-1234` with `CHECK` (`LLPIN_HYPHEN_NORMALIZED`); all CIN-only fields remain `null`.
- Confirmed current (33) and secondary-supported historical (`OR`, `UR`, `TG`, `DD`, `DN`) state codes yield `VALID_FORMAT` (with `INFO` on historical); unverified aliases (`CG`, `UK`, `UA`, `DH`, `LA`, `LD`, `LH`) and unrecognized `[A-Z]{2}` codes emit `CHECK`.
- Unknown `[A-Z]{3}` classification codes and unknown 2-digit numeric NIC divisions (plus `00000`) emit `CHECK`, not `INVALID`.
- Dynamic year check (`new Date().getFullYear()`): `year > currentYear` emits `INVALID` (`CIN_FUTURE_YEAR`); `year < 1857` emits `CHECK`; `1857–1912` emits `INFO`.
- Cross-segment & zero serial checks (`OPC < 2014`, `L` + `PTC`/`OPC`/`ULT`, `000000`, `0000`) emit `CHECK`.
- Batch duplicates: 1st occurrence keeps its own status; 2nd+ occurrences become `CHECK` (`BATCH_DUPLICATE_IDENTIFIER`) unless already `INVALID`.

---

### 4. Reference-Data Evidence Limitations

- **State/UT Codes & Company Classifications:** Tagged `SECONDARY_SOURCE_SUPPORTED` or `UNVERIFIED` because MCA does not publish a closed public CIN enum specification PDF; unverified/unrecognized alphabetic entries therefore emit `CHECK` instead of `INVALID`.
- **NIC Divisions:** Tagged `OFFICIALLY_SUPPORTED` via MoSPI's NIC-2008 PDF and NIC-2004 records (`microdata.gov.in` / `nicfinder.mospi.gov.in`); NIC-2025 (6-digit) is not assumed in 5-digit CINs, and unrecognized 2-digit divisions emit `CHECK`.

---

### 5. Number of Tests Written and Passed

- **`npm test` (`vitest run`):** **4 test files passed, 23 tests passed (0 failed, 0 skipped)** in `468ms`:
  - `tests/normalizers/inputNormalizer.test.ts`: 6 passed
  - `tests/domain/parsers.test.ts`: 4 passed
  - `tests/domain/validationEngine.test.ts`: 12 passed
  - `tests/domain/performance.test.ts`: 1 passed (5,000 mixed identifiers validated in `26ms`)

---

### 6. TypeScript and Production Build Results

- **`npm run typecheck` (`tsc -b --pretty false`):** Passed with exit code `0` (0 errors).
- **`npm run build` (`tsc -b && vite build`):** Passed with exit code `0`, built `dist/` in `1.49s` (`dist/index.html` 0.48 kB, `dist/assets/index-BlmnOels.css` 8.44 kB, `dist/assets/index-Blz_zTf5.js` 224.57 kB).

---

### 7. Unresolved Issues or Deviations from the Specification

- None. All rules and diagnostic codes match [VALIDATION_SPECIFICATION.md](file:///Users/pratikskanoj/filesure-cin-checker/docs/VALIDATION_SPECIFICATION.md) Phase 2.2.

---

### 8. Synthetic Test Data Confirmation

All identifiers used across all 23 Vitest test cases are **synthetic structural test patterns** (e.g., `U74900MH2018PTC000001`, `L62011MH2019PLC000001`, `ABA-0001`); no fabricated real-company records were created.

Waiting for your approval before proceeding to **Phase 3.2 (UI & Utilities Implementation)**.

## Response:
28/12/2026, 19:26:52 · gpt-6

Phase 3.1 looks well structured. The architecture is appropriate, the domain/UI separation is good, and the reported results are encouraging\:

- 23 tests passed.
- TypeScript strict checks passed.
- Production build passed.
- 5,000 identifiers reportedly validated in 26 ms.
- No live MCA dependency or backend was introduced.

**However, I wouldn't approve Phase 3.2 based on the completion report alone.** There are a few implementation details worth auditing before building the UI\:

1. Whether the NIC-2004 and NIC-2008 division tables contain accurate, complete entries and correct evidence labels.
2. Whether the classifier handles malformed CINs and LLPINs without misclassifying them.
3. Whether duplicate detection behaves correctly with normalized inputs and invalid identifiers.
4. Whether every diagnostic and status follows the approved specification.
5. Whether LLPIN results truly keep all CIN-only fields `null`\.

### What I need next

Please upload the project as a ZIP, excluding `node_modules` and `dist`\.

Include\:

- `src/`
- `tests/`
- `docs/`
- `package.json`
- TypeScript, Vite, and Vitest configuration files.

I'll review the actual implementation, identify any bugs or missing tests, and give you either approval for Phase 3.2 or one focused correction prompt.

**Don't start the UI phase yet.** The validation engine is the foundation of this project, so it's worth auditing properly first.

## Prompt:
28/12/2026, 19:29:01

Ran inspect project files before archiving
Ran create and verify project ZIP archive

The source archive has been created and verified without modifying any project files.

### Archive Details
- **Download / Archive Path:** [filesure-phase-3.1-source.zip](file:///Users/pratikskanoj/filesure-cin-checker/filesure-phase-3.1-source.zip)
- **Archive Size:** `64K` compressed (`234,762` bytes uncompressed across 41 archive entries)

### Main Folders and Files Included
- **`src/`**
  - `src/App.tsx`, `src/main.tsx`, `src/styles/index.css`
  - `src/domain/index.ts`
  - `src/domain/types/identifier.ts`
  - `src/domain/normalizers/inputNormalizer.ts`
  - `src/domain/parsers/cinParser.ts`, `llpinParser.ts`, `classifier.ts`
  - `src/domain/references/stateCodes.ts`, `companyClassifications.ts`, `nicDivisions.ts`
  - `src/domain/validators/cinValidator.ts`, `llpinValidator.ts`
  - `src/domain/engine/validateBatch.ts`
- **`tests/`**
  - `tests/normalizers/inputNormalizer.test.ts`
  - `tests/domain/parsers.test.ts`, `validationEngine.test.ts`, `performance.test.ts`
- **`docs/`**
  - `docs/VALIDATION_SPECIFICATION.md`
- **Root Configuration & Entry Files**
  - `package.json`, `package-lock.json`
  - `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`
  - `vite.config.ts`, `vitest.config.ts`, `index.html`

### Exclusion Verification
Confirmed via `unzip -l` that `node_modules/`, `dist/`, `.git/`, `.DS_Store`, TypeScript build cache files (`*.tsbuildinfo`), and environment/secret files (`*.env*`) are completely excluded. No application changes were made.

## Response:
28/12/2026, 19:29:02 · gpt-6

Great. The archive is ready, and the reported contents look correct.

**Next step: Upload the ZIP here.**

The archive is located on your Mac at\:

`/Users/pratikskanoj/filesure-cin-checker/filesure-phase-3.1-source.zip`

1. Open ChatGPT.
2. Click the attachment (+) button.
3. Select `filesure-phase-3.1-source.zip`\.
4. Send it here.

The `file:///` link from Antigravity points to your Mac, so I cannot access it directly.

Once you upload it, I'll audit the actual Phase 3.1 code, validation logic, reference tables, edge cases and tests before approving the next phase.

## Prompt:
28/12/2026, 19:32:22

[Attachment: filesure-phase-3.1-source.zip]

## Response:
28/12/2026, 19:32:24 · gpt-6

> **Inspecting uploaded ZIP contents**
>
>
> ****
>
> 
>
> **Reviewing validation logic**
>
> I’m checking edge cases in normalization, classification, duplicate handling, and legacy mappings. The main concerns are potentially inaccurate mappings, questionable restricted-class listings, and malformed LLPIN-like inputs being classified too broadly.
>
> **Checking classification details**
>
> I’m refining the earlier assessment: accepting any hyphenated LLPIN may be intentional. The stronger issue is that legacy industry descriptions may be paired with current divisions in a confusing way, so I’m checking mappings and tests next.
>
> **Reviewed validation logic and checked classification details**
>
> 
>
> **Evaluating identifier validation and reference mappings**
>
>
> **Prioritizing remaining concerns**
>
> I’m narrowing the review to implementation mismatches rather than intentional behavior. The main candidates are legacy description presentation, classification precedence, line-count semantics, and whether incomplete division coverage is deliberate.
>
> **Assessing implementation fit**
>
> I’m finding no clear core validation defect yet. The remaining concern is presentation: combining current and legacy descriptions may confuse users, even though the underlying mappings and classification precedence appear intentional.
>
> **Assessed implementation fit and prioritized remaining concerns**
>
> 
>
> **Auditing identifier validation and reference mappings**
>
>
> **Inspected ZIP source files and audited identifier validation mappings**
>
> 
>
> Worked for 1m

I've received and inspected `filesure-phase-3.1-source.zip`\. The archive contains all 41 expected entries, including the domain engine, reference tables, tests and validation specification.

## Phase 3.1 code audit

(Architecture review: Mostly good) (One correction required)

The implementation follows the approved architecture well\:

- CIN and LLPIN parsing are separated from validation.
- Raw input is preserved while normalization is applied.
- CIN-only metadata remains `null` for LLPINs.
- Duplicate detection uses a `Map` and follows the approved status policy.
- Unknown state, NIC and classification codes produce `CHECK`, rather than being incorrectly rejected.
- The batch engine is designed for O(N) processing.
- Tests cover the main parsing, normalization, validation and duplicate scenarios.

### Issue that needs correction

In `src/domain/references/stateCodes.ts`, the historical entries for `DD` and `DN` contain\:

```ts
modernEquivalent: 'DH'
```

This is inconsistent with the approved validation specification. We explicitly decided that the transition from historical `DD`/`DN` to `DH` is not officially established. The application should not imply that `DH` is their confirmed modern equivalent.

The historical codes should remain supported with `INFO` diagnostics, but without that unverified mapping or the corresponding hint.

## Next step: targeted correction

Paste this single prompt into Antigravity.

**document: **

Perform a targeted Phase 3.1 audit correction in the existing FileSure CIN & LLPIN Checker project.

**Project path:** `/Users/pratikskanoj/filesure-cin-checker`

### 1. Correct the historical state-code mapping

Open:

`src/domain/references/stateCodes.ts`

Find the historical state entries:

- `DD` - Daman and Diu
- `DN` - Dadra and Nagar Haveli

Both currently contain:

`modernEquivalent: 'DH'`

Remove the `modernEquivalent` property from these two entries.

Reason: Our approved validation specification explicitly states that the CIN transition from historical `DD`/`DN` to `DH` is not officially established. The application must not imply that this mapping is confirmed.

Do not change:
- Their historical state names.
- Their `HISTORICAL_SECONDARY_SUPPORTED` category.
- Their `SECONDARY_SOURCE_SUPPORTED` evidence tier.
- Their historical-state INFO diagnostic.
- Their ability to pass structural validation when all other segments are valid.

### 2. Preserve the other state mappings

Do not remove or change the existing mappings for:
- `OR` → `OD`
- `UR` → `UT`
- `TG` → `TS`

These remain as secondary-source-supported historical mappings under our approved specification.

Do not modify the current 33 state-code list or the seven unverified aliases.

### 3. Add regression tests

Update `tests/domain/validationEngine.test.ts`.

Add tests confirming:

1. A structurally valid CIN containing `DD` returns `VALID_FORMAT` when no other warnings or errors exist.
2. It includes `CIN_HISTORICAL_STATE_CODE` with INFO severity.
3. Its diagnostic does not contain a hint claiming `DH` is the modern equivalent.
4. Repeat the same checks for `DN`.
5. Existing behavior for `OR`, `UR`, and `TG` remains unchanged.
6. Existing unverified-state behavior for `DH`, `LA`, `LD`, `CG`, `UK`, `UA`, and `LH` remains `CHECK`.

Use synthetic test identifiers only.

### 4. Verify the correction

Run:

- `npm test`
- `npm run typecheck`
- `npm run build`

Inspect the changes to ensure no unrelated files or validation policies were modified.

### Strict restrictions

- Do not start Phase 3.2.
- Do not build or modify the UI.
- Do not change the validation specification unless absolutely necessary; this correction should align implementation with the existing specification.
- Do not modify the NIC table, classification table, normalizer, classifier or batch engine.
- Do not silently alter any approved validation rules.

### Final report

Provide:
1. Files modified.
2. Exact correction made.
3. Regression tests added.
4. Test results and total test count.
5. Typecheck result.
6. Build result.
7. Any remaining issues or deviations.

Stop after verification.

**After Antigravity finishes**, share its report here. I'll check the correction and then decide whether Phase 3.1 can be approved and Phase 3.2 can begin.

*Note\:* I inspected the source code directly, but haven't independently rerun its test suite in this environment. The reported 23 passing tests are therefore not yet independently verified.

## Prompt:
28/12/2026, 19:36:49

Analyzed stateCodes.ts:L230-315
Analyzed validationEngine.test.ts:L120-170
Analyzed stateCodes.ts:L315-350
Analyzed validationEngine.test.ts:L105-135
Edited stateCodes.ts
Edited validationEngine.test.ts
Ran run tests, typecheck, and build

The targeted Phase 3.1 audit correction is complete and verified.

### 1. Files Modified
- [stateCodes.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/references/stateCodes.ts)
- [validationEngine.test.ts](file:///Users/pratikskanoj/filesure-cin-checker/tests/domain/validationEngine.test.ts)

### 2. Exact Correction Made
- Removed `modernEquivalent: 'DH'` from the `DD` (*Daman and Diu (Historical UT code)*) and `DN` (*Dadra and Nagar Haveli (Historical UT code)*) entries in `HISTORICAL_STATE_ENTRIES` within [stateCodes.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/domain/references/stateCodes.ts#L321-L337).
- Preserved their names, `HISTORICAL_SECONDARY_SUPPORTED` category, `SECONDARY_SOURCE_SUPPORTED` evidence tier, `INFO` diagnostic (`CIN_HISTORICAL_STATE_CODE`), and `VALID_FORMAT` status.
- Preserved `OR` → `OD`, `UR` → `UT`, `TG` → `TS`, all 33 current state codes, and all 7 unverified aliases (`CG`, `UK`, `DH`, `LA`, `LD`, `LH`, `UA`) untouched.

### 3. Regression Tests Added
Updated [validationEngine.test.ts](file:///Users/pratikskanoj/filesure-cin-checker/tests/domain/validationEngine.test.ts#L109-L157) using synthetic identifiers to verify:
- Both `DD` (`U74900DD2015PTC000001`) and `DN` (`U74900DN2015PTC000001`) return `VALID_FORMAT`, include `CIN_HISTORICAL_STATE_CODE` with `INFO` severity, and emit `hint: undefined` without mentioning `DH`.
- `OR`, `UR`, and `TG` continue to return `VALID_FORMAT` with `CIN_HISTORICAL_STATE_CODE` (`INFO`) and their `OD`, `UT`, and `TS` hints.
- Unverified aliases (`CG`, `UK`, `DH`, `LA`, `LD`, `LH`, `UA`) continue to return `CHECK` (`CIN_UNVERIFIED_STATE_CODE`).

### 4. Test Results and Total Test Count
- **`npm test` (`vitest run`):** **4 test files passed, 23 tests passed (0 failed, 0 skipped)** in `625ms`.

### 5. Typecheck Result
- **`npm run typecheck` (`tsc -b --pretty false`):** Passed with exit code `0` (0 errors).

### 6. Build Result
- **`npm run build` (`tsc -b && vite build`):** Passed with exit code `0`, built in `1.52s` (`dist/index.html` 0.48 kB, `dist/assets/index-CUR_OJUH.css` 10.56 kB, `dist/assets/index-Ctk04onl.js` 224.57 kB).

### 7. Remaining Issues or Deviations
- None. Note that the earlier [filesure-phase-3.1-source.zip](file:///Users/pratikskanoj/filesure-cin-checker/filesure-phase-3.1-source.zip) archive created before this correction was not regenerated; let me know if you want a refreshed archive or are ready to proceed to Phase 3.2.

## Response:
28/12/2026, 19:36:51 · gpt-6

Good. The reported correction addresses the exact inconsistency identified in the audit, and the regression tests cover the intended behavior.

(Correction reported complete) (Final source verification pending)

One important detail: the ZIP you uploaded earlier is outdated because it was created before this correction. I need the updated source before formally approving Phase 3.1.

**Please paste this into Antigravity\:**

**document: **

Create a refreshed source archive of the current FileSure CIN & LLPIN Checker project.

Project path:
`/Users/pratikskanoj/filesure-cin-checker`

Archive path:
`/Users/pratikskanoj/filesure-cin-checker/filesure-phase-3.1-final.zip`

Include:
- `src/`
- `tests/`
- `docs/`
- `package.json`
- `package-lock.json`
- All TypeScript, Vite and Vitest configuration files.
- All other necessary source and project configuration files.

Exclude:
- `node_modules/`
- `dist/`
- `.git/`
- `.DS_Store`
- Cache and temporary files.
- `.env` files and secrets.

Important:
1. Include the latest DD/DN historical state-code correction.
2. Include all newly added regression tests.
3. Preserve the project folder structure.
4. Do not modify application source files.
5. Verify the archive using `unzip -t`.
6. Confirm the archive contains the updated `stateCodes.ts` and `validationEngine.test.ts`.
7. Report the archive size and exact path.

Stop after creating and verifying the ZIP. Do not start Phase 3.2.

Upload `filesure-phase-3.1-final.zip` here. I'll complete the final source check and, if clean, give you the Phase 3.2 implementation prompt.

## Prompt:
28/12/2026, 19:37:31

Ran create and verify final source ZIP archive

The refreshed source archive has been created and verified without modifying any application source files.

### Archive Details
- **Download / Archive Path:** [filesure-phase-3.1-final.zip](file:///Users/pratikskanoj/filesure-cin-checker/filesure-phase-3.1-final.zip)
- **Archive Size:** `64K` compressed (`235,801` bytes uncompressed across 41 archive entries)

### Verification Results
- **Integrity (`unzip -t`):** Passed — `No errors detected in compressed data of filesure-phase-3.1-final.zip.`
- **Updated `stateCodes.ts` Confirmed:** Verified inside the archive (`src/domain/references/stateCodes.ts`, `13,876` bytes) that `DD` and `DN` retain `HISTORICAL_SECONDARY_SUPPORTED` / `SECONDARY_SOURCE_SUPPORTED` without `modernEquivalent: 'DH'`.
- **Updated `validationEngine.test.ts` Confirmed:** Verified inside the archive (`tests/domain/validationEngine.test.ts`, `14,298` bytes) that the newly added `DD`/`DN` and `OR`/`UR`/`TG` regression tests are included.
- **Included Structure:** `src/`, `tests/`, `docs/` (`VALIDATION_SPECIFICATION.md`), `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.config.ts`, and `index.html`.
- **Excluded:** `node_modules/`, `dist/`, `.git/`, `.DS_Store`, cache files (`*.tsbuildinfo`), and `.env*` files.

Stopped here as requested—no Phase 3.2 work has started.

## Response:
28/12/2026, 19:37:33 · gpt-6

Excellent. The refreshed archive includes the DD/DN correction and regression tests, and Antigravity reports that ZIP integrity verification passed.

(Archive verification reported passed)

**One final step\:** Please upload `filesure-phase-3.1-final.zip` directly to this chat using the attachment (+) button.

The `file:///` link is only a local Mac path, so I cannot inspect that archive through the link.

Once uploaded, I'll\:

1. Verify the corrected source code.
2. Review the new regression tests.
3. Check for unintended changes against the approved specification.
4. Formally approve Phase 3.1 if everything is clean.
5. Give you the detailed Phase 3.2 Antigravity prompt.

We won't start UI implementation until the source audit is complete.

## Prompt:
28/12/2026, 19:38:02

[Attachment: filesure-phase-3.1-final.zip]

## Response:
28/12/2026, 19:38:04 · gpt-6

> **Validating and Listing ZIP Archive Contents**
>
>
> ****
>
> 
>
> **Inspected archive contents, validation logic, mappings, tests, dependencies, and UI structure**
>
> 
>
> Worked for 1m 24s

I've received and inspected the updated ZIP. The final source audit is complete.

## Phase 3.1 - Approved

(Source audit passed)

| Audit area | Result |
|--------|--------|
| ZIP integrity | Passed |
| Project structure | Correct |
| CIN parser and validator | Reviewed |
| LLPIN parser and validator | Reviewed |
| Normalization rules | Reviewed |
| State-code reference tables | Reviewed |
| NIC and classification references | Reviewed |
| Duplicate detection | Reviewed |
| DD/DN correction | Confirmed |
| Regression tests | 23 tests across 4 files |

**Important findings\:**

- The DD and DN entries no longer claim an unverified modern equivalent.
- Their historical `INFO` behavior is preserved.
- LLPINs do not receive invented CIN metadata.
- Duplicate handling follows the approved specification.
- Unknown reference codes are handled conservatively.
- I found no additional implementation issue requiring correction.

The archive itself passes `unzip -t`\. I attempted an independent dependency installation to rerun the test suite, but it timed out in this environment. Therefore, the reported 23 passing tests and successful typecheck/build are Antigravity's results, not independently reproduced here.

---

## Phase 3.2 - Build the main application interface

Now we'll implement the actual FileSure interface while keeping the validation engine untouched.

Paste this prompt into Antigravity\:

**document: **

# FileSure CIN & LLPIN Checker - Phase 3.2: Main Application UI

**Project:** `/Users/pratikskanoj/filesure-cin-checker`

**Phase status:** Phase 3.1 approved. Begin Phase 3.2 only.

## 1. Objective

Build the first complete, polished frontend workspace for FileSure CIN & LLPIN Checker.

The application must allow users to paste multiple Indian CINs and LLPINs, validate them using the existing domain engine, and inspect the results in a professional interface.

This is an offline structural validation tool, NOT an MCA company-existence verification service.

## 2. Strict architecture requirements

Use the existing:
- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- Lucide React
- Existing domain validation engine

Use the existing public API:

`validateBatch(rawText)`

Import it from:

`src/domain`

Important:
- Do not rewrite or duplicate validation logic in React.
- Do not modify existing domain parsers, validators, reference tables, normalizers, or duplicate detection.
- Do not change approved validation policies.
- Do not add a backend or database.
- Do not make external API calls.
- Do not add unnecessary dependencies.
- Do not add Framer Motion.

## 3. Design direction

Create a premium, light-themed enterprise SaaS interface.

Visual inspiration:
- Linear
- Stripe
- Ramp
- Mercury

The interface should feel like a real, professionally designed Indian corporate compliance utility.

### Design language

- Background: soft neutral off-white.
- Primary surfaces: white.
- Text: deep charcoal / slate.
- Primary accent: refined blue or indigo.
- VALID_FORMAT: subtle green.
- CHECK: subtle amber.
- INVALID: subtle red.
- Borders: light neutral gray.
- Cards: restrained shadows and rounded corners.
- Typography: clean, modern, highly readable.
- Use Lucide icons consistently.

Avoid:
- Generic AI dashboard styling.
- Excessive gradients.
- Oversized decorative graphics.
- Glassmorphism everywhere.
- Excessive rounded cards.
- Emojis as interface icons.
- Fake charts or fabricated statistics.
- Dark backgrounds.

The design must prioritize clarity, trust and usability.

## 4. Application layout

### A. Top navigation

Create a clean navigation header containing:

- FileSure logo/brand using a simple shield/check icon.
- Product name: FileSure.
- Product descriptor: CIN & LLPIN Checker.
- A visible `Browser-local processing` indicator.
- A small `Format validation only` label.

Do not imply MCA affiliation or government certification.

### B. Main heading

Display:

**Validate Indian Corporate Identifiers**

Supporting text:

"Check CIN and LLPIN formats, inspect identifier components, and identify potential formatting issues in seconds."

Include a subtle explanation:

"Your input is processed locally in your browser. No MCA existence or legal-status verification is performed."

### C. Input workspace

Create a prominent input panel.

Include:
- Label: `Enter CIN / LLPIN identifiers`
- Large multiline textarea.
- Placeholder with synthetic examples.
- Character count.
- Non-empty line count.
- Clear button.
- Validate button.
- Sample input button.

Sample input should insert a small set of clearly synthetic test patterns, including:
- A structurally valid CIN.
- A canonical LLPIN.
- An unhyphenated LLPIN.
- An identifier with an unverified state code.
- An invalid identifier.

Do not describe sample identifiers as real companies.

The textarea must preserve the user's original text.

Validation should run only when the user clicks the Validate button.

Disable the Validate button when there is no nonblank input.

Use the existing `validateBatch()` function.

### D. Summary statistics

After validation, show a compact summary section containing:

- Total identifiers.
- Valid format.
- Needs checking.
- Invalid.
- CIN count.
- LLPIN count.
- Unknown count.
- Duplicate rows.

Every value must come from the actual `BatchValidationResult.summary`.

Do not display fabricated values.

### E. Results workspace

Create a professional results table.

Suggested columns:

1. Status
2. Identifier
3. Type
4. Listing
5. State / UT
6. Year
7. Classification
8. Diagnostics
9. Actions

Requirements:

- Status must use clear text labels and subtle colored indicators.
- Preserve the original identifier when displaying user input.
- Display normalized identifier separately where useful.
- CIN rows should show actual decoded metadata.
- LLPIN rows must not show invented CIN fields.
- Unknown identifiers must be displayed accurately.
- Duplicate rows must show a duplicate indicator.
- Show diagnostic counts based on actual diagnostics.
- Include an expandable row or detail panel.

### F. Expandable result details

When a user expands a row, show:

**For CIN:**
- Listing status.
- Five-digit industry code.
- Industry division and description, if available.
- State code and state name, if available.
- Incorporation year.
- Company classification and label, if available.
- Six-digit registration number.
- Diagnostics, including severity, message and hint.

**For LLPIN:**
- Three-letter prefix.
- Four-digit registration number.
- Canonical format.
- Diagnostics.

Never display CIN-only metadata for LLPINs.

**For UNKNOWN:**
- Original input.
- Normalized input.
- Reason it was not recognized.

Do not fabricate missing metadata.

### G. Filters and search

Add functional controls:

- All results.
- Valid format.
- Needs checking.
- Invalid.
- CIN.
- LLPIN.
- Unknown.

Add a search field that filters by original or normalized identifier.

Filters must operate on actual validation results.

Display the number of currently visible results.

Do not mutate the underlying validation results when filtering.

### H. Empty states

Before validation:
- Show a helpful empty state explaining that identifiers will appear here.

After validation with no matching filter:
- Show a clear no-results message.
- Provide a way to reset filters.

### I. Responsive behavior

Desktop:
- Full results table.
- Comfortable spacing.
- Maximum readable content width.

Tablet:
- Adapt table columns and spacing.

Mobile:
- Convert result rows into readable stacked cards where necessary.
- Ensure textarea and buttons remain usable.
- Avoid horizontal overflow.

### J. Accessibility

- Use semantic HTML.
- Provide accessible labels.
- Ensure keyboard navigation.
- Provide visible focus indicators.
- Use buttons for actions.
- Do not communicate status using color alone.
- Ensure adequate contrast.

## 5. Component architecture

Keep `App.tsx` clean.

Create reusable components where appropriate, for example:

`src/components/layout/`
- Header
- MainLayout

`src/components/input/`
- IdentifierInput

`src/components/results/`
- SummaryCards
- ResultsTable
- ResultRow
- ResultDetails
- StatusBadge
- DiagnosticList
- ResultFilters

`src/components/ui/`
- Reusable small interface elements if genuinely useful.

Create additional folders only when needed.

Keep TypeScript types explicit. Avoid `any`.

## 6. State management

Use React state for:
- Raw textarea input.
- Latest batch validation result.
- Selected status filter.
- Selected identifier type filter.
- Search query.
- Expanded result rows.

Important:
- Validation runs through the existing domain engine.
- Filtering must not rerun validation.
- Editing input after validation must not silently modify the previous results.
- Clear must reset the input and validation results.
- Validate must replace the previous results with the latest batch output.

## 7. Privacy and compliance messaging

The application must clearly communicate:

"This tool checks identifier structure and reference-table consistency only. It does not confirm whether a company or LLP exists, is active, is legally compliant, or is currently listed. For official verification, consult MCA services."

Do not use:
- Verified company.
- MCA verified.
- Legally valid.
- Officially confirmed.

Use `Valid format` instead of implying legal validity.

## 8. Testing and verification

After implementation:

1. Run `npm test`.
2. Run `npm run typecheck`.
3. Run `npm run build`.
4. Fix all errors.
5. Start the Vite development server and confirm the application renders.
6. Test:
   - Valid CIN.
   - Historical CIN.
   - Unverified state-code CIN.
   - Invalid CIN.
   - Canonical LLPIN.
   - Unhyphenated LLPIN.
   - Duplicate identifiers.
   - Unknown identifiers.
   - Search and filters.
   - Expandable details.
   - Clear and revalidate.
   - Responsive layout.

Do not change domain validation behavior to make a UI test pass.

## 9. Scope restrictions

This phase is ONLY for the main application interface and interactive validation workspace.

Do not implement yet:
- CSV export.
- CSV/TXT file import.
- PDF reports.
- MCA API integration.
- Authentication.
- Database.
- User accounts.
- Deployment.
- AI chat export.
- Backend services.

Those will be handled in later phases.

## 10. Final report

After completing the work, stop and provide:

1. Files created.
2. Files modified.
3. Component architecture.
4. Features implemented.
5. Confirmation that the existing domain engine was reused without policy changes.
6. Test results.
7. Typecheck result.
8. Build result.
9. Development server result.
10. Any incomplete features or known issues.

Do not begin Phase 3.3 without approval.

---

**What I need from you next\:** Run this prompt in Antigravity and share its completion report and screenshots. I'll review the actual UI against the requirements before we proceed to Phase 3.3.

## Prompt:
28/12/2026, 19:44:04

Writing index.css
Created Header.tsx
Created MainLayout.tsx
Created Card.tsx
Created IdentifierInput.tsx
Edited index.css
Created resultFilters.ts
Created StatusBadge.tsx
Created DiagnosticList.tsx
Created SummaryCards.tsx
Created ResultFilters.tsx
Created EmptyState.tsx
Created ResultDetails.tsx
Created ResultRow.tsx
Created ResultsTable.tsx
Writing App.tsx
Created resultFilters.test.ts
Edited App.tsx
Ran run tests, typecheck, and build
Canceled start Vite development server
Ran check available browser verification tools
Created verify_ui.py
Ran run headless browser UI verification · Exited with code 1
Ran run headless browser UI verification · Exited with code 1
Analyzed Card.tsx:L1-19
Analyzed SummaryCards.tsx:L1-81
Edited Card.tsx
Ran run headless browser UI verification
Killed task Start Vite development server
Ran run final tests, typecheck, and build

Phase 3.2 (**Main Application UI**) is complete and verified.

---

### 1. Files Created
- **Layout & UI Primitives:**
  - [Header.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/layout/Header.tsx)
  - [MainLayout.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/layout/MainLayout.tsx)
  - [Card.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/ui/Card.tsx)
- **Input Workspace:**
  - [IdentifierInput.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/input/IdentifierInput.tsx)
- **Results, Filtering & Inspection:**
  - [StatusBadge.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/results/StatusBadge.tsx)
  - [DiagnosticList.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/results/DiagnosticList.tsx)
  - [SummaryCards.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/results/SummaryCards.tsx)
  - [ResultFilters.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/results/ResultFilters.tsx)
  - [EmptyState.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/results/EmptyState.tsx)
  - [ResultDetails.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/results/ResultDetails.tsx)
  - [ResultRow.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/results/ResultRow.tsx)
  - [ResultsTable.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/components/results/ResultsTable.tsx)
- **Utilities & Tests:**
  - [resultFilters.ts](file:///Users/pratikskanoj/filesure-cin-checker/src/utils/resultFilters.ts)
  - [resultFilters.test.ts](file:///Users/pratikskanoj/filesure-cin-checker/tests/utils/resultFilters.test.ts)

### 2. Files Modified
- [App.tsx](file:///Users/pratikskanoj/filesure-cin-checker/src/App.tsx) — Wired application state (`rawInput`, `validatedInputSnapshot`, `batchResult`, filters, search, expanded rows) to `validateBatch(rawInput)` from `src/domain`
- [index.css](file:///Users/pratikskanoj/filesure-cin-checker/src/styles/index.css) — Light-theme base typography, `#f8fafc` canvas, `#0f172a` text, and `.tabular-nums` helper

---

### 3. Component Architecture
- **`App.tsx` (State Orchestrator):** Holds `rawInput`, `batchResult`, filter/search state, and `expandedLineNumbers` (`Set<number>` keyed by `lineNumber` so duplicates expand independently). Editing the textarea never mutates `batchResult`; instead, a non-intrusive stale banner indicates when input differs from the last validated snapshot.
- **`layout/` (`Header`, `MainLayout`):** Sticky top navigation (`FileSure`, `CIN & LLPIN Checker`, `Browser-local processing`, `Format validation only`) and persistent compliance scope footer.
- **`input/` (`IdentifierInput`):** Multiline monospace textarea with live character & non-empty line counts, `Sample input` (synthetic test patterns only), `Clear`, `Validate` (disabled on blank input, supports `Ctrl/Cmd+Enter`).
- **`results/` (`SummaryCards`, `ResultFilters`, `ResultsTable`, `ResultRow`, `ResultDetails`, `StatusBadge`, `DiagnosticList`, `EmptyState`):** Responsive desktop/tablet 9-column table (`md:`+) and mobile stacked cards (`<768px`), memoized pure filtering (`filterValidationResults`), and type-specific expandable inspectors (CIN 6-segment breakdown, LLPIN strict non-inference panel, UNKNOWN diagnostics panel).

---

### 4. Features Implemented
- Light-themed enterprise SaaS layout (off-white `#f8fafc` canvas, crisp white `#ffffff` cards, hairline `slate-200` borders, restrained semantic green/amber/rose status pills, Lucide icons, zero gradients/dark surfaces/emojis).
- Synthetic `Sample input` preset covering valid listed CIN (`L62011MH2019PLC000001`), historical `OR` CIN (`U74900OR2005PTC000002`), canonical LLPIN (`ABA-0001`), lowercase unhyphenated LLPIN (`aba0002`), unverified `CG` CIN (`U74900CG2021PTC000003`), invalid length CIN (`U74900MH2018PTC00001`), duplicate LLPIN (`ABA-0001`), and unknown token (`NOT-VALID-ID`).
- Summary strip displaying all 8 `BatchValidationResult.summary` metrics plus skipped blank line count.
- Non-mutating filters (`All results`, `Valid format`, `Needs checking`, `Invalid`, `All types`, `CIN`, `LLPIN`, `Unknown`), search across `rawInput` and `normalizedInput`, visible count indicator, and zero-match reset state.
- Preserved original `rawInput` display with separate normalized display and `Duplicate #occurrence/total` badges.
- Expandable row details with strict LLPIN non-inference (never displays CIN-only metadata).

---

### 5. Domain Engine Reuse Confirmation
- **Zero files under `src/domain/` were modified.**
- All validation flows exclusively through `validateBatch(rawInput)` imported from `src/domain`, with zero duplicated parsing/validation logic in React and zero policy changes.

---

### 6. Test Results
- **`npm test` (`vitest run`):** **5 test files passed, 27 tests passed (0 failed, 0 skipped)** in `526ms`:
  - `tests/domain/parsers.test.ts`: 4 passed
  - `tests/normalizers/inputNormalizer.test.ts`: 6 passed
  - `tests/domain/validationEngine.test.ts`: 12 passed
  - `tests/utils/resultFilters.test.ts`: 4 passed
  - `tests/domain/performance.test.ts`: 1 passed

---

### 7. Typecheck Result
- **`npm run typecheck` (`tsc -b --pretty false`):** Passed with exit code `0` (0 errors).

---

### 8. Build Result
- **`npm run build` (`tsc -b && vite build`):** Passed with exit code `0`, built in `1.48s` (`dist/index.html` 0.48 kB, `dist/assets/index-55dov5ze.css` 26.97 kB, `dist/assets/index-CGoD6Zha.js` 294.90 kB).

---

### 9. Development Server Verification Result
- Started Vite dev server (`vite --port 4173 --strictPort`, ready in `199ms`) and ran headless Chromium Playwright verification against `http://localhost:4173/` covering all required interactive scenarios (initial empty state, disabled Validate button, synthetic sample batch, valid/historical/unverified/invalid CINs, canonical/unhyphenated/duplicate LLPINs with zero CIN-only fields, unknown token, status/type filters, search & reset, stale input banner, clear & revalidate, and mobile `375x812` layout with zero horizontal overflow and zero console/page errors). Stopped the temporary dev server afterward.

---

### 10. Incomplete Features or Known Issues
- None within Phase 3.2 scope. CSV export, file import, and Phase 3.3 features were intentionally deferred per scope restrictions.

Waiting for your review and approval before proceeding to **Phase 3.3**.

## Response:
28/12/2026, 19:44:07 · gpt-6

Phase 3.2 looks very promising. The implementation report covers nearly every requirement, and the reported increase to **27 passing tests across 5 files** is encouraging.

(Implementation report: Passed) (Independent source review pending)

### My initial review

These are particularly good decisions\:

- Keeping the domain engine completely untouched.
- Separating UI components by responsibility.
- Preserving previous results when the input changes.
- Using line numbers to expand duplicate rows independently.
- Keeping LLPIN details separate from CIN metadata.
- Supporting mobile cards instead of forcing a wide table.
- Testing the interface with Playwright.

### One thing I want to inspect

Before approving Phase 3.2, I want to verify the actual implementation rather than rely only on Antigravity's report.

Please paste this prompt into Antigravity to create the updated archive.

**document: **

Create a complete source archive of the current FileSure CIN & LLPIN Checker project for an external Phase 3.2 code review.

Project path:
`/Users/pratikskanoj/filesure-cin-checker`

Archive destination:
`/Users/pratikskanoj/filesure-cin-checker/filesure-phase-3.2-review.zip`

### Include

- Entire `src/` directory.
- Entire `tests/` directory.
- Entire `docs/` directory.
- `package.json`
- `package-lock.json`
- All TypeScript configuration files.
- Vite and Vitest configuration files.
- `index.html`
- Any other relevant project configuration files.

Include all Phase 3.2 components, utilities, styles, tests and the existing Phase 3.1 domain implementation.

### Exclude

- `node_modules/`
- `dist/`
- `.git/`
- `.DS_Store`
- Cache and temporary files.
- `.env` files and secrets.
- Browser automation artifacts and unnecessary generated files.

### Verification

1. Do not modify any application source files.
2. Preserve the original directory structure.
3. Create the ZIP.
4. Run `unzip -t` to verify archive integrity.
5. Confirm that all new Phase 3.2 components are included.
6. Confirm that `src/domain/` and `docs/VALIDATION_SPECIFICATION.md` are included.
7. Report the archive size and exact path.

Stop after creating and verifying the archive. Do not start Phase 3.3.

### What to send me

1. Upload `filesure-phase-3.2-review.zip`\.
2. Share one desktop screenshot of the application.
3. Share one mobile screenshot if available.

I'll inspect the React state management, component implementation, accessibility, validation integration, responsive layout and tests.

**We will approve Phase 3.2 only after that review.**



---
Powered by [ChatGPT Exporter](https://www.chatgptexporter.com)