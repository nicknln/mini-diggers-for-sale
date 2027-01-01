// Leiteng silent generator on its pallet, modelled from the yard photo. 1 unit = 1 metre. z points out of the control end.
import * as THREE from 'three';
import { createStage } from './machine-kit.js';
import { turntable } from './turn.js';
import { real } from './real.js';
import { outdoors } from './sky.js';

export const SECONDS = 18;

export function createGenerator(canvas) {
const { scene, sun, render, mat, S, G, V, add, poly, ext, plan, box, cyl, tube, hash, floor, patch, rad, ease, at, exhaust } = createStage(canvas);
const YARD = canvas.dataset.scene === 'yard'; // YARD: running on the home page
sun.position.set(-1.5, 7, 6.5); sun.shadow.normalBias = 0.008;
const OR = mat('#f39200', 0.42, { clearcoat: 0.25, clearcoatRoughness: 0.22 }), K = mat('#15181c', 0.42, { clearcoat: 0.35, clearcoatRoughness: 0.3, clean: true }), DARK = mat('#0c0d0f', 0.9, { clean: true }), PANEL = mat('#111316', 0.35, { clean: true, clearcoat: 0.5 }), CHROME = mat('#c9cfd4', 0.24, { metalness: 0.85 }), ZINC = mat('#b4b9bd', 0.38, { metalness: 0.7 }), LATCH = mat('#aab0b5', 0.36, { metalness: 0.6 }),
  WOOD = mat('#c39a63', 0.85), WOOD2 = mat('#ad8450', 0.88), WHITE = mat('#eef0f1', 0.4, { clean: true }), RED = mat('#d3222a', 0.35, { clean: true }), RUBBER = mat('#1b1d20', 0.8, { clean: true }), GLASS = mat('#9fb0bd', 0.05, { transparent: true, opacity: 0.13, clean: true, clearcoat: 1 });
const LID = mat('#c96f00', 0.7); // faces straight up, so it would wash out in the daylight
const shoot = outdoors({ render, scene, size: 2, mid: [-0.3, 0.8, 0], bright: 1.3 });
const root = new THREE.Group(); scene.add(root);
const print = (w, h, draw, p, x, y, z, o = {}) => { const c = Object.assign(document.createElement('canvas'), { width: 1024, height: Math.round(1024 * h / w) }), q = c.getContext('2d'); draw(q, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, ...o }), p, x, y, z); m.castShadow = false; return m; };
const font = (x, size, weight = 700) => { x.font = `${weight} ${size}px Archivo, Arial, sans-serif`; };

// ---- Pallet
const W = 0.78, L = 1.24, Y0 = 0.262, H = 0.84, TOP = Y0 + H, FRONT = L / 2; // width, length, where the orange starts, its height
for (let i = 0; i < 9; i++) box(0.95, 0.02, 0.1, i % 3 === 1 ? WOOD2 : WOOD, root, 0, 0.122, -0.56 + i * 0.14, 0.002);
for (const x of [-0.42, 0, 0.42]) { box(0.1, 0.018, 1.22, WOOD2, root, x, 0.103, 0, 0.002); box(0.1, 0.018, 1.22, WOOD, root, x, 0.009, 0, 0.002); for (const z of [-0.54, 0, 0.54]) box(0.1, 0.078, 0.14, z ? WOOD : WOOD2, root, x, 0.056, z, 0.003); }

// ---- Black skid with its slots, foot flange and lifting eyes
box(W - 0.05, 0.13, L - 0.06, K, root, 0, 0.197, 0, 0.006); box(W + 0.03, 0.012, L + 0.05, K, root, 0, 0.139, 0, 0.004);
for (const e of [-1, 1]) for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) box(0.048, 0.01, 0.004, DARK, root, (i - 4) * 0.066 + 0.01, 0.168 + j * 0.02, e * (L / 2 - 0.0295), 0.001);
for (const s of [-1, 1]) { box(0.012, 0.03, L, K, root, s * (W / 2 - 0.006), 0.155, 0, 0.003); for (const z of [-0.5, 0.52]) { box(0.016, 0.1, 0.075, K, root, s * (W / 2 - 0.004), 0.196, z, 0.004); cyl(0.018, 0.005, DARK, root, s * (W / 2 + 0.005), 0.2, z, 24).rotation.set(0, Math.PI / 2, 0); } for (const z of [-0.57, 0.6]) cyl(0.011, 0.012, CHROME, root, s * (W / 2 - 0.0), 0.151, z, 6).rotation.x = 0; }

