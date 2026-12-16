// =========================================================
// AHLUL QUR'AN v6.0 • MULTIPLAYER (2 A 10) + ENCERRAR + EXPULSAR
// =========================================================

const SQUAD_BROKERS = [
  "wss://broker.emqx.io:8084/mqtt",
  "wss://broker.hivemq.com:8884/mqtt"
];
const SQUAD_MAX_PLAYERS = 10;

const SQUAD_GAME_LABELS = {
  quiz: "🧠 Quiz Islâmico (6.000 Perguntas)",
  treasure: "💎 Caça-Tesouro do Alcorão (30s)",
  hifz: "⚔️ Batalha de Hifz Ao Vivo",
  jannah: "🌿 Corrida do Mapa do Jannah (8 Níveis)",
  dice: "🎲 Dado Mágico em Equipa"
};

const squad = {
  client: null,
  brokerIdx: 0,
  code: "",
  isHost: false,
  myId: "p_" + Math.random().toString(36).slice(2, 9),
  myName: localStorage.getItem("aq_squad_name") || "",
  status: "idle",
  players: [],
  gameType: "quiz",
  questions: [],
  totalRounds: 10,
  infiniteMode: false,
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
  hit: () => sqBeep([[680, 0, 0.08]]),
  wrong: () => sqBeep([[240, 0, 0.14], [180, 0.13, 0.18]], "sawtooth"),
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

function sqTopic(suffix) { return `ahlulquran_v5_squad/${squad.code}/${suffix}`; }

function sqPublish(suffix, payload) {
  if (!squad.client || !squad.client.connected) return;
  squad.client.publish(sqTopic(suffix), JSON.stringify(payload), { qos: 0 });
}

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

function getOwnerCustomQuestions() {
  try { return JSON.parse(localStorage.getItem("aq_owner_custom_qs") || "[]"); } catch { return []; }
}

function buildMatchRounds(gameType, totalRounds, cat) {
  const countNeeded = totalRounds <= 0 ? 40 : totalRounds;

  if (gameType === "quiz") {
    const custom = getOwnerCustomQuestions().map((c) => ({
      mode: "quiz",
      badge: "👑 Pergunta Especial",
      q: c.q,
      opts: c.opts,
      ans: Number(c.ans) || 0,
      exp: c.exp || "Pergunta exclusiva do Ahlul Qur'an."
    }));
    const from6000 = window.Quiz6000.batchUnseen(countNeeded, cat).map((q) => ({
      mode: "quiz",
      badge: q.type || "Quiz 6.000",
      q: q.q,
      opts: q.opts,
      ans: q.ans,
      exp: q.exp
    }));
    return [...custom, ...from6000].slice(0, countNeeded);
  }

  if (gameType === "hifz") {
    const rounds = [];
    const pool = sqShuffle(HIFZ_BATTLE_BANK);
    for (let i = 0; i < countNeeded; i++) {
      const base = pool[i % pool.length];
      const correctTxt = base.opts[base.ans];
      const opts = sqShuffle(base.opts);
      rounds.push({
        mode: "hifz",
        badge: `⚔️ Hifz • ${base.ref}`,
        q: `${base.start}\n(${base.pt})`,
        opts,
        ans: opts.indexOf(correctTxt),
        exp: `${base.ref} completa-se com: ${correctTxt}`
      });
    }
    return rounds;
  }

  if (gameType === "jannah") {
    const qs = window.Quiz6000.batchUnseen(8, "alcorao");
    return qs.map((q, idx) => ({
      mode: "jannah",
      badge: `${JANNAH_LEVELS[idx].icon} Nível ${idx + 1}/8: ${JANNAH_LEVELS[idx].name}`,
      q: q.q,
      opts: q.opts,
      ans: q.ans,
      exp: q.exp
    }));
  }

  if (gameType === "dice") {
    const rounds = [];
    const missions = sqShuffle(DICE_MISSIONS);
    for (let i = 0; i < countNeeded; i++) {
      const m = missions[i % missions.length];
      const wrongs = sqShuffle(DICE_MISSIONS.filter((x) => x.ar !== m.ar)).slice(0, 3);
      const all = sqShuffle([m, ...wrongs]);
      rounds.push({
        mode: "dice",
        diceLetter: m.l,
        badge: `🎲 Dado sorteou a letra: ${m.l}`,
        q: `Qual destes Ayahs começa com a letra "${m.l}" (${m.ref})?`,
        opts: all.map((x) => x.ar),
        ans: all.findIndex((x) => x.ar === m.ar),
        exp: `${m.ref}: ${m.ar} — "${m.pt}"`
      });
    }
    return rounds;
  }

  const rounds = [];
  const letters = sqShuffle(TREASURE_LETTERS);
  const trCount = totalRounds <= 0 ? 12 : Math.min(totalRounds, 6);
  for (let i = 0; i < trCount; i++) {
    const target = letters[i % letters.length];
    const good = sqShuffle(TREASURE_WORDS.filter((w) => w.plain.includes(target.ar))).slice(0, 6);
    const bad = sqShuffle(TREASURE_WORDS.filter((w) => !w.plain.includes(target.ar))).slice(0, 6);
    const words = sqShuffle([...good, ...bad]).map((w, idx) => ({
      idx, ar: w.ar, pt: w.pt, isGood: w.plain.includes(target.ar)
    }));
    rounds.push({ mode: "treasure", badge: `💎 Caça-Tesouro • Letra ${target.ar} (${target.name})`, target, words });
  }
  return rounds;
}

function connectToBroker(brokerIdx, onConnected, onFail) {
  if (!window.mqtt) { onFail("Biblioteca de rede indisponível."); return; }
  const url = SQUAD_BROKERS[brokerIdx];
  let settled = false;
  const client = window.mqtt.connect(url, {
    clientId: "aq6_" + squad.myId + "_" + Math.floor(Math.random() * 9999),
    clean: true, connectTimeout: 5000, reconnectPeriod: 0
  });
  const guard = setTimeout(() => {
    if (!settled) { settled = true; try { client.end(true); } catch {} onFail("Tempo limite"); }
  }, 5500);
  client.on("connect", () => {
    if (settled) return;
    settled = true; clearTimeout(guard);
    squad.client = client; squad.brokerIdx = brokerIdx;
    onConnected(client);
  });
  client.on("error", () => {
    if (settled) return;
    settled = true; clearTimeout(guard);
    try { client.end(true); } catch {}
    onFail("Erro de rede");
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

window.openGameInSquad = function (gameKey) {
  document.querySelectorAll("#games-subtabs .chip").forEach((x) => {
    x.classList.toggle("active", x.dataset.game === "game-squad");
  });
  document.querySelectorAll(".game-panel").forEach((p) => {
    p.classList.toggle("active", p.id === "game-squad");
  });
  if ($("sq-game-select")) $("sq-game-select").value = gameKey;
  showToast(`Modo ${SQUAD_GAME_LABELS[gameKey] || gameKey} selecionado para Squad!`);
  window.scrollTo({ top: 0, behavior: "smooth" });
};

function createSquadRoom() {
  if (!navigator.onLine) { showToast("O Modo Squad precisa de internet ativa!"); return; }
  const name = ($("sq-player-name").value || "").trim();
  if (!name) { showToast("Escreva o seu nome primeiro!"); return; }

  squad.myName = name;
  localStorage.setItem("aq_squad_name", name);
  squad.gameType = ($("sq-game-select") && $("sq-game-select").value) || "quiz";
  const selectedR = Number($("sq-rounds-select").value || 10);
  squad.infiniteMode = selectedR === 0;
  squad.totalRounds = squad.gameType === "jannah" ? 8 : selectedR;
  squad.category = $("sq-cat-select").value || "infinito";
  squad.isHost = true;

  $("sq-setup-status").textContent = "Criando sala da Squad...";

  const tryCreate = (bIdx) => {
    connectToBroker(
      bIdx,
      (client) => {
        squad.code = `AQ${bIdx + 1}-${Math.floor(1000 + Math.random() * 9000)}`;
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
        else $("sq-setup-status").textContent = "Não foi possível conectar ao servidor multiplayer.";
      }
    );
  };
  tryCreate(0);
}

function joinSquadRoom() {
  if (!navigator.onLine) { showToast("O Modo Squad precisa de internet ativa!"); return; }
  const name = ($("sq-player-name").value || "").trim();
  const code = ($("sq-join-code").value || "").trim().toUpperCase();
  if (!name) { showToast("Escreva o seu nome primeiro!"); return; }
  if (!code || code.length < 4) { showToast("Digite o código da Squad!"); return; }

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
          $("sq-setup-status").textContent = "Squad não encontrada. Confira o código com o líder.";
          leaveSquad(true);
        }
      };
      sendJoin();
      squad.joinRetryInt = setInterval(sendJoin, 1800);
    },
    () => { $("sq-setup-status").textContent = "Falha de conexão. Verifique a internet."; }
  );
}

