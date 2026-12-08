import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Sepatu Ayah Masih yang Itu"
// Shared by model_sheet.html AND index.html for 100% G7 consistency!
// Style: 2D flat-cartoon thick outline (#1A1A1A, 6-8px) inside 3D lit world.
// ZERO mouth animation! Expression ONLY via eyes, eyebrows, tears & gestures.
// Hands ALWAYS have 5 distinct fingers (G15).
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

  // Palm
  roundRect(ctx, -18, -14, 34, 28, 12);
  ctx.fill(); ctx.stroke();

  if (open) {
    // Thumb (1) + 4 distinct fingers (2..5)
    const fingers = [
      { x: -20, y: -2, w: 10, h: 20, rot: -0.65 }, // thumb
      { x: -13, y: 12, w: 9,  h: 22, rot: -0.18 }, // index
      { x: -4,  y: 14, w: 9,  h: 25, rot: -0.04 }, // middle
      { x: 5,   y: 13, w: 9,  h: 23, rot:  0.08 }, // ring
      { x: 13,  y: 10, w: 8,  h: 19, rot:  0.22 }, // pinky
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
    // Fist / gripping pose with 4 curled finger knuckles + thumb clearly separated (5 digits)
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

// ---------- SHARED FACE & EXPRESSION RENDERER (6 locked expressions, ZERO mouth animation!) ----------
// charId: 'ayah' | 'bima' | 'rafi'
// expr: 'netral' | 'senyum_tipis' | 'kaget' | 'sedih' | 'menangis' | 'lega'
// view: 'front' | 'three_quarter' | 'side' | 'back'
export function drawCharacterHead(ctx, charId, opts = {}) {
  const {
    expr = 'netral',
    tears = 0,
    view = 'front',
    lookX = 0,
    helmet = false,
  } = opts;

  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 212, r = 86;
  const skin = charId === 'ayah' ? '#B9794B' : (charId === 'bima' ? '#C99062' : '#C4885B');
  const outline = '#1A1A1A';
  const fShift = view === 'side' ? 40 : (view === 'three_quarter' ? 20 : lookX * 7);

  // Back view
  if (view === 'back') {
    if (helmet && charId === 'ayah') {
      ctx.fillStyle = '#5E6B4A'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, cy - 10, r + 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#7C8B64'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy - 14, r - 4, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      return;
    }
    ctx.fillStyle = charId === 'ayah' ? '#32363E' : '#23262E';
    ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (charId === 'ayah') {
      ctx.fillStyle = '#9CA3AF';
      ctx.fillRect(cx - r, cy + 6, 18, 28);
      ctx.fillRect(cx + r - 18, cy + 6, 18, 28);
    }
    return;
  }

  // Ear(s)
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 8;
  if (view !== 'side') {
    ctx.beginPath(); ctx.arc(cx - r + 2, cy + 6, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + r - 2, cy + 6, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(cx - 14, cy + 8, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Face circle
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Warm cheek tint on emotional / relieved states
  if (expr === 'menangis' || expr === 'lega' || expr === 'senyum_tipis') {
    ctx.fillStyle = 'rgba(235, 118, 118, 0.25)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 44 + fShift * 0.4, cy + 20, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 44 + fShift * 0.4, cy + 20, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Hair per character
  if (charId === 'ayah') {
    // Crew cut ("rambut cepak beruban di pelipis")
    ctx.fillStyle = '#2D3139'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, r + 4, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(cx, cy - 48, cx - r - 2, cy - 10);
    ctx.fill(); ctx.stroke();
    // Graying temples ("beruban di pelipis")
    ctx.fillStyle = '#9CA3AF';
    ctx.beginPath(); ctx.ellipse(cx - r + 10, cy - 16, 11, 18, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + r - 10, cy - 16, 11, 18, -0.1, 0, Math.PI * 2); ctx.fill();
  } else if (charId === 'bima') {
    // Short black quiff ("rambut hitam jambul pendek")
    ctx.fillStyle = '#23262E'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx - r + 4, cy - 14);
    ctx.quadraticCurveTo(cx - 58, cy - 92, cx + 10 + fShift * 0.3, cy - 118);
    ctx.quadraticCurveTo(cx + 76, cy - 104, cx + r - 2, cy - 18);
    ctx.quadraticCurveTo(cx + 22, cy - 52, cx - 22, cy - 48);
    ctx.quadraticCurveTo(cx - 64, cy - 42, cx - r + 4, cy - 14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#4B5563'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx + 6, cy - 68, 34, Math.PI * 1.15, Math.PI * 1.72); ctx.stroke();
  } else {
    // Rafi: curly black hair ("rambut keriting hitam")
    ctx.fillStyle = '#23262E'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    const curls = [
      [cx - 76, cy - 36, 26], [cx - 56, cy - 72, 28], [cx - 20, cy - 92, 31],
      [cx + 18, cy - 92, 31], [cx + 56, cy - 72, 28], [cx + 76, cy - 36, 25],
      [cx - 40 + fShift * 0.25, cy - 54, 22], [cx + fShift * 0.25, cy - 60, 24], [cx + 38 + fShift * 0.25, cy - 54, 22],
    ];
    curls.forEach(([hx, hy, hr]) => {
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(cx, cy - 32, r - 8, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  }

  // Optional Ayah Moss-Green Bogo Helmet (#5E6B4A)
  if (helmet && charId === 'ayah') {
    ctx.fillStyle = '#5E6B4A'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, r + 20, Math.PI * 0.94, Math.PI * 2.06);
    ctx.quadraticCurveTo(cx, cy - 54, cx - r - 18, cy - 4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Glossy helmet highlight + retro visor snap button
    ctx.strokeStyle = '#7E8E66'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx - 10, cy - 22, r - 6, Math.PI * 1.18, Math.PI * 1.65); ctx.stroke();
    ctx.fillStyle = '#D1D5DB'; ctx.strokeStyle = outline; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx + fShift * 0.5, cy - 46, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Chin strap
    ctx.strokeStyle = '#1F2937'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(cx - r + 6, cy + 16); ctx.quadraticCurveTo(cx + fShift * 0.3, cy + r + 14, cx + r - 6, cy + 16); ctx.stroke();
  }

  // EYES & EYEBROWS (100% of expression; ZERO mouth animation!)
  const ey = cy - 2;
  const exL = view === 'side' ? cx + 28 : cx - 30 + fShift;
  const exR = view === 'side' ? cx + 28 : cx + 30 + fShift;
  const drawLeft = view !== 'side';

  ctx.strokeStyle = outline; ctx.fillStyle = outline; ctx.lineCap = 'round';
  const drawOneEye = (ex) => {
    if (expr === 'lega' || expr === 'senyum_tipis') {
      ctx.lineWidth = 8.5;
      ctx.beginPath(); ctx.arc(ex, ey + 9, 14.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === 'kaget') {
      ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ex, ey, 16.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex + lookX * 2, ey, 6.2, 0, Math.PI * 2); ctx.fill();
    } else if (expr === 'menangis') {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey + 2, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.arc(ex - 3, ey - 1.5, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.ellipse(ex, ey + 12, 12, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex - 2.8, ey - 2.8, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  };
  if (drawLeft) drawOneEye(exL);
  drawOneEye(exR);

  // Tired under-eye crease for Ayah
  if (charId === 'ayah') {
    ctx.strokeStyle = 'rgba(72, 42, 24, 0.45)'; ctx.lineWidth = 4;
    if (drawLeft) { ctx.beginPath(); ctx.arc(exL, ey + 8, 12.5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(exR, ey + 8, 12.5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }

  // Eyebrows
  ctx.strokeStyle = outline; ctx.lineWidth = 7.5;
  const by = ey - 23;
  ctx.beginPath();
  if (expr === 'sedih' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 16, by + 6); ctx.lineTo(exL + 13, by - 7); }
    ctx.moveTo(exR - 13, by - 7); ctx.lineTo(exR + 16, by + 6);
  } else if (expr === 'kaget') {
    if (drawLeft) { ctx.moveTo(exL - 16, by - 11); ctx.quadraticCurveTo(exL, by - 20, exL + 16, by - 11); }
    ctx.moveTo(exR - 16, by - 11); ctx.quadraticCurveTo(exR, by - 20, exR + 16, by - 11);
  } else if (expr === 'lega' || expr === 'senyum_tipis') {
    if (drawLeft) { ctx.moveTo(exL - 14, by - 2); ctx.quadraticCurveTo(exL, by - 9, exL + 14, by - 2); }
    ctx.moveTo(exR - 14, by - 2); ctx.quadraticCurveTo(exR, by - 9, exR + 14, by - 2);
  } else {
    if (drawLeft) { ctx.moveTo(exL - 14, by); ctx.lineTo(exL + 14, by); }
    ctx.moveTo(exR - 14, by); ctx.lineTo(exR + 14, by);
  }
  ctx.stroke();

  // Thin mustache for Ayah (static)
  if (charId === 'ayah') {
    ctx.strokeStyle = '#374151'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 20 + fShift * 0.75, cy + 28);
    ctx.quadraticCurveTo(cx + fShift * 0.75, cy + 23, cx + 20 + fShift * 0.75, cy + 28);
    ctx.stroke();
  }

  // STATIC MINIMAL MOUTH LINE (100% IDENTICAL across all expressions — ZERO mouth animation!)
  ctx.strokeStyle = '#3B281B'; ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(cx - 9 + fShift * 0.75, cy + 40);
  ctx.lineTo(cx + 9 + fShift * 0.75, cy + 40);
  ctx.stroke();

  // Animated tears when crying / emotional
  if (tears > 0.02 || expr === 'menangis') {
    const tVal = tears > 0.02 ? tears : 0.35;
    const dropY1 = ey + 16 + (tVal % 1) * 42;
    const dropY2 = ey + 16 + ((tVal + 0.45) % 1) * 42;
    const drops = drawLeft ? [[exL - 4, dropY1], [exR + 4, dropY2]] : [[exR + 4, dropY1]];
    drops.forEach(([tx, ty]) => {
      ctx.fillStyle = '#38BDF8'; ctx.strokeStyle = '#0369A1'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 10);
      ctx.quadraticCurveTo(tx + 8, ty + 4, tx, ty + 10);
      ctx.quadraticCurveTo(tx - 8, ty + 4, tx, ty - 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.arc(tx - 2, ty + 2, 2.3, 0, Math.PI * 2); ctx.fill();
    });
  }
}

// ---------- LOCKED BODY RENDERERS ----------
// AYAH (Pak Harjo, 50 tahun):
// - Jaket parasut abu pudar #8E959C + tambalan kotak biru di siku kiri (#2563EB)
// - Kaus dalam putih kekuningan (#F3EED9), celana bahan hitam (#23272F)
// - Handuk kecil kuning (#FACC15) di leher
// - Sepatu lama (lakban perak, sol sedikit menganga) OR Sepatu baru (hitam mengilap tanpa lakban, S9-S11)
// - Optional jas hujan transparan sobek di bahu kiri (ONLY S7-S8!)
export function drawAyahBody(ctx, w, h, opts = {}) {
  const { view = 'front', newShoes = false, raincoat = false, sit = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const outline = '#1A1A1A';
  const sideScale = view === 'side' ? 0.68 : 1.0;
  const cx = w * 0.5;

  // Legs: Black dress trousers (#23272F with outline so NEVER solid black block!)
  ctx.lineCap = 'round';
  const legs = view === 'side' ? [cx] : [cx - 44, cx + 44];
  const kneeY = sit ? h * 0.74 : h * 0.89;
  legs.forEach((lx) => {
    ctx.strokeStyle = outline; ctx.lineWidth = 60;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, kneeY); ctx.stroke();
    ctx.strokeStyle = '#23272F'; ctx.lineWidth = 44;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, kneeY); ctx.stroke();

    // Shoes: OLD (silver duct tape + slightly gaping sole) vs NEW (shiny black without tape)
    const sy = sit ? h * 0.72 : h * 0.87;
    if (!newShoes) {
      ctx.fillStyle = '#272A30'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
      roundRect(ctx, lx - 36, sy, 76, 42, 16); ctx.fill(); ctx.stroke();
      // Slightly gaping sole at toe
      ctx.fillStyle = '#4B5563'; ctx.strokeStyle = outline; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(lx + 10, sy + 36);
      ctx.lineTo(lx + 42, sy + 44);
      ctx.lineTo(lx + 38, sy + 34);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Silver duct tape wrap on toe ("ujung dilapisi lakban perak")
      ctx.fillStyle = '#CBD5E1'; ctx.strokeStyle = outline; ctx.lineWidth = 5;
      roundRect(ctx, lx + 4, sy + 4, 34, 32, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(lx + 10, sy + 12); ctx.lineTo(lx + 32, sy + 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx + 10, sy + 24); ctx.lineTo(lx + 32, sy + 24); ctx.stroke();
    } else {
      // New shiny black shoes ("hitam mengilap tanpa lakban")
      ctx.fillStyle = '#1D2129'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
      roundRect(ctx, lx - 36, sy, 76, 40, 16); ctx.fill(); ctx.stroke();
      // Crisp glossy reflection arc
      ctx.strokeStyle = '#E5E7EB'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(lx - 14, sy + 11); ctx.quadraticCurveTo(lx + 10, sy + 6, lx + 26, sy + 14); ctx.stroke();
      ctx.fillStyle = '#374151'; ctx.fillRect(lx - 30, sy + 32, 64, 7);
    }
  });

  // Torso: Plain faded gray parachute jacket #8E959C (NO brand logos!)
  const tw = w * 0.44 * sideScale;
  ctx.fillStyle = '#8E959C'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - tw / 2, h * 0.22, tw, h * 0.40, 40); ctx.fill(); ctx.stroke();

  if (view !== 'back') {
    // Yellowish-white undershirt V-neck (#F3EED9)
    ctx.fillStyle = '#F3EED9'; ctx.strokeStyle = outline; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 28, h * 0.22);
    ctx.lineTo(cx, h * 0.36);
    ctx.lineTo(cx + 28, h * 0.22);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Zipper line
    ctx.strokeStyle = '#525866'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, h * 0.36); ctx.lineTo(cx, h * 0.61); ctx.stroke();
  }

  // Small yellow towel around neck ("handuk kecil kuning di leher")
  ctx.fillStyle = '#FACC15'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
  roundRect(ctx, cx - 54 * sideScale, h * 0.19, 108 * sideScale, 36, 18); ctx.fill(); ctx.stroke();
  if (view !== 'back') {
    roundRect(ctx, cx - 36, h * 0.23, 28, 72, 10); ctx.fill(); ctx.stroke();
    roundRect(ctx, cx + 10, h * 0.23, 28, 62, 10); ctx.fill(); ctx.stroke();
  }

  // Blue square patch on Ayah's left elbow ("tambalan kotak biru di siku kiri") is rendered on the articulated left arm (side === 1)

  // Optional transparent raincoat torn at left shoulder (ONLY S7-S8!)
  if (raincoat) {
    ctx.save();
    ctx.fillStyle = 'rgba(203, 213, 225, 0.36)';
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 7;
    roundRect(ctx, cx - tw * 0.56, h * 0.20, tw * 1.12, h * 0.49, 44);
    ctx.fill(); ctx.stroke();
    // Tear at left shoulder ("sobek di bahu kiri")
    ctx.fillStyle = 'rgba(248, 250, 252, 0.75)';
    ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - tw * 0.45, h * 0.22);
    ctx.lineTo(cx - tw * 0.28, h * 0.26);
    ctx.lineTo(cx - tw * 0.38, h * 0.31);
    ctx.lineTo(cx - tw * 0.22, h * 0.33);
    ctx.stroke();
    ctx.restore();
  }
}

// BIMA (17 tahun):
// - 'school' (S1, S3, S10, S11): white short-sleeve shirt, gray pants, black belt, dark blue backpack #1F3C88, white school shoes
// - 'home' (S4-S9): light blue t-shirt #8EC5FF, gray sweatpants, NO backpack
// - Optional gray hooded jacket ('hoodie' in S7-S8 before draping on Ayah)
export function drawBimaBody(ctx, w, h, opts = {}) {
  const { costume = 'school', view = 'front', jacket = false } = opts;
  ctx.clearRect(0, 0, w, h);
  const outline = '#1A1A1A';
  const sideScale = view === 'side' ? 0.68 : 1.0;
  const cx = w * 0.5;
  const isSchool = costume === 'school';

  // Legs
  ctx.lineCap = 'round';
  const legs = view === 'side' ? [cx] : [cx - 46, cx + 46];
  legs.forEach((lx) => {
    ctx.strokeStyle = outline; ctx.lineWidth = 64;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, h * 0.90); ctx.stroke();
    ctx.strokeStyle = isSchool ? '#64748B' : '#6B7280'; ctx.lineWidth = 46;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, h * 0.90); ctx.stroke();

    // Shoes: White school sneakers (school) or dark home slippers/shoes (home)
    ctx.fillStyle = isSchool ? '#F1F5F9' : '#374151';
    ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, lx - 34, h * 0.88, 72, 40, 16); ctx.fill(); ctx.stroke();
    if (isSchool) {
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(lx - 26, h * 0.92, 54, 7);
    }
  });

  // Dark blue backpack behind on side/back in school mode (#1F3C88)
  if (isSchool && (view === 'side' || view === 'back')) {
    ctx.fillStyle = '#1F3C88'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    const bx = view === 'side' ? cx - 94 : cx - 98;
    const bw = view === 'side' ? 74 : 196;
    roundRect(ctx, bx, h * 0.25, bw, h * 0.34, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3B82F6';
    roundRect(ctx, bx + 14, h * 0.42, bw - 28, h * 0.12, 12); ctx.fill(); ctx.stroke();
  }

  // Torso
  const tw = w * 0.46 * sideScale;
  const torsoColor = jacket ? '#94A3B8' : (isSchool ? '#F8FAFC' : '#8EC5FF');
  ctx.fillStyle = torsoColor; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - tw / 2, h * 0.22, tw, h * 0.40, 40); ctx.fill(); ctx.stroke();

  if (view !== 'back') {
    if (jacket) {
      // Gray hooded jacket zipper + hood collar
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, h * 0.24); ctx.lineTo(cx, h * 0.61); ctx.stroke();
    } else if (isSchool) {
      // School shirt collar, button placket, black belt
      ctx.strokeStyle = outline; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(cx - 32, h * 0.22); ctx.lineTo(cx, h * 0.29); ctx.lineTo(cx + 32, h * 0.22); ctx.stroke();
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, h * 0.29); ctx.lineTo(cx, h * 0.56); ctx.stroke();
      // Black belt
      ctx.fillStyle = '#1E293B'; ctx.strokeStyle = outline; ctx.lineWidth = 6;
      ctx.fillRect(cx - tw * 0.48, h * 0.56, tw * 0.96, 20);
      ctx.strokeRect(cx - tw * 0.48, h * 0.56, tw * 0.96, 20);
      ctx.fillStyle = '#E2E8F0'; ctx.fillRect(cx - 14, h * 0.565, 28, 16);
      // Dark blue backpack straps (#1F3C88)
      if (view !== 'side') {
        ctx.strokeStyle = '#1F3C88'; ctx.lineWidth = 22;
        ctx.beginPath(); ctx.moveTo(cx - tw * 0.36, h * 0.23); ctx.lineTo(cx - tw * 0.38, h * 0.55); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + tw * 0.36, h * 0.23); ctx.lineTo(cx + tw * 0.38, h * 0.55); ctx.stroke();
      }
    } else {
      // Light blue home t-shirt round neck
      ctx.strokeStyle = '#3B82F6'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(cx, h * 0.22, 32, 0.1, Math.PI - 0.1); ctx.stroke();
    }
  }
}

// RAFI (17 tahun, ONLY S3 & S10):
// - Red basketball tee #D93025 under unbuttoned white school shirt, gray trousers, red backpack
export function drawRafiBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const outline = '#1A1A1A';
  const sideScale = view === 'side' ? 0.68 : 1.0;
  const cx = w * 0.5;

  ctx.lineCap = 'round';
  const legs = view === 'side' ? [cx] : [cx - 44, cx + 44];
  legs.forEach((lx) => {
    ctx.strokeStyle = outline; ctx.lineWidth = 58;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, h * 0.90); ctx.stroke();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 42;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, h * 0.90); ctx.stroke();
    ctx.fillStyle = '#F1F5F9'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    roundRect(ctx, lx - 32, h * 0.88, 68, 38, 15); ctx.fill(); ctx.stroke();
  });

  // Red backpack behind
  if (view === 'side' || view === 'back') {
    ctx.fillStyle = '#B91C1C'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    roundRect(ctx, cx - 90, h * 0.25, view === 'side' ? 72 : 180, h * 0.34, 24); ctx.fill(); ctx.stroke();
  }

  // Inner red basketball tee #D93025
  const tw = w * 0.44 * sideScale;
  ctx.fillStyle = '#D93025'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - tw / 2, h * 0.22, tw, h * 0.40, 38); ctx.fill(); ctx.stroke();

  // Unbuttoned white school uniform overshirt flaps
  if (view !== 'back') {
    ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    roundRect(ctx, cx - tw / 2, h * 0.22, tw * 0.34, h * 0.40, 14); ctx.fill(); ctx.stroke();
    roundRect(ctx, cx + tw * 0.16, h * 0.22, tw * 0.34, h * 0.40, 14); ctx.fill(); ctx.stroke();
    // Red backpack straps
    if (view !== 'side') {
      ctx.strokeStyle = '#991B1B'; ctx.lineWidth = 20;
      ctx.beginPath(); ctx.moveTo(cx - tw * 0.36, h * 0.23); ctx.lineTo(cx - tw * 0.38, h * 0.55); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + tw * 0.36, h * 0.23); ctx.lineTo(cx + tw * 0.38, h * 0.55); ctx.stroke();
    }
  }
}

