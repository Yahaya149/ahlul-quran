// =========================================================
// AHLUL STICKER STUDIO (ESTILO STICKER.LY) • PACOTES + CRIADOR + WHATSAPP
// =========================================================

const STICKER_PRESETS = [
  ["السَّلَامُ عَلَيْكُمْ", "Assalamu Alaikum", "#0d4a35", "#fcd34d", "☪"],
  ["وَعَلَيْكُمُ السَّلَام", "Wa Alaikum Salam", "#093426", "#3ED17E", "💚"],
  ["مَا شَاءَ اللَّه", "MashaAllah", "#422006", "#fcd34d", "✨"],
  ["الْحَمْدُ لِلَّه", "Alhamdulillah", "#064e3b", "#6ee7b7", "🤲"],
  ["إِنْ شَاءَ اللَّه", "In sha Allah", "#1e3a8a", "#93c5fd", "🌙"],
  ["سُبْحَانَ اللَّه", "SubhanAllah", "#14532d", "#86efac", "🌿"],
  ["اللَّهُ أَكْبَر", "Allahu Akbar", "#3b0764", "#fcd34d", "🕌"],
  ["جَزَاك اللَّهُ خَيْرًا", "JazakAllahu Khayran", "#0f3d2e", "#fde047", "💛"],
  ["بَارَكَ اللَّهُ فِيك", "BarakAllahu Fik", "#134e4a", "#5eead4", "🌟"],
  ["بِسْمِ اللَّه", "Bismillah", "#1c1917", "#fcd34d", "📖"],
  ["أَسْتَغْفِرُ اللَّه", "Astaghfirullah", "#1e293b", "#cbd5e1", "🤍"],
  ["آمِين", "Ameen Ya Rabb", "#065f46", "#fcd34d", "🤲"],
  ["جُمُعَة مُبَارَكَة", "Jumu'ah Mubarak", "#713f12", "#fef08a", "🕌"],
  ["رَمَضَان كَرِيم", "Ramadão Kareem", "#172554", "#fcd34d", "🌙"],
  ["عِيد مُبَارَك", "Eid Mubarak", "#4c1d95", "#fde047", "🎉"],
  ["صَبْرٌ جَمِيل", "Paciência Bonita", "#064e3b", "#a7f3d0", "🌱"],
  ["تَوَكَّلْتُ عَلَى اللَّه", "Confio em Allah", "#0c4a6e", "#7dd3fc", "💎"],
  ["فِي أَمَانِ اللَّه", "Na Proteção de Allah", "#14532d", "#fcd34d", "🛡️"]
];

let studioPhotoImg = null;

function drawPresetSticker512(ar, pt, bg, fg, emoji) {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 512;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, 512, 512);

  // Medalhão islâmico com borda dourada
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(24, 24, 464, 464, 96);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#F59E0B";
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.font = "68px sans-serif";
  ctx.fillText(emoji, 256, 128);

  ctx.fillStyle = fg;
  ctx.font = "bold 54px sans-serif";
  ctx.fillText(ar, 256, 268, 420);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText(pt, 256, 362, 420);

  ctx.fillStyle = "rgba(252,211,77,0.8)";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("AHLUL QUR'AN", 256, 442);

  return cv.toDataURL("image/webp", 0.9);
}

async function shareStickerToWhatsApp(dataUrl, label) {
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const ext = blob.type.includes("webp") ? "webp" : "png";
    const file = new File([blob], `ahlul_sticker_${Date.now()}.${ext}`, { type: blob.type });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: `Sticker ${label || "Ahlul Qur'an"}`,
        text: "Sticker islâmico do Ahlul Qur'an ☪"
      });
      return;
    }
  } catch {}
  window.saveMediaToDevice(dataUrl, `sticker_whatsapp_${Date.now()}.webp`);
  showToast("💾 Sticker 512×512 guardado! Abra no WhatsApp ou Sticker.ly para colar no seu pacote.");
}

