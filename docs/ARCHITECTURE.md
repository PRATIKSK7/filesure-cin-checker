# Architecture Overview — FileSure CIN & LLPIN Checker

This document describes the technical architecture of the FileSure CIN & LLPIN Checker, detailing module boundaries, data flow, and privacy guarantees.

---

## 1. Application Layers

The codebase is organized into three strictly separated layers:

```text
src/
├── domain/          # Pure TypeScript validation engine (zero React/DOM dependencies)
├── utils/           # Pure browser/file utilities (CSV parser, importer, exporter, filters)
└── components/      # React 19 UI components + App.tsx state orchestrator
```

- **`src/domain/`** has zero imports from `react`, `react-dom`, or browser DOM APIs. It runs identically in Vitest (`node` environment) and in the browser.
- **`src/utils/`** handles local file reading, RFC 4180 CSV parsing/serialization, formula-injection sanitization, and non-mutating result filtering.
- **`src/components/`** renders the enterprise UI, manages transient UI state (filters, search, expanded rows, pending CSV column selection), and delegates all validation to `validateBatch()` from `src/domain`.

---

## 2. Domain Validation Pipeline

Every batch validation call (`validateBatch(rawText, options?)` in `src/domain/engine/validateBatch.ts`) executes four deterministic stages:

```text
Raw Multi-Line Text
   │
   ▼
[ Stage 1: Input Normalization ]      (src/domain/normalizers/inputNormalizer.ts)
   │
   ▼
[ Stage 2: Classification & Parsing ] (src/domain/parsers/classifier.ts, cinParser.ts, llpinParser.ts)
   │
   ▼
[ Stage 3: Reference & Rule Checks ]  (src/domain/validators/cinValidator.ts, llpinValidator.ts)
   │
   ▼
[ Stage 4: Batch Duplicate & Status ] (src/domain/engine/validateBatch.ts)
```

---

## 3. Input Normalization

`normalizeBatchInput` splits input on `\r?\n`, tracks `blankLinesSkipped`, and preserves 1-indexed `lineNumber` and exact `rawInput` on every non-blank line:

1. Strips BOM (`\uFEFF`) and zero-width characters (`\u200B`–`\u200D`, `\u2060`).
2. Converts NBSP (`\u00A0`) to space and trims leading/trailing ASCII spaces/tabs.
   - Leading/trailing standard ASCII spaces/tabs emit **no diagnostic**.
   - Removed BOM, zero-width chars, or edge NBSP emit `INFO` (`INVISIBLE_WHITESPACE_STRIPPED`).
3. Strips internal ASCII spaces/tabs (including internal NBSP) and emits `WARNING` (`INPUT_WHITESPACE_CLEANED` → `CHECK`).
4. Uppercases ASCII letters and emits `INFO` (`LOWERCASE_NORMALIZED`) without downgrading `VALID_FORMAT`.
5. **Never** strips arbitrary punctuation (`.`, `,`, `/`, `;`, etc.) so malformed strings fail structural validation visibly.

---

## 4. Classification and Parsing

`classifyCandidate` evaluates `normalizedInput` in strict top-to-bottom precedence:

1. **Foreign Heuristic (`^F-?[0-9]{4,6}$`):** Classified as `UNKNOWN` (`FOREIGN_ENTITY_OUT_OF_SCOPE` → `INVALID`).
2. **Canonical LLPIN (`^([A-Z]{3})-([0-9]{4})$`):** Parsed by `parseCanonicalLlpin`.
3. **Unhyphenated LLPIN (`^([A-Z]{3})([0-9]{4})$`):** Parsed by `parseUnhyphenatedLlpin` (`hadHyphen: false`).
4. **CIN-like Candidate:** Routed to `parseCinSegments` (pure index slicing at `[0]`, `[1..5]`, `[6..7]`, `[8..11]`, `[12..14]`, `[15..20]` when length is 21; otherwise `CIN_INVALID_LENGTH`).
5. **Malformed LLPIN-like Candidate:** Routed to `LLPIN` (`LLPIN_INVALID_FORMAT`).
6. **Unknown Fallback:** Routed to `UNKNOWN` (`UNKNOWN_IDENTIFIER_FORMAT`).

