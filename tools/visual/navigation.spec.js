// Pile d'écrans (INFRA, 11/11/2026 ; maquette V7, DOCS/NAVIGATION_20261111.md) : tests de comportement.
// L'accueil reste peint sous l'album, figé à sa place, et le retour le réaffiche sans le reconstruire.
// Lancés avec les captures : npm run visual.
const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL).origin;
  await page.route("**/*", (route) => {
    const url = route.request().url();
    return url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:") ? route.continue() : route.abort();
  });
});

const CURRENT = ".spa-route-layer[data-spa-route-state='current']";
const RETAINED = ".spa-route-layer[data-spa-route-state='retained']";

// Accueil défilé de 400 px, images marquées, une pochette visible retenue comme repère ; puis ouvre un album.
async function openAlbumFromHome(page) {
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(800);
  // Accueil (V9) : sur téléphone les albums sont sous le dernier album et les playlists ; on descend au moins
  // de 400 px, et assez pour qu'une pochette d'album soit à l'écran.
  await page.evaluate((current) => {
    const card = [...document.querySelectorAll(current + " a.album-card[href*='music/']")].find((a) => a.getBoundingClientRect().width > 0);
    const y = card ? card.getBoundingClientRect().top + window.scrollY - 200 : 400;
    window.scrollTo(0, Math.max(400, Math.round(y)));
  }, CURRENT);
  await page.waitForTimeout(300);
  const before = await page.evaluate((current) => {
    const imgs = [...document.querySelectorAll(current + " img")];
    imgs.forEach((img) => (img.__navMark = true));
    const probe = imgs.find((img) => {
      const r = img.getBoundingClientRect();
      return r.width > 0 && r.top > 0 && r.bottom < innerHeight;
    });
    window.__navProbe = probe;
    return { images: imgs.length, probeTop: Math.round(probe.getBoundingClientRect().top), scrollY: Math.round(window.scrollY) };
  }, CURRENT);
  await page.evaluate((current) => {
    const card = [...document.querySelectorAll(current + " a[href*='music/']")].find((a) => {
      const r = a.getBoundingClientRect();
      return r.top > 60 && r.bottom < innerHeight - 120;
    });
    card.click();
  }, CURRENT);
  await expect(page).toHaveURL(/\/music\/.+\.html$/);
  await page.waitForTimeout(800);
  return before;
}

async function homeState(page) {
  await expect(page).toHaveURL(/\/(index\.html)?$/);
  await page.waitForTimeout(800);
  return page.evaluate((current) => {
    const imgs = [...document.querySelectorAll(current + " img")];
    return {
      images: imgs.length,
      reused: imgs.filter((img) => img.__navMark).length,
      probeTop: Math.round(window.__navProbe.getBoundingClientRect().top),
      scrollY: Math.round(window.scrollY),
      layers: document.querySelectorAll(".spa-route-layer").length
    };
  }, CURRENT);
}

test("accueil peint sous l'album, à sa place", async ({ page }) => {
  const before = await openAlbumFromHome(page);
  const under = await page.evaluate((retained) => {
    const layer = document.querySelector(retained);
    return {
      exists: Boolean(layer),
      opacity: layer && getComputedStyle(layer).opacity,
      probeTop: Math.round(window.__navProbe.getBoundingClientRect().top)
    };
  }, RETAINED);
  expect(under.exists).toBe(true);
  expect(under.opacity).toBe("1");
  expect(under.probeTop).toBe(before.probeTop);
});

test("retour par le bouton : même accueil, même place", async ({ page }) => {
  const before = await openAlbumFromHome(page);
  await page.locator(CURRENT + " .back").first().click();
  const after = await homeState(page);
  expect(after.reused).toBe(before.images);
  expect(after.probeTop).toBe(before.probeTop);
  expect(after.scrollY).toBe(before.scrollY);
  expect(after.layers).toBe(1);
});

