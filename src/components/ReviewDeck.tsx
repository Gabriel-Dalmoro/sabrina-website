'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

export interface DeckItem {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number | null;
}

/** Each card a different note from the charte, each tilted its own way. */
const PAPERS = ['var(--color-lemon)', 'var(--color-paper)', 'var(--color-lilac)', 'var(--color-mint)'];
const TILT = [-2.6, 1.9, -1.3, 2.4];
const FLIP_EVERY = 6500;
const TOSS_MS = 480;
/** Cards drawn under the top one, to read as a pile. */
const DEPTH = 3;

const MOTION = '(prefers-reduced-motion: reduce)';
function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(MOTION);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}
/** Live reduced-motion preference; false on the server (no autoplay runs there anyway). */
function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION).matches, () => false);
}

/**
 * Approved reviews as a pile of tasting notes. Every few seconds the top
 * note is tossed off to the right and slides back under the pile.
 *
 * Pauses on hover and keyboard focus. With reduced motion there is no
 * autoplay and no toss — the arrows just swap the card.
 */
export default function ReviewDeck({ items }: { items: DeckItem[] }) {
  const n = items.length;
  const [top, setTop] = useState(0);
  const [tossing, setTossing] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const timer = useRef<number | null>(null);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (n < 2 || tossing) return;
      if (reduced) {
        setTop((i) => (i + dir + n) % n);
        return;
      }
      setTossing(true);
      timer.current = window.setTimeout(() => {
        setTop((i) => (i + dir + n) % n);
        setTossing(false);
      }, TOSS_MS);
    },
    [n, tossing, reduced],
  );

  useEffect(() => {
    if (paused || reduced || n < 2) return;
    const id = window.setInterval(() => go(1), FLIP_EVERY);
    return () => window.clearInterval(id);
  }, [paused, reduced, n, go]);

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  if (n === 0) return null;

  // Drawn back to front so the top card paints last.
  const pile = Array.from({ length: Math.min(DEPTH, n) }, (_, d) => ({ d, i: (top + d) % n })).reverse();

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carrousel"
      aria-label="Avis"
    >
      <div className="relative mx-auto h-[21rem] w-full max-w-[30rem] sm:h-[19rem]">
        {pile.map(({ d, i }) => {
          const item = items[i];
          const isTop = d === 0;
          const toss = isTop && tossing;
          return (
            <figure
              key={item.id}
              aria-hidden={!isTop}
              className="absolute inset-0 flex flex-col p-7 text-ink sm:p-8"
              style={{
                backgroundColor: PAPERS[i % PAPERS.length],
                zIndex: 10 - d,
                transform: toss
                  ? 'translate(115%, -6%) rotate(16deg)'
                  : `translate(${d * 9}px, ${d * 9}px) rotate(${TILT[i % TILT.length]}deg)`,
                opacity: toss ? 0 : 1,
                transition: reduced
                  ? 'none'
                  : `transform ${TOSS_MS}ms cubic-bezier(0.5, 0, 0.3, 1), opacity ${TOSS_MS}ms ease`,
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <span aria-hidden="true" className="t-display text-[3.25rem] leading-[0.6] text-flame-deep">
                  “
                </span>
                {item.rating ? (
                  <span className="t-label tracking-[0.2em] text-flame-deep" aria-label={`${item.rating} sur 5`}>
                    {'★'.repeat(item.rating)}
                  </span>
                ) : null}
              </div>
              <blockquote className="mt-3 line-clamp-6 whitespace-pre-line">{item.text}</blockquote>
              <figcaption className="mt-auto pt-4">
                <span className="t-label block">{item.name}</span>
                {item.role ? <span className="t-small mt-1 block text-ink/70">{item.role}</span> : null}
              </figcaption>
            </figure>
          );
        })}
      </div>

      {n > 1 ? (
        <div className="mx-auto mt-10 flex max-w-[30rem] items-center justify-between">
          <button
            type="button"
            onClick={() => go(-1)}
            className="t-label px-2 py-2 hover:text-lemon"
            aria-label="Avis précédent"
          >
            ←
          </button>
          <span className="t-label tabular-nums" style={{ color: 'var(--quiet)' }} aria-live={paused || reduced ? 'polite' : 'off'}>
            {top + 1} / {n}
          </span>
          <button
            type="button"
            onClick={() => go(1)}
            className="t-label px-2 py-2 hover:text-lemon"
            aria-label="Avis suivant"
          >
            →
          </button>
        </div>
      ) : null}
    </div>
  );
}
