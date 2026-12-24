// StyloPlan: the short section on the home page and the story page (/styloplan/).
import { site, esc, header, contact, footer, page, roll } from './lib.mjs';

const APP = 'https://styloplan.com';
const pic = (root, name, wide, w, h, alt, sizes) => `<img src="${root}assets/img/${name}-${wide / 2}.webp" srcset="${root}assets/img/${name}-${wide / 2}.webp ${wide / 2}w, ${root}assets/img/${name}-${wide}.webp ${wide}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const HOUSE = 'The same floor plan as a 3D house: walls, windows, doors and garage';

const LAYERS = '<div class="sp-hold" aria-hidden="true"></div>', FILM = `<canvas class="sp-film" role="img" aria-label="An architect’s floor plan turns into a branded picture, then its walls rise into a 3D house with lit windows"></canvas>${LAYERS}`;
const poster = (root) => `<div class="sp-poster">${pic(root, 'sp-still-day', 2560, 2560, 1382, HOUSE, '(max-width: 809px) 100vw, 1360px')}</div>`;

// Home page: one screen that plays by itself.
export const styloplanSection = (root) => `<section class="sp sp-brief" id="styloplan" aria-label="StyloPlan, my own product">
  <div class="sp-stage">
    ${FILM}
    <div class="sp-say"><h2><span>Can you picture living here?</span> <span>Now you can.</span></h2>
      <p>StyloPlan turns an architect’s drawing into a picture buyers can read, then into a 3D home. It is my own product: I designed it and built it with AI.</p>
      <div class="sp-go"><a href="${root}styloplan/">See how I built it →</a><a href="${APP}" target="_blank" rel="noopener">Open StyloPlan ↗</a></div></div>
    ${poster(root)}
    <p class="sp-hint" aria-hidden="true">Drag to turn the house</p>
  </div>
</section>`;

// Story page: the whole change, played by scrolling.
const sceneSection = (root) => `<section class="sp" aria-label="From drawing to 3D home">
  <div class="sp-stage">
    ${FILM}
    <div class="sp-step top on"><h2>Can you picture living here?</h2><p>Many new homes are sold from a drawing like this one. It is correct, and hard to read.</p></div>
    ${poster(root)}
    <div class="sp-step"><h3>Same plan, made to be read.</h3><p>AI reads the drawing. A person checks every room and every size. Then code draws it in the builder’s own brand.</p></div>
    <div class="sp-step"><h3>Then the walls go up.</h3><p>The same drawing becomes a 3D home that buyers can explore on their phone.</p></div>
    <div class="sp-step last"><h3>Now you can.</h3><p>One drawing, made into something a buyer can feel. Below is how I got there.</p><div class="sp-go"><a href="${APP}" target="_blank" rel="noopener">Open StyloPlan ↗</a></div></div>
    <p class="sp-hint" aria-hidden="true">Drag to turn the house</p>
  </div>
