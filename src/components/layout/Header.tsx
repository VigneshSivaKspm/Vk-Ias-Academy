import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Globe,
  Mail,
  Menu,
  Phone,
  Sparkles,
  X,
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { useLanguage } from '@/context/LanguageContext';
import { useSiteData } from '@/context/SiteContext';

export function Header() {
  const { t, toggleLang, pick } = useLanguage();
  const { data } = useSiteData();
  const location = useLocation();
  const settings = data?.settings;
  const flags = settings?.featureFlags;

  const routeKey = `${location.pathname}${location.search}`;
  const [coursesMenuRoute, setCoursesMenuRoute] = useState<string | null>(null);
  const [resourcesMenuRoute, setResourcesMenuRoute] = useState<string | null>(null);
  const [mobileMenuRoute, setMobileMenuRoute] = useState<string | null>(null);
  const [mobileCoursesExpanded, setMobileCoursesExpanded] = useState(false);
  const [mobileResourcesExpanded, setMobileResourcesExpanded] = useState(false);
  const [announcementIndex, setAnnouncementIndex] = useState(0);

  const coursesMenuOpen = coursesMenuRoute === routeKey;
  const resourcesMenuOpen = resourcesMenuRoute === routeKey;
  const mobileMenuOpen = mobileMenuRoute === routeKey;

  const setCoursesMenuOpen = (val: boolean | ((p: boolean) => boolean)) => {
    const next = typeof val === 'function' ? val(coursesMenuOpen) : val;
    setCoursesMenuRoute(next ? routeKey : null);
  };
  const setResourcesMenuOpen = (val: boolean | ((p: boolean) => boolean)) => {
    const next = typeof val === 'function' ? val(resourcesMenuOpen) : val;
    setResourcesMenuRoute(next ? routeKey : null);
  };
  const setMobileMenuOpen = (val: boolean) => {
    setMobileMenuRoute(val ? routeKey : null);
  };

  const coursesRef = useRef<HTMLDivElement>(null);
  const resourcesRef = useRef<HTMLDivElement>(null);

  const announcements = data?.announcements ?? [];

  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = window.setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % announcements.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [announcements.length]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setCoursesMenuRoute(null);
        setResourcesMenuRoute(null);
        setMobileMenuRoute(null);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (coursesRef.current && !coursesRef.current.contains(e.target as Node)) {
        setCoursesMenuRoute(null);
      }
      if (resourcesRef.current && !resourcesRef.current.contains(e.target as Node)) {
        setResourcesMenuRoute(null);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const currentAnnouncement = announcements[announcementIndex];
  const counsellingCtaLabel = settings?.counsellingIsFree
    ? t.nav.bookFreeCounselling
    : t.nav.requestCounselling;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1 px-2.5 py-2 text-[14px] font-medium transition-colors rounded-md ${
      isActive
        ? 'text-[#0B1930] font-semibold bg-[#F7F5EF]'
        : 'text-[#334155] hover:text-[#0B1930] hover:bg-[#F8FAFC]'
    }`;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-[#0B1930] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t.nav.skipToContent}
      </a>

      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
        {/* Level 1: Top Utility Bar */}
        <div className="bg-[#0B1930] text-white text-xs">
          <div className="container-academy flex min-h-9 flex-wrap items-center justify-between gap-2 py-1.5">
            <div className="flex flex-wrap items-center gap-4">
              {settings?.phone && (
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#C6A15B] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C6A15B]" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </a>
              )}
              {settings?.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="hidden sm:inline-flex items-center gap-1.5 text-slate-200 hover:text-[#C6A15B] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-[#C6A15B]" aria-hidden="true" />
                  <span>{settings.email}</span>
                </a>
              )}
              {currentAnnouncement && (
                <Link
                  to={currentAnnouncement.linkUrl}
                  className="inline-flex items-center gap-1.5 text-slate-100 hover:text-[#C6A15B] transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C6A15B] shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-[260px] sm:max-w-md">
                    {pick(currentAnnouncement.title, currentAnnouncement.titleTa)}
                  </span>
                  <ArrowRight className="h-3 w-3 text-[#C6A15B] shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>

            <div className="flex items-center gap-4 ml-auto">
              {flags?.admissions !== false && (
                <Link
                  to="/admissions"
                  className="hidden sm:inline-block text-slate-200 hover:text-[#C6A15B] font-medium transition-colors"
                >
                  {t.utility.counsellingLink}
                </Link>
              )}
              {flags?.bilingualTamil !== false && (
                <button
                  type="button"
                  onClick={toggleLang}
                  className="inline-flex items-center gap-1.5 rounded border border-white/20 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-white hover:border-[#C6A15B] hover:text-[#C6A15B] transition-colors cursor-pointer"
                  aria-label="Switch website language between English and Tamil"
                >
                  <Globe className="h-3 w-3 text-[#C6A15B]" aria-hidden="true" />
                  <span>{t.nav.languageLabel}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Preview Transparency Notice (Only shown when in preview mode) */}
        {settings?.publicationMode === 'preview' && (
          <div className="border-b border-[#C6A15B]/30 bg-[#F7F5EF] text-[#0B1930]">
            <div className="container-academy flex items-center justify-between gap-3 py-1.5 text-[11.5px]">
              <p className="font-medium text-[#142C4C] leading-snug">
                <span className="inline-block mr-2 rounded bg-[#0B1930] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#C6A15B]">
                  Preview Blueprint
                </span>
                {settings.previewBannerText}
              </p>
              <Link
                to="/admin"
                className="shrink-0 font-semibold text-[#0B1930] underline decoration-[#C6A15B] underline-offset-2 hover:text-[#142C4C]"
              >
                Configure
              </Link>
            </div>
          </div>
        )}

        {/* Level 2: Main Navigation */}
        <div className="container-academy flex h-18 items-center justify-between gap-4">
          <BrandLogo variant="dark" />

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            <NavLink to="/" end className={navLinkClass}>
              {t.nav.home}
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              {t.nav.about}
            </NavLink>

            {/* Courses Mega Menu Trigger */}
            {flags?.courses !== false && (
              <div
                ref={coursesRef}
                className="relative"
                onMouseEnter={() => setCoursesMenuOpen(true)}
                onMouseLeave={() => setCoursesMenuOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={coursesMenuOpen}
                  aria-controls="desktop-courses-megamenu"
                  onClick={() => setCoursesMenuOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1 px-2.5 py-2 text-[14px] font-medium rounded-md transition-colors cursor-pointer ${
                    coursesMenuOpen || location.pathname.startsWith('/courses')
                      ? 'text-[#0B1930] font-semibold bg-[#F7F5EF]'
                      : 'text-[#334155] hover:text-[#0B1930] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span>{t.nav.courses}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      coursesMenuOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {coursesMenuOpen && (
                    <motion.div
                      id="desktop-courses-megamenu"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[740px] z-50"
                    >
                      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
                        <div className="grid grid-cols-3 gap-6">
                          {/* Column 1: UPSC */}
                          <div>
                            <Link
                              to="/courses/upsc"
                              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9D7938] hover:text-[#0B1930] mb-3"
                            >
                              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                              UPSC Programmes
                            </Link>
                            <ul className="space-y-2 text-[13.5px]">
                              <li>
                                <Link
                                  to="/courses/upsc/upsc-gs-foundation-programme"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  Civil Services Foundation
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/upsc/upsc-integrated-prelims-mains"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  Integrated Prelims &amp; Mains
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/upsc/upsc-csat-mastery-programme"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  CSAT Preparation
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/upsc/upsc-optional-interview-guidance"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  Optional &amp; Interview Guidance
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/upsc"
                                  className="inline-flex items-center gap-1 pt-1 font-semibold text-[#0B1930] hover:text-[#9D7938]"
                                >
                                  All UPSC Courses <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </li>
                            </ul>
                          </div>

                          {/* Column 2: TNPSC */}
                          <div>
                            <Link
                              to="/courses/tnpsc"
                              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9D7938] hover:text-[#0B1930] mb-3"
                            >
                              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              TNPSC Programmes
                            </Link>
                            <ul className="space-y-2 text-[13.5px]">
                              <li>
                                <Link
                                  to="/courses/tnpsc/tnpsc-group-1-comprehensive"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  TNPSC Group I
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/tnpsc/tnpsc-group-2-2a-foundation"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  TNPSC Group II &amp; IIA
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/tnpsc/tnpsc-group-4-vao-intensive"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  Group IV &amp; VAO Preparation
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/test-series/tnpsc-integrated-test-series"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  TNPSC Test Series
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/tnpsc"
                                  className="inline-flex items-center gap-1 pt-1 font-semibold text-[#0B1930] hover:text-[#9D7938]"
                                >
                                  All TNPSC Courses <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </li>
                            </ul>
                          </div>

                          {/* Column 3: Learning Modes */}
                          <div className="rounded-lg bg-[#F7F5EF] p-4 border border-[#E2E8F0]">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1930] mb-3">
                              <Calendar className="h-3.5 w-3.5 text-[#9D7938]" aria-hidden="true" />
                              Learning Modes
                            </span>
                            <ul className="space-y-2 text-[13.5px]">
                              <li>
                                <Link
                                  to="/courses?mode=Classroom"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  Classroom Cohorts
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/online"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  Live Online &amp; Recorded
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/online/upsc-online-evening-programme"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  Evening Programme (7 PM IST)
                                </Link>
                              </li>
                              <li>
                                <Link
                                  to="/courses/online/upsc-weekend-programme"
                                  className="block text-[#334155] hover:text-[#0B1930] hover:underline"
                                >
                                  Weekend Programme
                                </Link>
                              </li>
                              <li className="pt-1 border-t border-[#E2E8F0]">
                                <Link
                                  to="/upcoming-batches"
                                  className="inline-flex items-center gap-1 font-semibold text-[#0B1930] hover:text-[#9D7938]"
                                >
                                  Upcoming Batches <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {flags?.testSeries !== false && (
              <NavLink to="/test-series" className={navLinkClass}>
                {t.nav.testSeries}
              </NavLink>
            )}

            {/* Resources Dropdown */}
            <div
              ref={resourcesRef}
              className="relative"
              onMouseEnter={() => setResourcesMenuOpen(true)}
              onMouseLeave={() => setResourcesMenuOpen(false)}
            >
              <button
                type="button"
                aria-expanded={resourcesMenuOpen}
                aria-controls="desktop-resources-menu"
                onClick={() => setResourcesMenuOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-2 text-[14px] font-medium rounded-md transition-colors cursor-pointer ${
                  resourcesMenuOpen
                    ? 'text-[#0B1930] font-semibold bg-[#F7F5EF]'
                    : 'text-[#334155] hover:text-[#0B1930] hover:bg-[#F8FAFC]'
                }`}
              >
                <span>{t.nav.resources}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    resourcesMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {resourcesMenuOpen && (
                  <motion.div
                    id="desktop-resources-menu"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute left-0 top-full pt-2 w-64 z-50"
                  >
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-xl">
                      {flags?.currentAffairs !== false && (
                        <Link
                          to="/current-affairs"
                          className="block rounded-lg px-3.5 py-2.5 text-sm text-[#0F172A] hover:bg-[#F7F5EF]"
                        >
                          <div className="font-medium">Current Affairs</div>
                          <div className="text-xs text-[#64748B]">Daily &amp; thematic briefs</div>
                        </Link>
                      )}
                      {flags?.studyMaterials !== false && (
                        <Link
                          to="/study-materials"
                          className="block rounded-lg px-3.5 py-2.5 text-sm text-[#0F172A] hover:bg-[#F7F5EF]"
                        >
                          <div className="font-medium">Study Materials &amp; Syllabi</div>
                          <div className="text-xs text-[#64748B]">NCERT &amp; Samacheer guides</div>
                        </Link>
                      )}
                      {flags?.previousYearPapers !== false && (
                        <Link
                          to="/previous-year-papers"
                          className="block rounded-lg px-3.5 py-2.5 text-sm text-[#0F172A] hover:bg-[#F7F5EF]"
                        >
                          <div className="font-medium">Previous Year Papers</div>
                          <div className="text-xs text-[#64748B]">UPSC &amp; TNPSC trend indexes</div>
                        </Link>
                      )}
                      {flags?.freeResources !== false && (
                        <Link
                          to="/free-resources"
                          className="block rounded-lg px-3.5 py-2.5 text-sm text-[#0F172A] hover:bg-[#F7F5EF]"
                        >
                          <div className="font-medium">Free Academic Resources</div>
                          <div className="text-xs text-[#64748B]">Unified downloads &amp; guides</div>
                        </Link>
                      )}
                      {flags?.blog !== false && (
                        <Link
                          to="/blog"
                          className="block rounded-lg px-3.5 py-2.5 text-sm text-[#0F172A] hover:bg-[#F7F5EF]"
                        >
                          <div className="font-medium">Strategy Blog</div>
                          <div className="text-xs text-[#64748B]">Preparation planning essays</div>
                        </Link>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {flags?.facultyPage && (
              <NavLink to="/faculty" className={navLinkClass}>
                {t.nav.faculty}
              </NavLink>
            )}

            <NavLink to="/contact" className={navLinkClass}>
              {t.nav.contact}
            </NavLink>
          </nav>

          {/* Right CTA Controls */}
          <div className="flex items-center gap-3">
            {flags?.studentPortalButton && (
              <Link
                to="/admissions"
                className="hidden xl:inline-flex items-center rounded-lg border border-[#CBD5E1] px-3.5 py-2 text-[13.5px] font-semibold text-[#0B1930] hover:bg-[#F8FAFC] transition-colors"
              >
                {t.nav.studentPortal}
              </Link>
            )}

            <Link
              to="/admissions"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#0B1930] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-xs hover:bg-[#142C4C] transition-colors"
            >
              <span>{t.nav.applyNow}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#C6A15B]" aria-hidden="true" />
            </Link>

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0B1930] hover:bg-[#F8FAFC] cursor-pointer"
              aria-label={t.nav.menuOpen}
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 lg:hidden bg-[#0B1930]/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Mobile navigation"
              className="ml-auto flex h-full w-full max-w-sm flex-col bg-white shadow-2xl overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
                <BrandLogo variant="dark" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#0B1930] cursor-pointer"
                  aria-label={t.nav.menuClose}
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 px-5 py-5 space-y-2">
                <Link
                  to="/"
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[#0F172A] hover:bg-[#F7F5EF]"
                >
                  {t.nav.home}
                </Link>
                <Link
                  to="/about"
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[#0F172A] hover:bg-[#F7F5EF]"
                >
                  {t.nav.about}
                </Link>

                {/* Expandable Courses */}
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileCoursesExpanded((v) => !v)}
                    aria-expanded={mobileCoursesExpanded}
                    className="flex w-full min-h-11 items-center justify-between rounded-lg px-3 text-base font-medium text-[#0F172A] hover:bg-[#F7F5EF] cursor-pointer"
                  >
                    <span>{t.nav.courses}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileCoursesExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {mobileCoursesExpanded && (
                    <div className="ml-3 mt-1 space-y-1 border-l-2 border-[#C6A15B]/50 pl-3">
                      <Link to="/courses" className="block py-2 text-sm text-[#334155]">
                        All Programmes
                      </Link>
                      <Link to="/courses/upsc" className="block py-2 text-sm text-[#334155]">
                        UPSC Programmes
                      </Link>
                      <Link to="/courses/tnpsc" className="block py-2 text-sm text-[#334155]">
                        TNPSC Programmes
                      </Link>
                      <Link to="/courses/online" className="block py-2 text-sm text-[#334155]">
                        Online &amp; Evening Programmes
                      </Link>
                      <Link to="/upcoming-batches" className="block py-2 text-sm text-[#334155]">
                        Upcoming Batches (IST)
                      </Link>
                    </div>
                  )}
                </div>

                <Link
                  to="/test-series"
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[#0F172A] hover:bg-[#F7F5EF]"
                >
                  {t.nav.testSeries}
                </Link>

                {/* Expandable Resources */}
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileResourcesExpanded((v) => !v)}
                    aria-expanded={mobileResourcesExpanded}
                    className="flex w-full min-h-11 items-center justify-between rounded-lg px-3 text-base font-medium text-[#0F172A] hover:bg-[#F7F5EF] cursor-pointer"
                  >
                    <span>{t.nav.resources}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        mobileResourcesExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {mobileResourcesExpanded && (
                    <div className="ml-3 mt-1 space-y-1 border-l-2 border-[#C6A15B]/50 pl-3">
                      <Link to="/current-affairs" className="block py-2 text-sm text-[#334155]">
                        Current Affairs
                      </Link>
                      <Link to="/study-materials" className="block py-2 text-sm text-[#334155]">
                        Study Materials
                      </Link>
                      <Link to="/previous-year-papers" className="block py-2 text-sm text-[#334155]">
                        Previous Year Papers
                      </Link>
                      <Link to="/free-resources" className="block py-2 text-sm text-[#334155]">
                        Free Resources
                      </Link>
                      <Link to="/blog" className="block py-2 text-sm text-[#334155]">
                        Blog &amp; Strategy
                      </Link>
                    </div>
                  )}
                </div>

                {flags?.facultyPage && (
                  <Link
                    to="/faculty"
                    className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[#0F172A] hover:bg-[#F7F5EF]"
                  >
                    {t.nav.faculty}
                  </Link>
                )}

                <Link
                  to="/faq"
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[#0F172A] hover:bg-[#F7F5EF]"
                >
                  FAQs
                </Link>
                <Link
                  to="/contact"
                  className="flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-[#0F172A] hover:bg-[#F7F5EF]"
                >
                  {t.nav.contact}
                </Link>
              </div>

              <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-3">
                <Link
                  to="/admissions"
                  className="flex w-full min-h-11 items-center justify-center rounded-lg bg-[#0B1930] px-4 py-3 text-sm font-semibold text-white"
                >
                  {t.nav.applyNow}
                </Link>
                <Link
                  to="/contact#enquiry-form"
                  className="flex w-full min-h-11 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm font-semibold text-[#0B1930]"
                >
                  {counsellingCtaLabel}
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
