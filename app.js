'use strict';
/* ============ Pure color math (also exported for Node tests) ============ */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round2 = (v) => Math.round(v * 100) / 100;

function rgbToHex(r, g, b) {
  const p = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0').toUpperCase();
  return '#' + p(r) + p(g) + p(b);
}
function hexToRgb(hex) {
  let h = String(hex).trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return null;
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16),
           a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
}
/* Parse a ?color= value: 3/6-digit hex, or 8-digit RRGGBBAA (e.g. efd243ff). */
function parseColorParam(v) {
  if (!v) return null;
  return hexToRgb(decodeURIComponent(String(v)).trim());
}
function rgbToHslRaw(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return { h, s: s * 100, l: l * 100 };
}
function rgbToHsl(r, g, b) {
  const o = rgbToHslRaw(r, g, b);
  return { h: Math.round(o.h), s: Math.round(o.s), l: Math.round(o.l) };
}
function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  let rp, gp, bp;
  if (h < 60) { rp = c; gp = x; bp = 0; } else if (h < 120) { rp = x; gp = c; bp = 0; }
  else if (h < 180) { rp = 0; gp = c; bp = x; } else if (h < 240) { rp = 0; gp = x; bp = c; }
  else if (h < 300) { rp = x; gp = 0; bp = c; } else { rp = c; gp = 0; bp = x; }
  return { r: Math.round((rp + m) * 255), g: Math.round((gp + m) * 255), b: Math.round((bp + m) * 255) };
}
function hsvToRgb(h, s, v) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; v = clamp(v, 0, 100) / 100;
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  let rp, gp, bp;
  if (h < 60) { rp = c; gp = x; bp = 0; } else if (h < 120) { rp = x; gp = c; bp = 0; }
  else if (h < 180) { rp = 0; gp = c; bp = x; } else if (h < 240) { rp = 0; gp = x; bp = c; }
  else if (h < 300) { rp = x; gp = 0; bp = c; } else { rp = c; gp = 0; bp = x; }
  return { r: Math.round((rp + m) * 255), g: Math.round((gp + m) * 255), b: Math.round((bp + m) * 255) };
}
function rgbToHsv(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const { h } = rgbToHslRaw(r, g, b);
  return { h: Math.round(h), s: Math.round(max ? (d / max) * 100 : 0), v: Math.round((max / 255) * 100) };
}
function rgbToCmyk(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const k = 1 - Math.max(r, g, b);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  const f = (v) => Math.round(((1 - v - k) / (1 - k)) * 100);
  return { c: f(r), m: f(g), y: f(b), k: Math.round(k * 100) };
}
function luminance(r, g, b) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastRatio(c1, c2) {
  const l1 = luminance(c1.r, c1.g, c1.b), l2 = luminance(c2.r, c2.g, c2.b);
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return round2((hi + 0.05) / (lo + 0.05));
}
/* Step lightness (hue/sat untouched) until target ratio met. Direction that
   reaches the target in fewer steps wins; at least one direction always can. */
function fixContrast(fg, bg, target) {
  target = target || 4.5;
  if (contrastRatio(fg, bg) >= target) return { r: fg.r, g: fg.g, b: fg.b };
  const base = rgbToHslRaw(fg.r, fg.g, fg.b);
  let best = null, bestSteps = Infinity;
  for (const dir of [-1, 1]) {
    for (let step = 1; step <= 100; step++) {
      const l = clamp(Math.round(base.l) + dir * step, 0, 100);
      const cand = hslToRgb(base.h, base.s, l);
      if (contrastRatio(cand, bg) >= target) { if (step < bestSteps) { best = cand; bestSteps = step; } break; }
      if (l === 0 || l === 100) break;
    }
  }
  return best;
}
function mix(c1, c2, t) {
  return { r: Math.round(c1.r + (c2.r - c1.r) * t), g: Math.round(c1.g + (c2.g - c1.g) * t), b: Math.round(c1.b + (c2.b - c1.b) * t) };
}
function colorName(r, g, b) {
  const { h, s, l } = rgbToHsl(r, g, b);
  if (s < 8) {
    if (l >= 96) return 'White'; if (l >= 82) return 'Pale Gray'; if (l >= 62) return 'Light Gray';
    if (l >= 42) return 'Gray'; if (l >= 22) return 'Dark Gray'; if (l >= 8) return 'Charcoal';
    return 'Near Black';
  }
  let hue;
  if (h < 15 || h >= 345) hue = 'Red'; else if (h < 40) hue = 'Orange'; else if (h < 72) hue = 'Yellow';
  else if (h < 155) hue = 'Green'; else if (h < 195) hue = 'Teal'; else if (h < 255) hue = 'Blue';
  else if (h < 285) hue = 'Violet'; else hue = 'Magenta';
  let desc = '';
  if (l < 16) desc = 'Deep '; else if (l < 32) desc = 'Dark ';
  else if (l > 82) desc = 'Pale '; else if (l > 66) desc = 'Light ';
  if (!desc && s < 32) desc = 'Muted ';
  if (!desc && s > 78 && l >= 32 && l <= 68) desc = 'Vivid ';
  return (desc + hue).trim();
}
function dist2(a, b) { const dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return dr * dr + dg * dg + db * db; }

/* Color harmonies from the wheel geometry of one base color. */
function harmonies(c) {
  const { h, s, l } = rgbToHslRaw(c.r, c.g, c.b);
  const rot = (deg) => hslToRgb(h + deg, s, l);
  const monoLevels = [l - 32, l - 16, l, l + 16, l + 32].map((v) => clamp(v, 6, 94));
  const mono = [...new Map(monoLevels.map((lv) => { const col = hslToRgb(h, s, lv); return [rgbToHex(col.r, col.g, col.b), col]; })).values()];
  const monoColors = mono.length >= 3 ? mono : [12, 32, 52, 72, 90].map((lv) => hslToRgb(h, s, lv));
  return [
    { id: 'complementary', name: 'Complementary', angles: '0° · 180°', desc: 'Two colors directly opposite on the wheel. Highest contrast and visual tension — the classic accent pairing.', colors: [rot(0), rot(180)] },
    { id: 'split', name: 'Split-complementary', angles: '0° · 150° · 210°', desc: 'A base plus the two neighbors of its complement. Strong contrast, but more forgiving than a direct complement.', colors: [rot(0), rot(150), rot(210)] },
    { id: 'analogous', name: 'Analogous', angles: '−60° … +60°', desc: 'Neighbors on the wheel. Serene and cohesive — the way nature usually blends color in a scene.', colors: [-60, -30, 0, 30, 60].map(rot) },
    { id: 'triadic', name: 'Triadic', angles: '0° · 120° · 240°', desc: 'Three colors evenly spaced around the wheel. High contrast that still feels balanced and playful.', colors: [rot(0), rot(120), rot(240)] },
    { id: 'tetradic', name: 'Tetradic', angles: '0° · 60° · 180° · 240°', desc: 'Two complementary pairs, 60° apart. Rich and vibrant — let one color lead and use the rest as accents.', colors: [rot(0), rot(60), rot(180), rot(240)] },
    { id: 'monochromatic', name: 'Monochromatic', angles: 'one hue, 5 lightnesses', desc: 'A single hue explored through shade and tint. Impossible to clash — the safest polished look there is.', colors: monoColors },
  ];
}

/* Color-vision-deficiency simulation (Machado et al. severity-1.0 matrices,
   plus luminance for achromatopsia). Pure preview — never mutates the color. */
const VISION_MATRICES = {
  protanopia: [[0.567, 0.433, 0], [0.558, 0.442, 0], [0, 0.242, 0.758]],
  deuteranopia: [[0.625, 0.375, 0], [0.7, 0.3, 0], [0, 0.3, 0.7]],
  tritanopia: [[0.95, 0.05, 0], [0, 0.433, 0.567], [0, 0.475, 0.525]],
  achromatopsia: [[0.299, 0.587, 0.114], [0.299, 0.587, 0.114], [0.299, 0.587, 0.114]],
};
function simulateColor(c, mode) {
  const m = VISION_MATRICES[mode];
  if (!m) return { r: c.r, g: c.g, b: c.b };
  const v = [c.r, c.g, c.b];
  return {
    r: clamp(Math.round(m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2]), 0, 255),
    g: clamp(Math.round(m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2]), 0, 255),
    b: clamp(Math.round(m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]), 0, 255),
  };
}

