// Turnable versions of the machines that already have an animated model.
import { turntable } from './turn.js';
const made = async (file, make, canvas, t, more = () => ({})) => { const rig = (await import(file))[make](canvas); rig.draw(t); const v = rig.view; return turntable({ ...v, face: -(v.follow?.rotation.y ?? 0) * 180 / Math.PI, ...more(v) }); };
export const createR480 = (c) => made('./loader.js', 'createLoader', c, 0);
export const createTitan504 = (c) => made('./tractor.js', 'createTractor', c, 0, (v) => ({ hide: v.extra }));
export const createRockBucket = (c) => made('./bucket.js', 'createBucket', c, 0, (v) => { const b = v.keep[0]; b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); v.scene.children.filter((o) => o !== v.ground && o.isGroup).forEach((o) => { o.visible = false; }); return { keep: [b], under: false, face: 150, near: 0.86, up: -0.04 }; });
export const createTitan25 = (c) => made('./forklift.js', 'createForklift', c, 0);
export const createGenerator = (c) => made('./forklift.js', 'createForklift', c, 0, (v) => { v.load.position.set(0, 0, 0); v.load.rotation.set(0, 0, 0); v.scene.children.filter((o) => o !== v.ground && o.isGroup).forEach((o) => { o.visible = false; }); return { keep: [v.load], follow: v.load, under: false, face: 0 }; });
