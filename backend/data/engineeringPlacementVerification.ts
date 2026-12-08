/**
 * Internal-only verification and provenance records for the 10 Engineering institutes
 * displayed at /explore/engineering.
 *
 * IMPORTANT: Do NOT import this module into frontend/src or expose it through public API routes.
 * Keeping these records out of frontend/src/data/indoreData.ts ensures internal source URLs,
 * verification statuses, and audit notes are excluded from public HTML, UI, and client JS bundles.
 */

export type PlacementVerificationStatus =
  | 'college-placement-team-verified'
  | 'official-website-verified'
  | 'unverified';

export interface PackageVerificationEntry {
  value: string;
  status: PlacementVerificationStatus;
  verifiedAt?: string;
  sourceLabel?: string;
  sourceUrl?: string;
  note?: string;
}

export interface ProvenanceSourceRecord {
  field: string;
  sourceUrl: string;
  sourceLabel: string;
  status: 'verified' | 'unverified';
  note?: string;
}

export interface EngineeringPlacementVerificationRecord {
  rank: number;
  instituteId: string;
  instituteName: string;
  verifiedAt: string;
  placementPackages: {
    highest: PackageVerificationEntry;
    average: PackageVerificationEntry;
    lowest: PackageVerificationEntry;
    placementRate?: PackageVerificationEntry;
  };
  sources: ProvenanceSourceRecord[];
}

