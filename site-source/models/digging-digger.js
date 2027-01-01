// Live 3D excavator that digs on a loop. Same model as logo-3d/digger.js.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { real } from './real.js';

// Seconds for one scoop
export const SECONDS = 9;

export function createDigger(canvas, worked = false) {

const { scene, render, mat, muddy, Y, K, T, S, G, SEAT, DIRT, LAMP, AMBER, GLASS, V, add, poly, ext, plan, box, cyl, tube, hash, noise, crumbs, put, ram, aim, at, rad, ease, heapOf, floor, patch, exhaust, dust, prints, jolt } = createStage(canvas);

if (canvas.dataset.paint) Y.color.set(canvas.dataset.paint);
const digger = new THREE.Group(); scene.add(digger);

// ---- Tracks
const L = 1.0, R = 0.33, TW = 0.36, N = 46, per = 4 * L + 2 * Math.PI * R, pads = [];
const onTrack = (d, r) => {
  d = ((d % per) + per) % per;
  if (d < 2 * L) return [-L + d, r, 0];
  if ((d -= 2 * L) < Math.PI * R) { const a = d / R; return [L + r * Math.sin(a), r * Math.cos(a), -a]; }
  if ((d -= Math.PI * R) < 2 * L) return [L - d, -r, Math.PI];
  const a = (d - 2 * L) / R; return [-L - r * Math.sin(a), -r * Math.cos(a), Math.PI - a];
};
const wheels = [];
for (const s of [-1, 1]) {
  const t = new THREE.Group(); t.position.set(0, R + 0.05, s * 0.64); digger.add(t);
  const band = new THREE.Shape(), hole = new THREE.Path(), r2 = R - 0.055;
  band.absarc(L, 0, R, -Math.PI / 2, Math.PI / 2); band.absarc(-L, 0, R, Math.PI / 2, Math.PI * 1.5);
  hole.absarc(L, 0, r2, -Math.PI / 2, Math.PI / 2); hole.absarc(-L, 0, r2, Math.PI / 2, Math.PI * 1.5); band.holes.push(hole);
  ext(band, TW, T, t, 0, 0.008);
  for (let i = 0; i < N; i++) { const o = box(0.07, 0.045, TW + 0.01, T, t, 0, 0, 0, 0.008); pads.push([o, i]); }
  ext(poly([[-0.86, -0.14], [0.86, -0.14], [0.78, 0.13], [-0.7, 0.13]]), TW - 0.08, K, t);
  for (const x of [-L, L]) {
    const w = new THREE.Group(); w.position.x = x; t.add(w); wheels.push(w);
    cyl(0.245, TW - 0.06, G, w, 0, 0); cyl(0.185, 0.03, K, w, 0, 0, s * (TW / 2 - 0.025)); cyl(0.09, 0.05, Y, w, 0, 0, s * (TW / 2 - 0.01));
    for (let i = 0; i < 6; i++) cyl(0.016, 0.02, S, w, 0.135 * Math.cos(i * Math.PI / 3), 0.135 * Math.sin(i * Math.PI / 3), s * (TW / 2 - 0.005), 12);
  }
  for (const x of [-0.6, -0.2, 0.2, 0.6]) { cyl(0.085, TW - 0.04, G, t, x, -0.185); cyl(0.035, 0.03, K, t, x, -0.185, s * (TW / 2 - 0.01), 18); }
  cyl(0.05, TW - 0.06, G, t, 0.05, 0.21);
  // Drive sprocket teeth, and the tension cover on the track frame
  for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, o = box(0.05, 0.05, 0.1, G, wheels.at(-2), 0.255 * Math.cos(a), 0.255 * Math.sin(a), 0, 0.01); o.rotation.z = a; }
  box(0.26, 0.11, 0.012, G, t, 0.28, 0.0, s * (TW / 2 - 0.036), 0.004); for (const x of [0.18, 0.38]) cyl(0.012, 0.012, S, t, x, 0.0, s * (TW / 2 - 0.026), 6);
  box(0.42, 0.05, 0.012, T, t, -0.32, 0.03, s * (TW / 2 - 0.037), 0.004);
  if (worked) muddy(t, T, 0.54);
}
box(1.0, 0.2, 0.95, K, digger, 0, 0.46); cyl(0.42, 0.14, G, digger, 0, 0.63).rotation.x = 0;
// Dozer blade
for (const z of [-0.36, 0.36]) ext(poly([[0.4, 0.42], [1.62, 0.26], [1.62, 0.36], [0.4, 0.54]]), 0.07, K, digger, z);
ext(poly([[1.66, 0.06], [1.72, 0.05], [1.65, 0.3, 1.74, 0.56], [1.68, 0.57], [1.585, 0.3, 1.66, 0.06]]), 1.66, Y, digger, 0, 0.008);
box(0.05, 0.075, 1.68, G, digger, 1.695, 0.08);
for (let i = 0; i < 8; i++) cyl(0.014, 0.016, S, digger, 1.722, 0.085, -0.72 + i * 1.44 / 7, 6).rotation.set(0, 0, Math.PI / 2);
for (const z of [-0.36, 0.36]) ext(poly([[1.54, 0.12], [1.62, 0.1], [1.63, 0.5], [1.58, 0.46]]), 0.03, Y, digger, z, 0.005);
tube([V(0.7, 0.58), V(1.2, 0.48)], 0.05, K, digger); tube([V(1.18, 0.484), V(1.62, 0.396)], 0.024, S, digger);

