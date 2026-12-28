import {
  COMPANY_CLASSIFICATIONS,
  PRIVATE_EQUITY_RESTRICTED_CLASSES,
} from '../references/companyClassifications';
import { NIC_DIVISIONS } from '../references/nicDivisions';
import {
  CONFIRMED_CIN_STATE_CODES,
  HISTORICAL_CIN_STATE_CODES,
  UNVERIFIED_CIN_STATE_ALIASES,
} from '../references/stateCodes';
import type {
  CinSegments,
  StateEvidenceCategory,
  ValidationDiagnostic,
  ValidationOptions,
} from '../types/identifier';
import { CIN_LENGTH } from '../parsers/cinParser';

const FIVE_DIGITS_REGEX = /^[0-9]{5}$/;
const TWO_LETTERS_REGEX = /^[A-Z]{2}$/;
const FOUR_DIGITS_REGEX = /^[0-9]{4}$/;
const THREE_LETTERS_REGEX = /^[A-Z]{3}$/;
const SIX_DIGITS_REGEX = /^[0-9]{6}$/;

export interface CinValidationOutput {
  readonly diagnostics: readonly ValidationDiagnostic[];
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
  readonly registrationNumber: string | null;
}

const EMPTY_CIN_METADATA: Omit<CinValidationOutput, 'diagnostics'> = {
  listingStatus: null,
  listingStatusLabel: null,
  stateCode: null,
  stateName: null,
  stateEvidenceCategory: null,
  incorporationYear: null,
  companyClassification: null,
  companyClassificationLabel: null,
  industryCode: null,
  industryDivisionCode: null,
  industryDivisionDescription: null,
  registrationNumber: null,
};

/**
 * Evaluates structural syntax, reference tables, and cross-segment rules for a CIN candidate.
 */
