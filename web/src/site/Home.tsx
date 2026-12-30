import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Grid} from '@astryxdesign/core/Grid';
import {Link} from '@astryxdesign/core/Link';
import {Action, Icon, wa, WA_HELLO, WA_LOOPX} from './lib';

const rate = (what: string) => wa(`Hi M.G. Mehta & Sons, I need a rate for ${what}.\nProduct: \nQuantity: \nReference photo: Yes / No`);

/** The accessory list beside the jacket: each one lights up where it sits on the garment. */
const SHOWCASE = [
  {key: 'zippers', name: 'Zippers', role: 'Closes', text: 'Tex zippers from an authorised dealer, plus metal, brass, CFC, nylon and waterproof zippers.', caption: '<b>Zippers</b> open and close the jacket', href: '/zippers', more: 'See all zippers', ask: rate('zippers')},
  {key: 'labels', name: 'Labels', role: 'Brands', text: 'Woven, satin, taffeta, PU and reflective labels made to your logo.', caption: '<b>Labels</b> carry your brand at the neck and chest', href: '/labels', more: 'See all labels', ask: rate('labels')},
  {key: 'drawcords', name: 'Loop-X drawcords', role: 'Tightens', text: "Our own Loop-X premium drawcords, in 56-inch men's and 40-inch junior lengths.", caption: '<b>Loop-X drawcords</b> tighten the hem', href: '/drawcords', more: 'See Loop-X drawcords', ask: WA_LOOPX},
  {key: 'buttons', name: 'Buttons', role: 'Fastens', text: 'Polyester shirt buttons, jeans buttons, brass buttons and snap buttons, from stock or made to order.', caption: '<b>Buttons</b> fasten the pockets and cuffs', href: '/polyester-buttons', more: 'See polyester buttons', ask: rate('buttons')},
  {key: 'rivets', name: 'Rivets and metal buttons', role: 'Reinforces', text: 'Jeans rivets, metal buttons and metal IDs that strengthen and brand your garments.', caption: '<b>Rivets</b> reinforce the pocket corners', href: '/metal-buttons-rivets', more: 'See rivets and metal buttons', ask: rate('rivets and metal buttons')},
  {key: 'elastic', name: 'Elastic', role: 'Stretches', text: 'Knitted, woven, name and buff elastic for waistbands, cuffs and innerwear.', caption: '<b>Elastic</b> gives the collar, cuffs and hem their stretch', href: '/elastic', more: 'See all elastic', ask: rate('elastic')},
  {key: 'tagpins', name: 'Tags and tag pins', role: 'Attaches', text: 'Printed paper tags, plastic tags and loop pins that finish your garments for sale.', caption: '<b>Tag pins</b> attach the price tag', href: '/tags', more: 'See tags and tag pins', ask: rate('tags and tag pins')},
];

const RANGE: [string, string, string][] = [
  ['/labels', 'Labels', 'Woven, satin, taffeta and cotton labels, PU jeans labels, labels with metal plates and reflective labels.'],
  ['/zippers', 'Zippers', 'Tex zippers from an authorised dealer, plus brass jeans, CFC, nylon, plastic and waterproof zippers.'],
  ['/drawcords', 'Loop-X drawcords', 'Loop-X, our own premium drawcord brand, in 56-inch and 40-inch lengths.'],
  ['/polyester-buttons', 'Polyester buttons', 'Flat, 2-hole, 4-hole, shank, stud and snap buttons, plus custom polyester buttons in your colour.'],
  ['/metal-buttons-rivets', 'Metal buttons and rivets', 'Jeans buttons, brass and custom brand buttons, snap buttons, rivets, and metal IDs for shirts and jeans.'],
  ['/mens-laces', "Men's laces", "Laces that add a finishing touch-up to men's shirts and trousers."],
  ['/elastic', 'Elastic', 'Knitted, woven and name elastic, and soft buff elastic for innerwear.'],
  ['/tapes', 'Tapes', 'Radium (reflective) tape, ribbon, webbing and hook-and-loop tape.'],
  ['/tags', 'Tags and tag pins', 'Printed paper tags, tags for ethnic wear, plastic tags, tag pins and cable ties.'],
  ['/heat-transfer-labels', 'DTF and heat transfer', 'DTF stickers for clothes, heat transfer labels, silicone emboss, PVC and reflective transfers.'],
  ['/keychains', 'Keychains', 'Custom metal and name keychains, soft rubber keychains, promotional and garment keychains.'],
  ['/threads', 'Stitching thread', 'LaserJet polyester thread, multi-colour and spun polyester thread, and jumbo bag thread.'],
];

