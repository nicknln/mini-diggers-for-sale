// Enquiry form: puts the question into an email in the visitor's own email app, ready for them to send.
const form = document.getElementById('ask'), about = new URLSearchParams(location.search).get('about');
if ([...form.about.options].some((o) => o.value === about)) form.about.value = about;
const topic = new URLSearchParams(location.search).get('topic');
if (form.topic?.options && [...form.topic.options].some((o) => o.value === topic)) form.topic.value = topic;
const copyButton = (text) => { const b = Object.assign(document.createElement('button'), { type: 'button', className: 'btn line', textContent: 'Copy the message' });
  b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { b.textContent = 'Couldn’t copy. Please call 07901 863 646'; } }); return b; };
// Says what's missing next to each box, and keeps it there until it's filled in
const SAY = { name: 'Enter your name', tel: 'Enter your phone number', email: 'Enter an email address like name@example.co.uk' };
const check = (box) => { const ok = box.validity.valid && (!box.required || box.value.trim()), id = box.id + '-e'; let p = document.getElementById(id);
  if (ok) { p?.remove(); box.removeAttribute('aria-invalid'); box.removeAttribute('aria-describedby'); return true; }
  if (!p) { p = Object.assign(document.createElement('p'), { id, className: 'wrong' }); box.before(p); }
  p.textContent = SAY[box.name]; box.setAttribute('aria-invalid', 'true'); box.setAttribute('aria-describedby', id); return false; };
form.noValidate = true;
const boxes = Object.keys(SAY).map((n) => form.elements[n]).filter(Boolean);
if (form.postcode) form.postcode.value = sessionStorage.getItem('postcode') || ''; // typed on the delivery check
boxes.forEach((b) => b.addEventListener('input', () => { if (b.getAttribute('aria-invalid')) check(b); }));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const wrong = boxes.filter((b) => !check(b)); if (wrong.length) { document.getElementById('sent').replaceChildren(); wrong[0].focus(); return; }
  const f = Object.fromEntries(new FormData(form)), machine = f.about || 'a machine';
  const subject = f.topic ? f.topic + (f.about ? ': ' + f.about : '') : 'Question about ' + machine;
  const wish = f.topic === 'Arranging a viewing' ? `I’d like to come and see ${!f.about ? machine : f.about === 'Used excavator' ? 'a used excavator' : 'the ' + f.about}.` : `Please send me a quote for ${machine}.`;
  const visit = f.topic === 'Callback request' ? ['Please call me back.', '', `Best time: ${f.time}`] : 'day' in f ? [wish, '', `Day: ${f.day || 'Not sure yet'}`, ...(f.day ? [`Time: ${f.time}`] : []), ...(f.message ? ['', f.message] : [])] : [f.message || wish];
  const body = [...visit, '', ...(f.topic && !f.about ? [] : [`Machine: ${f.about || 'Not sure yet'}`]), `Name: ${f.name}`, `Phone: ${f.tel}`, ...(f.email ? [`Email: ${f.email}`] : []), ...(f.postcode ? [`Deliver to: ${f.postcode.toUpperCase()}`] : [])].join('\r\n');
  const link = document.createElement('a');
  link.href = `mailto:sales@sebmm.co.uk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; link.id = 'mail-link'; link.textContent = 'open it here';
  document.getElementById('sent').replaceChildren('Your email is ready. Press send in your email app to finish.', document.createElement('br'), 'Nothing opened? ', link, ', or copy the message and send it to sales@sebmm.co.uk.', copyButton(body));
  link.click();
});

// Show the machine they picked next to the form (quote page only)
const box = document.getElementById('chosen'), show = () => { const o = form.about.selectedOptions[0]; box.hidden = !o.dataset.photo; if (box.hidden) return; box.querySelector('img').src = o.dataset.photo; box.querySelector('strong').textContent = o.value; box.querySelector('span').textContent = o.dataset.price; };
if (box) { form.about.addEventListener('change', show); show(); }
