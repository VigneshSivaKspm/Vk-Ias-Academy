import {
  DEFAULT_WEBSITE_SETTINGS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ARTICLES,
  INITIAL_BATCHES,
  INITIAL_CATEGORIES,
  INITIAL_COURSES,
  INITIAL_FAQS,
  INITIAL_RESOURCES,
  INITIAL_TEST_SERIES,
  type TestSeriesOverview,
} from '@shared/catalogData';
import type {
  AcademicResource,
  Article,
  Batch,
  Course,
  FacultyMember,
  PublicSiteBootstrap,
} from '@shared/types';

function getTodayIstDateClient(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function getApiBaseUrl(): string {
  const envUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return envUrl ? envUrl.replace(/\/$/, '') : '';
}

export function isLiveApiAvailable(): boolean {
  if (getApiBaseUrl()) return true;
  if (typeof document === 'undefined') return false;
  const meta = document.querySelector('meta[name="vk-api-mode"]');
  return meta?.getAttribute('content') === 'live';
}

export function apiUrl(path: string): string {
  return `${getApiBaseUrl()}${path}`;
}

export function getStaticBootstrap(): PublicSiteBootstrap {
  const todayIst = getTodayIstDateClient();
  return {
    settings: DEFAULT_WEBSITE_SETTINGS,
    announcements: INITIAL_ANNOUNCEMENTS,
    categories: INITIAL_CATEGORIES,
    courses: INITIAL_COURSES,
    batches: INITIAL_BATCHES.filter(
      (b) => b.commencementDate >= todayIst && b.admissionStatus !== 'Closed'
    ),
    faculty: [],
    articles: INITIAL_ARTICLES,
    resources: INITIAL_RESOURCES,
    results: [],
    testimonials: [],
    faqs: INITIAL_FAQS,
  };
}

export async function fetchBootstrapData(): Promise<PublicSiteBootstrap> {
  if (!isLiveApiAvailable()) {
    return getStaticBootstrap();
  }
  const res = await fetch(apiUrl('/api/public/bootstrap'));
  if (!res.ok) {
    throw new Error(`Unable to load academy portal data (${res.status}).`);
  }
  return (await res.json()) as PublicSiteBootstrap;
}

export async function fetchCoursesList(params: {
  search: string;
  category: string;
  exam: string;
  mode: string;
  upcomingOnly: boolean;
  sort: string;
  page: number;
  limit: number;
}): Promise<{ items: Course[]; total: number; totalPages: number }> {
  if (!isLiveApiAvailable()) {
    const todayIst = getTodayIstDateClient();
    const upcomingIds = new Set(
      INITIAL_BATCHES.filter(
        (b) => b.commencementDate >= todayIst && b.admissionStatus !== 'Closed'
      ).map((b) => b.courseId)
    );

    let list = [...INITIAL_COURSES];
    if (params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.shortDescription.toLowerCase().includes(q) ||
          c.examTrack.toLowerCase().includes(q)
      );
    }
    if (params.category && params.category !== 'all') {
      list = list.filter((c) => c.categorySlug === params.category);
    }
    if (params.exam && params.exam !== 'All') {
      list = list.filter((c) => c.examTrack === params.exam);
    }
    if (params.mode && params.mode !== 'All') {
      list = list.filter((c) => c.learningModes.includes(params.mode as never));
    }
    if (params.upcomingOnly) {
      list = list.filter((c) => upcomingIds.has(c.id));
    }
    if (params.sort === 'title-asc') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (params.sort === 'featured') {
      list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder);
    }

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / params.limit));
    const safePage = Math.min(params.page, totalPages);
    const start = (safePage - 1) * params.limit;
    return {
      items: list.slice(start, start + params.limit),
      total,
      totalPages,
    };
  }

  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.category && params.category !== 'all') qs.set('category', params.category);
  if (params.exam !== 'All') qs.set('exam', params.exam);
  if (params.mode !== 'All') qs.set('mode', params.mode);
  if (params.upcomingOnly) qs.set('upcomingOnly', 'true');
  qs.set('sort', params.sort);
  qs.set('page', String(params.page));
  qs.set('limit', String(params.limit));

  const res = await fetch(apiUrl(`/api/public/courses?${qs.toString()}`));
  if (!res.ok) throw new Error('Failed to load courses');
  return (await res.json()) as { items: Course[]; total: number; totalPages: number };
}

export async function fetchCourseDetail(
  category: string,
  slug: string
): Promise<{
  course: Course;
  batches: Batch[];
  related: Course[];
  faculty: FacultyMember[];
} | null> {
  if (!isLiveApiAvailable()) {
    const course = INITIAL_COURSES.find(
      (c) => c.categorySlug === category && c.slug === slug
    );
    if (!course) return null;
    const todayIst = getTodayIstDateClient();
    const batches = INITIAL_BATCHES.filter(
      (b) => b.courseId === course.id && b.commencementDate >= todayIst && b.admissionStatus !== 'Closed'
    );
    const related = INITIAL_COURSES.filter(
      (c) => c.id !== course.id && (c.examTrack === course.examTrack || c.categoryId === course.categoryId)
    ).slice(0, 3);
    return { course, batches, related, faculty: [] };
  }

  const res = await fetch(apiUrl(`/api/public/courses/${category}/${slug}`));
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Unable to load course');
  return (await res.json()) as {
    course: Course;
    batches: Batch[];
    related: Course[];
    faculty: FacultyMember[];
  };
}

export async function fetchTestSeriesList(): Promise<TestSeriesOverview[]> {
  if (!isLiveApiAvailable()) {
    return INITIAL_TEST_SERIES;
  }
  const res = await fetch(apiUrl('/api/public/test-series'));
  if (!res.ok) return [];
  return (await res.json()) as TestSeriesOverview[];
}

export async function fetchArticleDetail(
  slug: string
): Promise<{ article: Article; related: Article[] } | null> {
  if (!isLiveApiAvailable()) {
    const article = INITIAL_ARTICLES.find((a) => a.slug === slug);
    if (!article) return null;
    const related = INITIAL_ARTICLES.filter(
      (a) => a.id !== article.id && a.kind === article.kind
    ).slice(0, 3);
    return { article, related };
  }
  const res = await fetch(apiUrl(`/api/public/articles/${slug}`));
  if (!res.ok) return null;
  return (await res.json()) as { article: Article; related: Article[] };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function sendChatMessage(messages: ChatMessage[]): Promise<string> {
  const res = await fetch(apiUrl('/api/chat'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });
  const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
  if (!res.ok || !data.reply) {
    throw new Error(data.error || 'The assistant is unavailable right now. Please try again shortly.');
  }
  return data.reply;
}

export function triggerResourceDownload(resource: AcademicResource): void {
  if (isLiveApiAvailable() && resource.downloadUrl) {
    window.location.assign(apiUrl(resource.downloadUrl));
    return;
  }

  const body = `${resource.title}\nPublished: ${resource.publishedDate}\nSource Attribution: ${resource.sourceAttribution}\nNote: ${resource.officialDistinctionNote}\n\n${resource.contentBody}\n`;
  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${resource.slug.replace(/[^a-z0-9-_]/gi, '_')}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