// ---------- 3D CHARACTER RIG FACTORY (G4 FACE LUMINANCE FLOOR + 5-FINGER HANDS!) ----------
export function createCharacter(charId) {
  // Proportions: Ayah = 1.68m (100%), Bima = 105% Ayah = 1.76m, Rafi = 1.78m
  const h = charId === 'ayah' ? 1.68 : (charId === 'bima' ? 1.76 : 1.78);
  const wScale = charId === 'ayah' ? 0.96 : (charId === 'bima' ? 1.04 : 0.94);
  const skin = charId === 'ayah' ? '#B9794B' : (charId === 'bima' ? '#C99062' : '#C4885B');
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
    else if (charId === 'bima') drawBimaBody(bodyCtx, 512, 768, opts);
    else drawRafiBody(bodyCtx, 512, 768, opts);
    bodyTex.needsUpdate = true;
  }
  setBody({});

  const bodyMat = new THREE.MeshStandardMaterial({
    map: bodyTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
    roughness: 0.78, metalness: 0.0,
    emissive: new THREE.Color(charId === 'ayah' ? '#363a35' : (charId === 'bima' ? '#2c3d52' : '#4a1d19')),
    emissiveIntensity: 0.24,
  });
  const bodyMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.78 * wScale, h * 1.12), bodyMat);
  bodyMesh.position.y = h * 0.56;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // Head mesh (G4 >= 35% face luminance guaranteed even at night/rain!)
  const headCv = document.createElement('canvas'); headCv.width = 384; headCv.height = 384;
  const headCtx = headCv.getContext('2d');
  const headTex = new THREE.CanvasTexture(headCv); headTex.colorSpace = THREE.SRGBColorSpace;
  let lastFaceKey = '';
  function setFace(expr = 'netral', tears = 0, view = 'front', lookX = 0, helmet = false) {
    const tq = Math.round(tears * 12) / 12;
    const key = `${expr}|${tq}|${view}|${Math.round(lookX * 4)}|${helmet ? 1 : 0}`;
    if (key === lastFaceKey) return;
    lastFaceKey = key;
    drawCharacterHead(headCtx, charId, { expr, tears: tq, view, lookX, helmet });
    headTex.needsUpdate = true;
  }
  setFace('netral', 0, 'front', 0, false);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, h * 0.86, 0.045);
  const headMat = new THREE.MeshStandardMaterial({
    map: headTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide,
    roughness: 0.72, metalness: 0.0,
    emissiveMap: headTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.42, // guarantees >= 35% face luminance across all night/rain shots!
  });
  const headMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.45, h * 0.45), headMat);
  headMesh.position.y = h * 0.14;
  headMesh.castShadow = true;
  headPivot.add(headMesh);
  root.add(headPivot);

  // Articulated 2D Flat-Outline Arms WITH 5-FINGER HANDS (G15) + Ayah's left-elbow blue patch!
  function makeArm(side) {
    const piv = new THREE.Group();
    piv.position.set(side * h * 0.17 * wScale, h * 0.78, 0.065);
    const armCv = document.createElement('canvas'); armCv.width = 180; armCv.height = 420;
    const armCtx = armCv.getContext('2d');
    const armTex = new THREE.CanvasTexture(armCv); armTex.colorSpace = THREE.SRGBColorSpace;
    let lastArmColor = '';
    function setArmStyle(sleeveColor, shortSleeve = false) {
      const k = `${sleeveColor}|${shortSleeve}`;
      if (k === lastArmColor) return;
      lastArmColor = k;
      armCtx.clearRect(0, 0, 180, 420);
      armCtx.lineCap = 'round';
      if (shortSleeve) {
        // Forearm skin
        armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 40;
        armCtx.beginPath(); armCtx.moveTo(90, 145); armCtx.lineTo(90, 315); armCtx.stroke();
        armCtx.strokeStyle = skin; armCtx.lineWidth = 24;
        armCtx.beginPath(); armCtx.moveTo(90, 145); armCtx.lineTo(90, 315); armCtx.stroke();
        // Short sleeve top
        armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 48;
        armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 155); armCtx.stroke();
        armCtx.strokeStyle = sleeveColor; armCtx.lineWidth = 32;
        armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 155); armCtx.stroke();
      } else {
        armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 46;
        armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 315); armCtx.stroke();
        armCtx.strokeStyle = sleeveColor; armCtx.lineWidth = 30;
        armCtx.beginPath(); armCtx.moveTo(90, 46); armCtx.lineTo(90, 315); armCtx.stroke();
      }
      // Ayah's blue square patch on left elbow ("tambalan kotak biru di siku kiri", side === 1 in front view)!
      if (charId === 'ayah' && side === 1) {
        armCtx.fillStyle = '#2563EB'; armCtx.strokeStyle = '#1A1A1A'; armCtx.lineWidth = 5;
        roundRect(armCtx, 73, 165, 34, 34, 5); armCtx.fill(); armCtx.stroke();
      }
      // 5-finger cartoon hand!
      drawFiveFingerHand(armCtx, 90, 342, skin, 1.05, side, true);
      armTex.needsUpdate = true;
    }
    const defCol = charId === 'ayah' ? '#8E959C' : (charId === 'bima' ? '#F8FAFC' : '#F8FAFC');
    setArmStyle(defCol, charId !== 'ayah');

    const mat = new THREE.MeshStandardMaterial({
      map: armTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8,
      emissive: new THREE.Color('#28323e'), emissiveIntensity: 0.24,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.21, h * 0.46), mat);
    mesh.position.y = -h * 0.17;
    mesh.castShadow = true;
    piv.add(mesh);
    piv.userData.setArmStyle = setArmStyle;
    return piv;
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);
  root.add(armL, armR);

  const bubbleAnchor = new THREE.Object3D();
  bubbleAnchor.position.set(0, h * 1.24, 0.08);
  root.add(bubbleAnchor);

  function setArmOutfit(sleeveColor, shortSleeve) {
    armL.userData.setArmStyle(sleeveColor, shortSleeve);
    armR.userData.setArmStyle(sleeveColor, shortSleeve);
  }

  return { root, bodyMesh, headPivot, headMesh, armL, armR, bubbleAnchor, setFace, setBody, setArmOutfit, height: h };
}

