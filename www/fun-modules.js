// =========================================================
// AHLUL QUR'AN v4.0 • HAQ TV (MOVTV), JOGOS, USTADH & FAMÍLIA
// =========================================================

function showToast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window._aqToast);
  window._aqToast = setTimeout(() => el.classList.remove("show"), 2600);
}

// ---------------- NAVEGAÇÃO LATERAL (ESTILO ULTMIO.HTML) ----------------
function abrirSidebar() {
  $("sidebar").classList.add("active");
  $("sidebarOverlay").classList.add("active");
  $("menuToggle").classList.add("active");
}
function fecharSidebar() {
  $("sidebar").classList.remove("active");
  $("sidebarOverlay").classList.remove("active");
  $("menuToggle").classList.remove("active");
}

window.navegarPara = function (page) {
  if (typeof stopVoice === "function") stopVoice();
  document.querySelectorAll("#sidebarNav .nav-item").forEach((b) => {
    b.classList.toggle("active", b.dataset.page === page);
  });
  document.querySelectorAll(".page-section").forEach((s) => s.classList.remove("active"));
  const target = $("page-" + page);
  if (target) target.classList.add("active");
  fecharSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (page === "haqtv" && !haqState.loaded) loadHaqChannels();
  if (page === "hadiths" && $("hadith-api-list").children.length === 0 && typeof loadHadithPage === "function") {
    loadHadithPage();
  }
};

// ---------------- CANAL DE HAQ / HAQ TV (MOTOR MOVTV DO ULTMIO.HTML) ----------------
const MOVTV_CFG = {
  msisdn: "871701944",
  secret: "mCotB+*f>SYyO@8Em",
  deviceId: "5eb18f22673e3ab3a60d169fc28cd0fb",
  apiKey: "bigzun.com",
  revision: "179",
  language: "pt",
  countryCode: "PT",
  base: "http://api.movtv.co.mz"
};

const haqState = { channels: [], loaded: false, filter: "islam" };

