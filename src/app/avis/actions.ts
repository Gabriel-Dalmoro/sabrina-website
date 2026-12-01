'use server';

import { headers } from 'next/headers';
import { allowSubmission, clean, createAvis, LIMITS, parseRating, STORAGE_READY } from '@/lib/avis';

export type SubmitState = { ok: boolean; error?: string } | null;

/**
 * A visitor's review. Always lands as "pending": nothing goes public until
 * Sabrina approves it in /admin/avis.
 */
export async function submitAvis(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  // Honeypot: a field hidden from people. Bots fill every input; pretend it
  // worked so they don't learn to skip it.
  if (clean(formData.get('website'), 200)) return { ok: true };

  if (!STORAGE_READY) {
    return { ok: false, error: "Le formulaire n'est pas encore ouvert. Merci de réessayer bientôt." };
  }

  const name = clean(formData.get('name'), LIMITS.name);
  const text = clean(formData.get('text'), LIMITS.text);
  if (name.length < 2) return { ok: false, error: 'Merci d’indiquer votre nom.' };
  if (text.length < 10) return { ok: false, error: 'Votre avis semble un peu court.' };

  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!(await allowSubmission(ip))) {
    return { ok: false, error: 'Merci ! Plusieurs avis viennent déjà d’être envoyés. Réessayez dans une heure.' };
  }

  try {
    await createAvis({
      name,
      role: clean(formData.get('role'), LIMITS.role),
      text,
      rating: parseRating(formData.get('rating')),
      email: clean(formData.get('email'), LIMITS.email),
      source: 'Formulaire',
      status: 'pending',
    });
  } catch (error) {
    console.error('[avis] submit failed:', error);
    return { ok: false, error: 'Une erreur est survenue. Merci de réessayer.' };
  }

  return { ok: true };
}
