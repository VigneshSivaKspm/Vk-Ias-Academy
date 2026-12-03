import { MessageCircle } from 'lucide-react';
import { useSiteData } from '@/context/SiteContext';

export function FloatingWhatsApp({ courseName }: { courseName?: string }) {
  const { data } = useSiteData();
  const rawNumber = data?.settings?.whatsappNumber;
  if (!rawNumber) return null;

  const digits = rawNumber.replace(/[^\d]/g, '');
  if (digits.length < 10) return null;

  const text = courseName
    ? `Hello, VK IAS ACADEMY. I am interested in your ${courseName} programme. Please share the course details, upcoming batch schedule and admission process.`
    : 'Hello, VK IAS ACADEMY. Please share your upcoming programme details and admission counselling schedule.';

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with VK IAS ACADEMY on WhatsApp"
      className="fixed bottom-20 lg:bottom-6 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#15803D] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#166534] transition-transform hover:scale-[1.03] no-print"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp Desk</span>
    </a>
  );
}
