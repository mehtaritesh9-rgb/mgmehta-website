# mgmehta.in source

The site is plain static HTML at the repo root, so Cloudflare Pages and Netlify serve it with no build step.
This folder is where those pages come from: React components using Astryx (Meta's open-source design system),
rendered to static HTML.

- `src/site/` – the header, footer, homepage and the shared product-page template
- `src/content/pages/` – each page's content and `<head>` (title, meta, structured data) as JSON
- `src/themes/manifesto/` – the Astryx theme (dark sheet, Anton and Public Sans, one red)
- `src/styles/` – the page layer (Hallmark tokens, base rules and `site.css`)
- `src/hairline/` – the animated woven-label figure on the homepage (Hairline engine, MIT)

To change something: edit the files here, then from this folder run `npm install` once and `npm run build`.
That rewrites the `.html` pages and `assets/app.css`, `assets/astryx.css` and `assets/loom.js` at the repo root.
Commit both the source and the rebuilt pages.
