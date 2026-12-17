// =========================================================
// AHLUL QUR'AN v8.0 • CHAT TELA CHEIA ESTILO WHATSAPP
// GRUPO + PRIVADOS (DM) + APAGAR P/ TODOS + SMS (0 MB) + STATUS 24H
// =========================================================

const WA_NS = "ahlulquran_v8_wa";
const WA_BROKERS = [
  "wss://broker.emqx.io:8084/mqtt",
  "wss://broker.hivemq.com:8884/mqtt"
];
const WA_STORE_KEY = "aq_wa_chat_store_v8";

const waState = {
  client: null,
  brokerIdx: 0,
  connected: false,
  tab: "group",          // group | dms | dm_room | status | sms
  mode: "online",        // online | sms
  activePeer: null,      // { id, name, phone }
  groupMsgs: [],
  dms: {},               // { [peerId]: { peer:{id,name,phone}, msgs:[], unread:0 } }
  statuses: [],          // 24h status list
  pinnedMsg: null,
  replyTo: null,         // { id, name, snippet }
  selectedMsg: null,
  typingUsers: {},
  lastTypingSent: 0,
  mediaRec: null,
  audioChunks: [],
  recording: false,
  recStartTs: 0,
  recTimerInt: null,
  playingAudioId: null,
  audioEl: new Audio()
};

const QUICK_EMOJIS = ["❤️", "👍", "🤲", "😂", "🔥", "✨"];
const STATUS_BGS = {
  emerald: "linear-gradient(135deg,#0d4a35,#051e16)",
  gold: "linear-gradient(135deg,#854d0e,#291804)",
  night: "linear-gradient(135deg,#1e3a8a,#091229)",
  crimson: "linear-gradient(135deg,#7f1d1d,#1f0707)",
  purple: "linear-gradient(135deg,#4c1d95,#15082e)"
};

function waEsc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function waMe() {
  const u = (window.ownerState && window.ownerState.user) || {};
  return {
    id: u.id || localStorage.getItem("aq_device_id_v7") || "u_local",
    name: u.name || localStorage.getItem("aq_squad_name") || "Irmão",
    phone: u.phone || "",
    isOwner: typeof window.isOwnerUnlocked === "function" && window.isOwnerUnlocked()
  };
}

function waFormatTime(ts) {
  return new Date(ts || Date.now()).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
}

function waFormatDur(sec) {
  const s = Math.max(1, Math.round(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function waCleanSmsPhone(p) {
  const digits = String(p || "").replace(/\D/g, "");
  if (digits.length === 9 && /^8[2-7]/.test(digits)) return "+258" + digits;
  return String(p || "").replace(/[^\d+]/g, "");
}

// ---------------- PERSISTÊNCIA SEGURA ----------------
function waLoadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(WA_STORE_KEY) || "null");
    if (raw) {
      waState.groupMsgs = Array.isArray(raw.groupMsgs) ? raw.groupMsgs : [];
      waState.dms = raw.dms || {};
      waState.statuses = (Array.isArray(raw.statuses) ? raw.statuses : []).filter((s) => Date.now() - s.ts < 86400000);
      waState.pinnedMsg = raw.pinnedMsg || null;
    }
  } catch {}
}

function waSaveStore() {
  const pack = {
    groupMsgs: waState.groupMsgs.slice(-60),
    dms: waState.dms,
    statuses: waState.statuses.filter((s) => Date.now() - s.ts < 86400000).slice(-30),
    pinnedMsg: waState.pinnedMsg
  };
  try {
    localStorage.setItem(WA_STORE_KEY, JSON.stringify(pack));
  } catch {
    // Se faltar espaço no localStorage por causa de áudios/fotos antigos, limpa mídia antiga mantendo texto
    pack.groupMsgs = pack.groupMsgs.slice(-30).map((m, i) => (i < 15 ? { ...m, audioData: "", imgData: "" } : m));
    try { localStorage.setItem(WA_STORE_KEY, JSON.stringify(pack)); } catch {}
  }
}

// ---------------- CONEXÃO MQTT (GRUPO + PRIVADOS + STATUS) ----------------
function waConnect(bIdx = 0) {
  if (!navigator.onLine || !window.mqtt) {
    waUpdateHeaderStatus();
    return;
  }
  if (waState.client && waState.client.connected) return;

  const me = waMe();
  let settled = false;
  const client = window.mqtt.connect(WA_BROKERS[bIdx], {
    clientId: "aqwa8_" + me.id + "_" + Math.floor(Math.random() * 9999),
    clean: true,
    connectTimeout: 5500,
    reconnectPeriod: 6000
  });

  const guard = setTimeout(() => {
    if (!settled) {
      settled = true;
      try { client.end(true); } catch {}
      if (bIdx + 1 < WA_BROKERS.length) waConnect(bIdx + 1);
    }
  }, 6000);

  client.on("connect", () => {
    settled = true;
    clearTimeout(guard);
    waState.client = client;
    waState.brokerIdx = bIdx;
    waState.connected = true;

    client.subscribe([
      `${WA_NS}/group/#`,
      `${WA_NS}/inbox/${me.id}/#`,
      `${WA_NS}/status/new`
    ]);
    waUpdateHeaderStatus();
  });

  client.on("close", () => {
    waState.connected = false;
    waUpdateHeaderStatus();
  });

  client.on("message", waOnMessage);
}

function waPub(topic, payload, retain = false) {
  if (!waState.client || !waState.client.connected) return false;
  waState.client.publish(topic, JSON.stringify(payload), { qos: 0, retain });
  return true;
}

function waEnsureDmBucket(peer) {
  if (!peer || !peer.id) return null;
  if (!waState.dms[peer.id]) {
    waState.dms[peer.id] = { peer: { id: peer.id, name: peer.name || "Irmão", phone: peer.phone || "" }, msgs: [], unread: 0 };
  } else {
    if (peer.name) waState.dms[peer.id].peer.name = peer.name;
    if (peer.phone) waState.dms[peer.id].peer.phone = peer.phone;
  }
  return waState.dms[peer.id];
}

