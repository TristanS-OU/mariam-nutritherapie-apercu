// Menu mobile
const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
if (burger && menu) {
  const links = [...menu.querySelectorAll('a')];
  const toggle = (open) => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? burger.dataset.closeLabel : burger.dataset.openLabel);
    menu.classList.toggle('open', open);
    menu.inert = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggle(burger.getAttribute('aria-expanded') !== 'true'));
  links.forEach(a => a.addEventListener('click', () => toggle(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
}

// Onglets : flèches du clavier, dans le sens de lecture
function tablist(list, onPick) {
  const tabs = [...list.querySelectorAll('[role=tab]')], rtl = document.dir === 'rtl';
  const pick = (t, focus) => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
    onPick(t, tabs);
    if (focus) t.focus();
  };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const d = {ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1}[e.key];
      if (d) { e.preventDefault(); pick(tabs[(k + d + tabs.length) % tabs.length], true); }
    });
  });
}

// Exemples de résultats
const cases = document.querySelector('.case-tabs');
if (cases) tablist(cases, (t, tabs) => tabs.forEach(x => { document.getElementById(x.getAttribute('aria-controls')).hidden = x !== t; }));

// Boîte WhatsApp
document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.open).showModal()));
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

// Lien direct vers un inconfort (nutritherapie.html#sommeil) : ouvre la bonne réponse
const openHash = () => {
  const d = location.hash && document.getElementById(location.hash.slice(1));
  if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); }
};
window.addEventListener('hashchange', openHash); openHash();

// Avis : un à la fois
const av = document.querySelector('.avis');
if (av) {
  const f = [...av.querySelectorAll('[aria-live] figure')]; let k = 0;
  av.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { k = (k + +b.dataset.d + f.length) % f.length; f.forEach((x, n) => { x.hidden = n !== k; }); }));
}

// Mini-bilan de l'accueil : une question à la fois, puis bilan.html#r suivi des 12 réponses
const quiz = document.querySelector('.quiz');
if (quiz) {
  const Q = JSON.parse(quiz.querySelector('script').textContent), rep = [];
  const h = quiz.querySelector('h2,h3'), opts = [...quiz.querySelectorAll('li a')], prev = quiz.querySelector('.link');
  let bloque = false;
  const rendre = focus => {
    const n = rep.length;
    quiz.querySelector('.quiz-n').textContent = Q.count.replace('{}', n + 1);
    quiz.querySelector('.barre b').style.transform = `scaleX(${(n + 1) / Q.q.length})`;
    h.textContent = Q.q[n]; prev.hidden = n === 0;
    opts.forEach(o => o.classList.remove('choix'));
    h.classList.remove('passe'); void h.offsetWidth; h.classList.add('passe');
    if (focus) h.focus({preventScroll: true});
  };
  opts.forEach((o, k) => o.addEventListener('click', ev => {
    ev.preventDefault(); if (bloque) return;
    bloque = true; o.classList.add('choix');
    setTimeout(() => {
      bloque = false; rep.push(k);
      if (rep.length < Q.q.length) rendre(true);
      else { const fin = rep.join(''); rep.pop(); o.classList.remove('choix'); location.href = 'bilan.html#r' + fin; }
    }, 260);
  }));
  prev.addEventListener('click', () => { if (rep.length && !bloque) { rep.pop(); rendre(true); } });
}

// Bandeau : il défile en continu, sans lien avec le défilement ni la souris. Seul le bouton l'arrête.
const pause = document.querySelector('.pause');
if (pause) pause.addEventListener('click', () => {
  const off = document.documentElement.classList.toggle('fige');
  pause.setAttribute('aria-label', off ? pause.dataset.play : pause.dataset.pause);
});
