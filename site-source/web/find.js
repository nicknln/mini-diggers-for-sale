// Menu search: looks through the machines and pages already on the site. Nothing typed here is sent anywhere. build.py adds DATA.
{
const ROOT = new URL('../', document.currentScript.src).href;
const box = document.querySelector('dialog.find'), input = box.querySelector('input'), out = box.querySelector('.find-out'), say = box.querySelector('[role=status]'), chips = [...box.querySelectorAll('.find-tags button')];
const esc = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), flat = (t) => t.toLowerCase().replace(/(\d),(?=\d{3})/g, '$1').replace(/[’']/g, '').replace(/[^a-z0-9£.]+/g, ' ').trim();
const LIKE = { digger: 'excavator', diggers: 'excavator', excavators: 'excavator', dozer: 'skid', bobcat: 'skid', loaders: 'loader', dumpers: 'dumper', barrow: 'dumper', lorry: 'delivery', shipping: 'delivery', transport: 'delivery', collection: 'collect', pickup: 'collect', gate: 'gate', gates: 'gate', hammer: 'breaker', genny: 'generator', generators: 'generator', forklifts: 'forklift', truck: 'forklift', tractors: 'tractor', buckets: 'bucket', visit: 'viewing', view: 'viewing', phone: 'contact', number: 'contact', email: 'contact', cost: 'price', prices: 'price', guarantee: 'warranty', gardens: 'garden' };
const SKIP = new Set('a an the for with and or of in on to my me i need want some is are do you your can what which'.split(' '));
const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; let i = 0; while (a[i] && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)); };
for (const d of DATA) { d.head = flat(`${d.name} ${d.name.replace(/-/g, '')} ${d.kind} ${d.also || ''}`); d.rest = d.bits.map((b) => [b, flat(b), flat(b).replace(/ /g, '')]); }
const KNOWN = [...new Set([...DATA.flatMap((d) => d.head.split(' ')), ...Object.keys(LIKE), 'breaker', 'diesel', 'petrol', 'engine', 'tracks', 'garden', 'hydraulic', 'drainage'])].filter((w) => w.length > 4), EVERY = new Set(DATA.flatMap((d) => [d.head, ...d.rest.map((r) => r[1])]).join(' ').split(' '));
const spell = (w) => w.length < 5 || /\d/.test(w) || KNOWN.includes(w) || [...EVERY].some((x) => x.startsWith(w)) ? w : KNOWN.find((k) => near(w, k)) || w;
function look(text) {
  let q = flat(text), cap = null, why;
  const m = q.match(/\b(?:under|below|less than|up to|max)\s*£?\s*(\d+(?:\.\d+)?)\s*(k)?\b/); if (m) { cap = m[1] * (m[2] ? 1000 : 1); q = q.replace(m[0], ' '); }
  const words = q.split(' ').filter((w) => w && !SKIP.has(w)).map(spell).map((w) => LIKE[w] || w); if (!words.length && !cap) return [];
  const found = [];
  for (const d of DATA) {
    if (cap && !(d.price && d.price <= cap)) continue;
    let score = 0, ok = true; why = '';
    for (const w of words) {
      const t = w;
      if (d.head.split(' ').some((x) => x.startsWith(t))) score += 10;
      else { const r = d.rest.find((r) => ` ${r[1]}`.includes(` ${t}`) || (t.length > 3 && /\d/.test(t) && r[2].includes(t))); if (!r) { ok = false; break; } score += 3; why ||= r[0]; }
    }
    if (ok) found.push({ d, score, why: why || d.line });
  }
  return found.sort((a, b) => b.score - a.score || (cap ? a.d.price - b.d.price : 0));
}
const ring = (text, q) => { const w = flat(q).split(' ').filter((x) => x.length > 1 && !SKIP.has(x)).map((x) => x.replace(/[.£]/g, '\\$&')); return w.length ? esc(text).replace(new RegExp(`(?<![\\w&#])(${w.join('|')})`, 'gi'), '<mark>$1</mark>') : esc(text); };
const show = (d) => { const p = out.querySelector('.find-look'); if (!p || !d.img) return; out.querySelectorAll('.on').forEach((a) => a.classList.remove('on')); out.querySelector(`[data-i="${DATA.indexOf(d)}"]`)?.classList.add('on');
  p.innerHTML = `<img src="${ROOT}${d.img}" alt=""><div><h3>${esc(d.name)}</h3><p><strong>${d.cost}</strong></p><dl>${d.specs.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><div class="go"><a class="btn yellow" href="${ROOT}${d.to}">See this machine</a><a class="btn line" href="${ROOT}enquire.html?about=${encodeURIComponent(d.name)}">Get a quote</a></div></div>`; };