function waOnMessage(topic, buf) {
  let d;
  try { d = JSON.parse(buf.toString()); } catch { return; }
  const me = waMe();

  // 1. Mensagem no Grupo Geral
  if (topic === `${WA_NS}/group/msg` && d.id) {
    if (!waState.groupMsgs.some((m) => m.id === d.id)) {
      waState.groupMsgs.push(d);
      if (waState.groupMsgs.length > 80) waState.groupMsgs.shift();
      waSaveStore();
      if (waState.tab === "group") waRenderMessages();
      if (d.uid !== me.id) {
        const first = me.name.split(" ")[0].toLowerCase();
        if (first && String(d.text || "").toLowerCase().includes("@" + first)) {
          showToast(`💬 ${d.name} mencionou você no Grupo!`);
        }
      }
    }
    return;
  }

  // 2. Apagar mensagem para todos no Grupo
  if (topic === `${WA_NS}/group/del` && d.msgId) {
    const target = waState.groupMsgs.find((m) => m.id === d.msgId);
    if (target) {
      target.deleted = true;
      target.text = "";
      target.audioData = "";
      target.imgData = "";
      target.poll = null;
      waSaveStore();
      if (waState.tab === "group") waRenderMessages();
    }
    return;
  }

  // 3. Reação no Grupo
  if (topic === `${WA_NS}/group/react` && d.msgId && d.emoji && d.uid) {
    const target = waState.groupMsgs.find((m) => m.id === d.msgId);
    if (target && !target.deleted) {
      target.reactions = target.reactions || {};
      target.reactions[d.uid] = target.reactions[d.uid] === d.emoji ? "" : d.emoji;
      if (!target.reactions[d.uid]) delete target.reactions[d.uid];
      waSaveStore();
      if (waState.tab === "group") waRenderMessages();
    }
    return;
  }

  // 4. Voto em Enquete do Grupo
  if (topic === `${WA_NS}/group/poll_vote` && d.msgId && d.uid) {
    const target = waState.groupMsgs.find((m) => m.id === d.msgId);
    if (target && target.poll) {
      target.poll.votes = target.poll.votes || {};
      target.poll.votes[d.uid] = d.optIdx;
      waSaveStore();
      if (waState.tab === "group") waRenderMessages();
    }
    return;
  }

  // 5. Mensagem Fixada pelo Dono
  if (topic === `${WA_NS}/group/pin`) {
    waState.pinnedMsg = d && d.text ? d : null;
    waSaveStore();
    waRenderPinned();
    return;
  }

  // 6. Digitando no Grupo
  if (topic === `${WA_NS}/group/typing` && d.uid && d.uid !== me.id) {
    waState.typingUsers[d.uid] = { name: d.name, until: Date.now() + 3000 };
    waRenderTyping();
    setTimeout(waRenderTyping, 3200);
    return;
  }

  // 7. Mensagem Privada (DM) recebida na minha caixa
  if (topic === `${WA_NS}/inbox/${me.id}/dm` && d.id) {
    const peerId = d.uid === me.id ? d.toId : d.uid;
    const peerName = d.uid === me.id ? (d.toName || "Irmão") : d.name;
    const peerPhone = d.uid === me.id ? (d.toPhone || "") : (d.phone || "");
    const bucket = waEnsureDmBucket({ id: peerId, name: peerName, phone: peerPhone });
    if (bucket && !bucket.msgs.some((m) => m.id === d.id)) {
      bucket.msgs.push(d);
      if (bucket.msgs.length > 60) bucket.msgs.shift();
      const viewingThisDm = waState.tab === "dm_room" && waState.activePeer && waState.activePeer.id === peerId;
      if (!viewingThisDm && d.uid !== me.id) {
        bucket.unread = (bucket.unread || 0) + 1;
        showToast(`🔒 Mensagem privada de ${peerName}!`);
      }
      waSaveStore();
      waUpdateUnreadBadge();
      if (viewingThisDm) waRenderMessages();
      else if (waState.tab === "dms") waRenderDmsList();
    }
    return;
  }

  // 8. Apagar mensagem para todos no Privado
  if (topic === `${WA_NS}/inbox/${me.id}/dm_del` && d.msgId && d.peerId) {
    const bucket = waState.dms[d.peerId];
    if (bucket) {
      const t = bucket.msgs.find((m) => m.id === d.msgId);
      if (t) {
        t.deleted = true; t.text = ""; t.audioData = ""; t.imgData = "";
        waSaveStore();
        if (waState.tab === "dm_room" && waState.activePeer?.id === d.peerId) waRenderMessages();
      }
    }
    return;
  }

  // 9. Reação no Privado
  if (topic === `${WA_NS}/inbox/${me.id}/dm_react` && d.msgId && d.peerId) {
    const bucket = waState.dms[d.peerId];
    if (bucket) {
      const t = bucket.msgs.find((m) => m.id === d.msgId);
      if (t && !t.deleted) {
        t.reactions = t.reactions || {};
        t.reactions[d.uid] = t.reactions[d.uid] === d.emoji ? "" : d.emoji;
        if (!t.reactions[d.uid]) delete t.reactions[d.uid];
        waSaveStore();
        if (waState.tab === "dm_room" && waState.activePeer?.id === d.peerId) waRenderMessages();
      }
    }
    return;
  }

  // 10. Status 24h
  if (topic === `${WA_NS}/status/new` && d.id) {
    if (!waState.statuses.some((s) => s.id === d.id)) {
      waState.statuses.unshift(d);
      waState.statuses = waState.statuses.filter((s) => Date.now() - s.ts < 86400000).slice(0, 30);
      waSaveStore();
      if (waState.tab === "status") waRenderStatusList();
    }
  }
}

// ---------------- LEITOR DE ÁUDIO PERSONALIZADO ESTILO WHATSAPP ----------------
function waTogglePlayAudio(msgId, dataUrl, btnEl, barEl, timeEl, durSec) {
  const a = waState.audioEl;
  if (waState.playingAudioId === msgId && !a.paused) {
    a.pause();
    btnEl.textContent = "▶";
    return;
  }

  // Reset anterior
  document.querySelectorAll(".wa-play-btn").forEach((b) => (b.textContent = "▶"));
  a.pause();
  waState.playingAudioId = msgId;
  a.src = dataUrl;

  a.ontimeupdate = () => {
    if (a.duration && isFinite(a.duration)) {
      const pct = Math.min(100, (a.currentTime / a.duration) * 100);
      if (barEl) barEl.style.width = pct + "%";
      if (timeEl) timeEl.textContent = waFormatDur(a.currentTime);
    }
  };
  a.onended = () => {
    btnEl.textContent = "▶";
    if (barEl) barEl.style.width = "0%";
    if (timeEl) timeEl.textContent = waFormatDur(durSec);
    waState.playingAudioId = null;
  };
  a.play().then(() => {
    btnEl.textContent = "⏸";
  }).catch(() => {
    showToast("Não foi possível reproduzir este áudio.");
  });
}

