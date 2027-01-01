// Live 3D Titan 504 tractor with a flail mower, modelled from the yard photos. 1 unit = 1 metre.
// x is forward, y is up, +z is the tractor's right side. It drives on the spot while the field moves under it.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { real } from './real.js';
import { outdoors } from './sky.js';
import { details, words } from './labels.js';

// Seconds to cover one length of the field
export const SECONDS = 9;

export function createTractor(canvas, worked = false) {
const { scene, sun, render, mat, muddy, S, G, SEAT, DIRT, LAMP, AMBER, V, add, poly, ext, plan, box, cyl, tube, hash, fbm, at, rad, exhaust, dust } = createStage(canvas);
sun.position.set(3.5, 7.5, 5); sun.shadow.normalBias = 0.01;
const P = mat('#0a9c2c', 0.3, { clearcoat: 0.8, clearcoatRoughness: 0.14 }), PD = mat('#078a20', 0.3, { clearcoat: 0.8, clearcoatRoughness: 0.14, side: THREE.DoubleSide }), K = mat('#1d2125', 0.5), GLOSS = mat('#121518', 0.22, { clearcoat: 0.7, side: THREE.DoubleSide }),
  RUB = mat('#23262a', 0.92), WHITE = mat('#eef1f2', 0.35, { side: THREE.DoubleSide }), IRON = mat('#3a4046', 0.55, { metalness: 0.35 }), RED = mat('#d0131b', 0.32, { clearcoat: 0.6, clearcoatRoughness: 0.2 }), YEL = mat('#f5a800', 0.38), DARK = mat('#0c0e10', 0.9);

const shoot = worked ? outdoors({ render, scene, size: 2.4, mid: [0, 1, 0], skip: () => ground.children.filter((o) => o !== root && o !== flail) }) : render;
const ground = new THREE.Group(); scene.add(ground); ground.rotation.y = rad(-31);
const root = new THREE.Group(); ground.add(root);

// ---- Wheels: turned tyre, angled agricultural lugs wrapped round the tread, dished rim
const lathe = (pts, m, p) => { const o = add(new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 72), m, p); o.rotation.x = Math.PI / 2; return o; };
const wheel = (R, W, rimR, lugs, parent, x, y, z, side, rear) => {
  const hub = new THREE.Group(); hub.position.set(x, y, z); parent.add(hub);
  const g = new THREE.Group(); hub.add(g); const h = W / 2, T = R - 0.045;
  lathe([[rimR, -h * 0.72], [rimR + 0.03, -h * 0.9], [(rimR + T) / 2, -h], [T - 0.04, -h * 0.97], [T - 0.008, -h * 0.8], [T, -h * 0.4], [T, h * 0.4], [T - 0.008, h * 0.8], [T - 0.04, h * 0.97], [(rimR + T) / 2, h], [rimR + 0.03, h * 0.9], [rimR, h * 0.72]], RUB, g);
  // One lug: a bar bent to the tyre, slanting back from the middle
  const lug = (k) => { const b = new THREE.BoxGeometry(1, 1, 1, 4, 1, 10), q = b.attributes.position, run = R * (rear ? 0.27 : 0.25), thick = R * 0.062;
    for (let i = 0; i < q.count; i++) { const u = q.getZ(i) + 0.5, top = q.getY(i) > 0, zz = k * (-0.03 * W + u * (h + 0.035 * W)), wide = thick * (top ? 0.8 : 1.35) * (1 + 0.35 * u), a = (q.getX(i) * wide + run * Math.pow(u, 1.15)) / R, edge = Math.pow(Math.max(0, (Math.abs(zz) / h - 0.72) / 0.32), 2) * 0.05, r = (top ? R : R - 0.07) - edge;
      q.setXYZ(i, r * Math.cos(a), r * Math.sin(a), zz); }
    if (k < 0) { const ix = b.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; } // keep faces outward on the mirrored half
    b.computeVertexNormals(); return b; };
  for (const k of [-1, 1]) { const o = new THREE.InstancedMesh(lug(k), RUB, lugs), m = new THREE.Matrix4(); for (let i = 0; i < lugs; i++) o.setMatrixAt(i, m.makeRotationZ((i + (k > 0 ? 0.5 : 0)) * 2 * Math.PI / lugs)); o.castShadow = o.receiveShadow = true; g.add(o); }
  const s = side; // outward direction
  lathe([[rimR + 0.018, s * h * 0.8], [rimR + 0.018, s * h * 0.7], [rimR - 0.015, s * h * 0.66], [rimR - 0.03, s * h * 0.35], [rimR - 0.045, s * h * 0.3], [rimR - 0.045, -s * h * 0.6]], WHITE, g);
  if (rear) {
    lathe([[rimR - 0.04, s * h * 0.12], [rimR - 0.075, s * h * 0.16], [rimR * 0.55, s * h * 0.36], [rimR * 0.42, s * h * 0.36], [rimR * 0.3, s * h * 0.12], [0.001, s * h * 0.12]], GLOSS, g);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6, r = rimR - 0.075; box(0.09, 0.05, 0.05, WHITE, g, r * Math.cos(a), r * Math.sin(a), s * h * 0.24, 0.006).rotation.z = a; }
  } else lathe([[rimR - 0.04, s * h * 0.2], [rimR - 0.07, s * h * 0.25], [rimR * 0.62, s * h * 0.42], [rimR * 0.3, s * h * 0.42], [rimR * 0.28, s * h * 0.3], [0.001, s * h * 0.3]], WHITE, g);
  const bolt = rear ? rimR * 0.36 : rimR * 0.46, n = rear ? 8 : 6, bz = s * h * (rear ? 0.36 : 0.44);
  for (let i = 0; i < n; i++) cyl(rear ? 0.013 : 0.014, 0.035, rear ? S : G, g, bolt * Math.cos(i * 2 * Math.PI / n), bolt * Math.sin(i * 2 * Math.PI / n), bz, 6);
  cyl(rear ? 0.07 : 0.05, 0.07, K, g, 0, 0, s * h * 0.34); cyl(rear ? 0.04 : 0.028, 0.1, IRON, g, 0, 0, s * h * 0.36);
  return { hub, g, R };
};
const RX = -0.84, FX = 0.98, RR = 0.62, FR = 0.41;
const wheels = [-1, 1].flatMap((s) => [wheel(RR, 0.32, 0.36, 20, root, RX, RR, s * 0.6, s, true), wheel(FR, 0.23, 0.235, 17, root, FX, FR, s * 0.58, s, false)]);
if (worked) wheels.forEach(({ g }) => muddy(g, RUB, 0.52));
const steered = [wheels[1].hub, wheels[3].hub];

