import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  Laptop,
  Layers,
  MessageSquareText,
  Newspaper,
  PenTool,
  ShieldCheck,
  Target,
  UserCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { CourseCard } from '@/components/courses/CourseCard';
import { HeroGraphics } from '@/components/motion/HeroGraphics';
import { SubjectMarquee } from '@/components/motion/SubjectMarquee';
import { CounsellingForm } from '@/components/forms/CounsellingForm';
import { Accordion } from '@/components/common/Accordion';
import { useLanguage } from '@/context/LanguageContext';
import { useSiteData } from '@/context/SiteContext';
import { triggerResourceDownload } from '@/lib/apiClient';

type CourseTab = 'all' | 'UPSC' | 'TNPSC' | 'online' | 'Test Series';

export function HomePage() {
  const { t } = useLanguage();
  const { data, loading, error, refresh } = useSiteData();
  const settings = data?.settings;
  const flags = settings?.featureFlags;

  const [activeTab, setActiveTab] = useState<CourseTab>('all');
  const [batchExamFilter, setBatchExamFilter] = useState<string>('All');
  const [batchModeFilter, setBatchModeFilter] = useState<string>('All');

  const courses = useMemo(() => data?.courses ?? [], [data?.courses]);
  const batches = useMemo(() => data?.batches ?? [], [data?.batches]);
  const articles = data?.articles ?? [];
  const resources = data?.resources ?? [];
  const faqs = data?.faqs ?? [];
  const faculty = data?.faculty ?? [];
  const results = data?.results ?? [];
  const testimonials = data?.testimonials ?? [];

  const nextBatchByCourse = useMemo(() => {
    const map = new Map<number, (typeof batches)[number]>();
    for (const b of batches) {
      if (!map.has(b.courseId)) map.set(b.courseId, b);
    }
    return map;
  }, [batches]);

  const filteredCourses = useMemo(() => {
    let list = courses;
    if (activeTab === 'UPSC') {
      list = courses.filter((c) => c.examTrack === 'UPSC' && c.categorySlug !== 'online');
    } else if (activeTab === 'TNPSC') {
      list = courses.filter((c) => c.examTrack === 'TNPSC');
    } else if (activeTab === 'online') {
      list = courses.filter(
        (c) =>
          c.categorySlug === 'online' ||
          c.learningModes.includes('Live Online') ||
          c.learningModes.includes('Evening')
      );
    } else if (activeTab === 'Test Series') {
      list = courses.filter((c) => c.examTrack === 'Test Series');
    }
    return list.slice(0, 6);
  }, [courses, activeTab]);

  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      if (batchExamFilter !== 'All' && b.examTrack !== batchExamFilter) return false;
      if (batchModeFilter !== 'All' && b.learningMode !== batchModeFilter) return false;
      return true;
    });
  }, [batches, batchExamFilter, batchModeFilter]);

  const featuredArticle = articles.find((a) => a.kind === 'current-affairs') || articles[0];
  const secondaryArticles = articles.filter((a) => a.id !== featuredArticle?.id).slice(0, 3);

  const quickNavIcons: Record<string, typeof Compass> = {
    upsc: Compass,
    tnpsc: BookOpen,
    online: Laptop,
    testSeries: ClipboardCheck,
    studyMaterials: FileText,
    mentorship: UserCheck,
  };

  const counsellingCta = settings?.counsellingIsFree
    ? t.hero.secondaryCtaFree
    : t.hero.secondaryCtaFallback;

  const canonicalBase =
    (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') ||
    'https://vkiasacademy.com';

  const homeSchema = [
    {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      '@id': `${canonicalBase}/#organization`,
      name: settings?.academyName || 'VK IAS ACADEMY',
      description: settings?.globalSeoDescription,
      url: `${canonicalBase}/`,
      logo: `${canonicalBase}/logo/android-chrome-512x512.png`,
      areaServed: ['Tamil Nadu', 'India'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${canonicalBase}/#website`,
      url: `${canonicalBase}/`,
      name: 'VK IAS ACADEMY',
      publisher: { '@id': `${canonicalBase}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${canonicalBase}/courses?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    ...(faqs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.slice(0, 6).map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: f.answer,
              },
            })),
          },
        ]
      : []),
  ];

  return (
    <MainLayout>
      <PageMeta
        title={settings?.globalSeoTitle || 'VK IAS ACADEMY | Civil Services & TNPSC Preparation'}
        description={
          settings?.globalSeoDescription ||
          'Structured preparation for UPSC CSE and TNPSC examinations across Tamil Nadu and India.'
        }
        canonicalPath="/"
        structuredData={homeSchema}
      />

      {error && (
        <div className="bg-[#FEF2F2] border-b border-[#DC2626]/20 py-3">
          <div className="container-academy flex items-center justify-between gap-4 text-sm text-[#991B1B]">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void refresh()}
              className="rounded border border-[#DC2626]/40 px-3 py-1 text-xs font-semibold hover:bg-white cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* SECTION 02: PREMIUM HERO SECTION */}
      <section className="relative overflow-hidden bg-[#F7F5EF] border-b border-[#E2E8F0]">
        <div className="bg-architectural-grid absolute inset-0 opacity-70 pointer-events-none" />
        <HeroGraphics />
        <div className="container-academy relative py-14 sm:py-18 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2.5">
                <span className="h-[1px] w-8 bg-[#C6A15B]" aria-hidden="true" />
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#9D7938]">
                  {t.hero.eyebrow}
                </span>
              </div>

              <h1 className="hero-display text-[#0B1930]">
                {/* Each line rises out of a mask */}
                <span className="block overflow-hidden pb-1">
                  <motion.span
                    className="block"
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {t.hero.headlineLine1}
                  </motion.span>
                </span>
                <span className="block overflow-hidden pb-1 text-[#142C4C]">
                  <motion.span
                    className="block"
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {t.hero.headlineLine2}
                  </motion.span>
                </span>
                <svg viewBox="0 0 300 14" className="mt-1 h-3.5 w-64 sm:w-80" fill="none" aria-hidden="true">
                  <motion.path
                    d="M3 10 C 70 2, 190 2, 297 8"
                    stroke="#C6A15B"
                    strokeWidth="4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.9, delay: 1.05, ease: 'easeInOut' }}
                  />
                </svg>
              </h1>

              <p className="max-w-xl text-base sm:text-[17px] leading-relaxed text-[#475569]">
                {t.hero.supporting}
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pt-2">
                <Link
                  to="/courses"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#0B1930] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#142C4C] transition-colors"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4 text-[#C6A15B]" aria-hidden="true" />
                </Link>
                <Link
                  to="/admissions"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#0B1930]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#0B1930] hover:border-[#0B1930] hover:bg-[#F8FAFC] transition-colors"
                >
                  <span>{counsellingCta}</span>
                </Link>
              </div>

              {/* Restrained Institutional Pillar Indicators (Zero fake stats!) */}
              <div className="grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6 max-w-lg">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    UPSC CSE
                  </div>
                  <div className="mt-1 text-xs sm:text-sm font-medium text-[#0B1930]">
                    Prelims · Mains · Interview
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    TNPSC
                  </div>
                  <div className="mt-1 text-xs sm:text-sm font-medium text-[#0B1930]">
                    Group I · II &amp; IIA · IV
                  </div>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    Learning Modes
                  </div>
                  <div className="mt-1 text-xs sm:text-sm font-medium text-[#0B1930]">
                    Classroom &amp; Live Online
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Editorial Composition */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.08, ease: 'easeOut' }}
              className="lg:col-span-6 relative"
            >
              <div className="relative mx-auto max-w-xl lg:max-w-none">
                {/* Architectural Gold Frame Offset */}
                <div
                  className="hidden sm:block absolute -top-4 -right-4 h-full w-full rounded-2xl border border-[#C6A15B]/45 pointer-events-none"
                  aria-hidden="true"
                />

                <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xl aspect-[3/2]">
                  <img
                    src="/images/hero-aspirants.jpg"
                    alt="Editorial representation of Indian civil services aspirants studying structured reference materials in an academic library"
                    className="hero-zoom h-full w-full object-cover"
                  />
                </div>

                {/* Subtle Editorial Academic Card */}
                <div className="hero-float mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:left-6 sm:max-w-xs rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-lg">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B1930] text-[#C6A15B]">
                      <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9D7938]">
                        {t.hero.cardEyebrow}
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-[#0B1930]">
                        {t.hero.cardTitle}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                        {t.hero.cardText}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <SubjectMarquee />

      {/* SECTION 03: QUICK ACADEMIC NAVIGATION */}
      <section className="bg-white py-14 lg:py-18 border-b border-[#E2E8F0]">
        <div className="container-academy">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1930]">{t.quickNav.title}</h2>
            <p className="mt-2 text-sm sm:text-base text-[#475569]">{t.quickNav.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {t.quickNav.items.map((item) => {
              const Icon = quickNavIcons[item.key] || Compass;
              return (
                <Link
                  key={item.key}
                  to={item.to}
                  className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C6A15B] hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B1930] text-[#C6A15B] transition-colors group-hover:bg-[#142C4C]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-[15px] font-bold text-[#0B1930]">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0B1930] group-hover:text-[#9D7938]">
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 04: WELCOME TO VK IAS ACADEMY */}
      <section className="section-pad bg-white">
        <div className="container-academy">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.3 }}
              className="lg:col-span-6"
            >
              <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F7F5EF] shadow-md aspect-[4/3]">
                <img
                  src="/images/academy-welcome.jpg"
                  alt="Quiet scholarly study library and mentorship table representing structured civil services preparation"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.3, delay: 0.06 }}
              className="lg:col-span-6 space-y-5"
            >
              <div className="inline-flex items-center gap-2">
                <span className="h-[1px] w-7 bg-[#C6A15B]" aria-hidden="true" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
                  {t.welcome.eyebrow}
                </span>
              </div>

              <h2 className="section-heading text-[#0B1930]">{t.welcome.heading}</h2>

              <p className="text-base leading-relaxed text-[#475569]">{t.welcome.body}</p>

              <ul className="space-y-3 pt-1 text-sm text-[#334155]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span>
                    Balanced coverage of static core fundamentals and analytical current affairs.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span>
                    Nationwide institutional academic depth with dedicated Tamil Nadu &amp; TNPSC accessibility.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span>
                    Honest guidance focused on disciplined study habits over unverified promises.
                  </span>
                </li>
              </ul>

              <div className="pt-3">
                <Link
                  to="/about"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#0B1930] px-5 py-2.5 text-sm font-semibold text-[#0B1930] hover:bg-[#0B1930] hover:text-white transition-colors"
                >
                  <span>{t.welcome.cta}</span>
                  <ArrowRight className="h-4 w-4 text-[#C6A15B]" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 05: EXPLORE OUR PROGRAMMES */}
      {flags?.courses !== false && (
        <section className="section-pad bg-[#F8FAFC] border-y border-[#E2E8F0]">
          <div className="container-academy">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
              <div className="max-w-2xl space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
                  {t.programmes.eyebrow}
                </span>
                <h2 className="section-heading text-[#0B1930]">{t.programmes.heading}</h2>
                <p className="text-sm sm:text-base text-[#475569]">{t.programmes.subtitle}</p>
              </div>
              <Link
                to="/courses"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0B1930] hover:text-[#9D7938]"
              >
                <span>{t.programmes.viewAll}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Course category filter"
              className="flex flex-wrap gap-2 mb-8"
            >
              {(
                [
                  { id: 'all', label: t.programmes.tabs.all },
                  { id: 'UPSC', label: t.programmes.tabs.upsc },
                  { id: 'TNPSC', label: t.programmes.tabs.tnpsc },
                  { id: 'online', label: t.programmes.tabs.online },
                  { id: 'Test Series', label: t.programmes.tabs.testSeries },
                ] as const
              ).map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-10 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#0B1930] text-white shadow-xs'
                        : 'bg-white border border-[#E2E8F0] text-[#334155] hover:border-[#0B1930]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-96 animate-pulse rounded-xl border border-[#E2E8F0] bg-white"
                  />
                ))}
              </div>
            ) : filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    nextBatch={nextBatchByCourse.get(course.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
                <p className="text-base font-semibold text-[#0B1930]">
                  Confirmed courses in this category will be published shortly.
                </p>
                <p className="mt-1 text-sm text-[#475569]">
                  Submit an academic counselling enquiry to receive upcoming launch updates.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 06: UPCOMING BATCHES */}
      {flags?.upcomingBatches !== false && (
        <section className="section-pad bg-white">
          <div className="container-academy">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
              <div className="max-w-2xl space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
                  {t.batches.eyebrow}
                </span>
                <h2 className="section-heading text-[#0B1930]">{t.batches.heading}</h2>
                <p className="text-sm sm:text-base text-[#475569]">{t.batches.subtitle}</p>
              </div>
              <Link
                to="/upcoming-batches"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0B1930] hover:text-[#9D7938]"
              >
                <span>Full Batch Schedule</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 max-w-2xl">
              <div>
                <label
                  htmlFor="home-batch-exam"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]"
                >
                  {t.batches.filters.exam}
                </label>
                <select
                  id="home-batch-exam"
                  value={batchExamFilter}
                  onChange={(e) => setBatchExamFilter(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
                >
                  <option value="All">{t.batches.filters.all}</option>
                  <option value="UPSC">UPSC</option>
                  <option value="TNPSC">TNPSC</option>
                  <option value="Test Series">Test Series</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="home-batch-mode"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#475569]"
                >
                  {t.batches.filters.mode}
                </label>
                <select
                  id="home-batch-mode"
                  value={batchModeFilter}
                  onChange={(e) => setBatchModeFilter(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A]"
                >
                  <option value="All">{t.batches.filters.all}</option>
                  <option value="Classroom">Classroom</option>
                  <option value="Live Online">Live Online</option>
                  <option value="Weekend">Weekend</option>
                </select>
              </div>
            </div>

            {filteredBatches.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center text-sm text-[#475569]">
                {t.batches.empty}
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden lg:block overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#0B1930] text-xs uppercase tracking-wider text-slate-200">
                      <tr>
                        <th className="px-5 py-3.5 font-semibold">{t.batches.columns.course}</th>
                        <th className="px-4 py-3.5 font-semibold">{t.batches.columns.date}</th>
                        <th className="px-4 py-3.5 font-semibold">{t.batches.columns.timing}</th>
                        <th className="px-4 py-3.5 font-semibold">{t.batches.columns.duration}</th>
                        <th className="px-4 py-3.5 font-semibold">{t.batches.columns.mode}</th>
                        <th className="px-4 py-3.5 font-semibold">{t.batches.columns.language}</th>
                        <th className="px-4 py-3.5 font-semibold">{t.batches.columns.status}</th>
                        <th className="px-4 py-3.5 font-semibold text-right">{t.batches.columns.action}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {filteredBatches.slice(0, 6).map((b) => (
                        <tr key={b.id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="px-5 py-4">
                            <Link
                              to={`/courses/${b.categorySlug}/${b.courseSlug}`}
                              className="font-semibold text-[#0B1930] hover:underline decoration-[#C6A15B]"
                            >
                              {b.courseTitle}
                            </Link>
                            <div className="text-xs text-[#64748B] mt-0.5">
                              {b.batchCode} · {b.status === 'preview' ? 'Proposed Cohort' : 'Confirmed'}
                            </div>
                          </td>
                          <td className="px-4 py-4 font-medium text-[#0F172A] whitespace-nowrap">
                            {b.commencementDate}
                          </td>
                          <td className="px-4 py-4 text-[#334155]">{b.timingIst}</td>
                          <td className="px-4 py-4 text-[#334155]">{b.duration}</td>
                          <td className="px-4 py-4 text-[#334155]">{b.learningMode}</td>
                          <td className="px-4 py-4 text-[#334155]">{b.language}</td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="inline-flex rounded-md border border-[#C6A15B]/40 bg-[#F7F5EF] px-2.5 py-1 text-xs font-semibold text-[#0B1930]">
                              {b.admissionStatus}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right whitespace-nowrap">
                            <Link
                              to={`/admissions?course=${encodeURIComponent(b.courseTitle)}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0B1930] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#142C4C]"
                            >
                              Enquire
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="grid grid-cols-1 gap-4 lg:hidden">
                  {filteredBatches.slice(0, 6).map((b) => (
                    <div key={b.id} className="card-editorial p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9D7938]">
                            {b.examTrack} · {b.batchCode}
                          </span>
                          <h3 className="mt-1 text-base font-bold text-[#0B1930]">
                            <Link to={`/courses/${b.categorySlug}/${b.courseSlug}`}>{b.courseTitle}</Link>
                          </h3>
                        </div>
                        <span className="shrink-0 rounded border border-[#C6A15B]/40 bg-[#F7F5EF] px-2 py-0.5 text-[11px] font-semibold text-[#0B1930]">
                          {b.admissionStatus}
                        </span>
                      </div>
                      <dl className="grid grid-cols-2 gap-2 text-xs text-[#475569]">
                        <div>
                          <dt className="font-semibold text-[#0F172A]">Commencement</dt>
                          <dd>{b.commencementDate}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[#0F172A]">Timing</dt>
                          <dd>{b.timingIst}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[#0F172A]">Mode</dt>
                          <dd>{b.learningMode}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[#0F172A]">Language</dt>
                          <dd>{b.language}</dd>
                        </div>
                      </dl>
                      <Link
                        to={`/admissions?course=${encodeURIComponent(b.courseTitle)}`}
                        className="flex min-h-10 w-full items-center justify-center rounded-lg bg-[#0B1930] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Request Batch Details
                      </Link>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* SECTION 07: WHY CHOOSE VK IAS ACADEMY (Bento Grid) */}
      <section className="section-pad bg-[#F7F5EF] border-y border-[#E2E8F0]">
        <div className="container-academy">
          <div className="max-w-2xl mb-12 space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
              {t.whyChoose.eyebrow}
            </span>
            <h2 className="section-heading text-[#0B1930]">{t.whyChoose.heading}</h2>
            <p className="text-sm sm:text-base text-[#475569]">{t.whyChoose.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Large Primary Pillar */}
            <div className="md:col-span-6 lg:col-span-5 rounded-2xl bg-[#0B1930] text-white p-7 sm:p-8 flex flex-col justify-between shadow-md">
              <div className="space-y-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#142C4C] border border-[#C6A15B]/40 text-[#C6A15B]">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-white">Structured Preparation Architecture</h3>
                <p className="text-sm leading-relaxed text-slate-300">
                  Every syllabus subject is sequenced from NCERT / Samacheer foundations through
                  integrated Mains analytical synthesis—preventing fragmented, unfocused study.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-white/10 text-xs font-semibold text-[#C6A15B]">
                Proposed Academic Pillar 01
              </div>
            </div>

            {/* Subject Focused & Mentorship */}
            <div className="md:col-span-6 lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                <BookOpen className="h-6 w-6 text-[#9D7938]" aria-hidden="true" />
                <h3 className="text-base font-bold text-[#0B1930]">Subject-Focused Learning</h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Conceptual depth in Polity, Economy, Geography, History, Ethics and TN Unit 8 &amp; 9
                  with curated core sources.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                <UserCheck className="h-6 w-6 text-[#9D7938]" aria-hidden="true" />
                <h3 className="text-base font-bold text-[#0B1930]">Personal Mentorship</h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Scheduled academic check-ins aimed at timetable accountability, revision loops and
                  weakness remediation.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                <ClipboardCheck className="h-6 w-6 text-[#9D7938]" aria-hidden="true" />
                <h3 className="text-base font-bold text-[#0B1930]">Regular Assessments</h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Bi-weekly objective diagnostics and sectional mocks aligned closely to official exam
                  patterns.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                <Newspaper className="h-6 w-6 text-[#9D7938]" aria-hidden="true" />
                <h3 className="text-base font-bold text-[#0B1930]">Current Affairs Integration</h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Policy briefs anchored in primary constitutional and government documents tied directly
                  to GS papers.
                </p>
              </div>
            </div>

            {/* Bottom 3-Card Row */}
            <div className="md:col-span-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3">
              <PenTool className="h-6 w-6 text-[#9D7938]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#0B1930]">Answer Writing Practice</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Structured rubric-guided Mains writing sessions cultivating clarity, word economy and
                directive accuracy.
              </p>
            </div>

            <div className="md:col-span-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3">
              <Laptop className="h-6 w-6 text-[#9D7938]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#0B1930]">Flexible Learning Options</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Proposed Classroom, Live Online Evening (IST), Weekend and Recorded pathways designed for
                students and working aspirants.
              </p>
            </div>

            <div className="md:col-span-4 rounded-2xl border border-[#C6A15B]/45 bg-[#FFFFFF] p-6 space-y-3">
              <Target className="h-6 w-6 text-[#9D7938]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#0B1930]">Performance-Oriented Guidance</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Evidence-based review of test accuracy, negative marking patterns and syllabus pacing
                without exaggerated promises.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 08: LEARNING METHODOLOGY TIMELINE */}
      <section className="section-pad bg-white">
        <div className="container-academy">
          <div className="max-w-2xl mb-12 space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
              {t.methodology.eyebrow}
            </span>
            <h2 className="section-heading text-[#0B1930]">{t.methodology.heading}</h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
            {t.methodology.stages.map((stage, idx) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                className="relative rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#0B1930] text-xs font-bold text-[#C6A15B]">
                      {stage.step}
                    </span>
                    {idx < t.methodology.stages.length - 1 && (
                      <ArrowRight className="hidden lg:block h-4 w-4 text-[#CBD5E1]" aria-hidden="true" />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[#0B1930] leading-snug">{stage.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#475569]">{stage.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 09: FACULTY & MENTORS (Published ONLY when verified faculty exist!) */}
      {flags?.facultyPage && faculty.length > 0 && (
        <section className="section-pad bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <div className="container-academy">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
                  ACADEMIC LEADERSHIP
                </span>
                <h2 className="section-heading text-[#0B1930] mt-2">Faculty &amp; Mentors</h2>
              </div>
              <Link to="/faculty" className="text-sm font-semibold text-[#0B1930] hover:text-[#9D7938]">
                View All Faculty
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {faculty.slice(0, 3).map((member) => (
                <article key={member.id} className="card-editorial p-6 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    {member.specialization}
                  </div>
                  <h3 className="text-lg font-bold text-[#0B1930]">{member.name}</h3>
                  <p className="text-xs font-medium text-[#475569]">
                    {member.designation} · {member.qualifications}
                  </p>
                  <p className="text-sm text-[#475569] line-clamp-3">{member.bio}</p>
                  <Link
                    to={`/faculty/${member.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1930]"
                  >
                    View Profile <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 10: ONLINE LEARNING EXPERIENCE */}
      <section className="section-pad bg-[#0B1930] text-white">
        <div className="container-academy">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#C6A15B]">
                {t.onlineExperience.eyebrow}
              </span>
              <h2 className="section-heading text-white">{t.onlineExperience.heading}</h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                {t.onlineExperience.description}
              </p>
              <ul className="space-y-3 text-sm text-slate-200 pt-1">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#C6A15B] shrink-0" />
                  <span>Live interactive evening &amp; weekend sessions in IST</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#C6A15B] shrink-0" />
                  <span>Digital modular notes &amp; syllabus progression tracking</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#C6A15B] shrink-0" />
                  <span>Online Prelims drills &amp; evaluated Mains answer sheets</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#C6A15B] shrink-0" />
                  <span>Structured doubt-clarification rooms with faculty</span>
                </li>
              </ul>
              <div className="pt-3">
                <Link
                  to="/courses/online"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#C6A15B] px-5 py-3 text-sm font-bold text-[#0B1930] hover:bg-[#D5B576] transition-colors"
                >
                  <span>{t.onlineExperience.cta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Realistic Academic Interface Preview Mockup */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#C6A15B]/35 bg-[#142C4C] p-4 sm:p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#C6A15B]" />
                    <span className="text-xs font-semibold text-slate-200">
                      Proposed Digital Classroom Interface Preview
                    </span>
                  </div>
                  <span className="rounded bg-[#0B1930] px-2.5 py-0.5 text-[11px] font-medium text-[#C6A15B]">
                    7:00 PM IST Evening Track
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-7 rounded-xl bg-[#0B1930] border border-white/10 p-5 space-y-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#C6A15B]">
                      Current Module Architecture
                    </div>
                    <div className="text-base font-bold text-white">
                      GS Paper II · Constitutional Federalism &amp; Finance Commission
                    </div>
                    <div className="space-y-2 text-xs text-slate-300">
                      <div className="flex items-center justify-between rounded bg-[#142C4C]/80 px-3 py-2">
                        <span>01. Conceptual Lecture (Live + Archive)</span>
                        <span className="text-[#C6A15B]">120 mins</span>
                      </div>
                      <div className="flex items-center justify-between rounded bg-[#142C4C]/80 px-3 py-2">
                        <span>02. Official Article 280 Reading Handout</span>
                        <span className="text-slate-300">PDF Guide</span>
                      </div>
                      <div className="flex items-center justify-between rounded bg-[#142C4C]/80 px-3 py-2">
                        <span>03. Weekend 150-Word Mains Prompt</span>
                        <span className="text-slate-300">Rubric Review</span>
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-5 rounded-xl bg-[#F7F5EF] text-[#0B1930] p-4 space-y-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9D7938]">
                      Weekly Study Loop
                    </div>
                    <ul className="space-y-2.5 text-xs text-[#334155]">
                      <li className="flex items-start gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#0B1930] shrink-0 mt-0.5" />
                        <span>Mon–Fri live instruction &amp; core notes</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ClipboardCheck className="h-3.5 w-3.5 text-[#0B1930] shrink-0 mt-0.5" />
                        <span>Saturday sectional MCQ checkpoint</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <MessageSquareText className="h-3.5 w-3.5 text-[#0B1930] shrink-0 mt-0.5" />
                        <span>Structured doubt-resolution clinic</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11: CURRENT AFFAIRS & FREE RESOURCES */}
      <section className="section-pad bg-white">
        <div className="container-academy">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
                {t.resourcesSection.eyebrow}
              </span>
              <h2 className="section-heading text-[#0B1930]">{t.resourcesSection.heading}</h2>
              <p className="text-sm sm:text-base text-[#475569]">{t.resourcesSection.subtitle}</p>
            </div>
            <Link
              to="/free-resources"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0B1930] hover:text-[#9D7938]"
            >
              <span>{t.resourcesSection.exploreAll}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Featured Editorial Brief */}
            {featuredArticle && (
              <article className="lg:col-span-6 card-editorial overflow-hidden flex flex-col">
                <div className="aspect-[16/9] bg-[#142C4C] border-b border-[#E2E8F0]">
                  <img
                    src={featuredArticle.featuredImage}
                    alt={featuredArticle.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9D7938]">
                      <span>{featuredArticle.category}</span>
                      <span>·</span>
                      <span className="text-[#64748B]">{featuredArticle.publishedDate}</span>
                    </div>
                    <h3 className="text-xl font-bold text-[#0B1930]">
                      <Link
                        to={`/current-affairs/${featuredArticle.slug}`}
                        className="hover:underline decoration-[#C6A15B]"
                      >
                        {featuredArticle.title}
                      </Link>
                    </h3>
                    <p className="text-sm leading-relaxed text-[#475569]">{featuredArticle.summary}</p>
                  </div>
                  <Link
                    to={`/current-affairs/${featuredArticle.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1930] hover:text-[#9D7938]"
                  >
                    Read Academic Brief <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            )}

            {/* Right: Resource Links + Recent Briefs */}
            <div className="lg:col-span-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  to="/current-affairs"
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 hover:border-[#C6A15B] transition-colors"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    Current Affairs
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#0B1930]">
                    Daily &amp; Thematic Briefs
                  </div>
                </Link>
                <Link
                  to="/previous-year-papers"
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 hover:border-[#C6A15B] transition-colors"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    PYQ Archive
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#0B1930]">
                    Previous Year Question Index
                  </div>
                </Link>
                <Link
                  to="/study-materials"
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 hover:border-[#C6A15B] transition-colors"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    Syllabi &amp; Notes
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#0B1930]">
                    UPSC &amp; TNPSC Syllabus Guides
                  </div>
                </Link>
                <Link
                  to="/blog"
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 hover:border-[#C6A15B] transition-colors"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-[#9D7938]">
                    Strategy Blog
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#0B1930]">
                    Preparation Methodology Essays
                  </div>
                </Link>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0]">
                {resources.slice(0, 3).map((resItem) => (
                  <div key={resItem.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9D7938]">
                        {resItem.examTrack} · {resItem.subject}
                      </div>
                      <div className="text-sm font-bold text-[#0B1930] mt-0.5">
                        {resItem.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerResourceDownload(resItem)}
                      className="shrink-0 rounded-lg border border-[#CBD5E1] px-3 py-1.5 text-xs font-semibold text-[#0B1930] hover:bg-[#F7F5EF] cursor-pointer"
                    >
                      Download
                    </button>
                  </div>
                ))}
                {secondaryArticles.slice(0, 1).map((a) => (
                  <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9D7938]">
                        {a.category}
                      </div>
                      <Link
                        to={`/${a.kind === 'blog' ? 'blog' : 'current-affairs'}/${a.slug}`}
                        className="text-sm font-bold text-[#0B1930] hover:underline"
                      >
                        {a.title}
                      </Link>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#9D7938] shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 12 & 13: VERIFIED RESULTS & TESTIMONIALS (Hidden unless verified data & flags enabled) */}
      {flags?.resultsPage && results.length > 0 && (
        <section className="section-pad bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <div className="container-academy">
            <h2 className="section-heading text-[#0B1930] mb-8">Verified Student Achievements</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((r) => (
                <div key={r.id} className="card-editorial p-6 space-y-2">
                  <div className="text-xs font-bold uppercase text-[#9D7938]">
                    {r.examName} · {r.examYear}
                  </div>
                  <h3 className="text-lg font-bold text-[#0B1930]">{r.studentName}</h3>
                  <div className="text-sm font-semibold text-[#15803D]">{r.rankLabel}</div>
                  <p className="text-xs text-[#475569]">{r.programmeAttended}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {flags?.testimonialsSection && testimonials.length > 0 && (
        <section className="section-pad bg-white border-t border-[#E2E8F0]">
          <div className="container-academy">
            <h2 className="section-heading text-[#0B1930] mb-8">Student Reflections</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((item) => (
                <blockquote key={item.id} className="card-editorial p-6 space-y-4">
                  <p className="text-sm leading-relaxed text-[#334155]">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <footer className="text-xs font-semibold text-[#0B1930]">
                    {item.studentName} · <span className="text-[#64748B]">{item.programmeName}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 14: ADMISSION COUNSELLING */}
      {flags?.admissions !== false && (
        <section id="counselling-section" className="section-pad bg-[#F7F5EF] border-t border-[#E2E8F0]">
          <div className="container-academy">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
                  {t.counselling.eyebrow}
                </span>
                <h2 className="section-heading text-[#0B1930]">{t.counselling.heading}</h2>
                <p className="text-base leading-relaxed text-[#475569]">
                  {t.counselling.description}
                </p>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3 text-sm text-[#334155]">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="h-5 w-5 text-[#15803D] shrink-0 mt-0.5" />
                    <span>
                      Your enquiry receives a unique tracking reference and is handled strictly for
                      academic counselling.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Compass className="h-5 w-5 text-[#9D7938] shrink-0 mt-0.5" />
                    <span>
                      Guidance available for UPSC CSE, TNPSC Group I/II/IV, and working-professional
                      evening tracks.
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm">
                <CounsellingForm sourcePage="/" compact />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 15: FREQUENTLY ASKED QUESTIONS */}
      {flags?.faq !== false && faqs.length > 0 && (
        <section className="section-pad bg-white border-t border-[#E2E8F0]">
          <div className="container-academy max-w-4xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
                  {t.faq.eyebrow}
                </span>
                <h2 className="section-heading text-[#0B1930] mt-2">{t.faq.heading}</h2>
              </div>
              <Link to="/faq" className="text-sm font-semibold text-[#0B1930] hover:text-[#9D7938]">
                {t.faq.viewAll}
              </Link>
            </div>

            <Accordion
              items={faqs.slice(0, 6).map((f) => ({
                id: String(f.id),
                title: f.question,
                subtitle: f.category,
                body: <p>{f.answer}</p>,
              }))}
            />
          </div>
        </section>
      )}

      {/* SECTION 16: FINAL NAVY CTA */}
      <section className="bg-[#0B1930] py-16 lg:py-20 text-white border-t border-[#C6A15B]/30">
        <div className="container-academy text-center max-w-3xl space-y-5">
          <div className="mx-auto h-[2px] w-14 bg-[#C6A15B]" aria-hidden="true" />
          <h2 className="section-heading text-white">{t.finalCta.heading}</h2>
          <p className="text-base text-slate-300 leading-relaxed">{t.finalCta.description}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link
              to="/courses"
              className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#C6A15B] px-6 py-3 text-sm font-bold text-[#0B1930] hover:bg-[#D5B576] transition-colors"
            >
              <span>{t.finalCta.exploreBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/admissions"
              className="inline-flex min-h-12 w-full sm:w-auto items-center justify-center rounded-lg border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:border-[#C6A15B] hover:text-[#C6A15B] transition-colors"
            >
              {t.finalCta.counsellingBtn}
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
