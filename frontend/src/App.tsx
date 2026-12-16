import React, { useState, useEffect, useLayoutEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import Header from './components/Header';
import Home from './components/Home';
import IntroVideoSection from './components/IntroVideoSection';
import StreamSelector from './components/StreamSelector';
import Footer from './components/Footer';
import InstituteCard from './components/InstituteCard';
import SidebarCounseling from './components/SidebarCounseling';
import CounsellingDashboard from './components/CounsellingDashboard';
import RegisterSchool from './components/RegisterSchool';
import CollegeDetailPage from './components/CollegeDetailPage';
import InteractiveMap from './components/InteractiveMap';
import OrbChatbot from './components/OrbChatbot';
import BlogsPage from './components/BlogsPage';
import { CATEGORIES_LIST, REVIEW_PERSPECTIVES } from './components/ReviewsHierarchyTable';
import VirtualAdvisorModal from './components/VirtualAdvisorModal';
import AuthModal from './components/AuthModal';
import ProfileModal from './components/ProfileModal';
import AboutUsPage from './components/AboutUsPage';
import CareersPage from './components/CareersPage';
import ContactUsPage from './components/ContactUsPage';
import UsefulInformationPage from './components/UsefulInformationPage';
import CollegePartnerRegistration from './components/CollegePartnerRegistration';
import AdminPortal from './components/AdminPortal';
import { Institute, UserProfile } from './types';
import { Search, MapPin, Award, PhoneCall, Check, X, ChevronRight, ChevronLeft, Sparkles, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { INDORE_INSTITUTES, INDORE_LOCALITY_GROUPS } from './data/indoreData';
import { preserveRepositoryInstituteImages } from './utils/instituteImages';

export function getInstituteZone(locationStr: string): string {
  const loc = (locationStr || '').toLowerCase();
  
  if (loc.includes('sanwer') || loc.includes('super corridor') || loc.includes('sukhliya') || loc.includes('scheme 78')) {
    return 'north';
  }
  if (loc.includes('simrol') || loc.includes('khandwa') || loc.includes('limbodi') || loc.includes('ralamandal') || loc.includes('garpiplaya')) {
    return 'simrol';
  }
  if (loc.includes('rau') || loc.includes('manik') || loc.includes('rajendra') || loc.includes('annapurna') || loc.includes('sudama') || loc.includes('gumasta') || loc.includes('dwarkapuri') || loc.includes('pigdamber') || loc.includes('mogh') || loc.includes('mog') || loc.includes('dhar')) {
    return 'south-west';
  }
  if (loc.includes('bypass') || loc.includes('jhalaria') || loc.includes('nipania') || loc.includes('bicholi') || loc.includes('mahalaxmi') || loc.includes('dakachya')) {
    return 'bypass';
  }
  return 'central';
}

type CategorySeo = {
  title: string;
  description: string;
};

const CATEGORY_SEO: Record<string, CategorySeo> = {
  engineering: {
    title: 'Top 10 Engineering Colleges of Indore | Fees & Placements',
    description: 'Explore the top 10 engineering colleges of Indore. Compare B.Tech fees, JEE Main and MP DTE admissions, placements and college details.'
  },
  bba: {
    title: 'Best BBA Colleges in Indore 2026 | Fees & Admission',
    description: 'Explore the best BBA colleges in Indore. Compare courses, available fees, eligibility, admission processes, specializations and placement information.'
  },
  bca: {
    title: 'Best BCA Colleges in Indore 2026 | Fees & Admission',
    description: 'Explore the best BCA colleges in Indore. Compare course fees, eligibility, admission processes, specializations and placement information.'
  },
  mca: {
    title: 'Best MCA Colleges in Indore 2026 | Fees & Admission',
    description: 'Compare the best MCA colleges in Indore by course fees, admission process, eligibility, specializations, course duration and placement information.'
  },
  mba: {
    title: 'Best MBA Colleges in Indore 2026 | Fees & Admission',
    description: 'Compare top MBA & PGDM colleges in Indore by annual and total fees, CAT, CMAT, NMAT & CUET-PG admissions, specializations, accreditations and placements.'
  },
  paramedical: {
    title: 'Paramedical Colleges in Indore | Courses, Fees & Admission',
    description: 'Explore paramedical and allied health colleges in Indore. Compare courses, fees, admission details and campus facilities.'
  },
  pharmacy: {
    title: 'Pharmacy Colleges in Indore | B.Pharm & D.Pharm Admission',
    description: 'Explore pharmacy colleges in Indore, including B.Pharm, D.Pharm and M.Pharm options. Compare fees, eligibility and admission details.'
  },
  bcom: {
    title: 'B.Com. Colleges in Indore | Courses, Fees & Admission',
    description: 'Explore B.Com. colleges in Indore and compare commerce courses, fees, admission details and college information.'
  },
  bsc: {
    title: 'B.Sc. Colleges in Indore | Science Courses, Fees & Admission',
    description: 'Explore B.Sc. colleges in Indore across science specializations. Compare courses, fees, eligibility and admission information.'
  },
  law: {
    title: 'Law Colleges in Indore | LLB & BA LLB Colleges',
    description: 'Explore law colleges in Indore, including LLB and BA LLB options. Find course, admission and college information.'
  },
  medical: {
    title: 'Medical Colleges in Indore | MBBS & Admission',
    description: 'Explore medical colleges in Indore, including MBBS options. Find admission, course and college information for medical education.'
  },
  design: {
    title: 'Design Colleges in Indore | Courses & Admission',
    description: 'Explore design colleges in Indore and find information about design courses, B.Des options, admissions and institutes.'
  }
};

const STREAM_DISPLAY_NAMES: Record<string, string> = {
  engineering: 'Engineering',
  bba: 'BBA',
  mba: 'MBA',
  bca: 'BCA',
  mca: 'MCA',
  paramedical: 'Paramedical',
  pharmacy: 'Pharmacy',
  bcom: 'B.Com.',
  bsc: 'B.Sc.',
  design: 'Design',
  law: 'Law',
  medical: 'Medical',
};

const TOP_10_IDS_BY_STREAM: Record<string, string[]> = {
  engineering: ['iist-indore', 'acropolis', 'medi-caps-university', 'skitm-indore', 'malwa-group-of-institutes', 'lncts-indore', 'symbiosis-university', 'chameli-devi', 'piemr-indore', 'sri-aurobindo-institute-of-technology'],
  bba: ['symbiosis-university', 'nmims-indore', 'pimr', 'malwa-group-of-institutes', 'acropolis', 'sage-university', 'ims-davv', 'jaipuria-indore', 'ips-ibmr', 'gacc-indore'],
  mba: ['symbiosis-university', 'nmims-indore', 'pimr', 'malwa-group-of-institutes', 'acropolis', 'sage-university', 'ims-davv', 'jaipuria-indore', 'ips-ibmr', 'gacc-indore'],
  bca: ['holkar-science', 'acropolis', 'medi-caps-university', 'softvision-college', 'sage-university', 'pioneer-institute', 'christian-eminent', 'gacc-indore', 'apj-kalam-univ', 'svvv-indore'],
  mca: ['sgsits', 'acropolis', 'medi-caps-university', 'iips-davv', 'davv', 'svim-indore', 'sage-university', 'chameli-devi', 'oriental-university', 'gujarati-professional'],
  paramedical: ['mgm-medical', 'saims', 'index-medical', 'shubhdeep-ayurved', 'sri-aurobindo-institute-of-technology', 'holkar-science', 'sage-university', 'oriental-university', 'malwa-group-of-institutes', 'apj-kalam-univ'],
  pharmacy: ['sgsits', 'davv', 'nmims-indore', 'medi-caps-university', 'malwa-group-of-institutes', 'skitm-indore', 'sage-university', 'chameli-devi', 'oriental-university', 'apj-kalam-univ'],
  bcom: ['gacc-indore', 'pimr', 'renaissance-college', 'iips-davv', 'nmims-indore', 'softvision-college', 'pioneer-institute', 'christian-eminent', 'medi-caps-university', 'svvv-indore'],
  bsc: ['holkar-science', 'symbiosis-university', 'medi-caps-university', 'softvision-college', 'prestige-university', 'sage-university', 'christian-eminent', 'pioneer-institute', 'svvv-indore', 'malwa-group-of-institutes'],
  design: ['iit-indore', 'symbiosis-university', 'cindrebay-design', 'sgsits', 'svvv-indore', 'iet-davv', 'piemr-indore', 'sri-aurobindo-institute-of-technology', 'gsb-indore', 'madrid-software'],
  law: ['iil-indore', 'davv', 'nmims-law', 'symbiosis-university', 'pimr', 'renaissance-college', 'oriental-university', 'iim-indore', 'sage-university', 'acropolis'],
  medical: ['mgm-medical', 'saims', 'index-medical', 'shubhdeep-ayurved', 'medi-caps-university', 'sage-university', 'symbiosis-university', 'acropolis', 'davv', 'malwa-group-of-institutes'],
};

const MBA_FEE_DISPLAY_BY_ID: Record<string, string> = {
  'iim-indore': '₹12.00L/year',
  'symbiosis-university': '₹6.55L/year (Pending Verification)',
  'nmims-indore': '₹10.00L/year (Ref.)',
  'pimr': '₹1.90L/yr (AFRC) | ₹2.50L/yr (Deemed)',
  'malwa-group-of-institutes': '₹52.6k/year',
  'acropolis': '₹79.5k/year',
  'sage-university': '₹90k–₹2.50L/year',
  'ims-davv': '₹81,004/year',
  'jaipuria-indore': '₹6.80L/year (PGDM Yr 1)',
  'ips-ibmr': '₹1.38L/year',
};

export function getMbaCardFeeLabel(institute: Institute): string {
  const mbaCourse = (institute.coursesList || []).find(course =>
    /\b(mba|pgdm|pgp\/mba)\b/i.test(course.name) && !/integrated|tech|executive/i.test(course.name)
  ) || (institute.coursesList || []).find(course => /\b(mba|pgdm|pgp)\b/i.test(course.name));

  if (!mbaCourse) {
    return 'MBA fee not listed';
  }

  const rawCourseFee = normalizeSeoText(mbaCourse.fees);
  if (!rawCourseFee || /^(varies|contact|not\s)/i.test(rawCourseFee)) {
    return 'MBA fee not listed';
  }

  if (MBA_FEE_DISPLAY_BY_ID[institute.id]) {
    return MBA_FEE_DISPLAY_BY_ID[institute.id];
  }

  const academicYear = normalizeSeoText(mbaCourse.academicYear);
  return academicYear && !rawCourseFee.includes(academicYear)
    ? `${rawCourseFee} (${academicYear})`
    : rawCourseFee;
}

export function getBbaCardFeeLabel(institute: Institute): string {
  const bbaCourse = (institute.coursesList || []).find(course =>
    /\bbba\b/i.test(course.name) && !/\bbba\s*llb\b/i.test(course.name)
  );
  const rawFee = normalizeSeoText(bbaCourse?.fees);

  if (!bbaCourse || !rawFee || /^(varies|fee verification pending|pending|contact|not\s|tbd|unknown)/i.test(rawFee)) {
    return 'BBA fee verification pending';
  }

  const academicYear = normalizeSeoText(bbaCourse.academicYear);
  const withYear = academicYear && !rawFee.includes(academicYear)
    ? `${rawFee} (${academicYear})`
    : rawFee;
  const verificationNote = bbaCourse.sourceStatus === 'pending-direct-source'
    ? ' (Pending Verification)'
    : '';

  return `BBA fee: ${withYear}${verificationNote}`;
}

export function getEngineeringCardFeeLabel(institute: Institute): string {
  const btechCourses = (institute.coursesList || []).filter(course =>
    /\b(?:b\.?\s*tech|bachelor of technology|b\.?\s*e\.)\b/i.test(course.name)
    && !/\b(?:m\.?\s*tech|master of technology|m\.?\s*e\.|mba\s*tech|diploma|integrated)\b/i.test(course.name)
  );
  const btechCourse = btechCourses.find(course => {
    const fee = normalizeSeoText(course.fees);
    return Boolean(fee) && !/^(varies|fee verification pending|pending|contact|not\s|tbd|unknown)/i.test(fee);
  }) || btechCourses[0];

  const rawFee = normalizeSeoText(btechCourse?.fees);
  if (!btechCourse || !rawFee || /^(varies|fee verification pending|pending|contact|not\s|tbd|unknown)/i.test(rawFee)) {
    if (rawFee && /^contact\b/i.test(rawFee)) {
      return 'B.Tech fee: Contact institute (verification pending)';
    }
    return 'B.Tech fee verification pending';
  }

  const academicYear = normalizeSeoText(btechCourse.academicYear);
  const withYear = academicYear && !rawFee.includes(academicYear)
    ? `${rawFee} (${academicYear})`
    : rawFee;
  const verificationNote = btechCourse.sourceStatus === 'pending-direct-source' && !/pending|unverified/i.test(withYear)
    ? ' (Pending Verification)'
    : '';

  return `B.Tech fee: ${withYear}${verificationNote}`;
}

export function getBcaCardFeeLabel(institute: Institute): string {
  const bcaCourse = (institute.coursesList || []).find(course =>
    /\bbca\b/i.test(course.name) && !/integrated|bca\s*\+\s*mca/i.test(course.name)
  );
  const rawFee = normalizeSeoText(bcaCourse?.fees);

  if (!bcaCourse || !rawFee || /^(varies|fee verification pending|pending|contact|not\s|tbd|unknown)/i.test(rawFee)) {
    return 'BCA fee verification pending';
  }

  const academicYear = normalizeSeoText(bcaCourse.academicYear);
  const withYear = academicYear && !rawFee.includes(academicYear)
    ? `${rawFee} (${academicYear})`
    : rawFee;
  const verificationNote = bcaCourse.sourceStatus === 'pending-direct-source' && !/pending|unverified/i.test(withYear)
    ? ' (Pending Verification)'
    : '';

  return `BCA fee: ${withYear}${verificationNote}`;
}

const MCA_FEE_DISPLAY_BY_ID: Record<string, string> = {
  'sgsits': '₹1.24L Yr 1 (MCA All-In; Tuition ₹75k/yr)',
  'acropolis': '₹59k/year (MCA Tuition) | 5-Yr Int. ₹73k/yr',
  'medi-caps-university': '₹1.10L/year* (2024–25 Order; 2026–27 Pending)',
  'iips-davv': '₹86.5k/year (5-Yr Integrated; No 2-Yr MCA)',
  'davv': '₹73.7k/year (MCA Acad.+Dev., 2026–27)',
  'svim-indore': '₹55k/year (MCA Tuition; 5-Yr Int. Pending)',
  'sage-university': '₹70k–₹90k/year (MCA Tuition, 2027–28)',
  'chameli-devi': '₹40k/year (MCA Tuition)',
  'oriental-university': '₹60k/year (2026–27 Tentative Tuition)',
  'gujarati-professional': '₹40k/year (MCA Tuition)',
};

export function getMcaCardFeeLabel(institute: Institute): string {
  const courses = institute.coursesList || [];
  const integratedMcaCourse = courses.find(course =>
    /(integrated.*mca|mca.*integrated|bca\s*\+\s*mca)/i.test(course.name)
  );
  const standardMcaCourse = courses.find(course =>
    /\bmca\b/i.test(course.name) && !/integrated|bca\s*\+\s*mca/i.test(course.name)
  );
  const primaryCourse = standardMcaCourse || integratedMcaCourse;

  if (!primaryCourse) {
    return 'Fee verification pending';
  }

  const rawFee = normalizeSeoText(primaryCourse.fees);
  const isPendingPlaceholder = !rawFee || /^(varies|fee verification pending|pending|contact|not\s|tbd|unknown)/i.test(rawFee);
  if (isPendingPlaceholder) {
    return 'Fee verification pending';
  }

  if (MCA_FEE_DISPLAY_BY_ID[institute.id]) {
    return MCA_FEE_DISPLAY_BY_ID[institute.id];
  }

  const academicYear = normalizeSeoText(primaryCourse.academicYear);
  const withYear = academicYear && !rawFee.includes(academicYear)
    ? `${rawFee} (${academicYear})`
    : rawFee;

  if (primaryCourse.sourceStatus === 'pending-direct-source') {
    return /pending/i.test(withYear) ? withYear : `${withYear} (Pending Verification)`;
  }

  if (!standardMcaCourse && integratedMcaCourse) {
    return /(integrated|no 2-yr)/i.test(withYear) ? withYear : `${withYear} (5-Yr Integrated Only)`;
  }

  return withYear;
}

const HOMEPAGE_SEO = {
  title: 'Best Colleges in Indore | Compare Courses & Fees',
  description: 'Explore the best colleges in Indore for Engineering, MBA, BBA, BCA, Medical and more. Compare courses, fees, placements and admission details.',
  canonical: 'https://indorecolleges.in/',
  socialUrl: 'https://indorecolleges.in/',
  ogDescription: 'Explore the best colleges in Indore for Engineering, MBA, BBA, BCA, Medical and more. Compare courses, fees, placements and admission details.',
  image: 'https://indorecolleges.in/logo.svg'
};

const SEO_ORIGIN = 'https://indorecolleges.in';
export const COLLEGE_JSON_LD_ID = 'college-profile-seo-jsonld';
export const ENGINEERING_JSON_LD_ID = 'engineering-category-seo-jsonld';
export const BBA_JSON_LD_ID = 'bba-category-seo-jsonld';
export const MBA_JSON_LD_ID = 'mba-category-seo-jsonld';
export const MCA_JSON_LD_ID = 'mca-category-seo-jsonld';
export const BCA_JSON_LD_ID = 'bca-category-seo-jsonld';

export type PageSeo = {
  title: string;
  description: string;
  canonical: string;
  socialUrl: string;
  ogDescription: string;
  image: string;
  robots: string;
};

function normalizeSeoText(value?: string) {
  return (value || '').replace(/\s+/g, ' ').trim();
}

function truncateSeoText(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;

  const shortened = value.slice(0, maxLength - 3).trim();
  const lastSpace = shortened.lastIndexOf(' ');
  return `${(lastSpace > 0 ? shortened.slice(0, lastSpace) : shortened)}...`;
}

function getCollegeSeoTitle(college: Institute) {
  if (college.id === 'acropolis') {
    return 'Acropolis Institute of Technology and Research Indore | Fees & Admission';
  }
  const titleName = /\bindore\b/i.test(college.name) ? college.name : `${college.name} Indore`;
  const fullTitle = `${titleName} - Courses, Fees, Cutoff & Admission | Indore Colleges`;
  return fullTitle.length <= 120
    ? fullTitle
    : `${college.name} | Indore Colleges`;
}

function getCollegeSeoDescription(college: Institute) {
  const name = normalizeSeoText(college.name);
  const location = normalizeSeoText(college.location);
  const category = normalizeSeoText(college.category);
  const courses = (college.coursesList || [])
    .map(course => normalizeSeoText(course.name))
    .filter(Boolean)
    .slice(0, 2)
    .join(', ');
  const locationText = location ? ` in ${location}` : '';
  const categoryText = category ? `${category} courses` : 'college courses';
  const completeDescription = `${name}${locationText}: explore ${categoryText}, fees, admission details and campus information on Indore Colleges.`;
  const courseDescription = courses
    ? `${name}${locationText}: explore ${categoryText} such as ${courses}, plus fees and admission details on Indore Colleges.`
    : completeDescription;

  return truncateSeoText(courseDescription.length <= 160 ? courseDescription : completeDescription, 160);
}

function getAbsoluteSeoImage(image?: string) {
  const normalizedImage = normalizeSeoText(image);
  if (!normalizedImage) return HOMEPAGE_SEO.image;

  try {
    return new URL(normalizedImage, SEO_ORIGIN).href;
  } catch {
    return HOMEPAGE_SEO.image;
  }
}

function updateMetaTag(attribute: 'name' | 'property', value: string, content: string) {
  const tags = Array.from(document.head.querySelectorAll<HTMLMetaElement>(`meta[${attribute}="${value}"]`));
  let tag = tags[0];
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, value);
    document.head.appendChild(tag);
  }
  tags.slice(1).forEach(duplicate => duplicate.remove());
  tag.setAttribute('content', content);
}

