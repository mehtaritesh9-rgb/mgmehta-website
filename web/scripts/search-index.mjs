// Builds the site search list from the page content: every product range, each item in it,
// the catalogues, the FAQ questions and the main pages. Written to assets/search.js.
import fs from 'node:fs'; import path from 'node:path';
export function buildSearch(HERE, ROOT, products, catalogues, homeFaq) {
  const dir = path.join(HERE, 'src/content/pages');
  const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const out = [];
  const seen = new Set();
  const add = (t, u, k, kind) => { const key = t + '|' + u; if (seen.has(key)) return; seen.add(key); out.push({t, u, k: (k || '').slice(0, 160), g: kind}); };
  for (const [href, name, line] of products) add(name, href, line, 'Range');
  for (const [href, name] of products) {
    const f = path.join(dir, href.slice(1) + '.json'); if (!fs.existsSync(f)) continue;
    const p = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const s of p.sections) for (const b of s.blocks) {
      if (b.type === 'rows') for (const r of b.items) add(r.h3, href, name + '. ' + strip(r.p), 'Product');
      if (b.type === 'faq') for (const q of b.items) add(q.q, href, name, 'Question');
    }
    if (p.hero?.panel) for (const it of p.hero.panel.items) if (!it.more) add(it.text, href, name, 'Product');
  }
  for (const [file, name, range] of catalogues) add(name + ' catalogue', `/catalogues/${file}.pdf`, range + ', PDF', 'Catalogue');
  add('Loop-X drawcord catalogue', '/drawcords', 'Ask for it on WhatsApp', 'Catalogue');
  for (const q of homeFaq) add(q, '/#faq', '', 'Question');
  for (const [t, u, k] of [['Export', '/export', 'Labels, Tex zippers and elastic for Sri Lanka, the UAE and Africa'], ['How to order', '/#how-to-order', 'One WhatsApp message with product, quantity and a photo'],
    ['Contact and store address', '/#contact', 'Gheekanta Road, Ahmedabad. Monday to Saturday, 10 AM to 8 PM'], ['About us', '/#about', 'Family business since 1978'], ['Custom labels with your logo', '/labels', 'Woven, PU, printed labels and hang tags'], ['Privacy policy', '/privacy-policy', '']])
    add(t, u, k, 'Page');
  fs.writeFileSync(path.join(ROOT, 'assets/search.js'), '/* Site search list, built from the page content by web/scripts/search-index.mjs */\nwindow.MG_SEARCH=' + JSON.stringify(out) + ';\n');
  return out.length;
}
