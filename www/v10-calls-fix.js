// =========================================================
// AHLUL QUR'AN v10.0 • CHAMADAS VOZ/VÍDEO COM TOQUE REAL + FILA ICE + iOS PWA
// =========================================================

const V10_CALL_NS = "ahlulquran_v10_rtc";
const V10_ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" }
  ],
  iceCandidatePoolSize: 6
};

const v10Call = {
  room: "",
  video: false,
  inCall: false,
  localStream: null,
  peers: {},
  pendingIce: {},
  ringCtx: null,
  ringInt: null,
  incoming: null,
  muted: false,
  camOff: false,
  sec: 0,
  timerInt: null
};

function v10PlayRingtone(active) {
  clearInterval(v10Call.ringInt);
  v10Call.ringInt = null;
  if (!active) return;

  const beepPair = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [[587, 0, 0.22], [784, 0.28, 0.26]].forEach(([f, d, dur]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.18, ctx.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + dur + 0.02);
      });
      if (navigator.vibrate) navigator.vibrate([250, 150, 250]);
    } catch {}
  };
  beepPair();
  v10Call.ringInt = setInterval(beepPair, 2100);
}

function v10CallPub(subtopic, payload) {
  if (typeof waState === "undefined" || !waState.client || !waState.client.connected) return false;
  waState.client.publish(`${V10_CALL_NS}/${subtopic}`, JSON.stringify(payload), { qos: 0 });
  return true;
}

function v10UpdateCallStatus(txt) {
  const el = $("v9-call-room-code");
  if (el) el.textContent = txt;
}

function v10StartCallTimer() {
  clearInterval(v10Call.timerInt);
  v10Call.sec = 0;
  v10Call.timerInt = setInterval(() => {
    v10Call.sec++;
    const m = String(Math.floor(v10Call.sec / 60)).padStart(2, "0");
    const s = String(v10Call.sec % 60).padStart(2, "0");
    const nPeers = Object.keys(v10Call.peers).length;
    v10UpdateCallStatus(nPeers > 0 ? `🟢 Conectado (${nPeers} na chamada) • ${m}:${s}` : `📞 A chamar... (${m}:${s})`);
  }, 1000);
}

async function v10EnterCallRoom(roomId, withVideo, title, targetUserId = null, isGroupRing = false) {
  if (!navigator.onLine) { showToast("Chamadas precisam de internet ativa."); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("Câmara/microfone indisponíveis neste navegador.");
    return;
  }

  v10PlayRingtone(false);
  $("v10-incoming-call")?.classList.add("hidden");

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
      video: withVideo ? { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } : false
    });

    v10Call.localStream = stream;
    v10Call.room = roomId;
    v10Call.video = withVideo;
    v10Call.inCall = true;
    v10Call.muted = false;
    v10Call.camOff = false;

    $("v9-call-title").textContent = title || (withVideo ? "📹 Videochamada" : "📞 Chamada de Voz");
    $("v9-local-video").srcObject = stream;
    $("v9-local-video").classList.toggle("hidden", !withVideo);
    $("v9-remote-videos").innerHTML = `
      <div id="v9-call-wait" style="text-align:center;padding:24px">
        <div style="font-size:42px;margin-bottom:8px">${withVideo ? "📹" : "📞"}</div>
        <div class="muted">A tocar no telemóvel do outro irmão...</div>
        <button class="btn-mini" id="btn-v10-alt-room" style="margin-top:14px;border-color:#fcd34d;color:#fcd34d">🌐 Se a rede móvel bloquear, abrir Sala Web HD</button>
      </div>`;
    $("btn-v10-alt-room").onclick = () => {
      window.open(`https://meet.jit.si/AhlulQuran_${roomId.replace(/[^a-zA-Z0-9]/g, "")}`, "_blank");
    };
    $("v9-call-overlay").classList.remove("hidden");
    v10StartCallTimer();

    if (typeof waState !== "undefined" && waState.client && waState.client.connected) {
      const me = waMe();
      waState.client.subscribe(`${V10_CALL_NS}/room/${roomId}`);
      v10CallPub(`room/${roomId}`, { type: "join", from: me.id, name: me.name, video: withVideo });

      // Envia SINAL DE TOQUE REAL para o destinatário (privado ou grupo)!
      const ringPayload = {
        type: "ring",
        room: roomId,
        fromId: me.id,
        fromName: me.name,
        withVideo: Boolean(withVideo),
        title: title || (withVideo ? "Videochamada" : "Chamada de Voz"),
        ts: Date.now()
      };
      if (targetUserId) {
        v10CallPub(`ring/user/${targetUserId}`, ringPayload);
      } else if (isGroupRing) {
        v10CallPub("ring/group", ringPayload);
      }
    }
  } catch {
    showToast("Permita acesso ao microfone e câmara nas definições.");
  }
}

