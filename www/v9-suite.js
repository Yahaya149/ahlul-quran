// AHLUL QUR'AN v9.0 • SUPER SUÍTE
if (typeof waState !== "undefined") window.waState = waState;
if (typeof ownerState !== "undefined") window.ownerState = ownerState;

const v9DataSaver = {
  enabled: localStorage.getItem("aq_freeze_data_v9") === "1",
  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem("aq_freeze_data_v9", this.enabled ? "1" : "0");
    this.apply();
    showToast(this.enabled ? "❄️ Economia Extrema ATIVA: bloqueia gastos em segundo plano!" : "🌐 Modo normal de dados restaurado.");
  },
  apply() {
    document.body.classList.toggle("data-freeze-on", this.enabled);
    const btn = $("btn-freeze-data");
    if (btn) {
      btn.textContent = this.enabled ? "❄️ 0 KB" : "❄️";
      btn.style.borderColor = this.enabled ? "#38bdf8" : "var(--border)";
      btn.style.color = this.enabled ? "#38bdf8" : "var(--text)";
    }
  }
};

window.saveMediaToDevice = async function (urlOrData, filename) {
  try {
    const cleanName = String(filename || "ahlul_quran_media").replace(/[^\w.\-]/g, "_");
    const a = document.createElement("a");
    if (String(urlOrData).startsWith("data:") || String(urlOrData).startsWith("blob:")) {
      a.href = urlOrData; a.download = cleanName;
      document.body.appendChild(a); a.click(); a.remove();
      showToast(`💾 Guardado no celular: ${cleanName}`);
      return;
    }
    const res = await fetch(urlOrData);
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    a.href = objUrl; a.download = cleanName;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
    showToast(`💾 Guardado no celular: ${cleanName}`);
  } catch {
    window.open(urlOrData, "_blank");
    showToast("Abrindo ficheiro para guardar no dispositivo...");
  }
};

function setNativeAntiScreenshot(on) {
  try { if (window.AhlulNative && typeof window.AhlulNative.setSecure === "function") window.AhlulNative.setSecure(Boolean(on)); } catch {}
}

const SAUDI_DICTIONARY = [
  ["السَّلَامُ عَلَيْكُمْ","As-salamu alaykum","Que a paz esteja convosco","Saudita & Saudações"],
  ["وَعَلَيْكُمُ السَّلَام","Wa alaykum as-salam","E convosco esteja a paz","Saudita & Saudações"],
  ["يَا هَلَا وَاللَّه","Ya hala wallah","Seja muito bem-vindo! (saudita)","Saudita & Saudações"],
  ["كَيْفَ حَالُك؟","Kayfa haluk? / Keefak?","Como estás?","Saudita & Saudações"],
  ["شْلُونِك / وِش أَخْبَارِك؟","Shlonak / Wish akhbarak?","Quais são as novidades? (saudita)","Saudita & Saudações"],
  ["أَبْشِر","Abshir","Com todo prazer! Pode contar comigo!","Saudita & Saudações"],
  ["تَفَضَّل","Tafaddal","Por favor, entra / serve-te","Saudita & Saudações"],
  ["يَعْطِيك العَافِيَة","Ya'tik al-afiyah","Que Allah te dê saúde e força","Saudita & Saudações"],
  ["اللَّه يِسَلِّمَك","Allah yisallimak","Que Allah te proteja","Saudita & Saudações"],
  ["زَيْن / طَيِّب","Zayn / Tayyib","Bom / Ótimo / Está bem","Saudita & Saudações"],
  ["مَرَّة حُلُو","Marrah hilu","Muito bonito / excelente (saudita)","Saudita & Saudações"],
  ["مَا قَصَّرْت","Ma qassart","Muito obrigado (não faltou nada)","Saudita & Saudações"],
  ["حَيَّاك اللَّه","Hayyak Allah","Que Allah abençoe a tua chegada","Saudita & Saudações"],
  ["مَعَ السَّلَامَة","Ma'a as-salamah","Vai em paz / Adeus","Saudita & Saudações"],
  ["صَبَاحُ الخَيْر","Sabah al-khayr","Bom dia","Saudita & Saudações"],
  ["مَسَاءُ الخَيْر","Masa' al-khayr","Boa tarde / Boa noite","Saudita & Saudações"],
  ["تُصْبِحُ عَلَى خَيْر","Tusbih ala khayr","Durma bem / Boa noite","Saudita & Saudações"],
  ["شُكْرًا جَزِيلًا","Shukran jazilan","Muito obrigado","Saudita & Saudações"],
  ["عَفْوًا","Afwan","De nada / Com licença","Saudita & Saudações"],
  ["آسِف","Asif","Desculpa","Saudita & Saudações"],
  ["وَيْن؟","Wayn?","Onde? (saudita)","Dia a Dia"],
  ["بِكَم هَذَا؟","Bikam hadha?","Quanto custa isto?","Dia a Dia"],
  ["غَالِي","Ghali","Caro","Dia a Dia"],
  ["رَخِيص","Rakhis","Barato","Dia a Dia"],
  ["أَبْغَى / أُرِيد","Abgha / Urid","Eu quero (saudita)","Dia a Dia"],
  ["مَا أَبْغَى","Ma abgha","Não quero","Dia a Dia"],
  ["الحِين / الآن","Al-hin / Al-an","Agora mesmo","Dia a Dia"],
  ["بُكْرَة / غَدًا","Bukrah / Ghadan","Amanhã","Dia a Dia"],
  ["أَمْس","Ams","Ontem","Dia a Dia"],
  ["اليَوْم","Al-yawm","Hoje","Dia a Dia"],
  ["نَعَم / إِي","Na'am / Ee","Sim","Dia a Dia"],
  ["لَا","La","Não","Dia a Dia"],
  ["مُمْكِن؟","Mumkin?","É possível? / Posso?","Dia a Dia"],
  ["بَسْ","Bas","Apenas / Chega / Só isso","Dia a Dia"],
  ["سَيَّارَة","Sayyarah","Carro","Dia a Dia"],
  ["شَارِع","Shari'","Avenida / Rua","Dia a Dia"],
  ["بَيْت","Bayt","Casa","Dia a Dia"],
  ["مَطَار","Matar","Aeroporto","Dia a Dia"],
  ["فُنْدُق","Funduq","Hotel","Dia a Dia"],
  ["سُوق","Suq","Mercado / Shopping","Dia a Dia"],
  ["مُسْتَشْفَى","Mustashfa","Hospital","Dia a Dia"],
  ["مَدْرَسَة","Madrasah","Escola","Dia a Dia"],
  ["جَامِعَة","Jami'ah","Universidade","Dia a Dia"],
  ["مَاء / مُويَة","Ma' / Moyah","Água (saudita)","Alimentação"],
  ["قَهْوَة عَرَبِيَّة","Qahwah Arabiyyah","Café árabe saudita","Alimentação"],
  ["تَمْر","Tamr","Tâmaras","Alimentação"],
  ["خُبْز","Khubz","Pão","Alimentação"],
  ["أَرُزّ / كَبْسَة","Aruzz / Kabsah","Arroz / Kabsa saudita","Alimentação"],
  ["لَحْم","Lahm","Carne","Alimentação"],
  ["دَجَاج","Dajaj","Frango","Alimentação"],
  ["حَلِيب","Halib","Leite","Alimentação"],
  ["شَاي","Shay","Chá","Alimentação"],
  ["طَعَام","Ta'am","Comida","Alimentação"],
  ["أَب / وَالِد","Ab / Walid","Pai","Família"],
  ["أُمّ / وَالِدَة","Umm / Walidah","Mãe","Família"],
  ["أَخ","Akh","Irmão","Família"],
  ["أُخْت","Ukht","Irmã","Família"],
  ["اِبْن / وَلَد","Ibn / Walad","Filho / Rapaz","Família"],
  ["بِنْت","Bint","Filha / Menina","Família"],
  ["صَدِيق","Sadiq","Amigo","Família"],
  ["عَائِلَة","A'ilah","Família","Família"],
  ["يَقْرَأ","Yaqra'","Ler","Verbos"],
  ["يَكْتُب","Yaktub","Escrever","Verbos"],
  ["يَسْمَع","Yasma'","Ouvir","Verbos"],
  ["يَتَكَلَّم","Yatakallam","Falar","Verbos"],
  ["يَفْهَم","Yafham","Entender","Verbos"],
  ["يَتَعَلَّم","Yata'allam","Aprender","Verbos"],
  ["يَذْهَب","Yadh-hab","Ir","Verbos"],
  ["يَأْتِي","Ya'ti","Vir","Verbos"],
  ["يَأْكُل","Ya'kul","Comer","Verbos"],
  ["يَشْرَب","Yashrab","Beber","Verbos"],
  ["يَنَام","Yanam","Dormir","Verbos"],
  ["يَعْمَل","Ya'mal","Trabalhar","Verbos"],
  ["يُحِبّ","Yuhibb","Amar / Gostar","Verbos"],
  ["يُسَاعِد","Yusa'id","Ajudar","Verbos"],
  ["يُصَلِّي","Yusalli","Orar (fazer Salat)","Verbos"],
  ["وَاحِد","Wahid","Um (1)","Números"],
  ["اِثْنَان","Ithnan","Dois (2)","Números"],
  ["ثَلَاثَة","Thalathah","Três (3)","Números"],
  ["أَرْبَعَة","Arba'ah","Quatro (4)","Números"],
  ["خَمْسَة","Khamsah","Cinco (5)","Números"],
  ["سِتَّة","Sittah","Seis (6)","Números"],
  ["سَبْعَة","Sab'ah","Sete (7)","Números"],
  ["ثَمَانِيَة","Thamaniyah","Oito (8)","Números"],
  ["تِسْعَة","Tis'ah","Nove (9)","Números"],
  ["عَشَرَة","Asharah","Dez (10)","Números"],
  ["مِئَة","Mi'ah","Cem (100)","Números"],
  ["أَلْف","Alf","Mil (1.000)","Números"],
  ["الحَرَم المَكِّي","Al-Haram al-Makki","A Mesquita Sagrada de Meca","Islã & Haramain"],
  ["المَسْجِد النَّبَوِي","Al-Masjid an-Nabawi","A Mesquita do Profeta em Medina","Islã & Haramain"],
  ["الكَعْبَة","Al-Ka'bah","A Sagrada Kaaba","Islã & Haramain"],
  ["عُمْرَة","Umrah","Peregrinação menor a Meca","Islã & Haramain"],
  ["حَجّ","Hajj","Peregrinação maior a Meca","Islã & Haramain"],
  ["إِحْرَام","Ihram","Estado e veste de consagração","Islã & Haramain"],
  ["طَوَاف","Tawaf","Voltas ao redor da Kaaba","Islã & Haramain"],
  ["قُرْآن","Qur'an","Alcorão Sagrado","Islã & Haramain"],
  ["حَدِيث","Hadith","Relato profético","Islã & Haramain"],
  ["تَوْحِيد","Tawhid","Unicidade de Allah","Islã & Haramain"],
  ["رَحْمَة","Rahmah","Misericórdia","Islã & Haramain"],
  ["مَغْفِرَة","Maghfirah","Perdão divino","Islã & Haramain"],
  ["جَزَاك اللَّه خَيْرًا","JazakAllahu khayran","Que Allah te recompense com o bem","Islã & Haramain"],
  ["بَارَك اللَّه فِيك","BarakAllahu fik","Que Allah te abençoe","Islã & Haramain"]
];

