-- Webshop: schema inicial, RLS e storage
create extension if not exists "pgcrypto";

-- ---------- Catálogo ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  position int not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  image_url text,
  category_id uuid references public.categories(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index products_category_idx on public.products(category_id);

create table public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text unique not null,
  name text not null default 'Único',
  price_cents int not null check (price_cents >= 0),
  stock int not null default 0 check (stock >= 0),
  position int not null default 0
);
create index variants_product_idx on public.variants(product_id);

-- ---------- Clientes ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  line1 text not null,
  line2 text,
  postal_code text not null,
  city text not null,
  country text not null default 'PT',
  phone text,
  created_at timestamptz not null default now()
);
create index addresses_user_idx on public.addresses(user_id);

-- ---------- Encomendas ----------
create type public.order_status as enum ('pending', 'paid', 'shipped', 'cancelled', 'refunded');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  status public.order_status not null default 'pending',
  total_cents int not null check (total_cents >= 0),
  currency text not null default 'eur',
  stripe_session_id text unique,
  shipping_address jsonb,
  created_at timestamptz not null default now()
);
create index orders_user_idx on public.orders(user_id);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid references public.variants(id) on delete set null,
  product_name text not null,
  variant_name text not null,
  unit_price_cents int not null check (unit_price_cents >= 0),
  quantity int not null check (quantity > 0)
);
create index order_items_order_idx on public.order_items(order_id);

-- ---------- Funções ----------
-- Admin = app_metadata.role = 'admin' (só editável com a service role, nunca pelo cliente)
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Cria o perfil quando um utilizador se regista
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- RLS ----------
alter table public.categories  enable row level security;
alter table public.products    enable row level security;
alter table public.variants    enable row level security;
alter table public.profiles    enable row level security;
alter table public.addresses   enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- Catálogo: leitura pública (só ativos), escrita só admin
create policy "categories_read" on public.categories for select using (true);
create policy "categories_admin" on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

create policy "products_read" on public.products for select
  using (active or public.is_admin());
create policy "products_admin" on public.products for all
  using (public.is_admin()) with check (public.is_admin());

create policy "variants_read" on public.variants for select
  using (
    public.is_admin()
    or exists (select 1 from public.products p where p.id = product_id and p.active)
  );
create policy "variants_admin" on public.variants for all
  using (public.is_admin()) with check (public.is_admin());

-- Perfis e moradas: só o próprio
create policy "profiles_own_select" on public.profiles for select using (auth.uid() = id);
create policy "profiles_own_update" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "addresses_own" on public.addresses for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Encomendas: o cliente só lê as suas. Criar/atualizar é feito no servidor
-- com a service role (passo 5, webhooks do Stripe), que ignora a RLS.
create policy "orders_own_select" on public.orders for select
  using (auth.uid() = user_id or public.is_admin());
create policy "orders_admin_update" on public.orders for update
  using (public.is_admin()) with check (public.is_admin());

create policy "order_items_own_select" on public.order_items for select
  using (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- ---------- Storage (imagens de produtos) ----------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product_images_read" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "product_images_admin" on storage.objects for all
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());
