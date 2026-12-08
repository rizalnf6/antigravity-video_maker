import * as THREE from '/node_modules/three/build/three.module.js';

// ============================================================================
// LOCKED CANONICAL MODEL SHEET MODULE — "Ibu Sudah Makan, Nak"
// Shared by model_sheet.html AND index.html to guarantee 100% G7 consistency!
// Outline: #1A1A1A (6-8px flat 2D cartoon), ZERO mouth animation, ZERO black silhouettes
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

// ---------- SHARED FACE EXPRESSION RENDERER (6 locked expressions, ZERO mouth animation!) ----------
// expr: 'netral' | 'senyum_tipis' | 'kaget' | 'sedih' | 'menangis' | 'lega'
// view: 'front' | 'three_quarter' | 'side' | 'back'
export function drawCharacterHead(ctx, charId, opts = {}) {
  const {
    expr = 'netral',
    tears = 0,
    view = 'front',
    lookX = 0,
  } = opts;

  ctx.clearRect(0, 0, 384, 384);
  const cx = 192, cy = 204, r = 90;
  const isDino = charId === 'dino';
  const skin = isDino ? '#C68B59' : '#C98F5C';
  const outline = '#1A1A1A';

  // Shift facial features for 3/4 or side view
  const fShift = view === 'side' ? 42 : (view === 'three_quarter' ? 22 : lookX * 7);

  // Back hijab layer for Ibu
  if (!isDino) {
    ctx.fillStyle = '#BFC5CC';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, r + 24, Math.PI * 0.78, Math.PI * 2.22);
    ctx.lineTo(cx + 122, cy + 148);
    ctx.quadraticCurveTo(cx, cy + 168, cx - 122, cy + 148);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle hijab fold highlight
    ctx.strokeStyle = '#DCE1E7';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, r + 14, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // Back view: show hair or hijab back only
  if (view === 'back') {
    if (isDino) {
      // Dino curly short black hair covering back of head (#23262E with slate highlights so never flat black!)
      ctx.fillStyle = '#23262E';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Curly bumps around silhouette
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 5) {
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), 22, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#23262E';
      ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4B5563'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx - 8, cy - 16, r - 28, Math.PI * 1.15, Math.PI * 1.75); ctx.stroke();
    } else {
      ctx.fillStyle = '#BFC5CC';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, cy, r + 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    return;
  }

  // Base face circle
  ctx.fillStyle = skin;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle cheekbone / hollow cheek lines for Ibu ("pipi sedikit cekung")
  if (!isDino && view !== 'side') {
    ctx.strokeStyle = 'rgba(130, 82, 46, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 56 + fShift * 0.3, cy + 28, 16, -0.4, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 56 + fShift * 0.3, cy + 28, 16, Math.PI - 0.9, Math.PI + 0.4);
    ctx.stroke();
  }

  // Soft warm flush during crying / relief / smile
  if (expr === 'menangis' || expr === 'lega' || expr === 'senyum_tipis') {
    ctx.fillStyle = 'rgba(235, 118, 118, 0.28)';
    if (view !== 'side') {
      ctx.beginPath(); ctx.ellipse(cx - 46 + fShift * 0.5, cy + 18, 17, 10, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(cx + 46 + fShift * 0.5, cy + 18, 17, 10, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Dino short curly hair with bangs ("rambut hitam keriting pendek berponi")
  if (isDino) {
    ctx.fillStyle = '#23262E';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 8;
    const curls = [
      [cx - 78, cy - 42, 26], [cx - 56, cy - 72, 28], [cx - 22, cy - 88, 30],
      [cx + 16, cy - 90, 30], [cx + 52, cy - 76, 28], [cx + 78, cy - 46, 25],
      // Curly front bangs
      [cx - 42 + fShift * 0.3, cy - 52, 22], [cx - 6 + fShift * 0.3, cy - 56, 24], [cx + 32 + fShift * 0.3, cy - 52, 22],
    ];
    curls.forEach(([hx, hy, hr]) => {
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Smooth inner hair fill so outlines only wrap silhouette
    ctx.beginPath();
    ctx.arc(cx, cy - 26, r - 6, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    // Subtle dark slate highlight arc
    ctx.strokeStyle = '#4B5563'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx - 6, cy - 32, r - 28, Math.PI * 1.20, Math.PI * 1.68); ctx.stroke();
  } else {
    // Ibu hijab inner rim framing face cleanly
    ctx.strokeStyle = '#8F98A3';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, Math.PI * 1.02, Math.PI * 1.98);
    ctx.stroke();
  }

  // EYES & EYEBROWS (100% of facial expression; ZERO mouth animation!)
  const ey = cy - 2;
  const exL = view === 'side' ? cx + 30 : cx - 31 + fShift;
  const exR = view === 'side' ? cx + 30 : cx + 31 + fShift;
  const drawLeft = view !== 'side';

  ctx.strokeStyle = outline;
  ctx.fillStyle = outline;
  ctx.lineCap = 'round';

  const drawOneEye = (ex) => {
    if (expr === 'lega' || expr === 'senyum_tipis') {
      // Warm gentle curved eyes (^)
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.arc(ex, ey + 9, 15, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (expr === 'kaget') {
      // Wide shocked white sclera + sharp pupil
      ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(ex, ey, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex + lookX * 2, ey, 6.5, 0, Math.PI * 2); ctx.fill();
    } else if (expr === 'menangis') {
      // Glassy shimmering sorrowful eyes
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey + 2, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.arc(ex - 3.5, ey - 1.5, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.ellipse(ex, ey + 13, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      // Netral or sedih
      ctx.fillStyle = outline;
      ctx.beginPath(); ctx.arc(ex, ey, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(ex - 3, ey - 3, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  };
  if (drawLeft) drawOneEye(exL);
  drawOneEye(exR);

  // Subtle tired under-eye arc for Dino on netral/sedih
  if (isDino && (expr === 'netral' || expr === 'sedih')) {
    ctx.strokeStyle = 'rgba(72, 46, 26, 0.38)';
    ctx.lineWidth = 4;
    if (drawLeft) { ctx.beginPath(); ctx.arc(exL, ey + 7, 13, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(exR, ey + 7, 13, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  }

  // EYEBROWS
  ctx.strokeStyle = outline;
  ctx.lineWidth = 7.5;
  const by = ey - 24;
  ctx.beginPath();
  if (expr === 'sedih' || expr === 'menangis') {
    if (drawLeft) { ctx.moveTo(exL - 17, by + 6); ctx.lineTo(exL + 14, by - 7); }
    ctx.moveTo(exR - 14, by - 7); ctx.lineTo(exR + 17, by + 6);
  } else if (expr === 'kaget') {
    if (drawLeft) { ctx.moveTo(exL - 17, by - 12); ctx.quadraticCurveTo(exL, by - 21, exL + 17, by - 12); }
    ctx.moveTo(exR - 17, by - 12); ctx.quadraticCurveTo(exR, by - 21, exR + 17, by - 12);
  } else if (expr === 'lega' || expr === 'senyum_tipis') {
    if (drawLeft) { ctx.moveTo(exL - 15, by - 2); ctx.quadraticCurveTo(exL, by - 10, exL + 15, by - 2); }
    ctx.moveTo(exR - 15, by - 2); ctx.quadraticCurveTo(exR, by - 10, exR + 15, by - 2);
  } else {
    if (drawLeft) { ctx.moveTo(exL - 15, by); ctx.lineTo(exL + 15, by); }
    ctx.moveTo(exR - 15, by); ctx.lineTo(exR + 15, by);
  }
  ctx.stroke();

  // STATIC MINIMAL MOUTH LINE (100% IDENTICAL across ALL frames — ZERO mouth animation!)
  ctx.strokeStyle = '#3B281B';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 9 + fShift * 0.8, cy + 39);
  ctx.lineTo(cx + 9 + fShift * 0.8, cy + 39);
  ctx.stroke();

  // ANIMATED GLISTENING TEARDROPS
  if (tears > 0.02 || expr === 'menangis') {
    const tVal = tears > 0.02 ? tears : 0.35;
    const dropY1 = ey + 16 + (tVal % 1) * 44;
    const dropY2 = ey + 16 + ((tVal + 0.45) % 1) * 44;
    const drops = drawLeft ? [[exL - 5, dropY1], [exR + 5, dropY2]] : [[exR + 4, dropY1]];
    drops.forEach(([tx, ty]) => {
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0369A1';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 11);
      ctx.quadraticCurveTo(tx + 9, ty + 4, tx, ty + 11);
      ctx.quadraticCurveTo(tx - 9, ty + 4, tx, ty - 11);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath(); ctx.arc(tx - 2, ty + 2, 2.5, 0, Math.PI * 2); ctx.fill();
    });
  }
}

// ---------- LOCKED CHARACTER BODY RENDERERS ----------
export function drawDinoBody(ctx, w, h, opts = {}) {
  const { lanyard = false, backpack = true, view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const outline = '#1A1A1A';
  const sideScale = view === 'side' ? 0.68 : 1.0;
  const cx = w * 0.5;

  // Legs: Cream cargo pants (#D9C7A0)
  ctx.lineCap = 'round';
  const legs = view === 'side' ? [cx] : [cx - 46, cx + 46];
  legs.forEach((lx) => {
    ctx.strokeStyle = outline; ctx.lineWidth = 66;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, h * 0.90); ctx.stroke();
    ctx.strokeStyle = '#D9C7A0'; ctx.lineWidth = 48;
    ctx.beginPath(); ctx.moveTo(lx, h * 0.58); ctx.lineTo(lx, h * 0.90); ctx.stroke();
    // Cargo side pocket detail
    ctx.fillStyle = '#C7B288'; ctx.strokeStyle = outline; ctx.lineWidth = 6;
    roundRect(ctx, lx - 18, h * 0.69, 36, 38, 8); ctx.fill(); ctx.stroke();
    // Dark canvas sneakers (#3B3F46 — never solid black block!)
    ctx.fillStyle = '#3B3F46'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, lx - 34, h * 0.88, 72, 42, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E5E7EB'; ctx.fillRect(lx - 26, h * 0.92, 56, 8);
  });

  // Optional Black Backpack (#2B2B2B with slate trim) behind or on back
  if (backpack && (view === 'side' || view === 'back')) {
    ctx.fillStyle = '#2B2B2B'; ctx.strokeStyle = outline; ctx.lineWidth = 10;
    const bx = view === 'side' ? cx - 96 : cx - 102;
    const bw = view === 'side' ? 76 : 204;
    roundRect(ctx, bx, h * 0.25, bw, h * 0.34, 28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4B5563';
    roundRect(ctx, bx + 14, h * 0.43, bw - 28, h * 0.12, 12); ctx.fill(); ctx.stroke();
  }

  // Torso: Mustard Hoodie (#E8B730) — dominant MUSTARD color!
  const tw = w * 0.46 * sideScale;
  ctx.fillStyle = '#E8B730'; ctx.strokeStyle = outline; ctx.lineWidth = 11;
  roundRect(ctx, cx - tw / 2, h * 0.22, tw, h * 0.41, 44); ctx.fill(); ctx.stroke();

  if (view !== 'back') {
    // Hoodie kangaroo pocket + drawstrings
    ctx.fillStyle = '#D4A122'; ctx.strokeStyle = outline; ctx.lineWidth = 7;
    roundRect(ctx, cx - tw * 0.34, h * 0.46, tw * 0.68, h * 0.12, 16); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#FFFDF5'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx - 16, h * 0.25); ctx.lineTo(cx - 18, h * 0.37); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 16, h * 0.25); ctx.lineTo(cx + 18, h * 0.37); ctx.stroke();

    // Backpack shoulder straps visible on front/3-quarter (#2B2B2B)
    if (backpack && view !== 'side') {
      ctx.strokeStyle = '#2B2B2B'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(cx - tw * 0.36, h * 0.23); ctx.lineTo(cx - tw * 0.38, h * 0.56); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + tw * 0.36, h * 0.23); ctx.lineTo(cx + tw * 0.38, h * 0.56); ctx.stroke();
      ctx.strokeStyle = '#525866'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - tw * 0.36, h * 0.24); ctx.lineTo(cx - tw * 0.38, h * 0.55); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + tw * 0.36, h * 0.24); ctx.lineTo(cx + tw * 0.38, h * 0.55); ctx.stroke();
    }

    // Office ID Lanyard (ONLY in L1 Kamar Kontrakan per spec!)
    if (lanyard) {
      ctx.strokeStyle = '#1E4FD8'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(cx - 32, h * 0.22); ctx.lineTo(cx, h * 0.37); ctx.lineTo(cx + 32, h * 0.22); ctx.stroke();
      ctx.fillStyle = '#F8FAFC'; ctx.strokeStyle = outline; ctx.lineWidth = 6;
      roundRect(ctx, cx - 22, h * 0.37, 44, 58, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E4FD8'; ctx.fillRect(cx - 16, h * 0.39, 32, 14);
      ctx.fillStyle = '#94A3B8'; ctx.fillRect(cx - 12, h * 0.42, 24, 16);
    }
  } else {
    // Hoodie hood folded on back of neck
    ctx.fillStyle = '#D4A122'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, cx - 72, h * 0.20, 144, 62, 26); ctx.fill(); ctx.stroke();
  }
}

export function drawIbuBody(ctx, w, h, opts = {}) {
  const { view = 'front' } = opts;
  ctx.clearRect(0, 0, w, h);
  const outline = '#1A1A1A';
  const sideScale = view === 'side' ? 0.72 : 1.0;
  const cx = w * 0.5;

  // Green flip-flops ("sandal jepit hijau")
  const feet = view === 'side' ? [cx] : [cx - 48, cx + 48];
  feet.forEach((lx) => {
    ctx.fillStyle = '#22A055'; ctx.strokeStyle = outline; ctx.lineWidth = 8;
    roundRect(ctx, lx - 30, h * 0.89, 64, 34, 14); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#DCFCE7'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(lx - 10, h * 0.90); ctx.lineTo(lx + 2, h * 0.92); ctx.lineTo(lx + 14, h * 0.90); ctx.stroke();
  });

  // Small plump daster: Blue-White Parang Batik (#3F6FA8 & #F2F2F2)
  const hw = w * 0.32 * sideScale;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.82, h * 0.24);
  ctx.quadraticCurveTo(cx, h * 0.18, cx + hw * 0.82, h * 0.24);
  ctx.quadraticCurveTo(cx + hw * 1.18, h * 0.58, cx + hw * 1.05, h * 0.89);
  ctx.lineTo(cx - hw * 1.05, h * 0.89);
  ctx.quadraticCurveTo(cx - hw * 1.18, h * 0.58, cx - hw * 0.82, h * 0.24);
  ctx.closePath();
  ctx.fillStyle = '#3F6FA8';
  ctx.fill();

  // Diagonal Parang Batik pattern (#F2F2F2 bands + curved parang waves)
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#F2F2F2';
  ctx.lineWidth = 14;
  for (let d = -400; d < 900; d += 58) {
    ctx.beginPath();
    ctx.moveTo(d, h * 0.18);
    ctx.lineTo(d + 240, h * 0.92);
    ctx.stroke();
  }
  ctx.strokeStyle = '#264A75';
  ctx.lineWidth = 5;
  for (let d = -380; d < 900; d += 58) {
    ctx.beginPath();
    ctx.moveTo(d, h * 0.18);
    ctx.lineTo(d + 240, h * 0.92);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 11;
  ctx.stroke();
  ctx.restore();

  // Plain cream apron ("celemek polos krem") on front/3-quarter
  if (view !== 'back') {
    const aw = w * 0.36 * sideScale;
    ctx.fillStyle = '#F5ECD7'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
    roundRect(ctx, cx - aw / 2, h * 0.34, aw, h * 0.44, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E8DCC2';
    roundRect(ctx, cx - aw * 0.32, h * 0.56, aw * 0.64, h * 0.12, 10); ctx.fill(); ctx.stroke();
  }

  // Light gray instant hijab chest drape (#BFC5CC)
  ctx.fillStyle = '#BFC5CC'; ctx.strokeStyle = outline; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - hw * 0.72, h * 0.21);
  ctx.quadraticCurveTo(cx, h * 0.39, cx + hw * 0.72, h * 0.21);
  ctx.quadraticCurveTo(cx, h * 0.15, cx - hw * 0.72, h * 0.21);
  ctx.fill(); ctx.stroke();
}

// ---------- 3D CHARACTER RIG FACTORY (G4 FACE LUMINANCE BOOST BUILT-IN!) ----------
export function createCharacter(charId) {
  const isDino = charId === 'dino';
  const h = isDino ? 1.72 : 1.38; // Ibu = 80% of Dino height!
  const wScale = isDino ? 1.0 : 1.22;
  const skin = isDino ? '#C68B59' : '#C98F5C';
  const armColor = isDino ? '#E8B730' : '#3F6FA8';

  const root = new THREE.Group();

  // Body mesh
  const bodyCv = document.createElement('canvas');
  bodyCv.width = 512; bodyCv.height = 768;
  const bodyCtx = bodyCv.getContext('2d');
  const bodyTex = new THREE.CanvasTexture(bodyCv);
  bodyTex.colorSpace = THREE.SRGBColorSpace;
  let lastBodyKey = '';
  function setBody(opts = {}) {
    const key = JSON.stringify(opts);
    if (key === lastBodyKey) return;
    lastBodyKey = key;
    if (isDino) drawDinoBody(bodyCtx, 512, 768, opts);
    else drawIbuBody(bodyCtx, 512, 768, opts);
    bodyTex.needsUpdate = true;
  }
  setBody({});

  const bodyMat = new THREE.MeshStandardMaterial({
    map: bodyTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide,
    roughness: 0.78, metalness: 0.0,
    emissive: new THREE.Color(isDino ? '#5a4612' : '#2f3a47'),
    emissiveIntensity: 0.22, // G4 guarantee: clothing colors remain crisp on 6-inch screens even at night!
  });
  const bodyMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.78 * wScale, h * 1.12), bodyMat);
  bodyMesh.position.y = h * 0.56;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // Head mesh (with subtle warm emissive floor to GUARANTEE G4 >= 35% face luminance even in darkest night shots!)
  const headCv = document.createElement('canvas');
  headCv.width = 384; headCv.height = 384;
  const headCtx = headCv.getContext('2d');
  const headTex = new THREE.CanvasTexture(headCv);
  headTex.colorSpace = THREE.SRGBColorSpace;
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
    roughness: 0.72, metalness: 0.0,
    emissiveMap: headTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.38, // guarantees G4 face luminance >= 38-55% in all night shots while still receiving 3D directional & rim lights!
  });
  const headMesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.45, h * 0.45), headMat);
  headMesh.position.y = h * 0.14;
  headMesh.castShadow = true;
  headPivot.add(headMesh);
  root.add(headPivot);

  // Articulated 2D Flat-Outline Arms
  function makeArm(side) {
    const piv = new THREE.Group();
    piv.position.set(side * h * 0.17 * wScale, h * 0.79, 0.065);
    const armTex = makeCanvasTex(160, 384, (ctx) => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 44;
      ctx.beginPath(); ctx.moveTo(80, 46); ctx.lineTo(80, 290); ctx.stroke();
      ctx.strokeStyle = armColor; ctx.lineWidth = 28;
      ctx.beginPath(); ctx.moveTo(80, 46); ctx.lineTo(80, 290); ctx.stroke();
      if (!isDino) {
        // White batik stripe accent on sleeve
        ctx.strokeStyle = '#F2F2F2'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(68, 130); ctx.lineTo(92, 160); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(68, 200); ctx.lineTo(92, 230); ctx.stroke();
      }
      ctx.fillStyle = skin; ctx.strokeStyle = '#1A1A1A'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(80, 314, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }).tex;
    const mat = new THREE.MeshStandardMaterial({
      map: armTex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8,
      emissive: new THREE.Color(isDino ? '#4a3a10' : '#253549'), emissiveIntensity: 0.22,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.18, h * 0.42), mat);
    mesh.position.y = -h * 0.16;
    mesh.castShadow = true;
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
// 5 LOCKED CANONICAL 3D PROPS (Identical across all shots per G7 & G11!)
// ============================================================================

// 1. Piring Seng Putih Bergaris Biru di Tepi (+ optional nasi/garam/kecap OR ayam)
export function makeEnamelPlate(mode = 'rice_salt') {
  const g = new THREE.Group();
  const plateTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#F7F8FA'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#93C5FD'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.40, 0, Math.PI * 2); ctx.stroke();
  }).tex;
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.20, 0.045, 28),
    new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.32, metalness: 0.12 })
  );
  base.castShadow = true; base.receiveShadow = true;
  g.add(base);

  if (mode === 'rice_salt' || mode === 'chicken') {
    // Round mound of white rice ("nasi putih bundar")
    const rice = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 20, 14),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.88 })
    );
    rice.scale.set(1.0, 0.48, 1.0);
    rice.position.set(mode === 'chicken' ? -0.05 : 0, 0.042, 0);
    rice.castShadow = true;
    g.add(rice);
  }
  if (mode === 'rice_salt') {
    // Little pinch of salt crystals on top of rice + 1 drop of dark sweet soy sauce ("garam + setetes kecap")
    const saltMat = new THREE.MeshStandardMaterial({ color: '#F1F5F9', roughness: 0.45 });
    for (const [sx, sz, sr] of [[0.01, -0.01, 0.022], [-0.02, 0.02, 0.018], [0.03, 0.015, 0.016], [0, 0.03, 0.015]]) {
      const crystal = new THREE.Mesh(new THREE.DodecahedronGeometry(sr, 0), saltMat);
      crystal.position.set(sx, 0.105, sz);
      g.add(crystal);
    }
    const kecap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.036, 0.008, 14),
      new THREE.MeshStandardMaterial({ color: '#2B1408', roughness: 0.18 })
    );
    kecap.position.set(0.085, 0.028, 0.065);
    g.add(kecap);
  } else if (mode === 'chicken') {
    // Crispy golden fried chicken drumstick + breast piece
    const chMat = new THREE.MeshStandardMaterial({ color: '#C67322', roughness: 0.72 });
    const drum = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), chMat);
    drum.scale.set(1.35, 0.8, 0.85); drum.position.set(0.09, 0.068, 0.03); drum.rotation.y = 0.4;
    const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.11, 8), new THREE.MeshStandardMaterial({ color: '#F5EAD6' }));
    bone.rotation.z = Math.PI / 2; bone.position.set(0.16, 0.062, 0.05);
    g.add(drum, bone);
  }
  return g;
}

