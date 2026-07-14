-- Kesäyrittäjyyskoulu – oppimisympäristön tietokanta
-- Aja tämä Supabase-projektin SQL-editorissa (Dashboard -> SQL Editor).

-- =========================================================
-- Profiilit: etunimi + sähköposti jokaiselle käyttäjälle
-- =========================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text,
  email text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Käyttäjä näkee oman profiilinsa"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Käyttäjä päivittää oman profiilinsa"
  on public.profiles for update
  using (auth.uid() = id);

-- Luo profiili automaattisesti rekisteröitymisen yhteydessä
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, first_name, email)
  values (new.id, new.raw_user_meta_data ->> 'first_name', new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =========================================================
-- Moduulien edistyminen: yksi rivi per käyttäjä + moduuli
-- =========================================================
create table public.module_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  module_id text not null, -- Sanity-dokumentin _id (esim. "module-1")
  completed_at timestamptz not null default now(),
  primary key (user_id, module_id)
);

alter table public.module_progress enable row level security;

create policy "Käyttäjä näkee oman edistymisensä"
  on public.module_progress for select
  using (auth.uid() = user_id);

create policy "Käyttäjä merkitsee omia suorituksiaan"
  on public.module_progress for insert
  with check (auth.uid() = user_id);

create policy "Käyttäjä voi poistaa omia suorituksiaan"
  on public.module_progress for delete
  using (auth.uid() = user_id);
