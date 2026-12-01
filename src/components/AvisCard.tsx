import type { Avis } from '@/lib/avis';

const DATE_FR = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });

export function Stars({ rating }: { rating: number | null }) {
  if (!rating) return null;
  return (
    <span className="t-label tracking-[0.2em]" style={{ color: 'var(--accent)' }} aria-label={`${rating} sur 5`}>
      {'★'.repeat(rating)}
      <span style={{ opacity: 0.25 }}>{'★'.repeat(5 - rating)}</span>
    </span>
  );
}

/**
 * One review, set like a pull quote: a big Anton quotation mark, her
 * client's words in the reading face, the name as a label. No card, no
 * shadow — a rule above it, like everything else on the site.
 */
export default function AvisCard({ avis }: { avis: Avis }) {
  return (
    <figure className="border-t-2 pt-6" style={{ borderColor: 'var(--display)' }}>
      <div className="flex items-start justify-between gap-4">
        <span aria-hidden="true" className="t-display text-[3.5rem] leading-[0.6]" style={{ color: 'var(--accent)' }}>
          “
        </span>
        <Stars rating={avis.rating} />
      </div>
      <blockquote className="mt-3 whitespace-pre-line">{avis.text}</blockquote>
      <figcaption className="mt-5">
        <span className="t-label block" style={{ color: 'var(--display)' }}>
          {avis.name}
        </span>
        <span className="t-small mt-1 block" style={{ color: 'var(--quiet)' }}>
          {[avis.role, DATE_FR.format(new Date(avis.createdAt))].filter(Boolean).join(' · ')}
        </span>
      </figcaption>
    </figure>
  );
}