function v10GetOrCreatePeer(peerId, peerName, shouldOffer) {
  if (v10Call.peers[peerId]) return v10Call.peers[peerId];
  const pc = new RTCPeerConnection(V10_ICE_SERVERS);
  v10Call.peers[peerId] = pc;
  v10Call.pendingIce[peerId] = v10Call.pendingIce[peerId] || [];

  if (v10Call.localStream) {
    v10Call.localStream.getTracks().forEach((tr) => pc.addTrack(tr, v10Call.localStream));
  }

  pc.onicecandidate = (e) => {
    if (e.candidate) {
      v10CallPub(`room/${v10Call.room}`, { type: "ice", from: waMe().id, to: peerId, candidate: e.candidate });
    }
  };

  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "failed") {
      showToast("⚠️ Rede móvel instável — tente o botão 'Sala Web HD'.");
    }
  };

  pc.ontrack = (e) => {
    $("v9-call-wait")?.remove();
    let tile = $(`call-peer-${peerId}`);
    if (!tile) {
      tile = document.createElement("div");
      tile.id = `call-peer-${peerId}`;
      tile.className = "v9-peer-tile";
      tile.innerHTML = `<video autoplay playsinline webkit-playsinline></video><span>👤 ${peerName || "Irmão"}</span>`;
      $("v9-remote-videos").appendChild(tile);
    }
    const v = tile.querySelector("video");
    if (v.srcObject !== e.streams[0]) {
      v.srcObject = e.streams[0];
      v.play().catch(() => {});
    }
  };

  if (shouldOffer) {
    pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: v10Call.video })
      .then((offer) => pc.setLocalDescription(offer))
      .then(() => {
        v10CallPub(`room/${v10Call.room}`, {
          type: "offer", from: waMe().id, name: waMe().name, to: peerId, sdp: pc.localDescription
        });
      }).catch(() => {});
  }
  return pc;
}

async function v10FlushPendingIce(peerId, pc) {
  const q = v10Call.pendingIce[peerId] || [];
  v10Call.pendingIce[peerId] = [];
  for (const cand of q) {
    try { await pc.addIceCandidate(new RTCIceCandidate(cand)); } catch {}
  }
}

