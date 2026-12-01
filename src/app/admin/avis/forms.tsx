'use client';

import { useActionState } from 'react';
import { addTestimonial, loginAction, type AddState, type LoginState } from './actions';
import { LIMITS } from '@/lib/avis-limits';

const field =
  't-ui w-full border-2 border-ink bg-paper px-4 py-3 text-[0.9375rem] text-ink outline-none focus:border-electric';
const label = 't-label mb-2 block';

export function LoginForm({ next = '/admin' }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  return (
    <form action={action} className="max-w-sm space-y-5">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="admin-password" className={label}>Mot de passe</label>
        <input id="admin-password" name="password" type="password" required autoComplete="current-password" className={field} />
      </div>
      {state?.error ? <p role="alert" className="t-ui text-sm text-flame-deep">{state.error}</p> : null}
      <button type="submit" disabled={pending} className="btn btn--solid disabled:opacity-60">
        {pending ? '…' : 'Entrer'}
      </button>
    </form>
  );
}

const SOURCES = ['WhatsApp', 'E-mail', 'LinkedIn', 'Instagram', 'De vive voix', 'Autre'];

/**
 * For testimonials that arrive anywhere but the site: she copies the text
 * from WhatsApp or an email, pastes it here, and it is published at once.
 */
export function AddTestimonialForm() {
  const [state, action, pending] = useActionState<AddState, FormData>(addTestimonial, null);
  return (
    <form action={action} className="space-y-6">
      <div>
        <label htmlFor="t-text" className={label}>Le texte (copier-coller) *</label>
        <textarea id="t-text" name="text" required rows={6} maxLength={LIMITS.text} className={field}
          placeholder="Collez ici le message reçu par WhatsApp, e-mail…" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="t-name" className={label}>Nom affiché *</label>
          <input id="t-name" name="name" required maxLength={LIMITS.name} className={field} placeholder="Marie D." />
        </div>
        <div>
          <label htmlFor="t-role" className={label}>Qui est-ce ?</label>
          <input id="t-role" name="role" maxLength={LIMITS.role} className={field} placeholder="Directrice RH, Maison X" />
        </div>
        <div>
          <label htmlFor="t-source" className={label}>Reçu par</label>
          <select id="t-source" name="source" className={field} defaultValue="WhatsApp">
            {SOURCES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="t-date" className={label}>Date (facultatif)</label>
          <input id="t-date" name="date" type="date" className={field} />
        </div>
        <div>
          <label htmlFor="t-rating" className={label}>Note (facultatif)</label>
          <select id="t-rating" name="rating" className={field} defaultValue="">
            <option value="">Pas de note</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="t-publish" className={label}>Publier tout de suite ?</label>
          <select id="t-publish" name="publish" className={field} defaultValue="yes">
            <option value="yes">Oui, publier</option>
            <option value="no">Non, garder masqué</option>
          </select>
        </div>
      </div>
      {state?.error ? <p role="alert" className="t-ui text-sm text-flame-deep">{state.error}</p> : null}
      {state?.ok ? <p role="status" className="t-ui text-sm">Ajouté ✓</p> : null}
      <button type="submit" disabled={pending} className="btn btn--solid disabled:opacity-60">
        {pending ? 'Ajout…' : 'Ajouter le témoignage'}
      </button>
    </form>
  );
}