// ============================================================================
// LOCKED CANONICAL 3D PROPS (Identical across all shots per G7!)
// 1. Motor Bebek Tua Krem #D9C7A0 (karat, jok sobek plastik, tanpa logo/plat)
// 2. Buku Catatan (sampul biru kusam, kotak-kotak, tulisan pensil tebal)
// 3. Kotak Sepatu (kardus cokelat, tali rafia merah, tulisan spidol hitam)
// 4. Sepatu Lama (hitam, lakban perak, sol menganga) & Sepatu Baru (hitam mengilap)
// 5. Bungkus Nasi (kertas cokelat berminyak, nasi putih + lauk)
// 6. Papan Jadwal Pos Ojek (tripleks cokelat, tulisan cat putih tangan)
// 7. Payung Hitam Polos
// ============================================================================

// 1. Motor Bebek Tua Krem #D9C7A0 (NO brand logo, NO readable license plate!)
export function makeOldMotorbike() {
  const g = new THREE.Group();
  const creamMat = new THREE.MeshStandardMaterial({ color: '#D9C7A0', roughness: 0.65 });
  const rustMat = new THREE.MeshStandardMaterial({ color: '#7C4326', roughness: 0.92 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#374151', roughness: 0.55, metalness: 0.45 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1F242B', roughness: 0.9 });

  // Two wheels (front & rear)
  for (const wx of [-0.62, 0.62]) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 12, 24), tireMat);
    tire.position.set(wx, 0.30, 0); tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 16), darkMetal);
    rim.rotation.x = Math.PI / 2; rim.position.set(wx, 0.30, 0);
    g.add(tire, rim);
  }
  // Underbone frame + rear body fairing in cream #D9C7A0 + rust patches
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.30), creamMat);
  rearBody.position.set(-0.34, 0.64, 0); rearBody.castShadow = true;
  const frontLegShield = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.34), creamMat);
  frontLegShield.position.set(0.36, 0.66, 0); frontLegShield.rotation.z = 0.22; frontLegShield.castShadow = true;
  const stepBridge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.22), darkMetal);
  stepBridge.position.set(0.06, 0.42, 0);
  // Rust spots ("bercak karat")
  const rust1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.31), rustMat);
  rust1.position.set(-0.46, 0.60, 0);
  const rust2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.35), rustMat);
  rust2.position.set(0.34, 0.48, 0);
  // Torn seat patched with black plastic ("jok sobek dilapis plastik")
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.13, 0.26), new THREE.MeshStandardMaterial({ color: '#1F2937', roughness: 0.75 }));
  seat.position.set(-0.28, 0.82, 0);
  const plasticPatch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.27), new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.25 }));
  plasticPatch.position.set(-0.18, 0.82, 0);
  // Handlebar & warm headlight
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.45, 10), creamMat);
  stem.position.set(0.44, 0.94, 0); stem.rotation.z = 0.20;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 10), darkMetal);
  bar.rotation.x = Math.PI / 2; bar.position.set(0.42, 1.12, 0);
  const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), new THREE.MeshBasicMaterial({ color: '#FEF08A' }));
  headlight.position.set(0.50, 1.06, 0);
  // Exhaust pipe + blank plate (no readable plate text!)
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.82, 10), new THREE.MeshStandardMaterial({ color: '#6B7280', metalness: 0.6, roughness: 0.45 }));
  exhaust.rotation.z = Math.PI / 2; exhaust.position.set(-0.34, 0.27, 0.16);
  const blankPlate = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.10, 0.18), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 }));
  blankPlate.position.set(-0.74, 0.52, 0);
  // Kickstand
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 8), darkMetal);
  stand.position.set(-0.08, 0.18, 0.14); stand.rotation.x = 0.35;

  g.add(rearBody, frontLegShield, stepBridge, rust1, rust2, seat, plasticPatch, stem, bar, headlight, exhaust, blankPlate, stand);
  return g;
}