// ---- Chassis, axles and engine
const body = new THREE.Group(); root.add(body);
ext(poly([[-1.22, 0.46], [-1.22, 0.92], [-0.5, 0.92], [-0.42, 0.78], [0.2, 0.78], [0.2, 0.42], [-0.45, 0.42], [-0.6, 0.36], [-1.05, 0.36]]), 0.42, K, body);
cyl(0.13, 0.9, K, body, RX, RR); cyl(0.17, 0.5, K, body, RX, RR);
ext(poly([[0.15, 0.46], [0.15, 1.12], [1.12, 1.12], [1.12, 0.62], [0.95, 0.46]]), 0.34, IRON, body);
for (const z of [-0.17, 0.17]) box(1.35, 0.12, 0.045, K, body, 0.85, 0.57, z); // side rails
cyl(0.055, 0.92, K, body, FX, FR + 0.02); box(0.2, 0.2, 0.22, K, body, FX, FR + 0.07);
for (const s of [-1, 1]) box(0.15, 0.2, 0.08, K, body, FX, FR + 0.02, s * 0.42);
for (const s of [-1, 1]) {
  const z = s * 0.19;
  for (let i = 0; i < 4; i++) { box(0.12, 0.1, 0.07, G, body, 0.32 + i * 0.17, 1.0, z, 0.012); cyl(0.022, 0.09, S, body, 0.32 + i * 0.17, 0.9, z, 12); }
  box(0.7, 0.05, 0.06, K, body, 0.58, 0.8, z + s * 0.02); tube([V(0.12, 0.86, z + s * 0.06), V(0.5, 0.84, z + s * 0.07), V(0.9, 0.7, z + s * 0.07), V(1.05, 0.66, z + s * 0.03)], 0.012, S, body); tube([V(0.12, 0.81, z + s * 0.08), V(0.5, 0.79, z + s * 0.09), V(0.86, 0.62, z + s * 0.09)], 0.01, S, body);
}
cyl(0.055, 0.12, RED, body, 0.42, 0.68, 0.22, 24); cyl(0.075, 0.1, G, body, 0.86, 0.9, 0.22, 24); cyl(0.05, 0.12, S, body, 0.86, 0.9, 0.23, 24);
cyl(0.02, 0.05, YEL, body, 0.66, 0.68, 0.24, 14);
const fan = new THREE.Group(); fan.position.set(1.16, 0.94, 0); body.add(fan); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; const f = box(0.02, 0.17, 0.05, DARK, fan, 0, 0.09 * Math.cos(a), 0.09 * Math.sin(a), 0.003); f.rotation.x = a; }

