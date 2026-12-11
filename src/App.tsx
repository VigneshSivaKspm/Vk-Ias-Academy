import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, Link } from 'react-router-dom';
import { PageMeta } from '@/components/seo/PageMeta';
import { MotionConfig } from 'motion/react';
import { LanguageProvider } from '@/context/LanguageContext';
import { SiteProvider } from '@/context/SiteContext';
import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { CoursesPage } from '@/pages/CoursesPage';
import { CourseDetailPage } from '@/pages/CourseDetailPage';
import { TestSeriesPage } from '@/pages/TestSeriesPage';
import { UpcomingBatchesPage } from '@/pages/UpcomingBatchesPage';
import { ArticlesPage } from '@/pages/ArticlesPage';
import { ArticleDetailPage } from '@/pages/ArticleDetailPage';
import { ResourcesHubPage } from '@/pages/ResourcesHubPage';
import { AdmissionsContactPage } from '@/pages/AdmissionsContactPage';
import { FaqPage } from '@/pages/FaqPage';
import { GatedInstitutionalPage } from '@/pages/GatedInstitutionalPage';
import { LegalDraftPage } from '@/pages/LegalDraftPage';
import { AdminPortalPage } from '@/pages/AdminPortalPage';
import { MainLayout } from '@/components/layout/MainLayout';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { RouteTransition } from '@/components/motion/RouteTransition';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    // Instant, so the new page is not seen scrolling as the transition curtain lifts
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  return (
    <MainLayout>
      <PageMeta title="Page Not Found | VK IAS ACADEMY" description="Page not found." noIndex />
      <div className="container-academy py-24 text-center max-w-lg space-y-4">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#9D7938]">404</div>
        <h1 className="text-3xl font-bold text-[#0B1930]">Page Not Found</h1>
        <p className="text-sm text-[#475569]">
          The requested page does not exist or has moved within the VK IAS ACADEMY portal.
        </p>
        <Link
          to="/"
          className="inline-block rounded-lg bg-[#0B1930] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Return Home
        </Link>
      </div>
    </MainLayout>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <SiteProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />

              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/upsc" element={<CoursesPage presetCategory="upsc" />} />
              <Route path="/courses/tnpsc" element={<CoursesPage presetCategory="tnpsc" />} />
              <Route path="/courses/online" element={<CoursesPage presetCategory="online" />} />
              <Route path="/courses/test-series" element={<Navigate to="/test-series" replace />} />
              <Route path="/courses/:category/:slug" element={<CourseDetailPage />} />

              <Route path="/test-series" element={<TestSeriesPage />} />
              <Route path="/upcoming-batches" element={<UpcomingBatchesPage />} />

              <Route path="/faculty" element={<GatedInstitutionalPage section="faculty" />} />
              <Route path="/faculty/:slug" element={<GatedInstitutionalPage section="faculty" />} />
              <Route path="/results" element={<GatedInstitutionalPage section="results" />} />

              <Route path="/current-affairs" element={<ArticlesPage kind="current-affairs" />} />
              <Route path="/current-affairs/:slug" element={<ArticleDetailPage kind="current-affairs" />} />

              <Route path="/blog" element={<ArticlesPage kind="blog" />} />
              <Route path="/blog/:slug" element={<ArticleDetailPage kind="blog" />} />

              <Route path="/study-materials" element={<ResourcesHubPage mode="study-materials" />} />
              <Route path="/previous-year-papers" element={<ResourcesHubPage mode="pyq" />} />
              <Route path="/free-resources" element={<ResourcesHubPage mode="free-resources" />} />

              <Route path="/admissions" element={<AdmissionsContactPage mode="admissions" />} />
              <Route path="/contact" element={<AdmissionsContactPage mode="contact" />} />
              <Route path="/faq" element={<FaqPage />} />

              <Route path="/privacy-policy" element={<LegalDraftPage kind="privacy" />} />
              <Route path="/terms-and-conditions" element={<LegalDraftPage kind="terms" />} />
              <Route path="/refund-policy" element={<LegalDraftPage kind="refund" />} />

              <Route path="/admin" element={<AdminPortalPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ChatWidget />
            <RouteTransition />
          </BrowserRouter>
        </SiteProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}

export default App;
