import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Ibu Cuma Minta Satu Foto" (MODUL 7)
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
  ibu:   '#C98F5C',
  ayah:  '#B9794B',
  kakak: '#C99062',
  rafa:  '#C99062',
  nenek: '#C99062',
};

// ---------- SHARED FACE & EXPRESSION RENDERER (6 expressions + 'merem' closed eyes for Ayah S2, ZERO mouth animation!) ----------
// charId: 'ibu' | 'ayah' | 'kakak' | 'rafa' | 'nenek'
export function drawCharacterHead(ctx, charId, opts = {}) {
  const { expr = 'netral', tears = 0, view = 'front', lookX = 0, messyHair = false } = opts;
  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 216, r = charId === 'rafa' ? 84 : 80;
  const skin = SKIN_MAP[charId];
  const outline = '#1A1A1A';
  const fShift = view === 'side' ? 34 : (view === 'three_quarter' ? 18 : lookX * 7);

  // Back hair / sanggul / kerudung krem / long hair
  if (charId === 'ibu') {
    // Sanggul kecil
    ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    const bx = view === 'side' ? cx - 84 : cx;
    const by = view === 'side' ? cy - 20 : cy - 86;
    ctx.beginPath(); ctx.arc(bx, by, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (charId === 'kakak') {
    // Rambut panjang tergerai ("rambut panjang tergerai")
    ctx.fillStyle = '#1E2028'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, cx - r - 18, cy - 20, (r + 18) * 2, 165, 28); ctx.fill(); ctx.stroke();
  } else if (charId === 'nenek') {
    // Kerudung krem (#F5E6C8)
    ctx.fillStyle = '#F5E6C8'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, r + 18, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(cx + r + 24, cy + 85, cx + r + 10, cy + 122);
    ctx.lineTo(cx - r - 10, cy + 122);
    ctx.quadraticCurveTo(cx - r - 24, cy + 85, cx - r - 18, cy + 10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  if (view === 'back') {
    ctx.fillStyle = charId === 'nenek' ? '#F5E6C8' : '#1E2028';
    ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return;
  }

  // Ears
  if (charId !== 'nenek') {
    ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    if (view !== 'side') {
      ctx.beginPath(); ctx.arc(cx - r + 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + r - 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(cx - 14, cy + 8, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // Face circle
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Warm laugh flush
  if (expr === 'lega' || expr === 'senyum_tipis' || expr === 'menangis') {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.25)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Top Hair / Peci / Kerudung top
  ctx.strokeStyle = outline; ctx.lineWidth = 9;
  if (charId === 'nenek') {
    ctx.fillStyle = '#F5E6C8';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, r + 8, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 6, cy - 6);
    ctx.fill(); ctx.stroke();
  } else if (charId === 'ayah') {
    // Peci hitam ("peci hitam") + short side hair
    ctx.fillStyle = '#1E2028';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 4, Math.PI * 1.04, Math.PI * 1.96);
    ctx.fill(); ctx.stroke();
    roundRect(ctx, cx - 72, cy - r - 30, 144, 62, 16);
    ctx.fill(); ctx.stroke();
  } else if (charId === 'rafa') {
    // Jambul lucu!
    ctx.fillStyle = '#1E2028';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 4, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 2, cy - 12);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - r + 4);
    ctx.quadraticCurveTo(cx - 4, cy - r - 38, cx + 26, cy - r - 22);
    ctx.quadraticCurveTo(cx + 12, cy - r - 4, cx + 12, cy - r + 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (charId === 'kakak') {
    ctx.fillStyle = '#1E2028';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 6, Math.PI * 1.00, Math.PI * 2.00);
    ctx.quadraticCurveTo(cx + 30, cy - 34, cx, cy - 52);
    ctx.quadraticCurveTo(cx - 30, cy - 34, cx - r - 6, cy - 12);
    ctx.fill(); ctx.stroke();
    // Side hair sweep along outer right temple ONLY when messyHair (never blocking eyes/nose!)
    if (messyHair) {
      ctx.beginPath();
      ctx.moveTo(cx + 52, cy - r + 18);
      ctx.quadraticCurveTo(cx + 84, cy + 8, cx + 66, cy + 56);
      ctx.quadraticCurveTo(cx + 52, cy + 32, cx + 44, cy - r + 32);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else {
    // Ibu hair
    ctx.fillStyle = '#1E2028';
    ctx.beginPath();
    ctx.arc(cx, cy - 14, r + 5, Math.PI * 1.0, Math.PI * 2.0);
    ctx.quadraticCurveTo(cx + 32, cy - 34, cx + fShift * 0.2, cy - 58);
    ctx.quadraticCurveTo(cx - 32, cy - 34, cx - r - 4, cy - 14);
    ctx.fill(); ctx.stroke();
  }

  // Eyes & eyebrows (ZERO mouth animation! Includes 'merem' closed-down eyes for Ayah S2!)
  const ey = cy - 2;
  const exL = view === 'side' ? cx + 25 : cx - 28 + fShift;
  const exR = view === 'side' ? cx + 25 : cx + 28 + fShift;
  const drawLeft = view !== 'side';

  ctx.strokeStyle = outline; ctx.fillStyle = outline; ctx.lineCap = 'round';
  const drawOneEye = (ex) => {
    if (expr === 'merem') {
      // Shut tight downward blink ("Ayah merem"!)
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(ex, ey - 3, 14, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    } else if (expr === 'lega' || expr === 'senyum_tipis') {
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(ex, ey + 9, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === 'kaget') {
      ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ex, ey, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex + lookX * 2, ey, 6, 0, Math.PI * 2); ctx.fill();
    } else if (expr === 'menangis') {
      // Laughing tears ("air mata tawa" on Ibu S6!)
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(ex, ey + 9, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.ellipse(ex + 10, ey + 15, 7, 5, 0.3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex - 2.6, ey - 2.6, 3.0, 0, Math.PI * 2); ctx.fill();
    }
  };
  if (drawLeft) drawOneEye(exL);
  drawOneEye(exR);

  // Round glasses for Nenek ("kacamata bulat")
  if (charId === 'nenek') {
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.6;
    if (drawLeft) {
      ctx.beginPath(); ctx.arc(exL, ey, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(exL + 22, ey - 2); ctx.lineTo(exR - 22, ey - 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(exR, ey, 22, 0, Math.PI * 2); ctx.stroke();
  }

  // Eyebrows
  ctx.strokeStyle = charId === 'nenek' ? '#CBD5E1' : outline; ctx.lineWidth = 7.5;
  const by = ey - (charId === 'nenek' ? 28 : 22);
  ctx.beginPath();
  if (expr === 'sedih') {
    if (drawLeft) { ctx.moveTo(exL - 15, by + 5); ctx.lineTo(exL + 13, by - 5); }
    ctx.moveTo(exR - 13, by - 5); ctx.lineTo(exR + 15, by + 5);
  } else if (expr === 'kaget') {
    if (drawLeft) { ctx.moveTo(exL - 15, by - 10); ctx.quadraticCurveTo(exL, by - 18, exL + 15, by - 10); }
    ctx.moveTo(exR - 15, by - 10); ctx.quadraticCurveTo(exR, by - 18, exR + 15, by - 10);
  } else if (expr === 'lega' || expr === 'senyum_tipis' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 14, by - 2); ctx.quadraticCurveTo(exL, by - 9, exL + 14, by - 2); }
    ctx.moveTo(exR - 14, by - 2); ctx.quadraticCurveTo(exR, by - 9, exR + 14, by - 2);
  } else {
    if (drawLeft) { ctx.moveTo(exL - 14, by); ctx.lineTo(exL + 14, by); }
    ctx.moveTo(exR - 14, by); ctx.lineTo(exR + 14, by);
  }
  ctx.stroke();

  // Thick mustache for Ayah ("kumis tebal")
  if (charId === 'ayah') {
    ctx.fillStyle = '#1E2028';
    ctx.beginPath(); ctx.ellipse(cx + fShift * 0.75, cy + 25, 28, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  }

  // STATIC NEUTRAL CLOSED MOUTH (RED LIPSTICK LINE FOR IBU! ZERO MOUTH ANIMATION!)
  ctx.strokeStyle = charId === 'ibu' ? '#DC2626' : outline;
  ctx.lineWidth = charId === 'ibu' ? 8.5 : 6;
  ctx.beginPath();
  ctx.moveTo(cx - 12 + fShift * 0.6, cy + 40);
  ctx.lineTo(cx + 12 + fShift * 0.6, cy + 40);
  ctx.stroke();
}

// ---------- SHARED BODY RENDERERS ----------
export function drawIbuBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 76 : 108;

  const legPos = view === 'side' ? [cx] : [cx - 38, cx + 38];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#C98F5C'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, lx - 15, h * 0.85, 30, 32, 8); ctx.fill(); ctx.stroke();
  });

  // Kain batik skirt ("kain batik")
  ctx.save();
  roundRect(ctx, cx - hw * 0.88, h * 0.54, hw * 1.76, h * 0.34, 12);
  ctx.fillStyle = '#5C3419'; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 10.5; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#F59E0B';
  for (let gx = cx - 120; gx <= cx + 120; gx += 34) {
    for (let gy = h * 0.56; gy <= h * 0.86; gy += 36) {
      ctx.beginPath(); ctx.arc(gx, gy, 8, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  ctx.restore();

  // Teal brokat kebaya #2AA198 ("kebaya brokat teal #2AA198")
  ctx.fillStyle = '#2AA198'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.90, h * 0.22, hw * 1.80, h * 0.36, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#CCFBF1';
  for (let gx = cx - 64; gx <= cx + 64; gx += 32) {
    for (let gy = h * 0.28; gy <= h * 0.50; gy += 34) {
      ctx.beginPath(); ctx.arc(gx, gy, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawAyahBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 86 : 128;

  const legPos = view === 'side' ? [cx] : [cx - 46, cx + 46];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#1E293B'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, lx - 26, h * 0.56, 52, h * 0.34, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0F172A';
    roundRect(ctx, lx - 28, h * 0.90, 56, 24, 10); ctx.fill(); ctx.stroke();
  });

  // Brown long-sleeve batik shirt #8B5E3C ("kemeja batik cokelat #8B5E3C") + pot belly
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.82, h * 0.22);
  ctx.lineTo(cx + hw * 0.82, h * 0.22);
  ctx.quadraticCurveTo(cx + hw * 1.15, h * 0.44, cx + hw * 0.92, h * 0.58);
  ctx.lineTo(cx - hw * 0.92, h * 0.58);
  ctx.quadraticCurveTo(cx - hw * 1.15, h * 0.44, cx - hw * 0.82, h * 0.22);
  ctx.closePath();
  ctx.fillStyle = '#8B5E3C'; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#FDE68A';
  for (let gx = cx - 120; gx <= cx + 120; gx += 38) {
    for (let gy = h * 0.26; gy <= h * 0.54; gy += 40) {
      ctx.beginPath(); ctx.ellipse(gx, gy, 7, 11, 0.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  ctx.restore();
}

export function drawKakakBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 72 : 100;

  const legPos = view === 'side' ? [cx] : [cx - 38, cx + 38];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#3B5B8C'; ctx.strokeStyle = outline; ctx.lineWidth = 10; // jins!
    roundRect(ctx, lx - 23, h * 0.55, 46, h * 0.35, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    roundRect(ctx, lx - 26, h * 0.89, 52, 23, 10); ctx.fill(); ctx.stroke();
  });

  // Pastel pink blouse #F4A6C0 ("blus pink pastel #F4A6C0")
  ctx.fillStyle = '#F4A6C0'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.90, h * 0.22, hw * 1.80, h * 0.36, 20); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, h * 0.23, 24, 0.1, Math.PI - 0.1); ctx.stroke();
}

export function drawRafaBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 74 : 104;

  const legPos = view === 'side' ? [cx] : [cx - 36, cx + 36];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#1E293B'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, lx - 22, h * 0.56, 44, h * 0.18, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C99062';
    roundRect(ctx, lx - 15, h * 0.72, 30, h * 0.17, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    roundRect(ctx, lx - 23, h * 0.88, 46, 24, 10); ctx.fill(); ctx.stroke();
  });

  // Blue kids shirt #2F6BFF + red bow tie ("kemeja biru #2F6BFF kecil dengan dasi kupu-kupu merah")
  ctx.fillStyle = '#2F6BFF'; ctx.strokeStyle = outline; ctx.lineWidth = 10.5;
  roundRect(ctx, cx - hw * 0.88, h * 0.22, hw * 1.76, h * 0.36, 20); ctx.fill(); ctx.stroke();
  // Red bow tie!
  ctx.fillStyle = '#D93025'; ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, h * 0.26); ctx.lineTo(cx - 26, h * 0.23); ctx.lineTo(cx - 26, h * 0.29); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, h * 0.26); ctx.lineTo(cx + 26, h * 0.23); ctx.lineTo(cx + 26, h * 0.29); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, h * 0.26, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

export function drawNenekBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, outline = '#1A1A1A';
  const hw = view === 'side' ? 78 : 112;

  const legPos = view === 'side' ? [cx] : [cx - 38, cx + 38];
  legPos.forEach((lx) => {
    ctx.fillStyle = '#5C3D24'; ctx.strokeStyle = outline; ctx.lineWidth = 9.5;
    roundRect(ctx, lx - 24, h * 0.88, 48, 22, 9); ctx.fill(); ctx.stroke();
  });
  ctx.fillStyle = '#78350F'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  roundRect(ctx, cx - hw * 0.86, h * 0.56, hw * 1.72, h * 0.34, 12); ctx.fill(); ctx.stroke();
  // White kebaya ("kebaya putih")
  ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - hw * 0.90, h * 0.22, hw * 1.80, h * 0.38, 18); ctx.fill(); ctx.stroke();
  // Cream kerudung chest triangle ("kerudung krem")
  ctx.fillStyle = '#F5E6C8'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - 72, h * 0.19); ctx.lineTo(cx, h * 0.37); ctx.lineTo(cx + 72, h * 0.19);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

// ---------- 3D CHARACTER RIG FACTORY ----------
export function createCharacter(charId) {
  const heights = { ibu: 1.56, ayah: 1.68, kakak: 1.60, rafa: 1.16, nenek: 1.50 };
  const widths  = { ibu: 0.96, ayah: 1.08, kakak: 0.92, rafa: 0.98, nenek: 1.00 };
  const sleeveCols = { ibu: '#2AA198', ayah: '#8B5E3C', kakak: '#F4A6C0', rafa: '#2F6BFF', nenek: '#F8FAFC' };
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
    if (charId === 'ibu') drawIbuBody(bodyCtx, 512, 768, opts);
    else if (charId === 'ayah') drawAyahBody(bodyCtx, 512, 768, opts);
    else if (charId === 'kakak') drawKakakBody(bodyCtx, 512, 768, opts);
    else if (charId === 'rafa') drawRafaBody(bodyCtx, 512, 768, opts);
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
  function setFace(expr = 'netral', tears = 0, view = 'front', lookX = 0, messyHair = false) {
    const tq = Math.round(tears * 12) / 12;
    const key = `${expr}|${tq}|${view}|${Math.round(lookX * 4)}|${messyHair ? 1 : 0}`;
    if (key === lastFaceKey) return;
    lastFaceKey = key;
    drawCharacterHead(headCtx, charId, { expr, tears: tq, view, lookX, messyHair });
    headTex.needsUpdate = true;
  }
  setFace('netral', 0, 'front', 0, false);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, h * 0.86, 0.045);
  const headMat = new THREE.MeshStandardMaterial({
    map: headTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide,
    roughness: 0.72, emissiveMap: headTex, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.44,
  });
  const headMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.45, h * 0.45), headMat);
  headMesh.position.y = h * 0.14; headMesh.castShadow = true;
  headPivot.add(headMesh);
  root.add(headPivot);

  function makeArm(side) {
    const piv = new THREE.Group();
    piv.position.set(side * h * 0.136 * wScale, h * 0.78, 0.065);
    const armCv = document.createElement('canvas'); armCv.width = 180; armCv.height = 420;
    const armCtx = armCv.getContext('2d');
    const armTex = new THREE.CanvasTexture(armCv); armTex.colorSpace = THREE.SRGBColorSpace;
    const sleeveCol = sleeveCols[charId];
    armCtx.clearRect(0, 0, 180, 420);
    armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 10;
    // Long sleeves for Ibu, Ayah, Nenek, Rafa; shorter pastel sleeve for Kakak
    if (charId !== 'kakak') {
      armCtx.fillStyle = sleeveCol;
      roundRect(armCtx, 62, 16, 56, 300, 22); armCtx.fill(); armCtx.stroke();
    } else {
      armCtx.fillStyle = skin;
      roundRect(armCtx, 69, 130, 42, 190, 18); armCtx.fill(); armCtx.stroke();
      armCtx.fillStyle = sleeveCol;
      roundRect(armCtx, 58, 16, 64, 145, 22); armCtx.fill(); armCtx.stroke();
    }
    drawFiveFingerHand(armCtx, 90, 342, skin, 1.0, side, true);
    armTex.needsUpdate = true;
    const armMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(h * 0.19, h * 0.44),
      new THREE.MeshStandardMaterial({
        map: armTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
        roughness: 0.78, emissive: new THREE.Color('#2d2938'), emissiveIntensity: 0.25,
      })
    );
    armMesh.position.y = -h * 0.21;
    armMesh.castShadow = true;
    piv.add(armMesh);
    root.add(piv);
    return piv;
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);

  return { root, bodyMesh, headPivot, headMesh, armL, armR, setFace, setBody, h };
}

