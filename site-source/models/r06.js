// Rippa R06 Eco, modelled from the yard photos so it can be turned right round. 1 unit is about 0.58 m.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { digging } from './dig.js';
import { working } from './turn.js';
import { real } from './real.js';
import { sky } from './sky.js';
import { details, danger, words, plate, fuel } from './labels.js';
const still = matchMedia('(prefers-reduced-motion: reduce)'); // one jump instead of a movement, so the shading is redone in full

const VIEW = { x: 0.82, y: 1.24, reach: 2.18 }; // what the camera looks at, and how far the machine sticks out from there

export function createR06(canvas, atWork) {
const stage = createStage(canvas);
const { renderer, scene, render, mat, K, T, S, G, SEAT, LAMP, V, widen, add, poly, ext, plan, box, cyl, tube, ram, aim, at, rad, floor, patch } = stage;
const B = mat('#0c84d8', 0.42, { clearcoat: 0.4, clearcoatRoughness: 0.1, specularIntensity: 0.4 }), IRON = mat('#4a5159', 0.46, { metalness: 0.35 }), SILVER = mat('#b9c0c6', 0.36, { metalness: 0.75 }), WORN = mat('#9aa3aa', 0.42, { metalness: 0.7 }),
  RED = mat('#d3222a', 0.4, { clean: true }), STICK = mat('#f6c200', 0.45, { clean: true }), PAPER = mat('#eef0f1', 0.5, { clean: true });
const { onSide, print, hose } = details({ mat, add, tube }); SEAT.color.set('#1a1d21'); SEAT.roughness = 0.4; SEAT.map = null;
const root = new THREE.Group(); scene.add(root);
const mover = new THREE.Group(); mover.position.set(-VIEW.x, 0, 0); root.add(mover);

// Rounded panels, for the engine cover and control pod
const round = (shape, d, m, p, z, b) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 9, curveSegments: 32 }); g.translate(0, 0, -(d - 2 * b) / 2);
  const flat = g.attributes.position, seen = new Map(), key = (i) => [flat.getX(i), flat.getY(i), flat.getZ(i)].map((v) => Math.round(v * 2e3)).join(), n = new Float32Array(flat.count * 3), a = V(), b2 = V(), c = V(), fn = [];
  for (let i = 0; i < flat.count; i += 3) { a.fromBufferAttribute(flat, i); b2.fromBufferAttribute(flat, i + 1).sub(a); c.fromBufferAttribute(flat, i + 2).sub(a); const f = b2.clone().cross(c); fn.push(f); for (let k = i; k < i + 3; k++) { const q = key(k); if (!seen.has(q)) seen.set(q, []); seen.get(q).push(i / 3); } }
  for (let i = 0; i < flat.count; i++) { const own = fn[Math.floor(i / 3)].clone().normalize(), s = V(); for (const j of seen.get(key(i))) if (fn[j].clone().normalize().dot(own) > 0.55) s.add(fn[j]); s.normalize(); n.set([s.x, s.y, s.z], 3 * i); }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return add(g, m, p, 0, 0, z); };

