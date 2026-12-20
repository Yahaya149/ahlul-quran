with open("www/index.html", "r", encoding="utf-8") as f:
    html = f.read()

# 1. Meta tags PWA para iPhone/iOS no <head>
if 'rel="manifest"' not in html:
    ios_head = '''<link rel="manifest" href="manifest.json" />
  <link rel="apple-touch-icon" href="logo.png" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Ahlul Qur'an" />
  <title>Ahlul Qur'an'''
    html = html.replace('<title>Ahlul Qur\'an', ios_head)

# 2. Banner de instalação iPhone na Home
if "ios-install-banner" not in html:
    ios_banner = '''<div id="ios-install-banner" class="card hidden" style="border-color:#60A5FA;background:linear-gradient(135deg,#0f2544,#071426)">
        <div class="card-header" style="margin-bottom:4px">
          <strong style="color:#93C5FD">📱 Instalar no iPhone (iOS)</strong>
          <button class="btn-mini" id="btn-ios-hint-close">✕</button>
        </div>
        <p class="muted" style="color:#dbeafe">No Safari, toque no botão <strong>Partilhar (↑)</strong> lá em baixo e escolha <strong>"Adicionar ao Ecrã Principal"</strong> para usar o Ahlul Qur'an offline com o ícone dourado!</p>
      </div>
      <div class="love-reminder-card"'''
    html = html.replace('<div class="love-reminder-card"', ios_banner)

# 3. Itens no Menu Lateral + Atalhos da Home (10 Tesouros Offline + Sticker Studio)
if 'data-page="tesouros10"' not in html:
    html = html.replace(
        '<button class="nav-item" data-page="dicionario">',
        '<button class="nav-item" data-page="tesouros10"><span class="nav-icon">💎</span> 10 Tesouros Offline</button>\n      <button class="nav-item" data-page="stickers"><span class="nav-icon">✨</span> Sticker Studio (WhatsApp)</button>\n      <button class="nav-item" data-page="dicionario">'
    )
    html = html.replace(
        '<button class="quick-tile" onclick="navegarPara(\'dicionario\')">',
        '<button class="quick-tile haq-tile" onclick="navegarPara(\'tesouros10\')"><span>💎</span><strong>10 Tesouros</strong><small>100% Offline</small></button>\n        <button class="quick-tile" onclick="navegarPara(\'stickers\')"><span>✨</span><strong>Stickers WA</strong><small>Estilo Sticker.ly</small></button>\n        <button class="quick-tile" onclick="navegarPara(\'dicionario\')">'
    )

