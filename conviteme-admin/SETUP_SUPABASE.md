# Configuração do backend e publicação — Convite.me

## O que esta versão contempla
- Login administrativo via Supabase Auth e perfil autorizado.
- Pedidos no PostgreSQL com RLS.
- Editor de convites com dados do evento, três paletas de tema, imagem principal, vídeo e música.
- Pré-visualização baseada no template real.
- Upload para bucket público de mídia, com gravação/remoção restrita à equipe autenticada.
- Publicação por slug e página pública que consulta somente convites com status **Publicado**.

## 1. Criar o projeto Supabase
Crie um projeto no Supabase. Copie a Project URL e a chave publishable/anon. Nunca use a service_role no frontend.

## 2. Executar as migrações, nesta ordem
No SQL Editor do Supabase, execute integralmente:
1. `supabase/migrations/001_conviteme_admin.sql`
2. `supabase/migrations/002_order_customization_storage.sql`

A segunda migração adiciona `event_config`, cria o bucket `conviteme-media`, restringe upload/alteração/exclusão a perfis staff e disponibiliza uma função RPC que retorna somente os dados de um convite publicado.

## 3. Criar o primeiro administrador
No Dashboard, abra Authentication > Users e crie o usuário administrativo com e-mail e senha fortes. Depois execute, substituindo pelo e-mail real:

```sql
insert into public.admin_profiles (user_id, role)
select id, 'admin'
from auth.users
where email = 'SEU_EMAIL_ADMIN'
on conflict (user_id) do update set role = excluded.role;
```

Desative o cadastro público de usuários em Authentication > Sign-in settings. Operadores devem ser criados pelo administrador no Dashboard e adicionados a `admin_profiles`.

## 4. Configurar o frontend
Edite `conviteme-admin/supabase-config.js` com Project URL e chave publishable/anon. Não publique a chave service_role.

## 5. Publicar no Cloudflare Pages
O painel, a página pública e o template fazem referência a pastas irmãs. Portanto, publique a raiz do repositório como diretório de saída (não apenas a pasta `conviteme-admin`):
- Framework preset: None
- Build command: vazio
- Build output directory: `/` ou `.` conforme a interface do Pages aceitar para publicação da raiz.
- Root directory: raiz do repositório.

Após publicar, teste:
- `/conviteme-admin/index.html` — painel administrativo.
- `/conviteme-admin/editor.html?id=...` — editor (aberto pelo botão Gerenciar).
- `/conviteme-admin/convite.html?slug=...` — convite público.

O link gerado pelo botão Publicar usa o mesmo domínio e o caminho `/conviteme-admin/convite.html`. Se o projeto Pages usar domínio próprio, ele será herdado automaticamente.

## 6. Fluxo de operação
1. Cadastre o pedido no painel.
2. Abra Gerenciar e selecione Personalizar convite.
3. Edite informações, tema e mídias; salve.
4. Confira a prévia no celular.
5. Clique em Publicar convite. O pedido recebe slug, URL pública e status Publicado.

## Segurança e limites
- A chave service_role nunca deve ir ao navegador.
- A leitura pública é feita por RPC e só retorna registros com status Publicado.
- Os arquivos do bucket de mídia são públicos por necessidade de exibição; somente usuários staff autenticados podem enviar, substituir ou excluir arquivos.
- Não compartilhe dados reais até concluir os testes de autenticação, RLS, upload e publicação.
- Configure domínio, política de privacidade, backups e recuperação de conta antes de operação comercial.
- O painel ainda depende da criação do projeto Supabase, execução das duas migrações, criação do administrador e configuração da chave pública.
