// Build the static site from content/*.json into HTML files at the repo root.
// Usage: node tools/build.mjs
// Home: index.html. Each project: works/<slug>/index.html and
// works/<slug>/case-study/index.html (from content/works/<slug>.json).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { site, esc, img, video, button, roll, header, contact, footer, page } from './lib.mjs';
import { styloplanSection, buildStyloplan } from './build-styloplan.mjs';

const home = JSON.parse(readFileSync('content/home.json'));
const works = JSON.parse(readFileSync('content/works.json'));
const L = site.links;

const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14a2 2 0 100-4 2 2 0 000 4z"/><path d="M21 12c-1.889 2.991-5.282 6-9 6s-7.111-3.009-9-6c2.299-2.842 4.992-6 9-6s6.701 3.158 9 6z"/></svg>';

// Text that differs per screen size on the live site.
const per = (o, tag = 'span') => `<${tag} class="only-desktop">${esc(o.desktop)}</${tag}><${tag} class="only-tablet">${esc(o.tablet)}</${tag}><${tag} class="only-phone">${esc(o.phone)}</${tag}>`;
const letters = (word) => [...word].map((c, i) => `<span class="ch" style="--i:${i}">${esc(c)}</span>`).join('');

// Website packs: three choices drive one sample site (a made-up perfume house) with a real 3D bottle.
const PACKS = [
  ['Website', 'You have a brand. You need a site that does it justice.', ['Custom design for phone and desktop', 'Built, tested and put online', 'Contact form straight to your inbox', 'Yours to keep, no builder fee']],
  ['Brand + Website', 'You are starting out, or ready for a new look.', ['Everything in Website', 'Logo, colours and fonts', 'Business card and packaging look', 'Brand guide your team can follow']],
  ['Brand + Website + AI', 'You want the site to help customers, not just show things.', ['Everything in Brand + Website', 'AI assistant that knows your business', 'Answers, recommends, passes you the lead', 'AI product pictures in your style']],
];
const still = (root, n, cls = '') => `<img class="${cls}" src="${root}assets/img/scent-${n}.webp" width="1080" height="720" alt="" loading="lazy" decoding="async">`;
// One made-up perfume house, taken further by each pack: its site, its brand, its AI assistant.
const SHOWS = [
  (r) => `<div class="s-win"><div class="s-bar"><i></i><i></i><i></i></div><div class="s-view"><div class="s-page">${still(r, 'plain')}
            <p class="s-h">Three scents.<br>Made slowly.</p><div class="s-row">${still(r, 'ember')}${still(r, 'midnight')}${still(r, 'garden')}</div></div></div></div>
          <div class="s-phone"><div class="s-page">${still(r, 'plain')}<p class="s-h">Three scents.</p>${still(r, 'midnight')}</div></div>`,
  (r) => `<div class="b-tile b-mark"><b>N</b></div><div class="b-tile b-pic">${still(r, 'ember')}</div>
          <div class="b-tile b-type"><b>Aa</b></div><div class="b-tile b-card"><span>NOCTELLE</span></div><div class="b-tile b-cols"><i></i><i></i><i></i><i></i></div>`,
  (r) => `<div class="a-bg">${still(r, 'midnight', 'on')}${still(r, 'ember')}${still(r, 'garden')}</div>
          <div class="a-chat"><p class="a-q"><span>Something cool, for a rainy night</span></p><p class="a-wait"><i></i><i></i><i></i></p><p class="a-a"><em>Noctelle AI</em><b>Midnight</b><span>Iris, cold air and musk.</span></p></div>`,
];
const offer = (root) => `<section class="offer" id="websites">
    <div class="offer-head"><h2 class="h2">Three packs,<br>one designer</h2><p class="offer-intro">Brand, website and AI, made together.<br>Choose how far you want to go.</p></div>
    <div class="packs">${PACKS.map(([t, who, list], i) => `
      <article class="pack pack-${i + 1}">
        <div class="pack-show" aria-hidden="true">
          ${SHOWS[i](root)}
        </div>
        <div class="pack-text">
          <h3>${t}</h3>
          <p>${who}</p>
          <ul>${list.map((l, k) => `<li${i && !k ? ' class="all"' : ''}>${l}</li>`).join('')}</ul>
          <a class="pack-go" href="#contact" data-pack="${t}" aria-label="Get a price: ${t}">Get a price <span aria-hidden="true">→</span></a>
        </div>
      </article>`).join('')}
    </div>
  </section>`;
