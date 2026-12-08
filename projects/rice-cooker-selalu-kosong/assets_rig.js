import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Rice Cooker Selalu Kosong"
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

// ---------- SHARED FACE & EXPRESSION RENDERER (6 expressions, ZERO mouth animation!) ----------
// charId: 'tito' | 'maya' | 'ayah' | 'ibu'
// expr: 'netral' | 'senyum_tipis' | 'kaget' | 'sedih' | 'menangis' | 'lega'
export function drawCharacterHead(ctx, charId, opts = {}) {
  const { expr = 'netral', tears = 0, view = 'front', lookX = 0 } = opts;
  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 212, r = 84;
  const skin = (charId === 'tito' || charId === 'ayah') ? '#C68B59' : '#C98F5C';
  const outline = '#1A1A1A';
  const fShift = view === 'side' ? 38 : (view === 'three_quarter' ? 19 : lookX * 7);

  // Hair back layer for Maya (ponytail) & Ibu (bun)
  if (charId === 'maya') {
    const px = view === 'side' ? cx - 86 : (view === 'three_quarter' ? cx - 72 : cx - 64);
    ctx.fillStyle = '#23262E'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(px + 12, cy - 18);
    ctx.quadraticCurveTo(px - 34, cy + 28, px - 12, cy + 92);
    ctx.quadraticCurveTo(px + 18, cy + 72, px + 22, cy + 4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#A8452E'; // brick-red hair tie
    ctx.beginPath(); ctx.arc(px + 14, cy - 10, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (charId === 'ibu') {
    ctx.fillStyle = '#2B2F38'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    const bx = view === 'side' ? cx - 86 : cx;
    const by = view === 'side' ? cy - 22 : cy - 88;
    ctx.beginPath(); ctx.arc(bx, by, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  if (view === 'back') {
    ctx.fillStyle = '#23262E'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    return;
  }

  // Ears
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 8;
  if (view !== 'side') {
    ctx.beginPath(); ctx.arc(cx - r + 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + r - 2, cy + 6, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(cx - 14, cy + 8, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Face circle
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Warm flush
  if (expr === 'menangis' || expr === 'lega' || expr === 'senyum_tipis') {
    ctx.fillStyle = 'rgba(235, 118, 118, 0.25)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 42 + fShift * 0.4, cy + 18, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Hair front
  ctx.fillStyle = charId === 'ayah' ? '#2E323B' : '#23262E';
  ctx.strokeStyle = outline; ctx.lineWidth = 9;
  if (charId === 'tito') {
    // Crew cut ("rambut hitam cepak")
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 4, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 42, cx - r - 2, cy - 12);
    ctx.fill(); ctx.stroke();
  } else if (charId === 'maya' || charId === 'ibu') {
    ctx.beginPath();
    ctx.arc(cx, cy - 14, r + 5, Math.PI * 1.0, Math.PI * 2.0);
    ctx.quadraticCurveTo(cx + 32, cy - 34, cx + fShift * 0.2, cy - 58);
    ctx.quadraticCurveTo(cx - 32, cy - 34, cx - r - 4, cy - 14);
    ctx.fill(); ctx.stroke();
  } else {
    // Ayah short hair + slight graying temples
    ctx.beginPath();
    ctx.arc(cx, cy - 12, r + 4, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 44, cx - r - 2, cy - 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9CA3AF';
    ctx.beginPath(); ctx.ellipse(cx - r + 10, cy - 16, 10, 16, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + r - 10, cy - 16, 10, 16, -0.1, 0, Math.PI * 2); ctx.fill();
  }

  // Eyes & eyebrows (ZERO mouth animation!)
  const ey = cy - 2;
  const exL = view === 'side' ? cx + 26 : cx - 29 + fShift;
  const exR = view === 'side' ? cx + 26 : cx + 29 + fShift;
  const drawLeft = view !== 'side';

  ctx.strokeStyle = outline; ctx.fillStyle = outline; ctx.lineCap = 'round';
  const drawOneEye = (ex) => {
    if (expr === 'lega' || expr === 'senyum_tipis') {
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(ex, ey + 9, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === 'kaget') {
      ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ex, ey, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex + lookX * 2, ey, 6, 0, Math.PI * 2); ctx.fill();
    } else if (expr === 'menangis') {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey + 2, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.arc(ex - 3, ey - 1.5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.ellipse(ex, ey + 12, 11.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex - 2.8, ey - 2.8, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  };
  if (drawLeft) drawOneEye(exL);
  drawOneEye(exR);

  // Tired under-eye line for Maya
  if (charId === 'maya' && (expr === 'netral' || expr === 'sedih')) {
    ctx.strokeStyle = 'rgba(72, 42, 24, 0.42)'; ctx.lineWidth = 3.8;
    if (drawLeft) { ctx.beginPath(); ctx.arc(exL, ey + 8, 12, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(exR, ey + 8, 12, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }

  // Eyebrows
  ctx.strokeStyle = outline; ctx.lineWidth = 7.5;
  const by = ey - 22;
  ctx.beginPath();
  if (expr === 'sedih' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 15, by + 6); ctx.lineTo(exL + 13, by - 7); }
    ctx.moveTo(exR - 13, by - 7); ctx.lineTo(exR + 15, by + 6);
  } else if (expr === 'kaget') {
    if (drawLeft) { ctx.moveTo(exL - 15, by - 11); ctx.quadraticCurveTo(exL, by - 19, exL + 15, by - 11); }
    ctx.moveTo(exR - 15, by - 11); ctx.quadraticCurveTo(exR, by - 19, exR + 15, by - 11);
  } else if (expr === 'lega' || expr === 'senyum_tipis') {
    if (drawLeft) { ctx.moveTo(exL - 14, by - 2); ctx.quadraticCurveTo(exL, by - 9, exL + 14, by - 2); }
    ctx.moveTo(exR - 14, by - 2); ctx.quadraticCurveTo(exR, by - 9, exR + 14, by - 2);
  } else {
    if (drawLeft) { ctx.moveTo(exL - 14, by); ctx.lineTo(exL + 14, by); }
    ctx.moveTo(exR - 14, by); ctx.lineTo(exR + 14, by);
  }
  ctx.stroke();

  // Ayah mustache ("kumis")
  if (charId === 'ayah') {
    ctx.strokeStyle = '#1F2937'; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 22 + fShift * 0.75, cy + 27);
    ctx.quadraticCurveTo(cx + fShift * 0.75, cy + 21, cx + 22 + fShift * 0.75, cy + 27);
    ctx.stroke();
  }

  // Static minimal mouth line (ZERO mouth animation!)
  ctx.strokeStyle = '#3B281B'; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx - 9 + fShift * 0.75, cy + 39);
  ctx.lineTo(cx + 9 + fShift * 0.75, cy + 39);
  ctx.stroke();

  if (tears > 0.02 || expr === 'menangis') {
    const tVal = tears > 0.02 ? tears : 0.35;
    const dropY1 = ey + 15 + (tVal % 1) * 40;
    const dropY2 = ey + 15 + ((tVal + 0.45) % 1) * 40;
    const drops = drawLeft ? [[exL - 4, dropY1], [exR + 4, dropY2]] : [[exR + 4, dropY1]];
    drops.forEach(([tx, ty]) => {
      ctx.fillStyle = '#38BDF8'; ctx.strokeStyle = '#0369A1'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 10);
      ctx.quadraticCurveTo(tx + 8, ty + 4, tx, ty + 10);
      ctx.quadraticCurveTo(tx - 8, ty + 4, tx, ty - 10);
      ctx.fill(); ctx.stroke();
    });
  }
}

// ---------- BODY RENDERERS ----------
export function drawTitoBody(ctx, w, h, opts = {}) {
  const { view = 'front', backpack = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const outline = '#1A1A1A';
  const sideScale = view === 'side' ? 0.68 : 1.0;
  const cx = w * 0.5;

  // Bare calves + black shorts (#23272F)
  ctx.lineCap = 'round';
  const legs = view === 'side' ? [cx] : [cx - 44, cx + 44];
  legs.forEach((lx) => {
    // Calf
    ctx.strokeStyle = outline; ctx.lineWidth = 46;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.68); ctx.lineTo(lx, h * 0.90); ctx.stroke();
    ctx.strokeStyle = '#C68B59'; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.68); ctx.lineTo(lx, h * 0.90); ctx.stroke();
    // Black shorts leg
    ctx.strokeStyle = outline; ctx.lineWidth = 60;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.57); ctx.lineTo(lx, h * 0.72); ctx.stroke();
    ctx.strokeStyle = '#23272F'; ctx.lineWidth = 44;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.57); ctx.lineTo(lx, h * 0.72); ctx.stroke();
    // Sneakers
    ctx.fillStyle = '#374151'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    roundRect(ctx, lx - 30, h * 0.88, 66, 36, 14); ctx.fill(); ctx.stroke();
  });

  if (backpack && (view === 'side' || view === 'back')) {
    ctx.fillStyle = '#6B7280'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, cx - 88, h * 0.25, view === 'side' ? 70 : 176, h * 0.34, 24); ctx.fill(); ctx.stroke();
  }

  // Dark green T-shirt #2E6B4F
  const tw = w * 0.42 * sideScale;
  ctx.fillStyle = '#2E6B4F'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - tw / 2, h * 0.22, tw, h * 0.38, 38); ctx.fill(); ctx.stroke();
  if (view !== 'back') {
    ctx.strokeStyle = '#1E4633'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, h * 0.22, 28, 0.1, Math.PI - 0.1); ctx.stroke();
    if (backpack && view !== 'side') {
      ctx.strokeStyle = '#6B7280'; ctx.lineWidth = 20;
      ctx.beginPath(); ctx.moveTo(cx - tw * 0.36, h * 0.23); ctx.lineTo(cx - tw * 0.38, h * 0.54); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + tw * 0.36, h * 0.23); ctx.lineTo(cx + tw * 0.38, h * 0.54); ctx.stroke();
    }
  }
}

export function drawMayaBody(ctx, w, h, opts = {}) {
  const { view = 'front', apron = false, bag = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const outline = '#1A1A1A';
  const sideScale = view === 'side' ? 0.68 : 1.0;
  const cx = w * 0.5;

  const legs = view === 'side' ? [cx] : [cx - 42, cx + 42];
  legs.forEach((lx) => {
    ctx.strokeStyle = outline; ctx.lineWidth = 56;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, h * 0.90); ctx.stroke();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 40;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, h * 0.90); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    roundRect(ctx, lx - 30, h * 0.88, 64, 36, 14); ctx.fill(); ctx.stroke();
  });

  // Brick-red shirt #A8452E
  const tw = w * 0.40 * sideScale;
  ctx.fillStyle = '#A8452E'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - tw / 2, h * 0.22, tw, h * 0.39, 36); ctx.fill(); ctx.stroke();

  if (view !== 'back') {
    ctx.strokeStyle = outline; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx - 26, h * 0.22); ctx.lineTo(cx, h * 0.30); ctx.lineTo(cx + 26, h * 0.22); ctx.stroke();
    ctx.strokeStyle = '#7C2D12'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(cx, h * 0.30); ctx.lineTo(cx, h * 0.59); ctx.stroke();
    // Gray cooking apron (S3 & S5)
    if (apron) {
      const aw = tw * 0.84;
      ctx.fillStyle = '#9CA3AF'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
      roundRect(ctx, cx - aw / 2, h * 0.32, aw, h * 0.44, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6B7280';
      roundRect(ctx, cx - aw * 0.32, h * 0.52, aw * 0.64, h * 0.12, 10); ctx.fill(); ctx.stroke();
    }
    // Brown work bag strap + bag (S2 & S4)
    if (bag) {
      ctx.strokeStyle = '#78350F'; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(cx - tw * 0.32, h * 0.23); ctx.lineTo(cx + tw * 0.46, h * 0.58); ctx.stroke();
      ctx.fillStyle = '#92400E'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
      roundRect(ctx, cx + tw * 0.25, h * 0.54, 72, 62, 12); ctx.fill(); ctx.stroke();
    }
  }
}

export function drawAyahBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const outline = '#1A1A1A';
  const sideScale = view === 'side' ? 0.72 : 1.0;
  const cx = w * 0.5;

  // Slippers
  const feet = view === 'side' ? [cx] : [cx - 46, cx + 46];
  feet.forEach((lx) => {
    ctx.fillStyle = '#475569'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    roundRect(ctx, lx - 30, h * 0.89, 64, 34, 14); ctx.fill(); ctx.stroke();
  });

  // Checkered sarong ("sarung kotak-kotak")
  const sw = w * 0.46 * sideScale;
  ctx.save();
  roundRect(ctx, cx - sw / 2, h * 0.54, sw, h * 0.36, 18);
  ctx.fillStyle = '#334155'; ctx.fill();
  ctx.clip();
  ctx.strokeStyle = '#64748B'; ctx.lineWidth = 10;
  for (let x = cx - sw; x < cx + sw; x += 38) { ctx.beginPath(); ctx.moveTo(x, h * 0.52); ctx.lineTo(x, h * 0.92); ctx.stroke(); }
  for (let y = h * 0.55; y < h * 0.92; y += 38) { ctx.beginPath(); ctx.moveTo(cx - sw, y); ctx.lineTo(cx + sw, y); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - sw / 2, h * 0.54, sw, h * 0.36, 18); ctx.stroke();

  // Slightly rounded navy oblong tee ("kaus oblong biru dongker, perut sedikit buncit")
  const tw = w * 0.50 * sideScale;
  ctx.fillStyle = '#1E3A5F'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - tw / 2, h * 0.22, tw, h * 0.37, 52); ctx.fill(); ctx.stroke();

  // Small towel on shoulder ("handuk kecil di bahu")
  ctx.fillStyle = '#F3F4F6'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
  roundRect(ctx, cx - tw * 0.44, h * 0.20, 44, 108, 12); ctx.fill(); ctx.stroke();
}

