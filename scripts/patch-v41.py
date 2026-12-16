# 1. Atualizar www/index.html
with open("www/index.html", "r", encoding="utf-8") as f:
    html = f.read()

# Adicionar scripts mqtt, hls, haq-fix e squad-quiz
if "haq-fix.js" not in html:
    html = html.replace(
        '<script src="data.js"></script>',
        '<script src="mqtt.min.js"></script>\n  <script src="hls.min.js"></script>\n  <script src="data.js"></script>'
    )
    html = html.replace(
        '<script src="fun-modules.js"></script>',
        '<script src="fun-modules.js"></script>\n  <script src="haq-fix.js"></script>\n  <script src="squad-quiz.js"></script>'
    )

# Adicionar aba da Squad em Jogos do Alcorão
if "game-squad" not in html:
    html = html.replace(
        '<div class="filter-row" id="games-subtabs">\n        <button class="chip active" data-game="game-treasure">',
        '<div class="filter-row" id="games-subtabs">\n        <button class="chip active" data-game="game-squad">👥 Squad (10 Jogadores)</button>\n        <button class="chip" data-game="game-treasure">'
    )
    html = html.replace(
        '<div id="game-treasure" class="game-panel active">',
        '''<!-- JOGO 0: SQUAD MULTIPLAYER (ATÉ 10 JOGADORES) -->
      <div id="game-squad" class="game-panel active">
        <div id="sq-reactions-float" class="sq-reactions-float"></div>

        <!-- TELA 1: CRIAR OU ENTRAR COM CÓDIGO -->
        <div id="sq-view-setup" class="card">
          <span class="badge-gold">👥 MULTIPLAYER AO VIVO • ATÉ 10 JOGADORES</span>
          <h3 style="margin:8px 0 4px">Quiz Squad Ahlul Qur'an</h3>
          <p class="muted" style="margin-bottom:12px">Crie um código de equipa e jogue as mesmas perguntas com até 10 amigos. Quem acertar primeiro pontua e muda a pergunta para todos!</p>

          <div class="zakat-form">
            <label>Seu Nome na Squad:</label>
            <input type="text" id="sq-player-name" placeholder="Ex: Yayzy" maxlength="18" />

            <div class="sq-divider">CRIAR NOVA SQUAD (LÍDER)</div>
            <div class="jump-row">
              <select id="sq-rounds-select" style="flex:1">
                <option value="5">5 Perguntas (Rápida)</option>
                <option value="10" selected>10 Perguntas</option>
                <option value="15">15 Perguntas</option>
                <option value="20">20 Perguntas (Épica)</option>
              </select>
              <select id="sq-cat-select" style="flex:1">
                <option value="infinito">Tudo Misturado</option>
                <option value="pilares">5 Pilares</option>
                <option value="profetas">Profetas</option>
                <option value="alcorao">Alcorão</option>
                <option value="historia">História</option>
              </select>
            </div>
            <button class="btn-primary full-width" id="btn-sq-create">🚀 Criar Código da Squad</button>

            <div class="sq-divider">OU ENTRAR NUMA SQUAD EXISTENTE</div>
            <div class="jump-row">
              <input type="text" id="sq-join-code" placeholder="Código (ex: AQ1-4829)" autocapitalize="characters" />
              <button class="btn-primary" id="btn-sq-join">Entrar</button>
            </div>
            <p id="sq-setup-status" class="muted" style="text-align:center;color:#fcd34d"></p>
          </div>
        </div>

        <!-- TELA 2: SALA DE ESPERA (LOBBY DA SQUAD) -->
        <div id="sq-view-lobby" class="card hidden">
          <div class="card-header">
            <span class="badge-gold">🔑 CÓDIGO DA EQUIPA</span>
            <button class="btn-mini" id="btn-sq-leave-lobby">Sair</button>
          </div>
          <div class="sq-code-box" id="sq-lobby-code">AQ1-0000</div>
          <div class="dua-actions" style="justify-content:center;margin-bottom:14px">
            <button class="btn-mini" id="btn-sq-copy-code">📋 Copiar Código</button>
            <button class="btn-audio-pill" id="btn-sq-invite-wa">📲 Convidar no WhatsApp</button>
          </div>

          <strong id="sq-lobby-count" style="display:block;margin-bottom:8px;color:var(--green-neon)">1/10 jogadores na Squad</strong>
          <div id="sq-lobby-players" class="sq-players-grid"></div>

          <div class="sq-react-bar">
            <button class="sq-react-btn" data-emoji="🔥">🔥</button>
            <button class="sq-react-btn" data-emoji="😂">😂</button>
            <button class="sq-react-btn" data-emoji="👏">👏</button>
            <button class="sq-react-btn" data-emoji="🤲">🤲</button>
            <button class="sq-react-btn" data-emoji="⚡">⚡</button>
          </div>

          <button class="btn-primary full-width" id="btn-sq-start" style="margin-top:12px">⚔️ COMEÇAR PARTIDA PARA TODOS</button>
          <p id="sq-wait-host-msg" class="muted hidden" style="text-align:center;margin-top:10px">⏳ Aguardando o líder iniciar a partida...</p>
        </div>

        <!-- TELA 3: PARTIDA EM TEMPO REAL -->
        <div id="sq-view-play" class="card hidden">
          <div class="card-header">
            <span class="badge-soft" id="sq-play-round">Pergunta 1 / 10</span>
            <strong id="sq-play-timer" style="color:#fcd34d">⏱️ 20s</strong>
            <button class="btn-mini" id="btn-sq-leave-play">✕</button>
          </div>
          <div class="progress-bar-outer"><div class="progress-bar-inner" id="sq-timer-bar" style="width:100%"></div></div>
          <div id="sq-live-scores" class="sq-live-scores"></div>

          <h3 id="sq-play-question" style="font-size:17px;line-height:1.45;margin:12px 0">Carregando...</h3>
          <div id="sq-play-options" class="quiz-options"></div>
          <div id="sq-round-banner" class="tafsir-inline-box hidden" style="text-align:center;margin-top:12px"></div>

          <div class="sq-react-bar" style="margin-top:12px">
            <button class="sq-react-btn" data-emoji="🔥">🔥</button>
            <button class="sq-react-btn" data-emoji="😂">😂</button>
            <button class="sq-react-btn" data-emoji="👏">👏</button>
            <button class="sq-react-btn" data-emoji="🤲">🤲</button>
            <button class="sq-react-btn" data-emoji="⚡">⚡</button>
          </div>
        </div>

        <!-- TELA 4: PÓDIO E LISTA DE VENCEDORES -->
        <div id="sq-view-podium" class="card hidden" style="text-align:center">
          <span class="badge-gold">🏆 FIM DA PARTIDA • VENCEDORES DA SQUAD</span>
          <h2 style="margin:8px 0 14px;color:#fcd34d">🎉 MashaAllah, Campeões!</h2>
          <div id="sq-podium-top3" class="sq-podium-top3"></div>
          <h4 style="text-align:left;margin:14px 0 8px;color:var(--green-neon)">📋 Classificação Completa:</h4>
          <div id="sq-podium-list" class="duas-list" style="text-align:left"></div>

          <div class="dua-actions" style="margin-top:14px">
            <button class="btn-primary full-width" id="btn-sq-share-podium">📲 Partilhar Vencedores no WhatsApp</button>
            <button class="btn-audio-pill full-width" id="btn-sq-rematch">🔄 Jogar Outra Partida (Líder)</button>
            <button class="btn-ghost full-width" id="btn-sq-exit-podium">Sair da Squad</button>
          </div>
        </div>
      </div>

      <div id="game-treasure" class="game-panel">'''
    )

