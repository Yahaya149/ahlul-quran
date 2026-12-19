with open("www/index.html", "r", encoding="utf-8") as f:
    html = f.read()

if "leaflet.css" not in html:
    html = html.replace(
        '<link rel="stylesheet" href="style.css" />',
        '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />\n  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>\n  <link rel="stylesheet" href="style.css" />'
    )

if "btn-freeze-data" not in html:
    html = html.replace(
        '<button class="btn-mini" id="btn-stop-voice" title="Parar Voz">⏹</button>',
        '<button class="btn-mini" id="btn-freeze-data" title="Congelar Megas (Economia Extrema)">❄️</button>\n      <button class="btn-mini" id="btn-stop-voice" title="Parar Voz">⏹</button>'
    )

if 'data-page="dicionario"' not in html:
    html = html.replace(
        '<button class="nav-item" data-page="biblioteca">',
        '<button class="nav-item" data-page="dicionario"><span class="nav-icon">🇸🇦</span> Dicionário Saudita & Árabe</button>\n      <button class="nav-item" data-page="camera"><span class="nav-icon">📸</span> Câmara Pro (Efeitos & 1x)</button>\n      <button class="nav-item" data-page="biblioteca">'
    )
    html = html.replace(
        '<button class="nav-item" data-page="chat"><span class="nav-icon">💬</span> Chat da Comunidade</button>',
        '<button class="nav-item" data-page="chat"><span class="nav-icon">💬</span> Chat, Voz & Vídeo</button>\n      <button class="nav-item" data-page="grupos"><span class="nav-icon">👥</span> Grupos Personalizados</button>\n      <button class="nav-item" data-page="mapa"><span class="nav-icon">📍</span> Mapa GPS (Por ID)</button>\n      <button class="nav-item" data-page="tradutor"><span class="nav-icon">🌍</span> Tradutor (Todas Línguas)</button>'
    )

if "navegarPara('dicionario')" not in html:
    html = html.replace(
        '<button class="quick-tile" onclick="navegarPara(\'biblioteca\')">',
        '<button class="quick-tile" onclick="navegarPara(\'dicionario\')"><span>🇸🇦</span><strong>Árabe Saudita</strong><small>Dicionário + Curso</small></button>\n        <button class="quick-tile" onclick="navegarPara(\'camera\')"><span>📸</span><strong>Câmara Pro</strong><small>Efeitos + 1x</small></button>\n        <button class="quick-tile" onclick="navegarPara(\'biblioteca\')">'
    )
    html = html.replace(
        '<button class="quick-tile online-tile" onclick="navegarPara(\'chat\')">',
        '<button class="quick-tile online-tile" onclick="navegarPara(\'mapa\')"><span>📍</span><strong>Mapa GPS</strong><small>Avenidas por ID</small></button>\n        <button class="quick-tile online-tile" onclick="navegarPara(\'tradutor\')"><span>🌍</span><strong>Tradutor</strong><small>34+ Línguas</small></button>\n        <button class="quick-tile online-tile" onclick="navegarPara(\'grupos\')"><span>👥</span><strong>Meus Grupos</strong><small>Criar Equipa</small></button>\n        <button class="quick-tile online-tile" onclick="navegarPara(\'chat\')">'
    )

if "btn-wa-voice-call" not in html:
    html = html.replace(
        '<button class="wa-mode-btn" id="wa-mode-toggle">📩 SMS (0 MB)</button>',
        '<button class="wa-icon-btn" id="btn-wa-voice-call" title="Chamada de Voz">📞</button>\n        <button class="wa-icon-btn" id="btn-wa-video-call" title="Videochamada">📹</button>\n        <button class="wa-mode-btn" id="wa-mode-toggle">📩 SMS</button>'
    )
    html = html.replace(
        '<input type="file" id="wa-photo-input" accept="image/*" class="hidden" />',
        '<button class="wa-att-item" id="btn-wa-pro-cam"><span>📸</span><small>Câmara 1x</small></button>\n          <button class="wa-att-item" id="btn-wa-bigfile"><span>📁</span><small>30 MB+</small></button>\n          <button class="wa-att-item" id="btn-wa-stickers"><span>✨</span><small>Stickers</small></button>\n          <input type="file" id="wa-photo-input" accept="image/*" class="hidden" />\n          <input type="file" id="wa-bigfile-input" class="hidden" />'
    )
    html = html.replace(
        '<!-- Barra Inferior de Digitação (Fixa estilo WhatsApp) -->',
        '''<div id="v9-sticker-drawer" class="hidden" style="background:#0a1c17;border-top:1px solid var(--border);padding:10px">
          <div class="card-header" style="margin-bottom:6px">
            <strong style="font-size:12px;color:#fcd34d">✨ Meus Stickers (Sincronizados)</strong>
            <button class="btn-mini" id="btn-import-stickers">+ Importar Stickers</button>
            <input type="file" id="v9-sticker-file-input" accept="image/webp,image/png,image/jpeg,image/gif" multiple class="hidden" />
          </div>
          <div id="v9-stickers-grid" class="v9-stickers-grid"></div>
        </div>
        <!-- Barra Inferior de Digitação (Fixa estilo WhatsApp) -->'''
    )

