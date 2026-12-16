// =========================================================
// AHLUL QUR'AN v6.0 • ENTRADA (NOME + NÚMERO) & MODO DONO
// =========================================================

const OWNER_PASS = "yahayacassamo";
const REGISTRY_NS = "ahlulquran_yayzy_registry_v6";
const REGISTRY_BROKERS = [
  "wss://broker.emqx.io:8084/mqtt",
  "wss://broker.hivemq.com:8884/mqtt"
];

const ownerState = {
  unlocked: localStorage.getItem("aq_owner_unlocked") === "1",
  masterVision: localStorage.getItem("aq_owner_cheat") === "1",
  user: null,
  mqttClient: null,
  usersMap: {},
  blockedMap: {},
  announcement: null,
  maintenance: null
};

window.isOwnerUnlocked = () => ownerState.unlocked;
window.isOwnerMasterVision = () => ownerState.unlocked && ownerState.masterVision;

function loadLocalProfile() {
  try {
    const raw = localStorage.getItem("aq_user_profile_v6");
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveLocalProfile(u) {
  ownerState.user = u;
  localStorage.setItem("aq_user_profile_v6", JSON.stringify(u));
  localStorage.setItem("aq_squad_name", u.name);
  if ($("sq-player-name") && !$("sq-player-name").value) $("sq-player-name").value = u.name;
  if ($("fam-my-name") && !$("fam-my-name").value) $("fam-my-name").value = u.name;
  if ($("cert-name-input") && !$("cert-name-input").value) $("cert-name-input").value = u.name;
  // Salva também no cache de usuários
  ownerState.usersMap[u.id] = u;
  saveUsersCache();
}

function loadUsersCache() {
  try {
    ownerState.usersMap = JSON.parse(localStorage.getItem("aq_owner_users_cache") || "{}");
    ownerState.blockedMap = JSON.parse(localStorage.getItem("aq_owner_blocked_cache") || "{}");
  } catch {
    ownerState.usersMap = {};
    ownerState.blockedMap = {};
  }
}

function saveUsersCache() {
  try {
    localStorage.setItem("aq_owner_users_cache", JSON.stringify(ownerState.usersMap));
    localStorage.setItem("aq_owner_blocked_cache", JSON.stringify(ownerState.blockedMap));
  } catch {}
}

function sanitizePhone(raw) {
  return String(raw || "").replace(/[^\d+]/g, "").trim();
}

function formatWaPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 9 && /^8[2-7]/.test(digits)) return "258" + digits;
  return digits;
}

// ---------------- CONEXÃO EM NUVEM PARA USUÁRIOS E CONTROLE DO DONO ----------------
function connectRegistry(brokerIdx = 0) {
  if (!navigator.onLine || !window.mqtt) return;
  if (ownerState.mqttClient && ownerState.mqttClient.connected) {
    publishMyUserProfile();
    return;
  }

  const url = REGISTRY_BROKERS[brokerIdx];
  let settled = false;
  const client = window.mqtt.connect(url, {
    clientId: "aqreg_" + (ownerState.user?.id || Math.random().toString(36).slice(2, 9)) + "_" + Math.floor(Math.random() * 999),
    clean: true,
    connectTimeout: 6000,
    reconnectPeriod: 8000
  });

  const guard = setTimeout(() => {
    if (!settled) {
      settled = true;
      try { client.end(true); } catch {}
      if (brokerIdx + 1 < REGISTRY_BROKERS.length) connectRegistry(brokerIdx + 1);
    }
  }, 6500);

  client.on("connect", () => {
    settled = true;
    clearTimeout(guard);
    ownerState.mqttClient = client;

    // Assina avisos globais e manutenção
    client.subscribe([
      `${REGISTRY_NS}/admin/announcement`,
      `${REGISTRY_NS}/admin/maintenance`
    ]);

    if (ownerState.user) {
      client.subscribe(`${REGISTRY_NS}/admin/blocked/${ownerState.user.id}`);
      publishMyUserProfile();
    }

    if (ownerState.unlocked) {
      subscribeOwnerTopics();
    }
  });

  client.on("message", handleRegistryMessage);
}

function subscribeOwnerTopics() {
  if (!ownerState.mqttClient || !ownerState.mqttClient.connected) return;
  ownerState.mqttClient.subscribe([
    `${REGISTRY_NS}/users/#`,
    `${REGISTRY_NS}/admin/blocked/#`
  ]);
}

