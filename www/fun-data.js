const LOVE_REMINDERS = [
  "O teu Alcorão tem saudades tuas, vens ler 1 Ayah hoje? 💚",
  "Só 1 minutinho com a palavra de Allah já acalma todo o coração. ✨",
  "Cada letra que lês hoje multiplica-se por 10 bênçãos! Vamos abrir 1 Surah? 📖",
  "Que tal fazer 1 rodada no Caça-Tesouro ou rolar o Dado Mágico agora? 🎲",
  "A Família Ahlul Qur'an está a contar contigo esta semana! 🏆",
  "Antes de dormir, 3 versículos de Al-Ikhlas iluminam a tua noite. 🌙",
  "O teu Ustadh de Tajwid está à tua espera para treinares 1 minuto! 🎙️"
];

const TREASURE_LETTERS = [
  { ar: "ر", name: "Raa" },
  { ar: "م", name: "Mim" },
  { ar: "ل", name: "Lam" },
  { ar: "ن", name: "Nun" },
  { ar: "ق", name: "Qaf" },
  { ar: "س", name: "Sin" }
];

const TREASURE_WORDS = [
  { ar: "الرَّحْمَٰنِ", plain: "الرحمن", pt: "O Clemente" },
  { ar: "الرَّحِيمِ", plain: "الرحيم", pt: "O Misericordioso" },
  { ar: "الْحَمْدُ", plain: "الحمد", pt: "O Louvor" },
  { ar: "السَّلَامُ", plain: "السلام", pt: "A Paz" },
  { ar: "الْقُرْآنُ", plain: "القرآن", pt: "O Alcorão" },
  { ar: "الْمَلِكُ", plain: "الملك", pt: "O Rei" },
  { ar: "النُّورُ", plain: "النور", pt: "A Luz" },
  { ar: "الصَّبْرُ", plain: "الصبر", pt: "A Paciência" },
  { ar: "الْجَنَّةُ", plain: "الجنة", pt: "O Paraíso" },
  { ar: "الْقَمَرُ", plain: "القمر", pt: "A Lua" },
  { ar: "الشَّمْسُ", plain: "الشمس", pt: "O Sol" },
  { ar: "الْفَلَقِ", plain: "الفلق", pt: "A Alvorada" },
  { ar: "النَّاسِ", plain: "الناس", pt: "A Humanidade" },
  { ar: "الْكَوْثَرَ", plain: "الكوثر", pt: "A Abundância" },
  { ar: "الصَّلَاةَ", plain: "الصلاة", pt: "A Oração" },
  { ar: "الْإِيمَانُ", plain: "الإيمان", pt: "A Fé" },
  { ar: "الْعِلْمُ", plain: "العلم", pt: "O Conhecimento" },
  { ar: "الْحَقُّ", plain: "الحق", pt: "A Verdade" },
  { ar: "الْفَجْرِ", plain: "الفجر", pt: "A Aurora" },
  { ar: "الْقَدْرِ", plain: "القدر", pt: "O Decreto" },
  { ar: "مُحَمَّدٌ", plain: "محمد", pt: "Muhammad ﷺ" },
  { ar: "رَبِّ", plain: "رب", pt: "Senhor" },
  { ar: "قُلْ", plain: "قل", pt: "Dize" },
  { ar: "مُسْلِمٌ", plain: "مسلم", pt: "Muçulmano" }
];

