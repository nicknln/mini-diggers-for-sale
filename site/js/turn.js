// Puts any of the machines on a turntable: hides the scenery, centres the machine and works out how far back to stand.
import * as THREE from 'three';
import { real } from './real.js';
import { sky } from './sky.js';
const still = matchMedia('(prefers-reduced-motion: reduce)'); // one jump instead of a movement, so the shading is redone in full

export function turntable({ scene, render, ground, keep, hide = [], face = 0, near = 1, up = 0, follow = ground, under = true, moving = null, carry = null, room = null, bright = 1.75, renderer = render.renderer }) {
  scene.updateMatrixWorld(true);
  // rams are placed in the scene itself, so tie them to the machine before it turns
  for (const o of [...scene.children]) if (o !== ground && o.isGroup) { ground.attach(o); keep = [...keep, o]; }
  for (const o of ground.children) if (!keep.includes(o)) o.visible = false;
  for (const o of hide) o.visible = false;
  ground.rotation.y = 0; ground.updateMatrixWorld(true);
  const box = new THREE.Box3(), one = new THREE.Box3(), seen = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const parts = []; for (const k of keep) k.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.shade && seen(o)) { one.setFromObject(o, true); if (one.max.y > -1) { box.union(one); parts.push(one.clone()); } } });
  const mid = box.getCenter(new THREE.Vector3()), sunk = box.min.y < -0.05 || box.min.y > 0.05 ? box.min.y : 0, tall = box.max.y - sunk; let reach = 0;
  for (const b of parts) for (const x of [b.min.x, b.max.x]) for (const z of [b.min.z, b.max.z]) reach = Math.max(reach, Math.hypot(x - mid.x, z - mid.z));
  const spin = new THREE.Group(); scene.add(spin); spin.add(ground); ground.position.set(-mid.x, ground.position.y - sunk, -mid.z);
  if (!scene.children.some((o) => o.material?.isShadowMaterial)) { const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.24, depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.y = -0.004; f.receiveShadow = true; f.renderOrder = -2; scene.add(f); }
  real({ scene, frame: follow, parts: keep.filter(seen), under, clean: !!renderer });
  const wide = renderer ? 15 : 10, half = Math.tan(THREE.MathUtils.degToRad(wide));
  const cam = new THREE.PerspectiveCamera(2 * wide, 4 / 3, 0.1, 100), rad = THREE.MathUtils.degToRad;
  const big = moving ? room ?? space({ moving, scene, keep, seen, tall, reach }) : { tall, reach }, mix = (a, b, u) => a + (b - a) * u;
  const day = renderer && sky({ renderer, scene, spin, ...(reach > 2.6 ? { size: reach * 1.25, mid: new THREE.Vector3(0, Math.max(1.3, tall / 2), 0) } : {}) }); let lit = false;
  if (day) { for (const o of scene.children) { if (o.material?.isShadowMaterial) o.visible = false; if (o.isDirectionalLight) { o.intensity *= 0.95; o.shadow.radius = 8; } } scene.traverse((o) => { if (o.userData.shade && o.material.isMeshBasicMaterial && !o.material.map?.isRenderTargetTexture) o.visible = false; }); scene.environmentIntensity = bright; renderer.toneMappingExposure = 1.06;
    if (moving) { const pose = moving.pose; moving = { ...moving, pose: (p) => { pose(p); if (lit) (still.matches ? day.all() : day.some(4)); } }; } }
  // back: 0 stands close, 1 stands far enough away to see every movement
  const view = (turn, tilt, zoom = 1, back = 0) => { spin.rotation.y = rad(turn + face); const e = rad(tilt), T = mix(tall, big.tall, back), R = mix(reach, big.reach, back), Y = T * (0.5 + up), far = Math.max(R * 0.98 / (half * 4 / 3) + R * 0.4, (T * 0.5 * Math.cos(e) + R * 0.9 * Math.sin(e)) * 1.06 / half + R * 0.85) / near / zoom; cam.position.set(0, Y + far * Math.sin(e), far * Math.cos(e)); cam.lookAt(0, Y, 0); if (day) { spin.updateMatrixWorld(true); if (!lit) { day.all(); lit = true; } day.place(); } render(cam); };
  // A cool light from behind picks out the edges
  const rim = new THREE.DirectionalLight('#dbe9ff', 1.1); rim.position.set(-5, 4.5, -5.5); scene.add(rim);
  return { view, lights: working({ scene, spin, keep, seen, face, rim, carry }), moving };
}