// ---- Orange casing, in slices so the window and the sockets can sit back from the front
const R = 0.06, hw = W / 2, hl = L / 2, back = [[-hw + 0.02, -hl], [-hw, -hl, -hw, -hl + 0.02]], sideL = [[-hw, hl - R], [-hw, hl, -hw + R, hl]], sideR = [[hw - R, hl], [hw, hl, hw, hl - R]], end = [[hw, -hl + 0.02], [hw, -hl, hw - 0.02, -hl]];
// notch: from and to across the front, and how deep
const slice = (y0, y1, notch) => plan(poly([...back, ...sideL, ...(notch ? [[notch[0], hl], [notch[0], hl - notch[2]], [notch[1], hl - notch[2]], [notch[1], hl]] : []), ...sideR, ...end].map((p) => p.length === 4 ? [p[0], -p[1], p[2], -p[3]] : [p[0], -p[1]])), y1 - y0, OR, root, y0, 0);
const Yf = (f) => Y0 + H * f, WIN = [0.6, 0.87], SOC = [0.425, 0.565];
slice(Y0, Yf(SOC[0])); slice(Yf(SOC[0]), Yf(SOC[1]), [-hw + 0.045, 0.1, 0.085]); slice(Yf(SOC[1]), Yf(WIN[0])); slice(Yf(WIN[0]), Yf(WIN[1]), [-0.27, 0.235, 0.05]); slice(Yf(WIN[1]), TOP);
// roof: a thin lip, pressed trays, seams and the black plugs over the lifting points
plan(poly([...back, ...sideL, ...sideR, ...end].map((p) => p.length === 4 ? [p[0], -p[1], p[2], -p[3]] : [p[0], -p[1]])), 0.012, LID, root, TOP + 0.005, 0.005);
for (const [x0, x1, z0, z1] of [[-0.29, 0.29, -0.5, -0.1], [-0.29, 0.29, 0.0, 0.34]]) for (const [x, z, w, d] of [[(x0 + x1) / 2, z0, x1 - x0, 0.005], [(x0 + x1) / 2, z1, x1 - x0, 0.005], [x0, (z0 + z1) / 2, 0.005, z1 - z0], [x1, (z0 + z1) / 2, 0.005, z1 - z0]]) box(w, 0.003, d, DARK, root, x, TOP + 0.0105, z, 0);
box(0.56, 0.008, 0.38, LID, root, 0, TOP + 0.013, -0.3, 0.003); box(0.56, 0.008, 0.32, LID, root, 0, TOP + 0.013, 0.17, 0.003);
for (const [x, z] of [[-0.335, -0.55], [0.335, -0.55], [-0.335, 0.0], [0.335, 0.0], [-0.33, 0.44], [0.33, 0.44], [-0.27, 0.56], [0.27, 0.56], [0, 0.56], [0, -0.56]]) { cyl(0.025, 0.006, RUBBER, root, x, TOP + 0.013, z, 28).rotation.x = 0; cyl(0.019, 0.01, RUBBER, root, x, TOP + 0.014, z, 28).rotation.x = 0; }

// ---- Square vents, cut through the sheet
const vents = (p, cx, cy, cols, rows, w = 0.026, h = 0.026, gap = 0.0095) => { const n = cols * rows, o = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, 0.003), DARK, n), m = new THREE.Matrix4(); let k = 0; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) o.setMatrixAt(k++, m.makeTranslation(cx + (i - (cols - 1) / 2) * (w + gap), cy + (j - (rows - 1) / 2) * (h + gap), 0.0006)); o.frustumCulled = false; p.add(o);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const q = box(w, 0.0035, 0.0036, OR, p, cx + (i - (cols - 1) / 2) * (w + gap), cy + (j - (rows - 1) / 2) * (h + gap) - h / 2 + 0.0017, 0.0008, 0); q.castShadow = false; } return o; };
const bolt = (p, x, y, z, r = 0.011) => { cyl(r * 1.45, 0.003, ZINC, p, x, y, z + 0.0015, 24); cyl(r, 0.01, CHROME, p, x, y, z + 0.007, 6); cyl(r * 0.5, 0.012, CHROME, p, x, y, z + 0.008, 14); };
const hinge = (p, x, y, w = 0.05, h = 0.066, screws = true) => { box(w, h, 0.007, K, p, x, y, 0.0035, 0.002); cyl(0.0065, h, K, p, x, y, 0.009, 14).rotation.x = 0; if (screws) for (const a of [-1, 1]) for (const b of [-1, 1]) { const o = cyl(0.0062, 0.004, CHROME, p, x + a * w * 0.29, y + b * h * 0.27, 0.0085, 16); o.castShadow = false; } };
const seam = (p, x, y, w, h) => { const o = box(w, h, 0.0022, DARK, p, x, y, 0.0004, 0); o.castShadow = false; return o; };

