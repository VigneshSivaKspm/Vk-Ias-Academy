import { useEffect } from 'react';
import {
  CANONICAL_SITE_URL,
  DEFAULT_OG_IMAGE_PATH,
  SITE_BRAND_NAME,
  buildCanonicalUrl,
} from '@shared/seoConfig';

export interface SeoBreadcrumb {
  name: string;
  path: string;
}

interface PageMetaProps {
  title: string;
  description: string;
  canonicalPath?: string;
  noIndex?: boolean;
  ogType?: 'website' | 'article';
  breadcrumbs?: SeoBreadcrumb[];
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function getCanonicalBase(): string {
  const configured = import.meta.env.VITE_SITE_URL as string | undefined;
  return configured ? configured.replace(/\/$/, '') : CANONICAL_SITE_URL;
}

export function PageMeta({
  title,
  description,
  canonicalPath,
  noIndex = false,
  ogType = 'website',
  breadcrumbs,
  structuredData,
}: PageMetaProps) {
  useEffect(() => {
    document.title = title;
    const baseUrl = getCanonicalBase();
    const ogImage = buildCanonicalUrl(DEFAULT_OG_IMAGE_PATH, baseUrl);

    const ensureMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    ensureMeta('name', 'description', description);
    ensureMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    ensureMeta('property', 'og:site_name', SITE_BRAND_NAME);
    ensureMeta('property', 'og:locale', 'en_IN');
    ensureMeta('property', 'og:title', title);
    ensureMeta('property', 'og:description', description);
    ensureMeta('property', 'og:type', ogType);
    ensureMeta('property', 'og:image', ogImage);
    ensureMeta('property', 'og:image:alt', 'VK IAS ACADEMY Official Crest');

    ensureMeta('name', 'twitter:card', 'summary_large_image');
    ensureMeta('name', 'twitter:title', title);
    ensureMeta('name', 'twitter:description', description);
    ensureMeta('name', 'twitter:image', ogImage);

    // A noindex page must not claim to be a copy of whichever page set the last canonical
    if (noIndex) document.querySelector('link[rel="canonical"]')?.remove();

    if (canonicalPath && !noIndex) {
      const canonicalHref = buildCanonicalUrl(canonicalPath, baseUrl);
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonicalHref;
      ensureMeta('property', 'og:url', canonicalHref);
    }

    const scriptId = 'vk-ias-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();

    const schemas: Array<Record<string, unknown>> = [];
    if (structuredData) {
      if (Array.isArray(structuredData)) {
        schemas.push(...structuredData);
      } else {
        schemas.push(structuredData);
      }
    }

    if (breadcrumbs && breadcrumbs.length > 0 && !noIndex) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: buildCanonicalUrl(b.path, baseUrl),
        })),
      });
    }

    if (schemas.length > 0) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById(scriptId);
      if (s) s.remove();
    };
  }, [title, description, canonicalPath, noIndex, ogType, breadcrumbs, structuredData]);

  return null;
}
