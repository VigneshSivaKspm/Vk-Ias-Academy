const PARTICLES = [
  { left: '6%', top: '18%', size: 7, delay: '0s' },
  { left: '17%', top: '82%', size: 5, delay: '-2s' },
  { left: '38%', top: '9%', size: 6, delay: '-4s' },
  { left: '47%', top: '72%', size: 9, delay: '-1s' },
  { left: '63%', top: '12%', size: 5, delay: '-5s' },
  { left: '81%', top: '86%', size: 7, delay: '-3s' },
  { left: '93%', top: '34%', size: 6, delay: '-6s' },
];

const ORBITS = [
  { r: 170, dash: '4 10', duration: '38s', reverse: false },
  { r: 250, dash: '1 12', duration: '55s', reverse: true },
  { r: 330, dash: '90 24', duration: '80s', reverse: false },
];

/** Decorative moving background for the home hero: soft glows, orbit rings and particles. */
export function HeroGraphics() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="hero-glow -left-32 -top-24 h-96 w-96 bg-[#C6A15B]/30" />
      <div
        className="hero-glow -bottom-40 right-1/4 h-[28rem] w-[28rem] bg-[#142C4C]/15"
        style={{ animationDelay: '-7s' }}
      />

      <svg
        viewBox="-360 -360 720 720"
        className="absolute -right-44 top-1/2 h-[720px] w-[720px] -translate-y-1/2 lg:-right-24"
        fill="none"
      >
        {ORBITS.map((o) => (
          <g
            key={o.r}
            className="hero-orbit"
            style={{ animationDuration: o.duration, animationDirection: o.reverse ? 'reverse' : 'normal' }}
          >
            <circle r={o.r} stroke="#C6A15B" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray={o.dash} />
            <circle cx={o.r} r="7" fill="#C6A15B" />
            <circle cx={-o.r * 0.5} cy={o.r * 0.866} r="4" fill="#0B1930" fillOpacity="0.6" />
          </g>
        ))}
      </svg>

      {PARTICLES.map((p) => (
        <span
          key={p.left}
          className="hero-particle"
          style={{ left: p.left, top: p.top, width: p.size, height: p.size, animationDelay: p.delay }}
        />
      ))}
    </div>
  );
}
