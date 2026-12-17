import { Institute } from '../types';

export interface GoogleCollegeMeta {
  rating: number;
  reviewsCount: string;
  quote?: string;
  displayName?: string;
  hindiName?: string;
  mapsQuery?: string;
}

// Verified live Google Maps ratings & review counts for Indore colleges
export const GOOGLE_COLLEGE_META: Record<string, GoogleCollegeMeta> = {
  'malwa-group-of-institutes': {
    rating: 4.0,
    reviewsCount: '537',
    displayName: 'Malwa Institute of Science and Technology',
    hindiName: 'मालवा इंस्टिट्यूट ऑफ़ साइंस & टेक्नोलॉजी',
    mapsQuery: 'Malwa Institute of Science and Technology, Indore'
  },
  'iit-indore': {
    rating: 4.5,
    reviewsCount: '843',
    displayName: 'Indian Institute of Technology Indore',
    hindiName: 'आई आई टी इंदौर'
  },
  'iim-indore': {
    rating: 4.6,
    reviewsCount: '1,259',
    quote: 'India’s premier IIM campus with world-class faculty',
    displayName: 'Indian Institute of Management, Indore (IIM–Indore)',
    hindiName: 'इंडियन इंस्टिट्यूट ऑफ़ मैनेजमेंट–इंदौर ( आई आई एम –इंदौर)'
  },
  'sgsits': {
    rating: 4.4,
    reviewsCount: '1,132',
    quote: '... an engineering college specially famous for b.tech and m.tech...',
    displayName: 'Shri Govindram Seksaria Institute of Technology and Science',
    hindiName: 'श्री गोविन्दराम सेकसरिया प्रौद्योगिकी एवं विज्ञान संस्थान'
  },
  'davv': {
    rating: 3.9,
    reviewsCount: '2,931',
    quote: 'Historic university departments and wide academic scope',
    displayName: 'Devi Ahilya Vishwavidyalaya Indore (Nalanda Campus)',
    hindiName: 'देवी अहिल्या विश्वविद्यालय इंदौर (नालंदा परिसर)'
  },
  'acropolis': {
    rating: 4.3,
    reviewsCount: '1,998',
    quote: 'Good placement records in central India for CS and IT',
    displayName: 'Acropolis Institute Of Technology And Research - AITR',
    hindiName: 'एक्रोपोलिस इंस्टिट्यूट ऑफ़ टेक्नोलॉजी एंड रिसर्च'
  },
  'symbiosis-university': {
    rating: 4.1,
    reviewsCount: '442',
    quote: 'German model skill-based university with advanced labs',
    displayName: 'Symbiosis University of Applied Sciences',
    hindiName: 'सिम्बायसीस युनिवर्सिटी ऑफ़ अप्लाइड साइंसेस'
  },
  'svvv-indore': {
    rating: 3.7,
    reviewsCount: '983',
    displayName: 'Shri Vaishnav Vidyapeeth Vishwavidyalaya (SVVV)',
    hindiName: 'श्री वैष्णव विद्यापीठ विश्वविद्यालय (एसवीवीवी)'
  },
  'sage-university': {
    rating: 4.0,
    reviewsCount: '3,417',
    quote: 'Modern university with high-tech campus infrastructure',
    displayName: 'SAGE University , Indore',
    hindiName: 'सेज विश्वविद्यालय, इंदौर'
  },
  'nmims-indore': {
    rating: 4.2,
    reviewsCount: '312',
    displayName: "SVKM's NMIMS, Indore",
    hindiName: "एसवीकेएम'स एनएमआईएमएस, इंदौर"
  },
  'apj-kalam-univ': {
    rating: 4.1,
    reviewsCount: '1,023',
    displayName: 'Dr. A.P.J. Abdul Kalam University',
    hindiName: 'डॉ ए पी जे अब्दुल कलाम विश्वविद्यालय'
  },
  'oriental-university': {
    rating: 3.8,
    reviewsCount: '1,239',
    displayName: 'Oriental University',
    hindiName: 'ओरिएंटल युनिवर्सिटी'
  },
  'medi-caps-university': {
    rating: 4.1,
    reviewsCount: '2,285',
    quote: 'Vibrant university campus with active tech clubs',
    displayName: 'Medicaps University - Private University in Indore',
    hindiName: 'मेडि-कैप्स युनिवर्सिटी'
  },
  'prestige-university': {
    rating: 4.6,
    reviewsCount: '165',
    quote: 'World-class infrastructure and innovative courses',
    displayName: 'Prestige University',
    hindiName: 'प्रेस्टीज यूनिवर्सिटी'
  },
  'renaissance-college': {
    rating: 4.0,
    reviewsCount: '633',
    quote: 'Supportive teachers, friendly environment, and good academic...',
    displayName: 'Renaissance College of Commerce & Management',
    hindiName: 'रेनेसां कॉलेज ऑफ कॉमर्स & मैनेजमेंट'
  },
  'pimr': {
    rating: 4.0,
    reviewsCount: '545',
    quote: 'Very helpful faculty college very nice',
    displayName: 'PIMR, Deemed To Be University, Indore - PG Campus',
    hindiName: 'प्रेस्टीज प्रबंधन एवं अनुसंधान संस्थान'
  },
  'nmims-stme': {
    rating: 4.2,
    reviewsCount: '312',
    displayName: "SVKM's NMIMS, Indore",
    hindiName: "एसवीकेएम'स एनएमआईएमएस, इंदौर",
    mapsQuery: "SVKM's NMIMS, Indore"
  },
  'bm-college': {
    rating: 3.6,
    reviewsCount: '204',
    displayName: 'BM Group of Institutions, Indore',
    hindiName: 'बी एम ग्रुप ऑफ़ इंस्टीटूशन्स, इंदौर',
    mapsQuery: 'BM Group of Institutions, Indore'
  },
  'chameli-devi': {
    rating: 4.4,
    reviewsCount: '1,836',
    displayName: 'Chameli Devi Group of Institutions',
    hindiName: 'चमेली देवी ग्रुप ऑफ इंस्टीट्यूशंस'
  },
  'iist-indore': {
    rating: 4.4,
    reviewsCount: '992',
    quote: 'One of the best Engineering, Management and Pharmacy College',
    displayName: 'Indore Institute of Science & Technology - IIST'
  },
  'iet-davv': {
    rating: 4.3,
    reviewsCount: '410',
    quote: 'Good facilities and advanced labs are there .',
    displayName: 'Institute of Engineering & Technology, DAVV',
    hindiName: 'आई.ई.टी. डीएवीवी'
  },
  'ips-engineering': {
    rating: 4.0,
    reviewsCount: '1,098',
    quote: 'This college truly offers a commendable environment for...',
    displayName: 'Institute of Engineering & Science, IPS Academy',
    hindiName: 'इंस्टिट्यूट ऑफ़ इंजीनियरिंग ऐंड साइंस, आईपीएस अकैडमी'
  },
  'lncts-indore': {
    rating: 3.7,
    reviewsCount: '105',
    displayName: 'Engineering College In Indore | LNCTS Indore',
    hindiName: 'इंजीनियरिंग कॉलेज इन इंदौर | एलएनसीटीएस इंदौर'
  },
  'lnct-bhopal-indore': {
    rating: 3.8,
    reviewsCount: '155',
    displayName: 'LNCT(Bhopal) Indore Campus',
    hindiName: 'एलएनसीटी (भोपाल) इंदौर कैंप्स'
  },
  'patel-college': {
    rating: 4.2,
    reviewsCount: '585',
    quote: '⭐ Advanced labs, supportive faculty, top placements.',
    displayName: 'Patel College Of Science & Technology',
    hindiName: 'पटेल कॉलेज ऑफ साइंस & टेक्नोलॉजी'
  },
  'piemr-indore': {
    rating: 4.0,
    reviewsCount: '850',
    quote: 'College are very nice, faculty are very good',
    displayName: 'Prestige Institute of Engineering Management & Research',
    hindiName: 'प्रेस्टीज इंस्टिट्यूट ऑफ़ इंजीनियरिंग मैनेजमेंट & रिसर्च'
  },
  'ips-ibmr': {
    rating: 4.1,
    reviewsCount: '360',
    displayName: 'IPS Academy Institute of Business Management and Research',
    hindiName: 'आईपीएस एकेडमी इंस्टीट्यूट ऑफ बिजनेस मैनेजमेंट एंड रिसर्च'
  },
  'ims-davv': {
    rating: 4.3,
    reviewsCount: '328',
    quote: 'Great management institute, One of the best ranked amongst top 30',
    displayName: 'Institute of Management Studies',
    hindiName: 'इंस्टीट्यूट ऑफ मैनेजमेंट स्टडीज'
  },
  'svim-indore': {
    rating: 3.9,
    reviewsCount: '465',
    displayName: 'Shri Vaishnav Institute of Management & Science, Indore',
    hindiName: 'श्री वैष्णव इंस्टीट्यूट ऑफ मैनेजमेंट & साइंस, इंदौर'
  },
  'gsimr': {
    rating: 3.9,
    reviewsCount: '78',
    displayName: 'Govindram Seksaria Institute of Management and Research',
    hindiName: 'गोविंदराम सेकसरिया इंस्टिट्यूट ऑफ़ मैनेजमेंट ऐंड रिसर्च'
  },
  'iips-davv': {
    rating: 4.4,
    reviewsCount: '282',
    displayName: 'IIPS - International Institute of Professional Studies, DAVV',
    hindiName: 'आईआईपीएस - इंटरनेशनल इंस्टीट्यूट ऑफ प्रोफेशनल स्टडीज, डीएवीवी'
  },
  'jaipuria-indore': {
    rating: 4.4,
    reviewsCount: '424',
    quote: 'The placements are excellent.',
    displayName: 'Jaipuria Institute of Management, Indore',
    hindiName: 'जयपुरिया इंस्टिट्यूट ऑफ मैनेजमैंट इंदौर'
  },
  'nmims-law': {
    rating: 4.2,
    reviewsCount: '312',
    quote: 'Excellent corporate law faculty and modern moot court',
    displayName: "SVKM's NMIMS, Indore",
    hindiName: "एसवीकेएम'स एनएमआईएमएस, इंदौर",
    mapsQuery: "SVKM's NMIMS, Indore"
  },
  'index-medical': {
    rating: 3.6,
    reviewsCount: '473',
    quote: 'High clinical exposure and multi-speciality hospital',
    displayName: 'Index Medical College, Hospital & Research Center',
    hindiName: 'इंडेक्स मेडिकल कॉलेज, हॉस्पिटल & रिसर्च सेंटर'
  },
  'mgm-medical': {
    rating: 4.4,
    reviewsCount: '821',
    quote: 'Top government medical college in MP with MY Hospital',
    displayName: 'Mahatma Gandhi Memorial Medical College',
    hindiName: 'महात्मा गांधी मेमोरियल मेडिकल कॉलेज'
  },
  'shubhdeep-ayurved': {
    rating: 4.2,
    reviewsCount: '92',
    quote: 'Serene campus with recognized Ayurvedic hospital',
    displayName: 'Shubhdeep Ayurved Medical College and Hospital',
    hindiName: 'शुभदीप आयुर्वेद मेडिकल कॉलेज और अस्पताल'
  },
  'saims': {
    rating: 4.0,
    reviewsCount: '1,544',
    quote: 'Sprawling super-speciality medical university campus',
    displayName: 'Sri Aurobindo Institute of Medical Sciences',
    hindiName: 'श्री अरबिंदो इंस्टीट्यूट ऑफ मेडिकल साइंसेज'
  },
  'cindrebay-design': {
    rating: 4.8,
    reviewsCount: '95',
    quote: 'Comprehensive design studio & practical interior courses',
    displayName: 'Cindrebay Interior Design Institute',
    hindiName: 'डिजाइन'
  },
  'mit-indore': {
    rating: 3.9,
    reviewsCount: '489',
    displayName: 'Malwa Institute of Technology',
    hindiName: 'मालवा इंस्टीट्यूट ऑफ टेक्नोलॉजी'
  },
  'softvision-college': {
    rating: 4.6,
    reviewsCount: '1,180',
    quote: 'Best college in Indore & they provide extra certificate course 🤩',
    displayName: 'Softvision College (SV)',
    hindiName: 'सॉफ्टविजन कॉलेज (स्व)'
  },
  'alexia-college': {
    rating: 4.5,
    reviewsCount: '433',
    quote: 'Best college Low fee All subjects',
    displayName: 'Alexia College Of Professional Studies Indore',
    hindiName: 'एलेक्सिया कॉलेज ऑफ प्रोफेशनल स्टडीज इंदौर'
  },
  'gacc-indore': {
    rating: 4.1,
    reviewsCount: '1,465',
    quote: 'all teachers are experienced and supportive.',
    displayName: 'Shri Atal Bihari Vajpayee Government Arts And Commerce College',
    hindiName: 'श्री अटल बिहारी वाजपई गवर्नमेंट आर्ट्स एंड कॉमर्स कॉलेज'
  },
  'radiant-institute': {
    rating: 3.7,
    reviewsCount: '515',
    quote: 'Nice college, nice infrastructure, nice faculty',
    displayName: 'Radiant Institute of Management and Science',
    hindiName: 'रेडियंट इंस्टिट्यूट ऑफ़ मैनेजमेंट एंड साइंस, इंदौर'
  },
  'pioneer-institute': {
    rating: 4.4,
    reviewsCount: '380',
    quote: 'Suitable for affordable education and professional mentorship.',
    displayName: 'Pioneer Institute of Professional Studies',
    hindiName: 'पायनियर इंस्टीट्यूट ऑफ प्रोफेशनल स्टडीज'
  },
  'christian-eminent': {
    rating: 4.3,
    reviewsCount: '383',
    quote: 'Suitable for affordable education and average students.',
    displayName: 'Christian Eminent College',
    hindiName: 'क्रिश्चियन एमिनेंट कॉलेज'
  },
  'holkar-science': {
    rating: 4.2,
    reviewsCount: '2,244',
    quote: 'Best college for science stream, The college have various courses.',
    displayName: 'Government Holkar Science College',
    hindiName: 'शासकीय होलकर विज्ञान महाविद्यालय'
  },
  'gujarati-professional': {
    rating: 3.9,
    reviewsCount: '246',
    quote: 'Disciplined academic environment and supportive faculty',
    displayName: 'Shri RGP Gujarati Professional Institute, Indore',
    hindiName: 'श्री आरजीपी गुजराती व्यावसायिक संस्थान'
  },
  'iil-indore': {
    rating: 3.9,
    reviewsCount: '487',
    quote: 'Top law college in Central India with great moot courts',
    displayName: 'Indore Institute of Law',
    hindiName: 'इंदौर इंस्टीट्यूट ऑफ लॉ'
  },
  'rishiraj-institute': {
    rating: 3.9,
    reviewsCount: '10',
    displayName: 'Rishiraj College',
    hindiName: 'ऋषिराज कॉलेज',
    mapsQuery: 'Rishiraj College, Bhawrasla, Indore'
  },
  'gsb-indore': {
    rating: 4.7,
    reviewsCount: '583',
    displayName: 'Graduate School Of Business (GSB) College',
    hindiName: 'ग्रेजुएट स्कूल ऑफ बिजनेस'
  },
  'skitm-indore': {
    rating: 4.1,
    reviewsCount: '491',
    displayName: 'Shivajirao Kadam Institute of Technology & Management (SKITM)',
    hindiName: 'शिवजीराव कदम प्रौद्योगिकी और प्रबंधन संस्थान'
  },
  'astral-institute': {
    rating: 4.2,
    reviewsCount: '306',
    displayName: 'Astral Group of Institutions',
    hindiName: 'एस्ट्रल ग्रुप ऑफ़ इंस्टिट्यूशन्स'
  },
  'swami-vivekanand-college-engineering': {
    rating: 3.6,
    reviewsCount: '454',
    displayName: 'Swami Vivekanand College of Engineering',
    hindiName: 'स्वामी विवेकानंद कॉलेज ऑफ इंजीनियरिंग'
  },
  'indore-management-institute': {
    rating: 4.6,
    reviewsCount: '136',
    displayName: 'Indore Management Institute',
    hindiName: 'इंदौर प्रबंधन संस्थान'
  },
  'kk-vigyan-college': {
    rating: 3.8,
    reviewsCount: '445',
    displayName: 'K.K.Vigyan & Vyavsaik Adhyayan Mahavidyalaya',
    hindiName: 'के.के.विज्ञान & व्यावसायिक अध्ययन महाविद्यालय'
  },
  'jain-diwakar-college': {
    rating: 3.8,
    reviewsCount: '218',
    displayName: 'Shri Jain Diwakar College',
    hindiName: 'श्री जैन दिवाकर कॉलेज'
  },
  'sica-college-indore': {
    rating: 4.3,
    reviewsCount: '223',
    displayName: 'SICA College, Indore',
    hindiName: 'सिका कॉलेज, इंदौर'
  },
  'sri-aurobindo-institute-of-technology': {
    rating: 4.0,
    reviewsCount: '506',
    displayName: 'Sri Aurobindo Institute of Technology (SAIT), Indore',
    hindiName: 'श्री अरबिंदो इंस्टीट्यूट ऑफ टेक्नोलॉजी (साइट), इंदौर'
  },
  'indore-institute-of-pharmacy': {
    rating: 4.7,
    reviewsCount: '408',
    displayName: 'Indore Institute Of Pharmacy - IIP',
    hindiName: 'फार्मेसी के इंदौर संस्थान'
  },
  'smriti-college-of-pharmacy': {
    rating: 4.6,
    reviewsCount: '273',
    displayName: 'Smriti College of Pharma Edu, Indore (M.P.)',
    hindiName: 'स्मृति कॉलेज ऑफ फार्मा एडु, इंदौर (एम.प.)'
  },
  'sri-aurobindo-institute-of-pharmacy': {
    rating: 4.2,
    reviewsCount: '281',
    displayName: 'Sri Aurobindo Institute Of Pharmacy (SAIP), Indore',
    hindiName: 'श्री अरबिंदो इंस्टीट्यूट ऑफ फार्मेसी (सैप), इंदौर'
  },
  'acropolis-institute-of-pharmacy': {
    rating: 4.5,
    reviewsCount: '368',
    displayName: 'Acropolis Institute of Pharmaceutical Education and Research, Indore',
    hindiName: 'एक्रोपोलिस इंस्टीट्यूट ऑफ फार्मास्युटिकल एजुकेशन एंड रिसर्च, इंदौर'
  },
  'modern-institute-of-pharmaceutical-sciences': {
    rating: 4.2,
    reviewsCount: '75',
    displayName: 'Modern Institute of Pharmaceutical Sciences',
    hindiName: 'मॉडर्न इंस्टीट्यूट ऑफ फार्मास्युटिकल साइंसेज'
  },
  'scmkvm-indore': {
    rating: 4.9,
    reviewsCount: '124',
    displayName: 'Shri Cloth Market Kanya Vanijya Mahavidyalaya - SCMKVM',
    hindiName: 'श्री क्लॉथ मार्केट कन्या वाणिज्य महाविद्यालय - एससीएमकेवीएम'
  },
  'st-paul-institute-indore': {
    rating: 3.8,
    reviewsCount: '223',
    displayName: 'St. Paul Institute of Professional Studies Indore',
    hindiName: 'सेंट. पॉल इंस्टिट्यूट ऑफ़ प्रोफेशनल स्टडीस इंदौर',
    mapsQuery: 'St. Paul Institute of Professional Studies, Lalaram Nagar, Indore'
  },
  'mrsc-indore': {
    rating: 3.9,
    reviewsCount: '858',
    displayName: 'Maharaja Ranjit Singh College of Professional Sciences, Indore',
    hindiName: 'महाराजा रणजीत सिंह कॉलेज ऑफ़ प्रोफेशनल साइंसेस, इंदौर'
  },
  'indore-mahavidyalaya': {
    rating: 3.9,
    reviewsCount: '90',
    displayName: 'INDORE MAHAVIDYALAYA',
    hindiName: 'इंदौर महाविद्यालय',
    mapsQuery: 'Indore Mahavidyalaya, Budhaniya, Indore'
  },
  'arihant-college': {
    rating: 3.6,
    reviewsCount: '1,025',
    displayName: 'ARIHANT COLLEGE',
    hindiName: 'अरिहंत कॉलेज'
  }
};

