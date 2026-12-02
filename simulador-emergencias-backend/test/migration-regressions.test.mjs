import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const migrationPath = fileURLToPath(new URL('../supabase/migrations/202612010001_initial_persistence.sql', import.meta.url));
const sql = readFileSync(migrationPath, 'utf8');
const functionBody = (name, nextMarker) => {
  const start = sql.indexOf(`create or replace function public.${name}(`);
  const end = sql.indexOf(nextMarker, start);
  assert.notEqual(start, -1, `missing function ${name}`);
  assert.notEqual(end, -1, `missing end marker after ${name}`);
  return sql.slice(start, end);
};

test('migration is wrapped in one explicit transaction', () => {
  assert.match(sql, /^--[^\r\n]*\r?\n--[^\r\n]*\r?\n--[^\r\n]*\r?\nbegin;/);
  assert.match(sql.trimEnd(), /\bcommit;$/i);
});

test('session recording preserves generated ID and handles duplicate concurrent requests', () => {
  const body = functionBody('record_simulation_session', 'grant execute on function public.record_simulation_session');
  assert.match(body, /sid uuid := gen_random_uuid\(\);[\s\S]*existing_sid uuid/);
  assert.match(body, /select s\.id into existing_sid[\s\S]*if found then return existing_sid; end if;/);
  assert.doesNotMatch(body, /select\s+s?\.?(?:id)?\s*into\s+sid\s+from public\.simulation_sessions[\s\S]*if sid is not null then return sid/i);
  assert.match(body, /on conflict \(user_id,client_id\) do nothing[\s\S]*get diagnostics inserted_rows = row_count[\s\S]*if inserted_rows = 0 then[\s\S]*select s\.id into sid/);
});

test('scenario save inserts every scene before inserting any options', () => {
  const body = functionBody('save_scenario', 'grant execute on function public.save_scenario');
  const sceneInsert = body.indexOf('insert into public.scenario_scenes');
  const phaseTwo = body.indexOf('-- Insert options only after every target scene exists.');
  const optionLoop = body.indexOf('for opt in select value from jsonb_array_elements', phaseTwo);
  const optionInsert = body.indexOf('insert into public.scenario_options');
  assert.ok(sceneInsert >= 0 && phaseTwo > sceneInsert && optionLoop > phaseTwo && optionInsert > optionLoop);
  assert.match(body.slice(sceneInsert, phaseTwo), /end loop;/);
  assert.match(sql, /foreign key \(id, first_scene_id\)[\s\S]*deferrable initially deferred/i);
});

test('RPC functions reject absent or null required JSON containers and fields', () => {
  const saveBody = functionBody('save_scenario', 'grant execute on function public.save_scenario');
  const sessionBody = functionBody('record_simulation_session', 'grant execute on function public.record_simulation_session');
  assert.match(saveBody, /p_scenario is null or jsonb_typeof\(p_scenario\) is distinct from 'object'/);
  assert.match(saveBody, /jsonb_typeof\(p_scenario -> 'escenas'\) is distinct from 'array'/);
  assert.match(saveBody, /scene \? 'opciones' and jsonb_typeof\(scene -> 'opciones'\) is distinct from 'array'/);
  assert.match(sessionBody, /p_session is null or jsonb_typeof\(p_session\) is distinct from 'object'/);
  assert.match(sessionBody, /jsonb_typeof\(p_session -> 'decisions'\) is distinct from 'array'/);
  assert.match(sessionBody, /jsonb_typeof\(d -> 'esCorrecta'\) is distinct from 'boolean'/);
});

test('published child rows cannot be moved out of a published scenario to bypass immutability', () => {
  const triggerBody = functionBody('require_scenario_draft_for_child_changes', 'drop trigger if exists require_draft_scene_changes');
  assert.match(triggerBody, /s\.id=parent_id and s\.status='published'/);
  assert.match(triggerBody, /tg_op = 'UPDATE' and exists[\s\S]*s\.id=old\.scenario_id and s\.status='published'/);
});

test('direct PostgREST table permissions retain RLS and do not grant role updates', () => {
  assert.match(sql, /alter table public\.profiles enable row level security;/);
  assert.match(sql, /grant update \(status\) on public\.profiles to authenticated;/);
  assert.doesNotMatch(sql, /grant\s+update\s*\(\s*role\s*\)/i);
  for (const table of ['scenarios', 'scenario_scenes', 'scenario_options', 'simulation_sessions', 'simulation_decisions', 'simulation_results']) {
    assert.match(sql, new RegExp(`alter table public\\.${table} enable row level security;`));
    assert.match(sql, new RegExp(`grant select, insert, update, delete on public\\.[^;]*${table}`));
  }
  assert.match(sql, /create policy sessions_write_own[\s\S]*user_id = \(select auth\.uid\(\)\)/);
});