// One name per project, shared by its home card and its page's first picture (page transitions).
const vtName = (slug) => 'work-' + slug.replace(/[^a-z0-9]+/gi, '-').replace(/-+$/, '');
const workData = (slug) => JSON.parse(readFileSync(`content/works/${slug}.json`));
const yearOf = (j) => (j.project.info.find(([k]) => k === 'Year') || [])[1] || '';
const decode = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const firstSentence = (html) => { const t = decode(html).trim().split(/\n\s*\n/)[0].replace(/\s+/g, ' '); const m = t.match(/^.+?[.!?](\s|$)/); return (m ? m[0] : t).trim(); };

export const workCard = (root, w, sizes) => `<article class="work">
      <div class="work-head"><h3 class="work-title">${esc(w.title)}</h3><p class="work-cat">${esc(w.category)} · ${esc(yearOf(workData(w.slug)))}</p></div>
      <a class="work-media" href="${root}works/${w.slug}" aria-label="${esc(w.title)}" style="view-transition-name:${vtName(w.slug)}">
        ${img(root, w.cover, { alt: '', sizes })}
        <span class="view-pill">${EYE}<span>View project</span></span>
      </a>
      <p class="work-line">${esc(w.line || firstSentence(workData(w.slug).project.description))}</p>
    </article>`;

function buildHome() {
  const root = '';
  const h = home;
  const body = `${header(root)}
<div class="flowers" aria-hidden="true">
  <div class="flower flower-1">${img(root, site.flowers.one, { sizes: '(max-width: 809px) 113vw, 108vw', eager: true })}</div>
  <div class="flower flower-2">${img(root, site.flowers.two, { sizes: '(max-width: 809px) 164vw, 76vw', eager: true })}</div>
</div>
<main id="main">
  <section class="hero">
    <div class="hero-video" aria-hidden="true">${video(root, h.hero.video)}</div>
    <h1 class="hero-name" aria-label="${esc(h.hero.name.join(' '))}"><span class="line">${letters(h.hero.name[0])}</span><span class="line">${letters(h.hero.name[1])}</span></h1>
    <p class="hero-role">${esc(h.hero.role)}</p>
    <p class="hero-pitch">${esc(h.hero.pitch)}</p>
    <p class="availability"><span class="dot"></span>${esc(h.hero.availability)}</p>
    <div class="hero-ctas">${button('#contact', 'Start a Project')}${button(L.resume, 'View Resume', { ext: true, quiet: true })}</div>
  </section>


  <section class="works" id="works">
    <div class="works-head">
      <h2 class="h2">${esc(h.works.title)}</h2>
      <p class="body works-intro">${esc(h.works.intro)}</p>
      <span class="plus" aria-hidden="true">+</span>
    </div>
    <div class="works-grid">
    ${works.filter((w) => w.featured).map((w) => workCard(root, w, '(max-width: 1199px) 100vw, 50vw')).join('\n    ')}
    </div>
    <div class="more-work">
      <h3 class="more-work-title">More work</h3>
      <ul>${works.filter((w) => !w.featured).map((w, i) => `<li><a href="${root}works/${w.slug}" data-preview="${i}"><span class="mw-title">${esc(w.title)}</span><span class="mw-cat">${esc(w.category)}</span><span class="mw-year">${esc(yearOf(workData(w.slug)))}</span><span class="mw-arrow" aria-hidden="true">→</span></a></li>`).join('')}<li><a href="${L.behance}" target="_blank" rel="noopener"><span class="mw-title">More on Behance</span><span class="mw-cat">Archive</span><span class="mw-year"></span><span class="mw-arrow" aria-hidden="true">↗</span></a></li></ul>
      <div class="mw-preview" aria-hidden="true">${works.filter((w) => !w.featured).map((w, i) => img(root, w.cover, { sizes: '320px', cls: 'mw-pic', style: `--i:${i}` }).replace('<img ', `<img data-preview="${i}" `)).join('')}</div>
    </div>
  </section>

  ${styloplanSection(root)}

  ${offer(root)}

  <section class="reviews">
    <h2 class="h2">Client Reviews</h2>
    ${(() => { const [top, ...rest] = [...h.reviews].sort((a, b) => b.text.length - a.text.length);
      const fig = (r, cls) => `<figure class="review ${cls}">
        <blockquote>${r.highlight && r.text.includes(r.highlight) ? esc(r.text).replace(esc(r.highlight), `<strong>${esc(r.highlight)}</strong>`) : esc(r.text)}</blockquote>
        <figcaption><span class="review-by">${esc(r.by)}</span><a class="review-co" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.company)}</a></figcaption>${r.project ? `
        <a class="review-go" href="${root}works/${r.project}">View the project <span aria-hidden="true">→</span></a>` : ''}
      </figure>`;
      return `<div class="reviews-grid">${fig(top, 'review-top')}<div class="reviews-rest">${rest.map((r) => fig(r, '')).join('')}</div></div>`; })()}
  </section>

  <section class="profile" id="about">
    <div class="profile-photo">${img(root, h.profile.photo, { alt: 'Saman Nooraie', sizes: '(max-width: 809px) 100vw, 40vw' })}</div>
    <div class="profile-text">
      <h2 class="h2">Profile</h2>
      ${h.profile.paragraphs.map((p) => `<p class="body">${esc(p)}</p>`).join('\n      ')}
      <div class="profile-ctas">${button(L.linkedin, 'LinkedIn', { ext: true })}${button(L.resume, 'Download Resume', { ext: true, quiet: true })}</div>
    </div>
  </section>

  <div class="about-detail">
  <section class="services">
    <h2 class="h2">Services</h2>
    <ul class="services-list">${h.services.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
  </section>

  <section class="experience">
    <h2 class="h2">Experience</h2>
    <ul class="exp-list">${h.experience.map(([a, b, c]) => `<li><span class="exp-co">${esc(a)}</span><span class="small">${esc(b)}</span><span class="small">${esc(c)}</span></li>`).join('')}</ul>
  </section>
  </div>

  <section class="beyond">
    <h2 class="h2">Beyond Branding</h2>
    <div class="beyond-grid">
      <a class="beyond-card" href="${root}more/#motion">${video(root, h.motion.loop, { cls: 'beyond-media' })}<span class="beyond-title">AI Advertisement &amp; Motion Graphics</span><span class="beyond-go">Watch →</span></a>
      <a class="beyond-card" href="${root}more/#photography">${img(root, h.photography.images[0], { sizes: '(max-width: 809px) 100vw, 50vw', cls: 'beyond-media' })}<span class="beyond-title">${esc(h.photography.title)}</span><span class="beyond-go">See photos →</span></a>
    </div>
  </section>

  ${contact(root, h.contactIntro)}
</main>
${footer(root)}`;
  return page({ root, title: site.title, description: site.description, og: site.og, canonical: '/', body, cls: 'home', css: ['styloplan.css'], js: ['styloplan.js'] });
}

