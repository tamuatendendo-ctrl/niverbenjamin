import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

test("novos modelos possuem identidade visual completa", async () => {
  const source = await read("../conviteme-admin/models.js");
  const context = { window: {} };
  vm.runInNewContext(source, context);
  const models = context.window.CONVITEME_MODELS;
  assert.ok(models.length >= 8);
  for (const model of models) {
    assert.equal(model.visual?.date, "📅");
    assert.equal(model.visual?.time, "🕒");
    assert.equal(model.visual?.location, "📍");
    assert.ok(model.visual?.checklist && model.visual?.gifts);
  }
});

test("recursos avançados são habilitados somente em pedidos v2", async () => {
  const editor = await read("../conviteme-admin/editor.js");
  const admin = await read("../conviteme-admin/admin.js");
  const app = await read("../conviteme-template/app.js");
  const styles = await read("../conviteme-template/styles.css");
  assert.match(admin, /event_config:\s*\{\s*featureSetVersion:\s*2\s*\}/);
  assert.match(editor, /Number\(eventConfig\.featureSetVersion\)\s*>=\s*2/);
  assert.match(app, /Number\(cfg\.featureSetVersion\)\s*>=\s*2/);
  assert.match(app, /sections\.checklist/);
  assert.match(app, /sections\.giftCards/);
  assert.match(app, /sections\.customSections/);
  assert.match(app, /setText\("date-icon", "📅"\)/);
  assert.match(app, /setText\("time-icon", "🕒"\)/);
  assert.match(app, /setText\("location-icon", "📍"\)/);
  assert.match(app, /--rsvp-button-bg/);
  assert.match(app, /--rsvp-button-text/);
  assert.match(app, /--map-button-bg/);
  assert.match(app, /--map-button-text/);
  assert.match(app, /--feature-card-text/);
  assert.match(editor, /featureTextColor/);
  assert.ok(styles.includes("flex-direction:row !important") && styles.includes("var(--feature-card-text"));
  assert.ok(styles.includes("#rsvp-button") && styles.includes("background:var(--rsvp-button-bg"));
  assert.ok(styles.includes("#map-button") && styles.includes("background:var(--map-button-bg"));
  assert.match(editor, /rsvpButtonBackground/);
  assert.match(editor, /mapButtonBackground/);

  assert.match(styles, /\.checklist-section\.section-card[\s\S]*?background:\s*var\(--surface\)/);
  assert.match(styles, /\.gift-card,[\s\S]*?background:\s*linear-gradient/);
  assert.match(styles, /\.checklist-section \.checklist-item strong[\s\S]*?color:\s*var\(--primary\)/);
  assert.match(styles, /\.checklist-section \.checklist-item small[\s\S]*?color:\s*var\(--text\)/);
  assert.match(styles, /\.primary-button[\s\S]*?background:\s*var\(--accent\)/);

});

test("convites antigos continuam com caminho legado e conteúdo seguro", async () => {
  const app = await read("../conviteme-template/app.js");
  const editor = await read("../conviteme-admin/editor.js");
  const styles = await read("../conviteme-template/styles.css");
  assert.doesNotMatch(styles, /\.gift-grid\s*\{\s*display:\s*grid/);
  assert.match(app, /gift-grid-enhanced/);
  assert.match(app, /sections\.gifts\s*&&\s*Array\.isArray\(cfg\.gifts\)/);
  assert.match(app, /textContent\s*=\s*entry\.title/);
  assert.match(app, /textContent\s*=\s*section\.detail/);
  assert.match(editor, /featureSetVersion: 2/);
  assert.match(editor, /renderBlockBuilder\("checklist", c\.checklist\?\.items \|\| \[\]\)/);
  assert.match(editor, /renderBlockBuilder\("giftCards", c\.giftCards \|\| \[\]\)/);
});

test("layout mobile dos detalhes fica restrito a convites v2", async () => {
  const app = await read("../conviteme-template/app.js");
  const styles = await read("../conviteme-template/styles.css");
  const template = await read("../conviteme-template/index.html");
  const preview = await read("../conviteme-admin/preview.html");
  const publicPage = await read("../conviteme-admin/convite.html");
  assert.match(app, /Number\(cfg\.featureSetVersion\)\s*>=\s*2\)\s*\{\s*\$\("event-details"\)\?\.classList\.add\("event-details-enhanced"\)/);
  assert.match(styles, /\.event-details\.event-details-enhanced \.detail-card/);
  assert.match(styles, /grid-template-columns:\s*40px minmax\(0,1fr\)/);
  assert.match(styles, /grid-row:\s*1 \/ span 3/);
  for (const html of [template, preview, publicPage]) {
    assert.match(html, /class="event-details"[^>]*id="event-details"/);
  }
});

test("catálogo administrativo mantém HTML válido após incluir os ícones", async () => {
  const admin = await read("../conviteme-admin/admin.js");
  assert.ok(admin.includes("</span><b>' + escapeHtml(model.name) + '</b>"));
  assert.ok(!admin.includes("</span><b' + escapeHtml(model.name)"));
});
test("painel identifica pedidos v2 e oferece acesso direto aos recursos", async () => {
  const admin = await read("../conviteme-admin/admin.js");
  const adminCss = await read("../conviteme-admin/admin.css");
  const editorCss = await read("../conviteme-admin/editor.css");
  assert.match(admin, /RECURSOS V2/);
  assert.match(admin, /#enhanced-content-section/);
  assert.match(admin, /featureSetVersion\)\s*>=\s*2/);
  assert.match(adminCss, /\.model-version-badge/);
  assert.match(editorCss, /\.editor-section\[hidden\]\s*\{\s*display:\s*none!important/);
});

test("campos novos existem no editor e na prévia", async () => {
  const editorHtml = await read("../conviteme-admin/editor.html");
  const previewHtml = await read("../conviteme-admin/preview.html");
  const publicHtml = await read("../conviteme-admin/convite.html");
  for (const id of ["checklist-builder", "giftCards-builder", "customSections-builder"]) {
    assert.ok(editorHtml.includes('id="' + id + '"'), "editor missing builder " + id);
  }
  for (const action of ["checklist", "giftCards", "customSections"]) {
    assert.ok(editorHtml.includes('data-add-block="' + action + '"'), "editor missing add action " + action);
  }
  for (const legacyField of ["checklistText", "giftCardsText", "customSectionsText", "iconDate", "iconTime", "iconLocation"]) {
    assert.doesNotMatch(editorHtml, new RegExp('name="' + legacyField + '"'), "legacy field still present: " + legacyField);
  }
  for (const id of ["checklist-section", "checklist-grid", "custom-sections", "date-icon", "time-icon", "location-icon"]) {
    assert.ok(previewHtml.includes(id), "preview missing " + id);
    assert.ok(publicHtml.includes(id), "public page missing " + id);
  }
});
