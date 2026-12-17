with open("www/index.html", "r", encoding="utf-8") as f:
    html = f.read()

# 1. Adicionar Chat da Comunidade na Sidebar e nos atalhos da Home
if 'data-page="chat"' not in html:
    html = html.replace(
        '<button class="nav-item" data-page="destaque">',
        '<button class="nav-item" data-page="chat"><span class="nav-icon">💬</span> Chat da Comunidade</button>\n      <button class="nav-item" data-page="destaque">'
    )
    html = html.replace(
        '<button class="quick-tile online-tile" onclick="navegarPara(\'hadiths\')">',
        '<button class="quick-tile online-tile" onclick="navegarPara(\'chat\')"><span>💬</span><strong>Chat Grupo</strong><small>Texto, Áudio & @</small></button>\n        <button class="quick-tile online-tile" onclick="navegarPara(\'hadiths\')">'
    )

# 2. Badge de Licença (6 dias grátis + ID) na Sidebar
if "sidebarLicenseBadge" not in html:
    html = html.replace(
        '<div id="sidebarUserBadge"',
        '<div id="sidebarLicenseBadge" style="color:#fcd34d;font-size:10.5px;margin-bottom:6px;font-weight:800"></div>\n      <div id="sidebarUserBadge"'
    )

# 3. Seletor claro Solo vs Multiplayer + aba dos 3 novos jogos online em Jogos do Alcorão
if "btn-mode-solo" not in html:
    html = html.replace(
        '<div class="filter-row" id="games-subtabs">',
        '''<div class="subtab-bar" style="margin-bottom:10px">
        <button class="subtab-btn active" id="btn-mode-multi">👥 Jogar Multiplayer (2–10)</button>
        <button class="subtab-btn" id="btn-mode-solo">👤 Jogar Sozinho (Solo)</button>
      </div>
      <div class="filter-row" id="games-subtabs">'''
    )
    html = html.replace(
        '<button class="chip" data-game="game-quiz">🧠 Quiz Infinito</button>',
        '<button class="chip" data-game="game-quiz">🧠 Quiz 6.000</button>\n        <button class="chip" data-game="game-online-extra">🌐 Jogos Online Extras</button>'
    )
    html = html.replace(
        '<button class="btn-ghost full-width" id="btn-share-quiz">',
        '<button class="btn-ghost full-width" id="btn-share-quiz">'
    )
    extra_games_panel = '''
      <!-- JOGOS 6, 7 E 8: ALEATÓRIOS ONLINE (SEM REPETIÇÃO) -->
      <div id="game-online-extra" class="game-panel">
        <div class="card">
          <span class="badge-online">🌐 AO VIVO • 6.236 VERSÍCULOS SEM REPETIR</span>
          <h3 style="margin:8px 0 6px">📖 Desafio Online: Qual é a Surata?</h3>
          <div id="live-ayah-box" style="margin:10px 0"><p class="muted">Toque no botão abaixo para sortear um versículo inédito online!</p></div>
          <button class="btn-primary full-width" id="btn-live-ayah-next">🎲 Sortear Versículo Online</button>
        </div>

        <div class="card">
          <span class="badge-gold">⚡ RELÂMPAGO VERDADEIRO OU FALSO</span>
          <h3 id="vf-statement" style="margin:10px 0">...</h3>
          <div class="jump-row">
            <button class="btn-primary" id="btn-vf-true" style="flex:1">✅ Verdadeiro</button>
            <button class="btn-mini" id="btn-vf-false" style="flex:1;color:#fca5a5;border-color:#ef4444">❌ Falso</button>
          </div>
          <p id="vf-fb" style="margin:10px 0;font-size:13px;font-weight:700"></p>
          <button class="btn-ghost full-width" id="btn-vf-next">Próxima Afirmação →</button>
        </div>

        <div class="card">
          <span class="badge-gold">🧩 DECIFRE A PALAVRA ISLÂMICA</span>
          <div id="scr-letters" style="font-size:22px;font-weight:900;color:#fcd34d;text-align:center;margin:10px 0;letter-spacing:2px"></div>
          <p id="scr-hint" class="muted" style="text-align:center;margin-bottom:10px"></p>
          <div class="jump-row">
            <input type="text" id="scr-input" placeholder="Digite a palavra..." style="background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:10px" />
            <button class="btn-primary" id="btn-scr-check">OK</button>
          </div>
          <p id="scr-fb" style="margin:8px 0;font-size:13px;font-weight:700"></p>
          <button class="btn-ghost full-width" id="btn-scr-next">Outra Palavra ↻</button>
        </div>
      </div>
    </section>'''
    html = html.replace(
        '<button class="btn-ghost full-width" id="btn-share-quiz">📲 Desafiar amigo no WhatsApp</button>\n      </div>\n    </section>',
        '<button class="btn-ghost full-width" id="btn-share-quiz">📲 Desafiar amigo no WhatsApp</button>\n      </div>\n' + extra_games_panel
    )

