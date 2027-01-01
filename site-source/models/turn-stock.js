// Turnable versions of the machines that already have an animated model.
import { turntable } from './turn.js';
const made = async (file, make, canvas, t, more = () => ({})) => { const rig = (await import(file))[make](canvas); rig.draw(t); const v = { ...rig.view, draw: rig.draw }; return turntable({ ...v, face: -(v.follow?.rotation.y ?? 0) * 180 / Math.PI, ...more(v) }); };
export const createR480 = (c) => made('./loader.js', 'createLoader', c, 0);
export const createTitan504 = (c) => made('./tractor.js', 'createTractor', c, 0, (v) => ({ hide: v.extra }));
// The bucket stands alone until it works: then a digger arm and a heap of rock arrive, and it digs, lifts and tips
export const createRockBucket = (c) => made('./bucket.js', 'createBucket', c, 0, (v) => {
  const b = v.keep[0], stood = { y: 0 }; b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); const loose = v.scene.children.filter((o) => o !== v.ground && o.isGroup); loose.forEach((o) => { o.visible = false; });
  const rest = v.ground.children.filter((o) => o !== b), smooth = (u) => u * u * (3 - 2 * u); let first = true, was = -1;
  const pose = ({ go = 0, dig = 0 }) => {
    if (first) { stood.y = v.ground.position.y; first = false; }
    const here = go > 0.001; for (const o of [...rest, ...loose]) o.visible = here; if (!here) { b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); v.ground.position.y = stood.y; was = -1; return; }
    if (was !== dig || go < 1) v.draw(dig, false); was = go < 1 ? -1 : dig;
    const near = smooth(Math.min(1, go / 0.6)), slide = (1 - smooth(Math.max(0, (go - 0.35) / 0.65))) * 5, a = v.arm.rotation.z; v.ground.position.y = stood.y * (1 - near);
    b.position.multiplyScalar(near); b.rotation.z *= near; v.arm.position.copy(b.position); v.arm.position.x += Math.cos(a) * slide; v.arm.position.y += Math.sin(a) * slide; for (const o of v.joints) o.visible = go > 0.995; v.arm.visible = go > 0.35; };
  return { keep: [b], under: false, face: 150, near: 0.86, up: -0.04, room: { tall: 3.5, reach: 2.0 }, moving: { channels: ['go', 'dig'], pose, work: [['Getting into place', { go: 1 }, 2.2], ['Digging into the rock', { dig: 0.3 }, 3.6, null, true], ['Lifting a full bucket', { dig: 0.56 }, 3.1, null, true], ['Tipping it out', { dig: 0.78 }, 2.7, null, true], ['Swinging back', { dig: 1 }, 2.6, null, true], ['Back to the start', { go: 0 }, 2]] } }; });
export const createTitan25 = (c) => made('./forklift.js', 'createForklift', c, 0);
