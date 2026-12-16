// =========================================================
// MÓDULO DE TRADUÇÃO AUTOMÁTICA PARA PORTUGUÊS + CACHE OFFLINE
// =========================================================

function escHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function splitTextChunks(text, maxLen) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.match(/[^.!?]+[.!?]*\s*/g) || [clean];
  const chunks = [];
  let current = "";

  for (const s of sentences) {
    if (s.length > maxLen) {
      if (current.trim()) {
        chunks.push(current.trim());
        current = "";
      }
      for (let i = 0; i < s.length; i += maxLen) {
        chunks.push(s.slice(i, i + maxLen).trim());
      }
    } else if ((current + s).length > maxLen) {
      chunks.push(current.trim());
      current = s;
    } else {
      current += s;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function translateChunkToPt(chunk) {
  // 1. Tradutor principal (rápido e aceita textos longos)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(chunk)}`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translated = data[0].map((part) => (part && part[0] ? part[0] : "")).join("").trim();
        if (translated) return translated;
      }
    }
  } catch {}

  // 2. Reserva automática caso o principal falhe
  try {
    const parts = splitTextChunks(chunk, 420);
    const out = [];
    for (const p of parts) {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(p)}&langpair=en|pt`);
      if (res.ok) {
        const data = await res.json();
        const t = data?.responseData?.translatedText;
        if (t && !t.toUpperCase().includes("MYMEMORY WARNING")) out.push(t.trim());
      }
    }
    if (out.length) return out.join(" ").trim();
  } catch {}

  return "";
}

async function translateHadithToPortuguese(enText) {
  if (!enText || !enText.trim() || !navigator.onLine) return "";
  const chunks = splitTextChunks(enText, 850);
  const translatedChunks = [];

  for (const ch of chunks) {
    const t = await translateChunkToPt(ch);
    if (!t) return "";
    translatedChunks.push(t);
  }
  return translatedChunks.join(" ").trim();
}

// Sobrescreve a busca de Hadith para traduzir para Português e salvar no cache offline
async function fetchSingleHadith(book, num) {
  const key = `${book}_${num}`;
  const cached = await dbGet("hadiths", key);

  // Já está salvo com tradução em português -> abre 100% offline
  if (cached && cached.pt) return cached;

  // Estava salvo de versão anterior apenas em inglês -> traduz agora e atualiza o cache
  if (cached && !cached.pt) {
    if (navigator.onLine && cached.en) {
      const pt = await translateHadithToPortuguese(cached.en);
      if (pt) {
        cached.pt = pt;
        await dbPut("hadiths", cached);
      }
    }
    return cached;
  }

  if (!navigator.onLine) return null;

  try {
    const [rAr, rEn] = await Promise.all([
      fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-${book}/${num}.min.json`),
      fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-${book}/${num}.min.json`)
    ]);
    if (!rAr.ok && !rEn.ok) return null;

    const jAr = rAr.ok ? await rAr.json() : null;
    const jEn = rEn.ok ? await rEn.json() : null;
    const hAr = jAr?.hadiths?.[0];
    const hEn = jEn?.hadiths?.[0];
    if (!hAr && !hEn) return null;

    const ar = hAr?.text || "";
    const en = hEn?.text || "";
    const pt = en ? await translateHadithToPortuguese(en) : "";

    const obj = {
      key,
      book,
      num,
      ar,
      en,
      pt,
      grades: hEn?.grades || []
    };
    await dbPut("hadiths", obj);
    return obj;
  } catch {
    return null;
  }
}

// Sobrescreve a renderização para mostrar o Hadith em Português por padrão
async function loadHadithPage() {
  const meta = HADITH_BOOKS_META[state.hadithBook] || HADITH_BOOKS_META.bukhari;
  const start = Math.max(1, Math.min(state.hadithStart, meta.max));
  const end = Math.min(start + 4, meta.max);
  state.hadithStart = start;

  $("hadith-page-label").textContent = `Hadiths ${start} – ${end} / ${meta.max}`;
  const statusEl = $("hadith-api-status");
  const listEl = $("hadith-api-list");
  statusEl.classList.remove("hidden");
  statusEl.textContent = `Carregando e traduzindo ${meta.name} (${start} a ${end}) para português...`;
  listEl.innerHTML = "";

  const nums = [];
  for (let i = start; i <= end; i++) nums.push(i);
  const results = (await Promise.all(nums.map((n) => fetchSingleHadith(state.hadithBook, n)))).filter(Boolean);

  if (!results.length) {
    statusEl.innerHTML = navigator.onLine
      ? "Número de Hadith não encontrado nesta faixa. Tente avançar para os próximos."
      : "Você está offline e estes Hadiths ainda não foram salvos. Conecte-se uma vez para traduzir e salvar offline.";
    return;
  }

  statusEl.classList.add("hidden");
  results.forEach((h) => {
    const grade = h.grades?.[0]?.grade ? ` • ${h.grades[0].grade}` : "";
    const hasPt = Boolean(h.pt && h.pt.trim());

    const card = document.createElement("div");
    card.className = "dua-card";
    card.innerHTML = `
      <div class="card-header" style="margin-bottom:6px">
        <strong>📜 ${escHtml(meta.name)} #${h.num}</strong>
        <span class="badge-soft">${hasPt ? "✓ PT Offline" : "✓ Cache"}</span>
      </div>
      ${h.ar ? `<div class="dua-ar" style="font-size:19px">${escHtml(h.ar)}</div>` : ""}
      ${
        hasPt
          ? `<p style="font-size:14px;line-height:1.6;margin-top:8px;color:#ecfdf5">${escHtml(h.pt)}</p>
             ${
               h.en
                 ? `<details style="margin-top:8px">
                      <summary class="muted" style="cursor:pointer">Ver referência original em inglês</summary>
                      <p class="muted" style="margin-top:6px;line-height:1.5">${escHtml(h.en)}</p>
                    </details>`
                 : ""
             }`
          : `${h.en ? `<p style="font-size:13px;line-height:1.55;margin-top:8px;color:#d1fae5">${escHtml(h.en)}</p>` : ""}
             <button class="btn-mini btn-retry-pt" style="margin-top:8px">🌐 Traduzir para Português</button>`
      }
      <div class="muted" style="margin-top:8px">${escHtml(meta.name)} • Hadith nº ${h.num}${escHtml(grade)}</div>
      <div class="dua-actions">
        ${h.ar ? '<button class="btn-audio-pill btn-ha-ar">🔊 Ouvir Árabe</button>' : ""}
        ${hasPt || h.en ? `<button class="btn-audio-pill btn-ha-pt">🎧 ${hasPt ? "Ouvir Português" : "Ouvir Texto"}</button>` : ""}
        <button class="btn-mini btn-ha-share">📲 WhatsApp</button>
      </div>
    `;

    const btnAr = card.querySelector(".btn-ha-ar");
    if (btnAr) btnAr.onclick = () => speakText(h.ar, "ar", btnAr, h.pt || h.en);

    const btnPt = card.querySelector(".btn-ha-pt");
    if (btnPt) {
      btnPt.onclick = () => speakText(hasPt ? h.pt : h.en, hasPt ? "pt" : "en", btnPt);
    }

    const btnRetry = card.querySelector(".btn-retry-pt");
    if (btnRetry) {
      btnRetry.onclick = async () => {
        btnRetry.textContent = "Traduzindo...";
        const pt = await translateHadithToPortuguese(h.en);
        if (pt) {
          h.pt = pt;
          await dbPut("hadiths", h);
          loadHadithPage();
        } else {
          btnRetry.textContent = "Sem internet — tentar novamente";
        }
      };
    }

    card.querySelector(".btn-ha-share").onclick = () => {
      const body = hasPt ? h.pt : h.en;
      const txt = `📜 *${meta.name} #${h.num} — Ahlul Qur'an*\n\n${h.ar}\n\n${body}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
    };

    listEl.appendChild(card);
  });
}
