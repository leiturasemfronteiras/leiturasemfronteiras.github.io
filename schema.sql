
-- LEITURAS SEM FRONTEIRAS
-- Estrutura inicial do banco de dados
-- Versão revisada com proteção dos gabaritos

create extension if not exists pgcrypto;

-- 1. Edições do vestibular
create table if not exists public.editions (
  id uuid primary key default gen_random_uuid(),
  year integer not null unique,
  title text not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Obras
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
  status text not null default 'draft'
    check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (edition_id, slug)
);

-- 3. Seções das obras
create table if not exists public.work_sections (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  section_type text not null,
  title text not null,
  body text not null default '',
  display_order integer not null default 0,
  status text not null default 'draft'
    check (status in ('draft','published')),
  updated_at timestamptz not null default now()
);

-- 4. Materiais complementares
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  title text not null,
  url text not null,
  resource_type text not null default 'video',
  description text,
  status text not null default 'draft'
    check (status in ('draft','published')),
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Questões
-- Não armazenamos gabaritos nesta tabela pública.
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  work_id uuid references public.works(id) on delete set null,
  prompt text not null,
  question_type text not null
    check (question_type in ('multiple_choice','discursive')),
  origin text not null default 'authored'
    check (origin in ('official','adapted','authored')),
  source_note text,
  status text not null default 'draft'
    check (status in ('draft','published')),
  created_at timestamptz not null default now()
);

-- 6. Alternativas das questões
-- Sem a indicação pública de qual alternativa é correta.
create table if not exists public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  option_key text not null,
  option_text text not null,
  display_order integer not null default 0,
  unique(question_id, option_key)
);

-- 7. Gabaritos e explicações
-- Somente administradores poderão consultar esta tabela.
create table if not exists public.question_answers (
  question_id uuid primary key references public.questions(id) on delete cascade,
  answer_key text,
  explanation text
);

-- 8. Simulados
create table if not exists public.simulados (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.editions(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'draft'
    check (status in ('draft','published')),
  created_at timestamptz not null default now()
);

-- 9. Questões dos simulados
create table if not exists public.simulado_questions (
  simulado_id uuid not null references public.simulados(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  display_order integer not null default 0,
  primary key (simulado_id, question_id)
);

-- 10. Perfis administrativos
create table if not exists public.editor_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'admin'
    check (role in ('admin','editor')),
  created_at timestamptz not null default now()
);

-- 11. Função para verificar autorização administrativa
create or replace function public.can_edit_content()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.editor_profiles
    where user_id = (select auth.uid())
  );
$$;

-- 12. Ativar proteção RLS em todas as tabelas
alter table public.editions enable row level security;
alter table public.works enable row level security;
alter table public.work_sections enable row level security;
alter table public.resources enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.question_answers enable row level security;
alter table public.simulados enable row level security;
alter table public.simulado_questions enable row level security;
alter table public.editor_profiles enable row level security;

-- 13. Remover políticas anteriores, se existirem
drop policy if exists "public reads active editions" on public.editions;
drop policy if exists "public reads published works" on public.works;
drop policy if exists "public reads published sections" on public.work_sections;
drop policy if exists "public reads published resources" on public.resources;
drop policy if exists "public reads published questions" on public.questions;
drop policy if exists "public reads options for published questions" on public.question_options;
drop policy if exists "public reads published simulados" on public.simulados;
drop policy if exists "public reads published simulado questions" on public.simulado_questions;
drop policy if exists "editors read profiles" on public.editor_profiles;

drop policy if exists "editors manage editions" on public.editions;
drop policy if exists "editors manage works" on public.works;
drop policy if exists "editors manage sections" on public.work_sections;
drop policy if exists "editors manage resources" on public.resources;
drop policy if exists "editors manage questions" on public.questions;
drop policy if exists "editors manage options" on public.question_options;
drop policy if exists "editors manage answers" on public.question_answers;
drop policy if exists "editors manage simulados" on public.simulados;
drop policy if exists "editors manage simulado questions" on public.simulado_questions;

-- 14. Leitura pública: somente conteúdos publicados

create policy "public reads active editions"
on public.editions for select
using (is_active = true or public.can_edit_content());

create policy "public reads published works"
on public.works for select
using (status = 'published' or public.can_edit_content());

create policy "public reads published sections"
on public.work_sections for select
using (status = 'published' or public.can_edit_content());

create policy "public reads published resources"
on public.resources for select
using (status = 'published' or public.can_edit_content());

create policy "public reads published questions"
on public.questions for select
using (status = 'published' or public.can_edit_content());

create policy "public reads options for published questions"
on public.question_options for select
using (
  exists (
    select 1
    from public.questions q
    where q.id = question_id
    and q.status = 'published'
  )
  or public.can_edit_content()
);

create policy "public reads published simulados"
on public.simulados for select
using (status = 'published' or public.can_edit_content());

create policy "public reads published simulado questions"
on public.simulado_questions for select
using (
  exists (
    select 1
    from public.simulados s
    where s.id = simulado_id
    and s.status = 'published'
  )
  or public.can_edit_content()
);

-- Perfis: cada usuário pode consultar o próprio perfil;
-- administradores podem consultar os perfis da equipe.
create policy "editors read profiles"
on public.editor_profiles for select
using (user_id = (select auth.uid()) or public.can_edit_content());

-- 15. Escrita: somente administradores autorizados

create policy "editors manage editions"
on public.editions for all
using (public.can_edit_content())
with check (public.can_edit_content());

create policy "editors manage works"
on public.works for all
using (public.can_edit_content())
with check (public.can_edit_content());

create policy "editors manage sections"
on public.work_sections for all
using (public.can_edit_content())
with check (public.can_edit_content());

create policy "editors manage resources"
on public.resources for all
using (public.can_edit_content())
with check (public.can_edit_content());

create policy "editors manage questions"
on public.questions for all
using (public.can_edit_content())
with check (public.can_edit_content());

create policy "editors manage options"
on public.question_options for all
using (public.can_edit_content())
with check (public.can_edit_content());

create policy "editors manage answers"
on public.question_answers for all
using (public.can_edit_content())
with check (public.can_edit_content());

create policy "editors manage simulados"
on public.simulados for all
using (public.can_edit_content())
with check (public.can_edit_content());

create policy "editors manage simulado questions"
on public.simulado_questions for all
using (public.can_edit_content())
with check (public.can_edit_content());

-- 16. Cadastrar a edição FUVEST 2028
insert into public.editions (year, title, is_active)
values (2028, 'Vestibular FUVEST 2028', true)
on conflict (year) do update
set title = excluded.title,
    is_active = excluded.is_active;