// ---------------- NAVEGAÇÃO INTERNA DO CHAT ----------------
function waSwitchTab(tab, peer = null) {
  waState.tab = tab;
  waState.replyTo = null;
  waRenderReplyPreview();
  $("wa-attach-drawer")?.classList.add("hidden");
  $("wa-mention-picker")?.classList.add("hidden");

  if (tab === "dm_room" && peer) {
    waState.activePeer = peer;
    const b = waEnsureDmBucket(peer);
    if (b) b.unread = 0;
    waSaveStore();
    waUpdateUnreadBadge();
  } else if (tab !== "dm_room") {
    waState.activePeer = null;
  }

  document.querySelectorAll("#wa-nav-tabs .wa-tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.watab === (tab === "dm_room" ? "dms" : tab));
  });

  $("wa-nav-tabs").classList.toggle("hidden", tab === "dm_room");
  $("wa-pane-conversation").classList.toggle("hidden", tab !== "group" && tab !== "dm_room");
  $("wa-pane-dms").classList.toggle("hidden", tab !== "dms");
  $("wa-pane-status").classList.toggle("hidden", tab !== "status");
  $("wa-pane-sms").classList.toggle("hidden", tab !== "sms");

  waUpdateHeaderStatus();
  waRenderPinned();

  if (tab === "group" || tab === "dm_room") waRenderMessages();
  if (tab === "dms") waRenderDmsList();
  if (tab === "status") waRenderStatusList();
  if (tab === "sms") waRenderSmsPane();
}

function waUpdateHeaderStatus() {
  const titleEl = $("wa-topbar-title");
  const subEl = $("wa-topbar-sub");
  const modeBtn = $("wa-mode-toggle");
  if (!titleEl || !subEl) return;

  if (waState.tab === "dm_room" && waState.activePeer) {
    titleEl.textContent = `🔒 ${waState.activePeer.name}`;
    subEl.textContent = waState.activePeer.phone ? `Privado • ${waState.activePeer.phone}` : "Conversa Privada";
  } else if (waState.tab === "sms") {
    titleEl.textContent = "📩 Modo SMS (0 MB)";
    subEl.textContent = "Envia SMS pelo chip sem precisar de internet";
  } else if (waState.tab === "status") {
    titleEl.textContent = "⭕ Status Islâmicos (24h)";
    subEl.textContent = "Reflexões e fotos da comunidade";
  } else {
    titleEl.textContent = "Comunidade Ahlul Qur'an";
    subEl.textContent = waState.connected ? "🟢 Online • Grupo em tempo real" : "🟡 Offline • Use o Modo SMS";
  }

  if (modeBtn) {
    modeBtn.textContent = waState.tab === "sms" ? "🌐 Online" : "📩 SMS (0 MB)";
  }
}

function waUpdateUnreadBadge() {
  const total = Object.values(waState.dms).reduce((acc, d) => acc + (d.unread || 0), 0);
  const el = $("wa-badge-dms");
  if (!el) return;
  el.textContent = total > 0 ? total : "";
  el.classList.toggle("hidden", total === 0);
}

function waRenderPinned() {
  const bar = $("wa-pinned-bar");
  if (!bar) return;
  if (waState.tab === "group" && waState.pinnedMsg && waState.pinnedMsg.text) {
    $("wa-pinned-text").textContent = `📌 ${waState.pinnedMsg.text}`;
    bar.classList.remove("hidden");
  } else {
    bar.classList.add("hidden");
  }
}

function waRenderTyping() {
  const el = $("wa-typing-indicator");
  if (!el) return;
  if (waState.tab !== "group") { el.classList.add("hidden"); return; }
  const now = Date.now();
  const active = Object.values(waState.typingUsers).filter((u) => u.until > now).map((u) => u.name);
  if (active.length) {
    el.textContent = `${active.slice(0, 2).join(", ")} está digitando...`;
    el.classList.remove("hidden");
  } else {
    el.classList.add("hidden");
  }
}

function waRenderReplyPreview() {
  const box = $("wa-reply-preview");
  if (!box) return;
  if (!waState.replyTo) { box.classList.add("hidden"); return; }
  $("wa-reply-who").textContent = `Respondendo a ${waState.replyTo.name}`;
  $("wa-reply-snippet").textContent = waState.replyTo.snippet;
  box.classList.remove("hidden");
}

function waFormatMentions(text) {
  return waEsc(text).replace(/(@[\wÀ-ÿ._-]+)/g, '<span class="chat-mention">$1</span>');
}

// ---------------- RENDERIZAÇÃO DAS MENSAGENS (ESTILO WHATSAPP) ----------------
function waGetActiveMessages() {
  if (waState.tab === "dm_room" && waState.activePeer) {
    return (waState.dms[waState.activePeer.id] && waState.dms[waState.activePeer.id].msgs) || [];
  }
  return waState.groupMsgs;
}