test("Échap puis Alt + ← : retour à l'accueil gardé", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "ordinateur", "raccourcis clavier : ordinateur");
  let before = await openAlbumFromHome(page);
  await page.keyboard.press("Escape");
  let after = await homeState(page);
  expect(after.reused).toBe(before.images);
  before = await openAlbumFromHome(page);
  await page.keyboard.press("Alt+ArrowLeft");
  after = await homeState(page);
  expect(after.reused).toBe(before.images);
});

test("« / » ouvre la recherche, onglet actif = haut de page", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "ordinateur", "raccourci clavier : ordinateur");
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(600);
  await page.keyboard.press("/");
  await expect(page.locator("[data-bib-tabs]")).toHaveClass(/searching/);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-bib-tabs]")).not.toHaveClass(/searching/);
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.locator('[data-bib-tab][aria-current="true"]').first().click();
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);
});

test("bord gauche : la page suit le doigt, puis retour", async ({ page }, testInfo) => {
  // Chromium tactile : le WebKit de bureau ne crée pas d'événements tactiles (vrai geste : simulateur iPhone).
  test.skip(testInfo.project.name !== "telephone", "geste tactile : téléphone");
  const before = await openAlbumFromHome(page);
  const mid = await page.evaluate(async (current) => {
    const layer = document.querySelector(current);
    const touch = (x) => new Touch({ identifier: 1, target: layer, clientX: x, clientY: 400 });
    const fire = (type, x) =>
      layer.dispatchEvent(
        new TouchEvent(type, {
          bubbles: true,
          cancelable: true,
          touches: type === "touchend" ? [] : [touch(x)],
          changedTouches: [touch(x)]
        })
      );
    fire("touchstart", 6);
    for (const x of [20, 60, 120, 180]) fire("touchmove", x);
    const transform = layer.style.transform;
    await new Promise((r) => setTimeout(r, 300)); // geste lent : pas de « geste vif »
    fire("touchend", 180);
    return { transform };
  }, CURRENT);
  expect(mid.transform).toBe("translate3d(174px, 0px, 0px)");
  const after = await homeState(page);
  expect(after.reused).toBe(before.images);
  expect(after.probeTop).toBe(before.probeTop);
});

// ---------- Lot Nav-2 (INFRA, 11/11/2026) : la pile vaut pour toutes les fiches ----------
// Accueil → album A → album B (ouvert depuis A, comme le nom de l'album dans le grand lecteur).

