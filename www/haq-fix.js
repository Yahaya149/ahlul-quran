// =========================================================
// CANAL DE HAQ EXCLUSIVO (FILTRA E OCULTA TODOS OS OUTROS CANAIS)
// =========================================================

let activeHlsInstance = null;

function destroyHls() {
  if (activeHlsInstance) {
    try { activeHlsInstance.destroy(); } catch {}
    activeHlsInstance = null;
  }
}

function isOnlyHaqTV(ch) {
  const name = String(ch?.title || ch?.name || "").trim();
  return /haq/i.test(name);
}

function extractMovTVList(root) {
  if (Array.isArray(root?.data)) return root.data;
  if (root?.data && typeof root.data === "object") {
    for (const k of ["tv", "tvs", "channels", "content", "items", "list"]) {
      if (Array.isArray(root.data[k])) return root.data[k];
    }
  }
  return [];
}

async function movNativeGet(ep, extra = {}, off = null, lim = 100) {
  const t = movTimestamp();
  const s = await movSha256(`${t}|${MOVTV_CFG.secret}|${MOVTV_CFG.msisdn}|${MOVTV_CFG.deviceId}|android`);
  const p = new URLSearchParams({
    s,
    t,
    os: "android",
    language: MOVTV_CFG.language,
    msisdn: MOVTV_CFG.msisdn,
    did: MOVTV_CFG.deviceId,
    clientType: "Android",
    revision: MOVTV_CFG.revision,
    languageCode: MOVTV_CFG.language,
    countryCode: MOVTV_CFG.countryCode
  });
  if (off !== null) {
    p.set("offset", String(off));
    p.set("limit", String(lim || 100));
  }
  Object.entries(extra).forEach(([k, v]) => {
    if (v !== null && v !== undefined) p.set(k, String(v));
  });

  const url = `${MOVTV_CFG.base}${ep}?${p.toString()}`;
  const headers = {
    "X-Api-Key": MOVTV_CFG.apiKey,
    "Device-Id": MOVTV_CFG.deviceId,
    "Accept": "application/json"
  };

  const capHttp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp;
  if (capHttp && typeof capHttp.get === "function") {
    const res = await capHttp.get({ url, headers, connectTimeout: 15000, readTimeout: 15000 });
    if (res.status < 200 || res.status >= 300) throw new Error("HTTP " + res.status);
    return typeof res.data === "string" ? JSON.parse(res.data) : res.data;
  }

  const r = await fetch(url, { headers, cache: "no-store" });
  const text = await r.text();
  if (!r.ok) throw new Error("HTTP " + r.status);
  return JSON.parse(text);
}

// Carrega SOMENTE a Haq TV (descarta todos os outros canais)
async function loadHaqChannels() {
  const loader = $("loadingHaq");
  loader.classList.remove("hidden");
  loader.textContent = "Conectando ao Canal de Haq (Haq TV)...";
  try {
    const root1 = await movNativeGet("/partner/content/getAllTV", {}, 0, 100);
    if (root1 && root1.code !== undefined && Number(root1.code) !== 0) {
      throw new Error(root1.message || "Código " + root1.code);
    }

    let onlyHaq = extractMovTVList(root1).filter(isOnlyHaqTV);

    // Se a Haq TV não estiver nos 100 primeiros, verifica a página seguinte
    if (!onlyHaq.length) {
      try {
        const root2 = await movNativeGet("/partner/content/getAllTV", {}, 100, 100);
        onlyHaq = extractMovTVList(root2).filter(isOnlyHaqTV);
      } catch {}
    }

    haqState.channels = onlyHaq;
    haqState.loaded = true;
    loader.classList.add("hidden");
    renderHaqChannels();
    if (onlyHaq.length) showToast("Canal de Haq pronto!");
  } catch (err) {
    loader.innerHTML = `Não foi possível carregar o Canal de Haq (${err.message || "sem sinal"}). Verifique a rede e toque em Atualizar.`;
  }
}

// Renderiza EXCLUSIVAMENTE a Haq TV em destaque
function renderHaqChannels() {
  const grid = $("gridHaqCanais");
  grid.style.gridTemplateColumns = "1fr";
  const list = (haqState.channels || []).filter(isOnlyHaqTV);

  grid.innerHTML = "";
  if (!list.length) {
    grid.innerHTML = `<div class="reader-status">Canal de Haq não encontrado no sinal neste momento. Toque em "Atualizar Haq TV".</div>`;
    return;
  }

  list.forEach((ch) => {
    const name = String(ch.title || ch.name || "Haq TV").trim();
    const img = ch.thumb || ch.poster || ch.image || ch.cover || ch.logo || "";
    const card = document.createElement("div");
    card.className = "channel haq-highlight";
    card.innerHTML = `
      <div class="channel-poster">
        ${img ? `<img src="${img}" alt="${name}" onerror="this.style.display='none'" />` : `<span style="font-size:34px">📺</span>`}
        <span class="play-badge">⭐ ASSISTIR AO VIVO</span>
      </div>
      <div class="channel-title" style="font-size:15px;padding:12px">📺 ${name}</div>
    `;
    card.onclick = () => openHaqPlayer(ch);
    grid.appendChild(card);
  });
}

