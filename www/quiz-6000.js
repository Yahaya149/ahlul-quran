// =========================================================
// MOTOR DE 6.000 PERGUNTAS ISLÂMICAS ÚNICAS (ZERO REPETIÇÃO)
// =========================================================

const Q6000_TOTAL = 6000;
const Q6000_STORAGE_KEY = "aq_q6000_seen_v1";

// 25 Profetas mencionados no Alcorão
const Q6_PROPHETS = [
  ["Adam","Adão","Primeiro ser humano e profeta criado por Allah","Al-Baqara"],
  ["Idris","Enoque","Elevado por Allah a uma posição honrosa","Maryam"],
  ["Nuh","Noé","Construiu a arca e pregou durante 950 anos","Nuh"],
  ["Hud","Hud","Enviado ao povo de Ad na Península Arábica","Hud"],
  ["Salih","Salih","Enviado ao povo de Thamud com o sinal da camela","Al-A'raf"],
  ["Ibrahim","Abraão","Amigo íntimo de Allah (Khalilullah) e construtor da Kaaba","Ibrahim"],
  ["Lut","Ló","Enviado para chamar seu povo à pureza moral","Hud"],
  ["Ismail","Ismael","Filho de Ibrahim que ajudou a erguer a Kaaba","Al-Baqara"],
  ["Ishaq","Isaque","Filho de Ibrahim e pai do Profeta Yaqub","As-Saffat"],
  ["Yaqub","Jacó","Também chamado Israel, pai de doze filhos incluindo Yusuf","Yusuf"],
  ["Yusuf","José","Interpretava sonhos e governou os celeiros do Egito","Yusuf"],
  ["Ayyub","Jó","Grande exemplo de paciência diante de uma longa provação","Al-Anbiya"],
  ["Shu'ayb","Jetro","Enviado ao povo de Madyan contra fraudes nas medidas","Al-A'raf"],
  ["Musa","Moisés","Recebeu a Tawrat e enfrentou o Faraó no Egito","Ta-Ha"],
  ["Harun","Aarão","Irmão eloqeunte e auxiliar do Profeta Musa","Ta-Ha"],
  ["Dhul-Kifl","Ezequiel","Elogiado no Alcorão pela sua paciência e retidão","Al-Anbiya"],
  ["Dawud","Davi","Rei justo ao qual foi revelado o Zabur (Salmos)","Sad"],
  ["Sulayman","Salomão","Compreendia a linguagem dos pássaros e das formigas","An-Naml"],
  ["Ilyas","Elias","Convidou seu povo a abandonar a adoração do ídolo Ba'l","As-Saffat"],
  ["Al-Yasa","Eliseu","Sucessor de Ilyas mencionado entre os virtuosos","Sad"],
  ["Yunus","Jonas","Suplicou a Allah no ventre do grande peixe","Yunus"],
  ["Zakariya","Zacarias","Cuidador de Maryam e pai do Profeta Yahya","Maryam"],
  ["Yahya","João Batista","Recebeu sabedoria ainda criança e foi devoto aos pais","Maryam"],
  ["Isa","Jesus","Filho de Maryam, nasceu milagrosamente e recebeu o Injil","Maryam"],
  ["Muhammad ﷺ","Muhammad ﷺ","O Selo dos Profetas, recebeu o Sagrado Alcorão","Muhammad"]
];

// 80 Palavras essenciais do Alcorão
const Q6_WORDS = [
  ["اللَّهُ","Allah","Deus Único"],["رَبِّ","Rabb","Senhor"],["رَحْمَٰن","Rahman","Clemente"],
  ["رَحِيم","Rahim","Misericordioso"],["حَمْد","Hamd","Louvor"],["صَلَاة","Salat","Oração"],
  ["زَكَاة","Zakat","Caridade obrigatória"],["صَوْم","Sawm","Jejum"],["حَجّ","Hajj","Peregrinação"],
  ["إِيمَان","Iman","Fé"],["إِسْلَام","Islam","Submissão a Allah"],["إِحْسَان","Ihsan","Excelência espiritual"],
  ["تَقْوَى","Taqwa","Consciência de Allah"],["صَبْر","Sabr","Paciência"],["شُكْر","Shukr","Gratidão"],
  ["تَوْبَة","Tawbah","Arrependimento"],["دُعَاء","Dua","Súplica"],["ذِكْر","Dhikr","Lembrança de Allah"],
  ["نُور","Nur","Luz"],["هُدًى","Huda","Orientação"],["حَقّ","Haqq","Verdade"],
  ["سَلَام","Salam","Paz"],["رَحْمَة","Rahmah","Misericórdia"],["جَنَّة","Jannah","Paraíso"],
  ["نَار","Nar","Fogo"],["سَمَاء","Sama","Céu"],["أَرْض","Ard","Terra"],
  ["شَمْس","Shams","Sol"],["قَمَر","Qamar","Lua"],["نَجْم","Najm","Estrela"],
  ["لَيْل","Layl","Noite"],["نَهَار","Nahar","Dia"],["فَجْر","Fajr","Alvorada"],
  ["عَصْر","Asr","Tempo / Tarde"],["مَاء","Ma","Água"],["بَحْر","Bahr","Mar"],
  ["جَبَل","Jabal","Montanha"],["شَجَر","Shajar","Árvore"],["قَلْب","Qalb","Coração"],
  ["عِلْم","Ilm","Conhecimento"],["حِكْمَة","Hikmah","Sabedoria"],["كِتَاب","Kitab","Livro"],
  ["آيَة","Ayah","Versículo / Sinal"],["سُورَة","Surah","Capítulo do Alcorão"],["نَبِيّ","Nabi","Profeta"],
  ["رَسُول","Rasul","Mensageiro"],["مَلَك","Malak","Anjo"],["أُمَّة","Ummah","Comunidade"],
  ["مَسْجِد","Masjid","Mesquita"],["قِبْلَة","Qibla","Direção de Meca"],["أَذَان","Adhan","Chamado à oração"],
  ["وُضُوء","Wudu","Ablução"],["سُجُود","Sujud","Prostração"],["رُكُوع","Ruku","Inclinação"],
  ["قِيَام","Qiyam","Ficar de pé na oração"],["نِيَّة","Niyyah","Intenção"],["صَدَقَة","Sadaqah","Caridade voluntária"],
  ["بَرَكَة","Barakah","Bênção"],["رِزْق","Rizq","Sustento"],["خَيْر","Khayr","Bem"],
  ["عَدْل","Adl","Justiça"],["أَمَانَة","Amanah","Confiança / Honestidade"],["أُخُوَّة","Ukhuwwah","Irmandade"],
  ["وَالِدَيْن","Walidayn","Pais (Pai e Mãe)"],["مَغْفِرَة","Maghfirah","Perdão"],["تَوَكُّل","Tawakkul","Confiança em Allah"],
  ["إِخْلَاص","Ikhlas","Sinceridade"],["فَتْح","Fath","Vitória / Abertura"],["نَصْر","Nasr","Socorro"],
  ["قَدْر","Qadr","Decreto"],["فَلَق","Falaq","Alvorada"],["نَاس","Nas","Humanidade"],
  ["كَوْثَر","Kawthar","Abundância"],["فِيل","Fil","Elefante"],["كَهْف","Kahf","Caverna"],
  ["مُلْك","Mulk","Soberania"],["قَلَم","Qalam","Pena"],["دِين","Din","Religião / Modo de vida"],
  ["يَوْم","Yawm","Dia"],["دُنْيَا","Dunya","Vida terrena"]
];

