// =========================================================
// AHLUL QUR'AN v7.0 • CHAT DA COMUNIDADE (TEXTO, ÁUDIO, @MENÇÃO, DONO)
// =========================================================

const CHAT_TOPIC = "ahlulquran_v7_community/messages";
const CHAT_DEL_TOPIC = "ahlulquran_v7_community/delete";
const CHAT_STORAGE_KEY = "aq_community_msgs_v7";

const chatState = {
  client: null,
  messages: [],
  mediaRec: null,
  chunks: [],
  recording: false
};

function loadSavedChat() {
  try { chatState.messages = JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) || "[]"); }
  catch { chatState.messages = []; }
}

function saveChat() {
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatState.messages.slice(-60)));
  } catch {}
}

function connectCommunityChat() {
  if (!navigator.onLine || !window.mqtt) return;
  if (chatState.client && chatState.client.connected) return;

  const client = window.mqtt.connect("wss://broker.emqx.io:8084/mqtt", {
    clientId: "aqchat_" + Math.random().toString(36).slice(2, 9),
    clean: true,
    connectTimeout: 6000,
    reconnectPeriod: 6000
  });

  client.on("connect", () => {
    chatState.client = client;
    client.subscribe([CHAT_TOPIC, CHAT_DEL_TOPIC]);
    if ($("chat-conn-status")) $("chat-conn-status").textContent = "🟢 Online";
  });

  client.on("message", (topic, buf) => {
    let data;
    try { data = JSON.parse(buf.toString()); } catch { return; }

    if (topic === CHAT_DEL_TOPIC && data.msgId) {
      chatState.messages = chatState.messages.filter((m) => m.id !== data.msgId);
      saveChat();
      renderChatMessages();
      return;
    }

    if (topic === CHAT_TOPIC && data.id) {
      if (!chatState.messages.some((m) => m.id === data.id)) {
        chatState.messages.push(data);
        if (chatState.messages.length > 80) chatState.messages.shift();
        saveChat();
        renderChatMessages();

        // Avisa se foi mencionado com @
        const myName = ownerState?.user?.name || "";
        if (myName && data.uid !== ownerState?.user?.id && String(data.text || "").toLowerCase().includes("@" + myName.split(" ")[0].toLowerCase())) {
          showToast(`💬 ${data.name} mencionou você no Chat!`);
        }
      }
    }
  });
}

function formatMentionsHtml(text) {
  const safe = String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return safe.replace(/(@[\wÀ-ÿ._-]+)/g, '<span class="chat-mention">$1</span>');
}

function getKnownChatParticipants() {
  const names = new Set();
  Object.values(ownerState?.usersMap || {}).forEach((u) => { if (u.name) names.add(u.name); });
  chatState.messages.forEach((m) => { if (m.name) names.add(m.name); });
  return [...names].slice(0, 20);
}

function toggleMentionPicker() {
  const box = $("chat-mention-picker");
  if (!box) return;
  if (!box.classList.contains("hidden")) {
    box.classList.add("hidden");
    return;
  }
  const list = getKnownChatParticipants();
  box.innerHTML = list.length
    ? list.map((n) => `<button class="chip chat-m-chip" data-n="${n.split(" ")[0]}">@${n}</button>`).join("")
    : `<span class="muted">Nenhum participante recente ainda.</span>`;
  box.querySelectorAll(".chat-m-chip").forEach((b) => {
    b.onclick = () => {
      const inp = $("chat-text-input");
      inp.value = (inp.value ? inp.value + " " : "") + "@" + b.dataset.n + " ";
      box.classList.add("hidden");
      inp.focus();
    };
  });
  box.classList.remove("hidden");
}

function sendChatPayload(payload) {
  if (!navigator.onLine || !chatState.client || !chatState.client.connected) {
    showToast("Conecte-se à internet para enviar no Chat.");
    connectCommunityChat();
    return;
  }
  const u = ownerState?.user || { id: "anon", name: "Irmão" };
  const msg = {
    id: "m_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
    uid: u.id,
    name: u.name,
    isOwner: typeof window.isOwnerUnlocked === "function" && window.isOwnerUnlocked(),
    ts: Date.now(),
    ...payload
  };
  chatState.client.publish(CHAT_TOPIC, JSON.stringify(msg), { qos: 0 });
}

function sendChatText() {
  const inp = $("chat-text-input");
  const txt = (inp.value || "").trim();
  if (!txt) return;
  sendChatPayload({ type: "text", text: txt });
  inp.value = "";
  $("chat-mention-picker")?.classList.add("hidden");
}

