-- Quero Patinar: picos, contas de administração e moderação.
-- Como aplicar: rode depois de 20261223000000_local_dos_grupos.sql, colando no SQL Editor (uma única vez).

begin;

-- 1. Administração. O app não tem acesso a esta tabela: só o SQL Editor adiciona alguém.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 2. Picos.
create table public.spots (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 3 and 60),
  description text check (char_length(description) <= 500),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  modalities text[] not null check (
    cardinality(modalities) >= 1
    and modalities <@ array[
      'passeio', 'street', 'park', 'slalom', 'velocidade', 'downhill',
      'danca', 'artistico', 'hockey', 'derby', 'outra'
    ]
  ),
  photo_path text check (char_length(photo_path) <= 200),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.spots enable row level security;
revoke all on public.spots from anon, authenticated;
grant select on public.spots to authenticated;
-- status e created_by ficam de fora: o app não consegue escolher.
grant insert (name, description, latitude, longitude, modalities, photo_path)
  on public.spots to authenticated;

create policy "Picos visíveis, menos os recusados" on public.spots
  for select to authenticated using (
    status <> 'rejected' or created_by = (select auth.uid()) or (select public.is_admin())
  );

create policy "Qualquer pessoa cria um pico" on public.spots
  for insert to authenticated with check (created_by = (select auth.uid()));

-- 3. Moderação dos grupos. Os que já existem entram como pendentes.
alter table public.groups
  add column status text not null default 'pending'
  check (status in ('pending', 'approved', 'rejected'));

drop policy "Grupos visíveis para quem está logado" on public.groups;
create policy "Grupos visíveis, menos os recusados" on public.groups
  for select to authenticated using (
    status <> 'rejected' or created_by = (select auth.uid()) or (select public.is_admin())
  );

-- A consulta aos grupos respeita a regra acima: não dá para entrar em um grupo recusado.
drop policy "Cada pessoa entra por conta própria" on public.group_members;
create policy "Cada pessoa entra por conta própria" on public.group_members
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.groups g where g.id = group_id)
  );

-- Editar um grupo aprovado faz ele voltar para a fila. Um recusado continua recusado.
create function public.review_group_again() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.status = 'approved' and (
    new.name, new.city, new.description, new.logo_path, new.latitude, new.longitude
  ) is distinct from (
    old.name, old.city, old.description, old.logo_path, old.latitude, old.longitude
  ) then
    new.status = 'pending';
  end if;
  return new;
end;
$$;

create trigger groups_review_again
  before update on public.groups
  for each row execute function public.review_group_again();

-- 4. Única forma de aprovar ou recusar.
create function public.set_review_status(p_kind text, p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'apenas_admin';
  end if;
  if p_kind = 'group' then
    update public.groups set status = p_status where id = p_id;
  elsif p_kind = 'spot' then
    update public.spots set status = p_status where id = p_id;
  else
    raise exception 'tipo_invalido';
  end if;
end;
$$;

revoke execute on function public.is_admin, public.set_review_status from public, anon;
grant execute on function public.is_admin, public.set_review_status to authenticated;

-- 5. Fotos dos picos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('spot-photos', 'spot-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Ver as próprias fotos de picos" on storage.objects
  for select to authenticated using (
    bucket_id = 'spot-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Enviar fotos de picos para a própria pasta" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'spot-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Apagar as próprias fotos de picos" on storage.objects
  for delete to authenticated using (
    bucket_id = 'spot-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );

commit;