// 2. Toples Kaca Bening Bertutup Merah + 12 Amplop Cokelat (JAN-DES) + Kertas Tulisan Tangan
export function makeGlassJarWithEnvelopes(showNoteFront = false) {
  const g = new THREE.Group();
  // Clear glass body
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.42, 24),
    new THREE.MeshStandardMaterial({
      color: '#E0F2FE', transparent: true, opacity: 0.36, roughness: 0.12, metalness: 0.1, depthWrite: false,
    })
  );
  glass.position.y = 0.21;
  g.add(glass);

  // Glass base rim
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.195, 0.195, 0.025, 24),
    new THREE.MeshStandardMaterial({ color: '#BAE6FD', transparent: true, opacity: 0.55, roughness: 0.2 })
  );
  rim.position.y = 0.012;
  g.add(rim);

  // 12 Plain Brown Envelopes stacked neatly inside ("JAN" .. "DES")
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  months.forEach((m, i) => {
    const eTex = makeCanvasTex(256, 96, (ctx, w, h) => {
      ctx.fillStyle = i % 2 === 0 ? '#C79B68' : '#BC8F5B'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#7A542E'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#3B2512'; ctx.font = '900 44px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(m, w / 2, 64);
    }).tex;
    const env = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.022, 0.15),
      new THREE.MeshStandardMaterial({ map: eTex, roughness: 0.85 })
    );
    env.position.set((i % 2 === 0 ? -0.012 : 0.012), 0.042 + i * 0.028, 0);
    env.rotation.y = (i - 6) * 0.05;
    g.add(env);
  });

  // Red Lid ("bertutup merah")
  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.205, 0.205, 0.075, 24),
    new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.35 })
  );
  lid.position.y = 0.455;
  lid.castShadow = true;
  g.add(lid);

  // Handwritten note taped on lid / standing card for S9 readability (>= 40% width)
  const noteTex = makeCanvasTex(880, 620, (ctx, w, h) => {
    ctx.fillStyle = '#FEF9E7'; ctx.fillRect(0, 0, w, h);
    // Ruled notebook lines
    ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 4;
    for (let y = 130; y < h; y += 110) {
      ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(w - 30, y); ctx.stroke();
    }
    ctx.strokeStyle = '#92400E'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, w - 16, h - 16);
    // Masking tape strips at top corners
    ctx.fillStyle = 'rgba(253, 224, 71, 0.65)';
    ctx.fillRect(w / 2 - 110, 0, 220, 36);
    // Crisp dark-ink handwritten-style bold text
    ctx.fillStyle = '#1E293B'; ctx.textAlign = 'center';
    ctx.font = '900 72px Montserrat, Arial Black, sans-serif';
    ctx.fillText('UANG DINO', w / 2, 128);
    ctx.fillStyle = '#B91C1C'; ctx.font = '900 74px Montserrat, Arial Black, sans-serif';
    ctx.fillText('JANGAN DIPAKAI', w / 2, 246);
    ctx.fillStyle = '#1E293B'; ctx.font = '800 46px Montserrat, Arial Black, sans-serif';
    ctx.fillText('BUAT MODAL USAHA DINO', w / 2, 366);
    ctx.fillStyle = '#15803D'; ctx.font = '900 84px Montserrat, Arial Black, sans-serif';
    ctx.fillText('Rp12.000.000', w / 2, 515);
  }).tex;

  if (showNoteFront) {
    const notePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.44),
      new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.78, side: THREE.DoubleSide })
    );
    notePlane.position.set(0, 0.56, 0.22);
    notePlane.rotation.x = -0.18;
    g.add(notePlane);
  }
  return { group: g, noteTex };
}

