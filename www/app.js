// =========================================================
// AHLUL QUR'AN v2.0 • YAYZY ISLAM OFFLINE — MOTOR PRINCIPAL
// =========================================================

const state = {
  cityIndex: Number(localStorage.getItem("aq_city") || 0),
  prayedToday: {},
  masjidTimes: JSON.parse(localStorage.getItem("aq_masjid_times") || "{}"),
  prayerTimes: null,
  tasbihCount: Number(localStorage.getItem("aq_tasbih_count") || 0),
  tasbihTotal: Number(localStorage.getItem("aq_tasbih_total") || 0),
  tasbihTarget: Number(localStorage.getItem("aq_tasbih_target") || 33),
  dhikrIndex: Number(localStorage.getItem("aq_dhikr_idx") || 0),
  surahFilter: "all",
  hadithFilter: "all",
  cachedSurahs: new Set(),
  currentSurah: null,
  audio: new Audio(),
  voiceAudio: new Audio(),
  audioAyahIndex: 0,
  isPlaying: false,
  arabicSize: Number(localStorage.getItem("aq_ar_size") || 26),
  quizCat: "infinito",
  quizScore: Number(localStorage.getItem("aq_q_score") || 0),
  quizStreak: Number(localStorage.getItem("aq_q_streak") || 0),
  quizBest: Number(localStorage.getItem("aq_q_best") || 0),
  quizCount: 0,
  currentQuestion: null,
  qiblaAngle: 0
};

