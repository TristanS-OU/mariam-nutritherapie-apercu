// Démo : copie des écrans du CRM. Aucune donnée envoyée. La réservation faite sur le site reste dans cet onglet.
(() => {
  let timer;
  const toast = (text) => {
    document.querySelector(".demo-toast")?.remove();
    const box = document.createElement("div");
    box.className = "demo-toast"; box.setAttribute("role", "status"); box.textContent = text;
    (document.querySelector("dialog[open]") ?? document.body).append(box);
    clearTimeout(timer); timer = setTimeout(() => box.remove(), 3500);
  };
  const off = "Cette action n’est pas active dans la démo.";
  document.addEventListener("submit", (e) => { e.preventDefault(); toast("Démo : rien n’est enregistré."); });
  document.addEventListener("click", (e) => {
    if (e.target.matches("dialog")) return e.target.close();
    const el = e.target.closest("a[data-demo-off],button");
    if (!el) return;
    if (el.matches("a")) { e.preventDefault(); return toast(off); }
    if (el.dataset.demoOpen) return document.querySelector('[data-demo-for="' + el.dataset.demoOpen + '"]').showModal();
    if (el.hasAttribute("aria-pressed") && !el.closest("dialog")) {
      const list = el.parentElement.nextElementSibling, grid = list?.nextElementSibling;
      if (grid) {
        const on = el.getAttribute("aria-pressed") !== "true";
        el.setAttribute("aria-pressed", on); list.classList.toggle("lg:hidden", !on); grid.classList.toggle("lg:block", !on);
        return;
      }
    }
    if (el.closest("dialog header")) return el.closest("dialog").close();
    if (el.type === "submit" && el.form) return;
    toast(off);
  });

  // Réservation prise sur le site
  let r = null;
  try { r = JSON.parse(sessionStorage.getItem("mizane-demo")); } catch { /* rien */ }
  if (!r) { if (document.body.dataset.demoResa) location.replace("contacts.html"); return; }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const html = (s) => { const t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.firstElementChild; };
  const name = r.first + " " + r.last, offer = ["Séance découverte", "Accompagnement", "Suivi long"][r.plan];
  const mins = +r.time.slice(0, 2) * 60 + +r.time.slice(3);
  const end = String(Math.floor(mins / 60) + 1).padStart(2, "0") + r.time.slice(2), hours = r.time + " – " + end;
  const long = new Date(r.date + "T12:00:00Z").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const lang = { en: "Anglais", ar: "Arabe" }[r.lang] ?? "Français";
  const mode = r.mode === "cabinet" ? "Cabinet" : "Visio";
  const badge = (t) => '<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold bg-info text-info-fg">' + t + "</span>";
  const { demoWeek: week, demoDay: day, demoP: only } = document.body.dataset;

  const page = r.date >= "2026-12-28" && r.date <= "2027-01-10" ? (r.date < "2027-01-04" ? "calendar.html" : "calendar-week-2027-01-04.html") : "reservation.html";
  const bar = document.querySelector(".demo-bar");
  bar.after(html('<div class="demo-new" role="status"><span>Reçu depuis le site : <b>' + esc(name) + "</b>, " + esc(long) + " à " + esc(r.time) + '.</span><a href="' + page + '">Voir l’agenda</a><a href="reservation.html">Voir la fiche</a></div>'));

  // Contacts
  if (/\/contacts(-new-status)?\.html$|\/contacts$/.test(location.pathname)) {
    const title = [...document.querySelectorAll("main h2")].find((h) => /^\d+ contacts$/.test(h.textContent));
    const list = title?.nextElementSibling;
    if (list) {
      const row = list.firstElementChild.cloneNode(true);
      row.querySelector("a").href = "reservation.html"; row.querySelector("bdi").textContent = name;
      row.querySelector(".text-muted").textContent = lang + " · " + offer; list.prepend(row);
      title.textContent = parseInt(title.textContent) + 1 + " contacts";
    }
  }
  // Fiche
  const values = { name, lang, offer, email: r.email, phone: r.phone, when: long + " à " + r.time, who: "avec " + r.who + " · " + (r.mode === "cabinet" ? "Au cabinet" : "En visio") + " · " + offer, today: r.on };
  document.querySelectorAll("[data-r]").forEach((e) => { e.textContent = values[e.dataset.r]; });
  if (document.body.dataset.demoResa) document.title = name + " | Mizane";

  // Agenda
  if (!week && !day) return;
  const number = r.who === "Salma Benali" ? "1" : r.who === "Karim Haddad" ? "2" : "3";
  if (only && !only.includes(number)) return;
  const grid = [...document.querySelectorAll("main .overflow-clip")].find((g) => g.querySelector("ul[aria-label]"));
  const lists = grid ? [...grid.querySelectorAll("ul[aria-label]")] : [];
  const col = week ? Math.round((Date.parse(r.date) - Date.parse(week)) / 864e5) : day === r.date ? lists.findIndex((l) => l.getAttribute("aria-label") === r.who) : -1;
  if (col < 0 || !lists[col]) return;
  const from = parseInt([...grid.querySelectorAll("bdi")].find((b) => /^\d\d:00$/.test(b.textContent)).textContent);
  const block = html('<li class="absolute" style="height:54px;width:calc(100% - 2px);inset-inline-start:0;top:' + ((mins / 60 - from) * 56) + 'px"><button type="button" data-demo-open="site" class="demo-hit block size-full overflow-hidden rounded-md border-s-4 px-1.5 py-0.5 text-start text-xs leading-tight border-accent bg-info text-info-fg"><span class="block truncate font-semibold">' + esc(name) + '</span><span class="block truncate tabular-nums"><bdi dir="ltr">' + hours + '</bdi></span>' + (week ? '<span class="block truncate">' + esc(r.who) + "</span>" : "") + "</button></li>");
  lists[col].append(block);
  const label = lists[col].getAttribute("aria-label"), box = grid.previousElementSibling;
  const sections = [...box.querySelectorAll(":scope > section")];
  const order = (s) => lists.findIndex((l) => s.querySelector("h2").textContent.startsWith(l.getAttribute("aria-label")));
  let section = sections.find((s) => order(s) === col);
  if (!section) {
    section = html('<section><h2 class="px-4 pb-2 text-sm font-semibold text-muted">' + esc(label) + '</h2><ul class="divide-y divide-line overflow-hidden rounded-card bg-surface"></ul></section>');
    if (!sections.length) box.replaceChildren();
    box.insertBefore(section, sections.find((s) => order(s) > col) ?? null);
  }
  const item = html('<li><button type="button" data-demo-open="site" class="demo-hit flex min-h-14 w-full items-center gap-3 px-4 py-3 text-start"><span class="w-24 shrink-0 text-sm tabular-nums"><bdi dir="ltr">' + hours + '</bdi></span><span class="min-w-0 flex-1"><span class="block font-semibold wrap-anywhere">' + esc(name) + "</span>" + (week ? '<span class="block text-sm text-muted">' + esc(r.who) + "</span>" : "") + "</span>" + badge("Confirmé") + "</button></li>");
  const ul = section.querySelector("ul");
  ul.insertBefore(item, [...ul.children].find((l) => l.textContent.trim().slice(0, 5) > r.time) ?? null);
  const rows = [["Date", long], ["Heure", hours], ["Praticien", r.who], ["Type de séance", mode], ["Formule", offer], ["Pris depuis", "Le site"]];
  const button = "inline-flex min-h-11 items-center justify-center rounded-control px-4 py-2 font-semibold ";
  document.querySelector("main").append(html('<dialog data-demo-for="site" class="sheet" aria-label="Rendez-vous"><div class="grid gap-4 p-4 md:p-6"><header class="flex items-center justify-between gap-4"><h2 class="text-xl font-semibold">Rendez-vous</h2><button type="button" aria-label="Fermer" class="grid size-11 shrink-0 place-items-center rounded-full bg-surface-2">✕</button></header><div class="grid gap-5"><div class="flex flex-wrap items-center justify-between gap-3"><a href="reservation.html" class="inline-flex min-h-11 items-center text-lg font-semibold text-link underline underline-offset-4 wrap-anywhere">' + esc(name) + "</a>" + badge("Confirmé") + '</div><dl class="grid gap-2">' + rows.map(([k, v]) => '<div class="flex justify-between gap-4 border-b border-line pb-2"><dt class="text-muted">' + k + '</dt><dd class="text-end wrap-anywhere">' + esc(v) + "</dd></div>").join("") + '</dl><div class="grid gap-2"><button type="button" class="' + button + 'bg-accent text-on-accent">Déplacer</button><button type="button" class="' + button + 'bg-bad text-bad-fg">Annuler le rendez-vous</button></div></div></div></dialog>'));
})();