function renderStickerStudioPacks() {
  const packGrid = $("v10-preset-stickers");
  if (!packGrid) return;
  packGrid.innerHTML = "";
  STICKER_PRESETS.forEach(([ar, pt, bg, fg, em]) => {
    const url = drawPresetSticker512(ar, pt, bg, fg, em);
    const card = document.createElement("div");
    card.className = "v10-st-card";
    card.innerHTML = `
      <img src="${url}" alt="${pt}" />
      <div class="v10-st-btns">
        <button class="btn-mini btn-st-chat" title="Enviar no Chat">💬</button>
        <button class="btn-mini btn-st-wa" title="Enviar para WhatsApp" style="color:#3ED17E;border-color:#2FAE64">WA</button>
      </div>
    `;
    card.querySelector(".btn-st-chat").onclick = () => {
      window.navegarPara("chat");
      if (typeof waSendPayload === "function") waSendPayload({ type: "sticker", imgData: url, text: `✨ ${pt}` });
      showToast(`✨ Sticker "${pt}" enviado no Chat!`);
    };
    card.querySelector(".btn-st-wa").onclick = () => shareStickerToWhatsApp(url, pt);
    packGrid.appendChild(card);
  });

  // Renderiza também os stickers criados pelo utilizador
  const myGrid = $("v10-custom-stickers");
  if (!myGrid) return;
  const mine = typeof getMyStickers === "function" ? getMyStickers() : [];
  myGrid.innerHTML = "";
  if (!mine.length) {
    myGrid.innerHTML = `<div class="muted" style="grid-column:1/-1;text-align:center;padding:8px">Ainda não criou stickers personalizados. Crie um abaixo estilo Sticker.ly!</div>`;
    return;
  }
  mine.forEach((st) => {
    const card = document.createElement("div");
    card.className = "v10-st-card";
    card.innerHTML = `<img src="${st}" /><div class="v10-st-btns"><button class="btn-mini btn-c-chat">💬</button><button class="btn-mini btn-c-wa" style="color:#3ED17E;border-color:#2FAE64">WA</button></div>`;
    card.querySelector(".btn-c-chat").onclick = () => {
      window.navegarPara("chat");
      if (typeof waSendPayload === "function") waSendPayload({ type: "sticker", imgData: st, text: "✨ Sticker" });
    };
    card.querySelector(".btn-c-wa").onclick = () => shareStickerToWhatsApp(st, "Meu Sticker");
    myGrid.appendChild(card);
  });
}

function redrawStickerMakerCanvas() {
  const cv = $("v10-maker-canvas");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, 512, 512);

  const shape = $("st-maker-shape")?.value || "circle";
  const text = ($("st-maker-text")?.value || "").trim();

  ctx.save();
  ctx.beginPath();
  if (shape === "circle") ctx.arc(256, 256, 232, 0, Math.PI * 2);
  else ctx.roundRect(24, 24, 464, 464, shape === "rounded" ? 84 : 12);
  ctx.clip();

  if (studioPhotoImg) {
    const s = Math.max(512 / studioPhotoImg.width, 512 / studioPhotoImg.height);
    const w = studioPhotoImg.width * s, h = studioPhotoImg.height * s;
    ctx.drawImage(studioPhotoImg, (512 - w) / 2, (512 - h) / 2, w, h);
  } else {
    ctx.fillStyle = "#0b2e23";
    ctx.fillRect(0, 0, 512, 512);
  }
  ctx.restore();

  // Moldura dourada
  ctx.beginPath();
  if (shape === "circle") ctx.arc(256, 256, 232, 0, Math.PI * 2);
  else ctx.roundRect(24, 24, 464, 464, shape === "rounded" ? 84 : 12);
  ctx.lineWidth = 14;
  ctx.strokeStyle = "#F59E0B";
  ctx.stroke();

  if (text) {
    ctx.font = "bold 46px sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#000000";
    ctx.strokeText(text, 256, 442, 430);
    ctx.fillStyle = "#FCD34D";
    ctx.fillText(text, 256, 442, 430);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    renderStickerStudioPacks();
    redrawStickerMakerCanvas();

    // Também coloca os primeiros stickers prontos dentro da gaveta rápida do Chat!
    const origTray = window.renderStickerTray;
    window.renderStickerTray = function () {
      if (typeof origTray === "function") origTray();
      const grid = $("v9-stickers-grid");
      if (!grid) return;
      STICKER_PRESETS.slice(0, 8).forEach(([ar, pt, bg, fg, em]) => {
        const url = drawPresetSticker512(ar, pt, bg, fg, em);
        const btn = document.createElement("button");
        btn.className = "v9-st-item";
        btn.innerHTML = `<img src="${url}" alt="${pt}" />`;
        btn.onclick = () => {
          if (typeof waSendPayload === "function") waSendPayload({ type: "sticker", imgData: url, text: `✨ ${pt}` });
          $("v9-sticker-drawer")?.classList.add("hidden");
        };
        grid.appendChild(btn);
      });
    };
  }, 500);

  if ($("st-maker-file")) {
    $("st-maker-file").onchange = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => {
        const im = new Image();
        im.onload = () => { studioPhotoImg = im; redrawStickerMakerCanvas(); };
        im.src = ev.target.result;
      };
      r.readAsDataURL(f);
    };
  }
  if ($("st-maker-shape")) $("st-maker-shape").onchange = redrawStickerMakerCanvas;
  if ($("st-maker-text")) $("st-maker-text").oninput = redrawStickerMakerCanvas;

  if ($("btn-st-save-pack")) {
    $("btn-st-save-pack").onclick = () => {
      const cv = $("v10-maker-canvas");
      const url = cv.toDataURL("image/webp", 0.85);
      const list = typeof getMyStickers === "function" ? getMyStickers() : [];
      list.unshift(url);
      if (typeof saveMyStickers === "function") saveMyStickers(list);
      renderStickerStudioPacks();
      showToast("✅ Sticker guardado nos seus pacotes!");
    };
  }
  if ($("btn-st-export-wa")) {
    $("btn-st-export-wa").onclick = () => {
      const cv = $("v10-maker-canvas");
      shareStickerToWhatsApp(cv.toDataURL("image/webp", 0.9), "Sticker Ahlul Qur'an");
    };
  }
});
