// The chat helper. It only answers from FACTS, which the build takes from content.json. Anything else goes to WhatsApp with the question typed in.
const WHATSAPP = '44' + FACTS.phone.replace(/\D/g, '').slice(1), ALL = FACTS.machines.map((m) => ({ ...m, spec: Object.fromEntries(m.specs) })), by = (slug) => ALL.find((m) => m.slug === slug), diggers = ALL.filter((m) => m.section === 'diggers');
const ROOT = new URL('../', import.meta.url).pathname;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), money = (n) => '£' + n.toLocaleString('en-GB');
const link = (m, t = m.name) => `<a href="${ROOT}${m.slug}.html">${esc(t)}</a>`, least = (m) => m.price ?? Math.min(...m.options.map((o) => o.price));
const price = (m) => `${m.price ? '' : 'from '}${money(least(m))} + VAT (${money(least(m) * 1.2)} including VAT)`, short = (m) => `${m.price ? '' : 'From '}${money(least(m))} + VAT`;

// ---- Which machine?
const KNOWN = [['rippa-r13-pro', /\br ?13( ?pro)?\b/], ['rippa-r06-eco', /\br ?0?6( ?(eco|pro))?\b/], ['rippa-r10-kubota', /\br ?10 ?(kubota|k)\b|\bkubota r ?10\b/], ['rippa-r10-eco', /\br ?10 ?eco\b/], ['huawai-he-10b', /\bhe ?-?10 ?b?\b|\b10b\b/], ['huawai-he-18b', /\bhe ?-?18 ?b?\b|\b18b\b|\bhb ?-?18 ?e?\b/], ['dozer-r480', /\b(dozer )?r? ?480\b/], ['dozer-r420', /\b(dozer )?r? ?420\b/], ['titan-504', /\b504\b|\btractors?\b/], ['hardox-rock-bucket', /\brock buckets?\b|\bhardox\b/], ['forklift', /\bfork ?lifts?\b|\blift truck\b/], ['dumper', /\bdumpers?\b/], ['generator', /\bgenerators?\b|\bgenny\b/]];
// Machines sold or renamed since are left out, and new ones are found by their full name
const NAMES = [...KNOWN.filter(([s]) => by(s)), ...ALL.filter((m) => !KNOWN.some(([s]) => s === m.slug)).map((m) => [m.slug, new RegExp(`\\b${m.name.toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim().replace(/\./g, '\\.')}\\b`)])];
const GROUPS = [[/\br ?10\b/, ['rippa-r10-eco', 'rippa-r10-kubota'], 'Which R10 do you mean?'], [/\b(skid ?steers?|loaders?|dozers?)\b/, ['dozer-r480', 'dozer-r420'], 'Which loader do you mean?']];

// ---- What about it? Words to look for, then the lines to give from the specification
const TOPICS = {
  width: [/\b(wide|width|narrow|gates?|gateway|gap|alley|passage|entrance|access|fits?|squeeze)\b/, 'width', ['Width', 'Track width']],
  depth: [/\b(deep|depth|digs?|digging|trench)\b/, 'digging depth', ['Digs to']],
  reach: [/\b(reach|reaches)\b/, 'reach', ['Reach', 'Reaches up to']],
  weight: [/\b(weigh|weighs|weight|heavy|tow|towing|trailer)\b/, 'weight', ['Weight', 'Operating weight', 'Machine weight']],
  engine: [/\b(engine|motor|power|powerful|horsepower|hp|bhp|kw|cc)\b/, 'engine', ['Engine', 'Engine type', 'Power', 'Maximum power']],
  fuel: [/\b(fuel|diesel|petrol|electric|litres?)\b/, 'fuel', ['Fuel']],
  height: [/\b(tall|height|high|headroom|unload|unloads)\b/, 'height', ['Transport height', 'Height', 'Tips at', 'Dumping height', 'Maximum unloading height', 'Tipping height']],
  length: [/\b(long|length)\b/, 'length', ['Transport length', 'Length']],
  tracks: [/\b(tracks?|tyres?|rubber|wheels?)\b/, 'tracks', ['Tracks', 'Track width']],
  load: [/\b(carry|carries|lifts?|load|loads|payload|capacity)\b/, 'load', ['Bucket load', 'Lifts']],
  speed: [/\b(speeds?|fast)\b/, 'speed', ['Top speed', 'Speeds']], slope: [/\b(slopes?|hills?|climbs?|steep|banks?)\b/, 'slope limit', ['Slopes', 'Climbs']],
  flow: [/\b(hydraulics?|flow|auxiliary)\b/, 'hydraulics', ['Hydraulic flow', 'Hydraulics']], noise: [/\b(noise|noisy|loud|quiet|decibels|db)\b/, 'noise level', ['Noise']],
  year: [/\b(year|old|age)\b/, 'model year', ['Model year', 'Model']], ce: [/\b(ce|certificate|certified|approved|marked)\b/, 'approval', ['Approval']],
  roof: [/\b(roof|canopy|cab|cage)\b/, 'roof', ['Roof', 'Overhead guard']], warranty: [/\b(warranty|guarantee|guaranteed|cover)\b/, 'warranty', ['Warranty']] };
