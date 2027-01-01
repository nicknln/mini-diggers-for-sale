// The five other excavators, modelled from the yard photos. Parts they share are here once; each machine is a short list of differences at the end.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { turntable } from './turn.js';

function excavator(canvas, o) {
const { scene, render, mat, K, T, S, G, SEAT, LAMP, AMBER, V, add, poly, ext, plan, box, cyl, tube, ram, aim, at, rad, floor, patch } = createStage(canvas);
const paint = { clearcoat: 0.4, clearcoatRoughness: 0.1, specularIntensity: 0.4 }, BLACK = mat('#1b1f24', 0.4, { clearcoat: 0.5, clearcoatRoughness: 0.2 }), GREY = mat('#4a5159', 0.46, { metalness: 0.35 });
const B = mat(o.paint, 0.42, paint), IRON = o.frame === 'black' ? BLACK : GREY, TF = IRON, BK = o.bucket === 'black' ? BLACK : B, LK = BK, SILVER = mat('#b9c0c6', 0.36, { metalness: 0.75 }), WORN = mat('#9aa3aa', 0.42, { metalness: 0.7 }), STEELPAD = mat('#2c3035', 0.45, { metalness: 0.6 }), PALE = mat('#c9ced2', 0.45),
  RED = mat('#d3222a', 0.4, { clean: true }), STICK = mat('#f6c200', 0.45, { clean: true }), PAPER = mat('#eef0f1', 0.5, { clean: true }), ARROW = o.arrow === 'yellow' ? mat('#e6e000', 0.4, { clean: true }) : RED, DARK = mat('#0b0d0f', 0.9, { clean: true }), LID = mat('#1d2126', 0.55, { clean: true, clearcoat: 0.25, clearcoatRoughness: 0.5 });
const root = new THREE.Group(); scene.add(root);
const mover = new THREE.Group(); root.add(mover);
const BW = 2 * (o.tz ?? 0.52) + (o.tw ?? 0.3), FX = o.foot?.[0] ?? 1.1, FY = o.foot?.[1] ?? 0.8;
// Something flat stuck on a side of the machine: s is the side, 1 or -1
const onSide = (q, x, y, z, s) => { q.position.set(x, y, s * z); if (s < 0) q.rotation.y = Math.PI; return q; };

// Rounded panels, for the engine cover and control pod
const round = (shape, d, m, p, z, b) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 9, curveSegments: 32 }); g.translate(0, 0, -(d - 2 * b) / 2);
  const flat = g.attributes.position, seen = new Map(), key = (i) => [flat.getX(i), flat.getY(i), flat.getZ(i)].map((v) => Math.round(v * 2e3)).join(), n = new Float32Array(flat.count * 3), a = V(), b2 = V(), c = V(), fn = [];
  for (let i = 0; i < flat.count; i += 3) { a.fromBufferAttribute(flat, i); b2.fromBufferAttribute(flat, i + 1).sub(a); c.fromBufferAttribute(flat, i + 2).sub(a); const f = b2.clone().cross(c); fn.push(f); for (let k = i; k < i + 3; k++) { const q = key(k); if (!seen.has(q)) seen.set(q, []); seen.get(q).push(i / 3); } }
  for (let i = 0; i < flat.count; i++) { const own = fn[Math.floor(i / 3)].clone().normalize(), s = V(); for (const j of seen.get(key(i))) if (fn[j].clone().normalize().dot(own) > 0.55) s.add(fn[j]); s.normalize(); n.set([s.x, s.y, s.z], 3 * i); }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return add(g, m, p, 0, 0, z); };
// Lettering and stickers
const print = (w, h, draw, p, o = {}) => { const c = Object.assign(document.createElement('canvas'), { width: 512, height: Math.round(512 * h / w) }), x = c.getContext('2d'); draw(x, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const q = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, ...o }), p); q.castShadow = false; return q; };

// ---- Tracks and frame
const L = 0.72, R = 0.25, TW = o.tw ?? 0.3, TZ = o.tz ?? 0.52, N = 40, per = 4 * L + 2 * Math.PI * R;
const onTrack = (d, r) => { if (d < 2 * L) return [-L + d, r, 0]; if ((d -= 2 * L) < Math.PI * R) { const a = d / R; return [L + r * Math.sin(a), r * Math.cos(a), -a]; } if ((d -= Math.PI * R) < 2 * L) return [L - d, -r, Math.PI]; const a = (d - 2 * L) / R; return [-L - r * Math.sin(a), -r * Math.cos(a), Math.PI - a]; };
for (const s of [-1, 1]) {
  const t = new THREE.Group(); t.position.set(0, R + 0.045, s * TZ); mover.add(t);
  const band = new THREE.Shape(), hole = new THREE.Path(), r2 = R - 0.045;
  band.absarc(L, 0, R, -Math.PI / 2, Math.PI / 2); band.absarc(-L, 0, R, Math.PI / 2, Math.PI * 1.5); hole.absarc(L, 0, r2, -Math.PI / 2, Math.PI / 2); hole.absarc(-L, 0, r2, Math.PI / 2, Math.PI * 1.5); band.holes.push(hole);
  ext(band, TW, T, t, 0, 0.008);
  for (let i = 0; i < N; i++) for (const k of [-1, 1]) { const [x, y, q] = onTrack(((i + (k > 0 ? 0.5 : 0)) % N) * per / N, R + 0.016), b = o.steel ? null : box(0.062, 0.042, TW / 2 + 0.012, T, t, x, y, k * TW / 4, 0.008); if (b) b.rotation.z = q; }
  if (o.steel) for (let i = 0; i < 34; i++) { const [x, y, q] = onTrack(i * per / 34, R + 0.02), b = box(0.108, 0.034, TW + 0.02, STEELPAD, t, x, y, 0, 0.007); b.rotation.z = q; for (const k of [-1, 1]) { const n = box(0.05, 0.02, 0.05, WORN, t, ...onTrack(i * per / 34, R + 0.042).slice(0, 2), k * TW * 0.3, 0.004); n.rotation.z = q; const h = cyl(0.013, 0.02, S, t, ...onTrack(i * per / 34 + 0.05, R - 0.03).slice(0, 2), k * (TW / 2 + 0.004), 6); } }
  ext(poly([[-0.56, -0.15], [0.6, -0.15], [0.55, 0.13], [-0.56, 0.13]]), TW - 0.05, TF, t);
  for (const x of [-L, L]) { cyl(0.19, TW - 0.05, IRON, t, x, 0); cyl(0.12, 0.03, K, t, x, 0, s * (TW / 2 - 0.02)); cyl(0.05, 0.05, SILVER, t, x, 0, s * (TW / 2 - 0.015)); for (let i = 0; i < 6; i++) cyl(0.013, 0.02, S, t, x + 0.09 * Math.cos(i * 1.0472), 0.09 * Math.sin(i * 1.0472), s * (TW / 2 - 0.002), 6); }
  for (const x of [-0.4, 0, 0.4]) cyl(0.065, TW - 0.03, G, t, x, -0.15);
  // red arrow on the track cover, pointing to the front
  const arrow = ext(poly([[-0.17, -0.03], [-0.13, 0.0], [-0.17, 0.03], [0.03, 0.03], [0.02, 0.075], [0.17, 0.0], [0.02, -0.075], [0.03, -0.03]]), 0.008, ARROW, t, s * (TW / 2 - 0.023), 0.001); arrow.position.x = 0.22;
  for (const x of [-0.42, 0.5]) cyl(0.014, 0.014, S, t, x, 0.07, s * (TW / 2 - 0.02), 6);
  box(0.1, 0.05, 0.006, PAPER, t, -0.24, 0.02, s * (TW / 2 - 0.02), 0.001);
}
box(0.86, 0.16, 2 * TZ - 0.1, IRON, mover, 0, 0.42); cyl(0.36, 0.1, G, mover, 0, 0.545).rotation.x = 0; cyl(0.4, 0.035, IRON, mover, 0, 0.6).rotation.x = 0;
for (let i = 0; i < 18; i++) cyl(0.013, 0.025, S, mover, 0.33 * Math.cos(i * Math.PI / 9), 0.62, 0.33 * Math.sin(i * Math.PI / 9), 6).rotation.x = 0;

