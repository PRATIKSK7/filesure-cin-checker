import type { EvidenceTier } from '../types/identifier';

/**
 * Reference table for 3-letter Company Classification codes at CIN positions [12..14].
 *
 * Evidence boundary:
 * - Underlying entity categories are defined in the Companies Act, 2013
 *   (https://www.indiacode.nic.in).
 * - Empirical presence of codes such as PTC, PLC, OPC, NPL, GOI, SGC, FTC appears in
 *   MCA Company Master Data on https://www.data.gov.in.
 * - No public official MCA specification establishes that these 12 codes form a closed,
 *   exhaustive enumeration; unrecognized [A-Z]{3} codes therefore produce CHECK, not INVALID.
 */

export interface CompanyClassificationReference {
  readonly code: string;
  readonly label: string;
  readonly evidenceTier: EvidenceTier;
  readonly statutoryBasis: string;
}

const CLASSIFICATION_ENTRIES: readonly CompanyClassificationReference[] = [
  {
    code: 'PTC',
    label: 'Private Limited Company',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Companies Act, 2013 Sec. 2(68) — Private company',
  },
  {
    code: 'PLC',
    label: 'Public Limited Company',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Companies Act, 2013 Sec. 2(71) — Public company',
  },
  {
    code: 'OPC',
    label: 'One Person Company',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Companies Act, 2013 Sec. 2(62) — One Person Company (effective 2014)',
  },
  {
    code: 'NPL',
    label: 'Not-for-Profit License Company (Section 8)',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Companies Act, 2013 Sec. 8 / 1956 Act Sec. 25',
  },
  {
    code: 'GOI',
    label: 'Government of India Company',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Companies Act, 2013 Sec. 2(45) — Central Government company',
  },
  {
    code: 'SGC',
    label: 'State Government Company',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Companies Act, 2013 Sec. 2(45) — State Government company',
  },
  {
    code: 'FTC',
    label: 'Subsidiary of a Foreign Company',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Indian subsidiary of a foreign body corporate',
  },
  {
    code: 'FLC',
    label: 'Financial Leasing Company (Public Limited)',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Legacy / specialized financial leasing public company classification',
  },
  {
    code: 'ULL',
    label: 'Public Limited Company with Unlimited Liability',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Companies Act, 2013 Sec. 2(92) — Unlimited company (public)',
  },
  {
    code: 'ULT',
    label: 'Private Limited Company with Unlimited Liability',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Companies Act, 2013 Sec. 2(92) — Unlimited company (private)',
  },
  {
    code: 'GAP',
    label: 'General Association – Public',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Public association / non-share corporate registration',
  },
  {
    code: 'GAT',
    label: 'General Association – Private',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    statutoryBasis: 'Private association / non-share corporate registration',
  },
];

export const COMPANY_CLASSIFICATIONS: ReadonlyMap<string, CompanyClassificationReference> =
  new Map(CLASSIFICATION_ENTRIES.map((entry) => [entry.code, entry]));

export const PRIVATE_EQUITY_RESTRICTED_CLASSES: ReadonlySet<string> = new Set([
  'PTC',
  'OPC',
  'ULT',
]);
