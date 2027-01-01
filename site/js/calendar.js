// Viewing page: pick a day and a time. The choice goes into the email that ask.js writes.
const ask = document.getElementById('ask'), pick = document.getElementById('pick'), grid = pick.querySelector('.days'), title = pick.querySelector('h3'), said = document.getElementById('picked');
const [back, on] = pick.querySelectorAll('.cal-top button'), clear = document.getElementById('clear-day');
const AHEAD = 90, now = new Date(), from = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), until = new Date(now.getFullYear(), now.getMonth(), now.getDate() + AHEAD);
const closed = (d) => d < from || d > until || d.getDay() % 6 === 0; // weekends, and days that are too soon or too far off
const next = (d, by) => { const n = new Date(d); do n.setDate(n.getDate() + by); while (closed(n) && n >= from && n <= until); return closed(n) ? null : n; };
const words = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
let day = null, focus = closed(from) ? next(from, 1) : from, month = new Date(focus.getFullYear(), focus.getMonth(), 1);

function draw() {
  title.textContent = month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), lead = (month.getDay() + 6) % 7, all = Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1));
  if (focus.getMonth() !== month.getMonth() || focus.getFullYear() !== month.getFullYear()) focus = all.find((d) => !closed(d)) || focus; // one day at a time takes the Tab key, arrow keys move between them
  grid.replaceChildren(...Array.from({ length: lead }, () => document.createElement('span')), ...all.map((d) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: d.getDate(), disabled: closed(d), tabIndex: +d === +focus ? 0 : -1 });
    b.setAttribute('aria-label', words(d)); b.setAttribute('aria-pressed', +d === +day); b.dataset.day = d.getDate(); return b;
  }));
  back.disabled = month <= from; on.disabled = new Date(month.getFullYear(), month.getMonth() + 1, 1) > until;
}
function say() {
  const time = ask.elements.time.value;
  ask.elements.day.value = day ? `${words(day)} ${day.getFullYear()}` : '';
  said.textContent = day ? `${words(day)}, ${time.toLowerCase()}` : 'No day picked yet'; clear.hidden = !day;
}
const go = (d) => { focus = d; month = new Date(d.getFullYear(), d.getMonth(), 1); draw(); grid.querySelector('[tabindex="0"]').focus(); };
const turn = (by) => { month = new Date(month.getFullYear(), month.getMonth() + by, 1); draw(); };
back.addEventListener('click', () => turn(-1)); on.addEventListener('click', () => turn(1));
grid.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; day = new Date(month.getFullYear(), month.getMonth(), +b.dataset.day); go(day); say(); });
grid.addEventListener('keydown', (e) => {
  const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!by) return;
  e.preventDefault(); const d = next(focus, by); if (d) go(d);
});
clear.addEventListener('click', () => { day = null; draw(); say(); grid.querySelector('[tabindex="0"]').focus(); });
ask.addEventListener('change', (e) => { if (e.target.name === 'time') say(); });
draw(); say(); pick.hidden = false;