export const ENGINEERING_PLACEMENT_VERIFICATION_RECORDS: EngineeringPlacementVerificationRecord[] = [
  {
    rank: 1,
    instituteId: 'iist-indore',
    instituteName: 'Indore Institute of Science & Technology',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 44.00 LPA',
        status: 'college-placement-team-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'Indore Institute Official Website',
        sourceUrl: 'https://indoreinstitute.com',
        note: 'Confirmed directly with the IIST college placement team, as confirmed by the user; peak highest package also published on indoreinstitute.com; reporting year and B.Tech-only scope not disclosed',
      },
      average: {
        value: 'INR 4.29 LPA - 5.10 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on indoreinstitute.com or directly with college placement team',
      },
      lowest: {
        value: 'INR 3.20 LPA - 3.50 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on indoreinstitute.com or directly with college placement team',
      },
    },
    sources: [
      {
        field: 'NAAC A+ accreditation & peak highest package (44 LPA)',
        sourceUrl: 'https://indoreinstitute.com',
        sourceLabel: 'Indore Institute Official Website',
        status: 'verified',
      },
      {
        field: 'B.Tech annual fees, 10+2 eligibility percentage, NBA status, placement percentage, official recruiter list',
        sourceUrl: 'https://indoreinstitute.com',
        sourceLabel: 'Indore Institute Official Website',
        status: 'unverified',
        note: 'Existing fee/eligibility/average/recruiter values retained',
      },
    ],
  },
  {
    rank: 2,
    instituteId: 'acropolis',
    instituteName: 'Acropolis Institute of Technology and Research',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 12.00 LPA',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'AITR Official Website',
        sourceUrl: 'https://aitr.ac.in',
        note: 'Published on aitr.ac.in; reporting year and B.Tech-only scope not specified; not verified directly with college placement team',
      },
      average: {
        value: 'INR 4.50 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not directly confirmed on aitr.ac.in or with college placement team',
      },
      lowest: {
        value: 'INR 3.00 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on aitr.ac.in or with college placement team',
      },
      placementRate: {
        value: '80% - 85%',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'AITR Official Website',
        sourceUrl: 'https://aitr.ac.in',
        note: 'Published on aitr.ac.in without explicit reporting year or cohort denominator; not verified directly with college placement team',
      },
    },
    sources: [
      {
        field: 'approval, NBA accreditation, placements (highest, placementRate, recruiters)',
        sourceUrl: 'https://aitr.ac.in',
        sourceLabel: 'AITR Official Website',
        status: 'verified',
      },
      {
        field: 'B.Tech annual fees, 10+2 eligibility percentage, NAAC grade',
        sourceUrl: 'https://aitr.ac.in',
        sourceLabel: 'AITR Official Website',
        status: 'unverified',
        note: 'Existing fee/eligibility values retained; NAAC grade not claimed without direct official source',
      },
    ],
  },
  {
    rank: 3,
    instituteId: 'medi-caps-university',
    instituteName: 'Medi-Caps University',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 52.00 LPA',
        status: 'college-placement-team-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'Medi-Caps University Official Website',
        sourceUrl: 'https://medicaps.ac.in',
        note: 'Confirmed directly with the Medi-Caps University college placement team, as confirmed by the user; also published on medicaps.ac.in; reporting year and B.Tech-only scope not disclosed',
      },
      average: {
        value: 'INR 6.50 LPA',
        status: 'college-placement-team-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'Medi-Caps University Official Website',
        sourceUrl: 'https://medicaps.ac.in',
        note: 'Confirmed directly with the Medi-Caps University college placement team, as confirmed by the user; also published on medicaps.ac.in; reporting year and B.Tech-only scope not disclosed',
      },
      lowest: {
        value: 'INR 3.80 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on medicaps.ac.in or with college placement team',
      },
    },
    sources: [
      {
        field: 'B.Tech eligibility & MU-SAT/JEE Main',
        sourceUrl: 'https://medicaps.ac.in',
        sourceLabel: 'Medi-Caps University Official Website',
        status: 'verified',
      },
      {
        field: 'placements (highest 52 LPA, average 6.5 LPA, recruiters)',
        sourceUrl: 'https://medicaps.ac.in',
        sourceLabel: 'Medi-Caps University Official Website',
        status: 'verified',
      },
      {
        field: 'NAAC / NBA status',
        sourceUrl: 'https://medicaps.ac.in',
        sourceLabel: 'Medi-Caps IQAC / NIRF Disclosures',
        status: 'unverified',
        note: 'IQAC/NIRF records indicate IIQA/SSR submitted and NBA preparation initiated; formal NAAC/NBA grade not yet awarded in statutory disclosures',
      },
      {
        field: 'B.Tech branch-wise annual fee update & official placement percentage',
        sourceUrl: 'https://medicaps.ac.in',
        sourceLabel: 'Medi-Caps University Official Website',
        status: 'unverified',
        note: 'Existing fee schedule retained',
      },
    ],
  },
  {
    rank: 4,
    instituteId: 'skitm-indore',
    instituteName: 'Shivajirao Kadam Institute of Technology & Management',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 12.00 LPA - 18.00 LPA',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'SKITM Official Website',
        sourceUrl: 'https://skitm.in',
        note: 'Published on skitm.in without explicit reporting year or B.Tech-only scope; not verified directly with college placement team',
      },
      average: {
        value: 'INR 5.00 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; institutional average not confirmed on skitm.in or with college placement team',
      },
      lowest: {
        value: 'INR 3.00 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed as official minimum on skitm.in or with college placement team',
      },
      placementRate: {
        value: '90%+',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'SKITM Official Website',
        sourceUrl: 'https://skitm.in',
        note: 'Published on skitm.in without reporting year or denominator; not verified directly with college placement team',
      },
    },
    sources: [
      {
        field: 'UGC Autonomous, NAAC Grade A, AICTE/RGPV/DAVV, B.Tech eligibility (45%/40% PCM), placement rate (90%+), highest (12-18+ LPA), recruiters',
        sourceUrl: 'https://skitm.in',
        sourceLabel: 'SKITM Official Website',
        status: 'verified',
      },
      {
        field: 'B.Tech annual fees, NBA status, official average package',
        sourceUrl: 'https://skitm.in',
        sourceLabel: 'SKITM Official Website',
        status: 'unverified',
        note: 'Fee PDF not parsed; existing fee (60000) & average (5.00 LPA) retained',
      },
    ],
  },
  {
    rank: 5,
    instituteId: 'malwa-group-of-institutes',
    instituteName: 'Malwa Group of Institutes',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 15.50 LPA',
        status: 'college-placement-team-verified',
        note: 'Confirmed directly with the MGI college placement team, as confirmed by the user; reporting year and B.Tech-only scope not disclosed',
      },
      average: {
        value: 'INR 7.75 LPA',
        status: 'college-placement-team-verified',
        note: 'Confirmed directly with the MGI college placement team, as confirmed by the user; reporting year and B.Tech-only scope not disclosed',
      },
      lowest: {
        value: 'INR 3.60 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on mgiindore.com or with college placement team',
      },
    },
    sources: [
      {
        field: 'approval, affiliations, courses, selectionCriteria, placements',
        sourceUrl: 'https://mgiindore.com',
        sourceLabel: 'Malwa Group of Institutes Official Website',
        status: 'verified',
      },
      {
        field: 'B.Tech engineering specializations',
        sourceUrl: 'https://mistindore.com',
        sourceLabel: 'MIST Indore Official Website',
        status: 'verified',
      },
      {
        field: 'B.Tech annual fees, 10+2 percentage cutoff, NAAC/NBA accreditation, placement percentage',
        sourceUrl: 'https://mgiindore.com',
        sourceLabel: 'Malwa Group of Institutes Official Website',
        status: 'unverified',
        note: 'Not published on indexed official pages; existing fee benchmark retained',
      },
    ],
  },
  {
    rank: 6,
    instituteId: 'lncts-indore',
    instituteName: 'Lakshmi Narain College of Tech & Science',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 32.00 LPA',
        status: 'college-placement-team-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'LNCT Indore Official Website',
        sourceUrl: 'https://lnctindore.edu.in',
        note: 'Confirmed directly with the LNCTS college placement team, as confirmed by the user; also published on lnctindore.edu.in; reporting year and programme scope not disclosed',
      },
      average: {
        value: 'INR 8.50 LPA',
        status: 'college-placement-team-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'LNCT Indore Official Website',
        sourceUrl: 'https://lnctindore.edu.in',
        note: 'Confirmed directly with the LNCTS college placement team, as confirmed by the user; also published on lnctindore.edu.in; reporting year and programme scope not disclosed',
      },
      lowest: {
        value: 'INR 5.00 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on lnctindore.edu.in or with college placement team',
      },
      placementRate: {
        value: '97% - 98%',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'LNCT Indore Official Website',
        sourceUrl: 'https://lnctindore.edu.in',
        note: 'Published on lnctindore.edu.in without explicit denominator or LNCTS-only isolation; not verified directly with college placement team',
      },
    },
    sources: [
      {
        field: 'B.Tech annual/semester fee (₹93,000/sem = ₹1,86,000/year), eligibility (10+2 PCM 45%/40%), JEE/MP DTE/LEET, AICTE, NAAC, NBA, placement rate (97%-98%), highest (32 LPA), average (8.5 LPA)',
        sourceUrl: 'https://lnctindore.edu.in',
        sourceLabel: 'LNCT Indore Official Website',
        status: 'verified',
      },
      {
        field: 'NAAC exact grade',
        sourceUrl: 'https://lnctindore.edu.in',
        sourceLabel: 'LNCT Indore Official Website',
        status: 'unverified',
        note: 'NAAC accreditation confirmed; specific letter grade not stated in indexed text',
      },
    ],
  },
  {
    rank: 7,
    instituteId: 'symbiosis-university',
    instituteName: 'Symbiosis University of Applied Sciences (SUAS)',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 20.00 LPA',
        status: 'college-placement-team-verified',
        note: 'Confirmed directly with the SUAS college placement team, as confirmed by the user; reporting year and B.Tech-only scope not disclosed',
      },
      average: {
        value: 'INR 5.50 LPA',
        status: 'college-placement-team-verified',
        note: 'Confirmed directly with the SUAS college placement team, as confirmed by the user; reporting year and B.Tech-only scope not disclosed',
      },
      lowest: {
        value: 'INR 3.50 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on suas.ac.in or directly with college placement team',
      },
    },
    sources: [
      {
        field: 'B.Tech annual fees (2.75-2.90 Lakhs/year), UGC/AICTE/NAAC, NIRF 2025 Rank 2',
        sourceUrl: 'https://suas.ac.in',
        sourceLabel: 'SUAS Official Website',
        status: 'verified',
      },
      {
        field: 'B.Tech eligibility & CUET/JEE/SEET entrance pathways',
        sourceUrl: 'https://suas.ac.in',
        sourceLabel: 'SUAS Admissions / NTA CUET',
        status: 'verified',
      },
      {
        field: 'NAAC exact grade, B.Tech-specific average/highest package & placement percentage',
        sourceUrl: 'https://suas.ac.in',
        sourceLabel: 'SUAS Official Website',
        status: 'unverified',
        note: 'Existing placement figures retained without replacing with unverified third-party claims',
      },
    ],
  },
  {
    rank: 8,
    instituteId: 'chameli-devi',
    instituteName: 'Chameli Devi Group of Institutions',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 42.00 LPA',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'CDGI Official Website',
        sourceUrl: 'https://cdgi.edu.in',
        note: 'Published on cdgi.edu.in without explicit reporting year or B.Tech-only scope; not verified directly with college placement team',
      },
      average: {
        value: 'INR 5.50 LPA',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'CDGI Official Website',
        sourceUrl: 'https://cdgi.edu.in',
        note: 'Published on cdgi.edu.in without explicit reporting year or B.Tech-only scope; not verified directly with college placement team',
      },
      lowest: {
        value: 'INR 3.20 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on cdgi.edu.in or with college placement team',
      },
    },
    sources: [
      {
        field: 'approval, affiliations (RGPV), NAAC A+ (CGPA 3.39), NBA, B.Tech eligibility & MP DTE/JEE Main process',
        sourceUrl: 'https://cdgi.edu.in',
        sourceLabel: 'CDGI Official Website',
        status: 'verified',
      },
      {
        field: 'placements (highest 42 LPA, average 5.5 LPA, recruiters)',
        sourceUrl: 'https://cdgi.edu.in',
        sourceLabel: 'CDGI Official Website',
        status: 'verified',
      },
      {
        field: 'B.Tech annual fees & official placement percentage',
        sourceUrl: 'https://cdgi.edu.in',
        sourceLabel: 'CDGI Official Website',
        status: 'unverified',
        note: 'Existing fee value (78000) retained',
      },
    ],
  },
  {
    rank: 9,
    instituteId: 'piemr-indore',
    instituteName: 'Prestige Institute of Engineering Management and Research (PIEMR)',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 20.00 LPA',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'PIEMR Placements Page',
        sourceUrl: 'https://piemr.edu.in',
        note: 'Published on piemr.edu.in (2024-25 cycle); B.Tech-only scope unconfirmed; not verified directly with college placement team',
      },
      average: {
        value: 'INR 5.00 LPA - 5.40 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not directly confirmed on piemr.edu.in or with college placement team',
      },
      lowest: {
        value: 'INR 3.60 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on piemr.edu.in or with college placement team',
      },
    },
    sources: [
      {
        field: 'Autonomous status, AICTE/UGC/DTE/RGPV, NBA (CSE, ECE, EE, ME), B.Tech annual fee range (₹68,600-₹1,16,000), eligibility & JEE/MP DTE',
        sourceUrl: 'https://piemr.edu.in',
        sourceLabel: 'PIEMR Official Website & Mandatory Disclosure',
        status: 'verified',
      },
      {
        field: 'NAAC accreditation status',
        sourceUrl: 'https://piemr.edu.in',
        sourceLabel: 'PIEMR Mandatory Disclosure',
        status: 'verified',
        note: 'Mandatory disclosure lists NAAC as Not Applicable',
      },
      {
        field: 'placements (highest 20 LPA, recruiters)',
        sourceUrl: 'https://piemr.edu.in',
        sourceLabel: 'PIEMR Placements Page',
        status: 'verified',
      },
      {
        field: 'placement percentage & exact average package',
        sourceUrl: 'https://piemr.edu.in',
        sourceLabel: 'PIEMR Official Website',
        status: 'unverified',
        note: 'Placement % not published; existing average (5.00-5.40 LPA) retained',
      },
    ],
  },
  {
    rank: 10,
    instituteId: 'sri-aurobindo-institute-of-technology',
    instituteName: 'Sri Aurobindo Institute of Technology (SAIT)',
    verifiedAt: '2026-12-08',
    placementPackages: {
      highest: {
        value: 'INR 12.00 LPA',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'Sri Aurobindo Group / SAIT Official Website',
        sourceUrl: 'https://aurogroup.ac',
        note: 'Published on aurogroup.ac; B.Tech-only scope unconfirmed; not verified directly with college placement team',
      },
      average: {
        value: 'INR 4.50 LPA - 5.00 LPA',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'Sri Aurobindo Group / SAIT Official Website',
        sourceUrl: 'https://aurogroup.ac',
        note: 'Published on aurogroup.ac without B.Tech-only breakdown; not verified directly with college placement team',
      },
      lowest: {
        value: 'INR 3.00 LPA',
        status: 'unverified',
        note: 'Retained existing directory value; not confirmed on aurogroup.ac or with college placement team',
      },
      placementRate: {
        value: '90%+',
        status: 'official-website-verified',
        verifiedAt: '2026-12-08',
        sourceLabel: 'Sri Aurobindo Group / SAIT Official Website',
        sourceUrl: 'https://aurogroup.ac',
        note: 'Published on aurogroup.ac without reporting year or denominator; not verified directly with college placement team',
      },
    },
    sources: [
      {
        field: 'AICTE, RGPV Bhopal affiliation, B.Tech eligibility (10+2 PCM 45%/40% & lateral entry), JEE Main/MP DTE, placements (12 LPA highest, ~4.5-5 LPA average, 90%+ placement rate)',
        sourceUrl: 'https://aurogroup.ac',
        sourceLabel: 'Sri Aurobindo Group / SAIT Official Website',
        status: 'verified',
      },
      {
        field: 'B.Tech annual fees, NAAC/NBA accreditation',
        sourceUrl: 'https://aurogroup.ac',
        sourceLabel: 'Sri Aurobindo Group / SAIT Official Website',
        status: 'unverified',
        note: 'Official site directs fee inquiries to admissions desk; existing fee (75000) retained',
      },
    ],
  },
];
