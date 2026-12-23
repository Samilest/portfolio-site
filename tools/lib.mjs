// Shared pieces for the page builder: image tags from the asset manifest,
// the header, the animated-border button, the contact block and the footer.
import { readFileSync } from 'node:fs';

export const manifest = JSON.parse(readFileSync('assets/manifest.json'));
export const site = JSON.parse(readFileSync('content/site.json'));

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// <img> with a srcset of the local WebP copies. `sizes` says how wide it is shown.
export function img(root, id, { alt = '', sizes = '100vw', cls = '', eager = false, style = '' } = {}) {
  const m = manifest.images[id];
  if (!m) throw new Error(`image not in manifest: ${id}`);
  const a = [`alt="${esc(alt)}"`];
  if (cls) a.push(`class="${cls}"`);
  if (style) a.push(`style="${style}"`);
  a.push(eager ? 'fetchpriority="high"' : 'loading="lazy"', 'decoding="async"');
  if (m.raw) return `<img src="${root}assets/img/${m.file}" ${m.w ? `width="${m.w}" height="${m.h}" ` : ''}${a.join(' ')}>`;
  const set = m.widths.map((w) => `${root}assets/img/${m.base}-${w}.webp ${w}w`).join(', ');
  const mid = m.widths[Math.min(1, m.widths.length - 1)];
  return `<img src="${root}assets/img/${m.base}-${mid}.webp" srcset="${set}" sizes="${sizes}" width="${m.w}" height="${m.h}" ${a.join(' ')}>`;
}

export function video(root, src, { cls = '', poster = '' } = {}) {
  const file = manifest.videos[src];
  if (!file) throw new Error(`video not in manifest: ${src}`);
  return `<video class="${cls}" src="${root}assets/video/${file}"${poster ? ` poster="${poster}"` : ''} autoplay muted loop playsinline preload="metadata"></video>`;
}

// The site's button: a 2px border made of a conic gradient whose red arc sits
// at the top and swings to the bottom on hover, while the face turns red.
export const button = (href, label, { ext = false, quiet = false } = {}) =>
  `<a class="btn${quiet ? ' btn-quiet' : ''}" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="btn-face"><span>${esc(label)}</span></span></a>`;

// Text that rolls up to a second copy on hover (nav links and small buttons).
export const roll = (label) => `<span class="roll"><span>${esc(label)}</span><span aria-hidden="true">${esc(label)}</span></span>`;

export function header(root) {
  const L = site.links;
  return `<header class="nav">
  <a class="nav-logo" href="${root}" aria-label="Home">${img(root, site.logo, { alt: 'Logo', sizes: '80px', eager: true })}</a>
  <nav class="nav-links" aria-label="Main">
    <a href="${root}#works" data-section="works">${roll('Works')}</a>
    <a href="${root}#websites" data-section="websites">${roll('Packs')}</a>
    <a href="${root}#about" data-section="about">${roll('About')}</a>
    <a href="${root}#contact" data-section="contact">${roll('Contact')}</a>
    <a class="nav-resume" href="${esc(L.resume)}" target="_blank" rel="noopener">${roll('Resume ↗')}</a>
  </nav>
</header>`;
}

// intro: { desktop, tablet, phone } texts; `{email}` becomes the e-mail link.
export function contact(root, intro, { flower = false } = {}) {
  const t = (s) => esc(s);
  return `<section class="contact" id="contact">
  ${flower ? `<div class="flower flower-4 reveal-flower" aria-hidden="true">${img(root, site.flowers.four, { sizes: '55vw' })}</div>` : ''}
  <div class="contact-side">
    <h2 class="h2 contact-title">Let’s build<br>your brand</h2>
    <p class="body contact-intro">${t(intro.desktop)}</p>
    <p class="contact-social"><a href="${site.links.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a><a href="${site.links.behance}" target="_blank" rel="noopener">Behance ↗</a><a href="${site.links.instagram}" target="_blank" rel="noopener">Instagram ↗</a></p>
  </div>
  <form class="contact-form" action="https://api.web3forms.com/submit" method="POST" data-ajax="https://api.web3forms.com/submit">
    <input type="hidden" name="access_key" value="${esc(site.form.accessKey)}">
    <input type="hidden" name="from_name" value="${esc(site.form.fromName)}">
    <input type="hidden" name="subject" value="New message from samannooraie.com">
    <input type="hidden" name="redirect" value="${esc(site.url)}/?sent=1#contact">
    <input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
    <fieldset class="field field-wide field-pack"><legend>I’m interested in</legend><div>${['Website', 'Brand + Website', 'Brand + Website + AI', 'Something else'].map((v, i) => `<label><input type="radio" name="package" value="${v}"${i === 3 ? ' checked' : ''}><span>${v}</span></label>`).join('')}</div></fieldset>
    <label class="field"><span>Name</span><input name="name" type="text" placeholder="Your name" autocomplete="name" required></label>
    <label class="field"><span>Email</span><input name="email" type="email" placeholder="you@company.com" autocomplete="email" required></label>
    <label class="field field-wide"><span>Message</span><textarea name="message" placeholder="Tell me about the project, timeline and budget" required></textarea></label>
    <button class="send" type="submit">Send message</button>
  </form>
</section>`;
}

export function footer(root) {
  const L = site.links;
  return `<footer class="foot">
  <a class="foot-logo" href="${root}" aria-label="Home">${img(root, site.logo, { alt: 'Footer Logo', sizes: '60px' })}</a>
  <p class="body foot-copy">Copyright © ${new Date().getFullYear()} SAMAN NOORAIE</p>
  <p class="body foot-links"><a href="${L.behance}" target="_blank" rel="noopener">Behance</a><a href="${L.instagram}" target="_blank" rel="noopener">Instagram</a><a href="${L.linkedin}" target="_blank" rel="noopener">LinkedIn</a></p>
</footer>`;
}

export function page({ root, title, description, og, canonical, body, cls = '', css = [], js = [] }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${description ? `<meta name="description" content="${esc(description)}">\n` : ''}<link rel="canonical" href="${site.url}${canonical}">
<meta property="og:url" content="${site.url}${canonical}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
${description ? `<meta property="og:description" content="${esc(description)}">\n` : ''}<meta property="og:image" content="${site.url}/${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
${description ? `<meta name="twitter:description" content="${esc(description)}">\n` : ''}<meta name="twitter:image" content="${site.url}/${og}">
<meta name="theme-color" content="#0f0f0f">
<link rel="icon" href="${root}assets/img/${site.icons.light}" media="(prefers-color-scheme: light)">
<link rel="icon" href="${root}assets/img/${site.icons.dark}" media="(prefers-color-scheme: dark)">
<link rel="apple-touch-icon" href="${root}assets/img/${site.icons.touch}">
<link rel="preload" href="${root}assets/fonts/general-sans-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${root}assets/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/base.css">
<link rel="stylesheet" href="${root}assets/css/site.css">
${css.map((f) => `<link rel="stylesheet" href="${root}assets/css/${f}">\n`).join('')}<script src="${root}assets/js/site.js" defer></script>
${js.map((f) => `<script src="${root}assets/js/${f}" defer></script>\n`).join('')}${site.analytics ? `<!-- Cloudflare Web Analytics: page views only, no cookies. -->
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${site.analytics.token}"}'></script>
` : ''}</head>
<body class="${cls}">
${body}
</body>
</html>
`;
}
