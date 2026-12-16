with open("www/index.html", "r", encoding="utf-8") as f:
    html = f.read()

# 1. Incluir quiz-6000.js e ustadh-online.js
if "quiz-6000.js" not in html:
    html = html.replace(
        '<script src="squad-quiz.js"></script>',
        '<script src="quiz-6000.js"></script>\n  <script src="ustadh-online.js"></script>\n  <script src="squad-quiz.js"></script>'
    )

# 2. Adicionar seletor de TODOS os 5 jogos no lobby da Squad
if "sq-game-select" not in html:
    html = html.replace(
        '<div class="sq-divider">CRIAR NOVA SQUAD (LÍDER)</div>',
        '''<div class="sq-divider">CRIAR NOVA SQUAD (2 A 10 JOGADORES)</div>
            <label>Escolha o Jogo Multiplayer:</label>
            <select id="sq-game-select">
              <option value="quiz">🧠 Quiz Islâmico (6.000 Perguntas Sem Repetir)</option>
              <option value="treasure">💎 Caça-Tesouro do Alcorão (30s Ao Vivo)</option>
              <option value="hifz">⚔️ Batalha de Hifz Ao Vivo (Completar Ayah)</option>
              <option value="jannah">🌿 Corrida do Mapa do Jannah (8 Níveis)</option>
              <option value="dice">🎲 Dado Mágico em Equipa</option>
            </select>'''
    )

# 3. Atualizar subtítulo da Squad para deixar claro 2 a 10 jogadores e todos os jogos
html = html.replace(
    "👥 MULTIPLAYER AO VIVO • ATÉ 10 JOGADORES",
    "👥 MULTIPLAYER (2 A 10 JOGADORES) • TODOS OS JOGOS"
)

# 4. Adicionar atalho direto "👥 Jogar em Multiplayer" dentro de cada jogo individual
shortcuts = [
    ('<button class="btn-primary full-width" id="btn-tr-start">', '<button class="btn-audio-pill full-width" style="margin-bottom:8px" onclick="openGameInSquad(\'treasure\')">👥 Jogar Caça-Tesouro em Multiplayer (2–10)</button>\n          <button class="btn-primary full-width" id="btn-tr-start">'),
    ('<button class="btn-ghost" id="btn-hifz-reset">Zerar Placar</button>', '<button class="btn-ghost" id="btn-hifz-reset">Zerar Placar</button>\n            <button class="btn-audio-pill full-width" style="margin-top:6px" onclick="openGameInSquad(\'hifz\')">👥 Jogar Batalha de Hifz Online (2–10 Amigos)</button>'),
    ('<div id="jannah-map" class="jannah-map"></div>', '<button class="btn-audio-pill full-width" style="margin-bottom:10px" onclick="openGameInSquad(\'jannah\')">👥 Corrida do Mapa do Jannah Multiplayer (2–10)</button>\n          <div id="jannah-map" class="jannah-map"></div>'),
    ('<button class="btn-primary full-width" id="btn-roll-dice"', '<button class="btn-audio-pill full-width" style="margin-bottom:8px" onclick="openGameInSquad(\'dice\')">👥 Jogar Dado Mágico em Equipa (2–10)</button>\n          <button class="btn-primary full-width" id="btn-roll-dice"'),
    ('<button class="btn-ghost full-width" id="btn-share-quiz">', '<button class="btn-audio-pill full-width" style="margin-bottom:8px" onclick="openGameInSquad(\'quiz\')">👥 Jogar Quiz 6.000 em Squad Multiplayer (2–10)</button>\n        <button class="btn-ghost full-width" id="btn-share-quiz">')
]
for old, new in shortcuts:
    if old in html and new not in html:
        html = html.replace(old, new, 1)

with open("www/index.html", "w", encoding="utf-8") as f:
    f.write(html)

print("Patch v5.0 aplicado com sucesso!")
