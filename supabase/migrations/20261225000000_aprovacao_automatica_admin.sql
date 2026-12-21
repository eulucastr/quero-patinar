-- Quero Patinar: o que a administração cria já nasce aprovado.
-- Como aplicar: rode depois de 20261224000000_picos_e_moderacao.sql, colando no SQL Editor (uma única vez).

begin;

create function public.approve_admin_content() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.is_admin() then
    new.status = 'approved';
  end if;
  return new;
end;
$$;

create trigger groups_approve_admin
  before insert on public.groups
  for each row execute function public.approve_admin_content();

create trigger spots_approve_admin
  before insert on public.spots
  for each row execute function public.approve_admin_content();

-- Edições feitas por quem administra não voltam para a fila.
create or replace function public.review_group_again() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.status = 'approved' and not public.is_admin() and (
    new.name, new.city, new.description, new.logo_path, new.latitude, new.longitude
  ) is distinct from (
    old.name, old.city, old.description, old.logo_path, old.latitude, old.longitude
  ) then
    new.status = 'pending';
  end if;
  return new;
end;
$$;

-- O que a administração já tinha criado e ainda estava pendente.
update public.groups set status = 'approved'
  where status = 'pending' and created_by in (select user_id from public.admins);
update public.spots set status = 'approved'
  where status = 'pending' and created_by in (select user_id from public.admins);

commit;
