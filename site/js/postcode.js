// Delivery check: makes sure the postcode is a real shape, keeps it for the quote form, and never sends it anywhere by itself.
document.querySelectorAll('.post').forEach((form) => {
  const box = form.elements.postcode, say = form.querySelector('.post-say'), SEA = /^(BT|IM|JE|GY|HS|ZE)\d/;
  const wrong = (text) => { box.setAttribute('aria-invalid', 'true'); box.setAttribute('aria-describedby', 'post-e'); say.innerHTML = '<p class="wrong" id="post-e"></p>'; say.firstChild.textContent = text; box.focus(); };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const m = box.value.toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/);
    if (!box.value.trim()) return wrong('Enter your postcode');
    if (!m) return wrong('Enter a full UK postcode, like LS1 4AP');
    const code = `${m[1]} ${m[2]}`, about = form.dataset.about, p = (t, c = '') => Object.assign(document.createElement('p'), { textContent: t, className: c });
    box.value = code; box.removeAttribute('aria-invalid'); box.removeAttribute('aria-describedby'); sessionStorage.setItem('postcode', code);
    const go = Object.assign(document.createElement('a'), { className: 'btn yellow', textContent: 'Get my delivery price', href: 'enquire.html' + (about ? '?about=' + encodeURIComponent(about) : '') });
    say.replaceChildren(p(`We’ll price delivery to ${code}`, 'got'), p(SEA.test(code) ? 'This one needs a sea crossing, so we’ll check the cost for you.' : 'Add your name and number, and we’ll reply with the cost.'), go);
  });
  box.addEventListener('input', () => { if (box.getAttribute('aria-invalid')) { box.removeAttribute('aria-invalid'); box.removeAttribute('aria-describedby'); } say.replaceChildren(); });
});
// Collecting: shows the weight of the machine they pick
const tow = document.getElementById('tow');
if (tow) { const weigh = () => { tow.parentNode.querySelector('b').textContent = tow.value; }; tow.addEventListener('change', weigh); weigh(); }
