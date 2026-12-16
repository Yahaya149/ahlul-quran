// =========================================================
// AHLUL QUR'AN • SQUAD MULTIPLAYER QUIZ (ATÉ 10 JOGADORES)
// =========================================================

const SQUAD_BROKERS = [
  "wss://broker.emqx.io:8084/mqtt",
  "wss://broker.hivemq.com:8884/mqtt"
];
const SQUAD_MAX_PLAYERS = 10;

const squad = {
  client: null,
  brokerIdx: 0,
  code: "",
  isHost: false,
  myId: "p_" + Math.random().toString(36).slice(2, 9),
  myName: localStorage.getItem("aq_squad_name") || "",
  status: "idle", // idle | lobby | playing | finished
  players: [],
  questions: [],
  totalRounds: 10,
  category: "infinito",
  qIndex: 0,
  currentQ: null,
  roundLocked: false,
  wrongIds: [],
  roundTimer: null,
  countdownInt: null,
  secondsLeft: 20,
  joinRetryInt: null
};

// ---------------- SONS DIVERTIDOS (WEB AUDIO API OFFLINE) ----------------
function sqBeep(notes, type = "triangle") {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach(([freq, delay, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.16, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + dur + 0.02);
    });
  } catch {}
}

const sqSound = {
  join: () => sqBeep([[523, 0, 0.1], [659, 0.1, 0.14]]),
  winRound: () => sqBeep([[523, 0, 0.09], [659, 0.09, 0.09], [784, 0.18, 0.18]]),
  wrong: () => sqBeep([[240, 0, 0.15], [180, 0.14, 0.2]], "sawtooth"),
  champion: () => sqBeep([[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1046, 0.36, 0.35]])
};

function sqShuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sqTopic(suffix) {
  return `ahlulquran_v4_squad/${squad.code}/${suffix}`;
}

function sqPublish(suffix, payload) {
  if (!squad.client || !squad.client.connected) return;
  squad.client.publish(sqTopic(suffix), JSON.stringify(payload), { qos: 0 });
}

