// Compact excavator, side profile drawn with x forward and y up.
// pose(lift, roll): lift 0 = bucket down, 1 = bucket raised; roll 0..1 = one track-pad pitch of travel.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setClearColor(0, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.append(renderer.domElement);
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.6;
const sun = new THREE.DirectionalLight('#fff4e0', 2.3);
sun.position.set(2.5, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 4; sun.shadow.normalBias = 0.015;
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
scene.add(sun);

const mat = (color, roughness = 0.4, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...o });
const Y = mat('#f7ab00', 0.34, { clearcoat: 0.6, clearcoatRoughness: 0.2 }), K = mat('#2b3138', 0.55), T = mat('#1b1f24', 0.85),
  S = mat('#e3e8ec', 0.18, { metalness: 0.75 }), G = mat('#5b6670', 0.45, { metalness: 0.4 }), SEAT = mat('#15181c', 0.7),
  DIRT = mat('#6f4a2d', 1), LAMP = mat('#fff6dc', 0.1), AMBER = mat('#ff7a00', 0.2),
  GLASS = mat('#a9cfe0', 0.04, { transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const add = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = m !== GLASS; o.receiveShadow = true; p.add(o); return o; };
const poly = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? (p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p)) : s.moveTo(...p)); s.closePath(); return s; };
// Extrude a side profile across z, centred, with a crisp chamfer
const ext = (shape, d, m, p, z = 0, b = 0.014) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 28 }); g.translate(0, 0, -(d - 2 * b) / 2); return add(g, m, p, 0, 0, z); };
// Extrude a plan (x, z) upwards
const plan = (shape, h, m, p, y, b = 0.02) => { const o = ext(shape, h, m, p, 0, b); o.geometry.rotateX(-Math.PI / 2); o.position.y = y + h / 2; return o; };
const rect = (w, h) => poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]);
const box = (w, h, d, m, p, x, y, z = 0, b = 0.01) => { const o = ext(rect(w, h), d, m, p, z, b); o.position.x = x; o.position.y = y; return o; };
const cyl = (r, d, m, p, x, y, z = 0, n = 36) => { const o = add(new THREE.CylinderGeometry(r, r, d, n), m, p, x, y, z); o.rotation.x = Math.PI / 2; return o; };
const tube = (pts, r, m, p) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8), m, p);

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
}
box(1.0, 0.2, 0.95, K, digger, 0, 0.46); cyl(0.42, 0.14, G, digger, 0, 0.63).rotation.x = 0;
// Dozer blade
for (const z of [-0.36, 0.36]) ext(poly([[0.4, 0.42], [1.62, 0.26], [1.62, 0.36], [0.4, 0.54]]), 0.07, K, digger, z);
ext(poly([[1.66, 0.06], [1.72, 0.05], [1.65, 0.3, 1.74, 0.56], [1.68, 0.57], [1.585, 0.3, 1.66, 0.06]]), 1.66, Y, digger, 0, 0.008);
box(0.05, 0.06, 1.68, G, digger, 1.695, 0.075);

