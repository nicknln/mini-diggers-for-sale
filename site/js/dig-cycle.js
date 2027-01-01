// Any of the diggers at work: it digs into a pile of soil, swings round and tips it out. Also holds it reaching up or out
import * as THREE from 'three';
import { real } from './real.js';
import { outdoors } from './sky.js';
import { join } from './join.js';



export const digCycle = (SECONDS) => ({ scene, render, V, add, DIRT, hash, noise, crumbs, put, at, rad, ease, heapOf, floor, patch, exhaust, dust, prints, jolt, root: digger, mover, upper, boom, dip, bucket, FX, FY, B, D, TZ: SIDE, set, linkage }) => {
const shoot = outdoors({ render, scene, size: 3.4, mid: [0.9, 1.5, 0], bright: 1.6 }), machine = [...digger.children, ...scene.children.filter((o) => o.isGroup && o !== digger)];

// Soil heap in the bucket
const dg = new THREE.SphereGeometry(1, 72, 40, 0, Math.PI * 2, 0, Math.PI / 1.7), dp = dg.attributes.position;
for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), y = dp.getY(i), z = dp.getZ(i), n = 1 + 0.06 * Math.sin(x * 11 + z * 7) + 0.05 * Math.sin(z * 17 + y * 9) + 0.035 * Math.sin(x * 29 - z * 23); dp.setXYZ(i, x * n * 0.25, y * n * 0.16, z * n * 0.175); }
dg.computeVertexNormals(); const heap = add(dg, DIRT, bucket, -0.22, -0.2); heap.rotation.z = 0.42;
for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.16 * Math.sqrt(i / 26); const o = add(new THREE.DodecahedronGeometry(0.008 + 0.016 * ((i * 7) % 5) / 5), DIRT, heap, r * 1.3 * Math.cos(a), 0.15 * Math.sqrt(Math.max(0, 1 - (r / 0.2) ** 2)), r * Math.sin(a) * 0.9); o.rotation.set(i, i * 2, 0); }

const Q = (B + D) / 3.32, out = (x) => FX + (x - 1.1) * Q, HEAP = out(3.2), PX = out(3.3), SWING = rad(-36), RX = 0.84;
const makeHeap = (x, z, seed, count) => heapOf({ parent: digger, x, z, seed, count, rx: RX, rz: 0.76, h: 0.54 });

// ---- Digging cycle. Each key: time, bucket pin x and y, bucket angle, bucket fill
const KEYS = [[0, 3.55, 1.5, 88, 0], [0.09, 3.5, 0.87, 80, 0], [0.24, 3.06, 0.7, 44, 0.75], [0.33, 3.06, 1.02, 4, 1], [0.44, 3.12, 1.75, -5, 1], [0.58, 3.4, 1.9, 2, 1], [0.7, 3.56, 1.87, 104, 0.1], [0.77, 3.56, 1.83, 110, 0], [0.9, 3.5, 1.8, 96, 0]].map(([t, x, ...k]) => [t, out(x), ...k]);
const turn = (t) => SWING * (ease(t, 0.36, 0.6) - ease(t, 0.76, 0.98));
// Smooth curve through the keys, looping
const curve = (t, k) => { const n = KEYS.length; let i = n - 1; while (KEYS[i][0] > t) i--; const get = (j) => { const w = Math.floor(j / n), q = KEYS[j - w * n]; return [q[0] + w, q[k]]; };
  const [t0, p0] = get(i - 1), [t1, p1] = get(i), [t2, p2] = get(i + 1), [t3, p3] = get(i + 2), h = t2 - t1, u = (t - t1) / h, m1 = (p2 - p0) / (t2 - t0) * h, m2 = (p3 - p1) / (t3 - t1) * h;
  return (2 * u ** 3 - 3 * u * u + 1) * p1 + (u ** 3 - 2 * u * u + u) * m1 + (3 * u * u - 2 * u ** 3) * p2 + (u ** 3 - u * u) * m2; };