// ---------------- REMOVER PARTICIPANTE DA EQUIPA (HOST) ----------------
function hostKickPlayer(targetId) {
  if (!squad.isHost || targetId === squad.myId) return;
  const victim = squad.players.find((p) => p.id === targetId);
  if (!victim) return;

  squad.players = squad.players.filter((p) => p.id !== targetId);
  squad.wrongIds = squad.wrongIds.filter((id) => id !== targetId);

  sqPublish("event", { type: "kicked", targetId, targetName: victim.name });
  broadcastHostState();

  if (squad.status === "lobby") renderSquadLobby();
  else if (squad.status === "playing") renderMiniLiveScoreboard();
  showToast(`🚫 ${victim.name} foi removido da Squad.`);
}

// ---------------- ENCERRAR PARTIDA A QUALQUER MOMENTO E VER VENCEDORES ----------------
function hostEndMatchNow() {
  if (!squad.isHost) return;
  clearTimeout(squad.roundTimer);
  clearInterval(squad.countdownInt);
  squad.roundLocked = true;
  squad.status = "finished";
  squad.players.sort((a, b) => b.score - a.score || b.correct - a.correct);
  sqPublish("event", { type: "match_ended_early" });
  broadcastHostState();
  renderSquadPodium();
  setSquadView("sq-view-podium");
  sqSound.champion();
  showToast("🏁 Partida encerrada! Exibindo vencedores para todos.");
}