const HIFZ_BATTLE_BANK = [
  { ref: "Al-Fatiha 1:2", start: "الْحَمْدُ لِلَّهِ ...", pt: "Todo louvor pertence a Allah...", opts: ["رَبِّ الْعَالَمِينَ", "مَالِكِ يَوْمِ الدِّينِ", "الصِّرَاطَ الْمُسْتَقِيمَ"], ans: 0 },
  { ref: "Al-Ikhlas 112:1", start: "قُلْ هُوَ اللَّهُ ...", pt: "Dize: Ele é Allah...", opts: ["الصَّمَدُ", "أَحَدٌ", "الْفَلَقِ"], ans: 1 },
  { ref: "Al-Ikhlas 112:3", start: "لَمْ يَلِدْ ...", pt: "Não gerou...", opts: ["وَلَمْ يُولَدْ", "كُفُوًا أَحَدٌ", "مَا خَلَقَ"], ans: 0 },
  { ref: "Al-Kawthar 108:1", start: "إِنَّا أَعْطَيْنَاكَ ...", pt: "Em verdade, concedemos-te...", opts: ["الْكَوْثَرَ", "الْقَدْرِ", "النَّصْرُ"], ans: 0 },
  { ref: "Al-Asr 103:1-2", start: "وَالْعَصْرِ • إِنَّ الْإِنسَانَ ...", pt: "Pelo Tempo! Em verdade, o ser humano...", opts: ["لَفِي خُسْرٍ", "فِي جَنَّاتٍ", "بِالْحَقِّ"], ans: 0 },
  { ref: "Al-Falaq 113:1", start: "قُلْ أَعُوذُ بِرَبِّ ...", pt: "Dize: Refugio-me no Senhor...", opts: ["النَّاسِ", "الْفَلَقِ", "الْعَالَمِينَ"], ans: 1 },
  { ref: "An-Nas 114:1", start: "قُلْ أَعُوذُ بِرَبِّ ...", pt: "Dize: Refugio-me no Senhor dos humanos", opts: ["النَّاسِ", "الْفَجْرِ", "التِّينِ"], ans: 0 },
  { ref: "Ash-Sharh 94:5", start: "فَإِنَّ مَعَ الْعُسْرِ ...", pt: "Em verdade, com a dificuldade vem...", opts: ["يُسْرًا", "صَبْرًا", "نُورًا"], ans: 0 },
  { ref: "Al-Baqara 2:152", start: "فَاذْكُرُونِي ...", pt: "Lembrai-vos de Mim...", opts: ["أَذْكُرْكُمْ", "أَرْزُقْكُمْ", "أَهْدِكُمْ"], ans: 0 },
  { ref: "Al-Alaq 96:1", start: "اقْرَأْ بِاسْمِ رَبِّكَ ...", pt: "Lê, em nome do teu Senhor...", opts: ["الَّذِي خَلَقَ", "الرَّحْمَٰنِ", "الْأَكْرَمُ"], ans: 0 },
  { ref: "An-Nasr 110:1", start: "إِذَا جَاءَ نَصْرُ اللَّهِ ...", pt: "Quando vier o socorro de Allah...", opts: ["وَالْفَتْحُ", "وَالْعَصْرِ", "وَالْقَمَرُ"], ans: 0 },
  { ref: "Al-Qadr 97:3", start: "لَيْلَةُ الْقَدْرِ خَيْرٌ ...", pt: "A Noite do Decreto é melhor...", opts: ["مِّنْ أَلْفِ شَهْرٍ", "مِّنَ الدُّنْيَا", "مِّنْ كُلِّ يَوْمٍ"], ans: 0 }
];

const JANNAH_LEVELS = [
  { lvl: 1, name: "Portão da Intenção (Niyyah)", req: 1, icon: "🌱" },
  { lvl: 2, name: "Jardim da Paz (Dar as-Salam)", req: 2, icon: "🕊️" },
  { lvl: 3, name: "Jardim da Eternidade (Jannat al-Khuld)", req: 4, icon: "🌴" },
  { lvl: 4, name: "Jardim das Delícias (Jannat an-Na'im)", req: 6, icon: "✨" },
  { lvl: 5, name: "Jardim do Refúgio (Jannat al-Ma'wa)", req: 8, icon: "🏞️" },
  { lvl: 6, name: "Jardim do Éden (Jannat Adn)", req: 10, icon: "💎" },
  { lvl: 7, name: "Portão Ar-Rayyan", req: 13, icon: "🌙" },
  { lvl: 8, name: "Jannatul Firdaws (Nível Supremo)", req: 16, icon: "👑" }
];

const JANNAH_SURAHS = [
  "1. Al-Fatiha", "114. An-Nas", "113. Al-Falaq", "112. Al-Ikhlas",
  "111. Al-Masad", "110. An-Nasr", "109. Al-Kafirun", "108. Al-Kawthar",
  "107. Al-Ma'un", "106. Quraysh", "105. Al-Fil", "104. Al-Humaza",
  "103. Al-Asr", "102. At-Takathur", "97. Al-Qadr", "94. Ash-Sharh"
];