function waRenderMessages() {
  const box = $("wa-messages-box");
  if (!box) return;
  const me = waMe();
  const myFirst = me.name.split(" ")[0].toLowerCase();
  const list = waGetActiveMessages();

  if (!list.length) {
    box.innerHTML = `<div class="wa-empty-chat">☪ Assalamu Alaikum!<br/>${waState.tab === "dm_room" ? `Inicie uma conversa privada com <strong>${waEsc(waState.activePeer?.name)}</strong>.` : "Envie uma mensagem, áudio, foto, enquete ou versículo para toda a comunidade!"}</div>`;
    return;
  }

  box.innerHTML = "";
  list.forEach((m) => {
    const mine = m.uid === me.id;
    const mentionsMe = !m.deleted && myFirst && String(m.text || "").toLowerCase().includes("@" + myFirst);

    const row = document.createElement("div");
    row.className = `wa-msg-row ${mine ? "mine" : "other"}`;

    const bubble = document.createElement("div");
    bubble.className = `wa-bubble ${mine ? "mine" : "other"} ${mentionsMe ? "mentioned" : ""} ${m.deleted ? "deleted" : ""}`;

    // 1. Cabeçalho do remetente (clicável no grupo)
    let senderHtml = "";
    if (!mine && waState.tab === "group") {
      senderHtml = `<div class="wa-sender-line"><span class="wa-sender-name">${m.isOwner ? "👑 " : ""}${waEsc(m.name)}${m.isOwner ? ' <span class="owner-pill">DONO</span>' : ""}</span></div>`;
    } else if (mine && m.isOwner && waState.tab === "group") {
      senderHtml = `<div class="wa-sender-line"><span class="wa-sender-name">👑 ${waEsc(m.name)} <span class="owner-pill">DONO</span></span></div>`;
    }

    // 2. Citação (Responder)
    let replyHtml = "";
    if (m.replyTo && !m.deleted) {
      replyHtml = `<div class="wa-quoted"><strong style="color:#3ED17E;font-size:11px">${waEsc(m.replyTo.name)}</strong><div style="font-size:11.5px;opacity:.82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${waEsc(m.replyTo.snippet)}</div></div>`;
    }

    // 3. Corpo da mensagem
    let bodyHtml = "";
    if (m.deleted) {
      bodyHtml = `<div class="wa-deleted-text">🚫 Esta mensagem foi apagada</div>`;
    } else if (m.type === "audio" && m.audioData) {
      bodyHtml = `
        <div class="wa-audio-player">
          <button class="wa-play-btn" type="button">▶</button>
          <div class="wa-audio-track">
            <div class="wa-audio-bar-bg"><div class="wa-audio-bar-fill"></div></div>
            <div class="wa-audio-meta"><span>🎤 Mensagem de voz</span><span class="wa-audio-dur">${waFormatDur(m.durSec || 5)}</span></div>
          </div>
        </div>`;
    } else if (m.type === "image" && m.imgData) {
      bodyHtml = `<img class="wa-msg-img" src="${m.imgData}" alt="Foto" />${m.text ? `<div class="wa-text" style="margin-top:6px">${waFormatMentions(m.text)}</div>` : ""}`;
    } else if (m.type === "ayah" && m.ayah) {
      bodyHtml = `
        <div class="wa-ayah-card">
          <span class="badge-gold" style="font-size:10px">📖 ${waEsc(m.ayah.ref)}</span>
          <div class="dua-ar" style="font-size:19px;margin:6px 0">${waEsc(m.ayah.ar)}</div>
          <div style="font-size:12.5px;color:#d1fae5">"${waEsc(m.ayah.pt)}"</div>
        </div>`;
    } else if (m.type === "poll" && m.poll) {
      const votes = m.poll.votes || {};
      const totalV = Object.keys(votes).length;
      const myVote = votes[me.id];
      const optsHtml = m.poll.opts.map((opt, idx) => {
        const count = Object.values(votes).filter((v) => v === idx).length;
        const pct = totalV ? Math.round((count / totalV) * 100) : 0;
        return `<button class="wa-poll-opt ${myVote === idx ? "voted" : ""}" data-pidx="${idx}">
          <div class="wa-poll-fill" style="width:${pct}%"></div>
          <span class="wa-poll-txt">${myVote === idx ? "✓ " : ""}${waEsc(opt)}</span>
          <span class="wa-poll-pct">${count} (${pct}%)</span>
        </button>`;
      }).join("");
      bodyHtml = `<div class="wa-poll-box"><div style="font-weight:800;font-size:13.5px;margin-bottom:8px">📊 ${waEsc(m.poll.q)}</div>${optsHtml}<div class="muted" style="margin-top:4px;font-size:10.5px">${totalV} voto(s)</div></div>`;
    } else {
      bodyHtml = `<div class="wa-text">${waFormatMentions(m.text)}</div>`;
    }

    // 4. Rodapé (hora + checks + botão de opções)
    const footHtml = `
      <div class="wa-foot">
        <span>${waFormatTime(m.ts)}</span>
        ${mine ? '<span style="color:#60A5FA;font-weight:900">✓✓</span>' : ""}
        ${!m.deleted ? '<button class="wa-more-btn" type="button" title="Opções">⋮</button>' : ""}
      </div>`;

    // 5. Reações agrupadas
    let reactHtml = "";
    if (!m.deleted && m.reactions && Object.keys(m.reactions).length) {
      const counts = {};
      Object.values(m.reactions).forEach((e) => { if (e) counts[e] = (counts[e] || 0) + 1; });
      const pills = Object.entries(counts).map(([e, c]) => `<span class="wa-react-pill">${e} ${c > 1 ? c : ""}</span>`).join("");
      if (pills) reactHtml = `<div class="wa-reacts-row">${pills}</div>`;
    }

    bubble.innerHTML = senderHtml + replyHtml + bodyHtml + footHtml + reactHtml;

    // Eventos da bolha
    if (!m.deleted) {
      const moreBtn = bubble.querySelector(".wa-more-btn");
      if (moreBtn) moreBtn.onclick = (e) => { e.stopPropagation(); waOpenMsgActionSheet(m); };

      const senderEl = bubble.querySelector(".wa-sender-name");
      if (senderEl) senderEl.onclick = (e) => { e.stopPropagation(); waOpenMsgActionSheet(m); };

      if (m.type === "audio" && m.audioData) {
        const pBtn = bubble.querySelector(".wa-play-btn");
        const pBar = bubble.querySelector(".wa-audio-bar-fill");
        const pDur = bubble.querySelector(".wa-audio-dur");
        pBtn.onclick = (e) => { e.stopPropagation(); waTogglePlayAudio(m.id, m.audioData, pBtn, pBar, pDur, m.durSec || 5); };
      }

      if (m.type === "image" && m.imgData) {
        bubble.querySelector(".wa-msg-img").onclick = () => {
          $("wa-img-full").src = m.imgData;
          $("wa-img-viewer").classList.remove("hidden");
        };
      }

      if (m.type === "poll" && m.poll) {
        bubble.querySelectorAll(".wa-poll-opt").forEach((b) => {
          b.onclick = (e) => {
            e.stopPropagation();
            const optIdx = Number(b.dataset.pidx);
            waPub(`${WA_NS}/group/poll_vote`, { msgId: m.id, uid: me.id, optIdx });
          };
        });
      }
    }

    row.appendChild(bubble);
    box.appendChild(row);
  });

  box.scrollTop = box.scrollHeight;
}

