import PageHero from '@/components/PageHero';
import PhotoPlate from '@/components/PhotoPlate';
import Reveal from '@/components/Reveal';
import ContactForm from '@/components/ContactForm';
import { pageMetadata } from '@/lib/seo';
import {
  LEAD,
  INTRO,
  LOVE_LANGUAGE,
  START_AGAIN,
  TWELVE,
  WINE,
  EDITIONS,
  COME,
} from '@/content/ma-table';

export const metadata = pageMetadata({
  title: 'Bienvenue à ma table',
  description:
    "Douze couverts. Douze histoires. Une seule table. Des dîners de Sabrina Carlier où le vin sert de fil conducteur et l'émotion de destination.",
  path: '/ateliers-degustation',
});

/** A section heading in display type, sized for her full-sentence titles. */
function Heading({ children }: { children: string }) {
  return (
    <h2
      className="t-display text-[length:var(--text-display-md)] !leading-none"
      style={{ color: 'var(--display)' }}
    >
      {children}
    </h2>
  );
}

/*
 * Sabrina's text, verbatim, from src/content/ma-table.ts. The layout follows
 * her own structure: an opening, then her four headed parts, each on its own
 * colour block, ending on her signature.
 */
export default function MaTablePage() {
  return (
    <>
      <PageHero
        colorway="lemon"
        kicker="Douze couverts · Douze histoires"
        lines={['Bienvenue', 'à ma table']}
        script="une seule table"
        scriptX="10%"
        scriptScale={0.38}
        scriptAvailable="min(calc(100vw - 3rem), 34rem)"
        lead={LEAD}
        photo={{
          src: '/photos/sabrina_photo_54.jpg',
          alt: 'Longue tablée de convives lors d’un dîner dans une cave voûtée',
        }}
      />

      {/* ── OPENING ──────────────────────────────────────────────────────── */}
      <section data-cw="paper" className="relative">
        <div className="mx-auto max-w-[100rem] px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Reveal className="prose-editorial measure">
                {INTRO.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Reveal>

              <Reveal>
                <blockquote className="my-12 border-l-4 border-flame pl-6 sm:pl-8">
                  <p className="t-script t-script-md text-flame">{LOVE_LANGUAGE}</p>
                </blockquote>
              </Reveal>

              <Reveal>
                <p className="t-lead measure">{START_AGAIN}</p>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal className="lg:sticky lg:top-28">
                <PhotoPlate
                  src="/photos/sabrina_photo_42.jpg"
                  alt="Table dressée de fromages, pain et bouteilles ouvertes dans une cave"
                  offset="var(--color-mint)"
                  ratio="aspect-[3/4]"
                  sizes="(max-width: 1024px) 100vw, 38vw"
                />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── TWELVE ───────────────────────────────────────────────────────── */}
      <section data-cw="ink" className="relative">
        <span aria-hidden="true" className="grain-layer" />

        <div className="relative z-10 mx-auto max-w-[100rem] px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <Heading>{TWELVE.heading}</Heading>
            </Reveal>

            <div className="lg:col-span-7">
              <Reveal className="prose-editorial measure">
                {TWELVE.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Reveal>
              <Reveal>
                <p className="t-script t-script-md mt-10" style={{ color: 'var(--script)' }}>
                  {TWELVE.closing}
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── WINE ─────────────────────────────────────────────────────────── */}
      <section data-cw="paper" className="relative">
        <div className="mx-auto max-w-[100rem] px-5 py-20 sm:px-8 sm:py-28">
          <Reveal className="max-w-[56rem]">
            <Heading>{WINE.heading}</Heading>
          </Reveal>

          <div className="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Reveal className="prose-editorial measure">
                {WINE.intro.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Reveal>

              {/* Her four "Celle d'…" stories, set as the list they are. */}
              <Reveal>
                <ul className="measure mt-10">
                  {WINE.stories.map((story) => (
                    <li
                      key={story}
                      className="flex items-baseline gap-3 border-t py-4"
                      style={{ borderColor: 'var(--rule)' }}
                    >
                      <span aria-hidden="true" className="shrink-0" style={{ color: 'var(--accent)' }}>
                        —
                      </span>
                      {story}
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal className="prose-editorial measure mt-10">
                {WINE.after.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Reveal>

              <Reveal>
                <p className="t-script t-script-md mt-10 text-electric">{WINE.closing}</p>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal className="lg:sticky lg:top-28">
                <PhotoPlate
                  src="/photos/sabrina_photo_16.jpg"
                  alt="Terrasse enneigée en altitude à Val d’Isère"
                  offset="var(--color-lemon)"
                  ratio="aspect-[4/5]"
                  sizes="(max-width: 1024px) 100vw, 38vw"
                />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── EDITIONS ─────────────────────────────────────────────────────── */}
      <section data-cw="lilac" className="relative">
        <span aria-hidden="true" className="grain-layer" />

        <div className="relative z-10 mx-auto max-w-[100rem] px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <Heading>{EDITIONS.heading}</Heading>
            </Reveal>

            <div className="lg:col-span-7">
              <Reveal className="prose-editorial measure">
                {EDITIONS.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Reveal>
              <Reveal>
                <p className="t-script t-script-md mt-10" style={{ color: 'var(--script)' }}>
                  {EDITIONS.closing}
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── COME AS YOU ARE ──────────────────────────────────────────────── */}
      <section data-cw="ink" className="relative">
        <span aria-hidden="true" className="grain-layer" />

        <div className="relative z-10 mx-auto max-w-[100rem] px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-5">
              <Heading>{COME.heading}</Heading>
            </Reveal>

            <div className="lg:col-span-7">
              <Reveal className="prose-editorial measure">
                {COME.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Reveal>

              <Reveal>
                <p className="t-script t-script-lg mt-12" style={{ color: 'var(--script)' }}>
                  {COME.closing}
                </p>
                <p className="t-label mt-8" style={{ color: 'var(--display)' }}>
                  {COME.signature[0]}
                </p>
                <p className="t-label mt-2" style={{ color: 'var(--quiet)' }}>
                  {COME.signature[1]}
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <ContactForm defaultSubject="Bienvenue à ma table" />
    </>
  );
}
