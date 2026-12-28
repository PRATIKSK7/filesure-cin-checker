export type {
  BatchValidationResult,
  BatchValidationSummary,
  CandidateClassification,
  CinSegments,
  DiagnosticCode,
  DiagnosticSeverity,
  DiagnosticTarget,
  ErrorDiagnosticCode,
  EvidenceTier,
  IdentifierType,
  InfoDiagnosticCode,
  LlpinSegments,
  NormalizationBatchOutput,
  NormalizedLine,
  ParsedSegments,
  StateEvidenceCategory,
  ValidationDiagnostic,
  ValidationOptions,
  ValidationResult,
  ValidationStatus,
  WarningDiagnosticCode,
} from './types/identifier';

export { normalizeBatchInput, normalizeLine } from './normalizers/inputNormalizer';
export { CIN_LENGTH, parseCinSegments } from './parsers/cinParser';
export { parseCanonicalLlpin, parseUnhyphenatedLlpin } from './parsers/llpinParser';
export { classifyCandidate } from './parsers/classifier';
export { validateCin } from './validators/cinValidator';
export { validateLlpin } from './validators/llpinValidator';
export {
  resolveValidationStatus,
  validateBatch,
  validateSingleIdentifier,
} from './engine/validateBatch';

export {
  CONFIRMED_CIN_STATE_CODES,
  HISTORICAL_CIN_STATE_CODES,
  UNVERIFIED_CIN_STATE_ALIASES,
  lookupCinStateCode,
} from './references/stateCodes';
export type { CinStateReferenceEntry } from './references/stateCodes';

export {
  COMPANY_CLASSIFICATIONS,
  PRIVATE_EQUITY_RESTRICTED_CLASSES,
} from './references/companyClassifications';
export type { CompanyClassificationReference } from './references/companyClassifications';

export { NIC_DIVISIONS } from './references/nicDivisions';
export type { NicDivisionReference } from './references/nicDivisions';
