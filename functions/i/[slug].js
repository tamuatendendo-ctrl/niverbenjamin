export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // Serve the invitation page internally while preserving /i/:slug in the browser.
  const assetUrl = new URL("/conviteme-admin/convite.html", url.origin);
  const assetRequest = new Request(assetUrl.toString(), request);

  if (!env.ASSETS || typeof env.ASSETS.fetch !== "function") {
    return new Response("Convite indisponível: serviço de arquivos não configurado.", {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }

  return env.ASSETS.fetch(assetRequest);
}
