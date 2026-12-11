import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Layers,
  ShieldCheck,
  Target,
} from 'lucide-react';
import type { Batch, Course, FacultyMember } from '@shared/types';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Accordion } from '@/components/common/Accordion';
import { CourseCard } from '@/components/courses/CourseCard';
import { fetchCourseDetail } from '@/lib/apiClient';
import { categoryPath } from '@shared/seoConfig';

const SECTION_LINKS = [
  { id: 'overview', label: 'Overview' },
  { id: 'objectives', label: 'Objectives & Highlights' },
  { id: 'curriculum', label: 'Curriculum & Syllabus' },
  { id: 'schedule', label: 'Schedule & Batches' },
  { id: 'assessment', label: 'Materials & Assessment' },
  { id: 'admissions', label: 'Fees & Admissions' },
  { id: 'faqs', label: 'FAQs' },
];

export function CourseDetailPage() {
  const { category, slug } = useParams<{ category: string; slug: string }>();

  const [course, setCourse] = useState<Course | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [related, setRelated] = useState<Course[]>([]);
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setNotFound(false);
      try {
        const json = await fetchCourseDetail(category || '', slug || '');
        if (!json) {
          if (active) setNotFound(true);
          return;
        }
        if (active) {
          setCourse(json.course);
          setBatches(json.batches);
          setRelated(json.related);
          setFaculty(json.faculty);
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [category, slug]);

  useEffect(() => {
    if (!course) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );

    for (const s of SECTION_LINKS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [course]);

  if (loading) {
    return (
      <MainLayout>
        <div className="container-academy py-20 space-y-6">
          <div className="h-12 w-2/3 animate-pulse rounded-lg bg-[#F8FAFC]" />
          <div className="h-64 w-full animate-pulse rounded-xl bg-[#F8FAFC]" />
        </div>
      </MainLayout>
    );
  }

  if (notFound || !course) {
    return (
      <MainLayout>
        <PageMeta
          title="Programme Not Found | VK IAS ACADEMY"
          description="The requested programme could not be found."
          noIndex
        />
        <div className="container-academy py-24 text-center max-w-xl space-y-4">
          <h1 className="text-3xl font-bold text-[#0B1930]">Programme Not Found</h1>
          <p className="text-sm text-[#475569]">
            This course may currently be unpublished or archived. Browse our available programme
            blueprints below.
          </p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B1930] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse All Courses
          </Link>
        </div>
      </MainLayout>
    );
  }

  const courseSchema = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.shortDescription,
    inLanguage: 'en',
    provider: {
      '@type': 'EducationalOrganization',
      name: 'VK IAS ACADEMY',
      url: 'https://vkiasacademy.com/',
    },
  };

  return (
    <MainLayout whatsappCourseName={course.title}>
      <PageMeta
        title={course.seoTitle || `${course.title} | VK IAS ACADEMY`}
        description={course.seoDescription || course.shortDescription}
        canonicalPath={`/courses/${course.categorySlug}/${course.slug}`}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Courses', path: '/courses' },
          { name: course.categoryName, path: categoryPath(course.categorySlug) },
          { name: course.title, path: `/courses/${course.categorySlug}/${course.slug}` },
        ]}
        structuredData={courseSchema}
      />

      {/* Course Hero */}
      <section className="bg-[#0B1930] text-white py-12 lg:py-16 border-b border-[#C6A15B]/30">
        <div className="container-academy">
          <Breadcrumbs
            light
            items={[
              { label: 'Home', to: '/' },
              { label: 'Courses', to: '/courses' },
              { label: course.categoryName, to: categoryPath(course.categorySlug) },
              { label: course.title },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#C6A15B] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#0B1930]">
                  {course.examTrack}
                </span>
                {course.status === 'preview' && (
                  <span className="rounded border border-white/25 bg-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-200">
                    Proposed Blueprint · Preview
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-white">
                {course.title}
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-slate-300 max-w-3xl">
                {course.shortDescription}
              </p>

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-white/15 text-xs">
                <div>
                  <dt className="text-slate-400 uppercase tracking-wider font-semibold">Mode</dt>
                  <dd className="mt-1 text-sm font-semibold text-white">
                    {course.learningModes.join(', ')}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 uppercase tracking-wider font-semibold">Language</dt>
                  <dd className="mt-1 text-sm font-semibold text-white">
                    {course.languages.join(', ')}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 uppercase tracking-wider font-semibold">Duration</dt>
                  <dd className="mt-1 text-sm font-semibold text-white">{course.duration}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 uppercase tracking-wider font-semibold">
                    Next Cohort (IST)
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-[#C6A15B]">
                    {batches[0] ? batches[0].commencementDate : 'To be announced'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Sticky Desktop Admission Card */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white text-[#0F172A] p-6 shadow-2xl space-y-4">
                <div className="aspect-[16/9] overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F7F5EF]">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 text-xs text-[#475569]">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                    <span className="font-semibold">Schedule</span>
                    <span className="text-right font-medium text-[#0B1930]">
                      {course.scheduleSummary}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                    <span className="font-semibold">Programme Fee</span>
                    <span className="font-semibold text-[#0B1930]">
                      {course.feeConfirmed && course.feeDisplay
                        ? course.feeDisplay
                        : 'Confirmed upon launch'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Admission Status</span>
                    <span className="rounded bg-[#F7F5EF] px-2 py-0.5 font-semibold text-[#0B1930]">
                      {batches[0]?.admissionStatus || 'Enquiry Open'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <Link
                    to={`/admissions?course=${encodeURIComponent(course.title)}`}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0B1930] px-4 py-3 text-sm font-semibold text-white hover:bg-[#142C4C] transition-colors"
                  >
                    <span>Apply / Request Counselling</span>
                    <ArrowRight className="h-4 w-4 text-[#C6A15B]" aria-hidden="true" />
                  </Link>
                  {course.brochureUrl && (
                    <a
                      href={course.brochureUrl}
                      className="flex min-h-10 w-full items-center justify-center rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#0B1930] hover:bg-[#F8FAFC]"
                    >
                      Download Brochure
                    </a>
                  )}
                  <Link
                    to="/contact"
                    className="flex min-h-10 w-full items-center justify-center rounded-lg border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#0B1930] hover:bg-[#F8FAFC]"
                  >
                    Contact Academic Desk
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Section Navigation Bar */}
      <nav
        aria-label="Course detail sections"
        className="sticky top-[106px] z-30 hidden md:block border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm"
      >
        <div className="container-academy flex items-center gap-6 overflow-x-auto">
          {SECTION_LINKS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className={`whitespace-nowrap border-b-2 py-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#C6A15B] text-[#0B1930]'
                    : 'border-transparent text-[#64748B] hover:text-[#0B1930]'
                }`}
              >
                {sec.label}
              </a>
            );
          })}
        </div>
      </nav>

      {/* Detailed Sections */}
      <div className="container-academy py-12 lg:py-16 pb-28 lg:pb-16">
        <div className="max-w-4xl space-y-14">
          {/* 1 & 2: Overview & Who Should Join */}
          <section id="overview" className="scroll-mt-36 space-y-5">
            <h2 className="text-2xl font-bold text-[#0B1930]">1. Course Overview</h2>
            <p className="text-base leading-relaxed text-[#334155]">{course.overview}</p>

            {course.whoShouldJoin.length > 0 && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 space-y-3">
                <h3 className="text-base font-bold text-[#0B1930]">2. Who Should Join</h3>
                <ul className="space-y-2.5 text-sm text-[#334155]">
                  {course.whoShouldJoin.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4.5 w-4.5 text-[#C6A15B] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* 3 & 4: Learning Objectives & Highlights */}
          <section id="objectives" className="scroll-mt-36 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#0B1930] font-bold">
                  <Target className="h-5 w-5 text-[#9D7938]" aria-hidden="true" />
                  <h2>3. Learning Objectives</h2>
                </div>
                <ul className="space-y-2 text-sm text-[#475569]">
                  {course.learningObjectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#C6A15B] shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F7F5EF] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#0B1930] font-bold">
                  <Layers className="h-5 w-5 text-[#9D7938]" aria-hidden="true" />
                  <h2>4. Programme Highlights</h2>
                </div>
                <ul className="space-y-2 text-sm text-[#334155]">
                  {course.highlights.map((hi, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0B1930] shrink-0 mt-0.5" />
                      <span>{hi}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 5 & 6: Curriculum & Subject-Wise Syllabus Accordion */}
          <section id="curriculum" className="scroll-mt-36 space-y-5">
            <h2 className="text-2xl font-bold text-[#0B1930]">
              5. Complete Curriculum &amp; Subject-Wise Syllabus
            </h2>
            {course.modules && course.modules.length > 0 ? (
              <Accordion
                allowMultiple
                items={course.modules.map((mod) => ({
                  id: String(mod.id),
                  title: mod.title,
                  subtitle: `${mod.subjectArea}${mod.hoursEstimate ? ` · ${mod.hoursEstimate}` : ''}`,
                  body: (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {mod.topics.map((topic, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <BookOpen className="h-3.5 w-3.5 text-[#9D7938] shrink-0 mt-1" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  ),
                }))}
              />
            ) : (
              <p className="text-sm text-[#475569]">
                Detailed subject modules will be published upon official batch schedule release.
              </p>
            )}
          </section>

          {/* 7, 8 & 9: Methodology, Schedule, Verified Faculty */}
          <section id="schedule" className="scroll-mt-36 space-y-6">
            <h2 className="text-2xl font-bold text-[#0B1930]">
              6. Learning Methodology &amp; Class Schedule (IST)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E2E8F0] p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#9D7938]">
                  <Clock className="h-4 w-4" /> Timing Structure
                </div>
                <p className="text-sm font-semibold text-[#0B1930]">{course.scheduleSummary}</p>
                <p className="text-xs text-[#475569]">
                  All schedules are aligned to Indian Standard Time (IST).
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#9D7938]">
                  <Globe className="h-4 w-4" /> Instruction Medium &amp; Modes
                </div>
                <p className="text-sm font-semibold text-[#0B1930]">
                  {course.languages.join(', ')} · {course.learningModes.join(' / ')}
                </p>
                <p className="text-xs text-[#475569]">
                  Progressive conceptual sequence followed by weekly consolidation.
                </p>
              </div>
            </div>

            {batches.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#0B1930] text-xs uppercase text-white">
                    <tr>
                      <th className="px-4 py-3">Batch Code</th>
                      <th className="px-4 py-3">Start Date (IST)</th>
                      <th className="px-4 py-3">Timing</th>
                      <th className="px-4 py-3">Mode</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {batches.map((b) => (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-medium text-[#0B1930]">{b.batchCode}</td>
                        <td className="px-4 py-3">{b.commencementDate}</td>
                        <td className="px-4 py-3">{b.timingIst}</td>
                        <td className="px-4 py-3">{b.learningMode}</td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-[#F7F5EF] px-2 py-0.5 text-xs font-semibold text-[#0B1930]">
                            {b.admissionStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {faculty.length > 0 && (
              <div className="pt-2 space-y-3">
                <h3 className="text-lg font-bold text-[#0B1930]">Assigned Faculty Members</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {faculty.map((f) => (
                    <div key={f.id} className="rounded-xl border border-[#E2E8F0] p-4">
                      <div className="font-bold text-[#0B1930]">{f.name}</div>
                      <div className="text-xs text-[#9D7938]">{f.specialization}</div>
                      <p className="mt-1 text-xs text-[#475569]">{f.qualifications}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 10, 11 & 12: Study Materials, Assessment, Mentorship */}
          <section id="assessment" className="scroll-mt-36 space-y-5">
            <h2 className="text-2xl font-bold text-[#0B1930]">
              7. Study Materials, Assessment &amp; Mentorship
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-2">
                <h3 className="text-sm font-bold text-[#0B1930]">Study Materials</h3>
                <p className="text-xs leading-relaxed text-[#475569]">
                  {course.studyMaterialsSummary}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-2">
                <h3 className="text-sm font-bold text-[#0B1930]">Assessment Structure</h3>
                <p className="text-xs leading-relaxed text-[#475569]">
                  {course.assessmentStructure}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-2">
                <h3 className="text-sm font-bold text-[#0B1930]">Mentorship</h3>
                <p className="text-xs leading-relaxed text-[#475569]">
                  {course.mentorshipSummary}
                </p>
              </div>
            </div>
          </section>

          {/* 13 & 14: Course Fees & Admission Process */}
          <section id="admissions" className="scroll-mt-36 space-y-5">
            <h2 className="text-2xl font-bold text-[#0B1930]">
              8. Course Fees &amp; Admission Process
            </h2>
            <div className="rounded-xl border border-[#C6A15B]/45 bg-[#F7F5EF] p-6 space-y-3">
              <div className="flex items-center gap-2 font-bold text-[#0B1930]">
                <ShieldCheck className="h-5 w-5 text-[#9D7938]" />
                <span>Fee Transparency Notice</span>
              </div>
              <p className="text-sm text-[#334155]">
                {course.feeConfirmed && course.feeDisplay
                  ? `Confirmed Programme Fee: ${course.feeDisplay}`
                  : 'Actual tuition fee structures are confirmed prior to official batch opening rather than listed as speculative estimates. Submit an enquiry below to receive official fee notifications.'}
              </p>
            </div>

            {course.admissionProcessSteps.length > 0 && (
              <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {course.admissionProcessSteps.map((step, i) => (
                  <li key={i} className="rounded-xl border border-[#E2E8F0] p-5 space-y-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#0B1930] text-xs font-bold text-[#C6A15B]">
                      0{i + 1}
                    </span>
                    <p className="text-xs leading-relaxed text-[#334155]">{step}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {/* 15: Course FAQs */}
          {course.faqs.length > 0 && (
            <section id="faqs" className="scroll-mt-36 space-y-5">
              <h2 className="text-2xl font-bold text-[#0B1930]">9. Programme FAQs</h2>
              <Accordion
                items={course.faqs.map((faq, idx) => ({
                  id: `course-faq-${idx}`,
                  title: faq.question,
                  body: <p>{faq.answer}</p>,
                }))}
              />
            </section>
          )}
        </div>

        {/* 16: Related Programmes */}
        {related.length > 0 && (
          <section className="mt-16 border-t border-[#E2E8F0] pt-12">
            <h2 className="text-2xl font-bold text-[#0B1930] mb-6">Related Programmes</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((r) => (
                <CourseCard key={r.id} course={r} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Unobtrusive Mobile Sticky Bottom CTA */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-[#E2E8F0] bg-white/95 backdrop-blur-sm px-4 py-3 shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-[#0B1930]">{course.title}</div>
            <div className="text-[11px] text-[#64748B] flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[#9D7938]" />
              {batches[0] ? `From ${batches[0].commencementDate}` : course.duration}
            </div>
          </div>
          <Link
            to={`/admissions?course=${encodeURIComponent(course.title)}`}
            className="shrink-0 rounded-lg bg-[#0B1930] px-4 py-2.5 text-xs font-semibold text-white"
          >
            Request Counselling
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}