export function drawIbuBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const outline = '#1A1A1A';
  const sideScale = view === 'side' ? 0.72 : 1.0;
  const cx = w * 0.5;

  const feet = view === 'side' ? [cx] : [cx - 42, cx + 42];
  feet.forEach((lx) => {
    ctx.fillStyle = '#15803D'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    roundRect(ctx, lx - 28, h * 0.89, 58, 32, 12); ctx.fill(); ctx.stroke();
  });

  // Light green daster with small flower pattern ("daster hijau muda motif bunga kecil")
  const hw = w * 0.30 * sideScale;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.82, h * 0.24);
  ctx.quadraticCurveTo(cx, h * 0.18, cx + hw * 0.82, h * 0.24);
  ctx.quadraticCurveTo(cx + hw * 1.15, h * 0.58, cx + hw * 1.02, h * 0.89);
  ctx.lineTo(cx - hw * 1.02, h * 0.89);
  ctx.quadraticCurveTo(cx - hw * 1.15, h * 0.58, cx - hw * 0.82, h * 0.24);
  ctx.closePath();
  ctx.fillStyle = '#A7D7B8'; ctx.fill();
  ctx.save();
  ctx.clip();
  for (let fx = cx - 120; fx <= cx + 120; fx += 44) {
    for (let fy = h * 0.28; fy <= h * 0.86; fy += 54) {
      ctx.fillStyle = '#F472B6';
      ctx.beginPath(); ctx.arc(fx + ((fy % 108) > 30 ? 18 : 0), fy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath(); ctx.arc(fx + ((fy % 108) > 30 ? 18 : 0), fy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.stroke();
  ctx.restore();
}

// ---------- 3D CHARACTER RIG FACTORY ----------
export function createCharacter(charId) {
  const heights = { tito: 1.62, maya: 1.70, ayah: 1.68, ibu: 1.56 };
  const widths  = { tito: 0.92, maya: 0.90, ayah: 1.08, ibu: 1.10 };
  const h = heights[charId];
  const wScale = widths[charId];
  const skin = (charId === 'tito' || charId === 'ayah') ? '#C68B59' : '#C98F5C';
  const root = new THREE.Group();

  const bodyCv = document.createElement('canvas'); bodyCv.width = 512; bodyCv.height = 768;
  const bodyCtx = bodyCv.getContext('2d');
  const bodyTex = new THREE.CanvasTexture(bodyCv); bodyTex.colorSpace = THREE.SRGBColorSpace;
  let lastBodyKey = '';
  function setBody(opts = {}) {
    const key = JSON.stringify(opts);
    if (key === lastBodyKey) return;
    lastBodyKey = key;
    if (charId === 'tito') drawTitoBody(bodyCtx, 512, 768, opts);
    else if (charId === 'maya') drawMayaBody(bodyCtx, 512, 768, opts);
    else if (charId === 'ayah') drawAyahBody(bodyCtx, 512, 768, opts);
    else drawIbuBody(bodyCtx, 512, 768, opts);
    bodyTex.needsUpdate = true;
  }
  setBody({});

  const emissiveMapCol = { tito: '#1b3d2d', maya: '#522216', ayah: '#162740', ibu: '#435e4d' }[charId];
  const bodyMat = new THREE.MeshStandardMaterial({
    map: bodyTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
    roughness: 0.78, emissive: new THREE.Color(emissiveMapCol), emissiveIntensity: 0.25,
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
    roughness: 0.72, emissiveMap: headTex, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.42,
  });
  const headMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.45, h * 0.45), headMat);
  headMesh.position.y = h * 0.14; headMesh.castShadow = true;
  headPivot.add(headMesh);
  root.add(headPivot);

  function makeArm(side) {
    const piv = new THREE.Group();
    piv.position.set(side * h * 0.165 * wScale, h * 0.78, 0.065);
    const armCv = document.createElement('canvas'); armCv.width = 180; armCv.height = 420;
    const armCtx = armCv.getContext('2d');
    const armTex = new THREE.CanvasTexture(armCv); armTex.colorSpace = THREE.SRGBColorSpace;
    const sleeveCol = { tito: '#2E6B4F', maya: '#A8452E', ayah: '#1E3A5F', ibu: '#A7D7B8' }[charId];
    armCtx.lineCap = 'round';
    if (charId === 'maya') {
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
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 155); armCtx.stroke();
      armCtx.strokeStyle = sleeveCol; armCtx.lineWidth = 32;
      armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 155); armCtx.stroke();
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
  bubbleAnchor.position.set(0, h * 1.24, 0.08);
  root.add(bubbleAnchor);

  return { root, bodyMesh, headPivot, headMesh, armL, armR, bubbleAnchor, setFace, setBody, height: h };
}

// ============================================================================
// LOCKED CANONICAL 3D PROPS ("Rice Cooker Selalu Kosong")
// ============================================================================

// 1. Rice Cooker Krem-Perak + Stiker Bintang + Lampu WARM Hijau + Panci Dalam (level nasi dinamis!)
export function makeRiceCooker3D() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.26, 0.34, 24),
    new THREE.MeshStandardMaterial({ color: '#F5EFE0', roughness: 0.35, metalness: 0.12 })
  );
  body.position.y = 0.17; body.castShadow = true; body.receiveShadow = true;

  // Silver rim band + green WARM indicator light + star sticker
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.284, 0.284, 0.055, 24),
    new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.25, metalness: 0.65 })
  );
  band.position.y = 0.31;
  const frontPanelTex = makeCanvasTex(320, 180, (ctx, w, h) => {
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, w - 8, h - 8);
    // Green WARM lamp
    ctx.fillStyle = '#22C55E'; ctx.beginPath(); ctx.arc(70, 72, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#14532D'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#0F172A'; ctx.font = '900 28px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WARM', 70, 134);
    // Gold star sticker
    ctx.fillStyle = '#FACC15'; ctx.strokeStyle = '#B45309'; ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 44 : 19;
      const sx = 230 + Math.cos(ang) * rad, sy = 90 + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }).tex;
  const frontPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.13), new THREE.MeshBasicMaterial({ map: frontPanelTex }));
  frontPanel.position.set(0, 0.17, 0.275);

  // Inner dark pot + dynamic rice level mesh (0 = empty with stuck grains, 0.2..1.0 = rice mound!)
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.20, 0.24, 20),
    new THREE.MeshStandardMaterial({ color: '#1F2937', roughness: 0.45, metalness: 0.5 })
  );
  pot.position.y = 0.23;

  const riceLevel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.215, 0.19, 0.16, 20),
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.88 })
  );
  riceLevel.position.y = 0.21;

  // Stuck single rice grains inside empty pot (visible in S1!)
  const stuckGrains = new THREE.Group();
  for (const [gx, gy, gz] of [[-0.08, 0.14, 0.05], [0.06, 0.16, -0.04], [0.0, 0.14, 0.09], [-0.04, 0.18, -0.08]]) {
    const gr = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), new THREE.MeshBasicMaterial({ color: '#F8FAFC' }));
    gr.scale.set(1.5, 0.7, 0.8); gr.position.set(gx, gy, gz);
    stuckGrains.add(gr);
  }

  // Hinged Lid Group
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.34, -0.26);
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.28, 0.075, 24),
    new THREE.MeshStandardMaterial({ color: '#F5EFE0', roughness: 0.32 })
  );
  lid.position.set(0, 0.035, 0.26); lid.castShadow = true;
  const lidHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.04, 0.06),
    new THREE.MeshStandardMaterial({ color: '#94A3B8', roughness: 0.35 })
  );
  lidHandle.position.set(0, 0.08, 0.26);
  lidGroup.add(lid, lidHandle);

  function setRiceLevel(level01) {
    if (level01 <= 0.02) {
      riceLevel.visible = false;
      stuckGrains.visible = true;
    } else {
      riceLevel.visible = true;
      stuckGrains.visible = false;
      riceLevel.scale.y = level01;
      riceLevel.position.y = 0.14 + 0.08 * level01;
    }
  }
  setRiceLevel(0.85);

  g.add(body, band, frontPanel, pot, riceLevel, stuckGrains, lidGroup);
  return { group: g, lidGroup, setRiceLevel };
}

