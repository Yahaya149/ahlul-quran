// =========================================================
// AHLUL QUR'AN v7.0 • 20 SHEIKHS RECITADORES SELECIONÁVEIS
// =========================================================

const RECITERS_20 = [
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
  { id: "omar", name: "18. Omar Hisham Al-Arabi — Egipto", everyayah: "", mp3Match: ["omar hisham", "hisham al-arabi", "hisham"], serverHint: "" },
  { id: "ziyaad", name: "19. Ziyaad Patel — África do Sul", everyayah: "", mp3Match: ["ziyaad", "patel"], serverHint: "" },
  { id: "alossi", name: "20. Abdul Rahman Al-Ossi — Arábia Saudita", everyayah: "", mp3Match: ["aloosi", "al-ossi", "ossi", "ousi"], serverHint: "https://server6.mp3quran.net/aloosi/" }
];

let selectedReciterId = localStorage.getItem("aq_reciter_v7") || "afasy";
let mp3QuranDirectory = null;
let surahFullMode = false;

function pad3(n) { return String(n).padStart(3, "0"); }

function getSelectedReciter() {
  return RECITERS_20.find((r) => r.id === selectedReciterId) || RECITERS_20[7];
}

async function fetchMp3QuranDirectory() {
  if (mp3QuranDirectory) return mp3QuranDirectory;
  try {
    const cached = JSON.parse(localStorage.getItem("aq_mp3quran_dir") || "null");
    if (cached && Array.isArray(cached) && cached.length > 50) {
      mp3QuranDirectory = cached;
      return cached;
    }
  } catch {}
  try {
    const res = await fetch("https://www.mp3quran.net/api/v3/reciters?language=eng");
    const json = await res.json();
    if (json && Array.isArray(json.reciters)) {
      mp3QuranDirectory = json.reciters;
      try { localStorage.setItem("aq_mp3quran_dir", JSON.stringify(json.reciters.slice(0, 260))); } catch {}
      return mp3QuranDirectory;
    }
  } catch {}
  return [];
}

async function resolveSurahMp3Url(reciter, surahNum) {
  const s3 = pad3(surahNum);
  const dir = await fetchMp3QuranDirectory();
  if (dir.length) {
    const match = dir.find((entry) => {
      const nm = String(entry.name || "").toLowerCase();
      return reciter.mp3Match.some((k) => nm.includes(k));
    });
    if (match && Array.isArray(match.moshaf) && match.moshaf.length) {
      const moshafWithSurah = match.moshaf.find((m) =>
        String(m.surah_list || "").split(",").includes(String(surahNum))
      ) || match.moshaf[0];
      if (moshafWithSurah && moshafWithSurah.server) {
        const base = moshafWithSurah.server.endsWith("/") ? moshafWithSurah.server : moshafWithSurah.server + "/";
        return { url: `${base}${s3}.mp3`, available: String(moshafWithSurah.surah_list || "").split(",").includes(String(surahNum)) };
      }
    }
  }
  if (reciter.serverHint) {
    return { url: `${reciter.serverHint}${s3}.mp3`, available: true };
  }
  // Fallback seguro (Al-Afasy) caso o recitador selecionado não tenha gravado essa surata específica
  return { url: `https://server8.mp3quran.net/afs/${s3}.mp3`, available: false };
}

