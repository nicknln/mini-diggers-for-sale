// Huawai Dozer R420, modelled from the yard photo. The tracks, arms and controls are laid out like the R480; the yellow body is its own.
import * as THREE from 'three';
import { turntable } from './turn.js';
import { real } from './real.js';
import { outdoors } from './sky.js';
import { createStage } from './machine-kit.js';
import { details, words, plate } from './labels.js';

// Seconds for one load

const SECONDS = 11;
export function createR420(canvas, worked = false) {
const { scene, sun, render, mat, S, G, DIRT, LAMP, V, add, poly, ext, box, cyl, tube, hash, fbm, crumbs, put, ram, aim, at, rad, floor, patch, noise, ease, heapOf, exhaust, dust, prints, jolt, muddy } = createStage(canvas);
const { onSide, print, hose } = details({ mat, add, tube });
Object.assign(sun.shadow.camera, { left: -2.6, right: 3, top: 2.6, bottom: -2.6 }); sun.shadow.normalBias = 0.006; sun.shadow.camera.updateProjectionMatrix();
const P = mat('#f7c600', 0.36, { clearcoat: 0.5, clearcoatRoughness: 0.18 }), BL = mat('#121518', 0.38, { clearcoat: 0.5, clearcoatRoughness: 0.25 }), DARKPANEL = mat('#33383e', 0.5), K = mat('#1c2024', 0.6), PANEL = mat('#6d757d', 0.4, { metalness: 0.55 }), HOSE = mat('#17191c', 0.75),
  RED = mat('#cf2027', 0.35), LED = mat('#d8f07a', 0.25), STICKER = mat('#f6c200', 0.5), RUB = mat('#202225', 0.95);

const ground = new THREE.Group(); scene.add(ground); ground.rotation.y = rad(-30);
const root = new THREE.Group(); ground.add(root);
floor(); patch(root, 0, -0.003, 0, 2.1, 1.5, 0.5, 0.4);

// ---- Tracks: a belt round a low front idler, a rear roller and a raised drive sprocket
const WHEELS = [[0.56, 0.175, 0.15], [-0.6, 0.14, 0.115], [-0.5, 0.42, 0.13]], TW = 0.2, TZ = 0.45;
const outline = (grow) => { // convex hull of the wheels
  const pts = WHEELS.flatMap(([x, y, r]) => Array.from({ length: 72 }, (_, i) => [x + (r + grow) * Math.cos(i * Math.PI / 36), y + (r + grow) * Math.sin(i * Math.PI / 36)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => { const h = []; for (const p of list) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(pts), ...half(pts.reverse())]; };
const belt = outline(0.012), lens = belt.map((p, i) => { const q = belt[(i + 1) % belt.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), around = lens.reduce((a, b) => a + b, 0);
const onBelt = (d) => { d = ((d % around) + around) % around; let i = 0; while (d > lens[i]) d -= lens[i++]; const p = belt[i], q = belt[(i + 1) % belt.length], u = d / lens[i]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0])]; };
const shoot = worked ? outdoors({ render, scene, size: 2.6, mid: [0.7, 0.9, 0] }) : render, LUGS = 34, sides = [-1, 1].map((s) => { const lugs = [];
  const t = new THREE.Group(); t.position.z = s * TZ; root.add(t);
  const b = poly(belt); b.holes.push(poly(outline(-0.03))); ext(b, TW, RUB, t, 0, 0.006);
  for (let i = 0; i < LUGS * 2; i++) { const o = box(0.052, 0.034, TW * 0.54, RUB, t, 0, 0, (i % 2 ? 1 : -1) * TW * 0.235, 0.006), [x, y, q] = onBelt(i * around / (LUGS * 2)); lugs.push([o, i * around / (LUGS * 2)]); o.position.x = x + 0.012 * Math.sin(q); o.position.y = y - 0.012 * Math.cos(q); o.rotation.z = q; }
  // Side frame, open at the back where the sprocket shows
  const f = poly([[0.6, 0.1], [0.63, 0.2], [0.5, 0.275], [-0.24, 0.435], [-0.33, 0.27, -0.52, 0.225], [-0.62, 0.2], [-0.62, 0.1], [-0.5, 0.075], [0.5, 0.075]]);
  f.holes.push(poly([[-0.12, 0.2], [-0.03, 0.2], [-0.03, 0.29], [-0.12, 0.29]])); ext(f, TW - 0.05, BL, t, 0, 0.008); ext(poly([[-0.14, 0.18], [0, 0.18], [0, 0.31], [-0.14, 0.31]]), 0.08, K, t, 0, 0);
  const sprocket = new THREE.Group(); sprocket.position.set(-0.5, 0.42, 0); t.add(sprocket);
  cyl(0.122, TW - 0.07, K, sprocket, 0, 0); cyl(0.05, TW - 0.03, G, sprocket, 0, 0); cyl(0.022, TW - 0.01, S, sprocket, 0, 0, 0, 6);
  for (let i = 0; i < 6; i++) cyl(0.019, TW - 0.065, G, sprocket, 0.085 * Math.cos(i * Math.PI / 3), 0.085 * Math.sin(i * Math.PI / 3), 0, 16);
  for (const x of [-0.58, -0.3, 0.02, 0.32]) { cyl(0.05, TW - 0.06, K, t, x, 0.095); cyl(0.013, TW - 0.03, S, t, x, 0.115, 0, 6); }
  if (worked) muddy(t, RUB, 0.52); return { lugs, sprocket, s };
});
box(0.9, 0.12, 0.72, K, root, -0.02, 0.24);

// ---- Body
const AZ = 0.375, SILV = mat('#c4cace', 0.35, { metalness: 0.6 });
const HW = 0.3, NOSE = [[0.6, 0.17], [0.62, 0.46], [0.5, 0.58], [0.0, 0.92], [-0.1, 1.08], [-0.34, 1.1], [-0.62, 1.08], [-0.66, 0.62], [-0.6, 0.17]];
ext(poly(NOSE), HW * 2, P, root, 0, 0.012);
// A part lying on a sloped face: u runs up the slope, z across
const facing = (x1, y1, x2, y2) => { const g = new THREE.Group(); g.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); g.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI; root.add(g); return g; };
const slope = facing(0.5, 0.58, 0.0, 0.92); // local +y points out of the panel
box(0.62, 0.012, 0.5, DARKPANEL, slope, 0, 0, 0, 0.003).position.y = 0.004;
const slot = (w, d) => { const s = new THREE.Shape(), r = Math.min(w, d) * 0.35, a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return new THREE.ShapeGeometry(s, 6).rotateX(Math.PI / 2); };
const DARK = mat('#0c0e10', 0.9, { side: THREE.DoubleSide }), hole = slot(0.034, 0.046);
for (let i = 0; i < 5; i++) for (const k of [-1, 1]) { const o = add(slot(0.03, 0.15), DARK, slope, -0.12 + i * 0.075, 0.0112, k * 0.12); o.rotation.y = k * 0.25; o.castShadow = false; }
const brow = facing(0.62, 0.46, 0.5, 0.58);
for (const s of [-1, 1]) { box(0.075, 0.022, 0.045, LED, brow, 0, 0.008, s * 0.235, 0.005);
  for (let i = 0; i < 4; i++) for (const k of [-1, 1]) { const o = add(slot(0.055, 0.011), DARK, brow, k * 0.02, 0.0015, s * (0.055 + i * 0.03)); o.rotation.y = k * s * 0.6; o.castShadow = false; } }
for (const s of [-1, 1]) { const loop = add(new THREE.TorusGeometry(0.036, 0.009, 10, 28), K, root, 0.672, 0.4, s * 0.19); loop.rotation.y = Math.PI / 2; loop.scale.y = 1.35; box(0.02, 0.05, 0.03, G, root, 0.66, 0.35, s * 0.19, 0.004); }
// Side plates
// the bull in a ring, looking forwards
const bull = (side) => (x, w) => { const k = w / 100; x.save(); x.scale(k, k); if (side < 0) { x.translate(100, 0); x.scale(-1, 1); } x.strokeStyle = x.fillStyle = '#14171a'; x.lineWidth = 6; x.beginPath(); x.arc(50, 50, 45, 0, 7); x.stroke();
  x.beginPath(); x.moveTo(12, 66); x.quadraticCurveTo(20, 40, 36, 33); x.quadraticCurveTo(28, 28, 30, 16); x.quadraticCurveTo(38, 27, 50, 28); x.quadraticCurveTo(62, 28, 70, 17); x.quadraticCurveTo(72, 29, 63, 35); x.quadraticCurveTo(72, 44, 78, 58); x.lineTo(84, 66); x.quadraticCurveTo(82, 74, 74, 74); x.quadraticCurveTo(64, 68, 56, 66); x.quadraticCurveTo(50, 80, 40, 90); x.quadraticCurveTo(20, 84, 12, 66); x.fill(); x.fillStyle = '#f7c600'; x.beginPath(); x.moveTo(56, 42); x.lineTo(65, 46); x.lineTo(57, 47); x.fill(); x.restore(); };
const hoop = (r, a0, a1, p, x, y, z) => { const o = add(new THREE.TorusGeometry(r, 0.006, 6, 30, a1 - a0), DARK, p, x, y, z); o.rotation.z = a0; o.castShadow = false; return o; };
for (const s of [-1, 1]) {
  ext(poly([[0.56, 0.2], [0.6, 0.44], [0.5, 0.56], [0.2, 0.76], [0.02, 0.92], [-0.06, 1.06], [-0.2, 1.17], [-0.34, 1.2], [-0.62, 1.18], [-0.72, 1.13, -0.71, 1.02], [-0.7, 0.93], [-0.62, 0.86, -0.64, 0.78], [-0.66, 0.7, -0.76, 0.64], [-0.8, 0.52, -0.72, 0.42], [-0.66, 0.38], [-0.6, 0.2]]), 0.02, P, root, s * (HW + 0.012), 0.005);
  ext(poly([[-0.74, 0.6], [-0.4, 0.6], [-0.03, 0.53], [0.0, 0.74], [-0.02, 0.95, -0.14, 1.1], [-0.22, 1.2], [-0.34, 1.215], [-0.62, 1.18], [-0.72, 1.13, -0.71, 1.02], [-0.7, 0.93], [-0.62, 0.86, -0.64, 0.78], [-0.66, 0.7, -0.74, 0.66]]), 0.014, P, root, s * (AZ + 0.06), 0.004);
  box(0.3, 0.02, AZ + 0.06 - HW, P, root, -0.45, 1.185, s * (HW + AZ + 0.06) / 2, 0.004);
  const z = s * (AZ + 0.0675);
  ext(poly([[0.4, 0.46], [0.4, 0.53], [0.17, 0.68], [0.1, 0.66], [0.08, 0.5], [0.12, 0.45], [0.36, 0.43]]), 0.012, BL, root, s * (HW + 0.02), 0.003); for (let i = 0; i < 5; i++) { const x = 0.14 + i * 0.05, h = 0.13 - i * 0.022; box(0.022, h, 0.004, DARK, root, x, 0.47 + h / 2, s * (HW + 0.0275), 0.001); }
  { const o = box(0.36, 0.035, 0.02, RED, root, 0.26, 0.665, s * (HW + 0.03), 0.005); o.rotation.z = -0.58; }
  for (const [x, y, w, h, a] of [[-0.12, 0.6, 0.012, 0.09, 0], [-0.23, 0.63, 0.012, 0.13, 0], [-0.21, 0.53, 0.012, 0.03, 0], [-0.46, 1.1, 0.1, 0.012, -0.25], [-0.47, 1.065, 0.07, 0.012, -0.25], [-0.48, 1.03, 0.09, 0.012, -0.25], [0.49, 0.36, 0.012, 0.09, 0], [0.46, 0.35, 0.012, 0.07, 0], [-0.52, 0.74, 0.09, 0.008, 0.75], [-0.56, 0.71, 0.09, 0.008, 0.75]]) box(w, h, 0.003, DARK, root, x, y, x > 0 ? s * (HW + 0.0235) : z, 0.0005).rotation.z = a;
  hoop(0.075, Math.PI, Math.PI * 1.55, root, -0.34, 0.66, z); cyl(0.03, 0.004, DARK, root, -0.42, 0.72, z, 24); cyl(0.02, 0.006, G, root, -0.42, 0.72, z, 20);
  onSide(print(0.17, 0.17, bull(s), root), -0.25, 1.0, AZ + 0.0682, s); onSide(print(0.19, 0.055, words('DOZER', '#14171a', 0.98), root), -0.25, 0.885, AZ + 0.0682, s); onSide(print(0.1, 0.066, plate, root), -0.58, 1.02, AZ + 0.0682, s);
  for (const [x, y] of [[0.54, 0.3], [0.3, 0.32], [-0.05, 0.36], [-0.4, 0.4], [0.05, 0.8]]) cyl(0.008, 0.008, S, root, x, y, s * (HW + 0.024), 6);
}
for (let i = 0; i < 6; i++) box(0.006, 0.02, 0.36, DARK, root, -0.662 + i * 0.002, 0.62 + i * 0.05, 0, 0.002);
// Operator's step
box(0.3, 0.025, 0.56, BL, root, -0.74, 0.3, 0, 0.005); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) { const o = add(slot(0.035, 0.05), DARK, root, -0.66 - i * 0.048 + 0.03, 0.3135, (j - 3) * 0.07); o.castShadow = false; }
for (const s of [-1, 1]) box(0.24, 0.05, 0.03, BL, root, -0.62, 0.28, s * 0.25, 0.005);

// ---- Controls
box(0.24, 0.05, 0.5, BL, root, -0.3, 1.14, 0, 0.008);
for (const s of [-1, 1]) {
  for (let i = 0; i < 6; i++) cyl(0.055 - i * 0.006, 0.014, RUB, root, -0.32, 1.175 + i * 0.016, s * 0.16, 28).rotation.x = 0;
  cyl(0.009, 0.1, S, root, -0.32, 1.3, s * 0.16, 12).rotation.x = 0; cyl(0.016, 0.05, RUB, root, -0.32, 1.365, s * 0.16, 18).rotation.x = 0;
  tube([V(-0.2, 1.16, s * 0.27), V(-0.2, 1.27, s * 0.27), V(-0.24, 1.315, s * 0.26), V(-0.38, 1.315, s * 0.25), V(-0.43, 1.315, s * 0.17), V(-0.38, 1.315, s * 0.09), V(-0.24, 1.315, s * 0.08), V(-0.2, 1.27, s * 0.075), V(-0.2, 1.16, s * 0.075)], 0.018, RUB, root);
  const lamp = new THREE.Group(); lamp.position.set(-0.14, 1.2, s * 0.17); lamp.rotation.z = -0.12; root.add(lamp);
  const shell = cyl(0.042, 0.05, K, lamp, 0, 0); shell.rotation.set(0, 0, Math.PI / 2); const glass = cyl(0.034, 0.008, LAMP, lamp, 0.027, 0); glass.rotation.set(0, 0, Math.PI / 2); box(0.02, 0.05, 0.02, K, lamp, -0.01, -0.05, 0, 0.003);
}
cyl(0.008, 0.12, S, root, -0.34, 1.22, 0, 10).rotation.x = 0; cyl(0.014, 0.05, RUB, root, -0.34, 1.3, 0, 14).rotation.x = 0;

// Gauges, key, fuel cap, exhaust stub, labels and tie-downs
for (const [z, r] of [[-0.045, 0.026], [0.045, 0.026]]) { const o = cyl(r, 0.012, S, root, -0.424, 1.145, z, 28); o.rotation.set(0, 0, Math.PI / 2); const q = cyl(r * 0.82, 0.014, LAMP, root, -0.425, 1.145, z, 28); q.rotation.set(0, 0, Math.PI / 2); box(0.004, 0.02, 0.003, RED, root, -0.4335, 1.15, z, 0); }
cyl(0.034, 0.03, K, root, -0.12, 1.135, -0.16, 24).rotation.x = 0; cyl(0.014, 0.036, S, root, -0.12, 1.138, -0.16, 6).rotation.x = 0;
tube([V(-0.46, 1.06, -0.2), V(-0.5, 1.16, -0.21), V(-0.55, 1.22, -0.21)], 0.022, G, root); cyl(0.03, 0.07, G, root, -0.47, 1.09, -0.2, 20).rotation.x = 0;
for (const s of [-1, 1]) { box(0.07, 0.07, 0.003, STICKER, root, 0.42, 0.42, s * (HW + 0.0025), 0.0005); { const o = box(0.034, 0.034, 0.004, K, root, 0.42, 0.42, s * (HW + 0.003), 0.0005); o.rotation.z = Math.PI / 4; } box(0.1, 0.045, 0.003, PANEL, root, 0.0, 0.42, s * (HW + 0.0025), 0.0005); for (const x of [-0.045, 0.045]) cyl(0.005, 0.006, S, root, x, 0.42, s * (HW + 0.004), 6);
  for (const x of [-0.44, 0.45]) { const o = add(new THREE.TorusGeometry(0.02, 0.006, 8, 18), S, root, x, 0.245, s * (TZ + 0.095)); o.rotation.y = 0.3; } }

// ---- Lift arms. Drawn lowered, relative to the rear pivot
const AX = -0.44, AY = 1.02, TIP = [1.3, -0.83];
const arms = new THREE.Group(); arms.position.set(AX, AY, 0); root.add(arms);
for (const s of [-1, 1]) {
  ext(poly([[-0.06, -0.05], [-0.075, 0.03], [0, 0.085], [0.84, -0.075], [1.12, -0.14, 1.21, -0.38], [1.355, -0.8], [1.345, -0.885], [1.255, -0.875], [1.09, -0.44], [1.03, -0.27, 0.85, -0.235], [0.03, -0.085]]), 0.05, P, arms, s * AZ, 0.008);
  ext(poly([[0.52, -0.16], [0.68, -0.19], [0.64, -0.33], [0.55, -0.32]]), 0.07, P, arms, s * AZ, 0.006);
  for (const [x, y, r] of [[0, 0, 0.05], [0.595, -0.275, 0.032], [TIP[0], TIP[1], 0.036]]) { cyl(r, 0.085, G, arms, x, y, s * AZ); cyl(r * 0.55, 0.095, S, arms, x, y, s * AZ, 20); }
  onSide(print(0.36, 0.115, words('DOZER', '#14171a', 0.98), arms), 0.64, -0.12, AZ + 0.0262, s).rotation.z = s * -0.187;
  // Hard lines along the top of the arm
  for (const k of [-0.012, 0.012]) tube([V(-0.02, 0.105, s * AZ + k), V(0.1, 0.085, s * AZ + k), V(0.45, 0.018, s * AZ + k), V(0.8, -0.05, s * AZ + k), V(0.86, -0.045, s * (AZ - 0.03) + k), V(0.9, -0.05, s * (AZ - 0.1) + k)], 0.007, S, arms);
}
cyl(0.045, AZ * 2, P, arms, 0.95, -0.2); box(0.14, 0.05, AZ * 2, P, arms, 0.8, -0.14, 0).rotation.z = -0.2;
const HX = 1.0, HY = 0.03; // top of the tilt ram
for (const z of [-0.05, 0.05]) ext(poly([[0.87, -0.2], [1.02, -0.22], [1.045, 0.01], [1.03, 0.07], [0.97, 0.07], [0.94, 0.0]]), 0.025, P, arms, z, 0.005);
cyl(0.022, 0.15, S, arms, HX, HY, 0, 20);
// Quick couplers
for (let i = 0; i < 3; i++) { const z = 0.17 + i * 0.05; const o = cyl(0.019, 0.075, RED, arms, 0.93, -0.105, z, 18); o.rotation.set(0, 0, Math.PI / 2 - 0.3); const q = cyl(0.014, 0.07, S, arms, 0.865, -0.085, z, 14); q.rotation.set(0, 0, Math.PI / 2 - 0.3); }

const WEAR = mat('#5c646c', 0.42, { metalness: 0.6 });
// ---- Bucket, level, with its pivot at the origin
const bucket = new THREE.Group(); bucket.position.set(...TIP, 0); arms.add(bucket);
const BW = 1.1, LIP = 0.62, floorY = -0.17;
ext(poly([[0.05, 0.27], [0.12, 0.31], [0.13, 0.295], [0.075, 0.255], [0.075, -0.09], [0.13, -0.145], [LIP, floorY + 0.012], [LIP, floorY], [0.11, floorY], [0.05, -0.11]]), BW, BL, bucket, 0, 0.003);
for (const s of [-1, 1]) ext(poly([[0.05, 0.27], [0.12, 0.31], [0.2, 0.28], [LIP - 0.02, -0.1], [LIP, floorY], [0.11, floorY], [0.05, -0.11]]), 0.016, BL, bucket, s * (BW / 2 - 0.008), 0.003);
box(0.13, 0.016, BW, WEAR, bucket, LIP - 0.055, floorY + 0.004, 0, 0.004);
ext(poly([[0.05, 0.2], [0.05, -0.1], [0.01, -0.1], [-0.01, 0.17], [0.01, 0.2]]), 0.62, BL, bucket, 0, 0.006); // mounting plate
for (const s of [-1, 1]) ext(poly([[0.05, 0.09], [0.05, -0.08], [-0.03, -0.045], [-0.045, 0.01], [-0.02, 0.05]]), 0.03, BL, bucket, s * 0.325, 0.005);
for (const z of [-0.05, 0.05]) ext(poly([[0.05, 0.24], [0.05, 0.1], [-0.04, 0.15], [-0.05, 0.2], [-0.02, 0.235]]), 0.022, BL, bucket, z, 0.004);
const TX = -0.015, TY = 0.19; cyl(0.019, 0.14, S, bucket, TX, TY, 0, 18);
// The load: a sheet of soil over the bucket floor. It keeps itself roughly level, and empties from the back towards the lip
const NX = 34, NZ = 64, X1 = 0.082, X2 = LIP - 0.004, ZE = BW / 2 - 0.018, inside = floorY + 0.012, lg = new THREE.PlaneGeometry(1, 1, NZ, NX), lp = lg.attributes.position, luv = lg.attributes.uv;
const load = add(lg, DIRT, bucket), LOADED = 150, bits = crumbs(LOADED, bucket), lumps = new Float32Array(lp.count);
for (let i = 0; i < lp.count; i++) { const x = X1 + (X2 - X1) * (0.5 - lp.getY(i)), z = -ZE * 2 * lp.getX(i); lp.setXYZ(i, x, inside, z); luv.setXY(i, x * 1.3, z * 1.3); lumps[i] = fbm(x * 9 + 5, z * 9 + 5) - 0.47; }
const bitAt = Array.from({ length: LOADED }, (_, i) => [X1 + 0.03 + (X2 - X1 - 0.05) * hash(i, 31), ZE * 0.96 * (2 * hash(i, 33) - 1), 0.005 + 0.016 * hash(i, 32) ** 3]);
const depth = (x, z, lump, fill, tiltBy, gone) => {
  const bow = 1 - Math.pow(Math.abs(z / ZE), 3), back = X1 + (X2 - X1 + 0.16) * gone - 0.16; // soil behind this line has gone
  let d = (0.15 + 0.075 * bow + 0.16 * lump - (x - 0.33) * Math.tan(tiltBy) * 0.72) * fill * (1 - 0.45 * gone);
  d = Math.min(d, (X2 - x) * (1.1 + 3 * gone) + 0.012 + 0.05 * gone); // slopes down to the lip
  if (gone > 0) { const u = Math.min(1, Math.max(0, (x - back + 0.25 * lump) / 0.16)); d *= u * u * (3 - 2 * u); }
  return Math.max(0, d); };
const setLoad = (fill, tiltBy, gone) => {
  load.visible = bits.visible = fill > 0.02 && gone < 0.999; if (!load.visible) return;
  for (let i = 0; i < lp.count; i++) { const d = depth(lp.getX(i), lp.getZ(i), lumps[i], fill, tiltBy, gone); lp.setY(i, inside - 0.005 + d); }
  lp.needsUpdate = true; lg.computeVertexNormals();
  bitAt.forEach(([x, z, size], i) => { const d = depth(x, z, 0, fill, tiltBy, gone); put(bits, i, x, inside + d, z, d > 0.02 ? size : 0); }); bits.instanceMatrix.needsUpdate = true;
};

// ---- Rams and hoses
const lift = [ram(0.036), ram(0.036)], tilt = ram(0.042);
for (const s of [-1, 1]) { ext(poly([[-0.58, 0.58], [-0.42, 0.58], [-0.43, 0.68], [-0.5, 0.7], [-0.57, 0.68]]), 0.05, P, root, s * (AZ - 0.02), 0.005); cyl(0.024, 0.1, S, root, -0.5, 0.635, s * AZ, 20);
  for (let i = 0; i < 3; i++) hose([V(-0.52, 0.76 + i * 0.05, s * 0.345), V(-0.62 - i * 0.012, 0.77 + i * 0.05, s * 0.36), V(-0.7 - i * 0.012, 0.95, s * (0.37 + i * 0.012)), V(-0.66, 1.17 + i * 0.022, s * (0.37 + i * 0.012)), V(-0.54, 1.22 + i * 0.022, s * (AZ + i * 0.01 - 0.01)), V(-0.44, 1.12, s * AZ)], 0.0115, root); }


if (worked) {
// ---- Soil
const PX = 2.12, TURN = rad(-44), HEAPX = 1.76, pile = heapOf({ parent: ground, x: PX, z: 0, seed: 3, count: 420, rx: 0.62, rz: 0.72, h: 0.46, grain: 0.62 });
const tipped = heapOf({ parent: ground, x: HEAPX * Math.cos(TURN), z: -HEAPX * Math.sin(TURN), seed: 14, count: 260, rx: 0.46, rz: 0.46, h: 0.32, grain: 0.62 });

// ---- The cycle, as eased moves over 0..1
const REACH = 0.62;
const drive = (t) => REACH * (ease(t, 0.0, 0.19) - ease(t, 0.29, 0.42));
const nudge = (t) => 0.42 * (ease(t, 0.5, 0.61) - ease(t, 0.725, 0.83)); // forward to tip, then back
const heading = (t) => TURN * (ease(t, 0.36, 0.53) - ease(t, 0.8, 0.96));
const raise = (t) => rad(8 * ease(t, 0.18, 0.29) + 50 * ease(t, 0.36, 0.58) - 58 * ease(t, 0.8, 0.98));
const pitch = (t) => rad(38 * ease(t, 0.15, 0.28) - 8 * ease(t, 0.4, 0.56) - 78 * ease(t, 0.62, 0.7) + 48 * ease(t, 0.75, 0.93));
// Bucket lip in the ground's coordinates
const lip = (t) => { const r = raise(t), p = pitch(t), c = Math.cos(r), s = Math.sin(r), x = AX + TIP[0] * c - TIP[1] * s + LIP * Math.cos(p) - floorY * Math.sin(p), y = AY + TIP[0] * s + TIP[1] * c + LIP * Math.sin(p) + floorY * Math.cos(p); return [x, y]; };
const REST = lip(0)[0];
let cutState = '';
const cutPile = (t) => {
  const reached = REST + REACH * ease(t, 0, 0.19) - PX, back = ease(t, 0.55, 0.985), state = reached.toFixed(3) + back.toFixed(3);
  if (state === cutState) return; cutState = state;
  if (reached < -0.75 || back === 1) return pile.shape(() => 9);
  pile.shape((x, z) => Math.max(0.0, (x - reached + 0.05 * (noise(z * 8, 3) - 0.5)) * 1.25) + Math.max(0, Math.abs(z) - 0.53) * 1.3 + 0.025 * noise(x * 14, z * 14) + 0.012 * noise(x * 40, z * 40) + 0.55 * back);
};
const grown0 = (t) => 0.72 + 0.2 * (ease(t, 0.665, 0.77) + (t < 0.6 ? 1 - ease(t, 0, 0.5) : 0));
const FALL = 380, falling = crumbs(FALL, ground);
const drops = Array.from({ length: FALL }, (_, i) => { const tip = i >= 30; return { s: tip ? 0.646 + 0.06 * hash(i, 41) : 0.27 + 0.12 * hash(i, 41), z: (hash(i, 42) - 0.5) * 1.0, back: -0.16 * hash(i, 43), vx: 0.3 * hash(i, 44), size: tip ? 0.005 + 0.028 * hash(i, 45) ** 2.6 : 0.004 + 0.006 * hash(i, 45), end: tip ? 0.12 : 0.01 }; });

const cam = new THREE.PerspectiveCamera(10.7, 4 / 3, 0.1, 100); cam.position.set(0.86, 4.05, 15.5); cam.lookAt(0.86, 0.77, 0);
// Engine, dust and crumbs rolling off the new heap
const smoke = exhaust(ground, SECONDS), HX2 = HEAPX * Math.cos(TURN), HZ2 = -HEAPX * Math.sin(TURN);
const billow = dust(ground, SECONDS, '#a98d6d', [...Array.from({ length: 28 }, (_, i) => [0.665 + 0.05 * hash(i, 81), HX2 + 0.4 * (hash(i, 82) - 0.5), 0.08 + 0.2 * hash(i, 83), HZ2 + 0.6 * (hash(i, 84) - 0.5), 0.34 + 0.25 * hash(i, 85), 0.36]), ...Array.from({ length: 12 }, (_, i) => [0.11 + 0.1 * hash(i, 86), PX - 0.5 + 0.3 * hash(i, 87), 0.06, 1.0 * (hash(i, 88) - 0.5), 0.26, 0.24])]);
const ROLL = 90, rolling = crumbs(ROLL, ground);
for (const s of [-1, 1]) prints(ground, -1.12, 1.35, s * TZ, 0.2, 0.072, 0.2);
function draw(t) {
  t = ((t % 1) + 1) % 1;
  const go = drive(t), h = heading(t), r = raise(t);
  const n = nudge(t); root.position.set(go + n * Math.cos(h), 0, -n * Math.sin(h)); root.rotation.y = h; arms.rotation.z = r; bucket.rotation.z = pitch(t) - r;
  // It noses down as it digs in, squats with the load, and rocks when it stops
  const laden = ease(t, 0.2, 0.3) - ease(t, 0.64, 0.71), sec = t * SECONDS; root.rotation.z = -0.012 * laden + 0.012 * (ease(t, 0.1, 0.17) - ease(t, 0.2, 0.28)) + 0.012 * jolt(t, 0.4, SECONDS, 8) - 0.014 * jolt(t, 0.6, SECONDS, 8) + 0.01 * jolt(t, 0.7, SECONDS, 9); root.position.y = 0.0009 * Math.sin(sec * 66);
  for (let i = 0; i < ROLL; i++) { const s0 = 0.67 + 0.05 * hash(i, 51), u = (t - s0) * SECONDS / (0.6 + 0.7 * hash(i, 52)), a = hash(i, 53) * 6.283, k = Math.min(1, Math.max(0, u)), q = 0.1 + (0.5 + 0.68 * hash(i, 54)) * (1 - (1 - k) ** 2), x = 0.46 * q * Math.cos(a), z = 0.46 * q * Math.sin(a), size = (0.004 + 0.014 * hash(i, 55) ** 3) * (u > 0 ? 1 - ease(t, 0.9, 1) : 0); put(rolling, i, HX2 + x * grown0(t), Math.max(0, tipped.height(x, z)) * grown0(t) + size * 0.5, HZ2 + z * grown0(t), size, q * 14); } rolling.instanceMatrix.needsUpdate = true;
  sides.forEach(({ lugs, sprocket, s }) => { const d = go + n + s * TZ * h; sprocket.rotation.z = -d / 0.13; lugs.forEach(([o, at0]) => { const [x, y, q] = onBelt(at0 - d); o.position.x = x + 0.012 * Math.sin(q); o.position.y = y - 0.012 * Math.cos(q); o.rotation.z = q; }); });
  setLoad(ease(t, 0.06, 0.25), Math.min(rad(34), Math.max(rad(-8), pitch(t))), ease(t, 0.632, 0.712));
  cutPile(t);
  const grown = 0.72 + 0.2 * (ease(t, 0.665, 0.77) + (t < 0.6 ? 1 - ease(t, 0, 0.5) : 0)); tipped.group.scale.set(grown, grown, grown);
  drops.forEach((d, i) => { const age = (t - d.s) * SECONDS; let size = 0, x = 0, y = 0, z = 0;
    if (age > 0 && age < 0.9) { const [lx, ly] = lip(d.s), a = heading(d.s), f = lx + nudge(d.s) + d.back + d.vx * age; y = ly + 0.03 - 4.4 * age * age; if (y > d.end) { size = d.size; x = drive(d.s) + f * Math.cos(a) + d.z * Math.sin(a); z = d.z * Math.cos(a) - f * Math.sin(a); } }
    put(falling, i, x, y, z, size, age * 5); }); falling.instanceMatrix.needsUpdate = true;
  scene.updateMatrixWorld(true); smoke(t, at(root, -0.57, 1.24, -0.21), 0.26 + 0.6 * (ease(t, 0.06, 0.14) - ease(t, 0.26, 0.34)) + 0.35 * (ease(t, 0.36, 0.44) - ease(t, 0.54, 0.62)), [-0.1, 0.42, 0]); billow(t);
  [-1, 1].forEach((s, i) => aim(lift[i], at(root, -0.5, 0.635, s * AZ), at(arms, 0.595, -0.275, s * AZ), 0.5));
  aim(tilt, at(arms, HX, HY), at(bucket, TX, TY), 0.46);
  shoot(cam);
}
real({ scene, frame: root, clean: true }); return { draw, root };
}
setLoad(0, 0, 0); scene.updateMatrixWorld(true);
[-1, 1].forEach((s, i) => aim(lift[i], at(root, -0.5, 0.635, s * AZ), at(arms, 0.595, -0.275, s * AZ), 0.5));
aim(tilt, at(arms, HX, HY), at(bucket, TX, TY), 0.46);
// How it works: the arms lift, and the bucket rolls back to carry and forward to tip. The bucket stays level as it rises
const moving = (() => {
  const low = (r, p) => AY + TIP[0] * Math.sin(r) + TIP[1] * Math.cos(r) + Math.min(LIP * Math.sin(p) + floorY * Math.cos(p), 0.1 * Math.sin(p) + floorY * Math.cos(p));
  const pose = ({ lift: u = 0, tip: k = 0 }) => { let r = rad(52 * u); const p = rad(-52 * k); while (low(r, p) < 0.015 && r < 1) r += 0.01; arms.rotation.z = r; bucket.rotation.z = p - r; root.updateWorldMatrix(true, true);
    [-1, 1].forEach((s, i) => aim(lift[i], at(root, -0.5, 0.635, s * AZ), at(arms, 0.595, -0.275, s * AZ), 0.5)); aim(tilt, at(arms, HX, HY), at(bucket, TX, TY), 0.46); };
  return { channels: ['lift', 'tip'], pose, work: [['Rolling the bucket back', { tip: -0.55 }, 1.6], ['Lifting the load', { lift: 1, tip: -0.3 }, 2.8], ['Tipping it out', { tip: 1 }, 1.8], ['Levelling the bucket', { tip: 0 }, 1.6], ['Lowering to the ground', { lift: 0 }, 2.6]] };
})();
return turntable({ scene, render, ground, keep: [root], moving, bright: 1.45 });
}