// Ouvre, depuis la fiche affichée, un autre album par un lien (même chemin que le lien du grand lecteur).
async function openOtherAlbum(page, href) {
  const before = await page.evaluate((current) => {
    window.scrollTo(0, 250);
    const layer = document.querySelector(current);
    const imgs = [...layer.querySelectorAll("img")];
    imgs.forEach((img) => (img.__navMarkA = true));
    return { url: location.pathname, title: document.title, images: imgs.length };
  }, CURRENT);
  await page.waitForTimeout(200);
  await page.evaluate(
    ({ current, href }) => {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = "autre album";
      document.querySelector(current).appendChild(a);
      a.click();
    },
    { current: CURRENT, href }
  );
  await expect(page).not.toHaveURL(new RegExp(before.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"));
  await page.waitForTimeout(800);
  return before;
}

// Un autre album que celui ouvert, pris dans l'accueil gardé.
async function otherAlbumHref(page) {
  return page.evaluate((retained) => {
    const here = location.pathname.split("/").pop();
    const a = [...document.querySelectorAll(retained + " a.album-card[href*='music/']")].find(
      (x) => !x.getAttribute("href").endsWith(here)
    );
    return new URL(a.getAttribute("href"), location.origin + "/").href;
  }, RETAINED);
}

async function stackState(page) {
  return page.evaluate(
    ({ current, retained }) => {
      const layer = document.querySelector(current);
      const imgs = layer ? [...layer.querySelectorAll("img")] : [];
      return {
        url: location.pathname,
        layers: document.querySelectorAll(".spa-route-layer").length,
        retained: [...document.querySelectorAll(retained)].map((l) => getComputedStyle(l).opacity),
        reusedA: imgs.filter((img) => img.__navMarkA).length,
        reusedHome: imgs.filter((img) => img.__navMark).length,
        scrollY: Math.round(window.scrollY),
        back: layer && layer.querySelector(".back") ? layer.querySelector(".back").textContent.trim() : ""
      };
    },
    { current: CURRENT, retained: RETAINED }
  );
}

test("Nav-2 : album ouvert depuis un album, les deux écrans du dessous restent peints", async ({ page }) => {
  await openAlbumFromHome(page);
  const href = await otherAlbumHref(page);
  await openOtherAlbum(page, href);
  const s = await stackState(page);
  expect(s.layers).toBe(3);
  expect(s.retained).toEqual(["1", "1"]);
});

test("Nav-2 : le retour remet l'album d'avant (même page, même place), puis l'accueil", async ({ page }) => {
  const home = await openAlbumFromHome(page);
  const href = await otherAlbumHref(page);
  const a = await openOtherAlbum(page, href);
  expect((await stackState(page)).back).toContain(a.title.split(/\s[-–|·]\s/)[0].trim());
  await page.locator(CURRENT + " .back").first().click();
  await expect(page).toHaveURL(new RegExp(a.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"));
  await page.waitForTimeout(800);
  let s = await stackState(page);
  expect(s.reusedA).toBe(a.images);
  expect(s.scrollY).toBe(250);
  expect(s.layers).toBe(2);
  await page.locator(CURRENT + " .back").first().click();
  const after = await homeState(page);
  expect(after.reused).toBe(home.images);
  expect(after.scrollY).toBe(home.scrollY);
  expect(after.layers).toBe(1);
});

test("Nav-2 : retour du navigateur, deux fois", async ({ page }) => {
  const home = await openAlbumFromHome(page);
  const href = await otherAlbumHref(page);
  const a = await openOtherAlbum(page, href);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(a.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"));
  await page.waitForTimeout(800);
  expect((await stackState(page)).reusedA).toBe(a.images);
  await page.goBack();
  const after = await homeState(page);
  expect(after.reused).toBe(home.images);
});

test("Nav-2 : 5 écrans gardés au plus", async ({ page }) => {
  await openAlbumFromHome(page);
  const hrefs = await page.evaluate((retained) => {
    return [...document.querySelectorAll(retained + " a.album-card[href*='music/']")]
      .map((a) => new URL(a.getAttribute("href"), location.origin + "/").href)
      .filter((h, i, all) => all.indexOf(h) === i && !h.endsWith(location.pathname.split("/").pop()))
      .slice(0, 6);
  }, RETAINED);
  for (const href of hrefs) await openOtherAlbum(page, href);
  const s = await stackState(page);
  expect(s.layers).toBeLessThanOrEqual(5);
  expect(s.layers).toBeGreaterThanOrEqual(4);
});

test("Nav-2 : vignettes de l'accueil préparées au repos, sans défiler", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("load");
  const pending = () =>
    page.evaluate(
      (current) =>
        document.querySelectorAll(
          current + " img.album-cover[data-cover-src], " + current + " img.playlist-cover-tile[data-cover-src]"
        ).length,
      CURRENT
    );
  await expect.poll(pending, { timeout: 30000 }).toBe(0);
  expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(0);
});

// ---------- Maquette V8 (INFRA, 11/11/2026) : glisser entre les onglets ----------
// Glisser ← = onglet suivant, → = précédent ; pas depuis une rangée qui défile de côté ; un glisser
// sur une pochette ne l'ouvre plus. Gestes tactiles Chromium (projet téléphone).
async function swipeHome(page, { from, xs, y, slow, step }) {
  return page.evaluate(
    async ({ current, from, xs, y, slow, step }) => {
      const root = document.querySelector(current);
      const target =
        from === "playlists"
          ? root.querySelector(".playlists-grid a, .playlists-grid li")
          : from === "cover"
            ? [...root.querySelectorAll("a.album-card[href*='music/'] img")].find((i) => {
                const r = i.getBoundingClientRect();
                return r.top > 0 && r.bottom < innerHeight - 120 && r.width > 0;
              })
            : root.querySelector("main");
      const r = target.getBoundingClientRect();
      const ty = y || Math.round(r.top + r.height / 2);
      const touch = (x) => new Touch({ identifier: 3, target, clientX: x, clientY: ty });
      const fire = (type, x) =>
        target.dispatchEvent(
          new TouchEvent(type, {
            bubbles: true,
            cancelable: true,
            touches: type === "touchend" ? [] : [touch(x)],
            changedTouches: [touch(x)]
          })
        );
      fire("touchstart", xs[0]);
      let mid = "";
      for (const x of xs.slice(1)) {
        fire("touchmove", x);
        await new Promise((res) => setTimeout(res, step || 16));
      }
      mid = root.querySelector("main").style.transform;
      if (slow) await new Promise((res) => setTimeout(res, 400));
      fire("touchend", xs[xs.length - 1]);
      target.click(); // le toucher qui suit un glisser ne doit rien ouvrir
      await new Promise((res) => setTimeout(res, 700));
      return { mid, view: document.body.getAttribute("data-bib-view"), path: location.pathname };
    },
    { current: CURRENT, from, xs, y, slow, step }
  );
}

async function openHomeTop(page) {
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(900);
}

test("V8 : glisser ← sur une pochette passe à Albums sans ouvrir l'album, → revient", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "telephone", "geste tactile : téléphone");
  // 14/12 : sur le nouvel accueil, les pochettes d'albums sont dans une rangée qui défile de côté ; la règle V8
  // (« pas depuis une rangée qui défile de côté ») s'y applique : le glisser fait défiler la rangée. Test gardé
  // pour mémoire, à réécrire si une grille de pochettes revient sur l'accueil.
  test.skip(true, "accueil V9 : pochettes en rangée qui défile de côté");
  await openHomeTop(page);
  // nouvel accueil : la rangée des albums est plus bas, on la met à l'écran
  await page.evaluate((current) => {
    const card = [...document.querySelectorAll(current + " a.album-card[href*='music/']")].find((a) => a.getBoundingClientRect().width > 0);
    window.scrollTo(0, card ? Math.round(card.getBoundingClientRect().top + window.scrollY - 200) : 300);
  }, CURRENT);
  await page.waitForTimeout(300);
  let s = await swipeHome(page, { from: "cover", xs: [320, 290, 240, 180, 120, 70], slow: true });
  expect(s.mid).toMatch(/translate/);
  expect(s.view).toBe("albums");
  expect(s.path).toMatch(/\/(index\.html)?$/);
  s = await swipeHome(page, { from: "main", xs: [60, 90, 150, 220, 290, 340], slow: true });
  expect(s.view).toBe("accueil");
});

test("V8 : petit glisser, bord du premier onglet, rangée des playlists : rien ne change", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "telephone", "geste tactile : téléphone");
  await openHomeTop(page);
  let s = await swipeHome(page, { from: "main", xs: [300, 285, 270, 255], slow: true });
  expect(s.view).toBe("accueil");
  s = await swipeHome(page, { from: "main", xs: [60, 120, 200, 300], slow: true });
  expect(s.view).toBe("accueil");
  s = await swipeHome(page, { from: "playlists", xs: [320, 260, 180, 90], slow: true });
  expect(s.view).toBe("accueil");
});

