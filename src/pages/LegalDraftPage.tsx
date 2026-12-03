import { ShieldAlert } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageMeta } from '@/components/seo/PageMeta';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';

type LegalKind = 'privacy' | 'terms' | 'refund';

export function LegalDraftPage({ kind }: { kind: LegalKind }) {
  const content: Record<
    LegalKind,
    { title: string; path: string; sections: Array<{ heading: string; text: string }> }
  > = {
    privacy: {
      title: 'Privacy Policy (Draft Pending Legal Review)',
      path: '/privacy-policy',
      sections: [
        {
          heading: '1. Data Collection Scope',
          text: 'VK IAS ACADEMY collects only information voluntarily submitted via our Admission Counselling and Enquiry forms (name, mobile number, email address, district, and academic programme preferences).',
        },
        {
          heading: '2. Purpose & Consent',
          text: 'Submitted contact details are used strictly to schedule academic counselling, share requested course schedules, and record follow-up preferences with explicit applicant consent.',
        },
        {
          heading: '3. Data Protection & Retention',
          text: 'Enquiry records are stored securely inside restricted administrative systems and are never sold or shared publicly. Applicants may request correction or deletion once official academy contact channels are activated.',
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions (Draft Pending Legal Review)',
      path: '/terms-and-conditions',
      sections: [
        {
          heading: '1. Informational Scope',
          text: 'Course structures, schedules and academic resources marked as Preview Blueprints reflect proposed curriculum planning and remain subject to formal confirmation prior to batch commencement.',
        },
        {
          heading: '2. Independent Institution Notice',
          text: 'VK IAS ACADEMY is a private educational institution with no official affiliation with UPSC, TNPSC, or any government commission.',
        },
        {
          heading: '3. Acceptable Use',
          text: 'Academic study notes and test materials provided through the platform are intended exclusively for personal examination preparation.',
        },
      ],
    },
    refund: {
      title: 'Refund & Cancellation Policy (Draft Pending Legal Review)',
      path: '/refund-policy',
      sections: [
        {
          heading: '1. Fee Finalization Prerequisite',
          text: 'No online fee collection is processed through this preview platform. Formal tuition terms and batch-specific cancellation windows will be published by academy management prior to enabling admissions payments.',
        },
        {
          heading: '2. Formal Governance Approval',
          text: 'Exact refund timelines, administrative deductions (if any), and batch-transfer terms require formal legal and management sign-off before publication.',
        },
      ],
    },
  };

  const doc = content[kind];

  return (
    <MainLayout>
      <PageMeta
        title={`${doc.title} | VK IAS ACADEMY`}
        description="Draft institutional policy template prepared for legal and management approval."
        canonicalPath={doc.path}
      />

      <section className="bg-[#F7F5EF] border-b border-[#E2E8F0] py-12">
        <div className="container-academy">
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: doc.title }]} />
          <h1 className="section-heading text-[#0B1930]">{doc.title}</h1>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-academy max-w-3xl space-y-6">
          <div className="rounded-xl border border-[#C6A15B]/50 bg-[#F7F5EF] p-5 flex items-start gap-3 text-xs leading-relaxed text-[#142C4C]">
            <ShieldAlert className="h-5 w-5 text-[#9D7938] shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[#0B1930]">
                Configurable Institutional Draft
              </strong>
              This policy document is prepared as a structured baseline draft and requires review and
              approval by VK IAS ACADEMY management and legal counsel prior to production launch.
            </div>
          </div>

          <div className="space-y-6">
            {doc.sections.map((s) => (
              <section key={s.heading} className="space-y-2">
                <h2 className="text-lg font-bold text-[#0B1930]">{s.heading}</h2>
                <p className="text-sm leading-relaxed text-[#475569]">{s.text}</p>
              </section>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
