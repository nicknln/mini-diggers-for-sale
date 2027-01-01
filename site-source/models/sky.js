// Daylight from the whole sky. Works out, from 24 directions, how much sky each spot on the machine can see, so nooks, undersides and the ground go dark softly,
// the way they do on an overcast day. It is worked out once, then only again while the machine moves, so turning costs very little.
import * as THREE from 'three';
const phone = matchMedia('(max-width: 48rem)').matches, N = phone ? 16 : 24, COLS = phone ? 4 : 6, ROWS = 4, TILE = phone ? 512 : 768;
// rails, posts and hoses are too thin to shade anything softly: they'd leave stripes
export const slim = (o) => { const g = o.geometry, p = g?.parameters; return !!p && ((g.type === 'TubeGeometry' && p.radius < 0.045) || (g.type === 'CylinderGeometry' && Math.max(p.radiusTop, p.radiusBottom) < 0.03 && p.height > 0.3)); };
// bolts and pins are too small to shade anything you'd notice, and there are hundreds of them
const size3 = new THREE.Vector3();
export const tiny = (o) => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius * o.getWorldScale(size3).x < 0.045; };
export function sky({ renderer, scene, spin, size = 3, mid = new THREE.Vector3(0, 1.3, 0), floor = true, skip = [] }) {
  const rt = new THREE.WebGLRenderTarget(COLS * TILE, ROWS * TILE, { depthTexture: new THREE.DepthTexture(COLS * TILE, ROWS * TILE, THREE.UnsignedIntType) });
  const D = [], U = [], V = [], cam = new THREE.OrthographicCamera(-size, size, size, -size, 0, 2 * size), flat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false }), q = new THREE.Vector3();
  for (let i = 0; i < N; i++) { const y = 0.06 + 0.92 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; const d = new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)), u = new THREE.Vector3(0, 1, 0).cross(d).normalize(); D.push(d); U.push(u); V.push(d.clone().cross(u)); }
  const uniforms = { skyMap: { value: rt.depthTexture }, skyD: { value: D }, skyU: { value: U }, skyV: { value: V }, skyIn: { value: new THREE.Matrix4() }, skyMid: { value: mid } };
  const GLSL = `uniform sampler2D skyMap; uniform vec3 skyD[${N}], skyU[${N}], skyV[${N}], skyMid; uniform mat4 skyIn;
    float skySeen(vec3 world, vec3 n) { vec3 p = (skyIn * vec4(world, 1.0)).xyz - skyMid, m = normalize(mat3(skyIn) * n); p += m * 0.014; float got = 0.0, all = 0.0001;
      float spin = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))); vec2 j = vec2(cos(spin), sin(spin)) * 0.9;
      for (int i = 0; i < ${N}; i++) { float w = dot(m, skyD[i]); if (w <= 0.0) continue; all += w; vec2 at = vec2(dot(p, skyU[i]), dot(p, skyV[i])) / ${(2 * size).toFixed(3)} + 0.5; float z = min(0.9999, 0.5 - dot(p, skyD[i]) / ${(2 * size).toFixed(3)} - 0.0022);
        if (at.x < 0.004 || at.x > 0.996 || at.y < 0.004 || at.y > 0.996) { got += w; continue; }
        vec2 tile = vec2(float(i - (i / ${COLS}) * ${COLS}), float(i / ${COLS})), s = j / ${TILE}.0; vec2 a = (tile + clamp(at + s, 0.002, 0.998)) / vec2(${COLS}.0, ${ROWS}.0), b = (tile + clamp(at - s, 0.002, 0.998)) / vec2(${COLS}.0, ${ROWS}.0);
        got += w * 0.5 * (step(z, texture2D(skyMap, a).r) + step(z, texture2D(skyMap, b).r)); }
      return got / all; }
    // the same for the ground, spread wider the lower the light comes in, so no single shadow has an edge
    float skyFloor(vec3 spot) { vec3 p = spot - skyMid; float got = 0.0, all = 0.0001, turn = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) * 0.15;
      for (int i = 0; i < ${N}; i++) { float w = skyD[i].y; all += w; vec2 at = vec2(dot(p, skyU[i]), dot(p, skyV[i])) / ${(2 * size).toFixed(3)} + 0.5; float z = min(0.9999, 0.5 - dot(p, skyD[i]) / ${(2 * size).toFixed(3)} - 0.004); vec2 tile = vec2(float(i - (i / ${COLS}) * ${COLS}), float(i / ${COLS})); float away = smoothstep(0.4, 2.6, length(p.xz)), wide = mix(0.02, 0.1, away);
        for (int k = 0; k < 16; k++) { float a = turn + float(k) * 2.4, r = sqrt((float(k) + 0.5) / 16.0) * wide; vec2 t = at + vec2(cos(a), sin(a)) * r; got += w / 16.0 * ((t.x < 0.004 || t.x > 0.996 || t.y < 0.004 || t.y > 0.996) ? 1.0 : step(z, texture2D(skyMap, (tile + t) / vec2(${COLS}.0, ${ROWS}.0)).r)); } }
      return got / all; }`;
  const ready = (m) => { if (m.userData.sky || !m.isMeshStandardMaterial) return; m.userData.sky = true; const was = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.customProgramCacheKey = () => key + 'sky'; m.onBeforeCompile = (s, r) => { was.call(m, s, r); Object.assign(s.uniforms, uniforms);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <aomap_fragment>', `{ vec3 world = (vec4(-vViewPosition, 0.0) * viewMatrix).xyz + cameraPosition, wn = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        float seen = skySeen(world, wn), under = smoothstep(0.25, -0.6, wn.y), lit = mix(seen, 0.34 * smoothstep(-0.1, 1.6, world.y) + 0.06, under); lit = 0.08 + 0.92 * pow(lit, 1.45);
        reflectedLight.indirectDiffuse *= lit; float shiny = clamp(0.16 + 1.1 * lit, 0.0, 1.0); reflectedLight.indirectSpecular *= shiny; reflectedLight.directDiffuse *= 0.5 + 0.5 * lit;
        #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect *= shiny;
        #endif
        }\n#include <aomap_fragment>`); }; m.needsUpdate = true; };
  // the ground: only the shade shows, so it works on any page colour. It is worked out as one small picture that turns with the machine
  const G = 9.2, pic = new THREE.WebGLRenderTarget(448, 448, { depthBuffer: false }), bakeCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), bakeScene = new THREE.Scene();
  bakeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms, vertexShader: 'varying vec3 w; void main() { w = vec3(position.x, 0.0, -position.y) * ' + (G / 2).toFixed(2) + '; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `varying vec3 w; ${GLSL} void main() { float s = 1.0 - skyFloor(w + vec3(skyMid.x, 0.004, skyMid.z)); gl_FragColor = vec4(0.03, 0.035, 0.045, 0.9 * pow(smoothstep(0.03, 0.95, s), 1.2) * smoothstep(4.5, 2.8, length(w.xz))); }` })));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(G, G), new THREE.MeshBasicMaterial({ map: pic.texture, transparent: true, depthWrite: false, toneMapped: false })); ground.rotation.x = -Math.PI / 2; ground.position.set(mid.x, -0.003, mid.z); ground.renderOrder = -2; ground.userData.shade = true; if (floor) spin.add(ground);
  // skip: scenery that needs no shading
  const away = new Set(); for (const s of skip) s.traverse((o) => away.add(o));
  scene.updateMatrixWorld(true); scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && (o.userData.fine || tiny(o))) away.add(o); });
  const draw = (from, count) => { const hid = [], m = spin.matrixWorld; scene.updateMatrixWorld(true); scene.traverseVisible((o) => { if (away.has(o) ? o.isMesh : o.isSprite || (o.isMesh && (o.userData.shade || o.material.transparent || o.material.isShadowMaterial || o.material.isShaderMaterial)) || slim(o)) hid.push(o); }); hid.forEach((o) => { o.visible = false; });
    const target = renderer.getRenderTarget(), auto = renderer.autoClear, shadows = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.autoClear = false; scene.overrideMaterial = flat; rt.scissorTest = true;
    for (let k = 0; k < count; k++) { const i = (from + k) % N, x = (i % COLS) * TILE, y = Math.floor(i / COLS) * TILE; rt.viewport.set(x, y, TILE, TILE); rt.scissor.set(x, y, TILE, TILE);
      cam.up.copy(q.copy(V[i]).transformDirection(m)); const c = mid.clone().applyMatrix4(m); cam.position.copy(D[i]).transformDirection(m).multiplyScalar(size).add(c); cam.lookAt(c); cam.updateMatrixWorld(); renderer.setRenderTarget(rt); renderer.clear(true, true, false); renderer.render(scene, cam); }
    scene.overrideMaterial = null; if (floor) { renderer.setRenderTarget(pic); renderer.render(bakeScene, bakeCam); } renderer.setRenderTarget(target); renderer.autoClear = auto; renderer.shadowMap.autoUpdate = shadows; hid.forEach((o) => { o.visible = true; }); };
  const scenery = new Set(); for (const s of skip) s.traverse((o) => scenery.add(o)); scene.traverse((o) => { if (o.isMesh && !o.userData.shade && !scenery.has(o)) [o.material].flat().forEach(ready); }); let next = 0;
  return { all: () => draw(0, N), some: (n) => { draw(next, n); next = (next + n) % N; }, place: () => { uniforms.skyIn.value.copy(spin.matrixWorld).invert(); } };
}

// The same daylight for the working scenes on the home page. The sun's own shadow stays on the ground there, to match the picture behind. One direction is redone each time, so it keeps up with the movement
export const outdoors = ({ render, scene, size = 3.4, mid = [0, 1.3, 0], bright = 1.45, skip }) => { let day; return (cam) => {
  if (day) day.some(1); else { const still = new THREE.Group(); scene.add(still); scene.environmentIntensity = bright; render.renderer.toneMappingExposure = 1.04; day = sky({ renderer: render.renderer, scene, spin: still, size, mid: new THREE.Vector3(...mid), floor: false, skip: skip?.() }); day.all(); day.place(); }
  render(cam); }; };
