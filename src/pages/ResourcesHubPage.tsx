import { useMemo, useState } from 'react';
import { Download, Eye, FileText, ShieldCheck } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useSiteData } from '@/context/SiteContext';
import { triggerResourceDownload } from '@/lib/apiClient';

interface ResourcesHubPageProps {
  mode: 'study-materials' | 'pyq' | 'free-resources';
}

export function ResourcesHubPage({ mode }: ResourcesHubPageProps) {
  const { data } = useSiteData();
  const [examFilter, setExamFilter] = useState('All');
  const [previewId, setPreviewId] = useState<number | null>(null);

  const allResources = useMemo(() => data?.resources ?? [], [data?.resources]);

  const filtered = useMemo(() => {
    return allResources.filter((r) => {
      if (mode === 'pyq' && r.resourceType !== 'pyq') return false;
      if (mode === 'study-materials' && !['study-material', 'syllabus', 'answer-writing'].includes(r.resourceType)) {
        return false;
      }
      if (examFilter !== 'All' && r.examTrack !== examFilter) return false;
      return true;
    });
  }, [allResources, mode, examFilter]);

  const headings: Record<ResourcesHubPageProps['mode'], { title: string; subtitle: string; path: string }> = {
    'study-materials': {
      title: 'Study Materials & Syllabus Frameworks',
      subtitle:
        'Official UPSC & TNPSC syllabus guides, NCERT reading sequences and Mains answer-writing workbooks.',
      path: '/study-materials',
    },
    pyq: {
      title: 'Previous Year Question Papers — Thematic Index',
      subtitle:
        'Structured guidance referencing official UPSC and TNPSC question paper archives alongside trend analysis checklists.',
      path: '/previous-year-papers',
    },
    'free-resources': {
      title: 'Free Academic Resources',
      subtitle:
        'Complete open-access collection of syllabus guides, reading checklists, previous year indexes and answer-writing workbooks.',
      path: '/free-resources',
    },
  };

  const hdr = headings[mode];

  return (
    <MainLayout>
      <PageMeta
        title={`${hdr.title} | VK IAS ACADEMY`}
        description={hdr.subtitle}
        canonicalPath={hdr.path}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: hdr.title, path: hdr.path },
        ]}
      />

      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12 lg:py-16">
        <div className="container-academy">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: hdr.title }]} />
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
              ACADEMIC PUBLICATIONS &amp; ARCHIVE
            </span>
            <h1 className="section-heading text-[#0B1930]">{hdr.title}</h1>
            <p className="text-base text-[#475569] leading-relaxed">{hdr.subtitle}</p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-academy space-y-8">
          <div className="rounded-xl border border-[#C6A15B]/45 bg-[#F7F5EF] p-4 flex items-start gap-3 text-xs text-[#142C4C]">
            <ShieldCheck className="h-5 w-5 text-[#9D7938] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#0B1930]">Official Source Attribution Standard:</strong> Official
              syllabi and previous year examination papers remain the authoritative domain of{' '}
              <span className="font-semibold">upsc.gov.in</span> and{' '}
              <span className="font-semibold">tnpsc.gov.in</span>. Study checklists and thematic
              indexes represent VK IAS ACADEMY preparation guidance.
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['All', 'UPSC', 'TNPSC'].map((exam) => (
              <button
                key={exam}
                type="button"
                onClick={() => setExamFilter(exam)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
                  examFilter === exam
                    ? 'bg-[#0B1930] text-white'
                    : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]'
                }`}
              >
                {exam === 'All' ? 'All Examinations' : exam}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filtered.map((resItem) => {
              const isExpanded = previewId === resItem.id;
              return (
                <article key={resItem.id} className="card-editorial p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 max-w-3xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="rounded bg-[#0B1930] px-2 py-0.5 text-white">
                          {resItem.examTrack}
                        </span>
                        <span className="text-[#9D7938] uppercase tracking-wider">
                          {resItem.subject}
                        </span>
                        {resItem.year && <span className="text-[#64748B]">· {resItem.year}</span>}
                        <span className="text-[#64748B]">· Updated {resItem.publishedDate}</span>
                      </div>
                      <h2 className="text-xl font-bold text-[#0B1930]">
                        {resItem.title}
                      </h2>
                      <p className="text-sm text-[#475569] leading-relaxed">{resItem.description}</p>
                      <p className="text-xs text-[#64748B]">
                        <strong>Attribution:</strong> {resItem.sourceAttribution}
                      </p>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewId(isExpanded ? null : resItem.id)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-xs font-semibold text-[#0B1930] hover:bg-[#F8FAFC] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {isExpanded ? 'Hide Reader' : 'Preview Outline'}
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerResourceDownload(resItem)}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142C4C] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5 text-[#C6A15B]" />
                        Download Study Guide
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#9D7938]">
                        <FileText className="h-4 w-4" />
                        <span>{resItem.officialDistinctionNote}</span>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-[#1E293B]">
                        {resItem.contentBody}
                      </pre>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