// Things the website says nothing about, so a person should answer
const PERSON = /\b(hire|rent|rental|part ?ex|part ?exchange|px|swap|trade in|discount|haggle|offer|best price|negotiate|licen[cs]e|legal|insurance|insure|spares?|spare parts|service|servicing|repairs?|serviced|broken|fault|refund|returns?|cancel|deposit|credit card|paypal|cash|bank transfer|pay|ireland|export|abroad|europe|scotland|wales|jobs?|vacancy|complaint|speak|talk|human|person|someone|whatsapp|call me)\b/;

const words = ['warranty', 'guarantee', 'finance', 'delivery', 'deliver', 'collect', 'viewing', 'weight', 'width', 'engine', 'excavator', 'excavators', 'digger', 'diggers', 'tractor', 'generator', 'forklift', 'dumper', 'hydraulic', 'attachments', 'breaker', 'narrowest', 'cheapest', 'kubota', 'bucket', 'buckets', 'postcode', 'included', 'available', 'opening', 'address', 'loader', 'compare', 'trailer', 'deepest', 'lightest'];
const apart = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; };
const tidy = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9£.,%\- ]/g, ' ').replace(/(\d),(\d{3})/g, '$1$2').replace(/[,\-]/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/[a-z]{6,}/g, (w) => words.includes(w) ? w : words.find((k) => Math.abs(k.length - w.length) < 2 && apart(w, k) <= (w.length > 7 ? 2 : 1)) ?? w).replace(/\s+/g, ' ').trim();
const num = (s) => parseFloat(String(s).replace(/,/g, '')), metres = (s) => s ? (/mm/.test(s) ? num(s) / 1000 : num(s)) : NaN;
const size = (q) => { const m = q.match(/(\d+(?:\.\d+)?) ?(mm|cm|metres?|meters?|m|inch(?:es)?|in|ft|foot|feet)\b(?: ?(\d+) ?(?:inch(?:es)?|in)?\b)?/); if (!m) return; const u = m[2], n = +m[1]; return u === 'mm' ? n / 1000 : u === 'cm' ? n / 100 : /^in/.test(u) ? n * 0.0254 : /^f/.test(u) ? n * 0.3048 + (+m[3] || 0) * 0.0254 : n; };
const show = (n) => n < 1 ? Math.round(n * 1000) + ' mm' : +n.toFixed(2) + ' m';

const photo = (m) => `<img src="${ROOT}${m.pic}" alt="" width="480" height="360">`;
// Machines as cards: picture, name, price, then anything else worth saying
const rows = (list, line) => `<ul class="picks">${list.map((m) => { const p = short(m), more = line(m).replace(`, ${p}`, ''); return `<li><a href="${ROOT}${m.slug}.html">${photo(m)}<span><b>${esc(m.name)}</b><span class="price">${p}</span>${more === p || more === price(m) ? '' : `<span>${more}</span>`}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a></li>`; }).join('')}</ul>`, ticks = (l) => `<ul class="tick">${l.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`, page = (to, t) => `<p><a href="${ROOT}${to}.html">${t}</a></p>`;
const names = (l) => new Intl.ListFormat('en-GB').format(l.map((m) => link(m)));
let last = by(location.pathname.split('/').pop().replace('.html', '')) ?? null, asked = [], waiting = '';

