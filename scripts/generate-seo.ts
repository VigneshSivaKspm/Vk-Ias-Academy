import fs from 'node:fs';
import path from 'node:path';
import { CANONICAL_SITE_URL, renderRobotsTxt } from '../shared/seoConfig.js';
import { buildSitePages, renderSitemapXml } from '../shared/sitePages.js';
import { renderSitemapHtml } from '../shared/sitemapTree.js';
import { STATIC_SITE_CONTENT } from '../shared/staticSiteContent.js';

const siteUrl = (process.env.SITE_URL || CANONICAL_SITE_URL).replace(/\/$/, '');
const pages = buildSitePages(STATIC_SITE_CONTENT);
const publicDir = path.resolve(process.cwd(), 'public');

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), renderSitemapXml(pages, siteUrl), 'utf8');
fs.writeFileSync(path.join(publicDir, 'sitemap.html'), renderSitemapHtml(pages, siteUrl), 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), renderRobotsTxt(siteUrl), 'utf8');
console.log(`Generated sitemap.xml, sitemap.html (${pages.length} URLs) and robots.txt for ${siteUrl}`);