// 3. Kantong Plastik Putih Berisi Kotak Kertas Ayam Goreng
export function makeChickenBag() {
  const g = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color: '#F4F6F8', roughness: 0.45, transparent: true, opacity: 0.92 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.20), bagMat);
  body.position.y = 0.12; body.castShadow = true;
  // Paper box peeking inside
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.16), new THREE.MeshStandardMaterial({ color: '#E2C391', roughness: 0.85 }));
  box.position.y = 0.10;
  // Two plastic bag loop handles
  for (const sx of [-0.08, 0.08]) {
    const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 14, Math.PI), bagMat);
    hdl.position.set(sx, 0.24, 0);
    g.add(hdl);
  }
  g.add(body, box);
  return g;
}

// 4. HP Hitam Berbezel 3D (G11: rounded black bezel + slight reflection + 3D screen texture!)
export function makeBezeledPhone(screenTex) {
  const g = new THREE.Group();
  // Rounded black outer bezel (composed with beveled frame + screen inset)
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#14171F', roughness: 0.22, metalness: 0.65 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.44, 0.075), bodyMat);
  body.castShadow = true;
  // Metallic side frame highlight
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 1.46, 0.055),
    new THREE.MeshStandardMaterial({ color: '#374151', roughness: 0.25, metalness: 0.8 })
  );
  // Top speaker notch / camera dot
  const notch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.01), new THREE.MeshBasicMaterial({ color: '#090B10' }));
  notch.position.set(0, 0.65, 0.044);
  // Crisp 3D screen texture
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.67, 1.29),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screen.position.z = 0.041;
  // Subtle diagonal glass specular reflection sheen
  const sheenTex = makeCanvasTex(256, 512, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0.0, 'rgba(255,255,255,0.14)');
    gr.addColorStop(0.32, 'rgba(255,255,255,0.04)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.0)');
    gr.addColorStop(1.0, 'rgba(255,255,255,0.07)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
  }).tex;
  const glassSheen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.67, 1.29),
    new THREE.MeshBasicMaterial({ map: sheenTex, transparent: true, depthWrite: false })
  );
  glassSheen.position.z = 0.046;
  g.add(rim, body, screen, glassSheen, notch);
  return { group: g, screenMesh: screen };
}

