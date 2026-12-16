-- Convite.me — múltiplos aliases para URLs antigas
-- Execute no SQL Editor após a migração 003.

create table if not exists public.invitation_slug_aliases (
  slug text primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.invitation_slug_aliases enable row level security;

drop policy if exists "Staff manages invitation slug aliases" on public.invitation_slug_aliases;
create policy "Staff manages invitation slug aliases"
on public.invitation_slug_aliases
for all to authenticated
using ((select public.is_conviteme_staff()))
with check ((select public.is_conviteme_staff()));

insert into public.invitation_slug_aliases(slug, order_id)
select legacy_slug, id
from public.orders
where legacy_slug is not null
on conflict (slug) do nothing;

create or replace function public.get_published_invitation(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'event_name', o.event_name,
    'event_config', o.event_config
  )
  from public.orders o
  where (
    o.public_slug = p_slug
    or o.legacy_slug = p_slug
    or exists (
      select 1 from public.invitation_slug_aliases a
      where a.slug = p_slug and a.order_id = o.id
    )
  )
  and o.status = 'Publicado'
  limit 1;
$$;

revoke all on function public.get_published_invitation(text) from public;
grant execute on function public.get_published_invitation(text) to anon, authenticated;
