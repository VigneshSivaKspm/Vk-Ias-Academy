import { motion } from 'motion/react';

// Set in .env. The fallbacks keep the buttons working where .env is not uploaded (e.g. Vercel).
const FACEBOOK_URL =
  (import.meta.env.VITE_FACEBOOK_URL as string | undefined) ||
  'https://www.facebook.com/profile.php?id=61597391903424';
const INSTAGRAM_URL =
  (import.meta.env.VITE_INSTAGRAM_URL as string | undefined) ||
  'https://www.instagram.com/vkiasacademyofficial/?hl=en';

const SOCIALS = [
  {
    name: 'Facebook',
    href: FACEBOOK_URL,
    background: 'bg-[#1877F2]',
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
        <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.300-.1-2.5-.1-2.500 0-4.100 1.500-4.100 4.200v2.400H7.400v3.200h2.800V22h3.300z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: INSTAGRAM_URL,
    background: 'bg-[linear-gradient(45deg,#F58529,#DD2A7B_50%,#8134AF_75%,#515BD4)]',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

/** Bottom-left, clear of the WhatsApp and chat buttons on the right. */
export function FloatingSocial() {
  return (
    <div className="fixed left-5 bottom-20 lg:bottom-6 z-30 flex flex-col gap-3 no-print">
      {SOCIALS.map((social, i) => (
        <motion.a
          key={social.name}
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`VK IAS ACADEMY on ${social.name}`}
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20, delay: i * 0.08 }}
          className={`group relative flex h-11 w-11 items-center justify-center rounded-full text-white shadow-lg ${social.background}`}
        >
          {social.icon}
          <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-md bg-[#0B1930] px-2.5 py-1 text-xs font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            {social.name}
          </span>
        </motion.a>
      ))}
    </div>
  );
}
