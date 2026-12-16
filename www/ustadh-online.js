// =========================================================
// PROFESSOR DE TAJWID IA • MODO ONLINE COM CORREÇÃO REAL
// =========================================================

const ONLINE_TAJWID_DRILLS = [
  { rule: "Qalqalah (Eco no د)", ar: "قُلْ هُوَ اللَّهُ أَحَدٌ", tr: "Qul huwallahu Ahad", tip: "Dê um leve eco seco no 'D' final de Ahad sem alongar." },
  { rule: "Ghunnah (Som Nasal نّ)", ar: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", tr: "Inna a'taynākal-kawthar", tip: "Segure o som nasal no 'In-na' por 2 tempos suaves." },
  { rule: "Madd (Alongamento)", ar: "وَلَا الضَّالِّينَ", tr: "Wa lad-daallin", tip: "Alongue bem o 'A' antes do 'L' dobrado (4 a 6 tempos)." },
  { rule: "Qalqalah (Eco no ق)", ar: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", tr: "Qul a'udhu bi-rabbil-Falaq", tip: "Faça um pequeno rebote limpo no 'Q' final de Al-Falaq." },
  { rule: "Tasmiyah (Tarqiq em Allah)", ar: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", tr: "Bismillahir-Rahmanir-Rahim", tip: "Pronuncie o 'Lam' de Allah fino após o 'i' de Bismi." },
  { rule: "Al-Fatiha (Louvor)", ar: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", tr: "Alhamdulillahi Rabbil-Alamin", tip: "Pronuncie o 'Ha' (ح) de Al-Hamdu fundo na garganta." },
  { rule: "Al-Asr (Tempo)", ar: "إِنَّ الْإِنسَانَ لَفِي خُسْرٍ", tr: "Innal-insana lafi khusr", tip: "Atenção ao Ghunnah em 'Inna' e Ikhfa suave no 'n' de 'insan'." },
  { rule: "An-Nas (Proteção)", ar: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", tr: "Qul a'udhu bi-rabbin-nas", tip: "Segure 2 tempos de som nasal (Ghunnah) em 'An-Nas'." }
];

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
  if (!maxLen) return 0;
  return Math.max(0, 1 - levenshteinDist(a, b) / maxLen);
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

    // Avalia palavra por palavra do versículo esperado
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

    // Penaliza fortemente se houver palavras extras totalmente fora do versículo
    const lenRatio = gotWords.length ? Math.min(1, expNormWords.length / Math.max(expNormWords.length, gotWords.length)) : 0;
    const combined = Math.round(((wordScore * 0.65) + (fullScore * 0.35)) * (0.65 + 0.35 * lenRatio) * 100);

    if (combined >= best.score) {
      best = { score: combined, raw, gotNorm, wordResults };
    }
  });

  return best;
}

async function recognizeArabicOnline(promptText) {
  // 1. Plugin Nativo do Android (@capacitor-community/speech-recognition)
  const sr = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechRecognition;
  if (sr) {
    const avail = await sr.available();
    if (!avail || !avail.available) {
      throw new Error("Serviço de reconhecimento de voz do Google não está ativo neste aparelho.");
    }
    const perm = await sr.checkPermissions();
    if (!perm || perm.speechRecognition !== "granted") {
      const req = await sr.requestPermissions();
      if (!req || req.speechRecognition !== "granted") {
        throw new Error("Permissão de microfone negada. Ative o microfone para o app Ahlul Qur'an.");
      }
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

  // 2. Fallback para navegador moderno com Web Speech API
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
      rec.onerror = () => reject(new Error("Não foi possível captar sua voz. Tente novamente."));
      rec.start();
    });
  }

  throw new Error("Reconhecimento de voz não disponível neste dispositivo.");
}

function initOnlineUstadh() {
  const sel = $("ustadh-drill-select");
  if (!sel) return;

  // Atualiza textos e selo para ONLINE
  const card = sel.closest(".card");
  if (card) {
    const badge = card.querySelector(".badge-gold");
    if (badge) {
      badge.className = "badge-online";
      badge.textContent = "🌐 MODO ONLINE • RECONHECIMENTO REAL EM ÁRABE";
    }
    const subP = card.querySelector("p.muted");
    if (subP) {
      subP.innerHTML = "Conectado online em <strong>Árabe (ar-SA)</strong>: o Professor ouve exatamente o que você recita, mostra as palavras erradas em vermelho e corrige o seu Tajwid.";
    }
  }

  sel.innerHTML = "";
  ONLINE_TAJWID_DRILLS.forEach((d, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${d.rule} — ${d.tr}`;
    sel.appendChild(opt);
  });

  const renderSelected = () => {
    const d = ONLINE_TAJWID_DRILLS[Number(sel.value) || 0];
    $("ustadh-rule-tag").textContent = d.rule;
    $("ustadh-drill-ar").textContent = d.ar;
    $("ustadh-drill-tr").textContent = d.tr;
    $("ustadh-drill-tip").textContent = d.tip;
    $("ustadh-feedback").classList.add("hidden");
  };
  sel.onchange = renderSelected;
  renderSelected();

  $("btn-ustadh-model").onclick = () => {
    const d = ONLINE_TAJWID_DRILLS[Number(sel.value) || 0];
    speakText(d.ar, "ar", $("btn-ustadh-model"), d.tr);
  };

  $("btn-ustadh-listen").onclick = async () => {
    const d = ONLINE_TAJWID_DRILLS[Number(sel.value) || 0];
    const fb = $("ustadh-feedback");
    fb.classList.remove("hidden");

    if (!navigator.onLine) {
      fb.innerHTML = `<strong style="color:#fca5a5">🌐 Conexão Online Necessária</strong><p style="margin-top:6px">Ligue a internet para o Professor de Tajwid ouvir e corrigir sua recitação em árabe com precisão.</p>`;
      return;
    }

    fb.innerHTML = `🎙️ <strong>Ouvindo sua recitação em Árabe...</strong><p class="muted" style="margin-top:4px">Recite exatamente: ${d.tr}</p>`;
    if ($("ustadh-meter-bar")) $("ustadh-meter-bar").style.width = "65%";

    try {
      const matches = await recognizeArabicOnline(`Recite: ${d.tr}`);
      if ($("ustadh-meter-bar")) $("ustadh-meter-bar").style.width = "4%";

      if (!matches.length) {
        fb.innerHTML = `<strong style="color:#fca5a5">🔇 Nenhuma voz reconhecida</strong><p style="margin-top:6px">Não consegui ouvir sua recitação. Fale mais próximo do microfone e recite o versículo em árabe.</p>`;
        return;
      }

      const ev = evaluateArabicRecitation(d.ar, matches);
      const chipsHtml = ev.wordResults
        .map((w) => `<span style="display:inline-block;padding:4px 9px;margin:3px;border-radius:8px;font-size:20px;background:${w.ok ? "rgba(47,174,100,.25)" : "rgba(239,68,68,.28)"};border:1px solid ${w.ok ? "#3ED17E" : "#ef4444"};color:${w.ok ? "#a7f3d0" : "#fecaca"}">${w.orig}</span>`)
        .join("");

      const wrongWords = ev.wordResults.filter((w) => !w.ok).map((w) => w.orig);

      let header = "";
      let advice = "";
      if (ev.score >= 85) {
        header = `<strong style="color:#3ED17E;font-size:15px">✅ MashaAllah! Recitação Correta (${ev.score}%)</strong>`;
        advice = `Excelente pronúncia! Para aperfeiçoar ainda mais o <strong>${d.rule}</strong>: ${d.tip}`;
      } else if (ev.score >= 50) {
        header = `<strong style="color:#fcd34d;font-size:15px">⚠️ Quase lá — Precisa Corrigir (${ev.score}%)</strong>`;
        advice = `Você acertou parte do versículo, mas precisa repetir com mais clareza as palavras em vermelho: <strong style="color:#fecaca">${wrongWords.join(" ، ")}</strong>.<br/>Dica de Tajwid: ${d.tip}`;
      } else {
        header = `<strong style="color:#ef4444;font-size:15px">❌ Recitação Incorreta (${ev.score}%)</strong>`;
        advice = `O que você falou não corresponde ao versículo esperado! Toque em <strong>🔊 Ouvir Modelo</strong>, escute devagar e repita exatamente: <strong>${d.tr}</strong>.`;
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
      fb.innerHTML = `<strong style="color:#fca5a5">⚠️ Erro no Reconhecimento de Voz</strong><p style="margin-top:6px">${err.message || "Não foi possível abrir o microfone agora."}</p>`;
    }
  };
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(initOnlineUstadh, 120);
});
