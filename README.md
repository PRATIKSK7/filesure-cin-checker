<div align="center">
  <img src="docs/assets/filesure-github-banner.png" alt="FileSure — Indian CIN & LLPIN Validation, Made Transparent" width="100%" />

  <br />
  <br />

  <h1>FileSure — Indian CIN &amp; LLPIN Checker</h1>
  <p><strong>Validate. Investigate. Understand.</strong></p>
  <p>
    A browser-local corporate identifier intelligence workspace for validating Indian
    <strong>Corporate Identification Numbers (CIN)</strong> and
    <strong>LLP Identification Numbers (LLPIN)</strong> with deterministic structural parsing,
    evidence-tiered reference checks, and spreadsheet-safe CSV reporting.
  </p>

  <p>
    <a href="https://filesure-cin-checker-zeta.vercel.app">
      <img src="https://img.shields.io/badge/Live_Demo-Launch_FileSure-2563EB?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo on Vercel" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19.1-61DAFB?style=flat-square&logo=react&logoColor=0B1220" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.8" />
    <img src="https://img.shields.io/badge/Vite-7.3-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Vitest-3.1_(50_Tests)-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest 50 Tests" />
    <img src="https://img.shields.io/badge/Processing-100%25_Browser--Local-10B981?style=flat-square" alt="100% Browser-Local" />
  </p>

  <p>
    <a href="https://filesure-cin-checker-zeta.vercel.app"><strong>Live Demo</strong></a> •
    <a href="#key-capabilities">Capabilities</a> •
    <a href="#visual-walkthrough">Screenshots</a> •
    <a href="#validation-architecture">Architecture</a> •
    <a href="#cin--llpin-specification">Specification</a> •
    <a href="#getting-started">Getting Started</a> •
    <a href="#transparency--limitations">Limitations</a> •
    <a href="#meet-the-developer">Developer</a>
  </p>
</div>

---

## Overview

Compliance teams, Chartered Accountants, Company Secretaries, and legal professionals frequently audit large lists of Indian corporate identifiers exported from spreadsheets, filings, or vendor onboarding forms. Manual inspection of 21-character CIN strings and 7-character LLPIN keys is error-prone—especially when distinguishing legacy RoC state codes, unhyphenated LLPINs, NIC-2004 vs. NIC-2008 industry divisions, and duplicate entries.

**FileSure** solves this with a pure TypeScript domain engine and a dark corporate intelligence dashboard that parses, normalizes, and diagnoses batches of CINs and LLPINs **entirely inside the browser**—with zero server calls and zero data retention.

> [!IMPORTANT]
> **Format Validation Only — Not MCA Existence Verification:** FileSure validates structural syntax, positional encoding, and reference-table consistency. A `VALID_FORMAT` result **does not** prove that an entity is registered, active, or compliant with the Ministry of Corporate Affairs (MCA).

---

## Key Capabilities

- **Deterministic CIN & LLPIN Parsing:** Validates 21-character CINs across all six positional segments and 7-character domestic LLPINs (`AAA-1234`, plus unhyphenated `AAA1234` normalization with review warnings).
- **Evidence-Tiered Reference Data:** Separates MCA-confirmed codes from secondary-source historical codes (`OR`, `UR`, `TG`, `DD`, `DN`) and unverified/ambiguous aliases (`CG`, `UK`, `DH`, `LA`, `LD`, `LH`, `UA`), flagging uncertain codes as `CHECK` rather than falsely rejecting them.
- **Strict LLPIN Non-Inference:** Enforces the invariant that LLPINs are sequential keys—never inferring state, incorporation year, listing status, NIC division, or company classification.
- **Input Preservation & Normalization:** Preserves `rawInput` verbatim while normalizing whitespace, BOM/zero-width characters, and lowercase ASCII letters without silently discarding punctuation.
- **Duplicate Occurrence Tracking:** Identifies duplicates across normalized keys—keeping the first occurrence's individual status and flagging subsequent occurrences with `isDuplicate`, `occurrenceIndex`, and `duplicateCount`.
- **Safe TXT & CSV Import:** Reads `.txt` and `.csv` files locally with an explicit first-row header toggle, recognized-header suggestions, and column preview so data rows are never silently dropped.
- **Formula-Safe 23-Column CSV Export:** Exports all or filtered results with UTF-8 BOM for Excel compatibility, RFC 4180 quoting, and spreadsheet formula-injection neutralization (`=`, `+`, `-`, `@`).
- **Large-Batch Results Explorer:** Supports filtering by status and identifier type, live search, multi-column sorting, pagination (50/100/200 rows per page), and expandable diagnostic panels.

