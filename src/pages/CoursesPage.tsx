import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CourseCard } from '@/components/courses/CourseCard';
import { useSiteData } from '@/context/SiteContext';
import type { Course } from '@shared/types';

interface CoursesPageProps {
  presetCategory?: 'upsc' | 'tnpsc' | 'online';
}

export function CoursesPage({ presetCategory }: CoursesPageProps) {
  const { data } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('q') || '';
  const categoryParam = presetCategory || searchParams.get('category') || 'all';
  const examParam = searchParams.get('exam') || 'All';
  const modeParam = searchParams.get('mode') || 'All';
  const langParam = searchParams.get('language') || 'All';
  const upcomingOnly = searchParams.get('upcoming') === 'true';
  const sortParam = searchParams.get('sort') || 'recommended';
  const pageParam = Math.max(1, Number(searchParams.get('page')) || 1);

  const [courses, setCourses] = useState<Course[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [searchDraft, setSearchDraft] = useState(searchQuery);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function fetchCourses() {
      const qs = new URLSearchParams();
      if (searchQuery) qs.set('search', searchQuery);
      if (categoryParam && categoryParam !== 'all') qs.set('category', categoryParam);
      if (examParam !== 'All') qs.set('exam', examParam);
      if (modeParam !== 'All') qs.set('mode', modeParam);
      if (langParam !== 'All') qs.set('language', langParam);
      if (upcomingOnly) qs.set('upcomingOnly', 'true');
      qs.set('sort', sortParam);
      qs.set('page', String(pageParam));
      qs.set('limit', '9');

      try {
        const res = await fetch(`/api/public/courses?${qs.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Failed to load courses');
        const json = (await res.json()) as {
          items: Course[];
          total: number;
          totalPages: number;
        };
        if (active) {
          setCourses(json.items);
          setTotal(json.total);
          setTotalPages(json.totalPages);
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError' && active) {
          setCourses([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchCourses();
    return () => {
      active = false;
      controller.abort();
    };
  }, [searchQuery, categoryParam, examParam, modeParam, langParam, upcomingOnly, sortParam, pageParam]);

  const updateFilter = (key: string, value: string) => {
    setLoading(true);
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === 'all' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setLoading(true);
    setSearchDraft('');
    setSearchParams({});
  };

  const batches = data?.batches ?? [];
  const nextBatchMap = new Map<number, (typeof batches)[number]>();
  for (const b of batches) {
    if (!nextBatchMap.has(b.courseId)) nextBatchMap.set(b.courseId, b);
  }

  const pageHeaders: Record<string, { title: string; subtitle: string }> = {
    upsc: {
      title: 'UPSC Civil Services Programmes',
      subtitle:
        'Proposed General Studies Foundation, Integrated Prelims & Mains, CSAT, Optional and Interview preparation tracks.',
    },
    tnpsc: {
      title: 'TNPSC State Services Programmes',
      subtitle:
        'Comprehensive Group I, Group II & IIA, and Group IV / VAO curricula with Samacheer depth and bilingual English-Tamil support.',
    },
    online: {
      title: 'Online, Evening & Weekend Programmes',
      subtitle:
        'Flexible interactive classes scheduled in IST for college students, working professionals and aspirants across Tamil Nadu.',
    },
    all: {
      title: 'Course Catalogue',
      subtitle:
        'Browse structured civil services preparation programmes across UPSC, TNPSC, Online cohorts and Test Series.',
    },
  };

  const hdr = pageHeaders[presetCategory || 'all'];

  return (
    <MainLayout>
      <PageMeta
        title={`${hdr.title} | VK IAS ACADEMY`}
        description={hdr.subtitle}
        canonicalPath={presetCategory ? `/courses/${presetCategory}` : '/courses'}
      />

      {/* Page Hero */}
      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12 lg:py-16">
        <div className="container-academy">
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/' },
              { label: 'Courses', to: presetCategory ? '/courses' : undefined },
              ...(presetCategory ? [{ label: hdr.title }] : []),
            ]}
          />
          <div className="max-w-3xl space-y-3">
            <h1 className="section-heading text-[#0B1930]">{hdr.title}</h1>
            <p className="text-base text-[#475569] leading-relaxed">{hdr.subtitle}</p>
          </div>

          {/* Quick Category Pills */}
          <div className="mt-7 flex flex-wrap gap-2">
            {[
              { label: 'All Programmes', to: '/courses', active: !presetCategory },
              { label: 'UPSC Courses', to: '/courses/upsc', active: presetCategory === 'upsc' },
              { label: 'TNPSC Courses', to: '/courses/tnpsc', active: presetCategory === 'tnpsc' },
              { label: 'Online & Evening', to: '/courses/online', active: presetCategory === 'online' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  item.active
                    ? 'bg-[#0B1930] text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#334155] hover:border-[#0B1930]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-academy">
          {/* Search & Multi-Facet Filter Bar */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5 mb-8 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateFilter('q', searchDraft);
                }}
                className="lg:col-span-4"
              >
                <label
                  htmlFor="course-search"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]"
                >
                  Search Programmes
                </label>
                <div className="mt-1 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                    <input
                      id="course-search"
                      type="text"
                      value={searchDraft}
                      onChange={(e) => setSearchDraft(e.target.value)}
                      placeholder="e.g., Foundation, Group I, CSAT..."
                      className="block w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2 text-sm text-[#0F172A]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142C4C] cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </form>

              <div className="lg:col-span-2">
                <label
                  htmlFor="filter-exam"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]"
                >
                  Exam Track
                </label>
                <select
                  id="filter-exam"
                  value={examParam}
                  onChange={(e) => updateFilter('exam', e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
                >
                  <option value="All">All Exams</option>
                  <option value="UPSC">UPSC</option>
                  <option value="TNPSC">TNPSC</option>
                  <option value="Test Series">Test Series</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="filter-mode"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]"
                >
                  Learning Mode
                </label>
                <select
                  id="filter-mode"
                  value={modeParam}
                  onChange={(e) => updateFilter('mode', e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
                >
                  <option value="All">All Modes</option>
                  <option value="Classroom">Classroom</option>
                  <option value="Live Online">Live Online</option>
                  <option value="Evening">Evening</option>
                  <option value="Weekend">Weekend</option>
                  <option value="Recorded">Recorded</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="filter-lang"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]"
                >
                  Language
                </label>
                <select
                  id="filter-lang"
                  value={langParam}
                  onChange={(e) => updateFilter('language', e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
                >
                  <option value="All">All Languages</option>
                  <option value="English">English</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Bilingual">Bilingual</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label
                  htmlFor="filter-sort"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]"
                >
                  Sort By
                </label>
                <select
                  id="filter-sort"
                  value={sortParam}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
                >
                  <option value="recommended">Recommended</option>
                  <option value="featured">Featured First</option>
                  <option value="title-asc">Title (A–Z)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#334155] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={upcomingOnly}
                    onChange={(e) => updateFilter('upcoming', String(e.target.checked))}
                    className="h-4 w-4 rounded border-[#CBD5E1]"
                  />
                  <span>Has Upcoming IST Batch Schedule</span>
                </label>
                <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  Showing {courses.length} of {total} programmes
                </span>
              </div>

              {(searchQuery || examParam !== 'All' || modeParam !== 'All' || langParam !== 'All' || upcomingOnly) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Course Grid / Loading / Empty States */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="h-96 animate-pulse rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
                />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-12 text-center max-w-2xl mx-auto space-y-3">
              <h2 className="text-xl font-bold text-[#0B1930]">No Matching Programmes Found</h2>
              <p className="text-sm text-[#475569]">
                Try clearing one or more filters, or contact our academic team for bespoke preparation
                advice.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0B1930] cursor-pointer"
                >
                  Clear All Filters
                </button>
                <Link
                  to="/admissions"
                  className="rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white"
                >
                  Request Counselling
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    nextBatch={nextBatchMap.get(course.id)}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Course pagination"
                  className="mt-10 flex items-center justify-center gap-2"
                >
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => updateFilter('page', String(pg))}
                      aria-current={pg === pageParam ? 'page' : undefined}
                      className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold transition-colors cursor-pointer ${
                        pg === pageParam
                          ? 'bg-[#0B1930] text-white'
                          : 'border border-[#E2E8F0] bg-white text-[#334155] hover:border-[#0B1930]'
                      }`}
                    >
                      {pg}
                    </button>
                  ))}
                </nav>
              )}
            </>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