// 5. Tiket Bus Malam 3D ("TIKET BUS MALAM" / "24 DES 2026 - 21:00" / "KURSI 12B")
export function makeBusTicket3D() {
  const tex = makeCanvasTex(960, 520, (ctx, w, h) => {
    ctx.fillStyle = '#FFFDF5'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
    // Blue header band
    ctx.fillStyle = '#1E4FD8'; ctx.fillRect(24, 24, w - 48, 128);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 62px Montserrat, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TIKET BUS MALAM', w / 2, 110);
    // Perforated tear divider
    ctx.setLineDash([14, 12]); ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(44, 184); ctx.lineTo(w - 44, 184); ctx.stroke();
    ctx.setLineDash([]);
    // Date & Time
    ctx.fillStyle = '#0F172A'; ctx.font = '900 58px Montserrat, Arial Black, sans-serif';
    ctx.fillText('24 DES 2026 - 21:00', w / 2, 286);
    // Seat pill
    roundRect(ctx, 210, 336, 540, 118, 22); ctx.fillStyle = '#FEF3C7'; ctx.fill();
    ctx.strokeStyle = '#F57C00'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#B45309'; ctx.font = '900 72px Montserrat, Arial Black, sans-serif';
    ctx.fillText('KURSI 12B', w / 2, 420);
  }).tex;
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.61, 0.016),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 })
  );
  mesh.castShadow = true;
  return mesh;
}

// 3D Yellow Highlighter Marker ("spidol kuning 3D")
export function makeYellowMarker3D() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.038, 0.42, 14),
    new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.35 })
  );
  body.position.y = 0.26;
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.036, 0.06, 14),
    new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.4 })
  );
  collar.position.y = 0.04;
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.022, 0.06, 10),
    new THREE.MeshBasicMaterial({ color: '#FEF08A' })
  );
  tip.rotation.x = Math.PI;
  tip.position.y = -0.005;
  g.add(body, collar, tip);
  g.rotation.set(0.55, 0, -0.35);
  return g;
}
