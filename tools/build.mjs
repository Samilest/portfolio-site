// Build the static site from content/*.json into HTML files at the repo root.
// Usage: node tools/build.mjs
// Home: index.html. Each project: works/<slug>/index.html and
// works/<slug>/case-study/index.html (from content/works/<slug>.json).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { site, esc, img, video, button, roll, header, contact, footer, page } from './lib.mjs';

const home = JSON.parse(readFileSync('content/home.json'));
const works = JSON.parse(readFileSync('content/works.json'));
const L = site.links;

const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14a2 2 0 100-4 2 2 0 000 4z"/><path d="M21 12c-1.889 2.991-5.282 6-9 6s-7.111-3.009-9-6c2.299-2.842 4.992-6 9-6s6.701 3.158 9 6z"/></svg>';

// Text that differs per screen size on the live site.
const per = (o, tag = 'span') => `<${tag} class="only-desktop">${esc(o.desktop)}</${tag}><${tag} class="only-tablet">${esc(o.tablet)}</${tag}><${tag} class="only-phone">${esc(o.phone)}</${tag}>`;
const letters = (word) => [...word].map((c, i) => `<span class="ch" style="--i:${i}">${esc(c)}</span>`).join('');

// Website packs: three choices drive one sample site (a made-up perfume house) with a real 3D bottle.
const PACKS = [
  ['Website', 'Custom design, fast, and yours to keep. No monthly website-builder fee.'],
  ['Website + Brand', 'Logo, look and website, made together so they feel like one company.'],
  ['Website + Smart Tool', 'Your site does something useful: shows your product in 3D, gives a price, or helps people choose.'],
];
const SCENTS = [['Ember', 'Blood orange, amber, smoke'], ['Midnight', 'Iris, cold air, musk'], ['Garden', 'Fig leaf, moss, rain']];
const offer = (root) => `<section class="offer" id="websites" data-step="3" data-mood="0">
    <div class="offer-head"><h2 class="h2">Websites that<br>do a job</h2><p class="offer-intro">Designed around your brand.<br>Built to bring you work.</p></div>
    <div class="offer-packs">${PACKS.map(([t, d], i) => `
      <div class="pack"><button type="button" class="pack-btn" data-step="${i + 1}" aria-pressed="${i === 2}"><span>${t}</span></button><p>${d}</p></div>`).join('')}
    </div>
    <div class="demo" role="group" aria-label="Sample website for a made-up perfume house">
      <div class="demo-stage" data-src="${root}assets/js/scent.js" aria-hidden="true"></div>
      <div class="demo-top"><span class="demo-logo"><b class="d-plain">Perfume Shop</b><b class="d-brand">Noctelle</b></span><span class="demo-tag">Sample site</span></div>
      <p class="demo-hint" aria-hidden="true">Drag to turn</p>
      <form class="demo-tool" aria-label="Design your bottle">
        <p class="demo-title">Make it yours</p>
        <div class="demo-scents" role="group" aria-label="Scent">${SCENTS.map(([n, d], i) => `<button type="button" data-mood="${i}" aria-pressed="${!i}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
        <label for="engrave">Engrave a name</label>
        <input id="engrave" type="text" maxlength="12" placeholder="Up to 12 letters" autocomplete="off" spellcheck="false">
        <button type="submit" class="demo-send"><span>Order this bottle</span><strong aria-live="polite">$148</strong></button>
      </form>
    </div>
    <a class="pack-go" href="#contact">Ask about this <span aria-hidden="true">→</span></a>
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
  return page({ root, title: site.title, description: site.description, og: site.og, canonical: '/', body, cls: 'home' });
}

function buildMore() {
  const root = '../';
  const h = home;
  const body = `${header(root)}
<main id="main" class="more-page">
  <section class="motion" id="motion">
    <div class="motion-gif">${video(root, h.motion.loop)}</div>
    <h2 class="h2">${per(h.motion.title)}</h2>
    <p class="body">${per(h.motion.text)}</p>
    <div class="center">${button('#contact', 'Contact Me')}</div>
    <div class="motion-video">${video(root, h.motion.video)}</div>
  </section>

  <section class="photos" id="photography">
    <h2 class="h2">${esc(h.photography.title)}</h2>
    <p class="body photos-text">${esc(h.photography.text)}</p>
    <div class="photos-grid">
      ${h.photography.images.map((id) => img(root, id, { sizes: '(max-width: 809px) 100vw, 50vw' })).join('\n      ')}
    </div>
    <div class="center">${button(L.behancePhoto, 'View More', { ext: true })}</div>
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
  write('404.html', page({ root, title: 'Page not found - SAMAN NOORAIE', description: '', og: site.og, canonical: '/404', body, cls: 'nf' }));
}

// sitemap.xml and robots.txt, same pages as the Framer sitemap.
{
  const urls = ['/', '/more/', ...works.map((w) => `/works/${w.slug}`)];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${site.url}${u.replace(/\(/g, '%28').replace(/\)/g, '%29')}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /v2/\n\nSitemap: ${site.url}/sitemap.xml\n`);
}
