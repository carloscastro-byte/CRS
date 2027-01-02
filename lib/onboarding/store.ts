import { randomUUID } from 'node:crypto'
import { pool } from '@/lib/db'
import { decrypt, encrypt, sha256 } from './crypto'
import { ITEMS } from './catalog'

const SCHEMA = `
CREATE TABLE IF NOT EXISTS onboarding_invites (
  id text PRIMARY KEY, kind text NOT NULL, email text NOT NULL, name text NOT NULL,
  position text, project text, token_hash text NOT NULL UNIQUE, created_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL, accepted_by text, accepted_at timestamptz);
CREATE TABLE IF NOT EXISTS onboarding_hires (
  user_id text PRIMARY KEY, name text NOT NULL, email text NOT NULL, position text, project text,
  consent_at timestamptz, drive_folder text, transferred_at timestamptz, purged_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS onboarding_files (
  id text PRIMARY KEY, scope text NOT NULL, user_id text, item_key text NOT NULL, filename text NOT NULL,
  mime text NOT NULL, size integer NOT NULL, sha256 text NOT NULL, pages integer, data bytea NOT NULL,
  created_by text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS onboarding_files_lookup ON onboarding_files (scope, item_key, user_id);
CREATE TABLE IF NOT EXISTS onboarding_items (
  user_id text NOT NULL, item_key text NOT NULL, status text NOT NULL, note text, viewed jsonb NOT NULL DEFAULT '{}',
  completed_at timestamptz, reviewed_by text, reviewed_at timestamptz, PRIMARY KEY (user_id, item_key));
CREATE TABLE IF NOT EXISTS onboarding_audit (
  id bigserial PRIMARY KEY, actor text NOT NULL, action text NOT NULL, subject text, detail text, ip text,
  created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE onboarding_audit ADD COLUMN IF NOT EXISTS actor text, ADD COLUMN IF NOT EXISTS subject text,
  ADD COLUMN IF NOT EXISTS ip text, ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
-- An earlier onboarding build created onboarding_audit with camelCase columns, which made CREATE TABLE IF NOT EXISTS a no-op.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'onboarding_audit' AND column_name = 'actorId') THEN
    ALTER TABLE onboarding_audit ALTER COLUMN "actorId" DROP NOT NULL, ALTER COLUMN "actorEmail" DROP NOT NULL, ALTER COLUMN "subjectUserId" DROP NOT NULL;
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS onboarding_audit_subject ON onboarding_audit (subject, action);
CREATE TABLE IF NOT EXISTS onboarding_settings (key text PRIMARY KEY, value bytea NOT NULL);
ALTER TABLE onboarding_invites ADD COLUMN IF NOT EXISTS per_diem boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS start_date date;
ALTER TABLE onboarding_hires ADD COLUMN IF NOT EXISTS per_diem boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS start_date date,
  ADD COLUMN IF NOT EXISTS notified_at timestamptz;
ALTER TABLE onboarding_items ADD COLUMN IF NOT EXISTS quiz_correct integer, ADD COLUMN IF NOT EXISTS quiz_total integer;
`

let ready: Promise<unknown> | null = null
function ensure() {
  // Advisory lock: two cold starts must not create the tables at the same time.
  ready ??= (async () => {
    const c = await pool.connect()
    try {
      await c.query('BEGIN')
      await c.query('SELECT pg_advisory_xact_lock(728411)')
      await c.query(SCHEMA)
      await c.query('COMMIT')
    } catch (e) {
      await c.query('ROLLBACK').catch(() => {})
      throw e
    } finally {
      c.release()
    }
  })().catch((e) => {
    ready = null
    throw e
  })
  return ready
}

export async function q<T = Record<string, unknown>>(text: string, params: unknown[] = []) {
  await ensure()
  return (await pool.query(text, params)).rows as T[]
}

export type Hire = {
  user_id: string
  name: string
  email: string
  position: string | null
  project: string | null
  per_diem: boolean
  start_date: string | null
  consent_at: Date | null
  drive_folder: string | null
  transferred_at: Date | null
  purged_at: Date | null
  created_at: Date
}
export type ItemRow = {
  user_id: string
  item_key: string
  status: 'started' | 'submitted' | 'approved' | 'returned'
  note: string | null
  viewed: Record<string, number[]>
  completed_at: Date | null
  quiz_correct: number | null
  quiz_total: number | null
}
export type FileMeta = {
  id: string
  scope: 'library' | 'personal' | 'hire'
  user_id: string | null
  item_key: string
  filename: string
  mime: string
  size: number
  sha256: string
  pages: number | null
  created_at: Date
}
const META = 'id, scope, user_id, item_key, filename, mime, size, sha256, pages, created_at'