export interface InstituteGoogleSummary {
  displayName: string;
  subtitle: string;
  rating: number | null;
  reviewsCount?: string;
  mapsUrl: string;
}

export function buildGoogleMapsSearchUrl(institute: Institute, customQuery?: string): string {
  const query = customQuery || [
    institute.name,
    institute.address?.trim() || `${institute.location}, Indore, Madhya Pradesh`
  ]
    .filter(Boolean)
    .join(', ');

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function getInstituteGoogleSummary(institute: Institute): InstituteGoogleSummary {
  const meta = GOOGLE_COLLEGE_META[institute.id];
  const mapsUrl = buildGoogleMapsSearchUrl(institute, meta?.mapsQuery);

  if (meta) {
    return {
      displayName: meta.displayName || institute.name,
      subtitle: meta.hindiName || institute.address?.trim() || `${institute.location}, Indore`,
      rating: meta.rating,
      reviewsCount: meta.reviewsCount,
      mapsUrl
    };
  }

  if (typeof institute.googleRating === 'number' && institute.googleRating > 0) {
    const countValue =
      typeof institute.ratingReviewCount === 'number' && institute.ratingReviewCount > 0
        ? institute.ratingReviewCount.toLocaleString('en-IN')
        : institute.totalReviews > 0
          ? institute.totalReviews.toLocaleString('en-IN')
          : undefined;

    return {
      displayName: institute.name,
      subtitle: institute.address?.trim() || `${institute.location}, Indore`,
      rating: institute.googleRating,
      reviewsCount: countValue,
      mapsUrl
    };
  }

  return {
    displayName: institute.name,
    subtitle: institute.address?.trim() || `${institute.location}, Indore`,
    rating: null,
    reviewsCount: undefined,
    mapsUrl
  };
}
