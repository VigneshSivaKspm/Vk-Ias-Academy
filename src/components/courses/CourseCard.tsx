import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Globe, Layers } from 'lucide-react';
import type { Batch, Course } from '@shared/types';
import { useLanguage } from '@/context/LanguageContext';

interface CourseCardProps {
  course: Course;
  nextBatch?: Batch;
}

export function CourseCard({ course, nextBatch }: CourseCardProps) {
  const { t, pick } = useLanguage();
  const detailPath = `/courses/${course.categorySlug}/${course.slug}`;

  return (
    <article className="card-editorial flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F5EF] border-b border-[#E2E8F0]">
        <img
          src={course.thumbnailUrl}
          alt={course.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-[#0B1930]/92 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white">
            {course.examTrack}
          </span>
          {course.status === 'preview' && (
            <span className="rounded-md bg-[#F7F5EF]/95 border border-[#C6A15B]/50 px-2.5 py-1 text-[11px] font-semibold text-[#0B1930]">
              {t.programmes.previewTag}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#9D7938]">
          {course.categoryName}
        </div>
        <h3 className="text-lg font-bold leading-snug text-[#0B1930]">
          <Link to={detailPath} className="hover:text-[#142C4C] hover:underline decoration-[#C6A15B] underline-offset-4">
            {pick(course.title, course.titleTa)}
          </Link>
        </h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#475569] line-clamp-3">
          {pick(course.shortDescription, course.shortDescriptionTa)}
        </p>

        <dl className="mt-5 grid grid-cols-2 gap-y-2.5 gap-x-3 border-t border-[#E2E8F0] pt-4 text-xs text-[#334155]">
          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-[#9D7938] shrink-0" aria-hidden="true" />
            <span className="truncate">{course.learningModes.join(' / ')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 text-[#9D7938] shrink-0" aria-hidden="true" />
            <span className="truncate">{course.languages.join(', ')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#9D7938] shrink-0" aria-hidden="true" />
            <span className="truncate">{course.duration}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#9D7938] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {nextBatch ? `From ${nextBatch.commencementDate}` : 'Batch dates TBC'}
            </span>
          </div>
        </dl>

        <div className="mt-4 rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#475569] border border-[#E2E8F0]">
          {course.feeConfirmed && course.feeDisplay ? (
            <span className="text-[#0B1930] font-semibold">Fee: {course.feeDisplay}</span>
          ) : (
            <span>{t.programmes.feePendingLabel}</span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 pt-1">
          <Link
            to={detailPath}
            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#0B1930] hover:border-[#0B1930] hover:bg-[#F8FAFC] transition-colors"
          >
            <span>{t.programmes.viewCourse}</span>
          </Link>
          <Link
            to={`/admissions?course=${encodeURIComponent(course.title)}`}
            className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg bg-[#0B1930] px-3 py-2 text-xs font-semibold text-white hover:bg-[#142C4C] transition-colors"
          >
            <span>{t.programmes.enquireNow}</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#C6A15B]" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
