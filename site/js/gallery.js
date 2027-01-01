// Machine photos: small ones change the main picture, and the main photo opens the full-screen viewer. Most machines start with a 3D model
const shot = $('shot'), picks = [...document.querySelectorAll('.shots ul button:not([data-3d])')], photos = [...document.querySelectorAll('#strip a')].map((a) => ({ src: a.href, alt: a.textContent }));
const model = document.querySelector('.spin'), cube = document.querySelector('[data-3d]');
let now = 0, from3d = false;
const turn = (on) => { if (!model) return; model.hidden = !on; shot.hidden = on; cube.setAttribute('aria-pressed', on); if (on) picks.forEach((b) => b.setAttribute('aria-pressed', 'false')); };
cube?.addEventListener('click', () => { now = 0; turn(true); });
// the maker's own pictures sit in a second row, so each says which photo it is
const own = photos.length - document.querySelectorAll('.theirs button').length, place = (b, k) => +(b.dataset.n ?? k);
const pick = (i) => { turn(false); shot.classList.toggle('whole', i >= own); shot.src = photos[i].src; shot.alt = photos[i].alt; picks.forEach((b, k) => b.setAttribute('aria-pressed', place(b, k) === i)); now = i; };
picks.forEach((b, i) => b.addEventListener('click', () => pick(place(b, i))));
const open = () => { from3d = !!model && !model.hidden; lightbox.open(photos, now); };
$('open').addEventListener('click', open); shot.addEventListener('click', open);
lightbox.box.addEventListener('close', () => { now = lightbox.now; if (from3d) { now = 0; return; } if (picks.some((b, k) => place(b, k) === now)) pick(now); else { const k = picks.findIndex((b) => b.getAttribute('aria-pressed') === 'true'); now = k < 0 ? 0 : place(picks[k], k); } });
