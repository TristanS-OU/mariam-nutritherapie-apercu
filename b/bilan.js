// Mini-bilan : questions → coordonnées → résultat → praticien → créneau → paiement → confirmation
// Maquette : tout se passe dans la page, rien n'est envoyé. La réservation passe à la démo du CRM (dossier crm) par la mémoire de l'onglet,
// sans aucune réponse du mini-bilan, et disparaît quand on le ferme.
const D = JSON.parse(document.getElementById('i18n').textContent);
const B = D.b, AX = ['cardio', 'osteo', 'emo', 'neuro'];
const PRAC_FOR = {cardio: 0, osteo: 1, emo: 1, neuro: 0, bas: 0};
const TCA_Q = 10; // question sur la relation à la nourriture
const TIMES = ['09:00', '10:30', '14:00', '15:30', '17:00', '18:30']; // heure du cabinet (Paris)
// Créneaux déjà pris dans l'agenda de la démo du CRM, et heure de fin de journée de chaque praticien
const BUSY = [{'2026-12-29': 10, '2026-12-30': 14, '2026-12-31': 9, '2027-01-04': 9, '2027-01-05': 11, '2027-01-06': 14}, {'2026-12-29': 9, '2026-12-30': 11, '2027-01-04': 10, '2027-01-07': 9}];
const CLOSE = [17, 13];
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
function taken(k) {
  if (!BUSY[prac]) return (k + day + prac) % 4 === 3;
  const [h, m] = TIMES[k].split(':').map(Number), at = h + m / 60, b = BUSY[prac][iso(days[day])];
  return at + 1 > CLOSE[prac] || (b !== undefined && Math.abs(at - b) < 1);
}
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = (s, ...a) => { let k = 0; return s.replace(/\{\}/g, () => a[k++]); };

const answers = Array(12).fill(null);
let i = 0, contact = {}, key = 'bas', plan = 0, reco = 0, prac = 0, days = [], day = 0, slot = null, zone;

function show(id, step) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  document.querySelectorAll('.st').forEach(s => {
    const n = +s.dataset.st;
    s.classList.toggle('done', n < step); s.classList.toggle('cur', n === step);
    if (n === step) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
  });
  window.scrollTo({top: 0});
  $('#' + id + ' h1').focus({preventScroll: true});
}
const press = (list, el) => list.querySelectorAll('[aria-pressed]').forEach(x => x.setAttribute('aria-pressed', x === el));

// Questions
function renderQ() {
  const [ax, txt] = B.q[i], pct = Math.round((i + 1) / 12 * 100);
  $('#qCount').textContent = fmt(B.count, i + 1);
  $('#qPct').textContent = pct + (D.lang === 'fr' ? ' %' : '%');
  $('#qBar').style.width = pct + '%';
  $('#qText').textContent = txt;
  $('#qOpts').innerHTML = B.opts.map((o, k) => `<button class="opt" type="button" aria-pressed="${answers[i] === k}" data-k="${k}">${esc(o)}</button>`).join('');
  $('#qPrev').disabled = i === 0;
}
let lock = false;
$('#qOpts').addEventListener('click', e => {
  const b = e.target.closest('.opt'); if (!b || lock) return;
  answers[i] = +b.dataset.k; press($('#qOpts'), b); lock = true;
  setTimeout(() => { lock = false; if (i < 11) { i++; renderQ(); $('#qText').focus({preventScroll: true}); } else show('s-contact', 0); }, 260);
});
$('#qPrev').addEventListener('click', () => { if (i > 0 && !lock) { i--; renderQ(); } });

// Coordonnées
$('#fContact').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target; let first = null;
  const check = (name, good) => {
    const el = f.elements[name];
    $('#e-' + name).textContent = good ? '' : B.e[name];
    el.closest('label').classList.toggle('invalid', !good); el.setAttribute('aria-invalid', !good);
    if (!good && !first) first = el;
  };
  const v = n => f.elements[n].value.trim();
  check('prenom', v('prenom')); check('nom', v('nom'));
  check('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email')));
  check('tel', v('tel').replace(/[^\d٠-٩]/g, '').length >= 8);
  check('ok', f.elements.ok.checked);
  if (first) { first.focus(); return; }
  contact = {prenom: v('prenom'), nom: v('nom'), tel: v('tel'), email: v('email'), canal: f.elements.canal.value === 'both' ? B.f.both : B.f.mail};
  renderResult(); show('s-result', 0);
});