// ---- Bonnet: sections joined along x. Each is [x, half width, lower edge, shoulder, top]
const skin = (stations, m, parent, close) => {
  const NV = 56, NX = 14, rows = [], lerp = (a, b, u) => a + (b - a) * u;
  const at1 = (i, k) => stations[Math.min(stations.length - 1, Math.max(0, i))][k];
  const cr = (i, u, k) => { const a = at1(i - 1, k), b = at1(i, k), c = at1(i + 1, k), d = at1(i + 2, k), m1 = (c - a) / 2, m2 = (d - b) / 2, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c + (u3 - u2) * m2; };
  for (let i = 0; i < stations.length - 1; i++) for (let j = i ? 1 : 0; j <= NX; j++) { const u = j / NX, st = [lerp(at1(i, 0), at1(i + 1, 0), u), ...[1, 2, 3, 4].map((k) => cr(i, u, k))]; rows.push(st); }
  const pos = [], idx = [];
  const half = (v, [, w, bot, sh, top]) => { // v 0 at the lower edge, 1 on the centre line, with a firm shoulder crease
    if (v < 0.42) { const u = v / 0.42; return [w * (0.965 + 0.035 * u), lerp(bot, sh, u)]; }
    if (v < 0.6) { const u = (v - 0.42) / 0.18, a = u * Math.PI / 2; return [w - 0.075 * (1 - Math.cos(a)), sh + (top - 0.035 - sh) * Math.sin(a)]; }
    const u = (v - 0.6) / 0.4; return [(w - 0.075) * (1 - u), top - 0.035 + 0.035 * (1 - (1 - u) ** 2)]; };
  rows.forEach((st) => { for (let j = 0; j <= NV; j++) { const v = 1 - Math.abs(j / NV * 2 - 1), [z, y] = half(v, st), s = j < NV / 2 ? 1 : -1; pos.push(st[0], y, s * z); } });
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  if (close) { const n = rows.length - 1, c = pos.length / 3, st = rows[n]; pos.push(st[0] + 0.02, (st[2] + st[4]) / 2, 0); for (let j = 0; j < NV; j++) idx.push(n * (NV + 1) + j, c, n * (NV + 1) + j + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return add(g, m, parent);
};
skin([[-0.06, 0.3, 1.13, 1.36, 1.5], [0.3, 0.31, 1.1, 1.36, 1.49], [0.52, 0.315, 1.05, 1.35, 1.475], [0.8, 0.325, 0.82, 1.32, 1.445], [1.0, 0.33, 0.8, 1.285, 1.405], [1.2, 0.325, 0.8, 1.23, 1.35]], PD, body);
skin([[1.19, 0.327, 0.86, 1.235, 1.357], [1.3, 0.315, 0.85, 1.19, 1.315], [1.4, 0.275, 0.85, 1.14, 1.265], [1.47, 0.215, 0.86, 1.1, 1.215], [1.5, 0.15, 0.88, 1.07, 1.17]], GLOSS, body, true);
// Green chin that wraps under the grille
const wrap = (o) => [[0.86, -0.33 - o], [1.22, -0.33 - o], [1.42, -0.32 - o, 1.5 + o, -0.18], [1.54 + o, 0, 1.5 + o, 0.18], [1.42, 0.32 + o, 1.22, 0.33 + o], [0.86, 0.33 + o]];
plan(poly(wrap(0)), 0.075, P, body, 0.775, 0.016); plan(poly(wrap(-0.02)), 0.05, GLOSS, body, 0.735, 0.01);
for (const s of [-1, 1]) {
  // Black cheek over the corner, silver blade under the lamp, and the lamp itself
  const corner = new THREE.Group(); corner.position.set(1.4, 0, s * 0.268); corner.rotation.y = s * rad(56); body.add(corner);
  ext(poly([[-0.1, 0.97], [-0.075, 1.15], [0.085, 1.115], [0.07, 0.93]]), 0.03, DARK, corner, s * 0.01, 0.006);
  ext(poly([[-0.07, 0.98], [-0.055, 1.125], [0.055, 1.1], [0.045, 0.95]]), 0.03, LAMP, corner, s * 0.022, 0.006); ext(poly([[-0.062, 1.035], [-0.06, 1.047], [0.05, 1.027], [0.049, 1.015]]), 0.006, AMBER, corner, s * 0.039, 0);
  ext(poly([[1.0, 1.16], [1.17, 1.275], [1.3, 1.2], [1.24, 1.12], [1.12, 1.13]]), 0.02, GLOSS, body, s * 0.325, 0.004);
  ext(poly([[1.12, 1.1], [1.15, 1.1], [1.25, 0.88], [1.215, 0.875]]), 0.014, S, body, s * 0.328, 0.003);
  ext(poly([[0.84, 1.03], [0.93, 1.08], [1.04, 1.055], [1.0, 0.96], [0.93, 0.93]]), 0.014, K, body, s * 0.327, 0.003); // side vent
}
for (let i = 0; i < 7; i++) { const y = 0.885 + i * 0.03, w = 0.15 + 0.0 * i; box(0.02, 0.01, w * 2, IRON, body, 1.512 - Math.max(0, i - 4) * 0.004, y, 0, 0.002); }
for (let i = 0; i < 6; i++) { const x = 1.25 + i * 0.035, y = 1.338 - (x - 1.25) * 0.5; const o = box(0.014, 0.014, 0.4 - i * 0.045, IRON, body, x, y, 0, 0.003); o.rotation.z = -0.45; }
{ const v = box(0.34, 0.012, 0.34, K, body, 0.98, 1.4075, 0, 0.004); v.rotation.z = -0.2; }

// Model number on the bonnet, and the strip of safety stickers on the left wing
{ const { onSide, print } = details({ mat, add, tube }); for (const s of [-1, 1]) { const q = onSide(print(0.17, 0.066, words('504', '#1b2024', 0.98), body), 0.22, 1.275, 0.3125, s); q.rotation.x = s * -0.04; }
  ['#f2f3f3', '#2450b8', '#f2c400', '#d0212a'].forEach((c, i) => { const g = new THREE.Group(), a = rad(21 + i * 5.6); g.position.set(RX + 0.773 * Math.cos(a), RR + 0.773 * Math.sin(a), -0.5); g.rotation.z = a; body.add(g); print(0.085, 0.07, (x, w, h) => { x.fillStyle = '#f2f3f3'; x.fillRect(0, 0, w, h); x.fillStyle = c; x.fillRect(w * 0.06, h * 0.08, w * 0.4, h * 0.84); x.fillStyle = ['#d0212a', '#f2c400', '#2450b8', '#f2c400'][i]; x.fillRect(w * 0.52, h * 0.08, w * 0.42, h * 0.84); x.fillStyle = '#14171a'; x.fillRect(w * 0.14, h * 0.3, w * 0.24, h * 0.1); x.fillRect(w * 0.14, h * 0.52, w * 0.18, h * 0.1); x.beginPath(); x.arc(w * 0.73, h * 0.5, h * 0.2, 0, 7); x.fill(); }, g).rotation.y = Math.PI / 2; }); }

// Bonnet latches and seams, dials, wing bolts, belt, number plate and lifting pins
for (const s of [-1, 1]) { box(0.05, 0.03, 0.014, K, body, 0.72, 1.12, s * 0.327, 0.004); cyl(0.007, 0.02, S, body, 0.72, 1.12, s * 0.332, 8); for (const [px, py] of [[0.02, 1.17], [0.24, 1.15], [0.46, 1.12]]) cyl(0.009, 0.012, S, body, px, py, s * 0.314, 6);
  for (let i = 0; i < 7; i++) { const a = rad(24 + i * 18); cyl(0.011, 0.016, S, body, RX + 0.72 * Math.cos(a), RR + 0.72 * Math.sin(a), s * 0.782, 6); } }
for (const [z, r] of [[-0.09, 0.05], [0.03, 0.05], [0.13, 0.03]]) { const g = new THREE.Group(); g.position.set(-0.2, 1.475, z); g.rotation.z = rad(37); body.add(g); const a = cyl(r, 0.02, S, g, 0, 0.006, 0, 28), b = cyl(r * 0.85, 0.024, LAMP, g, 0, 0.006, 0, 28); a.rotation.x = b.rotation.x = 0; box(0.004, 0.004, r * 1.1, RED, g, 0, 0.02, 0.2 * r, 0); }
box(0.014, 0.1, 0.34, WHITE, body, -1.262, 1.06, 0, 0.004); box(0.016, 0.07, 0.3, YEL, body, -1.264, 1.06, 0, 0.003); for (let i = 0; i < 6; i++) box(0.018, 0.036, 0.016, K, body, -1.265, 1.06, -0.11 + i * 0.044, 0);
tube([V(-0.95, 1.2, 0.22), V(-0.82, 1.21, 0.14), V(-0.7, 1.2, 0.05)], 0.012, mat('#c9481c', 0.8), body); box(0.05, 0.03, 0.04, RED, body, -0.68, 1.2, 0.03, 0.005);

// ---- Front weights
box(0.3, 0.05, 0.36, K, body, 1.53, 0.66); box(0.1, 0.16, 0.5, K, body, 1.62, 0.6, 0, 0.012);
for (let i = 0; i < 7; i++) box(0.17, 0.2, 0.062, GLOSS, body, 1.745, 0.6, (i - 3) * 0.07, 0.012);
for (const y of [0.55, 0.65]) cyl(0.017, 0.54, S, body, 1.75, y, 0, 6);

// ---- Operator's platform, tank, steps
box(0.62, 0.03, 1.02, K, body, -0.18, 0.76, 0, 0.006);
ext(poly([[-0.34, 0.42], [-0.36, 0.68], [0.14, 0.68], [0.16, 0.42]]), 0.24, GLOSS, body, 0.4, 0.025); cyl(0.035, 0.05, K, body, 0.03, 0.71, 0.42, 20).rotation.x = 0;
for (const x of [-0.3, -0.12]) box(0.025, 0.36, 0.03, K, body, x, 0.58, -0.47, 0.004); for (const y of [0.42, 0.58]) box(0.2, 0.02, 0.12, K, body, -0.21, y, -0.48, 0.004);
// Dash and steering wheel
ext(poly([[-0.05, 0.8], [-0.05, 1.5], [-0.12, 1.53], [-0.27, 1.43], [-0.26, 1.33], [-0.17, 1.2], [-0.17, 0.8]]), 0.46, K, body, 0, 0.02);
const wheelAxis = new THREE.Group(); wheelAxis.position.set(-0.3, 1.5, 0); wheelAxis.rotation.z = rad(28); body.add(wheelAxis);
const steer = new THREE.Group(); wheelAxis.add(steer); add(new THREE.TorusGeometry(0.19, 0.016, 12, 44), SEAT, steer).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) { const o = box(0.18, 0.012, 0.035, G, steer, 0.09 * Math.cos(i * 2.094), -0.01, -0.09 * Math.sin(i * 2.094), 0.003); o.rotation.y = i * 2.094; } cyl(0.045, 0.035, K, steer, 0, 0.0, 0, 24).rotation.x = 0; cyl(0.025, 0.2, K, wheelAxis, 0, -0.11).rotation.x = 0;
// Seat
ext(poly([[-0.98, 1.05], [-0.98, 1.15], [-0.6, 1.17], [-0.55, 1.14], [-0.56, 1.05]]), 0.46, SEAT, body, 0, 0.03); ext(poly([[-1.0, 1.1], [-1.09, 1.52], [-1.05, 1.58], [-0.99, 1.55], [-0.9, 1.12]]), 0.44, SEAT, body, 0, 0.03); box(0.36, 0.16, 0.3, K, body, -0.78, 0.98);
for (const s of [-1, 1]) { ext(poly([[-0.92, 1.16], [-0.92, 1.3], [-0.68, 1.31], [-0.66, 1.27], [-0.88, 1.25], [-0.88, 1.16]]), 0.045, SEAT, body, s * 0.255, 0.01); }
for (const [x, z, a, c] of [[-0.42, 0.27, 0.12, RED], [-0.48, 0.32, 0.0, K], [-0.4, -0.27, 0.15, K]]) { const l = new THREE.Group(); l.position.set(x, 0.78, z); l.rotation.z = a; body.add(l); cyl(0.008, 0.42, S, l, 0, 0.21, 0, 10).rotation.x = 0; cyl(0.018, 0.07, c, l, 0, 0.44, 0, 16).rotation.x = 0; }

// ---- Rear wings
const arc = (r0, r1, a0, a1) => { const n = 40, p = []; for (let i = 0; i <= n; i++) { const a = rad(a0 + (a1 - a0) * i / n); p.push([RX + r1 * Math.cos(a), RR + r1 * Math.sin(a)]); } for (let i = n; i >= 0; i--) { const a = rad(a0 + (a1 - a0) * i / n); p.push([RX + r0 * Math.cos(a), RR + r0 * Math.sin(a)]); } return poly(p); };
for (const s of [-1, 1]) {
  ext(arc(0.735, 0.765, 8, 152), 0.4, P, body, s * 0.57, 0.006); ext(arc(0.69, 0.765, 8, 152), 0.022, P, body, s * 0.768, 0.005);
  ext(arc(0.3, 0.75, 14, 150), 0.022, P, body, s * 0.38, 0.004);
  // Lamp, grab handle
  ext(poly([[-1.34, 1.24], [-1.29, 1.35], [-1.17, 1.4], [-1.17, 1.3]]), 0.15, WHITE, body, s * 0.63, 0.012); ext(poly([[-1.36, 1.22], [-1.305, 1.34], [-1.27, 1.35], [-1.32, 1.23]]), 0.12, AMBER, body, s * 0.63, 0.01);
  tube([V(-0.78, 1.38, s * 0.5), V(-0.75, 1.45, s * 0.5), V(-0.6, 1.44, s * 0.5), V(-0.47, 1.33, s * 0.5), V(-0.46, 1.27, s * 0.5)], 0.018, K, body);
}
// ---- Roll bar: an upright hoop
{ const w = 0.4, t = 0.062, top = 2.42, foot = 0.78, h = poly([[-w, foot], [-w, top - 0.16], [-w, top, -w + 0.16, top], [w - 0.16, top], [w, top, w, top - 0.16], [w, foot], [w - t, foot], [w - t, top - 0.17], [w - t, top - t, w - 0.17, top - t], [-w + 0.17, top - t], [-w + t, top - t, -w + t, top - 0.17], [-w + t, foot]]);
  const o = ext(h, 0.075, GLOSS, body, 0, 0.008); o.rotation.y = Math.PI / 2; o.position.x = -1.2;
  for (const s of [-1, 1]) { box(0.12, 0.1, 0.085, K, body, -1.2, 1.66, s * (w - t / 2)); cyl(0.016, 0.12, S, body, -1.2, 1.66, s * (w - t / 2), 6); } box(0.05, 0.05, 0.74, K, body, -1.22, 1.33); }

// ---- Exhaust with its perforated guard, and the air pre-cleaner on the far side
{ const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'); x.fillStyle = '#7b828a'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#15181b'; for (const [a, b] of [[16, 16], [48, 48]]) { x.beginPath(); x.arc(a, b, 10, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 16); t.anisotropy = 8;
  const guard = mat('#ffffff', 0.5, { map: t, metalness: 0.3 }), up = (r, h, m, y, n = 32) => { const o = cyl(r, h, m, body, 0.12, y, 0.4, n); o.rotation.x = 0; return o; };
  up(0.068, 0.62, guard, 1.33); up(0.07, 0.02, G, 1.02); up(0.07, 0.02, G, 1.64); up(0.04, 0.42, G, 1.84); tube([V(0.12, 2.03, 0.4), V(0.12, 2.12, 0.4), V(0.09, 2.18, 0.4), V(0.02, 2.2, 0.4)], 0.036, G, body); box(0.2, 0.16, 0.1, K, body, 0.12, 0.92, 0.36);
  const far = (r, h, m, y) => { const o = cyl(r, h, m, body, 0.12, y, -0.42); o.rotation.x = 0; }; far(0.085, 0.32, K, 0.98); far(0.05, 0.6, K, 1.42); far(0.095, 0.06, K, 1.72); far(0.09, 0.09, S, 1.79); far(0.098, 0.03, K, 1.845); }
for (const s of [-1, 1]) { tube([V(-0.02, 1.36, s * 0.3), V(-0.02, 1.6, s * 0.42), V(-0.02, 1.68, s * 0.52)], 0.009, K, body); const m = box(0.025, 0.2, 0.13, K, body, -0.02, 1.72, s * 0.56, 0.01); m.rotation.y = s * 0.25; }

// ---- Flail mower on the three-point linkage
const flail = new THREE.Group(); root.add(flail); const FW = 1.56;
ext(poly([[-1.78, 0.26], [-1.8, 0.44], [-1.9, 0.56], [-2.12, 0.57], [-2.36, 0.4], [-2.42, 0.24], [-2.385, 0.235], [-2.33, 0.37], [-2.11, 0.53], [-1.92, 0.525], [-1.835, 0.43], [-1.82, 0.26]]), FW, RED, flail, 0, 0.004);
for (const s of [-1, 1]) { ext(poly([[-1.76, 0.1], [-1.76, 0.46], [-1.88, 0.6], [-2.13, 0.61], [-2.4, 0.42], [-2.56, 0.2], [-2.56, 0.12], [-2.4, 0.1], [-2.3, 0.06], [-1.86, 0.06]]), 0.02, RED, flail, s * FW / 2, 0.004); cyl(0.055, 0.05, K, flail, -2.06, 0.27, s * (FW / 2 + 0.015)); for (let i = 0; i < 6; i++) cyl(0.009, 0.06, S, flail, -2.06 + 0.038 * Math.cos(i * 1.047), 0.27 + 0.038 * Math.sin(i * 1.047), s * (FW / 2 + 0.015), 6); }
for (let i = 0; i < 12; i++) for (const k of [0, 1]) { const o = cyl(0.009, 0.012, S, flail, -2.2 - k * 0.09, 0.525 - k * 0.063, (i - 5.5) * 0.125, 6); o.rotation.set(0, 0, 0.62); }
for (const z of [-0.42, 0.42]) { const o = box(0.045, 0.006, 0.42, YEL, flail, -2.165, 0.552, z, 0.001); o.rotation.z = 0.62; }
const roller = new THREE.Group(); roller.position.set(-2.46, 0.12, 0); flail.add(roller); cyl(0.075, FW - 0.05, GLOSS, roller, 0, 0); cyl(0.03, FW + 0.06, S, roller, 0, 0); for (let i = 0; i < 4; i++) cyl(0.012, FW - 0.045, IRON, roller, 0.052 * Math.cos(i * 1.57), 0.052 * Math.sin(i * 1.57), 0, 8);
const rotor = new THREE.Group(); rotor.position.set(-2.06, 0.27, 0); flail.add(rotor); cyl(0.06, FW - 0.06, K, rotor, 0, 0); for (let i = 0; i < 44; i++) { const a = i * 2.4; const o = box(0.1, 0.012, 0.05, IRON, rotor, 0.1 * Math.cos(a), 0.1 * Math.sin(a), (i / 43 - 0.5) * (FW - 0.16), 0.002); o.rotation.z = a; }
ext(poly([[-1.86, 0.18], [-1.84, 0.62], [-1.94, 0.72], [-2.04, 0.68], [-2.16, 0.3], [-2.1, 0.17]]), 0.09, YEL, flail, -FW / 2 - 0.065, 0.015); // belt cover
box(0.24, 0.2, 0.24, K, flail, -1.98, 0.66, 0, 0.02);
for (const s of [-1, 1]) { const leg = new THREE.Group(); flail.add(leg); const a = V(-1.72, 0.98, s * 0.03), b = V(-2.02, 0.57, s * 0.3), f = V(-1.8, 0.42, s * 0.33); for (const [p, q] of [[a, b], [a, f]]) { const d = q.clone().sub(p), o = add(new THREE.BoxGeometry(0.055, d.length(), 0.022), YEL, leg); o.position.copy(p.clone().add(q).multiplyScalar(0.5)); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } box(0.12, 0.14, 0.03, RED, flail, -1.77, 0.42, s * 0.36, 0.006); cyl(0.016, 0.16, S, flail, -1.75, 0.42, s * 0.36, 12); }
cyl(0.018, 0.13, S, flail, -1.71, 0.965, 0, 12);
const bar = (p, q, r, m) => { const d = q.clone().sub(p), o = add(new THREE.CylinderGeometry(r, r, d.length(), 16), m, flail); o.position.copy(p.clone().add(q).multiplyScalar(0.5)); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
for (const s of [-1, 1]) { bar(V(-1.1, 0.5, s * 0.26), V(-1.75, 0.42, s * 0.34), 0.024, K); bar(V(-1.28, 0.95, s * 0.24), V(-1.45, 0.46, s * 0.3), 0.018, S); box(0.24, 0.04, 0.05, K, body, -1.2, 0.95, s * 0.24); }
bar(V(-1.22, 0.86, 0), V(-1.71, 0.965, 0), 0.02, S); bar(V(-1.35, 0.888, 0), V(-1.55, 0.93, 0), 0.03, G);
const pto = new THREE.Group(); { const p = V(-1.2, 0.6, 0), q = V(-1.88, 0.655, 0), d = q.clone().sub(p); pto.position.copy(p); pto.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); flail.add(pto); }
const shaft = new THREE.Group(); pto.add(shaft); const L0 = 0.68; { const o = add(new THREE.CylinderGeometry(0.034, 0.034, L0, 20), YEL, shaft, 0, L0 / 2); for (const y of [0.06, L0 - 0.06]) { add(new THREE.CylinderGeometry(0.06, 0.045, 0.1, 20), K, shaft, 0, y); add(new THREE.BoxGeometry(0.1, 0.035, 0.03), S, shaft, 0, y + (y < 0.3 ? 0.07 : -0.07)); } }
// Hydraulic couplers
for (let i = 0; i < 4; i++) { const o = cyl(0.016, 0.1, mat('#1f7fd6', 0.4), body, -1.3, 1.05 + (i % 2) * 0.09, (i < 2 ? -1 : 1) * 0.07, 14); o.rotation.set(0, 0, Math.PI / 2); }

// ---- The field: a cut block of turf, with the grass running back under the tractor
const OPEN = canvas.dataset.scene === 'field', RUN = 4.95; // OPEN: a whole field with a hedge, for the soft-edged background
const LEN = OPEN ? 8 : RUN, X0 = OPEN ? -3.7 : -2.95, WIDE = OPEN ? 5.9 : 2.5, Z0 = OPEN ? -2.3 : -1.42, DEEP = 0.13, slab = new THREE.Group(); ground.add(slab);
const turfTex = (() => { const n = 512, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), x = c.getContext('2d'), d = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n, v = j / n, a = fbm(u * 6, v * 6, 3, 6), b = fbm(u * 60, v * 60, 2, 60), l = Math.min(1, Math.max(0, 0.9 * a + 0.9 * b - 0.35)), k = 4 * (j * n + i); d.data[k] = 44 + 50 * l; d.data[k + 1] = 66 + 62 * l; d.data[k + 2] = 22 + 24 * l; d.data[k + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })();
turfTex.repeat.set(3 * LEN / RUN, 1.3 * WIDE / 2.5);
const top = add(new THREE.PlaneGeometry(LEN, WIDE), mat('#ffffff', 1, { map: turfTex }), slab, X0 + LEN / 2, 0, Z0 + WIDE / 2); top.rotation.x = -Math.PI / 2; top.castShadow = false;
const soil = (w, reps) => { const m = DIRT.clone(); m.map = DIRT.map.clone(); m.bumpMap = DIRT.bumpMap.clone(); for (const t of [m.map, m.bumpMap]) { t.repeat.set(reps, 0.16); t.needsUpdate = true; } return m; };
const longSide = soil(LEN, 6), front = add(new THREE.PlaneGeometry(LEN, DEEP), longSide, slab, X0 + LEN / 2, -DEEP / 2, Z0 + WIDE), end = add(new THREE.PlaneGeometry(WIDE, DEEP), soil(WIDE, 2.6), slab, X0 + LEN, -DEEP / 2, Z0 + WIDE / 2); end.rotation.y = Math.PI / 2;

let rest, hedge, far;
if (OPEN) {
  front.visible = end.visible = top.visible = false;
  const n = 1024, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), x = c.getContext('2d'); x.fillStyle = '#5d7a35'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 60000; i++) { const u = hash(i, 21) * n, v = hash(i, 22) * n, k = fbm(u / n * 5, v / n * 5, 3, 5), q = Math.min(1, Math.max(0, (fbm(u / n * 9 + 3, v / n * 9, 3, 9) - 0.4) * 2.6)), l = 0.52 + 0.8 * k + 0.55 * (hash(i, 23) - 0.5), dry = hash(i, 26) < 0.05 + 0.16 * q ? 1 : 0; x.strokeStyle = `rgb(${(74 + 30 * q + 66 * dry) * l},${(112 + 8 * q + 18 * dry) * l},${(38 + 30 * dry) * l})`; x.lineWidth = 1.1 + 1.2 * hash(i, 27); x.beginPath(); x.moveTo(u, v); x.lineTo(u + (hash(i, 24) - 0.5) * 8, v - 5 - 10 * hash(i, 25)); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; t.repeat.set(60 / RUN, 60 / RUN); rest = t;
  const o = add(new THREE.PlaneGeometry(60, 60), mat('#ffffff', 1, { map: t }), slab, 0, -0.006, 0); o.rotation.x = -Math.PI / 2; o.castShadow = false;
  hedge = new THREE.TextureLoader().load(new URL('../img/hedge.webp', import.meta.url).href); hedge.colorSpace = THREE.SRGBColorSpace; hedge.wrapS = THREE.RepeatWrapping; hedge.anisotropy = 16; hedge.repeat.set(4, 1);
  const h = add(new THREE.PlaneGeometry(4 * 2 * RUN, RUN), new THREE.MeshBasicMaterial({ map: hedge, transparent: true, toneMapped: false }), slab, 0, RUN / 2 - 0.05, -5.6); h.castShadow = h.receiveShadow = false; h.visible = !canvas.own; far = [o, t, RUN];
}