// ---- Tracks and frame
const L = 0.72, R = 0.25, TW = 0.3, TZ = 0.52, N = 34, per = 4 * L + 2 * Math.PI * R;
const onTrack = (d, r) => { if (d < 2 * L) return [-L + d, r, 0]; if ((d -= 2 * L) < Math.PI * R) { const a = d / R; return [L + r * Math.sin(a), r * Math.cos(a), -a]; } if ((d -= Math.PI * R) < 2 * L) return [L - d, -r, Math.PI]; const a = (d - 2 * L) / R; return [-L - r * Math.sin(a), -r * Math.cos(a), Math.PI - a]; };
for (const s of [-1, 1]) {
  const t = new THREE.Group(); t.position.set(0, R + 0.045, s * TZ); mover.add(t);
  const band = new THREE.Shape(), hole = new THREE.Path(), r2 = R - 0.045;
  band.absarc(L, 0, R, -Math.PI / 2, Math.PI / 2); band.absarc(-L, 0, R, Math.PI / 2, Math.PI * 1.5); hole.absarc(L, 0, r2, -Math.PI / 2, Math.PI / 2); hole.absarc(-L, 0, r2, Math.PI / 2, Math.PI * 1.5); band.holes.push(hole);
  ext(band, TW, T, t, 0, 0.008);
  for (let i = 0; i < N; i++) for (const k of [-1, 1]) { const [x, y, q] = onTrack(((i + (k > 0 ? 0.5 : 0)) % N) * per / N, R + 0.01), o = box(0.066, 0.07, TW / 2 + 0.03, T, t, x, y, k * TW / 4, 0.012); o.rotation.z = q; }
  ext(poly([[-0.56, -0.15], [0.6, -0.15], [0.55, 0.13], [-0.56, 0.13]]), TW - 0.05, IRON, t);
  for (const x of [-L, L]) { cyl(0.19, TW - 0.05, IRON, t, x, 0); cyl(0.12, 0.03, K, t, x, 0, s * (TW / 2 - 0.02)); cyl(0.05, 0.05, SILVER, t, x, 0, s * (TW / 2 - 0.015)); for (let i = 0; i < 6; i++) cyl(0.013, 0.02, S, t, x + 0.09 * Math.cos(i * 1.0472), 0.09 * Math.sin(i * 1.0472), s * (TW / 2 - 0.002), 6); }
  for (const x of [-0.4, 0, 0.4]) cyl(0.065, TW - 0.03, G, t, x, -0.15);
  // red arrow on the track cover, pointing to the front
  const arrow = ext(poly([[-0.17, -0.03], [-0.13, 0.0], [-0.17, 0.03], [0.03, 0.03], [0.02, 0.075], [0.17, 0.0], [0.02, -0.075], [0.03, -0.03]]), 0.008, RED, t, s * (TW / 2 - 0.023), 0.001); arrow.position.x = 0.22;
  for (const x of [-0.42, 0.5]) cyl(0.014, 0.014, S, t, x, 0.07, s * (TW / 2 - 0.02), 6);
  box(0.1, 0.05, 0.006, PAPER, t, -0.24, 0.02, s * (TW / 2 - 0.02), 0.001);
}
box(0.86, 0.16, 0.8, IRON, mover, 0, 0.42); cyl(0.36, 0.1, G, mover, 0, 0.545).rotation.x = 0; cyl(0.4, 0.035, IRON, mover, 0, 0.6).rotation.x = 0;
for (let i = 0; i < 18; i++) cyl(0.013, 0.025, S, mover, 0.33 * Math.cos(i * Math.PI / 9), 0.62, 0.33 * Math.sin(i * Math.PI / 9), 6).rotation.x = 0;

// ---- Blade: arms, ram, curved plate with worn steel at the bottom
for (const z of [-0.24, 0.24]) ext(poly([[0.38, 0.36], [1.2, 0.17], [1.2, 0.27], [0.38, 0.48]]), 0.06, IRON, mover, z);
box(0.05, 0.07, 0.5, IRON, mover, 0.98, 0.27); 
ext(poly([[1.225, 0.045], [1.27, 0.04], [1.215, 0.24, 1.275, 0.46], [1.22, 0.47], [1.165, 0.25, 1.225, 0.045]]), 1.34, IRON, mover, 0, 0.007);
ext(poly([[1.27, 0.03], [1.288, 0.03], [1.262, 0.17], [1.246, 0.17]]), 1.345, SILVER, mover, 0, 0.003);
for (const z of [-0.52, 0.52]) { const o = box(0.02, 0.05, 0.13, T, mover, 1.256, 0.36, z, 0.008); o.rotation.z = -0.12; }
for (const z of [-0.24, 0.24]) ext(poly([[1.1, 0.1], [1.2, 0.08], [1.2, 0.42], [1.17, 0.42]]), 0.025, IRON, mover, z, 0.005);