// 75 perguntas extras de curadoria para completar 100 perguntas fixas profundas no Bucket A
const Q6_EXTRA_CURATED = [
  { cat:"pilares", q:"Quantos são os artigos da fé (Iman) no Islã?", opts:["4 artigos","5 artigos","6 artigos","7 artigos"], ans:2, exp:"Os 6 artigos do Iman são crer em Allah, nos Seus Anjos, nos Seus Livros, nos Seus Mensageiros, no Dia do Juízo e no Decreto (Qadr)." },
  { cat:"pilares", q:"Qual oração obrigatória possui apenas 2 unidades (Raka'at)?", opts:["Fajr","Dhuhr","Asr","Isha"], ans:0, exp:"Fajr possui 2 Raka'at obrigatórias; Maghrib tem 3; Dhuhr, Asr e Isha têm 4." },
  { cat:"pilares", q:"Quantas Raka'at obrigatórias (Fard) possui a oração do Maghrib?", opts:["2","3","4","5"], ans:1, exp:"Maghrib possui 3 Raka'at obrigatórias logo após o pôr do sol." },
  { cat:"pilares", q:"Como se chama o segundo chamado feito imediatamente antes de iniciar a oração em congregação?", opts:["Adhan","Iqamah","Takbir","Taslim"], ans:1, exp:"Iqamah anuncia que a oração em congregação está prestes a começar." },
  { cat:"pilares", q:"O que é o Tayammum?", opts:["Jejum voluntário","Purificação seca com terra limpa na falta de água","Oração da sexta-feira","Leitura silenciosa"], ans:1, exp:"Tayammum substitui o Wudu quando não há água disponível ou por motivo médico." },
  { cat:"pilares", q:"Qual é o nome das sete voltas ao redor da Kaaba durante o Hajj ou Umrah?", opts:["Sa'y","Tawaf","Wuquf","Ramy"], ans:1, exp:"Tawaf consiste em dar 7 voltas ao redor da Kaaba no sentido anti-horário." },
  { cat:"pilares", q:"Qual é o valor mínimo de riqueza que torna o Zakat obrigatório?", opts:["Fitrah","Nisab","Sadaqah","Waqf"], ans:1, exp:"Nisab é o patamar mínimo (equivalente a 85g de ouro ou 595g de prata) mantido por 1 ano lunar." },
  { cat:"pilares", q:"Como se chama a caridade entregue no final do Ramadão antes da oração do Eid?", opts:["Zakat al-Fitr","Fidyah","Kaffarah","Ushr"], ans:0, exp:"Zakat al-Fitr purifica o jejum e garante alegria aos necessitados no dia do Eid al-Fitr." },
  { cat:"pilares", q:"Qual parte do corpo NÃO precisa ser lavada no Wudu?", opts:["Rosto","Braços até o cotovelo","Pés até os tornozelos","Costas"], ans:3, exp:"No Wudu lavam-se mãos, boca, nariz, rosto, braços até os cotovelos, passa-se água na cabeça/orelhas e lavam-se os pés." },
  { cat:"pilares", q:"O que significa 'Allahu Akbar'?", opts:["Louvado seja Allah","Glória a Allah","Allah é o Maior","Peço perdão a Allah"], ans:2, exp:"Allahu Akbar significa 'Allah é o Maior'." },
  { cat:"pilares", q:"Qual frase dizemos ao agradecer ou louvar a Allah?", opts:["SubhanAllah","Alhamdulillah","Astaghfirullah","Bismillah"], ans:1, exp:"Alhamdulillah significa 'Todos os louvores pertencem a Allah'." },
  { cat:"pilares", q:"O que significa 'In sha Allah'?", opts:["Se Allah quiser","Como Allah quis","Em nome de Allah","Que Allah perdoe"], ans:0, exp:"In sha Allah significa 'Se Allah quiser', usado ao planejar algo futuro." },
  { cat:"pilares", q:"O que significa 'MashaAllah'?", opts:["Paz esteja contigo","O que Allah quis (bênção diante de algo belo)","Peço refúgio em Allah","Allah basta"], ans:1, exp:"MashaAllah expressa admiração reconhecendo que toda bênção vem de Allah." },
  { cat:"pilares", q:"O que diz o muçulmano ao espirrar?", opts:["Yarhamukallah","Alhamdulillah","SubhanAllah","Ameen"], ans:1, exp:"Quem espirra diz 'Alhamdulillah', e quem ouve responde 'Yarhamukallah' (Que Allah tenha misericórdia de ti)." },
  { cat:"pilares", q:"Qual oração especial é feita às noites durante o Ramadão?", opts:["Duha","Tarawih","Istikhara","Janazah"], ans:1, exp:"Tarawih são as orações noturnas comunitárias realizadas no mês do Ramadão." },
  { cat:"pilares", q:"Como se chama a oração feita para pedir orientação de Allah diante de uma decisão importante?", opts:["Salat al-Istikhara","Salat al-Kusuf","Salat al-Eid","Salat al-Fajr"], ans:0, exp:"Salat al-Istikhara é a oração de busca por orientação divina." },
  { cat:"pilares", q:"Qual oração é realizada pelos falecidos muçulmanos?", opts:["Salat al-Janazah","Salat al-Witr","Salat al-Duha","Salat al-Tahajjud"], ans:0, exp:"Salat al-Janazah é feita de pé com 4 Takbirs, sem Ruku nem Sujud." },
  { cat:"pilares", q:"Qual é a última oração ímpar recomendada antes de dormir?", opts:["Witr","Fajr","Dhuhr","Asr"], ans:0, exp:"Salat al-Witr tem número ímpar de Raka'at e fecha as orações noturnas." },
  { cat:"pilares", q:"O que significa 'Assalamu Alaikum'?", opts:["Bom dia","Que a paz esteja convosco","Até logo","Seja bem-vindo"], ans:1, exp:"É a saudação islâmica universal: 'Que a paz esteja convosco'." },
  { cat:"pilares", q:"Qual é a resposta correta para 'Assalamu Alaikum'?", opts:["Wa Alaikum Assalam","Alhamdulillah","Bismillah","SubhanAllah"], ans:0, exp:"Responde-se 'Wa Alaikum Assalam wa Rahmatullahi wa Barakatuh'." },

  { cat:"historia", q:"Qual cidade era conhecida como Yathrib antes da chegada do Profeta Muhammad ﷺ?", opts:["Meca","Medina","Ta'if","Jerusalém"], ans:1, exp:"Yathrib passou a ser chamada Al-Madinah al-Munawwarah (A Cidade Iluminada)." },
  { cat:"historia", q:"Quem foi o segundo Califa do Islã, conhecido como Al-Faruq?", opts:["Abu Bakr","Umar ibn al-Khattab","Uthman ibn Affan","Ali ibn Abi Talib"], ans:1, exp:"Umar ibn al-Khattab recebeu o título de Al-Faruq (aquele que distingue a verdade da falsidade)." },
  { cat:"historia", q:"Qual Califa padronizou a compilação oficial do texto escrito do Alcorão (Mushaf)?", opts:["Abu Bakr","Umar","Uthman ibn Affan","Mu'awiyah"], ans:2, exp:"Uthman ibn Affan padronizou e distribuiu cópias oficiais do Alcorão para as regiões islâmicas." },
  { cat:"historia", q:"Quem foi o quarto Califa Bem-Guiado, primo e genro do Profeta ﷺ?", opts:["Ali ibn Abi Talib","Zayd ibn Harithah","Khalid ibn al-Walid","Salman al-Farisi"], ans:0, exp:"Ali ibn Abi Talib foi o primeiro jovem a aceitar o Islã e o 4º Califa." },
  { cat:"historia", q:"Qual foi a primeira batalha importante da história islâmica no 2º ano da Hégira?", opts:["Batalha de Uhud","Batalha de Badr","Batalha da Trincheira","Conquista de Meca"], ans:1, exp:"A Batalha de Badr ocorreu em 17 de Ramadão do ano 2 AH." },
  { cat:"historia", q:"Quem sugeriu cavar uma trincheira ao redor de Medina na Batalha de Ahzab?", opts:["Bilal ibn Rabah","Salman al-Farisi","Abu Ubaydah","Sa'd ibn Abi Waqqas"], ans:1, exp:"Salman al-Farisi trouxe essa estratégia defensiva que protegeu Medina." },
  { cat:"historia", q:"Qual foi a primeira mesquita construída na história do Islã pelo Profeta ﷺ?", opts:["Masjid al-Haram","Masjid Quba","Masjid al-Aqsa","Masjid an-Nabawi"], ans:1, exp:"Masjid Quba, nos arredores de Medina, foi a primeira mesquita construída após a Hégira." },
  { cat:"historia", q:"Qual era o nome da mãe do Profeta Muhammad ﷺ?", opts:["Halimah","Aminah bint Wahb","Khadija","Fatimah"], ans:1, exp:"Aminah bint Wahb era a mãe do Profeta ﷺ; Halimah foi sua ama de leite." },
  { cat:"historia", q:"Qual era o nome do pai do Profeta Muhammad ﷺ?", opts:["Abdul-Muttalib","Abu Talib","Abdullah","Hamzah"], ans:2, exp:"Abdullah ibn Abdul-Muttalib faleceu antes do nascimento do Profeta ﷺ." },
  { cat:"historia", q:"Qual era o nome do avô que cuidou do Profeta ﷺ após a morte de sua mãe?", opts:["Abdul-Muttalib","Abu Bakr","Abbas","Harith"], ans:0, exp:"Abdul-Muttalib cuidou dele até os 8 anos, quando passou aos cuidados do tio Abu Talib." },
  { cat:"historia", q:"Em que ano aproximado nasceu o Profeta Muhammad ﷺ (Ano do Elefante)?", opts:["500 d.C.","570 d.C.","610 d.C.","632 d.C."], ans:1, exp:"O Profeta ﷺ nasceu por volta do ano 570 d.C., conhecido como o Ano do Elefante." },
  { cat:"historia", q:"Qual filha do Profeta ﷺ se casou com Ali ibn Abi Talib?", opts:["Zaynab","Ruqayyah","Fatimah","Umm Kulthum"], ans:2, exp:"Fatimah az-Zahra (que Allah esteja satisfeito com ela) foi a mãe de Al-Hasan e Al-Husayn." },
  { cat:"historia", q:"Qual esposa do Profeta ﷺ narrou mais de 2.000 Hadiths e foi grande estudiosa do Islã?", opts:["Khadija","Aisha bint Abi Bakr","Sawdah","Hafsa"], ans:1, exp:"Aisha (que Allah esteja satisfeito com ela) foi uma das maiores fontes de conhecimento islâmico." },
  { cat:"historia", q:"Em qual noite o Profeta ﷺ fez a Viagem Noturna de Meca a Jerusalém e aos céus?", opts:["Laylat al-Qadr","Al-Isra wal-Mi'raj","Laylat al-Eid","Ashura"], ans:1, exp:"No Isra wal-Mi'raj foram prescritas as 5 orações diárias." },
  { cat:"historia", q:"Qual rei cristão justo da Abissínia (atual Etiópia) protegeu os primeiros muçulmanos perseguidos?", opts:["Heráclio","An-Najashi (Negus)","Ciro","Ptolomeu"], ans:1, exp:"An-Najashi acolheu com justiça os muçulmanos que migraram de Meca para a Abissínia." },

  { cat:"alcorao", q:"Em quantos anos aproximadamente o Sagrado Alcorão foi revelado?", opts:["5 anos","10 anos","23 anos","40 anos"], ans:2, exp:"O Alcorão foi revelado gradualmente ao longo de cerca de 23 anos (13 em Meca e 10 em Medina)." },
  { cat:"alcorao", q:"Qual é a única mulher citada pelo próprio nome no Sagrado Alcorão?", opts:["Aisha","Khadija","Maryam (Maria)","Asiyah"], ans:2, exp:"Maryam, mãe do Profeta Isa, tem inclusive a Surata 19 dedicada com o seu nome." },
  { cat:"alcorao", q:"Qual companheiro do Profeta ﷺ é citado pelo próprio nome no Alcorão (Surata 33)?", opts:["Abu Bakr","Umar","Zayd ibn Harithah","Bilal"], ans:2, exp:"Zayd (que Allah esteja satisfeito com ele) é mencionado em Al-Ahzab 33:37." },
  { cat:"alcorao", q:"Qual é o nome da água abençoada que brotou em Meca para Hajar e Ismail?", opts:["Kawthar","Zamzam","Salsabil","Tasnim"], ans:1, exp:"O poço de Zamzam jorra em Meca até os dias de hoje." },
  { cat:"alcorao", q:"Qual é o significado de 'Hafiz' do Alcorão?", opts:["Quem escreve caligrafia","Quem memoriza todo o Alcorão","Quem constrói mesquitas","Quem lidera o Eid"], ans:1, exp:"Hafiz (ou Hafizah) é quem memorizou integralmente o Sagrado Alcorão." },
  { cat:"alcorao", q:"O que significa 'Tafsir'?", opts:["Recitação cantada","Explicação e interpretação do Alcorão","Tradução literal","Resumo de Hadiths"], ans:1, exp:"Tafsir é a ciência que explica os significados e o contexto dos versículos do Alcorão." },
  { cat:"alcorao", q:"O que significa 'Tajwid'?", opts:["Memorização rápida","Arte e regras de pronunciar corretamente o Alcorão","Jejum do mês de Rajab","Estudo de história"], ans:1, exp:"Tajwid assegura que cada letra do Alcorão seja pronunciada no ponto exato e com ritmo correto." },
  { cat:"alcorao", q:"Quantos versículos (Ayat) existem aproximadamente no Alcorão inteiro?", opts:["1.200","3.500","6.236","10.000"], ans:2, exp:"Na contagem Kufi (Hafs), o Sagrado Alcorão tem 6.236 versículos." },
  { cat:"alcorao", q:"Qual surata é conhecida como 'A Noiva do Alcorão' (Arus al-Qur'an)?", opts:["Ar-Rahman","Al-Mulk","Al-Waqi'a","Al-Kahf"], ans:0, exp:"A Surata Ar-Rahman (55) destaca as bênçãos de Allah com o refrão repetido 31 vezes." },
  { cat:"alcorao", q:"Quantas vezes o versículo 'Qual das mercês de vosso Senhor negareis?' aparece na Surata Ar-Rahman?", opts:["10 vezes","21 vezes","31 vezes","50 vezes"], ans:2, exp:"Aparece exatamente 31 vezes na Surata Ar-Rahman (55)." },
  { cat:"alcorao", q:"Qual surata tem o nome de um inseto laborioso citado como sinal de Allah?", opts:["An-Nahl (As Abelhas)","Al-Fil","Al-Baqara","Al-Qamar"], ans:0, exp:"An-Nahl (16) significa As Abelhas; An-Naml (27) significa As Formigas." },
  { cat:"alcorao", q:"Qual surata tem o nome de um metal citado como descido com grande utilidade para os humanos?", opts:["Al-Hadid (O Ferro)","At-Tin","Al-Qalam","An-Nur"], ans:0, exp:"Al-Hadid (Surata 57) significa O Ferro." },
  { cat:"alcorao", q:"Qual surata menciona os 'Jovens da Caverna' que dormiram por séculos?", opts:["Al-Kahf","Ya-Sin","Yusuf","Al-Mulk"], ans:0, exp:"A Surata Al-Kahf (18) narra a história de Ashab al-Kahf." },
  { cat:"alcorao", q:"Quais são as duas últimas suratas do Alcorão chamadas Al-Mu'awwidhatayn (de proteção)?", opts:["Al-Fatiha e Al-Baqara","Al-Falaq e An-Nas","Al-Ikhlas e Al-Kawthar","Al-Asr e Al-Fil"], ans:1, exp:"Al-Falaq (113) e An-Nas (114) são recitadas para pedir proteção a Allah." },
  { cat:"alcorao", q:"Em qual idioma original foi revelado o Sagrado Alcorão?", opts:["Hebraico","Aramaico","Árabe","Persa"], ans:2, exp:"O Alcorão foi revelado em língua árabe clara e preservado intacto." },

  { cat:"profetas", q:"Qual profeta recebeu o milagre de falar ainda bebê no berço para defender sua mãe?", opts:["Musa","Isa (Jesus)","Yahya","Yusuf"], ans:1, exp:"O Profeta Isa (que a paz esteja com ele) falou no berço por permissão de Allah (Surata Maryam)." },
  { cat:"profetas", q:"Qual profeta foi lançado numa grande fogueira que Allah tornou fresca e segura?", opts:["Ibrahim","Musa","Nuh","Lut"], ans:0, exp:"Allah ordenou ao fogo: 'Ó fogo, sê frescor e paz para Ibrahim!' (Al-Anbiya 21:69)." },
  { cat:"profetas", q:"Qual profeta partiu o mar com seu cajado por ordem de Allah?", opts:["Sulayman","Musa","Dawud","Harun"], ans:1, exp:"Allah ordenou a Musa golpear o mar com o cajado, abrindo caminho seguro para seu povo." },
  { cat:"profetas", q:"Qual profeta era pai de doze filhos, entre eles o Profeta Yusuf?", opts:["Ishaq","Yaqub (Jacó)","Ibrahim","Ismail"], ans:1, exp:"Yaqub (que a paz esteja com ele) teve doze filhos e mostrou 'paciência bonita' (Sabr Jamil)." },
  { cat:"profetas", q:"Qual livro sagrado foi revelado ao Profeta Musa (Moisés)?", opts:["Tawrat (Torá)","Zabur","Injil","Alcorão"], ans:0, exp:"A Tawrat foi revelada ao Profeta Musa (que a paz esteja com ele)." },
  { cat:"profetas", q:"Qual livro sagrado foi revelado ao Profeta Isa (Jesus)?", opts:["Tawrat","Zabur","Injil (Evangelho)","Suhuf"], ans:2, exp:"O Injil foi revelado ao Profeta Isa (que a paz esteja com ele)." },
  { cat:"profetas", q:"Qual profeta trabalhou como carpinteiro ou ferreiro moldando armaduras de ferro com facilidade?", opts:["Dawud (ferro)","Yunus","Lut","Hud"], ans:0, exp:"Allah tornou o ferro maleável nas mãos do Profeta Dawud (Surata Saba 34:10)." },
  { cat:"profetas", q:"Qual rainha sábia de Sabá aceitou o monoteísmo após encontrar o Profeta Sulayman?", opts:["Bilqis","Asiyah","Hajar","Sarah"], ans:0, exp:"A Rainha de Sabá reconheceu a verdade e submeteu-se a Allah, Senhor dos mundos (An-Naml 27:44)." },
  { cat:"profetas", q:"Qual profeta foi criado dentro do próprio palácio do Faraó no Egito?", opts:["Yusuf","Musa","Ibrahim","Dawud"], ans:1, exp:"A esposa crente do Faraó (Asiyah) acolheu o bebê Musa retirado das águas do Nilo." },
  { cat:"profetas", q:"Quantos profetas são mencionados especificamente pelo nome no Alcorão?", opts:["12","18","25","40"], ans:2, exp:"25 profetas e mensageiros são citados explicitamente pelo nome no Sagrado Alcorão." },

  { cat:"historia", q:"Qual anjo está encarregado de soprar a Trombeta (As-Sur) no Dia Final?", opts:["Jibril","Mikail","Israfil","Ridwan"], ans:2, exp:"O anjo Israfil tocará a Trombeta por ordem de Allah." },
  { cat:"historia", q:"Qual anjo é o guardião das portas do Paraíso (Jannah)?", opts:["Malik","Ridwan","Mikail","Jibril"], ans:1, exp:"Ridwan é o guardião do Paraíso, e Malik é o guardião do Fogo." },
  { cat:"historia", q:"Qual é o nome do livro de Hadiths compilado pelo Imam Muhammad al-Bukhari?", opts:["Sahih al-Bukhari","Muwatta","Riyad as-Salihin","Al-Mughni"], ans:0, exp:"Sahih al-Bukhari é a coleção de Hadiths mais respeitada pela sua rigidez na cadeia de transmissão." },
  { cat:"historia", q:"Qual grande estudioso compilou os famosos '40 Hadiths' estudados no mundo inteiro?", opts:["Imam An-Nawawi","Imam Malik","Ibn Kathir","Al-Ghazali"], ans:0, exp:"O Imam Yahya ibn Sharaf an-Nawawi compilou os 40 Hadiths essenciais do Islã." },
  { cat:"historia", q:"O que significa 'Sunnah'?", opts:["Apenas jejum","Os ensinamentos, ações e aprovações do Profeta Muhammad ﷺ","O calendário solar","Um tipo de mesquita"], ans:1, exp:"A Sunnah é o exemplo prático do Profeta Muhammad ﷺ que explica e aplica o Alcorão." },
  { cat:"historia", q:"Em qual país atual ficam localizadas as cidades sagradas de Meca e Medina?", opts:["Egito","Arábia Saudita","Jordânia","Turquia"], ans:1, exp:"Meca e Medina ficam na região do Hejaz, na Arábia Saudita." },
  { cat:"historia", q:"O que é 'Halal'?", opts:["Algo proibido","Algo permitido e lícito segundo o Islã","Algo obrigatório","Uma oração"], ans:1, exp:"Halal é tudo o que é lícito e puro; Haram é o que é proibido." },
  { cat:"historia", q:"Qual mês islâmico vem logo após o Ramadão?", opts:["Rajab","Sha'ban","Shawwal","Muharram"], ans:2, exp:"Shawwal é o 10º mês islâmico e inicia-se com a festa do Eid al-Fitr." },
  { cat:"historia", q:"Qual é o último (12º) mês do calendário islâmico Hijri?", opts:["Muharram","Ramadão","Dhul-Qi'dah","Dhul-Hijjah"], ans:3, exp:"Dhul-Hijjah é o 12º mês, no qual ocorrem o Hajj, o Dia de Arafah e o Eid al-Adha." },
  { cat:"historia", q:"Qual é o primeiro (1º) mês do calendário islâmico Hijri?", opts:["Muharram","Safar","Ramadão","Rajab"], ans:0, exp:"Muharram abre o ano islâmico." },
  { cat:"historia", q:"Quais são os 4 meses sagrados (Al-Ashhur al-Hurum) no Islã?", opts:["Ramadão, Shawwal, Safar e Rajab","Dhul-Qi'dah, Dhul-Hijjah, Muharram e Rajab","Apenas Ramadão","Todos os meses pares"], ans:1, exp:"Os 4 meses sagrados são Dhul-Qi'dah (11), Dhul-Hijjah (12), Muharram (1) e Rajab (7)." },
  { cat:"historia", q:"O que significa 'Sadaqah Jariyah'?", opts:["Caridade contínua cujas recompensas permanecem após a morte","Caridade apenas no Ramadão","Pagamento de dívida","Zakat obrigatório"], ans:0, exp:"Exemplos de Sadaqah Jariyah: construir poço de água, ensinar conhecimento útil ou plantar árvores." },
  { cat:"historia", q:"Segundo o Hadith, o Paraíso está sob os pés de quem?", opts:["Dos reis","Das mães","Dos ricos","Dos guerreiros"], ans:1, exp:"O Profeta ﷺ destacou o altíssimo respeito, carinho e cuidado devidos às mães." },
  { cat:"historia", q:"Qual cidade abriga a Mesquita Al-Aqsa, terceiro lugar mais sagrado do Islã?", opts:["Damasco","Jerusalém (Al-Quds)","Cairo","Bagdá"], ans:1, exp:"Masjid al-Aqsa fica em Jerusalém (Al-Quds) e foi a primeira Qibla dos muçulmanos." },
  { cat:"historia", q:"O que significa o termo 'Ahlul Qur'an'?", opts:["Viajantes do deserto","O Povo do Alcorão (quem lê, ama e vive o Alcorão)","Construtores de livros","Estrelas do céu"], ans:1, exp:"Segundo Hadith autêntico, 'Ahlul Qur'an' (o Povo do Alcorão) é o povo especial e próximo de Allah." }
];

