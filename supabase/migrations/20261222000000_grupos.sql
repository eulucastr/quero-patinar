-- Quero Patinar: remove o bairro do perfil e cria os grupos.
-- Como aplicar: rode depois de 20261221000000_perfis.sql, colando no SQL Editor (uma única vez).

begin;

-- 1. Perfil sem bairro. Apaga os bairros já salvos.
drop function public.save_profile(text, text, text, text, text, text[], text, text, date, text, boolean, boolean);

alter table public.profiles drop column neighborhood;

create function public.save_profile(
  p_username text,
  p_name text,
  p_city text,
  p_skates text,
  p_modalities text[],
  p_level text,
  p_bio text,
  p_birth_date date,
  p_gender text,
  p_show_age boolean,
  p_show_gender boolean
) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.profiles_private (id, birth_date, gender, show_age, show_gender)
  values (auth.uid(), p_birth_date, p_gender, p_show_age, p_show_gender)
  on conflict (id) do update set
    birth_date = excluded.birth_date,
    gender = excluded.gender,
    show_age = excluded.show_age,
    show_gender = excluded.show_gender;

  insert into public.profiles (id, username, name, city, skates, modalities, level, bio)
  values (auth.uid(), p_username, p_name, p_city, p_skates, p_modalities, p_level, p_bio)
  on conflict (id) do update set
    username = excluded.username,
    name = excluded.name,
    city = excluded.city,
    skates = excluded.skates,
    modalities = excluded.modalities,
    level = excluded.level,
    bio = excluded.bio;
end;
$$;

revoke execute on function public.save_profile from public, anon;
grant execute on function public.save_profile to authenticated;

-- 2. Grupos. Quem cria é a pessoa administradora.
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 3 and 60),
  city text not null check (char_length(btrim(city)) between 2 and 60),
  description text check (char_length(description) <= 500),
  logo_path text check (char_length(logo_path) <= 200),
  -- Se a conta for apagada, o grupo continua existindo, sem administração.
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index groups_name_city_key on public.groups (lower(btrim(name)), lower(btrim(city)));

create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index group_members_user_idx on public.group_members (user_id);

create trigger groups_updated_at
  before update on public.groups
  for each row execute function public.set_updated_at();

-- security definer: o app só pode informar group_id; aqui o banco informa também a pessoa.
create function public.add_group_creator() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.group_members (group_id, user_id) values (new.id, new.created_by);
  return new;
end;
$$;

create trigger groups_add_creator
  after insert on public.groups
  for each row execute function public.add_group_creator();

alter table public.groups enable row level security;
alter table public.group_members enable row level security;

revoke all on public.groups, public.group_members from anon, authenticated;
grant select, delete on public.groups to authenticated;
grant insert (name, city, description, logo_path) on public.groups to authenticated;
grant update (name, city, description, logo_path) on public.groups to authenticated;
grant select, delete on public.group_members to authenticated;
grant insert (group_id) on public.group_members to authenticated;

create policy "Grupos visíveis para quem está logado" on public.groups
  for select to authenticated using (true);

create policy "Qualquer pessoa cria um grupo" on public.groups
  for insert to authenticated with check (created_by = (select auth.uid()));

create policy "Só quem criou edita o grupo" on public.groups
  for update to authenticated
  using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));

create policy "Só quem criou apaga o grupo" on public.groups
  for delete to authenticated using (created_by = (select auth.uid()));

create policy "Participantes visíveis para quem está logado" on public.group_members
  for select to authenticated using (true);

create policy "Cada pessoa entra por conta própria" on public.group_members
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "Cada pessoa sai por conta própria, menos quem criou" on public.group_members
  for delete to authenticated using (
    user_id = (select auth.uid())
    and not exists (
      select 1 from public.groups g
      where g.id = group_id and g.created_by = (select auth.uid())
    )
  );

-- 3. Armazenamento dos logos: leitura pública, cada pessoa envia só para a própria pasta.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('group-logos', 'group-logos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Ver os próprios logos" on storage.objects
  for select to authenticated using (
    bucket_id = 'group-logos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Enviar logos para a própria pasta" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'group-logos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Apagar os próprios logos" on storage.objects
  for delete to authenticated using (
    bucket_id = 'group-logos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );

commit;
