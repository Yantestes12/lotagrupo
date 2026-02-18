(() => {
  const WHATSAPP_PHONE = "5493415476384"; // +54 9 341 547-6384
  const LS_EMAIL = "lotagrupo_email";
  const LS_SUBNICHO = "lotagrupo_subnicho";

  const $ = (id) => document.getElementById(id);
  const screenEmail = $("screen-email");
  const screenSubnicho = $("screen-subnicho");
  const screenProposito = $("screen-proposito");

  const emailForm = $("email-form");
  const emailInput = $("email");
  const emailError = $("email-error");
  const emailSubmit = $("email-submit");

  const backBtn = $("back-btn");
  const grid = $("subnicho-grid");
  const continueBtn = $("subnicho-continue");
  const toast = $("toast");

  const backPropositoBtn = $("back-proposito-btn");
  const whatsappCta = $("whatsapp-cta");
  const toastProposito = $("toast-proposito");
  const ctaSeconds = $("cta-seconds");
  const ctaChip = $("cta-chip");

  const SUBNICHOS = [
    { id: "geral", label: "Geral", emoji: "📦", color: "#EE4D2D" },
    { id: "tecnologia", label: "Tecnologia", emoji: "💻", color: "#4285F4" },
    { id: "roupas", label: "Roupas", emoji: "👕", color: "#EA4335" },
    { id: "skincare", label: "Skincare", emoji: "✨", color: "#FBBC05" },
    { id: "fitness", label: "Fitness", emoji: "💪", color: "#34A853" },
    { id: "pet", label: "Pet", emoji: "🐾", color: "#FF6B4A" },
    { id: "outros", label: "Outros", emoji: "🌟", color: "#9C27B0" },
  ];

  let state = {
    email: "",
    subnicho: "",
  };

  let ctaTimer = null;
  let ctaRemaining = 20;

  function setScreen(which) {
    if (which === "email") {
      screenSubnicho.classList.remove("screen--active");
      screenProposito?.classList.remove("screen--active");
      screenEmail.classList.add("screen--active");
      setTimeout(() => emailInput?.focus(), 50);
      return;
    }

    if (which === "subnicho") {
      screenEmail.classList.remove("screen--active");
      screenProposito?.classList.remove("screen--active");
      screenSubnicho.classList.add("screen--active");
      return;
    }

    if (which === "proposito") {
      screenEmail.classList.remove("screen--active");
      screenSubnicho.classList.remove("screen--active");
      screenProposito?.classList.add("screen--active");
    }
  }

  function setLoading(btn, loading) {
    if (!btn) return;
    btn.classList.toggle("btn--loading", loading);
    btn.disabled = loading ? true : btn.classList.contains("btn--disabled");
  }

  function setEmailError(msg) {
    emailError.textContent = msg || "";
  }

  function validateEmail(v) {
    const value = String(v || "").trim();
    if (!value) return { ok: false, msg: "Por favor, insira seu email." };
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value)) return { ok: false, msg: "Por favor, insira um email válido." };
    return { ok: true, value };
  }

  function renderSubnichos() {
    grid.innerHTML = "";
    const frag = document.createDocumentFragment();

    SUBNICHOS.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill";
      btn.style.setProperty("--pill-color", s.color);
      btn.setAttribute("role", "listitem");
      btn.dataset.id = s.id;
      btn.innerHTML = `
        <div class="pill__emoji" aria-hidden="true">${s.emoji}</div>
        <div class="pill__label">${s.label}</div>
      `;

      btn.addEventListener("click", () => selectSubnicho(s.id));
      frag.appendChild(btn);
    });

    grid.appendChild(frag);
  }

  function selectSubnicho(id) {
    state.subnicho = id;
    [...grid.querySelectorAll(".pill")].forEach((el) => {
      const selected = el.dataset.id === id;
      el.classList.toggle("pill--selected", selected);
      const existing = el.querySelector(".pill__check");
      if (existing) existing.remove();
      if (selected) {
        const check = document.createElement("div");
        check.className = "pill__check";
        check.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path>
          </svg>
        `;
        el.appendChild(check);
      }
    });

    continueBtn.disabled = false;
    continueBtn.classList.remove("btn--disabled");
    toast.textContent = "";
  }

  function showToast(msg) {
    toast.textContent = msg || "";
  }

  function showToastProposito(msg) {
    if (!toastProposito) return;
    toastProposito.textContent = msg || "";
  }

  function subnichoLabel(id) {
    return SUBNICHOS.find((x) => x.id === id)?.label || id || "";
  }

  function whatsappLink(email, subnichoId) {
    const segmento = subnichoLabel(subnichoId);
    const msg = `Quero adquirir o LotaGrupo. Meu segmento é \"${segmento}\" e meu email é \"${email}\".`;
    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`;
  }

  function setCtaEnabled(enabled) {
    if (!whatsappCta) return;
    whatsappCta.disabled = !enabled;
    whatsappCta.classList.toggle("btn--disabled", !enabled);
  }

  function stopCtaTimer() {
    if (ctaTimer) {
      clearInterval(ctaTimer);
      ctaTimer = null;
    }
  }

  function startCtaTimer(seconds) {
    stopCtaTimer();
    ctaRemaining = Number.isFinite(seconds) ? seconds : 20;
    setCtaEnabled(false);
    showToastProposito("");

    const tick = () => {
      const secondsEl = document.getElementById("cta-seconds");
      if (secondsEl) secondsEl.textContent = String(Math.max(0, ctaRemaining));
      if (ctaRemaining <= 0) {
        stopCtaTimer();
        setCtaEnabled(true);
        if (ctaChip) ctaChip.textContent = "Pronto. Botão liberado";
        return;
      }
      ctaRemaining -= 1;
    };

    // reset chip text (sem recriar o span)
    if (ctaChip) {
      ctaChip.innerHTML = `Liberando em <strong><span id="cta-seconds">${ctaRemaining}</span>s</strong>`;
    }
    tick();
    ctaTimer = setInterval(tick, 1000);
  }

  emailForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    setEmailError("");

    const v = validateEmail(emailInput.value);
    if (!v.ok) {
      setEmailError(v.msg);
      return;
    }

    const email = v.value;
    state.email = email;

    // Por enquanto, sem webhook (você pediu para não enviar agora).
    // Apenas salva e avança no fluxo.
    setLoading(emailSubmit, true);
    try {
      localStorage.setItem(LS_EMAIL, state.email);
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 220)); // micro delay pra sensação premium
    setLoading(emailSubmit, false);

    renderSubnichos();
    setScreen("subnicho");
  });

  backBtn.addEventListener("click", () => {
    state.subnicho = "";
    continueBtn.disabled = true;
    continueBtn.classList.add("btn--disabled");
    showToast("");
    setScreen("email");
  });

  continueBtn.addEventListener("click", async () => {
    if (!state.subnicho) return;
    continueBtn.classList.add("btn--loading");
    continueBtn.disabled = true;

    // Salva localmente e vai para a tela de propósito + CTA
    try {
      localStorage.setItem(LS_EMAIL, state.email);
      localStorage.setItem(LS_SUBNICHO, state.subnicho);
    } catch (_) {}

    await new Promise((r) => setTimeout(r, 500));
    continueBtn.classList.remove("btn--loading");
    continueBtn.disabled = false;
    showToast("");

    // prepara CTA do WhatsApp e inicia delay
    if (whatsappCta) {
      whatsappCta.onclick = () => {
        const url = whatsappLink(state.email, state.subnicho);
        window.location.href = url;
      };
    }
    startCtaTimer(20);
    setScreen("proposito");
  });

  backPropositoBtn?.addEventListener("click", () => {
    stopCtaTimer();
    setCtaEnabled(false);
    showToastProposito("");
    setScreen("subnicho");
  });

  whatsappCta?.addEventListener("click", () => {
    // Se estiver bloqueado, só ignora (mas dá um feedback)
    if (whatsappCta.disabled) {
      showToastProposito("Aguarde liberar o botão…");
      return;
    }
  });

  // init
  setScreen("email");
  // Se já tem email salvo, não pede de novo
  try {
    const savedEmail = localStorage.getItem(LS_EMAIL) || "";
    if (savedEmail) {
      state.email = savedEmail;
      if (emailInput) emailInput.value = savedEmail;
      renderSubnichos();
      setScreen("subnicho");
    }
  } catch (_) {}
  setTimeout(() => emailInput?.focus(), 50);
})();

