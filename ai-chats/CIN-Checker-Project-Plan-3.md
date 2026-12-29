# CIN Checker Project Plan (3)

**Curated conversation record**  
**Focus:** Phase 3.3 — File Import and CSV Export  
**Source:** User-provided PDF print capture  

## You said

Ran create and verify Phase 3.2 ZIP archive
The complete Phase 3.2 source archive has been created and
verified without modifying any application source files.
### Archive Details
- **Download / Archive Path:** [filesure-phase-3.2-review.zip]
(file:///Users/pratikskanoj/filesure-cin-checker/filesure-phase-
3.2-review.zip)
- **Archive Size:** 84K compressed (289,620 bytes
uncompressed across 62 archive entries)
### Verification Results
- **Integrity (unzip -t):** Passed — No errors detected 
in compressed data of filesure-phase-3.2-
review.zip.
- **Phase 3.2 Components & Utilities Included:**
- src/App.tsx, src/main.tsx, src/styles/index.css, 
src/utils/resultFilters.ts
- src/components/ui/Card.tsx
- src/components/layout/Header.tsx, MainLayout.tsx
- src/components/input/IdentifierInput.tsx
- src/components/results/SummaryCards.tsx, 
ResultFilters.tsx, ResultsTable.tsx, ResultRow.tsx, 
ResultDetails.tsx, StatusBadge.tsx, 
DiagnosticList.tsx, EmptyState.tsx
- **Phase 3.1 Domain, Tests, Docs & Configs Included:**
- Entire src/domain/ (types/, normalizers/, parsers/, 
references/, validators/, engine/, index.ts)
- Entire tests/ (tests/domain/, tests/normalizers/, 
tests/utils/resultFilters.test.ts)
- docs/VALIDATION_SPECIFICATION.md
- package.json, package-lock.json, tsconfig.json, 
tsconfig.app.json, tsconfig.node.json, 
vite.config.ts, vitest.config.ts, index.html
- **Excluded:** node_modules/, dist/, .git/, .DS_Store,
cache files (*.tsbuildinfo), .env* files, and browser
verification scripts.
Stopped here as requested—no Phase 3.3 work has started.

---

## ChatGPT said

Analyzed App.tsx:L1-135
Analyzed IdentifierInput.tsx:L1-162
Analyzed ResultFilters.tsx:L1-150
Analyzed ResultsTable.tsx:L1-118
Created csvParser.ts
Created fileImport.ts
Created csvExport.ts
Error: Individual quota reached. Please upgrade your subscription
to increase your limits. Resets in 167h10m52s. (Error ID:
256412ac-bbef-4714-9550-3c7c5dc03ccc-240)

---

## You said

Ran create and verify backup ZIP archive
The backup ZIP archive has been created and verified with 
unzip -t (No errors detected), without modifying,
deleting, or regenerating any source files.
- **Archive Path:** [filesure-phase-3.3-in-progress.zip]
(file:///Users/pratikskanoj/filesure-cin-checker/filesure-phase-
3.3-in-progress.zip)
- **Archive Size:** 89K
- **Included:** src/ (including csvParser.ts, 
fileImport.ts, csvExport.ts), tests/, docs/, 
package.json, package-lock.json, tsconfig.json, 
filesure-phase-3.…

---

## ChatGPT said

tsconfig.app.json, tsconfig.node.json, 
vite.config.ts, vitest.config.ts, and index.html.
- **Excluded:** node_modules/, dist/, .git/, .DS_Store, 
*.tsbuildinfo cache files, and .env* files.
Stopped here as requested.

---

## ChatGPT said

npm run build
> filesure-cin-checker@0.1.0 test
> vitest run
RUN  v3.2.7 /Users/pratikskanoj/filesure-cin-checker
✓ tests/domain/parsers.test.ts (4 tests) 5ms
✓ tests/normalizers/inputNormalizer.test.ts (6 tests) 8ms
✓ tests/domain/validationEngine.test.ts (12 tests) 20ms
✓ tests/utils/resultFilters.test.ts (4 tests) 5ms
✓ tests/domain/performance.test.ts (1 test) 41ms
Test Files  5 passed (5)
Tests  27 passed (27)
Start at  19:54:58
Duration  714ms (transform 470ms, setup 0ms, collect 1.07s,
tests 79ms, environment 2ms, prepare 946ms)
> filesure-cin-checker@0.1.0 typecheck
> tsc -b --pretty false
> filesure-cin-checker@0.1.0 build
> tsc -b && vite build
vite v7.3.8 building client environment for production...
✓ 1653 modules transformed.
dist/index.html                   0.48 kB │ gzip:  0.34 kB
dist/assets/index-CYxXIa2j.css   26.88 kB │ gzip:  5.65 kB
dist/assets/index-DlojBcR2.js   294.90 kB │ gzip: 86.15 kB
✓ built in 1.41s
pratikskanoj@pratiks-MacBook-Air filesure-cin-checker %