// ---- Upper structure: turns on the tracks
const upper = new THREE.Group(); digger.add(upper);
const deck = new THREE.Shape(); deck.moveTo(0.78, -0.62); deck.lineTo(0.78, 0.62); deck.lineTo(-0.5, 0.7); deck.absarc(-0.5, 0, 0.78, Math.PI * 0.6, Math.PI * 1.4); deck.lineTo(-0.5, -0.7); deck.closePath();
plan(deck, 0.13, K, upper, 0.69);
const body = new THREE.Shape(); body.moveTo(0.74, -0.58); body.lineTo(0.74, 0.58); body.lineTo(-0.5, 0.69); body.absarc(-0.5, 0, 0.76, Math.PI * 0.6, Math.PI * 1.4); body.lineTo(-0.5, -0.69); body.closePath();
plan(body, 0.36, Y, upper, 0.82);
const hood = new THREE.Shape(); hood.moveTo(-0.52, -0.66); hood.lineTo(-0.52, 0.66); hood.absarc(-0.5, 0, 0.73, Math.PI * 0.6, Math.PI * 1.4); hood.closePath();
plan(hood, 0.5, Y, upper, 1.19, 0.035);
const rear = new THREE.Shape(); rear.absarc(-0.5, 0, 0.79, Math.PI * 0.68, Math.PI * 1.32); rear.closePath(); plan(rear, 0.24, K, upper, 0.86);
for (let i = 0; i < 6; i++) box(0.15, 0.022, 0.03, T, upper, -0.625, 1.32 + i * 0.05, 0.672, 0.004).rotation.y = -0.09;
box(0.012, 0.32, 0.02, T, upper, -0.42, 1.0, 0.676, 0.002).rotation.y = 0;
tube([V(-1.0, 1.62, -0.12), V(-1.0, 1.88, -0.12), V(-1.02, 1.95, -0.12), V(-1.1, 1.99, -0.12)], 0.036, G, upper);
// Side panels: seams, lock, warning label, lower vent and lifting eyes
const STICK = mat('#f6c200', 0.45, { clean: true }), REDL = mat('#c4121a', 0.15, { clean: true, clearcoat: 1 }), PLATE = mat('#c9ced2', 0.35, { clean: true, metalness: 0.7 });
const side = (x, y, w, h, m, d = 0.012, b = 0.003) => { const o = box(w, h, d, m, upper, x, y, 0.584 + (0.74 - x) * 0.0887 + d / 2 - 0.004, b); o.rotation.y = 0.0885; return o; };
side(0.5, 1.0, 0.01, 0.32, T); side(0.04, 0.845, 0.9, 0.01, T); side(-0.36, 1.1, 0.055, 0.034, K, 0.022); side(0.44, 1.1, 0.055, 0.034, K, 0.022);
side(0.62, 1.04, 0.09, 0.09, STICK); { const o = side(0.62, 1.035, 0.045, 0.045, T, 0.016, 0.002); o.rotation.z = Math.PI / 4; }
for (let i = 0; i < 7; i++) side(-0.17 + i * 0.045, 0.94, 0.022, 0.1, T, 0.014, 0.004);
side(0.3, 0.9, 0.13, 0.05, PLATE, 0.01, 0.002);
for (const [x, y] of [[-0.45, 0.86], [0.7, 0.86]]) { const o = cyl(0.014, 0.02, S, upper, x, y, 0.59 + (0.74 - x) * 0.0887, 6); o.rotation.set(Math.PI / 2, 0, 0); }
for (const z of [-0.5, 0.5]) { const o = box(0.03, 0.06, 0.16, REDL, upper, -0.5 - Math.sqrt(0.762 ** 2 - z * z), 1.135, z, 0.008); o.rotation.y = Math.asin(z / 0.762); }
for (const x of [-0.95, -0.66]) { const o = add(new THREE.TorusGeometry(0.035, 0.011, 10, 24), S, upper, x, 1.715, 0.2); o.rotation.y = 0.5; }
// ---- Cab
const cab = new THREE.Group(); cab.position.set(0, 1.18, 0); upper.add(cab);
const outer = [[-0.5, 0], [0.62, 0], [0.66, 0.5], [0.5, 1.36], [-0.44, 1.36]], hw = 0.52;
for (const z of [-hw, hw]) {
  const f = poly(outer);
  f.holes.push(poly([[0.1, 0.1], [0.55, 0.1], [0.585, 0.5], [0.44, 1.27], [0.1, 1.27]]), poly([[-0.41, 0.42], [0.03, 0.42], [0.03, 1.27], [-0.37, 1.27]]));
  ext(f, 0.06, K, cab, z, 0.01);
  ext(poly([[0.08, 0.08], [0.57, 0.08], [0.6, 0.5], [0.46, 1.29], [0.08, 1.29]]), 0.012, GLASS, cab, z, 0); ext(poly([[-0.43, 0.4], [0.05, 0.4], [0.05, 1.29], [-0.39, 1.29]]), 0.012, GLASS, cab, z, 0);
  ext(poly([[-0.49, 0.02], [0.05, 0.02], [0.05, 0.34], [-0.475, 0.34]]), 0.02, Y, cab, z * 1.065, 0.006);
}
box(0.025, 0.2, 0.03, S, cab, 0.13, 0.55, hw + 0.05, 0.006);
const bar = (x1, y1, x2, y2, w, m, z = 0, d = 2 * hw) => { const len = Math.hypot(x2 - x1, y2 - y1), o = box(len, w, d, m, cab, (x1 + x2) / 2, (y1 + y2) / 2, z, 0.008); o.rotation.z = Math.atan2(y2 - y1, x2 - x1); return o; };
bar(0.61, 0.0, 0.645, 0.46, 0.05, K); bar(0.655, 0.5, 0.505, 1.32, 0.012, GLASS, 0, 2 * hw - 0.06); bar(0.65, 0.46, 0.65, 0.52, 0.05, K); bar(-0.47, 0.0, -0.45, 0.42, 0.05, K); bar(-0.45, 0.42, -0.41, 1.32, 0.012, GLASS, 0, 2 * hw - 0.06);
ext(poly([[-0.52, 1.35], [0.58, 1.35], [0.62, 1.4], [0.5, 1.46], [-0.46, 1.46]]), 1.2, Y, cab, 0, 0.02);
cyl(0.055, 0.03, K, cab, -0.3, 1.475).rotation.x = 0; const BEACON = AMBER.clone(); BEACON.toneMapped = false; BEACON.color.set('#d94f00'); BEACON.emissive.set('#ff8a00'); cyl(0.045, 0.1, BEACON, cab, -0.3, 1.54).rotation.x = 0;
for (const z of [-0.38, 0.38]) { box(0.08, 0.09, 0.15, K, cab, 0.6, 1.5, z); box(0.012, 0.065, 0.12, LAMP, cab, 0.645, 1.5, z, 0.003); }
box(0.4, 0.12, 0.46, SEAT, cab, -0.14, 0.3); box(0.12, 0.56, 0.44, SEAT, cab, -0.32, 0.6).rotation.z = 0.12; box(0.09, 0.16, 0.26, SEAT, cab, -0.37, 0.96); box(0.34, 0.24, 0.42, K, cab, -0.14, 0.14);
for (const z of [-0.3, 0.3]) { box(0.36, 0.05, 0.1, SEAT, cab, 0.02, 0.48, z); cyl(0.013, 0.2, K, cab, 0.2, 0.58, z).rotation.x = 0; cyl(0.026, 0.06, SEAT, cab, 0.2, 0.69, z).rotation.x = 0; }
tube([V(0.62, 0.95, hw + 0.03), V(0.74, 1.0, hw + 0.14), V(0.74, 1.08, hw + 0.16)], 0.01, K, cab); box(0.03, 0.2, 0.13, K, cab, 0.74, 1.1, hw + 0.17);

