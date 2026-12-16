import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

test("catálogo Convite.me contém modelos únicos e paletas completas", async () => {
  const source = await readFile(new URL("../conviteme-admin/models.js", import.meta.url), "utf8");
  const context = { window: {} };
  vm.runInNewContext(source, context);
  const models = context.window.CONVITEME_MODELS;
  assert.ok(Array.isArray(models));
  assert.ok(models.length >= 8);
  assert.equal(new Set(models.map(model => model.id)).size, models.length);
  assert.equal(new Set(models.map(model => model.name)).size, models.length);
  for (const model of models) {
    assert.ok(model.name && model.description && model.category);
    assert.equal(model.colors.length, 12, model.name + " deve ter 12 cores");
    for (const color of model.colors) assert.match(color, /^#[0-9a-f]{6}$/i);
  }
  for (const legacy of ["Jardim Encantado", "Clássico Elegante", "Céu de Balões"]) {
    assert.ok(models.some(model => model.name === legacy), "modelo anterior preservado: " + legacy);
  }
});
