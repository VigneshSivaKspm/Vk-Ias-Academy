import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CourseCard } from '@/components/courses/CourseCard';
import { useSiteData } from '@/context/SiteContext';

interface TestSeriesItem {
  id: number;
  slug: string;
  title: string;
  exam_track: string;
  tests_count_label: string;
  mode: string;
  evaluation_summary: string;
  schedule_summary: string;
}

export function TestSeriesPage() {
  const { data } = useSiteData();
  const [seriesList, setSeriesList] = useState<TestSeriesItem[]>([]);

  useEffect(() => {
    fetch('/api/public/test-series')
      .then((r) => r.json())
      .then((items: TestSeriesItem[]) => setSeriesList(items))
      .catch(() => setSeriesList([]));
  }, []);

  const testCourses = (data?.courses ?? []).filter((c) => c.examTrack === 'Test Series');

  return (
    <MainLayout>
      <PageMeta
        title="Test Series & Answer Writing Evaluation | VK IAS ACADEMY"
        description="Structured UPSC Prelims & Mains Test Series and TNPSC bilingual mock test cycles with qualitative rubric evaluation."
        canonicalPath="/test-series"
      />

      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12 lg:py-16">
        <div className="container-academy">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Test Series' }]} />
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
              ASSESSMENT &amp; EVALUATION
            </span>
            <h1 className="section-heading text-[#0B1930]">
              UPSC &amp; TNPSC Test Series Architecture
            </h1>
            <p className="text-base text-[#475569] leading-relaxed">
              Structured assessment frameworks pairing realistic examination timing with analytical
              error diagnostics and Mains descriptive rubric reviews.
            </p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-academy space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {seriesList.map((ts) => (
              <div key={ts.id} className="card-editorial p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    <ClipboardCheck className="h-4 w-4" /> {ts.exam_track}
                  </div>
                  <h2 className="text-xl font-bold text-[#0B1930]">{ts.title}</h2>
                  <p className="text-xs font-semibold text-[#142C4C]">{ts.tests_count_label}</p>
                  <p className="text-sm text-[#475569] leading-relaxed">{ts.evaluation_summary}</p>
                </div>
                <div className="border-t border-[#E2E8F0] pt-4 text-xs text-[#334155] space-y-1">
                  <div>
                    <strong>Mode:</strong> {ts.mode}
                  </div>
                  <div>
                    <strong>Timing:</strong> {ts.schedule_summary}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {testCourses.length > 0 && (
            <div className="space-y-6 pt-4">
              <h2 className="text-2xl font-bold text-[#0B1930]">Proposed Test Series Courses</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {testCourses.map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-[#0B1930] text-white p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-[#C6A15B]" /> Ready to benchmark your readiness?
              </h3>
              <p className="text-sm text-slate-300">
                Request our upcoming test calendar and evaluation rubric overview.
              </p>
            </div>
            <Link
              to="/admissions?course=UPSC%20Prelims%20Structured%20Test%20Series"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#C6A15B] px-5 py-3 text-sm font-bold text-[#0B1930]"
            >
              Enquire About Test Series <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