function broadcastHostState() {
  if (!squad.isHost) return;
  let qSafe = null;
  if (squad.currentQ) {
    if (squad.currentQ.mode === "treasure") {
      qSafe = { mode: "treasure", badge: squad.currentQ.badge, target: squad.currentQ.target, words: squad.currentQ.words };
    } else {
      qSafe = {
        mode: squad.currentQ.mode,
        badge: squad.currentQ.badge,
        diceLetter: squad.currentQ.diceLetter || "",
        q: squad.currentQ.q,
        opts: squad.currentQ.opts,
        // Enviado apenas se necessário internamente; jogadores não veem resposta
        _h: squad.currentQ.ans
      };
    }
  }
  sqPublish("state", {
    status: squad.status,
    code: squad.code,
    gameType: squad.gameType,
    infiniteMode: squad.infiniteMode,
    players: squad.players,
    qIndex: squad.qIndex,
    totalRounds: squad.infiniteMode ? 0 : (squad.questions.length || squad.totalRounds),
    currentQ: qSafe,
    roundLocked: squad.roundLocked,
    wrongIds: squad.wrongIds,
    secondsLeft: squad.secondsLeft
  });
}

function hostStartMatch() {
  if (!squad.isHost) return;
  squad.players.forEach((p) => { p.score = 0; p.correct = 0; p.streak = 0; });
  squad.questions = buildMatchRounds(squad.gameType, squad.infiniteMode ? 0 : squad.totalRounds, squad.category);
  squad.qIndex = 0;
  squad.status = "playing";
  hostLoadCurrentQuestion();
}

