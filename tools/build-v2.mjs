// Design prototype ("v2"): the home page and the Canmur case study in the new
// direction, built from the same content files. Served at /v2/, unlinked, noindex.
// Usage: node tools/build-v2.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { esc, img, site, manifest } from './lib.mjs';

const home = JSON.parse(readFileSync('content/home.json'));
const works = JSON.parse(readFileSync('content/works.json'));
const palettes = JSON.parse(readFileSync('content/palettes.json'));
const L = site.links;
const idOf = (src) => new URL(src).pathname.split('/').pop();
const work = (slug) => JSON.parse(readFileSync(`content/works/${slug}.json`));
const infoOf = (j, key) => (j.project.info.find(([k]) => k === key) || [])[1] || '';
const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const paragraphs = (html) => decode(html.replace(/<\/p>\s*<p>/g, '\n\n')).split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
const firstSentence = (html) => { const t = paragraphs(html)[0] || ''; const m = t.match(/^.+?[.!?](\s|$)/); return (m ? m[0] : t).trim(); };

const write = (path, html) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, html); console.log('wrote', path); };

// Six projects carry the page; the rest sit in a short list underneath.
const FEATURED = ['canmur', 'g-a-robot', 'g-a-robot-(mobile-app)', 'melkinvest', 'knowingly', 'art-droid'];
const BUILT = new Set(['canmur']); // case studies that exist in the prototype
const caseHref = (root, slug) => BUILT.has(slug) ? `${root}v2/works/${slug}/` : `${root}works/${slug}/case-study/`;

// Three swatches, each cut in the shape of a bar from Saman's mark.
const swatches = (slug, cls = '') => {
  const all = palettes[slug] || []; const cols = all.length > 3 ? [all[0], ...all.slice(-2)] : all;
  if (!cols.length) return '';
  return `<ul class="swatches ${cls}" aria-label="Colours sampled from the cover image">${cols.map((c, i) =>
    `<li style="--c:${c};--i:${i}"><button type="button" class="swatch" data-hex="${c}" aria-label="Copy ${c}"><span class="bar"></span><span class="hex">${c}</span></button></li>`).join('')}</ul>`;
};

const mark = (cls) => `<span class="${cls}" aria-hidden="true"><i></i><i></i><i></i></span>`;

const header = (root, here) => `<header class="top">
  <a class="brand" href="${root}v2/" aria-label="Saman Nooraie, home"><img src="${root}assets/img/v2-logo-ink.png" width="1355" height="708" alt=""></a>
  <nav aria-label="Main">
    <a href="${root}v2/#work"${here === 'work' ? ' aria-current="page"' : ''}>Work</a>
    <a href="${root}v2/#about">About</a>
    <a href="${root}v2/#contact">Contact</a>
    <a href="${esc(L.resume)}" target="_blank" rel="noopener">Résumé</a>
  </nav>
  <p class="status"><span class="dot" aria-hidden="true"></span>${esc(home.hero.availability)}</p>
</header>`;

const contact = (root) => `<section class="contact" id="contact" aria-labelledby="contact-h">
  <div class="contact-head">
    <p class="label">Contact</p>
    <h2 id="contact-h">Have a project or a role in mind?</h2>
    <p class="lede">Tell me what you are building. I reply within 24 hours, from Vancouver (Pacific time).</p>
    <p class="direct"><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    <ul class="socials">
      <li><a href="${esc(L.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li>
      <li><a href="${esc(L.behance)}" target="_blank" rel="noopener">Behance</a></li>
      <li><a href="${esc(L.instagram)}" target="_blank" rel="noopener">Instagram</a></li>
    </ul>
  </div>
  <form class="v2-form" action="https://api.web3forms.com/submit" method="POST" data-ajax="https://api.web3forms.com/submit" data-email="${esc(site.email)}">
    <input type="hidden" name="access_key" value="${esc(site.form.accessKey)}">
    <input type="hidden" name="from_name" value="${esc(site.form.fromName)}">
    <input type="hidden" name="subject" value="New message from samannooraie.com">
    <input type="hidden" name="redirect" value="${esc(site.url)}/v2/?sent=1#contact">
    <input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label><span class="label">Name</span><input name="name" type="text" autocomplete="name" required></label>
    <label><span class="label">Email</span><input name="email" type="email" autocomplete="email" required></label>
    <label class="wide"><span class="label">Message</span><textarea name="message" rows="5" required></textarea></label>
    <button class="btn btn-primary send" type="submit">Send message</button>
  </form>
</section>`;