// 2. Buku Catatan Ayah ("buku tulis kotak-kotak sampul biru kusam, tulisan tangan pensil tebal")
export function makeNotebook3D() {
  const g = new THREE.Group();
  // Dull blue outer cover
  const cover = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.88, 0.035),
    new THREE.MeshStandardMaterial({ color: '#4B6B8A', roughness: 0.88 })
  );
  cover.castShadow = true;

  // Grid-paper page with bold pencil handwriting (G2: sharp in-world text!)
  const pageTex = makeCanvasTex(960, 720, (ctx, w, h) => {
    ctx.fillStyle = '#F7F4EA'; ctx.fillRect(0, 0, w, h);
    // Notebook grid squares ("buku tulis kotak-kotak")
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2.5;
    for (let x = 24; x < w; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 24; y < h; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    // Spine crease & red margin line
    ctx.strokeStyle = '#FCA5A5'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(76, 0); ctx.lineTo(76, h); ctx.stroke();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12);

    // Bold pencil handwriting ("tulisan pensil tebal")
    ctx.fillStyle = '#272B33'; ctx.textAlign = 'left';
    ctx.font = '900 44px Montserrat, Arial Black, sans-serif';
    ctx.fillText('TARGET HARI INI:', 108, 128);
    ctx.fillStyle = '#1E293B';
    ctx.font = '900 54px Montserrat, Arial Black, sans-serif';
    ctx.fillText('Rp100.000', 108, 198);

    ctx.fillStyle = '#1E3A8A';
    ctx.font = '900 42px Montserrat, Arial Black, sans-serif';
    ctx.fillText('SISIH SEKOLAH BIMA:', 108, 326);
    ctx.font = '900 54px Montserrat, Arial Black, sans-serif';
    ctx.fillText('Rp20.000', 108, 396);

    ctx.fillStyle = '#991B1B';
    ctx.font = '900 44px Montserrat, Arial Black, sans-serif';
    ctx.fillText('SEPATU AYAH:', 108, 534);
    ctx.font = '900 64px Montserrat, Arial Black, sans-serif';
    ctx.fillText('NANTI DULU', 108, 616);
  }).tex;

  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.80),
    new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.82 })
  );
  page.position.z = 0.020;

  // Yellow highlighter overlay plane on top of page for S6 underline!
  const hlCv = document.createElement('canvas'); hlCv.width = 960; hlCv.height = 720;
  const hlCtx = hlCv.getContext('2d');
  const hlTex = new THREE.CanvasTexture(hlCv); hlTex.colorSpace = THREE.SRGBColorSpace;
  function updateUnderline(prog) {
    hlCtx.clearRect(0, 0, 960, 720);
    if (prog <= 0.01) { hlTex.needsUpdate = true; return; }
    hlCtx.strokeStyle = 'rgba(250, 204, 21, 0.92)';
    hlCtx.lineWidth = 22; hlCtx.lineCap = 'round';
    hlCtx.beginPath();
    hlCtx.moveTo(104, 634);
    hlCtx.lineTo(104 + 490 * Math.min(1, prog), 634);
    hlCtx.stroke();
    hlTex.needsUpdate = true;
  }
  const hlMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.80),
    new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, depthWrite: false })
  );
  hlMesh.position.z = 0.024;

  g.add(cover, page, hlMesh);
  return { group: g, updateUnderline };
}

