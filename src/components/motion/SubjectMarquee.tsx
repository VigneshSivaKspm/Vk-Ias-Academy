const SUBJECTS = [
  'Indian Polity',
  'Economy',
  'Modern History',
  'Geography',
  'Environment & Ecology',
  'Science & Technology',
  'Ethics',
  'CSAT',
  'Tamil Nadu Administration',
  'Current Affairs',
];

/** Endless ticker of syllabus areas. Pauses on hover. */
export function SubjectMarquee() {
  return (
    <div aria-hidden="true" className="marquee overflow-hidden border-b border-[#C6A15B]/30 bg-[#0B1930] py-3.5 no-print">
      <div className="marquee-track flex w-max">
        {/* Two identical halves make the loop seamless */}
        {[0, 1].map((half) => (
          <ul key={half} className="flex shrink-0">
            {[...SUBJECTS, ...SUBJECTS].map((subject, i) => (
              <li
                key={`${subject}-${i}`}
                className="flex items-center gap-8 pr-8 text-xs font-bold uppercase tracking-[0.18em] whitespace-nowrap text-slate-200"
              >
                {subject}
                <span className="h-1.5 w-1.5 rotate-45 bg-[#C6A15B]" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
