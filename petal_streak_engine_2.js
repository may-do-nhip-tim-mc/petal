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

  const MILESTONES = [
    { min: 0, max: 2, id: 0, name: "Hạt Chờ Nảy", sub: "Cần 3 ngày nhắn 2 chiều để bật chuỗi", accent: "#94a3b8", glow: "rgba(148,163,184,0.22)" },
    { min: 3, max: 9, id: 1, name: "Hạt Mầm Khởi Đầu", sub: "Mốc 3 ngày · Chuỗi đã kích hoạt", accent: "#a3e635", glow: "rgba(163,230,53,0.28)" },
    { min: 10, max: 29, id: 2, name: "Mầm Xanh Hé Nở", sub: "Mốc 10 ngày · Nhú hai lá mầm đầu tiên", accent: "#4ade80", glow: "rgba(74,222,128,0.32)" },
    { min: 30, max: 69, id: 3, name: "Chồi Non Vươn Lá", sub: "Mốc 30 ngày · Thân vững và đọng sương", accent: "#2dd4bf", glow: "rgba(45,212,191,0.34)" },
    { min: 70, max: 119, id: 4, name: "Nụ Hoa Chớm Sắc", sub: "Mốc 70 ngày · Nụ hoa bắt đầu tụ hương", accent: "#f472b6", glow: "rgba(244,114,182,0.36)" },
    { min: 120, max: 199, id: 5, name: "Đóa Hoa Nở Rộ", sub: "Mốc 120 ngày · Cánh hoa bung sắc trọn vẹn", accent: "#fb7185", glow: "rgba(251,113,133,0.40)" },
    { min: 200, max: 364, id: 6, name: "Khóm Hoa Lấp Lánh", sub: "Mốc 200 ngày · Nở đôi kèm đom đóm đêm", accent: "#c084fc", glow: "rgba(192,132,252,0.42)" },
    { min: 365, max: 499, id: 7, name: "Cây Hoa Niên Kỷ", sub: "Mốc 365 ngày · Tròn một năm đồng hành", accent: "#fbbf24", glow: "rgba(251,191,36,0.44)" },
    { min: 500, max: 99999, id: 8, name: "Đóa Hoa Bất Diệt", sub: "Mốc 500+ ngày · Hào quang vĩnh cửu", accent: "#38bdf8", glow: "rgba(56,189,248,0.48)" }
  ];

  const FRAMES = {
    default: { label: "Mặc định", css: "2px solid rgba(148,163,184,0.45)", badge: "⚪", price: "Miễn phí" },
    sprout: { label: "Khung Mầm Xanh", css: "2px solid #4ade80;box-shadow:0 0 12px rgba(74,222,128,0.45)", badge: "🌱", price: "150 💧" },
    postcard: { label: "Khung Bưu Thiếp Cổ", css: "2px dashed #fbbf24;box-shadow:0 0 10px rgba(251,191,36,0.35)", badge: "📮", price: "220 💧" },
    neon: { label: "Khung Đêm Neon", css: "2px solid #38bdf8;box-shadow:0 0 14px rgba(56,189,248,0.55)", badge: "🌃", price: "300 💧" },
    sakura: { label: "Khung Hoa Anh Đào", css: "2px solid #f9a8d4;box-shadow:0 0 14px rgba(244,114,182,0.5)", badge: "🌸", price: "350 💧" },
    anniversary: { label: "Khung Niên Kỷ 365", css: "2px solid #fbbf24;box-shadow:0 0 16px rgba(251,191,36,0.6)", badge: "👑", price: "Mốc 365d" },
    aurora: { label: "Khung Tinh Hà 500", css: "2px solid #c084fc;box-shadow:0 0 18px rgba(192,132,252,0.65)", badge: "✨", price: "500d / 800 💧" }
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
    const marks = [3, 10, 30, 70, 120, 200, 365, 500];
    for (const mk of marks) {
      if (d < mk) return mk;
    }
    return null;
  }

  function renderPlantSVG(stageId, accent) {
    const soil = `
      <defs>
        <radialGradient id="ptGlow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="potGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <linearGradient id="stemGrad" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#15803d"/>
          <stop offset="100%" stop-color="#4ade80"/>
        </linearGradient>
      </defs>
      <circle cx="110" cy="108" r="76" fill="url(#ptGlow)"/>
      <path d="M68 154 L152 154 L142 194 C141 198 137 200 132 200 L88 200 C83 200 79 198 78 194 Z" fill="url(#potGrad)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
      <rect x="62" y="146" width="96" height="11" rx="5" fill="#475569" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
      <ellipse cx="110" cy="146" rx="41" ry="6" fill="#1c1917"/>
    `;

    let flora = "";
    if (stageId === 0) {
      flora = `
        <g class="pt-sway">
          <ellipse cx="110" cy="142" rx="11" ry="7" fill="#a8a29e" stroke="#e7e5e4" stroke-width="1.2"/>
          <path d="M104 141 Q110 136 116 141" fill="none" stroke="#57534e" stroke-width="1.2"/>
        </g>`;
    } else if (stageId === 1) {
      flora = `
        <g class="pt-sway">
          <ellipse cx="110" cy="141" rx="12" ry="8" fill="#84cc16" stroke="#ecfccb" stroke-width="1.3"/>
          <path d="M110 135 Q111 124 116 121" fill="none" stroke="#bef264" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="117" cy="120" r="3" fill="#fef08a" class="pt-pulse"/>
        </g>`;
    } else if (stageId === 2) {
      flora = `
        <g class="pt-sway">
          <path d="M110 146 Q109 124 110 108" fill="none" stroke="url(#stemGrad)" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M110 116 C97 104 86 108 88 118 C90 125 103 123 110 116 Z" fill="#4ade80"/>
          <path d="M110 113 C124 100 135 105 132 115 C129 123 117 121 110 113 Z" fill="#86efac"/>
        </g>`;
    } else if (stageId === 3) {
      flora = `
        <g class="pt-sway">
          <path d="M110 146 Q107 114 111 86" fill="none" stroke="url(#stemGrad)" stroke-width="4" stroke-linecap="round"/>
          <path d="M109 126 C92 116 80 122 84 132 C89 139 102 135 109 126 Z" fill="#22c55e"/>
          <path d="M110 118 C128 106 140 114 136 124 C131 131 118 127 110 118 Z" fill="#4ade80"/>
          <path d="M110 98 C96 86 85 90 89 100 C93 107 104 105 110 98 Z" fill="#2dd4bf"/>
          <path d="M111 94 C125 82 135 88 131 97 C127 104 117 102 111 94 Z" fill="#5eead4"/>
          <circle cx="94" cy="95" r="2.6" fill="#e0f2fe" class="pt-pulse"/>
        </g>`;
    } else if (stageId === 4) {
      flora = `
        <g class="pt-sway">
          <path d="M110 146 Q106 112 110 74" fill="none" stroke="url(#stemGrad)" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M108 124 C89 112 78 120 84 130 C91 138 103 134 108 124 Z" fill="#16a34a"/>
          <path d="M110 112 C131 100 142 110 136 120 C129 128 117 123 110 112 Z" fill="#22c55e"/>
          <path d="M110 76 C97 68 98 50 110 43 C122 50 123 68 110 76 Z" fill="#f472b6" stroke="#fbcfe8" stroke-width="1.3"/>
          <path d="M101 75 C104 66 110 66 110 77 C110 66 116 66 119 75" fill="#15803d"/>
        </g>`;
    } else if (stageId === 5) {
      flora = `
        <g class="pt-sway">
          <path d="M110 146 Q106 110 110 70" fill="none" stroke="url(#stemGrad)" stroke-width="4.4" stroke-linecap="round"/>
          <path d="M108 126 C87 114 76 122 83 133 C90 140 103 135 108 126 Z" fill="#16a34a"/>
          <path d="M110 114 C132 102 143 112 136 123 C129 130 117 124 110 114 Z" fill="#22c55e"/>
          <g transform="translate(110,64)">
            <ellipse rx="14" ry="22" transform="rotate(0)" fill="#fb7185" opacity="0.9"/>
            <ellipse rx="14" ry="22" transform="rotate(60)" fill="#f43f5e" opacity="0.88"/>
            <ellipse rx="14" ry="22" transform="rotate(120)" fill="#fda4af" opacity="0.9"/>
            <circle r="9" fill="#fde047" stroke="#fff7ed" stroke-width="1.5"/>
          </g>
          <circle cx="76" cy="58" r="2.2" fill="#fecdd3" class="pt-float"/>
          <circle cx="145" cy="74" r="2.5" fill="#fda4af" class="pt-float"/>
        </g>`;
    } else if (stageId === 6) {
      flora = `
        <g class="pt-sway">
          <path d="M110 146 Q104 110 94 74" fill="none" stroke="url(#stemGrad)" stroke-width="4" stroke-linecap="round"/>
          <path d="M110 146 Q118 112 130 82" fill="none" stroke="url(#stemGrad)" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M106 126 C84 116 74 126 82 136 C90 142 102 136 106 126 Z" fill="#16a34a"/>
          <path d="M114 122 C136 112 146 122 138 132 C130 138 118 132 114 122 Z" fill="#22c55e"/>
          <g transform="translate(92,66)">
            <ellipse rx="12" ry="20" transform="rotate(0)" fill="#c084fc"/>
            <ellipse rx="12" ry="20" transform="rotate(60)" fill="#a855f7"/>
            <ellipse rx="12" ry="20" transform="rotate(120)" fill="#e9d5ff"/>
            <circle r="7.5" fill="#fef08a"/>
          </g>
          <g transform="translate(132,76) scale(0.82)">
            <ellipse rx="12" ry="20" transform="rotate(15)" fill="#f472b6"/>
            <ellipse rx="12" ry="20" transform="rotate(75)" fill="#ec4899"/>
            <ellipse rx="12" ry="20" transform="rotate(135)" fill="#fbcfe8"/>
            <circle r="7.5" fill="#fef08a"/>
          </g>
          <circle cx="64" cy="60" r="2.8" fill="#fef08a" class="pt-pulse"/>
          <circle cx="154" cy="52" r="2.4" fill="#e9d5ff" class="pt-float"/>
          <circle cx="156" cy="96" r="2.2" fill="#fef08a" class="pt-pulse"/>
        </g>`;
    } else if (stageId === 7) {
      flora = `
        <g class="pt-sway">
          <circle cx="110" cy="66" r="44" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.7" class="pt-spin"/>
          <path d="M110 146 Q106 108 110 68" fill="none" stroke="url(#stemGrad)" stroke-width="4.6" stroke-linecap="round"/>
          <path d="M108 124 C84 112 72 122 80 134 C88 142 102 135 108 124 Z" fill="#16a34a"/>
          <path d="M112 114 C136 102 148 112 140 124 C132 132 118 125 112 114 Z" fill="#22c55e"/>
          <g transform="translate(110,64)">
            <ellipse rx="14" ry="26" transform="rotate(0)" fill="#fbbf24" opacity="0.92"/>
            <ellipse rx="14" ry="26" transform="rotate(45)" fill="#f59e0b" opacity="0.88"/>
            <ellipse rx="14" ry="26" transform="rotate(90)" fill="#fde68a" opacity="0.92"/>
            <ellipse rx="14" ry="26" transform="rotate(135)" fill="#fb923c" opacity="0.86"/>
            <circle r="10" fill="#fffbeb" stroke="#fbbf24" stroke-width="2"/>
          </g>
          <circle cx="68" cy="44" r="2.8" fill="#fde68a" class="pt-pulse"/>
          <circle cx="152" cy="48" r="2.4" fill="#fef08a" class="pt-float"/>
        </g>`;
    } else {
      flora = `
        <g class="pt-sway">
          <circle cx="110" cy="66" r="50" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.75" class="pt-spin"/>
          <circle cx="110" cy="66" r="39" fill="none" stroke="#f472b6" stroke-width="1.1" stroke-dasharray="3 5" opacity="0.75"/>
          <path d="M110 146 Q106 108 110 68" fill="none" stroke="url(#stemGrad)" stroke-width="4.8" stroke-linecap="round"/>
          <path d="M108 126 C82 112 70 122 79 135 C87 143 102 136 108 126 Z" fill="#10b981"/>
          <path d="M112 114 C138 100 150 110 141 123 C133 131 118 124 112 114 Z" fill="#34d399"/>
          <g transform="translate(110,64)">
            <ellipse rx="15" ry="28" transform="rotate(0)" fill="#38bdf8" opacity="0.88"/>
            <ellipse rx="15" ry="28" transform="rotate(36)" fill="#c084fc" opacity="0.88"/>
            <ellipse rx="15" ry="28" transform="rotate(72)" fill="#f472b6" opacity="0.88"/>
            <ellipse rx="15" ry="28" transform="rotate(108)" fill="#fbbf24" opacity="0.88"/>
            <ellipse rx="15" ry="28" transform="rotate(144)" fill="#e0f2fe" opacity="0.92"/>
            <circle r="11" fill="#ffffff" stroke="#38bdf8" stroke-width="2"/>
          </g>
          <path d="M98 22 L104 30 L110 20 L116 30 L122 22 L119 33 L101 33 Z" fill="#fde047" stroke="#fffbeb" stroke-width="1"/>
          <circle cx="58" cy="52" r="3" fill="#7dd3fc" class="pt-pulse"/>
          <circle cx="162" cy="56" r="2.8" fill="#f9a8d4" class="pt-float"/>
          <circle cx="154" cy="96" r="2.5" fill="#fde047" class="pt-pulse"/>
        </g>`;
    }

    return `<svg viewBox="0 0 220 212" class="pt-svg" aria-label="Streak Plant">${soil}${flora}</svg>`;
  }

  // Ringtone SFX Controller (uses ringtone.mp3 with clean Web Audio chime fallback)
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
        if (ringWantPlay && isManual) {
          startSynthFallback(onStateChange);
        } else if (ringWantPlay) {
          isRingingSoundOn = false;
          ringStatusText = "Chạm để bật chuông reo";
          if (onStateChange) onStateChange();
        }
      };
      const p = ringAudio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (!ringWantPlay) {
            try { ringAudio.pause(); } catch (_) {}
            return;
          }
          isRingingSoundOn = true;
          ringStatusText = "Đang phát chuông reo";
          if (onStateChange) onStateChange();
        }).catch((err) => {
          if (!ringWantPlay) return;
          if (isManual && err && err.name !== "NotAllowedError") {
            startSynthFallback(onStateChange);
          } else {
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
        note: DATA.note || "Nhắn tin 2 chiều liên tiếp 3 ngày để gieo hạt mầm đầu tiên."
      }];

  const isVcallMode = DATA.mode === "vcall" || Boolean(DATA.vcall && DATA.mode !== "garden" && DATA.mode !== "daily" && DATA.mode !== "frames");
  let activeTab = isVcallMode ? "vcall" : (DATA.mode === "daily" ? "daily" : (DATA.mode === "frames" ? "frames" : "garden"));
  let activeIdx = 0;
  let previewFrameKey = DATA.userFrame || "default";
  let showRoadmap = false;

  // Vcall UI local states
  const vcData = DATA.vcall || {};
  let vcShowSub = true;
  let vcShowTrans = true;
  let vcMicMuted = false;
  let vcSelfCamOff = false;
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
    .pt-body{padding:14px 16px 16px}
    .pt-matches{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px}
    .pt-chip{white-space:nowrap;padding:5px 10px;border-radius:999px;font-size:12px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:#cbd5e1;cursor:pointer}
    .pt-chip.on{background:rgba(244,114,182,0.18);border-color:rgba(244,114,182,0.55);color:#fff}
    .pt-card{background:rgba(15,23,42,0.65);border:1px solid rgba(255,255,255,0.09);border-radius:14px;padding:14px;position:relative;overflow:hidden}
    .pt-head{display:flex;justify-content:space-between;align-items:center;gap:10px}
    .pt-id{display:flex;align-items:center;gap:10px}
    .pt-ava{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#1e293b;font-weight:700;font-size:15px;flex-shrink:0}
    .pt-nick{font-weight:700;font-size:14px;color:#fff}
    .pt-meta{font-size:11px;color:#94a3b8;margin-top:2px}
    .pt-days{text-align:right}
    .pt-days b{font-size:20px;line-height:1;display:block}
    .pt-days span{font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:.5px}
    .pt-stage{display:flex;flex-direction:column;align-items:center;margin:6px 0 10px;position:relative}
    .pt-svg{width:190px;height:184px;display:block}
    .pt-sway{transform-origin:110px 146px;animation:ptSway 4.2s ease-in-out infinite}
    .pt-pulse{animation:ptPulse 2.2s ease-in-out infinite}
    .pt-float{animation:ptFloat 3.4s ease-in-out infinite}
    .pt-spin{transform-origin:110px 66px;animation:ptSpin 24s linear infinite}
    .pt-burst .pt-sway{animation:ptHop .55s ease}
    @keyframes ptSway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
    @keyframes ptPulse{0%,100%{opacity:.45}50%{opacity:1}}
    @keyframes ptFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    @keyframes ptSpin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
    @keyframes ptHop{0%{transform:scale(1)}40%{transform:scale(1.07) rotate(-4deg)}75%{transform:scale(.98) rotate(3deg)}100%{transform:scale(1)}}
    @keyframes ptRing{0%{transform:scale(0.85);opacity:.72}100%{transform:scale(1.85);opacity:0}}
    @keyframes ptPetalUp{0%{transform:translateY(0) scale(.85);opacity:.95}100%{transform:translateY(-110px) scale(1.25);opacity:0}}
    .pt-stname{font-size:15px;font-weight:700;margin-top:-2px}
    .pt-stsub{font-size:11.5px;color:#94a3b8;margin-top:2px;text-align:center}
    .pt-barwrap{width:100%;height:7px;background:rgba(255,255,255,0.08);border-radius:999px;overflow:hidden;margin:10px 0 6px}
    .pt-bar{height:100%;border-radius:999px;transition:width .4s ease}
    .pt-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
    .pt-tag{font-size:11px;padding:4px 8px;border-radius:8px;background:rgba(255,255,255,0.06);color:#e2e8f0}
    .pt-tag.ok{background:rgba(74,222,128,0.16);color:#bbf7d0}
    .pt-tag.warn{background:rgba(251,191,36,0.15);color:#fde68a}
    .pt-tag.cute{background:rgba(244,114,182,0.16);color:#fbcfe8;border:1px solid rgba(244,114,182,0.32)}
    .pt-actions{display:flex;gap:8px;margin-top:12px}
    .pt-btn{flex:1;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.06);color:#f8fafc;font-size:12px;font-weight:600;cursor:pointer;transition:.16s}
    .pt-btn:hover{background:rgba(255,255,255,0.12)}
    .pt-btn.on{background:rgba(74,222,128,0.18);border-color:rgba(74,222,128,0.45);color:#dcfce7}
    .pt-btn.danger{background:rgba(244,63,94,0.18);border-color:rgba(244,63,94,0.45);color:#fecdd3}
    .pt-road{margin-top:10px;padding:10px;border-radius:10px;background:rgba(2,6,23,0.55);border:1px solid rgba(255,255,255,0.08);display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
    .pt-ritem{padding:6px;border-radius:8px;font-size:10.5px;background:rgba(255,255,255,0.04);color:#94a3b8;text-align:center}
    .pt-ritem.done{background:rgba(74,222,128,0.14);color:#dcfce7;border:1px solid rgba(74,222,128,0.3)}
    .pt-task{display:flex;justify-content:space-between;align-items:center;padding:9px 10px;border-radius:10px;background:rgba(255,255,255,0.04);margin-bottom:7px;font-size:12.5px}
    .pt-task.done{background:rgba(74,222,128,0.12);color:#bbf7d0}
    .pt-frames{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}
    .pt-fcard{padding:10px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.09);cursor:pointer;text-align:center;font-size:12px}
    .pt-fcard.on{border-color:#4ade80;background:rgba(74,222,128,0.12)}
    .pt-foot{padding:9px 16px;font-size:11px;color:#94a3b8;background:rgba(2,6,23,0.45);border-top:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;align-items:center}
    .pt-toast{position:absolute;top:12px;right:12px;font-size:11px;padding:4px 9px;border-radius:999px;background:rgba(74,222,128,0.22);color:#dcfce7;opacity:0;transition:.25s;pointer-events:none}
    .pt-toast.show{opacity:1}
    .pt-noti{margin-bottom:10px;padding:8px 11px;border-radius:11px;background:rgba(244,114,182,0.13);border:1px solid rgba(244,114,182,0.34);font-size:12px;color:#fce7f3;line-height:1.4}
    /* VCALL VIDEO STAGE */
    .vc-stage{position:relative;border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);min-height:270px;display:flex;flex-direction:column;justify-content:space-between;padding:12px}
    .vc-hud{display:flex;justify-content:space-between;align-items:center;gap:6px;z-index:2}
    .vc-live{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;background:rgba(2,6,23,0.68);border:1px solid rgba(255,255,255,0.12);font-size:11px;font-weight:600;color:#f8fafc}
    .vc-dot{width:7px;height:7px;border-radius:50%;background:#ef4444;box-shadow:0 0 8px #ef4444;animation:ptPulse 1.4s infinite}
    .vc-dot.amber{background:#fbbf24;box-shadow:0 0 8px #fbbf24}
    .vc-dot.gray{background:#64748b;box-shadow:none;animation:none}
    .vc-lock{font-size:11px;padding:4px 9px;border-radius:999px;background:rgba(2,6,23,0.68);border:1px solid rgba(255,255,255,0.12);color:#e2e8f0}
    .vc-lock.ok{border-color:rgba(74,222,128,0.45);color:#bbf7d0}
    .vc-lock.warn{border-color:rgba(251,191,36,0.45);color:#fde68a}
    .vc-pip{position:absolute;top:48px;right:12px;width:82px;height:102px;border-radius:11px;background:rgba(15,23,42,0.84);border:1px solid rgba(255,255,255,0.18);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;z-index:3;box-shadow:0 8px 20px rgba(0,0,0,0.45);text-align:center;padding:6px;backdrop-filter:blur(6px)}
    .vc-pip.off{background:rgba(2,6,23,0.92);border-style:dashed;opacity:.75}
    .vc-center{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:18px 8px;position:relative;z-index:2}
    .vc-ringbox{position:relative;width:76px;height:76px;display:flex;align-items:center;justify-content:center;margin-bottom:12px}
    .vc-ring{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(244,114,182,0.55);animation:ptRing 2.1s ease-out infinite}
    .vc-ring.r2{animation-delay:1.05s}
    .vc-camview{margin:10px 88px 8px 0;padding:10px 12px;border-radius:12px;background:rgba(2,6,23,0.46);border:1px solid rgba(255,255,255,0.10);backdrop-filter:blur(4px);text-align:left;z-index:2}
    .vc-camlabel{font-size:10.5px;letter-spacing:.4px;text-transform:uppercase;color:#94a3b8;margin-bottom:4px;display:flex;align-items:center;gap:5px}
    .vc-camtext{font-size:12.5px;color:#e2e8f0;line-height:1.5}
    .vc-subbox{margin-top:8px;padding:10px 12px;border-radius:11px;background:rgba(2,6,23,0.78);border:1px solid rgba(255,255,255,0.12);backdrop-filter:blur(6px);z-index:2}
    .vc-subtag{font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:#7dd3fc;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center}
    .vc-speech{font-size:13px;color:#ffffff;line-height:1.48;font-weight:500}
    .vc-trans{font-size:12px;color:#cbd5e1;font-style:italic;line-height:1.45;margin-top:5px;padding-top:5px;border-top:1px dashed rgba(255,255,255,0.12)}
    .vc-ctrls{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}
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
    const initials = esc((v.nick || DATA.partnerNick || "P").slice(0, 2).toUpperCase());
    const fObj = FRAMES[v.frame || DATA.partnerFrame] || FRAMES.default;
    const uNick = esc(DATA.userNick || "Bạn");
    const uFrame = FRAMES[DATA.userFrame] || FRAMES.default;
    const cityTime = [v.city, v.localTime].filter(Boolean).join(" · ") || "Cùng múi giờ";
    const dist = v.distance ? ` · ${esc(v.distance)}` : "";
    const bgStyle = LIGHTING_BG[v.lighting] || (status === "connected" ? LIGHTING_BG.warm : LIGHTING_BG.night);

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

      return `
        <div class="vc-stage" style="background:${bgStyle}">
          <div class="vc-corner vc-c1"></div><div class="vc-corner vc-c2"></div>
          <div class="vc-corner vc-c3"></div><div class="vc-corner vc-c4"></div>
          <div class="vc-float-layer" id="vcFloatLayer"></div>
          <div class="vc-hud">
            <span class="vc-live"><span class="vc-dot"></span> LIVE · <span id="vcTimer">${fmtTime(vcElapsed)}</span></span>
            <span class="vc-lock ok">🔐 Mở khóa ${esc(consent)}</span>
          </div>
          <div class="vc-pip ${vcSelfCamOff ? "off" : ""}" id="vcPip">
            <div class="pt-ava" style="width:32px;height:32px;font-size:12px;${uFrame.css}">${vcSelfCamOff ? "🙈" : uNick.slice(0, 2).toUpperCase()}</div>
            <div style="font-size:10px;color:#e2e8f0;font-weight:600;max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">@${uNick}</div>
            <div style="font-size:9.5px;color:#94a3b8">${vcSelfCamOff ? "Đã che cam" : (vcMicMuted ? "Tắt mic" : "Cam bạn")}</div>
          </div>
          <div style="margin-top:12px;z-index:2">
            <div style="display:flex;align-items:center;gap:9px">
              <div class="pt-ava" style="width:36px;height:36px;font-size:13px;${fObj.css}">${initials}</div>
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
          <button class="pt-btn ${vcMicMuted ? "danger" : ""}" id="vcBtnMic">${vcMicMuted ? "🔇 Tắt mic" : "🎤 Mic"}</button>
          <button class="pt-btn ${vcSelfCamOff ? "danger" : ""}" id="vcBtnCam">${vcSelfCamOff ? "🙈 Che cam" : "📷 Cam"}</button>
          <button class="pt-btn" id="vcBtnHeart">🌸 Thả hoa</button>
        </div>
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
            <div class="pt-ava" style="width:64px;height:64px;font-size:22px;position:relative;z-index:2;${fObj.css}">${initials}</div>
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

  function render() {
    clearLiveTimer();
    const cur = streaks[activeIdx] || streaks[0];
    const st = getStage(cur.days);
    const nextMk = getNextMilestone(cur.days);
    const pct = nextMk ? Math.min(100, Math.round((num(cur.days, 0) / nextMk) * 100)) : 100;
    const fObj = FRAMES[cur.frame] || FRAMES.default;
    const initials = esc((cur.nick || "P").slice(0, 2).toUpperCase());
    const dewPoints = num(DATA.dewPoints, 0);
    const freezes = num(DATA.streakFreezes, 0);
    const daily = Array.isArray(DATA.dailyTasks) ? DATA.dailyTasks : [
      { label: "Nhắn tin giữ chuỗi 2 chiều", done: false, pts: 20 },
      { label: "Gửi 1 ảnh đời thường / Đăng bảng tin", done: false, pts: 20 },
      { label: "Mở 1 cuộc trò chuyện / Bình luận mới", done: false, pts: 25 },
      { label: "Tương tác chủ đề Ngôn ngữ / Lễ hội", done: false, pts: 35 }
    ];
    const ownedFrames = Array.isArray(DATA.ownedFrames) && DATA.ownedFrames.length ? DATA.ownedFrames : ["default"];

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

      bodyHTML = `
        ${notiHTML}
        ${chips}
        <div class="pt-card" id="ptCard">
          <div class="pt-toast" id="ptToast">✨ Sương mai lấp lánh</div>
          <div class="pt-head">
            <div class="pt-id">
              <div class="pt-ava" style="${fObj.css}">${initials}</div>
              <div>
                <div class="pt-nick">${esc(cur.nick)} <span style="font-size:11px;color:#38bdf8">✓</span></div>
                <div class="pt-meta">${esc(cur.city || "Toàn cầu")} · ${esc(cur.distance || "—")} · ${esc(cur.intent || "Kết nối")}</div>
              </div>
            </div>
            <div class="pt-days">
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
          <div class="pt-actions">
            <button class="pt-btn" id="ptSprinkle">✨ Tưới sương</button>
            <button class="pt-btn" id="ptRoadBtn">${showRoadmap ? "Thu gọn mốc" : "🌱 Lộ trình 3→500d"}</button>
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
          <div style="font-size:11px;color:#94a3b8;margin-top:8px">Gõ <code>/shop</code> trong khung chat để đổi Khung Ava, Bong Bóng Chat hoặc Bình Cứu Chuỗi.</div>
        </div>
      `;
    } else {
      stopRingtone();
      const pf = FRAMES[previewFrameKey] || FRAMES.default;
      const uNick = esc(DATA.userNick || "Bạn");
      bodyHTML = `
        ${notiHTML}
        <div class="pt-card">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
            <div class="pt-ava" style="width:48px;height:48px;${pf.css}">${uNick.slice(0, 2).toUpperCase()}</div>
            <div>
              <div class="pt-nick">${uNick} ${pf.badge}</div>
              <div class="pt-meta">Đang xem thử: ${esc(pf.label)}</div>
            </div>
          </div>
          <div class="pt-frames">
            ${Object.keys(FRAMES).map((k) => {
              const owned = ownedFrames.includes(k);
              return `<div class="pt-fcard ${previewFrameKey === k ? "on" : ""}" data-frame="${k}">
                <div style="font-size:18px">${FRAMES[k].badge}</div>
                <div style="font-weight:600;margin-top:3px">${esc(FRAMES[k].label)}</div>
                <div style="font-size:10.5px;color:${owned ? "#4ade80" : "#94a3b8"};margin-top:2px">${owned ? "✓ Đã sở hữu" : esc(FRAMES[k].price)}</div>
              </div>`;
            }).join("")}
          </div>
        </div>
      `;
    }

    const showTabs = activeTab !== "vcall";
    const rightPill = activeTab === "vcall"
      ? `📹 Video Call`
      : `💧 ${dewPoints} · ${esc(DATA.season || "Mùa Thu")}`;
    const footLeft = activeTab === "vcall"
      ? "Khóa xác nhận video 2 phía · Không lộ số thật"
      : "Trạng thái đồng bộ trực tiếp từ hệ thống";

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
            <button class="pt-tab ${activeTab === "frames" ? "on" : ""}" data-tab="frames">🖼️ Khung Ava</button>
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
    root.querySelectorAll("[data-frame]").forEach((b) => {
      b.onclick = () => { previewFrameKey = b.getAttribute("data-frame"); render(); };
    });

    const sp = document.getElementById("ptSprinkle");
    if (sp) {
      sp.onclick = () => {
        const c = document.getElementById("ptCard");
        const t = document.getElementById("ptToast");
        if (c) { c.classList.remove("pt-burst"); void c.offsetWidth; c.classList.add("pt-burst"); }
        if (t) { t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1400); }
      };
    }
    const rb = document.getElementById("ptRoadBtn");
    if (rb) {
      rb.onclick = () => { showRoadmap = !showRoadmap; render(); };
    }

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
        const btnMic = document.getElementById("vcBtnMic");
        if (btnMic) btnMic.onclick = () => { vcMicMuted = !vcMicMuted; render(); };
        const btnCam = document.getElementById("vcBtnCam");
        if (btnCam) btnCam.onclick = () => { vcSelfCamOff = !vcSelfCamOff; render(); };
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
