// =========================================================
// AHLUL QUR'AN v7.0 • CORREÇÃO DEFINITIVA DO BOTÃO VOLTAR
// =========================================================

const navStack = ["home"];
let lastBackPressTs = 0;

document.addEventListener("DOMContentLoaded", () => {
  // Envolve navegarPara para registrar histórico de telas
  const origNav = window.navegarPara;
  if (typeof origNav === "function") {
    window.navegarPara = function (page, fromBack = false) {
      if (!fromBack && navStack[navStack.length - 1] !== page) {
        navStack.push(page);
        if (navStack.length > 25) navStack.shift();
      }
      origNav(page);
    };
  }

  function handleSmartBack() {
    // 1. Fecha o menu lateral se estiver aberto
    if ($("sidebar") && $("sidebar").classList.contains("active")) {
      fecharSidebar();
      return;
    }

    // 2. Fecha player da Haq TV se estiver aberto
    if ($("modalCanal") && $("modalCanal").classList.contains("active")) {
      $("closeModalCanal")?.click();
      return;
    }

    // 3. Fecha modais abertos (Dono, Senha, Aviso, História)
    const openModals = [
      ["owner-panel-modal", "btn-close-owner-panel"],
      ["owner-login-modal", "btn-owner-pass-cancel"],
      ["aq-ann-modal", "btn-aq-ann-close"],
      ["story-modal", "btn-close-modal"]
    ];
    for (const [mId, closeBtn] of openModals) {
      if ($(mId) && !$(mId).classList.contains("hidden")) {
        $(closeBtn)?.click();
        return;
      }
    }

    if ($("page-chat")?.classList.contains("active") && typeof window.handleChatBack === "function" && window.handleChatBack()) return;

    // 4. Se estiver lendo uma Surata, volta para a lista das 114 Suratas
    if (
      $("page-alcorao")?.classList.contains("active") &&
      $("quran-reader-view") &&
      !$("quran-reader-view").classList.contains("hidden")
    ) {
      $("btn-back-surahs")?.click();
      return;
    }

    // 5. Se não estiver na tela inicial, volta para a tela anterior (ou Início)
    const activeSec = document.querySelector(".page-section.active");
    const currentPage = activeSec ? activeSec.id.replace("page-", "") : "home";
    if (currentPage !== "home") {
      if (navStack.length > 1) navStack.pop();
      const prev = navStack[navStack.length - 1] || "home";
      window.navegarPara(prev, true);
      return;
    }

    // 6. Já está no Início -> pede duplo clique em 2 segundos para sair sem fechar por acidente
    const now = Date.now();
    if (now - lastBackPressTs < 2200) {
      const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
      if (capApp && typeof capApp.exitApp === "function") capApp.exitApp();
    } else {
      lastBackPressTs = now;
      showToast("Toque novamente em Voltar para sair do Ahlul Qur'an");
    }
  }

  // Intercepta o botão físico/gesto Voltar do Android via Capacitor App Plugin
  const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
  if (capApp && typeof capApp.addListener === "function") {
    capApp.addListener("backButton", () => {
      handleSmartBack();
    });
  }
});
