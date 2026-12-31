// All machines: show one type at a time, and sort by price or width. The address keeps the type, so machines.html#loaders opens on Skid Steer Loaders.
{
const root = document.querySelector('.finder'), pills = [...root.querySelectorAll('.pills button')], sort = root.querySelector('#sort'), list = root.querySelector('.cards'), cards = [...list.children], found = root.querySelector('.found'), link = root.querySelector('#to-compare');
let type = 'all';
const value = (card, by) => card.dataset[by] === '' ? Infinity : +card.dataset[by];
const draw = () => {
  const by = sort.value, shown = cards.filter((c) => 'extra' in c.dataset ? c.dataset.type === type : type === 'all' || c.dataset.type === type), machines = shown.filter((c) => !('extra' in c.dataset)), extras = shown.filter((c) => 'extra' in c.dataset);
  if (by) machines.sort((a, b) => value(a, by) - value(b, by) || 0);
  cards.forEach((c) => { c.hidden = !shown.includes(c); });
  list.append(...machines, ...extras, ...cards.filter((c) => c.hidden));
  pills.forEach((p) => p.setAttribute('aria-pressed', p.dataset.type === type));
  let compare = '';
  root.querySelectorAll('[data-about]').forEach((a) => { a.hidden = a.dataset.about !== type; if (!a.hidden) compare = a.dataset.compare || ''; });
  link.href = compare ? `compare.html#${type}` : 'compare.html'; link.querySelector('span').textContent = compare ? `Compare ${compare}` : 'Compare machines';
  const missing = by ? machines.filter((c) => c.dataset[by] === '').length : 0;
  found.textContent = `Showing ${machines.length} ${machines.length === 1 ? 'machine' : 'machines'}.${missing ? ` ${missing === 1 ? '1 has' : missing + ' have'} no ${by} listed${missing === machines.length ? '' : `, so ${missing === 1 ? 'it’s' : 'they’re'} at the end`}.` : ''}`;
};
const fromAddress = () => {
  const t = location.hash.slice(1); if (!pills.some((p) => p.dataset.type === t)) return;
  type = t; draw(); requestAnimationFrame(() => root.scrollIntoView({ behavior: 'instant' }));
};
pills.forEach((p) => p.addEventListener('click', () => { type = p.dataset.type; draw(); history.replaceState(null, '', type === 'all' ? location.pathname : '#' + type); }));
sort.addEventListener('change', draw); addEventListener('hashchange', fromAddress);
root.querySelector('.tools').hidden = false; draw(); fromAddress();
}
