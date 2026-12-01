import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import AvisCard from '@/components/AvisCard';
import AvisForm from '@/components/AvisForm';
import { getPublished } from '@/lib/avis';
import { pageMetadata } from '@/lib/seo';

/*
 * Rendered per request: approving a review in /admin/avis also revalidates
 * this path, but reading live keeps a just-approved review from ever looking
 * missing to Sabrina when she checks.
 */
export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  title: 'Avis',
  description:
    "Les mots laissés par celles et ceux qui ont partagé une table, un atelier, un cours ou une conférence avec Sabrina Carlier. Et un formulaire pour laisser le vôtre.",
  path: '/avis',
});

export default async function AvisPage() {
  const avis = await getPublished();

  return (
    <>
      <PageHero
        colorway="mint"
        kicker="Avis & témoignages"
        lines={["Ce qu'on", 'en dit']}
        // Mint carries display type only — no script on this colourway.
        lead="Des mots laissés après un dîner, un atelier, un cours ou une conférence. Vous avez partagé une table avec moi ? Racontez-moi."
        photo={{
          src: '/photos/sabrina_photo_48.jpg',
          alt: 'Des convives font des cœurs avec leurs mains lors d’une soirée',
        }}
      >
        <a href="#laisser-un-avis" className="btn btn--solid">
          Laisser un avis
          <span aria-hidden="true">↓</span>
        </a>
      </PageHero>

      {avis.length > 0 ? (
        <section data-cw="paper" className="relative">
          <div className="mx-auto max-w-[100rem] px-5 py-20 sm:px-8 sm:py-28">
            {/* Columns rather than a grid: reviews vary from one line to
                several paragraphs, and columns let them stack without gaps. */}
            <div className="gap-14 sm:columns-2 lg:columns-3 [&>*]:mb-14 [&>*]:break-inside-avoid">
              {avis.map((a) => (
                <Reveal key={a.id}>
                  <AvisCard avis={a} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="laisser-un-avis" data-cw="lemon" className="relative scroll-mt-20">
        <span aria-hidden="true" className="grain-layer" />
        <div className="relative z-10 mx-auto max-w-[100rem] px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2
                className="t-display text-[length:var(--text-display-md)] !leading-none"
                style={{ color: 'var(--display)' }}
              >
                Laisser un avis
              </h2>
              <p className="t-lead measure mt-8">
                Quelques mots suffisent. Ils seront publiés ici après relecture.
              </p>
            </div>
            <div className="lg:col-span-7">
              <AvisForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
