// All machines: arrows (or a swipe) step through a machine's pictures, starting with the 3D one. The picture itself opens the full-screen photos
document.querySelectorAll('.album').forEach((b) => {
  const card = b.parentElement, img = b.querySelector('img'), many = b.querySelector('.many'), status = card.querySelector('[role=status]'), photos = JSON.parse(b.dataset.photos), start = { src: img.src, text: many.textContent }, all = photos.length + 1;
  let now = 0; // 0 is the 3D picture
  const step = (by) => {
    now = (now + by + all) % all; const shot = photos[now - 1];
    img.src = shot ? shot.src : start.src; img.alt = shot ? shot.alt : ''; b.classList.toggle('real', !!shot);
    many.textContent = shot ? `Photo ${now} of ${photos.length}` : start.text; status.textContent = shot ? `Photo ${now} of ${photos.length}. ${shot.alt}` : '3D picture';
    const next = photos[(now + by + all) % all - 1]; if (next) new Image().src = next.src;
  };
  card.querySelectorAll('.step').forEach((a) => a.addEventListener('click', () => step(+a.dataset.by)));
  let from = null;
  b.addEventListener('touchstart', (e) => { from = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  b.addEventListener('touchend', (e) => { if (from === null) return; const d = e.changedTouches[0].clientX - from; from = null; if (Math.abs(d) > 35) { e.preventDefault(); step(d < 0 ? 1 : -1); } });
  b.addEventListener('click', () => {
    lightbox.box.setAttribute('aria-label', `${b.dataset.name} photos`); $('to').href = b.dataset.to; $('to').textContent = `See the ${b.dataset.name}`;
    lightbox.open(photos, Math.max(0, now - 1));
  });
});
