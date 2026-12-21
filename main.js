// Menu mobile
const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
if (burger && menu) {
  const links = [...menu.querySelectorAll('a')];
  const toggle = (open) => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
    links.forEach((a, i) => { a.style.transitionDelay = open ? Math.min(i * 60, 400) + 'ms' : '0ms'; });
  };
  burger.addEventListener('click', () => toggle(burger.getAttribute('aria-expanded') !== 'true'));
  links.forEach(a => a.addEventListener('click', () => toggle(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
}

// Apparition des sections
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// Phrase qui s'allume mot par mot
document.querySelectorAll('[data-reveal]').forEach(p => {
  const walk = (node) => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t.trim()) { frag.append(t); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.append(s);
        });
        n.replaceWith(frag);
      } else walk(n);
    });
  };
  walk(p);
  const words = [...p.querySelectorAll('.w')];
  let ticking = false;
  const update = () => {
    const line = window.innerHeight * 0.62;
    words.forEach(w => w.classList.toggle('on', w.getBoundingClientRect().top < line));
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
});

// Aperçu du mini-bilan sur l'accueil
document.querySelectorAll('[data-teaser] .opt').forEach(b => b.addEventListener('click', () => {
  b.parentElement.querySelectorAll('.opt').forEach(o => o.setAttribute('aria-pressed', o === b));
}));
