-- Execute as a migration-capable role in a Supabase test project.
-- Temporary fixtures and all changes are rolled back.
begin;
select set_config('agro_test.owner',gen_random_uuid()::text,true),
       set_config('agro_test.member',gen_random_uuid()::text,true),
       set_config('agro_test.outsider',gen_random_uuid()::text,true);
insert into auth.users(id) values (current_setting('agro_test.owner')::uuid),
  (current_setting('agro_test.member')::uuid),(current_setting('agro_test.outsider')::uuid);
set local role authenticated;
select set_config('request.jwt.claim.sub',current_setting('agro_test.owner'),true);
with f as (insert into public.agro_farms(name) values ('Teste transacional') returning id)
select set_config('agro_test.farm',id::text,true) from f;
insert into public.agro_members values(current_setting('agro_test.farm')::uuid,current_setting('agro_test.member')::uuid);
insert into public.agro_machines(farm_id,code,category) values(current_setting('agro_test.farm')::uuid,'T1','Trator');
insert into public.agro_budgets values(current_setting('agro_test.farm')::uuid,'2026-12-01','Oficina',100);
select set_config('request.jwt.claim.sub',current_setting('agro_test.member'),true);
do $$
begin
  if (select count(*) from public.agro_machines where farm_id=current_setting('agro_test.farm')::uuid) <> 1
    or exists(select from public.agro_budgets where farm_id=current_setting('agro_test.farm')::uuid)
    then raise exception 'Acesso do integrante divergente'; end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('agro_test.outsider'),true);
do $$
begin
  if exists(select from public.agro_machines where farm_id=current_setting('agro_test.farm')::uuid)
    or exists(select from public.agro_farms where id=current_setting('agro_test.farm')::uuid)
    then raise exception 'Unidade visível a terceiro'; end if;
end $$;
select set_config('request.jwt.claim.sub',current_setting('agro_test.owner'),true);
delete from public.agro_members where farm_id=current_setting('agro_test.farm')::uuid and user_id=current_setting('agro_test.member')::uuid;
select set_config('request.jwt.claim.sub',current_setting('agro_test.member'),true);
do $$ begin
  if exists(select from public.agro_machines where farm_id=current_setting('agro_test.farm')::uuid)
    then raise exception 'Vínculo revogado ainda ativo'; end if;
end $$;
rollback;
