// Case study: each sheet plays its marks once, when it comes into view.
(() => { const set = document.querySelector('.cs-set'); if (!set || !('IntersectionObserver' in window)) return;
  set.classList.add('cs-anim');
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.closest('.cs-sheet').classList.add('on'); io.unobserve(e.target); } }, { threshold: .45 });
  set.querySelectorAll('.cs-show').forEach((s) => io.observe(s)); })();
