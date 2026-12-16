-- Convite.me — permissões SQL para aliases de URLs
-- Corrige "permission denied for table invitation_slug_aliases".
-- O RLS continua ativo e a policy limita o acesso à equipe autorizada.

grant select, insert on table public.invitation_slug_aliases to authenticated;

-- Não conceder acesso direto a usuários anônimos.
revoke all on table public.invitation_slug_aliases from anon;