const DICE_MISSIONS = [
  { l: "ق", ref: "Al-Ikhlas 112:1", ar: "قُلْ هُوَ اللَّهُ أَحَدٌ", pt: "Dize: Ele é Allah, o Único." },
  { l: "ب", ref: "Al-Fatiha 1:1", ar: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", pt: "Em nome de Allah, o Clemente, o Misericordioso." },
  { l: "إ", ref: "Al-Kawthar 108:1", ar: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", pt: "Em verdade, concedemos-te a Abundância." },
  { l: "و", ref: "Al-Asr 103:1", ar: "وَالْعَصْرِ", pt: "Pelo Tempo!" },
  { l: "ف", ref: "Ash-Sharh 94:5", ar: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", pt: "Em verdade, com a dificuldade vem a facilidade." },
  { l: "ا", ref: "Al-Alaq 96:1", ar: "اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ", pt: "Lê, em nome do teu Senhor que criou!" },
  { l: "ر", ref: "Ta-Ha 20:114", ar: "رَبِّ زِدْنِي عِلْمًا", pt: "Ó meu Senhor, aumenta-me em conhecimento!" },
  { l: "ل", ref: "Al-Baqara 2:286", ar: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا", pt: "Allah não sobrecarrega alma alguma além da sua capacidade." }
];

const USTADH_DRILLS = [
  { id: "qalqalah", rule: "Qalqalah (Eco Seco)", ar: "قُلْ هُوَ اللَّهُ أَحَدٌ", tr: "Qul huwallahu Ahad(e)", tip: "Fale claro e faça um leve eco seco no 'D' final de Ahad sem puxar vogal longa.", minMs: 1400, maxMs: 4200 },
  { id: "ghunnah", rule: "Ghunnah (Som Nasal 2 Tempos)", ar: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", tr: "In-naaa a'taynākal-kawthar", tip: "Segure o som nasal do 'Nn' (نّ) por 2 tempos suaves pelo nariz!", minMs: 2200, maxMs: 5500 },
  { id: "madd", rule: "Madd (Alongamento 4-6 Tempos)", ar: "وَلَا الضَّالِّينَ", tr: "Wa lad-daaaaaallīn", tip: "Alongue o 'A' com firmeza antes do 'L' dobrado por cerca de 4 a 6 tempos.", minMs: 2400, maxMs: 6000 },
  { id: "qalqalah2", rule: "Qalqalah no Qaf (ق)", ar: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", tr: "Qul a'udhu bi-rabbil-Falaq(e)", tip: "Deixe o som do 'Q' final dar um pequeno rebote limpo no fundo da garganta.", minMs: 1700, maxMs: 4600 }
];

const CARTOON_STORIES = [
  {
    id: "fil",
    tab: "🐘 Al-Fil",
    title: "Surata Al-Fil (O Elefante)",
    scenes: [
      {
        caption: "Cena 1: Um rei arrogante chamado Abraha marchou rumo a Meca com um grande exército e um elefante gigante para tentar derrubar a Kaaba.",
        svg: `<svg viewBox="0 0 400 225"><rect width="400" height="225" fill="#18222e"/><circle cx="330" cy="45" r="24" fill="#fbbf24"><animate attributeName="r" values="23;26;23" dur="3s" repeatCount="indefinite"/></circle><path d="M0 170 Q100 140 220 170 T400 165 L400 225 L0 225 Z" fill="#92400e"/><rect x="305" y="110" width="52" height="58" fill="#111" stroke="#fcd34d" stroke-width="2"/><rect x="305" y="122" width="52" height="7" fill="#fcd34d"/><g><animateTransform attributeName="transform" type="translate" values="0,0;18,0;0,0" dur="4s" repeatCount="indefinite"/><ellipse cx="115" cy="140" rx="42" ry="28" fill="#64748b"/><circle cx="155" cy="130" r="18" fill="#64748b"/><path d="M170 134 Q182 148 175 162" stroke="#64748b" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="90" y="158" width="12" height="22" fill="#475569"/><rect x="130" y="158" width="12" height="22" fill="#475569"/></g></svg>`
      },
      {
        caption: "Cena 2: O grande elefante parou e se ajoelhou recusando avançar contra a Casa Sagrada de Allah!",
        svg: `<svg viewBox="0 0 400 225"><rect width="400" height="225" fill="#0f172a"/><rect x="295" y="102" width="60" height="68" fill="#09090b" stroke="#fcd34d" stroke-width="2"/><rect x="295" y="115" width="60" height="8" fill="#fcd34d"/><path d="M0 175 L400 175 L400 225 L0 225 Z" fill="#78350f"/><g fill="#38bdf8"><path d="M70 40 Q85 28 100 40 Q85 36 70 40"><animateTransform attributeName="transform" type="translate" values="0,0;40,12;0,0" dur="2.5s" repeatCount="indefinite"/></path><path d="M140 30 Q155 18 170 30 Q155 26 140 30"><animateTransform attributeName="transform" type="translate" values="0,0;50,18;0,0" dur="2.2s" repeatCount="indefinite"/></path><path d="M210 45 Q225 33 240 45 Q225 41 210 45"><animateTransform attributeName="transform" type="translate" values="0,0;35,10;0,0" dur="2.8s" repeatCount="indefinite"/></path></g><text x="200" y="100" fill="#fcd34d" font-size="18" font-weight="bold" text-anchor="middle">Allah enviou bandos de pássaros (Ababil)!</text></svg>`
      },
      {
        caption: "Cena 3: Os pássaros Ababil protegeram a Kaaba com pequenas pedras de argila endurecida. Lição: ninguém pode vencer o poder de Allah!",
        svg: `<svg viewBox="0 0 400 225"><rect width="400" height="225" fill="#06281e"/><circle cx="200" cy="112" r="78" fill="rgba(252,211,77,0.12)"><animate attributeName="r" values="70;88;70" dur="3s" repeatCount="indefinite"/></circle><rect x="165" y="80" width="70" height="80" fill="#000" stroke="#fcd34d" stroke-width="3"/><rect x="165" y="96" width="70" height="9" fill="#fcd34d"/><text x="200" y="196" fill="#3ED17E" font-size="16" font-weight="bold" text-anchor="middle">A Kaaba permaneceu protegida! 🕋</text></svg>`
      }
    ]
  },
  {
    id: "kahf",
    tab: "⛰️ Al-Kahf",
    title: "Surata Al-Kahf (Os Jovens da Caverna)",
    scenes: [
      {
        caption: "Cena 1: Um grupo de jovens corajosos acreditou somente em Allah e refugiou-se numa caverna tranquila junto com seu fiel cãozinho para proteger a sua fé.",
        svg: `<svg viewBox="0 0 400 225"><rect width="400" height="225" fill="#0a192f"/><circle cx="70" cy="45" r="22" fill="#fde68a"/><path d="M60 225 Q200 20 340 225 Z" fill="#1e293b"/><path d="M135 225 Q200 95 265 225 Z" fill="#020617"/><circle cx="170" cy="185" r="10" fill="#3ED17E"/><circle cx="200" cy="180" r="10" fill="#3ED17E"/><circle cx="230" cy="185" r="10" fill="#3ED17E"/><text x="200" y="42" fill="#fcd34d" font-size="15" font-weight="bold" text-anchor="middle">Fé firme na Caverna</text></svg>`
      },
      {
        caption: "Cena 2: Allah os fez dormir em paz profunda durante 309 anos lunares, protegendo-os do sol e do mal até a verdade vencer na cidade!",
        svg: `<svg viewBox="0 0 400 225"><rect width="400" height="225" fill="#062019"/><circle cx="200" cy="95" r="46" fill="#fcd34d" opacity="0.22"><animate attributeName="opacity" values="0.12;0.38;0.12" dur="2.6s" repeatCount="indefinite"/></circle><text x="200" y="102" fill="#fcd34d" font-size="34" font-weight="bold" text-anchor="middle">309 ANOS</text><text x="200" y="150" fill="#ecfdf5" font-size="15" text-anchor="middle">Quem confia em Allah nunca fica desamparado! ✨</text></svg>`
      }
    ]
  },
  {
    id: "qadr",
    tab: "🌙 Al-Qadr",
    title: "Surata Al-Qadr (A Noite do Decreto)",
    scenes: [
      {
        caption: "Cena 1: Em uma noite luminosa do Ramadão, o Sagrado Alcorão começou a descer como guia de misericórdia para toda a humanidade.",
        svg: `<svg viewBox="0 0 400 225"><rect width="400" height="225" fill="#040d1a"/><circle cx="200" cy="85" r="34" fill="#fcd34d"/><circle cx="216" cy="76" r="29" fill="#040d1a"/><g fill="#fff"><circle cx="80" cy="50" r="2.5"><animate attributeName="opacity" values="0.2;1;0.2" dur="2s" repeatCount="indefinite"/></circle><circle cx="310" cy="60" r="3"><animate attributeName="opacity" values="1;0.2;1" dur="2.3s" repeatCount="indefinite"/></circle><circle cx="130" cy="140" r="2"><animate attributeName="opacity" values="0.3;1;0.3" dur="1.7s" repeatCount="indefinite"/></circle><circle cx="290" cy="150" r="2.5"><animate attributeName="opacity" values="0.2;1;0.2" dur="2.1s" repeatCount="indefinite"/></circle></g><text x="200" y="185" fill="#3ED17E" font-size="16" font-weight="bold" text-anchor="middle">Melhor do que 1.000 meses! 🌙</text></svg>`
      },
      {
        caption: "Cena 2: Nessa noite os anjos e Jibril descem trazendo paz absoluta até o nascer da aurora!",
        svg: `<svg viewBox="0 0 400 225"><rect width="400" height="225" fill="#0b2920"/><rect x="0" y="155" width="400" height="70" fill="#f59e0b" opacity="0.25"><animate attributeName="opacity" values="0.15;0.45;0.15" dur="3s" repeatCount="indefinite"/></rect><text x="200" y="105" fill="#fcd34d" font-size="26" font-weight="bold" text-anchor="middle">سَلَامٌ هِيَ حَتَّىٰ مَطْلَعِ الْفَجْرِ</text><text x="200" y="148" fill="#ecfdf5" font-size="14" text-anchor="middle">Paz até o surgir da aurora! ✨</text></svg>`
      }
    ]
  }
];

const LIVING_ALPHABET = [
  ["أ","Alif","🦸","Super-Herói","A","Eu sou o Alif! Fico bem retinho e forte como um super-herói, abrindo a palavra Allah!",[262,330,392,523]],
  ["ب","Baa","⛵","Barquinho","B","Eu sou o Baa! Pareço um barquinho flutuando no mar com 1 pontinho mergulhando embaixo!",[294,349,440,587]],
  ["ت","Taa","😊","Sorriso Feliz","T","Eu sou o Taa! Tenho um sorriso largo e 2 olhinhos brilhantes lá dentro!",[330,392,494,659]],
  ["ث","Thaa","👑","Coroa Real","Th","Eu sou o Thaa! Uso uma coroa com 3 estrelinhas e a pontinha da língua encosta nos dentes!",[349,440,523,698]],
  ["ج","Jim","🐪","Camelo Esperto","J","Eu sou o Jim! Guardo 1 pedrinha preciosa bem na minha barriguinha!",[392,494,587,784]],
  ["ح","Haa","🌬️","Vento Suave","H (garganta)","Eu sou o Haa! Não tenho nenhum ponto e venho quentinho do fundo da garganta!",[440,523,659,880]],
  ["خ","Khaa","😴","Ronquinho","Kh","Eu sou o Khaa! Levo 1 pontinho no chapéu e faço um som forte na garganta!",[262,311,392,523]],
  ["د","Dal","🚪","Portinha Aberta","D","Eu sou o Dal! Pareço uma portinha dobrada pronta para receber boas notícias!",[294,370,440,587]],
  ["ذ","Dhal","🐝","Abelha Zumbindo","Dh","Eu sou o Dhal! Sou irmão do Dal, mas tenho uma estrelinha no topo e som suave!",[330,415,494,659]],
  ["ر","Raa","🌙","Meia-Lua","R","Eu sou o Raa! Escorrego suave como uma meia-lua brilhando no céu!",[349,440,523,698]],
  ["ز","Zay","⚡","Zumbido Rápido","Z","Eu sou o Zay! Escorrego com 1 pontinho em cima fazendo zzzzzz!",[392,494,587,784]],
  ["س","Sin","🌊","Três Ondinhas","S","Eu sou o Sin! Tenho três ondinhas do mar e faço um sssss bem suave!",[262,330,392,494]],
  ["ش","Shin","🤫","Silêncio das Estrelas","Sh","Eu sou o Shin! Tenho 3 ondinhas com 3 estrelas e digo shhhh para ouvir o Alcorão!",[294,349,440,523]],
  ["ص","Sad","🦁","Leão Valente","S (cheio)","Eu sou o Sad! Sou forte e cheio como a voz de um leão corajoso!",[330,392,494,587]],
  ["ض","Dad","🛡️","Escudo do Árabe","D (cheio)","Eu sou o Dad! Sou tão especial que o árabe é chamado de língua do Dad!",[349,440,523,659]],
  ["ط","Taa","🥁","Tambor Forte","T (cheio)","Eu sou o Taa forte! Toco com energia e faço eco no Qalqalah!",[392,494,587,698]],
  ["ظ","Dhaa","☂️","Guarda-Sol","Dh (cheio)","Eu sou o Dhaa! Tenho um guarda-sol elegante com 1 ponto do lado!",[440,523,659,784]],
  ["ع","Ayn","👁️","Olho Curioso","A (garganta)","Eu sou o Ayn! Venho lá do meio da garganta para dar beleza à recitação!",[262,349,440,523]],
  ["غ","Ghayn","☁️","Nuvem Chuvosa","Gh","Eu sou o Ghayn! Tenho 1 gotinha de chuva em cima e faço som de gargarejo suave!",[294,392,494,587]],
  ["ف","Faa","🦋","Borboleta","F","Eu sou o Faa! Tenho 1 pontinho na cabeça e voo leve como uma borboleta!",[330,440,523,659]],
  ["ق","Qaf","🏔️","Montanha Firme","Q","Eu sou o Qaf! Tenho 2 olhinhos no topo e abro a palavra Qur'an!",[349,494,587,698]],
  ["ك","Kaf","📚","Livro Aberto","K","Eu sou o Kaf! Seguro um pequeno símbolo dentro como um livrinho aberto!",[392,523,659,784]],
  ["ل","Lam","🍭","Cajado Doce","L","Eu sou o Lam! Pareço um cajado bonito que adora se juntar com o Alif!",[262,330,392,523]],
  ["م","Mim","🎵","Nota Musical","M","Eu sou o Mim! Fecho os lábios e canto um mmmm gostoso no Ghunnah!",[294,349,440,587]],
  ["ن","Nun","🥣","Tigelinha com Pérola","N","Eu sou o Nun! Sou uma tigelinha sorridente com 1 pérola no meio!",[330,392,494,659]],
  ["ه","Haa","🌸","Florzinha Leve","H","Eu sou o Haa suave! Saio do peito leve como o aroma de uma flor!",[349,440,523,698]],
  ["و","Waw","🎈","Balãozinho","W / U","Eu sou o Waw! Pareço um balãozinho pronto para subir no alongamento Madd!",[392,494,587,784]],
  ["ي","Yaa","🦆","Patinho na Lagoa","Y / I","Eu sou o Yaa! Pareço um patinho nadando com 2 patinhas (pontinhos) embaixo!",[440,523,659,880]]
];

const CHALLENGE_30_SURAHS = [
  "1. Al-Fatiha","114. An-Nas","113. Al-Falaq","112. Al-Ikhlas","111. Al-Masad",
  "110. An-Nasr","109. Al-Kafirun","108. Al-Kawthar","107. Al-Ma'un","106. Quraysh",
  "105. Al-Fil","104. Al-Humaza","103. Al-Asr","102. At-Takathur","101. Al-Qari'a",
  "100. Al-Adiyat","99. Az-Zalzala","98. Al-Bayyina","97. Al-Qadr","96. Al-Alaq",
  "95. At-Tin","94. Ash-Sharh","93. Ad-Duha","92. Al-Layl","91. Ash-Shams",
  "90. Al-Balad","89. Al-Fajr","88. Al-Ghashiya","87. Al-A'la","86. At-Tariq"
];