// Résultat, au format des anamnèses : hypothèse, 4 axes, synthèse
function renderResult() {
  const sum = {cardio: 0, osteo: 0, emo: 0, neuro: 0};
  B.q.forEach(([ax], k) => sum[ax] += answers[k]);
  const top = AX.reduce((a, b) => sum[b] > sum[a] ? b : a);
  const tca = answers[TCA_Q] >= 2;
  key = sum[top] <= 3 ? 'bas' : top;
  plan = key === 'bas' ? 0 : sum[top] <= 6 ? 1 : 2;
  reco = prac = tca ? 2 : PRAC_FOR[key];
  $('#rSent').textContent = fmt(B.r_p, contact.prenom, contact.email);
  $('#rBox').innerHTML = `<h2 class="heading-5">${esc(B.p[key][0])}</h2><p>${esc(B.r_k)}</p><p class="n">${esc(B.r_s)} ${D.plans[plan].n}</p>`;
  $('#rAxes').innerHTML = AX.map((a, n) => {
    const hits = B.q.filter(([ax], k) => ax === a && answers[k] >= 2).map(q => `<li>${esc(q[2])}</li>`).join('');
    return `<div class="ax ax-${a}"><h3>${esc(D.axes[n])}<span dir="ltr">${sum[a]}/9</span></h3>${hits ? `<ul>${hits}</ul>` : `<p>${esc(B.r_none)}</p>`}</div>`;
  }).join('');
  $('#rSyn').textContent = B.p[key][1];
  $('#rTca').hidden = !tca; $('#rTca').textContent = B.tca;
}

// Praticien
const ini = n => n.split(' ').map(w => w[0]).join('');
const who = k => `<span class="ini" aria-hidden="true">${esc(ini(D.team[k].name))}</span><span><span class="heading-6" style="display:block">${esc(D.team[k].name)}</span><span class="muted">${esc(D.team[k].role)}</span><span class="tags"><span>${esc(D.team[k].langs)}</span></span></span>`;
$('#toPick').addEventListener('click', () => {
  $('#pList').innerHTML = D.team.map((p, k) => `<button class="pcard" type="button" data-k="${k}" aria-pressed="${k === prac}">${who(k)}${k === reco ? `<span class="reco">${esc(B.reco)}</span>` : ''}</button>`).join('');
  show('s-pick', 1);
});
$('#pList').addEventListener('click', e => { const b = e.target.closest('.pcard'); if (b) { prac = +b.dataset.k; press($('#pList'), b); } });

