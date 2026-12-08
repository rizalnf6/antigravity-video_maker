import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Satu Gorengan Terakhir"
// Shared by model_sheet.html AND index.html for 100% G7 consistency!
// Outline: #1A1A1A (6-8px), flat 2D cartoon inside 3D lit world.
// ZERO mouth animation! Hands ALWAYS have 5 fingers (G15).
// ============================================================================

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function makeCanvasTex(w, h, drawFn) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return { tex, cv, ctx };
}

// ---------- 5-FINGER CARTOON HAND HELPER (G15: ALWAYS 5 FINGERS!) ----------
export function drawFiveFingerHand(ctx, cx, cy, skin, scale = 1.0, side = 1, open = true) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(side * scale, scale);
  ctx.fillStyle = skin;
  ctx.strokeStyle = '#1A1A1A';
  ctx.lineWidth = 6.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  roundRect(ctx, -18, -14, 34, 28, 12);
  ctx.fill(); ctx.stroke();

  if (open) {
    const fingers = [
      { x: -20, y: -2, w: 10, h: 20, rot: -0.65 },
      { x: -13, y: 12, w: 9,  h: 22, rot: -0.18 },
      { x: -4,  y: 14, w: 9,  h: 25, rot: -0.04 },
      { x: 5,   y: 13, w: 9,  h: 23, rot:  0.08 },
      { x: 13,  y: 10, w: 8,  h: 19, rot:  0.22 },
    ];
    fingers.forEach((f) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      roundRect(ctx, -f.w / 2, 0, f.w, f.h, f.w * 0.48);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });
  } else {
    for (let i = 0; i < 4; i++) {
      roundRect(ctx, -15 + i * 8.5, 4, 8.5, 14, 4);
      ctx.fill(); ctx.stroke();
    }
    ctx.save();
    ctx.translate(-17, -2);
    ctx.rotate(-0.45);
    roundRect(ctx, -5, 0, 10, 17, 5);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

const SKIN_MAP = {
  ayah: '#B9794B',
  ibu: '#C98F5C',
  kakak: '#C98F5C',
  arka: '#C98F5C',
  nenek: '#C99062',
};

// ---------- SHARED FACE & EXPRESSION RENDERER (6 expressions, ZERO mouth animation!) ----------
// charId: 'ayah' | 'ibu' | 'kakak' | 'arka' | 'nenek'
export function drawCharacterHead(ctx, charId, opts = {}) {
  const { expr = 'netral', tears = 0, view = 'front', lookX = 0 } = opts;
  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 216, r = charId === 'arka' ? 88 : 82;
  const skin = SKIN_MAP[charId];
  const outline = '#1A1A1A';
  const fShift = view === 'side' ? 36 : (view === 'three_quarter' ? 18 : lookX * 7);

  // Back hair bun (Ibu) or white kerudung drape (Nenek)
  if (charId === 'ibu') {
    ctx.fillStyle = '#23262E'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    const bx = view === 'side' ? cx - 86 : cx;
    const by = view === 'side' ? cy - 22 : cy - 88;
    ctx.beginPath(); ctx.arc(bx, by, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (charId === 'nenek') {
    // White kerudung ("kerudung putih") wrapping head & shoulders
    ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, r + 18, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(cx + r + 24, cy + 85, cx + r + 10, cy + 122);
    ctx.lineTo(cx - r - 10, cy + 122);
    ctx.quadraticCurveTo(cx - r - 24, cy + 85, cx - r - 18, cy + 10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  if (view === 'back') {
    ctx.fillStyle = charId === 'nenek' ? '#F8FAFC' : '#23262E';
    ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return;
  }

  // Ears (covered by kerudung for Nenek)
  if (charId !== 'nenek') {
    ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    if (view !== 'side') {
      ctx.beginPath(); ctx.arc(cx - r + 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + r - 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(cx - 14, cy + 8, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // Face circle (extra chubby round cheeks for Arka!)
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  ctx.beginPath();
  if (charId === 'arka') {
    ctx.ellipse(cx, cy + 4, r + 6, r - 2, 0, 0, Math.PI * 2);
  } else {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  }
  ctx.fill(); ctx.stroke();

  // Warm flush
  if (expr === 'menangis' || expr === 'lega' || expr === 'senyum_tipis' || charId === 'arka') {
    ctx.fillStyle = charId === 'arka' ? 'rgba(244, 114, 182, 0.28)' : 'rgba(235, 118, 118, 0.24)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 44 + fShift * 0.4, cy + 20, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 44 + fShift * 0.4, cy + 20, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Hair / Kerudung top
  ctx.strokeStyle = outline; ctx.lineWidth = 9;
  if (charId === 'nenek') {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, r + 8, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 6, cy - 6);
    ctx.fill(); ctx.stroke();
  } else if (charId === 'arka') {
    // Arka short hair + signature cute front tuft ("jambul")!
    ctx.fillStyle = '#1E2028';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 4, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 2, cy - 12);
    ctx.fill(); ctx.stroke();
    // Jambul curl
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - r + 4);
    ctx.quadraticCurveTo(cx - 4, cy - r - 38, cx + 26, cy - r - 22);
    ctx.quadraticCurveTo(cx + 12, cy - r - 4, cx + 12, cy - r + 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (charId === 'kakak') {
    ctx.fillStyle = '#1E2028';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 6, Math.PI * 1.02, Math.PI * 1.98);
    ctx.lineTo(cx + 38, cy - 30); ctx.lineTo(cx, cy - 48); ctx.lineTo(cx - 38, cy - 30);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (charId === 'ibu') {
    ctx.fillStyle = '#23262E';
    ctx.beginPath();
    ctx.arc(cx, cy - 14, r + 5, Math.PI * 1.0, Math.PI * 2.0);
    ctx.quadraticCurveTo(cx + 32, cy - 34, cx + fShift * 0.2, cy - 58);
    ctx.quadraticCurveTo(cx - 32, cy - 34, cx - r - 4, cy - 14);
    ctx.fill(); ctx.stroke();
  } else {
    // Ayah short hair + slight temples
    ctx.fillStyle = '#23262E';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 4, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 2, cy - 12);
    ctx.fill(); ctx.stroke();
  }

  // Eyes & eyebrows (ZERO mouth animation!)
  const ey = cy - 2;
  const exL = view === 'side' ? cx + 25 : cx - 29 + fShift;
  const exR = view === 'side' ? cx + 25 : cx + 29 + fShift;
  const drawLeft = view !== 'side';

  ctx.strokeStyle = outline; ctx.fillStyle = outline; ctx.lineCap = 'round';
  const drawOneEye = (ex) => {
    if (expr === 'lega' || expr === 'senyum_tipis') {
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(ex, ey + 9, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === 'kaget') {
      ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ex, ey, 15.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex + lookX * 2, ey, 6, 0, Math.PI * 2); ctx.fill();
    } else if (expr === 'menangis') {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey + 2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.arc(ex - 3, ey - 1.5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.ellipse(ex, ey + 12, 11.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex - 2.6, ey - 2.6, 3.0, 0, Math.PI * 2); ctx.fill();
    }
  };
  if (drawLeft) drawOneEye(exL);
  drawOneEye(exR);

  // Nenek's round glasses ("kacamata bulat")
  if (charId === 'nenek') {
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.6;
    if (drawLeft) {
      ctx.beginPath(); ctx.arc(exL, ey, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exL + 22, ey - 2); ctx.lineTo(exR - 22, ey - 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(exR, ey, 22, 0, Math.PI * 2); ctx.stroke();
  }

  // Eyebrows
  ctx.strokeStyle = outline; ctx.lineWidth = 7.5;
  const by = ey - (charId === 'nenek' ? 28 : 22);
  ctx.beginPath();
  if (expr === 'sedih' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 15, by + 6); ctx.lineTo(exL + 13, by - 7); }
    ctx.moveTo(exR - 13, by - 7); ctx.lineTo(exR + 15, by + 6);
  } else if (expr === 'kaget') {
    if (drawLeft) { ctx.moveTo(exL - 15, by - 10); ctx.quadraticCurveTo(exL, by - 18, exL + 15, by - 10); }
    ctx.moveTo(exR - 15, by - 10); ctx.quadraticCurveTo(exR, by - 18, exR + 15, by - 10);
  } else if (expr === 'lega' || expr === 'senyum_tipis') {
    if (drawLeft) { ctx.moveTo(exL - 14, by - 2); ctx.quadraticCurveTo(exL, by - 9, exL + 14, by - 2); }
    ctx.moveTo(exR - 14, by - 2); ctx.quadraticCurveTo(exR, by - 9, exR + 14, by - 2);
  } else {
    if (drawLeft) { ctx.moveTo(exL - 14, by); ctx.lineTo(exL + 14, by); }
    ctx.moveTo(exR - 14, by); ctx.lineTo(exR + 14, by);
  }
  ctx.stroke();

  // Subtle mustache for Ayah
  if (charId === 'ayah') {
    ctx.fillStyle = '#1E2028';
    ctx.beginPath(); ctx.ellipse(cx + fShift * 0.75, cy + 26, 20, 6.5, 0, Math.PI, Math.PI * 2); ctx.fill();
  }

  // STATIC NEUTRAL CLOSED LINE MOUTH (NO MOUTH ANIMATION!)
  ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 12 + fShift * 0.6, cy + 40);
  ctx.lineTo(cx + 12 + fShift * 0.6, cy + 40);
  ctx.stroke();
}

// ---------- SHARED BODY RENDERERS ----------
export function drawAyahBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 88 : 132;

  // Bare ankles & house sandals
  const legPos = view === 'side' ? [cx] : [cx - 46, cx + 46];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#B9794B'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 18, h * 0.80, 36, h * 0.12, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1E293B';
    roundRect(ctx, lx - 26, h * 0.90, 52, 24, 10); ctx.fill(); ctx.stroke();
  });

  // Red plaid sarung ("sarung kotak merah")
  ctx.save();
  roundRect(ctx, cx - hw * 0.92, h * 0.54, hw * 1.84, h * 0.30, 14);
  ctx.fillStyle = '#991B1B'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 10;
  for (let gx = cx - 150; gx <= cx + 150; gx += 34) { ctx.beginPath(); ctx.moveTo(gx, h * 0.52); ctx.lineTo(gx, h * 0.86); ctx.stroke(); }
  for (let gy = h * 0.56; gy <= h * 0.85; gy += 32) { ctx.beginPath(); ctx.moveTo(cx - 150, gy); ctx.lineTo(cx + 150, gy); ctx.stroke(); }
  ctx.strokeStyle = '#FCA5A5'; ctx.lineWidth = 3;
  for (let gx = cx - 134; gx <= cx + 150; gx += 68) { ctx.beginPath(); ctx.moveTo(gx, h * 0.52); ctx.lineTo(gx, h * 0.86); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.stroke();
  ctx.restore();

  // Dark navy tee #1F3C88 with rounded pot belly ("perut buncit")
  ctx.fillStyle = '#1F3C88'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.82, h * 0.22);
  ctx.lineTo(cx + hw * 0.82, h * 0.22);
  ctx.quadraticCurveTo(cx + hw * 1.15, h * 0.44, cx + hw * 0.94, h * 0.58);
  ctx.lineTo(cx - hw * 0.94, h * 0.58);
  ctx.quadraticCurveTo(cx - hw * 1.15, h * 0.44, cx - hw * 0.82, h * 0.22);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Small white towel over right shoulder ("handuk kecil di bahu")
  ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
  roundRect(ctx, cx - hw * 0.72, h * 0.19, 44, 118, 12);
  ctx.fill(); ctx.stroke();
}

export function drawIbuBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 78 : 114;
  const legPos = view === 'side' ? [cx] : [cx - 40, cx + 40];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#C98F5C'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, lx - 16, h * 0.86, 32, 32, 8); ctx.fill(); ctx.stroke();
  });
  // Light purple daster #B89BD6
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.80, h * 0.22);
  ctx.lineTo(cx + hw * 0.80, h * 0.22);
  ctx.quadraticCurveTo(cx + hw * 1.08, h * 0.60, cx + hw * 0.98, h * 0.89);
  ctx.lineTo(cx - hw * 0.98, h * 0.89);
  ctx.quadraticCurveTo(cx - hw * 1.08, h * 0.60, cx - hw * 0.80, h * 0.22);
  ctx.closePath();
  ctx.fillStyle = '#B89BD6'; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.stroke();
  // Cute cream dot border
  ctx.fillStyle = '#F3E8FF';
  for (let fx = cx - 72; fx <= cx + 72; fx += 36) {
    for (let fy = h * 0.34; fy <= h * 0.80; fy += 54) {
      ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawKakakBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 72 : 102;
  // Gray sweatpants + slippers
  const legPos = view === 'side' ? [cx] : [cx - 40, cx + 40];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#64748B'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 23, h * 0.56, 46, h * 0.34, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1E293B';
    roundRect(ctx, lx - 27, h * 0.89, 54, 24, 10); ctx.fill(); ctx.stroke();
  });
  // Green jersey #2E8B57 with white collar stripe
  ctx.fillStyle = '#2E8B57'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.92, h * 0.22, hw * 1.84, h * 0.38, 20); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx - 28, h * 0.23); ctx.lineTo(cx, h * 0.29); ctx.lineTo(cx + 28, h * 0.23); ctx.stroke();
  // Headset resting around neck ("headset di leher")
  ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx, h * 0.22, 42, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.fillStyle = '#38BDF8'; ctx.strokeStyle = outline; ctx.lineWidth = 5;
  roundRect(ctx, cx - 50, h * 0.23, 20, 28, 7); ctx.fill(); ctx.stroke();
  roundRect(ctx, cx + 30, h * 0.23, 20, 28, 7); ctx.fill(); ctx.stroke();
}

