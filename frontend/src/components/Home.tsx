import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, 
  Star, 
  Check, 
  Send, 
  ArrowUpRight, 
  Users, 
  PhoneCall, 
  Mail,
  Compass, 
  CheckCircle2,
  GraduationCap,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { LogoIcon } from './Logo';
import IntroVideoSection from './IntroVideoSection';
import StreamSelector from './StreamSelector';
import { INDORE_INSTITUTES, INDORE_LOCALITY_GROUPS } from '../data/indoreData';
import { Institute } from '../types';

const SEARCHED_COURSE_TABS = [
  {
    id: 'Engineering',
    label: 'Engineering',
    activeBg: 'from-blue-600 via-indigo-600 to-blue-700',
    activeShadow: 'shadow-blue-600/30',
    dotClass: 'bg-blue-500',
    inactiveHover: 'hover:border-blue-300 hover:bg-blue-50/80 hover:text-blue-700',
  },
  {
    id: 'BBA',
    label: 'BBA',
    activeBg: 'from-emerald-600 via-teal-600 to-emerald-700',
    activeShadow: 'shadow-emerald-600/30',
    dotClass: 'bg-emerald-500',
    inactiveHover: 'hover:border-emerald-300 hover:bg-emerald-50/80 hover:text-emerald-700',
  },
  {
    id: 'MBA',
    label: 'MBA',
    activeBg: 'from-rose-600 via-red-600 to-rose-700',
    activeShadow: 'shadow-rose-600/30',
    dotClass: 'bg-rose-500',
    inactiveHover: 'hover:border-rose-300 hover:bg-rose-50/80 hover:text-rose-700',
  },
  {
    id: 'BCA',
    label: 'BCA',
    activeBg: 'from-violet-600 via-purple-600 to-violet-700',
    activeShadow: 'shadow-violet-600/30',
    dotClass: 'bg-violet-500',
    inactiveHover: 'hover:border-violet-300 hover:bg-violet-50/80 hover:text-violet-700',
  },
  {
    id: 'MCA',
    label: 'MCA',
    activeBg: 'from-cyan-600 via-sky-600 to-cyan-700',
    activeShadow: 'shadow-cyan-600/30',
    dotClass: 'bg-cyan-500',
    inactiveHover: 'hover:border-cyan-300 hover:bg-cyan-50/80 hover:text-cyan-700',
  },
  {
    id: 'Paramedical',
    label: 'Paramedical',
    activeBg: 'from-teal-600 via-emerald-500 to-teal-700',
    activeShadow: 'shadow-teal-600/30',
    dotClass: 'bg-teal-500',
    inactiveHover: 'hover:border-teal-300 hover:bg-teal-50/80 hover:text-teal-700',
  },
  {
    id: 'Pharmacy',
    label: 'Pharmacy',
    activeBg: 'from-pink-600 via-rose-500 to-pink-700',
    activeShadow: 'shadow-pink-600/30',
    dotClass: 'bg-pink-500',
    inactiveHover: 'hover:border-pink-300 hover:bg-pink-50/80 hover:text-pink-700',
  },
  {
    id: 'B.Com.',
    label: 'B.Com.',
    activeBg: 'from-amber-500 via-orange-500 to-amber-600',
    activeShadow: 'shadow-amber-500/30',
    dotClass: 'bg-amber-500',
    inactiveHover: 'hover:border-amber-300 hover:bg-amber-50/80 hover:text-amber-700',
  },
  {
    id: 'M.Com.',
    label: 'M.Com.',
    activeBg: 'from-orange-600 via-amber-600 to-orange-700',
    activeShadow: 'shadow-orange-600/30',
    dotClass: 'bg-orange-500',
    inactiveHover: 'hover:border-orange-300 hover:bg-orange-50/80 hover:text-orange-700',
  },
  {
    id: 'B.Sc.',
    label: 'B.Sc.',
    activeBg: 'from-indigo-600 via-blue-500 to-indigo-700',
    activeShadow: 'shadow-indigo-600/30',
    dotClass: 'bg-indigo-500',
    inactiveHover: 'hover:border-indigo-300 hover:bg-indigo-50/80 hover:text-indigo-700',
  },
  {
    id: 'Design',
    label: 'Design',
    activeBg: 'from-fuchsia-600 via-pink-500 to-fuchsia-700',
    activeShadow: 'shadow-fuchsia-600/30',
    dotClass: 'bg-fuchsia-500',
    inactiveHover: 'hover:border-fuchsia-300 hover:bg-fuchsia-50/80 hover:text-fuchsia-700',
  },
  {
    id: 'Law',
    label: 'Law',
    activeBg: 'from-red-600 via-orange-600 to-red-700',
    activeShadow: 'shadow-red-600/30',
    dotClass: 'bg-red-500',
    inactiveHover: 'hover:border-red-300 hover:bg-red-50/80 hover:text-red-700',
  },
] as const;

type SearchedCourseTab = (typeof SEARCHED_COURSE_TABS)[number]['id'];

const HOME_FAQS: ReadonlyArray<{ question: string; answer: string; link?: { to: string; label: string } }> = [
  {
    question: 'Which college has the highest package in Indore?',
    answer: 'Among national institutes, IIT Indore leads with reported highest packages up to INR 1.37 Crore (average INR 23.91 LPA), followed by IIM Indore with up to INR 82.54 LPA (average INR 27.27 LPA). Among regional engineering and private universities, IET-DAVV (up to INR 62.00 LPA), Medi-Caps University (up to INR 48.00 LPA), SVVV (up to INR 47.00 LPA), and SGSITS (up to INR 44.50 LPA) report top campus offers.'
  },
  {
    question: 'What is the difference between government and private colleges?',
    answer: 'Government colleges (such as IIT Indore, IIM Indore, SGSITS, IET-DAVV, and Holkar Science College) offer lower tuition fees, strong alumni networks, and strictly entrance/merit-based seats. Private colleges and universities (such as Medi-Caps, Acropolis, Symbiosis, NMIMS, and PIMR) generally have higher fees, modern infrastructure, industry-aligned curricula, and dedicated placement cells.'
  },
  {
    question: 'Which is the best engineering college in Indore?',
    answer: 'IIT Indore is the top-ranked national engineering institute (via JEE Advanced). For admission through JEE Main and MP DTE counseling, SGSITS Indore and IET-DAVV are the leading government/autonomous choices, while Acropolis Institute of Technology & Research, Medi-Caps University, IPS Academy, and SVVV are top private options.',
    link: {
      to: '/explore/engineering',
      label: 'Explore the Top Engineering Colleges in Indore'
    }
  },
  {
    question: 'Which is the best MBA college in Indore?',
    answer: 'IIM Indore is the premier management institute in Indore (via CAT). For strong ROI in the university category, IMS-DAVV and IIPS-DAVV are top picks, while PIMR (Prestige Institute of Management & Research), NMIMS Indore, Jaipuria Institute of Management, and IPS Academy (IBMR) are leading private MBA choices.',
    link: {
      to: '/explore/mba',
      label: 'Explore the Top MBA Colleges in Indore'
    }
  },
  {
    question: 'What is the JEE Main exam pattern, and how can I prepare for it?',
    answer: 'JEE Main Paper 1 (B.Tech/B.E.) is a 3-hour computer-based test for 300 marks with 75 questions across Physics, Chemistry, and Mathematics (20 MCQs and 5 numerical questions per subject; +4 for correct and -1 for incorrect). Build strong NCERT fundamentals, solve previous years’ question papers, take regular timed mock tests, and revise weak topics consistently.'
  },
  {
    question: 'How can I prepare for CUET and get admission to a good college?',
    answer: 'CUET UG evaluates Language, Class 12 NCERT-based Domain Subjects, and a General Test depending on the course and university (including DAVV Indore programs). Focus on thorough NCERT revision for domain papers, daily reading comprehension and vocabulary, quantitative/logical reasoning practice, and timed mock tests before university counseling.'
  },
  {
    question: 'What scholarships are available for students in colleges across Indore?',
    answer: 'Students in Indore can apply for Madhya Pradesh government schemes like Mukhyamantri Medhavi Vidyarthi Yojana (MMVY), Post-Matric Scholarships (SC/ST/OBC), and Gaon Ki Beti / Pratibha Kiran via the MP Scholarship Portal, central schemes on the National Scholarship Portal (NSP), plus merit and entrance-based fee waivers offered by individual colleges.'
  },
  {
    question: 'What are the eligibility criteria for B.Tech and MBA admission in Indore?',
    answer: 'For B.Tech, candidates typically need 10+2 with Physics, Chemistry, and Mathematics (at least 45% aggregate, 40% for reserved categories) plus a valid JEE Main score for MP DTE counseling (or JEE Advanced for IIT Indore). For MBA, candidates need a bachelor’s degree with at least 50% marks (45% for reserved categories) and a valid CAT, CMAT, MAT, XAT, or NMAT score depending on the institute.'
  }
];