export function updateRobotsMeta(seo: PageSeo | null) {
  updateMetaTag('name', 'robots', seo?.robots ?? 'noindex, follow');
}

function updateCanonicalUrl(url: string) {
  const canonicals = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]'));
  let canonical = canonicals[0];
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonicals.slice(1).forEach(duplicate => duplicate.remove());
  canonical.setAttribute('href', url);
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function getCollegeJsonLd(college: Institute, canonical: string, description: string, image: string) {
  const collegeSchema: Record<string, unknown> = {
    '@type': 'CollegeOrUniversity',
    '@id': `${canonical}#college`,
    name: college.name,
    url: canonical,
    image,
    description
  };

  if (college.address) {
    collegeSchema.address = {
      '@type': 'PostalAddress',
      streetAddress: college.address,
      ...(college.location ? { addressLocality: college.location } : {})
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      collegeSchema,
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SEO_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Explore', item: `${SEO_ORIGIN}/explore` },
          { '@type': 'ListItem', position: 3, name: college.name, item: canonical }
        ]
      }
    ]
  };
}

function getCategoryJsonLd(
  streamKey: 'engineering' | 'bba' | 'mba' | 'mca' | 'bca',
  pageName: string,
  breadcrumbName: string,
  institutes: Institute[],
  description: string,
) {
  const canonical = `${SEO_ORIGIN}/explore/${streamKey}`;
  const top10Ids = TOP_10_IDS_BY_STREAM[streamKey] || [];
  const top10Colleges = top10Ids
    .map(collegeId => institutes.find(institute => institute.id === collegeId))
    .filter((institute): institute is Institute => Boolean(institute));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        name: pageName,
        url: canonical,
        description,
        isPartOf: { '@id': `${SEO_ORIGIN}/#website` },
        publisher: { '@id': `${SEO_ORIGIN}/#organization` },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
        mainEntity: { '@id': `${canonical}#itemlist` }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SEO_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Explore Streams', item: `${SEO_ORIGIN}/explore` },
          { '@type': 'ListItem', position: 3, name: breadcrumbName, item: canonical }
        ]
      },
      {
        '@type': 'ItemList',
        '@id': `${canonical}#itemlist`,
        name: pageName,
        url: canonical,
        numberOfItems: top10Colleges.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: top10Colleges.map((institute, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: institute.name,
          url: `${SEO_ORIGIN}/college/${encodeURIComponent(institute.id)}`
        }))
      }
    ]
  };
}

export function getEngineeringCategoryJsonLd(institutes: Institute[], description: string) {
  return getCategoryJsonLd(
    'engineering',
    'Top 10 Engineering Colleges of Indore',
    'Engineering',
    institutes,
    description,
  );
}

export function getBbaCategoryJsonLd(institutes: Institute[], description: string) {
  return getCategoryJsonLd(
    'bba',
    'Best BBA Colleges in Indore',
    'BBA',
    institutes,
    description,
  );
}

export function getMbaCategoryJsonLd(institutes: Institute[], description: string) {
  return getCategoryJsonLd(
    'mba',
    'Best MBA Colleges in Indore',
    'MBA',
    institutes,
    description,
  );
}

export function getMcaCategoryJsonLd(institutes: Institute[], description: string) {
  return getCategoryJsonLd(
    'mca',
    'Best MCA Colleges in Indore',
    'MCA',
    institutes,
    description,
  );
}

export function getBcaCategoryJsonLd(institutes: Institute[], description: string) {
  return getCategoryJsonLd(
    'bca',
    'Best BCA Colleges in Indore',
    'BCA',
    institutes,
    description,
  );
}

function upsertJsonLdScript(id: string, data: Record<string, unknown>) {
  const existingScripts = Array.from(document.head.querySelectorAll<HTMLScriptElement>(`script#${id}`));
  let script = existingScripts[0];
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  existingScripts.slice(1).forEach(duplicate => duplicate.remove());
  script.textContent = serializeJsonLd(data);
}

function removeJsonLdScript(id: string) {
  document.head.querySelectorAll(`script#${id}`).forEach(script => script.remove());
}

const ROUTE_JSON_LD_IDS = [COLLEGE_JSON_LD_ID, ENGINEERING_JSON_LD_ID, BBA_JSON_LD_ID, MBA_JSON_LD_ID, MCA_JSON_LD_ID, BCA_JSON_LD_ID];

function clearOtherRouteJsonLdScripts(activeId?: string) {
  ROUTE_JSON_LD_IDS.forEach(id => {
    if (id !== activeId) {
      removeJsonLdScript(id);
    }
  });
}

export function normalizeRoutePathname(pathname: string): string {
  if (!pathname) return '/';
  const withoutTrailingSlashes = pathname.replace(/\/+$/, '');
  return withoutTrailingSlashes || '/';
}

export function syncRouteJsonLd(pathname: string, institutes: Institute[], seo: PageSeo | null) {
  if (!seo) {
    clearOtherRouteJsonLdScripts();
    return;
  }

  const normalizedPath = normalizeRoutePathname(pathname);
  const college = normalizedPath.startsWith('/college/')
    ? institutes.find(institute => institute.id === normalizedPath.slice('/college/'.length))
    : undefined;

  if (college) {
    clearOtherRouteJsonLdScripts(COLLEGE_JSON_LD_ID);
    upsertJsonLdScript(COLLEGE_JSON_LD_ID, getCollegeJsonLd(college, seo.canonical, seo.description, seo.image));
  } else if (normalizedPath === '/explore/engineering') {
    clearOtherRouteJsonLdScripts(ENGINEERING_JSON_LD_ID);
    upsertJsonLdScript(ENGINEERING_JSON_LD_ID, getEngineeringCategoryJsonLd(institutes, seo.description));
  } else if (normalizedPath === '/explore/bba') {
    clearOtherRouteJsonLdScripts(BBA_JSON_LD_ID);
    upsertJsonLdScript(BBA_JSON_LD_ID, getBbaCategoryJsonLd(institutes, seo.description));
  } else if (normalizedPath === '/explore/mba') {
    clearOtherRouteJsonLdScripts(MBA_JSON_LD_ID);
    upsertJsonLdScript(MBA_JSON_LD_ID, getMbaCategoryJsonLd(institutes, seo.description));
  } else if (normalizedPath === '/explore/mca') {
    clearOtherRouteJsonLdScripts(MCA_JSON_LD_ID);
    upsertJsonLdScript(MCA_JSON_LD_ID, getMcaCategoryJsonLd(institutes, seo.description));
  } else if (normalizedPath === '/explore/bca') {
    clearOtherRouteJsonLdScripts(BCA_JSON_LD_ID);
    upsertJsonLdScript(BCA_JSON_LD_ID, getBcaCategoryJsonLd(institutes, seo.description));
  } else {
    clearOtherRouteJsonLdScripts();
  }
}

