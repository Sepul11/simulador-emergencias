-- Initial additive schema for the Emergency Simulator.
-- Review the target Supabase project before applying. No existing objects are dropped.
-- Execute this file as one script so any error rolls back the full migration.
begin;
create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum ('administrator', 'facilitator');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.account_status as enum ('pending', 'active', 'disabled');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.scenario_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.simulation_outcome as enum ('excelente', 'aceptable', 'critico');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  role public.app_role not null default 'facilitator',
  status public.account_status not null default 'pending',
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  description text not null default '',
  icon text not null default '⚡',
  color text not null default '#6366f1',
  color_bg text not null default 'rgba(99,102,241,0.1)',
  color_border text not null default 'rgba(99,102,241,0.25)',
  duration text not null default '~15 min',
  status public.scenario_status not null default 'draft',
  first_scene_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.scenario_scenes (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.scenarios(id) on delete cascade,
  position integer not null check (position > 0),
  title text not null default '',
  situation text not null,
  question text,
  is_final boolean not null default false,
  final_result public.simulation_outcome not null default 'aceptable',
  final_message text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (scenario_id, position),
  unique (scenario_id, id)
);
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'scenarios_first_scene_fk' and conrelid = 'public.scenarios'::regclass) then
    alter table public.scenarios add constraint scenarios_first_scene_fk foreign key (id, first_scene_id) references public.scenario_scenes(scenario_id, id) deferrable initially deferred;
  end if;
end $$;
create table if not exists public.scenario_options (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.scenarios(id) on delete cascade,
  scene_id uuid not null references public.scenario_scenes(id) on delete cascade,
  position integer not null check (position > 0),
  text text not null default '',
  next_scene_id uuid references public.scenario_scenes(id) on delete set null,
  is_correct boolean not null default false,
  feedback text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (scene_id, position),
  foreign key (scenario_id, scene_id) references public.scenario_scenes(scenario_id, id) on delete cascade
);
create table if not exists public.simulation_sessions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  scenario_id uuid references public.scenarios(id) on delete set null,
  scenario_type text not null,
  scenario_name text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, client_id)
);
create table if not exists public.simulation_decisions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.simulation_sessions(id) on delete cascade,
  position integer not null check (position > 0),
  scene_id uuid references public.scenario_scenes(id) on delete set null,
  option_id uuid references public.scenario_options(id) on delete set null,
  scene_title text not null,
  option_text text not null,
  is_correct boolean not null,
  feedback text not null default '',
  created_at timestamptz not null default now(),
  unique (session_id, position)
);
create table if not exists public.simulation_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.simulation_sessions(id) on delete cascade,
  outcome public.simulation_outcome not null,
  total_decisions integer not null check (total_decisions >= 0),
  correct_decisions integer not null check (correct_decisions between 0 and total_decisions),
  created_at timestamptz not null default now()
);

create index if not exists scenarios_owner_updated_idx on public.scenarios(owner_id, updated_at desc);
create index if not exists scenarios_status_idx on public.scenarios(status);
create index if not exists scenario_scenes_scenario_position_idx on public.scenario_scenes(scenario_id, position);
create index if not exists scenario_options_scene_position_idx on public.scenario_options(scene_id, position);
create index if not exists scenario_options_scenario_idx on public.scenario_options(scenario_id);
create index if not exists scenario_options_next_scene_idx on public.scenario_options(next_scene_id);
create index if not exists simulation_sessions_user_created_idx on public.simulation_sessions(user_id, created_at desc);
create index if not exists simulation_decisions_session_position_idx on public.simulation_decisions(session_id, position);

create or replace function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['profiles','scenarios','scenario_scenes','scenario_options'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

create or replace function public.create_profile_for_auth_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, email, role, status, display_name)
  values (new.id, coalesce(new.email,''), 'facilitator', 'pending', nullif(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users for each row execute function public.create_profile_for_auth_user();
create or replace function public.sync_auth_profile_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin update public.profiles set email=coalesce(new.email,'') where id=new.id; return new; end $$;
drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated after update of email on auth.users for each row execute function public.sync_auth_profile_email();
insert into public.profiles(id, role, status)
select u.id, 'facilitator', 'pending' from auth.users u
on conflict (id) do nothing;
update public.profiles p set email=coalesce(u.email,'') from auth.users u where u.id=p.id and p.email='';

create or replace function public.is_active_user() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.status = 'active')
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.status = 'active' and p.role = 'administrator')
$$;