---

## Visual Walkthrough

### Main Dashboard & Validation Workspace
The landing workspace pairs a compact hero overview, six clickable KPI cards, a monospace batch input panel, and an interactive CIN Anatomy reference.

![FileSure Main Dashboard](docs/assets/screenshots/dashboard-overview.png)

### Batch Validation Results & Analytics
Running a mixed batch updates KPI counts, SVG donut charts for status and identifier distribution, and the Results Explorer table.

![Batch Validation Results](docs/assets/screenshots/validation-results.png)

<details>
<summary><strong>Explore more views: Diagnostics, Analytics, Reference Guide, Pagination, Import/Export &amp; Mobile</strong></summary>

<br />

#### Expandable 6-Segment CIN Breakdown & Diagnostics
Expanding any row reveals decoded positional segments, NIC division context, state/UT evidence tier, and structured `ERROR` / `WARNING` / `INFO` diagnostics with remediation hints.

![Expandable Diagnostic Details](docs/assets/screenshots/diagnostic-details.png)

#### Validation Analytics & Privacy Guarantee
Real-time batch distribution charts alongside one-click Quick Actions and an explicit browser-local privacy card.

![Validation Analytics and Privacy](docs/assets/screenshots/analytics-overview.png)

#### Built-in CIN & LLPIN Reference Guide
An offline specification summary detailing all six CIN segments, LLPIN `AAA-1234` rules, status meanings, and reference evidence tiers.

![CIN and LLPIN Reference Guide](docs/assets/screenshots/cin-format-guide.png)

#### Large-Batch Filtering, Sorting & Pagination
Validated 120-row synthetic batch showing status/type filters, search, sortable columns, and paginated table controls.

![Filtering, Sorting, and Pagination](docs/assets/screenshots/filtering-pagination.png)

#### Browser-Local CSV Column Selector & Export
Uploaded CSV files never auto-submit; users explicitly confirm whether row 1 is a header and preview columns before loading into the workspace.

![CSV Import Column Selector](docs/assets/screenshots/import-export.png)

#### Responsive Mobile Dashboard (390×844)
Responsive KPI cards, collapsible navigation drawer, and mobile result cards with zero horizontal overflow.

<p align="center">
  <img src="docs/assets/screenshots/mobile-dashboard.png" alt="Mobile Dashboard" width="360" />
</p>

</details>

---

## CIN & LLPIN Specification

### 21-Character CIN Structure

```mermaid
flowchart LR
  A["Pos 1<br/>L / U<br/>Listing Status"] --> B["Pos 2–6<br/>5 Digits<br/>NIC Industry Code"]
  B --> C["Pos 7–8<br/>2 Letters<br/>State / UT RoC"]
  C --> D["Pos 9–12<br/>4 Digits<br/>Incorporation Year"]
  D --> E["Pos 13–15<br/>3 Letters<br/>Company Class"]
  E --> F["Pos 16–21<br/>6 Digits<br/>RoC Serial No."]
```

