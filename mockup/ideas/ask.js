// Enquiry form: puts the question into an email in the visitor's own email app, ready for them to send.
// Once the site has hosting, this can post straight to the yard instead.
const form = document.getElementById('ask'), about = new URLSearchParams(location.search).get('about');
if ([...form.about.options].some((o) => o.value === about)) form.about.value = about;
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form)), machine = f.about || 'a machine';
  const body = [f.message, '', `Machine: ${f.about || 'Not sure yet'}`, `Name: ${f.name}`, `Phone: ${f.tel}`, ...(f.email ? [`Email: ${f.email}`] : [])].join('\r\n');
  const link = document.createElement('a');
  link.href = `mailto:sales@sebmm.co.uk?subject=${encodeURIComponent('Question about ' + machine)}&body=${encodeURIComponent(body)}`; link.id = 'mail-link'; link.textContent = 'open it here';
  document.getElementById('sent').replaceChildren('Your email is ready. Press send in your email app to finish. If nothing opened, ', link, ' or call 07901 863 646.');
  link.click();
});