// ---------------- REAÇÕES FLUTUANTES NA TELA DE TODOS ----------------
function showFloatingReaction(emoji, name) {
  const stage = $("sq-reactions-float");
  if (!stage) return;
  const el = document.createElement("div");
  el.className = "sq-float-chip";
  el.textContent = `${emoji} ${name}`;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function sendSquadReaction(emoji) {
  if (!squad.code) return;
  sqPublish("event", { type: "react", emoji, name: squad.myName });
}

// ---------------- GERAR BANCO DE PERGUNTAS DA PARTIDA ----------------
function buildSquadQuestions(total, cat) {
  const out = [];
  const basePool = cat === "infinito" ? QUIZ_BANK : QUIZ_BANK.filter((q) => q.cat === cat);
  const shuffledBase = sqShuffle(basePool);

  for (let i = 0; i < total; i++) {
    let qObj;
    if (i < shuffledBase.length && (cat !== "alcorao" || i % 2 === 0)) {
      const raw = shuffledBase[i];
      const correctText = raw.opts[raw.ans];
      const opts = sqShuffle(raw.opts);
      qObj = { q: raw.q, opts, ans: opts.indexOf(correctText), exp: raw.exp };
    } else if (typeof generateDynamicQuestion === "function") {
      const dyn = generateDynamicQuestion();
      qObj = { q: dyn.q, opts: dyn.opts, ans: dyn.ans, exp: dyn.exp };
    } else {
      const raw = basePool[i % basePool.length];
      qObj = { q: raw.q, opts: [...raw.opts], ans: raw.ans, exp: raw.exp };
    }
    out.push(qObj);
  }
  return out;
}

// ---------------- CONEXÃO MQTT COM FAILOVER AUTOMÁTICO ----------------
function connectToBroker(brokerIdx, onConnected, onFail) {
  if (!window.mqtt) {
    onFail("Biblioteca de rede indisponível.");
    return;
  }
  const url = SQUAD_BROKERS[brokerIdx];
  let settled = false;

  const client = window.mqtt.connect(url, {
    clientId: "aq_" + squad.myId + "_" + Math.floor(Math.random() * 9999),
    clean: true,
    connectTimeout: 5000,
    reconnectPeriod: 0
  });

  const guard = setTimeout(() => {
    if (!settled) {
      settled = true;
      try { client.end(true); } catch {}
      onFail("Tempo limite no servidor");
    }
  }, 5500);

  client.on("connect", () => {
    if (settled) return;
    settled = true;
    clearTimeout(guard);
    squad.client = client;
    squad.brokerIdx = brokerIdx;
    onConnected(client);
  });

  client.on("error", () => {
    if (settled) return;
    settled = true;
    clearTimeout(guard);
    try { client.end(true); } catch {}
    onFail("Erro de ligação");
  });
}

function setSquadView(viewName) {
  ["sq-view-setup", "sq-view-lobby", "sq-view-play", "sq-view-podium"].forEach((id) => {
    const el = $(id);
    if (el) el.classList.toggle("hidden", id !== viewName);
  });
}

function leaveSquad(silent = false) {
  clearTimeout(squad.roundTimer);
  clearInterval(squad.countdownInt);
  clearInterval(squad.joinRetryInt);
  if (squad.client && squad.client.connected) {
    if (squad.isHost) sqPublish("event", { type: "room_closed" });
    else sqPublish("action", { type: "leave", playerId: squad.myId });
    try { squad.client.end(true); } catch {}
  }
  squad.client = null;
  squad.status = "idle";
  squad.players = [];
  squad.code = "";
  setSquadView("sq-view-setup");
  if (!silent) showToast("Saiu da Squad.");
}

// ---------------- CRIAR SQUAD (LÍDER / HOST) ----------------
function createSquadRoom() {
  if (!navigator.onLine) {
    showToast("O Modo Squad precisa de internet ativa!");
    return;
  }
  const name = ($("sq-player-name").value || "").trim();
  if (!name) {
    showToast("Escreva o seu nome primeiro!");
    return;
  }
  squad.myName = name;
  localStorage.setItem("aq_squad_name", name);
  squad.totalRounds = Number($("sq-rounds-select").value || 10);
  squad.category = $("sq-cat-select").value || "infinito";
  squad.isHost = true;

  $("sq-setup-status").textContent = "Criando sala da Squad...";

  const tryCreate = (bIdx) => {
    connectToBroker(
      bIdx,
      (client) => {
        const randNum = Math.floor(1000 + Math.random() * 9000);
        squad.code = `AQ${bIdx + 1}-${randNum}`;
        squad.status = "lobby";
        squad.players = [{ id: squad.myId, name: squad.myName, score: 0, correct: 0, streak: 0, isHost: true }];

        client.subscribe([sqTopic("action"), sqTopic("event")]);
        client.on("message", handleSquadMessage);

        $("sq-setup-status").textContent = "";
        sqSound.join();
        renderSquadLobby();
        setSquadView("sq-view-lobby");
        broadcastHostState();
      },
      () => {
        if (bIdx + 1 < SQUAD_BROKERS.length) tryCreate(bIdx + 1);
        else $("sq-setup-status").textContent = "Não foi possível conectar ao servidor multiplayer. Verifique sua internet.";
      }
    );
  };
  tryCreate(0);
}

// ---------------- ENTRAR NUMA SQUAD COM CÓDIGO ----------------
function joinSquadRoom() {
  if (!navigator.onLine) {
    showToast("O Modo Squad precisa de internet ativa!");
    return;
  }
  const name = ($("sq-player-name").value || "").trim();
  const code = ($("sq-join-code").value || "").trim().toUpperCase();
  if (!name) { showToast("Escreva o seu nome primeiro!"); return; }
  if (!code || code.length < 4) { showToast("Digite o código da Squad (ex: AQ1-4829)"); return; }

  squad.myName = name;
  localStorage.setItem("aq_squad_name", name);
  squad.code = code;
  squad.isHost = false;
  squad.status = "joining";

  const m = code.match(/^AQ(\d)-/);
  const bIdx = m ? Math.max(0, Math.min(SQUAD_BROKERS.length - 1, Number(m[1]) - 1)) : 0;

  $("sq-setup-status").textContent = `Entrando na Squad ${code}...`;

  connectToBroker(
    bIdx,
    (client) => {
      client.subscribe([sqTopic("state"), sqTopic("event")]);
      client.on("message", handleSquadMessage);

      let tries = 0;
      const sendJoin = () => {
        tries++;
        sqPublish("action", { type: "join", playerId: squad.myId, name: squad.myName });
        if (tries >= 6 && squad.status === "joining") {
          clearInterval(squad.joinRetryInt);
          $("sq-setup-status").textContent = "Squad não encontrada. Confira se o código está certo e se o líder está na sala.";
          leaveSquad(true);
        }
      };
      sendJoin();
      squad.joinRetryInt = setInterval(sendJoin, 1800);
    },
    () => {
      $("sq-setup-status").textContent = "Falha de conexão. Verifique sua internet e tente novamente.";
    }
  );
}

// ---------------- LÓGICA DO LÍDER (HOST) ----------------
function broadcastHostState() {
  if (!squad.isHost) return;
  const qSafe = squad.currentQ ? { q: squad.currentQ.q, opts: squad.currentQ.opts } : null;
  sqPublish("state", {
    status: squad.status,
    code: squad.code,
    players: squad.players,
    qIndex: squad.qIndex,
    totalRounds: squad.totalRounds,
    currentQ: qSafe,
    roundLocked: squad.roundLocked,
    wrongIds: squad.wrongIds,
    secondsLeft: squad.secondsLeft
  });
}

function hostStartMatch() {
  if (!squad.isHost) return;
  squad.players.forEach((p) => { p.score = 0; p.correct = 0; p.streak = 0; });
  squad.questions = buildSquadQuestions(squad.totalRounds, squad.category);
  squad.qIndex = 0;
  squad.status = "playing";
  hostLoadCurrentQuestion();
}

function hostLoadCurrentQuestion() {
  clearTimeout(squad.roundTimer);
  clearInterval(squad.countdownInt);

  if (squad.qIndex >= squad.questions.length) {
    squad.status = "finished";
    squad.players.sort((a, b) => b.score - a.score || b.correct - a.correct);
    broadcastHostState();
    renderSquadPodium();
    setSquadView("sq-view-podium");
    sqSound.champion();
    return;
  }

  squad.currentQ = squad.questions[squad.qIndex];
  squad.roundLocked = false;
  squad.wrongIds = [];
  squad.secondsLeft = 20;

  broadcastHostState();
  renderSquadPlayView();
  setSquadView("sq-view-play");

  squad.countdownInt = setInterval(() => {
    squad.secondsLeft--;
    updateTimerDisplay(squad.secondsLeft);
    if (squad.secondsLeft <= 0) {
      clearInterval(squad.countdownInt);
      if (!squad.roundLocked) {
        hostFinishRound(null, 0, "⏱️ Tempo esgotado! Ninguém acertou a tempo.");
      }
    }
  }, 1000);
}

function hostHandleAnswer(playerId, choiceIdx, qIndex) {
  if (!squad.isHost || squad.status !== "playing" || squad.roundLocked) return;
  if (qIndex !== squad.qIndex) return;
  if (squad.wrongIds.includes(playerId)) return;

  const player = squad.players.find((p) => p.id === playerId);
  if (!player) return;

  if (choiceIdx === squad.currentQ.ans) {
    // PRIMEIRO A ACERTAR! Trava para todos e muda a pergunta!
    const speedBonus = Math.max(0, squad.secondsLeft * 3);
    const streakBonus = player.streak * 20;
    const pts = 100 + speedBonus + streakBonus;

    squad.players.forEach((p) => {
      if (p.id === player.id) {
        p.score += pts;
        p.correct += 1;
        p.streak += 1;
      } else {
        p.streak = 0;
      }
    });

    const title = `⚡ ${player.name} acertou PRIMEIRO! (+${pts} pts)`;
    hostFinishRound(player, pts, title);
  } else {
    squad.wrongIds.push(playerId);
    player.streak = 0;
    sqPublish("event", {
      type: "player_wrong",
      qIndex: squad.qIndex,
      playerId,
      playerName: player.name,
      choiceIdx
    });
    if (playerId === squad.myId) applyOwnWrongUI(choiceIdx);
    else showFloatingReaction("😅", `${player.name} errou!`);

    if (squad.wrongIds.length >= squad.players.length) {
      hostFinishRound(null, 0, "😅 Todos erraram esta! Vamos para a próxima!");
    }
  }
}

function hostFinishRound(winner, pts, bannerMsg) {
  squad.roundLocked = true;
  clearInterval(squad.countdownInt);
  clearTimeout(squad.roundTimer);

  const payload = {
    type: "round_result",
    qIndex: squad.qIndex,
    winnerId: winner ? winner.id : null,
    winnerName: winner ? winner.name : null,
    points: pts,
    bannerMsg,
    correctIdx: squad.currentQ.ans,
    exp: squad.currentQ.exp,
    players: squad.players
  };
  sqPublish("event", payload);
  applyRoundResultUI(payload);

  // Muda a pergunta automaticamente para TODOS após 3 segundos
  squad.roundTimer = setTimeout(() => {
    squad.qIndex += 1;
    hostLoadCurrentQuestion();
  }, 3200);
}

// ---------------- RECEBIMENTO DE MENSAGENS (HOST E JOGADORES) ----------------
function handleSquadMessage(topic, rawBuf) {
  let msg;
  try { msg = JSON.parse(rawBuf.toString()); } catch { return; }

  // 1. Mensagens enviadas ao Host
  if (topic.endsWith("/action") && squad.isHost) {
    if (msg.type === "join") {
      const exists = squad.players.find((p) => p.id === msg.playerId);
      if (!exists && squad.players.length >= SQUAD_MAX_PLAYERS) {
        sqPublish("event", { type: "room_full", targetId: msg.playerId });
        return;
      }
      if (!exists) {
        squad.players.push({ id: msg.playerId, name: msg.name, score: 0, correct: 0, streak: 0, isHost: false });
        sqSound.join();
        showFloatingReaction("👋", `${msg.name} entrou!`);
      } else {
        exists.name = msg.name;
      }
      if (squad.status === "lobby") renderSquadLobby();
      broadcastHostState();
    } else if (msg.type === "leave") {
      squad.players = squad.players.filter((p) => p.id !== msg.playerId);
      if (squad.status === "lobby") renderSquadLobby();
      broadcastHostState();
    } else if (msg.type === "answer") {
      hostHandleAnswer(msg.playerId, msg.choiceIdx, msg.qIndex);
    }
    return;
  }

  // 2. Estado enviado pelo Host para todos os Jogadores
  if (topic.endsWith("/state") && !squad.isHost) {
    clearInterval(squad.joinRetryInt);
    $("sq-setup-status").textContent = "";

    const prevQIndex = squad.qIndex;
    const prevStatus = squad.status;

    squad.status = msg.status;
    squad.players = msg.players || [];
    squad.qIndex = msg.qIndex || 0;
    squad.totalRounds = msg.totalRounds || 10;
    squad.currentQ = msg.currentQ;
    squad.roundLocked = Boolean(msg.roundLocked);
    squad.wrongIds = msg.wrongIds || [];
    squad.secondsLeft = msg.secondsLeft ?? 20;

    if (squad.status === "lobby") {
      if (prevStatus === "joining") sqSound.join();
      renderSquadLobby();
      setSquadView("sq-view-lobby");
    } else if (squad.status === "playing") {
      if (prevStatus !== "playing" || prevQIndex !== squad.qIndex) {
        clearInterval(squad.countdownInt);
        renderSquadPlayView();
        setSquadView("sq-view-play");
        squad.countdownInt = setInterval(() => {
          squad.secondsLeft = Math.max(0, squad.secondsLeft - 1);
          updateTimerDisplay(squad.secondsLeft);
        }, 1000);
      }
    } else if (squad.status === "finished") {
      clearInterval(squad.countdownInt);
      renderSquadPodium();
      setSquadView("sq-view-podium");
      sqSound.champion();
    }
    return;
  }

  // 3. Eventos globais (reações, acerto de alguém, erro, sala cheia)
  if (topic.endsWith("/event")) {
    if (msg.type === "react") {
      showFloatingReaction(msg.emoji, msg.name);
    } else if (msg.type === "room_full" && msg.targetId === squad.myId) {
      $("sq-setup-status").textContent = "Esta Squad já atingiu o limite de 10 jogadores!";
      leaveSquad(true);
    } else if (msg.type === "room_closed" && !squad.isHost) {
      showToast("O líder encerrou a Squad.");
      leaveSquad(true);
    } else if (msg.type === "player_wrong" && !squad.isHost) {
      if (msg.playerId === squad.myId) applyOwnWrongUI(msg.choiceIdx);
      else showFloatingReaction("😅", `${msg.playerName} errou!`);
    } else if (msg.type === "round_result" && !squad.isHost) {
      squad.players = msg.players || squad.players;
      squad.roundLocked = true;
      clearInterval(squad.countdownInt);
      applyRoundResultUI(msg);
    }
  }
}

// ---------------- RENDERIZAÇÃO DAS TELAS DA SQUAD ----------------
function renderSquadLobby() {
  $("sq-lobby-code").textContent = squad.code;
  $("sq-lobby-count").textContent = `${squad.players.length}/${SQUAD_MAX_PLAYERS} jogadores na Squad`;

  const list = $("sq-lobby-players");
  list.innerHTML = "";
  squad.players.forEach((p, idx) => {
    const div = document.createElement("div");
    div.className = "sq-player-chip";
    div.innerHTML = `<span>${p.isHost ? "👑" : "👤"} ${p.name}${p.id === squad.myId ? " (Você)" : ""}</span><small>#${idx + 1}</small>`;
    list.appendChild(div);
  });

  $("btn-sq-start").classList.toggle("hidden", !squad.isHost);
  $("sq-wait-host-msg").classList.toggle("hidden", squad.isHost);
}

function updateTimerDisplay(sec) {
  const el = $("sq-play-timer");
  if (el) el.textContent = `⏱️ ${sec}s`;
  const bar = $("sq-timer-bar");
  if (bar) bar.style.width = `${Math.max(0, Math.min(100, (sec / 20) * 100))}%`;
}

function renderMiniLiveScoreboard() {
  const wrap = $("sq-live-scores");
  const top = [...squad.players].sort((a, b) => b.score - a.score).slice(0, 5);
  wrap.innerHTML = top
    .map((p, i) => `<span class="sq-mini-pill">${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "👤"} ${p.name}: <b>${p.score}</b></span>`)
    .join("");
}

function renderSquadPlayView() {
  if (!squad.currentQ) return;
  $("sq-play-round").textContent = `Pergunta ${squad.qIndex + 1} / ${squad.totalRounds}`;
  updateTimerDisplay(squad.secondsLeft);
  renderMiniLiveScoreboard();

  $("sq-play-question").textContent = squad.currentQ.q;
  $("sq-round-banner").classList.add("hidden");

  const optsEl = $("sq-play-options");
  optsEl.innerHTML = "";
  const alreadyWrong = squad.wrongIds.includes(squad.myId);

  squad.currentQ.opts.forEach((txt, idx) => {
    const b = document.createElement("button");
    b.className = "quiz-opt";
    b.textContent = txt;
    b.disabled = squad.roundLocked || alreadyWrong;
    b.onclick = () => {
      if (squad.roundLocked) return;
      if (squad.isHost) hostHandleAnswer(squad.myId, idx, squad.qIndex);
      else sqPublish("action", { type: "answer", playerId: squad.myId, name: squad.myName, qIndex: squad.qIndex, choiceIdx: idx });
    };
    optsEl.appendChild(b);
  });
}

function applyOwnWrongUI(choiceIdx) {
  sqSound.wrong();
  if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
  const btns = document.querySelectorAll("#sq-play-options .quiz-opt");
  btns.forEach((b, i) => {
    b.disabled = true;
    if (i === choiceIdx) b.classList.add("wrong");
  });
  const ban = $("sq-round-banner");
  ban.classList.remove("hidden");
  ban.innerHTML = `<strong style="color:#fca5a5">❌ Você errou!</strong><p class="muted" style="margin-top:4px">Aguarde ver se um amigo da Squad acerta primeiro...</p>`;
}

function applyRoundResultUI(res) {
  if (res.winnerId) {
    sqSound.winRound();
    if (navigator.vibrate) navigator.vibrate(40);
  }
  renderMiniLiveScoreboard();

  const btns = document.querySelectorAll("#sq-play-options .quiz-opt");
  btns.forEach((b, i) => {
    b.disabled = true;
    if (i === res.correctIdx) b.classList.add("correct");
  });

  const ban = $("sq-round-banner");
  ban.classList.remove("hidden");
  ban.innerHTML = `
    <strong style="color:${res.winnerId ? "#3ED17E" : "#fcd34d"};font-size:15px">${res.bannerMsg}</strong>
    <p style="font-size:12.5px;margin:6px 0;color:#d1fae5">${res.exp || ""}</p>
    <span class="muted">🚀 Próxima pergunta para toda a Squad em 3 segundos...</span>
  `;
}

function renderSquadPodium() {
  const ranked = [...squad.players].sort((a, b) => b.score - a.score || b.correct - a.correct);
  const medals = ["🥇", "🥈", "🥉"];

  const top3 = $("sq-podium-top3");
  top3.innerHTML = ranked
    .slice(0, 3)
    .map(
      (p, i) => `
      <div class="sq-podium-card place-${i + 1}">
        <div class="sq-medal">${medals[i]}</div>
        <strong>${p.name}</strong>
        <span>${p.score} pts</span>
        <small>${p.correct} acertos</small>
      </div>`
    )
    .join("");

  const full = $("sq-podium-list");
  full.innerHTML = ranked
    .map(
      (p, i) => `
      <div class="dua-card" style="display:flex;justify-content:space-between;align-items:center">
        <strong>${medals[i] || `#${i + 1}`} ${p.name}${p.id === squad.myId ? " (Você)" : ""}</strong>
        <span class="badge-gold">${p.score} pts • ${p.correct} ✓</span>
      </div>`
    )
    .join("");

  $("btn-sq-rematch").classList.toggle("hidden", !squad.isHost);
}

// ---------------- EVENTOS DA INTERFACE SQUAD ----------------
document.addEventListener("DOMContentLoaded", () => {
  if (!$("sq-player-name")) return;
  if (squad.myName) $("sq-player-name").value = squad.myName;

  $("btn-sq-create").onclick = createSquadRoom;
  $("btn-sq-join").onclick = joinSquadRoom;
  $("btn-sq-start").onclick = hostStartMatch;
  $("btn-sq-leave-lobby").onclick = () => leaveSquad(false);
  $("btn-sq-leave-play").onclick = () => leaveSquad(false);
  $("btn-sq-exit-podium").onclick = () => leaveSquad(false);
  $("btn-sq-rematch").onclick = hostStartMatch;

  $("btn-sq-copy-code").onclick = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(squad.code).then(() => showToast("Código copiado!"));
    else showToast("Código: " + squad.code);
  };

  $("btn-sq-invite-wa").onclick = () => {
    const txt = `⚔️ *DESAFIO SQUAD — AHLUL QUR'AN!*\n\nEntra na nossa equipa do Quiz Islâmico Multiplayer (até 10 jogadores)!\n\n🔑 Código da Squad: *${squad.code}*\n\nAbre o app *Ahlul Qur'an* → *Jogos* → *Squad (10 Jogadores)* e cola o código! 🏆`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
  };

  $("btn-sq-share-podium").onclick = () => {
    const ranked = [...squad.players].sort((a, b) => b.score - a.score);
    const medals = ["🥇", "🥈", "🥉"];
    const lines = ranked.map((p, i) => `${medals[i] || `${i + 1}º`} *${p.name}* — ${p.score} pts (${p.correct} acertos)`).join("\n");
    const txt = `🏆 *LISTA DE VENCEDORES — SQUAD AHLUL QUR'AN*\n\n${lines}\n\nQuem aceita a revanche? ⚔️📖`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
  };

  document.querySelectorAll(".sq-react-btn").forEach((b) => {
    b.onclick = () => sendSquadReaction(b.dataset.emoji);
  });
});
