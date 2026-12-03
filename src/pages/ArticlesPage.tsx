import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, Clock, Search } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useSiteData } from '@/context/SiteContext';
import { useLanguage } from '@/context/LanguageContext';

const CA_CATEGORIES = [
  'All',
  'Indian Polity',
  'Governance',
  'Economy',
  'International Relations',
  'Environment',
  'Geography',
  'Science and Technology',
  'History',
  'Social Issues',
  'Tamil Nadu Affairs',
];

export function ArticlesPage({ kind }: { kind: 'current-affairs' | 'blog' }) {
  const { data } = useSiteData();
  const { pick } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const allArticles = useMemo(
    () => (data?.articles ?? []).filter((a) => a.kind === kind),
    [data?.articles, kind]
  );

  const blogCategories = useMemo(
    () => ['All', ...Array.from(new Set(allArticles.map((a) => a.category)))],
    [allArticles]
  );

  const categories = kind === 'current-affairs' ? CA_CATEGORIES : blogCategories;

  const filtered = useMemo(() => {
    return allArticles.filter((a) => {
      if (selectedCategory !== 'All' && a.category !== selectedCategory) return false;
      if (dateFilter && a.publishedDate < dateFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !a.title.toLowerCase().includes(q) &&
          !a.summary.toLowerCase().includes(q) &&
          !a.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [allArticles, selectedCategory, search, dateFilter]);

  const basePath = kind === 'blog' ? '/blog' : '/current-affairs';
  const title = kind === 'blog' ? 'Academic Strategy Blog' : 'Current Affairs & Editorial Analysis';
  const subtitle =
    kind === 'blog'
      ? 'Structured guidance on civil services preparation methodology, time management and syllabus execution.'
      : 'Curated thematic analysis linking contemporary national and Tamil Nadu policy events with UPSC & TNPSC syllabi.';

  const featured = filtered.find((a) => a.isFeatured) || filtered[0];

  return (
    <MainLayout>
      <PageMeta
        title={`${title} | VK IAS ACADEMY`}
        description={subtitle}
        canonicalPath={basePath}
      />

      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12 lg:py-16">
        <div className="container-academy">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: title }]} />
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
              {kind === 'blog' ? 'STRATEGY & PLANNING' : 'EDITORIAL ACADEMIC DESK'}
            </span>
            <h1 className="section-heading text-[#0B1930]">{title}</h1>
            <p className="text-base text-[#475569] leading-relaxed">{subtitle}</p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-academy space-y-10">
          {/* Search & Category Filter */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search articles by keyword or syllabus theme..."
                  aria-label="Search articles"
                  className="block w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2 text-sm"
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  aria-label="Filter from publication date"
                  className="block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="md:col-span-3 flex items-center justify-end">
                {(search || dateFilter || selectedCategory !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setDateFilter('');
                      setSelectedCategory('All');
                    }}
                    className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#0B1930] text-white'
                      : 'bg-white border border-[#E2E8F0] text-[#334155] hover:border-[#0B1930]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Featured Card */}
          {featured && (
            <article className="card-editorial overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto bg-[#142C4C]">
                <img
                  src={featured.featuredImage}
                  alt={featured.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <span className="rounded bg-[#F7F5EF] border border-[#C6A15B]/45 px-2.5 py-0.5 text-[#0B1930]">
                      Featured · {featured.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#64748B]">
                      <Calendar className="h-3.5 w-3.5" /> {featured.publishedDate}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#64748B]">
                      <Clock className="h-3.5 w-3.5" /> {featured.readingTimeMinutes} min read
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-[#0B1930]">
                    <Link to={`${basePath}/${featured.slug}`} className="hover:underline decoration-[#C6A15B]">
                      {pick(featured.title, featured.titleTa)}
                    </Link>
                  </h2>
                  <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                    {featured.summary}
                  </p>
                </div>
                <Link
                  to={`${basePath}/${featured.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1930] hover:text-[#9D7938]"
                >
                  Read Complete Article <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          )}

          {/* Remaining Articles */}
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center text-sm text-[#475569]">
              No published articles matched your filter selection.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((a) => (
                <article key={a.id} className="card-editorial flex flex-col overflow-hidden">
                  <div className="aspect-[16/9] bg-[#F7F5EF] border-b border-[#E2E8F0]">
                    <img
                      src={a.featuredImage}
                      alt={a.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#64748B]">
                        <span className="font-semibold text-[#9D7938]">{a.category}</span>
                        <span>{a.publishedDate}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0B1930] leading-snug">
                        <Link
                          to={`${basePath}/${a.slug}`}
                          className="hover:underline decoration-[#C6A15B]"
                        >
                          {pick(a.title, a.titleTa)}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#475569] line-clamp-3">{a.summary}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-xs font-semibold">
                      <span className="inline-flex items-center gap-1 text-[#64748B]">
                        <BookOpen className="h-3.5 w-3.5" /> {a.readingTimeMinutes} min read
                      </span>
                      <Link to={`${basePath}/${a.slug}`} className="text-[#0B1930] hover:text-[#9D7938]">
                        Read Brief &rarr;
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
