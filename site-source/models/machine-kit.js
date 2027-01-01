// Shared by every 3D machine: lights, paint, modelling helpers, hydraulic rams and soil.
import * as THREE from 'three';

// Reflections shift with where you are on the machine, as they do outdoors, so a skyline runs across flat panels instead of one even sheen
{ const at = 'reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', chunk = THREE.ShaderChunk.envmap_physical_pars_fragment;
  if (chunk.includes(at)) THREE.ShaderChunk.envmap_physical_pars_fragment = chunk.replace(at, `${at}
      vec3 away = ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz + cameraPosition - vec3( 0.0, 0.75, 0.0 );
      reflectVec = normalize( reflectVec + 0.28 * away / max( 1.0, 0.9 * length( away ) ) );`); }
// What the paint, glass and metal reflect: a pale sky, a dark uneven tree line, darker ground, and three large lamps
const studio = () => {
  const env = new THREE.Scene(), dome = new THREE.SphereGeometry(30, 128, 160), p = dome.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / 30, a = Math.atan2(p.getZ(i), p.getX(i)), trees = 0.1 + 0.035 * Math.sin(a * 5 + 1) + 0.025 * Math.sin(a * 11) + 0.015 * Math.sin(a * 23 + 2), step = (e, w) => Math.min(1, Math.max(0, (h - e) / w + 0.5));
    const land = step(-0.01, 0.03), up = step(trees, 0.035), l = (0.27 - 0.1 * land) * (1 - up) + up * (0.84 - 0.2 * Math.max(0, h)); col[3 * i] = l * (1 - 0.04 * up); col[3 * i + 1] = l; col[3 * i + 2] = l * (0.98 + 0.09 * up); }
  dome.setAttribute('color', new THREE.BufferAttribute(col, 3));
  env.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const lamp = (x, y, z, w, h, power) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power * 0.98), side: THREE.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); env.add(o); };
  lamp(9, 16, 12, 13, 8, 6); lamp(-18, 9, 8, 4, 15, 5); lamp(4, 9, -20, 22, 4, 4.5);
  return env;
};
// Face-weighted normals: curves shade smoothly while flat panels stay flat and their edges catch the light
const smooth = (g, crease = 0.72) => {
  if (g.index) return g;
  const p = g.attributes.position.array, n = p.length / 3, face = new Float32Array(p.length), unit = new Float32Array(p.length), out = new Float32Array(p.length), first = new Map(), next = new Int32Array(n).fill(-1), head = new Int32Array(n);
  for (let i = 0; i < n; i += 3) {
    const a = 3 * i, ux = p[a + 3] - p[a], uy = p[a + 4] - p[a + 1], uz = p[a + 5] - p[a + 2], vx = p[a + 6] - p[a], vy = p[a + 7] - p[a + 1], vz = p[a + 8] - p[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, m = Math.hypot(x, y, z) || 1;
    for (let k = i; k < i + 3; k++) {
      const q = 3 * k; face[q] = x; face[q + 1] = y; face[q + 2] = z; unit[q] = x / m; unit[q + 1] = y / m; unit[q + 2] = z / m;
      const key = (Math.round(p[q] * 5e3) + 5e4) * 1e10 + (Math.round(p[q + 1] * 5e3) + 5e4) * 1e5 + Math.round(p[q + 2] * 5e3) + 5e4, h = first.get(key); // corners that share a point
      if (h === undefined) { first.set(key, k); head[k] = k; } else { head[k] = h; next[k] = next[h]; next[h] = k; }
    }
  }
  for (let i = 0; i < n; i++) {
    const q = 3 * i, x = unit[q], y = unit[q + 1], z = unit[q + 2]; let sx = 0, sy = 0, sz = 0;
    for (let j = head[i]; j >= 0; j = next[j]) { const r = 3 * j; if (x * unit[r] + y * unit[r + 1] + z * unit[r + 2] > crease) { sx += face[r]; sy += face[r + 1]; sz += face[r + 2]; } }
    const m = Math.hypot(sx, sy, sz) || 1; out[q] = sx / m; out[q + 1] = sy / m; out[q + 2] = sz / m;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3)); return g;
};