function publishMyUserProfile() {
  if (!ownerState.user || !ownerState.mqttClient || !ownerState.mqttClient.connected) return;
  ownerState.user.lastSeen = Date.now();
  localStorage.setItem("aq_user_profile_v6", JSON.stringify(ownerState.user));
  ownerState.usersMap[ownerState.user.id] = ownerState.user;
  saveUsersCache();

  ownerState.mqttClient.publish(
    `${REGISTRY_NS}/users/${ownerState.user.id}`,
    JSON.stringify(ownerState.user),
    { qos: 0, retain: true }
  );
}

function handleRegistryMessage(topic, rawBuf) {
  let data;
  try { data = JSON.parse(rawBuf.toString()); } catch { return; }

  // Registro de usuário (visível no Modo Dono)
  if (topic.startsWith(`${REGISTRY_NS}/users/`)) {
    if (data && data.id && data.name) {
      ownerState.usersMap[data.id] = data;
      saveUsersCache();
      renderOwnerUsersList();
    }
    return;
  }

  // Bloqueio individual
  if (topic.startsWith(`${REGISTRY_NS}/admin/blocked/`)) {
    const uid = topic.split("/").pop();
    ownerState.blockedMap[uid] = Boolean(data && data.blocked);
    saveUsersCache();
    renderOwnerUsersList();
    checkUserBlockedOrMaintenance();
    return;
  }

  // Aviso Global do Dono
  if (topic === `${REGISTRY_NS}/admin/announcement`) {
    ownerState.announcement = data;
    if (data && data.active && data.text) {
      const seenTs = localStorage.getItem("aq_last_ann_ts");
      if (String(data.ts) !== String(seenTs)) {
        showGlobalAnnouncement(data);
      }
    }
    return;
  }

  // Modo Manutenção do Dono
  if (topic === `${REGISTRY_NS}/admin/maintenance`) {
    ownerState.maintenance = data;
    checkUserBlockedOrMaintenance();
  }
}

function checkUserBlockedOrMaintenance() {
  const overlay = $("aq-lock-overlay");
  if (!overlay) return;

  // O Dono NUNCA fica bloqueado nem em manutenção
  if (ownerState.unlocked) {
    overlay.classList.add("hidden");
    return;
  }

  if (ownerState.user && ownerState.blockedMap[ownerState.user.id]) {
    $("aq-lock-title").textContent = "🚫 Acesso Suspenso";
    $("aq-lock-msg").textContent = "O seu acesso ao Ahlul Qur'an foi suspenso pelo administrador. Contacte o suporte se precisar de ajuda.";
    overlay.classList.remove("hidden");
    return;
  }

  if (ownerState.maintenance && ownerState.maintenance.active) {
    $("aq-lock-title").textContent = "🛠️ Em Manutenção";
    $("aq-lock-msg").textContent = ownerState.maintenance.msg || "Estamos a preparar novidades no Ahlul Qur'an. Voltamos já!";
    overlay.classList.remove("hidden");
    return;
  }

  overlay.classList.add("hidden");
}

function showGlobalAnnouncement(data) {
  const modal = $("aq-ann-modal");
  if (!modal) return;
  $("aq-ann-text").textContent = data.text;
  const linkBtn = $("btn-aq-ann-link");
  if (data.link && data.link.trim()) {
    linkBtn.classList.remove("hidden");
    linkBtn.textContent = data.btnLabel || "Abrir Link";
    linkBtn.onclick = () => window.open(data.link.trim(), "_blank");
  } else {
    linkBtn.classList.add("hidden");
  }
  $("btn-aq-ann-close").onclick = () => {
    localStorage.setItem("aq_last_ann_ts", String(data.ts || Date.now()));
    modal.classList.add("hidden");
  };
  modal.classList.remove("hidden");
}

