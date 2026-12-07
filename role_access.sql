-- Jalankan setelah database_schema.sql di Supabase SQL Editor.
-- Buat login di Authentication > Users > Add user terlebih dahulu, lalu isi UUID/email di bawah.

-- Peran diambil dari profil yang dibuat trigger saat akun Auth dibuat.
create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

-- Profil hanya dapat dibaca pemiliknya; role tidak dapat diubah oleh user biasa.
drop policy if exists "Public profiles are viewable by everyone." on public.profiles;
drop policy if exists "Users can insert their own profile." on public.profiles;
drop policy if exists "Users can update own profile." on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select to authenticated using (id = auth.uid());

-- Bersihkan kebijakan luas yang sebelumnya memberi akses penuh ke setiap user login.
drop policy if exists "Enable all for authenticated users" on public.customers;
drop policy if exists "Enable all for authenticated users" on public.services;
drop policy if exists "Enable all for authenticated users" on public.transactions;
drop policy if exists "Enable all for authenticated users" on public.invoices;
drop policy if exists "Customers available to admin and cashier" on public.customers;
drop policy if exists "Services available to admin and technician" on public.services;
drop policy if exists "Transactions available to admin and cashier" on public.transactions;
drop policy if exists "Invoices available to admin and cashier" on public.invoices;

create policy "Customers available to admin and cashier" on public.customers for all to authenticated
  using (public.current_app_role() in ('Admin', 'Owner', 'Kasir'))
  with check (public.current_app_role() in ('Admin', 'Owner', 'Kasir'));
create policy "Services available to admin and technician" on public.services for all to authenticated
  using (public.current_app_role() in ('Admin', 'Owner', 'Teknisi'))
  with check (public.current_app_role() in ('Admin', 'Owner', 'Teknisi'));
create policy "Transactions available to admin and cashier" on public.transactions for all to authenticated
  using (public.current_app_role() in ('Admin', 'Owner', 'Kasir'))
  with check (public.current_app_role() in ('Admin', 'Owner', 'Kasir'));
create policy "Invoices available to admin and cashier" on public.invoices for all to authenticated
  using (public.current_app_role() in ('Admin', 'Owner', 'Kasir'))
  with check (public.current_app_role() in ('Admin', 'Owner', 'Kasir'));

-- DAFTARKAN AKUN TERPISAH:
-- Di Supabase Dashboard > Authentication > Users > Add user, buat 2 akun dengan email dan
-- password yang Anda tentukan. Salin UUID masing-masing, lalu jalankan dua UPDATE berikut.
-- UPDATE public.profiles SET name = 'Kasir', role = 'Kasir' WHERE id = '<UUID_USER_KASIR>';
-- UPDATE public.profiles SET name = 'Teknisi', role = 'Teknisi' WHERE id = '<UUID_USER_TEKNISI>';
-- Email dan password login adalah yang Anda masukkan saat Add user.