export function createStage(canvas, { fine = true } = {}) {

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setClearColor(0, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio(), 0.015).texture;
scene.environmentIntensity = 1.1;
const sun = new THREE.DirectionalLight('#fff8ee', 2.45);
sun.position.set(2.5, 7, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3.5; sun.shadow.normalBias = 0.015;
Object.assign(sun.shadow.camera, { left: -4, right: 5, top: 4, bottom: -4 });
scene.add(sun);

// Faint handling marks, so paint, rubber and steel don't look like clean plastic
const marks = (lo, hi, seed) => { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), d = x.createImageData(n, n);
  const h = (i, j) => { const v = Math.sin((i & 7) * 127.1 + (j & 7) * 311.7 + seed) * 43758.5453; return v - Math.floor(v); };
  const at = (u, v) => { const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / 16, v = j / 16, g = 0.5 * at(u, v) + 0.25 * at(u * 2, v * 2) + 0.15 * at(u * 4, v * 4) + 0.1 * Math.random(), l = 255 * (lo + (hi - lo) * g); d.data.set([l, l, l, 255], 4 * (j * n + i)); }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.3, 1.3); t.anisotropy = 8; return t; };
const SCUFF = marks(0.72, 1.12, 3), DUST = marks(0.62, 1.3, 11); DUST.colorSpace = THREE.SRGBColorSpace;
// Polished paint gets a clear, glossy top coat, so the sky and lamps show in it
const mat = (color, roughness = 0.4, o = {}) => { const plain = !o.map && !o.transparent && !o.flatShading && !o.clean; delete o.clean;
  if (o.clearcoat && plain) { if (!o.metalness) roughness *= 0.5; o = { ior: 1.65, ...o, clearcoat: 1, clearcoatRoughness: (o.clearcoatRoughness ?? 0.1) * 0.25 }; }
  return new THREE.MeshPhysicalMaterial({ color, roughness: plain ? Math.min(1, roughness * 1.15) : roughness, ...(plain ? { roughnessMap: SCUFF } : {}), ...(plain && roughness >= 0.7 ? { map: DUST } : {}), ...o }); };
const Y = mat('#f7ab00', 0.34, { clearcoat: 0.6, clearcoatRoughness: 0.2 }), K = mat('#24292f', 0.5), T = mat('#24272a', 0.88),
  S = mat('#dfe3e6', 0.13, { metalness: 1 }), G = mat('#59636c', 0.34, { metalness: 0.65 }), SEAT = mat('#15181c', 0.7),
  DIRT = mat('#6f4a2d', 1, { clean: true }), LAMP = mat('#fffaf0', 0.08, { clean: true, clearcoat: 1, clearcoatRoughness: 0.02, emissive: '#fff3d6', emissiveIntensity: 0.25 }), AMBER = mat('#ff6a00', 0.12, { clean: true, clearcoat: 1, emissive: '#ff5a00', emissiveIntensity: 0.05 }),
  GLASS = mat('#5f7f8c', 0.02, { ior: 1.9, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false });