// Metadados de Tajwid das 28 letras árabes (Qalqalah, Izhar, Idgham, Solar/Lunar, Pontos)
const Q6_LETTER_PROPS = {
  "أ":{q:0,iz:1,id:0,sun:0,dots:0},"ب":{q:1,iz:0,id:0,sun:0,dots:1},"ت":{q:0,iz:0,id:0,sun:1,dots:2},"ث":{q:0,iz:0,id:0,sun:1,dots:3},
  "ج":{q:1,iz:0,id:0,sun:0,dots:1},"ح":{q:0,iz:1,id:0,sun:0,dots:0},"خ":{q:0,iz:1,id:0,sun:0,dots:1},"د":{q:1,iz:0,id:0,sun:1,dots:0},
  "ذ":{q:0,iz:0,id:0,sun:1,dots:1},"ر":{q:0,iz:0,id:1,sun:1,dots:0},"ز":{q:0,iz:0,id:0,sun:1,dots:1},"س":{q:0,iz:0,id:0,sun:1,dots:0},
  "ش":{q:0,iz:0,id:0,sun:1,dots:3},"ص":{q:0,iz:0,id:0,sun:1,dots:0},"ض":{q:0,iz:0,id:0,sun:1,dots:1},"ط":{q:1,iz:0,id:0,sun:1,dots:0},
  "ظ":{q:0,iz:0,id:0,sun:1,dots:1},"ع":{q:0,iz:1,id:0,sun:0,dots:0},"غ":{q:0,iz:1,id:0,sun:0,dots:1},"ف":{q:0,iz:0,id:0,sun:0,dots:1},
  "ق":{q:1,iz:0,id:0,sun:0,dots:2},"ك":{q:0,iz:0,id:0,sun:0,dots:0},"ل":{q:0,iz:0,id:1,sun:1,dots:0},"م":{q:0,iz:0,id:1,sun:0,dots:0},
  "ن":{q:0,iz:0,id:1,sun:1,dots:1},"ه":{q:0,iz:1,id:0,sun:0,dots:0},"و":{q:0,iz:0,id:1,sun:0,dots:0},"ي":{q:0,iz:0,id:1,sun:0,dots:2}
};