function draw() {
  const q = input.value.trim(), all = look(q), kit = all.filter((r) => r.d.img), pages = all.filter((r) => !r.d.img).slice(0, 4); chips.forEach((c) => c.setAttribute('aria-pressed', c.textContent.toLowerCase() === q.toLowerCase())); out.className = 'find-out'; out.hidden = !q; if (!q) { out.innerHTML = say.textContent = ''; return; }
  if (!all.length) { out.classList.add('find-none'); out.innerHTML = `<h2>Nothing matches “${esc(q)}”</h2><p>Try one of the popular searches, or ask us and we’ll help you find it.</p><div class="go"><a class="btn yellow" href="${ROOT}contact.html">Ask us</a><a class="btn line" href="${ROOT}machines.html">See all machines</a></div>`; say.textContent = 'No matches'; return; }
  const row = ({ d, why }) => `<li><a href="${ROOT}${d.to}" data-i="${DATA.indexOf(d)}"${d.img ? '' : ' class="page"'}>${d.img ? `<img src="${ROOT}${d.small}" alt="">` : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/></svg>'}<span><b>${ring(d.name, q)}</b><span class="why">${ring(why, q)}</span></span>${d.img ? `<span class="cost">${d.cost}</span>` : ''}</a></li>`;
  const M = kit.length ? `<h2>${kit.length} ${kit.length > 1 ? 'machines' : 'machine'}</h2><ul class="find-list">${kit.map(row).join('')}</ul>` : '', P = pages.length ? `<h2>${kit.length ? 'Also on our site' : 'On our site'}</h2><ul class="find-list">${pages.map(row).join('')}</ul>` : '';
  out.innerHTML = `<div>${!kit.length || (pages[0]?.score > kit[0].score) ? P + M : M + P}</div>${kit.length ? '<div class="find-look"></div>' : ''}`; if (kit.length) { out.classList.add('has'); show(kit[0].d); }
  say.textContent = `${all.length} ${all.length > 1 ? 'results' : 'result'}`;
}
const point = (e) => { const a = e.target.closest?.('[data-i]'); if (a) show(DATA[a.dataset.i]); }; out.addEventListener('pointerover', point); out.addEventListener('focusin', point);
input.addEventListener('input', draw); chips.forEach((c) => c.addEventListener('click', () => { input.value = c.textContent; draw(); box.querySelector('.find-body').scrollTop = 0; }));
let from; document.querySelectorAll('.find-open').forEach((b) => b.addEventListener('click', () => { from = b; box.showModal(); input.focus(); input.select(); }));
box.addEventListener('close', () => from?.focus());
box.querySelector('.find-shut').addEventListener('click', () => box.close()); box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); out.querySelector('.find-list a')?.focus(); });
box.addEventListener('keydown', (e) => { if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; const l = [...out.querySelectorAll('.find-list a')], i = l.indexOf(document.activeElement); if (!l.length || (i < 0 && document.activeElement !== input)) return; e.preventDefault(); (l[i + (e.key === 'ArrowDown' ? 1 : -1)] || (e.key === 'ArrowUp' ? input : l[l.length - 1])).focus(); });
}
