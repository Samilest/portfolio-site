// The only script on the site: four small behaviours.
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
      btn.disabled = true; say(form, 'Sending…', true);
      try {
        const data = new FormData(form);
        data.set('subject', `New message from ${data.get('name')} - samannooraie.com`);
        const res = await fetch(form.dataset.ajax, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || out.success !== true) throw new Error(out.message || res.status);
        form.reset();
        say(form, 'Thank you! Your message has been sent. I usually reply within 24 hours.', true);
      } catch {
        say(form, 'Sorry, the message could not be sent. Please try again in a minute, or message me on LinkedIn.', false);
      } finally { btn.disabled = false; }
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
    const open = (i) => { back = document.activeElement; show(i); box.classList.add('open'); document.documentElement.style.overflow = 'hidden'; box.querySelector('.lb-close').focus(); };
    const close = () => { box.classList.remove('open'); document.documentElement.style.overflow = ''; if (back) back.focus(); };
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
})();
