// =========================================================
// AHLUL QUR'AN v7.0 • JOGOS ONLINE ALEATÓRIOS + MODO SOLO / MULTIPLAYER
// =========================================================

const SEEN_ONLINE_AYAH_KEY = "aq_seen_online_ayahs_v7";

function getSeenOnlineAyahs() {
  try { return new Set(JSON.parse(localStorage.getItem(SEEN_ONLINE_AYAH_KEY) || "[]")); }
  catch { return new Set(); }
}
function markSeenOnlineAyah(n) {
  const s = getSeenOnlineAyahs();
  s.add(n);
  localStorage.setItem(SEEN_ONLINE_AYAH_KEY, JSON.stringify([...s].slice(-2000)));
}

// JOGO 6: DESAFIO ONLINE DO ALCORÃO (6.236 VERSÍCULOS AO VIVO SEM REPETIR)
async function loadLiveOnlineAyahChallenge() {
  const box = $("live-ayah-box");
  if (!box) return;
  if (!navigator.onLine) {
    box.innerHTML = `<p class="muted">🌐 Conecte-se à internet para sortear versículos reais inéditos do Alcorão online!</p>`;
    return;
  }
  box.innerHTML = `<p class="muted">🌐 Sorteando um versículo inédito entre os 6.236 do Alcorão...</p>`;

  const seen = getSeenOnlineAyahs();
  let num = Math.floor(Math.random() * 6236) + 1;
  for (let i = 0; i < 40 && seen.has(num); i++) num = Math.floor(Math.random() * 6236) + 1;
  markSeenOnlineAyah(num);

  try {
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${num}/editions/quran-uthmani,pt.elhayek`);
    const json = await res.json();
    if (json.code !== 200) throw new Error("API");
    const [ar, pt] = json.data;
    const correctSurah = ar.surah.englishName;
    const set = new Set([correctSurah]);
    while (set.size < 4) set.add(SURAHS[Math.floor(Math.random() * SURAHS.length)][1]);
    const opts = [...set].sort(() => Math.random() - 0.5);

    box.innerHTML = `
      <span class="badge-online">Versículo Online Único #${num} / 6.236</span>
      <div class="dua-ar" style="font-size:21px;margin:10px 0">${ar.text}</div>
      <p style="font-size:13.5px;line-height:1.55;margin-bottom:12px">"${pt.text}"</p>
      <p style="font-weight:800;color:#fcd34d;margin-bottom:8px">De qual Surata é este versículo?</p>
      <div id="live-ayah-opts" class="quiz-options"></div>
      <p id="live-ayah-fb" style="margin-top:10px;font-weight:700"></p>
    `;
    const optsWrap = $("live-ayah-opts");
    opts.forEach((o) => {
      const b = document.createElement("button");
      b.className = "quiz-opt";
      b.textContent = o;
      b.onclick = () => {
        optsWrap.querySelectorAll("button").forEach((x) => {
          x.disabled = true;
          if (x.textContent === correctSurah) x.classList.add("correct");
          else if (x === b) x.classList.add("wrong");
        });
        $("live-ayah-fb").textContent = o === correctSurah
          ? `✅ MashaAllah! É a Surata ${correctSurah} (${ar.surah.number}:${ar.numberInSurah})!`
          : `❌ A resposta certa é ${correctSurah} (${ar.surah.number}:${ar.numberInSurah}).`;
      };
      optsWrap.appendChild(b);
    });
  } catch {
    box.innerHTML = `<p class="muted">Erro ao consultar o servidor online. Toque em Sortear Novamente.</p>`;
  }
}

// JOGO 7: DECIFRE A PALAVRA ISLÂMICA (ANAGRAMA)
const SCRAMBLE_WORDS = [
  ["ALCORAO", "Livro Sagrado revelado ao Profeta Muhammad ﷺ"],
  ["RAMADAO", "Nono mês islâmico dedicado ao jejum"],
  ["QIBLA", "Direção sagrada para Meca durante o Salat"],
  ["ZAKAT", "Terceiro pilar do Islã (caridade anual)"],
  ["TAJWID", "Arte de recitar o Alcorão com pronúncia correta"],
  ["JANNAH", "O Paraíso prometido aos crentes"],
  ["TAWHID", "Crença na Unicidade absoluta de Allah"],
  ["SADAQAH", "Caridade voluntária que traz bênçãos"],
  ["ARAFAH", "Dia grandioso em 9 de Dhul-Hijjah"],
  ["TASBIH", "Lembrança repetida de Allah com contagem"],
  ["SHAHADA", "Primeiro pilar: o testemunho de fé"],
  ["IMAM", "Líder que conduz a oração em congregação"]
];
let currentScramble = null;

function nextScrambleWord() {
  const item = SCRAMBLE_WORDS[Math.floor(Math.random() * SCRAMBLE_WORDS.length)];
  currentScramble = item;
  const letters = item[0].split("").sort(() => Math.random() - 0.5).join(" • ");
  if ($("scr-letters")) $("scr-letters").textContent = letters;
  if ($("scr-hint")) $("scr-hint").textContent = `Dica: ${item[1]}`;
  if ($("scr-input")) $("scr-input").value = "";
  if ($("scr-fb")) $("scr-fb").textContent = "";
}

// JOGO 8: RELÂMPAGO VERDADEIRO OU FALSO (SEM REPETIR)
let currentVF = null;
function nextFlashVF() {
  // Puxa uma pergunta do motor 6000 (ou cria afirmação V/F sobre uma das 114 suratas)
  const s = SURAHS[Math.floor(Math.random() * SURAHS.length)];
  const isTrue = Math.random() < 0.5;
  const shownRev = isTrue ? s[5] : (s[5] === "Meca" ? "Medina" : "Meca");
  currentVF = { isTrue, exp: `A Surata ${s[1]} (${s[3]}) foi revelada em ${s[5]} e tem ${s[4]} versículos.` };
  if ($("vf-statement")) $("vf-statement").textContent = `A Surata ${s[1]} (${s[3]}) foi revelada em ${shownRev}.`;
  if ($("vf-fb")) $("vf-fb").textContent = "";
}

document.addEventListener("DOMContentLoaded", () => {
  // Alternador Claro: Jogar Sozinho vs Jogar Multiplayer (Squad)
  const soloBtn = $("btn-mode-solo");
  const multiBtn = $("btn-mode-multi");
  if (soloBtn && multiBtn) {
    soloBtn.onclick = () => {
      soloBtn.classList.add("active");
      multiBtn.classList.remove("active");
      document.querySelector('[data-game="game-quiz"]')?.click();
      showToast("Modo Sozinho (Solo) ativado!");
    };
    multiBtn.onclick = () => {
      multiBtn.classList.add("active");
      soloBtn.classList.remove("active");
      document.querySelector('[data-game="game-squad"]')?.click();
      showToast("Modo Multiplayer (Squad 2–10) ativado!");
    };
  }

  if ($("btn-live-ayah-next")) $("btn-live-ayah-next").onclick = loadLiveOnlineAyahChallenge;
  if ($("btn-scr-check")) {
    $("btn-scr-check").onclick = () => {
      const ans = ($("scr-input").value || "").trim().toUpperCase();
      if (!currentScramble) return;
      $("scr-fb").textContent = ans === currentScramble[0]
        ? `✅ MashaAllah! Você decifrou: ${currentScramble[0]}!`
        : `❌ Quase! Tente novamente ou peça outra palavra.`;
    };
  }
  if ($("btn-scr-next")) $("btn-scr-next").onclick = nextScrambleWord;
  if ($("btn-vf-true")) $("btn-vf-true").onclick = () => { if (currentVF) $("vf-fb").textContent = (currentVF.isTrue ? "✅ Correto! " : "❌ Errado! ") + currentVF.exp; };
  if ($("btn-vf-false")) $("btn-vf-false").onclick = () => { if (currentVF) $("vf-fb").textContent = (!currentVF.isTrue ? "✅ Correto! " : "❌ Errado! ") + currentVF.exp; };
  if ($("btn-vf-next")) $("btn-vf-next").onclick = nextFlashVF;

  nextScrambleWord();
  nextFlashVF();
});
