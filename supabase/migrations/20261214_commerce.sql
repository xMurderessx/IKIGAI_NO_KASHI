-- Ejecutar tras schema.sql y 20261214_profiles.sql, solo en ikigai-no-kashi.
begin;
-- El flujo legado descontaba inventario. Esta tienda solo admite pedidos de prueba.
-- Conservamos la función para revisión administrativa, sin acceso desde el navegador.
do $$begin
 if to_regprocedure('public.place_test_order(uuid,jsonb,jsonb)') is not null then
  revoke all on function public.place_test_order(uuid,jsonb,jsonb) from public,anon,authenticated;
 end if;
end$$;
grant usage on schema public to anon,authenticated;
grant select on public.categories,public.genres,public.products,public.product_genres,public.inventory to anon,authenticated;
revoke all on public.orders,public.order_items from anon,authenticated;
grant select on public.orders,public.order_items to authenticated;
alter table public.products add column if not exists catalog_index smallint;
create unique index if not exists products_catalog_index_unique on public.products(catalog_index) where catalog_index is not null;
create table if not exists public.cart_items(user_id uuid not null references auth.users(id) on delete cascade,catalog_index smallint not null check(catalog_index between 0 and 28),quantity smallint not null check(quantity between 1 and 99),updated_at timestamptz not null default now(),primary key(user_id,catalog_index));
alter table public.cart_items enable row level security;
do $$begin if not exists(select 1 from pg_policies where schemaname='public' and tablename='cart_items' and policyname='ikigai_cart_guard') then
 create policy ikigai_cart_guard on public.cart_items as restrictive for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
 create policy ikigai_cart_own on public.cart_items for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
 create policy ikigai_cart_anonymous_guard on public.cart_items as restrictive for all to anon using(false) with check(false);
end if;end$$;
revoke all on public.cart_items from anon;grant select,insert,update,delete on public.cart_items to authenticated;
create or replace function public.ikigai_replace_cart(p_items jsonb,p_owner uuid) returns void language plpgsql security invoker set search_path='' as $$
declare v_uid uuid:=auth.uid();v_item jsonb;v_index integer;v_qty integer;
begin
 if v_uid is null or v_uid is distinct from p_owner then raise exception 'Inicia sesión';end if;
 if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items)>29 then raise exception 'Carrito inválido';end if;
 perform pg_advisory_xact_lock(hashtextextended(v_uid::text||'-cart',0));
 delete from public.cart_items where user_id=v_uid;
 for v_item in select value from jsonb_array_elements(p_items) loop
  if (v_item->>'index') !~ '^([0-9]|1[0-9]|2[0-8])$' or (v_item->>'quantity') !~ '^[1-9][0-9]?$' then raise exception 'Cantidad inválida';end if;
  v_index:=(v_item->>'index')::integer;v_qty:=(v_item->>'quantity')::integer;
  if v_index is null or v_qty is null then raise exception 'Faltan datos';end if;
  insert into public.cart_items(user_id,catalog_index,quantity) values(v_uid,v_index,v_qty);
 end loop;
end$$;
revoke all on function public.ikigai_replace_cart(jsonb,uuid) from public,anon;grant execute on function public.ikigai_replace_cart(jsonb,uuid) to authenticated;
-- Pedidos explícitamente DE PRUEBA. Total calculado en el servidor y reintentos idempotentes.
-- No procesa pagos ni modifica el inventario real.
create or replace function public.ikigai_record_demo_order(p_request uuid,p_items jsonb,p_customer jsonb,p_owner uuid,p_expected_total numeric) returns uuid language plpgsql security definer set search_path='' as $$
declare v_uid uuid:=auth.uid();v_order uuid;v_item jsonb;v_product public.products%rowtype;v_qty integer;v_total numeric(12,2):=0;v_saved_total numeric(12,2);
begin
 if v_uid is null or p_request is null or v_uid is distinct from p_owner then raise exception 'Inicia sesión';end if;
 perform pg_advisory_xact_lock(hashtextextended(v_uid::text,0));
 select id,total into v_order,v_saved_total from public.orders where user_id=v_uid and request_id=p_request;if found then if v_saved_total is distinct from p_expected_total then raise exception 'El importe del pedido cambió';end if;return v_order;end if;
 if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 29 then raise exception 'Carrito inválido';end if;
 if char_length(trim(coalesce(p_customer->>'name',''))) not between 1 and 200 or char_length(trim(coalesce(p_customer->>'phone',''))) not between 1 and 200 or char_length(trim(coalesce(p_customer->>'address',''))) not between 1 and 200 then raise exception 'Completa tus datos';end if;
 insert into public.orders(user_id,request_id,total,customer,payment_method,status) values(v_uid,p_request,0,jsonb_build_object('name',p_customer->>'name','phone',p_customer->>'phone','address',p_customer->>'address'),'test','test') returning id into v_order;
 for v_item in select value from jsonb_array_elements(p_items) loop
  if (v_item->>'index') !~ '^([0-9]|1[0-9]|2[0-8])$' or (v_item->>'quantity') !~ '^[1-9][0-9]?$' then raise exception 'Cantidad inválida';end if;
  v_qty:=(v_item->>'quantity')::integer;if v_qty is null then raise exception 'Falta cantidad';end if;
  select * into strict v_product from public.products where catalog_index=(v_item->>'index')::integer and active;
  insert into public.order_items(order_id,product_id,name,quantity,unit_price) values(v_order,v_product.id,v_product.name,v_qty,v_product.price);
  v_total:=v_total+v_product.price*v_qty;
 end loop;
 if v_total is distinct from p_expected_total then raise exception 'El precio del catálogo cambió. Revisa el pedido';end if;
 update public.orders set total=v_total where id=v_order;return v_order;
end$$;
revoke all on function public.ikigai_record_demo_order(uuid,jsonb,jsonb,uuid,numeric) from public,anon;grant execute on function public.ikigai_record_demo_order(uuid,jsonb,jsonb,uuid,numeric) to authenticated;
commit;