---

## You said

pratikskanoj@pratiks-MacBook-Air filesure-cin-checker % cd
/Users/pratikskanoj/filesure-cin-checker
echo "\n===== GIT STATUS ====="

git status --short
echo "\n===== CSV PARSER ====="
sed -n '1,260p' src/utils/csvParser.ts
echo "\n===== FILE IMPORT ====="
sed -n '1,220p' src/utils/fileImport.ts
echo "\n===== CSV EXPORT ====="
sed -n '1,280p' src/utils/csvExport.ts
===== GIT STATUS =====
fatal: not a git repository (or any of the parent directories): .git
===== CSV PARSER =====
/**
* Pure RFC-4180-compatible CSV parser and identifier-column
analyzer.
* Runs completely locally in memory; treats all file content as
untrusted text.
*/
export interface CsvColumnDescriptor {
readonly index: number;
readonly headerName: string | null;
readonly sampleValue: string;
readonly isRecognizedHeader: boolean;
}
export interface CsvStructureAnalysis {
readonly hasHeader: boolean;
readonly columns: readonly CsvColumnDescriptor[];
readonly suggestedColumnIndex: number | null;
readonly dataRowCount: number;
}
export type CsvParseResult =
| {
readonly ok: true;
readonly rows: readonly (readonly string[])[];
}
| {
readonly ok: false;
readonly error: string;
};

