// Démo : copie des écrans du CRM. Aucune donnée envoyée ni enregistrée.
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
})();