// 2. Sticky Note Kuning (generic builder for S3, S8, S10 exact texts!)
export function makeStickyNote3D(lines, fontSize = 58) {
  const g = new THREE.Group();
  const tex = makeCanvasTex(720, 540, (ctx, w, h) => {
    ctx.fillStyle = '#FEF08A'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FDE047'; ctx.fillRect(0, 0, w, 58);
    ctx.strokeStyle = '#CA8A04'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.fillStyle = '#111827'; ctx.textAlign = 'center';
    ctx.font = `900 ${fontSize}px Montserrat, Arial Black, sans-serif`;
    const startY = h / 2 - ((lines.length - 1) * (fontSize * 1.25)) / 2 + fontSize * 0.35;
    lines.forEach((ln, i) => ctx.fillText(ln, w / 2, startY + i * fontSize * 1.25));
  }).tex;
  const note = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.57, 0.014),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 })
  );
  note.castShadow = true;

  const hlCv = document.createElement('canvas'); hlCv.width = 720; hlCv.height = 540;
  const hlCtx = hlCv.getContext('2d');
  const hlTex = new THREE.CanvasTexture(hlCv); hlTex.colorSpace = THREE.SRGBColorSpace;
  function updateHighlight(prog, cx = 360, cy = 220, rx = 250, ry = 68) {
    hlCtx.clearRect(0, 0, 720, 540);
    if (prog <= 0.01) { hlTex.needsUpdate = true; return; }
    hlCtx.strokeStyle = 'rgba(234, 179, 8, 0.95)';
    hlCtx.lineWidth = 22; hlCtx.lineCap = 'round';
    hlCtx.beginPath();
    hlCtx.ellipse(cx, cy, rx, ry, -0.02, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 2.08 * Math.min(1, prog));
    hlCtx.stroke();
    hlTex.needsUpdate = true;
  }
  const hlMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.57),
    new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, depthWrite: false })
  );
  hlMesh.position.z = 0.010;
  g.add(note, hlMesh);
  return { group: g, updateHighlight };
}