export function drawArkaBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 76 : 108;
  // Shorts + cute sneakers
  const legPos = view === 'side' ? [cx] : [cx - 38, cx + 38];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#334155'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 24, h * 0.56, 48, h * 0.16, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C98F5C';
    roundRect(ctx, lx - 16, h * 0.70, 32, h * 0.19, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    roundRect(ctx, lx - 24, h * 0.88, 48, 24, 10); ctx.fill(); ctx.stroke();
  });
  // Lemon yellow tee #F2E04A
  ctx.fillStyle = '#F2E04A'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.90, h * 0.22, hw * 1.80, h * 0.37, 22); ctx.fill(); ctx.stroke();
}

export function drawNenekBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 80 : 114;
  // Sandals
  const legPos = view === 'side' ? [cx] : [cx - 38, cx + 38];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#5C3D24'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, lx - 24, h * 0.88, 48, 22, 9); ctx.fill(); ctx.stroke();
  });
  // Dark batik kain skirt
  ctx.fillStyle = '#4A3222'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  roundRect(ctx, cx - hw * 0.86, h * 0.56, hw * 1.72, h * 0.34, 12); ctx.fill(); ctx.stroke();
  // Brown kebaya #8B5E3C
  ctx.fillStyle = '#8B5E3C'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - hw * 0.92, h * 0.22, hw * 1.84, h * 0.40, 18); ctx.fill(); ctx.stroke();
  // White kerudung chest triangle drape
  ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - 76, h * 0.19); ctx.lineTo(cx, h * 0.37); ctx.lineTo(cx + 76, h * 0.19);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

