import React, {StrictMode} from 'react';
import {renderToString} from 'react-dom/server';
import {StaticRouter} from 'react-router-dom';
import App, {
  COLLEGE_JSON_LD_ID,
  ENGINEERING_JSON_LD_ID,
  MBA_JSON_LD_ID,
  MCA_JSON_LD_ID,
  getCollegeJsonLd,
  getEngineeringCategoryJsonLd,
  getMbaCategoryJsonLd,
  getMcaCategoryJsonLd,
  getPageSeo,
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
  const appHtml = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App initialInstitutes={institutes} />
      </StaticRouter>
    </StrictMode>,
  );
  const seo = getPageSeo(url, institutes);
  const collegeId = url.startsWith('/college/') ? url.slice('/college/'.length) : '';
  const college = collegeId ? institutes.find(institute => institute.id === collegeId) : undefined;
  let jsonLd: string | null = null;
  let jsonLdId: string | null = null;

  if (college && seo) {
    jsonLd = serializeJsonLd(getCollegeJsonLd(college, seo.canonical, seo.description, seo.image));
    jsonLdId = COLLEGE_JSON_LD_ID;
  } else if (url === '/explore/engineering' && seo) {
    jsonLd = serializeJsonLd(getEngineeringCategoryJsonLd(institutes, seo.description));
    jsonLdId = ENGINEERING_JSON_LD_ID;
  } else if (url === '/explore/mba' && seo) {
    jsonLd = serializeJsonLd(getMbaCategoryJsonLd(institutes, seo.description));
    jsonLdId = MBA_JSON_LD_ID;
  } else if (url === '/explore/mca' && seo) {
    jsonLd = serializeJsonLd(getMcaCategoryJsonLd(institutes, seo.description));
    jsonLdId = MCA_JSON_LD_ID;
  }

  return {
    appHtml,
    seo,
    jsonLd,
    jsonLdId,
  };
}