// Glass: see-through face on, but reflections stay bright
GLASS.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = min(0.92, diffuseColor.a + 0.75 * max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b)));\n#include <opaque_fragment>'); };
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
// Dried mud on tyres and tracks. It is fixed to the rubber, so it goes round with the wheel. amount runs from 0 (clean) to 1 (caked)
const muddy = (group, base, amount = 0.5, colour = '#8b6c4b') => {
  const m = base.clone(), tint = { value: new THREE.Color(colour) }, much = { value: amount }, q = new THREE.Vector3(), rel = new THREE.Matrix4(); let count = 0;
  m.customProgramCacheKey = () => 'muddy';
  m.onBeforeCompile = (s) => { s.uniforms.mudTint = tint; s.uniforms.mudMuch = much;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMud; varying vec3 vMud;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vMud = aMud;
      #ifdef USE_INSTANCING
        vMud = (instanceMatrix * vec4(aMud, 1.0)).xyz;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 mudTint; uniform float mudMuch; varying vec3 vMud;
      float mudHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float mudNoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(mudHash(i), mudHash(i + vec3(1, 0, 0)), f.x), mix(mudHash(i + vec3(0, 1, 0)), mudHash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(mudHash(i + vec3(0, 0, 1)), mudHash(i + vec3(1, 0, 1)), f.x), mix(mudHash(i + vec3(0, 1, 1)), mudHash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 mp = vMud + 20.0; float grit = mudNoise(mp * 95.0), clods = 0.34 * mudNoise(mp * 9.0) + 0.36 * mudNoise(mp * 26.0) + 0.3 * mudNoise(mp * 64.0);
      float mud = max(smoothstep(0.74 - 0.42 * mudMuch, 1.0 - 0.42 * mudMuch, clods) * 0.8, 0.45 * mudMuch * (0.5 + 0.5 * grit));
      diffuseColor.rgb = mix(diffuseColor.rgb, mudTint * (0.6 + 0.45 * grit + 0.3 * clods), mud);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 1.0, mud);'); };
  group.updateWorldMatrix(true, true); const home = group.matrixWorld.clone().invert();
  group.traverse((o) => { if (o.material !== base) return; o.material = m; const p = o.geometry.attributes.position, out = new Float32Array(p.count * 3), k = count++ * 0.37; rel.multiplyMatrices(home, o.matrixWorld);
    for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).applyMatrix4(rel); out[3 * i] = q.x + k; out[3 * i + 1] = q.y; out[3 * i + 2] = q.z; } o.geometry.setAttribute('aMud', new THREE.BufferAttribute(out, 3)); });
};
const add = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = m !== GLASS; o.receiveShadow = true; p.add(o); return o; };
const poly = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => i ? (p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p)) : s.moveTo(...p)); s.closePath(); return s; };
// Extrude a side profile across z, centred, with a crisp chamfer
const ext = (shape, d, m, p, z = 0, b = 0.014) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: fine ? b > 0.03 ? 8 : 3 : 2, curveSegments: 28 }); g.translate(0, 0, -(d - 2 * b) / 2); smooth(g); return add(g, m, p, 0, 0, z); };
// Extrude a plan (x, z) upwards
const plan = (shape, h, m, p, y, b = 0.02) => { const o = ext(shape, h, m, p, 0, b); o.geometry.rotateX(-Math.PI / 2); o.position.y = y + h / 2; return o; };
const rect = (w, h) => poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]);
const box = (w, h, d, m, p, x, y, z = 0, b = 0.01) => { const o = ext(rect(w, h), d, m, p, z, b); o.position.x = x; o.position.y = y; return o; };
const cyl = (r, d, m, p, x, y, z = 0, n = 36) => { const o = add(new THREE.CylinderGeometry(r, r, d, n), m, p, x, y, z); o.rotation.x = Math.PI / 2; return o; };
const tube = (pts, r, m, p) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8), m, p);