# 4. Páginas: Sticker Studio + 10 Partes Preciosas Offline
v10_pages = '''
    <!-- ==================== 18. AHLUL STICKER STUDIO (ESTILO STICKER.LY) ==================== -->
    <section id="page-stickers" class="page-section">
      <div class="section-title">Ahlul Sticker Studio</div>
      <div class="section-sub">Estilo Sticker.ly • Pacotes Islâmicos Prontos + Criador + Enviar para WhatsApp</div>

      <div class="card">
        <span class="badge-gold">🎨 CRIAR STICKER PARA WHATSAPP (512×512)</span>
        <div style="text-align:center;margin:10px 0">
          <canvas id="v10-maker-canvas" width="512" height="512" style="width:180px;height:180px;border-radius:16px;background:rgba(255,255,255,.04);border:1px dashed #fcd34d"></canvas>
        </div>
        <div class="zakat-form">
          <input type="file" id="st-maker-file" accept="image/*" />
          <div class="jump-row">
            <select id="st-maker-shape" style="flex:1">
              <option value="circle">Redondo (Medalhão)</option>
              <option value="rounded">Quadrado Arredondado</option>
              <option value="square">Quadrado Clássico</option>
            </select>
            <input type="text" id="st-maker-text" placeholder="Texto no sticker..." style="flex:1" />
          </div>
          <div class="jump-row">
            <button class="btn-primary" id="btn-st-save-pack" style="flex:1">💾 Salvar no App</button>
            <button class="btn-audio-pill" id="btn-st-export-wa" style="flex:1">📲 Enviar p/ WhatsApp</button>
          </div>
        </div>
      </div>

      <h3 class="sub-heading">✨ Pacote Islâmico Oficial (Toque 💬 Chat ou WA WhatsApp)</h3>
      <div id="v10-preset-stickers" class="v10-st-grid"></div>

      <h3 class="sub-heading">📁 Meus Stickers Criados</h3>
      <div id="v10-custom-stickers" class="v10-st-grid"></div>
    </section>

    <!-- ==================== 19. 10 PARTES PRECIOSAS 100% OFFLINE ==================== -->
    <section id="page-tesouros10" class="page-section">
      <div class="section-title">10 Tesouros Offline</div>
      <div class="section-sub">10 ferramentas islâmicas preciosas e infinitas • 0 MB de internet</div>

      <div class="filter-row" id="v10-subtabs">
        <button class="chip active" data-t10="t10-cards">1. Cartões HD</button>
        <button class="chip" data-t10="t10-muh">2. Muhasabah</button>
        <button class="chip" data-t10="t10-qada">3. Qada</button>
        <button class="chip" data-t10="t10-mirath">4. Herança</button>
        <button class="chip" data-t10="t10-sunnah">5. Sunnahs</button>
        <button class="chip" data-t10="t10-ist">6. Istighfar ∞</button>
        <button class="chip" data-t10="t10-iman">7. 6 Iman</button>
        <button class="chip" data-t10="t10-names">8. Nomes</button>
        <button class="chip" data-t10="t10-hifz">9. Plano Hifz</button>
        <button class="chip" data-t10="t10-heart">10. Coração</button>
      </div>

      <div id="t10-cards" class="v10-pane card" style="text-align:center">
        <h3 style="margin-bottom:8px">🎨 1. Gerador Infinito de Cartões Islâmicos</h3>
        <canvas id="v10-card-canvas" width="800" height="800" style="width:100%;max-width:340px;border-radius:16px;margin-bottom:10px"></canvas>
        <input type="text" id="v10-card-custom-txt" class="full-width" placeholder="Opcional: escreva a sua própria frase..." style="background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:10px;margin-bottom:8px" />
        <div class="jump-row">
          <button class="btn-primary" id="btn-v10-card-new" style="flex:1">🎲 Gerar Novo</button>
          <button class="btn-audio-pill" id="btn-v10-card-save" style="flex:1">💾 Guardar HD</button>
        </div>
      </div>

      <div id="t10-muh" class="v10-pane card hidden">
        <div class="card-header"><h3>🛡️ 2. Diário de Muhasabah</h3><span class="badge-gold" id="v10-muh-score">0/10</span></div>
        <p class="muted" style="margin-bottom:10px">Avalie a sua jornada espiritual todos os dias antes de dormir:</p>
        <div id="v10-muhasabah-list" class="duas-list"></div>
      </div>

      <div id="t10-qada" class="v10-pane card hidden">
        <h3 style="margin-bottom:6px">🕌 3. Rastreador de Qada (Reposição)</h3>
        <p class="muted" style="margin-bottom:10px">Anote orações ou dias de jejum perdidos e marque cada reposição feita:</p>
        <div id="v10-qada-list" class="duas-list"></div>
      </div>

      <div id="t10-mirath" class="v10-pane card hidden">
        <h3 style="margin-bottom:8px">⚖️ 4. Calculadora de Herança (Mirath)</h3>
        <div class="zakat-form">
          <input type="number" id="mir-total" placeholder="Valor líquido total dos bens..." min="0" />
          <select id="mir-spouse">
            <option value="none">Sem cônjuge vivo</option>
            <option value="wife">Esposa(s) viva(s)</option>
            <option value="husband">Marido vivo</option>
          </select>
          <div style="display:flex;gap:14px;font-size:13px">
            <label><input type="checkbox" id="mir-father" /> Pai vivo</label>
            <label><input type="checkbox" id="mir-mother" /> Mãe viva</label>
          </div>
          <div class="jump-row">
            <input type="number" id="mir-sons" placeholder="Nº Filhos" min="0" value="0" />
            <input type="number" id="mir-daughters" placeholder="Nº Filhas" min="0" value="0" />
          </div>
          <button class="btn-primary full-width" id="btn-mir-calc">Calcular Quotas</button>
        </div>
        <div id="mir-result" class="tafsir-inline-box hidden" style="margin-top:10px"></div>
      </div>

      <div id="t10-sunnah" class="v10-pane card hidden">
        <h3 style="margin-bottom:10px">🌿 5. Guia de Sunnahs do Dia & Sexta-feira</h3>
        <div id="v10-sunnah-list" class="duas-list"></div>
      </div>

      <div id="t10-ist" class="v10-pane card hidden" style="text-align:center">
        <h3 style="margin-bottom:12px">📿 6. Contador Infinito de Istighfar & Salawat</h3>
        <div class="hero-grid">
          <div class="card" style="background:var(--bg-card-2)">
            <small class="muted">Astaghfirullah</small>
            <div class="big-time" id="v10-ist-num">0</div>
            <button class="btn-primary full-width" id="btn-v10-ist-tap">+1 Istighfar</button>
          </div>
          <div class="card" style="background:var(--bg-card-2)">
            <small class="muted">Salawat ﷺ</small>
            <div class="big-time" id="v10-sal-num" style="color:#fcd34d">0</div>
            <button class="btn-audio-pill full-width" id="btn-v10-sal-tap">+1 Salawat</button>
          </div>
        </div>
      </div>

      <div id="t10-iman" class="v10-pane card hidden">
        <h3 style="margin-bottom:10px">🏛️ 7. Os 6 Artigos do Iman (Aqidah)</h3>
        <div id="v10-iman-list" class="duas-list"></div>
      </div>

      <div id="t10-names" class="v10-pane card hidden">
        <h3 style="margin-bottom:8px">👶 8. Nomes Islâmicos e Significados</h3>
        <div class="jump-row" style="margin-bottom:10px">
          <input type="text" id="v10-names-search" placeholder="Pesquisar nome..." style="flex:1;background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px" />
          <select id="v10-names-gender" style="background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px">
            <option value="all">Todos</option>
            <option value="M">Meninos</option>
            <option value="F">Meninas</option>
          </select>
        </div>
        <div id="v10-names-list" class="duas-list"></div>
      </div>

      <div id="t10-hifz" class="v10-pane card hidden">
        <h3 style="margin-bottom:8px">📅 9. Planejador Personalizado de Hifz</h3>
        <div class="zakat-form">
          <select id="hifz-goal-select">
            <option value="564">Juz Amma — 30º Juz (564 Ayat)</option>
            <option value="286">Surata Al-Baqara (286 Ayat)</option>
            <option value="6236">Alcorão Completo (6.236 Ayat)</option>
          </select>
          <input type="number" id="hifz-per-day" value="5" min="1" placeholder="Quantos Ayat por dia?" />
          <button class="btn-primary full-width" id="btn-hifz-calc">Calcular Meta de Memorização</button>
        </div>
        <div id="hifz-plan-out" class="tafsir-inline-box hidden" style="margin-top:10px"></div>
      </div>

      <div id="t10-heart" class="v10-pane card hidden">
        <h3 style="margin-bottom:8px">💚 10. Remédios do Coração (Como te sentes?)</h3>
        <div class="filter-row" id="v10-heart-chips">
          <button class="chip active" data-emo="ansiedade">😟 Ansiedade</button>
          <button class="chip" data-emo="tristeza">😢 Tristeza</button>
          <button class="chip" data-emo="raiva">😠 Raiva</button>
          <button class="chip" data-emo="medo">😨 Medo</button>
          <button class="chip" data-emo="culpa">😔 Culpa</button>
          <button class="chip" data-emo="gratidao">😊 Gratidão</button>
        </div>
        <div id="v10-heart-out" class="tafsir-inline-box"></div>
      </div>
    </section>
'''