// ---------------- TELA DE ENTRADA (NOME + NÚMERO) ----------------
function initRegistrationGate() {
  const gate = $("aq-gate-overlay");
  if (!gate) return;

  const existing = loadLocalProfile();
  if (existing && existing.name && existing.phone) {
    ownerState.user = existing;
    saveLocalProfile(existing);
    gate.classList.add("hidden");
    updateProfileBadgeInSidebar();
    return;
  }

  gate.classList.remove("hidden");
  $("btn-gate-enter").onclick = () => {
    const name = ($("gate-name-input").value || "").trim();
    const phone = sanitizePhone($("gate-phone-input").value || "");
    const err = $("gate-error");
    err.textContent = "";

    if (name.length < 2) {
      err.textContent = "Por favor, escreva o seu nome.";
      return;
    }
    if (phone.replace(/\D/g, "").length < 7) {
      err.textContent = "Digite um número de telefone/WhatsApp válido.";
      return;
    }

    const profile = {
      id: "u_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      name,
      phone,
      joinedAt: Date.now(),
      lastSeen: Date.now()
    };
    saveLocalProfile(profile);
    gate.classList.add("hidden");
    updateProfileBadgeInSidebar();
    publishMyUserProfile();
    connectRegistry(0);
    showToast(`Assalamu Alaikum, ${name}! Bem-vindo!`);
  };
}

function updateProfileBadgeInSidebar() {
  const el = $("sidebarUserBadge");
  if (!el || !ownerState.user) return;
  el.textContent = `👤 ${ownerState.user.name} • ${ownerState.user.phone}`;
}

// ---------------- MODO DONO (SENHA: yahayacassamo) ----------------
function openOwnerGateOrPanel() {
  if (typeof fecharSidebar === "function") fecharSidebar();
  if (ownerState.unlocked) {
    openOwnerPanel();
    return;
  }
  $("owner-pass-input").value = "";
  $("owner-pass-error").textContent = "";
  $("owner-login-modal").classList.remove("hidden");
}

function submitOwnerPassword() {
  const typed = ($("owner-pass-input").value || "").trim();
  if (typed === OWNER_PASS) {
    ownerState.unlocked = true;
    localStorage.setItem("aq_owner_unlocked", "1");
    $("owner-login-modal").classList.add("hidden");
    subscribeOwnerTopics();
    checkUserBlockedOrMaintenance();
    openOwnerPanel();
    showToast("👑 Bem-vindo ao Modo Dono, Yahaya!");
  } else {
    $("owner-pass-error").textContent = "❌ Senha incorreta. Acesso restrito ao dono.";
  }
}

function openOwnerPanel() {
  $("owner-panel-modal").classList.remove("hidden");
  connectRegistry(0);
  subscribeOwnerTopics();
  renderOwnerUsersList();
  renderOwnerKeysList();
  renderOwnerCustomQsList();
  if ($("chk-master-vision")) $("chk-master-vision").checked = ownerState.masterVision;
}

// ABA 1 DO DONO: TODOS OS USUÁRIOS (NOME + NÚMERO)
function renderOwnerUsersList() {
  const listEl = $("owner-users-list");
  if (!listEl) return;

  const q = ($("owner-users-search")?.value || "").trim().toLowerCase();
  const users = Object.values(ownerState.usersMap || {}).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));

  if ($("owner-users-count")) {
    $("owner-users-count").textContent = `${users.length} usuário(s) registrado(s)`;
  }

  const filtered = users.filter((u) => {
    if (!q) return true;
    return (u.name || "").toLowerCase().includes(q) || (u.phone || "").toLowerCase().includes(q);
  });

  listEl.innerHTML = "";
  if (!filtered.length) {
    listEl.innerHTML = `<div class="reader-status">Nenhum usuário encontrado. Novos usuários aparecem aqui automaticamente ao abrir o app com internet.</div>`;
    return;
  }

  filtered.forEach((u) => {
    const isBlocked = Boolean(ownerState.blockedMap[u.id]);
    const isMe = ownerState.user && u.id === ownerState.user.id;
    const seenDate = u.lastSeen ? new Date(u.lastSeen).toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";

    const card = document.createElement("div");
    card.className = "dua-card";
    card.style.borderColor = isBlocked ? "#ef4444" : "var(--border)";
    card.innerHTML = `
      <div class="card-header" style="margin-bottom:4px">
        <strong>👤 ${u.name}${isMe ? " (Você)" : ""}</strong>
        <span class="badge-soft" style="${isBlocked ? "background:rgba(239,68,68,.25);color:#fca5a5" : ""}">${isBlocked ? "Bloqueado" : "Ativo"}</span>
      </div>
      <div style="font-size:14px;font-weight:800;color:#fcd34d;margin-bottom:4px">📱 ${u.phone}</div>
      <div class="muted">Último acesso: ${seenDate}</div>
      <div class="dua-actions">
        <button class="btn-audio-pill btn-wa-user">📲 WhatsApp</button>
        ${!isMe ? `<button class="btn-mini btn-block-user">${isBlocked ? "✅ Desbloquear" : "🚫 Bloquear"}</button>` : ""}
      </div>
    `;

    card.querySelector(".btn-wa-user").onclick = () => {
      const wa = formatWaPhone(u.phone);
      const txt = `Assalamu Alaikum ${u.name}! Aqui é o fundador do *Ahlul Qur'an*.`;
      window.open(`https://wa.me/${wa}?text=${encodeURIComponent(txt)}`, "_blank");
    };

    const blkBtn = card.querySelector(".btn-block-user");
    if (blkBtn) {
      blkBtn.onclick = () => {
        const nextBlocked = !isBlocked;
        ownerState.blockedMap[u.id] = nextBlocked;
        saveUsersCache();
        if (ownerState.mqttClient && ownerState.mqttClient.connected) {
          ownerState.mqttClient.publish(
            `${REGISTRY_NS}/admin/blocked/${u.id}`,
            JSON.stringify({ blocked: nextBlocked, ts: Date.now() }),
            { qos: 0, retain: true }
          );
        }
        renderOwnerUsersList();
        showToast(nextBlocked ? `🚫 ${u.name} bloqueado.` : `✅ ${u.name} desbloqueado.`);
      };
    }

    listEl.appendChild(card);
  });
}

