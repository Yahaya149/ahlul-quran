import re

# 1. Substituir a seção #page-chat no www/index.html pela versão Tela Cheia estilo WhatsApp
with open("www/index.html", "r", encoding="utf-8") as f:
    html = f.read()

new_chat_section = '''<!-- ==================== 12. CHAT TELA CHEIA ESTILO WHATSAPP ==================== -->
    <section id="page-chat" class="page-section wa-fullscreen-page">
      <!-- Topo Fixo Estilo WhatsApp -->
      <div class="wa-topbar">
        <button class="wa-back-btn" id="wa-topbar-back" aria-label="Voltar">←</button>
        <div class="wa-avatar-circle">☪</div>
        <div class="wa-topbar-info">
          <strong id="wa-topbar-title">Comunidade Ahlul Qur'an</strong>
          <small id="wa-topbar-sub">Conectando...</small>
        </div>
        <button class="wa-mode-btn" id="wa-mode-toggle">📩 SMS (0 MB)</button>
      </div>

      <!-- Abas Internas estilo WhatsApp -->
      <div class="wa-nav-tabs" id="wa-nav-tabs">
        <button class="wa-tab-btn active" data-watab="group">👥 Grupo</button>
        <button class="wa-tab-btn" data-watab="dms">🔒 Privados <span id="wa-badge-dms" class="wa-unread-dot hidden"></span></button>
        <button class="wa-tab-btn" data-watab="status">⭕ Status</button>
        <button class="wa-tab-btn" data-watab="sms">📩 SMS</button>
      </div>

      <!-- Aviso Fixado pelo Dono -->
      <div id="wa-pinned-bar" class="wa-pinned-bar hidden">
        <span id="wa-pinned-text">📌 Aviso fixado</span>
      </div>

      <!-- PAINEL 1: CONVERSA (GRUPO OU PRIVADO TELA CHEIA) -->
      <div id="wa-pane-conversation" class="wa-conv-wrap">
        <div id="wa-messages-box" class="wa-messages-area"></div>
        <div id="wa-typing-indicator" class="wa-typing hidden"></div>

        <!-- Prévia de Resposta (Citação) -->
        <div id="wa-reply-preview" class="wa-reply-preview hidden">
          <div style="min-width:0;flex:1">
            <strong id="wa-reply-who" style="font-size:11.5px;color:#3ED17E"></strong>
            <div id="wa-reply-snippet" class="muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>
          </div>
          <button class="btn-mini" id="btn-wa-cancel-reply">✕</button>
        </div>

        <!-- Seletor de Menções (@) -->
        <div id="wa-mention-picker" class="filter-row hidden" style="padding:6px 10px 0;margin:0;background:#0a1c17"></div>

        <!-- Gaveta de Anexos (+ Foto, Enquete, Versículo, SMS) -->
        <div id="wa-attach-drawer" class="wa-attach-drawer hidden">
          <button class="wa-att-item" id="btn-wa-photo"><span>📷</span><small>Foto</small></button>
          <button class="wa-att-item" id="btn-wa-poll"><span>📊</span><small>Enquete</small></button>
          <button class="wa-att-item" id="btn-wa-ayah"><span>📖</span><small>Versículo</small></button>
          <button class="wa-att-item" id="btn-wa-quick-sms"><span>📩</span><small>SMS 0 MB</small></button>
          <input type="file" id="wa-photo-input" accept="image/*" class="hidden" />
        </div>

        <!-- Barra Inferior de Digitação (Fixa estilo WhatsApp) -->
        <div class="wa-composer">
          <button class="wa-icon-btn" id="btn-wa-attach" title="Anexar">＋</button>
          <button class="wa-icon-btn" id="btn-wa-mention" title="Mencionar">@</button>
          <input type="text" id="wa-text-input" placeholder="Mensagem..." />
          <button class="wa-voice-btn" id="btn-wa-voice" title="Gravar Voz">🎙️</button>
          <button class="wa-send-btn" id="btn-wa-send" title="Enviar">➤</button>
        </div>
      </div>

      <!-- PAINEL 2: CONVERSAS PRIVADAS & LISTA DE IRMÃOS -->
      <div id="wa-pane-dms" class="wa-sub-scroll hidden">
        <h4 style="color:#fcd34d;margin-bottom:8px">🔒 Suas Conversas Privadas</h4>
        <div id="wa-dms-list" class="duas-list" style="margin-bottom:16px"></div>
        <h4 style="color:#3ED17E;margin-bottom:8px">👥 Puxar um Irmão no Privado ou SMS</h4>
        <div id="wa-members-for-dm" class="duas-list"></div>
      </div>

      <!-- PAINEL 3: STATUS ISLÂMICOS 24H -->
      <div id="wa-pane-status" class="wa-sub-scroll hidden">
        <button class="btn-primary full-width" id="btn-wa-new-status" style="margin-bottom:12px">➕ Publicar Meu Status (24h)</button>
        <div id="wa-status-list" class="duas-list"></div>
      </div>

      <!-- PAINEL 4: MODO SMS GRATUITO (0 MB DE INTERNET) -->
      <div id="wa-pane-sms" class="wa-sub-scroll hidden">
        <div class="card" style="border-color:#3ED17E">
          <span class="badge-soft">📩 100% SEM MEGAS • USA O SMS DO CHIP</span>
          <h3 style="margin:8px 0 6px">Enviar Mensagem por SMS</h3>
          <p class="muted" style="margin-bottom:12px">Ideal quando estiver sem internet: escolhe um irmão ou escreve o número e envia pelo SMS gratuito da sua operadora.</p>
          <div class="zakat-form">
            <select id="sms-target-select"></select>
            <input type="tel" id="sms-custom-phone" placeholder="Ou digite o número (ex: 870563591)" />
            <input type="text" id="sms-text-input" placeholder="Escreva sua mensagem SMS..." />
            <div class="filter-row" style="margin-bottom:4px">
              <button class="chip sms-quick-btn" data-txt="Assalamu Alaikum! Tudo bem?">Assalamu Alaikum</button>
              <button class="chip sms-quick-btn" data-txt="Assalamu Alaikum! Vamos jogar Quiz Squad no Ahlul Qur'an?">Convite Squad</button>
              <button class="chip sms-quick-btn" data-txt="Assalamu Alaikum! Lembrete do horário do Salat. Que Allah abençoe!">Lembrete Salat</button>
            </div>
            <button class="btn-primary full-width" id="btn-sms-send-now">📩 Abrir & Enviar SMS Agora</button>
          </div>
        </div>
      </div>
    </section>'''

