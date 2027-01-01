// Titan tracked dumper, modelled from the yard photos. 1 unit = 1 metre.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { turntable } from './turn.js';

export function createDumper(canvas) {
const { scene, render, mat, K, T, S, G, SEAT, V, add, poly, ext, box, cyl, tube, ram, aim, at, floor, patch } = createStage(canvas);
const Y = mat('#f7a900', 0.36, { clearcoat: 0.4, clearcoatRoughness: 0.15 }), YD = mat('#f7a900', 0.4, { clearcoat: 0.3, side: THREE.DoubleSide }), BK = mat('#1b1f24', 0.36, { clearcoat: 0.6, clearcoatRoughness: 0.2 }), TF = BK, IRON = BK, SILVER = mat('#b9c0c6', 0.36, { metalness: 0.75 }), PAPER = mat('#eef0f1', 0.5, { clean: true }), DARK = mat('#0b0d0f', 0.9, { clean: true });
const root = new THREE.Group(); scene.add(root);
const mover = new THREE.Group(); mover.scale.setScalar(0.6); root.add(mover);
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
const L = 0.72, R = 0.25, TW = 0.3, TZ = 0.43, N = 40, per = 4 * L + 2 * Math.PI * R;
const onTrack = (d, r) => { if (d < 2 * L) return [-L + d, r, 0]; if ((d -= 2 * L) < Math.PI * R) { const a = d / R; return [L + r * Math.sin(a), r * Math.cos(a), -a]; } if ((d -= Math.PI * R) < 2 * L) return [L - d, -r, Math.PI]; const a = (d - 2 * L) / R; return [-L - r * Math.sin(a), -r * Math.cos(a), Math.PI - a]; };
for (const s of [-1, 1]) {
  const t = new THREE.Group(); t.position.set(0, R + 0.045, s * TZ); mover.add(t);
  const band = new THREE.Shape(), hole = new THREE.Path(), r2 = R - 0.045;
  band.absarc(L, 0, R, -Math.PI / 2, Math.PI / 2); band.absarc(-L, 0, R, Math.PI / 2, Math.PI * 1.5); hole.absarc(L, 0, r2, -Math.PI / 2, Math.PI / 2); hole.absarc(-L, 0, r2, Math.PI / 2, Math.PI * 1.5); band.holes.push(hole);
  ext(band, TW, T, t, 0, 0.008);
  for (let i = 0; i < N; i++) for (const k of [-1, 1]) { const [x, y, q] = onTrack(((i + (k > 0 ? 0.5 : 0)) % N) * per / N, R + 0.016), b = box(0.062, 0.042, TW / 2 + 0.012, T, t, x, y, k * TW / 4, 0.008); b.rotation.z = q; }
  ext(poly([[-0.56, -0.15], [0.6, -0.15], [0.55, 0.13], [-0.56, 0.13]]), TW - 0.05, TF, t);
  for (const x of [-L, L]) { cyl(0.19, TW - 0.05, IRON, t, x, 0); cyl(0.12, 0.03, K, t, x, 0, s * (TW / 2 - 0.02)); cyl(0.05, 0.05, SILVER, t, x, 0, s * (TW / 2 - 0.015)); for (let i = 0; i < 6; i++) cyl(0.013, 0.02, S, t, x + 0.09 * Math.cos(i * 1.0472), 0.09 * Math.sin(i * 1.0472), s * (TW / 2 - 0.002), 6); }
  for (const x of [-0.4, 0, 0.4]) cyl(0.065, TW - 0.03, G, t, x, -0.15);
  for (const x of [-0.42, 0.5]) cyl(0.014, 0.014, S, t, x, 0.07, s * (TW / 2 - 0.02), 6);
  box(0.1, 0.05, 0.006, PAPER, t, -0.24, 0.02, s * (TW / 2 - 0.02), 0.001);
}

// ---- Everything that goes up when the scissor frame lifts, and the skip's hinge at its front edge
const top = new THREE.Group(), HINGE = [0.46, 0.57], hinge = new THREE.Group(); root.add(top); hinge.position.set(...HINGE, 0); top.add(hinge);

// ---- Black chassis over the tracks, and the operator's step
for (const s of [-1, 1]) { box(1.12, 0.05, 0.07, BK, root, 0.04, 0.4, s * 0.255, 0.006); box(1.0, 0.06, 0.035, BK, top, 0.06, 0.49, s * 0.2, 0.005); cyl(0.016, 0.006, DARK, top, 0.5, 0.49, s * 0.219, 20); cyl(0.01, 0.012, S, top, 0.5, 0.49, s * 0.22, 14); for (let i = 0; i < 5; i++) cyl(0.011, 0.05, S, root, -0.4 + i * 0.22, 0.4, s * 0.28, 6); }
box(1.05, 0.03, 0.44, BK, root, 0.03, 0.315); box(0.05, 0.1, 0.5, BK, root, 0.58, 0.42); box(0.9, 0.025, 0.42, BK, top, 0.08, 0.545, 0, 0.005); box(0.035, 0.06, 0.42, BK, top, 0.545, 0.49, 0, 0.004); box(0.035, 0.06, 0.42, BK, top, -0.42, 0.49, 0, 0.004);
// Scissor frame: two crossed arms each side, pinned at the front and sliding at the back
const ARM = 0.72, FRONT = 0.5, LOWY = 0.42, scissor = [-1, 1].flatMap((s) => [0, 1].map((k) => { const g = new THREE.Group(); root.add(g); ext(poly([[-0.03, -0.022], [ARM * 0.44, -0.026], [ARM * 0.56, -0.026], [ARM + 0.03, -0.022], [ARM + 0.03, 0.022], [ARM * 0.56, 0.026], [ARM * 0.44, 0.026], [-0.03, 0.022]]), 0.022, BK, g, s * (k ? 0.135 : 0.161), 0.004);
  for (const x of [0, ARM]) { cyl(0.02, 0.03, BK, g, x, 0, s * (k ? 0.135 : 0.161), 20); cyl(0.011, 0.05, S, g, x, 0, s * (k ? 0.14 : 0.166), 14); } if (!k) { cyl(0.024, 0.014, S, g, ARM / 2, 0, s * 0.178, 6); cyl(0.013, 0.022, SILVER, g, ARM / 2, 0, s * 0.182, 14); cyl(0.014, 0.05, S, g, ARM / 2, 0, s * 0.148, 14); } return { g, k }; }));
const bars = [0, 1, 2].map(() => cyl(0.014, 0.27, BK, root, 0, 0, 0, 18)), jack = ram(0.026), tipper = ram(0.022);
for (const s of [-1, 1]) for (let i = 0; i < 2; i++) cyl(0.012, 0.014, S, root, 0.6, 0.4, s * (0.06 + i * 0.07), 6).rotation.set(0, 0, Math.PI / 2);
box(0.19, 0.085, 0.17, G, root, -0.22, 0.385, 0, 0.008); cyl(0.045, 0.012, K, root, -0.24, 0.433, 0, 28).rotation.x = 0; box(0.05, 0.02, 0.44, BK, root, -0.36, 0.415, 0, 0.003); // hydraulic tank
box(0.3, 0.02, 0.46, BK, root, -0.86, 0.27, 0, 0.004); for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) box(0.022, 0.004, 0.008, G, root, -0.98 + i * 0.034, 0.282, (j - 2.5) * 0.07, 0.001).rotation.y = (i + j) % 2 ? 0.7 : -0.7;
for (const s of [-1, 1]) box(0.24, 0.03, 0.025, BK, root, -0.72, 0.29, s * 0.18, 0.004);

