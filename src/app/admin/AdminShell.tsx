import Link from 'next/link';
import type { ReactNode } from 'react';
import { logoutAction } from './avis/actions';

/** The frame every admin page shares: breadcrumb, title, logout. */
export default function AdminShell({
  title,
  crumb,
  loggedIn = false,
  aside,
  children,
}: {
  title: string;
  /** Shown as "Administration / <crumb>" with a link back to /admin. */
  crumb?: string;
  loggedIn?: boolean;
  /** Set beside the title on wide screens, under it on phones. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section data-cw="paper" className="relative">
      <div className="mx-auto max-w-[64rem] px-5 py-14 sm:px-8 sm:py-20 lg:box-content">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="t-label" style={{ color: 'var(--quiet)' }}>
            {crumb ? (
              <>
                <Link href="/admin" className="underline underline-offset-4 hover:text-ink">Administration</Link>
                {' / '}
                {crumb}
              </>
            ) : (
              'Administration'
            )}
          </p>
          {loggedIn ? (
            <form action={logoutAction}>
              <button type="submit" className="t-label underline underline-offset-4" style={{ color: 'var(--quiet)' }}>
                Se déconnecter
              </button>
            </form>
          ) : null}
        </div>
        <div className="mt-4 grid gap-8 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-14">
          <h1 className="t-display text-[length:var(--text-display-md)] !leading-none">{title}</h1>
          {aside}
        </div>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