function buildMore() {
  const root = '../';
  const h = home;
  const body = `${header(root)}
<main id="main" class="more-page">
  <section class="motion" id="motion">
    <div class="motion-gif">${video(root, h.motion.loop)}</div>
    <h1 class="h2">${esc(h.motion.title.desktop)}</h1>
    <p class="body">${esc(h.motion.text.desktop)}</p>
    <div class="center">${button('#contact', 'Start a Project')}</div>
    <div class="motion-video">${video(root, h.motion.video)}</div>
  </section>

  <section class="photos" id="photography">
    <h2 class="h2">${esc(h.photography.title)}</h2>
    <p class="body photos-text">${esc(h.photography.text)}</p>
    <div class="photos-grid">
      ${h.photography.images.map((id) => img(root, id, { sizes: '(max-width: 809px) 100vw, 50vw' })).join('\n      ')}
    </div>
    <div class="center">${button(L.behancePhoto, 'More on Behance ↗', { ext: true, quiet: true })}</div>
  </section>
  ${contact(root, h.contactIntro)}
</main>
${footer(root)}`;
  return page({ root, title: 'Motion & Photography - SAMAN NOORAIE', description: h.motion.text.desktop, og: site.og, canonical: '/more/', body, cls: 'more' });
}

function write(path, html) {
  const dir = path.split('/').slice(0, -1).join('/');
  if (dir) mkdirSync(dir, { recursive: true });
  writeFileSync(path, html);
  console.log('wrote', path);
}

write('index.html', buildHome());
write('more/index.html', buildMore());
write('styloplan/index.html', buildStyloplan(home.contactIntro));
if (existsSync('tools/build-works.mjs')) await import('./build-works.mjs');

// 404 page: GitHub Pages serves it at any depth, so it links from the site root.
{
  const root = '/';
  const body = `${header(root)}
<main id="main" class="not-found">
  <h1 class="wp-title">Page not found</h1>
  <p class="body">The page you are looking for does not exist or has moved.</p>
  <div>${button('/', 'Back to home')}</div>
</main>
${footer(root)}`;
  write('404.html', page({ root, title: 'Page not found - SAMAN NOORAIE', description: 'This page does not exist or has moved.', og: site.og, canonical: '/404', body, cls: 'nf' }));
}

// sitemap.xml and robots.txt, same pages as the Framer sitemap.
{
  const urls = ['/', '/styloplan/', '/more/', ...works.map((w) => `/works/${w.slug}`)];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${site.url}${u.replace(/\(/g, '%28').replace(/\)/g, '%29')}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /v2/\n\nSitemap: ${site.url}/sitemap.xml\n`);
}
