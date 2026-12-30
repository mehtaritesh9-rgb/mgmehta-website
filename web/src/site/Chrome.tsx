import {HStack} from '@astryxdesign/core/HStack';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';
import {Heading} from '@astryxdesign/core/Heading';
import {Grid} from '@astryxdesign/core/Grid';
import {Link} from '@astryxdesign/core/Link';
import {Action, Icon, PRODUCTS, WA_HELLO} from './lib';

const COMPANY: [string, string][] = [
  ['/#about', 'About us'], ['/#how-to-order', 'How to order'], ['/export', 'Export'], ['/#contact', 'Contact'],
  ['https://www.indiamart.com/mg-mehta-sons/', 'IndiaMART'],
  ['https://www.justdial.com/Ahmedabad/Mg-Mehta-Sons-Near-Gheekanta-Post-Office-Opposite-Panchbhai-Pole-Gheekanta/079P32677_BZDET', 'JustDial'],
  ['https://www.instagram.com/mgmehtaaccessories/', 'Instagram'], ['https://www.facebook.com/mgmehtaaccessories', 'Facebook'],
  ['https://share.google/dVdq2YDwkGN5cATFM', 'Google reviews'], ['/privacy-policy', 'Privacy policy'],
];
const ext = (h: string) => (h.startsWith('http') ? {target: '_blank', rel: 'noopener'} : {});

export function Header() {
  return (
    <header className="site-header">
      <HStack className="container header-inner" align="center" justify="between" gap={4}>
        <a className="brand" href="/" aria-label="M.G. Mehta & Sons, home">
          <img src="/images/mg-mehta-logo.png" alt="M.G. Mehta & Sons logo" width={40} height={40} />
          <span className="brand-name">M.G. Mehta &amp; Sons</span>
        </a>
        <nav className="site-nav" id="site-nav" aria-label="Main">
          <a href="/#products">Products</a>
          <a href="/#catalogues">Catalogues</a>
          <a href="/#about">About</a>
          <a href="/#contact">Contact</a>
        </nav>
        <HStack className="header-actions" gap={2} align="center">
          <button className="search-open" type="button" data-search-open hidden aria-haspopup="dialog" aria-controls="site-search">
            <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <span className="search-open-text">Search products</span><kbd>/</kbd>
          </button>
          <Action b={{href: WA_HELLO, text: 'WhatsApp us'}} size="md" />
          <button className="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><Icon name="menu" />Menu</button>
        </HStack>
      </HStack>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <VStack className="container" gap={8}>
        <p className="footer-mast" aria-hidden="true">M.G. Mehta &amp; Sons</p>
        <Grid className="footer-grid" columns={{minWidth: 220, max: 4}} gap={6}>
          <VStack gap={3}>
            <Text as="p" color="secondary">Garment accessories manufacturer and wholesaler in Ahmedabad since 1978: 50+ trims in 1,000+ designs. Home of Loop-X premium drawcords and an authorised Tex zipper dealer.</Text>
            <Text as="p" color="secondary">GSTIN 24ABAFM4478P1ZR</Text>
          </VStack>
          <nav aria-labelledby="ft-products"><Heading level={2} id="ft-products" className="footer-h">Products</Heading>
            <ul>{PRODUCTS.map(([h, t]) => <li key={h}><a href={h}>{t}</a></li>)}</ul></nav>
          <nav aria-labelledby="ft-company"><Heading level={2} id="ft-company" className="footer-h">Company</Heading>
            <ul>{COMPANY.map(([h, t]) => <li key={h}><a href={h} {...ext(h)}>{t}</a></li>)}</ul></nav>
          <VStack gap={3}><Heading level={2} className="footer-h">Visit or call</Heading>
            <Text as="p" color="secondary">Nr Shantinath Pada Pole, Nr Gheekanta Post Office, Gheekanta Road, Ahmedabad 380001, Gujarat</Text>
            <Text as="p" color="secondary">Monday to Saturday, 10 AM to 8 PM<br />Sunday closed</Text>
            <ul>
              <li><a href="tel:+919727771607">+91 97277 71607</a></li>
              <li><a href="tel:+919998286017">+91 99982 86017</a></li>
              <li><a href="tel:07925623367">(079) 2562 3367</a></li>
              <li><a href="mailto:mgmehta85@gmail.com">mgmehta85@gmail.com</a></li>
            </ul>
          </VStack>
        </Grid>
        <HStack className="footer-bottom" justify="between" wrap="wrap" gap={2}>
          <span>© <span className="js-year">2026</span> M.G. Mehta &amp; Sons</span>
          <span>Garment accessories manufacturer in Ahmedabad, Gujarat</span>
        </HStack>
      </VStack>
    </footer>
  );
}

/** The WhatsApp button that floats on large screens, and the call/WhatsApp bar on phones. */
export function Floats() {
  return (
    <>
      <dialog className="search" id="site-search" aria-label="Search the site">
        <div className="search-box">
          <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input type="search" placeholder="Search labels, zippers, buttons, catalogues" aria-label="Search products, catalogues and questions" aria-controls="search-results" autoComplete="off" spellCheck={false} />
          <button className="search-close" type="button">Esc</button>
        </div>
        <ul className="search-results" id="search-results" role="listbox" aria-label="Results"></ul>
        <p className="search-empty" hidden>Nothing matches that yet. Ask us on WhatsApp: <a href="https://wa.me/919727771607" target="_blank" rel="noopener">+91 97277 71607</a></p>
        <p className="search-hint"><kbd>↑</kbd><kbd>↓</kbd> to move, <kbd>Enter</kbd> to open</p>
      </dialog>
      <a className="wa-float" href={WA_HELLO} target="_blank" rel="noopener"><Icon name="whatsapp" />Chat on WhatsApp</a>
      <nav className="action-bar" aria-label="Quick contact">
        <a className="bar-call" href="tel:+919727771607"><Icon name="phone" />Call</a>
        <a className="bar-wa" href={WA_HELLO} target="_blank" rel="noopener"><Icon name="whatsapp" />WhatsApp us</a>
      </nav>
    </>
  );
}
export {Link};