// ---- Blade: arms, ram, curved plate with worn steel at the bottom
for (const z of [-0.24, 0.24]) ext(poly([[0.38, 0.36], [1.2, 0.17], [1.2, 0.27], [0.38, 0.48]]), 0.06, IRON, mover, z);
box(0.05, 0.07, 0.5, IRON, mover, 0.98, 0.27); 
ext(poly([[1.225, 0.045], [1.27, 0.04], [1.215, 0.24, 1.275, 0.46], [1.22, 0.47], [1.165, 0.25, 1.225, 0.045]]), BW, IRON, mover, 0, 0.007);
ext(poly([[1.27, 0.03], [1.288, 0.03], [1.262, 0.17], [1.246, 0.17]]), BW + 0.005, WORN, mover, 0, 0.003);
for (const z of [-0.52, 0.52]) { const o = box(0.02, 0.05, 0.13, T, mover, 1.256, 0.36, z, 0.008); o.rotation.z = -0.12; }
for (const z of [-0.24, 0.24]) ext(poly([[1.1, 0.1], [1.2, 0.08], [1.2, 0.42], [1.17, 0.42]]), 0.025, IRON, mover, z, 0.005);

// ---- Upper body
const upper = new THREE.Group(); mover.add(upper);
const tail = (x0, x1, w, r) => poly([[x1, -w], [x1, w], [x0 + r, w], [x0, w, x0 - 0.02, w * 0.45], [x0 - 0.05, 0, x0 - 0.02, -w * 0.45], [x0, -w, x0 + r, -w]]); // seen from above, with a rounded back
const label = (x, y, z, s, w = 0.09, h = 0.09, m = STICK) => { box(w, h, 0.005, m, upper, x, y, s * z, 0.001); if (m === STICK) { box(w * 0.55, h * 0.12, 0.006, T, upper, x, y - h * 0.25, s * z, 0.0005); box(w * 0.38, h * 0.38, 0.0065, T, upper, x, y + h * 0.12, s * z, 0.0005).rotation.z = 0.785; } };
const deckMat = (x0, x1, w) => { box(x1 - x0, 0.03, w, T, upper, (x0 + x1) / 2, 1.012, 0, 0.01); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) for (const a of [0.7, -0.7]) { const q = box(0.2, 0.004, 0.006, SEAT, upper, x0 + 0.09 + i * (x1 - x0 - 0.18) / 6, 1.029, s * w * 0.36, 0.001); q.rotation.y = a; } };
if (o.body === 'rippa' || o.body === 'huawai18') {
  const W2 = o.wide ?? 0.6, low = o.body === 'rippa' ? GREY : BLACK, top = 1.5;
  plan(tail(-1.08, 0.72, W2, 0.34), 0.31, low, upper, 0.69, 0.035);
  box(1.3, 0.06, 0.8, K, upper, -0.1, 0.665);
  plan(tail(-1.04, o.hood ?? -0.18, W2 - 0.035, 0.32), top - 1.0, B, upper, 1.0, 0.045);
  deckMat((o.hood ?? -0.18) + 0.01, 0.7, 2 * W2 - 0.1);
  for (const s of [-1, 1]) for (const [x, y] of [[0.62, 0.78], [0.62, 0.92], [-0.1, 0.76]]) cyl(0.014, 0.014, S, upper, x, y, s * (W2 + 0.001), 6);
  for (const s of [-1, 1]) { // front lights in the deck, maker's plate, noise label
    const q = box(0.012, 0.09, 0.15, SILVER, upper, 0.722, 0.86, s * 0.4, 0.002); label(0.42, 0.84, W2 + 0.001, s, 0.09, 0.13, PAPER);
  }
  if (o.body === 'rippa') {
    for (const s of [-1, 1]) {
      if (o.vents) for (let i = 0; i < 3; i++) { const x = -0.78 + i * 0.15; ext(poly([[x - 0.055, 1.12], [x + 0.055, 1.12], [x + 0.055, 1.38], [x - 0.055, 1.41]]), 0.012, DARK, upper, s * (W2 - 0.035), 0.004); for (let k = 0; k < 9; k++) box(0.1, 0.006, 0.016, B, upper, x, 1.14 + k * 0.029, s * (W2 - 0.034), 0.001); }
      else { for (let i = 0; i < 6; i++) box(0.018, 0.11, 0.012, DARK, upper, -0.72 + i * 0.04, 1.2, s * (W2 - 0.034), 0.002); box(0.7, 0.008, 0.012, DARK, upper, -0.5, 1.09, s * (W2 - 0.0365), 0.001); }
      label(-0.3, 1.34, W2 - 0.034, s); label(-0.42, 1.34, W2 - 0.034, s, 0.09, 0.075, PAPER);
      ext(poly([[-0.6, 0.8], [0.3, 0.8], [0.34, 0.75], [-0.64, 0.75]]), 0.006, K, upper, s * (W2 + 0.0), 0.002);
    }
    for (const [y, z, r] of [[1.28, 0, 0.045], [1.3, 0.34, 0.022]]) { const c = cyl(r, 0.02, K, upper, z ? -1.055 : -1.076, y, z); c.rotation.set(0, 0, Math.PI / 2); }
    for (const [y, m] of [[1.36, PAPER], [1.27, STICK], [1.17, STICK]]) box(0.01, 0.07, 0.09, m, upper, -1.045, y, -0.4, 0.001).rotation.y = 0.22;
    box(0.02, 0.02, 0.9, DARK, upper, -1.06, 1.015, 0, 0.004);
  } else {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) box(0.012, 0.06, 0.012, DARK, upper, -0.86 + i * 0.03, 1.4, s * (W2 - 0.034), 0.002);
      for (const y of [1.15, 1.27]) for (let k = 0; k < 5; k++) box(0.19 - k * 0.022, 0.009, 0.012, DARK, upper, -0.8 - k * 0.011, y + k * 0.018, s * (W2 - 0.034), 0.002);
      label(-0.56, 1.24, W2 - 0.034, s, 0.08, 0.1, mat('#f39a00', 0.45, { clean: true })); label(-0.45, 1.24, W2 - 0.034, s, 0.08, 0.1, mat('#f39a00', 0.45, { clean: true }));
      cyl(0.03, 0.03, K, upper, -0.28, 1.36, s * (W2 - 0.034)); cyl(0.016, 0.035, RED, upper, -0.28, 1.36, s * (W2 - 0.034));
    }
    for (let i = 0; i < 6; i++) box(0.02, 0.014, 0.5, DARK, upper, -1.075, 1.16 + i * 0.035, 0, 0.003);
    for (const z of [-0.42, 0.42]) box(0.02, 0.05, 0.13, RED, upper, -1.075, 0.86, z, 0.004);
  }
}
if (o.body === 'huawai10') {
  // Open frame: black base, yellow side plates at the back, engine and tank behind the seat
  box(1.72, 0.08, 0.86, BLACK, upper, -0.16, 0.68); box(0.62, 0.02, 0.8, T, upper, 0.12, 0.735, 0, 0.005);
  for (const s of [-1, 1]) {
    ext(poly([[-1.0, 0.72], [-0.2, 0.72], [-0.2, 0.8], [-0.12, 0.86], [-0.12, 1.24], [-0.98, 1.24]]), 0.03, B, upper, s * 0.46, 0.006);
    ext(poly([[-1.08, 0.78], [-0.88, 0.72], [-0.92, 1.0], [-1.0, 1.3], [-1.08, 1.3]]), 0.034, BLACK, upper, s * 0.462, 0.006);
    cyl(0.045, 0.034, DARK, upper, -0.36, 0.84, s * 0.46); cyl(0.028, 0.034, DARK, upper, -0.25, 1.16, s * 0.46);
    label(-1.0, 0.86, 0.48, s, 0.07, 0.07); box(0.018, 0.11, 0.006, SILVER, upper, -0.17, 1.12, s * 0.476, 0.001);
    for (const [x, y] of [[-0.94, 0.78], [-0.24, 0.76], [-0.18, 0.9]]) cyl(0.013, 0.014, S, upper, x, y, s * 0.476, 6);
    ext(poly([[-1.06, 1.24], [-0.7, 1.24], [-0.72, 1.5], [-0.82, 1.56], [-1.06, 1.56]]), 0.018, BLACK, upper, s * 0.36, 0.004); for (const [x, y] of [[-0.95, 1.34], [-0.83, 1.34], [-0.95, 1.46], [-0.83, 1.46]]) cyl(0.036, 0.02, DARK, upper, x, y, s * 0.36);
  }
  box(0.04, 0.5, 0.9, B, upper, -1.03, 0.98, 0); for (let i = 0; i < 6; i++) box(0.012, 0.022, 0.5, DARK, upper, -1.052, 0.86 + i * 0.05, 0, 0.003);
  box(0.62, 0.34, 0.66, K, upper, -0.62, 0.96, 0, 0.02); box(0.3, 0.22, 0.6, BLACK, upper, -0.9, 1.35, 0, 0.03); cyl(0.045, 0.04, K, upper, -0.9, 1.48, 0.15).rotation.x = 0; box(0.86, 0.04, 0.9, B, upper, -0.56, 1.235, 0, 0.008);
  for (let i = 0; i < 6; i++) box(0.25, 0.012, 0.8, G, upper, -0.02, 0.8 + i * 0.05, 0, 0.003); cyl(0.1, 0.86, G, upper, -0.02, 0.9); 
  // Front stand: yellow post with the valve block and its row of hoses
  ext(poly([[0.36, 0.7], [1.0, 0.7], [1.12, 0.78], [1.06, 0.98], [0.76, 1.12], [0.62, 1.5], [0.46, 1.5], [0.42, 1.1]]), 0.03, B, upper, 0.2, 0.006); ext(poly([[0.36, 0.7], [1.0, 0.7], [1.12, 0.78], [1.06, 0.98], [0.76, 1.12], [0.62, 1.5], [0.46, 1.5], [0.42, 1.1]]), 0.03, B, upper, -0.2, 0.006);
  box(0.6, 0.04, 0.42, B, upper, 0.7, 0.72, 0); box(0.03, 0.5, 0.4, B, upper, 0.46, 1.2, 0); box(0.16, 0.2, 0.62, K, upper, 0.56, 1.4, 0, 0.012); box(0.2, 0.05, 0.66, B, upper, 0.55, 1.53, 0, 0.01);
  for (let i = 0; i < 7; i++) for (const k of [0, 1]) { const z = (i - 3) * 0.082, y = 1.44 - k * 0.09; const c = cyl(0.02, 0.09, S, upper, 0.68, y, z, 6); c.rotation.set(0, 0, Math.PI / 2 - 0.5); const d = cyl(0.026, 0.03, S, upper, 0.65, y + 0.02, z, 6); d.rotation.set(0, 0, Math.PI / 2 - 0.5); tube([V(0.72, y - 0.02, z), V(0.8, y - 0.1, z * 0.9), V(0.8, y - 0.24, z * 0.6), V(0.72, 0.98, z * 0.45), V(0.6, 0.86, z * 0.4)], 0.013, T, upper); }
  tube([V(0.62, 0.74, -0.43), V(0.62, 1.3, -0.43), V(0.62, 1.74, -0.43), V(0.62, 1.83, -0.36), V(0.62, 1.84, 0), V(0.62, 1.83, 0.36), V(0.62, 1.74, 0.43), V(0.62, 1.3, 0.43), V(0.62, 0.74, 0.43)], 0.022, BLACK, upper); { const c = cyl(0.018, 0.86, BLACK, upper, 0.62, 1.6, 0); } for (const s of [-1, 1]) { const c = cyl(0.045, 0.05, G, upper, 0.62, 0.73, s * 0.43); c.rotation.x = 0; }
}

