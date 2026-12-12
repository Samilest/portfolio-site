// Project pages: works/<slug>/index.html and works/<slug>/case-study/index.html
// from content/works/<slug>.json. Imported by build.mjs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { site, manifest, esc, img, video, roll, header, contact, footer, page } from './lib.mjs';

const works = JSON.parse(readFileSync('content/works.json'));
const intro = {
  desktop: "Reach out to me for inquiries or start your project. I'm here to assist you!",
  tablet: "Reach out to me for inquiries or start your project. I'm here to assist you!",
  phone: "Reach out to me for inquiries or start your project. I'm here to assist you!",
};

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

function media(root, g, sizes) {
  if (g.type === 'video') return `<div class="media media-video" style="aspect-ratio:${g.w} / ${g.h}">${video(root, g.src)}</div>`;
  return `<div class="media" style="aspect-ratio:${g.w} / ${g.h}">${img(root, idOf(g.src), { sizes })}</div>`;
}

function render(w, data, kind, index) {
  const root = kind === 'project' ? '../../' : '../../../';
  const d = data[kind];
  const prev = works[index - 1], next = works[index + 1];
  const title = d.title || w.title;
  const gallery = kind === 'project'
    ? `<div class="gallery">${d.gallery.map((g) => media(root, g, '(max-width: 1440px) 100vw, 1385px')).join('\n      ')}</div>`
    : d.gallery.length ? `<div class="gallery gallery-2">${d.gallery.map((g) => media(root, g, '(max-width: 809px) 50vw, 50vw')).join('\n      ')}</div>` : '';
  const body = `${header(root)}
<main id="main" class="work-page ${kind === 'project' ? 'is-project' : 'is-case'}">
  <section class="wp-hero">
    <h1 class="wp-title">${esc(title)}</h1>
    <div class="wp-intro">
      <div class="wp-left">
        <p class="wp-label">${esc(d.label || 'Description')}</p>
        <div class="body wp-desc">${d.description}</div>
        ${d.links.length ? `<div class="wp-links">${d.links.map((l) => smallBtn(l.label, local(l.href, root))).join('')}</div>` : ''}
      </div>
      <dl class="wp-info">${d.info.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </div>
    ${gallery}
  </section>
  <nav class="wp-pager" aria-label="More projects">
    ${prev ? `<a class="wp-prev" href="${root}works/${prev.slug}"><span class="wp-pager-title">${esc(prev.title)}</span><span class="wp-pager-label">Previous project</span></a>` : '<span></span>'}
    ${next ? `<a class="wp-next" href="${root}works/${next.slug}"><span class="wp-pager-title">${esc(next.title)}</span><span class="wp-pager-label">Next project</span></a>` : '<span></span>'}
  </nav>
  ${contact(root, intro)}
</main>
${footer(root)}`;
  const cover = manifest.images[w.cover];
  const og = `assets/img/${cover.base}-${cover.widths[Math.min(1, cover.widths.length - 1)]}.webp`;
  const path = kind === 'project' ? `/works/${w.slug}` : `/works/${w.slug}/case-study`;
  return page({ root, title: `${title} - SAMAN NOORAIE`, description: '', og, canonical: path, body, cls: 'work' });
}

works.forEach((w, i) => {
  const data = JSON.parse(readFileSync(`content/works/${w.slug}.json`));
  for (const kind of ['project', 'caseStudy']) {
    const dir = kind === 'project' ? `works/${w.slug}` : `works/${w.slug}/case-study`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/index.html`, render(w, data, kind, i));
  }
  console.log('wrote works/' + w.slug);
});
