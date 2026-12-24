/* ==========================================================================
   VietMuse Final Article — Beyond the Colour
   Interactive modules:
     1. Bilingual VI/EN synced with VietMuse site preference
     2. 3-Step Hair Dye Mini-Game (Pick Target -> Mix with Comb -> Brush Hair + PNG)
     3. Scoped ibisPaint-style HSB Article Color Wheel (Ring + SV Square + Auto Contrast)
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* --------------------------------------------------------------------------
     1. BILINGUAL SYNC (connected to VietMuse's localStorage 'vietmuse-lang')
     -------------------------------------------------------------------------- */
  let lang = 'vi';
  try {
    const saved = localStorage.getItem('vietmuse-lang');
    if (saved === 'vi' || saved === 'en') lang = saved;
  } catch {}
  const tx = (vi, en) => (lang === 'vi' ? vi : en);

  const copy = {
    vi: {
      home: 'Trang chủ',
      discover: 'Khám phá',
      about: 'Về chúng tôi',
      back: 'VietMuse ↗',
      save: 'Lưu kết quả PNG ↓',
      readmore: 'Thông tin thêm',
      explore: 'Khám phá thêm mục Văn hóa ↗',
      salon: 'Thông tin salon: The Color Thief',
      salonplaceholder: 'Bổ sung địa chỉ hai chi nhánh · hotline · giờ hoạt động',
      changeHue: 'Đổi màu bài báo',
      backgroundHue: 'MÀU GIAO DIỆN BÀI VIẾT'
    },
    en: {
      home: 'Home',
      discover: 'Discover',
      about: 'About',
      back: 'VietMuse ↗',
      save: 'Save result PNG ↓',
      readmore: 'More information',
      explore: 'Explore more in Culture ↗',
      salon: 'Salon details: The Color Thief',
      salonplaceholder: 'Add both branch addresses · hotline · opening hours',
      changeHue: 'Change article hue',
      backgroundHue: 'ARTICLE COLOUR THEME'
    }
  };

  /* --------------------------------------------------------------------------
     2. SUBTRACTIVE HAIR DYE COLOR SCIENCE (RYB + Developer White + Black + CIELAB)
     -------------------------------------------------------------------------- */
  const DYE_TUBES = [
    { id: 'red',    vi: 'Đỏ',      en: 'Red',       hex: '#D02E34', rgb: [208, 46, 52],   ryb: [1.0, 0.0, 0.0] },
    { id: 'orange', vi: 'Cam',     en: 'Orange',    hex: '#E87428', rgb: [232, 116, 40],  ryb: [0.65, 0.65, 0.0] },
    { id: 'yellow', vi: 'Vàng',    en: 'Yellow',    hex: '#F2CA36', rgb: [242, 202, 54],  ryb: [0.0, 1.0, 0.0] },
    { id: 'green',  vi: 'Rêu',     en: 'Green',     hex: '#3A945C', rgb: [58, 148, 92],   ryb: [0.0, 0.62, 0.62] },
    { id: 'blue',   vi: 'Xanh',    en: 'Blue',      hex: '#266ABA', rgb: [38, 106, 186],  ryb: [0.0, 0.0, 1.0] },
    { id: 'violet', vi: 'Tím',     en: 'Violet',    hex: '#743EA6', rgb: [116, 62, 166],  ryb: [0.55, 0.0, 0.72] },
    { id: 'black',  vi: 'Đen',     en: 'Black',     hex: '#231D1D', rgb: [35, 29, 29],    ryb: [0.0, 0.0, 0.0] },
    { id: 'white',  vi: 'Kem trợ', en: 'Developer', hex: '#FAF5EE', rgb: [250, 245, 238], ryb: [0.0, 0.0, 0.0] }
  ];
  const TUBE_MAP = Object.fromEntries(DYE_TUBES.map(t => [t.id, t]));

  const SHADE_NAMES = [
    { rgb: [26, 21, 22],    vi: 'Đen tuyền',        en: 'Jet Black' },
    { rgb: [68, 44, 34],    vi: 'Nâu espresso',     en: 'Espresso Brown' },
    { rgb: [114, 72, 52],   vi: 'Nâu hạt dẻ',       en: 'Chestnut Brown' },
    { rgb: [180, 142, 114], vi: 'Nâu trà sữa',      en: 'Milk Tea Brown' },
    { rgb: [158, 45, 69],   vi: 'Đỏ rượu vang',     en: 'Wine Red' },
    { rgb: [204, 48, 52],   vi: 'Đỏ rực',           en: 'Crimson Red' },
    { rgb: [226, 118, 72],  vi: 'Cam đồng',         en: 'Copper Flame' },
    { rgb: [236, 152, 128], vi: 'Cam san hô',       en: 'Coral Peach' },
    { rgb: [232, 164, 160], vi: 'Hồng đào pastel',  en: 'Peach Pink' },
    { rgb: [242, 206, 78],  vi: 'Vàng mật ong',     en: 'Honey Gold' },
    { rgb: [238, 217, 139], vi: 'Vàng bơ',          en: 'Butter Blonde' },
    { rgb: [82, 123, 88],   vi: 'Xanh rêu khói',    en: 'Matte Olive' },
    { rgb: [56, 142, 92],   vi: 'Xanh ngọc lục',    en: 'Emerald Green' },
    { rgb: [58, 128, 138],  vi: 'Xanh cổ vịt',      en: 'Teal Mist' },
    { rgb: [42, 102, 178],  vi: 'Xanh cobalt',      en: 'Cobalt Blue' },
    { rgb: [93, 132, 168],  vi: 'Xanh khói',        en: 'Ash Blue' },
    { rgb: [122, 68, 166],  vi: 'Tím nho đậm',      en: 'Deep Plum' },
    { rgb: [168, 139, 196], vi: 'Tím oải hương',    en: 'Lavender Haze' },
    { rgb: [148, 134, 132], vi: 'Xám khói lạnh',    en: 'Smoky Ash' },
    { rgb: [244, 238, 230], vi: 'Kem trợ nhuộm',    en: 'Pure Developer' }
  ];

  function rgbToHex(rgb) {
    return '#' + rgb.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  }
  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    return [0, 2, 4].map(i => parseInt(clean.slice(i, i + 2), 16));
  }
  function cubicLerp(t) {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  }
  function rybToRgb(r, y, b) {
    const c000 = [250, 246, 238], c100 = [212, 46, 52], c010 = [244, 206, 54], c001 = [38, 106, 186];
    const c110 = [234, 116, 40],  c011 = [58, 148, 92], c101 = [116, 62, 166], c111 = [66, 44, 34];
    const cr = cubicLerp(r), cy = cubicLerp(y), cb = cubicLerp(b);
    return [0, 1, 2].map(i => {
      const c00 = c000[i] * (1 - cr) + c100[i] * cr;
      const c01 = c001[i] * (1 - cr) + c101[i] * cr;
      const c10 = c010[i] * (1 - cr) + c110[i] * cr;
      const c11 = c011[i] * (1 - cr) + c111[i] * cr;
      const c0 = c00 * (1 - cb) + c01 * cb;
      const c1 = c10 * (1 - cb) + c11 * cb;
      return c0 * (1 - cy) + c1 * cy;
    });
  }
  function mixPigmentCounts(counts) {
    const total = Object.values(counts).reduce((s, n) => s + n, 0);
    if (!total) return [245, 240, 232];
    let chromaVol = 0, r = 0, y = 0, b = 0;
    const blackVol = counts.black || 0;
    const whiteVol = counts.white || 0;
    for (const [id, amt] of Object.entries(counts)) {
      if (amt <= 0 || id === 'black' || id === 'white' || !TUBE_MAP[id]) continue;
      const tb = TUBE_MAP[id].ryb;
      r += tb[0] * amt; y += tb[1] * amt; b += tb[2] * amt;
      chromaVol += amt;
    }
    let rgb;
    if (chromaVol > 0) {
      const rm = r / chromaVol, ym = y / chromaVol, bm = b / chromaVol;
      const mx = Math.max(rm, ym, bm, 1e-6);
      const intensity = Math.min(1, mx * 1.35);
      const rgb1 = rybToRgb((rm / mx) * intensity, (ym / mx) * intensity, (bm / mx) * intensity);
      const rgb2 = rybToRgb(Math.min(1, rm * 1.8), Math.min(1, ym * 1.8), Math.min(1, bm * 1.8));
      rgb = [0, 1, 2].map(i => 0.45 * rgb1[i] + 0.55 * rgb2[i]);
    } else {
      rgb = [245, 240, 232];
    }
    const wRatio = whiteVol / total;
    if (wRatio > 0) {
      const wf = Math.pow(wRatio, 0.85);
      const cream = [250, 246, 240];
      rgb = rgb.map((c, i) => c * (1 - wf) + cream[i] * wf);
    }
    const kRatio = blackVol / total;
    if (kRatio > 0) {
      const kf = Math.min(0.92, Math.pow(kRatio, 0.72) * 1.05);
      const dark = [26, 21, 22];
      rgb = rgb.map((c, i) => c * (1 - kf) + dark[i] * kf);
    }
    return rgb.map(v => clamp(Math.round(v), 0, 255));
  }
  function rgbToLab(rgb) {
    const lin = v => {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    const r = lin(rgb[0]), g = lin(rgb[1]), b = lin(rgb[2]);
    const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
    const y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / 1.00000;
    const z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883;
    const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const fx = f(x), fy = f(y), fz = f(z);
    return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
  }
  function colorMatchPercent(rgb1, rgb2) {
    const [l1, a1, b1] = rgbToLab(rgb1);
    const [l2, a2, b2] = rgbToLab(rgb2);
    const de = Math.hypot(l1 - l2, a1 - a2, b1 - b2);
    return clamp(Math.round(100 * Math.exp(-de / 36)), 0, 100);
  }
  function nearestShadeName(rgb) {
    let best = SHADE_NAMES[0], bestDist = Infinity;
    const lab = rgbToLab(rgb);
    for (const s of SHADE_NAMES) {
      const sl = rgbToLab(s.rgb);
      const d = Math.hypot(lab[0] - sl[0], lab[1] - sl[1], lab[2] - sl[2]);
      if (d < bestDist) { bestDist = d; best = s; }
    }
    return best;
  }

  /* --------------------------------------------------------------------------
     3. REUSABLE INTERACTIVE DYE BOWL + COMB STIRRING ENGINE (Colormixing style)
     -------------------------------------------------------------------------- */
  function createDyeBowl(opts) {
    const stage = $(opts.stage);
    const canvas = $(opts.canvas);
    const ctx = canvas.getContext('2d');
    const combEl = $(opts.comb);
    const combTip = combEl.querySelector('.comb-dye-tip');
    const hintEl = $(opts.hint);
    const mixedPctEl = $(opts.mixedPct);
    const tubesEl = $(opts.tubes);
    const undoBtn = $(opts.undo);
    const halfBtn = $(opts.half);
    const clearBtn = $(opts.clear);
    const autoStirBtn = $(opts.autoStir);

    let drops = [];      // [{id, x, y, r, color, seed}]
    let swirls = [];     // [{x1, y1, x2, y2, color, width}]
    let mixedProgress = 0; // 0..1
    let mixedRgb = [245, 240, 232];
    let stirring = false;
    let lastPt = null;
    let autoAnimId = 0;
    let combPos = { x: 0.62, y: 0.44, angle: -24 };
    let dims = { w: 320, h: 240, cx: 160, cy: 120, r: 96 };

    function renderTubes() {
      const counts = getCounts();
      tubesEl.innerHTML = DYE_TUBES.map(t => {
        const c = counts[t.id] || 0;
        return `<button type="button" class="dye-tube" data-tube="${t.id}" style="--tube-color:${t.hex}">
          <span class="dye-tube-dot"></span>
          <span class="dye-tube-name">${tx(t.vi, t.en)}</span>
          <span class="dye-tube-count">${c ? '×' + c : ''}</span>
        </button>`;
      }).join('');
    }
    function getCounts() {
      const c = {};
      for (const d of drops) c[d.id] = (c[d.id] || 0) + 1;
      return c;
    }
    function updateCountsUI() {
      const counts = getCounts();
      $$('.dye-tube', tubesEl).forEach(btn => {
        const id = btn.dataset.tube;
        const n = counts[id] || 0;
        btn.querySelector('.dye-tube-count').textContent = n ? '×' + n : '';
        const t = TUBE_MAP[id];
        if (t) btn.querySelector('.dye-tube-name').textContent = tx(t.vi, t.en);
      });
    }
    function resize() {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dims = {
        w: rect.width,
        h: rect.height,
        cx: rect.width / 2,
        cy: rect.height / 2,
        r: Math.min(rect.width, rect.height) * 0.42
      };
      updateCombVisual();
      draw();
    }
    function updateCombVisual() {
      combEl.style.left = (combPos.x * 100) + '%';
      combEl.style.top = (combPos.y * 100) + '%';
      combEl.style.transform = `translate(-42%,-52%) rotate(${combPos.angle.toFixed(1)}deg)`;
      if (combTip) combTip.setAttribute('fill', drops.length ? rgbToHex(mixedRgb) : '#8b6e60');
    }
    function notify() {
      mixedPctEl.textContent = Math.round(mixedProgress * 100) + '%';
      if (hintEl) hintEl.style.opacity = drops.length && mixedProgress > 0.15 ? '0' : '1';
      if (typeof opts.onChange === 'function') {
        opts.onChange({
          drops: drops.length,
          mixed: mixedProgress,
          rgb: mixedRgb,
          hex: rgbToHex(mixedRgb),
          counts: getCounts()
        });
      }
    }
    function draw() {
      const { w, h, cx, cy, r } = dims;
      ctx.clearRect(0, 0, w, h);

      // Outer ceramic bowl rim & shadow
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy + 5, r + 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fill();

      const rimGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      rimGrad.addColorStop(0, '#f3ebe3');
      rimGrad.addColorStop(0.55, '#d5c6b9');
      rimGrad.addColorStop(1, '#9e8c7f');
      ctx.beginPath();
      ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
      ctx.fillStyle = rimGrad;
      ctx.fill();

      // Inner bowl well
      const wellGrad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.08, cx, cy, r);
      wellGrad.addColorStop(0, '#fcf8f3');
      wellGrad.addColorStop(0.75, '#ebe2d8');
      wellGrad.addColorStop(1, '#c9b9aa');
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = wellGrad;
      ctx.fill();

      // Clip interior for dye paint
      ctx.beginPath();
      ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
      ctx.clip();

      if (drops.length > 0) {
        // Blended cream base grows as you stir
        const baseAlpha = clamp(mixedProgress * 1.15, 0, 1);
        const spreadR = r * (0.46 + 0.49 * Math.min(1, drops.length / 4) * (0.55 + 0.45 * mixedProgress));
        if (baseAlpha > 0.02) {
          const blendGrad = ctx.createRadialGradient(cx - spreadR * 0.2, cy - spreadR * 0.2, spreadR * 0.05, cx, cy, spreadR);
          const bright = mixedRgb.map(v => Math.min(255, v + 22));
          const deep = mixedRgb.map(v => Math.max(0, v - 22));
          blendGrad.addColorStop(0, `rgba(${bright[0]},${bright[1]},${bright[2]},${baseAlpha})`);
          blendGrad.addColorStop(0.72, `rgba(${mixedRgb[0]},${mixedRgb[1]},${mixedRgb[2]},${baseAlpha})`);
          blendGrad.addColorStop(1, `rgba(${deep[0]},${deep[1]},${deep[2]},${baseAlpha * 0.94})`);
          ctx.beginPath();
          ctx.arc(cx, cy, spreadR, 0, Math.PI * 2);
          ctx.fillStyle = blendGrad;
          ctx.fill();
        }

        // Unmixed glossy pigment dollops fade smoothly into the blended cream
        const blobAlpha = clamp(1 - mixedProgress * 0.92, 0.04, 1);
        for (const d of drops) {
          const pull = mixedProgress * 0.72;
          const px = cx + (d.x * r) * (1 - pull);
          const py = cy + (d.y * r) * (1 - pull);
          const pr = r * d.r * (1 + mixedProgress * 0.32);
          const col = TUBE_MAP[d.id].rgb;
          const cur = [0, 1, 2].map(i => Math.round(col[i] * (1 - mixedProgress * 0.75) + mixedRgb[i] * (mixedProgress * 0.75)));
          const g = ctx.createRadialGradient(px - pr * 0.28, py - pr * 0.28, pr * 0.08, px, py, pr);
          g.addColorStop(0, `rgba(${Math.min(255, cur[0] + 34)},${Math.min(255, cur[1] + 34)},${Math.min(255, cur[2] + 34)},${blobAlpha})`);
          g.addColorStop(0.65, `rgba(${cur[0]},${cur[1]},${cur[2]},${blobAlpha})`);
          g.addColorStop(1, `rgba(${Math.max(0, cur[0] - 24)},${Math.max(0, cur[1] - 24)},${Math.max(0, cur[2] - 24)},${blobAlpha * 0.9})`);
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }

        // Comb swirl ribbons (marbling trails as comb moves through the dye)
        const swirlFade = clamp(1 - Math.max(0, mixedProgress - 0.65) * 2.1, 0.16, 0.85);
        ctx.lineCap = 'round';
        for (let i = 0; i < swirls.length; i++) {
          const s = swirls[i];
          const age = (i + 1) / swirls.length;
          ctx.beginPath();
          ctx.moveTo(cx + s.x1 * r, cy + s.y1 * r);
          ctx.lineTo(cx + s.x2 * r, cy + s.y2 * r);
          ctx.strokeStyle = `rgba(${s.rgb[0]},${s.rgb[1]},${s.rgb[2]},${(age * swirlFade).toFixed(2)})`;
          ctx.lineWidth = s.width;
          ctx.stroke();
        }

        // Glossy cream highlight arc across top-left of dye surface
        ctx.beginPath();
        ctx.arc(cx - r * 0.12, cy - r * 0.12, r * 0.62, Math.PI * 1.12, Math.PI * 1.55);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Inner rim vignette for 3D bowl depth
      const innerShadow = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
      innerShadow.addColorStop(0, 'rgba(0,0,0,0)');
      innerShadow.addColorStop(1, 'rgba(35,22,16,0.22)');
      ctx.fillStyle = innerShadow;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    function recomputeColor(dropImpact = true) {
      mixedRgb = mixPigmentCounts(getCounts());
      if (dropImpact) {
        mixedProgress = drops.length <= 1 ? (drops.length === 1 ? 0.35 : 0) : Math.max(0.06, mixedProgress * 0.42);
      }
      updateCountsUI();
      updateCombVisual();
      draw();
      notify();
    }

    function addDrop(id) {
      if (!TUBE_MAP[id] || drops.length >= 12) return;
      stopAutoStir();
      const angle = (drops.length * 2.39996) + (Math.random() * 0.35);
      const dist = drops.length === 0 ? 0.08 : 0.24 + (drops.length % 3) * 0.14;
      drops.push({
        id,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        r: 0.23 + Math.random() * 0.05
      });
      recomputeColor(true);
    }

    function undoDrop() {
      if (!drops.length) return;
      stopAutoStir();
      drops.pop();
      if (!drops.length) { swirls = []; mixedProgress = 0; }
      recomputeColor(true);
    }

    function tossHalf() {
      if (drops.length <= 1) return;
      stopAutoStir();
      const keep = Math.max(1, Math.ceil(drops.length / 2));
      drops = drops.slice(0, keep);
      recomputeColor(true);
    }

    function clearBowl() {
      stopAutoStir();
      drops = [];
      swirls = [];
      mixedProgress = 0;
      mixedRgb = [245, 240, 232];
      updateCountsUI();
      updateCombVisual();
      draw();
      notify();
    }

    function stirStep(nx, ny, prevNx, prevNy) {
      if (!drops.length) return;
      const dist = Math.hypot(nx - prevNx, ny - prevNy);
      if (dist < 0.005) return;
      mixedProgress = clamp(mixedProgress + dist * 0.16, 0, 1);

      // Push comb swirl ribbons using colors from drops + current blend
      const sampleDrop = drops[Math.floor(Math.random() * drops.length)];
      const rawRgb = TUBE_MAP[sampleDrop.id].rgb;
      const blendAmt = clamp(mixedProgress * 0.85, 0.15, 0.92);
      const streakRgb = [0, 1, 2].map(i => Math.round(rawRgb[i] * (1 - blendAmt) + mixedRgb[i] * blendAmt));
      // Three comb-teeth parallel strokes
      const dx = nx - prevNx, dy = ny - prevNy;
      const len = Math.hypot(dx, dy) || 1;
      const perpX = (-dy / len) * 0.045, perpY = (dx / len) * 0.045;
      for (let t = -1; t <= 1; t++) {
        swirls.push({
          x1: prevNx + perpX * t,
          y1: prevNy + perpY * t,
          x2: nx + perpX * t,
          y2: ny + perpY * t,
          rgb: streakRgb,
          width: 4.5 + (t === 0 ? 2 : 0)
        });
      }
      if (swirls.length > 96) swirls.splice(0, swirls.length - 96);

      // Gently rotate comb toward movement vector
      const targetAngle = clamp((dx * 160), -42, 42) - 18;
      combPos.angle = combPos.angle * 0.72 + targetAngle * 0.28;
      updateCombVisual();
      draw();
      notify();
    }

    function pointerToNorm(e) {
      const rect = stage.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const nx = (px - dims.cx) / dims.r;
      const ny = (py - dims.cy) / dims.r;
      const mag = Math.hypot(nx, ny);
      const clampedMag = Math.min(0.84, mag);
      const scale = mag > 0 ? clampedMag / mag : 0;
      const cnx = nx * scale, cny = ny * scale;
      combPos.x = (dims.cx + cnx * dims.r) / dims.w;
      combPos.y = (dims.cy + cny * dims.r) / dims.h;
      return { nx: cnx, ny: cny };
    }

    function stopAutoStir() {
      if (autoAnimId) { cancelAnimationFrame(autoAnimId); autoAnimId = 0; }
    }

    function autoStir() {
      if (!drops.length) {
        addDrop('red');
        addDrop('yellow');
      }
      stopAutoStir();
      const start = performance.now();
      const duration = 1450;
      let prev = null;
      function frame(now) {
        const p = clamp((now - start) / duration, 0, 1);
        const theta = p * Math.PI * 5.5;
        const rad = 0.56 * Math.sin(p * Math.PI * 0.85 + 0.25);
        const nx = Math.cos(theta) * rad;
        const ny = Math.sin(theta * 1.15) * rad * 0.85;
        combPos.x = (dims.cx + nx * dims.r) / dims.w;
        combPos.y = (dims.cy + ny * dims.r) / dims.h;
        if (prev) stirStep(nx, ny, prev.nx, prev.ny);
        prev = { nx, ny };
        if (p < 1) {
          autoAnimId = requestAnimationFrame(frame);
        } else {
          mixedProgress = 1;
          updateCombVisual();
          draw();
          notify();
          autoAnimId = 0;
        }
      }
      autoAnimId = requestAnimationFrame(frame);
    }

    tubesEl.addEventListener('click', e => {
      const btn = e.target.closest('[data-tube]');
      if (btn) addDrop(btn.dataset.tube);
    });
    stage.addEventListener('pointerdown', e => {
      stopAutoStir();
      stirring = true;
      stage.classList.add('is-stirring');
      stage.setPointerCapture(e.pointerId);
      lastPt = pointerToNorm(e);
      updateCombVisual();
    });
    stage.addEventListener('pointermove', e => {
      if (!stirring) return;
      const pt = pointerToNorm(e);
      if (lastPt) stirStep(pt.nx, pt.ny, lastPt.nx, lastPt.ny);
      lastPt = pt;
    });
    const endStir = () => { stirring = false; lastPt = null; stage.classList.remove('is-stirring'); };
    stage.addEventListener('pointerup', endStir);
    stage.addEventListener('pointercancel', endStir);

    undoBtn.addEventListener('click', undoDrop);
    halfBtn.addEventListener('click', tossHalf);
    clearBtn.addEventListener('click', clearBowl);
    autoStirBtn.addEventListener('click', autoStir);

    renderTubes();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
    else window.addEventListener('resize', resize);
    requestAnimationFrame(resize);

    return {
      getState: () => ({ drops: drops.length, mixed: mixedProgress, rgb: mixedRgb, hex: rgbToHex(mixedRgb) }),
      refreshLang: () => { updateCountsUI(); notify(); },
      clear: clearBowl,
      autoStir
    };
  }

  /* --------------------------------------------------------------------------
     7. INTERACTIVE 02 — 3-STEP HAIR DYE MINI-GAME
        Step 1: Pick Target -> Step 2: Mix Dye with Comb -> Step 3: Brush on Hair
     -------------------------------------------------------------------------- */
  let targetHex = '#9E2D45';
  let targetNameVi = 'Đỏ rượu vang';
  let targetNameEn = 'Wine Red';
  let lastMatchScore = null;
  let hairHasPaint = false;

  const gameMixer = createDyeBowl({
    stage: '#game-bowl-stage',
    canvas: '#game-bowl-canvas',
    comb: '#game-comb-cursor',
    hint: '#game-bowl-hint',
    mixedPct: '#game-mixed-pct',
    tubes: '#game-tubes',
    undo: '#game-undo',
    half: '#game-half',
    clear: '#game-clear',
    autoStir: '#game-auto-stir',
    onChange: updateGameReadout
  });

  function updateGameReadout(state = gameMixer.getState()) {
    $('#target-swatch').style.background = targetHex;
    $('#target-color-label').textContent = tx(targetNameVi, targetNameEn);
    $('#your-mix-swatch').style.background = state.drops ? state.hex : '#40342e';
    const hairBrushTip = $('#hair-brush-cursor .comb-dye-tip');
    if (hairBrushTip) hairBrushTip.setAttribute('fill', state.drops ? state.hex : targetHex);

    if (!state.drops) {
      lastMatchScore = null;
      $('#your-mix-label').textContent = tx('Chưa pha', 'Not mixed');
      $('#game-match-pct').textContent = '—';
      $('#game-feedback').textContent = tx(
        'Chạm các tuýp màu để pha thuốc sao cho gần màu mục tiêu nhất.',
        'Tap dye tubes to mix a formula as close as possible to your target shade.'
      );
      return;
    }

    const shade = nearestShadeName(state.rgb);
    $('#your-mix-label').textContent = tx(shade.vi, shade.en);
    const score = colorMatchPercent(state.rgb, hexToRgb(targetHex));
    lastMatchScore = score;
    $('#game-match-pct').textContent = score + '%';

    if (state.mixed < 0.4) {
      $('#game-feedback').textContent = tx(
        `Màu tạm tính: ${state.hex} (giống ~${score}%). Hãy kéo lược khuấy đều hơn rồi quệt lên tóc ở bước 3!`,
        `Preview: ${state.hex} (~${score}% match). Stir more with the comb, then brush it onto the hair in Step 3!`
      );
    } else if (score >= 88) {
      $('#game-feedback').textContent = tx(
        `Chuẩn tay nghề Colorist (${score}% · ${state.hex})! Giờ cầm lược quệt thẳng lên mái tóc bên phải nào.`,
        `Pro Colorist accuracy (${score}% · ${state.hex})! Now brush your dye directly onto the hair.`
      );
    } else if (score >= 70) {
      $('#game-feedback').textContent = tx(
        `Rất gần tông mục tiêu (${score}% · ${state.hex})! Bạn có thể tinh chỉnh thêm giọt màu hoặc quệt luôn lên tóc.`,
        `Close to the target (${score}% · ${state.hex})! Fine-tune with another drop or brush it right onto the hair.`
      );
    } else {
      $('#game-feedback').textContent = tx(
        `Độ giống ${score}% (${state.hex}) — ra một sắc riêng khá thú vị! Bạn vẫn có thể quệt màu này lên tóc hoặc thêm giọt điều chỉnh.`,
        `${score}% match (${state.hex}) — a unique shade of your own! Brush it onto the hair anyway or adjust your drops.`
      );
    }
  }

  $$('.color-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.color-choice').forEach(b => b.classList.toggle('active', b === btn));
      targetHex = btn.dataset.target;
      targetNameVi = btn.dataset.nameVi || targetHex;
      targetNameEn = btn.dataset.nameEn || targetHex;
      $('#game-custom-target').value = targetHex;
      updateGameReadout();
    });
  });

  $('#game-custom-target').addEventListener('input', e => {
    $$('.color-choice').forEach(b => b.classList.remove('active'));
    targetHex = e.target.value.toUpperCase();
    targetNameVi = 'Màu tự chọn · ' + targetHex;
    targetNameEn = 'Custom · ' + targetHex;
    updateGameReadout();
  });

  /* --- Step 3: Interactive Hair Brush Painting Canvas --- */
  const hairStage = $('#hair-paint-stage');
  const hairCanvas = $('#hair-paint-canvas');
  const hctx = hairCanvas.getContext('2d');
  const hairBrushCursor = $('#hair-brush-cursor');
  const W = 440, H = 460;

  // Offscreen dye layer stores only the brushed dye strokes (clipped to hair)
  const dyeLayer = document.createElement('canvas');
  dyeLayer.width = W;
  dyeLayer.height = H;
  const dctx = dyeLayer.getContext('2d');

  // Offscreen hair silhouette helper
  function traceHairBackPath(c) {
    c.beginPath();
    c.moveTo(86, 210);
    c.bezierCurveTo(48, 102, 108, 22, 220, 22);
    c.bezierCurveTo(332, 22, 392, 104, 354, 214);
    c.bezierCurveTo(372, 294, 384, 366, 368, 424);
    c.quadraticCurveTo(220, 456, 72, 424);
    c.bezierCurveTo(56, 366, 68, 294, 86, 210);
    c.closePath();
  }
  function traceBangsPath(c) {
    c.beginPath();
    c.moveTo(118, 178);
    c.bezierCurveTo(126, 98, 166, 60, 220, 60);
    c.bezierCurveTo(274, 60, 314, 98, 322, 178);
    c.bezierCurveTo(298, 140, 272, 114, 244, 110);
    c.bezierCurveTo(234, 134, 222, 148, 206, 152);
    c.bezierCurveTo(192, 134, 184, 118, 178, 110);
    c.bezierCurveTo(154, 118, 136, 142, 118, 178);
    c.closePath();
  }
  function traceHairClip(c) {
    traceHairBackPath(c);
  }

  function renderPortrait(targetCtx = hctx, width = W, height = H) {
    const sx = width / W, sy = height / H;
    targetCtx.save();
    targetCtx.scale(sx, sy);

    // Warm editorial studio backdrop
    const bg = targetCtx.createRadialGradient(220, 170, 30, 220, 220, 310);
    bg.addColorStop(0, '#f4ebe1');
    bg.addColorStop(1, '#dfd0c2');
    targetCtx.fillStyle = bg;
    targetCtx.fillRect(0, 0, W, H);

    // Subtle editorial halo ring behind portrait
    targetCtx.beginPath();
    targetCtx.arc(220, 200, 168, 0, Math.PI * 2);
    targetCtx.strokeStyle = 'rgba(129,53,39,0.14)';
    targetCtx.lineWidth = 1.5;
    targetCtx.stroke();

    // 1. Hair base (natural dark-brown/lightened base so dyed colors stay dimensional)
    targetCtx.save();
    traceHairClip(targetCtx);
    targetCtx.clip();

    const baseHair = targetCtx.createLinearGradient(70, 20, 370, 430);
    baseHair.addColorStop(0, '#2c2224');
    baseHair.addColorStop(0.32, '#453536');
    baseHair.addColorStop(0.55, '#594646');
    baseHair.addColorStop(0.78, '#36292b');
    baseHair.addColorStop(1, '#231b1d');
    targetCtx.fillStyle = baseHair;
    targetCtx.fillRect(0, 0, W, H);

    // 2. User-brushed hair dye layer
    targetCtx.drawImage(dyeLayer, 0, 0);

    // 3. Dimensional strand shading + glossy sheen on top of dye!
    // Dark depth folds (multiply)
    targetCtx.globalCompositeOperation = 'multiply';
    const depthGrad = targetCtx.createLinearGradient(65, 220, 375, 220);
    depthGrad.addColorStop(0, 'rgba(42,28,28,0.58)');
    depthGrad.addColorStop(0.24, 'rgba(255,255,255,0.92)');
    depthGrad.addColorStop(0.5, 'rgba(120,100,100,0.45)');
    depthGrad.addColorStop(0.76, 'rgba(255,255,255,0.92)');
    depthGrad.addColorStop(1, 'rgba(42,28,28,0.62)');
    targetCtx.fillStyle = depthGrad;
    targetCtx.fillRect(0, 0, W, H);

    // Individual flowing hair strand lines
    targetCtx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 24; i++) {
      const t = i / 23;
      const xTop = 95 + t * 250;
      const xBot = 74 + t * 292;
      targetCtx.beginPath();
      targetCtx.moveTo(xTop, 32);
      targetCtx.bezierCurveTo(
        xTop + (t < 0.5 ? -26 : 26), 160,
        xBot + (t < 0.5 ? -18 : 18), 310,
        xBot, 444
      );
      targetCtx.strokeStyle = i % 3 === 0 ? 'rgba(255,244,232,0.14)' : 'rgba(22,14,14,0.18)';
      targetCtx.lineWidth = i % 3 === 0 ? 2 : 1.5;
      targetCtx.stroke();
    }

    // Crown gloss sheen ribbon
    const gloss = targetCtx.createLinearGradient(110, 88, 330, 128);
    gloss.addColorStop(0, 'rgba(255,255,255,0)');
    gloss.addColorStop(0.28, 'rgba(255,248,240,0.28)');
    gloss.addColorStop(0.5, 'rgba(255,248,240,0.08)');
    gloss.addColorStop(0.74, 'rgba(255,248,240,0.26)');
    gloss.addColorStop(1, 'rgba(255,255,255,0)');
    targetCtx.fillStyle = gloss;
    targetCtx.beginPath();
    targetCtx.ellipse(220, 110, 130, 26, 0, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();

    // 4. Neck, shoulders & editorial collar (painted cleanly OVER back hair)
    targetCtx.fillStyle = '#cf9980';
    targetCtx.beginPath();
    targetCtx.moveTo(182, 315);
    targetCtx.lineTo(258, 315);
    targetCtx.lineTo(266, 385);
    targetCtx.lineTo(174, 385);
    targetCtx.closePath();
    targetCtx.fill();

    // Neck shadow
    targetCtx.fillStyle = 'rgba(116,68,52,0.22)';
    targetCtx.beginPath();
    targetCtx.ellipse(220, 332, 38, 16, 0, 0, Math.PI * 2);
    targetCtx.fill();

    // Shoulders & minimalist top
    targetCtx.fillStyle = '#2c2220';
    targetCtx.beginPath();
    targetCtx.moveTo(106, 460);
    targetCtx.quadraticCurveTo(132, 376, 184, 374);
    targetCtx.quadraticCurveTo(220, 398, 256, 374);
    targetCtx.quadraticCurveTo(308, 376, 334, 460);
    targetCtx.closePath();
    targetCtx.fill();

    // 5. Face silhouette (never touched by hair dye!)
    const skin = targetCtx.createLinearGradient(140, 110, 300, 340);
    skin.addColorStop(0, '#e5b89f');
    skin.addColorStop(0.55, '#d8a388');
    skin.addColorStop(1, '#c58c73');
    targetCtx.fillStyle = skin;
    targetCtx.beginPath();
    targetCtx.moveTo(136, 174);
    targetCtx.bezierCurveTo(132, 102, 170, 82, 220, 82);
    targetCtx.bezierCurveTo(270, 82, 308, 102, 304, 174);
    targetCtx.bezierCurveTo(302, 248, 272, 330, 220, 334);
    targetCtx.bezierCurveTo(168, 330, 138, 248, 136, 174);
    targetCtx.closePath();
    targetCtx.fill();

    // Minimalist editorial facial features
    targetCtx.lineCap = 'round';
    targetCtx.lineJoin = 'round';
    // Brows
    targetCtx.strokeStyle = '#5c3c32';
    targetCtx.lineWidth = 3.2;
    targetCtx.beginPath();
    targetCtx.moveTo(164, 195); targetCtx.quadraticCurveTo(182, 188, 199, 194);
    targetCtx.moveTo(241, 194); targetCtx.quadraticCurveTo(258, 188, 276, 195);
    targetCtx.stroke();
    // Eyes
    targetCtx.strokeStyle = '#3b2421';
    targetCtx.lineWidth = 3.6;
    targetCtx.beginPath();
    targetCtx.moveTo(168, 214); targetCtx.quadraticCurveTo(184, 223, 200, 213);
    targetCtx.moveTo(240, 213); targetCtx.quadraticCurveTo(256, 223, 272, 214);
    targetCtx.stroke();
    // Soft blush
    targetCtx.fillStyle = 'rgba(204,114,104,0.18)';
    targetCtx.beginPath(); targetCtx.ellipse(174, 244, 18, 10, 0, 0, Math.PI * 2); targetCtx.fill();
    targetCtx.beginPath(); targetCtx.ellipse(266, 244, 18, 10, 0, 0, Math.PI * 2); targetCtx.fill();
    // Nose
    targetCtx.strokeStyle = '#a56e5c';
    targetCtx.lineWidth = 2.6;
    targetCtx.beginPath();
    targetCtx.moveTo(220, 214); targetCtx.quadraticCurveTo(212, 244, 224, 248);
    targetCtx.stroke();
    // Lips
    targetCtx.strokeStyle = '#99524c';
    targetCtx.lineWidth = 4;
    targetCtx.beginPath();
    targetCtx.moveTo(196, 280); targetCtx.quadraticCurveTo(220, 293, 244, 280);
    targetCtx.stroke();

    // 6. Front Curtain Bangs (clipped so front hair ALSO reflects the brushed dye!)
    targetCtx.save();
    traceBangsPath(targetCtx);
    targetCtx.clip();
    targetCtx.fillStyle = baseHair;
    targetCtx.fillRect(0, 0, W, H);
    targetCtx.drawImage(dyeLayer, 0, 0);
    // Subtle bangs strand highlights
    targetCtx.strokeStyle = 'rgba(255,244,232,0.18)';
    targetCtx.lineWidth = 1.8;
    for (let i = 0; i < 8; i++) {
      const bx = 135 + i * 24;
      targetCtx.beginPath();
      targetCtx.moveTo(220, 56);
      targetCtx.quadraticCurveTo(bx, 110, bx + (i < 4 ? -12 : 12), 182);
      targetCtx.stroke();
    }
    targetCtx.restore();

    targetCtx.restore();
  }

  function resizeHairCanvas() {
    const rect = hairStage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    hairCanvas.width = Math.round(rect.width * dpr);
    hairCanvas.height = Math.round(rect.height * dpr);
    hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderPortrait(hctx, rect.width, rect.height);
  }

  function activeBrushColor() {
    const state = gameMixer.getState();
    return state.drops ? state.hex : null;
  }

  let paintingHair = false;
  let lastHairPt = null;

  function paintDyeStroke(x1, y1, x2, y2, hex) {
    dctx.save();
    traceHairClip(dctx);
    dctx.clip();
    dctx.lineCap = 'round';
    dctx.lineJoin = 'round';
    // Soft feathered brush + crisp comb teeth streaks
    dctx.strokeStyle = hex;
    dctx.globalAlpha = 0.42;
    dctx.lineWidth = 42;
    dctx.beginPath();
    dctx.moveTo(x1, y1);
    dctx.lineTo(x2, y2);
    dctx.stroke();

    dctx.globalAlpha = 0.65;
    dctx.lineWidth = 18;
    dctx.beginPath();
    dctx.moveTo(x1, y1);
    dctx.lineTo(x2, y2);
    dctx.stroke();
    dctx.restore();

    hairHasPaint = true;
    $('#hair-paint-hint').style.opacity = '0';
    $('#game-color-label').textContent = hex;
    const rect = hairStage.getBoundingClientRect();
    renderPortrait(hctx, rect.width, rect.height);
  }

  function hairPointerCoords(e) {
    const rect = hairStage.getBoundingClientRect();
    const rx = e.clientX - rect.left;
    const ry = e.clientY - rect.top;
    hairBrushCursor.style.left = (rx / rect.width * 100) + '%';
    hairBrushCursor.style.top = (ry / rect.height * 100) + '%';
    return { x: (rx / rect.width) * W, y: (ry / rect.height) * H };
  }

  hairStage.addEventListener('pointerdown', e => {
    const hex = activeBrushColor();
    if (!hex) {
      $('#game-feedback').textContent = tx(
        'Hãy nhỏ ít nhất 1 giọt màu và khuấy ở Bước 2 trước khi quệt lên tóc nhé!',
        'Add at least 1 dye drop in Step 2 before brushing onto the hair!'
      );
      return;
    }
    paintingHair = true;
    hairStage.classList.add('is-painting');
    hairStage.setPointerCapture(e.pointerId);
    const pt = hairPointerCoords(e);
    paintDyeStroke(pt.x, pt.y, pt.x + 0.5, pt.y + 0.5, hex);
    lastHairPt = pt;
  });
  hairStage.addEventListener('pointermove', e => {
    const pt = hairPointerCoords(e);
    if (!paintingHair) return;
    const hex = activeBrushColor();
    if (hex && lastHairPt) paintDyeStroke(lastHairPt.x, lastHairPt.y, pt.x, pt.y, hex);
    lastHairPt = pt;
  });
  const endHairPaint = () => {
    paintingHair = false;
    lastHairPt = null;
    hairStage.classList.remove('is-painting');
  };
  hairStage.addEventListener('pointerup', endHairPaint);
  hairStage.addEventListener('pointercancel', endHairPaint);

  // One-tap animated full-head sweep ("Quệt phủ đều")
  $('#apply-hair').addEventListener('click', () => {
    const state = gameMixer.getState();
    if (!state.drops) {
      $('#game-feedback').textContent = tx(
        'Hãy chọn tuýp màu và pha thuốc ở Bước 2 trước nhé!',
        'Mix a hair dye in Step 2 first!'
      );
      return;
    }
    const hex = state.hex;
    const start = performance.now();
    const duration = 520;
    function sweep(now) {
      const p = clamp((now - start) / duration, 0, 1);
      const y = 30 + p * 410;
      dctx.save();
      traceHairClip(dctx);
      dctx.clip();
      dctx.fillStyle = hex;
      dctx.globalAlpha = 0.88;
      dctx.fillRect(40, y - 34, 360, 48);
      dctx.restore();
      const rect = hairStage.getBoundingClientRect();
      renderPortrait(hctx, rect.width, rect.height);
      if (p < 1) {
        requestAnimationFrame(sweep);
      } else {
        hairHasPaint = true;
        $('#hair-paint-hint').style.opacity = '0';
        $('#game-color-label').textContent = hex;
        $('#game-feedback').textContent = tx(
          `Đã quệt đều màu ${hex} lên tóc! Bạn có thể pha thêm màu khác để gẩy highlight hoặc tải ảnh PNG.`,
          `Brushed ${hex} across the hair! Mix another shade for highlights or save your PNG.`
        );
      }
    }
    requestAnimationFrame(sweep);
  });

  // Reset hair back to natural base
  $('#wash-hair').addEventListener('click', () => {
    dctx.clearRect(0, 0, W, H);
    hairHasPaint = false;
    $('#hair-paint-hint').style.opacity = '1';
    $('#game-color-label').textContent = tx('CHƯA NHUỘM', 'NOT DYED YET');
    const rect = hairStage.getBoundingClientRect();
    renderPortrait(hctx, rect.width, rect.height);
  });

  // Save crisp PNG souvenir card
  $('#save-hair').addEventListener('click', () => {
    if (!hairHasPaint) {
      $('#game-feedback').textContent = tx(
        'Hãy quệt màu lên tóc trước khi lưu ảnh nhé.',
        'Brush your colour onto the hair before saving.'
      );
      return;
    }
    const state = gameMixer.getState();
    const out = document.createElement('canvas');
    out.width = 880;
    out.height = 1040;
    const oc = out.getContext('2d');
    oc.fillStyle = '#f2e7dc';
    oc.fillRect(0, 0, out.width, out.height);
    renderPortrait(oc, 880, 920);

    // Editorial footer strip on exported PNG
    oc.fillStyle = '#241d1b';
    oc.fillRect(0, 920, 880, 120);
    // Target swatch
    oc.fillStyle = targetHex;
    oc.beginPath(); oc.arc(58, 980, 22, 0, Math.PI * 2); oc.fill();
    oc.strokeStyle = '#f5e8dd'; oc.lineWidth = 3; oc.stroke();
    // Mixed swatch
    oc.fillStyle = state.hex;
    oc.beginPath(); oc.arc(106, 980, 22, 0, Math.PI * 2); oc.fill();
    oc.stroke();

    oc.fillStyle = '#f8eee5';
    oc.font = 'bold 24px Georgia, serif';
    oc.fillText('VietMuse · The Color Thief', 150, 974);
    oc.fillStyle = '#d7bba5';
    oc.font = '18px Arial, sans-serif';
    const scoreTxt = lastMatchScore !== null ? ` · Match ${lastMatchScore}%` : '';
    oc.fillText(`Target ${targetHex}  |  Your Mix ${state.hex}${scoreTxt}`, 150, 1004);

    const a = document.createElement('a');
    a.download = 'vietmuse-the-color-thief.png';
    a.href = out.toDataURL('image/png');
    a.click();
  });

  if ('ResizeObserver' in window) new ResizeObserver(resizeHairCanvas).observe(hairStage);
  else window.addEventListener('resize', resizeHairCanvas);
  requestAnimationFrame(resizeHairCanvas);
  updateGameReadout();

  /* --------------------------------------------------------------------------
     8. ibisPaint-STYLE HSB COLOR WHEEL (Outer Hue Ring + Inner SV Square)
        Scoped strictly to this article with automatic WCAG text contrast
     -------------------------------------------------------------------------- */
  const hueToggle = $('#hue-toggle');
  const huePanel = $('#hue-panel');
  const hsbCanvas = $('#ibis-hsb-canvas');
  const ibisCtx = hsbCanvas.getContext('2d');
  let hsb = { h: 30, s: 3, b: 93 }; // Default VietMuse ivory #EEEAE6
  let dragMode = null; // 'ring' | 'square'

  const RING_OUTER = 98;
  const RING_INNER = 76;
  const SQ_HALF = 50; // Fits cleanly inside RING_INNER (50*sqrt(2) ≈ 70.7 < 76)
  const CENTER = 105;

  function hsbToRgb(h, s, v) {
    h = ((h % 360) + 360) % 360;
    s = clamp(s, 0, 100) / 100;
    v = clamp(v, 0, 100) / 100;
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }
  function relativeLuminance([r, g, b]) {
    const f = c => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function drawIbisWheel() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 210;
    if (hsbCanvas.width !== size * dpr) {
      hsbCanvas.width = size * dpr;
      hsbCanvas.height = size * dpr;
    }
    ibisCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ibisCtx.clearRect(0, 0, size, size);

    // 1. Outer Hue Ring (360 crisp angular segments)
    for (let deg = 0; deg < 360; deg++) {
      const a0 = (deg - 0.8) * Math.PI / 180;
      const a1 = (deg + 1.1) * Math.PI / 180;
      ibisCtx.beginPath();
      ibisCtx.arc(CENTER, CENTER, RING_OUTER, a0, a1);
      ibisCtx.arc(CENTER, CENTER, RING_INNER, a1, a0, true);
      ibisCtx.closePath();
      ibisCtx.fillStyle = `hsl(${deg},100%,50%)`;
      ibisCtx.fill();
    }

    // 2. Inner Saturation-Brightness Square (exact ibisPaint layout)
    const sx = CENTER - SQ_HALF, sy = CENTER - SQ_HALF, sw = SQ_HALF * 2;
    ibisCtx.fillStyle = `hsl(${hsb.h},100%,50%)`;
    ibisCtx.fillRect(sx, sy, sw, sw);

    const whiteGrad = ibisCtx.createLinearGradient(sx, sy, sx + sw, sy);
    whiteGrad.addColorStop(0, 'rgba(255,255,255,1)');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ibisCtx.fillStyle = whiteGrad;
    ibisCtx.fillRect(sx, sy, sw, sw);

    const blackGrad = ibisCtx.createLinearGradient(sx, sy, sx, sy + sw);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, 'rgba(0,0,0,1)');
    ibisCtx.fillStyle = blackGrad;
    ibisCtx.fillRect(sx, sy, sw, sw);

    ibisCtx.strokeStyle = 'rgba(255,255,255,0.45)';
    ibisCtx.lineWidth = 1;
    ibisCtx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sw - 1);

    // 3. Hue Ring Handle
    const rad = hsb.h * Math.PI / 180;
    const midR = (RING_OUTER + RING_INNER) / 2;
    const hx = CENTER + Math.cos(rad) * midR;
    const hy = CENTER + Math.sin(rad) * midR;
    ibisCtx.beginPath();
    ibisCtx.arc(hx, hy, 8, 0, Math.PI * 2);
    ibisCtx.fillStyle = `hsl(${hsb.h},100%,50%)`;
    ibisCtx.fill();
    ibisCtx.strokeStyle = '#ffffff';
    ibisCtx.lineWidth = 2.5;
    ibisCtx.stroke();

    // 4. Inner Square SB Handle
    const qx = sx + (hsb.s / 100) * sw;
    const qy = sy + (1 - hsb.b / 100) * sw;
    ibisCtx.beginPath();
    ibisCtx.arc(qx, qy, 7, 0, Math.PI * 2);
    ibisCtx.strokeStyle = '#ffffff';
    ibisCtx.lineWidth = 2.5;
    ibisCtx.stroke();
    ibisCtx.beginPath();
    ibisCtx.arc(qx, qy, 8.5, 0, Math.PI * 2);
    ibisCtx.strokeStyle = 'rgba(0,0,0,0.65)';
    ibisCtx.lineWidth = 1;
    ibisCtx.stroke();
  }

  const articleMain = $('.vm-final-article');
  function applyArticleTheme(h, s, b) {
    hsb = { h: ((h % 360) + 360) % 360, s: clamp(s, 0, 100), b: clamp(b, 0, 100) };
    const isDefault = Math.round(hsb.h) === 30 && Math.round(hsb.s) <= 4 && Math.round(hsb.b) === 93;
    const rgb = isDefault ? [238, 234, 230] : hsbToRgb(hsb.h, hsb.s, hsb.b);
    const hex = rgbToHex(rgb);
    const lum = relativeLuminance(rgb);
    const dark = lum < 0.36;

    const st = articleMain ? articleMain.style : document.body.style;
    document.body.dataset.theme = dark ? 'dark' : 'light';
    st.setProperty('--fa-paper', hex);

    if (isDefault) {
      st.setProperty('--fa-paper-2', '#E6DDD3');
      st.setProperty('--fa-paper-card', '#F8F5F0');
      st.setProperty('--fa-ink', '#282522');
      st.setProperty('--fa-ink-strong', '#1F1A17');
      st.setProperty('--fa-muted', '#6F665E');
      st.setProperty('--fa-line', '#D7C7B8');
      st.setProperty('--fa-gold', '#D7B689');
      st.setProperty('--fa-accent', '#813527');
    } else if (dark) {
      const p2 = rgbToHex(hsbToRgb(hsb.h, clamp(hsb.s * 0.9, 6, 85), clamp(hsb.b + 7, 12, 34)));
      const card = rgbToHex(hsbToRgb(hsb.h, clamp(hsb.s * 0.85, 6, 80), clamp(hsb.b + 11, 16, 40)));
      const acc = rgbToHex(hsbToRgb(hsb.h, clamp(Math.max(hsb.s, 45), 45, 78), 84));
      st.setProperty('--fa-paper-2', p2);
      st.setProperty('--fa-paper-card', card);
      st.setProperty('--fa-ink', '#ebe2da');
      st.setProperty('--fa-ink-strong', '#fff8f2');
      st.setProperty('--fa-muted', '#c5b5a8');
      st.setProperty('--fa-line', 'rgba(255,244,234,0.18)');
      st.setProperty('--fa-gold', 'rgba(235,200,156,0.42)');
      st.setProperty('--fa-accent', acc);
    } else {
      const p2 = rgbToHex(hsbToRgb(hsb.h, clamp(hsb.s + 6, 0, 92), clamp(hsb.b - 5, 52, 94)));
      const card = rgbToHex(hsbToRgb(hsb.h, clamp(hsb.s * 0.5, 0, 70), clamp(hsb.b + 3, 74, 99)));
      const acc = rgbToHex(hsbToRgb(hsb.h, clamp(Math.max(hsb.s, 58), 58, 86), 46));
      st.setProperty('--fa-paper-2', p2);
      st.setProperty('--fa-paper-card', card);
      st.setProperty('--fa-ink', '#282522');
      st.setProperty('--fa-ink-strong', '#1F1A17');
      st.setProperty('--fa-muted', '#60554D');
      st.setProperty('--fa-line', 'rgba(40,34,31,0.16)');
      st.setProperty('--fa-gold', 'rgba(180,140,104,0.55)');
      st.setProperty('--fa-accent', hsb.s < 10 ? '#813527' : acc);
    }

    $('#hsb-preview-chip').style.background = hex;
    $('#hsb-value').textContent = `HSB ${Math.round(hsb.h)}° · ${Math.round(hsb.s)}% · ${Math.round(hsb.b)}%`;
    drawIbisWheel();
  }

  function handleWheelPointer(e, isStart) {
    const rect = hsbCanvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 210;
    const y = ((e.clientY - rect.top) / rect.height) * 210;
    const dx = x - CENTER, dy = y - CENTER;
    const dist = Math.hypot(dx, dy);
    if (isStart) {
      dragMode = dist >= RING_INNER - 4 ? 'ring' : 'square';
    }
    if (dragMode === 'ring') {
      const angle = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
      applyArticleTheme(angle, hsb.s, hsb.b);
    } else if (dragMode === 'square') {
      const s = clamp(((x - (CENTER - SQ_HALF)) / (SQ_HALF * 2)) * 100, 0, 100);
      const b = clamp((1 - (y - (CENTER - SQ_HALF)) / (SQ_HALF * 2)) * 100, 0, 100);
      applyArticleTheme(hsb.h, s, b);
    }
  }

  hueToggle.addEventListener('click', () => {
    const open = hueToggle.getAttribute('aria-expanded') === 'true';
    hueToggle.setAttribute('aria-expanded', String(!open));
    huePanel.hidden = open;
    if (!open) drawIbisWheel();
  });
  hsbCanvas.addEventListener('pointerdown', e => {
    hsbCanvas.setPointerCapture(e.pointerId);
    handleWheelPointer(e, true);
  });
  hsbCanvas.addEventListener('pointermove', e => {
    if (dragMode) handleWheelPointer(e, false);
  });
  const endWheel = () => { dragMode = null; };
  hsbCanvas.addEventListener('pointerup', endWheel);
  hsbCanvas.addEventListener('pointercancel', endWheel);

  $('#hue-reset').addEventListener('click', () => applyArticleTheme(30, 3, 93));
  $$('[data-hsb]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [h, s, b] = btn.dataset.hsb.split(',').map(Number);
      applyArticleTheme(h, s, b);
    });
  });

  /* --------------------------------------------------------------------------
     9. READER POLL (Live Supabase community votes + graceful local fallback)
     -------------------------------------------------------------------------- */
  const POLL_SLUG = 'the-color-thief-first-dye';
  const POLL_STATE_KEY = 'vietmuse-final-article-poll-v3';
  const POLL_VOTER_KEY = 'vietmuse-final-article-voter-v1';

  let pollState = { votes: [0, 0, 0, 0], choice: null };
  let pollMode = 'loading'; // 'loading' | 'live' | 'local'
  let pollSaving = false;

  try {
    const saved = JSON.parse(localStorage.getItem(POLL_STATE_KEY) || 'null');
    if (saved && Array.isArray(saved.votes) && saved.votes.length === 4) {
      pollState = {
        votes: saved.votes.map(n => Math.max(0, Number(n) || 0)),
        choice: typeof saved.choice === 'number' ? saved.choice : null
      };
    }
  } catch {}

  function getPollVoterKey() {
    try {
      let existing = localStorage.getItem(POLL_VOTER_KEY);
      if (existing && existing.length >= 8) return existing;
      const fresh = 'vm-' + (
        window.crypto?.randomUUID
          ? window.crypto.randomUUID()
          : (Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12))
      );
      localStorage.setItem(POLL_VOTER_KEY, fresh);
      return fresh;
    } catch {
      return 'vm-session-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    }
  }

  function detectSupabaseCredentials() {
    const isUrl = v => typeof v === 'string' && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(v.trim());
    const isKey = v => typeof v === 'string' && /^(eyJ|sb_publishable_)/i.test(v.trim()) && v.trim().length > 20;
    const pickFromObj = obj => {
      if (!obj || typeof obj !== 'object') return null;
      let url = null, key = null;
      for (const val of Object.values(obj)) {
        if (!url && isUrl(val)) url = val.trim().replace(/\/+$/, '');
        else if (!key && isKey(val)) key = val.trim();
      }
      return url && key ? { url, key } : null;
    };

    if (isUrl(window.SUPABASE_URL) && isKey(window.SUPABASE_ANON_KEY || window.SUPABASE_KEY)) {
      return {
        url: window.SUPABASE_URL.trim().replace(/\/+$/, ''),
        key: (window.SUPABASE_ANON_KEY || window.SUPABASE_KEY).trim()
      };
    }

    const candidates = [
      window.VIETMUSE_CONFIG,
      window.COMMUNITY_CONFIG,
      window.MOC_CONFIG,
      window.SUPABASE_CONFIG,
      window.CONFIG,
      window.SITE_CONFIG,
      window.SITE
    ];
    for (const c of candidates) {
      const found = pickFromObj(c);
      if (found) return found;
    }

    for (const k of Object.keys(window)) {
      if (!/config|supabase|vietmuse|moc|community/i.test(k)) continue;
      try {
        const found = pickFromObj(window[k]);
        if (found) return found;
      } catch {}
    }
    return null;
  }

  let pollSupabase = null;
  function getPollSupabase() {
    if (pollSupabase) return pollSupabase;
    if (!window.supabase?.createClient) return null;
    const creds = detectSupabaseCredentials();
    if (!creds) return null;
    try {
      pollSupabase = window.supabase.createClient(creds.url, creds.key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
      });
      return pollSupabase;
    } catch {
      return null;
    }
  }

  function applyCountsRows(rows) {
    const next = [0, 0, 0, 0];
    if (Array.isArray(rows)) {
      for (const r of rows) {
        const idx = Number(r.option_index);
        if (idx >= 0 && idx < 4) next[idx] = Math.max(0, Number(r.vote_count) || 0);
      }
    }
    pollState.votes = next;
    try { localStorage.setItem(POLL_STATE_KEY, JSON.stringify(pollState)); } catch {}
  }

  function renderPoll() {
    const total = pollState.votes.reduce((a, b) => a + b, 0);
    const widget = $('#reader-poll');
    if (widget) widget.classList.toggle('is-saving', pollSaving);
    $$('.poll-option').forEach((btn, i) => {
      const count = pollState.votes[i];
      const pct = total ? Math.round((count / total) * 100) : 0;
      btn.querySelector('i').style.setProperty('--vote-width', pct + '%');
      const pctEl = btn.querySelector('.poll-pct');
      if (pctEl) pctEl.textContent = pct + '%';
      const bEl = btn.querySelector('b');
      if (bEl.dataset[lang]) bEl.textContent = bEl.dataset[lang];
      btn.classList.toggle('selected', pollState.choice === i);
      btn.title = total ? `${count} (${pct}%)` : '';
    });

    const foot = $('#poll-foot');
    if (!foot) return;
    if (pollSaving) {
      foot.textContent = tx('Đang lưu lựa chọn của bạn…', 'Saving your vote…');
    } else if (pollMode === 'live') {
      foot.textContent = tx(
        `${total} lượt bình chọn · Cập nhật trực tiếp từ cộng đồng độc giả VietMuse.`,
        `${total} ${total === 1 ? 'vote' : 'votes'} · Live results shared across VietMuse readers.`
      );
    } else if (pollMode === 'loading') {
      foot.textContent = tx('Đang tải kết quả bình chọn từ cộng đồng…', 'Loading live community poll results…');
    } else {
      foot.textContent = tx(
        `${total} lượt chọn · Chưa kết nối được máy chủ bình chọn, tạm lưu trên trình duyệt này.`,
        `${total} ${total === 1 ? 'vote' : 'votes'} · Poll server unavailable; saved on this browser.`
      );
    }
  }

  async function loadLivePollCounts() {
    const sb = getPollSupabase();
    if (!sb) {
      pollMode = 'local';
      renderPoll();
      return;
    }
    try {
      const { data, error } = await sb.rpc('get_final_article_poll_counts', {
        p_poll_slug: POLL_SLUG
      });
      if (error) throw error;
      applyCountsRows(data);
      pollMode = 'live';
    } catch (err) {
      console.warn('[VietMuse Final Poll] Falling back to local mode:', err?.message || err);
      pollMode = 'local';
    }
    renderPoll();
  }

  $$('.poll-option').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (pollSaving) return;
      const idx = Number(btn.dataset.vote);
      if (pollState.choice === idx) return;

      const prevChoice = pollState.choice;
      const prevVotes = [...pollState.votes];

      // Optimistic local update
      if (pollState.choice !== null && pollState.votes[pollState.choice] > 0) {
        pollState.votes[pollState.choice]--;
      }
      pollState.choice = idx;
      pollState.votes[idx]++;
      try { localStorage.setItem(POLL_STATE_KEY, JSON.stringify(pollState)); } catch {}

      const sb = getPollSupabase();
      if (!sb) {
        pollMode = 'local';
        renderPoll();
        return;
      }

      pollSaving = true;
      renderPoll();
      try {
        const { data, error } = await sb.rpc('cast_final_article_poll_vote', {
          p_poll_slug: POLL_SLUG,
          p_voter_key: getPollVoterKey(),
          p_option_index: idx
        });
        if (error) throw error;
        applyCountsRows(data);
        pollMode = 'live';
      } catch (err) {
        console.warn('[VietMuse Final Poll] Save failed, keeping local vote:', err?.message || err);
        // Keep optimistic local vote if server RPC isn't set up yet
        if (pollMode === 'live') {
          pollState.choice = prevChoice;
          pollState.votes = prevVotes;
        }
        pollMode = 'local';
      } finally {
        pollSaving = false;
        try { localStorage.setItem(POLL_STATE_KEY, JSON.stringify(pollState)); } catch {}
        renderPoll();
      }
    });
  });

  loadLivePollCounts();

  /* --------------------------------------------------------------------------
     9B. LIVE ARTICLE VIEW COUNTER (Supabase unique readers + local fallback)
     -------------------------------------------------------------------------- */
  const ARTICLE_VIEW_SLUG = 'the-color-thief-final-article';
  const ARTICLE_VIEW_CACHE_KEY = 'vietmuse-final-article-views-v1';

  let articleViewCount = null;
  let articleViewMode = 'loading'; // 'loading' | 'live' | 'local'

  try {
    const cachedViews = Number(localStorage.getItem(ARTICLE_VIEW_CACHE_KEY));
    if (Number.isFinite(cachedViews) && cachedViews > 0) {
      articleViewCount = Math.floor(cachedViews);
    }
  } catch {}

  function formatViewCount(n) {
    const num = Math.max(0, Math.floor(Number(n) || 0));
    const formatted = num.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
    if (lang === 'vi') return `${formatted} lượt đọc`;
    return `${formatted} ${num === 1 ? 'view' : 'views'}`;
  }

  function renderArticleViews() {
    const wrap = $('#article-views');
    const txtEl = $('#article-views-text');
    if (!wrap || !txtEl) return;
    wrap.classList.toggle('is-loading', articleViewMode === 'loading' && articleViewCount === null);
    if (articleViewCount === null) {
      txtEl.textContent = '…';
      return;
    }
    txtEl.textContent = formatViewCount(articleViewCount);
    wrap.title = articleViewMode === 'live'
      ? tx('Số người đọc thực tế (cập nhật trực tiếp)', 'Unique readers (live count)')
      : tx('Lượt đọc (đang chạy chế độ tạm trên trình duyệt)', 'Views (local browser fallback)');
  }

  async function recordAndLoadArticleViews() {
    renderArticleViews();
    const sb = getPollSupabase();
    if (!sb) {
      articleViewCount = Math.max(1, articleViewCount || 0);
      articleViewMode = 'local';
      try { localStorage.setItem(ARTICLE_VIEW_CACHE_KEY, String(articleViewCount)); } catch {}
      renderArticleViews();
      return;
    }
    try {
      const { data, error } = await sb.rpc('record_final_article_view', {
        p_article_slug: ARTICLE_VIEW_SLUG,
        p_viewer_key: getPollVoterKey()
      });
      if (error) throw error;
      const total = Number(data);
      if (!Number.isFinite(total)) throw new Error('Invalid view count response');
      articleViewCount = Math.max(1, Math.floor(total));
      articleViewMode = 'live';
      try { localStorage.setItem(ARTICLE_VIEW_CACHE_KEY, String(articleViewCount)); } catch {}
    } catch (err) {
      console.warn('[VietMuse Final Views] Supabase RPC not ready, using local fallback:', err?.message || err);
      articleViewCount = Math.max(1, articleViewCount || 0);
      articleViewMode = 'local';
      try { localStorage.setItem(ARTICLE_VIEW_CACHE_KEY, String(articleViewCount)); } catch {}
    }
    renderArticleViews();
  }

  recordAndLoadArticleViews();


  /* --------------------------------------------------------------------------
     10. READING PROGRESS & LANGUAGE SWITCH INIT
     -------------------------------------------------------------------------- */
  const progress = $('#progress-fill');
  const topLink = $('.back-to-top');
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    topLink.classList.toggle('visible', window.scrollY > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* VietMuse Header Helpers: Mobile Menu, Saved Count & Logo Contrast Switch */
  const mobileToggle = $('#mobile-toggle');
  const navWrap = $('#nav-wrap');
  if (mobileToggle && navWrap) {
    const setMenuOpen = open => {
      mobileToggle.setAttribute('aria-expanded', String(open));
      navWrap.classList.toggle('mobile-open', open);
    };
    mobileToggle.addEventListener('click', () => setMenuOpen(mobileToggle.getAttribute('aria-expanded') !== 'true'));
    $$('#main-nav a').forEach(a => a.addEventListener('click', () => setMenuOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenuOpen(false); });
  }

  try {
    const saved = JSON.parse(localStorage.getItem('moc-saved') || '[]');
    const cnt = $('#saved-count');
    if (cnt && Array.isArray(saved)) cnt.textContent = saved.length;
  } catch {}

  /* Keep default VietMuse light logo (Dark/Light toggle removed) */
  document.documentElement.dataset.vmLogoTheme = 'light';
  try { localStorage.removeItem('vietmuse-logo-mode-v19c'); } catch {}

  function setLanguage(next) {
    lang = next === 'en' ? 'en' : 'vi';
    window.VIETMUSE_LANG = lang;
    try { localStorage.setItem('vietmuse-lang', lang); } catch {}
    document.documentElement.lang = lang;
    document.title = lang === 'vi'
      ? 'Colorist tại The Color Thief: Đằng sau nghệ thuật “vẽ màu” trên tóc ở Hà Nội | VietMuse'
      : 'Colorists at The Color Thief: The Art of “Painting” Hair with Colour in Hanoi | VietMuse';
    $$('[data-vm-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.vmLang === lang));
    });
    $$('input[name="q"]').forEach(inp => {
      inp.placeholder = lang === 'vi' ? 'Tìm kiếm bài viết...' : 'Search stories...';
    });
    $$('[data-vi][data-en]').forEach(el => {
      const val = el.dataset[lang];
      if (val !== undefined) el.innerHTML = val;
    });
    $$('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (copy[lang][key]) el.textContent = copy[lang][key];
    });
    window.VietMuseDailyQuote?.update?.();
    gameMixer.refreshLang();
    updateGameReadout();
    if (!hairHasPaint) $('#game-color-label').textContent = tx('CHƯA NHUỘM', 'NOT DYED YET');
    renderPoll();
    renderArticleViews();
  }

  $$('[data-vm-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.vmLang));
  });

  /* --------------------------------------------------------------------------
     11. WIX-STYLE SMOOTH SCROLL REVEAL (IntersectionObserver + Staggered Flow)
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) return;

    const targets = [];
    const addReveal = (el, dir = 'up', delayMs = 0) => {
      if (!el || el.classList.contains('vm-reveal')) return;
      el.classList.add('vm-reveal');
      el.dataset.reveal = dir;
      if (delayMs > 0) el.style.setProperty('--reveal-delay', `${delayMs}ms`);
      targets.push(el);
    };

    const addGroup = (selector, dir = 'up', staggerMs = 90) => {
      $$(selector).forEach((el, idx) => addReveal(el, dir, idx * staggerMs));
    };

    // Sapo & Polaroid Lookbook
    addReveal($('.ed-sapo-inner'), 'up', 0);
    addReveal($('.pl-head'), 'up', 0);
    addGroup('.pl-card', 'up', 85);

    // Spread 01 & 02 (The Color Thief & Who is a Colorist?)
    addReveal($('.ed-split-tct .ed-copy-cell'), 'left', 0);
    addGroup('.tct-tile', 'zoom', 110);
    addReveal($('.ed-colorist-blend-copy'), 'left', 0);
    addReveal($('.ed-colorist-blend-photo'), 'zoom', 100);

    // Transition Ribbons
    addGroup('.ed-ribbon-card', 'zoom', 0);

    // Spread 03 (4-Step Process + Toolkit + Aftercare)
    addReveal($('.proc-header-band'), 'up', 0);
    $$('.proc-row').forEach(row => {
      const isRev = row.classList.contains('proc-row-reverse');
      addReveal($('.proc-row-copy', row), isRev ? 'right' : 'left', 0);
      $$('.proc-row-media .ed-tile', row).forEach((tile, i) => {
        addReveal(tile, 'zoom', 80 + i * 110);
      });
    });
    addReveal($('.tools-showcase-head'), 'up', 0);
    addGroup('.tool-glass-card', 'up', 90);
    addReveal($('.aftercare-head'), 'up', 0);
    addGroup('.aftercare-float-item', 'up', 110);

    // Spread 04 (Products)
    addReveal($('.prod-section-head'), 'up', 0);
    addGroup('.prod-brush-card', 'up', 110);

    // Spread 05 (Ms. Ngân & Safety)
    addReveal($('.ed-ngan-portrait-v42'), 'zoom', 0);
    addReveal($('.ed-ngan-right-v42'), 'right', 90);
    addReveal($('.ngan-safety-copy'), 'up', 0);
    addGroup('.safety-visual-card', 'up', 100);
    addReveal($('.ed-ngan-outro'), 'up', 60);

    // Spread 06 (Hồng Minh Blended Dark Spread + Sub-gallery)
    addReveal($('.ed-minh-blend-copy'), 'left', 0);
    addReveal($('.ed-minh-blend-photo'), 'zoom', 100);
    addReveal($('.minh-polaroid-sub'), 'up', 40);
    addReveal($('.minh-tools-sub'), 'zoom', 130);

    // Spread 07 (Conclusion & Video)
    addReveal($('.ed-culture-copy'), 'left', 0);
    addGroup('.concl-tile', 'zoom', 110);
    addReveal($('.ed-video-head'), 'up', 0);
    addReveal($('.final-video-figure'), 'zoom', 80);

    // Spread 08 (More Info Bento & Poll) & Mini-Game
    addGroup('.bento-grid-v32 > *', 'up', 90);
    addReveal($('.poll-copy'), 'left', 0);
    addReveal($('.poll-widget'), 'right', 90);
    addReveal($('.game-intro'), 'up', 0);
    addReveal($('.game-controls'), 'left', 60);
    addReveal($('.game-preview'), 'right', 120);

    if (!targets.length) return;

    document.documentElement.classList.add('vm-reveal-enabled');

    const revealEl = el => {
      if (el.classList.contains('is-revealed')) return;
      el.classList.add('is-revealed');
      // Release transition-delay after reveal finishes so hover effects stay snappy
      setTimeout(() => el.classList.add('is-reveal-done'), 1200);
    };

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.92) {
          revealEl(entry.target);
          observer.unobserve(entry.target);
        }
      }
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -5% 0px'
    });

    // Immediately reveal elements already visible on load, observe the rest
    const vh = window.innerHeight || 800;
    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92) {
        revealEl(el);
      } else {
        observer.observe(el);
      }
    }
  }

  initScrollReveal();


  /* Ensure muted looping editorial clips always start playing across browsers */
  $$('.step4-loop-video').forEach(v => {
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  });

  applyArticleTheme(30, 3, 93);
  setLanguage(lang);
})();