// ---- Upper structure
const deck = new THREE.Shape(); deck.moveTo(0.78, -0.62); deck.lineTo(0.78, 0.62); deck.lineTo(-0.5, 0.7); deck.absarc(-0.5, 0, 0.78, Math.PI * 0.6, Math.PI * 1.4); deck.lineTo(-0.5, -0.7); deck.closePath();
plan(deck, 0.13, K, digger, 0.69);
const body = new THREE.Shape(); body.moveTo(0.74, -0.58); body.lineTo(0.74, 0.58); body.lineTo(-0.5, 0.69); body.absarc(-0.5, 0, 0.76, Math.PI * 0.6, Math.PI * 1.4); body.lineTo(-0.5, -0.69); body.closePath();
plan(body, 0.36, Y, digger, 0.82);
const hood = new THREE.Shape(); hood.moveTo(-0.52, -0.66); hood.lineTo(-0.52, 0.66); hood.absarc(-0.5, 0, 0.73, Math.PI * 0.6, Math.PI * 1.4); hood.closePath();
plan(hood, 0.5, Y, digger, 1.19, 0.035);
const rear = new THREE.Shape(); rear.absarc(-0.5, 0, 0.79, Math.PI * 0.68, Math.PI * 1.32); rear.closePath(); plan(rear, 0.24, K, digger, 0.86);
for (let i = 0; i < 6; i++) box(0.15, 0.022, 0.03, T, digger, -0.625, 1.32 + i * 0.05, 0.672, 0.004).rotation.y = -0.09;
box(0.012, 0.32, 0.02, T, digger, -0.42, 1.0, 0.676, 0.002).rotation.y = 0;
cyl(0.04, 0.34, K, digger, -0.82, 1.82, -0.36).rotation.x = 0;
// ---- Cab
const cab = new THREE.Group(); cab.position.set(0, 1.18, 0); digger.add(cab);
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
cyl(0.055, 0.03, K, cab, -0.3, 1.475).rotation.x = 0; cyl(0.045, 0.1, AMBER, cab, -0.3, 1.54).rotation.x = 0;
for (const z of [-0.38, 0.38]) { box(0.08, 0.09, 0.15, K, cab, 0.6, 1.5, z); box(0.012, 0.065, 0.12, LAMP, cab, 0.645, 1.5, z, 0.003); }
box(0.4, 0.12, 0.46, SEAT, cab, -0.14, 0.3); box(0.12, 0.56, 0.44, SEAT, cab, -0.32, 0.6).rotation.z = 0.12; box(0.09, 0.16, 0.26, SEAT, cab, -0.37, 0.96); box(0.34, 0.24, 0.42, K, cab, -0.14, 0.14);
for (const z of [-0.3, 0.3]) { box(0.36, 0.05, 0.1, SEAT, cab, 0.02, 0.48, z); cyl(0.013, 0.2, K, cab, 0.2, 0.58, z).rotation.x = 0; cyl(0.026, 0.06, SEAT, cab, 0.2, 0.69, z).rotation.x = 0; }
tube([V(0.62, 0.95, hw + 0.03), V(0.74, 1.0, hw + 0.14), V(0.74, 1.08, hw + 0.16)], 0.01, K, cab); box(0.03, 0.2, 0.13, K, cab, 0.74, 1.1, hw + 0.17);

// ---- Boom swing bracket and arm
const FX = 1.0, FY = 0.98;
for (const z of [-0.19, 0.19]) ext(poly([[0.7, 0.66], [1.06, 0.62], [1.12, 0.72], [1.09, 1.04], [1.0, 1.08], [0.9, 1.02], [0.7, 0.96]]), 0.05, K, digger, z);
cyl(0.09, 0.42, K, digger, 0.84, 0.82).rotation.x = 0;
const B = 2.0, D = 1.15;
const boom = new THREE.Group(); boom.position.set(FX, FY, 0); digger.add(boom);
ext(poly([[-0.07, -0.06], [0.05, -0.08], [0.45, 0.16, 0.86, 0.3], [1.0, 0.31], [1.5, 0.16, B + 0.02, -0.08], [B + 0.09, 0], [B + 0.02, 0.085], [1.5, 0.42, 1.06, 0.6], [0.84, 0.6], [0.3, 0.42, -0.07, 0.07]]), 0.24, Y, boom, 0, 0.012);
for (const z of [-0.135, 0.135]) { ext(poly([[0.82, 0.54], [1.06, 0.54], [0.99, 0.72], [0.9, 0.72]]), 0.03, Y, boom, z * 0.7, 0.006); ext(poly([[0.72, 0.28], [1.0, 0.33], [0.9, 0.14], [0.82, 0.12]]), 0.03, Y, boom, z * 0.75, 0.006); }
for (const [x, y, w] of [[0, 0, 0.46], [B, 0, 0.36], [0.945, 0.67, 0.27], [0.86, 0.19, 0.28]]) { cyl(0.05, w, K, boom, x, y); cyl(0.028, w + 0.02, S, boom, x, y, 0, 20); }
for (const z of [-0.05, 0, 0.05]) tube([V(0.02, 0.12, z), V(0.4, 0.5, z), V(0.9, 0.645, z), V(1.3, 0.56, z), V(1.85, 0.2, z)], 0.014, T, boom);
const dip = new THREE.Group(); dip.position.x = B; boom.add(dip);
ext(poly([[-0.36, 0.05], [-0.1, -0.09], [0.04, -0.09], [D, -0.06], [D + 0.06, 0], [D, 0.06], [0.12, 0.17], [-0.34, 0.15]]), 0.17, Y, dip, 0, 0.012);
for (const [x, y, w] of [[-0.31, 0.1, 0.24], [0.16, 0.21, 0.24], [D - 0.22, 0, 0.26]]) { cyl(0.042, w, K, dip, x, y); cyl(0.022, w + 0.02, S, dip, x, y, 0, 18); }
for (const z of [-0.07, 0.07]) ext(poly([[0.08, 0.12], [0.24, 0.12], [0.2, 0.26], [0.12, 0.26]]), 0.025, Y, dip, z, 0.005);