const RECOGNIZED_HEADER_NAMES: ReadonlySet<string> =
new Set([
'cin',
'llpin',
'cin/llpin',
'cin / llpin',
'cin or llpin',
'cin_llpin',
'cin-llpin',
'corporate identification number',
'corporate identity number',
'llp identification number',
'limited liability partnership identification number',
'identifier',
'identifiers',
]);
function normalizeHeaderKey(header: string): string {
return header.trim().toLowerCase().replace(/\s+/g, ' ');
}
export function isRecognizableIdentifierHeader(header: string):
boolean {
return
RECOGNIZED_HEADER_NAMES.has(normalizeHeaderKey(heade
r));
}
/**
* Parses CSV text supporting CRLF/LF, quoted fields, embedded
commas/newlines,
* and escaped double-quotes (""). Rejects malformed quoting
cleanly.
*/
export function parseCsv(rawText: string): CsvParseResult {
const text = rawText.startsWith('\uFEFF') ? rawText.slice(1) :
rawText;
if (text.trim().length === 0) {
return {
ok: false,
error: 'The CSV file is empty or contains only whitespace.',
};
}

const rows: string[][] = [];
let currentRow: string[] = [];
let currentField = '';
let inQuotes = false;
let justClosedQuote = false;
let fieldStarted = false;
for (let i = 0; i < text.length; i++) {
const ch = text[i];
if (ch === undefined) continue;
if (inQuotes) {
if (ch === '"') {
const next = text[i + 1];
if (next === '"') {
currentField += '"';
i++;
} else {
inQuotes = false;
justClosedQuote = true;
}
} else {
currentField += ch;
}
continue;
}
if (justClosedQuote) {
if (ch === ',') {
currentRow.push(currentField);
currentField = '';
justClosedQuote = false;
fieldStarted = false;
continue;
}
if (ch === '\r' || ch === '\n') {
if (ch === '\r' && text[i + 1] === '\n') {
i++;
}
currentRow.push(currentField);
rows.push(currentRow);
currentRow = [];
currentField = '';
justClosedQuote = false;

fieldStarted = false;
continue;
}
if (ch === ' ' || ch === '\t') {
// Tolerate trailing spaces after closing quote before
comma/newline
continue;
}
return {
ok: false,
error: Malformed CSV quoting near character ${i 
+ 1}: unexpected character "${ch}" after closing 
quote.,
};
}
if (ch === '"') {
if (fieldStarted && currentField.trim().length > 0) {
return {
ok: false,
error: Malformed CSV quoting near character ${i 
+ 1}: unexpected quote inside unquoted field.,
};
}
currentField = '';
inQuotes = true;
fieldStarted = true;
continue;
}
if (ch === ',') {
currentRow.push(currentField);
currentField = '';
fieldStarted = false;
continue;
}
if (ch === '\r' || ch === '\n') {
if (ch === '\r' && text[i + 1] === '\n') {
i++;
}
currentRow.push(currentField);
rows.push(currentRow);
currentRow = [];
currentField = '';

fieldStarted = false;
continue;
}
currentField += ch;
fieldStarted = true;
}
if (inQuotes) {
return {
ok: false,
error: 'Malformed CSV: unclosed quotation mark reached
before end of file.',
};
}
if (fieldStarted || currentRow.length > 0 || justClosedQuote) {
currentRow.push(currentField);
rows.push(currentRow);
}
// Filter out completely empty rows (e.g., blank separator lines)
const nonEmptyRows = rows.filter((row) =>
row.some((cell) => cell.trim().length > 0),
);
if (nonEmptyRows.length === 0) {
return {
ok: false,
error: 'No usable rows were found in the CSV file.',
};
}
return {
ok: true,
rows: nonEmptyRows,
};
}
const LIKELY_DATA_CELL_REGEX = /^(?:[LU][0-9]{5}[A-Z]{2}[0-
9]{4}[A-Z]{3}[0-9]{6}|[A-Z]{3}-?[0-9]{4})$/i;
/**
* Inspects parsed CSV rows to infer whether row 0 is a header
row and whether

* a recognizable CIN/LLPIN identifier column name exists.
*/
export function analyzeCsvStructure(
rows: readonly (readonly string[])[],
explicitHasHeader?: boolean,
): CsvStructureAnalysis {
const firstRow = rows[0] ?? [];
let maxColumns = 0;
for (let i = 0; i < rows.length; i++) {
const r = rows[i];
if (r && r.length > maxColumns) {
maxColumns = r.length;
}
}
const recognizedIndex = firstRow.findIndex((cell) =>
isRecognizableIdentifierHeader(cell),
);
let hasHeader: boolean;
if (explicitHasHeader !== undefined) {
hasHeader = explicitHasHeader;
} else if (recognizedIndex !== -1) {
hasHeader = true;
} else if (rows.length > 1) {
const firstRowLooksLikeData = firstRow.some((cell) =>
LIKELY_DATA_CELL_REGEX.test(cell.trim()),
);
hasHeader = !firstRowLooksLikeData;
} else {
hasHeader = false;
}
const dataStartIndex = hasHeader ? 1 : 0;
const dataRowCount = Math.max(0, rows.length -
dataStartIndex);
const columns: CsvColumnDescriptor[] = [];
for (let colIdx = 0; colIdx < maxColumns; colIdx++) {
const headerRaw = hasHeader ? (firstRow[colIdx] ?? '').trim() :
'';
const headerName = hasHeader && headerRaw.length > 0 ?
headerRaw : null;
const isRecognizedHeader =
headerName !== null &&

isRecognizableIdentifierHeader(headerName);
let sampleValue = '';
for (let rIdx = dataStartIndex; rIdx < rows.length; rIdx++) {
const candidate = (rows[rIdx]?.[colIdx] ?? '').trim();
if (candidate.length > 0) {
sampleValue = candidate;
break;
}
}
columns.push({
index: colIdx,
headerName,
sampleValue,
isRecognizedHeader,
});
}
let suggestedColumnIndex: number | null = null;
if (hasHeader) {
const match = columns.find((col) => col.isRecognizedHeader);
suggestedColumnIndex = match ? match.index : null;
}
===== FILE IMPORT =====
import {
analyzeCsvStructure,
type CsvStructureAnalysis,
parseCsv,
} from './csvParser';
export type SupportedImportFormat = 'txt' | 'csv';
export type TxtImportResult =
| {
readonly ok: true;
readonly fileName: string;
readonly content: string;
readonly isWhitespaceOnly: boolean;
readonly lineCount: number;
}
| {
readonly ok: false;

readonly error: string;
};
export type CsvFileReadResult =
| {
readonly ok: true;
readonly fileName: string;
readonly rows: readonly (readonly string[])[];
readonly analysis: CsvStructureAnalysis;
}
| {
readonly ok: false;
readonly error: string;
};
/**
* Validates that the selected filename matches the expected
extension.
*/
export function validateFileExtension(
fileName: string,
expected: SupportedImportFormat,
): boolean {
const lower = fileName.trim().toLowerCase();
return lower.endsWith(.${expected});
}
/**
* Processes raw text read from a .txt file while preserving exact
imported text.
*/
export function processTxtContent(
content: string,
fileName: string,
): TxtImportResult {
if (!validateFileExtension(fileName, 'txt')) {
return {
ok: false,
error: Unsupported file type for "${fileName}". 
Please select a .txt file.,
};
}
if (content.length === 0) {
return {

ok: false,
error: "${fileName}" is empty (0 bytes).,
};
}
const isWhitespaceOnly = content.trim().length === 0;
const lineCount = content.split(/\r?\n/).length;
return {
ok: true,
fileName,
content,
isWhitespaceOnly,
lineCount,
};
}
/**
* Processes raw text read from a .csv file locally into rows and
structure metadata.
*/
export function processCsvContent(
content: string,
fileName: string,
): CsvFileReadResult {
if (!validateFileExtension(fileName, 'csv')) {
return {
ok: false,
error: Unsupported file type for "${fileName}". 
Please select a .csv file.,
};
}
const parsed = parseCsv(content);
if (!parsed.ok) {
return {
ok: false,
error: Could not read "${fileName}": 
${parsed.error},
};
}
const analysis = analyzeCsvStructure(parsed.rows);
return {
ok: true,

fileName,
rows: parsed.rows,
analysis,
};
}
/**
* Reads a browser File object locally using File.text() with clear
error handling.
*/
export async function readLocalTextFile(file: File): Promise<
| { readonly ok: true; readonly content: string }
| { readonly ok: false; readonly error: string }
> {
try {
const content = await file.text();
return { ok: true, content };
} catch {
return {
ok: false,
error: Failed to read "${file.name}". Please 
ensure the file is readable and try again.,
};
}
}
===== CSV EXPORT =====
import type { ValidationResult, ValidationStatus } from '../domain';
import { countDiagnosticsBySeverity } from './resultFilters';
export const CSV_EXPORT_HEADERS = [
'Original Input',
'Normalized Input',
'Line Number',
'Identifier Type',
'Validation Status',
'Duplicate',
'Duplicate Occurrence',
'Duplicate Count',
'Listing Status',
'State Code',
'State Name',
'Incorporation Year',
'Company Classification',
'Company Classification Label',

'Industry Code',
'Industry Division Code',
'Industry Division Description',
'Registration Number',
'Error Count',
'Warning Count',
'Info Count',
'Diagnostic Codes',
'Diagnostic Messages',
] as const;
const FORMULA_INJECTION_REGEX = /^[\t\r ]*[=+\-@]/;
const STATUS_LABELS: Record<ValidationStatus, string> = {
VALID_FORMAT: 'Valid format',
CHECK: 'Needs checking',
INVALID: 'Invalid',
};
/**
* Protects exported user-controlled text cells against CSV
formula injection in spreadsheet apps.
* Never mutates the underlying ValidationResult or displayed UI
value.
*/
export function sanitizeCsvFormulaCell(value: string): string {
if (value.length === 0) return '';
return FORMULA_INJECTION_REGEX.test(value) ? '${value}
: value;
}
/**
* Escapes a single CSV cell per RFC 4180 (quotes fields with
commas, quotes, or newlines).
*/
export function escapeCsvCell(value: string): string {
if (
value.includes(',') ||
value.includes('"') ||
value.includes('\n') ||
value.includes('\r')
) {
return "${value.replace(/"/g, '""')}";
}
return value;

}
function serializeResultRow(result: ValidationResult): string {
const counts = countDiagnosticsBySeverity(result.diagnostics);
const diagnosticCodes = result.diagnostics.map((d) =>
d.code).join('; ');
const diagnosticMessages = result.diagnostics
.map((d) => [${d.severity}] ${d.message})
.join(' | ');
const isCin = result.identifierType === 'CIN';
const listingStatus =
isCin && result.listingStatus !== null
? ${result.listingStatusLabel ?? 
result.listingStatus} (${result.listingStatus})
: '';
const cells: readonly string[] = [
sanitizeCsvFormulaCell(result.rawInput),
sanitizeCsvFormulaCell(result.normalizedInput),
String(result.lineNumber),
result.identifierType === 'UNKNOWN' ? 'Unknown' :
result.identifierType,
STATUS_LABELS[result.status],
result.isDuplicate ? 'Yes' : 'No',
String(result.occurrenceIndex),
String(result.duplicateCount),
listingStatus,
isCin ? (result.stateCode ?? '') : '',
isCin ? (result.stateName ?? '') : '',
isCin && result.incorporationYear !== null ?
String(result.incorporationYear) : '',
isCin ? (result.companyClassification ?? '') : '',
isCin ? (result.companyClassificationLabel ?? '') : '',
isCin ? (result.industryCode ?? '') : '',
isCin ? (result.industryDivisionCode ?? '') : '',
isCin ? (result.industryDivisionDescription ?? '') : '',
result.registrationNumber ?? '',
String(counts.errorCount),
String(counts.warningCount),
String(counts.infoCount),
diagnosticCodes,
sanitizeCsvFormulaCell(diagnosticMessages),
];

return cells.map(escapeCsvCell).join(',');
}
export interface CsvBuildOptions {
/** Prepends UTF-8 BOM (\uFEFF) for Excel Unicode
compatibility (default: true). */
readonly includeBom?: boolean;
}
/**
* Serializes validation results into a UTF-8 RFC 4180 CSV string
with formula-injection protection.
*/
export function buildValidationCsv(
results: readonly ValidationResult[],
options?: CsvBuildOptions,
): string {
const includeBom = options?.includeBom ?? true;
const headerLine =
CSV_EXPORT_HEADERS.map(escapeCsvCell).join(',');
const lines = [headerLine, ...results.map(serializeResultRow)];
const body = lines.join('\r\n');
return includeBom ? \uFEFF${body} : body;
}
/**
* Triggers a local browser download for generated CSV content.
*/
export function downloadCsvContent(csvContent: string,
filename: string): void {
const blob = new Blob([csvContent], { type:
'text/csv;charset=utf-8;' });
const url = URL.createObjectURL(blob);
const anchor = document.createElement('a');
anchor.href = url;
anchor.download = filename;
anchor.style.display = 'none';
document.body.appendChild(anchor);
anchor.click();
document.body.removeChild(anchor);
URL.revokeObjectURL(url);
}
pratikskanoj@pratiks-MacBook-Air filesure-cin-checker %