if 'id="page-tesouros10"' not in html:
    html = html.replace('</main>', v10_pages + '\n  </main>')

# 5. Tela de Chamada a Tocar (Incoming Call Fullscreen)
incoming_ui = '''
  <div id="v10-incoming-call" class="aq-fullscreen-overlay hidden" style="z-index:2900;background:radial-gradient(circle at center,#0d3b2b,#040a08);flex-direction:column;gap:18px;text-align:center">
    <div style="width:104px;height:104px;border-radius:50%;background:rgba(47,174,100,.2);border:3px solid #fcd34d;display:grid;place-items:center;font-size:48px;animation:spin 6s linear infinite">📞</div>
    <div>
      <h2 id="v10-inc-caller" style="color:#fcd34d;font-size:26px">Irmão</h2>
      <p id="v10-inc-type" class="muted" style="font-size:15px;margin-top:6px">Chamada a tocar...</p>
    </div>
    <div style="display:flex;gap:22px;margin-top:20px">
      <button class="btn-primary" id="btn-v10-decline" style="background:#ef4444;color:#fff;padding:15px 24px;border-radius:999px">📵 Recusar</button>
      <button class="btn-primary" id="btn-v10-accept" style="padding:15px 26px;border-radius:999px">✅ Atender</button>
    </div>
  </div>
'''
if "v10-incoming-call" not in html:
    html = html.replace('<div id="toast" class="toast"></div>', incoming_ui + '\n  <div id="toast" class="toast"></div>')

# 6. Carregar os 3 scripts da v10.0
if "v10-calls-fix.js" not in html:
    html = html.replace(
        '<script src="v9-suite.js"></script>',
        '<script src="v9-suite.js"></script>\n  <script src="v10-calls-fix.js"></script>\n  <script src="v10-stickers.js"></script>\n  <script src="v10-offline-10.js"></script>'
    )

with open("www/index.html", "w", encoding="utf-8") as f:
    f.write(html)

with open("www/style.css", "r", encoding="utf-8") as f:
    css = f.read()

if ".v10-st-grid" not in css:
    css += """
.v10-st-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; margin-bottom: 14px; }
.v10-st-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 14px; padding: 7px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.v10-st-card img { width: 100%; aspect-ratio: 1/1; object-fit: contain; }
.v10-st-btns { display: flex; gap: 5px; width: 100%; justify-content: center; }
"""
    with open("www/style.css", "w", encoding="utf-8") as f:
        f.write(css)

print("Patch v10.0 aplicado com sucesso!")
