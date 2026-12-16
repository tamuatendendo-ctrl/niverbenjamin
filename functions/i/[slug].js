export async function onRequest(context) {
  const { request, env, params } = context;
  const incomingUrl = new URL(request.url);
  const slug = String(params?.slug || "").trim();

  if (!slug) {
    return new Response("Identificador do convite ausente.", {
      status: 400,
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }

  // Fetch the public invitation asset internally and explicitly pass its slug.
  const assetUrl = new URL("/conviteme-admin/convite", incomingUrl.origin);
  assetUrl.searchParams.set("slug", slug);

  if (!env.ASSETS || typeof env.ASSETS.fetch !== "function") {
    return new Response("Serviço de arquivos do Convite.me indisponível.", {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }

  return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
}