// ---------------- MENU DE AÇÕES DA MENSAGEM (APAGAR P/ TODOS, PRIVADO, RESPONDER, REAGIR) ----------------
function waOpenMsgActionSheet(m) {
  waState.selectedMsg = m;
  const me = waMe();
  const mine = m.uid === me.id;
  const sheet = $("wa-msg-sheet");
  if (!sheet) return;

  // Barra de reações rápidas
  $("wa-sheet-emojis").innerHTML = QUICK_EMOJIS.map((em) => `<button class="wa-sheet-em" data-em="${em}">${em}</button>`).join("");
  $("wa-sheet-emojis").querySelectorAll(".wa-sheet-em").forEach((b) => {
    b.onclick = () => {
      waSendReaction(m, b.dataset.em);
      sheet.classList.add("hidden");
    };
  });

  const actions = $("wa-sheet-actions");
  actions.innerHTML = "";

  const addAct = (label, fn, danger = false) => {
    const b = document.createElement("button");
    b.className = "wa-sheet-btn" + (danger ? " danger" : "");
    b.textContent = label;
    b.onclick = () => { sheet.classList.add("hidden"); fn(); };
    actions.appendChild(b);
  };

  // Responder
  addAct("↩️ Responder esta mensagem", () => {
    waState.replyTo = {
      id: m.id,
      name: m.name,
      snippet: m.type === "audio" ? "🎤 Mensagem de voz" : m.type === "image" ? "📷 Foto" : m.type === "ayah" ? `📖 ${m.ayah?.ref}` : (m.text || "Mensagem").slice(0, 65)
    };
    waRenderReplyPreview();
    $("wa-text-input")?.focus();
  });

  // Puxar no Privado + Mencionar + SMS Grátis (para mensagens de outros irmãos)
  if (!mine) {
    addAct(`🔒 Puxar ${m.name} no Privado`, () => {
      waSwitchTab("dm_room", { id: m.uid, name: m.name, phone: m.phone || "" });
    });
    if (m.phone) {
      addAct(`📩 Enviar SMS Grátis (0 MB) para ${m.name}`, () => {
        waSwitchTab("sms");
        $("sms-custom-phone").value = m.phone;
        $("sms-text-input").focus();
      });
    }
    if (waState.tab === "group") {
      addAct(`@ Mencionar ${m.name}`, () => {
        const inp = $("wa-text-input");
        inp.value = (inp.value ? inp.value + " " : "") + "@" + m.name.split(" ")[0] + " ";
        inp.focus();
      });
    }
  }

  // APAGAR PARA TODOS: qualquer pessoa nas próprias mensagens OU o Dono em qualquer mensagem!
  if (mine || me.isOwner) {
    addAct("🗑️ Apagar para todos", () => waDeleteForEveryone(m), true);
  }

  // Privilégios exclusivos do Modo Dono
  if (me.isOwner && waState.tab === "group") {
    addAct("📌 Fixar mensagem no topo (Dono)", () => {
      const txt = m.text || (m.ayah ? `${m.ayah.ref}: ${m.ayah.pt}` : "Aviso do Administrador");
      waPub(`${WA_NS}/group/pin`, { text: txt, by: me.name, ts: Date.now() }, true);
      showToast("📌 Mensagem fixada no topo do grupo!");
    });
  }
  if (me.isOwner && !mine) {
    addAct(`🚫 Expulsar ${m.name} do Aplicativo (Dono)`, () => waOwnerExpelUser(m.uid, m.name), true);
  }

  sheet.classList.remove("hidden");
}

function waDeleteForEveryone(m) {
  const me = waMe();
  if (m.uid !== me.id && !me.isOwner) return;

  if (waState.tab === "dm_room" && waState.activePeer) {
    const peerId = waState.activePeer.id;
    waPub(`${WA_NS}/inbox/${peerId}/dm_del`, { msgId: m.id, peerId: me.id });
    waPub(`${WA_NS}/inbox/${me.id}/dm_del`, { msgId: m.id, peerId });
    m.deleted = true; m.text = ""; m.audioData = ""; m.imgData = "";
    waSaveStore();
    waRenderMessages();
  } else {
    waPub(`${WA_NS}/group/del`, { msgId: m.id, by: me.id });
    m.deleted = true; m.text = ""; m.audioData = ""; m.imgData = ""; m.poll = null;
    waSaveStore();
    waRenderMessages();
  }
  showToast("🗑️ Mensagem apagada para todos.");
}

function waSendReaction(m, emoji) {
  const me = waMe();
  if (waState.tab === "dm_room" && waState.activePeer) {
    const peerId = waState.activePeer.id;
    waPub(`${WA_NS}/inbox/${peerId}/dm_react`, { msgId: m.id, peerId: me.id, uid: me.id, emoji });
    m.reactions = m.reactions || {};
    m.reactions[me.id] = m.reactions[me.id] === emoji ? "" : emoji;
    if (!m.reactions[me.id]) delete m.reactions[me.id];
    waSaveStore();
    waRenderMessages();
  } else {
    waPub(`${WA_NS}/group/react`, { msgId: m.id, uid: me.id, emoji });
  }
}

function waOwnerExpelUser(uid, name) {
  const me = waMe();
  if (!me.isOwner || uid === me.id) return;
  if (window.ownerState) {
    ownerState.blockedMap[uid] = true;
    if (typeof saveUsersCache === "function") saveUsersCache();
    if (ownerState.mqttClient && ownerState.mqttClient.connected) {
      ownerState.mqttClient.publish(
        `${REGISTRY_NS}/admin/blocked/${uid}`,
        JSON.stringify({ blocked: true, ts: Date.now() }),
        { qos: 0, retain: true }
      );
    }
  }
  waSendPayload({ type: "text", text: `🚫 ${name} foi expulso do aplicativo pelo administrador.` });
  showToast(`🚫 ${name} foi expulso do aplicativo!`);
}