async function movSha256(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function movTimestamp() {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}

async function movFetch(ep, extra = {}, off = null, lim = null) {
  const t = movTimestamp();
  const s = await movSha256(`${t}|${MOVTV_CFG.secret}|${MOVTV_CFG.msisdn}|${MOVTV_CFG.deviceId}|android`);
  const p = new URLSearchParams({
    s, t, os: "android", language: MOVTV_CFG.language, msisdn: MOVTV_CFG.msisdn,
    did: MOVTV_CFG.deviceId, clientType: "Android", revision: MOVTV_CFG.revision,
    languageCode: MOVTV_CFG.language, countryCode: MOVTV_CFG.countryCode
  });
  if (off !== null) { p.set("offset", off); p.set("limit", lim || 120); }
  Object.entries(extra).forEach(([k, v]) => { if (v != null) p.set(k, v); });
  const r = await fetch(`${MOVTV_CFG.base}${ep}?${p.toString()}`, {
    headers: { "X-Api-Key": MOVTV_CFG.apiKey, "Device-Id": MOVTV_CFG.deviceId, Accept: "application/json" },
    cache: "no-store"
  });
  return r.json();
}

function isIslamicChannel(name) {
  const n = String(name || "").toLowerCase();
  return /(haq|islam|quran|qur'an|alcor|makkah|mecca|madinah|iqra|peace|sunnah|deen|muslim|noor|huda|eman)/.test(n);
}

async function loadHaqChannels() {
  const loader = $("loadingHaq");
  loader.classList.remove("hidden");
  loader.textContent = "Conectando ao motor MOVTV para buscar o Canal de Haq...";
  try {
    const root = await movFetch("/partner/content/getAllTV", {}, 0, 150);
    let list = [];
    if (Array.isArray(root?.data)) list = root.data;
    else if (root?.data && typeof root.data === "object") {
      for (const k of ["tv", "tvs", "channels", "content", "items", "list"]) {
        if (Array.isArray(root.data[k])) { list = root.data[k]; break; }
      }
    }
    haqState.channels = list;
    haqState.loaded = true;
    loader.classList.add("hidden");
    renderHaqChannels();
  } catch {
    loader.innerHTML = "Não foi possível carregar a lista MOVTV agora. Verifique se o sinal/rede MOVTV está ativo e toque em Atualizar.";
  }
}

function renderHaqChannels() {
  const grid = $("gridHaqCanais");
  const q = ($("searchHaqCanais").value || "").trim().toLowerCase();
  let list = haqState.channels;
  if (haqState.filter === "islam") {
    const isl = list.filter((c) => isIslamicChannel(c.title || c.name));
    list = isl.length ? isl : list;
  }
  if (q) list = list.filter((c) => (c.title || c.name || "").toLowerCase().includes(q));

  // Coloca Haq TV sempre em 1º lugar
  list = [...list].sort((a, b) => {
    const ah = /haq/i.test(a.title || a.name || "") ? -1 : 0;
    const bh = /haq/i.test(b.title || b.name || "") ? -1 : 0;
    return ah - bh;
  });

  grid.innerHTML = "";
  if (!list.length) {
    grid.innerHTML = `<div class="reader-status" style="grid-column:1/-1">Nenhum canal encontrado. Toque em "Atualizar Canais".</div>`;
    return;
  }

  list.forEach((ch) => {
    const name = String(ch.title || ch.name || "Canal").trim();
    const img = ch.thumb || ch.poster || ch.image || ch.cover || ch.logo || "";
    const isHaq = /haq/i.test(name);
    const card = document.createElement("div");
    card.className = `channel ${isHaq ? "haq-highlight" : ""}`;
    card.innerHTML = `
      <div class="channel-poster">
        ${img ? `<img src="${img}" alt="${name}" onerror="this.style.display='none'" />` : `<span style="font-size:28px">📺</span>`}
        <span class="play-badge">${isHaq ? "⭐ HAQ TV" : "▶ Assistir"}</span>
      </div>
      <div class="channel-title">${name}</div>
    `;
    card.onclick = () => openHaqPlayer(ch);
    grid.appendChild(card);
  });
}

async function openHaqPlayer(ch) {
  const id = ch?.id || ch?.tv_id || ch?.tvId;
  const name = String(ch?.title || ch?.name || "Canal de Haq").trim();
  const modal = $("modalCanal"), video = $("videoCanal"), msg = $("playerMessageCanal");
  modal.classList.add("active");
  $("modalCanalTitle").textContent = name;
  video.pause(); video.removeAttribute("src"); video.load();
  msg.innerHTML = `<div class="mini-spinner"></div>Carregando ${name}...`;
  msg.classList.add("show");

  try {
    const root = await movFetch("/partner/content/playTelevision", { tv_id: String(id) });
    const cands = [
      root?.data?.media_url, root?.data?.mediaUrl, root?.data?.m3u8, root?.data?.m3u8_url,
      root?.data?.stream, root?.data?.stream_url, root?.data?.play_url, root?.data?.url,
      root?.media_url, root?.m3u8, root?.stream_url, root?.url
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
    if (url) {
      msg.classList.remove("show");
      video.src = url;
      video.load();
      video.play().catch(() => {});
    } else {
      msg.innerHTML = "Stream do canal indisponível no momento.";
    }
  } catch {
    msg.innerHTML = "Não foi possível conectar ao servidor MOVTV. Verifique a rede e tente novamente.";
  }
}

// ---------------- JOGO 1: CAÇA-TESOURO DO ALCORÃO (30s) ----------------
const trState = { timer: null, timeLeft: 30, score: 0, target: TREASURE_LETTERS[0], running: false };

function startTreasureHunt() {
  clearInterval(trState.timer);
  trState.running = true;
  trState.timeLeft = 30;
  trState.score = 0;
  trState.target = TREASURE_LETTERS[Math.floor(Math.random() * TREASURE_LETTERS.length)];
  $("tr-target-letter").textContent = trState.target.ar;
  $("tr-target-name").textContent = trState.target.name;
  $("tr-score").textContent = "0";
  $("tr-timer").textContent = "30s";
  $("tr-msg").textContent = `Toque nas palavras que contêm a letra ${trState.target.ar} (${trState.target.name})!`;
  renderTreasureRound();

  trState.timer = setInterval(() => {
    trState.timeLeft--;
    $("tr-timer").textContent = `${trState.timeLeft}s`;
    if (trState.timeLeft <= 0) {
      clearInterval(trState.timer);
      trState.running = false;
      const best = Math.max(trState.score, Number(localStorage.getItem("aq_tr_best") || 0));
      localStorage.setItem("aq_tr_best", best);
      $("tr-best").textContent = best;
      $("tr-msg").textContent = `⏱️ Tempo esgotado! Você encontrou ${trState.score} tesouros! MashaAllah!`;
      $("tr-board").innerHTML = "";
    }
  }, 1000);
}

function renderTreasureRound() {
  if (!trState.running) return;
  const letter = trState.target.ar;
  const good = TREASURE_WORDS.filter((w) => w.plain.includes(letter));
  const bad = TREASURE_WORDS.filter((w) => !w.plain.includes(letter));
  const pick = [
    ...shuffle(good).slice(0, 3),
    ...shuffle(bad).slice(0, 3)
  ];
  const board = $("tr-board");
  board.innerHTML = "";
  let remainingGood = pick.filter((w) => w.plain.includes(letter)).length;

  shuffle(pick).forEach((w) => {
    const btn = document.createElement("button");
    btn.className = "tr-word-btn";
    btn.innerHTML = `<span class="ar">${w.ar}</span><span class="pt">${w.pt}</span>`;
    btn.onclick = () => {
      if (!trState.running || btn.disabled) return;
      btn.disabled = true;
      if (w.plain.includes(letter)) {
        btn.classList.add("hit");
        trState.score++;
        remainingGood--;
        $("tr-score").textContent = trState.score;
        if (navigator.vibrate) navigator.vibrate(25);
        if (remainingGood <= 0) setTimeout(renderTreasureRound, 250);
      } else {
        btn.classList.add("miss");
        if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
      }
    };
    board.appendChild(btn);
  });
}

// ---------------- JOGO 2: BATALHA DE HIFZ (2 AMIGOS) ----------------
const hifzState = { p1: 0, p2: 0, q: null, activePlayer: null };

function loadHifzRound() {
  hifzState.q = HIFZ_BATTLE_BANK[Math.floor(Math.random() * HIFZ_BATTLE_BANK.length)];
  hifzState.activePlayer = null;
  $("hifz-ref").textContent = hifzState.q.ref;
  $("hifz-prompt-ar").textContent = hifzState.q.start;
  $("hifz-prompt-pt").textContent = hifzState.q.pt;
  $("hifz-buzz-row").classList.remove("hidden");
  $("hifz-options-box").classList.add("hidden");
  $("hifz-result-msg").textContent = "";
}

function buzzHifz(playerNum) {
  hifzState.activePlayer = playerNum;
  $("hifz-buzz-row").classList.add("hidden");
  $("hifz-options-box").classList.remove("hidden");
  $("hifz-turn-label").textContent = `⚡ Vez do Irmão ${playerNum}! Escolha a continuação correta:`;
  const wrap = $("hifz-options");
  wrap.innerHTML = "";
  hifzState.q.opts.forEach((opt, idx) => {
    const b = document.createElement("button");
    b.className = "quiz-opt";
    b.style.textAlign = "center";
    b.style.fontSize = "20px";
    b.textContent = opt;
    b.onclick = () => {
      wrap.querySelectorAll("button").forEach((x, i) => {
        x.disabled = true;
        if (i === hifzState.q.ans) x.classList.add("correct");
        else if (i === idx) x.classList.add("wrong");
      });
      if (idx === hifzState.q.ans) {
        if (playerNum === 1) hifzState.p1++; else hifzState.p2++;
        $("hifz-result-msg").textContent = `🎉 Ponto para o Irmão ${playerNum}! MashaAllah!`;
        $("hifz-result-msg").style.color = "#3ED17E";
      } else {
        const other = playerNum === 1 ? 2 : 1;
        if (other === 1) hifzState.p1++; else hifzState.p2++;
        $("hifz-result-msg").textContent = `❌ Errou! Ponto vai para o Irmão ${other}!`;
        $("hifz-result-msg").style.color = "#fca5a5";
      }
      $("hifz-p1-score").textContent = hifzState.p1;
      $("hifz-p2-score").textContent = hifzState.p2;
    };
    wrap.appendChild(b);
  });
}

// ---------------- JOGO 3: MAPA DO JANNAH ----------------
function renderJannahMap() {
  const saved = JSON.parse(localStorage.getItem("aq_jannah_surahs") || "[]");
  const count = saved.length;
  let unlockedLvl = 0;
  const mapEl = $("jannah-map");
  mapEl.innerHTML = "";

  JANNAH_LEVELS.forEach((t) => {
    const open = count >= t.req;
    if (open) unlockedLvl = t.lvl;
    const div = document.createElement("div");
    div.className = `jannah-tier ${open ? "unlocked" : ""}`;
    div.innerHTML = `<div><strong>${t.icon} Nível ${t.lvl}: ${t.name}</strong><div class="muted">${t.req} Surah(s) memorizada(s)</div></div><span>${open ? "✅ Aberto" : "🔒"}</span>`;
    mapEl.appendChild(div);
  });
  $("jannah-level-badge").textContent = `Nível ${unlockedLvl}/8 (${count} Surahs)`;

  const checks = $("jannah-surah-checks");
  checks.innerHTML = "";
  JANNAH_SURAHS.forEach((name) => {
    const done = saved.includes(name);
    const b = document.createElement("button");
    b.className = `jannah-check-btn ${done ? "done" : ""}`;
    b.textContent = `${done ? "✓ " : "○ "}${name}`;
    b.onclick = () => {
      const next = done ? saved.filter((x) => x !== name) : [...saved, name];
      localStorage.setItem("aq_jannah_surahs", JSON.stringify(next));
      renderJannahMap();
    };
    checks.appendChild(b);
  });
}

// ---------------- JOGO 4: DADO MÁGICO DIÁRIO + GRAVAÇÃO DE VOZ ----------------
let diceMediaRec = null, diceChunks = [];

function rollMagicDice() {
  const cube = $("magic-dice-cube");
  cube.classList.add("rolling");
  setTimeout(() => {
    cube.classList.remove("rolling");
    const m = DICE_MISSIONS[Math.floor(Math.random() * DICE_MISSIONS.length)];
    $("dice-letter").textContent = m.l;
    $("dice-ayah-ref").textContent = m.ref;
    $("dice-ayah-ar").textContent = m.ar;
    $("dice-ayah-pt").textContent = `"${m.pt}"`;
    if (navigator.vibrate) navigator.vibrate(30);
  }, 450);
}

async function startDiceRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    $("dice-rec-status").textContent = "Gravação de microfone indisponível neste dispositivo.";
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    diceChunks = [];
    diceMediaRec = new MediaRecorder(stream);
    diceMediaRec.ondataavailable = (e) => { if (e.data.size > 0) diceChunks.push(e.data); };
    diceMediaRec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(diceChunks, { type: "audio/webm" });
      const player = $("dice-audio-playback");
      player.src = URL.createObjectURL(blob);
      player.classList.remove("hidden");
      $("dice-rec-status").textContent = "✅ Gravação pronta! Toque em Play para ouvir sua recitação.";
    };
    diceMediaRec.start();
    $("btn-dice-record").classList.add("hidden");
    $("btn-dice-stop").classList.remove("hidden");
    $("dice-rec-status").textContent = "🎙️ Gravando... recite o Ayah agora!";
  } catch {
    $("dice-rec-status").textContent = "Permita o acesso ao microfone nas definições do Android para gravar.";
  }
}

