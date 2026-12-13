// v2 design preview: three small behaviours.
(() => {
  // 1. Swatch bars rise when their project scrolls into view.
  const strips = document.querySelectorAll('.swatches');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px' });
    strips.forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top > innerHeight) { s.classList.add('reveal'); io.observe(s); }
    });
  }

  // 2. Click a swatch to copy its hex value.
  document.addEventListener('click', async (ev) => {
    const sw = ev.target.closest('.swatch');
    if (!sw) return;
    const hex = sw.dataset.hex, label = sw.querySelector('.hex');
    try { await navigator.clipboard.writeText(hex); label.textContent = 'Copied'; } catch { label.textContent = hex; }
    sw.classList.add('copied');
    setTimeout(() => { label.textContent = hex; sw.classList.remove('copied'); }, 1400);
  });

  // 3. Contact form, sent through Web3Forms without leaving the page.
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
        say(form, 'Message sent. I usually reply within 24 hours.', true);
      } catch {
        say(form, "The message could not be sent. Please try again in a minute, or message me on LinkedIn.", false);
      } finally { btn.disabled = false; }
    });
  });
  if (location.search.includes('sent=1')) {
    const form = document.querySelector('form[data-ajax]');
    if (form) say(form, 'Message sent. I usually reply within 24 hours.', true);
  }
})();
