// Draws the rendered 3D digger on transparent canvases and ties it to page scroll.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add(still ? 'still' : 'motion');
const SHEETS = {
  logo: { src: 'img/digger-logo.webp', w: 224, h: 168, cols: 6, n: 30 },
  loader: { src: 'img/logo-loader.webp', w: 224, h: 168, cols: 5, n: 20 },
  tractor: { src: 'img/logo-tractor.webp', w: 224, h: 168, cols: 5, n: 20 },
  bucket: { src: 'img/logo-bucket.webp', w: 224, h: 168, cols: 5, n: 20 },
  forklift: { src: 'img/logo-forklift.webp', w: 224, h: 168, cols: 5, n: 20 },
  lift: { src: 'img/digger-lift.webp', w: 720, h: 540, cols: 6, n: 30 },
  drive: { src: 'img/digger-drive.webp', w: 640, h: 480, cols: 4, n: 8 },
};
class Digger {
  constructor(canvas) {
    Object.assign(this, SHEETS[canvas.dataset.digger], { ctx: canvas.getContext('2d'), last: -1, want: 0 });
    canvas.width = this.w; canvas.height = this.h;
    this.img = new Image(); this.img.onload = () => { this.last = -1; this.frame(this.want); }; this.img.src = this.src;
  }
  frame(i) {
    this.want = i;
    if (i === this.last || !this.img.naturalWidth) return;
    this.last = i; this.ctx.clearRect(0, 0, this.w, this.h);
    this.ctx.drawImage(this.img, (i % this.cols) * this.w, Math.floor(i / this.cols) * this.h, this.w, this.h, 0, 0, this.w, this.h);
  }
  lift(t) { this.frame(Math.round(Math.min(1, Math.max(0, t)) * (this.n - 1))); }
}
// Smoothly follow a scroll-driven value; only runs while something is moving.
function follow(read, draw) {
  let now = read(), busy = false;
  const step = () => { const to = read(); now += (to - now) * 0.18; if (Math.abs(to - now) < 0.0008) { now = to; busy = false; } draw(now); if (busy) requestAnimationFrame(step); };
  const wake = () => { if (!busy) { busy = true; requestAnimationFrame(step); } };
  draw(now);
  if (!still) { addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); }
}
const wave = (x) => 0.5 - 0.5 * Math.cos(x * Math.PI);       // 0 → 1 → 0 → 1 ...
const through = (el) => { const r = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); };
// Header machine: matches the section on screen (data-logo) and moves with the scroll
document.querySelectorAll('[data-digger="logo"]').forEach((c) => {
  const spots = [...document.querySelectorAll('[data-logo]')], made = {};
  const under = () => spots.reduce((now, el) => el.getBoundingClientRect().top <= innerHeight * 0.45 ? el.dataset.logo : now, spots.length ? spots[0].dataset.logo : 'logo');
  const layer = (kind) => made[kind] ??= (() => { const e = Object.keys(made).length ? c.cloneNode() : c; e.dataset.digger = kind; if (e !== c) { e.style.opacity = 0; c.parentElement.append(e); } return { e, d: new Digger(e) }; })();
  let kind;
  const pick = () => { const next = under(); if (next === kind) return; const shown = layer(next); kind = next; for (const k in made) made[k].e.style.opacity = k === next ? 1 : 0; };
  const move = (v) => layer(kind).d.lift(still ? 0.7 : wave(v));
  pick(); follow(() => still ? 1 : scrollY / 700, (v) => { pick(); move(v); });
  if (still) addEventListener('scroll', () => { pick(); move(0); }, { passive: true });
  addEventListener('load', () => setTimeout(() => new Set(spots.map((el) => el.dataset.logo)).forEach((k) => { if (!made[k]) layer(k).d.lift(0.5); }), 600));
});
// Large diggers that lift as their section crosses the screen
document.querySelectorAll('[data-digger="lift"][data-auto]').forEach((c) => {
  const d = new Digger(c);
  follow(() => { const r = c.getBoundingClientRect(); return (innerHeight - r.top) / (innerHeight + r.height); }, (v) => d.lift(still ? 0.7 : (v - 0.2) / 0.55));
});
