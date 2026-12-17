// =========================================================
// AHLUL QUR'AN v7.0 • TESOURO ISLÂMICO COMPLETO
// ADHKAR MANHÃ/NOITE • KHATM 30 JUZ • HAJJ/UMRAH • SAHABA • GLOSSÁRIO
// =========================================================

const ADHKAR_DATA = [
  { period: "manha", title: "Súplica de Proteção da Manhã", tr: "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i wa huwas-Sami'ul-Alim", pt: "Em nome de Allah, com cujo nome nada na terra nem nos céus pode causar dano, e Ele é o Ouvinte, o Onisciente.", target: 3 },
  { period: "manha", title: "Gratidão pelo Novo Dia", tr: "Asbahna wa asbahal-mulku lillah, wal-hamdu lillah", pt: "Alcançamos a manhã e toda a soberania pertence a Allah; todos os louvores pertencem a Ele.", target: 1 },
  { period: "manha", title: "Satisfação com a Fé", tr: "Raditu billahi Rabban, wa bil-Islami dinan, wa bi-Muhammadin nabiyyan", pt: "Estou satisfeito com Allah como Senhor, com o Islã como religião e com Muhammad ﷺ como Profeta.", target: 3 },
  { period: "manha", title: "Louvor e Glorificação", tr: "SubhanAllahi wa bihamdihi", pt: "Glória a Allah e louvores a Ele.", target: 33 },
  { period: "noite", title: "Proteção da Noite (Al-Ikhlas, Al-Falaq, An-Nas)", tr: "Recitar as 3 últimas Suratas do Alcorão (Al-Ikhlas, Al-Falaq e An-Nas) 3 vezes ao anoitecer.", pt: "Escudo espiritual recomendado todas as noites antes de descansar.", target: 3 },
  { period: "noite", title: "Soberania da Noite", tr: "Amsayna wa amsal-mulku lillah, wal-hamdu lillah", pt: "Alcançamos a noite e toda a soberania pertence a Allah.", target: 1 },
  { period: "noite", title: "Pedido de Perdão (Istighfar)", tr: "Astaghfirullaha wa atubu ilayh", pt: "Peço perdão a Allah e volto-me a Ele em arrependimento.", target: 33 },
  { period: "noite", title: "Bênçãos sobre o Profeta ﷺ", tr: "Allahumma salli wa sallim ala nabiyyina Muhammad", pt: "Ó Allah, envia paz e bênçãos sobre o nosso Profeta Muhammad.", target: 10 }
];

const HAJJ_UMRAH_STEPS = [
  { step: "1. Ihram (Estado de Consagração)", desc: "Tomar banho ritual, vestir a roupa simples de Ihram (para homens), fazer a intenção no Miqat e recitar a Talbiyah ('Labbayk Allahumma labbayk')." },
  { step: "2. Tawaf (7 Voltas na Kaaba)", desc: "Entrar em Masjid al-Haram e dar 7 voltas completas ao redor da Kaaba no sentido anti-horário, com súplicas e lembrança de Allah." },
  { step: "3. Sa'y (Entre Safa e Marwah)", desc: "Caminhar 7 percursos entre as colinas de Safa e Marwah, recordando a confiança de Hajar em Allah." },
  { step: "4. Dia de Arafah (9 de Dhul-Hijjah — Hajj)", desc: "Permanecer na planície de Arafah em oração, reflexão e súplicas sinceras até o pôr do sol — o pilar central do Hajj." },
  { step: "5. Muzdalifah, Mina e Sacrifício (10 de Dhul-Hijjah)", desc: "Passar a noite em Muzdalifah, realizar o apedrejamento simbólico em Mina (Jamarat), oferecer o sacrifício e cortar/raspar o cabelo (Halq ou Taqsir)." }
];

const SAHABA_BIOS = [
  { name: "Abu Bakr As-Siddiq (RA)", role: "1º Califa • O Verídico", bio: "Companheiro inseparável do Profeta ﷺ na Hégira, primeiro homem adulto a aceitar o Islã e exemplo supremo de generosidade e firmeza." },
  { name: "Umar ibn al-Khattab (RA)", role: "2º Califa • Al-Faruq", bio: "Conhecido pela justiça rigorosa, humildade na liderança e expansão da segurança e organização administrativa do Estado Islâmico." },
  { name: "Uthman ibn Affan (RA)", role: "3º Califa • Dhun-Nurayn", bio: "Famoso pela modéstia, filantropia (comprou o poço de Rumah para os muçulmanos) e pela padronização do Mushaf oficial do Alcorão." },
  { name: "Ali ibn Abi Talib (RA)", role: "4º Califa • Porta do Conhecimento", bio: "Primo e genro do Profeta ﷺ, primeiro jovem a abraçar o Islã, célebre pela coragem, eloquência e sabedoria jurídica." },
  { name: "Khadija bint Khuwaylid (RA)", role: "Mãe dos Crentes", bio: "Primeira esposa do Profeta ﷺ e primeira pessoa a crer na revelação; foi seu maior apoio emocional e financeiro nos anos difíceis de Meca." },
  { name: "Bilal ibn Rabah (RA)", role: "1º Muadhin do Islã", bio: "Resistiu à perseguição repetindo 'Ahad, Ahad' (Um só Deus) e foi escolhido pelo Profeta ﷺ para entoar o primeiro chamado à oração." }
];

