# Painel administrativo Convite.me

Painel administrativo em HTML/CSS/JavaScript, conectado ao Supabase Auth e PostgreSQL.

## Funcionalidades implementadas no frontend
- Login por e-mail e senha.
- Verificação de perfil autorizado antes de mostrar o painel.
- Consulta de pedidos no banco central.
- Cadastro de pedidos.
- Busca e filtro por status.
- Alteração de status e consulta do link publicado.
- Layout adaptável para desktop e celular.

## Configuração
Siga o passo a passo em [SETUP_SUPABASE.md](SETUP_SUPABASE.md). É necessário:
1. Criar um projeto Supabase.
2. Executar `supabase/migrations/001_conviteme_admin.sql`.
3. Criar o primeiro usuário em Supabase Authentication.
4. Promover o usuário em `public.admin_profiles` pelo SQL indicado no guia.
5. Desativar cadastro público.
6. Preencher URL e chave pública em `supabase-config.js`.

## Segurança
- O frontend usa somente a chave publishable/anon.
- A chave `service_role` nunca deve ser colocada no navegador ou no repositório.
- RLS habilitado nas tabelas.
- Apenas usuários autenticados com registro em `admin_profiles` podem consultar ou alterar pedidos.
- Usuários sem perfil administrativo não entram no painel.

## Limitações atuais
- A conexão real depende de configurar um projeto Supabase e executar a migração; isso ainda não foi feito nesta branch.
- Não inclui upload de fotos/vídeos/músicas.
- Ainda não gera nem publica automaticamente um site por pedido.
- O fluxo de recuperação de senha e gestão de operadores ainda precisa ser adicionado.
- O domínio e as URLs de autenticação precisam ser configurados antes de produção.

Não cadastrar dados reais até concluir a configuração do Supabase, testar as políticas RLS e publicar em ambiente privado HTTPS.