// ---------------- BITSET COMPACTO DE 6.000 BITS (ZERO REPETIÇÃO) ----------------
const Quiz6000 = (() => {
  const BYTE_LEN = Math.ceil(Q6000_TOTAL / 8); // 750 bytes
  let bits = new Uint8Array(BYTE_LEN);
  let seenCount = 0;

  function loadBits() {
    try {
      const b64 = localStorage.getItem(Q6000_STORAGE_KEY);
      if (b64) {
        const bin = atob(b64);
        if (bin.length === BYTE_LEN) {
          seenCount = 0;
          for (let i = 0; i < BYTE_LEN; i++) {
            bits[i] = bin.charCodeAt(i);
            let v = bits[i];
            while (v) { seenCount += v & 1; v >>= 1; }
          }
        }
      }
    } catch {}
  }

  function saveBits() {
    try {
      let s = "";
      for (let i = 0; i < BYTE_LEN; i++) s += String.fromCharCode(bits[i]);
      localStorage.setItem(Q6000_STORAGE_KEY, btoa(s));
    } catch {}
  }

  function isSeen(id) {
    return (bits[id >> 3] & (1 << (id & 7))) !== 0;
  }

  function markSeen(id) {
    if (!isSeen(id)) {
      bits[id >> 3] |= 1 << (id & 7);
      seenCount++;
      saveBits();
    }
  }

  function resetSeen() {
    bits = new Uint8Array(BYTE_LEN);
    seenCount = 0;
    localStorage.removeItem(Q6000_STORAGE_KEY);
  }

  // PRNG determinístico por qid (garante opções consistentes e variadas)
  function rng(seed) {
    let x = (seed + 1337) * 2654435761 >>> 0;
    return () => {
      x ^= x << 13; x >>>= 0;
      x ^= x >>> 17; x >>>= 0;
      x ^= x << 5; x >>>= 0;
      return x / 4294967296;
    };
  }

  function detShuffle(arr, r) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickOpts(pool, getter, correctVal, r, count = 4) {
    const set = new Set([String(correctVal)]);
    let guard = 0;
    while (set.size < count && guard < 200) {
      guard++;
      const item = pool[Math.floor(r() * pool.length)];
      set.add(String(getter(item)));
    }
    const opts = detShuffle([...set], r);
    return { opts, ans: opts.indexOf(String(correctVal)) };
  }

  // Constrói exatamente a pergunta única de índice id (0 .. 5999)
  function getById(id) {
    const r = rng(id);
    const curatedAll = [...QUIZ_BANK, ...Q6_EXTRA_CURATED];

    // BUCKET A: 0 .. 99 (100 perguntas profundas de curadoria)
    if (id < 100) {
      const raw = curatedAll[id % curatedAll.length];
      const correctText = raw.opts[raw.ans];
      const opts = detShuffle(raw.opts, r);
      return { id, cat: raw.cat, type: "Conhecimento Geral", q: raw.q, opts, ans: opts.indexOf(correctText), exp: raw.exp };
    }

    // BUCKET B: 100 .. 1467 (1.368 perguntas sobre as 114 Suratas × 12 formatos)
    if (id < 1468) {
      const k = id - 100;
      const sIdx = k % 114;
      const tmpl = Math.floor(k / 114); // 0..11
      const s = SURAHS[sIdx];
      const [num, name, ar, pt, ayahs, rev] = s;

      if (tmpl === 0) {
        const { opts, ans } = pickOpts(SURAHS, (x) => x[3], pt, r);
        return { id, cat: "alcorao", type: "Significado da Surata", q: `Qual é o significado em português da Surata "${name}" (${ar})?`, opts, ans, exp: `A Surata ${num} (${name}) significa "${pt}" e tem ${ayahs} versículos.` };
      }
      if (tmpl === 1) {
        const { opts, ans } = pickOpts(SURAHS, (x) => x[1], name, r);
        return { id, cat: "alcorao", type: "Nome da Surata", q: `Qual surata do Alcorão tem o título traduzido como "${pt}"?`, opts, ans, exp: `"${pt}" é a tradução da Surata ${num}: ${name} (${ar}).` };
      }
      if (tmpl === 2) {
        const { opts, ans } = pickOpts(SURAHS, (x) => `Surata nº ${x[0]}`, `Surata nº ${num}`, r);
        return { id, cat: "alcorao", type: "Ordem no Alcorão", q: `Qual número de ordem ocupa a Surata ${name} (${pt}) no Sagrado Alcorão?`, opts, ans, exp: `${name} ocupa a posição nº ${num} entre as 114 suratas.` };
      }
      if (tmpl === 3) {
        const { opts, ans } = pickOpts(SURAHS, (x) => x[1], name, r);
        return { id, cat: "alcorao", type: "Ordem no Alcorão", q: `Qual surata ocupa exatamente a posição nº ${num} no Sagrado Alcorão?`, opts, ans, exp: `A Surata nº ${num} é ${name} (${ar} — ${pt}).` };
      }
      if (tmpl === 4) {
        const { opts, ans } = pickOpts(SURAHS, (x) => `${x[4]} versículos`, `${ayahs} versículos`, r);
        return { id, cat: "alcorao", type: "Contagem de Ayat", q: `Quantos versículos (Ayat) possui a Surata ${name} (${pt})?`, opts, ans, exp: `A Surata ${name} (nº ${num}) possui exatamente ${ayahs} versículos.` };
      }
      if (tmpl === 5) {
        return { id, cat: "alcorao", type: "Revelação", q: `Em qual cidade foi revelada a Surata ${name} (${pt})?`, opts: ["Meca", "Medina"], ans: rev === "Meca" ? 0 : 1, exp: `${name} (nº ${num}) é classificada como surata de ${rev}.` };
      }
      if (tmpl === 6) {
        if (sIdx < 113) {
          const next = SURAHS[sIdx + 1];
          const { opts, ans } = pickOpts(SURAHS, (x) => x[1], next[1], r);
          return { id, cat: "alcorao", type: "Sequência", q: `Qual surata vem imediatamente DEPOIS de ${name} (nº ${num})?`, opts, ans, exp: `Logo após ${name} (${num}) vem a Surata ${next[0]}: ${next[1]} (${next[3]}).` };
        }
        const { opts, ans } = pickOpts(SURAHS, (x) => x[1], "An-Nas", r);
        return { id, cat: "alcorao", type: "Sequência", q: `Qual é a última surata (nº 114) que encerra o Sagrado Alcorão?`, opts, ans, exp: `An-Nas (114) encerra o Sagrado Alcorão.` };
      }
      if (tmpl === 7) {
        if (sIdx > 0) {
          const prev = SURAHS[sIdx - 1];
          const { opts, ans } = pickOpts(SURAHS, (x) => x[1], prev[1], r);
          return { id, cat: "alcorao", type: "Sequência", q: `Qual surata vem imediatamente ANTES de ${name} (nº ${num})?`, opts, ans, exp: `Logo antes de ${name} (${num}) está a Surata ${prev[0]}: ${prev[1]} (${prev[3]}).` };
        }
        const { opts, ans } = pickOpts(SURAHS, (x) => x[1], "Al-Fatiha", r);
        return { id, cat: "alcorao", type: "Sequência", q: `Qual é a primeira surata (nº 1) que abre o Sagrado Alcorão?`, opts, ans, exp: `Al-Fatiha (A Abertura) é a Surata nº 1.` };
      }
      if (tmpl === 8) {
        const { opts, ans } = pickOpts(SURAHS, (x) => x[2], ar, r);
        return { id, cat: "alcorao", type: "Escrita Árabe", q: `Como se escreve em árabe o nome da Surata ${name} (${pt})?`, opts, ans, exp: `${name} escreve-se em árabe: ${ar}.` };
      }
      if (tmpl === 9) {
        const { opts, ans } = pickOpts(SURAHS, (x) => x[1], name, r);
        return { id, cat: "alcorao", type: "Leitura Árabe", q: `Qual é o nome da surata escrita em árabe como "${ar}"?`, opts, ans, exp: `${ar} é a Surata ${num}: ${name} (${pt}).` };
      }
      if (tmpl === 10) {
        const claimRev = sIdx % 2 === 0 ? rev : (rev === "Meca" ? "Medina" : "Meca");
        const isTrue = claimRev === rev;
        return { id, cat: "alcorao", type: "Verdadeiro ou Falso", q: `Verdadeiro ou Falso: A Surata ${name} (${pt}) foi revelada em ${claimRev}.`, opts: ["Verdadeiro", "Falso"], ans: isTrue ? 0 : 1, exp: `${isTrue ? "Verdadeiro" : "Falso"}: ${name} foi revelada em ${rev}.` };
      }
      // tmpl === 11
      const fakeCount = ayahs + ((sIdx % 5) + 3);
      const claimTrue = sIdx % 2 === 1;
      const shownCount = claimTrue ? ayahs : fakeCount;
      return { id, cat: "alcorao", type: "Verdadeiro ou Falso", q: `Verdadeiro ou Falso: A Surata ${name} possui exatamente ${shownCount} versículos.`, opts: ["Verdadeiro", "Falso"], ans: claimTrue ? 0 : 1, exp: `A Surata ${name} possui exatamente ${ayahs} versículos.` };
    }

    // BUCKET C: 1468 .. 3967 (2.500 comparações e desafios entre Suratas)
    if (id < 3968) {
      const k = id - 1468; // 0..2499
      const mode = Math.floor(k / 500); // 0..4
      const idx = k % 500;
      const aIdx = (idx * 7 + mode * 13) % 114;
      let bIdx = (idx * 19 + mode * 29 + 11) % 114;
      while (bIdx === aIdx || SURAHS[aIdx][4] === SURAHS[bIdx][4]) bIdx = (bIdx + 1) % 114;
      const A = SURAHS[aIdx], B = SURAHS[bIdx];

      if (mode === 0) {
        const winner = A[4] > B[4] ? 0 : 1;
        return { id, cat: "alcorao", type: "Comparação", q: `Entre ${A[1]} (${A[3]}) e ${B[1]} (${B[3]}), qual surata tem MAIS versículos?`, opts: [`${A[1]} (${A[3]})`, `${B[1]} (${B[3]})`], ans: winner, exp: `${A[1]} tem ${A[4]} versículos e ${B[1]} tem ${B[4]} versículos.` };
      }
      if (mode === 1) {
        const winner = A[4] < B[4] ? 0 : 1;
        return { id, cat: "alcorao", type: "Comparação", q: `Entre ${A[1]} (${A[3]}) e ${B[1]} (${B[3]}), qual surata é MAIS CURTA (menos versículos)?`, opts: [`${A[1]} (${A[3]})`, `${B[1]} (${B[3]})`], ans: winner, exp: `${A[1]} tem ${A[4]} versículos e ${B[1]} tem ${B[4]} versículos.` };
      }
      if (mode === 2) {
        const winner = A[0] < B[0] ? 0 : 1;
        return { id, cat: "alcorao", type: "Ordem no Alcorão", q: `Qual destas duas suratas aparece PRIMEIRO no Alcorão?`, opts: [`${A[1]} (${A[3]})`, `${B[1]} (${B[3]})`], ans: winner, exp: `${A[1]} é a nº ${A[0]} e ${B[1]} é a nº ${B[0]}.` };
      }
      // mode 3 (Maior entre 4) e mode 4 (Menor entre 4)
      const picked = [A];
      const usedCounts = new Set([A[4]]);
      let c = bIdx;
      while (picked.length < 4) {
        if (!usedCounts.has(SURAHS[c][4])) {
          picked.push(SURAHS[c]);
          usedCounts.add(SURAHS[c][4]);
        }
        c = (c + 17) % 114;
      }
      const sh = detShuffle(picked, r);
      const isMax = mode === 3;
      let bestIdx = 0;
      for (let i = 1; i < 4; i++) {
        if (isMax ? sh[i][4] > sh[bestIdx][4] : sh[i][4] < sh[bestIdx][4]) bestIdx = i;
      }
      return {
        id,
        cat: "alcorao",
        type: isMax ? "Desafio: Maior Surata" : "Desafio: Menor Surata",
        q: isMax ? "Qual destas 4 suratas possui MAIS versículos?" : "Qual destas 4 suratas possui MENOS versículos?",
        opts: sh.map((x) => `${x[1]} (${x[3]})`),
        ans: bestIdx,
        exp: `${sh[bestIdx][1]} tem ${sh[bestIdx][4]} versículos (as outras: ${sh.map((x) => `${x[1]}: ${x[4]}`).join(", ")}).`
      };
    }

    // BUCKET D: 3968 .. 4957 (990 perguntas sobre os 99 Nomes de Allah × 10 formatos)
    if (id < 4958) {
      const k = id - 3968;
      const nIdx = k % 99;
      const tmpl = Math.floor(k / 99); // 0..9
      const n = ALLAH_NAMES[nIdx];
      const [num, ar, tr, pt] = n;

      if (tmpl === 0) {
        const { opts, ans } = pickOpts(ALLAH_NAMES, (x) => x[3], pt, r);
        return { id, cat: "pilares", type: "99 Nomes de Allah", q: `Qual é o significado do Belo Nome de Allah "${tr}" (${ar})?`, opts, ans, exp: `${tr} (${ar}) significa "${pt}".` };
      }
      if (tmpl === 1) {
        const { opts, ans } = pickOpts(ALLAH_NAMES, (x) => x[2], tr, r);
        return { id, cat: "pilares", type: "99 Nomes de Allah", q: `Qual dos 99 Nomes de Allah significa "${pt}"?`, opts, ans, exp: `"${pt}" corresponde ao nome ${tr} (${ar}).` };
      }
      if (tmpl === 2) {
        const { opts, ans } = pickOpts(ALLAH_NAMES, (x) => x[1], ar, r);
        return { id, cat: "pilares", type: "99 Nomes (Árabe)", q: `Qual é a escrita árabe do nome "${tr}" (${pt})?`, opts, ans, exp: `${tr} escreve-se ${ar}.` };
      }
      if (tmpl === 3) {
        const { opts, ans } = pickOpts(ALLAH_NAMES, (x) => x[2], tr, r);
        return { id, cat: "pilares", type: "99 Nomes (Leitura)", q: `Como se pronuncia o Belo Nome de Allah "${ar}"?`, opts, ans, exp: `${ar} pronuncia-se ${tr} ("${pt}").` };
      }
      if (tmpl === 4) {
        const { opts, ans } = pickOpts(ALLAH_NAMES, (x) => x[3], pt, r);
        return { id, cat: "pilares", type: "99 Nomes (Árabe)", q: `O que significa o nome divino "${ar}" em português?`, opts, ans, exp: `${ar} (${tr}) significa "${pt}".` };
      }
      if (tmpl === 5) {
        const { opts, ans } = pickOpts(ALLAH_NAMES, (x) => `Nº ${x[0]}`, `Nº ${num}`, r);
        return { id, cat: "pilares", type: "99 Nomes (Ordem)", q: `Qual posição tradicional ocupa "${tr}" (${pt}) na lista dos 99 Nomes?`, opts, ans, exp: `${tr} ocupa tradicionalmente a posição nº ${num}.` };
      }
      if (tmpl === 6) {
        const { opts, ans } = pickOpts(ALLAH_NAMES, (x) => x[2], tr, r);
        return { id, cat: "pilares", type: "99 Nomes (Ordem)", q: `Qual Belo Nome de Allah ocupa a posição nº ${num} da lista tradicional?`, opts, ans, exp: `O nº ${num} é ${tr} (${ar} — ${pt}).` };
      }
      if (tmpl === 7) {
        const next = ALLAH_NAMES[(nIdx + 1) % 99];
        const { opts, ans } = pickOpts(ALLAH_NAMES, (x) => x[2], next[2], r);
        return { id, cat: "pilares", type: "99 Nomes (Sequência)", q: nIdx < 98 ? `Qual nome vem logo após "${tr}" na sequência tradicional dos 99 Nomes?` : `Qual nome inicia a lista dos 99 Nomes de Allah (nº 1)?`, opts, ans, exp: `A resposta correta é ${next[2]} (${next[3]}).` };
      }
      if (tmpl === 8) {
        const prev = ALLAH_NAMES[(nIdx + 98) % 99];
        const { opts, ans } = pickOpts(ALLAH_NAMES, (x) => x[2], prev[2], r);
        return { id, cat: "pilares", type: "99 Nomes (Sequência)", q: nIdx > 0 ? `Qual nome vem imediatamente antes de "${tr}" na lista dos 99 Nomes?` : `Qual nome encerra a lista dos 99 Nomes de Allah (nº 99)?`, opts, ans, exp: `A resposta correta é ${prev[2]} (${prev[3]}).` };
      }
      // tmpl === 9: V/F
      const isTrue = nIdx % 2 === 0;
      const shownPt = isTrue ? pt : ALLAH_NAMES[(nIdx + 11) % 99][3];
      return { id, cat: "pilares", type: "Verdadeiro ou Falso", q: `Verdadeiro ou Falso: O nome de Allah "${tr}" (${ar}) significa "${shownPt}".`, opts: ["Verdadeiro", "Falso"], ans: isTrue ? 0 : 1, exp: `${tr} significa "${pt}".` };
    }

    // BUCKET E: 4958 .. 5293 (336 perguntas sobre as 28 Letras Árabes & Tajwid × 12 formatos)
    if (id < 5294) {
      const k = id - 4958;
      const lIdx = k % 28;
      const tmpl = Math.floor(k / 28); // 0..11
      const L = LIVING_ALPHABET[lIdx];
      const [ar, name, emoji, role, sound] = L;
      const p = Q6_LETTER_PROPS[ar] || { q: 0, iz: 0, id: 0, sun: 0, dots: 0 };

      if (tmpl === 0) {
        const { opts, ans } = pickOpts(LIVING_ALPHABET, (x) => x[1], name, r);
        return { id, cat: "alcorao", type: "Alfabeto Árabe", q: `Qual é o nome desta letra árabe: "${ar}"?`, opts, ans, exp: `A letra ${ar} chama-se ${name} (som: ${sound}).` };
      }
      if (tmpl === 1) {
        const { opts, ans } = pickOpts(LIVING_ALPHABET, (x) => x[0], ar, r);
        return { id, cat: "alcorao", type: "Alfabeto Árabe", q: `Qual símbolo árabe representa a letra "${name}"?`, opts, ans, exp: `A letra ${name} escreve-se: ${ar}.` };
      }
      if (tmpl === 2) {
        const { opts, ans } = pickOpts(LIVING_ALPHABET, (x) => x[4], sound, r);
        return { id, cat: "alcorao", type: "Pronúncia", q: `Qual é o som correspondente à letra árabe "${ar}" (${name})?`, opts, ans, exp: `${name} (${ar}) tem o som: ${sound}.` };
      }
      if (tmpl === 3) {
        const next = LIVING_ALPHABET[(lIdx + 1) % 28];
        const { opts, ans } = pickOpts(LIVING_ALPHABET, (x) => `${x[0]} (${x[1]})`, `${next[0]} (${next[1]})`, r);
        return { id, cat: "alcorao", type: "Ordem Alfabética", q: lIdx < 27 ? `Qual letra vem logo DEPOIS de "${ar}" (${name}) no alfabeto árabe?` : `Qual é a primeira letra do alfabeto árabe?`, opts, ans, exp: `A resposta é ${next[0]} (${next[1]}).` };
      }
      if (tmpl === 4) {
        const prev = LIVING_ALPHABET[(lIdx + 27) % 28];
        const { opts, ans } = pickOpts(LIVING_ALPHABET, (x) => `${x[0]} (${x[1]})`, `${prev[0]} (${prev[1]})`, r);
        return { id, cat: "alcorao", type: "Ordem Alfabética", q: lIdx > 0 ? `Qual letra vem imediatamente ANTES de "${ar}" (${name}) no alfabeto árabe?` : `Qual é a última letra do alfabeto árabe?`, opts, ans, exp: `A resposta é ${prev[0]} (${prev[1]}).` };
      }
      if (tmpl === 5) {
        const { opts, ans } = pickOpts(LIVING_ALPHABET, (_, i) => `${LIVING_ALPHABET.indexOf(_) + 1}ª letra`, `${lIdx + 1}ª letra`, r);
        return { id, cat: "alcorao", type: "Alfabeto Árabe", q: `Qual é a posição da letra "${ar}" (${name}) entre as 28 letras árabes?`, opts, ans, exp: `${name} (${ar}) é a ${lIdx + 1}ª letra do alfabeto árabe.` };
      }
      if (tmpl === 6) {
        return { id, cat: "alcorao", type: "Tajwid • Qalqalah", q: `No Tajwid, a letra "${ar}" (${name}) faz parte das 5 letras de Qalqalah (ق ط ب ج د)?`, opts: ["Sim, é Qalqalah", "Não é Qalqalah"], ans: p.q ? 0 : 1, exp: `As 5 letras de Qalqalah são ق ط ب ج د. Logo, ${ar} ${p.q ? "faz parte" : "não faz parte"}.` };
      }
      if (tmpl === 7) {
        return { id, cat: "alcorao", type: "Tajwid • Izhar", q: `A letra "${ar}" (${name}) pertence às 6 letras da garganta (Izhar Halqi)?`, opts: ["Sim, é da garganta", "Não é da garganta"], ans: p.iz ? 0 : 1, exp: `As 6 letras da garganta (Izhar) são ء ه ع ح غ خ.` };
      }
      if (tmpl === 8) {
        return { id, cat: "alcorao", type: "Tajwid • Idgham", q: `A letra "${ar}" (${name}) pertence às 6 letras de Idgham (palavra Yarmalun: ي ر م ل و ن)?`, opts: ["Sim, é Idgham", "Não é Idgham"], ans: p.id ? 0 : 1, exp: `As 6 letras de Idgham são ي ر م ل و ن.` };
      }
      if (tmpl === 9) {
        return { id, cat: "alcorao", type: "Tajwid • Lam", q: `No árabe, a letra "${ar}" (${name}) é uma letra Solar (Shamsiyyah) ou Lunar (Qamariyyah)?`, opts: ["Solar (Shamsiyyah)", "Lunar (Qamariyyah)"], ans: p.sun ? 0 : 1, exp: `${name} (${ar}) é classificada como letra ${p.sun ? "Solar (o Lam do 'Al' se funde nela)" : "Lunar (o Lam do 'Al' é pronunciado claro)"}.` };
      }
      if (tmpl === 10) {
        const opts = ["0 pontos", "1 ponto", "2 pontos", "3 pontos"];
        return { id, cat: "alcorao", type: "Escrita Árabe", q: `Quantos pontinhos (Nuqtah) possui a letra árabe "${ar}" (${name})?`, opts, ans: p.dots, exp: `A letra ${ar} (${name}) possui ${p.dots} ponto(s).` };
      }
      // tmpl === 11
      const { opts, ans } = pickOpts(LIVING_ALPHABET, (x) => `${x[2]} ${x[3]}`, `${emoji} ${role}`, r);
      return { id, cat: "alcorao", type: "Alfabeto Vivo", q: `No nosso Alfabeto Vivo, qual personagem representa a letra "${ar}" (${name})?`, opts, ans, exp: `${name} (${ar}) é o personagem ${emoji} ${role}!` };
    }

    // BUCKET F: 5294 .. 5693 (400 perguntas de Vocabulário do Alcorão: 80 palavras × 5 formatos)
    if (id < 5694) {
      const k = id - 5294;
      const wIdx = k % 80;
      const tmpl = Math.floor(k / 80); // 0..4
      const [ar, tr, pt] = Q6_WORDS[wIdx];

      if (tmpl === 0) {
        const { opts, ans } = pickOpts(Q6_WORDS, (x) => x[2], pt, r);
        return { id, cat: "alcorao", type: "Vocabulário Corânico", q: `O que significa a palavra islâmica "${ar}" (${tr}) em português?`, opts, ans, exp: `${ar} (${tr}) significa "${pt}".` };
      }
      if (tmpl === 1) {
        const { opts, ans } = pickOpts(Q6_WORDS, (x) => `${x[0]} (${x[1]})`, `${ar} (${tr})`, r);
        return { id, cat: "alcorao", type: "Vocabulário Corânico", q: `Como se diz "${pt}" em árabe islâmico?`, opts, ans, exp: `"${pt}" em árabe é ${ar} (${tr}).` };
      }
      if (tmpl === 2) {
        const { opts, ans } = pickOpts(Q6_WORDS, (x) => x[1], tr, r);
        return { id, cat: "alcorao", type: "Leitura Árabe", q: `Qual é a pronúncia (transliteração) da palavra "${ar}"?`, opts, ans, exp: `${ar} pronuncia-se "${tr}" e significa "${pt}".` };
      }
      if (tmpl === 3) {
        const { opts, ans } = pickOpts(Q6_WORDS, (x) => x[0], ar, r);
        return { id, cat: "alcorao", type: "Escrita Árabe", q: `Qual destas palavras em árabe corresponde a "${tr}"?`, opts, ans, exp: `"${tr}" escreve-se ${ar} ("${pt}").` };
      }
      const isTrue = wIdx % 2 === 0;
      const shownPt = isTrue ? pt : Q6_WORDS[(wIdx + 9) % 80][2];
      return { id, cat: "alcorao", type: "Verdadeiro ou Falso", q: `Verdadeiro ou Falso: A palavra "${tr}" (${ar}) significa "${shownPt}".`, opts: ["Verdadeiro", "Falso"], ans: isTrue ? 0 : 1, exp: `${tr} (${ar}) significa "${pt}".` };
    }

    // BUCKET G: 5694 .. 5999 (306 perguntas: Profetas 150 + Hijri 72 + Duas 36 + Hadiths 32 + Hifz 16)
    const g = id - 5694; // 0..305
    if (g < 150) {
      const pIdx = g % 25;
      const tmpl = Math.floor(g / 25); // 0..5
      const [arName, ptName, fact, surahRef] = Q6_PROPHETS[pIdx];
      if (tmpl === 0) {
        const { opts, ans } = pickOpts(Q6_PROPHETS, (x) => x[1], ptName, r);
        return { id, cat: "profetas", type: "Profetas no Alcorão", q: `Como é conhecido em português o Profeta chamado no Alcorão de "${arName}"?`, opts, ans, exp: `O Profeta ${arName} corresponde a ${ptName}.` };
      }
      if (tmpl === 1) {
        const { opts, ans } = pickOpts(Q6_PROPHETS, (x) => x[0], arName, r);
        return { id, cat: "profetas", type: "Profetas no Alcorão", q: `Qual é o nome árabe no Alcorão do Profeta "${ptName}"?`, opts, ans, exp: `${ptName} é chamado no Alcorão de ${arName}.` };
      }
      if (tmpl === 2) {
        const { opts, ans } = pickOpts(Q6_PROPHETS, (x) => x[0], arName, r);
        return { id, cat: "profetas", type: "História dos Profetas", q: `Qual profeta corresponde a esta descrição: "${fact}"?`, opts, ans, exp: `Trata-se do Profeta ${arName} (${ptName}).` };
      }
      if (tmpl === 3) {
        const { opts, ans } = pickOpts(Q6_PROPHETS, (x) => x[2], fact, r);
        return { id, cat: "profetas", type: "História dos Profetas", q: `Qual fato está associado ao Profeta ${arName} (${ptName})?`, opts, ans, exp: `${arName}: ${fact}.` };
      }
      if (tmpl === 4) {
        const isTrue = pIdx % 2 === 0;
        const shownFact = isTrue ? fact : Q6_PROPHETS[(pIdx + 5) % 25][2];
        return { id, cat: "profetas", type: "Verdadeiro ou Falso", q: `Verdadeiro ou Falso sobre ${arName}: "${shownFact}".`, opts: ["Verdadeiro", "Falso"], ans: isTrue ? 0 : 1, exp: `Sobre ${arName} (${ptName}): ${fact}.` };
      }
      const { opts, ans } = pickOpts(Q6_PROPHETS, (x) => x[3], surahRef, r);
      return { id, cat: "profetas", type: "Profetas no Alcorão", q: `Em qual destas suratas a história do Profeta ${arName} tem destaque marcante?`, opts, ans, exp: `O Profeta ${arName} tem grande destaque na Surata ${surahRef}.` };
    }

    if (g < 222) {
      const hk = g - 150; // 0..71
      const mIdx = hk % 12;
      const tmpl = Math.floor(hk / 12); // 0..5
      const m = HIJRI_MONTHS[mIdx];
      if (tmpl === 0) {
        const { opts, ans } = pickOpts(HIJRI_MONTHS, (x) => x.name, m.name, r);
        return { id, cat: "historia", type: "Calendário Hijri", q: `Qual é o ${m.num}º mês do calendário islâmico (Hijri)?`, opts, ans, exp: `O ${m.num}º mês islâmico é ${m.name}.` };
      }
      if (tmpl === 1) {
        const { opts, ans } = pickOpts(HIJRI_MONTHS, (x) => `${x.num}º mês`, `${m.num}º mês`, r);
        return { id, cat: "historia", type: "Calendário Hijri", q: `Qual número de ordem ocupa o mês de ${m.name} no calendário Hijri?`, opts, ans, exp: `${m.name} é o ${m.num}º mês do calendário Hijri.` };
      }
      if (tmpl === 2) {
        const next = HIJRI_MONTHS[(mIdx + 1) % 12];
        const { opts, ans } = pickOpts(HIJRI_MONTHS, (x) => x.name, next.name, r);
        return { id, cat: "historia", type: "Calendário Hijri", q: `Qual mês islâmico vem logo DEPOIS de ${m.name}?`, opts, ans, exp: `Após ${m.name} vem ${next.name}.` };
      }
      if (tmpl === 3) {
        const prev = HIJRI_MONTHS[(mIdx + 11) % 12];
        const { opts, ans } = pickOpts(HIJRI_MONTHS, (x) => x.name, prev.name, r);
        return { id, cat: "historia", type: "Calendário Hijri", q: `Qual mês islâmico vem imediatamente ANTES de ${m.name}?`, opts, ans, exp: `Antes de ${m.name} está ${prev.name}.` };
      }
      if (tmpl === 4) {
        const isSacred = [1, 7, 11, 12].includes(m.num);
        return { id, cat: "historia", type: "Meses Sagrados", q: `O mês de ${m.name} faz parte dos 4 Meses Sagrados (Al-Ashhur al-Hurum)?`, opts: ["Sim, é um dos 4 meses sagrados", "Não faz parte dos 4"], ans: isSacred ? 0 : 1, exp: `Os 4 meses sagrados são Muharram (1), Rajab (7), Dhul-Qi'dah (11) e Dhul-Hijjah (12).` };
      }
      const { opts, ans } = pickOpts(HIJRI_MONTHS, (x) => x.name, m.name, r);
      return { id, cat: "historia", type: "Calendário Hijri", q: `Qual mês islâmico corresponde a esta descrição: "${m.desc}"?`, opts, ans, exp: `${m.name}: ${m.desc}.` };
    }

    if (g < 258) {
      const dk = g - 222; // 0..35
      const dIdx = dk % DUAS.length;
      const tmpl = Math.floor(dk / DUAS.length); // 0..2
      const d = DUAS[dIdx];
      if (tmpl === 0) {
        const { opts, ans } = pickOpts(DUAS, (x) => x.title, d.title, r);
        return { id, cat: "pilares", type: "Duas do Dia a Dia", q: `Em qual ocasião recitamos o Dua: "${d.tr}"?`, opts, ans, exp: `"${d.tr}" recita-se: ${d.title}.` };
      }
      if (tmpl === 1) {
        const { opts, ans } = pickOpts(DUAS, (x) => x.pt, d.pt, r);
        return { id, cat: "pilares", type: "Duas do Dia a Dia", q: `Qual é o significado do Dua feito "${d.title}"?`, opts, ans, exp: `${d.title}: "${d.pt}".` };
      }
      const { opts, ans } = pickOpts(DUAS, (x) => x.tr, d.tr, r);
      return { id, cat: "pilares", type: "Duas do Dia a Dia", q: `Qual transliteração corresponde ao Dua "${d.title}"?`, opts, ans, exp: `${d.title}: ${d.tr} (${d.ar}).` };
    }

    if (g < 290) {
      const bk = g - 258; // 0..31
      const books = Object.values(HADITH_BOOKS_META);
      const bIdx = bk % books.length;
      const tmpl = Math.floor(bk / books.length); // 0..3
      const b = books[bIdx];
      if (tmpl === 0) {
        const { opts, ans } = pickOpts(books, (x) => `${x.max} Hadiths`, `${b.max} Hadiths`, r);
        return { id, cat: "historia", type: "Coleções de Hadith", q: `Aproximadamente quantos Hadiths compõem a coleção "${b.name}" no nosso catálogo?`, opts, ans, exp: `${b.name} possui cerca de ${b.max} Hadiths catalogados.` };
      }
      if (tmpl === 1) {
        const h = HADITHS_OFFLINE[bk % HADITHS_OFFLINE.length];
        const { opts, ans } = pickOpts(HADITHS_OFFLINE, (x) => x.title, h.title, r);
        return { id, cat: "historia", type: "Ensinamento de Hadith", q: `Qual tema resume este Hadith: "${h.pt}"?`, opts, ans, exp: `${h.title} (${h.source}).` };
      }
      const h = HADITHS_OFFLINE[(bk + 3) % HADITHS_OFFLINE.length];
      const { opts, ans } = pickOpts(HADITHS_OFFLINE, (x) => x.source, h.source, r);
      return { id, cat: "historia", type: "Fontes de Hadith", q: `Em qual fonte autêntica encontramos o ensinamento sobre "${h.title}"?`, opts, ans, exp: `Fonte: ${h.source}.` };
    }

    // 290..305 (16 perguntas de Complete o Versículo / Hifz)
    const hIdx = (g - 290) % HIFZ_BATTLE_BANK.length;
    const hb = HIFZ_BATTLE_BANK[hIdx];
    const correctOpt = hb.opts[hb.ans];
    const opts = detShuffle(hb.opts, r);
    return {
      id,
      cat: "alcorao",
      type: "Complete o Ayah (Hifz)",
      q: `Complete o versículo (${hb.ref}): ${hb.start}`,
      opts,
      ans: opts.indexOf(correctOpt),
      exp: `${hb.ref}: "${hb.pt}" → continuação correta: ${correctOpt}.`
    };
  }

  function nextUnseen(cat = "infinito", excludeSet = null) {
    if (seenCount >= Q6000_TOTAL) resetSeen();

    // Tenta encontrar aleatoriamente uma pergunta ainda não vista na categoria
    for (let tries = 0; tries < 350; tries++) {
      const id = Math.floor(Math.random() * Q6000_TOTAL);
      if (isSeen(id) || (excludeSet && excludeSet.has(id))) continue;
      const q = getById(id);
      if (cat === "infinito" || q.cat === cat) {
        markSeen(id);
        return q;
      }
    }

    // Varredura garantida se restarem poucas na categoria
    const start = Math.floor(Math.random() * Q6000_TOTAL);
    for (let i = 0; i < Q6000_TOTAL; i++) {
      const id = (start + i) % Q6000_TOTAL;
      if (isSeen(id) || (excludeSet && excludeSet.has(id))) continue;
      const q = getById(id);
      if (cat === "infinito" || q.cat === cat) {
        markSeen(id);
        return q;
      }
    }

    // Se concluiu 100% daquela categoria, pega qualquer não vista
    for (let i = 0; i < Q6000_TOTAL; i++) {
      const id = (start + i) % Q6000_TOTAL;
      if (!isSeen(id) && (!excludeSet || !excludeSet.has(id))) {
        markSeen(id);
        return getById(id);
      }
    }

    resetSeen();
    const first = getById(Math.floor(Math.random() * Q6000_TOTAL));
    markSeen(first.id);
    return first;
  }

  function batchUnseen(count, cat = "infinito") {
    const used = new Set();
    const list = [];
    for (let i = 0; i < count; i++) {
      const q = nextUnseen(cat, used);
      used.add(q.id);
      list.push(q);
    }
    return list;
  }

  loadBits();
  return {
    total: Q6000_TOTAL,
    getSeenCount: () => seenCount,
    getById,
    nextUnseen,
    batchUnseen,
    resetSeen
  };
})();