const WHY: [string, string][] = [
  ['Ready stock', "Over 50 trims in more than 1,000 designs from one store, stocked in bulk so your production line doesn't wait."],
  ['Quick dispatch', 'Confirm on WhatsApp and we pack and dispatch, or keep your order ready for pickup.'],
  ['Custom orders', 'Labels, tags, buttons, elastic and keychains made with your brand name or logo.'],
  ['Authorised Tex zipper dealer', 'Genuine Tex zippers alongside our own range and trusted brands like Tiago, Premco and Packard.'],
];

const FAQ: [string, string][] = [
  ['Is M.G. Mehta & Sons the same as MG Mehta or M G Mehta and Sons?', 'Yes. M.G. Mehta &amp; Sons, also written MG Mehta or M G Mehta and Sons, is our family business in Gheekanta, Ahmedabad, running since 1978.'],
  ['What garment accessories do you supply?', "Over 50 trims in more than 1,000 designs: labels, zippers, Loop-X drawcords, polyester and metal buttons, rivets, laces for men's shirts and trousers, elastic, radium tape, ribbon and webbing, tags and tag pins, DTF heat transfers, keychains and stitching thread."],
  ['Are you a garment accessories manufacturer or a trader?', 'Both. We manufacture labels, buttons, tags and keychains, we sell drawcords under our own brand, Loop-X, and we are an authorised Tex zipper dealer and stockist of other leading brands.'],
  ['Do you sell garment accessories wholesale?', 'Yes. We supply bulk quantities to garment manufacturers and exporters, and also serve smaller units from our store.'],
  ['Where is your garment accessories shop in Ahmedabad?', 'Nr Shantinath Pada Pole, Nr Gheekanta Post Office, Gheekanta Road, Ahmedabad 380001. We are open Monday to Saturday, 10 AM to 8 PM.'],
  ['Do you deliver outside Ahmedabad?', 'Yes. We dispatch to garment makers across India, and export labels, Tex zippers and elastic to Sri Lanka, the UAE and Africa. <a href="/export">See export details</a>.'],
  ['How do I get a rate?', "Send the product, quantity and a reference photo on WhatsApp at +91 97277 71607 and we'll reply with the rate."],
];

const ALSO: [string, string][] = [
  ['https://www.indiamart.com/mg-mehta-sons/', 'IndiaMART'],
  ['https://www.justdial.com/Ahmedabad/Mg-Mehta-Sons-Near-Gheekanta-Post-Office-Opposite-Panchbhai-Pole-Gheekanta/079P32677_BZDET', 'JustDial'],
  ['https://www.instagram.com/mgmehtaaccessories/', 'Instagram'], ['https://www.facebook.com/mgmehtaaccessories', 'Facebook'],
  ['https://share.google/dVdq2YDwkGN5cATFM', 'Google reviews'], ['https://www.tradeindia.com/m-g-mehta-sons-30641843/', 'TradeIndia'],
  ['https://www.zippersandlabels.com/', 'IndiaMART catalogue'],
];

const PRODUCT_OPTIONS = ['Labels', 'Zippers', 'Loop-X drawcords', 'Polyester buttons', 'Metal buttons and rivets', "Men's laces", 'Elastic', 'Tapes', 'Tags and tag pins', 'DTF and heat transfer', 'Keychains', 'Stitching thread', 'More than one / other'];

