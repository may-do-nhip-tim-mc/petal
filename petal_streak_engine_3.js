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

  // Active limited window info synced from AI:
  // DATA.limitedOpen = ["sakura","sakura_breeze"] or DATA.limitedDaysLeft = 2
  const activeLimitedKeys = Array.isArray(DATA.limitedOpen) ? DATA.limitedOpen : [];
  const limitedDaysLeft = num(DATA.limitedDaysLeft, 0);

  function getLimitedState(item, key, owned) {
    if (!item.limitedEvent) return { isLimited: false, locked: false, badge: "" };
    const isOpen = activeLimitedKeys.includes(key) || (DATA.activeEventKey && DATA.activeEventKey === item.eventKey && limitedDaysLeft > 0);
    if (owned) return { isLimited: true, locked: false, badge: "LIMITED" };
    if (isOpen) {
      const dl = limitedDaysLeft > 0 ? limitedDaysLeft : 3;
      return { isLimited: true, locked: false, badge: `LIMITED · ${dl}d`, sub: `Đang mở bán 3 ngày (${item.limitedEvent})` };
    }
    return { isLimited: true, locked: true, badge: "LIMITED", sub: `🔒 Mở 3 ngày dịp ${item.limitedEvent}` };
  }

  // Helper: Draw a rich multi-petal sunflower at (cx,cy)
  function drawSunflower(cx, cy, r, rot = 0) {
    let petals = "";
    for (let i = 0; i < 12; i++) {
      const a = rot + i * 30;
      petals += `<ellipse cx="0" cy="${-r * 0.72}" rx="${r * 0.24}" ry="${r * 0.52}" transform="rotate(${a})" fill="${i % 2 === 0 ? "#facc15" : "#f59e0b"}"/>`;
    }
    return `<g transform="translate(${cx},${cy})">${petals}<circle r="${r * 0.44}" fill="#451a03" stroke="#92400e" stroke-width="0.9"/><circle cx="${-r * 0.12}" cy="${-r * 0.12}" r="${r * 0.14}" fill="#78350f" opacity="0.7"/></g>`;
  }

  // Helper: Draw a shaded 5-petal blossom
  function drawBlossom(cx, cy, r, c1, c2, center) {
    let p = "";
    for (let i = 0; i < 5; i++) {
      p += `<ellipse cx="0" cy="${-r * 0.56}" rx="${r * 0.36}" ry="${r * 0.52}" transform="rotate(${i * 72})" fill="${i % 2 === 0 ? c1 : c2}"/>`;
    }
    return `<g transform="translate(${cx},${cy})">${p}<circle r="${r * 0.26}" fill="${center}"/></g>`;
  }

  // Helper: Draw a plump shaded strawberry
  function drawStrawberry(cx, cy, s, rot, gradId) {
    return `
      <g transform="translate(${cx},${cy}) rotate(${rot}) scale(${s})">
        <path d="M0 -8 C7.5 -8 9.2 -0.8 5.2 6.4 C2.2 10.6 -2.2 10.6 -5.2 6.4 C-9.2 -0.8 -7.5 -8 0 -8 Z" fill="url(#${gradId})" stroke="#ffe4e6" stroke-width="0.7"/>
        <ellipse cx="-2.4" cy="-2.8" rx="1.6" ry="3.2" transform="rotate(-18 -2.4 -2.8)" fill="#fff" opacity="0.28"/>
        <path d="M-5.8 -7.2 L-1.8 -4.2 L0 -6.4 L1.8 -4.2 L5.8 -7.2 L2.5 -9.8 L0 -7.6 L-2.5 -9.8 Z" fill="#22c55e" stroke="#15803d" stroke-width="0.5"/>
        <circle cx="-2.4" cy="-0.4" r="0.75" fill="#fef08a"/><circle cx="2.2" cy="0.2" r="0.75" fill="#fef08a"/>
        <circle cx="0" cy="3.6" r="0.75" fill="#fef08a"/><circle cx="-1.6" cy="5.6" r="0.65" fill="#fef08a"/>
      </g>`;
  }

  // =========================================================================
  // 1. DISCORD-GRADE SVG AVATAR FRAMES (LUSH WREATHS, GLOWS & SEASONAL LIMITED)
  // =========================================================================
  const FRAMES = {
    default: {
      label: "Mặc định",
      dewPrice: "Miễn phí",
      giftPrice: "—",
      ringBg: "rgba(148,163,184,0.22)",
      svg: () => `
        <circle cx="50" cy="50" r="39" fill="none" stroke="rgba(148,163,184,0.45)" stroke-width="2.2"/>
        <circle cx="50" cy="50" r="42.5" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
      `
    },
    berry_bunny: {
      label: "Thỏ Dâu Ngọt",
      dewPrice: "260 💧",
      giftPrice: "59.000₫ / $2.99",
      ringBg: "rgba(74,222,128,0.16)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_vn" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#86efac"/><stop offset="50%" stop-color="#22c55e"/><stop offset="100%" stop-color="#15803d"/>
          </linearGradient>
          <radialGradient id="${id}_st" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#fda4af"/><stop offset="52%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#9f1239"/>
          </radialGradient>
        </defs>
        <!-- Unified green strawberry vine IS the frame ring -->
        <circle cx="50" cy="50" r="40" fill="none" stroke="#14532d" stroke-width="5.2"/>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_vn)" stroke-width="3.2"/>
        <path d="M12 42 C10 24 26 9 48 9 C70 9 88 23 89 44" fill="none" stroke="#4ade80" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
        <!-- Soft green vine leaves hugging the ring -->
        <path d="M16 32 C7 27 8 18 17 20 C21 23 20 29 16 32 Z" fill="#4ade80" stroke="#15803d" stroke-width="0.7"/>
        <path d="M14 58 C5 56 6 66 14 67 C19 66 19 60 14 58 Z" fill="#22c55e" stroke="#14532d" stroke-width="0.7"/>
        <path d="M84 42 C93 38 94 48 85 50 C81 49 80 44 84 42 Z" fill="#4ade80" stroke="#15803d" stroke-width="0.7"/>
        <path d="M62 88 C66 96 75 94 74 86 C71 83 65 84 62 88 Z" fill="#22c55e" stroke="#14532d" stroke-width="0.7"/>
        <path d="M36 89 C32 96 24 93 26 86 C30 83 34 85 36 89 Z" fill="#86efac" stroke="#15803d" stroke-width="0.7"/>
        <!-- Plump white chibi bunny peeking on top-left of green vine -->
        <g transform="translate(26,18) rotate(-14)">
          <ellipse cx="-5.5" cy="-10" rx="3.4" ry="8.5" transform="rotate(-14 -5.5 -10)" fill="#fff5f5" stroke="#fecdd3" stroke-width="0.9"/>
          <ellipse cx="-5.5" cy="-9.5" rx="1.6" ry="5.2" transform="rotate(-14 -5.5 -9.5)" fill="#fda4af"/>
          <ellipse cx="4.5" cy="-10.5" rx="3.4" ry="8.5" transform="rotate(10 4.5 -10.5)" fill="#fff5f5" stroke="#fecdd3" stroke-width="0.9"/>
          <ellipse cx="4.5" cy="-10" rx="1.6" ry="5.2" transform="rotate(10 4.5 -10)" fill="#fda4af"/>
          <ellipse cx="0" cy="0" rx="9.5" ry="7.8" fill="#fffafa" stroke="#fecdd3" stroke-width="0.9"/>
          <circle cx="-3.4" cy="-0.4" r="1.2" fill="#3f1d28"/><circle cx="3.4" cy="-0.4" r="1.2" fill="#3f1d28"/>
          <ellipse cx="-5.5" cy="1.8" rx="1.9" ry="1.1" fill="#fda4af" opacity="0.8"/>
          <ellipse cx="5.5" cy="1.8" rx="1.9" ry="1.1" fill="#fda4af" opacity="0.8"/>
          <path d="M-1.4 1.6 Q0 2.9 1.4 1.6" fill="none" stroke="#9f1239" stroke-width="0.9" stroke-linecap="round"/>
        </g>
        <!-- Glossy strawberries nestled right along the green vine -->
        ${drawStrawberry(77, 22, 1.0, 22, `${id}_st`)}
        ${drawStrawberry(22, 77, 0.92, -28, `${id}_st`)}
        ${drawStrawberry(81, 69, 0.78, 35, `${id}_st`)}
        <!-- Creamy 5-petal white strawberry blossoms -->
        ${drawBlossom(54, 11, 7.2, "#ffffff", "#fff1f2", "#facc15")}
        ${drawBlossom(50, 89, 7.8, "#ffffff", "#fff1f2", "#fbbf24")}
        ${drawBlossom(12, 47, 5.8, "#fff1f2", "#ffffff", "#fde047")}
      `
    },
    sunflower_wreath: {
      label: "Vòng Hướng Dương",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      ringBg: "rgba(250,204,21,0.18)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_sf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#4ade80"/><stop offset="50%" stop-color="#16a34a"/><stop offset="100%" stop-color="#14532d"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_sf)" stroke-width="3.6"/>
        <path d="M12 48 C10 24 30 8 54 10" fill="none" stroke="#86efac" stroke-width="1.6" opacity="0.75"/>
        <!-- Botanical leaves -->
        <path d="M35 12 C28 3 19 6 22 14 C25 18 32 16 35 12 Z" fill="#22c55e" stroke="#14532d" stroke-width="0.7"/>
        <path d="M84 48 C94 44 95 55 86 58 C81 56 80 51 84 48 Z" fill="#16a34a" stroke="#14532d" stroke-width="0.7"/>
        <path d="M72 84 C77 93 66 96 63 87 C64 83 69 82 72 84 Z" fill="#4ade80" stroke="#14532d" stroke-width="0.7"/>
        <path d="M16 34 C7 30 6 41 15 43 C19 41 19 37 16 34 Z" fill="#15803d"/>
        <!-- Cluster of layered sunflowers matching reference -->
        ${drawSunflower(68, 15, 11.5, 12)}
        ${drawSunflower(84, 29, 12.5, 25)}
        ${drawSunflower(18, 26, 9.5, 5)}
        ${drawSunflower(13, 56, 11.5, 18)}
        ${drawSunflower(25, 79, 12.2, 8)}
        ${drawSunflower(43, 88, 9.2, 22)}
      `
    },
    moon_clouds: {
      label: "Trăng Mây Đêm",
      dewPrice: "340 💧",
      giftPrice: "79.000₫ / $3.99",
      ringBg: "rgba(99,102,241,0.22)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="${id}_mc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e0f2fe"/><stop offset="50%" stop-color="#818cf8"/><stop offset="100%" stop-color="#312e81"/>
          </linearGradient>
          <radialGradient id="${id}_cl" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#f0f9ff"/><stop offset="55%" stop-color="#93c5fd"/><stop offset="100%" stop-color="#3730a3"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_mc)" stroke-width="2.6" opacity="0.85"/>
        <!-- Fluffy glowing indigo clouds top-right & bottom-left -->
        <g opacity="0.95">
          <circle cx="22" cy="76" r="11" fill="url(#${id}_cl)"/>
          <circle cx="33" cy="83" r="9.5" fill="url(#${id}_cl)"/>
          <circle cx="15" cy="66" r="8" fill="url(#${id}_cl)"/>
          <circle cx="44" cy="87" r="6.5" fill="url(#${id}_cl)" opacity="0.85"/>
          <circle cx="72" cy="15" r="8.5" fill="url(#${id}_cl)" opacity="0.9"/>
          <circle cx="82" cy="22" r="7" fill="url(#${id}_cl)" opacity="0.85"/>
          <circle cx="88" cy="40" r="6" fill="url(#${id}_cl)" opacity="0.75"/>
        </g>
        <!-- Luminous crescent moon nestled in bottom-left cloud -->
        <path d="M27 65 A10.5 10.5 0 1 0 38 78 A8.2 8.2 0 1 1 27 65 Z" fill="#fef9c3" filter="url(#${id}_gl)"/>
        <path d="M52 8 L53.4 11.4 L57 12.6 L53.4 13.8 L52 17.2 L50.6 13.8 L47 12.6 L50.6 11.4 Z" fill="#fff" class="pt-pulse"/>
        <circle cx="86" cy="66" r="1.8" fill="#bae6fd" class="pt-pulse"/>
        <circle cx="20" cy="22" r="1.6" fill="#e0e7ff" class="pt-pulse"/>
      `
    },
    violet_aura: {
      label: "Cực Quang Tím",
      dewPrice: "360 💧",
      giftPrice: "89.000₫ / $4.49",
      ringBg: "rgba(168,85,247,0.24)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="${id}_va" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stop-color="#f472b6" stop-opacity="0.15"/>
            <stop offset="45%" stop-color="#a855f7" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#e9d5ff" stop-opacity="0.95"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="#c084fc" stroke-width="3.6" filter="url(#${id}_gl)" opacity="0.9"/>
        <!-- Vertical shimmering aurora curtains hugging left and right sides -->
        <path d="M12 78 C8 56 9 32 18 18 C22 30 20 58 18 82 Z" fill="url(#${id}_va)" opacity="0.72" filter="url(#${id}_gl)"/>
        <path d="M88 78 C92 56 91 30 81 17 C77 30 80 58 82 82 Z" fill="url(#${id}_va)" opacity="0.72" filter="url(#${id}_gl)"/>
        <path d="M22 14 C36 6 64 6 78 14" fill="none" stroke="#f5d0fe" stroke-width="2.4" stroke-linecap="round" filter="url(#${id}_gl)"/>
        <path d="M20 26 L21.8 30.2 L26 32 L21.8 33.8 L20 38 L18.2 33.8 L14 32 L18.2 30.2 Z" fill="#fff" class="pt-pulse"/>
        <path d="M82 64 L83.5 67.5 L87 69 L83.5 70.5 L82 74 L80.5 70.5 L77 69 L80.5 67.5 Z" fill="#fef08a" class="pt-pulse"/>
        <circle cx="76" cy="24" r="2.2" fill="#e9d5ff" class="pt-pulse"/>
        <circle cx="16" cy="70" r="2" fill="#fbcfe8" class="pt-pulse"/>
      `
    },
    pastel_stars: {
      label: "Trăng Sao Kẹo Ngọt",
      dewPrice: "290 💧",
      giftPrice: "69.000₫ / $3.49",
      ringBg: "rgba(244,114,182,0.18)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="${id}_ps" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#f9a8d4"/><stop offset="50%" stop-color="#fef08a"/><stop offset="100%" stop-color="#c4b5fd"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_ps)" stroke-width="2.2" opacity="0.7"/>
        <!-- Glowing pastel crescent + plump stars arching across the top -->
        <path d="M18 22 A8 8 0 1 0 28 31 A6.2 6.2 0 1 1 18 22 Z" fill="#f9a8d4" stroke="#fff" stroke-width="0.9" filter="url(#${id}_gl)"/>
        <polygon points="34,11 36,15 40.5,15.5 37,18.2 38,22.5 34,20.2 30,22.5 31,18.2 27.5,15.5 32,15" fill="#bae6fd" stroke="#fff" stroke-width="0.8" filter="url(#${id}_gl)"/>
        <polygon points="50,4 52.6,9.4 58.5,10 54,13.8 55.3,19.5 50,16.6 44.7,19.5 46,13.8 41.5,10 47.4,9.4" fill="#fef08a" stroke="#fff" stroke-width="0.9" filter="url(#${id}_gl)"/>
        <polygon points="68,10 69.8,13.6 73.8,14 70.8,16.6 71.6,20.4 68,18.4 64.4,20.4 65.2,16.6 62.2,14 66.2,13.6" fill="#f9a8d4" stroke="#fff" stroke-width="0.8" filter="url(#${id}_gl)"/>
        <circle cx="80" cy="23" r="3.2" fill="#ddd6fe" stroke="#fff" stroke-width="0.8" class="pt-pulse"/>
        <circle cx="85" cy="31" r="2" fill="#fef08a" class="pt-pulse"/>
      `
    },
    prism_crystal: {
      label: "Vương Miện Pha Lê",
      dewPrice: "450 💧",
      giftPrice: "99.000₫ / $4.99",
      ringBg: "rgba(251,113,133,0.22)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="${id}_rg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff7ed"/><stop offset="45%" stop-color="#fda4af"/><stop offset="100%" stop-color="#c084fc"/>
          </linearGradient>
          <linearGradient id="${id}_sh1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffffff"/><stop offset="40%" stop-color="#fbcfe8"/><stop offset="100%" stop-color="#9f1239"/>
          </linearGradient>
          <linearGradient id="${id}_sh2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef3c7"/><stop offset="50%" stop-color="#fb7185"/><stop offset="100%" stop-color="#581c87"/>
          </linearGradient>
        </defs>
        <!-- Soft luminous aura + sculpted metallic double-ring -->
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_rg)" stroke-width="3.4" filter="url(#${id}_gl)"/>
        <circle cx="50" cy="50" r="43.5" fill="none" stroke="rgba(254,240,138,0.45)" stroke-width="1" stroke-dasharray="10 6" class="pt-spin-slow"/>
        <!-- Translucent layered crystal crown emerging organically from top arc -->
        <g filter="url(#${id}_gl)">
          <polygon points="50,0 56,14 50,18 44,14" fill="url(#${id}_sh1)" stroke="#fff" stroke-width="0.7"/>
          <polygon points="50,0 56,14 50,18" fill="#ffffff" opacity="0.32"/>
          <polygon points="36,4 45,14 40,19 32,14" fill="url(#${id}_sh2)" stroke="#fff7ed" stroke-width="0.6"/>
          <polygon points="64,4 68,14 60,19 55,14" fill="url(#${id}_sh2)" stroke="#fff7ed" stroke-width="0.6"/>
          <polygon points="24,12 34,17 30,22 21,19" fill="url(#${id}_sh1)" stroke="#fff" stroke-width="0.5"/>
          <polygon points="76,12 79,19 70,22 66,17" fill="url(#${id}_sh1)" stroke="#fff" stroke-width="0.5"/>
        </g>
        <!-- Bottom crystal pendant & starlight dust -->
        <polygon points="50,83 54.5,90 50,97 45.5,90" fill="url(#${id}_sh1)" stroke="#fff" stroke-width="0.7" filter="url(#${id}_gl)"/>
        <path d="M13 48 L15 51 L18 52 L15 53 L13 56 L11 53 L8 52 L11 51 Z" fill="#fef08a" class="pt-pulse"/>
        <path d="M87 48 L89 51 L92 52 L89 53 L87 56 L85 53 L82 52 L85 51 Z" fill="#fbcfe8" class="pt-pulse"/>
      `
    },
    sprout: {
      label: "Vòng Mầm Sương",
      dewPrice: "150 💧",
      giftPrice: "39.000₫ / $1.99",
      ringBg: "rgba(74,222,128,0.18)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#86efac"/><stop offset="50%" stop-color="#22c55e"/><stop offset="100%" stop-color="#15803d"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_g)" stroke-width="3.2"/>
        <circle cx="50" cy="50" r="43.5" fill="none" stroke="#bbf7d0" stroke-width="1" stroke-dasharray="6 5" opacity="0.68" class="pt-spin-slow"/>
        <path d="M50 11 C42 2 32 5 34 12 C37 18 45 15 50 11 Z" fill="#4ade80" stroke="#dcfce7" stroke-width="0.9"/>
        <path d="M50 11 C58 2 68 5 66 12 C63 18 55 15 50 11 Z" fill="#86efac" stroke="#dcfce7" stroke-width="0.9"/>
        <circle cx="23" cy="24" r="2.6" fill="#e0f2fe" class="pt-pulse"/>
        <circle cx="77" cy="75" r="2.4" fill="#bbf7d0" class="pt-pulse"/>
      `
    },
    // === SEASONAL LIMITED 3-DAY FRAMES ===
    sakura: {
      label: "Vòng Hoa Anh Đào",
      dewPrice: "350 💧",
      giftPrice: "79.000₫ / $3.99",
      limitedEvent: "Mùa Hoa Anh Đào (Xuân)",
      eventKey: "spring_sakura",
      ringBg: "rgba(244,114,182,0.22)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_sk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fbcfe8"/><stop offset="50%" stop-color="#f472b6"/><stop offset="100%" stop-color="#be185d"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="#831843" stroke-width="4.4" opacity="0.7"/>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_sk)" stroke-width="2.8"/>
        ${drawBlossom(21, 21, 10.5, "#fbcfe8", "#f9a8d4", "#fde047")}
        ${drawBlossom(80, 26, 9, "#f9a8d4", "#fbcfe8", "#fef08a")}
        ${drawBlossom(76, 78, 10.8, "#fbcfe8", "#f472b6", "#fde047")}
        ${drawBlossom(24, 79, 8.2, "#fce7f3", "#f9a8d4", "#fbbf24")}
        <path d="M49 7 C45 3 51 0 54 5 C53 8 50 9 49 7 Z" fill="#fbcfe8" class="pt-float"/>
      `
    },
    autumn_robin: {
      label: "Cành Thu Chim Cổ Đỏ",
      dewPrice: "360 💧",
      giftPrice: "89.000₫ / $4.49",
      limitedEvent: "Trung Thu & Vũ Hội Thu",
      eventKey: "autumn_festival",
      ringBg: "rgba(249,115,22,0.22)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_tw" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#b45309"/><stop offset="50%" stop-color="#ea580c"/><stop offset="100%" stop-color="#7c2d12"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_tw)" stroke-width="3.6"/>
        <path d="M12 42 C10 22 28 8 50 10 C70 11 86 24 89 44" fill="none" stroke="#9a3412" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M88 56 C85 78 68 91 46 89 C25 87 11 72 12 52" fill="none" stroke="#c2410c" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M17 30 C9 25 10 17 18 19 C22 22 21 27 17 30 Z" fill="#f97316" stroke="#fed7aa" stroke-width="0.6"/>
        <path d="M22 76 C13 80 15 88 23 86 C27 83 26 78 22 76 Z" fill="#fb923c" stroke="#ffedd5" stroke-width="0.6"/>
        <circle cx="29" cy="14" r="2.5" fill="#ef4444"/><circle cx="34" cy="12" r="2" fill="#f97316"/>
        <circle cx="13" cy="60" r="2.3" fill="#ef4444"/><circle cx="68" cy="87" r="2.4" fill="#ef4444"/>
        <g transform="translate(74,20)">
          <path d="M-8 3 C-6 -5 3 -8 10 -4 C13 -2 13 3 9 6 C4 9 -4 8 -8 3 Z" fill="#78716c"/>
          <path d="M-6 2 C-4 -3 2 -4 5 0 C6 4 2 7 -4 6 Z" fill="#fb923c"/>
          <circle cx="-3" cy="-2.5" r="1.1" fill="#0f172a"/>
          <path d="M-7 -2 L-11 -1 L-7 1 Z" fill="#fbbf24"/>
        </g>
      `
    },
    snow_flurries: {
      label: "Bão Tuyết Bạc",
      dewPrice: "380 💧",
      giftPrice: "89.000₫ / $4.49",
      limitedEvent: "Giáng Sinh & Giao Thừa (Đông)",
      eventKey: "winter_christmas",
      ringBg: "rgba(56,189,248,0.22)",
      svg: (id) => `
        <defs>
          <filter id="${id}_gl" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="${id}_sn" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f0f9ff"/><stop offset="50%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
        </defs>
        <!-- Frosted luminous halo matching Discord Snow Flurries -->
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_sn)" stroke-width="4.2" filter="url(#${id}_gl)"/>
        <circle cx="50" cy="50" r="44" fill="none" stroke="#e0f2fe" stroke-width="1.3" stroke-dasharray="2 4" opacity="0.85" class="pt-spin-slow"/>
        <path d="M20 22 L20 30 M16 26 L24 26 M17.5 23.5 L22.5 28.5 M22.5 23.5 L17.5 28.5" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M80 70 L80 78 M76 74 L84 74 M77.5 71.5 L82.5 76.5 M82.5 71.5 L77.5 76.5" stroke="#e0f2fe" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="77" cy="20" r="2.2" fill="#fff" class="pt-pulse"/><circle cx="24" cy="80" r="2" fill="#bae6fd" class="pt-pulse"/>
        <circle cx="88" cy="46" r="1.6" fill="#fff" class="pt-pulse"/><circle cx="12" cy="54" r="1.5" fill="#7dd3fc" class="pt-pulse"/>
      `
    },
    anniversary: {
      label: "Vòng Niên Kỷ 365",
      dewPrice: "Mốc 365d",
      giftPrice: "—",
      ringBg: "rgba(251,191,36,0.26)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_an" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_an)" stroke-width="3.6"/>
        <circle cx="50" cy="50" r="44.5" fill="none" stroke="#fde68a" stroke-width="1.2" stroke-dasharray="3 4" class="pt-spin-slow"/>
        <path d="M40 12 L44 3 L50 10 L56 3 L60 12 Z" fill="#fbbf24" stroke="#fffbeb" stroke-width="0.9"/>
        <path d="M22 78 C34 90 66 90 78 78" fill="none" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
      `
    }
  };

  // =========================================================================
  // 2. DISCORD-STYLE PROFILE CARD EFFECTS (FULL-CARD SVG OVERLAYS + LIMITED)
  // =========================================================================
  const EFFECTS = {
    none: {
      label: "Không hiệu ứng",
      dewPrice: "Miễn phí",
      giftPrice: "—",
      bannerBg: "linear-gradient(150deg,#1e293b 0%,#111827 58%,#0b1020 100%)",
      svg: () => ""
    },
    strawberry_garden: {
      label: "Vườn Dâu Thỏ Trắng",
      dewPrice: "420 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "radial-gradient(circle at 75% 22%, rgba(244,114,182,0.16), transparent 55%), linear-gradient(155deg,#241727 0%,#191627 58%,#101322 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 220" preserveAspectRatio="none" class="pt-eff-svg">
          <defs>
            <radialGradient id="${id}_st" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#fda4af"/><stop offset="55%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#9f1239"/>
            </radialGradient>
          </defs>
          <!-- Top & Bottom lush green strawberry vines framing the profile card -->
          <path d="M0 10 Q45 24 90 12 Q135 24 180 12 Q225 24 270 12 Q315 24 360 10" fill="none" stroke="#22c55e" stroke-width="4" opacity="0.92"/>
          <path d="M0 10 Q45 24 90 12 Q135 24 180 12 Q225 24 270 12 Q315 24 360 10" fill="none" stroke="#86efac" stroke-width="1.5" opacity="0.8"/>
          <path d="M0 212 Q60 198 120 210 Q180 198 240 210 Q300 198 360 212" fill="none" stroke="#22c55e" stroke-width="4.2" opacity="0.92"/>
          <!-- Peeking plump white bunny top-center -->
          <g transform="translate(180,12)">
            <ellipse cx="-8" cy="-8" rx="4" ry="9" transform="rotate(-12 -8 -8)" fill="#fff5f5" stroke="#fecdd3" stroke-width="0.9"/>
            <ellipse cx="8" cy="-8" rx="4" ry="9" transform="rotate(12 8 -8)" fill="#fff5f5" stroke="#fecdd3" stroke-width="0.9"/>
            <ellipse cx="0" cy="2" rx="13" ry="9" fill="#fffafa" stroke="#fecdd3" stroke-width="0.9"/>
            <circle cx="-4" cy="2" r="1.4" fill="#3f1d28"/><circle cx="4" cy="2" r="1.4" fill="#3f1d28"/>
            <ellipse cx="-7" cy="4.2" rx="2.4" ry="1.2" fill="#fda4af"/><ellipse cx="7" cy="4.2" rx="2.4" ry="1.2" fill="#fda4af"/>
          </g>
          ${drawStrawberry(42, 16, 1.15, -18, `${id}_st`)}
          ${drawStrawberry(316, 16, 1.15, 18, `${id}_st`)}
          ${drawStrawberry(68, 206, 1.1, 22, `${id}_st`)}
          ${drawStrawberry(292, 206, 1.1, -22, `${id}_st`)}
          ${drawBlossom(112, 15, 7.5, "#fff", "#fff1f2", "#facc15")}
          ${drawBlossom(248, 15, 7.5, "#fff", "#fff1f2", "#facc15")}
          ${drawBlossom(180, 208, 8.2, "#fff", "#fff1f2", "#fbbf24")}
          <circle cx="290" cy="70" r="2.2" fill="#fef08a" class="pt-pulse"/>
          <circle cx="320" cy="112" r="1.8" fill="#fbcfe8" class="pt-float"/>
          <circle cx="264" cy="148" r="2" fill="#e9d5ff" class="pt-pulse"/>
        </svg>
      `
    },
    twilight_fireflies: {
      label: "Đom Đóm Rừng Đêm",
      dewPrice: "400 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "radial-gradient(circle at 82% 24%, rgba(217,70,239,0.20), transparent 55%), linear-gradient(155deg,#181426 0%,#141724 58%,#0a0e18 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 220" preserveAspectRatio="none" class="pt-eff-svg">
          <defs>
            <filter id="${id}_ff" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <!-- Botanical grass blades framing right & bottom-left corners -->
          <path d="M360 110 Q332 138 318 184 M360 140 Q338 164 330 220 M360 76 Q336 96 326 126" fill="none" stroke="#166534" stroke-width="4" stroke-linecap="round"/>
          <path d="M360 118 Q336 144 324 188 M360 88 Q340 108 334 132" fill="none" stroke="#4ade80" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
          <path d="M0 156 Q24 176 34 220 M0 176 Q16 196 20 220" fill="none" stroke="#15803d" stroke-width="3.4" stroke-linecap="round"/>
          <!-- Glowing magenta & gold fireflies -->
          <g filter="url(#${id}_ff)">
            <circle cx="292" cy="44" r="3" fill="#f0abfc" class="pt-pulse"/>
            <circle cx="322" cy="78" r="2.4" fill="#f472b6" class="pt-float"/>
            <circle cx="246" cy="28" r="2.2" fill="#e879f9" class="pt-pulse"/>
            <circle cx="48" cy="176" r="2.8" fill="#f0abfc" class="pt-pulse"/>
            <circle cx="276" cy="166" r="2.4" fill="#fde68a" class="pt-float"/>
            <circle cx="144" cy="194" r="2" fill="#f9a8d4" class="pt-pulse"/>
          </g>
        </svg>
      `
    },
    starlight_drape: {
      label: "Rèm Sao Băng",
      dewPrice: "400 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "radial-gradient(circle at 70% 18%, rgba(99,102,241,0.28), transparent 55%), linear-gradient(155deg,#1e1b4b 0%,#26215c 48%,#0f172a 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 220" preserveAspectRatio="none" class="pt-eff-svg">
          <path d="M0 18 Q65 62 135 22 Q205 68 280 24 Q325 52 360 20" fill="none" stroke="#c4b5fd" stroke-width="1.4" opacity="0.72"/>
          <path d="M40 0 L40 68 M242 0 L242 86 M318 0 L318 60" stroke="rgba(224,231,255,0.42)" stroke-width="1" stroke-dasharray="2 3"/>
          <path d="M242 74 L245 83 L254 86 L245 89 L242 98 L239 89 L230 86 L239 83 Z" fill="#fff" class="pt-pulse"/>
          <path d="M318 52 A8 8 0 1 0 326 65 A6 6 0 1 1 318 52 Z" fill="#fef08a" opacity="0.92"/>
          <circle cx="168" cy="36" r="1.8" fill="#bae6fd" class="pt-pulse"/>
          <circle cx="294" cy="138" r="2.2" fill="#e9d5ff" class="pt-float"/>
        </svg>
      `
    },
    // === SEASONAL LIMITED 3-DAY PROFILE EFFECTS ===
    deep_ocean: {
      label: "Đại Dương Sâu Thẳm",
      dewPrice: "440 💧",
      giftPrice: "109.000₫ / $5.49",
      limitedEvent: "Đêm Trắng & Nhạc Hội Hè",
      eventKey: "summer_ocean",
      bannerBg: "radial-gradient(circle at 60% 35%, rgba(56,189,248,0.34), transparent 58%), linear-gradient(160deg,#082f49 0%,#0c4a6e 52%,#082032 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 220" preserveAspectRatio="none" class="pt-eff-svg">
          <circle cx="236" cy="76" r="64" fill="none" stroke="rgba(186,230,253,0.18)" stroke-width="1.6"/>
          <circle cx="236" cy="76" r="96" fill="none" stroke="rgba(125,211,252,0.12)" stroke-width="1.2"/>
          <!-- Swimming silhouettes & bubbles -->
          <path d="M268 42 C284 36 302 40 314 50 C298 48 286 52 272 58 L278 49 Z" fill="#082f49" opacity="0.72"/>
          <path d="M196 126 C210 120 224 123 234 132 C222 131 212 134 202 139 Z" fill="#082f49" opacity="0.6"/>
          <circle cx="304" cy="96" r="3" fill="#e0f2fe" opacity="0.6" class="pt-float"/>
          <circle cx="286" cy="128" r="2" fill="#bae6fd" opacity="0.55" class="pt-float"/>
          <circle cx="64" cy="184" r="2.4" fill="#7dd3fc" opacity="0.5" class="pt-float"/>
        </svg>
      `
    },
    deck_halls: {
      label: "Vòng Nguyệt Quế Đêm Đông",
      dewPrice: "450 💧",
      giftPrice: "109.000₫ / $5.49",
      limitedEvent: "Giáng Sinh & Giao Thừa (Đông)",
      eventKey: "winter_christmas",
      bannerBg: "radial-gradient(circle at 50% 10%, rgba(220,38,38,0.22), transparent 52%), linear-gradient(155deg,#1f1618 0%,#141a1d 55%,#0b101b 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 220" preserveAspectRatio="none" class="pt-eff-svg">
          <path d="M0 14 Q90 28 180 14 Q270 28 360 14" fill="none" stroke="#15803d" stroke-width="8" opacity="0.92"/>
          <path d="M0 14 Q90 28 180 14 Q270 28 360 14" fill="none" stroke="#22c55e" stroke-width="2.4" stroke-dasharray="6 5" opacity="0.78"/>
          <!-- Festive crimson bow at top center -->
          <g transform="translate(180,16)">
            <path d="M0 0 C-14 -12 -24 -4 -14 6 C-8 10 -2 4 0 0 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="0.8"/>
            <path d="M0 0 C14 -12 24 -4 14 6 C8 10 2 4 0 0 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="0.8"/>
            <path d="M-2 2 L-10 18 L-3 14 Z M2 2 L10 18 L3 14 Z" fill="#b91c1c"/>
            <circle r="4" fill="#ef4444" stroke="#fef08a" stroke-width="0.8"/>
          </g>
          <circle cx="88" cy="18" r="3" fill="#ef4444"/><circle cx="96" cy="20" r="2.5" fill="#fbbf24"/>
          <circle cx="272" cy="18" r="3" fill="#ef4444"/><circle cx="264" cy="20" r="2.5" fill="#fbbf24"/>
          <circle cx="326" cy="80" r="2" fill="#e0f2fe" class="pt-float"/><circle cx="44" cy="158" r="1.8" fill="#fef08a" class="pt-pulse"/>
        </svg>
      `
    },
    sakura_breeze: {
      label: "Gió Hoa Anh Đào",
      dewPrice: "450 💧",
      giftPrice: "109.000₫ / $5.49",
      limitedEvent: "Mùa Hoa Anh Đào (Xuân)",
      eventKey: "spring_sakura",
      bannerBg: "radial-gradient(circle at 80% 18%, rgba(244,114,182,0.22), transparent 55%), linear-gradient(155deg,#2d142c 0%,#1f162e 52%,#111526 100%)",
      svg: () => `
        <svg viewBox="0 0 360 220" preserveAspectRatio="none" class="pt-eff-svg">
          <path d="M270 20 C278 14 284 22 276 28 C272 30 267 25 270 20 Z" fill="#fbcfe8" opacity="0.88" class="pt-float"/>
          <path d="M322 52 C330 46 336 54 328 60 C324 62 319 57 322 52 Z" fill="#f9a8d4" opacity="0.82" class="pt-float"/>
          <path d="M242 96 C249 91 254 98 247 103 C244 105 239 100 242 96 Z" fill="#fbcfe8" opacity="0.72" class="pt-float"/>
          <path d="M58 176 C66 170 72 178 64 184 C60 186 55 181 58 176 Z" fill="#f472b6" opacity="0.72" class="pt-float"/>
        </svg>
      `
    }
  };

  // =========================================================================
  // 3. DISCORD-STYLE NAMEPLATES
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
    violet_roses: {
      label: "Hoa Hồng Đêm Tím",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(30,41,82,0.52) 0%,rgba(49,46,129,0.68) 65%,rgba(88,28,135,0.75) 100%)",
      border: "rgba(192,132,252,0.48)",
      svg: () => `
        <svg viewBox="0 0 260 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <g transform="translate(232,24)">
            <circle r="11" fill="#7e22ce"/><circle cx="-2" cy="-1" r="7.5" fill="#a855f7"/>
            <circle cx="1" cy="0" r="4.2" fill="#e879f9"/><path d="M-12 6 C-18 4 -20 12 -12 12 Z" fill="#15803d"/>
          </g>
          <g transform="translate(206,30) scale(0.75)">
            <circle r="10" fill="#6b21a8"/><circle cx="-1" cy="-1" r="6.5" fill="#c084fc"/>
            <circle cx="1" cy="0" r="3.5" fill="#f0abfc"/>
          </g>
          <circle cx="186" cy="14" r="1.5" fill="#f5d0fe" opacity="0.8"/><circle cx="248" cy="10" r="1.8" fill="#e9d5ff" opacity="0.85"/>
        </svg>
      `
    },
    fairy_garden: {
      label: "Đèn Dây Vườn Tối",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(59,32,68,0.45) 0%,rgba(88,40,86,0.62) 65%,rgba(124,45,100,0.72) 100%)",
      border: "rgba(249,168,212,0.45)",
      svg: () => `
        <svg viewBox="0 0 260 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <path d="M168 4 Q205 18 260 8" fill="none" stroke="rgba(254,240,138,0.45)" stroke-width="1"/>
          <circle cx="184" cy="10" r="2.2" fill="#fef08a"/><circle cx="204" cy="14" r="2.4" fill="#fde047"/>
          <circle cx="226" cy="13" r="2.2" fill="#fed7aa"/><circle cx="246" cy="10" r="2.4" fill="#fef08a"/>
          <path d="M220 44 Q230 28 242 26 M236 44 Q246 30 258 32" fill="none" stroke="#c084fc" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M210 44 Q218 32 228 34" fill="none" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>
        </svg>
      `
    },
    koi_stream: {
      label: "Suối Cá Koi Xanh",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(14,116,144,0.28) 0%,rgba(2,132,199,0.52) 68%,rgba(56,189,248,0.68) 100%)",
      border: "rgba(56,189,248,0.45)",
      svg: () => `
        <svg viewBox="0 0 260 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <path d="M120 12 Q165 6 210 14 Q238 18 260 11" fill="none" stroke="rgba(224,242,254,0.32)" stroke-width="1.2"/>
          <g transform="translate(222,22) rotate(-14)">
            <path d="M-16 0 C-9 -7 4 -7 12 0 C4 7 -9 7 -16 0 Z" fill="#f8fafc" opacity="0.92"/>
            <path d="M-15 0 L-23 -6 L-20 0 L-23 6 Z" fill="#bae6fd" opacity="0.88"/>
            <ellipse cx="-2" cy="-2" rx="4" ry="2.2" fill="#38bdf8" opacity="0.7"/>
            <circle cx="7" cy="-1.2" r="1" fill="#0f172a"/>
          </g>
        </svg>
      `
    },
    sunset_ember: {
      label: "Hoàng Hôn Rực Lửa",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(127,29,29,0.32) 0%,rgba(194,65,12,0.52) 65%,rgba(251,191,36,0.62) 100%)",
      border: "rgba(251,146,60,0.48)",
      svg: () => `
        <svg viewBox="0 0 260 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <circle cx="228" cy="22" r="18" fill="rgba(254,240,138,0.28)"/>
          <circle cx="236" cy="20" r="10" fill="rgba(254,249,195,0.45)"/>
          <circle cx="196" cy="14" r="2.2" fill="#fde68a" opacity="0.85"/><circle cx="212" cy="32" r="1.8" fill="#fed7aa" opacity="0.8"/>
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
    for (const m of MILESTONES) {
      if (d >= m.min && d <= m.max) return m;
    }
    return MILESTONES[MILESTONES.length - 1];
  }

  function getNextMilestone(days) {
    const d = Math.max(0, num(days, 0));
    for (const mk of [3, 10, 30, 70, 120, 200, 365, 500]) {
      if (d < mk) return mk;
    }
    return null;
  }

  function renderAvatar(initials, frameKey, sizePx = 50, rawContent = null) {
    const f = FRAMES[frameKey] || FRAMES.default;
    const id = uid("fr");
    const inner = Math.round(sizePx * 0.72);
    const fontSize = Math.max(11, Math.round(inner * 0.36));
    const display = rawContent !== null ? rawContent : esc(initials);
    return `
      <div class="pt-avawrap" style="width:${sizePx}px;height:${sizePx}px">
        <div class="pt-avacore" style="width:${inner}px;height:${inner}px;font-size:${fontSize}px;background:${f.ringBg}">${display}</div>
        <svg viewBox="0 0 100 100" class="pt-avaframe" aria-hidden="true">${f.svg(id)}</svg>
      </div>
    `;
  }

  function renderPlantSVG(stageId, accent) {
    const pid = uid("pl");
    const soil = `
      <defs>
        <radialGradient id="${pid}_g" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${pid}_p" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <linearGradient id="${pid}_s" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#15803d"/><stop offset="100%" stop-color="#4ade80"/>
        </linearGradient>
      </defs>
      <circle cx="110" cy="108" r="76" fill="url(#${pid}_g)"/>
      <path d="M68 154 L152 154 L142 194 C141 198 137 200 132 200 L88 200 C83 200 79 198 78 194 Z" fill="url(#${pid}_p)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
      <rect x="62" y="146" width="96" height="11" rx="5" fill="#475569" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
      <ellipse cx="110" cy="146" rx="41" ry="6" fill="#1c1917"/>
    `;
    let flora = "";
    if (stageId === 0) {
      flora = `<g class="pt-sway"><ellipse cx="110" cy="142" rx="11" ry="7" fill="#a8a29e" stroke="#e7e5e4" stroke-width="1.2"/><path d="M104 141 Q110 136 116 141" fill="none" stroke="#57534e" stroke-width="1.2"/></g>`;
    } else if (stageId === 1) {
      flora = `<g class="pt-sway"><ellipse cx="110" cy="141" rx="12" ry="8" fill="#84cc16" stroke="#ecfccb" stroke-width="1.3"/><path d="M110 135 Q111 124 116 121" fill="none" stroke="#bef264" stroke-width="2.6" stroke-linecap="round"/><circle cx="117" cy="120" r="3" fill="#fef08a" class="pt-pulse"/></g>`;
    } else if (stageId === 2) {
      flora = `<g class="pt-sway"><path d="M110 146 Q109 124 110 108" fill="none" stroke="url(#${pid}_s)" stroke-width="3.5" stroke-linecap="round"/><path d="M110 116 C97 104 86 108 88 118 C90 125 103 123 110 116 Z" fill="#4ade80"/><path d="M110 113 C124 100 135 105 132 115 C129 123 117 121 110 113 Z" fill="#86efac"/></g>`;
    } else if (stageId === 3) {
      flora = `<g class="pt-sway"><path d="M110 146 Q107 114 111 86" fill="none" stroke="url(#${pid}_s)" stroke-width="4" stroke-linecap="round"/><path d="M109 126 C92 116 80 122 84 132 C89 139 102 135 109 126 Z" fill="#22c55e"/><path d="M110 118 C128 106 140 114 136 124 C131 131 118 127 110 118 Z" fill="#4ade80"/><path d="M110 98 C96 86 85 90 89 100 C93 107 104 105 110 98 Z" fill="#2dd4bf"/><path d="M111 94 C125 82 135 88 131 97 C127 104 117 102 111 94 Z" fill="#5eead4"/><circle cx="94" cy="95" r="2.6" fill="#e0f2fe" class="pt-pulse"/></g>`;
    } else if (stageId === 4) {
      flora = `<g class="pt-sway"><path d="M110 146 Q106 112 110 74" fill="none" stroke="url(#${pid}_s)" stroke-width="4.2" stroke-linecap="round"/><path d="M108 124 C89 112 78 120 84 130 C91 138 103 134 108 124 Z" fill="#16a34a"/><path d="M110 112 C131 100 142 110 136 120 C129 128 117 123 110 112 Z" fill="#22c55e"/><path d="M110 76 C97 68 98 50 110 43 C122 50 123 68 110 76 Z" fill="#f472b6" stroke="#fbcfe8" stroke-width="1.3"/><path d="M101 75 C104 66 110 66 110 77 C110 66 116 66 119 75" fill="#15803d"/></g>`;
    } else if (stageId === 5) {
      flora = `<g class="pt-sway"><path d="M110 146 Q106 110 110 70" fill="none" stroke="url(#${pid}_s)" stroke-width="4.4" stroke-linecap="round"/><path d="M108 126 C87 114 76 122 83 133 C90 140 103 135 108 126 Z" fill="#16a34a"/><path d="M110 114 C132 102 143 112 136 123 C129 130 117 124 110 114 Z" fill="#22c55e"/><g transform="translate(110,64)"><ellipse rx="14" ry="22" transform="rotate(0)" fill="#fb7185" opacity="0.9"/><ellipse rx="14" ry="22" transform="rotate(60)" fill="#f43f5e" opacity="0.88"/><ellipse rx="14" ry="22" transform="rotate(120)" fill="#fda4af" opacity="0.9"/><circle r="9" fill="#fde047" stroke="#fff7ed" stroke-width="1.5"/></g><circle cx="76" cy="58" r="2.2" fill="#fecdd3" class="pt-float"/><circle cx="145" cy="74" r="2.5" fill="#fda4af" class="pt-float"/></g>`;
    } else if (stageId === 6) {
      flora = `<g class="pt-sway"><path d="M110 146 Q104 110 94 74" fill="none" stroke="url(#${pid}_s)" stroke-width="4" stroke-linecap="round"/><path d="M110 146 Q118 112 130 82" fill="none" stroke="url(#${pid}_s)" stroke-width="3.6" stroke-linecap="round"/><path d="M106 126 C84 116 74 126 82 136 C90 142 102 136 106 126 Z" fill="#16a34a"/><path d="M114 122 C136 112 146 122 138 132 C130 138 118 132 114 122 Z" fill="#22c55e"/><g transform="translate(92,66)"><ellipse rx="12" ry="20" transform="rotate(0)" fill="#c084fc"/><ellipse rx="12" ry="20" transform="rotate(60)" fill="#a855f7"/><ellipse rx="12" ry="20" transform="rotate(120)" fill="#e9d5ff"/><circle r="7.5" fill="#fef08a"/></g><g transform="translate(132,76) scale(0.82)"><ellipse rx="12" ry="20" transform="rotate(15)" fill="#f472b6"/><ellipse rx="12" ry="20" transform="rotate(75)" fill="#ec4899"/><ellipse rx="12" ry="20" transform="rotate(135)" fill="#fbcfe8"/><circle r="7.5" fill="#fef08a"/></g></g>`;
    } else if (stageId === 7) {
      flora = `<g class="pt-sway"><circle cx="110" cy="66" r="44" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.7" class="pt-spin"/><path d="M110 146 Q106 108 110 68" fill="none" stroke="url(#${pid}_s)" stroke-width="4.6" stroke-linecap="round"/><path d="M108 124 C84 112 72 122 80 134 C88 142 102 135 108 124 Z" fill="#16a34a"/><path d="M112 114 C136 102 148 112 140 124 C132 132 118 125 112 114 Z" fill="#22c55e"/><g transform="translate(110,64)"><ellipse rx="14" ry="26" transform="rotate(0)" fill="#fbbf24" opacity="0.92"/><ellipse rx="14" ry="26" transform="rotate(45)" fill="#f59e0b" opacity="0.88"/><ellipse rx="14" ry="26" transform="rotate(90)" fill="#fde68a" opacity="0.92"/><ellipse rx="14" ry="26" transform="rotate(135)" fill="#fb923c" opacity="0.86"/><circle r="10" fill="#fffbeb" stroke="#fbbf24" stroke-width="2"/></g></g>`;
    } else {
      flora = `<g class="pt-sway"><circle cx="110" cy="66" r="50" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.75" class="pt-spin"/><path d="M110 146 Q106 108 110 68" fill="none" stroke="url(#${pid}_s)" stroke-width="4.8" stroke-linecap="round"/><g transform="translate(110,64)"><ellipse rx="15" ry="28" transform="rotate(0)" fill="#38bdf8" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(36)" fill="#c084fc" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(72)" fill="#f472b6" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(108)" fill="#fbbf24" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(144)" fill="#e0f2fe" opacity="0.92"/><circle r="11" fill="#ffffff" stroke="#38bdf8" stroke-width="2"/></g><path d="M98 22 L104 30 L110 20 L116 30 L122 22 L119 33 L101 33 Z" fill="#fde047" stroke="#fffbeb" stroke-width="1"/></g>`;
    }
    return `<svg viewBox="0 0 220 212" class="pt-svg" aria-label="Streak Plant">${soil}${flora}</svg>`;
  }

  // Ringtone SFX Controller
  let ringAudio = null;
  let synthTimer = null;
  let audioCtx = null;
  let isRingingSoundOn = false;
  let ringWantPlay = false;
  let ringStatusText = "";
  let liveTimerId = null;

  function stopSynthRing() { if (synthTimer) { clearInterval(synthTimer); synthTimer = null; } }
  function playOneSynthChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      [659.25, 880, 1046.5].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.45);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.14); osc.stop(now + idx * 0.14 + 0.48);
      });
    } catch (_) {}
  }
  function startSynthFallback(onStateChange) {
    if (!ringWantPlay) return;
    stopSynthRing();
    isRingingSoundOn = true; ringStatusText = "Đang đổ chuông";
    playOneSynthChime(); synthTimer = setInterval(playOneSynthChime, 2400);
    if (onStateChange) onStateChange();
  }
  function stopRingtone() {
    ringWantPlay = false; isRingingSoundOn = false; stopSynthRing();
    if (ringAudio) { try { ringAudio.pause(); ringAudio.currentTime = 0; } catch (_) {} }
  }
  function startRingtone(url, isManual, onStateChange) {
    stopRingtone(); ringWantPlay = true;
    const src = url || DEFAULT_RINGTONE_URL;
    try {
      ringAudio = new Audio(src); ringAudio.loop = true; ringAudio.volume = 0.72;
      ringAudio.onerror = () => {
        if (ringWantPlay && isManual) startSynthFallback(onStateChange);
        else if (ringWantPlay) { isRingingSoundOn = false; ringStatusText = "Chạm để bật chuông reo"; if (onStateChange) onStateChange(); }
      };
      const p = ringAudio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (!ringWantPlay) { try { ringAudio.pause(); } catch (_) {} return; }
          isRingingSoundOn = true; ringStatusText = "Đang phát chuông reo"; if (onStateChange) onStateChange();
        }).catch((err) => {
          if (!ringWantPlay) return;
          if (isManual && err && err.name !== "NotAllowedError") startSynthFallback(onStateChange);
          else { isRingingSoundOn = false; ringStatusText = "Chạm để bật chuông reo"; if (onStateChange) onStateChange(); }
        });
      } else { isRingingSoundOn = true; ringStatusText = "Đang phát chuông reo"; if (onStateChange) onStateChange(); }
    } catch (_) { if (isManual) startSynthFallback(onStateChange); }
  }
  function clearLiveTimer() { if (liveTimerId) { clearInterval(liveTimerId); liveTimerId = null; } }

  const streaks = Array.isArray(DATA.streaks) && DATA.streaks.length
    ? DATA.streaks
    : [{
        nick: DATA.partnerNick || "Chưa có chuỗi",
        days: num(DATA.streakDays, 0),
        mutualToday: Boolean(DATA.mutualToday),
        distance: DATA.distance || "—",
        city: DATA.city || "Toàn cầu",
        intent: DATA.intent || "Kết nối",
        videoConsent: DATA.videoConsent || "0/2",
        frame: DATA.partnerFrame || "default",
        nameplate: DATA.partnerNameplate || "none",
        note: DATA.note || "Nhắn tin 2 chiều liên tiếp 3 ngày để gieo hạt mầm đầu tiên."
      }];

  // Mode routing: "profile" (standalone Discord-style profile!), "vcall" (standalone), "garden" | "daily" (2 tabs)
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

  // Vcall display state
  const vcData = DATA.vcall || {};
  let vcShowSub = true;
  let vcShowTrans = true;
  let vcElapsed = num(vcData.durationSec, 0);
  let vcAutoRingAttempted = false;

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
    .pt-pulse{animation:ptPulse 2.4s ease-in-out infinite}
    .pt-float{animation:ptFloat 3.4s ease-in-out infinite}
    .pt-spin{transform-origin:110px 66px;animation:ptSpin 24s linear infinite}
    .pt-spin-slow{transform-origin:50px 50px;animation:ptSpin 28s linear infinite}
    @keyframes ptSway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
    @keyframes ptPulse{0%,100%{opacity:.52}50%{opacity:1}}
    @keyframes ptFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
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
    /* DISCORD-STYLE PROFILE CARD */
    .dc-shell{position:relative;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.14);box-shadow:0 12px 30px rgba(0,0,0,0.42)}
    .pt-eff-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
    .dc-inner{position:relative;z-index:3;padding:20px 14px 16px}
    .dc-toprow{display:flex;align-items:center;gap:12px}
    .dc-bubble{flex:1;padding:9px 12px;border-radius:14px;background:rgba(15,23,42,0.72);border:1px solid rgba(255,255,255,0.12);font-size:12px;color:#e2e8f0;line-height:1.42;backdrop-filter:blur(6px)}
    .dc-nameblk{margin-top:12px}
    .dc-display{font-size:18px;font-weight:800;color:#fff;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    .dc-handle{font-size:12px;color:#cbd5e1;margin-top:2px}
    .dc-badges{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
    .dc-badge{font-size:10.5px;padding:3px 8px;border-radius:999px;background:rgba(2,6,23,0.62);border:1px solid rgba(255,255,255,0.12);color:#e2e8f0}
    .dc-badge.plus{background:rgba(251,191,36,0.16);border-color:rgba(251,191,36,0.45);color:#fde68a;font-weight:700}
    .dc-npbar{position:relative;margin-top:10px;padding:8px 12px;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:space-between}
    .pt-np-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
    .dc-bio{margin-top:10px;padding:10px 12px;border-radius:11px;background:rgba(2,6,23,0.56);border:1px solid rgba(255,255,255,0.09);font-size:12px;color:#e2e8f0;line-height:1.5}
    .dc-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}
    .dc-stat{padding:9px 10px;border-radius:11px;background:rgba(2,6,23,0.62);border:1px solid rgba(255,255,255,0.1)}
    .dc-stat b{font-size:15px;color:#fff;display:block}
    .dc-stat span{font-size:10.5px;color:#94a3b8}
    .dc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:6px}
    .dc-item{position:relative;padding:12px 8px 10px;border-radius:12px;background:rgba(15,23,42,0.75);border:1px solid rgba(255,255,255,0.09);cursor:pointer;display:flex;flex-direction:column;align-items:center;text-align:center;transition:.16s}
    .dc-item:hover{border-color:rgba(192,132,252,0.45)}
    .dc-item.on{border-color:#c084fc;background:rgba(192,132,252,0.14)}
    .dc-item.locked{opacity:.72;background:rgba(15,23,42,0.48)}
    .dc-lim{position:absolute;top:6px;left:6px;font-size:9px;font-weight:800;letter-spacing:.4px;padding:2px 6px;border-radius:999px;background:#f8fafc;color:#0f172a;z-index:4}
    .dc-lim.open{background:linear-gradient(90deg,#f472b6,#fbbf24);color:#0f172a}
    .dc-effprev{position:relative;width:100%;height:56px;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);margin-bottom:6px}
    .dc-npprev{position:relative;width:100%;height:36px;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);margin-bottom:6px;display:flex;align-items:center;padding:0 8px;font-size:11px;font-weight:600;color:#fff}
    .dc-hint{margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(2,6,23,0.52);border:1px dashed rgba(255,255,255,0.14);font-size:11px;color:#cbd5e1;line-height:1.5}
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
    const bio = esc(p.bio || "Chưa có dòng giới thiệu.");
    const statusText = esc(p.statusBubble || p.avatarDesc || "Đang trực tuyến trên PETAL");
    const todayViews = Math.max(0, num(p.todayViews ?? DATA.todayViews, 0));
    const maxStreak = Math.max(0, num(p.maxStreak ?? DATA.maxStreak, streaks.reduce((m, s) => Math.max(m, num(s.days, 0)), 0)));
    const isPlus = String(p.plan || DATA.plan || "Free").toUpperCase().includes("PETAL+");
    const dewPoints = num(DATA.dewPoints, 0);

    const ownedFrames = Array.isArray(DATA.ownedFrames) && DATA.ownedFrames.length ? DATA.ownedFrames : ["default"];
    const ownedEffects = Array.isArray(DATA.ownedEffects) && DATA.ownedEffects.length ? DATA.ownedEffects : ["none"];
    const ownedNameplates = Array.isArray(DATA.ownedNameplates) && DATA.ownedNameplates.length ? DATA.ownedNameplates : ["none"];

    const curFrame = FRAMES[previewFrameKey] || FRAMES.default;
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
                ${n.svg()}
                <span style="position:relative;z-index:2">@${uNick}</span>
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
          <button class="pt-subtab ${decorSubTab === "effects" ? "on" : ""}" data-dsub="effects">Hiệu Ứng Hồ Sơ</button>
          <button class="pt-subtab ${decorSubTab === "nameplates" ? "on" : ""}" data-dsub="nameplates">Bảng Tên</button>
        </div>
        ${galleryHTML}
        <div class="dc-hint">
          💡 <b>Chỉ xem thử trước</b> — muốn mua, đeo hoặc tặng hãy gõ lệnh trong chat:<br>
          • Tự đổi (Điểm Sương): <code>/shop mua [Tên món]</code> · Đeo: <code>/profile đeo [Tên món]</code><br>
          • Mua tặng (Tiền thật): <code>/gift @[Nick] [Tên món] [Lời nhắn]</code>
        </div>
      `;
    }

    return `
      <div class="dc-shell" style="background:${curEff.bannerBg}">
        ${curEff.svg(uid("efp"))}
        <div class="dc-inner">
          <div class="dc-toprow">
            ${renderAvatar(uInitials, previewFrameKey, 74)}
            <div class="dc-bubble">${statusText}</div>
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
          <div class="dc-npbar" style="background:${curNp.bg};border-color:${curNp.border}">
            ${curNp.svg()}
            <span style="position:relative;z-index:2;font-size:12px;font-weight:700;color:#fff">@${uNick}</span>
            <span style="position:relative;z-index:2;font-size:10.5px;color:#e2e8f0">${esc(curFrame.label)}</span>
          </div>
          <div class="dc-bio">${bio}</div>
          <div class="dc-stats">
            <div class="dc-stat">
              <b>👀 ${todayViews} người</b>
              <span>Ghé xem hồ sơ hôm nay (reset 00:00)</span>
            </div>
            <div class="dc-stat">
              <b>💧 ${dewPoints}</b>
              <span>Điểm Sương tích lũy</span>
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

    if (activeTab === "vcall") {
      bodyHTML = notiHTML + renderVcallBody();
    } else if (activeTab === "profile") {
      stopRingtone();
      bodyHTML = notiHTML + renderProfileMode();
    } else if (activeTab === "garden") {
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
            ${cur.nameplate && cur.nameplate !== "none" ? pNp.svg() : ""}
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
          <div class="dc-hint">Gõ <code>/profile</code> để xem hồ sơ & trang trí SVG · <code>/shop</code> để tự đổi bằng Điểm Sương · <code>/gift @[Nick] [Tên món]</code> để tặng bằng tiền thật.</div>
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
