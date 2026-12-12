// The only script on the site: two small behaviours.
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
        say(form, 'Sorry, the message could not be sent. Please e-mail me instead: ' + form.dataset.email, false);
      } finally { btn.disabled = false; }
    });
  });
  if (location.search.includes('sent=1')) {
    const form = document.querySelector('form[data-ajax]');
    if (form) say(form, 'Thank you! Your message has been sent.', true);
  }
})();
