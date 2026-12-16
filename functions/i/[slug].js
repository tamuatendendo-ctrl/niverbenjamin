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

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Método não permitido.", {
      status: 405,
      headers: { allow: "GET, HEAD", "content-type": "text/plain; charset=utf-8" }
    });
  }

  // Reescreve internamente para o arquivo HTML real.
  // O caminho precisa incluir .html: sem a extensão, o Pages pode aplicar
  // a resolução de rotas estáticas e perder a query string do identificador.
  const assetUrl = new URL("/conviteme-admin/convite.html", incomingUrl.origin);
  assetUrl.searchParams.set("slug", slug);

  if (!env.ASSETS || typeof env.ASSETS.fetch !== "function") {
    return new Response("Serviço de arquivos do Convite.me indisponível.", {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }

  const assetRequest = new Request(assetUrl.toString(), {
    method: request.method,
    headers: request.headers
  });

  const response = await env.ASSETS.fetch(assetRequest);
  const headers = new Headers(response.headers);
  headers.set("cache-control", "no-store");
  headers.set("x-conviteme-route", "friendly-invitation");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