// ---- Soil: value noise, a tiling texture, and loose crumbs
const hash = (i, j) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); };
const noise = (x, y, wrap = 1e6) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = (n) => ((n % wrap) + wrap) % wrap, h = (p, q) => hash(m(p), m(q));
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
const fbm = (x, y, oct = 4, wrap = 1e6) => { let s = 0, k = 0.5; for (let o = 0; o < oct; o++) { s += k * noise(x, y, wrap); x *= 2; y *= 2; wrap *= 2; k /= 2; } return s; };
{
  const n = 384, colour = document.createElement('canvas'), bump = document.createElement('canvas'); colour.width = colour.height = bump.width = bump.height = n;
  const cc = colour.getContext('2d'), bc = bump.getContext('2d'), ci = cc.createImageData(n, n), bi = bc.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, broad = fbm(u * 5, v * 5, 3, 5), grain = fbm(u * 38, v * 38, 3, 38), speck = hash(x, y), k = 4 * (y * n + x);
    const g = 0.45 * broad + 0.75 * grain + 0.12 * (speck - 0.5), l = Math.min(1, Math.max(0, (g - 0.28) / 0.55));
    ci.data[k] = 62 + 88 * l; ci.data[k + 1] = 40 + 64 * l; ci.data[k + 2] = 24 + 43 * l; ci.data[k + 3] = 255;
    bi.data[k] = bi.data[k + 1] = bi.data[k + 2] = 255 * l; bi.data[k + 3] = 255;
  }
  cc.putImageData(ci, 0, 0); bc.putImageData(bi, 0, 0);
  const tx = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  DIRT.color.set('#ffffff'); DIRT.map = tx(colour); DIRT.map.colorSpace = THREE.SRGBColorSpace; DIRT.bumpMap = tx(bump); DIRT.bumpScale = 5; DIRT.side = THREE.DoubleSide;
}
const CRUMB = mat('#ffffff', 1, { clean: true }), tints = ['#5a3b24', '#6e4a2e', '#7f5838', '#4a3120', '#8d6a49'].map((c) => new THREE.Color(c)), dummy = new THREE.Object3D();
const crumbs = (count, parent) => { const g = new THREE.IcosahedronGeometry(1, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const k = 0.75 + 0.5 * hash(Math.round(q.getX(i) * 50), Math.round(q.getY(i) * 50 + q.getZ(i) * 90)); q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); } g.computeVertexNormals();
  const o = new THREE.InstancedMesh(g, CRUMB, count); for (let i = 0; i < count; i++) o.setColorAt(i, tints[Math.floor(hash(i, 7) * tints.length)]); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; parent.add(o); return o; };
const put = (o, i, x, y, z, size, spin = 0) => { dummy.position.set(x, y, z); dummy.rotation.set(i + spin, i * 2 + spin, i * 3); dummy.scale.set(size, size * (0.65 + 0.35 * hash(i, 3)), size * (0.75 + 0.4 * hash(i, 5))); dummy.updateMatrix(); o.setMatrixAt(i, dummy.matrix); };

// Makes a finished part wider from side to side, keeping its profile. rest: parts inside it to leave alone
const widen = (group, k, rest = []) => { const go = (o, m) => { for (const c of [...o.children]) { if (rest.includes(c)) continue; c.updateMatrix(); const q = m.clone().multiply(c.matrix); if (c.isMesh) { const wide = c.geometry.type !== 'TubeGeometry'; c.geometry = c.geometry.clone().applyMatrix4(q); if (wide) c.geometry.scale(1, 1, k); else { c.geometry.computeBoundingBox(); const z = (c.geometry.boundingBox.min.z + c.geometry.boundingBox.max.z) / 2; c.geometry.translate(0, 0, z * (k - 1)); } } go(c, q); if (c.isMesh || c.isGroup) { c.position.set(0, 0, 0); c.quaternion.identity(); c.scale.set(1, 1, 1); } } }; go(group, new THREE.Matrix4()); };
const rad = THREE.MathUtils.degToRad, at = (o, x, y, z = 0) => o.localToWorld(V(x, y, z));
const ease = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * u * (u * (6 * u - 15) + 10); };

// ---- Hydraulic rams: a barrel, rod and cap stretched between two points
const ram = (r) => { const g = new THREE.Group(); scene.add(g); const mk = (rr, m) => add(new THREE.CylinderGeometry(rr, rr, 1, 28), m, g); return { g, r, barrel: mk(r, K), rod: mk(r * 0.5, S), cap: mk(r * 1.18, G) }; };
const aim = (o, p, q, fixed) => { if (o.g.parent !== scene) { p = o.g.parent.worldToLocal(p.clone()); q = o.g.parent.worldToLocal(q.clone()); } const d = q.clone().sub(p), len = d.length(); o.g.position.copy(p); o.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.barrel.scale.y = fixed; o.barrel.position.y = fixed / 2; o.rod.scale.y = len; o.rod.position.y = len / 2; o.cap.scale.y = 0.06; o.cap.position.y = fixed; };

