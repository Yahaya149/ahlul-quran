const CITIES = [
  { name: "Chimoio, MZ", lat: -19.1164, lng: 33.4833, tz: 2 },
  { name: "Maputo, MZ", lat: -25.9692, lng: 32.5732, tz: 2 },
  { name: "Beira, MZ", lat: -19.8436, lng: 34.8389, tz: 2 },
  { name: "Nampula, MZ", lat: -15.1165, lng: 39.2666, tz: 2 },
  { name: "Quelimane, MZ", lat: -17.8786, lng: 36.8883, tz: 2 },
  { name: "Tete, MZ", lat: -16.1564, lng: 33.5867, tz: 2 },
  { name: "Pemba, MZ", lat: -12.9740, lng: 40.5178, tz: 2 },
  { name: "Nacala, MZ", lat: -14.5626, lng: 40.6854, tz: 2 },
  { name: "Lichinga, MZ", lat: -13.3128, lng: 35.2406, tz: 2 },
  { name: "Xai-Xai, MZ", lat: -25.0519, lng: 33.6442, tz: 2 },
  { name: "Inhambane, MZ", lat: -23.8650, lng: 35.3833, tz: 2 },
  { name: "Luanda, AO", lat: -8.8383, lng: 13.2344, tz: 1 },
  { name: "Lisboa, PT", lat: 38.7223, lng: -9.1393, tz: 0 },
  { name: "São Paulo, BR", lat: -23.5505, lng: -46.6333, tz: -3 },
  { name: "Meca, SA", lat: 21.4225, lng: 39.8262, tz: 3 }
];