html = re.sub(
    r'<!-- ==================== 12\. CHAT.*?<\/section>',
    new_chat_section,
    html,
    flags=re.S
)

# Modais exclusivos do Chat v8.0
wa_modals = '''
  <!-- ACTION SHEET DA MENSAGEM (REAGIR, RESPONDER, PRIVADO, APAGAR P/ TODOS) -->
  <div id="wa-msg-sheet" class="modal hidden" style="align-items:flex-end;padding:0">
    <div class="modal-card" style="border-radius:22px 22px 0 0;max-width:560px">
      <div class="modal-head">
        <h3 style="font-size:15px">Opções da Mensagem</h3>
        <button class="btn-mini" id="btn-wa-sheet-close">✕</button>
      </div>
      <div class="modal-body">
        <div id="wa-sheet-emojis" class="wa-sheet-emojis"></div>
        <div id="wa-sheet-actions" class="wa-sheet-actions"></div>
      </div>
    </div>
  </div>

  <!-- MODAL CRIAR ENQUETE -->
  <div id="wa-poll-modal" class="modal hidden">
    <div class="modal-card">
      <div class="modal-head"><h3>📊 Criar Enquete no Grupo</h3><button class="btn-mini" id="btn-poll-cancel">✕</button></div>
      <div class="modal-body">
        <div class="zakat-form">
          <input type="text" id="poll-q-input" placeholder="Pergunta da enquete..." />
          <input type="text" id="poll-opt1" placeholder="Opção 1" />
          <input type="text" id="poll-opt2" placeholder="Opção 2" />
          <input type="text" id="poll-opt3" placeholder="Opção 3 (opcional)" />
          <button class="btn-primary full-width" id="btn-poll-publish">Publicar Enquete</button>
        </div>
      </div>
    </div>
  </div>

  <!-- MODAL PUBLICAR STATUS 24H -->
  <div id="wa-status-modal" class="modal hidden">
    <div class="modal-card">
      <div class="modal-head"><h3>⭕ Novo Status Islâmico (24h)</h3><button class="btn-mini" id="btn-st-cancel">✕</button></div>
      <div class="modal-body">
        <div class="zakat-form">
          <input type="text" id="st-text-input" placeholder="Escreva um versículo, Dua ou reflexão..." maxlength="180" />
          <select id="st-bg-select">
            <option value="emerald">Fundo Verde Esmeralda</option>
            <option value="gold">Fundo Dourado</option>
            <option value="night">Fundo Azul Noite</option>
            <option value="purple">Fundo Roxo Sereno</option>
            <option value="crimson">Fundo Rubi</option>
          </select>
          <button class="btn-primary full-width" id="btn-st-publish">Publicar Status</button>
        </div>
      </div>
    </div>
  </div>

  <!-- VISUALIZADOR DE STATUS 24H -->
  <div id="wa-status-viewer" class="aq-fullscreen-overlay hidden" style="z-index:2700;padding:16px">
    <div class="modal-card" style="max-width:440px">
      <div class="modal-head">
        <div><strong id="st-view-who"></strong><div id="st-view-time" class="muted"></div></div>
        <button class="btn-mini" id="btn-st-view-close">✕</button>
      </div>
      <div id="st-view-body" style="padding:48px 22px;text-align:center;font-size:20px;font-weight:800;line-height:1.5;min-height:260px;display:grid;place-items:center"></div>
    </div>
  </div>

  <!-- VISUALIZADOR DE FOTO TELA CHEIA -->
  <div id="wa-img-viewer" class="aq-fullscreen-overlay hidden" style="z-index:2750;background:rgba(0,0,0,.95);flex-direction:column;gap:12px">
    <button class="btn-mini" id="btn-wa-img-close" style="align-self:flex-end">✕ Fechar</button>
    <img id="wa-img-full" src="" style="max-width:100%;max-height:82vh;border-radius:12px;object-fit:contain" />
  </div>
'''

