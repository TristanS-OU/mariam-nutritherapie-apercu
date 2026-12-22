// Animations et composants propres à la maquette B
// Explorateur d'inconforts : onglets
const ex = document.querySelector('.ex-l');
if (ex) tablist(ex, (t, tabs) => tabs.forEach(x => { document.getElementById(x.getAttribute('aria-controls')).hidden = x !== t; }));

// Méthode : la photo fixe suit l'étape lue
const pics = [...document.querySelectorAll('.stage-p img')];
if (pics.length) {
  const io = new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting) return;
    const k = +x.target.dataset.k;
    pics.forEach((p, n) => p.classList.toggle('on', n <= k));
  }), {rootMargin: '-45% 0px -45% 0px'});
  document.querySelectorAll('.stage-t li').forEach(li => io.observe(li));
}