// How much room the machine needs when it works: tries every pose it will take
function space({ moving, scene, keep, seen, tall, reach }) {
  const box = new THREE.Box3(), now = {}, rest = {}, most = { tall, reach };
  const look = (p) => { moving.pose({ ...rest, ...p }); scene.updateMatrixWorld(true); for (const k of keep) k.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.shade || !seen(o)) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); most.tall = Math.max(most.tall, box.max.y); for (const x of [box.min.x, box.max.x]) for (const z of [box.min.z, box.max.z]) most.reach = Math.max(most.reach, Math.hypot(x, z) * 0.97); }); };
  for (const id of moving.channels) rest[id] = 0;
  for (const [, to] of moving.work) { Object.assign(now, to); look(now); }
  for (const id of moving.channels) look({ [id]: 1 });
  moving.pose(rest); scene.updateMatrixWorld(true); return most;
}

// Working lights: finds the lamps on a machine, then gives each a glow and a beam, with the daylight turned down. Null if it has none.
export function working({ scene, spin, keep, seen, face, rim, carry = null }) {
  spin.rotation.y = 0; scene.updateMatrixWorld(true);
  const found = [], one = new THREE.Box3(), size = new THREE.Vector3(), th = THREE.MathUtils.degToRad(-face), ahead = new THREE.Vector3(Math.cos(th), 0, -Math.sin(th));
  for (const k of keep) k.traverse((o) => {
    const glow = o.isMesh && o.material.emissive?.getHexString(); if ((glow !== 'fff3d6' && glow !== 'ff5a00') || !seen(o)) return;
    o.geometry.computeBoundingBox(); one.copy(o.geometry.boundingBox).getSize(size);
    const at = one.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld), axis = size.x <= size.y && size.x <= size.z ? [1, 0, 0] : size.z <= size.y ? [0, 0, 1] : [0, 1, 0];
    const dir = new THREE.Vector3(...axis).transformDirection(o.matrixWorld); if (dir.dot(ahead) < 0) dir.negate(); dir.y = Math.min(dir.y, 0); dir.normalize();
    found.push({ o, at, dir, white: glow === 'fff3d6' });
  });
  if (!found.some((f) => f.white)) return null;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [k, a] of [[0, 1], [0.12, 0.85], [0.3, 0.28], [0.6, 0.07], [1, 0]]) g.addColorStop(k, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const halo = new THREE.CanvasTexture(c), rig = new THREE.Group(), add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }; rig.visible = false; spin.add(rig);
  // the beam is brightest at the lamp and melts away at its sides and end
  const beam = new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, vertexShader: 'varying vec3 n, v; varying float a; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; a = uv.y; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 n, v; varying float a; void main() { float s = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(1., .9, .68, .3 * s * s * a * a); }' });
  const from = new THREE.Vector3(), way = new THREE.Vector3(), whites = found.filter((f) => f.white), ride = [];
  for (const { o, at, dir, white } of found) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: white ? '#fff1cf' : '#ff8a2a', ...add })); s.position.copy(at).addScaledVector(dir, 0.06); s.scale.setScalar(white ? 0.5 : 0.3); rig.add(s); ride.push([s, o.parent]);
    if (!white) continue;
    from.add(at); way.add(dir);
    const len = 2.1, aim = dir.clone().add(new THREE.Vector3(0, -0.42, 0)).normalize(), cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, len, 48, 1, true), beam);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), aim); cone.position.copy(at).addScaledVector(aim, len / 2 + 0.02); rig.add(cone); ride.push([cone, o.parent]);
  }
  from.divideScalar(whites.length); way.normalize();
  const lamp = new THREE.SpotLight('#ffe6b0', 0, 9, 0.75, 0.8, 1.4); lamp.position.copy(from).addScaledVector(way, 0.05); lamp.target.position.copy(from).addScaledVector(way, 2.2).setY(0); spin.add(lamp, lamp.target);
  const far = 0.9 + from.y * 0.5, pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.8), new THREE.MeshBasicMaterial({ map: halo, color: '#ffe2a6', opacity: 0.34, ...add })); pool.rotation.set(-Math.PI / 2, 0, Math.atan2(-way.z, way.x)); pool.position.set(from.x + way.x * far, 0.006, from.z + way.z * far); pool.renderOrder = -1; rig.add(pool);
  if (carry) { scene.updateMatrixWorld(true); for (const [o, p] of ride) { p.attach(o); o.visible = false; } for (const o of [pool, lamp, lamp.target]) carry.attach(o); pool.visible = false; } // the glow moves with its lamp
  const shown = carry ? [...ride.map(([o]) => o), pool] : [];
  const suns = scene.children.filter((o) => o.isLight).map((o) => [o, o.intensity]), sky = scene.environmentIntensity, was = new Map(found.map((f) => [f.o.material, f.o.material.emissiveIntensity]));
  return (on) => { rig.visible = on; for (const o of shown) o.visible = on; lamp.intensity = on ? 26 : 0; for (const [l, i] of suns) l.intensity = l === rim ? i * (on ? 0.8 : 1) : i * (on ? 0.24 : 1); scene.environmentIntensity = sky * (on ? 0.42 : 1); for (const [m, i] of was) m.emissiveIntensity = on ? 3 : i; };
}
