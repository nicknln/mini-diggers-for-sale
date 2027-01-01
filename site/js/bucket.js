// Live 3D rock bucket, modelled from the yard photos. 1 unit = 1 metre.
// It hangs from the end of an excavator arm, scoops from a pile of rock, lifts, and tips the rock back.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { real } from './real.js';
import { outdoors } from './sky.js';
import { SECONDS, W, PX, RX, RZ, H, curve, place, trench, FRAMES, sizeOf } from './bucket-motion.js';
import { ROCKS } from './bucket-rocks.js';
export { SECONDS };

export function createBucket(canvas, worked = false) {
const { scene, sun, render, mat, Y, K: KIT, S, G, DIRT, V, add, poly, ext, box, cyl, tube, hash, noise, fbm, ram, aim, at, rad, ease, heapOf, floor, dust } = createStage(canvas);
sun.position.set(-1.5, 7.5, 6.5); sun.shadow.normalBias = 0.01;
const K = mat('#181b1f', 0.38, { clearcoat: 0.45, clearcoatRoughness: 0.35, metalness: 0.15 }), WORN = mat('#4d545b', 0.42, { metalness: 0.55 }), TOOTH = mat('#f0a400', 0.42, { clearcoat: 0.3 }), BOLT = mat('#15181b', 0.5, { metalness: 0.4 });
const shoot = worked ? outdoors({ render, scene, size: 3, mid: [0, 1.4, 0], skip: () => { const rocks = [pile.group]; scene.traverse((o) => { if (o.isInstancedMesh) rocks.push(o); }); return rocks; } }) : render;
const ground = new THREE.Group(); scene.add(ground); ground.rotation.y = rad(38); floor(-0.004, 0.2); 

// ---- Bucket. The arm pin is the origin; the floor lies flat and the teeth point along -x
const bucket = new THREE.Group(); ground.add(bucket);
const LIP = [-0.7, -1.12];
const outer = [LIP, [0.1, -1.13], [0.36, -1.08, 0.42, -0.78], [0.45, -0.4, 0.26, -0.19], [0.0, -0.17]], inner = [[0.0, -0.21], [0.24, -0.225], [0.405, -0.42, 0.38, -0.78], [0.33, -1.04, 0.1, -1.09], [-0.7, -1.085]];
ext(poly([...outer, ...inner]), W, K, bucket, 0, 0.004);
ext(poly([[-0.62, -1.084], [0.1, -1.089], [0.325, -1.038, 0.375, -0.78], [0.4, -0.45, 0.27, -0.27], [0.262, -0.275], [0.388, -0.45, 0.365, -0.78], [0.315, -1.03, 0.1, -1.08], [-0.62, -1.076]]), W - 0.1, WORN, bucket, 0, 0); // bright inside
for (const s of [-1, 1]) {
  const z = s * (W / 2 - 0.016);
  ext(poly([...outer]), 0.032, K, bucket, z, 0.005);
  // Doubler plate along the mouth, then two bolt-on cutters
  const edge = new THREE.Group(); edge.position.set(-0.7, -1.1, s * (W / 2 + 0.012)); edge.rotation.z = Math.atan2(0.93, 0.7); bucket.add(edge);
  ext(poly([[0.05, -0.17], [0.05, 0.0], [1.1, 0.0], [1.06, -0.13]]), 0.022, K, edge, 0, 0.004);
  for (const x of [0.12, 0.52]) { ext(poly([[x, -0.075], [x + 0.03, 0.03], [x + 0.08, 0.06], [x + 0.3, 0.06], [x + 0.37, 0.03], [x + 0.37, -0.03], [x + 0.32, -0.095], [x + 0.06, -0.095]]), 0.038, TOOTH, edge, s * 0.026, 0.006); for (let i = 0; i < 3; i++) { cyl(0.021, 0.03, BOLT, edge, x + 0.1 + i * 0.085, -0.045, s * 0.052, 6); cyl(0.012, 0.018, BOLT, edge, x + 0.1 + i * 0.085, -0.045, s * 0.07, 14); } }
  // Wear blocks round the bottom corner
  const heel = [[-0.42, -1.135, 0], [-0.28, -1.137, 0], [-0.14, -1.138, 0], [0.0, -1.138, 0], [0.135, -1.125, 0.14], [0.25, -1.075, 0.62], [0.34, -0.985, 1.0], [0.395, -0.86, 1.3]];
  for (const [x, y, a] of heel) { const o = box(0.1, 0.045, 0.12, K, bucket, x, y, s * (W / 2 - 0.035), 0.01); o.rotation.z = a; const q = box(0.09, 0.085, 0.03, K, bucket, x - 0.035 * Math.sin(a), y + 0.035 * Math.cos(a), s * (W / 2 + 0.012), 0.008); q.rotation.z = a; }
  // Corner gusset and rim
  ext(poly([[0.0, -0.21], [-0.13, -0.37], [0.03, -0.33], [0.13, -0.215]]), 0.02, K, bucket, s * (W / 2 - 0.055), 0.003);
}
for (const z of [-0.36, -0.12, 0.12, 0.36]) { box(0.72, 0.022, 0.07, K, bucket, -0.2, -1.138, z, 0.005); ext(poly([[0.1, -1.13], [0.36, -1.08, 0.42, -0.78], [0.435, -0.6], [0.455, -0.6], [0.445, -0.78], [0.38, -1.1, 0.1, -1.15]]), 0.07, K, bucket, z, 0.003); }
ext(poly([[-0.8, -1.115], [-0.79, -1.1], [-0.6, -1.065], [-0.52, -1.08], [-0.52, -1.14], [-0.76, -1.14]]), W + 0.01, K, bucket, 0, 0.006); // cutting edge
box(0.09, 0.05, W + 0.01, K, bucket, 0.0, -0.18, 0, 0.012); // top rim
// Six adapters with yellow teeth, and guards between them
for (let i = 0; i < 6; i++) {
  const z = (i / 5 - 0.5) * (W - 0.1);
  ext(poly([[-0.88, -1.145], [-0.89, -1.08], [-0.78, -1.055], [-0.56, -1.03], [-0.5, -1.05], [-0.5, -1.082], [-0.74, -1.1], [-0.74, -1.15], [-0.6, -1.155], [-0.6, -1.175], [-0.76, -1.175]]), 0.085, K, bucket, z, 0.008);
  const g = new THREE.BufferGeometry(), a = 0.052, b = 0.017, X = [-0.835, -0.96, -1.11], T = [[-1.062, -1.172], [-1.075, -1.163], [-1.118, -1.134]], D = [a, a * 0.86, b], p = [], ix = [];
  X.forEach((x, k) => { p.push(x, T[k][0], -D[k] * 0.8, x, T[k][0], D[k] * 0.8, x, T[k][1], D[k], x, T[k][1], -D[k]); });
  for (let k = 0; k < 2; k++) for (let e = 0; e < 4; e++) { const q = k * 4 + e, r = k * 4 + (e + 1) % 4; ix.push(q, q + 4, r, r, q + 4, r + 4); } ix.push(8, 11, 10, 8, 10, 9, 0, 1, 2, 0, 2, 3);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const flat = g.toNonIndexed(); flat.computeVertexNormals(); const t = add(flat, TOOTH, bucket, 0, 0, z); t.material.side = THREE.DoubleSide;
  cyl(0.014, 0.118, G, bucket, -0.875, -1.118, z, 12);
  if (i < 5) { const m = z + (W - 0.1) / 10; ext(poly([[-0.845, -1.13], [-0.84, -1.095], [-0.78, -1.075], [-0.62, -1.055], [-0.62, -1.08], [-0.76, -1.1], [-0.76, -1.145], [-0.66, -1.15], [-0.66, -1.165], [-0.81, -1.165]]), 0.1, K, bucket, m, 0.008); const c = cyl(0.018, 0.012, BOLT, bucket, -0.7, -1.062, m, 6); c.rotation.x = 0; c.rotation.z = 0.14; }
}
// Ears and pins
const EAR = [0.36, -0.13], EZ = 0.215;
for (const s of [-1, 1]) {
  ext(poly([[-0.1, -0.2], [-0.115, 0.02], [-0.1, 0.12, 0.0, 0.125], [0.1, 0.12, 0.17, 0.03], [0.23, -0.03, 0.33, -0.035], [0.46, -0.04, 0.46, -0.14], [0.46, -0.3, 0.42, -0.55], [0.36, -0.36], [0.24, -0.2]]), 0.05, K, bucket, s * EZ, 0.006);
  for (const [x, y, r] of [[0, 0, 0.095], [EAR[0], EAR[1], 0.078]]) { cyl(r, 0.05, K, bucket, x, y, s * (EZ + 0.04)); cyl(r * 0.56, 0.05, S, bucket, x, y, s * (EZ + 0.052), 30); const c = cyl(0.014, 0.06, BOLT, bucket, x - r - 0.01, y, s * (EZ + 0.045), 6); c.rotation.set(0, 0, Math.PI / 2); }
}
cyl(0.053, EZ * 2, S, bucket, 0, 0); cyl(0.044, EZ * 2, S, bucket, ...EAR);

// ---- End of the arm: x runs from the bucket pin towards the machine, +y is the outer side
const arm = new THREE.Group(); ground.add(arm);
ext(poly([[-0.11, 0], [-0.1, 0.09, 0, 0.11], [0.34, 0.16], [0.6, 0.2], [2.2, 0.34], [4.4, 0.42], [4.4, -0.2], [0.5, -0.17], [0.05, -0.12], [-0.1, -0.09, -0.11, 0]]), 0.3, Y, arm, 0, 0.018);
cyl(0.115, 0.36, KIT, arm, 0, 0); cyl(0.095, 0.38, KIT, arm, 0.5, 0.03); cyl(0.05, 0.62, S, arm, 0.5, 0.03, 0, 24);
for (const s of [-1, 1]) tube([V(0.35, -0.03, s * 0.165), V(1.2, 0.02, s * 0.168), V(3, 0.1, s * 0.168), V(4.4, 0.12, s * 0.168)], 0.018, KIT, arm);
for (const x of [0.9, 1.9, 2.9]) box(0.06, 0.05, 0.345, KIT, arm, x, 0.02 + 0.03 * (x - 0.9));
const main = ram(0.085), REACH = 0.52;
// Two pairs of solid steel links, and the pin that joins them to the ram
const link = (w, d) => { const g = new THREE.Group(); ground.add(g); ext(poly([[-0.06, 0], [-0.05, w, 0.02, w], [REACH - 0.02, w], [REACH + 0.05, w, REACH + 0.06, 0], [REACH + 0.05, -w, REACH - 0.02, -w], [0.02, -w], [-0.05, -w, -0.06, 0]]), d, KIT, g, 0, 0.005); return g; };
const links = [link(0.06, 0.05), link(0.06, 0.05), link(0.075, 0.2)], pin = cyl(0.045, 0.62, S, ground, 0, 0, 0, 24);
const span = (o, p, q, z) => { o.position.set(p.x, p.y, z); o.rotation.z = Math.atan2(q.y - p.y, q.x - p.x); };

// ---- Rock: angular stones on a grey mound
{ const n = 384, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), x = c.getContext('2d'), d = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n, v = j / n, l = Math.min(1, Math.max(0, 0.5 * fbm(u * 6, v * 6, 3, 6) + 0.9 * fbm(u * 40, v * 40, 2, 40) - 0.2)), k = 4 * (j * n + i); d.data[k] = 58 + 92 * l; d.data[k + 1] = 59 + 90 * l; d.data[k + 2] = 60 + 84 * l; d.data[k + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; DIRT.map = t; }
const greys = ['#6d7276', '#85898b', '#9a9a96', '#5a5f64', '#a7a39a', '#7b7f80'].map((c) => new THREE.Color(c));
const paint = (o) => { for (let i = 0; i < o.count; i++) o.setColorAt(i, greys[Math.floor(hash(i, 77) * greys.length)]); o.instanceColor.needsUpdate = true; };
const stone = (() => { const g = new THREE.DodecahedronGeometry(1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.72 + 0.5 * hash(Math.round(x * 40 + 3), Math.round(y * 60 + z * 130)); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; })();
const ROCK = mat('#ffffff', 0.92, { flatShading: true }), dummy = new THREE.Object3D();
const stones = (count, parent) => { const o = new THREE.InstancedMesh(stone, ROCK, count); paint(o); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; parent.add(o); return o; };
const put = (o, i, x, y, z, size, spin = 0) => { dummy.position.set(x, y, z); dummy.rotation.set(i * 1.3 + spin, i * 2.1 + spin * 0.7, i * 0.7); dummy.scale.set(size * (0.8 + 0.5 * hash(i, 3)), size * (0.6 + 0.35 * hash(i, 4)), size * (0.75 + 0.45 * hash(i, 5))); dummy.updateMatrix(); o.setMatrixAt(i, dummy.matrix); };
const pile = heapOf({ parent: ground, x: PX, z: 0, seed: 5, count: 220, rx: RX, rz: RZ, h: H }); paint(pile.group.children.find((o) => o.isInstancedMesh));
const LYING = 620, lying = stones(LYING, pile.group), spots = Array.from({ length: LYING }, (_, i) => { const a = i * 2.39996 + hash(i, 51), q = i % 9 === 0 ? 1 + 0.16 * hash(i, 52) : 0.99 * Math.sqrt(hash(i, 52)), x = RX * q * Math.cos(a), z = RZ * q * Math.sin(a); return [x, z, pile.height(x, z), (0.025 + 0.085 * hash(i, 53) ** 2.2) * (q > 1 ? 0.6 : 1)]; });
const lay = (cut) => { spots.forEach(([x, z, h, size], i) => put(lying, i, x, Math.min(h, cut(x, z)) + size * 0.22, z, size)); lying.instanceMatrix.needsUpdate = true; };

// ---- The loose rock. bucket-rocks.js holds a physics run of every stone: pushed, scooped, carried and tipped.
// The heap itself never changes: its trench is always there, filled with these stones until the bucket takes them.
const cut = trench(noise); pile.shape(cut); lay(cut);
const raw = Uint8Array.from(atob(ROCKS), (c) => c.charCodeAt(0)), pos = new Int16Array(raw.buffer), LOAD = pos.length / 3 / (FRAMES + 1), carried = stones(LOAD, ground);
const P3 = (f, i) => { const k = 3 * (f * LOAD + i); return [pos[k] / 9000, pos[k + 1] / 9000, pos[k + 2] / 9000]; };
// Roll each stone by the distance it travels, less the ride it gets from the bucket
const spins = Array.from({ length: LOAD }, () => []), step = new THREE.Quaternion(), axis = new THREE.Vector3();
for (let i = 0; i < LOAD; i++) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(i * 1.3, i * 2.1, i * 0.7)), size = sizeOf(i);
  for (let f = 0; f <= FRAMES; f++) { spins[i].push(q.clone()); if (f === FRAMES) break; const [x, y, z] = P3(f, i), [x1, y1, z1] = P3(f + 1, i), a = f / FRAMES, b = (f + 1) / FRAMES, A = rad(curve(a, 3)), B = rad(curve(b, 3)), lx = x - curve(a, 1), ly = y - curve(a, 2), d = B - A, c = Math.cos(d), n = Math.sin(d);
    const rx = curve(b, 1) + lx * c - ly * n, ry = curve(b, 2) + lx * n + ly * c, riding = Math.hypot(rx - x1, ry - y1) < 0.03 && lx * lx + ly * ly < 1.7, dx = riding ? x1 - rx : x1 - x, dz = z1 - z, m = Math.hypot(dx, dz);
    if (riding) q.premultiply(step.setFromAxisAngle(axis.set(0, 0, 1), d)); if (m > 0.004) q.premultiply(step.setFromAxisAngle(axis.set(dz / m, 0, -dx / m), Math.min(1.2, 0.6 * m / size))); } }