create or replace function public.validate_published_scenario() returns trigger
language plpgsql set search_path = '' as $$
declare total_scenes integer; reachable_scenes integer; processed integer := 0; idx integer; target_idx integer; progressed boolean; node_ids uuid[] := array[]::uuid[]; indegrees integer[] := array[]::integer[]; scene_row record; target uuid;
begin
  if new.status <> 'published' then return new; end if;
  if new.color !~ '^#[0-9A-Fa-f]{6}$' or (new.color_bg !~ '^#[0-9A-Fa-f]{6}$' and new.color_bg !~ '^rgba\([0-9]{1,3},[0-9]{1,3},[0-9]{1,3},(0(\.[0-9]+)?|1(\.0+)?)\)$') or (new.color_border !~ '^#[0-9A-Fa-f]{6}$' and new.color_border !~ '^rgba\([0-9]{1,3},[0-9]{1,3},[0-9]{1,3},(0(\.[0-9]+)?|1(\.0+)?)\)$') then
    raise exception 'Los colores del escenario no tienen un formato permitido';
  end if;
  select count(*) into total_scenes from public.scenario_scenes where scenario_id = new.id;
  if total_scenes = 0 or new.first_scene_id is null then raise exception 'El escenario publicado requiere escenas y una primera escena'; end if;
  if not exists (select 1 from public.scenario_scenes where scenario_id = new.id and id = new.first_scene_id) then raise exception 'La primera escena no pertenece al escenario'; end if;
  if exists (select 1 from public.scenario_scenes c where c.scenario_id = new.id and (trim(c.title) = '' or trim(c.situation) = '' or (not c.is_final and (trim(coalesce(c.question,'')) = '' or not exists (select 1 from public.scenario_options o where o.scene_id = c.id))) or (c.is_final and exists (select 1 from public.scenario_options o where o.scene_id = c.id)))) then
    raise exception 'Completa las escenas y opciones antes de publicar';
  end if;
  if exists (select 1 from public.scenario_options o join public.scenario_scenes c on c.id=o.scene_id where c.scenario_id=new.id and (trim(o.text)='' or (not c.is_final and o.next_scene_id is null))) then
    raise exception 'Cada opción debe tener texto y una escena de destino';
  end if;
  if exists (select 1 from public.scenario_options o join public.scenario_scenes c on c.id=o.scene_id where c.scenario_id=new.id group by o.scene_id having count(*) > 3) then raise exception 'Una escena no puede tener más de tres opciones'; end if;
  for scene_row in select c.id from public.scenario_scenes c where c.scenario_id=new.id loop
    node_ids := array_append(node_ids, scene_row.id);
    indegrees := array_append(indegrees, (select count(*)::integer from public.scenario_options o where o.next_scene_id=scene_row.id));
  end loop;
  loop
    progressed := false;
    for idx in 1..total_scenes loop
      if indegrees[idx] = 0 then
        indegrees[idx] := -1;
        processed := processed + 1;
        progressed := true;
        for target in select o.next_scene_id from public.scenario_options o where o.scene_id=node_ids[idx] and o.next_scene_id is not null loop
          target_idx := array_position(node_ids, target);
          if target_idx is not null and indegrees[target_idx] > 0 then indegrees[target_idx] := indegrees[target_idx] - 1; end if;
        end loop;
      end if;
    end loop;
    exit when not progressed;
  end loop;
  if processed <> total_scenes then raise exception 'El escenario publicado no puede contener ciclos'; end if;
  with recursive reachable(id) as (
    select new.first_scene_id
    union
    select o.next_scene_id from reachable r join public.scenario_options o on o.scene_id=r.id where o.next_scene_id is not null
  ) select count(distinct id) into reachable_scenes from reachable;
  if reachable_scenes <> total_scenes then raise exception 'Todas las escenas deben ser alcanzables desde la primera escena'; end if;
  return new;
