(function () {
  const DATA = window.PETAL_APP;
  const root = document.getElementById("petal-app-root");
  if (!DATA || !root) return;

  const DEFAULT_RINGTONE_URL = "https://cdn.jsdelivr.net/gh/may-do-nhip-tim-mc/petal@main/ringtone.mp3";

  const esc = (v) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const num = (v, fb = 0) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fb;
  };

  const fmtTime = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  let uidCounter = 0;
  const uid = (p) => `${p}_${++uidCounter}`;

  const MILESTONES = [
    { min: 0, max: 2, id: 0, name: "Hạt Chờ Nảy", sub: "Cần 3 ngày nhắn 2 chiều để bật chuỗi", accent: "#94a3b8" },
    { min: 3, max: 9, id: 1, name: "Hạt Mầm Khởi Đầu", sub: "Mốc 3 ngày · Chuỗi đã kích hoạt", accent: "#a3e635" },
    { min: 10, max: 29, id: 2, name: "Mầm Xanh Hé Nở", sub: "Mốc 10 ngày · Nhú hai lá mầm đầu tiên", accent: "#4ade80" },
    { min: 30, max: 69, id: 3, name: "Chồi Non Vươn Lá", sub: "Mốc 30 ngày · Thân vững và đọng sương", accent: "#2dd4bf" },
    { min: 70, max: 119, id: 4, name: "Nụ Hoa Chớm Sắc", sub: "Mốc 70 ngày · Nụ hoa bắt đầu tụ hương", accent: "#f472b6" },
    { min: 120, max: 199, id: 5, name: "Đóa Hoa Nở Rộ", sub: "Mốc 120 ngày · Cánh hoa bung sắc trọn vẹn", accent: "#fb7185" },
    { min: 200, max: 364, id: 6, name: "Khóm Hoa Lấp Lánh", sub: "Mốc 200 ngày · Nở đôi kèm đom đóm đêm", accent: "#c084fc" },
    { min: 365, max: 499, id: 7, name: "Cây Hoa Niên Kỷ", sub: "Mốc 365 ngày · Tròn một năm đồng hành", accent: "#fbbf24" },
    { min: 500, max: 99999, id: 8, name: "Đóa Hoa Bất Diệt", sub: "Mốc 500+ ngày · Hào quang vĩnh cửu", accent: "#38bdf8" }
  ];

  const activeLimitedKeys = Array.isArray(DATA.limitedOpen) ? DATA.limitedOpen : [];
  const limitedDaysLeft = num(DATA.limitedDaysLeft, 0);

  function getLimitedState(item, key, owned) {
    if (!item.limitedEvent) return { isLimited: false, locked: false, badge: "" };
    const isOpen = activeLimitedKeys.includes(key) || (DATA.activeEventKey && DATA.activeEventKey === item.eventKey && limitedDaysLeft > 0);
    if (owned) return { isLimited: true, locked: false, badge: "LIMITED" };
    if (isOpen) {
      const dl = limitedDaysLeft > 0 ? limitedDaysLeft : 3;
      return { isLimited: true, locked: false, badge: `LIMITED · ${dl}d`, sub: `Đang mở 3 ngày (${item.limitedEvent})` };
    }
    return { isLimited: true, locked: true, badge: "LIMITED", sub: `Mở 3 ngày dịp ${item.limitedEvent}` };
  }

  // Cute, gentle minimalist eye SVG icon (clean rounded contour + sparkly pupil, NOT creepy)
  function renderCuteEyeSVG() {
    return `
      <svg viewBox="0 0 28 20" width="18" height="13" style="vertical-align:-2px;margin-right:4px;flex-shrink:0" aria-hidden="true">
        <path d="M2.5 10.5 C5.8 4.6 10.2 2.8 14 2.8 C17.8 2.8 22.2 4.6 25.5 10.5 C22.2 16 17.8 17.6 14 17.6 C10.2 17.6 5.8 16 2.5 10.5 Z"
              fill="rgba(196,181,253,0.16)" stroke="#e2e8f0" stroke-width="1.7" stroke-linejoin="round"/>
        <circle cx="14" cy="10.2" r="4.3" fill="#c4b5fd" opacity="0.92"/>
        <circle cx="14" cy="10.2" r="2.3" fill="#1e1b4b"/>
        <circle cx="12.5" cy="8.7" r="1.25" fill="#ffffff"/>
        <circle cx="15.4" cy="11.4" r="0.65" fill="#ffffff" opacity="0.85"/>
        <path d="M22.2 5.4 L24.6 3.5 M24.4 7.7 L26.6 6.8" stroke="#cbd5e1" stroke-width="1.25" stroke-linecap="round"/>
      </svg>`;
  }

  // Shared micro-helpers for delicate botanical frames
  function drawBlossom(cx, cy, r, c1, c2, center) {
    let p = "";
    for (let i = 0; i < 5; i++) {
      p += `<ellipse cx="0" cy="${-r * 0.54}" rx="${r * 0.36}" ry="${r * 0.5}" transform="rotate(${i * 72})" fill="${i % 2 === 0 ? c1 : c2}"/>`;
    }
    return `<g transform="translate(${cx},${cy})">${p}<circle r="${r * 0.25}" fill="${center}"/></g>`;
  }

  function drawStrawberry(cx, cy, s, rot, gradId) {
    return `
      <g transform="translate(${cx},${cy}) rotate(${rot}) scale(${s})">
        <path d="M0 -7.5 C6.8 -7.5 8.5 -0.8 4.8 5.8 C2 9.6 -2 9.6 -4.8 5.8 C-8.5 -0.8 -6.8 -7.5 0 -7.5 Z" fill="url(#${gradId})" stroke="#ffe4e6" stroke-width="0.6"/>
        <ellipse cx="-2.1" cy="-2.4" rx="1.4" ry="2.8" transform="rotate(-16 -2.1 -2.4)" fill="#fff" opacity="0.32"/>
        <path d="M-5.2 -6.6 L-1.6 -3.8 L0 -5.8 L1.6 -3.8 L5.2 -6.6 L2.2 -9 L0 -7 L-2.2 -9 Z" fill="#4ade80" stroke="#15803d" stroke-width="0.45"/>
        <circle cx="-2.1" cy="-0.4" r="0.68" fill="#fef08a"/><circle cx="2" cy="0.2" r="0.68" fill="#fef08a"/>
        <circle cx="0" cy="3.4" r="0.68" fill="#fef08a"/>
      </g>`;
  }

  function drawSunflower(cx, cy, r, rot = 0) {
    let petals = "";
    for (let i = 0; i < 12; i++) {
      const a = rot + i * 30;
      petals += `<ellipse cx="0" cy="${-r * 0.7}" rx="${r * 0.23}" ry="${r * 0.5}" transform="rotate(${a})" fill="${i % 2 === 0 ? "#facc15" : "#f59e0b"}"/>`;
    }
    return `<g transform="translate(${cx},${cy})">${petals}<circle r="${r * 0.42}" fill="#451a03" stroke="#92400e" stroke-width="0.8"/></g>`;
  }

  // =========================================================================
  // 1. ETHEREAL DISCORD-GRADE SVG AVATAR FRAMES (SOFT GLOWS & CLEAN SILHOUETTES)
  // =========================================================================
  const FRAMES = {
    default: {
      label: "Mặc định",
      dewPrice: "Miễn phí",
      giftPrice: "—",
      ringBg: "rgba(148,163,184,0.20)",
      svg: () => `
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="rgba(148,163,184,0.42)" stroke-width="2"/>
        <circle cx="50" cy="50" r="43" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="0.9"/>
      `
    },
    sprout: {
      label: "Vòng Mầm Sương",
      dewPrice: "150 💧",
      giftPrice: "39.000₫ / $1.99",
      ringBg: "rgba(74,222,128,0.16)",
      svg: (id) => `
        <defs>
          <filter id="${id}_b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.8" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <linearGradient id="${id}_g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#bbf7d0"/><stop offset="50%" stop-color="#4ade80"/><stop offset="100%" stop-color="#15803d"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.8" fill="none" stroke="url(#${id}_g)" stroke-width="2.8" filter="url(#${id}_b)"/>
        <circle cx="50" cy="50" r="43.5" fill="none" stroke="#dcfce7" stroke-width="0.9" stroke-dasharray="5 6" opacity="0.6" class="pt-spin-slow"/>
        <path d="M50 10.5 C43 3 34 5.5 35.5 11.5 C38 16.5 45.5 14 50 10.5 Z" fill="#4ade80" stroke="#dcfce7" stroke-width="0.7"/>
        <path d="M50 10.5 C57 3 66 5.5 64.5 11.5 C62 16.5 54.5 14 50 10.5 Z" fill="#86efac" stroke="#dcfce7" stroke-width="0.7"/>
        <circle cx="22" cy="24" r="2.2" fill="#e0f2fe" class="pt-pulse"/>
        <circle cx="78" cy="76" r="2" fill="#bbf7d0" class="pt-pulse"/>
      `
    },
    berry_bunny: {
      label: "Thỏ Dâu Ngọt",
      dewPrice: "260 💧",
      giftPrice: "59.000₫ / $2.99",
      ringBg: "rgba(74,222,128,0.14)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_vn" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#86efac"/><stop offset="50%" stop-color="#22c55e"/><stop offset="100%" stop-color="#166534"/>
          </linearGradient>
          <radialGradient id="${id}_st" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#fda4af"/><stop offset="52%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#9f1239"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="#14532d" stroke-width="4.4"/>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_vn)" stroke-width="2.6"/>
        <path d="M16 34 C9 30 9 22 17 24 C20 26 20 31 16 34 Z" fill="#4ade80" stroke="#15803d" stroke-width="0.6"/>
        <path d="M84 44 C92 41 92 50 84 52 C80 50 80 46 84 44 Z" fill="#22c55e" stroke="#14532d" stroke-width="0.6"/>
        <path d="M62 88 C66 95 74 93 73 86 C70 83 65 84 62 88 Z" fill="#4ade80" stroke="#14532d" stroke-width="0.6"/>
        <!-- Strawberries tucked neatly on top-left & top-right -->
        ${drawStrawberry(23, 21, 0.9, -24, `${id}_st`)}
        ${drawStrawberry(77, 21, 0.92, 24, `${id}_st`)}
        ${drawBlossom(34, 14, 5.8, "#ffffff", "#fff1f2", "#fde047")}
        ${drawBlossom(84, 31, 5.6, "#ffffff", "#fff1f2", "#fbbf24")}
        <!-- Tiny chibi pink-white bunny sitting neatly at bottom-left like Discord ref -->
        <g transform="translate(22,76)">
          <ellipse cx="-4" cy="-9" rx="2.7" ry="6.8" transform="rotate(-12 -4 -9)" fill="#fff5f5" stroke="#fecdd3" stroke-width="0.75"/>
          <ellipse cx="-4" cy="-8.6" rx="1.2" ry="4.2" transform="rotate(-12 -4 -8.6)" fill="#fda4af"/>
          <ellipse cx="3.6" cy="-9.2" rx="2.7" ry="6.8" transform="rotate(10 3.6 -9.2)" fill="#fff5f5" stroke="#fecdd3" stroke-width="0.75"/>
          <ellipse cx="3.6" cy="-8.8" rx="1.2" ry="4.2" transform="rotate(10 3.6 -8.8)" fill="#fda4af"/>
          <ellipse cx="0" cy="0" rx="8.2" ry="6.8" fill="#fffafa" stroke="#fecdd3" stroke-width="0.8"/>
          <circle cx="-2.8" cy="-0.4" r="1.05" fill="#4c1d2e"/><circle cx="2.8" cy="-0.4" r="1.05" fill="#4c1d2e"/>
          <ellipse cx="-4.6" cy="1.5" rx="1.6" ry="0.9" fill="#fda4af" opacity="0.82"/>
          <ellipse cx="4.6" cy="1.5" rx="1.6" ry="0.9" fill="#fda4af" opacity="0.82"/>
          <path d="M-1.2 1.4 Q0 2.5 1.2 1.4" fill="none" stroke="#9f1239" stroke-width="0.8" stroke-linecap="round"/>
        </g>
        ${drawStrawberry(35, 86, 0.72, 16, `${id}_st`)}
      `
    },
    lily_valley: {
      label: "Hoa Linh Lan Băng",
      dewPrice: "320 💧",
      giftPrice: "79.000₫ / $3.99",
      ringBg: "rgba(147,197,253,0.18)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="${id}_arc" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.95"/>
            <stop offset="55%" stop-color="#e0f2fe" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#f5d0fe" stop-opacity="0.85"/>
          </linearGradient>
        </defs>
        <!-- Ethereal glowing crescent stem curving up left side & arching over top -->
        <path d="M46 90 C17 87 8 62 11 40 C15 16 38 7 62 12 C74 15 82 22 86 29" fill="none" stroke="url(#${id}_arc)" stroke-width="3.2" stroke-linecap="round" filter="url(#${id}_gl)"/>
        <path d="M42 88 C22 83 14 66 15 48" fill="none" stroke="#bae6fd" stroke-width="5.2" stroke-linecap="round" opacity="0.32" filter="url(#${id}_gl)"/>
        <!-- Delicate drooping lily-of-the-valley bell blossoms -->
        <g filter="url(#${id}_gl)">
          <path d="M27 17 C24 22 25 26 29 27 C33 26 34 22 31 17 Z" fill="#f0f9ff" stroke="#93c5fd" stroke-width="0.7"/>
          <path d="M43 10 C40 15 41 19 45 20 C49 19 50 15 47 10 Z" fill="#ffffff" stroke="#a5b4fc" stroke-width="0.7"/>
          <path d="M60 11 C57 16 58 20 62 21 C66 20 67 16 64 11 Z" fill="#f5f3ff" stroke="#c4b5fd" stroke-width="0.7"/>
          <path d="M74 17 C72 22 73 25 76 26 C80 25 81 21 78 17 Z" fill="#fce7f3" stroke="#f9a8d4" stroke-width="0.7"/>
          <path d="M13 38 C17 38 20 41 19 45 C16 47 12 46 11 42 Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="0.6"/>
          <path d="M15 58 C19 58 22 61 21 65 C18 67 14 66 13 62 Z" fill="#ffffff" stroke="#93c5fd" stroke-width="0.6"/>
        </g>
        <path d="M84 26 L85.5 29 L88.5 30 L85.5 31 L84 34 L82.5 31 L79.5 30 L82.5 29 Z" fill="#fff" class="pt-pulse"/>
        <circle cx="24" cy="76" r="1.8" fill="#e0f2fe" class="pt-pulse"/>
        <circle cx="52" cy="8" r="1.4" fill="#fbcfe8" class="pt-pulse"/>
      `
    },
    violet_aura: {
      label: "Cực Quang Mờ Ảo",
      dewPrice: "360 💧",
      giftPrice: "89.000₫ / $4.49",
      ringBg: "rgba(168,85,247,0.18)",
      svg: (id) => `
        <defs>
          <filter id="${id}_soft" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4.8"/>
          </filter>
          <filter id="${id}_crisp" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="${id}_ribL" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stop-color="#f472b6" stop-opacity="0"/>
            <stop offset="30%" stop-color="#c084fc" stop-opacity="0.72"/>
            <stop offset="68%" stop-color="#a855f7" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="#e0f2fe" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="${id}_ribR" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0"/>
            <stop offset="35%" stop-color="#a855f7" stop-opacity="0.78"/>
            <stop offset="72%" stop-color="#f0abfc" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="${id}_halo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.85"/>
            <stop offset="50%" stop-color="#c084fc" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#f472b6" stop-opacity="0.75"/>
          </linearGradient>
        </defs>
        <!-- Wide feathered atmospheric aurora veil (mờ ảo) -->
        <circle cx="50" cy="50" r="41" fill="none" stroke="url(#${id}_halo)" stroke-width="7.5" opacity="0.45" filter="url(#${id}_soft)"/>
        <path d="M13 84 C6 60 7 32 19 14 C25 28 22 58 20 84 Z" fill="url(#${id}_ribL)" opacity="0.65" filter="url(#${id}_soft)"/>
        <path d="M87 84 C94 60 93 30 80 13 C74 28 78 58 80 84 Z" fill="url(#${id}_ribR)" opacity="0.65" filter="url(#${id}_soft)"/>
        <path d="M24 14 C40 4 60 4 76 14" fill="none" stroke="#e9d5ff" stroke-width="5" stroke-linecap="round" opacity="0.55" filter="url(#${id}_soft)"/>
        <!-- Delicate inner luminous silk filaments -->
        <circle cx="50" cy="50" r="39.8" fill="none" stroke="url(#${id}_halo)" stroke-width="1.6" opacity="0.88" filter="url(#${id}_crisp)"/>
        <path d="M14 70 C10 50 12 30 22 18" fill="none" stroke="#f5d0fe" stroke-width="1.2" stroke-linecap="round" opacity="0.75" filter="url(#${id}_crisp)"/>
        <path d="M86 70 C90 48 88 28 77 17" fill="none" stroke="#bae6fd" stroke-width="1.2" stroke-linecap="round" opacity="0.75" filter="url(#${id}_crisp)"/>
        <!-- Fine shimmering starlight dust -->
        <path d="M19 25 L20.4 28.4 L23.8 29.8 L20.4 31.2 L19 34.6 L17.6 31.2 L14.2 29.8 L17.6 28.4 Z" fill="#ffffff" class="pt-pulse"/>
        <path d="M82 62 L83.3 65 L86.3 66.3 L83.3 67.6 L82 70.6 L80.7 67.6 L77.7 66.3 L80.7 65 Z" fill="#fef08a" class="pt-pulse"/>
        <circle cx="76" cy="20" r="1.4" fill="#e0f2fe" class="pt-pulse"/>
        <circle cx="24" cy="74" r="1.3" fill="#f5d0fe" class="pt-pulse"/>
        <circle cx="50" cy="8.5" r="1.2" fill="#ffffff" class="pt-pulse"/>
        <circle cx="88" cy="44" r="1" fill="#c4b5fd" class="pt-pulse"/>
      `
    },
    nebula_mist: {
      label: "Mây Hồng Tinh Vân",
      dewPrice: "350 💧",
      giftPrice: "89.000₫ / $4.49",
      ringBg: "rgba(236,72,153,0.16)",
      svg: (id) => `
        <defs>
          <filter id="${id}_blur" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4.2"/>
          </filter>
          <radialGradient id="${id}_p1" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stop-color="#fdf2f8" stop-opacity="0.95"/>
            <stop offset="48%" stop-color="#f472b6" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#7c3aed" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="${id}_p2" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.8"/>
            <stop offset="55%" stop-color="#a855f7" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#312e81" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${id}_ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fbcfe8" stop-opacity="0.85"/>
            <stop offset="55%" stop-color="#c084fc" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#7dd3fc" stop-opacity="0.65"/>
          </linearGradient>
        </defs>
        <!-- Soft gossamer ring + feathered pink-violet nebula clouds (ZERO hard outlines!) -->
        <circle cx="50" cy="50" r="40.5" fill="none" stroke="url(#${id}_ring)" stroke-width="4.5" opacity="0.45" filter="url(#${id}_blur)"/>
        <circle cx="50" cy="50" r="39.8" fill="none" stroke="url(#${id}_ring)" stroke-width="1.6" opacity="0.85"/>
        <g filter="url(#${id}_blur)">
          <circle cx="24" cy="76" r="14" fill="url(#${id}_p1)"/>
          <circle cx="36" cy="83" r="11" fill="url(#${id}_p1)"/>
          <circle cx="17" cy="65" r="10" fill="url(#${id}_p2)"/>
          <circle cx="78" cy="24" r="11" fill="url(#${id}_p2)" opacity="0.75"/>
        </g>
        <path d="M77 73 L78.6 76.8 L82.4 78.4 L78.6 80 L77 83.8 L75.4 80 L71.6 78.4 L75.4 76.8 Z" fill="#fff" class="pt-pulse"/>
        <circle cx="28" cy="16" r="1.4" fill="#fce7f3" class="pt-pulse"/>
        <circle cx="84" cy="34" r="1.2" fill="#e0f2fe" class="pt-pulse"/>
      `
    },
    moon_clouds: {
      label: "Trăng Mây Bạc",
      dewPrice: "340 💧",
      giftPrice: "79.000₫ / $3.99",
      ringBg: "rgba(148,163,184,0.18)",
      svg: (id) => `
        <defs>
          <filter id="${id}_mist" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.4"/></filter>
          <filter id="${id}_gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <radialGradient id="${id}_cl" cx="40%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.9"/>
            <stop offset="55%" stop-color="#94a3b8" stop-opacity="0.62"/>
            <stop offset="100%" stop-color="#1e293b" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" stroke-width="3.2" opacity="0.32" filter="url(#${id}_mist)"/>
        <circle cx="50" cy="50" r="39.8" fill="none" stroke="rgba(226,232,240,0.82)" stroke-width="1.6"/>
        <g filter="url(#${id}_mist)">
          <circle cx="24" cy="77" r="12" fill="url(#${id}_cl)"/>
          <circle cx="38" cy="84" r="10.5" fill="url(#${id}_cl)"/>
          <circle cx="72" cy="80" r="10" fill="url(#${id}_cl)" opacity="0.8"/>
          <circle cx="78" cy="22" r="9" fill="url(#${id}_cl)" opacity="0.65"/>
        </g>
        <path d="M27 65 A9.5 9.5 0 1 0 37 77 A7.4 7.4 0 1 1 27 65 Z" fill="#fefce8" filter="url(#${id}_gl)"/>
        <path d="M52 8 L53.2 11 L56.2 12.2 L53.2 13.4 L52 16.4 L50.8 13.4 L47.8 12.2 L50.8 11 Z" fill="#fff" class="pt-pulse"/>
        <circle cx="84" cy="64" r="1.3" fill="#e2e8f0" class="pt-pulse"/>
      `
    },
    soap_bubble: {
      label: "Bong Bóng Ánh Sắc",
      dewPrice: "300 💧",
      giftPrice: "69.000₫ / $3.49",
      ringBg: "rgba(56,189,248,0.14)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <linearGradient id="${id}_ir" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.95"/>
            <stop offset="38%" stop-color="#f9a8d4" stop-opacity="0.82"/>
            <stop offset="72%" stop-color="#fef08a" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.95"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_ir)" stroke-width="3.2" filter="url(#${id}_gl)"/>
        <path d="M22 28 A34 34 0 0 1 56 14" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.72" filter="url(#${id}_gl)"/>
        <path d="M74 74 A34 34 0 0 1 54 85" fill="none" stroke="#a5f3fc" stroke-width="1.8" stroke-linecap="round" opacity="0.62"/>
        <path d="M22 76 L24 81 L29 83 L24 85 L22 90 L20 85 L15 83 L20 81 Z" fill="#fef08a" filter="url(#${id}_gl)" class="pt-pulse"/>
        <circle cx="80" cy="24" r="2.2" fill="#e0f2fe" opacity="0.85" class="pt-pulse"/>
      `
    },
    sunflower_wreath: {
      label: "Vòng Hướng Dương",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      ringBg: "rgba(250,204,21,0.16)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_sf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#4ade80"/><stop offset="50%" stop-color="#16a34a"/><stop offset="100%" stop-color="#14532d"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_sf)" stroke-width="3.2"/>
        <path d="M35 12 C28 4 20 7 23 14 C26 18 32 16 35 12 Z" fill="#22c55e"/>
        <path d="M84 48 C93 45 94 55 85 57 C81 55 80 51 84 48 Z" fill="#16a34a"/>
        ${drawSunflower(68, 15, 10.5, 12)}
        ${drawSunflower(84, 29, 11.2, 25)}
        ${drawSunflower(18, 26, 8.8, 5)}
        ${drawSunflower(13, 56, 10.5, 18)}
        ${drawSunflower(25, 79, 11.2, 8)}
        ${drawSunflower(43, 88, 8.4, 22)}
      `
    },
    pastel_stars: {
      label: "Trăng Sao Kẹo Ngọt",
      dewPrice: "290 💧",
      giftPrice: "69.000₫ / $3.49",
      ringBg: "rgba(244,114,182,0.16)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <linearGradient id="${id}_ps" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#f9a8d4"/><stop offset="50%" stop-color="#fef08a"/><stop offset="100%" stop-color="#c4b5fd"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.6" fill="none" stroke="url(#${id}_ps)" stroke-width="2" opacity="0.72"/>
        <path d="M18 22 A7.5 7.5 0 1 0 27.5 30.5 A5.8 5.8 0 1 1 18 22 Z" fill="#f9a8d4" stroke="#fff" stroke-width="0.8" filter="url(#${id}_gl)"/>
        <polygon points="35,11 36.8,14.6 40.8,15 37.6,17.6 38.6,21.5 35,19.4 31.4,21.5 32.4,17.6 29.2,15 33.2,14.6" fill="#bae6fd" stroke="#fff" stroke-width="0.7" filter="url(#${id}_gl)"/>
        <polygon points="50,5 52.2,9.8 57.5,10.3 53.5,13.8 54.7,19 50,16.4 45.3,19 46.5,13.8 42.5,10.3 47.8,9.8" fill="#fef08a" stroke="#fff" stroke-width="0.8" filter="url(#${id}_gl)"/>
        <polygon points="67,10 68.6,13.4 72.4,13.8 69.5,16.2 70.3,19.8 67,17.8 63.7,19.8 64.5,16.2 61.6,13.8 65.4,13.4" fill="#f9a8d4" stroke="#fff" stroke-width="0.7" filter="url(#${id}_gl)"/>
        <circle cx="79" cy="23" r="2.6" fill="#ddd6fe" stroke="#fff" stroke-width="0.7" class="pt-pulse"/>
      `
    },
    // === SEASONAL LIMITED 3-DAY FRAMES ===
    sakura: {
      label: "Vòng Hoa Anh Đào",
      dewPrice: "350 💧",
      giftPrice: "79.000₫ / $3.99",
      limitedEvent: "Mùa Hoa Anh Đào (Xuân)",
      eventKey: "spring_sakura",
      ringBg: "rgba(244,114,182,0.18)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <linearGradient id="${id}_sk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fce7f3"/><stop offset="50%" stop-color="#f472b6"/><stop offset="100%" stop-color="#be185d"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.8" fill="none" stroke="url(#${id}_sk)" stroke-width="2.6" filter="url(#${id}_gl)"/>
        ${drawBlossom(21, 21, 9.6, "#fbcfe8", "#f9a8d4", "#fde047")}
        ${drawBlossom(80, 26, 8.2, "#f9a8d4", "#fbcfe8", "#fef08a")}
        ${drawBlossom(76, 78, 9.8, "#fbcfe8", "#f472b6", "#fde047")}
        ${drawBlossom(24, 79, 7.6, "#fce7f3", "#f9a8d4", "#fbbf24")}
      `
    },
    autumn_robin: {
      label: "Cành Thu Chim Cổ Đỏ",
      dewPrice: "360 💧",
      giftPrice: "89.000₫ / $4.49",
      limitedEvent: "Trung Thu & Vũ Hội Thu",
      eventKey: "autumn_festival",
      ringBg: "rgba(249,115,22,0.18)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_tw" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#b45309"/><stop offset="50%" stop-color="#ea580c"/><stop offset="100%" stop-color="#7c2d12"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.8" fill="none" stroke="url(#${id}_tw)" stroke-width="3.2"/>
        <path d="M12 42 C10 22 28 8 50 10 C70 11 86 24 89 44" fill="none" stroke="#9a3412" stroke-width="2" stroke-linecap="round"/>
        <path d="M88 56 C85 78 68 91 46 89 C25 87 11 72 12 52" fill="none" stroke="#c2410c" stroke-width="2" stroke-linecap="round"/>
        <path d="M17 30 C10 26 11 18 18 20 C22 23 21 27 17 30 Z" fill="#f97316"/>
        <path d="M22 76 C14 79 16 87 23 85 C27 82 26 78 22 76 Z" fill="#fb923c"/>
        <circle cx="29" cy="14" r="2.2" fill="#ef4444"/><circle cx="13" cy="60" r="2" fill="#ef4444"/><circle cx="68" cy="87" r="2.2" fill="#ef4444"/>
        <g transform="translate(74,20)">
          <path d="M-7 3 C-5 -5 3 -7 9 -4 C12 -2 12 3 8 6 C3 8 -4 7 -7 3 Z" fill="#78716c"/>
          <path d="M-5 2 C-4 -3 2 -4 5 0 C6 4 2 6 -4 5 Z" fill="#fb923c"/>
          <circle cx="-2.5" cy="-2.2" r="1" fill="#0f172a"/>
          <path d="M-6.5 -2 L-10 -1 L-6.5 1 Z" fill="#fbbf24"/>
        </g>
      `
    },
    snow_flurries: {
      label: "Bão Tuyết Bạc",
      dewPrice: "380 💧",
      giftPrice: "89.000₫ / $4.49",
      limitedEvent: "Giáng Sinh & Giao Thừa (Đông)",
      eventKey: "winter_christmas",
      ringBg: "rgba(56,189,248,0.18)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <linearGradient id="${id}_sn" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f0f9ff"/><stop offset="50%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_sn)" stroke-width="4" filter="url(#${id}_gl)"/>
        <circle cx="50" cy="50" r="44" fill="none" stroke="#e0f2fe" stroke-width="1.1" stroke-dasharray="2 4" opacity="0.8" class="pt-spin-slow"/>
        <path d="M20 22 L20 29 M16.5 25.5 L23.5 25.5 M18 23.5 L22 27.5 M22 23.5 L18 27.5" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M80 71 L80 78 M76.5 74.5 L83.5 74.5 M78 72.5 L82 76.5 M82 72.5 L78 76.5" stroke="#e0f2fe" stroke-width="1.1" stroke-linecap="round"/>
        <circle cx="77" cy="20" r="1.8" fill="#fff" class="pt-pulse"/><circle cx="24" cy="80" r="1.6" fill="#bae6fd" class="pt-pulse"/>
      `
    },
    anniversary: {
      label: "Vòng Niên Kỷ 365",
      dewPrice: "Mốc 365d",
      giftPrice: "—",
      ringBg: "rgba(251,191,36,0.22)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <linearGradient id="${id}_an" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_an)" stroke-width="3.2" filter="url(#${id}_gl)"/>
        <circle cx="50" cy="50" r="44.2" fill="none" stroke="#fde68a" stroke-width="1.1" stroke-dasharray="3 4" class="pt-spin-slow"/>
        <path d="M41 12 L44.5 4 L50 10 L55.5 4 L59 12 Z" fill="#fbbf24" stroke="#fffbeb" stroke-width="0.8"/>
      `
    }
  };

  // =========================================================================
  // 2. ETHEREAL DISCORD-STYLE PROFILE BANNER & ATMOSPHERIC EFFECTS
  // (Rendered STRICTLY inside the top banner + ambient background layer BELOW
  //  avatar z-index, using preserveAspectRatio="xMidYMid slice" — ZERO stretch,
  //  ZERO collision with avatar or text!)
  // =========================================================================
  const EFFECTS = {
    none: {
      label: "Mặc định",
      dewPrice: "Miễn phí",
      giftPrice: "—",
      bannerBg: "linear-gradient(135deg,#1e293b 0%,#131b2e 100%)",
      cardTint: "#111625",
      svg: () => ""
    },
    amber_lanterns: {
      label: "Đèn Lồng Hổ Phách",
      dewPrice: "380 💧",
      giftPrice: "89.000₫ / $4.49",
      bannerBg: "radial-gradient(circle at 78% 18%, rgba(251,146,60,0.42), transparent 58%), radial-gradient(circle at 22% 10%, rgba(251,191,36,0.28), transparent 52%), linear-gradient(160deg,#2b1a14 0%,#1d1519 60%,#111625 100%)",
      cardTint: "#14141d",
      svg: (id) => `
        <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" class="pt-banner-svg">
          <defs>
            <filter id="${id}_b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4.5"/></filter>
            <filter id="${id}_s" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.8" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            <radialGradient id="${id}_bok" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#fde68a" stop-opacity="0.72"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <!-- Soft bokeh halos -->
          <circle cx="315" cy="48" r="34" fill="url(#${id}_bok)" opacity="0.55" filter="url(#${id}_b)"/>
          <circle cx="150" cy="70" r="24" fill="url(#${id}_bok)" opacity="0.3" filter="url(#${id}_b)"/>
          <!-- Delicate draped lantern wire along upper banner -->
          <path d="M0 10 Q75 44 155 12 Q245 52 330 14 Q368 32 400 8" fill="none" stroke="rgba(254,240,138,0.45)" stroke-width="1"/>
          <path d="M55 24 L55 34 M192 26 L192 42 M288 30 L288 46 M362 18 L362 36" stroke="rgba(254,215,170,0.45)" stroke-width="0.9"/>
          <!-- Glowing translucent amber crystal lanterns -->
          <g filter="url(#${id}_s)">
            <polygon points="55,32 61,40 55,49 49,40" fill="#fb923c" stroke="#fef08a" stroke-width="0.8"/>
            <polygon points="192,40 199,50 192,61 185,50" fill="#f59e0b" stroke="#fffbeb" stroke-width="0.9"/>
            <polygon points="288,44 294,53 288,63 282,53" fill="#fb923c" stroke="#fef08a" stroke-width="0.8"/>
            <polygon points="362,34 370,45 362,57 354,45" fill="#fbbf24" stroke="#ffffff" stroke-width="0.9"/>
          </g>
          <circle cx="118" cy="24" r="1.4" fill="#fef08a" class="pt-pulse"/>
          <circle cx="242" cy="22" r="1.6" fill="#fffbeb" class="pt-pulse"/>
          <circle cx="330" cy="72" r="1.5" fill="#fed7aa" class="pt-float"/>
        </svg>
      `
    },
    starlight_drape: {
      label: "Rèm Sao Băng",
      dewPrice: "400 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "radial-gradient(circle at 72% 20%, rgba(129,140,248,0.38), transparent 58%), radial-gradient(circle at 25% 15%, rgba(192,132,252,0.24), transparent 52%), linear-gradient(160deg,#1e1b4b 0%,#1b1f3b 58%,#111625 100%)",
      cardTint: "#121526",
      svg: (id) => `
        <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" class="pt-banner-svg">
          <defs>
            <filter id="${id}_gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            <radialGradient id="${id}_orb" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#c4b5fd" stop-opacity="0.45"/><stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="282" cy="56" r="42" fill="url(#${id}_orb)"/>
          <path d="M0 12 Q65 44 138 14 Q212 52 290 16 Q345 42 400 14" fill="none" stroke="rgba(199,210,254,0.52)" stroke-width="1.1"/>
          <path d="M0 24 Q80 60 175 18 Q260 58 345 20 Q378 34 400 24" fill="none" stroke="rgba(165,180,252,0.32)" stroke-width="0.9" stroke-dasharray="2 4"/>
          <path d="M210 0 L210 52 M318 0 L318 44 M372 0 L372 64" stroke="rgba(224,231,255,0.45)" stroke-width="0.9" stroke-dasharray="2 3"/>
          <g filter="url(#${id}_gl)">
            <path d="M210 42 L213 50 L221 53 L213 56 L210 64 L207 56 L199 53 L207 50 Z" fill="#ffffff" class="pt-pulse"/>
            <path d="M318 35 A7 7 0 1 0 325 46 A5.2 5.2 0 1 1 318 35 Z" fill="#e0e7ff"/>
            <path d="M372 56 L374 62 L380 64 L374 66 L372 72 L370 66 L364 64 L370 62 Z" fill="#ddd6fe" class="pt-pulse"/>
          </g>
          <circle cx="94" cy="24" r="1.4" fill="#e0e7ff" class="pt-pulse"/>
          <circle cx="158" cy="36" r="1.2" fill="#bae6fd" class="pt-pulse"/>
          <circle cx="268" cy="32" r="1.5" fill="#f5d0fe" class="pt-float"/>
        </svg>
      `
    },
    golden_orbit: {
      label: "Vầng Kim Quang",
      dewPrice: "420 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "radial-gradient(circle at 52% 0%, rgba(251,191,36,0.42), transparent 62%), radial-gradient(circle at 88% 35%, rgba(234,88,12,0.32), transparent 55%), linear-gradient(160deg,#2c190d 0%,#1a1414 58%,#111625 100%)",
      cardTint: "#151418",
      svg: (id) => `
        <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" class="pt-banner-svg">
          <defs>
            <filter id="${id}_b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.2"/></filter>
            <linearGradient id="${id}_r1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.88"/>
              <stop offset="45%" stop-color="#fbbf24" stop-opacity="0.62"/>
              <stop offset="100%" stop-color="#ea580c" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <ellipse cx="220" cy="24" rx="195" ry="52" fill="none" stroke="url(#${id}_r1)" stroke-width="6.5" opacity="0.45" filter="url(#${id}_b)" transform="rotate(-7 220 24)"/>
          <ellipse cx="220" cy="24" rx="195" ry="52" fill="none" stroke="url(#${id}_r1)" stroke-width="1.8" opacity="0.85" transform="rotate(-7 220 24)"/>
          <ellipse cx="215" cy="36" rx="145" ry="34" fill="none" stroke="url(#${id}_r1)" stroke-width="3.5" opacity="0.4" filter="url(#${id}_b)" transform="rotate(5 215 36)"/>
          <path d="M332 34 L334 40 L340 42 L334 44 L332 50 L330 44 L324 42 L330 40 Z" fill="#fef08a" class="pt-pulse"/>
          <path d="M164 62 L165.5 66 L169.5 67.5 L165.5 69 L164 73 L162.5 69 L158.5 67.5 L162.5 66 Z" fill="#ffffff" class="pt-pulse"/>
          <circle cx="272" cy="18" r="1.6" fill="#fde68a" class="pt-pulse"/>
        </svg>
      `
    },
    twilight_fireflies: {
      label: "Đom Đóm Rừng Đêm",
      dewPrice: "400 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "radial-gradient(circle at 84% 25%, rgba(217,70,239,0.30), transparent 56%), radial-gradient(circle at 20% 20%, rgba(16,185,129,0.16), transparent 55%), linear-gradient(160deg,#191428 0%,#141925 60%,#111625 100%)",
      cardTint: "#121521",
      svg: (id) => `
        <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" class="pt-banner-svg">
          <defs>
            <filter id="${id}_ff" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <!-- Delicate botanical reeds tucked strictly at far right edge -->
          <path d="M400 120 Q374 86 358 46 M400 94 Q382 68 374 36 M386 120 Q368 96 364 72" fill="none" stroke="#166534" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
          <path d="M398 118 Q376 88 363 52" fill="none" stroke="#4ade80" stroke-width="1" stroke-linecap="round" opacity="0.55"/>
          <g filter="url(#${id}_ff)">
            <circle cx="320" cy="34" r="3" fill="#f0abfc" class="pt-pulse"/>
            <circle cx="352" cy="64" r="2.2" fill="#f472b6" class="pt-float"/>
            <circle cx="268" cy="24" r="2.2" fill="#e879f9" class="pt-pulse"/>
            <circle cx="222" cy="58" r="2" fill="#fde68a" class="pt-float"/>
            <circle cx="144" cy="32" r="1.6" fill="#f5d0fe" class="pt-pulse"/>
          </g>
        </svg>
      `
    },
    ember_forest: {
      label: "Rừng Đêm Đom Lửa",
      dewPrice: "420 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "radial-gradient(circle at 70% 90%, rgba(234,88,12,0.34), transparent 58%), linear-gradient(160deg,#1a1736 0%,#221733 52%,#111625 100%)",
      cardTint: "#131322",
      svg: (id) => `
        <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" class="pt-banner-svg">
          <defs>
            <filter id="${id}_em" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <!-- Subtle dark twilight pine silhouettes along far right bottom -->
          <polygon points="340,120 356,56 372,120" fill="#0f0e21" opacity="0.88"/>
          <polygon points="366,120 384,42 402,120" fill="#0b0b1a" opacity="0.92"/>
          <polygon points="310,120 324,74 338,120" fill="#15122b" opacity="0.8"/>
          <!-- Glowing amber sparks drifting gently across twilight sky -->
          <g filter="url(#${id}_em)">
            <ellipse cx="264" cy="48" rx="6" ry="1.8" transform="rotate(-14 264 48)" fill="#fde047" class="pt-float"/>
            <ellipse cx="298" cy="34" rx="4.5" ry="1.4" transform="rotate(-22 298 34)" fill="#fb923c" class="pt-float"/>
            <ellipse cx="212" cy="30" rx="3.8" ry="1.3" transform="rotate(-10 212 30)" fill="#fef08a" class="pt-pulse"/>
            <circle cx="332" cy="56" r="2" fill="#f97316" class="pt-pulse"/>
            <circle cx="176" cy="54" r="1.5" fill="#fde68a" class="pt-pulse"/>
          </g>
        </svg>
      `
    },
    // === SEASONAL LIMITED 3-DAY PROFILE EFFECTS ===
    sakura_breeze: {
      label: "Gió Hoa Anh Đào",
      dewPrice: "450 💧",
      giftPrice: "109.000₫ / $5.49",
      limitedEvent: "Mùa Hoa Anh Đào (Xuân)",
      eventKey: "spring_sakura",
      bannerBg: "radial-gradient(circle at 80% 18%, rgba(244,114,182,0.34), transparent 58%), linear-gradient(160deg,#2e1630 0%,#1f172e 55%,#111625 100%)",
      cardTint: "#161423",
      svg: (id) => `
        <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" class="pt-banner-svg">
          <defs><filter id="${id}_sk" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
          <g filter="url(#${id}_sk)">
            <path d="M276 22 C284 16 290 23 282 29 C278 31 273 26 276 22 Z" fill="#fbcfe8" opacity="0.9" class="pt-float"/>
            <path d="M336 38 C344 32 350 39 342 45 C338 47 333 42 336 38 Z" fill="#f9a8d4" opacity="0.86" class="pt-float"/>
            <path d="M222 52 C228 47 233 53 226 58 C223 59 219 55 222 52 Z" fill="#fce7f3" opacity="0.75" class="pt-float"/>
            <path d="M368 72 C374 67 379 73 372 78 C369 79 365 75 368 72 Z" fill="#f472b6" opacity="0.78" class="pt-float"/>
          </g>
          <circle cx="304" cy="24" r="1.6" fill="#fff" class="pt-pulse"/>
          <circle cx="256" cy="64" r="1.4" fill="#fbcfe8" class="pt-pulse"/>
        </svg>
      `
    },
    deep_ocean: {
      label: "Đại Dương Sâu Thẳm",
      dewPrice: "440 💧",
      giftPrice: "109.000₫ / $5.49",
      limitedEvent: "Đêm Trắng & Nhạc Hội Hè",
      eventKey: "summer_ocean",
      bannerBg: "radial-gradient(circle at 68% 30%, rgba(56,189,248,0.42), transparent 60%), linear-gradient(160deg,#083344 0%,#0c4a6e 52%,#0b192c 100%)",
      cardTint: "#0c1829",
      svg: () => `
        <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" class="pt-banner-svg">
          <circle cx="272" cy="48" r="56" fill="none" stroke="rgba(186,230,253,0.22)" stroke-width="1.4"/>
          <circle cx="272" cy="48" r="88" fill="none" stroke="rgba(125,211,252,0.12)" stroke-width="1.1"/>
          <path d="M294 28 C312 22 330 26 342 36 C326 34 314 38 298 44 L305 35 Z" fill="#082f49" opacity="0.72"/>
          <circle cx="348" cy="76" r="2.8" fill="#e0f2fe" opacity="0.65" class="pt-float"/>
          <circle cx="328" cy="58" r="1.8" fill="#bae6fd" opacity="0.6" class="pt-float"/>
          <circle cx="212" cy="36" r="2" fill="#7dd3fc" opacity="0.5" class="pt-float"/>
        </svg>
      `
    },
    deck_halls: {
      label: "Ánh Nến Đêm Đông",
      dewPrice: "450 💧",
      giftPrice: "109.000₫ / $5.49",
      limitedEvent: "Giáng Sinh & Giao Thừa (Đông)",
      eventKey: "winter_christmas",
      bannerBg: "radial-gradient(circle at 75% 15%, rgba(251,191,36,0.28), transparent 54%), radial-gradient(circle at 25% 10%, rgba(22,163,74,0.22), transparent 52%), linear-gradient(160deg,#1a1f1c 0%,#141a24 58%,#111625 100%)",
      cardTint: "#121621",
      svg: (id) => `
        <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" class="pt-banner-svg">
          <defs><filter id="${id}_gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>
          <path d="M0 8 Q100 22 200 10 Q300 22 400 8" fill="none" stroke="#15803d" stroke-width="5" opacity="0.85"/>
          <circle cx="140" cy="14" r="2.6" fill="#ef4444"/><circle cx="260" cy="14" r="2.6" fill="#ef4444"/>
          <circle cx="200" cy="11" r="3" fill="#fbbf24" filter="url(#${id}_gl)"/>
          <circle cx="316" cy="46" r="2.2" fill="#e0f2fe" opacity="0.75" class="pt-float"/>
          <circle cx="358" cy="72" r="1.6" fill="#fef08a" opacity="0.8" class="pt-pulse"/>
          <circle cx="244" cy="54" r="1.5" fill="#bae6fd" opacity="0.7" class="pt-float"/>
        </svg>
      `
    }
  };

  // =========================================================================
  // 3. SLEEK DISCORD-STYLE NAMEPLATES (ZERO TEXT OVERLAPPING THE ARTWORK!)
  // =========================================================================
  const NAMEPLATES = {
    none: {
      label: "Mặc định",
      dewPrice: "Miễn phí",
      giftPrice: "—",
      bg: "rgba(255,255,255,0.04)",
      border: "rgba(255,255,255,0.09)",
      svg: () => ""
    },
    starry_crescent: {
      label: "Trăng Bạc Đêm Đen",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(15,23,42,0.55) 0%,rgba(17,24,39,0.88) 58%,rgba(2,6,23,0.96) 100%)",
      border: "rgba(203,213,225,0.34)",
      svg: (id) => `
        <svg viewBox="0 0 280 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <defs><filter id="${id}_m" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
          <path d="M242 11 A11 11 0 1 0 254 31 A8.5 8.5 0 1 1 242 11 Z" fill="#f1f5f9" filter="url(#${id}_m)"/>
          <path d="M220 26 L221.4 29.6 L225 31 L221.4 32.4 L220 36 L218.6 32.4 L215 31 L218.6 29.6 Z" fill="#e2e8f0"/>
          <path d="M258 9 L259 11.5 L261.5 12.5 L259 13.5 L258 16 L257 13.5 L254.5 12.5 L257 11.5 Z" fill="#fff"/>
          <circle cx="204" cy="14" r="1.2" fill="#cbd5e1" opacity="0.75"/>
          <circle cx="268" cy="28" r="1.4" fill="#f8fafc" opacity="0.85"/>
        </svg>
      `
    },
    moonlit_clouds: {
      label: "Mây Trăng Xanh",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(30,58,138,0.32) 0%,rgba(37,99,235,0.52) 62%,rgba(59,130,246,0.68) 100%)",
      border: "rgba(147,197,253,0.45)",
      svg: (id) => `
        <svg viewBox="0 0 280 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <defs><filter id="${id}_c" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>
          <g fill="#dbeafe" opacity="0.65" filter="url(#${id}_c)">
            <circle cx="222" cy="36" r="11"/><circle cx="242" cy="38" r="12"/><circle cx="264" cy="34" r="11"/>
          </g>
          <path d="M236 10 A8.5 8.5 0 1 0 245 25 A6.6 6.6 0 1 1 236 10 Z" fill="#fefce8"/>
          <circle cx="208" cy="13" r="1.3" fill="#fff" opacity="0.85"/>
          <circle cx="264" cy="14" r="1.2" fill="#e0f2fe" opacity="0.8"/>
        </svg>
      `
    },
    koi_stream: {
      label: "Suối Cá Koi Xanh",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(14,116,144,0.28) 0%,rgba(2,132,199,0.52) 65%,rgba(56,189,248,0.66) 100%)",
      border: "rgba(56,189,248,0.45)",
      svg: () => `
        <svg viewBox="0 0 280 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <path d="M135 12 Q185 6 232 15 Q258 19 280 11" fill="none" stroke="rgba(224,242,254,0.3)" stroke-width="1.2"/>
          <g transform="translate(242,22) rotate(-14)">
            <path d="M-16 0 C-9 -7 4 -7 12 0 C4 7 -9 7 -16 0 Z" fill="#f8fafc" opacity="0.92"/>
            <path d="M-15 0 L-23 -6 L-20 0 L-23 6 Z" fill="#bae6fd" opacity="0.88"/>
            <ellipse cx="-2" cy="-2" rx="4" ry="2.2" fill="#38bdf8" opacity="0.72"/>
            <circle cx="7" cy="-1.2" r="1" fill="#0f172a"/>
          </g>
          <circle cx="212" cy="16" r="1.4" fill="#e0f2fe" opacity="0.7"/>
        </svg>
      `
    },
    sunset_ember: {
      label: "Ánh Lửa Chiều Tà",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(127,29,29,0.32) 0%,rgba(194,65,12,0.54) 65%,rgba(251,191,36,0.62) 100%)",
      border: "rgba(251,146,60,0.48)",
      svg: (id) => `
        <svg viewBox="0 0 280 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <defs><filter id="${id}_e" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5"/></filter></defs>
          <circle cx="252" cy="22" r="20" fill="rgba(254,240,138,0.42)" filter="url(#${id}_e)"/>
          <circle cx="214" cy="15" r="2.2" fill="#fde68a" opacity="0.85"/>
          <circle cx="232" cy="31" r="1.8" fill="#fed7aa" opacity="0.82"/>
          <circle cx="266" cy="12" r="1.6" fill="#fffbeb" opacity="0.9"/>
        </svg>
      `
    },
    clover_meadow: {
      label: "Đồng Cỏ Bốn Lá",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(20,83,45,0.34) 0%,rgba(22,163,74,0.48) 65%,rgba(74,222,128,0.58) 100%)",
      border: "rgba(74,222,128,0.46)",
      svg: () => `
        <svg viewBox="0 0 280 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <g transform="translate(248,22) rotate(12)" fill="#bbf7d0" opacity="0.85">
            <circle cx="0" cy="-6" r="5"/><circle cx="6" cy="0" r="5"/><circle cx="0" cy="6" r="5"/><circle cx="-6" cy="0" r="5"/>
          </g>
          <g transform="translate(218,30) rotate(-18) scale(0.68)" fill="#86efac" opacity="0.65">
            <circle cx="0" cy="-6" r="5"/><circle cx="6" cy="0" r="5"/><circle cx="0" cy="6" r="5"/><circle cx="-6" cy="0" r="5"/>
          </g>
          <circle cx="232" cy="11" r="1.4" fill="#fef08a" opacity="0.9"/>
        </svg>
      `
    },
    pastel_dream: {
      label: "Mây Tím Mộng Mơ",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(76,29,149,0.38) 0%,rgba(126,34,206,0.52) 64%,rgba(236,72,153,0.56) 100%)",
      border: "rgba(216,180,254,0.46)",
      svg: (id) => `
        <svg viewBox="0 0 280 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <defs><filter id="${id}_p" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.8"/></filter></defs>
          <g fill="#f5d0fe" opacity="0.6" filter="url(#${id}_p)">
            <circle cx="228" cy="30" r="10"/><circle cx="248" cy="27" r="12"/><circle cx="266" cy="32" r="9"/>
          </g>
          <path d="M214 10 L215.2 13 L218.2 14.2 L215.2 15.4 L214 18.4 L212.8 15.4 L209.8 14.2 L212.8 13 Z" fill="#fef08a"/>
          <circle cx="258" cy="11" r="1.4" fill="#fff"/>
        </svg>
      `
    }
  };

  const LIGHTING_BG = {
    warm: "radial-gradient(circle at 28% 22%, rgba(251,191,36,0.22), transparent 52%), linear-gradient(155deg,#1f1722 0%,#141626 60%,#0c101d 100%)",
    cool: "radial-gradient(circle at 72% 20%, rgba(56,189,248,0.20), transparent 55%), linear-gradient(155deg,#0f1c2e 0%,#111827 60%,#090e1a 100%)",
    night: "radial-gradient(circle at 50% 18%, rgba(168,85,247,0.20), transparent 55%), linear-gradient(160deg,#090d1b 0%,#121528 58%,#070a14 100%)",
    day: "radial-gradient(circle at 30% 18%, rgba(226,232,240,0.18), transparent 55%), linear-gradient(155deg,#1e293b 0%,#162033 60%,#0f172a 100%)",
    dim: "radial-gradient(circle at 50% 35%, rgba(244,114,182,0.14), transparent 58%), linear-gradient(160deg,#12121f 0%,#0d101b 60%,#070910 100%)"
  };

  function getStage(days) {
    const d = Math.max(0, num(days, 0));
    for (const m of MILESTONES) { if (d >= m.min && d <= m.max) return m; }
    return MILESTONES[MILESTONES.length - 1];
  }

  function getNextMilestone(days) {
    const d = Math.max(0, num(days, 0));
    for (const mk of [3, 10, 30, 70, 120, 200, 365, 500]) { if (d < mk) return mk; }
    return null;
  }

  function renderAvatar(initials, frameKey, sizePx = 50, rawContent = null, cutoutBg = null) {
    const f = FRAMES[frameKey] || FRAMES.default;
    const id = uid("fr");
    const inner = Math.round(sizePx * 0.72);
    const fontSize = Math.max(11, Math.round(inner * 0.36));
    const display = rawContent !== null ? rawContent : esc(initials);
    const cutoutStyle = cutoutBg ? `background:${cutoutBg};border-radius:50%;box-shadow:0 0 0 4px ${cutoutBg}` : "";
    return `
      <div class="pt-avawrap" style="width:${sizePx}px;height:${sizePx}px;${cutoutStyle}">
        <div class="pt-avacore" style="width:${inner}px;height:${inner}px;font-size:${fontSize}px;background:${f.ringBg}">${display}</div>
        <svg viewBox="0 0 100 100" class="pt-avaframe" aria-hidden="true">${f.svg(id)}</svg>
      </div>
    `;
  }

  function renderPlantSVG(stageId, accent) {
    const pid = uid("pl");
    const soil = `
      <defs>
        <radialGradient id="${pid}_g" cx="50%" cy="55%" r="50%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/><stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${pid}_p" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
        <linearGradient id="${pid}_s" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#15803d"/><stop offset="100%" stop-color="#4ade80"/></linearGradient>
      </defs>
      <circle cx="110" cy="108" r="76" fill="url(#${pid}_g)"/>
      <path d="M68 154 L152 154 L142 194 C141 198 137 200 132 200 L88 200 C83 200 79 198 78 194 Z" fill="url(#${pid}_p)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
      <rect x="62" y="146" width="96" height="11" rx="5" fill="#475569" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
      <ellipse cx="110" cy="146" rx="41" ry="6" fill="#1c1917"/>
    `;
    let flora = "";
    if (stageId === 0) flora = `<g class="pt-sway"><ellipse cx="110" cy="142" rx="11" ry="7" fill="#a8a29e" stroke="#e7e5e4" stroke-width="1.2"/><path d="M104 141 Q110 136 116 141" fill="none" stroke="#57534e" stroke-width="1.2"/></g>`;
    else if (stageId === 1) flora = `<g class="pt-sway"><ellipse cx="110" cy="141" rx="12" ry="8" fill="#84cc16" stroke="#ecfccb" stroke-width="1.3"/><path d="M110 135 Q111 124 116 121" fill="none" stroke="#bef264" stroke-width="2.6" stroke-linecap="round"/><circle cx="117" cy="120" r="3" fill="#fef08a" class="pt-pulse"/></g>`;
    else if (stageId === 2) flora = `<g class="pt-sway"><path d="M110 146 Q109 124 110 108" fill="none" stroke="url(#${pid}_s)" stroke-width="3.5" stroke-linecap="round"/><path d="M110 116 C97 104 86 108 88 118 C90 125 103 123 110 116 Z" fill="#4ade80"/><path d="M110 113 C124 100 135 105 132 115 C129 123 117 121 110 113 Z" fill="#86efac"/></g>`;
    else if (stageId === 3) flora = `<g class="pt-sway"><path d="M110 146 Q107 114 111 86" fill="none" stroke="url(#${pid}_s)" stroke-width="4" stroke-linecap="round"/><path d="M109 126 C92 116 80 122 84 132 C89 139 102 135 109 126 Z" fill="#22c55e"/><path d="M110 118 C128 106 140 114 136 124 C131 131 118 127 110 118 Z" fill="#4ade80"/><path d="M110 98 C96 86 85 90 89 100 C93 107 104 105 110 98 Z" fill="#2dd4bf"/><path d="M111 94 C125 82 135 88 131 97 C127 104 117 102 111 94 Z" fill="#5eead4"/><circle cx="94" cy="95" r="2.6" fill="#e0f2fe" class="pt-pulse"/></g>`;
    else if (stageId === 4) flora = `<g class="pt-sway"><path d="M110 146 Q106 112 110 74" fill="none" stroke="url(#${pid}_s)" stroke-width="4.2" stroke-linecap="round"/><path d="M108 124 C89 112 78 120 84 130 C91 138 103 134 108 124 Z" fill="#16a34a"/><path d="M110 112 C131 100 142 110 136 120 C129 128 117 123 110 112 Z" fill="#22c55e"/><path d="M110 76 C97 68 98 50 110 43 C122 50 123 68 110 76 Z" fill="#f472b6" stroke="#fbcfe8" stroke-width="1.3"/><path d="M101 75 C104 66 110 66 110 77 C110 66 116 66 119 75" fill="#15803d"/></g>`;
    else if (stageId === 5) flora = `<g class="pt-sway"><path d="M110 146 Q106 110 110 70" fill="none" stroke="url(#${pid}_s)" stroke-width="4.4" stroke-linecap="round"/><path d="M108 126 C87 114 76 122 83 133 C90 140 103 135 108 126 Z" fill="#16a34a"/><path d="M110 114 C132 102 143 112 136 123 C129 130 117 124 110 114 Z" fill="#22c55e"/><g transform="translate(110,64)"><ellipse rx="14" ry="22" transform="rotate(0)" fill="#fb7185" opacity="0.9"/><ellipse rx="14" ry="22" transform="rotate(60)" fill="#f43f5e" opacity="0.88"/><ellipse rx="14" ry="22" transform="rotate(120)" fill="#fda4af" opacity="0.9"/><circle r="9" fill="#fde047" stroke="#fff7ed" stroke-width="1.5"/></g></g>`;
    else if (stageId === 6) flora = `<g class="pt-sway"><path d="M110 146 Q104 110 94 74" fill="none" stroke="url(#${pid}_s)" stroke-width="4" stroke-linecap="round"/><path d="M110 146 Q118 112 130 82" fill="none" stroke="url(#${pid}_s)" stroke-width="3.6" stroke-linecap="round"/><g transform="translate(92,66)"><ellipse rx="12" ry="20" transform="rotate(0)" fill="#c084fc"/><ellipse rx="12" ry="20" transform="rotate(60)" fill="#a855f7"/><ellipse rx="12" ry="20" transform="rotate(120)" fill="#e9d5ff"/><circle r="7.5" fill="#fef08a"/></g><g transform="translate(132,76) scale(0.82)"><ellipse rx="12" ry="20" transform="rotate(15)" fill="#f472b6"/><ellipse rx="12" ry="20" transform="rotate(75)" fill="#ec4899"/><ellipse rx="12" ry="20" transform="rotate(135)" fill="#fbcfe8"/><circle r="7.5" fill="#fef08a"/></g></g>`;
    else if (stageId === 7) flora = `<g class="pt-sway"><circle cx="110" cy="66" r="44" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.7" class="pt-spin"/><path d="M110 146 Q106 108 110 68" fill="none" stroke="url(#${pid}_s)" stroke-width="4.6" stroke-linecap="round"/><g transform="translate(110,64)"><ellipse rx="14" ry="26" transform="rotate(0)" fill="#fbbf24" opacity="0.92"/><ellipse rx="14" ry="26" transform="rotate(45)" fill="#f59e0b" opacity="0.88"/><ellipse rx="14" ry="26" transform="rotate(90)" fill="#fde68a" opacity="0.92"/><ellipse rx="14" ry="26" transform="rotate(135)" fill="#fb923c" opacity="0.86"/><circle r="10" fill="#fffbeb" stroke="#fbbf24" stroke-width="2"/></g></g>`;
    else flora = `<g class="pt-sway"><circle cx="110" cy="66" r="50" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.75" class="pt-spin"/><path d="M110 146 Q106 108 110 68" fill="none" stroke="url(#${pid}_s)" stroke-width="4.8" stroke-linecap="round"/><g transform="translate(110,64)"><ellipse rx="15" ry="28" transform="rotate(0)" fill="#38bdf8" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(36)" fill="#c084fc" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(72)" fill="#f472b6" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(108)" fill="#fbbf24" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(144)" fill="#e0f2fe" opacity="0.92"/><circle r="11" fill="#ffffff" stroke="#38bdf8" stroke-width="2"/></g><path d="M98 22 L104 30 L110 20 L116 30 L122 22 L119 33 L101 33 Z" fill="#fde047" stroke="#fffbeb" stroke-width="1"/></g>`;
    return `<svg viewBox="0 0 220 212" class="pt-svg" aria-label="Streak Plant">${soil}${flora}</svg>`;
  }

  // Ringtone SFX Controller
  let ringAudio = null, synthTimer = null, audioCtx = null, isRingingSoundOn = false, ringWantPlay = false, ringStatusText = "", liveTimerId = null;
  function stopSynthRing() { if (synthTimer) { clearInterval(synthTimer); synthTimer = null; } }
  function playOneSynthChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      [659.25, 880, 1046.5].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = "sine"; osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.45);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.14); osc.stop(now + idx * 0.14 + 0.48);
      });
    } catch (_) {}
  }
  function startSynthFallback(cb) { if (!ringWantPlay) return; stopSynthRing(); isRingingSoundOn = true; ringStatusText = "Đang đổ chuông"; playOneSynthChime(); synthTimer = setInterval(playOneSynthChime, 2400); if (cb) cb(); }
  function stopRingtone() { ringWantPlay = false; isRingingSoundOn = false; stopSynthRing(); if (ringAudio) { try { ringAudio.pause(); ringAudio.currentTime = 0; } catch (_) {} } }
  function startRingtone(url, isManual, cb) {
    stopRingtone(); ringWantPlay = true;
    try {
      ringAudio = new Audio(url || DEFAULT_RINGTONE_URL); ringAudio.loop = true; ringAudio.volume = 0.72;
      ringAudio.onerror = () => { if (ringWantPlay && isManual) startSynthFallback(cb); else if (ringWantPlay) { isRingingSoundOn = false; ringStatusText = "Chạm để bật chuông reo"; if (cb) cb(); } };
      const p = ringAudio.play();
      if (p && typeof p.then === "function") {
        p.then(() => { if (!ringWantPlay) { try { ringAudio.pause(); } catch (_) {} return; } isRingingSoundOn = true; ringStatusText = "Đang phát chuông reo"; if (cb) cb(); })
          .catch((err) => { if (!ringWantPlay) return; if (isManual && err && err.name !== "NotAllowedError") startSynthFallback(cb); else { isRingingSoundOn = false; ringStatusText = "Chạm để bật chuông reo"; if (cb) cb(); } });
      } else { isRingingSoundOn = true; ringStatusText = "Đang phát chuông reo"; if (cb) cb(); }
    } catch (_) { if (isManual) startSynthFallback(cb); }
  }
  function clearLiveTimer() { if (liveTimerId) { clearInterval(liveTimerId); liveTimerId = null; } }

  const streaks = Array.isArray(DATA.streaks) && DATA.streaks.length
    ? DATA.streaks
    : [{ nick: DATA.partnerNick || "Chưa có chuỗi", days: num(DATA.streakDays, 0), mutualToday: Boolean(DATA.mutualToday), distance: DATA.distance || "—", city: DATA.city || "Toàn cầu", intent: DATA.intent || "Kết nối", videoConsent: DATA.videoConsent || "0/2", frame: DATA.partnerFrame || "default", nameplate: DATA.partnerNameplate || "none", note: DATA.note || "Nhắn tin 2 chiều liên tiếp 3 ngày để gieo hạt mầm đầu tiên." }];

  const rawMode = String(DATA.mode || "garden").toLowerCase();
  const isVcallMode = rawMode === "vcall" || Boolean(DATA.vcall && rawMode !== "garden" && rawMode !== "daily" && rawMode !== "profile");
  const isProfileMode = rawMode === "profile";
  let activeTab = isVcallMode ? "vcall" : (isProfileMode ? "profile" : (rawMode === "daily" ? "daily" : "garden"));
  let activeIdx = 0;
  let showRoadmap = false;

  // Profile View-Only Preview State
  let showWardrobe = Boolean(DATA.openWardrobe);
  let decorSubTab = "frames";
  let previewFrameKey = FRAMES[DATA.userFrame] ? DATA.userFrame : "default";
  let previewEffectKey = EFFECTS[DATA.userEffect] ? DATA.userEffect : "none";
  let previewNameplateKey = NAMEPLATES[DATA.userNameplate] ? DATA.userNameplate : "none";

  const vcData = DATA.vcall || {};
  let vcShowSub = true, vcShowTrans = true, vcElapsed = num(vcData.durationSec, 0), vcAutoRingAttempted = false;

  const style = document.createElement("style");
  style.textContent = `
    .pt-wrap{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:linear-gradient(160deg,#0b1020 0%,#131a2c 55%,#181427 100%);color:#f1f5f9;border:1px solid rgba(255,255,255,0.12);border-radius:18px;max-width:480px;margin:10px auto;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,0.45)}
    .pt-top{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:rgba(255,255,255,0.04);border-bottom:1px solid rgba(255,255,255,0.08)}
    .pt-brand{display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px;letter-spacing:.4px}
    .pt-pill{font-size:11px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,0.08);color:#cbd5e1}
    .pt-tabs{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;padding:10px 14px 0}
    .pt-tab{background:rgba(255,255,255,0.04);color:#94a3b8;border:1px solid rgba(255,255,255,0.07);border-radius:10px;padding:7px 6px;font-size:12px;font-weight:600;cursor:pointer;transition:.18s}
    .pt-tab.on{background:rgba(74,222,128,0.16);color:#ecfdf5;border-color:rgba(74,222,128,0.45)}
    .pt-subtabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 0 8px}
    .pt-subtab{background:rgba(255,255,255,0.04);color:#94a3b8;border:1px solid rgba(255,255,255,0.08);border-radius:9px;padding:6px 4px;font-size:11.5px;font-weight:600;cursor:pointer}
    .pt-subtab.on{background:rgba(192,132,252,0.18);color:#f5d0fe;border-color:rgba(192,132,252,0.5)}
    .pt-body{padding:14px 16px 16px}
    .pt-matches{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px}
    .pt-chip{white-space:nowrap;padding:5px 10px;border-radius:999px;font-size:12px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#cbd5e1;cursor:pointer}
    .pt-chip.on{background:rgba(244,114,182,0.18);border-color:rgba(244,114,182,0.55);color:#fff}
    .pt-card{background:rgba(15,23,42,0.65);border:1px solid rgba(255,255,255,0.09);border-radius:14px;padding:14px;position:relative;overflow:hidden}
    .pt-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
    .pt-id{display:flex;align-items:center;gap:10px}
    .pt-avawrap{position:relative;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
    .pt-avacore{border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;color:#f8fafc;z-index:1;box-shadow:inset 0 0 12px rgba(0,0,0,0.45)}
    .pt-avaframe{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;overflow:visible}
    .pt-nick{font-weight:700;font-size:14px;color:#fff}
    .pt-meta{font-size:11px;color:#94a3b8;margin-top:2px}
    .pt-days{text-align:right}
    .pt-days b{font-size:20px;line-height:1;display:block}
    .pt-days span{font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px}
    .pt-stage{display:flex;flex-direction:column;align-items:center;margin:6px 0 10px;position:relative}
    .pt-svg{width:190px;height:184px;display:block}
    .pt-sway{transform-origin:110px 146px;animation:ptSway 4.2s ease-in-out infinite}
    .pt-pulse{animation:ptPulse 2.6s ease-in-out infinite}
    .pt-float{animation:ptFloat 3.6s ease-in-out infinite}
    .pt-spin{transform-origin:110px 66px;animation:ptSpin 24s linear infinite}
    .pt-spin-slow{transform-origin:50px 50px;animation:ptSpin 30s linear infinite}
    @keyframes ptSway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
    @keyframes ptPulse{0%,100%{opacity:.48}50%{opacity:1}}
    @keyframes ptFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
    @keyframes ptSpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
    @keyframes ptRing{0%{transform:scale(0.85);opacity:.72}100%{transform:scale(1.85);opacity:0}}
    @keyframes ptPetalUp{0%{transform:translateY(0) scale(.85);opacity:.95}100%{transform:translateY(-115px) scale(1.25);opacity:0}}
    .pt-stname{font-size:15px;font-weight:700;margin-top:-2px}
    .pt-stsub{font-size:11.5px;color:#94a3b8;margin-top:2px;text-align:center}
    .pt-barwrap{width:100%;height:7px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;margin:10px 0 6px}
    .pt-bar{height:100%;border-radius:999px;transition:width .4s ease}
    .pt-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
    .pt-tag{font-size:11px;padding:4px 8px;border-radius:8px;background:rgba(255,255,255,0.06);color:#e2e8f0}
    .pt-tag.ok{background:rgba(74,222,128,0.16);color:#bbf7d0}
    .pt-tag.warn{background:rgba(251,191,36,0.15);color:#fde68a}
    .pt-tag.cute{background:rgba(244,114,182,0.16);color:#fbcfe8;border:1px solid rgba(244,114,182,0.32)}
    .pt-btn{flex:1;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.06);color:#f8fafc;font-size:12px;font-weight:600;cursor:pointer;transition:.16s}
    .pt-btn:hover{background:rgba(255,255,255,0.12)}
    .pt-btn.on{background:rgba(74,222,128,0.18);border-color:rgba(74,222,128,0.45);color:#dcfce7}
    .pt-road{margin-top:10px;padding:10px;border-radius:10px;background:rgba(2,6,23,0.55);border:1px solid rgba(255,255,255,0.08);display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
    .pt-ritem{padding:6px;border-radius:8px;font-size:10.5px;background:rgba(255,255,255,0.04);color:#94a3b8;text-align:center}
    .pt-ritem.done{background:rgba(74,222,128,0.14);color:#dcfce7;border:1px solid rgba(74,222,128,0.3)}
    .pt-task{display:flex;justify-content:space-between;align-items:center;padding:9px 10px;border-radius:10px;background:rgba(255,255,255,0.04);margin-bottom:7px;font-size:12.5px}
    .pt-task.done{background:rgba(74,222,128,0.12);color:#bbf7d0}
    /* DISCORD 2-ZONE PROFILE CARD (DEDICATED TOP BANNER + CUTOUT AVATAR — ZERO OVERLAP!) */
    .dc-shell{border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.13);box-shadow:0 14px 32px rgba(0,0,0,0.45)}
    .dc-banner{position:relative;height:96px;overflow:hidden}
    .pt-banner-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
    .dc-body{position:relative;padding:0 15px 15px}
    .dc-ava-row{display:flex;align-items:flex-end;gap:12px;margin-top:-36px;position:relative;z-index:5}
    .dc-thought-wrap{display:flex;align-items:center;gap:5px;flex:1;margin-bottom:4px;min-width:0}
    .dc-dots{display:flex;flex-direction:column;align-items:center;gap:3px;flex-shrink:0}
    .dc-d1{width:7px;height:7px;border-radius:50%;background:#1e2638;border:1px solid rgba(255,255,255,0.12)}
    .dc-d2{width:4px;height:4px;border-radius:50%;background:#1e2638;border:1px solid rgba(255,255,255,0.10);margin-left:-4px}
    .dc-bubble{flex:1;padding:8px 12px;border-radius:14px;background:#1b2234;border:1px solid rgba(255,255,255,0.11);font-size:12px;color:#e2e8f0;line-height:1.42;box-shadow:0 4px 14px rgba(0,0,0,0.28)}
    .dc-bubble.empty{color:#94a3b8;font-style:italic;font-size:11.5px}
    .dc-nameblk{margin-top:11px}
    .dc-display{font-size:18px;font-weight:800;color:#fff;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    .dc-handle{font-size:12px;color:#94a3b8;margin-top:2px}
    .dc-badges{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
    .dc-badge{font-size:10.5px;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#e2e8f0}
    .dc-badge.plus{background:rgba(251,191,36,0.16);border-color:rgba(251,191,36,0.45);color:#fde68a;font-weight:700}
    .dc-npbar{position:relative;margin-top:10px;height:40px;padding:0 13px;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);display:flex;align-items:center}
    .pt-np-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
    .dc-bio{margin-top:10px;padding:10px 12px;border-radius:11px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.08)}
    .dc-biolbl{font-size:9.5px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#94a3b8;margin-bottom:4px}
    .dc-biotxt{font-size:12.2px;color:#e2e8f0;line-height:1.5}
    .dc-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}
    .dc-stat{padding:9px 11px;border-radius:11px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.08)}
    .dc-statval{font-size:14.5px;font-weight:700;color:#fff;display:flex;align-items:center}
    .dc-statlbl{font-size:10.5px;color:#94a3b8;margin-top:2px;display:block}
    .dc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:6px}
    .dc-item{position:relative;padding:12px 8px 10px;border-radius:12px;background:rgba(15,23,42,0.75);border:1px solid rgba(255,255,255,0.09);cursor:pointer;display:flex;flex-direction:column;align-items:center;text-align:center;transition:.16s}
    .dc-item:hover{border-color:rgba(192,132,252,0.45)}
    .dc-item.on{border-color:#c084fc;background:rgba(192,132,252,0.14)}
    .dc-item.locked{opacity:.72;background:rgba(15,23,42,0.48)}
    .dc-lim{position:absolute;top:6px;left:6px;font-size:9px;font-weight:800;letter-spacing:.4px;padding:2px 6px;border-radius:999px;background:#f8fafc;color:#0f172a;z-index:4}
    .dc-lim.open{background:linear-gradient(90deg,#f472b6,#fbbf24);color:#0f172a}
    .dc-effprev{position:relative;width:100%;height:56px;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);margin-bottom:6px}
    .dc-npprev{position:relative;width:100%;height:36px;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);margin-bottom:6px;display:flex;align-items:center;padding:0 9px;font-size:11px;font-weight:600;color:#fff}
    .dc-hint{margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(2,6,23,0.52);border:1px dashed rgba(255,255,255,0.14);font-size:11px;color:#cbd5e1;line-height:1.55}
    .dc-hint code{background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:5px;color:#7dd3fc}
    .pt-foot{padding:9px 16px;font-size:11px;color:#94a3b8;background:rgba(2,6,23,0.45);border-top:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;align-items:center}
    .pt-noti{margin-bottom:10px;padding:8px 11px;border-radius:11px;background:rgba(244,114,182,0.13);border:1px solid rgba(244,114,182,0.34);font-size:12px;color:#fce7f3;line-height:1.4}
    /* VCALL */
    .vc-stage{position:relative;border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);min-height:270px;display:flex;flex-direction:column;justify-content:space-between;padding:12px}
    .vc-hud{display:flex;justify-content:space-between;align-items:center;gap:6px;z-index:2}
    .vc-live{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;background:rgba(2,6,23,0.68);border:1px solid rgba(255,255,255,0.12);font-size:11px;font-weight:600;color:#f8fafc}
    .vc-dot{width:7px;height:7px;border-radius:50%;background:#ef4444;box-shadow:0 0 8px #ef4444;animation:ptPulse 1.4s infinite}
    .vc-dot.amber{background:#fbbf24;box-shadow:0 0 8px #fbbf24}
    .vc-dot.gray{background:#64748b;box-shadow:none;animation:none}
    .vc-lock{font-size:11px;padding:4px 9px;border-radius:999px;background:rgba(2,6,23,0.68);border:1px solid rgba(255,255,255,0.12);color:#e2e8f0}
    .vc-lock.ok{border-color:rgba(74,222,128,0.45);color:#bbf7d0}
    .vc-lock.warn{border-color:rgba(251,191,36,0.45);color:#fde68a}
    .vc-pip{position:absolute;top:48px;right:12px;width:86px;height:106px;border-radius:11px;background:rgba(15,23,42,0.84);border:1px solid rgba(255,255,255,0.18);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;z-index:3;box-shadow:0 8px 20px rgba(0,0,0,0.45);text-align:center;padding:6px;backdrop-filter:blur(6px)}
    .vc-pip.off{background:rgba(2,6,23,0.92);border-style:dashed;opacity:.78}
    .vc-center{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px 8px;position:relative;z-index:2}
    .vc-ringbox{position:relative;width:84px;height:84px;display:flex;align-items:center;justify-content:center;margin-bottom:10px}
    .vc-ring{position:absolute;inset:2px;border-radius:50%;border:2px solid rgba(244,114,182,0.55);animation:ptRing 2.1s ease-out infinite}
    .vc-ring.r2{animation-delay:1.05s}
    .vc-camview{margin:10px 92px 8px 0;padding:10px 12px;border-radius:12px;background:rgba(2,6,23,0.46);border:1px solid rgba(255,255,255,0.10);backdrop-filter:blur(4px);text-align:left;z-index:2}
    .vc-camlabel{font-size:10.5px;letter-spacing:.4px;text-transform:uppercase;color:#94a3b8;margin-bottom:4px}
    .vc-camtext{font-size:12.5px;color:#e2e8f0;line-height:1.5}
    .vc-subbox{margin-top:8px;padding:10px 12px;border-radius:11px;background:rgba(2,6,23,0.78);border:1px solid rgba(255,255,255,0.12);backdrop-filter:blur(6px);z-index:2}
    .vc-subtag{font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:#7dd3fc;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center}
    .vc-speech{font-size:13px;color:#ffffff;line-height:1.48;font-weight:500}
    .vc-trans{font-size:12px;color:#cbd5e1;font-style:italic;line-height:1.45;margin-top:5px;padding-top:5px;border-top:1px dashed rgba(255,255,255,0.12)}
    .vc-ctrls{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}
    .vc-statusline{margin-top:8px;font-size:11px;color:#94a3b8;text-align:center}
    .vc-ringbar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding:7px 10px;border-radius:11px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09)}
    .vc-ringmeta{font-size:11.5px;color:#cbd5e1}
    .vc-float-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:4}
    .vc-petal{position:absolute;bottom:18px;font-size:18px;animation:ptPetalUp 1.5s ease-out forwards}
  `;
  document.head.appendChild(style);

  function renderProfileMode() {
    const p = DATA.profile || {};
    const uNick = esc(p.nick || DATA.userNick || "Bạn");
    const uInitials = (p.nick || DATA.userNick || "B").slice(0, 2).toUpperCase();
    const ageGender = [p.age, p.gender].filter(Boolean).join(" · ") || "18+";
    const city = esc(p.city || "Toàn cầu");
    const intent = esc(p.intent || "Kết nối");
    const bio = esc(p.bio || DATA.userBio || "Chưa có dòng giới thiệu.");
    const rawStatus = p.statusBubble ?? DATA.userStatus ?? "";
    const hasStatus = String(rawStatus).trim().length > 0;
    const statusText = hasStatus ? esc(rawStatus) : "Gõ /status [Nội dung] để đặt trạng thái...";
    const todayViews = Math.max(0, num(p.todayViews ?? DATA.todayViews, 0));
    const maxStreak = Math.max(0, num(p.maxStreak ?? DATA.maxStreak, streaks.reduce((m, s) => Math.max(m, num(s.days, 0)), 0)));
    const isPlus = String(p.plan || DATA.plan || "Free").toUpperCase().includes("PETAL+");
    const dewPoints = num(DATA.dewPoints, 0);

    const ownedFrames = Array.isArray(DATA.ownedFrames) && DATA.ownedFrames.length ? DATA.ownedFrames : ["default"];
    const ownedEffects = Array.isArray(DATA.ownedEffects) && DATA.ownedEffects.length ? DATA.ownedEffects : ["none"];
    const ownedNameplates = Array.isArray(DATA.ownedNameplates) && DATA.ownedNameplates.length ? DATA.ownedNameplates : ["none"];

    const curEff = EFFECTS[previewEffectKey] || EFFECTS.none;
    const curNp = NAMEPLATES[previewNameplateKey] || NAMEPLATES.none;
    const isPreviewing =
      previewFrameKey !== (DATA.userFrame || "default") ||
      previewEffectKey !== (DATA.userEffect || "none") ||
      previewNameplateKey !== (DATA.userNameplate || "none");

    let wardrobeHTML = "";
    if (showWardrobe) {
      let galleryHTML = "";
      if (decorSubTab === "frames") {
        galleryHTML = `<div class="dc-grid">${Object.keys(FRAMES).map((k) => {
          const f = FRAMES[k];
          const owned = ownedFrames.includes(k);
          const equipped = (DATA.userFrame || "default") === k;
          const lim = getLimitedState(f, k, owned);
          const statusTag = equipped ? "✓ Đang đeo" : (owned ? "✓ Đã sở hữu" : (lim.locked ? lim.sub : `Tự đổi: ${f.dewPrice}`));
          const giftLine = (!lim.locked && f.giftPrice !== "—") ? `<div style="font-size:10px;color:#f9a8d4;margin-top:2px">🎁 Tặng: ${esc(f.giftPrice)}</div>` : "";
          const badgeHTML = lim.isLimited ? `<span class="dc-lim ${!lim.locked && !owned ? "open" : ""}">${esc(lim.badge)}</span>` : "";
          return `
            <div class="dc-item ${previewFrameKey === k ? "on" : ""} ${lim.locked ? "locked" : ""}" data-pframe="${k}">
              ${badgeHTML}
              ${renderAvatar(uInitials, k, 60)}
              <div style="font-size:11.5px;font-weight:700;color:#f8fafc;margin-top:4px">${esc(f.label)}</div>
              <div style="font-size:10px;color:${owned ? "#4ade80" : (lim.locked ? "#94a3b8" : "#7dd3fc")};margin-top:2px">${esc(statusTag)}</div>
              ${giftLine}
            </div>`;
        }).join("")}</div>`;
      } else if (decorSubTab === "effects") {
        galleryHTML = `<div class="dc-grid">${Object.keys(EFFECTS).map((k) => {
          const e = EFFECTS[k];
          const owned = ownedEffects.includes(k);
          const equipped = (DATA.userEffect || "none") === k;
          const lim = getLimitedState(e, k, owned);
          const statusTag = equipped ? "✓ Đang đeo" : (owned ? "✓ Đã sở hữu" : (lim.locked ? lim.sub : `Tự đổi: ${e.dewPrice}`));
          const giftLine = (!lim.locked && e.giftPrice !== "—") ? `<div style="font-size:10px;color:#f9a8d4;margin-top:2px">🎁 Tặng: ${esc(e.giftPrice)}</div>` : "";
          const badgeHTML = lim.isLimited ? `<span class="dc-lim ${!lim.locked && !owned ? "open" : ""}">${esc(lim.badge)}</span>` : "";
          return `
            <div class="dc-item ${previewEffectKey === k ? "on" : ""} ${lim.locked ? "locked" : ""}" data-peffect="${k}">
              ${badgeHTML}
              <div class="dc-effprev" style="background:${e.bannerBg}">${e.svg(uid("ef"))}</div>
              <div style="font-size:11.5px;font-weight:700;color:#f8fafc">${esc(e.label)}</div>
              <div style="font-size:10px;color:${owned ? "#4ade80" : (lim.locked ? "#94a3b8" : "#7dd3fc")};margin-top:2px">${esc(statusTag)}</div>
              ${giftLine}
            </div>`;
        }).join("")}</div>`;
      } else {
        galleryHTML = `<div class="dc-grid">${Object.keys(NAMEPLATES).map((k) => {
          const n = NAMEPLATES[k];
          const owned = ownedNameplates.includes(k);
          const equipped = (DATA.userNameplate || "none") === k;
          const statusTag = equipped ? "✓ Đang đeo" : (owned ? "✓ Đã sở hữu" : `Tự đổi: ${n.dewPrice}`);
          const giftLine = n.giftPrice !== "—" ? `<div style="font-size:10px;color:#f9a8d4;margin-top:2px">🎁 Tặng: ${esc(n.giftPrice)}</div>` : "";
          return `
            <div class="dc-item ${previewNameplateKey === k ? "on" : ""}" data-pnameplate="${k}">
              <div class="dc-npprev" style="background:${n.bg};border-color:${n.border}">
                ${n.svg(uid("np"))}
                <span style="position:relative;z-index:2;text-shadow:0 1px 4px rgba(0,0,0,0.75)">@${uNick}</span>
              </div>
              <div style="font-size:11.5px;font-weight:700;color:#f8fafc">${esc(n.label)}</div>
              <div style="font-size:10px;color:${owned ? "#4ade80" : "#7dd3fc"};margin-top:2px">${esc(statusTag)}</div>
              ${giftLine}
            </div>`;
        }).join("")}</div>`;
      }

      wardrobeHTML = `
        <div class="pt-subtabs">
          <button class="pt-subtab ${decorSubTab === "frames" ? "on" : ""}" data-dsub="frames">Khung Ava</button>
          <button class="pt-subtab ${decorSubTab === "effects" ? "on" : ""}" data-dsub="effects">Ảnh Bìa</button>
          <button class="pt-subtab ${decorSubTab === "nameplates" ? "on" : ""}" data-dsub="nameplates">Bảng Tên</button>
        </div>
        ${galleryHTML}
        <div class="dc-hint">
          💡 <b>Chỉ xem thử trước</b> — mọi thao tác thực hiện bằng lệnh trong chat:<br>
          • Đổi trạng thái / Bio: <code>/status [Trạng thái]</code> · <code>/profile bio [Bio mới]</code><br>
          • Tự đổi (Điểm Sương): <code>/shop mua [Tên món]</code> · Đeo: <code>/profile đeo [Tên món]</code><br>
          • Mua tặng (Tiền thật): <code>/gift @[Nick] [Tên món] [Lời nhắn]</code>
        </div>
      `;
    }

    const showNameplateBar = previewNameplateKey && previewNameplateKey !== "none";

    return `
      <div class="dc-shell" style="background:${curEff.cardTint || "#111625"}">
        <!-- Dedicated top Banner Zone: effects stay cleanly inside banner, NEVER colliding with avatar -->
        <div class="dc-banner" style="background:${curEff.bannerBg}">
          ${curEff.svg(uid("efp"))}
        </div>
        <div class="dc-body">
          <div class="dc-ava-row">
            ${renderAvatar(uInitials, previewFrameKey, 76, null, curEff.cardTint || "#111625")}
            <div class="dc-thought-wrap">
              <div class="dc-dots"><div class="dc-d1"></div><div class="dc-d2"></div></div>
              <div class="dc-bubble ${hasStatus ? "" : "empty"}">${statusText}</div>
            </div>
          </div>
          <div class="dc-nameblk">
            <div class="dc-display">
              <span>${uNick}</span>
              <span style="font-size:12px;color:#38bdf8">✓</span>
              ${isPreviewing ? `<span style="font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(192,132,252,0.28);color:#f5d0fe">Xem thử</span>` : ""}
            </div>
            <div class="dc-handle">@${uNick} · ${esc(ageGender)} · 📍 ${city}</div>
            <div class="dc-badges">
              <span class="dc-badge ${isPlus ? "plus" : ""}">${isPlus ? "💎 PETAL+" : "🌸 Bản thường"}</span>
              <span class="dc-badge">🏷️ ${intent}</span>
              <span class="dc-badge">🌱 Chuỗi cao nhất: ${maxStreak}d</span>
            </div>
          </div>
          ${showNameplateBar ? `
            <div class="dc-npbar" style="background:${curNp.bg};border-color:${curNp.border}">
              ${curNp.svg(uid("npbar"))}
              <span style="position:relative;z-index:2;font-size:12.5px;font-weight:700;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,0.8)">@${uNick}</span>
            </div>` : ""}
          <div class="dc-bio">
            <div class="dc-biolbl">Giới thiệu</div>
            <div class="dc-biotxt">${bio}</div>
          </div>
          <div class="dc-stats">
            <div class="dc-stat">
              <div class="dc-statval">${renderCuteEyeSVG()}<span>${todayViews} người</span></div>
              <span class="dc-statlbl">Ghé xem hồ sơ hôm nay (reset 00:00)</span>
            </div>
            <div class="dc-stat">
              <div class="dc-statval">💧 ${dewPoints}</div>
              <span class="dc-statlbl">Điểm Sương tích lũy</span>
            </div>
          </div>
        </div>
      </div>
      <div style="margin-top:10px;display:flex">
        <button class="pt-btn" id="ptToggleWardrobe">${showWardrobe ? "Thu gọn tủ trang trí & xem thử" : "✨ Xem tủ trang trí & khung Limited"}</button>
      </div>
      ${wardrobeHTML}
    `;
  }

  function renderVcallBody() {
    const v = DATA.vcall || {};
    const status = String(v.status || "waiting").toLowerCase();
    const consent = String(v.consent || (status === "connected" ? "2/2" : "1/2"));
    const nick = esc(v.nick || DATA.partnerNick || "Ẩn danh");
    const initials = (v.nick || DATA.partnerNick || "P").slice(0, 2).toUpperCase();
    const frameKey = v.frame || DATA.partnerFrame || "default";
    const uNick = esc(DATA.userNick || "Bạn");
    const uInitials = (DATA.userNick || "B").slice(0, 2).toUpperCase();
    const uFrameKey = DATA.userFrame || "default";
    const cityTime = [v.city, v.localTime].filter(Boolean).join(" · ") || "Cùng múi giờ";
    const dist = v.distance ? ` · ${esc(v.distance)}` : "";
    const bgStyle = LIGHTING_BG[v.lighting] || (status === "connected" ? LIGHTING_BG.warm : LIGHTING_BG.night);
    const micMuted = Boolean(v.userMicMuted);
    const camOff = Boolean(v.userCamOff);

    if (status === "connected") {
      const hasTrans = Boolean(v.translation);
      const subHTML = vcShowSub && (v.speech || v.translation) ? `
        <div class="vc-subbox">
          <div class="vc-subtag">
            <span>CC · @${nick}</span>
            <span>${hasTrans ? (vcShowTrans ? "Phụ đề dịch: Bật" : "Phụ đề dịch: Ẩn") : "Phụ đề trực tiếp"}</span>
          </div>
          ${v.speech ? `<div class="vc-speech">${esc(v.speech)}</div>` : ""}
          ${hasTrans && vcShowTrans ? `<div class="vc-trans">${esc(v.translation)}</div>` : ""}
        </div>` : "";
      const pipState = camOff && micMuted ? "🙈 Tắt cam · 🔇" : (camOff ? "🙈 Đã tắt cam" : (micMuted ? "🔇 Đã tắt mic" : "🟢 Mic & Cam mở"));

      return `
        <div class="vc-stage" style="background:${bgStyle}">
          <div class="vc-float-layer" id="vcFloatLayer"></div>
          <div class="vc-hud">
            <span class="vc-live"><span class="vc-dot"></span> LIVE · <span id="vcTimer">${fmtTime(vcElapsed)}</span></span>
            <span class="vc-lock ok">🔐 Mở khóa ${esc(consent)}</span>
          </div>
          <div class="vc-pip ${camOff ? "off" : ""}">
            ${renderAvatar(uInitials, uFrameKey, 46, camOff ? "🙈" : null)}
            <div style="font-size:10px;color:#e2e8f0;font-weight:600;max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">@${uNick}</div>
            <div style="font-size:9px;color:${camOff || micMuted ? "#fca5a5" : "#86efac"}">${pipState}</div>
          </div>
          <div style="margin-top:10px;z-index:2">
            <div style="display:flex;align-items:center;gap:9px">
              ${renderAvatar(initials, frameKey, 50)}
              <div>
                <div class="pt-nick">@${nick} <span style="font-size:11px;color:#38bdf8">✓</span></div>
                <div class="pt-meta">${esc(cityTime)}${dist}</div>
              </div>
            </div>
            ${v.visual ? `<div class="vc-camview"><div class="vc-camlabel">📹 Khung hình camera</div><div class="vc-camtext">${esc(v.visual)}</div></div>` : ""}
          </div>
          ${subHTML}
        </div>
        <div class="vc-ctrls">
          <button class="pt-btn ${vcShowSub ? "on" : ""}" id="vcBtnSub">${hasTrans ? (vcShowTrans && vcShowSub ? "CC Dịch ✓" : "CC Dịch") : (vcShowSub ? "CC Bật" : "CC Ẩn")}</button>
          <button class="pt-btn" id="vcBtnHeart">🌸 Thả hoa</button>
        </div>
        <div class="vc-statusline">Muốn tắt mic, che camera hoặc cúp máy hãy nhập trực tiếp trong khung chat.</div>
      `;
    }

    const isRingingState = status === "ringing" || status === "waiting";
    const statusLabel = status === "declined"
      ? (v.statusLabel || "Đối phương từ chối hoặc chưa mở khóa camera")
      : (status === "ringing" ? (v.statusLabel || "Cuộc gọi video đang đổ chuông...") : (v.statusLabel || "Đang chờ đối phương bấm xác nhận mở khóa 2 phía..."));
    const badgeText = status === "declined" ? `❌ ${consent} · Chưa kết nối` : `🔐 Xác nhận 2 phía: ${consent}`;

    return `
      <div class="vc-stage" style="background:${bgStyle}">
        <div class="vc-hud">
          <span class="vc-live"><span class="vc-dot ${isRingingState ? "amber" : "gray"}"></span> ${isRingingState ? "Đang gọi..." : "Đã dừng"}</span>
          <span class="vc-lock ${isRingingState ? "warn" : ""}">${esc(badgeText)}</span>
        </div>
        <div class="vc-center">
          <div class="vc-ringbox">
            ${isRingingState ? '<div class="vc-ring"></div><div class="vc-ring r2"></div>' : ""}
            <div style="position:relative;z-index:2">${renderAvatar(initials, frameKey, 78)}</div>
          </div>
          <div class="pt-nick" style="font-size:16px">@${nick} <span style="font-size:11px;color:#38bdf8">✓</span></div>
          <div class="pt-meta" style="margin-top:3px">${esc(cityTime)}${dist}</div>
          <div style="margin-top:10px;font-size:12px;color:${isRingingState ? "#fde68a" : "#fca5a5"};max-width:320px;line-height:1.45">${esc(statusLabel)}</div>
        </div>
        ${v.speech ? `<div class="vc-subbox"><div class="vc-subtag"><span>💬 Phản hồi từ @${nick}</span></div><div class="vc-speech">${esc(v.speech)}</div>${v.translation ? `<div class="vc-trans">${esc(v.translation)}</div>` : ""}</div>` : ""}
      </div>
      ${isRingingState ? `<div class="vc-ringbar"><span class="vc-ringmeta" id="vcRingMeta">🔔 ${esc(ringStatusText || "Chuông reo PETAL")}</span><button class="pt-btn ${isRingingSoundOn ? "on" : ""}" id="vcBtnRing" style="flex:0 0 auto;padding:6px 12px">${isRingingSoundOn ? "🔊 Tắt chuông" : "🔔 Phát chuông"}</button></div>` : ""}
    `;
  }

  function render() {
    clearLiveTimer();
    const cur = streaks[activeIdx] || streaks[0];
    const st = getStage(cur.days);
    const nextMk = getNextMilestone(cur.days);
    const pct = nextMk ? Math.min(100, Math.round((num(cur.days, 0) / nextMk) * 100)) : 100;
    const initials = (cur.nick || "P").slice(0, 2).toUpperCase();
    const dewPoints = num(DATA.dewPoints, 0);
    const freezes = num(DATA.streakFreezes, 0);
    const daily = Array.isArray(DATA.dailyTasks) ? DATA.dailyTasks : [
      { label: "Nhắn tin giữ chuỗi 2 chiều", done: false, pts: 20 },
      { label: "Gửi 1 ảnh đời thường / Đăng bảng tin", done: false, pts: 20 },
      { label: "Quẹt khám phá / Bình luận mới", done: false, pts: 25 },
      { label: "Tương tác chủ đề Ngôn ngữ / Lễ hội", done: false, pts: 35 }
    ];

    const notiHTML = DATA.noti ? `<div class="pt-noti">🌱 <b>PETAL:</b> ${esc(DATA.noti)}</div>` : "";
    let bodyHTML = "";

    if (activeTab === "vcall") bodyHTML = notiHTML + renderVcallBody();
    else if (activeTab === "profile") { stopRingtone(); bodyHTML = notiHTML + renderProfileMode(); }
    else if (activeTab === "garden") {
      stopRingtone();
      const chips = streaks.length > 1
        ? `<div class="pt-matches">${streaks.map((s, i) => `<button class="pt-chip ${i === activeIdx ? "on" : ""}" data-idx="${i}">${esc(s.nick)} · ${num(s.days, 0)}d</button>`).join("")}</div>`
        : "";
      const roadHTML = showRoadmap
        ? `<div class="pt-road">${MILESTONES.slice(1).map((m) => `<div class="pt-ritem ${num(cur.days, 0) >= m.min ? "done" : ""}"><b>${m.min}d</b><br>${esc(m.name)}</div>`).join("")}</div>`
        : "";
      const vc = String(cur.videoConsent || "0/2");
      const vcClass = vc.startsWith("2") ? "ok" : (vc.startsWith("1") ? "warn" : "");
      const mutualLabel = cur.mutualToday
        ? "✓ Cả hai đã nhắn hôm nay"
        : (cur.nudge || (cur.expiring ? "⏳ (｡Ó﹏Ò｡) Bạn ơi sắp mất chuỗi rồi kìaaaa!" : "🌱 (っ˘ω˘ς) Nhắn 2 chiều để tưới cây hôm nay nè"));
      const mutualClass = cur.mutualToday ? "ok" : (cur.expiring ? "cute" : "warn");
      const pNp = NAMEPLATES[cur.nameplate] || NAMEPLATES.none;
      const quizTag = cur.quizReady ? `<span class="pt-tag cute">🎲 Thử thách hiểu nhau sẵn sàng (/quiz)</span>` : "";

      bodyHTML = `
        ${notiHTML}
        ${chips}
        <div class="pt-card" id="ptCard">
          <div class="pt-head" style="${cur.nameplate && cur.nameplate !== "none" ? `position:relative;padding:8px 10px;border-radius:11px;overflow:hidden;background:${pNp.bg};border:1px solid ${pNp.border}` : ""}">
            ${cur.nameplate && cur.nameplate !== "none" ? pNp.svg(uid("gnp")) : ""}
            <div class="pt-id" style="position:relative;z-index:2">
              ${renderAvatar(initials, cur.frame || "default", 52)}
              <div>
                <div class="pt-nick">${esc(cur.nick)} <span style="font-size:11px;color:#38bdf8">✓</span></div>
                <div class="pt-meta">${esc(cur.city || "Toàn cầu")} · ${esc(cur.distance || "—")} · ${esc(cur.intent || "Kết nối")}</div>
              </div>
            </div>
            <div class="pt-days" style="position:relative;z-index:2">
              <b style="color:${st.accent}">${num(cur.days, 0)}</b>
              <span>Ngày chuỗi</span>
            </div>
          </div>
          <div class="pt-stage">
            ${renderPlantSVG(st.id, st.accent)}
            <div class="pt-stname" style="color:${st.accent}">${esc(st.name)}</div>
            <div class="pt-stsub">${esc(st.sub)}</div>
          </div>
          <div class="pt-barwrap"><div class="pt-bar" style="width:${pct}%;background:${st.accent}"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8">
            <span>${nextMk ? `Còn ${nextMk - num(cur.days, 0)} ngày tới mốc ${nextMk}d` : "Đã chạm đỉnh 500+ ngày"}</span>
            <span>${pct}%</span>
          </div>
          <div class="pt-tags">
            <span class="pt-tag ${mutualClass}">${esc(mutualLabel)}</span>
            <span class="pt-tag ${vcClass}">📹 Video: ${esc(vc)}</span>
            <span class="pt-tag">💧 Cứu chuỗi: ${freezes}</span>
            ${quizTag}
          </div>
          ${cur.note ? `<div style="margin-top:9px;font-size:11.5px;color:#cbd5e1;line-height:1.45">${esc(cur.note)}</div>` : ""}
          <div style="margin-top:10px;display:flex">
            <button class="pt-btn" id="ptRoadBtn">${showRoadmap ? "Thu gọn lộ trình" : "🌱 Xem lộ trình mốc 3 → 500 ngày"}</button>
          </div>
          ${roadHTML}
        </div>
      `;
    } else {
      stopRingtone();
      const ev = DATA.eventName ? `<div style="padding:8px 10px;border-radius:10px;background:rgba(192,132,252,0.14);border:1px solid rgba(192,132,252,0.35);font-size:12px;margin-bottom:10px">🎉 <b>${esc(DATA.eventName)}</b> · ${esc(DATA.eventDesc || "Sự kiện mùa đang mở")}</div>` : "";
      bodyHTML = `
        ${notiHTML}
        ${ev}
        <div class="pt-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <b style="font-size:13.5px">Nhiệm vụ hôm nay</b>
            <span style="font-size:12px;color:#7dd3fc">💧 ${dewPoints} Điểm Sương</span>
          </div>
          ${daily.map((t) => `<div class="pt-task ${t.done ? "done" : ""}"><span>${t.done ? "✓" : "○"} ${esc(t.label)}</span><b>+${num(t.pts, 20)} 💧</b></div>`).join("")}
          <div class="dc-hint">Gõ <code>/profile</code> để xem hồ sơ & tủ trang trí · <code>/shop</code> để tự đổi bằng Điểm Sương · <code>/gift @[Nick] [Tên món]</code> để tặng bằng tiền thật.</div>
        </div>
      `;
    }

    const showGardenTabs = activeTab === "garden" || activeTab === "daily";
    const rightPill = activeTab === "vcall"
      ? "📹 Video Call"
      : (activeTab === "profile" ? "👤 Hồ Sơ PETAL" : `💧 ${dewPoints} · ${esc(DATA.season || "Mùa Thu")}`);
    const footLeft = activeTab === "vcall"
      ? "Khóa xác nhận video 2 phía · Chỉ hiển thị"
      : (activeTab === "profile" ? "Hồ sơ ẩn danh · Mọi thao tác gõ lệnh trong chat" : "Chế độ xem · Gõ /profile xem hồ sơ cá nhân");

    root.innerHTML = `
      <div class="pt-wrap">
        <div class="pt-top">
          <div class="pt-brand">🌸 PETAL <span style="font-size:11px;font-weight:500;color:#94a3b8">18+ Global</span></div>
          <div class="pt-pill">${rightPill}</div>
        </div>
        ${showGardenTabs ? `
          <div class="pt-tabs">
            <button class="pt-tab ${activeTab === "garden" ? "on" : ""}" data-tab="garden">🌱 Vườn Chuỗi</button>
            <button class="pt-tab ${activeTab === "daily" ? "on" : ""}" data-tab="daily">📋 Nhiệm Vụ</button>
          </div>` : ""}
        <div class="pt-body">${bodyHTML}</div>
        <div class="pt-foot">
          <span>${footLeft}</span>
          <span>${esc(DATA.dateLabel || (vcData.localTime ? `Giờ bên kia ${vcData.localTime}` : "PETAL"))}</span>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { activeTab = b.getAttribute("data-tab"); render(); }; });
    root.querySelectorAll("[data-idx]").forEach((b) => { b.onclick = () => { activeIdx = Number(b.getAttribute("data-idx")); showRoadmap = false; render(); }; });
    root.querySelectorAll("[data-dsub]").forEach((b) => { b.onclick = () => { decorSubTab = b.getAttribute("data-dsub"); render(); }; });
    root.querySelectorAll("[data-pframe]").forEach((b) => { b.onclick = () => { previewFrameKey = b.getAttribute("data-pframe"); render(); }; });
    root.querySelectorAll("[data-peffect]").forEach((b) => { b.onclick = () => { previewEffectKey = b.getAttribute("data-peffect"); render(); }; });
    root.querySelectorAll("[data-pnameplate]").forEach((b) => { b.onclick = () => { previewNameplateKey = b.getAttribute("data-pnameplate"); render(); }; });

    const tw = document.getElementById("ptToggleWardrobe");
    if (tw) tw.onclick = () => { showWardrobe = !showWardrobe; render(); };
    const rb = document.getElementById("ptRoadBtn");
    if (rb) rb.onclick = () => { showRoadmap = !showRoadmap; render(); };

    if (activeTab === "vcall") {
      const v = DATA.vcall || {};
      const status = String(v.status || "waiting").toLowerCase();
      if (status === "connected") {
        stopRingtone();
        liveTimerId = setInterval(() => {
          vcElapsed += 1;
          const el = document.getElementById("vcTimer");
          if (el) el.textContent = fmtTime(vcElapsed);
        }, 1000);
        const btnSub = document.getElementById("vcBtnSub");
        if (btnSub) {
          btnSub.onclick = () => {
            if (v.translation) {
              if (!vcShowSub) { vcShowSub = true; vcShowTrans = true; }
              else if (vcShowTrans) { vcShowTrans = false; }
              else { vcShowSub = false; }
            } else { vcShowSub = !vcShowSub; }
            render();
          };
        }
        const btnHeart = document.getElementById("vcBtnHeart");
        if (btnHeart) {
          btnHeart.onclick = () => {
            const layer = document.getElementById("vcFloatLayer");
            if (!layer) return;
            const icons = ["🌸", "✨", "💗", "🌷"];
            for (let i = 0; i < 3; i++) {
              const el = document.createElement("span");
              el.className = "vc-petal";
              el.textContent = icons[Math.floor(Math.random() * icons.length)];
              el.style.left = (18 + Math.random() * 64) + "%";
              el.style.animationDelay = (i * 0.12) + "s";
              layer.appendChild(el);
              setTimeout(() => el.remove(), 1700);
            }
          };
        }
      } else if (status === "ringing" || status === "waiting") {
        const ringUrl = v.ringtoneUrl || DATA.ringtoneUrl || DEFAULT_RINGTONE_URL;
        const syncRingUI = () => {
          const b = document.getElementById("vcBtnRing");
          const m = document.getElementById("vcRingMeta");
          if (b) { b.textContent = isRingingSoundOn ? "🔊 Tắt chuông" : "🔔 Phát chuông"; b.className = "pt-btn" + (isRingingSoundOn ? " on" : ""); }
          if (m && ringStatusText) m.textContent = "🔔 " + ringStatusText;
        };
        if (!vcAutoRingAttempted) { vcAutoRingAttempted = true; startRingtone(ringUrl, false, syncRingUI); }
        const btnRing = document.getElementById("vcBtnRing");
        if (btnRing) {
          btnRing.onclick = () => {
            if (isRingingSoundOn) { stopRingtone(); ringStatusText = "Đã tắt chuông"; syncRingUI(); }
            else { startRingtone(ringUrl, true, syncRingUI); }
          };
        }
      }
    }
  }

  render();
})();
