import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer as createNetServer} from 'node:net';
import {readFile, access} from 'node:fs/promises';
import {after, before, test} from 'node:test';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';
import {
  getBbaCardFeeLabel,
  getBbaCategoryJsonLd,
  getBcaCardFeeLabel,
  getBcaCategoryJsonLd,
  getEngineeringCardFeeLabel,
  getMbaCardFeeLabel,
  getMbaCategoryJsonLd,
  getMcaCardFeeLabel,
  getMcaCategoryJsonLd,
  getPageSeo,
  normalizeRoutePathname,
  BBA_JSON_LD_ID,
  BCA_JSON_LD_ID,
  MBA_JSON_LD_ID,
  MCA_JSON_LD_ID,
  updateRobotsMeta,
} from '../frontend/src/App.tsx';
import {GOOGLE_LISTS_BY_TAB} from '../frontend/src/components/Home.tsx';
import {INDORE_INSTITUTES, INDORE_LOCALITY_GROUPS} from '../frontend/src/data/indoreData.ts';
import {mergePartnerInstitute} from '../backend/partnerMerge.ts';
import {
  getStaticCollegeRoutes,
  getStaticEditorialRoutes,
  getStaticLocalityRoutes,
  renderPage,
} from '../frontend/src/entry-server.tsx';
import partnerHandler from '../frontend/api/college/[id].ts';
import {createSitemapXml, getSitemapPaths} from '../shared/sitemap.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverEntry = path.join(root, 'backend', 'server.ts');
const builtInColleges = INDORE_INSTITUTES.filter(institute => institute.type === 'college');
const categorySlugs = ['engineering', 'bba', 'bca', 'mba', 'mca', 'paramedical', 'pharmacy', 'bcom', 'bsc', 'law', 'medical', 'design'];
const baseRoutes = [
  '/',
  '/explore',
  ...categorySlugs.map(slug => `/explore/${slug}`),
  '/register',
  '/dashboard',
  '/reviews',
  '/blogs',
  '/about',
  '/careers',
  '/contact',
  '/college-portal',
  '/admin-panel',
];
let child;
let baseUrl;

async function findAvailablePort() {
  const server = createNetServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const {port} = server.address();
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return port;
}

async function startBackend() {
  const port = await findAvailablePort();
  const env = {...process.env, PORT: String(port), NODE_ENV: 'production', MONGODB_URI: ''};
  const processChild = spawn(process.execPath, ['--import=tsx', serverEntry], {
    cwd: root,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  processChild.stdout.on('data', chunk => { output += chunk.toString(); });
  processChild.stderr.on('data', chunk => { output += chunk.toString(); });

  const url = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (processChild.exitCode !== null) {
      throw new Error(`Backend exited during test startup: ${output}`);
    }
    try {
      const response = await fetch(`${url}/api/health`);
      if (response.ok) return {child: processChild, url};
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  processChild.kill();
  throw new Error(`Backend did not start in time: ${output}`);
}

async function stopBackend(processChild) {
  if (!processChild || processChild.exitCode !== null) return;
  processChild.kill();
  await new Promise(resolve => processChild.once('exit', resolve));
}

function createVercelResponse() {
  return {
    code: 200,
    headers: {},
    body: '',
    status(code) {
      this.code = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

const partnerFixture = id => ({
  id,
  name: 'Routing Test Partner College',
  type: 'college',
  category: 'Engineering',
  boardOrAffiliation: 'UGC',
  location: 'Indore',
  feePerAnnum: 100000,
  rating: 5,
  totalReviews: 0,
  image: '/logo.svg',
  description: 'Controlled fixture for routing tests.',
  facilities: [],
  establishedYear: 2024,
  coordinates: {lat: 22.7196, lng: 75.8577},
  coursesList: [],
  isPartnerRegistered: true,
});

function getSingleMatch(html, pattern, label, route) {
  const matches = [...html.matchAll(pattern)];
  assert.equal(matches.length, 1, `${label} tag count for ${route}`);
  return matches[0][1]
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');
}

function getHtmlSeo(html, route) {
  return {
    title: getSingleMatch(html, /<title>([^<]*)<\/title>/gi, 'title', route),
    description: getSingleMatch(html, /<meta name="description" content="([^"]*)"[^>]*\/>/gi, 'description', route),
    canonical: getSingleMatch(html, /<link rel="canonical" href="([^"]*)"[^>]*\/>/gi, 'canonical', route),
    ogUrl: getSingleMatch(html, /<meta property="og:url" content="([^"]*)"[^>]*\/>/gi, 'Open Graph URL', route),
    ogTitle: getSingleMatch(html, /<meta property="og:title" content="([^"]*)"[^>]*\/>/gi, 'Open Graph title', route),
    ogDescription: getSingleMatch(html, /<meta property="og:description" content="([^"]*)"[^>]*\/>/gi, 'Open Graph description', route),
    twitterUrl: getSingleMatch(html, /<meta name="twitter:url" content="([^"]*)"[^>]*\/>/gi, 'Twitter URL', route),
    twitterTitle: getSingleMatch(html, /<meta name="twitter:title" content="([^"]*)"[^>]*\/>/gi, 'Twitter title', route),
    twitterDescription: getSingleMatch(html, /<meta name="twitter:description" content="([^"]*)"[^>]*\/>/gi, 'Twitter description', route),
    robots: getSingleMatch(html, /<meta name="robots" content="([^"]*)"[^>]*\/>/gi, 'robots', route),
  };
}

async function readPrerenderedHtml(route) {
  const filePath = route === '/'
    ? path.join(root, 'dist', 'index.html')
    : path.join(root, 'dist', route.slice(1), 'index.html');
  return readFile(filePath, 'utf8');
}