// ---- Seat: cushion, shaped back with bolsters, headrest, belt
const seat = new THREE.Group(); seat.position.set(...o.seat, 0); upper.add(seat);
box(0.36, 0.05, 0.36, K, seat, 0, 0.02);
round(poly([[-0.24, 0.05], [0.2, 0.04], [0.31, 0.06, 0.3, 0.13], [0.28, 0.19, 0.16, 0.18], [-0.05, 0.15], [-0.24, 0.17]]), 0.58, SEAT, seat, 0, 0.055);
for (const s of [-1, 1]) round(poly([[-0.2, 0.12], [0.2, 0.14], [0.24, 0.2, 0.14, 0.215], [-0.18, 0.205]]), 0.13, SEAT, seat, s * 0.22, 0.045);
const back = new THREE.Group(); back.position.set(-0.22, 0.13, 0); back.rotation.z = 0.2; seat.add(back);
const panel = (w1, w2, h, d, m, y, x, b) => { const o = round(poly([[-w1 / 2, 0], [w1 / 2, 0], [w1 / 2 + 0.02, h * 0.5, w2 / 2, h * 0.86], [w2 / 2 - 0.03, h, w2 / 2 - 0.12, h], [-w2 / 2 + 0.12, h], [-w2 / 2 + 0.03, h, -w2 / 2, h * 0.86], [-w1 / 2 - 0.02, h * 0.5, -w1 / 2, 0]]), d, m, back, 0, b); o.rotation.y = Math.PI / 2; o.position.set(x, y, 0); return o; };
panel(0.56, 0.42, 0.52, 0.13, SEAT, 0, 0, 0.055); panel(0.27, 0.22, 0.36, 0.07, SEAT, 0.07, 0.045, 0.03);
for (const s of [-1, 1]) { const o = round(poly([[0, 0.03], [0.1, 0.02], [0.09, 0.22], [0.06, 0.38, 0.0, 0.4]]), 0.09, SEAT, back, s * 0.215, 0.035); o.position.x = 0.02; }
if (o.headrest) { for (const z of [-0.07, 0.07]) cyl(0.012, 0.14, S, back, -0.01, 0.55, z, 14).rotation.x = 0; panel(0.3, 0.29, 0.19, 0.12, SEAT, 0.59, 0, 0.05); panel(0.2, 0.19, 0.09, 0.02, K, 0.64, 0.058, 0.008); }
for (const s of [-1, 1]) { box(0.05, 0.13, 0.03, K, seat, -0.12, 0.16, s * 0.315, 0.01); }
box(0.05, 0.06, 0.035, RED, seat, -0.1, 0.24, 0.32, 0.008); tube([V(-0.14, 0.1, -0.32), V(-0.1, 0.24, -0.31), V(0.0, 0.235, -0.2), V(0.04, 0.215, -0.04)], 0.014, T, seat);
tube([V(0.2, 0.05, -0.12), V(0.33, 0.02, -0.12), V(0.33, 0.02, 0.12), V(0.2, 0.05, 0.12)], 0.01, K, seat);

