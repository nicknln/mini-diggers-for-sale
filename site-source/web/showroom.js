{ // keeps these names separate from the other scripts
// Menu pictures turn round once: every one when the menu opens, or one at a time when pointed at
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
const whirl = (face, wait = 0) => {
  if (!face || face.busy || lessMotion.matches) return; face.busy = true;
  const sheet = new Image(), COUNT = 36; sheet.src = face.dataset.turn;
  sheet.decode().then(() => setTimeout(() => {
    let start = 0; face.style.backgroundImage = `url("${sheet.src}")`; face.classList.add('on');
    const step = (t) => {
      start ||= t; const k = Math.min(1, (t - start) / 2600), i = Math.round((k * k * (3 - 2 * k)) * COUNT) % COUNT;
      face.style.backgroundPosition = `${(i % 6) * 20}% ${Math.floor(i / 6) * 20}%`;
      if (k < 1 && face.offsetParent) return requestAnimationFrame(step);
      face.classList.remove('on'); face.busy = false;
    };
    requestAnimationFrame(step);
  }, wait)).catch(() => { face.busy = false; });
};
document.querySelectorAll('.face').forEach((f) => { const a = f.closest('a'); a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') whirl(f); }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) whirl(f); }); });

// Menus open when a mouse rests on them, or with the arrow button by click, touch or keyboard
const mores = [...document.querySelectorAll('.more, .panel-button')], listOf = (b) => document.getElementById(b.getAttribute('aria-controls'));
const setMenu = (b, open) => { const list = listOf(b); if (list.hidden === !open) return; b.setAttribute('aria-expanded', open); list.hidden = !open; if (open) list.querySelectorAll('.face').forEach((f, i) => whirl(f, i * 90)); };
const shutAll = (but) => mores.forEach((b) => { if (b !== but) setMenu(b, false); });
mores.forEach((b) => {
  const item = b.parentElement; let timer = 0, byMouse = false;
  b.addEventListener('click', () => { const open = byMouse || b.getAttribute('aria-expanded') !== 'true'; byMouse = false; shutAll(b); setMenu(b, open); });
  item.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => { if (listOf(b).hidden) byMouse = true; shutAll(b); setMenu(b, true); }, 120); });
  item.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => { byMouse = false; if (!item.contains(document.activeElement) || !document.activeElement.matches(':focus-visible')) setMenu(b, false); }, 280); });
  item.addEventListener('focusout', (e) => { if (e.relatedTarget && !item.contains(e.relatedTarget)) shutAll(); });
});
document.addEventListener('keydown', (e) => { const b = e.key === 'Escape' && mores.find((x) => x.getAttribute('aria-expanded') === 'true'); if (b) { const inside = b.parentElement.contains(document.activeElement); shutAll(); if (inside) b.focus(); } });
document.addEventListener('click', (e) => { if (!e.target.closest('.top')) shutAll(); });
// 3D machine chooser on the home page. It moves on by itself every few seconds until someone picks a machine,
// and waits while it is paused, pointed at, used from the keyboard, off screen or in a background tab.
const tabs = [...document.querySelectorAll('.tabs button')], stage = document.querySelector('.hero .stage'), TURN = 6000;
const show = (b) => {
  tabs.forEach((x) => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('[data-slot]').forEach((s) => { s.hidden = s.dataset.slot !== b.dataset.show; });
  const row = b.parentElement, left = b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
  if (row.scrollWidth > row.clientWidth) row.scrollTo({ left, behavior: lessMotion.matches ? 'auto' : 'smooth' }); // phones: keep the chosen button in view
};
if (stage && tabs.length > 1) {
  let shown = 0, onScreen = false, pointed = false, last = performance.now();
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.4 }).observe(stage);
  stage.addEventListener('pointerenter', () => { pointed = true; }); stage.addEventListener('pointerleave', () => { pointed = false; });
  const timer = setInterval(() => {
    const now = performance.now(), gap = Math.min(500, now - last); last = now;
    const wait = lessMotion.matches || document.hidden || !onScreen || pointed || stage.querySelector(':focus-visible, .slot:not([hidden]) .pause.paused');
    shown = wait ? 0 : shown + gap;
    if (shown >= TURN) { shown = 0; show(tabs[(tabs.findIndex((b) => b.getAttribute('aria-pressed') === 'true') + 1) % tabs.length]); }
  }, 250);
  tabs.forEach((b) => b.addEventListener('click', () => { clearInterval(timer); show(b); }));
}
// If the menu has more links than fit across the screen, use the Machines button instead
const strip = document.querySelector('.bar > .wrap'), fit = () => { strip.classList.remove('tight'); strip.classList.toggle('tight', strip.scrollWidth > strip.clientWidth + 1); };
fit(); addEventListener('resize', fit); document.fonts.ready.then(fit);
}
{ // Machine pages: the name, price and quote button follow down the page once the main button has gone
const bar = document.querySelector('.follow'), button = document.querySelector('.buy .btn');
if (bar && button) new IntersectionObserver(([e]) => { const past = !e.isIntersecting && e.boundingClientRect.top < 100 && e.boundingClientRect.height > 0; bar.classList.toggle('on', past); bar.inert = !past; document.documentElement.classList.toggle('past', past); }, { rootMargin: '-80px 0px 0px' }).observe(button);
}
