import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { useLanguage } from '@/context/LanguageContext';
import { useSiteData } from '@/context/SiteContext';

export function Footer() {
  const { t } = useLanguage();
  const { data } = useSiteData();
  const settings = data?.settings;
  const flags = settings?.featureFlags;
  const currentYear = new Date().getFullYear();

  const socialEntries = Object.entries(settings?.socialLinks || {}).filter(
    ([, url]) => typeof url === 'string' && url.trim().length > 0
  );

  return (
    <footer className="bg-[#0B1930] text-slate-300 border-t border-[#C6A15B]/30">
      <div className="container-academy py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand introduction */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              {settings?.tagline || 'Prepare with Purpose. Lead with Confidence.'} A modern civil
              services preparation institution focused on structured learning, conceptual mastery,
              and consistent evaluation for UPSC CSE and TNPSC aspirants.
            </p>
            <div className="inline-flex items-center gap-2 rounded-md border border-[#C6A15B]/30 bg-[#142C4C]/60 px-3 py-1.5 text-xs text-[#F7F5EF]">
              <span>Tamil Nadu &amp; Nationwide Preparation</span>
            </div>
          </div>

          {/* Column 2: Institution Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#C6A15B]">
              {t.footer.quickLinks}
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              {flags?.upcomingBatches !== false && (
                <li>
                  <Link to="/upcoming-batches" className="hover:text-white transition-colors">
                    Upcoming Batches
                  </Link>
                </li>
              )}
              {flags?.admissions !== false && (
                <li>
                  <Link to="/admissions" className="hover:text-white transition-colors">
                    Admissions
                  </Link>
                </li>
              )}
              {flags?.faq !== false && (
                <li>
                  <Link to="/faq" className="hover:text-white transition-colors">
                    FAQs
                  </Link>
                </li>
              )}
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Courses */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#C6A15B]">
              {t.footer.programmes}
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/courses" className="hover:text-white transition-colors">
                  All Programmes
                </Link>
              </li>
              <li>
                <Link to="/courses/upsc" className="hover:text-white transition-colors">
                  UPSC CSE Courses
                </Link>
              </li>
              <li>
                <Link to="/courses/tnpsc" className="hover:text-white transition-colors">
                  TNPSC Courses
                </Link>
              </li>
              <li>
                <Link to="/courses/online" className="hover:text-white transition-colors">
                  Online Evening &amp; Weekend
                </Link>
              </li>
              <li>
                <Link to="/test-series" className="hover:text-white transition-colors">
                  {t.nav.testSeries}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Resources */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#C6A15B]">
              {t.footer.resources}
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/current-affairs" className="hover:text-white transition-colors">
                  Current Affairs
                </Link>
              </li>
              <li>
                <Link to="/study-materials" className="hover:text-white transition-colors">
                  Study Materials
                </Link>
              </li>
              <li>
                <Link to="/previous-year-papers" className="hover:text-white transition-colors">
                  Previous Year Papers
                </Link>
              </li>
              <li>
                <Link to="/free-resources" className="hover:text-white transition-colors">
                  Free Resources
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white transition-colors">
                  Strategy Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Verified Contact Desk */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#C6A15B]">
              {t.footer.connect}
            </h2>
            <div className="space-y-2.5 text-sm">
              {settings?.phone && (
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="flex items-start gap-2 hover:text-white transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#C6A15B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </a>
              )}
              {settings?.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-start gap-2 hover:text-white transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-[#C6A15B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{settings.email}</span>
                </a>
              )}
              {settings?.address && (
                <p className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#C6A15B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{settings.address}</span>
                </p>
              )}
              {settings?.officeHours && (
                <p className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-[#C6A15B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{settings.officeHours}</span>
                </p>
              )}

              {!settings?.phone && !settings?.email && !settings?.address && (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Official campus helpline, address and hours are pending academy confirmation.{' '}
                  <Link
                    to="/admissions"
                    className="text-[#C6A15B] underline underline-offset-2 hover:text-white"
                  >
                    Submit an online enquiry
                  </Link>
                  .
                </p>
              )}

              {socialEntries.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {socialEntries.map(([name, url]) => (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-white/15 px-2.5 py-1 text-xs capitalize hover:border-[#C6A15B] hover:text-[#C6A15B] transition-colors"
                    >
                      {name}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Legal & Non-Affiliation Bar */}
        <div className="mt-12 border-t border-white/10 pt-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-slate-400">
            <p>
              &copy; {currentYear} {settings?.academyName || 'VK IAS ACADEMY'}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                {t.footer.privacy}
              </Link>
              <Link to="/terms-and-conditions" className="hover:text-white transition-colors">
                {t.footer.terms}
              </Link>
              <Link to="/refund-policy" className="hover:text-white transition-colors">
                {t.footer.refund}
              </Link>
              <a href="/sitemap.html" className="hover:text-[#C6A15B] transition-colors">
                Sitemap
              </a>
              <a
                href="/sitemap.xml"
                className="hover:text-[#C6A15B] transition-colors"
              >
                XML Sitemap
              </a>
              <Link
                to="/admin"
                className="text-slate-400 hover:text-[#C6A15B] transition-colors"
              >
                {t.footer.adminPortal}
              </Link>
            </div>
          </div>
          <p className="text-[11.5px] leading-relaxed text-slate-400/90 max-w-4xl">
            {settings?.disclaimerText ||
              'VK IAS ACADEMY is an independent private educational preparation institution and has no official affiliation, endorsement, or association with UPSC, TNPSC, or any government body.'}
          </p>
        </div>
      </div>
    </footer>
  );
}