| Position | Length | Segment | Validation Rules |
| :--- | :--- | :--- | :--- |
| `1` | 1 char | **Listing Status** | `L` (Listed) or `U` (Unlisted) |
| `2–6` | 5 digits | **Industry Code** | 5-digit NIC code; 2-digit division checked against NIC-2008 & legacy NIC-2004 (unknown numeric division → `CHECK`) |
| `7–8` | 2 letters | **State / UT Code** | 33 confirmed RoC codes (`VALID_FORMAT`), 5 historical codes (`INFO`), 7 unverified aliases (`CHECK`) |
| `9–12` | 4 digits | **Incorporation Year** | Future years → `INVALID`; pre-1857 → `CHECK`; `OPC` before 2014 → `CHECK` |
| `13–15` | 3 letters | **Company Class** | 12 recognized codes (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `ULL`, `ULT`, `GAP`, `GAT`); unknown alphabetic → `CHECK` |
| `16–21` | 6 digits | **Registration Number** | 6-digit RoC sequence (`000000` → `CHECK`) |

### LLPIN Structure (`AAA-1234`)
- **Canonical Format:** 3 uppercase ASCII letters + hyphen + 4 digits (e.g., `ABA-0001`).
- **Unhyphenated Input:** `ABA0001` is normalized to `ABA-0001` and marked `CHECK` with a formatting warning.
- **Strict Non-Inference:** All CIN-only fields (`listingStatus`, `stateCode`, `incorporationYear`, `companyClassification`, `industryCode`) remain `null`.

### Validation Status Semantics

| Status | Meaning | Typical Triggers |
| :--- | :--- | :--- |
| **Valid Format** (`VALID_FORMAT`) | All structural & confirmed reference checks passed | Canonical CIN/LLPIN, lowercase normalized, or confirmed historical state code (`INFO` only) |
| **Needs Review** (`CHECK`) | Syntactically plausible, requires human verification | Unverified state alias, unknown NIC division, unhyphenated LLPIN, internal/invisible whitespace cleaned, duplicate occurrence |
| **Invalid** (`INVALID`) | Structural or domain constraint violation | Wrong length, invalid character class, future incorporation year, unrecognized format, or out-of-scope foreign ID (`FCRN` / `FLLPIN` heuristic) |

---

## Validation Architecture

FileSure separates pure TypeScript domain logic (`src/domain/`) from React UI components (`src/components/`) and browser I/O utilities (`src/utils/`).

### Validation Pipeline

```mermaid
flowchart TD
  Raw["Raw Multiline Input"] --> Norm["Input Normalizer<br/>(Trim, invisible Unicode, internal spaces, uppercase)"]
  Norm --> Class["Candidate Classifier<br/>(Foreign heuristic → LLPIN → CIN → Unknown)"]
  Class -->|CIN| CinParse["CIN Structural Parser<br/>(6 positional segments)"]
  Class -->|LLPIN| LlpinParse["LLPIN Structural Parser<br/>(Prefix + sequence, null CIN fields)"]
  Class -->|Foreign / Unknown| Diag["Diagnostic Builder"]
  CinParse --> Ref["Reference & Cross-Segment Validators<br/>(State, NIC-2008/2004, Class, Year, OPC >= 2014)"]
  LlpinParse --> Ref
  Ref --> Dup["Batch Duplicate Detector<br/>(O(n) Map by normalized key)"]
  Diag --> Dup
  Dup --> Res["Final Status Resolution<br/>(VALID_FORMAT / CHECK / INVALID)"]
```

### Application Layers

```mermaid
flowchart TB
  UI["React 19 UI Layer (src/components/, src/App.tsx)"] --> Engine["Domain Public API: validateBatch() (src/domain/)"]
  UI --> Utils["Browser I/O Utilities (src/utils/csvParser.ts, fileImport.ts, csvExport.ts)"]
  Engine --> Domain["Pure TypeScript Modules<br/>normalizers · parsers · validators · references · types"]
  Utils -->|Extracted lines| UI
  Engine -->|BatchValidationResult| UI
```