function Hero() {
  const s0 = SHOWCASE[0];
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-grid">
        <VStack className="hero-copy" gap={5}>
          <Heading level={1} id="hero-title" className="display reveal">All your garment trims, from <span className="hot">one store</span></Heading>
          <Text as="p" type="large" className="lead" color="secondary">Garment accessories manufacturer and wholesaler in Ahmedabad since 1978. Send your product and quantity on WhatsApp and we reply with the rate.</Text>
          <HStack gap={2} wrap="wrap">
            <Action b={{href: WA_HELLO, text: 'Get a rate on WhatsApp'}} />
            <Action b={{href: '#products', text: 'See the range'}} primary={false} />
          </HStack>
        </VStack>
        <figure className="hero-visual">
          <div className="jacket-stage" data-part={s0.key}>
            <canvas id="jacket-canvas" aria-label="Animated jacket showing where each garment accessory is used" role="img"></canvas>
            <p className="jacket-callout is-in" id="jacket-caption" aria-live="polite" dangerouslySetInnerHTML={{__html: s0.caption}} />
          </div>
          <ul className="showcase-list" role="tablist" aria-label="Garment accessories">
            {SHOWCASE.map((s, i) => (
              <li key={s.key}><button type="button" className="showcase-item" role="tab" aria-selected={i === 0 ? 'true' : 'false'} tabIndex={i === 0 ? 0 : -1}
                data-key={s.key} data-name={s.name} data-text={s.text} data-caption={s.caption} data-href={s.href} data-more={s.more} data-ask={s.ask}>
                <span className="si-name">{s.name}</span><span className="si-role">{s.role}</span></button></li>
            ))}
          </ul>
          <div className="showcase-detail" role="tabpanel" aria-live="polite">
            <p id="showcase-text">{s0.text}</p>
            <HStack gap={4} align="center" wrap="wrap">
              <a className="text-link" id="showcase-ask" href={s0.ask} target="_blank" rel="noopener">Ask rate on WhatsApp</a>
              <a className="text-link" id="showcase-more" href={s0.href}><span>{s0.more}</span></a>
            </HStack>
          </div>
        </figure>
      </div>
    </section>
  );
}