// Gives { html, tips, person, about }. person: true adds the WhatsApp button
export function answer(text) {
  let q = tidy(text); const has = (r) => r.test(q);
  const found = NAMES.filter(([, r]) => r.test(q)).map(([s]) => by(s)), topics = Object.entries(TOPICS).filter(([, t]) => t[0].test(q)).map(([k]) => k), many = /\b(which|what|any|cheapest|narrowest|smallest|biggest|largest|deepest|lightest|heaviest|strongest|range|all|diggers|excavators|machines|something|anything|you sell|you have|have you got|need a|looking for)\b/.test(q), it = /\b(it|its|this|that|one)\b/.test(q);
  const kind = has(/\b(loaders?|skid ?steers?|dozers?)\b/) ? ALL.filter((m) => m.section === 'loaders') : diggers, label = kind === diggers ? 'mini excavator' : 'skid steer loader';
  if (!q) return { html: '<p>Type a question, or pick one below.</p>' };
  if (/^(hi|hello|hey|hiya|good (morning|afternoon|evening)|morning|afternoon)( there)?$/.test(q)) return { html: '<p>Hello. What would you like to know?</p>', tips: start() };
  if (/^(thanks|thank you|cheers|ta|ok|okay|great|perfect|bye|thats all|no thanks)( very much| a lot| so much)?$/.test(q)) return { html: '<p>You’re welcome. Ask me anything else, or message us on WhatsApp.</p>' };
  if (found.length > 1 && !topics.length || has(/\b(compare|difference|versus|vs|better)\b/) && found.length > 1) return compare(found.slice(0, 2));
  if (has(/\b(speak|talk|human|person|someone|whatsapp|call me)\b/)) return { html: '<p>Yes, message us on WhatsApp or call.</p>' + page('callback', 'Or ask us to call you'), person: `We’re open ${esc(FACTS.hours)}` };
  if (has(PERSON) && !has(/\b(good for|for (the|a) job|jobs? like)\b/)) return hand();

  // Delivery comes before prices, so "how much is delivery" isn't answered with a machine's price
  if (has(/\b(deliver|delivery|delivered|shipping|transport it|postcode|bring it)\b/)) return { html: `<p>Yes, we deliver across the UK. Send us your postcode and we’ll price it along with your machine, so you know the full cost before you decide.</p>` + page('delivery', 'Check delivery to your postcode'), person: has(/\b(much|cost|price|charge|free|how long|when|days?)\b/) ? 'I don’t have a delivery price or date here, so ask us with your postcode.' : false };
  if (has(/\b(collect|collection|pick (it )?up)\b/)) return { html: `<p>Yes, you can collect it straight from us. Arrange a time first, and check the machine’s weight so you bring a trailer that can carry it.</p>` + (last?.spec.Weight && it ? `<p>The ${link(last)} weighs ${last.spec.Weight}.</p>` : '') + page('delivery', 'See every machine’s weight') };
  if (has(/\b(view|viewing|see (it|one|them|a|the)|visit|come (and|to|down)|look at|test drive|try (it|one))\b/)) return { html: '<p>Yes, you can see a machine before you buy. Tell us which one and we’ll arrange a time.</p>' + page('viewing', 'Arrange a viewing') };
  if (has(/\b(opening|open|hours|closed?|weekends?|saturday|sunday|what time)\b/)) return { html: `<p>We’re open ${esc(FACTS.hours)}</p>`, person: has(/\b(weekends?|saturday|sunday)\b/) ? 'If you need another time, ask us.' : false };
  if (has(/\b(where|address|located|location|based)\b/)) return { html: '<p>We’re in the UK, and viewings are by arrangement. The website doesn’t list our address.</p>' + page('viewing', 'Arrange a viewing'), person: 'Ask us where to come.' };
  if (has(/\b(phone|telephone|number|email|contact|ring)\b/)) return { html: `<p>Call <a href="tel:${FACTS.phone.replace(/ /g, '')}">${FACTS.phone}</a> or email <a href="mailto:${FACTS.email}">${FACTS.email}</a>. We’re open ${esc(FACTS.hours)}</p>`, person: 'Or message us on WhatsApp.' };
  if (has(/\b(used|second ?hand|13 ton|20 ton|40 ton)\b/) && !found.length) return { html: `<p>Yes, we sell used excavators. ${esc(FACTS.used)} Stock changes, so ask us what’s in.</p>`, person: 'Tell us the size you’re after.' };

  // Sizes and budgets across the range
  const s = size(q), pounds = q.match(/(?:£ ?|under |below |less than |budget (?:of |is )?|up to |around |about )(\d+(?:\.\d+)?) ?(k|grand)?/), cash = pounds && !s && +pounds[1] * (pounds[2] ? 1000 : 1);
  if (s && !topics.includes('depth') && !topics.includes('reach') && (topics.includes('width') || topics.includes('tracks'))) {
    const wide = (m) => metres(m.spec.Width), one = found[0] ?? (it && !many ? last : null);
    if (one && wide(one)) { const ok = wide(one) < s; return { html: `<p>${ok ? 'Yes, going by its listed width.' : 'No, going by its listed width.'} The ${link(one)} is ${one.spec.Width} wide and your gap is ${show(s)}.${/^Adjusts/.test(one.spec['Track width']) ? ` Its track width ${one.spec['Track width'].toLowerCase()}.` : ''}</p>` + (ok ? '<p>Measure the narrowest point, including posts and hinges, and leave room each side.</p>' : ''), about: one, tips: ok ? [] : [`Which diggers fit ${show(s)}?`] }; }
    const fit = kind.filter((m) => wide(m) < s).sort((a, b) => wide(a) - wide(b));
    return fit.length ? { html: `<p>${fit.length === 1 ? `One ${label} is` : `${fit.length} ${label}s are`} narrower than ${show(s)}:</p>` + rows(fit, (m) => `${m.spec.Width} wide, ${short(m)}`) + '<p>Measure the narrowest point, including posts and hinges, and leave room each side.</p>' } : { html: `<p>None of our ${label}s is narrower than ${show(s)}. The narrowest is the ${link([...kind].sort((a, b) => wide(a) - wide(b))[0])}.</p>`, person: 'We can talk through other ways in.' }; }
  if (s && topics.includes('depth') && !found.length) { const d = (m) => metres(m.spec['Digs to']), deep = diggers.filter((m) => d(m) >= s).sort((a, b) => d(a) - d(b)); return deep.length ? { html: `<p>These dig to ${show(s)} or deeper:</p>` + rows(deep, (m) => `Digs to ${m.spec['Digs to']}, ${short(m)}`) } : { html: `<p>None of our new mini excavators digs to ${show(s)}. The deepest is the ${link([...diggers].sort((a, b) => d(b) - d(a))[0])}, at ${[...diggers].sort((a, b) => d(b) - d(a))[0].spec['Digs to']}.</p>`, person: 'We also sell used excavators up to 40 tons. Ask us what’s in.' }; }
  if (cash >= 500 && !found.length) { const pool = has(/\b(loaders?|skid ?steers?|diggers?|excavators?)\b/) ? kind : ALL, l = pool.filter((m) => least(m) <= cash * (has(/\b(around|about)\b/) ? 1.1 : 1)).sort((a, b) => least(b) - least(a)); return l.length ? { html: `<p>For ${money(cash)} before VAT:</p>` + rows(l.slice(0, 6), price) } : { html: `<p>Nothing is ${money(cash)} or less. Our lowest price is the ${link([...pool].sort((a, b) => least(a) - least(b))[0])}, ${price([...pool].sort((a, b) => least(a) - least(b))[0])}.</p>` }; }
  const BEST = [[/\b(cheapest|lowest price|least expensive)\b/, least, 1, 'cheapest', price], [/\b(narrowest|smallest|slimmest)\b/, (m) => metres(m.spec.Width), 1, 'narrowest', (m) => `${m.spec.Width} wide`], [/\b(deepest)\b|\bdigs? (the )?(most|furthest down)\b/, (m) => metres(m.spec['Digs to']), -1, 'deepest-digging', (m) => `digs to ${m.spec['Digs to']}`], [/\b(lightest)\b/, (m) => num(m.spec.Weight ?? m.spec['Operating weight']), 1, 'lightest', (m) => m.spec.Weight ?? m.spec['Operating weight']], [/\b(biggest|largest|heaviest)\b/, (m) => num(m.spec.Weight ?? m.spec['Operating weight']), -1, 'heaviest', (m) => m.spec.Weight ?? m.spec['Operating weight']], [/\b(longest reach|furthest reach|reach(es)? (the )?(furthest|most))\b/, (m) => metres(m.spec.Reach), -1, 'longest-reaching', (m) => `reaches ${m.spec.Reach}`]];
  for (const [r, v, way, word, line] of BEST) if (has(r)) { const l = kind.filter((m) => !Number.isNaN(v(m))).sort((a, b) => way * (v(a) - v(b))); return { html: `<p>Our ${word} new ${label} is the ${link(l[0])}: ${line(l[0])}.</p>` + (l[1] ? `<p>Next is the ${link(l[1])}: ${line(l[1])}.</p>` : '') + page('compare', 'Compare machines'), about: l[0] }; }

  // A name that could mean two machines
  if (has(/\b(garden|small|tight|compact|back yard)\b/) && !found.length && !topics.some((t) => t !== 'width')) return { html: '<p>For small gardens and tight access, start with our narrowest:</p>' + rows([...diggers].sort((a, b) => metres(a.spec.Width) - metres(b.spec.Width)).slice(0, 3), (x) => `${x.spec.Width} wide, digs to ${x.spec['Digs to']}, ${short(x)}`) + '<p>Tell me your gate width and I’ll check which ones fit.</p>' };
  const vague = !found.length && GROUPS.find(([r, l]) => r.test(q) && l.some(by)); if (vague && !many) { waiting = text; return { html: `<p>${vague[2]}</p>`, tips: vague[1].filter(by).map((x) => by(x).name) }; }
  if (!last && !found.length && !many && it && topics.length && topics[0] !== 'warranty') { waiting = text; return { html: '<p>Which machine do you mean?</p>', tips: ALL.filter((x) => /^(diggers|loaders)$/.test(x.section)).map((x) => x.name) }; }
  const m = found[0] ?? (!many || it ? last : null), money_q = has(/\b(price|prices|cost|costs|vat|expensive)\b|\bhow much( (is|are|for|would|do|the|r ?\d+|he)\b|$)/);
  if (has(/\b(finance|monthly|credit|instal+ments?|lease|loan)\b/)) { const l = ALL.filter((x) => x.finance); return m ? m.finance ? { html: `<p>Yes, finance is available on the ${link(m)}.</p>`, person: 'Ask us for the terms.', about: m } : { html: `<p>The ${link(m)} isn’t listed with finance. It’s available on the ${names(l)}.</p>`, person: 'Ask us about this one.', about: m } : { html: `<p>Yes, on the ${names(l)}.</p>`, person: 'Ask us for the terms, or about another machine.' }; }
  if (topics.includes('warranty')) { const l = ALL.filter((x) => x.spec.Warranty === '12 months'); return m ? m.spec.Warranty ? { html: `<p>Yes, the ${link(m)} has a ${m.spec.Warranty.replace('months', 'month')} warranty.</p>`, about: m } : { html: `<p>The website doesn’t list a warranty for the ${link(m)}.</p>`, person: 'Ask us to confirm it.', about: m } : { html: `<p>There’s a 12 month warranty on the ${names(l)}.</p>`, person: 'Ask us about the others.' }; }
  if (has(/\b(attachments?|breakers?|augers?|buckets?|rake|forks|sweeper|mower|flail|topper|quick hitch|accessories)\b/) && !(found[0]?.slug === 'hardox-rock-bucket')) { const t = m && FACTS.types[m.section].note; const kit = m?.comes?.filter((x) => /bucket|hitch|breaker|finger/i.test(x)) ?? []; if (m && (kit.length || m.runs || t)) return { html: (kit.length ? `<p>The ${link(m)} comes with:</p>` + ticks(kit) : (m.runs ? '' : `<p>For the ${link(m)}:</p>`)) + (m.runs ? `<p>${kit.length ? 'It can also run' : `The ${link(m)} can run`}: ${esc(m.runs[0].toLowerCase() + m.runs.slice(1))} These are sold separately.</p>` : '') + (t ? `<p>${esc(t)}</p>` : ''), person: 'Ask us for attachment prices.', about: m }; if (!m) return { html: '<p>It depends on the machine. Each machine’s page lists what’s included and what else it can run.</p>' + page('machines', 'See all machines'), person: 'Tell us the machine and the attachment.' }; }
  if (has(/\b(comes?|included?|includes|come with|supplied|what do i get)\b/) && m) return m.comes ? { html: `<p>The ${link(m)} comes with:</p>` + ticks(m.comes), about: m } : { html: `<p>The website doesn’t list any extras with the ${link(m)}.</p>`, person: 'Ask us what’s included.', about: m };
  if (has(/\b(stock|available|availability|in the uk|ready)\b/)) return m ? { html: m.in_stock ? `<p>The ${link(m)} is listed as in stock. Check with us before you travel.</p>` : `<p>The ${link(m)} isn’t in stock.</p>`, person: 'Ask us to confirm it’s here.', about: m } : { html: '<p>Our regular stock is kept here in the UK. Each machine’s page shows if it’s in stock.</p>' + page('machines', 'See all machines') };
  if (has(/\b(brands?|makes?|rippa|huawai|titan|authori[sz]ed|dealer)\b/) && !m) return { html: '<p>We sell new machines from Rippa, Huawai and Titan, and we’re the authorised UK supplier for Rippa.</p>' + page('about', 'About us') };
  if (money_q && !m) return has(/\bvat\b/) ? { html: '<p>Every price is shown both ways: plus VAT, then including VAT.</p>' } : { html: `<p>New mini excavators start at ${money(Math.min(...diggers.map(least)))} + VAT:</p>` + rows([...diggers].sort((a, b) => least(a) - least(b)), price) };
  if (m) {
    const lines = topics.flatMap((t) => { const got = TOPICS[t][2].filter((k) => m.spec[k]); return got.length ? got.map((k) => [k, m.spec[k]]) : t === 'fuel' && /petrol|diesel/.test(`${m.spec.Engine} ${m.spec['Engine type']}`) ? [['Engine', m.spec.Engine + (m.spec['Engine type'] ? `. ${m.spec['Engine type']}` : '')]] : []; }).filter(([k], i, a) => a.findIndex(([x]) => x === k) === i), lost = topics.filter((t) => !TOPICS[t][2].some((k) => lines.some(([x]) => x === k)) && !(t === 'fuel' && lines.length));
    const top = money_q ? `<p>The ${link(m)} is ${price(m)}.</p>` + (m.options ? ticks(m.options.map((o) => `${o.label}${o.detail ? `, ${o.detail} pins` : ''}: ${money(o.price)} + VAT`)) : '') : '';
    if (lines.length || top) return { html: top + (lines.length ? (top ? '' : `<p>${link(m)}</p>`) + `<table><tbody>${lines.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` : ''), person: has(/\btow(ing)?\b/) ? 'Ask us about towing it, and check your vehicle’s towing limit.' : lost.length && !top ? `I don’t have its ${TOPICS[lost[0]][1]}, so ask us.` : false, about: m };
    if (topics.length) return { html: `<p>I don’t have the ${TOPICS[topics[0]][1]} for the ${link(m)}.</p>`, person: 'Ask us and we’ll check.', about: m };
    const odd = q.replace(NAMES.find(([x]) => x === m.slug)[1], '').split(' ').filter((w) => w.length > 2 && !/^(the|rippa|huawai|titan|pro|eco|tell|about|more|info|information|details|what|have|you|got|sell|does|and|for|new|specs?|specification|ton|machine|one|kubota|silent|tracked|interested|want|like|buy|your|can|are|there|any|\d.*)$/.test(w));
    if (found.length) return { html: (odd.length ? '<p>I don’t have an answer to that. This is what I do have:</p>' : '') + `<p>The ${link(m)} is ${price(m)}.</p>${m.options ? ticks(m.options.map((o) => `${o.label}: ${money(o.price)} + VAT`)) : ''}<table><tbody>${m.specs.slice(0, 4).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`, about: m, person: odd.length ? 'Ask us on WhatsApp and we’ll tell you.' : false, tips: odd.length ? [] : [...(m.comes ? ['What comes with it?'] : []), 'Is there a warranty?'] };
  }
  if (!m && topics.length && many && has(/\b(diggers?|excavators?|machines?|loaders?)\b/)) { const t = TOPICS[topics[0]], k = t[2].find((x) => kind.some((y) => y.spec[x])); if (k) return { html: `<p>${esc(k)} for each ${label}:</p>` + rows(kind.filter((x) => x.spec[k]), (x) => esc(x.spec[k])) }; }
  if (has(/\b(diggers?|excavators?|what do you sell|what (machines|have) )\b/) && !topics.length) return { html: '<p>These are our new mini excavators:</p>' + rows(diggers, (x) => `${x.spec.Width} wide, digs to ${x.spec['Digs to']}, ${short(x)}`) + page('machines', 'See all machines') };
  return hand();
}
const hand = () => ({ html: '<p>I don’t have an answer to that on the website.</p>', person: 'Ask us on WhatsApp. Your question is already typed in, so you only need to press send.' });
const compare = ([a, b]) => { const keys = ['Width', 'Weight', 'Operating weight', 'Digs to', 'Reach', 'Bucket load', 'Engine', 'Warranty'].filter((k) => a.spec[k] || b.spec[k]); return { html: `<table><thead><tr><td><span class="hide">Detail</span></td><th scope="col">${link(a)}</th><th scope="col">${link(b)}</th></tr></thead><tbody><tr><th scope="row">Price</th><td>${short(a)}</td><td>${short(b)}</td></tr>${keys.map((k) => `<tr><th scope="row">${k}</th><td>${esc(a.spec[k] ?? 'Not listed')}</td><td>${esc(b.spec[k] ?? 'Not listed')}</td></tr>`).join('')}</tbody></table>` + page('compare', 'Compare more details') }; };
const start = () => last ? last.section === 'diggers' ? ['How deep does it dig?', 'Will it fit a 900 mm gate?', 'What comes with it?', 'Is there a warranty?'] : ['How much is it?', 'Is there a warranty?', 'Is finance available?', 'Do you deliver?'] : ['Which digger fits a 900 mm gate?', 'What’s your cheapest digger?', 'Do you deliver?', 'Is finance available?'];
export const whatsapp = (question, m = last) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hi, I have a question from your website${m ? ` about the ${m.name}` : ''}: ${question}`.replace(/: $/, '.'))}`;

