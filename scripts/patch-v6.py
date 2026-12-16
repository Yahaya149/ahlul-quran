with open("www/index.html", "r", encoding="utf-8") as f:
    html = f.read()

# 1. Adicionar opções 30, 50 e Infinito no seletor de rodadas da Squad
if '<option value="0">' not in html:
    html = html.replace(
        '<option value="20">20 Perguntas (Épica)</option>',
        '<option value="20">20 Perguntas (Épica)</option>\n                <option value="30">30 Perguntas (Maratona)</option>\n                <option value="50">50 Perguntas (Lendária)</option>\n                <option value="0">∞ Infinito (Até o Líder Encerrar)</option>'
    )

# 2. Adicionar botão "🏁 Encerrar e Ver Vencedores" dentro da tela de partida da Squad
if "btn-sq-end-match" not in html:
    html = html.replace(
        '<button class="btn-mini" id="btn-sq-leave-play">✕</button>',
        '<div style="display:flex;gap:6px"><button class="btn-mini hidden" id="btn-sq-end-match" style="background:rgba(245,158,11,.22);color:#fcd34d;border-color:#fcd34d">🏁 Encerrar</button><button class="btn-mini" id="btn-sq-leave-play">✕</button></div>'
    )

# 3. Adicionar perfil do usuário + botão discreto "🔐 Modo Dono" no rodapé da Sidebar
if "btn-open-owner" not in html:
    html = html.replace(
        '<div class="sidebar-footer">',
        '''<div class="sidebar-footer">
      <div id="sidebarUserBadge" style="color:#ecfdf5;font-size:11px;margin-bottom:8px;word-break:break-word"></div>
      <button id="btn-open-owner" class="btn-mini full-width" style="margin-bottom:10px;border-color:rgba(245,158,11,.45);color:#fcd34d">🔐 Modo Dono</button>'''
    )