// Sobrescreve playAyahAt para usar qualquer um dos 20 Sheikhs selecionados
window.playAyahAt = async function (index) {
  if (!state.currentSurah || !state.currentSurah.ayahs[index]) return;
  if (!navigator.onLine) {
    $("audio-sub").textContent = "A recitação em áudio requer internet";
    return;
  }

  const rec = getSelectedReciter();
  const sNum = state.currentSurah.number;
  const ayah = state.currentSurah.ayahs[index];
  $("audio-label").textContent = `${state.currentSurah.name} • ${rec.name.replace(/^\d+\.\s*/, "")}`;

  // Se o recitador tem áudio versículo por versículo (Sheikhs 1 a 15)
  if (rec.everyayah) {
    surahFullMode = false;
    state.audioAyahIndex = index;
    const url = `https://everyayah.com/data/${rec.everyayah}/${pad3(sNum)}${pad3(ayah.numInSurah)}.mp3`;
    state.audio.src = url;
    state.audio.play().then(() => {
      state.isPlaying = true;
      $("btn-audio-toggle").textContent = "⏸";
      $("audio-sub").textContent = `Versículo ${ayah.numInSurah} de ${state.currentSurah.ayahs.length}`;
      document.querySelectorAll(".ayah-card").forEach((c) => c.classList.remove("playing"));
      const el = $(`ayah-card-${index}`);
      if (el) { el.classList.add("playing"); el.scrollIntoView({ behavior: "smooth", block: "center" }); }
    }).catch(() => {
      // Fallback para o áudio padrão da API se o servidor falhar
      if (ayah.audio) {
        state.audio.src = ayah.audio;
        state.audio.play().catch(() => { $("audio-sub").textContent = "Erro ao reproduzir áudio"; });
      }
    });
    return;
  }

  // Sheikhs 16 a 20: toca a Surata completa em MP3 contínuo!
  surahFullMode = true;
  $("audio-sub").textContent = `Buscando Surata completa com ${rec.name.replace(/^\d+\.\s*/, "")}...`;
  const resolved = await resolveSurahMp3Url(rec, sNum);
  state.audio.src = resolved.url;
  state.audio.play().then(() => {
    state.isPlaying = true;
    $("btn-audio-toggle").textContent = "⏸";
    $("audio-sub").textContent = resolved.available
      ? `Reproduzindo Surata completa • ${rec.name.replace(/^\d+\.\s*/, "")}`
      : `Este Sheikh não gravou esta surata; reproduzindo com Sheikh Al-Afasy`;
  }).catch(() => {
    $("audio-sub").textContent = "Não foi possível carregar este recitador nesta surata agora.";
  });
};

// Evita reiniciar surata completa no evento ended se estiver no modo contínuo
state.audio.addEventListener("ended", () => {
  if (surahFullMode) {
    stopAudio();
    $("audio-sub").textContent = "Surata concluída ✓";
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const audioBar = $("audio-bar");
  if (!audioBar || $("reciter-select")) return;

  const box = document.createElement("div");
  box.style.cssText = "margin-bottom:10px;background:var(--bg-card);border:1px solid var(--border);border-radius:14px;padding:10px 12px;";
  box.innerHTML = `
    <label for="reciter-select" style="display:block;font-size:11px;font-weight:800;color:#fcd34d;margin-bottom:6px">🎙️ ESCOLHER RECITADOR (20 SHEIKHS):</label>
    <select id="reciter-select" style="width:100%;background:var(--bg-card-2);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:9px 10px;font-size:13px;font-weight:700"></select>
  `;
  audioBar.parentNode.insertBefore(box, audioBar);

  const sel = $("reciter-select");
  RECITERS_20.forEach((r) => {
    const opt = document.createElement("option");
    opt.value = r.id;
    opt.textContent = r.name;
    sel.appendChild(opt);
  });
  sel.value = selectedReciterId;
  sel.onchange = () => {
    selectedReciterId = sel.value;
    localStorage.setItem("aq_reciter_v7", selectedReciterId);
    const rec = getSelectedReciter();
    $("audio-label").textContent = `${state.currentSurah ? state.currentSurah.name + " • " : ""}${rec.name.replace(/^\d+\.\s*/, "")}`;
    if (state.isPlaying) {
      stopAudio();
      playAyahAt(state.audioAyahIndex || 0);
    } else {
      showToast(`Recitador: ${rec.name.replace(/^\d+\.\s*/, "")}`);
    }
  };
});