</section>`;

// Case study: how the product was made, step by step, and who did what in each step.
// Every date, number and event here comes from the product's own plan and change history.
const chip = (label, href) => `<a class="chip" href="${href}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${roll(label)}</a>`;
const STEPS = [
  ['I tried it by hand first', 'Before any code, I put real floor plans through image AI about fifteen times. The pictures were beautiful. But rooms went missing, stairs turned around and sizes changed. One bathroom disappeared three times in a row.',
    'Ran the tests and wrote down every mistake.', 'Drew the plans, and showed me where it cannot be trusted.'],
  ['I wrote the plan before the product', 'One document said who it is for, what it must never do, what to leave out, and what to build first. It is still the first thing AI reads when we start work.',
    'Set the rules. Number one: AI never writes a room size.', 'Reads them before it starts any work.'],
  ['We built the safe part first', 'First came the part with no AI in it: names, sizes, logo and page formats. Then reading a plan, the review screen, and the finished picture. Each step had to work before the next one started.',
    'Tried every step myself and said yes or no.', 'Wrote the code, one step at a time.'],
  ['I designed every screen around one job', 'Each main screen started with a short brief: what it is for, how it should feel, and what must not change. The brand moved too. It began as Plan Restyler, in green. It opened as StyloPlan, in ink and gold.',
    'Wrote the direction, and chose by eye on real screens.', 'Made versions to compare, fast.'],
  ['I pointed at what was wrong', 'I used it like a customer would: upload a plan, take a screenshot, mark what looks wrong, say it in plain words. One rule made the difference: do not fix this one plan, find the cause, so every plan gets better.',
    'Found the problems that people would see.', 'Measured, explained the cause, and fixed it.'],
  ['Every fix had to prove itself', 'AI can sound sure and still be wrong. So a fix counts only after it is tested again on the plans that already worked. Ideas that failed went back out, even the good-looking ones.',
    'Asked for proof, and made the last call.', 'Ran the checks, and said what it had not checked.'],
  ['Then I opened the doors', 'Accounts, payments, security, legal pages and a website of its own. StyloPlan opened on 22 November 2026, four months after the first line of code. Every change is saved with the reason for it, close to 1,500 so far.',
    'Kept passwords, payments and publishing in my own hands.', 'Prepared everything up to that button.'],
];
// The picture on each sheet. All of them are our own plans, screens and drawings.
const ring = (d, i = 0) => `<path class="cs-ring" pathLength="1" style="--i:${i}" d="${d}"/>`;
const door = (x, y) => `<path class="cs-ln" d="M${x} ${y}h118v12h-118z"/><path class="cs-ln" d="M${x + 118} ${y + 6}a124 124 0 0 1-118 124"/>`;
const doorway = (two) => `<svg viewBox="0 0 360 540" aria-hidden="true"><rect width="360" height="540" fill="#d6cec3"/><path d="M0 60h360M0 170h360M0 280h360M0 390h360M0 500h360M60 0v540M230 0v540M340 0v540" stroke="#bdb4a7" fill="none"/>
        <path d="M116 0h34v190h-34zM116 330h34v210h-34z" fill="#2b2a27"/>${door(150, 194)}${two ? `<g transform="translate(300 520) rotate(180)">${door(150, 194)}</g>${ring('M133 156C225 128 304 176 298 262S196 384 96 352S-14 236 40 186S170 140 214 160')}` : ''}</svg>`;