test("V8 : un glisser par onglet jusqu'à Favoris, le contenu reste visible", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "telephone", "geste tactile : téléphone");
  await openHomeTop(page);
  // glissers ordinaires (≈ 1 000 px/s) : un onglet à la fois (maquette V14 : lancé seulement au-delà de 2 500 px/s)
  // onglets (14/12) : Accueil, Albums, Playlists, Samples, Titres, Favoris, Crédits, Applications
  for (const view of ["albums", "playlists", "samples", "titres", "favoris"]) {
    const s = await swipeHome(page, { from: "main", xs: [320, 290, 230, 150, 80], y: 520, step: 60 });
    expect(s.view).toBe(view);
  }
  await page.waitForTimeout(500);
  const main = await page.evaluate((current) => {
    const m = document.querySelector(current + " main");
    return { opacity: getComputedStyle(m).opacity, transform: m.style.transform };
  }, CURRENT);
  expect(main).toEqual({ opacity: "1", transform: "" });
  await expect(page.locator(".favorites-view")).toBeVisible();
});

test("V19 : lancé jusqu'au dernier onglet puis jusqu'au premier, sans copie restante", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "telephone", "geste tactile : téléphone");
  await openHomeTop(page);
  let s = await swipeHome(page, { from: "main", xs: [330, 300, 230, 150, 70], y: 520 }); // ≈ 4 000 px/s
  expect(s.view).toBe("applications");
  s = await swipeHome(page, { from: "main", xs: [40, 70, 140, 220, 300], y: 520 });
  expect(s.view).toBe("accueil");
  await page.waitForTimeout(400);
  expect(await page.locator(".bib-snap").count()).toBe(0);
});

