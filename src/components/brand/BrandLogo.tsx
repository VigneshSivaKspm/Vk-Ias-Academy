import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function BrandLogo({ variant = 'dark', className = '' }: BrandLogoProps) {
  const textPrimary = variant === 'light' ? 'text-white' : 'text-[#0B1930]';
  const textSecondary = variant === 'light' ? 'text-[#C6A15B]' : 'text-[#9D7938]';
  const borderCol = variant === 'light' ? 'border-[#C6A15B]/50' : 'border-[#0B1930]/15';

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] rounded-md ${className}`}
      aria-label="VK IAS ACADEMY — Home"
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0B1930] border ${borderCol} shadow-xs transition-transform duration-200 group-hover:scale-[1.03]`}
      >
        <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" aria-hidden="true">
          <path
            d="M7 9.5L13.2 26.5L17.8 14.5"
            stroke="#FFFFFF"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 9.5V26.5M29 9.5L21.5 18L29 26.5"
            stroke="#C6A15B"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-[var(--font-heading)] text-[17px] sm:text-[18px] font-bold tracking-[0.06em] ${textPrimary}`}
        >
          VK IAS ACADEMY
        </span>
        <span
          className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${textSecondary}`}
        >
          Civil Services Preparation
        </span>
      </span>
    </Link>
  );
}
