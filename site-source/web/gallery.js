// Machine photos: small ones change the main picture, and the main photo opens the full-screen viewer. Most machines start with a 3D model
const shot = $('shot'), picks = [...document.querySelectorAll('.shots ul button:not([data-3d])')], photos = [...document.querySelectorAll('#strip a')].map((a) => ({ src: a.href, alt: a.textContent }));
const model = document.querySelector('.spin'), cube = document.querySelector('[data-3d]');
let now = 0, from3d = false;
const turn = (on) => { if (!model) return; model.hidden = !on; shot.hidden = on; cube.setAttribute('aria-pressed', on); if (on) picks.forEach((b) => b.setAttribute('aria-pressed', 'false')); };
cube?.addEventListener('click', () => { now = 0; turn(true); });
const pick = (i) => { turn(false); shot.src = photos[i].src; shot.alt = photos[i].alt; picks.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); now = i; };
picks.forEach((b, i) => b.addEventListener('click', () => pick(i)));
const open = () => { from3d = !!model && !model.hidden; lightbox.open(photos, now); };
$('open').addEventListener('click', open); shot.addEventListener('click', open);
lightbox.box.addEventListener('close', () => { now = lightbox.now; if (from3d) { now = 0; return; } if (now < picks.length) pick(now); else now = Math.max(0, picks.findIndex((b) => b.getAttribute('aria-pressed') === 'true')); });