const ISLAM_GLOSSARY = [
  ["Tawhid", "Crença na Unicidade absoluta de Allah."],
  ["Taqwa", "Consciência constante de Allah que guia boas escolhas."],
  ["Ihsan", "Adorar a Allah com excelência, como se O estivesse vendo."],
  ["Barakah", "Bênção divina que faz o bem se multiplicar."],
  ["Sabr", "Paciência firme e serena diante das provações."],
  ["Tawakkul", "Fazer a própria parte e confiar o resultado plenamente em Allah."],
  ["Sadaqah", "Caridade voluntária em forma de bens, ajuda ou até um sorriso."],
  ["Niyyah", "Intenção sincera no coração antes de cada ato de adoração."],
  ["Ummah", "Comunidade global unida pela fé islâmica."],
  ["Adab", "Boas maneiras, respeito aos pais, vizinhos e ética diária."],
  ["Ruqyah", "Busca de proteção e cura espiritual recitando o Alcorão e súplicas proféticas."],
  ["Khatm", "Conclusão da leitura completa dos 30 Juz do Sagrado Alcorão."]
];

function renderAdhkar(period = "manha") {
  const box = $("adhkar-list");
  if (!box) return;
  const counts = JSON.parse(localStorage.getItem("aq_adhkar_" + todayKey()) || "{}");
  box.innerHTML = "";
  ADHKAR_DATA.filter((a) => a.period === period).forEach((a, idx) => {
    const key = `${period}_${idx}`;
    const cur = counts[key] || 0;
    const done = cur >= a.target;
    const card = document.createElement("div");
    card.className = "dua-card";
    card.style.borderColor = done ? "#3ED17E" : "var(--border)";
    card.innerHTML = `
      <div class="card-header" style="margin-bottom:4px">
        <strong>${a.title}</strong>
        <span class="badge-gold">${cur}/${a.target} ${done ? "✓" : ""}</span>
      </div>
      <div class="muted" style="font-style:italic;margin-bottom:6px">${a.tr}</div>
      <p style="font-size:13px;line-height:1.5">${a.pt}</p>
      <div class="dua-actions">
        <button class="btn-primary btn-adh-tap" style="padding:7px 14px;font-size:12px">+1 Contar</button>
        <button class="btn-audio-pill btn-adh-voice">🎧 Ouvir</button>
      </div>
    `;
    card.querySelector(".btn-adh-tap").onclick = () => {
      counts[key] = Math.min(a.target, (counts[key] || 0) + 1);
      localStorage.setItem("aq_adhkar_" + todayKey(), JSON.stringify(counts));
      if (navigator.vibrate) navigator.vibrate(20);
      renderAdhkar(period);
    };
    const vb = card.querySelector(".btn-adh-voice");
    vb.onclick = () => speakText(`${a.title}. ${a.pt}`, "pt", vb);
    box.appendChild(card);
  });
}

function renderKhatmTracker() {
  const grid = $("khatm-juz-grid");
  if (!grid) return;
  const done = JSON.parse(localStorage.getItem("aq_khatm_juz") || "[]");
  if ($("khatm-progress-lbl")) $("khatm-progress-lbl").textContent = `${done.length}/30 Juz concluídos`;
  if ($("khatm-bar")) $("khatm-bar").style.width = `${Math.round((done.length / 30) * 100)}%`;

  grid.innerHTML = "";
  for (let j = 1; j <= 30; j++) {
    const isDone = done.includes(j);
    const cell = document.createElement("button");
    cell.className = `ch30-cell ${isDone ? "done" : ""}`;
    cell.innerHTML = `<strong>Juz ${j}</strong><span>${isDone ? "✓ Lido" : "Marcar"}</span>`;
    cell.onclick = () => {
      const next = isDone ? done.filter((x) => x !== j) : [...done, j];
      localStorage.setItem("aq_khatm_juz", JSON.stringify(next));
      renderKhatmTracker();
    };
    grid.appendChild(cell);
  }
}

function renderIslamicPlusAll() {
  renderAdhkar("manha");
  renderKhatmTracker();

  const hBox = $("hajj-guide-list");
  if (hBox) {
    hBox.innerHTML = HAJJ_UMRAH_STEPS.map((s) => `
      <div class="dua-card"><strong>🕋 ${s.step}</strong><p class="muted" style="margin-top:5px;line-height:1.55">${s.desc}</p></div>
    `).join("");
  }

  const sBox = $("sahaba-list");
  if (sBox) {
    sBox.innerHTML = SAHABA_BIOS.map((s) => `
      <div class="dua-card"><div class="card-header" style="margin-bottom:4px"><strong>🌟 ${s.name}</strong><span class="badge-soft">${s.role}</span></div><p style="font-size:13px;line-height:1.55;color:#d1fae5">${s.bio}</p></div>
    `).join("");
  }

  const gBox = $("glossary-list");
  if (gBox) {
    gBox.innerHTML = ISLAM_GLOSSARY.map(([term, def]) => `
      <div class="dua-card" style="padding:10px 13px"><strong style="color:#fcd34d">${term}:</strong> <span style="font-size:13px;color:#d1fae5">${def}</span></div>
    `).join("");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(renderIslamicPlusAll, 200);
  document.querySelectorAll("#adhkar-period-tabs .chip").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#adhkar-period-tabs .chip").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      renderAdhkar(b.dataset.period);
    };
  });
});