// ---- Ground: real shadows on a clear floor, plus a soft dark patch where things touch down
const floor = (y = -0.004, strength = 0.26) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: strength, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.y = y; o.receiveShadow = true; o.renderOrder = -2; o.userData.shade = true; scene.add(o); return o; };
let soft; const patch = (parent, x, y, z, w, d, strength = 0.5, core = 0.35) => {
  soft ??= {}; soft[core] ??= (() => { const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const q = c.getContext('2d'), im = q.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = Math.max(0, Math.abs(i / (n - 1) * 2 - 1) - core) / (1 - core), v = Math.max(0, Math.abs(j / (n - 1) * 2 - 1) - core) / (1 - core), k = Math.max(0, 1 - Math.hypot(u, v)); im.data[4 * (j * n + i) + 3] = 255 * k * k * (3 - 2 * k); }
    q.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); })();
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: 0, map: soft[core], transparent: true, opacity: strength, depthWrite: false, toneMapped: false })); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.renderOrder = -1; o.userData.shade = true; parent.add(o); return o; };

// ---- Heaps. Heights are worked out once; the scooped one is then cut back to the trench the teeth have dug
const rim = (a) => 1 + 0.16 * (fbm(4 + 1.6 * Math.cos(a), 4 + 1.6 * Math.sin(a), 3) - 0.45);
const moundOf = (RX, RZ, H) => (x, z, seed) => { const q = Math.hypot(x / RX, z / RZ) / rim(Math.atan2(z / RZ, x / RX)); if (q >= 1) return 0;
  return H * Math.pow(1 - Math.pow(q, 1.55), 1.15) * (0.8 + 0.42 * fbm(x * 5 + seed, z * 5 + seed)) + 0.0926 * H * (1 - q) * fbm(x * 19 + seed, z * 19, 3); };
const heapOf = ({ parent, x: x0, z: z0, seed, count, rx: RX, rz: RZ, h: H, grain = 1 }) => {
  const mound = moundOf(RX, RZ, H);
  const group = new THREE.Group(); group.position.set(x0, 0, z0); parent.add(group);
  const g = new THREE.RingGeometry(0.001, 1, 120, 44), p = g.attributes.position, nrm = g.attributes.normal, uv = g.attributes.uv, n = p.count, E = 0.012, base = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = -Math.atan2(p.getY(i), p.getX(i)), q = Math.min(1, Math.hypot(p.getX(i), p.getY(i))) * rim(a), x = RX * q * Math.cos(a), z = RZ * q * Math.sin(a);
    p.setXYZ(i, x, 0, z); uv.setXY(i, x * 1.15 + seed, z * 1.15); base[3 * i] = mound(x, z, seed); base[3 * i + 1] = mound(x + E, z, seed); base[3 * i + 2] = mound(x, z + E, seed); }
  add(g, DIRT, group); patch(group, 0, -0.003, 0, RX * 2.7, RZ * 2.7, 0.42, 0.25);
  const loose = crumbs(count, group), spots = Array.from({ length: count }, (_, i) => { const a = i * 2.39996 + hash(i, 1), out = i % 6 === 0, q = out ? 1 + 0.2 * hash(i, 2) ** 2 : Math.sqrt(hash(i, 2)); const x = RX * q * Math.cos(a), z = RZ * q * Math.sin(a); return [x, z, mound(x, z, seed), grain * (0.006 + 0.026 * hash(i, 9) ** 4 + 0.006 * hash(i, 8))]; });
  // cut(x, z) gives the highest the soil may stand at that spot
  const shape = (cut) => {
    for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i), h = Math.min(base[3 * i], cut(x, z)), hx = Math.min(base[3 * i + 1], cut(x + E, z)), hz = Math.min(base[3 * i + 2], cut(x, z + E)), a = (h - hx) / E, b = (h - hz) / E, l = Math.hypot(a, 1, b); p.setY(i, h); nrm.setXYZ(i, a / l, 1 / l, b / l); }
    p.needsUpdate = nrm.needsUpdate = true;
    spots.forEach(([x, z, h, size], i) => put(loose, i, x, Math.min(h, cut(x, z)) + size * 0.35, z, size)); loose.instanceMatrix.needsUpdate = true;
  };
  shape(() => 9);
  return { group, shape, height: (x, z) => mound(x, z, seed) };
};