function Range() {
  return (
    <section className="section" id="products" aria-labelledby="products-title">
      <div className="container">
        <div className="head-split">
          <Heading level={2} id="products-title">Garment accessories we supply</Heading>
          <Text as="p" type="large" className="lead" color="secondary">If you make jeans, shirts, trousers, jackets, kidswear or sportswear, you can source every trim here instead of chasing several suppliers.</Text>
        </div>
        <ol className="index">
          {RANGE.map(([href, name, line]) => (
            <li key={href}><a className="index-row" href={href}><span className="index-name">{name}</span><span className="index-line">{line}</span><span className="index-go">View range</span></a></li>
          ))}
        </ol>
        <Text as="p" className="brands" color="secondary">Brands we stock: Tex, Tiago, Premco, Packard, Jordan, Shaki, Groz-Beckert, Coats, LaserJet, Sapphire, Monet, Coral, Zen and Ooral, alongside our own Loop-X drawcords.</Text>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="section band" id="about" aria-labelledby="about-title">
      <div className="container">
        <p className="poster" aria-hidden="true"><span>Since 1978</span></p>
        <dl className="figures">
          <div><dt>Years in Gheekanta</dt><dd>45+</dd></div>
          <div><dt>Customers served</dt><dd>20,000+</dd></div>
          <div><dt>Garment trims</dt><dd>50+</dd></div>
          <div><dt>Designs</dt><dd>1,000+</dd></div>
        </dl>
        <div className="split about-split">
          <VStack gap={5}>
            <Heading level={2} id="about-title">A family business in Gheekanta since 1978</Heading>
            <Text as="p" type="large" className="lead" color="secondary">M.G. Mehta &amp; Sons opened in Gheekanta, in Ahmedabad's old city, in 1978. We are still a family business, and our wholesale and retail store supplies manufacturers, exporters and tailoring units across Gujarat and India.</Text>
            <Text as="p" color="secondary">We manufacture labels, buttons, tags and keychains, sell drawcords under our own brand, Loop-X, and are an authorised dealer for Tex zippers. We also stock brands like Tiago, Premco, Packard and Jordan, so buyers can source every accessory from one place. GSTIN 24ABAFM4478P1ZR.</Text>
            <p><Link href="https://share.google/dVdq2YDwkGN5cATFM" target="_blank" rel="noopener" hasUnderline>Read our Google reviews</Link></p>
          </VStack>
          <ol className="record" aria-label="Why garment manufacturers choose us">
            {WHY.map(([t, l], i) => (
              <li key={t}><span className="record-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><Heading level={3}>{t}</Heading><Text as="p" color="secondary">{l}</Text></li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function LoopX() {
  return (
    <section className="section loopx" aria-labelledby="loopx-title">
      <div className="container split">
        <VStack gap={5} className="loopx-copy">
          <img className="loopx-logo" src="/images/loop-x/logo-white.svg" alt="Loop-X Premium Drawcord" width={320} height={85} />
          <Heading level={2} id="loopx-title">Loop-X, our own drawcord brand</Heading>
          <Text as="p" type="large" className="lead" color="secondary">Loop-X premium drawcords come in 56-inch lengths for men's wear and 40-inch lengths for junior wear. Ask for the full catalogue on WhatsApp.</Text>
          <HStack gap={2} wrap="wrap">
            <Action b={{href: WA_LOOPX, text: 'Get the catalogue'}} />
            <Action b={{href: '/drawcords', text: 'See Loop-X drawcords'}} primary={false} />
          </HStack>
        </VStack>
        <ul className="tiles">
          {['jacquard', 'striped', 'badge', 'tassel'].map((n) => <li key={n}><img src={`/images/loop-x/${n}.svg`} alt="Loop-X premium drawcord" loading="lazy" width={192} height={192} /></li>)}
        </ul>
      </div>
    </section>
  );
}

const CATALOGUES: [string, string, string][] = [
  ['hosiery-lace-10-15mm', 'Hosiery lace 10 and 15 mm', "Men's laces"],
  ['hosiery-lace-20mm', 'Hosiery lace 20 mm', "Men's laces"],
  ['hosiery-lace-25mm', 'Hosiery lace 25 mm', "Men's laces"],
  ['hosiery-lace-38mm', 'Hosiery lace 38 mm', "Men's laces"],
  ['polyester-buttons-16l-22l', 'Polyester buttons 16L to 22L', 'Jordan range'],
  ['polyester-buttons-24l-28l', 'Polyester buttons 24L to 28L', 'Jordan range'],
];

/** The catalogues, side by side, so a buyer can open and compare them in one place. */
function Catalogues() {
  return (
    <section className="section band" id="catalogues" aria-labelledby="catalogues-title">
      <div className="container split catalogue-split">
        <VStack gap={5}>
          <Heading level={2} id="catalogues-title">Our catalogues, all in one place</Heading>
          <Text as="p" type="large" className="lead" color="secondary">Open any catalogue, pick your designs and send us the codes on WhatsApp with your quantity. You can share these links with your team too.</Text>
          <HStack gap={2} wrap="wrap">
            <Action b={{href: wa('Hi M.G. Mehta & Sons, I have chosen designs from your catalogue.\nCatalogue: \nDesign codes: \nQuantity: '), text: 'Send your design codes'}} />
            <Action b={{href: WA_LOOPX, text: 'Get the Loop-X catalogue'}} primary={false} />
          </HStack>
        </VStack>
        <ul className="catalogue-grid">
          {CATALOGUES.map(([f, name, range]) => (
            <li key={f}><a className="catalogue" href={`/catalogues/${f}.pdf`} target="_blank" rel="noopener">
              <img src={`/images/catalogues/${f}.jpg`} alt={`${name} catalogue cover`} width={480} height={680} loading="lazy" />
              <span className="catalogue-name">{name}</span><span className="catalogue-range">{range}, PDF</span>
            </a></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function HowToOrder() {
  const steps: [string, string][] = [
    ['Send your requirement', 'WhatsApp the product, quantity and a reference photo if you have one.'],
    ['Get the rate', 'We confirm the price and availability for your quantity.'],
    ['Confirm the order', 'Approve the rate, and the design for custom items.'],
    ['Collect or receive it', 'Pick up from our Gheekanta store, or we dispatch it to your unit.'],
  ];
  return (
    <section className="section" id="how-to-order" aria-labelledby="steps-title">
      <div className="container">
        <div className="head-split">
          <Heading level={2} id="steps-title">How to order</Heading>
          <Text as="p" type="large" className="lead" color="secondary">You can order with one WhatsApp message. Most of our buyers do.</Text>
        </div>
        <ol className="steps">{steps.map(([t, l]) => <li key={t}><Heading level={3}>{t}</Heading><Text as="p" color="secondary">{l}</Text></li>)}</ol>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="section band" id="faq" aria-labelledby="faq-title">
      <div className="container split faq-split">
        <VStack gap={4}>
          <Heading level={2} id="faq-title">Questions buyers ask</Heading>
          <Text as="p" color="secondary">Can't find your answer? WhatsApp us on +91 97277 71607.</Text>
          <p><Link href="https://share.google/dVdq2YDwkGN5cATFM" target="_blank" rel="noopener" hasUnderline>Read what buyers say on Google</Link></p>
        </VStack>
        <div className="faq">
          {FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p dangerouslySetInnerHTML={{__html: a}} /></details>)}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="section" id="contact" aria-labelledby="contact-title">
      <div className="container split contact-split">
        <VStack gap={6}>
          <Heading level={2} id="contact-title">Visit or message us</Heading>
          <dl className="contact-list">
            <div><dt>Phone and WhatsApp</dt><dd><a href="tel:+919727771607">+91 97277 71607</a><a href="tel:+919998286017">+91 99982 86017</a><a href="tel:07925623367">(079) 2562 3367</a></dd></div>
            <div><dt>Email</dt><dd><a href="mailto:mgmehta85@gmail.com">mgmehta85@gmail.com</a></dd></div>
            <div><dt>Address</dt><dd>Nr Shantinath Pada Pole,<br />Nr Gheekanta Post Office,<br />Gheekanta Road,<br />Ahmedabad 380001, Gujarat</dd></div>
            <div><dt>Store hours</dt><dd>Monday to Saturday, 10 AM to 8 PM<br />Sunday closed</dd></div>
          </dl>
          <div className="map"><iframe title="Map showing M.G. Mehta & Sons in Gheekanta, Ahmedabad" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1200!2d72.5877635!3d23.0318052!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e85c435d9190d%3A0x82daaf698c42d4f!2sM.G%20Mehta%20%26%20Sons%20-%20Garment%20Accessories%20Store!5e0!3m2!1sen!2sin!4v1764480000000!5m2!1sen!2sin"></iframe></div>
          <ul className="also-on">
            <li><a className="chip chip-strong" href="https://maps.google.com/?cid=589315102357073231" target="_blank" rel="noopener"><Icon name="pin" />Get directions</a></li>
            {ALSO.map(([h, t]) => <li key={h}><a className="chip" href={h} target="_blank" rel="noopener">{t}</a></li>)}
          </ul>
        </VStack>
        <form className="enquiry" id="enquiry-form" noValidate>
          <Heading level={3}>Send a quick enquiry</Heading>
          <Text as="p" color="secondary">Fill this in and WhatsApp opens with your message ready to send.</Text>
          <div className="field"><label htmlFor="f-name">Your name</label><input id="f-name" name="name" type="text" autoComplete="name" required /></div>
          <div className="field"><label htmlFor="f-company">Company <small>(optional)</small></label><input id="f-company" name="company" type="text" autoComplete="organization" /></div>
          <div className="field-row">
            <div className="field"><label htmlFor="f-product">Product</label><select id="f-product" name="product" required defaultValue=""><option value="">Choose a product</option>{PRODUCT_OPTIONS.map((o) => <option key={o}>{o}</option>)}</select></div>
            <div className="field"><label htmlFor="f-qty">Quantity</label><input id="f-qty" name="quantity" type="text" placeholder="e.g. 5,000 pcs" /></div>
          </div>
          <div className="field"><label htmlFor="f-msg">Details</label><textarea id="f-msg" name="message" placeholder="Size, colour, brand or anything else we should know"></textarea></div>
          <button className="submit" type="submit"><Icon name="whatsapp" />Open WhatsApp to send</button>
          <p className="form-note">Have a reference photo? Attach it in WhatsApp after it opens.</p>
          <p className="form-status" id="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>
  );
}

export const SEARCH_EXTRA = {RANGE, CATALOGUES, FAQ};
export function Home() {
  return (
    <main id="main">
      <Hero /><Range /><About /><LoopX /><Catalogues /><HowToOrder /><Faq /><Contact />
    </main>
  );
}
export {Grid};