// ---------- Maquette V7, point 2 (INFRA, 11/11/2026) : fiche ouverte depuis une fiche ----------
// Elle arrive par la droite ; la fiche du dessous recule (−28 %) et s'assombrit (luminosité 0,78).
// Le retour fait l'inverse. Le premier niveau (accueil → fiche) ne change pas.
test("V7-2 : album ouvert depuis un album arrive par la droite, celui du dessous recule", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" }); // la config coupe les animations
  await openAlbumFromHome(page);
  const firstLevel = await page.evaluate((retained) => {
    const home = document.querySelector(retained);
    return { receded: home.hasAttribute("data-spa-receded"), filter: home.style.filter };
  }, RETAINED);
  expect(firstLevel).toEqual({ receded: false, filter: "" });
  const href = await otherAlbumHref(page);
  await page.evaluate(
    ({ current, href }) => {
      window.__pushAnims = [];
      const a = document.createElement("a");
      a.href = href;
      document.querySelector(current).appendChild(a);
      a.click();
      const seen = () => {
        document.getAnimations().forEach((anim) => {
          const el = anim.effect && anim.effect.target;
          if (el && el.classList && el.classList.contains("spa-route-layer")) window.__pushAnims.push(el.getAttribute("data-spa-route-state"));
        });
        if (window.__pushAnims.length < 2) requestAnimationFrame(seen);
      };
      requestAnimationFrame(seen);
    },
    { current: CURRENT, href }
  );
  await page.waitForTimeout(900);
  const s = await page.evaluate((retained) => {
    const under = document.querySelector(retained); // le plus récent gardé = l'album A
    const all = [...document.querySelectorAll(retained)];
    return {
      anims: [...new Set(window.__pushAnims)].sort(),
      receded: under.hasAttribute("data-spa-receded"),
      transform: under.style.transform,
      filter: under.style.filter,
      dim: (under.querySelector(":scope > .spa-dim") || {}).style?.opacity || "",
      homeReceded: all[all.length - 1].hasAttribute("data-spa-receded")
    };
  }, RETAINED);
  expect(s.anims).toEqual(["current", "retained"]);
  expect(s.receded).toBe(true);
  expect(s.transform).toContain("-28%");
  // voile noir 0,22 = ancienne luminosité 0,78 (15/12/2026)
  expect(s.filter).toBe("");
  expect(s.dim).toBe("0.22");
  expect(s.homeReceded).toBe(false);

  await page.locator(CURRENT + " .back").first().click();
  await page.waitForTimeout(900);
  const back = await page.evaluate(
    ({ current }) => {
      const a = document.querySelector(current);
      return {
        receded: a.hasAttribute("data-spa-receded"),
        transform: a.style.transform,
        filter: a.style.filter,
        layers: document.querySelectorAll(".spa-route-layer").length
      };
    },
    { current: CURRENT }
  );
  expect(back).toEqual({ receded: false, transform: "", filter: "", layers: 2 });
});

