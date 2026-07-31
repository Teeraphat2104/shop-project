-- Supabase Schema for E-Commerce Store
-- Run this in your Supabase SQL Editor

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Categories table
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  description text,
  image_url text,
  created_at timestamptz default now()
);

-- Products table
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  description text,
  price decimal(10,2) not null,
  images text[] default '{}',
  category_id uuid references categories(id) on delete set null,
  stock integer default 0,
  featured boolean default false,
  created_at timestamptz default now()
);

-- Profiles table (extends auth.users)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  address jsonb,
  role text default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz default now()
);

-- Orders table
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete set null,
  total decimal(10,2) not null,
  status text default 'pending' check (status in ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  shipping_address jsonb,
  stripe_session_id text,
  created_at timestamptz default now()
);

-- Order Items table
create table if not exists order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  quantity integer not null,
  price decimal(10,2) not null
);

-- Indexes
create index if not exists products_category_id_idx on products(category_id);
create index if not exists products_slug_idx on products(slug);
create index if not exists products_featured_idx on products(featured);
create index if not exists orders_user_id_idx on orders(user_id);
create index if not exists order_items_order_id_idx on order_items(order_id);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Row Level Security (RLS)
alter table categories enable row level security;
alter table products enable row level security;
alter table profiles enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Public read access for categories and products
create policy "Categories are viewable by everyone"
  on categories for select using (true);

create policy "Products are viewable by everyone"
  on products for select using (true);

-- Profiles: users can read/update their own
create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- Orders: users can view their own
create policy "Users can view own orders"
  on orders for select using (auth.uid() = user_id);

create policy "Users can insert own orders"
  on orders for insert with check (auth.uid() = user_id);

-- Order Items: users can view items from their orders
create policy "Users can view own order items"
  on order_items for select
  using (
    exists (
      select 1 from orders
      where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
    )
  );

-- Admin policies (using a helper function)
create or replace function is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  );
end;
$$ language plpgsql security definer;

create policy "Admins can do everything with products"
  on products for all using (is_admin());

create policy "Admins can do everything with categories"
  on categories for all using (is_admin());

create policy "Admins can view all orders"
  on orders for select using (is_admin());

create policy "Admins can view all order items"
  on order_items for select using (is_admin());

create policy "Admins can update all orders"
  on orders for update using (is_admin());

create policy "Admins can view all profiles"
  on profiles for select using (is_admin());

-- Seed data: categories
insert into categories (name, slug, description) values
  ('Clothing', 'clothing', 'Apparel and accessories'),
  ('Electronics', 'electronics', 'Gadgets and devices'),
  ('Home & Living', 'home-living', 'Furniture and decor'),
  ('Accessories', 'accessories', 'Bags, watches, and more'),
  ('Books', 'books', 'Physical and digital books'),
  ('Sports', 'sports', 'Fitness and outdoor gear')
on conflict (slug) do nothing;

-- Seed data: products (replace image URLs with your own)
insert into products (name, slug, description, price, stock, featured, category_id, images) values
  (
    'Classic White Tee',
    'classic-white-tee',
    'Premium cotton t-shirt with a clean, minimalist design. Perfect for everyday wear.',
    29.99,
    100,
    true,
    (select id from categories where slug = 'clothing'),
    '{"/placeholder-product.jpg"}'
  ),
  (
    'Minimal Leather Watch',
    'minimal-leather-watch',
    'Swiss movement, genuine leather strap. Timeless design for the modern professional.',
    189.00,
    25,
    true,
    (select id from categories where slug = 'accessories'),
    '{"/placeholder-product.jpg"}'
  ),
  (
    'Wireless Earbuds Pro',
    'wireless-earbuds-pro',
    'Active noise cancellation, 30-hour battery life, premium sound quality.',
    79.99,
    50,
    true,
    (select id from categories where slug = 'electronics'),
    '{"/placeholder-product.jpg"}'
  ),
  (
    'Organic Cotton Hoodie',
    'organic-cotton-hoodie',
    'Sustainably made, ultra-soft hoodie for maximum comfort.',
    69.00,
    75,
    true,
    (select id from categories where slug = 'clothing'),
    '{"/placeholder-product.jpg"}'
  ),
  (
    'Ceramic Pour-Over Set',
    'ceramic-pour-over-set',
    'Hand-crafted ceramic dripper with thermal carafe. Brew the perfect cup.',
    45.00,
    30,
    false,
    (select id from categories where slug = 'home-living'),
    '{"/placeholder-product.jpg"}'
  ),
  (
    'Canvas Weekender Bag',
    'canvas-weekender-bag',
    'Waxed canvas with leather trim. Spacious interior for short trips.',
    95.00,
    20,
    false,
    (select id from categories where slug = 'accessories'),
    '{"/placeholder-product.jpg"}'
  )
on conflict (slug) do nothing;