const U = { dist: { value: 0 }, time: { value: 0 } };
const field = (count, seed0) => {
  const blade = new THREE.PlaneGeometry(1, 1, 1, 4); blade.translate(0, 0.5, 0);
  const g = new THREE.InstancedBufferGeometry(); g.index = blade.index; g.attributes.position = blade.attributes.position; g.attributes.normal = blade.attributes.normal; g.attributes.uv = blade.attributes.uv; g.instanceCount = count;
  const a = new Float32Array(count * 4), b = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) { const x = hash(i, seed0) * LEN, z = Z0 + 0.01 + hash(i, seed0 + 1) * (WIDE - 0.02), th = x / LEN * Math.PI * 2, clump = fbm(5 + 2.2 * Math.cos(th) + z * 2.3, 5 + 2.2 * Math.sin(th) + z, 3);
    a.set([x, z, 0.62 + 0.62 * clump + 0.3 * hash(i, seed0 + 2), hash(i, seed0 + 3) * 6.283], i * 4); b.set([hash(i, seed0 + 4), hash(i, seed0 + 5), clump, hash(i, seed0 + 6)], i * 4); }
  g.setAttribute('aA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(b, 4));
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uDist: U.dist, uTime: U.time });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aA, aB; uniform float uDist, uTime; varying vec3 vTint;
      float band(float z, float c, float h) { return 1.0 - smoothstep(h - 0.02, h + 0.03, abs(abs(z) - c)); }`)
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(0.25 * cos(aA.w), 1.0, 0.25 * sin(aA.w)));')
    .replace('#include <begin_vertex>', `
      float x = mod(aA.x - uDist, ${LEN.toFixed(2)}) + ${X0.toFixed(2)}, z = aA.y, v = uv.y;
      float mown = max(smoothstep(0.80, 0.83, z), smoothstep(-2.02, -2.08, x) * (1.0 - smoothstep(0.77, 0.80, abs(z))));
      float rolled = max(band(z, 0.58, 0.11) * smoothstep(1.04, 0.92, x), band(z, 0.60, 0.16) * smoothstep(-0.74, -0.9, x)) * (1.0 - mown);
      float edge = smoothstep(0.0, 0.12, x - (${X0.toFixed(2)})) * smoothstep(0.0, 0.12, ${(X0 + LEN).toFixed(2)} - x);
      ${OPEN ? `edge *= step(fract(aB.y * 7.31), smoothstep(0.0, 1.3, ${(Z0 + WIDE).toFixed(2)} - z)) * step(fract(aB.x * 9.17), smoothstep(0.0, 1.6, ${(X0 + LEN).toFixed(2)} - x)) * step(fract(aB.w * 5.7), smoothstep(0.0, 0.9, z - (${Z0.toFixed(2)})));` : ''}
      float tall = 0.25 * aA.z, shortH = 0.036 + 0.018 * aB.x + ${OPEN ? '0.055 * smoothstep(0.42, 0.75, aB.z) * aB.x' : '0.0'}, h = mix(tall, shortH, mown);
      float lean = (0.12 + 0.62 * aB.y * aB.y) * (1.0 - 0.6 * mown), sway = 0.08 * sin(uTime * 2.1 + x * 1.7 + z * 2.3 + aA.w) * (1.0 - mown);
      float push = smoothstep(1.95, 1.6, x) * smoothstep(1.35, 1.6, x) * (1.0 - smoothstep(0.2, 0.3, abs(z))) * (1.0 - mown);
      h *= edge * (1.0 - 0.72 * rolled) * (1.0 - 0.3 * push);
      float w = mix(0.0088, 0.0072, mown) * (0.7 + 0.6 * aB.x) * (1.0 - 0.92 * v * v) * edge;
      vec2 dir = vec2(cos(aA.w), sin(aA.w));
      vec3 transformed = vec3(x + dir.y * position.x * w, h * v * (1.0 - 0.12 * lean * v), z - dir.x * position.x * w);
      transformed.xz += (dir * lean + vec2(sway, sway * 0.4)) * h * v * v;
      transformed.x -= rolled * 0.10 * v * v * edge + push * 0.05 * v;
      // Colour drifts slowly across the field, blades fade from a dark root to a lighter tip, and a few have dried
      vec3 cool = vec3(0.055, 0.155, 0.030), warm = vec3(0.150, 0.265, 0.045), green = mix(cool, warm, clamp(0.75 * aB.z + 0.5 * aB.x - 0.12, 0.0, 1.0));
      float dry = step(0.93, aB.w) * smoothstep(0.1, 0.7, v), tip = smoothstep(0.45, 1.0, v);
      vec3 grown = mix(mix(green, green * 1.35 + vec3(0.05, 0.05, 0.0), tip), vec3(0.42, 0.36, 0.14), dry * 0.75);
      vec3 cutTint = mix(vec3(0.14, 0.27, 0.05), vec3(0.24, 0.36, 0.085), aB.y);
      vTint = mix(grown, cutTint, mown) * mix(0.30, 1.15, pow(v, 0.75) * (1.0 - 0.35 * mown) + 0.35 * mown);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;').replace('#include <color_fragment>', 'diffuseColor.rgb = vTint;')
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; ground.add(o); return o;
};
field((canvas.clientWidth < 500 ? 17000 : 36000) * (OPEN ? 1.9 : 1), 11);