function getInternalAnchorHrefs(html) {
  return [...html.matchAll(/<a\b[^>]*\bhref=(["'])(.*?)\1[^>]*>/gi)]
    .map(match => match[2].replaceAll('&amp;', '&'))
    .filter(href => href.startsWith('/'));
}

function parseSitemapXml(xml) {
  const tokens = xml.match(/<\?xml[^?]*\?>|<\/?[^>]+>|[^<]+/g) || [];
  assert.equal(tokens.join(''), xml, 'Sitemap must contain only well-formed XML tokens and text');
  assert.match(tokens[0] || '', /^<\?xml version="1\.0" encoding="UTF-8"\?>$/);

  const stack = [];
  const urls = [];
  let currentUrl = '';
  let sawRoot = false;

  for (const token of tokens.slice(1)) {
    if (token.startsWith('</')) {
      const name = token.slice(2, -1);
      assert.equal(stack.pop(), name, `Unexpected closing XML tag ${token}`);
      if (name === 'url') {
        urls.push(currentUrl);
        currentUrl = '';
      }
      continue;
    }

    if (token.startsWith('<')) {
      if (token.startsWith('<urlset ')) {
        assert.equal(token, '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
        assert.equal(sawRoot, false, 'Sitemap must have exactly one root element');
        assert.equal(stack.length, 0);
        sawRoot = true;
        stack.push('urlset');
      } else if (token === '<url>') {
        assert.equal(stack.at(-1), 'urlset');
        stack.push('url');
      } else if (token === '<loc>') {
        assert.equal(stack.at(-1), 'url');
        stack.push('loc');
      } else {
        assert.fail(`Unexpected XML element ${token}`);
      }
      continue;
    }

    if (stack.at(-1) === 'loc') {
      assert.doesNotMatch(token, /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-f]+;)/i);
      currentUrl += token
        .replaceAll('&amp;', '&')
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replaceAll('&quot;', '"')
        .replaceAll('&apos;', "'");
    } else {
      assert.match(token, /^\s*$/, 'Sitemap may only contain whitespace outside loc elements');
    }
  }

  assert.equal(sawRoot, true, 'Sitemap must have a urlset root element');
  assert.deepEqual(stack, [], 'All XML elements must be closed');
  return urls;
}

async function assertGeneratedSeo(route) {
  const filePath = path.join(root, 'dist', route.slice(1), 'index.html');
  const html = await readFile(filePath, 'utf8');
  const actual = getHtmlSeo(html, route);
  const expected = getPageSeo(route, INDORE_INSTITUTES);
  assert.ok(expected, `Expected SEO for ${route}`);
  assert.deepEqual(actual, {
    title: expected.title,
    description: expected.description,
    canonical: expected.canonical,
    ogUrl: expected.socialUrl,
    ogTitle: expected.title,
    ogDescription: expected.ogDescription,
    twitterUrl: expected.socialUrl,
    twitterTitle: expected.title,
    twitterDescription: expected.ogDescription,
    robots: expected.robots,
  }, `Generated metadata for ${route}`);
  return actual;
}

before(async () => {
  const running = await startBackend();
  child = running.child;
  baseUrl = running.url;
});

after(async () => {
  await stopBackend(child);
});

test('all built-in, base, and recognized locality routes are generated and render valid SEO', () => {
  const collegeRoutes = getStaticCollegeRoutes();
  const localityRoutes = getStaticLocalityRoutes();
  const editorialRoutes = getStaticEditorialRoutes();

  assert.equal(collegeRoutes.length, builtInColleges.length);
  assert.deepEqual(new Set(collegeRoutes), new Set(builtInColleges.map(institute => `/college/${institute.id}`)));
  assert.equal(localityRoutes.length, INDORE_LOCALITY_GROUPS.length);
  assert.equal(editorialRoutes.length, 48);
  assert.equal(baseRoutes.length, 11 + categorySlugs.length);

  for (const route of [...baseRoutes, ...collegeRoutes, ...localityRoutes, ...editorialRoutes]) {
    assert.ok(renderPage(route).seo, `Expected SEO for ${route}`);
  }
});

test('invalid college, category, locality, and unknown routes have no SEO metadata', () => {
  for (const route of [
    '/college/invalid-id',
    '/explore/unknown-category',
    '/locality/invalid-locality',
    '/this-page-does-not-exist',
    '/blogs/unknown-category',
    '/reviews/technical-college/unknown-perspective',
  ]) {
    assert.equal(renderPage(route).seo, null, route);
  }
});

test('prerendered locality and editorial pages have unique route-specific SEO metadata', async () => {
  const localityRoutes = getStaticLocalityRoutes();
  const editorialRoutes = getStaticEditorialRoutes();
  assert.equal(localityRoutes.length, INDORE_LOCALITY_GROUPS.length);
  assert.equal(editorialRoutes.length, 48);

  const routeSpecificMetadata = [];
  for (const route of [...localityRoutes, ...editorialRoutes]) {
    const metadata = await assertGeneratedSeo(route);
    assert.notEqual(metadata.title, 'Indore Colleges | Compare Courses, Fees & Admission', route);
    assert.notEqual(metadata.description, getPageSeo('/', INDORE_INSTITUTES).description, route);
    assert.equal(metadata.canonical, `https://indorecolleges.in${route}`, route);
    assert.equal(metadata.ogUrl, metadata.canonical, route);
    assert.equal(metadata.twitterUrl, metadata.canonical, route);
    routeSpecificMetadata.push(metadata);
  }

  const expectedCount = localityRoutes.length + editorialRoutes.length;
  assert.equal(new Set(routeSpecificMetadata.map(metadata => metadata.title)).size, expectedCount);
  assert.equal(new Set(routeSpecificMetadata.map(metadata => metadata.description)).size, expectedCount);
});

test('all generated college and category pages retain their route-specific SEO metadata', async () => {
  const collegeRoutes = getStaticCollegeRoutes();
  const categoryRoutes = categorySlugs.map(slug => `/explore/${slug}`);
  assert.equal(collegeRoutes.length, builtInColleges.length);
  assert.equal(categoryRoutes.length, categorySlugs.length);

  for (const route of [...collegeRoutes, ...categoryRoutes]) {
    const metadata = await assertGeneratedSeo(route);
    assert.equal(metadata.canonical, `https://indorecolleges.in${route}`, route);
    assert.equal(metadata.ogUrl, metadata.canonical, route);
    assert.equal(metadata.twitterUrl, metadata.canonical, route);
  }
});

test('utility routes are noindex and public SEO routes remain indexable in prerendered HTML', async () => {
  const utilityRoutes = ['/register', '/college-portal', '/dashboard', '/admin-panel'];
  for (const route of utilityRoutes) {
    const metadata = await assertGeneratedSeo(route);
    assert.equal(metadata.robots, 'noindex, follow', route);
    const html = await readPrerenderedHtml(route);
    const head = html.slice(0, html.indexOf('</head>'));
    assert.equal([...head.matchAll(/<meta name="robots"/gi)].length, 1, `${route} robots tag count`);
  }

  const publicRoutes = [
    '/',
    '/reviews',
    '/blogs',
    '/explore',
    '/about',
    '/careers',
    '/contact',
    '/explore/engineering',
    '/college/iit-indore',
    getStaticLocalityRoutes()[0],
    getStaticEditorialRoutes()[0],
  ];
  for (const route of publicRoutes) {
    const metadata = await assertGeneratedSeo(route);
    assert.equal(metadata.robots, 'index, follow', route);
  }

  const robotsTxt = await readFile(path.join(root, 'frontend', 'public', 'robots.txt'), 'utf8');
  assert.match(robotsTxt, /Sitemap:\s*https:\/\/indorecolleges\.in\/sitemap\.xml/);
  for (const route of utilityRoutes) {
    assert.doesNotMatch(robotsTxt, new RegExp(`^Disallow:\\s*${route.replaceAll('/', '\\/')}`, 'm'));
  }
});

test('client-side navigation resets robots metadata when SEO configuration is absent', () => {
  const originalDocument = globalThis.document;
  const metaTags = [];
  const createMetaTag = () => {
    const attributes = new Map([['name', 'robots']]);
    return {
      setAttribute(name, value) {
        attributes.set(name, value);
      },
      getAttribute(name) {
        return attributes.get(name) ?? null;
      },
      remove() {
        const index = metaTags.indexOf(this);
        if (index !== -1) metaTags.splice(index, 1);
      },
    };
  };
  const head = {
    querySelectorAll(selector) {
      const match = selector.match(/^meta\[name="([^"]+)"\]$/);
      return match ? metaTags.filter(tag => tag.getAttribute('name') === match[1]) : [];
    },
    appendChild(tag) {
      metaTags.push(tag);
      return tag;
    },
  };
  globalThis.document = {
    head,
    createElement(tagName) {
      assert.equal(tagName, 'meta');
      return createMetaTag();
    },
  };

  const assertRobots = expected => {
    assert.equal(metaTags.length, 1, 'There must be exactly one robots meta tag');
    assert.equal(metaTags[0].getAttribute('content'), expected);
  };

  try {
    metaTags.push(createMetaTag(), createMetaTag());
    updateRobotsMeta(getPageSeo('/dashboard', INDORE_INSTITUTES));
    assertRobots('noindex, follow');
    updateRobotsMeta(null);
    assertRobots('noindex, follow');

    updateRobotsMeta(getPageSeo('/', INDORE_INSTITUTES));
    assertRobots('index, follow');
    updateRobotsMeta(null);
    assertRobots('noindex, follow');

    updateRobotsMeta(null);
    assertRobots('noindex, follow');
    updateRobotsMeta(getPageSeo('/reviews', INDORE_INSTITUTES));
    assertRobots('index, follow');

    updateRobotsMeta(null);
    assertRobots('noindex, follow');
    updateRobotsMeta(getPageSeo('/register', INDORE_INSTITUTES));
    assertRobots('noindex, follow');
  } finally {
    if (originalDocument === undefined) {
      delete globalThis.document;
    } else {
      globalThis.document = originalDocument;
    }
  }
});

test('reviews and informational pages have unique, route-appropriate metadata', async () => {
  const routes = ['/reviews', '/blogs', '/explore', '/about', '/careers', '/contact'];
  const metadata = [];
  for (const route of routes) {
    metadata.push(await assertGeneratedSeo(route));
  }

  const reviews = metadata[0];
  assert.notEqual(reviews.title, getPageSeo('/', INDORE_INSTITUTES).title);
  assert.notEqual(reviews.description, getPageSeo('/', INDORE_INSTITUTES).description);
  assert.equal(reviews.canonical, 'https://indorecolleges.in/reviews');
  assert.equal(reviews.ogUrl, reviews.canonical);
  assert.equal(reviews.twitterUrl, reviews.canonical);
  assert.equal(reviews.ogTitle, reviews.title);
  assert.equal(reviews.ogDescription, reviews.description);
  assert.equal(reviews.twitterTitle, reviews.title);
  assert.equal(reviews.twitterDescription, reviews.description);

  const informational = metadata.slice(1);
  assert.equal(new Set(informational.map(page => page.description)).size, informational.length);
  assert.equal(new Set(informational.map(page => page.description)).size, routes.length - 1);
  for (const [page, topic] of informational.map((page, index) => [
    page,
    [/reviews|guides/i, /browse|colleges|course/i, /learn|mission|institutions/i, /careers|team/i, /contact|fees|counselling/i][index],
  ])) {
    assert.match(page.description, topic);
  }
  for (const page of informational) {
    assert.notEqual(page.description, getPageSeo('/', INDORE_INSTITUTES).description);
    assert.equal(page.ogUrl, page.canonical);
    assert.equal(page.twitterUrl, page.canonical);
  }
});

test('homepage H1 is visible before hydration and JSON-LD entity references are consistent', async () => {
  const html = await readPrerenderedHtml('/');
  const heading = html.match(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/i);
  assert.ok(heading, 'Homepage H1 must be present in generated HTML');
  assert.match(heading[2], /Find the best colleges of Indore/);
  assert.doesNotMatch(heading[1], /opacity\s*:\s*0(?:[;\s]|$)/i);

  const schemaScripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(schemaScripts.length, 1, 'Homepage must have one JSON-LD block');
  const schema = JSON.parse(schemaScripts[0][1]);
  const entities = schema['@graph'];
  const websites = entities.filter(entity => entity['@type'] === 'WebSite');
  const organizations = entities.filter(entity => entity['@type'] === 'EducationalOrganization');
  assert.equal(websites.length, 1);
  assert.equal(organizations.length, 1);
  assert.equal(websites[0]['@id'], 'https://indorecolleges.in/#website');
  assert.equal(websites[0].publisher['@id'], organizations[0]['@id']);
  assert.equal(organizations[0]['@id'], 'https://indorecolleges.in/#organization');
  assert.ok(
    (organizations[0].sameAs || []).every(url => !/^https:\/\/(www\.)?(facebook|twitter|instagram)\.com\/?$/i.test(url)),
    'sameAs must not contain generic social-network homepages',
  );
});

test('footer policy labels are not placeholder links', async () => {
  const footer = await readFile(path.join(root, 'frontend', 'src', 'components', 'Footer.tsx'), 'utf8');
  for (const label of ['Terms &amp; Conditions', 'Privacy Policy', 'Refund Policy']) {
    assert.doesNotMatch(footer, new RegExp(`<a\\s+href="#"[^>]*>${label}</a>`, 'i'));
  }
  const html = await readPrerenderedHtml('/');
  assert.doesNotMatch(html, /<a\b[^>]*href="#"[^>]*>(?:Terms &amp; Conditions|Privacy Policy|Refund Policy)<\/a>/i);
});

test('image hints use known logo dimensions and lazy-load only below-fold media', async () => {
  const homepage = await readPrerenderedHtml('/');
  assert.match(homepage, /<img\b[^>]*src="\/logo\.svg"[^>]*width="1123"[^>]*height="928"/i);
  assert.doesNotMatch(homepage, /<img\b[^>]*src="\/bg2\.jpeg"[^>]*loading="lazy"/i);

  const reviews = await readFile(path.join(root, 'frontend', 'src', 'components', 'ReviewsHierarchyTable.tsx'), 'utf8');
  assert.match(reviews, /src=\{video\.thumbnail\}[\s\S]{0,100}loading="lazy"/);
  const collegeDetail = await readFile(path.join(root, 'frontend', 'src', 'components', 'CollegeDetailPage.tsx'), 'utf8');
  assert.match(collegeDetail, /src=\{heroImage\}[\s\S]{0,100}alt=\{institute\.name\}/);
  assert.doesNotMatch(collegeDetail, /src=\{heroImage\}[\s\S]{0,100}loading="lazy"/);
});

test('prerendered locality and editorial navigation uses valid crawlable links', async () => {
  const localityRoutes = getStaticLocalityRoutes();
  const editorialRoutes = getStaticEditorialRoutes();
  const editorialRouteSet = new Set(editorialRoutes);
  const homepageHtml = await readPrerenderedHtml('/');
  const localityLinks = getInternalAnchorHrefs(homepageHtml)
    .filter(href => localityRoutes.includes(href));

  assert.equal(localityRoutes.length, INDORE_LOCALITY_GROUPS.length);
  assert.deepEqual([...localityLinks].sort(), [...localityRoutes].sort());
  assert.equal(localityLinks.length, new Set(localityLinks).size, 'Each locality card must have one unique href');

  const editorialNavigationLinks = [];
  for (const basePath of ['/reviews', '/blogs']) {
    const landingHtml = await readPrerenderedHtml(basePath);
    const categoryRoutes = editorialRoutes.filter(route =>
      route.startsWith(`${basePath}/`) && route.slice(basePath.length + 1).indexOf('/') === -1
    );
    const categoryLinks = getInternalAnchorHrefs(landingHtml)
      .filter(href => editorialRouteSet.has(href));

    assert.deepEqual([...categoryLinks].sort(), [...categoryRoutes].sort(), `${basePath} category links`);
    assert.equal(categoryLinks.length, new Set(categoryLinks).size, `${basePath} category links must be unique`);
    editorialNavigationLinks.push(...categoryLinks);

    for (const categoryRoute of categoryRoutes) {
      const categoryHtml = await readPrerenderedHtml(categoryRoute);
      const perspectiveRoutes = editorialRoutes.filter(route => route.startsWith(`${categoryRoute}/`));
      const perspectiveLinks = getInternalAnchorHrefs(categoryHtml)
        .filter(href => editorialRouteSet.has(href));

      assert.deepEqual(
        [...perspectiveLinks].sort(),
        [...perspectiveRoutes].sort(),
        `${categoryRoute} perspective links`,
      );
      assert.equal(
        perspectiveLinks.length,
        new Set(perspectiveLinks).size,
        `${categoryRoute} perspective links must be unique`,
      );
      editorialNavigationLinks.push(...perspectiveLinks);

      for (const perspectiveRoute of perspectiveRoutes) {
        const perspectiveHtml = await readPrerenderedHtml(perspectiveRoute);
        const breadcrumbLinks = getInternalAnchorHrefs(perspectiveHtml);
        assert.ok(breadcrumbLinks.includes(basePath), `${perspectiveRoute} must link to ${basePath}`);
        assert.ok(
          breadcrumbLinks.includes(categoryRoute),
          `${perspectiveRoute} must link to parent category ${categoryRoute}`,
        );
      }
    }
  }

  assert.equal(editorialRoutes.length, 48);
  assert.deepEqual([...new Set(editorialNavigationLinks)].sort(), [...editorialRoutes].sort());
  assert.equal(editorialNavigationLinks.length, 48, 'Editorial routes must be reached through unique anchors');
  for (const href of [...localityLinks, ...editorialNavigationLinks]) {
    assert.ok(
      localityRoutes.includes(href) || editorialRouteSet.has(href),
      `Unexpected internal navigation target ${href}`,
    );
    const response = await fetch(`${baseUrl}${href}`);
    assert.equal(response.status, 200, `Crawlable internal link ${href}`);
  }
});

test('Vercel config provides 308 normalization and no homepage fallback rewrite', async () => {
  const config = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8'));
  const redirects = new Map(config.redirects.map(rule => [rule.source, rule]));
  const expectedRedirects = [
    ['/EXPLORE', '/explore'],
    ['/EXPLORE/ENGINEERING', '/explore/engineering'],
    ['/EXPLORE/BBA', '/explore/bba'],
    ['/EXPLORE/BCA', '/explore/bca'],
    ['/EXPLORE/MBA', '/explore/mba'],
    ['/EXPLORE/MCA', '/explore/mca'],
    ['/EXPLORE/PARAMEDICAL', '/explore/paramedical'],
    ['/EXPLORE/PHARMACY', '/explore/pharmacy'],
    ['/EXPLORE/BCOM', '/explore/bcom'],
    ['/EXPLORE/BSC', '/explore/bsc'],
    ['/EXPLORE/LAW', '/explore/law'],
    ['/EXPLORE/MEDICAL', '/explore/medical'],
    ['/EXPLORE/DESIGN', '/explore/design'],
    ['/COLLEGE/IIT-INDORE', '/college/iit-indore'],
  ];

  assert.equal(config.trailingSlash, false);
  for (const [source, destination] of expectedRedirects) {
    assert.deepEqual(redirects.get(source), {source, destination, permanent: true});
  }
  assert.equal(config.rewrites.some(rule => rule.source === '/(.*)'), false);
  assert.ok(config.rewrites.some(rule => rule.source === '/college/:id' && rule.destination === '/api/college/:id'));
  assert.equal(
    config.functions['api/college/**/*.ts'].includeFiles,
    'dist/{index.html,404.html,college/**/index.html}',
  );
  await access(path.join(root, 'api', 'college', '[id].ts'));
});

test('production HTTP server serves all generated routes and returns genuine 404s', async () => {
  const collegeRoutes = getStaticCollegeRoutes();
  const localityRoutes = getStaticLocalityRoutes();
  const editorialRoutes = getStaticEditorialRoutes();

  for (const route of [...baseRoutes, ...collegeRoutes, ...localityRoutes, ...editorialRoutes]) {
    const response = await fetch(`${baseUrl}${route}`);
    assert.equal(response.status, 200, route);
    assert.match(response.headers.get('content-type') || '', /text\/html/i, route);
    const html = await response.text();
    assert.match(html, /<title>[^<]+<\/title>/i, route);
    assert.match(html, /<link rel="canonical" href="[^"]+"/i, route);
  }

  for (const route of [
    '/college/invalid-id',
    '/explore/unknown-category',
    '/locality/invalid-locality',
    '/this-page-does-not-exist',
    '/blogs/unknown-category',
    '/reviews/technical-college/unknown-perspective',
  ]) {
    const response = await fetch(`${baseUrl}${route}`);
    assert.equal(response.status, 404, route);
    const html = await response.text();
    assert.match(html, /Page not found|Not Found/i, route);
    assert.doesNotMatch(html, /rel="canonical"/i, route);
  }

  const sitemapXml = await readFile(path.join(root, 'dist', 'sitemap.xml'), 'utf8');
  const sitemapUrls = parseSitemapXml(sitemapXml);
  const sitemapPaths = sitemapUrls.map(url => {
    const parsedUrl = new URL(url);
    assert.equal(parsedUrl.origin, 'https://indorecolleges.in');
    assert.equal(parsedUrl.pathname + parsedUrl.search + parsedUrl.hash, parsedUrl.pathname);
    return parsedUrl.pathname;
  });
  const expectedPublicMiscRoutes = ['/explore', '/blogs', '/about', '/careers', '/contact', '/useful-information'];
  assert.equal(sitemapPaths.length, expectedPublicMiscRoutes.length + categorySlugs.length + builtInColleges.length + INDORE_LOCALITY_GROUPS.length + editorialRoutes.length + 2);
  assert.equal(sitemapPaths.filter(route => route === '/').length, 1);
  assert.equal(sitemapPaths.filter(route => /^\/explore\/[^/]+$/.test(route)).length, categorySlugs.length);
  assert.equal(sitemapPaths.filter(route => route.startsWith('/college/')).length, builtInColleges.length);
  assert.equal(sitemapPaths.filter(route => route.startsWith('/locality/')).length, INDORE_LOCALITY_GROUPS.length);
  assert.equal(sitemapPaths.filter(route => /^\/(reviews|blogs)\//.test(route)).length, editorialRoutes.length);
  assert.equal(sitemapPaths.filter(route => route === '/reviews').length, 1);
  assert.equal(sitemapPaths.filter(route => expectedPublicMiscRoutes.includes(route)).length, expectedPublicMiscRoutes.length);
  const expectedSitemapPaths = getSitemapPaths(
    collegeRoutes,
    [],
    localityRoutes,
    editorialRoutes,
  );
  assert.deepEqual(new Set(sitemapPaths), new Set(expectedSitemapPaths));
  assert.equal(sitemapPaths.length, new Set(sitemapPaths).size, 'Sitemap URLs must be unique');

  const categoryRoutes = categorySlugs.map(slug => `/explore/${slug}`);
  for (const route of [
    ...collegeRoutes,
    ...categoryRoutes,
    ...localityRoutes,
    ...editorialRoutes,
    '/',
    '/reviews',
    ...expectedPublicMiscRoutes,
  ]) {
    assert.ok(sitemapPaths.includes(route), `Expected sitemap route ${route}`);
  }

  for (const route of [
    '/register',
    '/dashboard',
    '/college-portal',
    '/admin-panel',
  ]) {
    assert.ok(!sitemapPaths.includes(route), `Private utility route must not be in sitemap: ${route}`);
  }

  const vercelConfig = JSON.parse(await readFile(path.join(root, 'frontend', 'vercel.json'), 'utf8'));
  assert.deepEqual(vercelConfig.routes[0], {handle: 'filesystem'});
  assert.deepEqual(vercelConfig.routes[1], {src: '/sitemap.xml', dest: '/api/sitemap'});

  for (const route of sitemapPaths) {
    const response = await fetch(`${baseUrl}${route}`);
    assert.equal(response.status, 200, `Sitemap route ${route}`);
  }
});

test('sitemap generator includes only canonical public route shapes and deduplicates URLs', () => {
  const routes = getSitemapPaths(
    ['/college/iit-indore', '/college/iit-indore', '/college/invalid id'],
    [],
    ['/locality/indore-city', '/locality/not a locality'],
    ['/reviews/technical-college', '/blogs/technical-college/review-by-actual-students', '/blogs/unknown/path/extra'],
  );
  const xml = createSitemapXml([...routes, ...routes, '/admin-panel', '/dashboard']);
  const urls = parseSitemapXml(xml);

  assert.equal(urls.length, new Set(urls).size);
  assert.ok(urls.includes('https://indorecolleges.in/reviews'));
  assert.ok(urls.includes('https://indorecolleges.in/college/iit-indore'));
  assert.ok(urls.includes('https://indorecolleges.in/locality/indore-city'));
  assert.ok(urls.includes('https://indorecolleges.in/reviews/technical-college'));
  assert.ok(urls.includes('https://indorecolleges.in/blogs/technical-college/review-by-actual-students'));
  assert.ok(!urls.some(url => /admin-panel|dashboard|invalid|extra/.test(url)));
});

test('unknown APIs return JSON 404 and counseling remains authorization-protected', async () => {
  const unknown = await fetch(`${baseUrl}/api/does-not-exist`);
  assert.equal(unknown.status, 404);
  assert.match(unknown.headers.get('content-type') || '', /application\/json/i);
  assert.deepEqual(await unknown.json(), {error: 'API endpoint not found.'});

  const counseling = await fetch(`${baseUrl}/api/counseling`);
  assert.equal(counseling.status, 401);
  assert.deepEqual(await counseling.json(), {error: 'A valid admin session is required.'});

  const institutes = await fetch(`${baseUrl}/api/institutes`);
  assert.match(institutes.headers.get('content-type') || '', /application\/json/i);
  if (institutes.ok) assert.equal(Array.isArray(await institutes.json()), true);
});

test('partner handler serves static profiles and distinguishes partner outcomes', async () => {
  const originalFetch = globalThis.fetch;
  try {
    const builtInResponse = createVercelResponse();
    await partnerHandler({method: 'GET', query: {id: 'iit-indore'}}, builtInResponse);
    assert.equal(builtInResponse.code, 200);
    assert.match(builtInResponse.body, /Indian Institute of Technology/);

    const approvedId = 'routing-approved-fixture';
    globalThis.fetch = async () => new Response(JSON.stringify([partnerFixture(approvedId)]), {
      status: 200,
      headers: {'Content-Type': 'application/json'},
    });
    const approvedResponse = createVercelResponse();
    await partnerHandler({method: 'GET', query: {id: approvedId}}, approvedResponse);
    assert.equal(approvedResponse.code, 200);
    assert.match(approvedResponse.body, /Routing Test Partner College/);

    const unapprovedId = 'routing-unapproved-fixture';
    globalThis.fetch = async () => new Response(JSON.stringify([
      {...partnerFixture(unapprovedId), isPartnerRegistered: false},
    ]), {status: 200, headers: {'Content-Type': 'application/json'}});
    const unapprovedResponse = createVercelResponse();
    await partnerHandler({method: 'GET', query: {id: unapprovedId}}, unapprovedResponse);
    assert.equal(unapprovedResponse.code, 404);

    const missingResponse = createVercelResponse();
    await partnerHandler({method: 'GET', query: {id: 'routing-missing-fixture'}}, missingResponse);
    assert.equal(missingResponse.code, 404);

    globalThis.fetch = async () => {
      throw new Error('Controlled backend outage fixture');
    };
    const unavailableResponse = createVercelResponse();
    await partnerHandler({method: 'GET', query: {id: 'routing-outage-fixture'}}, unavailableResponse);
    assert.equal(unavailableResponse.code, 503);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('partner merge protects curated SGSITS fields while allowing other partner overrides', () => {
  const sgsits = INDORE_INSTITUTES.find(institute => institute.id === 'sgsits');
  const otherCollege = INDORE_INSTITUTES.find(institute => institute.id === 'iit-indore');
  assert.ok(sgsits);
  assert.ok(otherCollege);

  const sgsitsPartner = {
    ...sgsits,
    name: 'Partner override',
    description: 'Partner description',
    feePerAnnum: 1,
    rating: 1,
    totalReviews: 1100,
    boardOrAffiliation: 'DAVV',
    regulatoryApprovals: ['Unsupported approval'],
    coursesList: [],
    placements: undefined,
    isDirectoryVerified: true,
    brochureUrl: '/partner-brochure.pdf',
    isPartnerRegistered: true,
  };
  const mergedSgsits = mergePartnerInstitute(sgsits, sgsitsPartner);
  assert.equal(mergedSgsits.name, sgsits.name);
  assert.equal(mergedSgsits.description, sgsits.description);
  assert.equal(mergedSgsits.feePerAnnum, sgsits.feePerAnnum);
  assert.equal(mergedSgsits.rating, sgsits.rating);
  assert.equal(mergedSgsits.totalReviews, sgsits.totalReviews);
  assert.equal(mergedSgsits.boardOrAffiliation, sgsits.boardOrAffiliation);
  assert.deepEqual(mergedSgsits.regulatoryApprovals, sgsits.regulatoryApprovals);
  assert.deepEqual(mergedSgsits.coursesList, sgsits.coursesList);
  assert.deepEqual(mergedSgsits.placements, sgsits.placements);
  assert.equal(mergedSgsits.isDirectoryVerified, sgsits.isDirectoryVerified);
  assert.equal(mergedSgsits.brochureUrl, sgsitsPartner.brochureUrl);

  const otherPartner = {
    ...otherCollege,
    description: 'Partner-managed description',
    rating: 3.2,
    feePerAnnum: 12345,
    isPartnerRegistered: true,
  };
  const mergedOther = mergePartnerInstitute(otherCollege, otherPartner);
  assert.equal(mergedOther.description, otherPartner.description);
  assert.equal(mergedOther.rating, otherPartner.rating);
  assert.equal(mergedOther.feePerAnnum, otherPartner.feePerAnnum);
});

test('MCA fee helper and prerendered /explore/mca cards display isolated verified labels without regressions', async () => {
  const expectedMcaIds = [
    'sgsits',
    'acropolis',
    'medi-caps-university',
    'iips-davv',
    'davv',
    'svim-indore',
    'sage-university',
    'chameli-devi',
    'oriental-university',
    'gujarati-professional',
  ];
  const expectedLabels = {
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

  for (const id of expectedMcaIds) {
    const institute = INDORE_INSTITUTES.find(item => item.id === id);
    assert.ok(institute, `Missing institute ${id}`);
    assert.equal(getMcaCardFeeLabel(institute), expectedLabels[id]);
  }

  // Fallback helper never falls back to shared feePerAnnum
  const pendingMock = {
    ...partnerFixture('mock-pending-mca'),
    feePerAnnum: 999000,
    coursesList: [{name: 'Master of Computer Applications [MCA]', duration: '2 Years', fees: 'Varies'}],
  };
  assert.equal(getMcaCardFeeLabel(pendingMock), 'Fee verification pending');

  const noMcaMock = {
    ...partnerFixture('mock-no-mca'),
    feePerAnnum: 888000,
    coursesList: [{name: 'Master of Business Administration [MBA]', duration: '2 Years', fees: '₹1,00,000/year'}],
  };
  assert.equal(getMcaCardFeeLabel(noMcaMock), 'Fee verification pending');

  const integratedOnlyMock = {
    ...partnerFixture('mock-int-mca'),
    feePerAnnum: 777000,
    coursesList: [{name: 'Integrated MCA', duration: '5 Years', fees: '₹50,000/year', academicYear: '2026–27'}],
  };
  assert.equal(getMcaCardFeeLabel(integratedOnlyMock), '₹50,000/year (2026–27) (5-Yr Integrated Only)');

  const mcaHtml = await readPrerenderedHtml('/explore/mca');
  const mcaCardHrefs = [...mcaHtml.matchAll(/<a\b[^>]*>/gi)]
    .map(m => m[0])
    .filter(tag => tag.includes('font-extrabold') && tag.includes('/college/'))
    .map(tag => tag.match(/href="([^"]+)"/)?.[1]);
  assert.deepEqual(mcaCardHrefs, expectedMcaIds.map(id => `/college/${id}`));

  for (const id of expectedMcaIds) {
    assert.ok(mcaHtml.includes(expectedLabels[id]), `Expected label for ${id} in /explore/mca HTML`);
  }
  const stripComments = html => html.replace(/<!--[\s\S]*?-->/g, '');
  const cleanMcaHtml = stripComments(mcaHtml);
  for (const staleLabel of ['₹95k/year', '₹234k/year', '₹68k/year', '₹45k/year', '₹60k/year</span>', '₹125k/year', '₹78k/year', '₹100k/year', '₹48k/year', '₹2.77 Lakhs', '₹1,07,000']) {
    assert.doesNotMatch(cleanMcaHtml, new RegExp(staleLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  const mainMcaHtml = mcaHtml.split('<footer')[0];
  for (const sourceDomain of ['afrcmp.org', 'sgsits.ac.in', 'aitr.ac.in', 'medicaps.ac.in', 'iips.edu.in', 'dauniv.ac.in', 'svimi.org', 'cdgi.edu.in', 'oui.edu.in', 'srgpgpi.in']) {
    assert.doesNotMatch(mainMcaHtml, new RegExp(sourceDomain.replace('.', '\\.'), 'i'));
  }

  // Verify DAVV and SVIMS admission text fixes
  const davvRecord = INDORE_INSTITUTES.find(item => item.id === 'davv');
  assert.doesNotMatch(davvRecord.selectionCriteria || '', /CUET-PG[^.]*\bMCA\b/i);
  assert.match(davvRecord.selectionCriteria || '', /MCA[\s\S]*MP DTE/i);

  const svimsRecord = INDORE_INSTITUTES.find(item => item.id === 'svim-indore');
  assert.doesNotMatch(svimsRecord.selectionCriteria || '', /CMAT[\s\S]*for MBA & MCA/i);
  assert.match(svimsRecord.selectionCriteria || '', /CMAT not applicable.*MCA/i);

  // Engineering, MBA and BBA regression checks (strip React SSR hydration comments)
  const engHtml = stripComments(await readPrerenderedHtml('/explore/engineering'));
  assert.ok(engHtml.includes('B.Tech fee: ₹62,000 (Annual Benchmark; ₹1.42L–2.48L total)'));
  assert.ok(engHtml.includes('B.Tech fee: ₹3.04 Lakhs Total Tuition (2026 estimate)'));
  assert.ok(engHtml.includes('B.Tech fee: ₹5.77 Lakhs - ₹12.77 Lakhs (Total Fees)'));
  assert.ok(engHtml.includes('B.Tech fee: ₹68,600 - ₹1,16,000/year (Listed Schedule; varies by branch)'));
  assert.ok(engHtml.includes('B.Tech fee: Contact institute (verification pending)'));
  assert.ok(!engHtml.includes('₹62k/year') && !engHtml.includes('₹76k/year') && !engHtml.includes('₹234k/year') && !engHtml.includes('₹75k/year'));
  assert.equal(getEngineeringCardFeeLabel({
    ...partnerFixture('mock-no-btech'),
    feePerAnnum: 777000,
  }), 'B.Tech fee verification pending');
  assert.equal(getEngineeringCardFeeLabel({
    ...partnerFixture('mock-contact-btech'),
    feePerAnnum: 75000,
    coursesList: [{
      name: 'Bachelor of Technology (B.Tech) in Computer Science',
      fees: 'Contact institute for current fees',
    }],
  }), 'B.Tech fee: Contact institute (verification pending)');

  const bbaHtml = stripComments(await readPrerenderedHtml('/explore/bba'));
  assert.ok(bbaHtml.includes('BBA fee verification pending'));
  assert.ok(bbaHtml.includes('BBA fee: ₹2.60 Lakhs - ₹2.75 Lakhs (Per Year)'));
  assert.ok(!bbaHtml.includes('₹1200k/year') && !bbaHtml.includes('₹75k/year') && !bbaHtml.includes('₹81k/year'));
  assert.equal(getBbaCardFeeLabel({
    ...partnerFixture('mock-no-bba'),
    feePerAnnum: 777000,
  }), 'BBA fee verification pending');
  assert.equal(getBbaCardFeeLabel({
    ...partnerFixture('mock-pending-bba'),
    coursesList: [{
      name: 'Bachelor of Business Administration [BBA]',
      fees: '₹1,00,000/year',
      sourceStatus: 'pending-direct-source',
    }],
  }), 'BBA fee: ₹1,00,000/year (Pending Verification)');

  const mbaHtml = stripComments(await readPrerenderedHtml('/explore/mba'));
  const symbiosis = INDORE_INSTITUTES.find(item => item.id === 'symbiosis-university');
  assert.ok(symbiosis && mbaHtml.includes(getMbaCardFeeLabel(symbiosis)));
  assert.ok(!mbaHtml.includes('Indian Institute of Management (IIM) Indore'));
});

test('BBA category SEO, structured data, content, links, and fixed listing order', async () => {
  const bbaHtml = await readPrerenderedHtml('/explore/bba');
  const seo = getHtmlSeo(bbaHtml, '/explore/bba');
  assert.equal(seo.title, 'Best BBA Colleges in Indore 2026 | Fees & Admission');
  assert.equal(
    seo.description,
    'Explore the best BBA colleges in Indore. Compare courses, available fees, eligibility, admission processes, specializations and placement information.',
  );
  assert.equal(seo.canonical, 'https://indorecolleges.in/explore/bba');
  assert.equal(seo.robots, 'index, follow');
  assert.equal(seo.ogTitle, seo.title);
  assert.equal(seo.ogDescription, seo.description);
  assert.equal(seo.ogUrl, seo.canonical);
  assert.equal(seo.twitterTitle, seo.title);
  assert.equal(seo.twitterDescription, seo.description);
  assert.equal(seo.twitterUrl, seo.canonical);
  assert.ok(getSitemapPaths().includes('/explore/bba'));

  const h1Matches = [...bbaHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.equal(h1Matches.length, 1, 'BBA page must have exactly one H1');
  assert.equal(h1Matches[0][1].replace(/<[^>]+>/g, '').trim(), 'Best BBA Colleges in Indore');

  const expectedBbaIds = [
    'symbiosis-university',
    'nmims-indore',
    'pimr',
    'malwa-group-of-institutes',
    'acropolis',
    'sage-university',
    'ims-davv',
    'jaipuria-indore',
    'ips-ibmr',
    'gacc-indore',
  ];
  const visibleProfileHrefs = [...bbaHtml.matchAll(/<a\b([^>]*)href="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/gi)]
    .filter(([, beforeHref, , afterHref]) => `${beforeHref}${afterHref}`.includes('text-left font-extrabold'))
    .map(([, , href]) => href);
  assert.deepEqual(visibleProfileHrefs, expectedBbaIds.map(id => `/college/${id}`));
  for (const id of expectedBbaIds) {
    const institute = INDORE_INSTITUTES.find(item => item.id === id);
    const instituteWideFee = `₹${(institute.feePerAnnum / 1000).toFixed(0)}k/year`;
    assert.ok(!bbaHtml.includes(instituteWideFee), `BBA list must not show institute-wide fee for ${id}`);
  }

  const breadcrumbMatch = bbaHtml.match(/<nav\b[^>]*aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/i);
  assert.ok(breadcrumbMatch, 'BBA page must render visible Breadcrumb nav');
  assert.ok(breadcrumbMatch[1].includes('href="/"'));
  assert.ok(breadcrumbMatch[1].includes('href="/explore"'));
  assert.match(breadcrumbMatch[1], /BBA/);

  const schemaScripts = [...bbaHtml.matchAll(/<script\b([^>]*)type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  for (const [, , json] of schemaScripts) {
    assert.doesNotThrow(() => JSON.parse(json), 'Every BBA page JSON-LD script must contain valid JSON');
  }
  const categoryScripts = schemaScripts.filter(([, attrs]) => attrs.includes(`id="${BBA_JSON_LD_ID}"`));
  assert.equal(categoryScripts.length, 1, 'BBA page must contain exactly one BBA category JSON-LD script');
  assert.equal(schemaScripts.length, 2, 'BBA page must contain only sitewide JSON-LD and BBA category JSON-LD');
  const bbaJsonLd = JSON.parse(categoryScripts[0][2]);
  const bbaGraph = bbaJsonLd['@graph'];
  assert.equal(bbaGraph.filter(entity => entity['@type'] === 'FAQPage').length, 0);
  const collectionPage = bbaGraph.find(entity => entity['@type'] === 'CollectionPage');
  const breadcrumbList = bbaGraph.find(entity => entity['@type'] === 'BreadcrumbList');
  const itemList = bbaGraph.find(entity => entity['@type'] === 'ItemList');
  assert.ok(collectionPage && breadcrumbList && itemList);
  assert.equal(collectionPage.url, 'https://indorecolleges.in/explore/bba');
  assert.equal(breadcrumbList.itemListElement.length, 3);
  assert.equal(itemList.numberOfItems, 10);
  assert.deepEqual(
    itemList.itemListElement.map(item => [item.position, item.name, item.url]),
    expectedBbaIds.map((id, index) => [
      index + 1,
      INDORE_INSTITUTES.find(institute => institute.id === id).name,
      `https://indorecolleges.in/college/${id}`,
    ]),
  );
  assert.deepEqual(getBbaCategoryJsonLd(INDORE_INSTITUTES, seo.description), bbaJsonLd);
  const gacc = INDORE_INSTITUTES.find(institute => institute.id === 'gacc-indore');
  assert.ok(gacc);
  assert.ok(gacc.coursesList.some(course => /\bBBA\b/i.test(course.name)), 'The new #10 college must list BBA');
  assert.ok(gacc.coursesList.some(course => /\bMBA\b/i.test(course.name)), 'The new #10 college must list MBA');

  assert.ok(
    bbaHtml.indexOf('text-left font-extrabold') < bbaHtml.indexOf('Students comparing top BBA colleges in Indore'),
    'BBA guidance must appear after the college listing, not below the main heading',
  );
  assert.match(bbaHtml, /BBA Colleges in Indore – Information Guide/i);
  const bbaFaqMatches = [...bbaHtml.matchAll(/<details\b([^>]*)class="bba-faq-item group"[^>]*>/gi)];
  assert.equal(bbaFaqMatches.length, 6, 'BBA guide must use six Engineering-style FAQ sections');
  for (const match of bbaFaqMatches) {
    assert.doesNotMatch(match[1], /\bopen\b/i, 'BBA FAQ sections must be collapsed by default');
  }
  assert.match(bbaHtml, /Students comparing top BBA colleges in Indore/i);
  assert.match(bbaHtml, /BBA durations recorded in the listed profiles range from 3 years to 3–4 years/i);
  assert.match(bbaHtml, /NPAT for NMIMS BBA and 10\+2 merit for IPS Academy IBMR/i);
  assert.match(bbaHtml, /compare BBA fees in Indore/i);
  assert.match(bbaHtml, /private, government and university-based options/i);
  assert.match(bbaHtml, /institute-wide placement figures do not necessarily represent BBA results/i);
  const bbaHrefs = getInternalAnchorHrefs(bbaHtml);
  for (const target of [
    '/',
    '/explore',
    '/explore/engineering',
    '/explore/mba',
    '/explore/mca',
    '/explore/bca',
    '/useful-information#trending-bba-mba-branches',
    '/useful-information#top-entrance-exams-after-12th',
    ...expectedBbaIds.map(id => `/college/${id}`),
  ]) {
    assert.ok(bbaHrefs.includes(target), `BBA page must link to ${target}`);
  }
  const backToStreamsLink = bbaHtml.match(/<a\b[^>]*id="btn-back-to-streams"[^>]*>/i);
  assert.ok(backToStreamsLink, 'BBA back-to-streams control must be a crawlable <a> link');
  assert.match(backToStreamsLink[0], /href="\/explore"/i);
  assert.match(backToStreamsLink[0], /aria-label="Back to Streams"/i);
  const engHtml = await readPrerenderedHtml('/explore/engineering');
  assert.match(engHtml, /<button\b[^>]*id="btn-back-to-streams"/i, 'Engineering back-to-streams control must remain unchanged');

  // Trailing-slash SEO normalization (getPageSeo, renderPage, and production HTTP server)
  assert.equal(normalizeRoutePathname('/explore/bba/'), '/explore/bba');
  assert.equal(normalizeRoutePathname('/'), '/');
  assert.deepEqual(
    getPageSeo('/explore/bba/', INDORE_INSTITUTES),
    getPageSeo('/explore/bba', INDORE_INSTITUTES),
  );
  assert.deepEqual(
    getPageSeo('/explore/mba/', INDORE_INSTITUTES),
    getPageSeo('/explore/mba', INDORE_INSTITUTES),
  );
  assert.deepEqual(
    getPageSeo('/explore/engineering/', INDORE_INSTITUTES),
    getPageSeo('/explore/engineering', INDORE_INSTITUTES),
  );
  assert.deepEqual(
    getPageSeo('/college/pimr/', INDORE_INSTITUTES),
    getPageSeo('/college/pimr', INDORE_INSTITUTES),
  );
  assert.equal(getPageSeo('/register/', INDORE_INSTITUTES)?.robots, 'noindex, follow');
  assert.equal(getPageSeo('/does-not-exist/', INDORE_INSTITUTES), null);
  assert.equal(getPageSeo('/explore/unknown-category/', INDORE_INSTITUTES), null);

  const bbaTrailingSsr = renderPage('/explore/bba/');
  assert.deepEqual(bbaTrailingSsr.seo, getPageSeo('/explore/bba', INDORE_INSTITUTES));
  assert.equal(bbaTrailingSsr.jsonLdId, BBA_JSON_LD_ID);
  assert.deepEqual(JSON.parse(bbaTrailingSsr.jsonLd), bbaJsonLd);

  const directBbaResponse = await fetch(`${baseUrl}/explore/bba`, {redirect: 'manual'});
  assert.equal(directBbaResponse.status, 200, 'Clean /explore/bba must return 200 without trailing-slash redirect');
  const trailingBbaResponse = await fetch(`${baseUrl}/explore/bba/?utm=audit`, {redirect: 'manual'});
  assert.equal(trailingBbaResponse.status, 308, 'Trailing-slash /explore/bba/ must redirect 308 to clean canonical path');
  assert.equal(trailingBbaResponse.headers.get('location'), '/explore/bba?utm=audit');
  const unknownTrailingResponse = await fetch(`${baseUrl}/does-not-exist/`);
  assert.equal(unknownTrailingResponse.status, 404, 'Unknown trailing-slash route must still resolve to 404');

  const mbaHtml = await readPrerenderedHtml('/explore/mba');
  const visibleMbaHrefs = [...mbaHtml.matchAll(/<a\b([^>]*)href="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/gi)]
    .filter(([, beforeHref, , afterHref]) => `${beforeHref}${afterHref}`.includes('text-left font-extrabold'))
    .map(([, , href]) => href);
  assert.deepEqual(visibleMbaHrefs, expectedBbaIds.map(id => `/college/${id}`));
  assert.ok(!visibleMbaHrefs.includes('/college/iim-indore'));
  const mbaSchemaScript = [...mbaHtml.matchAll(/<script\b([^>]*)type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .find(([, attrs]) => attrs.includes(`id="${MBA_JSON_LD_ID}"`));
  assert.ok(mbaSchemaScript, 'MBA page must contain its category JSON-LD');
  const mbaJsonLd = JSON.parse(mbaSchemaScript[2]);
  const mbaItemList = mbaJsonLd['@graph'].find(entity => entity['@type'] === 'ItemList');
  assert.deepEqual(
    mbaItemList.itemListElement.map(item => item.url),
    expectedBbaIds.map(id => `https://indorecolleges.in/college/${id}`),
  );
  assert.deepEqual(getMbaCategoryJsonLd(INDORE_INSTITUTES, getPageSeo('/explore/mba', INDORE_INSTITUTES).description), mbaJsonLd);
});

test('MCA category SEO, structured data, breadcrumbs, guide content, internal links, and homepage tab integrity', async () => {
  const mcaHtml = await readPrerenderedHtml('/explore/mca');
  const seo = getHtmlSeo(mcaHtml, '/explore/mca');
  assert.equal(seo.title, 'Best MCA Colleges in Indore 2026 | Fees & Admission');
  assert.equal(
    seo.description,
    'Compare the best MCA colleges in Indore by course fees, admission process, eligibility, specializations, course duration and placement information.',
  );
  assert.equal(seo.canonical, 'https://indorecolleges.in/explore/mca');
  assert.equal(seo.robots, 'index, follow');

  // Exactly one H1
  const h1Matches = [...mcaHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.equal(h1Matches.length, 1, 'MCA page must have exactly one H1');
  assert.equal(h1Matches[0][1].replace(/<[^>]+>/g, '').trim(), 'Best MCA Colleges in Indore');

  // Breadcrumb nav and crawlable stream links
  const breadcrumbMatch = mcaHtml.match(/<nav\b[^>]*aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/i);
  assert.ok(breadcrumbMatch, 'MCA page must render visible Breadcrumb nav');
  assert.ok(breadcrumbMatch[1].includes('href="/"'));
  assert.ok(breadcrumbMatch[1].includes('href="/explore"'));
  assert.match(breadcrumbMatch[1], /MCA/);
  assert.match(mcaHtml, /<a\b[^>]*id="btn-back-to-streams"[^>]*href="\/explore"/i);
  assert.match(mcaHtml, /<a\b[^>]*id="link-all-streams"[^>]*href="\/explore"/i);

  // Category JSON-LD validation (CollectionPage + BreadcrumbList + ItemList, no FAQPage, no duplicate blocks)
  const schemaScripts = [...mcaHtml.matchAll(/<script\b([^>]*)type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  const mcaCategoryScripts = schemaScripts.filter(([, attrs]) => attrs.includes(`id="${MCA_JSON_LD_ID}"`));
  assert.equal(mcaCategoryScripts.length, 1, 'MCA page must contain exactly one mca-category-seo-jsonld script');
  assert.equal(schemaScripts.length, 2, 'MCA page must contain only sitewide JSON-LD and MCA category JSON-LD');

  const expectedMcaIds = [
    'sgsits',
    'acropolis',
    'medi-caps-university',
    'iips-davv',
    'davv',
    'svim-indore',
    'sage-university',
    'chameli-devi',
    'oriental-university',
    'gujarati-professional',
  ];
  const mcaGraph = JSON.parse(mcaCategoryScripts[0][2])['@graph'];
  assert.equal(mcaGraph.filter(entity => entity['@type'] === 'FAQPage').length, 0, 'Do not emit FAQPage schema');
  const collectionPage = mcaGraph.find(entity => entity['@type'] === 'CollectionPage');
  const breadcrumbList = mcaGraph.find(entity => entity['@type'] === 'BreadcrumbList');
  const itemList = mcaGraph.find(entity => entity['@type'] === 'ItemList');
  assert.ok(collectionPage && breadcrumbList && itemList);
  assert.equal(collectionPage.url, 'https://indorecolleges.in/explore/mca');
  assert.equal(breadcrumbList.itemListElement.length, 3);
  assert.equal(itemList.numberOfItems, 10);
  assert.deepEqual(
    itemList.itemListElement.map(item => [item.position, item.url]),
    expectedMcaIds.map((id, index) => [index + 1, `https://indorecolleges.in/college/${id}`]),
  );
  assert.deepEqual(
    getMcaCategoryJsonLd(INDORE_INSTITUTES, seo.description),
    JSON.parse(mcaCategoryScripts[0][2]),
  );

  // No MCA schema leakage to unrelated routes
  for (const otherRoute of ['/', '/explore/engineering', '/explore/mba', '/explore/bba', '/college/sgsits']) {
    const otherHtml = await readPrerenderedHtml(otherRoute);
    assert.ok(!otherHtml.includes(MCA_JSON_LD_ID), `No MCA schema leakage on ${otherRoute}`);
  }

  // Prerendered MCA guide (<details> collapsed by default + 8 items + internal links)
  assert.match(mcaHtml, /<h2\b[^>]*id="mca-guide-heading"[^>]*>MCA Colleges in Indore – Information Guide<\/h2>/i);
  const detailsMatches = [...mcaHtml.matchAll(/<details\b([^>]*)class="mca-faq-item group"[^>]*>/gi)];
  assert.equal(detailsMatches.length, 8, 'MCA guide must have 8 <details> sections in prerendered HTML');
  for (const match of detailsMatches) {
    assert.doesNotMatch(match[1], /\bopen\b/i, 'MCA guide <details> items must be collapsed by default');
  }
  assert.match(mcaHtml, /MP DTE centralized online off-campus counselling \(not CUET-PG or DAVV-CET\)/i);
  assert.match(mcaHtml, /CUET-UG \(Group C/i);
  assert.match(mcaHtml, /Software Developer/);

  const mcaInternalHrefs = getInternalAnchorHrefs(mcaHtml);
  for (const target of ['/explore/bca', '/explore/mba', '/useful-information#mca-career-specializations-admissions', '/reviews/pg-college']) {
    assert.ok(mcaInternalHrefs.includes(target), `MCA page must link to ${target}`);
  }

  // Internal links into /explore/mca from priority prerendered routes
  for (const feederRoute of [
    '/',
    '/explore',
    '/explore/bca',
    '/useful-information',
    '/blogs/pg-college',
    '/reviews/pg-college',
    '/college/sgsits',
    '/college/iips-davv',
    '/college/davv',
  ]) {
    const feederHtml = await readPrerenderedHtml(feederRoute);
    assert.ok(
      getInternalAnchorHrefs(feederHtml).includes('/explore/mca'),
      `${feederRoute} must include a crawlable link to /explore/mca`,
    );
  }

  // Homepage MCA search-tab consistency (no ips-engineering; all 10 entries support MCA)
  assert.equal(GOOGLE_LISTS_BY_TAB.MCA.length, 10);
  assert.equal(new Set(GOOGLE_LISTS_BY_TAB.MCA).size, 10);
  assert.ok(!GOOGLE_LISTS_BY_TAB.MCA.includes('ips-engineering'), 'ips-engineering does not offer MCA');
  for (const id of GOOGLE_LISTS_BY_TAB.MCA) {
    const institute = INDORE_INSTITUTES.find(item => item.id === id);
    assert.ok(institute, `Missing homepage MCA tab institute ${id}`);
    assert.ok(
      (institute.coursesList || []).some(course => /\bmca\b/i.test(course.name)),
      `Homepage MCA tab institute ${id} must list an MCA course`,
    );
  }
});

test('BCA category SEO, structured data, fee safety, content, links, and fixed listing order', async () => {
  const bcaHtml = await readPrerenderedHtml('/explore/bca');
  const seo = getHtmlSeo(bcaHtml, '/explore/bca');
  assert.equal(seo.title, 'Best BCA Colleges in Indore 2026 | Fees & Admission');
  assert.equal(
    seo.description,
    'Explore the best BCA colleges in Indore. Compare course fees, eligibility, admission processes, specializations and placement information.',
  );
  assert.equal(seo.canonical, 'https://indorecolleges.in/explore/bca');
  assert.equal(seo.robots, 'index, follow');
  assert.equal(seo.ogTitle, seo.title);
  assert.equal(seo.ogDescription, seo.description);
  assert.equal(seo.ogUrl, seo.canonical);
  assert.equal(seo.twitterTitle, seo.title);
  assert.equal(seo.twitterDescription, seo.description);
  assert.equal(seo.twitterUrl, seo.canonical);
  assert.ok(getSitemapPaths().includes('/explore/bca'));

  const h1Matches = [...bcaHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.equal(h1Matches.length, 1, 'BCA page must have exactly one H1');
  assert.equal(h1Matches[0][1].replace(/<[^>]+>/g, '').trim(), 'Best BCA Colleges in Indore');

  const expectedBcaIds = [
    'holkar-science',
    'acropolis',
    'medi-caps-university',
    'softvision-college',
    'sage-university',
    'pioneer-institute',
    'christian-eminent',
    'gacc-indore',
    'apj-kalam-univ',
    'svvv-indore',
  ];
  const visibleProfileHrefs = [...bcaHtml.matchAll(/<a\b([^>]*)href="([^"]*)"([^>]*)>([\s\S]*?)<\/a>/gi)]
    .filter(([, beforeHref, , afterHref]) => `${beforeHref}${afterHref}`.includes('text-left font-extrabold'))
    .map(([, , href]) => href);
  assert.deepEqual(visibleProfileHrefs, expectedBcaIds.map(id => `/college/${id}`));

  // Fee safety: never leak generic institute-wide feePerAnnum onto BCA cards
  const stripComments = html => html.replace(/<!--[\s\S]*?-->/g, '');
  const cleanBcaHtml = stripComments(bcaHtml);
  for (const staleInstituteFee of ['₹76k/year', '₹234k/year', '₹65k/year', '₹125k/year', '₹62k/year', '₹45k/year', '₹115k/year']) {
    assert.ok(!cleanBcaHtml.includes(staleInstituteFee), `BCA list must not display generic institute-wide fee ${staleInstituteFee}`);
  }
  assert.ok(cleanBcaHtml.includes('BCA fee: ₹18,000 (1st Year Benchmark; confirm current fees)'));
  assert.ok(cleanBcaHtml.includes('BCA fee: ₹3.17 Lakhs - ₹6.10 Lakhs (Total Fees)'));
  assert.ok(cleanBcaHtml.includes('BCA fee verification pending'));
  assert.equal(getBcaCardFeeLabel({
    ...partnerFixture('mock-no-bca'),
    feePerAnnum: 777000,
  }), 'BCA fee verification pending');
  assert.equal(getBcaCardFeeLabel({
    ...partnerFixture('mock-pending-bca'),
    coursesList: [{
      name: 'Bachelor of Computer Applications [BCA]',
      fees: '₹50,000/year',
      sourceStatus: 'pending-direct-source',
    }],
  }), 'BCA fee: ₹50,000/year (Pending Verification)');

  // Visible Breadcrumb & crawlable stream links
  const breadcrumbMatch = bcaHtml.match(/<nav\b[^>]*aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/i);
  assert.ok(breadcrumbMatch, 'BCA page must render visible Breadcrumb nav');
  assert.ok(breadcrumbMatch[1].includes('href="/"'));
  assert.ok(breadcrumbMatch[1].includes('href="/explore"'));
  assert.match(breadcrumbMatch[1], /BCA/);
  assert.match(bcaHtml, /<a\b[^>]*id="btn-back-to-streams"[^>]*href="\/explore"/i);
  assert.match(bcaHtml, /<a\b[^>]*id="link-all-streams"[^>]*href="\/explore"/i);

  // Category JSON-LD validation (CollectionPage + BreadcrumbList + ItemList, no FAQPage, no duplicates)
  const schemaScripts = [...bcaHtml.matchAll(/<script\b([^>]*)type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  for (const [, , json] of schemaScripts) {
    assert.doesNotThrow(() => JSON.parse(json), 'Every BCA page JSON-LD script must contain valid JSON');
  }
  const bcaCategoryScripts = schemaScripts.filter(([, attrs]) => attrs.includes(`id="${BCA_JSON_LD_ID}"`));
  assert.equal(bcaCategoryScripts.length, 1, 'BCA page must contain exactly one bca-category-seo-jsonld script');
  assert.equal(schemaScripts.length, 2, 'BCA page must contain only sitewide JSON-LD and BCA category JSON-LD');

  const bcaJsonLd = JSON.parse(bcaCategoryScripts[0][2]);
  const bcaGraph = bcaJsonLd['@graph'];
  assert.equal(bcaGraph.filter(entity => entity['@type'] === 'FAQPage').length, 0);
  const collectionPage = bcaGraph.find(entity => entity['@type'] === 'CollectionPage');
  const breadcrumbList = bcaGraph.find(entity => entity['@type'] === 'BreadcrumbList');
  const itemList = bcaGraph.find(entity => entity['@type'] === 'ItemList');
  assert.ok(collectionPage && breadcrumbList && itemList);
  assert.equal(collectionPage.url, 'https://indorecolleges.in/explore/bca');
  assert.equal(breadcrumbList.itemListElement.length, 3);
  assert.equal(itemList.numberOfItems, 10);
  assert.deepEqual(
    itemList.itemListElement.map(item => [item.position, item.name, item.url]),
    expectedBcaIds.map((id, index) => [
      index + 1,
      INDORE_INSTITUTES.find(institute => institute.id === id).name,
      `https://indorecolleges.in/college/${id}`,
    ]),
  );
  assert.deepEqual(getBcaCategoryJsonLd(INDORE_INSTITUTES, seo.description), bcaJsonLd);

  // No BCA schema leakage to unrelated routes
  for (const otherRoute of ['/', '/explore/engineering', '/explore/bba', '/explore/mba', '/explore/mca']) {
    const otherHtml = await readPrerenderedHtml(otherRoute);
    assert.ok(!otherHtml.includes(BCA_JSON_LD_ID), `No BCA schema leakage on ${otherRoute}`);
  }

  // On-page guide content & internal links
  assert.ok(
    bcaHtml.indexOf('text-left font-extrabold') < bcaHtml.indexOf('BCA Colleges in Indore – Information Guide'),
    'BCA guidance must appear after the college listing',
  );
  assert.match(bcaHtml, /<h2\b[^>]*id="bca-guide-heading"[^>]*>BCA Colleges in Indore – Information Guide<\/h2>/i);
  const bcaFaqMatches = [...bcaHtml.matchAll(/<details\b([^>]*)class="bca-faq-item group"[^>]*>/gi)];
  assert.equal(bcaFaqMatches.length, 6, 'BCA guide must have 6 <details> sections');
  for (const match of bcaFaqMatches) {
    assert.doesNotMatch(match[1], /\bopen\b/i, 'BCA FAQ sections must be collapsed by default');
  }

  const bcaHrefs = getInternalAnchorHrefs(bcaHtml);
  for (const target of [
    '/',
    '/explore',
    '/explore/engineering',
    '/explore/bba',
    '/explore/mba',
    '/explore/mca',
    '/useful-information#top-entrance-exams-after-12th',
    '/useful-information#best-certifications-courses',
    '/useful-information#mca-career-specializations-admissions',
    '/reviews/professional-college',
    ...expectedBcaIds.map(id => `/college/${id}`),
  ]) {
    assert.ok(bcaHrefs.includes(target), `BCA page must link to ${target}`);
  }

  // Trailing-slash normalization on /explore/bca/
  assert.equal(normalizeRoutePathname('/explore/bca/'), '/explore/bca');
  assert.deepEqual(
    getPageSeo('/explore/bca/', INDORE_INSTITUTES),
    getPageSeo('/explore/bca', INDORE_INSTITUTES),
  );
  const bcaTrailingSsr = renderPage('/explore/bca/');
  assert.deepEqual(bcaTrailingSsr.seo, getPageSeo('/explore/bca', INDORE_INSTITUTES));
  assert.equal(bcaTrailingSsr.jsonLdId, BCA_JSON_LD_ID);
  assert.deepEqual(JSON.parse(bcaTrailingSsr.jsonLd), bcaJsonLd);

  const directBcaResponse = await fetch(`${baseUrl}/explore/bca`, {redirect: 'manual'});
  assert.equal(directBcaResponse.status, 200);
  const trailingBcaResponse = await fetch(`${baseUrl}/explore/bca/?utm=audit`, {redirect: 'manual'});
  assert.equal(trailingBcaResponse.status, 308);
  assert.equal(trailingBcaResponse.headers.get('location'), '/explore/bca?utm=audit');

  // Homepage BCA tab lists preserved untouched
  assert.equal(GOOGLE_LISTS_BY_TAB.BCA.length, 10);
});
