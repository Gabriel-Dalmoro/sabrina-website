'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { logIn, logOut, requireAdmin } from '@/lib/admin-auth';
import { clean, createAvis, deleteAvis, LIMITS, parseRating, setStatus, type AvisStatus } from '@/lib/avis';

/* Every action below except login checks the admin cookie itself. Server
   actions are public endpoints: the page not showing a button is not a
   lock. */

function refreshPublicPages() {
  revalidatePath('/avis');
  revalidatePath('/');
}

export type LoginState = { error?: string } | null;

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const ok = await logIn(String(formData.get('password') ?? ''));
  if (!ok) return { error: 'Mot de passe incorrect.' };
  // Back to the admin page she logged in from; only ever an /admin path.
  const next = String(formData.get('next') ?? '');
  redirect(/^\/admin(\/[a-z-]*)?$/.test(next) ? next : '/admin');
}

export async function logoutAction() {
  await logOut();
  redirect('/admin');
}

export type AddState = { ok: boolean; error?: string } | null;

/** A testimonial Sabrina pastes in herself: published straight away. */
export async function addTestimonial(_prev: AddState, formData: FormData): Promise<AddState> {
  await requireAdmin();

  const name = clean(formData.get('name'), LIMITS.name);
  const text = clean(formData.get('text'), LIMITS.text);
  if (!name) return { ok: false, error: 'Il manque le nom.' };
  if (!text) return { ok: false, error: 'Il manque le texte.' };

  const date = clean(formData.get('date'), 10);
  const createdAt = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T12:00:00Z`).toISOString() : undefined;

  await createAvis({
    name,
    role: clean(formData.get('role'), LIMITS.role),
    text,
    rating: parseRating(formData.get('rating')),
    source: clean(formData.get('source'), LIMITS.source) || 'Autre',
    email: '',
    status: formData.get('publish') === 'no' ? 'hidden' : 'published',
    createdAt,
  });
  refreshPublicPages();
  return { ok: true };
}

const STATUSES: AvisStatus[] = ['pending', 'published', 'hidden'];

export async function changeStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? '') as AvisStatus;
  if (id && STATUSES.includes(status)) {
    await setStatus(id, status);
    refreshPublicPages();
  }
}

export async function removeAvis(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') ?? '');
  if (id) {
    await deleteAvis(id);
    refreshPublicPages();
  }
}