// Créneaux : définis à l'heure de Paris, affichés dans le fuseau choisi
const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
zone = mine;
const city = z => (B.zones.find(x => x[0] === z) || [0, z.split('/').pop().replace(/_/g, ' ')])[1];
$('#tz').innerHTML = [[mine, `${B.mine} (${city(mine)})`], ...B.zones.filter(z => z[0] !== mine)].map(z => `<option value="${z[0]}">${esc(z[1])}</option>`).join('');
const mode = () => $('input[name=mode]:checked').value;
const shownZone = () => mode() === 'cabinet' ? 'Europe/Paris' : zone;
function parisInstant(d, t) {
  const [h, m] = t.split(':').map(Number);
  const guess = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/Paris', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'}).formatToParts(guess).map(x => [x.type, +x.value]));
  return new Date(guess - (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess));
}
const clock = d => d.toLocaleTimeString(D.locale, {hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: shownZone()});
const when = () => {
  const d = parisInstant(days[day], TIMES[slot]);
  return `${d.toLocaleDateString(D.locale, {weekday: 'long', day: 'numeric', month: 'long', timeZone: shownZone()})}${D.lang === 'ar' ? '،' : ','} ${clock(d)} (${city(shownZone())})`;
};
$('#toSlot').addEventListener('click', () => {
  $('#slotPrac').innerHTML = who(prac) + `<span class="chips"><span>${esc(D.cabinet)}</span><span>${esc(D.visio)}</span></span>`;
  days = []; const d = new Date(); d.setHours(12, 0, 0, 0);
  while (days.length < 5) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !['25/11', '1/0'].includes(d.getDate() + '/' + d.getMonth())) days.push(new Date(d)); }
  day = 0; slot = null;
  $('#days').innerHTML = days.map((x, k) => `<button class="day" type="button" data-k="${k}" aria-pressed="${k === 0}">${x.toLocaleDateString(D.locale, {weekday: 'short'}).replace('.', '')}<small>${x.toLocaleDateString(D.locale, {day: 'numeric', month: 'numeric'})}</small></button>`).join('');
  renderTimes(); show('s-slot', 2);
});
function renderTimes() {
  $('#tz').disabled = mode() === 'cabinet';
  $('#tz').value = shownZone();
  if ($('#tz').selectedIndex < 0) $('#tz').value = zone;
  $('#slots').innerHTML = TIMES.map((t, k) => {
    const off = taken(k), c = clock(parisInstant(days[day], t));
    return `<button class="slot" type="button" data-k="${k}" ${off ? `disabled aria-label="${c}, ${esc(B.na)}"` : ''} aria-pressed="${slot === k}">${c}</button>`;
  }).join('');
  $('#toPay').disabled = slot === null;
}
$('#days').addEventListener('click', e => { const b = e.target.closest('.day'); if (b) { day = +b.dataset.k; slot = null; press($('#days'), b); renderTimes(); } });
$('#slots').addEventListener('click', e => { const b = e.target.closest('.slot'); if (b) { slot = +b.dataset.k; press($('#slots'), b); $('#toPay').disabled = false; } });
$('#tz').addEventListener('change', e => { zone = e.target.value; renderTimes(); });
document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', renderTimes));
$('#redo').addEventListener('click', () => { i = 0; renderQ(); show('s-quiz', 0); });

// Paiement et confirmation
let chosen = 0;
const recap = () => [`${D.team[prac].name}, ${D.team[prac].role}`, when(), mode() === 'cabinet' ? D.cabinet : D.visio, contact.canal].map((v, k) => `<div><dt>${esc(B.rc[k])}</dt><dd>${esc(v)}</dd></div>`).join('');
const payLabel = () => { $('#pay').textContent = fmt(B.y_btn, D.plans[chosen].price); };
$('#toPay').addEventListener('click', () => {
  chosen = plan;
  $('#recap').innerHTML = recap();
  $('#planList').innerHTML = D.plans.map((p, k) => `<button class="pcard" type="button" data-k="${k}" aria-pressed="${k === chosen}"><span><b>${esc(p.name)}</b><br><span class="body-6 muted">${esc(p.sub)}</span></span>${k === plan ? `<span class="reco">${esc(B.y_sug)}</span>` : ''}<span class="pr">${p.price}</span></button>`).join('');
  payLabel(); show('s-pay', 2);
});
$('#planList').addEventListener('click', e => { const b = e.target.closest('.pcard'); if (b) { chosen = +b.dataset.k; press($('#planList'), b); payLabel(); } });
$('#pay').addEventListener('click', () => {
  $('#doneTxt').textContent = fmt(B.d_p, contact.prenom, D.team[prac].name, contact.email);
  $('#recap2').innerHTML = recap();
  try {
    sessionStorage.setItem('mizane-demo', JSON.stringify({lang: D.lang, first: contact.prenom, last: contact.nom, email: contact.email, phone: contact.tel, who: ['Salma Benali', 'Karim Haddad', 'Yasmine Rahal'][prac], date: iso(days[day]), time: TIMES[slot], mode: mode(), plan: chosen, on: new Date().toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'})}));
  } catch { /* stockage refusé : la démo du CRM s'ouvre sans ce rendez-vous */ }
  show('s-done', 3);
});

// Réponses déjà données sur l'accueil (bilan.html#r2, ou les 12 : bilan.html#r012301230123)
const pre = location.hash.match(/^#r([0-3]{1,12})$/);
if (pre) { [...pre[1]].forEach((x, k) => { answers[k] = +x; }); i = Math.min(pre[1].length, 11); }
renderQ();
if (pre && pre[1].length === 12) show('s-contact', 0);
if (pre) history.replaceState(null, '', location.pathname); // pas de réponses de santé dans l'historique