const SHOWS = [
  (root) => `<div class="cs-art cs-lost"><img src="${root}assets/img/cs-lost.webp" width="1600" height="1200" alt="A floor plan drawn by AI. A bathroom is missing and a size is wrong, both circled in red." loading="lazy" decoding="async">
      <b class="cs-size">BEDROOM 3<i>12'-0" x 41'-0"</i></b>
      <svg viewBox="0 0 1600 1200" aria-hidden="true">${ring('M700 420C840 330 1090 380 1100 540S900 740 720 690S600 480 780 400')}${ring('M90 310C160 230 440 230 450 320S270 430 140 400S50 310 190 256', 1)}</svg>
      <span class="cs-say" style="left:70%;top:36%;--i:0">There was a bathroom here</span><span class="cs-say" style="left:5%;top:37.5%;--i:1">The drawing says 14'-0"</span></div>
      <figcaption>The kind of mistakes I kept finding, shown again on my own plan</figcaption>`,
  () => `<div class="cs-art cs-doc" aria-hidden="true"><div class="cs-page cs-back"></div><div class="cs-page"><b>The plan</b>
      <h4>Never</h4><ul><li>Let AI write a name or a size</li><li>Calculate a size. Copy it from the drawing</li><li>Crop a plan to fit a page</li><li>Say “guaranteed”. Say “verified”</li></ul>
      <h4>Build in this order</h4><ol><li>Names, sizes and logo</li><li>Reading a plan</li><li>The review screen</li><li>The finished picture</li><li>Projects and brands</li><li>Payments</li></ol></div></div>`,
  (root) => `<div class="cs-art cs-layers" role="img" aria-label="Three layers lifted apart: the picture, the names and sizes, and the logo"><div class="cs-iso">
        <div class="cs-l1"><img src="${root}assets/img/cs-plan.webp" width="1600" height="1017" alt="" loading="lazy" decoding="async"></div>
        <div class="cs-l2">${[['MASTER BEDROOM', 10, 20], ['BEDROOM 3', 9, 52], ['BEDROOM 1', 26, 78], ['OPEN LIVING', 47, 44], ['KITCHEN', 77, 42], ['GARAGE', 85, 74], ['COVERED PORCH', 51, 88]].map(([t, x, y]) => `<i style="left:${x}%;top:${y}%">${t}</i>`).join('')}</div>
        <div class="cs-l3"><i>YOUR BRAND</i><i>4 BED&ensp;3 BATH</i></div></div>
      <span class="cs-tag" style="--i:2">Your logo, by code</span><span class="cs-tag" style="--i:1">Names and sizes, by code</span><span class="cs-tag" style="--i:0">The picture</span></div>`,
  (root) => `<div class="cs-art cs-then"><figure><img src="${root}assets/img/sp-review-first.webp" width="910" height="540" alt="An early design of the review screen: a list of rooms beside a simple plan with numbered pins" loading="lazy" decoding="async"><figcaption>First design, as Plan Restyler</figcaption></figure>
      <figure>${pic(root, 'sp-review', 2140, 2140, 1205, 'The review screen at launch, with a real floor plan and its rooms checked one by one', '(max-width: 1100px) 90vw, 45vw')}<figcaption>The same screen when StyloPlan opened</figcaption></figure></div>`,
  () => `<div class="cs-art cs-fix" role="img" aria-label="Before: two doors drawn on top of each other, circled in red. After: one door."><div>${doorway(true)}<span class="cs-say" style="--i:0">Two doors on top of each other</span></div><div>${doorway(false)}<span class="cs-ok">After the fix</span></div></div>
      <figcaption>One of the things I marked, redrawn</figcaption>`,
  (root) => `<div class="cs-art cs-homes"><img src="${root}assets/img/cs-homes.webp" width="1800" height="1350" alt="Twelve different floor plans, each with a tick" loading="lazy" decoding="async">
      <svg viewBox="0 0 1800 1350" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<g class="cs-tick" style="--i:${i}" transform="translate(${(i % 4) * 450 + 398} ${Math.floor(i / 4) * 450 + 52})"><circle r="30"/><path d="M-13 1l9 10 17-21"/></g>`).join('')}</svg></div>
      <figcaption>Sample homes, drawn to try StyloPlan on</figcaption>`,
  (root) => `<div class="cs-art cs-night"><img src="${root}assets/img/cs-night.webp" width="2000" height="1440" alt="The floor plan as a 3D house at night, with light in every window" loading="lazy" decoding="async"></div>`,
];
const caseStudy = (root) => `<section class="st st-paper st-case" id="case-study" aria-labelledby="cs-h"><div class="st-in">
    <div class="st-casehead"><h2 id="cs-h">Case study: how I built it with AI</h2>
      <p>I am a designer, not a programmer. AI wrote the code. My work was to decide what to build, see what was wrong, and know when it was good enough.</p></div>
    <ol class="cs-set">${STEPS.map(([h, p, me, ai], i) => `
      <li class="cs-sheet cs-${i + 1}" style="--n:${i}"><div class="cs-text"><span class="cs-no" aria-hidden="true">${i + 1}</span><div><h3>${h}</h3><p>${p}</p></div></div>
      <figure class="cs-show">${SHOWS[i](root)}</figure>
      <dl class="cs-block"><div><dt>Me</dt><dd>${me}</dd></div><div><dt>AI</dt><dd>${ai}</dd></div><div aria-hidden="true"><dt>Sheet</dt><dd>${i + 1} of ${STEPS.length}</dd></div></dl></li>`).join('')}
    </ol>
    <p class="st-learned">What I learned: AI made the building fast. Knowing what to build, and when to say no, was still the work.</p>
  </div></section>`;

export function buildStyloplan(intro) {
  const root = '../';
  const body = `${header(root)}
