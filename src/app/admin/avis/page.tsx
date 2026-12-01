import type { Metadata } from 'next';
import Link from 'next/link';
import AvisCard from '@/components/AvisCard';
import AdminShell from '../AdminShell';
import { ADMIN_READY, isAdmin } from '@/lib/admin-auth';
import { getAll, STORAGE_READY, storageDiagnostics, type Avis, type AvisStatus } from '@/lib/avis';
import { changeStatus, removeAvis } from './actions';
import { AddTestimonialForm, LoginForm } from './forms';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Avis — administration',
  robots: { index: false, follow: false },
};

/*
 * One view at a time, chosen by ?vue=. The page opens on whatever needs
 * her: new reviews to approve if there are any, otherwise the form to add a
 * testimonial. Every tab shows its count, and the "À valider" tab turns
 * orange while something is waiting.
 */
type View = 'a-valider' | 'publies' | 'masques' | 'ajouter';

const LIST_VIEWS: { view: Exclude<View, 'ajouter'>; status: AvisStatus; label: string; empty: string }[] = [
  { view: 'a-valider', status: 'pending', label: 'À valider', empty: 'Aucun nouvel avis. Tout est à jour.' },
  { view: 'publies', status: 'published', label: 'Publiés', empty: 'Rien de publié pour le moment.' },
  { view: 'masques', status: 'hidden', label: 'Masqués', empty: 'Aucun avis masqué.' },
];

const ACTIONS: Record<AvisStatus, { status: AvisStatus; label: string }[]> = {
  pending: [
    { status: 'published', label: 'Publier' },
    { status: 'hidden', label: 'Masquer' },
  ],
  published: [{ status: 'hidden', label: 'Retirer du site' }],
  hidden: [{ status: 'published', label: 'Publier' }],
};

const RELATIVE = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });

/** "aujourd'hui", "hier", "il y a 3 jours", "il y a 2 semaines"… */
function received(iso: string): string {
  const days = Math.round((new Date(iso).getTime() - Date.now()) / 86_400_000);
  if (days > -7) return RELATIVE.format(days, 'day');
  if (days > -60) return RELATIVE.format(Math.round(days / 7), 'week');
  return RELATIVE.format(Math.round(days / 30), 'month');
}

function Row({ avis }: { avis: Avis }) {
  const isNew = avis.status === 'pending';
  return (
    <li
      className={`grid gap-5 py-8 md:grid-cols-[1fr_11rem] md:gap-10 ${isNew ? 'border-l-4 border-flame pl-5 sm:pl-7' : ''}`}
    >
      <div>
        {isNew ? (
          <p className="t-label mb-4 text-flame-deep">Nouveau · reçu {received(avis.createdAt)}</p>
        ) : null}
        <AvisCard avis={avis} />
        <p className="t-ui mt-3 text-xs" style={{ color: 'var(--quiet)' }}>
          Source : {avis.source}
          {avis.email ? (
            <>
              {' · '}
              <a className="underline" href={`mailto:${avis.email}`}>
                {avis.email}
              </a>
            </>
          ) : null}
        </p>
      </div>
      <div className="flex flex-row flex-wrap gap-3 md:flex-col md:pt-10">
        {ACTIONS[avis.status].map((a) => (
          <form key={a.status} action={changeStatus}>
            <input type="hidden" name="id" value={avis.id} />
            <input type="hidden" name="status" value={a.status} />
            <button
              type="submit"
              className={`btn w-full justify-center !py-3 ${a.status === 'published' ? 'btn--solid' : 'btn--ghost'}`}
            >
              {a.label}
            </button>
          </form>
        ))}
        <form action={removeAvis}>
          <input type="hidden" name="id" value={avis.id} />
          <button type="submit" className="t-label w-full py-3 text-flame-deep underline underline-offset-4">
            Supprimer
          </button>
        </form>
      </div>
    </li>
  );
}