interface HomeProps {
  setActiveTab: (tab: 'home' | 'explore' | 'register' | 'dashboard' | 'browse-campus' | 'blogs' | 'about' | 'careers' | 'contact' | 'college-portal' | 'admin-panel') => void;
  setInstituteTypeFilter: (type: 'all' | 'school' | 'college') => void;
  setSelectedCategory: (cat: string) => void;
  setSelectedBoard: (board: string) => void;
  setSelectedLocation: (loc: string) => void;
  setSearchQuery: (query: string) => void;
  onOpenCounseling: () => void;
  setSelectedStream?: (stream: string | null) => void;
  maxFee?: number;
  setMaxFee?: (fee: number) => void;
  onViewCollegeDetail?: (inst: Institute) => void;
  onViewLocality?: (locality: string) => void;
}

export default function Home({
  setActiveTab,
  setInstituteTypeFilter,
  setSelectedCategory,
  setSelectedBoard,
  setSelectedLocation,
  setSearchQuery,
  onOpenCounseling,
  setSelectedStream,
  maxFee,
  setMaxFee,
  onViewCollegeDetail,
  onViewLocality
}: HomeProps) {
  // CarDekho style Searched Colleges tab state
  const [activeSearchedTab, setActiveSearchedTab] = useState<SearchedCourseTab>('Engineering');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Hero Background (Keeping only bg2 for now; video will be added later)
  const heroBackgrounds = [
    {
      id: 'bg2',
      title: 'Modern University & Engineering Grounds',
      src: '/bg2.jpeg'
    }
  ];

  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  const dynamicDisciplines = useMemo(() => [
    'Engineering',
    'Management',
    'Science',
    'Pharmacy',
    'Law'
  ], []);

  const [currentDisciplineIndex, setCurrentDisciplineIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const ratingHeadingOptions = useMemo(() => ({
    google: 'According to Google Rating',
    indore: 'According to Indore Colleges Rating'
  }), []);

  const [googleHeading, setGoogleHeading] = useState('');
  const [indoreHeading, setIndoreHeading] = useState('');
  const [isGoogleDeleting, setIsGoogleDeleting] = useState(false);
  const [isIndoreDeleting, setIsIndoreDeleting] = useState(false);

  useEffect(() => {
    const currentWord = dynamicDisciplines[currentDisciplineIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting) {
      if (typedText.length < currentWord.length) {
        timeout = setTimeout(() => {
          setTypedText(currentWord.slice(0, typedText.length + 1));
        }, 90);
      } else {
        timeout = setTimeout(() => {
          setIsDeleting(true);
        }, 1800);
      }
    } else {
      if (typedText.length > 0) {
        timeout = setTimeout(() => {
          setTypedText(currentWord.slice(0, typedText.length - 1));
        }, 45);
      } else {
        setIsDeleting(false);
        setCurrentDisciplineIndex((prev) => (prev + 1) % dynamicDisciplines.length);
      }
    }

    return () => clearTimeout(timeout);
  }, [typedText, isDeleting, currentDisciplineIndex, dynamicDisciplines]);

  useEffect(() => {
    const currentText = ratingHeadingOptions.google;
    let timeout: ReturnType<typeof setTimeout>;

    if (!isGoogleDeleting) {
      if (googleHeading.length < currentText.length) {
        timeout = setTimeout(() => {
          setGoogleHeading(currentText.slice(0, googleHeading.length + 1));
        }, 35);
      } else {
        timeout = setTimeout(() => {
          setIsGoogleDeleting(true);
        }, 1800);
      }
    } else {
      if (googleHeading.length > 0) {
        timeout = setTimeout(() => {
          setGoogleHeading(currentText.slice(0, googleHeading.length - 1));
        }, 20);
      } else {
        setIsGoogleDeleting(false);
      }
    }

    return () => clearTimeout(timeout);
  }, [googleHeading, isGoogleDeleting, ratingHeadingOptions.google]);

  useEffect(() => {
    const currentText = ratingHeadingOptions.indore;
    let timeout: ReturnType<typeof setTimeout>;

    if (!isIndoreDeleting) {
      if (indoreHeading.length < currentText.length) {
        timeout = setTimeout(() => {
          setIndoreHeading(currentText.slice(0, indoreHeading.length + 1));
        }, 35);
      } else {
        timeout = setTimeout(() => {
          setIsIndoreDeleting(true);
        }, 1800);
      }
    } else {
      if (indoreHeading.length > 0) {
        timeout = setTimeout(() => {
          setIndoreHeading(currentText.slice(0, indoreHeading.length - 1));
        }, 20);
      } else {
        setIsIndoreDeleting(false);
      }
    }

    return () => clearTimeout(timeout);
  }, [indoreHeading, isIndoreDeleting, ratingHeadingOptions.indore]);

  // Auto-slide transition if multiple backgrounds exist
  useEffect(() => {
    if (heroBackgrounds.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % heroBackgrounds.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [heroBackgrounds.length]);

  // Schedule a Meeting Form State
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formQuery, setFormQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [moreCollegesName, setMoreCollegesName] = useState('');
  const [moreCollegesPhone, setMoreCollegesPhone] = useState('');
  const [moreCollegesAlternatePhone, setMoreCollegesAlternatePhone] = useState('');
  const [moreCollegesEmail, setMoreCollegesEmail] = useState('');
  const [moreCollegesSubmitting, setMoreCollegesSubmitting] = useState(false);
  const [moreCollegesSubmitted, setMoreCollegesSubmitted] = useState(false);
  const [moreCollegesError, setMoreCollegesError] = useState('');

  // Review filter state
  const [reviewFilter, setReviewFilter] = useState<'all' | 'students' | 'parents'>('all');

  const handleLocalityClick = (locality: string, event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    setInstituteTypeFilter('college');
    setSelectedCategory('All');
    setSelectedBoard('All');
    setSelectedLocation(locality);
    setSearchQuery('');
    if (onViewLocality) {
      event.preventDefault();
      onViewLocality(locality);
      return;
    }
    setActiveTab('explore');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPhone) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          phone: formPhone,
          email: formEmail || '',
          query: formQuery || 'General Home Consultation'
        })
      });
      if (res.ok) {
        setIsSuccess(true);
        setFormName('');
        setFormPhone('');
        setFormEmail('');
        setFormQuery('');
        setTimeout(() => setIsSuccess(false), 5000);
      }
    } catch (err) {
      console.error('Error scheduling consultation:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMoreCollegesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMoreCollegesSubmitting(true);
    setMoreCollegesError('');

    try {
      const response = await fetch('/api/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: moreCollegesName.trim(),
          phone: moreCollegesPhone.trim(),
          alternatePhone: moreCollegesAlternatePhone.trim(),
          email: moreCollegesEmail.trim(),
          query: `More information requested about ${activeSearchedTab} colleges.`
        })
      });

      if (!response.ok) {
        throw new Error('Unable to submit the information request.');
      }

      setMoreCollegesSubmitted(true);
      setMoreCollegesName('');
      setMoreCollegesPhone('');
      setMoreCollegesAlternatePhone('');
      setMoreCollegesEmail('');
    } catch (error) {
      console.error('Error submitting college information request:', error);
      setMoreCollegesError('Unable to submit your request. Please try again.');
    } finally {
      setMoreCollegesSubmitting(false);
    }
  };

  const handleExploreMoreColleges = () => {
    setInstituteTypeFilter('college');
    setSelectedCategory(activeSearchedTab);
    setActiveTab('explore');
  };

  // Reviews Data
  interface ReviewItem {
    name: string;
    role: string;
    type: 'student' | 'parent';
    college: string;
    course: string;
    location: string;
    comment: string;
    rating: number;
    avatar: string;
    avatarBg: string;
    date: string;
    tag: string;
  }

  const REVIEWS: ReviewItem[] = [
    {
      name: 'Dr. Vivek Agrawal',
      role: 'Parent',
      type: 'parent',
      college: 'SGSITS Indore',
      course: 'B.Tech Computer Science',
      location: 'Vijay Nagar, Indore',
      comment: 'Indore Colleges counselor guided us as an unbiased partner. They helped us cut through complex MP DTE cutoffs, seat allocations, and verified placement statistics between SGSITS and DAVV. Best counseling service in the city!',
      rating: 5,
      avatar: 'VA',
      avatarBg: 'bg-blue-600 text-white',
      date: 'Aug 2024',
      tag: 'Verified Admission'
    },
    {
      name: 'Priya Sharma',
      role: 'Student',
      type: 'student',
      college: 'IMS DAVV',
      course: 'MBA Financial Administration',
      location: 'Palasia, Indore',
      comment: 'I was very confused between private MBA colleges and DAVV CET counseling. The advisor gave me a head-to-head comparison of ROI, average package reality, and alumni networks. Saved our family substantial fee money!',
      rating: 5,
      avatar: 'PS',
      avatarBg: 'bg-emerald-600 text-white',
      date: 'July 2024',
      tag: 'Direct Counseling'
    },
    {
      name: 'Rajesh & Sunita Malviya',
      role: 'Parents',
      type: 'parent',
      college: 'Medi-Caps University',
      course: 'B.Tech IT (Cloud Computing)',
      location: 'Annapurna Road, Indore',
      comment: 'As parents, safety, campus discipline, and actual placement records were our top priorities. The Indore Colleges team arranged our direct campus visit, explained the hostel fee split clearly, and assisted throughout admission.',
      rating: 5,
      avatar: 'RM',
      avatarBg: 'bg-amber-600 text-white',
      date: 'June 2024',
      tag: 'Parent Recommendation'
    },
    {
      name: 'Ankita Chhabra',
      role: 'Parent',
      type: 'parent',
      college: 'PIMR Indore',
      course: 'MBA International Business',
      location: 'Scheme No. 54, Indore',
      comment: 'Excellent, personal college matches. Their quick comparative list of top business schools near Vijay Nagar made our decision extremely stress-free. Direct callbacks were prompt and completely transparent.',
      rating: 5,
      avatar: 'AC',
      avatarBg: 'bg-purple-600 text-white',
      date: 'Sep 2024',
      tag: 'Verified Admission'
    },
    {
      name: 'Rohan Joshi',
      role: 'Student',
      type: 'student',
      college: 'IET DAVV',
      course: 'B.Tech Information Technology',
      location: 'Rau, Indore',
      comment: 'Got unbiased clarity on JEE Main rank cutoffs for MP DTE rounds. They didn’t push any sponsored colleges like other agents do. Guided me honestly to wait for internal sliding and I bagged IET IT!',
      rating: 5,
      avatar: 'RJ',
      avatarBg: 'bg-sky-600 text-white',
      date: 'Aug 2024',
      tag: 'DTE Seat Guidance'
    },
    {
      name: 'Meenakshi Patidar',
      role: 'Parent',
      type: 'parent',
      college: 'Renaissance College',
      course: 'BBA Foreign Trade',
      location: 'Bhawarkua, Indore',
      comment: 'My daughter wanted a management course with strong international certification options. The team explained the curriculum difference between general BBA and specialized courses. Highly trustworthy team.',
      rating: 5,
      avatar: 'MP',
      avatarBg: 'bg-rose-600 text-white',
      date: 'July 2024',
      tag: 'Curriculum Guidance'
    },
    {
      name: 'Aman Khan',
      role: 'Student',
      type: 'student',
      college: 'Softvision College',
      course: 'BCA (Data Science & AI)',
      location: 'Bengali Square, Indore',
      comment: 'The fee transparency tool on this platform was super useful. They helped me compare lab facilities and faculty credentials across top BCA colleges in Indore before locking my seat.',
      rating: 5,
      avatar: 'AK',
      avatarBg: 'bg-indigo-600 text-white',
      date: 'June 2024',
      tag: 'Verified Student'
    },
    {
      name: 'Devendra Singh Rathore',
      role: 'Parent',
      type: 'parent',
      college: 'Indore Institute of Law',
      course: 'BA LLB (Hons)',
      location: 'Rajendra Nagar, Indore',
      comment: 'Finding the right law college in Central India was challenging until we consulted Indore Colleges. They broke down the moot court exposure, faculty experience, and internship support realistically.',
      rating: 5,
      avatar: 'DR',
      avatarBg: 'bg-teal-600 text-white',
      date: 'May 2024',
      tag: 'Law Counseling'
    },
    {
      name: 'Sanya Verma',
      role: 'Student',
      type: 'student',
      college: 'Symbiosis University (SUAS)',
      course: 'B.Des (User Experience)',
      location: 'Super Corridor, Indore',
      comment: 'I was looking for practical, skill-oriented design education in Indore. The advisor explained SUAS practical lab setup, industry tie-ups, and portfolio entrance criteria. Absolutely seamless experience!',
      rating: 5,
      avatar: 'SV',
      avatarBg: 'bg-fuchsia-600 text-white',
      date: 'Aug 2024',
      tag: 'Skill Degree'
    },
    {
      name: 'Harshvardhan Tiwari',
      role: 'Student',
      type: 'student',
      college: 'Acropolis Institute (AITR)',
      course: 'B.Tech CSE (AI & ML)',
      location: 'Bypass Road, Indore',
      comment: 'The counselor cleared all my doubts regarding bus transport, lab infrastructure, and TCS/Cognizant placement track record at Acropolis. Got admission support without running around.',
      rating: 5,
      avatar: 'HT',
      avatarBg: 'bg-cyan-700 text-white',
      date: 'July 2024',
      tag: 'Direct Admission'
    }
  ];

  const LOCALITIES = INDORE_LOCALITY_GROUPS;
  return (
    <div id="home_view" className="w-full bg-white font-sans overflow-hidden">
      
      {/* 1. HERO BANNER SECTION (INDORE COLLEGES PURPOSE) */}
      <section className="relative pt-5 pb-10 sm:pt-7 sm:pb-14 md:pt-8 md:pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-gray-150 flex flex-col justify-center items-center bg-white">
        {/* Keep the existing carousel on larger screens and use the supplied portrait artwork on mobile. */}
        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none">
          {heroBackgrounds.map((bg, idx) => {
            const isSelected = idx === currentBgIndex;
            return (
              <motion.img 
                key={bg.id}
                src={bg.src} 
                alt="Indore Colleges" 
                referrerPolicy="no-referrer"
                initial={{ opacity: 0 }}
                animate={{ 
                  opacity: isSelected ? 1 : 0,
                  scale: isSelected ? 1 : 1.02
                }}
                transition={{ duration: 1.0, ease: [0.4, 0, 0.2, 1] }}
                className="absolute inset-0 hidden h-full w-full object-cover object-center md:block"
              />
            );
          })}
          <div
            className="absolute inset-x-0 top-0 h-full bg-top bg-no-repeat md:hidden"
            style={{
              backgroundImage: "url('/indore-college-mobile-bg.png')",
              backgroundSize: '100% auto'
            }}
          />
          <div className="absolute -top-24 -right-24 hidden h-96 w-96 rounded-full bg-red-600/10 blur-3xl pointer-events-none md:block" />
          <div className="absolute -bottom-24 -left-24 hidden h-96 w-96 rounded-full bg-amber-600/10 blur-3xl pointer-events-none md:block" />
        </div>

        <div className="mx-auto max-w-5xl w-full relative z-10 text-center flex flex-col items-center justify-center -mt-2 sm:-mt-3 md:-mt-4">
          <motion.h1
            initial={{ opacity: 1, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] font-black text-black tracking-tight leading-[1.28] font-outfit max-w-5xl mx-auto text-center"
          >
            <span>Find the best colleges of Indore</span>
            <span className="block mt-1 sm:mt-1.5">
              with{' '}
              <span 
                className="inline-block px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-lg text-white shadow-md mx-1"
                style={{ backgroundColor: 'rgba(246, 103, 16, 1)' }}
              >
                Indore colleges
              </span>{' '}
              for
            </span>
            <span className="mt-2 sm:mt-2.5 text-xl sm:text-3xl md:text-4xl lg:text-[40px] font-extrabold tracking-normal min-h-[44px] sm:min-h-[50px] flex items-center justify-center">
              <span 
                style={{ color: 'rgba(246, 103, 16, 1)', textShadow: 'none' }}
              >
                {typedText}
              </span>
              <span 
                className="inline-block w-[3px] sm:w-[3.5px] h-6 sm:h-8 md:h-9 ml-1.5 rounded-full animate-pulse" 
                style={{ backgroundColor: 'rgba(246, 103, 16, 1)' }}
              />
            </span>
          </motion.h1>

          {/* Leave room for the artwork's centered logo on mobile. */}
          <div className="h-[70vw] w-full pointer-events-none md:h-36 lg:h-40" aria-hidden="true" />

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-3 pt-5 mx-auto"
          >
            <Link
              to="/explore"
              onClick={() => {
                setInstituteTypeFilter('college');
                setSelectedCategory('All');
                setSelectedBoard('All');
                setSelectedLocation('All');
                setSearchQuery('');
              }}
              className="inline-flex bg-white hover:bg-gray-100 active:scale-95 text-gray-900 font-extrabold px-6 py-3 rounded-xl transition-all duration-200 shadow-xl text-xs sm:text-sm tracking-wider uppercase items-center gap-2 cursor-pointer"
            >
              Explore Top Colleges
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <motion.button
              type="button"
              onClick={onOpenCounseling}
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
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.95 }}
              className="relative inline-flex bg-red-600 hover:bg-red-500 text-white font-extrabold px-6 py-3 rounded-xl transition-colors duration-200 text-xs sm:text-sm tracking-wider uppercase items-center gap-2 cursor-pointer backdrop-blur-sm ring-2 ring-red-400/50"
            >
              <PhoneCall className="h-4 w-4 animate-bounce" />
              <span>Get Free Counselling</span>
            </motion.button>
          </motion.div>

          {/* Quick Platform Stats */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="pt-5 mt-5 border-t border-white/20 grid grid-cols-3 gap-4 sm:gap-8 max-w-md w-full mx-auto text-center"
          >
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-black text-black font-outfit">50+</div>
              <div className="text-[11px] sm:text-xs text-gray-700 font-medium mt-0.5">Indore Institutes</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-black text-black font-outfit">10,000+</div>
              <div className="text-[11px] sm:text-xs text-gray-700 font-medium mt-0.5">Students Counselled</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-black text-black font-outfit">100%</div>
              <div className="text-[11px] sm:text-xs text-gray-700 font-medium mt-0.5">Free Guidance</div>
            </div>
          </motion.div>
        </div>
      </section>

      <IntroVideoSection />

      {/* 2. THE MOST SEARCHED COLLEGES SECTION (CARDEKHO-STYLE DYNAMIC TABS) */}
      <section className="py-10 sm:py-12 bg-white border-y border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="border-b border-gray-200 pb-6 mb-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight font-outfit mb-8 sm:mb-10 text-center">
              Choose Course & Search Best College in Indore
            </h2>
            
            {/* Horizontal Color-Animated Course Tabs */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 pb-1 px-1" role="tablist" aria-label="Course categories">
              {SEARCHED_COURSE_TABS.map((tab) => {
                const isActive = activeSearchedTab === tab.id;
                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    onClick={() => {
                      setActiveSearchedTab(tab.id);
                      setMoreCollegesSubmitted(false);
                      setMoreCollegesError('');
                    }}
                    className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors duration-200 ${
                      isActive
                        ? 'text-white font-extrabold'
                        : `border border-gray-200 bg-white text-gray-600 shadow-2xs ${tab.inactiveHover}`
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeCourseTabPill"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className={`absolute inset-0 rounded-full bg-gradient-to-r ${tab.activeBg} shadow-md ${tab.activeShadow}`}
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={`relative z-10 h-2 w-2 rounded-full transition-colors duration-200 ${
                        isActive ? 'bg-white animate-pulse' : tab.dotClass
                      }`}
                    />
                    <span className="relative z-10">{tab.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* College Cards Grid / Split into Google Rating & Indore Colleges Rating categories */}
          {(() => {
            // Category 01: Top 10 by Google Ratings & Search Reviews
            const GOOGLE_LISTS_BY_TAB: Record<SearchedCourseTab, string[]> = {
              'Engineering': [
                'sgsits',
                'iet-davv',
                'acropolis',
                'medi-caps-university',
                'iist-indore',
                'ips-engineering',
                'skitm-indore',
                'sage-university',
                'nmims-stme',
                'malwa-group-of-institutes'
              ],
              'BBA': [
                'pimr',
                'nmims-indore',
                'symbiosis-university',
                'ims-davv',
                'ips-ibmr',
                'sage-university',
                'svvv-indore',
                'medi-caps-university',
                'malwa-group-of-institutes',
                'jaipuria-indore'
              ],
              'MBA': [
                'ims-davv',
                'iips-davv',
                'jaipuria-indore',
                'pimr',
                'nmims-indore',
                'ips-ibmr',
                'medi-caps-university',
                'sage-university',
                'acropolis',
                'malwa-group-of-institutes'
              ],
              'BCA': [
                'pimr',
                'sage-university',
                'davv',
                'holkar-science',
                'medi-caps-university',
                'acropolis',
                'chameli-devi',
                'oriental-university',
                'arihant-college',
                'christian-eminent'
              ],
              'MCA': [
                'davv',
                'sgsits',
                'ips-engineering',
                'medi-caps-university',
                'sage-university',
                'acropolis',
                'svim-indore',
                'mrsc-indore',
                'astral-institute',
                'indore-mahavidyalaya'
              ],
              'Paramedical': [
                'saims',
                'mgm-allied-health-sciences',
                'lnct-vidyapeeth-university',
                'svvv-indore',
                'malwanchal-university',
                'renaissance-university',
                'vikrant-group-of-institutions',
                'medi-caps-university',
                'malwa-institute-of-medicine',
                'pratyansh-college-of-nursing-paramedical'
              ],
              'Pharmacy': [
                'davv',
                'sgsits',
                'indore-institute-of-pharmacy',
                'smriti-college-of-pharmacy',
                'sage-university',
                'medi-caps-university',
                'sri-aurobindo-institute-of-pharmacy',
                'acropolis-institute-of-pharmacy',
                'modern-institute-of-pharmaceutical-sciences',
                'oriental-university'
              ],
              'B.Com.': [
                'pimr',
                'ips-ibmr',
                'sage-university',
                'davv',
                'nmims-indore',
                'medi-caps-university',
                'chameli-devi',
                'renaissance-college',
                'christian-eminent',
                'pioneer-institute'
              ],
              'M.Com.': [
                'davv',
                'ips-ibmr',
                'christian-eminent',
                'scmkvm-indore',
                'acropolis',
                'svvv-indore',
                'radiant-institute',
                'gacc-indore',
                'softvision-college',
                'st-paul-institute-indore'
              ],
              'B.Sc.': ['ips-engineering', 'sage-university', 'davv', 'medi-caps-university', 'chameli-devi', 'svim-indore', 'gacc-indore', 'symbiosis-university', 'malwa-group-of-institutes', 'oriental-university'],
              'Design': ['sage-university', 'davv', 'renaissance-college', 'oriental-university', 'symbiosis-university', 'sri-aurobindo-institute-of-technology', 'ips-engineering', 'iet-davv', 'svvv-indore'],
              'Law': [
                'iil-indore',
                'davv',
                'pimr',
                'nmims-law',
                'medi-caps-university',
                'sage-university',
                'renaissance-university',
                'oriental-university',
                'skitm-indore'
              ]
            };

            // Category 02: Top 10 evaluated by Indore Colleges Academic & Placement Merit
            const INDORE_LISTS_BY_TAB: Record<SearchedCourseTab, string[]> = {
              'Engineering': ['iist-indore', 'acropolis', 'medi-caps-university', 'skitm-indore', 'malwa-group-of-institutes', 'lncts-indore', 'symbiosis-university', 'chameli-devi', 'piemr-indore', 'sri-aurobindo-institute-of-technology'],
              'BBA': ['symbiosis-university', 'nmims-indore', 'pimr', 'malwa-group-of-institutes', 'acropolis', 'sage-university', 'ims-davv', 'jaipuria-indore', 'ips-ibmr'],
              'MBA': ['symbiosis-university', 'nmims-indore', 'pimr', 'malwa-group-of-institutes', 'acropolis', 'sage-university', 'ims-davv', 'jaipuria-indore', 'ips-ibmr'],
              'BCA': ['holkar-science', 'acropolis', 'medi-caps-university', 'softvision-college', 'sage-university', 'pioneer-institute', 'christian-eminent', 'gacc-indore', 'apj-kalam-univ', 'svvv-indore'],
              'MCA': ['sgsits', 'acropolis', 'medi-caps-university', 'iips-davv', 'davv', 'svim-indore', 'sage-university', 'chameli-devi', 'oriental-university', 'gujarati-professional'],
              'Paramedical': ['mgm-medical', 'saims', 'index-medical', 'shubhdeep-ayurved', 'sri-aurobindo-institute-of-technology', 'holkar-science', 'sage-university', 'oriental-university', 'malwa-group-of-institutes', 'apj-kalam-univ'],
              'Pharmacy': ['sgsits', 'davv', 'nmims-indore', 'medi-caps-university', 'malwa-group-of-institutes', 'skitm-indore', 'sage-university', 'chameli-devi', 'oriental-university', 'apj-kalam-univ'],
              'B.Com.': ['gacc-indore', 'pimr', 'renaissance-college', 'iips-davv', 'nmims-indore', 'softvision-college', 'pioneer-institute', 'christian-eminent', 'medi-caps-university', 'svvv-indore'],
              'M.Com.': ['davv', 'gacc-indore', 'ips-ibmr', 'christian-eminent', 'acropolis', 'svvv-indore', 'softvision-college', 'radiant-institute', 'scmkvm-indore', 'st-paul-institute-indore'],
              'B.Sc.': ['holkar-science', 'symbiosis-university', 'medi-caps-university', 'softvision-college', 'prestige-university', 'sage-university', 'christian-eminent', 'pioneer-institute', 'svvv-indore', 'malwa-group-of-institutes'],
              'Design': ['symbiosis-university', 'cindrebay-design', 'sgsits', 'svvv-indore', 'iet-davv', 'piemr-indore', 'sri-aurobindo-institute-of-technology', 'gsb-indore', 'madrid-software'],
              'Law': ['davv', 'nmims-law', 'symbiosis-university', 'pimr', 'renaissance-college', 'oriental-university', 'sage-university', 'acropolis']
            };

            const COLLEGE_NAME_FALLBACKS: Record<string, string> = {
              'svim-indore': 'Shri Vaishnav Institute of Management (SVIM)',
              'gsimr': 'Govindram Seksaria Institute of Management and Research (GSIMR)',
              'iips-davv': 'International Institute of Professional Studies (IIPS - DAVV)',
              'sri-aurobindo-institute-of-technology': 'Sri Aurobindo Institute of Technology (SAIT)',
              'mgm-allied-health-sciences': 'MGM Allied Health Sciences Institute (MAHSI)',
              'lnct-vidyapeeth-university': 'LNCT Vidyapeeth University (LN Paramedical College)',
              'malwanchal-university': 'Malwanchal University',
              'renaissance-university': 'Renaissance University',
              'vikrant-group-of-institutions': 'Vikrant Group of Institutions (VGI)',
              'malwa-institute-of-medicine': 'Malwa Institute of Medicine',
              'pratyansh-college-of-nursing-paramedical': 'Pratyansh College of Nursing & Paramedical'
            };

            // Specific Indore Colleges Rating scores per tab
            const INDORE_RATINGS_BY_TAB: Record<SearchedCourseTab, Record<string, number>> = {
              'Engineering': {
                'iet-davv': 4.9,
                'medi-caps-university': 4.8,
                'acropolis': 4.7,
                'sgsits': 4.6,
                'symbiosis-university': 4.5,
                'svvv-indore': 4.4
              },
              'BBA': {
                'pimr': 4.9,
                'ims-davv': 4.8,
                'symbiosis-university': 4.7,
                'medi-caps-university': 4.6,
                'sage-university': 4.5,
                'renaissance-college': 4.4
              },
              'MBA': {
                'iim-indore': 5.0,
                'ims-davv': 4.8,
                'jaipuria-indore': 4.7,
                'nmims-indore': 4.6,
                'pimr': 4.5,
                'ips-ibmr': 4.4
              },
              'BCA': {
                'holkar-science': 4.9,
                'acropolis': 4.8,
                'medi-caps-university': 4.7,
                'softvision-college': 4.6,
                'sage-university': 4.5,
                'pioneer-institute': 4.4
              },
              'MCA': {
                'sgsits': 4.9,
                'acropolis': 4.8,
                'medi-caps-university': 4.7,
                'iips-davv': 4.6,
                'davv': 4.5,
                'svim-indore': 4.4
              },
              'Paramedical': {
                'mgm-medical': 4.9,
                'saims': 4.8,
                'index-medical': 4.6,
                'shubhdeep-ayurved': 4.5,
                'sri-aurobindo-institute-of-technology': 4.4,
                'holkar-science': 4.3
              },
              'Pharmacy': {
                'sgsits': 4.9,
                'davv': 4.8,
                'nmims-indore': 4.7,
                'medi-caps-university': 4.6,
                'malwa-group-of-institutes': 4.5,
                'skitm-indore': 4.4
              },
              'B.Com.': {
                'gacc-indore': 4.9,
                'pimr': 4.8,
                'renaissance-college': 4.7,
                'iips-davv': 4.6,
                'nmims-indore': 4.5,
                'softvision-college': 4.4
              },
              'M.Com.': {
                'davv': 4.9,
                'gacc-indore': 4.8,
                'ips-ibmr': 4.7,
                'christian-eminent': 4.6,
                'acropolis': 4.5,
                'softvision-college': 4.4
              },
              'B.Sc.': {
                'holkar-science': 4.9,
                'symbiosis-university': 4.8,
                'medi-caps-university': 4.7,
                'softvision-college': 4.6,
                'prestige-university': 4.5,
                'sage-university': 4.4
              },
              'Design': {
                'iit-indore': 4.9,
                'symbiosis-university': 4.8,
                'cindrebay-design': 4.7,
                'sgsits': 4.6,
                'svvv-indore': 4.5,
                'iet-davv': 4.4
              },
              'Law': {
                'iil-indore': 4.9,
                'davv': 4.8,
                'nmims-law': 4.7,
                'symbiosis-university': 4.6,
                'pimr': 4.4,
                'renaissance-college': 4.3
              }
            };

            const formatFee = (fee: number) => {
              if (!fee || fee === 0) return 'Varies';
              if (fee >= 100000) {
                return `₹${(fee / 100000).toFixed(2).replace(/\.?0+$/, '')} Lakh*`;
              }
              return `₹${fee.toLocaleString('en-IN')}*`;
            };

            interface GoogleMeta {
              rating: number;
              reviewsCount: string;
              quote?: string;
            }

            // Real Google Ratings & Review Counts (provided from Google Maps & Search)
            const GOOGLE_COLLEGE_META: Record<string, GoogleMeta> = {
              // Engineering Colleges
              'sgsits': {
                rating: 4.4,
                reviewsCount: '1.1K',
                quote: '... an engineering college specially famous for b.tech and m.tech...'
              },
              'iist-indore': {
                rating: 4.4,
                reviewsCount: '968',
                quote: 'One of the best Engineering, Management and Pharmacy College'
              },
              'iet-davv': {
                rating: 4.3,
                reviewsCount: '377',
                quote: 'Good facilities and advanced labs are there .'
              },
              'piemr-indore': {
                rating: 4.0,
                reviewsCount: '812',
                quote: 'College are very nice, faculty are very good'
              },
              'patel-college': {
                rating: 4.0,
                reviewsCount: '503',
                quote: '⭐ Advanced labs, supportive faculty, top placements.'
              },
              'ips-engineering': {
                rating: 4.0,
                reviewsCount: '1.1K',
                quote: 'This college truly offers a commendable environment for...'
              },
              // BBA Colleges (from Google Reviews)
              'softvision-college': {
                rating: 4.6,
                reviewsCount: '1.2K',
                quote: 'Best college in Indore & they provide extra certificate course 🤩'
              },
              'alexia-college': {
                rating: 4.5,
                reviewsCount: '402',
                quote: 'Best college Low fee All subjects'
              },
              'gacc-indore': {
                rating: 4.1,
                reviewsCount: '1.4K',
                quote: 'all teachers are experienced and supportive.'
              },
              'renaissance-college': {
                rating: 4.0,
                reviewsCount: '615',
                quote: 'Supportive teachers, friendly environment, and good academic...'
              },
              'pimr': {
                rating: 4.0,
                reviewsCount: '531',
                quote: 'Very helpful faculty college very nice'
              },
              'radiant-institute': {
                rating: 3.8,
                reviewsCount: '512',
                quote: 'Nice college, nice infrastructure, nice faculty'
              },
              // BCA & MBA Colleges
              'pioneer-institute': {
                rating: 4.4,
                reviewsCount: '370',
                quote: 'Suitable for affordable education and professional mentorship.'
              },
              'christian-eminent': {
                rating: 4.3,
                reviewsCount: '379',
                quote: 'Suitable for affordable education and average students.'
              },
              'holkar-science': {
                rating: 4.2,
                reviewsCount: '2.2K',
                quote: 'Best college for science stream, The college have various courses.'
              },
              'jaipuria-indore': {
                rating: 4.5,
                reviewsCount: '415',
                quote: 'The placements are excellent.'
              },
              'ims-davv': {
                rating: 4.3,
                reviewsCount: '319',
                quote: 'Great management institute, One of the best ranked amongst top 30'
              },
              'gujarati-professional': {
                rating: 3.9,
                reviewsCount: '244',
                quote: 'Disciplined academic environment and supportive faculty'
              },
              // Other categories
              'iil-indore': { 
                rating: 4.5, 
                reviewsCount: '1.2K',
                quote: 'Top law college in Central India with great moot courts'
              },
              'iim-indore': { rating: 4.8, reviewsCount: '3.2K', quote: 'India’s premier IIM campus with world-class faculty' },
              'mgm-medical': { rating: 4.6, reviewsCount: '1.4K', quote: 'Top government medical college in MP with MY Hospital' },
              'cindrebay-design': { rating: 4.6, reviewsCount: '280', quote: 'Comprehensive design studio & practical interior courses' },
              'nmims-law': { rating: 4.5, reviewsCount: '410', quote: 'Excellent corporate law faculty and modern moot court' },
              'saims': { rating: 4.4, reviewsCount: '1.2K', quote: 'Sprawling super-speciality medical university campus' },
              'prestige-university': { rating: 4.3, reviewsCount: '320', quote: 'World-class infrastructure and innovative courses' },
              'davv': { rating: 4.3, reviewsCount: '2.1K', quote: 'Historic university departments and wide academic scope' },
              'index-medical': { rating: 4.2, reviewsCount: '760', quote: 'High clinical exposure and multi-speciality hospital' },
              'shubhdeep-ayurved': { rating: 4.1, reviewsCount: '290', quote: 'Serene campus with recognized Ayurvedic hospital' },
              'acropolis': { rating: 3.9, reviewsCount: '1.5K', quote: 'Good placement records in central India for CS and IT' },
              'medi-caps-university': { rating: 3.9, reviewsCount: '1.8K', quote: 'Vibrant university campus with active tech clubs' },
              'symbiosis-university': { rating: 3.9, reviewsCount: '540', quote: 'German model skill-based university with advanced labs' },
              'nmims-stme': { rating: 3.9, reviewsCount: '380' },
              'sage-university': { rating: 3.8, reviewsCount: '920', quote: 'Modern university with high-tech campus infrastructure' },
              'chameli-devi': { rating: 3.8, reviewsCount: '850' },
              'svvv-indore': { rating: 3.8, reviewsCount: '1.1K' },
              'ips-ibmr': { rating: 3.9, reviewsCount: '780' },
              'oriental-university': { rating: 3.8, reviewsCount: '690' },
              'malwa-group-of-institutes': { rating: 3.7, reviewsCount: '420' },
              'apj-kalam-univ': { rating: 3.7, reviewsCount: '350' }
            };

            const getGoogleRating = (college: Institute): number => {
              if (GOOGLE_COLLEGE_META[college.id]?.rating !== undefined) {
                return GOOGLE_COLLEGE_META[college.id].rating;
              }
              if (college.googleRating !== undefined) return college.googleRating;
              return college.rating || 4.1;
            };

            const getIndoreRating = (college: Institute): number => {
              const tabRatings = INDORE_RATINGS_BY_TAB[activeSearchedTab];
              if (tabRatings && tabRatings[college.id] !== undefined) {
                return tabRatings[college.id];
              }
              if (college.indoreRating !== undefined) return college.indoreRating;
              return Math.min(4.9, Math.max(4.0, (college.rating || 4.2) + 0.2));
            };

            const googleIds = GOOGLE_LISTS_BY_TAB[activeSearchedTab] || [];
            const googleCollegeMatches = googleIds
              .flatMap(id => {
                const institute = INDORE_INSTITUTES.find(inst => inst.id === id);
                const name = institute?.name || COLLEGE_NAME_FALLBACKS[id];
                return name ? [{ id, name, institute }] : [];
              });
            const googleColleges = googleCollegeMatches.slice(0, 10);

            const indoreIds = INDORE_LISTS_BY_TAB[activeSearchedTab] || [];
            const indoreCollegeMatches = indoreIds
              .flatMap(id => {
                const institute = INDORE_INSTITUTES.find(inst => inst.id === id);
                const name = institute?.name || COLLEGE_NAME_FALLBACKS[id];
                return name ? [{ id, name, institute }] : [];
              });
            const indoreColleges = (activeSearchedTab === 'Engineering' || activeSearchedTab === 'BBA' || activeSearchedTab === 'MBA'
              ? indoreCollegeMatches
              : indoreCollegeMatches.sort((a, b) => (b.institute ? getIndoreRating(b.institute) : 0) - (a.institute ? getIndoreRating(a.institute) : 0))
            ).slice(0, 10);

            const renderCollegeListItem = (college: { id: string; name: string; institute?: Institute }, ratingType: 'google' | 'indore', rank: number) => {
              const collegeCategory = (college.institute?.category || activeSearchedTab).toLowerCase();
              const reviewCategory = activeSearchedTab === 'Pharmacy'
                ? 'pharmacy-college'
                : (activeSearchedTab === 'MBA' || activeSearchedTab === 'MCA' || activeSearchedTab === 'M.Com.')
                  ? 'pg-college'
                  : (activeSearchedTab === 'B.Sc.' || activeSearchedTab === 'Paramedical' || collegeCategory === 'medical')
                    ? 'science-college'
                    : (activeSearchedTab === 'Law' || collegeCategory === 'law')
                      ? 'law-college'
                      : (activeSearchedTab === 'Engineering' || collegeCategory === 'engineering')
                        ? 'technical-college'
                        : 'professional-college';

              return (
                <div
                  key={`${ratingType}-${college.id}`}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-2 rounded-xl border border-gray-200/80 bg-white px-3 py-3 shadow-xs transition-all duration-200 hover:border-red-200 hover:shadow-sm sm:grid-cols-[auto_auto_minmax(0,1fr)_auto_auto] sm:gap-x-3 sm:px-3.5"
                >
                  <div className="font-outfit text-base font-extrabold leading-none text-[#0F244C] sm:text-lg">
                    Rank {rank}
                  </div>
                  <span aria-hidden="true" className="hidden text-gray-400 sm:block">|</span>
                  {college.institute ? (
                    <Link
                      to={`/college/${college.institute.id}`}
                      className="min-w-0 text-left font-outfit text-sm font-bold leading-snug text-orange-600 transition-colors hover:text-black sm:text-base"
                      title={college.name}
                    >
                      {college.name}
                    </Link>
                  ) : (
                    <span className="min-w-0 text-left font-outfit text-sm font-bold leading-snug text-orange-600 sm:text-base">
                      {college.name}
                    </span>
                  )}
                  <span aria-hidden="true" className="hidden text-gray-400 sm:block">|</span>
                  {ratingType === 'google' ? (
                    college.institute ? (
                      <Link
                        to={`/college/${college.institute.id}`}
                        aria-label={`View details for ${college.name}`}
                        className="col-start-2 row-start-2 inline-flex max-w-full items-center justify-center justify-self-start whitespace-normal break-words rounded-lg border border-orange-500 px-2 py-2 text-center text-[10px] font-extrabold uppercase leading-tight tracking-wide text-orange-600 transition-colors hover:bg-orange-500 hover:text-white active:scale-95 sm:col-start-5 sm:row-start-1 sm:justify-self-end sm:px-3 sm:text-[10px]"
                      >
                        View Details →
                      </Link>
                    ) : (
                      <span className="col-start-2 row-start-2 inline-flex max-w-full items-center justify-center justify-self-start whitespace-normal break-words rounded-lg border border-gray-200 px-2 py-2 text-center text-[10px] font-bold uppercase leading-tight tracking-wide text-gray-400 sm:col-start-5 sm:row-start-1 sm:justify-self-end sm:px-3 sm:text-[10px]">
                        Profile Coming Soon
                      </span>
                    )
                  ) : (
                    <Link
                      to={`/reviews/${reviewCategory}/review-by-indore-colleges?college=${encodeURIComponent(college.id)}`}
                      aria-label={`View Indore Colleges reviews for ${college.name}`}
                      className="col-start-2 row-start-2 inline-flex max-w-full items-center justify-center justify-self-start whitespace-normal break-words rounded-lg border border-orange-500 px-2 py-2 text-center text-[10px] font-extrabold uppercase leading-tight tracking-wide text-orange-600 transition-colors hover:bg-orange-500 hover:text-white active:scale-95 sm:col-start-5 sm:row-start-1 sm:justify-self-end sm:px-3 sm:text-[10px]"
                    >
                      View Indore Colleges Review →
                    </Link>
                  )}
                </div>
              );
            };

            return (
              <div>
                <motion.div
                  key={activeSearchedTab}
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start"
                >
                  {/* Prominent Middle Vertical Divider Line for Large Screens */}
                  <div className="hidden lg:flex absolute left-1/2 top-2 bottom-2 -translate-x-1/2 items-center justify-center pointer-events-none z-20">
                    <div className="h-full w-[2px] bg-gradient-to-b from-gray-300 via-gray-400 to-gray-300 shadow-xs" />
                    <div className="absolute top-1/2 -translate-y-1/2 bg-white px-2.5 py-1 text-[11px] font-black uppercase text-gray-700 tracking-wider rounded-full border-2 border-gray-300 shadow-md flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      <span>VS</span>
                      <span className="w-2 h-2 rounded-full bg-red-600"></span>
                    </div>
                  </div>

                  {/* Left Side Category: According to Google Rating */}
                  <div className="bg-gray-50/80 p-4 sm:p-6 rounded-3xl border border-gray-200/80 shadow-2xs">
                    {/* Header Banner */}
                    <div className="bg-white border border-gray-200/90 rounded-2xl p-4 sm:p-5 mb-6 shadow-xs text-center flex flex-col items-center justify-center">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <div className="h-9 w-9 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center shrink-0">
                          <svg className="h-5 w-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                          </svg>
                        </div>
                        <span className="inline-block px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-black rounded-md uppercase tracking-wider">
                          CATEGORY 01
                        </span>
                      </div>
                      <h3 className="text-[1.7rem] sm:text-[2rem] lg:text-[2.4rem] font-black text-[#0F244C] font-outfit leading-tight tracking-tight min-h-[2.4em] flex items-center justify-center">
                        {googleHeading}
                        <span className="inline-block w-[3px] h-[1em] ml-1 rounded-sm bg-[#0F244C] animate-pulse" />
                      </h3>
                      <p className="text-sm sm:text-base text-gray-600 font-medium">
                       [ Based on the SEO work of individual institute ]
                      </p>
                    </div>

                    <div className="space-y-3">
                      {googleColleges.map((college, index) => renderCollegeListItem(college, 'google', index + 1))}
                    </div>
                  </div>

                  {/* Mobile Divider between Left & Right Sections */}
                  <div className="block lg:hidden relative my-4 text-center">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t-2 border-dashed border-gray-300"></div></div>
                    <div className="relative inline-flex items-center gap-1.5 bg-white px-4 py-1.5 text-xs font-black text-gray-700 uppercase tracking-wider rounded-full border-2 border-gray-300 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      <span>VS</span>
                      <span className="w-2 h-2 rounded-full bg-red-600"></span>
                    </div>
                  </div>

                  {/* Right Side Category: According to Indore Colleges Rating */}
                  <div className="bg-gray-50/80 p-4 sm:p-6 rounded-3xl border border-gray-200/80 shadow-2xs">
                    {/* Header Banner */}
                    <div className="bg-white border border-gray-200/90 rounded-2xl p-4 sm:p-5 mb-6 shadow-xs text-center flex flex-col items-center justify-center">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <LogoIcon className="h-9 w-9 shrink-0" />
                        <span className="inline-block px-2.5 py-0.5 bg-red-50 text-red-700 border border-red-200 text-[10px] font-black rounded-md uppercase tracking-wider">
                          CATEGORY 02
                        </span>
                      </div>
                      <h3 className="text-[1.7rem] sm:text-[2rem] lg:text-[2.4rem] font-black text-[#0F244C] font-outfit leading-tight tracking-tight min-h-[2.4em] flex items-center justify-center">
                        {indoreHeading}
                        <span className="inline-block w-[3px] h-[1em] ml-1 rounded-sm bg-[#0F244C] animate-pulse" />
                      </h3>
                      <p className="text-sm sm:text-base text-gray-600 font-medium">
                       [ Based on placements, academics, facilities, and amenities ]
                      </p>
                    </div>

                    <div className="space-y-3">
                      {indoreColleges.map((college, index) => renderCollegeListItem(college, 'indore', index + 1))}
                    </div>
                  </div>
                </motion.div>

                {/* Inline College Inquiry Form */}
                <section
                  aria-labelledby="more-colleges-form-title"
                  className="mx-auto mt-10 w-full max-w-5xl rounded-3xl border border-gray-200/80 bg-gray-50/80 px-5 py-9 shadow-xs sm:px-10 sm:py-10 lg:px-14"
                >
                  <h2
                    id="more-colleges-form-title"
                    className="mb-8 flex flex-col items-center gap-3 px-2 text-center text-2xl font-extrabold leading-tight text-[#0F244C] sm:text-3xl lg:text-4xl font-outfit"
                  >
                    <motion.span
                      animate={{
                        scale: [1, 1.06, 1],
                        rotate: [0, -1.5, 1.5, 0],
                      }}
                      transition={{
                        duration: 2.2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-3.5 py-1 text-white shadow-md shadow-orange-500/25 ring-2 ring-orange-200"
                    >
                      <span>Confused ??</span>
                      <span aria-hidden="true">🤔</span>
                    </motion.span>
                    <span>Fill this form to get a call back from Expert</span>
                  </h2>

                  {moreCollegesSubmitted ? (
                    <div className="mx-auto max-w-2xl space-y-5 text-center">
                      <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-5 font-semibold text-emerald-800">
                        Thank you. Our counselor will contact you shortly.
                      </p>
                      <button
                        type="button"
                        onClick={handleExploreMoreColleges}
                        className="rounded-xl bg-[#0F244C] px-8 py-3 font-bold text-white transition hover:bg-red-600 cursor-pointer"
                      >
                        View {activeSearchedTab} Colleges
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleMoreCollegesSubmit} className="mx-auto grid max-w-4xl gap-x-6 gap-y-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="more-colleges-name" className="mb-3 block text-sm font-bold uppercase tracking-wide text-slate-600">
                          Name *
                        </label>
                        <input
                          id="more-colleges-name"
                          type="text"
                          required
                          value={moreCollegesName}
                          onChange={(event) => setMoreCollegesName(event.target.value)}
                          placeholder="Enter your name"
                          className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                      <div>
                        <label htmlFor="more-colleges-phone" className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-600">
                          <PhoneCall className="h-5 w-5 text-slate-400" />
                          WhatsApp Number *
                        </label>
                        <input
                          id="more-colleges-phone"
                          type="tel"
                          required
                          value={moreCollegesPhone}
                          onChange={(event) => setMoreCollegesPhone(event.target.value)}
                          placeholder="Enter your WhatsApp number"
                          className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                      <div>
                        <label htmlFor="more-colleges-alternate-phone" className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-600">
                          <PhoneCall className="h-5 w-5 text-slate-400" />
                          Alternate No
                        </label>
                        <input
                          id="more-colleges-alternate-phone"
                          type="tel"
                          value={moreCollegesAlternatePhone}
                          onChange={(event) => setMoreCollegesAlternatePhone(event.target.value)}
                          placeholder="Enter alternate number"
                          className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                      <div>
                        <label htmlFor="more-colleges-email" className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-600">
                          <Mail className="h-5 w-5 text-slate-400" />
                          Email Id *
                        </label>
                        <input
                          id="more-colleges-email"
                          type="email"
                          required
                          value={moreCollegesEmail}
                          onChange={(event) => setMoreCollegesEmail(event.target.value)}
                          placeholder="Enter your email address"
                          className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                      {moreCollegesError && (
                        <p role="alert" className="text-sm font-semibold text-red-600 sm:col-span-2">
                          {moreCollegesError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={moreCollegesSubmitting}
                        className="mx-auto mt-1 rounded-2xl bg-orange-500 px-12 py-4 text-base font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2 cursor-pointer"
                      >
                        {moreCollegesSubmitting ? 'Submitting...' : 'Connect With Us'}
                      </button>
                    </form>
                  )}
                </section>
              </div>
            );
          })()}

        </div>
      </section>

      {/* Stream discovery selector */}
      <section className="py-10 sm:py-12 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StreamSelector onSelectStream={stream => setSelectedStream?.(stream)} />
        </div>
      </section>

      {/* 5. SCHEDULE A MEETING - DETAILED INPUT FORM SECTION */}
      <section className="py-10 sm:py-12 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 sm:gap-12 items-center bg-[#0F244C] text-white rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-10 relative overflow-hidden shadow-2xl border border-white/5">
            
            {/* Visual ambient circle */}
            <div className="absolute bottom-[-10%] right-[-10%] h-96 w-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-[-5%] left-[-5%] h-64 w-64 bg-red-600/10 rounded-full blur-2xl pointer-events-none" />

            {/* Left Column: Process Information */}
            <div className="lg:col-span-6 space-y-8 relative z-10">
              <span className="self-center text-[11px] font-bold text-rose-300 uppercase tracking-widest bg-white/5 border border-white/10 px-4.5 py-1.5 rounded-full">
                Admissions Desk
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-outfit leading-tight text-center">
                Schedule a Direct Counseling Meeting
              </h2>
              
              <div className="space-y-4 text-sm font-light text-gray-300">
                <div className="flex items-center space-x-4">
                  <span className="h-6 w-6 rounded-lg bg-red-600/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 border border-red-600/30">
                    1
                  </span>
                  <div>
                    <h4 className="font-bold text-white text-sm tracking-wide font-outfit">Unbiased Advice</h4>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="h-6 w-6 rounded-lg bg-red-600/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 border border-red-600/30">
                    2
                  </span>
                  <div>
                    <h4 className="font-bold text-white text-sm tracking-wide font-outfit">Cut through the noise</h4>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="h-6 w-6 rounded-lg bg-red-600/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 border border-red-600/30">
                    3
                  </span>
                  <div>
                    <h4 className="font-bold text-white text-sm tracking-wide font-outfit">Direct Dean Intros</h4>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Schedule Form Card */}
            <div className="lg:col-span-6 relative z-10 w-full">
              <div className="bg-white rounded-2xl sm:rounded-[2rem] p-4 sm:p-10 text-gray-950 shadow-2xl border border-gray-100">
                <h3 className="text-lg font-bold tracking-tight mb-6 flex items-center gap-2.5 text-[#0F244C] font-outfit">
                  <Calendar className="h-5.5 w-5.5 text-red-600" />
                  <span>Choose Callback Time Slot</span>
                </h3>

                {isSuccess ? (
                  <div className="text-center py-10 space-y-4">
                    <div className="h-14 w-14 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 shadow-sm">
                      <Check className="h-6 w-6" />
                    </div>
                    <h4 className="text-base font-bold text-[#0F244C] font-outfit">Meeting Scheduled Successfully!</h4>
                    <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                      An advisor has been assigned. We will reach out to you on your +91 mobile shortly with details.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleFormSubmit} className="space-y-5 text-xs">
                    
                    {/* Student / Parent Name */}
                    <div>
                      <label className="block font-bold text-gray-500 uppercase tracking-wider mb-2">
                        Student / Parent Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Rajesh Kumar"
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 bg-white text-gray-800 text-xs focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition-all"
                      />
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label className="block font-bold text-gray-500 uppercase tracking-wider mb-2">
                        Mobile Number
                      </label>
                      <div className="flex rounded-xl overflow-hidden border border-gray-200 focus-within:ring-1 focus-within:ring-red-600 focus-within:border-red-600 transition-all">
                        <span className="bg-slate-50 border-r border-slate-100 text-gray-500 px-4 flex items-center font-bold text-xs select-none">
                          +91
                        </span>
                        <input
                           type="tel"
                           pattern="[0-9]{10}"
                           required
                           value={formPhone}
                           onChange={(e) => setFormPhone(e.target.value)}
                           placeholder="Enter 10-digit phone number"
                           className="flex-1 px-4 py-3 bg-white text-xs text-gray-800 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Query Message */}
                    <div>
                      <label className="block font-bold text-gray-500 uppercase tracking-wider mb-2">
                        Preferred streams or target courses (Optional)
                      </label>
                      <textarea
                        value={formQuery}
                        onChange={(e) => setFormQuery(e.target.value)}
                        placeholder="e.g. Looking for MBA / B.Tech courses near Vijay Nagar"
                        rows={2}
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 bg-white text-gray-800 text-xs focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 resize-none transition-all"
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-red-600 hover:bg-red-700 active:scale-98 text-white rounded-xl py-4 text-xs font-bold transition shadow-lg disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                      <span>{isSubmitting ? 'Scheduling now...' : 'Get Free Counsel Call'}</span>
                    </button>

                  </form>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 9. POPULAR LOCALITIES IN INDORE */}
      <section className="py-10 sm:py-12 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center space-x-2 text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
              <MapPin className="h-5 w-5" />
              <span>Campus Map Hubs</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F244C] font-outfit text-center">
              Explore Colleges by Location in Indore
            </h2>
          </div>

          {/* Localities Pill Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {LOCALITIES.map((loc) => (
              <motion.a
                key={loc.name}
                href={`/locality/${loc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`}
                whileHover={{ scale: 1.02, y: -2 }}
                onClick={(event) => handleLocalityClick(loc.name, event)}
                className="group cursor-pointer bg-white border border-gray-100 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-lg hover:border-red-600/30 hover:bg-red-600/5 transition-all flex items-center text-left"
              >
                <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0">
                  <div className="h-10 w-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all flex-shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm sm:text-base font-bold text-[#0F244C] group-hover:text-red-600 transition font-outfit">{loc.name}</h4>
                    <span className="text-xs text-gray-500">{loc.collegeIds.length} colleges</span>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* 4. REVIEWS & TRUST TESTIMONIALS SECTION */}
      <section id="home-reviews" className="py-12 sm:py-16 bg-slate-50 border-y border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="flex flex-col items-center text-center mb-10">
            <div className="flex flex-col items-center">
              <div className="inline-flex items-center space-x-2 text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
                <Users className="h-4 w-4" />
                <span>Verified Indore Testimonials</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0F244C] font-outfit mt-1">
                Student &amp; Parent Reviews
              </h2>
            </div>
          </div>

          {/* Interactive Filter Pills: All, Students, Parents */}
          <div className="flex items-center justify-between flex-wrap gap-4 pb-6 border-b border-gray-200/60 mb-8">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setReviewFilter('all')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  reviewFilter === 'all'
                    ? 'bg-[#0F244C] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                }`}
              >
                All Reviews ({REVIEWS.length})
              </button>
              <button
                onClick={() => setReviewFilter('students')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                  reviewFilter === 'students'
                    ? 'bg-[#0F244C] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Student Reviews ({REVIEWS.filter(r => r.type === 'student').length})</span>
              </button>
              <button
                onClick={() => setReviewFilter('parents')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                  reviewFilter === 'parents'
                    ? 'bg-[#0F244C] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Parent Testimonials ({REVIEWS.filter(r => r.type === 'parent').length})</span>
              </button>
            </div>

            <span className="text-xs text-gray-400 font-medium hidden sm:inline-block">
              Showing {REVIEWS.filter(r => reviewFilter === 'all' ? true : r.type === (reviewFilter === 'students' ? 'student' : 'parent')).length} Verified Experiences
            </span>
          </div>

          {/* Reviews Grid (Responsive 3 Columns) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {REVIEWS
              .filter(rev => reviewFilter === 'all' ? true : rev.type === (reviewFilter === 'students' ? 'student' : 'parent'))
              .map((rev, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  whileHover={{ y: -3 }}
                  className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    {/* Reviewer Header */}
                    <div className="flex items-start justify-between gap-3 mb-3.5">
                      <div className="flex items-center space-x-3">
                        <div className={`h-11 w-11 rounded-xl ${rev.avatarBg} font-bold text-xs flex items-center justify-center shadow-xs shrink-0`}>
                          {rev.avatar}
                        </div>
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <h4 className="text-xs sm:text-sm font-bold text-[#0F244C]">{rev.name}</h4>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" title="Verified Review" />
                          </div>
                          <div className="flex items-center space-x-2 mt-0.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              rev.type === 'parent' 
                                ? 'bg-amber-50 text-amber-700 border border-amber-200/60' 
                                : 'bg-blue-50 text-blue-700 border border-blue-200/60'
                            }`}>
                              {rev.role}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">{rev.date}</span>
                          </div>
                        </div>
                      </div>

                      {/* Star Rating */}
                      <div className="flex items-center space-x-0.5 shrink-0 bg-amber-50/60 px-2 py-1 rounded-lg border border-amber-100">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>

                    {/* College & Course Tag */}
                    <div className="bg-slate-50 rounded-xl px-3 py-2 border border-slate-100 mb-3.5 flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#0F244C] truncate">{rev.college}</span>
                      <span className="text-gray-500 font-medium truncate ml-2">{rev.course}</span>
                    </div>

                    {/* Comment Body */}
                    <p className="text-xs text-gray-600 leading-relaxed font-normal">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  {/* Card Footer: Location & Tag */}
                  <div className="mt-4 pt-3.5 border-t border-gray-100 flex items-center justify-between text-[10px]">
                    <span className="text-gray-400 font-medium flex items-center">
                      <Compass className="h-3 w-3 mr-1 text-gray-400" />
                      {rev.location}
                    </span>
                    <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/50">
                      {rev.tag}
                    </span>
                  </div>
                </motion.div>
              ))}
          </div>

        </div>
      </section>

      <section className="py-10 sm:py-12 bg-slate-50 border-y border-gray-100" aria-labelledby="homepage-faq-heading">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 id="homepage-faq-heading" className="mb-6 text-center text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F244C] font-outfit">
            Frequently Asked Questions About Colleges in Indore
          </h2>
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white divide-y divide-gray-200">
            {HOME_FAQS.map((faq, index) => {
              const isExpanded = openFaqIndex === index;
              const questionId = `homepage-faq-question-${index + 1}`;
              const answerId = `homepage-faq-answer-${index + 1}`;

              return (
                <div key={faq.question}>
                  <h3>
                    <button
                      id={questionId}
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={answerId}
                      onClick={() => setOpenFaqIndex(isExpanded ? null : index)}
                      className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left text-sm sm:text-base font-bold text-[#0F244C] transition hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600 focus-visible:outline-offset-[-2px] cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-50 border border-red-100 text-xs font-black text-red-600 font-mono">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span>{faq.question}</span>
                      </span>
                      <ChevronRight className={`h-5 w-5 shrink-0 text-gray-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`} aria-hidden="true" />
                    </button>
                  </h3>
                  <div
                    id={answerId}
                    role="region"
                    aria-labelledby={questionId}
                    hidden={!isExpanded}
                    className="px-4 pb-4 pl-14 text-sm leading-6 text-gray-600"
                  >
                    {faq.answer}
                    {faq.link && (
                      <>
                        {' '}
                        <Link
                          to={faq.link.to}
                          className="font-semibold text-red-600 underline decoration-red-500/30 underline-offset-2 hover:text-red-700"
                        >
                          {faq.link.label}
                        </Link>
                        .
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sr-only" aria-labelledby="homepage-comparison-heading">
        <h2 id="homepage-comparison-heading">How to compare colleges in Indore</h2>
        <p>
          IndoreColleges.in is a student-focused college discovery and comparison platform. Use the college profiles and category listings to explore options in Indore and build a shortlist that fits your course plans and priorities.
        </p>
        <ul>
          <li>Courses: check the courses and specializations listed by each college against your academic interests.</li>
          <li>Fees: compare the fee information shown for each option and confirm the current total directly with the college.</li>
          <li>Admission eligibility: review the stated entry requirements and verify current eligibility and admission steps with the institution.</li>
          <li>Placements: compare the placement information available on profiles and ask colleges about the reporting period and course-specific outcomes.</li>
          <li>Facilities: review the facilities described by each college and consider which are relevant to your course.</li>
          <li>Location: compare campus locations in Indore with your commute, transport and accommodation needs.</li>
        </ul>
        <p>
          For college admission in Indore, compare colleges for the specific course you want rather than relying on a single overall label such as best or top. Confirm important details with the college before applying.
        </p>
      </section>

    </div>
  );
}
