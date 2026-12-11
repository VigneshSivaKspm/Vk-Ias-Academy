import { useEffect, type RefObject } from 'react';

const TARGETS = 'section .grid > *, section .container-academy > *:not(.grid), article .grid > *';

/**
 * Fades blocks up as they scroll into view, on every page, without wrapping each one.
 * It only sets a data attribute (styled in index.css), which React re-renders leave alone,
 * and removes it once the animation ends so hover effects behave as before.
 */
export function useScrollReveal(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          observer.unobserve(el);
          // Items arriving together cascade one after another
          el.style.setProperty('--reveal-delay', `${Math.min(order++, 5) * 90}ms`);
          el.dataset.reveal = 'shown';
        }
      },
      { rootMargin: '0px 0px -6% 0px' }
    );

    const scan = () => {
      for (const el of root.querySelectorAll<HTMLElement>(TARGETS)) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (el.parentElement?.closest('[data-reveal]')) continue;
        // Anything already on screen stays put, so nothing blinks
        if (el.getBoundingClientRect().top < window.innerHeight) continue;
        el.dataset.reveal = 'pending';
        observer.observe(el);
      }
    };

    const onAnimationEnd = (event: AnimationEvent) => {
      if (event.animationName === 'reveal-up') {
        (event.target as HTMLElement).removeAttribute('data-reveal');
      }
    };

    scan();
    // Courses and articles render after their data loads
    const mutations = new MutationObserver(scan);
    mutations.observe(root, { childList: true, subtree: true });
    root.addEventListener('animationend', onAnimationEnd);

    return () => {
      observer.disconnect();
      mutations.disconnect();
      root.removeEventListener('animationend', onAnimationEnd);
      root.querySelectorAll('[data-reveal]').forEach((el) => el.removeAttribute('data-reveal'));
    };
  }, [rootRef]);
}
