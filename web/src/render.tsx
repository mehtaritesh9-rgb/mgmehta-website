// Renders every page to static HTML. Each page keeps its own <head> (title, meta, canonical, JSON-LD) from the old site.
import fs from 'node:fs';
import path from 'node:path';
import {renderToStaticMarkup} from 'react-dom/server';
import {Theme} from '@astryxdesign/core/theme';
import {manifestoTheme} from './themes/manifesto/manifesto.js';
import {Header, Footer, Floats} from './site/Chrome';
import {Home, SEARCH_EXTRA} from './site/Home';
import {buildSearch} from '../scripts/search-index.mjs';
import {Page, type PageData} from './site/Page';

const OUT = process.argv[2];
const V = process.argv[3] || '8';
const DIR = path.join(process.cwd(), 'src/content/pages');
const all: Record<string, PageData> = Object.fromEntries(fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => [f.replace(/\.json$/, ''), JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))]));

for (const [name, data] of Object.entries(all)) {
  const body = renderToStaticMarkup(
    <Theme theme={manifestoTheme}>
      <div className="site-root">
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        {name === 'index' ? <Home /> : <Page data={data} />}
        <Footer />
        <Floats />
      </div>
    </Theme>,
  );
  const scripts = (name === 'index' ? [`/assets/jacket.js?v=${V}`] : []).concat(`/assets/site.js?v=${V}`, `/assets/search.js?v=${V}`, `/assets/motion.js?v=${V}`);
  const head = data.head
    .replace(/\n?<link rel="preconnect"[^>]*>/g, '')
    + `\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`
    + `\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Public+Sans:wght@400;500;600&display=swap">`
    + `\n<link rel="stylesheet" href="/assets/astryx.css?v=${V}">`
    + `\n<link rel="stylesheet" href="/assets/app.css?v=${V}">`;
  const html = `<!doctype html>\n<html lang="en">\n<head>\n${head}\n</head>\n<body>\n${body}\n${scripts.map((s) => `<script src="${s}" defer></script>`).join('\n')}\n</body>\n</html>\n`;
  fs.writeFileSync(path.join(OUT, name + '.html'), html);
}
console.log('rendered', Object.keys(all).length, 'pages;', buildSearch(process.cwd(), OUT, SEARCH_EXTRA.RANGE, SEARCH_EXTRA.CATALOGUES, SEARCH_EXTRA.FAQ.map(([q]) => q)), 'search entries');