// ---- Levers
const boot = (p, x, y, z, r, h, n = 5) => { for (let i = 0; i < n; i++) add(new THREE.CylinderGeometry(r * (1 - 0.62 * (i + 0.9) / n), r * (1 - 0.62 * i / n), h / n * 0.96, 24), T, p, x, y + h * (i + 0.5) / n, z); };
const stick = (p, x, y, z, h, lean = 0, knob = SEAT) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = lean; p.add(g); boot(g, 0, 0, 0, 0.065, 0.14); cyl(0.012, h * 0.5, S, g, 0, 0.12 + h * 0.2, 0, 12).rotation.x = 0; const k = add(new THREE.CapsuleGeometry(0.027, 0.09, 6, 16), knob, g, 0, 0.14 + h * 0.5, 0); return k; };
if (o.body === 'rippa') { // moulded console in front of the driver, with a grab rail round it
  const pod = new THREE.Group(); pod.position.set(0.5, 1.02, 0); upper.add(pod);
  { const q = round(poly([[-0.19, 0], [0.19, 0], [0.23, 0.3], [0.29, 0.42, 0.29, 0.56], [0.27, 0.72, 0.14, 0.72], [-0.14, 0.72], [-0.27, 0.72, -0.29, 0.56], [-0.29, 0.42, -0.23, 0.3]]), 0.24, BLACK, pod, 0, 0.055); q.rotation.y = Math.PI / 2; }
  for (const y of [0.13, 0.18]) box(0.012, 0.012, 0.3, K, pod, 0.121, y, 0, 0.003);
  for (const s of [-1, 1]) { stick(pod, -0.01, 0.71, s * 0.06, 0.3, -0.05); box(0.09, 0.012, 0.12, S, pod, -0.12, 0.1, s * 0.31, 0.004).rotation.z = 0.5; box(0.02, 0.09, 0.02, S, pod, -0.1, 0.05, s * 0.31, 0.003);
    const c = cyl(0.045, 0.014, S, pod, -0.122, 0.55, s * 0.09, 28); c.rotation.set(0, 0, Math.PI / 2); const d = cyl(0.036, 0.018, PAPER, pod, -0.122, 0.55, s * 0.09, 28); d.rotation.set(0, 0, Math.PI / 2); }
  box(0.01, 0.05, 0.16, PAPER, pod, -0.121, 0.42, 0, 0.001);
  if (o.vents) box(0.28, 0.13, 0.66, GREY, pod, -0.02, 0.32, 0, 0.012);
  else tube([V(0.04, 0.0, -0.5), V(0.05, 0.35, -0.5), V(0.1, 0.66, -0.47), V(0.14, 0.76, -0.38), V(0.15, 0.78, 0), V(0.14, 0.76, 0.38), V(0.1, 0.66, 0.47), V(0.05, 0.35, 0.5), V(0.04, 0.0, 0.5)], 0.022, BLACK, pod);
}
if (o.pods) for (const s of [-1, 1]) { // joystick pods each side of the seat
  const g = new THREE.Group(); g.position.set(o.seat[0] + 0.1, o.seat[1] - 0.02, s * (o.podZ ?? 0.43)); upper.add(g);
  round(poly(o.pods === 'tall' ? [[-0.14, 0], [0.12, 0], [0.2, 0.18], [0.16, 0.36], [0.02, 0.42], [-0.14, 0.38], [-0.2, 0.2]] : [[-0.16, 0], [0.16, 0], [0.2, 0.1], [0.16, 0.17], [-0.12, 0.2], [-0.2, 0.12]]), 0.17, o.pods === 'pale' ? PALE : SEAT, g, 0, 0.035);
  const y = o.pods === 'tall' ? 0.39 : 0.17; if (o.pods === 'tall') ext(poly([[-0.1, 0.05], [0.1, 0.05], [0.15, 0.18], [0.12, 0.3], [-0.12, 0.3], [-0.15, 0.18]]), 0.012, PALE, g, s * 0.085, 0.003);
  stick(g, 0.05, y, 0, 0.26, -0.12); { const a = round(poly([[-0.24, 0.24], [0.02, 0.24], [0.02, 0.29], [-0.24, 0.29]]), 0.09, SEAT, g, -s * 0.03, 0.02); a.position.y = o.pods === 'tall' ? 0.16 : 0.03; a.position.x = -0.12; }
  if (o.pods === 'tall') { tube([V(0.19, 0.05, s * 0.06), V(0.22, 0.24, s * 0.07), V(0.18, 0.44, s * 0.08)], 0.012, K, g); add(new THREE.CapsuleGeometry(0.018, 0.1, 6, 14), RED, g, 0.165, 0.5, s * 0.08).rotation.z = 0.25; }
}
if (o.body === 'huawai18') for (const s of [-1, 1]) { // travel levers, pedals and front rail
  boot(upper, 0.36, 1.02, s * 0.09, 0.05, 0.1); tube([V(0.36, 1.1, s * 0.09), V(0.37, 1.4, s * 0.09), V(0.33, 1.72, s * 0.1)], 0.014, K, upper); { const k = add(new THREE.CapsuleGeometry(0.024, 0.11, 6, 14), SEAT, upper, 0.33, 1.76, s * 0.14); k.rotation.x = Math.PI / 2; }
  box(0.12, 0.014, 0.1, K, upper, 0.36, 1.08, s * 0.27, 0.004).rotation.z = 0.4;
}
if (o.body === 'huawai18') { cyl(0.02, 1.02, BLACK, upper, 0.6, 1.62, 0); cyl(0.02, 1.02, BLACK, upper, 0.6, 1.5, 0); }
if (o.body === 'huawai10') for (const z of [-0.2, -0.08, 0.08, 0.2]) stick(upper, 0.5, 1.55, z, Math.abs(z) > 0.1 ? 0.34 : 0.22, 0.06);

