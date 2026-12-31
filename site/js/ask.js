// Enquiry form: puts the question into an email in the visitor's own email app, ready for them to send.
// Once the site has hosting, this can post straight to the yard instead.
const form = document.getElementById('ask'), about = new URLSearchParams(location.search).get('about');
if ([...form.about.options].some((o) => o.value === about)) form.about.value = about;
const topic = new URLSearchParams(location.search).get('topic');
if (form.topic && [...form.topic.options].some((o) => o.value === topic)) form.topic.value = topic;
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form)), machine = f.about || 'a machine';
  const subject = f.topic ? f.topic + (f.about ? ': ' + f.about : '') : 'Question about ' + machine;
  const wish = f.topic === 'Arranging a viewing' ? `I’d like to come and see ${machine}.` : `Please send me a quote for ${machine}.`;
  const body = [f.message || wish, '', ...(f.topic && !f.about ? [] : [`Machine: ${f.about || 'Not sure yet'}`]), `Name: ${f.name}`, `Phone: ${f.tel}`, ...(f.email ? [`Email: ${f.email}`] : [])].join('\r\n');
  const link = document.createElement('a');
  link.href = `mailto:sales@sebmm.co.uk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; link.id = 'mail-link'; link.textContent = 'open it here';
  document.getElementById('sent').replaceChildren('Your email is ready. Press send in your email app to finish. If nothing opened, ', link, ' or call 07901 863 646.');
  link.click();
});

// Show the machine they picked next to the form (quote page only)
const box = document.getElementById('chosen'), show = () => { const o = form.about.selectedOptions[0]; box.hidden = !o.dataset.photo; if (box.hidden) return; box.querySelector('img').src = o.dataset.photo; box.querySelector('strong').textContent = o.value; box.querySelector('span').textContent = o.dataset.price; };
if (box) { form.about.addEventListener('change', show); show(); }