end $$;
create or replace function public.validate_option_destination() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.next_scene_id is not null and not exists (select 1 from public.scenario_scenes c where c.id=new.next_scene_id and c.scenario_id=new.scenario_id) then
    raise exception 'La escena destino debe pertenecer al mismo escenario';
  end if;
  return new;
end $$;
drop trigger if exists validate_option_destination on public.scenario_options;
create trigger validate_option_destination before insert or update of scenario_id, next_scene_id on public.scenario_options for each row execute function public.validate_option_destination();
create or replace function public.require_scenario_draft_for_child_changes() returns trigger
language plpgsql set search_path = '' as $$
declare parent_id uuid;
begin
  parent_id := case when tg_op = 'DELETE' then old.scenario_id else new.scenario_id end;
  if exists (select 1 from public.scenarios s where s.id=parent_id and s.status='published')
     or (tg_op = 'UPDATE' and exists (select 1 from public.scenarios s where s.id=old.scenario_id and s.status='published')) then
    raise exception 'Despublica el escenario antes de modificar escenas u opciones';
  end if;
  if tg_op = 'DELETE' then return old; else return new; end if;
end $$;
drop trigger if exists require_draft_scene_changes on public.scenario_scenes;
create trigger require_draft_scene_changes before insert or update or delete on public.scenario_scenes for each row execute function public.require_scenario_draft_for_child_changes();
drop trigger if exists require_draft_option_changes on public.scenario_options;
create trigger require_draft_option_changes before insert or update or delete on public.scenario_options for each row execute function public.require_scenario_draft_for_child_changes();
drop trigger if exists validate_published_scenario on public.scenarios;
create trigger validate_published_scenario before insert or update of status, first_scene_id on public.scenarios for each row execute function public.validate_published_scenario();

alter table public.profiles enable row level security;
alter table public.scenarios enable row level security;
alter table public.scenario_scenes enable row level security;
alter table public.scenario_options enable row level security;
alter table public.simulation_sessions enable row level security;
alter table public.simulation_decisions enable row level security;
alter table public.simulation_results enable row level security;

drop policy if exists profiles_read_self_or_admin on public.profiles;
create policy profiles_read_self_or_admin on public.profiles for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update on public.profiles for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (status) on public.profiles to authenticated;

drop policy if exists scenarios_read_available on public.scenarios;
create policy scenarios_read_available on public.scenarios for select to authenticated using ((select public.is_active_user()) and (owner_id = (select auth.uid()) or status = 'published' or (select public.is_admin())));
drop policy if exists scenarios_insert_owner on public.scenarios;
create policy scenarios_insert_owner on public.scenarios for insert to authenticated with check ((select public.is_active_user()) and owner_id = (select auth.uid()));
drop policy if exists scenarios_update_owner_admin on public.scenarios;
create policy scenarios_update_owner_admin on public.scenarios for update to authenticated using ((select public.is_active_user()) and (owner_id = (select auth.uid()) or (select public.is_admin()))) with check ((select public.is_active_user()) and (owner_id = (select auth.uid()) or (select public.is_admin())));
drop policy if exists scenarios_delete_owner_admin on public.scenarios;
create policy scenarios_delete_owner_admin on public.scenarios for delete to authenticated using ((select public.is_active_user()) and (owner_id = (select auth.uid()) or (select public.is_admin())));

drop policy if exists scenes_read_parent on public.scenario_scenes;
create policy scenes_read_parent on public.scenario_scenes for select to authenticated using (exists (select 1 from public.scenarios s where s.id = scenario_id));
drop policy if exists scenes_write_parent on public.scenario_scenes;
create policy scenes_write_parent on public.scenario_scenes for all to authenticated using (exists (select 1 from public.scenarios s where s.id = scenario_id and (s.owner_id = (select auth.uid()) or (select public.is_admin())) and (select public.is_active_user()))) with check (exists (select 1 from public.scenarios s where s.id = scenario_id and (s.owner_id = (select auth.uid()) or (select public.is_admin())) and (select public.is_active_user())));
drop policy if exists options_read_parent on public.scenario_options;
create policy options_read_parent on public.scenario_options for select to authenticated using (exists (select 1 from public.scenario_scenes c join public.scenarios s on s.id = c.scenario_id where c.id = scene_id));
drop policy if exists options_write_parent on public.scenario_options;
create policy options_write_parent on public.scenario_options for all to authenticated using (exists (select 1 from public.scenario_scenes c join public.scenarios s on s.id = c.scenario_id where c.id = scene_id and (s.owner_id = (select auth.uid()) or (select public.is_admin())) and (select public.is_active_user()))) with check (exists (select 1 from public.scenario_scenes c join public.scenarios s on s.id = c.scenario_id where c.id = scene_id and (s.owner_id = (select auth.uid()) or (select public.is_admin())) and (select public.is_active_user())));