async function toggleChatVoiceRecord() {
  const btn = $("btn-chat-voice");
  if (chatState.recording) {
    if (chatState.mediaRec && chatState.mediaRec.state !== "inactive") chatState.mediaRec.stop();
    chatState.recording = false;
    btn.textContent = "🎙️";
    btn.classList.remove("playing");
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("Microfone indisponível neste dispositivo.");
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chatState.chunks = [];
    const opts = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 16000 }
      : {};
    chatState.mediaRec = new MediaRecorder(stream, opts);
    chatState.mediaRec.ondataavailable = (e) => { if (e.data.size > 0) chatState.chunks.push(e.data); };
    chatState.mediaRec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chatState.chunks, { type: "audio/webm" });
      if (blob.size > 240000) {
        showToast("Áudio muito longo! Grave mensagens de até 25 segundos.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        sendChatPayload({ type: "audio", audioData: reader.result, text: "🎤 Mensagem de voz" });
      };
      reader.readAsDataURL(blob);
    };
    chatState.mediaRec.start();
    chatState.recording = true;
    btn.textContent = "⏹";
    btn.classList.add("playing");
    showToast("🎙️ Gravando áudio (máx. 25s)... toque ⏹ para enviar.");
    setTimeout(() => { if (chatState.recording) toggleChatVoiceRecord(); }, 25000);
  } catch {
    showToast("Permita o microfone no Android para gravar áudio.");
  }
}

function ownerDeleteChatMsg(msgId) {
  if (!window.isOwnerUnlocked || !window.isOwnerUnlocked()) return;
  if (chatState.client && chatState.client.connected) {
    chatState.client.publish(CHAT_DEL_TOPIC, JSON.stringify({ msgId }), { qos: 0 });
  }
  chatState.messages = chatState.messages.filter((m) => m.id !== msgId);
  saveChat();
  renderChatMessages();
}

function ownerBanUserFromChat(uid, name) {
  if (!window.isOwnerUnlocked || !window.isOwnerUnlocked()) return;
  if (ownerState?.user && uid === ownerState.user.id) return;
  ownerState.blockedMap[uid] = true;
  saveUsersCache();
  if (ownerState.mqttClient && ownerState.mqttClient.connected) {
    ownerState.mqttClient.publish(
      `${REGISTRY_NS}/admin/blocked/${uid}`,
      JSON.stringify({ blocked: true, ts: Date.now() }),
      { qos: 0, retain: true }
    );
  }
  sendChatPayload({ type: "text", text: `🚫 ${name} foi expulso do aplicativo pelo administrador.` });
  showToast(`🚫 ${name} expulso do aplicativo!`);
}

function renderChatMessages() {
  const box = $("chat-messages-box");
  if (!box) return;
  const myId = ownerState?.user?.id || "";
  const myFirst = (ownerState?.user?.name || "").split(" ")[0].toLowerCase();
  const isOwner = typeof window.isOwnerUnlocked === "function" && window.isOwnerUnlocked();

  if (!chatState.messages.length) {
    box.innerHTML = `<div class="reader-status">Assalamu Alaikum! Seja o primeiro a mandar uma mensagem ou áudio para a comunidade.</div>`;
    return;
  }

  box.innerHTML = "";
  chatState.messages.forEach((m) => {
    const mine = m.uid === myId;
    const mentionsMe = myFirst && String(m.text || "").toLowerCase().includes("@" + myFirst);
    const timeStr = new Date(m.ts).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });

    const div = document.createElement("div");
    div.className = `chat-bubble ${mine ? "mine" : "other"} ${mentionsMe ? "mentioned" : ""}`;
    div.innerHTML = `
      <div class="chat-meta">
        <strong class="chat-sender" data-mention="${(m.name || "").split(" ")[0]}">${m.isOwner ? "👑 " : ""}${m.name}${m.isOwner ? ' <span class="owner-pill">DONO</span>' : ""}</strong>
        <span>${timeStr}</span>
      </div>
      ${m.type === "audio" && m.audioData
        ? `<audio controls src="${m.audioData}" style="width:100%;height:36px;margin-top:6px"></audio>`
        : `<div class="chat-body">${formatMentionsHtml(m.text)}</div>`
      }
      ${isOwner ? `
        <div class="chat-owner-tools">
          <button class="btn-mini btn-del-msg" title="Apagar mensagem">🗑️</button>
          ${!mine ? `<button class="btn-mini btn-ban-user" style="color:#fca5a5;border-color:#ef4444">🚫 Expulsar do App</button>` : ""}
        </div>` : ""}
    `;

    // Tocar no nome de alguém menciona a pessoa direto
    div.querySelector(".chat-sender").onclick = (e) => {
      const first = e.currentTarget.dataset.mention;
      if (first) {
        const inp = $("chat-text-input");
        inp.value = (inp.value ? inp.value + " " : "") + "@" + first + " ";
        inp.focus();
      }
    };

    if (isOwner) {
      div.querySelector(".btn-del-msg").onclick = () => ownerDeleteChatMsg(m.id);
      const banBtn = div.querySelector(".btn-ban-user");
      if (banBtn) banBtn.onclick = () => ownerBanUserFromChat(m.uid, m.name);
    }

    box.appendChild(div);
  });
  box.scrollTop = box.scrollHeight;
}

document.addEventListener("DOMContentLoaded", () => {
  loadSavedChat();
  renderChatMessages();
  connectCommunityChat();
  window.addEventListener("online", connectCommunityChat);

  if ($("btn-chat-send")) $("btn-chat-send").onclick = sendChatText;
  if ($("chat-text-input")) {
    $("chat-text-input").addEventListener("keydown", (e) => { if (e.key === "Enter") sendChatText(); });
  }
  if ($("btn-chat-mention")) $("btn-chat-mention").onclick = toggleMentionPicker;
  if ($("btn-chat-voice")) $("btn-chat-voice").onclick = toggleChatVoiceRecord;
});