new_pages = '''
    <section id="page-dicionario" class="page-section">
      <div class="section-title">Dicionário Árabe Saudita</div>
      <div class="section-sub">Parte Offline • Expressões da Arábia Saudita + Curso Prático Offline</div>
      <div class="subtab-bar" id="dict-subtabs">
        <button class="subtab-btn active" data-dpane="dpane-dict">🇸🇦 Dicionário Completo</button>
        <button class="subtab-btn" data-dpane="dpane-learn">🎓 Aprender Árabe (Offline)</button>
      </div>
      <div id="dpane-dict" class="dict-pane">
        <div class="card">
          <div class="card-header"><strong style="color:#fcd34d">Pesquisar Palavra</strong><span class="badge-soft" id="dict-count-badge">100+ palavras</span></div>
          <div class="zakat-form">
            <input type="text" id="dict-search-input" placeholder="Pesquisar em Português ou Árabe (ex: Abshir, água, casa)..." />
            <div class="jump-row">
              <select id="dict-cat-select" style="flex:1">
                <option value="all">Todas Categorias</option>
                <option value="Saudita & Saudações">Saudita & Saudações</option>
                <option value="Dia a Dia">Dia a Dia</option>
                <option value="Alimentação">Alimentação</option>
                <option value="Família">Família</option>
                <option value="Verbos">Verbos</option>
                <option value="Números">Números</option>
                <option value="Islã & Haramain">Islã & Haramain</option>
                <option value="Salvo Online">Salvas Online</option>
              </select>
              <button class="btn-primary" id="btn-dict-online">🌐 + Online</button>
            </div>
          </div>
        </div>
        <div id="dict-results-list" class="duas-list"></div>
      </div>
      <div id="dpane-learn" class="dict-pane hidden">
        <div class="card" style="text-align:center">
          <span class="badge-gold" id="ar-learn-cat">Curso Offline de Árabe</span>
          <div class="dua-ar" id="ar-learn-ar" style="text-align:center;font-size:34px;margin:14px 0 4px">أَبْشِر</div>
          <div id="ar-learn-tr" style="color:#3ED17E;font-weight:800;font-size:16px;margin-bottom:8px">Abshir</div>
          <p id="ar-learn-pt" class="hidden" style="color:#fcd34d;font-weight:800;margin-bottom:10px"></p>
          <button class="btn-audio-pill" id="btn-ar-learn-hear" style="margin-bottom:12px">🔊 Ouvir Pronúncia</button>
          <p class="muted" style="margin-bottom:8px">Qual é o significado desta palavra em português?</p>
          <div id="ar-learn-quiz-opts" class="quiz-options" style="text-align:left"></div>
          <button class="btn-primary full-width" id="btn-ar-learn-next" style="margin-top:12px">Próxima Palavra →</button>
        </div>
      </div>
    </section>

    <section id="page-tradutor" class="page-section">
      <div class="section-title">Tradutor Universal</div>
      <div class="section-sub">Tradução instantânea entre mais de 34 idiomas com áudio</div>
      <div class="card">
        <div class="zakat-form">
          <div class="jump-row"><select id="tr-from-lang" style="flex:1"></select><select id="tr-to-lang" style="flex:1"></select></div>
          <textarea id="tr-input-text" rows="3" placeholder="Escreva ou cole qualquer frase para traduzir..." style="width:100%;background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:12px;padding:12px;font-size:14px"></textarea>
          <button class="btn-primary full-width" id="btn-tr-run">🌍 Traduzir Agora</button>
        </div>
        <div id="tr-output-box" class="tafsir-inline-box" style="margin-top:12px;min-height:64px">A tradução aparecerá aqui.</div>
        <button class="btn-audio-pill full-width" id="btn-tr-speak" style="margin-top:10px">🔊 Ouvir Tradução</button>
      </div>
    </section>

    <section id="page-camera" class="page-section">
      <div class="section-title">Câmara Pro & Efeitos</div>
      <div class="section-sub">Qualidade máxima • 12 Filtros + Ajustes + Visualização Única Anti-Print</div>
      <div id="pro-cam-live-wrap" class="card" style="padding:10px">
        <div class="pro-cam-stage"><video id="pro-cam-video" autoplay playsinline muted></video></div>
        <div class="filter-row" id="cam-filters-row" style="margin:10px 0 6px"></div>
        <div class="zakat-form" style="gap:6px;margin-bottom:10px">
          <label>Brilho / Contraste / Saturação</label>
          <input type="range" id="cam-bright" min="60" max="150" value="100" />
          <input type="range" id="cam-contrast" min="60" max="160" value="100" />
          <input type="range" id="cam-sat" min="0" max="200" value="100" />
          <input type="text" id="cam-overlay-text" placeholder="Legenda ou texto dourado na foto (opcional)..." />
        </div>
        <div class="jump-row">
          <button class="btn-ghost" id="btn-cam-flip">🔄 Virar</button>
          <button class="btn-primary" id="btn-cam-snap" style="flex:1">📸 Tirar Foto em HD</button>
        </div>
      </div>
      <div id="pro-cam-preview-wrap" class="card hidden" style="padding:12px;text-align:center">
        <img id="pro-cam-result-img" src="" style="width:100%;border-radius:14px;margin-bottom:12px" />
        <div class="zakat-form">
          <button class="btn-primary full-width" id="btn-cam-send-once">🔒 Enviar Visualização Única (1x • Anti-Print)</button>
          <button class="btn-audio-pill full-width" id="btn-cam-send-chat">📤 Enviar Normal no Chat</button>
          <div class="jump-row">
            <button class="btn-ghost" id="btn-cam-save" style="flex:1">💾 Guardar no Celular</button>
            <button class="btn-mini" id="btn-cam-retake">↻ Nova Foto</button>
          </div>
        </div>
      </div>
    </section>

    <section id="page-grupos" class="page-section">
      <div class="section-head">
        <div><div class="section-title" style="margin-bottom:2px">Grupos Privados</div><p class="muted">Crie grupos com os irmãos que escolher</p></div>
        <button class="btn-primary" id="btn-open-new-group" style="padding:8px 12px;font-size:12px">➕ Criar</button>
      </div>
      <div id="v9-cgroups-list" class="duas-list"></div>
    </section>

    <section id="page-mapa" class="page-section">
      <div class="section-head">
        <div><div class="section-title" style="margin-bottom:2px">Mapa da Comunidade</div><p class="muted">Cidades e avenidas através dos IDs • Dono invisível</p></div>
        <button class="btn-primary" id="btn-loc-refresh" style="padding:8px 12px;font-size:12px">📍 GPS</button>
      </div>
      <p id="v9-loc-status" class="muted" style="margin-bottom:8px;color:#fcd34d"></p>
      <div id="v9-leaflet-map" style="width:100%;height:300px;border-radius:16px;border:1.5px solid var(--green-bright);margin-bottom:12px;z-index:1"></div>
      <div class="search-box"><input type="text" id="v9-loc-search" placeholder="🔍 Pesquisar por ID (ex: AQ-C806), nome ou avenida..." /></div>
      <div id="v9-loc-list" class="duas-list"></div>
    </section>
'''

