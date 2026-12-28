/**
 * Core domain types for Indian CIN and LLPIN format validation.
 * Pure TypeScript definitions with zero UI or framework coupling.
 */

export type ValidationStatus = 'VALID_FORMAT' | 'CHECK' | 'INVALID';

export type IdentifierType = 'CIN' | 'LLPIN' | 'UNKNOWN';

export type DiagnosticSeverity = 'ERROR' | 'WARNING' | 'INFO';

export type EvidenceTier =
  | 'OFFICIALLY_SUPPORTED'
  | 'SECONDARY_SOURCE_SUPPORTED'
  | 'UNVERIFIED'
  | 'ENGINEERING_ASSUMPTION';

export type StateEvidenceCategory =
  | 'CONFIRMED_CURRENT'
  | 'HISTORICAL_SECONDARY_SUPPORTED'
  | 'UNVERIFIED_ALIAS'
  | 'UNRECOGNIZED';

export type DiagnosticTarget =
  | 'GENERAL'
  | 'INPUT'
  | 'CIN_LISTING'
  | 'CIN_INDUSTRY'
  | 'CIN_STATE'
  | 'CIN_YEAR'
  | 'CIN_CLASSIFICATION'
  | 'CIN_REG_NUMBER'
  | 'LLPIN_PREFIX'
  | 'LLPIN_REG_NUMBER'
  | 'BATCH';

export type ErrorDiagnosticCode =
  | 'FOREIGN_ENTITY_OUT_OF_SCOPE'
  | 'UNKNOWN_IDENTIFIER_FORMAT'
  | 'CIN_INVALID_LENGTH'
  | 'LLPIN_INVALID_FORMAT'
  | 'CIN_INVALID_LISTING_STATUS'
  | 'CIN_INVALID_INDUSTRY_FORMAT'
  | 'CIN_INVALID_STATE_FORMAT'
  | 'CIN_INVALID_YEAR_FORMAT'
  | 'CIN_FUTURE_YEAR'
  | 'CIN_INVALID_CLASS_FORMAT'
  | 'CIN_INVALID_REG_NUMBER';

export type WarningDiagnosticCode =
  | 'INPUT_WHITESPACE_CLEANED'
  | 'LLPIN_HYPHEN_NORMALIZED'
  | 'LLPIN_ZERO_SEQUENCE'
  | 'CIN_PLACEHOLDER_INDUSTRY_CODE'
  | 'CIN_UNRECOGNIZED_NIC_DIVISION'
  | 'CIN_UNVERIFIED_STATE_CODE'
  | 'CIN_UNRECOGNIZED_STATE_CODE'
  | 'CIN_PRE_1857_OR_ANOMALOUS_YEAR'
  | 'CIN_UNRECOGNIZED_CLASSIFICATION'
  | 'CIN_OPC_PRE_2014'
  | 'CIN_LISTED_PRIVATE_CLASS'
  | 'CIN_ZERO_REGISTRATION_NUMBER'
  | 'BATCH_DUPLICATE_IDENTIFIER';

export type InfoDiagnosticCode =
  | 'INVISIBLE_WHITESPACE_STRIPPED'
  | 'CIN_HISTORICAL_STATE_CODE'
  | 'CIN_PRE_1913_HISTORICAL_YEAR';

export type DiagnosticCode =
  | ErrorDiagnosticCode
  | WarningDiagnosticCode
  | InfoDiagnosticCode;

export interface ValidationDiagnostic {
  readonly code: DiagnosticCode;
  readonly severity: DiagnosticSeverity;
  readonly target: DiagnosticTarget;
  readonly message: string;
  readonly hint?: string;
}

export interface CinSegments {
  readonly kind: 'CIN';
  readonly listingStatus: string;
  readonly industryCode: string;
  readonly stateCode: string;
  readonly incorporationYear: string;
  readonly companyClassification: string;
  readonly registrationNumber: string;
}