export function getPageSeo(pathname: string, institutes: Institute[]): PageSeo | null {
  const normalizedPath = normalizeRoutePathname(pathname);
  const streamParam = normalizedPath.startsWith('/explore/')
    ? normalizedPath.slice('/explore/'.length)
    : '';
  const categorySeo = streamParam ? CATEGORY_SEO[streamParam] : undefined;
  const collegeId = normalizedPath.startsWith('/college/')
    ? normalizedPath.slice('/college/'.length)
    : '';
  const college = collegeId ? institutes.find(institute => institute.id === collegeId) : undefined;
  const isCollegePath = normalizedPath.startsWith('/college/');
  const localitySlug = normalizedPath.startsWith('/locality/')
    ? normalizedPath.slice('/locality/'.length)
    : '';
  const localityGroup = localitySlug
    ? INDORE_LOCALITY_GROUPS.find(group =>
      group.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === localitySlug
    )
    : undefined;
  const isKnownLocality = Boolean(localityGroup);
  const publicRoutePaths = new Set([
    '/',
    '/explore',
    '/register',
    '/dashboard',
    '/reviews',
    '/blogs',
    '/about',
    '/careers',
    '/contact',
    '/useful-information',
    '/college-portal',
    '/admin-panel',
  ]);
  const editorialParts = normalizedPath.match(/^\/(reviews|blogs)\/([^/]+)(?:\/([^/]+))?$/);
  const editorialCategory = editorialParts
    ? CATEGORIES_LIST.find(category =>
      category.id.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === editorialParts[2]
    )
    : undefined;
  const editorialPerspective = editorialParts?.[3]
    ? REVIEW_PERSPECTIVES.find(perspective =>
      perspective.type.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === editorialParts[3]
    )
    : undefined;
  const isEditorialDetail = Boolean(
    editorialParts
    && editorialCategory
    && (!editorialParts[3] || editorialPerspective)
  );
  const isEditorialPage = Boolean(isEditorialDetail && editorialParts && editorialCategory);
  const editorialSection = editorialParts?.[1] === 'reviews' ? 'College Reviews' : 'College Guides';
  const localityName = localityGroup?.name.replace(/\s*\/\s*/g, ' and ');
  const localityDescription = localityGroup
    ? `Explore colleges near ${localityName} in Indore. Compare ${localityGroup.collegeIds.length} colleges by courses, fees, admissions and facilities.`
    : '';
  const editorialSubject = editorialCategory ? `${editorialCategory.title.toLowerCase()} options` : '';
  const editorialTitle = editorialCategory
    ? editorialPerspective
      ? `${editorialCategory.title} — ${editorialPerspective.title} | ${editorialSection} | Indore Colleges`
      : `${editorialCategory.title} | ${editorialSection} in Indore | Indore Colleges`
    : '';
  const editorialDescription = editorialCategory
    ? `${editorialParts?.[1] === 'reviews' ? 'Read' : 'Explore'} ${editorialPerspective ? `${editorialPerspective.title.toLowerCase()} about ` : 'college reviews and admission insights for '}${editorialSubject} in Indore. Find college insights, admissions information and student perspectives.`
    : '';

  if (
    (isCollegePath && !college)
    || (normalizedPath.startsWith('/explore/') && !categorySeo)
    || (normalizedPath.startsWith('/locality/') && !localityGroup)
    || (!college && !categorySeo && !publicRoutePaths.has(normalizedPath) && !isEditorialDetail && !isKnownLocality)
  ) {
    return null;
  }

  const pageTitle = college
    ? getCollegeSeoTitle(college)
    : categorySeo?.title || (localityGroup
      ? `${localityName} Colleges in Indore | Locality Guide | Indore Colleges`
      : isEditorialPage
      ? editorialTitle
      : (() => {
    let title = HOMEPAGE_SEO.title;
    if (normalizedPath === '/explore') {
      title = "Explore Top Colleges & Universities in Indore | Indore Colleges";
    } else if (normalizedPath.startsWith('/explore/')) {
      title = `Top ${streamParam.toUpperCase()} Colleges in Indore 2026 - Admissions & Fees | Indore Colleges`;
    } else if (normalizedPath === '/register') {
      title = "Direct College & School Application | Indore Colleges";
    } else if (normalizedPath === '/dashboard') {
      title = "Counselling Dashboard & Lead Status | Indore Colleges";
    } else if (normalizedPath === '/reviews') {
      title = 'College Reviews in Indore | Student & College Perspectives | Indore Colleges';
    } else if (normalizedPath === '/blogs') {
      title = "Admission Guides & Education Blogs | Indore Colleges";
    } else if (normalizedPath === '/about') {
      title = "About Indore Colleges - MP's #1 Education Portal";
    } else if (normalizedPath === '/careers') {
      title = "Join Our Team - Careers | Indore Colleges";
    } else if (normalizedPath === '/contact') {
      title = "Contact Us & Support | Indore Colleges";
    } else if (normalizedPath === '/useful-information') {
      title = "Useful Information: Engineering, MBA, BBA, Paramedical & Certifications | Indore Colleges";
    } else if (normalizedPath === '/college-portal') {
      title = "College Partner Registration Portal | Indore Colleges";
    } else if (normalizedPath === '/admin-panel') {
      title = "Admin Control Portal | Indore Colleges";
    }
    return title;
  })());

  const isCategoryPage = Boolean(categorySeo);
  const publicPagePaths = new Set(['/explore', '/reviews', '/blogs', '/about', '/careers', '/contact', '/useful-information']);
  const routeDescriptions: Record<string, string> = {
    '/reviews': 'Browse Indore college review categories and perspectives from students, Indore Colleges, and college authorities.',
    '/blogs': 'Browse college reviews and admission guides by education category, with perspectives on colleges in Indore.',
    '/explore': 'Browse colleges in Indore by course and category, and compare available institute information.',
    '/about': 'Learn about Indore Colleges and its mission to help students explore institutions and education options in the region.',
    '/careers': 'Explore careers at Indore Colleges and learn about the team and work supporting students and families.',
    '/contact': 'Contact Indore Colleges with questions about fees, affiliation boards, courses, or campus counselling, and find office details.',
    '/useful-information': 'Explore engineering branch trends, MBA and BBA specializations, paramedical branches, and certification course guides in Indore.',
  };
  const noindexPaths = new Set(['/register', '/dashboard', '/college-portal', '/admin-panel']);
  const canonical = college
    ? `${SEO_ORIGIN}/college/${encodeURIComponent(college.id)}`
    : isCategoryPage
    ? `${SEO_ORIGIN}/explore/${streamParam}`
    : (localityGroup || isEditorialPage)
    ? `${SEO_ORIGIN}${normalizedPath}`
    : publicPagePaths.has(normalizedPath)
    ? `${SEO_ORIGIN}${normalizedPath}`
    : HOMEPAGE_SEO.canonical;
  const socialUrl = college || isCategoryPage || localityGroup || isEditorialPage || publicPagePaths.has(normalizedPath)
    ? canonical
    : HOMEPAGE_SEO.socialUrl;
  const description = college
    ? getCollegeSeoDescription(college)
    : categorySeo?.description || (localityGroup
      ? localityDescription
      : isEditorialPage
      ? editorialDescription
      : routeDescriptions[normalizedPath] || HOMEPAGE_SEO.description);
  const ogDescription = college
    ? description
    : categorySeo?.description || (localityGroup || isEditorialPage || routeDescriptions[normalizedPath]
      ? description
      : HOMEPAGE_SEO.ogDescription);
  const image = college ? getAbsoluteSeoImage(college.image) : HOMEPAGE_SEO.image;

  return {
    title: pageTitle,
    description,
    canonical,
    socialUrl,
    ogDescription,
    image,
    robots: noindexPaths.has(normalizedPath) ? 'noindex, follow' : 'index, follow',
  };
}

function ScrollToTopAndSEO({ institutes }: { institutes: Institute[] }) {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    const frame = window.requestAnimationFrame(() => window.scrollTo(0, 0));
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    const seo = getPageSeo(pathname, institutes);
    updateRobotsMeta(seo);
    syncRouteJsonLd(pathname, institutes, seo);
    if (!seo) {
      document.title = 'Page Not Found | Indore Colleges';
      document.head
        .querySelectorAll('link[rel="canonical"], meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]')
        .forEach(tag => tag.remove());
      return;
    }

    document.title = seo.title;
    updateMetaTag('name', 'description', seo.description);
    updateCanonicalUrl(seo.canonical);
    updateMetaTag('property', 'og:title', seo.title);
    updateMetaTag('property', 'og:description', seo.ogDescription);
    updateMetaTag('property', 'og:url', seo.socialUrl);
    updateMetaTag('property', 'og:type', 'website');
    updateMetaTag('property', 'og:image', seo.image);
    updateMetaTag('name', 'twitter:card', 'summary_large_image');
    updateMetaTag('name', 'twitter:title', seo.title);
    updateMetaTag('name', 'twitter:description', seo.ogDescription);
    updateMetaTag('name', 'twitter:url', seo.socialUrl);
    updateMetaTag('name', 'twitter:image', seo.image);
  }, [institutes, pathname]);

  return null;
}

function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-red-700">Indore Colleges</p>
      <h1 className="mt-3 text-3xl font-bold text-gray-900">Page not found</h1>
      <p className="mt-3 max-w-xl text-gray-600">The page you requested may have moved or may no longer be available.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link className="rounded-lg bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800" to="/">Go to homepage</Link>
        <Link className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-800 hover:bg-gray-50" to="/explore">Explore colleges</Link>
      </div>
    </section>
  );
}

function EditorialRoute() {
  const { categorySlug, perspectiveSlug } = useParams<{ categorySlug?: string; perspectiveSlug?: string }>();
  const categoryExists = CATEGORIES_LIST.some(category =>
    category.id.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === categorySlug
  );
  const perspectiveExists = REVIEW_PERSPECTIVES.some(perspective =>
    perspective.type.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === perspectiveSlug
  );

  if (!categoryExists || (perspectiveSlug && !perspectiveExists)) {
    return <NotFoundPage />;
  }
  return <BlogsPage />;
}

function CollegeDetailRoute({
  institutes,
  institutesLoaded,
  onScheduleCounseling,
  shortlistedIds,
  handleToggleShortlist,
  cartIds,
  handleToggleCart
}: {
  institutes: Institute[];
  institutesLoaded: boolean;
  onScheduleCounseling: (inst: Institute) => void;
  shortlistedIds: string[];
  handleToggleShortlist: (id: string) => void;
  cartIds: string[];
  handleToggleCart: (id: string) => void;
}) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (id === 'malwa-institute') {
      navigate('/college/malwa-group-of-institutes', { replace: true });
    }
  }, [id, navigate]);

  const resolvedId = id === 'malwa-institute' ? 'malwa-group-of-institutes' : id;
  const college = institutes.find(i => i.id === resolvedId) || INDORE_INSTITUTES.find(i => i.id === resolvedId);

  if (!college && institutesLoaded) {
    return <NotFoundPage />;
  }

  if (!college) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-gray-400">
        <div className="h-10 w-10 border-2 border-red-600 border-t-transparent rounded-full animate-spin mb-2" />
        <p className="text-xs font-semibold">Loading college details...</p>
      </div>
    );
  }

  return (
    <CollegeDetailPage
      key={college.id}
      institute={college}
      onBack={() => {
        if (window.history.length > 2) {
          navigate(-1);
        } else {
          navigate('/explore');
        }
      }}
      onScheduleCounseling={onScheduleCounseling}
      isShortlisted={shortlistedIds.includes(college.id)}
      onToggleShortlist={() => handleToggleShortlist(college.id)}
      isInCart={cartIds.includes(college.id)}
      onToggleCart={() => handleToggleCart(college.id)}
    />
  );
}

