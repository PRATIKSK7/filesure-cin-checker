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
 * Validates that the selected filename matches the expected extension.
 */
export function validateFileExtension(
  fileName: string,
  expected: SupportedImportFormat,
): boolean {
  const lower = fileName.trim().toLowerCase();
  return lower.endsWith(`.${expected}`);
}

/**
 * Processes raw text read from a .txt file while preserving exact imported text.
 */
export function processTxtContent(
  content: string,
  fileName: string,
): TxtImportResult {
  if (!validateFileExtension(fileName, 'txt')) {
    return {
      ok: false,
      error: `Unsupported file type for "${fileName}". Please select a .txt file.`,
    };
  }

  if (content.length === 0) {
    return {
      ok: false,
      error: `"${fileName}" is empty (0 bytes).`,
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
 * Processes raw text read from a .csv file locally into rows and structure metadata.
 */
export function processCsvContent(
  content: string,
  fileName: string,
): CsvFileReadResult {
  if (!validateFileExtension(fileName, 'csv')) {
    return {
      ok: false,
      error: `Unsupported file type for "${fileName}". Please select a .csv file.`,
    };
  }

  const parsed = parseCsv(content);
  if (!parsed.ok) {
    return {
      ok: false,
      error: `Could not read "${fileName}": ${parsed.error}`,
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
 * Reads a browser File object locally using File.text() with clear error handling.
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
      error: `Failed to read "${file.name}". Please ensure the file is readable and try again.`,
    };
  }
}