async function v10HandleCallMqtt(topic, d) {
  const me = waMe();

  // 1. RECEBER TOQUE DE CHAMADA (RING) EM QUALQUER TELA DO APP!
  if (topic.startsWith(`${V10_CALL_NS}/ring/`)) {
    if (!d || d.type !== "ring" || d.fromId === me.id) return;
    if (Date.now() - (d.ts || 0) > 25000) return;
    if (v10Call.inCall) return;

    v10Call.incoming = d;
    $("v10-inc-caller").textContent = d.fromName || "Irmão";
    $("v10-inc-type").textContent = d.withVideo ? "📹 Videochamada a tocar..." : "📞 Chamada de voz a tocar...";
    $("v10-incoming-call").classList.remove("hidden");
    v10PlayRingtone(true);

    clearTimeout(window._incAutoClose);
    window._incAutoClose = setTimeout(() => {
      v10PlayRingtone(false);
      $("v10-incoming-call")?.classList.add("hidden");
    }, 28000);
    return;
  }

  // 2. SINALIZAÇÃO WEBRTC NA SALA
  if (!topic.startsWith(`${V10_CALL_NS}/room/`) || !v10Call.inCall) return;
  const roomId = topic.split("/").pop();
  if (roomId !== v10Call.room) return;
  if (d.from === me.id || (d.to && d.to !== me.id)) return;

  if (d.type === "join") {
    // Quem já estava na sala inicia a oferta (evita colisão de duas ofertas simultâneas)
    v10GetOrCreatePeer(d.from, d.name, true);
  } else if (d.type === "offer") {
    const pc = v10GetOrCreatePeer(d.from, d.name, false);
    await pc.setRemoteDescription(new RTCSessionDescription(d.sdp));
    await v10FlushPendingIce(d.from, pc);
    const ans = await pc.createAnswer();
    await pc.setLocalDescription(ans);
    v10CallPub(`room/${roomId}`, { type: "answer", from: me.id, name: me.name, to: d.from, sdp: pc.localDescription });
  } else if (d.type === "answer") {
    const pc = v10Call.peers[d.from];
    if (pc && pc.signalingState !== "stable") {
      await pc.setRemoteDescription(new RTCSessionDescription(d.sdp));
      await v10FlushPendingIce(d.from, pc);
    }
  } else if (d.type === "ice" && d.candidate) {
    const pc = v10Call.peers[d.from];
    if (pc && pc.remoteDescription) {
      try { await pc.addIceCandidate(new RTCIceCandidate(d.candidate)); } catch {}
    } else {
      v10Call.pendingIce[d.from] = v10Call.pendingIce[d.from] || [];
      v10Call.pendingIce[d.from].push(d.candidate);
    }
  } else if (d.type === "decline") {
    showToast(`📵 ${d.name} recusou a chamada.`);
  } else if (d.type === "leave") {
    if (v10Call.peers[d.from]) { v10Call.peers[d.from].close(); delete v10Call.peers[d.from]; }
    $(`call-peer-${d.from}`)?.remove();
  }
}

function v10EndCall() {
  v10PlayRingtone(false);
  clearInterval(v10Call.timerInt);
  if (v10Call.room) v10CallPub(`room/${v10Call.room}`, { type: "leave", from: waMe().id });
  Object.values(v10Call.peers).forEach((pc) => { try { pc.close(); } catch {} });
  v10Call.peers = {};
  v10Call.pendingIce = {};
  if (v10Call.localStream) {
    v10Call.localStream.getTracks().forEach((t) => t.stop());
    v10Call.localStream = null;
  }
  v10Call.inCall = false;
  v10Call.room = "";
  $("v9-call-overlay").classList.add("hidden");
}

// Sobrescreve globalmente startOrJoinCall da v9 para usar o novo motor v10 com toque real
window.startOrJoinCall = (roomId, withVideo, title) => v10EnterCallRoom(roomId, withVideo, title, null, false);

