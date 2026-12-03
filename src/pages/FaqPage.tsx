import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Accordion } from '@/components/common/Accordion';
import { useSiteData } from '@/context/SiteContext';

export function FaqPage() {
  const { data } = useSiteData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const faqs = useMemo(() => data?.faqs ?? [], [data?.faqs]);
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(faqs.map((f) => f.category)))],
    [faqs]
  );

  const filtered = useMemo(() => {
    return faqs.filter((f) => {
      if (category !== 'All' && f.category !== category) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          f.question.toLowerCase().includes(q) ||
          f.answer.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [faqs, category, search]);

  return (
    <MainLayout>
      <PageMeta
        title="Frequently Asked Questions | VK IAS ACADEMY"
        description="Answers to common questions about UPSC CSE, TNPSC preparation, online classes, study materials and admissions at VK IAS ACADEMY."
        canonicalPath="/faq"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'FAQs', path: '/faq' },
        ]}
        structuredData={
          faqs.length > 0
            ? {
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: faqs.map((f) => ({
                  '@type': 'Question',
                  name: f.question,
                  acceptedAnswer: {
                    '@type': 'Answer',
                    text: f.answer,
                  },
                })),
              }
            : undefined
        }
      />

      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12 lg:py-16">
        <div className="container-academy">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'FAQs' }]} />
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
              ASPIRANT SUPPORT
            </span>
            <h1 className="section-heading text-[#0B1930]">Frequently Asked Questions</h1>
            <p className="text-base text-[#475569]">
              Transparent answers reflecting current academy guidelines. For batch-specific queries,
              reach our academic counselling desk.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-academy max-w-4xl space-y-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions..."
                aria-label="Search FAQs"
                className="block w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2.5 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
                    category === cat
                      ? 'bg-[#0B1930] text-white'
                      : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <Accordion
            items={filtered.map((f) => ({
              id: String(f.id),
              title: f.question,
              subtitle: f.category,
              body: <p>{f.answer}</p>,
            }))}
          />

          <div className="rounded-xl border border-[#E2E8F0] bg-[#F7F5EF] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-bold text-[#0B1930]">Still have questions?</div>
              <div className="text-sm text-[#475569]">
                Submit an enquiry for details on upcoming cohort schedules.
              </div>
            </div>
            <Link
              to="/admissions"
              className="rounded-lg bg-[#0B1930] px-5 py-2.5 text-xs font-semibold text-white shrink-0"
            >
              Request Counselling
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