// ---------- 3D CHARACTER RIG FACTORY ----------
export function createCharacter(charId) {
  const heights = { ayah: 1.66, ibu: 1.56, kakak: 1.66, arka: 1.18, nenek: 1.50 };
  const widths  = { ayah: 1.10, ibu: 1.00, kakak: 0.92, arka: 0.98, nenek: 1.02 };
  const sleeveCols = { ayah: '#1F3C88', ibu: '#B89BD6', kakak: '#2E8B57', arka: '#F2E04A', nenek: '#8B5E3C' };
  const h = heights[charId];
  const wScale = widths[charId];
  const skin = SKIN_MAP[charId];
  const root = new THREE.Group();

  const bodyCv = document.createElement('canvas'); bodyCv.width = 512; bodyCv.height = 768;
  const bodyCtx = bodyCv.getContext('2d');
  const bodyTex = new THREE.CanvasTexture(bodyCv); bodyTex.colorSpace = THREE.SRGBColorSpace;
  let lastBodyKey = '';
  function setBody(opts = {}) {
    const key = JSON.stringify(opts);
    if (key === lastBodyKey) return;
    lastBodyKey = key;
    if (charId === 'ayah') drawAyahBody(bodyCtx, 512, 768, opts);
    else if (charId === 'ibu') drawIbuBody(bodyCtx, 512, 768, opts);
    else if (charId === 'kakak') drawKakakBody(bodyCtx, 512, 768, opts);
    else if (charId === 'arka') drawArkaBody(bodyCtx, 512, 768, opts);
    else drawNenekBody(bodyCtx, 512, 768, opts);
    bodyTex.needsUpdate = true;
  }
  setBody({});

  const bodyMat = new THREE.MeshStandardMaterial({
    map: bodyTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
    roughness: 0.78, emissive: new THREE.Color('#2d2938'), emissiveIntensity: 0.25,
  });
  const bodyMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.78 * wScale, h * 1.12), bodyMat);
  bodyMesh.position.y = h * 0.56; bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  const headCv = document.createElement('canvas'); headCv.width = 384; headCv.height = 384;
  const headCtx = headCv.getContext('2d');
  const headTex = new THREE.CanvasTexture(headCv); headTex.colorSpace = THREE.SRGBColorSpace;
  let lastFaceKey = '';
  function setFace(expr = 'netral', tears = 0, view = 'front', lookX = 0) {
    const tq = Math.round(tears * 12) / 12;
    const key = `${expr}|${tq}|${view}|${Math.round(lookX * 4)}`;
    if (key === lastFaceKey) return;
    lastFaceKey = key;
    drawCharacterHead(headCtx, charId, { expr, tears: tq, view, lookX });
    headTex.needsUpdate = true;
  }
  setFace('netral', 0, 'front', 0);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, h * 0.86, 0.045);
  const headMat = new THREE.MeshStandardMaterial({
    map: headTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide,
    roughness: 0.72, emissiveMap: headTex, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.44,
  });
  const headMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * (charId === 'arka' ? 0.56 : 0.45), h * (charId === 'arka' ? 0.56 : 0.45)), headMat);
  headMesh.position.y = h * 0.14; headMesh.castShadow = true;
  headPivot.add(headMesh);
  root.add(headPivot);

  function makeArm(side) {
    const piv = new THREE.Group();
    piv.position.set(side * h * 0.165 * wScale, h * 0.78, 0.065);
    const armCv = document.createElement('canvas'); armCv.width = 180; armCv.height = 420;
    const armCtx = armCv.getContext('2d');
    const armTex = new THREE.CanvasTexture(armCv); armTex.colorSpace = THREE.SRGBColorSpace;
    const sleeveCol = sleeveCols[charId];
    armCtx.lineCap = 'round';
    if (charId === 'nenek') {
      armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 44;
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 315); armCtx.stroke();
      armCtx.strokeStyle = sleeveCol; armCtx.lineWidth = 28;
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 315); armCtx.stroke();
    } else {
      armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 40;
      armCtx.beginPath(); armCtx.moveTo(90, 145); armCtx.lineTo(90, 315); armCtx.stroke();
      armCtx.strokeStyle = skin; armCtx.lineWidth = 24;
      armCtx.beginPath(); armCtx.moveTo(90, 145); armCtx.lineTo(90, 315); armCtx.stroke();
      armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 48;
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 165); armCtx.stroke();
      armCtx.strokeStyle = sleeveCol; armCtx.lineWidth = 32;
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 165); armCtx.stroke();
    }
    drawFiveFingerHand(armCtx, 90, 342, skin, 1.05, side, true);
    armTex.needsUpdate = true;

    const mat = new THREE.MeshStandardMaterial({
      map: armTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8,
      emissive: new THREE.Color('#252d38'), emissiveIntensity: 0.24,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.21, h * 0.46), mat);
    mesh.position.y = -h * 0.17; mesh.castShadow = true;
    piv.add(mesh);
    return piv;
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);
  root.add(armL, armR);

  const bubbleAnchor = new THREE.Object3D();
  bubbleAnchor.position.set(0, h * 1.25, 0.08);
  root.add(bubbleAnchor);

  return { root, bodyMesh, headPivot, headMesh, armL, armR, bubbleAnchor, setFace, setBody, height: h };
}