// ============================================================================
// LOCKED CANONICAL PROPS (Modul 7: Phone + 3 Photos, Tripod, Cake, Cane, Framed Photo + Plaque)
// ============================================================================

export function drawFamilyPhotoScene(ctx, x, y, w, h, variant = 1, markerP = 0) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  // Room backdrop + HUT banner inside photo
  ctx.fillStyle = '#F5E6C8'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#D93025'; ctx.fillRect(x + w * 0.14, y + h * 0.06, w * 0.72, h * 0.12);
  ctx.fillStyle = '#FFFFFF'; ctx.font = `900 ${Math.round(h * 0.056)}px Montserrat, Arial, sans-serif`; ctx.textAlign = 'center';
  ctx.fillText('HUT NENEK KE-70', x + w / 2, y + h * 0.14);

  // Sofa silhouette behind them
  ctx.fillStyle = '#78350F';
  roundRect(ctx, x + w * 0.08, y + h * 0.56, w * 0.84, h * 0.32, 10); ctx.fill();

  const members = [
    { id: 'ayah',  px: 0.20, col: '#8B5E3C', py: 0.42 },
    { id: 'ibu',   px: 0.36, col: '#2AA198', py: 0.44 },
    { id: 'nenek', px: 0.52, col: '#F8FAFC', py: 0.45 },
    { id: 'kakak', px: 0.68, col: '#F4A6C0', py: 0.43 },
    { id: 'rafa',  px: 0.82, col: '#2F6BFF', py: 0.54 },
  ];

  members.forEach((m) => {
    let mx = x + w * m.px;
    let my = y + h * m.py;
    if (variant === 2 && m.id === 'rafa') {
      mx = x + w * 0.10; // corner eating!
      my = y + h * 0.64;
    }
    if (variant === 3) {
      // Messy chaotic tilted funny photo 3!
      if (m.id === 'rafa') mx -= w * 0.03;
      if (m.id === 'kakak') mx += w * 0.02;
    }
    // Shirt block
    ctx.fillStyle = m.col; ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = Math.max(2, w * 0.01);
    roundRect(ctx, mx - w * 0.065, my + h * 0.06, w * 0.13, h * 0.22, 8); ctx.fill(); ctx.stroke();

    // Head circle
    const hr = w * 0.058;
    ctx.fillStyle = m.id === 'ayah' ? '#B9794B' : '#C99062';
    ctx.beginPath(); ctx.arc(mx, my, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Eyes by variant
    const exO = hr * 0.34;
    ctx.strokeStyle = '#1A1A1A'; ctx.fillStyle = '#1A1A1A'; ctx.lineWidth = Math.max(2, w * 0.008);
    if (variant === 1) {
      if (m.id === 'ayah') {
        // Ayah merem!
        ctx.beginPath(); ctx.arc(mx - exO, my - 2, hr * 0.18, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.beginPath(); ctx.arc(mx + exO, my - 2, hr * 0.18, 0.2, Math.PI - 0.2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(mx - exO, my, hr * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(mx + exO, my, hr * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
    } else if (variant === 2) {
      if (m.id === 'rafa') {
        // Chubby cheek cream snack in corner!
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(mx + hr * 0.5, my + hr * 0.4, hr * 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1A1A1A';
        ctx.beginPath(); ctx.arc(mx - exO, my, hr * 0.14, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(mx + exO, my, hr * 0.14, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(mx - exO, my, hr * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(mx + exO, my, hr * 0.16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
    } else {
      // Variant 3: messy & genuinely laughing!
      if (m.id === 'ayah' || m.id === 'nenek') {
        // Wide open eyes!
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(mx - exO, my, hr * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(mx + exO, my, hr * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1A1A1A';
        ctx.beginPath(); ctx.arc(mx - exO, my, hr * 0.08, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(mx + exO, my, hr * 0.08, 0, Math.PI * 2); ctx.fill();
      } else {
        // Crescents laughing!
        ctx.beginPath(); ctx.arc(mx - exO, my, hr * 0.18, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(mx + exO, my, hr * 0.18, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
      // Kakak outer windblown hair lock cleanly on far-right temple (not a face glitch)
      if (m.id === 'kakak') {
        ctx.fillStyle = '#1E2028';
        ctx.beginPath(); ctx.ellipse(mx + hr * 0.62, my + hr * 0.05, hr * 0.24, hr * 0.68, 0.25, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Yellow marker circling laughing faces on S6 (43.0-44.5s)!
    if (markerP > 0.01 && variant === 3) {
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = Math.max(4, w * 0.018); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(mx, my, hr * 1.45, -Math.PI * 0.3, -Math.PI * 0.3 + Math.PI * 2.1 * Math.min(1, markerP));
      ctx.stroke();
    }
  });
  ctx.restore();
}

export function makePhotoPhone3D() {
  const cv = document.createElement('canvas'); cv.width = 560; cv.height = 1040;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  let lastKey = '';
  function setScreen(mode = 'countdown_10', opts = {}) {
    const mp = Math.round((opts.markerP || 0) * 20) / 20;
    const countNum = opts.count || '10';
    const key = `${mode}|${countNum}|${mp}`;
    if (key === lastKey) return;
    lastKey = key;

    const W = 560, H = 1040;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0F172A'; roundRect(ctx, 0, 0, W, H, 54); ctx.fill();
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 10; ctx.stroke();

    const sx = 24, sy = 76, sw = W - 48, sh = H - 152;
    ctx.save();
    roundRect(ctx, sx, sy, sw, sh, 28); ctx.clip();

    if (mode === 'countdown_10' || mode === 'countdown_321') {
      drawFamilyPhotoScene(ctx, sx, sy, sw, sh, 1, 0);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.38)'; ctx.fillRect(sx, sy, sw, sh);
      // Giant crisp countdown numeral ("10" or "3", "2", "1")
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 14;
      ctx.font = '900 220px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeText(countNum, W / 2, H / 2 - 20);
      ctx.fillText(countNum, W / 2, H / 2 - 20);
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(W / 2, sy + sh - 74, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(W / 2, sy + sh - 74, 24, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#0F172A'; ctx.fillRect(sx, sy, sw, sh);
      const variant = mode === 'photo_1' ? 1 : (mode === 'photo_2' ? 2 : 3);
      drawFamilyPhotoScene(ctx, sx + 12, sy + 140, sw - 24, 520, variant, mp);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 32px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(variant === 1 ? 'FOTO 1 (AYAH MEREM)' : (variant === 2 ? 'FOTO 2 (RAFA KABUR)' : 'FOTO 3 (TAWA BENERAN!)'), W / 2, sy + 92);
    }
    ctx.restore();
    ctx.fillStyle = '#334155'; roundRect(ctx, W / 2 - 46, 34, 92, 10, 5); ctx.fill();
    roundRect(ctx, W / 2 - 64, H - 38, 128, 10, 5); ctx.fill();
    tex.needsUpdate = true;
  }
  setScreen('countdown_10', { count: '10' });

  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.21, 0.012),
    [
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.35 }),
      new THREE.MeshStandardMaterial({ color: '#1E293B' }),
    ]
  );
  body.castShadow = true;
  group.add(body);
  return { group, setScreen };
}

export function makeTripod3D() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.5 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.65, 10), mat);
  pole.position.y = 0.72; pole.castShadow = true;
  g.add(pole);
  [[-0.22, 0.16], [0.22, 0.16], [0, -0.24]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.010, 0.58, 8), mat);
    leg.position.set(lx * 0.5, 0.26, lz * 0.5);
    leg.lookAt(0, 0.52, 0); leg.rotateX(Math.PI / 2); leg.castShadow = true;
    g.add(leg);
  });
  return g;
}

export function makeFramedPhoto3D() {
  const { tex } = makeCanvasTex(680, 560, (c, w, h) => {
    c.fillStyle = '#78350F'; c.fillRect(0, 0, w, h); // Wood frame
    c.fillStyle = '#FFFBEB'; c.fillRect(28, 28, w - 56, h - 104); // Inner matte
    drawFamilyPhotoScene(c, 48, 48, w - 96, h - 144, 3, 0);
    // Gold plaque at bottom ("FOTO KELUARGA 2026 (YANG KETIGA)")!
    c.fillStyle = '#FACC15'; roundRect(c, 74, h - 66, w - 148, 48, 8); c.fill();
    c.strokeStyle = '#92400E'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#451A03'; c.font = '900 23px Montserrat, Arial Black, sans-serif'; c.textAlign = 'center';
    c.fillText('FOTO KELUARGA 2026 (YANG KETIGA)', w / 2, h - 34);
  });
  const g = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.78, 0.04),
    [
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.22 }),
      new THREE.MeshStandardMaterial({ color: '#78350F' }),
    ]
  );
  board.castShadow = true;
  g.add(board);
  return g;
}

export function makeCake3D() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.02, 20), new THREE.MeshStandardMaterial({ color: '#FFFFFF' }));
  plate.position.y = 0.01;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.11, 20), new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.7 }));
  base.position.y = 0.075; base.castShadow = true;
  const cream = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.035, 20), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 }));
  cream.position.y = 0.14;
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), new THREE.MeshStandardMaterial({ color: '#EF4444' }));
  cherry.position.set(0, 0.175, 0);
  g.add(plate, base, cream, cherry);
  return g;
}

export function makeCane3D() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.55 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.86, 10), mat);
  shaft.position.y = 0.43; shaft.castShadow = true;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.017, 10, 16, Math.PI), mat);
  handle.position.set(0.052, 0.86, 0);
  g.add(shaft, handle);
  return g;
}

export function makePrintedSheet3D() {
  const { tex } = makeCanvasTex(512, 384, (c, w, h) => {
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#94A3B8'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
    drawFamilyPhotoScene(c, 20, 20, w - 40, h - 40, 3, 0);
  });
  const sheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.28, 0.008),
    [
      new THREE.MeshStandardMaterial({ color: '#FFFFFF' }),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF' }),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF' }),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF' }),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.25 }),
      new THREE.MeshStandardMaterial({ color: '#F8FAFC' }),
    ]
  );
  sheet.castShadow = true;
  return sheet;
}