// 3. Kotak Sepatu ("kardus cokelat, tali rafia merah, tulisan spidol hitam")
export function makeShoeBox3D() {
  const g = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({ color: '#B48252', roughness: 0.88 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.44), boxMat);
  box.position.y = 0.14; box.castShadow = true; box.receiveShadow = true;

  // Lid with sharp black marker handwriting: "UNTUK AYAH" / "DARI TABUNGAN JAJAN BIMA"
  const lidTex = makeCanvasTex(960, 620, (ctx, w, h) => {
    ctx.fillStyle = '#C4915E'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7C522B'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#111827'; ctx.textAlign = 'center';
    ctx.font = '900 80px Montserrat, Arial Black, sans-serif';
    ctx.fillText('UNTUK AYAH', w / 2, 185);
    ctx.font = '900 44px Montserrat, Arial Black, sans-serif';
    ctx.fillText('DARI TABUNGAN', w / 2, 435);
    ctx.fillText('JAJAN BIMA', w / 2, 495);
  }).tex;
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.285, -0.22);
  const lidMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.71, 0.04, 0.47),
    [boxMat, boxMat, new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.82 }), boxMat, boxMat, boxMat]
  );
  lidMesh.position.set(0, 0, 0.22);
  lidMesh.castShadow = true;

  // Yellow highlighter overlay on lid for S9 ("lingkari UNTUK AYAH")
  const hlCv = document.createElement('canvas'); hlCv.width = 960; hlCv.height = 620;
  const hlCtx = hlCv.getContext('2d');
  const hlTex = new THREE.CanvasTexture(hlCv); hlTex.colorSpace = THREE.SRGBColorSpace;
  function updateCircle(prog) {
    hlCtx.clearRect(0, 0, 960, 620);
    if (prog <= 0.01) { hlTex.needsUpdate = true; return; }
    hlCtx.strokeStyle = 'rgba(250, 204, 21, 0.94)';
    hlCtx.lineWidth = 22; hlCtx.lineCap = 'round';
    hlCtx.beginPath();
    hlCtx.ellipse(480, 158, 345, 72, -0.015, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 2.08 * Math.min(1, prog));
    hlCtx.stroke();
    hlTex.needsUpdate = true;
  }
  const hlPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.70, 0.46),
    new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, depthWrite: false })
  );
  hlPlane.rotation.x = -Math.PI / 2;
  hlPlane.position.set(0, 0.023, 0.22);
  lidGroup.add(lidMesh, hlPlane);

  // Red raffia string tied cleanly near outer right/left edge so center text stays 100% unobstructed!
  const rafiaGroup = new THREE.Group();
  const rafiaMat = new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.55 });
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.31, 0.022), rafiaMat);
  r1.position.set(0, 0.16, 0);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.31, 0.49), rafiaMat);
  r2.position.set(-0.27, 0.16, 0);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), rafiaMat);
  knot.position.set(-0.27, 0.315, 0);
  rafiaGroup.add(r1, r2, knot);

  g.add(box, lidGroup, rafiaGroup);
  return { group: g, lidGroup, rafiaGroup, updateCircle };
}

