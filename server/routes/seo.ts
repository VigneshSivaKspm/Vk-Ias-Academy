import { Router } from 'express';
import { getDb } from '../db/database.js';
import { getVisibleStatusesClause, mapWebsiteSettings } from '../db/mappers.js';

export const seoRouter = Router();

function getOrigin(reqHost?: string): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  return reqHost ? `https://${reqHost}` : 'http://localhost:5173';
}

seoRouter.get('/robots.txt', (req, res) => {
  const origin = getOrigin(req.get('host'));
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`
  );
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

  const staticPaths: string[] = ['/', '/about', '/contact'];
  if (settings.featureFlags.courses) {
    staticPaths.push('/courses', '/courses/upsc', '/courses/tnpsc', '/courses/online');
  }
  if (settings.featureFlags.testSeries) staticPaths.push('/test-series');
  if (settings.featureFlags.upcomingBatches) staticPaths.push('/upcoming-batches');
  if (settings.featureFlags.currentAffairs) staticPaths.push('/current-affairs');
  if (settings.featureFlags.studyMaterials) staticPaths.push('/study-materials');
  if (settings.featureFlags.previousYearPapers) staticPaths.push('/previous-year-papers');
  if (settings.featureFlags.freeResources) staticPaths.push('/free-resources');
  if (settings.featureFlags.admissions) staticPaths.push('/admissions');
  if (settings.featureFlags.blog) staticPaths.push('/blog');
  if (settings.featureFlags.faq) staticPaths.push('/faq');
  if (settings.featureFlags.facultyPage) staticPaths.push('/faculty');
  if (settings.featureFlags.resultsPage) staticPaths.push('/results');

  const courses = db
    .prepare(
      `SELECT c.slug, cc.slug as category_slug, c.updated_at
       FROM courses c
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE c.status IN ${statuses}`
    )
    .all() as Array<{ slug: string; category_slug: string; updated_at: string }>;

  const articles = db
    .prepare(`SELECT slug, kind, updated_date FROM articles WHERE status IN ${statuses}`)
    .all() as Array<{ slug: string; kind: string; updated_date: string }>;

  const urls = [
    ...staticPaths.map(
      (p) =>
        `  <url><loc>${origin}${p}</loc><changefreq>weekly</changefreq><priority>${p === '/' ? '1.0' : '0.8'}</priority></url>`
    ),
    ...courses.map(
      (c) =>
        `  <url><loc>${origin}/courses/${c.category_slug}/${c.slug}</loc><changefreq>weekly</changefreq><priority>0.85</priority></url>`
    ),
    ...articles.map(
      (a) =>
        `  <url><loc>${origin}/${a.kind === 'blog' ? 'blog' : 'current-affairs'}/${a.slug}</loc><lastmod>${a.updated_date}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`
    ),
  ];

  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
  );
});