// ---------------- ENVIO DE MENSAGENS (TEXTO, ÁUDIO, FOTO, ENQUETE, AYAH) ----------------
function waSendPayload(extra) {
  if (!navigator.onLine || !waState.connected) {
    showToast("Sem internet! Troque para 📩 Modo SMS (0 MB) no topo.");
    waConnect(0);
    return false;
  }
  const me = waMe();
  const msg = {
    id: "m_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
    uid: me.id,
    name: me.name,
    phone: me.phone,
    isOwner: me.isOwner,
    ts: Date.now(),
    replyTo: waState.replyTo || null,
    reactions: {},
    ...extra
  };

  if (waState.tab === "dm_room" && waState.activePeer) {
    msg.toId = waState.activePeer.id;
    msg.toName = waState.activePeer.name;
    msg.toPhone = waState.activePeer.phone || "";
    const bucket = waEnsureDmBucket(waState.activePeer);
    bucket.msgs.push(msg);
    waSaveStore();
    waPub(`${WA_NS}/inbox/${waState.activePeer.id}/dm`, msg);
    waRenderMessages();
  } else {
    waPub(`${WA_NS}/group/msg`, msg);
  }

  waState.replyTo = null;
  waRenderReplyPreview();
  $("wa-attach-drawer")?.classList.add("hidden");
  return true;
}

function waSendText() {
  const inp = $("wa-text-input");
  const txt = (inp.value || "").trim();
  if (!txt) return;
  if (waSendPayload({ type: "text", text: txt })) {
    inp.value = "";
    $("wa-mention-picker")?.classList.add("hidden");
  }
}

async function waToggleVoice() {
  const btn = $("btn-wa-voice");
  if (waState.recording) {
    clearInterval(waState.recTimerInt);
    if (waState.mediaRec && waState.mediaRec.state !== "inactive") waState.mediaRec.stop();
    waState.recording = false;
    btn.textContent = "🎙️";
    btn.classList.remove("recording");
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("Microfone indisponível neste celular.");
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    waState.audioChunks = [];
    const opts = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 16000 }
      : {};
    waState.mediaRec = new MediaRecorder(stream, opts);
    waState.recStartTs = Date.now();

    waState.mediaRec.ondataavailable = (e) => { if (e.data.size > 0) waState.audioChunks.push(e.data); };
    waState.mediaRec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const durSec = Math.max(1, Math.round((Date.now() - waState.recStartTs) / 1000));
      const blob = new Blob(waState.audioChunks, { type: "audio/webm" });
      if (blob.size > 260000) {
        showToast("Áudio muito grande! Grave até 25 segundos.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        waSendPayload({ type: "audio", audioData: reader.result, durSec, text: "🎤 Mensagem de voz" });
      };
      reader.readAsDataURL(blob);
    };

    waState.mediaRec.start();
    waState.recording = true;
    btn.classList.add("recording");
    btn.textContent = "⏹ 0s";
    waState.recTimerInt = setInterval(() => {
      const s = Math.floor((Date.now() - waState.recStartTs) / 1000);
      btn.textContent = `⏹ ${s}s`;
      if (s >= 25) waToggleVoice();
    }, 500);
  } catch {
    showToast("Permita o microfone para gravar áudio.");
  }
}