// ---- Bucket: pin at the origin, mouth opening up when curled
const bucket = new THREE.Group(); bucket.position.x = D; dip.add(bucket);
const W = 0.74, prof = [[0.09, 0.05], [0.13, -0.12], [0.12, -0.42, -0.12, -0.52], [-0.4, -0.58, -0.66, -0.3]];
const wall = poly([...prof, [-0.63, -0.27], [-0.4, -0.52, -0.13, -0.47], [0.075, -0.38, 0.085, -0.12], [0.05, 0.05]]);
ext(wall, W, K, bucket, 0, 0.006);
for (const s of [-1, 1]) ext(poly([...prof, [-0.3, -0.13, 0.02, 0.0]]), 0.035, K, bucket, s * (W / 2 - 0.018), 0.006);
box(0.12, 0.05, W + 0.02, G, bucket, -0.655, -0.285, 0).rotation.z = 2.4;
for (const z of [-0.3, -0.1, 0.1, 0.3]) { const o = ext(poly([[0, -0.035], [0.2, -0.008], [0.2, 0.008], [0, 0.035]]), 0.07, S, bucket, z, 0.004); o.position.set(-0.66, -0.29, z); o.rotation.z = 2.35; }
for (const z of [-0.1, 0.1]) ext(poly([[-0.07, 0.03], [0.0, 0.08], [0.2, 0.06], [0.26, -0.02], [0.14, -0.16], [0.03, -0.1]]), 0.04, K, bucket, z);
cyl(0.04, 0.27, S, bucket, 0, 0, 0, 20); cyl(0.036, 0.27, S, bucket, 0.19, 0.0, 0, 20);
// Soil heap
const dg = new THREE.SphereGeometry(1, 72, 40, 0, Math.PI * 2, 0, Math.PI / 1.7), dp = dg.attributes.position;
for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), y = dp.getY(i), z = dp.getZ(i), n = 1 + 0.06 * Math.sin(x * 11 + z * 7) + 0.05 * Math.sin(z * 17 + y * 9) + 0.035 * Math.sin(x * 29 - z * 23); dp.setXYZ(i, x * n * 0.3, y * n * 0.2, z * n * 0.325); }
dg.computeVertexNormals(); const heap = add(dg, DIRT, bucket, -0.27, -0.24); heap.rotation.z = 0.42;
for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.24 * Math.sqrt(i / 26); const o = add(new THREE.DodecahedronGeometry(0.02 + 0.022 * ((i * 7) % 5) / 5), DIRT, heap, r * Math.cos(a), 0.19 * Math.sqrt(Math.max(0, 1 - (r / 0.31) ** 2)), r * Math.sin(a) * 1.05); o.rotation.set(i, i * 2, 0); }

