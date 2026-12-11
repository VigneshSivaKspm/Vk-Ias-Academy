/**
 * Runs after `vite build`. Writes dist/<route>/index.html for every sitemap page so that
 * crawlers and link previews get that page's own title, description, canonical URL and
 * structured data without running JavaScript.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  CANONICAL_SITE_URL,
  DEFAULT_OG_IMAGE_PATH,
  SITE_BRAND_NAME,
  buildCanonicalUrl,
  escapeXml as esc,
} from '../shared/seoConfig.js';
import { absoluteAssetUrl, buildSitePages, type SitePage } from '../shared/sitePages.js';
import { STATIC_SITE_CONTENT } from '../shared/staticSiteContent.js';
import { INITIAL_FAQS } from '../shared/catalogData.js';

const siteUrl = (process.env.SITE_URL || CANONICAL_SITE_URL).replace(/\/$/, '');
const distDir = path.resolve(process.cwd(), 'dist');
const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const pages = buildSitePages(STATIC_SITE_CONTENT);
const url = (pathname: string) => buildCanonicalUrl(pathname, siteUrl);

function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) throw new Error(`index.html is missing a tag matching ${pattern}`);
  // A function replacement keeps "$" in page text from being treated as a pattern
  return html.replace(pattern, () => replacement);
}

function setMeta(html: string, attr: 'name' | 'property', key: string, content: string): string {
  const tag = `<meta ${attr}="${key}" content="${esc(content)}" />`;
  const pattern = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`);
  return pattern.test(html)
    ? html.replace(pattern, () => tag)
    : replaceOnce(html, /<\/head>/, `  ${tag}\n  </head>`);
}

function structuredData(page: SitePage): Array<Record<string, unknown>> {
  const context = 'https://schema.org';
  const provider = {
    '@type': 'EducationalOrganization',
    '@id': `${siteUrl}/#organization`,
    name: SITE_BRAND_NAME,
    url: url('/'),
  };
  const schemas: Array<Record<string, unknown>> = [];

  if (page.path === '/') {
    schemas.push(
      {
        '@context': context,
        ...provider,
        description: page.description,
        logo: url(DEFAULT_OG_IMAGE_PATH),
        areaServed: ['Tamil Nadu', 'India'],
      },
      {
        '@context': context,
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: url('/'),
        name: SITE_BRAND_NAME,
        publisher: { '@id': `${siteUrl}/#organization` },
      }
    );
  }
  if (page.course) {
    schemas.push({
      '@context': context,
      '@type': 'Course',
      name: page.course.title,
      description: page.course.shortDescription,
      url: url(page.path),
      inLanguage: 'en',
      provider,
    });
  }
  if (page.article) {
    schemas.push({
      '@context': context,
      '@type': 'Article',
      headline: page.article.title,
      description: page.article.summary,
      datePublished: page.article.publishedDate,
      dateModified: page.article.updatedDate,
      image: absoluteAssetUrl(page.article.featuredImage, siteUrl),
      mainEntityOfPage: url(page.path),
      publisher: provider,
    });
  }
  if (page.path === '/faq') {
    schemas.push({
      '@context': context,
      '@type': 'FAQPage',
      mainEntity: INITIAL_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }
  if (page.crumbs.length > 0) {
    schemas.push({
      '@context': context,
      '@type': 'BreadcrumbList',
      itemListElement: page.crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: url(c.path),
      })),
    });
  }
  return schemas;
}

function renderPage(page: SitePage): string {
  const canonical = url(page.path);
  // Social networks do not render SVG previews
  const ogImage = absoluteAssetUrl(
    page.image && !page.image.endsWith('.svg') ? page.image : DEFAULT_OG_IMAGE_PATH,
    siteUrl
  );

  let html = replaceOnce(template, /<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`);
  html = replaceOnce(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${esc(canonical)}" />`
  );
  html = setMeta(html, 'name', 'description', page.description);
  html = setMeta(html, 'name', 'robots', 'index, follow, max-image-preview:large');
  html = setMeta(html, 'property', 'og:type', page.article ? 'article' : 'website');
  html = setMeta(html, 'property', 'og:url', canonical);
  html = setMeta(html, 'property', 'og:title', page.title);
  html = setMeta(html, 'property', 'og:description', page.description);
  html = setMeta(html, 'property', 'og:image', ogImage);
  html = setMeta(html, 'name', 'twitter:title', page.title);
  html = setMeta(html, 'name', 'twitter:description', page.description);
  html = setMeta(html, 'name', 'twitter:image', ogImage);

  // Same element id as PageMeta, so the app replaces it instead of adding a second copy
  const json = JSON.stringify(structuredData(page)).replace(/</g, '\\u003c');
  html = replaceOnce(
    html,
    /<\/head>/,
    `  <script id="vk-ias-jsonld" type="application/ld+json">${json}</script>\n  </head>`
  );

  const links = pages.map((p) => `<li><a href="${esc(p.path)}">${esc(p.name)}</a></li>`).join('');
  return replaceOnce(
    html,
    /<div id="root"><\/div>/,
    `<div id="root"></div>
    <noscript><h1>${esc(page.name === 'Home' ? SITE_BRAND_NAME : page.name)}</h1><p>${esc(page.description)}</p><nav><ul>${links}</ul></nav></noscript>`
  );
}

function write(route: string, html: string) {
  const dir = path.join(distDir, ...route.split('/').filter(Boolean));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}

for (const page of pages) write(page.path, renderPage(page));

// The admin portal should never be indexed, even before its JavaScript runs
let admin = replaceOnce(template, /<title>[\s\S]*?<\/title>/, `<title>Admin | ${SITE_BRAND_NAME}</title>`);
admin = replaceOnce(admin, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>\s*/, '');
write('/admin', setMeta(admin, 'name', 'robots', 'noindex, nofollow'));

console.log(`Prerendered SEO tags for ${pages.length} pages into dist/`);