function hostLoadCurrentQuestion() {
  clearTimeout(squad.roundTimer);
  clearInterval(squad.countdownInt);

  if (squad.infiniteMode && squad.qIndex >= squad.questions.length) {
    squad.questions = [...squad.questions, ...buildMatchRounds(squad.gameType, 0, squad.category)];
  }

  if (!squad.infiniteMode && squad.qIndex >= squad.questions.length) {
    hostEndMatchNow();
    return;
  }

  squad.currentQ = squad.questions[squad.qIndex];
  squad.roundLocked = false;
  squad.wrongIds = [];
  squad.secondsLeft = squad.currentQ.mode === "treasure" ? 30 : 20;

  broadcastHostState();
  renderSquadPlayView();
  setSquadView("sq-view-play");

  squad.countdownInt = setInterval(() => {
    squad.secondsLeft--;
    updateTimerDisplay(squad.secondsLeft);
    if (squad.secondsLeft <= 0) {
      clearInterval(squad.countdownInt);
      if (!squad.roundLocked) {
        hostFinishRound(
          null,
          0,
          squad.currentQ.mode === "treasure"
            ? "⏱️ Fim dos 30 segundos! Próxima letra!"
            : "⏱️ Tempo esgotado! Próxima rodada para todos!"
        );
      }
    }
  }, 1000);
}

function hostHandleAnswer(playerId, choiceIdx, qIndex) {
  if (!squad.isHost || squad.status !== "playing" || squad.roundLocked) return;
  if (qIndex !== squad.qIndex) return;

  const player = squad.players.find((p) => p.id === playerId);
  if (!player) return;

  if (squad.currentQ.mode === "treasure") {
    const word = squad.currentQ.words[choiceIdx];
    if (!word) return;
    if (word.isGood) {
      player.score += 30;
      player.correct += 1;
      sqPublish("event", { type: "score_sync", players: squad.players, note: `💎 ${player.name} achou ${word.ar}! (+30)` });
      renderMiniLiveScoreboard();
      showFloatingReaction("💎", `${player.name} +30`);
    } else {
      player.score = Math.max(0, player.score - 10);
      sqPublish("event", { type: "score_sync", players: squad.players, note: "" });
      renderMiniLiveScoreboard();
    }
    return;
  }

  if (squad.wrongIds.includes(playerId)) return;

  if (choiceIdx === squad.currentQ.ans) {
    const speedBonus = Math.max(0, squad.secondsLeft * 3);
    const streakBonus = player.streak * 20;
    const pts = 100 + speedBonus + streakBonus;

    squad.players.forEach((p) => {
      if (p.id === player.id) { p.score += pts; p.correct += 1; p.streak += 1; }
      else { p.streak = 0; }
    });

    hostFinishRound(player, pts, `⚡ ${player.name} acertou PRIMEIRO! (+${pts} pts)`);
  } else {
    squad.wrongIds.push(playerId);
    player.streak = 0;
    sqPublish("event", { type: "player_wrong", qIndex: squad.qIndex, playerId, playerName: player.name, choiceIdx });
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
    correctIdx: squad.currentQ.mode === "treasure" ? -1 : squad.currentQ.ans,
    exp: squad.currentQ.exp || "",
    players: squad.players
  };
  sqPublish("event", payload);
  applyRoundResultUI(payload);

  squad.roundTimer = setTimeout(() => {
    if (squad.status !== "playing") return;
    squad.qIndex += 1;
    hostLoadCurrentQuestion();
  }, 3000);
}