// ---- Engine housing: yellow side panels, black slots, controls on top
for (const s of [-1, 1]) {
  ext(poly([[-0.7, 0.4], [-0.44, 0.34], [-0.36, 0.38], [-0.36, 0.66], [-0.3, 0.76], [-0.3, 1.02], [-0.72, 1.06], [-0.75, 0.86]]), 0.016, Y, root, s * 0.29, 0.005);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) box(0.02, 0.012, 0.004, DARK, root, -0.7 + i * 0.034 + j * 0.004, 0.86 + j * 0.028, s * 0.2985, 0.0005); for (let i = 0; i < 6; i++) for (const k of [0, 1]) { const o = box(0.012, 0.045, 0.004, DARK, root, -0.67 + i * 0.036, 0.77 - k * 0.075, s * 0.2985, 0.0005); o.rotation.z = -0.25; }
  { const q = print(0.075, 0.055, (x, w, h) => { x.strokeStyle = '#14171a'; x.lineWidth = w * 0.11; for (const [c, bar] of [[0.3, 0], [0.76, 1]]) { x.beginPath(); x.arc(w * c, h / 2, h * 0.36, Math.PI * 0.4, Math.PI * 1.6); x.stroke(); if (bar) { x.beginPath(); x.moveTo(w * 0.52, h / 2); x.lineTo(w * 0.74, h / 2); x.stroke(); } } }, root); q.position.set(-0.5, 0.5, s * 0.2985); if (s < 0) q.rotation.y = Math.PI; }
  for (const [x, y] of [[-0.68, 1.03], [-0.34, 0.99], [-0.33, 0.8], [-0.66, 0.44], [-0.4, 0.42]]) cyl(0.009, 0.012, S, root, x, y, s * 0.298, 6);
}
box(0.03, 0.66, 0.57, Y, root, -0.725, 0.73, 0, 0.006).rotation.z = 0.05; for (let i = 0; i < 7; i++) box(0.006, 0.016, 0.36, DARK, root, -0.7445 - 0.0012 * i, 0.6 + i * 0.036, 0, 0.002);
box(0.42, 0.02, 0.57, Y, root, -0.52, 1.05, 0, 0.005).rotation.z = -0.09; box(0.34, 0.3, 0.42, K, root, -0.52, 0.56, 0, 0.02);
box(0.16, 0.07, 0.4, BK, root, -0.63, 1.1, 0, 0.01); for (const [y, z] of [[1.105, -0.12], [1.105, 0.0]]) { const o = cyl(0.026, 0.012, S, root, -0.713, y, z, 24); o.rotation.set(0, 0, Math.PI / 2); const q = cyl(0.02, 0.015, PAPER, root, -0.714, y, z, 24); q.rotation.set(0, 0, Math.PI / 2); }
for (let i = 0; i < 6; i++) { const z = (i - 2.5) * 0.062; cyl(0.006, 0.12, S, root, -0.61, 1.18, z, 10).rotation.x = 0; add(new THREE.CapsuleGeometry(0.012, 0.035, 5, 12), SEAT, root, -0.61, 1.25, z); }
tube([V(-0.6, 1.06, -0.25), V(-0.64, 1.17, -0.25), V(-0.76, 1.19, -0.24), V(-0.82, 1.19, -0.16), V(-0.82, 1.19, 0.16), V(-0.76, 1.19, 0.24), V(-0.64, 1.17, 0.25), V(-0.6, 1.06, 0.25)], 0.013, BK, root);

