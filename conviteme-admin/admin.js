(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.CONVITEME_SUPABASE || {};
  const configured = typeof cfg.url === "string" && /^https:\/\//.test(cfg.url) &&
    typeof cfg.anonKey === "string" && cfg.anonKey.length > 20 &&
    !cfg.url.includes("SEU-PROJETO") && !cfg.anonKey.includes("SUA_CHAVE");
  let client = null;
  let orders = [];
  let currentUser = null;

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const dateFmt = (value) => value ? new Date(value + "T12:00:00").toLocaleDateString("pt-BR") : "—";
  const statusClass = (status) => status === "Publicado" ? "live" :
    status === "Em produção" ? "progress" :
    status === "Aguardando aprovação" ? "review" : "";
  const showError = (message) => { $("login-error").textContent = message || ""; };
  const publicInvitationUrl = (item) => {
    let slug = (item.public_slug || "").trim();
    if (!slug && item.published_url) {
      try { const parsed = new URL(item.published_url, location.origin); slug = parsed.searchParams.get("slug") || ""; } catch (_) {}
    }
    return item.status === "Publicado" && slug ? location.origin + "/i/" + encodeURIComponent(slug) : "";
  };

  const models = Array.isArray(window.CONVITEME_MODELS) ? window.CONVITEME_MODELS : [];
  const modelColors = (model) => (model.colors || []).slice(0, 4);
  function populateModelOptions() {
    const select = $("order-form")?.elements.model;
    if (!select) return;
    select.replaceChildren(...models.map(model => {
      const option = document.createElement("option");
      option.value = model.name;
      option.textContent = (model.visual?.date || model.icon || "✦") + " " + model.name;
      return option;
    }));
  }
  function renderModelCatalog() {
    const container = $("model-catalog");
    if (!container) return;
    container.innerHTML = models.map((model, index) => {
      const swatches = modelColors(model).map(color => '<span class="model-swatch" style="background:' + color + '"></span>').join("");
      return '<article class="model-card"><div class="model-art" style="background:linear-gradient(145deg,' + model.colors[1] + ',' + model.colors[2] + ')"><span>' + escapeHtml(model.visual?.date || model.icon) + ' ' + escapeHtml(model.visual?.time || '') + ' ' + escapeHtml(model.visual?.location || '') + '</span><b>' + escapeHtml(model.name) + '</b><small>' + escapeHtml(model.category) + '</small></div><div class="model-info"><span class="tag">MODELO ' + String(index + 1).padStart(2, "0") + '</span><h3>' + escapeHtml(model.name) + '</h3><p>' + escapeHtml(model.description) + '</p><div class="model-swatches" aria-label="Cores do modelo">' + swatches + '</div></div></article>';
    }).join("");
    if (!models.length) container.textContent = "Nenhum modelo cadastrado.";
  }

  function setAuthenticated(user) {
    currentUser = user;
    document.body.classList.toggle("authenticated", Boolean(user));
    $("login-screen").hidden = Boolean(user);
    $("admin-email").innerHTML = escapeHtml(user?.email || "Administrador") + "<small>Conta autenticada</small>";
  }

  async function checkAdmin(user) {
    const { data, error } = await client.from("admin_profiles")
      .select("role").eq("user_id", user.id).maybeSingle();
    if (error) throw error;
    if (!data || !["admin", "operator"].includes(data.role)) {
      await client.auth.signOut();
      throw new Error("Esta conta não possui permissão para acessar o painel. Solicite ao administrador a liberação do seu perfil.");
    }
  }

  async function loadOrders() {
    const { data, error } = await client.from("orders").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    orders = data || [];
    render();
  }

  function render() {
    $("stat-total").textContent = orders.length;
    $("stat-progress").textContent = orders.filter(x => x.status === "Em produção").length;
    $("stat-review").textContent = orders.filter(x => x.status === "Aguardando aprovação").length;
    $("stat-live").textContent = orders.filter(x => x.status === "Publicado").length;
    const query = $("search").value.toLowerCase();
    const filter = $("status-filter").value;
    const list = orders.filter((item) =>
      (!filter || item.status === filter) &&
      [item.client_name, item.event_name, item.id].join(" ").toLowerCase().includes(query));
    $("empty").hidden = list.length > 0;
    $("orders-body").innerHTML = list.map((item) => `
      <tr>
        <td><strong>${escapeHtml(item.client_name)}</strong><small>${escapeHtml(item.event_name)} · ${escapeHtml(item.id.slice(0, 8))}</small></td>
        <td><span class="order-model-name">${escapeHtml(item.model_name)}</span>${Number(item.event_config?.featureSetVersion) >= 2 ? '<span class="model-version-badge" title="Recursos avançados disponíveis">✦ RECURSOS V2</span>' : ""}</td>
        <td>${dateFmt(item.event_date)}</td>
        <td><span class="status ${statusClass(item.status)}">${escapeHtml(item.status)}</span></td>
        <td><div class="order-actions">${publicInvitationUrl(item) ? '<button type="button" class="copy-row-link" data-copy-url="' + escapeHtml(publicInvitationUrl(item)) + '">Copiar URL</button>' : ""}<button class="action-link" data-id="${escapeHtml(item.id)}">Gerenciar →</button></div></td>
      </tr>`).join("");
  }

  async function startSession() {
    if (!configured || !window.supabase?.createClient) {
      showError("Integração ainda não configurada. Preencha a URL e a chave pública em supabase-config.js.");
      return;
    }
    client = window.supabase.createClient(cfg.url, cfg.anonKey);
    const { data: { session }, error } = await client.auth.getSession();
    if (error) { showError("Não foi possível verificar a sessão. Tente novamente."); return; }
    if (session?.user) await enterPanel(session.user);
    client.auth.onAuthStateChange((_event, sessionNow) => {
      if (!sessionNow) {
        orders = [];
        render();
        setAuthenticated(null);
      }
    });
  }

  async function enterPanel(user) {
    try {
      await checkAdmin(user);
      setAuthenticated(user);
      showError("");
      await loadOrders();
    } catch (error) {
      setAuthenticated(null);
      showError(error.message || "Não foi possível validar o perfil administrativo.");
    }
  }

  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!configured) {
      showError("Configure primeiro a URL e a chave pública do Supabase em supabase-config.js.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const submit = event.currentTarget.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Entrando…";
    showError("");
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: String(form.get("email")).trim(),
        password: String(form.get("password"))
      });
      if (error) throw error;
      await enterPanel(data.user);
    } catch (error) {
      showError(error.message || "Falha no login. Confira suas credenciais.");
    } finally {
      submit.disabled = false;
      submit.textContent = "Entrar no painel";
    }
  });

  $("logout").addEventListener("click", async () => {
    if (client) await client.auth.signOut();
  });

  $("new-order").addEventListener("click", () => $("order-dialog").showModal());
  ["close-dialog", "cancel-dialog"].forEach((id) =>
    $(id).addEventListener("click", () => $("order-dialog").close()));
  $("close-detail").addEventListener("click", () => $("detail-dialog").close());

  $("order-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser) return;
    const orderForm = event.currentTarget;
    const form = new FormData(orderForm);
    const submit = event.currentTarget.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Salvando…";
    try {
      const payload = {
        client_name: String(form.get("client")).trim(),
        event_name: String(form.get("event")).trim(),
        model_name: String(form.get("model")),
        event_date: String(form.get("date")),
        notes: String(form.get("notes") || "").trim(),
        status: "Novo",
        event_config: { featureSetVersion: 2 },
        created_by: currentUser.id
      };
      const { error } = await client.from("orders").insert(payload);
      if (error) throw error;
      await loadOrders();
      orderForm.reset();
      $("order-dialog").close();
    } catch (error) {
      window.alert("Não foi possível salvar o pedido: " + (error.message || "erro inesperado"));
    } finally {
      submit.disabled = false;
      submit.textContent = "Salvar pedido";
    }
  });

  $("orders-body").addEventListener("click", async (event) => {
    const copyButton = event.target.closest("[data-copy-url]");
    if (copyButton) {
      const url = copyButton.dataset.copyUrl;
      try {
        await navigator.clipboard.writeText(url);
        copyButton.textContent = "Copiado!";
      } catch (_) {
        const field = document.createElement("textarea");
        field.value = url;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        copyButton.textContent = copied ? "Copiado!" : "Falha ao copiar";
      }
      return;
    }
    const button = event.target.closest("[data-id]");
    if (!button) return;
    const item = orders.find((entry) => entry.id === button.dataset.id);
    if (!item) return;
    $("detail-title").textContent = item.event_name;
    $("detail-content").innerHTML = `
      <div class="detail-row"><b>CLIENTE</b>${escapeHtml(item.client_name)}</div>
      <div class="detail-row"><b>MODELO</b>${escapeHtml(item.model_name)}</div>
      <div class="detail-row"><b>VERSÃO DO CONVITE</b>${Number(item.event_config?.featureSetVersion) >= 2 ? '<span class="model-version-badge">✦ RECURSOS V2 ATIVOS</span><p class="version-hint">Checklist ilustrado, cartões de presentes e seções personalizadas disponíveis no editor.</p>' : "Modelo legado"}</div>
      <div class="detail-row"><b>DATA DO EVENTO</b>${dateFmt(item.event_date)}</div>
      <div class="detail-row"><b>OBSERVAÇÕES</b>${escapeHtml(item.notes || "Nenhuma observação.")}</div>
      <div class="detail-row"><b>STATUS DA PRODUÇÃO</b>
        <select id="change-status">
          <option>Novo</option><option>Em produção</option>
          <option>Aguardando aprovação</option><option value="Publicado" disabled>Publicado</option>
        </select>
      </div>
      <div class="detail-row"><b>LINK PARA COMPARTILHAR</b>${(() => { const slug = (item.public_slug || "").trim(); const savedUrl = (item.published_url || "").trim(); let savedSlug = ""; try { const parsed = new URL(savedUrl, location.origin); savedSlug = parsed.searchParams.get("slug") || (parsed.pathname.split("/")[1] === "i" ? decodeURIComponent(parsed.pathname.split("/")[2] || "") : ""); } catch (_) {} const finalSlug = slug || savedSlug; const publicUrl = finalSlug ? location.origin + "/i/" + encodeURIComponent(finalSlug) : ""; return publicUrl ? '<div class="published-link"><code>' + escapeHtml(publicUrl) + '</code><button type="button" class="button secondary" id="copy-public-link" data-copy-url="' + escapeHtml(publicUrl) + '">Copiar link</button><a href="' + escapeHtml(publicUrl) + '" target="_blank" rel="noopener">Abrir convite ↗</a></div>' : "Link indisponível. Abra a personalização e publique novamente."; })()}</div>
      <div class="detail-actions"><a class="button primary" href="editor.html?id=${encodeURIComponent(item.id)}">Personalizar convite →</a>${Number(item.event_config?.featureSetVersion) >= 2 ? '<a class="button secondary" href="editor.html?id=' + encodeURIComponent(item.id) + '#enhanced-content-section">✦ Abrir recursos novos</a>' : ""}</div>`;
    const copyPublicLink = $("copy-public-link");
    if (copyPublicLink) copyPublicLink.addEventListener("click", async () => {
      const url = copyPublicLink.dataset.copyUrl;
      try {
        await navigator.clipboard.writeText(url);
        copyPublicLink.textContent = "Link copiado!";
      } catch (_) {
        const field = document.createElement("textarea");
        field.value = url;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        copyPublicLink.textContent = copied ? "Link copiado!" : "Não foi possível copiar";
      }
    });
    const select = $("change-status");
    select.value = item.status;
    select.addEventListener("change", async () => {
      select.disabled = true;
      const { error } = await client.from("orders").update({ status: select.value }).eq("id", item.id);
      if (error) {
        window.alert("Não foi possível atualizar o status: " + error.message);
        select.value = item.status;
        select.disabled = false;
        return;
      }
      await loadOrders();
      $("detail-dialog").close();
    });
    $("detail-dialog").showModal();
  });

  $("search").addEventListener("input", render);
  $("status-filter").addEventListener("change", render);
  populateModelOptions();
  renderModelCatalog();
  startSession();
})();