// 3. Gelas Takar Plastik Biru ("Gelas takar plastik biru")
export function makeBlueMeasuringCup3D() {
  const g = new THREE.Group();
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.085, 0.17, 18),
    new THREE.MeshStandardMaterial({ color: '#3B82F6', transparent: true, opacity: 0.82, roughness: 0.28 })
  );
  cup.position.y = 0.085; cup.castShadow = true;
  const riceInside = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.08, 0.11, 16),
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.85 })
  );
  riceInside.position.y = 0.065;
  g.add(cup, riceInside);
  return g;
}

// 4. Kotak Makan Bening Bertutup Biru Bertulisan Spidol Hitam "TITO"
export function makeLunchBox3D() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.22, 0.38),
    new THREE.MeshStandardMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.48, roughness: 0.18 })
  );
  base.position.y = 0.11; base.castShadow = true;
  const rice = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.30), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.85 }));
  rice.position.set(-0.11, 0.08, 0);
  const lauk = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.10, 0.28), new THREE.MeshStandardMaterial({ color: '#D97706', roughness: 0.72 }));
  lauk.position.set(0.13, 0.08, 0);

  const lidTex = makeCanvasTex(640, 440, (ctx, w, h) => {
    ctx.fillStyle = '#2563EB'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = '#F8FAFC'; roundRect(ctx, 110, 120, w - 220, 200, 26); ctx.fill();
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#0F172A'; ctx.font = '900 116px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TITO', w / 2, 260);
  }).tex;
  const lidMat = new THREE.MeshStandardMaterial({ color: '#2563EB', roughness: 0.35 });
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.04, 0.40),
    [lidMat, lidMat, new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.35 }), lidMat, lidMat, lidMat]
  );
  lid.position.y = 0.23; lid.castShadow = true;

  const hlCv = document.createElement('canvas'); hlCv.width = 640; hlCv.height = 440;
  const hlCtx = hlCv.getContext('2d');
  const hlTex = new THREE.CanvasTexture(hlCv); hlTex.colorSpace = THREE.SRGBColorSpace;
  function updateCircle(prog) {
    hlCtx.clearRect(0, 0, 640, 440);
    if (prog <= 0.01) { hlTex.needsUpdate = true; return; }
    hlCtx.strokeStyle = 'rgba(250, 204, 21, 0.95)';
    hlCtx.lineWidth = 22; hlCtx.lineCap = 'round';
    hlCtx.beginPath();
    hlCtx.ellipse(320, 220, 210, 90, -0.02, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 2.08 * Math.min(1, prog));
    hlCtx.stroke(); hlTex.needsUpdate = true;
  }
  const hlPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.57, 0.39),
    new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, depthWrite: false })
  );
  hlPlane.rotation.x = -Math.PI / 2; hlPlane.position.y = 0.255;

  g.add(base, rice, lauk, lid, hlPlane);
  return { group: g, lid, updateCircle };
}