// ---- Clippings thrown out behind the flail
const CLIPS = 260, clips = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.008), mat('#ffffff', 0.9, { side: THREE.DoubleSide }), CLIPS), dummy = new THREE.Object3D(); clips.frustumCulled = false; ground.add(clips);
for (let i = 0; i < CLIPS; i++) clips.setColorAt(i, new THREE.Color(['#6d9636', '#7fa544', '#9aa650', '#557d2a'][i % 4]));

// Exhaust from the stack, and the haze of chopped grass and dust behind the flail
const smoke = exhaust(ground, SECONDS, '#4e5257'), CHAFF = 34, haze = dust(ground, SECONDS, '#b3ae7c', Array.from({ length: CHAFF }, (_, i) => [i / CHAFF, -2.62 - 0.25 * hash(i, 82), 0.1 + 0.14 * hash(i, 83), 1.3 * (hash(i, 84) - 0.5), 0.36 + 0.25 * hash(i, 85), 0.26]));
let stack = null; body.traverse((o) => { if (o.isMesh && o.geometry.type === 'TubeGeometry') { const b = new THREE.Box3().setFromObject(o); if (b.max.y > 1.95) stack = b; } });
const mouth = stack ? V(stack.min.x, stack.max.y - 0.03, (stack.min.z + stack.max.z) / 2) : V(0.1, 2.0, 0.3);
const cam = new THREE.PerspectiveCamera(14.4, 4 / 3, 0.1, 100); cam.position.set(-0.2, 5.0, 16.4); cam.lookAt(-0.2, 0.86, 0); if (OPEN) cam.setViewOffset(1200, 900, -240, -180, 1680, 1260);
function draw(t) {
  const d = t * RUN, sec = t * SECONDS, run = ((d % LEN) + LEN) % LEN;
  U.dist.value = run; U.time.value = sec;
  turfTex.offset.x = 3 * d / RUN; for (const k of ['map', 'bumpMap']) longSide[k].offset.x = 6 * d / RUN; if (OPEN) { rest.offset.x = d / RUN; hedge.offset.x = d / (2 * RUN); }
  wheels.forEach(({ g, R }) => { g.rotation.z = -d / R; });
  // Uneven ground: the front and back ride up and down a little
  const bump = (x) => 0.016 * Math.sin(d * 1.9 + x * 2.1) + 0.009 * Math.sin(d * 4.3 + x * 3.3), f = bump(FX), r = bump(RX);
  body.position.y = (f + r) / 2 + 0.0022 * Math.sin(sec * 60); body.rotation.z = (f - r) / (FX - RX); body.rotation.x = 0.007 * Math.sin(d * 1.3);
  wheels.forEach(({ hub, R }, i) => { hub.position.y = R + 0.5 * (i % 2 ? f : r); });
  const turn = 0.07 * Math.sin(sec * 0.698) + 0.03 * Math.sin(sec * 1.7); steered.forEach((h) => { h.rotation.y = turn; }); steer.rotation.y = turn * 7;
  flail.position.y = 0.4 * bump(-2.2); roller.rotation.z = -d / 0.075; rotor.rotation.z = sec * 23; shaft.rotation.y = sec * 14;
  for (let i = 0; i < CLIPS; i++) { const life = 0.55 + 0.35 * hash(i, 61), u = (((sec / life + hash(i, 62)) % 1) + 1) % 1, age = u * life, n = Math.floor(sec / life + hash(i, 62)), z = (hash(i, n % 97) - 0.5) * 1.42, y = 0.13 + (0.4 + 0.9 * hash(i, 64)) * age - 2.6 * age * age;
    dummy.position.set(-2.5 - (0.35 + 0.85 * hash(i, 65)) * age, Math.max(0.03, y), z + (hash(i, 66) - 0.5) * 0.3 * age); dummy.rotation.set(i + sec * 9, i * 2 + sec * 5, i); dummy.scale.setScalar(y > 0.03 ? 0.6 + hash(i, 67) : 0); dummy.updateMatrix(); clips.setMatrixAt(i, dummy.matrix); }
  clips.instanceMatrix.needsUpdate = true; fan.rotation.x = sec * 19;
  scene.updateMatrixWorld(true); smoke(((t % 1) + 1) % 1, at(ground, mouth.x, mouth.y, mouth.z), 0.62 + 0.12 * Math.sin(sec * 1.396), [-0.55, 0.42, 0]); haze(((t % 1) + 1) % 1);
  shoot(cam);
}
if (worked) real({ scene, frame: root, clean: true });
// The bare three-point linkage, seen when no implement is on it: two lower links, lift rods and arms, and the top link
const hitch = new THREE.Group(); hitch.visible = false; root.add(hitch);
const GOLD = mat('#c9b071', 0.34, { metalness: 0.75 }), A = [-1.1, 0.5], B = [-1.16, 1.0], LINK = 0.74, ROD = 0.5, TOP = 0.27, sidesOf = [-1, 1].map((s) => {
  const low = new THREE.Group(), rod = new THREE.Group(), top = new THREE.Group(); low.position.set(...A, s * 0.25); low.rotation.order = 'YXZ'; low.rotation.y = s * 0.1; top.position.set(...B, s * 0.25); hitch.add(low, rod, top);
  ext(poly([[0.04, -0.035], [-0.3, -0.045], [-0.5, -0.04], [-LINK, -0.03], [-LINK, 0.03], [-0.5, 0.035], [-0.3, 0.045], [0.04, 0.035]]), 0.028, K, low, 0, 0.005);
  cyl(0.055, 0.05, K, low, -LINK, 0, 0, 28); cyl(0.036, 0.056, S, low, -LINK, 0, 0, 24); cyl(0.014, 0.06, DARK, low, -LINK, 0, 0, 18); cyl(0.045, 0.06, K, low, 0, 0, 0, 24); cyl(0.02, 0.09, GOLD, low, -0.4, 0, 0, 14);
  ext(poly([[0.05, -0.05], [0.05, 0.05], [-TOP + 0.02, 0.032], [-TOP - 0.035, 0], [-TOP + 0.02, -0.032]]), 0.035, K, top, 0, 0.006); cyl(0.05, 0.11, K, top, 0, 0, 0, 24); cyl(0.018, 0.09, GOLD, top, -TOP, 0, 0, 14);
  const up = (r, a, b, m, n = 20) => { const o = cyl(r, b - a, m, rod, 0, (a + b) / 2, 0, n); o.rotation.x = 0; return o; };
  up(0.013, 0.05, ROD - 0.05, S); up(0.024, 0.12, ROD - 0.12, GOLD); up(0.02, 0.09, 0.12, GOLD, 6); up(0.02, ROD - 0.12, ROD - 0.09, GOLD, 6);
  for (const y of [0, ROD]) { const d = y ? -1 : 1; for (const k of [-1, 1]) box(0.045, 0.085, 0.01, GOLD, rod, 0, y + d * 0.02, k * 0.028, 0.002); box(0.045, 0.014, 0.066, GOLD, rod, 0, y + d * 0.062, 0, 0.002); }
  const stay = tube([V(-1.12, 0.47, s * 0.42), V(-1.27, 0.46, s * 0.36), V(-1.4, 0.45, s * 0.3)], 0.016, GOLD, hitch); stay.userData.stay = true;
  return { s, low, rod, top, stay }; });
{ const t = new THREE.Group(); t.position.set(-1.27, 0.88, 0); t.rotation.z = -0.2; hitch.add(t); const up = (r, a, b, m, n = 20) => { const o = cyl(r, b - a, m, t, 0, -(a + b) / 2, 0, n); o.rotation.x = 0; }; up(0.014, 0, 0.5, GOLD); up(0.026, 0.1, 0.4, GOLD); cyl(0.032, 0.04, GOLD, t, 0, 0); cyl(0.032, 0.035, GOLD, t, 0, -0.52); cyl(0.014, 0.05, DARK, t, 0, -0.52);
  for (const s of [-1, 1]) ext(poly([[-1.12, 0.95], [-1.12, 0.52], [-1.3, 0.5], [-1.33, 0.56], [-1.3, 0.93]]), 0.018, K, hitch, s * 0.075, 0.004);
  const o = cyl(0.024, 0.13, S, hitch, -1.24, 0.6, 0, 20); o.rotation.set(0, 0, Math.PI / 2); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = box(0.1, 0.008, 0.01, G, hitch, -1.26, 0.6 + 0.025 * Math.cos(a), 0.025 * Math.sin(a), 0.001); b.rotation.x = a; } } // top link and PTO shaft