// ---------------- UTILITÁRIOS ----------------
const $ = (id) => document.getElementById(id);
const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;
const sinD = (d) => Math.sin(toRad(d));
const cosD = (d) => Math.cos(toRad(d));
const asinD = (x) => toDeg(Math.asin(x));
const acosD = (x) => toDeg(Math.acos(x));
const atanD = (x) => toDeg(Math.atan(x));
const atan2D = (y, x) => toDeg(Math.atan2(y, x));
const fixAngle = (a) => a - 360 * Math.floor(a / 360);
const fixHour = (h) => h - 24 * Math.floor(h / 24);

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function formatTime(hours) {
  hours = fixHour(hours + 0.5 / 60);
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// ---------------- MOTOR DE ÁUDIO PARA DUAS, HADITHS E TAJWID ----------------
function stopVoice() {
  try {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    state.voiceAudio.pause();
    state.voiceAudio.currentTime = 0;
  } catch {}
  document.querySelectorAll(".btn-audio-pill.playing").forEach((b) => b.classList.remove("playing"));
}

function speakText(text, langCode, btnEl) {
  stopVoice();
  if (btnEl) btnEl.classList.add("playing");

  const done = () => {
    if (btnEl) btnEl.classList.remove("playing");
  };

  // Se for árabe e estiver online, verifica se há voz árabe local; se não houver, usa áudio online leve
  if (langCode === "ar") {
    const voices = ("speechSynthesis" in window) ? window.speechSynthesis.getVoices() : [];
    const arVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ar"));

    if (arVoice) {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = arVoice;
      u.lang = "ar-SA";
      u.rate = 0.85;
      u.onend = done;
      u.onerror = done;
      window.speechSynthesis.speak(u);
      return;
    }

    if (navigator.onLine) {
      const q = encodeURIComponent(text.slice(0, 190));
      state.voiceAudio.src = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${q}`;
      state.voiceAudio.onended = done;
      state.voiceAudio.onerror = done;
      state.voiceAudio.play().catch(done);
      return;
    }
  }

  // Voz nativa offline do Android (excelente para Português e Árabe se instalado)
  if ("speechSynthesis" in window) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langCode === "ar" ? "ar-SA" : "pt-PT";
    u.rate = langCode === "ar" ? 0.85 : 0.95;
    u.onend = done;
    u.onerror = done;
    window.speechSynthesis.speak(u);
  } else {
    done();
  }
}

// ---------------- STATUS DE REDE ----------------
function updateNetworkBadge() {
  const el = $("net-status");
  if (navigator.onLine) {
    el.textContent = "Online";
    el.classList.remove("offline");
  } else {
    el.textContent = "Offline";
    el.classList.add("offline");
  }
}
window.addEventListener("online", updateNetworkBadge);
window.addEventListener("offline", updateNetworkBadge);

// ---------------- DATA HIJRI OFFLINE ----------------
function getCurrentHijriMonthNumber() {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic", { month: "numeric" }).formatToParts(new Date());
    const m = parts.find((p) => p.type === "month");
    return m ? Number(m.value) : 0;
  } catch {
    return 0;
  }
}

function renderDates() {
  const now = new Date();
  $("today-gregorian").textContent = now.toLocaleDateString("pt-PT", {
    day: "numeric", month: "short", year: "numeric"
  });
  try {
    const hijri = new Intl.DateTimeFormat("pt-PT-u-ca-islamic", {
      day: "numeric", month: "long", year: "numeric"
    }).format(now);
    $("header-hijri").textContent = hijri;
    if ($("cal-hijri-today")) $("cal-hijri-today").textContent = `Hoje: ${hijri}`;
  } catch {
    $("header-hijri").textContent = "Yayzy Islam Offline";
  }
}

// ---------------- CÁLCULO DAS 5 ORAÇÕES + HORÁRIO DO MASJID ----------------
function computePrayerTimes(date, lat, lng, tz) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  let Y = y, M = m;
  if (M <= 2) { Y -= 1; M += 12; }
  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const jd = Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + d + B - 1524.5 - lng / 360;

  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sinD(g) + 0.02 * sinD(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = atan2D(cosD(e) * sinD(L), cosD(L)) / 15;
  const decl = asinD(sinD(e) * sinD(L));
  const eqt = q / 15 - fixHour(RA);
  const midDay = 12 + tz - lng / 15 - eqt;

  const sunDepression = (angle, dir) => {
    const cosH = (-sinD(angle) - sinD(lat) * sinD(decl)) / (cosD(lat) * cosD(decl));
    if (cosH > 1 || cosH < -1) return midDay;
    const T = acosD(cosH) / 15;
    return midDay + (dir === "ccw" ? -T : T);
  };

  const asrAlt = atanD(1 / (1 + Math.tan(toRad(Math.abs(lat - decl)))));
  const cosHAsr = (sinD(asrAlt) - sinD(lat) * sinD(decl)) / (cosD(lat) * cosD(decl));
  const asrTime = midDay + acosD(Math.min(1, Math.max(-1, cosHAsr))) / 15;

  return [
    { id: "fajr", name: "Fajr (Alvorada)", icon: "✨", hours: sunDepression(18, "ccw") },
    { id: "dhuhr", name: "Dhuhr (Meio-dia)", icon: "☀️", hours: midDay + 0.03 },
    { id: "asr", name: "Asr (Tarde)", icon: "⛅", hours: asrTime },
    { id: "maghrib", name: "Maghrib (Pôr do sol)", icon: "🌅", hours: sunDepression(0.833, "cw") },
    { id: "isha", name: "Isha (Noite)", icon: "🌙", hours: sunDepression(17, "cw") }
  ];
}

function loadPrayedToday() {
  state.prayedToday = JSON.parse(localStorage.getItem("aq_prayed_" + todayKey()) || "{}");
}
function savePrayedToday() {
  localStorage.setItem("aq_prayed_" + todayKey(), JSON.stringify(state.prayedToday));
}

function renderPrayers() {
  const city = CITIES[state.cityIndex] || CITIES[0];
  const times = computePrayerTimes(new Date(), city.lat, city.lng, city.tz);
  state.prayerTimes = times;

  const now = new Date();
  const nowHours = now.getHours() + now.getMinutes() / 60;

  let next = times.find((p) => p.hours > nowHours);
  let diffHours = 0;
  if (next) diffHours = next.hours - nowHours;
  else {
    next = times[0];
    diffHours = 24 - nowHours + next.hours;
  }

  $("next-prayer-name").textContent = next.name.split(" ")[0];
  $("next-prayer-time").textContent = formatTime(next.hours);
  const rh = Math.floor(diffHours);
  const rm = Math.floor((diffHours - rh) * 60);
  $("next-prayer-countdown").textContent = `Em ${rh}h ${rm}m`;

  const list = $("prayer-list");
  list.innerHTML = "";
  let doneCount = 0;

  times.forEach((p) => {
    const isDone = Boolean(state.prayedToday[p.id]);
    if (isDone) doneCount++;
    const savedMasjid = state.masjidTimes[p.id] || "";

    const row = document.createElement("div");
    row.className = `prayer-row ${isDone ? "done" : ""} ${next.id === p.id ? "next" : ""}`;
    row.innerHTML = `
      <div class="prayer-top">
        <div class="prayer-left">
          <div class="check-circle">${isDone ? "✓" : ""}</div>
          <strong>${p.icon} ${p.name}</strong>
        </div>
        <span class="muted">${isDone ? "Orada ✓" : "Tocar p/ marcar"}</span>
      </div>
      <div class="prayer-times-cols">
        <div class="time-box">
          <small>Hora de Entrada</small>
          <strong>${formatTime(p.hours)}</strong>
        </div>
        <div class="time-box" style="align-items:flex-end">
          <small>🕌 Exata (Masjid)</small>
          <div class="masjid-input-wrap">
            <input type="time" class="masjid-time-input" value="${savedMasjid}" aria-label="Horário do Masjid para ${p.name}" />
          </div>
        </div>
      </div>
    `;

    row.querySelector(".prayer-top").onclick = () => {
      state.prayedToday[p.id] = !state.prayedToday[p.id];
      savePrayedToday();
      renderPrayers();
    };

    const timeInput = row.querySelector(".masjid-time-input");
    timeInput.onchange = (e) => {
      state.masjidTimes[p.id] = e.target.value;
      localStorage.setItem("aq_masjid_times", JSON.stringify(state.masjidTimes));
    };

    list.appendChild(row);
  });

  $("prayed-count").textContent = `${doneCount}/5`;
  $("prayer-ring").style.strokeDashoffset = 264 - (264 * doneCount) / 5;
}

// ---------------- LEMBRETE DIÁRIO ----------------
function renderDailyReminder() {
  const item = DAILY_REMINDERS[new Date().getDate() % DAILY_REMINDERS.length];
  $("daily-arabic").textContent = item.ar;
  $("daily-text").textContent = `"${item.pt}"`;
  $("daily-ref").textContent = item.ref;
  $("btn-share-daily").onclick = () => {
    const txt = `☪ *Ahlul Qur'an — Yayzy Islam Offline*\n\n${item.ar}\n"${item.pt}"\n(${item.ref})`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
  };
}

// ---------------- SEPARAÇÃO DE TA'AWUDH E TASMIYAH NO ALCORÃO ----------------
function cleanLeadingBasmalaAr(arText, surahNum) {
  if (!arText || surahNum === 1 || surahNum === 9) return arText;
  return arText
    .replace(/^\uFEFF?\s*بِسْمِ\s+[ٱا]للَّهِ\s+[ٱا]لرَّحْمَٰنِ\s+[ٱا]لرَّحِيمِ\s*/u, "")
    .replace(/^\uFEFF?\s*بِسْمِ\s+اللَّهِ\s+الرَّحْمَٰنِ\s+الرَّحِيمِ\s*/u, "")
    .trim();
}

function cleanLeadingBasmalaTr(trText, surahNum) {
  if (!trText || surahNum === 1 || surahNum === 9) return trText;
  return trText.replace(/^bismi?\s+all?ahi\s+a?l?-?r+ahm[aā]ni\s+a?l?-?r+ah[iī]mi?\s*/i, "").trim();
}

function renderOpeningBanner(surahNum) {
  const box = $("reader-opening-box");
  box.classList.remove("hidden");

  if (surahNum === 1) {
    // Al-Fatiha: Ta'awudh + Tasmiyah claramente separados na abertura
    box.innerHTML = `
      <div class="opening-part">
        <span class="opening-label">Ta'awudh • Pedido de Refúgio</span>
        <div class="opening-ar">أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ</div>
        <div class="opening-tr">A'udhu billahi minash-shaytanir-rajim</div>
        <div class="opening-pt">Refugio-me em Allah contra Satanás, o maldito.</div>
      </div>
      <div class="opening-part">
        <span class="opening-label">Tasmiyah • Abertura (Versículo 1:1)</span>
        <div class="opening-ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
        <div class="opening-tr">Bismillahir-Rahmanir-Rahim</div>
        <div class="opening-pt">Em nome de Allah, o Clemente, o Misericordioso.</div>
      </div>
    `;
  } else if (surahNum === 9) {
    // At-Tawba: única surata sem Tasmiyah
    box.innerHTML = `
      <div class="opening-part">
        <span class="opening-label">Ta'awudh • Surata At-Tawba (Sem Tasmiyah)</span>
        <div class="opening-ar">أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ</div>
        <div class="opening-pt">Nota: At-Tawba é a única surata do Alcorão que não inicia com Bismillah.</div>
      </div>
    `;
  } else {
    // Demais suratas: somente Tasmiyah separada acima do versículo 1
    box.innerHTML = `
      <div class="opening-part">
        <span class="opening-label">Tasmiyah • Início da Surata</span>
        <div class="opening-ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
        <div class="opening-tr">Bismillahir-Rahmanir-Rahim</div>
        <div class="opening-pt">Em nome de Allah, o Clemente, o Misericordioso.</div>
      </div>
    `;
  }
}

// ---------------- INDEXEDDB PARA CACHE OFFLINE DAS SURATAS ----------------
function openQuranDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("ahlul_quran_db", 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("surahs")) db.createObjectStore("surahs", { keyPath: "number" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getCachedSurah(num) {
  const db = await openQuranDB();
  return new Promise((resolve) => {
    const req = db.transaction("surahs", "readonly").objectStore("surahs").get(num);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

async function saveSurahToCache(surahData) {
  const db = await openQuranDB();
  return new Promise((resolve) => {
    const tx = db.transaction("surahs", "readwrite");
    tx.objectStore("surahs").put(surahData);
    tx.oncomplete = () => {
      state.cachedSurahs.add(surahData.number);
      updateCachedCounter();
      resolve();
    };
  });
}

async function loadCachedKeys() {
  const db = await openQuranDB();
  return new Promise((resolve) => {
    const req = db.transaction("surahs", "readonly").objectStore("surahs").getAllKeys();
    req.onsuccess = () => {
      state.cachedSurahs = new Set(req.result || []);
      updateCachedCounter();
      renderSurahList();
      resolve();
    };
    req.onerror = () => resolve();
  });
}

function updateCachedCounter() {
  $("cached-counter").textContent = `${state.cachedSurahs.size}/114 suratas salvas offline`;
}

// ---------------- LISTA E LEITOR DAS 114 SURATAS ----------------
function renderSurahList() {
  const query = $("surah-search").value.trim().toLowerCase();
  const list = $("surah-list");
  list.innerHTML = "";

  const filtered = SURAHS.filter((s) => {
    const [num, name, ar, pt, ayahs, rev] = s;
    if (state.surahFilter === "cached" && !state.cachedSurahs.has(num)) return false;
    if ((state.surahFilter === "Meca" || state.surahFilter === "Medina") && rev !== state.surahFilter) return false;
    if (!query) return true;
    return String(num) === query || name.toLowerCase().includes(query) || pt.toLowerCase().includes(query) || ar.includes(query);
  });

  if (filtered.length === 0) {
    list.innerHTML = `<div class="reader-status">Nenhuma surata encontrada.</div>`;
    return;
  }

  filtered.forEach((s) => {
    const [num, name, ar, pt, ayahs, rev] = s;
    const isSaved = state.cachedSurahs.has(num);
    const div = document.createElement("div");
    div.className = "surah-item";
    div.innerHTML = `
      <div class="surah-left">
        <div class="surah-num">${num}</div>
        <div>
          <div class="surah-name">${name}</div>
          <div class="surah-sub">${pt} • ${ayahs} versículos • ${rev}</div>
        </div>
      </div>
      <div class="surah-right">
        <span class="surah-ar">${ar}</span>
        ${isSaved ? '<span class="saved-dot">✓ Offline</span>' : '<span class="muted">Online</span>'}
      </div>
    `;
    div.onclick = () => openSurah(s);
    list.appendChild(div);
  });
}

async function openSurah(surahMeta) {
  const [num, name, ar, pt, ayahs, rev] = surahMeta;
  stopAudio();

  $("quran-list-view").classList.add("hidden");
  $("quran-reader-view").classList.remove("hidden");
  $("reader-surah-name").textContent = `${num}. ${name} (${pt})`;
  $("reader-surah-meta").textContent = `${ayahs} versículos • ${rev}`;
  $("ayah-container").innerHTML = "";
  $("reader-tafsir-box").classList.add("hidden");

  renderOpeningBanner(num);

  // Configurar Tafsir da Surata
  $("reader-tafsir-btn").onclick = async () => {
    const tBox = $("reader-tafsir-box");
    if (!tBox.classList.contains("hidden")) {
      tBox.classList.add("hidden");
      return;
    }
    tBox.classList.remove("hidden");
    if (TAFSIR_DATA[num]) {
      tBox.innerHTML = `<strong>📚 ${TAFSIR_DATA[num].title}</strong><br/><p style="margin-top:6px">${TAFSIR_DATA[num].body}</p>`;
    } else {
      tBox.innerHTML = `<strong>📚 ${num}. ${name} (${pt})</strong><br/><p style="margin-top:6px">Surata revelada em <strong>${rev}</strong> com <strong>${ayahs} versículos</strong>. Carregando Tafsir Muyassar online...</p>`;
      if (navigator.onLine) {
        try {
          const res = await fetch(`https://api.alquran.cloud/v1/surah/${num}/ar.muyassar`);
          const j = await res.json();
          if (j.code === 200 && j.data?.ayahs) {
            const sample = j.data.ayahs.slice(0, 3).map((a) => `(${a.numberInSurah}) ${a.text}`).join("<br/><br/>");
            tBox.innerHTML = `<strong>📚 Tafsir Al-Muyassar • ${name}</strong><div class="dua-ar" style="font-size:17px;margin-top:8px">${sample}</div><span class="muted">Primeiros versículos comentados (Tafsir Al-Muyassar)</span>`;
          }
        } catch {}
      }
    }
  };

  const statusEl = $("reader-status");
  statusEl.classList.remove("hidden");

  const cached = await getCachedSurah(num);
  if (cached) {
    statusEl.classList.add("hidden");
    state.currentSurah = cached;
    renderAyahs(cached);
    return;
  }

  if (!navigator.onLine) {
    statusEl.innerHTML = `<strong>Sem conexão com a internet</strong><br/><br/>Abra esta surata uma única vez com internet para salvá-la automaticamente offline.`;
    return;
  }

  statusEl.textContent = "Carregando surata (árabe, transliteração, tradução PT e áudio)...";
  try {
    const url = `https://api.alquran.cloud/v1/surah/${num}/editions/quran-uthmani,en.transliteration,pt.elhayek,ar.alafasy`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.code !== 200 || !json.data) throw new Error("API error");

    const [edAr, edTr, edPt, edAudio] = json.data;
    const merged = {
      number: num,
      name,
      ayahs: edAr.ayahs.map((a, i) => ({
        numInSurah: a.numberInSurah,
        ar: i === 0 ? cleanLeadingBasmalaAr(a.text, num) : a.text,
        tr: i === 0 ? cleanLeadingBasmalaTr(edTr.ayahs[i]?.text || "", num) : (edTr.ayahs[i]?.text || ""),
        pt: edPt.ayahs[i]?.text || "",
        audio: edAudio.ayahs[i]?.audio || ""
      }))
    };

    await saveSurahToCache(merged);
    statusEl.classList.add("hidden");
    state.currentSurah = merged;
    renderAyahs(merged);
    renderSurahList();
  } catch {
    statusEl.innerHTML = "Não foi possível carregar agora. Verifique sua conexão e tente novamente.";
  }
}

function renderAyahs(surahData) {
  const container = $("ayah-container");
  container.innerHTML = "";
  document.documentElement.style.setProperty("--arabic-size", `${state.arabicSize}px`);

  surahData.ayahs.forEach((a, index) => {
    // Em Al-Fatiha, a Tasmiyah (1:1) já está destacada e separada no cartão superior; evitamos duplicar colado
    if (surahData.number === 1 && a.numInSurah === 1) return;

    const cleanAr = index === 0 ? cleanLeadingBasmalaAr(a.ar, surahData.number) : a.ar;
    const cleanTr = index === 0 ? cleanLeadingBasmalaTr(a.tr, surahData.number) : a.tr;

    const card = document.createElement("div");
    card.className = "ayah-card";
    card.id = `ayah-card-${index}`;
    card.innerHTML = `
      <div class="ayah-head">
        <span>Versículo ${surahData.number}:${a.numInSurah}</span>
        <button class="btn-mini" data-play-idx="${index}">🔊 Ouvir</button>
      </div>
      <div class="ayah-ar">${cleanAr}</div>
      <div class="ayah-tr">${cleanTr}</div>
      <div class="ayah-pt">${a.pt}</div>
    `;
    card.querySelector("[data-play-idx]").onclick = () => playAyahAt(index);
    container.appendChild(card);
  });

  state.audioAyahIndex = 0;
  $("audio-label").textContent = `${surahData.name} • Mishary Alafasy`;
  $("audio-sub").textContent = "Toque em ▶ para recitar versículo por versículo";
}

function playAyahAt(index) {
  if (!state.currentSurah || !state.currentSurah.ayahs[index]) return;
  if (!navigator.onLine) {
    $("audio-sub").textContent = "Áudio requer conexão com a internet";
    return;
  }
  const ayah = state.currentSurah.ayahs[index];
  if (!ayah.audio) return;

  state.audioAyahIndex = index;
  state.audio.src = ayah.audio;
  state.audio.play().then(() => {
    state.isPlaying = true;
    $("btn-audio-toggle").textContent = "⏸";
    $("audio-sub").textContent = `Recitando versículo ${ayah.numInSurah} de ${state.currentSurah.ayahs.length}`;
    document.querySelectorAll(".ayah-card").forEach((c) => c.classList.remove("playing"));
    const el = $(`ayah-card-${index}`);
    if (el) {
      el.classList.add("playing");
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }).catch(() => {
    $("audio-sub").textContent = "Erro ao reproduzir áudio";
  });
}

function stopAudio() {
  state.audio.pause();
  state.isPlaying = false;
  $("btn-audio-toggle").textContent = "▶";
}

state.audio.addEventListener("ended", () => {
  if (state.currentSurah && state.audioAyahIndex + 1 < state.currentSurah.ayahs.length) {
    playAyahAt(state.audioAyahIndex + 1);
  } else {
    stopAudio();
  }
});

// ---------------- TASBIH DIGITAL ----------------
function renderTasbih() {
  const d = DHIKRS[state.dhikrIndex] || DHIKRS[0];
  $("dhikr-ar").textContent = d.ar;
  $("dhikr-tr").textContent = d.tr;
  $("dhikr-pt").textContent = d.pt;
  $("tasbih-count").textContent = state.tasbihCount;
  $("tasbih-target").textContent = state.tasbihTarget === 0 ? "/ ∞" : `/ ${state.tasbihTarget}`;
  $("tasbih-total").textContent = state.tasbihTotal;
}

function tapTasbih() {
  state.tasbihCount++;
  state.tasbihTotal++;
  if (state.tasbihTarget > 0 && state.tasbihCount > state.tasbihTarget) state.tasbihCount = 1;
  if (navigator.vibrate) {
    navigator.vibrate(state.tasbihTarget > 0 && state.tasbihCount === state.tasbihTarget ? [40, 40, 60] : 18);
  }
  localStorage.setItem("aq_tasbih_count", state.tasbihCount);
  localStorage.setItem("aq_tasbih_total", state.tasbihTotal);
  renderTasbih();

  const beads = $("tasbih-beads");
  beads.style.transform = "translateX(-8px)";
  setTimeout(() => (beads.style.transform = "translateX(0)"), 110);
}

// ---------------- BÚSSOLA QIBLA ----------------
function calcQibla(lat, lng) {
  const dLng = toRad(39.826206 - lng);
  const lat1 = toRad(lat);
  const lat2 = toRad(21.422487);
  return (toDeg(Math.atan2(Math.sin(dLng), Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(dLng))) + 360) % 360;
}

function updateQiblaAngle() {
  const city = CITIES[state.cityIndex] || CITIES[0];
  state.qiblaAngle = Math.round(calcQibla(city.lat, city.lng));
  $("qibla-angle-text").textContent = `Qibla: ${state.qiblaAngle}° (${city.name.split(",")[0]})`;
  $("qibla-marker").style.transform = `translate(-50%, -50%) rotate(${state.qiblaAngle}deg) translateY(-86px) rotate(${-state.qiblaAngle}deg)`;
}

function handleOrientation(e) {
  let heading = null;
  if (typeof e.webkitCompassHeading === "number") heading = e.webkitCompassHeading;
  else if (typeof e.alpha === "number") heading = 360 - e.alpha;
  if (heading === null) return;

  $("compass-dial").style.transform = `rotate(${-heading}deg)`;
  const diff = Math.abs(((heading - state.qiblaAngle + 540) % 360) - 180);
  if (diff <= 10) {
    $("qibla-status").textContent = "🕋 Você está voltado para Meca!";
    $("qibla-status").style.color = "#34d399";
  } else {
    $("qibla-status").textContent = `Gire o celular até alinhar 🕋 com a seta verde (atual: ${Math.round(heading)}°)`;
    $("qibla-status").style.color = "#8fb8ac";
  }
}

function enableCompass() {
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    DeviceOrientationEvent.requestPermission().then((res) => {
      if (res === "granted") {
        window.addEventListener("deviceorientation", handleOrientation, true);
        $("btn-enable-compass").textContent = "Bússola Ativa ✓";
      }
    });
  } else {
    window.addEventListener("deviceorientationabsolute", handleOrientation, true);
    window.addEventListener("deviceorientation", handleOrientation, true);
    $("btn-enable-compass").textContent = "Bússola Ativa ✓";
    $("qibla-status").textContent = "Mova o celular em formato de '8' para calibrar o sensor.";
  }
}

// ---------------- QUIZ ISLÂMICO INFINITO SEM LIMITES ----------------
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateDynamicSurahQuestion() {
  const s = SURAHS[Math.floor(Math.random() * SURAHS.length)];
  const [num, name, ar, pt, ayahs, rev] = s;
  const type = Math.floor(Math.random() * 4);

  const pickWrongs = (getter, target) => {
    const set = new Set([target]);
    while (set.size < 4) set.add(getter(SURAHS[Math.floor(Math.random() * SURAHS.length)]));
    return shuffle([...set]);
  };

  if (type === 0) {
    const opts = pickWrongs((x) => x[3], pt);
    return { cat: "alcorao", q: `Qual é o significado em português da Surata "${name}" (${ar})?`, opts, ans: opts.indexOf(pt), exp: `A Surata ${num} (${name}) significa "${pt}" e possui ${ayahs} versículos.` };
  }
  if (type === 1) {
    const opts = pickWrongs((x) => `${x[4]} versículos`, `${ayahs} versículos`);
    return { cat: "alcorao", q: `Quantos versículos (Ayat) tem a Surata ${name} (${pt})?`, opts, ans: opts.indexOf(`${ayahs} versículos`), exp: `A Surata ${name} (nº ${num}) foi revelada em ${rev} e possui ${ayahs} versículos.` };
  }
  if (type === 2) {
    const opts = pickWrongs((x) => x[1], name);
    return { cat: "alcorao", q: `Qual surata ocupa a posição número ${num} no Sagrado Alcorão?`, opts, ans: opts.indexOf(name), exp: `A Surata nº ${num} é ${name} (${ar}), que significa "${pt}".` };
  }
  return { cat: "alcorao", q: `Onde foi revelada a Surata ${name} (${pt})?`, opts: ["Meca", "Medina"], ans: rev === "Meca" ? 0 : 1, exp: `A Surata ${name} (nº ${num}) é classificada como revelação de ${rev}.` };
}

function pickNextQuestion() {
  state.quizCount++;
  const cat = state.quizCat;
  const pool = cat === "infinito" ? QUIZ_BANK : QUIZ_BANK.filter((q) => q.cat === cat);
  const useDynamic = (cat === "infinito" && Math.random() < 0.4) || (cat === "alcorao" && Math.random() < 0.55);

  let qObj;
  if (useDynamic) {
    qObj = generateDynamicSurahQuestion();
  } else {
    const raw = pool[Math.floor(Math.random() * pool.length)];
    const correctText = raw.opts[raw.ans];
    const shuffledOpts = shuffle(raw.opts);
    qObj = { ...raw, opts: shuffledOpts, ans: shuffledOpts.indexOf(correctText) };
  }

  state.currentQuestion = qObj;
  renderQuestion();
}

function renderQuestion() {
  const q = state.currentQuestion;
  const catNames = { pilares: "5 Pilares", profetas: "Profetas", alcorao: "Alcorão", historia: "História & Ramadão" };
  $("quiz-q-cat").textContent = catNames[q.cat] || "Modo Infinito";
  $("quiz-q-num").textContent = `Pergunta #${state.quizCount}`;
  $("quiz-question").textContent = q.q;
  $("quiz-feedback").classList.add("hidden");

  const optsWrap = $("quiz-options");
  optsWrap.innerHTML = "";
  q.opts.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.className = "quiz-opt";
    btn.textContent = optText;
    btn.onclick = () => answerQuiz(idx);
    optsWrap.appendChild(btn);
  });
  renderQuizStats();
}

function answerQuiz(selectedIdx) {
  const q = state.currentQuestion;
  document.querySelectorAll(".quiz-opt").forEach((b, i) => {
    b.disabled = true;
    if (i === q.ans) b.classList.add("correct");
    else if (i === selectedIdx) b.classList.add("wrong");
  });

  if (selectedIdx === q.ans) {
    state.quizScore++;
    state.quizStreak++;
    if (state.quizStreak > state.quizBest) state.quizBest = state.quizStreak;
    $("quiz-fb-title").textContent = "✅ MashaAllah! Resposta correta!";
    $("quiz-fb-title").style.color = "#34d399";
  } else {
    state.quizStreak = 0;
    $("quiz-fb-title").textContent = `❌ Quase! A resposta certa é: ${q.opts[q.ans]}`;
    $("quiz-fb-title").style.color = "#fca5a5";
  }

  localStorage.setItem("aq_q_score", state.quizScore);
  localStorage.setItem("aq_q_streak", state.quizStreak);
  localStorage.setItem("aq_q_best", state.quizBest);
  $("quiz-fb-text").textContent = q.exp;
  $("quiz-feedback").classList.remove("hidden");
  renderQuizStats();
}

function renderQuizStats() {
  $("quiz-score").textContent = state.quizScore;
  $("quiz-streak").textContent = `${state.quizStreak} 🔥`;
  $("quiz-best").textContent = `${state.quizBest} 🏆`;
}

// ---------------- BIBLIOTECA ISLÂMICA COMPLETA ----------------
function renderDuasAndStories() {
  const dList = $("duas-list");
  dList.innerHTML = "";
  DUAS.forEach((d) => {
    const card = document.createElement("div");
    card.className = "dua-card";
    card.innerHTML = `
      <div class="card-header" style="margin-bottom:4px">
        <strong>${d.title}</strong>
        <span class="badge-soft">${d.cat}</span>
      </div>
      <div class="dua-ar">${d.ar}</div>
      <div class="muted" style="font-style:italic;margin-bottom:6px">${d.tr}</div>
      <p style="font-size:13px;line-height:1.5">${d.pt}</p>
      <div class="dua-actions">
        <button class="btn-audio-pill btn-play-ar">🔊 Ouvir Árabe</button>
        <button class="btn-audio-pill btn-play-pt">🎧 Ouvir Português</button>
      </div>
    `;
    const btnAr = card.querySelector(".btn-play-ar");
    const btnPt = card.querySelector(".btn-play-pt");
    btnAr.onclick = () => speakText(d.ar, "ar", btnAr);
    btnPt.onclick = () => speakText(`${d.title}. ${d.pt}`, "pt", btnPt);
    dList.appendChild(card);
  });

  const sList = $("stories-list");
  sList.innerHTML = "";
  STORIES.forEach((st) => {
    const card = document.createElement("div");
    card.className = "story-card";
    card.innerHTML = `<div><strong>${st.title}</strong><p>${st.summary}</p></div><span>→</span>`;
    card.onclick = () => {
      $("modal-story-title").textContent = st.title;
      $("modal-story-body").textContent = st.body;
      $("story-modal").classList.remove("hidden");
    };
    sList.appendChild(card);
  });
}

function renderHadiths() {
  const list = $("hadith-list");
  list.innerHTML = "";
  const items = state.hadithFilter === "all" ? HADITHS : HADITHS.filter((h) => h.cat === state.hadithFilter);

  items.forEach((h) => {
    const card = document.createElement("div");
    card.className = "dua-card";
    card.innerHTML = `
      <strong>📜 ${h.title}</strong>
      <div class="dua-ar">${h.ar}</div>
      <p style="font-size:13px;line-height:1.55;margin-bottom:8px">"${h.pt}"</p>
      <div class="muted" style="margin-bottom:8px">${h.source}</div>
      <div class="dua-actions">
        <button class="btn-audio-pill btn-h-pt">🎧 Ouvir</button>
        <button class="btn-mini btn-h-share">📲 Compartilhar</button>
      </div>
    `;
    const btnPt = card.querySelector(".btn-h-pt");
    btnPt.onclick = () => speakText(`${h.title}. ${h.pt}`, "pt", btnPt);
    card.querySelector(".btn-h-share").onclick = () => {
      const txt = `📜 *Hadith Autêntico — Ahlul Qur'an*\n\n${h.ar}\n"${h.pt}"\n— ${h.source}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
    };
    list.appendChild(card);
  });
}

function renderTajwid() {
  const list = $("tajwid-list");
  list.innerHTML = "";
  TAJWID_LESSONS.forEach((l) => {
    const card = document.createElement("div");
    card.className = "dua-card";
    card.innerHTML = `
      <span class="badge-gold">${l.num}</span>
      <h4 style="margin:8px 0 6px;font-size:15px">${l.title}</h4>
      <p style="font-size:13px;line-height:1.55;white-space:pre-line;color:#d1fae5">${l.desc}</p>
      <div class="tajwid-example">
        <div class="dua-ar" style="margin:2px 0 6px;font-size:20px">${l.exampleAr}</div>
        <div class="muted">${l.exampleTr}</div>
      </div>
      <div class="dua-actions">
        <button class="btn-audio-pill btn-tj-ar">🔊 Ouvir Exemplo</button>
      </div>
    `;
    const btn = card.querySelector(".btn-tj-ar");
    btn.onclick = () => speakText(l.exampleAr.replace(/\(.*?\)|•/g, " "), "ar", btn);
    list.appendChild(card);
  });
}

function renderTafsirLibrary() {
  const list = $("tafsir-list");
  list.innerHTML = "";
  Object.entries(TAFSIR_DATA).forEach(([surahNum, t]) => {
    const card = document.createElement("div");
    card.className = "dua-card";
    card.innerHTML = `
      <strong>📚 ${t.title}</strong>
      <p class="muted" style="margin:4px 0 8px">${t.summary}</p>
      <p style="font-size:13px;line-height:1.6;color:#d1fae5">${t.body}</p>
    `;
    list.appendChild(card);
  });
}

function renderHijriAndFasting() {
  const currentMonth = getCurrentHijriMonthNumber();
  const mGrid = $("hijri-months-grid");
  mGrid.innerHTML = "";
  HIJRI_MONTHS.forEach((m) => {
    const div = document.createElement("div");
    div.className = `month-box ${m.num === currentMonth ? "current" : ""}`;
    div.innerHTML = `
      <strong>${m.num}. ${m.name} ${m.num === currentMonth ? "★" : ""}</strong>
      <span>${m.desc}</span>
    `;
    mGrid.appendChild(div);
  });

  const dList = $("hijri-dates-list");
  dList.innerHTML = "";
  HIJRI_DATES.forEach((d) => {
    const card = document.createElement("div");
    card.className = "dua-card";
    card.innerHTML = `
      <span class="badge-gold">${d.date}</span>
      <h4 style="margin:6px 0 4px;font-size:14px">${d.title}</h4>
      <p class="muted" style="line-height:1.5">${d.desc}</p>
    `;
    dList.appendChild(card);
  });

  const rList = $("ramadan-guide");
  rList.innerHTML = "";
  RAMADAN_ARAFAH.forEach((r) => {
    const card = document.createElement("div");
    card.className = "dua-card";
    card.innerHTML = `
      <span class="badge-soft">${r.badge}</span>
      <h4 style="margin:6px 0 6px;font-size:15px">${r.title}</h4>
      <p style="font-size:13px;line-height:1.6;white-space:pre-line;color:#d1fae5">${r.desc}</p>
    `;
    rList.appendChild(card);
  });

  const fList = $("fasting-list");
  fList.innerHTML = "";
  VOLUNTARY_FASTING.forEach((f) => {
    const card = document.createElement("div");
    card.className = "dua-card";
    card.innerHTML = `
      <div class="card-header" style="margin-bottom:4px">
        <strong style="font-size:14px">${f.title}</strong>
        <span class="badge-soft">${f.badge}</span>
      </div>
      <p class="muted" style="line-height:1.5">${f.desc}</p>
    `;
    fList.appendChild(card);
  });
}

async function loadOnlineHub() {
  const box = $("online-hub-content");
  if (!navigator.onLine) {
    box.innerHTML = `<p class="muted">Você está offline. Conecte-se para ouvir um versículo aleatório recitado.</p>`;
    return;
  }
  box.innerHTML = `<p class="muted">Buscando inspiração online...</p>`;
  try {
    const randomAyah = Math.floor(Math.random() * 6236) + 1;
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${randomAyah}/editions/quran-uthmani,pt.elhayek,ar.alafasy`);
    const json = await res.json();
    if (json.code !== 200) throw new Error("fail");
    const [ar, pt, au] = json.data;
    box.innerHTML = `
      <div class="online-item">
        <span class="badge-soft">${ar.surah.englishName} (${ar.surah.number}:${ar.numberInSurah})</span>
        <div class="dua-ar" style="margin-top:8px">${ar.text}</div>
        <p style="font-size:13px;line-height:1.5;margin:8px 0">${pt.text}</p>
        <audio controls style="width:100%;height:36px;margin-top:6px" src="${au.audio}"></audio>
      </div>
    `;
  } catch {
    box.innerHTML = `<p class="muted">Não foi possível conectar agora. Tente novamente.</p>`;
  }
}

// ---------------- INICIALIZAÇÃO ----------------
function init() {
  updateNetworkBadge();
  renderDates();
  loadPrayedToday();

  const citySel = $("city-select");
  CITIES.forEach((c, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = c.name;
    citySel.appendChild(opt);
  });
  citySel.value = state.cityIndex;
  citySel.onchange = () => {
    state.cityIndex = Number(citySel.value);
    localStorage.setItem("aq_city", state.cityIndex);
    renderPrayers();
    updateQiblaAngle();
  };

  const dhikrSel = $("dhikr-select");
  DHIKRS.forEach((d, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${d.tr} — ${d.pt}`;
    dhikrSel.appendChild(opt);
  });
  dhikrSel.value = state.dhikrIndex;
  dhikrSel.onchange = () => {
    state.dhikrIndex = Number(dhikrSel.value);
    localStorage.setItem("aq_dhikr_idx", state.dhikrIndex);
    state.tasbihCount = 0;
    renderTasbih();
  };

  $("btn-mark-all").onclick = () => {
    ["fajr", "dhuhr", "asr", "maghrib", "isha"].forEach((id) => (state.prayedToday[id] = true));
    savePrayedToday();
    renderPrayers();
  };

  $("surah-search").oninput = renderSurahList;
  document.querySelectorAll("#tab-quran .chip").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll("#tab-quran .chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.surahFilter = btn.dataset.filter;
      renderSurahList();
    };
  });

  $("btn-back-surahs").onclick = () => {
    stopAudio();
    $("quran-reader-view").classList.add("hidden");
    $("quran-list-view").classList.remove("hidden");
  };

  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".theme-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      $("ayah-container").className = `ayah-container theme-${btn.dataset.theme}`;
    };
  });

  $("btn-font-plus").onclick = () => {
    state.arabicSize = Math.min(40, state.arabicSize + 2);
    localStorage.setItem("aq_ar_size", state.arabicSize);
    document.documentElement.style.setProperty("--arabic-size", `${state.arabicSize}px`);
  };
  $("btn-font-minus").onclick = () => {
    state.arabicSize = Math.max(18, state.arabicSize - 2);
    localStorage.setItem("aq_ar_size", state.arabicSize);
    document.documentElement.style.setProperty("--arabic-size", `${state.arabicSize}px`);
  };

  $("btn-audio-toggle").onclick = () => {
    if (state.isPlaying) stopAudio();
    else playAyahAt(state.audioAyahIndex);
  };
  $("btn-audio-next").onclick = () => playAyahAt(state.audioAyahIndex + 1);
  $("btn-audio-prev").onclick = () => playAyahAt(Math.max(0, state.audioAyahIndex - 1));

  // Tasbih & Qibla
  $("tasbih-tap-area").onclick = tapTasbih;
  $("btn-tasbih-reset").onclick = () => {
    state.tasbihCount = 0;
    localStorage.setItem("aq_tasbih_count", 0);
    renderTasbih();
  };
  document.querySelectorAll(".target-chips .chip").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".target-chips .chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.tasbihTarget = Number(btn.dataset.target);
      localStorage.setItem("aq_tasbih_target", state.tasbihTarget);
      renderTasbih();
    };
  });
  document.querySelectorAll(".subtab-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".subtab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".subtab-view").forEach((v) => v.classList.remove("active"));
      btn.classList.add("active");
      $(`sub-${btn.dataset.sub}`).classList.add("active");
    };
  });
  $("btn-enable-compass").onclick = enableCompass;
  document.querySelectorAll(".compass-styles .chip").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".compass-styles .chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      $("compass-stage").className = `compass-stage ${btn.dataset.cstyle}`;
    };
  });

  // Quiz
  document.querySelectorAll("#quiz-categories .chip").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll("#quiz-categories .chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.quizCat = btn.dataset.cat;
      pickNextQuestion();
    };
  });
  $("btn-next-question").onclick = pickNextQuestion;
  $("btn-share-quiz").onclick = () => {
    const txt = `🧠 *Quiz Islâmico — Ahlul Qur'an (Yayzy Islam Offline)*\n\nJá fiz *${state.quizScore} acertos* e meu recorde é *${state.quizBest} seguidas*! 🏆`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, "_blank");
  };

  // Sub-abas da Biblioteca Islâmica
  document.querySelectorAll("#explore-subtabs .chip").forEach((btn) => {
    btn.onclick = () => {
      stopVoice();
      document.querySelectorAll("#explore-subtabs .chip").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".exp-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $(btn.dataset.exp).classList.add("active");
    };
  });

  document.querySelectorAll("#hadith-filters .chip").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll("#hadith-filters .chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.hadithFilter = btn.dataset.hcat;
      renderHadiths();
    };
  });

  $("btn-stop-voice").onclick = stopVoice;
  $("btn-refresh-online").onclick = loadOnlineHub;
  $("btn-close-modal").onclick = () => $("story-modal").classList.add("hidden");
  $("story-modal").onclick = (e) => {
    if (e.target.id === "story-modal") $("story-modal").classList.add("hidden");
  };

  // Navegação inferior
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.onclick = () => {
      stopVoice();
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-view").forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      $(btn.dataset.tab).classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  });

  renderPrayers();
  renderDailyReminder();
  renderTasbih();
  updateQiblaAngle();
  loadCachedKeys();
  pickNextQuestion();
  renderDuasAndStories();
  renderHadiths();
  renderTajwid();
  renderTafsirLibrary();
  renderHijriAndFasting();
  loadOnlineHub();

  setInterval(renderPrayers, 60000);
}

document.addEventListener("DOMContentLoaded", init);