/* K-means quantization with deterministic maximin seeding. */
function kmeans(samples, k, seedOffset) {
  if (!samples.length) return [];
  k = clamp(k, 1, samples.length);
  const centers = [samples[(seedOffset * 997 + 13) % samples.length].slice()];
  while (centers.length < k) {
    let best = null, bestD = -1;
    for (const p of samples) {
      let md = Infinity;
      for (const c of centers) md = Math.min(md, dist2(p, c));
      if (md > bestD) { bestD = md; best = p; }
    }
    if (!best || bestD === 0) break;
    centers.push(best.slice());
  }
  const n = centers.length;
  let counts = new Array(n).fill(0);
  for (let iter = 0; iter < 24; iter++) {
    const sums = Array.from({ length: n }, () => [0, 0, 0]);
    counts = new Array(n).fill(0);
    let farthest = samples[0], farthestD = -1;
    for (const p of samples) {
      let bi = 0, bd = Infinity;
      for (let i = 0; i < n; i++) { const d = dist2(p, centers[i]); if (d < bd) { bd = d; bi = i; } }
      sums[bi][0] += p[0]; sums[bi][1] += p[1]; sums[bi][2] += p[2]; counts[bi]++;
      if (bd > farthestD) { farthestD = bd; farthest = p; }
    }
    let moved = 0;
    for (let i = 0; i < n; i++) {
      const nc = counts[i] ? sums[i].map((s) => s / counts[i]) : farthest.slice();
      moved += dist2(nc, centers[i]); centers[i] = nc;
    }
    if (moved < 1) break;
  }
  let clusters = centers.map((c, i) => ({ r: Math.round(c[0]), g: Math.round(c[1]), b: Math.round(c[2]), count: counts[i] }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);
  const kept = [];
  for (const c of clusters) {
    if (kept.some((k2) => dist2([c.r, c.g, c.b], [k2.r, k2.g, k2.b]) < 100)) continue;
    kept.push(c);
  }
  return kept.length ? kept : clusters;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { rgbToHex, hexToRgb, parseColorParam, rgbToHsl, rgbToHslRaw, hslToRgb, hsvToRgb, rgbToHsv,
    rgbToCmyk, luminance, contrastRatio, fixContrast, mix, colorName, harmonies, simulateColor, kmeans };
}
if (typeof globalThis !== 'undefined') {
  globalThis.__pickhex = { rgbToHex, hexToRgb, parseColorParam, rgbToHsl, rgbToHslRaw, hslToRgb, hsvToRgb, rgbToHsv,
    rgbToCmyk, luminance, contrastRatio, fixContrast, mix, colorName, harmonies, simulateColor, kmeans };
}

/* ============ Browser app ============ */
if (typeof document !== 'undefined') init();

function init() {
  const $ = (id) => document.getElementById(id);
  const canvas = $('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
  const loupe = $('loupe'), lctx = loupe.getContext('2d');
  const stage = $('stage');
  const wheelCanvas = $('wheelCanvas'), wctx = wheelCanvas.getContext('2d');

  const state = {
    current: { r: 255, g: 93, b: 71, a: 1 },
    alphaPct: 100,
    palette: [],
    seed: 0,
    extractCtx: null,
    hasImage: false,
    lastPos: { x: 0, y: 0 },
    history: [],
    codeTab: 'css',
    wheelV: 100,
    mode: 'image',
    contrast: { fg: { r: 32, g: 32, b: 32 }, bg: { r: 255, g: 255, b: 255 } },
    urlReady: false,
    pickCtx: null,
    pickScale: 1,
    paletteManual: false,
    replaceMode: false,
    replaceArm: null,
    vision: 'normal',
  };
  try { state.history = JSON.parse(localStorage.getItem('pickhex-history') || '[]').filter((h) => hexToRgb(h)); }
  catch (e) { state.history = []; }

  /* ---------- helpers ---------- */
  let toastTimer = null;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }
  async function copyText(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e2) { /* ignore */ }
      ta.remove();
    }
    toast(msg || ('Copied: ' + String(text).split('\n')[0]));
  }
  function download(name, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  const fmtBytes = (n) => !n ? '' : n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
  const hexOf = (c) => rgbToHex(c.r, c.g, c.b);
  const urlParamOf = (c) => {
    let p = hexOf(c).slice(1).toLowerCase();
    const a = c.a != null ? c.a : 1;
    if (a < 1) p += Math.round(a * 255).toString(16).padStart(2, '0');
    return p;
  };
  function shareUrl() {
    const base = location.href.split('#')[0].split('?')[0];
    return base + '?color=' + urlParamOf(state.current);
  }
  function sharePaletteUrl() {
    const base = location.href.split('#')[0].split('?')[0];
    const pal = state.palette.map((p) => hexOf(p).slice(1)).join('-');
    return base + '?color=' + urlParamOf(state.current) + (pal ? '&palette=' + pal : '');
  }
  let lastUrlT = 0;
  function updateURL(force) {
    if (!state.urlReady && !force) return;
    try {
      const now = Date.now();
      if (!force && now - lastUrlT < 400) return;
      lastUrlT = now;
      const params = new URLSearchParams();
      params.set('color', urlParamOf(state.current));
      if (state.paletteManual && state.palette.length > 1) {
        params.set('palette', state.palette.map((p) => hexOf(p).slice(1)).join('-'));
      }
      history.replaceState(null, '', '?' + params.toString());
    } catch (e) { /* file:// or sandboxed */ }
  }

  /* ---------- source image ---------- */
  function syncRemoveBtn() {
    const b = $('removeImageBtn');
    if (b) b.disabled = !state.hasImage;
  }
  function removeImage() {
    if (!state.hasImage) return;
    state.hasImage = false;
    state.extractCtx = null;
    state.pickCtx = null;
    state.pickScale = 1;
    state.palette = [];
    state.paletteManual = false;
    state.replaceArm = null;
    try { localStorage.removeItem('pickhex-palette'); } catch (e) { /* ignore */ }
    canvas.width = 960; canvas.height = 640;
    canvas.style.width = '';
    $('zoomRange').value = 100;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const empty = $('stageEmpty');
    empty.textContent = 'No image loaded — drop an image here, upload one above, or pick a sample photo.';
    empty.style.display = '';
    $('imgInfo').textContent = 'No image loaded';
    $('pickedCoords').textContent = 'Load an image to start picking';
    positionMarker(state.lastPos.x, state.lastPos.y);
    syncRemoveBtn();
    syncReplaceBtn();
    renderPalette();
    updateURL(true);
    toast('Image removed. Drop a new image or pick a sample.');
  }
  function setSource(drawable, meta) {
    const W = drawable.naturalWidth || drawable.width, H = drawable.naturalHeight || drawable.height;
    if (!W || !H) { toast('Could not read that image.'); return; }
    const scale = Math.min(1, 1600 / Math.max(W, H));
    canvas.width = Math.max(1, Math.round(W * scale));
    canvas.height = Math.max(1, Math.round(H * scale));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(drawable, 0, 0, canvas.width, canvas.height);

    const escale = Math.min(1, 800 / Math.max(W, H));
    const ec = document.createElement('canvas');
    ec.width = Math.max(1, Math.round(W * escale)); ec.height = Math.max(1, Math.round(H * escale));
    state.extractCtx = ec.getContext('2d', { willReadFrequently: true });
    state.extractCtx.drawImage(drawable, 0, 0, ec.width, ec.height);

    /* Full-resolution sampling surface (up to 4000px) so picks read true
       original pixels even when the displayed canvas is downscaled. */
    const pscale = Math.min(1, 4000 / Math.max(W, H));
    const pc = document.createElement('canvas');
    pc.width = Math.max(1, Math.round(W * pscale)); pc.height = Math.max(1, Math.round(H * pscale));
    state.pickCtx = pc.getContext('2d', { willReadFrequently: true });
    state.pickCtx.drawImage(drawable, 0, 0, pc.width, pc.height);
    state.pickScale = pc.width / canvas.width;

    state.hasImage = true;
    syncRemoveBtn();
    state.palette = [];
    state.seed = 0;
    $('stageEmpty').style.display = 'none';
    $('imgInfo').textContent = `${meta.name || 'Image'} · ${W}×${H}px${meta.size ? ' · ' + fmtBytes(meta.size) : ''} · shown at ${canvas.width}×${canvas.height}${state.pickCtx && state.pickCtx.canvas.width > canvas.width ? ` · sampling full-res ${state.pickCtx.canvas.width}px` : ''}`;
    extractPalette();
    pickAt(Math.round(canvas.width * 0.62), Math.round(canvas.height * 0.38), false);
  }
  function loadFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type) && !/\.svg$/i.test(file.name)) { toast('That file is not an image.'); return; }
    if (file.size > 25 * 1024 * 1024) { toast('Image is larger than 25 MB.'); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { setSource(img, { name: file.name, size: file.size }); URL.revokeObjectURL(url); };
    img.onerror = () => { toast('Could not load that image file.'); URL.revokeObjectURL(url); };
    img.src = url;
  }
  function loadUrl(u) {
    u = (u || '').trim();
    if (!u) { toast('Paste an image URL first.'); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setSource(img, { name: (new URL(u, location.href).pathname.split('/').pop() || 'Image from URL') });
    img.onerror = () => toast('That URL blocked cross-origin access. Download the image and drop it in instead.');
    img.src = u;
  }

  /* ---------- sampling & picking ---------- */
  function sampleAt(x, y, brush) {
    const srcCtx = state.pickCtx || ctx;
    const scale = state.pickScale || 1;
    const srcW = srcCtx.canvas.width, srcH = srcCtx.canvas.height;
    const bs = Math.max(1, Math.round(brush * scale));
    const half = Math.floor(bs / 2);
    const sx = clamp(Math.round(x * scale - half), 0, srcW - 1), sy = clamp(Math.round(y * scale - half), 0, srcH - 1);
    const sw = clamp(bs, 1, srcW - sx), sh = clamp(bs, 1, srcH - sy);
    const d = srcCtx.getImageData(sx, sy, sw, sh).data;
    let r = 0, g = 0, b = 0, a = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 10) continue;
      r += d[i]; g += d[i + 1]; b += d[i + 2]; a += d[i + 3]; n++;
    }
    if (!n) return { r: 0, g: 0, b: 0, a: 0 };
    return { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n), a: round2(a / n / 255) };
  }
  function setCurrent(c, x, y) {
    state.current = { r: c.r, g: c.g, b: c.b, a: c.a != null ? c.a : state.current.a };
    if (x != null) {
      state.lastPos = { x, y };
      $('pickedCoords').textContent = `x ${x} · y ${y}`;
    }
    state.alphaPct = Math.round(state.current.a * 100);
    $('opacityRange').value = state.alphaPct;
    $('opacityVal').textContent = state.alphaPct + '%';
    const hsv = rgbToHsv(state.current.r, state.current.g, state.current.b);
    state.wheelV = hsv.v;
    if (document.activeElement !== $('valueRange')) {
      $('valueRange').value = hsv.v;
      $('valueVal').textContent = hsv.v + '%';
    }
    updateWheelMarker();
    renderPanel();
    scheduleHarmony();
    updateURL(false);
  }
  function pickAt(x, y, record) {
    if (!state.hasImage) return;
    x = clamp(Math.round(x), 0, canvas.width - 1);
    y = clamp(Math.round(y), 0, canvas.height - 1);
    const brush = parseInt($('brushSel').value, 10) || 1;
    setCurrent(sampleAt(x, y, brush), x, y);
    drawLoupe(x, y);
    positionMarker(x, y);
    if (record) addHistory(state.current);
  }
  function addHistory(c) {
    const hex = hexOf(c);
    state.history = [hex, ...state.history.filter((h) => h !== hex)].slice(0, 24);
    try { localStorage.setItem('pickhex-history', JSON.stringify(state.history)); } catch (e) { /* private mode */ }
    renderHistory();
    updateURL(true);
  }
  function renderHistory() {
    const box = $('history');
    box.innerHTML = '';
    if (!state.history.length) { box.innerHTML = '<span class="hist-empty">Colors you pick will appear here.</span>'; return; }
    for (const hex of state.history) {
      const b = document.createElement('button');
      b.style.background = hex; b.title = hex; b.setAttribute('aria-label', 'Use recent color ' + hex);
      b.addEventListener('click', () => { const c = hexToRgb(hex); if (c) setCurrent(c); });
      box.appendChild(b);
    }
  }
  function positionMarker(x, y) {
    const m = $('pointMarker');
    const lab = $('pointLabel');
    if (!m) return;
    if (!state.hasImage || !canvas.clientWidth) { m.style.opacity = '0'; if (lab) lab.style.opacity = '0'; return; }
    const left = ((x + 0.5) / canvas.width * canvas.clientWidth) + 'px';
    const top = ((y + 0.5) / canvas.height * canvas.clientHeight) + 'px';
    m.style.left = left;
    m.style.top = top;
    m.style.background = hexOf(state.current);
    m.style.opacity = '1';
    if (lab) {
      lab.style.left = left;
      lab.style.top = top;
      lab.innerHTML = hexOf(state.current) + ' <span class="copy-hint">— press <b>C</b> to copy</span>';
      lab.classList.toggle('flip', x / canvas.width > 0.78);
      lab.style.opacity = '1';
    }
  }
  const pointLabelEl = $('pointLabel');
  if (pointLabelEl) pointLabelEl.addEventListener('click', () => copyText(hexOf(state.current)));
  function pulseMarker() {
    const m = $('pointMarker');
    if (!m) return;
    m.classList.remove('pulse');
    void m.offsetWidth;
    m.classList.add('pulse');
  }
  function drawLoupe(x, y) {
    const CELL = 12, R = 5, S = loupe.width;
    lctx.fillStyle = '#101216'; lctx.fillRect(0, 0, S, S);
    if (!state.hasImage) return;
    const x0 = clamp(x - R, 0, canvas.width - 1), y0 = clamp(y - R, 0, canvas.height - 1);
    const w = Math.min(2 * R + 1, canvas.width - x0), h = Math.min(2 * R + 1, canvas.height - y0);
    let data = null;
    try { data = ctx.getImageData(x0, y0, w, h); } catch (e) { return; }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4;
      lctx.fillStyle = data.data[o + 3] < 10 ? '#2a2f38' : rgbToHex(data.data[o], data.data[o + 1], data.data[o + 2]);
      lctx.fillRect((i + R - (x - x0)) * CELL + (S - 11 * CELL) / 2, (j + R - (y - y0)) * CELL + (S - 11 * CELL) / 2, CELL, CELL);
    }
    lctx.strokeStyle = 'rgba(255,255,255,.22)'; lctx.lineWidth = 1;
    for (let i = 0; i <= 11; i++) {
      lctx.beginPath(); lctx.moveTo((S - 11 * CELL) / 2 + i * CELL, (S - 11 * CELL) / 2);
      lctx.lineTo((S - 11 * CELL) / 2 + i * CELL, (S + 11 * CELL) / 2); lctx.stroke();
      lctx.beginPath(); lctx.moveTo((S - 11 * CELL) / 2, (S - 11 * CELL) / 2 + i * CELL);
      lctx.lineTo((S + 11 * CELL) / 2, (S - 11 * CELL) / 2 + i * CELL); lctx.stroke();
    }
    lctx.strokeStyle = '#ea2804'; lctx.lineWidth = 3;
    lctx.strokeRect((S - CELL) / 2 + 1, (S - CELL) / 2 + 1, CELL - 2, CELL - 2);
  }

  /* ---------- pointer / keys on image ---------- */
  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp((e.clientX - rect.left) / rect.width * canvas.width, 0, canvas.width - 1),
      y: clamp((e.clientY - rect.top) / rect.height * canvas.height, 0, canvas.height - 1),
    };
  }
  let isDown = false, rafPending = false, pendingPos = null;
  canvas.addEventListener('pointermove', (e) => {
    if (!state.hasImage) return;
    const p = canvasPos(e);
    if (isDown) { pickAt(p.x, p.y, false); return; }
    pendingPos = p;
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => { rafPending = false; if (pendingPos) pickAt(pendingPos.x, pendingPos.y, false); });
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (!state.hasImage) return;
    const p = canvasPos(e);
    if (state.replaceMode && state.replaceArm != null) {
      pickAt(p.x, p.y, false);
      const col = { r: state.current.r, g: state.current.g, b: state.current.b };
      const slot = state.palette[state.replaceArm];
      state.palette[state.replaceArm] = { ...col, pct: null, locked: !!(slot && slot.locked) };
      state.replaceArm = null;
      state.replaceMode = false;
      syncReplaceBtn();
      markManual();
      addHistory(col);
      renderPalette();
      pulseMarker();
      toast('Palette color replaced with ' + hexOf(col) + '.');
      return;
    }
    isDown = true; canvas.setPointerCapture(e.pointerId);
    pickAt(p.x, p.y, false);
  });
  const endPick = () => {
    if (isDown) {
      isDown = false;
      addHistory(state.current);
      pulseMarker();
      toast(`Picked ${hexOf(state.current)} — exact colour scheme updated below`);
    }
  };
  canvas.addEventListener('pointerup', endPick);
  canvas.addEventListener('pointercancel', endPick);
  canvas.addEventListener('pointerleave', () => {
    if (!isDown) {
      drawLoupe(state.lastPos.x, state.lastPos.y);
      const m = $('pointMarker');
      if (m) m.style.opacity = '0';
      const lab = $('pointLabel');
      if (lab) lab.style.opacity = '0';
    }
  });

  stage.addEventListener('keydown', (e) => {
    if (!state.hasImage) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      removeImage();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      addHistory(state.current);
      pulseMarker();
      toast(`Picked ${hexOf(state.current)} at x ${state.lastPos.x}, y ${state.lastPos.y} — exact colour scheme updated below`);
      return;
    }
    const step = e.shiftKey ? 10 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      pickAt(state.lastPos.x + moves[e.key][0], state.lastPos.y + moves[e.key][1], false);
    }
  });
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (/INPUT|SELECT|TEXTAREA/.test(tag)) return;
    if ((e.key === 'c' || e.key === 'C') && !e.metaKey && !e.ctrlKey && !e.altKey && state.hasImage) {
      copyText(hexOf(state.current));
    }
    if (e.key === ' ' && !/BUTTON/.test(tag)) {
      e.preventDefault();
      randomColor(true);
    }
  });
  function randomColor(record) {
    const c = { r: Math.floor(Math.random() * 256), g: Math.floor(Math.random() * 256), b: Math.floor(Math.random() * 256), a: 1 };
    setCurrent(c);
    if (record) addHistory(c);
    return c;
  }

  /* ---------- palette extraction ---------- */
  function sortClusters(clusters, mode) {
    const arr = clusters.slice();
    if (mode === 'light') arr.sort((a, b) => luminance(a.r, a.g, a.b) - luminance(b.r, b.g, b.b));
    else if (mode === 'hue') arr.sort((a, b) => {
      const ha = rgbToHsl(a.r, a.g, a.b), hb = rgbToHsl(b.r, b.g, b.b);
      const ga = ha.s < 10 ? 999 : ha.h, gb = hb.s < 10 ? 999 : hb.h;
      return ga - gb;
    });
    return arr;
  }
  function extractPalette() {
    if (!state.extractCtx) return;
    /* A fresh extraction supersedes any hand-built palette. */
    state.paletteManual = false;
    state.replaceArm = null;
    try { localStorage.removeItem('pickhex-palette'); } catch (e) { /* ignore */ }
    if (typeof syncReplaceBtn === 'function') syncReplaceBtn();
    const ew = state.extractCtx.canvas.width, eh = state.extractCtx.canvas.height;
    const data = state.extractCtx.getImageData(0, 0, ew, eh).data;
    const total = ew * eh, step = Math.max(1, Math.floor(total / 9000));
    const samples = [];
    for (let px = 0; px < total; px += step) {
      const o = px * 4;
      if (data[o + 3] < 200) continue;
      samples.push([data[o], data[o + 1], data[o + 2]]);
    }
    if (!samples.length) { toast('No opaque pixels found in that image.'); return; }
    const count = parseInt($('countRange').value, 10) || 6;
    let clusters = kmeans(samples, count, state.seed).map((c) => ({ ...c, pct: c.count / samples.length }));

    const lockedByIdx = {};
    const old = state.palette || [];
    old.forEach((p, i) => { if (p.locked && i < count) lockedByIdx[i] = p; });
    const lockedRgbs = Object.values(lockedByIdx);
    clusters = clusters.filter((c) => lockedRgbs.every((l) => dist2([c.r, c.g, c.b], [l.r, l.g, l.b]) > 324));
    clusters = sortClusters(clusters, $('sortSel').value);

    state.palette = Array.from({ length: count }, (_, i) => {
      if (lockedByIdx[i]) return { ...lockedByIdx[i], locked: true };
      const c = clusters.shift();
      if (c) return { ...c, locked: false };
      const fb = (state.palette && state.palette[i % Math.max(1, state.palette.length)]) || { r: 128, g: 128, b: 128, pct: 0 };
      return { ...fb, locked: false };
    });
    renderPalette();
  }
  function savePalette() {
    try {
      localStorage.setItem('pickhex-palette', JSON.stringify(
        state.palette.map((p) => ({ r: p.r, g: p.g, b: p.b, pct: p.pct || null, locked: !!p.locked }))));
    } catch (e) { /* private mode */ }
  }
  function markManual() {
    state.paletteManual = true;
    savePalette();
    updateURL(true);
  }
  function loadStoredPalette() {
    try {
      const a = JSON.parse(localStorage.getItem('pickhex-palette') || 'null');
      if (!Array.isArray(a) || !a.length) return null;
      const clean = a.filter((c) => c && [c.r, c.g, c.b].every((v) => Number.isFinite(v))).slice(0, 12)
        .map((c) => ({ r: clamp(Math.round(c.r), 0, 255), g: clamp(Math.round(c.g), 0, 255), b: clamp(Math.round(c.b), 0, 255), pct: c.pct || null, locked: !!c.locked }));
      return clean.length ? clean : null;
    } catch (e) { return null; }
  }
  function paletteGradientCss() {
    const cols = state.palette.map((p) => hexOf(simulateColor(p, state.vision)));
    return cols.length >= 2 ? `linear-gradient(90deg, ${cols.join(', ')})` : '';
  }
  function renderGradient() {
    const bar = $('gradientBar');
    if (!bar) return;
    const css = paletteGradientCss();
    bar.style.background = css || 'var(--bone)';
    bar.setAttribute('aria-label', css ? 'Gradient: ' + css : 'Gradient: add at least 2 palette colors');
  }
  function syncReplaceBtn() {
    const b = $('replaceModeBtn');
    if (b) b.setAttribute('aria-pressed', state.replaceMode ? 'true' : 'false');
  }

  function renderPalette() {
    const box = $('palette');
    box.innerHTML = '';
    const curHex = hexOf(state.current);
    let swIdx = -1;
    for (const p of state.palette) {
      swIdx++;
      const hex = hexOf(p);
      const disp = simulateColor(p, state.vision);
      const dispHex = hexOf(disp);
      const el = document.createElement('div');
      el.className = 'swatch' + (hex === curHex ? ' is-current' : '') + (state.replaceArm === swIdx ? ' is-armed' : '');
      el.setAttribute('role', 'listitem');
      el.style.background = dispHex;
      const cw = contrastRatio(disp, { r: 255, g: 255, b: 255 }), cb = contrastRatio(disp, { r: 32, g: 32, b: 32 });
      const whiteText = cw >= cb;
      el.style.color = whiteText ? '#fff' : '#202020';
      el.style.textShadow = whiteText ? '0 1px 3px rgba(0,0,0,.45)' : '0 1px 3px rgba(255,255,255,.35)';
      if (Math.max(cw, cb) < 4.5) el.classList.add(whiteText ? 'chip-dark' : 'chip-light');
      el.title = hex + (dispHex !== hex ? ` (simulated ${dispHex})` : '') + ' — click to pick, double-click to copy';
      const pct = p.pct > 0 ? (p.pct < 0.01 ? '<1%' : Math.round(p.pct * 100) + '%') + ' of image' : (p.locked ? 'locked' : 'palette');
      el.innerHTML = `<span class="sw-name">${colorName(p.r, p.g, p.b)}</span><span class="sw-hex">${hex}</span><span class="sw-pct">${pct}</span>`;
      const lock = document.createElement('button');
      lock.className = 'lock'; lock.type = 'button';
      lock.textContent = p.locked ? '🔒' : '🔓';
      lock.setAttribute('aria-pressed', p.locked ? 'true' : 'false');
      lock.title = p.locked ? 'Unlock this color' : 'Lock this color through re-extractions';
      lock.addEventListener('click', (e) => {
        e.stopPropagation();
        p.locked = !p.locked;
        renderPalette();
        toast(p.locked ? hex + ' locked — re-extracting will keep it.' : hex + ' unlocked.');
      });
      el.appendChild(lock);
      if (state.paletteManual) {
        const rm = document.createElement('button');
        rm.className = 'remove'; rm.type = 'button';
        rm.textContent = '×';
        rm.title = 'Remove ' + hex + ' from your palette';
        rm.setAttribute('aria-label', 'Remove ' + hex + ' from palette');
        rm.addEventListener('click', (e) => {
          e.stopPropagation();
          state.palette.splice(swIdx, 1);
          if (state.replaceArm === swIdx) state.replaceArm = null;
          markManual();
          renderPalette();
          toast(hex + ' removed from your palette.');
        });
        el.appendChild(rm);
      }
      el.addEventListener('click', () => {
        if (state.replaceMode) {
          state.replaceArm = state.replaceArm === swIdx ? null : swIdx;
          renderPalette();
          toast(state.replaceArm != null ? 'Slot armed — now click the image to replace it.' : 'Replace cancelled.');
          return;
        }
        setCurrent({ r: p.r, g: p.g, b: p.b, a: 1 }); addHistory(p); renderPalette();
      });
      el.addEventListener('dblclick', () => copyText(hex));
      box.appendChild(el);
    }
    renderGradient();
    renderCode();
  }

  /* ---------- picked-color panel ---------- */
  function renderPanel() {
    const c = state.current;
    const hex = hexOf(c);
    const a = state.alphaPct / 100;
    const hex8 = a < 1 ? hex + Math.round(a * 255).toString(16).padStart(2, '0').toUpperCase() : hex;
    const hsl = rgbToHsl(c.r, c.g, c.b), hsv = rgbToHsv(c.r, c.g, c.b), cmyk = rgbToCmyk(c.r, c.g, c.b);

    $('pickedSwatch').style.background = `rgba(${c.r},${c.g},${c.b},${a})`;
    $('pickedHex').textContent = hex;
    $('pickedName').textContent = colorName(c.r, c.g, c.b);
    const native = $('nativePicker');
    if (document.activeElement !== native) native.value = hex.toLowerCase();
    const hexInput = $('hexInput');
    if (document.activeElement !== hexInput) hexInput.value = hex.slice(1);
    const shareEl = $('shareUrl');
    if (shareEl) shareEl.textContent = '?color=' + urlParamOf(c);
    const chip = $('wheelChip');
    if (chip) chip.style.background = hex;

    const rows = [
      ['HEX', hex], ['HEX + alpha', hex8],
      ['RGB', `rgb(${c.r}, ${c.g}, ${c.b})`], ['RGBA', `rgba(${c.r}, ${c.g}, ${c.b}, ${round2(a)})`],
      ['HSL', `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`], ['HSV', `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`],
      ['CMYK', `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`],
      ['CSS var', `--picked: ${hex};`], ['Tailwind', `bg-[${hex}]`],
    ];
    const list = $('formatList');
    list.innerHTML = '';
    for (const [label, value] of rows) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'format-row';
      b.innerHTML = `<span class="f-label">${label}</span><span class="f-value">${value}</span><span class="f-copy">COPY</span>`;
      b.title = 'Copy ' + value;
      b.addEventListener('click', () => copyText(value));
      list.appendChild(b);
    }

    const cr = $('contrastRows');
    cr.innerHTML = '';
    for (const [bg, cls, lbl] of [[{ r: 255, g: 255, b: 255 }, 'on-light', 'on white'], [{ r: 32, g: 32, b: 32 }, 'on-dark', 'on ink']]) {
      const ratio = contrastRatio(c, bg);
      const [verdict, ok] = ratio >= 7 ? ['AAA · body text ✓', true] : ratio >= 4.5 ? ['AA · body text ✓', true]
        : ratio >= 3 ? ['AA large text only', true] : ['Fails text contrast', false];
      const row = document.createElement('div');
      row.className = 'contrast-row';
      row.innerHTML = `<span class="contrast-chip ${cls}" style="background:${hex}">A</span>
        <span class="ratio">${ratio.toFixed(2)}:1</span><span class="verdict">${lbl}</span>
        <span class="badge${ok ? '' : ' fail'}">${verdict}</span>`;
      cr.appendChild(row);
    }

    const shades = $('shades');
    shades.innerHTML = '';
    const scale = [mix(c, { r: 255, g: 255, b: 255 }, 0.8), mix(c, { r: 255, g: 255, b: 255 }, 0.6),
      mix(c, { r: 255, g: 255, b: 255 }, 0.35), mix(c, { r: 255, g: 255, b: 255 }, 0.15),
      { r: c.r, g: c.g, b: c.b },
      mix(c, { r: 0, g: 0, b: 0 }, 0.2), mix(c, { r: 0, g: 0, b: 0 }, 0.4),
      mix(c, { r: 0, g: 0, b: 0 }, 0.6), mix(c, { r: 0, g: 0, b: 0 }, 0.82)];
    for (const s of scale) {
      const sh = hexOf(s);
      const b = document.createElement('button');
      b.style.background = sh; b.title = sh + ' — click to use'; b.setAttribute('aria-label', 'Shade ' + sh);
      b.addEventListener('click', () => { setCurrent({ ...s, a: 1 }); addHistory(s); });
      shades.appendChild(b);
    }
  }

  /* ---------- color wheel ---------- */
  function drawWheel(vPct) {
    const S = wheelCanvas.width, C = S / 2, R = C - 2;
    const img = wctx.createImageData(S, S);
    const d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x - C, dy = y - C, dist = Math.sqrt(dx * dx + dy * dy), o = (y * S + x) * 4;
      if (dist > R) { d[o + 3] = 0; continue; }
      const hue = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
      const sat = (dist / R) * 100;
      const col = hsvToRgb(hue, sat, vPct);
      d[o] = col.r; d[o + 1] = col.g; d[o + 2] = col.b; d[o + 3] = 255;
    }
    wctx.putImageData(img, 0, 0);
    wctx.strokeStyle = 'rgba(32,32,32,.18)'; wctx.lineWidth = 1;
    wctx.beginPath(); wctx.arc(C, C, R - 0.5, 0, 7); wctx.stroke();
  }
  function updateWheelMarker() {
    const hsv = rgbToHsv(state.current.r, state.current.g, state.current.b);
    const rad = (hsv.h * Math.PI) / 180;
    const frac = (hsv.s / 100) * 47;
    const m = $('wheelMarker');
    if (!m) return;
    m.style.left = (50 + Math.cos(rad) * frac) + '%';
    m.style.top = (50 + Math.sin(rad) * frac) + '%';
    m.style.background = hexOf(state.current);
  }
  function wheelPickFromEvent(e) {
    const rect = wheelCanvas.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;
    const dist = clamp(Math.sqrt(dx * dx + dy * dy) * 2, 0, 1);
    const hue = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
    return { ...hsvToRgb(hue, dist * 100, state.wheelV), a: state.current.a };
  }
  let wheelDown = false;
  wheelCanvas.addEventListener('pointerdown', (e) => {
    wheelDown = true; wheelCanvas.setPointerCapture(e.pointerId);
    setCurrent(wheelPickFromEvent(e));
  });
  wheelCanvas.addEventListener('pointermove', (e) => { if (wheelDown) setCurrent(wheelPickFromEvent(e)); });
  const wheelEnd = () => { if (wheelDown) { wheelDown = false; addHistory(state.current); } };
  wheelCanvas.addEventListener('pointerup', wheelEnd);
  wheelCanvas.addEventListener('pointercancel', wheelEnd);
  $('valueRange').addEventListener('input', (e) => {
    state.wheelV = parseInt(e.target.value, 10);
    $('valueVal').textContent = state.wheelV + '%';
    drawWheel(state.wheelV);
    const hsv = rgbToHsv(state.current.r, state.current.g, state.current.b);
    setCurrent({ ...hsvToRgb(hsv.h, hsv.s, state.wheelV), a: state.current.a });
  });
  $('valueRange').addEventListener('change', () => addHistory(state.current));

  const WHEEL_PRESETS = ['#EA2804', '#FF6A3D', '#FFB020', '#EFD243', '#2BB3A3', '#177E8C', '#3D7BFF', '#7C4A6E', '#202020', '#FFFFFF'];
  const wp = $('wheelPresets');
  if (wp) for (const hex of WHEEL_PRESETS) {
    const b = document.createElement('button');
    b.style.background = hex; b.title = hex; b.setAttribute('aria-label', 'Preset color ' + hex);
    b.addEventListener('click', () => { const c = hexToRgb(hex); if (c) { setCurrent(c); addHistory(c); drawWheel(rgbToHsv(c.r, c.g, c.b).v); } });
    wp.appendChild(b);
  }

  function setMode(mode) {
    state.mode = mode;
    if (mode === 'image') requestAnimationFrame(() => positionMarker(state.lastPos.x, state.lastPos.y));
    $('paneImage').hidden = mode !== 'image';
    $('paneWheel').hidden = mode !== 'wheel';
    $('urlRow').style.display = mode === 'image' ? '' : 'none';
    $('tabImageBtn').classList.toggle('is-active', mode === 'image');
    $('tabImageBtn').setAttribute('aria-selected', mode === 'image' ? 'true' : 'false');
    $('tabWheelBtn').classList.toggle('is-active', mode === 'wheel');
    $('tabWheelBtn').setAttribute('aria-selected', mode === 'wheel' ? 'true' : 'false');
    if (mode === 'wheel') {
      const hsv = rgbToHsv(state.current.r, state.current.g, state.current.b);
      state.wheelV = hsv.v;
      $('valueRange').value = hsv.v;
      $('valueVal').textContent = hsv.v + '%';
      drawWheel(state.wheelV);
      updateWheelMarker();
    }
  }
  $('tabImageBtn').addEventListener('click', () => setMode('image'));
  $('tabWheelBtn').addEventListener('click', () => setMode('wheel'));

  /* ---------- harmonies ---------- */
  let harmonyRaf = false;
  function scheduleHarmony() {
    if (harmonyRaf) return;
    harmonyRaf = true;
    requestAnimationFrame(() => { harmonyRaf = false; renderHarmonies(); });
  }
  function renderHarmonies() {
    const grid = $('harmonyGrid');
    if (!grid) return;
    grid.innerHTML = '';
    for (const harm of harmonies(state.current)) {
      const card = document.createElement('article');
      card.className = 'model-card harmony-card';
      const strip = document.createElement('div');
      strip.className = 'harmony-strip';
      for (const col of harm.colors) {
        const hex = hexOf(col);
        const b = document.createElement('button');
        b.style.background = hex;
        b.title = hex + ' — click to copy, loads as picked color';
        const lum = luminance(col.r, col.g, col.b);
        b.innerHTML = `<span style="color:${lum > 0.45 ? '#202020' : '#fff'}">${hex.slice(1)}</span>`;
        b.addEventListener('click', () => { setCurrent({ ...col, a: 1 }); addHistory(col); copyText(hex); });
        strip.appendChild(b);
      }
      const foot = document.createElement('div');
      foot.className = 'harmony-foot';
      foot.innerHTML = `<span class="angles">${harm.angles}</span>`;
      const loadBtn = document.createElement('button');
      loadBtn.className = 'btn btn-outline btn-sm';
      loadBtn.type = 'button';
      loadBtn.textContent = 'Use as palette';
      loadBtn.addEventListener('click', () => {
        state.palette = harm.colors.map((col) => ({ ...col, pct: null, locked: false }));
        markManual();
        renderPalette();
        document.getElementById('palette-heading').scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast(harm.name + ' loaded as your palette — export it below.');
      });
      foot.appendChild(loadBtn);
      card.innerHTML = `<h3>${harm.name}</h3><p>${harm.desc}</p>`;
      card.appendChild(strip);
      card.appendChild(foot);
      grid.appendChild(card);
    }
  }

  /* ---------- contrast checker ---------- */
  function renderContrast() {
    const { fg, bg } = state.contrast;
    const ratio = contrastRatio(fg, bg);
    $('ratioBig').textContent = ratio.toFixed(2) + ':1';
    $('fgSwatch').style.background = hexOf(fg);
    $('bgSwatch').style.background = hexOf(bg);
    const fgIn = $('fgHex'), bgIn = $('bgHex');
    if (document.activeElement !== fgIn) fgIn.value = hexOf(fg).slice(1);
    if (document.activeElement !== bgIn) bgIn.value = hexOf(bg).slice(1);
    const fgp = $('fgPicker'), bgp = $('bgPicker');
    if (document.activeElement !== fgp) fgp.value = hexOf(fg).toLowerCase();
    if (document.activeElement !== bgp) bgp.value = hexOf(bg).toLowerCase();
    const specs = [
      ['AA normal text', 4.5], ['AAA normal text', 7], ['AA large text', 3], ['AAA large text', 4.5], ['UI components', 3],
    ];
    const vb = $('verdictBadges');
    vb.innerHTML = '';
    for (const [label, need] of specs) {
      const pass = ratio >= need;
      const s = document.createElement('span');
      s.className = 'badge' + (pass ? '' : ' fail');
      s.textContent = `${label} · ${pass ? 'Pass' : 'Fail'} (${need}:1)`;
      vb.appendChild(s);
    }
    const pv = $('previewBox');
    pv.style.background = hexOf(bg);
    pv.style.color = hexOf(fg);
  }
  function bindContrastEditor(hexId, pickerId, key) {
    $(hexId).addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const c = hexToRgb($(hexId).value);
      if (c) { state.contrast[key] = c; renderContrast(); }
      else toast('Enter a valid 3 or 6 digit HEX value.');
    });
    $(pickerId).addEventListener('input', (e) => {
      const c = hexToRgb(e.target.value);
      if (c) { state.contrast[key] = c; renderContrast(); }
    });
  }
  bindContrastEditor('fgHex', 'fgPicker', 'fg');
  bindContrastEditor('bgHex', 'bgPicker', 'bg');
  $('fgUsePicked').addEventListener('click', () => { state.contrast.fg = { ...state.current }; renderContrast(); toast('Text color set to picked ' + hexOf(state.current) + '.'); });
  $('bgUsePicked').addEventListener('click', () => { state.contrast.bg = { ...state.current }; renderContrast(); toast('Background set to picked ' + hexOf(state.current) + '.'); });
  $('swapBtn').addEventListener('click', () => {
    const t = state.contrast.fg; state.contrast.fg = state.contrast.bg; state.contrast.bg = t;
    renderContrast();
  });
  $('fixFgBtn').addEventListener('click', () => {
    const fixed = fixContrast(state.contrast.fg, state.contrast.bg, 4.5);
    if (!fixed) { $('fixMsg').textContent = 'Could not reach 4.5:1 by lightness alone.'; return; }
    state.contrast.fg = fixed; renderContrast();
    $('fixMsg').textContent = `Text fixed to ${hexOf(fixed)} — now ${contrastRatio(fixed, state.contrast.bg).toFixed(2)}:1 (AA).`;
  });
  $('fixBgBtn').addEventListener('click', () => {
    const fixed = fixContrast(state.contrast.bg, state.contrast.fg, 4.5);
    if (!fixed) { $('fixMsg').textContent = 'Could not reach 4.5:1 by lightness alone.'; return; }
    state.contrast.bg = fixed; renderContrast();
    $('fixMsg').textContent = `Background fixed to ${hexOf(fixed)} — now ${contrastRatio(state.contrast.fg, fixed).toFixed(2)}:1 (AA).`;
  });

  /* ---------- exports & code well ---------- */
  const paletteHexes = () => state.palette.map((p) => hexOf(p));
  function paletteData() {
    return state.palette.map((p) => {
      const hsl = rgbToHsl(p.r, p.g, p.b);
      return { hex: hexOf(p), rgb: [p.r, p.g, p.b], hsl: [hsl.h, hsl.s, hsl.l],
               name: colorName(p.r, p.g, p.b), coveragePct: p.pct ? round2(p.pct * 100) : null };
    });
  }
  function codeFor(tab) {
    if (!state.palette.length) return '// Pick or extract a color first';
    if (tab === 'tailwind') {
      return '// tailwind.config → theme.extend.colors\n{\n' +
        state.palette.map((p, i) => `  brand${i + 1}: '${hexOf(p)}',`).join('\n') + '\n}';
    }
    if (tab === 'scss') {
      return state.palette.map((p, i) => `$color-${i + 1}: ${hexOf(p)}; // ${colorName(p.r, p.g, p.b)}`).join('\n');
    }
    if (tab === 'json') return JSON.stringify(paletteData(), null, 2);
    return ':root {\n' + state.palette.map((p, i) => `  --color-${i + 1}: ${hexOf(p)}; /* ${colorName(p.r, p.g, p.b)} */`).join('\n') + '\n}';
  }
  function renderCode() {
    const pre = $('codePre');
    if (pre) pre.textContent = codeFor(state.codeTab);
  }
  document.querySelectorAll('.code-tab').forEach((b) => {
    b.addEventListener('click', () => {
      state.codeTab = b.dataset.tab;
      document.querySelectorAll('.code-tab').forEach((x) => {
        x.classList.toggle('is-active', x === b);
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      renderCode();
    });
  });
  $('copyCodeBtn').addEventListener('click', () => copyText(codeFor(state.codeTab), 'Snippet copied (' + state.codeTab + ').'));
  document.querySelectorAll('[data-copy-hex]').forEach((b) => {
    b.addEventListener('click', () => copyText(b.dataset.copyHex, 'Copied ' + b.dataset.copyHex));
  });

  /* ---------- build-your-own palette, gradient, vision, fullscreen ---------- */
  $('addToPaletteBtn').addEventListener('click', () => {
    if (state.palette.length >= 12) { toast('Palette is full (12 colors) — remove one first.'); return; }
    const c = state.current;
    state.palette.push({ r: c.r, g: c.g, b: c.b, pct: null, locked: false });
    markManual();
    renderPalette();
    toast('Added ' + hexOf(c) + ' to your palette.');
  });
  $('replaceModeBtn').addEventListener('click', () => {
    state.replaceMode = !state.replaceMode;
    if (!state.replaceMode) state.replaceArm = null;
    syncReplaceBtn();
    renderPalette();
    toast(state.replaceMode ? 'Replace mode on — click a swatch to arm it, then click the image.' : 'Replace mode off.');
  });
  $('copyPaletteLinkBtn').addEventListener('click', () => copyText(sharePaletteUrl(), 'Palette link copied — it restores this exact palette.'));
  $('copyGradientBtn').addEventListener('click', () => {
    const css = paletteGradientCss();
    if (!css) { toast('Add at least 2 palette colors for a gradient.'); return; }
    copyText('background: ' + css + ';', 'CSS gradient copied.');
  });
  $('visionSel').addEventListener('change', (e) => {
    state.vision = e.target.value;
    const note = $('visionNote');
    if (note) {
      if (state.vision === 'normal') note.hidden = true;
      else {
        note.hidden = false;
        note.textContent = 'Simulating ' + e.target.selectedOptions[0].text + ': swatches and gradient show how they appear; HEX codes remain the original values.';
      }
    }
    renderPalette();
  });
  document.querySelectorAll('#fsBtn, .fs-float').forEach((b) => b.addEventListener('click', () => {
    try {
      const p = stage.requestFullscreen && stage.requestFullscreen();
      if (p && p.catch) p.catch(() => toast('Fullscreen is not available here.'));
    } catch (err) { toast('Fullscreen is not available here.'); }
  }));
  function downloadPalettePng() {
    const n = Math.max(1, state.palette.length);
    const c = document.createElement('canvas'); c.width = n * 220; c.height = 300;
    const g = c.getContext('2d');
    state.palette.forEach((p, i) => {
      const hex = hexOf(p);
      g.fillStyle = hex; g.fillRect(i * 220, 0, 220, 300);
      g.fillStyle = luminance(p.r, p.g, p.b) > 0.55 ? '#202020' : '#ffffff';
      g.font = 'bold 26px monospace'; g.fillText(hex, i * 220 + 18, 258);
      g.font = '16px sans-serif';
      g.fillText(colorName(p.r, p.g, p.b), i * 220 + 18, 232);
      g.fillText(p.pct ? Math.round(p.pct * 100) + '% of image' : '', i * 220 + 18, 280);
    });
    c.toBlob((b) => { if (b) { download('color-palette-from-image.png', b); toast('Palette PNG downloaded.'); } }, 'image/png');
  }

  /* ---------- events: toolbar ---------- */
  $('fileInput').addEventListener('change', (e) => { loadFile(e.target.files[0]); e.target.value = ''; });
  $('urlBtn') && $('urlBtn').addEventListener('click', () => loadUrl($('urlInput').value));
  $('urlInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); loadUrl($('urlInput').value); } });
  $('pasteBtn').addEventListener('click', () => { stage.focus(); toast('Now press Ctrl+V to paste an image from your clipboard.'); });
  $('removeImageBtn').addEventListener('click', removeImage);
  if ('EyeDropper' in window) {
    const openEye = async () => {
      try {
        const res = await new window.EyeDropper().open();
        const c = hexToRgb(res.sRGBHex);
        if (c) { setCurrent(c); addHistory(c); pulseMarker(); toast('Picked from screen: ' + res.sRGBHex.toUpperCase()); }
      } catch (e) { /* user pressed Esc */ }
    };
    document.querySelectorAll('#eyeBtn, .eye-float').forEach((b) => { b.hidden = false; b.addEventListener('click', openEye); });
  }
  $('randomBtn').addEventListener('click', () => { const c = randomColor(false); addHistory(c); toast('Random color: ' + hexOf(c)); });

  /* ---------- dark mode toggle (persisted; OS preference honored on first visit by the head script) ---------- */
  const themeBtn = $('themeToggle');
  function syncThemeBtn() {
    if (!themeBtn) return;
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeBtn.textContent = dark ? '☀' : '☾';
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    themeBtn.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const dark = document.documentElement.getAttribute('data-theme') !== 'dark';
    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('pickhex-theme', dark ? 'dark' : 'light'); } catch (e) { /* private mode */ }
    syncThemeBtn();
    toast(dark ? 'Dark mode on.' : 'Light mode on.');
  });
  syncThemeBtn();
  const doShare = () => { updateURL(true); copyText(shareUrl(), 'Share link copied — it opens with this exact color.'); };
  $('shareBtn').addEventListener('click', doShare);
  const sb2 = $('shareBtn2'); if (sb2) sb2.addEventListener('click', doShare);

  ['dragenter', 'dragover'].forEach((ev) => {
    stage.addEventListener(ev, (e) => { e.preventDefault(); stage.classList.add('dragover'); });
    document.addEventListener(ev, (e) => e.preventDefault());
  });
  ['dragleave', 'drop'].forEach((ev) => stage.addEventListener(ev, (e) => { e.preventDefault(); stage.classList.remove('dragover'); }));
  document.addEventListener('drop', (e) => e.preventDefault());
  stage.addEventListener('drop', (e) => {
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) loadFile(f);
    else { const t = e.dataTransfer && e.dataTransfer.getData('text/uri-list'); if (t) loadUrl(t.split('\n')[0]); }
  });
  document.addEventListener('paste', (e) => {
    const items = e.clipboardData && e.clipboardData.files;
    if (items && items.length) { loadFile(items[0]); toast('Image pasted from clipboard.'); }
  });

  $('countRange').addEventListener('input', (e) => { $('countVal').textContent = e.target.value; extractPalette(); });
  $('sortSel').addEventListener('change', extractPalette);
  $('regenBtn').addEventListener('click', () => { state.seed++; extractPalette(); toast('Palette re-extracted. Locked colors were kept.'); });
  $('brushSel').addEventListener('change', () => pickAt(state.lastPos.x, state.lastPos.y, false));
  $('zoomRange').addEventListener('input', (e) => { canvas.style.width = e.target.value + '%'; });
  $('opacityRange').addEventListener('input', (e) => {
    state.alphaPct = parseInt(e.target.value, 10);
    $('opacityVal').textContent = state.alphaPct + '%';
    state.current.a = state.alphaPct / 100;
    renderPanel();
    updateURL(false);
  });
  $('nativePicker').addEventListener('input', (e) => {
    const c = hexToRgb(e.target.value);
    if (c) { state.current = { ...c, a: state.alphaPct / 100 }; renderPanel(); scheduleHarmony(); }
  });
  $('nativePicker').addEventListener('change', () => addHistory(state.current));
  $('hexInput').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const c = hexToRgb(e.target.value);
    if (c) { setCurrent({ ...c, a: c.a != null && c.a !== 1 ? c.a : state.alphaPct / 100 }); addHistory(state.current); }
    else toast('Enter a valid 3, 6 or 8 digit HEX value.');
  });

  $('copyAllHex').addEventListener('click', () => copyText(paletteHexes().join('\n'), 'Palette HEX codes copied (' + state.palette.length + ' colors).'));
  $('dlJsonBtn').addEventListener('click', () => {
    download('palette-from-image.json', new Blob([JSON.stringify(paletteData(), null, 2)], { type: 'application/json' }));
    toast('palette-from-image.json downloaded.');
  });
  $('dlPngBtn').addEventListener('click', downloadPalettePng);

  /* ---------- procedural sample images (work offline) ---------- */
  function mulberry(seed) {
    let t = seed >>> 0;
    return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
  }
  function makeSample(kind) {
    const c = document.createElement('canvas'); c.width = 960; c.height = 640;
    const g = c.getContext('2d');
    const rnd = mulberry(kind === 'sunset' ? 7 : kind === 'bauhaus' ? 42 : 99);
    if (kind === 'sunset') {
      const sky = g.createLinearGradient(0, 0, 0, 430);
      sky.addColorStop(0, '#22315e'); sky.addColorStop(0.55, '#c94f6d'); sky.addColorStop(1, '#ff8c42');
      g.fillStyle = sky; g.fillRect(0, 0, 960, 430);
      g.fillStyle = 'rgba(255,210,63,.35)'; g.beginPath(); g.arc(480, 330, 120, 0, 7); g.fill();
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(480, 330, 74, 0, 7); g.fill();
      const ridge = (base, amp, col, off) => {
        g.fillStyle = col; g.beginPath(); g.moveTo(0, base);
        for (let x = 0; x <= 960; x += 80) g.lineTo(x, base - Math.abs(Math.sin(x * 0.011 + off)) * amp - rnd() * 24);
        g.lineTo(960, base + 160); g.lineTo(0, base + 160); g.fill();
      };
      ridge(430, 130, '#3d4a7a', 1); ridge(470, 100, '#1d3557', 4);
      const sea = g.createLinearGradient(0, 430, 0, 640);
      sea.addColorStop(0, '#ff8c42'); sea.addColorStop(0.4, '#7c4a6e'); sea.addColorStop(1, '#173f5f');
      g.fillStyle = sea; g.fillRect(0, 430, 960, 210);
      g.strokeStyle = 'rgba(255,235,200,.75)'; g.lineWidth = 3;
      for (let i = 0; i < 46; i++) {
        const y = 445 + rnd() * 185, x = 480 + (rnd() - 0.5) * (120 + (y - 430) * 1.6), len = 14 + rnd() * 46;
        g.beginPath(); g.moveTo(x - len / 2, y); g.lineTo(x + len / 2, y); g.stroke();
      }
      g.fillStyle = '#101a30'; g.fillRect(0, 560, 960, 80);
      g.fillStyle = '#0b1220';
      for (let i = 0; i < 9; i++) { const x = 60 + i * 105 + rnd() * 30; g.beginPath(); g.moveTo(x, 560); g.lineTo(x + 14, 500 - rnd() * 22); g.lineTo(x + 28, 560); g.fill(); }
      g.strokeStyle = '#141a2e'; g.lineWidth = 2.5;
      for (const [bx, by, s] of [[250, 150, 13], [300, 122, 10], [700, 170, 12], [660, 140, 9]]) {
        g.beginPath(); g.arc(bx - s, by, s, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
        g.beginPath(); g.arc(bx + s, by, s, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      }
    } else if (kind === 'bauhaus') {
      g.fillStyle = '#f4ead8'; g.fillRect(0, 0, 960, 640);
      g.fillStyle = '#e63946'; g.beginPath(); g.arc(340, 300, 155, 0, 7); g.fill();
      g.fillStyle = '#1d4ed8'; g.beginPath(); g.arc(760, 430, 170, Math.PI, 0); g.lineTo(930, 430); g.fill();
      g.fillStyle = '#ffb020'; g.beginPath(); g.moveTo(560, 120); g.lineTo(760, 120); g.lineTo(660, 300); g.fill();
      g.fillStyle = '#2bb3a3'; g.beginPath(); g.arc(880, 80, 110, 0, Math.PI / 2); g.lineTo(880, 80); g.fill();
      g.fillStyle = '#14171c';
      g.fillRect(40, 500, 420, 34); g.fillRect(40, 552, 280, 34); g.fillRect(640, 520, 280, 26);
      g.beginPath(); g.arc(150, 160, 62, 0, 7); g.fill();
      g.strokeStyle = '#14171c'; g.lineWidth = 10;
      g.beginPath(); g.moveTo(40, 230); g.lineTo(880, 230); g.stroke();
      g.fillStyle = '#7c4a6e'; g.fillRect(500, 470, 90, 90);
      g.fillStyle = '#f4ead8'; g.beginPath(); g.arc(545, 515, 26, 0, 7); g.fill();
    } else {
      const sky = g.createLinearGradient(0, 0, 0, 260);
      sky.addColorStop(0, '#9fd8e8'); sky.addColorStop(1, '#e8fbff');
      g.fillStyle = sky; g.fillRect(0, 0, 960, 260);
      g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(790, 95, 52, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.92)';
      for (const [cx, cy, s] of [[180, 90, 1], [430, 60, 0.7], [620, 140, 0.8]]) {
        for (const [dx, dy, r] of [[0, 0, 46], [-44, 8, 32], [46, 10, 36], [8, -18, 34]]) {
          g.beginPath(); g.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); g.fill();
        }
      }
      const bands = ['#2bb3a3', '#1f9d8f', '#177e8c', '#0f5e73', '#0b3b52'];
      bands.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, 250 + i * 62, 960, 64); });
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4;
      for (let i = 0; i < 60; i++) {
        const x = rnd() * 960, y = 260 + rnd() * 290, r = 10 + rnd() * 22;
        g.beginPath(); g.arc(x, y, r, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
      }
      g.fillStyle = '#f2d5a0'; g.beginPath(); g.moveTo(0, 640);
      g.lineTo(0, 560); g.quadraticCurveTo(320, 520, 620, 575); g.quadraticCurveTo(820, 605, 960, 575); g.lineTo(960, 640); g.fill();
      g.strokeStyle = '#ff5d47'; g.lineWidth = 9; g.lineCap = 'round';
      for (const bx of [140, 210, 760, 830]) {
        g.beginPath(); g.moveTo(bx, 620); g.quadraticCurveTo(bx - 18, 560, bx - 30, 525); g.stroke();
        g.beginPath(); g.moveTo(bx, 620); g.quadraticCurveTo(bx + 6, 565, bx + 26, 540); g.stroke();
        g.fillStyle = '#ff8c69';
        for (const [dx, dy] of [[-30, 522], [26, 537], [-6, 548]]) { g.beginPath(); g.arc(bx + dx, dy, 10, 0, 7); g.fill(); }
      }
      g.fillStyle = '#ff7a59';
      for (const [fx, fy, s] of [[330, 360, 1], [560, 420, 0.75], [700, 330, 0.85], [230, 440, 0.6]]) {
        g.beginPath(); g.ellipse(fx, fy, 26 * s, 13 * s, 0, 0, 7); g.fill();
        g.beginPath(); g.moveTo(fx - 24 * s, fy); g.lineTo(fx - 44 * s, fy - 14 * s); g.lineTo(fx - 44 * s, fy + 14 * s); g.fill();
        g.fillStyle = '#0b1220'; g.beginPath(); g.arc(fx + 16 * s, fy - 2 * s, 2.6 * s, 0, 7); g.fill();
        g.fillStyle = '#ff7a59';
      }
    }
    return c;
  }
  document.querySelectorAll('[data-sample]').forEach((b) => {
    b.addEventListener('click', () => {
      const kind = b.dataset.sample;
      setMode('image');
      setSource(makeSample(kind), { name: kind === 'sunset' ? 'Sample — sunset over water' : kind === 'bauhaus' ? 'Sample — abstract geometric art' : 'Sample — ocean reef' });
      toast('Sample image loaded — click anywhere to pick a color.');
    });
  });

  /* ---------- sample photo gallery (real photos bundled with the site) ---------- */
  function photoSrcOf(btn) {
    const i = btn.querySelector('img');
    return i ? (i.currentSrc || i.src) : '';
  }
  document.querySelectorAll('.photo-card').forEach((b) => {
    b.addEventListener('click', () => {
      setMode('image');
      loadUrl(photoSrcOf(b));
      document.getElementById('tool').scrollIntoView({ behavior: 'smooth' });
      toast((b.dataset.photoName || 'Photo') + ' loaded — click any pixel to pick its color.');
    });
  });

  const heroBtn = $('heroPhotoBtn');
  if (heroBtn) heroBtn.addEventListener('click', () => {
    setMode('image');
    loadUrl(photoSrcOf(heroBtn));
    document.getElementById('tool').scrollIntoView({ behavior: 'smooth' });
    toast('Hero photo loaded — click any pixel to pick its color.');
  });

  /* ---------- tool sample options (real Sunset / Abstract / Ocean photos) ---------- */
  document.querySelectorAll('.sample-chip').forEach((b) => {
    b.addEventListener('click', () => {
      setMode('image');
      loadUrl(b.dataset.full || photoSrcOf(b));
      toast((b.dataset.toolName || 'Photo') + ' loaded — click any pixel to pick its color.');
    });
  });

  /* ---------- boot ---------- */
  /* Capture shared ?color= BEFORE any pick can rewrite the URL. */
  let sharedColor = null, paletteParamColors = null;
  try {
    const sp = new URLSearchParams(location.search);
    sharedColor = parseColorParam(sp.get('color'));
    const pal = sp.get('palette');
    if (pal) {
      const cols = pal.split('-').map((s) => hexToRgb(s)).filter(Boolean).slice(0, 12);
      if (cols.length) paletteParamColors = cols;
    }
  } catch (e) { /* ignore malformed params */ }
  const storedPalette = loadStoredPalette();
  renderHistory();
  drawLoupe(0, 0);
  drawWheel(100);
  const finishBoot = () => {
    if (paletteParamColors && paletteParamColors.length) {
      state.palette = paletteParamColors.map((c) => ({ r: c.r, g: c.g, b: c.b, pct: null, locked: false }));
      state.paletteManual = true;
    } else if (storedPalette && storedPalette.length) {
      state.palette = storedPalette;
      state.paletteManual = true;
    }
    if (state.paletteManual) renderPalette();
    if (sharedColor) {
      setCurrent(sharedColor);
      state.contrast.fg = { r: sharedColor.r, g: sharedColor.g, b: sharedColor.b };
    }
    state.urlReady = true;
    updateURL(true);
    renderContrast();
    renderHarmonies();
    updateWheelMarker();
  };
  /* Boot with the Sunset photo (Chicago skyline at golden hour) by default.
     The procedural scene remains only as a fallback if the photo cannot load. */
  const bootImg = new Image();
  bootImg.onload = () => { setSource(bootImg, { name: 'Sunset photo' }); finishBoot(); };
  bootImg.onerror = () => { setSource(makeSample('sunset'), { name: 'Sample — sunset over water' }); finishBoot(); };
  bootImg.src = 'images/sunset-1280.webp';
}