// ============================================================================
// LOCKED CANONICAL 3D PROPS ("Satu Gorengan Terakhir")
// ============================================================================

// Helper texture untuk bakwan goreng garing bertekstur kol & wortel!
function makeBakwanTex() {
  return makeCanvasTex(360, 360, (ctx, w, h) => {
    ctx.fillStyle = '#D97706'; ctx.beginPath(); ctx.arc(w/2, h/2, 165, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#92400E'; ctx.lineWidth = 10; ctx.stroke();
    // Golden crispy batter highlights
    ctx.fillStyle = '#F59E0B';
    for (let i = 0; i < 36; i++) {
      const a = (i * 2.3999), rad = Math.sqrt(i / 36) * 135;
      ctx.beginPath(); ctx.arc(w/2 + Math.cos(a) * rad, h/2 + Math.sin(a) * rad, 14, 0, Math.PI * 2); ctx.fill();
    }
    // Shredded cabbage (pale cream-green) & carrot bits (bright orange)
    for (let i = 0; i < 24; i++) {
      const a = (i * 1.9), rad = (0.2 + (i % 7) * 0.11) * 140;
      ctx.save(); ctx.translate(w/2 + Math.cos(a) * rad, h/2 + Math.sin(a) * rad); ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? '#ECFCCB' : '#EA580C';
      ctx.fillRect(-16, -4, 32, 8);
      ctx.restore();
    }
  }).tex;
}

// 1. Piring Seng Putih Bergaris Biru + Bakwan Utuh ATAU 4 Potongan Sama Besar (TITIK RAWAN S4!)
export function makeBakwanPlate3D() {
  const g = new THREE.Group();
  const plateTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#F8FAFC'; ctx.beginPath(); ctx.arc(256, 256, 246, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(256, 256, 230, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#1E40AF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(256, 256, 175, 0, Math.PI * 2); ctx.stroke();
  }).tex;
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.045, 28),
    [new THREE.MeshStandardMaterial({ color: '#E2E8F0' }), new THREE.MeshBasicMaterial({ map: plateTex }), new THREE.MeshStandardMaterial({ color: '#E2E8F0' })]
  );
  plate.position.y = 0.022; plate.receiveShadow = true;

  const bTex = makeBakwanTex();
  const bakwanMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.65 });

  // Whole bakwan (S1-S3)
  const wholeGroup = new THREE.Group();
  const wholeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.155, 0.055, 24), bakwanMat);
  wholeDisc.position.y = 0.068; wholeDisc.castShadow = true;
  wholeGroup.add(wholeDisc);

  // 4 IDENTICAL 90-degree quadrant quarters (TITIK RAWAN: empat potongan benar-benar sama besar!)
  const splitGroup = new THREE.Group();
  splitGroup.visible = false;
  const quarters = [];
  for (let qi = 0; qi < 4; qi++) {
    const qGeo = new THREE.CylinderGeometry(0.15, 0.155, 0.055, 12, 1, false, qi * Math.PI / 2, Math.PI / 2);
    const qMesh = new THREE.Mesh(qGeo, bakwanMat);
    qMesh.castShadow = true;
    qMesh.position.set(0, 0.068, 0);
    splitGroup.add(qMesh);
    quarters.push({ mesh: qMesh, dirX: Math.cos(qi * Math.PI / 2 + Math.PI / 4), dirZ: -Math.sin(qi * Math.PI / 2 + Math.PI / 4) });
  }

  function setSplit(sep01, hideMask = [false, false, false, false]) {
    if (sep01 <= 0.001) {
      wholeGroup.visible = true; splitGroup.visible = false;
    } else {
      wholeGroup.visible = false; splitGroup.visible = true;
      quarters.forEach((q, i) => {
        q.mesh.visible = !hideMask[i];
        const angle = (i * Math.PI) / 2 + Math.PI / 4;
        q.mesh.position.set(Math.sin(angle) * sep01 * 0.085, 0.068, Math.cos(angle) * sep01 * 0.085);
      });
    }
  }

  g.add(plate, wholeGroup, splitGroup);
  return { group: g, setSplit };
}