const DAILY_REMINDERS = [
  { ar: "فَاذْكُرُونِي أَذْكُرْكُمْ", pt: "Lembrai-vos de Mim, que Eu Me lembrarei de vós.", ref: "Alcorão • Al-Baqara 2:152" },
  { ar: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", pt: "Em verdade, com a dificuldade vem a facilidade.", ref: "Alcorão • Ash-Sharh 94:5" },
  { ar: "وَقُل رَّبِّ زِدْنِي عِلْمًا", pt: "E dize: Ó meu Senhor, aumenta-me em conhecimento!", ref: "Alcorão • Ta-Ha 20:114" },
  { ar: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ", pt: "Em verdade, Allah está com os pacientes.", ref: "Alcorão • Al-Baqara 2:153" },
  { ar: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا", pt: "Allah não sobrecarrega alma alguma além da sua capacidade.", ref: "Alcorão • Al-Baqara 2:286" },
  { ar: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ", pt: "E quem confia em Allah, Ele lhe basta.", ref: "Alcorão • At-Talaq 65:3" }
];

const DHIKRS = [
  { ar: "سُبْحَانَ اللَّهِ", tr: "SubhanAllah", pt: "Glória a Allah" },
  { ar: "الْحَمْدُ لِلَّهِ", tr: "Alhamdulillah", pt: "Louvado seja Allah" },
  { ar: "اللَّهُ أَكْبَرُ", tr: "Allahu Akbar", pt: "Allah é o Maior" },
  { ar: "أَسْتَغْفِرُ اللَّهَ", tr: "Astaghfirullah", pt: "Peço perdão a Allah" },
  { ar: "لَا إِلَٰهَ إِلَّا اللَّهُ", tr: "La ilaha illallah", pt: "Não há divindade senão Allah" },
  { ar: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ", tr: "Allahumma salli ala Muhammad", pt: "Ó Allah, envia bênçãos sobre Muhammad" }
];

// Duas com Wudu completo + Dia a dia + Quebra do Jejum (todos com áudio!)
const DUAS = [
  { cat: "Wudu", title: "Ao iniciar o Wudu (Ablução)", ar: "بِسْمِ اللَّهِ وَالْحَمْدُ لِلَّهِ", tr: "Bismillahi wal-hamdulillah", pt: "Em nome de Allah, e todos os louvores pertencem a Allah." },
  { cat: "Wudu", title: "Durante o Wudu", ar: "اللَّهُمَّ اغْفِرْ لِي ذَنْبِي وَوَسِّعْ لِي فِي دَارِي وَبَارِكْ لِي فِي رِزْقِي", tr: "Allahummaghfir li dhanbi, wa wassi' li fi dari, wa barik li fi rizqi", pt: "Ó Allah, perdoa os meus pecados, amplia a minha morada e abençoa o meu sustento." },
  { cat: "Wudu", title: "Após terminar o Wudu (Shahada + Súplica)", ar: "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ", tr: "Ash-hadu an la ilaha illallahu wahdahu la sharika lah, wa ash-hadu anna Muhammadan abduhu wa rasuluh. Allahummaj'alni minat-tawwabina waj'alni minal-mutatahhirin", pt: "Testemunho que não há divindade senão Allah, Único sem parceiros, e que Muhammad é Seu servo e mensageiro. Ó Allah, coloca-me entre os que se arrependem e entre os que se purificam." },
  { cat: "Jejum", title: "Ao quebrar o jejum (Iftar)", ar: "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ", tr: "Dhahabaz-zama'u wabtallatil-uruqu wa thabatal-ajru in sha Allah", pt: "A sede se foi, as veias se umedeceram e a recompensa foi confirmada, se Allah quiser." },
  { cat: "Dia a Dia", title: "Ao acordar", ar: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ", tr: "Alhamdulillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur", pt: "Louvado seja Allah que nos deu a vida após nos ter feito dormir, e a Ele será o retorno." },
  { cat: "Dia a Dia", title: "Antes de comer", ar: "بِسْمِ اللَّهِ", tr: "Bismillah", pt: "Em nome de Allah." },
  { cat: "Dia a Dia", title: "Ao sair de casa", ar: "بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", tr: "Bismillah, tawakkaltu alallah, wa la hawla wa la quwwata illa billah", pt: "Em nome de Allah, confio em Allah, e não há poder nem força senão em Allah." },
  { cat: "Dia a Dia", title: "Por conhecimento e sustento", ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا", tr: "Allahumma inni as'aluka ilman nafi'an wa rizqan tayyiban wa amalan mutaqabbalan", pt: "Ó Allah, peço-Te conhecimento benéfico, sustento puro e ações aceitas." },
  { cat: "Dia a Dia", title: "Antes de dormir", ar: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", tr: "Bismika Allahumma amutu wa ahya", pt: "Em Teu nome, ó Allah, eu morro (durmo) e vivo." }
];

// BIBLIOTECA DE HADITHS AUTÊNTICOS (100% OFFLINE)
const HADITHS = [
  {
    cat: "fe",
    title: "As ações valem pelas intenções",
    ar: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى",
    pt: "Em verdade, as ações são julgadas apenas de acordo com as intenções, e cada pessoa terá apenas aquilo que intencionou.",
    source: "Sahih al-Bukhari 1 • Sahih Muslim 1907 (Narrado por Umar ibn al-Khattab)"
  },
  {
    cat: "carater",
    title: "Amar para o irmão o que ama para si",
    ar: "لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
    pt: "Nenhum de vós crê verdadeiramente até que ame para o seu irmão aquilo que ama para si mesmo.",
    source: "Sahih al-Bukhari 13 • Sahih Muslim 45 (Narrado por Anas ibn Malik)"
  },
  {
    cat: "oracao",
    title: "O melhor dentre vós",
    ar: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
    pt: "O melhor dentre vós é aquele que aprende o Alcorão e o ensina.",
    source: "Sahih al-Bukhari 5027 (Narrado por Uthman ibn Affan)"
  },
  {
    cat: "carater",
    title: "Falar o bem ou permanecer em silêncio",
    ar: "مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ",
    pt: "Quem crê em Allah e no Último Dia, que diga o bem ou permaneça em silêncio.",
    source: "Sahih al-Bukhari 6018 • Sahih Muslim 47 (Narrado por Abu Hurairah)"
  },
  {
    cat: "carater",
    title: "O verdadeiro forte controla a raiva",
    ar: "لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ",
    pt: "O forte não é aquele que vence na luta física; o verdadeiro forte é aquele que controla a si mesmo no momento da raiva.",
    source: "Sahih al-Bukhari 6114 • Sahih Muslim 2609"
  },
  {
    cat: "oracao",
    title: "A oração limpa os pecados",
    ar: "الصَّلَوَاتُ الْخَمْسُ، وَالْجُمُعَةُ إِلَى الْجُمُعَةِ، كَفَّارَاتٌ لِمَا بَيْنَهُنَّ مَا لَمْ تُغْشَ الْكَبَائِرُ",
    pt: "As cinco orações diárias e de uma sexta-feira à outra são expiação para os pecados cometidos entre elas, desde que se evitem os pecados maiores.",
    source: "Sahih Muslim 233 (Narrado por Abu Hurairah)"
  },
  {
    cat: "fe",
    title: "A facilidade na religião",
    ar: "يَسِّرُوا وَلَا تُعَسِّرُوا، وَبَشِّرُوا وَلَا تُنَفِّرُوا",
    pt: "Facilitai as coisas e não as dificulteis; dai boas novas e não afasteis as pessoas.",
    source: "Sahih al-Bukhari 69 • Sahih Muslim 1734"
  },
  {
    cat: "jejum",
    title: "O valor do Jejum no Ramadão",
    ar: "مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ",
    pt: "Quem jejuar no Ramadão com fé sincera e esperando a recompensa de Allah terá perdoados todos os seus pecados passados.",
    source: "Sahih al-Bukhari 38 • Sahih Muslim 760"
  },
  {
    cat: "jejum",
    title: "A grande virtude do Jejum no Dia de Arafah",
    ar: "صِيَامُ يَوْمِ عَرَفَةَ أَحْتَسِبُ عَلَى اللَّهِ أَنْ يُكَفِّرَ السَّنَةَ الَّتِي قَبْلَهُ وَالسَّنَةَ الَّتِي بَعْدَهُ",
    pt: "Quanto ao jejum do Dia de Arafah, espero em Allah que ele expie os pecados do ano anterior e do ano seguinte.",
    source: "Sahih Muslim 1162 (Narrado por Abu Qatadah)"
  },
  {
    cat: "jejum",
    title: "Jejum dos 6 dias de Shawwal",
    ar: "مَنْ صَامَ رَمَضَانَ ثُمَّ أَتْبَعَهُ سِتًّا مِنْ شَوَّالٍ كَانَ كَصِيَامِ الدَّهْرِ",
    pt: "Quem jejuar o Ramadão e depois o seguir com seis dias de Shawwal, será como se tivesse jejuado o ano inteiro.",
    source: "Sahih Muslim 1164 (Narrado por Abu Ayyub al-Ansari)"
  },
  {
    cat: "carater",
    title: "Sorrir é caridade",
    ar: "تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ",
    pt: "O teu sorriso no rosto do teu irmão é uma caridade (Sadaqah) para ti.",
    source: "Jami' at-Tirmidhi 1956 (Sahih)"
  },
  {
    cat: "oracao",
    title: "A recompensa de cada letra do Alcorão",
    ar: "مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا",
    pt: "Quem ler uma única letra do Livro de Allah receberá uma boa ação, e cada boa ação é multiplicada por dez.",
    source: "Jami' at-Tirmidhi 2910 (Sahih)"
  }
];

// AULAS DE TAJWID (100% OFFLINE)
const TAJWID_LESSONS = [
  {
    num: "Aula 1",
    title: "O que é Tajwid e Pontos de Articulação (Makharij)",
    desc: "Tajwid significa 'embelezar' e dar a cada letra árabe o seu direito exato na pronúncia. As letras saem de 5 regiões principais: Garganta (Al-Halq), Língua (Al-Lisan), Lábios (Ash-Shafatan), Cavidade Oral (Al-Jawf) e Nariz (Al-Khayshum).",
    exampleAr: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    exampleTr: "Pronuncie o 'Ha' (ح) fundo na garganta, diferente do 'H' suave (ه)."
  },
  {
    num: "Aula 2",
    title: "Ghunnah (Som Nasal) no نّ e مّ",
    desc: "Sempre que as letras Nun (نّ) ou Mim (مّ) aparecerem com Shaddah (sinal de duplicação), deve-se segurar um som nasal vibrante pelo tempo de 2 tempos (Harakat).",
    exampleAr: "إِنَّ اللَّهَ • ثُمَّ كَلَّا",
    exampleTr: "In-na Allah • Thum-ma kalla (segure o 'n' e o 'm' pelo nariz por 2 tempos)."
  },
  {
    num: "Aula 3",
    title: "Regras do Nun Sakinah (نْ) e Tanwin (ـً ـٍ ـٌ)",
    desc: "São 4 regras essenciais dependendo da letra que vem logo depois:\n• Izhar (Claro): antes das 6 letras da garganta (ء ه ع ح غ خ) — pronuncia-se o N claro.\n• Idgham (Fusão): antes de ي ر م ل و ن (palavra 'Yarmalun') — funde-se na letra seguinte.\n• Iqlab (Troca): antes do ب — o N vira um som suave de M com nasalização.\n• Ikhfa (Ocultação): antes das outras 15 letras — som suave entre o claro e o fundido.",
    exampleAr: "مِنْ خَوْفٍ (Izhar) • مَن يَعْمَلْ (Idgham) • مِن بَعْدِ (Iqlab)",
    exampleTr: "Min khawf • May-ya'mal • Mim-ba'di"
  },
  {
    num: "Aula 4",
    title: "Qalqalah (Eco nas 5 letras: ق ط ب ج د)",
    desc: "Quando uma das 5 letras da frase 'Qutbu Jadd' (ق ط ب ج د) estiver com Sukun (sem vogal) ou no final da parada de um versículo, faz-se um leve 'eco' (rebote) sem adicionar vogal.",
    exampleAr: "قُلْ هُوَ اللَّهُ أَحَدٌ • قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ",
    exampleTr: "Ahad(e) • Al-Falaq(e) — repare no pequeno rebote seco no final do 'd' e do 'q'."
  },
  {
    num: "Aula 5",
    title: "Madd (Alongamento das Vogais)",
    desc: "As 3 letras de alongamento são ا (Alif após Fatha), و (Waw após Damma) e ي (Ya após Kasra).\n• Madd Tabi'i (Natural): alonga 2 tempos.\n• Madd com sinal (~) antes de Hamza ou Shaddah: alonga de 4 a 6 tempos.",
    exampleAr: "وَلَا الضَّالِّينَ • قَالَ",
    exampleTr: "Wa lad-daaaaallin (6 tempos no 'a' antes do lam com shaddah)."
  },
  {
    num: "Aula 6",
    title: "Regras do Mim Sakinah (مْ)",
    desc: "Quando o Mim não tem vogal (مْ):\n• Ikhfa Shafawi: antes de ب — ocultação leve com lábios suaves e Ghunnah.\n• Idgham Mithlayn: antes de outro م — funde num único Mim nasal de 2 tempos.\n• Izhar Shafawi: antes de todas as outras letras — pronuncia-se o M bem claro e fechado.",
    exampleAr: "تَرْمِيهِم بِحِجَارَةٍ • لَهُم مَّغْفِرَةٌ",
    exampleTr: "Tarmihim-bihijarah • Lahum-maghfirah"
  },
  {
    num: "Aula 7",
    title: "Pronúncia do Nome 'Allah' (Tafkhim e Tarqiq)",
    desc: "O 'Lam' no nome اللَّه fica forte/grosso (Tafkhim) quando a letra anterior tem Fatha (a) ou Damma (u). Fica leve/fino (Tarqiq) quando a letra anterior tem Kasra (i).",
    exampleAr: "قُلْ هُوَ اللَّهُ (Grosso) • بِسْمِ اللَّهِ (Leve)",
    exampleTr: "Huwallahu (som cheio) • Bismillahi (som fino/suave após o 'i')."
  }
];

// TAFSIR DO ALCORÃO (OFFLINE EM PORTUGUÊS PARA SURATAS ESSENCIAIS)
const TAFSIR_DATA = {
  1: {
    title: "Surata 1: Al-Fatiha (A Abertura)",
    summary: "A Mãe do Livro (Umm al-Kitab) — recitada em todas as unidades de oração.",
    body: "Al-Fatiha resume toda a mensagem do Alcorão em 7 versículos. Começa reconhecendo que todo louvor pertence a Allah, Senhor de todos os mundos (Rabb al-Alamin), cuja misericórdia abrange tudo (Ar-Rahman) e especialmente os crentes (Ar-Rahim). Em seguida, lembra a responsabilidade no Dia do Juízo. No centro da surata está o pacto do servo: 'Só a Ti adoramos e só a Ti pedimos ajuda' — unindo adoração sincera (Ibadah) com dependência total (Isti'anah). Termina com a maior súplica que um ser humano pode fazer: pedir orientação constante no Caminho Reto."
  },
  2: {
    title: "Surata 2: Al-Baqara e Ayat al-Kursi (2:255)",
    summary: "A maior surata do Alcorão — legislação, fé e o maior versículo (2:255).",
    body: "Al-Baqara estabelece os pilares da comunidade muçulmana: fé no invisível, oração, caridade, jejum no Ramadão, família e justiça financeira. Seu coração é Ayat al-Kursi (2:255), o maior versículo do Alcorão, que descreve a majestade absoluta de Allah: Ele é Al-Hayy (O Sempre Vivo) e Al-Qayyum (O Sustentador de tudo); nem sonolência nem sono O atingem; Seu conhecimento abrange passado e futuro, e proteger os céus e a terra jamais O cansa."
  },
  18: {
    title: "Surata 18: Al-Kahf (A Caverna)",
    summary: "As 4 grandes provas da vida — recomendada todas as sextas-feiras.",
    body: "Al-Kahf apresenta quatro histórias que correspondem às quatro grandes tentações humanas: 1) Os Jovens da Caverna (prova da Fé); 2) O Dono dos Dois Jardins (prova da Riqueza); 3) Musa e Al-Khidr (prova do Conhecimento e Humildade); e 4) Dhul-Qarnayn (prova do Poder). Ler e refletir sobre ela às sextas-feiras traz luz espiritual e proteção."
  },
  36: {
    title: "Surata 36: Ya-Sin",
    summary: "O Coração do Alcorão — sinais da criação e certeza da ressurreição.",
    body: "Ya-Sin foca nos três pilares centrais da fé: a veracidade da profecia de Muhammad ﷺ, a unicidade de Allah visível na natureza (a terra morta que revive com a chuva, o sol e a lua em suas órbitas) e a certeza da Ressurreição. Lembra que o comando de Allah quando deseja algo é apenas dizer 'Seja!' (Kun), e imediatamente é."
  },
  67: {
    title: "Surata 67: Al-Mulk (A Soberania)",
    summary: "Proteção e reflexão sobre a perfeição dos sete céus.",
    body: "Recomendada para leitura antes de dormir, Al-Mulk chama o ser humano a contemplar a perfeição da criação dos céus sem falhas e lembra que a vida e a morte foram criadas para testar quem pratica as melhores ações (não apenas a maior quantidade, mas a maior sinceridade e excelência)."
  },
  103: {
    title: "Surata 103: Al-Asr (O Tempo / A Era)",
    summary: "A fórmula da salvação em apenas 3 versículos.",
    body: "O Imam Ash-Shafi'i disse que se Allah tivesse revelado apenas esta surata, ela bastaria para reflexão da humanidade. Allah jura pelo Tempo — o capital mais valioso que se esgota a cada segundo — que todo ser humano está em perda, EXCETO quem reúne 4 qualidades: 1) Fé verdadeira; 2) Boas ações; 3) Aconselhar-se mutuamente na Verdade; e 4) Aconselhar-se mutuamente na Paciência."
  },
  108: {
    title: "Surata 108: Al-Kawthar (A Abundância)",
    summary: "Consolo divino ao Profeta ﷺ e gratidão através da oração e sacrifício.",
    body: "A menor surata do Alcorão foi revelada para consolar o Profeta ﷺ quando opositores o insultavam. Allah assegura que lhe concedeu Al-Kawthar (abundância eterna de bem nesta vida e um rio no Paraíso), ordenando em resposta gratidão prática: manter a oração sincera e o sacrifício exclusivamente para Allah."
  },
  112: {
    title: "Surata 112: Al-Ikhlas (A Sinceridade / Unicidade)",
    summary: "Equivale a um terço do Alcorão — definição pura de Tawhid.",
    body: "Responde à pergunta: 'Quem é o teu Senhor?'. Declara que Allah é Ahad (Absolutamente Único), As-Samad (Eterno, de quem toda a criação depende e que não depende de ninguém), não gerou nem foi gerado, e nada no universo se compara a Ele."
  },
  113: {
    title: "Surata 113: Al-Falaq (A Alvorada)",
    summary: "Escudo de proteção contra males externos.",
    body: "Ensina o crente a buscar refúgio no Senhor da Alvorada — Aquele que rompe a escuridão da noite com a luz do dia — contra o mal da criação, os perigos da escuridão, a feitiçaria e a inveja quando ela age."
  },
  114: {
    title: "Surata 114: An-Nas (A Humanidade)",
    summary: "Escudo de proteção contra os sussurros internos (Waswas).",
    body: "Encerra o Sagrado Alcorão buscando proteção em Allah usando três títulos grandiosos — Senhor (Rabb), Rei (Malik) e Divindade (Ilah) da humanidade — contra os sussurros ocultos de Satanás que tentam semear dúvida, desespero e pecado nos corações."
  }
};

// CALENDÁRIO ISLÂMICO (12 MESES HIJRI)
const HIJRI_MONTHS = [
  { num: 1, name: "Muharram", desc: "Mês sagrado • Ano Novo Islâmico e Ashura" },
  { num: 2, name: "Safar", desc: "2º mês do calendário lunar" },
  { num: 3, name: "Rabi' al-Awwal", desc: "Mês do nascimento do Profeta ﷺ" },
  { num: 4, name: "Rabi' al-Thani", desc: "4º mês lunar" },
  { num: 5, name: "Jumada al-Ula", desc: "5º mês lunar" },
  { num: 6, name: "Jumada al-Akhirah", desc: "6º mês lunar" },
  { num: 7, name: "Rajab", desc: "Mês sagrado • Preparação para o Ramadão" },
  { num: 8, name: "Sha'ban", desc: "Mês de jejuns voluntários antes do Ramadão" },
  { num: 9, name: "Ramadão", desc: "Mês do Jejum obrigatório e do Alcorão" },
  { num: 10, name: "Shawwal", desc: "Eid al-Fitr e os 6 dias de jejum voluntário" },
  { num: 11, name: "Dhul-Qi'dah", desc: "Mês sagrado de paz" },
  { num: 12, name: "Dhul-Hijjah", desc: "Mês do Hajj, Dia de Arafah e Eid al-Adha" }
];

// DATAS IMPORTANTES DO CALENDÁRIO HIJRI
const HIJRI_DATES = [
  { date: "1 de Muharram", title: "Ano Novo Islâmico (Hégira)", desc: "Marca a migração do Profeta ﷺ de Meca para Medina — início do calendário Hijri." },
  { date: "10 de Muharram", title: "Dia de Ashura", desc: "Dia em que Allah salvou o Profeta Musa e seu povo. Recomenda-se jejuar nos dias 9 e 10 (expia pecados do ano anterior)." },
  { date: "1 de Ramadão", title: "Início do Mês Sagrado do Ramadão", desc: "Início do jejum obrigatório, orações de Tarawih, caridade e recitação intensiva do Alcorão." },
  { date: "Últimas 10 Noites do Ramadão", title: "Laylat al-Qadr (Noite do Decreto)", desc: "Buscada nas noites ímpares (21, 23, 25, 27, 29). Vale mais do que mil meses de adoração." },
  { date: "1 de Shawwal", title: "Eid al-Fitr", desc: "Celebração alegre do encerramento do Ramadão, com oração do Eid e entrega do Zakat al-Fitr." },
  { date: "9 de Dhul-Hijjah", title: "Dia de Arafah ⭐", desc: "O melhor dia do ano! Ponto alto do Hajj. Para quem não está no Hajj, jejuar neste dia expia os pecados de 2 anos (anterior e seguinte)." },
  { date: "10 de Dhul-Hijjah", title: "Eid al-Adha", desc: "Festa do Sacrifício, lembrando a obediência do Profeta Ibrahim (que a paz esteja com ele) e a partilha de carne com os necessitados." }
];

// GUIA DO RAMADÃO & DIA DE ARAFAH
const RAMADAN_ARAFAH = [
  {
    badge: "Mês Sagrado",
    title: "🌙 Guia Prático do Ramadão",
    desc: "• Suhoor: faça a refeição abençoada antes do Fajr, mesmo que seja um gole de água e tâmaras.\n• Durante o dia: abstenha-se de comida, bebida e maus hábitos; proteja a língua e multiplique a leitura do Alcorão.\n• Iftar: apresse a quebra do jejum assim que o Maghrib entrar e faça Dua, pois a súplica do jejuador é aceita.\n• Zakat al-Fitr: pague antes da oração do Eid para purificar o jejum e alegrar os necessitados."
  },
  {
    badge: "9 de Dhul-Hijjah",
    title: "⛰️ Especial: Dia de Arafah",
    desc: "O Profeta ﷺ disse que não há dia em que Allah liberte mais servos do Fogo do que o Dia de Arafah.\n• O que fazer: Jejuar (para quem não está no Hajj), multiplicar o Dhikr ('La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa ala kulli shay'in qadir'), pedir perdão e fazer muitas Duas sinceras antes do pôr do sol."
  }
];

// JEJUM VOLUNTÁRIO & DIAS RECOMENDADOS PARA JEJUAR
const VOLUNTARY_FASTING = [
  { title: "Segundas e Quintas-feiras", badge: "Semanal", desc: "O Profeta ﷺ jejuava regularmente nestes dois dias porque as ações dos servos são apresentadas a Allah às segundas e quintas." },
  { title: "Dias Brancos (Ayyam al-Bid: 13, 14 e 15 Hijri)", badge: "Mensal", desc: "Três dias de lua cheia em cada mês islâmico. Jejuar 3 dias por mês equivale em recompensa a jejuar o ano inteiro." },
  { title: "Dia de Arafah (9 de Dhul-Hijjah)", badge: "Anual ⭐", desc: "Expia os pecados menores do ano passado e do ano seguinte (Sahih Muslim 1162)." },
  { title: "6 Dias de Shawwal", badge: "Após o Ramadão", desc: "Quem jejua o Ramadão e acrescenta 6 dias em Shawwal recebe recompensa equivalente ao jejum de um ano inteiro." },
  { title: "Ashura (9 e 10 de Muharram)", badge: "Anual", desc: "Expia os pecados do ano anterior. É Sunnah jejuar o dia 9 junto ao dia 10." },
  { title: "Dias em que NÃO é permitido jejuar", badge: "Atenção", desc: "É proibido jejuar nos dois dias de Eid (Eid al-Fitr e Eid al-Adha) e nos 3 dias de Tashriq (11, 12 e 13 de Dhul-Hijjah)." }
];

const STORIES = [
  {
    title: "Profeta Ibrahim (Abraão) — A Firmeza na Fé",
    summary: "A coragem diante da idolatria e a construção da Kaaba em Meca.",
    body: "O Profeta Ibrahim (que a paz esteja com ele) cresceu em uma sociedade que adorava estátuas. Desde jovem, refletiu sobre as estrelas, a lua e o sol, compreendendo que tudo o que desaparece não pode ser o Criador Eterno. Mais tarde, junto ao seu filho Ismail, ergueu os alicerces da Kaaba em Meca, deixando um legado eterno de monoteísmo, confiança total em Allah e hospitalidade."
  },
  {
    title: "Profeta Musa (Moisés) — Confiança nas Dificuldades",
    summary: "A proteção divina desde o rio Nilo até a libertação do seu povo.",
    body: "Nascido em tempos difíceis no Egito, Musa foi protegido por Allah desde bebê, quando sua mãe o colocou nas águas do Nilo confiando na promessa divina. Quando o mar estava à frente e o exército do Faraó atrás, Musa declarou com fé inabalável: 'De modo algum! Em verdade, meu Senhor está comigo; Ele me guiará.' E Allah abriu o mar diante deles."
  },
  {
    title: "Profeta Yusuf (José) — Paciência e Perdão",
    summary: "Da injustiça do poço e da prisão até a liderança com misericórdia.",
    body: "A história de Yusuf é chamada no Alcorão de 'a mais bela das narrativas' (Surata 12). Mesmo traído por inveja, vendido e preso injustamente, manteve honestidade, gratidão e paciência bonita (Sabr Jamil). Quando Allah o elevou no Egito e seus irmãos precisaram de ajuda, escolheu o perdão em vez da vingança."
  },
  {
    title: "Profeta Nuh (Noé) — Perseverança por Séculos",
    summary: "950 anos convidando seu povo ao bem sem jamais desistir.",
    body: "O Profeta Nuh convidou seu povo à verdade dia e noite por 950 anos. Apesar das zombarias enquanto construía a arca sob ordem de Allah, permaneceu firme. Sua história ensina que o sucesso diante de Allah está na sinceridade do esforço e na constância."
  },
  {
    title: "Profeta Muhammad ﷺ — Misericórdia para os Mundos",
    summary: "O caráter nobre, a revelação na Caverna de Hira e o perdão em Meca.",
    body: "Antes mesmo da profecia, Muhammad ﷺ era conhecido em Meca como Al-Amin (O Confiável) e As-Sadiq (O Verídico). Aos 40 anos, na Caverna de Hira, recebeu a primeira revelação pelo anjo Jibril: 'Lê, em nome do teu Senhor que criou!' (Surata Al-Alaq). Mesmo após anos de perseguição, quando retornou vitorioso a Meca, perdoou aqueles que o haviam maltratado."
  }
];

// Todas as 114 Suratas: [número, nome, árabe, tradução PT, versículos, revelação]
const SURAHS = [
  [1,"Al-Fatiha","الفاتحة","A Abertura",7,"Meca"],
  [2,"Al-Baqara","البقرة","A Vaca",286,"Medina"],
  [3,"Al-Imran","آل عمران","A Família de Imran",200,"Medina"],
  [4,"An-Nisa","النساء","As Mulheres",176,"Medina"],
  [5,"Al-Ma'ida","المائدة","A Mesa Servida",120,"Medina"],
  [6,"Al-An'am","الأنعام","O Gado",165,"Meca"],
  [7,"Al-A'raf","الأعراف","Os Lugares Elevados",206,"Meca"],
  [8,"Al-Anfal","الأنفال","Os Espólios",75,"Medina"],
  [9,"At-Tawba","التوبة","O Arrependimento",129,"Medina"],
  [10,"Yunus","يونس","Jonas",109,"Meca"],
  [11,"Hud","هود","Hud",123,"Meca"],
  [12,"Yusuf","يوسف","José",111,"Meca"],
  [13,"Ar-Ra'd","الرعد","O Trovão",43,"Medina"],
  [14,"Ibrahim","إبراهيم","Abraão",52,"Meca"],
  [15,"Al-Hijr","الحجر","Al-Hijr",99,"Meca"],
  [16,"An-Nahl","النحل","As Abelhas",128,"Meca"],
  [17,"Al-Isra","الإسراء","A Viagem Noturna",111,"Meca"],
  [18,"Al-Kahf","الكهف","A Caverna",110,"Meca"],
  [19,"Maryam","مريم","Maria",98,"Meca"],
  [20,"Ta-Ha","طه","Ta-Ha",135,"Meca"],
  [21,"Al-Anbiya","الأنبياء","Os Profetas",112,"Meca"],
  [22,"Al-Hajj","الحج","A Peregrinação",78,"Medina"],
  [23,"Al-Mu'minun","المؤمنون","Os Crentes",118,"Meca"],
  [24,"An-Nur","النور","A Luz",64,"Medina"],
  [25,"Al-Furqan","الفرقان","O Discernimento",77,"Meca"],
  [26,"Ash-Shu'ara","الشعراء","Os Poetas",227,"Meca"],
  [27,"An-Naml","النمل","As Formigas",93,"Meca"],
  [28,"Al-Qasas","القصص","As Narrativas",88,"Meca"],
  [29,"Al-Ankabut","العنكبوت","A Aranha",69,"Meca"],
  [30,"Ar-Rum","الروم","Os Romanos",60,"Meca"],
  [31,"Luqman","لقمان","Luqman",34,"Meca"],
  [32,"As-Sajda","السجدة","A Prostração",30,"Meca"],
  [33,"Al-Ahzab","الأحزاب","Os Partidos",73,"Medina"],
  [34,"Saba","سبأ","Sabá",54,"Meca"],
  [35,"Fatir","فاطر","O Criador",45,"Meca"],
  [36,"Ya-Sin","يس","Ya-Sin",83,"Meca"],
  [37,"As-Saffat","الصافات","Os Enfileirados",182,"Meca"],
  [38,"Sad","ص","Sad",88,"Meca"],
  [39,"Az-Zumar","الزمر","Os Grupos",75,"Meca"],
  [40,"Ghafir","غافر","O Perdoador",85,"Meca"],
  [41,"Fussilat","فصلت","Os Detalhados",54,"Meca"],
  [42,"Ash-Shura","الشورى","A Consulta",53,"Meca"],
  [43,"Az-Zukhruf","الزخرف","Os Ornamentos",89,"Meca"],
  [44,"Ad-Dukhan","الدخان","A Fumaça",59,"Meca"],
  [45,"Al-Jathiya","الجاثية","A Ajoelhada",37,"Meca"],
  [46,"Al-Ahqaf","الأحقاف","As Dunas",35,"Meca"],
  [47,"Muhammad","محمد","Muhammad",38,"Medina"],
  [48,"Al-Fath","الفتح","A Vitória",29,"Medina"],
  [49,"Al-Hujurat","الحجرات","Os Aposentos",18,"Medina"],
  [50,"Qaf","ق","Qaf",45,"Meca"],
  [51,"Adh-Dhariyat","الذاريات","Os Ventos Disseminadores",60,"Meca"],
  [52,"At-Tur","الطور","O Monte",49,"Meca"],
  [53,"An-Najm","النجم","A Estrela",62,"Meca"],
  [54,"Al-Qamar","القمر","A Lua",55,"Meca"],
  [55,"Ar-Rahman","الرحمن","O Misericordioso",78,"Medina"],
  [56,"Al-Waqi'a","الواقعة","O Acontecimento",96,"Meca"],
  [57,"Al-Hadid","الحديد","O Ferro",29,"Medina"],
  [58,"Al-Mujadila","المجادلة","A Discussão",22,"Medina"],
  [59,"Al-Hashr","الحشر","O Desterro",24,"Medina"],
  [60,"Al-Mumtahana","الممتحنة","A Examinada",13,"Medina"],
  [61,"As-Saff","الصف","As Fileiras",14,"Medina"],
  [62,"Al-Jumu'a","الجمعة","A Sexta-feira",11,"Medina"],
  [63,"Al-Munafiqun","المنافقون","Os Hipócritas",11,"Medina"],
  [64,"At-Taghabun","التغابن","A Perda Mútua",18,"Medina"],
  [65,"At-Talaq","الطلاق","O Divórcio",12,"Medina"],
  [66,"At-Tahrim","التحريم","A Proibição",12,"Medina"],
  [67,"Al-Mulk","الملك","A Soberania",30,"Meca"],
  [68,"Al-Qalam","القلم","A Pena",52,"Meca"],
  [69,"Al-Haqqa","الحاقة","A Realidade",52,"Meca"],
  [70,"Al-Ma'arij","المعارج","As Vias de Ascensão",44,"Meca"],
  [71,"Nuh","نوح","Noé",28,"Meca"],
  [72,"Al-Jinn","الجن","Os Gênios",28,"Meca"],
  [73,"Al-Muzzammil","المزمل","O Acobertado",20,"Meca"],
  [74,"Al-Muddaththir","المدثر","O Embuçado",56,"Meca"],
  [75,"Al-Qiyama","القيامة","A Ressurreição",40,"Meca"],
  [76,"Al-Insan","الإنسان","O Homem",31,"Medina"],
  [77,"Al-Mursalat","المرسلات","Os Enviados",50,"Meca"],
  [78,"An-Naba","النبأ","A Notícia",40,"Meca"],
  [79,"An-Nazi'at","النازعات","Os Extratores",46,"Meca"],
  [80,"Abasa","عبس","Ele Franziu a Testa",42,"Meca"],
  [81,"At-Takwir","التكوير","O Enrolamento",29,"Meca"],
  [82,"Al-Infitar","الانفطار","O Fendimento",19,"Meca"],
  [83,"Al-Mutaffifin","المطففين","Os Fraudadores",36,"Meca"],
  [84,"Al-Inshiqaq","الانشقاق","A Fenda",25,"Meca"],
  [85,"Al-Buruj","البروج","As Constelações",22,"Meca"],
  [86,"At-Tariq","الطارق","O Astro Noturno",17,"Meca"],
  [87,"Al-A'la","الأعلى","O Altíssimo",19,"Meca"],
  [88,"Al-Ghashiya","الغاشية","O Envolvente",26,"Meca"],
  [89,"Al-Fajr","الفجر","A Aurora",30,"Meca"],
  [90,"Al-Balad","البلد","A Cidade",20,"Meca"],
  [91,"Ash-Shams","الشمس","O Sol",15,"Meca"],
  [92,"Al-Layl","الليل","A Noite",21,"Meca"],
  [93,"Ad-Duha","الضحى","As Horas da Manhã",11,"Meca"],
  [94,"Ash-Sharh","الشرح","O Conforto",8,"Meca"],
  [95,"At-Tin","التين","O Figo",8,"Meca"],
  [96,"Al-Alaq","العلق","O Coágulo",19,"Meca"],
  [97,"Al-Qadr","القدر","O Decreto",5,"Meca"],
  [98,"Al-Bayyina","البينة","A Evidência",8,"Medina"],
  [99,"Az-Zalzala","الزلزلة","O Terremoto",8,"Medina"],
  [100,"Al-Adiyat","العاديات","Os Corcéis",11,"Meca"],
  [101,"Al-Qari'a","القارعة","A Calamidade",11,"Meca"],
  [102,"At-Takathur","التكاثر","A Cobiça",8,"Meca"],
  [103,"Al-Asr","العصر","A Era",3,"Meca"],
  [104,"Al-Humaza","الهمزة","O Difamador",9,"Meca"],
  [105,"Al-Fil","الفيل","O Elefante",5,"Meca"],
  [106,"Quraysh","قريش","Os Coraixitas",4,"Meca"],
  [107,"Al-Ma'un","الماعون","Os Obséquios",7,"Meca"],
  [108,"Al-Kawthar","الكوثر","A Abundância",3,"Meca"],
  [109,"Al-Kafirun","الكافرون","Os Descrentes",6,"Meca"],
  [110,"An-Nasr","النصر","O Socorro",3,"Medina"],
  [111,"Al-Masad","المسد","A Fibra",5,"Meca"],
  [112,"Al-Ikhlas","الإخلاص","A Sinceridade",4,"Meca"],
  [113,"Al-Falaq","الفلق","A Alvorada",5,"Meca"],
  [114,"An-Nas","الناس","Os Humanos",6,"Meca"]
];

const QUIZ_BANK = [
  { cat:"pilares", q:"Quantos são os pilares fundamentais do Islã?", opts:["3 pilares","4 pilares","5 pilares","6 pilares"], ans:2, exp:"Os 5 pilares são: Shahada, Salat, Zakat, Sawm (jejum no Ramadão) e Hajj." },
  { cat:"pilares", q:"Qual é o primeiro pilar do Islã?", opts:["Salat","Shahada","Zakat","Hajj"], ans:1, exp:"A Shahada é o testemunho de que não há divindade senão Allah e que Muhammad ﷺ é Seu mensageiro." },
  { cat:"pilares", q:"Quantas orações obrigatórias (Salat) o muçulmano realiza por dia?", opts:["3","4","5","7"], ans:2, exp:"São 5 orações diárias obrigatórias: Fajr, Dhuhr, Asr, Maghrib e Isha." },
  { cat:"pilares", q:"Qual oração é realizada logo após o pôr do sol?", opts:["Fajr","Asr","Maghrib","Isha"], ans:2, exp:"Maghrib é feita imediatamente após o pôr do sol." },
  { cat:"pilares", q:"O que é o Zakat?", opts:["Jejum voluntário","Caridade obrigatória anual","Oração da noite","Peregrinação menor"], ans:1, exp:"O Zakat é o terceiro pilar do Islã: purificação da riqueza através da doação anual obrigatória." },
  { cat:"pilares", q:"Em qual mês islâmico é obrigatório o jejum (Sawm)?", opts:["Shawwal","Muharram","Ramadão","Dhul-Hijjah"], ans:2, exp:"O jejum obrigatório ocorre durante todo o nono mês islâmico: o Ramadão." },
  { cat:"pilares", q:"Para qual cidade os muçulmanos se voltam durante a oração (Qibla)?", opts:["Medina","Jerusalém","Meca","Cairo"], ans:2, exp:"Todos os muçulmanos se voltam para a Kaaba, localizada em Meca." },
  { cat:"pilares", q:"Qual é o nome da peregrinação obrigatória a Meca (5º pilar)?", opts:["Umrah","Hajj","Hijrah","Jumu'ah"], ans:1, exp:"O Hajj é obrigatório pelo menos uma vez na vida para quem possui condições físicas e financeiras." },
  { cat:"pilares", q:"Qual oração diária acontece antes do nascer do sol?", opts:["Fajr","Dhuhr","Asr","Isha"], ans:0, exp:"Fajr é a oração da alvorada, realizada antes do nascer do sol." },
  { cat:"pilares", q:"O que significa 'Wudu'?", opts:["Súplica após a oração","Ablução de purificação antes da oração","Sermão de sexta-feira","Chamado à oração"], ans:1, exp:"Wudu é a ablução ritual com água realizada antes do Salat." },

  { cat:"profetas", q:"Qual profeta construiu a Kaaba junto com seu filho Ismail?", opts:["Musa","Ibrahim","Dawud","Sulayman"], ans:1, exp:"O Profeta Ibrahim (Abraão) e seu filho Ismail ergueram os alicerces da Kaaba em Meca." },
  { cat:"profetas", q:"Qual profeta foi engolido por um grande peixe e suplicou a Allah na escuridão?", opts:["Yunus","Nuh","Ayyub","Zakariya"], ans:0, exp:"O Profeta Yunus (Jonas) suplicou a Allah no ventre do grande peixe e foi salvo." },
  { cat:"profetas", q:"Quem foi o primeiro profeta e o primeiro ser humano criado por Allah?", opts:["Nuh","Idris","Adam","Ibrahim"], ans:2, exp:"Adam (Adão) foi o primeiro ser humano e o primeiro profeta." },
  { cat:"profetas", q:"Qual profeta recebeu o poder de conversar com pássaros e formigas?", opts:["Sulayman","Isa","Yusuf","Harun"], ans:0, exp:"Allah concedeu ao Profeta Sulayman (Salomão) a compreensão da linguagem das aves e formigas." },
  { cat:"profetas", q:"Qual profeta é famoso pela sua paciência exemplar durante uma longa provação?", opts:["Ayyub","Hud","Salih","Lut"], ans:0, exp:"O Profeta Ayyub (Jó) é o grande símbolo de paciência e gratidão." },
  { cat:"profetas", q:"Qual livro sagrado foi revelado ao Profeta Dawud (Davi)?", opts:["Tawrat","Injil","Zabur","Alcorão"], ans:2, exp:"O Zabur (Salmos) foi revelado ao Profeta Dawud." },
  { cat:"profetas", q:"Qual profeta foi enviado ao Faraó no Egito?", opts:["Ibrahim","Musa","Nuh","Shu'ayb"], ans:1, exp:"O Profeta Musa (Moisés), junto com Harun, foi enviado ao Faraó." },
  { cat:"profetas", q:"Qual profeta interpretava sonhos com precisão e governou os celeiros do Egito?", opts:["Yusuf","Yaqub","Ishaq","Ismail"], ans:0, exp:"O Profeta Yusuf (José) interpretou o sonho do rei sobre os 7 anos de fartura e 7 de seca." },
  { cat:"profetas", q:"Quem é o último e selo dos profetas no Islã?", opts:["Isa","Musa","Ibrahim","Muhammad ﷺ"], ans:3, exp:"O Profeta Muhammad ﷺ é o Selo dos Profetas." },
  { cat:"profetas", q:"Qual anjo trazia a revelação de Allah aos profetas?", opts:["Mikail","Israfil","Jibril","Malik"], ans:2, exp:"O anjo Jibril (Gabriel) transmitia as revelações divinas." },

  { cat:"alcorao", q:"Quantas suratas (capítulos) existem no Sagrado Alcorão?", opts:["99","104","114","120"], ans:2, exp:"O Sagrado Alcorão possui exatamente 114 suratas." },
  { cat:"alcorao", q:"Qual é a maior surata do Alcorão?", opts:["Al-Imran","Al-Baqara","An-Nisa","Al-A'raf"], ans:1, exp:"Al-Baqara (Surata 2) tem 286 versículos." },
  { cat:"alcorao", q:"Qual é a menor surata do Alcorão?", opts:["Al-Ikhlas","Al-Asr","Al-Kawthar","An-Nas"], ans:2, exp:"Al-Kawthar (Surata 108) tem apenas 3 versículos curtos." },
  { cat:"alcorao", q:"Qual surata é conhecida como o 'Coração do Alcorão'?", opts:["Al-Mulk","Ya-Sin","Ar-Rahman","Al-Kahf"], ans:1, exp:"A Surata Ya-Sin (Surata 36) é conhecida como o Coração do Alcorão." },
  { cat:"alcorao", q:"Qual foi a primeira palavra revelada do Alcorão ao Profeta Muhammad ﷺ?", opts:["Bismillah","Iqra (Lê)","Qul (Dize)","Alhamdulillah"], ans:1, exp:"A primeira revelação começou com 'Iqra!' (Lê!), na Surata Al-Alaq (96:1)." },
  { cat:"alcorao", q:"Qual é a única surata do Alcorão que NÃO começa com Bismillah?", opts:["Al-Fatiha","At-Tawba","Al-Anfal","Al-Ikhlas"], ans:1, exp:"A Surata At-Tawba (Surata 9) não começa com a Tasmiyah." },
  { cat:"alcorao", q:"Qual surata é recomendada ler todas as sextas-feiras?", opts:["Al-Kahf","Al-Baqara","Yusuf","Nuh"], ans:0, exp:"A leitura da Surata Al-Kahf (18) às sextas-feiras é fortemente recomendada." },
  { cat:"alcorao", q:"Qual versículo é conhecido como Ayat al-Kursi?", opts:["Al-Fatiha 1:1","Al-Baqara 2:255","Al-Ikhlas 112:1","An-Nur 24:35"], ans:1, exp:"Ayat al-Kursi é o versículo 255 da Surata Al-Baqara." },
  { cat:"alcorao", q:"Quantas letras fazem parte da regra de Qalqalah no Tajwid?", opts:["3 letras","5 letras (ق ط ب ج د)","7 letras","10 letras"], ans:1, exp:"As 5 letras de Qalqalah são reunidas na frase 'Qutbu Jadd': ق ط ب ج د." },
  { cat:"alcorao", q:"Qual surata equivale em recompensa a um terço do Alcorão?", opts:["Al-Falaq","Al-Ikhlas","An-Nas","Al-Kafirun"], ans:1, exp:"A Surata Al-Ikhlas (112) equivale a um terço do Alcorão." },

  { cat:"historia", q:"Em qual dia do calendário Hijri ocorre o Dia de Arafah?", opts:["1 de Ramadão","10 de Muharram","9 de Dhul-Hijjah","1 de Shawwal"], ans:2, exp:"O Dia de Arafah ocorre no dia 9 de Dhul-Hijjah, véspera do Eid al-Adha." },
  { cat:"historia", q:"Quantos anos de pecados menores o jejum do Dia de Arafah expia (segundo Sahih Muslim)?", opts:["1 mês","6 meses","2 anos (anterior e seguinte)","10 anos"], ans:2, exp:"Segundo Sahih Muslim 1162, o jejum do Dia de Arafah expia o ano anterior e o ano seguinte." },
  { cat:"historia", q:"Quais são os dois dias da semana recomendados para jejum voluntário?", opts:["Domingo e Terça","Segunda e Quinta","Quarta e Sexta","Sexta e Sábado"], ans:1, exp:"O Profeta ﷺ recomendou jejuar às segundas e quintas-feiras." },
  { cat:"historia", q:"Quais são os 'Dias Brancos' (Ayyam al-Bid) recomendados para jejuar todo mês?", opts:["1, 2 e 3","10, 11 e 12","13, 14 e 15","27, 28 e 29"], ans:2, exp:"Os Dias Brancos são os dias 13, 14 e 15 de cada mês lunar Hijri." },
  { cat:"historia", q:"Em qual caverna o Profeta Muhammad ﷺ recebeu a primeira revelação?", opts:["Caverna de Thawr","Caverna de Hira","Caverna de Uhud","Caverna de Safa"], ans:1, exp:"A primeira revelação ocorreu na Caverna de Hira." },
  { cat:"historia", q:"Qual é o nome da noite no Ramadão que vale mais do que mil meses?", opts:["Laylat al-Miraj","Laylat al-Qadr","Eid al-Fitr","Ashura"], ans:1, exp:"Laylat al-Qadr (A Noite do Decreto) está nas últimas 10 noites ímpares do Ramadão." },
  { cat:"historia", q:"Como se chama a refeição feita antes do Fajr durante o Ramadão?", opts:["Iftar","Suhoor","Walima","Aqiqah"], ans:1, exp:"Suhoor é feita antes da alvorada; Iftar é a quebra do jejum no pôr do sol." },
  { cat:"historia", q:"Quem foi o primeiro muçulmano a fazer o chamado à oração (Adhan)?", opts:["Abu Bakr","Umar ibn al-Khattab","Bilal ibn Rabah","Ali ibn Abi Talib"], ans:2, exp:"Bilal ibn Rabah foi o primeiro Muadhin do Islã." }
];