// The run ends with stones lying in slightly different places, so each one eases into the spot where another began
const SETTLE = 0.86, next = (() => { const free = new Set(Array.from({ length: LOAD }, (_, i) => i)), out = []; const order = Array.from({ length: LOAD }, (_, i) => i).sort((a, b) => sizeOf(b) - sizeOf(a));
  for (const i of order) { const [x, y, z] = P3(FRAMES, i); let best = -1, near = 1e9; for (const j of free) { const [a, b, c] = P3(0, j), d = Math.hypot(a - x, b - y, c - z) + 4 * Math.abs(sizeOf(i) - sizeOf(j)); if (d < near) { near = d; best = j; } } free.delete(best); out[i] = best; } return out; })();
const shapeOf = (i, v) => { const k = sizeOf(i); return v.set(k * (0.95 + 0.35 * hash(i, 3)), k * (0.8 + 0.3 * hash(i, 4)), k * (0.9 + 0.4 * hash(i, 5))); }, tone = (i) => greys[Math.floor(hash(i, 77) * greys.length)], tint = new THREE.Color(), s2 = new THREE.Vector3();
const layLoad = (t) => { const f = t * FRAMES, n = Math.min(FRAMES - 1, Math.floor(f)), u = f - n, k = ease(t, SETTLE, 1);
  for (let i = 0; i < LOAD; i++) { const a = P3(n, i), b = P3(n + 1, i); dummy.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u); dummy.quaternion.copy(spins[i][n]).slerp(spins[i][n + 1], u); shapeOf(i, dummy.scale);
    if (k > 0) { const j = next[i], e = P3(0, j); const far = Math.hypot(e[0] - b[0], e[1] - b[1], e[2] - b[2]) > 0.3; dummy.scale.lerp(shapeOf(j, s2), k); if (far) { if (k > 0.5) dummy.position.set(...e); dummy.scale.multiplyScalar(Math.max(0.001, Math.abs(1 - 2 * k))); } else dummy.position.lerp(axis.set(...e), k); dummy.quaternion.slerp(spins[j][0], k); }
    dummy.updateMatrix(); carried.setMatrixAt(i, dummy.matrix); carried.setColorAt(i, k > 0 ? tint.copy(tone(i)).lerp(tone(next[i]), k) : tone(i)); }
  carried.instanceMatrix.needsUpdate = carried.instanceColor.needsUpdate = true; };