// ---- Roof
if (o.roof) {
  const r = o.roof, y = r.y, w = r.w ?? 0.62, post = (pts) => { for (const s of [-1, 1]) tube(pts.map(([x, h, z = r.z ?? 0.54]) => V(x, h, s * z)), 0.03, r.post === 'grey' ? GREY : BLACK, upper); };
  const roof = (shape, d, z, m) => ext(poly(shape), d, m, upper, z, 0.02), [a, b] = r.x, m = (a + b) / 2;
  // a shallow dome: a thick rim with two raised steps on top
  roof([[a, y], [a + 0.02, y + 0.06], [a + 0.12, y + 0.1], [m, y + 0.135, b - 0.12, y + 0.1], [b - 0.02, y + 0.05], [b, y - 0.01], [b - 0.05, y - 0.015], [a + 0.05, y - 0.005]], 2 * w - 0.12, 0, LID);
  roof([[a + 0.05, y], [a + 0.1, y + 0.05], [a + 0.18, y + 0.075], [m, y + 0.105, b - 0.18, y + 0.075], [b - 0.08, y + 0.035], [b - 0.05, y - 0.01]], 2 * w, 0, LID);
  roof([[a + 0.2, y + 0.08], [a + 0.27, y + 0.125], [m, y + 0.155, b - 0.27, y + 0.125], [b - 0.2, y + 0.08]], 1.3 * w, 0, LID);
  for (const p of r.posts) post(p);
  for (const [x, h] of r.bars ?? []) cyl(0.022, 2 * (r.z ?? 0.54), BLACK, upper, x, h, 0);
  if (r.mesh) { const [x0, y0, x1, y1] = r.mesh, h = y1 - y0, lean = Math.atan2(x0 - x1, h), g = new THREE.Group(); g.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); g.rotation.z = lean; upper.add(g); const wide = 0.9;
    for (let i = 0; i <= 8; i++) cyl(0.005, h, K, g, 0, 0, -wide / 2 + i * wide / 8, 8).rotation.x = 0; for (let i = 0; i <= 11; i++) cyl(0.005, wide, K, g, 0, -h / 2 + i * h / 11, 0, 8); for (const k of [-1, 1]) { box(0.035, 0.035, wide + 0.04, GREY, g, 0, k * h / 2, 0, 0.004); box(0.035, h, 0.035, GREY, g, 0, 0, k * wide / 2, 0.004); } }
  if (r.lights) for (const s of [-1, 1]) { const l = box(0.06, 0.16, 0.13, K, upper, b + 0.03, y + 0.1, s * (w - 0.12), 0.01); box(0.012, 0.13, 0.105, LAMP, upper, b + 0.066, y + 0.1, s * (w - 0.12), 0.002); for (let i = 0; i < 2; i++) for (let k = 0; k < 3; k++) { const c = cyl(0.017, 0.006, S, upper, b + 0.074, y + 0.06 + k * 0.04, s * (w - 0.12) + (i - 0.5) * 0.05, 14); c.rotation.set(0, 0, Math.PI / 2); } }
  if (r.beacon) { const [x, h, z] = r.beacon; cyl(0.05, 0.03, K, upper, x, h, z).rotation.x = 0; cyl(0.044, 0.12, AMBER, upper, x, h + 0.075, z).rotation.x = 0; cyl(0.046, 0.02, K, upper, x, h + 0.14, z).rotation.x = 0; }
}

