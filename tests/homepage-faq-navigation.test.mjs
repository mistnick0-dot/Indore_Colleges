import assert from 'node:assert/strict';
import React from 'react';
import {test} from 'node:test';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import Home from '../frontend/src/components/Home.tsx';

const noop = () => {};

function renderHome() {
  return renderToStaticMarkup(
    React.createElement(
      MemoryRouter,
      null,
      React.createElement(Home, {
        setActiveTab: noop,
        setInstituteTypeFilter: noop,
        setSelectedCategory: noop,
        setSelectedBoard: noop,
        setSelectedLocation: noop,
        setSearchQuery: noop,
        onOpenCounseling: noop,
      }),
    ),
  );
}

test('homepage renders all FAQ questions and answers in the initial HTML', () => {
  const html = renderHome();
  const faqs = [
    [
      'Which college has the highest package in Indore?',
      'Among national institutes, IIT Indore leads with reported highest packages up to INR 1.37 Crore (average INR 23.91 LPA), followed by IIM Indore with up to INR 82.54 LPA (average INR 27.27 LPA). Among regional engineering and private universities, IET-DAVV (up to INR 62.00 LPA), Medi-Caps University (up to INR 48.00 LPA), SVVV (up to INR 47.00 LPA), and SGSITS (up to INR 44.50 LPA) report top campus offers.',
    ],
    [
      'What is the difference between government and private colleges?',
      'Government colleges (such as IIT Indore, IIM Indore, SGSITS, IET-DAVV, and Holkar Science College) offer lower tuition fees, strong alumni networks, and strictly entrance/merit-based seats. Private colleges and universities (such as Medi-Caps, Acropolis, Symbiosis, NMIMS, and PIMR) generally have higher fees, modern infrastructure, industry-aligned curricula, and dedicated placement cells.',
    ],
    [
      'Which is the best engineering college in Indore?',
      'IIT Indore is the top-ranked national engineering institute (via JEE Advanced). For admission through JEE Main and MP DTE counseling, SGSITS Indore and IET-DAVV are the leading government/autonomous choices, while Acropolis Institute of Technology &amp; Research, Medi-Caps University, IPS Academy, and SVVV are top private options.',
    ],
    [
      'Which is the best MBA college in Indore?',
      'IIM Indore is the premier management institute in Indore (via CAT). For strong ROI in the university category, IMS-DAVV and IIPS-DAVV are top picks, while PIMR (Prestige Institute of Management &amp; Research), NMIMS Indore, Jaipuria Institute of Management, and IPS Academy (IBMR) are leading private MBA choices.',
    ],
    [
      'What is the JEE Main exam pattern, and how can I prepare for it?',
      'JEE Main Paper 1 (B.Tech/B.E.) is a 3-hour computer-based test for 300 marks with 75 questions across Physics, Chemistry, and Mathematics (20 MCQs and 5 numerical questions per subject; +4 for correct and -1 for incorrect). Build strong NCERT fundamentals, solve previous years’ question papers, take regular timed mock tests, and revise weak topics consistently.',
    ],
    [
      'How can I prepare for CUET and get admission to a good college?',
      'CUET UG evaluates Language, Class 12 NCERT-based Domain Subjects, and a General Test depending on the course and university (including DAVV Indore programs). Focus on thorough NCERT revision for domain papers, daily reading comprehension and vocabulary, quantitative/logical reasoning practice, and timed mock tests before university counseling.',
    ],
    [
      'What scholarships are available for students in colleges across Indore?',
      'Students in Indore can apply for Madhya Pradesh government schemes like Mukhyamantri Medhavi Vidyarthi Yojana (MMVY), Post-Matric Scholarships (SC/ST/OBC), and Gaon Ki Beti / Pratibha Kiran via the MP Scholarship Portal, central schemes on the National Scholarship Portal (NSP), plus merit and entrance-based fee waivers offered by individual colleges.',
    ],
    [
      'What are the eligibility criteria for B.Tech and MBA admission in Indore?',
      'For B.Tech, candidates typically need 10+2 with Physics, Chemistry, and Mathematics (at least 45% aggregate, 40% for reserved categories) plus a valid JEE Main score for MP DTE counseling (or JEE Advanced for IIT Indore). For MBA, candidates need a bachelor’s degree with at least 50% marks (45% for reserved categories) and a valid CAT, CMAT, MAT, XAT, or NMAT score depending on the institute.',
    ],
  ];

  assert.match(html, /Frequently Asked Questions About Colleges in Indore/);
  assert.equal((html.match(/aria-controls="homepage-faq-answer-/g) || []).length, faqs.length);
  for (const [question, answer] of faqs) {
    assert.ok(html.includes(question), `Missing FAQ question: ${question}`);
    assert.ok(html.includes(answer), `Missing FAQ answer: ${answer}`);
  }
  assert.equal((html.match(/aria-expanded="false"/g) || []).length, faqs.length);
});

test('homepage directory and course navigation expose real route hrefs', () => {
  const html = renderHome();
  const routes = ['engineering', 'bba', 'mba', 'bca', 'mca', 'paramedical', 'pharmacy', 'bcom', 'bsc', 'design', 'law'];

  assert.match(html, /href="\/explore"/);
  for (const route of routes) {
    assert.ok(html.includes(`href="/explore/${route}"`), `Missing crawlable course route: ${route}`);
  }
  assert.match(html, /href="\/explore\/engineering"/);
  assert.doesNotMatch(html, /href="#"|href=""/);
  assert.doesNotMatch(html, /College category pages/);
});
