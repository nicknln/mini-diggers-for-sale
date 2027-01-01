// How a mini digger works: the boom, arm and bucket move on their real pins, and the rams and links follow.
const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI, near = (a, b) => a + 360 * Math.round((b - a) / 360); // the same angle, written close to b
// The bucket's outline and teeth, to keep it out of the ground
const EDGE = [[0.12, -0.1], [0.11, -0.36], [-0.1, -0.45], [-0.34, -0.49], [-0.56, -0.28], [-0.65, -0.16]];

export function digging({ V, at, aim, upper, boom, dip, bucket, foot, BL, D, rest, low, out, rams, links }) {
  const [FX, FY] = foot, [L0, A0, C0] = rest, OPEN = 140;
  const lowest = (l, a, c) => { const w = l + a, f = rad(w + c), y = FY + BL * Math.sin(rad(l)) + D * Math.sin(rad(w)); return y + Math.min(...EDGE.map(([u, v]) => u * Math.sin(f) + v * Math.cos(f))); };
  // where the two links meet: a fixed distance from the dipper pin and from the bucket ear
  const ra = 0.25, rb = 0.235, a = V(D - 0.2, 0), fixed = {};
  const meet = () => { const c = bucket.rotation.z, b = V(D + 0.165 * Math.cos(c), 0.165 * Math.sin(c)), d = a.distanceTo(b), u = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - u * u)), n = b.clone().sub(a).normalize(); return { b, j: V(a.x + n.x * u - n.y * h, a.y + n.y * u + n.x * h) }; };
  const lay = (o, p, q) => { o.position.set(p.x, p.y, o.position.z); o.rotation.z = Math.atan2(q.y - p.y, q.x - p.x); };
  const ends = () => ({ lift: [at(upper, ...rams.from), at(boom, ...rams.to)], crowd: [at(boom, ...rams.crowd), at(dip, -0.255, 0.095)] });
  const set = (l, a2, c) => {
    boom.rotation.z = rad(l); dip.rotation.z = rad(a2); bucket.rotation.z = rad(c); upper.updateWorldMatrix(true, true);
    const e = ends(), { b, j } = meet(); for (const k of ['lift', 'crowd']) aim(rams[k + 'Ram'], ...e[k], fixed[k]);
    aim(rams.tiltRam, at(dip, 0.135, 0.17), at(dip, j.x, j.y), 0.44); for (const o of links.a) lay(o, a, j); for (const o of links.b) lay(o, b, j); for (const o of links.pin) o.position.set(j.x, j.y, 0);
  };
  const pose = ({ boom: u = 0, arm = 0, bucket: k = 0, slew = 0 }) => {
    let l = L0 + (low - L0) * u; const a2 = A0 + (out - A0) * arm, c = C0 + (OPEN - C0) * k;
    for (let i = 0; i < 60 && lowest(l, a2, c) < 0.015; i++) l += 1; // the ground is solid
    upper.rotation.y = rad(75 * slew); set(l, a2, c);
  };
  // barrels can't be longer than the ram is when it's shut
  for (const k of ['lift', 'crowd']) { let least = 9; for (const u of [0, 0.5, 1]) for (const v of [0, 0.5, 1]) { boom.rotation.z = rad(L0 + (low - L0) * u); dip.rotation.z = rad(A0 + (out - A0) * v); upper.updateWorldMatrix(true, true); const [p, q] = ends()[k]; least = Math.min(least, p.distanceTo(q)); } fixed[k] = 0.84 * least; }
  // Where the bucket pin has to be, and which way the bucket faces, turned into the angle of each joint
  const reach = (k, y, face) => { const x = k * (BL + D), h = y - FY, d = Math.hypot(x, h), l = Math.atan2(h, x) + Math.acos(Math.min(1, (BL * BL + d * d - D * D) / (2 * BL * d))), w = Math.atan2(h - BL * Math.sin(l), x - BL * Math.cos(l)), L = deg(l), A = near(deg(w) - L, A0), C = Math.min(OPEN, Math.max(5, face - L - A));
    return { boom: (L - L0) / (low - L0), arm: (A - A0) / (out - A0), bucket: (C - C0) / (OPEN - C0) }; };
  const work = [
    ['Reaching out', reach(0.62, 0.8, 72), 2.4],
    ['Digging towards the machine', reach(0.42, 0.5, 8), 2.6],
    ['Lifting the load', reach(0.47, 1.5, -18), 2.2],
    ['Turning to the side', { slew: 1 }, 2.4],
    ['Tipping it out', reach(0.58, 1.6, 96), 2.0],
    ['Turning back', { slew: 0, boom: 0, arm: 0, bucket: 0 }, 2.8],
  ];
  pose({}); return { channels: ['boom', 'arm', 'bucket', 'slew'], pose, work, set, linkage: [...links.a, ...links.b, ...links.pin] };
}