# 4. Adicionar Tela de Entrada (Nome + Número), Modal de Senha, Painel do Dono, Aviso Global e Bloqueio
owner_modals = '''
  <!-- TELA DE ENTRADA (NOME + NÚMERO) -->
  <div id="aq-gate-overlay" class="aq-fullscreen-overlay hidden">
    <div class="aq-gate-box">
      <img src="logo.png" class="aq-gate-logo" alt="Ahlul Qur'an" onerror="this.style.display='none'" />
      <div class="welcome-tag">YAYZY ISLAM OFFLINE</div>
      <h2 style="color:#fcd34d;margin:6px 0">Ahlul Qur'an</h2>
      <p class="muted" style="margin-bottom:16px">Informe o seu nome e número para entrar no aplicativo e participar da Família Ahlul Qur'an.</p>
      <div class="zakat-form" style="text-align:left">
        <label>Seu Nome Completo:</label>
        <input type="text" id="gate-name-input" placeholder="Ex: Yahaya Cassamo" maxlength="32" />
        <label>Seu Número (WhatsApp / Telefone):</label>
        <input type="tel" id="gate-phone-input" placeholder="Ex: 87 000 0000" maxlength="20" />
        <p id="gate-error" style="color:#fca5a5;font-size:12px;font-weight:700;min-height:16px"></p>
        <button class="btn-primary full-width" id="btn-gate-enter">☪ ENTRAR NO APLICATIVO</button>
      </div>
    </div>
  </div>

  <!-- OVERLAY DE BLOQUEIO / MANUTENÇÃO -->
  <div id="aq-lock-overlay" class="aq-fullscreen-overlay hidden">
    <div class="aq-gate-box">
      <h2 id="aq-lock-title" style="color:#fcd34d;margin-bottom:10px">🛠️ Em Manutenção</h2>
      <p id="aq-lock-msg" class="muted" style="font-size:14px;line-height:1.6"></p>
    </div>
  </div>

  <!-- MODAL DE AVISO GLOBAL DO DONO -->
  <div id="aq-ann-modal" class="modal hidden">
    <div class="modal-card">
      <div class="modal-head"><h3>📢 Comunicado Oficial</h3></div>
      <div class="modal-body" style="text-align:center">
        <p id="aq-ann-text" style="font-size:15px;line-height:1.6;margin-bottom:16px"></p>
        <button id="btn-aq-ann-link" class="btn-primary full-width hidden" style="margin-bottom:8px">Abrir Link</button>
        <button id="btn-aq-ann-close" class="btn-ghost full-width">Entendido</button>
      </div>
    </div>
  </div>

  <!-- MODAL DE SENHA DO MODO DONO -->
  <div id="owner-login-modal" class="modal hidden">
    <div class="modal-card">
      <div class="modal-head">
        <h3>🔐 Acesso Exclusivo • Modo Dono</h3>
        <button class="btn-mini" id="btn-owner-pass-cancel">✕</button>
      </div>
      <div class="modal-body">
        <p class="muted" style="margin-bottom:10px">Digite a senha de fundador para desbloquear o painel administrativo:</p>
        <input type="password" id="owner-pass-input" class="full-width" placeholder="Senha do Dono..." style="background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:8px" />
        <p id="owner-pass-error" style="color:#fca5a5;font-size:12px;min-height:16px;margin-bottom:8px"></p>
        <button class="btn-primary full-width" id="btn-owner-pass-submit">👑 ENTRAR NO MODO DONO</button>
      </div>
    </div>
  </div>

  <!-- PAINEL COMPLETO EXCLUSIVO DO DONO -->
  <div id="owner-panel-modal" class="modal hidden">
    <div class="modal-card" style="max-height:92vh;max-width:540px">
      <div class="modal-head" style="background:linear-gradient(135deg,#1f1a09,#0b1c17)">
        <h3 style="color:#fcd34d">👑 Painel do Dono (Yahaya)</h3>
        <button class="btn-mini" id="btn-close-owner-panel">✕</button>
      </div>
      <div class="modal-body">
        <div class="filter-row" id="owner-subtabs">
          <button class="chip active" data-otab="otab-users">👥 Usuários</button>
          <button class="chip" data-otab="otab-control">📢 Controle Global</button>
          <button class="chip" data-otab="otab-precious">💎 Partes Preciosas</button>
        </div>

        <!-- ABA 1: TODOS OS USUÁRIOS -->
        <div id="otab-users" class="owner-tab-pane active">
          <div class="card-header">
            <strong id="owner-users-count" style="color:var(--green-neon)">0 usuários</strong>
            <div style="display:flex;gap:6px">
              <button class="btn-mini" id="btn-owner-refresh-users">↻</button>
              <button class="btn-mini" id="btn-owner-export-users">📲 Exportar</button>
            </div>
          </div>
          <div class="search-box">
            <input type="text" id="owner-users-search" placeholder="Pesquisar usuário por nome ou número..." />
          </div>
          <div id="owner-users-list" class="duas-list"></div>
        </div>

        <!-- ABA 2: CONTROLE GLOBAL -->
        <div id="otab-control" class="owner-tab-pane">
          <div class="card">
            <h4 style="color:#fcd34d;margin-bottom:8px">📢 Aviso Global para Todos os Usuários</h4>
            <div class="zakat-form">
              <input type="text" id="owner-ann-input" placeholder="Escreva o aviso que vai aparecer a todos..." />
              <input type="text" id="owner-ann-btn" placeholder="Texto do botão (ex: Entrar no Grupo)" />
              <input type="url" id="owner-ann-link" placeholder="Link opcional (https://...)" />
              <div class="jump-row">
                <button class="btn-primary" id="btn-owner-send-ann" style="flex:1">Enviar Aviso</button>
                <button class="btn-ghost" id="btn-owner-clear-ann">Desativar</button>
              </div>
            </div>
          </div>

          <div class="card">
            <h4 style="color:#fcd34d;margin-bottom:8px">🛠️ Modo Manutenção (Você nunca é bloqueado)</h4>
            <div class="zakat-form">
              <input type="text" id="owner-maint-msg" placeholder="Mensagem de manutenção..." />
              <div class="jump-row">
                <button class="btn-mini" id="btn-owner-maint-on" style="flex:1;color:#fca5a5;border-color:#ef4444">Ativar Manutenção</button>
                <button class="btn-primary" id="btn-owner-maint-off" style="flex:1">Liberar App</button>
              </div>
            </div>
          </div>
        </div>

        <!-- ABA 3: PARTES PRECIOSAS EXCLUSIVAS DO DONO -->
        <div id="otab-precious" class="owner-tab-pane">
          <div class="card" style="border-color:#fcd34d">
            <h4 style="color:#fcd34d;margin-bottom:8px">👁️ Poderes do Fundador (Só no Seu Celular)</h4>
            <label style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;font-size:13px;font-weight:700">
              <span>👁️ Visão do Mestre (sinal discreto ✦ na resposta certa no Quiz/Squad)</span>
              <input type="checkbox" id="chk-master-vision" style="width:20px;height:20px" />
            </label>
            <button class="btn-primary full-width" id="btn-owner-unlock-all" style="margin-top:8px">👑 Desbloquear Jannah (8/8) & Desafio 30 Dias</button>
          </div>

          <div class="card">
            <h4 style="color:#fcd34d;margin-bottom:8px">🔑 Gerador de Chaves VIP</h4>
            <div class="jump-row" style="margin-bottom:10px">
              <select id="owner-key-plan" style="flex:1;background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px">
                <option value="7 Dias">VIP 7 Dias</option>
                <option value="30 Dias" selected>VIP 30 Dias</option>
                <option value="Vitalícia">VIP Vitalícia</option>
              </select>
              <button class="btn-primary" id="btn-owner-gen-key">Gerar</button>
            </div>
            <div id="owner-keys-list" class="duas-list"></div>
          </div>

          <div class="card">
            <h4 style="color:#fcd34d;margin-bottom:8px">➕ Criar Pergunta Exclusiva (Entra na Squad!)</h4>
            <div class="zakat-form">
              <input type="text" id="oq-text" placeholder="Escreva sua pergunta..." />
              <input type="text" id="oq-a" placeholder="Opção 1" />
              <input type="text" id="oq-b" placeholder="Opção 2" />
              <input type="text" id="oq-c" placeholder="Opção 3 (opcional)" />
              <input type="text" id="oq-d" placeholder="Opção 4 (opcional)" />
              <select id="oq-ans">
                <option value="0">Certa: Opção 1</option>
                <option value="1">Certa: Opção 2</option>
                <option value="2">Certa: Opção 3</option>
                <option value="3">Certa: Opção 4</option>
              </select>
              <input type="text" id="oq-exp" placeholder="Explicação curta (opcional)" />
              <button class="btn-primary full-width" id="btn-owner-add-q">Salvar Pergunta</button>
            </div>
            <div id="owner-custom-qs-list" class="duas-list" style="margin-top:10px"></div>
          </div>

          <div class="card">
            <h4 style="color:#fcd34d;margin-bottom:8px">📺 Player Privado do Dono</h4>
            <div class="jump-row">
              <input type="url" id="owner-private-stream" placeholder="Cole link .m3u8 ou .mp4 privado..." />
              <button class="btn-primary" id="btn-owner-play-stream">▶</button>
            </div>
          </div>

          <button class="btn-ghost full-width" id="btn-owner-logout" style="color:#fca5a5;border-color:#ef4444">🔒 Trancar Modo Dono</button>
        </div>
      </div>
    </div>
  </div>
'''

