import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_WEBSITE_SETTINGS,
  INITIAL_ARTICLES,
  INITIAL_COURSES,
} from '../shared/catalogData.js';
import {
  CANONICAL_SITE_URL,
  buildCanonicalUrl,
  renderRobotsTxt,
  renderSitemapXml,
  type SitemapEntry,
} from '../shared/seoConfig.js';

const siteUrl = (process.env.SITE_URL || CANONICAL_SITE_URL).replace(/\/$/, '');
const flags = DEFAULT_WEBSITE_SETTINGS.featureFlags;

const entries: SitemapEntry[] = [
  { loc: buildCanonicalUrl('/', siteUrl), changefreq: 'weekly', priority: '1.0', section: 'Core' },
  { loc: buildCanonicalUrl('/about', siteUrl), changefreq: 'monthly', priority: '0.8', section: 'Core' },
  { loc: buildCanonicalUrl('/contact', siteUrl), changefreq: 'monthly', priority: '0.8', section: 'Core' },
];

if (flags.courses) {
  entries.push(
    { loc: buildCanonicalUrl('/courses', siteUrl), changefreq: 'weekly', priority: '0.9', section: 'Courses' },
    { loc: buildCanonicalUrl('/courses/upsc', siteUrl), changefreq: 'weekly', priority: '0.9', section: 'Courses' },
    { loc: buildCanonicalUrl('/courses/tnpsc', siteUrl), changefreq: 'weekly', priority: '0.9', section: 'Courses' },
    { loc: buildCanonicalUrl('/courses/online', siteUrl), changefreq: 'weekly', priority: '0.9', section: 'Courses' }
  );
  for (const c of INITIAL_COURSES) {
    entries.push({
      loc: buildCanonicalUrl(`/courses/${c.categorySlug}/${c.slug}`, siteUrl),
      lastmod: c.updatedAt,
      changefreq: 'weekly',
      priority: '0.85',
      section: 'Courses',
    });
  }
}

if (flags.testSeries) {
  entries.push({ loc: buildCanonicalUrl('/test-series', siteUrl), changefreq: 'weekly', priority: '0.85', section: 'Core' });
}
if (flags.upcomingBatches) {
  entries.push({ loc: buildCanonicalUrl('/upcoming-batches', siteUrl), changefreq: 'daily', priority: '0.85', section: 'Core' });
}
if (flags.admissions) {
  entries.push({ loc: buildCanonicalUrl('/admissions', siteUrl), changefreq: 'weekly', priority: '0.9', section: 'Core' });
}
if (flags.faq) {
  entries.push({ loc: buildCanonicalUrl('/faq', siteUrl), changefreq: 'monthly', priority: '0.7', section: 'Core' });
}

if (flags.currentAffairs) {
  entries.push({ loc: buildCanonicalUrl('/current-affairs', siteUrl), changefreq: 'daily', priority: '0.85', section: 'Editorial' });
}
if (flags.blog) {
  entries.push({ loc: buildCanonicalUrl('/blog', siteUrl), changefreq: 'weekly', priority: '0.8', section: 'Editorial' });
}
for (const a of INITIAL_ARTICLES) {
  const prefix = a.kind === 'blog' ? '/blog' : '/current-affairs';
  entries.push({
    loc: buildCanonicalUrl(`${prefix}/${a.slug}`, siteUrl),
    lastmod: a.updatedDate,
    changefreq: 'monthly',
    priority: '0.75',
    section: 'Editorial',
  });
}

if (flags.studyMaterials) {
  entries.push({ loc: buildCanonicalUrl('/study-materials', siteUrl), changefreq: 'weekly', priority: '0.8', section: 'Resources' });
}
if (flags.previousYearPapers) {
  entries.push({ loc: buildCanonicalUrl('/previous-year-papers', siteUrl), changefreq: 'monthly', priority: '0.8', section: 'Resources' });
}
if (flags.freeResources) {
  entries.push({ loc: buildCanonicalUrl('/free-resources', siteUrl), changefreq: 'weekly', priority: '0.8', section: 'Resources' });
}

entries.push(
  { loc: buildCanonicalUrl('/privacy-policy', siteUrl), changefreq: 'yearly', priority: '0.3', section: 'Legal' },
  { loc: buildCanonicalUrl('/terms-and-conditions', siteUrl), changefreq: 'yearly', priority: '0.3', section: 'Legal' },
  { loc: buildCanonicalUrl('/refund-policy', siteUrl), changefreq: 'yearly', priority: '0.3', section: 'Legal' }
);

const publicDir = path.resolve(process.cwd(), 'public');
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), renderSitemapXml(entries), 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), renderRobotsTxt(siteUrl), 'utf8');
console.log(`Generated public/sitemap.xml (${entries.length} URLs) and public/robots.txt for ${siteUrl}`);