let learnCardIdx = 0;
function getFullDictionary() {
  const custom = JSON.parse(localStorage.getItem("aq_saudi_dict_extra") || "[]");
  return [...SAUDI_DICTIONARY, ...custom];
}

function renderSaudiDict() {
  const box = $("dict-results-list");
  if (!box) return;
  const q = ($("dict-search-input")?.value || "").trim().toLowerCase();
  const cat = $("dict-cat-select")?.value || "all";
  const all = getFullDictionary().filter((w) => {
    if (cat !== "all" && w[3] !== cat) return false;
    if (!q) return true;
    return w[0].includes(q) || w[1].toLowerCase().includes(q) || w[2].toLowerCase().includes(q);
  });
  if ($("dict-count-badge")) $("dict-count-badge").textContent = `${all.length} palavras`;
  box.innerHTML = "";
  if (!all.length) {
    box.innerHTML = `<div class="reader-status">Palavra não encontrada offline. Toque em <strong>"🌐 + Online"</strong> para traduzir e salvar no dicionário offline!</div>`;
    return;
  }
  all.slice(0, 80).forEach((w) => {
    const card = document.createElement("div");
    card.className = "dua-card";
    card.style.padding = "11px 13px";
    card.innerHTML = `
      <div class="card-header" style="margin-bottom:4px"><strong style="color:#fcd34d;font-size:14px">${w[1]}</strong><span class="badge-soft" style="font-size:10px">${w[3]}</span></div>
      <div class="dua-ar" style="font-size:22px;margin:2px 0">${w[0]}</div>
      <p style="font-size:13px;color:#d1fae5">${w[2]}</p>
      <div class="dua-actions"><button class="btn-audio-pill btn-d-ar">🔊 Ouvir Árabe</button><button class="btn-mini btn-d-pt">🎧 PT</button></div>
    `;
    const ba = card.querySelector(".btn-d-ar"), bp = card.querySelector(".btn-d-pt");
    ba.onclick = () => speakText(w[0], "ar", ba, w[1]);
    bp.onclick = () => speakText(w[2], "pt", bp);
    box.appendChild(card);
  });
}

async function lookupWordOnlineAndSave() {
  const q = ($("dict-search-input")?.value || "").trim();
  if (!q) { showToast("Digite uma palavra em português ou árabe primeiro."); return; }
  if (!navigator.onLine) { showToast("Ligue a internet para buscar novas palavras."); return; }
  showToast("🌐 Pesquisando no dicionário online...");
  const isArabic = /[\u0600-\u06FF]/.test(q);
  const sl = isArabic ? "ar" : "pt", tl = isArabic ? "pt" : "ar";
  try {
    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=rm&q=${encodeURIComponent(q)}`);
    const data = await res.json();
    const translated = (data[0] || []).map((p) => p && p[0] ? p[0] : "").join("").trim();
    const translit = (data[0] || []).map((p) => p && p[2] ? p[2] : "").filter(Boolean).join(" ") || (isArabic ? q : translated);
    if (!translated) throw new Error();
    const entry = isArabic ? [q, translit, translated, "Salvo Online"] : [translated, translit, q, "Salvo Online"];
    const extra = JSON.parse(localStorage.getItem("aq_saudi_dict_extra") || "[]");
    extra.unshift(entry);
    localStorage.setItem("aq_saudi_dict_extra", JSON.stringify(extra.slice(0, 500)));
    renderSaudiDict();
    renderArabicTrainerCard();
    showToast("✅ Palavra salva no seu dicionário offline!");
  } catch { showToast("Não foi possível consultar agora."); }
}

function renderArabicTrainerCard() {
  const dict = getFullDictionary();
  if (!dict.length || !$("ar-learn-ar")) return;
  const w = dict[learnCardIdx % dict.length];
  $("ar-learn-cat").textContent = `${w[3]} • Palavra ${(learnCardIdx % dict.length) + 1}/${dict.length}`;
  $("ar-learn-ar").textContent = w[0];
  $("ar-learn-tr").textContent = w[1];
  $("ar-learn-pt").textContent = w[2];
  $("ar-learn-pt").classList.add("hidden");
  const opts = new Set([w[2]]);
  while (opts.size < 4) opts.add(dict[Math.floor(Math.random() * dict.length)][2]);
  const shuffled = [...opts].sort(() => Math.random() - 0.5);
  const wrap = $("ar-learn-quiz-opts");
  wrap.innerHTML = "";
  shuffled.forEach((opt) => {
    const b = document.createElement("button");
    b.className = "quiz-opt";
    b.textContent = opt;
    b.onclick = () => {
      wrap.querySelectorAll("button").forEach((x) => {
        x.disabled = true;
        if (x.textContent === w[2]) x.classList.add("correct");
        else if (x === b) x.classList.add("wrong");
      });
      $("ar-learn-pt").classList.remove("hidden");
      if (opt === w[2]) showToast("✅ Excelente! Memorizaste!");
    };
    wrap.appendChild(b);
  });
}

const TRANSLATOR_LANGS = [
  ["auto","Detectar Idioma"],["pt","Português"],["ar","Árabe (Arábia Saudita)"],["en","Inglês"],
  ["fr","Francês"],["es","Espanhol"],["de","Alemão"],["it","Italiano"],["tr","Turco"],
  ["ur","Urdu"],["id","Indonésio"],["ms","Malaio"],["sw","Suaíli"],["hi","Hindi"],
  ["bn","Bengali"],["fa","Persa (Farsi)"],["ru","Russo"],["zh-CN","Chinês"],["ja","Japonês"],
  ["ko","Coreano"],["nl","Holandês"],["pl","Polonês"],["sv","Sueco"],["el","Grego"],
  ["he","Hebraico"],["so","Somali"],["ha","Hauçá"],["am","Amárico"],["af","Africâner"],
  ["th","Tailandês"],["vi","Vietnamita"],["tl","Filipino"],["ro","Romeno"],["uk","Ucraniano"]
];

async function runUniversalTranslator() {
  const txt = ($("tr-input-text")?.value || "").trim();
  if (!txt) { showToast("Escreva algo para traduzir."); return; }
  const sl = $("tr-from-lang").value, tl = $("tr-to-lang").value;
  const out = $("tr-output-box");
  out.textContent = "Traduzindo...";
  if (!navigator.onLine) {
    const found = getFullDictionary().find((w) => w[2].toLowerCase().includes(txt.toLowerCase()) || w[0].includes(txt));
    out.textContent = found ? `${found[0]} (${found[1]}) — ${found[2]}` : "Sem internet. Conecte-se para traduzir entre 34+ idiomas.";
    return;
  }
  try {
    const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=rm&q=${encodeURIComponent(txt)}`);
    const data = await res.json();
    const translated = (data[0] || []).map((p) => (p && p[0] ? p[0] : "")).join("").trim();
    const pron = (data[0] || []).map((p) => (p && p[2] ? p[2] : "")).filter(Boolean).join(" ");
    out.innerHTML = `<div style="font-size:16px;font-weight:700;color:#ecfdf5;${tl === "ar" ? "direction:rtl;text-align:right;font-size:22px" : ""}">${translated}</div>${pron ? `<div class="muted" style="margin-top:6px;font-style:italic">${pron}</div>` : ""}`;
    out.dataset.plain = translated;
    out.dataset.lang = tl;
  } catch { out.textContent = "Erro ao traduzir agora. Tente novamente."; }
}

