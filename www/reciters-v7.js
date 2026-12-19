// AHLUL QUR'AN v9.0 • 220+ SHEIKHS DO RANKING MUNDIAL + PESQUISA
const FEATURED_21 = [
  { id: "abdulbasit", name: "1. Sheikh Abdul Basit Abdus Samad — Egipto", everyayah: "Abdul_Basit_Murattal_64kbps", mp3Match: ["abdulbasit", "abdulsamad"], serverHint: "" },
  { id: "husary", name: "2. Sheikh Mahmoud Khalil Al-Husary — Egipto", everyayah: "Husary_64kbps", mp3Match: ["hussary", "husary"], serverHint: "" },
  { id: "minshawi", name: "3. Sheikh Muhammad Siddiq Al-Minshawi — Egipto", everyayah: "Minshawy_Murattal_128kbps", mp3Match: ["minshawi", "minshawy"], serverHint: "" },
  { id: "mustafa", name: "4. Sheikh Mustafa Ismail — Egipto", everyayah: "Mustafa_Ismail_48kbps", mp3Match: ["mustafa ismail"], serverHint: "" },
  { id: "albanna", name: "5. Sheikh Mahmoud Ali Al-Banna — Egipto", everyayah: "mahmoud_ali_al_banna_32kbps", mp3Match: ["al-banna", "banna"], serverHint: "" },
  { id: "sudais", name: "6. Sheikh Abdul Rahman Al-Sudais — Arábia Saudita", everyayah: "Abdurrahmaan_As-Sudais_64kbps", mp3Match: ["sudais"], serverHint: "" },
  { id: "shuraim", name: "7. Sheikh Saud Al-Shuraim — Arábia Saudita", everyayah: "Saood_ash-Shuraym_64kbps", mp3Match: ["shuraim", "shuraym"], serverHint: "" },
  { id: "afasy", name: "8. Sheikh Mishary Rashid Al-Afasy — Kuwait", everyayah: "Alafasy_64kbps", mp3Match: ["afasy", "alafasy"], serverHint: "" },
  { id: "maher", name: "9. Sheikh Maher Al-Muaiqly — Arábia Saudita", everyayah: "Maher_AlMuaiqly_64kbps", mp3Match: ["muaiqly", "mueaqly"], serverHint: "" },
  { id: "ghamdi", name: "10. Sheikh Saad Al-Ghamdi — Arábia Saudita", everyayah: "Ghamadi_40kbps", mp3Match: ["ghamdi", "ghamadi"], serverHint: "" },
  { id: "dosari", name: "11. Sheikh Yasser Al-Dosari — Arábia Saudita", everyayah: "Yasser_Ad-Dussary_128kbps", mp3Match: ["dosari", "dussary"], serverHint: "" },
  { id: "ajmi", name: "12. Sheikh Ahmed Al-Ajmi — Arábia Saudita", everyayah: "Ahmed_ibn_Ali_al-Ajamy_64kbps_ketaballah.net", mp3Match: ["ajmi", "ajamy"], serverHint: "" },
  { id: "shatri", name: "13. Sheikh Abu Bakr Al-Shatri — Arábia Saudita", everyayah: "Abu_Bakr_Ash-Shaatree_64kbps", mp3Match: ["shatri", "shaatree"], serverHint: "" },
  { id: "hudhaify", name: "14. Sheikh Ali Al-Hudhaify — Arábia Saudita", everyayah: "Hudhaify_64kbps", mp3Match: ["hudhaify", "huthaify"], serverHint: "" },
  { id: "rifai", name: "15. Sheikh Hani Ar-Rifai — Arábia Saudita", everyayah: "Hani_Rifai_64kbps", mp3Match: ["rifai"], serverHint: "" },
  { id: "hazza", name: "16. Hazza Al-Balushi — Omã", everyayah: "", mp3Match: ["hazza", "balushi"], serverHint: "https://server11.mp3quran.net/hazza/" },
  { id: "mossad", name: "17. Abdurrahman Mossad — Egipto", everyayah: "", mp3Match: ["mossad", "musaad", "masaad"], serverHint: "" },
  { id: "omar", name: "18. Omar Hisham Al-Arabi — Egipto", everyayah: "", mp3Match: ["omar hisham", "hisham"], serverHint: "" },
  { id: "ziyaad", name: "19. Ziyaad Patel — África do Sul", everyayah: "", mp3Match: ["ziyaad", "patel"], serverHint: "" },
  { id: "alossi", name: "20. Abdul Rahman Al-Ossi — Arábia Saudita", everyayah: "", mp3Match: ["aloosi", "al-ossi", "ossi"], serverHint: "https://server6.mp3quran.net/aloosi/" },
  { id: "mansur", name: "21. Sheikh Mansour Al-Salimi — Arábia Saudita", everyayah: "", mp3Match: ["mansour", "salimi", "mansur"], serverHint: "https://server14.mp3quran.net/mansor/" }
];