// Grab rail, wiper, roof ribs, door hinges and beacon dome
tube([V(0.6, 0.1, hw + 0.03), V(0.605, 0.12, hw + 0.075), V(0.62, 0.2, hw + 0.085), V(0.64, 0.4, hw + 0.085), V(0.643, 0.47, hw + 0.075), V(0.64, 0.49, hw + 0.03)], 0.013, S, cab);
tube([V(0.67, 0.5, 0.16), V(0.65, 0.68, 0.06), V(0.585, 1.02, -0.12)], 0.008, T, cab); { const o = box(0.4, 0.016, 0.02, T, cab, 0.592, 0.98, -0.12, 0.004); o.rotation.z = 1.75; }
for (const z of [-0.36, -0.12, 0.12, 0.36]) box(0.72, 0.018, 0.09, Y, cab, 0.02, 1.462, z, 0.008);
for (const y of [0.24, 1.1]) box(0.05, 0.07, 0.03, K, cab, 0.52, y, hw + 0.04, 0.008);
add(new THREE.SphereGeometry(0.045, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), BEACON, cab, -0.3, 1.59);
// Beacon glow: one flash a second, well under the three a second that can harm people with photosensitive epilepsy
const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, a] of [[0, 1], [0.12, 0.95], [0.26, 0.6], [0.5, 0.22], [0.75, 0.06], [1, 0]]) g.addColorStop(at, `rgba(255,128,0,${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const o = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })); o.position.set(-0.3, 1.56, 0); o.scale.setScalar(0.85); o.userData.shade = true; cab.add(o); return o; })();
const flash = (t) => { const p = (t * SECONDS) % 1, on = p < 0.12 ? p / 0.12 : Math.max(0, 1 - (p - 0.12) / 0.42) ** 1.6; BEACON.emissiveIntensity = 0.9 * on; glow.material.opacity = on; };
box(0.07, 0.05, 0.3, SEAT, cab, 0.33, 0.62, 0, 0.012).rotation.z = 0.5; box(0.09, 0.5, 0.2, K, cab, 0.42, 0.33, 0, 0.012); // monitor and console

// Smaller fittings: filler cap, tread plate, second mirror, aerial, slew ring bolts, boom light and tie-down rings
cyl(0.05, 0.035, K, upper, -0.62, 1.71, 0.42, 24).rotation.x = 0; cyl(0.03, 0.05, S, upper, -0.62, 1.715, 0.42, 6).rotation.x = 0;
for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const o = box(0.05, 0.006, 0.014, S, upper, 0.68 - j * 0.045, 1.183, 0.3 - i * 0.05 + 0.2, 0.001); o.rotation.y = i % 2 ? 0.7 : -0.7; }
tube([V(0.62, 0.95, -hw - 0.03), V(0.72, 1.0, -hw - 0.12), V(0.73, 1.08, -hw - 0.14)], 0.01, K, cab); box(0.03, 0.18, 0.12, K, cab, 0.73, 1.1, -hw - 0.15); box(0.004, 0.16, 0.1, S, cab, 0.713, 1.1, hw + 0.17, 0.001);
const aerial = new THREE.Group(); aerial.position.set(-0.42, 1.46, -0.42); cab.add(aerial); cyl(0.012, 0.04, K, aerial, 0, 0.02).rotation.x = 0; cyl(0.0035, 0.5, T, aerial, 0, 0.28, 0, 8).rotation.x = 0;
for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; cyl(0.014, 0.03, S, digger, 0.385 * Math.cos(a), 0.705, 0.385 * Math.sin(a), 6).rotation.x = 0; }
for (const s of [-1, 1]) for (const x of [-0.78, 0.74]) { const o = add(new THREE.TorusGeometry(0.03, 0.009, 8, 20), S, digger, x, 0.4, s * 0.835); o.rotation.y = 0.3; }
// Mud caught on the track frames
{ const mud = crumbs(90, digger); mud.userData.shade = false; for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1; put(mud, i, -0.95 + 1.9 * hash(i, 71), 0.13 + 0.05 * hash(i, 72), s * (0.7 + 0.12 * hash(i, 73)), 0.008 + 0.02 * hash(i, 74) ** 2); } }

// ---- Boom swing bracket and arm
const FX = 1.0, FY = 0.98;
for (const z of [-0.19, 0.19]) ext(poly([[0.7, 0.66], [1.06, 0.62], [1.12, 0.72], [1.09, 1.04], [1.0, 1.08], [0.9, 1.02], [0.7, 0.96]]), 0.05, K, upper, z);
cyl(0.09, 0.42, K, upper, 0.84, 0.82).rotation.x = 0;
const B = 2.0, D = 1.15;
const boom = new THREE.Group(); boom.position.set(FX, FY, 0); upper.add(boom);
ext(poly([[-0.07, -0.06], [0.05, -0.08], [0.45, 0.16, 0.86, 0.3], [1.0, 0.31], [1.5, 0.16, B + 0.02, -0.08], [B + 0.09, 0], [B + 0.02, 0.085], [1.5, 0.42, 1.06, 0.6], [0.84, 0.6], [0.3, 0.42, -0.07, 0.07]]), 0.24, Y, boom, 0, 0.012);
for (const z of [-0.135, 0.135]) { ext(poly([[0.82, 0.54], [1.06, 0.54], [0.99, 0.72], [0.9, 0.72]]), 0.03, Y, boom, z * 0.7, 0.006); ext(poly([[0.72, 0.28], [1.0, 0.33], [0.9, 0.14], [0.82, 0.12]]), 0.03, Y, boom, z * 0.75, 0.006); }
for (const [x, y, w] of [[0, 0, 0.46], [B, 0, 0.36], [0.945, 0.67, 0.27], [0.86, 0.19, 0.28]]) { cyl(0.05, w, K, boom, x, y); cyl(0.028, w + 0.02, S, boom, x, y, 0, 20); }
for (const z of [-0.05, 0, 0.05]) tube([V(0.02, 0.12, z), V(0.4, 0.5, z), V(0.9, 0.645, z), V(1.3, 0.56, z), V(1.85, 0.2, z)], 0.014, T, boom);
// Hose clamps and labels on the boom
for (const [x, y, q] of [[0.42, 0.515, 0.62], [1.3, 0.56, -0.32], [1.66, 0.36, -0.56]]) box(0.045, 0.03, 0.15, G, boom, x, y, 0, 0.006).rotation.z = q;
for (const s of [-1, 1]) { const o = box(0.13, 0.055, 0.006, STICK, boom, 1.36, 0.36, s * 0.122, 0.001); o.rotation.z = -0.3; }
box(0.1, 0.08, 0.1, K, boom, 1.02, 0.12, 0.15, 0.01); { const o = box(0.012, 0.055, 0.075, LAMP, boom, 1.075, 0.11, 0.15, 0.003); o.rotation.z = -0.2; } // light under the boom
for (const [x, y] of [[0.03, 0.075], [1.93, 0.075], [0.93, 0.735]]) cyl(0.009, 0.03, S, boom, x, y, 0.06, 8).rotation.x = 0; // grease points
const dip = new THREE.Group(); dip.position.x = B; boom.add(dip);
ext(poly([[-0.36, 0.05], [-0.1, -0.09], [0.04, -0.09], [D, -0.06], [D + 0.06, 0], [D, 0.06], [0.12, 0.17], [-0.34, 0.15]]), 0.17, Y, dip, 0, 0.012);
for (const [x, y, w] of [[-0.31, 0.1, 0.24], [0.16, 0.21, 0.24], [D - 0.22, 0, 0.26]]) { cyl(0.042, w, K, dip, x, y); cyl(0.022, w + 0.02, S, dip, x, y, 0, 18); }
for (const z of [-0.045, 0.045]) tube([V(-0.2, 0.08, z), V(-0.16, 0.2, z), V(-0.04, 0.245, z), V(0.13, 0.23, z)], 0.012, T, dip);
for (const z of [-0.07, 0.07]) ext(poly([[0.08, 0.12], [0.24, 0.12], [0.2, 0.26], [0.12, 0.26]]), 0.025, Y, dip, z, 0.005);

// ---- Bucket: pin at the origin, mouth opening up when curled
const bucket = new THREE.Group(); bucket.position.x = D; dip.add(bucket);
const W = 0.74, prof = [[0.09, 0.05], [0.13, -0.12], [0.12, -0.42, -0.12, -0.52], [-0.4, -0.58, -0.66, -0.3]];
const wall = poly([...prof, [-0.63, -0.27], [-0.4, -0.52, -0.13, -0.47], [0.075, -0.38, 0.085, -0.12], [0.05, 0.05]]);
ext(wall, W, K, bucket, 0, 0.006);
for (const s of [-1, 1]) ext(poly([...prof, [-0.3, -0.13, 0.02, 0.0]]), 0.035, K, bucket, s * (W / 2 - 0.018), 0.006);
box(0.12, 0.05, W + 0.02, G, bucket, -0.655, -0.285, 0).rotation.z = 2.4;
for (const z of [-0.3, -0.1, 0.1, 0.3]) { const o = ext(poly([[0, -0.035], [0.2, -0.008], [0.2, 0.008], [0, 0.035]]), 0.07, S, bucket, z, 0.004); o.position.set(-0.66, -0.29, z); o.rotation.z = 2.35; }
for (const z of [-0.3, -0.1, 0.1, 0.3]) { const o = box(0.12, 0.07, 0.095, G, bucket, -0.655, -0.285, z, 0.01); o.rotation.z = 2.35; }
for (const s of [-1, 1]) { const o = box(0.5, 0.07, 0.022, G, bucket, -0.4, -0.185, s * (W / 2 + 0.008), 0.006); o.rotation.z = 0.36; for (const k of [-0.16, 0, 0.16]) cyl(0.014, 0.03, S, bucket, -0.4 + k * 0.936, -0.185 + k * 0.352, s * (W / 2 + 0.014), 6); }
for (const z of [-0.1, 0.1]) ext(poly([[-0.07, 0.03], [0.0, 0.08], [0.2, 0.06], [0.26, -0.02], [0.14, -0.16], [0.03, -0.1]]), 0.04, K, bucket, z);
cyl(0.04, 0.27, S, bucket, 0, 0, 0, 20); cyl(0.036, 0.27, S, bucket, 0.19, 0.0, 0, 20);
// Soil heap
const dg = new THREE.SphereGeometry(1, 72, 40, 0, Math.PI * 2, 0, Math.PI / 1.7), dp = dg.attributes.position;
for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), y = dp.getY(i), z = dp.getZ(i), n = 1 + 0.06 * Math.sin(x * 11 + z * 7) + 0.05 * Math.sin(z * 17 + y * 9) + 0.035 * Math.sin(x * 29 - z * 23); dp.setXYZ(i, x * n * 0.3, y * n * 0.2, z * n * 0.325); }
dg.computeVertexNormals(); const heap = add(dg, DIRT, bucket, -0.27, -0.24); heap.rotation.z = 0.42;
for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.24 * Math.sqrt(i / 26); const o = add(new THREE.DodecahedronGeometry(0.01 + 0.02 * ((i * 7) % 5) / 5), DIRT, heap, r * Math.cos(a), 0.19 * Math.sqrt(Math.max(0, 1 - (r / 0.31) ** 2)), r * Math.sin(a) * 1.05); o.rotation.set(i, i * 2, 0); }

// ---- Rams and links, re-aimed every pose
const boomRam = ram(0.062), dipRam = ram(0.055), bucketRam = ram(0.045), links = [ram(0.025), ram(0.025), ram(0.025), ram(0.025)];

const PX = 3.3, SWING = rad(-36), RX = 0.84;
const makeHeap = (x, z, seed, count) => heapOf({ parent: digger, x, z, seed, count, rx: RX, rz: 0.76, h: 0.54 });

// ---- Digging cycle. Each key: time, bucket pin x and y, bucket angle, bucket fill
const KEYS = [[0, 3.55, 1.5, 92, 0], [0.09, 3.55, 0.98, 86, 0], [0.24, 3.08, 0.8, 44, 0.75], [0.33, 3.06, 1.08, 4, 1], [0.44, 3.12, 1.8, -5, 1], [0.58, 3.4, 1.95, 2, 1], [0.7, 3.56, 1.92, 106, 0.1], [0.77, 3.56, 1.88, 112, 0], [0.9, 3.5, 1.85, 98, 0]];
const turn = (t) => SWING * (ease(t, 0.36, 0.6) - ease(t, 0.76, 0.98));
// Smooth curve through the keys, looping
const curve = (t, k) => { const n = KEYS.length; let i = n - 1; while (KEYS[i][0] > t) i--; const get = (j) => { const w = Math.floor(j / n), q = KEYS[j - w * n]; return [q[0] + w, q[k]]; };
  const [t0, p0] = get(i - 1), [t1, p1] = get(i), [t2, p2] = get(i + 1), [t3, p3] = get(i + 2), h = t2 - t1, u = (t - t1) / h, m1 = (p2 - p0) / (t2 - t0) * h, m2 = (p3 - p1) / (t3 - t1) * h;
  return (2 * u ** 3 - 3 * u * u + 1) * p1 + (u ** 3 - 2 * u * u + u) * m1 + (3 * u * u - 2 * u ** 3) * p2 + (u ** 3 - u * u) * m2; };
const cam = new THREE.PerspectiveCamera(17.1, 4 / 3, 0.1, 100);
cam.position.set(1.22, 4.15, 15.5); cam.lookAt(1.22, 0.95, 0);
floor(); for (const s of [-1, 1]) patch(digger, 0, -0.002, s * 0.64, 2.9, 0.72, 0.62, 0.55); patch(digger, 0, -0.003, 0, 3.4, 2.4, 0.34, 0.3);
digger.rotation.y = rad(-30); pads.forEach(([o, i]) => { const [x, y, q] = onTrack(i * per / N, R + 0.018); o.position.set(x, y, 0); o.rotation.z = q; });
const pile = makeHeap(PX, 0, 0, 420), tipped = makeHeap(3.2 * Math.cos(SWING), -3.2 * Math.sin(SWING), 11, 300);
// Where the bucket teeth are at time t
const teeth = (t) => { const a = rad(curve(t, 3)); return [curve(t, 1) - 0.78 * Math.cos(a) + 0.42 * Math.sin(a), curve(t, 2) - 0.78 * Math.sin(a) - 0.42 * Math.cos(a)]; };
// The floor they leave behind, sampled along x from the far side of the pile to the near side
const DIG0 = 0.06, DIG1 = 0.3, path = Array.from({ length: 60 }, (_, i) => teeth(DIG0 + (DIG1 - DIG0) * i / 59));
const floorAt = (x, upTo) => { let y = 9; for (let i = 1; i < path.length && i / 59 <= upTo; i++) { const [x1, y1] = path[i - 1], [x2, y2] = path[i]; if ((x >= x2 && x <= x1) || (x >= x1 && x <= x2)) y = Math.min(y, y1 + (y2 - y1) * (x - x1) / ((x2 - x1) || 1)); } return y; };
let cutState = '';
const cutPile = (t) => {
  const dug = Math.min(1, Math.max(0, (t - DIG0) / (DIG1 - DIG0))), refill = ease(t, 0.55, 0.985), state = dug.toFixed(3) + refill.toFixed(3);
  if (state === cutState) return; cutState = state;
  if (dug === 0 || refill === 1) return pile.shape(() => 9);
  const N = 120, X0 = -1, STEP = 2 / N, line = new Float32Array(N + 2);
  for (let i = 0; i < N + 2; i++) line[i] = floorAt(PX + X0 + i * STEP, dug);
  // Ragged slopes at the ends and sides rather than a clean box
  for (let i = 1; i < N + 2; i++) line[i] = Math.min(line[i], line[i - 1] + STEP * 1.5); for (let i = N; i >= 0; i--) line[i] = Math.min(line[i], line[i + 1] + STEP * 1.5);
  pile.shape((x, z) => { const u = Math.min(N, Math.max(0, (x - X0) / STEP)), i = Math.floor(u), y = line[i] + (line[i + 1] - line[i]) * (u - i); if (y > 2) return 9;
    return Math.max(0.03, y) + Math.max(0, Math.abs(z - 0.08) - 0.36) * 1.3 + 0.07 * (noise(x * 9, z * 9) - 0.4) + 0.03 * noise(x * 27, z * 27) + 0.62 * refill; });
};
// Loose soil in the air: most when the bucket tips, a little dribbling off as it lifts
const FALL = 170, falling = crumbs(FALL, digger);
const drops = Array.from({ length: FALL }, (_, i) => { const tip = i >= 30; return { s: tip ? 0.625 + 0.085 * hash(i, 21) : 0.29 + 0.13 * hash(i, 21), z: (hash(i, 22) - 0.5) * 0.66, back: (hash(i, 23) - 0.5) * 0.22, vx: -0.35 * hash(i, 24), size: tip ? 0.008 + 0.036 * hash(i, 25) ** 3 : 0.006 + 0.01 * hash(i, 25), end: tip ? 0.3 : 0.05 }; });
// Engine, dust and the crumbs that roll down the new heap
const smoke = exhaust(digger, SECONDS), TX = 3.2 * Math.cos(SWING), TZ = -3.2 * Math.sin(SWING);
const billow = dust(digger, SECONDS, '#a98d6d', [...Array.from({ length: 26 }, (_, i) => [0.655 + 0.07 * hash(i, 81), TX + 0.5 * (hash(i, 82) - 0.5), 0.12 + 0.25 * hash(i, 83), TZ + 0.5 * (hash(i, 84) - 0.5), 0.5 + 0.35 * hash(i, 85), 0.34]), ...Array.from({ length: 10 }, (_, i) => [0.1 + 0.14 * hash(i, 86), PX - 0.3 + 0.5 * hash(i, 87), 0.3, 0.4 * (hash(i, 88) - 0.5), 0.34, 0.2])]);
const ROLL = 90, rolling = crumbs(ROLL, digger); rolling.userData.shade = true;
for (const s of [-1, 1]) prints(digger, -1.95, -0.4, s * 0.64, 0.38, 0.137, 0.34);
function draw(t) {
  t = ((t % 1) + 1) % 1;
  // Work back from where the bucket pin should be to the two arm angles
  const dx = curve(t, 1) - FX, dy = curve(t, 2) - FY, len = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + Math.acos((B * B + len * len - D * D) / (2 * B * len));
  const d = Math.atan2(dy - B * Math.sin(a), dx - B * Math.cos(a));
  upper.rotation.y = turn(t); boom.rotation.z = a; dip.rotation.z = d - a; bucket.rotation.z = rad(curve(t, 3)) - d;
  const fill = Math.min(1, Math.max(0, curve(t, 4))); heap.visible = fill > 0.04; heap.scale.set(0.55 + 0.45 * fill, Math.max(0.05, fill), 0.7 + 0.3 * fill);
  cutPile(t); flash(t);
  const grown = 0.6 + 0.14 * (ease(t, 0.65, 0.78) + (t < 0.6 ? 1 - ease(t, 0, 0.5) : 0)); tipped.group.scale.set(grown, grown * 0.95, grown);
  // The body leans as it pulls, rocks when the swing stops, and trembles with the engine
  const pull = ease(t, 0.1, 0.2) - ease(t, 0.3, 0.4), sec = t * SECONDS; upper.rotation.z = -0.011 * pull - 0.007 * jolt(t, 0.4, SECONDS); upper.rotation.x = 0.009 * jolt(t, 0.585, SECONDS, 7) - 0.009 * jolt(t, 0.965, SECONDS, 7); upper.position.y = 0.0016 * Math.sin(sec * 62);
  aerial.rotation.x = 0.16 * jolt(t, 0.585, SECONDS, 13, 1.6) - 0.16 * jolt(t, 0.965, SECONDS, 13, 1.6) + 0.012 * Math.sin(sec * 31);
  for (let i = 0; i < ROLL; i++) { const s = 0.665 + 0.07 * hash(i, 51), u = (t - s) * SECONDS / (0.7 + 0.7 * hash(i, 52)), a = hash(i, 53) * 6.283, k = Math.min(1, Math.max(0, u)), q = 0.1 + (0.45 + 0.62 * hash(i, 54)) * (1 - (1 - k) ** 2), x = q * RX * Math.cos(a), z = q * 0.76 * Math.sin(a), size = (0.007 + 0.02 * hash(i, 55) ** 3) * (u > 0 ? 1 - ease(t, 0.9, 1) : 0); put(rolling, i, TX + x * grown, Math.max(0, tipped.height(x, z)) * grown * 0.95 + size * 0.5, TZ + z * grown, size, q * 14); } rolling.instanceMatrix.needsUpdate = true;
  scene.updateMatrixWorld(true); smoke(t, at(upper, -1.13, 2.0, -0.12), 0.3 + 0.55 * pull + 0.3 * (ease(t, 0.36, 0.44) - ease(t, 0.52, 0.6))); billow(t);
  drops.forEach((d, i) => { const age = (t - d.s) * SECONDS; let size = 0, x = 0, y = 0, z = 0;
    if (age > 0 && age < 0.8) { const [tx, ty] = teeth(d.s), h = turn(d.s), fx = tx + d.back + 0.1 + d.vx * age; y = ty + 0.06 - 4.2 * age * age; if (y > d.end) { size = d.size; x = fx * Math.cos(h) + d.z * Math.sin(h); z = d.z * Math.cos(h) - fx * Math.sin(h); } }
    put(falling, i, x, y, z, size, age * 5); }); falling.instanceMatrix.needsUpdate = true;
  aim(boomRam, at(upper, 1.09, 0.7), at(boom, 0.86, 0.19), 0.52);
  aim(dipRam, at(boom, 0.945, 0.67), at(dip, -0.31, 0.1), 0.6);
  const ear = dip.worldToLocal(at(bucket, 0.19, 0)), piv = V(D - 0.22, 0), gap = ear.clone().sub(piv), half = gap.length() / 2, n = V(-gap.y, gap.x).normalize(); if (n.y < 0) n.negate();
  const pin = ear.clone().add(piv).multiplyScalar(0.5).add(n.multiplyScalar(Math.sqrt(Math.max(0.0004, 0.0441 - half * half))));
  aim(bucketRam, at(dip, 0.16, 0.21), at(dip, pin.x, pin.y), 0.42);
  [-0.11, 0.11].forEach((z, i) => { const p = at(dip, pin.x, pin.y, z); const a0 = at(dip, piv.x, piv.y, z), a1 = at(dip, ear.x, ear.y, z); aim(links[i], a0, p, a0.distanceTo(p)); aim(links[i + 2], a1, p, a1.distanceTo(p)); });
  render(cam);
}
if (worked) real({ scene, frame: digger, parts: digger.children.filter((o) => ![pile.group, tipped.group, falling].includes(o)) });
return { draw };
}
