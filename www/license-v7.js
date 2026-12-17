// =========================================================
// AHLUL QUR'AN v7.0 • TESTE 6 DIAS + CHAVE POR ID ÚNICO DO APARELHO
// =========================================================

const TRIAL_DAYS = 6;
const TRIAL_MS = TRIAL_DAYS * 24 * 60 * 60 * 1000;
const LICENSE_SECRET = "YAYZY_AHLUL_QURAN_2026_MZ_SECRET_V7";
const PAY_WA_EMOLA = "870563591";
const PAY_MPESA = "852138335";

const PLAN_DAYS_MAP = {
  "07D": 7,
  "30D": 30,
  "90D": 90,
  "365": 365,
  "VIT": 36500
};

function djb2Hex(str) {
  let h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return ((h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0")).toUpperCase();
}

function getOrCreateDeviceId() {
  let id = localStorage.getItem("aq_device_id_v7");
  if (!id) {
    const seg = () => Math.random().toString(16).slice(2, 6).toUpperCase().padEnd(4, "A");
    id = `AQ-${seg()}-${seg()}`;
    localStorage.setItem("aq_device_id_v7", id);
  }
  return id;
}

function getFirstInstallTs() {
  let ts = Number(localStorage.getItem("aq_first_install_v7") || 0);
  if (!ts) {
    ts = Date.now();
    localStorage.setItem("aq_first_install_v7", String(ts));
  }
  return ts;
}

function generateSignedKeyForDevice(deviceId, planCode) {
  const cleanId = String(deviceId || "").trim().toUpperCase();
  const cleanPlan = PLAN_DAYS_MAP[planCode] ? planCode : "30D";
  const salt = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, "X");
  const sig = djb2Hex(`${cleanId}|${cleanPlan}|${salt}|${LICENSE_SECRET}`).slice(0, 8);
  return `AQ-${cleanPlan}-${salt}-${sig}`;
}

function verifyKeyForCurrentDevice(rawKey) {
  const key = String(rawKey || "").trim().toUpperCase();
  const parts = key.split("-");
  if (parts.length !== 4 || parts[0] !== "AQ") return { ok: false, reason: "Formato inválido. Use AQ-30D-XXXXXX-XXXXXXXX." };
  const [, planCode, salt, sig] = parts;
  if (!PLAN_DAYS_MAP[planCode]) return { ok: false, reason: "Plano inválido na chave." };

  const myId = getOrCreateDeviceId();
  const expected = djb2Hex(`${myId}|${planCode}|${salt}|${LICENSE_SECRET}`).slice(0, 8);
  if (sig !== expected) {
    return { ok: false, reason: "Chave inválida ou pertence a outro aparelho (1 chave = 1 pessoa)." };
  }

  const usedKeys = JSON.parse(localStorage.getItem("aq_used_keys_v7") || "[]");
  if (usedKeys.includes(key)) {
    return { ok: false, reason: "Esta chave já foi utilizada anteriormente." };
  }

  const days = PLAN_DAYS_MAP[planCode];
  const expiresAt = planCode === "VIT" ? null : Date.now() + days * 24 * 60 * 60 * 1000;
  usedKeys.push(key);
  localStorage.setItem("aq_used_keys_v7", JSON.stringify(usedKeys));
  localStorage.setItem("aq_license_v7", JSON.stringify({ key, planCode, activatedAt: Date.now(), expiresAt, deviceId: myId }));
  return { ok: true, planCode, expiresAt };
}

function getLicenseStatus() {
  if (typeof window.isOwnerUnlocked === "function" && window.isOwnerUnlocked()) {
    return { active: true, label: "👑 Modo Dono (Ilimitado)" };
  }
  try {
    const lic = JSON.parse(localStorage.getItem("aq_license_v7") || "null");
    if (lic && lic.deviceId === getOrCreateDeviceId()) {
      if (lic.expiresAt === null) return { active: true, label: "💎 VIP Vitalício" };
      if (lic.expiresAt > Date.now()) {
        const remDays = Math.ceil((lic.expiresAt - Date.now()) / 86400000);
        return { active: true, label: `🔑 Ativo (${remDays}d restantes)` };
      }
    }
  } catch {}

  const elapsed = Date.now() - getFirstInstallTs();
  const left = TRIAL_MS - elapsed;
  if (left > 0) {
    const d = Math.floor(left / 86400000);
    const h = Math.floor((left % 86400000) / 3600000);
    return { active: true, trial: true, label: `🎁 Teste grátis: ${d}d ${h}h` };
  }
  return { active: false, label: "🔒 Teste de 6 dias encerrado" };
}

function enforceLicenseGate(forceShow = false) {
  const status = getLicenseStatus();
  const badge = $("sidebarLicenseBadge");
  if (badge) badge.textContent = `${status.label} • ID: ${getOrCreateDeviceId()}`;

  const screen = $("aq-license-screen");
  if (!screen) return;

  if (!status.active || forceShow) {
    $("lic-device-id").textContent = getOrCreateDeviceId();
    screen.classList.remove("hidden");
  } else {
    screen.classList.add("hidden");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const myId = getOrCreateDeviceId();
  getFirstInstallTs();

  // Garante que o deviceId é enviado junto no perfil do usuário para você ver no Modo Dono!
  setTimeout(() => {
    if (ownerState?.user && ownerState.user.deviceId !== myId) {
      ownerState.user.deviceId = myId;
      saveLocalProfile(ownerState.user);
      if (typeof publishMyUserProfile === "function") publishMyUserProfile();
    }
  }, 600);

  // Sobrescreve renderOwnerUsersList para incluir ID do Aparelho + Botão "🔑 Gerar Chave"
  const origRenderUsers = window.renderOwnerUsersList;
  window.renderOwnerUsersList = function () {
    if (typeof origRenderUsers === "function") origRenderUsers();
    const listEl = $("owner-users-list");
    if (!listEl) return;
    const cards = listEl.querySelectorAll(".dua-card");
    const users = Object.values(ownerState.usersMap || {}).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
    const q = ($("owner-users-search")?.value || "").trim().toLowerCase();
    const filtered = users.filter((u) => !q || (u.name || "").toLowerCase().includes(q) || (u.phone || "").toLowerCase().includes(q));

    cards.forEach((card, i) => {
      const u = filtered[i];
      if (!u) return;
      const devId = u.deviceId || "Sem ID (versão antiga)";
      const idLine = document.createElement("div");
      idLine.className = "muted";
      idLine.style.cssText = "font-family:monospace;color:#93C5FD;margin-top:2px";
      idLine.textContent = `🆔 ${devId}`;
      const actions = card.querySelector(".dua-actions");
      if (actions) {
        card.insertBefore(idLine, actions);
        if (u.deviceId) {
          const genBtn = document.createElement("button");
          genBtn.className = "btn-mini";
          genBtn.style.cssText = "color:#fcd34d;border-color:#fcd34d";
          genBtn.textContent = "🔑 Criar Chave";
          genBtn.onclick = () => {
            if ($("owner-client-id-input")) $("owner-client-id-input").value = u.deviceId;
            document.querySelector('[data-otab="otab-precious"]')?.click();
            showToast(`ID ${u.deviceId} preenchido no Gerador!`);
          };
          actions.appendChild(genBtn);
        }
      }
    });
  };

  // Botões da Tela de Ativação por Chave
  if ($("btn-lic-copy-id")) {
    $("btn-lic-copy-id").onclick = () => {
      navigator.clipboard?.writeText(myId);
      showToast(`ID copiado: ${myId}`);
    };
  }

  document.querySelectorAll("#aq-license-screen .lic-tab-btn").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#aq-license-screen .lic-tab-btn").forEach((x) => x.classList.remove("active"));
      document.querySelectorAll("#aq-license-screen .lic-pane").forEach((p) => p.classList.add("hidden"));
      b.classList.add("active");
      $(b.dataset.lpane).classList.remove("hidden");
    };
  });

  if ($("btn-lic-unlock")) {
    $("btn-lic-unlock").onclick = () => {
      const res = verifyKeyForCurrentDevice($("lic-key-input").value);
      const err = $("lic-error-msg");
      if (res.ok) {
        err.textContent = "";
        enforceLicenseGate(false);
        showToast("✅ Chave ativada com sucesso! Bem-vindo ao Ahlul Qur'an!");
      } else {
        err.textContent = res.reason;
      }
    };
  }

  if ($("btn-lic-owner-unlock")) {
    $("btn-lic-owner-unlock").onclick = () => {
      const typed = ($("lic-owner-pass").value || "").trim();
      if (typed === OWNER_PASS) {
        ownerState.unlocked = true;
        localStorage.setItem("aq_owner_unlocked", "1");
        enforceLicenseGate(false);
        showToast("👑 Modo Dono desbloqueado!");
      } else {
        $("lic-owner-err").textContent = "Senha incorreta.";
      }
    };
  }

  if ($("btn-lic-copy-emola")) $("btn-lic-copy-emola").onclick = () => { navigator.clipboard?.writeText(PAY_WA_EMOLA); showToast("Número e-Mola copiado!"); };
  if ($("btn-lic-copy-mpesa")) $("btn-lic-copy-mpesa").onclick = () => { navigator.clipboard?.writeText(PAY_MPESA); showToast("Número M-Pesa copiado!"); };
  if ($("btn-lic-wa-ask")) {
    $("btn-lic-wa-ask").onclick = () => {
      const uName = ownerState?.user?.name || "Usuário";
      const txt = `Assalamu Alaikum! Quero comprar minha chave de ativação do *Ahlul Qur'an*.\n\n👤 Nome: ${uName}\n🆔 Meu ID do Aparelho: *${myId}*`;
      window.open(`https://wa.me/258${PAY_WA_EMOLA}?text=${encodeURIComponent(txt)}`, "_blank");
    };
  }

  // Gerador de Chaves por ID dentro do Modo Dono
  if ($("btn-owner-gen-id-key")) {
    $("btn-owner-gen-id-key").onclick = () => {
      const clientId = ($("owner-client-id-input").value || "").trim().toUpperCase();
      const planCode = $("owner-key-plan-v7").value;
      if (!clientId || clientId.length < 6) {
        showToast("Cole o ID do aparelho do cliente (ex: AQ-C806-443F)!");
        return;
      }
      const key = generateSignedKeyForDevice(clientId, planCode);
      const out = $("owner-generated-key-out");
      out.classList.remove("hidden");
      out.innerHTML = `
        <div class="muted">Chave exclusiva para <strong>${clientId}</strong>:</div>
        <div style="font-family:monospace;font-size:17px;font-weight:900;color:#fcd34d;margin:8px 0;word-break:break-all">${key}</div>
        <div class="dua-actions">
          <button class="btn-mini" id="btn-copy-gen-key">📋 Copiar</button>
          <button class="btn-audio-pill" id="btn-wa-gen-key">📲 Enviar no WhatsApp</button>
        </div>
      `;
      $("btn-copy-gen-key").onclick = () => { navigator.clipboard?.writeText(key); showToast("Chave copiada!"); };
      $("btn-wa-gen-key").onclick = () => {
        const txt = `🔑 *SUA CHAVE AHLUL QUR'AN*\n\n🆔 ID: ${clientId}\n📅 Plano: ${planCode}\n✅ Chave: *${key}*\n\nCole no aplicativo para desbloquear! (1 chave = 1 aparelho)`;
        window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
      };
    };
  }

  if ($("btn-owner-preview-lock")) {
    $("btn-owner-preview-lock").onclick = () => {
      $("owner-panel-modal").classList.add("hidden");
      enforceLicenseGate(true);
    };
  }

  enforceLicenseGate(false);
  setInterval(() => enforceLicenseGate(false), 60000);
});