if "wa-msg-sheet" not in html:
    html = html.replace('<div id="toast" class="toast"></div>', wa_modals + '\n  <div id="toast" class="toast"></div>')

with open("www/index.html", "w", encoding="utf-8") as f:
    f.write(html)

# 2. Integrar o Voltar do Android com as subtelas do Chat no www/back-fix.js
with open("www/back-fix.js", "r", encoding="utf-8") as f:
    bf = f.read()

if "handleChatBack" not in bf:
    bf = bf.replace(
        "// 4. Se estiver lendo uma Surata",
        'if ($("page-chat")?.classList.contains("active") && typeof window.handleChatBack === "function" && window.handleChatBack()) return;\n\n    // 4. Se estiver lendo uma Surata'
    )
    with open("www/back-fix.js", "w", encoding="utf-8") as f:
        f.write(bf)

# 3. Adicionar CSS Completo Tela Cheia estilo WhatsApp ao www/style.css
with open("www/style.css", "r", encoding="utf-8") as f:
    css = f.read()

if ".wa-fullscreen-page" not in css:
    css += """
/* ==================== CHAT TELA CHEIA ESTILO WHATSAPP (v8.0) ==================== */
body.chat-fullscreen-active { overflow: hidden; padding-bottom: 0; }
body.chat-fullscreen-active .header { display: none !important; }
#page-chat.wa-fullscreen-page.active {
  position: fixed; inset: 0; z-index: 700; width: 100%; height: 100dvh;
  display: flex; flex-direction: column; background: #07130f; padding: 0; margin: 0;
}
.wa-topbar {
  display: flex; align-items: center; gap: 10px; padding: 10px 12px;
  background: #0c221b; border-bottom: 1px solid rgba(62,209,126,.25); flex: none;
}
.wa-back-btn { width: 38px; height: 38px; border-radius: 50%; background: rgba(255,255,255,.07); font-size: 20px; font-weight: 900; color: #ecfdf5; display: grid; place-items: center; }
.wa-avatar-circle { width: 38px; height: 38px; border-radius: 50%; background: linear-gradient(135deg,#2FAE64,#065f46); border: 1.5px solid #fcd34d; display: grid; place-items: center; font-size: 18px; flex: none; }
.wa-topbar-info { flex: 1; min-width: 0; }
.wa-topbar-info strong { display: block; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wa-topbar-info small { display: block; font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wa-mode-btn { background: rgba(245,158,11,.18); color: #fcd34d; border: 1px solid rgba(245,158,11,.5); border-radius: 999px; padding: 6px 10px; font-size: 11px; font-weight: 800; white-space: nowrap; }

.wa-nav-tabs { display: grid; grid-template-columns: repeat(4, 1fr); background: #0a1b16; border-bottom: 1px solid rgba(62,209,126,.18); flex: none; }
.wa-tab-btn { padding: 10px 4px; font-size: 12px; font-weight: 800; color: var(--muted); border-bottom: 3px solid transparent; position: relative; }
.wa-tab-btn.active { color: #3ED17E; border-bottom-color: #3ED17E; }
.wa-unread-dot { background: #fcd34d; color: #05140d; font-size: 10px; font-weight: 900; padding: 1px 6px; border-radius: 999px; margin-left: 3px; }

.wa-pinned-bar { background: rgba(245,158,11,.14); border-bottom: 1px solid rgba(245,158,11,.35); padding: 7px 14px; font-size: 12px; font-weight: 700; color: #fde68a; flex: none; }

.wa-conv-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.wa-messages-area {
  flex: 1; min-height: 0; overflow-y: auto; padding: 12px 10px;
  display: flex; flex-direction: column; gap: 8px;
  background-color: #06120e;
  background-image: radial-gradient(rgba(62,209,126,.06) 1px, transparent 1px);
  background-size: 18px 18px;
}
.wa-empty-chat { margin: auto; text-align: center; background: rgba(13,34,27,.85); border: 1px solid var(--border); padding: 16px 20px; border-radius: 16px; font-size: 13px; color: var(--muted); max-width: 300px; line-height: 1.55; }

.wa-msg-row { display: flex; width: 100%; }
.wa-msg-row.mine { justify-content: flex-end; }
.wa-msg-row.other { justify-content: flex-start; }

.wa-bubble { max-width: 84%; min-width: 110px; padding: 8px 11px 6px; border-radius: 15px; position: relative; word-wrap: break-word; }
.wa-bubble.mine { background: #0e4a36; border: 1px solid rgba(62,209,126,.35); border-bottom-right-radius: 4px; }
.wa-bubble.other { background: #132520; border: 1px solid rgba(255,255,255,.08); border-bottom-left-radius: 4px; }
.wa-bubble.mentioned { border: 1.5px solid #fcd34d; box-shadow: 0 0 12px rgba(245,158,11,.22); }
.wa-bubble.deleted { opacity: .68; font-style: italic; }

.wa-sender-line { margin-bottom: 3px; }
.wa-sender-name { font-size: 12px; font-weight: 800; color: #fcd34d; cursor: pointer; }
.wa-quoted { background: rgba(0,0,0,.28); border-left: 3px solid #3ED17E; border-radius: 8px; padding: 5px 8px; margin-bottom: 6px; }
.wa-text { font-size: 14px; line-height: 1.45; color: #ecfdf5; }
.wa-deleted-text { font-size: 13px; color: var(--muted); }
.wa-msg-img { width: 100%; max-width: 240px; border-radius: 10px; display: block; cursor: pointer; }

/* Custom WhatsApp Audio Bubble */
.wa-audio-player { display: flex; align-items: center; gap: 10px; min-width: 210px; padding: 4px 2px; }
.wa-play-btn { width: 38px; height: 38px; border-radius: 50%; background: #2FAE64; color: #04140B; font-size: 15px; font-weight: 900; flex: none; display: grid; place-items: center; }
.wa-audio-track { flex: 1; min-width: 0; }
.wa-audio-bar-bg { width: 100%; height: 6px; background: rgba(255,255,255,.16); border-radius: 999px; overflow: hidden; margin-bottom: 5px; }
.wa-audio-bar-fill { width: 0%; height: 100%; background: #fcd34d; transition: width .1s linear; }
.wa-audio-meta { display: flex; justify-content: space-between; font-size: 10.5px; color: #b8d8cb; }

.wa-ayah-card { background: rgba(0,0,0,.24); border: 1px solid rgba(245,158,11,.4); border-radius: 10px; padding: 9px; }
.wa-poll-box { min-width: 220px; }
.wa-poll-opt { width: 100%; position: relative; overflow: hidden; display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,.25); border: 1px solid var(--border); border-radius: 9px; padding: 8px 10px; margin-bottom: 6px; font-size: 12.5px; font-weight: 700; text-align: left; }
.wa-poll-opt.voted { border-color: #3ED17E; }
.wa-poll-fill { position: absolute; left: 0; top: 0; bottom: 0; background: rgba(47,174,100,.28); pointer-events: none; }
.wa-poll-txt, .wa-poll-pct { position: relative; z-index: 1; }
.wa-poll-pct { font-size: 11px; color: #fcd34d; }

.wa-foot { display: flex; justify-content: flex-end; align-items: center; gap: 5px; margin-top: 4px; font-size: 10px; color: #9ec0b3; }
.wa-more-btn { padding: 0 4px; font-size: 14px; font-weight: 900; color: #b8d8cb; }
.wa-reacts-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }
.wa-react-pill { background: rgba(0,0,0,.42); border: 1px solid rgba(255,255,255,.15); border-radius: 999px; padding: 2px 7px; font-size: 12px; }

.wa-typing { padding: 4px 14px; font-size: 11.5px; color: #3ED17E; background: #071612; font-style: italic; }
.wa-reply-preview { display: flex; align-items: center; gap: 8px; padding: 8px 12px; background: #0c221b; border-top: 1px solid var(--border); border-left: 4px solid #3ED17E; }

.wa-attach-drawer { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 10px 12px; background: #0b1e18; border-top: 1px solid var(--border); }
.wa-att-item { background: var(--bg-card-2); border: 1px solid var(--border); border-radius: 12px; padding: 10px 4px; display: flex; flex-direction: column; align-items: center; gap: 3px; }
.wa-att-item span { font-size: 20px; }
.wa-att-item small { font-size: 11px; font-weight: 700; color: #d1fae5; }

.wa-composer { display: flex; align-items: center; gap: 6px; padding: 8px 10px 10px; background: #0c221b; border-top: 1px solid rgba(62,209,126,.22); flex: none; }
.wa-icon-btn { width: 36px; height: 36px; border-radius: 50%; background: var(--bg-card-2); color: #3ED17E; font-size: 18px; font-weight: 900; flex: none; display: grid; place-items: center; }
.wa-composer input { flex: 1; min-width: 0; background: #061410; color: #ecfdf5; border: 1px solid var(--border); border-radius: 999px; padding: 10px 14px; font-size: 14px; }
.wa-voice-btn { min-width: 38px; height: 38px; padding: 0 8px; border-radius: 999px; background: rgba(47,174,100,.2); border: 1px solid var(--green-bright); color: #3ED17E; font-size: 14px; font-weight: 800; flex: none; }
.wa-voice-btn.recording { background: #ef4444; color: #fff; border-color: #fca5a5; }
.wa-send-btn { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg,#2FAE64,#1E8A4C); color: #031A0E; font-size: 17px; font-weight: 900; flex: none; display: grid; place-items: center; }

.wa-sub-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 14px; }
.wa-status-card { border-radius: 16px; padding: 16px; border: 1.5px solid rgba(252,211,77,.4); cursor: pointer; }

.wa-sheet-emojis { display: flex; justify-content: space-around; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
.wa-sheet-em { width: 44px; height: 44px; border-radius: 50%; background: var(--bg-card-2); font-size: 22px; }
.wa-sheet-actions { display: flex; flex-direction: column; gap: 8px; }
.wa-sheet-btn { width: 100%; text-align: left; padding: 12px 14px; border-radius: 12px; background: var(--bg-card-2); border: 1px solid var(--border); font-size: 14px; font-weight: 700; color: #ecfdf5; }
.wa-sheet-btn.danger { color: #fca5a5; border-color: rgba(239,68,68,.5); background: rgba(239,68,68,.12); }
"""
    with open("www/style.css", "w", encoding="utf-8") as f:
        f.write(css)

print("Patch v8.0 (Chat Tela Cheia WhatsApp + SMS + Privados + Status) aplicado!")
