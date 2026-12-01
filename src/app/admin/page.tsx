import type { Metadata } from 'next';
import Link from 'next/link';
import AdminShell from './AdminShell';
import { LoginForm } from './avis/forms';
import { ADMIN_READY, isAdmin } from '@/lib/admin-auth';
import { getAll, STORAGE_READY } from '@/lib/avis';
import { SUBSTACK_URL } from '@/lib/nav';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Administration',
  robots: { index: false, follow: false },
};

/**
 * Sabrina's way in: one address to remember, one login, then a big button
 * per tool. Each tool card says at a glance whether something needs her.
 */
/**
 * A line to start her session with. The guillemets are set in Bodoni: Hey
 * October has no « » glyphs, so the brush script carries only the words.
 */
const QUOTE = (
  <figure className="lg:justify-self-end lg:text-right">
    <blockquote className="t-script t-script-md leading-[1.05] text-flame">
      <span className="font-serif text-[0.8em] not-italic">« </span>
      De vin, de poésie ou de vertu, à votre guise, mais enivrez-vous&nbsp;!
      <span className="font-serif text-[0.8em] not-italic"> »</span>
    </blockquote>
    <figcaption className="t-label mt-4" style={{ color: 'var(--quiet)' }}>
      — Charles Baudelaire
    </figcaption>
  </figure>
);

export default async function AdminHome() {
  if (!ADMIN_READY) {
    return (
      <AdminShell title="Bonjour Sabrina">
        <p className="t-lead measure">
          L&apos;administration n&apos;est pas encore configurée : il manque le mot de
          passe (ADMIN_PASSWORD) dans Vercel.
        </p>
      </AdminShell>
    );
  }

  if (!(await isAdmin())) {
    return (
      <AdminShell title="Bonjour Sabrina" aside={QUOTE}>
        <LoginForm next="/admin" />
      </AdminShell>
    );
  }

  const all = STORAGE_READY ? await getAll().catch(() => []) : [];
  const pending = all.filter((a) => a.status === 'pending').length;
  const published = all.filter((a) => a.status === 'published').length;

  return (
    <AdminShell title="Bonjour Sabrina" aside={QUOTE} loggedIn>
      <ul className="grid gap-6 sm:grid-cols-2">
        <li>
          <Link
            href="/admin/avis"
            data-cw={pending ? 'flame' : 'lemon'}
            className="group relative block min-h-[13rem] p-7 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
          >
            <span className="t-label" style={{ color: 'var(--quiet)' }}>Avis & témoignages</span>
            <span className="t-display mt-5 block text-[length:var(--text-display-sm)] !leading-none" style={{ color: 'var(--display)' }}>
              {pending ? `${pending} à valider` : 'Tout est à jour'}
            </span>
            <span className="t-small mt-4 block">
              {!STORAGE_READY
                ? 'Base de données pas encore connectée.'
                : `${published} publié${published > 1 ? 's' : ''} sur le site.`}
            </span>
            <span className="t-label absolute bottom-7 right-7">Ouvrir →</span>
          </Link>
        </li>
        <li>
          <a
            href={`${SUBSTACK_URL}/publish`}
            target="_blank"
            rel="noopener noreferrer"
            data-cw="lilac"
            className="group relative block min-h-[13rem] p-7 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
          >
            <span className="t-label" style={{ color: 'var(--quiet)' }}>Le journal</span>
            <span className="t-display mt-5 block text-[length:var(--text-display-sm)] !leading-none" style={{ color: 'var(--display)' }}>
              Écrire sur Substack
            </span>
            <span className="t-small mt-4 block">Chaque texte publié arrive sur le site dans l&apos;heure.</span>
            <span className="t-label absolute bottom-7 right-7">Ouvrir ↗</span>
          </a>
        </li>
      </ul>

      <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
        <li><Link href="/" className="t-label underline underline-offset-4">Voir le site</Link></li>
        <li><Link href="/avis" className="t-label underline underline-offset-4">Page des avis</Link></li>
        <li><Link href="/journal" className="t-label underline underline-offset-4">Page du journal</Link></li>
      </ul>
    </AdminShell>
  );
}
