(() => {
  const WHATSAPP_PHONE = "5493415476384"; // +54 9 341 547-6384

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

  /* ── Step Indicator ──────────────────────────────── */
  const SCREEN_STEPS = { email: 1, subnicho: 2, proposito: 3 };

  function updateSteps(which) {
    const stepNum = SCREEN_STEPS[which] || 1;
    document.querySelectorAll(".step-dot").forEach((dot) => {
      const s = Number(dot.dataset.step);
      dot.classList.toggle("step-dot--active", s === stepNum);
      dot.classList.toggle("step-dot--done", s < stepNum);
    });
    document.querySelectorAll(".step-line").forEach((line) => {
      const l = Number(line.dataset.line);
      line.classList.toggle("step-line--done", l < stepNum);
    });
  }

  /* ── Screen Management ───────────────────────────── */
  function setScreen(which) {
    const screens = [screenEmail, screenSubnicho, screenProposito];
    screens.forEach((s) => s?.classList.remove("screen--active"));

    if (which === "email") {
      screenEmail.classList.add("screen--active");
      setTimeout(() => emailInput?.focus(), 80);
    } else if (which === "subnicho") {
      screenSubnicho.classList.add("screen--active");
    } else if (which === "proposito") {
      screenProposito?.classList.add("screen--active");
    }

    updateSteps(which);
  }

  /* ── Utilities ───────────────────────────────────── */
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

  /* ── Subnicho Rendering ──────────────────────────── */
  function renderSubnichos() {
    grid.innerHTML = "";
    const frag = document.createDocumentFragment();

    SUBNICHOS.forEach((s, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill";
      btn.style.setProperty("--pill-color", s.color);
      btn.setAttribute("role", "listitem");
      btn.dataset.id = s.id;

      // staggered entrance animation
      btn.dataset.anim = "";
      btn.style.animationDelay = `${index * 60 + 50}ms`;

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

  /* ── CTA Timer ───────────────────────────────────── */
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
        if (ctaChip) {
          ctaChip.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" style="vertical-align:-2px;margin-right:4px"><path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg> Pronto. Botão liberado`;
        }
        return;
      }
      ctaRemaining -= 1;
    };

    // reset chip text
    if (ctaChip) {
      ctaChip.innerHTML = `Liberando em <strong><span id="cta-seconds">${ctaRemaining}</span>s</strong>`;
    }
    tick();
    ctaTimer = setInterval(tick, 1000);
  }

  /* ── Ripple Effect ───────────────────────────────── */
  function addRipple(btn, e) {
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement("span");
    const size = Math.max(rect.width, rect.height) * 2;
    ripple.style.cssText = `
      position:absolute; border-radius:50%; pointer-events:none;
      width:${size}px; height:${size}px;
      left:${(e.clientX || rect.left + rect.width / 2) - rect.left - size / 2}px;
      top:${(e.clientY || rect.top + rect.height / 2) - rect.top - size / 2}px;
      background:rgba(255,255,255,0.25);
      transform:scale(0); opacity:1;
      animation:rippleOut 500ms ease-out forwards;
    `;
    btn.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  }

  // inject ripple keyframes
  const rippleStyle = document.createElement("style");
  rippleStyle.textContent = `
    @keyframes rippleOut {
      to { transform: scale(1); opacity: 0; }
    }
  `;
  document.head.appendChild(rippleStyle);

  /* ── Event Handlers ──────────────────────────────── */
  emailForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    setEmailError("");

    const v = validateEmail(emailInput.value);
    if (!v.ok) {
      setEmailError(v.msg);
      return;
    }

    state.email = v.value;

    setLoading(emailSubmit, true);
    addRipple(emailSubmit, e);
    await new Promise((r) => setTimeout(r, 300));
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

  continueBtn.addEventListener("click", async (e) => {
    if (!state.subnicho) return;
    continueBtn.classList.add("btn--loading");
    continueBtn.disabled = true;
    addRipple(continueBtn, e);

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

  whatsappCta?.addEventListener("click", (e) => {
    if (whatsappCta.disabled) {
      showToastProposito("Aguarde liberar o botão…");
      return;
    }
    addRipple(whatsappCta, e);
  });

  /* ── Init ────────────────────────────────────────── */
  setScreen("email");
  setTimeout(() => emailInput?.focus(), 80);
})();
