export const CANONICAL_SITE_URL = 'https://vkiasacademy.com';
export const SITE_BRAND_NAME = 'VK IAS ACADEMY';
export const DEFAULT_OG_IMAGE_PATH = '/logo/android-chrome-512x512.png';

export function buildCanonicalUrl(pathname: string, baseUrl = CANONICAL_SITE_URL): string {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return cleanPath === '/' ? `${cleanBase}/` : `${cleanBase}${cleanPath}`;
}

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: string;
  section: string;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function renderSitemapXml(entries: SitemapEntry[]): string {
  const urlNodes = entries
    .map((entry) => {
      const lastmodLine = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : '';
      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${lastmodLine}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>
<!-- VK IAS ACADEMY Canonical XML Sitemap for ${CANONICAL_SITE_URL} -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlNodes}
</urlset>
`;
}

export function renderRobotsTxt(baseUrl = CANONICAL_SITE_URL): string {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return `# robots.txt for ${SITE_BRAND_NAME} (${cleanBase})
User-agent: *
Allow: /

# Exclude administrative, private, and backend endpoints from search indexing
Disallow: /admin
Disallow: /admin/
Disallow: /api/

# Explicit allow directives for core academic sections
Allow: /courses
Allow: /test-series
Allow: /upcoming-batches
Allow: /current-affairs
Allow: /study-materials
Allow: /previous-year-papers
Allow: /free-resources
Allow: /admissions
Allow: /blog
Allow: /about
Allow: /contact
Allow: /faq

Host: ${cleanBase}
Sitemap: ${cleanBase}/sitemap.xml
`;
}
