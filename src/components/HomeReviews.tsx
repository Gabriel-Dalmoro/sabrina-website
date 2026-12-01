import Link from 'next/link';
import LayeredTitle from './LayeredTitle';
import ReviewDeck from './ReviewDeck';
import { getPublished } from '@/lib/avis';

/**
 * The homepage's glimpse of her reviews: a pile of notes that flip by on
 * their own. Shows the ten newest approved ones, and nothing at all until
 * there is at least one. Approving a review refreshes the homepage.
 */
export default async function HomeReviews() {
  const avis = (await getPublished()).slice(0, 10);
  if (avis.length === 0) return null;

  // Only what the card shows crosses to the browser — never emails or sources.
  const items = avis.map(({ id, name, role, text, rating }) => ({ id, name, role, text, rating }));

  return (
    <section data-cw="ink" className="relative overflow-hidden">
      <span aria-hidden="true" className="grain-layer" />
      <div className="relative z-10 mx-auto max-w-[100rem] px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="t-label" style={{ color: 'var(--quiet)' }}>
              Ce qu&apos;on en dit
            </p>
            <LayeredTitle
              lines={['Autour', 'de la table']}
              script="on se raconte"
              size="md"
              scriptX="30%"
              scriptScale={0.5}
              scriptAvailable="min(calc(100vw - 3rem), 22rem)"
              className="mt-4"
            />
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <Link href="/avis" className="btn border-lemon bg-lemon text-ink hover:border-paper hover:bg-paper">
                Tous les avis
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/avis#laisser-un-avis" className="t-label underline underline-offset-4">
                Laisser un avis
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <ReviewDeck items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}