if (o.swing) {
// ---- Swing post: steel jaw on the body, post turning in it
for (const y of [0.72, 0.97]) plan(poly([[0.66, -0.17], [0.86, -0.1], [0.97, -0.08, 0.97, 0], [0.97, 0.08, 0.86, 0.1], [0.66, 0.17]]), 0.05, IRON, upper, y, 0.008);
box(0.06, 0.26, 0.4, IRON, upper, 0.75, 0.86); cyl(0.05, 0.36, S, upper, 0.88, 0.87, 0, 28).rotation.x = 0; cyl(0.085, 0.18, IRON, upper, 0.88, 0.87, 0, 32).rotation.x = 0;
for (const s of [-1, 1]) ext(poly([[0.86, 0.79], [1.06, 0.72], [1.17, 0.73, 1.17, 0.83], [1.14, 0.98], [1.1, 1.24], [1.08, 1.32, 1.0, 1.31], [0.94, 1.3, 0.94, 1.22], [0.95, 1.02], [0.86, 0.95]]), 0.035, IRON, upper, s * 0.125, 0.006);
box(0.06, 0.16, 0.24, IRON, upper, 0.92, 0.87);
for (const [x, y] of [[FX, FY], [1.02, 1.235]]) { cyl(0.05, 0.3, IRON, upper, x, y); cyl(0.034, 0.325, S, upper, x, y, 0, 24); }
for (const z of [-0.07, -0.025, 0.02, 0.065]) tube([V(0.72, 0.9, z), V(0.86, 0.93 + z * 0.4, z * 2.6), V(1.0, 0.95, z * 1.1), V(1.06, 1.06, z)], 0.013, T, upper);

}
// ---- Boom
const BL = o.reach, D = o.dipper ?? 1.02;
const boom = new THREE.Group(); boom.position.set(FX, FY, 0); boom.rotation.z = rad(o.lift); upper.add(boom);
const pinAt = (list) => { for (const [x, y, w, r] of list) { cyl(r, w, B, boom, x, y); cyl(r * 0.62, w + 0.025, S, boom, x, y, 0, 24); } };
const warn = (x, y, z, a) => { for (const s of [-1, 1]) { const q = box(0.09, 0.12, 0.005, STICK, boom, x, y, s * z, 0.001); q.rotation.z = a; const t = box(0.045, 0.045, 0.006, T, boom, x, y + 0.018, s * z, 0.001); t.rotation.z = a + 0.785; } };
if (o.boom === 'banana') { // Rippa: one long curve with the lift ram on top
  const X = BL - 1.78;
  ext(poly([[-0.05, -0.05], [0.04, -0.065], [0.42, 0.0, 0.8, 0.16], [1.0, 0.24, 1.25 + X * 0.6, 0.18 + X * 0.1], [BL + 0.02, -0.065], [BL + 0.07, 0], [BL + 0.02, 0.065], [1.3 + X * 0.7, 0.34 + X * 0.1], [0.98, 0.44], [0.72, 0.41], [0.35, 0.24, -0.05, 0.055]]), 0.17, B, boom, 0, 0.012);
  for (const s of [-1, 1]) ext(poly([[0.66, 0.34], [1.02, 0.38], [1.0, 0.46], [0.9, 0.54, 0.82, 0.54], [0.68, 0.51], [0.62, 0.44, 0.66, 0.34]]), 0.028, B, boom, s * 0.072, 0.006);
  pinAt([[0, 0, 0.2, 0.06], [BL, 0, 0.24, 0.055], [0.87, 0.48, 0.2, 0.034], [0.7, 0.435, 0.2, 0.034]]); warn(0.5, 0.17, 0.0868, 0.4);
  for (const s of [-1, 1]) tube([V(0.95, 0.42, s * 0.06), V(1.4, 0.33 + X * 0.1, s * 0.07), V(BL - 0.25, 0.2, s * 0.1), V(BL - 0.05, 0.13, s * 0.12)], 0.013, T, boom);
}
if (o.boom === 'elbow') { // Huawai 1.8 ton: a sharp bend, with the lift ram underneath
  ext(poly([[-0.06, -0.06], [0.05, -0.1], [0.86, 0.3], [0.98, 0.33, 1.1, 0.29], [BL, -0.085], [BL + 0.08, 0], [BL + 0.02, 0.085], [1.0, 0.52], [0.86, 0.6, 0.72, 0.53], [-0.06, 0.09]]), 0.19, B, boom, 0, 0.012);
  for (const s of [-1, 1]) { ext(poly([[0.72, 0.5], [0.98, 0.5], [0.95, 0.66], [0.86, 0.7, 0.8, 0.68]]), 0.028, B, boom, s * 0.08, 0.006); ext(poly([[0.84, 0.34], [1.1, 0.33], [1.0, 0.2], [0.93, 0.18, 0.89, 0.22]]), 0.028, B, boom, s * 0.08, 0.006); }
  pinAt([[0, 0, 0.22, 0.065], [BL, 0, 0.26, 0.058], [0.88, 0.63, 0.21, 0.036], [0.955, 0.235, 0.21, 0.036]]); warn(0.42, 0.18, 0.0968, 0.42);
  { const l = box(0.1, 0.12, 0.13, K, boom, 0.78, 0.67, -0.17, 0.01); l.rotation.z = -0.4; const f = box(0.012, 0.1, 0.11, LAMP, boom, 0.83, 0.65, -0.17, 0.002); f.rotation.z = -0.4; }
  for (const s of [-1, 1]) tube([V(0.3, 0.26, s * 0.1), V(0.8, 0.56, s * 0.1), V(1.3, 0.42, s * 0.09), V(BL - 0.3, 0.24, s * 0.1), V(BL - 0.1, 0.14, s * 0.12)], 0.013, T, boom);
}
if (o.boom === 'plain') { // Huawai 1 ton: a deep plate at the foot, tapering to the tip
  for (const s of [-1, 1]) ext(poly([[-0.1, -0.02], [0.04, -0.12], [0.85, 0.02], [BL, -0.06], [BL + 0.07, 0], [BL, 0.07], [1.1, 0.19], [0.75, 0.32, 0.55, 0.42], [0.44, 0.44], [0.1, 0.3], [-0.1, 0.2]]), 0.03, B, boom, s * 0.085, 0.006);
  ext(poly([[0.05, -0.08], [0.85, 0.03], [BL - 0.12, -0.04], [BL - 0.12, 0.05], [1.1, 0.17], [0.6, 0.32], [0.1, 0.22]]), 0.15, B, boom, 0, 0.006);
  pinAt([[0, 0.04, 0.22, 0.05], [BL, 0, 0.24, 0.055], [0.5, 0.36, 0.22, 0.036], [0.62, 0.02, 0.22, 0.034]]);
  for (const x of [1.0, 1.35]) cyl(0.028, 0.21, K, boom, x, 0.12 - (x - 1) * 0.2); for (const z of [-0.05, 0, 0.05]) tube([V(0.2, 0.34, z), V(0.6, 0.36, z), V(1.1, 0.22, z), V(BL - 0.2, 0.13, z), V(BL, 0.2, z)], 0.013, T, boom);
  { const l = box(0.05, 0.13, 0.13, K, boom, 0.42, 0.1, -0.19, 0.01); const f = box(0.012, 0.11, 0.11, LAMP, boom, 0.45, 0.1, -0.19, 0.002); }
}

