-- Convite.me — personalização, mídia e publicação
-- Execute após 001_conviteme_admin.sql.

alter table public.orders
  add column if not exists event_config jsonb not null default '{}'::jsonb;

create unique index if not exists orders_public_slug_idx
  on public.orders(public_slug) where public_slug is not null;

-- Bucket público para mídias que serão exibidas nos convites publicados.
-- Upload e remoção continuam restritos a usuários autenticados com perfil staff.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('conviteme-media', 'conviteme-media', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','audio/mpeg','audio/mp4','audio/ogg'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Convite staff uploads media" on storage.objects;
create policy "Convite staff uploads media"
on storage.objects for insert to authenticated
with check (bucket_id = 'conviteme-media' and (select public.is_conviteme_staff()));

drop policy if exists "Convite staff updates media" on storage.objects;
create policy "Convite staff updates media"
on storage.objects for update to authenticated
using (bucket_id = 'conviteme-media' and (select public.is_conviteme_staff()))
with check (bucket_id = 'conviteme-media' and (select public.is_conviteme_staff()));

drop policy if exists "Convite staff deletes media" on storage.objects;
create policy "Convite staff deletes media"
on storage.objects for delete to authenticated
using (bucket_id = 'conviteme-media' and (select public.is_conviteme_staff()));

-- Leitura pública é intencional: somente arquivos deste bucket são assets públicos dos convites.
