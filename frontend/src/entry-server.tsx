import React, {StrictMode} from 'react';
import {renderToString} from 'react-dom/server';
import {StaticRouter} from 'react-router-dom';
import App, {
  COLLEGE_JSON_LD_ID,
  ENGINEERING_JSON_LD_ID,
  BBA_JSON_LD_ID,
  MBA_JSON_LD_ID,
  MCA_JSON_LD_ID,
  BCA_JSON_LD_ID,
  getCollegeJsonLd,
  getEngineeringCategoryJsonLd,
  getBbaCategoryJsonLd,
  getMbaCategoryJsonLd,
  getMcaCategoryJsonLd,
  getBcaCategoryJsonLd,
  getPageSeo,
  normalizeRoutePathname,
  PageSeo,
  serializeJsonLd,
} from './App';
import {INDORE_INSTITUTES, INDORE_LOCALITY_GROUPS} from './data/indoreData';
import {CATEGORIES_LIST, REVIEW_PERSPECTIVES} from './components/ReviewsHierarchyTable';
import {Institute} from './types';

export function getStaticCollegeRoutes(): string[] {
  return INDORE_INSTITUTES
    .filter(institute => institute.type === 'college')
    .map(institute => `/college/${institute.id}`);
}

export function getStaticLocalityRoutes(): string[] {
  return INDORE_LOCALITY_GROUPS.map(group => {
    const slug = group.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return `/locality/${slug}`;
  });
}

export function getStaticEditorialRoutes(): string[] {
  const slugs = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const routes: string[] = [];

  for (const basePath of ['/reviews', '/blogs']) {
    for (const category of CATEGORIES_LIST) {
      const categoryPath = `${basePath}/${slugs(category.id)}`;
      routes.push(categoryPath);
      for (const perspective of REVIEW_PERSPECTIVES) {
        routes.push(`${categoryPath}/${slugs(perspective.type)}`);
      }
    }
  }

  return routes;
}

export function renderPage(url: string, institutes: Institute[] = INDORE_INSTITUTES): {appHtml: string; seo: PageSeo | null; jsonLd: string | null; jsonLdId: string | null} {
  const normalizedUrl = normalizeRoutePathname(url);
  const appHtml = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App initialInstitutes={institutes} />
      </StaticRouter>
    </StrictMode>,
  );
  const seo = getPageSeo(normalizedUrl, institutes);
  const collegeId = normalizedUrl.startsWith('/college/') ? normalizedUrl.slice('/college/'.length) : '';
  const college = collegeId ? institutes.find(institute => institute.id === collegeId) : undefined;
  let jsonLd: string | null = null;
  let jsonLdId: string | null = null;

  if (college && seo) {
    jsonLd = serializeJsonLd(getCollegeJsonLd(college, seo.canonical, seo.description, seo.image));
    jsonLdId = COLLEGE_JSON_LD_ID;
  } else if (normalizedUrl === '/explore/engineering' && seo) {
    jsonLd = serializeJsonLd(getEngineeringCategoryJsonLd(institutes, seo.description));
    jsonLdId = ENGINEERING_JSON_LD_ID;
  } else if (normalizedUrl === '/explore/bba' && seo) {
    jsonLd = serializeJsonLd(getBbaCategoryJsonLd(institutes, seo.description));
    jsonLdId = BBA_JSON_LD_ID;
  } else if (normalizedUrl === '/explore/mba' && seo) {
    jsonLd = serializeJsonLd(getMbaCategoryJsonLd(institutes, seo.description));
    jsonLdId = MBA_JSON_LD_ID;
  } else if (normalizedUrl === '/explore/mca' && seo) {
    jsonLd = serializeJsonLd(getMcaCategoryJsonLd(institutes, seo.description));
    jsonLdId = MCA_JSON_LD_ID;
  } else if (normalizedUrl === '/explore/bca' && seo) {
    jsonLd = serializeJsonLd(getBcaCategoryJsonLd(institutes, seo.description));
    jsonLdId = BCA_JSON_LD_ID;
  }

  return {
    appHtml,
    seo,
    jsonLd,
    jsonLdId,
  };
}