# 4. Adicionar Novas Abas Ricas na Biblioteca (Adhkar, Khatm 30 Juz, Hajj, Sahaba, Glossário)
if "exp-adhkar" not in html:
    html = html.replace(
        '<button class="chip" data-exp="exp-calendar">📅 Hijri & Jejum</button>',
        '<button class="chip" data-exp="exp-adhkar">☀️ Adhkar</button>\n        <button class="chip" data-exp="exp-khatm">📖 Khatm 30 Juz</button>\n        <button class="chip" data-exp="exp-hajj">🕋 Hajj & Sahaba</button>\n        <button class="chip" data-exp="exp-calendar">📅 Hijri & Jejum</button>'
    )
    plus_panels = '''
      <div id="exp-adhkar" class="exp-panel">
        <div class="filter-row" id="adhkar-period-tabs">
          <button class="chip active" data-period="manha">☀️ Adhkar da Manhã</button>
          <button class="chip" data-period="noite">🌙 Adhkar da Noite</button>
        </div>
        <div id="adhkar-list" class="duas-list"></div>
      </div>

      <div id="exp-khatm" class="exp-panel">
        <div class="card">
          <div class="card-header"><h3>📖 Rastreador de Khatm (30 Juz)</h3><span class="badge-gold" id="khatm-progress-lbl">0/30</span></div>
          <div class="progress-bar-outer"><div class="progress-bar-inner" id="khatm-bar"></div></div>
          <div id="khatm-juz-grid" class="ch30-grid"></div>
        </div>
      </div>

      <div id="exp-hajj" class="exp-panel">
        <h3 class="sub-heading">🕋 Guia do Hajj e da Umrah</h3>
        <div id="hajj-guide-list" class="duas-list"></div>
        <h3 class="sub-heading">🌟 Grandes Companheiros (Sahaba)</h3>
        <div id="sahaba-list" class="duas-list"></div>
        <h3 class="sub-heading">💎 Glossário Islâmico Essencial</h3>
        <div id="glossary-list" class="duas-list"></div>
      </div>
'''
    html = html.replace('<div id="exp-calendar" class="exp-panel">', plus_panels + '\n      <div id="exp-calendar" class="exp-panel">')

# 5. Adicionar Página do Chat da Comunidade (estilo WhatsApp)
if 'id="page-chat"' not in html:
    chat_section = '''
    <!-- ==================== 12. CHAT DA COMUNIDADE (ESTILO WHATSAPP) ==================== -->
    <section id="page-chat" class="page-section">
      <div class="section-head">
        <div>
          <div class="section-title" style="margin-bottom:2px">Chat da Comunidade</div>
          <p class="muted">Texto, áudio, @menções • Moderado pelo Dono</p>
        </div>
        <span class="badge-online" id="chat-conn-status">Conectando...</span>
      </div>

      <div id="chat-messages-box" class="chat-box"></div>
      <div id="chat-mention-picker" class="filter-row hidden" style="margin:8px 0 4px"></div>

      <div class="chat-composer">
        <button class="btn-mini" id="btn-chat-mention" title="Mencionar alguém">@</button>
        <input type="text" id="chat-text-input" placeholder="Escreva ou mencione com @..." />
        <button class="btn-audio-pill" id="btn-chat-voice" title="Gravar Áudio">🎙️</button>
        <button class="btn-primary" id="btn-chat-send" style="padding:9px 13px">➤</button>
      </div>
    </section>
'''
    html = html.replace('</main>', chat_section + '\n  </main>')