drop policy if exists sessions_read_own_admin on public.simulation_sessions;
create policy sessions_read_own_admin on public.simulation_sessions for select to authenticated using ((select public.is_active_user()) and (user_id = (select auth.uid()) or (select public.is_admin())));
drop policy if exists sessions_write_own on public.simulation_sessions;
create policy sessions_write_own on public.simulation_sessions for all to authenticated using ((user_id = (select auth.uid()) or (select public.is_admin())) and (select public.is_active_user())) with check (user_id = (select auth.uid()) and (select public.is_active_user()) and (scenario_id is null or exists (select 1 from public.scenarios sc where sc.id=scenario_id and (sc.owner_id=(select auth.uid()) or sc.status='published' or (select public.is_admin())))));
drop policy if exists decisions_read_parent on public.simulation_decisions;
create policy decisions_read_parent on public.simulation_decisions for select to authenticated using (exists (select 1 from public.simulation_sessions s where s.id = session_id and (s.user_id = (select auth.uid()) or (select public.is_admin()))));
drop policy if exists decisions_write_parent on public.simulation_decisions;
create policy decisions_write_parent on public.simulation_decisions for all to authenticated using (exists (select 1 from public.simulation_sessions s where s.id = session_id and s.user_id = (select auth.uid()) and (select public.is_active_user()))) with check (exists (select 1 from public.simulation_sessions s where s.id = session_id and s.user_id = (select auth.uid()) and (select public.is_active_user())));
drop policy if exists results_read_parent on public.simulation_results;
create policy results_read_parent on public.simulation_results for select to authenticated using (exists (select 1 from public.simulation_sessions s where s.id = session_id and (s.user_id = (select auth.uid()) or (select public.is_admin()))));
drop policy if exists results_write_parent on public.simulation_results;
create policy results_write_parent on public.simulation_results for all to authenticated using (exists (select 1 from public.simulation_sessions s where s.id = session_id and s.user_id = (select auth.uid()) and (select public.is_active_user()))) with check (exists (select 1 from public.simulation_sessions s where s.id = session_id and s.user_id = (select auth.uid()) and (select public.is_active_user())));

grant select, insert, update, delete on public.scenarios, public.scenario_scenes, public.scenario_options to authenticated;
grant select, insert, update, delete on public.simulation_sessions, public.simulation_decisions, public.simulation_results to authenticated;
revoke all on public.scenarios, public.scenario_scenes, public.scenario_options, public.simulation_sessions, public.simulation_decisions, public.simulation_results from anon;
grant usage on schema public to authenticated;

