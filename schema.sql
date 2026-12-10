-- Leituras sem Fronteiras: esquema inicial
-- Execute no Supabase > SQL Editor depois de revisar.
-- RLS habilitado desde o início. Não inclua service_role key no frontend.

create extension if not exists pgcrypto;

create table if not exists public.editions (
  id uuid primary key default gen_random_uuid(),
  year integer not null unique,
  title text not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.works (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.editions(id) on delete cascade,
  title text not null,
  author text not null,
  publication_year integer,
  slug text not null,
  cover_url text,
  short_description text,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (edition_id, slug)
);

create table if not exists public.work_sections (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  section_type text not null,
  title text not null,
  body text not null default '',
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  updated_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  title text not null,
  url text not null,
  resource_type text not null default 'video',
  description text,
  status text not null default 'draft' check (status in ('draft','published')),
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  work_id uuid references public.works(id) on delete set null,
  prompt text not null,
  question_type text not null check (question_type in ('multiple_choice','discursive')),
  origin text not null default 'authored' check (origin in ('official','adapted','authored')),
  source_note text,
  explanation text,
  answer_key text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now()
);

create table if not exists public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  option_key text not null,
  option_text text not null,
  is_correct boolean not null default false,
  display_order integer not null default 0,
  unique(question_id, option_key)
);

create table if not exists public.simulados (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.editions(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now()
);

create table if not exists public.simulado_questions (
  simulado_id uuid not null references public.simulados(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  display_order integer not null default 0,
  primary key (simulado_id, question_id)
);

-- Perfis editoriais: o cadastro de usuários será feito por convite.
create table if not exists public.editor_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'editor' check (role in ('admin','editor')),
  created_at timestamptz not null default now()
);

-- Função auxiliar para verificar quem pode editar.
create or replace function public.can_edit_content()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.editor_profiles
    where user_id = auth.uid()
  );
$$;

alter table public.editions enable row level security;
alter table public.works enable row level security;
alter table public.work_sections enable row level security;
alter table public.resources enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.simulados enable row level security;
alter table public.simulado_questions enable row level security;
alter table public.editor_profiles enable row level security;

-- Leitura pública somente do conteúdo publicado.
create policy "public reads active editions" on public.editions
for select using (is_active = true or public.can_edit_content());

create policy "public reads published works" on public.works
for select using (status = 'published' or public.can_edit_content());

create policy "public reads published sections" on public.work_sections
for select using (status = 'published' or public.can_edit_content());

create policy "public reads published resources" on public.resources
for select using (status = 'published' or public.can_edit_content());

create policy "public reads published questions" on public.questions
for select using (status = 'published' or public.can_edit_content());

create policy "public reads options for published questions" on public.question_options
for select using (
  exists(select 1 from public.questions q where q.id = question_id and q.status = 'published')
  or public.can_edit_content()
);

create policy "public reads published simulados" on public.simulados
for select using (status = 'published' or public.can_edit_content());

create policy "public reads published simulado questions" on public.simulado_questions
for select using (
  exists(select 1 from public.simulados s where s.id = simulado_id and s.status = 'published')
  or public.can_edit_content()
);

create policy "editors read profiles" on public.editor_profiles
for select using (user_id = auth.uid() or public.can_edit_content());

-- Escrita somente para perfis explicitamente cadastrados.
create policy "editors manage editions" on public.editions
for all using (public.can_edit_content()) with check (public.can_edit_content());
create policy "editors manage works" on public.works
for all using (public.can_edit_content()) with check (public.can_edit_content());
create policy "editors manage sections" on public.work_sections
for all using (public.can_edit_content()) with check (public.can_edit_content());
create policy "editors manage resources" on public.resources
for all using (public.can_edit_content()) with check (public.can_edit_content());
create policy "editors manage questions" on public.questions
for all using (public.can_edit_content()) with check (public.can_edit_content());
create policy "editors manage options" on public.question_options
for all using (public.can_edit_content()) with check (public.can_edit_content());
create policy "editors manage simulados" on public.simulados
for all using (public.can_edit_content()) with check (public.can_edit_content());
create policy "editors manage simulado questions" on public.simulado_questions
for all using (public.can_edit_content()) with check (public.can_edit_content());

insert into public.editions(year, title, is_active)
values (2028, 'Vestibular FUVEST 2028', true)
on conflict (year) do update set title = excluded.title, is_active = excluded.is_active;

-- As obras serão cadastradas na próxima etapa pelo painel ou por importação revisada.
