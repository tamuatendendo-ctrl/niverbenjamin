(() => {
  const cfg = window.EVENT_CONFIG;
  if (!cfg) { console.error("Convite.me: config.js não foi carregado."); return; }
  const $ = (id) => document.getElementById(id);
  const setText = (id, value) => { if ($(id) && value != null) $(id).textContent = value; };
  const setVisible = (id, visible) => { if ($(id)) $(id).classList.toggle("hidden", !visible); };

  const theme = cfg.theme || {};
  const root = document.documentElement;
  [["--primary",theme.primary],["--heading-color",theme.heading],["--intro-text",theme.introText],["--eyebrow-color",theme.eyebrow],["--accent",theme.accent],["--highlight",theme.highlight],["--background",theme.background],["--text",theme.text],["--intro-background",theme.introBackground],["--surface",theme.surface],["--envelope",theme.envelope],["--closing-background",theme.closingBackground],["--feature-card-text",theme.featureText],["--rsvp-button-bg",theme.rsvpButtonBackground || theme.accent || "#d98779"],["--rsvp-button-text",theme.rsvpButtonText || "#ffffff"],["--map-button-bg",theme.mapButtonBackground || theme.surface || "#fffdf9"],["--map-button-text",theme.mapButtonText || theme.primary || "#18243d"]]
    .forEach(([key,value]) => { if (value) root.style.setProperty(key,value); });
  if (theme.fontHeading) root.style.setProperty("--heading", '"' + theme.fontHeading + '", Georgia, serif');
  if (theme.fontBody) root.style.setProperty("--body", '"' + theme.fontBody + '", Arial, sans-serif');

  const intro = cfg.intro || {}, event = cfg.event || {}, sections = cfg.sections || {};
  setText("intro-eyebrow", intro.eyebrow);
  setText("intro-title", intro.title);
  setText("intro-message", intro.message);
  setText("open-invite", intro.button || "ABRIR CONVITE");
  setText("envelope-label", intro.envelopeLabel);
  setText("event-type", (cfg.eventType || "EVENTO").toUpperCase());
  setText("event-name", event.name || event.title || "Um momento especial");
  setText("event-highlight", event.highlight);
  setText("event-description", event.description);
  setText("date-label", event.dateLabel);
  setText("time-label", event.timeLabel);
  setText("venue", event.venue);
  setText("address", event.address);
  if (Number(cfg.featureSetVersion) >= 2) {
    $("event-details")?.classList.add("event-details-enhanced");
    // Ícones semânticos: não variam conforme o tema para evitar símbolos sem relação com o dado.
    setText("date-icon", "📅");
    setText("time-icon", "🕒");
    setText("location-icon", "📍");
  }
  setText("footer-message", cfg.footer);

  const heroArt = $("hero-art"), heroImage = $("hero-image");
  if (event.heroImage) {
    heroImage.hidden = false;
    heroImage.src = event.heroImage;
    heroImage.addEventListener("error", () => {
      heroImage.hidden = true;
      heroArt.classList.add("no-image");
    }, {once:true});
  } else {
    heroImage.hidden = true;
    heroArt.classList.add("no-image");
  }

  if (event.backgroundVideo) {
    const bg = $("background-video");
    bg.src = event.backgroundVideo;
    $("video-background").classList.add("active");
  }

  setVisible("countdown-section", !!sections.countdown && !!event.date);
  let countdownTimer;
  const target = event.date ? new Date(event.date).getTime() : NaN;
  function updateCountdown() {
    if (!Number.isFinite(target)) return;
    const remaining = target - Date.now();
    if (remaining <= 0) {
      ["days","hours","minutes","seconds"].forEach(id => setText(id,"00"));
      $("countdown-finished").classList.remove("hidden");
      return;
    }
    const values = [
      Math.floor(remaining/86400000),
      Math.floor((remaining%86400000)/3600000),
      Math.floor((remaining%3600000)/60000),
      Math.floor((remaining%60000)/1000)
    ];
    ["days","hours","minutes","seconds"].forEach((id,i) => setText(id,String(values[i]).padStart(2,"0")));
  }
  if (sections.countdown && Number.isFinite(target)) {
    updateCountdown();
    countdownTimer = window.setInterval(updateCountdown,1000);
  }

  if (sections.video && event.video) {
    $("event-video").src = event.video;
    setVisible("video-section",true);
  }
  if (sections.gallery && Array.isArray(cfg.gallery) && cfg.gallery.length) {
    const grid = $("gallery-grid");
    cfg.gallery.forEach((src) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = "Foto do evento";
      grid.appendChild(img);
    });
    setVisible("gallery-section",true);
  }
  if (sections.giftCards && Array.isArray(cfg.giftCards) && cfg.giftCards.length) {
    const grid = $("gift-grid");
    grid.classList.add("gift-grid-enhanced");
    cfg.giftCards.forEach(gift => {
      const item = document.createElement("article");
      item.className = "gift-card";
      const icon = document.createElement("span");
      icon.className = "feature-icon";
      icon.textContent = gift.icon || "🎁";
      const copy = document.createElement("div");
      copy.className = "feature-copy";
      const title = document.createElement("strong");
      title.textContent = gift.title || "Sugestão";
      copy.appendChild(title);
      if (gift.detail) {
        const detail = document.createElement("small");
        detail.textContent = gift.detail;
        copy.appendChild(detail);
      }
      item.append(icon, copy);
      grid.appendChild(item);
    });
    setVisible("gifts-section",true);
  } else if (sections.gifts && Array.isArray(cfg.gifts) && cfg.gifts.length) {
    const grid = $("gift-grid");
    cfg.gifts.forEach(gift => {
      const item = document.createElement("div");
      item.className = "gift-item";
      item.textContent = gift;
      grid.appendChild(item);
    });
    setVisible("gifts-section",true);
  }

  if (Number(cfg.featureSetVersion) >= 2 && sections.checklist && cfg.checklist?.items?.length) {
    setText("checklist-icon", cfg.visual?.icons?.checklist || "📌");
    setText("checklist-title", cfg.checklist.title || "Não esqueça!");
    setText("checklist-intro", cfg.checklist.intro || "");
    const grid = $("checklist-grid");
    cfg.checklist.items.forEach(entry => {
      const card = document.createElement("article");
      card.className = "checklist-item";
      const icon = document.createElement("span");
      icon.className = "feature-icon";
      icon.textContent = entry.icon || "✨";
      const copy = document.createElement("div");
      copy.className = "feature-copy";
      const title = document.createElement("strong");
      title.textContent = entry.title || "";
      copy.appendChild(title);
      if (entry.detail) {
        const detail = document.createElement("small");
        detail.textContent = entry.detail;
        copy.appendChild(detail);
      }
      card.append(icon, copy);
      grid.appendChild(card);
    });
    setVisible("checklist-section", true);
  }

  if (Number(cfg.featureSetVersion) >= 2 && sections.customSections && Array.isArray(cfg.customSections)) {
    const container = $("custom-sections");
    cfg.customSections.slice(0, 4).forEach(section => {
      const card = document.createElement("section");
      card.className = "custom-info-card section-card";
      const icon = document.createElement("span");
      icon.className = "feature-icon";
      icon.textContent = section.icon || "✨";
      const title = document.createElement("h2");
      title.textContent = section.title || "";
      const detail = document.createElement("p");
      detail.textContent = section.detail || "";
      card.append(icon, title, detail);
      container.appendChild(card);
    });
  }

  const rsvp = cfg.rsvp || {};
  if (rsvp.enabled && rsvp.phone) {
    const phone = String(rsvp.phone).replace(/[^0-9]/g,"");
    const link = "https://wa.me/" + phone + "?text=" + encodeURIComponent(rsvp.message || "Olá! Confirmo minha presença.");
    $("rsvp-button").href = link;
    setVisible("rsvp-button",true);
  }
  if (cfg.map && cfg.map.enabled && cfg.map.url) {
    $("map-button").href = cfg.map.url;
    setVisible("map-button",true);
  }

  if (sections.music && event.music) {
    const audio = $("event-music"), button = $("music-button");
    audio.src = event.music;
    setVisible("music-button",true);
    button.addEventListener("click", async () => {
      if (audio.paused) {
        try { await audio.play(); button.textContent = "Ⅱ PAUSAR MÚSICA"; }
        catch (error) { button.textContent = "TOQUE PARA TENTAR NOVAMENTE"; }
      } else {
        audio.pause();
        button.textContent = "♫ ATIVAR MÚSICA";
      }
    });
  }

  // Só revela a página depois que a configuração e todos os componentes foram aplicados.
  $("page").style.visibility = "visible";

  $("open-invite").addEventListener("click", () => {
    const button = $("open-invite");
    if (button.disabled) return;
    button.disabled = true;
    $("envelope-scene").classList.add("opening");
    window.setTimeout(() => {
      $("intro").classList.add("dismissed");
      $("page").removeAttribute("inert");
    }, 1350);
    window.setTimeout(() => $("intro").remove(), 2050);
  });

  window.addEventListener("pagehide", () => {
    if (countdownTimer) window.clearInterval(countdownTimer);
  });
})();