// ---------------- REGISTO SERVICE WORKER + BANNER INSTALAÇÃO iPHONE (iOS) ----------------
function initIosPwaSupport() {
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  const banner = $("ios-install-banner");
  if (banner && isIos && !isStandalone && !localStorage.getItem("aq_ios_hint_closed")) {
    banner.classList.remove("hidden");
    $("btn-ios-hint-close").onclick = () => {
      localStorage.setItem("aq_ios_hint_closed", "1");
      banner.classList.add("hidden");
    };
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initIosPwaSupport();

  // Liga assinatura do canal de toque assim que MQTT do chat conectar
  const waitRing = setInterval(() => {
    if (typeof waState !== "undefined" && waState.client && waState.client.connected && !waState.client._v10RingHooked) {
      waState.client._v10RingHooked = true;
      const me = waMe();
      waState.client.subscribe([`${V10_CALL_NS}/ring/group`, `${V10_CALL_NS}/ring/user/${me.id}`]);
      waState.client.on("message", (topic, buf) => {
        if (!topic.startsWith(`${V10_CALL_NS}/`)) return;
        let d; try { d = JSON.parse(buf.toString()); } catch { return; }
        v10HandleCallMqtt(topic, d);
      });
      clearInterval(waitRing);
    }
  }, 1000);

  // Botões de Aceitar / Recusar chamada recebida
  if ($("btn-v10-accept")) {
    $("btn-v10-accept").onclick = () => {
      const inc = v10Call.incoming;
      if (!inc) return;
      v10EnterCallRoom(inc.room, Boolean(inc.withVideo), inc.title, null, false);
    };
  }
  if ($("btn-v10-decline")) {
    $("btn-v10-decline").onclick = () => {
      v10PlayRingtone(false);
      $("v10-incoming-call").classList.add("hidden");
      if (v10Call.incoming) {
        v10CallPub(`room/${v10Call.incoming.room}`, { type: "decline", from: waMe().id, name: waMe().name });
      }
      v10Call.incoming = null;
    };
  }

  // Reconecta botões do topo do Chat e dos Grupos para disparar TOQUE REAL no outro celular
  setTimeout(() => {
    const triggerRingCall = (withVideo) => {
      const isDm = typeof waState !== "undefined" && waState.tab === "dm_room" && waState.activePeer;
      const peerId = isDm ? waState.activePeer.id : null;
      const room = isDm ? ["dm", waMe().id, peerId].sort().join("_") : "grupo_ahlul_quran";
      const title = isDm ? `${withVideo ? "📹" : "📞"} ${waState.activePeer.name}` : `${withVideo ? "📹" : "📞"} Chamada em Grupo`;
      waSendPayload({ type: "call_invite", callRoom: room, withVideo, callTitle: title, text: `${title} a tocar...` });
      v10EnterCallRoom(room, withVideo, title, peerId, !isDm);
    };
    if ($("btn-wa-voice-call")) $("btn-wa-voice-call").onclick = () => triggerRingCall(false);
    if ($("btn-wa-video-call")) $("btn-wa-video-call").onclick = () => triggerRingCall(true);
    if ($("btn-v9-end-call")) $("btn-v9-end-call").onclick = v10EndCall;
    if ($("btn-v9-mute-call")) {
      $("btn-v9-mute-call").onclick = () => {
        v10Call.muted = !v10Call.muted;
        v10Call.localStream?.getAudioTracks().forEach((t) => (t.enabled = !v10Call.muted));
        $("btn-v9-mute-call").textContent = v10Call.muted ? "🔇 Mudo" : "🎙️ Mic";
      };
    }
    if ($("btn-v9-cam-call")) {
      $("btn-v9-cam-call").onclick = () => {
        v10Call.camOff = !v10Call.camOff;
        v10Call.localStream?.getVideoTracks().forEach((t) => (t.enabled = !v10Call.camOff));
        $("btn-v9-cam-call").textContent = v10Call.camOff ? "📷 Off" : "📹 Cam";
      };
    }
    if ($("btn-cg-voice-call")) $("btn-cg-voice-call").onclick = () => {
      if (customGroupsState?.activeGroupId) v10EnterCallRoom(customGroupsState.activeGroupId, false, $("v9-cg-room-title").textContent, null, true);
    };
    if ($("btn-cg-video-call")) $("btn-cg-video-call").onclick = () => {
      if (customGroupsState?.activeGroupId) v10EnterCallRoom(customGroupsState.activeGroupId, true, $("v9-cg-room-title").textContent, null, true);
    };
  }, 650);
});
