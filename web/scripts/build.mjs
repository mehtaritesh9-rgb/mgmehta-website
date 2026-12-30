// Build: render the pages, then assemble one purged stylesheet and the scripts the pages load.
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
import {PurgeCSS} from 'purgecss';
const ROOT = path.resolve(process.argv[2] || '..');           // the site repo root
const HERE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const V = process.env.V || '8';
const nm = (p) => path.join(HERE, 'node_modules', p);

execFileSync(nm('.bin/esbuild'), ['src/render.tsx', '--bundle', '--platform=node', '--format=esm', '--packages=external', '--jsx=automatic', '--loader:.css=empty', '--loader:.json=json', '--outfile=.build/render.mjs', '--log-level=warning'], {cwd: HERE, stdio: 'inherit'});
execFileSync('node', ['.build/render.mjs', ROOT, V], {cwd: HERE, stdio: 'inherit'});


// css: Astryx (reset, components, theme) purged to what the pages use, then Hallmark tokens, base and the page layer
const astryx = ['@astryxdesign/core/src/reset.css', '@astryxdesign/core/dist/astryx.css'].map((p) => fs.readFileSync(nm(p), 'utf8')).join('\n')
  + '\n' + fs.readFileSync(path.join(HERE, 'src/themes/manifesto/manifesto.css'), 'utf8');
const html = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8'));
const [purged] = await new PurgeCSS().purge({content: html.map((raw) => ({raw, extension: 'html'})), css: [{raw: astryx}],
  safelist: {standard: [/^astryx-/, /^is-/], attributes: ['data-astryx-theme', 'data-variant', 'data-size', 'aria-selected', 'open', 'data-hairline', 'data-theme']}, variables: false, keyframes: true});
const read = (p) => fs.readFileSync(path.join(HERE, p), 'utf8');
const stamp = read('src/styles/stamp.css');
const css = [stamp, read('src/styles/tokens.css'), read('src/styles/base.css'), read('src/styles/site.css')].join('\n');
fs.writeFileSync(path.join(ROOT, 'assets/app.css'), css);
const {transformSync} = await import('esbuild');
fs.writeFileSync(path.join(ROOT, 'assets/astryx.css'), '/* Astryx core + the Manifesto theme block (purged, minified): the design system layer, loaded before app.css */\n' + transformSync(purged.css, {loader: 'css', minify: true}).code);

fs.copyFileSync(path.join(HERE, 'src/client/motion.js'), path.join(ROOT, 'assets/motion.js'));
console.log('css', (css.length / 1024).toFixed(0) + ' KB');
