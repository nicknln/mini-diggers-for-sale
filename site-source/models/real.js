// Makes a finished machine look more like the yard photos: mud on the raised treads, a little dust and splashes low down,
// paint that isn't perfectly flat, brushed steel, and darker shadows underneath. Nothing that suggests wear, because they're sold new.
import * as THREE from 'three';

const K = 0.6; // how strong it all is, from 0 to 1
const RUBBER = new Set(['24272a', '202225', '23262a', '24272b', '2c3035']); // tyres, rubber tracks and steel track pads

// frame: the group its measurements are taken from. parts: what to change. clean: less mud on the treads. under: false for things without wheels or tracks, null for those that also stay clear of mud
export function real({ scene, frame, parts = [frame], under = true, clean = false }) {
  scene.updateMatrixWorld(true);
  const home = frame.matrixWorld.clone().invert(), up = frame.getWorldPosition(new THREE.Vector3()).y, rel = new THREE.Matrix4(), turn = new THREE.Matrix3(), v = new THREE.Vector3(), made = new Map();
  const kind = (m) => RUBBER.has(m.color.getHexString()) ? 'rubber' : m.metalness > 0.2 ? 'steel' : m.clearcoat > 0 ? 'paint' : 'other';
  const dress = (m, tread, many) => {
    const id = m.uuid + tread + (many ? many.uuid : ''); if (made.has(id)) return made.get(id);
    const o = m.clone(), what = kind(m), place = many && { value: rel.clone() };
    o.customProgramCacheKey = () => `real-${what}-${tread}-${under}`;
    o.onBeforeCompile = (s) => {
      if (place) s.uniforms.uRel = place;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPos, aNor; varying vec3 vP, vN2; uniform mat4 uRel;').replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vP = (uRel * instanceMatrix * vec4(position, 1.0)).xyz; vN2 = mat3(uRel) * mat3(instanceMatrix) * normal;
        #else
          vP = aPos; vN2 = aNor;
        #endif`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        const float K = ${K}; varying vec3 vP, vN2;
        float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
        float f3(vec3 p) { return 0.5 * n3(p) + 0.3 * n3(p * 2.3 + 7.0) + 0.2 * n3(p * 5.1 + 3.0); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vP + 20.0, N2 = normalize(vN2); float cover = 0.0, broad = f3(q * 1.7), fine = f3(q * 34.0), shade = 1.0;
        // light barely reaches underneath, or low between the tracks
        shade *= mix(1.0, 0.5, K * smoothstep(0.1, -0.9, N2.y) * smoothstep(1.7, 0.2, vP.y));
        ${under ? 'shade *= mix(1.0, 0.55, K * smoothstep(0.75, 0.3, vP.y) * smoothstep(0.42, 0.2, abs(vP.z)) * smoothstep(1.2, 0.9, abs(vP.x)));' : ''}
        ${what === 'rubber' && tread ? `// mud packs onto the raised treads and stays off the flat rubber
        cover = ${clean ? 'max(K * smoothstep(0.5, 0.68, f3(q * 17.0)) * 0.24, 0.1 * K * fine)' : 'max(K * smoothstep(0.47, 0.6, f3(q * 17.0)) * 0.9, 0.1 * K * fine)'};` : `// a little yard dust: thin on top, with splashes low down
        cover = K * (0.16 * smoothstep(0.75, 1.0, N2.y) * smoothstep(0.35, 0.7, broad) + ${under === null ? '0.0' : clean ? '0.1' : '0.5'} * smoothstep(0.62, 0.05, vP.y) * smoothstep(0.62, 0.72, f3(q * 62.0)) + 0.1 * smoothstep(0.6, 0.0, vP.y) * broad);`}
        vec3 soil = mix(vec3(0.13, 0.095, 0.066), vec3(0.33, 0.255, 0.185), fine);
        ${what === 'paint' ? 'diffuseColor.rgb *= 1.0 + K * 0.16 * (broad - 0.5);' : ''}
        ${what === 'steel' ? '// faint brush marks\n float brush = 0.5 * n3(vec3(q.x * 9.0, (q.y + 0.05 * n3(q * 3.0)) * 170.0, q.z * 9.0)) + 0.5 * f3(q * 3.0); diffuseColor.rgb *= 1.0 + K * 0.16 * (brush - 0.5);' : ''}
        diffuseColor.rgb = mix(diffuseColor.rgb, soil, cover) * shade;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 1.0, cover); ${what === 'paint' ? 'roughnessFactor = clamp(roughnessFactor + K * 0.16 * (f3(q * 5.0) - 0.4), 0.05, 1.0);' : ''} ${what === 'steel' ? 'roughnessFactor = clamp(roughnessFactor + K * 0.22 * (brush - 0.5), 0.08, 1.0);' : ''}`)
      .replace('#include <clearcoat_normal_fragment_begin>', `#include <clearcoat_normal_fragment_begin>
        ${what === 'paint' ? `#ifdef USE_CLEARCOAT
        { vec3 w = vP * 16.0; float e = 0.35, b = n3(w); vec3 g = vec3(n3(w + vec3(e,0,0)) - b, n3(w + vec3(0,e,0)) - b, n3(w + vec3(0,0,e)) - b); clearcoatNormal = normalize(clearcoatNormal + K * 0.035 * (viewMatrix * vec4(g, 0.0)).xyz); } // sprayed paint is never quite flat
        #endif` : ''}`)
      .replace('#include <aomap_fragment>', `reflectedLight.indirectSpecular *= shade * (1.0 - 0.8 * cover); reflectedLight.indirectDiffuse *= shade;
        #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect *= shade * (1.0 - cover); clearcoatSpecularDirect *= 1.0 - cover;
        #endif
        #include <aomap_fragment>`);
    };
    made.set(id, o); return o; };
  const size = new THREE.Vector3();
  for (const part of parts) part.traverse((o) => {
    const m = o.material; if (!o.isMesh || o.userData.shade || !m.isMeshPhysicalMaterial || m.transparent || m.emissive.getHex() || Object.hasOwn(m, 'onBeforeCompile')) return; // lamps, glass and tyres that already have mud
    const what = kind(m); if (m.map && what !== 'rubber') return; // soil, wood and printed surfaces
    rel.multiplyMatrices(home, o.matrixWorld); rel.elements[13] += up;
    if (o.isInstancedMesh) { o.material = dress(m, true, o); return; }
    const g = o.geometry = o.geometry.clone(), p = g.attributes.position, n = g.attributes.normal, P = new Float32Array(p.count * 3), N = new Float32Array(p.count * 3); turn.getNormalMatrix(rel); let top = -9;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(rel).toArray(P, 3 * i); top = Math.max(top, v.y); v.fromBufferAttribute(n, i).applyMatrix3(turn).normalize().toArray(N, 3 * i); }
    g.setAttribute('aPos', new THREE.BufferAttribute(P, 3)); g.setAttribute('aNor', new THREE.BufferAttribute(N, 3)); g.computeBoundingBox(); g.boundingBox.getSize(size);
    o.material = dress(m, what === 'rubber' && top < 0.8 && Math.max(size.x, size.y, size.z) < 0.45); }); // small and low: a tread, not the band it sits on
  // darker where it touches the ground, and softer shadows further out
  scene.traverse((o) => { if (o.userData.shade && o.material.isMeshBasicMaterial && !o.material.color.getHex()) o.material.opacity = Math.min(1, o.material.opacity * (1 + 0.45 * K)); if (o.isDirectionalLight && o.castShadow) { o.shadow.radius += 3 * K; o.intensity *= 1 + 0.08 * K; } });
}
