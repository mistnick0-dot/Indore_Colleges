
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Institute } from '../types';
import {
  ArrowLeft, 
  Calendar, 
  Check, 
  Mail, 
  PhoneCall, 
  Heart, 
  ShoppingCart, 
  ShieldCheck, 
  GraduationCap,
  Video,
  Download,
  Play,
  ChevronDown,
} from 'lucide-react';
import { motion } from 'motion/react';
import { INDORE_INSTITUTES } from '../data/indoreData';
import GoogleReviewsCard from './GoogleReviewsCard';

interface CollegeDetailPageProps {
  key?: string;
  institute: Institute;
  onBack: () => void;
  onScheduleCounseling: (inst: Institute) => void;
  isShortlisted: boolean;
  onToggleShortlist: () => void;
  isInCart: boolean;
  onToggleCart: () => void;
}

function getYouTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.trim().match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/);
  return match?.[1] ? `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0` : null;
}

function formatCourseFee(course: NonNullable<Institute['coursesList']>[number]): string {
  const rawFee = course.fees?.trim();
  if (!rawFee) return 'Fee not disclosed';

  const academicYear = course.academicYear?.trim();
  const hasPlaceholder = /^(varies|fee verification pending|pending|contact|not\s|tbd|unknown)/i.test(rawFee);
  const withYear = academicYear && !hasPlaceholder && !rawFee.includes(academicYear)
    ? `${rawFee} (${academicYear})`
    : rawFee;

  if (course.sourceStatus === 'pending-direct-source' && !/pending|unverified/i.test(withYear)) {
    return `${withYear} (Pending Verification)`;
  }

  return withYear;
}

function getApprovalSummary(institute: Institute): string {
  if (institute.approval?.trim()) return institute.approval.trim();

  const parts = [
    ...(institute.regulatoryApprovals || []),
    ...(institute.accreditations || []),
    ...(institute.affiliations || []),
    ...(institute.approvals || []),
    institute.boardOrAffiliation,
  ]
    .map(item => item?.trim())
    .filter((item): item is string => Boolean(item));

  return Array.from(new Set(parts)).join(', ');
}

