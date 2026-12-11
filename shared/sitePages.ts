import type { Article, Course, WebsiteSettings } from './types.js';
import { SITE_BRAND_NAME, buildCanonicalUrl, categoryPath, escapeXml } from './seoConfig.js';

/**
 * Single list of every public, indexable page. sitemap.xml, sitemap.html and the
 * prerendered <head> tags are all built from it. When you add a route in
 * src/App.tsx, add it here too.
 */

export interface Crumb {
  name: string;
  path: string;
}

export interface SitePage {
  path: string;
  /** Short label for the sitemap tree and breadcrumbs */
  name: string;
  title: string;
  description: string;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: string;
  lastmod?: string;
  image?: string;
  crumbs: Crumb[];
  course?: SiteCourse;
  article?: SiteArticle;
}

export type SiteCourse = Pick<
  Course,
  | 'slug'
  | 'categorySlug'
  | 'categoryName'
  | 'title'
  | 'shortDescription'
  | 'seoTitle'
  | 'seoDescription'
  | 'thumbnailUrl'
  | 'updatedAt'
>;

export type SiteArticle = Pick<
  Article,
  'slug' | 'kind' | 'title' | 'summary' | 'featuredImage' | 'publishedDate' | 'updatedDate'
>;

export interface SiteContent {
  settings: WebsiteSettings;
  courses: SiteCourse[];
  articles: SiteArticle[];
  hasFaculty: boolean;
  hasResults: boolean;
}

const HOME: Crumb = { name: 'Home', path: '/' };

function latest(dates: Array<string | undefined>): string | undefined {
  return dates.filter(Boolean).sort().pop();
}

