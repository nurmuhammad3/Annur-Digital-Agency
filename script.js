(() => {
  const WA_NUMBER = "8801314819285";
  const AGENCY_EMAIL = "contactnurdm@gmail.com";

  // 1. Mobile navigation toggle
  const navToggle = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileMenu.hidden = isOpen;
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
      });
    });
  }

  // 2. Portfolio filter tabs
  const filterBtns = document.querySelectorAll(".filter-btn");
  const workCards = document.querySelectorAll(".work-card");

  filterBtns.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      const filter = btn.dataset.filter;

      workCards.forEach((card) => {
        const categories = (card.dataset.categories || "").split(" ");
        card.hidden = filter !== "all" && !categories.includes(filter);
      });
    });
  });

  // 3. FAQ accordion
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const isOpen = item.classList.contains("open");
      item.classList.toggle("open", !isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));
      const icon = btn.querySelector(".faq-icon");
      if (icon) icon.textContent = isOpen ? "+" : "−";
    });
  });

  // 4. Interactive "Build your own plan" calculator
  let currency = "bdt";
  const checks = Array.from(document.querySelectorAll(".plan-check"));
  const currBtns = document.querySelectorAll(".curr-btn");
  const presetBtns = document.querySelectorAll(".preset-btn");

  const summaryList = document.getElementById("summary-list");
  const subtotalRow = document.getElementById("subtotal-row");
  const discountRow = document.getElementById("discount-row");
  const discountLabel = document.getElementById("discount-label");
  const summarySubtotal = document.getElementById("summary-subtotal");
  const summaryDiscount = document.getElementById("summary-discount");
  const summaryMonthly = document.getElementById("summary-monthly");
  const summaryOnetime = document.getElementById("summary-onetime");
  const discountNote = document.getElementById("discount-note");
  const sendPlanWa = document.getElementById("send-plan-wa");
  const copyPlanBtn = document.getElementById("copy-plan-btn");
  const mobilePlanBar = document.getElementById("mobile-plan-bar");
  const mobilePlanTotal = document.getElementById("mobile-plan-total");
  const mobilePlanCount = document.getElementById("mobile-plan-count");

  const presets = {
    starter: ["audit", "meta", "posters"],
    growth: ["research", "meta", "posters", "videos", "smm"],
    full: ["research", "meta", "google", "posters", "videos", "smm", "seo", "website"],
    clear: [],
  };

  function formatMoney(amount) {
    const num = Number(amount) || 0;
    const formatted = num.toLocaleString("en-US");
    return currency === "bdt" ? `৳${formatted}` : `$${formatted}`;
  }

  function updateCardPrices() {
    document.querySelectorAll(".plan-item").forEach((card) => {
      const check = card.querySelector(".plan-check");
      const priceEl = card.querySelector(".plan-price");
      if (!check || !priceEl) return;

      const raw = Number(check.dataset[currency] || 0);
      if (raw === 0) {
        priceEl.textContent = "Free";
      } else {
        const suffix = check.dataset.type === "monthly" ? "/mo" : "";
        priceEl.textContent = `${formatMoney(raw)}${suffix}`;
      }
      card.classList.toggle("selected", check.checked);
    });
  }

  function getPlanState() {
    let monthlySubtotal = 0;
    let onetimeTotal = 0;
    let monthlyCount = 0;
    const selectedItems = [];

    checks.forEach((check) => {
      if (!check.checked) return;
      const card = check.closest(".plan-item");
      const activeTier = card ? card.querySelector(".tier-pill.active") : null;
      const label = activeTier ? `${check.dataset.name} (${activeTier.dataset.label})` : check.dataset.name;
      const price = Number(check.dataset[currency] || 0);
      const isMonthly = check.dataset.type === "monthly";

      if (isMonthly) {
        monthlySubtotal += price;
        monthlyCount += 1;
      } else {
        onetimeTotal += price;
      }

      selectedItems.push({ label, price, isMonthly });
    });

    const discountRate = monthlyCount >= 5 ? 0.15 : monthlyCount >= 3 ? 0.1 : 0;
    const discountAmount = Math.round(monthlySubtotal * discountRate);
    const monthlyFinal = monthlySubtotal - discountAmount;

    return {
      selectedItems,
      monthlyCount,
      monthlySubtotal,
      discountRate,
      discountAmount,
      monthlyFinal,
      onetimeTotal,
    };
  }

  function buildPlanText(state) {
    if (state.selectedItems.length === 0) {
      return "Hello Annur Digital Agency! I would like to discuss a custom digital marketing plan.";
    }
    const lines = ["Hello Annur Digital Agency! Here is my selected plan:", ""];
    state.selectedItems.forEach((item) => {
      const priceText = item.price === 0 ? "Free" : `${formatMoney(item.price)}${item.isMonthly ? "/mo" : " (one-time)"}`;
      lines.push(`- ${item.label}: ${priceText}`);
    });
    lines.push("");
    if (state.discountAmount > 0) {
      lines.push(`Bundle discount (${Math.round(state.discountRate * 100)}%): -${formatMoney(state.discountAmount)}`);
    }
    lines.push(`Monthly total: ${formatMoney(state.monthlyFinal)}/mo`);
    lines.push(`One-time setup: ${formatMoney(state.onetimeTotal)}`);
    return lines.join("\n");
  }

  const pricingSection = document.getElementById("pricing");
  const planSummaryEl = document.getElementById("plan-summary");
  let pricingVisible = false;
  let summaryVisible = false;

  function updateMobilePlanBarVisibility(itemCount) {
    if (!mobilePlanBar) return;
    mobilePlanBar.hidden = itemCount === 0 || !pricingVisible || summaryVisible;
  }

  if ("IntersectionObserver" in window && pricingSection && planSummaryEl) {
    const pricingObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === pricingSection) pricingVisible = entry.isIntersecting;
          if (entry.target === planSummaryEl) summaryVisible = entry.isIntersecting;
        });
        updateMobilePlanBarVisibility(getPlanState().selectedItems.length);
      },
      { threshold: 0.08 }
    );
    pricingObserver.observe(pricingSection);
    pricingObserver.observe(planSummaryEl);
  }

  function renderSummary() {
    updateCardPrices();
    const state = getPlanState();

    summaryList.innerHTML = "";
    if (state.selectedItems.length === 0) {
      const empty = document.createElement("div");
      empty.className = "summary-empty";
      empty.textContent = "Select one or more services on the left to build your custom quote.";
      summaryList.appendChild(empty);
    } else {
      state.selectedItems.forEach((item) => {
        const row = document.createElement("div");
        row.className = "summary-item";
        const nameSpan = document.createElement("span");
        nameSpan.textContent = item.label;
        const valSpan = document.createElement("span");
        valSpan.textContent = item.price === 0 ? "Free" : `${formatMoney(item.price)}${item.isMonthly ? "/mo" : ""}`;
        row.append(nameSpan, valSpan);
        summaryList.appendChild(row);
      });
    }

    const hasDiscount = state.discountAmount > 0;
    subtotalRow.hidden = !hasDiscount;
    discountRow.hidden = !hasDiscount;

    if (hasDiscount) {
      const pct = Math.round(state.discountRate * 100);
      summarySubtotal.textContent = formatMoney(state.monthlySubtotal);
      discountLabel.textContent = `Bundle discount (${pct}%)`;
      summaryDiscount.textContent = `-${formatMoney(state.discountAmount)}`;
      discountNote.textContent = `Nice! You unlocked a ${pct}% monthly bundle discount (${state.monthlyCount} monthly services selected).`;
    } else {
      const needed = 3 - state.monthlyCount;
      discountNote.textContent =
        needed > 0
          ? `Add ${needed} more monthly service${needed > 1 ? "s" : ""} to unlock a 10% bundle discount (5+ save 15%).`
          : "Bundle discount: 3 or more monthly services save 10%. 5 or more save 15%.";
    }

    summaryMonthly.textContent = formatMoney(state.monthlyFinal);
    summaryOnetime.textContent = formatMoney(state.onetimeTotal);

    const planText = buildPlanText(state);
    sendPlanWa.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(planText)}`;

    if (mobilePlanBar) {
      mobilePlanTotal.textContent = `${formatMoney(state.monthlyFinal)}/mo`;
      mobilePlanCount.textContent = `${state.selectedItems.length} service${state.selectedItems.length === 1 ? "" : "s"}`;
      updateMobilePlanBarVisibility(state.selectedItems.length);
    }
  }

  checks.forEach((check) => {
    check.addEventListener("change", () => {
      presetBtns.forEach((b) => b.classList.remove("active"));
      renderSummary();
    });
  });

  // Quantity tier pills inside cards
  document.querySelectorAll(".tier-pills").forEach((group) => {
    const card = group.closest(".plan-item");
    const check = card.querySelector(".plan-check");
    group.querySelectorAll(".tier-pill").forEach((pill) => {
      pill.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        group.querySelectorAll(".tier-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        check.dataset.bdt = pill.dataset.bdt;
        check.dataset.usd = pill.dataset.usd;
        if (!check.checked) check.checked = true;
        renderSummary();
      });
    });
  });

  // Currency toggle
  currBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currency = btn.dataset.currency;
      renderSummary();
    });
  });

  // Preset buttons
  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const ids = presets[btn.dataset.preset] || [];
      presetBtns.forEach((b) => b.classList.remove("active"));
      if (btn.dataset.preset !== "clear") btn.classList.add("active");

      checks.forEach((check) => {
        check.checked = ids.includes(check.dataset.id);
      });
      renderSummary();
    });
  });

  // Copy plan summary
  if (copyPlanBtn) {
    copyPlanBtn.addEventListener("click", async () => {
      const text = buildPlanText(getPlanState());
      try {
        await navigator.clipboard.writeText(text);
        const orig = copyPlanBtn.textContent;
        copyPlanBtn.textContent = "Copied to clipboard ✓";
        setTimeout(() => {
          copyPlanBtn.textContent = orig;
        }, 2000);
      } catch {
        copyPlanBtn.textContent = "Copy failed — use WhatsApp button";
      }
    });
  }

  renderSummary();

  // 5. Contact / Free Audit form -> live WhatsApp & Email links
  const fName = document.getElementById("f-name");
  const fBiz = document.getElementById("f-biz");
  const fUrl = document.getElementById("f-url");
  const fNeed = document.getElementById("f-need");
  const fMsg = document.getElementById("f-msg");
  const formWaBtn = document.getElementById("form-wa-btn");
  const formEmailBtn = document.getElementById("form-email-btn");

  function syncContactLinks() {
    const name = (fName?.value || "").trim();
    const biz = (fBiz?.value || "").trim();
    const url = (fUrl?.value || "").trim();
    const need = fNeed?.value || "Free page audit";
    const msg = (fMsg?.value || "").trim();

    const lines = ["Hello Annur Digital Agency!", `Need: ${need}`];
    if (name) lines.push(`Name: ${name}`);
    if (biz) lines.push(`Business: ${biz}`);
    if (url) lines.push(`Page/Website: ${url}`);
    if (msg) lines.push(`Details: ${msg}`);

    const body = lines.join("\n");
    if (formWaBtn) {
      formWaBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(body)}`;
    }
    if (formEmailBtn) {
      const subject = `Inquiry: ${need}${biz ? ` — ${biz}` : ""}`;
      formEmailBtn.href = `mailto:${AGENCY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  }

  [fName, fBiz, fUrl, fNeed, fMsg].forEach((el) => {
    if (el) {
      el.addEventListener("input", syncContactLinks);
      el.addEventListener("change", syncContactLinks);
    }
  });
  syncContactLinks();
})();