// ---- The panel
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, BUBBLE = icon('<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8 9.2h8M8 12.2h5"/>'), WA = icon('<path d="M3.3 20.7l1.4-4.300A8.7 8.7 0 1 1 8 19.400z"/><path d="M9.3 7.800c-1.3.8-.9 3 1 5s4.2 2.7 5.2 1.500l.3-1.3-1.9-1-1 .9c-.9-.3-1.8-1.2-2.1-2.100l.9-1-.9-1.900z"/>'), NEW = '<span class="hide"> (opens in a new tab)</span>';
const SHAPES = { fit: icon('<path d="M4 4v16M20 4v16M7.5 12h9M10 9.5 7.5 12l2.5 2.500M14 9.500l2.5 2.5-2.5 2.5"/>'), price: icon('<path d="M16.5 7.500a4 4 0 0 0-7.5 2c0 3.5 1 5-1.5 9.500H17M7 13h7"/>'), van: icon('<path d="M3 6.500h11v10H3zM14 10h4l3 3v3.500h-7z"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'), wa: WA };
document.body.insertAdjacentHTML('beforeend', `<button class="chat-open" type="button" aria-expanded="false" aria-controls="chat">${BUBBLE}<span>Ask a question</span></button>
<section class="chat" id="chat" role="dialog" aria-labelledby="chat-h" hidden><header><div><h2 id="chat-h">Ask a question</h2><p>Automatic answers from this website</p></div><button class="shut again" type="button" aria-label="Start again" hidden>${icon('<path d="M5 12a7 7 0 1 1 2.2 5.100M5 18v-4.200h4.2"/>')}</button><button class="shut end" type="button" aria-label="Close">${icon('<path d="M6 6l12 12M18 6L6 18"/>')}</button></header>
<div class="log" role="log" tabindex="0" aria-label="Questions and answers"></div><form><label class="hide" for="chat-q">Your question</label><input id="chat-q" autocomplete="off" maxlength="300" placeholder="Type your question"><button class="btn">Ask</button><a class="btn wa-go" target="_blank" rel="noopener" aria-label="Ask a person on WhatsApp (opens in a new tab)">${WA}<i aria-hidden="true">Ask a person</i></a></form><p class="note">${WA}<span>Ask a person, ${esc(FACTS.hours.replace(/\.$/, ''))}</span></p></section>`);
const open = document.querySelector('.chat-open'), box = document.querySelector('.chat'), log = box.querySelector('.log'), form = box.querySelector('form'), input = form.querySelector('input'), person = box.querySelector('.wa-go'), again = box.querySelector('.again');
const here = last, MEMORY = 'chat'; let said = [], began = here?.slug ?? null, finding = null, quiet = false;
const say = (cls, html) => { const o = document.createElement('div'); o.className = cls; o.innerHTML = html; log.append(o); return o; };
const tips = (list, title) => { if (list?.length) say('tips', (title ? `<p>${title}</p>` : '') + list.map((t) => `<button type="button">${esc(t)}</button>`).join('')); };
const down = (o) => { log.scrollTop = Math.min(log.scrollHeight, o.offsetTop - log.offsetTop - 16); };

