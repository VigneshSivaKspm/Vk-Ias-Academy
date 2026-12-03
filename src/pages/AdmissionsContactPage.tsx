import { useSearchParams } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CounsellingForm } from '@/components/forms/CounsellingForm';
import { useSiteData } from '@/context/SiteContext';

export function AdmissionsContactPage({ mode }: { mode: 'admissions' | 'contact' }) {
  const { data } = useSiteData();
  const [searchParams] = useSearchParams();
  const prefilledCourse = searchParams.get('course') || '';
  const settings = data?.settings;

  const isAdmissions = mode === 'admissions';
  const title = isAdmissions ? 'Admissions & Academic Counselling' : 'Contact VK IAS ACADEMY';
  const subtitle = isAdmissions
    ? 'Discuss your preparation goals, educational background and preferred cohort timing directly with our academic team.'
    : 'Reach out to our admissions and academic support desk for guidance on UPSC CSE and TNPSC programmes.';

  const hasContactDetails = Boolean(
    settings?.phone || settings?.email || settings?.address || settings?.officeHours
  );

  return (
    <MainLayout>
      <PageMeta
        title={`${title} | VK IAS ACADEMY`}
        description={subtitle}
        canonicalPath={isAdmissions ? '/admissions' : '/contact'}
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: title, path: isAdmissions ? '/admissions' : '/contact' },
        ]}
      />

      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12 lg:py-16">
        <div className="container-academy">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: title }]} />
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9D7938]">
              {isAdmissions ? 'ADMISSION ENQUIRY DESK' : 'GET IN TOUCH'}
            </span>
            <h1 className="section-heading text-[#0B1930]">{title}</h1>
            <p className="text-base text-[#475569] leading-relaxed">{subtitle}</p>
          </div>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-academy grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Process / Verified Academy Details */}
          <div className="lg:col-span-5 space-y-6">
            {isAdmissions && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#0B1930] text-white p-6 space-y-4">
                <h2 className="text-lg font-bold text-white">Three-Step Admission Flow</h2>
                <ol className="space-y-3 text-sm text-slate-300">
                  <li className="flex gap-3">
                    <span className="font-bold text-[#C6A15B]">01</span>
                    <span>Submit your academic background &amp; target exam via this form.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-[#C6A15B]">02</span>
                    <span>Receive your unique reference ID and schedule guidance review.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-[#C6A15B]">03</span>
                    <span>Select Classroom or Live Online cohort once official batch dates open.</span>
                  </li>
                </ol>
              </div>
            )}

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0B1930]">Academy Desk Information</h2>

              {hasContactDetails ? (
                <div className="space-y-3 text-sm text-[#334155]">
                  {settings?.address && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-4.5 w-4.5 text-[#9D7938] shrink-0 mt-0.5" />
                      <span>{settings.address}</span>
                    </div>
                  )}
                  {settings?.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="h-4.5 w-4.5 text-[#9D7938] shrink-0 mt-0.5" />
                      <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="font-medium hover:underline">
                        {settings.phone}
                      </a>
                    </div>
                  )}
                  {settings?.email && (
                    <div className="flex items-start gap-3">
                      <Mail className="h-4.5 w-4.5 text-[#9D7938] shrink-0 mt-0.5" />
                      <a href={`mailto:${settings.email}`} className="font-medium hover:underline">
                        {settings.email}
                      </a>
                    </div>
                  )}
                  {settings?.officeHours && (
                    <div className="flex items-start gap-3">
                      <Clock className="h-4.5 w-4.5 text-[#9D7938] shrink-0 mt-0.5" />
                      <span>{settings.officeHours}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-[#C6A15B]/45 bg-white p-4 text-xs leading-relaxed text-[#475569] space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-[#0B1930]">
                    <ShieldCheck className="h-4 w-4 text-[#9D7938]" />
                    <span>Official Contact Information Pending Publication</span>
                  </div>
                  <p>
                    Physical campus address, helpline numbers and office email will be published once
                    verified by academy administration. In the meantime, all counselling requests
                    submitted through the form on this page are stored securely with an immediate
                    tracking reference.
                  </p>
                </div>
              )}

              {settings?.mapEmbedUrl && (
                <div className="overflow-hidden rounded-xl border border-[#E2E8F0] pt-2">
                  <iframe
                    title="VK IAS ACADEMY Campus Location"
                    src={settings.mapEmbedUrl}
                    className="h-56 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Validated Counselling / Enquiry Form */}
          <div id="enquiry-form" className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#0B1930] mb-1">
              {isAdmissions ? 'Submit Admission & Counselling Request' : 'Send an Enquiry'}
            </h2>
            <p className="text-sm text-[#475569] mb-6">
              All fields marked with <span className="text-[#DC2626]">*</span> are validated server-side.
            </p>
            <CounsellingForm
              defaultCourse={prefilledCourse}
              sourcePage={isAdmissions ? '/admissions' : '/contact'}
            />
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
