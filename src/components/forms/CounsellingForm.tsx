import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { enquirySubmissionSchema, type EnquirySubmissionInput } from '@shared/validation';
import { useSiteData } from '@/context/SiteContext';
import { useLanguage } from '@/context/LanguageContext';
import { apiUrl, isLiveApiAvailable } from '@/lib/apiClient';

const TAMIL_NADU_DISTRICTS = [
  'Chennai',
  'Coimbatore',
  'Madurai',
  'Tiruchirappalli',
  'Salem',
  'Tirunelveli',
  'Erode',
  'Vellore',
  'Thoothukudi',
  'Thanjavur',
  'Dindigul',
  'Kanchipuram',
  'Chengalpattu',
  'Tiruppur',
  'Nagercoil (Kanyakumari)',
  'Villupuram',
  'Cuddalore',
  'Karur',
  'Namakkal',
  'Bengaluru',
  'Delhi NCR',
];

interface CounsellingFormProps {
  defaultCourse?: string;
  sourcePage?: string;
  compact?: boolean;
}

export function CounsellingForm({
  defaultCourse = '',
  sourcePage = '/',
  compact = false,
}: CounsellingFormProps) {
  const { data } = useSiteData();
  const { t } = useLanguage();
  const courses = data?.courses ?? [];

  const [submitResult, setSubmitResult] = useState<{
    referenceCode: string;
    duplicate: boolean;
    message: string;
  } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquirySubmissionInput>({
    resolver: zodResolver(enquirySubmissionSchema) as never,
    defaultValues: {
      fullName: '',
      mobile: '',
      email: '',
      district: '',
      preferredExam: 'UPSC CSE',
      interestedCourse: defaultCourse || 'UPSC GS Foundation Programme (Prelims cum Mains)',
      learningMode: 'Undecided',
      preferredLanguage: 'English',
      message: '',
      consentGiven: false,
      sourcePage,
      websiteTrap: '',
    },
  });

  useEffect(() => {
    if (defaultCourse) {
      setValue('interestedCourse', defaultCourse);
    }
  }, [defaultCourse, setValue]);

  const onSubmit = async (values: EnquirySubmissionInput) => {
    setServerError(null);
    if (!isLiveApiAvailable()) {
      setServerError(
        'Enquiry persistence requires the backend API server (run via npm run dev, npm run start, or configure VITE_API_BASE_URL). Static preview mode cannot record enquiries.'
      );
      return;
    }
    try {
      const res = await fetch(apiUrl('/api/public/enquiries'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, sourcePage }),
      });

      const body = (await res.json()) as {
        referenceCode?: string;
        duplicate?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setServerError(body.error || 'Unable to submit your request. Please check your details.');
        return;
      }

      if (!body.referenceCode) {
        setServerError('The server did not confirm an enquiry reference number.');
        return;
      }

      setSubmitResult({
        referenceCode: body.referenceCode,
        duplicate: Boolean(body.duplicate),
        message: body.message || t.counselling.successMessage,
      });
    } catch {
      setServerError(
        'Network error: unable to reach the admissions server. Please check your connection and retry.'
      );
    }
  };

  if (submitResult) {
    return (
      <div
        role="status"
        className="rounded-xl border border-[#15803D]/30 bg-[#F0FDF4] p-6 sm:p-8 text-[#0F172A]"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-[#0B1930]">{t.counselling.successTitle}</h3>
            <p className="text-sm text-[#334155] leading-relaxed">{submitResult.message}</p>
            <div className="inline-flex flex-col rounded-lg border border-[#15803D]/25 bg-white px-4 py-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Enquiry Reference Code
              </span>
              <span className="mt-0.5 font-mono text-base font-bold text-[#0B1930]">
                {submitResult.referenceCode}
              </span>
            </div>
            <div>
              <button
                type="button"
                onClick={() => {
                  setSubmitResult(null);
                  reset();
                }}
                className="text-xs font-semibold text-[#0B1930] underline underline-offset-4 hover:text-[#142C4C] cursor-pointer"
              >
                Submit another enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const inputBase =
    'mt-1.5 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-colors focus:border-[#0B1930] focus:outline-none focus:ring-2 focus:ring-[#0B1930]/15';

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4"
      aria-label="Academic counselling and admission enquiry form"
    >
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] p-3.5 text-sm text-[#991B1B]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#DC2626]" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Honeypot anti-spam trap */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="websiteTrap">Leave this field empty</label>
        <input id="websiteTrap" type="text" tabIndex={-1} autoComplete="off" {...register('websiteTrap')} />
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label htmlFor="enq-fullName" className="block text-xs font-semibold text-[#0B1930]">
            Full Name <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="enq-fullName"
            type="text"
            placeholder="e.g., Karthikeyan R."
            aria-invalid={Boolean(errors.fullName)}
            className={inputBase}
            {...register('fullName')}
          />
          {errors.fullName && (
            <p role="alert" className="mt-1 text-xs text-[#DC2626]">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-mobile" className="block text-xs font-semibold text-[#0B1930]">
            Mobile Number <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="enq-mobile"
            type="tel"
            inputMode="tel"
            placeholder="10-digit Indian mobile number"
            aria-invalid={Boolean(errors.mobile)}
            className={inputBase}
            {...register('mobile')}
          />
          {errors.mobile && (
            <p role="alert" className="mt-1 text-xs text-[#DC2626]">
              {errors.mobile.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-email" className="block text-xs font-semibold text-[#0B1930]">
            Email Address <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="enq-email"
            type="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            className={inputBase}
            {...register('email')}
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-xs text-[#DC2626]">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-district" className="block text-xs font-semibold text-[#0B1930]">
            District / City <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="enq-district"
            type="text"
            list="tn-district-suggestions"
            placeholder="e.g., Chennai, Madurai, Coimbatore"
            aria-invalid={Boolean(errors.district)}
            className={inputBase}
            {...register('district')}
          />
          <datalist id="tn-district-suggestions">
            {TAMIL_NADU_DISTRICTS.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
          {errors.district && (
            <p role="alert" className="mt-1 text-xs text-[#DC2626]">
              {errors.district.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enq-exam" className="block text-xs font-semibold text-[#0B1930]">
            Preferred Examination <span className="text-[#DC2626]">*</span>
          </label>
          <select id="enq-exam" className={inputBase} {...register('preferredExam')}>
            <option value="UPSC CSE">UPSC Civil Services (CSE)</option>
            <option value="TNPSC Group I">TNPSC Group I</option>
            <option value="TNPSC Group II / IIA">TNPSC Group II &amp; IIA</option>
            <option value="TNPSC Group IV / VAO">TNPSC Group IV &amp; VAO</option>
            <option value="Integrated UPSC + TNPSC">Integrated UPSC + TNPSC</option>
            <option value="Test Series / Mentorship">Test Series / Answer Writing</option>
          </select>
        </div>

        <div>
          <label htmlFor="enq-course" className="block text-xs font-semibold text-[#0B1930]">
            Interested Programme <span className="text-[#DC2626]">*</span>
          </label>
          <select id="enq-course" className={inputBase} {...register('interestedCourse')}>
            {courses.map((c) => (
              <option key={c.slug} value={c.title}>
                {c.title}
              </option>
            ))}
            {courses.length === 0 && (
              <option value="UPSC GS Foundation Programme (Prelims cum Mains)">
                General Civil Services Academic Counselling
              </option>
            )}
            <option value="General Academic Counselling">
              Undecided — Help me choose a programme
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="enq-mode" className="block text-xs font-semibold text-[#0B1930]">
            Preferred Learning Mode <span className="text-[#DC2626]">*</span>
          </label>
          <select id="enq-mode" className={inputBase} {...register('learningMode')}>
            <option value="Undecided">Undecided — Recommend Mode</option>
            <option value="Classroom">Classroom</option>
            <option value="Live Online">Live Online</option>
            <option value="Evening">Evening (Working Professionals)</option>
            <option value="Weekend">Weekend (Saturday &amp; Sunday)</option>
            <option value="Recorded">Recorded Self-Paced</option>
          </select>
        </div>

        <div>
          <label htmlFor="enq-language" className="block text-xs font-semibold text-[#0B1930]">
            Instruction Medium <span className="text-[#DC2626]">*</span>
          </label>
          <select id="enq-language" className={inputBase} {...register('preferredLanguage')}>
            <option value="English">English</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className="block text-xs font-semibold text-[#0B1930]">
          Preparation Background or Questions (Optional)
        </label>
        <textarea
          id="enq-message"
          rows={compact ? 2 : 3}
          placeholder="Share your graduation background, target attempt year, or schedule questions..."
          className={inputBase}
          {...register('message')}
        />
        {errors.message && (
          <p role="alert" className="mt-1 text-xs text-[#DC2626]">
            {errors.message.message}
          </p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#475569] cursor-pointer">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#0B1930] focus:ring-[#0B1930]"
            {...register('consentGiven')}
          />
          <span>
            I consent to VK IAS ACADEMY storing my contact preferences solely to respond to this
            admission enquiry in accordance with our{' '}
            <a
              href="/privacy-policy"
              className="font-semibold text-[#0B1930] underline underline-offset-2"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>
        {errors.consentGiven && (
          <p role="alert" className="mt-1 text-xs text-[#DC2626]">
            {errors.consentGiven.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full min-h-12 items-center justify-center gap-2 rounded-lg bg-[#0B1930] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#142C4C] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{t.counselling.submittingLabel}</span>
          </>
        ) : (
          <>
            <span>
              {data?.settings?.counsellingIsFree
                ? t.nav.bookFreeCounselling
                : t.counselling.submitLabel}
            </span>
            <ArrowRight className="h-4 w-4 text-[#C6A15B]" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
