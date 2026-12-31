// How the rock bucket moves, and the shape of the trench it digs. Used by the animation and by the physics run behind it.
export const SECONDS = 12, FRAMES = 144, W = 1.22, PX = 0.12, RX = 1.6, RZ = 1.25, H = 1.3;
const hash = (i, j) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); };
export const sizeOf = (i) => 0.042 + 0.078 * hash(i, 63) ** 1.6;
// Each key: time, pin x and y, bucket angle
const KEYS = [[0, 0.55, 2.5, 75], [0.09, 0.98, 2.1, 64], [0.17, 1.0, 1.72, 50], [0.26, 0.6, 1.58, 32], [0.36, 0.0, 1.6, 0], [0.44, -0.15, 1.9, -34], [0.55, -0.1, 2.6, -42], [0.68, -0.1, 2.7, 60], [0.76, 0, 2.7, 97], [0.88, 0.3, 2.6, 88]];
export const curve = (t, k) => { const n = KEYS.length; t -= Math.floor(t); let i = n - 1; while (KEYS[i][0] > t) i--; const get = (j) => { const w = Math.floor(j / n), q = KEYS[j - w * n]; return [q[0] + w, q[k]]; };
  const [t0, p0] = get(i - 1), [t1, p1] = get(i), [t2, p2] = get(i + 1), [t3, p3] = get(i + 2), h = t2 - t1, u = (t - t1) / h, m1 = (p2 - p0) / (t2 - t0) * h, m2 = (p3 - p1) / (t3 - t1) * h;
  return (2 * u ** 3 - 3 * u * u + 1) * p1 + (u ** 3 - 2 * u * u + u) * m1 + (3 * u * u - 2 * u ** 3) * p2 + (u ** 3 - u * u) * m2; };
export const place = (t, x, y) => { const a = curve(t, 3) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [curve(t, 1) + x * c - y * s, curve(t, 2) + x * s + y * c]; };
// The highest the solid ground may stand: just under the path the teeth take, with sloping sides
export const trench = (noise) => {
  const path = Array.from({ length: 90 }, (_, i) => place(0.07 + 0.32 * i / 89, -1.1, -1.17)), N = 120, X0 = -1.5, STEP = 3 / N, line = new Float32Array(N + 2).fill(9);
  for (let i = 0; i < N + 2; i++) { const x = PX + X0 + i * STEP; for (let k = 1; k < path.length; k++) { const [x1, y1] = path[k - 1], [x2, y2] = path[k]; if ((x >= x2 && x <= x1) || (x >= x1 && x <= x2)) line[i] = Math.min(line[i], y1 + (y2 - y1) * (x - x1) / ((x2 - x1) || 1) - 0.02); } }
  for (let i = 1; i < N + 2; i++) line[i] = Math.min(line[i], line[i - 1] + STEP * 1.1); for (let i = N; i >= 0; i--) line[i] = Math.min(line[i], line[i + 1] + STEP * 1.1);
  return (x, z) => { const u = Math.min(N, Math.max(0, (x - X0) / STEP)), i = Math.floor(u), y = line[i] + (line[i + 1] - line[i]) * (u - i); return y > 2 ? 9 : Math.max(0.02, y) + Math.max(0, Math.abs(z) - 0.62) * 1.1 + 0.05 * (noise(x * 7, z * 7) - 0.5); }; };
