// 3D models you can turn right round: drag, swipe sideways, or use the buttons. Loaded when nearly on screen.
const MODELS = {
  he10b: ['excavator', 'createHE10B'], r06: ['r06', 'createR06'], r10eco: ['excavator', 'createR10Eco'], he18b: ['excavator', 'createHE18B'], r10: ['excavator', 'createR10Kubota'], r13: ['excavator', 'createR13'],
  r480: ['turn-stock', 'createR480'], r420: ['r420', 'createR420'], titan504: ['turn-stock', 'createTitan504'], rockbucket: ['turn-stock', 'createRockBucket'], titan25: ['turn-stock', 'createTitan25'], dumper: ['dumper', 'createDumper'], generator: ['generator', 'createGenerator'],
};
const calm = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-spin]').forEach((box) => {
  const canvas = box.querySelector('canvas'), stage = box.querySelector('.turn'), bar = box.querySelector('.turn-bar'), play = bar.querySelector('[data-do=play]'), plus = bar.querySelector('[data-do=in]'), minus = bar.querySelector('[data-do=out]');
  const start = -32, now = { turn: start, tilt: 14, zoom: 1 }, goal = { ...now };
  const lamps = box.querySelector('[data-do=lights]'); let dark = false;
  // the machine at work: one button runs through every movement, the others make one movement each
  const row = box.querySelector('.turn-moves'), go = row?.querySelector('[data-show]'), say = box.querySelector('.turn-say'), at = { back: 0 }, runs = new Map(); let showing = 0, resume = false, fresh = false;
  const smooth = (u) => u * u * u * (u * (6 * u - 15) + 10);
  const move = (id, to, secs, even) => { fresh = true; const from = at[id] ?? 0; if (calm.matches || !secs) { runs.delete(id); at[id] = to; } else runs.set(id, { from, to, secs, even, age: 0 }); };
  const step = (dt) => { for (const [id, m] of runs) { m.age += dt; const u = Math.min(1, m.age / m.secs); at[id] = m.from + (m.to - m.from) * (m.even ? u : smooth(u)); if (u === 1) runs.delete(id); } if ('turn' in at) { now.turn = goal.turn = at.turn; if (!runs.has('turn')) delete at.turn; } };
  const aimed = (id) => runs.get(id)?.to ?? at[id] ?? 0, facing = (to, secs) => { if (to == null) return; const from = now.turn; at.turn = from; move('turn', to + 360 * Math.round((from - to) / 360), secs); if (calm.matches) { now.turn = goal.turn = at.turn; delete at.turn; } };
  const stand = () => { const busy = rig.moving.channels.some((id) => aimed(id)); if (aimed('back') !== +busy) move('back', +busy, 1.3); };
  const marked = () => { for (const b of row.querySelectorAll('[data-move]')) b.classList.toggle('on', aimed(b.dataset.move) > 0.5); go.classList.toggle('on', !!showing); };
  const wait = (secs, mine) => new Promise((ok) => setTimeout(() => ok(mine === showing), secs * 1000));
  const halt = () => { showing = 0; say.textContent = ''; marked(); };
  const show = async () => {
    const mine = showing = Date.now(), { work, channels } = rig.moving, [, , , first] = work[0]; resume = playing; stop(); for (const id of channels) if (aimed(id)) move(id, 0, 0.8);
    facing(first ?? start, 1.2); move('back', 1, 1.3); marked(); run(); if (!await wait(calm.matches ? 0.1 : 0.9, mine)) return;
    for (const [words, to, secs, turn, even] of work) { say.textContent = words; for (const id in to) move(id, to[id], secs, even); facing(turn, 1.1); run(); if (!await wait(calm.matches ? 2 : secs + (even ? 0 : 0.35), mine)) return; }
    for (const id of channels) { runs.delete(id); at[id] = 0; } fresh = true; halt(); move('back', 0, 1.3); if (resume) { playing = true; label(); } run();
  };
  let rig, playing = !calm.matches, visible = false, raf = 0, last = 0, held = null;
  const limit = (v, a, b) => Math.min(b, Math.max(a, v));
  const label = () => { play.textContent = playing ? 'Stop turning' : 'Turn by itself'; };
  const zoomed = () => { plus.disabled = goal.zoom >= 1.9; minus.disabled = goal.zoom <= 1; };
  const tick = (time) => {
    const dt = Math.min(50, Math.max(0, time - last)) / 1000; last = time; raf = 0;
    if (playing && !held) goal.turn += 16 * dt;
    const k = calm.matches || held ? 1 : 1 - Math.exp(-dt * 9); let moving = false;
    for (const n in now) { const d = goal[n] - now[n]; if (Math.abs(d) > 0.002) { now[n] += d * k; moving = true; } }
    if (runs.size || fresh) { step(dt); rig.moving.pose(at); moving = true; fresh = false; }
    rig.view(now.turn, now.tilt, now.zoom, at.back);
    if (visible && (playing || moving || held || runs.size)) raf = requestAnimationFrame(tick);
  };
  const run = () => { if (rig && visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stop = () => { if (playing) { playing = false; goal.turn = now.turn; label(); } };
  // dragging: sideways turns it, up and down tips it (mouse only, so a finger can still scroll the page)
  stage.addEventListener('pointerdown', (e) => { if (!rig || e.button || held) return; stop(); runs.delete('turn'); delete at.turn; resume = false; held = { id: e.pointerId, x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); stage.classList.add('held'); run(); });
  stage.addEventListener('pointermove', (e) => { if (held?.id !== e.pointerId) return; const per = 220 / stage.clientWidth; goal.turn += (e.clientX - held.x) * per; if (e.pointerType === 'mouse') goal.tilt = limit(goal.tilt + (e.clientY - held.y) * per * 0.5, 2, 62); held.x = e.clientX; held.y = e.clientY; });
  const drop = () => { held = null; stage.classList.remove('held'); };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(n, drop);
  bar.addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.do; if (!what || !rig) return;
    if (what === 'left' || what === 'right' || what === 'play') { runs.delete('turn'); delete at.turn; resume = false; }
    if (what === 'play') { playing = !playing; if (!playing) goal.turn = now.turn; label(); return run(); }
    if (what === 'left' || what === 'right') { stop(); goal.turn += what === 'left' ? -45 : 45; }
    if (what === 'in' || what === 'out') { goal.zoom = limit(goal.zoom + (what === 'in' ? 0.3 : -0.3), 1, 1.9); zoomed(); }
    run();
  });
  lamps?.addEventListener('click', () => { dark = !dark; rig.lights(dark); box.classList.toggle('dark', dark); lamps.textContent = dark ? 'Lights off' : 'Lights on'; run(); });
  row?.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b === lamps || !rig?.moving) return;
    if (b === go) { if (showing) { halt(); for (const id of rig.moving.channels) move(id, 0, 1.2); stand(); return run(); } return show(); }
    const id = b.dataset.move, to = aimed(id) > 0.5 ? 0 : 1; if (showing) halt(); move(id, to, +b.dataset.secs || 2); if (b.dataset.turn) { stop(); facing(+b.dataset.turn, 1.2); }
    stand(); marked(); run();
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(stage);
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    try {
      await document.fonts.load('800 20px Archivo');
      const [file, make] = MODELS[box.dataset.spin];
      rig = await (await import(`./${file}.js`))[make](canvas); rig.view(now.turn, now.tilt, now.zoom);
      box.classList.add('live'); bar.hidden = false; lamps.hidden = !rig.lights || box.dataset.spin === 'generator'; // its dials aren’t lamps
      if (row) row.hidden = !rig.moving; label(); zoomed(); run();
      addEventListener('resize', () => rig.view(now.turn, now.tilt, now.zoom, at.back));
    } catch (err) { console.warn('3D view not available, showing the picture instead.', err); }
  }, { rootMargin: '700px' });
  near.observe(box);
});