// ---- Upper body: deck, side skirts and silver stripe
const upper = new THREE.Group(); mover.add(upper);
box(1.7, 0.1, 1.0, IRON, upper, -0.12, 0.68);
const skirt = poly([[-0.98, 0.7], [0.68, 0.7], [0.75, 0.76], [0.75, 0.99], [-0.98, 0.99]]);
round(skirt, 1.14, B, upper, 0, 0.045);
for (const s of [-1, 1]) {
  ext(poly([[-0.16, 0.95], [0.02, 0.86, 0.14, 0.86], [0.7, 0.86], [0.7, 0.9], [0.15, 0.9], [0.05, 0.9, -0.13, 0.99]]), 0.012, SILVER, upper, s * 0.572, 0.003);
  ext(poly([[-0.3, 0.75], [0.36, 0.75], [0.42, 0.83], [0.1, 0.83], [-0.0, 0.83, -0.1, 0.88], [-0.36, 0.88]]), 0.01, K, upper, s * 0.572, 0.003);
  onSide(print(0.17, 0.085, plate, upper), 0.6, 0.83, 0.5735, s); onSide(print(0.08, 0.06, fuel, upper), 0.28, 0.945, 0.5735, s);
  cyl(0.036, 0.008, RED, upper, 0.66, 0.765, s * 0.5725, 32);
  for (const x of [-0.92, 0.7]) cyl(0.012, 0.014, S, upper, x, 0.74, s * 0.568, 6);
}
// Rubber mat, with ribs
box(0.84, 0.035, 0.98, T, upper, 0.33, 1.005, 0, 0.012);
for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const o = box(0.012, 0.008, 0.3, SEAT, upper, 0.0 + i * 0.05, 1.026, s * 0.3, 0.002); o.rotation.y = s * 0.6; }
upper.children.at(-1).rotation.set(-Math.PI / 2, 0, -Math.PI / 2);