let ALL_RECITERS_220 = [...FEATURED_21];
let selectedReciterId = localStorage.getItem("aq_reciter_v7") || "afasy";
let mp3QuranDirectory = null;
let surahFullMode = false;

function pad3(n) { return String(n).padStart(3, "0"); }
function getSelectedReciter() { return ALL_RECITERS_220.find((r) => r.id === selectedReciterId) || ALL_RECITERS_220[7]; }

async function loadWorld220Reciters() {
  try {
    const cached = JSON.parse(localStorage.getItem("aq_mp3quran_220_v9") || "null");
    if (cached && Array.isArray(cached) && cached.length >= 150) {
      mp3QuranDirectory = cached;
      mergeDirectoryInto220(cached);
      return;
    }
  } catch {}
  if (!navigator.onLine) return;
  try {
    const res = await fetch("https://www.mp3quran.net/api/v3/reciters?language=eng");
    const json = await res.json();
    if (json && Array.isArray(json.reciters)) {
      const compact = json.reciters.slice(0, 260).map((r) => ({
        id: r.id,
        name: r.name,
        moshaf: (r.moshaf || []).slice(0, 1).map((m) => ({ server: m.server, surah_list: m.surah_list }))
      }));
      mp3QuranDirectory = compact;
      try { localStorage.setItem("aq_mp3quran_220_v9", JSON.stringify(compact)); } catch {}
      mergeDirectoryInto220(compact);
    }
  } catch {}
}

function mergeDirectoryInto220(dir) {
  const existingKeys = new Set(FEATURED_21.flatMap((r) => r.mp3Match));
  const extras = [];
  let rank = FEATURED_21.length + 1;
  for (const item of dir) {
    const nm = String(item.name || "").trim();
    const low = nm.toLowerCase();
    const m0 = item.moshaf && item.moshaf[0];
    if (!nm || !m0 || !m0.server) continue;
    if ([...existingKeys].some((k) => k && low.includes(k))) continue;
    extras.push({
      id: "mp3q_" + item.id,
      name: `${rank}. Sheikh ${nm}`,
      everyayah: "",
      mp3Match: [low],
      serverHint: m0.server.endsWith("/") ? m0.server : m0.server + "/",
      surahList: String(m0.surah_list || "")
    });
    rank++;
    if (FEATURED_21.length + extras.length >= 225) break;
  }
  ALL_RECITERS_220 = [...FEATURED_21, ...extras];
  renderReciterOptions($("reciter-search-input")?.value || "");
  if ($("reciter-count-lbl")) $("reciter-count-lbl").textContent = `🎙️ RECITADORES (${ALL_RECITERS_220.length} SHEIKHS DO RANKING MUNDIAL):`;
}

function renderReciterOptions(filterText = "") {
  const sel = $("reciter-select");
  if (!sel) return;
  const q = String(filterText || "").trim().toLowerCase();
  const list = q ? ALL_RECITERS_220.filter((r) => r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q)) : ALL_RECITERS_220;
  sel.innerHTML = "";
  if (!list.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Nenhum Sheikh encontrado com esse nome...";
    sel.appendChild(opt);
    return;
  }
  list.forEach((r) => {
    const opt = document.createElement("option");
    opt.value = r.id;
    opt.textContent = r.name;
    sel.appendChild(opt);
  });
  if (list.some((r) => r.id === selectedReciterId)) sel.value = selectedReciterId;
  else { sel.value = list[0].id; selectedReciterId = list[0].id; }
}

async function resolveSurahMp3Url(reciter, surahNum) {
  const s3 = pad3(surahNum);
  if (reciter.surahList && reciter.serverHint && reciter.surahList.split(",").includes(String(surahNum))) {
    return { url: `${reciter.serverHint}${s3}.mp3`, available: true };
  }
  if (!mp3QuranDirectory) await loadWorld220Reciters();
  if (mp3QuranDirectory && mp3QuranDirectory.length) {
    const match = mp3QuranDirectory.find((entry) => reciter.mp3Match.some((k) => String(entry.name || "").toLowerCase().includes(k)));
    if (match && match.moshaf && match.moshaf[0] && match.moshaf[0].server) {
      const srv = match.moshaf[0].server.endsWith("/") ? match.moshaf[0].server : match.moshaf[0].server + "/";
      if (String(match.moshaf[0].surah_list || "").split(",").includes(String(surahNum))) return { url: `${srv}${s3}.mp3`, available: true };
    }
  }
  if (reciter.serverHint) return { url: `${reciter.serverHint}${s3}.mp3`, available: true };
  return { url: `https://server8.mp3quran.net/afs/${s3}.mp3`, available: false };
}

