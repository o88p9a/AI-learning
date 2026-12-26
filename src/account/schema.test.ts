// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { beforeAll, expect, it } from 'vitest'

/**
 * The browser talks to the database directly, so its rules are all that keeps learners apart.
 * This runs the real migrations in a small Postgres, with the parts of Supabase they build on.
 */
const DANA = '00000000-0000-4000-8000-00000000000a'
const SAM = '00000000-0000-4000-8000-00000000000b'
const FOLDER = 'supabase/migrations'
const db = new PGlite()

beforeAll(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    grant usage on schema auth to anon, authenticated;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    insert into auth.users values ('${DANA}'), ('${SAM}');
    -- Older projects give both roles everything on new tables. The migrations have to undo that.
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `)
  for (const file of readdirSync(FOLDER).sort()) await db.exec(readFileSync(`${FOLDER}/${file}`, 'utf8'))
}, 30_000)

/** Runs one statement the way Supabase does for a request from the browser. */
const as = (learner: string | null, sql: string) =>
  db.transaction(async (tx) => {
    await tx.exec(`set local role ${learner ? 'authenticated' : 'anon'}`)
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [learner ?? ''])
    return (await tx.query(sql)).rows
  })

const insert = {
  sections_read: (id: string) =>
    `insert into sections_read (user_id, lesson_id, section_id) values ('${id}', 'rag', 'why')`,
  quiz_attempts: (id: string) =>
    `insert into quiz_attempts (user_id, lesson_id, taken_at, score, total) values ('${id}', 'rag', '2026-01-01', 4, 6)`,
  study_sessions: (id: string) =>
    `insert into study_sessions (user_id, id, started_at, last_active_at, active_seconds)
     values ('${id}', '${id}', '2026-01-01 10:00', '2026-01-01 10:20', 900)`,
}

it.each(Object.entries(insert))('keeps %s private to each learner', async (table, add) => {
  await as(DANA, add(DANA))
  expect(await as(DANA, `select * from ${table}`)).toHaveLength(1)
  expect(await as(SAM, `select * from ${table}`)).toHaveLength(0)
  await expect(as(SAM, add(DANA))).rejects.toThrow('row-level security')
  await expect(as(null, `select * from ${table}`)).rejects.toThrow('permission denied')
  await expect(as(null, add(DANA))).rejects.toThrow('permission denied')
})

it('lets learners extend only their own study sessions', async () => {
  const extend = 'update study_sessions set active_seconds = 1000 returning id'
  expect(await as(SAM, extend)).toHaveLength(0)
  expect(await as(DANA, extend)).toHaveLength(1)
  await expect(as(DANA, `update study_sessions set user_id = '${SAM}'`)).rejects.toThrow('row-level security')
})

it('refuses scores that cannot be', async () => {
  await expect(
    as(SAM, `insert into quiz_attempts (user_id, lesson_id, taken_at, score, total) values ('${SAM}', 'rag', now(), 9, 6)`),
  ).rejects.toThrow('check constraint')
})

it('deletes the account of the caller, with everything in it, and no other', async () => {
  await as(SAM, insert.sections_read(SAM))
  await expect(as(null, 'select delete_account()')).rejects.toThrow('permission denied')
  await as(DANA, 'select delete_account()')
  expect((await db.query('select id from auth.users')).rows).toEqual([{ id: SAM }])
  for (const table of Object.keys(insert)) {
    expect((await db.query(`select 1 from ${table} where user_id = '${DANA}'`)).rows).toEqual([])
  }
  expect(await as(SAM, 'select * from sections_read')).toHaveLength(1)
})