// ---- Long sides. The near one follows the photo; the far one is taken to match
for (const s of [-1, 1]) {
  const p = new THREE.Group(); p.rotation.y = s * Math.PI / 2; p.position.x = s * hw; root.add(p); const X = (u) => -s * (-L / 2 + u * L), D1 = 0.07, D2 = 0.42, D3 = 0.8, lo = Yf(0.045), hi = Yf(0.865), mid = (lo + hi) / 2, d = -s; // d: +1 when the control end is on the right
  const flat = (u) => X(u);
  seam(p, flat((D1 + D3) / 2), hi, (D3 - D1) * L, 0.0045); seam(p, flat((D1 + D3) / 2), lo, (D3 - D1) * L, 0.0045); for (const u of [D1, D2, D3]) seam(p, flat(u), mid, 0.0045, hi - lo); seam(p, flat(D3), (hi + TOP) / 2, 0.003, TOP - hi);
  for (const [a, b] of [[D1, D2], [D2, D3]]) { const o = ext(poly([[-((b - a) * L / 2) + 0.005, -(hi - lo) / 2 + 0.005], [(b - a) * L / 2 - 0.005, -(hi - lo) / 2 + 0.005], [(b - a) * L / 2 - 0.005, (hi - lo) / 2 - 0.005], [-((b - a) * L / 2) + 0.005, (hi - lo) / 2 - 0.005]]), 0.006, OR, p, 0.0015, 0.0022); o.position.x = flat((a + b) / 2); o.position.y = mid; }
  const face = new THREE.Group(); face.position.z = 0.005; p.add(face); // on the doors
  // lifting notch in the top edge, with its bar
  box(0.1, 0.055, 0.004, DARK, p, flat(0.43), TOP - 0.02, 0.0002, 0.001); { const o = cyl(0.01, 0.1, OR, p, flat(0.43), TOP - 0.018, 0.004, 18); o.rotation.set(0, 0, Math.PI / 2); } box(0.1, 0.006, 0.008, OR, p, flat(0.43), TOP - 0.049, 0.002, 0.001);
  // hinges: three pairs, then the recessed latch
  for (const f of [0.19, 0.72]) hinge(p, flat(D1), Yf(f), 0.03, 0.062, false); for (const f of [0.22, 0.69]) { hinge(p, flat(D3), Yf(f), 0.042, 0.082, false); cyl(0.0085, 0.078, K, p, flat(D3) + d * 0.004, Yf(f), 0.012, 16).rotation.x = 0; }
  { const x = flat(D2) + d * 0.058, y = Yf(0.47), fr = poly([[-0.045, -0.068], [-0.045, -0.078, -0.035, -0.078], [0.035, -0.078], [0.045, -0.078, 0.045, -0.068], [0.045, 0.068], [0.045, 0.078, 0.035, 0.078], [-0.035, 0.078], [-0.045, 0.078, -0.045, 0.068]]); const a = ext(fr, 0.009, K, face, 0.004, 0.0025); a.position.x = x; a.position.y = y; box(0.066, 0.125, 0.003, DARK, face, x, y, 0.0092, 0.001); box(0.044, 0.098, 0.012, K, face, x + 0.003, y - 0.004, 0.012, 0.004); box(0.014, 0.08, 0.008, K, face, x - 0.016, y - 0.002, 0.02, 0.003); cyl(0.008, 0.006, CHROME, face, x + 0.008, y + 0.03, 0.019, 18); }
  vents(face, flat(D1) + d * 0.072, Yf(0.47), 2, 7); vents(face, flat(D3) - d * 0.085, Yf(0.35), 3, 8, 0.026, 0.024); vents(p, flat(0.875), Yf(0.535), 4, 6, 0.024, 0.0205, 0.0085); vents(p, flat(0.875), Yf(0.145), 4, 6, 0.024, 0.0205, 0.0085);
  // stickers: maker's plate, AVR and CE marks, instructions, warning and Silent badge
  print(0.19, 0.15, (x, w, h) => { x.fillStyle = '#1b1511'; x.lineWidth = h * 0.035; x.strokeStyle = '#1b1511'; x.beginPath(); x.arc(w * 0.17, h * 0.32, h * 0.19, 0.5, 5.6); x.stroke(); x.fillStyle = '#c8321d'; font(x, h * 0.26, 800); x.fillText('L', w * 0.06, h * 0.42); x.fillStyle = '#1b1511'; x.fillText('tp', w * 0.17, h * 0.42); font(x, h * 0.2, 800); x.fillText('LEITENG', w * 0.42, h * 0.4, w * 0.56); font(x, h * 0.095, 600); x.fillText('SILENT DIESEL GENERATOR', w * 0.06, h * 0.82, w * 0.9); x.fillRect(w * 0.42, h * 0.47, w * 0.56, h * 0.018); }, face, flat(0.215), Yf(0.77), 0.004);
  const page = (x, w, h, lines, y0) => { x.fillStyle = '#555'; for (let i = 0; i < lines; i++) x.fillRect(w * 0.1, y0 + i * h * 0.045, w * (0.55 + 0.25 * hash(i, 5)), h * 0.013); };
  print(0.135, 0.2, (x, w, h) => { x.fillStyle = '#f4f4f1'; x.beginPath(); x.roundRect(0, 0, w, h, w * 0.06); x.fill(); x.lineWidth = w * 0.02; x.strokeStyle = '#15181c'; x.stroke(); x.fillStyle = '#15181c'; x.fillRect(w * 0.28, h * 0.05, w * 0.6, h * 0.065); x.fillRect(w * 0.28, h * 0.52, w * 0.6, h * 0.065); x.fillStyle = '#fff'; font(x, h * 0.045); x.fillText('WARNING', w * 0.44, h * 0.099); x.fillText('BEFORE USE', w * 0.4, h * 0.569); page(x, w, h, 8, h * 0.15); page(x, w, h, 7, h * 0.63); x.strokeStyle = '#d3222a'; x.lineWidth = w * 0.025; x.beginPath(); x.moveTo(w * 0.15, h * 0.05); x.lineTo(w * 0.23, h * 0.12); x.lineTo(w * 0.07, h * 0.12); x.closePath(); x.stroke(); }, face, flat(0.29), Yf(0.33), 0.004);
  print(0.115, 0.065, (x, w, h) => { x.fillStyle = '#e9eaea'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1e22'; x.fillRect(w * 0.02, h * 0.04, w * 0.52, h * 0.92); page(x, w * 0.52, h, 0, 0); x.fillStyle = '#9aa0a5'; for (let i = 0; i < 8; i++) x.fillRect(w * 0.07, h * (0.16 + i * 0.095), w * 0.4, h * 0.03); x.fillStyle = '#d3222a'; x.beginPath(); x.moveTo(w * 0.8, h * 0.12); x.lineTo(w * 0.93, h * 0.5); x.lineTo(w * 0.67, h * 0.5); x.fill(); x.fillStyle = '#444'; for (let i = 0; i < 4; i++) x.fillRect(w * 0.6, h * (0.6 + i * 0.09), w * 0.34, h * 0.03); }, face, flat(D2) + d * 0.07, Yf(0.325), 0.004);
  for (const [k, t1, t2] of [[0, 'AVR', 'system'], [1, 'CE', '']]) print(0.043, 0.056, (x, w, h) => { x.fillStyle = '#15181c'; x.beginPath(); x.roundRect(0, 0, w, h, w * 0.14); x.fill(); x.strokeStyle = '#e9eaea'; x.lineWidth = w * 0.045; x.beginPath(); x.roundRect(w * 0.06, h * 0.05, w * 0.88, h * 0.9, w * 0.1); x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; font(x, h * 0.36, 800); x.fillText(t1, w / 2, h * 0.5, w * 0.76); font(x, h * 0.17, 600); if (t2) x.fillText(t2, w / 2, h * 0.8); else { x.fillRect(w * 0.2, h * 0.68, w * 0.6, h * 0.04); } }, p, flat(0.833) + k * 0.048 * 1 - (d < 0 ? 0.048 : 0), Yf(0.935), 0.0012);
  print(0.052, 0.07, (x, w, h) => { x.fillStyle = '#16202c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8b97a3'; x.lineWidth = w * 0.02; x.strokeRect(w * 0.06, h * 0.05, w * 0.88, h * 0.9); x.fillStyle = '#8b97a3'; for (let i = 0; i < 8; i++) x.fillRect(w * 0.13, h * (0.16 + i * 0.095), w * 0.72, h * 0.022); }, p, flat(0.036), Yf(0.925), 0.0012);
  print(0.1, 0.085, (x, w, h) => { x.fillStyle = '#f4f4f1'; x.beginPath(); x.roundRect(w * 0.02, h * 0.14, w * 0.96, h * 0.84, h * 0.2); x.fill(); x.fillStyle = '#15181c'; x.beginPath(); x.roundRect(w * 0.07, h * 0.2, w * 0.86, h * 0.72, h * 0.15); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `italic 800 ${h * 0.42}px Archivo, Arial, sans-serif`; x.fillText('Silent', w / 2, h * 0.72, w * 0.74); x.fillStyle = '#3f9a3a'; x.beginPath(); x.ellipse(w * 0.44, h * 0.16, w * 0.13, h * 0.085, -0.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(w * 0.6, h * 0.14, w * 0.1, h * 0.07, 0.6, 0, 7); x.fill(); }, p, flat(0.87), Yf(0.34), 0.0012);
}

// ---- Control end
const f = new THREE.Group(); f.position.z = hl; root.add(f); const DX0 = -hw + 0.05, DX1 = hw - 0.03, DY0 = Yf(0.575), DY1 = Yf(0.92);
// The panel behind the window: gauge block, key switch, breaker and the 12 V overload
const ink = '#dfe3e6', panel = print(0.505, H * 0.27, (x, w, h) => {
  x.fillStyle = '#0f1114'; x.fillRect(0, 0, w, h); x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = h * 0.009; const r = (a, b, c, d) => { x.beginPath(); x.roundRect(w * a, h * b, w * c, h * d, h * 0.05); x.stroke(); };
  r(0.015, 0.05, 0.22, 0.9); r(0.25, 0.05, 0.24, 0.56); r(0.25, 0.65, 0.24, 0.3); r(0.505, 0.05, 0.22, 0.9); r(0.74, 0.05, 0.245, 0.9);
  x.textAlign = 'center'; font(x, h * 0.062, 600); x.fillText('COMMAND', w * 0.125, h * 0.9); x.fillText('STARTER', w * 0.37, h * 0.13); x.fillText('BREAKER', w * 0.615, h * 0.14); x.fillText('OVER LOAD', w * 0.862, h * 0.4); font(x, h * 0.05, 600); x.fillText('OFF', w * 0.315, h * 0.25); x.fillText('ON', w * 0.385, h * 0.2); x.fillText('START', w * 0.452, h * 0.3);
  for (const [a, b] of [[0.085, 0.44], [0.155, 0.44], [0.085, 0.57], [0.155, 0.57]]) { x.beginPath(); x.ellipse(w * a, h * b, h * 0.045, h * 0.045, 0, 0, 7); x.stroke(); x.fillRect(w * a - h * 0.015, h * b - h * 0.005, h * 0.03, h * 0.01); } x.beginPath(); x.ellipse(w * 0.12, h * 0.71, h * 0.06, h * 0.035, 0, 0, 7); x.stroke();
  for (const a of [0.815, 0.862, 0.91]) { x.beginPath(); x.arc(w * a, h * 0.55, h * 0.022, 0, 7); x.stroke(); } }, f, -0.0175, (Yf(WIN[0]) + Yf(WIN[1])) / 2, -0.0488, { transparent: false });
const PX = (a) => -0.0175 + (a - 0.5) * 0.505, PY = (b) => (Yf(WIN[0]) + Yf(WIN[1])) / 2 + (0.5 - b) * H * 0.27, PZ = -0.0485;
box(0.088, 0.038, 0.01, PANEL, f, PX(0.125), PY(0.2), PZ + 0.004, 0.002);
const digits = (on) => (x, w, h) => { x.fillStyle = on ? '#2a0505' : '#1c0c0c'; x.fillRect(0, 0, w, h); x.fillStyle = on ? '#ff4a35' : '#4a1512'; const seg = (X, n) => { const s = h * 0.62, t = h * 0.09, y = h * 0.19, b = s * 0.52, on7 = { 0: 'abcdef', 2: 'abged', 3: 'abgcd' }[n]; const put = { a: [0, 0, b, t], g: [0, s / 2 - t / 2, b, t], d: [0, s - t, b, t], f: [0, 0, t, s / 2], b: [b - t, 0, t, s / 2], e: [0, s / 2, t, s / 2], c: [b - t, s / 2, t, s / 2] }; for (const k of on7) { const [u, v, p, q] = put[k]; x.fillRect(X + u, y + v, p, q); } }; [2, 3, 0].forEach((n, i) => seg(w * (0.16 + i * 0.25), n)); };
const sleeping = print(0.078, 0.028, digits(false), f, PX(0.125), PY(0.2), PZ + 0.0095, { transparent: false }), awake = print(0.078, 0.028, digits(true), f, PX(0.125), PY(0.2), PZ + 0.0097, { transparent: false, toneMapped: false, emissive: '#ff4a35', emissiveIntensity: 0.15 }); awake.visible = false;
const lit = [0.815, 0.862, 0.91].map((a, i) => { const m = mat(['#2f7a38', '#7a2a22', '#7a5a1a'][i], 0.25, { clean: true, clearcoat: 1, emissive: ['#37ff5a', '#ff3b28', '#ffb02a'][i], emissiveIntensity: 0 }); cyl(0.0042, 0.006, m, f, PX(a), PY(0.55), PZ + 0.003, 14); return m; });
const key = new THREE.Group(); key.position.set(PX(0.355), PY(0.43), PZ); f.add(key); cyl(0.022, 0.008, CHROME, f, PX(0.355), PY(0.43), PZ + 0.004, 36); cyl(0.017, 0.016, CHROME, key, 0, 0, 0.008, 36); cyl(0.011, 0.018, G, key, 0, 0, 0.009, 30); box(0.0035, 0.014, 0.004, DARK, key, 0, 0, 0.0175, 0); box(0.006, 0.024, 0.02, CHROME, key, 0, 0, 0.028, 0.002); 
for (const a of [0.345, 0.395]) cyl(0.006, 0.01, CHROME, f, PX(a), PY(0.8), PZ + 0.005, 20); cyl(0.0075, 0.006, CHROME, f, PX(0.37), PY(0.9), PZ + 0.003, 20);
{ const x = PX(0.615), y = PY(0.47); box(0.056, 0.064, 0.03, WHITE, f, x, y, PZ + 0.015, 0.003); box(0.056, 0.03, 0.008, WHITE, f, x, y, PZ + 0.034, 0.002); for (const k of [-1, 1]) { box(0.02, 0.014, 0.012, RED, f, x + k * 0.0135, y - 0.004, PZ + 0.041, 0.002); cyl(0.0045, 0.002, G, f, x + k * 0.014, y + 0.025, PZ + 0.0305, 14); } box(0.03, 0.007, 0.002, RED, f, x - 0.006, y + 0.012, PZ + 0.0375, 0); }

// The door with its window: hung on the left, paddle latch on the right
const door = new THREE.Group(); door.position.set(DX0, 0, 0.004); f.add(door);
{ const w = DX1 - DX0, sh = poly([[0, DY0], [w, DY0], [w, DY1], [0, DY1]]), a = -0.262 - DX0, b = 0.227 - DX0, c = Yf(WIN[0]) + 0.008, d = Yf(WIN[1]) - 0.006, q = 0.022; sh.holes.push(new THREE.Path(poly([[a + q, c], [b - q, c], [b, c, b, c + q], [b, d - q], [b, d, b - q, d], [a + q, d], [a, d, a, d - q], [a, c + q], [a, c, a + q, c]]).getPoints(12)));
  ext(sh, 0.012, OR, door, 0.004, 0.003); const g = box(b - a + 0.012, d - c + 0.012, 0.003, GLASS, door, (a + b) / 2, (c + d) / 2, 0.0015, 0); g.castShadow = false;
  const x = w - 0.038, y = (DY0 + DY1) / 2 + 0.004; ext(poly([[-0.0155, -0.075], [-0.0155, -0.08, -0.011, -0.08], [0.011, -0.08], [0.0155, -0.08, 0.0155, -0.075], [0.0155, 0.075], [0.0155, 0.08, 0.011, 0.08], [-0.011, 0.08], [-0.0155, 0.08, -0.0155, 0.075]]), 0.008, LATCH, door, 0.013, 0.002).position.set(x, y, 0.013); add(new THREE.CapsuleGeometry(0.0095, 0.075, 6, 18), LATCH, door, x, y + 0.012, 0.016).scale.z = 0.5; cyl(0.007, 0.006, CHROME, door, x, y - 0.056, 0.018, 20); cyl(0.003, 0.007, DARK, door, x, y - 0.056, 0.0185, 10);
  for (const k of [0.16, 0.86]) { const h = new THREE.Group(); h.position.set(-0.002, 0, 0.01); door.add(h); hinge(h, 0, DY0 + (DY1 - DY0) * k, 0.056, 0.062); } }
seam(f, (DX0 + DX1) / 2, DY0 - 0.003, DX1 - DX0, 0.005);

// Sockets, set back over a sloping ledge
{ const y = (Yf(SOC[0]) + Yf(SOC[1])) / 2, h = Yf(SOC[1]) - Yf(SOC[0]), x0 = -hw + 0.045, x1 = 0.1, q = -0.084; print(x1 - x0 - 0.03, h - 0.006, (x, w, hh) => { x.fillStyle = '#0f1114'; x.fillRect(0, 0, w, hh); x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = hh * 0.016; x.strokeRect(hh * 0.05, hh * 0.06, w - hh * 0.1, hh * 0.88); font(x, hh * 0.1, 600); x.textAlign = 'center'; x.fillText('AC 220V', w * 0.16, hh * 0.24); x.fillText('OVER LOAD', w * 0.43, hh * 0.24); x.fillText('LEFT', w * 0.43, hh * 0.52); x.fillText('OVER LOAD', w * 0.43, hh * 0.68); x.fillText('RIGHT', w * 0.43, hh * 0.93); x.fillText('AC 220V', w * 0.71, hh * 0.24); x.fillText('TO ATS', w * 0.915, hh * 0.24); }, f, (x0 + x1) / 2 - 0.008, y, q + 0.0005, { transparent: false });
  const X = (a) => x0 + 0.007 + a * (x1 - x0 - 0.03); for (const a of [0.16, 0.71]) { box(0.072, 0.07, 0.018, RUBBER, f, X(a), y - 0.014, q + 0.009, 0.005); box(0.062, 0.058, 0.01, PANEL, f, X(a), y - 0.014, q + 0.021, 0.004); box(0.03, 0.006, 0.006, RUBBER, f, X(a), y - 0.046, q + 0.022, 0.002); }
  for (const b of [0.022, -0.026]) { cyl(0.0075, 0.006, CHROME, f, X(0.43), y + b, q + 0.003, 6); const o = cyl(0.0032, 0.018, CHROME, f, X(0.43), y + b + 0.004, q + 0.012, 12); o.rotation.x = 1.1; } cyl(0.014, 0.012, RUBBER, f, X(0.915), y - 0.004, q + 0.006, 24);
  for (const b of [-1, 1]) bolt(f, x1 - 0.011, y + b * (h / 2 - 0.018), q, 0.0065);
  // the ledge in front
  const ledge = ext(poly([[0, 0.026], [0.086, 0.001], [0.086, -0.006], [0, -0.006]]), x1 - x0 + 0.02, OR, f, 0, 0.001); ledge.rotation.y = -Math.PI / 2; ledge.position.set((x0 + x1) / 2, Yf(SOC[0]) + 0.004, -0.078);
  const on = new THREE.Group(); on.position.set((x0 + x1) / 2, Yf(SOC[0]) + 0.0315, -0.078); on.rotation.x = -Math.PI / 2 + Math.atan2(0.025, 0.086); f.add(on);
  print(0.066, 0.026, (x, w, hh) => { x.fillStyle = '#15181c'; x.fillRect(0, 0, w, hh); font(x, hh * 0.72, 800); x.fillStyle = '#e0352b'; x.fillText('50', w * 0.08, hh * 0.76); x.fillStyle = '#fff'; x.fillText('Hz', w * 0.47, hh * 0.76); }, on, -0.13, -0.05, 0.002); print(0.12, 0.026, (x, w, hh) => { x.fillStyle = '#15181c'; x.fillRect(0, 0, w, hh); x.fillStyle = '#f4f4f1'; x.fillRect(w * 0.01, hh * 0.05, w * 0.2, hh * 0.9); x.fillRect(w * 0.8, hh * 0.05, w * 0.19, hh * 0.9); x.fillStyle = '#d3222a'; for (const a of [0.11, 0.895]) { x.beginPath(); x.moveTo(w * a, hh * 0.15); x.lineTo(w * (a + 0.07), hh * 0.85); x.lineTo(w * (a - 0.07), hh * 0.85); x.fill(); } x.fillStyle = '#e9eaea'; for (let i = 0; i < 3; i++) x.fillRect(w * 0.26, hh * (0.22 + i * 0.24), w * 0.48, hh * 0.09); }, on, 0.08, -0.035, 0.002); }
// Cover box over the output terminals
{ const g = new THREE.Group(); g.position.set(0.232, Yf(0.47), 0); f.add(g); const o = ext(poly([[-0.1, -0.082], [0.125, -0.066], [0.125, 0.084], [-0.1, 0.084]]), 0.05, OR, g, 0.02, 0.004); o.castShadow = true; const q = ext(poly([[-0.145, 0.08], [-0.098, 0.084], [-0.098, -0.082], [-0.145, -0.06]]), 0.012, OR, g, 0.0, 0.002); q.rotation.y = -0.5; q.position.z = 0.016; bolt(g, -0.085, -0.055, 0.045); bolt(g, 0.11, -0.045, 0.045); cyl(0.005, 0.006, CHROME, g, -0.112, 0.06, 0.03, 14); }
// Lower panel, its bolts and grille
{ const a = Yf(0.03), b = Yf(0.365), x0 = -hw + 0.05, x1 = hw - 0.03, o = ext(poly([[x0, a], [x1, a], [x1, b], [x0, b]]), 0.006, OR, f, 0.002, 0.002); seam(f, (x0 + x1) / 2, b + 0.003, x1 - x0, 0.0045); seam(f, (x0 + x1) / 2, a - 0.003, x1 - x0, 0.0045); seam(f, x1 + 0.002, (a + b) / 2, 0.0035, b - a);
  for (const [x, y] of [[-0.3, 0.385], [0.02, 0.39], [0.29, 0.38], [-0.28, 0.012], [0.05, 0.012], [0.32, 0.012]]) bolt(f, x, Yf(y), 0.004, 0.0085);
  const g = new THREE.Group(); g.position.z = 0.005; f.add(g); vents(g, 0.02, Yf(0.17), 13, 4, 0.032, 0.03, 0.01); }

// ---- Far end: plain panel with a radiator grille (not in the photos)
{ const g = new THREE.Group(); g.position.z = -hl; g.rotation.y = Math.PI; root.add(g); ext(poly([[-0.34, Yf(0.04)], [0.34, Yf(0.04)], [0.34, Yf(0.9)], [-0.34, Yf(0.9)]]), 0.006, OR, g, 0.002, 0.002); const q = new THREE.Group(); q.position.z = 0.005; g.add(q); vents(q, 0, Yf(0.56), 14, 9, 0.03, 0.03, 0.01); for (const x of [-0.31, 0.31]) for (const y of [0.09, 0.47, 0.85]) bolt(g, x, Yf(y), 0.004, 0.0085); }
floor(-0.004, 0.24); patch(root, 0, -0.002, 0, 1.25, 1.6, 0.5, 0.5);

// ---- How it works: the panel door opens, and turning the key wakes the display
const moving = { channels: ['door', 'on'], pose: ({ door: u = 0, on: k = 0 }) => { door.rotation.y = -1.95 * u; key.rotation.z = -1.05 * Math.min(1, k * 2); const live = k > 0.6; awake.visible = live; sleeping.visible = !live; lit[0].emissiveIntensity = live ? 1.6 : 0; },
  work: [['Opening the control panel', { door: 1 }, 2, -52], ['Turning the key', { on: 1 }, 1.8, -62], ['Display and running light on', {}, 2, -62], ['Switching off', { on: 0 }, 1.2, -62], ['Closing the panel', { door: 0 }, 1.8, -52]] };
if (YARD) return working();
return turntable({ scene, render, ground: root, keep: [...root.children], under: null, face: 72, moving, bright: 1.3 });

// ---- At work: the panel opens, the key turns, and it powers a site light
function working() {
  const cam = new THREE.PerspectiveCamera(8.6, 4 / 3, 0.1, 100); cam.position.set(-0.28, 3.5, 15.5); cam.lookAt(-0.28, 0.72, 0);
  root.position.set(0.28, 0, 0); root.rotation.y = rad(28); floor(0, 0.3);
  const lamp = new THREE.Group(); lamp.position.set(-1.16, 0, -0.35); lamp.rotation.y = rad(24); scene.add(lamp);
  const YL = mat('#e9a800', 0.5), BK = mat('#1a1d21', 0.5), FACE = mat('#dfe5ea', 0.3, { clean: true, emissive: new THREE.Color('#fff6df'), emissiveIntensity: 0 }); FACE.toneMapped = true;
  const rod = (p, q, r, m) => { const o = add(new THREE.CylinderGeometry(r, r, p.distanceTo(q), 20), m, lamp); o.position.copy(p).lerp(q, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()); return o; };
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, f = V(0.36 * Math.cos(a), 0.012, 0.36 * Math.sin(a)), h = V(0, 0.72, 0), m = V(0, 0.3, 0); rod(f, h, 0.011, YL); rod(m, f.clone().lerp(h, 0.42), 0.006, BK); const o = rod(f, f.clone().lerp(h, 0.05), 0.016, BK); o.castShadow = true; }
  rod(V(0, 0.24, 0), V(0, 0.95, 0), 0.015, YL); rod(V(0, 0.9, 0), V(0, 1.34, 0), 0.01, BK); rod(V(-0.27, 1.34, 0), V(0.27, 1.34, 0), 0.011, BK); rod(V(0, 0.7, 0), V(0, 0.76, 0), 0.028, BK);
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a] of [[0, 0.85], [0.18, 0.5], [0.45, 0.16], [0.75, 0.04], [1, 0]]) g.addColorStop(k, `rgba(255,244,214,${a})`); q.fillStyle = g; q.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), glows = [];
  for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(s * 0.17, 1.42, 0.02); h.rotation.x = 0.16; lamp.add(h); box(0.27, 0.19, 0.035, BK, h, 0, 0, 0, 0.008); box(0.28, 0.2, 0.012, YL, h, 0, 0, 0.012, 0.004); box(0.235, 0.155, 0.006, FACE, h, 0, 0, 0.02, 0.002); for (let i = 0; i < 8; i++) box(0.006, 0.17, 0.03, BK, h, -0.11 + i * 0.0315, 0, -0.03, 0.001);
    const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, toneMapped: false })); o.position.z = 0.06; o.scale.setScalar(0.72); o.userData.shade = true; h.add(o); glows.push(o); }
  const beam = new THREE.PointLight('#fff0cf', 0, 2.6, 1.6); beam.position.set(-0.95, 1.35, 0.35); scene.add(beam);
  // The lead: out of the socket, across the ground, and up to the light
  root.updateWorldMatrix(true, true); lamp.updateWorldMatrix(true, true);
  const w = (o, x, y, z) => at(o, x, y, z), CORD = mat('#e2611c', 0.6), PX = -0.262, PY = Yf(0.482);
  { const g = new THREE.Group(); g.position.set(PX, PY, hl - 0.03); root.add(g); box(0.05, 0.055, 0.05, BK, g, 0, 0, 0, 0.01); }
  tube([w(root, PX, PY - 0.02, hl - 0.01), w(root, PX, PY - 0.05, hl + 0.05), w(root, PX - 0.02, 0.3, hl + 0.09), w(root, PX - 0.05, 0.03, hl + 0.14), V(-0.3, 0.012, 1.02), V(-0.72, 0.012, 0.86), V(-0.86, 0.012, 0.42), V(-1.08, 0.012, 0.28), V(-1.2, 0.012, 0.0), w(lamp, 0.03, 0.03, 0.03), w(lamp, 0.02, 0.4, 0.018), w(lamp, 0.018, 0.9, 0.018), w(lamp, 0.02, 1.3, -0.02)], 0.0085, CORD, scene);
  const smoke = exhaust(scene, SECONDS, '#7b7f84');
  const draw = (t) => { t = ((t % 1) + 1) % 1; const u = ease(t, 0.04, 0.17) - ease(t, 0.86, 0.98), k = ease(t, 0.22, 0.31) - ease(t, 0.77, 0.83), run = ease(t, 0.27, 0.36) - ease(t, 0.78, 0.84), sec = t * SECONDS;
    moving.pose({ door: u, on: k }); root.position.y = 0.0006 * run * Math.sin(sec * 70); root.position.x = 0.28 + 0.0005 * run * Math.sin(sec * 57);
    FACE.emissiveIntensity = 2.4 * run; glows.forEach((o) => { o.material.opacity = 0.9 * run; }); beam.intensity = 1.1 * run; scene.updateMatrixWorld(true); smoke(t, at(root, 0.2, TOP + 0.02, -0.5), 0.34 * run + 0.3 * (ease(t, 0.27, 0.31) - ease(t, 0.34, 0.42)), [0.04, 0.34, -0.05]); shoot(cam); };
  real({ scene, frame: root, under: null });
  return { draw };
}
}