// ABA 3 DO DONO: CHAVES VIP & PERGUNTAS PERSONALIZADAS
function getVipKeys() {
  try { return JSON.parse(localStorage.getItem("aq_owner_vip_keys") || "[]"); } catch { return []; }
}
function renderOwnerKeysList() {
  const box = $("owner-keys-list");
  if (!box) return;
  const keys = getVipKeys();
  if (!keys.length) { box.innerHTML = `<p class="muted">Nenhuma chave VIP gerada ainda.</p>`; return; }
  box.innerHTML = keys.slice(0, 12).map((k) => `
    <div class="dua-card" style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px">
      <div><strong style="color:#fcd34d;font-family:monospace">${k.code}</strong><div class="muted">${k.plan} • ${k.date}</div></div>
      <button class="btn-mini" onclick="navigator.clipboard?.writeText('${k.code}');showToast('Chave copiada!')">Copiar</button>
    </div>
  `).join("");
}

function renderOwnerCustomQsList() {
  const box = $("owner-custom-qs-list");
  if (!box) return;
  const qs = JSON.parse(localStorage.getItem("aq_owner_custom_qs") || "[]");
  if (!qs.length) { box.innerHTML = `<p class="muted">Nenhuma pergunta própria adicionada.</p>`; return; }
  box.innerHTML = "";
  qs.forEach((q, idx) => {
    const row = document.createElement("div");
    row.className = "dua-card";
    row.style.padding = "10px 12px";
    row.innerHTML = `<div class="card-header" style="margin:0"><strong>${q.q}</strong><button class="btn-mini">✕</button></div><div class="muted">Certa: ${q.opts[q.ans]}</div>`;
    row.querySelector("button").onclick = () => {
      qs.splice(idx, 1);
      localStorage.setItem("aq_owner_custom_qs", JSON.stringify(qs));
      renderOwnerCustomQsList();
    };
    box.appendChild(row);
  });
}

// ---------------- VISÃO DO MESTRE NO QUIZ SOLO (SÓ PARA O DONO) ----------------
function patchSoloQuizMasterVision() {
  const origPick = window.pickNextQuestion;
  if (typeof origPick !== "function" || origPick._ownerPatched) return;
  const wrapped = function () {
    origPick();
    if (window.isOwnerMasterVision() && state.currentQuestion) {
      const btns = document.querySelectorAll("#quiz-options .quiz-opt");
      const rightBtn = btns[state.currentQuestion.ans];
      if (rightBtn && !rightBtn.textContent.endsWith("✦")) {
        rightBtn.textContent += " ✦";
      }
    }
  };
  wrapped._ownerPatched = true;
  window.pickNextQuestion = wrapped;
  if ($("btn-next-question")) $("btn-next-question").onclick = wrapped;
}