// Weld seams, worn bright edges, a warning plate, grease points and a hose bracket
{ const WELD = mat('#5d636a', 0.45, { metalness: 0.6 }), PLATE = mat('#f6c200', 0.45, { clean: true }), LABEL = mat('#eef0f1', 0.5, { clean: true });
  for (const s of [-1, 1]) { tube([V(0.1, -1.118, s * (W / 2 - 0.03)), V(0.3, -1.06, s * (W / 2 - 0.03)), V(0.392, -0.9, s * (W / 2 - 0.03)), V(0.412, -0.6, s * (W / 2 - 0.03)), V(0.34, -0.34, s * (W / 2 - 0.03)), V(0.2, -0.215, s * (W / 2 - 0.03))], 0.009, WELD, bucket); tube([V(-0.1, -0.19, s * 0.243), V(0.08, -0.185, s * 0.243), V(0.24, -0.2, s * 0.243)], 0.008, WELD, bucket); }
  box(0.02, 0.006, W - 0.06, S, bucket, -0.795, -1.1, 0, 0.001); for (const s of [-1, 1]) { box(0.2, 0.1, 0.003, K, arm, 1.3, 0.1, s * 0.1515, 0.001); box(0.186, 0.086, 0.004, LABEL, arm, 1.3, 0.1, s * 0.152, 0.001); box(0.05, 0.05, 0.005, PLATE, arm, 1.24, 0.1, s * 0.1525, 0.001).rotation.z = Math.PI / 4; for (const y of [0.12, 0.1, 0.08]) box(0.085, 0.007, 0.005, K, arm, 1.335, y, s * 0.1525, 0); }
  for (const [px, py] of [[0.02, 0.125], [0.5, 0.2]]) { const o = cyl(0.011, 0.045, S, arm, px, py, 0.08, 8); o.rotation.x = 0; }
  for (const s of [-1, 1]) for (const px of [0.62, 0.78]) cyl(0.017, 0.016, BOLT, arm, px, 0.0, s * 0.156, 6); }