// ---- Engine cover: one rounded blue shell, with the grille and round badge on each side
round(poly([[-0.98, 0.78], [-1.06, 1.1, -0.98, 1.36], [-0.94, 1.54, -0.74, 1.56], [-0.3, 1.57], [-0.1, 1.56, -0.06, 1.38], [-0.02, 1.2, -0.02, 0.98], [-0.05, 0.78]]), 1.2, B, upper, 0, 0.13);
const comb = (() => { const c = document.createElement('canvas'); c.width = 96; c.height = 166; const x = c.getContext('2d'); x.fillStyle = '#23282d'; x.fillRect(0, 0, 96, 166); x.fillStyle = '#050607';
  for (const [u, v] of [[48, 0], [48, 166], [0, 83], [96, 83]]) { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(u + 41 * Math.cos(i * Math.PI / 3 + Math.PI / 6), v + 41 * Math.sin(i * Math.PI / 3 + Math.PI / 6)); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 14); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const GRILLE = mat('#ffffff', 0.6, { map: comb });
for (const s of [-1, 1]) {
  ext(poly([[-0.9, 1.17], [-0.62, 1.2], [-0.66, 1.28], [-0.64, 1.34], [-0.84, 1.37], [-0.9, 1.3]]), 0.014, GRILLE, upper, s * 0.6, 0.004);
  ext(poly([[-0.9, 1.1], [-0.65, 1.12], [-0.6, 1.04], [-0.52, 0.98], [-0.74, 0.93], [-0.87, 0.96]]), 0.014, GRILLE, upper, s * 0.6, 0.004);
  cyl(0.19, 0.02, K, upper, -0.5, 1.14, s * 0.602, 64); cyl(0.17, 0.026, SEAT, upper, -0.5, 1.14, s * 0.602, 64); onSide(print(0.25, 0.075, words('RIPPA', '#f2f4f5', 0.98), upper), -0.5, 1.14, 0.6158, s); { const q = add(new THREE.TorusGeometry(0.15, 0.005, 8, 64), SILVER, upper, -0.5, 1.14, s * 0.615); }
  // warning labels and cover latch
  onSide(print(0.07, 0.15, (x, w, h) => { x.fillStyle = '#f2f3f3'; x.fillRect(0, 0, w, h); x.fillStyle = '#23272b'; for (let i = 0; i < 7; i++) x.fillRect(w * 0.14, h * (0.06 + i * 0.08), w * (i % 3 ? 0.7 : 0.45), h * 0.025); x.save(); x.translate(0, h * 0.66); danger(x, w, h * 0.34); x.restore(); }, upper), -0.2, 1.22, 0.6008, s);
  box(0.05, 0.07, 0.03, B, upper, -0.88, 0.86, s * 0.585, 0.01);
}
// Back: seam, reflectors, exhaust and towing eye
box(0.012, 0.012, 0.94, T, upper, -1.012, 0.985, 0, 0.003);
for (const z of [-0.36, 0.36]) box(0.014, 0.05, 0.12, RED, upper, -1.018, 0.9, z, 0.004);
for (const z of [-0.2, 0.2]) box(0.012, 0.07, 0.1, z < 0 ? STICK : PAPER, upper, -1.025, 1.06, z, 0.002);
{ const o = cyl(0.03, 0.12, G, upper, -1.03, 0.8, -0.2, 24); o.rotation.set(0, 0, Math.PI / 2); const h = cyl(0.021, 0.125, T, upper, -1.034, 0.8, -0.2, 24); h.rotation.set(0, 0, Math.PI / 2); }

// ---- Seat: cushion, shaped back with bolsters, headrest, belt
const seat = new THREE.Group(); seat.position.set(-0.46, 1.57, 0); upper.add(seat);
box(0.36, 0.05, 0.36, K, seat, 0, 0.02);
round(poly([[-0.24, 0.05], [0.2, 0.04], [0.31, 0.06, 0.3, 0.13], [0.28, 0.19, 0.16, 0.18], [-0.05, 0.15], [-0.24, 0.17]]), 0.58, SEAT, seat, 0, 0.055);
for (const s of [-1, 1]) round(poly([[-0.2, 0.12], [0.2, 0.14], [0.24, 0.2, 0.14, 0.215], [-0.18, 0.205]]), 0.13, SEAT, seat, s * 0.22, 0.045);
const back = new THREE.Group(); back.position.set(-0.22, 0.13, 0); back.rotation.z = 0.2; seat.add(back);
const panel = (w1, w2, h, d, m, y, x, b) => { const o = round(poly([[-w1 / 2, 0], [w1 / 2, 0], [w1 / 2 + 0.02, h * 0.5, w2 / 2, h * 0.86], [w2 / 2 - 0.03, h, w2 / 2 - 0.12, h], [-w2 / 2 + 0.12, h], [-w2 / 2 + 0.03, h, -w2 / 2, h * 0.86], [-w1 / 2 - 0.02, h * 0.5, -w1 / 2, 0]]), d, m, back, 0, b); o.rotation.y = Math.PI / 2; o.position.set(x, y, 0); return o; };
panel(0.56, 0.42, 0.52, 0.13, SEAT, 0, 0, 0.055); panel(0.27, 0.22, 0.36, 0.07, SEAT, 0.07, 0.045, 0.03);
for (const s of [-1, 1]) { const o = round(poly([[0, 0.03], [0.1, 0.02], [0.09, 0.22], [0.06, 0.38, 0.0, 0.4]]), 0.09, SEAT, back, s * 0.215, 0.035); o.position.x = 0.02; }
for (const z of [-0.07, 0.07]) cyl(0.012, 0.14, S, back, -0.01, 0.55, z, 14).rotation.x = 0;
panel(0.3, 0.29, 0.19, 0.12, SEAT, 0.59, 0, 0.05); panel(0.2, 0.19, 0.09, 0.02, K, 0.64, 0.058, 0.008);
for (const s of [-1, 1]) { box(0.05, 0.13, 0.03, K, seat, -0.12, 0.16, s * 0.315, 0.01); }
box(0.05, 0.06, 0.035, RED, seat, -0.1, 0.24, 0.32, 0.008); tube([V(-0.14, 0.1, -0.32), V(-0.1, 0.24, -0.31), V(0.0, 0.235, -0.2), V(0.04, 0.215, -0.04)], 0.014, T, seat);
tube([V(0.2, 0.05, -0.12), V(0.33, 0.02, -0.12), V(0.33, 0.02, 0.12), V(0.2, 0.05, 0.12)], 0.01, K, seat);

// ---- Control pod: black behind, blue shield in front
const pod = new THREE.Group(); pod.position.set(0.52, 1.02, 0); upper.add(pod);
round(poly([[-0.1, 0], [0.12, 0], [0.13, 0.4], [0.12, 0.66, 0.02, 0.67], [-0.14, 0.64], [-0.2, 0.6, -0.19, 0.5], [-0.14, 0.24, -0.1, 0]]), 0.42, SEAT, pod, 0, 0.05);
{ const o = round(poly([[-0.13, -0.02], [0.13, -0.02], [0.16, 0.3], [0.25, 0.45, 0.24, 0.6], [0.22, 0.7, 0.12, 0.7], [-0.12, 0.7], [-0.22, 0.7, -0.24, 0.6], [-0.25, 0.45, -0.16, 0.3]]), 0.13, B, pod, 0, 0.05); o.rotation.y = Math.PI / 2; o.position.x = 0.145; }
for (const [y, z] of [[0.61, -0.13], [0.61, 0.13], [0.05, 0]]) { const o = cyl(0.018, 0.012, S, pod, 0.212, y, z, 20); o.rotation.set(0, 0, Math.PI / 2); }
{ const q = print(0.3, 0.085, words('RIPPA', '#2f86e0', 0.95, '#0a4c9c'), pod); q.position.set(0.2115, 0.44, 0); q.rotation.y = Math.PI / 2; }
// dials, switches and labels facing the driver
for (const [y, z, r] of [[0.4, -0.1, 0.042], [0.4, 0.1, 0.042], [0.47, 0, 0.026]]) { const o = cyl(r, 0.02, r > 0.03 ? SILVER : S, pod, -0.166 + (0.5 - y) * 0.18, y, z, 28); o.rotation.set(0, 0, Math.PI / 2 - 0.18); const q = cyl(r * 0.8, 0.024, K, pod, -0.167 + (0.5 - y) * 0.18, y, z, 28); q.rotation.set(0, 0, Math.PI / 2 - 0.18); }
box(0.008, 0.07, 0.16, PAPER, pod, -0.133, 0.25, 0, 0.001).rotation.z = 0.18; box(0.008, 0.06, 0.06, STICK, pod, -0.187, 0.54, -0.1, 0.001);
// levers with rubber boots
const boot = (x, z, r, h, n) => { for (let i = 0; i < n; i++) { const o = add(new THREE.CylinderGeometry(r * (1 - 0.62 * (i + 0.9) / n), r * (1 - 0.62 * i / n), h / n * 0.96, 28), T, pod, x, 0.665 + h * (i + 0.5) / n, z); o.castShadow = true; } };
for (const s of [-1, 1]) {
  boot(-0.03, s * 0.135, 0.075, 0.14, 5);
  tube([V(-0.03, 0.78, s * 0.135), V(-0.035, 0.88, s * 0.14), V(-0.05, 0.98, s * 0.165)], 0.02, K, pod);
  tube([V(-0.047, 0.95, s * 0.158), V(-0.055, 1.03, s * 0.178), V(-0.085, 1.13, s * 0.19), V(-0.12, 1.19, s * 0.19)], 0.034, SEAT, pod); add(new THREE.SphereGeometry(0.034, 20, 14), SEAT, pod, -0.12, 1.19, s * 0.19);
  boot(-0.02, s * 0.04, 0.036, 0.08, 4); { const o = cyl(0.008, 0.14, S, pod, -0.02, 0.8, s * 0.04, 14); o.rotation.x = 0; const k = cyl(0.02, 0.07, SEAT, pod, -0.02, 0.89, s * 0.04, 20); k.rotation.x = 0; }
  // guard rail beside the pod
  tube([V(0.08, 0.58, s * 0.19), V(0.09, 0.64, s * 0.3), V(0.1, 0.65, s * 0.42), V(0.1, 0.58, s * 0.485), V(0.1, 0.4, s * 0.49), V(0.06, 0.2, s * 0.485), V(0.0, 0.08, s * 0.47), V(-0.02, 0.0, s * 0.46)], 0.021, K, pod); { const o = cyl(0.045, 0.014, K, pod, -0.02, 0.012, s * 0.46, 24); o.rotation.x = 0; }
  // foot pedals
  { const o = box(0.1, 0.014, 0.09, S, pod, -0.27, 0.085, s * 0.25, 0.004); o.rotation.z = 0.5; box(0.02, 0.08, 0.02, S, pod, -0.23, 0.04, s * 0.25, 0.004); for (let i = 0; i < 3; i++) box(0.012, 0.012, 0.08, T, pod, -0.3 + i * 0.03, 0.078 + i * 0.0165, s * 0.25, 0.002).rotation.z = 0.5; }
}

// ---- Swing post: steel jaw on the body, post turning in it
for (const y of [0.72, 0.97]) plan(poly([[0.66, -0.17], [0.86, -0.1], [0.97, -0.08, 0.97, 0], [0.97, 0.08, 0.86, 0.1], [0.66, 0.17]]), 0.05, IRON, upper, y, 0.008);
box(0.06, 0.26, 0.4, IRON, upper, 0.75, 0.86); cyl(0.05, 0.36, S, upper, 0.88, 0.87, 0, 28).rotation.x = 0; cyl(0.085, 0.18, IRON, upper, 0.88, 0.87, 0, 32).rotation.x = 0;
const FX = 1.1, FY = 0.8;
for (const s of [-1, 1]) ext(poly([[0.86, 0.79], [1.06, 0.72], [1.17, 0.73, 1.17, 0.83], [1.14, 0.98], [1.1, 1.24], [1.08, 1.32, 1.0, 1.31], [0.94, 1.3, 0.94, 1.22], [0.95, 1.02], [0.86, 0.95]]), 0.035, IRON, upper, s * 0.155, 0.006);
box(0.06, 0.16, 0.24, IRON, upper, 0.92, 0.87);
for (const [x, y] of [[FX, FY], [1.02, 1.235]]) { cyl(0.05, 0.36, IRON, upper, x, y); cyl(0.034, 0.385, S, upper, x, y, 0, 24); }
for (const z of [-0.07, -0.025, 0.02, 0.065]) tube([V(0.72, 0.9, z), V(0.86, 0.93 + z * 0.4, z * 2.6), V(1.0, 0.95, z * 1.1), V(1.06, 1.06, z)], 0.013, T, upper);

// ---- Boom
const BL = 1.78, D = 1.02;
const boom = new THREE.Group(); boom.position.set(FX, FY, 0); boom.rotation.z = rad(70); upper.add(boom);
ext(poly([[-0.05, -0.05], [0.04, -0.065], [0.4, -0.02, 0.8, 0.15], [1.25, 0.18], [BL + 0.02, -0.065], [BL + 0.07, 0], [BL + 0.02, 0.065], [1.3, 0.34], [0.95, 0.4], [0.72, 0.39], [0.35, 0.22, -0.05, 0.055]]), 0.17, B, boom, 0, 0.012);
for (const s of [-1, 1]) ext(poly([[0.66, 0.34], [1.02, 0.36], [1.0, 0.44], [0.9, 0.52, 0.82, 0.52], [0.68, 0.5], [0.62, 0.44, 0.66, 0.34]]), 0.028, B, boom, s * 0.072, 0.006);
for (const [x, y, w, r] of [[0, 0, 0.2, 0.06], [BL, 0, 0.24, 0.055], [0.87, 0.465, 0.2, 0.034], [0.7, 0.425, 0.2, 0.034]]) { cyl(r, w, x ? B : B, boom, x, y); cyl(r * 0.62, w + 0.025, S, boom, x, y, 0, 24); }
for (const s of [-1, 1]) { onSide(print(0.15, 0.062, (x, w, h) => { x.fillStyle = '#f5b800'; x.fillRect(0, 0, w * 0.7, h); x.fillStyle = '#f2f3f3'; x.fillRect(w * 0.7, 0, w * 0.3, h); x.strokeStyle = x.fillStyle = '#14171a'; x.lineWidth = h * 0.06; x.beginPath(); x.moveTo(w * 0.18, h * 0.16); x.lineTo(w * 0.31, h * 0.8); x.lineTo(w * 0.05, h * 0.8); x.closePath(); x.stroke(); x.fillRect(w * 0.16, h * 0.4, w * 0.04, h * 0.26); x.fillRect(w * 0.4, h * 0.25, w * 0.24, h * 0.1); x.fillRect(w * 0.5, h * 0.5, w * 0.05, h * 0.34); x.fillRect(w * 0.75, h * 0.18, w * 0.2, h * 0.28); x.fillRect(w * 0.75, h * 0.56, w * 0.2, h * 0.28); }, boom), 1.12, 0.275, 0.0868, s).rotation.z = s * -0.12;
  const q = onSide(print(0.4, 0.085, (x, w, h) => { const c = s > 0 ? h * 0.5 : w - h * 0.5, y = h * 0.5, a = h * 0.42; x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = h * 0.08; x.beginPath(); x.arc(c, y, a, 0, 7); x.stroke(); x.beginPath(); x.moveTo(c - a * 0.6, y + a * 0.5); x.lineTo(c, y - a * 0.68); x.lineTo(c + a * 0.6, y + a * 0.5); x.stroke(); x.font = `800 ${h * 0.8}px Archivo, Arial, sans-serif`; x.textBaseline = 'middle'; x.textAlign = s > 0 ? 'left' : 'right'; x.fillText('R06ECO', s > 0 ? h * 1.12 : w - h * 1.12, h * 0.55, w - h * 1.2); }, boom), 0.43, 0.115, 0.0868, s); q.rotation.z = s * 0.38; }
for (const s of [-1, 1]) hose([V(0.55, 0.3, s * 0.05), V(0.78, 0.43, s * 0.1), V(1.0, 0.4, s * 0.1), V(1.4, 0.3, s * 0.1), V(1.66, 0.17, s * 0.1)], 0.012, boom);
for (const [x, y, q] of [[1.4, 0.3, -0.36]]) box(0.03, 0.045, 0.23, G, boom, x, y, 0, 0.005).rotation.z = q;
box(0.07, 0.06, 0.09, K, boom, 1.0, 0.115, 0, 0.01); { const o = box(0.012, 0.045, 0.07, LAMP, boom, 1.04, 0.11, 0, 0.003); } // LED work light

widen(boom, 1.5);
// ---- Dipper
const dip = new THREE.Group(); dip.position.x = BL; dip.rotation.z = rad(-148); boom.add(dip);
ext(poly([[-0.3, 0.05], [-0.08, -0.075], [0.04, -0.075], [D, -0.05], [D + 0.05, 0], [D, 0.05], [0.14, 0.13], [-0.27, 0.14]]), 0.13, B, dip, 0, 0.012);
for (const s of [-1, 1]) ext(poly([[0.05, 0.1], [0.22, 0.09], [0.18, 0.21], [0.09, 0.21]]), 0.022, B, dip, s * 0.055, 0.005);
for (const [x, y, w] of [[-0.255, 0.095, 0.18], [0.135, 0.17, 0.18], [D - 0.2, 0, 0.19], [D, 0, 0.2]]) { cyl(0.034, w, B, dip, x, y); cyl(0.022, w + 0.025, S, dip, x, y, 0, 20); }
for (const s of [-1, 1]) hose([V(-0.14, 0.0, s * 0.1), V(-0.2, 0.12, s * 0.1), V(-0.14, 0.24, s * 0.095), V(0.0, 0.28, s * 0.075), V(0.16, 0.235, s * 0.05), V(0.24, 0.2, s * 0.035)], 0.012, dip);

widen(dip, 1.4);
// ---- Bucket
const bucket = new THREE.Group(); bucket.position.x = D; dip.add(bucket);
const W = 0.53, prof = [[0.08, 0.05], [0.12, -0.1], [0.11, -0.36, -0.1, -0.44], [-0.34, -0.5, -0.55, -0.27]];
ext(poly([...prof, [-0.525, -0.245], [-0.34, -0.45, -0.11, -0.4], [0.07, -0.32, 0.08, -0.1], [0.045, 0.05]]), W, B, bucket, 0, 0.005);
for (const s of [-1, 1]) { ext(poly([...prof, [-0.25, -0.11, 0.02, 0.0]]), 0.028, B, bucket, s * (W / 2 - 0.014), 0.005); const o = box(0.13, 0.09, 0.018, B, bucket, -0.47, -0.27, s * (W / 2 + 0.006), 0.005); o.rotation.z = 0.5; }
box(0.09, 0.035, W + 0.01, WORN, bucket, -0.55, -0.255, 0).rotation.z = 2.4;
for (const z of [-0.2, -0.068, 0.068, 0.2]) { const o = ext(poly([[-0.05, -0.03], [0.13, -0.007], [0.13, 0.007], [-0.05, 0.03]]), 0.062, B, bucket, z, 0.005); o.position.set(-0.56, -0.245, z); o.rotation.z = 2.35; }
for (const s of [-1, 1]) ext(poly([[-0.06, 0.03], [0.0, 0.07], [0.17, 0.05], [0.22, -0.02], [0.12, -0.14], [0.03, -0.08]]), 0.028, B, bucket, s * 0.115, 0.005);
for (const x of [0, 0.165]) { cyl(0.034, 0.26, B, bucket, x, 0); cyl(0.022, 0.29, S, bucket, x, 0, 0, 20); }
for (const y of [-0.24, -0.3]) box(0.02, 0.014, W - 0.06, B, bucket, 0.085 - (y + 0.24) * -0.6, y, 0, 0.004);

// ---- Rams and bucket links. dig.js moves them
bucket.rotation.z = rad(102);
mover.updateMatrixWorld(true);
const P = (o, x, y, z = 0) => at(o, x, y, z);
const link = (a, b, fixed, r) => { const o = ram(r); aim(o, a, b, fixed); root.attach(o.g); return o; }, loose = (r) => { const o = ram(r); root.attach(o.g); return o; };
const strut = (len, z) => { const o = ext(poly([[-0.035, -0.032], [len + 0.035, -0.032], [len + 0.035, 0.032], [-0.035, 0.032]]), 0.03, B, dip, z, 0.008); o.position.z = z; return o; };
const moving = digging({ V, at, aim, upper, boom, dip, bucket, foot: [FX, FY], BL, D, rest: [70, -148, 102], low: 27, out: -84,
  rams: { liftRam: loose(0.055), crowdRam: loose(0.047), tiltRam: loose(0.04), from: [1.02, 1.235], to: [0.7, 0.425], crowd: [0.87, 0.465] },
  links: { a: [-1, 1].map((s) => strut(0.25, s * 0.085)), b: [-1, 1].map((s) => strut(0.235, s * 0.06)), pin: [cyl(0.032, 0.2, B, dip, 0, 0), cyl(0.02, 0.225, S, dip, 0, 0, 0, 20)] } });
link(P(mover, 0.52, 0.52), P(mover, 1.17, 0.36), 0.36, 0.045);

if (atWork) { for (const o of root.children) o.position.x += VIEW.x; root.updateMatrixWorld(true); } // stand it where the other diggers stand
if (atWork) return atWork({ ...stage, root, mover, upper, FX, FY, B: BL, D, TZ, boom, dip, bucket, set: moving.set, linkage: moving.linkage });
let lit = false;

real({ scene, frame: root, clean: true });
const day = sky({ renderer, scene, spin: root }); scene.environmentIntensity = 1.75; renderer.toneMappingExposure = 1.06; for (const o of scene.children) if (o.isDirectionalLight) { o.intensity *= 0.95; o.shadow.radius = 8; }
const pose = moving.pose; moving.pose = (p) => { pose(p); if (lit) (still.matches ? day.all() : day.some(4)); };

// view(turn, tilt, zoom): turn and tilt in degrees
const cam = new THREE.PerspectiveCamera(20, 4 / 3, 0.1, 100);
const view = (turn, tilt, zoom = 1, back = 0) => { root.rotation.y = rad(turn); const e = rad(tilt), far = 11.2 * (1 + 0.42 * back) / zoom; cam.position.set(0, VIEW.y + far * Math.sin(e), far * Math.cos(e)); cam.lookAt(0, VIEW.y - 0.13, 0); root.updateMatrixWorld(true); if (!lit) { day.all(); lit = true; } day.place(); render(cam); };
const rim = new THREE.DirectionalLight('#dbe9ff', 1.1); rim.position.set(-5, 4.5, -5.5); scene.add(rim);
const seen = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
return { view, lights: working({ scene, spin: root, keep: [root], seen, face: 0, rim, carry: upper }), moving };
}