const EXTRA_DUAS_V9 = [
  { cat:"Proteção", title:"Proteção contra todo mal", ar:"أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", tr:"A'udhu bi-kalimatillahit-tammati min sharri ma khalaq", pt:"Busco abrigo nas palavras perfeitas de Allah contra o mal de tudo o que Ele criou." },
  { cat:"Proteção", title:"Proteção para filhos e família", ar:"أُعِيذُكُمَا بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ", tr:"U'idhukuma bi-kalimatillahit-tammah min kulli shaytanin wa hammah", pt:"Coloco-vos sob o cuidado das palavras perfeitas de Allah contra todo mal." },
  { cat:"Ansiedade", title:"Alívio da tristeza e preocupação", ar:"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ", tr:"Allahumma inni a'udhu bika minal-hammi wal-hazan", pt:"Ó Allah, peço refúgio em Ti contra a angústia e a tristeza." },
  { cat:"Ansiedade", title:"Nos momentos difíceis", ar:"لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ", tr:"La ilaha illa anta subhanaka inni kuntu minaz-zalimin", pt:"Não há divindade além de Ti; glória a Ti, em verdade fui injusto comigo mesmo." },
  { cat:"Viagem", title:"Ao iniciar uma viagem", ar:"سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ", tr:"Subhanal-ladhi sakh-khara lana hadha wa ma kunna lahu muqrinin", pt:"Glória Àquele que submeteu este transporte para nós." },
  { cat:"Chuva", title:"Quando começa a chover", ar:"اللَّهُمَّ صَيِّبًا نَافِعًا", tr:"Allahumma sayyiban nafi'a", pt:"Ó Allah, faz desta chuva uma chuva benéfica." },
  { cat:"Saúde", title:"Ao visitar um doente", ar:"لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ", tr:"La ba'sa tahurun in sha Allah", pt:"Não temas; que isto sirva de purificação, se Allah quiser." },
  { cat:"Saúde", title:"Pedido de cura", ar:"اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ اشْفِ أَنْتَ الشَّافِي", tr:"Allahumma Rabban-nas, adh-hibil-ba'sa, ishfi antash-Shafi", pt:"Ó Allah, Senhor da humanidade, remove a dor e concede a cura." },
  { cat:"Sustento", title:"Por sustento lícito e quitação de dívidas", ar:"اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ", tr:"Allahummak-fini bi-halalika an haramika wa aghnini bi-fadlika amman siwak", pt:"Ó Allah, basta-me com o lícito diante do proibido e enriquece-me com a Tua graça." },
  { cat:"Estudos", title:"Antes de estudar ou fazer prova", ar:"رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي", tr:"Rabbish-rah li sadri wa yassir li amri", pt:"Meu Senhor, expande o meu peito e facilita a minha tarefa." },
  { cat:"Estudos", title:"Diante de algo difícil", ar:"اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا", tr:"Allahumma la sahla illa ma ja'altahu sahla", pt:"Ó Allah, nada é fácil exceto aquilo que Tu tornas fácil." },
  { cat:"Casa", title:"Ao entrar em casa", ar:"بِسْمِ اللَّهِ وَلَجْنَا وَبِسْمِ اللَّهِ خَرَجْنَا وَعَلَى رَبِّنَا تَوَكَّلْنَا", tr:"Bismillahi walajna wa bismillahi kharajna wa ala Rabbina tawakkalna", pt:"Em nome de Allah entramos, em nome de Allah saímos, e no nosso Senhor confiamos." },
  { cat:"Alimentação", title:"Após terminar de comer", ar:"الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ", tr:"Alhamdulillahil-ladhi at'amani hadha wa razaqanih", pt:"Louvado seja Allah que me concedeu este alimento e sustento." },
  { cat:"Perdão", title:"Firmeza do coração", ar:"يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ", tr:"Ya muqallibal-qulub, thabbit qalbi ala dinik", pt:"Ó Transformador dos corações, firma o meu coração na Tua religião." },
  { cat:"Perdão", title:"Na Noite do Decreto (Laylat al-Qadr)", ar:"اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي", tr:"Allahumma innaka afuwwun tuhibbul-afwa fa'fu anni", pt:"Ó Allah, Tu és Indulgente e amas perdoar, então perdoa-me." },
  { cat:"Bem-estar", title:"Bem neste mundo e na Vida Eterna", ar:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", tr:"Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina adhaban-nar", pt:"Senhor nosso, concede-nos o bem nesta vida e na Vida Futura." },
  { cat:"Família", title:"Pelo cônjuge e descendência", ar:"رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ", tr:"Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yun", pt:"Senhor nosso, concede-nos alegria nos nossos cônjuges e filhos." },
  { cat:"Oração", title:"Entre as duas prostrações (Sujud)", ar:"رَبِّ اغْفِرْ لِي رَبِّ اغْفِرْ لِي", tr:"Rabbigh-fir li, Rabbigh-fir li", pt:"Meu Senhor, perdoa-me; meu Senhor, perdoa-me." },
  { cat:"Oração", title:"Após o Salam da oração", ar:"أَسْتَغْفِرُ اللَّهَ (٣×) اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ", tr:"Astaghfirullah (3x). Allahumma antas-Salam wa minkas-salam", pt:"Peço perdão a Allah (3x). Ó Allah, Tu és a Paz e de Ti provém a paz." },
  { cat:"Veste", title:"Ao vestir uma roupa nova", ar:"الْحَمْدُ لِلَّهِ الَّذِي كَسَانِي هَٰذَا", tr:"Alhamdulillahil-ladhi kasani hadha", pt:"Louvado seja Allah que me vestiu com esta roupa." },
  { cat:"Banheiro", title:"Ao entrar no banheiro", ar:"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ", tr:"Allahumma inni a'udhu bika minal-khubuthi wal-khaba'ith", pt:"Ó Allah, peço proteção em Ti contra toda impureza e mal." },
  { cat:"Banheiro", title:"Ao sair do banheiro", ar:"غُفْرَانَكَ", tr:"Ghufranak", pt:"Peço o Teu perdão, ó Allah." },
  { cat:"Raiva", title:"Quando sentir raiva", ar:"أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ", tr:"A'udhu billahi minash-shaytanir-rajim", pt:"Busco refúgio em Allah contra Satanás, o rejeitado." },
  { cat:"Cemitério", title:"Ao visitar um cemitério", ar:"السَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِنِينَ وَالْمُسْلِمِينَ", tr:"As-salamu alaykum ahlad-diyari minal-mu'minina wal-muslimin", pt:"Que a paz esteja convosco, habitantes destas moradas dentre os crentes." },
  { cat:"Vento", title:"Quando soprar vento forte", ar:"اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا وَأَعُوذُ بِكَ مِنْ شَرِّهَا", tr:"Allahumma inni as'aluka khayraha wa a'udhu bika min sharriha", pt:"Ó Allah, peço-Te o bem deste vento e refugio-me em Ti contra o seu mal." },
  { cat:"Espelho", title:"Ao olhar-se no espelho", ar:"اللَّهُمَّ كَمَا حَسَّنْتَ خَلْقِي فَحَسِّنْ خُلُقِي", tr:"Allahumma kama hassanta khalqi fa-hassin khuluqi", pt:"Ó Allah, assim como fizeste boa a minha aparência, embeleza o meu caráter." },
  { cat:"Agradecimento", title:"Para quem te faz um favor", ar:"جَزَاكَ اللَّهُ خَيْرًا", tr:"JazakAllahu khayran", pt:"Que Allah te recompense com o que há de melhor." },
  { cat:"Decisão", title:"Resumo da Istikhara", ar:"اللَّهُمَّ خِرْ لِي وَاخْتَرْ لِي", tr:"Allahumma khir li wakh-tar li", pt:"Ó Allah, escolhe o melhor para mim." },
  { cat:"Mercado", title:"Ao entrar no mercado", ar:"لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ", tr:"La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd", pt:"Não há divindade senão Allah, Único sem parceiros." },
  { cat:"Lua Nova", title:"Ao avistar a Lua Nova (Hilal)", ar:"اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ وَالسَّلَامَةِ وَالْإِسْلَامِ", tr:"Allahumma ahillahu alayna bil-yumni wal-imani was-salamati wal-Islam", pt:"Ó Allah, faz esta lua nova surgir sobre nós com bênção, fé e segurança." }
];

function upgradeDuasWithSearch() {
  if (typeof DUAS !== "undefined" && !DUAS._v9Expanded) {
    DUAS._v9Expanded = true;
    EXTRA_DUAS_V9.forEach((d) => DUAS.push(d));
  }
  const list = $("duas-list");
  if (!list || $("duas-search-v9")) return;
  const bar = document.createElement("div");
  bar.style.cssText = "margin-bottom:10px;";
  bar.innerHTML = `<input type="text" id="duas-search-v9" placeholder="🔍 Pesquisar entre ${DUAS.length} Duas (viagem, estudos, chuva, proteção)..." style="width:100%;background:var(--bg-card);color:var(--text);border:1px solid var(--border);border-radius:12px;padding:10px 12px;font-size:13px" />`;
  list.parentNode.insertBefore(bar, list);
  const renderFilteredDuas = () => {
    const q = ($("duas-search-v9").value || "").trim().toLowerCase();
    list.innerHTML = "";
    DUAS.filter((d) => !q || d.title.toLowerCase().includes(q) || d.cat.toLowerCase().includes(q) || d.pt.toLowerCase().includes(q) || d.tr.toLowerCase().includes(q))
      .forEach((d) => {
        const card = document.createElement("div");
        card.className = "dua-card";
        card.innerHTML = `
          <div class="card-header" style="margin-bottom:4px"><strong>${d.title}</strong><span class="badge-soft">${d.cat}</span></div>
          <div class="dua-ar">${d.ar}</div>
          <div class="muted" style="font-style:italic;margin-bottom:6px">${d.tr}</div>
          <p style="font-size:13px;line-height:1.5">${d.pt}</p>
          <div class="dua-actions"><button class="btn-audio-pill btn-play-ar">🔊 Ouvir Árabe</button><button class="btn-audio-pill btn-play-pt">🎧 Ouvir Português</button></div>
        `;
        const ba = card.querySelector(".btn-play-ar"), bp = card.querySelector(".btn-play-pt");
        ba.onclick = () => speakText(d.ar, "ar", ba, d.tr);
        bp.onclick = () => speakText(`${d.title}. ${d.pt}`, "pt", bp);
        list.appendChild(card);
      });
  };
  $("duas-search-v9").oninput = renderFilteredDuas;
  renderFilteredDuas();
}

const camState = { stream: null, facing: "environment", filter: "none", brightness: 100, contrast: 100, saturate: 100, capturedDataUrl: "" };
const PRO_FILTERS = [
  ["Original", "none"], ["Cinema", "contrast(1.22) saturate(1.18) brightness(0.95)"],
  ["Dourado", "sepia(0.32) saturate(1.45) contrast(1.08)"], ["HDR Vivo", "contrast(1.3) saturate(1.45) brightness(1.05)"],
  ["Noite Suave", "brightness(0.88) contrast(1.25) hue-rotate(-10deg)"], ["P&B Nobre", "grayscale(1) contrast(1.28)"],
  ["Vintage", "sepia(0.55) contrast(1.05) brightness(0.96)"], ["Esmeralda", "hue-rotate(35deg) saturate(1.25) contrast(1.1)"],
  ["Brilho Puro", "brightness(1.18) contrast(1.06) saturate(1.15)"], ["Frio Ártico", "saturate(0.85) hue-rotate(155deg) contrast(1.1)"],
  ["Quente Sol", "sepia(0.25) brightness(1.1) saturate(1.5)"], ["Dramático", "contrast(1.45) brightness(0.9) saturate(0.85)"]
];

function getCombinedCamFilter() {
  const base = camState.filter === "none" ? "" : camState.filter + " ";
  return `${base}brightness(${camState.brightness}%) contrast(${camState.contrast}%) saturate(${camState.saturate}%)`.trim();
}
function updateCamPreviewFilter() { const v = $("pro-cam-video"); if (v) v.style.filter = getCombinedCamFilter(); }

async function startProCamera() {
  stopProCamera();
  const v = $("pro-cam-video");
  if (!v || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { showToast("Câmara indisponível."); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: camState.facing, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    camState.stream = stream; v.srcObject = stream; await v.play();
    updateCamPreviewFilter();
    $("pro-cam-preview-wrap").classList.add("hidden");
    $("pro-cam-live-wrap").classList.remove("hidden");
  } catch { showToast("Permita acesso à câmara nas definições do Android."); }
}
function stopProCamera() { if (camState.stream) { camState.stream.getTracks().forEach((t) => t.stop()); camState.stream = null; } }

function captureProPhoto() {
  const v = $("pro-cam-video");
  if (!v || !v.videoWidth) return;
  const cv = document.createElement("canvas");
  cv.width = v.videoWidth; cv.height = v.videoHeight;
  const ctx = cv.getContext("2d");
  ctx.filter = getCombinedCamFilter();
  ctx.drawImage(v, 0, 0, cv.width, cv.height);
  ctx.filter = "none";
  const txt = ($("cam-overlay-text")?.value || "").trim();
  if (txt) {
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.fillRect(0, cv.height - 96, cv.width, 96);
    ctx.fillStyle = "#FCD34D";
    ctx.font = `bold ${Math.max(28, Math.round(cv.width * 0.042))}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(txt, cv.width / 2, cv.height - 36);
  }
  camState.capturedDataUrl = cv.toDataURL("image/jpeg", 0.92);
  $("pro-cam-result-img").src = camState.capturedDataUrl;
  $("pro-cam-live-wrap").classList.add("hidden");
  $("pro-cam-preview-wrap").classList.remove("hidden");
  stopProCamera();
}

function compressDataUrlForChat(dataUrl, maxSide = 680, quality = 0.72) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let w = img.width, h = img.height;
      if (w > maxSide || h > maxSide) {
        if (w > h) { h = Math.round((h * maxSide) / w); w = maxSide; }
        else { w = Math.round((w * maxSide) / h); h = maxSide; }
      }
      const cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      cv.getContext("2d").drawImage(img, 0, 0, w, h);
      resolve(cv.toDataURL("image/jpeg", quality));
    };
    img.src = dataUrl;
  });
}

window.openViewOnceMedia = function (msgObj) {
  const viewedMap = JSON.parse(localStorage.getItem("aq_viewed_once_v9") || "{}");
  if (viewedMap[msgObj.id]) { showToast("🔒 Esta mídia de Visualização Única já expirou."); return; }
  viewedMap[msgObj.id] = true;
  localStorage.setItem("aq_viewed_once_v9", JSON.stringify(viewedMap));
  setNativeAntiScreenshot(true);
  const viewer = $("v9-viewonce-modal");
  $("v9-vo-img").src = msgObj.imgData;
  $("v9-vo-caption").textContent = msgObj.text || "🔒 Visualização Única — Captura de ecrã bloqueada";
  viewer.classList.remove("hidden");
  const closeVO = () => {
    viewer.classList.add("hidden"); $("v9-vo-img").src = "";
    setNativeAntiScreenshot(false);
    if (typeof waRenderMessages === "function") waRenderMessages();
  };
  $("btn-v9-vo-close").onclick = closeVO;
  clearTimeout(window._voTimer);
  window._voTimer = setTimeout(closeVO, 12000);
};

async function uploadLargeFileAndSend(file) {
  if (!file) return;
  const mb = (file.size / (1024 * 1024)).toFixed(1);
  if (file.size > 120 * 1024 * 1024) { showToast("Limite máximo por ficheiro: 120 MB."); return; }
  showToast(`📤 Enviando ${file.name} (${mb} MB)... aguarde.`);
  try {
    const fd = new FormData();
    fd.append("file", file, file.name);
    const res = await fetch("https://tmpfiles.org/api/v1/upload", { method: "POST", body: fd });
    const json = await res.json();
    let url = json?.data?.url || "";
    if (!url) throw new Error();
    url = url.replace("tmpfiles.org/", "tmpfiles.org/dl/");
    if (typeof waSendPayload === "function") {
      waSendPayload({ type: "file", fileUrl: url, fileName: file.name, fileSize: `${mb} MB`, text: `📁 Ficheiro (${mb} MB): ${file.name}` });
    }
    showToast(`✅ Ficheiro (${mb} MB) enviado!`);
  } catch { showToast("Não foi possível enviar o ficheiro grande agora."); }
}

function getMyStickers() { try { return JSON.parse(localStorage.getItem("aq_my_stickers_v9") || "[]"); } catch { return []; } }
function saveMyStickers(arr) { try { localStorage.setItem("aq_my_stickers_v9", JSON.stringify(arr.slice(0, 40))); } catch {} }

function renderStickerTray() {
  const grid = $("v9-stickers-grid");
  if (!grid) return;
  const list = getMyStickers();
  grid.innerHTML = "";
  if (!list.length) {
    grid.innerHTML = `<div class="muted" style="grid-column:1/-1;text-align:center;padding:8px">Toque em <strong>"+ Importar Stickers"</strong> para selecionar os seus stickers da pasta <em>WhatsApp Stickers</em> ou galeria!</div>`;
    return;
  }
  list.forEach((st) => {
    const btn = document.createElement("button");
    btn.className = "v9-st-item";
    btn.innerHTML = `<img src="${st}" alt="Sticker" />`;
    btn.onclick = () => {
      if (typeof waSendPayload === "function") waSendPayload({ type: "sticker", imgData: st, text: "✨ Sticker" });
      $("v9-sticker-drawer").classList.add("hidden");
    };
    grid.appendChild(btn);
  });
}

async function importStickersFiles(files) {
  if (!files || !files.length) return;
  const current = getMyStickers();
  for (const f of Array.from(files).slice(0, 15)) {
    const dataUrl = await new Promise((resolve) => { const r = new FileReader(); r.onload = (e) => resolve(e.target.result); r.readAsDataURL(f); });
    const small = await compressDataUrlForChat(dataUrl, 220, 0.78);
    if (!current.includes(small)) current.unshift(small);
  }
  saveMyStickers(current);
  renderStickerTray();
  showToast(`✨ ${files.length} sticker(s) sincronizado(s)!`);
}

const CALL_NS = "ahlulquran_v9_call";
const callState = { room: "", video: false, localStream: null, peers: {}, muted: false, camOff: false, inCall: false };
const ICE_CFG = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }] };

function callPub(room, payload) {
  if (typeof waState === "undefined" || !waState.client || !waState.client.connected) return;
  waState.client.publish(`${CALL_NS}/${room}`, JSON.stringify(payload), { qos: 0 });
}

async function startOrJoinCall(roomId, withVideo, title) {
  if (!navigator.onLine) { showToast("Chamadas precisam de internet."); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { showToast("Câmara/microfone não suportados."); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: withVideo ? { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } : false });
    callState.localStream = stream; callState.room = roomId; callState.video = withVideo; callState.inCall = true; callState.muted = false; callState.camOff = false;
    $("v9-call-title").textContent = title || (withVideo ? "📹 Videochamada" : "📞 Chamada de Voz");
    $("v9-call-room-code").textContent = `Sala: ${roomId}`;
    $("v9-local-video").srcObject = stream;
    $("v9-local-video").classList.toggle("hidden", !withVideo);
    $("v9-remote-videos").innerHTML = `<div class="muted" id="v9-call-wait" style="text-align:center;padding:24px">📞 Aguardando outros irmãos entrarem na chamada...</div>`;
    $("v9-call-overlay").classList.remove("hidden");
    if (typeof waState !== "undefined" && waState.client && waState.client.connected) {
      waState.client.subscribe(`${CALL_NS}/${roomId}`);
      const me = waMe();
      callPub(roomId, { type: "join", from: me.id, name: me.name, video: withVideo });
    }
  } catch { showToast("Permita acesso ao microfone e câmara."); }
}

function createCallPeer(peerId, peerName, initiator) {
  if (callState.peers[peerId]) return callState.peers[peerId];
  const pc = new RTCPeerConnection(ICE_CFG);
  callState.peers[peerId] = pc;
  if (callState.localStream) callState.localStream.getTracks().forEach((tr) => pc.addTrack(tr, callState.localStream));
  pc.onicecandidate = (e) => { if (e.candidate) callPub(callState.room, { type: "ice", from: waMe().id, to: peerId, candidate: e.candidate }); };
  pc.ontrack = (e) => {
    $("v9-call-wait")?.remove();
    let wrap = $(`call-peer-${peerId}`);
    if (!wrap) {
      wrap = document.createElement("div"); wrap.id = `call-peer-${peerId}`; wrap.className = "v9-peer-tile";
      wrap.innerHTML = `<video autoplay playsinline></video><span>👤 ${peerName || "Irmão"}</span>`;
      $("v9-remote-videos").appendChild(wrap);
    }
    const v = wrap.querySelector("video");
    if (v.srcObject !== e.streams[0]) v.srcObject = e.streams[0];
  };
  if (initiator) {
    pc.createOffer().then((offer) => pc.setLocalDescription(offer)).then(() => {
      callPub(callState.room, { type: "offer", from: waMe().id, name: waMe().name, to: peerId, sdp: pc.localDescription });
    }).catch(() => {});
  }
  return pc;
}

async function handleCallSignal(roomId, d) {
  if (!callState.inCall || callState.room !== roomId) return;
  const me = waMe();
  if (d.from === me.id || (d.to && d.to !== me.id)) return;
  if (d.type === "join") createCallPeer(d.from, d.name, true);
  else if (d.type === "offer") {
    const pc = createCallPeer(d.from, d.name, false);
    await pc.setRemoteDescription(new RTCSessionDescription(d.sdp));
    const ans = await pc.createAnswer();
    await pc.setLocalDescription(ans);
    callPub(roomId, { type: "answer", from: me.id, name: me.name, to: d.from, sdp: pc.localDescription });
  } else if (d.type === "answer") {
    const pc = callState.peers[d.from]; if (pc) await pc.setRemoteDescription(new RTCSessionDescription(d.sdp));
  } else if (d.type === "ice") {
    const pc = callState.peers[d.from]; if (pc && d.candidate) try { await pc.addIceCandidate(new RTCIceCandidate(d.candidate)); } catch {}
  } else if (d.type === "leave") {
    if (callState.peers[d.from]) { callState.peers[d.from].close(); delete callState.peers[d.from]; }
    $(`call-peer-${d.from}`)?.remove();
  }
}

function endActiveCall() {
  if (callState.room) callPub(callState.room, { type: "leave", from: waMe().id });
  Object.values(callState.peers).forEach((pc) => { try { pc.close(); } catch {} });
  callState.peers = {};
  if (callState.localStream) { callState.localStream.getTracks().forEach((t) => t.stop()); callState.localStream = null; }
  callState.inCall = false; callState.room = "";
  $("v9-call-overlay").classList.add("hidden");
}

const CGRP_NS = "ahlulquran_v9_cgroups";
const customGroupsState = { groups: JSON.parse(localStorage.getItem("aq_cgroups_v9") || "{}"), activeGroupId: null };
function saveCustomGroups() { try { localStorage.setItem("aq_cgroups_v9", JSON.stringify(customGroupsState.groups)); } catch {} }
function subscribeCustomGroups() { if (typeof waState !== "undefined" && waState.client && waState.client.connected) waState.client.subscribe([`${CGRP_NS}/meta/#`, `${CGRP_NS}/msg/#`]); }

function handleCustomGroupMqtt(topic, d) {
  if (topic.startsWith(`${CGRP_NS}/meta/`) && d && d.id) {
    const prevMsgs = customGroupsState.groups[d.id]?.msgs || [];
    customGroupsState.groups[d.id] = { ...d, msgs: prevMsgs };
    saveCustomGroups(); renderCustomGroupsList(); return;
  }
  if (topic.startsWith(`${CGRP_NS}/msg/`) && d && d.groupId && d.id) {
    const g = customGroupsState.groups[d.groupId];
    if (g) {
      g.msgs = g.msgs || [];
      if (!g.msgs.some((m) => m.id === d.id)) {
        g.msgs.push(d); if (g.msgs.length > 60) g.msgs.shift();
        saveCustomGroups();
        if (customGroupsState.activeGroupId === d.groupId) renderCustomGroupRoom();
      }
    }
  }
}

function createCustomGroup() {
  const name = ($("cg-name-input")?.value || "").trim();
  if (!name) { showToast("Escreva o nome do grupo!"); return; }
  const me = waMe();
  const checkedIds = Array.from(document.querySelectorAll(".cg-mem-chk:checked")).map((c) => c.value);
  const members = [...new Set([me.id, ...checkedIds])];
  const gid = "grp_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 5);
  const meta = { id: gid, name, creatorId: me.id, creatorName: me.name, members, createdAt: Date.now() };
  customGroupsState.groups[gid] = { ...meta, msgs: [] };
  saveCustomGroups();
  if (typeof waState !== "undefined" && waState.client && waState.client.connected) {
    waState.client.publish(`${CGRP_NS}/meta/${gid}`, JSON.stringify(meta), { qos: 0, retain: true });
  }
  $("cg-name-input").value = ""; $("v9-new-group-modal").classList.add("hidden");
  renderCustomGroupsList(); showToast(`✅ Grupo "${name}" criado!`);
}

function renderCustomGroupsList() {
  const box = $("v9-cgroups-list");
  if (!box) return;
  const me = waMe();
  const all = Object.values(customGroupsState.groups || {});
  const visible = me.isOwner ? all : all.filter((g) => Array.isArray(g.members) && g.members.includes(me.id));
  box.innerHTML = "";
  if (!visible.length) { box.innerHTML = `<div class="reader-status">Nenhum grupo personalizado ainda. Toque em <strong>➕ Criar</strong> para juntar os teus amigos!</div>`; return; }
  visible.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).forEach((g) => {
    const isMember = Array.isArray(g.members) && g.members.includes(me.id);
    const card = document.createElement("div");
    card.className = "dua-card";
    card.style.cssText = "display:flex;justify-content:space-between;align-items:center;cursor:pointer";
    card.innerHTML = `<div><strong>👥 ${g.name} ${me.isOwner && !isMember ? '<span class="owner-pill">VISÃO DONO</span>' : ""}</strong><div class="muted">Criado por ${g.creatorName} • ${(g.members || []).length} membro(s)</div></div><span class="muted">→</span>`;
    card.onclick = () => {
      customGroupsState.activeGroupId = g.id;
      $("v9-cg-room-title").textContent = `👥 ${g.name}`;
      $("v9-cg-room-modal").classList.remove("hidden");
      renderCustomGroupRoom();
    };
    box.appendChild(card);
  });
}

function renderCustomGroupRoom() {
  const g = customGroupsState.groups[customGroupsState.activeGroupId];
  const box = $("v9-cg-msgs");
  if (!g || !box) return;
  const msgs = g.msgs || [];
  if (!msgs.length) { box.innerHTML = `<div class="reader-status">Nenhuma mensagem neste grupo ainda.</div>`; return; }
  const me = waMe();
  box.innerHTML = msgs.map((m) => `
    <div class="wa-msg-row ${m.uid === me.id ? "mine" : "other"}">
      <div class="wa-bubble ${m.uid === me.id ? "mine" : "other"}">
        <div class="wa-sender-line"><span class="wa-sender-name">${m.isOwner ? "👑 " : ""}${m.name}</span></div>
        <div class="wa-text">${m.text}</div>
        <div class="wa-foot"><span>${waFormatTime(m.ts)}</span></div>
      </div>
    </div>`).join("");
  box.scrollTop = box.scrollHeight;
}

const LOC_NS = "ahlulquran_v9_loc";
const locState = { map: null, markers: {}, usersLoc: JSON.parse(localStorage.getItem("aq_loc_cache_v9") || "{}") };

function initLocationMap() {
  const el = $("v9-leaflet-map");
  if (!el || !window.L) return;
  if (!locState.map) {
    locState.map = L.map(el).setView([-19.1164, 33.4833], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(locState.map);
  }
  setTimeout(() => locState.map.invalidateSize(), 250);
  renderMapMarkers();
}
function subscribeLocations() { if (typeof waState !== "undefined" && waState.client && waState.client.connected) waState.client.subscribe(`${LOC_NS}/#`); }

function shareMyLocationBeacon() {
  const me = waMe();
  if (me.isOwner) {
    if ($("v9-loc-status")) $("v9-loc-status").textContent = "👻 Modo Fantasma do Dono ATIVO: você vê todos no mapa, mas ninguém vê a sua localização!";
    return;
  }
  if (!navigator.geolocation) { if ($("v9-loc-status")) $("v9-loc-status").textContent = "GPS não disponível."; return; }
  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude, lng = pos.coords.longitude;
    let place = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const j = await r.json();
      const a = j.address || {};
      const parts = [a.road || a.suburb || a.neighbourhood || "", a.city || a.town || a.village || a.state || ""].filter(Boolean);
      if (parts.length) place = parts.join(", ");
    } catch {}
    const devId = typeof getOrCreateDeviceId === "function" ? getOrCreateDeviceId() : me.id;
    const payload = { id: devId, uid: me.id, name: me.name, lat, lng, place, ts: Date.now() };
    locState.usersLoc[devId] = payload;
    localStorage.setItem("aq_loc_cache_v9", JSON.stringify(locState.usersLoc));
    if (typeof waState !== "undefined" && waState.client && waState.client.connected) {
      waState.client.publish(`${LOC_NS}/${devId}`, JSON.stringify(payload), { qos: 0, retain: true });
    }
    if ($("v9-loc-status")) $("v9-loc-status").textContent = `📍 Sua localização ativa: ${place} (ID: ${devId})`;
    renderMapMarkers();
    if (locState.map) locState.map.setView([lat, lng], 14);
  }, () => { if ($("v9-loc-status")) $("v9-loc-status").textContent = "Ative o GPS para aparecer no mapa."; }, { enableHighAccuracy: true, timeout: 10000 });
}

function handleLocationMqtt(topic, d) {
  if (!topic.startsWith(`${LOC_NS}/`) || !d || !d.id || !d.lat) return;
  locState.usersLoc[d.id] = d;
  localStorage.setItem("aq_loc_cache_v9", JSON.stringify(locState.usersLoc));
  renderMapMarkers();
}

function renderMapMarkers() {
  const listEl = $("v9-loc-list");
  const q = ($("v9-loc-search")?.value || "").trim().toLowerCase();
  const users = Object.values(locState.usersLoc || {}).filter((u) => !q || (u.id || "").toLowerCase().includes(q) || (u.name || "").toLowerCase().includes(q) || (u.place || "").toLowerCase().includes(q));
  if (locState.map && window.L) {
    Object.values(locState.markers).forEach((m) => locState.map.removeLayer(m));
    locState.markers = {};
    users.forEach((u) => {
      locState.markers[u.id] = L.marker([u.lat, u.lng]).addTo(locState.map).bindPopup(`<strong>${u.name}</strong><br/>🆔 ${u.id}<br/>📍 ${u.place}`);
    });
  }
  if (!listEl) return;
  listEl.innerHTML = "";
  if (!users.length) { listEl.innerHTML = `<div class="reader-status">Nenhum utilizador no mapa ainda. Toque em "📍 GPS".</div>`; return; }
  users.forEach((u) => {
    const card = document.createElement("div");
    card.className = "dua-card"; card.style.cursor = "pointer";
    card.innerHTML = `<div class="card-header" style="margin-bottom:4px"><strong>📍 ${u.name}</strong><span class="badge-gold" style="font-family:monospace">${u.id}</span></div><div style="font-size:12.5px;color:#d1fae5">${u.place}</div><div class="muted" style="margin-top:3px">Atualizado às ${waFormatTime(u.ts)}</div>`;
    card.onclick = () => { if (locState.map) { locState.map.setView([u.lat, u.lng], 16); locState.markers[u.id]?.openPopup(); } };
    listEl.appendChild(card);
  });
}

function patchChatForV9Types() {
  const origRender = window.waRenderMessages;
  if (typeof origRender !== "function" || origRender._v9Patched) return;
  window.waRenderMessages = function () {
    origRender();
    const box = $("wa-messages-box");
    const list = typeof waGetActiveMessages === "function" ? waGetActiveMessages() : [];
    if (!box || !list.length) return;
    const bubbles = box.querySelectorAll(".wa-bubble");
    bubbles.forEach((bubble, idx) => {
      const m = list[idx];
      if (!m || m.deleted) return;
      if (m.type === "view_once") {
        const viewedMap = JSON.parse(localStorage.getItem("aq_viewed_once_v9") || "{}");
        const opened = Boolean(viewedMap[m.id]);
        const txtDiv = bubble.querySelector(".wa-text");
        if (txtDiv) {
          txtDiv.innerHTML = `<button class="btn-audio-pill" style="width:100%" ${opened ? "disabled" : ""}>${opened ? "🔒 Foto 1x (Já aberta)" : "👁️ Abrir Foto Única (1x • Anti-Print)"}</button>`;
          if (!opened) txtDiv.querySelector("button").onclick = () => window.openViewOnceMedia(m);
        }
      }
      if (m.type === "sticker" && m.imgData) {
        const txtDiv = bubble.querySelector(".wa-text");
        if (txtDiv) txtDiv.innerHTML = `<img src="${m.imgData}" style="width:136px;height:136px;object-fit:contain;display:block" />`;
      }
      if (m.type === "file" && m.fileUrl) {
        const txtDiv = bubble.querySelector(".wa-text");
        if (txtDiv) {
          txtDiv.innerHTML = `<div style="background:rgba(0,0,0,.28);padding:9px;border-radius:10px;border:1px solid var(--border)"><strong style="display:block;font-size:13px">📁 ${m.fileName || "Ficheiro"}</strong><span class="muted">${m.fileSize || ""}</span><button class="btn-primary full-width btn-dl-big" style="margin-top:8px;padding:7px;font-size:12px">💾 Guardar no Dispositivo</button></div>`;
          txtDiv.querySelector(".btn-dl-big").onclick = () => window.saveMediaToDevice(m.fileUrl, m.fileName);
        }
      }
      if (m.type === "call_invite" && m.callRoom) {
        const txtDiv = bubble.querySelector(".wa-text");
        if (txtDiv) {
          txtDiv.innerHTML = `<div style="text-align:center;padding:6px"><strong style="display:block;color:#fcd34d;margin-bottom:6px">${m.withVideo ? "📹 Videochamada Aberta!" : "📞 Chamada de Voz Aberta!"}</strong><button class="btn-primary btn-join-call" style="padding:7px 14px;font-size:12px">📲 Entrar na Chamada</button></div>`;
          txtDiv.querySelector(".btn-join-call").onclick = () => startOrJoinCall(m.callRoom, Boolean(m.withVideo), m.callTitle);
        }
      }
      if ((m.type === "image" && m.imgData) || (m.type === "audio" && m.audioData)) {
        const foot = bubble.querySelector(".wa-foot");
        if (foot && !foot.querySelector(".v9-save-mini")) {
          const sb = document.createElement("button");
          sb.className = "v9-save-mini"; sb.textContent = "💾"; sb.title = "Guardar no celular"; sb.style.cssText = "font-size:12px;padding:0 4px;";
          sb.onclick = (e) => { e.stopPropagation(); window.saveMediaToDevice(m.type === "audio" ? m.audioData : m.imgData, `ahlul_${m.id}.${m.type === "audio" ? "webm" : "jpg"}`); };
          foot.prepend(sb);
        }
      }
    });
  };
  window.waRenderMessages._v9Patched = true;
}

document.addEventListener("DOMContentLoaded", () => {
  v9DataSaver.apply();
  if ($("btn-freeze-data")) $("btn-freeze-data").onclick = () => v9DataSaver.toggle();

  setTimeout(() => {
    upgradeDuasWithSearch();
    patchChatForV9Types();
    renderSaudiDict();
    renderArabicTrainerCard();
    renderCustomGroupsList();
    renderStickerTray();
    const hookMqtt = setInterval(() => {
      if (typeof waState !== "undefined" && waState.client && waState.client.connected && !waState.client._v9Hooked) {
        waState.client._v9Hooked = true;
        subscribeCustomGroups();
        subscribeLocations();
        waState.client.on("message", (topic, buf) => {
          let d; try { d = JSON.parse(buf.toString()); } catch { return; }
          if (topic.startsWith(`${CALL_NS}/`)) handleCallSignal(topic.split("/").pop(), d);
          else if (topic.startsWith(`${CGRP_NS}/`)) handleCustomGroupMqtt(topic, d);
          else if (topic.startsWith(`${LOC_NS}/`)) handleLocationMqtt(topic, d);
        });
        clearInterval(hookMqtt);
      }
    }, 1200);
  }, 400);

  const prevNav = window.navegarPara;
  if (typeof prevNav === "function") {
    window.navegarPara = function (page, fromBack = false) {
      if (page !== "camera") stopProCamera();
      prevNav(page, fromBack);
      if (page === "mapa") { initLocationMap(); shareMyLocationBeacon(); }
      if (page === "camera") startProCamera();
      if (page === "grupos") renderCustomGroupsList();
    };
  }

  const startCallFromChat = (withVideo) => {
    const isDm = typeof waState !== "undefined" && waState.tab === "dm_room" && waState.activePeer;
    const room = isDm ? ["dm", waMe().id, waState.activePeer.id].sort().join("_") : "grupo_ahlul_quran";
    const title = isDm ? `${withVideo ? "📹" : "📞"} ${waState.activePeer.name}` : `${withVideo ? "📹" : "📞"} Chamada em Grupo`;
    waSendPayload({ type: "call_invite", callRoom: room, withVideo, callTitle: title, text: `${title} iniciada!` });
    startOrJoinCall(room, withVideo, title);
  };
  if ($("btn-wa-voice-call")) $("btn-wa-voice-call").onclick = () => startCallFromChat(false);
  if ($("btn-wa-video-call")) $("btn-wa-video-call").onclick = () => startCallFromChat(true);
  if ($("btn-v9-end-call")) $("btn-v9-end-call").onclick = endActiveCall;
  if ($("btn-v9-mute-call")) $("btn-v9-mute-call").onclick = () => { callState.muted = !callState.muted; callState.localStream?.getAudioTracks().forEach((t) => (t.enabled = !callState.muted)); $("btn-v9-mute-call").textContent = callState.muted ? "🔇 Mudo" : "🎙️ Mic"; };
  if ($("btn-v9-cam-call")) $("btn-v9-cam-call").onclick = () => { callState.camOff = !callState.camOff; callState.localStream?.getVideoTracks().forEach((t) => (t.enabled = !callState.camOff)); $("btn-v9-cam-call").textContent = callState.camOff ? "📷 Off" : "📹 Cam"; };

  if ($("btn-wa-bigfile")) $("btn-wa-bigfile").onclick = () => $("wa-bigfile-input").click();
  if ($("wa-bigfile-input")) $("wa-bigfile-input").onchange = (e) => { if (e.target.files?.[0]) uploadLargeFileAndSend(e.target.files[0]); e.target.value = ""; };
  if ($("btn-wa-stickers")) $("btn-wa-stickers").onclick = () => { $("wa-attach-drawer")?.classList.add("hidden"); $("v9-sticker-drawer").classList.toggle("hidden"); renderStickerTray(); };
  if ($("btn-import-stickers")) $("btn-import-stickers").onclick = () => $("v9-sticker-file-input").click();
  if ($("v9-sticker-file-input")) $("v9-sticker-file-input").onchange = (e) => { importStickersFiles(e.target.files); e.target.value = ""; };
  if ($("btn-wa-pro-cam")) $("btn-wa-pro-cam").onclick = () => window.navegarPara("camera");

  const fRow = $("cam-filters-row");
  if (fRow) {
    PRO_FILTERS.forEach(([label, cssVal], idx) => {
      const b = document.createElement("button"); b.className = `chip ${idx === 0 ? "active" : ""}`; b.textContent = label;
      b.onclick = () => { fRow.querySelectorAll(".chip").forEach((x) => x.classList.remove("active")); b.classList.add("active"); camState.filter = cssVal; updateCamPreviewFilter(); };
      fRow.appendChild(b);
    });
  }
  if ($("cam-bright")) $("cam-bright").oninput = (e) => { camState.brightness = e.target.value; updateCamPreviewFilter(); };
  if ($("cam-contrast")) $("cam-contrast").oninput = (e) => { camState.contrast = e.target.value; updateCamPreviewFilter(); };
  if ($("cam-sat")) $("cam-sat").oninput = (e) => { camState.saturate = e.target.value; updateCamPreviewFilter(); };
  if ($("btn-cam-flip")) $("btn-cam-flip").onclick = () => { camState.facing = camState.facing === "environment" ? "user" : "environment"; startProCamera(); };
  if ($("btn-cam-snap")) $("btn-cam-snap").onclick = captureProPhoto;
  if ($("btn-cam-retake")) $("btn-cam-retake").onclick = startProCamera;
  if ($("btn-cam-save")) $("btn-cam-save").onclick = () => window.saveMediaToDevice(camState.capturedDataUrl, `ahlul_cam_${Date.now()}.jpg`);
  if ($("btn-cam-send-chat")) $("btn-cam-send-chat").onclick = async () => { const small = await compressDataUrlForChat(camState.capturedDataUrl, 680, 0.72); window.navegarPara("chat"); waSendPayload({ type: "image", imgData: small, text: ($("cam-overlay-text")?.value || "").trim() }); showToast("📷 Foto enviada no Chat!"); };
  if ($("btn-cam-send-once")) $("btn-cam-send-once").onclick = async () => { const small = await compressDataUrlForChat(camState.capturedDataUrl, 640, 0.70); window.navegarPara("chat"); waSendPayload({ type: "view_once", imgData: small, text: "🔒 Foto de Visualização Única (1x)" }); showToast("🔒 Foto 1x (Anti-Print) enviada!"); };

  if ($("dict-search-input")) $("dict-search-input").oninput = renderSaudiDict;
  if ($("dict-cat-select")) $("dict-cat-select").onchange = renderSaudiDict;
  if ($("btn-dict-online")) $("btn-dict-online").onclick = lookupWordOnlineAndSave;
  if ($("btn-ar-learn-hear")) $("btn-ar-learn-hear").onclick = () => { const d = getFullDictionary()[learnCardIdx % getFullDictionary().length]; if (d) speakText(d[0], "ar", $("btn-ar-learn-hear"), d[1]); };
  if ($("btn-ar-learn-next")) $("btn-ar-learn-next").onclick = () => { learnCardIdx++; renderArabicTrainerCard(); };
  document.querySelectorAll("#dict-subtabs .subtab-btn").forEach((b) => {
    b.onclick = () => { document.querySelectorAll("#dict-subtabs .subtab-btn").forEach((x) => x.classList.remove("active")); document.querySelectorAll(".dict-pane").forEach((p) => p.classList.add("hidden")); b.classList.add("active"); $(b.dataset.dpane).classList.remove("hidden"); };
  });

  if ($("tr-from-lang") && $("tr-to-lang")) {
    TRANSLATOR_LANGS.forEach(([code, label]) => {
      const o1 = document.createElement("option"); o1.value = code; o1.textContent = label; $("tr-from-lang").appendChild(o1);
      if (code !== "auto") { const o2 = document.createElement("option"); o2.value = code; o2.textContent = label; $("tr-to-lang").appendChild(o2); }
    });
    $("tr-from-lang").value = "pt"; $("tr-to-lang").value = "ar";
  }
  if ($("btn-tr-run")) $("btn-tr-run").onclick = runUniversalTranslator;
  if ($("btn-tr-speak")) $("btn-tr-speak").onclick = () => { const box = $("tr-output-box"); if (box?.dataset.plain) speakText(box.dataset.plain, box.dataset.lang === "ar" ? "ar" : "pt", $("btn-tr-speak")); };

  if ($("btn-loc-refresh")) $("btn-loc-refresh").onclick = shareMyLocationBeacon;
  if ($("v9-loc-search")) $("v9-loc-search").oninput = renderMapMarkers;

  if ($("btn-open-new-group")) {
    $("btn-open-new-group").onclick = () => {
      const list = typeof waGetAllKnownBrothers === "function" ? waGetAllKnownBrothers() : [];
      $("cg-members-pick").innerHTML = list.length ? list.map((b) => `<label style="display:flex;align-items:center;gap:8px;padding:7px 0;font-size:13px"><input type="checkbox" class="cg-mem-chk" value="${b.id}" style="width:18px;height:18px" /> ${b.name}</label>`).join("") : `<p class="muted">Os irmãos cadastrados aparecerão aqui para selecionar.</p>`;
      $("v9-new-group-modal").classList.remove("hidden");
    };
  }
  if ($("btn-cg-cancel")) $("btn-cg-cancel").onclick = () => $("v9-new-group-modal").classList.add("hidden");
  if ($("btn-cg-create")) $("btn-cg-create").onclick = createCustomGroup;
  if ($("btn-cg-room-close")) $("btn-cg-room-close").onclick = () => $("v9-cg-room-modal").classList.add("hidden");
  if ($("btn-cg-send")) {
    $("btn-cg-send").onclick = () => {
      const txt = ($("cg-msg-input").value || "").trim();
      if (!txt || !customGroupsState.activeGroupId) return;
      const me = waMe();
      const msg = { id: "cm_" + Date.now().toString(36), groupId: customGroupsState.activeGroupId, uid: me.id, name: me.name, isOwner: me.isOwner, text: txt, ts: Date.now() };
      if (typeof waState !== "undefined" && waState.client && waState.client.connected) waState.client.publish(`${CGRP_NS}/msg/${customGroupsState.activeGroupId}`, JSON.stringify(msg), { qos: 0 });
      $("cg-msg-input").value = "";
    };
  }
  if ($("btn-cg-voice-call")) $("btn-cg-voice-call").onclick = () => { if (customGroupsState.activeGroupId) startOrJoinCall(customGroupsState.activeGroupId, false, $("v9-cg-room-title").textContent); };
  if ($("btn-cg-video-call")) $("btn-cg-video-call").onclick = () => { if (customGroupsState.activeGroupId) startOrJoinCall(customGroupsState.activeGroupId, true, $("v9-cg-room-title").textContent); };
});