const tooth = (t) => place(t, -1.1, -1.15);
// Stone dust, and grit that streams off the teeth
const DUSTY = '#b4b0a8', billow = dust(ground, SECONDS, DUSTY, [
  ...Array.from({ length: 16 }, (_, i) => { const s = 0.13 + 0.2 * i / 16, [x, y] = tooth(s); return [s, x - 0.1, Math.max(0.35, y) + 0.1, 1.0 * (hash(i, 84) - 0.5), 0.42 + 0.2 * hash(i, 85), 0.3]; }),
  ...Array.from({ length: 34 }, (_, i) => [0.665 + 0.075 * hash(i, 81), PX - 0.1 + 0.9 * (hash(i, 82) - 0.5), 0.75 + 0.2 * hash(i, 83), 0.9 * (hash(i, 84) - 0.5), 0.55 + 0.4 * hash(i, 85), 0.4])]);
const GRIT = 240, grit = stones(GRIT, ground), bitsOf = Array.from({ length: GRIT }, (_, i) => { const tip = i > 80, s = tip ? 0.625 + 0.1 * hash(i, 21) : 0.36 + 0.16 * hash(i, 21) ** 1.6, [x, y] = place(s, -1.0 + 0.5 * hash(i, 23), -1.12); return { s, x, y, z: (hash(i, 22) - 0.5) * W, vx: -0.3 * hash(i, 24), size: 0.006 + (tip ? 0.017 : 0.01) * hash(i, 25) ** 2 }; });
const cam = new THREE.PerspectiveCamera(17.6, 4 / 3, 0.1, 100); cam.position.set(-0.05, 4.9, 15.6); cam.lookAt(0.05, 1.6, 0);
function draw(t, show = true) {
  t = ((t % 1) + 1) % 1;
  const x = curve(t, 1), y = curve(t, 2), angle = rad(curve(t, 3)), dir = Math.atan2(5.3 - y, -2.7 - x);
  bucket.position.set(x, y, 0); bucket.rotation.z = angle; arm.position.set(x, y, 0); arm.rotation.z = dir; arm.scale.y = -1;
  layLoad(t); billow(t);
  bitsOf.forEach((g, i) => { const a = (t - g.s) * SECONDS, y = g.y - 4.9 * a * a, on = a > 0 && y > 0.45; put(grit, i, on ? g.x + g.vx * a : 0, on ? y : -5, g.z, on ? g.size : 0.0001, a * 9); }); grit.instanceMatrix.needsUpdate = true;
  scene.updateMatrixWorld(true);
  // Links between arm, bucket and ram: find the pin where they meet, on the outer side
  const P = ground.worldToLocal(at(arm, 0.5, 0.03)), Q = ground.worldToLocal(at(bucket, ...EAR)), gap = Q.clone().sub(P), half = gap.length() / 2, n = V(-gap.y, gap.x).normalize(), out = V(Math.sin(dir), -Math.cos(dir)); if (n.dot(out) < 0) n.negate();
  const J = P.clone().add(Q).multiplyScalar(0.5).add(n.multiplyScalar(Math.sqrt(Math.max(0.002, REACH * REACH - half * half)))), w = (p, z) => ground.localToWorld(V(p.x, p.y, z));
  span(links[0], P, J, -0.25); span(links[1], P, J, 0.25); span(links[2], Q, J, 0); pin.position.set(J.x, J.y, 0);
  aim(main, at(arm, 2.7, 0.62), w(J, 0), 1.5);
  if (show) shoot(cam);
}
if (worked) real({ scene, frame: ground, parts: [bucket, arm, ...links, pin], under: false, clean: true });
return { draw, view: { cam, ground, scene, render, keep: [bucket, arm, carried, ...links, pin], arm, joints: [...links, pin, main.g], settle: () => curve(0, 3) } };
}
