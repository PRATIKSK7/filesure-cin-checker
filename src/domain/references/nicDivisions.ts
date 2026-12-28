import type { EvidenceTier } from '../types/identifier';

/**
 * Reference table for 2-digit NIC-2008 and documented NIC-2004 industry divisions
 * mapped against CIN positions [1..2] (first two digits of the 5-digit industry code).
 *
 * Official sources:
 * - MoSPI NIC-2008 publication:
 *   https://www.mospi.gov.in/sites/default/files/main_menu/national_industrial_classification/nic_2008_17apr09.pdf
 * - MoSPI NIC Finder & Microdata (NIC-2004 / NIC-2008):
 *   https://nicfinder.mospi.gov.in/ and https://microdata.gov.in/
 *
 * Policy note:
 * - MoSPI released 6-digit NIC-2025 in Nov 2025 (PIB PRID=2191142), which is NOT assumed
 *   to be used in 5-digit MCA CINs.
 * - Unrecognized 2-digit numeric divisions emit CHECK rather than INVALID to avoid false
 *   rejections on legacy NIC-1998/2004 registrations.
 */

export interface NicDivisionReference {
  readonly code: string;
  readonly standard: 'NIC-2008' | 'NIC-2004_LEGACY';
  readonly description: string;
  readonly legacyNic2004Description?: string;
  readonly evidenceTier: EvidenceTier;
}