# 6. Adicionar Gerador de Chaves por ID no Painel do Dono
if "owner-client-id-input" not in html:
    id_keygen_card = '''
          <div class="card" style="border-color:#3ED17E">
            <h4 style="color:#3ED17E;margin-bottom:8px">🔑 Criar Chave pelo ID do Cliente (Após 6 Dias Grátis)</h4>
            <p class="muted" style="margin-bottom:8px">Cole o ID único do aparelho do cliente (1 chave = 1 pessoa):</p>
            <div class="zakat-form">
              <input type="text" id="owner-client-id-input" placeholder="ID do Cliente (ex: AQ-C806-443F)" autocapitalize="characters" />
              <div class="jump-row">
                <select id="owner-key-plan-v7" style="flex:1">
                  <option value="07D">7 Dias</option>
                  <option value="30D" selected>30 Dias</option>
                  <option value="90D">90 Dias</option>
                  <option value="365">1 Ano (365 Dias)</option>
                  <option value="VIT">Vitalícia</option>
                </select>
                <button class="btn-primary" id="btn-owner-gen-id-key">Gerar Chave</button>
              </div>
            </div>
            <div id="owner-generated-key-out" class="tafsir-inline-box hidden"></div>
            <button class="btn-ghost full-width" id="btn-owner-preview-lock" style="margin-top:10px">👁️ Ver Tela de Bloqueio (6 Dias)</button>
          </div>
'''
    html = html.replace('<div class="card">\n            <h4 style="color:#fcd34d;margin-bottom:8px">🔑 Gerador de Chaves VIP</h4>', id_keygen_card + '\n          <div class="card">\n            <h4 style="color:#fcd34d;margin-bottom:8px">🔑 Gerador de Chaves VIP</h4>')

# 7. Adicionar Tela de Bloqueio após 6 Dias (estilo 1000128107.jpg)
if "aq-license-screen" not in html:
    lic_screen = '''
  <!-- TELA DE ATIVAÇÃO POR CHAVE (APÓS 6 DIAS GRÁTIS) -->
  <div id="aq-license-screen" class="aq-fullscreen-overlay hidden" style="z-index:2600">
    <div class="aq-gate-box" style="text-align:left;border-color:var(--green-bright)">
      <div style="text-align:center;margin-bottom:14px">
        <span class="badge-gold">● ACESSO EXCLUSIVO • TESTE DE 6 DIAS CONCLUÍDO</span>
        <h2 style="color:#fcd34d;margin:8px 0 4px">Ahlul Qur'an</h2>
        <p class="muted">Yayzy Islam Offline • Chave individual por aparelho</p>
      </div>

      <div class="lic-id-box">
        <div>
          <small class="muted" style="display:block;font-size:10px">ID DESTE APARELHO (1 CHAVE = 1 PESSOA)</small>
          <strong id="lic-device-id" style="font-family:monospace;font-size:17px;color:#ecfdf5">AQ-0000-0000</strong>
        </div>
        <button class="btn-mini" id="btn-lic-copy-id">Copiar ID</button>
      </div>

      <div class="subtab-bar" style="margin:12px 0">
        <button class="subtab-btn lic-tab-btn active" data-lpane="lic-pane-key">Ativar Chave</button>
        <button class="subtab-btn lic-tab-btn" data-lpane="lic-pane-owner">Modo Dono</button>
      </div>

      <div id="lic-pane-key" class="lic-pane">
        <label class="muted" style="display:block;margin-bottom:6px;font-weight:800">CHAVE DE ATIVAÇÃO</label>
        <input type="text" id="lic-key-input" class="full-width" placeholder="AQ-30D-XXXXXX-XXXXXXXX" autocapitalize="characters" style="background:var(--bg-card-2);color:var(--text);border:1.5px solid var(--green-bright);border-radius:11px;padding:12px;margin-bottom:10px;font-family:monospace" />
        <button class="btn-primary full-width" id="btn-lic-unlock">Desbloquear Ahlul Qur'an</button>
        <p id="lic-error-msg" style="color:#fca5a5;font-size:12px;text-align:center;margin:8px 0;min-height:16px"></p>

        <div style="text-align:center;font-size:11px;font-weight:900;color:#fcd34d;margin:10px 0 8px">COMPRAR CHAVE DE ACESSO</div>
        <div class="lic-pay-row">
          <div><small class="muted">e-Mola / WhatsApp</small><strong style="display:block">870563591</strong></div>
          <button class="btn-mini" id="btn-lic-copy-emola">Copiar</button>
        </div>
        <div class="lic-pay-row">
          <div><small class="muted">M-Pesa (Vodacom)</small><strong style="display:block">852138335</strong></div>
          <button class="btn-mini" id="btn-lic-copy-mpesa">Copiar</button>
        </div>
        <button class="btn-audio-pill full-width" id="btn-lic-wa-ask" style="margin-top:10px;padding:11px">📲 Pedir Chave no WhatsApp (com meu ID)</button>
      </div>

      <div id="lic-pane-owner" class="lic-pane hidden">
        <label class="muted" style="display:block;margin-bottom:6px;font-weight:800">SENHA DO DONO</label>
        <input type="password" id="lic-owner-pass" class="full-width" placeholder="Digite a senha do fundador..." style="background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:11px;padding:12px;margin-bottom:8px" />
        <p id="lic-owner-err" style="color:#fca5a5;font-size:12px;min-height:16px;margin-bottom:8px"></p>
        <button class="btn-primary full-width" id="btn-lic-owner-unlock">👑 Entrar como Dono</button>
      </div>
    </div>
  </div>
'''
    html = html.replace('<div id="toast" class="toast"></div>', lic_screen + '\n  <div id="toast" class="toast"></div>')

