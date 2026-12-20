// =========================================================
// AHLUL QUR'AN v10.0 • 10 PARTES PRECIOSAS 100% OFFLINE (QUASE INFINITAS)
// =========================================================

// 1. GERADOR INFINITO DE CARTÕES ISLÂMICOS HD
const CARD_OPENINGS = [
  "Lembra-te sempre:", "Para iluminar o teu dia:", "Conselho para o coração:",
  "Paz para a tua alma:", "Sabedoria de fé:", "Força espiritual:"
];
const CARD_WISDOMS = [
  "Com toda dificuldade Allah prepara uma facilidade maior.",
  "Quem confia em Allah nunca caminha sozinho nas provações.",
  "A gratidão transforma o pouco em abundância abençoada (Barakah).",
  "Cada passo paciente em direção ao bem tem recompensa eterna.",
  "Guarda a tua língua, purifica a tua intenção e a paz habitará o teu peito.",
  "A oração sincera é o descanso do coração cansado.",
  "Um sorriso verdadeiro e uma palavra gentil valem como caridade.",
  "Nunca subestimes um pequeno ato de bondade feito com constância.",
  "O arrependimento sincero abre portas que pareciam fechadas para sempre.",
  "Honrar os pais é uma das chaves mais rápidas para as bênçãos na vida.",
  "Quando o mundo pesar, a prostração (Sujud) levanta a tua alma.",
  "Aprende o Alcorão e deixa a sua luz guiar as tuas decisões diárias."
];
const CARD_CLOSINGS = [
  "Alhamdulillah em todas as situações.",
  "SubhanAllah • Alhamdulillah • Allahu Akbar",
  "Que Allah abençoe o teu lar e a tua família.",
  "Ahlul Qur'an • Yayzy Islam Offline"
];
const CARD_THEMES = [
  ["#072b20", "#020e0a", "#fcd34d"],
  ["#172554", "#060b1c", "#93c5fd"],
  ["#3b1c06", "#140902", "#fde047"],
  ["#2e1065", "#0e0521", "#f0abfc"],
  ["#064e3b", "#022c22", "#6ee7b7"]
];