// ---- Skip: sheet steel, open at the top, sloping out to the front
const sheet = (pts, p = root) => { const g = new THREE.BufferGeometry(), a = []; for (let i = 1; i < pts.length - 1; i++) a.push(...pts[0], ...pts[i], ...pts[i + 1]); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(a.length / 3 * 2), 2)); g.computeVertexNormals(); return add(g, YD, p); };
const skip = new THREE.Group(); skip.position.set(-HINGE[0], -HINGE[1], 0); hinge.add(skip); cyl(0.016, 0.4, S, top, ...HINGE, 0, 18);
const A = [-0.24, 0.97], F = [0.8, 0.9], Wt = 0.345, B0 = [-0.12, 0.6], B1 = [0.42, 0.58], Wb = 0.2; // top back, top front, bottom back, bottom front
sheet([[B0[0], B0[1], -Wb], [B1[0], B1[1], -Wb], [B1[0], B1[1], Wb], [B0[0], B0[1], Wb]], skip);
sheet([[A[0], A[1], -Wt], [B0[0], B0[1], -Wb], [B0[0], B0[1], Wb], [A[0], A[1], Wt]], skip); sheet([[F[0], F[1], Wt], [B1[0], B1[1], Wb], [B1[0], B1[1], -Wb], [F[0], F[1], -Wt]], skip);
for (const s of [-1, 1]) { sheet([[A[0], A[1], s * Wt], [B0[0], B0[1], s * Wb], [B1[0], B1[1], s * Wb], [F[0], F[1], s * Wt]], skip);
  { const o = ext(poly([[A[0], A[1] - 0.014], [F[0], F[1] - 0.014], [F[0], F[1] + 0.014], [A[0], A[1] + 0.014]]), 0.035, Y, skip, s * (Wt + 0.012), 0.005); }
  // raised guard at the back, with its pattern of slots
  ext(poly([[-0.27, 0.95], [0.16, 0.95], [0.06, 1.06], [-0.06, 1.2], [-0.3, 1.2]]), 0.008, Y, skip, s * Wt, 0.002); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const x = -0.23 + i * 0.042 + (j % 2) * 0.016; if (x < 0.06 - (j - 1) * 0.036) box(0.026, 0.012, 0.0105, DARK, skip, x, 1.03 + j * 0.03, s * Wt, 0.0005); } }
{ const o = box(0.008, 0.25, 2 * Wt, Y, skip, -0.285, 1.075, 0, 0.002); o.rotation.z = 0.12; } box(0.035, 0.03, 2 * Wt + 0.05, Y, skip, F[0] + 0.004, F[1], 0, 0.006);
for (let i = 0; i < 5; i++) { const z = (i - 2) * 0.085; ext(poly([[0.4, 0.57], [0.43, 0.555], [0.8, 0.87], [0.775, 0.885]]), 0.012, Y, skip, z * 1.25, 0.002); }
for (const s of [-1, 1]) { const o = box(0.2, 0.05, 0.006, BK, skip, 0.24, 0.8, s * 0.292, 0.001); o.rotation.x = s * 0.4; for (const x of [0.17, 0.31]) cyl(0.013, 0.02, S, skip, x, 0.8, s * 0.285, 6); }