// Offered after each answer, leaving out what has been asked
const FIND = 'Find a digger that fits', NEXT = [[FIND, /\bfind a digger\b/, (m) => !m], ['How much is it?', /\b(how much|price|cost)\b/, (m) => m], ['How deep does it dig?', /\b(deep|depth|specs?)\b/, (m) => m?.section === 'diggers'], ['What comes with it?', /\b(comes?|included?)\b/, (m) => m?.comes], ['Do you deliver?', /\bdeliver/, () => 1], ['Is there a warranty?', /\bwarranty|guarantee\b/, () => 1], ['Can I see one first?', /\b(see (one|it)|view)/, () => 1], ['Is finance available?', /\bfinance\b/, () => 1]];
const next = () => NEXT.filter(([, r, fits]) => fits(last) && !said.some((t) => r.test(t.toLowerCase()))).slice(0, 3).map(([t]) => t);

// Three taps to a machine: the gap, then the depth
const GAPS = ['800 mm', '900 mm', '1 m', 'Wider than that'], DEPTHS = ['1.2 m', '1.8 m', '2 m', 'Not sure'];
function find(text) {
  if (/\bfind a digger|help me (choose|pick)|which (one|digger|machine) (should|do) i\b/i.test(text)) { finding = {}; return { html: '<p>How wide is the narrowest gap it has to go through, like a gate?</p>', tips: GAPS }; }
  if (!finding) return;
  const s = size(tidy(text));
  if (!finding.gap) { if (!s && text !== GAPS[3]) { finding = null; return; } finding.gap = s ?? 99; return { html: '<p>How deep do you need to dig?</p>', tips: DEPTHS }; }
  if (!s && text !== DEPTHS[3]) { finding = null; return; }
  const { gap } = finding, deep = s ?? 0, wide = (m) => metres(m.spec.Width), dig = (m) => metres(m.spec['Digs to']); finding = null; last = here;
  const one = (n) => n.length === 1, line = (m) => `${m.spec.Width} wide, digs to ${m.spec['Digs to']}`, fits = diggers.filter((m) => wide(m) < gap), both = fits.filter((m) => dig(m) >= deep).sort((a, b) => least(a) - least(b)), asked = [gap < 99 && `${one(both) ? 'fits' : 'fit'} a ${show(gap)} gap`, deep && `${one(both) ? 'digs' : 'dig'} to ${show(deep)}`].filter(Boolean).join(' and ') || 'to choose from', measure = gap < 99 ? '<p>Measure the narrowest point, including posts and hinges, and leave room each side.</p>' : '';
  if (both.length) return { html: `<p>${both.length === 1 ? 'One digger' : `${both.length} diggers`} ${asked}:</p>` + rows(both, line) + measure };
  if (!fits.length) return { html: `<p>None of our new mini excavators is narrower than ${show(gap)}.</p>`, person: 'Ask us what else we can get.' };
  return { html: `<p>None does both. The deepest one that fits ${show(gap)} is:</p>` + rows([fits.sort((a, b) => dig(b) - dig(a))[0]], line) + measure, person: 'Ask us if you need to go deeper.' };
}

