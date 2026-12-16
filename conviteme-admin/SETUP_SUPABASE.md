# Configuração do backend do painel Convite.me

## O que esta etapa entrega
- Login por e-mail e senha com Supabase Auth.
- Perfil administrativo obrigatório antes de liberar o painel.
- Pedidos armazenados no PostgreSQL do Supabase.
- Row Level Security (RLS) bloqueando acesso anônimo e usuários sem perfil autorizado.
- Cadastro, consulta, busca, filtro e alteração de status dos pedidos.

## 1. Criar projeto
Crie um projeto no Supabase e copie a Project URL e a chave publishable/anon (nunca a service_role).

## 2. Aplicar o banco
No Supabase, abra SQL Editor e execute o arquivo `supabase/migrations/001_conviteme_admin.sql` deste repositório.

## 3. Criar o primeiro administrador
No Supabase Dashboard, abra Authentication > Users e crie o usuário administrativo com e-mail e senha fortes. Depois execute no SQL Editor, substituindo pelo e-mail real:

```sql
insert into public.admin_profiles (user_id, role)
select id, 'admin'
from auth.users
where email = 'SEU_EMAIL_ADMIN'
on conflict (user_id) do update set role = excluded.role;
```

Não compartilhe a senha ou a chave service_role.

## 4. Desativar cadastro público
Em Authentication > Providers / Sign-in settings, desative o cadastro público por e-mail (Allow new users to sign up). A criação de operadores deve ser feita pelo administrador no painel do Supabase nesta primeira versão.

## 5. Configurar o frontend
Edite `conviteme-admin/supabase-config.js`:
- `url`: Project URL
- `anonKey`: publishable/anon key

Esses dois valores são próprios do frontend. A chave service_role nunca deve ser publicada.

## 6. Publicar a pasta do painel
Configure o Cloudflare Pages para publicar a raiz do repositório com o diretório de saída `conviteme-admin`, ou publique essa pasta como projeto separado. A rota será a URL do projeto com `/index.html`.

## Limites conhecidos
- Esta versão não inclui upload de mídia nem geração/publicação automática dos convites.
- O painel exige projeto Supabase, migração SQL, usuário administrador e configuração do frontend para funcionar.
- Enquanto os valores de configuração forem placeholders, o painel mostrará mensagem de configuração pendente.
- Antes de usar com clientes reais, configurar domínio, política de privacidade, backups e recuperação de conta.
