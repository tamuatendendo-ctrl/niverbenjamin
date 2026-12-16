-- Convite.me — esquema inicial do painel administrativo
-- Execute no SQL Editor do projeto Supabase depois de criar o projeto.

create extension if not exists pgcrypto;

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'operator' check (role in ('admin','operator')),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  event_name text not null,
  model_name text not null default 'Jardim Encantado',
  event_date date not null,
  status text not null default 'Novo'
    check (status in ('Novo','Em produção','Aguardando aprovação','Publicado')),
  notes text not null default '',
  public_slug text unique,
  published_url text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_event_date_idx on public.orders(event_date);

create or replace function public.is_conviteme_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles p
    where p.user_id = (select auth.uid())
  );
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at
before update on public.orders
for each row execute function public.touch_updated_at();

alter table public.admin_profiles enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Staff can read own profile" on public.admin_profiles;
create policy "Staff can read own profile"
on public.admin_profiles for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Staff can read orders" on public.orders;
create policy "Staff can read orders"
on public.orders for select
to authenticated
using ((select public.is_conviteme_staff()));

drop policy if exists "Staff can create orders" on public.orders;
create policy "Staff can create orders"
on public.orders for insert
to authenticated
with check ((select public.is_conviteme_staff()));

drop policy if exists "Staff can update orders" on public.orders;
create policy "Staff can update orders"
on public.orders for update
to authenticated
using ((select public.is_conviteme_staff()))
with check ((select public.is_conviteme_staff()));

drop policy if exists "Staff can delete orders" on public.orders;
create policy "Staff can delete orders"
on public.orders for delete
to authenticated
using ((select public.is_conviteme_staff()));

-- Não há política de INSERT/UPDATE/DELETE para admin_profiles.
-- Assim, um usuário autenticado não consegue promover a própria conta.
-- A primeira conta deve ser criada no Supabase Auth e promovida pelo SQL abaixo:
--
-- insert into public.admin_profiles (user_id, role)
-- select id, 'admin' from auth.users where email = 'SEU_EMAIL_ADMIN'
-- on conflict (user_id) do update set role = excluded.role;

revoke all on public.admin_profiles from anon, authenticated;
revoke all on public.orders from anon, authenticated;
revoke all on function public.is_conviteme_staff() from public;
grant execute on function public.is_conviteme_staff() to authenticated;

grant usage on schema public to authenticated;
grant select on public.admin_profiles to authenticated;
grant select, insert, update, delete on public.orders to authenticated;

-- Segurança adicional: nenhuma política pública/anônima concede acesso às tabelas.
