'use client';

import { useActionState } from 'react';
import { submitAvis, type SubmitState } from '@/app/avis/actions';
import { LIMITS } from '@/lib/avis-limits';

const field =
  't-ui w-full border-2 border-ink bg-paper px-4 py-3 text-[0.9375rem] text-ink outline-none focus:border-electric';
const label = 't-label mb-2 block';

/** The public review form. Everything sent here waits for her approval. */
export default function AvisForm() {
  const [state, action, pending] = useActionState<SubmitState, FormData>(submitAvis, null);

  if (state?.ok) {
    return (
      <div className="border-t-2 border-ink pt-8" role="status">
        <p className="t-script t-script-md text-flame">Merci infiniment.</p>
        <p className="t-lead mt-4">
          Votre avis est bien arrivé. Il apparaîtra sur le site dès que je
          l&apos;aurai lu.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6">
      {/* Honeypot — hidden from people, irresistible to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Site web
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="avis-name" className={label}>Votre nom *</label>
          <input id="avis-name" name="name" required maxLength={LIMITS.name} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="avis-role" className={label}>Votre lien avec moi</label>
          <input
            id="avis-role"
            name="role"
            maxLength={LIMITS.role}
            placeholder="Convive, cliente, étudiant, partenaire…"
            className={field}
          />
        </div>
      </div>

      <fieldset>
        <legend className={label}>Votre note (facultatif)</legend>
        {/* DOM order is 5→1, displayed reversed as 1→5. That makes "this
            star and every star to its left" a sibling selector — see
            .star-rating in globals.css. */}
        <div className="star-rating flex flex-row-reverse justify-end gap-1">
          {[5, 4, 3, 2, 1].map((n) => (
            <label key={n} className="group cursor-pointer">
              <input type="radio" name="rating" value={n} className="peer sr-only" />
              <span
                aria-hidden="true"
                className="star block text-3xl leading-none transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-electric"
              >
                ★
              </span>
              <span className="sr-only">{n} sur 5</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="avis-text" className={label}>Votre avis *</label>
        <textarea
          id="avis-text"
          name="text"
          required
          rows={6}
          maxLength={LIMITS.text}
          placeholder="Un dîner, un atelier, un cours, une conférence… Qu'en avez-vous gardé ?"
          className={field}
        />
      </div>

      <div>
        <label htmlFor="avis-email" className={label}>Votre e-mail (facultatif, jamais publié)</label>
        <input id="avis-email" name="email" type="email" maxLength={LIMITS.email} autoComplete="email" className={field} />
      </div>

      {state?.error ? (
        <p role="alert" className="t-ui text-sm font-medium text-flame-deep">
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-5">
        <button type="submit" disabled={pending} className="btn btn--solid disabled:opacity-60">
          {pending ? 'Envoi…' : 'Envoyer mon avis'}
        </button>
        <p className="t-ui text-xs" style={{ color: 'var(--quiet)' }}>
          Votre avis est publié après relecture.
        </p>
      </div>
    </form>
  );
}
