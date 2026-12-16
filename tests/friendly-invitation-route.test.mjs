import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../functions/i/[slug].js", import.meta.url), "utf8");
const moduleUrl = "data:text/javascript;base64," + Buffer.from(source).toString("base64");
const { onRequest } = await import(moduleUrl);

test("rewrites /i/:slug to the real public HTML asset and preserves the slug", async () => {
  let requested;
  const response = await onRequest({
    request: new Request("https://conviteme.pages.dev/i/helena-faz-6-anos"),
    params: { slug: "helena-faz-6-anos" },
    env: {
      ASSETS: {
        fetch: async request => {
          requested = request;
          return new Response("<html>invitation</html>", {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" }
          });
        }
      }
    }
  });

  assert.equal(requested.method, "GET");
  const target = new URL(requested.url);
  assert.equal(target.pathname, "/conviteme-admin/convite.html");
  assert.equal(target.searchParams.get("slug"), "helena-faz-6-anos");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-conviteme-route"), "friendly-invitation");
  assert.match(await response.text(), /invitation/);
});

test("returns 400 when the route has no slug", async () => {
  const response = await onRequest({
    request: new Request("https://conviteme.pages.dev/i/"),
    params: {},
    env: { ASSETS: { fetch: async () => { throw new Error("must not fetch"); } } }
  });
  assert.equal(response.status, 400);
});

test("rejects methods other than GET and HEAD", async () => {
  const response = await onRequest({
    request: new Request("https://conviteme.pages.dev/i/test", { method: "POST" }),
    params: { slug: "test" },
    env: { ASSETS: { fetch: async () => { throw new Error("must not fetch"); } } }
  });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, HEAD");
});
