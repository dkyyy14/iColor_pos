-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. profiles table (extends auth.users)
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  user_id uuid, -- optional, if using id as primary key is not enough, but usually id is the user_id. Here we keep id.
  name text not null,
  role text not null check (role in ('Admin', 'Kasir', 'Teknisi', 'Owner')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Secure profiles table
alter table profiles enable row level security;
create policy "Public profiles are viewable by everyone." on profiles for select using (true);
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile." on profiles for update using (auth.uid() = id);

-- 2. customers table
create table customers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  phone text not null,
  address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table customers enable row level security;
create policy "Enable all for authenticated users" on customers for all using (auth.role() = 'authenticated');

-- 3. services table
create table services (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid references customers(id) on delete cascade,
  device_type text not null,
  device_model text not null,
  serial_number text,
  complaint text not null,
  technician_note text,
  status text not null default 'Menunggu' check (status in ('Menunggu', 'Dicek', 'Dalam Perbaikan', 'Menunggu Sparepart', 'Selesai', 'Sudah Diambil', 'Dibatalkan')),
  estimated_price numeric(10,2),
  final_price numeric(10,2),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table services enable row level security;
create policy "Enable all for authenticated users" on services for all using (auth.role() = 'authenticated');

-- 4. transactions table
create table transactions (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid references services(id) on delete cascade,
  customer_id uuid references customers(id) on delete cascade,
  payment_method text check (payment_method in ('Cash', 'Transfer', 'QRIS')),
  total_amount numeric(10,2) not null,
  paid_amount numeric(10,2) not null,
  change_amount numeric(10,2) not null default 0,
  payment_status text not null default 'Belum Dibayar' check (payment_status in ('Belum Dibayar', 'DP', 'Lunas')),
  transaction_date timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table transactions enable row level security;
create policy "Enable all for authenticated users" on transactions for all using (auth.role() = 'authenticated');

-- 5. invoices table
create table invoices (
  id uuid primary key default uuid_generate_v4(),
  transaction_id uuid references transactions(id) on delete cascade,
  invoice_number text not null unique,
  invoice_date timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table invoices enable row level security;
create policy "Enable all for authenticated users" on invoices for all using (auth.role() = 'authenticated');

-- Function to update updated_at timestamp
create or replace function handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Trigger for services
create trigger set_updated_at
before update on services
for each row
execute procedure handle_updated_at();

-- Setup handle new user trigger to automatically create profile
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, user_id, name, role)
  values (new.id, new.id, new.raw_user_meta_data->>'name', coalesce(new.raw_user_meta_data->>'role', 'Kasir'));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