Parsers perform **no** reference-table lookups—structural slicing is completely decoupled from semantic validation.

---

## 5. Validation Diagnostics & Reference Tables

Reference tables in `src/domain/references/` are pre-indexed into `ReadonlyMap`s at module load with explicit `evidenceTier` metadata:

- `stateCodes.ts`: Separates 33 current CIN codes (`VALID_FORMAT`), 5 secondary-supported historical codes (`OR`, `UR`, `TG`, `DD`, `DN` → `VALID_FORMAT` + `INFO`), and 7 unverified MCA statistical/secondary aliases (`CG`, `UK`, `UA`, `DH`, `LA`, `LD`, `LH` → `CHECK`). Unrecognized `[A-Z]{2}` codes emit `CHECK`.
- `companyClassifications.ts`: 12 documented 3-letter codes (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `ULL`, `ULT`, `GAP`, `GAT`). Unrecognized `[A-Z]{3}` codes emit `CHECK`.
- `nicDivisions.ts`: MoSPI NIC-2008 and legacy NIC-2004 2-digit divisions. `00000` and unrecognized numeric divisions emit `CHECK`.

`resolveValidationStatus` enforces strict precedence: `ERROR` (`INVALID`) > `WARNING` (`CHECK`) > `INFO` / Clean (`VALID_FORMAT`).

---

## 6. Duplicate Detection & Batch Processing

- `validateBatch` performs two linear passes using `Map<string, number>` keyed by `normalizedInput`, achieving $O(N)$ time complexity (validated at 5,000+ rows in `< 100ms`).
- Every duplicate row carries `isDuplicate: true`, `occurrenceIndex`, and `duplicateCount`.
- Occurrence `#1` retains its individual status; occurrences `#2+` are downgraded to `CHECK` (`BATCH_DUPLICATE_IDENTIFIER`) unless already `INVALID`.
- `BatchValidationResult.summary` aggregates exact counts across all non-blank rows.

---

## 7. UI Integration & Import/Export Flow

- **`App.tsx`** holds `rawInput`, `importedFileName`, `validatedInputSnapshot`, `batchResult`, filter/search state, and `expandedLineNumbers`.
- Editing the textarea never mutates `batchResult`; a non-blocking stale-results notice prompts the user to re-validate.
- **Import Flow (`IdentifierInput.tsx`, `CsvColumnSelector.tsx`, `fileImport.ts`, `csvParser.ts`):**
  - `.txt` files populate `rawInput` directly without auto-validating.
  - `.csv` files are parsed locally, analyzed for recognized headers (`analyzeCsvStructure`), previewed, and extracted via `extractCsvColumnAsLines` only after user confirmation. Unrecognized first rows are never silently discarded.
- **Export Flow (`ResultsTable.tsx`, `ResultFilters.tsx`, `csvExport.ts`):**
  - `buildValidationCsv` serializes all 23 columns with UTF-8 BOM, RFC 4180 escaping, and `sanitizeCsvFormulaCell` (`=`, `+`, `-`, `@` prefixed with `'`) applied exclusively to exported cells.
  - `downloadCsvContent` creates a temporary `Blob` URL, triggers download, and revokes the object URL immediately.

---

## 8. Browser-Local Privacy Boundary

- **Zero Backend / Zero Telemetry:** No `fetch`, `XMLHttpRequest`, `WebSocket`, or analytics calls exist anywhere in the codebase.
- **Zero Persistence:** Imported files and pasted identifiers live only in React component memory and are cleared on page reload or clicking **Clear**.
- **Untrusted Input Handling:** Imported text is never evaluated as code or inserted via `dangerouslySetInnerHTML`.
