# samannooraie.com

Static rebuild of the portfolio that used to run on Framer. Plain HTML, CSS and
one small script; hosted free on GitHub Pages. No build step runs on GitHub:
the HTML files in this repository are the site.

## Change the site

Content lives in `content/`; the HTML is generated from it.

| What | Where |
| --- | --- |
| Home page text, reviews, services, experience | `content/home.json` |
| The project list on the home page (order, title, category, cover) | `content/works.json` |
| One project page and its case study | `content/works/<slug>.json` |
| E-mail, social links, résumé link, logo | `content/site.json` |
| Colours, fonts, spacing | `assets/css/base.css`, `assets/css/site.css` |

After editing, rebuild and commit:

```
node tools/build.mjs
git add -A
git commit -m "Update content"
git push
```

GitHub Pages publishes the push within a minute or two.

### Add a project

1. Put the images in `assets/img/` as WebP, named `<name>-640.webp`, `<name>-1280.webp`
   (and `<name>-2048.webp` if the original is that wide), and add an entry for each to
   `assets/manifest.json` under `images` (`base`, `w`, `h`, `widths`).
2. Copy one file in `content/works/` to `content/works/<new-slug>.json` and change the
   text, links, info rows and gallery.
3. Add `{ "slug", "title", "category", "cover" }` to `content/works.json` where it
   should appear.
4. `node tools/build.mjs`, check it, commit and push.

## Preview locally

```
node tools/serve.mjs 8765
```

then open http://localhost:8765.

## Tools

- `tools/build.mjs` – writes every page from `content/`.
- `tools/serve.mjs` – local server that behaves like GitHub Pages.
- `tools/crawl.mjs`, `tools/compare.mjs`, `tools/shoot-local.mjs` – screenshot and
  measure pages (live or local) with headless Chrome and compare layouts.
- `tools/extract-works.mjs`, `tools/fetch-assets.mjs` – used once to copy content and
  images from the Framer site.

## Licences

Fonts: General Sans (Fontshare, ITF Free Font License), Inter and Inter Tight (SIL Open Font
License). The hero background video is from Pexels (video 4990317, Pexels licence).