// ---- Dust and exhaust: soft puffs that always face the viewer. set() places one, show() sends them all to the screen
const haze = (parent, count, colour) => {
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const q = c.getContext('2d'), im = q.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n * 2 - 1, v = j / n * 2 - 1, k = Math.max(0, 1 - Math.hypot(u, v)), a = k * k * (3 - 2 * k) * Math.min(1, Math.max(0, 1.9 * fbm(i / 22, j / 22, 4) - 0.35)); im.data.set([255, 255, 255, 255 * a], 4 * (j * n + i)); }
  q.putImageData(im, 0, 0);
  const g = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1), P = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4), A = new THREE.InstancedBufferAttribute(new Float32Array(count * 2), 2);
  g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv); g.setAttribute('aP', P); g.setAttribute('aA', A); g.instanceCount = count;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { map: { value: new THREE.CanvasTexture(c) }, tint: { value: new THREE.Color(colour).convertLinearToSRGB() } },
    vertexShader: 'attribute vec4 aP; attribute vec2 aA; varying vec2 vUv; varying float vA; void main() { vUv = uv; vA = aA.x; float c = cos(aA.y), s = sin(aA.y); vec4 p = modelViewMatrix * vec4(aP.xyz, 1.0); p.xy += mat2(c, s, -s, c) * position.xy * aP.w; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform sampler2D map; uniform vec3 tint; varying vec2 vUv; varying float vA; void main() { gl_FragColor = vec4(tint, texture2D(map, vUv).a * vA); }' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 5; o.userData.shade = true; parent.add(o);
  return { set: (i, x, y, z, size, alpha, turn = i) => { P.setXYZW(i, x, y, z, size); A.setXY(i, alpha, turn); }, show: () => { P.needsUpdate = A.needsUpdate = true; } };
};
// Exhaust: a steady stream from one point, thicker when the engine is working. It repeats exactly once per cycle, so the loop has no jump
const exhaust = (parent, seconds, colour = '#5d6166') => { const N = 26, puffs = haze(parent, N, colour), life = seconds / Math.round(seconds / 1.5);
  return (t, from, power, drift = [-0.12, 0.62, 0]) => { const p = parent.worldToLocal(from); for (let i = 0; i < N; i++) { const u = ((t * seconds / life + i / N) % 1 + 1) % 1, a = u * life, w = 0.05 * Math.sin(i * 2.4 + a * 2.2) * u; puffs.set(i, p.x + drift[0] * a + w, p.y + drift[1] * a * (1 - 0.28 * u), p.z + drift[2] * a + w * 0.6, 0.06 + 0.3 * u, power * 0.55 * Math.min(1, u * 9) * (1 - u) ** 1.7, i * 1.9 + u); } puffs.show(); }; };
// Dust: puffs that billow out and settle. Each is [time in the cycle, x, y, z, size, strength]
const dust = (parent, seconds, colour, list) => { const puffs = haze(parent, list.length, colour);
  return (t) => { list.forEach(([s, x, y, z, size, power], i) => { const age = ((t - s + 1) % 1) * seconds, life = 1.5 + 0.9 * hash(i, 91), u = age / life; if (u >= 1) return puffs.set(i, 0, -9, 0, 0, 0); const a = hash(i, 92) * 6.283, out = size * 0.9 * (1 - (1 - u) ** 2); puffs.set(i, x + Math.cos(a) * out, y + size * (0.12 + 0.42 * u), z + Math.sin(a) * out, size * (0.45 + 1.0 * Math.sqrt(u)), power * Math.min(1, u * 7) * (1 - u) ** 1.5, i * 2.1 + u * 0.5); }); puffs.show(); }; };
