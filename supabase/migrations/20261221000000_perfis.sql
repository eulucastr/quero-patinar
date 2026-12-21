-- Quero Patinar: perfis de usuário.
-- Como aplicar: cole este arquivo inteiro no SQL Editor do Supabase e clique em Run (uma única vez).

begin;

-- Dados visíveis para qualquer pessoa logada.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.]{3,20}$'),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  city text not null check (char_length(btrim(city)) between 2 and 60),
  neighborhood text check (char_length(neighborhood) <= 60),
  skates text not null check (skates in ('inline', 'quad', 'ambos')),
  modalities text[] not null check (
    cardinality(modalities) >= 1
    and modalities <@ array[
      'passeio', 'street', 'park', 'slalom', 'velocidade', 'downhill',
      'danca', 'artistico', 'hockey', 'derby', 'outra'
    ]
  ),
  level text not null check (level in ('iniciante', 'intermediario', 'avancado')),
  bio text check (char_length(bio) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Dados que só a própria pessoa lê.
create table public.profiles_private (
  id uuid primary key references auth.users (id) on delete cascade,
  birth_date date not null check (birth_date >= date '1900-01-01'),
  gender text check (gender in ('mulher', 'homem', 'nao_binario', 'nao_informar')),
  show_age boolean not null default false,
  show_gender boolean not null default false
);

-- Idade mínima: 18 anos, pela data de hoje no Brasil.
create function public.check_minimum_age() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.birth_date > ((now() at time zone 'America/Sao_Paulo')::date - interval '18 years')::date then
    raise exception 'menor_de_idade';
  end if;
  return new;
end;
$$;

create trigger profiles_private_minimum_age
  before insert or update on public.profiles_private
  for each row execute function public.check_minimum_age();

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Regras de acesso.
alter table public.profiles enable row level security;
alter table public.profiles_private enable row level security;

revoke all on public.profiles, public.profiles_private from anon, authenticated;
grant select, insert, update on public.profiles, public.profiles_private to authenticated;

create policy "Perfis visíveis para quem está logado" on public.profiles
  for select to authenticated using (true);

-- Um perfil só pode ser criado depois que a data de nascimento passou pela checagem de idade.
create policy "Cada pessoa cria o próprio perfil" on public.profiles
  for insert to authenticated with check (
    id = (select auth.uid())
    and exists (select 1 from public.profiles_private p where p.id = (select auth.uid()))
  );

create policy "Cada pessoa edita o próprio perfil" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Cada pessoa lê os próprios dados privados" on public.profiles_private
  for select to authenticated using (id = (select auth.uid()));

create policy "Cada pessoa cria os próprios dados privados" on public.profiles_private
  for insert to authenticated with check (id = (select auth.uid()));

create policy "Cada pessoa edita os próprios dados privados" on public.profiles_private
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Grava as duas tabelas de uma vez: se uma falhar, nada é salvo.
create function public.save_profile(
  p_username text,
  p_name text,
  p_city text,
  p_neighborhood text,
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

  insert into public.profiles (id, username, name, city, neighborhood, skates, modalities, level, bio)
  values (auth.uid(), p_username, p_name, p_city, p_neighborhood, p_skates, p_modalities, p_level, p_bio)
  on conflict (id) do update set
    username = excluded.username,
    name = excluded.name,
    city = excluded.city,
    neighborhood = excluded.neighborhood,
    skates = excluded.skates,
    modalities = excluded.modalities,
    level = excluded.level,
    bio = excluded.bio;
end;
$$;

-- Idade e gênero de outra pessoa, apenas quando ela permite mostrar.
create function public.get_shared_details(p_user_id uuid)
returns table (age integer, gender text)
language sql stable security definer set search_path = '' as $$
  select
    case when p.show_age then
      extract(year from age((now() at time zone 'America/Sao_Paulo')::date, p.birth_date))::integer
    end,
    case when p.show_gender then p.gender end
  from public.profiles_private p
  where p.id = p_user_id;
$$;

revoke execute on function public.save_profile, public.get_shared_details from public, anon;
grant execute on function public.save_profile, public.get_shared_details to authenticated;

commit;