const NIC_DIVISION_ENTRIES: readonly NicDivisionReference[] = [
  // Section A: Agriculture, forestry and fishing (NIC-2008)
  {
    code: '01',
    standard: 'NIC-2008',
    description: 'Crop and animal production, hunting and related service activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '02',
    standard: 'NIC-2008',
    description: 'Forestry and logging',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '03',
    standard: 'NIC-2008',
    description: 'Fishing and aquaculture',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section B: Mining and quarrying (NIC-2008)
  {
    code: '05',
    standard: 'NIC-2008',
    description: 'Mining of coal and lignite',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '06',
    standard: 'NIC-2008',
    description: 'Extraction of crude petroleum and natural gas',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '07',
    standard: 'NIC-2008',
    description: 'Mining of metal ores',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '08',
    standard: 'NIC-2008',
    description: 'Other mining and quarrying',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '09',
    standard: 'NIC-2008',
    description: 'Mining support service activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section C: Manufacturing (NIC-2008)
  {
    code: '10',
    standard: 'NIC-2008',
    description: 'Manufacture of food products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '11',
    standard: 'NIC-2008',
    description: 'Manufacture of beverages',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '12',
    standard: 'NIC-2008',
    description: 'Manufacture of tobacco products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '13',
    standard: 'NIC-2008',
    description: 'Manufacture of textiles',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '14',
    standard: 'NIC-2008',
    description: 'Manufacture of wearing apparel',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '15',
    standard: 'NIC-2008',
    description: 'Manufacture of leather and related products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '16',
    standard: 'NIC-2008',
    description:
      'Manufacture of wood and of products of wood and cork, except furniture; articles of straw and plaiting materials',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '17',
    standard: 'NIC-2008',
    description: 'Manufacture of paper and paper products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '18',
    standard: 'NIC-2008',
    description: 'Printing and reproduction of recorded media',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '19',
    standard: 'NIC-2008',
    description: 'Manufacture of coke and refined petroleum products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '20',
    standard: 'NIC-2008',
    description: 'Manufacture of chemicals and chemical products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '21',
    standard: 'NIC-2008',
    description: 'Manufacture of pharmaceuticals, medicinal chemical and botanical products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '22',
    standard: 'NIC-2008',
    description: 'Manufacture of rubber and plastics products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '23',
    standard: 'NIC-2008',
    description: 'Manufacture of other non-metallic mineral products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '24',
    standard: 'NIC-2008',
    description: 'Manufacture of basic metals',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '25',
    standard: 'NIC-2008',
    description: 'Manufacture of fabricated metal products, except machinery and equipment',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '26',
    standard: 'NIC-2008',
    description: 'Manufacture of computer, electronic and optical products',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '27',
    standard: 'NIC-2008',
    description: 'Manufacture of electrical equipment',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '28',
    standard: 'NIC-2008',
    description: 'Manufacture of machinery and equipment n.e.c.',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '29',
    standard: 'NIC-2008',
    description: 'Manufacture of motor vehicles, trailers and semi-trailers',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '30',
    standard: 'NIC-2008',
    description: 'Manufacture of other transport equipment',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '31',
    standard: 'NIC-2008',
    description: 'Manufacture of furniture',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '32',
    standard: 'NIC-2008',
    description: 'Other manufacturing',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '33',
    standard: 'NIC-2008',
    description: 'Repair and installation of machinery and equipment',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section D & E: Utilities, Water, Waste (NIC-2008) + NIC-2004 Div 40
  {
    code: '35',
    standard: 'NIC-2008',
    description: 'Electricity, gas, steam and air conditioning supply',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '36',
    standard: 'NIC-2008',
    description: 'Water collection, treatment and supply',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '37',
    standard: 'NIC-2008',
    description: 'Sewerage',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '38',
    standard: 'NIC-2008',
    description: 'Waste collection, treatment and disposal activities; materials recovery',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '39',
    standard: 'NIC-2008',
    description: 'Remediation activities and other waste management services',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '40',
    standard: 'NIC-2004_LEGACY',
    description: 'Electricity, gas, steam and hot water supply (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section F: Construction (NIC-2008)
  {
    code: '41',
    standard: 'NIC-2008',
    description: 'Construction of buildings',
    legacyNic2004Description: 'Collection, purification and distribution of water (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '42',
    standard: 'NIC-2008',
    description: 'Civil engineering',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '43',
    standard: 'NIC-2008',
    description: 'Specialized construction activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section G: Wholesale and retail trade (NIC-2008)
  {
    code: '45',
    standard: 'NIC-2008',
    description: 'Wholesale and retail trade and repair of motor vehicles and motorcycles',
    legacyNic2004Description: 'Construction (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '46',
    standard: 'NIC-2008',
    description: 'Wholesale trade, except of motor vehicles and motorcycles',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '47',
    standard: 'NIC-2008',
    description: 'Retail trade, except of motor vehicles and motorcycles',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section H: Transportation and storage (NIC-2008) + NIC-2004 Div 50-52 overlap
  {
    code: '49',
    standard: 'NIC-2008',
    description: 'Land transport and transport via pipelines',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '50',
    standard: 'NIC-2008',
    description: 'Water transport',
    legacyNic2004Description:
      'Sale, maintenance and repair of motor vehicles and motorcycles; retail sale of automotive fuel (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '51',
    standard: 'NIC-2008',
    description: 'Air transport',
    legacyNic2004Description: 'Wholesale trade and commission trade (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '52',
    standard: 'NIC-2008',
    description: 'Warehousing and support activities for transportation',
    legacyNic2004Description:
      'Retail trade, except of motor vehicles; repair of personal and household goods (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '53',
    standard: 'NIC-2008',
    description: 'Postal and courier activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section I: Accommodation and food service activities (NIC-2008)
  {
    code: '55',
    standard: 'NIC-2008',
    description: 'Accommodation',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '56',
    standard: 'NIC-2008',
    description: 'Food and beverage service activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section J: Information and communication (NIC-2008)
  {
    code: '58',
    standard: 'NIC-2008',
    description: 'Publishing activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '59',
    standard: 'NIC-2008',
    description:
      'Motion picture, video and television programme production, sound recording and music publishing activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '60',
    standard: 'NIC-2008',
    description: 'Broadcasting and programming activities',
    legacyNic2004Description: 'Land transport; transport via pipelines (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '61',
    standard: 'NIC-2008',
    description: 'Telecommunications',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '62',
    standard: 'NIC-2008',
    description: 'Computer programming, consultancy and related activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '63',
    standard: 'NIC-2008',
    description: 'Information service activities',
    legacyNic2004Description:
      'Supporting and auxiliary transport activities; activities of travel agencies (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section K: Financial and insurance activities (NIC-2008) + NIC-2004 Div 67
  {
    code: '64',
    standard: 'NIC-2008',
    description: 'Financial service activities, except insurance and pension funding',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '65',
    standard: 'NIC-2008',
    description: 'Insurance, reinsurance and pension funding, except compulsory social security',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '66',
    standard: 'NIC-2008',
    description: 'Activities auxiliary to financial services and insurance activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '67',
    standard: 'NIC-2004_LEGACY',
    description: 'Activities auxiliary to financial intermediation (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section L & M: Real estate & Professional, scientific, technical activities (NIC-2008)
  {
    code: '68',
    standard: 'NIC-2008',
    description: 'Real estate activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '69',
    standard: 'NIC-2008',
    description: 'Legal and accounting activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '70',
    standard: 'NIC-2008',
    description: 'Activities of head offices; management consultancy activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '71',
    standard: 'NIC-2008',
    description: 'Architecture and engineering activities; technical testing and analysis',
    legacyNic2004Description:
      'Renting of machinery and equipment without operator and of personal and household goods (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '72',
    standard: 'NIC-2008',
    description: 'Scientific research and development',
    legacyNic2004Description: 'Computer and related activities (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '73',
    standard: 'NIC-2008',
    description: 'Advertising and market research',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '74',
    standard: 'NIC-2008',
    description: 'Other professional, scientific and technical activities',
    legacyNic2004Description: 'Other business activities (NIC-2004)',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '75',
    standard: 'NIC-2008',
    description: 'Veterinary activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section N: Administrative and support service activities (NIC-2008)
  {
    code: '77',
    standard: 'NIC-2008',
    description: 'Rental and leasing activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '78',
    standard: 'NIC-2008',
    description: 'Employment activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '79',
    standard: 'NIC-2008',
    description: 'Travel agency, tour operator and other reservation service activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '80',
    standard: 'NIC-2008',
    description: 'Security and investigation activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '81',
    standard: 'NIC-2008',
    description: 'Services to buildings and landscape activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '82',
    standard: 'NIC-2008',
    description: 'Office administrative, office support and other business support activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section O, P, Q: Public Admin, Education, Health (NIC-2008)
  {
    code: '84',
    standard: 'NIC-2008',
    description: 'Public administration and defence; compulsory social security',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '85',
    standard: 'NIC-2008',
    description: 'Education',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '86',
    standard: 'NIC-2008',
    description: 'Human health activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '87',
    standard: 'NIC-2008',
    description: 'Residential care activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '88',
    standard: 'NIC-2008',
    description: 'Social work activities without accommodation',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  // Section R, S, T, U: Arts, Other services, Households, Extraterritorial (NIC-2008)
  {
    code: '90',
    standard: 'NIC-2008',
    description: 'Creative, arts and entertainment activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '91',
    standard: 'NIC-2008',
    description: 'Libraries, archives, museums and other cultural activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '92',
    standard: 'NIC-2008',
    description: 'Gambling and betting activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '93',
    standard: 'NIC-2008',
    description: 'Sports activities and amusement and recreation activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '94',
    standard: 'NIC-2008',
    description: 'Activities of membership organizations',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '95',
    standard: 'NIC-2008',
    description: 'Repair of computers and personal and household goods',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '96',
    standard: 'NIC-2008',
    description: 'Other personal service activities',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '97',
    standard: 'NIC-2008',
    description: 'Activities of households as employers of domestic personnel',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '98',
    standard: 'NIC-2008',
    description:
      'Undifferentiated goods- and services-producing activities of private households for own use',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
  {
    code: '99',
    standard: 'NIC-2008',
    description: 'Activities of extraterritorial organizations and bodies',
    evidenceTier: 'OFFICIALLY_SUPPORTED',
  },
];

export const NIC_DIVISIONS: ReadonlyMap<string, NicDivisionReference> = new Map(
  NIC_DIVISION_ENTRIES.map((entry) => [entry.code, entry]),
);
