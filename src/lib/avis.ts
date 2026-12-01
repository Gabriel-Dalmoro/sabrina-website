import 'server-only';
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { Redis } from '@upstash/redis';

/**
 * Reviews ("avis") and testimonials.
 *
 * Two ways in, one moderated list:
 *   - anyone with the link fills the form on /avis → status "pending"
 *   - Sabrina pastes a testimonial from an email or WhatsApp in /admin/avis
 *     → published straight away, since she chose to add it
 *
 * Nothing a visitor writes is public until she approves it.
 *
 * Storage is Upstash Redis, added from the Vercel project's Storage tab. The
 * integration injects KV_REST_API_URL / KV_REST_API_TOKEN (older setups use
 * UPSTASH_REDIS_REST_URL / _TOKEN); either pair works. Without them, local
 * development falls back to a JSON file in .data/ so the feature can be
 * tried without an account; production without them reports itself as not
 * set up rather than silently losing reviews.
 */

export type AvisStatus = 'pending' | 'published' | 'hidden';

export interface Avis {
  id: string;
  name: string;
  /** "Directrice RH, Maison X", "Participante, dîner de mars" — optional. */
  role: string;
  text: string;
  /** 1–5, or null when none was given (most pasted testimonials). */
  rating: number | null;
  /** Where it came from, for her eyes only: "Formulaire", "WhatsApp"… */
  source: string;
  /** Email a visitor left for follow-up. Never shown publicly. */
  email: string;
  status: AvisStatus;
  createdAt: string;
}

export { LIMITS } from './avis-limits';

const KEY = 'avis';

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const useFile = !redis && process.env.NODE_ENV !== 'production';

/** False in production until the database is connected. */
export const STORAGE_READY = Boolean(redis) || useFile;

/* --------------------------------------------------------------------------
   Storage: a single Redis hash, id → JSON. A few hundred reviews at most;
   reading the whole hash is simpler and faster than anything cleverer.
   -------------------------------------------------------------------------- */

const FILE = path.join(process.cwd(), '.data', 'avis.json');

async function readFile(): Promise<Record<string, Avis>> {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch {
    return {};
  }
}

async function writeFile(all: Record<string, Avis>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(all, null, 2));
}

async function readAll(): Promise<Avis[]> {
  if (redis) {
    const raw = (await redis.hgetall<Record<string, Avis>>(KEY)) ?? {};
    return Object.values(raw);
  }
  if (useFile) return Object.values(await readFile());
  return [];
}

async function save(avis: Avis) {
  if (redis) {
    await redis.hset(KEY, { [avis.id]: avis });
  } else if (useFile) {
    const all = await readFile();
    all[avis.id] = avis;
    await writeFile(all);
  } else {
    throw new Error('Reviews storage is not configured');
  }
}

async function remove(id: string) {
  if (redis) await redis.hdel(KEY, id);
  else if (useFile) {
    const all = await readFile();
    delete all[id];
    await writeFile(all);
  }
}

/* --------------------------------------------------------------------------
   Queries
   -------------------------------------------------------------------------- */

const newestFirst = (a: Avis, b: Avis) => b.createdAt.localeCompare(a.createdAt);

export async function getPublished(): Promise<Avis[]> {
  try {
    return (await readAll()).filter((a) => a.status === 'published').sort(newestFirst);
  } catch (error) {
    // A database hiccup must never take a public page down.
    console.error('[avis] read failed:', error);
    return [];
  }
}

export async function getAll(): Promise<Avis[]> {
  return (await readAll()).sort(newestFirst);
}

/* --------------------------------------------------------------------------
   Writes
   -------------------------------------------------------------------------- */

export function clean(value: FormDataEntryValue | null, max: number): string {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max);
}

export function parseRating(value: FormDataEntryValue | null): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

export async function createAvis(
  input: Omit<Avis, 'id' | 'createdAt'> & { createdAt?: string },
): Promise<Avis> {
  const avis: Avis = { ...input, id: randomUUID(), createdAt: input.createdAt ?? new Date().toISOString() };
  await save(avis);
  return avis;
}

export async function setStatus(id: string, status: AvisStatus) {
  const all = await readAll();
  const avis = all.find((a) => a.id === id);
  if (avis) await save({ ...avis, status });
}

export async function deleteAvis(id: string) {
  await remove(id);
}

/**
 * At most `max` submissions per IP per hour — enough for a real person
 * correcting a typo, not enough for a script. Only enforced with Redis.
 */
export async function allowSubmission(ip: string, max = 3): Promise<boolean> {
  if (!redis) return true;
  const key = `avis:rate:${ip}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 3600);
  return count <= max;
}
