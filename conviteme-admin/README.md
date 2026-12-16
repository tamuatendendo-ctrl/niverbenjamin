# Painel administrativo Convite.me

Painel administrativo em HTML/CSS/JavaScript, integrado ao Supabase Auth e PostgreSQL.

## Funcionalidades
- Login por e-mail e senha e validação do perfil administrativo.
- Cadastro, consulta, busca e filtro de pedidos.
- Edição de status de produção.
- Editor individual de convite conectado ao pedido.
- Três temas iniciais: Jardim Encantado, Clássico Elegante e Céu de Balões.
- Personalização de textos, data, horário, local e paleta de cores.
- Upload de imagem principal, vídeo e música para o Supabase Storage.
- Pré-visualização no layout do template.
- Publicação com slug exclusivo e URL pública.
- Página pública que só consulta convites cujo status seja Publicado.

## Configuração
Siga [SETUP_SUPABASE.md](SETUP_SUPABASE.md). Execute as migrações nesta ordem:
1. `supabase/migrations/001_conviteme_admin.sql`
2. `supabase/migrations/002_order_customization_storage.sql`

Crie o primeiro administrador no Supabase Auth, promova-o em `admin_profiles` pelo SQL do guia, desative cadastro público e configure URL e chave publishable/anon em `supabase-config.js`.

## Estrutura
- `index.html`: painel.
- `editor.html`: personalização de um pedido.
- `preview.html`: pré-visualização do template.
- `convite.html`: página pública de entrega.
- `editor.js` / `editor.css`: lógica e interface do editor.

## Segurança
- Nunca colocar `service_role` no frontend.
- RLS protege pedidos e perfis.
- Somente usuários staff podem gravar mídias no bucket.
- A leitura pública dos dados do convite ocorre por RPC e somente para status Publicado.
- Os arquivos do bucket são públicos para permitir exibição nos convites.

## Estado
O código e as migrações estão preparados na branch de desenvolvimento. A integração ainda depende de criar/configurar o projeto Supabase, executar as migrações e testar login, permissões, upload e publicação em ambiente real. Não cadastrar dados reais antes desses testes.