if "aq-gate-overlay" not in html:
    html = html.replace('<div id="toast" class="toast"></div>', owner_modals + '\n  <div id="toast" class="toast"></div>')

if "owner-auth.js" not in html:
    html = html.replace('<script src="squad-quiz.js"></script>', '<script src="squad-quiz.js"></script>\n  <script src="owner-auth.js"></script>')

with open("www/index.html", "w", encoding="utf-8") as f:
    f.write(html)

# CSS extra para tela de entrada, botões de expulsar e abas do dono
with open("www/style.css", "r", encoding="utf-8") as f:
    css = f.read()

if ".aq-fullscreen-overlay" not in css:
    css += """
/* TELA DE ENTRADA, MODO DONO & REMOVER DA SQUAD */
.aq-fullscreen-overlay { position: fixed; inset: 0; z-index: 2500; background: radial-gradient(circle at top, #0d2e24, #050a08 75%); display: flex; align-items: center; justify-content: center; padding: 20px; overflow-y: auto; }
.aq-gate-box { width: 100%; max-width: 400px; background: var(--bg-card); border: 1.5px solid #fcd34d; border-radius: 22px; padding: 26px 20px; text-align: center; box-shadow: 0 12px 40px rgba(0,0,0,.7); }
.aq-gate-logo { width: 84px; height: 84px; border-radius: 20px; border: 2px solid #fcd34d; object-fit: cover; margin: 0 auto 12px; display: block; background: #000; }
.owner-tab-pane { display: none; }
.owner-tab-pane.active { display: block; }
.sq-kick-btn { background: rgba(239,68,68,.25); color: #fca5a5; border: 1px solid #ef4444; border-radius: 7px; padding: 2px 7px; font-size: 11px; font-weight: 900; }
.sq-mini-kick { background: rgba(239,68,68,.3); color: #fecaca; border-radius: 50%; width: 18px; height: 18px; font-size: 10px; font-weight: 900; margin-left: 4px; display: inline-grid; place-items: center; }
"""
    with open("www/style.css", "w", encoding="utf-8") as f:
        f.write(css)

print("Patch v6.0 aplicado com sucesso!")
