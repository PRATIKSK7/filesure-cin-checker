import type { EvidenceTier, StateEvidenceCategory } from '../types/identifier';

/**
 * Reference tables for 2-letter State/UT codes at CIN positions [6..7].
 *
 * Evidence boundary (per docs/VALIDATION_SPECIFICATION.md):
 * - MCA publishes state/UT reporting abbreviations in its Monthly Information Bulletin
 *   (https://www.mca.gov.in/bin/dms/getdocument?mds=ufb472J7Xw4%252BNuStNOdCTQ%253D%253D&type=open)
 *   and Corporate Data Management portal (https://mcacdm.nic.in).
 * - Those statistical tables do NOT constitute a canonical closed CIN positional spec;
 *   current/historical CIN lists below reflect secondary-source & empirical Master Data
 *   corroboration (https://www.data.gov.in).
 * - Unverified abbreviations/aliases emit CHECK rather than INVALID.
 */

export interface CinStateReferenceEntry {
  readonly code: string;
  readonly name: string;
  readonly category: Exclude<StateEvidenceCategory, 'UNRECOGNIZED'>;
  readonly evidenceTier: EvidenceTier;
  readonly mcaBulletinDocumented: boolean;
  readonly modernEquivalent?: string;
  readonly sourceNotes: string;
}

const CURRENT_STATE_ENTRIES: readonly CinStateReferenceEntry[] = [
  {
    code: 'AN',
    name: 'Andaman and Nicobar Islands',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Master Data usage.',
  },
  {
    code: 'AP',
    name: 'Andhra Pradesh',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Vijayawada/Hyderabad Master Data.',
  },
  {
    code: 'AR',
    name: 'Arunachal Pradesh',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Shillong/Guwahati Master Data.',
  },
  {
    code: 'AS',
    name: 'Assam',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Guwahati Master Data.',
  },
  {
    code: 'BR',
    name: 'Bihar',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Patna Master Data.',
  },
  {
    code: 'CH',
    name: 'Chandigarh',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Chandigarh Master Data.',
  },
  {
    code: 'CT',
    name: 'Chhattisgarh',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: false,
    sourceNotes: 'Secondary CIN tables & MCA RoC Bilaspur Master Data (statistical tables often show CG).',
  },
  {
    code: 'DL',
    name: 'Delhi',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Delhi Master Data.',
  },
  {
    code: 'GA',
    name: 'Goa',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Goa Master Data.',
  },
  {
    code: 'GJ',
    name: 'Gujarat',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Ahmedabad Master Data.',
  },
  {
    code: 'HP',
    name: 'Himachal Pradesh',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Himachal Pradesh Master Data.',
  },
  {
    code: 'HR',
    name: 'Haryana',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Delhi/Haryana Master Data.',
  },
  {
    code: 'JH',
    name: 'Jharkhand',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Ranchi Master Data.',
  },
  {
    code: 'JK',
    name: 'Jammu and Kashmir',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Jammu Master Data.',
  },
  {
    code: 'KA',
    name: 'Karnataka',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Bengaluru Master Data.',
  },
  {
    code: 'KL',
    name: 'Kerala',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Ernakulam Master Data.',
  },
  {
    code: 'MH',
    name: 'Maharashtra',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Mumbai/Pune Master Data.',
  },
  {
    code: 'ML',
    name: 'Meghalaya',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Shillong Master Data.',
  },
  {
    code: 'MN',
    name: 'Manipur',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA Master Data.',
  },
  {
    code: 'MP',
    name: 'Madhya Pradesh',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Gwalior Master Data.',
  },
  {
    code: 'MZ',
    name: 'Mizoram',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA Master Data.',
  },
  {
    code: 'NL',
    name: 'Nagaland',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA Master Data.',
  },
  {
    code: 'OD',
    name: 'Odisha',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Cuttack Master Data (updated from OR).',
  },
  {
    code: 'PB',
    name: 'Punjab',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Chandigarh/Punjab Master Data.',
  },
  {
    code: 'PY',
    name: 'Puducherry',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Puducherry Master Data.',
  },
  {
    code: 'RJ',
    name: 'Rajasthan',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Jaipur Master Data.',
  },
  {
    code: 'SK',
    name: 'Sikkim',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA Master Data.',
  },
  {
    code: 'TN',
    name: 'Tamil Nadu',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Chennai/Coimbatore Master Data.',
  },
  {
    code: 'TR',
    name: 'Tripura',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA Master Data.',
  },
  {
    code: 'TS',
    name: 'Telangana',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'MCA Monthly Information Bulletin / CDM abbreviation & MCA RoC Hyderabad CIN usage.',
  },
  {
    code: 'UP',
    name: 'Uttar Pradesh',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Kanpur Master Data.',
  },
  {
    code: 'UT',
    name: 'Uttarakhand',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: false,
    sourceNotes: 'Secondary CIN tables & MCA RoC Uttarakhand Master Data (updated from UR).',
  },
  {
    code: 'WB',
    name: 'West Bengal',
    category: 'CONFIRMED_CURRENT',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: true,
    sourceNotes: 'Secondary CIN tables & MCA RoC Kolkata Master Data.',
  },
];