function waHandlePhotoSelected(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxSide = 560;
      let w = img.width, h = img.height;
      if (w > maxSide || h > maxSide) {
        if (w > h) { h = Math.round((h * maxSide) / w); w = maxSide; }
        else { w = Math.round((w * maxSide) / h); h = maxSide; }
      }
      const cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      cv.getContext("2d").drawImage(img, 0, 0, w, h);
      const compressed = cv.toDataURL("image/jpeg", 0.58);
      const caption = ($("wa-text-input").value || "").trim();
      if (waSendPayload({ type: "image", imgData: compressed, text: caption })) {
        $("wa-text-input").value = "";
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// ---------------- ABA PRIVADOS & LISTA DE IRMÃOS ----------------
function waGetAllKnownBrothers() {
  const me = waMe();
  const map = {};
  Object.values((window.ownerState && ownerState.usersMap) || {}).forEach((u) => {
    if (u && u.id && u.id !== me.id) map[u.id] = { id: u.id, name: u.name, phone: u.phone || "" };
  });
  waState.groupMsgs.forEach((m) => {
    if (m.uid && m.uid !== me.id && !map[m.uid]) map[m.uid] = { id: m.uid, name: m.name, phone: m.phone || "" };
  });
  Object.values(waState.dms).forEach((d) => {
    if (d.peer?.id && d.peer.id !== me.id && !map[d.peer.id]) map[d.peer.id] = d.peer;
  });
  return Object.values(map);
}

function waRenderDmsList() {
  const activeBox = $("wa-dms-list");
  const membersBox = $("wa-members-for-dm");
  if (!activeBox || !membersBox) return;

  const dmEntries = Object.values(waState.dms).sort((a, b) => {
    const ta = a.msgs.length ? a.msgs[a.msgs.length - 1].ts : 0;
    const tb = b.msgs.length ? b.msgs[b.msgs.length - 1].ts : 0;
    return tb - ta;
  });

  if (!dmEntries.length) {
    activeBox.innerHTML = `<div class="reader-status">Nenhuma conversa privada ainda. Toque num irmão abaixo ou no nome dele no Grupo para puxar no privado!</div>`;
  } else {
    activeBox.innerHTML = "";
    dmEntries.forEach((entry) => {
      const last = entry.msgs[entry.msgs.length - 1];
      const preview = last ? (last.deleted ? "🚫 Mensagem apagada" : (last.text || "Mídia")) : "Toque para conversar";
      const row = document.createElement("div");
      row.className = "dua-card";
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;cursor:pointer";
      row.innerHTML = `
        <div style="min-width:0;flex:1">
          <strong>🔒 ${waEsc(entry.peer.name)}</strong>
          <div class="muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${waEsc(preview)}</div>
        </div>
        ${entry.unread ? `<span class="badge-gold">${entry.unread}</span>` : `<span class="muted">→</span>`}
      `;
      row.onclick = () => waSwitchTab("dm_room", entry.peer);
      activeBox.appendChild(row);
    });
  }

  const brothers = waGetAllKnownBrothers();
  membersBox.innerHTML = "";
  if (!brothers.length) {
    membersBox.innerHTML = `<div class="muted" style="padding:8px">Os irmãos aparecerão aqui assim que entrarem no aplicativo ou falarem no grupo.</div>`;
    return;
  }
  brothers.forEach((b) => {
    const row = document.createElement("div");
    row.className = "dua-card";
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px";
    row.innerHTML = `
      <div><strong>👤 ${waEsc(b.name)}</strong>${b.phone ? `<div class="muted">📱 ${waEsc(b.phone)}</div>` : ""}</div>
      <div style="display:flex;gap:6px">
        <button class="btn-primary btn-open-dm" style="padding:7px 11px;font-size:12px">💬 Privado</button>
        ${b.phone ? `<button class="btn-mini btn-open-sms">📩 SMS</button>` : ""}
      </div>
    `;
    row.querySelector(".btn-open-dm").onclick = () => waSwitchTab("dm_room", b);
    const smsB = row.querySelector(".btn-open-sms");
    if (smsB) smsB.onclick = () => {
      waSwitchTab("sms");
      $("sms-custom-phone").value = b.phone;
      $("sms-text-input").focus();
    };
    membersBox.appendChild(row);
  });
}

// ---------------- ABA STATUS 24H ----------------
function waRenderStatusList() {
  const box = $("wa-status-list");
  if (!box) return;
  waState.statuses = waState.statuses.filter((s) => Date.now() - s.ts < 86400000);
  if (!waState.statuses.length) {
    box.innerHTML = `<div class="reader-status">Nenhum Status publicado nas últimas 24 horas. Publique uma reflexão islâmica!</div>`;
    return;
  }
  box.innerHTML = "";
  waState.statuses.forEach((st) => {
    const card = document.createElement("div");
    card.className = "wa-status-card";
    card.style.background = STATUS_BGS[st.bg] || STATUS_BGS.emerald;
    card.innerHTML = `
      <div class="card-header" style="margin-bottom:6px">
        <strong>⭕ ${st.isOwner ? "👑 " : ""}${waEsc(st.name)}</strong>
        <span style="font-size:11px;opacity:.8">${waFormatTime(st.ts)}</span>
      </div>
      <p style="font-size:15px;font-weight:700;line-height:1.45">${waEsc(st.text)}</p>
    `;
    card.onclick = () => {
      $("st-view-who").textContent = st.name;
      $("st-view-time").textContent = `Publicado às ${waFormatTime(st.ts)} (dura 24h)`;
      $("st-view-body").textContent = st.text;
      $("st-view-body").style.background = STATUS_BGS[st.bg] || STATUS_BGS.emerald;
      $("wa-status-viewer").classList.remove("hidden");
    };
    box.appendChild(card);
  });
}

// ---------------- ABA MODO SMS GRATUITO (0 MB / SEM INTERNET) ----------------
function waRenderSmsPane() {
  const sel = $("sms-target-select");
  if (!sel) return;
  const brothers = waGetAllKnownBrothers().filter((b) => b.phone);
  sel.innerHTML = `<option value="">📒 Escolher irmão da lista (ou digitar número abaixo)...</option>`;
  brothers.forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b.phone;
    opt.textContent = `${b.name} (${b.phone})`;
    sel.appendChild(opt);
  });
}

function waLaunchNativeSms(phone, text) {
  const clean = waCleanSmsPhone(phone);
  if (!clean || clean.replace(/\D/g, "").length < 7) {
    showToast("Escolha um irmão ou digite um número de telefone válido.");
    return;
  }
  const msg = (text || "").trim() || "Assalamu Alaikum! Mensagem enviada pelo Ahlul Qur'an.";
  window.location.href = `sms:${clean}?body=${encodeURIComponent(msg)}`;
}

// ---------------- BACK BUTTON HANDLER PARA O CHAT ----------------
window.handleChatBack = function () {
  for (const id of ["wa-msg-sheet", "wa-poll-modal", "wa-status-modal", "wa-status-viewer", "wa-img-viewer"]) {
    if ($(id) && !$(id).classList.contains("hidden")) {
      $(id).classList.add("hidden");
      return true;
    }
  }
  if (waState.tab === "dm_room") {
    waSwitchTab("dms");
    return true;
  }
  if (waState.tab !== "group") {
    waSwitchTab("group");
    return true;
  }
  return false;
};

