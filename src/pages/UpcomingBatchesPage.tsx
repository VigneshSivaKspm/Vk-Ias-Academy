import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useSiteData } from '@/context/SiteContext';

export function UpcomingBatchesPage() {
  const { data } = useSiteData();
  const batches = useMemo(() => data?.batches ?? [], [data?.batches]);

  const [exam, setExam] = useState('All');
  const [mode, setMode] = useState('All');
  const [language, setLanguage] = useState('All');

  const filtered = useMemo(() => {
    return batches.filter((b) => {
      if (exam !== 'All' && b.examTrack !== exam) return false;
      if (mode !== 'All' && b.learningMode !== mode) return false;
      if (language !== 'All' && b.language !== language) return false;
      return true;
    });
  }, [batches, exam, mode, language]);

  return (
    <MainLayout>
      <PageMeta
        title="Upcoming Batches (IST) | VK IAS ACADEMY"
        description="View proposed upcoming UPSC CSE and TNPSC study cohorts at VK IAS ACADEMY with Indian Standard Time schedules."
        canonicalPath="/upcoming-batches"
      />

      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12 lg:py-16">
        <div className="container-academy">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Upcoming Batches' }]} />
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
              INDIAN STANDARD TIME (IST) COHORTS
            </span>
            <h1 className="section-heading text-[#0B1930]">Upcoming Batches</h1>
            <p className="text-base text-[#475569]">
              Past cohorts are automatically excluded. All proposed commencement dates and timings are
              presented in IST and finalized upon academy confirmation.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-academy space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div>
              <label htmlFor="ub-exam" className="block text-xs font-bold uppercase text-[#475569]">
                Examination
              </label>
              <select
                id="ub-exam"
                value={exam}
                onChange={(e) => setExam(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm"
              >
                <option value="All">All Examinations</option>
                <option value="UPSC">UPSC</option>
                <option value="TNPSC">TNPSC</option>
                <option value="Test Series">Test Series</option>
              </select>
            </div>
            <div>
              <label htmlFor="ub-mode" className="block text-xs font-bold uppercase text-[#475569]">
                Learning Mode
              </label>
              <select
                id="ub-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm"
              >
                <option value="All">All Modes</option>
                <option value="Classroom">Classroom</option>
                <option value="Live Online">Live Online</option>
                <option value="Weekend">Weekend</option>
              </select>
            </div>
            <div>
              <label htmlFor="ub-lang" className="block text-xs font-bold uppercase text-[#475569]">
                Language
              </label>
              <select
                id="ub-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm"
              >
                <option value="All">All Languages</option>
                <option value="English">English</option>
                <option value="Tamil">Tamil</option>
                <option value="Bilingual">Bilingual</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center space-y-2">
              <p className="font-semibold text-[#0B1930]">No batches match these filters.</p>
              <p className="text-sm text-[#475569]">
                Reset filters or request counselling to be notified when new schedules open.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((b) => (
                <article key={b.id} className="card-editorial p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#0B1930] px-2.5 py-0.5 text-xs font-semibold text-white">
                        {b.examTrack}
                      </span>
                      <span className="rounded border border-[#C6A15B]/45 bg-[#F7F5EF] px-2.5 py-0.5 text-xs font-semibold text-[#0B1930]">
                        {b.admissionStatus}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#0B1930]">
                      <Link
                        to={`/courses/${b.categorySlug}/${b.courseSlug}`}
                        className="hover:underline decoration-[#C6A15B]"
                      >
                        {b.courseTitle}
                      </Link>
                    </h2>
                    <div className="text-xs font-mono text-[#64748B]">Code: {b.batchCode}</div>
                    <dl className="space-y-2 text-xs text-[#334155] pt-2 border-t border-[#E2E8F0]">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#9D7938]" />
                        <span>
                          <strong>Commencement:</strong> {b.commencementDate}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-[#9D7938]" />
                        <span>
                          <strong>Timing:</strong> {b.timingIst}
                        </span>
                      </div>
                      <div>
                        <strong>Mode / Language:</strong> {b.learningMode} · {b.language}
                      </div>
                      <div>
                        <strong>Duration:</strong> {b.duration}
                      </div>
                    </dl>
                  </div>
                  <Link
                    to={`/admissions?course=${encodeURIComponent(b.courseTitle)}`}
                    className="flex min-h-10 items-center justify-center rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142C4C]"
                  >
                    Enquire for This Batch
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