const footer = (root) => `<footer class="foot">
  <div class="spec">
    <p class="label">This site</p>
    <ul class="site-swatches" aria-label="This site's colours">
      <li style="--c:#EDEDE9"><span></span>Paper #EDEDE9</li>
      <li style="--c:#141414"><span></span>Ink #141414</li>
      <li style="--c:#BC1F2E"><span></span>Signal red #BC1F2E</li>
    </ul>
    <p class="type-spec">General Sans · Inter · JetBrains Mono</p>
  </div>
  <p class="copy">© ${new Date().getFullYear()} Saman Nooraie</p>
</footer>`;

const page = ({ root, title, description, body, canonical }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${site.url}${canonical}">
<meta name="theme-color" content="#EDEDE9">
<link rel="icon" href="${root}assets/img/${site.icons.light}">
<link rel="preload" href="${root}assets/fonts/general-sans-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${root}assets/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/base.css">
<link rel="stylesheet" href="${root}assets/css/v2.css">
<script src="${root}assets/js/v2.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${body}
</body>
</html>
`;

// ---------- Home ----------
{
  const root = '../';
  const years = FEATURED.map((s) => +infoOf(work(s), 'Year')).filter(Boolean);
  const projectRow = (slug, n) => {
    const j = work(slug), w = works.find((x) => x.slug === slug);
    return `<article class="project${n % 2 ? ' flip' : ''}">
      <a class="project-media" href="${caseHref(root, slug)}" tabindex="-1" aria-hidden="true">${img(root, w.cover, { sizes: '(min-width: 900px) 62vw, 100vw' })}</a>
      <div class="project-meta">
        <p class="label">${esc(infoOf(j, 'Year'))} · ${esc(w.category)}</p>
        <h3><a href="${caseHref(root, slug)}">${esc(w.title)}</a></h3>
        <p class="project-line">${esc(firstSentence(j.project.description))}</p>
        ${swatches(slug)}
        <a class="more" href="${caseHref(root, slug)}">Read the case study<span aria-hidden="true">→</span></a>
      </div>
    </article>`;
  };
  const rest = works.filter((w) => !FEATURED.includes(w.slug));
  const body = `${header(root, 'home')}
<main id="main">
  <section class="hero" aria-labelledby="hero-h">
    <dl class="hero-spec">
      <div><dt class="label">Name</dt><dd>Saman Nooraie</dd></div>
      <div><dt class="label">Practice</dt><dd>${esc(home.hero.role)}</dd></div>
      <div><dt class="label">Based in</dt><dd>Vancouver, Canada</dd></div>
      <div><dt class="label">Experience</dt><dd>15+ years</dd></div>
    </dl>
    <h1 id="hero-h">Brand identity and interface design for startups getting ready to launch.</h1>
    ${mark('hero-mark')}
    <div class="hero-actions">
      <a class="btn btn-primary" href="#contact">Start a project</a>
      <a class="btn btn-quiet" href="#work">See the work</a>
    </div>
  </section>

  <section class="work" id="work" aria-labelledby="work-h">
    <div class="section-head">
      <h2 id="work-h">Selected work</h2>
      <p class="label">${FEATURED.length} projects · ${Math.min(...years)}–${Math.max(...years)}</p>
    </div>
    ${FEATURED.map(projectRow).join('\n    ')}
    <div class="also">
      <p class="label">Also</p>
      <ul>${rest.map((w) => { const j = work(w.slug); return `<li><a href="${root}works/${w.slug}/"><span class="also-title">${esc(w.title)}</span><span class="label">${esc(w.category)}</span><span class="label">${esc(infoOf(j, 'Year'))}</span></a></li>`; }).join('')}</ul>
    </div>
  </section>

  <section class="process" aria-labelledby="process-h">
    <div class="section-head"><h2 id="process-h">How a project runs</h2><p class="label">Four stages</p></div>
    <ol>
      <li><span class="step label">01</span><h3>Brief and moodboards</h3><p>We agree on what the brand has to say and who it says it to, then collect references until the direction is shared.</p></li>
      <li><span class="step label">02</span><h3>Sketches</h3><p>Ideas start on paper: rough marks that test the concept before anything is polished.</p></li>
      <li><span class="step label">03</span><h3>Iterations</h3><p>Rounds of feedback with the founder narrow the sketches down to one mark and one type direction.</p></li>
      <li><span class="step label">04</span><h3>System and applications</h3><p>Logo, colour and typography become rules, then stationery, product screens, packaging and motion.</p></li>
    </ol>
  </section>

  <section class="clients" aria-labelledby="clients-h">
    <div class="section-head"><h2 id="clients-h">What clients say</h2></div>
    <div class="quotes">
    ${home.reviews.map((r) => `<figure>
      <blockquote><p>${esc(r.text)}</p></blockquote>
      <figcaption><span>${esc(r.by)}</span><a class="label" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.company)}</a></figcaption>
    </figure>`).join('\n    ')}
    </div>
  </section>

  <section class="about" id="about" aria-labelledby="about-h">
    <div class="about-photo">${img(root, home.profile.photo, { alt: 'Saman Nooraie', sizes: '(min-width: 900px) 30vw, 100vw' })}</div>
    <div class="about-text">
      <h2 id="about-h">About</h2>
      ${home.profile.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('\n      ')}
      <table class="cv">
        <caption class="label">Experience</caption>
        <tbody>
        ${home.experience.map(([co, when, role]) => `<tr><th scope="row">${esc(co)}</th><td>${esc(role)}</td><td class="label">${esc(when)}</td></tr>`).join('\n        ')}
        </tbody>
      </table>
      <a class="btn btn-quiet" href="${esc(L.resume)}" target="_blank" rel="noopener">Download résumé (PDF)</a>
    </div>
  </section>

  ${contact(root)}
</main>
${footer(root)}`;
  write('v2/index.html', page({ root, title: 'Saman Nooraie: brand and visual designer (design preview)', description: home.hero.pitch, body, canonical: '/v2/' }));
}

// ---------- Canmur case study ----------
{
  const root = '../../../';
  const slug = 'canmur';
  const j = work(slug), w = works.find((x) => x.slug === slug);
  const cs = j.caseStudy;
  const i = FEATURED.indexOf(slug), next = works.find((x) => x.slug === FEATURED[(i + 1) % FEATURED.length]);
  const fig = (g) => {
    const id = idOf(g.src);
    if (g.type !== 'image' || !manifest.images[id]) return '';
    const wide = g.w / g.h > 1.2;
    return `<figure class="${wide ? 'wide' : 'tall'}">${img(root, id, { sizes: wide ? '(min-width: 900px) 92vw, 100vw' : '(min-width: 900px) 45vw, 100vw' })}</figure>`;
  };
  const body = `${header(root, 'work')}
<main id="main" class="case">
  <section class="case-head" aria-labelledby="case-h">
    <p class="label"><a href="${root}v2/#work">Work</a> / ${esc(w.category)}</p>
    <h1 id="case-h">${esc(w.title)}</h1>
    <p class="case-lede">${esc(firstSentence(j.project.description))}</p>
    <dl class="case-spec">
      ${cs.info.map(([k, v]) => `<div><dt class="label">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n      ')}
      <div><dt class="label">Palette</dt><dd>${swatches(slug, 'swatches-inline')}</dd></div>
      <div><dt class="label">Links</dt><dd class="links">${cs.links.filter((l) => l.href).map((l) => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')}</dd></div>
    </dl>
  </section>
  <figure class="case-cover">${img(root, w.cover, { alt: `${w.title} identity`, sizes: '100vw', eager: true })}</figure>
  <section class="story" aria-label="The story">
    <p class="label story-label">The story</p>
    <div class="story-text">${paragraphs(cs.description).map((p) => `<p>${esc(p)}</p>`).join('\n    ')}</div>
  </section>
  <section class="plates" aria-labelledby="process-plates">
    <h2 id="process-plates" class="label">Process</h2>
    <div class="plate-grid">${cs.gallery.map(fig).join('')}</div>
  </section>
  <section class="plates" aria-labelledby="apps-plates">
    <h2 id="apps-plates" class="label">Applications</h2>
    <div class="plate-grid">${j.project.gallery.slice(1).map(fig).join('')}</div>
  </section>
  <a class="next" href="${caseHref(root, next.slug)}"><span class="label">Next project</span><span class="next-title">${esc(next.title)}</span>${swatches(next.slug)}</a>
  ${contact(root)}
</main>
${footer(root)}`;
  write('v2/works/canmur/index.html', page({ root, title: `${w.title}: case study (design preview)`, description: firstSentence(j.project.description), body, canonical: '/v2/works/canmur/' }));
}
