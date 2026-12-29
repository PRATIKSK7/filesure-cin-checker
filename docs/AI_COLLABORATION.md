# AI-Assisted Engineering Reflection — FileSure

This document records how **FileSure — Indian CIN & LLPIN Checker** was designed, audited, implemented, and deployed using an AI-assisted software engineering workflow. It distinguishes between **developer engineering decisions**, **AI-generated proposals/implementations**, **human review and corrections**, and **verifiable repository evidence**.

---

## 1. Collaboration Model & Division of Responsibility

| Role | Responsibility in FileSure |
| :--- | :--- |
| **Developer (Pratik S Kanoj)** | Defined product goals, compliance constraints, phase gates, policy decisions (whitespace, lowercase, historical codes, duplicates, non-inference), conducted specification and code audits, rejected over-claims, and approved releases. |
| **AI Coding Assistant** | Performed technical research, drafted specification & architecture docs, implemented TypeScript domain modules, React components, Vitest suites, Playwright verification scripts, and deployment configuration under strict constraints. |
| **Automated Verification** | Enforced correctness via `vitest run` (50 tests), `tsc -b --pretty false`, `vite build`, and live Playwright browser checks. |

---

## 2. Area-by-Area Engineering Breakdown

### Requirements Analysis & Phase Gating
- **Developer Decision:** Required a strict "inspect first, design second, implement third" workflow—prohibiting code generation until workspace inspection and authoritative CIN/LLPIN research were approved.
- **Evidence:** [docs/VALIDATION_SPECIFICATION.md](VALIDATION_SPECIFICATION.md) and [docs/ARCHITECTURE.md](ARCHITECTURE.md) were produced and audited before UI and deployment work.

### CIN & LLPIN Validation Specification
- **AI Contribution:** Drafted the 21-character CIN positional specification, 12 company classification codes, and LLPIN `AAA-1234` rules.
- **Developer Review & Correction:** Triggered two formal audit passes (Phase 2.1 and Phase 2.2) to remove contradictory rules, classify every claim by evidence tier (MCA-confirmed vs. secondary-source vs. unverified), and enforce that format validation never claims MCA existence.

### Reference Data & Historical-Code Handling
- **Developer Correction:** During the Phase 3.1 audit, identified that `DD` (Daman and Diu) and `DN` (Dadra and Nagar Haveli) had `modernEquivalent: 'DH'` in `src/domain/references/stateCodes.ts` even though the specification marked `DD`/`DN` -> `DH` CIN transition as unconfirmed.
- **Verification:** Removed `modernEquivalent` from `DD` and `DN` and added regression tests in `tests/domain/validationEngine.test.ts` confirming `VALID_FORMAT` + `INFO` without a `DH` hint, while keeping `OR` -> `OD`, `UR` -> `UT`, and `TG` -> `TS`.

### Layered Architecture
- **Engineering Decision:** Enforced strict separation between `src/domain/` (pure TypeScript, zero React/DOM imports), `src/utils/` (browser I/O and CSV helpers), and `src/components/` (React 19 UI).
- **Benefit:** Enables the full validation engine to execute identically in Node (Vitest) and browser memory without backend dependencies.

### React, TypeScript & Strict Typing
- **Implementation:** Built with React 19 (`^19.1.0`), TypeScript (`^5.8.3`, strict mode), discriminated unions in `src/domain/types/identifier.ts`, and `validateBatch(rawText)` as the single domain entry point consumed by `src/App.tsx`.

### CSV/TXT Parsing & Formula-Safe Exports
- **AI Implementation & Developer Audit:** Implemented RFC 4180 CSV parsing (`src/utils/csvParser.ts`), TXT import (`src/utils/fileImport.ts`), and 23-column CSV export (`src/utils/csvExport.ts`).
- **Correction:** Ensured unrecognized first CSV rows are **never** silently discarded as headers; users explicitly toggle "First row contains column headers" in `CsvColumnSelector.tsx`. Added UTF-8 BOM and formula-injection neutralization (`=`, `+`, `-`, `@`) only on exported cells without mutating displayed results.

### Duplicate Detection & Normalization
- **Policy & Performance:** Implemented two-pass $O(N)$ `Map<string, number>` duplicate tracking in `src/domain/engine/validateBatch.ts` so occurrence `#1` keeps its individual status and occurrences `#2+` downgrade to `CHECK` (unless `INVALID`).
- **Correction:** Audited `src/domain/normalizers/inputNormalizer.ts` and removed the `LOWERCASE_NORMALIZED` diagnostic so lowercase CIN/LLPIN inputs normalize cleanly without emitting unnecessary notices.

### Dashboard UX & Visual Refinements
- **Iterative Evolution:** Progressed from a minimal light layout through structured dark-theme redesigns to the final Corporate Identity Intelligence dashboard featuring clickable KPI filters, SVG analytics charts, 6-segment CIN anatomy cards, expandable diagnostic panels, and table pagination (50/100/200 rows).

### Automated Testing
- **Evidence:** `8` test files (`50` passing tests) covering `inputNormalizer`, `parsers`, `validationEngine`, `performance` (5,000+ identifiers), `csvParser`, `fileImport`, `csvExport`, and `resultFilters`.

### Security, GitHub Publication & Vercel Deployment
- **Security Audit:** Verified zero network calls for validation, zero `localStorage` persistence of user identifiers, `.gitignore` exclusions for `.env.*`, `.vercel/`, `*.zip`, and `node_modules/`, and clean `grep` scans for secrets or local paths.
- **Publication & Deployment:** Published to `https://github.com/PRATIKSK7/filesure-cin-checker`, deployed to Vercel (`https://filesure-cin-checker-zeta.vercel.app`), and verified all 15 live workflows on desktop (`1440×900`) and mobile (`390×844`) via Playwright.
