-- Convite.me — URLs amigáveis e preservação de links publicados
-- Execute após as migrações 001 e 002 no SQL Editor do Supabase.

alter table public.orders
  add column if not exists legacy_slug text;

-- Preserva os endereços já publicados antes da adoção do formato curto.
update public.orders
set legacy_slug = public_slug
where public_slug is not null
  and legacy_slug is null;

create unique index if not exists orders_legacy_slug_idx
  on public.orders(legacy_slug)
  where legacy_slug is not null;

-- A leitura pública aceita o slug atual e o endereço anterior, sem expor
-- pedidos que ainda não foram publicados.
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
  where (o.public_slug = p_slug or o.legacy_slug = p_slug)
    and o.status = 'Publicado'
  order by (o.public_slug = p_slug) desc
  limit 1;
$$;

revoke all on function public.get_published_invitation(text) from public;
grant execute on function public.get_published_invitation(text) to anon, authenticated;
