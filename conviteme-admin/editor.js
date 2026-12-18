(() => {
  const $ = id => document.getElementById(id);
  const cfg = window.CONVITEME_SUPABASE || {};
  const ready = cfg.url && cfg.anonKey && !cfg.url.includes("SEU-PROJETO") && !cfg.anonKey.includes("SUA_CHAVE");
  const client = ready && window.supabase ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;
  const id = new URLSearchParams(location.search).get("id");
  let order = null;
  let eventConfig = {};
  let galleryItems = [];
  let galleryPending = [];
  let galleryPreviewUrls = [];
  const form = $("custom-form");

  const val = name => form.elements[name]?.value ?? "";
  const set = (name, value) => { if (form.elements[name] != null && value != null) form.elements[name].value = value; };
  const checked = name => !!form.elements[name]?.checked;
  const setCheck = (name, value) => { if (form.elements[name]) form.elements[name].checked = !!value; };
  const showError = message => {
    const el = $("editor-error");
    el.textContent = message || "";
    el.classList.toggle("visible", !!message);
    el.classList.remove("success");
  };
  const showSuccess = message => {
    const el = $("editor-error");
    el.textContent = message;
    el.classList.add("visible", "success");
  };
  const showPublished = url => {
    const el = $("editor-error");
    el.replaceChildren(document.createTextNode("Convite publicado com sucesso. "));
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "Abrir convite publicado";
    el.appendChild(link);
    el.classList.add("visible", "success");
  };
  const dateLabel = date => date
    ? new Date(date + "T12:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })
    : "";

  const models = Array.isArray(window.CONVITEME_MODELS) ? window.CONVITEME_MODELS : [];
  const themePresets = Object.fromEntries(models.map(model => [model.name, model.colors]));
  const themeFields = ["introBackground", "background", "surface", "headingColor", "contentTitleColor", "introTextColor", "eyebrowColor", "textColor", "accent", "envelopeColor", "highlightColor", "closingBackground"];
  const enhancedEnabled = () => Number(eventConfig.featureSetVersion) >= 2;
  const BLOCK_ICONS = ["✨","🎉","🎈","🎁","🧸","👕","👟","🩱","🧴","📍","🕒","🎂","🌸","🦋","🚗","🍰","📸","💡","🎨","🎮","📚","🧢","🧥","🧦","🧻","🍼","🧸","🌷","⭐","💛"];
  const parseStructuredLines = (value, limit = 8) => String(value || "").split(/\r?\n/)
    .map(line => line.split("|").map(part => part.trim()))
    .filter(parts => parts.length >= 2 && parts[1])
    .slice(0, limit)
    .map(parts => ({ icon: (parts[0] || "✨").slice(0, 8), title: parts[1].slice(0, 80), detail: (parts[2] || "").slice(0, 220) }));

  function renderBlockBuilder(type, items = []) {
    const container = $(type + "-builder");
    if (!container) return;
    container.replaceChildren();
    const list = Array.isArray(items) ? items : [];
    if (!list.length) {
      const empty = document.createElement("div");
      empty.className = "builder-empty";
      empty.textContent = type === "checklist" ? "Nenhum item adicionado. Use o botão abaixo para começar." : type === "giftCards" ? "Nenhuma sugestão cadastrada ainda." : "Nenhuma informação adicional cadastrada.";
      container.appendChild(empty);
    }
    list.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "builder-item";
      const top = document.createElement("div");
      top.className = "builder-item-top";
      const title = document.createElement("strong");
      title.textContent = (type === "checklist" ? "Item " : type === "giftCards" ? "Presente " : "Informação ") + (index + 1);
      const remove = document.createElement("button");
      remove.type = "button"; remove.className = "builder-remove"; remove.dataset.removeBlock = type; remove.dataset.index = String(index); remove.textContent = "Remover";
      top.append(title, remove);
      const fields = document.createElement("div");
      fields.className = "builder-item-fields";
      const iconLabel = document.createElement("label");
      iconLabel.className = "builder-icon-field";
      iconLabel.textContent = "Símbolo";
      const icon = document.createElement("select");
      icon.dataset.blockField = "icon";
      BLOCK_ICONS.forEach(value => { const option = document.createElement("option"); option.value=value; option.textContent=value; icon.appendChild(option); });
      const selectedIcon = item.icon || "✨";
      if (!Array.from(icon.options).some(o=>o.value===selectedIcon)) { const option=document.createElement("option"); option.value=selectedIcon; option.textContent=selectedIcon; icon.appendChild(option); }
      icon.value = selectedIcon;
      iconLabel.appendChild(icon);
      const titleLabel = document.createElement("label");
      titleLabel.textContent = type === "customSections" ? "Título da informação" : type === "giftCards" ? "Nome do presente" : "Nome do item";
      const titleInput = document.createElement("input");
      titleInput.type="text"; titleInput.maxLength=80; titleInput.placeholder=type === "customSections" ? "Ex.: Programação" : type === "giftCards" ? "Ex.: Camiseta" : "Ex.: Roupa de banho";
      titleInput.value=item.title || ""; titleInput.dataset.blockField="title"; titleLabel.appendChild(titleInput);
      fields.append(iconLabel,titleLabel);
      const detailLabel = document.createElement("label");
      detailLabel.textContent = type === "customSections" ? "Descrição" : "Detalhes (opcional)";
      const detailInput = document.createElement("textarea");
      detailInput.rows=2; detailInput.maxLength=220; detailInput.placeholder=type === "giftCards" ? "Ex.: Tamanho 6 anos" : type === "checklist" ? "Ex.: Leve uma troca extra." : "Escreva uma orientação ou explicação.";
      detailInput.value=item.detail || ""; detailInput.dataset.blockField="detail"; detailLabel.appendChild(detailInput);
      card.append(top,fields,detailLabel);
      container.appendChild(card);
    });
  }
  function readBlockBuilder(type) {
    const container=$(type+"-builder");
    return container ? Array.from(container.querySelectorAll(".builder-item")).map(card=>({
      icon:card.querySelector('[data-block-field="icon"]')?.value || "✨",
      title:card.querySelector('[data-block-field="title"]')?.value.trim() || "",
      detail:card.querySelector('[data-block-field="detail"]')?.value.trim() || ""
    })) : [];
  }
  function collectBlockBuilder(type) {
    return readBlockBuilder(type).filter(item=>item.title).slice(0,type==="customSections"?4:8);
  }
  function addBlock(type) {
    const items=readBlockBuilder(type);
    if(items.length >= (type==="customSections"?4:8)) { showError("Limite atingido para este tipo de conteúdo."); return; }
    items.push({icon:type==="giftCards"?"🎁":"✨",title:"",detail:""});
    renderBlockBuilder(type,items);
    const input=$(type+"-builder")?.querySelector(".builder-item:last-child [data-block-field='title']");
    input?.focus();
    preview();
  }
  function ensureModelOption(name) {
    const select = form.elements.model;
    if (name && !Array.from(select.options).some(option => option.value === name)) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name + " (modelo anterior)";
      select.appendChild(option);
    }
  }
  models.forEach(model => {
    const option = document.createElement("option");
    option.value = model.name;
    option.textContent = model.name;
    form.elements.model.appendChild(option);
  });

  function makeConfig() {
    const date = val("date");
    const time = val("time") || "15:00";
    const gallery = [...galleryItems, ...galleryPreviewUrls];
    const gifts = val("giftsText").split(/\r?\n/).map(item => item.trim()).filter(Boolean);
    return {
      brand: "Convite.me",
      featureSetVersion: 2,
      visual: { icons: models.find(model => model.name === val("model"))?.visual || { date:"📅", time:"⏰", location:"📍", checklist:"📌" } },
      eventType: val("eventType") || "Evento",
      theme: {
        introBackground: val("introBackground"),
        primary: val("contentTitleColor"),
        heading: val("headingColor"),
        introText: val("introTextColor"),
        eyebrow: val("eyebrowColor"),
        accent: val("accent"),
        highlight: val("highlightColor"),
        background: val("background"),
        surface: val("surface"),
        text: val("textColor"),
        featureText: val("featureTextColor"),
        envelope: val("envelopeColor"),
        closingBackground: val("closingBackground"),
        rsvpButtonBackground: val("rsvpButtonBackground"),
        rsvpButtonText: val("rsvpButtonText"),
        mapButtonBackground: val("mapButtonBackground"),
        mapButtonText: val("mapButtonText"),
        fontHeading: "DM Serif Display",
        fontBody: "Manrope"
      },
      intro: {
        eyebrow: "Um convite especial",
        title: val("name") || "Você está convidado!",
        message: val("introMessage"),
        button: "ABRIR CONVITE",
        envelopeLabel: val("name")
      },
      event: {
        title: val("name"),
        name: val("name"),
        highlight: val("highlight"),
        description: val("description"),
        date: date ? date + "T" + time + ":00-03:00" : "",
        dateLabel: dateLabel(date),
        timeLabel: time ? "Às " + time : "",
        venue: val("venue"),
        address: val("address"),
        heroImage: eventConfig.event?.heroImage || "",
        backgroundVideo: "",
        video: eventConfig.event?.video || "",
        music: eventConfig.event?.music || ""
      },
      sections: {
        countdown: checked("countdown"),
        gallery: gallery.length > 0,
        video: !!eventConfig.event?.video,
        music: !!eventConfig.event?.music,
        gifts: collectBlockBuilder("giftCards").length > 0 || gifts.length > 0,
        checklist: collectBlockBuilder("checklist").length > 0,
        giftCards: collectBlockBuilder("giftCards").length > 0,
        customSections: collectBlockBuilder("customSections").length > 0
      },
      gallery,
      gifts,
      checklist: { title: val("checklistTitle") || "O que levar", intro: val("checklistIntro"), items: collectBlockBuilder("checklist") },
      giftCards: collectBlockBuilder("giftCards"),
      customSections: collectBlockBuilder("customSections"),
      rsvp: {
        enabled: checked("rsvpEnabled"),
        phone: val("phone"),
        message: "Olá! Confirmo minha presença no evento."
      },
      map: { enabled: checked("mapEnabled"), url: val("mapUrl") },
      footer: val("footer")
    };
  }

  function renderGallery() {
    const manager = $("gallery-manager");
    if (!manager) return;
    manager.replaceChildren();
    const entries = [
      ...galleryItems.map((url, index) => ({ url, label: "Remover foto", pending: false, index })),
      ...galleryPending.map((file, index) => ({ url: galleryPreviewUrls[index], label: "Remover foto", pending: true, index }))
    ];
    $("gallery-current").textContent = entries.length
      ? entries.length + " foto(s) na galeria. Você pode remover individualmente."
      : "Nenhuma foto na galeria.";
    if (!entries.length) {
      const empty = document.createElement("div");
      empty.className = "gallery-empty";
      empty.textContent = "As fotos adicionadas aparecerão aqui.";
      manager.appendChild(empty);
      return;
    }
    entries.forEach(item => {
      const card = document.createElement("div");
      card.className = "gallery-item" + (item.pending ? " pending" : "");
      const img = document.createElement("img");
      img.src = item.url;
      img.alt = "Foto da galeria";
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remover foto";
      remove.addEventListener("click", () => {
        if (item.pending) {
          galleryPending.splice(item.index, 1);
          galleryPreviewUrls.forEach(url => URL.revokeObjectURL(url));
          galleryPreviewUrls = galleryPending.map(file => URL.createObjectURL(file));
        } else {
          galleryItems.splice(item.index, 1);
        }
        renderGallery();
        preview();
      });
      card.append(img, remove);
      manager.appendChild(card);
    });
  }

  function preview() {
    if (!$("invite-preview")) return;
    $("invite-preview").src = "preview.html#" + encodeURIComponent(JSON.stringify(makeConfig()));
  }

  function renderMediaControls() {
    const event = eventConfig.event || {};
    const videoExists = !!event.video;
    const musicExists = !!event.music;
    $("video-current").textContent = videoExists ? "Vídeo já enviado." : "Nenhum vídeo enviado.";
    $("music-current").textContent = musicExists ? "Música já enviada." : "Nenhuma música enviada.";
    $("remove-video").hidden = !videoExists && !form.elements.videoFile.files.length;
    $("remove-music").hidden = !musicExists && !form.elements.musicFile.files.length;
  }
  function hydrate() {
    const c = eventConfig || {};
    const e = c.event || {};
    const t = c.theme || {};
    const intro = c.intro || {};
    const r = c.rsvp || {};
    const m = c.map || {};
    const sections = c.sections || {};

    const selectedModel = order.model_name || "Jardim Encantado";
    const enhancedSection = $("enhanced-content-section");
    if (enhancedSection) enhancedSection.hidden = false;
    const legacyGifts = $("legacy-gifts-field");
    if (legacyGifts) legacyGifts.hidden = false;
    ensureModelOption(selectedModel);
    set("model", selectedModel);
    const preset = themePresets[selectedModel] || themePresets["Jardim Encantado"] || [];
    set("eventType", c.eventType || "Aniversário infantil");
    set("name", e.name || order.event_name);
    set("highlight", e.highlight || "Vamos comemorar!");
    set("description", e.description || "Venha compartilhar esse momento especial conosco.");
    set("date", e.date?.slice(0, 10) || order.event_date);
    set("time", e.date?.slice(11, 16) || "15:00");
    set("venue", e.venue || "");
    set("address", e.address || "");
    set("introBackground", t.introBackground || preset[0] || "#18243d");
    set("headingColor", t.heading || t.primary || preset[3] || "#18243d");
    set("contentTitleColor", t.primary || preset[4] || "#18243d");
    set("introTextColor", t.introText || preset[5] || "#e2e6ed");
    set("eyebrowColor", t.eyebrow || t.highlight || preset[6] || "#f2d8a7");
    set("accent", t.accent || preset[8] || "#d98779");
    set("highlightColor", t.highlight || preset[10] || "#f2d8a7");
    set("background", t.background || preset[1] || "#f6f1e9");
    set("surface", t.surface || preset[2] || "#fffdf9");
    set("textColor", t.text || preset[7] || "#263247");
    set("featureTextColor", t.featureText || t.primary || preset[4] || "#b000d4");
    set("envelopeColor", t.envelope || t.accent || preset[9] || "#d98779");
    set("closingBackground", t.closingBackground || t.primary || preset[11] || "#18243d");
    set("rsvpButtonBackground", t.rsvpButtonBackground || t.accent || preset[8] || "#d98779");
    set("rsvpButtonText", t.rsvpButtonText || "#ffffff");
    set("mapButtonBackground", t.mapButtonBackground || t.surface || preset[2] || "#fffdf9");
    set("mapButtonText", t.mapButtonText || t.primary || preset[4] || "#18243d");
    set("checklistTitle", c.checklist?.title || "O que levar");
    set("checklistIntro", c.checklist?.intro || "");
    renderBlockBuilder("checklist", c.checklist?.items || []);
    renderBlockBuilder("giftCards", c.giftCards || []);
    renderBlockBuilder("customSections", c.customSections || []);
    set("introMessage", intro.message || "Preparamos um momento especial para celebrar. Será uma alegria ter você com a gente.");
    set("footer", c.footer || "Sua presença é o presente mais especial!");
    set("giftsText", (c.gifts || []).join("\n"));
    setCheck("countdown", sections.countdown !== false);
    setCheck("rsvpEnabled", !!r.enabled);
    set("phone", r.phone || "");
    setCheck("mapEnabled", !!m.enabled);
    set("mapUrl", m.url || "");

    $("hero-current").textContent = e.heroImage ? "Imagem principal já enviada." : "Nenhuma imagem enviada.";
    renderMediaControls();
    galleryItems = Array.from(new Set(c.gallery || []));
    galleryPending = [];
    renderGallery();
    preview();
  }

  function mediaUrls(config) {
    const event = config?.event || {};
    return new Set([
      event.heroImage,
      event.video,
      event.music,
      ...(Array.isArray(config?.gallery) ? config.gallery : [])
    ].filter(value => typeof value === "string" && value.startsWith("http")));
  }

  function storagePathFromPublicUrl(value) {
    try {
      const url = new URL(value);
      const projectUrl = new URL(cfg.url);
      if (url.origin !== projectUrl.origin) return null;
      const prefix = "/storage/v1/object/public/conviteme-media/";
      if (!url.pathname.startsWith(prefix)) return null;
      const path = decodeURIComponent(url.pathname.slice(prefix.length));
      return path && !path.split("/").some(part => part === "." || part === "..") ? path : null;
    } catch (_) {
      return null;
    }
  }

  async function removeUnusedMedia(previousConfig, nextConfig) {
    const nextUrls = mediaUrls(nextConfig);
    const paths = [...mediaUrls(previousConfig)]
      .filter(url => !nextUrls.has(url))
      .map(storagePathFromPublicUrl)
      .filter(Boolean);
    if (!paths.length) return 0;
    const { error } = await client.storage.from("conviteme-media").remove(paths);
    if (error) throw error;
    return paths.length;
  }

  async function upload(file, kind, index = 0) {
    if (!file) return null;
    if (file.size > 50 * 1024 * 1024) throw new Error("O arquivo excede o limite de 50 MB.");
    const safe = file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-").slice(-90);
    const path = order.id + "/" + kind + "-" + Date.now() + "-" + index + "-" + safe;
    const { error } = await client.storage.from("conviteme-media").upload(path, file, {
      upsert: false,
      contentType: file.type
    });
    if (error) throw error;
    return client.storage.from("conviteme-media").getPublicUrl(path).data.publicUrl;
  }

  async function save() {
    if (!client || !order) throw new Error("Conexão ou pedido indisponível.");
    const buttons = [$("save-top"), form.querySelector('[type="submit"]')];
    buttons.forEach(button => { button.disabled = true; button.textContent = "Salvando…"; });
    try {
      const previousConfig = order.event_config || {};
      const config = makeConfig();
      const hero = await upload(form.elements.heroFile.files[0], "hero");
      const galleryUploaded = await Promise.all(galleryPending.map((file, index) => upload(file, "gallery", index)));
      const video = await upload(form.elements.videoFile.files[0], "video");
      const music = await upload(form.elements.musicFile.files[0], "music");

      config.event.heroImage = hero || eventConfig.event?.heroImage || "";
      config.gallery = [...galleryItems, ...galleryUploaded.filter(Boolean)];
      config.sections.gallery = config.gallery.length > 0;
      if (video) {
        config.event.video = video;
        config.sections.video = true;
      }
      if (music) {
        config.event.music = music;
        config.sections.music = true;
      }

      const { error } = await client.from("orders").update({
        model_name: val("model"),
        event_name: val("name"),
        event_date: val("date"),
        event_config: config,
        status: order.status === "Novo" ? "Em produção" : order.status
      }).eq("id", order.id);
      if (error) throw error;

      // Só remove mídias antigas depois de confirmar a gravação da nova configuração.
      let cleanupWarning = "";
      try {
        const removedCount = await removeUnusedMedia(previousConfig, config);
        if (removedCount) cleanupWarning = " " + removedCount + " arquivo(s) antigo(s) removido(s) do armazenamento.";
      } catch (cleanupError) {
        cleanupWarning = " A personalização foi salva, mas não foi possível limpar todos os arquivos antigos: " + (cleanupError.message || "erro no Storage") + ".";
      }

      eventConfig = config;
      order.event_config = config;
      order.event_name = val("name");
      order.event_date = val("date");
      if (order.status === "Novo") order.status = "Em produção";
      form.elements.heroFile.value = "";
      form.elements.galleryFiles.value = "";
      galleryItems = config.gallery;
      galleryPending = [];
      galleryPreviewUrls.forEach(url => URL.revokeObjectURL(url));
      galleryPreviewUrls = [];
      form.elements.videoFile.value = "";
      form.elements.musicFile.value = "";
      hydrate();
      showSuccess("Personalização salva no pedido." + cleanupWarning);
    } finally {
      buttons.forEach((button, index) => {
        button.disabled = false;
        button.textContent = index ? "Salvar personalização" : "Salvar alterações";
      });
    }
  }

  async function publish() {
    if (!client || !order) throw new Error("Conexão ou pedido indisponível.");
    await save();

    // Slug limpo, baseado somente no nome do evento.
    const baseSlug = (val("name").toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60)
      .replace(/-+$/g, "")) || "convite";

    // Evita colisões tanto com convites atuais quanto com aliases históricos.
    async function isSlugTaken(candidate) {
      const { data: current, error: currentError } = await client
        .from("orders").select("id").eq("public_slug", candidate).neq("id", order.id).maybeSingle();
      if (currentError) throw currentError;
      if (current) return true;

      const { data: alias, error: aliasError } = await client
        .from("invitation_slug_aliases").select("order_id").eq("slug", candidate).maybeSingle();
      if (aliasError) throw aliasError;
      return !!alias && alias.order_id !== order.id;
    }

    let slug = baseSlug;
    let suffix = 2;
    while (await isSlugTaken(slug)) {
      const ending = "-" + suffix++;
      slug = baseSlug.slice(0, 60 - ending.length).replace(/-+$/g, "") + ending;
    }

    // Mantém qualquer endereço anterior acessível após a troca do slug.
    if (order.public_slug && order.public_slug !== slug) {
      const { data: existingAlias, error: lookupError } = await client
        .from("invitation_slug_aliases").select("order_id").eq("slug", order.public_slug).maybeSingle();
      if (lookupError) throw lookupError;
      if (existingAlias && existingAlias.order_id !== order.id) {
        throw new Error("Não foi possível preservar o endereço antigo porque ele está associado a outro convite.");
      }
      if (!existingAlias) {
        const { error: aliasError } = await client.from("invitation_slug_aliases").insert({
          slug: order.public_slug,
          order_id: order.id
        });
        if (aliasError) throw aliasError;
      }
    }

    const publicUrl = location.origin + "/i/" + encodeURIComponent(slug);
    const directPublicUrl = location.origin + "/conviteme-admin/convite.html?slug=" + encodeURIComponent(slug);
    const { error } = await client.from("orders").update({
      public_slug: slug,
      legacy_slug: order.public_slug && order.public_slug !== slug
        ? (order.legacy_slug || order.public_slug)
        : (order.legacy_slug || null),
      published_url: publicUrl,
      status: "Publicado"
    }).eq("id", order.id);
    if (error) throw error;

    order.public_slug = slug;
    order.published_url = publicUrl;
    order.status = "Publicado";
    showPublished(directPublicUrl);
  }

  async function init() {
    if (!id) {
      showError("Pedido não informado.");
      return;
    }
    if (!client) {
      showError("Supabase ainda não configurado. É necessário conectar o projeto e aplicar as migrações 001 e 002.");
      return;
    }
    const { data: { session } } = await client.auth.getSession();
    if (!session) {
      location.href = "index.html";
      return;
    }
    const { data: profile, error: profileError } = await client.from("admin_profiles")
      .select("role").eq("user_id", session.user.id).maybeSingle();
    if (profileError || !profile) {
      await client.auth.signOut();
      location.href = "index.html";
      return;
    }
    const { data, error } = await client.from("orders").select("*").eq("id", id).single();
    if (error) {
      showError("Não foi possível carregar o pedido: " + error.message);
      return;
    }
    order = data;
    eventConfig = data.event_config || {};
    $("editor-title").textContent = "Personalizar: " + data.event_name;
    hydrate();
  }

  $("remove-video").addEventListener("click", () => {
    form.elements.videoFile.value = "";
    eventConfig.event = { ...(eventConfig.event || {}), video: "" };
    eventConfig.sections = { ...(eventConfig.sections || {}), video: false };
    renderMediaControls();
    preview();
    showSuccess("Vídeo removido. Clique em Salvar alterações para confirmar.");
  });
  $("remove-music").addEventListener("click", () => {
    form.elements.musicFile.value = "";
    eventConfig.event = { ...(eventConfig.event || {}), music: "" };
    eventConfig.sections = { ...(eventConfig.sections || {}), music: false };
    renderMediaControls();
    preview();
    showSuccess("Música removida. Clique em Salvar alterações para confirmar.");
  });
  form.elements.videoFile.addEventListener("change", renderMediaControls);
  form.elements.musicFile.addEventListener("change", renderMediaControls);
  form.elements.galleryFiles.addEventListener("change", () => {
    const selected = Array.from(form.elements.galleryFiles.files || []);
    galleryPending.push(...selected);
    galleryPreviewUrls.forEach(url => URL.revokeObjectURL(url));
    galleryPreviewUrls = galleryPending.map(file => URL.createObjectURL(file));
    form.elements.galleryFiles.value = "";
    renderGallery();
    preview();
  });
  form.addEventListener("click", event => {
    const add=event.target.closest("[data-add-block]");
    if(add) { addBlock(add.dataset.addBlock); return; }
    const remove=event.target.closest("[data-remove-block]");
    if(remove) {
      const type=remove.dataset.removeBlock, index=Number(remove.dataset.index);
      const items=readBlockBuilder(type); items.splice(index,1); renderBlockBuilder(type,items); preview();
    }
  });
  ["checklist","giftCards","customSections"].forEach(type=>renderBlockBuilder(type,[]));
  form.addEventListener("input", preview);
  form.addEventListener("change", preview);
  form.elements.model.addEventListener("change", () => {
    const preset = themePresets[val("model")];
    if (preset) {
      themeFields.forEach((name, index) => set(name, preset[index]));
      preview();
    }
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    try { await save(); }
    catch (error) { showError("Falha ao salvar: " + (error.message || error)); }
  });
  $("save-top").addEventListener("click", async () => {
    try { await save(); }
    catch (error) { showError("Falha ao salvar: " + (error.message || error)); }
  });
  $("publish-top").addEventListener("click", async () => {
    try { await publish(); }
    catch (error) { showError("Falha ao publicar: " + (error.message || error)); }
  });
  $("back-button").addEventListener("click", () => { location.href = "index.html"; });
  init().catch(error => showError(error.message || "Erro ao iniciar editor."));
})();
