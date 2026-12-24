"use strict";
/* Nouvelle version du site : le magazine entier se recharge seul, au même endroit, dès que rien ne joue (24/12/2026).
   Le moteur caché ne s'en occupe plus (theme-admin-pwa.js) : il ne rechargeait que lui-même. */
(() => {
  if (!("serviceWorker" in navigator) || (location.protocol != "https:" && location.hostname != "localhost")) return;
  const V = new URL(document.currentScript.src).search, sw = navigator.serviceWorker, avant = !!sw.controller; let reg = null, demande = false, vu = 0;
  const occupe = () => { if (document.visibilityState != "visible") return true; try { const l = lecture(); if (l && l.joue) return true; } catch (e) { } return !!(K7.ouvert || ALBUM.ouvert || document.querySelector(".sec.on,.re.on,.ec.on")); };
  const appliquer = () => { if (!reg || !reg.waiting || !avant || demande || occupe()) return; demande = true; reg.waiting.postMessage({ type: "INFRA_SW_ACTIVATE_IDLE" }); };
  const chercher = () => { if (!reg || document.visibilityState != "visible" || Date.now() - vu < 20000) return; vu = Date.now(); reg.update().catch(() => { }); };
  // le garde change : on recharge une fois, à la même page, quand rien ne joue
  let change = false; sw.addEventListener("controllerchange", () => { if (change || !avant) return; change = true; (function quand() { if (occupe()) return setTimeout(quand, 3000); location.reload(); })(); });
  // déjà installé : on garde le même (une adresse ?v= différente installerait deux fois, et rechargerait deux fois)
  sw.getRegistration("../").then(r => r && r.active ? r : sw.register("../sw.js" + V, { scope: "../", updateViaCache: "none" })).then(r => {
    reg = r; appliquer(); chercher();
    r.addEventListener("updatefound", () => { const w = r.installing; if (w) w.addEventListener("statechange", () => { if (w.state == "installed") setTimeout(appliquer, 200); }); });
  }).catch(() => { });
  document.addEventListener("visibilitychange", () => { chercher(); setTimeout(appliquer, 300); });
  setInterval(() => { chercher(); appliquer(); }, 30000); setInterval(appliquer, 4000);
})();
