import {
  type ChangeEvent,
  type KeyboardEvent,
  type RefObject,
  useId,
  useMemo,
  useState,
} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  FileText,
  Loader2,
  SearchCheck,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  processCsvContent,
  processTxtContent,
  readLocalTextFile,
} from '../../utils/fileImport';
import { CsvColumnSelector } from './CsvColumnSelector';

/**
 * Synthetic structural test patterns covering all validation paths.
 * Explicitly test patterns only — not real registered companies or LLPs.
 */
export const SYNTHETIC_SAMPLE_INPUT = [
  'L62011MH2019PLC000001',
  'U74900OR2005PTC000002',
  'ABA-0001',
  'aba0002',
  'U74900CG2021PTC000003',
  'U74900MH2018PTC00001',
  'ABA-0001',
  'NOT-VALID-ID',
].join('\n');

interface PendingCsvImport {
  readonly fileName: string;
  readonly rows: readonly (readonly string[])[];
}

interface IdentifierInputProps {
  readonly value: string;
  readonly importedFileName: string | null;
  readonly txtInputRef: RefObject<HTMLInputElement | null>;
  readonly csvInputRef: RefObject<HTMLInputElement | null>;
  readonly textareaRef: RefObject<HTMLTextAreaElement | null>;
  readonly onChange: (nextValue: string) => void;
  readonly onImportContent: (nextValue: string, fileName: string) => void;
  readonly onDismissImportedFile: () => void;
  readonly onValidate: () => void;
  readonly onClear: () => void;
  readonly onLoadSample: (sampleValue: string) => void;
  readonly hasStaleResults: boolean;
}

/**
 * Dark midnight-navy Identifier Validation Workspace with cyan focus glow and local TXT/CSV import.
 */