Further technical details are documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/VALIDATION_SPECIFICATION.md](docs/VALIDATION_SPECIFICATION.md).

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **UI Framework** | React (`^19.1.0`) | Component-based interactive dashboard |
| **Language** | TypeScript (`^5.8.3`, strict mode) | Discriminated unions, strict domain typing |
| **Build Tool** | Vite + `@vitejs/plugin-react` | Fast HMR dev server and production bundling |
| **Styling** | Tailwind CSS (`^4.1.7`) + `@tailwindcss/vite` | Dark corporate intelligence design system |
| **Icons** | Lucide React (`^0.511.0`) | Consistent, accessible vector iconography |
| **Testing** | Vitest (`^3.1.3`) | Unit & regression test suite for domain and CSV utilities |

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (tested with Node 20+)
- **npm** 9+

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/PRATIKSK7/filesure-cin-checker.git
cd filesure-cin-checker

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev
```

### Available Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run typecheck` | Run strict TypeScript compiler checks (`tsc -b --pretty false`) |
| `npm test` | Execute the Vitest unit and regression test suite (`vitest run`) |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Synthetic Example Usage

All identifiers below are **synthetic test patterns** designed to exercise specific validation paths (never real company records):

```text
L62011MH2019PLC000001
U74900OR2005PTC000002
ABA-0001
aba0002
U74900CG2021PTC000003
U74900MH2018PTC00001
ABA-0001
NOT-VALID-ID
```

| Input | Type | Expected Status | Explanation |
| :--- | :--- | :--- | :--- |
| `L62011MH2019PLC000001` | CIN | `VALID_FORMAT` | Valid 21-char CIN, confirmed `MH` state & `PLC` class |
| `U74900OR2005PTC000002` | CIN | `VALID_FORMAT` | Legacy `OR` (Odisha) state code (`INFO` diagnostic) |
| `ABA-0001` (line 3) | LLPIN | `VALID_FORMAT` | Canonical domestic LLPIN; first occurrence |
| `aba0002` | LLPIN | `CHECK` | Lowercase normalized + missing hyphen (`ABA-0002` warning) |
| `U74900CG2021PTC000003` | CIN | `CHECK` | `CG` is an unverified CIN state alias in current evidence |
| `U74900MH2018PTC00001` | CIN | `INVALID` | 20 characters instead of 21 |
| `ABA-0001` (line 7) | LLPIN | `CHECK` | Duplicate occurrence (`Duplicate #2/2`) |
| `NOT-VALID-ID` | Unknown | `INVALID` | Does not match CIN, LLPIN, or foreign heuristic |

---

## Automated Testing

The repository includes **50 automated tests across 8 test files** covering domain normalization, candidate classification, CIN/LLPIN structural parsing, historical & unverified state codes, dynamic future-year checks, OPC year rules, duplicate tracking, 5,000-row batch performance, CSV/TXT import, and formula-safe CSV export:

```bash
npm test
# Test Files  8 passed (8)
#      Tests  50 passed (50)
```

---

## Transparency & Limitations

1. **No Live MCA Lookup:** FileSure operates offline. It cannot verify whether a CIN or LLPIN corresponds to an active, struck-off, or dissolved entity on the MCA21 portal.
2. **No Checksum Algorithm:** Neither Indian CINs nor LLPINs include a published mathematical check-digit algorithm; structural validity only confirms format compliance.
3. **Conservative Unverified Handling:** Where official MCA documentation lists state abbreviations (e.g., `CG`, `UK`, `DH`, `LA`, `LD`) without confirmed CIN issuance evidence, FileSure flags them as `CHECK` rather than marking potentially valid identifiers `INVALID`.
4. **NIC-2004 & NIC-2008 Coverage:** Legacy CINs may use NIC-2004 2-digit divisions while newer CINs use NIC-2008. Unknown numeric divisions emit `CHECK`.

---

## Privacy & Security

- **Zero Network Calls:** All validation, file parsing, and CSV generation run in browser memory.
- **No Persistent Storage:** User-entered identifiers are never saved to `localStorage`, `sessionStorage`, or IndexedDB.
- **Spreadsheet Formula Protection:** Exported CSV cells beginning with `=`, `+`, `-`, or `@` are neutralized to prevent CSV formula injection in Excel or Google Sheets without altering on-screen results.

---

## Project Structure