---

## You said

pratikskanoj@pratiks-MacBook-Air filesure-cin-checker % cd
/Users/pratikskanoj/filesure-cin-checker
sed -n '220,340p' src/utils/csvParser.ts
const firstRowLooksLikeData = firstRow.some((cell) =>
LIKELY_DATA_CELL_REGEX.test(cell.trim()),
);
hasHeader = !firstRowLooksLikeData;
} else {
hasHeader = false;
}
const dataStartIndex = hasHeader ? 1 : 0;
const dataRowCount = Math.max(0, rows.length -
dataStartIndex);
const columns: CsvColumnDescriptor[] = [];
for (let colIdx = 0; colIdx < maxColumns; colIdx++) {
const headerRaw = hasHeader ? (firstRow[colIdx] ?? '').trim() :
'';
const headerName = hasHeader && headerRaw.length > 0 ?
headerRaw : null;
const isRecognizedHeader =
headerName !== null &&
isRecognizableIdentifierHeader(headerName);
let sampleValue = '';
for (let rIdx = dataStartIndex; rIdx < rows.length; rIdx++) {
const candidate = (rows[rIdx]?.[colIdx] ?? '').trim();
if (candidate.length > 0) {
sampleValue = candidate;
break;
}
}
columns.push({
index: colIdx,
headerName,
sampleValue,
isRecognizedHeader,
});

---

## ChatGPT said

}
let suggestedColumnIndex: number | null = null;
if (hasHeader) {
const match = columns.find((col) => col.isRecognizedHeader);
suggestedColumnIndex = match ? match.index : null;
}
return {
hasHeader,
columns,
suggestedColumnIndex,
dataRowCount,
};
}
/**
* Extracts all values from the selected column as one value per
line without discarding lines.
*/
export function extractCsvColumnAsLines(
rows: readonly (readonly string[])[],
columnIndex: number,
hasHeader: boolean,
): string {
const startIndex = hasHeader ? 1 : 0;
const values: string[] = [];
for (let i = startIndex; i < rows.length; i++) {
const row = rows[i];
if (!row) continue;
values.push(row[columnIndex] ?? '');
}
return values.join('\n');
}
pratikskanoj@pratiks-MacBook-Air filesure-cin-checker %

---
