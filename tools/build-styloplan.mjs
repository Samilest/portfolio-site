// StyloPlan: the short section on the home page and the story page (/styloplan/).
import { site, esc, header, contact, footer, page } from './lib.mjs';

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

export function buildStyloplan(intro) {
  const root = '../';
  const body = `${header(root)}
<main id="main" class="story">
  <section class="st st-paper st-hero"><div class="st-in">
    <h1>StyloPlan</h1>
    <div class="st-top">
      <p class="st-lede">Home builders sell houses that do not exist yet, often from a technical drawing few buyers can read. I made a product that turns that drawing into a branded picture and a 3D home.</p>
      <dl class="st-facts">
        <div><dt>My part</dt><dd>Everything: idea, name, brand, app design, website</dd></div>
        <div><dt>Code</dt><dd>Written with AI, directed and tested by me</dd></div>
        <div><dt>Time</dt><dd>Four months from the first line of code to today</dd></div>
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

  <section class="st st-cta"><div class="st-in">
    <h2>Have an idea that needs all of this?</h2>
    <p>Name, brand, website, and an AI product that works. That is what I made for myself, and what I can make for you.</p>
    <a class="st-btn" href="#contact">Tell me about it</a><a class="st-btn" href="${root}#websites">See the packs</a>
  </div></section>
  ${contact(root, intro)}
</main>
${footer(root)}`;
  return page({ root, title: 'StyloPlan: how I designed and built an AI product - SAMAN NOORAIE', description: 'How I took StyloPlan from an idea to a working AI product: the problem, the brand, the app and the 3D view.', og: 'assets/img/og-styloplan.jpg', canonical: '/styloplan/', body, cls: 'styloplan', css: ['styloplan.css'], js: ['styloplan.js'] });
}
