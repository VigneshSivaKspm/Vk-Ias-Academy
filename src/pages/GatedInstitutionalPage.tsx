import { Link, useParams } from 'react-router-dom';
import { Award, ShieldAlert, UserCheck } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useSiteData } from '@/context/SiteContext';

export function GatedInstitutionalPage({ section }: { section: 'faculty' | 'results' }) {
  const { data } = useSiteData();
  const { slug } = useParams<{ slug?: string }>();
  const flags = data?.settings?.featureFlags;

  if (section === 'faculty') {
    const enabled = Boolean(flags?.facultyPage);
    const list = data?.faculty ?? [];
    const single = slug ? list.find((f) => f.slug === slug) : null;

    return (
      <MainLayout>
        <PageMeta
          title="Faculty & Mentors | VK IAS ACADEMY"
          description="Verified academic leadership and subject faculty at VK IAS ACADEMY."
          noIndex={!enabled || list.length === 0}
        />
        <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12">
          <div className="container-academy">
            <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Faculty & Mentors' }]} />
            <h1 className="section-heading text-[#0B1930]">Faculty &amp; Mentors</h1>
          </div>
        </section>
        <section className="section-pad bg-white">
          <div className="container-academy">
            {!enabled || list.length === 0 ? (
              <div className="max-w-2xl rounded-2xl border border-[#C6A15B]/45 bg-[#F7F5EF] p-8 space-y-3">
                <div className="flex items-center gap-2 font-bold text-[#0B1930]">
                  <ShieldAlert className="h-5 w-5 text-[#9D7938]" />
                  <span>Verified Faculty Profiles Pending Publication</span>
                </div>
                <p className="text-sm text-[#475569] leading-relaxed">
                  In accordance with VK IAS ACADEMY&apos;s data integrity standards, faculty names,
                  qualifications and biographies are published only after direct verification and
                  authorization.
                </p>
                <Link
                  to="/courses"
                  className="inline-block rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white"
                >
                  Explore Proposed Programmes
                </Link>
              </div>
            ) : single ? (
              <article className="max-w-3xl card-editorial p-8 space-y-4">
                <div className="text-xs font-bold uppercase text-[#9D7938]">{single.specialization}</div>
                <h2 className="text-3xl font-bold text-[#0B1930]">{single.name}</h2>
                <p className="text-sm font-semibold text-[#142C4C]">
                  {single.designation} · {single.qualifications}
                </p>
                <p className="text-sm text-[#64748B]">{single.experienceSummary}</p>
                <p className="text-base leading-relaxed text-[#334155] pt-2 border-t border-[#E2E8F0]">
                  {single.bio}
                </p>
              </article>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {list.map((f) => (
                  <article key={f.id} className="card-editorial p-6 space-y-3">
                    <UserCheck className="h-6 w-6 text-[#9D7938]" />
                    <h2 className="text-lg font-bold text-[#0B1930]">{f.name}</h2>
                    <div className="text-xs font-semibold text-[#142C4C]">{f.designation}</div>
                    <p className="text-xs text-[#475569]">{f.qualifications}</p>
                    <p className="text-sm text-[#475569]">{f.bio}</p>
                    <Link to={`/faculty/${f.slug}`} className="text-xs font-semibold text-[#0B1930] underline">
                      View Profile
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

  // Results section
  const resultsEnabled = Boolean(flags?.resultsPage);
  const results = data?.results ?? [];

  return (
    <MainLayout>
      <PageMeta
        title="Results & Student Achievements | VK IAS ACADEMY"
        description="Verified student examination results and achievements at VK IAS ACADEMY."
        noIndex={!resultsEnabled || results.length === 0}
      />
      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12">
        <div className="container-academy">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Results & Achievements' }]} />
          <h1 className="section-heading text-[#0B1930]">Results &amp; Achievements</h1>
        </div>
      </section>
      <section className="section-pad bg-white">
        <div className="container-academy">
          {!resultsEnabled || results.length === 0 ? (
            <div className="max-w-2xl rounded-2xl border border-[#C6A15B]/45 bg-[#F7F5EF] p-8 space-y-3">
              <div className="flex items-center gap-2 font-bold text-[#0B1930]">
                <Award className="h-5 w-5 text-[#9D7938]" />
                <span>Verified Results Not Yet Published</span>
              </div>
              <p className="text-sm text-[#475569] leading-relaxed">
                VK IAS ACADEMY never displays unverified ranks, fabricated selections, or estimated
                success statistics. Verified student selections will appear here once audited and
                published by administration.
              </p>
              <Link
                to="/admissions"
                className="inline-block rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white"
              >
                Request Academic Counselling
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {results.map((r) => (
                <article key={r.id} className="card-editorial p-6 space-y-2">
                  <div className="text-xs font-bold uppercase text-[#9D7938]">
                    {r.examName} · {r.examYear}
                  </div>
                  <h2 className="text-lg font-bold text-[#0B1930]">{r.studentName}</h2>
                  <div className="text-sm font-semibold text-[#15803D]">{r.rankLabel}</div>
                  <p className="text-xs text-[#475569]">{r.programmeAttended}</p>
                  <p className="text-sm text-[#334155] pt-2">{r.achievementNote}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