window.playAyahAt = async function (index) {
  if (!state.currentSurah || !state.currentSurah.ayahs[index]) return;
  if (!navigator.onLine) { $("audio-sub").textContent = "A recitação em áudio requer internet"; return; }
  const rec = getSelectedReciter();
  const sNum = state.currentSurah.number;
  const ayah = state.currentSurah.ayahs[index];
  const cleanName = rec.name.replace(/^\d+\.\s*/, "");
  $("audio-label").textContent = `${state.currentSurah.name} • ${cleanName}`;

  if (rec.everyayah) {
    surahFullMode = false;
    state.audioAyahIndex = index;
    state.audio.src = `https://everyayah.com/data/${rec.everyayah}/${pad3(sNum)}${pad3(ayah.numInSurah)}.mp3`;
    state.audio.play().then(() => {
      state.isPlaying = true;
      $("btn-audio-toggle").textContent = "⏸";
      $("audio-sub").textContent = `Versículo ${ayah.numInSurah} de ${state.currentSurah.ayahs.length}`;
      document.querySelectorAll(".ayah-card").forEach((c) => c.classList.remove("playing"));
      const el = $(`ayah-card-${index}`);
      if (el) { el.classList.add("playing"); el.scrollIntoView({ behavior: "smooth", block: "center" }); }
    }).catch(() => {
      if (ayah.audio) { state.audio.src = ayah.audio; state.audio.play().catch(() => {}); }
    });
    return;
  }

  surahFullMode = true;
  $("audio-sub").textContent = `Carregando Surata com ${cleanName}...`;
  const resolved = await resolveSurahMp3Url(rec, sNum);
  state.audio.src = resolved.url;
  state.audio.play().then(() => {
    state.isPlaying = true;
    $("btn-audio-toggle").textContent = "⏸";
    $("audio-sub").textContent = resolved.available ? `Surata completa • ${cleanName}` : `Surata indisponível neste recitador; tocando com Sheikh Al-Afasy`;
  }).catch(() => { $("audio-sub").textContent = "Não foi possível carregar este recitador agora."; });
};

state.audio.addEventListener("ended", () => {
  if (surahFullMode) { stopAudio(); $("audio-sub").textContent = "Surata concluída ✓"; }
});

document.addEventListener("DOMContentLoaded", () => {
  const audioBar = $("audio-bar");
  if (!audioBar || $("reciter-select")) return;
  const box = document.createElement("div");
  box.style.cssText = "margin-bottom:10px;background:var(--bg-card);border:1px solid var(--border);border-radius:14px;padding:10px 12px;";
  box.innerHTML = `
    <label id="reciter-count-lbl" for="reciter-select" style="display:block;font-size:11px;font-weight:800;color:#fcd34d;margin-bottom:6px">🎙️ RECITADORES (220+ SHEIKHS DO RANKING MUNDIAL):</label>
    <input type="text" id="reciter-search-input" placeholder="🔍 Pesquisar Sheikh (ex: Mansour, Sudais, Hazza, Minshawi)..." style="width:100%;background:#061410;color:var(--text);border:1px solid var(--border);border-radius:10px;padding:8px 10px;font-size:12.5px;margin-bottom:7px" />
    <select id="reciter-select" style="width:100%;background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px 10px;font-size:13px;font-weight:700"></select>
  `;
  audioBar.parentNode.insertBefore(box, audioBar);
  renderReciterOptions("");
  loadWorld220Reciters();
  $("reciter-search-input").oninput = (e) => renderReciterOptions(e.target.value);
  $("reciter-select").onchange = () => {
    const val = $("reciter-select").value;
    if (!val) return;
    selectedReciterId = val;
    localStorage.setItem("aq_reciter_v7", selectedReciterId);
    const rec = getSelectedReciter();
    const cleanName = rec.name.replace(/^\d+\.\s*/, "");
    $("audio-label").textContent = `${state.currentSurah ? state.currentSurah.name + " • " : ""}${cleanName}`;
    if (state.isPlaying) { stopAudio(); playAyahAt(state.audioAyahIndex || 0); }
    else showToast(`Recitador: ${cleanName}`);
  };
});