// ---------------- INICIALIZAÇÃO ----------------
document.addEventListener("DOMContentLoaded", () => {
  waLoadStore();
  waUpdateUnreadBadge();
  waConnect(0);
  window.addEventListener("online", () => waConnect(0));
  window.addEventListener("offline", waUpdateHeaderStatus);

  // Sincroniza modo tela cheia sempre que entrar ou sair da página chat
  const prevNav = window.navegarPara;
  if (typeof prevNav === "function") {
    window.navegarPara = function (page, fromBack = false) {
      document.body.classList.toggle("chat-fullscreen-active", page === "chat");
      prevNav(page, fromBack);
      if (page === "chat") {
        waConnect(0);
        waSwitchTab(waState.tab || "group", waState.activePeer);
      }
    };
  }

  // Topo do Chat
  if ($("wa-topbar-back")) {
    $("wa-topbar-back").onclick = () => {
      if (!window.handleChatBack()) window.navegarPara("home");
    };
  }
  if ($("wa-mode-toggle")) {
    $("wa-mode-toggle").onclick = () => {
      waSwitchTab(waState.tab === "sms" ? "group" : "sms");
    };
  }

  // Abas (Grupo | Privados | Status 24h | SMS 0 MB)
  document.querySelectorAll("#wa-nav-tabs .wa-tab-btn").forEach((b) => {
    b.onclick = () => waSwitchTab(b.dataset.watab);
  });

  // Composer
  if ($("btn-wa-send")) $("btn-wa-send").onclick = waSendText;
  if ($("wa-text-input")) {
    $("wa-text-input").addEventListener("keydown", (e) => { if (e.key === "Enter") waSendText(); });
    $("wa-text-input").addEventListener("input", () => {
      if (waState.tab === "group" && Date.now() - waState.lastTypingSent > 2500) {
        waState.lastTypingSent = Date.now();
        const me = waMe();
        waPub(`${WA_NS}/group/typing`, { uid: me.id, name: me.name });
      }
    });
  }
  if ($("btn-wa-voice")) $("btn-wa-voice").onclick = waToggleVoice;
  if ($("btn-wa-cancel-reply")) $("btn-wa-cancel-reply").onclick = () => { waState.replyTo = null; waRenderReplyPreview(); };

  // Menções (@)
  if ($("btn-wa-mention")) {
    $("btn-wa-mention").onclick = () => {
      const box = $("wa-mention-picker");
      if (!box.classList.contains("hidden")) { box.classList.add("hidden"); return; }
      const list = waGetAllKnownBrothers();
      box.innerHTML = list.length
        ? list.map((u) => `<button class="chip wa-m-chip" data-n="${waEsc(u.name.split(" ")[0])}">@${waEsc(u.name)}</button>`).join("")
        : `<span class="muted">Nenhum irmão online recente ainda.</span>`;
      box.querySelectorAll(".wa-m-chip").forEach((c) => {
        c.onclick = () => {
          const inp = $("wa-text-input");
          inp.value = (inp.value ? inp.value + " " : "") + "@" + c.dataset.n + " ";
          box.classList.add("hidden");
          inp.focus();
        };
      });
      box.classList.remove("hidden");
    };
  }

  // Gaveta de Anexos (+ Foto, Enquete, Versículo, SMS)
  if ($("btn-wa-attach")) {
    $("btn-wa-attach").onclick = () => $("wa-attach-drawer").classList.toggle("hidden");
  }
  if ($("btn-wa-photo")) $("btn-wa-photo").onclick = () => $("wa-photo-input").click();
  if ($("wa-photo-input")) {
    $("wa-photo-input").onchange = (e) => {
      if (e.target.files && e.target.files[0]) waHandlePhotoSelected(e.target.files[0]);
      e.target.value = "";
    };
  }
  if ($("btn-wa-ayah")) {
    $("btn-wa-ayah").onclick = () => {
      const pick = DAILY_REMINDERS[Math.floor(Math.random() * DAILY_REMINDERS.length)];
      waSendPayload({ type: "ayah", ayah: pick, text: `📖 ${pick.ref}` });
    };
  }
  if ($("btn-wa-poll")) {
    $("btn-wa-poll").onclick = () => {
      if (waState.tab !== "group") { showToast("Enquetes são para o Grupo Geral!"); return; }
      $("wa-attach-drawer").classList.add("hidden");
      $("wa-poll-modal").classList.remove("hidden");
    };
  }
  if ($("btn-wa-quick-sms")) {
    $("btn-wa-quick-sms").onclick = () => {
      const peerPhone = waState.activePeer?.phone || "";
      waSwitchTab("sms");
      if (peerPhone) $("sms-custom-phone").value = peerPhone;
    };
  }

  // Modal Enquete
  if ($("btn-poll-cancel")) $("btn-poll-cancel").onclick = () => $("wa-poll-modal").classList.add("hidden");
  if ($("btn-poll-publish")) {
    $("btn-poll-publish").onclick = () => {
      const q = ($("poll-q-input").value || "").trim();
      const opts = [$("poll-opt1").value.trim(), $("poll-opt2").value.trim(), $("poll-opt3").value.trim()].filter(Boolean);
      if (!q || opts.length < 2) { showToast("Escreva a pergunta e pelo menos 2 opções."); return; }
      waSendPayload({ type: "poll", poll: { q, opts, votes: {} }, text: `📊 Enquete: ${q}` });
      ["poll-q-input", "poll-opt1", "poll-opt2", "poll-opt3"].forEach((id) => ($(id).value = ""));
      $("wa-poll-modal").classList.add("hidden");
    };
  }

  // Modal Status 24h
  if ($("btn-wa-new-status")) $("btn-wa-new-status").onclick = () => $("wa-status-modal").classList.remove("hidden");
  if ($("btn-st-cancel")) $("btn-st-cancel").onclick = () => $("wa-status-modal").classList.add("hidden");
  if ($("btn-st-publish")) {
    $("btn-st-publish").onclick = () => {
      const text = ($("st-text-input").value || "").trim();
      if (!text) { showToast("Escreva o texto do seu Status."); return; }
      if (!navigator.onLine || !waState.connected) { showToast("Ligue a internet para publicar Status."); return; }
      const me = waMe();
      const st = {
        id: "st_" + Date.now().toString(36),
        uid: me.id, name: me.name, isOwner: me.isOwner,
        text, bg: $("st-bg-select").value || "emerald", ts: Date.now()
      };
      waPub(`${WA_NS}/status/new`, st);
      $("st-text-input").value = "";
      $("wa-status-modal").classList.add("hidden");
      showToast("⭕ Status publicado por 24 horas!");
    };
  }
  if ($("btn-st-view-close")) $("btn-st-view-close").onclick = () => $("wa-status-viewer").classList.add("hidden");

  // SMS (0 MB)
  if ($("sms-target-select")) {
    $("sms-target-select").onchange = (e) => {
      if (e.target.value) $("sms-custom-phone").value = e.target.value;
    };
  }
  if ($("btn-sms-send-now")) {
    $("btn-sms-send-now").onclick = () => {
      waLaunchNativeSms($("sms-custom-phone").value, $("sms-text-input").value);
    };
  }
  document.querySelectorAll(".sms-quick-btn").forEach((b) => {
    b.onclick = () => { $("sms-text-input").value = b.dataset.txt; };
  });

  // Fechar Action Sheet e Visualizador de Foto
  if ($("btn-wa-sheet-close")) $("btn-wa-sheet-close").onclick = () => $("wa-msg-sheet").classList.add("hidden");
  if ($("wa-msg-sheet")) $("wa-msg-sheet").onclick = (e) => { if (e.target.id === "wa-msg-sheet") $("wa-msg-sheet").classList.add("hidden"); };
  if ($("btn-wa-img-close")) $("btn-wa-img-close").onclick = () => $("wa-img-viewer").classList.add("hidden");
});