// ---- Dipper
const dip = new THREE.Group(); dip.position.x = BL; dip.rotation.z = rad(o.dip ?? -131); boom.add(dip);
ext(poly([[-0.3, 0.05], [-0.08, -0.075], [0.04, -0.075], [D, -0.05], [D + 0.05, 0], [D, 0.05], [0.14, 0.13], [-0.27, 0.14]]), 0.13, B, dip, 0, 0.012);
for (const s of [-1, 1]) ext(poly([[0.05, 0.1], [0.22, 0.09], [0.18, 0.21], [0.09, 0.21]]), 0.022, B, dip, s * 0.055, 0.005);
for (const [x, y, w] of [[-0.255, 0.095, 0.18], [0.135, 0.17, 0.18], [D - 0.2, 0, 0.19], [D, 0, 0.2]]) { cyl(0.034, w, B, dip, x, y); cyl(0.022, w + 0.025, S, dip, x, y, 0, 20); }
for (const s of [-1, 1]) tube([V(-0.14, 0.0, s * 0.1), V(-0.2, 0.12, s * 0.1), V(-0.14, 0.24, s * 0.095), V(0.0, 0.28, s * 0.075), V(0.16, 0.235, s * 0.05), V(0.24, 0.2, s * 0.035)], 0.012, T, dip);

if (o.thumb) { // black gripping thumb and its bracket on the inside of the dipper
  for (const s of [-1, 1]) ext(poly([[0.36, -0.05], [0.44, -0.2], [0.52, -0.27], [0.6, -0.2], [0.68, -0.25], [0.76, -0.185], [0.84, -0.22], [0.92, -0.15], [1.0, -0.17], [1.03, -0.1], [0.98, -0.06], [0.6, -0.09]].map(([x, y]) => [x * D, y])), 0.022, BLACK, dip, s * 0.075, 0.004);
  for (const x of [0.5, 0.92]) { cyl(0.03, 0.18, S, dip, x * D, -0.13, 0, 18); } box(0.4, 0.02, 0.15, BLACK, dip, 0.74 * D, -0.12, 0, 0.004);
  box(0.09, 0.07, 0.06, SILVER, dip, 0.42 * D, 0.03, 0.095, 0.006); tube([V(0.36 * D, 0.03, 0.1), V(0.25 * D, 0.06, 0.13), V(0.12 * D, 0.1, 0.12), V(-0.02, 0.2, 0.11)], 0.014, T, dip); tube([V(0.48 * D, 0.03, 0.1), V(0.56 * D, 0.0, 0.13), V(0.52 * D, -0.08, 0.12)], 0.012, T, dip); cyl(0.02, 0.06, RED, dip, 0.54 * D, -0.02, 0.13, 14);
}
if (o.arm) for (const s of [-1, 1]) { onSide(print(0.1, 0.16, (x, w, h) => { x.fillStyle = '#d3222a'; x.fillRect(0, 0, w, h * 0.3); x.fillStyle = '#f6c200'; x.fillRect(0, h * 0.32, w, h * 0.68); x.fillStyle = '#14171a'; x.beginPath(); x.moveTo(w * 0.2, h * 0.7); x.lineTo(w * 0.5, h * 0.4); x.lineTo(w * 0.8, h * 0.7); x.fill(); x.fillRect(w * 0.15, h * 0.8, w * 0.7, h * 0.07); }, dip), 0.5 * D, 0.02, 0.0668, s).rotation.z = s * Math.PI / 2; }

// ---- Bucket
const bucket = new THREE.Group(); bucket.position.x = D; dip.add(bucket);
const W = 0.6, prof = [[0.08, 0.05], [0.12, -0.1], [0.11, -0.36, -0.1, -0.44], [-0.34, -0.5, -0.55, -0.27]];
ext(poly([...prof, [-0.525, -0.245], [-0.34, -0.45, -0.11, -0.4], [0.07, -0.32, 0.08, -0.1], [0.045, 0.05]]), W, BK, bucket, 0, 0.005);
for (const s of [-1, 1]) { ext(poly([...prof, [-0.25, -0.11, 0.02, 0.0]]), 0.028, BK, bucket, s * (W / 2 - 0.014), 0.005); const o = box(0.13, 0.09, 0.018, BK, bucket, -0.47, -0.27, s * (W / 2 + 0.006), 0.005); o.rotation.z = 0.5; }
box(0.09, 0.035, W + 0.01, WORN, bucket, -0.55, -0.255, 0).rotation.z = 2.4;
for (const z of [-0.235, -0.08, 0.08, 0.235]) { const o = ext(poly([[-0.05, -0.03], [0.13, -0.007], [0.13, 0.007], [-0.05, 0.03]]), 0.062, BK, bucket, z, 0.005); o.position.set(-0.56, -0.245, z); o.rotation.z = 2.35; }
for (const s of [-1, 1]) ext(poly([[-0.06, 0.03], [0.0, 0.07], [0.17, 0.05], [0.22, -0.02], [0.12, -0.14], [0.03, -0.08]]), 0.028, BK, bucket, s * 0.115, 0.005);
for (const x of [0, 0.165]) { cyl(0.034, 0.26, BK, bucket, x, 0); cyl(0.022, 0.29, S, bucket, x, 0, 0, 20); }
for (const y of [-0.24, -0.3]) box(0.02, 0.014, W - 0.06, BK, bucket, 0.085 - (y + 0.24) * -0.6, y, 0, 0.004);