function ExploreRoute({
  institutes,
  loading,
  searchQuery,
  setSearchQuery,
  instituteTypeFilter,
  setInstituteTypeFilter,
  selectedCategory,
  setSelectedCategory,
  selectedBoard,
  setSelectedBoard,
  selectedLocation,
  setSelectedLocation,
  maxFee,
  setMaxFee,
  showMap,
  setShowMap,
  filteredInstitutes,
  handleOpenCounseling,
  handleOpenCallback,
  handleToggleShortlist,
  shortlistedIds,
  handleToggleCart,
  cartIds,
  navigate
}: any) {
  const { streamParam, localitySlug } = useParams<{ streamParam?: string; localitySlug?: string }>();
  const selectedStream = streamParam || null;

  const selectedLocality = localitySlug
    ? INDORE_LOCALITY_GROUPS.find(group =>
      group.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === localitySlug
    )
    : null;

  if (streamParam && !CATEGORY_SEO[streamParam]) {
    return <NotFoundPage />;
  }

  if (localitySlug && !selectedLocality) {
    return <NotFoundPage />;
  }

  if (selectedLocality) {
    const localityInstitutes = selectedLocality.collegeIds
      .map((id: string) => institutes.find((institute: Institute) => institute.id === id)
        || INDORE_INSTITUTES.find(institute => institute.id === id))
      .filter((institute: Institute | undefined): institute is Institute => Boolean(institute));

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        key={`locality-${localitySlug}`}
      >
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/60 shadow-xs">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-gray-700 transition flex items-center justify-center cursor-pointer"
                aria-label="Back to home"
              >
                <ChevronLeft className="h-5 w-5 stroke-[2.5]" />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-gray-900">{selectedLocality.name}</h1>
                <p className="text-sm text-gray-500 mt-1">
                  {localityInstitutes.length} colleges in this location
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-sm font-bold text-red-600 hover:text-red-500 transition bg-red-50/50 hover:bg-red-50 px-4 py-2.5 rounded-xl cursor-pointer"
            >
              Explore Other Locations
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-gray-200/60 shadow-sm overflow-hidden divide-y divide-gray-150">
            {localityInstitutes.map((institute, index) => (
              <motion.div
                key={institute.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-red-50/5 transition duration-150"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border ${
                    index === 0 ? 'bg-amber-500/10 text-amber-600 border-amber-200' :
                    index === 1 ? 'bg-slate-400/10 text-slate-600 border-slate-200' :
                    index === 2 ? 'bg-amber-700/10 text-amber-800 border-amber-300' :
                    'bg-gray-50 text-gray-500 border-gray-200'
                  }`}>
                    #{index + 1}
                  </div>

                  <div className="space-y-1 min-w-0">
                    <Link
                      to={`/college/${institute.id}`}
                      className="font-extrabold text-base sm:text-lg text-gray-900 hover:text-red-600 hover:underline transition decoration-2 decoration-red-500/30"
                    >
                      {institute.name}
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-gray-400 font-bold">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-rose-500" />
                        {institute.location}
                      </span>
                      <span aria-hidden="true">•</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-amber-500" />
                        {institute.rating > 0
                          ? `${institute.rating} ${institute.ratingSource ? `${institute.ratingSource} ` : ''}Rating`
                          : 'Rating not listed'}
                      </span>
                      <span aria-hidden="true">•</span>
                      <span className="inline-flex items-center gap-1">
                        {institute.feePerAnnum > 0
                          ? `₹${institute.feePerAnnum.toLocaleString('en-IN')}/year`
                          : 'Contact college for fees'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                  <Link
                    to={`/college/${institute.id}`}
                    className="text-sm font-bold bg-gray-50 text-gray-700 hover:bg-red-50 hover:text-red-600 border border-gray-200 hover:border-red-200 px-4 py-2.5 rounded-xl transition"
                  >
                    View Details
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleOpenCounseling(institute)}
                    className="text-sm font-bold bg-red-600 hover:bg-red-500 text-white px-4 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    Apply Now
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
          {['bypass-road', 'sanwer-ujjain-road', 'khandwa-road', 'indore-city', 'rau-and-pitampur', 'vijay-nagar', 'super-corridor', 'ab-road'].includes(localitySlug || '') && (
            <p className="text-center text-sm text-gray-600">
              Comparing B.Tech campuses across Indore?{' '}
              <Link
                to="/explore/engineering"
                className="font-semibold text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
              >
                Explore Top 10 Engineering Colleges in Indore
              </Link>
              .
            </p>
          )}
        </section>
      </motion.div>
    );
  }

  const setSelectedStream = (stream: string | null) => {
    if (stream) {
      navigate(`/explore/${stream}`);
    } else {
      navigate('/explore');
    }
  };

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      key={selectedStream || 'explore'}
    >
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {instituteTypeFilter === 'college' && (
          <div className="w-full">
            {!selectedStream ? (
              <StreamSelector onSelectStream={stream => setSelectedStream(stream)} />
            ) : (
              <div className="space-y-6">
                {(selectedStream === 'engineering' || selectedStream === 'bba' || selectedStream === 'mba' || selectedStream === 'mca' || selectedStream === 'bca') && (
                  <nav aria-label="Breadcrumb" className="text-xs sm:text-sm font-medium text-gray-500">
                    <ol className="flex flex-wrap items-center gap-1.5">
                      <li>
                        <Link to="/" className="hover:text-red-600 transition-colors">
                          Home
                        </Link>
                      </li>
                      <li aria-hidden="true" className="text-gray-400">
                        →
                      </li>
                      <li>
                        <Link to="/explore" className="hover:text-red-600 transition-colors">
                          Explore Streams
                        </Link>
                      </li>
                      <li aria-hidden="true" className="text-gray-400">
                        →
                      </li>
                      <li aria-current="page" className="font-semibold text-gray-900">
                        {STREAM_DISPLAY_NAMES[selectedStream]}
                      </li>
                    </ol>
                  </nav>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200/60 shadow-xs">
                  <div className="flex items-center space-x-4">
                    {(selectedStream === 'bba' || selectedStream === 'mba' || selectedStream === 'mca' || selectedStream === 'bca') ? (
                      <Link
                        id="btn-back-to-streams"
                        to="/explore"
                        className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-gray-700 transition flex items-center justify-center cursor-pointer"
                        title="Back to Streams"
                        aria-label="Back to Streams"
                      >
                        <ChevronLeft className="h-5 w-5 stroke-[2.5]" />
                      </Link>
                    ) : (
                      <button
                        id="btn-back-to-streams"
                        onClick={() => setSelectedStream(null)}
                        className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-gray-700 transition flex items-center justify-center cursor-pointer"
                        title="Back to Streams"
                      >
                        <ChevronLeft className="h-5 w-5 stroke-[2.5]" />
                      </button>
                    )}
                    <div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-widest text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
                        <Sparkles className="h-3 w-3 animate-pulse text-amber-500" />
                        Stream Spotlight
                      </span>
                      <h1 className="text-xl sm:text-2xl font-black text-gray-900 mt-1 flex items-center gap-2">
                        {selectedStream === 'engineering'
                          ? 'Top 10 Engineering Colleges of Indore'
                          : selectedStream === 'bba'
                            ? 'Best BBA Colleges in Indore'
                          : selectedStream === 'mba'
                            ? 'Best MBA Colleges in Indore'
                            : selectedStream === 'mca'
                              ? 'Best MCA Colleges in Indore'
                              : selectedStream === 'bca'
                                ? 'Best BCA Colleges in Indore'
                                : `Top 10 ${STREAM_DISPLAY_NAMES[selectedStream] || selectedStream} Colleges in Indore`}
                      </h1>
                    </div>
                  </div>
                  {(selectedStream === 'engineering' || selectedStream === 'bba' || selectedStream === 'mba' || selectedStream === 'mca' || selectedStream === 'bca') ? (
                    <Link
                      id="link-all-streams"
                      to="/explore"
                      className="text-xs font-extrabold text-red-600 hover:text-red-500 transition flex items-center gap-1.5 bg-red-50/50 hover:bg-red-50 px-3.5 py-2 rounded-xl self-start sm:self-auto"
                    >
                      Explore Other Streams
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <button
                      id="link-all-streams"
                      onClick={() => setSelectedStream(null)}
                      className="text-xs font-extrabold text-red-600 hover:text-red-500 transition flex items-center gap-1.5 cursor-pointer bg-red-50/50 hover:bg-red-50 px-3.5 py-2 rounded-xl"
                    >
                      Explore Other Streams
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="max-w-4xl mx-auto w-full">
                  {(() => {
                    const top10Ids = TOP_10_IDS_BY_STREAM[selectedStream] || [];
                    const finalTop10 = top10Ids
                      .map(collegeId => institutes.find((inst: Institute) => inst.id === collegeId))
                      .filter((inst): inst is Institute => Boolean(inst));

                    return (
                      <div className="bg-white rounded-3xl border border-gray-200/60 shadow-sm overflow-hidden divide-y divide-gray-150">
                        {finalTop10.map((inst: Institute, index: number) => {
                          const rank = index + 1;
                          return (
                            <motion.div
                              key={inst.id}
                              initial={false}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.04 }}
                              className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-red-50/5 transition duration-150 group"
                            >
                              <div className="flex items-start sm:items-center space-x-3.5 sm:space-x-4 flex-1 min-w-0">
                                <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border ${
                                  rank === 1 ? 'bg-amber-500/10 text-amber-600 border-amber-200' :
                                  rank === 2 ? 'bg-slate-400/10 text-slate-600 border-slate-200' :
                                  rank === 3 ? 'bg-amber-700/10 text-amber-800 border-amber-300' :
                                  'bg-gray-50 text-gray-500 border-gray-150'
                                }`}>
                                  #{rank}
                                </div>

                                <div className="space-y-1 flex-1 min-w-0">
                                  <div>
                                    <Link
                                      to={`/college/${inst.id}`}
                                      className="text-left font-extrabold text-base text-gray-900 hover:text-red-600 hover:underline transition cursor-pointer decoration-2 decoration-red-500/30"
                                    >
                                      {inst.name}
                                    </Link>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400 font-bold">
                                    <span>📍 {inst.location}</span>
                                    <span>•</span>
                                    <span>⭐ {inst.rating} Rating</span>
                                    {selectedStream === 'engineering' ? (
                                      <>
                                        <span>•</span>
                                        <span>{getEngineeringCardFeeLabel(inst)}</span>
                                      </>
                                    ) : selectedStream === 'mba' ? (
                                      <>
                                        <span>•</span>
                                        <span>{getMbaCardFeeLabel(inst)}</span>
                                      </>
                                    ) : selectedStream === 'bba' ? (
                                      <>
                                        <span>•</span>
                                        <span>{getBbaCardFeeLabel(inst)}</span>
                                      </>
                                    ) : selectedStream === 'mca' ? (
                                      <>
                                        <span>•</span>
                                        <span>{getMcaCardFeeLabel(inst)}</span>
                                      </>
                                    ) : selectedStream === 'bca' ? (
                                      <>
                                        <span>•</span>
                                        <span>{getBcaCardFeeLabel(inst)}</span>
                                      </>
                                    ) : inst.feePerAnnum ? (
                                      <>
                                        <span>•</span>
                                        <span>₹{(inst.feePerAnnum / 1000).toFixed(0)}k/year</span>
                                      </>
                                    ) : null}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center space-x-2 shrink-0 self-end sm:self-auto">
                                <Link
                                  to={`/college/${inst.id}`}
                                  className="text-xs font-bold bg-gray-50 text-gray-700 hover:bg-red-50 hover:text-red-600 border border-gray-200 hover:border-red-200 px-3.5 py-2 rounded-xl transition cursor-pointer"
                                >
                                  View Details
                                </Link>
                                <button
                                  onClick={() => handleOpenCounseling(inst)}
                                  className="text-xs font-bold bg-red-600 hover:bg-red-500 text-white px-3.5 py-2 rounded-xl transition cursor-pointer"
                                >
                                  Apply Now
                                </button>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {selectedStream === 'bba' && (
                  <section
                    id="bba-information-guide"
                    aria-labelledby="bba-guide-heading"
                    className="max-w-4xl mx-auto w-full rounded-2xl border border-gray-200/70 bg-white p-5 sm:p-6 shadow-xs space-y-4"
                  >
                    <h2 id="bba-guide-heading" className="text-base sm:text-lg font-extrabold text-gray-900">
                      BBA Colleges in Indore – Information Guide
                    </h2>
                    <div className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200/80 bg-white">
                      <details className="bba-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            How should students compare BBA colleges in Indore?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="bba-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            Students comparing top BBA colleges in Indore can use this featured list to review the available course details, fees, admission information and specializations. Compare the specific programme, curriculum, duration, awarding university, affiliation, location and internship opportunities. Some profiles describe integrated management pathways rather than a standalone BBA, so verify the programme before shortlisting.
                          </p>
                        </div>
                      </details>

                      <details className="bba-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            What is the BBA course duration and which specializations are listed?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="bba-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            BBA durations recorded in the listed profiles range from 3 years to 3–4 years, depending on the programme. Listed specializations include finance, marketing, business analytics, foreign trade and logistics; availability differs by institution and should be confirmed for the current course.
                          </p>
                        </div>
                      </details>

                      <details className="bba-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            What are the BBA eligibility and admission routes in Indore?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="bba-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            Admission requirements vary by college and course. The directory lists NPAT for NMIMS BBA and 10+2 merit for IPS Academy IBMR undergraduate programmes. Confirm current eligibility, selection stages and dates with the institution before applying. For broader entrance-test context, read the{' '}
                            <Link to="/useful-information#top-entrance-exams-after-12th" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">
                              entrance exam guide for students after Class 12
                            </Link>
                            .
                          </p>
                        </div>
                      </details>

                      <details className="bba-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            How can students compare BBA fees in Indore?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="bba-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            Use a BBA-specific course fee where a profile provides one, and distinguish annual or first-year tuition from the total course cost and additional charges. Where a BBA fee is not listed or needs verification, this list marks it pending instead of substituting a general institute fee. Confirm the current fee schedule directly with the college.
                          </p>
                        </div>
                      </details>

                      <details className="bba-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            What careers and placement information should BBA students consider?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="bba-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            Business, marketing, finance, operations and people-focused roles are possible career directions after BBA, depending on a student’s skills and experience. Compare internships and ask colleges for BBA-specific placement outcomes and the reporting year; institute-wide placement figures do not necessarily represent BBA results.
                          </p>
                        </div>
                      </details>

                      <details className="bba-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            How should students compare private, government and university-based options?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="bba-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 space-y-2.5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            Check each profile’s stated institution type, awarding university, affiliation and BBA course details. A college’s broader status does not by itself confirm that it offers a standalone BBA; compare course-level fees and admission rules rather than assuming them from the institution type.
                          </p>
                          <p>
                            Explore the{' '}
                            <Link to="/useful-information#trending-bba-mba-branches" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">
                              BBA and management specialization guide
                            </Link>
                            , then browse{' '}
                            <Link to="/" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">Indore Colleges home</Link>,{' '}
                            <Link to="/explore/engineering" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">Engineering colleges</Link>,{' '}
                            <Link to="/explore/mba" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">MBA colleges</Link>,{' '}
                            <Link to="/explore/mca" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">MCA colleges</Link> or{' '}
                            <Link to="/explore/bca" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">BCA colleges</Link>.
                          </p>
                        </div>
                      </details>
                    </div>
                  </section>
                )}

                {selectedStream === 'engineering' && (
                  <section
                    id="engineering-information-guide"
                    aria-labelledby="engineering-guide-heading"
                    className="max-w-4xl mx-auto w-full rounded-2xl border border-gray-200/70 bg-white p-5 sm:p-6 shadow-xs space-y-4"
                  >
                    <h2
                      id="engineering-guide-heading"
                      className="text-base sm:text-lg font-extrabold text-gray-900"
                    >
                      Top 10 Engineering Colleges in Indore – Admission &amp; Information Guide
                    </h2>

                    <div className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200/80 bg-white">
                      <details className="engineering-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            How can students explore engineering and B.Tech colleges in Indore?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="engineering-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 space-y-2.5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            This featured directory highlights the Top 10 Engineering Colleges of Indore selected for our engineering spotlight, helping students evaluate options often compared among the best engineering colleges of Indore. It spans AICTE-approved institutes affiliated with Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV) (with DAVV affiliation or UGC Autonomous status where applicable) and UGC-recognized private universities across Rau, Bypass Road, Sanwer Road, Super Corridor, Khandwa Road, Limbodi, Ralamandal, and Vijay Nagar. When comparing the best engineering colleges in Indore, students should weigh regulatory approvals and NAAC or NBA accreditation where applicable, academic programmes and specializations, verified placement records, B.Tech fee structures, and campus facilities.
                          </p>
                          <p>
                            With campuses established between 2000 (Medi-Caps University) and 2016 (Symbiosis University of Applied Sciences), these 10 profiles record libraries alongside computing, engineering, or specialized laboratories—such as 55,000+ books at Acropolis and 20,410+ books at SUAS—while campus-specific facilities vary by institution. Documented examples include Specialized Innovation Labs at IIST, an EDUSAT-ISRO Lab at Acropolis, Research Centers and State of art Workshops at Medi-Caps, a Career Development Cell at SKITM, German Skill Labs and Tech Garages at SUAS, and a Robotics Wing and Placement Interview Cabin at PIEMR. Amenities such as auditoriums, sports facilities, separate boys and girls hostels (recorded at IIST, Medi-Caps, SKITM, SUAS, and Chameli Devi), and bus transport (recorded at Acropolis, LNCTS, Chameli Devi, and SAIT) also vary by campus.
                          </p>
                          <p>
                            For students comparing government and national engineering institutions alongside these 10 featured campuses, IIT Indore, SGSITS, and IET-DAVV are also available in the broader{' '}
                            <Link
                              to="/explore"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Indore Colleges directory
                            </Link>
                            .
                          </p>
                        </div>
                      </details>

                      <details className="engineering-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            Which engineering specializations are available across Indore colleges?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="engineering-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 space-y-2.5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            Across these 10 directory profiles, listed B.Tech programmes cover Computer Science and Engineering, Information Technology / Computer Science and Information Technology, Artificial Intelligence and Machine Learning, Data Science, Cyber Security and Internet of Things, Blockchain Technology, Computer Science and Business Systems (CSBS), Robotics and Automation, Automobile Engineering (Electric Vehicle), Electronics and Communication Engineering, VLSI Design, Semiconductor Design, Electrical Engineering, Mechanical Engineering, and Civil Engineering, alongside postgraduate M.Tech and diploma options on select campuses. Branch offerings differ by institute and admission session, and no single campus offers every listed specialization.
                          </p>
                          <p>
                            Read more about{' '}
                            <Link
                              to="/useful-information#about-engineering-branch-trends"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Engineering Branch Trends
                            </Link>{' '}
                            and{' '}
                            <Link
                              to="/useful-information#best-engineering-branch"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Explore Engineering Branch Options
                            </Link>
                            .
                          </p>
                        </div>
                      </details>

                      <details className="engineering-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            What are the B.Tech admission pathways and eligibility criteria?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="engineering-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 space-y-2.5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            B.Tech admissions across these institutions commonly involve JEE Main and MP DTE counselling for RGPV-affiliated and autonomous institutes, GATE for postgraduate M.Tech tracks where listed, and university-level routes such as MU-SAT / MLAT or Class 12 merit alongside JEE Main at Medi-Caps University, or SUAS Entrance (SEET), CUET UG, and JEE Main with Personal Interaction/Statement of Purpose at Symbiosis University of Applied Sciences (SUAS). Direct or institutional/management quota pathways are also recorded for Malwa Group of Institutes, PIEMR, and SAIT, while lateral-entry admissions via 3-year Diploma or B.Sc. (including MP LEET at LNCTS) are listed at LNCTS, SUAS, Chameli Devi, PIEMR, and SAIT.
                          </p>
                          <p>
                            Where minimum Class 12 (10+2) PCM percentages are specified in repository records, Medi-Caps University, SKITM, LNCTS, Chameli Devi, PIEMR, and SAIT state 45% aggregate (40% for eligible SC/ST/OBC reserved categories of MP as listed), whereas SUAS specifies 50% marks (45%/40% for reserved categories); eligibility rules and admission schedules vary by institution and programme, so confirm each college&apos;s latest official admission notification before applying. For broader post-12th entrance context, read the{' '}
                            <Link
                              to="/useful-information#top-entrance-exams-after-12th"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Top Entrance Exams After 12th guide
                            </Link>
                            .
                          </p>
                        </div>
                      </details>

                      <details className="engineering-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            Which areas of Indore have engineering college campuses?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="engineering-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 space-y-2.5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            Featured engineering and B.Tech colleges in Indore span campus corridors across Rau, Bypass Road, Ralamandal, Limbodi, Sanwer Road, Super Corridor, Khandwa Road, and Vijay Nagar.
                          </p>
                          <p>
                            Explore campuses by corridor, including{' '}
                            <Link
                              to="/locality/rau-and-pitampur"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Colleges in Rau and Pithampur
                            </Link>{' '}
                            (IIST and Medi-Caps University),{' '}
                            <Link
                              to="/locality/bypass-road"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Colleges on Bypass Road
                            </Link>{' '}
                            (Acropolis and SKITM),{' '}
                            <Link
                              to="/locality/sanwer-ujjain-road"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Colleges on Sanwer and Ujjain Road
                            </Link>{' '}
                            (LNCTS, Malwa Group of Institutes, and SAIT),{' '}
                            <Link
                              to="/locality/khandwa-road"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Colleges on Khandwa Road
                            </Link>{' '}
                            (Chameli Devi, IIT Indore, and IET-DAVV),{' '}
                            <Link
                              to="/locality/super-corridor"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Colleges on Super Corridor
                            </Link>{' '}
                            (SUAS),{' '}
                            <Link
                              to="/locality/vijay-nagar"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Colleges in Vijay Nagar
                            </Link>{' '}
                            (PIEMR),{' '}
                            <Link
                              to="/locality/ab-road"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Colleges on AB Road
                            </Link>{' '}
                            (IPS Academy Engineering), and{' '}
                            <Link
                              to="/locality/indore-city"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Colleges in Indore City
                            </Link>{' '}
                            (SGSITS).
                          </p>
                        </div>
                      </details>

                      <details className="engineering-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            What placement and accreditation information is available?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="engineering-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 space-y-2.5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            Recorded approvals and accreditations vary across the 10 listed campuses: AICTE approval applies to engineering programmes where applicable, with university affiliation to RGPV Bhopal (and DAVV where applicable, as at SKITM and LNCTS) for affiliated institutes or UGC-recognized private university status for Medi-Caps University and Symbiosis University of Applied Sciences (SUAS), while SKITM (UGC Autonomous) and PIEMR hold autonomous status. Verified accreditations include NAAC Grade A+ at IIST Indore and Chameli Devi Group of Institutions (CGPA 3.39), NAAC Grade A at SKITM, NAAC accreditation (without a stated letter grade) at LNCTS and SUAS (also NIRF 2025 Rank 2 in the Skills University category), and NBA accreditation for specific programmes at Acropolis (CSE, ME, ECE), LNCTS (CSE, ECE, EEE, ME, AI &amp; ML), PIEMR (CSE, ECE, EE, ME), and Chameli Devi (applicable programmes); PIEMR&apos;s mandatory disclosure lists NAAC as Not Applicable, and formal NAAC or NBA grades are not verified for Medi-Caps University, Malwa Group of Institutes, or SAIT.
                          </p>
                          <p>
                            Reported highest placement packages in verified institutional or official-website disclosures include up to ₹52.00 LPA at Medi-Caps University, up to ₹42.00 LPA at Chameli Devi Group of Institutions, up to ₹32.00 LPA at LNCTS Indore, up to ₹20.00 LPA at SUAS and PIEMR Indore (2024–25 cycle at PIEMR), up to ₹15.50 LPA at Malwa Group of Institutes, ₹12.00–₹18.00 LPA at SKITM Indore, and up to ₹12.00 LPA at Acropolis and SAIT (while IIST Indore shows an unresolved discrepancy across directory records and requires direct confirmation). Across these campuses, published placement figures generally reflect institutional or multi-stream highlights without isolated B.Tech-only scope or consistent reporting years, so students should verify their exact B.Tech branch, graduating batch, average/median packages, and placement denominators directly with each college—and browse{' '}
                            <Link
                              to="/reviews/technical-college"
                              className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                            >
                              Engineering College Reviews
                            </Link>
                            .
                          </p>
                        </div>
                      </details>

                      <details className="engineering-faq-item group">
                        <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                          <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                            What should students verify before choosing an engineering college?
                          </h3>
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                            <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                            <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                          </span>
                        </summary>
                        <div className="engineering-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 space-y-2.5 text-xs sm:text-sm leading-relaxed text-gray-600">
                          <p>
                            B.Tech fee disclosures across Indore colleges are published on different bases and should not be treated as directly interchangeable: annual per-year tuition or institutional schedules (such as ₹1,86,000/year at LNCTS including ₹65,000/semester tuition and institutional fees under AFRC norms, ₹68,600–₹1,16,000/year varying by branch at PIEMR, and ₹2.75–₹2.90 Lakhs/year at SUAS), first-year branch-dependent benchmarks (₹78,000 1st-year fees at Chameli Devi and ₹62,000 annual benchmark / ₹1.42–₹2.48 Lakhs total at IIST), and multi-year total course or tuition figures (such as ₹5.77–₹12.77 Lakhs total fees at Medi-Caps University, ₹3.04 Lakhs total tuition 2026 estimate at Acropolis, ₹3 Lakhs total fees at Malwa Group of Institutes, and ₹1.80–₹3.20 Lakhs total benchmark at SKITM). Because several listings are portal benchmarks or estimates and Sri Aurobindo Institute of Technology (SAIT) requires direct fee confirmation, students should avoid dividing total-programme figures into annual rates.
                          </p>
                          <p>
                            Separate tuition-only or academic fee schedules from additional charges such as university/RGPV examination fees, caution deposits, and optional bus transport or hostel fees where applicable, and verify current-session branch-wise fees, seat intake, and eligibility rules directly with the admitting institution before applying.
                          </p>
                        </div>
                      </details>
                    </div>
                  </section>
                )}

                {selectedStream === 'mba' && (
                  <section
                    id="mba-information-guide"
                    aria-labelledby="mba-guide-heading"
                    className="max-w-4xl mx-auto w-full rounded-2xl border border-gray-200/70 bg-white p-5 sm:p-6 shadow-xs space-y-4"
                  >
                    <h2
                      id="mba-guide-heading"
                      className="text-base sm:text-lg font-extrabold text-gray-900"
                    >
                      MBA Colleges in Indore – Information Guide
                    </h2>

                    <div className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200/80 bg-white">
                      {[
                        {
                          question: 'What should students know about MBA colleges in Indore?',
                          answer: (
                            <p>
                              Explore our featured directory of 10 MBA and PGDM colleges in Indore, spanning an Institution of National Importance (Indian Institute of Management Indore), a state university teaching department (Institute of Management Studies, DAVV), deemed and private universities (SVKM&apos;s NMIMS Indore Campus, Symbiosis University of Applied Sciences, SAGE University), an autonomous PGDM business school (Jaipuria Institute of Management), and autonomous or affiliated management and multi-stream institutes (Prestige Institute of Management &amp; Research, IPS Academy Institute of Business Management, Acropolis Institute of Technology and Research, and Malwa Group of Institutes). Featured campuses are located across Rau, Super Corridor, Scheme 54, Limbodi, Bypass Road (Manglia), Takshashila Campus, Dakachya, and Rajendra Nagar, with institutional recognitions and accreditations listed on each profile (including EQUIS, AACSB, AMBA, UGC, AICTE, AIU, NAAC, and NBA where recorded).
                            </p>
                          ),
                        },
                        {
                          question: 'What are the MBA and PGDM fee structures in Indore?',
                          answer: (
                            <p>
                              MBA and PGDM fee structures in Indore vary significantly by institution type, and students should distinguish between annual tuition fees and total 2-year programme fees. Across the 10 featured profiles, IMS-DAVV lists ₹81,004/year (₹1,62,008 2-year brochure fee across five core MBA tracks) and ₹90,580/year for MBA Public Health in its 2026–27 brochure, IPS Academy IBMR lists ₹69,000/semester (₹1,38,000/year; ₹2,76,000 total regulated fee for main Indore MBA, ₹68,000/semester for MBA Financial Administration, and ₹29,000/semester for Sanwer Campus), PIMR shows two separate frameworks—₹95,000/semester (₹1,90,000/year; ₹3,80,000 total) in AFRC MP 2025–27 records and ₹1,25,000/semester (₹2,50,000/year; ₹5,00,000 total MBA fee) in its Deemed University PG Campus circular—Malwa Group of Institutes lists ₹52,600/year (₹1,05,200 total 2-year tuition, excluding optional ₹9,500/year transport and exam fees), Acropolis lists ₹39,750/semester (₹79,500/year; ₹1.59 Lakhs total 2-year tuition for 2025–26 and 2026–27), and SAGE University lists ₹90,000 to ₹2,50,000/year for Session 2027–28 across six specialization tiers (subject to university revision). Among national, private, and standalone B-school profiles, Symbiosis University of Applied Sciences lists ₹6.55 Lakhs per year (pending direct source verification), Jaipuria Institute of Management lists ₹6,80,000 in Year 1 and ₹6,70,000 in Year 2 (₹13,50,000 total 2-year PGDM fee for Batch 2027–29), NMIMS Indore lists ₹10,00,000/year as its NMAT-2026 reference MBA fee (with final 2027–28 fees specified in the admission offer letter), and IIM Indore lists ₹12.00 Lakhs 1st-year PGP/MBA fees (₹24.12 Lakhs total course fee, while PGP-HRM is ₹10,35,000/year). Review the annual vs total programme fee notes on each listing and open the institute profile for the full course-level breakdown, inclusions, and current-session fee schedule.
                            </p>
                          ),
                        },
                        {
                          question: 'Which entrance exams are accepted for MBA admission?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                Accepted MBA entrance exams vary by institution and programme. IIM Indore admits candidates to its 2-year PGP/MBA and PGP-HRM programmes via CAT percentile followed by Written Ability Test (WAT) and Personal Interview (PI), while its 1-year EPGP accepts GMAT, GRE, or CAT with PI. NMIMS Indore conducts MBA admissions through NMAT by GMAC plus Competency Assessment and Personal Interview. IMS-DAVV admits 2-year MBA candidates via CUET-PG and DAVV centralized counseling. AICTE-approved and DAVV-affiliated institutes such as Acropolis and IPS-IBMR use CMAT and MP DTE centralized counseling (with IPS-IBMR also referencing graduation-mark College Level Counselling where applicable). Jaipuria Institute of Management accepts CAT, XAT, CMAT, MAT, or GMAT scores followed by Case Analysis / Group Discussion and Personal Interview; Symbiosis University of Applied Sciences lists Skill-CAT, SNAP, CAT, MAT, CMAT, XAT, and MAH-CET; and SAGE University lists SAGE Entrance Exam (SEE), applicable national tests, or qualifying merit.
                              </p>
                              <p>
                                Separately, students looking for 5-year Integrated MBA or IPM pathways right after Class 12 can explore IIM Indore&apos;s Integrated Programme in Management (IPM) via IPMAT, IMS-DAVV&apos;s Integrated MBA via CUET-UG, or NMIMS Indore&apos;s 5-year MBA Tech and MBA Pharma Tech programmes (via NMIMS-CET).
                              </p>
                            </div>
                          ),
                        },
                        {
                          question: 'Which MBA specializations are available in Indore?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                Across the 10 featured profiles, listed MBA and PGDM specializations cover General Management, Marketing Management, Finance and Financial Administration, Human Resource Management (including PGP-HRM), Business Analytics and Data Analytics, Operations / Production &amp; Operations, Logistics and Supply Chain Management, Banking Financial Services and Insurance (BFSI), Strategy and Business Intelligence, Information Technology / Systems, International Business, Digital Marketing, Retail Management, E-Commerce, Advertising &amp; Public Relations, Hospital Administration, Public Health, Disaster Management, Agri Business Management, and Event Management. Specializations differ by institute, and no single campus offers every listed track.
                              </p>
                              <p>
                                Read more about{' '}
                                <Link
                                  to="/useful-information#trending-bba-mba-branches"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  Trending BBA &amp; MBA Branches
                                </Link>
                                .
                              </p>
                            </div>
                          ),
                        },
                        {
                          question: 'How should students compare MBA placements and ROI?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                When evaluating MBA placements and return on investment (ROI), compare each institute&apos;s reported average and highest placement packages alongside total 2-year programme fees, curriculum structure, and recruiter mix rather than looking at a single headline figure. Among featured profiles, national and standalone management schools such as IIM Indore and Jaipuria Institute of Management report higher average packages alongside higher total tuition, whereas state university and regulated regional institutes such as IMS-DAVV, PIMR, and IPS-IBMR pair lower tuition fees with regional corporate placements. Note that multi-stream university profiles may report institute-wide placement highlights across multiple degrees rather than MBA-only outcomes, so applicants should verify MBA-specific placement reports, median vs average figures, and the reporting year directly with each college.
                              </p>
                              <p>
                                You can also browse{' '}
                                <Link
                                  to="/reviews/pg-college"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  PG College Reviews
                                </Link>
                                .
                              </p>
                            </div>
                          ),
                        },
                        {
                          question: 'What is the difference between MBA and PGDM?',
                          answer: (
                            <p>
                              An MBA (Master of Business Administration) is a postgraduate degree conferred by universities, Institutes of National Importance under the IIM Act (such as IIM Indore&apos;s PGP/MBA), state university teaching departments (such as IMS-DAVV), deemed or private universities (such as NMIMS Indore, Symbiosis University of Applied Sciences, and SAGE University), and university-affiliated or autonomous colleges (such as PIMR, Acropolis, Malwa Group of Institutes, and IPS-IBMR). A PGDM (Post Graduate Diploma in Management) is a postgraduate management diploma offered by AICTE-approved autonomous business schools—on this list, Jaipuria Institute of Management offers a 2-year PGDM that is AICTE-approved, NBA-accredited, and recognized by the Association of Indian Universities (AIU) as equivalent to an MBA. When comparing MBA and PGDM options, applicants should verify AICTE/UGC approvals, AIU equivalence (for PGDM), accreditation status, curriculum updates, and total fee structure.
                            </p>
                          ),
                        },
                      ].map(item => (
                        <details key={item.question} className="mba-faq-item group">
                          <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                            <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                              {item.question}
                            </h3>
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                              <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                              <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                            </span>
                          </summary>
                          <div className="mba-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 text-xs sm:text-sm leading-relaxed text-gray-600">
                            {item.answer}
                          </div>
                        </details>
                      ))}
                    </div>
                  </section>
                )}

                {selectedStream === 'mca' && (
                  <section
                    id="mca-information-guide"
                    aria-labelledby="mca-guide-heading"
                    className="max-w-4xl mx-auto w-full rounded-2xl border border-gray-200/70 bg-white p-5 sm:p-6 shadow-xs space-y-4"
                  >
                    <h2
                      id="mca-guide-heading"
                      className="text-base sm:text-lg font-extrabold text-gray-900"
                    >
                      MCA Colleges in Indore – Information Guide
                    </h2>

                    <div className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200/80 bg-white">
                      {[
                        {
                          question: 'How should students choose an MCA college in Indore?',
                          answer: (
                            <p>
                              Compare MCA colleges in Indore across programme format (2-year postgraduate MCA vs 5-year Integrated MCA), practical software curriculum and specializations, the exact admission route, tuition versus mandatory academic/examination fees and optional hostel or transport expenses, lab and computing infrastructure, institutional approvals or accreditations (such as AICTE, UGC, NAAC, NBA, RGPV, or DAVV affiliation where applicable), and transparent MCA-specific internship and placement disclosures. Featured campuses span Vallabh Nagar, Bypass Road (Manglia), Rau, Takshashila Campus, Gumasta Nagar, Khandwa Road, Sanwer Road, and Bombay Hospital Road.
                            </p>
                          ),
                        },
                        {
                          question: 'What are the MCA eligibility criteria in Indore?',
                          answer: (
                            <p>
                              Eligibility rules depend on the programme duration and admitting institution and are not identical across all colleges. For 2-year MCA tracks, institutes generally require a bachelor&apos;s degree in Computer Applications or a related field, or graduation with Mathematics at 10+2 or graduation level (for instance, Chameli Devi lists BCA, B.Sc. CS/IT, B.E./B.Tech. CSE/IT, or graduation with Mathematics at 10+2 or UG; Medi-Caps University lists graduation preferably with Mathematics at 10+2 or graduation level; and Oriental University specifies a mandatory Semester 1 bridge course for non-CS and non-Math B.Sc./B.Com./B.A. entrants). Separately, 5-year Integrated MCA after Class 12 follows 10+2 requirements—IIPS-DAVV specifies 10+2 PCM with at least 50% marks and CUET-UG Group C subjects. Always confirm minimum percentage and subject requirements with the college before applying.
                            </p>
                          ),
                        },
                        {
                          question: 'What is the MCA admission process in Indore?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                Admission routes differ between state-university departments, MP DTE counselling colleges, and private universities. For 2-year MCA at Devi Ahilya Vishwavidyalaya (DAVV SCSIT), admission is conducted strictly through MP DTE centralized online off-campus counselling (not CUET-PG or DAVV-CET). At IIPS-DAVV, the 5-year Integrated MCA admits students after Class 12 via CUET-UG (Group C: English, Physics, Chemistry, and Mathematics) followed by DAVV centralized counselling.
                              </p>
                              <p>
                                Among government-aided and RGPV-affiliated institutions, SGSITS lists MCA admissions via NIMCET / MP DTE, while Acropolis, SVIMS (where CMAT does not apply to MCA), Chameli Devi (100% MP DTE counselling with no management quota), and Gujarati Professional admit 2-year MCA candidates through MP DTE centralized counselling based on qualifying graduation merit or applicable NIMCET norms. Private universities follow their own admission processes alongside qualifying merit—SAGE University uses the SAGE Entrance Exam (SEE) or applicable exams/merit, Oriental University admits through qualifying exam merit or applicable tests, and Medi-Caps University admits based on graduation eligibility and university norms.
                              </p>
                            </div>
                          ),
                        },
                        {
                          question: 'MCA course duration: what is the difference between 2-year MCA and 5-year Integrated MCA?',
                          answer: (
                            <p>
                              Nine of the ten featured institutions—SGSITS, Acropolis, Medi-Caps University, DAVV (SCSIT), SVIMS, SAGE University, Chameli Devi, Oriental University, and Gujarati Professional—offer a 2-year postgraduate Master of Computer Applications (MCA) programme after graduation. In contrast, 5-year Integrated MCA programmes begin after Class 12: IIPS-DAVV offers only a 5-year Integrated (B.C.A. + M.C.A.) dual degree with an exit option and does not offer a 2-year standalone MCA. Only Acropolis (5-year BCA + MCA Integrated alongside 2-year MCA) and SVIMS (separate 5-year Integrated MCA alongside 2-year MCA) list both formats in this directory.
                            </p>
                          ),
                        },
                        {
                          question: 'What are the MCA fees in Indore and what additional charges apply?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                Students should never treat tuition alone as an all-inclusive cost, and should separate mandatory academic/development, examination, and university fees from refundable caution deposits and optional hostel or transport expenses. Under mandatory academic and university fee structures, SGSITS lists ₹75,000/year tuition (₹37,500/sem; ₹1,50,000 2-year tuition) and ₹1,23,550 Year 1 / ₹1,21,950 Year 2 mandatory academic totals (₹2,45,500 2-year total, caution and hostel pending verification); DAVV SCSIT lists ₹73,700/year academic and development fees (₹36,850/sem; ₹91,150 Boys / ₹90,710 Girls Year 1 all-in and ₹1,77,800 Boys / ₹1,76,920 Girls 2-year all-in for Batch 2026–28, hostel extra); and IIPS-DAVV lists ₹86,500/year for its 5-year Integrated MCA in 2026–27 (₹98,450 Boys / ₹98,010 Girls Year 1 all-in, hostel extra).
                              </p>
                              <p>
                                Among AFRC-regulated and private university tuition schedules, Acropolis lists ₹59,000/year tuition for 2-year MCA (₹1,18,000 total) and ₹73,000/year for 5-year Integrated MCA (₹3,65,000 total, excluding RGPV/exam, caution, bus, and hostel charges); SVIMS lists ₹55,000/year tuition for 2-year MCA (₹1,10,000 total + ₹1,500 refundable caution, with 5-year Integrated MCA fee verification pending); Chameli Devi and Gujarati Professional list ₹40,000/year statutory tuition (₹80,000 2-year total, non-tuition RGPV/exam and caution charges pending verification); SAGE University lists ₹70,000/year (Core MCA) and ₹90,000/year (MCA AI &amp; ML powered by Samatrix) for Session 2027–28 excluding mandatory registration, enrollment, exam, uniform, and optional bus/hostel charges; Oriental University lists ₹60,000/year tentative 2026–27 tuition (₹1,20,000 2-year tentative sum excluding ₹2,500 registration and other charges); and Medi-Caps University retains a historical 2024–25 MPPURC baseline of ₹1,10,000/year* with 2026–27 fees pending direct verification.
                              </p>
                            </div>
                          ),
                        },
                        {
                          question: 'Which MCA specializations are offered by colleges in Indore?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                Most listed campuses offer Core / General Master of Computer Applications tracks focused on software development, algorithms, databases, and enterprise computing. Where specialized MCA tracks are recorded in our course data, Medi-Caps University lists General, Artificial Intelligence, and Data Science; SAGE University lists Core MCA and Artificial Intelligence &amp; Machine Learning (powered by Samatrix); and Oriental University lists Core, Artificial Intelligence &amp; Machine Learning, and Full Stack Development (Partnered CD). Track availability depends on each institution.
                              </p>
                              <p>
                                Explore related tech curriculum and career guides in{' '}
                                <Link
                                  to="/useful-information#mca-career-specializations-admissions"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  MCA Admissions, Specializations &amp; Career Paths
                                </Link>
                                .
                              </p>
                            </div>
                          ),
                        },
                        {
                          question: 'What are the MCA placement prospects and career opportunities?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                Graduates from MCA and Integrated MCA programmes typically prepare for technical roles such as Software Developer, Full Stack Developer, Backend Developer, Database Administrator, Systems Analyst, and—where specialized—Data Science or AI/ML-oriented engineering roles. Because featured profiles on this directory currently display institute-wide or multi-stream placement highlights (spanning B.Tech, MBA, and other programmes) rather than verified MCA-only placement rates or salary averages, applicants should confirm MCA-batch recruiter mixes, median vs average packages, and the exact reporting year directly with each college.
                              </p>
                              <p>
                                You can also explore student and institutional perspectives in{' '}
                                <Link
                                  to="/reviews/pg-college"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  PG College Reviews
                                </Link>
                                .
                              </p>
                            </div>
                          ),
                        },
                        {
                          question: 'How does MCA compare with BCA and other postgraduate options like MBA?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                BCA is an undergraduate degree typically pursued after Class 12, and MCA serves as its natural postgraduate progression for deeper software engineering, architecture, database systems, and applied computing study. Applicants comparing technical computing vs business management after graduation can also weigh MCA against a postgraduate MBA (or explore 5-year Integrated MCA right after school if they want a continuous computing track).
                              </p>
                              <p>
                                Starting after Class 12 or comparing management tracks? Browse{' '}
                                <Link
                                  to="/explore/bca"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  BCA Colleges in Indore
                                </Link>{' '}
                                or compare{' '}
                                <Link
                                  to="/explore/mba"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  MBA Colleges in Indore
                                </Link>
                                .
                              </p>
                            </div>
                          ),
                        },
                      ].map(item => (
                        <details key={item.question} className="mca-faq-item group">
                          <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                            <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                              {item.question}
                            </h3>
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                              <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                              <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                            </span>
                          </summary>
                          <div className="mca-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 text-xs sm:text-sm leading-relaxed text-gray-600">
                            {item.answer}
                          </div>
                        </details>
                      ))}
                    </div>
                  </section>
                )}

                {selectedStream === 'bca' && (
                  <section
                    id="bca-information-guide"
                    aria-labelledby="bca-guide-heading"
                    className="max-w-4xl mx-auto w-full rounded-2xl border border-gray-200/70 bg-white p-5 sm:p-6 shadow-xs space-y-4"
                  >
                    <h2
                      id="bca-guide-heading"
                      className="text-base sm:text-lg font-extrabold text-gray-900"
                    >
                      BCA Colleges in Indore – Information Guide
                    </h2>

                    <p className="text-xs sm:text-sm leading-relaxed text-gray-600">
                      Explore top BCA colleges in Indore across government autonomous colleges, Devi Ahilya Vishwavidyalaya (DAVV)-affiliated institutes, and UGC-recognized private universities. When comparing BCA colleges in Indore, review each institution&apos;s standalone BCA availability (versus 5-year integrated computing tracks), course duration, admission route, course-specific fees, available specializations, and campus computing infrastructure.
                    </p>

                    <div className="divide-y divide-gray-200 overflow-hidden rounded-xl border border-gray-200/80 bg-white">
                      {[
                        {
                          question: 'What is the BCA course overview and how should students compare colleges in Indore?',
                          answer: (
                            <p>
                              Bachelor of Computer Applications (BCA) is an undergraduate computing degree focused on programming fundamentals, database management, web technologies, and software development. Featured campuses in this BCA colleges in Indore directory span Bhawarkua, Bypass Road (Manglia), Rau, World Cup Square, Bombay Hospital Road, HIG Main Road, and Sanwer Road. Compare each profile&apos;s awarding university or autonomous status, lab and library infrastructure, course-level fee disclosures, and whether the institution offers a standalone BCA programme—for example, Acropolis lists a 5-year BCA + MCA Integrated track rather than a 3-year standalone BCA, while SAGE University and GACC Indore do not list a standalone BCA course in their directory records.
                            </p>
                          ),
                        },
                        {
                          question: 'What is the BCA course duration and eligibility in Indore?',
                          answer: (
                            <p>
                              Listed standalone BCA durations in Indore are 3 years (at Medi-Caps University, Softvision College, Pioneer Institute, Christian Eminent College, and SVVV) and 3–4 years (at Government Holkar Science College and Dr. A.P.J. Abdul Kalam University). Eligibility typically requires passing Class 12 (10+2) from a recognized board and meeting the admitting college or university&apos;s qualifying percentage and subject rules. Always confirm current-session stream/Mathematics requirements and NEP 4-year honours exit options directly with each institution.
                            </p>
                          ),
                        },
                        {
                          question: 'What are the BCA admission processes in Indore?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                Admission routes depend on whether the campus is a government college, DAVV-affiliated institute, or private university. Government Holkar Science College admits candidates through centralized MP Higher Education online e-Pravesh merit and counselling, while DAVV-affiliated colleges such as Softvision College, Pioneer Institute of Professional Studies, and Christian Eminent College follow qualifying 10+2 merit and DAVV/college admission norms. Private universities such as Medi-Caps University, Dr. A.P.J. Abdul Kalam University, and SVVV admit students through their respective university entrance tests or qualifying merit criteria.
                              </p>
                              <p>
                                For broader post-12th entrance context, read the{' '}
                                <Link
                                  to="/useful-information#top-entrance-exams-after-12th"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  Top Entrance Exams After 12th guide
                                </Link>
                                .
                              </p>
                            </div>
                          ),
                        },
                        {
                          question: 'Which BCA specializations and career opportunities are available?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                Alongside general Computer Applications tracks, listed BCA profiles in Indore record specializations including Artificial Intelligence and Cyber Security (Medi-Caps University), Artificial Intelligence &amp; Machine Learning (IBM) and Big Data Analytics (IBM) (SVVV), Cloud Computing, Web Technologies, and Software Development (Pioneer Institute and Christian Eminent College), and Software &amp; Web Development (Softvision College). Graduates commonly pursue entry-level software development, web engineering, database support, or cloud/IT operations roles, or continue to postgraduate computer applications.
                              </p>
                              <p>
                                Explore complementary skill tracks in{' '}
                                <Link
                                  to="/useful-information#best-certifications-courses"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  Best Certifications Courses
                                </Link>{' '}
                                or review campus perspectives in{' '}
                                <Link
                                  to="/reviews/professional-college"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  Professional College Reviews
                                </Link>
                                .
                              </p>
                            </div>
                          ),
                        },
                        {
                          question: 'How should students compare BCA fees in Indore?',
                          answer: (
                            <p>
                              Always compare BCA-specific course fees rather than general institute averages, and distinguish annual or 1st-year benchmarks from total 3-year programme fees. In this directory, Government Holkar Science College lists a ₹18,000 1st-year benchmark, Dr. A.P.J. Abdul Kalam University lists ₹15,000 annual tuition, Christian Eminent College lists a ₹42,000 1st-year benchmark (varies by session), Pioneer Institute lists ₹1,14,000–₹1,16,000 total benchmark (₹55,000 1st-year listing; varies), SVVV lists ₹1.88–₹2.03 Lakhs total fees, and Medi-Caps University lists ₹3.17–₹6.10 Lakhs total fees depending on specialization. Profiles without standalone BCA fee data or marked as varying display &quot;BCA fee verification pending&quot; so institute-wide fees from other degrees are never substituted.
                            </p>
                          ),
                        },
                        {
                          question: 'How do BCA placements compare and what comes after BCA?',
                          answer: (
                            <div className="space-y-2.5">
                              <p>
                                Because multi-stream colleges and private universities often publish institute-wide placement highlights spanning B.Tech, MBA, or MCA batches rather than BCA-only outcomes, applicants should ask each college directly for BCA-specific recruiter lists, internship support, and reporting years instead of assuming institute-wide packages represent BCA results. Many BCA graduates also pursue an MCA to build deeper software engineering and specialization depth.
                              </p>
                              <p>
                                Planning your next step? Compare 2-year and 5-year computing tracks in{' '}
                                <Link
                                  to="/explore/mca"
                                  className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                                >
                                  Best MCA Colleges in Indore
                                </Link>
                                , or browse{' '}
                                <Link to="/" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">Indore Colleges home</Link>,{' '}
                                <Link to="/explore" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">Explore Streams</Link>,{' '}
                                <Link to="/explore/engineering" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">Engineering colleges</Link>,{' '}
                                <Link to="/explore/bba" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">BBA colleges</Link>,{' '}
                                <Link to="/explore/mba" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">MBA colleges</Link>, and{' '}
                                <Link to="/useful-information#mca-career-specializations-admissions" className="font-medium text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700">MCA career &amp; admission paths</Link>.
                              </p>
                            </div>
                          ),
                        },
                      ].map(item => (
                        <details key={item.question} className="bca-faq-item group">
                          <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 sm:px-5 sm:py-4 text-left transition-colors hover:bg-orange-50/40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                            <h3 className="text-xs sm:text-sm font-bold text-gray-900 group-open:text-orange-600 transition-colors">
                              {item.question}
                            </h3>
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                              <Plus className="h-4 w-4 group-open:hidden" aria-hidden="true" />
                              <Minus className="hidden h-4 w-4 group-open:block" aria-hidden="true" />
                            </span>
                          </summary>
                          <div className="bca-faq-answer border-t border-gray-100 px-4 pb-4 pt-3 sm:px-5 text-xs sm:text-sm leading-relaxed text-gray-600">
                            {item.answer}
                          </div>
                        </details>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        )}

        {instituteTypeFilter !== 'college' && (
          <>
            <div className="space-y-4 max-w-2xl mx-auto w-full">
              <div className="relative rounded-2xl overflow-hidden border border-gray-200 focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-600 transition bg-white shadow-xs">
                <Search className="absolute top-4 left-4.5 h-5 w-5 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e: any) => setSearchQuery(e.target.value)}
                  placeholder="Search institute name, location, courses..."
                  className="w-full pl-12 pr-12 py-4 bg-white text-sm text-gray-800 focus:outline-none placeholder-gray-400"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4.5 top-4 text-xs font-bold text-gray-400 hover:text-gray-600 transition"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <AnimatePresence>
              {showMap && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <InteractiveMap
                    institutes={institutes}
                    selectedLocation={selectedLocation}
                    setSelectedLocation={setSelectedLocation}
                    onViewDetail={(item: any) => navigate(`/college/${item.id}`)}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 text-gray-400">
                <div className="relative h-10 w-10 mb-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-20 animate-ping"></span>
                  <span className="relative inline-flex rounded-full h-10 w-10 bg-red-600 text-white items-center justify-center font-bold text-xs">
                    EP
                  </span>
                </div>
                <p className="text-xs">Loading verified Indore profiles...</p>
              </div>
            ) : filteredInstitutes.length === 0 ? (
              <div className="text-center py-24 bg-white border border-dashed border-gray-200 rounded-2xl">
                <Search className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-gray-700">No colleges or institutes match your criteria</h3>
                <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                  Try clearing search keywords or typing a different query.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                  }}
                  className="mt-4 bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 font-bold text-xs px-4 py-2 rounded-xl transition"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredInstitutes.map((inst: any) => (
                  <InstituteCard
                    key={inst.id}
                    institute={inst}
                    onSelect={handleOpenCounseling}
                    onRequestCallback={handleOpenCallback}
                    onScheduleCounseling={handleOpenCounseling}
                    onViewDetail={(item) => navigate(`/college/${item.id}`)}
                    isShortlisted={shortlistedIds.includes(inst.id)}
                    onToggleShortlist={() => handleToggleShortlist(inst.id)}
                    isInCart={cartIds.includes(inst.id)}
                    onToggleCart={() => handleToggleCart(inst.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>
      {!selectedStream && instituteTypeFilter === 'college' && <IntroVideoSection />}
    </motion.div>
  );
}

export default function App({ initialInstitutes = [] }: { initialInstitutes?: Institute[] } = {}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [institutes, setInstitutes] = useState<Institute[]>(initialInstitutes);
  const [loading, setLoading] = useState(initialInstitutes.length === 0);
  const [institutesLoaded, setInstitutesLoaded] = useState(false);

  // Derive activeTab from current route path
  const getActiveTabFromPath = (path: string): 'home' | 'explore' | 'register' | 'dashboard' | 'blogs' | 'about' | 'careers' | 'contact' | 'college-portal' | 'admin-panel' => {
    const normalizedPath = normalizeRoutePathname(path);
    if (normalizedPath.startsWith('/explore') || normalizedPath.startsWith('/college/')) return 'explore';
    if (normalizedPath === '/register') return 'register';
    if (normalizedPath === '/dashboard') return 'dashboard';
    if (normalizedPath.startsWith('/blogs') || normalizedPath.startsWith('/reviews')) return 'blogs';
    if (normalizedPath === '/about') return 'about';
    if (normalizedPath === '/careers') return 'careers';
    if (normalizedPath === '/contact') return 'contact';
    if (normalizedPath === '/college-portal') return 'college-portal';
    if (normalizedPath === '/admin-panel') return 'admin-panel';
    return 'home';
  };

  const activeTab = getActiveTabFromPath(location.pathname);

  const handleTabChange = (tab: 'home' | 'explore' | 'register' | 'dashboard' | 'blogs' | 'about' | 'careers' | 'contact' | 'college-portal' | 'admin-panel') => {
    const routeMap: Record<string, string> = {
      'home': '/',
      'explore': '/explore',
      'register': '/register',
      'dashboard': '/dashboard',
      'blogs': '/reviews',
      'about': '/about',
      'careers': '/careers',
      'contact': '/contact',
      'college-portal': '/college-portal',
      'admin-panel': '/admin-panel'
    };
    navigate(routeMap[tab] || '/');
  };

  // User Session & Authentication States
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [pendingAction, setPendingAction] = useState<{
    type: 'shortlist' | 'cart' | 'counseling' | 'general_counseling' | 'callback' | 'view_basket';
    data?: any;
  } | null>(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [instituteTypeFilter, setInstituteTypeFilter] = useState<'all' | 'school' | 'college'>('college');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBoard, setSelectedBoard] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [maxFee, setMaxFee] = useState(1500000); // 15 Lakh Max

  // Counseling Sidebar state
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);
  const [isCounselingOpen, setIsCounselingOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);

  // Callback Modal state
  const [callbackInstitute, setCallbackInstitute] = useState<Institute | null>(null);
  const [isCallbackOpen, setIsCallbackOpen] = useState(false);

  // Virtual Advisor State
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);
  const advisorShownRef = React.useRef(false);

  useEffect(() => {
    if (isAdvisorOpen) {
      advisorShownRef.current = true;
    }
  }, [isAdvisorOpen]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!advisorShownRef.current) {
        advisorShownRef.current = true;
        setIsAdvisorOpen(true);
      }
    }, 15000);

    return () => window.clearTimeout(timer);
  }, []);
  const [callbackName, setCallbackName] = useState('');
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackSubmitting, setCallbackSubmitting] = useState(false);
  const [callbackSuccess, setCallbackSuccess] = useState(false);

  // Favorites / Shortlist State
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);

  // Admissions Basket / Cart State
  const [cartIds, setCartIds] = useState<string[]>([]);

  const [hasLoadedLocalState, setHasLoadedLocalState] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      const savedShortlist = localStorage.getItem('edupath_shortlisted_ids');
      const savedCart = localStorage.getItem('edupath_cart_ids');
      if (savedShortlist) setShortlistedIds(JSON.parse(savedShortlist));
      if (savedCart) setCartIds(JSON.parse(savedCart));
    } catch (e) {
      console.warn('Could not restore saved colleges from this browser.');
    }

    const savedProfile = localStorage.getItem('indore_user_profile');

    if (!savedProfile) {
      setHasLoadedLocalState(true);
      return () => {
        active = false;
      };
    }

    fetch('/api/auth/session')
      .then(async response => {
        if (response.ok) {
          const data = await response.json();
          if (!active || !data.user) return;
          setCurrentUser(data.user);
          localStorage.setItem('indore_user_profile', JSON.stringify(data.user));
          setShortlistedIds(previous => Array.from(new Set([
            ...previous,
            ...(Array.isArray(data.user.shortlistedIds) ? data.user.shortlistedIds : []),
          ])));
          setCartIds(previous => Array.from(new Set([
            ...previous,
            ...(Array.isArray(data.user.cartIds) ? data.user.cartIds : []),
          ])));
        } else if (response.status === 401) {
          localStorage.removeItem('indore_user_profile');
        }
      })
      .catch(() => {
        if (active) console.warn('Could not verify the saved user session.');
      })
      .finally(() => {
        if (active) setHasLoadedLocalState(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedLocalState) return;
    localStorage.setItem('edupath_shortlisted_ids', JSON.stringify(shortlistedIds));
  }, [hasLoadedLocalState, shortlistedIds]);

  useEffect(() => {
    if (!hasLoadedLocalState) return;
    localStorage.setItem('edupath_cart_ids', JSON.stringify(cartIds));
  }, [hasLoadedLocalState, cartIds]);

  const requireAuth = (
    action: {
      type: 'shortlist' | 'cart' | 'counseling' | 'general_counseling' | 'callback' | 'view_basket';
      data?: any;
    },
    message: string
  ): boolean => {
    if (currentUser) {
      return true;
    }
    setPendingAction(action);
    setAuthMessage(message);
    setIsAuthOpen(true);
    return false;
  };

  const syncHistoryToBackend = async (shortIds: string[], basketIds: string[]) => {
    try {
      const response = await fetch('/api/users/sync-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shortlistedIds: shortIds, cartIds: basketIds }),
      });
      if (!response.ok) {
        console.warn('Saved college changes could not be synchronized with the account.');
      }
    } catch {
      console.warn('Saved college changes could not be synchronized with the account.');
    }
  };

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('indore_user_profile', JSON.stringify(user));

    const mergedShortlisted = Array.from(new Set([...shortlistedIds, ...(user.shortlistedIds || [])]));
    const mergedCart = Array.from(new Set([...cartIds, ...(user.cartIds || [])]));

    setShortlistedIds(mergedShortlisted);
    setCartIds(mergedCart);
    void syncHistoryToBackend(mergedShortlisted, mergedCart);

    if (pendingAction) {
      const { type, data } = pendingAction;
      setTimeout(() => {
        if (type === 'shortlist') {
          setShortlistedIds(prev => {
            const next = prev.includes(data) ? prev : [...prev, data];
            void syncHistoryToBackend(next, mergedCart);
            return next;
          });
        } else if (type === 'cart') {
          setCartIds(prev => {
            const next = prev.includes(data) ? prev : [...prev, data];
            void syncHistoryToBackend(mergedShortlisted, next);
            return next;
          });
        } else if (type === 'counseling') {
          setSelectedInstitute(data);
          setIsCounselingOpen(true);
        } else if (type === 'general_counseling') {
          setSelectedInstitute(null);
          setIsCounselingOpen(true);
        } else if (type === 'callback') {
          setCallbackInstitute(data);
          setIsCallbackOpen(true);
        }
      }, 300);
    }

    setPendingAction(null);
    setAuthMessage('');
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) console.warn('The server could not end the user session.');
    } catch {
      console.warn('The server could not end the user session.');
    }
    setCurrentUser(null);
    localStorage.removeItem('indore_user_profile');
    setShortlistedIds([]);
    setCartIds([]);
    setIsProfileOpen(false);
  };

  const handleDeleteProfile = async () => {
    if (!currentUser) return;
    const response = await fetch(`/api/users/profile/${encodeURIComponent(currentUser.email)}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Unable to delete the account profile.');
    }
    setCurrentUser(null);
    localStorage.removeItem('indore_user_profile');
    setShortlistedIds([]);
    setCartIds([]);
    setIsProfileOpen(false);
    console.log('User profile deleted successfully.');
  };

  const handleToggleShortlist = (id: string) => {
    if (!requireAuth({ type: 'shortlist', data: id }, 'Please log in to add colleges to your likes/shortlist.')) return;
    setShortlistedIds(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      if (currentUser) void syncHistoryToBackend(next, cartIds);
      return next;
    });
  };

  const handleToggleCart = (id: string) => {
    if (!requireAuth({ type: 'cart', data: id }, 'Please log in to add colleges to your admission basket.')) return;
    setCartIds(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      if (currentUser) void syncHistoryToBackend(shortlistedIds, next);
      return next;
    });
  };

  useEffect(() => {
    fetchInstitutes();
  }, []);

  const handleApplyAdvisorFilters = (filters: {
    type: 'all' | 'school' | 'college';
    category: string;
    board: string;
    location: string;
    maxFee: number;
  }) => {
    setInstituteTypeFilter(filters.type);
    setSelectedCategory(filters.category);
    setSelectedBoard(filters.board);
    setSelectedLocation(filters.location);
    setMaxFee(filters.maxFee);
    
    navigate('/explore');
  };

  const fetchInstitutes = async () => {
    setLoading(initialInstitutes.length === 0);
    try {
      const res = await fetch('/api/institutes');
      if (!res.ok) throw new Error(`Institute API returned ${res.status}`);
      const data: unknown = await res.json();
      if (!Array.isArray(data)) throw new Error('Institute API returned invalid data');
      setInstitutes(preserveRepositoryInstituteImages(data));
    } catch (err) {
      console.error('Error fetching Indore institutes:', err);
    } finally {
      setInstitutesLoaded(true);
      setLoading(false);
    }
  };

  const handleOpenCounseling = (inst: Institute) => {
    if (!requireAuth({ type: 'counseling', data: inst }, `Please log in to schedule expert counseling for ${inst.name}.`)) return;
    setSelectedInstitute(inst);
    setIsCounselingOpen(true);
  };

  const handleOpenGeneralCounseling = () => {
    if (!requireAuth({ type: 'general_counseling' }, 'Please log in to schedule expert career counseling.')) return;
    setSelectedInstitute(null);
    setIsCounselingOpen(true);
  };

  const handleOpenCallback = (inst: Institute) => {
    if (!requireAuth({ type: 'callback', data: inst }, `Please log in to request a callback from ${inst.name}.`)) return;
    setCallbackInstitute(inst);
    setIsCallbackOpen(true);
  };

  const handleCallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackName || !callbackPhone) return;

    setCallbackSubmitting(true);
    try {
      const res = await fetch('/api/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: callbackName,
          phone: callbackPhone,
          instituteId: callbackInstitute?.id,
          email: currentUser?.email || ''
        })
      });

      if (res.ok) {
        setCallbackSuccess(true);
        setCallbackName('');
        setCallbackPhone('');
        setTimeout(() => {
          setCallbackSuccess(false);
          setIsCallbackOpen(false);
          setCallbackInstitute(null);
        }, 2500);
      }
    } catch (err) {
      console.error('Error booking callback:', err);
    } finally {
      setCallbackSubmitting(false);
    }
  };

  // Filter Logic
  const filteredInstitutes = institutes.filter((inst) => {
    if (instituteTypeFilter !== 'all' && inst.type !== instituteTypeFilter) return false;

    if (searchQuery) {
      const query = searchQuery.trim().toLowerCase();
      const isGenericSearch = ['college', 'colleges', 'collage', 'collages', 'school', 'schools', 'institute', 'institutes', 'university', 'universities'].some(term => term === query || query.includes(term));
      
      if (!isGenericSearch) {
        const matchName = inst.name.toLowerCase().includes(query);
        const matchLoc = inst.location.toLowerCase().includes(query);
        const matchCat = inst.category.toLowerCase().includes(query);
        if (!matchName && !matchLoc && !matchCat) return false;
      }
    }

    if (selectedCategory !== 'All') {
      const categoryMatchers: Record<string, (inst: Institute) => boolean> = {
        BBA: (inst) => inst.category === 'BBA' || inst.category === 'Management' || Boolean(inst.coursesList?.some(c => c.name.toLowerCase().includes('bba'))),
        BCA: (inst) => inst.category === 'BCA' || Boolean(inst.coursesList?.some(c => c.name.toLowerCase().includes('bca') || c.name.toLowerCase().includes('computer application'))),
        MBA: (inst) => inst.category === 'MBA' || inst.category === 'Management' || Boolean(inst.coursesList?.some(c => c.name.toLowerCase().includes('mba') || c.name.toLowerCase().includes('pgdm'))),
        MCA: (inst) => inst.category === 'MCA' || Boolean(inst.coursesList?.some(c => /\bmca\b/i.test(c.name))),
        Paramedical: (inst) => inst.category === 'Paramedical' || inst.category === 'Medical' || Boolean(inst.coursesList?.some(c => /paramedical|mbbs|bds|bams|nursing|physiotherapy|bpt|bmlt/i.test(c.name))),
        Pharmacy: (inst) => inst.category === 'Pharmacy' || Boolean(inst.coursesList?.some(c => /pharm/i.test(c.name))),
        'B.Com.': (inst) => inst.category === 'B.Com.' || Boolean(inst.coursesList?.some(c => /b\.?com/i.test(c.name))),
        'M.Com.': (inst) => inst.category === 'M.Com.' || Boolean(inst.coursesList?.some(c => /m\.?com/i.test(c.name))),
        'B.Sc.': (inst) => inst.category === 'B.Sc.' || Boolean(inst.coursesList?.some(c => /b\.?sc\b/i.test(c.name))),
        Design: (inst) => inst.category === 'Design' || Boolean(inst.coursesList?.some(c => /design|b\.?des|fashion|interior/i.test(c.name))),
        Law: (inst) => inst.category === 'Law' || inst.category === 'LAW' || Boolean(inst.coursesList?.some(c => /ll\.?b|law/i.test(c.name))),
      };
      const matcher = categoryMatchers[selectedCategory];
      if (matcher) {
        if (!matcher(inst)) return false;
      } else if (inst.category !== selectedCategory) {
        return false;
      }
    }

    if (selectedBoard !== 'All' && inst.boardOrAffiliation !== selectedBoard) return false;

    if (selectedLocation !== 'All') {
      if (selectedLocation.startsWith('Zone: ')) {
        const targetZone = selectedLocation.replace('Zone: ', '').toLowerCase();
        if (getInstituteZone(inst.location) !== targetZone) return false;
      } else if (selectedLocation.startsWith('Areas: ')) {
        const targetAreas = selectedLocation
          .replace('Areas: ', '')
          .split('|')
          .map(area => area.toLowerCase());
        if (!targetAreas.some(area => inst.location.toLowerCase().includes(area))) return false;
      } else if (INDORE_LOCALITY_GROUPS.some(group => group.name === selectedLocation)) {
        const selectedGroup = INDORE_LOCALITY_GROUPS.find(group => group.name === selectedLocation);
        if (!selectedGroup?.collegeIds.includes(inst.id)) return false;
      } else if (inst.location !== selectedLocation) {
        return false;
      }
    }

    if (inst.feePerAnnum > maxFee) return false;

    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col font-sans text-gray-900 selection:bg-red-600 selection:text-white">
      <ScrollToTopAndSEO institutes={institutes} />

      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        instituteTypeFilter={instituteTypeFilter}
        setInstituteTypeFilter={(type) => {
          setInstituteTypeFilter(type);
          setSelectedCategory('All');
          setSelectedBoard('All');
        }}
        setSelectedCategory={setSelectedCategory}
        setSelectedBoard={setSelectedBoard}
        setSelectedLocation={setSelectedLocation}
        setSearchQuery={setSearchQuery}
        setMaxFee={setMaxFee}
        shortlistedIds={shortlistedIds}
        onToggleShortlist={handleToggleShortlist}
        cartIds={cartIds}
        onToggleCart={handleToggleCart}
        currentUser={currentUser}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenAuth={() => {
          setAuthMessage('Authenticate to view and update your profile & history.');
          setIsAuthOpen(true);
        }}
      />

      {/* Main Content Sections via React Router */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location}>
            {/* Home Route */}
            <Route
              path="/"
              element={
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  key="home-page"
                >
                  <Home
                    setActiveTab={handleTabChange}
                    setInstituteTypeFilter={setInstituteTypeFilter}
                    setSelectedCategory={setSelectedCategory}
                    setSelectedBoard={setSelectedBoard}
                    setSelectedLocation={setSelectedLocation}
                    setSearchQuery={setSearchQuery}
                    onOpenCounseling={handleOpenGeneralCounseling}
                    setSelectedStream={(s) => {
                      if (s) navigate(`/explore/${s}`);
                      else navigate('/explore');
                    }}
                    maxFee={maxFee}
                    setMaxFee={setMaxFee}
                    onViewCollegeDetail={(inst) => navigate(`/college/${inst.id}`)}
                    onViewLocality={(locality) => {
                      const slug = locality.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                      navigate(`/locality/${slug}`);
                    }}
                  />
                </motion.div>
              }
            />

            {/* Explore Routes */}
            <Route
              path="/locality/:localitySlug"
              element={
                <ExploreRoute
                  institutes={institutes}
                  loading={loading}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  instituteTypeFilter={instituteTypeFilter}
                  setInstituteTypeFilter={setInstituteTypeFilter}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedBoard={selectedBoard}
                  setSelectedBoard={setSelectedBoard}
                  selectedLocation={selectedLocation}
                  setSelectedLocation={setSelectedLocation}
                  maxFee={maxFee}
                  setMaxFee={setMaxFee}
                  showMap={showMap}
                  setShowMap={setShowMap}
                  filteredInstitutes={filteredInstitutes}
                  handleOpenCounseling={handleOpenCounseling}
                  handleOpenCallback={handleOpenCallback}
                  handleToggleShortlist={handleToggleShortlist}
                  shortlistedIds={shortlistedIds}
                  handleToggleCart={handleToggleCart}
                  cartIds={cartIds}
                  navigate={navigate}
                />
              }
            />

            <Route
              path="/explore"
              element={
                <ExploreRoute
                  institutes={institutes}
                  loading={loading}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  instituteTypeFilter={instituteTypeFilter}
                  setInstituteTypeFilter={setInstituteTypeFilter}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedBoard={selectedBoard}
                  setSelectedBoard={setSelectedBoard}
                  selectedLocation={selectedLocation}
                  setSelectedLocation={setSelectedLocation}
                  maxFee={maxFee}
                  setMaxFee={setMaxFee}
                  showMap={showMap}
                  setShowMap={setShowMap}
                  filteredInstitutes={filteredInstitutes}
                  handleOpenCounseling={handleOpenCounseling}
                  handleOpenCallback={handleOpenCallback}
                  handleToggleShortlist={handleToggleShortlist}
                  shortlistedIds={shortlistedIds}
                  handleToggleCart={handleToggleCart}
                  cartIds={cartIds}
                  navigate={navigate}
                />
              }
            />

            <Route
              path="/explore/:streamParam"
              element={
                <ExploreRoute
                  institutes={institutes}
                  loading={loading}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  instituteTypeFilter={instituteTypeFilter}
                  setInstituteTypeFilter={setInstituteTypeFilter}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedBoard={selectedBoard}
                  setSelectedBoard={setSelectedBoard}
                  selectedLocation={selectedLocation}
                  setSelectedLocation={setSelectedLocation}
                  maxFee={maxFee}
                  setMaxFee={setMaxFee}
                  showMap={showMap}
                  setShowMap={setShowMap}
                  filteredInstitutes={filteredInstitutes}
                  handleOpenCounseling={handleOpenCounseling}
                  handleOpenCallback={handleOpenCallback}
                  handleToggleShortlist={handleToggleShortlist}
                  shortlistedIds={shortlistedIds}
                  handleToggleCart={handleToggleCart}
                  cartIds={cartIds}
                  navigate={navigate}
                />
              }
            />

            {/* Dynamic College Detail Route */}
            <Route
              path="/college/:id"
              element={
                <CollegeDetailRoute
                  institutes={institutes}
                  institutesLoaded={institutesLoaded}
                  onScheduleCounseling={handleOpenCounseling}
                  shortlistedIds={shortlistedIds}
                  handleToggleShortlist={handleToggleShortlist}
                  cartIds={cartIds}
                  handleToggleCart={handleToggleCart}
                />
              }
            />

            {/* Register School Route */}
            <Route
              path="/register"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12"
                >
                  <RegisterSchool />
                </motion.div>
              }
            />

            {/* Counselling Dashboard Route */}
            <Route
              path="/dashboard"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12"
                >
                  <CounsellingDashboard />
                </motion.div>
              }
            />

            {/* Reviews & Hierarchy Route */}
            <Route
              path="/reviews"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <BlogsPage />
                </motion.div>
              }
            />
            <Route
              path="/reviews/:categorySlug"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <EditorialRoute />
                </motion.div>
              }
            />
            <Route
              path="/reviews/:categorySlug/:perspectiveSlug"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <EditorialRoute />
                </motion.div>
              }
            />

            {/* Blogs Route (Alias to Reviews & Campus Guides) */}
            <Route
              path="/blogs"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <BlogsPage />
                </motion.div>
              }
            />
            <Route
              path="/blogs/:categorySlug"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <EditorialRoute />
                </motion.div>
              }
            />
            <Route
              path="/blogs/:categorySlug/:perspectiveSlug"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <EditorialRoute />
                </motion.div>
              }
            />

            {/* About Us Route */}
            <Route
              path="/about"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <AboutUsPage />
                </motion.div>
              }
            />

            {/* Careers Route */}
            <Route
              path="/careers"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <CareersPage />
                </motion.div>
              }
            />

            {/* Contact Route */}
            <Route
              path="/contact"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <ContactUsPage />
                </motion.div>
              }
            />

            {/* Useful Information Route */}
            <Route
              path="/useful-information"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <UsefulInformationPage />
                </motion.div>
              }
            />

            {/* College Portal Route */}
            <Route
              path="/college-portal"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <CollegePartnerRegistration />
                </motion.div>
              }
            />

            {/* Admin Portal Route */}
            <Route
              path="/admin-panel"
              element={
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                >
                  <AdminPortal />
                </motion.div>
              }
            />

            {/* Catch-all Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </main>

      {/* Slide-out Counseling Appointment Drawer */}
      <AnimatePresence>
        {isCounselingOpen && (
          <SidebarCounseling
            selectedInstitute={selectedInstitute}
            onClose={() => setIsCounselingOpen(false)}
            onSuccess={fetchInstitutes}
          />
        )}
      </AnimatePresence>

      {/* Callback Request Modal Overlay */}
      <AnimatePresence>
        {isCallbackOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-xs" onClick={() => setIsCallbackOpen(false)} />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-4 sm:p-6 shadow-2xl border border-gray-100 z-10"
            >
              <button
                onClick={() => setIsCallbackOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 rounded-full p-1 hover:bg-gray-100 z-20"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div className="flex items-center space-x-2 text-red-600 mb-4 pr-8">
                <PhoneCall className="h-5 w-5 shrink-0" />
                <h3 className="text-sm font-bold leading-tight">Request Admissions Callback</h3>
              </div>

              {callbackSuccess ? (
                <div className="text-center py-6 space-y-3">
                  <div className="h-10 w-10 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center justify-center mx-auto">
                    <Check className="h-5 w-5" />
                  </div>
                  <h4 className="text-xs font-bold text-gray-900">Admissions Ticket Created!</h4>
                  <p className="text-[11px] text-gray-500 leading-relaxed max-w-xs mx-auto">
                    We have submitted your request. An admissions representative from {callbackInstitute?.name || 'Indore Colleges'} will call you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleCallbackSubmit} className="space-y-4 text-xs">
                  <p className="text-gray-500 leading-relaxed text-[11px]">
                    Schedule a free direct phone consultation with {callbackInstitute?.name || 'our Indore academic head'}.
                  </p>

                  <div>
                    <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={callbackName}
                      onChange={(e) => setCallbackName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-gray-200 px-3 py-2.5 bg-white text-gray-800 text-xs focus:outline-none focus:ring-1 focus:ring-red-600"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Mobile Number
                    </label>
                    <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:ring-1 focus-within:ring-red-600 focus-within:border-red-600">
                      <span className="bg-gray-50 border-r border-gray-100 text-gray-500 px-3 flex items-center font-bold">
                        +91
                      </span>
                      <input
                        type="tel"
                        pattern="[0-9]{10}"
                        required
                        value={callbackPhone}
                        onChange={(e) => setCallbackPhone(e.target.value)}
                        placeholder="Enter 10-digit mobile"
                        className="flex-1 px-3 py-2.5 bg-white text-xs text-gray-800 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={callbackSubmitting}
                    className="w-full bg-red-600 hover:bg-red-500 text-white rounded-xl py-3 text-xs font-bold transition shadow-sm disabled:opacity-50"
                  >
                    {callbackSubmitting ? 'Booking callback...' : 'Call Me Back'}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating ENQUIRE NOW Toggle Badge */}
      <div className="fixed left-0 top-1/2 -translate-y-1/2 z-40 hidden sm:block">
        <motion.button
          type="button"
          onClick={() => setIsAdvisorOpen(true)}
          initial={{ scale: 1 }}
          animate={{
            scale: [1, 1.09, 1],
            boxShadow: [
              '0 10px 25px -5px rgba(220, 38, 38, 0.45)',
              '0 18px 36px -4px rgba(220, 38, 38, 0.72)',
              '0 10px 25px -5px rgba(220, 38, 38, 0.45)',
            ],
          }}
          transition={{
            duration: 1.05,
            repeat: Infinity,
            repeatType: 'loop',
            ease: 'easeInOut',
          }}
          whileHover={{ scale: 1.12, x: 4 }}
          whileTap={{ scale: 0.95 }}
          style={{ transformOrigin: 'left center' }}
          className="bg-red-600 hover:bg-red-500 text-white font-extrabold text-[11px] px-3.5 py-3 rounded-r-md flex flex-col items-center cursor-pointer tracking-widest uppercase [writing-mode:vertical-lr] ring-2 ring-red-400/50"
        >
          <span>ENQUIRE NOW</span>
        </motion.button>
      </div>

      {/* Virtual Advisor Interactive Wizard Modal */}
      <AnimatePresence>
        {isAdvisorOpen && (
          <VirtualAdvisorModal
            isOpen={isAdvisorOpen}
            onClose={() => setIsAdvisorOpen(false)}
            institutes={institutes}
            onApplyFilters={handleApplyAdvisorFilters}
          />
        )}
      </AnimatePresence>

      {/* Floating quick student enquiry orb */}
      <OrbChatbot />

      {/* User Authentication & Profile Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingAction(null);
          setAuthMessage('');
        }}
        onSuccess={handleAuthSuccess}
        initialMessage={authMessage}
      />

      {currentUser && (
        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={currentUser}
          onUpdate={(updatedUser) => {
            setCurrentUser(updatedUser);
            localStorage.setItem('indore_user_profile', JSON.stringify(updatedUser));
          }}
          onLogout={handleLogout}
          onDeleteProfile={handleDeleteProfile}
          shortlistedIds={shortlistedIds}
          cartIds={cartIds}
        />
      )}

      {/* Footer */}
      <Footer 
        setActiveTab={handleTabChange}
        setInstituteTypeFilter={setInstituteTypeFilter}
        setSelectedCategory={setSelectedCategory}
        setSelectedBoard={setSelectedBoard}
        setSelectedLocation={setSelectedLocation}
        setSearchQuery={setSearchQuery}
      />
    </div>
  );
}