// ---------------- INICIALIZAÇÃO ----------------
document.addEventListener("DOMContentLoaded", () => {
  loadUsersCache();
  initRegistrationGate();
  connectRegistry(0);

  window.addEventListener("online", () => connectRegistry(0));

  // Atalho 1: Botão no rodapé do menu lateral
  if ($("btn-open-owner")) $("btn-open-owner").onclick = openOwnerGateOrPanel;

  // Atalho 2: 5 toques secretos no título "Ahlul Qur'an" no cabeçalho
  let logoTaps = 0, tapTimer = null;
  const logoEl = document.querySelector(".header-logo");
  if (logoEl) {
    logoEl.addEventListener("click", () => {
      logoTaps++;
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => (logoTaps = 0), 1800);
      if (logoTaps >= 5) {
        logoTaps = 0;
        openOwnerGateOrPanel();
      }
    });
  }

  // Modal de senha do dono
  if ($("btn-owner-pass-submit")) $("btn-owner-pass-submit").onclick = submitOwnerPassword;
  if ($("btn-owner-pass-cancel")) $("btn-owner-pass-cancel").onclick = () => $("owner-login-modal").classList.add("hidden");
  if ($("btn-close-owner-panel")) $("btn-close-owner-panel").onclick = () => $("owner-panel-modal").classList.add("hidden");

  // Sub-abas do Painel do Dono
  document.querySelectorAll("#owner-subtabs .chip").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#owner-subtabs .chip").forEach((x) => x.classList.remove("active"));
      document.querySelectorAll(".owner-tab-pane").forEach((p) => p.classList.remove("active"));
      b.classList.add("active");
      $(b.dataset.otab).classList.add("active");
    };
  });

  // Busca e exportação de usuários
  if ($("owner-users-search")) $("owner-users-search").oninput = renderOwnerUsersList;
  if ($("btn-owner-refresh-users")) $("btn-owner-refresh-users").onclick = () => {
    connectRegistry(0);
    subscribeOwnerTopics();
    renderOwnerUsersList();
    showToast("Lista sincronizada!");
  };
  if ($("btn-owner-export-users")) $("btn-owner-export-users").onclick = () => {
    const users = Object.values(ownerState.usersMap || {});
    const txt = `📋 *USUÁRIOS AHLUL QUR'AN (${users.length})*\n\n` + users.map((u, i) => `${i + 1}. *${u.name}* — ${u.phone}`).join("\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
  };

  // Aviso global & Manutenção
  if ($("btn-owner-send-ann")) $("btn-owner-send-ann").onclick = () => {
    const text = ($("owner-ann-input").value || "").trim();
    if (!text) { showToast("Escreva a mensagem do aviso."); return; }
    const payload = {
      active: true,
      text,
      link: ($("owner-ann-link").value || "").trim(),
      btnLabel: ($("owner-ann-btn").value || "").trim() || "Abrir Link",
      ts: Date.now()
    };
    if (ownerState.mqttClient && ownerState.mqttClient.connected) {
      ownerState.mqttClient.publish(`${REGISTRY_NS}/admin/announcement`, JSON.stringify(payload), { qos: 0, retain: true });
      showToast("📢 Aviso enviado para todos os usuários!");
    } else showToast("Conecte-se à internet para publicar.");
  };

  if ($("btn-owner-clear-ann")) $("btn-owner-clear-ann").onclick = () => {
    if (ownerState.mqttClient && ownerState.mqttClient.connected) {
      ownerState.mqttClient.publish(`${REGISTRY_NS}/admin/announcement`, JSON.stringify({ active: false, ts: Date.now() }), { qos: 0, retain: true });
      showToast("Aviso global desativado.");
    }
  };

  if ($("btn-owner-maint-on")) $("btn-owner-maint-on").onclick = () => {
    const msg = ($("owner-maint-msg").value || "").trim() || "Estamos a melhorar o Ahlul Qur'an. Voltamos em breve!";
    if (ownerState.mqttClient && ownerState.mqttClient.connected) {
      ownerState.mqttClient.publish(`${REGISTRY_NS}/admin/maintenance`, JSON.stringify({ active: true, msg, ts: Date.now() }), { qos: 0, retain: true });
      showToast("🛠️ Modo Manutenção ATIVADO para usuários!");
    }
  };
  if ($("btn-owner-maint-off")) $("btn-owner-maint-off").onclick = () => {
    if (ownerState.mqttClient && ownerState.mqttClient.connected) {
      ownerState.mqttClient.publish(`${REGISTRY_NS}/admin/maintenance`, JSON.stringify({ active: false, ts: Date.now() }), { qos: 0, retain: true });
      showToast("✅ Aplicativo LIBERADO para todos!");
    }
  };

  // Partes Preciosas Exclusivas do Dono
  if ($("chk-master-vision")) {
    $("chk-master-vision").onchange = (e) => {
      ownerState.masterVision = e.target.checked;
      localStorage.setItem("aq_owner_cheat", ownerState.masterVision ? "1" : "0");
      showToast(ownerState.masterVision ? "👁️ Visão do Mestre ATIVADA (só no seu celular)" : "Visão do Mestre desativada");
    };
  }

  if ($("btn-owner-unlock-all")) $("btn-owner-unlock-all").onclick = () => {
    localStorage.setItem("aq_jannah_surahs", JSON.stringify(JANNAH_SURAHS));
    localStorage.setItem("aq_ch30_done", JSON.stringify(Array.from({ length: 30 }, (_, i) => i + 1)));
    if (typeof renderJannahMap === "function") renderJannahMap();
    if (typeof renderChallenge30 === "function") renderChallenge30();
    showToast("👑 Mapa do Jannah (8/8) e Desafio 30 Dias desbloqueados!");
  };

  if ($("btn-owner-gen-key")) $("btn-owner-gen-key").onclick = () => {
    const plan = $("owner-key-plan").value;
    const part = () => Math.random().toString(36).substring(2, 6).toUpperCase();
    const code = `AHLUL-${part()}-${part()}`;
    const keys = getVipKeys();
    keys.unshift({ code, plan, date: new Date().toLocaleDateString("pt-PT") });
    localStorage.setItem("aq_owner_vip_keys", JSON.stringify(keys.slice(0, 40)));
    renderOwnerKeysList();
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
    showToast(`🔑 Chave gerada: ${code}`);
  };

  if ($("btn-owner-add-q")) $("btn-owner-add-q").onclick = () => {
    const q = ($("oq-text").value || "").trim();
    const opts = [$("oq-a").value.trim(), $("oq-b").value.trim(), $("oq-c").value.trim(), $("oq-d").value.trim()].filter(Boolean);
    const ans = Number($("oq-ans").value || 0);
    if (!q || opts.length < 2) { showToast("Preencha a pergunta e pelo menos 2 opções."); return; }
    const qs = JSON.parse(localStorage.getItem("aq_owner_custom_qs") || "[]");
    qs.unshift({ q, opts, ans: Math.min(ans, opts.length - 1), exp: ($("oq-exp").value || "").trim() });
    localStorage.setItem("aq_owner_custom_qs", JSON.stringify(qs));
    ["oq-text", "oq-a", "oq-b", "oq-c", "oq-d", "oq-exp"].forEach((id) => ($(id).value = ""));
    renderOwnerCustomQsList();
    showToast("✅ Pergunta exclusiva adicionada à Squad!");
  };

  if ($("btn-owner-play-stream")) $("btn-owner-play-stream").onclick = () => {
    const url = ($("owner-private-stream").value || "").trim();
    if (!url) { showToast("Cole um link .m3u8 ou .mp4"); return; }
    $("owner-panel-modal").classList.add("hidden");
    const modal = $("modalCanal"), video = $("videoCanal"), msg = $("playerMessageCanal");
    modal.classList.add("active");
    $("modalCanalTitle").textContent = "👑 Player Privado do Dono";
    msg.classList.remove("show");
    video.src = url;
    video.load();
    video.play().catch(() => {});
  };

  if ($("btn-owner-logout")) $("btn-owner-logout").onclick = () => {
    ownerState.unlocked = false;
    ownerState.masterVision = false;
    localStorage.removeItem("aq_owner_unlocked");
    localStorage.removeItem("aq_owner_cheat");
    $("owner-panel-modal").classList.add("hidden");
    showToast("Modo Dono trancado com sucesso.");
  };

  setTimeout(patchSoloQuizMasterVision, 350);
});
