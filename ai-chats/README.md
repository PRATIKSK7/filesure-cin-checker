# AI Collaboration Evidence & Conversation Index

This directory is the designated repository location for **genuine, unedited Markdown exports** of the AI-assisted development conversations behind **FileSure — Indian CIN & LLPIN Checker**.

> [!IMPORTANT]
> **Transcript Status:** The explanatory index (`ai-chats/README.md`), engineering reflection ([docs/AI_COLLABORATION.md](../docs/AI_COLLABORATION.md)), and reusable prompt templates ([docs/AI_PROMPTING_GUIDELINES.md](../docs/AI_PROMPTING_GUIDELINES.md)) are in place. Original conversation transcript exports (`01-*.md` – `07-*.md`) have **not yet been added** to this directory and must be exported verbatim by the project author—no transcripts have been fabricated or synthesized.

---

## 1. Project Development Overview

FileSure was built iteratively through structured, phase-gated AI collaboration:

1. **Discovery & Architecture First:** Workspace inspection, module boundary planning, and risk identification before writing application code.
2. **Evidence-Audited Specification:** Authoring and auditing [docs/VALIDATION_SPECIFICATION.md](../docs/VALIDATION_SPECIFICATION.md) across multiple review passes to separate official MCA/MoSPI evidence from secondary sources and engineering assumptions.
3. **Pure Domain Engine (`src/domain/`):** Implementing React-free normalization, classification, CIN/LLPIN structural parsing, reference tables, and $O(N)$ duplicate detection backed by Vitest.
4. **Browser-Local I/O (`src/utils/`):** Implementing RFC 4180 CSV parsing with explicit header confirmation, TXT import, and formula-injection-safe 23-column CSV export.
5. **Iterative UI & UX Refinement:** Evolving from the initial light workspace to the dark Corporate Identity Intelligence dashboard, followed by responsiveness, accessibility, and pagination refinements.
6. **GitHub & Vercel Publication:** Security/privacy audit, authentic Playwright screenshot capture, README portfolio presentation, and production deployment to Vercel (`https://filesure-cin-checker-zeta.vercel.app`).

---

## 2. AI Collaboration Workflow

```text
Developer Goal & Constraints
        │
        ▼
  AI Exploration / Proposal
        │
        ▼
  Developer Audit & Policy Decisions ──► Revisions (Spec, Code, Tests)
        │
        ▼
  Automated Verification (Vitest, tsc, Vite build, Playwright E2E)
```

---

## 3. Conversation Index

| Expected File | Phase / Scope | Status |
| :--- | :--- | :--- |
| `01-requirements-and-validation-specification.md` | Initial project brief, CIN/LLPIN research, Phase 2.1 & 2.2 specification audits | Pending Export (Supply Original Transcript) |
| `02-architecture-and-domain-design.md` | Layered architecture, data model, classification precedence | Pending Export (Supply Original Transcript) |
| `03-validation-engine-implementation.md` | Phase 3.1 domain engine, reference tables, `DD`/`DN` & lowercase audit fixes | Pending Export (Supply Original Transcript) |
| `04-csv-import-and-export.md` | Phase 3.3 TXT/CSV import, explicit header selection, 23-column formula-safe export | Pending Export (Supply Original Transcript) |
| `05-dashboard-and-ui-refinement.md` | Phase 3.2/3.4 UI, dark dashboard redesign, pagination & first-time UX | Pending Export (Supply Original Transcript) |
| `06-testing-and-quality-audit.md` | Phase 5 technical audit, Vitest suite (50 tests / 8 files), browser viewport checks | Pending Export (Supply Original Transcript) |
| `07-github-and-production-deployment.md` | Banner/screenshots, README polish, GitHub push & Vercel deployment | Pending Export (Supply Original Transcript) |

---

## 4. Technical Topics Covered

- Indian 21-character **CIN** positional anatomy and 7-character **LLPIN** (`AAA-1234`) rules.
- Evidence-tiered state/UT codes (33 confirmed, 5 historical secondary-supported, 7 unverified aliases).
- NIC-2008 and legacy NIC-2004 division coexistence.
- Strict **LLPIN non-inference** (never inferring state, year, listing, or industry from LLPINs).
- Normalization rules (`rawInput` preservation, invisible Unicode stripping, internal whitespace warnings, silent lowercase normalization).
- Batch duplicate tracking (`isDuplicate`, `occurrenceIndex`, `duplicateCount`) without quadratic complexity.
- Spreadsheet formula-injection protection (`=`, `+`, `-`, `@`) on CSV export.

---

## 5. Verified Engineering Decisions & Iterations

| Area | Decision / Correction Made During Review | Project Evidence |
| :--- | :--- | :--- |
| **Historical `DD` / `DN` Codes** | Removed unconfirmed `modernEquivalent: 'DH'` mapping from `DD` and `DN` entries after specification audit | `src/domain/references/stateCodes.ts`, `tests/domain/validationEngine.test.ts` |
| **Lowercase Normalization** | Stopped emitting `LOWERCASE_NORMALIZED` diagnostics so valid lowercase inputs stay clean `VALID_FORMAT` | `src/domain/normalizers/inputNormalizer.ts`, `tests/normalizers/inputNormalizer.test.ts` |
| **CSV Header Detection** | Prevented unrecognized first rows from being silently discarded as headers; added explicit header checkbox + column preview | `src/utils/csvParser.ts`, `src/components/input/CsvColumnSelector.tsx` |
| **Large-Batch Handling** | Added pagination (50/100/200 rows) and verified 5,000-row batch throughput in Vitest | `src/components/results/ResultsTable.tsx`, `tests/domain/performance.test.ts` |

---

## 6. Code Review & Verification Process

Every generated module and UI change was verified through:
- **Unit & Regression Tests:** `npm test` (`50` tests passing across `8` Vitest files).
- **Strict Type Checking:** `npm run typecheck` (`tsc -b --pretty false`).
- **Production Bundling:** `npm run build` (`tsc -b && vite build`).
- **Live Browser Verification:** Playwright checks across desktop (`1440×900`) and mobile (`390×844`) viewports against both local dev and live Vercel (`https://filesure-cin-checker-zeta.vercel.app`).

---

## 7. Distinction: Original Transcripts vs. Explanatory Documentation

- **Original Transcripts (`01-*.md` – `07-*.md`, when exported):** Verbatim, unedited records of prompts and responses from the AI sessions. Must preserve original wording, spelling, and sequence, with only secrets/local paths redacted.
- **Explanatory Documentation (`ai-chats/README.md`, `docs/AI_COLLABORATION.md`, `docs/AI_PROMPTING_GUIDELINES.md`):** Structured engineering summaries and reusable templates authored to help reviewers navigate the project's development methodology.