<main id="main" class="story">
  <section class="st st-paper st-hero"><div class="st-in">
    <h1>StyloPlan</h1>
    <div class="st-top">
      <div><p class="st-lede">Home builders sell houses that do not exist yet, often from a technical drawing few buyers can read. I made a product that turns that drawing into a branded picture and a 3D home.</p>
      <div class="wp-links">${chip('Case Study', '#case-study')}${chip('Open StyloPlan', APP)}</div></div>
      <dl class="st-facts">
        <div><dt>My part</dt><dd>Everything: idea, name, brand, app design, website</dd></div>
        <div><dt>Code</dt><dd>Written with AI, directed and tested by me</dd></div>
        <div><dt>Time</dt><dd>Four months from the first line of code to opening day</dd></div>
        <div><dt>See it</dt><dd><a href="${APP}" target="_blank" rel="noopener">styloplan.com ↗</a></dd></div>
      </dl>
    </div>
  </div></section>

  ${sceneSection(root)}

  <section class="st st-ink"><div class="st-in st-split">
    <div><h2>AI draws beautifully. It also makes things up.</h2>
      <p>Ask an image AI for a floor plan and it looks right at first glance. Then you find a wall that was never there, or a room size that changed.</p>
      <p>A builder cannot sell a home with a wrong number on it. So the real design problem was not the picture. It was trust.</p></div>
    <figure class="st-shot">${pic(root, 'sp-review', 2140, 2140, 1205, 'StyloPlan’s review screen: every room name and size on the plan, ready to be checked and corrected', '(max-width: 1100px) 100vw, 66vw')}<figcaption>The review screen. Nothing goes further until a person has confirmed it.</figcaption></figure>
  </div></section>

  <section class="st st-gold"><div class="st-in">
    <h2>So I gave everyone the job they are good at.</h2>
    <div class="st-who">
      <div><h3>AI reads</h3><p>It finds the walls, the rooms and the sizes printed on the plan. Minutes of work, not hours.</p></div>
      <div><h3>A person confirms</h3><p>The builder checks every room and every size, and fixes what is wrong. Sizes are copied from the plan, never guessed.</p></div>
      <div><h3>Code draws</h3><p>Names, sizes and logo are placed by code, not by AI. What was confirmed is what gets printed.</p></div>
    </div>
  </div></section>

  <section class="st st-paper"><div class="st-in">
    <div class="st-brandhead"><h2>A brand that builders take seriously.</h2>
      <p>Most AI tools look like AI tools. This one had to sit next to an architect’s drawing, so it uses ink, paper and one gold.</p></div>
    <div class="st-brand">
      <div class="bt-name">StyloPlan</div>
      <div class="bt-mark">SP</div>
      <div class="bt-type"><b>Aa</b><span>Archivo, for headlines and numbers</span></div>
      <div class="bt-line"><p>The floor plan you can stand behind.</p></div>
      <div class="bt-col"><i style="background:#d1b678">Gold</i><i style="background:#211e19;color:#fff">Ink</i><i style="background:#f2f0ea">Paper</i></div>
    </div>
  </div></section>

  <section class="st st-app"><div class="st-in">
    <div class="st-split">
      <div><h2>One plan in. A full set out.</h2>
        <p>Light and dark pictures in the builder’s colours, sized for a listing, a brochure or a post.</p></div>
      <figure class="st-shot">${pic(root, 'sp-studio', 2160, 2160, 1560, 'StyloPlan’s studio: a finished dark floor plan with the builder’s logo, bed and bath count, and export options', '(max-width: 1100px) 100vw, 66vw')}</figure>
    </div>
    <div class="st-split st-flip">
      <div class="st-3d"><img src="${root}assets/img/sp-app3d-1200.webp" width="1200" height="784" alt="A 3D floor of a home with stairs, kitchen, garage and porch, made by StyloPlan" loading="lazy" decoding="async"></div>
      <div><h2>And a home to walk around in.</h2>
        <p>Buyers turn it, zoom in and tap a room, on a phone, with nothing to install. The builder puts it on their own website.</p></div>
    </div>
  </div></section>

  ${caseStudy(root)}

  <section class="st st-cta"><div class="st-in">
    <h2>Have an idea that needs all of this?</h2>
    <p>Name, brand, website, and an AI product that works. That is what I made for myself, and what I can make for you.</p>
    <a class="st-btn" href="#contact">Tell me about it</a><a class="st-btn" href="${root}#websites">See the packs</a>
  </div></section>
  ${contact(root, intro)}
</main>
${footer(root)}`;
  return page({ root, title: 'StyloPlan: how I designed and built an AI product - SAMAN NOORAIE', description: 'How I took StyloPlan from an idea to a working AI product: the problem, the brand, the app and the 3D view.', og: 'assets/img/og-styloplan.jpg', canonical: '/styloplan/', body, cls: 'styloplan', css: ['styloplan.css'], js: ['styloplan.js', 'case-study.js'] });
}