export function buildSitePages(content: SiteContent): SitePage[] {
  const { settings, courses, articles } = content;
  const flags = settings.featureFlags;
  const pages: SitePage[] = [];

  const add = (
    path: string,
    name: string,
    description: string,
    priority: string,
    changefreq: SitePage['changefreq'],
    extra: Partial<SitePage> = {}
  ) => {
    pages.push({
      path,
      name,
      title: `${name} | ${SITE_BRAND_NAME}`,
      description,
      priority,
      changefreq,
      crumbs: [HOME, { name, path }],
      ...extra,
    });
  };

  const courseDates = courses.map((c) => c.updatedAt.slice(0, 10));

  add('/', 'Home', settings.globalSeoDescription, '1.0', 'weekly', {
    title: settings.globalSeoTitle,
    image: '/images/hero-aspirants.jpg',
    crumbs: [],
  });
  add(
    '/about',
    'About Us',
    "Learn about VK IAS ACADEMY's vision, mission, educational philosophy, academic discipline and student-centric preparation framework for UPSC & TNPSC.",
    '0.8',
    'monthly',
    { image: '/images/academy-welcome.jpg' }
  );

  if (flags.courses) {
    add(
      '/courses',
      'Course Catalogue',
      'Browse structured civil services preparation programmes across UPSC, TNPSC, Online cohorts and Test Series.',
      '0.9',
      'weekly',
      { lastmod: latest(courseDates) }
    );
    const categories = [
      [
        'upsc',
        'UPSC Civil Services Programmes',
        'Proposed General Studies Foundation, Integrated Prelims & Mains, CSAT, Optional and Interview preparation tracks.',
      ],
      [
        'tnpsc',
        'TNPSC State Services Programmes',
        'Comprehensive Group I, Group II & IIA, and Group IV / VAO curricula with Samacheer depth and structured English-medium preparation.',
      ],
      [
        'online',
        'Online, Evening & Weekend Programmes',
        'Flexible interactive classes scheduled in IST for college students, working professionals and aspirants across Tamil Nadu.',
      ],
    ] as const;
    for (const [slug, name, description] of categories) {
      const path = `/courses/${slug}`;
      add(path, name, description, '0.9', 'weekly', {
        crumbs: [HOME, { name: 'Courses', path: '/courses' }, { name, path }],
        lastmod: latest(
          courses.filter((c) => c.categorySlug === slug).map((c) => c.updatedAt.slice(0, 10))
        ),
      });
    }
    for (const course of courses) {
      const path = `/courses/${course.categorySlug}/${course.slug}`;
      add(path, course.title, course.seoDescription || course.shortDescription, '0.85', 'weekly', {
        title: course.seoTitle || `${course.title} | ${SITE_BRAND_NAME}`,
        lastmod: course.updatedAt.slice(0, 10),
        image: course.thumbnailUrl,
        crumbs: [
          HOME,
          { name: 'Courses', path: '/courses' },
          { name: course.categoryName, path: categoryPath(course.categorySlug) },
          { name: course.title, path },
        ],
        course,
      });
    }
  }

  if (flags.testSeries) {
    add(
      '/test-series',
      'Test Series & Answer Writing Evaluation',
      'Structured UPSC Prelims & Mains Test Series and TNPSC mock test cycles with qualitative rubric evaluation.',
      '0.85',
      'weekly'
    );
  }
  if (flags.upcomingBatches) {
    add(
      '/upcoming-batches',
      'Upcoming Batches (IST)',
      'View proposed upcoming UPSC CSE and TNPSC study cohorts at VK IAS ACADEMY with Indian Standard Time schedules.',
      '0.85',
      'daily'
    );
  }
  if (flags.admissions) {
    add(
      '/admissions',
      'Admissions & Academic Counselling',
      'Discuss your preparation goals, educational background and preferred cohort timing directly with our academic team.',
      '0.9',
      'weekly'
    );
  }
  add(
    '/contact',
    'Contact VK IAS ACADEMY',
    'Reach out to our admissions and academic support desk for guidance on UPSC CSE and TNPSC programmes.',
    '0.8',
    'monthly'
  );
  if (flags.faq) {
    add(
      '/faq',
      'Frequently Asked Questions',
      'Answers to common questions about UPSC CSE, TNPSC preparation, online classes, study materials and admissions at VK IAS ACADEMY.',
      '0.7',
      'monthly'
    );
  }
  if (flags.facultyPage && content.hasFaculty) {
    add(
      '/faculty',
      'Faculty & Mentors',
      'Verified academic leadership and subject faculty at VK IAS ACADEMY.',
      '0.7',
      'monthly'
    );
  }
  if (flags.resultsPage && content.hasResults) {
    add(
      '/results',
      'Results & Student Achievements',
      'Verified student examination results and achievements at VK IAS ACADEMY.',
      '0.7',
      'monthly'
    );
  }

  const sections = [
    {
      kind: 'current-affairs',
      enabled: flags.currentAffairs,
      name: 'Current Affairs & Editorial Analysis',
      description:
        'Curated thematic analysis linking contemporary national and Tamil Nadu policy events with UPSC & TNPSC syllabi.',
      priority: '0.85',
      changefreq: 'daily',
    },
    {
      kind: 'blog',
      enabled: flags.blog,
      name: 'Academic Strategy Blog',
      description:
        'Structured guidance on civil services preparation methodology, time management and syllabus execution.',
      priority: '0.8',
      changefreq: 'weekly',
    },
  ] as const;

  for (const section of sections) {
    if (!section.enabled) continue;
    const base = `/${section.kind}`;
    const own = articles.filter((a) => a.kind === section.kind);
    add(base, section.name, section.description, section.priority, section.changefreq, {
      lastmod: latest(own.map((a) => a.updatedDate)),
    });
    for (const article of own) {
      const path = `${base}/${article.slug}`;
      add(path, article.title, article.summary, '0.75', 'monthly', {
        lastmod: article.updatedDate,
        image: article.featuredImage,
        crumbs: [HOME, { name: section.name, path: base }, { name: article.title, path }],
        article,
      });
    }
  }

  if (flags.studyMaterials) {
    add(
      '/study-materials',
      'Study Materials & Syllabus Frameworks',
      'Official UPSC & TNPSC syllabus guides, NCERT reading sequences and Mains answer-writing workbooks.',
      '0.8',
      'weekly'
    );
  }
  if (flags.previousYearPapers) {
    add(
      '/previous-year-papers',
      'Previous Year Question Papers — Thematic Index',
      'Structured guidance referencing official UPSC and TNPSC question paper archives alongside trend analysis checklists.',
      '0.8',
      'monthly'
    );
  }
  if (flags.freeResources) {
    add(
      '/free-resources',
      'Free Academic Resources',
      'Complete open-access collection of syllabus guides, reading checklists, previous year indexes and answer-writing workbooks.',
      '0.8',
      'weekly'
    );
  }

  const legalDescription =
    'Draft institutional policy template prepared for legal and management approval.';
  add('/privacy-policy', 'Privacy Policy (Draft Pending Legal Review)', legalDescription, '0.3', 'yearly');
  add('/terms-and-conditions', 'Terms & Conditions (Draft Pending Legal Review)', legalDescription, '0.3', 'yearly');
  add('/refund-policy', 'Refund & Cancellation Policy (Draft Pending Legal Review)', legalDescription, '0.3', 'yearly');

  return pages;
}

export function absoluteAssetUrl(asset: string, baseUrl: string): string {
  return /^https?:\/\//.test(asset) ? asset : buildCanonicalUrl(asset, baseUrl);
}

export function renderSitemapXml(pages: SitePage[], baseUrl: string): string {
  const urlNodes = pages
    .map((page) => {
      const lines = [`    <loc>${escapeXml(buildCanonicalUrl(page.path, baseUrl))}</loc>`];
      if (page.lastmod) lines.push(`    <lastmod>${escapeXml(page.lastmod)}</lastmod>`);
      lines.push(`    <changefreq>${page.changefreq}</changefreq>`);
      lines.push(`    <priority>${page.priority}</priority>`);
      if (page.image) {
        lines.push(
          '    <image:image>',
          `      <image:loc>${escapeXml(absoluteAssetUrl(page.image, baseUrl))}</image:loc>`,
          '    </image:image>'
        );
      }
      return `  <url>\n${lines.join('\n')}\n  </url>`;
    })
    .join('\n');

  // No XSL stylesheet: browsers have dropped XSLT, and without one they show their own XML tree.
  // The styled tree lives at /sitemap.html.
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlNodes}
</urlset>
`;
}