// 2. Sendok Perak 3D
export function makeSpoon3D() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.78, roughness: 0.25 });
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.012, 0.28), mat);
  handle.position.z = 0.14;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.016, 16), mat);
  bowl.scale.set(0.75, 1, 1.25); bowl.position.z = -0.02;
  g.add(handle, bowl);
  return g;
}

// 3. Baskom Enamel Putih Bertulisan "BAKWAN NEK MIN" Penuh Bakwan Mengepul!
export function makeBakwanBasin3D() {
  const g = new THREE.Group();
  const labelTex = makeCanvasTex(1024, 320, (ctx, w, h) => {
    ctx.fillStyle = '#F8FAFC'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1D4ED8'; ctx.fillRect(0, 0, w, 34);
    ctx.fillRect(0, h - 24, w, 24);
    ctx.fillStyle = '#0F172A'; ctx.textAlign = 'center';
    ctx.font = '900 54px Montserrat, Arial Black, sans-serif';
    ctx.fillText('BAKWAN', w / 2, 138);
    ctx.font = '900 50px Montserrat, Arial Black, sans-serif';
    ctx.fillText('NEK MIN', w / 2, 208);
  }).tex;

  const rimMat = new THREE.MeshStandardMaterial({ color: '#1D4ED8', roughness: 0.3 });
  const basinBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.26, 0.24, 28, 1, true),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.32, side: THREE.DoubleSide })
  );
  basinBody.position.y = 0.12; basinBody.castShadow = true;
  basinBody.rotation.y = Math.PI; // centered front label facing +Z!

  const basinBottom = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), new THREE.MeshStandardMaterial({ color: '#E2E8F0' }));
  basinBottom.rotation.x = -Math.PI / 2; basinBottom.position.y = 0.01;
  const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.018, 10, 28), rimMat);
  topRim.rotation.x = Math.PI / 2; topRim.position.y = 0.24;

  // Mound of crispy golden bakwan inside basin!
  const bTex = makeBakwanTex();
  const bMat = new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.65 });
  const mound = new THREE.Group();
  for (const [bx, by, bz, rz] of [[-0.12, 0.23, 0.05, 0.25], [0.12, 0.23, 0.04, -0.3], [0, 0.26, -0.06, 0.1], [-0.04, 0.29, 0.06, -0.2], [0.09, 0.28, -0.05, 0.35], [0, 0.32, 0, 0]]) {
    const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.045, 18), bMat);
    bk.position.set(bx, by, bz); bk.rotation.z = rz; bk.rotation.x = rz * 0.5;
    mound.add(bk);
  }

  g.add(basinBody, basinBottom, topRim, mound);
  return g;
}
