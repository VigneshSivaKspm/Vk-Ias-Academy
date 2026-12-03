import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItem {
  id: string;
  title: string;
  subtitle?: string;
  body: React.ReactNode;
}

export function Accordion({
  items,
  allowMultiple = false,
}: {
  items: AccordionItem[];
  allowMultiple?: boolean;
}) {
  const [openIds, setOpenIds] = useState<string[]>(items[0] ? [items[0].id] : []);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (allowMultiple) {
        return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return isOpen ? [] : [id];
    });
  };

  return (
    <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `accordion-panel-${item.id}`;
        const btnId = `accordion-btn-${item.id}`;

        return (
          <div key={item.id}>
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                <div>
                  <span className="block text-[15.5px] font-semibold text-[#0B1930]">
                    {item.title}
                  </span>
                  {item.subtitle && (
                    <span className="mt-0.5 block text-xs font-medium text-[#64748B]">
                      {item.subtitle}
                    </span>
                  )}
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#9D7938] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              hidden={!isOpen}
              className="border-t border-[#E2E8F0]/70 bg-[#F8FAFC]/60 px-5 py-4 text-sm leading-relaxed text-[#334155]"
            >
              {item.body}
            </div>
          </div>
        );
      })}
    </div>
  );
}
