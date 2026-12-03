import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, ShieldCheck, Target, Users } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useSiteData } from '@/context/SiteContext';

export function AboutPage() {
  const { data } = useSiteData();
  const faculty = data?.faculty ?? [];

  return (
    <MainLayout>
      <PageMeta
        title="About Us | VK IAS ACADEMY"
        description="Learn about VK IAS ACADEMY's vision, mission, educational philosophy, academic discipline and student-centric preparation framework for UPSC & TNPSC."
        canonicalPath="/about"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ]}
      />

      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-14 lg:py-20">
        <div className="container-academy">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src="/logo/android-chrome-192x192.png"
                  alt="VK IAS ACADEMY emblem"
                  className="h-16 w-16 rounded-xl border border-[#E2E8F0] bg-white p-1 object-contain shadow-xs"
                />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
                  INSTITUTIONAL INTRODUCTION
                </span>
              </div>
              <h1 className="section-heading text-[#0B1930]">
                Purposeful Civil Services Education Built on Academic Discipline.
              </h1>
              <p className="text-base leading-relaxed text-[#475569]">
                VK IAS ACADEMY is designed around a straightforward principle: aspirants across Tamil
                Nadu and India deserve clear, structured conceptual teaching and consistent practice
                without noise, sensational claims, or fragmented study shortcuts.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] shadow-md aspect-[4/3]">
                <img
                  src="/images/academy-welcome.jpg"
                  alt="Calm academic study library interior"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="section-pad bg-white">
        <div className="container-academy grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#0B1930] text-white p-8 space-y-3">
            <Compass className="h-7 w-7 text-[#C6A15B]" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-white">Our Vision</h2>
            <p className="text-base leading-relaxed text-slate-300">
              To empower civil services aspirants through accessible, structured and purposeful
              education.
            </p>
          </div>
          <div className="rounded-2xl border border-[#C6A15B]/45 bg-[#F7F5EF] p-8 space-y-3">
            <Target className="h-7 w-7 text-[#9D7938]" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-[#0B1930]">Our Mission</h2>
            <p className="text-base leading-relaxed text-[#334155]">
              To create a disciplined learning environment that encourages conceptual understanding,
              consistent practice, ethical thinking and personal growth.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values & Educational Philosophy */}
      <section className="section-pad bg-[#F8FAFC] border-y border-[#E2E8F0]">
        <div className="container-academy space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
              EDUCATIONAL PHILOSOPHY
            </span>
            <h2 className="section-heading text-[#0B1930]">Core Institutional Values</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: BookOpen,
                title: 'Conceptual Rigor First',
                text: 'Foundational NCERT and Samacheer mastery precedes advanced analytical synthesis—never rote memorization.',
              },
              {
                icon: ShieldCheck,
                title: 'Academic Honesty',
                text: 'Transparent distinction between official UPSC/TNPSC notifications and academy preparation commentary.',
              },
              {
                icon: Users,
                title: 'Regional & National Accessibility',
                text: 'Equally attentive to nationwide UPSC CSE aspirants and TNPSC preparation across Tamil Nadu districts in clear English medium.',
              },
            ].map((val) => {
              const Icon = val.icon;
              return (
                <div key={val.title} className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                  <Icon className="h-6 w-6 text-[#9D7938]" aria-hidden="true" />
                  <h3 className="text-lg font-bold text-[#0B1930]">{val.title}</h3>
                  <p className="text-sm leading-relaxed text-[#475569]">{val.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Verified Leadership Note */}
      {faculty.length > 0 && (
        <section className="section-pad bg-white">
          <div className="container-academy">
            <h2 className="text-2xl font-bold text-[#0B1930] mb-6">Academic Leadership</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {faculty.map((f) => (
                <div key={f.id} className="card-editorial p-6 space-y-2">
                  <h3 className="text-lg font-bold text-[#0B1930]">{f.name}</h3>
                  <p className="text-xs font-semibold text-[#9D7938]">{f.designation}</p>
                  <p className="text-sm text-[#475569]">{f.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Counselling CTA */}
      <section className="bg-[#0B1930] text-white py-16">
        <div className="container-academy flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Plan Your Study Roadmap with Our Academic Team
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Speak with an academic advisor about UPSC CSE or TNPSC pathways suited to your schedule.
            </p>
          </div>
          <Link
            to="/admissions"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#C6A15B] px-6 py-3 text-sm font-bold text-[#0B1930] hover:bg-[#D5B576]"
          >
            Request Counselling <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}
