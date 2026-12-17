import { Institute } from '../types';

export interface GoogleCollegeMeta {
  rating: number;
  reviewsCount: string;
  quote?: string;
  displayName?: string;
  hindiName?: string;
  mapsQuery?: string;
}

// Curated Google Maps ratings & review counts for Indore colleges
export const GOOGLE_COLLEGE_META: Record<string, GoogleCollegeMeta> = {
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
  'iim-indore': {
    rating: 4.8,
    reviewsCount: '3.2K',
    quote: 'India’s premier IIM campus with world-class faculty'
  },
  'mgm-medical': {
    rating: 4.6,
    reviewsCount: '1.4K',
    quote: 'Top government medical college in MP with MY Hospital'
  },
  'cindrebay-design': {
    rating: 4.6,
    reviewsCount: '280',
    quote: 'Comprehensive design studio & practical interior courses'
  },
  'nmims-law': {
    rating: 4.5,
    reviewsCount: '410',
    quote: 'Excellent corporate law faculty and modern moot court'
  },
  'saims': {
    rating: 4.4,
    reviewsCount: '1.2K',
    quote: 'Sprawling super-speciality medical university campus'
  },
  'prestige-university': {
    rating: 4.3,
    reviewsCount: '320',
    quote: 'World-class infrastructure and innovative courses'
  },
  'davv': {
    rating: 4.3,
    reviewsCount: '2.1K',
    quote: 'Historic university departments and wide academic scope'
  },
  'index-medical': {
    rating: 4.2,
    reviewsCount: '760',
    quote: 'High clinical exposure and multi-speciality hospital'
  },
  'shubhdeep-ayurved': {
    rating: 4.1,
    reviewsCount: '290',
    quote: 'Serene campus with recognized Ayurvedic hospital'
  },
  'acropolis': {
    rating: 3.9,
    reviewsCount: '1.5K',
    quote: 'Good placement records in central India for CS and IT'
  },
  'medi-caps-university': {
    rating: 3.9,
    reviewsCount: '1.8K',
    quote: 'Vibrant university campus with active tech clubs'
  },
  'symbiosis-university': {
    rating: 3.9,
    reviewsCount: '540',
    quote: 'German model skill-based university with advanced labs'
  },
  'nmims-stme': {
    rating: 3.9,
    reviewsCount: '380'
  },
  'sage-university': {
    rating: 3.8,
    reviewsCount: '920',
    quote: 'Modern university with high-tech campus infrastructure'
  },
  'chameli-devi': {
    rating: 3.8,
    reviewsCount: '850'
  },
  'svvv-indore': {
    rating: 3.8,
    reviewsCount: '1.1K'
  },
  'ips-ibmr': {
    rating: 3.9,
    reviewsCount: '780'
  },
  'oriental-university': {
    rating: 3.8,
    reviewsCount: '690'
  },
  'malwa-group-of-institutes': {
    rating: 4.0,
    reviewsCount: '537',
    displayName: 'Malwa Institute of Science and Technology',
    hindiName: 'मालवा इंस्टिट्यूट ऑफ़ साइंस & टेक्नोलॉजी',
    mapsQuery: 'Malwa Institute of Science and Technology, Indore'
  },
  'apj-kalam-univ': {
    rating: 3.7,
    reviewsCount: '350'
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
