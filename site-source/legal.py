"""Words for the privacy and terms pages. {office} is the registered office, kept in content.json. Change UPDATED whenever the words change."""
UPDATED = "1 January 2027"
PRIVACY = [
("Who we are", """<p>SEBMM Limited runs Mini Diggers For Sale. We decide how your details are used, and we’re responsible for looking after them.</p>
<p>Email {mail} or call {tel}.{write}</p>"""),
("What we collect", """<p>We only have what you give us:</p><ul><li>your name and phone number</li><li>your email address</li><li>your postcode or delivery address</li><li>the machine you’re interested in, and anything else you write or tell us</li><li>your order, invoice and payment records, if you buy from us</li></ul>
<p>Our forms don’t save anything on this website. They write an email in your own email app, and nothing reaches us until you press send.</p>"""),
("Why we use it", """<table class="spec"><thead><tr><th scope="col">What we do</th><th scope="col">Our legal reason</th></tr></thead><tbody>
<tr><th scope="row">Answer questions, send quotes, call you back and arrange viewings</th><td>You asked us to, before deciding whether to buy</td></tr>
<tr><th scope="row">Take your order, deliver it and deal with any warranty claim</th><td>Our contract with you</td></tr>
<tr><th scope="row">Keep invoices and tax records</th><td>The law says we must</td></tr>
<tr><th scope="row">Keep the website safe and working</th><td>Our legitimate interest in running a secure website</td></tr></tbody></table>
<p>You don’t have to give us your details, but we need some of them to send a quote or deliver a machine. We don’t sell your details or make automatic decisions about you.</p>"""),
("Who we share it with", """<ul><li>Cloudflare, which hosts this website and handles technical details such as your IP address</li><li>the company that provides our email</li><li>the haulier who delivers your machine</li><li>a finance company, only if you ask us about finance</li><li>our accountant, and HMRC or the police if the law says we must</li></ul>
<p>Some of these companies may handle details outside the UK. When they do, UK law says your details must still be protected.</p>"""),
("How long we keep it", """<ul><li>Questions and quotes: for as long as we need them to help you, or until you ask us to delete them</li><li>Orders and invoices: for as long as tax law says we must, which is usually six years</li><li>Warranty records: until the warranty and any claim have ended</li></ul>"""),
("Cookies", """<p>This website doesn’t set any cookies, and it doesn’t use advertising or visitor tracking.</p>
<p>If you check delivery to your postcode, your browser remembers it until you close the tab, so you don’t have to type it again.</p>
<p>“Ask a question” works inside your browser, so we don’t see what you type there. Your questions stay in that browser tab so you can go back to them on the next page, and they’re cleared when you close it. If you choose to ask us on WhatsApp, your question is typed into a message for you, and we only get it if you press send. WhatsApp has its own privacy rules.</p>
<p>Some links go to other websites, such as Rippa’s brochures. They have their own privacy rules.</p>"""),
("Your rights", """<p>You can ask us to:</p><ul><li>give you a copy of your details, or pass them to someone else</li><li>correct them</li><li>delete them, or stop using them</li></ul>
<p>It’s free, and we’ll reply within one month. There are times when we have to keep something, such as an invoice, and we’ll tell you why.</p>"""),
("If you’re unhappy", """<p>Email {mail} and tell us what went wrong. We’ll let you know we’ve got your complaint within 30 days, look into it and tell you the result.</p>
<p>You can also complain to the Information Commissioner’s Office at <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk/make-a-complaint</a> or on 0303 123 1113.</p>"""),
]
TERMS = [
("About these terms", """<p>These terms cover this website and the machines we sell. “We” means SEBMM Limited, company number {company}, registered in England and Wales{office}.</p>
<p>Some rights are only for consumers, which means people buying mainly for themselves and not for a business. We say so where that matters.</p>"""),
("Prices and pictures", """<p>Every price is shown without VAT and with it. Delivery is extra, and we’ll tell you the cost before you order.</p>
<p>The 3D models are a guide only. Check the photos and specification, and ask us about anything that matters to your job.</p>
<p>We try to keep prices and stock right. If something is wrong, we’ll tell you before we accept your order, and you can decide whether to go ahead.</p>"""),
("Ordering", """<p>You can’t buy on this website. Ask for a quote and we’ll reply with the price, including delivery. Prices can change, so check with us how long your quote lasts.</p>
<p>We have a contract when we confirm your order in writing.</p>"""),
("Paying", """<p>Before you order, we’ll tell you how to pay, when to pay and whether we need a deposit.</p><p>The machine becomes yours when you’ve paid in full.</p>"""),
("Delivery and collection", """<p>We’ll agree a date with you. Tell us about narrow gates, soft ground or anything else that could stop a lorry unloading.</p>
<p>Please look the machine over when you get it, and tell us about any damage as soon as you can.</p>
<p>If you collect, bring a trailer that can carry the machine’s weight.</p>"""),
("If you change your mind", """<p>If you’re a consumer and you ordered by phone, email or online without us meeting in person, you can cancel for any reason. You have until 14 days after the machine arrives.</p>
<p>Email {mail} or call {tel} to tell us. You could write: “I’d like to cancel my order for (machine), which arrived on (date)”, with your name and address.</p>
<p>Send the machine back within 14 days of telling us. You pay for its return. It’s too big to post, so we’ll tell you the likely cost before you order. We’ll refund the price and our standard delivery charge within 14 days of getting it back, or of you showing us you’ve sent it. We can take money off if it’s been used more than you needed to check it.</p>
<p>Businesses don’t have this right, so please ask us before you order if you’re not sure.</p>"""),
("If something’s wrong", """<p>If you’re a consumer, the machine must be as described, fit for its purpose and of satisfactory quality. If it isn’t:</p><ul><li>in the first 30 days, you can send it back for a full refund</li><li>after that, we must repair or replace it first</li><li>if that doesn’t fix it, you can have money off, or send it back for a refund</li></ul>
<p>If you’re buying for a business, tell us as soon as you can. Your rights come from your contract with us and the law on sales between businesses.</p>"""),
("Warranty", """<p>These come with a 12 month warranty: {warranty}. Ask us about the others.</p><p>Ask us what it covers before you buy. A warranty is on top of your legal rights, and doesn’t replace them.</p>"""),
("Finance", """<p>Finance is available on some machines. It comes from a lender, not from us, and depends on their checks. We’ll tell you who the lender is before you apply.</p>"""),
("Our responsibility", """<p>Nothing in these terms takes away your legal rights. Nothing limits our responsibility for death or injury caused by our carelessness, for fraud, or for anything else the law says we can’t limit.</p>"""),
("Using this website", """<p>You’re welcome to read, print and share these pages. Please don’t copy our words, photos or 3D models to sell your own machines.</p><p>We’re not responsible for other websites we link to.</p>"""),
("The law and complaints", """<p>The law of England and Wales applies. If you’re a consumer living in Scotland or Northern Ireland, you can also use the courts there.</p><p>If you’re unhappy, email {mail} and we’ll try to put it right.</p>"""),
]