// 4. Sepatu Ayah 3D: 'old' (lakban perak berlapis, sol menganga, benang mencuat) vs 'new' (hitam mengilap tanpa lakban)
export function makeShoeProp3D(mode = 'old') {
  const g = new THREE.Group();
  const bodyColor = mode === 'old' ? '#262930' : '#181B22';
  const shoeMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: mode === 'old' ? 0.86 : 0.16,
    metalness: mode === 'old' ? 0.05 : 0.32,
  });

  // Main shoe body & ankle collar
  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.24), shoeMat);
  upper.position.set(0, 0.13, 0); upper.castShadow = true;
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.23), shoeMat);
  collar.position.set(-0.14, 0.24, 0); collar.castShadow = true;
  const sole = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.045, 0.25),
    new THREE.MeshStandardMaterial({ color: mode === 'old' ? '#3F444E' : '#111827', roughness: 0.7 })
  );
  sole.position.set(0, 0.025, 0);
  g.add(upper, collar, sole);

  if (mode === 'old') {
    // Silver duct tape strips wrapped around toe ("lakban perak berlapis di ujung")
    const tapeMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.35, metalness: 0.25 });
    for (let i = 0; i < 3; i++) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.19, 0.255), tapeMat);
      t.position.set(0.11 + i * 0.065, 0.125, 0);
      t.rotation.z = (i - 1) * 0.07;
      g.add(t);
    }
    // Gaping toe sole + loose threads ("sol menganga, benang mencuat")
    const gapSole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.23), new THREE.MeshStandardMaterial({ color: '#374151', roughness: 0.9 }));
    gapSole.position.set(0.24, 0.015, 0); gapSole.rotation.z = -0.22;
    g.add(gapSole);
    const threadMat = new THREE.MeshBasicMaterial({ color: '#E5E7EB' });
    for (const [tx, ty, tz, rz] of [[0.27, 0.07, 0.09, 0.6], [0.22, 0.14, -0.09, -0.5], [0.02, 0.21, 0.10, 0.8]]) {
      const th = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 6), threadMat);
      th.position.set(tx, ty, tz); th.rotation.z = rz;
      g.add(th);
    }
  } else {
    // Shiny specular highlight stripe on new shoe
    const shine = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.14), new THREE.MeshBasicMaterial({ color: '#9CA3AF' }));
    shine.position.set(0.08, 0.225, 0);
    g.add(shine);
  }
  return g;
}