// Flashing amber beacon, once a second: well under the three a second that can harm people with photosensitive epilepsy
const beacon = (parent, x, y, z, size = 1) => { const m = AMBER.clone(); m.toneMapped = false; m.color.set('#d94f00'); m.emissive.set('#ff8a00'); cyl(0.055 * size, 0.03 * size, K, parent, x, y, z).rotation.x = 0; cyl(0.045 * size, 0.07 * size, m, parent, x, y + 0.05 * size, z).rotation.x = 0; add(new THREE.SphereGeometry(0.045 * size, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, parent, x, y + 0.085 * size, z);
  const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [at, a] of [[0, 1], [0.12, 0.95], [0.26, 0.6], [0.5, 0.22], [0.75, 0.06], [1, 0]]) g.addColorStop(at, `rgba(255,128,0,${a})`); q.fillStyle = g; q.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const o = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })); o.position.set(x, y + 0.07 * size, z); o.scale.setScalar(0.8 * size); o.userData.shade = true; parent.add(o);
  return (sec) => { const p = ((sec % 1) + 1) % 1, on = p < 0.12 ? p / 0.12 : Math.max(0, 1 - (p - 0.12) / 0.42) ** 1.6; m.emissiveIntensity = 0.9 * on; o.material.opacity = on; }; };
// Marks a track or tyre has left on the ground, fading out at both ends
const prints = (parent, x0, x1, z, width, pitch, strength, bars = 1, colour = '#3b2c1e') => { const L = x1 - x0, W = 1024, H = 96, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), q = c.getContext('2d'), im = q.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i / W * L, v = Math.abs(j / H * 2 - 1), bar = bars ? (((x + bars * v * 0.0) / pitch) % 1 < 0.55 ? 1 : 0.3) : 0.75, end = Math.min(1, i / W * 2.2, (1 - i / W) * 4) ** 1.5, a = bar * end * Math.min(1, (1 - v) * 7) * (0.45 + 1.0 * fbm(x * 9, v * 4 + 3, 3)); im.data.set([255, 255, 255, 255 * Math.min(1, a)], 4 * (j * W + i)); }
  q.putImageData(im, 0, 0); const map = new THREE.CanvasTexture(c); map.anisotropy = 8; const o = new THREE.Mesh(new THREE.PlaneGeometry(L, width), new THREE.MeshBasicMaterial({ color: colour, map, transparent: true, opacity: strength, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set((x0 + x1) / 2, 0.001, z); o.renderOrder = -1; o.userData.shade = true; parent.add(o); return o; };
// A machine settling after a jolt: a quick swing that dies away. s is when it happens, in cycle time
const jolt = (t, s, seconds, speed = 9, fade = 3.2) => { const a = ((t - s + 1) % 1) * seconds; return a < 3 ? Math.sin(a * speed) * Math.exp(-a * fade) : 0; };

let w = 0;
const render = (cam) => {
  if (canvas.own) return; // the full scene draws itself
  const cw = canvas.clientWidth; if (cw && cw !== w) { w = cw; renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.setSize(cw, cw * 0.75, false); }
  renderer.render(scene, cam);
};

render.renderer = renderer;
return canvas.kit = { widen, renderer, scene, sun, render, mat, Y, K, T, S, G, SEAT, DIRT, LAMP, AMBER, GLASS, muddy, V, add, poly, ext, plan, box, cyl, tube, hash, noise, fbm, crumbs, put, ram, aim, at, rad, ease, heapOf, floor, patch, exhaust, dust, beacon, prints, jolt };
}
