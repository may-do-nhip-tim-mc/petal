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

  // =========================================================================
  // 1. DISCORD-STYLE LAYERED SVG AVATAR DECORATIONS (11 FRAMES)
  // =========================================================================
  const FRAMES = {
    default: {
      label: "Mặc định",
      dewPrice: "Miễn phí",
      giftPrice: "—",
      ringBg: "rgba(148,163,184,0.22)",
      svg: (id) => `
        <circle cx="50" cy="50" r="39" fill="none" stroke="rgba(148,163,184,0.45)" stroke-width="2.2"/>
        <circle cx="50" cy="50" r="42.5" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
      `
    },
    sprout: {
      label: "Vòng Mầm Sương",
      dewPrice: "150 💧",
      giftPrice: "39.000₫ / $1.99",
      ringBg: "rgba(74,222,128,0.20)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#86efac"/><stop offset="50%" stop-color="#22c55e"/><stop offset="100%" stop-color="#15803d"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_g)" stroke-width="3"/>
        <circle cx="50" cy="50" r="43" fill="none" stroke="#bbf7d0" stroke-width="1" stroke-dasharray="6 5" opacity="0.7" class="pt-spin-slow"/>
        <path d="M22 25 C14 34 11 47 13 60" fill="none" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/>
        <path d="M78 24 C86 35 89 48 86 62" fill="none" stroke="#22c55e" stroke-width="2" stroke-linecap="round"/>
        <path d="M50 11 C43 3 34 5 35 12 C37 17 45 15 50 11 Z" fill="#4ade80" stroke="#dcfce7" stroke-width="0.9"/>
        <path d="M50 11 C57 2 67 5 65 12 C63 17 55 15 50 11 Z" fill="#86efac" stroke="#dcfce7" stroke-width="0.9"/>
        <path d="M16 58 C8 55 7 64 13 67 C18 69 20 62 16 58 Z" fill="#22c55e"/>
        <path d="M84 58 C92 55 93 64 87 67 C82 69 80 62 84 58 Z" fill="#4ade80"/>
        <circle cx="24" cy="24" r="2.6" fill="#e0f2fe" class="pt-pulse"/>
        <circle cx="77" cy="25" r="2.2" fill="#bbf7d0" class="pt-pulse"/>
        <circle cx="50" cy="90" r="2.5" fill="#7dd3fc" class="pt-pulse"/>
      `
    },
    berry_bunny: {
      label: "Thỏ Dâu Ngọt",
      dewPrice: "260 💧",
      giftPrice: "59.000₫ / $2.99",
      ringBg: "rgba(251,113,133,0.22)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_b" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fda4af"/><stop offset="50%" stop-color="#fb7185"/><stop offset="100%" stop-color="#86efac"/>
          </linearGradient>
          <radialGradient id="${id}_st" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#fda4af"/><stop offset="55%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#be123c"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_b)" stroke-width="3.2"/>
        <path d="M22 76 C33 88 67 88 78 76" fill="none" stroke="#4ade80" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Cute bunny ears at top-left -->
        <g transform="translate(26,18) rotate(-22)">
          <ellipse cx="0" cy="-6" rx="4.5" ry="10.5" fill="#fff5f5" stroke="#fecdd3" stroke-width="1.1"/>
          <ellipse cx="0" cy="-5" rx="2.2" ry="6.5" fill="#fda4af"/>
        </g>
        <g transform="translate(36,13) rotate(-6)">
          <ellipse cx="0" cy="-6" rx="4.5" ry="10.5" fill="#fff5f5" stroke="#fecdd3" stroke-width="1.1"/>
          <ellipse cx="0" cy="-5" rx="2.2" ry="6.5" fill="#fda4af"/>
        </g>
        <!-- Glossy strawberry top-right -->
        <g transform="translate(76,22) rotate(18)">
          <path d="M0 -8 C7 -8 9 -1 5 6 C2 10 -2 10 -5 6 C-9 -1 -7 -8 0 -8 Z" fill="url(#${id}_st)" stroke="#ffe4e6" stroke-width="0.8"/>
          <path d="M-5 -7 L0 -4 L5 -7 L2 -10 L0 -8 L-2 -10 Z" fill="#4ade80"/>
          <circle cx="-2" cy="-1" r="0.8" fill="#fef08a"/><circle cx="2" cy="0" r="0.8" fill="#fef08a"/><circle cx="0" cy="4" r="0.8" fill="#fef08a"/>
        </g>
        <!-- Glossy strawberry bottom-left -->
        <g transform="translate(22,76) rotate(-24) scale(0.88)">
          <path d="M0 -8 C7 -8 9 -1 5 6 C2 10 -2 10 -5 6 C-9 -1 -7 -8 0 -8 Z" fill="url(#${id}_st)" stroke="#ffe4e6" stroke-width="0.8"/>
          <path d="M-5 -7 L0 -4 L5 -7 L2 -10 L0 -8 L-2 -10 Z" fill="#4ade80"/>
          <circle cx="-2" cy="-1" r="0.8" fill="#fef08a"/><circle cx="2" cy="1" r="0.8" fill="#fef08a"/>
        </g>
        <!-- Tiny white strawberry blossoms -->
        <g transform="translate(76,77)">
          <circle cx="0" cy="-4.5" r="3.4" fill="#fff"/><circle cx="4.2" cy="-1.2" r="3.4" fill="#fff"/><circle cx="2.6" cy="3.8" r="3.4" fill="#fff"/>
          <circle cx="-2.6" cy="3.8" r="3.4" fill="#fff"/><circle cx="-4.2" cy="-1.2" r="3.4" fill="#fff"/><circle cx="0" cy="0" r="2.6" fill="#fde047"/>
        </g>
        <g transform="translate(15,44) scale(0.7)">
          <circle cx="0" cy="-4.5" r="3.4" fill="#fff1f2"/><circle cx="4.2" cy="-1.2" r="3.4" fill="#fff1f2"/><circle cx="2.6" cy="3.8" r="3.4" fill="#fff1f2"/>
          <circle cx="-2.6" cy="3.8" r="3.4" fill="#fff1f2"/><circle cx="-4.2" cy="-1.2" r="3.4" fill="#fff1f2"/><circle cx="0" cy="0" r="2.6" fill="#fbbf24"/>
        </g>
        <circle cx="58" cy="11" r="1.8" fill="#fef08a" class="pt-pulse"/>
        <circle cx="87" cy="52" r="1.8" fill="#fbcfe8" class="pt-pulse"/>
      `
    },
    postcard: {
      label: "Bưu Thiếp Cổ",
      dewPrice: "220 💧",
      giftPrice: "49.000₫ / $2.49",
      ringBg: "rgba(251,191,36,0.20)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#f59e0b"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_g)" stroke-width="2.8"/>
        <circle cx="50" cy="50" r="44" fill="none" stroke="#fef3c7" stroke-width="1.3" stroke-dasharray="2.5 3.5" opacity="0.8"/>
        <!-- Wax seal bottom right -->
        <g transform="translate(78,76)">
          <circle r="8.5" fill="#be123c" stroke="#fda4af" stroke-width="1.1"/>
          <circle r="5.5" fill="none" stroke="#fecdd3" stroke-width="0.9"/>
          <path d="M0 -3.2 L0.9 -0.8 L3.4 0 L0.9 0.8 L0 3.2 L-0.9 0.8 L-3.4 0 L-0.9 -0.8 Z" fill="#fef08a"/>
        </g>
        <!-- Compass star top left -->
        <g transform="translate(21,22)">
          <path d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z" fill="#fde68a" stroke="#b45309" stroke-width="0.7"/>
        </g>
        <path d="M68 15 L77 15 L77 24" fill="none" stroke="#fcd34d" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M23 84 L15 84 L15 76" fill="none" stroke="#fcd34d" stroke-width="1.6" stroke-linecap="round"/>
      `
    },
    neon: {
      label: "Đêm Neon",
      dewPrice: "300 💧",
      giftPrice: "69.000₫ / $3.49",
      ringBg: "rgba(56,189,248,0.22)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_n" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#818cf8"/><stop offset="100%" stop-color="#ec4899"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_n)" stroke-width="3.2"/>
        <path d="M18 28 A42 42 0 0 1 78 22" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" class="pt-pulse"/>
        <path d="M84 68 A42 42 0 0 1 22 79" fill="none" stroke="#f472b6" stroke-width="2" stroke-linecap="round" class="pt-pulse"/>
        <circle cx="50" cy="50" r="45.5" fill="none" stroke="#38bdf8" stroke-width="1" stroke-dasharray="10 8 2 6" opacity="0.65" class="pt-spin-slow"/>
        <polygon points="84,22 87,27 84,32 81,27" fill="#38bdf8" class="pt-pulse"/>
        <polygon points="15,72 18,76 15,80 12,76" fill="#f472b6" class="pt-pulse"/>
      `
    },
    autumn_robin: {
      label: "Cành Thu Chim Cổ Đỏ",
      dewPrice: "320 💧",
      giftPrice: "79.000₫ / $3.99",
      ringBg: "rgba(249,115,22,0.22)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_tw" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#b45309"/><stop offset="50%" stop-color="#ea580c"/><stop offset="100%" stop-color="#7c2d12"/>
          </linearGradient>
        </defs>
        <!-- Woven rustic autumn twigs -->
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_tw)" stroke-width="3.4"/>
        <path d="M12 42 C10 22 28 8 50 10 C70 11 86 24 89 44" fill="none" stroke="#9a3412" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M88 56 C85 78 68 91 46 89 C25 87 11 72 12 52" fill="none" stroke="#c2410c" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Autumn leaves -->
        <path d="M17 30 C9 25 10 17 18 19 C22 22 21 27 17 30 Z" fill="#f97316" stroke="#fed7aa" stroke-width="0.6"/>
        <path d="M22 76 C13 80 15 88 23 86 C27 83 26 78 22 76 Z" fill="#fb923c" stroke="#ffedd5" stroke-width="0.6"/>
        <path d="M81 74 C90 77 89 85 81 84 C77 81 78 76 81 74 Z" fill="#ea580c"/>
        <!-- Red berries -->
        <circle cx="29" cy="14" r="2.4" fill="#ef4444"/><circle cx="34" cy="12" r="2" fill="#f97316"/>
        <circle cx="13" cy="60" r="2.3" fill="#ef4444"/><circle cx="16" cy="65" r="1.9" fill="#fbbf24"/>
        <circle cx="68" cy="87" r="2.4" fill="#ef4444"/>
        <!-- Perched Robin Bird (top right) -->
        <g transform="translate(74,20)">
          <path d="M-8 3 C-6 -5 3 -8 10 -4 C13 -2 13 3 9 6 C4 9 -4 8 -8 3 Z" fill="#78716c"/>
          <path d="M-6 2 C-4 -3 2 -4 5 0 C6 4 2 7 -4 6 Z" fill="#fb923c"/>
          <circle cx="-3" cy="-2.5" r="1.1" fill="#0f172a"/>
          <path d="M-7 -2 L-11 -1 L-7 1 Z" fill="#fbbf24"/>
          <path d="M9 -2 L15 -6 L13 0 Z" fill="#57534e"/>
        </g>
      `
    },
    sakura: {
      label: "Vòng Hoa Anh Đào",
      dewPrice: "350 💧",
      giftPrice: "79.000₫ / $3.99",
      ringBg: "rgba(244,114,182,0.22)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_sk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fbcfe8"/><stop offset="50%" stop-color="#f472b6"/><stop offset="100%" stop-color="#f9a8d4"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_sk)" stroke-width="3"/>
        <circle cx="50" cy="50" r="43.5" fill="none" stroke="#fce7f3" stroke-width="1" stroke-dasharray="4 6" opacity="0.7" class="pt-spin-slow"/>
        <!-- Layered Sakura Blossoms -->
        <g transform="translate(22,22)">
          <ellipse rx="4.2" ry="7.2" transform="rotate(0)" fill="#fbcfe8"/><ellipse rx="4.2" ry="7.2" transform="rotate(72)" fill="#f9a8d4"/>
          <ellipse rx="4.2" ry="7.2" transform="rotate(144)" fill="#fbcfe8"/><ellipse rx="4.2" ry="7.2" transform="rotate(216)" fill="#f9a8d4"/>
          <ellipse rx="4.2" ry="7.2" transform="rotate(288)" fill="#fbcfe8"/><circle r="2.6" fill="#fde047"/>
        </g>
        <g transform="translate(80,28) scale(0.82)">
          <ellipse rx="4.2" ry="7.2" transform="rotate(18)" fill="#f9a8d4"/><ellipse rx="4.2" ry="7.2" transform="rotate(90)" fill="#fbcfe8"/>
          <ellipse rx="4.2" ry="7.2" transform="rotate(162)" fill="#f9a8d4"/><ellipse rx="4.2" ry="7.2" transform="rotate(234)" fill="#fbcfe8"/>
          <ellipse rx="4.2" ry="7.2" transform="rotate(306)" fill="#f9a8d4"/><circle r="2.6" fill="#fef08a"/>
        </g>
        <g transform="translate(76,78) scale(0.95)">
          <ellipse rx="4.2" ry="7.2" transform="rotate(10)" fill="#fbcfe8"/><ellipse rx="4.2" ry="7.2" transform="rotate(82)" fill="#f472b6"/>
          <ellipse rx="4.2" ry="7.2" transform="rotate(154)" fill="#fbcfe8"/><ellipse rx="4.2" ry="7.2" transform="rotate(226)" fill="#f9a8d4"/>
          <ellipse rx="4.2" ry="7.2" transform="rotate(298)" fill="#fbcfe8"/><circle r="2.6" fill="#fde047"/>
        </g>
        <path d="M18 76 C12 72 15 65 21 69 C23 73 21 77 18 76 Z" fill="#fbcfe8" class="pt-float"/>
        <path d="M48 8 C44 4 50 1 53 6 C52 9 49 10 48 8 Z" fill="#f9a8d4" class="pt-float"/>
      `
    },
    nebula_cloud: {
      label: "Mây Tinh Vân",
      dewPrice: "380 💧",
      giftPrice: "89.000₫ / $4.49",
      ringBg: "rgba(192,132,252,0.24)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_nb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f472b6"/><stop offset="48%" stop-color="#a855f7"/><stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
          <radialGradient id="${id}_cl" cx="40%" cy="40%" r="65%">
            <stop offset="0%" stop-color="#fbcfe8" stop-opacity="0.95"/>
            <stop offset="60%" stop-color="#d946ef" stop-opacity="0.8"/>
            <stop offset="100%" stop-color="#6366f1" stop-opacity="0.25"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_nb)" stroke-width="3.2"/>
        <circle cx="50" cy="50" r="44.5" fill="none" stroke="url(#${id}_nb)" stroke-width="1.2" opacity="0.55" stroke-dasharray="12 6" class="pt-spin-slow"/>
        <!-- Soft nebula clouds hugging bottom-left -->
        <g opacity="0.95">
          <circle cx="24" cy="76" r="10.5" fill="url(#${id}_cl)"/>
          <circle cx="34" cy="82" r="8.5" fill="url(#${id}_cl)"/>
          <circle cx="17" cy="68" r="7" fill="url(#${id}_cl)"/>
          <circle cx="77" cy="24" r="6.5" fill="url(#${id}_cl)" opacity="0.75"/>
        </g>
        <!-- 4-point cosmic stars -->
        <path d="M78 18 L79.6 22.4 L84 24 L79.6 25.6 L78 30 L76.4 25.6 L72 24 L76.4 22.4 Z" fill="#fff" class="pt-pulse"/>
        <path d="M26 16 L27.1 19 L30 20 L27.1 21 L26 24 L24.9 21 L22 20 L24.9 19 Z" fill="#fde68a" class="pt-pulse"/>
        <path d="M84 68 L85 71 L88 72 L85 73 L84 76 L83 73 L80 72 L83 71 Z" fill="#bae6fd" class="pt-pulse"/>
      `
    },
    shadow_eyes: {
      label: "Vòng Khói Đêm",
      dewPrice: "380 💧",
      giftPrice: "89.000₫ / $4.49",
      ringBg: "rgba(148,163,184,0.22)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_sh" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e2e8f0"/><stop offset="50%" stop-color="#475569"/><stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="#0f172a" stroke-width="5.2"/>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_sh)" stroke-width="2"/>
        <path d="M16 32 C10 18 28 6 46 10 C64 4 86 16 86 38 C94 54 84 82 64 88 C44 94 14 84 12 60 C6 46 11 36 16 32 Z" fill="none" stroke="#cbd5e1" stroke-width="1.3" opacity="0.65"/>
        <!-- Glowing night eyes -->
        <g transform="translate(24,22) rotate(-25)">
          <path d="M-7 0 Q0 -4.8 7 0 Q0 4.8 -7 0 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1"/>
          <ellipse cx="0" cy="0" rx="1.6" ry="3.2" fill="#0f172a"/>
        </g>
        <g transform="translate(78,28) rotate(32) scale(0.85)">
          <path d="M-7 0 Q0 -4.8 7 0 Q0 4.8 -7 0 Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="1"/>
          <ellipse cx="0" cy="0" rx="1.6" ry="3.2" fill="#0f172a"/>
        </g>
        <g transform="translate(74,78) rotate(-20) scale(0.9)">
          <path d="M-7 0 Q0 -4.8 7 0 Q0 4.8 -7 0 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1"/>
          <ellipse cx="0" cy="0" rx="1.6" ry="3.2" fill="#0f172a"/>
        </g>
        <circle cx="16" cy="70" r="2" fill="#e2e8f0" class="pt-pulse"/>
      `
    },
    prism_crystal: {
      label: "Vương Miện Pha Lê",
      dewPrice: "450 💧",
      giftPrice: "99.000₫ / $4.99",
      ringBg: "rgba(251,146,60,0.24)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_cr" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#fb7185"/><stop offset="100%" stop-color="#c084fc"/>
          </linearGradient>
          <linearGradient id="${id}_gem" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fff7ed"/><stop offset="50%" stop-color="#fda4af"/><stop offset="100%" stop-color="#be123c"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${id}_cr)" stroke-width="3"/>
        <!-- Faceted crystal crown along top arc -->
        <polygon points="50,1 55,12 50,15 45,12" fill="url(#${id}_gem)" stroke="#fff" stroke-width="0.7"/>
        <polygon points="36,5 43,13 38,17 33,13" fill="url(#${id}_gem)" stroke="#fff" stroke-width="0.6"/>
        <polygon points="64,5 67,13 62,17 57,13" fill="url(#${id}_gem)" stroke="#fff" stroke-width="0.6"/>
        <polygon points="24,13 32,18 28,23 22,19" fill="#f9a8d4" stroke="#fff" stroke-width="0.5"/>
        <polygon points="76,13 78,19 72,23 68,18" fill="#fde047" stroke="#fff" stroke-width="0.5"/>
        <path d="M50 86 L53 91 L50 96 L47 91 Z" fill="#fef08a" stroke="#fff" stroke-width="0.6"/>
        <circle cx="16" cy="48" r="2" fill="#fde68a" class="pt-pulse"/>
        <circle cx="84" cy="52" r="2" fill="#fbcfe8" class="pt-pulse"/>
      `
    },
    anniversary: {
      label: "Vòng Niên Kỷ 365",
      dewPrice: "Mốc 365d",
      giftPrice: "—",
      ringBg: "rgba(251,191,36,0.28)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_an" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_an)" stroke-width="3.4"/>
        <circle cx="50" cy="50" r="44.5" fill="none" stroke="#fde68a" stroke-width="1.2" stroke-dasharray="3 4" class="pt-spin-slow"/>
        <path d="M40 12 L44 4 L50 10 L56 4 L60 12 Z" fill="#fbbf24" stroke="#fffbeb" stroke-width="0.9"/>
        <path d="M22 78 C34 90 66 90 78 78" fill="none" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M16 50 L19 46 L22 50 L19 54 Z" fill="#fef08a" class="pt-pulse"/>
        <path d="M78 50 L81 46 L84 50 L81 54 Z" fill="#fef08a" class="pt-pulse"/>
      `
    },
    aurora: {
      label: "Tinh Hà Bất Diệt 500",
      dewPrice: "500d / 800 💧",
      giftPrice: "149.000₫ / $6.99",
      ringBg: "rgba(192,132,252,0.28)",
      svg: (id) => `
        <defs>
          <linearGradient id="${id}_au" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#38bdf8"/><stop offset="35%" stop-color="#c084fc"/><stop offset="70%" stop-color="#f472b6"/><stop offset="100%" stop-color="#fbbf24"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="40" fill="none" stroke="url(#${id}_au)" stroke-width="3.8"/>
        <circle cx="50" cy="50" r="45.5" fill="none" stroke="url(#${id}_au)" stroke-width="1.4" stroke-dasharray="8 5" class="pt-spin-slow"/>
        <path d="M39 11 L44 2 L50 9 L56 2 L61 11 L57 14 L43 14 Z" fill="url(#${id}_au)" stroke="#fff" stroke-width="0.8"/>
        <path d="M16 24 L18 28 L22 30 L18 32 L16 36 L14 32 L10 30 L14 28 Z" fill="#e0f2fe" class="pt-pulse"/>
        <path d="M84 66 L86 70 L90 72 L86 74 L84 78 L82 74 L78 72 L82 70 Z" fill="#fef08a" class="pt-pulse"/>
      `
    }
  };

  // =========================================================================
  // 2. DISCORD-STYLE PROFILE CARD EFFECTS (FULL-CARD SVG OVERLAYS)
  // =========================================================================
  const EFFECTS = {
    none: {
      label: "Không hiệu ứng",
      dewPrice: "Miễn phí",
      giftPrice: "—",
      bannerBg: "linear-gradient(135deg,#1e293b 0%,#0f172a 100%)",
      svg: () => ""
    },
    starlight_drape: {
      label: "Rèm Sao Băng",
      dewPrice: "400 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "linear-gradient(155deg,#1e1b4b 0%,#312e81 48%,#0f172a 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 170" preserveAspectRatio="none" class="pt-eff-svg">
          <defs>
            <linearGradient id="${id}_sd" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#c4b5fd" stop-opacity="0.85"/><stop offset="100%" stop-color="#7dd3fc" stop-opacity="0.55"/>
            </linearGradient>
          </defs>
          <path d="M0 16 Q65 56 135 20 Q205 64 280 22 Q325 48 360 18" fill="none" stroke="url(#${id}_sd)" stroke-width="1.3" opacity="0.75"/>
          <path d="M32 0 L32 62 M115 0 L115 48 M235 0 L235 76 M318 0 L318 54" stroke="rgba(224,231,255,0.45)" stroke-width="1" stroke-dasharray="2 3"/>
          <path d="M235 64 L238 73 L247 76 L238 79 L235 88 L232 79 L223 76 L232 73 Z" fill="#f8fafc" class="pt-pulse"/>
          <path d="M32 54 L34 60 L40 62 L34 64 L32 70 L30 64 L24 62 L30 60 Z" fill="#ddd6fe" class="pt-pulse"/>
          <path d="M318 46 A7 7 0 1 0 324 58 A5.2 5.2 0 1 1 318 46 Z" fill="#fef08a" opacity="0.9"/>
          <circle cx="80" cy="40" r="1.8" fill="#fff" class="pt-pulse"/><circle cx="178" cy="36" r="1.5" fill="#bae6fd" class="pt-pulse"/>
          <circle cx="288" cy="96" r="2" fill="#e9d5ff" class="pt-float"/><circle cx="62" cy="118" r="1.6" fill="#fef08a" class="pt-float"/>
        </svg>
      `
    },
    strawberry_garden: {
      label: "Vườn Dâu Thỏ Trắng",
      dewPrice: "420 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "linear-gradient(155deg,#2b1526 0%,#1f162b 55%,#121626 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 170" preserveAspectRatio="none" class="pt-eff-svg">
          <path d="M0 10 Q45 24 90 10 Q135 24 180 10 Q225 24 270 10 Q315 24 360 10" fill="none" stroke="#4ade80" stroke-width="2.4" opacity="0.85"/>
          <path d="M0 160 Q60 148 120 160 Q180 148 240 160 Q300 148 360 160" fill="none" stroke="#4ade80" stroke-width="2.4" opacity="0.85"/>
          <g transform="translate(28,16)"><ellipse rx="6" ry="7.5" fill="#f43f5e"/><path d="M-4 -6 L0 -3 L4 -6" fill="none" stroke="#86efac" stroke-width="2"/></g>
          <g transform="translate(180,14)"><ellipse rx="6.5" ry="8" fill="#fb7185"/><path d="M-4 -6 L0 -3 L4 -6" fill="none" stroke="#86efac" stroke-width="2"/></g>
          <g transform="translate(332,16)"><ellipse rx="6" ry="7.5" fill="#f43f5e"/><path d="M-4 -6 L0 -3 L4 -6" fill="none" stroke="#86efac" stroke-width="2"/></g>
          <g transform="translate(70,156)"><circle r="5" fill="#fff1f2"/><circle r="2" fill="#fde047"/></g>
          <g transform="translate(290,156)"><circle r="5" fill="#fff1f2"/><circle r="2" fill="#fde047"/></g>
          <circle cx="110" cy="48" r="2" fill="#fbcfe8" class="pt-float"/><circle cx="260" cy="42" r="2.2" fill="#fef08a" class="pt-pulse"/>
          <circle cx="318" cy="112" r="1.8" fill="#fecdd3" class="pt-float"/>
        </svg>
      `
    },
    autumn_drift: {
      label: "Lá Thu Chiều Muộn",
      dewPrice: "420 💧",
      giftPrice: "99.000₫ / $4.99",
      bannerBg: "linear-gradient(155deg,#3b1d14 0%,#26181c 55%,#12131f 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 170" preserveAspectRatio="none" class="pt-eff-svg">
          <defs>
            <radialGradient id="${id}_au" cx="80%" cy="20%" r="70%">
              <stop offset="0%" stop-color="#fb923c" stop-opacity="0.32"/><stop offset="100%" stop-color="#fb923c" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="360" height="170" fill="url(#${id}_au)"/>
          <path d="M292 22 L298 14 L302 22 L310 21 L303 28 L306 36 L298 31 L290 36 L293 28 L286 21 Z" fill="#f97316" opacity="0.88" class="pt-float"/>
          <path d="M326 68 L330 62 L333 68 L339 67 L334 72 L336 78 L330 74 L324 78 L326 72 L321 67 Z" fill="#ef4444" opacity="0.82" class="pt-float"/>
          <path d="M44 128 L49 122 L52 128 L58 127 L53 132 L55 138 L49 134 L43 138 L45 132 L40 127 Z" fill="#fbbf24" opacity="0.78" class="pt-float"/>
          <circle cx="258" cy="40" r="2" fill="#fef08a" class="pt-pulse"/><circle cx="312" cy="118" r="1.8" fill="#fed7aa" class="pt-pulse"/>
        </svg>
      `
    },
    golden_orbit: {
      label: "Vầng Kim Quang",
      dewPrice: "480 💧",
      giftPrice: "119.000₫ / $5.99",
      bannerBg: "linear-gradient(155deg,#2e1c0e 0%,#1c1614 55%,#0e111d 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 170" preserveAspectRatio="none" class="pt-eff-svg">
          <defs>
            <linearGradient id="${id}_go" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#fef08a" stop-opacity="0.75"/><stop offset="50%" stop-color="#f59e0b" stop-opacity="0.45"/><stop offset="100%" stop-color="#ea580c" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <ellipse cx="180" cy="76" rx="165" ry="44" fill="none" stroke="url(#${id}_go)" stroke-width="2.4" transform="rotate(-8 180 76)"/>
          <ellipse cx="180" cy="84" rx="140" ry="34" fill="none" stroke="url(#${id}_go)" stroke-width="1.5" transform="rotate(6 180 84)"/>
          <path d="M308 32 L310 38 L316 40 L310 42 L308 48 L306 42 L300 40 L306 38 Z" fill="#fef08a" class="pt-pulse"/>
          <path d="M52 116 L53.5 120.5 L58 122 L53.5 123.5 L52 128 L50.5 123.5 L46 122 L50.5 120.5 Z" fill="#fde68a" class="pt-pulse"/>
        </svg>
      `
    },
    sakura_breeze: {
      label: "Gió Hoa Anh Đào",
      dewPrice: "450 💧",
      giftPrice: "109.000₫ / $5.49",
      bannerBg: "linear-gradient(155deg,#2d142c 0%,#1f162e 52%,#111526 100%)",
      svg: (id) => `
        <svg viewBox="0 0 360 170" preserveAspectRatio="none" class="pt-eff-svg">
          <path d="M270 18 C278 12 284 20 276 26 C272 28 267 23 270 18 Z" fill="#fbcfe8" opacity="0.88" class="pt-float"/>
          <path d="M318 46 C326 40 332 48 324 54 C320 56 315 51 318 46 Z" fill="#f9a8d4" opacity="0.82" class="pt-float"/>
          <path d="M236 74 C243 69 248 76 241 81 C238 83 233 78 236 74 Z" fill="#fbcfe8" opacity="0.72" class="pt-float"/>
          <path d="M62 124 C70 118 76 126 68 132 C64 134 59 129 62 124 Z" fill="#f472b6" opacity="0.72" class="pt-float"/>
          <circle cx="295" cy="96" r="1.8" fill="#fce7f3" class="pt-pulse"/><circle cx="136" cy="28" r="1.6" fill="#fbcfe8" class="pt-pulse"/>
        </svg>
      `
    }
  };

  // =========================================================================
  // 3. DISCORD-STYLE NAMEPLATES (CHAT / PROFILE HIGHLIGHT BARS)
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
    koi_stream: {
      label: "Suối Cá Koi Xanh",
      dewPrice: "280 💧",
      giftPrice: "69.000₫ / $3.49",
      bg: "linear-gradient(90deg,rgba(14,116,144,0.28) 0%,rgba(2,132,199,0.52) 68%,rgba(56,189,248,0.68) 100%)",
      border: "rgba(56,189,248,0.45)",
      svg: () => `
        <svg viewBox="0 0 260 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <path d="M120 12 Q165 6 210 14 Q238 18 260 11" fill="none" stroke="rgba(224,242,254,0.32)" stroke-width="1.2"/>
          <path d="M135 32 Q185 38 235 28" fill="none" stroke="rgba(186,230,253,0.26)" stroke-width="1"/>
          <g transform="translate(222,22) rotate(-14)">
            <path d="M-16 0 C-9 -7 4 -7 12 0 C4 7 -9 7 -16 0 Z" fill="#f8fafc" opacity="0.92"/>
            <path d="M-15 0 L-23 -6 L-20 0 L-23 6 Z" fill="#bae6fd" opacity="0.88"/>
            <ellipse cx="-2" cy="-2" rx="4" ry="2.2" fill="#38bdf8" opacity="0.7"/>
            <circle cx="7" cy="-1.2" r="1" fill="#0f172a"/>
          </g>
          <circle cx="192" cy="14" r="1.8" fill="#e0f2fe" opacity="0.7"/><circle cx="182" cy="26" r="1.2" fill="#e0f2fe" opacity="0.6"/>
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
          <circle cx="176" cy="28" r="1.4" fill="#fef08a" opacity="0.65"/><circle cx="246" cy="11" r="1.6" fill="#fffbeb" opacity="0.9"/>
        </svg>
      `
    },
    midnight_sakura: {
      label: "Đêm Hoa Rơi",
      dewPrice: "300 💧",
      giftPrice: "79.000₫ / $3.99",
      bg: "linear-gradient(90deg,rgba(49,46,129,0.34) 0%,rgba(112,26,117,0.48) 65%,rgba(244,114,182,0.52) 100%)",
      border: "rgba(244,114,182,0.45)",
      svg: () => `
        <svg viewBox="0 0 260 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <path d="M214 14 C220 9 226 15 219 20 C216 21 212 17 214 14 Z" fill="#fbcfe8" opacity="0.9"/>
          <path d="M238 26 C244 21 249 27 242 32 C239 33 235 29 238 26 Z" fill="#f9a8d4" opacity="0.88"/>
          <path d="M188 28 C193 24 198 29 192 33 C189 34 186 31 188 28 Z" fill="#fbcfe8" opacity="0.72"/>
          <circle cx="204" cy="12" r="1.4" fill="#fff" opacity="0.8"/><circle cx="248" cy="12" r="1.8" fill="#fef08a" opacity="0.85"/>
        </svg>
      `
    },
    cloud_pastel: {
      label: "Mây Hồng Pastel",
      dewPrice: "260 💧",
      giftPrice: "59.000₫ / $2.99",
      bg: "linear-gradient(90deg,rgba(139,92,246,0.28) 0%,rgba(236,72,153,0.42) 65%,rgba(251,182,206,0.56) 100%)",
      border: "rgba(249,168,212,0.48)",
      svg: () => `
        <svg viewBox="0 0 260 44" preserveAspectRatio="xMaxYMid slice" class="pt-np-svg">
          <g fill="#fff1f2" opacity="0.82">
            <circle cx="216" cy="30" r="8"/><circle cx="228" cy="28" r="10"/><circle cx="242" cy="31" r="8.5"/>
          </g>
          <path d="M198 11 L199.2 14.2 L202.5 15.5 L199.2 16.8 L198 20 L196.8 16.8 L193.5 15.5 L196.8 14.2 Z" fill="#fef08a"/>
          <circle cx="238" cy="12" r="1.5" fill="#fff"/>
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

  // Reusable Discord-style Avatar + SVG Frame Ring component
  function renderAvatar(initials, frameKey, sizePx = 46, rawContent = null) {
    const f = FRAMES[frameKey] || FRAMES.default;
    const id = uid("fr");
    const inner = Math.round(sizePx * 0.74);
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
      flora = `<g class="pt-sway"><path d="M110 146 Q104 110 94 74" fill="none" stroke="url(#${pid}_s)" stroke-width="4" stroke-linecap="round"/><path d="M110 146 Q118 112 130 82" fill="none" stroke="url(#${pid}_s)" stroke-width="3.6" stroke-linecap="round"/><path d="M106 126 C84 116 74 126 82 136 C90 142 102 136 106 126 Z" fill="#16a34a"/><path d="M114 122 C136 112 146 122 138 132 C130 138 118 132 114 122 Z" fill="#22c55e"/><g transform="translate(92,66)"><ellipse rx="12" ry="20" transform="rotate(0)" fill="#c084fc"/><ellipse rx="12" ry="20" transform="rotate(60)" fill="#a855f7"/><ellipse rx="12" ry="20" transform="rotate(120)" fill="#e9d5ff"/><circle r="7.5" fill="#fef08a"/></g><g transform="translate(132,76) scale(0.82)"><ellipse rx="12" ry="20" transform="rotate(15)" fill="#f472b6"/><ellipse rx="12" ry="20" transform="rotate(75)" fill="#ec4899"/><ellipse rx="12" ry="20" transform="rotate(135)" fill="#fbcfe8"/><circle r="7.5" fill="#fef08a"/></g><circle cx="64" cy="60" r="2.8" fill="#fef08a" class="pt-pulse"/><circle cx="154" cy="52" r="2.4" fill="#e9d5ff" class="pt-float"/></g>`;
    } else if (stageId === 7) {
      flora = `<g class="pt-sway"><circle cx="110" cy="66" r="44" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.7" class="pt-spin"/><path d="M110 146 Q106 108 110 68" fill="none" stroke="url(#${pid}_s)" stroke-width="4.6" stroke-linecap="round"/><path d="M108 124 C84 112 72 122 80 134 C88 142 102 135 108 124 Z" fill="#16a34a"/><path d="M112 114 C136 102 148 112 140 124 C132 132 118 125 112 114 Z" fill="#22c55e"/><g transform="translate(110,64)"><ellipse rx="14" ry="26" transform="rotate(0)" fill="#fbbf24" opacity="0.92"/><ellipse rx="14" ry="26" transform="rotate(45)" fill="#f59e0b" opacity="0.88"/><ellipse rx="14" ry="26" transform="rotate(90)" fill="#fde68a" opacity="0.92"/><ellipse rx="14" ry="26" transform="rotate(135)" fill="#fb923c" opacity="0.86"/><circle r="10" fill="#fffbeb" stroke="#fbbf24" stroke-width="2"/></g><circle cx="68" cy="44" r="2.8" fill="#fde68a" class="pt-pulse"/></g>`;
    } else {
      flora = `<g class="pt-sway"><circle cx="110" cy="66" r="50" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.75" class="pt-spin"/><circle cx="110" cy="66" r="39" fill="none" stroke="#f472b6" stroke-width="1.1" stroke-dasharray="3 5" opacity="0.75"/><path d="M110 146 Q106 108 110 68" fill="none" stroke="url(#${pid}_s)" stroke-width="4.8" stroke-linecap="round"/><path d="M108 126 C82 112 70 122 79 135 C87 143 102 136 108 126 Z" fill="#10b981"/><path d="M112 114 C138 100 150 110 141 123 C133 131 118 124 112 114 Z" fill="#34d399"/><g transform="translate(110,64)"><ellipse rx="15" ry="28" transform="rotate(0)" fill="#38bdf8" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(36)" fill="#c084fc" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(72)" fill="#f472b6" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(108)" fill="#fbbf24" opacity="0.88"/><ellipse rx="15" ry="28" transform="rotate(144)" fill="#e0f2fe" opacity="0.92"/><circle r="11" fill="#ffffff" stroke="#38bdf8" stroke-width="2"/></g><path d="M98 22 L104 30 L110 20 L116 30 L122 22 L119 33 L101 33 Z" fill="#fde047" stroke="#fffbeb" stroke-width="1"/></g>`;
    }
    return `<svg viewBox="0 0 220 212" class="pt-svg" aria-label="Streak Plant">${soil}${flora}</svg>`;
  }

  // Ringtone SFX Controller (ringtone.mp3 + Web Audio chime fallback)
  let ringAudio = null;
  let synthTimer = null;
  let audioCtx = null;
  let isRingingSoundOn = false;
  let ringWantPlay = false;
  let ringStatusText = "";
  let liveTimerId = null;

  function stopSynthRing() {
    if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
  }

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
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.48);
      });
    } catch (_) {}
  }

  function startSynthFallback(onStateChange) {
    if (!ringWantPlay) return;
    stopSynthRing();
    isRingingSoundOn = true;
    ringStatusText = "Đang đổ chuông";
    playOneSynthChime();
    synthTimer = setInterval(playOneSynthChime, 2400);
    if (onStateChange) onStateChange();
  }

  function stopRingtone() {
    ringWantPlay = false;
    isRingingSoundOn = false;
    stopSynthRing();
    if (ringAudio) {
      try { ringAudio.pause(); ringAudio.currentTime = 0; } catch (_) {}
    }
  }

  function startRingtone(url, isManual, onStateChange) {
    stopRingtone();
    ringWantPlay = true;
    const src = url || DEFAULT_RINGTONE_URL;
    try {
      ringAudio = new Audio(src);
      ringAudio.loop = true;
      ringAudio.volume = 0.72;
      ringAudio.onerror = () => {
        if (ringWantPlay && isManual) startSynthFallback(onStateChange);
        else if (ringWantPlay) {
          isRingingSoundOn = false;
          ringStatusText = "Chạm để bật chuông reo";
          if (onStateChange) onStateChange();
        }
      };
      const p = ringAudio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (!ringWantPlay) { try { ringAudio.pause(); } catch (_) {} return; }
          isRingingSoundOn = true;
          ringStatusText = "Đang phát chuông reo";
          if (onStateChange) onStateChange();
        }).catch((err) => {
          if (!ringWantPlay) return;
          if (isManual && err && err.name !== "NotAllowedError") startSynthFallback(onStateChange);
          else {
            isRingingSoundOn = false;
            ringStatusText = "Chạm để bật chuông reo";
            if (onStateChange) onStateChange();
          }
        });
      } else {
        isRingingSoundOn = true;
        ringStatusText = "Đang phát chuông reo";
        if (onStateChange) onStateChange();
      }
    } catch (_) {
      if (isManual) startSynthFallback(onStateChange);
    }
  }

  function clearLiveTimer() {
    if (liveTimerId) { clearInterval(liveTimerId); liveTimerId = null; }
  }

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

  const isVcallMode = DATA.mode === "vcall" || Boolean(DATA.vcall && DATA.mode !== "garden" && DATA.mode !== "daily" && DATA.mode !== "frames" && DATA.mode !== "decor");
  let activeTab = isVcallMode
    ? "vcall"
    : (DATA.mode === "daily" ? "daily" : ((DATA.mode === "frames" || DATA.mode === "decor") ? "frames" : "garden"));
  let activeIdx = 0;
  let showRoadmap = false;

  // Decor view-only subtab & preview state (STRICTLY READ-ONLY — NEVER SAVES STATE)
  let decorSubTab = "frames"; // "frames" | "effects" | "nameplates"
  let previewFrameKey = FRAMES[DATA.userFrame] ? DATA.userFrame : "default";
  let previewEffectKey = EFFECTS[DATA.userEffect] ? DATA.userEffect : "none";
  let previewNameplateKey = NAMEPLATES[DATA.userNameplate] ? DATA.userNameplate : "none";

  // Vcall display state (Mic & Cam are READ-ONLY from AI DATA.vcall!)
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
    .pt-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px 14px 0}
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
    @keyframes ptPulse{0%,100%{opacity:.48}50%{opacity:1}}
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
    /* DISCORD-STYLE PROFILE SHOWCASE & DECOR GALLERY */
    .dc-profile{position:relative;border-radius:15px;overflow:hidden;border:1px solid rgba(255,255,255,0.14);padding:14px;min-height:142px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 10px 26px rgba(0,0,0,0.35)}
    .pt-eff-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
    .dc-phead{display:flex;align-items:center;gap:12px;position:relative;z-index:3}
    .dc-npbar{position:relative;margin-top:10px;padding:7px 11px;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);display:flex;align-items:center;justify-content:space-between;z-index:3}
    .pt-np-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
    .dc-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:6px}
    .dc-item{padding:10px 8px;border-radius:12px;background:rgba(15,23,42,0.72);border:1px solid rgba(255,255,255,0.09);cursor:pointer;display:flex;flex-direction:column;align-items:center;text-align:center;transition:.16s}
    .dc-item:hover{border-color:rgba(192,132,252,0.4)}
    .dc-item.on{border-color:#c084fc;background:rgba(192,132,252,0.13)}
    .dc-effprev{position:relative;width:100%;height:54px;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);margin-bottom:6px}
    .dc-npprev{position:relative;width:100%;height:36px;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);margin-bottom:6px;display:flex;align-items:center;padding:0 8px;font-size:11px;font-weight:600;color:#fff}
    .dc-hint{margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(2,6,23,0.52);border:1px dashed rgba(255,255,255,0.14);font-size:11px;color:#cbd5e1;line-height:1.5}
    .dc-hint code{background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:5px;color:#7dd3fc}
    .pt-foot{padding:9px 16px;font-size:11px;color:#94a3b8;background:rgba(2,6,23,0.45);border-top:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;align-items:center}
    .pt-noti{margin-bottom:10px;padding:8px 11px;border-radius:11px;background:rgba(244,114,182,0.13);border:1px solid rgba(244,114,182,0.34);font-size:12px;color:#fce7f3;line-height:1.4}
    /* VCALL STAGE */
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
    .vc-camlabel{font-size:10.5px;letter-spacing:.4px;text-transform:uppercase;color:#94a3b8;margin-bottom:4px;display:flex;align-items:center;gap:5px}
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
    .vc-corner{position:absolute;width:12px;height:12px;border-color:rgba(255,255,255,0.22);border-style:solid;pointer-events:none;z-index:1}
    .vc-c1{top:8px;left:8px;border-width:1.5px 0 0 1.5px;border-radius:3px 0 0 0}
    .vc-c2{top:8px;right:8px;border-width:1.5px 1.5px 0 0;border-radius:0 3px 0 0}
    .vc-c3{bottom:8px;left:8px;border-width:0 0 1.5px 1.5px;border-radius:0 0 0 3px}
    .vc-c4{bottom:8px;right:8px;border-width:0 1.5px 1.5px 0;border-radius:0 0 3px 0}
  `;
  document.head.appendChild(style);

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

    // STRICTLY READ-ONLY mic & cam state driven by AI from user's chat text!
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
          <div class="vc-corner vc-c1"></div><div class="vc-corner vc-c2"></div>
          <div class="vc-corner vc-c3"></div><div class="vc-corner vc-c4"></div>
          <div class="vc-float-layer" id="vcFloatLayer"></div>
          <div class="vc-hud">
            <span class="vc-live"><span class="vc-dot"></span> LIVE · <span id="vcTimer">${fmtTime(vcElapsed)}</span></span>
            <span class="vc-lock ok">🔐 Mở khóa ${esc(consent)}</span>
          </div>
          <div class="vc-pip ${camOff ? "off" : ""}">
            ${renderAvatar(uInitials, uFrameKey, 44, camOff ? "🙈" : null)}
            <div style="font-size:10px;color:#e2e8f0;font-weight:600;max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">@${uNick}</div>
            <div style="font-size:9px;color:${camOff || micMuted ? "#fca5a5" : "#86efac"}">${pipState}</div>
          </div>
          <div style="margin-top:10px;z-index:2">
            <div style="display:flex;align-items:center;gap:9px">
              ${renderAvatar(initials, frameKey, 48)}
              <div>
                <div class="pt-nick">@${nick} <span style="font-size:11px;color:#38bdf8">✓</span></div>
                <div class="pt-meta">${esc(cityTime)}${dist}</div>
              </div>
            </div>
            ${v.visual ? `
              <div class="vc-camview">
                <div class="vc-camlabel">📹 Khung hình camera</div>
                <div class="vc-camtext">${esc(v.visual)}</div>
              </div>` : ""}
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
      : (status === "ringing"
          ? (v.statusLabel || "Cuộc gọi video đang đổ chuông...")
          : (v.statusLabel || "Đang chờ đối phương bấm xác nhận mở khóa 2 phía..."));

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
            <div style="position:relative;z-index:2">${renderAvatar(initials, frameKey, 76)}</div>
          </div>
          <div class="pt-nick" style="font-size:16px">@${nick} <span style="font-size:11px;color:#38bdf8">✓</span></div>
          <div class="pt-meta" style="margin-top:3px">${esc(cityTime)}${dist}</div>
          <div style="margin-top:10px;font-size:12px;color:${isRingingState ? "#fde68a" : "#fca5a5"};max-width:320px;line-height:1.45">${esc(statusLabel)}</div>
        </div>
        ${v.speech ? `
          <div class="vc-subbox">
            <div class="vc-subtag"><span>💬 Phản hồi từ @${nick}</span></div>
            <div class="vc-speech">${esc(v.speech)}</div>
            ${v.translation ? `<div class="vc-trans">${esc(v.translation)}</div>` : ""}
          </div>` : ""}
      </div>
      ${isRingingState ? `
        <div class="vc-ringbar">
          <span class="vc-ringmeta" id="vcRingMeta">🔔 ${esc(ringStatusText || "Chuông reo PETAL")}</span>
          <button class="pt-btn ${isRingingSoundOn ? "on" : ""}" id="vcBtnRing" style="flex:0 0 auto;padding:6px 12px">${isRingingSoundOn ? "🔊 Tắt chuông" : "🔔 Phát chuông"}</button>
        </div>` : ""}
    `;
  }

  function renderDecorTab() {
    const uNick = esc(DATA.userNick || "Bạn");
    const uInitials = (DATA.userNick || "B").slice(0, 2).toUpperCase();
    const ownedFrames = Array.isArray(DATA.ownedFrames) && DATA.ownedFrames.length ? DATA.ownedFrames : ["default"];
    const ownedEffects = Array.isArray(DATA.ownedEffects) && DATA.ownedEffects.length ? DATA.ownedEffects : ["none"];
    const ownedNameplates = Array.isArray(DATA.ownedNameplates) && DATA.ownedNameplates.length ? DATA.ownedNameplates : ["none"];

    const curFrame = FRAMES[previewFrameKey] || FRAMES.default;
    const curEff = EFFECTS[previewEffectKey] || EFFECTS.none;
    const curNp = NAMEPLATES[previewNameplateKey] || NAMEPLATES.none;
    const isEquipped =
      previewFrameKey === (DATA.userFrame || "default") &&
      previewEffectKey === (DATA.userEffect || "none") &&
      previewNameplateKey === (DATA.userNameplate || "none");

    let galleryHTML = "";
    if (decorSubTab === "frames") {
      galleryHTML = `<div class="dc-grid">${Object.keys(FRAMES).map((k) => {
        const f = FRAMES[k];
        const owned = ownedFrames.includes(k);
        const equipped = (DATA.userFrame || "default") === k;
        const statusTag = equipped ? "✓ Đang dùng" : (owned ? "✓ Đã sở hữu" : `Tự đổi: ${f.dewPrice}`);
        const giftLine = f.giftPrice !== "—" ? `<div style="font-size:10px;color:#f9a8d4;margin-top:2px">🎁 Tặng: ${esc(f.giftPrice)}</div>` : "";
        return `
          <div class="dc-item ${previewFrameKey === k ? "on" : ""}" data-pframe="${k}">
            ${renderAvatar(uInitials, k, 56)}
            <div style="font-size:12px;font-weight:700;color:#f8fafc;margin-top:4px">${esc(f.label)}</div>
            <div style="font-size:10.5px;color:${owned ? "#4ade80" : "#7dd3fc"};margin-top:2px">${esc(statusTag)}</div>
            ${giftLine}
          </div>`;
      }).join("")}</div>`;
    } else if (decorSubTab === "effects") {
      galleryHTML = `<div class="dc-grid">${Object.keys(EFFECTS).map((k) => {
        const e = EFFECTS[k];
        const owned = ownedEffects.includes(k);
        const equipped = (DATA.userEffect || "none") === k;
        const statusTag = equipped ? "✓ Đang dùng" : (owned ? "✓ Đã sở hữu" : `Tự đổi: ${e.dewPrice}`);
        const giftLine = e.giftPrice !== "—" ? `<div style="font-size:10px;color:#f9a8d4;margin-top:2px">🎁 Tặng: ${esc(e.giftPrice)}</div>` : "";
        return `
          <div class="dc-item ${previewEffectKey === k ? "on" : ""}" data-peffect="${k}">
            <div class="dc-effprev" style="background:${e.bannerBg}">${e.svg(uid("ef"))}</div>
            <div style="font-size:12px;font-weight:700;color:#f8fafc">${esc(e.label)}</div>
            <div style="font-size:10.5px;color:${owned ? "#4ade80" : "#7dd3fc"};margin-top:2px">${esc(statusTag)}</div>
            ${giftLine}
          </div>`;
      }).join("")}</div>`;
    } else {
      galleryHTML = `<div class="dc-grid">${Object.keys(NAMEPLATES).map((k) => {
        const n = NAMEPLATES[k];
        const owned = ownedNameplates.includes(k);
        const equipped = (DATA.userNameplate || "none") === k;
        const statusTag = equipped ? "✓ Đang dùng" : (owned ? "✓ Đã sở hữu" : `Tự đổi: ${n.dewPrice}`);
        const giftLine = n.giftPrice !== "—" ? `<div style="font-size:10px;color:#f9a8d4;margin-top:2px">🎁 Tặng: ${esc(n.giftPrice)}</div>` : "";
        return `
          <div class="dc-item ${previewNameplateKey === k ? "on" : ""}" data-pnameplate="${k}">
            <div class="dc-npprev" style="background:${n.bg};border-color:${n.border}">
              ${n.svg()}
              <span style="position:relative;z-index:2">@${uNick}</span>
            </div>
            <div style="font-size:12px;font-weight:700;color:#f8fafc">${esc(n.label)}</div>
            <div style="font-size:10.5px;color:${owned ? "#4ade80" : "#7dd3fc"};margin-top:2px">${esc(statusTag)}</div>
            ${giftLine}
          </div>`;
      }).join("")}</div>`;
    }

    return `
      <div class="dc-profile" style="background:${curEff.bannerBg}">
        ${curEff.svg(uid("efmain"))}
        <div class="dc-phead">
          ${renderAvatar(uInitials, previewFrameKey, 66)}
          <div style="min-width:0">
            <div class="pt-nick" style="font-size:15px">@${uNick} <span style="font-size:11px;color:#38bdf8">✓</span></div>
            <div class="pt-meta" style="color:#cbd5e1">${isEquipped ? "Trang trí đang đeo hiện tại" : "Đang xem thử (chưa lưu)"}</div>
            <div style="font-size:10.5px;color:#94a3b8;margin-top:3px">Khung: ${esc(curFrame.label)} · Hiệu ứng: ${esc(curEff.label)}</div>
          </div>
        </div>
        <div class="dc-npbar" style="background:${curNp.bg};border-color:${curNp.border}">
          ${curNp.svg()}
          <span style="position:relative;z-index:2;font-size:12px;font-weight:700;color:#fff">@${uNick}</span>
          <span style="position:relative;z-index:2;font-size:10.5px;color:#e2e8f0">Bảng tên: ${esc(curNp.label)}</span>
        </div>
      </div>
      <div class="pt-subtabs">
        <button class="pt-subtab ${decorSubTab === "frames" ? "on" : ""}" data-dsub="frames">Khung Ava</button>
        <button class="pt-subtab ${decorSubTab === "effects" ? "on" : ""}" data-dsub="effects">Hiệu Ứng Hồ Sơ</button>
        <button class="pt-subtab ${decorSubTab === "nameplates" ? "on" : ""}" data-dsub="nameplates">Bảng Tên</button>
      </div>
      ${galleryHTML}
      <div class="dc-hint">
        💡 <b>Chỉ để xem trước</b> — mọi giao dịch nhập trực tiếp trong khung chat:<br>
        • Tự mua cho mình (Điểm Sương): <code>/shop mua [Tên món]</code><br>
        • Mua tặng bạn (Tiền thật): <code>/gift @[Nick] [Tên món] [Lời nhắn]</code>
      </div>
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
    } else if (activeTab === "garden") {
      stopRingtone();
      const chips = streaks.length > 1
        ? `<div class="pt-matches">${streaks.map((s, i) =>
            `<button class="pt-chip ${i === activeIdx ? "on" : ""}" data-idx="${i}">${esc(s.nick)} · ${num(s.days, 0)}d</button>`
          ).join("")}</div>`
        : "";
      const roadHTML = showRoadmap
        ? `<div class="pt-road">${MILESTONES.slice(1).map((m) =>
            `<div class="pt-ritem ${num(cur.days, 0) >= m.min ? "done" : ""}"><b>${m.min}d</b><br>${esc(m.name)}</div>`
          ).join("")}</div>`
        : "";
      const vc = String(cur.videoConsent || "0/2");
      const vcClass = vc.startsWith("2") ? "ok" : (vc.startsWith("1") ? "warn" : "");
      const mutualLabel = cur.mutualToday
        ? "✓ Cả hai đã nhắn hôm nay"
        : (cur.nudge || (cur.expiring ? "⏳ (｡Ó﹏Ò｡) Bạn ơi sắp mất chuỗi rồi kìaaaa!" : "🌱 (っ˘ω˘ς) Nhắn 2 chiều để tưới cây hôm nay nè"));
      const mutualClass = cur.mutualToday ? "ok" : (cur.expiring ? "cute" : "warn");
      const pNp = NAMEPLATES[cur.nameplate] || NAMEPLATES.none;

      bodyHTML = `
        ${notiHTML}
        ${chips}
        <div class="pt-card" id="ptCard">
          <div class="pt-head" style="${cur.nameplate && cur.nameplate !== "none" ? `position:relative;padding:8px 10px;border-radius:11px;overflow:hidden;background:${pNp.bg};border:1px solid ${pNp.border}` : ""}">
            ${cur.nameplate && cur.nameplate !== "none" ? pNp.svg() : ""}
            <div class="pt-id" style="position:relative;z-index:2">
              ${renderAvatar(initials, cur.frame || "default", 50)}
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
          </div>
          ${cur.note ? `<div style="margin-top:9px;font-size:11.5px;color:#cbd5e1;line-height:1.45">${esc(cur.note)}</div>` : ""}
          <div style="margin-top:10px;display:flex">
            <button class="pt-btn" id="ptRoadBtn">${showRoadmap ? "Thu gọn lộ trình" : "🌱 Xem lộ trình mốc 3 → 500 ngày"}</button>
          </div>
          ${roadHTML}
        </div>
      `;
    } else if (activeTab === "daily") {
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
          ${daily.map((t) => `
            <div class="pt-task ${t.done ? "done" : ""}">
              <span>${t.done ? "✓" : "○"} ${esc(t.label)}</span>
              <b>+${num(t.pts, 20)} 💧</b>
            </div>
          `).join("")}
          <div class="dc-hint">Gõ <code>/shop</code> để tự đổi Khung Ava, Hiệu Ứng Hồ Sơ, Bảng Tên bằng Điểm Sương · Gõ <code>/gift @[Nick] [Tên món]</code> để mua tặng bằng tiền thật.</div>
        </div>
      `;
    } else {
      stopRingtone();
      bodyHTML = notiHTML + renderDecorTab();
    }

    const showTabs = activeTab !== "vcall";
    const rightPill = activeTab === "vcall"
      ? "📹 Video Call"
      : `💧 ${dewPoints} · ${esc(DATA.season || "Mùa Thu")}`;
    const footLeft = activeTab === "vcall"
      ? "Khóa xác nhận video 2 phía · Chỉ hiển thị"
      : "Chế độ xem · Mọi thao tác thực hiện qua lệnh chat";

    root.innerHTML = `
      <div class="pt-wrap">
        <div class="pt-top">
          <div class="pt-brand">🌸 PETAL <span style="font-size:11px;font-weight:500;color:#94a3b8">18+ Global</span></div>
          <div class="pt-pill">${rightPill}</div>
        </div>
        ${showTabs ? `
          <div class="pt-tabs">
            <button class="pt-tab ${activeTab === "garden" ? "on" : ""}" data-tab="garden">🌱 Vườn Chuỗi</button>
            <button class="pt-tab ${activeTab === "daily" ? "on" : ""}" data-tab="daily">📋 Nhiệm Vụ</button>
            <button class="pt-tab ${activeTab === "frames" ? "on" : ""}" data-tab="frames">✨ Trang Trí</button>
          </div>` : ""}
        <div class="pt-body">${bodyHTML}</div>
        <div class="pt-foot">
          <span>${footLeft}</span>
          <span>${esc(DATA.dateLabel || (vcData.localTime ? `Giờ bên kia ${vcData.localTime}` : "PETAL"))}</span>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-tab]").forEach((b) => {
      b.onclick = () => { activeTab = b.getAttribute("data-tab"); render(); };
    });
    root.querySelectorAll("[data-idx]").forEach((b) => {
      b.onclick = () => { activeIdx = Number(b.getAttribute("data-idx")); showRoadmap = false; render(); };
    });
    root.querySelectorAll("[data-dsub]").forEach((b) => {
      b.onclick = () => { decorSubTab = b.getAttribute("data-dsub"); render(); };
    });
    root.querySelectorAll("[data-pframe]").forEach((b) => {
      b.onclick = () => { previewFrameKey = b.getAttribute("data-pframe"); render(); };
    });
    root.querySelectorAll("[data-peffect]").forEach((b) => {
      b.onclick = () => { previewEffectKey = b.getAttribute("data-peffect"); render(); };
    });
    root.querySelectorAll("[data-pnameplate]").forEach((b) => {
      b.onclick = () => { previewNameplateKey = b.getAttribute("data-pnameplate"); render(); };
    });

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
            } else {
              vcShowSub = !vcShowSub;
            }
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
          if (b) {
            b.textContent = isRingingSoundOn ? "🔊 Tắt chuông" : "🔔 Phát chuông";
            b.className = "pt-btn" + (isRingingSoundOn ? " on" : "");
          }
          if (m && ringStatusText) m.textContent = "🔔 " + ringStatusText;
        };
        if (!vcAutoRingAttempted) {
          vcAutoRingAttempted = true;
          startRingtone(ringUrl, false, syncRingUI);
        }
        const btnRing = document.getElementById("vcBtnRing");
        if (btnRing) {
          btnRing.onclick = () => {
            if (isRingingSoundOn) {
              stopRingtone();
              ringStatusText = "Đã tắt chuông";
              syncRingUI();
            } else {
              startRingtone(ringUrl, true, syncRingUI);
            }
          };
        }
      }
    }
  }

  render();
})();