async function openHaqPlayer(ch) {
  if (!isOnlyHaqTV(ch)) return;
  const id = ch?.id || ch?.tv_id || ch?.tvId;
  const name = String(ch?.title || ch?.name || "Canal de Haq").trim();
  const modal = $("modalCanal"), video = $("videoCanal"), msg = $("playerMessageCanal");

  destroyHls();
  modal.classList.add("active");
  $("modalCanalTitle").textContent = name;
  video.pause();
  video.removeAttribute("src");
  video.load();
  msg.innerHTML = `<div class="mini-spinner"></div>Abrindo ${name}...`;
  msg.classList.add("show");

  try {
    const root = await movNativeGet("/partner/content/playTelevision", { tv_id: String(id) }, null);
    const cands = [
      root?.data?.media_url, root?.data?.mediaUrl, root?.data?.m3u8, root?.data?.m3u8_url,
      root?.data?.stream, root?.data?.stream_url, root?.data?.streamUrl,
      root?.data?.play_url, root?.data?.playUrl, root?.data?.url,
      root?.media_url, root?.mediaUrl, root?.m3u8, root?.stream_url, root?.url
    ];
    let url = cands.find((v) => typeof v === "string" && v.trim()) || "";
    if (!url) {
      const scan = (o) => {
        if (typeof o === "string" && /\.m3u8/i.test(o)) return o;
        if (Array.isArray(o)) { for (const x of o) { const f = scan(x); if (f) return f; } }
        else if (o && typeof o === "object") { for (const k of Object.keys(o)) { const f = scan(o[k]); if (f) return f; } }
        return "";
      };
      url = scan(root);
    }

    if (!url) {
      msg.innerHTML = "Stream do Canal de Haq indisponível no momento.";
      return;
    }

    const startHlsFallback = () => {
      if (window.Hls && window.Hls.isSupported() && /\.m3u8/i.test(url)) {
        destroyHls();
        activeHlsInstance = new window.Hls({ enableWorker: false });
        activeHlsInstance.loadSource(url);
        activeHlsInstance.attachMedia(video);
        activeHlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => {
          msg.classList.remove("show");
          video.play().catch(() => {});
        });
        activeHlsInstance.on(window.Hls.Events.ERROR, (_, data) => {
          if (data.fatal) msg.innerHTML = "Não foi possível reproduzir o Canal de Haq agora.";
        });
      } else {
        msg.innerHTML = "Não foi possível reproduzir o Canal de Haq no momento.";
      }
    };

    video.onerror = () => {
      video.onerror = null;
      startHlsFallback();
    };
    video.onplaying = () => msg.classList.remove("show");
    video.src = url;
    video.load();
    video.play().then(() => msg.classList.remove("show")).catch(() => {
      msg.classList.remove("show");
    });
  } catch (err) {
    msg.innerHTML = `Erro ao abrir Canal de Haq (${err.message || "rede"}). Tente novamente.`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Oculta pesquisa e botão "Todos os Canais MOVTV" para deixar SOMENTE a Haq TV
  const filters = $("haq-filters");
  if (filters) filters.classList.add("hidden");
  const searchBox = $("searchHaqCanais")?.closest(".search-box");
  if (searchBox) searchBox.classList.add("hidden");

  if ($("btn-reload-haq")) {
    $("btn-reload-haq").textContent = "↻ Atualizar Haq TV";
    $("btn-reload-haq").onclick = loadHaqChannels;
  }

  if ($("btn-watch-haq-direct")) {
    $("btn-watch-haq-direct").onclick = async () => {
      if (!haqState.loaded) await loadHaqChannels();
      const haq = (haqState.channels || []).find(isOnlyHaqTV);
      if (haq) openHaqPlayer(haq);
      else showToast("Canal de Haq indisponível no momento. Tente atualizar.");
    };
  }

  if ($("closeModalCanal")) {
    $("closeModalCanal").onclick = () => {
      destroyHls();
      $("modalCanal").classList.remove("active");
      const v = $("videoCanal");
      v.onerror = null;
      v.pause();
      v.removeAttribute("src");
      v.load();
    };
  }
});
