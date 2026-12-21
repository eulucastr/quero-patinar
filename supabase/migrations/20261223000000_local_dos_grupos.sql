-- Quero Patinar: local de cada grupo no mapa.
-- Como aplicar: rode depois de 20261222000000_grupos.sql, colando no SQL Editor (uma única vez).

begin;

-- Grupos antigos ficam sem local até a pessoa administradora marcar um.
alter table public.groups
  add column latitude double precision check (latitude between -90 and 90),
  add column longitude double precision check (longitude between -180 and 180),
  add constraint groups_location_pair check ((latitude is null) = (longitude is null));

grant insert (latitude, longitude) on public.groups to authenticated;
grant update (latitude, longitude) on public.groups to authenticated;

-- Todo grupo novo precisa de um local.
drop policy "Qualquer pessoa cria um grupo" on public.groups;
create policy "Qualquer pessoa cria um grupo" on public.groups
  for insert to authenticated with check (
    created_by = (select auth.uid()) and latitude is not null and longitude is not null
  );

commit;