const moving = { channels: ['lift', 'steer'], pose: ({ lift: u = 0, steer: k = 0 }) => {
  hitch.visible = true; const q = rad(-20 + 42 * u), X = A[0] - 0.4 * Math.cos(q), Y = A[1] + 0.4 * Math.sin(q), dx = X - B[0], dy = Y - B[1], d = Math.hypot(dx, dy), w = (TOP * TOP - ROD * ROD + d * d) / (2 * d), h = Math.sqrt(Math.max(0, TOP * TOP - w * w)), tx = B[0] + dx / d * w + dy / d * h, ty = B[1] + dy / d * w - dx / d * h;
  sidesOf.forEach(({ s, low, rod, top }) => { low.rotation.z = -q; top.rotation.z = Math.atan2(ty - B[1], tx - B[0]) - Math.PI; rod.position.set(X, Y, s * 0.29); const p = V(X, Y, s * 0.29), t = V(tx, ty, s * 0.25); rod.quaternion.setFromUnitVectors(V(0, 1, 0), t.sub(p).normalize()); });
  steered.forEach((o) => { o.rotation.y = rad(34 * k); }); steer.rotation.y = rad(300 * k); },
  work: [['Lifting the rear linkage', { lift: 1 }, 2.4, 148], ['Lowering the rear linkage', { lift: 0 }, 2.4, 148], ['Steering left', { steer: 1 }, 1.8, -48], ['Steering right', { steer: -1 }, 2.6, -48], ['Straightening up', { steer: 0 }, 1.6, -32]] };
return { draw, view: { cam, ground, scene, render, extra: [flail], far, hitch, still: [clips], keep: [root], follow: root, moving } };
}