// 5. Bungkus Nasi ("kertas cokelat berminyak, isi nasi putih dan sedikit lauk")
export function makeRiceWrap3D(opened = false) {
  const g = new THREE.Group();
  const paperMat = new THREE.MeshStandardMaterial({ color: '#A97848', roughness: 0.48 }); // slightly glossy oily brown paper
  if (!opened) {
    const bundle = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 1), paperMat);
    bundle.scale.set(1.15, 0.72, 1.0);
    bundle.position.y = 0.09; bundle.castShadow = true;
    const rubberBand = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.01, 6, 16), new THREE.MeshStandardMaterial({ color: '#DC2626' }));
    rubberBand.rotation.x = Math.PI / 2; rubberBand.position.y = 0.10;
    g.add(bundle, rubberBand);
  } else {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.15, 0.03, 12), paperMat);
    base.position.y = 0.015;
    const rice = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.85 }));
    rice.scale.set(1.0, 0.55, 1.0); rice.position.set(-0.02, 0.045, 0);
    const lauk = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.03, 0.05), new THREE.MeshStandardMaterial({ color: '#854D0E', roughness: 0.7 }));
    lauk.position.set(0.08, 0.04, 0.03);
    g.add(base, rice, lauk);
  }
  return g;
}

// 6. Papan Jadwal Pos Ojek ("papan tripleks cokelat, tulisan cat putih tangan": NARIK / 04.30 - 22.00 / SETIAP HARI)
export function makeScheduleBoard3D() {
  const g = new THREE.Group();
  const boardTex = makeCanvasTex(960, 680, (ctx, w, h) => {
    ctx.fillStyle = '#7C532F'; ctx.fillRect(0, 0, w, h);
    // Subtle wood grain
    ctx.strokeStyle = 'rgba(60, 35, 15, 0.35)'; ctx.lineWidth = 4;
    for (let y = 30; y < h; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + 8); ctx.stroke(); }
    ctx.strokeStyle = '#3E2712'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, w - 18, h - 18);

    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
    ctx.font = '900 84px Montserrat, Arial Black, sans-serif';
    ctx.fillText('NARIK', w / 2, 165);
    ctx.font = '900 108px Montserrat, Arial Black, sans-serif';
    ctx.fillText('04.30 - 22.00', w / 2, 370);
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 72px Montserrat, Arial Black, sans-serif';
    ctx.fillText('SETIAP HARI', w / 2, 540);
  }).tex;

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 1.00, 0.05),
    new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.82 })
  );
  board.castShadow = true;

  // Yellow highlighter circle overlay on "04.30 - 22.00"
  const hlCv = document.createElement('canvas'); hlCv.width = 960; hlCv.height = 680;
  const hlCtx = hlCv.getContext('2d');
  const hlTex = new THREE.CanvasTexture(hlCv); hlTex.colorSpace = THREE.SRGBColorSpace;
  function updateCircle(prog) {
    hlCtx.clearRect(0, 0, 960, 680);
    if (prog <= 0.01) { hlTex.needsUpdate = true; return; }
    hlCtx.strokeStyle = 'rgba(250, 204, 21, 0.94)';
    hlCtx.lineWidth = 24; hlCtx.lineCap = 'round';
    hlCtx.beginPath();
    hlCtx.ellipse(480, 336, 405, 84, -0.015, -Math.PI * 0.85, -Math.PI * 0.85 + Math.PI * 2.08 * Math.min(1, prog));
    hlCtx.stroke();
    hlTex.needsUpdate = true;
  }
  const hlMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 1.00),
    new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, depthWrite: false })
  );
  hlMesh.position.z = 0.028;

  g.add(board, hlMesh);
  return { group: g, updateCircle };
}

// 7. Payung Hitam Polos ("Payung hitam polos" for S7-S8)
export function makePlainBlackUmbrella() {
  const g = new THREE.Group();
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.72, 0.32, 12),
    new THREE.MeshStandardMaterial({ color: '#1F242D', roughness: 0.65, side: THREE.DoubleSide })
  );
  canopy.position.y = 0.92; canopy.castShadow = true;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 1.02, 8),
    new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.5, roughness: 0.4 })
  );
  shaft.position.y = 0.50;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.016, 8, 12, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.5 })
  );
  handle.rotation.z = Math.PI;
  handle.position.set(0.055, 0.0, 0);
  g.add(canopy, shaft, handle);
  return g;
}

// 3D Yellow Marker ("spidol kuning 3D")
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
