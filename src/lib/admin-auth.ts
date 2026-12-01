import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/**
 * One password, for Sabrina, set as ADMIN_PASSWORD in Vercel.
 *
 * Logging in stores an HMAC of a fixed label keyed by that password — never
 * the password itself. Changing the password in Vercel therefore logs every
 * device out at once. Every admin action re-checks the cookie: the admin
 * page hiding its buttons is not the protection, this is.
 */

const COOKIE = 'avis_admin';
const MAX_AGE = 60 * 60 * 24 * 30; // a month: she shouldn't have to log in each visit

const password = process.env.ADMIN_PASSWORD ?? '';

/** False until ADMIN_PASSWORD is set; the admin page then explains how. */
export const ADMIN_READY = password.length >= 8;

function token(): string {
  return createHmac('sha256', password).update('avis-admin-v1').digest('hex');
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function isAdmin(): Promise<boolean> {
  if (!ADMIN_READY) return false;
  const value = (await cookies()).get(COOKIE)?.value ?? '';
  return same(value, token());
}

/** Throws unless the request carries a valid admin cookie. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error('Unauthorised');
}

export async function logIn(attempt: string): Promise<boolean> {
  if (!ADMIN_READY || !same(attempt, password)) {
    // Flat delay on failure: makes guessing slow without any extra state.
    await new Promise((r) => setTimeout(r, 800));
    return false;
  }
  (await cookies()).set(COOKIE, token(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  });
  return true;
}

export async function logOut() {
  (await cookies()).delete(COOKIE);
}
