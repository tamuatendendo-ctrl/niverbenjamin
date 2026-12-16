# Convite.me — Template configurável v1

Este diretório contém a primeira base comercial independente do convite original do Benjamin.

## Arquivos
- `index.html`: estrutura da experiência.
- `styles.css`: identidade visual e responsividade.
- `config.js`: dados do evento, tema, mídias e recursos opcionais.
- `assets/`: coloque aqui as imagens, vídeos e áudios autorizados pelo cliente.

## Como personalizar
1. Edite `config.js`.
2. Coloque os arquivos de mídia em `assets/`.
3. Atualize os caminhos em `config.js`.
4. Abra `index.html` por um servidor local ou publique o diretório em hospedagem estática.

## Campos principais
- `theme`: cores e tipografia.
- `intro`: texto e botão da abertura.
- `event`: nome, data, horário, local, imagem, vídeo e música.
- `sections`: ativa/desativa contagem, galeria, vídeo, música e presentes.
- `rsvp`: telefone e mensagem do WhatsApp.
- `map`: URL do Google Maps.
- `gallery` e `gifts`: listas de fotos e sugestões.

## Cuidados de produção
- Use apenas fotos, vídeos, fontes e músicas fornecidos pelo cliente ou licenciados para uso.
- Não reutilize dados pessoais do convite de demonstração.
- Teste em celular e desktop antes de entregar.
- Configure data e fuso horário em ISO 8601, por exemplo: `2027-02-20T13:00:00-03:00`.

## Observação
Esta é a base técnica inicial. Antes de vender, validar carregamento das mídias, acessibilidade, links, privacidade e publicação em URL individual.