// ---- Rams and bucket links, set once for this pose
bucket.rotation.z = rad(o.curl ?? 16);
mover.updateMatrixWorld(true);
const P = (o, x, y, z = 0) => at(o, x, y, z), dipP = (v) => dip.worldToLocal(v.clone());
const link = (a, b, fixed, r) => { const o = ram(r); aim(o, a, b, fixed); root.attach(o.g); return o; };
link(P(upper, ...o.ramFrom), P(boom, ...o.ramTo), 0.6 * P(upper, ...o.ramFrom).distanceTo(P(boom, ...o.ramTo)), 0.055);
link(P(boom, ...o.crowd), P(dip, -0.255, 0.095), 0.56 * P(boom, ...o.crowd).distanceTo(P(dip, -0.255, 0.095)), 0.05);
{ // where the two links meet: a fixed distance from the dipper pin and from the bucket ear
  const a = V(D - 0.2, 0), b = dipP(P(bucket, 0.165, 0)), ra = 0.25, rb = 0.235, d = a.distanceTo(b), u = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - u * u)), n = b.clone().sub(a).normalize(), j = [1, -1].map((s) => V(a.x + n.x * u - s * n.y * h, a.y + n.y * u + s * n.x * h)).sort((p, q) => q.y - p.y)[0];
  const J = P(dip, j.x, j.y); link(P(dip, 0.135, 0.17), J, 0.44, 0.04);
  const strut = (p, q, z, m) => { const len = p.distanceTo(q), o = ext(poly([[-0.035, -0.032], [len + 0.035, -0.032], [len + 0.035, 0.032], [-0.035, 0.032]]), 0.03, m, dip, z, 0.008); o.position.set(p.x, p.y, z); o.rotation.z = Math.atan2(q.y - p.y, q.x - p.x); };
  for (const s of [-1, 1]) { strut(a, j, s * 0.085, LK); strut(b, j, s * 0.06, LK); } cyl(0.032, 0.2, LK, dip, j.x, j.y); cyl(0.02, 0.225, S, dip, j.x, j.y, 0, 20);
}
link(P(mover, 0.52, 0.52), P(mover, 1.17, 0.36), 0.36, 0.045);

floor(-0.004, 0.24); for (const s of [-1, 1]) patch(mover, 0, -0.002, s * TZ, 2.3, 0.6, 0.6, 0.55); patch(mover, 0.1, -0.003, 0, 2.9, 2 * TZ + 0.95, 0.32, 0.3);
return turntable({ scene, render, ground: root, keep: [mover] });
}

// ---- The machines
const RIPPA = { paint: '#006cc0', body: 'rippa', tz: 0.6, seat: [-0.5, 1.5], swing: true, boom: 'banana', reach: 2.0, lift: 54, dip: -131, dipper: 1.22, thumb: true, ramFrom: [1.02, 1.235], ramTo: [0.7, 0.435], crowd: [0.87, 0.48], pods: 'low' };
const FOUR = { x: [-1.12, 0.72], y: 3.02, posts: [[[0.55, 1.0, 0.5], [0.52, 2.0], [0.42, 3.02]], [[-0.92, 1.45, 0.42], [-0.98, 1.7, 0.5], [-0.96, 2.4], [-0.86, 3.02]]] };
export const createR10Eco = (c) => excavator(c, { ...RIPPA, roof: { ...FOUR, beacon: [-0.9, 2.72, 0.6] } });
export const createR10Kubota = (c) => excavator(c, { ...RIPPA, headrest: true, roof: { ...FOUR, lights: true, beacon: [-0.9, 2.72, 0.6] } });
export const createR13 = (c) => excavator(c, { ...RIPPA, headrest: true, steel: true, vents: true, pods: 'tall', podZ: 0.44, tw: 0.33, tz: 0.62, reach: 2.1, roof: { x: [-1.15, 0.66], y: 3.05, w: 0.66, post: 'grey', posts: [[[0.42, 1.1, 0.4], [0.46, 1.4, 0.5], [0.5, 2.0], [0.42, 3.05]]], mesh: [0.52, 1.85, 0.47, 2.95], lights: true, beacon: [-0.95, 3.12, 0.4] } });
export const createHB18E = (c) => excavator(c, { paint: '#0a9fd0', frame: 'black', bucket: 'black', body: 'huawai18', wide: 0.58, tz: 0.62, tw: 0.32, seat: [-0.5, 1.5], headrest: true, pods: 'pale', podZ: 0.42, swing: true, boom: 'elbow', reach: 2.15, lift: 43, dip: -141, dipper: 1.5, curl: 22, ramFrom: [1.16, 0.95], ramTo: [0.955, 0.235], crowd: [0.88, 0.63], arm: true, roof: { x: [-1.1, 0.72], y: 3.05, posts: [[[0.6, 1.0, 0.53], [0.6, 2.0, 0.53], [0.56, 3.05, 0.53]], [[-0.7, 1.42, 0.48], [-0.98, 1.55, 0.52], [-1.02, 2.0, 0.53], [-0.88, 3.05, 0.53]]], z: 0.53 } });
export const createHE10B = (c) => excavator(c, { paint: '#f79c00', frame: 'black', bucket: 'black', arrow: 'yellow', body: 'huawai10', tz: 0.5, tw: 0.27, seat: [-0.42, 1.25], boom: 'plain', foot: [0.98, 0.92], reach: 1.85, lift: 24, dip: -112, dipper: 1.12, curl: 20, ramFrom: [0.82, 0.8], ramTo: [0.62, 0.02], crowd: [0.5, 0.36], arm: true, roof: { x: [-1.2, -0.1], y: 2.92, w: 0.56, z: 0.5, posts: [[[-0.72, 0.95, 0.49], [-0.86, 1.3, 0.5], [-1.06, 2.4, 0.5], [-1.12, 2.92, 0.5]], [[-1.03, 2.3, 0.5], [-0.9, 2.26, 0.5], [-0.78, 2.42, 0.5], [-0.62, 2.92, 0.5]]], bars: [[-1.05, 2.4], [-1.0, 1.9]] } });