test("V7-2 : « Réduire les animations » : pas de recul, pas d'animation", async ({ page }) => {
  await openAlbumFromHome(page);
  const href = await otherAlbumHref(page);
  await openOtherAlbum(page, href);
  const s = await page.evaluate((retained) => {
    const under = document.querySelector(retained);
    return { receded: under.hasAttribute("data-spa-receded"), filter: under.style.filter };
  }, RETAINED);
  expect(s).toEqual({ receded: false, filter: "" });
});

test("V7-2 : bord gauche au 2e niveau, la fiche du dessous revient avec le doigt", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "telephone", "geste tactile : téléphone");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openAlbumFromHome(page);
  const href = await otherAlbumHref(page);
  const a = await openOtherAlbum(page, href);
  await page.waitForTimeout(500);
  const mid = await page.evaluate(
    async ({ current, retained }) => {
      const layer = document.querySelector(current);
      const touch = (x) => new Touch({ identifier: 9, target: layer, clientX: x, clientY: 400 });
      const fire = (type, x) =>
        layer.dispatchEvent(
          new TouchEvent(type, {
            bubbles: true,
            cancelable: true,
            touches: type === "touchend" ? [] : [touch(x)],
            changedTouches: [touch(x)]
          })
        );
      fire("touchstart", 6);
      for (const x of [20, 60, 120, 190]) fire("touchmove", x);
      const under = document.querySelector(retained);
      const t = under.style.transform;
      await new Promise((r) => setTimeout(r, 300));
      fire("touchend", 190);
      return t;
    },
    { current: CURRENT, retained: RETAINED }
  );
  const pct = Number((mid.match(/translate3d\((-?[\d.]+)%/) || [])[1]);
  expect(pct).toBeGreaterThan(-28);
  expect(pct).toBeLessThan(0);
  await expect(page).toHaveURL(new RegExp(a.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"));
  await page.waitForTimeout(600);
  const s = await stackState(page);
  expect(s.reusedA).toBe(a.images);
  const st = await page.evaluate((current) => {
    const l = document.querySelector(current);
    return { transform: l.style.transform, filter: l.style.filter, receded: l.hasAttribute("data-spa-receded") };
  }, CURRENT);
  expect(st).toEqual({ transform: "", filter: "", receded: false });
});

// 13/11/2026 (INFRA : « la barre de lecture en plein écran sur desktop… je ne peux pas avancer ou reculer ») :
// la barre du grand lecteur doit occuper toute la largeur du bloc de lecture (elle faisait 0 px sur ordinateur).
test("grand lecteur : la barre de lecture a toute la largeur du bloc", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.waitForLoadState("load");
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector("button[aria-label^='Lire ']").click());
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector("[data-transport-now]").click());
  await page.waitForTimeout(800);
  const m = await page.evaluate(() => {
    const bar = document.querySelector("[data-now-playing-progress]").getBoundingClientRect();
    const wrap = document.querySelector(".now-playing-progress-wrap").getBoundingClientRect();
    return { bar: Math.round(bar.width), wrap: Math.round(wrap.width), h: Math.round(bar.height) };
  });
  expect(m.wrap, testInfo.project.name).toBeGreaterThan(200);
  expect(m.bar, testInfo.project.name).toBe(m.wrap);
  expect(m.h).toBeGreaterThanOrEqual(26);
});
