// Les boutons d'écoute d'une page (Merci, Inspirations) : la liste vient de <script id="sons">, le son est joué par le
// site (assets/js/selekta.js) et continue quand on change de page.
// Dans la liste : o = disque d'origine, h = extrait d'hommage ; ni l'un ni l'autre n'est dans « Écouter la selekta ».
//   <button class="ec" data-son="clé"></button> : vide, il se remplit tout seul ; [data-tout] : toute la liste à la suite.
(function () {
  "use strict";
  const P = window.parent !== window ? window.parent : window, ici = document.currentScript.src;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ROND = '<svg class="lec" viewBox="12 8 32 32" aria-hidden="true"><path class="l" d="M19 14v20l16-10z" fill="currentColor"/><path class="p" d="M16 14h6v20h-6zM26 14h6v20h-6z" fill="currentColor"/></svg>';
  let lecteur = null;
  const charger = () => lecteur || (lecteur = P.InfraSelekta ? Promise.resolve(P.InfraSelekta) : new Promise((ok, non) => { const s = P.document.createElement("script"); s.src = new URL("../assets/js/selekta.js?v=4", ici).href; s.onload = () => ok(P.InfraSelekta); s.onerror = () => { lecteur = null; non(new Error("selekta")); }; P.document.head.appendChild(s); }));
  window.SelektaPage = function (o) {
    const SONS = JSON.parse(document.querySelector("#sons").textContent).map(s => Object.assign(s, { ou: o.ou, src: "https://infra180-api.pages.dev/audio/assets/music/streams/" + (location.pathname.includes("/merci/") ? "merci/" : "inspi/") + s.cle + ".m4a" })), SEL = SONS.filter(s => !s.o && !s.h);
    let suite = false, etat = { cle: "", joue: false };
    document.querySelectorAll("[data-son]:empty").forEach(b => { const s = SONS.find(x => x.cle === b.dataset.son); if (!s) return b.remove(); b.type = "button"; b.innerHTML = ROND + "<span>" + (s.o ? "<small>Le disque d’origine</small>" + esc(s.t) + ", " + esc(s.a) : "<b>" + esc(s.t) + "</b><small>" + esc(s.a) + "</small>") + "</span>"; if (s.o) b.classList.add("or"); });
    const montrer = d => { etat = d; if (!d.cle) suite = false;
      document.querySelectorAll("[data-son]").forEach(b => { const la = b.dataset.son === d.cle; b.classList.toggle("la", la); b.classList.toggle("joue", la && d.joue); b.setAttribute("aria-pressed", String(la && d.joue)); });
      document.querySelectorAll("[data-tout]").forEach(b => { const on = suite && d.joue; b.classList.toggle("joue", on); b.querySelector("span").textContent = on ? "Pause" : "Écouter la selekta"; });
      if (o.etat) o.etat(d); };
    const surSon = e => montrer(e.detail);
    P.document.addEventListener("infra:selekta", surSon); addEventListener("pagehide", () => P.document.removeEventListener("infra:selekta", surSon));
    charger().then(L => { const b = L.barre && L.barre(); if (b && b.cle) montrer({ cle: b.cle, joue: b.playing }); }, () => { /* réessayé au premier toucher */ });
    // iPhone : le son doit partir dans le toucher lui-même, donc sans attendre quand le lecteur est déjà là
    const lancer = (l, i, enchainer) => { suite = enchainer; if (o.avant) o.avant(); const go = L => L.lancer(l, i, enchainer); if (P.InfraSelekta) go(P.InfraSelekta); else charger().then(go, () => {}); };
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-tout],[data-son]"); if (!b) return;
      const i = SEL.findIndex(s => s.cle === ("tout" in b.dataset ? etat.cle : b.dataset.son));
      if ("tout" in b.dataset) return lancer(SEL, suite && i >= 0 ? i : 0, true);
      if (b.closest(".sel") && i >= 0) return lancer(SEL, i, true);
      lancer([SONS.find(s => s.cle === b.dataset.son)], 0, false);
    });
    return { SEL, SONS, lancer };
  };
})();
