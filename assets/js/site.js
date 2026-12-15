// The only script on the site: eight small behaviours.
(() => {
  // 1. Flowers that grow in when they scroll into view.
  const grow = document.querySelectorAll('.reveal-flower');
  if (grow.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -15% 0px' });
    grow.forEach((el) => io.observe(el));
  } else grow.forEach((el) => el.classList.add('in'));

  // 2. Contact form: sent to the inbox through Web3Forms (no page change).
  //    Without JavaScript the form still posts normally and Web3Forms returns here.
  const say = (form, text, ok) => {
    let note = form.querySelector('.form-note');
    if (!note) { note = document.createElement('p'); note.className = 'form-note'; note.setAttribute('role', 'status'); form.append(note); }
    note.textContent = text; note.classList.toggle('form-error', !ok);
  };
  document.querySelectorAll('form[data-ajax]').forEach((form) => {
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const btn = form.querySelector('.send');
      const label = btn.dataset.label || (btn.dataset.label = btn.textContent);
      btn.disabled = true; btn.classList.remove('is-sent'); btn.classList.add('is-sending'); btn.textContent = 'Sending'; say(form, '', true);
      try {
        const data = new FormData(form);
        const pack = data.get('package');
        data.set('subject', pack && pack !== 'Something else' ? `${pack} - new request from ${data.get('name')}` : `New message from ${data.get('name')} - samannooraie.com`);
        const res = await fetch(form.dataset.ajax, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || out.success !== true) throw new Error(out.message || res.status);
        form.reset();
        btn.classList.add('is-sent'); btn.textContent = 'Sent ✓';
        say(form, 'Thank you! Your message has been sent. I usually reply within 24 hours.', true);
        setTimeout(() => { btn.classList.remove('is-sent'); btn.textContent = label; btn.disabled = false; }, 5000);
      } catch {
        btn.textContent = label; btn.disabled = false;
        say(form, 'Sorry, the message could not be sent. Please try again in a minute, or message me on LinkedIn.', false);
      } finally { btn.classList.remove('is-sending'); }
    });
  });
  if (location.search.includes('sent=1')) {
    const form = document.querySelector('form[data-ajax]');
    if (form) say(form, 'Thank you! Your message has been sent.', true);
  }

  // 3. Menu: mark the section in view (home page only).
  const marks = [...document.querySelectorAll('.nav-links a[data-section]')];
  const secs = marks.map((a) => document.getElementById(a.dataset.section)).filter(Boolean);
  if (secs.length && 'IntersectionObserver' in window) {
    const seen = new Map();
    const pick = () => {
      let best = null, area = 0;
      for (const [id, r] of seen) if (r > area) { area = r; best = id; }
      marks.forEach((a) => a.classList.toggle('is-active', a.dataset.section === best));
    };
    const io2 = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target.id, e.isIntersecting ? e.intersectionRect.height : 0);
      pick();
    }, { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
    secs.forEach((el) => io2.observe(el));
  }

  // 4. Project pictures open full screen; arrows and Escape work.
  const pics = [...document.querySelectorAll('.gallery .media img')];
  if (pics.length) {
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Image viewer');
    box.innerHTML = '<img alt=""><button class="lb-close" type="button" aria-label="Close">×</button><button class="lb-prev" type="button" aria-label="Previous image">‹</button><button class="lb-next" type="button" aria-label="Next image">›</button>';
    document.body.append(box);
    const big = box.querySelector('img');
    let at = 0, back = null;
    const largest = (im) => { const set = (im.getAttribute('srcset') || '').split(',').map((s) => s.trim().split(/\s+/)); return set.length && set[0][0] ? set[set.length - 1][0] : im.currentSrc || im.src; };
    const show = (i) => { at = (i + pics.length) % pics.length; big.src = largest(pics[at]); big.alt = pics[at].alt; };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Move the large image so it sits exactly over the picture on the page (for growing out of it and back).
    const from = (im) => { const a = im.getBoundingClientRect(), b = big.getBoundingClientRect(); return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})`; };
    const open = (i) => {
      back = document.activeElement;
      at = i; big.src = pics[i].currentSrc || pics[i].src; big.alt = pics[i].alt;
      box.classList.add('open'); document.documentElement.style.overflow = 'hidden';
      const hi = largest(pics[i]); if (hi !== big.src) { const pre = new Image(); pre.onload = () => { if (at === i) big.src = hi; }; pre.src = hi; }
      if (!calm) requestAnimationFrame(() => big.animate([{ transform: from(pics[i]) }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }));
      box.querySelector('.lb-close').focus();
    };
    const close = () => {
      const done = () => { box.classList.remove('open'); document.documentElement.style.overflow = ''; if (back) back.focus(); };
      if (calm) return done();
      const r = pics[at].getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return done();
      big.animate([{ transform: 'none' }, { transform: from(pics[at]) }], { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }).onfinish = done;
      box.classList.add('closing'); setTimeout(() => box.classList.remove('closing'), 400);
    };
    pics.forEach((im, i) => {
      im.tabIndex = 0;
      im.setAttribute('role', 'button');
      im.setAttribute('aria-label', 'Open image ' + (i + 1) + ' full screen');
      im.addEventListener('click', () => open(i));
      im.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    box.querySelector('.lb-close').onclick = close;
    box.querySelector('.lb-prev').onclick = () => show(at - 1);
    box.querySelector('.lb-next').onclick = () => show(at + 1);
    box.addEventListener('click', (e) => { if (e.target === box || e.target === big) close(); });
    document.addEventListener('keydown', (e) => {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(at - 1);
      else if (e.key === 'ArrowRight') show(at + 1);
    });
  }

  // 5. Content below the first screen rises in once as it scrolls into view.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still && 'IntersectionObserver' in window) {
    const groups = ['.works-head > *', '.works-grid .work', '.more-work-title', '.reviews .h2', '.review', '.profile-photo', '.profile-text > *', '.services .h2', '.services-list li', '.experience .h2', '.exp-list li', '.beyond .h2', '.beyond-card', '.contact-side > *', '.contact-form', '.wp-intro > *', '.wp-case .h2', '.wp-case-text', '.wp-next-band'];
    const io3 = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io3.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    for (const sel of groups) {
      document.querySelectorAll(sel).forEach((el, i) => {
        if (el.getBoundingClientRect().top < innerHeight) return; // already on screen: leave it be
        el.classList.add('rise');
        el.style.setProperty('--d', String(i % 6));
        io3.observe(el);
      });
    }
  }

  // 6. More work: a red line runs under each row once; on a mouse, the cover follows the pointer.
  const more = document.querySelector('.more-work');
  if (more) {
    more.querySelectorAll('a').forEach((a, i) => a.style.setProperty('--n', String(i)));
    if (!still && 'IntersectionObserver' in window) {
      const io4 = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { more.classList.add('swept'); io4.disconnect(); }
      }, { rootMargin: '0px 0px -25% 0px' });
      io4.observe(more.querySelector('ul'));
    }
    const box = more.querySelector('.mw-preview');
    if (box && !still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const pics = [...box.querySelectorAll('[data-preview]')];
      let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
      const step = () => {
        x += (tx - x) * 0.18; y += (ty - y) * 0.18;
        box.style.transform = `translate(${x}px, ${y}px)`;
        raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
      };
      more.querySelectorAll('a[data-preview]').forEach((a) => {
        a.addEventListener('mouseenter', () => {
          pics.forEach((p) => p.classList.toggle('on', p.dataset.preview === a.dataset.preview));
          box.classList.add('on');
        });
        a.addEventListener('mouseleave', () => box.classList.remove('on'));
      });
      more.addEventListener('mousemove', (e) => {
        const r = more.getBoundingClientRect();
        tx = e.clientX - r.left + 24; ty = e.clientY - r.top - box.offsetHeight / 2;
        if (!box.classList.contains('on')) { x = tx; y = ty; }
        if (!raf) raf = requestAnimationFrame(step);
      });
    }
  }

  // 7. Header steps aside while reading down, returns on the way up; project pages show reading progress.
  const nav = document.querySelector('.nav');
  const bar = document.querySelector('body.work') ? document.body.appendChild(Object.assign(document.createElement('div'), { className: 'read-progress' })) : null;
  if (bar) bar.setAttribute('aria-hidden', 'true');
  let lastY = scrollY, ticking = false;
  const onScroll = () => {
    const y = scrollY;
    if (nav && !nav.contains(document.activeElement)) {
      if (y > 240 && y > lastY + 6) nav.classList.add('away');
      else if (y < lastY - 6 || y < 240) nav.classList.remove('away');
    }
    if (bar) { const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`; }
    lastY = y; ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  if (nav) nav.addEventListener('focusin', () => nav.classList.remove('away'));

  // 8. Packs: "Get a price" picks the pack in the contact form. Each one's picture comes alive under the mouse, or when it is in view on a touch screen.
  const offer = document.querySelector('.offer');
  if (offer) {
    offer.querySelectorAll('.pack-go').forEach((a) => a.addEventListener('click', () => {
      const pick = [...document.querySelectorAll('.field-pack input')].find((r) => r.value === a.dataset.pack);
      if (pick) pick.checked = true; // it also names the e-mail's subject
    }));
    const cards = [...offer.querySelectorAll('.pack')], chat = offer.querySelector('.a-chat');
    const q = chat.querySelector('.a-q span'), name = chat.querySelector('.a-a b'), note = chat.querySelector('.a-a span'), scenes = [...offer.querySelectorAll('.a-bg img')];
    const TALK = [
      ['Something cool, for a rainy night', 'Midnight', 'Iris, cold air and musk.'],
      ['A warm one for winter evenings', 'Ember', 'Blood orange and smoke.'],
      ['A gift for someone who loves gardens', 'Garden', 'Fig leaf, moss and rain.'],
    ];
    let at = 0, run = 0;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // A customer asks, the assistant thinks, the site answers with the right bottle. Goes on while the pack is active.
    const talk = async () => {
      const me = ++run, on = () => me === run;
      while (on()) {
        at = (at + 1) % TALK.length;
        const [ask, title, why] = TALK[at];
        chat.className = 'a-chat asking'; q.textContent = ''; await wait(350);
        for (let i = 1; i <= ask.length && on(); i++) { q.textContent = ask.slice(0, i); await wait(28); }
        if (!on()) break;
        chat.className = 'a-chat thinking'; await wait(1000); if (!on()) break;
        name.textContent = title; note.textContent = why; scenes.forEach((m, i) => m.classList.toggle('on', i === at)); chat.className = 'a-chat'; await wait(3000);
      }
      if (me === run || !offer.querySelector('.pack-3.live')) settle();
    };
    const settle = () => { const [ask, title, why] = TALK[at]; q.textContent = ask; name.textContent = title; note.textContent = why; scenes.forEach((m, i) => m.classList.toggle('on', i === at)); chat.className = 'a-chat'; };
    const live = (card, yes) => {
      if (card.classList.contains('live') === yes) return;
      card.classList.toggle('live', yes);
      if (card.classList.contains('pack-3')) { if (yes) talk(); else { run++; settle(); } }
    };
    if (!still) {
      if (matchMedia('(hover: hover)').matches) cards.forEach((c) => {
        c.addEventListener('pointerenter', () => live(c, true)); c.addEventListener('pointerleave', () => live(c, false));
        c.addEventListener('focusin', () => live(c, true)); c.addEventListener('focusout', () => live(c, false));
      });
      else if ('IntersectionObserver' in window) {
        const seen = new IntersectionObserver((es) => es.forEach((e) => live(e.target.closest('.pack'), e.isIntersecting)), { threshold: 0.7 });
        cards.forEach((c) => seen.observe(c.querySelector('.pack-show')));
      }
    }
  }
})();