create or replace function public.save_scenario(p_scenario jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare sid uuid := coalesce(nullif(p_scenario ->> 'id','')::uuid, gen_random_uuid()); owner uuid; scene jsonb; opt jsonb; scene_id uuid; n integer := 0; m integer;
begin
  if p_scenario is null or jsonb_typeof(p_scenario) is distinct from 'object' then raise exception 'El escenario debe ser un objeto JSON'; end if;
  if not public.is_active_user() then raise exception 'Cuenta no autorizada'; end if;
  if jsonb_typeof(p_scenario -> 'escenas') is distinct from 'array' then raise exception 'Las escenas deben ser una lista JSON'; end if;
  if jsonb_array_length(p_scenario -> 'escenas') > 100 then raise exception 'Número de escenas inválido'; end if;
  if nullif(trim(p_scenario ->> 'nombre'), '') is null then raise exception 'El escenario requiere un nombre'; end if;
  if p_scenario ->> 'estado' is null or p_scenario ->> 'estado' not in ('borrador','publicado','draft','published') then raise exception 'Estado de escenario inválido'; end if;
  for scene in select value from jsonb_array_elements(p_scenario -> 'escenas') loop
    if jsonb_typeof(scene) is distinct from 'object' or coalesce(scene ->> 'id','') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then raise exception 'Escena inválida'; end if;
    if scene ? 'opciones' and jsonb_typeof(scene -> 'opciones') is distinct from 'array' then raise exception 'Las opciones deben ser una lista JSON'; end if;
    if jsonb_typeof(scene -> 'opciones') = 'array' then
      for opt in select value from jsonb_array_elements(scene -> 'opciones') loop
        if jsonb_typeof(opt) is distinct from 'object' or coalesce(opt ->> 'id','') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then raise exception 'Opción inválida'; end if;
      end loop;
    end if;
  end loop;
  select owner_id into owner from public.scenarios where id = sid;
  if owner is null then
    insert into public.scenarios(id, owner_id, name, description, icon, color, color_bg, color_border, duration, status)
    values (sid, auth.uid(), trim(p_scenario ->> 'nombre'), coalesce(p_scenario ->> 'descripcion',''), coalesce(p_scenario ->> 'icon','⚡'), coalesce(p_scenario ->> 'color','#6366f1'), coalesce(p_scenario ->> 'colorBg','rgba(99,102,241,0.1)'), coalesce(p_scenario ->> 'colorBorder','rgba(99,102,241,0.25)'), coalesce(p_scenario ->> 'duracion','~15 min'), 'draft');
  elsif owner <> auth.uid() and not public.is_admin() then raise exception 'No tienes permiso para editar este escenario';
  else
    update public.scenarios set name=trim(p_scenario ->> 'nombre'), description=coalesce(p_scenario ->> 'descripcion',''), icon=coalesce(p_scenario ->> 'icon','⚡'), color=coalesce(p_scenario ->> 'color','#6366f1'), color_bg=coalesce(p_scenario ->> 'colorBg','rgba(99,102,241,0.1)'), color_border=coalesce(p_scenario ->> 'colorBorder','rgba(99,102,241,0.25)'), duration=coalesce(p_scenario ->> 'duracion','~15 min'), status='draft' where id=sid;
  end if;
  delete from public.scenario_scenes where scenario_id=sid;
  for scene in select value from jsonb_array_elements(p_scenario -> 'escenas') loop
    n := n + 1;
    scene_id := (scene ->> 'id')::uuid;
    insert into public.scenario_scenes(id, scenario_id, position, title, situation, question, is_final, final_result, final_message)
    values (scene_id, sid, coalesce(nullif(scene ->> 'paso','')::integer,n), trim(scene ->> 'titulo'), coalesce(scene ->> 'situacion',''), nullif(scene ->> 'pregunta',''), coalesce((scene ->> 'esFin')::boolean,false), coalesce(scene ->> 'resultadoFin','aceptable')::public.simulation_outcome, coalesce(scene ->> 'mensajeFin',''));
  end loop;
  -- Insert options only after every target scene exists.
  for scene in select value from jsonb_array_elements(p_scenario -> 'escenas') loop
    scene_id := (scene ->> 'id')::uuid;
    m := 0;
    for opt in select value from jsonb_array_elements(coalesce(scene -> 'opciones','[]'::jsonb)) loop
      m := m + 1;
      insert into public.scenario_options(id, scenario_id, scene_id, position, text, next_scene_id, is_correct, feedback)
      values ((opt ->> 'id')::uuid, sid, scene_id, m, coalesce(trim(opt ->> 'texto'),''), nullif(opt ->> 'siguienteEscenaId','')::uuid, coalesce((opt ->> 'esCorrecta')::boolean,false), coalesce(opt ->> 'feedback',''));
    end loop;
  end loop;
  update public.scenarios set first_scene_id=nullif(p_scenario ->> 'primeraEscenaId','')::uuid where id=sid;
  update public.scenarios set status=case p_scenario ->> 'estado'
    when 'publicado' then 'published'::public.scenario_status
    when 'published' then 'published'::public.scenario_status
    else 'draft'::public.scenario_status
  end where id=sid;
  return sid;
end $$;
grant execute on function public.save_scenario(jsonb) to authenticated;
revoke all on function public.save_scenario(jsonb) from public, anon;

create or replace function public.record_simulation_session(p_session jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare sid uuid := gen_random_uuid(); existing_sid uuid; client_sid uuid; d jsonb; n integer := 0; correct_count integer := 0; outcome public.simulation_outcome; inserted_rows integer;
begin
  if p_session is null or jsonb_typeof(p_session) is distinct from 'object' then raise exception 'Payload de sesión inválido'; end if;
  if not public.is_active_user() then raise exception 'Cuenta no autorizada'; end if;
  if jsonb_typeof(p_session -> 'decisions') is distinct from 'array' then raise exception 'Las decisiones deben ser una lista JSON'; end if;
  if jsonb_array_length(p_session -> 'decisions') > 200 then raise exception 'Número de decisiones inválido'; end if;
  if nullif(p_session ->> 'sessionId','') is null or (p_session ->> 'sessionId') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then raise exception 'UUID de sesión inválido'; end if;
  if nullif(trim(p_session ->> 'scenarioType'),'') is null
     or nullif(trim(p_session ->> 'scenarioName'),'') is null
     or p_session ->> 'outcome' is null
     or p_session ->> 'outcome' not in ('excelente','aceptable','critico') then raise exception 'Campos de sesión inválidos'; end if;
  for d in select value from jsonb_array_elements(p_session -> 'decisions') loop
    if jsonb_typeof(d) is distinct from 'object' or jsonb_typeof(d -> 'esCorrecta') is distinct from 'boolean' or jsonb_typeof(d -> 'opcionTexto') is distinct from 'string' then raise exception 'Decisión inválida'; end if;
  end loop;
  client_sid := (p_session ->> 'sessionId')::uuid;
  select s.id into existing_sid from public.simulation_sessions s where s.user_id=auth.uid() and s.client_id=client_sid;
  if found then return existing_sid; end if;
  outcome := (p_session ->> 'outcome')::public.simulation_outcome;
  insert into public.simulation_sessions(id,client_id,user_id,scenario_id,scenario_type,scenario_name,started_at,finished_at)
  values (sid,client_sid,auth.uid(),nullif(p_session ->> 'scenarioId','')::uuid,p_session ->> 'scenarioType',p_session ->> 'scenarioName',coalesce(nullif(p_session ->> 'startedAt','')::timestamptz,now()),now())
  on conflict (user_id,client_id) do nothing;
  get diagnostics inserted_rows = row_count;
  if inserted_rows = 0 then
    -- The unique key resolves concurrent requests; return the row inserted by the winner.
    select s.id into sid from public.simulation_sessions s where s.user_id=auth.uid() and s.client_id=client_sid;
    return sid;
  end if;
  for d in select value from jsonb_array_elements(coalesce(p_session -> 'decisions','[]'::jsonb)) loop
    n := n + 1;
    if coalesce((d ->> 'esCorrecta')::boolean,false) then correct_count := correct_count + 1; end if;
    insert into public.simulation_decisions(session_id,position,scene_id,option_id,scene_title,option_text,is_correct,feedback)
    values (sid,n,case when d ->> 'escenaId' ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then (d ->> 'escenaId')::uuid else null end,case when d ->> 'opcionId' ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then (d ->> 'opcionId')::uuid else null end,coalesce(d ->> 'situacionTitulo',''),coalesce(d ->> 'opcionTexto',''),coalesce((d ->> 'esCorrecta')::boolean,false),coalesce(d ->> 'feedback',''));
  end loop;
  insert into public.simulation_results(session_id,outcome,total_decisions,correct_decisions) values (sid,outcome,n,correct_count);
  return sid;
end $$;
grant execute on function public.record_simulation_session(jsonb) to authenticated;
revoke all on function public.record_simulation_session(jsonb) from public, anon;
revoke all on function public.is_active_user() from public, anon;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_active_user() to authenticated;
grant execute on function public.is_admin() to authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.create_profile_for_auth_user() from public, anon, authenticated;
revoke all on function public.sync_auth_profile_email() from public, anon, authenticated;
revoke all on function public.validate_published_scenario() from public, anon, authenticated;
revoke all on function public.validate_option_destination() from public, anon, authenticated;
revoke all on function public.require_scenario_draft_for_child_changes() from public, anon, authenticated;

commit;