// 5. Jam Dinding Bulat Putih (jarum terbaca & dinamis sesuai jam per shot!)
export function makeWallClock3D() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';
  function setTime(hours, minutes) {
    const k = `${Math.floor(hours)}:${Math.floor(minutes)}`;
    if (k === lastKey) return;
    lastKey = k;
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.arc(256, 256, 232, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Hour markers & 12/3/6/9 digits
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = i % 3 === 0 ? 10 : 5;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 184, 256 + Math.sin(a) * 184);
      ctx.lineTo(256 + Math.cos(a) * 212, 256 + Math.sin(a) * 212);
      ctx.stroke();
    }
    ctx.fillStyle = '#0F172A'; ctx.font = '900 40px Montserrat, Arial Black, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('12', 256, 92); ctx.fillText('3', 420, 256);
    ctx.fillText('6', 256, 420); ctx.fillText('9', 92, 256);

    // Hour hand
    const ha = (((hours % 12) + minutes / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(ha) * 116, 256 + Math.sin(ha) * 116); ctx.stroke();

    // Minute hand
    const ma = ((minutes % 60) / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(256, 256);
    ctx.lineTo(256 + Math.cos(ma) * 168, 256 + Math.sin(ma) * 168); ctx.stroke();

    ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(256, 256, 14, 0, Math.PI * 2); ctx.fill();
    tex.needsUpdate = true;
  }
  setTime(21, 7);
  const group = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.06, 32),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.45 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.castShadow = true;
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.40, 32),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  face.position.z = 0.032;
  group.add(rim, face);
  return { mesh: group, setTime };
}

// 6. Spidol Kuning 3D
export function makeYellowMarker3D() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.42, 14), new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.35 }));
  body.position.y = 0.26;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.036, 0.06, 14), new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 }));
  collar.position.y = 0.04;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 10), new THREE.MeshBasicMaterial({ color: '#FEF08A' }));
  tip.rotation.x = Math.PI; tip.position.y = -0.005;
  g.add(body, collar, tip);
  g.rotation.set(0.55, 0, -0.35);
  return g;
}
