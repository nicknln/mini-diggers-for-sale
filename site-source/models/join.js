// Draws the parts of a machine that never move apart as one piece, which is much quicker than hundreds of separate ones. Looks the same.
import * as THREE from 'three';
import { slim, tiny } from './sky.js';
// group: a part that moves as one. apart: parts inside it that move by themselves
export function join(group, apart = []) {
  group.updateWorldMatrix(true, true); const sets = new Map(), home = group.matrixWorld.clone().invert(), stop = new Set(apart);
  const look = (o) => { if (stop.has(o) || !o.visible) return; const m = o.material;
    if (o.isMesh && !o.isInstancedMesh && !o.userData.shade && !Array.isArray(m) && !m.transparent && !(m.emissive?.getHex() && m.emissiveIntensity) && o.children.length === 0) { const fine = tiny(o) || slim(o), names = Object.keys(o.geometry.attributes).sort().join(), key = [m.uuid, fine, o.castShadow, o.receiveShadow, o.renderOrder, names].join(); if (!sets.has(key)) sets.set(key, { m, fine, names: names.split(','), list: [] }); sets.get(key).list.push(o); }
    o.children.forEach(look); };
  look(group); const rel = new THREE.Matrix4(), turn = new THREE.Matrix3();
  for (const { m, fine, names, list } of sets.values()) { if (list.length < 2) continue;
    const parts = list.map((o) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); rel.multiplyMatrices(home, o.matrixWorld); g.attributes.position.applyMatrix4(rel); g.attributes.normal?.applyNormalMatrix(turn.getNormalMatrix(rel)); if (rel.determinant() < 0) return null; return g; });
    if (parts.includes(null)) continue; const one = new THREE.BufferGeometry();
    for (const n of names) { const size = parts[0].attributes[n].itemSize, all = new Float32Array(parts.reduce((a, g) => a + g.attributes[n].count * size, 0)); let at = 0; for (const g of parts) { all.set(g.attributes[n].array, at); at += g.attributes[n].count * size; } one.setAttribute(n, new THREE.BufferAttribute(all, size)); }
    const o = new THREE.Mesh(one, m), was = list[0]; o.castShadow = was.castShadow && !fine; o.receiveShadow = was.receiveShadow; o.renderOrder = was.renderOrder; o.userData.fine = fine; for (const p of list) p.removeFromParent(); group.add(o); }
}