// ---- Self-loading shovel: bent arms from the chassis, and a wide black shovel
for (const s of [-1, 1]) {
  ext(poly([[0.1, 0.68], [0.17, 0.72], [0.46, 0.62], [0.64, 0.52, 0.72, 0.36], [0.86, 0.12], [0.84, 0.05], [0.77, 0.05], [0.62, 0.32], [0.54, 0.44, 0.42, 0.5], [0.1, 0.61]]), 0.028, BK, top, s * 0.375, 0.006);
  for (const [x, y, r] of [[0.14, 0.665, 0.026], [0.81, 0.11, 0.024], [0.6, 0.45, 0.018]]) { cyl(r, 0.05, BK, top, x, y, s * 0.375, 24); cyl(r * 0.6, 0.062, S, top, x, y, s * 0.375, 6); }
  ext(poly([[-0.22, 0.6], [-0.1, 0.6], [-0.08, 0.72], [-0.2, 0.74]]), 0.05, BK, top, s * 0.335, 0.006);
  const r = ram(0.02); aim(r, V(-0.16, 0.69, s * 0.375), V(0.24, 0.67, s * 0.385), 0.25); top.attach(r.g);
  for (const k of [0, 1]) tube([V(-0.14, 0.72, s * 0.35), V(-0.02, 0.6 - k * 0.02, s * 0.37), V(-0.1, 0.52, s * (0.33 - k * 0.02)), V(-0.24, 0.52, s * 0.28)], 0.008, T, top);
}
cyl(0.018, 0.75, BK, top, 0.14, 0.665, 0);
{ const sh = new THREE.Group(); sh.position.set(0.8, 0.1, 0); top.add(sh); const W = 0.7;
  ext(poly([[0.0, 0.2], [0.05, 0.23], [0.06, 0.215], [0.025, 0.18], [0.03, 0.0], [0.1, -0.07], [0.42, -0.082], [0.42, -0.094], [0.09, -0.09], [0.015, -0.01]]), W, BK, sh, 0, 0.002);
  for (const s of [-1, 1]) { ext(poly([[0.0, 0.2], [0.05, 0.23], [0.14, 0.17], [0.42, -0.06], [0.42, -0.094], [0.09, -0.09], [0.015, -0.01]]), 0.01, BK, sh, s * (W / 2 - 0.005), 0.002); ext(poly([[0.03, 0.2], [0.03, 0.02], [0.13, -0.06], [0.2, 0.03]]), 0.012, BK, sh, s * 0.17, 0.002); }
  box(0.06, 0.012, W, SILVER, sh, 0.39, -0.086, 0, 0.003); for (const z of [-0.2, 0.2]) cyl(0.012, 0.03, S, sh, 0.12, 0.02, z, 6);
}
floor(-0.004, 0.24); for (const s of [-1, 1]) patch(mover, 0, -0.002, s * TZ, 2.3, 0.6, 0.6, 0.55); patch(root, 0.1, -0.003, 0, 1.9, 1.0, 0.36, 0.3);
// How it works: the scissor frame lifts the skip and shovel together, and the skip tips forward over its front edge
const RISE = 0.5, moving = { channels: ['lift', 'tip'], pose: ({ lift: u = 0, tip: k = 0 }) => {
  const y = RISE * u, gap = 0.07 + y, q = Math.asin(gap / ARM), back = FRONT - ARM * Math.cos(q); top.position.y = y; hinge.rotation.z = -k * 0.96;
  scissor.forEach(({ g, k: n }) => { g.position.set(back, n ? LOWY + gap : LOWY, 0); g.rotation.z = n ? -q : q; });
  bars[0].position.set(back, LOWY, 0); bars[1].position.set(back, LOWY + gap, 0); bars[2].position.set((back + FRONT) / 2, LOWY + gap / 2, 0); root.updateWorldMatrix(true, true);
  aim(jack, at(root, -0.08, 0.385), at(root, back + ARM * 0.72 * Math.cos(q), LOWY + ARM * 0.72 * Math.sin(q)), 0.34); aim(tipper, at(top, -0.02, 0.5), at(skip, 0.16, 0.585), 0.17);
  hoses(back, y); },
  work: [['Lifting the skip', { lift: 1 }, 2.8], ['Tipping the load out', { tip: 1 }, 2.2], ['Levelling the skip', { tip: 0 }, 2], ['Lowering the skip', { lift: 0 }, 2.6]] };
// Hoses that bend as the frame rises
const pipes = [-0.05, -0.02, 0.05].map((z) => { const o = tube([V(0, 0, 0), V(0, 0.1, 0), V(0, 0.2, 0)], 0.011, T, root); o.userData.shade = true; return { o, z }; });
function hoses(back, y) { for (const { o, z } of pipes) { const a = V(-0.38, 0.47 - Math.abs(z) * 0.3, z), b = V(0.2, 0.5 + y, z * 1.4), c = new THREE.CatmullRomCurve3([a, V(-0.3 + 0.06 * y, 0.455 + 0.1 * y, z), V(-0.02 + 0.1 * y, 0.455 + 0.22 * y, z * 1.2), V(0.12, 0.48 + 0.72 * y, z * 1.4), b]); o.geometry.dispose(); o.geometry = new THREE.TubeGeometry(c, 30, 0.011, 8); } }
moving.pose({}); // put the rams and hoses in place before the machine is measured
return turntable({ scene, render, ground: root, keep: [...root.children], moving });
}