# 8. Carregar todos os novos módulos v7.0
if "reciters-v7.js" not in html:
    v7_scripts = (
        '<script src="owner-auth.js"></script>\n'
        '  <script src="reciters-v7.js"></script>\n'
        '  <script src="back-fix.js"></script>\n'
        '  <script src="community-chat.js"></script>\n'
        '  <script src="islamic-plus.js"></script>\n'
        '  <script src="online-games-v7.js"></script>\n'
        '  <script src="license-v7.js"></script>'
    )
    html = html.replace('<script src="owner-auth.js"></script>', v7_scripts)

with open("www/index.html", "w", encoding="utf-8") as f:
    f.write(html)

# 9. Adicionar estilos do Chat e da Tela de Licença ao style.css
with open("www/style.css", "r", encoding="utf-8") as f:
    css = f.read()

if ".chat-box" not in css:
    css += """
/* CHAT DA COMUNIDADE (ESTILO WHATSAPP) & TELA DE LICENÇA */
.chat-box { height: 56vh; overflow-y: auto; background: #071410; border: 1px solid var(--border); border-radius: 16px; padding: 12px; display: flex; flex-direction: column; gap: 9px; margin-bottom: 10px; }
.chat-bubble { max-width: 86%; padding: 10px 12px; border-radius: 14px; font-size: 13.5px; line-height: 1.45; }
.chat-bubble.mine { align-self: flex-end; background: #124634; border: 1px solid var(--green-bright); }
.chat-bubble.other { align-self: flex-start; background: var(--bg-card-2); border: 1px solid var(--border); }
.chat-bubble.mentioned { border: 1.5px solid #fcd34d; box-shadow: 0 0 12px rgba(245, 158, 11, .25); }
.chat-meta { display: flex; justify-content: space-between; gap: 10px; font-size: 11px; color: var(--muted); margin-bottom: 4px; }
.chat-sender { color: #fcd34d; cursor: pointer; }
.owner-pill { background: #fcd34d; color: #05140d; font-size: 9px; padding: 1px 5px; border-radius: 5px; font-weight: 900; }
.chat-mention { color: #fcd34d; font-weight: 800; background: rgba(245,158,11,.18); padding: 1px 4px; border-radius: 5px; }
.chat-owner-tools { display: flex; gap: 6px; margin-top: 7px; padding-top: 6px; border-top: 1px solid rgba(255,255,255,.08); }
.chat-composer { display: flex; align-items: center; gap: 7px; }
.chat-composer input { flex: 1; min-width: 0; background: var(--bg-card); color: var(--text); border: 1px solid var(--border); border-radius: 12px; padding: 10px 12px; font-size: 13.5px; }
.lic-id-box { display: flex; justify-content: space-between; align-items: center; background: #071914; border: 1.5px solid var(--green-bright); border-radius: 13px; padding: 11px 12px; gap: 8px; }
.lic-pay-row { display: flex; justify-content: space-between; align-items: center; background: var(--bg-card-2); border: 1px solid var(--border); border-radius: 11px; padding: 9px 12px; margin-bottom: 7px; }
"""
    with open("www/style.css", "w", encoding="utf-8") as f:
        f.write(css)

print("Patch v7.0 aplicado com sucesso!")
