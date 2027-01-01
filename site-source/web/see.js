// "See it in action": plays the machine at work inside the picture that is already on the page, once through, then goes back. The 3D code is only fetched when it is pressed.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.min(b, Math.max(a, v)); let current = null;
  document.querySelectorAll('[data-see]').forEach((button) => {
    const box = button.closest('.spin, .photo'), row = box.querySelector('.turn-moves'), bar = box.querySelector('.turn-bar'), hold = bar?.querySelector('[data-do=play]'), plus = bar?.querySelector('[data-do=in]'), minus = bar?.querySelector('[data-do=out]');
    let stage, show = null, token = 0, off = null;
    const on = (yes) => { button.classList.toggle('on', yes); box.closest('.card')?.classList.toggle('acting', yes); };
    const stop = () => {
      if (!off) return; token++; off(); off = null; on(false); box.classList.remove('acting'); if (current === stop) current = null;
      const gone = stage, was = show; stage = show = null; gone.classList.remove('ready'); setTimeout(() => { was?.close(); gone.remove(); }, calm.matches ? 0 : 400); box.dispatchEvent(new Event('action-shut'));
    };
    const start = async () => {
      current?.(); current = stop; const mine = ++token, more = new AbortController(), listen = (el, n, f, o) => el?.addEventListener(n, f, { signal: more.signal, ...o });
      stage = document.createElement('div'); stage.className = 'a-scene'; stage.innerHTML = '<div class="a-veil"></div><p class="a-say" role="status"></p><div class="a-line"></div>';
      const here = stage, canvas = document.createElement('canvas'), say = here.querySelector('.a-say'), line = here.querySelector('.a-line'), veil = here.querySelector('.a-veil'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `3D scene: ${button.dataset.name} at work`); here.prepend(canvas);
      let raf = 0, sizes, seen; off = () => { cancelAnimationFrame(raf); raf = 0; more.abort(); sizes?.disconnect(); seen?.disconnect(); };
      (box.querySelector('.turn') ?? box.querySelector('.album')).after(here); on(true); say.textContent = 'Getting the machine ready…';
      try { await document.fonts.load('800 20px Archivo'); await new Promise((ok) => setTimeout(ok, 60)); const made = await (await import('./action.js')).open(button.dataset.see, canvas); if (mine !== token) return made.close(); show = made; }
      catch (err) { console.warn('3D scene not available.', err); if (mine === token) { say.textContent = 'This device can’t show it. Please see the photos.'; setTimeout(() => mine === token && stop(), 4000); } return; }
      const { steps, cuts } = show, total = steps.reduce((n, s) => n + s[2], 0), cam = { round: steps[0][4], close: steps[0][5], dark: 0, turn: 0, lift: 0, zoom: 1 }; let i = 0, u = calm.matches ? 0.6 : 0, age = 0, gone = 0, last = performance.now(), playing = true, visible = true, held = null, turn = 0, lift = 0, zoom = 1;
      const caption = () => { const [title, fact] = steps[i], b = document.createElement('strong'); b.textContent = title; say.replaceChildren(b); if (fact) { const s = document.createElement('span'); s.textContent = fact; say.append(' ', s); } };
      const frame = (now) => {
        raf = 0; if (mine !== token) return; const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
        if (playing && visible) { age += dt; gone += dt; if (!calm.matches) u = Math.min(1, age / steps[i][2]); if (age >= steps[i][2]) { if (++i === steps.length) return stop(); age = 0; u = calm.matches ? 0.6 : 0; caption(); if (cuts.includes(i)) { Object.assign(cam, { round: steps[i][4], close: steps[i][5], dark: steps[i][6] ? 1 : 0 }); if (!calm.matches) veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-out' }); } } }
        const s = steps[i], slow = calm.matches ? 1 : 1 - Math.exp(-dt * 1.5), quick = calm.matches || held ? 1 : 1 - Math.exp(-dt * 9), want = { round: s[4], close: s[5], dark: s[6] ? 1 : 0, turn, lift, zoom }; let busy = playing || !!held;
        for (const n in want) { const d = want[n] - cam[n]; if (Math.abs(d) > 0.003) { cam[n] += d * (n === 'dark' ? Math.min(1, 1.6 * slow) : n === 'round' || n === 'close' ? slow : quick); busy = true; } else cam[n] = want[n]; }
        s[3](u); show.dusk(cam.dark); show.view(cam.round + cam.turn, cam.close * cam.zoom, cam.lift); line.style.transform = `scaleX(${Math.min(1, gone / total)})`; if (busy && visible) wake(); };
      const wake = () => { if (!raf && mine === token) { if (!raf) raf = requestAnimationFrame(frame); } }, nudge = () => { if (!raf) last = performance.now(); wake(); };
      const zoomed = () => { if (!bar) return; plus.disabled = zoom >= 1.8; minus.disabled = zoom <= 0.8; };
      // the buttons under the picture work the scene while it plays
      listen(bar, 'click', (e) => { const what = e.target.closest('button')?.dataset.do; if (!what) return; e.stopPropagation(); if (what === 'play') { playing = !playing; hold.textContent = playing ? 'Pause' : 'Carry on'; } if (what === 'left') turn -= 45; if (what === 'right') turn += 45; if (what === 'in' || what === 'out') { zoom = clamp(zoom + (what === 'in' ? 0.25 : -0.25), 0.8, 1.8); zoomed(); } nudge(); }, { capture: true });
      listen(row, 'click', (e) => { if (e.target.closest('button') && !button.contains(e.target)) stop(); }, { capture: true });
      listen(here, 'pointerdown', (e) => { if (e.button || held) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY }; here.setPointerCapture(e.pointerId); nudge(); });
      listen(here, 'pointermove', (e) => { if (held?.id !== e.pointerId) return; const per = 200 / here.clientWidth; turn -= (e.clientX - held.x) * per; if (e.pointerType === 'mouse') lift = clamp(lift + (e.clientY - held.y) * per * 0.4, -8, 40); held.x = e.clientX; held.y = e.clientY; });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(here, n, () => { held = null; });
      sizes = new ResizeObserver(() => { if (!here.clientWidth) stop(); else nudge(); }); sizes.observe(here); seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) nudge(); }); seen.observe(here); listen(document, 'visibilitychange', () => { last = performance.now(); });
      if (hold) hold.textContent = 'Pause'; zoomed(); caption(); steps[0][3](u); show.dusk(0); show.view(cam.round, cam.close, 0); box.classList.add('acting'); here.classList.add('ready'); nudge();
    };
    button.addEventListener('click', (e) => { e.stopPropagation(); if (off) stop(); else start(); });
  });
})();