// ---- Rams and links, re-aimed every pose
const ram = (r) => { const g = new THREE.Group(); scene.add(g); const mk = (rr, m) => add(new THREE.CylinderGeometry(rr, rr, 1, 28), m, g); return { g, r, barrel: mk(r, K), rod: mk(r * 0.5, S), cap: mk(r * 1.18, G) }; };
const aim = (o, p, q, fixed) => { const d = q.clone().sub(p), len = d.length(); o.g.position.copy(p); o.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.barrel.scale.y = fixed; o.barrel.position.y = fixed / 2; o.rod.scale.y = len; o.rod.position.y = len / 2; o.cap.scale.y = 0.06; o.cap.position.y = fixed; };
const boomRam = ram(0.062), dipRam = ram(0.055), bucketRam = ram(0.045), links = [ram(0.025), ram(0.025), ram(0.025), ram(0.025)];
const rad = THREE.MathUtils.degToRad, mix = THREE.MathUtils.lerp;
export function pose(lift, roll = 0, yaw = null) {
  const e = lift * lift * (3 - 2 * lift), a = rad(mix(21, 50, e)), d = rad(mix(-93, -46, e));
  boom.rotation.z = a; dip.rotation.z = d - a; bucket.rotation.z = -d + rad(mix(-12, -14, e));
  digger.rotation.y = rad(yaw ?? mix(-38, -28, lift));
  for (const [o, i] of pads) { const [x, y, r] = onTrack((i + roll) * per / N, R + 0.018); o.position.set(x, y, 0); o.rotation.z = r; }
  for (const w of wheels) w.rotation.z = -roll * per / N / R;
  scene.updateMatrixWorld(true);
  const at = (o, x, y, z = 0) => o.localToWorld(V(x, y, z));
  aim(boomRam, at(digger, 1.09, 0.7), at(boom, 0.86, 0.19), 0.52);
  aim(dipRam, at(boom, 0.945, 0.67), at(dip, -0.31, 0.1), 0.6);
  // Bucket link pin sits between the bucket ear and the idler on the dipper
  const ear = dip.worldToLocal(at(bucket, 0.19, 0)), piv = V(D - 0.22, 0), mid = ear.clone().add(piv).multiplyScalar(0.5), n = V(ear.y - piv.y, piv.x - ear.x).normalize(); if (n.y < 0) n.negate();
  const pin = mid.add(n.multiplyScalar(0.17));
  aim(bucketRam, at(dip, 0.16, 0.21), at(dip, pin.x, pin.y), 0.42);
  [-0.11, 0.11].forEach((z, i) => { const p = at(dip, pin.x, pin.y, z); aim(links[i], at(dip, piv.x, piv.y, z), p, 0.1); aim(links[i + 2], at(dip, ear.x, ear.y, z), p, 0.1); });
}
const cam = new THREE.PerspectiveCamera(15.2, 4 / 3, 0.1, 100);
export function render(lift, w, h, roll = 0, yaw = null) {
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.domElement.style.width = '1000px';
  cam.aspect = w / h; cam.position.set(0.78, 4.4, 15); cam.lookAt(0.78, 1.42, 0); cam.updateProjectionMatrix();
  pose(lift, roll, yaw); renderer.render(scene, cam);
}
async function save(name, count, w, h, fn) {
  for (let i = 0; i < count; i++) {
    fn(i / count, i / (count - 1), w * 2, h * 2);
    const c = new OffscreenCanvas(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(renderer.domElement, 0, 0, w, h);
    await fetch(`/save/${name}-${String(i).padStart(2, '0')}.png`, { method: 'POST', body: await c.convertToBlob({ type: 'image/png' }) });
  }
  return count;
}
Object.assign(window, { render, save });
render(0.5, 2000, 1500);