// ---------------- RECEBIMENTO MQTT ----------------
function handleSquadMessage(topic, rawBuf) {
  let msg;
  try { msg = JSON.parse(rawBuf.toString()); } catch { return; }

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
      } else exists.name = msg.name;
      if (squad.status === "lobby") renderSquadLobby();
      else if (squad.status === "playing") renderMiniLiveScoreboard();
      broadcastHostState();
    } else if (msg.type === "leave") {
      squad.players = squad.players.filter((p) => p.id !== msg.playerId);
      if (squad.status === "lobby") renderSquadLobby();
      else if (squad.status === "playing") renderMiniLiveScoreboard();
      broadcastHostState();
    } else if (msg.type === "answer") {
      hostHandleAnswer(msg.playerId, msg.choiceIdx, msg.qIndex);
    }
    return;
  }

  if (topic.endsWith("/state") && !squad.isHost) {
    clearInterval(squad.joinRetryInt);
    $("sq-setup-status").textContent = "";

    const prevQIndex = squad.qIndex;
    const prevStatus = squad.status;

    squad.status = msg.status;
    squad.gameType = msg.gameType || "quiz";
    squad.infiniteMode = Boolean(msg.infiniteMode);
    squad.players = msg.players || [];
    squad.qIndex = msg.qIndex || 0;
    squad.totalRounds = msg.totalRounds || 0;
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
      } else {
        renderMiniLiveScoreboard();
      }
    } else if (squad.status === "finished") {
      clearInterval(squad.countdownInt);
      renderSquadPodium();
      setSquadView("sq-view-podium");
      sqSound.champion();
    }
    return;
  }

  if (topic.endsWith("/event")) {
    if (msg.type === "react") showFloatingReaction(msg.emoji, msg.name);
    else if (msg.type === "kicked") {
      if (msg.targetId === squad.myId) {
        showToast("🚫 Você foi removido da Squad pelo líder.");
        leaveSquad(true);
      } else {
        showFloatingReaction("🚫", `${msg.targetName} foi removido`);
      }
    } else if (msg.type === "match_ended_early" && !squad.isHost) {
      showToast("🏁 O líder encerrou a partida! Veja os vencedores!");
    } else if (msg.type === "score_sync" && !squad.isHost) {
      squad.players = msg.players || squad.players;
      renderMiniLiveScoreboard();
      if (msg.note) showFloatingReaction("💎", msg.note);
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

// ---------------- RENDERIZAÇÃO DAS TELAS ----------------
function renderSquadLobby() {
  $("sq-lobby-code").textContent = squad.code;
  const gLabel = SQUAD_GAME_LABELS[squad.gameType] || "Quiz Squad";
  $("sq-lobby-count").textContent = `${gLabel} • ${squad.players.length}/${SQUAD_MAX_PLAYERS} jogadores`;

  const list = $("sq-lobby-players");
  list.innerHTML = "";
  squad.players.forEach((p, idx) => {
    const div = document.createElement("div");
    div.className = "sq-player-chip";
    const canKick = squad.isHost && p.id !== squad.myId;
    div.innerHTML = `
      <span>${p.isHost ? "👑" : "👤"} ${p.name}${p.id === squad.myId ? " (Você)" : ""}</span>
      ${canKick ? `<button class="sq-kick-btn" title="Remover da equipa">✕</button>` : `<small>#${idx + 1}</small>`}
    `;
    if (canKick) {
      div.querySelector(".sq-kick-btn").onclick = () => hostKickPlayer(p.id);
    }
    list.appendChild(div);
  });

  $("btn-sq-start").classList.toggle("hidden", !squad.isHost);
  $("sq-wait-host-msg").classList.toggle("hidden", squad.isHost);
}

function updateTimerDisplay(sec) {
  const maxS = squad.currentQ && squad.currentQ.mode === "treasure" ? 30 : 20;
  if ($("sq-play-timer")) $("sq-play-timer").textContent = `⏱️ ${sec}s`;
  if ($("sq-timer-bar")) $("sq-timer-bar").style.width = `${Math.max(0, Math.min(100, (sec / maxS) * 100))}%`;
}

function renderMiniLiveScoreboard() {
  const wrap = $("sq-live-scores");
  const sorted = [...squad.players].sort((a, b) => b.score - a.score);
  wrap.innerHTML = "";
  sorted.forEach((p, i) => {
    const pill = document.createElement("span");
    pill.className = "sq-mini-pill";
    const canKick = squad.isHost && p.id !== squad.myId;
    pill.innerHTML = `${i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "👤"} ${p.name}: <b>${p.score}</b>${canKick ? ` <button class="sq-mini-kick" title="Remover">✕</button>` : ""}`;
    if (canKick) {
      pill.querySelector(".sq-mini-kick").onclick = () => hostKickPlayer(p.id);
    }
    wrap.appendChild(pill);
  });
}

function renderSquadPlayView() {
  if (!squad.currentQ) return;
  const q = squad.currentQ;
  const roundLabel = squad.infiniteMode ? `Rodada #${squad.qIndex + 1} (∞)` : `${squad.qIndex + 1}/${squad.totalRounds}`;
  $("sq-play-round").textContent = `${q.badge || "Rodada"} (${roundLabel})`;
  updateTimerDisplay(squad.secondsLeft);
  renderMiniLiveScoreboard();
  $("sq-round-banner").classList.add("hidden");

  // Botão Encerrar visível apenas para o líder durante a partida
  if ($("btn-sq-end-match")) {
    $("btn-sq-end-match").classList.toggle("hidden", !squad.isHost);
  }

  const optsEl = $("sq-play-options");
  optsEl.innerHTML = "";
  const ownerMasterVision = typeof window.isOwnerMasterVision === "function" && window.isOwnerMasterVision();

  if (q.mode === "treasure") {
    $("sq-play-question").innerHTML = `Encontre todas as palavras que contêm a letra <span style="font-size:28px;color:#fcd34d">${q.target.ar}</span> (${q.target.name})!`;
    optsEl.className = "treasure-board";
    q.words.forEach((w) => {
      const btn = document.createElement("button");
      btn.className = "tr-word-btn";
      btn.innerHTML = `<span class="ar">${w.ar}${ownerMasterVision && w.isGood ? " <small style='color:#fcd34d'>•</small>" : ""}</span><span class="pt">${w.pt}</span>`;
      btn.onclick = () => {
        if (squad.roundLocked || btn.disabled) return;
        btn.disabled = true;
        if (w.isGood) { btn.classList.add("hit"); sqSound.hit(); }
        else { btn.classList.add("miss"); sqSound.wrong(); }
        if (squad.isHost) hostHandleAnswer(squad.myId, w.idx, squad.qIndex);
        else sqPublish("action", { type: "answer", playerId: squad.myId, qIndex: squad.qIndex, choiceIdx: w.idx });
      };
      optsEl.appendChild(btn);
    });
    return;
  }

  optsEl.className = "quiz-options";
  $("sq-play-question").textContent = q.q;
  const alreadyWrong = squad.wrongIds.includes(squad.myId);
  const rightIdx = typeof q.ans === "number" ? q.ans : q._h;

  q.opts.forEach((txt, idx) => {
    const b = document.createElement("button");
    b.className = "quiz-opt";
    if (q.mode === "hifz" || q.mode === "dice") {
      b.style.textAlign = "center";
      b.style.fontSize = "20px";
    }
    b.textContent = txt + (ownerMasterVision && idx === rightIdx ? " ✦" : "");
    b.disabled = squad.roundLocked || alreadyWrong;
    b.onclick = () => {
      if (squad.roundLocked) return;
      if (squad.isHost) hostHandleAnswer(squad.myId, idx, squad.qIndex);
      else sqPublish("action", { type: "answer", playerId: squad.myId, qIndex: squad.qIndex, choiceIdx: idx });
    };
    optsEl.appendChild(b);
  });
}

function applyOwnWrongUI(choiceIdx) {
  sqSound.wrong();
  if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
  document.querySelectorAll("#sq-play-options .quiz-opt").forEach((b, i) => {
    b.disabled = true;
    if (i === choiceIdx) b.classList.add("wrong");
  });
  const ban = $("sq-round-banner");
  ban.classList.remove("hidden");
  ban.innerHTML = `<strong style="color:#fca5a5">❌ Você errou!</strong><p class="muted" style="margin-top:4px">Aguarde ver se alguém da Squad acerta primeiro...</p>`;
}

function applyRoundResultUI(res) {
  if (res.winnerId) { sqSound.winRound(); if (navigator.vibrate) navigator.vibrate(40); }
  renderMiniLiveScoreboard();

  if (res.correctIdx >= 0) {
    document.querySelectorAll("#sq-play-options .quiz-opt").forEach((b, i) => {
      b.disabled = true;
      if (i === res.correctIdx) b.classList.add("correct");
    });
  } else {
    document.querySelectorAll("#sq-play-options button").forEach((b) => (b.disabled = true));
  }

  const ban = $("sq-round-banner");
  ban.classList.remove("hidden");
  ban.innerHTML = `
    <strong style="color:${res.winnerId ? "#3ED17E" : "#fcd34d"};font-size:15px">${res.bannerMsg}</strong>
    ${res.exp ? `<p style="font-size:12.5px;margin:6px 0;color:#d1fae5">${res.exp}</p>` : ""}
    <span class="muted">🚀 Próxima rodada para toda a Squad em 3 segundos...</span>
  `;
}

function renderSquadPodium() {
  const ranked = [...squad.players].sort((a, b) => b.score - a.score || b.correct - a.correct);
  const medals = ["🥇", "🥈", "🥉"];

  $("sq-podium-top3").innerHTML = ranked
    .slice(0, 3)
    .map((p, i) => `
      <div class="sq-podium-card place-${i + 1}">
        <div class="sq-medal">${medals[i]}</div>
        <strong>${p.name}</strong>
        <span>${p.score} pts</span>
        <small>${p.correct} acertos</small>
      </div>`)
    .join("");

  $("sq-podium-list").innerHTML = ranked
    .map((p, i) => `
      <div class="dua-card" style="display:flex;justify-content:space-between;align-items:center">
        <strong>${medals[i] || `#${i + 1}`} ${p.name}${p.id === squad.myId ? " (Você)" : ""}</strong>
        <span class="badge-gold">${p.score} pts • ${p.correct} ✓</span>
      </div>`)
    .join("");

  $("btn-sq-rematch").classList.toggle("hidden", !squad.isHost);
}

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
  if ($("btn-sq-end-match")) $("btn-sq-end-match").onclick = hostEndMatchNow;

  $("btn-sq-copy-code").onclick = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(squad.code).then(() => showToast("Código copiado!"));
    else showToast("Código: " + squad.code);
  };

  $("btn-sq-invite-wa").onclick = () => {
    const gName = SQUAD_GAME_LABELS[squad.gameType] || "Quiz Squad";
    const txt = `⚔️ *DESAFIO MULTIPLAYER — AHLUL QUR'AN!*\n\n🎮 Jogo: *${gName}*\n👥 De 2 a 10 jogadores!\n🔑 Código da Squad: *${squad.code}*\n\nAbre o app *Ahlul Qur'an* → *Jogos* → *Squad* e cola o código! 🏆`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
  };

  $("btn-sq-share-podium").onclick = () => {
    const ranked = [...squad.players].sort((a, b) => b.score - a.score);
    const medals = ["🥇", "🥈", "🥉"];
    const lines = ranked.map((p, i) => `${medals[i] || `${i + 1}º`} *${p.name}* — ${p.score} pts (${p.correct} ✓)`).join("\n");
    const txt = `🏆 *VENCEDORES — ${SQUAD_GAME_LABELS[squad.gameType] || "SQUAD"}*\n\n${lines}\n\nQuem aceita a revanche no Ahlul Qur'an? ⚔️📖`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
  };

  document.querySelectorAll(".sq-react-btn").forEach((b) => {
    b.onclick = () => sendSquadReaction(b.dataset.emoji);
  });
});