export function validateCin(
  normalizedInput: string,
  segments: CinSegments | null,
  options?: ValidationOptions,
): CinValidationOutput {
  if (segments === null) {
    return {
      ...EMPTY_CIN_METADATA,
      diagnostics: [
        {
          code: 'CIN_INVALID_LENGTH',
          severity: 'ERROR',
          target: 'CIN_LISTING',
          message: `A CIN must be exactly ${CIN_LENGTH} characters (found ${normalizedInput.length}).`,
          hint: 'Expected 21-character layout: [L/U][5-digit NIC][2-letter State][4-digit Year][3-letter Class][6-digit Serial].',
        },
      ],
    };
  }

  const diagnostics: ValidationDiagnostic[] = [];
  const currentYear = options?.currentYear ?? new Date().getFullYear();

  // 1. Listing Status [0]
  let listingStatus: 'L' | 'U' | null = null;
  let listingStatusLabel: 'Listed' | 'Unlisted' | null = null;
  if (segments.listingStatus === 'L') {
    listingStatus = 'L';
    listingStatusLabel = 'Listed';
  } else if (segments.listingStatus === 'U') {
    listingStatus = 'U';
    listingStatusLabel = 'Unlisted';
  } else {
    diagnostics.push({
      code: 'CIN_INVALID_LISTING_STATUS',
      severity: 'ERROR',
      target: 'CIN_LISTING',
      message: 'Listing status (position 1) must be L (Listed) or U (Unlisted).',
    });
  }

  // 2. Industry Code [1..5]
  let industryCode: string | null = null;
  let industryDivisionCode: string | null = null;
  let industryDivisionDescription: string | null = null;

  if (!FIVE_DIGITS_REGEX.test(segments.industryCode)) {
    diagnostics.push({
      code: 'CIN_INVALID_INDUSTRY_FORMAT',
      severity: 'ERROR',
      target: 'CIN_INDUSTRY',
      message: 'Industry code (positions 2–6) must be 5 numeric digits.',
    });
  } else {
    industryCode = segments.industryCode;
    if (segments.industryCode === '00000') {
      diagnostics.push({
        code: 'CIN_PLACEHOLDER_INDUSTRY_CODE',
        severity: 'WARNING',
        target: 'CIN_INDUSTRY',
        message: '00000 is not a MoSPI NIC activity code; may be a legacy MCA migration placeholder.',
        hint: 'Verify the company main object and NIC activity code in MCA Master Data.',
      });
    } else {
      const divCode = segments.industryCode.slice(0, 2);
      const division = NIC_DIVISIONS.get(divCode);
      if (division) {
        industryDivisionCode = division.code;
        industryDivisionDescription = division.legacyNic2004Description
          ? `${division.description} (Legacy NIC-2004: ${division.legacyNic2004Description})`
          : division.description;
      } else {
        industryDivisionCode = divCode;
        diagnostics.push({
          code: 'CIN_UNRECOGNIZED_NIC_DIVISION',
          severity: 'WARNING',
          target: 'CIN_INDUSTRY',
          message: `2-digit NIC division "${divCode}" is unrecognized in standard NIC-2008/2004 tables; verify activity code.`,
          hint: 'Legacy pre-2004 classifications or typos can cause unrecognized division numbers.',
        });
      }
    }
  }

  // 3. State / UT Code [6..7]
  let stateCode: string | null = null;
  let stateName: string | null = null;
  let stateEvidenceCategory: StateEvidenceCategory | null = null;

  if (!TWO_LETTERS_REGEX.test(segments.stateCode)) {
    diagnostics.push({
      code: 'CIN_INVALID_STATE_FORMAT',
      severity: 'ERROR',
      target: 'CIN_STATE',
      message: 'State/UT code (positions 7–8) must be 2 alphabetic letters.',
    });
  } else {
    stateCode = segments.stateCode;
    const confirmed = CONFIRMED_CIN_STATE_CODES.get(stateCode);
    const historical = HISTORICAL_CIN_STATE_CODES.get(stateCode);
    const unverified = UNVERIFIED_CIN_STATE_ALIASES.get(stateCode);

    if (confirmed) {
      stateName = confirmed.name;
      stateEvidenceCategory = confirmed.category;
    } else if (historical) {
      stateName = historical.name;
      stateEvidenceCategory = historical.category;
      diagnostics.push({
        code: 'CIN_HISTORICAL_STATE_CODE',
        severity: 'INFO',
        target: 'CIN_STATE',
        message: `Uses a historical/transitional MCA CIN state/UT code (${stateCode} — ${historical.name}).`,
        ...(historical.modernEquivalent
          ? { hint: `Modern filings typically use ${historical.modernEquivalent}.` }
          : {}),
      });
    } else if (unverified) {
      stateName = unverified.name;
      stateEvidenceCategory = unverified.category;
      diagnostics.push({
        code: 'CIN_UNVERIFIED_STATE_CODE',
        severity: 'WARNING',
        target: 'CIN_STATE',
        message: `State code "${stateCode}" appears in MCA statistical tables or secondary aliases, but consistent CIN issuance is unverified; verify against MCA Master Data.`,
        ...(unverified.modernEquivalent
          ? { hint: `Issued CINs commonly use ${unverified.modernEquivalent}.` }
          : {}),
      });
    } else {
      stateEvidenceCategory = 'UNRECOGNIZED';
      diagnostics.push({
        code: 'CIN_UNRECOGNIZED_STATE_CODE',
        severity: 'WARNING',
        target: 'CIN_STATE',
        message: `Unrecognized 2-letter state/UT code "${stateCode}"; verify against MCA Master Data.`,
      });
    }
  }

  // 4. Incorporation Year [8..11]
  let incorporationYear: number | null = null;
  if (!FOUR_DIGITS_REGEX.test(segments.incorporationYear)) {
    diagnostics.push({
      code: 'CIN_INVALID_YEAR_FORMAT',
      severity: 'ERROR',
      target: 'CIN_YEAR',
      message: 'Incorporation year (positions 9–12) must be 4 numeric digits.',
    });
  } else {
    const parsedYear = Number.parseInt(segments.incorporationYear, 10);
    incorporationYear = parsedYear;

    if (parsedYear > currentYear) {
      diagnostics.push({
        code: 'CIN_FUTURE_YEAR',
        severity: 'ERROR',
        target: 'CIN_YEAR',
        message: `Incorporation year (${parsedYear}) cannot exceed the current calendar year (${currentYear}, based on local system clock).`,
      });
    } else if (parsedYear < 1857) {
      diagnostics.push({
        code: 'CIN_PRE_1857_OR_ANOMALOUS_YEAR',
        severity: 'WARNING',
        target: 'CIN_YEAR',
        message: `Incorporation year (${parsedYear}) predates the 1857 Joint Stock Companies Act; verify for typo.`,
      });
    } else if (parsedYear <= 1912) {
      diagnostics.push({
        code: 'CIN_PRE_1913_HISTORICAL_YEAR',
        severity: 'INFO',
        target: 'CIN_YEAR',
        message: `Historical incorporation (${parsedYear}) under pre-1913 Indian Companies Act legislation.`,
      });
    }
  }

  // 5. Company Classification [12..14]
  let companyClassification: string | null = null;
  let companyClassificationLabel: string | null = null;

  if (!THREE_LETTERS_REGEX.test(segments.companyClassification)) {
    diagnostics.push({
      code: 'CIN_INVALID_CLASS_FORMAT',
      severity: 'ERROR',
      target: 'CIN_CLASSIFICATION',
      message: 'Company classification (positions 13–15) must be 3 alphabetic letters.',
    });
  } else {
    companyClassification = segments.companyClassification;
    const classRef = COMPANY_CLASSIFICATIONS.get(companyClassification);
    if (classRef) {
      companyClassificationLabel = classRef.label;
    } else {
      diagnostics.push({
        code: 'CIN_UNRECOGNIZED_CLASSIFICATION',
        severity: 'WARNING',
        target: 'CIN_CLASSIFICATION',
        message: `Unrecognized 3-letter classification code "${companyClassification}"; verify against MCA Master Data.`,
      });
    }
  }

  // 6. Registration Number [15..20]
  let registrationNumber: string | null = null;
  if (!SIX_DIGITS_REGEX.test(segments.registrationNumber)) {
    diagnostics.push({
      code: 'CIN_INVALID_REG_NUMBER',
      severity: 'ERROR',
      target: 'CIN_REG_NUMBER',
      message: 'ROC registration number (positions 16–21) must be 6 numeric digits.',
    });
  } else {
    registrationNumber = segments.registrationNumber;
    if (registrationNumber === '000000') {
      diagnostics.push({
        code: 'CIN_ZERO_REGISTRATION_NUMBER',
        severity: 'WARNING',
        target: 'CIN_REG_NUMBER',
        message: 'Serial 000000 is atypical for ROC sequential numbering; verify against MCA records.',
      });
    }
  }

  // 7. Cross-segment consistency checks
  if (
    companyClassification === 'OPC' &&
    incorporationYear !== null &&
    incorporationYear < 2014
  ) {
    diagnostics.push({
      code: 'CIN_OPC_PRE_2014',
      severity: 'WARNING',
      target: 'CIN_CLASSIFICATION',
      message:
        'One Person Company (OPC) was introduced under the Companies Act, 2013 (effective 2014); verify if converted from an older entity.',
    });
  }

  if (
    listingStatus === 'L' &&
    companyClassification !== null &&
    PRIVATE_EQUITY_RESTRICTED_CLASSES.has(companyClassification)
  ) {
    diagnostics.push({
      code: 'CIN_LISTED_PRIVATE_CLASS',
      severity: 'WARNING',
      target: 'CIN_LISTING',
      message: `Listed flag L paired with ${companyClassification} classification; verify if debt-listed or typo.`,
    });
  }

  return {
    diagnostics,
    listingStatus,
    listingStatusLabel,
    stateCode,
    stateName,
    stateEvidenceCategory,
    incorporationYear,
    companyClassification,
    companyClassificationLabel,
    industryCode,
    industryDivisionCode,
    industryDivisionDescription,
    registrationNumber,
  };
}