function drawInfiniteIslamicCard() {
  const cv = $("v10-card-canvas");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const th = CARD_THEMES[Math.floor(Math.random() * CARD_THEMES.length)];
  const op = CARD_OPENINGS[Math.floor(Math.random() * CARD_OPENINGS.length)];
  const wd = ($("v10-card-custom-txt")?.value || "").trim() || CARD_WISDOMS[Math.floor(Math.random() * CARD_WISDOMS.length)];
  const cl = CARD_CLOSINGS[Math.floor(Math.random() * CARD_CLOSINGS.length)];

  const grad = ctx.createLinearGradient(0, 0, 800, 800);
  grad.addColorStop(0, th[0]); grad.addColorStop(1, th[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 800, 800);

  ctx.strokeStyle = th[2]; ctx.lineWidth = 8; ctx.strokeRect(30, 30, 740, 740);
  ctx.lineWidth = 2; ctx.strokeRect(48, 48, 704, 704);

  ctx.fillStyle = th[2]; ctx.textAlign = "center";
  ctx.font = "bold 44px sans-serif"; ctx.fillText("☪", 400, 128);
  ctx.font = "bold 28px sans-serif"; ctx.fillText(op.toUpperCase(), 400, 200);

  // Quebra de linha automática
  ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 40px sans-serif";
  const words = wd.split(" ");
  let line = "", y = 320;
  for (const w of words) {
    const test = line + w + " ";
    if (ctx.measureText(test).width > 620 && line) {
      ctx.fillText(line.trim(), 400, y); line = w + " "; y += 58;
    } else line = test;
  }
  ctx.fillText(line.trim(), 400, y);

  ctx.fillStyle = th[2]; ctx.font = "italic 24px sans-serif";
  ctx.fillText(cl, 400, 690);
}

// 2. DIÁRIO DE MUHASABAH (AUTOAVALIAÇÃO DIÁRIA)
const MUHASABAH_ITEMS = [
  "Fiz as 5 orações no horário",
  "Li pelo menos 1 página ou 10 versículos do Alcorão",
  "Fiz Adhkar da manhã ou da noite",
  "Pedi perdão a Allah (Istighfar)",
  "Enviei bênçãos (Salawat) sobre o Profeta ﷺ",
  "Tratei meus pais e família com bondade",
  "Evitei fofoca, mentira e palavras duras",
  "Pratiquei alguma caridade (ou sorriso/ajuda)",
  "Rezei Sunnah (Duha, Rawatib ou Witr)",
  "Dormi com Wudu e coração perdoado"
];

function renderMuhasabah() {
  const box = $("v10-muhasabah-list");
  if (!box) return;
  const key = "aq_muh_" + todayKey();
  const stateMap = JSON.parse(localStorage.getItem(key) || "{}");
  let done = 0;
  box.innerHTML = "";
  MUHASABAH_ITEMS.forEach((label, idx) => {
    const ok = Boolean(stateMap[idx]);
    if (ok) done++;
    const btn = document.createElement("button");
    btn.className = `jannah-check-btn ${ok ? "done" : ""}`;
    btn.style.width = "100%";
    btn.textContent = `${ok ? "✅ " : "⬜ "}${label}`;
    btn.onclick = () => {
      stateMap[idx] = !ok;
      localStorage.setItem(key, JSON.stringify(stateMap));
      renderMuhasabah();
    };
    box.appendChild(btn);
  });
  if ($("v10-muh-score")) $("v10-muh-score").textContent = `${done}/${MUHASABAH_ITEMS.length} hoje (${Math.round((done / MUHASABAH_ITEMS.length) * 100)}%)`;
}

// 3. RASTREADOR DE QADA (ORAÇÕES E JEJUNS EM FALTA)
function renderQadaTracker() {
  const box = $("v10-qada-list");
  if (!box) return;
  const q = JSON.parse(localStorage.getItem("aq_qada_v10") || '{"Fajr":0,"Dhuhr":0,"Asr":0,"Maghrib":0,"Isha":0,"Jejum (Dias)":0}');
  box.innerHTML = "";
  Object.keys(q).forEach((k) => {
    const row = document.createElement("div");
    row.className = "dua-card";
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:10px 12px";
    row.innerHTML = `
      <div><strong>${k}</strong><div class="muted">Restantes: <strong style="color:#fcd34d">${q[k]}</strong></div></div>
      <div style="display:flex;gap:6px">
        <button class="btn-mini btn-q-add">+10</button>
        <button class="btn-mini btn-q-add1">+1</button>
        <button class="btn-primary btn-q-done" style="padding:6px 12px;font-size:12px">-1 Pago ✓</button>
      </div>
    `;
    row.querySelector(".btn-q-add").onclick = () => { q[k] += 10; localStorage.setItem("aq_qada_v10", JSON.stringify(q)); renderQadaTracker(); };
    row.querySelector(".btn-q-add1").onclick = () => { q[k] += 1; localStorage.setItem("aq_qada_v10", JSON.stringify(q)); renderQadaTracker(); };
    row.querySelector(".btn-q-done").onclick = () => { q[k] = Math.max(0, q[k] - 1); localStorage.setItem("aq_qada_v10", JSON.stringify(q)); renderQadaTracker(); showToast(`MashaAllah! 1 ${k} reposto.`); };
    box.appendChild(row);
  });
}

// 4. CALCULADORA DE HERANÇA ISLÂMICA (MIRATH — GUIA SIMPLIFICADO)
function calcMirath() {
  const total = Number($("mir-total").value || 0);
  const spouseType = $("mir-spouse").value; // none | wife | husband
  const father = $("mir-father").checked;
  const mother = $("mir-mother").checked;
  const sons = Number($("mir-sons").value || 0);
  const daughters = Number($("mir-daughters").value || 0);
  const out = $("mir-result");
  if (total <= 0) { out.innerHTML = "Digite o valor líquido da herança (após dívidas e despesas funerárias)."; out.classList.remove("hidden"); return; }

  const hasKids = sons > 0 || daughters > 0;
  let rem = 1.0;
  const lines = [];

  if (spouseType === "husband") {
    const share = hasKids ? 0.25 : 0.5;
    rem -= share;
    lines.push(`• Marido: ${(share * 100).toFixed(1)}% (${(total * share).toLocaleString("pt-PT", { maximumFractionDigits: 2 })})`);
  } else if (spouseType === "wife") {
    const share = hasKids ? 0.125 : 0.25;
    rem -= share;
    lines.push(`• Esposa(s): ${(share * 100).toFixed(1)}% (${(total * share).toLocaleString("pt-PT", { maximumFractionDigits: 2 })})`);
  }

  if (mother) {
    const share = hasKids ? 1 / 6 : 1 / 3;
    rem -= share;
    lines.push(`• Mãe: ${(share * 100).toFixed(1)}% (${(total * share).toLocaleString("pt-PT", { maximumFractionDigits: 2 })})`);
  }
  if (father) {
    const share = hasKids ? 1 / 6 : rem;
    rem -= share;
    lines.push(`• Pai: ${(share * 100).toFixed(1)}% (${(total * share).toLocaleString("pt-PT", { maximumFractionDigits: 2 })})`);
  }

  if (sons > 0) {
    const parts = sons * 2 + daughters;
    const eachSon = (rem * 2) / parts;
    const eachDau = rem / parts;
    lines.push(`• Cada Filho (${sons}): ${(eachSon * 100).toFixed(1)}% (${(total * eachSon).toLocaleString("pt-PT", { maximumFractionDigits: 2 })})`);
    if (daughters > 0) lines.push(`• Cada Filha (${daughters}): ${(eachDau * 100).toFixed(1)}% (${(total * eachDau).toLocaleString("pt-PT", { maximumFractionDigits: 2 })})`);
  } else if (daughters > 0) {
    const dTotal = daughters === 1 ? Math.min(rem, 0.5) : Math.min(rem, 2 / 3);
    const eachDau = dTotal / daughters;
    lines.push(`• Cada Filha (${daughters}): ${(eachDau * 100).toFixed(1)}% (${(total * eachDau).toLocaleString("pt-PT", { maximumFractionDigits: 2 })})`);
  }

  out.innerHTML = `<strong>⚖️ Partilha Estimada (Mirath):</strong><br/><div style="margin:8px 0;line-height:1.7">${lines.join("<br/>")}</div><small class="muted">Guia educativo baseado nas quotas clássicas do Alcorão. Para casos complexos com avós, irmãos ou testamento (Wasiyyah até 1/3), consulte um Imam ou jurista islâmico local.</small>`;
  out.classList.remove("hidden");
}

// 5. SUNNAHS DO DIA A DIA & SEXTA-FEIRA (JUMU'AH)
const SUNNAH_LIST = [
  ["Manhã", "Usar o Siwak / escovar os dentes e agradecer ao acordar"],
  ["Alimentação", "Dizer Bismillah, comer com a mão direita e não desperdiçar comida"],
  ["Vestir", "Começar pelo lado direito ao vestir roupa ou calçar sapatos"],
  ["Sexta-feira (Jumu'ah)", "Tomar banho (Ghusl), vestir roupa limpa, perfumar-se e ler a Surata Al-Kahf"],
  ["Sexta-feira (Jumu'ah)", "Multiplicar Salawat sobre o Profeta ﷺ e fazer Dua na última hora antes do Maghrib"],
  ["Convivência", "Cumprimentar primeiro com Assalamu Alaikum e sorrir para os irmãos"],
  ["Dormir", "Fazer Wudu, sacudir a cama, deitar sobre o lado direito e recitar as 3 Suratas de proteção"]
];

// 6. CONTADOR INFINITO DE ISTIGHFAR & SALAWAT
function renderIstighfarCounter() {
  const st = JSON.parse(localStorage.getItem("aq_ist_v10") || '{"ist":0,"sal":0}');
  if ($("v10-ist-num")) $("v10-ist-num").textContent = st.ist.toLocaleString("pt-PT");
  if ($("v10-sal-num")) $("v10-sal-num").textContent = st.sal.toLocaleString("pt-PT");
}
function bumpIstSal(field) {
  const st = JSON.parse(localStorage.getItem("aq_ist_v10") || '{"ist":0,"sal":0}');
  st[field] = (st[field] || 0) + 1;
  localStorage.setItem("aq_ist_v10", JSON.stringify(st));
  if (navigator.vibrate) navigator.vibrate(15);
  renderIstighfarCounter();
}

// 7. ACADEMIA DOS 6 ARTIGOS DO IMAN (AQIDAH)
const SIX_IMAN = [
  ["1. Fé em Allah (Tawhid)", "Reconhecer que Allah é o Único Criador, Sustentador e único digno de adoração, com os Seus Belos Nomes e Atributos perfeitos."],
  ["2. Fé nos Anjos (Mala'ikah)", "Crer nos servos honrados criados de luz que obedecem plenamente a Allah, como Jibril (revelação), Mikail e Israfil."],
  ["3. Fé nos Livros Revelados", "Acreditar nas escrituras originais enviadas por Allah: Tawrat, Zabur, Injil e o Sagrado Alcorão preservado até hoje."],
  ["4. Fé nos Profetas e Mensageiros", "Respeitar e crer em todos os enviados desde Adam até o Selo dos Profetas, Muhammad ﷺ, sem fazer distinção entre eles."],
  ["5. Fé no Último Dia", "Ter certeza da Ressurreição, da justiça perfeita de Allah na Prestação de Contas e da eternidade do Paraíso."],
  ["6. Fé no Decreto Divino (Qadr)", "Confiar que Allah tem pleno conhecimento e sabedoria sobre tudo o que acontece, unindo esforço responsável com serenidade."]
];

// 8. ENCICLOPÉDIA DE NOMES ISLÂMICOS (MENINOS & MENINAS)
const ISLAMIC_NAMES_DB = [
  ["Muhammad","M","مُحَمَّد","O Louvado — nome do último Profeta ﷺ"],
  ["Ahmad","M","أَحْمَد","O mais digno de louvor"],
  ["Yahya","M","يَحْيَى","Aquele que vive — nome de profeta"],
  ["Ibrahim","M","إِبْرَاهِيم","Pai de muitas nações — Amigo de Allah"],
  ["Yusuf","M","يُوسُف","Allah acrescenta bênçãos"],
  ["Bilal","M","بِلَال","Frescor, água — primeiro Muadhin do Islã"],
  ["Umar","M","عُمَر","Próspero, longa vida abençoada"],
  ["Hamzah","M","حَمْزَة","Leão forte e corajoso"],
  ["Zayd","M","زَيْد","Crescimento e abundância"],
  ["Tariq","M","طَارِق","Estrela brilhante da manhã"],
  ["Rayyan","M","رَيَّان","Nome do portão do Paraíso para os jejuadores"],
  ["Idris","M","إِدْرِيس","Estudioso — nome de profeta"],
  ["Salman","M","سَلْمَان","Pacífico, seguro e íntegro"],
  ["Musa","M","مُوسَى","Salvo das águas — grande profeta"],
  ["Isa","M","عِيسَى","Nome árabe do Profeta Jesus"],
  ["Sulayman","M","سُلَيْمَان","Homem de paz e sabedoria"],
  ["Maryam","F","مَرْيَم","Devota a Allah — mãe do Profeta Isa"],
  ["Aisha","F","عَائِشَة","Viva, próspera — grande estudiosa do Islã"],
  ["Khadija","F","خَدِيجَة","Primeira esposa do Profeta ﷺ e Mãe dos Crentes"],
  ["Fatimah","F","فَاطِمَة","Radiante, pura — filha amada do Profeta ﷺ"],
  ["Amina","F","آمِنَة","Confiável, pacífica — mãe do Profeta ﷺ"],
  ["Hafsa","F","حَفْصَة","Guardiã — preservou o manuscrito do Alcorão"],
  ["Zaynab","F","زَيْنَب","Árvore perfumada e generosa"],
  ["Sumayyah","F","سُمَيَّة","Elevada em honra e firmeza"],
  ["Safiyyah","F","صَفِيَّة","Pura, sincera e escolhida"],
  ["Rahma","F","رَحْمَة","Misericórdia e compaixão"],
  ["Noor","F","نُور","Luz divina e clareza"],
  ["Jannah","F","جَنَّة","Jardim do Paraíso"],
  ["Salma","F","سَلْمَى","Segura, tranquila e pacífica"],
  ["Yasmine","F","يَاسَمِين","Flor de jasmim perfumada"],
  ["Layla","F","لَيْلَى","Beleza serena da noite"],
  ["Huda","F","هُدَى","Orientação reta"]
];

function renderIslamicNames() {
  const box = $("v10-names-list");
  if (!box) return;
  const q = ($("v10-names-search")?.value || "").trim().toLowerCase();
  const g = $("v10-names-gender")?.value || "all";
  const items = ISLAMIC_NAMES_DB.filter((n) => (g === "all" || n[1] === g) && (!q || n[0].toLowerCase().includes(q) || n[3].toLowerCase().includes(q)));
  box.innerHTML = items.map((n) => `
    <div class="dua-card" style="padding:10px 12px">
      <div class="card-header" style="margin-bottom:3px">
        <strong>${n[1] === "M" ? "👦" : "👧"} ${n[0]}</strong>
        <span style="font-size:20px;color:#3ED17E">${n[2]}</span>
      </div>
      <div class="muted">${n[3]}</div>
    </div>
  `).join("");
}

// 9. PLANEJADOR DE MEMORIZAÇÃO (HIFZ)
function calcHifzPlan() {
  const goal = Number($("hifz-goal-select").value || 564);
  const perDay = Math.max(1, Number($("hifz-per-day").value || 5));
  const days = Math.ceil(goal / perDay);
  const finish = new Date(Date.now() + days * 86400000).toLocaleDateString("pt-PT");
  const out = $("hifz-plan-out");
  out.classList.remove("hidden");
  out.innerHTML = `
    <strong>📅 O Teu Plano de Hifz:</strong><br/>
    • Total de versículos: <strong>${goal.toLocaleString("pt-PT")}</strong><br/>
    • Ritmo diário: <strong>${perDay} Ayat/dia</strong> (+ revisão dos 3 dias anteriores)<br/>
    • Duração estimada: <strong style="color:#fcd34d">${days} dias</strong> (~${(days / 30).toFixed(1)} meses)<br/>
    • Conclusão prevista: <strong style="color:#3ED17E">${finish}</strong> (In sha Allah!)
  `;
}

// 10. REMÉDIOS DO CORAÇÃO (CONSOLO ESPIRITUAL POR EMOÇÃO)
const HEART_REMEDIES = {
  ansiedade: { title:"Quando sentires Ansiedade", ar:"أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", pt:"Não é verdade que pela lembrança de Allah os corações encontram tranquilidade?", action:"Faça Wudu com água fresca, respire fundo, reze 2 Raka'at calmas e repita 33x 'HasbunAllahu wa ni'mal-Wakil'." },
  tristeza: { title:"Quando sentires Tristeza", ar:"لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا", pt:"Não te entristeças; em verdade, Allah está connosco.", action:"Lembra-te de que esta dor é passageira e cada lágrima sincera diante de Allah é valorizada. Fala com Ele em Dua agora mesmo." },
  raiva: { title:"Quando sentires Raiva", ar:"أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ", pt:"Refugio-me em Allah contra Satanás, o rejeitado.", action:"Fique em silêncio por 60 segundos; se estiver de pé, sente-se; faça Wudu com água fria para apagar o calor da raiva." },
  medo: { title:"Quando sentires Medo", ar:"حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ", pt:"Allah nos basta e Ele é o Melhor Protetor.", action:"Recite Ayat al-Kursi e as 3 últimas Suratas do Alcorão confiando a tua proteção ao Criador." },
  culpa: { title:"Quando sentires Culpa por um Erro", ar:"إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا", pt:"Em verdade, Allah perdoa todos os pecados para quem volta a Ele sinceramente.", action:"Não te desesperes da misericórdia de Allah. Pede perdão sincero (Tawbah), faz uma boa ação hoje e recomeça limpo." },
  gratidao: { title:"Quando sentires Alegria e Gratidão", ar:"لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ", pt:"Se fordes gratos, certamente Eu vos acrescentarei ainda mais bênçãos.", action:"Faz uma prostração de gratidão (Sujud ash-Shukr) e partilha parte da tua alegria ajudando alguém hoje." }
};

function showHeartRemedy(key) {
  const r = HEART_REMEDIES[key] || HEART_REMEDIES.ansiedade;
  const box = $("v10-heart-out");
  if (!box) return;
  box.innerHTML = `
    <strong style="color:#fcd34d;font-size:15px">💚 ${r.title}</strong>
    <div class="dua-ar" style="font-size:21px;margin:8px 0">${r.ar}</div>
    <p style="font-size:13.5px;margin-bottom:8px;color:#ecfdf5">"${r.pt}"</p>
    <div class="muted" style="line-height:1.5">🎯 <strong>Passo prático agora:</strong> ${r.action}</div>
    <button class="btn-audio-pill" id="btn-heart-voice" style="margin-top:10px">🎧 Ouvir Consolo</button>
  `;
  $("btn-heart-voice").onclick = () => speakText(`${r.title}. ${r.pt}. ${r.action}`, "pt", $("btn-heart-voice"));
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    drawInfiniteIslamicCard();
    renderMuhasabah();
    renderQadaTracker();
    renderIstighfarCounter();
    renderIslamicNames();
    showHeartRemedy("ansiedade");

    if ($("v10-sunnah-list")) {
      $("v10-sunnah-list").innerHTML = SUNNAH_LIST.map(([cat, txt]) => `
        <div class="dua-card" style="padding:10px 12px"><span class="badge-soft" style="font-size:10px">${cat}</span><p style="font-size:13px;margin-top:6px;color:#ecfdf5">🌿 ${txt}</p></div>
      `).join("");
    }
    if ($("v10-iman-list")) {
      $("v10-iman-list").innerHTML = SIX_IMAN.map(([t, d]) => `
        <div class="dua-card"><strong style="color:#fcd34d">${t}</strong><p style="font-size:13px;margin-top:5px;line-height:1.55;color:#d1fae5">${d}</p></div>
      `).join("");
    }
  }, 450);

  document.querySelectorAll("#v10-subtabs .chip").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#v10-subtabs .chip").forEach((x) => x.classList.remove("active"));
      document.querySelectorAll(".v10-pane").forEach((p) => p.classList.add("hidden"));
      b.classList.add("active");
      $(b.dataset.t10).classList.remove("hidden");
    };
  });

  if ($("btn-v10-card-new")) $("btn-v10-card-new").onclick = drawInfiniteIslamicCard;
  if ($("btn-v10-card-save")) $("btn-v10-card-save").onclick = () => window.saveMediaToDevice($("v10-card-canvas").toDataURL("image/png"), `cartao_ahlul_${Date.now()}.png`);
  if ($("btn-mir-calc")) $("btn-mir-calc").onclick = calcMirath;
  if ($("btn-v10-ist-tap")) $("btn-v10-ist-tap").onclick = () => bumpIstSal("ist");
  if ($("btn-v10-sal-tap")) $("btn-v10-sal-tap").onclick = () => bumpIstSal("sal");
  if ($("v10-names-search")) $("v10-names-search").oninput = renderIslamicNames;
  if ($("v10-names-gender")) $("v10-names-gender").onchange = renderIslamicNames;
  if ($("btn-hifz-calc")) $("btn-hifz-calc").onclick = calcHifzPlan;
  document.querySelectorAll("#v10-heart-chips .chip").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#v10-heart-chips .chip").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      showHeartRemedy(b.dataset.emo);
    };
  });
});