const save = () => { try { sessionStorage.setItem(MEMORY, JSON.stringify({ said, began })); } catch { /* private browsing: nothing is kept */ } };
function ask(text) {
  text = text.trim(); if (!text) return; log.querySelectorAll('.tips, .hi').forEach((t) => t.remove());
  const mine = say('you', esc(text)), exact = waiting && ALL.find((m) => m.name === text), question = exact ? `${waiting} ${text}` : text; waiting = '';
  const a = find(text) ?? answer(question); if (a.about) last = a.about; asked.push(question); said.push(text);
  const pic = a.about && a.about !== here && !a.html.includes('class="picks"') ? rows([a.about], short) : '';
  say('it', a.html + pic + (a.person ? `<p>${a.person}</p><a class="btn yellow" href="${whatsapp(question)}" target="_blank" rel="noopener">${WA}Ask on WhatsApp${NEW}</a><p class="or">Or call <a href="tel:${FACTS.phone.replace(/ /g, '')}">${FACTS.phone}</a>, ${FACTS.hours.replace(/\.$/, '')}.</p>` : ''));
  tips(a.tips?.length ? a.tips : !finding && !waiting ? next() : []); again.hidden = false; aim(); down(mine); if (!quiet) save();
}
// WhatsApp opens with whatever is in the box, or the last question
const aim = () => { person.href = whatsapp(input.value.trim() || asked.at(-1) || ''); };
const hello = () => {
  if (here) { say('hi', `<div class="about">${photo(here)}<p><b>${esc(here.name)}</b><span>${short(here)}</span></p></div><h3>What would you like to know?</h3>`); return tips(here.section === 'diggers' ? ['Will it fit a 900 mm gate?', 'How deep does it dig?', 'What comes with it?', 'Is there a warranty?', 'Do you deliver?'] : ['Is there a warranty?', 'Is finance available?', 'Do you deliver?', 'Can I see one first?']); }
  const tile = (shape, title, text, q) => `<button type="button" data-q="${q}">${SHAPES[shape]}<b>${title}</b><span>${text}</span></button>`;
  say('hi', `<h3>What can we help with?</h3><div class="ways-in">${tile('fit', 'Find a digger', 'By gate width and depth', FIND)}${tile('price', 'Prices', 'Every new mini excavator', 'How much are your diggers?')}${tile('van', 'Delivery', 'Or collect it yourself', 'Do you deliver?')}<a href="${whatsapp('')}" target="_blank" rel="noopener">${WA}<b>Ask a person</b><span>On WhatsApp</span>${NEW}</a></div>`);
  tips(['Is finance available?', 'Is there a warranty?', 'Can I see one first?'], 'Or ask');
};
const set = (yes) => { box.hidden = !yes; open.hidden = yes; open.setAttribute('aria-expanded', yes); if (yes && !log.children.length) hello(); if (yes) { input.focus(); if (said.length) log.scrollTop = log.scrollHeight; } else open.focus(); name(); };
const name = () => { open.querySelector('span').textContent = said.length ? 'Back to your chat' : 'Ask a question'; };
// On phones, machine pages already have a bar at the bottom, so the button goes in it and covers nothing
const dock = document.querySelector('.dock'), small = matchMedia('(max-width: 48rem)'), place = () => (dock && small.matches ? dock : document.body).append(open); place(); small.addEventListener('change', place);
aim(); open.addEventListener('click', () => set(true)); box.querySelector('.end').addEventListener('click', () => set(false)); input.addEventListener('input', aim);
again.addEventListener('click', () => { log.replaceChildren(); said = []; asked = []; last = here; began = here?.slug ?? null; finding = null; waiting = ''; again.hidden = true; hello(); aim(); save(); input.focus(); });
box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); set(false); } });
form.addEventListener('submit', (e) => { e.preventDefault(); const t = input.value; input.value = ''; ask(t); }); log.addEventListener('click', (e) => { const b = e.target.closest('.tips button, .ways-in button'); if (b) { ask(b.dataset.q ?? b.textContent); input.focus(); } });
// Carry the conversation on from the last page. Kept in this tab only, and gone when it closes
try { const was = JSON.parse(sessionStorage.getItem(MEMORY)); if (was?.said?.length) { quiet = true; began = was.began; last = began ? by(began) ?? null : null; was.said.forEach(ask); quiet = false; if (here) last = here; name(); aim(); } } catch { quiet = false; }
// On the home page, shrink to an icon while it would cover the 3D buttons
{ const tabs = document.querySelector('.hero .tabs'); if (tabs) { document.body.classList.add('chat-room'); const look = () => { if (small.matches) return open.classList.remove('little'); const t = tabs.getBoundingClientRect(); open.classList.toggle('little', t.bottom > innerHeight - 84 && t.top < innerHeight - 12); }; look(); addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); } }