if 'id="page-dicionario"' not in html:
    html = html.replace('</main>', new_pages + '\n  </main>')

v9_modals = '''
  <div id="v9-call-overlay" class="aq-fullscreen-overlay hidden" style="z-index:2800;flex-direction:column;justify-content:space-between;background:#040d0a;padding:18px">
    <div style="text-align:center;width:100%"><strong id="v9-call-title" style="font-size:20px;color:#fcd34d">📞 Chamada</strong><div id="v9-call-room-code" class="muted"></div></div>
    <div id="v9-remote-videos" class="v9-remote-grid"></div>
    <video id="v9-local-video" autoplay playsinline muted class="v9-local-pip hidden"></video>
    <div class="dua-actions" style="justify-content:center;width:100%;padding-bottom:14px">
      <button class="btn-mini" id="btn-v9-mute-call" style="padding:12px 16px">🎙️ Mic</button>
      <button class="btn-mini" id="btn-v9-cam-call" style="padding:12px 16px">📹 Cam</button>
      <button class="btn-primary" id="btn-v9-end-call" style="background:#ef4444;color:#fff;padding:12px 22px">📵 Desligar</button>
    </div>
  </div>

  <div id="v9-viewonce-modal" class="aq-fullscreen-overlay hidden" style="z-index:2850;background:#000;flex-direction:column;gap:12px">
    <div style="width:100%;display:flex;justify-content:space-between;align-items:center">
      <span class="badge-gold">🔒 VISUALIZAÇÃO ÚNICA • PRINT BLOQUEADO</span>
      <button class="btn-mini" id="btn-v9-vo-close">✕ Fechar</button>
    </div>
    <img id="v9-vo-img" src="" style="max-width:100%;max-height:76vh;border-radius:12px;object-fit:contain" />
    <p id="v9-vo-caption" class="muted"></p>
  </div>

  <div id="v9-new-group-modal" class="modal hidden">
    <div class="modal-card">
      <div class="modal-head"><h3>👥 Criar Novo Grupo</h3><button class="btn-mini" id="btn-cg-cancel">✕</button></div>
      <div class="modal-body">
        <div class="zakat-form">
          <input type="text" id="cg-name-input" placeholder="Nome do Grupo (ex: Grupo de Hifz)" />
          <label>Escolha os membros:</label>
          <div id="cg-members-pick" style="max-height:200px;overflow-y:auto"></div>
          <button class="btn-primary full-width" id="btn-cg-create">✅ Criar Grupo</button>
        </div>
      </div>
    </div>
  </div>

  <div id="v9-cg-room-modal" class="modal hidden" style="padding:0">
    <div class="modal-card" style="max-width:100%;height:100dvh;max-height:100dvh;border-radius:0">
      <div class="modal-head">
        <strong id="v9-cg-room-title">👥 Grupo</strong>
        <div style="display:flex;gap:6px">
          <button class="btn-mini" id="btn-cg-voice-call">📞</button>
          <button class="btn-mini" id="btn-cg-video-call">📹</button>
          <button class="btn-mini" id="btn-cg-room-close">✕</button>
        </div>
      </div>
      <div id="v9-cg-msgs" class="wa-messages-area" style="flex:1"></div>
      <div class="wa-composer"><input type="text" id="cg-msg-input" placeholder="Escreva no grupo..." /><button class="wa-send-btn" id="btn-cg-send">➤</button></div>
    </div>
  </div>
'''

