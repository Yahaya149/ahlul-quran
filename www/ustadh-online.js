// =========================================================
// PROFESSOR DE TAJWID IA v5.1 • AULAS DIÁRIAS ONLINE + 114 SURATAS
// =========================================================

const FALLBACK_TAJWID_DRILLS = [
  { ref: "Al-Ikhlas 112:1", rule: "Qalqalah (Eco no د)", ar: "قُلْ هُوَ اللَّهُ أَحَدٌ", tr: "Qul huwallahu Ahad", pt: "Dize: Ele é Allah, o Único.", tip: "Dê um leve eco seco no 'D' final de Ahad sem puxar vogal longa.", audio: "" },
  { ref: "Al-Kawthar 108:1", rule: "Ghunnah (Som Nasal نّ)", ar: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", tr: "Inna a'taynākal-kawthar", pt: "Em verdade, concedemos-te a Abundância.", tip: "Segure o som nasal no 'In-na' por 2 tempos suaves.", audio: "" },
  { ref: "Al-Fatiha 1:7", rule: "Madd (Alongamento 6 Tempos)", ar: "وَلَا الضَّالِّينَ", tr: "Wa lad-daallin", pt: "Nem dos extraviados.", tip: "Alongue bem o 'A' antes do 'L' dobrado (4 a 6 tempos).", audio: "" },
  { ref: "Al-Falaq 113:1", rule: "Qalqalah (Eco no ق)", ar: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", tr: "Qul a'udhu bi-rabbil-Falaq", pt: "Dize: Refugio-me no Senhor da Alvorada.", tip: "Faça um pequeno rebote limpo no 'Q' final de Al-Falaq.", audio: "" },
  { ref: "Al-Fatiha 1:1", rule: "Tarqiq no Nome de Allah", ar: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", tr: "Bismillahir-Rahmanir-Rahim", pt: "Em nome de Allah, o Clemente, o Misericordioso.", tip: "Pronuncie o 'Lam' de Allah fino após o 'i' de Bismi.", audio: "" },
  { ref: "Al-Asr 103:2", rule: "Ghunnah + Ikhfa", ar: "إِنَّ الْإِنسَانَ لَفِي خُسْرٍ", tr: "Innal-insana lafi khusr", pt: "Em verdade, o ser humano está em perda.", tip: "Segure o som nasal em 'Inna' e suavize o 'n' dentro de 'insan'.", audio: "" }
];

const EXTRA_THEORY_LESSONS = [
  { num: "Aula 8", title: "Idgham com Ghunnah e sem Ghunnah", desc: "Nas 6 letras de Idgham (ي ر م ل و ن):\n• Com Ghunnah (som nasal de 2 tempos): letras ي ن م و (palavra 'Yanmu').\n• Sem Ghunnah (fusão limpa sem nariz): letras ل e ر.", exampleAr: "مَن يَقُولُ (Com Ghunnah) • مِن رَّبِّهِمْ (Sem Ghunnah)", exampleTr: "May-yaqul • Mir-rabbihim" },
  { num: "Aula 9", title: "Ikhfa Haqiqi (Ocultação Suave)", desc: "Quando Nun Sakinah (نْ) ou Tanwin vem antes das 15 letras restantes (como ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك), a língua não toca o céu da boca: o som fica escondido pelo nariz por 2 tempos.", exampleAr: "مِن قَبْلُ • كُنتُمْ • الْإِنسَانَ", exampleTr: "Min-qablu • Kun-tum • Al-insan" },
  { num: "Aula 10", title: "Regras da Letra Ra (ر — Fina ou Cheia)", desc: "O 'Ra' (ر) soa cheio/grosso (Tafkhim) quando leva Fatha (a) ou Damma (u). Soa fino/suave (Tarqiq) quando leva Kasra (i) ou vem logo após Kasra.", exampleAr: "رَبِّ (Cheio) • رِزْقًا (Fino)", exampleTr: "Rabbi (som encorpado) • Rizqan (som suave)" },
  { num: "Aula 11", title: "Sinais de Parada no Alcorão (Waqf)", desc: "Símbolos pequenos acima dos versículos orientam onde respirar:\n• مـ : Parada obrigatória.\n• لا : Não pare aqui (continua o sentido).\n• ج : Pode parar ou continuar.\n• صلى : Melhor continuar.\n• قلي : Melhor parar.", exampleAr: "ذَٰلِكَ الْكِتَابُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًى لِّلْمُتَّقِينَ", exampleTr: "Respeite os sinais de parada para preservar o significado exato." },
  { num: "Aula 12", title: "Hamzat al-Wasl (Vogal de Ligação)", desc: "É o Alif com um pequeno 'ص' em cima (ٱ). Ele só é pronunciado quando iniciamos a leitura por aquela palavra; no meio da frase ele desaparece e liga direto à letra seguinte.", exampleAr: "بِسْمِ ٱللَّهِ • ٱلْحَمْدُ لِلَّهِ", exampleTr: "Bismillahi (liga direto) • Al-hamdu (pronuncia 'A' ao começar)" }
];

let activeDrills = [...FALLBACK_TAJWID_DRILLS];
const ustadhAudio = new Audio();

function localTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getDailySeed() {
  const now = new Date();
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
}

// ---------------- DETECTOR AUTOMÁTICO DE REGRAS DE TAJWID ----------------
function detectTajwidRule(arText) {
  const ar = String(arText || "");
  const plain = ar.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").trim();
  const lastChar = plain.slice(-1);

  if (/[\u0653آ]/u.test(ar)) {
    return {
      rule: "Madd (Alongamento 4–6 Tempos)",
      tip: "Repare no sinal de onda (~) no versículo: alongue a vogal com firmeza por 4 a 6 tempos."
    };
  }
  if (/[نم]\u0651/u.test(ar)) {
    return {
      rule: "Ghunnah (Som Nasal 2 Tempos)",
      tip: "Segure um som nasal suave por 2 tempos sempre que aparecer Nun (نّ) ou Mim (مّ) dobrado."
    };
  }
  if (/[قطبجد][\u0652\u06E1]/u.test(ar) || /[قطبجد]/.test(lastChar)) {
    return {
      rule: "Qalqalah (Eco Seco em ق ط ب ج د)",
      tip: "Faça um leve eco seco sem adicionar vogal nas letras de Qalqalah sem vogal ou ao parar no fim do versículo."
    };
  }
  if (/(?:ن[\u0652\u06E1]?|[\u064B\u064C\u064D])\s*ب/u.test(ar)) {
    return {
      rule: "Iqlab (Troca do N para M)",
      tip: "Antes da letra Ba (ب), transforme o som do 'N' em um 'M' suave com nasalização de 2 tempos."
    };
  }
  if (/(?:ن[\u0652\u06E1]?|[\u064B\u064C\u064D])\s*[يرملون]/u.test(ar)) {
    return {
      rule: "Idgham (Fusão de Letras)",
      tip: "Funda o Nun sem vogal (ou Tanwin) diretamente na letra seguinte da palavra 'Yarmalun' (ي ر م ل و ن)."
    };
  }
  if (/(?:ن[\u0652\u06E1]?|[\u064B\u064C\u064D])\s*[ءأإؤئهعحغخ]/u.test(ar)) {
    return {
      rule: "Izhar Halqi (Pronúncia Clara)",
      tip: "Antes das letras da garganta, pronuncie o 'N' bem claro e sem alongamento nasal."
    };
  }
  if (/للَّهِ|للَّهُ|للَّهَ|اللَّه/u.test(ar)) {
    return {
      rule: "Tafkhim / Tarqiq no Nome de Allah",
      tip: "No nome 'Allah', deixe o 'Lam' suave após som de 'i' (Kasra) e cheio após 'a' ou 'u'."
    };
  }
  return {
    rule: "Tartil & Makharij (Clareza)",
    tip: "Recite com calma, respeitando cada ponto de saída das letras árabes e a duração das vogais."
  };
}

// ---------------- CARREGADOR ONLINE DE AULAS DIÁRIAS (114 SURATAS) ----------------
async function fetchOnlineDrillsBySurah(surahNum, maxLessons = 12, rotationOffset = 0) {
  const url = `https://api.alquran.cloud/v1/surah/${surahNum}/editions/quran-uthmani,en.transliteration,pt.elhayek,ar.alafasy`;
  const res = await fetch(url);
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data) || json.data.length < 4) {
    throw new Error("API indisponível");
  }

  const [edAr, edTr, edPt, edAudio] = json.data;
  const surahName = edAr.englishName || `Surata ${surahNum}`;

  const allItems = edAr.ayahs.map((a, i) => {
    const cleanAr = i === 0 && typeof cleanLeadingBasmalaAr === "function"
      ? cleanLeadingBasmalaAr(a.text, surahNum)
      : a.text;
    const cleanTr = i === 0 && typeof cleanLeadingBasmalaTr === "function"
      ? cleanLeadingBasmalaTr(edTr.ayahs[i]?.text || "", surahNum)
      : (edTr.ayahs[i]?.text || "");
    const detected = detectTajwidRule(cleanAr);

    return {
      ref: `${surahName} ${surahNum}:${a.numberInSurah}`,
      rule: detected.rule,
      ar: cleanAr.trim(),
      tr: cleanTr.trim(),
      pt: (edPt.ayahs[i]?.text || "").trim(),
      tip: detected.tip,
      audio: edAudio.ayahs[i]?.audio || ""
    };
  }).filter((item) => item.ar.length >= 8);

  // Prefere versículos de tamanho ideal para recitar de uma vez no microfone
  const recitable = allItems.filter((x) => x.ar.length <= 165);
  const pool = recitable.length >= 4 ? recitable : allItems;

  if (pool.length <= maxLessons) return { surahName, surahNum, drills: pool };

  const start = (rotationOffset * maxLessons) % pool.length;
  const picked = [];
  for (let i = 0; i < maxLessons; i++) {
    picked.push(pool[(start + i) % pool.length]);
  }
  return { surahName, surahNum, drills: picked };
}

async function loadDailyOnlineLessons(forceRandom = false, customSurahNum = null) {
  const statusEl = $("ustadh-daily-status");
  const today = localTodayStr();
  const cacheKey = `aq_ustadh_daily_${today}`;

  // 1. Se for carregamento diário automático, tenta usar o cache do dia de hoje
  if (!forceRandom && !customSurahNum) {
    try {
      const saved = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (saved && Array.isArray(saved.drills) && saved.drills.length) {
        applyDrillPack(saved.drills, `📅 Aulas de Hoje (${today}) • Surata ${saved.surahNum}: ${saved.surahName} (${saved.drills.length} lições)`);
        renderDailyTheoryHighlight(saved.drills[0], today);
        return;
      }
    } catch {}
  }

  if (!navigator.onLine) {
    applyDrillPack(FALLBACK_TAJWID_DRILLS, "⚠️ Sem internet — exibindo aulas básicas. Conecte-se para baixar as aulas novas de hoje!");
    return;
  }

  if (statusEl) statusEl.textContent = "🌐 Baixando aulas novas de Tajwid do Alcorão online...";

  try {
    const daySeed = getDailySeed();
    let targetSurah;
    let offset = 0;

    if (customSurahNum) {
      targetSurah = Number(customSurahNum);
    } else if (forceRandom) {
      targetSurah = Math.floor(Math.random() * 114) + 1;
      offset = Math.floor(Math.random() * 10);
    } else {
      // Todo dia escolhe uma Surata diferente de forma determinística (muda automaticamente a cada dia!)
      const dailyOrder = [
        78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97,
        98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114,
        67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 55, 56, 36, 19, 18, 1, 2, 3, 12, 14, 31
      ];
      targetSurah = dailyOrder[daySeed % dailyOrder.length];
      offset = Math.floor(daySeed / dailyOrder.length);
    }

    const pack = await fetchOnlineDrillsBySurah(targetSurah, 12, offset);
    if (!pack.drills.length) throw new Error("Pacote vazio");

    if (!forceRandom && !customSurahNum) {
      localStorage.setItem(cacheKey, JSON.stringify(pack));
      applyDrillPack(pack.drills, `📅 Aulas de Hoje (${today}) • Surata ${pack.surahNum}: ${pack.surahName} (${pack.drills.length} lições novas)`);
      renderDailyTheoryHighlight(pack.drills[0], today);
    } else if (customSurahNum) {
      applyDrillPack(pack.drills, `📖 Surata ${pack.surahNum}: ${pack.surahName} (${pack.drills.length} versículos prontos para treinar)`);
    } else {
      applyDrillPack(pack.drills, `🎲 Novo Pacote Online • Surata ${pack.surahNum}: ${pack.surahName} (${pack.drills.length} lições)`);
    }
  } catch {
    applyDrillPack(FALLBACK_TAJWID_DRILLS, "⚠️ Não foi possível buscar novas aulas agora. Toque em 'Sortear Novas Aulas' com internet.");
  }
}

function applyDrillPack(drills, labelText) {
  activeDrills = drills;
  if ($("ustadh-daily-status")) $("ustadh-daily-status").textContent = labelText;

  const sel = $("ustadh-drill-select");
  if (!sel) return;
  sel.innerHTML = "";
  activeDrills.forEach((d, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `Lição ${idx + 1}: ${d.ref} • ${d.rule}`;
    sel.appendChild(opt);
  });
  sel.value = "0";
  renderSelectedDrill();
}

function renderSelectedDrill() {
  const sel = $("ustadh-drill-select");
  const d = activeDrills[Number(sel?.value) || 0] || activeDrills[0];
  if (!d) return;

  ustadhAudio.pause();
  $("ustadh-rule-tag").textContent = `${d.ref} • ${d.rule}`;
  $("ustadh-drill-ar").textContent = d.ar;
  $("ustadh-drill-tr").textContent = d.tr;
  $("ustadh-drill-tip").innerHTML = `${d.pt ? `<em style="color:#d1fae5;display:block;margin-bottom:6px">"${d.pt}"</em>` : ""}🎯 ${d.tip}`;
  $("ustadh-feedback").classList.add("hidden");
}

// ---------------- AULA DO DIA NA ABA "AULAS TAJWID" + AULAS EXTRAS ----------------
function renderDailyTheoryHighlight(featured, today) {
  const list = $("tajwid-list");
  if (!list) return;

  // Adiciona as 5 aulas teóricas extras se ainda não foram renderizadas
  if (!list.dataset.extraAdded) {
    list.dataset.extraAdded = "1";
    EXTRA_THEORY_LESSONS.forEach((l) => {
      const card = document.createElement("div");
      card.className = "dua-card";
      card.innerHTML = `
        <span class="badge-gold">${l.num}</span>
        <h4 style="margin:8px 0 6px;font-size:15px">${l.title}</h4>
        <p style="font-size:13px;line-height:1.55;white-space:pre-line;color:#d1fae5">${l.desc}</p>
        <div class="tajwid-example">
          <div class="dua-ar" style="margin:2px 0 6px;font-size:20px">${l.exampleAr}</div>
          <div class="muted">${l.exampleTr}</div>
        </div>
        <div class="dua-actions">
          <button class="btn-audio-pill btn-tj-ar">🔊 Ouvir Exemplo</button>
          <button class="btn-audio-pill btn-tj-pt">🎧 Ouvir Explicação</button>
        </div>
      `;
      const btnAr = card.querySelector(".btn-tj-ar");
      const btnPt = card.querySelector(".btn-tj-pt");
      btnAr.onclick = () => speakText(l.exampleAr.replace(/\(.*?\)|•/g, " "), "ar", btnAr, l.exampleTr);
      btnPt.onclick = () => speakText(`${l.title}. ${l.desc}`, "pt", btnPt);
      list.appendChild(card);
    });
  }

  if (!featured) return;
  let dailyCard = $("daily-tajwid-highlight");
  if (!dailyCard) {
    dailyCard = document.createElement("div");
    dailyCard.id = "daily-tajwid-highlight";
    dailyCard.className = "dua-card";
    dailyCard.style.borderColor = "#fcd34d";
    dailyCard.style.background = "linear-gradient(145deg, #10352a, #081c16)";
    list.prepend(dailyCard);
  }

  dailyCard.innerHTML = `
    <span class="badge-online">🌟 AULA PRÁTICA DE HOJE (${today}) • MUDA TODO DIA</span>
    <h4 style="margin:8px 0 4px;font-size:15px;color:#fcd34d">${featured.ref} — ${featured.rule}</h4>
    <div class="dua-ar" style="font-size:22px">${featured.ar}</div>
    <div class="muted" style="font-style:italic;margin-bottom:6px">${featured.tr}</div>
    ${featured.pt ? `<p style="font-size:13px;margin-bottom:6px">"${featured.pt}"</p>` : ""}
    <p class="muted" style="margin-bottom:10px">🎯 ${featured.tip}</p>
    <div class="dua-actions">
      <button class="btn-audio-pill" id="btn-daily-th-play">🔊 Ouvir Recitador</button>
      <button class="btn-primary" id="btn-daily-th-practice">🎙️ Treinar no Microfone</button>
    </div>
  `;

  $("btn-daily-th-play").onclick = () => playDrillModel(featured, $("btn-daily-th-play"));
  $("btn-daily-th-practice").onclick = () => {
    document.querySelectorAll("#learn-subtabs .chip").forEach((x) => x.classList.toggle("active", x.dataset.learn === "learn-ustadh"));
    document.querySelectorAll(".learn-panel").forEach((p) => p.classList.toggle("active", p.id === "learn-ustadh"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
}

// ---------------- REPRODUTOR DO MODELO (QARI REAL + FALLBACK VOZ) ----------------
function playDrillModel(drill, btnEl) {
  if (typeof stopVoice === "function") stopVoice();
  ustadhAudio.pause();

  if (drill.audio && navigator.onLine) {
    if (btnEl) btnEl.classList.add("playing");
    ustadhAudio.src = drill.audio;
    ustadhAudio.onended = () => { if (btnEl) btnEl.classList.remove("playing"); };
    ustadhAudio.onerror = () => {
      if (btnEl) btnEl.classList.remove("playing");
      speakText(drill.ar, "ar", btnEl, drill.tr);
    };
    ustadhAudio.play().catch(() => {
      if (btnEl) btnEl.classList.remove("playing");
      speakText(drill.ar, "ar", btnEl, drill.tr);
    });
  } else {
    speakText(drill.ar, "ar", btnEl, drill.tr);
  }
}

// ---------------- RECONHECIMENTO REAL EM ÁRABE + CORREÇÃO RIGOROSA ----------------
function normalizeArabicStrict(str) {
  return String(str || "")
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\u0621-\u064A\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshteinDist(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function similarityRatio(a, b) {
  if (!a || !b) return 0;
  const maxLen = Math.max(a.length, b.length);
  return maxLen ? Math.max(0, 1 - levenshteinDist(a, b) / maxLen) : 0;
}

function evaluateArabicRecitation(expectedAr, recognizedMatches) {
  const expOriginalWords = expectedAr.trim().split(/\s+/);
  const expNormWords = expOriginalWords.map(normalizeArabicStrict).filter(Boolean);
  const expNormFull = expNormWords.join(" ");

  let best = { score: 0, raw: "", wordResults: [] };
  const candidates = (recognizedMatches || []).filter((x) => typeof x === "string" && x.trim());
  if (!candidates.length) return best;

  candidates.forEach((raw) => {
    const gotNorm = normalizeArabicStrict(raw);
    const gotWords = gotNorm ? gotNorm.split(" ") : [];

    const wordResults = expOriginalWords.map((orig) => {
      const target = normalizeArabicStrict(orig);
      let bestW = 0;
      gotWords.forEach((gw) => {
        const sim = similarityRatio(target, gw);
        if (sim > bestW) bestW = sim;
      });
      return { orig, target, ok: bestW >= 0.72, sim: bestW };
    });

    const matchedWords = wordResults.filter((w) => w.ok).length;
    const wordScore = expOriginalWords.length ? matchedWords / expOriginalWords.length : 0;
    const fullScore = similarityRatio(expNormFull, gotNorm);
    const lenRatio = gotWords.length ? Math.min(1, expNormWords.length / Math.max(expNormWords.length, gotWords.length)) : 0;
    const combined = Math.round(((wordScore * 0.65) + (fullScore * 0.35)) * (0.65 + 0.35 * lenRatio) * 100);

    if (combined >= best.score) best = { score: combined, raw, gotNorm, wordResults };
  });

  return best;
}

async function recognizeArabicOnline(promptText) {
  const sr = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechRecognition;
  if (sr) {
    const avail = await sr.available();
    if (!avail || !avail.available) throw new Error("Reconhecimento de voz do Google não está ativo neste aparelho.");
    const perm = await sr.checkPermissions();
    if (!perm || perm.speechRecognition !== "granted") {
      const req = await sr.requestPermissions();
      if (!req || req.speechRecognition !== "granted") throw new Error("Permissão de microfone negada.");
    }
    const res = await sr.start({
      language: "ar-SA",
      maxResults: 5,
      prompt: promptText || "Recite o versículo em Árabe...",
      partialResults: false,
      popup: true
    });
    return res && Array.isArray(res.matches) ? res.matches : [];
  }

  const WebSR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (WebSR) {
    return new Promise((resolve, reject) => {
      const rec = new WebSR();
      rec.lang = "ar-SA";
      rec.interimResults = false;
      rec.maxAlternatives = 5;
      rec.onresult = (ev) => {
        const list = [];
        for (let i = 0; i < ev.results[0].length; i++) list.push(ev.results[0][i].transcript);
        resolve(list);
      };
      rec.onerror = () => reject(new Error("Não foi possível captar sua voz."));
      rec.start();
    });
  }
  throw new Error("Reconhecimento de voz indisponível neste dispositivo.");
}

// ---------------- INICIALIZAÇÃO DA INTERFACE ONLINE DIÁRIA ----------------
function initOnlineUstadh() {
  const sel = $("ustadh-drill-select");
  if (!sel || sel.dataset.v51Ready) return;
  sel.dataset.v51Ready = "1";

  const card = sel.closest(".card");
  if (card) {
    const badge = card.querySelector(".badge-gold, .badge-online");
    if (badge) {
      badge.className = "badge-online";
      badge.textContent = "🌐 AULAS DIÁRIAS ONLINE • MUDA TODO DIA";
    }
    const subP = card.querySelector("p.muted");
    if (subP) {
      subP.innerHTML = "Todo dia traz <strong>12 lições novas do Alcorão</strong> com recitação real de Sheikh Mishary Alafasy e correção rigorosa em árabe. Você também pode sortear novas aulas ou treinar qualquer uma das <strong>114 Suratas</strong>!";
    }
  }

  // Insere barra de controle diário + seletor das 114 Suratas acima do dropdown de lições
  const controls = document.createElement("div");
  controls.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-bottom:10px;";
  controls.innerHTML = `
    <div id="ustadh-daily-status" class="muted" style="color:#fcd34d;font-weight:700">Carregando aulas de hoje...</div>
    <div class="jump-row">
      <button class="btn-mini" id="btn-ustadh-today" style="flex:1">📅 Aulas de Hoje</button>
      <button class="btn-audio-pill" id="btn-ustadh-random" style="flex:1">🎲 Sortear Novas</button>
    </div>
    <select id="ustadh-surah-picker" style="background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px;font-size:12.5px;font-weight:700">
      <option value="">📖 Ou escolha qualquer Surata (1 a 114) para treinar...</option>
    </select>
  `;
  sel.parentNode.insertBefore(controls, sel);

  // Preenche o seletor com todas as 114 Suratas
  const sPicker = $("ustadh-surah-picker");
  if (typeof SURAHS !== "undefined") {
    SURAHS.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s[0];
      opt.textContent = `Surata ${s[0]}: ${s[1]} (${s[3]}) — ${s[4]} Ayat`;
      sPicker.appendChild(opt);
    });
  }

  $("btn-ustadh-today").onclick = () => {
    sPicker.value = "";
    loadDailyOnlineLessons(false, null);
  };
  $("btn-ustadh-random").onclick = () => {
    sPicker.value = "";
    loadDailyOnlineLessons(true, null);
  };
  sPicker.onchange = () => {
    if (sPicker.value) loadDailyOnlineLessons(false, Number(sPicker.value));
  };

  sel.onchange = renderSelectedDrill;

  $("btn-ustadh-model").onclick = () => {
    const d = activeDrills[Number(sel.value) || 0];
    if (d) playDrillModel(d, $("btn-ustadh-model"));
  };

  $("btn-ustadh-listen").onclick = async () => {
    const d = activeDrills[Number(sel.value) || 0];
    if (!d) return;
    ustadhAudio.pause();

    const fb = $("ustadh-feedback");
    fb.classList.remove("hidden");

    if (!navigator.onLine) {
      fb.innerHTML = `<strong style="color:#fca5a5">🌐 Conexão Online Necessária</strong><p style="margin-top:6px">Ligue a internet para o Professor ouvir e corrigir sua recitação em árabe.</p>`;
      return;
    }

    fb.innerHTML = `🎙️ <strong>Ouvindo sua recitação em Árabe...</strong><p class="muted" style="margin-top:4px">Recite: ${d.tr}</p>`;
    if ($("ustadh-meter-bar")) $("ustadh-meter-bar").style.width = "65%";

    try {
      const matches = await recognizeArabicOnline(`Recite (${d.ref}): ${d.tr}`);
      if ($("ustadh-meter-bar")) $("ustadh-meter-bar").style.width = "4%";

      if (!matches.length) {
        fb.innerHTML = `<strong style="color:#fca5a5">🔇 Nenhuma voz reconhecida</strong><p style="margin-top:6px">Fale mais próximo do microfone e recite o versículo em árabe.</p>`;
        return;
      }

      const ev = evaluateArabicRecitation(d.ar, matches);
      const chipsHtml = ev.wordResults
        .map((w) => `<span style="display:inline-block;padding:4px 9px;margin:3px;border-radius:8px;font-size:20px;background:${w.ok ? "rgba(47,174,100,.25)" : "rgba(239,68,68,.28)"};border:1px solid ${w.ok ? "#3ED17E" : "#ef4444"};color:${w.ok ? "#a7f3d0" : "#fecaca"}">${w.orig}</span>`)
        .join("");

      const wrongWords = ev.wordResults.filter((w) => !w.ok).map((w) => w.orig);
      let header = "", advice = "";

      if (ev.score >= 85) {
        header = `<strong style="color:#3ED17E;font-size:15px">✅ MashaAllah! Recitação Correta (${ev.score}%)</strong>`;
        advice = `Excelente pronúncia! Para aperfeiçoar o <strong>${d.rule}</strong>: ${d.tip}`;
      } else if (ev.score >= 50) {
        header = `<strong style="color:#fcd34d;font-size:15px">⚠️ Quase lá — Precisa Corrigir (${ev.score}%)</strong>`;
        advice = `Repita com mais clareza as palavras em vermelho: <strong style="color:#fecaca">${wrongWords.join(" ، ")}</strong>.<br/>Dica: ${d.tip}`;
      } else {
        header = `<strong style="color:#ef4444;font-size:15px">❌ Recitação Incorreta (${ev.score}%)</strong>`;
        advice = `O que você falou não corresponde ao versículo esperado! Toque em <strong>🔊 Ouvir Modelo</strong> para escutar o recitador e repita: <strong>${d.tr}</strong>.`;
      }

      fb.innerHTML = `
        ${header}
        <div class="muted" style="margin-top:8px">O que o Ustadh ouviu em árabe:</div>
        <div class="dua-ar" style="text-align:center;font-size:21px;margin:4px 0;color:#fcd34d">"${ev.raw}"</div>
        <div class="muted" style="margin-top:6px">Análise palavra por palavra (🟢 certa • 🔴 corrigir):</div>
        <div style="text-align:center;direction:rtl;margin:8px 0">${chipsHtml}</div>
        <p style="font-size:13px;line-height:1.55;margin-top:8px">${advice}</p>
      `;
    } catch (err) {
      if ($("ustadh-meter-bar")) $("ustadh-meter-bar").style.width = "4%";
      fb.innerHTML = `<strong style="color:#fca5a5">⚠️ Erro no Reconhecimento de Voz</strong><p style="margin-top:6px">${err.message || "Tente novamente."}</p>`;
    }
  };

  // Carrega automaticamente o pacote diário online de hoje
  loadDailyOnlineLessons(false, null);
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(initOnlineUstadh, 150);
});
