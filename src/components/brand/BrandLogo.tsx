import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function BrandLogo({ variant = 'dark', className = '' }: BrandLogoProps) {
  const textPrimary = variant === 'light' ? 'text-white' : 'text-[#0B1930]';
  const textSecondary = variant === 'light' ? 'text-[#C6A15B]' : 'text-[#9D7938]';
  const badgeStyle =
    variant === 'light'
      ? 'bg-white border-[#C6A15B]/55 p-1 shadow-sm'
      : 'bg-white border-[#E2E8F0] p-0.5 shadow-2xs';

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] rounded-md ${className}`}
      aria-label="VK IAS ACADEMY — Home"
    >
      <span
        className={`flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border transition-transform duration-200 group-hover:scale-[1.03] ${badgeStyle}`}
      >
        <img
          src="/logo/android-chrome-192x192.png"
          alt="VK IAS ACADEMY emblem"
          width={48}
          height={48}
          className="h-full w-full object-contain"
        />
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
