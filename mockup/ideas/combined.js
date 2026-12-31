// Stacking panels
const panels = [...document.querySelectorAll('.panel')], main = document.getElementById('main');
const place = () => (scrollY - main.offsetTop) / panels[0].offsetHeight;
const go = (i) => scrollTo({ top: main.offsetTop + i * panels[0].offsetHeight, behavior: still ? 'auto' : 'smooth' });
// A focused button must not sit underneath a later panel
panels.forEach((p, i) => p.addEventListener('focusin', () => { if (Math.abs(place() - i) > 0.4) go(i); }));
follow(place, (v) => { if (!still) panels.forEach((p, i) => p.style.setProperty('--p', Math.min(1, Math.max(0, v - i)))); });
// Underline the link for the section on screen
{ const links = [...document.querySelectorAll('.top a')], about = document.getElementById('about'), more = document.querySelector('.more');
  const mark = () => { const half = innerHeight * 0.45, now = about.getBoundingClientRect().top <= half ? '#about' : more.getBoundingClientRect().top <= half ? '' : panels[Math.min(panels.length - 1, Math.max(0, Math.round(place())))].querySelector('.btn').getAttribute('href');
    links.forEach((a) => a.getAttribute('href') === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
  addEventListener('scroll', mark, { passive: true }); mark(); }
