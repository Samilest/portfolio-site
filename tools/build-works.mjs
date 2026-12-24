// Project pages: works/<slug>/index.html from content/works/<slug>.json, with the
// case study on the same page; works/<slug>/case-study/ forwards there. Imported by build.mjs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { site, manifest, esc, img, video, roll, header, contact, footer, page } from './lib.mjs';

const works = JSON.parse(readFileSync('content/works.json'));
const intro = JSON.parse(readFileSync('content/home.json')).contactIntro;
// Left over from the old two-page layout: the case study is now further down this page.
const dropPointer = (html) => html.replace(/\s*To read the case study on my design process, please click below\.?/g, '');

const idOf = (src) => new URL(src).pathname.split('/').pop();

// A link written on the live site relative to /works/<slug> (e.g. "./canmur/case-study",
// "../art-droid") becomes a path from this page's folder.
function local(href, root) {
  if (!href) return null;
  if (/^(https?:|mailto:)/.test(href)) return href;
  const abs = new URL(href, 'https://x/works/base').pathname.replace(/^\//, '');
  return root + abs;
}

const smallBtn = (label, href) => href
  ? `<a class="chip" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${roll(label)}</a>`
  : `<span class="chip chip-off">${esc(label)}</span>`;

const ratioOf = (g) => {
  const m = g.type !== 'video' && manifest.images[idOf(g.src)];
  return m && m.w ? m.w / m.h : g.w / g.h;
};

// The gallery's rhythm on a wide screen: one large picture, two pairs, one large
// again. The order never changes and nothing is cropped: in a pair each picture's
// width follows its shape, so both have the same height. Phones stack them.
function rows(list) {
  const out = [];
  for (let i = 0, beat = 0; i < list.length; beat = (beat + 1) % 3) {
    const left = list.length - i;
    const n = left === 1 || (beat === 0 && left !== 2) ? 1 : 2; // two left are always a pair
    out.push(list.slice(i, i += n));
  }
  return out;
}

// The page's description for search and shared links: the project's own line, or
// its first sentence.
function summary(w, html) {
  if (w.line) return w.line;
  const text = html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
  return (text.match(/^.*?[.!?](?=\s|$)/) || [text])[0];
}

function media(root, g, sizes, { narrow = true, vt = '', alt = '', pair = false } = {}) {
  const name = (vt ? `;view-transition-name:${vt}` : '') + (pair ? `;--r:${ratioOf(g).toFixed(4)}` : '');
  if (g.type === 'video') return `<div class="media media-video" style="aspect-ratio:${g.w} / ${g.h}${name}">${video(root, g.src)}</div>`;
  // The picture's own shape, so no empty bands: every gap is the grid gap.
  // Pictures taller than 4:3 are narrowed and centred so they are no taller than a 4:3 frame.
  const m = manifest.images[idOf(g.src)];
  const r = m && m.w ? m.w / m.h : g.w / g.h;
  const width = narrow && r < 4 / 3 ? `;width:${(r * 75).toFixed(2)}%` : '';
  return `<div class="media" style="aspect-ratio:${m && m.w ? `${m.w} / ${m.h}` : `${g.w} / ${g.h}`}${width}${name}">${img(root, idOf(g.src), { sizes, alt })}</div>`;
}

// One page per project: the overview, its gallery, then the case study on the
// same page. The old /case-study/ address forwards to it.
function render(w, data, index) {
  const root = '../../';
  const d = data.project, cs = data.caseStudy;
  const prev = works[index - 1], nextW = works[(index + 1) % works.length];
  const self = `${root}works/${w.slug}`;
  const links = d.links
    .filter((l) => !/case study/i.test(l.label))
    .map((l) => ({ ...l, href: local(l.href, root) }))
    .filter((l) => l.href && l.href.replace(/\/$/, '') !== self);
  const hasCase = cs && (cs.gallery.length || cs.description.replace(/<[^>]+>/g, '').trim().length > 200);
  if (hasCase) links.unshift({ label: 'Case Study', href: '#case-study' });
  const body = `${header(root)}
<main id="main" class="work-page is-project">
  <section class="wp-hero">
    <h1 class="wp-title">${esc(w.title)}</h1>
    <div class="wp-intro">
      <div class="wp-left">
        <div class="body wp-desc">${dropPointer(d.description)}</div>
        ${links.length ? `<div class="wp-links">${links.map((l) => smallBtn(l.label, l.href)).join('')}</div>` : ''}
      </div>
      <dl class="wp-info">${d.info.filter(([k, v]) => k !== 'Credits' && !(k === 'Client' && w.title.toLowerCase().startsWith(v.toLowerCase()))).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </div>
    <div class="gallery">${rows(d.gallery).map((row) => {
      const pair = row.length > 1;
      const cells = row.map((g) => {
        const i = d.gallery.indexOf(g);
        return media(root, g, pair ? '(max-width: 809px) 100vw, 50vw' : '(max-width: 1440px) 100vw, 1385px', { narrow: !pair, pair, alt: `${w.title}: ${w.category}, picture ${i + 1} of ${d.gallery.length}`, vt: i ? '' : 'work-' + w.slug.replace(/[^a-z0-9]+/gi, '-').replace(/-+$/, '') });
      }).join('\n      ');
      return pair ? `<div class="g-pair">${cells}</div>` : cells;
    }).join('\n      ')}</div>
  </section>
  ${hasCase ? `<section class="wp-case" id="case-study" aria-labelledby="cs-h">
    <h2 class="h2" id="cs-h">Case Study</h2>
    ${cs.description ? `<div class="body wp-case-text">${cs.description}</div>` : ''}
    ${cs.links.filter((l) => l.href && !/case study/i.test(l.label) && local(l.href, root).replace(/\/$/, '') !== self).length ? `<div class="wp-links">${cs.links.filter((l) => l.href && !/case study/i.test(l.label) && local(l.href, root).replace(/\/$/, '') !== self).map((l) => smallBtn(l.label, local(l.href, root))).join('')}</div>` : ''}
    ${cs.gallery.length ? `<div class="gallery gallery-2">${cs.gallery.map((g, i) => media(root, g, '(max-width: 809px) 100vw, 50vw', { narrow: false, alt: `${w.title} case study, page ${i + 1} of ${cs.gallery.length}` })).join('\n      ')}</div>` : ''}
  </section>` : ''}
  <nav class="wp-next-band" aria-label="Next project">
    <a href="${root}works/${nextW.slug}">
      <span class="nb-media">${img(root, nextW.cover, { sizes: '(max-width: 809px) 100vw, 50vw' })}</span>
      <span class="nb-text"><span class="nb-label">Next project</span><span class="nb-title">${esc(nextW.title)}</span><span class="nb-cat">${esc(nextW.category)}</span><span class="nb-go">View project →</span></span>
    </a>
    ${prev ? `<a class="nb-prev" href="${root}works/${prev.slug}">← ${esc(prev.title)}</a>` : ''}
  </nav>
  ${contact(root, intro)}
</main>
${footer(root)}`;
  const cover = manifest.images[w.cover];
  const og = `assets/img/${cover.base}-${cover.widths[Math.min(1, cover.widths.length - 1)]}.webp`;
  return { html: page({ root, title: `${w.title} - SAMAN NOORAIE`, description: summary(w, dropPointer(d.description)), og, canonical: `/works/${w.slug}`, body, cls: 'work' }), hasCase };
}

// The old case-study address: forward to the case study on the project page.
const forward = (w, hasCase) => {
  const to = `../${hasCase ? '#case-study' : ''}`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(w.title)} - SAMAN NOORAIE</title>
<link rel="canonical" href="${site.url}/works/${w.slug}">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)})</script>
</head><body><p><a href="${to}">${esc(w.title)}</a></p></body></html>
`;
};

works.forEach((w, i) => {
  const data = JSON.parse(readFileSync(`content/works/${w.slug}.json`));
  const { html, hasCase } = render(w, data, i);
  mkdirSync(`works/${w.slug}/case-study`, { recursive: true });
  writeFileSync(`works/${w.slug}/index.html`, html);
  writeFileSync(`works/${w.slug}/case-study/index.html`, forward(w, hasCase));
  console.log('wrote works/' + w.slug + (hasCase ? ' (with case study)' : ''));
});