// ---------------- PROFESSOR DE TAJWID (ANÁLISE VOCAL OFFLINE) ----------------
function initUstadh() {
  const sel = $("ustadh-drill-select");
  USTADH_DRILLS.forEach((d, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${d.rule} — ${d.tr}`;
    sel.appendChild(opt);
  });
  const update = () => {
    const d = USTADH_DRILLS[Number(sel.value) || 0];
    $("ustadh-rule-tag").textContent = d.rule;
    $("ustadh-drill-ar").textContent = d.ar;
    $("ustadh-drill-tr").textContent = d.tr;
    $("ustadh-drill-tip").textContent = d.tip;
    $("ustadh-feedback").classList.add("hidden");
  };
  sel.onchange = update;
  update();

  $("btn-ustadh-model").onclick = () => {
    const d = USTADH_DRILLS[Number(sel.value) || 0];
    speakText(d.ar, "ar", $("btn-ustadh-model"), d.tr);
  };

  $("btn-ustadh-listen").onclick = async () => {
    const d = USTADH_DRILLS[Number(sel.value) || 0];
    const fb = $("ustadh-feedback");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      fb.classList.remove("hidden");
      fb.innerHTML = "<strong>Dica do Ustadh:</strong> Microfone indisponível aqui. Ouça o modelo e repita 3 vezes observando: " + d.tip;
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      let activeMs = 0, peak = 0;
      const startTs = Date.now();
      fb.classList.remove("hidden");
      fb.innerHTML = "🎙️ <strong>Ouvindo sua recitação por 4 segundos...</strong> Recite em voz clara!";

      const iv = setInterval(() => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        if (avg > peak) peak = avg;
        if (avg > 12) activeMs += 100;
        $("ustadh-meter-bar").style.width = Math.min(100, Math.round(avg * 1.8)) + "%";

        if (Date.now() - startTs >= 4200) {
          clearInterval(iv);
          stream.getTracks().forEach((t) => t.stop());
          ctx.close();
          $("ustadh-meter-bar").style.width = "4%";

          let verdict = "";
          if (peak < 15) {
            verdict = "🔉 Voz muito baixa. Aproxime um pouco o microfone e tente recitar com firmeza.";
          } else if (activeMs < d.minMs) {
            verdict = `⚡ Um pouco rápido demais (${(activeMs / 1000).toFixed(1)}s). Para o ${d.rule}, dê um pouco mais de tempo e calma na pronúncia!`;
          } else {
            verdict = `🌟 MashaAllah! Ótimo ritmo vocal (${(activeMs / 1000).toFixed(1)}s)! Continue praticando o detalhe chave: ${d.tip}`;
          }
          fb.innerHTML = `<strong>Avaliação do Ustadh (${d.rule}):</strong><p style="margin-top:6px">${verdict}</p>`;
        }
      }, 100);
    } catch {
      fb.classList.remove("hidden");
      fb.innerHTML = "Permita o microfone no Android para o Professor de Tajwid ouvir sua recitação.";
    }
  };
}

// ---------------- MODO HISTÓRIA ANIMADO ----------------
let cartoonIdx = 0, sceneIdx = 0;

function renderCartoon() {
  const story = CARTOON_STORIES[cartoonIdx];
  const scene = story.scenes[sceneIdx];
  $("cartoon-stage").innerHTML = scene.svg;
  $("cartoon-title").textContent = `${story.title} (${sceneIdx + 1}/${story.scenes.length})`;
  $("cartoon-caption").textContent = scene.caption;
}

function initCartoons() {
  const tabs = $("cartoon-surah-tabs");
  tabs.innerHTML = "";
  CARTOON_STORIES.forEach((st, i) => {
    const b = document.createElement("button");
    b.className = `chip ${i === 0 ? "active" : ""}`;
    b.textContent = st.tab;
    b.onclick = () => {
      tabs.querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      cartoonIdx = i;
      sceneIdx = 0;
      renderCartoon();
    };
    tabs.appendChild(b);
  });
  $("btn-cartoon-next-scene").onclick = () => {
    const st = CARTOON_STORIES[cartoonIdx];
    sceneIdx = (sceneIdx + 1) % st.scenes.length;
    renderCartoon();
  };
  $("btn-cartoon-narrate").onclick = () => {
    const st = CARTOON_STORIES[cartoonIdx];
    speakText(`${st.title}. ${st.scenes[sceneIdx].caption}`, "pt", $("btn-cartoon-narrate"));
  };
  renderCartoon();
}

// ---------------- ALFABETO VIVO (FALA E CANTA) ----------------
let currentAlpha = LIVING_ALPHABET[0];

function playMelody(notes) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.22);
      osc.stop(ctx.currentTime + i * 0.22 + 0.21);
    });
  } catch {}
}

function initLivingAlphabet() {
  const grid = $("alphabet-grid");
  grid.innerHTML = "";
  LIVING_ALPHABET.forEach((item) => {
    const [ar, name, emoji, role, sound, story, notes] = item;
    const card = document.createElement("div");
    card.className = "alpha-card";
    card.innerHTML = `<span class="em">${emoji}</span><span class="ch">${ar}</span><span class="nm">${name}</span>`;
    card.onclick = () => {
      currentAlpha = item;
      $("alpha-spotlight").classList.remove("hidden");
      $("alpha-spot-ar").textContent = ar;
      $("alpha-spot-role").textContent = `${emoji} ${role}`;
      $("alpha-spot-name").textContent = name;
      $("alpha-spot-sound").textContent = `Som: ${sound}`;
      $("alpha-spot-story").textContent = story;
      playMelody(notes);
      speakText(`${name}, o ${role}. ${story}`, "pt", $("btn-alpha-speak"));
    };
    grid.appendChild(card);
  });

  $("btn-alpha-speak").onclick = () => {
    const [, name, , role, , story] = currentAlpha;
    speakText(`${name}, o ${role}. ${story}`, "pt", $("btn-alpha-speak"));
  };
  $("btn-alpha-sing").onclick = () => {
    const [, name, , role, sound, , notes] = currentAlpha;
    playMelody([...notes, ...notes.slice().reverse()]);
    speakText(`Lá lá lá! Eu sou o ${name}, ${role}, meu som é ${sound}!`, "pt", $("btn-alpha-sing"));
  };
}

// ---------------- DESAFIO 30 DIAS + CERTIFICADO CANVAS ----------------
function renderChallenge30() {
  const done = JSON.parse(localStorage.getItem("aq_ch30_done") || "[]");
  $("ch30-progress-text").textContent = `${done.length}/30 dias`;
  $("ch30-bar").style.width = `${Math.round((done.length / 30) * 100)}%`;

  const grid = $("ch30-grid");
  grid.innerHTML = "";
  CHALLENGE_30_SURAHS.forEach((label, idx) => {
    const day = idx + 1;
    const isDone = done.includes(day);
    const cell = document.createElement("div");
    cell.className = `ch30-cell ${isDone ? "done" : ""}`;
    cell.innerHTML = `<strong>Dia ${day} ${isDone ? "✓" : ""}</strong><span>${label}</span>`;
    cell.onclick = () => {
      const next = isDone ? done.filter((x) => x !== day) : [...done, day];
      localStorage.setItem("aq_ch30_done", JSON.stringify(next));
      renderChallenge30();
    };
    grid.appendChild(cell);
  });
}

function generateCertificate() {
  const name = ($("cert-name-input").value || "").trim() || "Irmão / Irmã Ahlul Qur'an";
  const doneCount = JSON.parse(localStorage.getItem("aq_ch30_done") || "[]").length;
  const canvas = $("cert-canvas");
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#061914";
  ctx.fillRect(0, 0, 900, 600);
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 852, 552);
  ctx.strokeStyle = "#3ED17E";
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, 816, 516);

  ctx.fillStyle = "#FCD34D";
  ctx.font = "bold 40px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("CERTIFICADO DE HONRA", 450, 130);

  ctx.fillStyle = "#3ED17E";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("AHLUL QUR'AN • YAYZY ISLAM OFFLINE", 450, 175);

  ctx.fillStyle = "#E2F5EE";
  ctx.font = "22px sans-serif";
  ctx.fillText("Certificamos com alegria que", 450, 245);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(name, 450, 315);

  ctx.fillStyle = "#A7F3D0";
  ctx.font = "23px sans-serif";
  const msg = doneCount >= 30
    ? "concluiu com êxito o Desafio de 30 Dias (30 Surahs Curtas)!"
    : `completou ${doneCount} de 30 dias no Desafio das 30 Surahs Curtas!`;
  ctx.fillText(msg, 450, 385);

  ctx.fillStyle = "#FCD34D";
  ctx.font = "italic 20px sans-serif";
  ctx.fillText("Que Allah abençoe a sua jornada com o Sagrado Alcorão.", 450, 455);

  ctx.fillStyle = "#86A69B";
  ctx.font = "18px sans-serif";
  ctx.fillText(`Emitido em ${new Date().toLocaleDateString("pt-PT")}`, 450, 520);

  canvas.classList.remove("hidden");
  $("btn-download-cert").classList.remove("hidden");
  showToast("Certificado gerado com sucesso!");
}

// ---------------- FAMÍLIA AHLUL QUR'AN ----------------
function getFamilyData() {
  return JSON.parse(localStorage.getItem("aq_family_board") || '[{"name":"Yayzy (Você)","pts":25,"me":true}]');
}
function saveFamilyData(arr) {
  localStorage.setItem("aq_family_board", JSON.stringify(arr));
}

function renderFamilyBoard() {
  const list = getFamilyData().sort((a, b) => b.pts - a.pts);
  const me = list.find((x) => x.me);
  if (me && !$("fam-my-name").value) $("fam-my-name").value = me.name;

  const box = $("family-leaderboard");
  box.innerHTML = "";
  const medals = ["🥇", "🥈", "🥉"];
  list.forEach((m, i) => {
    const row = document.createElement("div");
    row.className = "dua-card";
    row.style.display = "flex";
    row.style.justifyContent = "space-between";
    row.style.alignItems = "center";
    row.innerHTML = `<strong>${medals[i] || `#${i + 1}`} ${m.name}</strong><span class="badge-gold">${m.pts} Ayahs</span>`;
    box.appendChild(row);
  });
}

function addMyFamilyPoints(delta) {
  const list = getFamilyData();
  const customName = ($("fam-my-name").value || "").trim() || "Você";
  let me = list.find((x) => x.me);
  if (!me) { me = { name: customName, pts: 0, me: true }; list.push(me); }
  me.name = customName;
  me.pts += delta;
  saveFamilyData(list);
  renderFamilyBoard();
  showToast(`+${delta} Ayahs somados! MashaAllah!`);
}

// ---------------- LEMBRETES COM CARINHO ----------------
let loveIdx = Math.floor(Math.random() * LOVE_REMINDERS.length);
function showLoveReminder() {
  $("love-reminder-text").textContent = `"${LOVE_REMINDERS[loveIdx % LOVE_REMINDERS.length]}"`;
}

// ---------------- INICIALIZAÇÃO DOS MÓDULOS v4.0 ----------------
document.addEventListener("DOMContentLoaded", () => {
  $("menuToggle").onclick = () => ($("sidebar").classList.contains("active") ? fecharSidebar() : abrirSidebar());
  $("sidebarOverlay").onclick = fecharSidebar;
  $("sidebarNav").addEventListener("click", (e) => {
    const b = e.target.closest(".nav-item");
    if (b) navegarPara(b.dataset.page);
  });

  // Sincroniza data Hijri no rodapé da sidebar
  setTimeout(() => {
    if ($("header-hijri") && $("sidebarHijri")) $("sidebarHijri").textContent = $("header-hijri").textContent;
  }, 400);

  // Lembretes com Carinho
  showLoveReminder();
  $("btn-next-love").onclick = () => { loveIdx++; showLoveReminder(); };
  const savedRemTime = localStorage.getItem("aq_rem_time") || "19:30";
  $("reminder-time-input").value = savedRemTime;
  $("btn-save-reminder").onclick = () => {
    const t = $("reminder-time-input").value || "19:30";
    localStorage.setItem("aq_rem_time", t);
    $("reminder-saved-msg").textContent = `✅ Lembrete carinhoso configurado para as ${t}!`;
    showToast(`Lembrete salvo para ${t} 💚`);
  };

  // Haq TV
  $("btn-reload-haq").onclick = loadHaqChannels;
  $("searchHaqCanais").oninput = renderHaqChannels;
  document.querySelectorAll("#haq-filters .chip").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#haq-filters .chip").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      haqState.filter = b.dataset.hfilter;
      renderHaqChannels();
    };
  });
  $("btn-watch-haq-direct").onclick = async () => {
    if (!haqState.loaded) await loadHaqChannels();
    const haq = haqState.channels.find((c) => /haq/i.test(c.title || c.name || "")) || haqState.channels[0];
    if (haq) openHaqPlayer(haq);
    else showToast("Carregue os canais com sinal MOVTV ativo primeiro.");
  };
  $("closeModalCanal").onclick = () => {
    $("modalCanal").classList.remove("active");
    const v = $("videoCanal");
    v.pause(); v.removeAttribute("src"); v.load();
  };

  // Sub-abas Jogos
  document.querySelectorAll("#games-subtabs .chip").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#games-subtabs .chip").forEach((x) => x.classList.remove("active"));
      document.querySelectorAll(".game-panel").forEach((p) => p.classList.remove("active"));
      b.classList.add("active");
      $(b.dataset.game).classList.add("active");
    };
  });

  // Caça-Tesouro, Hifz, Jannah, Dado
  $("tr-best").textContent = localStorage.getItem("aq_tr_best") || "0";
  $("btn-tr-start").onclick = startTreasureHunt;

  loadHifzRound();
  $("btn-buzz-p1").onclick = () => buzzHifz(1);
  $("btn-buzz-p2").onclick = () => buzzHifz(2);
  $("btn-hifz-next").onclick = loadHifzRound;
  $("btn-hifz-reset").onclick = () => {
    hifzState.p1 = 0; hifzState.p2 = 0;
    $("hifz-p1-score").textContent = "0";
    $("hifz-p2-score").textContent = "0";
    loadHifzRound();
  };

  renderJannahMap();

  $("btn-roll-dice").onclick = rollMagicDice;
  $("btn-dice-record").onclick = startDiceRecording;
  $("btn-dice-stop").onclick = () => {
    if (diceMediaRec && diceMediaRec.state !== "inactive") diceMediaRec.stop();
    $("btn-dice-stop").classList.add("hidden");
    $("btn-dice-record").classList.remove("hidden");
  };

  // Sub-abas Aprender
  document.querySelectorAll("#learn-subtabs .chip").forEach((b) => {
    b.onclick = () => {
      stopVoice();
      document.querySelectorAll("#learn-subtabs .chip").forEach((x) => x.classList.remove("active"));
      document.querySelectorAll(".learn-panel").forEach((p) => p.classList.remove("active"));
      b.classList.add("active");
      $(b.dataset.learn).classList.add("active");
    };
  });
  initUstadh();
  initCartoons();
  initLivingAlphabet();

  // Sub-abas Desafio & Família
  document.querySelectorAll("#page-desafio .subtab-btn").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#page-desafio .subtab-btn").forEach((x) => x.classList.remove("active"));
      document.querySelectorAll(".dtab-panel").forEach((p) => p.classList.remove("active"));
      b.classList.add("active");
      $(b.dataset.dtab).classList.add("active");
    };
  });
  renderChallenge30();
  $("btn-gen-cert").onclick = generateCertificate;
  $("btn-download-cert").onclick = () => {
    const a = document.createElement("a");
    a.download = "Certificado-Ahlul-Quran.png";
    a.href = $("cert-canvas").toDataURL("image/png");
    a.click();
    showToast("Certificado salvo!");
  };

  renderFamilyBoard();
  $("btn-fam-add5").onclick = () => addMyFamilyPoints(5);
  $("btn-fam-add20").onclick = () => addMyFamilyPoints(20);
  $("btn-fam-add-member").onclick = () => {
    const nm = ($("fam-member-name").value || "").trim();
    const pts = Number($("fam-member-pts").value || 0);
    if (!nm) return;
    const list = getFamilyData();
    list.push({ name: nm, pts, me: false });
    saveFamilyData(list);
    $("fam-member-name").value = "";
    $("fam-member-pts").value = "";
    renderFamilyBoard();
  };
  $("btn-share-family").onclick = () => {
    const list = getFamilyData().sort((a, b) => b.pts - a.pts);
    const lines = list.map((m, i) => `${i + 1}º ${m.name}: *${m.pts} Ayahs*`).join("\n");
    const txt = `🏆 *Placar Semanal — Família Ahlul Qur'an*\n\n${lines}\n\nQuem vai liderar a leitura do Alcorão esta semana? 📖✨`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
  };
});