export default async function AdminAvisPage({
  searchParams,
}: {
  searchParams: Promise<{ vue?: string }>;
}) {
  if (!ADMIN_READY || !STORAGE_READY) {
    const diag = storageDiagnostics();
    return (
      <AdminShell title="Avis & témoignages" crumb="Avis">
        <p className="t-lead measure">Cette page n&apos;est pas encore configurée.</p>
        <ul className="t-small measure mt-6 list-disc space-y-2 pl-5">
          {!STORAGE_READY ? <li>Base de données : à connecter dans Vercel (Storage → Upstash Redis).</li> : null}
          {!ADMIN_READY ? (
            <li>
              Mot de passe : définir ADMIN_PASSWORD (8 caractères minimum) dans Vercel, pour Production et
              Preview, puis redéployer.
            </li>
          ) : null}
        </ul>
        {!STORAGE_READY ? (
          <div className="t-small measure mt-8 border-t pt-6" style={{ borderColor: 'var(--rule)' }}>
            <p className="t-label">Diagnostic</p>
            <p className="mt-3">
              Variables vues :{' '}
              {diag.seen.length ? <code className="t-ui text-xs">{diag.seen.join(', ')}</code> : 'aucune'}
            </p>
            {diag.hint ? <p className="mt-3">{diag.hint}</p> : null}
          </div>
        ) : null}
      </AdminShell>
    );
  }

  if (!(await isAdmin())) {
    return (
      <AdminShell title="Avis & témoignages" crumb="Avis">
        <LoginForm next="/admin/avis" />
      </AdminShell>
    );
  }

  const all = await getAll();
  const counts: Record<AvisStatus, number> = { pending: 0, published: 0, hidden: 0 };
  for (const a of all) counts[a.status] += 1;

  const requested = (await searchParams).vue as View | undefined;
  const valid: View[] = ['a-valider', 'publies', 'masques', 'ajouter'];
  const view: View = requested && valid.includes(requested) ? requested : counts.pending ? 'a-valider' : 'ajouter';

  const tabs = [
    ...LIST_VIEWS.map((l) => ({ view: l.view, label: l.label, count: counts[l.status] as number | null })),
    { view: 'ajouter' as const, label: '+ Ajouter', count: null },
  ];

  const current = LIST_VIEWS.find((l) => l.view === view);
  const items = current ? all.filter((a) => a.status === current.status) : [];

  return (
    <AdminShell title="Avis & témoignages" crumb="Avis" loggedIn>
      {counts.pending ? (
        <Link
          href="/admin/avis?vue=a-valider"
          data-cw="flame"
          className="mb-10 flex items-center justify-between gap-4 px-6 py-5"
        >
          <span className="t-display text-[length:var(--text-display-sm)] !leading-none">
            {counts.pending === 1 ? '1 nouvel avis à valider' : `${counts.pending} nouveaux avis à valider`}
          </span>
          {view !== 'a-valider' ? <span className="t-label shrink-0">Voir →</span> : null}
        </Link>
      ) : null}

      {/* Tabs. Sticky under the site header so they stay in reach on long lists. */}
      <nav
        aria-label="Sections des avis"
        className="sticky top-16 z-20 -mx-5 flex gap-1 overflow-x-auto border-b-2 border-ink bg-paper px-5 sm:top-20 sm:-mx-8 sm:px-8"
      >
        {tabs.map((t) => {
          const active = t.view === view;
          const alert = t.view === 'a-valider' && counts.pending > 0;
          return (
            <Link
              key={t.view}
              href={`/admin/avis?vue=${t.view}`}
              aria-current={active ? 'page' : undefined}
              className={`t-label shrink-0 px-4 py-4 transition-colors ${
                active ? 'bg-ink text-paper' : alert ? 'text-flame-deep hover:bg-lemon' : 'hover:bg-lemon'
              }`}
            >
              {t.label}
              {t.count !== null ? (
                <span
                  className={`ml-2 inline-block min-w-[1.6em] px-1.5 py-0.5 text-center ${
                    alert ? 'bg-flame text-ink' : active ? 'bg-paper/20' : 'bg-ink/10'
                  }`}
                >
                  {t.count}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="pt-8">
        {view === 'ajouter' ? (
          <>
            <h2 className="t-display text-[length:var(--text-display-sm)]">Ajouter un témoignage</h2>
            <p className="t-small measure mt-3" style={{ color: 'var(--quiet)' }}>
              Un message reçu par WhatsApp, e-mail ou ailleurs : collez-le ici. Il est publié tout de suite,
              sauf si vous choisissez de le garder masqué.
            </p>
            <div className="mt-8">
              <AddTestimonialForm />
            </div>
          </>
        ) : items.length ? (
          <ul className="divide-y" style={{ borderColor: 'var(--rule)' }}>
            {items.map((a) => (
              <Row key={a.id} avis={a} />
            ))}
          </ul>
        ) : (
          <p className="t-lead mt-4" style={{ color: 'var(--quiet)' }}>
            {current?.empty}
          </p>
        )}
      </div>

      <p className="mt-16">
        <Link href="/avis" className="t-label underline underline-offset-4">
          Voir la page publique des avis ↗
        </Link>
      </p>
    </AdminShell>
  );
}
