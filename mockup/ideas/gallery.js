// Digger photos: small ones change the main photo; the main photo opens the full-screen gallery
const $ = (id) => document.getElementById(id), shot = $('shot'), box = $('box'), full = $('full');
const picks = [...document.querySelectorAll('.shots ul button')], photos = [...document.querySelectorAll('#strip a')].map((a) => ({ src: a.href, alt: a.textContent }));
let now = 0;
const pick = (i) => { shot.src = photos[i].src; shot.alt = photos[i].alt; picks.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); now = i; };
picks.forEach((b, i) => b.addEventListener('click', () => pick(i)));
const show = (i) => {
  now = (i + photos.length) % photos.length; const { src, alt } = photos[now];
  full.src = src; full.alt = alt; $('cap').textContent = alt; $('count').textContent = `Photo ${now + 1} of ${photos.length}`;
  for (const k of [now + 1, now - 1]) new Image().src = photos[(k + photos.length) % photos.length].src;
};
const open = () => { show(now); box.showModal(); document.documentElement.style.overflow = 'hidden'; };
$('open').addEventListener('click', open); shot.addEventListener('click', open);
$('prev').addEventListener('click', () => show(now - 1)); $('next').addEventListener('click', () => show(now + 1)); $('shut').addEventListener('click', () => box.close());
box.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (now < picks.length) pick(now); else now = Math.max(0, picks.findIndex((b) => b.getAttribute('aria-pressed') === 'true')); });
box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(now - 1); if (e.key === 'ArrowRight') show(now + 1); });
box.addEventListener('click', (e) => { if (e.target === box) box.close(); }); // the dark area around the photo
// Swipe on a phone
let from = null;
full.addEventListener('touchstart', (e) => { from = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
full.addEventListener('touchend', (e) => { if (from === null) return; const d = e.changedTouches[0].clientX - from; if (Math.abs(d) > 45) show(now + (d < 0 ? 1 : -1)); from = null; });
