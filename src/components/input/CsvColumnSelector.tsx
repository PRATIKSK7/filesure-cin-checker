import { useMemo, useState } from 'react';
import { Check, FileSpreadsheet, X } from 'lucide-react';
import {
  analyzeCsvStructure,
  extractCsvColumnAsLines,
} from '../../utils/csvParser';

interface CsvColumnSelectorProps {
  readonly fileName: string;
  readonly rows: readonly (readonly string[])[];
  readonly onConfirm: (extractedLines: string, fileName: string) => void;
  readonly onCancel: () => void;
}

const PREVIEW_LIMIT = 5;

/**
 * Dark-themed inline CSV column & header-row selector with live preview before populating the textarea.
 */
export function CsvColumnSelector({
  fileName,
  rows,
  onConfirm,
  onCancel,
}: CsvColumnSelectorProps) {
  const initialAnalysis = useMemo(() => analyzeCsvStructure(rows), [rows]);

  const [hasHeader, setHasHeader] = useState<boolean>(initialAnalysis.hasHeader);
  const [selectedColumnIndex, setSelectedColumnIndex] = useState<number | null>(
    initialAnalysis.suggestedColumnIndex,
  );

  const analysis = useMemo(
    () => analyzeCsvStructure(rows, hasHeader),
    [rows, hasHeader],
  );

  const handleHeaderToggle = (nextHasHeader: boolean) => {
    setHasHeader(nextHasHeader);
    const nextAnalysis = analyzeCsvStructure(rows, nextHasHeader);
    if (
      selectedColumnIndex === null &&
      nextAnalysis.suggestedColumnIndex !== null
    ) {
      setSelectedColumnIndex(nextAnalysis.suggestedColumnIndex);
    }
  };

  const previewValues = useMemo(() => {
    if (selectedColumnIndex === null) return [];
    const startIndex = hasHeader ? 1 : 0;
    const items: string[] = [];
    const end = Math.min(rows.length, startIndex + PREVIEW_LIMIT);
    for (let i = startIndex; i < end; i++) {
      items.push(rows[i]?.[selectedColumnIndex] ?? '');
    }
    return items;
  }, [rows, hasHeader, selectedColumnIndex]);

  const canConfirm =
    selectedColumnIndex !== null && analysis.dataRowCount > 0;

  const handleConfirm = () => {
    if (selectedColumnIndex === null) return;
    const extracted = extractCsvColumnAsLines(
      rows,
      selectedColumnIndex,
      hasHeader,
    );
    onConfirm(extracted, fileName);
  };

  return (
    <div
      role="region"
      aria-label="CSV column selection"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          onCancel();
        }
      }}
      className="animate-details-reveal mt-3 rounded-xl border border-cyan-400/35 bg-[#081225] p-3.5 sm:p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          <div>
            <h3 className="text-xs font-semibold text-white">
              Configure CSV import:{' '}
              <span className="font-mono font-medium text-cyan-300">{fileName}</span>
            </h3>
            <p className="text-[11px] text-slate-400 tabular-nums">
              {rows.length} {rows.length === 1 ? 'row' : 'rows'} parsed ·{' '}
              {analysis.columns.length}{' '}
              {analysis.columns.length === 1 ? 'column' : 'columns'} detected
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel CSV import"
          className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-200">
          <input
            type="checkbox"
            checked={hasHeader}
            onChange={(event) => handleHeaderToggle(event.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 text-cyan-500 focus:ring-cyan-400"
          />
          <span>First row contains column headers</span>
        </label>

        <span className="text-[11px] text-slate-400 tabular-nums">
          {analysis.dataRowCount} data{' '}
          {analysis.dataRowCount === 1 ? 'row' : 'rows'} will be imported
        </span>
      </div>

      <div className="mt-3">
        <div className="text-[11px] font-medium text-slate-300">
          Select the column containing CIN / LLPIN identifiers:
        </div>

        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {analysis.columns.map((col) => {
            const isSelected = selectedColumnIndex === col.index;
            const label =
              hasHeader && col.headerName !== null
                ? col.headerName
                : `Column ${col.index + 1}`;

            return (
              <button
                key={col.index}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedColumnIndex(col.index)}
                className={`flex cursor-pointer flex-col items-start rounded-lg border px-3 py-2 text-left transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/50'
                    : 'border-slate-700/80 bg-[#0d1930] hover:border-slate-600 hover:bg-[#11203d]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-white">
                    {label}
                  </span>
                  {col.isRecognizedHeader && (
                    <span className="shrink-0 rounded border border-cyan-400/30 bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium text-cyan-200">
                      Recommended
                    </span>
                  )}
                </div>
                <span className="mt-1 w-full truncate font-mono text-[11px] text-slate-400">
                  {col.sampleValue.length > 0
                    ? `Sample: ${col.sampleValue}`
                    : 'Sample: (empty)'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedColumnIndex === null ? (
        <p className="mt-3 text-xs text-amber-300">
          No recognized CIN/LLPIN header was detected. Please select a column above to preview and
          import.
        </p>
      ) : (
        <div className="mt-3 rounded-lg border border-slate-800 bg-[#060b16] p-2.5">
          <div className="text-[11px] font-medium text-slate-400">
            Preview (first {previewValues.length} of {analysis.dataRowCount} rows)
          </div>
          {previewValues.length === 0 ? (
            <p className="mt-1.5 text-xs text-slate-500">
              No data rows available in this selection.
            </p>
          ) : (
            <ul className="mt-1.5 space-y-1 font-mono text-xs text-slate-200">
              {previewValues.map((val, idx) => (
                <li
                  key={idx}
                  className="truncate rounded bg-slate-900/90 px-2 py-0.5"
                >
                  {val.length > 0 ? val : <span className="text-slate-500">(empty cell)</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer rounded-lg border border-slate-700 bg-[#0d1930] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={!canConfirm}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:from-cyan-400 hover:to-blue-500 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Import selected column
        </button>
      </div>
    </div>
  );
}
