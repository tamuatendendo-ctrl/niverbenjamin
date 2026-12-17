# Painel administrativo Convite.me

Painel administrativo em HTML/CSS/JavaScript integrado ao Supabase Auth e PostgreSQL.

## Funcionalidades
- Login por e-mail e senha e validação de perfil administrativo.
- Cadastro, consulta, busca e filtro de pedidos.
- Edição de status de produção.
- Editor individual de convite vinculado ao pedido.
- Três temas iniciais: Jardim Encantado, Clássico Elegante e Céu de Balões.
- Personalização de textos, data, horário, local e paleta de cores.
- Upload de imagem principal, galeria de fotos, vídeo e música para Supabase Storage.
- Lista legada de sugestões de presentes para pedidos anteriores.
- Recursos v2 exclusivos de novos pedidos: ícones temáticos por modelo, checklist ilustrado, cartões de presentes com especificações e até quatro seções informativas extras.
- Prévia em tempo real dos novos componentes, com o mesmo motor usado na página pública.
- Compatibilidade retroativa: pedidos existentes sem `featureSetVersion: 2` mantêm o comportamento e o layout anteriores.
- Pré-visualização no layout do template.
- Publicação com slug exclusivo e URL pública.
- Página pública que consulta apenas convites com status Publicado.

## Configuração
Siga [SETUP_SUPABASE.md](SETUP_SUPABASE.md). Execute as migrações nesta ordem:
1. `supabase/migrations/001_conviteme_admin.sql`
2. `supabase/migrations/002_order_customization_storage.sql`

Crie o primeiro administrador no Supabase Auth, promova-o em `admin_profiles` pelo SQL do guia, desative o cadastro público e configure URL e chave publishable/anon em `supabase-config.js`.

## Estrutura
- `index.html`: painel.
- `editor.html`: personalização de pedido.
- `preview.html`: pré-visualização.
- `convite.html`: página pública de entrega.
- `editor.js` / `editor.css`: editor.

## Segurança
- Nunca colocar `service_role` no frontend.
- RLS protege pedidos e perfis.
- Somente usuários staff autenticados podem gravar mídias no bucket.
- A leitura pública dos dados ocorre por RPC e somente para status Publicado.
- Os arquivos de mídia são públicos para permitir exibição nos convites.

## Estado
O código e as migrações estão preparados na branch de desenvolvimento. A integração depende de criar/configurar o projeto Supabase, executar as migrações e testar login, RLS, upload e publicação em ambiente real. Não cadastrar dados reais antes desses testes.