export interface LlpinSegments {
  readonly kind: 'LLPIN';
  readonly prefix: string;
  readonly registrationNumber: string;
  readonly hadHyphen: boolean;
  readonly canonicalFormat: string;
}

export type ParsedSegments = CinSegments | LlpinSegments | null;

export interface NormalizedLine {
  readonly lineNumber: number;
  readonly rawInput: string;
  readonly normalizedInput: string;
  readonly hadInvisibleOrEdgeNbspRemoved: boolean;
  readonly hadInternalWhitespaceRemoved: boolean;
  readonly hadLowercaseNormalized: boolean;
  readonly diagnostics: readonly ValidationDiagnostic[];
}

export interface NormalizationBatchOutput {
  readonly lines: readonly NormalizedLine[];
  readonly blankLinesSkipped: number;
}

export type CandidateClassification =
  | {
      readonly kind: 'FOREIGN_HEURISTIC';
      readonly identifierType: 'UNKNOWN';
      readonly normalizedInput: string;
    }
  | {
      readonly kind: 'LLPIN_CANONICAL';
      readonly identifierType: 'LLPIN';
      readonly normalizedInput: string;
      readonly segments: LlpinSegments;
    }
  | {
      readonly kind: 'LLPIN_UNHYPHENATED';
      readonly identifierType: 'LLPIN';
      readonly normalizedInput: string;
      readonly segments: LlpinSegments;
    }
  | {
      readonly kind: 'CIN_CANDIDATE';
      readonly identifierType: 'CIN';
      readonly normalizedInput: string;
      readonly segments: CinSegments | null;
    }
  | {
      readonly kind: 'LLPIN_MALFORMED';
      readonly identifierType: 'LLPIN';
      readonly normalizedInput: string;
    }
  | {
      readonly kind: 'UNKNOWN';
      readonly identifierType: 'UNKNOWN';
      readonly normalizedInput: string;
    };

export interface ValidationResult {
  readonly rawInput: string;
  readonly normalizedInput: string;
  readonly lineNumber: number;
  readonly identifierType: IdentifierType;
  readonly status: ValidationStatus;
  readonly parsedSegments: ParsedSegments;
  readonly diagnostics: readonly ValidationDiagnostic[];
  readonly isDuplicate: boolean;
  readonly duplicateCount: number;
  readonly occurrenceIndex: number;
  /** CIN-only metadata (strictly null for LLPIN and UNKNOWN) */
  readonly listingStatus: 'L' | 'U' | null;
  readonly listingStatusLabel: 'Listed' | 'Unlisted' | null;
  readonly stateCode: string | null;
  readonly stateName: string | null;
  readonly stateEvidenceCategory: StateEvidenceCategory | null;
  readonly incorporationYear: number | null;
  readonly companyClassification: string | null;
  readonly companyClassificationLabel: string | null;
  readonly industryCode: string | null;
  readonly industryDivisionCode: string | null;
  readonly industryDivisionDescription: string | null;
  /** Sequential registration number: 6 digits for CIN, 4 digits for LLPIN, null for UNKNOWN/unparsed */
  readonly registrationNumber: string | null;
}

export interface BatchValidationSummary {
  readonly totalNonBlankLines: number;
  readonly blankLinesSkipped: number;
  readonly validFormatCount: number;
  readonly checkCount: number;
  readonly invalidCount: number;
  readonly cinCount: number;
  readonly llpinCount: number;
  readonly unknownCount: number;
  readonly duplicateRowsCount: number;
  readonly uniqueDuplicateIdentifiersCount: number;
}

export interface BatchValidationResult {
  readonly results: readonly ValidationResult[];
  readonly summary: BatchValidationSummary;
}

export interface ValidationOptions {
  /** Optional reference year override for deterministic unit testing; defaults to dynamic new Date().getFullYear() */
  readonly currentYear?: number;
}