export function IdentifierInput({
  value,
  importedFileName,
  txtInputRef,
  csvInputRef,
  textareaRef,
  onChange,
  onImportContent,
  onDismissImportedFile,
  onValidate,
  onClear,
  onLoadSample,
  hasStaleResults,
}: IdentifierInputProps) {
  const textareaId = useId();
  const helperId = useId();

  const [isReadingFile, setIsReadingFile] = useState<boolean>(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [pendingCsv, setPendingCsv] = useState<PendingCsvImport | null>(null);

  const { characterCount, nonEmptyLineCount } = useMemo(() => {
    const chars = value.length;
    if (chars === 0) {
      return { characterCount: 0, nonEmptyLineCount: 0 };
    }
    const lines = value.split(/\r?\n/);
    let nonEmpty = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line !== undefined && line.trim().length > 0) {
        nonEmpty++;
      }
    }
    return { characterCount: chars, nonEmptyLineCount: nonEmpty };
  }, [value]);

  const canValidate = nonEmptyLineCount > 0;
  const canClear = value.length > 0 || importedFileName !== null || pendingCsv !== null;

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && canValidate) {
      event.preventDefault();
      onValidate();
    }
  };

  const handleTxtSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setImportError(null);
    setImportNotice(null);
    setPendingCsv(null);
    setIsReadingFile(true);

    const readResult = await readLocalTextFile(file);
    setIsReadingFile(false);

    if (!readResult.ok) {
      setImportError(readResult.error);
      return;
    }

    const processed = processTxtContent(readResult.content, file.name);
    if (!processed.ok) {
      setImportError(processed.error);
      return;
    }

    onImportContent(processed.content, processed.fileName);
    setImportNotice(
      processed.isWhitespaceOnly
        ? `Imported "${processed.fileName}" (whitespace only). Review before validating.`
        : `Imported ${processed.lineCount} ${processed.lineCount === 1 ? 'line' : 'lines'} from "${processed.fileName}". Review and click Validate Identifiers.`,
    );
  };

  const handleCsvSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setImportError(null);
    setImportNotice(null);
    setPendingCsv(null);
    setIsReadingFile(true);

    const readResult = await readLocalTextFile(file);
    setIsReadingFile(false);

    if (!readResult.ok) {
      setImportError(readResult.error);
      return;
    }

    const processed = processCsvContent(readResult.content, file.name);
    if (!processed.ok) {
      setImportError(processed.error);
      return;
    }

    setPendingCsv({
      fileName: processed.fileName,
      rows: processed.rows,
    });
  };

  const handleCsvConfirm = (extractedLines: string, fileName: string) => {
    onImportContent(extractedLines, fileName);
    setPendingCsv(null);
    setImportError(null);
    const count = extractedLines.length === 0 ? 0 : extractedLines.split('\n').length;
    setImportNotice(
      `Loaded ${count} ${count === 1 ? 'row' : 'rows'} from "${fileName}". Review and click Validate Identifiers.`,
    );
  };

  const handleClearAll = () => {
    setImportError(null);
    setImportNotice(null);
    setPendingCsv(null);
    onClear();
  };

  return (
    <section
      aria-labelledby="workspace-heading"
      className="fs-card-workspace overflow-hidden"
    >
      <input
        ref={txtInputRef}
        type="file"
        accept=".txt,text/plain"
        aria-label="Choose TXT file to import"
        onChange={handleTxtSelected}
        className="hidden"
      />
      <input
        ref={csvInputRef}
        type="file"
        accept=".csv,text/csv"
        aria-label="Choose CSV file to import"
        onChange={handleCsvSelected}
        className="hidden"
      />

      {/* Workspace Header */}
      <div className="flex flex-col gap-3 border-b border-slate-800/90 px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.18)]">
            <SearchCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="workspace-heading"
                className="text-sm font-semibold text-white"
              >
                Identifier Validation Workspace
              </h2>
              {importedFileName && (
                <span
                  title={importedFileName}
                  className="inline-flex items-center gap-1 rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[11px] font-medium text-cyan-200"
                >
                  <FileText className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                  <span className="max-w-[150px] truncate font-mono">{importedFileName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setImportNotice(null);
                      onDismissImportedFile();
                    }}
                    aria-label="Clear imported file indicator"
                    className="cursor-pointer rounded p-0.5 text-cyan-300 hover:bg-cyan-500/20 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Paste multiple CIN or LLPIN identifiers (one per line), import a file, or load
              sample data.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setImportError(null);
              setImportNotice(null);
              setPendingCsv(null);
              onLoadSample(SYNTHETIC_SAMPLE_INPUT);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d1930] px-3 py-1.5 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/40 hover:bg-[#132240] hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
          >
            <Database className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            Sample Data
          </button>

          <button
            type="button"
            onClick={() => txtInputRef.current?.click()}
            disabled={isReadingFile}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d1930] px-3 py-1.5 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/40 hover:bg-[#132240] hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
          >
            <FileText className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            Import TXT
          </button>

          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            disabled={isReadingFile}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d1930] px-3 py-1.5 text-xs font-medium text-slate-200 transition-all hover:border-cyan-400/40 hover:bg-[#132240] hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            Import CSV
          </button>
        </div>
      </div>

      {/* Textarea Body */}
      <div className="p-4 sm:p-5">
        <label htmlFor={textareaId} className="sr-only">
          Enter CIN or LLPIN identifiers (one per line)
        </label>
        <textarea
          ref={textareaRef}
          id={textareaId}
          aria-describedby={helperId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={5}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder={
            'Enter CIN or LLPIN (one per line)...\nL62011MH2019PLC000001\nU74900DL2020PTC000002\nABA-0001'
          }
          className="block min-h-[144px] w-full resize-y rounded-xl border border-slate-700/90 bg-[#060c18] px-3.5 py-3 font-mono text-[13px] leading-6 text-slate-100 transition-[border-color,box-shadow] placeholder:text-slate-500 focus:border-cyan-400 focus:ring-3 focus:ring-cyan-400/20 focus:outline-none"
        />

        {isReadingFile && (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0a1428] px-3 py-2 text-xs text-slate-200"
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" aria-hidden="true" />
            <span>Reading local file...</span>
          </div>
        )}

        {importError && (
          <div
            role="alert"
            className="mt-3 flex items-start justify-between gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{importError}</span>
            </div>
            <button
              type="button"
              onClick={() => setImportError(null)}
              aria-label="Dismiss import error"
              className="cursor-pointer rounded p-0.5 text-rose-300 hover:text-white focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:outline-none"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {importNotice && !importError && (
          <div
            role="status"
            className="mt-3 flex items-start justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/35 px-3 py-2 text-xs text-emerald-200"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <span>{importNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setImportNotice(null)}
              aria-label="Dismiss import notice"
              className="cursor-pointer rounded p-0.5 text-emerald-300 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {pendingCsv && (
          <CsvColumnSelector
            fileName={pendingCsv.fileName}
            rows={pendingCsv.rows}
            onConfirm={handleCsvConfirm}
            onCancel={() => setPendingCsv(null)}
          />
        )}

        {hasStaleResults && (
          <div
            role="status"
            className="mt-3 rounded-lg border border-amber-500/35 bg-amber-950/30 px-3 py-2 text-xs text-amber-200"
          >
            Input has changed since the last run. Displayed results still reflect your previous
            validation batch until you click <strong>Validate Identifiers</strong>.
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/90 bg-[#081022] px-4 py-3 sm:px-5">
        <p id={helperId} className="text-xs text-slate-400 tabular-nums">
          <span className="font-medium text-slate-200">
            {nonEmptyLineCount} {nonEmptyLineCount === 1 ? 'line' : 'lines'}
          </span>{' '}
          · {characterCount.toLocaleString()} chars ·{' '}
          <kbd className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            Ctrl/Cmd+Enter
          </kbd>
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleClearAll}
            disabled={!canClear}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d1930] px-3 py-2 text-xs font-medium text-slate-200 transition-all hover:border-slate-500 hover:text-white active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            Clear
          </button>

          <button
            type="button"
            onClick={onValidate}
            disabled={!canValidate}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(6,182,212,0.28)] transition-all hover:from-cyan-400 hover:to-blue-500 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:outline-none disabled:cursor-not-allowed disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:shadow-none sm:text-sm"
          >
            <Zap className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            Validate Identifiers
          </button>
        </div>
      </div>
    </section>
  );
}
