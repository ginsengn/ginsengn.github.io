/* ============================================================================
 * module_xuat.js — LĂNG KÍNH SOI ĐIỂM MÙ NHẬN THỨC & NHỊP CHU KỲ (AI LENS)
 * Tiêu chí: Thuần tham khảo khách quan · Phi lợi nhuận · Không dẫn dắt
 * Ngôn ngữ: Tự động đồng bộ VI / EN theo trang chính (APP_LANG / tc_lang)
 * Kết nối: Tự đọc ngữ cảnh trang chính + nạp dữ liệu song ngữ từ data_tamly_chuky.html
 * ============================================================================ */
(function () {
  "use strict";

  const DATA_HTML_FILE = "data_tamly_chuky.html";
  const STORAGE_KEY_ON = "ai_lens_module_enabled";

  const UI_TEXT = {
    vi: {
      barTitle: "🧭 Lăng Kính Nhận Thức & Chu Kỳ",
      badge: "Tùy chọn",
      btnOn: "● Đang Bật (Tắt gọn)",
      btnOff: "○ Đang Tắt (Mở xem)",
      lblBias: "Điểm mù thường gặp:",
      lblPrompt: "Gợi mở tự soi:",
      footerNote: "Góc tham khảo khách quan · Không định hướng · Hữu duyên tự đối chiếu",
      btnNext: "↻ Đổi góc soi khác"
    },
    en: {
      barTitle: "🧭 Cognitive Bias & Cyclical Lens",
      badge: "Optional",
      btnOn: "● Active (Collapse)",
      btnOff: "○ Off (Expand)",
      lblBias: "Common Blind Spot:",
      lblPrompt: "Self-Reflection Question:",
      footerNote: "Objective reference lens · No guidance · Read and compare at your own pace",
      btnNext: "↻ Switch Perspective"
    }
  };

  // 1. KHO DỮ LIỆU NỀN SONG NGỮ MẶC ĐỊNH
  const FALLBACK_ENTRIES = [
    {
      id: "core-1",
      contextType: "mixed",
      vi: {
        tag: "Nhịp Chuyển Pha · Toàn Cầu",
        title: "Vùng Giáp Ranh & Tâm Lý Nóng Vội",
        lens: "Trong mọi nền văn minh — từ lịch pháp Á Đông đến lý thuyết chu kỳ phương Tây — giai đoạn chuyển pha luôn tạo ra tín hiệu đan xen. Khi ngoại cảnh chưa ngã ngũ, tâm lý con người thường có xu hướng 'ép' sự việc phải rõ ràng ngay lập tức.",
        bias: "Thiên kiến Hành động (Action Bias): Cảm giác phải làm một điều gì đó ngay để bớt bất an, dù đứng yên quan sát mới là lựa chọn sáng suốt nhất.",
        prompt: "Nếu tạm gác mọi bảng tra cứu sang một bên trong 24 giờ, quyết định này có còn giữ nguyên sức nặng với bạn không?"
      },
      en: {
        tag: "Phase Transition · Cross-Cultural",
        title: "Threshold Zones & Hasty Momentum",
        lens: "Across civilizations—from Eastern calendrical cycles to Western cyclical theory—transition phases naturally carry mixed signals. When external conditions are unsettled, human psychology tends to force immediate clarity.",
        bias: "Action Bias: The urge to do something right away to relieve unease, even when quiet observation is the steadier choice.",
        prompt: "If you set every reference chart aside for 24 hours, would this decision still carry the same weight for you?"
      }
    },
    {
      id: "core-2",
      contextType: "favorable",
      vi: {
        tag: "Điểm Mù Nhận Thức · Kinh Tế Hành Vi",
        title: "Khi Tín Hiệu Thuận Lợi Dễ Gây Chủ Quan",
        lens: "Thuận lợi về bối cảnh giống như gió xuôi chiều: giúp con thuyền đi nhanh hơn, nhưng không thay thế được tay lái và độ bền của thân thuyền.",
        bias: "Thiên kiến Xác nhận (Confirmation Bias): Chỉ ghi nhớ những dấu hiệu ủng hộ kỳ vọng của mình và vô thức lướt qua những cảnh báo nhỏ.",
        prompt: "Bạn đang dựa vào sự chuẩn bị thực tế của bản thân, hay đang kỳ vọng vào một sự bảo đảm từ bên ngoài?"
      },
      en: {
        tag: "Cognitive Blind Spot · Behavioral Lens",
        title: "When Favorable Signals Encourage Overconfidence",
        lens: "A supportive backdrop is like a tailwind: it helps a vessel move faster, but never replaces steady steering or hull strength.",
        bias: "Confirmation Bias: Noticing only cues that match existing expectations while overlooking minor warning signs.",
        prompt: "Are you leaning on your own real preparation, or expecting a guarantee from external conditions?"
      }
    },
    {
      id: "core-3",
      contextType: "caution",
      vi: {
        tag: "Quán Tính Tâm Lý · Tự Chiêm Nghiệm",
        title: "Ác Cảm Mất Mát & Sự Căng Cứng",
        lens: "Khi đối diện với những tín hiệu bất lợi hoặc trắc trở trên mặt bằng lý thuyết, phản xạ tự nhiên của con người là lo âu hoặc tìm cách 'chống lại' quy luật bằng những giải pháp vội vàng.",
        bias: "Ác cảm Mất mát (Loss Aversion): Nỗi sợ thiệt hại thường tác động mạnh gấp đôi niềm vui đạt được, dễ dẫn tới phản ứng thái quá.",
        prompt: "Điều gì thực sự đang xảy ra trong thực tế đời sống của bạn lúc này, tách biệt hoàn toàn khỏi tên gọi của các sao hay quẻ tượng?"
      },
      en: {
        tag: "Psychological Inertia · Self-Inquiry",
        title: "Loss Aversion & Rigidity",
        lens: "When facing unfavorable or clashing indicators on paper, a common reflex is anxiety or rushing into reactive 'fixes' to force an outcome.",
        bias: "Loss Aversion: Potential losses typically weigh roughly twice as heavily as equivalent gains, often triggering overreaction.",
        prompt: "What is actually happening in your real-world situation right now, apart from any technical label or symbol?"
      }
    },
    {
      id: "core-4",
      contextType: "general",
      vi: {
        tag: "Quy Luật Hệ Thống · Đông – Tây Tương Đồng",
        title: "Bản Đồ Không Phải Là Vùng Đất",
        lens: "Mọi hệ thống tri thức cổ điển hay hiện đại đều chỉ là tấm bản đồ phác họa quy luật chung của tự nhiên. Hoàn cảnh sống, sự tỉnh táo và hành vi thực tế của mỗi cá nhân mới là vùng đất thật.",
        bias: "Ảo tưởng Kiểm soát (Illusion of Control): Tin rằng việc nắm giữ thật nhiều thông tin tra cứu đồng nghĩa với việc kiểm soát được mọi biến số.",
        prompt: "Thông tin vừa xem giúp bạn bình tĩnh và tự chủ hơn, hay đang khiến bạn phân tâm thêm?"
      },
      en: {
        tag: "Systems Principle · Universal Pattern",
        title: "The Map Is Not the Territory",
        lens: "Classical and modern frameworks alike are maps sketching general patterns of nature. Real context, clarity, and everyday conduct are the actual terrain.",
        bias: "Illusion of Control: Assuming that gathering more reference indicators equals controlling every real-world variable.",
        prompt: "Does what you just read leave you calmer and more self-reliant, or merely more distracted?"
      }
    }
  ];

  let externalEntries = [];
  let isLoadedHtml = false;
  let isEnabled = false;
  let lastLang = getCurrentLang();

  try {
    isEnabled = localStorage.getItem(STORAGE_KEY_ON) === "1";
  } catch (e) {
    isEnabled = false;
  }

  function getCurrentLang() {
    try {
      if (window.TraCuuApp && typeof window.TraCuuApp.getLang === "function") {
        const l = window.TraCuuApp.getLang();
        if (l === "en" || l === "vi") return l;
      }
    } catch (e) {}
    if (typeof window.APP_LANG === "string" && (window.APP_LANG === "en" || window.APP_LANG === "vi")) {
      return window.APP_LANG;
    }
    try {
      const saved = localStorage.getItem("tc_lang");
      if (saved === "en" || saved === "vi") return saved;
    } catch (e) {}
    const htmlLang = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    return htmlLang.startsWith("en") ? "en" : "vi";
  }

  function pickLangField(node, lang, className) {
    const specific = node.querySelector(`[data-lang="${lang}"] .${className}`);
    if (specific && specific.textContent.trim()) return specific.textContent.trim();
    const fallback = node.querySelector(`.${className}`);
    return fallback ? fallback.textContent.trim() : "";
  }

  function isUnfilledSlot(viObj, enObj) {
    const tVi = viObj.title || "";
    const lVi = viObj.lens || "";
    const tEn = enObj.title || "";
    const lEn = enObj.lens || "";
    const viEmpty = !tVi || !lVi || /^Chờ data Age\d+$/i.test(tVi) || /^Chưa nạp dữ liệu Age\d+\.$/i.test(lVi);
    const enEmpty = !tEn || !lEn || /^Pending data Age\d+$/i.test(tEn) || /^No data loaded for Age\d+\.$/i.test(lEn);
    return viEmpty && enEmpty;
  }

  // 2. NẠP DỮ LIỆU SONG NGỮ TỪ FILE HTML CHUNG (data_tamly_chuky.html)
  async function loadExternalDataHtml() {
    if (isLoadedHtml) return;
    try {
      const res = await fetch(DATA_HTML_FILE, { cache: "no-cache" });
      if (!res.ok) return;
      const htmlText = await res.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlText, "text/html");
      const nodes = doc.querySelectorAll(".ai-lens-entry");
      const parsed = [];

      nodes.forEach((node, idx) => {
        const ageAttr = (node.getAttribute("data-age") || "").trim();
        const defaultTagVi = (node.getAttribute("data-tag-vi") || node.getAttribute("data-tag") || "Góc Nhìn Mở Rộng").trim();
        const defaultTagEn = (node.getAttribute("data-tag-en") || node.getAttribute("data-tag") || "Extended Perspective").trim();

        const vi = {
          tag: ageAttr && !defaultTagVi.startsWith(ageAttr) ? `${ageAttr} · ${defaultTagVi}` : defaultTagVi,
          title: pickLangField(node, "vi", "entry-title"),
          lens: pickLangField(node, "vi", "entry-lens"),
          bias: pickLangField(node, "vi", "entry-bias"),
          prompt: pickLangField(node, "vi", "entry-prompt")
        };

        const en = {
          tag: ageAttr && !defaultTagEn.startsWith(ageAttr) ? `${ageAttr} · ${defaultTagEn}` : defaultTagEn,
          title: pickLangField(node, "en", "entry-title") || vi.title,
          lens: pickLangField(node, "en", "entry-lens") || vi.lens,
          bias: pickLangField(node, "en", "entry-bias") || vi.bias,
          prompt: pickLangField(node, "en", "entry-prompt") || vi.prompt
        };

        if (isUnfilledSlot(vi, en)) return;

        parsed.push({
          id: node.getAttribute("data-id") || ageAttr || ("ext-" + idx),
          age: ageAttr,
          contextType: (node.getAttribute("data-context") || "general").trim(),
          vi,
          en
        });
      });

      if (parsed.length > 0) {
        externalEntries = parsed;
      }
      isLoadedHtml = true;
    } catch (e) {
      // Im lặng dùng kho FALLBACK_ENTRIES nếu file HTML chưa được tạo trên Repo
    }
  }

  // 3. QUAN SÁT NGỮ CẢNH HIỆN TẠI TRÊN TRANG CHÍNH (KHÔNG CAN THIỆP CODE GỐC)
  function detectPageContext() {
    const bodyText = (document.body?.innerText || "").toLowerCase();
    const hasCat = /cát|vượng|tướng|thuận|đại lợi|auspicious|favorable|prosper/.test(bodyText);
    const hasHung = /hung|sát|phá|tuyệt|kỵ|bất lợi|xung|inauspicious|affliction|clash|avoid/.test(bodyText);

    if (hasCat && hasHung) return "mixed";
    if (hasCat && !hasHung) return "favorable";
    if (hasHung && !hasCat) return "caution";
    return "general";
  }

  function pickEntry(forceRotate = false) {
    const pool = externalEntries.length > 0 ? [...externalEntries, ...FALLBACK_ENTRIES] : FALLBACK_ENTRIES;
    const ctx = detectPageContext();
    const matched = pool.filter(item => item.contextType === ctx || item.contextType === "general");
    const list = matched.length > 0 ? matched : pool;

    if (forceRotate && list.length > 1) {
      const curId = document.getElementById("aiLensCard")?.getAttribute("data-entry-id");
      const others = list.filter(x => x.id !== curId);
      return others[Math.floor(Math.random() * others.length)];
    }
    const daySeed = Math.floor(Date.now() / 86400000);
    return list[daySeed % list.length];
  }

  // 4. DỰNG GIAO DIỆN QUẢN TRỊ KHÔNG GIAN (ON / OFF)
  function injectStyles() {
    if (document.getElementById("aiLensStyles")) return;
    const style = document.createElement("style");
    style.id = "aiLensStyles";
    style.textContent = `
      .ai-lens-wrap {
        margin: 14px auto;
        max-width: 1180px;
        border: 1px solid rgba(180, 160, 110, 0.35);
        border-radius: 16px;
        background: rgba(27, 29, 56, 0.92);
        color: #ecebf5;
        font-family: inherit;
        overflow: hidden;
        box-shadow: 0 6px 22px rgba(22, 25, 54, 0.07);
        transition: all 0.25s ease;
      }
      @media (prefers-color-scheme: light) {
        .ai-lens-wrap {
          background: rgba(255, 254, 250, 0.96);
          color: #1e1c2a;
          border-color: rgba(197, 145, 36, 0.4);
        }
      }
      .ai-lens-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 11px 16px;
        font-size: 0.88rem;
      }
      .ai-lens-bar-left {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 700;
      }
      .ai-lens-badge {
        font-size: 0.72rem;
        padding: 2px 8px;
        border-radius: 999px;
        border: 1px solid currentColor;
        opacity: 0.75;
      }
      .ai-lens-switch {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 13px;
        border-radius: 999px;
        border: 1px solid rgba(197, 145, 36, 0.65);
        background: transparent;
        color: inherit;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        box-shadow: none;
      }
      .ai-lens-switch[data-on="true"] {
        background: rgba(197, 145, 36, 0.22);
      }
      .ai-lens-body {
        padding: 14px 16px 16px;
        border-top: 1px dashed rgba(197, 145, 36, 0.35);
        font-size: 0.9rem;
        line-height: 1.58;
      }
      .ai-lens-body.hidden {
        display: none;
      }
      .ai-lens-tag {
        font-size: 0.74rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        opacity: 0.75;
        margin-bottom: 4px;
        font-weight: 700;
      }
      .ai-lens-title {
        font-size: 1.02rem;
        font-weight: 800;
        margin: 0 0 8px 0;
      }
      .ai-lens-block {
        margin: 8px 0;
        padding: 10px 12px;
        border-radius: 10px;
        background: rgba(128, 128, 128, 0.1);
      }
      .ai-lens-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
        padding-top: 8px;
        border-top: 1px solid rgba(128, 128, 128, 0.18);
        font-size: 0.76rem;
        opacity: 0.82;
      }
      .ai-lens-next {
        background: transparent;
        border: 1px solid rgba(197, 145, 36, 0.55);
        color: inherit;
        border-radius: 8px;
        padding: 5px 11px;
        font-size: 0.76rem;
        font-weight: 600;
        cursor: pointer;
        box-shadow: none;
      }
    `;
    document.head.appendChild(style);
  }

  function renderCardContent(forceRotate = false) {
    const lang = getCurrentLang();
    lastLang = lang;
    const ui = UI_TEXT[lang] || UI_TEXT.vi;

    const titleEl = document.getElementById("aiLensBarTitle");
    const badgeEl = document.getElementById("aiLensBadgeText");
    const bodyEl = document.getElementById("aiLensBody");
    const btnEl = document.getElementById("aiLensToggleBtn");
    if (!bodyEl || !btnEl) return;

    if (titleEl) titleEl.textContent = ui.barTitle;
    if (badgeEl) badgeEl.textContent = ui.badge;
    btnEl.setAttribute("data-on", String(isEnabled));
    btnEl.textContent = isEnabled ? ui.btnOn : ui.btnOff;

    if (!isEnabled) {
      bodyEl.classList.add("hidden");
      return;
    }

    bodyEl.classList.remove("hidden");
    const entry = pickEntry(forceRotate);
    const view = entry[lang] || entry.vi;

    bodyEl.innerHTML = `
      <div id="aiLensCard" data-entry-id="${entry.id}">
        <div class="ai-lens-tag">${view.tag}</div>
        <h4 class="ai-lens-title">${view.title}</h4>
        <p style="margin:0 0 8px 0;">${view.lens}</p>
        ${view.bias ? `<div class="ai-lens-block"><strong>${ui.lblBias}</strong> ${view.bias}</div>` : ""}
        ${view.prompt ? `<div class="ai-lens-block"><strong>${ui.lblPrompt}</strong> <em>${view.prompt}</em></div>` : ""}
        <div class="ai-lens-footer">
          <span>${ui.footerNote}</span>
          <button type="button" class="ai-lens-next" id="aiLensNextBtn">${ui.btnNext}</button>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById("aiLensNextBtn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => renderCardContent(true));
    }
  }

  async function mountAiLens() {
    if (document.getElementById("aiLensContainer")) return;
    injectStyles();

    const wrap = document.createElement("section");
    wrap.id = "aiLensContainer";
    wrap.className = "ai-lens-wrap";
    wrap.setAttribute("aria-label", "Cognitive & Cyclical Lens");
    wrap.innerHTML = `
      <div class="ai-lens-bar">
        <div class="ai-lens-bar-left">
          <span id="aiLensBarTitle"></span>
          <span class="ai-lens-badge" id="aiLensBadgeText"></span>
        </div>
        <button type="button" class="ai-lens-switch" id="aiLensToggleBtn"></button>
      </div>
      <div class="ai-lens-body hidden" id="aiLensBody"></div>
    `;

    const anchor =
      document.getElementById("analysisResult") ||
      document.getElementById("result") ||
      document.querySelector(".fab-dock") ||
      document.body;

    if (anchor === document.body) {
      document.body.appendChild(wrap);
    } else {
      anchor.parentNode.insertBefore(wrap, anchor);
    }

    document.getElementById("aiLensToggleBtn").addEventListener("click", async () => {
      isEnabled = !isEnabled;
      try {
        localStorage.setItem(STORAGE_KEY_ON, isEnabled ? "1" : "0");
      } catch (e) {}
      if (isEnabled && !isLoadedHtml) {
        await loadExternalDataHtml();
      }
      renderCardContent(false);
    });

    // Bắt sự kiện click nút đổi ngôn ngữ VI/EN trên trang chính để cập nhật ngay
    document.addEventListener("click", (ev) => {
      const target = ev.target?.closest("#btnLangVi, #btnLangEn, .lang-btn");
      if (target) {
        setTimeout(() => {
          if (getCurrentLang() !== lastLang) renderCardContent(false);
        }, 0);
      }
    });

    document.addEventListener("nienbieu:ready", () => {
      renderCardContent(false);
    });

    if (isEnabled) {
      await loadExternalDataHtml();
    }
    renderCardContent(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAiLens);
  } else {
    mountAiLens();
  }
})();