```text
filesure-cin-checker/
├── docs/
│   ├── ARCHITECTURE.md               # System layers & data flow documentation
│   ├── VALIDATION_SPECIFICATION.md     # Evidence-audited CIN/LLPIN specification
│   └── assets/
│       ├── filesure-github-banner.png  # 1600×900 dark GitHub hero banner
│       └── screenshots/                # Authentic desktop & mobile UI captures
├── src/
│   ├── domain/                         # Pure TypeScript validation engine (React-free)
│   │   ├── engine/                     # Batch orchestrator & status resolver
│   │   ├── normalizers/                # Whitespace, Unicode & case normalization
│   │   ├── parsers/                    # Classifier, CIN & LLPIN structural parsers
│   │   ├── references/                 # Evidence-tiered state, class & NIC tables
│   │   ├── types/                      # Discriminated unions & diagnostic types
│   │   └── validators/                 # Segment & cross-segment validators
│   ├── utils/                          # CSV parser, TXT importer & formula-safe CSV export
│   ├── components/                     # Dark dashboard UI (layout, input, results, ui)
│   ├── App.tsx                         # Main application state & workspace orchestration
│   └── styles/                         # Tailwind CSS v4 theme & tokens
├── tests/                              # Vitest suites (domain, normalizers, utils)
├── ai-chats/                           # AI-assisted development export guide
└── package.json
```

---

## Roadmap

- Optional Web Worker offloading for batches exceeding 25,000+ identifiers.
- Keyboard shortcut reference popover (`?`) for power-user triage.
- Static deployment configuration (Vercel / Cloudflare Pages) with strict CSP headers.

---

## Meet the Developer

FileSure was independently designed and engineered as a practical software engineering project—bringing together deterministic validation logic, strict TypeScript domain architecture, responsive frontend engineering, and evidence-audited technical documentation.

<table>
  <tr>
    <td width="100%" valign="top">
      <h3>Pratik S Kanoj</h3>
      <p>
        <strong>B.Tech Computer Science Engineering — Artificial Intelligence &amp; Machine Learning</strong><br />
        <sub>Dayananda Sagar University &nbsp;•&nbsp; Class of 2027</sub>
      </p>
      <p>
        Focused on building practical software products, intelligent systems, and reliable user-facing applications—combining clean system design, strong validation guarantees, and thoughtful product interfaces.
      </p>
      <p>
        <strong>Technical Focus:</strong>
        &nbsp;<code>Artificial Intelligence &amp; ML</code>
        &nbsp;<code>Python &amp; Software Development</code>
        &nbsp;<code>Generative &amp; Agentic AI</code>
        &nbsp;<code>Full-Stack Development</code>
        &nbsp;<code>Automation &amp; Intelligent Systems</code>
      </p>
      <p>
        <a href="https://github.com/PRATIKSK7">
          <img src="https://img.shields.io/badge/GitHub-PRATIKSK7-0B1220?style=for-the-badge&logo=github&logoColor=06B6D4" alt="GitHub — PRATIKSK7" />
        </a>
        &nbsp;
        <a href="https://www.linkedin.com/in/pratik-s-kanoj-a81432300/">
          <img src="https://img.shields.io/badge/LinkedIn-Pratik_S_Kanoj-0B1220?style=for-the-badge&logo=linkedin&logoColor=38BDF8" alt="LinkedIn — Pratik S Kanoj" />
        </a>
      </p>
    </td>
  </tr>
</table>

### Featured Projects

| Project | Overview | Repository |
| :--- | :--- | :--- |
| **Falcon AI** | AI assistant and intelligent automation project | [PRATIKSK7/falcon-ai](https://github.com/PRATIKSK7/falcon-ai) |
| **AI Hematologist** | End-to-end AI hematology analysis system using Computer Vision, Deep Learning, and Generative AI for microscopic blood smear diagnostics | [PRATIKSK7/AI_Hematologist](https://github.com/PRATIKSK7/AI_Hematologist) |
| **LIVORA AI** | Livability Intelligence &amp; Location Recommendation Platform with 3D Whitefield Digital Twin and Dual-View AR | [PRATIKSK7/LIVORA-AI](https://github.com/PRATIKSK7/LIVORA-AI) |