export default function CollegeDetailPage({
  institute,
  onBack,
  onScheduleCounseling,
  isShortlisted,
  onToggleShortlist,
  isInCart,
  onToggleCart
}: CollegeDetailPageProps) {
  const [hasHydrated, setHasHydrated] = useState(false);
  const [infoName, setInfoName] = useState('');
  const [infoEmail, setInfoEmail] = useState('');
  const [infoPhone, setInfoPhone] = useState('');
  const [infoAlternatePhone, setInfoAlternatePhone] = useState('');
  const [infoSubmitting, setInfoSubmitting] = useState(false);
  const [infoSubmitted, setInfoSubmitted] = useState(false);
  const [infoError, setInfoError] = useState('');

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [institute.id]);

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInfoSubmitting(true);
    setInfoError('');

    try {
      const response = await fetch('/api/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: infoName.trim(),
          email: infoEmail.trim(),
          phone: infoPhone.trim(),
          alternatePhone: infoAlternatePhone.trim(),
          instituteId: institute.id,
          query: `More information requested for ${institute.name}.`
        })
      });

      if (!response.ok) {
        throw new Error('Unable to submit the information request.');
      }

      setInfoSubmitted(true);
      setInfoName('');
      setInfoEmail('');
      setInfoPhone('');
      setInfoAlternatePhone('');
    } catch (error) {
      console.error('Error submitting information request:', error);
      setInfoError('Unable to submit your request. Please try again.');
    } finally {
      setInfoSubmitting(false);
    }
  };

  const getShortName = () => {
    if (institute.id === 'iet-davv') return 'IET DAVV';
    if (institute.id === 'sgsits') return 'SGSITS';
    if (institute.id === 'piemr-indore') return 'PIEMR';
    if (institute.id === 'symbiosis-university') return 'SUAS';
    const words = institute.name
      .replace(/[,.-]/g, ' ')
      .split(/\s+/)
      .filter(word => !['of', 'and', 'for', 'the', 'in', 'at'].includes(word.toLowerCase()));
    const acronym = words.map(word => word[0]).join('').toUpperCase();
    return acronym.length >= 3 && acronym.length <= 12 ? acronym : institute.name;
  };

  const getUniversityName = () => {
    const nameLower = institute.name.toLowerCase();
    const haystack = `${institute.name} ${institute.approval || ''} ${institute.affiliationPrivateName || ''}`.toLowerCase();
    if (nameLower.includes('davv') || nameLower.includes('devi ahilya')) return 'Devi Ahilya Vishwavidyalaya (DAVV)';
    if (institute.category === 'Engineering' && haystack.includes('rgpv')) return 'RGPV';
    if (haystack.includes('davv') || haystack.includes('devi ahilya')) return 'Devi Ahilya Vishwavidyalaya (DAVV)';
    if (haystack.includes('rgpv')) return 'RGPV';
    if (haystack.includes('iit indore')) return 'IIT Indore';
    if (haystack.includes('iim indore')) return 'IIM Indore';
    if (institute.affiliationPrivateName) return institute.affiliationPrivateName;
    if (institute.affiliationType) return institute.affiliationType;
    return institute.boardOrAffiliation || 'Not listed';
  };

  const shortName = getShortName();
  const universityName = getUniversityName();
  const defaultFacilityImage = institute.campusPhoto || institute.image || '/bg2.jpeg';
  const liveFacilityImageOverrides: Record<string, Record<string, string>> = {
    'sgsits': {
      'Central Library': '/college-images/SGSITS/SGSITS-library.jpg',
      'Computer Center': '/college-images/SGSITS/SGSITS-Computer.png',
      'Gymnasium': '/college-images/SGSITS/SGSITS-Gymnasium.jpg',
      'Hostels (Separate Boys & Girls)': '/college-images/SGSITS/SGSITS-Hostels.webp',
      'Dispensary': '/college-images/SGSITS/SGSITS-Dispensary.webp',
      'CIDI Centre': '/college-images/SGSITS/SGSITS-Central Workshop.webp',
      'Central Workshop': '/college-images/SGSITS/SGSITS-Central Workshop.webp',
      'Lush Green Grounds': '/college-images/SGSITS/SGSITS-Green Grounds.avif',
      'High-speed Wi-Fi': '/college-images/SGSITS/SGSITS-Computer.png'
    },
    'iist-indore': {
      'Advanced Computing Labs': '/college-images/IIST/IIST Computing Labs.jpg',
      'Hostel Block (Separate Boys & Girls)': '/college-images/IIST/IIST Hostel Block.jpg',
      'Digital Libraries': '/college-images/IIST/IIST Digital Libraries.jpeg',
      'Gymnasium': '/college-images/IIST/IIST Sports Fields.jpeg',
      'Specialized Innovation Labs': '/college-images/IIST/IIST Innovation Labs.jpeg',
      'Sports Fields (Football, Cricket)': '/college-images/IIST/IIST Sports Fields.jpeg',
      'Hygienic Canteens': '/college-images/IIST/IIST Canteens.jpeg'
    },
    'iet-davv': {
      'IET Central Library': '/college-images/IET-DAVV/IET-DAVV-LIB.webp',
      'High-speed Computer Labs': '/college-images/IET-DAVV/IET-DAVV-Computer Labs.webp',
      'Sports Ground': '/college-images/IET-DAVV/IET-DAVV-Sports Ground.webp',
      'Boys & Girls Hostels': '/college-images/IET-DAVV/IET-DAVV-Boys & Girls Hostels.webp',
      'Auditorium': '/college-images/IET-DAVV/IET-DAVV-Auditorium.webp',
      'Physics & Chemistry Labs': '/college-images/IET-DAVV/IET-DAVV-Physics & Chemistry Labs.webp',
      'Canteen': '/college-images/IET-DAVV/IET-DAVV-Canteen.webp',
      'Wi-Fi Access Points': '/college-images/IET-DAVV/IET-DAVV-Computer Labs.webp'
    },
    'medi-caps-university': {
      'High Speed Computer Labs': '/college-images/Medi-Caps University/medicaps Computer-Lab.jpg',
      'State of art Workshops': '/college-images/Medi-Caps University/MEDI-CAPS-State of art Workshops.webp',
      'Basketball Stadium': '/college-images/Medi-Caps University/MEDI-CAPS-Basketball Stadium.webp',
      'Modern Gym': '/college-images/Medi-Caps University/MEDI-CAPS-Modern Gym.webp',
      'Central Library (e-Resources)': '/college-images/Medi-Caps University/MEDI-CAPS-Central Library.webp',
      'Separate Girls/Boys Hostels': '/college-images/Medi-Caps University/MEDI-CAPS-Separate Hostels.webp',
      'Hygienic Canteens': '/college-images/Medi-Caps University/MEDI-CAPS-Canteens.webp',
      'Research Centers': '/college-images/Medi-Caps University/MEDI-CAPS-Research Centers.webp'
    }
  };
  const liveHeroImageOverrides: Record<string, string> = {
    'sgsits': '/college-images/SGSITS/sgsits.webp',
    'iist-indore': '/college-images/IIST/IIST.avif',
    'iet-davv': '/college-images/IET-DAVV/IET-DAVV.webp',
    'medi-caps-university': '/college-images/Medi-Caps University/MEDI-CAPS.webp'
  };
  const heroImage = encodeURI(liveHeroImageOverrides[institute.id] || institute.image);
  const getFacilityImage = (facility: string) =>
    encodeURI(liveFacilityImageOverrides[institute.id]?.[facility] || institute.facilityImages?.[facility] || defaultFacilityImage);
  const repositoryInstitute = INDORE_INSTITUTES.find(item => item.id === institute.id);
  const collegeVideoUrl = institute.videoUrl || institute.backgroundVideoUrl || repositoryInstitute?.videoUrl || repositoryInstitute?.backgroundVideoUrl;
  const expertReviewVideoUrl = institute.expertReviewVideoUrl || repositoryInstitute?.expertReviewVideoUrl || collegeVideoUrl;
  const categoryInstitutes = INDORE_INSTITUTES.filter(item => item.category === institute.category);
  const googleRank = [...categoryInstitutes]
    .sort((a, b) => (b.googleRating ?? b.rating) - (a.googleRating ?? a.rating))
    .findIndex(item => item.id === institute.id) + 1;
  const indoreRank = [...categoryInstitutes]
    .sort((a, b) => (b.indoreRating ?? b.rating) - (a.indoreRating ?? a.rating))
    .findIndex(item => item.id === institute.id) + 1;
  const getAdmissionProcess = () => {
    if (institute.id === 'iet-davv') return 'DTE via JEE Results';
    if (institute.id === 'sgsits') return 'DTE via JEE Results';
    if (institute.selectionCriteria) {
      const lower = institute.selectionCriteria.trim().toLowerCase();
      if (lower.includes('mu-sat')) return 'JEE Main, MU-SAT / MLAT, or 10+2 Merit';
      if (lower.includes('seet')) return 'JEE Main, CUET UG, or SUAS Entrance (SEET) & Interaction';
      if (lower.includes('josaa')) return 'JoSAA via JEE Advanced';
      if (lower.includes('dte') || lower.includes('mp counseling') || lower.includes('mp counselling')) {
        return 'DTE via JEE Results';
      }
      if (lower.includes('jee')) {
        return 'JEE Main / University Entrance / Merit';
      }
    }
    if (/engineering|technology/i.test(institute.category)) {
      return 'DTE counseling';
    }
    if (/management|mba/i.test(institute.category)) {
      return 'Entrance exam & counseling';
    }
    if (/medical/i.test(institute.category)) {
      return 'NEET counseling';
    }
    if (/law/i.test(institute.category)) {
      return 'Merit / law entrance counseling';
    }
    return 'Merit / entrance process';
  };
  const admissionProcess = getAdmissionProcess();
  const approvalSummary = getApprovalSummary(institute);
  const collegeDescription = institute.description?.trim() || '';
  const collegeAddress = institute.address?.trim() || '';
  const nearestAirport = institute.nearestAirport?.trim() || '';
  const selectionCriteria = institute.selectionCriteria?.trim() || '';
  const validUpdates = (institute.updates || []).map(item => item?.trim()).filter((item): item is string => Boolean(item));
  const hasOverviewDetails = Boolean(
    collegeDescription || approvalSummary || selectionCriteria || collegeAddress || nearestAirport || validUpdates.length > 0
  );
  const validFacilities = (institute.facilities || []).map(item => item?.trim()).filter((item): item is string => Boolean(item));
  const validScholarships = (institute.scholarships || []).filter(item => Boolean(item?.name?.trim()));

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="bg-slate-50 min-h-screen text-slate-900 pb-24"
    >
      {/* ========================================================================= */}
      {/* 1. COLLEGE HERO SECTION */}
      {/* ========================================================================= */}
      <section className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-8">
          <div className="flex flex-col-reverse gap-6 lg:flex-row lg:items-center lg:gap-8 xl:gap-12">
            <div className="min-w-0 flex-1 lg:max-w-[460px] lg:pl-4 xl:max-w-[520px] xl:pl-8 2xl:max-w-[580px] 2xl:pl-12">
              <button
                onClick={onBack}
                className="mb-4 sm:mb-5 inline-flex items-center space-x-2 text-xs font-bold text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Colleges Directory</span>
              </button>

              <h1 className={`${institute.id === 'malwa-group-of-institutes' ? 'text-3xl' : 'text-3xl sm:text-4xl xl:text-[44px]'} font-extrabold tracking-tight text-slate-950 leading-[1.08] mb-5`}>
                {institute.name}
              </h1>

              <ul className="grid grid-cols-2 gap-x-3 gap-y-3 text-[12px] leading-snug text-slate-700 mb-5 sm:gap-x-5 sm:text-sm">
                <li className="flex min-w-0 items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="text-slate-400">Short Name</span>
                  <strong className="min-w-0 text-slate-900">{shortName}</strong>
                </li>
                <li className="flex min-w-0 items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="text-slate-400">Established</span>
                  <strong className="text-slate-900">{institute.establishedYear || 'N/A'}</strong>
                </li>
                <li className="flex min-w-0 items-start gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="shrink-0 text-slate-400">Approved by</span>
                  <strong className="min-w-0 text-slate-900">{institute.approval?.match(/AICTE|UGC|NBA|NAAC/i)?.[0] || institute.boardOrAffiliation}</strong>
                </li>
                <li className="flex min-w-0 items-start gap-2">
                  <GraduationCap className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="shrink-0 text-slate-400">University</span>
                  <strong className="min-w-0 text-slate-900">{universityName}</strong>
                </li>
                <li className="col-span-2 flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 sm:px-4">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-red-500" />
                  <span className="shrink-0 text-slate-500">Admission Process</span>
                  <strong className="min-w-0 text-slate-950">{admissionProcess}</strong>
                </li>
              </ul>

              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 sm:px-4 sm:py-3">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-400">Google Rank</span>
                  <span className="mt-1 flex items-center gap-1.5 text-base font-extrabold text-slate-900">
                    <span className="text-amber-500">#</span>
                    {googleRank > 0 ? googleRank : 'N/A'}
                  </span>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 sm:px-4 sm:py-3">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-400">Indore Colleges Rank</span>
                  <span className="mt-1 flex items-center gap-1.5 text-base font-extrabold text-slate-900">
                    <span className="text-red-500">#</span>
                    {indoreRank > 0 ? indoreRank : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full lg:ml-auto lg:flex-1 lg:min-w-0 lg:max-w-[580px] xl:max-w-[620px]">
              <div className="h-[250px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm sm:h-[290px] lg:h-[320px] xl:h-[340px]">
                {heroImage ? (
                  <img
                    src={heroImage}
                    alt={institute.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-red-700 to-rose-500 text-white">
                    <span className="text-5xl font-black tracking-widest">{shortName}</span>
                    <span className="mt-3 text-xs font-bold uppercase tracking-widest text-red-100">Campus image not available</span>
                  </div>
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {institute.brochureUrl ? (
                  <a
                    href={institute.brochureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white transition hover:bg-red-700"
                  >
                    <Download className="h-4 w-4" />
                    Download Brochure
                  </a>
                ) : (
                  <button
                    onClick={() => window.print()}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white transition hover:bg-red-700 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    Download Brochure
                  </button>
                )}
                <button
                  onClick={() => {
                    const target = document.getElementById('sec-reviews');
                    if (target) {
                      const offsetPosition = target.getBoundingClientRect().top + window.pageYOffset - 100;
                      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                    }
                  }}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-900 transition hover:border-slate-400 hover:bg-slate-50 cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  Reviews
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. MAIN CONTENT: 8-COLUMN DETAILS + 4-COLUMN ADMISSIONS SIDEBAR */}
      {/* ========================================================================= */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid min-w-0 gap-8">

          {/* Comprehensive Institution Details */}
          <div className="min-w-0 space-y-8">

            <div className="mx-auto flex max-w-fit flex-wrap justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs">
              <button
                onClick={() => onScheduleCounseling(institute)}
                className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl transition shadow-lg shadow-red-600/20 flex items-center space-x-2 cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                <span>Apply for Free Counseling</span>
              </button>

              <button
                onClick={onToggleShortlist}
                className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center space-x-1.5 border cursor-pointer ${
                  isShortlisted
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                }`}
              >
                <Heart className={`h-4 w-4 ${isShortlisted ? 'fill-current' : ''}`} />
                <span>{isShortlisted ? 'Shortlisted' : 'Shortlist'}</span>
              </button>

              <button
                onClick={onToggleCart}
                className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center space-x-1.5 border cursor-pointer ${
                  isInCart
                    ? 'bg-amber-500 text-white border-amber-400'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                }`}
              >
                <ShoppingCart className="h-4 w-4" />
                <span>{isInCart ? 'In Basket' : 'Add to Compare'}</span>
              </button>
            </div>

            {/* Section: Academic Courses & Fee Structure */}
            {institute.coursesList && institute.coursesList.length > 0 && (
              <section id="sec-courses" className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center justify-center gap-2 text-center">
                    <GraduationCap className="h-5 w-5 text-red-600 shrink-0" />
                    <span>Academic Courses & Fee Structure</span>
                  </h2>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {institute.coursesList.map((course, idx) => {
                    const shortCourseTitle = course.name.match(/\[([^\]]+)\]/)?.[1] || course.name;
                    const fullCourseSubtitle = course.name.includes('[') ? course.name.replace(/\s*\[[^\]]+\]/, '').trim() : '';
                    const courseFeeText = formatCourseFee(course);

                    return (
                    <motion.div
                      key={idx}
                      initial={false}
                      whileHover={{ y: -6, scale: 1.01 }}
                      transition={{ duration: 0.25 }}
                      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-300 hover:border-red-200 hover:shadow-xl hover:shadow-slate-200/70"
                    >
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-500 via-orange-400 to-amber-300 opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

                      <div className="flex flex-col items-center justify-center gap-1 text-center">
                        <h3 className="text-2xl font-extrabold leading-snug tracking-tight text-slate-950">
                          {shortCourseTitle}
                        </h3>
                        {fullCourseSubtitle && (
                          <p className="text-xs font-medium text-slate-500">{fullCourseSubtitle}</p>
                        )}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 text-sm">
                        <p className="font-medium text-slate-600">{course.duration || 'Duration not listed'}</p>
                        <p className="font-semibold text-emerald-700">Semester System</p>
                      </div>

                      <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-sm">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Fee Structure</span>
                        <span className="mt-1 block font-semibold leading-snug text-slate-900">{courseFeeText}</span>
                      </div>

                      <div className="mt-5">
                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Specializations</p>
                        {course.specializations && course.specializations.length > 0 ? (
                          <ul className="grid list-disc grid-cols-1 gap-x-8 gap-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 marker:text-red-400 sm:grid-cols-2">
                          {course.specializations.map((spec, sidx) => (
                            <li
                              key={sidx}
                            >
                              {spec}
                            </li>
                          ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-500">Not specified</p>
                        )}
                      </div>
                    </motion.div>
                    );
                  })}
                </div>

                {institute.coursesList.some(course => /\bmca\b/i.test(course.name)) && (
                  <p className="border-t border-slate-100 pt-4 text-center text-xs sm:text-sm text-slate-600">
                    Comparing Master of Computer Applications programmes across campuses?{' '}
                    <Link
                      to="/explore/mca"
                      className="font-semibold text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                    >
                      Compare Best MCA Colleges in Indore
                    </Link>
                    .
                  </p>
                )}
              </section>
            )}

            {/* Section: Career & Placements */}
            {institute.placements && (() => {
              const verifiedMetrics = (institute.placements.metrics || []).filter(
                (metric) => metric.sourceStatus !== 'pending-direct-source'
              );
              const reportingYears = Array.from(
                new Set(
                  verifiedMetrics
                    .map((metric) => metric.academicYear?.trim())
                    .filter((year): year is string => Boolean(year))
                )
              );
              const programmeScopes = Array.from(
                new Set(
                  verifiedMetrics
                    .map((metric) => metric.programme?.trim())
                    .filter((programme): programme is string => Boolean(programme))
                )
              );
              const placementRate = institute.placements.placementRate?.trim() || '';
              const validRecruiters = (institute.placements.recruiters || [])
                .map((recruiter) => recruiter?.trim())
                .filter((recruiter): recruiter is string => Boolean(recruiter));

              return (
              <section id="sec-placements" className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center justify-center gap-2 text-center">
                    <ShieldCheck className="h-5 w-5 text-red-600 shrink-0" />
                    <span>Placement Highlights</span>
                  </h2>
                  <p className="mt-2 text-center text-xs sm:text-sm font-medium text-slate-500">
                    <span>
                      {reportingYears.length > 0
                        ? `Reporting Year: ${reportingYears.join(', ')}`
                        : 'Reporting year not disclosed'}
                    </span>
                    <span aria-hidden="true"> • </span>
                    <span>
                      {programmeScopes.length > 0
                        ? `Programme Scope: ${programmeScopes.join(', ')}`
                        : 'Programme-wise placement data not disclosed'}
                    </span>
                  </p>
                </div>

                {[
                  {
                    heading: 'Reported Package Details',
                    dotClass: 'bg-red-600',
                    wrapperClass: 'space-y-3',
                    items: [
                      {
                        label: 'Highest Package',
                        value: institute.placements.highest || 'Not Disclosed',
                        cardClass: 'bg-emerald-50 border border-emerald-200/80',
                        labelClass: 'text-emerald-700',
                        valueClass: 'text-emerald-900',
                      },
                      {
                        label: 'Average Package',
                        value: institute.placements.average || 'Not Disclosed',
                        cardClass: 'bg-rose-50 border border-rose-200/80',
                        labelClass: 'text-rose-700',
                        valueClass: 'text-rose-900',
                      },
                      {
                        label: 'Lowest Package',
                        value: institute.placements.lowest || 'Not Disclosed',
                        cardClass: 'bg-slate-50 border border-slate-200/80',
                        labelClass: 'text-slate-500',
                        valueClass: 'text-slate-800',
                      },
                      ...(placementRate
                        ? [
                            {
                              label: 'Placement Rate',
                              value: placementRate,
                              cardClass: 'bg-amber-50 border border-amber-200/80',
                              labelClass: 'text-amber-700',
                              valueClass: 'text-amber-900',
                            },
                          ]
                        : []),
                    ],
                  },
                  ...(institute.placements.studentReported &&
                  (institute.placements.studentReported.highest ||
                    institute.placements.studentReported.average ||
                    institute.placements.studentReported.minimum)
                    ? [
                        {
                          heading: 'Packages Info Provided by Actual Student',
                          dotClass: 'bg-blue-600',
                          wrapperClass: 'border-t border-slate-100 pt-6 space-y-3',
                          items: [
                            {
                              label: 'Highest Package',
                              value: institute.placements.studentReported.highest || 'Not Disclosed',
                              cardClass: 'bg-emerald-50 border border-emerald-200/80',
                              labelClass: 'text-emerald-700',
                              valueClass: 'text-emerald-900',
                            },
                            {
                              label: 'Average Package',
                              value: institute.placements.studentReported.average || 'Not Disclosed',
                              cardClass: 'bg-rose-50 border border-rose-200/80',
                              labelClass: 'text-rose-700',
                              valueClass: 'text-rose-900',
                            },
                            {
                              label: 'Minimum Package',
                              value: institute.placements.studentReported.minimum || 'Not Disclosed',
                              cardClass: 'bg-slate-50 border border-slate-200/80',
                              labelClass: 'text-slate-500',
                              valueClass: 'text-slate-800',
                            },
                          ],
                        },
                      ]
                    : []),
                ].map((group) => (
                  <div key={group.heading} className={group.wrapperClass}>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-800 flex items-center gap-2">
                      <span className={`inline-block h-2 w-2 rounded-full ${group.dotClass}`} />
                      <span>{group.heading}</span>
                    </h3>

                    <div className={`grid grid-cols-1 gap-4 ${group.items.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'}`}>
                      {group.items.map((item) => (
                        <div key={item.label} className={`${item.cardClass} rounded-xl p-4 text-center`}>
                          <span className={`block text-[11px] font-bold uppercase tracking-wider ${item.labelClass}`}>
                            {item.label}
                          </span>
                          <span className={`block text-xl sm:text-2xl font-black mt-1 tabular-nums ${item.valueClass}`}>
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {validRecruiters.length > 0 && (
                  <div className="border-t border-slate-100 pt-6 space-y-3">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-800 flex items-center gap-2">
                      <span className="inline-block h-2 w-2 rounded-full bg-slate-700" />
                      <span>Recruiters</span>
                    </h3>
                    <ul className="flex flex-wrap gap-2.5">
                      {validRecruiters.map((recruiter) => (
                        <motion.li
                          key={recruiter}
                          initial={false}
                          whileHover={{ y: -4, scale: 1.03 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.2 }}
                          className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 shadow-xs transition-shadow duration-300 hover:border-red-200 hover:shadow-md hover:shadow-slate-200/70"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-red-500 via-orange-400 to-amber-300 opacity-70 transition-opacity duration-300 group-hover:opacity-100"
                          />
                          {recruiter}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                )}

              </section>
              );
            })()}

            {/* Section: Scholarships & Financial Aid */}
            {validScholarships.length > 0 && (
              <section id="sec-scholarships" className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 text-center">
                    Scholarships &amp; Financial Aid
                  </h2>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {validScholarships.map((scholarship, idx) => (
                    <motion.div
                      key={`${scholarship.name}-${idx}`}
                      initial={false}
                      whileHover={{ y: -6, scale: 1.01 }}
                      transition={{ duration: 0.25 }}
                      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm transition-shadow duration-300 hover:border-red-200 hover:shadow-xl hover:shadow-slate-200/70 space-y-2"
                    >
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-red-500 via-orange-400 to-amber-300 opacity-70 transition-opacity duration-300 group-hover:opacity-100" />
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-950">{scholarship.name.trim()}</h3>
                      {scholarship.criteria?.trim() && (
                        <p className="text-sm text-slate-700">
                          <span className="font-semibold text-slate-900">Eligibility / Criteria: </span>
                          {scholarship.criteria.trim()}
                        </p>
                      )}
                      {scholarship.benefits?.trim() && (
                        <p className="text-sm text-slate-700">
                          <span className="font-semibold text-slate-900">Benefits: </span>
                          {scholarship.benefits.trim()}
                        </p>
                      )}
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* Section: Campus Facilities */}
            {validFacilities.length > 0 && (
            <motion.section
              id="sec-facilities"
              initial={false}
              className="space-y-6 rounded-2xl border border-orange-100/80 bg-gradient-to-br from-white via-orange-50/20 to-white p-6 shadow-xs sm:p-8"
            >
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center justify-center gap-2 text-center">
                  <Check className="h-5 w-5 text-red-600 shrink-0" />
                  <span>Campus Facilities & Infrastructure</span>
                </h2>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 py-3">
                <motion.div
                  className="flex w-max gap-3 px-3"
                  animate={hasHydrated && validFacilities.length > 1 ? { x: ['0%', '-50%'] } : undefined}
                  transition={{ duration: 32, ease: 'linear', repeat: Infinity }}
                >
                  {(hasHydrated && validFacilities.length > 1 ? [false, true] : [false]).flatMap((isDuplicate) =>
                    validFacilities.map((fac, idx) => (
                      <div
                        key={`${fac}-${isDuplicate ? 'loop' : 'primary'}-${idx}`}
                        aria-hidden={isDuplicate ? 'true' : undefined}
                        className="relative h-60 w-72 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm sm:h-72 sm:w-80"
                      >
                        <img
                          src={getFacilityImage(fac)}
                          alt={isDuplicate ? '' : `${fac} at ${institute.name}`}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full object-cover opacity-80 transition-transform duration-500 hover:scale-110"
                          onError={(event) => {
                            if (!event.currentTarget.src.endsWith('/bg2.jpeg')) {
                              event.currentTarget.src = '/bg2.jpeg';
                            }
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                        <span className="absolute inset-x-3 bottom-3 text-sm font-bold text-white">{fac}</span>
                      </div>
                    ))
                  )}
                </motion.div>
              </div>
            </motion.section>
            )}

            <motion.section
              id="sec-reviews"
              initial={false}
              className="rounded-2xl border border-orange-100/80 bg-gradient-to-br from-white via-orange-50/20 to-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="mb-6 text-center text-xl font-bold text-slate-900">
                Reviews of {institute.name}
              </h2>

              <div className="grid gap-5 md:grid-cols-3 items-stretch">
                {[
                  {
                    title: 'Review by College Authority',
                    thumbnail: '/Review by College Authority.webp',
                    featured: false
                  },
                  {
                    title: 'Reviews by Indore College Expert',
                    thumbnail: '/Review-by-indore-college.webp',
                    videoUrl: expertReviewVideoUrl,
                    featured: true
                  },
                  {
                    title: 'Review by Actual Students',
                    thumbnail: '/Review-by-actual-student.webp',
                    featured: false
                  }
                ].map((reviewCard) => {
                  const youtubeEmbedUrl = getYouTubeEmbedUrl(reviewCard.videoUrl);
                  return (
                  <motion.article
                    key={reviewCard.title}
                    animate={
                      reviewCard.featured
                        ? { y: [0, -5, 0], scale: [1, 1.02, 1] }
                        : undefined
                    }
                    transition={
                      reviewCard.featured
                        ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
                        : undefined
                    }
                    whileHover={
                      reviewCard.featured
                        ? { y: -7, scale: 1.03 }
                        : { y: -3 }
                    }
                    className={`overflow-hidden rounded-2xl transition-shadow ${
                      reviewCard.featured
                        ? 'relative border-2 border-orange-500 bg-gradient-to-b from-orange-50/70 via-white to-orange-50/80 shadow-xl shadow-orange-500/20 ring-4 ring-orange-500/15'
                        : 'border border-slate-200 bg-slate-50 shadow-sm'
                    }`}
                  >
                    <div className="relative aspect-video overflow-hidden bg-slate-900">
                      {youtubeEmbedUrl ? (
                        <iframe
                          src={youtubeEmbedUrl}
                          title={`${institute.name} — ${reviewCard.title}`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      ) : reviewCard.videoUrl ? (
                        <video
                          controls
                          muted
                          preload="metadata"
                          poster={reviewCard.thumbnail}
                          className="h-full w-full object-cover"
                        >
                          <source src={encodeURI(reviewCard.videoUrl)} type="video/mp4" />
                        </video>
                      ) : (
                        <>
                          <img
                            src={reviewCard.thumbnail}
                            alt={`${institute.name} review`}
                            className="h-full w-full object-cover"
                            onError={(event) => {
                              event.currentTarget.src = '/bg2.jpeg';
                            }}
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/25">
                            <Video className="h-10 w-10 text-white drop-shadow-lg" />
                          </div>
                        </>
                      )}
                    </div>
                    <h3 className="px-4 py-4 text-center text-sm font-bold text-slate-900">
                      {reviewCard.featured ? (
                        <motion.span
                          animate={{ scale: [1, 1.04, 1] }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                          className="inline-block rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-3.5 py-1.5 font-extrabold text-white shadow-md shadow-orange-500/25 ring-2 ring-orange-200"
                        >
                          {reviewCard.title}
                        </motion.span>
                      ) : (
                        reviewCard.title
                      )}
                    </h3>
                  </motion.article>
                  );
                })}
              </div>
            </motion.section>

            <motion.section
              initial={false}
              className="rounded-2xl border border-orange-100/80 bg-gradient-to-br from-white via-orange-50/20 to-white p-6 shadow-xs sm:p-8"
            >
              <div className="mx-auto max-w-5xl">
              <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">
                Want to know more about this college?
              </h2>
              <p className="mb-8 mt-3 text-center text-base font-semibold text-slate-700 sm:text-lg">
                Please fill the form, our counselor will call you back shortly.
              </p>

              {infoSubmitted ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-5 text-center text-sm font-semibold text-emerald-800">
                  Thank you. Our counselor will contact you shortly.
                </div>
              ) : (
                <form onSubmit={handleInfoSubmit} className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="info-name" className="mb-2 block text-sm font-bold uppercase tracking-wide text-slate-600">
                      Name *
                    </label>
                    <input
                      id="info-name"
                      type="text"
                      required
                      value={infoName}
                      onChange={(e) => setInfoName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label htmlFor="info-phone" className="mb-2 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-slate-600">
                      <PhoneCall className="h-4 w-4 text-slate-400" />
                      WhatsApp Number *
                    </label>
                    <input
                      id="info-phone"
                      type="tel"
                      required
                      value={infoPhone}
                      onChange={(e) => setInfoPhone(e.target.value)}
                      placeholder="Enter your WhatsApp number"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label htmlFor="info-alternate-phone" className="mb-2 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-slate-600">
                      <PhoneCall className="h-4 w-4 text-slate-400" />
                      Alternate No
                    </label>
                    <input
                      id="info-alternate-phone"
                      type="tel"
                      value={infoAlternatePhone}
                      onChange={(e) => setInfoAlternatePhone(e.target.value)}
                      placeholder="Enter alternate number"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label htmlFor="info-email" className="mb-2 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-slate-600">
                      <Mail className="h-4 w-4 text-slate-400" />
                      Email Id *
                    </label>
                    <input
                      id="info-email"
                      type="email"
                      required
                      value={infoEmail}
                      onChange={(e) => setInfoEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  {infoError && (
                    <p className="sm:col-span-2 text-sm font-semibold text-red-600">{infoError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={infoSubmitting}
                    className="mx-auto rounded-xl bg-orange-500 px-10 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
                  >
                    {infoSubmitting ? 'Submitting...' : 'Connect With Us'}
                  </button>
                </form>
              )}
              </div>
            </motion.section>

            {/* Section: Google Reviews Summary */}
            <GoogleReviewsCard institute={institute} />

            {/* Section: Institutional Overview, Approvals & Campus Details (Bottom Collapsible Dropdown) */}
            {hasOverviewDetails && (
              <section id="sec-overview" className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                <details className="group">
                  <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 p-6 sm:p-8 text-left transition-colors hover:bg-orange-50/30 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-500 [&::-webkit-details-marker]:hidden">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                      About {institute.name}
                    </h2>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700 transition-colors group-hover:border-orange-500 group-hover:bg-orange-500 group-hover:text-white">
                      <span className="group-open:hidden">Read More</span>
                      <span className="hidden group-open:inline">Hide Details</span>
                      <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                    </span>
                  </summary>

                  <div className="border-t border-slate-100 p-6 sm:p-8 pt-5 sm:pt-6 space-y-6">
                    {collegeDescription && (
                      <p className="text-sm sm:text-base leading-relaxed text-slate-700">
                        {collegeDescription}
                      </p>
                    )}

                    {(approvalSummary || selectionCriteria || collegeAddress || nearestAirport) && (
                      <dl className="grid gap-4 md:grid-cols-2">
                        {approvalSummary && (
                          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Approvals &amp; Accreditation</dt>
                            <dd className="mt-1.5 text-sm leading-relaxed text-slate-800">{approvalSummary}</dd>
                          </div>
                        )}
                        {selectionCriteria && (
                          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Admission &amp; Selection Criteria</dt>
                            <dd className="mt-1.5 text-sm leading-relaxed text-slate-800">{selectionCriteria}</dd>
                          </div>
                        )}
                        {collegeAddress && (
                          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Campus Address</dt>
                            <dd className="mt-1.5 text-sm leading-relaxed text-slate-800">{collegeAddress}</dd>
                          </div>
                        )}
                        {nearestAirport && (
                          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                            <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Nearest Airport</dt>
                            <dd className="mt-1.5 text-sm leading-relaxed text-slate-800">{nearestAirport}</dd>
                          </div>
                        )}
                      </dl>
                    )}

                    {validUpdates.length > 0 && (
                      <div className="border-t border-slate-100 pt-5 space-y-2.5">
                        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
                          Institutional &amp; Fee Notes
                        </h3>
                        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 marker:text-red-500">
                          {validUpdates.map((update, idx) => (
                            <li key={idx}>{update}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </details>
              </section>
            )}

          </div>

        </div>
      </div>

    </motion.div>
  );
}
