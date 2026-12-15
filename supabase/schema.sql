-- Propuesta para un proyecto NUEVO de pruebas. Revisar antes de ejecutar.
-- No se ha ejecutado contra ninguna base de datos.
-- En el proyecto nuevo IKIGAI ejecutar después migrations/20261214_profiles.sql,
-- migrations/20261214_commerce.sql y seed.sql. No utilizar la base de Burgerhaus.
begin;
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '', phone text, address text
);
create table public.categories (id bigint generated always as identity primary key, name text unique not null);
create table public.genres (id bigint generated always as identity primary key, name text unique not null);
create table public.products (
  id uuid primary key default gen_random_uuid(), name text not null, author text,
  description text, image_url text,
  category_id bigint references public.categories(id),
  price numeric(12,2) not null check(price >= 0), active boolean not null default true
);
create table public.product_genres (
  product_id uuid references public.products(id), genre_id bigint references public.genres(id),
  primary key(product_id, genre_id)
);
create table public.inventory (
  product_id uuid primary key references public.products(id), stock integer not null check(stock>=0)
);
create table public.orders (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id),
  request_id uuid not null, total numeric(12,2) not null check(total>=0),
  customer jsonb not null, payment_method text not null check(payment_method='test'),
  status text not null default 'test' check(status='test'),
  created_at timestamptz not null default now(), unique(user_id, request_id)
);
create index on public.orders(user_id);
create table public.order_items (
  order_id uuid references public.orders(id), product_id uuid references public.products(id),
  name text not null, quantity integer not null check(quantity>0),
  unit_price numeric(12,2) not null check(unit_price>=0), primary key(order_id,product_id)
);
create table public.comments (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id),
  product_id uuid not null references public.products(id),
  rating integer not null check(rating between 1 and 5), body text not null check(length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.genres enable row level security;
alter table public.products enable row level security;
alter table public.product_genres enable row level security;
alter table public.inventory enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.comments enable row level security;
create policy own_profile on public.profiles for all to authenticated
  using((select auth.uid())=id) with check((select auth.uid())=id);
create policy read_categories on public.categories for select using(true);
create policy read_genres on public.genres for select using(true);
create policy read_products on public.products for select using(active);
create policy read_product_genres on public.product_genres for select using(true);
create policy read_inventory on public.inventory for select using(true);
create policy own_orders on public.orders for select to authenticated using((select auth.uid())=user_id);
create policy own_order_items on public.order_items for select to authenticated
  using(exists(select 1 from public.orders o where o.id=order_id and o.user_id=(select auth.uid())));
create policy own_comments on public.comments for all to authenticated
  using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
-- Nadie puede insertar pedidos/precios ni editar inventario desde el cliente.
-- El servidor calcula el total y bloquea el inventario en una transacción.
create function public.place_test_order(p_request uuid, p_items jsonb, p_customer jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); v_order uuid; v_item jsonb;
  v_product public.products%rowtype; v_qty integer; v_stock integer; v_total numeric(12,2):=0;
begin
  if v_uid is null then raise exception 'Debes iniciar sesión'; end if;
  if p_request is null then raise exception 'Falta identificador de solicitud'; end if;
  -- Serializa reintentos simultáneos del mismo usuario para evitar duplicados.
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text,0));
  select id into v_order from public.orders where user_id=v_uid and request_id=p_request;
  if found then return v_order; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 100
    then raise exception 'Carrito inválido'; end if;
  if coalesce(trim(p_customer->>'name'),'')='' or coalesce(trim(p_customer->>'address'),'')=''
    or coalesce(trim(p_customer->>'phone'),'')='' then raise exception 'Completa los datos de entrega'; end if;
  insert into public.orders(user_id,request_id,total,customer,payment_method)
    values(v_uid,p_request,0,jsonb_build_object('name',p_customer->>'name','address',p_customer->>'address','phone',p_customer->>'phone'),'test') returning id into v_order;
  for v_item in select value from jsonb_array_elements(p_items) order by value->>'id' loop
    if (v_item->>'quantity') !~ '^[1-9][0-9]{0,2}$' then raise exception 'Cantidad inválida'; end if;
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null then raise exception 'Falta cantidad'; end if;
    select * into strict v_product from public.products where id=(v_item->>'id')::uuid and active for update;
    select stock into strict v_stock from public.inventory where product_id=v_product.id for update;
    if v_qty>v_stock then raise exception 'Stock insuficiente'; end if;
    insert into public.order_items values(v_order,v_product.id,v_product.name,v_qty,v_product.price);
    update public.inventory set stock=stock-v_qty where product_id=v_product.id;
    v_total := v_total+v_product.price*v_qty;
  end loop;
  update public.orders set total=v_total where id=v_order;
  return v_order;
end;
$$;
revoke all on function public.place_test_order(uuid,jsonb,jsonb) from public, anon;
grant execute on function public.place_test_order(uuid,jsonb,jsonb) to authenticated;
commit;
