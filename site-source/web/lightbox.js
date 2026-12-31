// Full-screen photo viewer: arrows, arrow keys or a swipe move through one machine's photos
const $ = (id) => document.getElementById(id);
const lightbox = (() => {
  const box = $('box'), full = $('full'); let photos = [], now = 0;
  if (!box) return null;
  const show = (i) => {
    now = (i + photos.length) % photos.length; const { src, alt } = photos[now];
    full.src = src; full.alt = alt; $('cap').textContent = alt; $('count').textContent = `Photo ${now + 1} of ${photos.length}`;
    for (const k of [now + 1, now - 1]) new Image().src = photos[(k + photos.length) % photos.length].src;
  };
  $('prev').addEventListener('click', () => show(now - 1)); $('next').addEventListener('click', () => show(now + 1)); $('shut').addEventListener('click', () => box.close());
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(now - 1); if (e.key === 'ArrowRight') show(now + 1); });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); }); // the dark area around the photo
  let from = null; // swipe on a phone
  full.addEventListener('touchstart', (e) => { from = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  full.addEventListener('touchend', (e) => { if (from === null) return; const d = e.changedTouches[0].clientX - from; if (Math.abs(d) > 45) show(now + (d < 0 ? 1 : -1)); from = null; });
  return { box, get now() { return now; }, open(list, i = 0) { photos = list; $('prev').hidden = $('next').hidden = list.length < 2; show(i); box.showModal(); document.documentElement.style.overflow = 'hidden'; } };
})();
