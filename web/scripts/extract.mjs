// Reads the current hand-written pages and writes their content as data (src/content/pages.json),
// so the React rebuild keeps every fact, link, head tag and structured-data block.
import fs from 'node:fs'; import path from 'node:path';
import {parseHTML} from 'linkedom';
const SRC = process.argv[2]; const OUT = process.argv[3];
const files = fs.readdirSync(SRC).filter(f => f.endsWith('.html') && f !== 'index.html');
const txt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
const btn = a => ({href: a.getAttribute('href'), text: txt(a), external: a.getAttribute('target') === '_blank', kind: a.className.includes('btn-wa') ? 'wa' : a.getAttribute('href')?.startsWith('tel:') ? 'tel' : 'line', id: a.id || undefined});
const img = i => i && ({src: i.getAttribute('src'), alt: i.getAttribute('alt') || '', w: i.getAttribute('width'), h: i.getAttribute('height'), cls: i.getAttribute('class') || '', style: i.getAttribute('style') || ''});
function head(doc) {
  const h = doc.querySelector('head');
  const keep = [];
  for (const n of [...h.children]) {
    const tag = n.tagName.toLowerCase();
    if (tag === 'link' && (/fonts\.(googleapis|gstatic)/.test(n.getAttribute('href') || '') || n.getAttribute('rel') === 'stylesheet')) continue;
    if (tag === 'style') continue;
    keep.push(n.outerHTML);
  }
  return keep.join('\n');
}
function block(c) {
  // c: a child element of a section's container
  const out = [];
  const walk = (el) => {
    const cl = el.classList || {contains: () => false};
    if (cl.contains('section-head')) {
      out.push({type: 'head', label: txt(el.querySelector(':scope > .label')), h2: txt(el.querySelector('h2')), h2id: el.querySelector('h2')?.id, paras: [...el.querySelectorAll(':scope > p')].map(p => p.innerHTML.trim())});
      const chips = el.querySelector('.chips-nav'); if (chips) out.push({type: 'chips', links: [...chips.querySelectorAll('a')].map(btn)});
      return;
    }
    if (el.tagName === 'UL' && cl.contains('rows')) { out.push({type: 'rows', items: [...el.querySelectorAll(':scope > li')].map(li => ({img: img(li.querySelector('img')), icon: li.querySelector('svg use')?.getAttribute('href'), h3: txt(li.querySelector('h3')), h3href: li.querySelector('h3 a')?.getAttribute('href') || undefined, p: li.querySelector('p')?.innerHTML.trim() || '', link: li.querySelector('a.btn') ? btn(li.querySelector('a.btn')) : null}))}); return; }
    if (cl.contains('faq')) { out.push({type: 'faq', items: [...el.querySelectorAll('details')].map(d => ({q: txt(d.querySelector('summary')), a: [...d.querySelectorAll('p')].map(p => p.innerHTML.trim()).join(' ')}))}); return; }
    if (el.tagName === 'UL' && cl.contains('chips-nav')) { out.push({type: 'chips', links: [...el.querySelectorAll('a')].map(btn)}); return; }
    if (el.tagName === 'OL' && cl.contains('steps')) { out.push({type: 'steps', items: [...el.querySelectorAll(':scope > li')].map(li => ({h3: txt(li.querySelector('h3')), p: li.querySelector('p')?.innerHTML.trim() || ''}))}); return; }
    if (el.tagName === 'UL' && cl.contains('cells')) { out.push({type: 'cells', items: [...el.querySelectorAll(':scope > li')].map(li => { const a = li.querySelector('a'); return {href: a?.getAttribute('href'), external: a?.getAttribute('target') === '_blank', img: img(li.querySelector('img')), h3: txt(li.querySelector('h3')), p: li.querySelector('p')?.innerHTML.trim() || '', cta: txt(li.querySelector('.arrow-link'))}; })}); return; }
    if (el.tagName === 'UL' && cl.contains('loopx-tiles')) { out.push({type: 'gallery', imgs: [...el.querySelectorAll('img')].map(img)}); return; }
    if (cl.contains('cta-band')) { out.push({type: 'cta', h2: txt(el.querySelector('h2')), h2id: el.querySelector('h2')?.id, p: el.querySelector('p')?.innerHTML.trim(), buttons: [...el.querySelectorAll('.btn-row a')].map(btn)}); return; }
    if (cl.contains('prose')) { out.push({type: 'prose', html: el.innerHTML.trim()}); return; }
    if (cl.contains('btn-row')) { out.push({type: 'buttons', buttons: [...el.querySelectorAll('a')].map(btn)}); return; }
    if (['split', 'container'].some(k => cl.contains(k)) || el.tagName === 'DIV' && !el.className) { for (const k of el.children) walk(k); return; }
    if (el.tagName === 'P') { out.push({type: 'p', html: el.innerHTML.trim()}); return; }
    if (/^H[1-3]$/.test(el.tagName)) { out.push({type: 'h', level: +el.tagName[1], text: txt(el), id: el.id}); return; }
    if (el.tagName === 'SPAN' && cl.contains('label')) { out.push({type: 'label', text: txt(el)}); return; }
    out.push({type: 'raw', html: el.outerHTML});
  };
  walk(c);
  return out;
}
const pages = {};
for (const f of files) {
  const {document} = parseHTML(fs.readFileSync(path.join(SRC, f), 'utf8'));
  const main = document.querySelector('main');
  const page = {file: f, head: head(document), hero: null, sections: []};
  const ph = main.querySelector('section.page-hero');
  if (ph) {
    const panel = ph.querySelector('.hero-panel');
    page.hero = {crumbs: [...ph.querySelectorAll('.crumbs li')].map(li => ({text: txt(li), href: li.querySelector('a')?.getAttribute('href') || null})), h1: txt(ph.querySelector('h1')), lede: ph.querySelector('.lede')?.innerHTML.trim() || '', buttons: [...ph.querySelectorAll('.btn-row a')].map(btn),
      panel: panel ? {label: txt(panel.querySelector('.label')), items: [...panel.querySelectorAll('li')].map(li => ({text: txt(li), more: li.classList.contains('more')})), p: txt(panel.querySelector(':scope > p')), logo: img(panel.querySelector('img'))} : null};
  }
  for (const s of main.querySelectorAll(':scope > section')) {
    if (s === ph) continue;
    page.sections.push({id: s.id || undefined, labelledby: s.getAttribute('aria-labelledby') || undefined, ariaLabel: s.getAttribute('aria-label') || undefined, tone: s.className.includes('on-dark') ? 'band' : s.className.includes('section-surface') ? 'surface' : 'plain', blocks: block(s.querySelector(':scope > .container') || s)});
  }
  if (!page.sections.length) page.sections.push({tone: 'plain', blocks: block(main.querySelector(':scope > .container') || main)});
  pages[f.replace(/\.html$/, '')] = page;
}
// the homepage keeps only its head here; its body is written in React
{ const {document} = parseHTML(fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')); pages.index = {file: 'index.html', head: head(document)}; }
fs.mkdirSync(OUT, {recursive: true});
for (const [k, v] of Object.entries(pages)) fs.writeFileSync(path.join(OUT, k + '.json'), JSON.stringify(v));
const raws = Object.entries(pages).flatMap(([k, p]) => (p.sections || []).flatMap(s => s.blocks.filter(b => b.type === 'raw').map(b => k + ': ' + b.html.slice(0, 90))));
console.log(Object.keys(pages).length, 'pages;', raws.length, 'raw blocks'); raws.forEach(r => console.log('  raw', r));
