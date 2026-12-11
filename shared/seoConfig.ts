export const CANONICAL_SITE_URL = 'https://vkiasacademy.com';
export const SITE_BRAND_NAME = 'VK IAS ACADEMY';
export const DEFAULT_OG_IMAGE_PATH = '/logo/android-chrome-512x512.png';

export function buildCanonicalUrl(pathname: string, baseUrl = CANONICAL_SITE_URL): string {
  const cleanBase = baseUrl.replace(/\/$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return cleanPath === '/' ? `${cleanBase}/` : `${cleanBase}${cleanPath}`;
}

/** Listing page for a course category. Test series has its own top-level page. */
export function categoryPath(categorySlug: string): string {
  if (categorySlug === 'test-series') return '/test-series';
  if (['upsc', 'tnpsc', 'online'].includes(categorySlug)) return `/courses/${categorySlug}`;
  return `/courses?category=${encodeURIComponent(categorySlug)}`;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function renderRobotsTxt(baseUrl = CANONICAL_SITE_URL): string {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return `# robots.txt for ${SITE_BRAND_NAME}
# ${cleanBase}

User-agent: *
Allow: /

# Public content API: search engines need it to render pages
Allow: /api/public/

# Private areas
Disallow: /admin
Disallow: /api/

Sitemap: ${cleanBase}/sitemap.xml
`;
}