with open("www/index.html", "w", encoding="utf-8") as f:
    f.write(html)

# 2. Adicionar estilos da Squad ao www/style.css
with open("www/style.css", "r", encoding="utf-8") as f:
    css = f.read()

if ".sq-code-box" not in css:
    css += """
/* SQUAD MULTIPLAYER QUIZ */
.sq-divider { text-align: center; font-size: 11px; font-weight: 900; color: var(--muted); letter-spacing: 1px; margin: 10px 0 4px; }
.sq-code-box { font-size: 32px; font-weight: 900; letter-spacing: 3px; text-align: center; color: #fcd34d; background: #071914; border: 2px dashed #fcd34d; border-radius: 16px; padding: 14px; margin: 8px 0 12px; }
.sq-players-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 12px; }
.sq-player-chip { background: var(--bg-card-2); border: 1px solid var(--border); border-radius: 11px; padding: 9px 11px; display: flex; justify-content: space-between; align-items: center; font-size: 12.5px; font-weight: 700; }
.sq-live-scores { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 8px; }
.sq-mini-pill { background: var(--bg-card-2); border: 1px solid var(--border); border-radius: 999px; padding: 4px 10px; font-size: 11px; }
.sq-react-bar { display: flex; justify-content: center; gap: 10px; padding-top: 8px; }
.sq-react-btn { width: 42px; height: 42px; border-radius: 50%; background: var(--bg-card-2); border: 1px solid var(--border); font-size: 20px; }
.sq-reactions-float { position: fixed; right: 14px; bottom: 84px; z-index: 2000; display: flex; flex-direction: column; gap: 6px; pointer-events: none; }
.sq-float-chip { background: rgba(13, 38, 30, .95); border: 1.5px solid #fcd34d; color: #fff; border-radius: 999px; padding: 6px 12px; font-size: 13px; font-weight: 800; animation: floatUp 2.2s ease forwards; }
@keyframes floatUp { 0% { opacity: 0; transform: translateY(14px); } 15% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(-38px); } }
.sq-podium-top3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; align-items: end; margin: 12px 0; }
.sq-podium-card { background: var(--bg-card-2); border: 1.5px solid var(--border); border-radius: 14px; padding: 12px 6px; display: flex; flex-direction: column; align-items: center; gap: 3px; }
.sq-podium-card.place-1 { border-color: #fcd34d; background: linear-gradient(180deg, rgba(245,158,11,.24), rgba(13,27,24,.95)); padding: 18px 6px; }
.sq-medal { font-size: 28px; }
.sq-podium-card strong { font-size: 12.5px; word-break: break-word; }
.sq-podium-card span { font-size: 13px; font-weight: 900; color: #3ED17E; }
.sq-podium-card small { font-size: 10px; color: var(--muted); }
"""
    with open("www/style.css", "w", encoding="utf-8") as f:
        f.write(css)

print("Patch v4.1 aplicado com sucesso!")