window.Quiz6000 = Quiz6000;

// Conecta o Quiz Solo ao motor de 6.000 perguntas sem repetição
function pickNextQuestion() {
  state.quizCount++;
  const qObj = Quiz6000.nextUnseen(state.quizCat || "infinito");
  state.currentQuestion = qObj;

  if ($("quiz-q-cat")) $("quiz-q-cat").textContent = `${qObj.type || "Quiz"}`;
  if ($("quiz-q-num")) $("quiz-q-num").textContent = `Única ${Quiz6000.getSeenCount()} / 6.000`;
  if ($("quiz-question")) $("quiz-question").textContent = qObj.q;
  if ($("quiz-feedback")) $("quiz-feedback").classList.add("hidden");

  const optsWrap = $("quiz-options");
  if (optsWrap) {
    optsWrap.innerHTML = "";
    qObj.opts.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.className = "quiz-opt";
      btn.textContent = optText;
      btn.onclick = () => answerQuiz(idx);
      optsWrap.appendChild(btn);
    });
  }
  if (typeof renderQuizStats === "function") renderQuizStats();
}

document.addEventListener("DOMContentLoaded", () => {
  if ($("btn-next-question")) $("btn-next-question").onclick = pickNextQuestion;
  document.querySelectorAll("#quiz-categories .chip").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll("#quiz-categories .chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.quizCat = btn.dataset.cat;
      pickNextQuestion();
    };
  });
  pickNextQuestion();
});
