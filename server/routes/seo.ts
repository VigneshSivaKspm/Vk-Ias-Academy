import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { getDb } from '../db/database.js';
import { getVisibleStatusesClause, mapWebsiteSettings } from '../db/mappers.js';
import {
  CANONICAL_SITE_URL,
  buildCanonicalUrl,
  renderRobotsTxt,
  renderSitemapXml,
  type SitemapEntry,
} from '../../shared/seoConfig.js';

export const seoRouter = Router();

function getOrigin(reqHost?: string): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  if (reqHost && !reqHost.includes('localhost') && !reqHost.includes('127.0.0.1')) {
    return `https://${reqHost}`;
  }
  return CANONICAL_SITE_URL;
}

seoRouter.get('/robots.txt', (req, res) => {
  const origin = getOrigin(req.get('host'));
  res.type('text/plain; charset=utf-8').send(renderRobotsTxt(origin));
});

seoRouter.get('/sitemap.xsl', (_req, res) => {
  const xslPath = path.resolve(process.cwd(), 'public', 'sitemap.xsl');
  if (!fs.existsSync(xslPath)) {
    res.status(404).send('Sitemap stylesheet not found.');
    return;
  }
  res.setHeader('Content-Type', 'application/xslt+xml; charset=utf-8');
  res.send(fs.readFileSync(xslPath, 'utf8'));
});

seoRouter.get('/sitemap.xml', (req, res) => {
  const db = getDb();
  const origin = getOrigin(req.get('host'));
  const settingsRow = db.prepare('SELECT * FROM website_settings WHERE id = 1').get() as Record<
    string,
    unknown
  >;
  const settings = mapWebsiteSettings(settingsRow);
  const statuses = getVisibleStatusesClause(settings.publicationMode);

  const entries: SitemapEntry[] = [
    { loc: buildCanonicalUrl('/', origin), changefreq: 'weekly', priority: '1.0', section: 'Core' },
    { loc: buildCanonicalUrl('/about', origin), changefreq: 'monthly', priority: '0.8', section: 'Core' },
    { loc: buildCanonicalUrl('/contact', origin), changefreq: 'monthly', priority: '0.8', section: 'Core' },
  ];

  if (settings.featureFlags.courses) {
    entries.push(
      { loc: buildCanonicalUrl('/courses', origin), changefreq: 'weekly', priority: '0.9', section: 'Courses' },
      { loc: buildCanonicalUrl('/courses/upsc', origin), changefreq: 'weekly', priority: '0.9', section: 'Courses' },
      { loc: buildCanonicalUrl('/courses/tnpsc', origin), changefreq: 'weekly', priority: '0.9', section: 'Courses' },
      { loc: buildCanonicalUrl('/courses/online', origin), changefreq: 'weekly', priority: '0.9', section: 'Courses' }
    );

    const courses = db
      .prepare(
        `SELECT c.slug, cc.slug as category_slug, substr(c.updated_at, 1, 10) as updated_date
         FROM courses c
         JOIN course_categories cc ON cc.id = c.category_id
         WHERE c.status IN ${statuses}`
      )
      .all() as Array<{ slug: string; category_slug: string; updated_date: string }>;

    for (const c of courses) {
      entries.push({
        loc: buildCanonicalUrl(`/courses/${c.category_slug}/${c.slug}`, origin),
        lastmod: c.updated_date,
        changefreq: 'weekly',
        priority: '0.85',
        section: 'Courses',
      });
    }
  }

  if (settings.featureFlags.testSeries) {
    entries.push({ loc: buildCanonicalUrl('/test-series', origin), changefreq: 'weekly', priority: '0.85', section: 'Core' });
  }
  if (settings.featureFlags.upcomingBatches) {
    entries.push({ loc: buildCanonicalUrl('/upcoming-batches', origin), changefreq: 'daily', priority: '0.85', section: 'Core' });
  }
  if (settings.featureFlags.admissions) {
    entries.push({ loc: buildCanonicalUrl('/admissions', origin), changefreq: 'weekly', priority: '0.9', section: 'Core' });
  }
  if (settings.featureFlags.faq) {
    entries.push({ loc: buildCanonicalUrl('/faq', origin), changefreq: 'monthly', priority: '0.7', section: 'Core' });
  }
  if (settings.featureFlags.facultyPage) {
    entries.push({ loc: buildCanonicalUrl('/faculty', origin), changefreq: 'monthly', priority: '0.7', section: 'Core' });
  }
  if (settings.featureFlags.resultsPage) {
    entries.push({ loc: buildCanonicalUrl('/results', origin), changefreq: 'monthly', priority: '0.7', section: 'Core' });
  }

  if (settings.featureFlags.currentAffairs) {
    entries.push({ loc: buildCanonicalUrl('/current-affairs', origin), changefreq: 'daily', priority: '0.85', section: 'Editorial' });
  }
  if (settings.featureFlags.blog) {
    entries.push({ loc: buildCanonicalUrl('/blog', origin), changefreq: 'weekly', priority: '0.8', section: 'Editorial' });
  }

  const articles = db
    .prepare(`SELECT slug, kind, updated_date FROM articles WHERE status IN ${statuses}`)
    .all() as Array<{ slug: string; kind: string; updated_date: string }>;

  for (const a of articles) {
    entries.push({
      loc: buildCanonicalUrl(`/${a.kind === 'blog' ? 'blog' : 'current-affairs'}/${a.slug}`, origin),
      lastmod: a.updated_date,
      changefreq: 'monthly',
      priority: '0.75',
      section: 'Editorial',
    });
  }

  if (settings.featureFlags.studyMaterials) {
    entries.push({ loc: buildCanonicalUrl('/study-materials', origin), changefreq: 'weekly', priority: '0.8', section: 'Resources' });
  }
  if (settings.featureFlags.previousYearPapers) {
    entries.push({ loc: buildCanonicalUrl('/previous-year-papers', origin), changefreq: 'monthly', priority: '0.8', section: 'Resources' });
  }
  if (settings.featureFlags.freeResources) {
    entries.push({ loc: buildCanonicalUrl('/free-resources', origin), changefreq: 'weekly', priority: '0.8', section: 'Resources' });
  }

  entries.push(
    { loc: buildCanonicalUrl('/privacy-policy', origin), changefreq: 'yearly', priority: '0.3', section: 'Legal' },
    { loc: buildCanonicalUrl('/terms-and-conditions', origin), changefreq: 'yearly', priority: '0.3', section: 'Legal' },
    { loc: buildCanonicalUrl('/refund-policy', origin), changefreq: 'yearly', priority: '0.3', section: 'Legal' }
  );

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.send(renderSitemapXml(entries));
});