const cam = new THREE.PerspectiveCamera(17.1, 4 / 3, 0.1, 100);
const FAR = 1.12; cam.position.set(1.22, 4.15, 15.5).multiplyScalar(FAR); cam.lookAt(1.22 * FAR, 0.95 * FAR, 0); // stands a little further back than the picture behind was drawn for, so the roof fits
floor(); for (const s of [-1, 1]) patch(digger, 0, -0.002, s * SIDE, 2.3, 0.6, 0.62, 0.55); patch(digger, 0.1, -0.003, 0, 2.9, 2.2, 0.34, 0.3);
digger.rotation.y = rad(-30);
const pile = makeHeap(PX, 0, 0, 420), tipped = makeHeap(HEAP * Math.cos(SWING), -HEAP * Math.sin(SWING), 11, 300);
// Where the bucket teeth are at time t
const teeth = (t) => { const a = rad(curve(t, 3)); return [curve(t, 1) - 0.64 * Math.cos(a) + 0.34 * Math.sin(a), curve(t, 2) - 0.64 * Math.sin(a) - 0.34 * Math.cos(a)]; };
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
    return Math.max(0.03, y) + Math.max(0, Math.abs(z - 0.03) - 0.24) * 1.3 + 0.07 * (noise(x * 9, z * 9) - 0.4) + 0.03 * noise(x * 27, z * 27) + 0.62 * refill; });
};
// Loose soil in the air: most when the bucket tips, a little dribbling off as it lifts
const FALL = 170, falling = crumbs(FALL, digger);
const drops = Array.from({ length: FALL }, (_, i) => { const tip = i >= 30; return { s: tip ? 0.625 + 0.085 * hash(i, 21) : 0.29 + 0.13 * hash(i, 21), z: (hash(i, 22) - 0.5) * 0.38, back: (hash(i, 23) - 0.5) * 0.22, vx: -0.35 * hash(i, 24), size: tip ? 0.008 + 0.036 * hash(i, 25) ** 3 : 0.006 + 0.01 * hash(i, 25), end: tip ? 0.3 : 0.05 }; });
// Engine, dust and the crumbs that roll down the new heap
const smoke = exhaust(digger, SECONDS), TX = HEAP * Math.cos(SWING), TZ = -HEAP * Math.sin(SWING);
const billow = dust(digger, SECONDS, '#a98d6d', [...Array.from({ length: 26 }, (_, i) => [0.655 + 0.07 * hash(i, 81), TX + 0.5 * (hash(i, 82) - 0.5), 0.12 + 0.25 * hash(i, 83), TZ + 0.5 * (hash(i, 84) - 0.5), 0.5 + 0.35 * hash(i, 85), 0.34]), ...Array.from({ length: 10 }, (_, i) => [0.1 + 0.14 * hash(i, 86), PX - 0.3 + 0.5 * hash(i, 87), 0.3, 0.4 * (hash(i, 88) - 0.5), 0.34, 0.2])]);
const ROLL = 90, rolling = crumbs(ROLL, digger); rolling.userData.shade = true;
for (const s of [-1, 1]) prints(digger, -1.95, -0.4, s * SIDE, 0.38, 0.137, 0.34);
const start = [curve(0, 1), curve(0, 2), curve(0, 3), 0], up = [FX + 0.58 * (B + D), FY + 0.77 * (B + D), 20, 0], far = [FX + 0.95 * (B + D), 1.12, 62, 0];
function draw(t, hold) {
  t = ((t % 1) + 1) % 1;
  // Work back from where the bucket pin should be to the two arm angles
  const held = hold, [hx, hy, ha, hs] = held ?? [curve(t, 1), curve(t, 2), curve(t, 3), turn(t) / SWING], dx = hx - FX, dy = hy - FY, len = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + Math.acos((B * B + len * len - D * D) / (2 * B * len));
  const d = Math.atan2(dy - B * Math.sin(a), dx - B * Math.cos(a));
  upper.rotation.y = SWING * hs; const deg = 180 / Math.PI, near = (v) => v - 360 * Math.round((v - 90) / 360);
  const fill = Math.min(1, Math.max(0, curve(t, 4))); heap.visible = fill > 0.04; heap.scale.set(0.55 + 0.45 * fill, Math.max(0.05, fill), 0.7 + 0.3 * fill);
  cutPile(t);
  const grown = 0.6 + 0.14 * (ease(t, 0.65, 0.78) + (t < 0.6 ? 1 - ease(t, 0, 0.5) : 0)); tipped.group.scale.set(grown, grown * 0.95, grown);
  // The body leans as it pulls, rocks when the swing stops, and trembles with the engine
  const pull = ease(t, 0.1, 0.2) - ease(t, 0.3, 0.4), sec = t * SECONDS; upper.rotation.z = -0.011 * pull - 0.007 * jolt(t, 0.4, SECONDS); upper.rotation.x = 0.009 * jolt(t, 0.585, SECONDS, 7) - 0.009 * jolt(t, 0.965, SECONDS, 7); upper.position.y = 0.0016 * Math.sin(sec * 62);
  for (let i = 0; i < ROLL; i++) { const s = 0.665 + 0.07 * hash(i, 51), u = (t - s) * SECONDS / (0.7 + 0.7 * hash(i, 52)), a = hash(i, 53) * 6.283, k = Math.min(1, Math.max(0, u)), q = 0.1 + (0.45 + 0.62 * hash(i, 54)) * (1 - (1 - k) ** 2), x = q * RX * Math.cos(a), z = q * 0.76 * Math.sin(a), size = (0.007 + 0.02 * hash(i, 55) ** 3) * (u > 0 ? 1 - ease(t, 0.9, 1) : 0); put(rolling, i, TX + x * grown, Math.max(0, tipped.height(x, z)) * grown * 0.95 + size * 0.5, TZ + z * grown, size, q * 14); } rolling.instanceMatrix.needsUpdate = true;
  set(a * deg, (d - a) * deg, Math.min(140, near(ha - d * deg))); scene.updateMatrixWorld(true); smoke(t, at(upper, -1.02, 1.3, -0.3), 0.3 + 0.55 * pull + 0.3 * (ease(t, 0.36, 0.44) - ease(t, 0.52, 0.6))); billow(t);
  drops.forEach((d, i) => { const age = (t - d.s) * SECONDS; let size = 0, x = 0, y = 0, z = 0;
    if (age > 0 && age < 0.8) { const [tx, ty] = teeth(d.s), h = turn(d.s), fx = tx + d.back + 0.1 + d.vx * age; y = ty + 0.06 - 4.2 * age * age; if (y > d.end) { size = d.size; x = fx * Math.cos(h) + d.z * Math.sin(h); z = d.z * Math.cos(h) - fx * Math.sin(h); } }
    put(falling, i, x, y, z, size, age * 5); }); falling.instanceMatrix.needsUpdate = true;
  shoot(cam);
}
real({ scene, frame: digger, parts: machine, clean: true });
join(mover, [upper]); join(upper, [boom]); join(boom, [dip]); join(dip, [bucket, ...linkage]); join(bucket, [heap]);
return { draw, start, up, far, root: digger, carry: upper };
};
