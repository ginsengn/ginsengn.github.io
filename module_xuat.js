/* ============================================================================
 * module_xuat.js — LĂNG KÍNH SOI ĐIỂM MÙ NHẬN THỨC & NHỊP CHU KỲ (AI LENS)
 * Tiêu chí: Thuần tham khảo khách quan · Phi lợi nhuận · Không dẫn dắt
 * Kết nối: Tự đọc ngữ cảnh trang chính + nạp dữ liệu mở rộng từ data_tamly_chuky.html
 * ============================================================================ */
(function () {
  "use strict";

  const DATA_HTML_FILE = "data_tamly_chuky.html";
  const STORAGE_KEY_ON = "ai_lens_module_enabled";

  // 1. KHO DỮ LIỆU NỀN MẶC ĐỊNH (Chạy độc lập ngay cả khi chưa có file HTML ngoài)
  const FALLBACK_ENTRIES = [
    {
      id: "core-1",
      tag: "Nhịp Chuyển Pha · Toàn Cầu",
      contextType: "mixed", // mixed | favorable | caution | general
      title: "Vùng Giáp Ranh & Tâm Lý Nóng Vội",
      lens: "Trong mọi nền văn minh — từ lịch pháp Á Đông đến lý thuyết chu kỳ phương Tây — giai đoạn chuyển pha luôn tạo ra tín hiệu đan xen. Khi ngoại cảnh chưa ngã ngũ, tâm lý con người thường có xu hướng 'ép' sự việc phải rõ ràng ngay lập tức.",
      bias: "Thiên kiến Hành động (Action Bias): Cảm giác phải làm một điều gì đó ngay để bớt bất an, dù đứng yên quan sát mới là lựa chọn sáng suốt nhất.",
      prompt: "Nếu tạm gác mọi bảng tra cứu sang một bên trong 24 giờ, quyết định này có còn giữ nguyên sức nặng với bạn không?"
    },
    {
      id: "core-2",
      tag: "Điểm Mù Nhận Thức · Kinh Tế Hành Vi",
      contextType: "favorable",
      title: "Khi Tín Hiệu Thuận Lợi Dễ Gây Chủ Quan",
      lens: "Thuận lợi về bối cảnh giống như gió xuôi chiều: giúp con thuyền đi nhanh hơn, nhưng không thay thế được tay lái và độ bền của thân thuyền.",
      bias: "Thiên kiến Xác nhận (Confirmation Bias): Chỉ ghi nhớ những dấu hiệu ủng hộ kỳ vọng của mình và vô thức lướt qua những cảnh báo nhỏ.",
      prompt: "Bạn đang dựa vào sự chuẩn bị thực tế của bản thân, hay đang kỳ vọng vào một sự bảo đảm từ bên ngoài?"
    },
    {
      id: "core-3",
      tag: "Quán Tính Tâm Lý · Tự Chiêm Nghiệm",
      contextType: "caution",
      title: "Ác Cảm Mất Mát & Sự Căng Cứng",
      lens: "Khi đối diện với những tín hiệu bất lợi hoặc trắc trở trên mặt bằng lý thuyết, phản xạ tự nhiên của con người là lo âu hoặc tìm cách 'chống lại' quy luật bằng những giải pháp vội vàng.",
      bias: "Ác cảm Mất mát (Loss Aversion): Nỗi sợ thiệt hại thường tác động mạnh gấp đôi niềm vui đạt được, dễ dẫn tới phản ứng thái quá.",
      prompt: "Điều gì thực sự đang xảy ra trong thực tế đời sống của bạn lúc này, tách biệt hoàn toàn khỏi tên gọi của các sao hay quẻ tượng?"
    },
    {
      id: "core-4",
      tag: "Quy Luật Hệ Thống · Đông – Tây Tương Đồng",
      contextType: "general",
      title: "Bản Đồ Không Phải Là Vùng Đất",
      lens: "Mọi hệ thống tri thức cổ điển hay hiện đại đều chỉ là tấm bản đồ phác họa quy luật chung của tự nhiên. Hoàn cảnh sống, sự tỉnh táo và hành vi thực tế của mỗi cá nhân mới là vùng đất thật.",
      bias: "Ảo tưởng Kiểm soát (Illusion of Control): Tin rằng việc nắm giữ thật nhiều thông tin tra cứu đồng nghĩa với việc kiểm soát được mọi biến số.",
      prompt: "Thông tin vừa xem giúp bạn bình tĩnh và tự chủ hơn, hay đang khiến bạn phân tâm thêm?"
    }
  ];

  let externalEntries = [];
  let isLoadedHtml = false;
  let isEnabled = false;

  // Đọc trạng thái On/Off đã lưu (mặc định OFF để giữ không gian gọn gàng cho Pioneer)
  try {
    isEnabled = localStorage.getItem(STORAGE_KEY_ON) === "1";
  } catch (e) {
    isEnabled = false;
  }

  // 2. NẠP DỮ LIỆU TỪ FILE HTML CHUNG TRÊN REPOSITORY (data_tamly_chuky.html)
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
        const title = (node.querySelector(".entry-title")?.textContent || "").trim();
        const lens = (node.querySelector(".entry-lens")?.textContent || "").trim();
        const bias = (node.querySelector(".entry-bias")?.textContent || "").trim();
        const prompt = (node.querySelector(".entry-prompt")?.textContent || "").trim();
        if (title && lens) {
          parsed.push({
            id: node.getAttribute("data-id") || "ext-" + idx,
            tag: (node.getAttribute("data-tag") || "Góc Nhìn Mở Rộng").trim(),
            contextType: (node.getAttribute("data-context") || "general").trim(),
            title,
            lens,
            bias,
            prompt
          });
        }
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
    const hasCat = /cát|vượng|tướng|thuận|đại lợi/.test(bodyText);
    const hasHung = /hung|sát|phá|tuyệt|kỵ|bất lợi|xung/.test(bodyText);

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
    // Chọn theo ngày trong năm để giữ tính ổn định nhẹ nhàng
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
        max-width: 820px;
        border: 1px solid rgba(180, 160, 110, 0.35);
        border-radius: 12px;
        background: rgba(24, 26, 36, 0.88);
        color: #ecebf5;
        font-family: inherit;
        overflow: hidden;
        transition: all 0.25s ease;
      }
      @media (prefers-color-scheme: light) {
        .ai-lens-wrap {
          background: rgba(250, 248, 242, 0.95);
          color: #222;
          border-color: rgba(140, 115, 65, 0.35);
        }
      }
      .ai-lens-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 14px;
        font-size: 0.85rem;
      }
      .ai-lens-bar-left {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
      }
      .ai-lens-badge {
        font-size: 0.7rem;
        padding: 2px 7px;
        border-radius: 999px;
        border: 1px solid currentColor;
        opacity: 0.75;
      }
      .ai-lens-switch {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        border: 1px solid rgba(180, 160, 110, 0.6);
        background: transparent;
        color: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        cursor: pointer;
      }
      .ai-lens-switch[data-on="true"] {
        background: rgba(180, 160, 110, 0.22);
      }
      .ai-lens-body {
        padding: 14px 16px 16px;
        border-top: 1px dashed rgba(180, 160, 110, 0.3);
        font-size: 0.88rem;
        line-height: 1.55;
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
      }
      .ai-lens-title {
        font-size: 1rem;
        font-weight: 700;
        margin: 0 0 8px 0;
      }
      .ai-lens-block {
        margin: 8px 0;
        padding: 9px 12px;
        border-radius: 8px;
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
        font-size: 0.75rem;
        opacity: 0.8;
      }
      .ai-lens-next {
        background: transparent;
        border: 1px solid rgba(180, 160, 110, 0.5);
        color: inherit;
        border-radius: 6px;
        padding: 4px 10px;
        font-size: 0.75rem;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function renderCardContent(forceRotate = false) {
    const bodyEl = document.getElementById("aiLensBody");
    const btnEl = document.getElementById("aiLensToggleBtn");
    if (!bodyEl || !btnEl) return;

    btnEl.setAttribute("data-on", String(isEnabled));
    btnEl.textContent = isEnabled ? "● Đang Bật (Tắt gọn)" : "○ Đang Tắt (Mở xem)";

    if (!isEnabled) {
      bodyEl.classList.add("hidden");
      return;
    }

    bodyEl.classList.remove("hidden");
    const item = pickEntry(forceRotate);
    bodyEl.innerHTML = `
      <div id="aiLensCard" data-entry-id="${item.id}">
        <div class="ai-lens-tag">${item.tag}</div>
        <h4 class="ai-lens-title">${item.title}</h4>
        <p style="margin:0 0 8px 0;">${item.lens}</p>
        ${item.bias ? `<div class="ai-lens-block"><strong>Điểm mù thường gặp:</strong> ${item.bias}</div>` : ""}
        ${item.prompt ? `<div class="ai-lens-block"><strong>Gợi mở tự soi:</strong> <em>${item.prompt}</em></div>` : ""}
        <div class="ai-lens-footer">
          <span>Góc tham khảo khách quan · Không định hướng · Hữu duyên tự đối chiếu</span>
          <button type="button" class="ai-lens-next" id="aiLensNextBtn">↻ Đổi góc soi khác</button>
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
    wrap.setAttribute("aria-label", "Lăng kính tâm lý và nhịp chu kỳ");
    wrap.innerHTML = `
      <div class="ai-lens-bar">
        <div class="ai-lens-bar-left">
          <span>🧭 Lăng Kính Nhận Thức &amp; Chu Kỳ</span>
          <span class="ai-lens-badge">Tùy chọn</span>
        </div>
        <button type="button" class="ai-lens-switch" id="aiLensToggleBtn"></button>
      </div>
      <div class="ai-lens-body hidden" id="aiLensBody"></div>
    `;

    // Chèn gọn gàng vào vùng kết quả / thẻ chính của trang hoặc trước footer
    const anchor =
      document.getElementById("result") ||
      document.getElementById("modulesWrapper") ||
      document.querySelector("main") ||
      document.body;

    if (anchor === document.body) {
      document.body.appendChild(wrap);
    } else {
      anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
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

    if (isEnabled) {
      await loadExternalDataHtml();
    }
    renderCardContent(false);

    // Tự làm mới nhẹ khi dữ liệu niên biểu/tra cứu chính cập nhật
    document.addEventListener("nienbieu:ready", () => {
      if (isEnabled) renderCardContent(false);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAiLens);
  } else {
    mountAiLens();
  }
})();
