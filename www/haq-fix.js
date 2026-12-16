// =========================================================
// CORREÇÃO DEFINITIVA DOS CANAIS MOVTV / HAQ TV (HTTP NATIVO)
// =========================================================

let activeHlsInstance = null;

function destroyHls() {
  if (activeHlsInstance) {
    try { activeHlsInstance.destroy(); } catch {}
    activeHlsInstance = null;
  }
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

  // 1. Usa o HTTP Nativo do Capacitor (ignora CORS e Mixed Content no Android!)
  const capHttp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp;
  if (capHttp && typeof capHttp.get === "function") {
    const res = await capHttp.get({ url, headers, connectTimeout: 15000, readTimeout: 15000 });
    if (res.status < 200 || res.status >= 300) throw new Error("HTTP " + res.status);
    return typeof res.data === "string" ? JSON.parse(res.data) : res.data;
  }

  // 2. Fallback para navegador
  const r = await fetch(url, { headers, cache: "no-store" });
  const text = await r.text();
  if (!r.ok) throw new Error("HTTP " + r.status);
  return JSON.parse(text);
}

// Sobrescreve o carregador de canais com HTTP Nativo
async function loadHaqChannels() {
  const loader = $("loadingHaq");
  loader.classList.remove("hidden");
  loader.textContent = "Conectando ao servidor MOVTV (HTTP Nativo)...";
  try {
    const root = await movNativeGet("/partner/content/getAllTV", {}, 0, 100);
    if (root && root.code !== undefined && Number(root.code) !== 0) {
      throw new Error(root.message || "Código " + root.code);
    }

    let list = [];
    if (Array.isArray(root?.data)) list = root.data;
    else if (root?.data && typeof root.data === "object") {
      for (const k of ["tv", "tvs", "channels", "content", "items", "list"]) {
        if (Array.isArray(root.data[k])) {
          list = root.data[k];
          break;
        }
      }
    }

    haqState.channels = list;
    haqState.loaded = true;
    loader.classList.add("hidden");
    renderHaqChannels();
    if (list.length) showToast(`${list.length} canais carregados!`);
  } catch (err) {
    loader.innerHTML = `Erro ao conectar à MOVTV (${err.message || "sem sinal"}). Verifique a ligação de rede e toque em Atualizar.`;
  }
}

// Sobrescreve o player de TV com suporte nativo + fallback HLS.js
async function openHaqPlayer(ch) {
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
      msg.innerHTML = "Stream do canal indisponível no momento.";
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
          if (data.fatal) msg.innerHTML = "Não foi possível reproduzir este canal agora.";
        });
      } else {
        msg.innerHTML = "Não foi possível reproduzir este canal no momento.";
      }
    };

    // Tenta player nativo do Android primeiro (reproduz .m3u8 sem CORS)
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
    msg.innerHTML = `Erro ao abrir canal (${err.message || "rede"}). Tente novamente.`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if ($("btn-reload-haq")) $("btn-reload-haq").onclick = loadHaqChannels;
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