export const getHire = async (userId: string) =>
  (await q<Hire>('SELECT *, start_date::text AS start_date FROM onboarding_hires WHERE user_id = $1', [userId]))[0]
export const listHires = () => q<Hire>('SELECT *, start_date::text AS start_date FROM onboarding_hires ORDER BY created_at DESC LIMIT 500')
export const listItems = (userId?: string) =>
  userId ? q<ItemRow>('SELECT * FROM onboarding_items WHERE user_id = $1', [userId]) : q<ItemRow>('SELECT * FROM onboarding_items')

export async function saveFile(f: {
  scope: FileMeta['scope']
  userId: string | null
  itemKey: string
  filename: string
  mime: string
  data: Uint8Array
  pages?: number | null
  by: string
}) {
  const id = randomUUID()
  await q(
    `INSERT INTO onboarding_files (id, scope, user_id, item_key, filename, mime, size, sha256, pages, data, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [id, f.scope, f.userId, f.itemKey, f.filename, f.mime, f.data.length, sha256(f.data), f.pages ?? null, encrypt(f.data, id), f.by],
  )
  return id
}

export const getFileMeta = async (id: string) =>
  (await q<FileMeta>(`SELECT ${META} FROM onboarding_files WHERE id = $1`, [id]))[0]

export async function readFile(id: string) {
  const [row] = await q<{ data: Buffer }>('SELECT data FROM onboarding_files WHERE id = $1', [id])
  return row ? decrypt(row.data, id) : null
}

export const hireFiles = (userId: string) =>
  q<FileMeta>(`SELECT ${META} FROM onboarding_files WHERE scope = 'hire' AND user_id = $1 ORDER BY created_at`, [userId])
export const personalFiles = (userId: string) =>
  q<FileMeta>(`SELECT DISTINCT ON (item_key) ${META} FROM onboarding_files WHERE scope = 'personal' AND user_id = $1 ORDER BY item_key, created_at DESC`, [userId])
export const libraryFiles = () =>
  q<FileMeta>(`SELECT DISTINCT ON (item_key) ${META} FROM onboarding_files WHERE scope = 'library' ORDER BY item_key, created_at DESC`)

/** The current version of a document, as this hire should see it. */
export async function currentDoc(key: string, userId?: string) {
  const [row] = userId
    ? await q<FileMeta>(`SELECT ${META} FROM onboarding_files WHERE scope = 'personal' AND item_key = $1 AND user_id = $2 ORDER BY created_at DESC LIMIT 1`, [key, userId])
    : await q<FileMeta>(`SELECT ${META} FROM onboarding_files WHERE scope = 'library' AND item_key = $1 ORDER BY created_at DESC LIMIT 1`, [key])
  return row
}

export async function audit(actor: string, action: string, subject?: string | null, detail?: string | null, ip?: string | null) {
  await q('INSERT INTO onboarding_audit (actor, action, subject, detail, ip) VALUES ($1,$2,$3,$4,$5)', [
    actor, action, subject ?? null, detail ?? null, ip ?? null,
  ])
}

export async function getSetting(key: string) {
  const [row] = await q<{ value: Buffer }>('SELECT value FROM onboarding_settings WHERE key = $1', [key])
  return row ? decrypt(row.value, `setting:${key}`).toString('utf8') : null
}
export async function setSetting(key: string, value: string | null) {
  if (value === null) return void (await q('DELETE FROM onboarding_settings WHERE key = $1', [key]))
  await q('INSERT INTO onboarding_settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = $2', [
    key, encrypt(Buffer.from(value), `setting:${key}`),
  ])
}

/** Items that apply to a hire: personal documents appear only once HR has added them. */
export function itemsFor(personalKeys: Set<string>, perDiem: boolean) {
  return ITEMS.filter((i) => (perDiem || !i.perDiemOnly) && (i.type !== 'sign' || !i.personal || personalKeys.has(i.key)))
}

export function progress(items: ReturnType<typeof itemsFor>, rows: ItemRow[]) {
  const by = new Map(rows.map((r) => [r.item_key, r]))
  const required = items.filter((i) => !i.optional)
  const done = required.filter((i) => ['submitted', 'approved'].includes(by.get(i.key)?.status ?? '')).length
  return { done, total: required.length }
}
