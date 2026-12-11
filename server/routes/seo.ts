import { Router } from 'express';
import { getDb } from '../db/database.js';
import { getVisibleStatusesClause, mapWebsiteSettings } from '../db/mappers.js';
import { CANONICAL_SITE_URL, renderRobotsTxt } from '../../shared/seoConfig.js';
import {
  buildSitePages,
  renderSitemapXml,
  type SiteArticle,
  type SiteCourse,
  type SitePage,
} from '../../shared/sitePages.js';
import { renderSitemapHtml } from '../../shared/sitemapTree.js';

export const seoRouter = Router();

// Never derived from the Host header, so a request cannot change the URLs we publish
function getOrigin(): string {
  return (process.env.SITE_URL || CANONICAL_SITE_URL).replace(/\/$/, '');
}

function loadSitePages(): SitePage[] {
  const db = getDb();
  const settingsRow = db.prepare('SELECT * FROM website_settings WHERE id = 1').get() as Record<
    string,
    unknown
  >;
  const settings = mapWebsiteSettings(settingsRow);
  const statuses = getVisibleStatusesClause(settings.publicationMode);

  const courses = db
    .prepare(
      `SELECT c.slug, c.title, c.short_description AS shortDescription,
              c.seo_title AS seoTitle, c.seo_description AS seoDescription,
              c.thumbnail_url AS thumbnailUrl, c.updated_at AS updatedAt,
              cc.slug AS categorySlug, cc.name AS categoryName
       FROM courses c
       JOIN course_categories cc ON cc.id = c.category_id
       WHERE c.status IN ${statuses}
       ORDER BY c.sort_order`
    )
    .all() as unknown as SiteCourse[];

  const articles = db
    .prepare(
      `SELECT slug, kind, title, summary, featured_image AS featuredImage,
              published_date AS publishedDate, updated_date AS updatedDate
       FROM articles WHERE status IN ${statuses}
       ORDER BY published_date DESC`
    )
    .all() as unknown as SiteArticle[];

  const hasVerified = (table: 'faculty' | 'results') =>
    Boolean(
      db.prepare(`SELECT 1 FROM ${table} WHERE is_verified = 1 AND status IN ${statuses} LIMIT 1`).get()
    );

  return buildSitePages({
    settings,
    courses,
    articles,
    hasFaculty: hasVerified('faculty'),
    hasResults: hasVerified('results'),
  });
}

seoRouter.get('/robots.txt', (_req, res) => {
  res.type('text/plain; charset=utf-8').send(renderRobotsTxt(getOrigin()));
});

seoRouter.get('/sitemap.xml', (_req, res) => {
  res.type('application/xml; charset=utf-8').send(renderSitemapXml(loadSitePages(), getOrigin()));
});

seoRouter.get('/sitemap.html', (_req, res) => {
  res.type('text/html; charset=utf-8').send(renderSitemapHtml(loadSitePages(), getOrigin()));
});