if "v9-call-overlay" not in html:
    html = html.replace('<div id="toast" class="toast"></div>', v9_modals + '\n  <div id="toast" class="toast"></div>')

if "v9-suite.js" not in html:
    html = html.replace('<script src="license-v7.js"></script>', '<script src="license-v7.js"></script>\n  <script src="v9-suite.js"></script>')

with open("www/index.html", "w", encoding="utf-8") as f:
    f.write(html)

with open("www/style.css", "r", encoding="utf-8") as f:
    css = f.read()

if ".pro-cam-stage" not in css:
    css += """
.pro-cam-stage { width: 100%; aspect-ratio: 3/4; max-height: 52vh; background: #000; border-radius: 14px; overflow: hidden; }
.pro-cam-stage video { width: 100%; height: 100%; object-fit: cover; display: block; }
.v9-stickers-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; max-height: 150px; overflow-y: auto; }
.v9-st-item { background: var(--bg-card-2); border: 1px solid var(--border); border-radius: 10px; padding: 5px; aspect-ratio: 1/1; display: grid; place-items: center; }
.v9-st-item img { width: 100%; height: 100%; object-fit: contain; }
.v9-remote-grid { flex: 1; width: 100%; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; align-content: center; overflow-y: auto; padding: 12px 0; }
.v9-peer-tile { background: #0b1f18; border: 1.5px solid var(--green-bright); border-radius: 14px; overflow: hidden; position: relative; min-height: 160px; display: grid; place-items: center; }
.v9-peer-tile video { width: 100%; height: 100%; object-fit: cover; }
.v9-peer-tile span { position: absolute; bottom: 6px; left: 8px; background: rgba(0,0,0,.65); padding: 2px 8px; border-radius: 8px; font-size: 11px; font-weight: 800; }
.v9-local-pip { position: fixed; right: 16px; bottom: 86px; width: 104px; height: 142px; object-fit: cover; border-radius: 12px; border: 2px solid #fcd34d; z-index: 2810; background: #000; }
body.data-freeze-on img.channel-img, body.data-freeze-on .home-banner { opacity: 0.35; }
"""
    with open("www/style.css", "w", encoding="utf-8") as f:
        f.write(css)

print("Patch v9.0 aplicado com sucesso!")
