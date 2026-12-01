import type { Metadata } from 'next';
import AvisCard from '@/components/AvisCard';
import { ADMIN_READY, isAdmin } from '@/lib/admin-auth';
import { getAll, STORAGE_READY, storageDiagnostics, type Avis, type AvisStatus } from '@/lib/avis';
import { changeStatus, logoutAction, removeAvis } from './actions';
import { AddTestimonialForm, LoginForm } from './forms';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Avis — administration',
  robots: { index: false, follow: false },
};

const GROUPS: { status: AvisStatus; title: string; empty: string }[] = [
  { status: 'pending', title: 'À valider', empty: 'Aucun nouvel avis.' },
  { status: 'published', title: 'Publiés', empty: 'Rien de publié pour le moment.' },
  { status: 'hidden', title: 'Masqués', empty: 'Aucun avis masqué.' },
];

const ACTIONS: Record<AvisStatus, { status: AvisStatus; label: string }[]> = {
  pending: [{ status: 'published', label: 'Publier' }, { status: 'hidden', label: 'Masquer' }],
  published: [{ status: 'hidden', label: 'Masquer' }],
  hidden: [{ status: 'published', label: 'Publier' }],
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section data-cw="paper" className="relative">
      <div className="mx-auto max-w-[64rem] px-5 py-16 sm:px-8 sm:py-20 lg:box-content">
        <p className="t-label" style={{ color: 'var(--quiet)' }}>Administration</p>
        <h1 className="t-display mt-4 text-[length:var(--text-display-md)]">Avis & témoignages</h1>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

function Row({ avis }: { avis: Avis }) {
  return (
    <li className="grid gap-5 py-8 md:grid-cols-[1fr_11rem] md:gap-10">
      <div>
        <AvisCard avis={avis} />
        <p className="t-ui mt-3 text-xs" style={{ color: 'var(--quiet)' }}>
          Source : {avis.source}
          {avis.email ? <> · <a className="underline" href={`mailto:${avis.email}`}>{avis.email}</a></> : null}
        </p>
      </div>
      <div className="flex flex-row flex-wrap gap-3 md:flex-col md:pt-6">
        {ACTIONS[avis.status].map((a) => (
          <form key={a.status} action={changeStatus}>
            <input type="hidden" name="id" value={avis.id} />
            <input type="hidden" name="status" value={a.status} />
            <button type="submit" className={`btn w-full justify-center !py-3 ${a.status === 'published' ? 'btn--solid' : 'btn--ghost'}`}>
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

export default async function AdminAvisPage() {
  if (!ADMIN_READY || !STORAGE_READY) {
    const diag = storageDiagnostics();
    return (
      <Shell>
        <p className="t-lead measure">Cette page n&apos;est pas encore configurée.</p>
        <ul className="t-small measure mt-6 list-disc space-y-2 pl-5">
          {!STORAGE_READY ? <li>Base de données : à connecter dans Vercel (Storage → Upstash Redis).</li> : null}
          {!ADMIN_READY ? <li>Mot de passe : définir ADMIN_PASSWORD (8 caractères minimum) dans Vercel, pour Production et Preview, puis redéployer.</li> : null}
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
      </Shell>
    );
  }

  if (!(await isAdmin())) {
    return (
      <Shell>
        <LoginForm />
      </Shell>
    );
  }

  const all = await getAll();

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <a href="/avis" className="t-label underline underline-offset-4">Voir la page publique ↗</a>
        <form action={logoutAction}>
          <button type="submit" className="t-label underline underline-offset-4" style={{ color: 'var(--quiet)' }}>
            Se déconnecter
          </button>
        </form>
      </div>

      <div className="mt-12 border-t-2 border-ink pt-8">
        <h2 className="t-display text-[length:var(--text-display-sm)]">Ajouter un témoignage</h2>
        <p className="t-small mt-3 measure" style={{ color: 'var(--quiet)' }}>
          Un message reçu par WhatsApp, e-mail ou ailleurs : collez-le ici.
        </p>
        <div className="mt-8"><AddTestimonialForm /></div>
      </div>

      {GROUPS.map((g) => {
        const items = all.filter((a) => a.status === g.status);
        return (
          <div key={g.status} className="mt-20 border-t-2 border-ink pt-8">
            <h2 className="t-display text-[length:var(--text-display-sm)]">
              {g.title} <span style={{ color: 'var(--quiet)' }}>({items.length})</span>
            </h2>
            {items.length ? (
              <ul className="divide-y" style={{ borderColor: 'var(--rule)' }}>
                {items.map((a) => <Row key={a.id} avis={a} />)}
              </ul>
            ) : (
              <p className="t-small mt-4" style={{ color: 'var(--quiet)' }}>{g.empty}</p>
            )}
          </div>
        );
      })}
    </Shell>
  );
}