const HISTORICAL_STATE_ENTRIES: readonly CinStateReferenceEntry[] = [
  {
    code: 'OR',
    name: 'Odisha (Legacy Orissa code)',
    category: 'HISTORICAL_SECONDARY_SUPPORTED',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: false,
    modernEquivalent: 'OD',
    sourceNotes: 'Secondary-source-supported historical CIN code prior to transition to OD.',
  },
  {
    code: 'UR',
    name: 'Uttarakhand (Legacy Uttaranchal code)',
    category: 'HISTORICAL_SECONDARY_SUPPORTED',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: false,
    modernEquivalent: 'UT',
    sourceNotes: 'Secondary-source-supported historical CIN code prior to transition to UT.',
  },
  {
    code: 'TG',
    name: 'Telangana (Initial post-2014 code)',
    category: 'HISTORICAL_SECONDARY_SUPPORTED',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: false,
    modernEquivalent: 'TS',
    sourceNotes: 'Secondary-source-supported initial Telangana CIN code prior to TS.',
  },
  {
    code: 'DD',
    name: 'Daman and Diu (Historical UT code)',
    category: 'HISTORICAL_SECONDARY_SUPPORTED',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: false,
    sourceNotes: 'Secondary-source-supported historical CIN code prior to UT merger.',
  },
  {
    code: 'DN',
    name: 'Dadra and Nagar Haveli (Historical UT code)',
    category: 'HISTORICAL_SECONDARY_SUPPORTED',
    evidenceTier: 'SECONDARY_SOURCE_SUPPORTED',
    mcaBulletinDocumented: false,
    sourceNotes: 'Secondary-source-supported historical CIN code prior to UT merger.',
  },
];

const UNVERIFIED_STATE_ENTRIES: readonly CinStateReferenceEntry[] = [
  {
    code: 'CG',
    name: 'Chhattisgarh (MCA statistical abbreviation)',
    category: 'UNVERIFIED_ALIAS',
    evidenceTier: 'UNVERIFIED',
    mcaBulletinDocumented: true,
    modernEquivalent: 'CT',
    sourceNotes:
      'Documented in MCA Monthly Information Bulletin / mcacdm.nic.in reporting tables; actual CINs predominantly use CT.',
  },
  {
    code: 'UK',
    name: 'Uttarakhand (MCA statistical abbreviation)',
    category: 'UNVERIFIED_ALIAS',
    evidenceTier: 'UNVERIFIED',
    mcaBulletinDocumented: true,
    modernEquivalent: 'UT',
    sourceNotes:
      'Documented in MCA Monthly Information Bulletin / mcacdm.nic.in reporting tables; actual CINs predominantly use UT/UR.',
  },
  {
    code: 'DH',
    name: 'Dadra & Nagar Haveli and Daman & Diu (MCA statistical abbreviation)',
    category: 'UNVERIFIED_ALIAS',
    evidenceTier: 'UNVERIFIED',
    mcaBulletinDocumented: true,
    sourceNotes:
      'Documented in MCA Monthly Information Bulletin / mcacdm.nic.in; CIN transition vs DD/DN is not officially specified.',
  },
  {
    code: 'LA',
    name: 'Ladakh (MCA statistical abbreviation)',
    category: 'UNVERIFIED_ALIAS',
    evidenceTier: 'UNVERIFIED',
    mcaBulletinDocumented: true,
    sourceNotes:
      'Documented in MCA Monthly Information Bulletin / mcacdm.nic.in; actual CIN issuance vs LH/JK is unverified.',
  },
  {
    code: 'LD',
    name: 'Lakshadweep (MCA statistical abbreviation)',
    category: 'UNVERIFIED_ALIAS',
    evidenceTier: 'UNVERIFIED',
    mcaBulletinDocumented: true,
    sourceNotes:
      'Documented in MCA Monthly Information Bulletin / mcacdm.nic.in and isolated secondary registry examples; official CIN spec unverified.',
  },
  {
    code: 'LH',
    name: 'Ladakh (Secondary-observed variant)',
    category: 'UNVERIFIED_ALIAS',
    evidenceTier: 'UNVERIFIED',
    mcaBulletinDocumented: false,
    modernEquivalent: 'LA',
    sourceNotes:
      'Observed in secondary corporate registry mirrors for Ladakh under RoC Jammu; unverified by official MCA CIN documentation.',
  },
  {
    code: 'UA',
    name: 'Uttarakhand / Uttaranchal (Unconfirmed secondary alias)',
    category: 'UNVERIFIED_ALIAS',
    evidenceTier: 'UNVERIFIED',
    mcaBulletinDocumented: false,
    modernEquivalent: 'UT',
    sourceNotes: 'Appears in secondary blogs; unverified in official MCA CIN issuance.',
  },
];

export const CONFIRMED_CIN_STATE_CODES: ReadonlyMap<string, CinStateReferenceEntry> = new Map(
  CURRENT_STATE_ENTRIES.map((entry) => [entry.code, entry]),
);

export const HISTORICAL_CIN_STATE_CODES: ReadonlyMap<string, CinStateReferenceEntry> = new Map(
  HISTORICAL_STATE_ENTRIES.map((entry) => [entry.code, entry]),
);

export const UNVERIFIED_CIN_STATE_ALIASES: ReadonlyMap<string, CinStateReferenceEntry> = new Map(
  UNVERIFIED_STATE_ENTRIES.map((entry) => [entry.code, entry]),
);

export function lookupCinStateCode(code: string): CinStateReferenceEntry | undefined {
  return (
    CONFIRMED_CIN_STATE_CODES.get(code) ??
    HISTORICAL_CIN_STATE_CODES.get(code) ??
    UNVERIFIED_CIN_STATE_ALIASES.get(code)
  );
}
