(function () {
  "use strict";

  function method(ctx, name, fallback) {
    const safeFallback = typeof fallback === "function" ? fallback : function () {};
    return function () {
      const fn = ctx && typeof ctx[name] === "function" ? ctx[name] : null;
      if (fn) return fn.apply(ctx, arguments);
      return safeFallback.apply(null, arguments);
    };
  }

  function createSpaRenderer(context) {
    const ctx = context || {};
    const spaState = ctx.spaState || {};
    const audioState = ctx.audioState || {};
    const spaRouterApi = ctx.spaRouterApi || null;
    const COVERS_CACHE_NAME = ctx.COVERS_CACHE_NAME || "infra-covers-v2";
    const setSpaCachedHtml = method(ctx, "setSpaCachedHtml");
    const getSpaCachedHtml = method(ctx, "getSpaCachedHtml", function () {
      return "";
    });
    const getSpaPersistRoot = method(ctx, "getSpaPersistRoot", function () {
      return document.body;
    });
    const normalizeCoverElementsForBase = method(ctx, "normalizeCoverElementsForBase");
    const absolutizeSrcsetForBase = method(ctx, "absolutizeSrcsetForBase", function (value) {
      return String(value || "");
    });
    const getAudioTelemetryNow = method(ctx, "getAudioTelemetryNow", function () {
      return Date.now();
    });
    const trackAudioRuntimeEvent = method(ctx, "trackAudioRuntimeEvent");
    const recordCacheObservation = method(ctx, "recordCacheObservation");
    const parseSrcsetCandidates = method(ctx, "parseSrcsetCandidates", function () {
      return [];
    });
    const normalizeUrlAgainstBase = method(ctx, "normalizeUrlAgainstBase", function (value) {
      return String(value || "");
    });
    const normalizeCoverUrl = method(ctx, "normalizeCoverUrl", function (value) {
      return String(value || "");
    });
    const rememberAlbumCoverImage = method(ctx, "rememberAlbumCoverImage");
    const saveCurrentScrollPositionInHistory = method(ctx, "saveCurrentScrollPositionInHistory");
    const commitSpaHistoryState = method(ctx, "commitSpaHistoryState", function () {
      return { ok: true, mode: "none", skipped: true, errorName: "" };
    });
    const getAlbumNameFromUrlLike = method(ctx, "getAlbumNameFromUrlLike", function () {
      return "";
    });
    const getCurrentAlbumTitle = method(ctx, "getCurrentAlbumTitle", function () {
      return "";
    });
    const createAlbumOpenTelemetryContext = method(ctx, "createAlbumOpenTelemetryContext", function () {
      return null;
    });
    const finishAlbumOpenTelemetry = method(ctx, "finishAlbumOpenTelemetry");
    const initPage = method(ctx, "initPage", function () {
      return Promise.resolve();
    });
    const resumeLiveHomeRoute = method(ctx, "resumeLiveHomeRoute");
    const logAudioRuntimeAlbumSwitch = method(ctx, "logAudioRuntimeAlbumSwitch");
    const getScrollFromHistoryState = method(ctx, "getScrollFromHistoryState", function () {
      return { x: 0, y: 0 };
    });
    const loadSpaPageDocument = method(ctx, "loadSpaPageDocument", function () {
      return Promise.resolve(null);
    });
    const releasePwaCoverHold = method(ctx, "releasePwaCoverHold");
    const disableNowPlayingOverlayUi = method(ctx, "disableNowPlayingOverlayUi");
    const syncPersistentUiAfterSpaSwap = method(ctx, "syncPersistentUiAfterSpaSwap");
    const isStandaloneDisplayMode = method(ctx, "isStandaloneDisplayMode", function () {
      return false;
    });
    const isIosDevice = method(ctx, "isIosDevice", function () {
      return false;
    });
    const isAndroidDevice = method(ctx, "isAndroidDevice", function () {
      return false;
    });
    const getServiceWorkerReportedVersion = method(ctx, "getServiceWorkerReportedVersion", function () {
      return "";
    });
    const PWA_SWAP_POLICY_STORAGE_KEY = "infra:pwa-swap-policy";

    const SPA_RUNTIME_BODY_CLASSES = new Set([
      "has-mobile-player",
      "now-playing-open",
      "is-transport-interacting",
      "ios-device",
      "favorites-view-open"
    ]);

    function sanitizeSpaBodyClassName(value) {
      return String(value || "")
        .split(/\s+/)
        .filter(function (name) {
          return Boolean(name && !SPA_RUNTIME_BODY_CLASSES.has(name));
        })
        .join(" ");
    }

    function sanitizeSpaSnapshotRuntimeState(clone) {
      if (!clone || typeof clone.querySelector !== "function") return;
      const body = clone.querySelector("body");
      if (body) body.className = sanitizeSpaBodyClassName(body.className);
      clone
        .querySelectorAll(
          ".favorites-view, [data-album-favorite-toolbar], [data-track-favorite], [data-track-select]"
        )
        .forEach(function (node) {
          node.remove();
        });
      clone
        .querySelectorAll(
          ".favorites-selecting, .album-favorite-selecting, .is-dragging, .is-drop-before, .is-drop-after"
        )
        .forEach(function (node) {
          node.classList.remove(
            "favorites-selecting",
            "album-favorite-selecting",
            "is-dragging",
            "is-drop-before",
            "is-drop-after"
          );
        });
      if (clone.classList) {
        clone.classList.remove(
          "now-playing-open",
          "pwa-native-swap",
          "pwa-swap-active",
          "pwa-home-restore-active"
        );
      }
    }

    function runPersistentUiPrepaintSync() {
      spaState.prepaintSyncActive = true;
      try {
        syncPersistentUiAfterSpaSwap({ reason: "spa_prepaint" });
      } finally {
        spaState.prepaintSyncActive = false;
      }
    }

    function isMobilePwaCoverNavigation() {
      const standalone = Boolean(isStandaloneDisplayMode());
      if (!standalone) return false;
      const mobileDevice = Boolean(isIosDevice() || isAndroidDevice());
      const mobileViewport =
        typeof window.matchMedia === "function"
          ? window.matchMedia("(max-width: 980px)").matches
          : window.innerWidth <= 980;
      return Boolean(mobileDevice || mobileViewport);
    }

    function isCompactCoverNavigation() {
      if (isMobilePwaCoverNavigation()) return true;
      return typeof window.matchMedia === "function"
        ? window.matchMedia("(max-width: 980px)").matches
        : window.innerWidth <= 980;
    }

    function getPwaSwapPolicy() {
      let requested = "";
      try {
        const current = new URL(window.location.href);
        requested = String(current.searchParams.get("pwa-swap") || "")
          .trim()
          .toLowerCase();
      } catch (_err) {
        requested = "";
      }
      if (requested === "view" || requested === "view_transition") requested = "view_transition";
      else if (requested === "simple" || requested === "instant") requested = "simple";
      else requested = "";

      if (requested) {
        try {
          window.sessionStorage.setItem(PWA_SWAP_POLICY_STORAGE_KEY, requested);
        } catch (_err) {
          // The explicit URL choice remains valid even when storage is unavailable.
        }
        return requested;
      }

      try {
        const stored = String(window.sessionStorage.getItem(PWA_SWAP_POLICY_STORAGE_KEY) || "");
        if (stored === "view_transition" || stored === "simple") return stored;
      } catch (_err) {
        // Default below.
      }

      // The simple atomic swap avoids an extra compositor snapshot on iOS. The
      // native path remains available as a same-device comparison control.
      return "simple";
    }

    function setSpaSwapPaintLock(active) {
      const root = document.documentElement;
      if (!root || !root.classList) return;
      if (typeof root.classList.toggle === "function") {
        root.classList.toggle("pwa-swap-active", Boolean(active));
      } else if (active && typeof root.classList.add === "function") {
        root.classList.add("pwa-swap-active");
      } else if (!active && typeof root.classList.remove === "function") {
        root.classList.remove("pwa-swap-active");
      }
    }

    function buildSpaSnapshotHtml() {
      const docEl = document.documentElement;
      if (!docEl || !document.body) return "";

      const clone = docEl.cloneNode(true);
      if (!clone || typeof clone.querySelector !== "function") return "";

      const persistRoot = clone.querySelector("#infraSpaPersist");
      if (persistRoot) persistRoot.remove();
      const installModal = clone.querySelector("#infraPwaInstallModal");
      if (installModal) installModal.remove();
      clone.querySelectorAll(".spa-route-layer").forEach(function (layer) {
        const state = String(layer.getAttribute("data-spa-route-state") || "");
        if (state && state !== "current") {
          layer.remove();
          return;
        }
        layer.classList.remove("is-staged", "is-retained-source", "is-promoted");
        layer.removeAttribute("aria-hidden");
        layer.removeAttribute("inert");
        layer.style.removeProperty("--spa-route-offset-y");
        // Animations en cours (arrivée d'une fiche, geste du bord, glisser entre onglets) : la copie
        // repart toujours d'un écran en place, opaque, non assombri (12/11/2026).
        ["transform", "filter", "opacity", "z-index", "will-change", "transition"].forEach(function (name) {
          layer.style.removeProperty(name);
        });
        layer.querySelectorAll(":scope > .spa-dim").forEach(function (veil) {
          veil.remove();
        });
        ["data-spa-receded", "data-spa-retained-top", "data-spa-push-exit", "data-spa-swiped-out"].forEach(
          function (name) {
            layer.removeAttribute(name);
          }
        );
        layer.querySelectorAll("main").forEach(function (main) {
          ["transform", "opacity", "will-change", "transition"].forEach(function (name) {
            main.style.removeProperty(name);
          });
        });
        layer.setAttribute("data-spa-route-state", "current");
      });
      const routeHost = clone.querySelector("#infraSpaRouteHost");
      if (routeHost) routeHost.classList.remove("is-handoff-active");
      sanitizeSpaSnapshotRuntimeState(clone);

      return `<!DOCTYPE html>\n${clone.outerHTML}`;
    }

    function snapshotCurrentSpaPage(urlLike) {
      if (!spaState.enabled) return;
      const html = buildSpaSnapshotHtml();
      if (!html) return;
      const target = urlLike || spaState.currentUrl || window.location.href;
      setSpaCachedHtml(target, html);
    }

    function getComparableSpaUrl(urlLike) {
      try {
        const url = new URL(String(urlLike || ""), window.location.href);
        return `${url.origin}${url.pathname}${url.search}`;
      } catch (_err) {
        return "";
      }
    }

    function findAlbumCardByUrl(root, urlLike) {
      if (!root || typeof root.querySelectorAll !== "function") return null;
      const target = getComparableSpaUrl(urlLike);
      if (!target) return null;
      return (
        Array.from(root.querySelectorAll("a.album-card[href]")).find(function (card) {
          return getComparableSpaUrl(card.getAttribute("href")) === target;
        }) || null
      );
    }

    function captureLiveHomeRoute(targetUrl, renderedUrl) {
      if (!document.body.classList.contains("home-screen")) return null;
      // Albums et playlists (INFRA, 09/11/2026) : l'accueil reste en mémoire pour revenir
      // sans le recharger (sinon les pochettes repartent vides et la page bouge).
      if (!/\/(?:music|playlists)\/[^/]+\.html$/i.test(String((targetUrl && targetUrl.pathname) || "")))
        return null;
      if (String(window.location.search || "").includes("edit=1")) return null;

      const cards = Array.from(document.querySelectorAll("a.album-card[href]"));
      const targetCard = findAlbumCardByUrl(document, targetUrl && targetUrl.href);
      const priorityCards = [];
      const seenCards = new Set();
      function addCard(card) {
        if (!card || seenCards.has(card)) return;
        seenCards.add(card);
        priorityCards.push(card);
      }

      cards.forEach(function (card) {
        const rect = card.getBoundingClientRect();
        if (rect.bottom > -24 && rect.top < window.innerHeight + 24) addCard(card);
      });
      const targetIndex = targetCard ? cards.indexOf(targetCard) : -1;
      if (targetIndex >= 0) {
        addCard(cards[targetIndex - 1]);
        addCard(targetCard);
        addCard(cards[targetIndex + 1]);
      }

      const coverStates = priorityCards
        .slice(0, 5)
        .map(function (card) {
          const image = card.querySelector("img.album-cover");
          const rect = card.getBoundingClientRect();
          const imageRect = image ? image.getBoundingClientRect() : rect;
          let borderRadius = "6px";
          try {
            borderRadius = image ? window.getComputedStyle(image).borderRadius || borderRadius : borderRadius;
          } catch (_err) {
            borderRadius = "6px";
          }
          return {
            href: getComparableSpaUrl(card.getAttribute("href")),
            source: image ? preferPwaCoverSource(image.src || "") : "",
            displayWidth: image ? Math.max(1, Math.round(imageRect.width)) : 0,
            displayHeight: image ? Math.max(1, Math.round(imageRect.height)) : 0,
            viewportLeft: Math.round(imageRect.left),
            viewportTop: Math.round(imageRect.top),
            borderRadius
          };
        })
        .filter(function (state) {
          return Boolean(state.href && state.source);
        });

      const targetRect = targetCard ? targetCard.getBoundingClientRect() : null;
      const documentHeight = Math.max(
        document.documentElement ? document.documentElement.scrollHeight : 0,
        document.body ? document.body.scrollHeight : 0,
        window.innerHeight || 0
      );
      const currentRoute = document.querySelector(
        "#infraSpaRouteHost .spa-route-layer[data-spa-route-state='current']"
      );
      const frozenResourceCount = currentRoute
        ? freezeLiveHomeResourceUrls(currentRoute, renderedUrl && renderedUrl.href)
        : 0;
      return {
        kind: "home",
        url: getComparableSpaUrl(renderedUrl && renderedUrl.href),
        title: document.title,
        bodyClassName: sanitizeSpaBodyClassName(document.body.className),
        scrollX: Math.max(0, Math.round(window.scrollX || window.pageXOffset || 0)),
        scrollY: Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0)),
        documentHeight: Math.max(0, Math.round(documentHeight)),
        anchorHref: getComparableSpaUrl(targetUrl && targetUrl.href),
        anchorViewportTop: targetRect ? Math.round(targetRect.top) : null,
        coverStates,
        visibleImages: collectVisibleRouteImages(currentRoute),
        frozenResourceCount,
        layer: currentRoute,
        fragment: null
      };
    }

    // Images à l'écran au moment de quitter l'accueil (pochettes d'albums, collages de
    // playlists, vignettes) : elles seront décodées avant de réafficher l'accueil.
    function collectVisibleRouteImages(root) {
      if (!root || typeof root.querySelectorAll !== "function") return [];
      const viewportHeight = window.innerHeight || 0;
      return Array.from(root.querySelectorAll("img"))
        .filter(function (image) {
          if (!image.getAttribute("src") && !image.getAttribute("srcset")) return false;
          const rect = image.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.bottom > -24 && rect.top < viewportHeight + 24;
        })
        .slice(0, 32);
    }

    // Pile d'écrans, lot Nav-2 (INFRA, 11/11/2026) : une fiche album/playlist quittée pour une autre
    // reste peinte dessous, comme l'accueil. Le retour la réaffiche telle quelle (même page, même place).
    const SPA_ROUTE_PAGE_PATTERN = /\/(?:music|playlists)\/[^/]+\.html$/i;
    // 5 écrans au plus : l'écran affiché + 4 gardés dessous ; au-delà, le plus ancien est libéré.
    const SPA_ROUTE_STACK_LIMIT = 4;

    function getRouteStack() {
      if (!Array.isArray(spaState.routeStack)) spaState.routeStack = [];
      return spaState.routeStack;
    }

    function clearRouteStack() {
      getRouteStack().length = 0;
      spaState.liveHomeRoute = null;
    }

    function getRouteDisplayName(root) {
      const heading = root && typeof root.querySelector === "function" ? root.querySelector("h1") : null;
      if (!heading) return "";
      return String(heading.getAttribute("aria-label") || heading.textContent || "")
        .replace(/\s+/g, " ")
        .trim();
    }

    function capturePageRoute(targetUrl, renderedUrl) {
      if (document.body.classList.contains("home-screen")) return null;
      if (!SPA_ROUTE_PAGE_PATTERN.test(String((targetUrl && targetUrl.pathname) || ""))) return null;
      if (!SPA_ROUTE_PAGE_PATTERN.test(String((renderedUrl && renderedUrl.pathname) || ""))) return null;
      if (String(window.location.search || "").includes("edit=1")) return null;
      const currentRoute = document.querySelector(
        "#infraSpaRouteHost .spa-route-layer[data-spa-route-state='current']"
      );
      if (!currentRoute || currentRoute.classList.contains("home-screen")) return null;
      return {
        kind: "page",
        url: getComparableSpaUrl(renderedUrl.href),
        href: renderedUrl.href,
        name: getRouteDisplayName(currentRoute),
        title: document.title,
        bodyClassName: sanitizeSpaBodyClassName(document.body.className),
        scrollX: Math.max(0, Math.round(window.scrollX || window.pageXOffset || 0)),
        scrollY: Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0)),
        anchorHref: "",
        anchorViewportTop: null,
        coverStates: [],
        visibleImages: collectVisibleRouteImages(currentRoute),
        frozenResourceCount: freezeLiveHomeResourceUrls(currentRoute, renderedUrl.href),
        // Liste de titres de la fiche (album-player-ui.js) : remise en place au retour.
        audioUi: audioState.ui || null,
        layer: currentRoute,
        fragment: null
      };
    }

    // Bouton retour d'une fiche : au nom de l'écran du dessous (« ‹ ABRICOTS », « ‹ INFRA ☾ »),
    // sinon « ‹ Bibliothèque » (maquette V7). Lu par album-player-ui.js (data-back-label) et
    // par le retour de page-init.js (data-back-href).
    function labelRouteBackLink(route, below) {
      const back = route && route.querySelector ? route.querySelector(".page > .back, .back") : null;
      if (!back) return;
      const label = below && below.kind === "page" && below.name ? below.name : "";
      if (label) {
        back.setAttribute("data-back-label", label);
        back.setAttribute("data-back-href", below.href);
      } else {
        back.removeAttribute("data-back-label");
        back.removeAttribute("data-back-href");
      }
      if (back.hasAttribute("data-bib-back")) {
        const textNode = Array.from(back.childNodes).find(function (node) {
          return node.nodeType === 3;
        });
        const text = label || "Bibliothèque";
        if (textNode) textNode.nodeValue = text;
        else back.appendChild(document.createTextNode(text));
      }
    }

    // Ordre des couches (lot Nav-2) : l'écran affiché est le PREMIER du document, pour que le code
    // des fiches (document.querySelector(".tracks"), getElementById…) trouve la fiche affichée et non
    // une fiche gardée dessous. Les écrans gardés suivent, du plus récent au plus ancien ; leur ordre
    // d'affichage est donné par z-index (le plus récent juste sous l'écran affiché).
    // Maquette V7, point 2 (INFRA, 11/11/2026) : une fiche ouverte depuis une autre fiche arrive par la
    // droite ; celle du dessous recule de 28 % et s'assombrit (luminosité 0,78). Le retour fait l'inverse.
    // Animations du navigateur (element.animate) : les transitions CSS de ces couches sont coupées
    // (styles.css, pwa-swap-active et état « retained »).
    const SPA_PUSH_MS = 320;
    const SPA_PUSH_EASE = "cubic-bezier(.2,.8,.2,1)";
    // Assombrissement par un voile (15/12/2026) au lieu de filter: brightness(0.78) : même couleur,
    // sans repeindre tout l'écran à chaque image (styles.css, .spa-dim).
    const SPA_RECEDED_DIM = 0.22;

    function spaDimVeil(layer) {
      let veil = layer.querySelector(":scope > .spa-dim");
      if (!veil) {
        veil = document.createElement("div");
        veil.className = "spa-dim";
        veil.setAttribute("aria-hidden", "true");
        layer.appendChild(veil);
      }
      return veil;
    }

    function spaReducedMotion() {
      return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }

    function recededTransform(layer, ratio) {
      const top = Number(layer && layer.getAttribute("data-spa-retained-top")) || 0;
      return "translate3d(" + -28 * ratio + "%, " + top + "px, 0)";
    }

    // La fiche est posée hors écran à droite tout de suite ; l'animation ne part qu'après la première
    // image affichée. Sinon (vu dans l'app installée, simulateur 12/11/2026) le téléphone, occupé à
    // préparer la fiche, finissait l'animation avant d'afficher quoi que ce soit : arrivée d'un coup.
    function animatePushArrival(destination, under) {
      if (!destination || !under || spaReducedMotion() || typeof destination.animate !== "function") return;
      under.setAttribute("data-spa-receded", "");
      destination.style.transform = "translate3d(100%, 0, 0)";
      let started = false;
      let settleArrival = null;
      // Attendu par hydrateSpaRoute : la fiche n'est préparée qu'une fois arrivée (au plus ~1,2 s).
      spaState.pushArrivalDone = new Promise(function (resolve) {
        settleArrival = resolve;
        window.setTimeout(resolve, 700 + SPA_PUSH_MS + 200);
      });
      const start = function () {
        if (started) return;
        started = true;
        if (!destination.isConnected) {
          settleArrival();
          return;
        }
        const arrival = destination.animate(
          [{ transform: "translate3d(100%, 0, 0)" }, { transform: "translate3d(0, 0, 0)" }],
          {
            duration: SPA_PUSH_MS,
            easing: SPA_PUSH_EASE
          }
        );
        arrival.onfinish = settleArrival;
        arrival.oncancel = settleArrival;
        destination.style.transform = "";
        if (!under.isConnected || !under.hasAttribute("data-spa-receded")) return;
        under.animate([{ transform: recededTransform(under, 0) }, { transform: recededTransform(under, 1) }], {
          duration: SPA_PUSH_MS,
          easing: SPA_PUSH_EASE
        });
        under.style.transform = recededTransform(under, 1);
        const veil = spaDimVeil(under);
        veil.animate([{ opacity: 0 }, { opacity: SPA_RECEDED_DIM }], {
          duration: SPA_PUSH_MS,
          easing: SPA_PUSH_EASE
        });
        veil.style.opacity = String(SPA_RECEDED_DIM);
      };
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(start);
      });
      window.setTimeout(start, 700); // filet : images du navigateur suspendues (onglet caché)
    }

    function syncRetainedLayerOrder(routeHost) {
      if (!routeHost || typeof routeHost.querySelectorAll !== "function") return;
      routeHost
        .querySelectorAll(".spa-route-layer[data-spa-route-state='retained']")
        .forEach(function (layer, index) {
          layer.style.zIndex = String(-1 - index);
        });
    }

    function findRetainedRouteIndex(urlLike) {
      const target = getComparableSpaUrl(urlLike);
      const stack = getRouteStack();
      for (let index = stack.length - 1; index >= 0; index -= 1) {
        const route = stack[index];
        if (!route || route.url !== target) continue;
        const connectedLayer = Boolean(route.layer && route.layer.isConnected);
        const detachedFragment = Boolean(route.fragment && route.fragment.childNodes.length);
        if (connectedLayer || detachedFragment) return index;
      }
      return -1;
    }

    function canRestoreLiveHomeRoute(urlLike) {
      return findRetainedRouteIndex(urlLike) >= 0;
    }

    function freezeLiveHomeResourceUrls(root, baseUrl) {
      if (!root || typeof root.querySelectorAll !== "function") return 0;
      let frozen = 0;

      root.querySelectorAll("[data-cover-src], [data-app-cover-src]").forEach(function (element) {
        const attribute = element.hasAttribute("data-cover-src") ? "data-cover-src" : "data-app-cover-src";
        const value = String(element.getAttribute(attribute) || "").trim();
        if (!value) return;
        element.setAttribute(attribute, normalizeUrlAgainstBase(value, baseUrl));
        frozen += 1;
      });
      root.querySelectorAll("[data-cover-srcset], [data-app-cover-srcset]").forEach(function (element) {
        const attribute = element.hasAttribute("data-cover-srcset")
          ? "data-cover-srcset"
          : "data-app-cover-srcset";
        const value = String(element.getAttribute(attribute) || "").trim();
        if (!value) return;
        element.setAttribute(attribute, absolutizeSrcsetForBase(value, baseUrl));
        frozen += 1;
      });
      root.querySelectorAll("img[src], source[src]").forEach(function (element) {
        const value = String(element.getAttribute("src") || "").trim();
        if (!value) return;
        element.setAttribute("src", normalizeUrlAgainstBase(value, baseUrl));
        frozen += 1;
      });
      root.querySelectorAll("[srcset]").forEach(function (element) {
        const value = String(element.getAttribute("srcset") || "").trim();
        if (!value) return;
        element.setAttribute("srcset", absolutizeSrcsetForBase(value, baseUrl));
        frozen += 1;
      });
      root.querySelectorAll("video[poster]").forEach(function (element) {
        const value = String(element.getAttribute("poster") || "").trim();
        if (!value) return;
        element.setAttribute("poster", normalizeUrlAgainstBase(value, baseUrl));
        frozen += 1;
      });
      return frozen;
    }

    function lockLiveHomeCover(image, state, index) {
      if (!image || !state || !state.source) return;
      if (!String(image.getAttribute("src") || "").trim()) {
        image.setAttribute("src", String(state.source));
      }
      image.setAttribute("loading", "eager");
      image.setAttribute("decoding", "async");
      image.setAttribute("fetchpriority", index === 0 ? "high" : "auto");
      image.dataset.spaCoverLocked = "1";
    }

    function prepareLiveHomeRouteCovers(route) {
      const states = Array.isArray(route && route.coverStates) ? route.coverStates : [];
      const routeRoot =
        route && route.layer && route.layer.isConnected ? route.layer : route && route.fragment;
      if (!routeRoot) {
        return Promise.resolve({ requested: 0, decoded: 0, timedOut: false });
      }

      const lockedImages = states
        .map(function (state, index) {
          const card = findAlbumCardByUrl(routeRoot, state.href);
          const image = card && card.querySelector("img.album-cover");
          if (image) lockLiveHomeCover(image, state, index);
          return image;
        })
        .filter(Boolean);
      // Toutes les images qui étaient à l'écran, pas seulement 2 pochettes (INFRA, 09/11/2026) :
      // une image « chargée » (complete) n'est pas forcément décodée ; sans décodage, iOS
      // peut afficher une case blanche le temps d'une trame au retour.
      const visibleImages = Array.isArray(route && route.visibleImages) ? route.visibleImages : [];
      const images = Array.from(
        new Set(
          lockedImages.concat(
            visibleImages.filter(function (image) {
              return image && typeof routeRoot.contains === "function" && routeRoot.contains(image);
            })
          )
        )
      );
      if (!images.length) {
        return Promise.resolve({ requested: 0, decoded: 0, timedOut: false });
      }

      let decoded = 0;
      let timeoutId = 0;
      let timedOut = false;
      const decodePromise = Promise.all(
        images.map(function (image) {
          return decodeSpaImage(image).then(function (ready) {
            if (ready) decoded += 1;
            return ready;
          });
        })
      );
      const timeoutPromise = new Promise(function (resolve) {
        timeoutId = window.setTimeout(function () {
          timedOut = true;
          resolve();
        }, 300);
      });

      return Promise.race([decodePromise, timeoutPromise]).then(function () {
        if (timeoutId) window.clearTimeout(timeoutId);
        return {
          requested: images.length,
          decoded,
          timedOut
        };
      });
    }

    function parseSpaDocument(html) {
      if (spaRouterApi && typeof spaRouterApi.parseDocument === "function") {
        return spaRouterApi.parseDocument(html);
      }
      const raw = String(html || "");
      if (!raw) return null;
      const parser = new DOMParser();
      const doc = parser.parseFromString(raw, "text/html");
      return doc && doc.body ? doc : null;
    }

    function buildSpaDocumentFragment(doc) {
      const fragment = document.createDocumentFragment();
      Array.from(doc.body ? doc.body.childNodes : []).forEach((node) => {
        if (node.nodeName === "SCRIPT") return;
        fragment.appendChild(document.importNode(node, true));
      });
      return fragment;
    }

    function getSpaCriticalImages(fragment, limit) {
      if (!fragment || typeof fragment.querySelectorAll !== "function") return [];
      const maxImages = Math.max(1, Number(limit) || 8);
      return Array.from(fragment.querySelectorAll("img"))
        .filter(function (img, index) {
          if (img.classList.contains("cover")) return true;
          if (img.classList.contains("album-cover") && index < 8) return true;
          if (String(img.getAttribute("loading") || "").toLowerCase() === "eager") return true;
          if (String(img.getAttribute("fetchpriority") || "").toLowerCase() === "high") return true;
          return false;
        })
        .slice(0, maxImages);
    }

    function decodeSpaImage(img) {
      if (!img) return Promise.resolve(false);
      if (!img.getAttribute("src") && !img.getAttribute("srcset")) return Promise.resolve(false);
      try {
        if (typeof img.decode === "function") {
          return img.decode().then(
            function () {
              return true;
            },
            function () {
              return false;
            }
          );
        }
      } catch (_err) {
        return Promise.resolve(false);
      }
      return Promise.resolve(Boolean(img.complete));
    }

    function decodeSpaCriticalImages(fragment, telemetry, options) {
      const opts = options || {};
      const imageLimit = Math.max(1, Number(opts.imageLimit) || 8);
      const timeoutMs = Math.max(50, Number(opts.timeoutMs) || 150);
      const images = getSpaCriticalImages(fragment, imageLimit);
      const startedAt = getAudioTelemetryNow();
      if (!images.length) {
        trackAudioRuntimeEvent(
          "cover_decode_duration",
          Object.assign({}, telemetry || {}, {
            image_count: 0,
            decoded_count: 0,
            timed_out: false,
            duration_ms: 0
          })
        );
        return Promise.resolve();
      }

      let timeoutId = 0;
      let timedOut = false;
      let decodedCount = 0;
      let settledCount = 0;
      const decodePromise = Promise.all(
        images.map(function (image) {
          return decodeSpaImage(image).then(function (decoded) {
            settledCount += 1;
            if (decoded) decodedCount += 1;
            return decoded;
          });
        })
      ).then(function () {
        return {
          decodedCount,
          settledCount
        };
      });
      const timeoutPromise = new Promise(function (resolve) {
        timeoutId = window.setTimeout(function () {
          timedOut = true;
          resolve({ decodedCount, settledCount });
        }, timeoutMs);
      });

      return Promise.race([decodePromise, timeoutPromise])
        .then(function (result) {
          if (timeoutId) window.clearTimeout(timeoutId);
          trackAudioRuntimeEvent(
            "cover_decode_duration",
            Object.assign({}, telemetry || {}, {
              image_count: images.length,
              decoded_count: result && Number.isFinite(result.decodedCount) ? result.decodedCount : 0,
              settled_count: result && Number.isFinite(result.settledCount) ? result.settledCount : 0,
              timed_out: timedOut,
              duration_ms: Math.max(0, Math.round(getAudioTelemetryNow() - startedAt))
            })
          );
        })
        .catch(function () {
          if (timeoutId) window.clearTimeout(timeoutId);
          trackAudioRuntimeEvent(
            "cover_decode_duration",
            Object.assign({}, telemetry || {}, {
              image_count: images.length,
              decoded_count: 0,
              timed_out: false,
              error_name: "decode_error",
              duration_ms: Math.max(0, Math.round(getAudioTelemetryNow() - startedAt))
            })
          );
        });
    }

    function getSpaAlbumCoverImage(fragment) {
      if (!fragment || typeof fragment.querySelector !== "function") return null;
      return fragment.querySelector(".album-layout .cover");
    }

    function getImagePreferredSrc(img, sourceUrl, _options) {
      if (!img) return "";
      const canonicalWidth = 1200;
      const srcset = String(img.getAttribute("srcset") || "").trim();
      if (srcset) {
        const candidates = parseSrcsetCandidates(srcset).filter(function (candidate) {
          return Boolean(candidate && candidate.src);
        });
        if (candidates.length) {
          return normalizeCoverUrl(
            normalizeUrlAgainstBase(candidates[candidates.length - 1].src, sourceUrl || window.location.href),
            { width: canonicalWidth }
          );
        }
      }
      const src = String(img.getAttribute("src") || "").trim();
      return src
        ? normalizeCoverUrl(normalizeUrlAgainstBase(src, sourceUrl || window.location.href), {
            width: canonicalWidth
          })
        : "";
    }

    function preferPwaCoverSource(source) {
      const value = String(source || "").trim();
      return value ? normalizeCoverUrl(value, { width: 1200 }) : "";
    }

    function lockSpaCoverSource(image, sourceUrl, _preferredWidth) {
      if (!image) return "";
      const width = 1200;
      const target = getImagePreferredSrc(image, sourceUrl, { preferredWidth: width });
      if (!target) return "";
      const currentSource = String(image.getAttribute("src") || "").trim();
      const normalizedCurrent = currentSource
        ? normalizeCoverUrl(normalizeUrlAgainstBase(currentSource, sourceUrl || window.location.href), {
            width
          })
        : "";
      if (normalizedCurrent !== target) image.setAttribute("src", target);
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
      image.setAttribute("loading", "eager");
      // This is the single route-critical hero image. Present it in the same
      // paint as the album content; async decoding is kept for Home-grid images.
      image.setAttribute("decoding", "sync");
      image.setAttribute("fetchpriority", "high");
      image.dataset.spaCoverLocked = "1";
      return target;
    }

    function lockSpaHomeCoverSources(fragment, sourceUrl, limit) {
      if (!fragment || typeof fragment.querySelectorAll !== "function") return 0;
      const maxImages = Math.max(1, Number(limit) || 4);
      const width = 1200;
      return Array.from(fragment.querySelectorAll("img.album-cover"))
        .slice(0, maxImages)
        .reduce(function (count, image, index) {
          // Responsive Home cards can decode the browser's selected resource.
          // Only the album hero requires a single locked canonical source.
          const locked = image.getAttribute("srcset") || lockSpaCoverSource(image, sourceUrl, width);
          if (locked && index > 0) image.setAttribute("fetchpriority", "auto");
          return count + (locked ? 1 : 0);
        }, 0);
    }

    function waitForSpaAlbumCoverReady(fragment, sourceUrl, telemetry) {
      const image = getSpaAlbumCoverImage(fragment);
      const startedAt = getAudioTelemetryNow();
      if (!image) {
        trackAudioRuntimeEvent(
          "cover_decode_duration",
          Object.assign({}, telemetry || {}, {
            image_count: 0,
            decoded_count: 0,
            timed_out: false,
            album_cover_only: true,
            duration_ms: 0
          })
        );
        return Promise.resolve();
      }

      const pwaCoverMode = isCompactCoverNavigation();
      const coverWidth = 1200;
      const target = getImagePreferredSrc(image, sourceUrl, {
        preferredWidth: coverWidth
      });
      // Keep the source route visible on every client until the destination cover
      // is decoded. Even a short desktop timeout can expose an empty hero frame.
      const timeoutMs = 0;
      if (!target) {
        trackAudioRuntimeEvent(
          "cover_decode_duration",
          Object.assign({}, telemetry || {}, {
            image_count: 1,
            decoded_count: 0,
            timed_out: false,
            album_cover_only: true,
            duration_ms: 0
          })
        );
        return Promise.resolve();
      }
      lockSpaCoverSource(image, sourceUrl, coverWidth);

      function rememberReady(urlValue, imageValue) {
        if (!urlValue) return;
        rememberAlbumCoverImage(urlValue, imageValue);
        if (
          !imageValue &&
          audioState.albumCoverReadyUrls &&
          typeof audioState.albumCoverReadyUrls.add === "function"
        ) {
          audioState.albumCoverReadyUrls.add(urlValue);
        }
      }

      function finish(decoded, timedOut, cacheHint) {
        let displayPixels = 0;
        try {
          const rect = image.getBoundingClientRect();
          displayPixels = Math.round(
            Math.max(rect.width, rect.height) * Math.max(1, window.devicePixelRatio || 1)
          );
        } catch (_err) {
          displayPixels = 0;
        }
        trackAudioRuntimeEvent(
          "cover_decode_duration",
          Object.assign({}, telemetry || {}, {
            image_count: 1,
            decoded_count: decoded ? 1 : 0,
            timed_out: Boolean(timedOut),
            album_cover_only: true,
            pwa_cover_mode: Boolean(pwaCoverMode),
            target_width: coverWidth,
            cover_natural_width: Number(image.naturalWidth) || (decoded ? coverWidth : 0),
            cover_display_px: displayPixels,
            cache_hint: cacheHint || "unknown",
            duration_ms: Math.max(0, Math.round(getAudioTelemetryNow() - startedAt))
          })
        );
      }

      const targetReady = Boolean(
        audioState.albumCoverReadyUrls && audioState.albumCoverReadyUrls.has(target)
      );

      if (!pwaCoverMode && targetReady) {
        finish(true, false, "memory");
        return Promise.resolve();
      }

      if (!pwaCoverMode && image.complete && image.naturalWidth > 0) {
        finish(true, false, "memory");
        return Promise.resolve();
      }

      const waitForDecode = function (cacheHint) {
        return new Promise(function (resolve) {
          let settled = false;
          let timeoutId = 0;
          let decodeStarted = false;
          function done(decoded, timedOut) {
            if (settled) return;
            settled = true;
            if (timeoutId) window.clearTimeout(timeoutId);
            image.removeEventListener("load", handleLoad);
            image.removeEventListener("error", handleError);
            if (decoded) rememberReady(target, image);
            finish(decoded, timedOut, cacheHint);
            resolve(Boolean(decoded));
          }
          function startDecode() {
            if (decodeStarted || typeof image.decode !== "function") return;
            decodeStarted = true;
            image.decode().then(
              function () {
                done(true, false);
              },
              function () {
                if (image.complete && image.naturalWidth > 0) done(true, false);
              }
            );
          }
          function handleLoad() {
            if (typeof image.decode === "function") {
              startDecode();
              return;
            }
            done(true, false);
          }
          function handleError() {
            done(false, false);
          }
          if (timeoutMs > 0) {
            timeoutId = window.setTimeout(function () {
              done(false, true);
            }, timeoutMs);
          }
          image.addEventListener("load", handleLoad);
          image.addEventListener("error", handleError);
          if (image.complete && image.naturalWidth > 0) {
            done(true, false);
            return;
          }
          startDecode();
        });
      };

      const waitWithCacheHint = function () {
        if (typeof caches !== "undefined" && caches.open) {
          return caches
            .open(COVERS_CACHE_NAME)
            .then(function (cache) {
              return cache.match(target).then(function (cached) {
                recordCacheObservation("cover", cached ? "hit" : "miss");
                if (cached) return waitForDecode("cache");
                return waitForDecode("network");
              });
            })
            .catch(function () {
              return waitForDecode("unknown");
            });
        }
        return waitForDecode("unknown");
      };

      if (pwaCoverMode && targetReady) return waitForDecode("memory");

      // Navigation only waits for the destination album cover. A global session
      // warmup here delayed the page for unrelated covers and competed with audio.
      return waitWithCacheHint();
    }

    function getPaintImageState(image) {
      if (!image) {
        return {
          present: false,
          complete: false,
          naturalWidth: 0,
          currentSrc: ""
        };
      }
      let currentSrc = String(image.currentSrc || image.src || "");
      try {
        currentSrc = new URL(currentSrc, window.location.href).pathname;
      } catch (_err) {
        // Keep the raw value.
      }
      return {
        present: true,
        complete: Boolean(image.complete && image.naturalWidth > 0),
        naturalWidth: Number(image.naturalWidth) || 0,
        currentSrc
      };
    }

    function getRenderedCoverGeometry(image) {
      if (!image || typeof image.getBoundingClientRect !== "function") {
        return {
          cover_render_width_px: 0,
          cover_render_height_px: 0,
          cover_aspect_ratio_milli: 0,
          cover_geometry_ok: true,
          cover_object_fit: ""
        };
      }
      const rect = image.getBoundingClientRect();
      const width = Math.max(0, Math.round(Number(rect.width) || 0));
      const height = Math.max(0, Math.round(Number(rect.height) || 0));
      const ratioMilli = width > 0 && height > 0 ? Math.round((width / height) * 1000) : 0;
      let objectFit = "";
      try {
        objectFit = String(window.getComputedStyle(image).objectFit || "");
      } catch (_err) {
        objectFit = "";
      }
      return {
        cover_render_width_px: width,
        cover_render_height_px: height,
        cover_aspect_ratio_milli: ratioMilli,
        cover_geometry_ok: !width || !height || Math.abs(ratioMilli - 1000) <= 10,
        cover_object_fit: objectFit
      };
    }

    function captureSpaPaintState() {
      const main = document.querySelector("main");
      const albumCoverImage = document.querySelector(".album-layout .cover");
      const albumCover = getPaintImageState(albumCoverImage);
      const albumCoverGeometry = getRenderedCoverGeometry(albumCoverImage);
      const homeCoverImages = Array.from(
        document.querySelectorAll("[data-catalog-grid='albums'] img.album-cover")
      );
      const homeCovers = homeCoverImages.slice(0, 4).map(getPaintImageState);
      const visibleHomeCovers = homeCoverImages
        .filter(function (image) {
          const rect = image.getBoundingClientRect();
          return rect.bottom > 0 && rect.top < window.innerHeight;
        })
        .map(getPaintImageState);
      const relevantCoverCount = albumCover.present ? 1 : visibleHomeCovers.length;
      const relevantCoverReadyCount = albumCover.present
        ? albumCover.complete
          ? 1
          : 0
        : visibleHomeCovers.filter(function (cover) {
            return cover.complete;
          }).length;
      let mainOpacity = null;
      try {
        mainOpacity = main ? Number.parseFloat(window.getComputedStyle(main).opacity) : null;
      } catch (_err) {
        mainOpacity = null;
      }
      return Object.assign(
        {
          paint_main_opacity: Number.isFinite(mainOpacity) ? mainOpacity : null,
          paint_album_cover_present: albumCover.present,
          paint_album_cover_complete: albumCover.complete,
          paint_album_cover_natural_width: albumCover.naturalWidth,
          paint_album_cover_src: albumCover.currentSrc,
          paint_home_cover_count: homeCovers.length,
          paint_home_cover_ready_count: homeCovers.filter(function (cover) {
            return cover.complete;
          }).length,
          paint_home_cover_srcs: homeCovers
            .map(function (cover) {
              return cover.currentSrc;
            })
            .join("|"),
          paint_visible_home_cover_count: visibleHomeCovers.length,
          paint_visible_home_cover_ready_count: visibleHomeCovers.filter(function (cover) {
            return cover.complete;
          }).length,
          paint_visible_home_cover_srcs: visibleHomeCovers
            .map(function (cover) {
              return cover.currentSrc;
            })
            .join("|"),
          paint_relevant_cover_count: relevantCoverCount,
          paint_relevant_cover_ready_count: relevantCoverReadyCount,
          paint_relevant_cover_ready:
            relevantCoverCount === 0 || relevantCoverReadyCount === relevantCoverCount,
          paint_scroll_x: Math.max(0, Math.round(window.scrollX || window.pageXOffset || 0)),
          paint_scroll_y: Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0))
        },
        albumCoverGeometry
      );
    }

    function waitForSpaFirstPaint() {
      const startedAt = getAudioTelemetryNow();
      if (typeof window.requestAnimationFrame !== "function") {
        const paintState = captureSpaPaintState();
        return Promise.resolve(
          Object.assign(
            {
              first_paint_wait_ms: 0,
              second_paint_wait_ms: 0,
              second_paint_relevant_cover_count: paintState.paint_relevant_cover_count,
              second_paint_relevant_cover_ready_count: paintState.paint_relevant_cover_ready_count,
              second_paint_relevant_cover_ready: paintState.paint_relevant_cover_ready
            },
            paintState
          )
        );
      }
      return new Promise(function (resolve) {
        window.requestAnimationFrame(function () {
          const firstPaintState = captureSpaPaintState();
          const firstPaintWaitMs = Math.max(0, Math.round(getAudioTelemetryNow() - startedAt));
          window.requestAnimationFrame(function () {
            const secondPaintState = captureSpaPaintState();
            resolve(
              Object.assign(
                {
                  first_paint_wait_ms: firstPaintWaitMs,
                  second_paint_wait_ms: Math.max(0, Math.round(getAudioTelemetryNow() - startedAt)),
                  second_paint_relevant_cover_count: secondPaintState.paint_relevant_cover_count,
                  second_paint_relevant_cover_ready_count: secondPaintState.paint_relevant_cover_ready_count,
                  second_paint_relevant_cover_ready: secondPaintState.paint_relevant_cover_ready
                },
                firstPaintState
              )
            );
          });
        });
      });
    }

    function applySpaScrollOnNextFrame(scrollState) {
      if (!scrollState) return Promise.resolve(null);
      return new Promise(function (resolve) {
        const apply = function () {
          window.scrollTo(scrollState.x, scrollState.y);
          resolve({
            x: Math.max(0, Math.round(window.scrollX || window.pageXOffset || 0)),
            y: Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0))
          });
        };
        if (typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(apply);
        } else {
          apply();
        }
      });
    }

    function nextSpaAnimationFrame() {
      if (typeof window.requestAnimationFrame !== "function") return Promise.resolve();
      return new Promise(function (resolve) {
        window.requestAnimationFrame(function () {
          resolve();
        });
      });
    }

    function getSpaRouteClassName(bodyClassName) {
      return sanitizeSpaBodyClassName(bodyClassName).split(/\s+/).filter(Boolean).join(" ");
    }

    function ensureSpaRouteHost(persistRoot) {
      let host = document.getElementById("infraSpaRouteHost");
      if (!host) {
        host = document.createElement("div");
        host.id = "infraSpaRouteHost";
        host.className = "spa-route-host";
        const routeLayer = document.createElement("div");
        routeLayer.className = `spa-route-layer ${getSpaRouteClassName(document.body.className)}`.trim();
        routeLayer.setAttribute("data-spa-route-state", "current");
        const preferredNodes = Array.from(document.body.childNodes).filter(function (node) {
          return (
            node !== persistRoot &&
            node !== host &&
            node.nodeType === 1 &&
            /^(HEADER|MAIN)$/.test(String(node.nodeName || ""))
          );
        });
        const movableNodes = preferredNodes.length
          ? preferredNodes
          : Array.from(document.body.childNodes).filter(function (node) {
              return node !== persistRoot && node !== host && String(node.nodeName || "") !== "SCRIPT";
            });
        movableNodes.forEach(function (node) {
          routeLayer.appendChild(node);
        });
        host.appendChild(routeLayer);
        if (persistRoot && persistRoot.parentNode === document.body) {
          document.body.insertBefore(host, persistRoot.nextSibling);
        } else {
          document.body.insertBefore(host, document.body.firstChild);
        }
      }
      host.classList.add("spa-route-host");
      let current =
        host.querySelector(".spa-route-layer[data-spa-route-state='current']") ||
        host.querySelector(".spa-route-layer");
      if (current) {
        current.classList.add("spa-route-layer");
        current.setAttribute("data-spa-route-state", "current");
      }
      return { host, current };
    }

    function prepareSpaRouteLayer(fragment, bodyClassName) {
      let layer =
        fragment && typeof fragment.querySelector === "function"
          ? fragment.querySelector("#infraSpaRouteHost .spa-route-layer") ||
            fragment.querySelector(".spa-route-layer")
          : null;
      const supplementalNodes =
        fragment && typeof fragment.querySelectorAll === "function"
          ? Array.from(fragment.querySelectorAll("template[id]"))
          : [];
      if (layer) {
        layer.remove();
      } else {
        layer = document.createElement("div");
        Array.from((fragment && fragment.childNodes) || []).forEach(function (node) {
          if (node.nodeType === 1 && String(node.nodeName || "") === "TEMPLATE") return;
          layer.appendChild(node);
        });
      }
      layer.className = `spa-route-layer ${getSpaRouteClassName(bodyClassName)}`.trim();
      layer.setAttribute("data-spa-route-state", "staged");
      supplementalNodes.forEach(function (node) {
        node.remove();
      });
      return { layer, supplementalNodes };
    }

    function installSpaSupplementalNodes(nodes) {
      (Array.isArray(nodes) ? nodes : []).forEach(function (node) {
        const id = String((node && node.id) || "");
        if (!id || document.getElementById(id)) return;
        document.body.appendChild(node);
      });
    }

    function swapSpaFragment(fragment, bodyClassName, persistRoot, options) {
      const opts = options || {};
      const entering = fragment && fragment.querySelector ? fragment.querySelector("main") : null;
      const instantPwaSwap = isMobilePwaCoverNavigation();
      // The connected route swap is already atomic. Fading the new main from
      // opacity 0 adds a visible white flash without improving the transition.
      const animateEntry = false;
      const requestedScroll = opts.restoreScroll
        ? getScrollFromHistoryState(opts.restoreScroll)
        : opts.resetScroll
          ? { x: 0, y: 0 }
          : null;
      const scheduledAt = getAudioTelemetryNow();
      const swapPolicy = instantPwaSwap ? getPwaSwapPolicy() : "standard";
      if (entering) {
        entering.classList.toggle("spa-page-entering", animateEntry);
      }
      if (instantPwaSwap) setSpaSwapPaintLock(true);

      const routeHostState = ensureSpaRouteHost(persistRoot);
      const routeHost = routeHostState.host;
      const sourceRoute = routeHostState.current;
      const preparedRoute = prepareSpaRouteLayer(fragment, bodyClassName);
      const destinationRoute = preparedRoute.layer;

      let applied = false;
      let domMutationMs = 0;
      let appliedScrollX = null;
      let appliedScrollY = null;
      let scrollAppliedDuringSwap = false;
      let routeLayersBeforeCommit = 0;
      let routeLayersAfterCommit = 0;
      let sourceDetachedAfterPromote = false;
      let routeHostHasCurrent = false;

      // L'écran quitté est gardé dessous si sa capture le décrit (accueil ou fiche).
      const retainCapture = opts.liveHomeCapture || null;
      const retainSource = Boolean(
        retainCapture &&
        sourceRoute &&
        (retainCapture.kind === "page"
          ? !sourceRoute.classList.contains("home-screen")
          : sourceRoute.classList.contains("home-screen"))
      );

      function freezeSourceRouteForCapture() {
        const liveHomeCapture = opts.liveHomeCapture;
        if (!retainSource) return;
        liveHomeCapture.frozenResourceCount = freezeLiveHomeResourceUrls(
          sourceRoute,
          liveHomeCapture.url || window.location.href
        );
      }

      function preserveSourceRoute() {
        if (!sourceRoute) return;
        const liveHomeCapture = opts.liveHomeCapture;
        if (retainSource) {
          sourceRoute.setAttribute("data-spa-route-state", "retained");
          sourceRoute.setAttribute("aria-hidden", "true");
          sourceRoute.inert = true;
          liveHomeCapture.layer = sourceRoute;
          liveHomeCapture.fragment = null;
          const stack = getRouteStack();
          stack.push(liveHomeCapture);
          while (stack.length > SPA_ROUTE_STACK_LIMIT) {
            const oldest = stack.shift();
            if (oldest && oldest.layer && oldest.layer !== sourceRoute) oldest.layer.remove();
          }
          spaState.liveHomeRoute = liveHomeCapture;
        } else {
          sourceRoute.remove();
        }
        sourceDetachedAfterPromote = !sourceRoute.isConnected;
      }

      function applyRequestedScroll() {
        if (!requestedScroll) return;
        window.scrollTo(requestedScroll.x, requestedScroll.y);
        if (typeof opts.afterScroll === "function") opts.afterScroll();
        appliedScrollX = Math.max(0, Math.round(window.scrollX || window.pageXOffset || 0));
        appliedScrollY = Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0));
        scrollAppliedDuringSwap = true;
      }

      function applySwap() {
        if (applied) return;
        applied = true;
        const mutationStartedAt = getAudioTelemetryNow();
        // Position de l'accueil à l'écran, mesurée avant tout changement (classe du body, défilement).
        const sourceTop = retainSource ? Math.round(sourceRoute.getBoundingClientRect().top) : 0;
        freezeSourceRouteForCapture();
        if (retainSource && sourceRoute) {
          // 14/12/2026 : les règles du nouvel accueil lisent l'onglet et l'état sur body, qui passe à la fiche ;
          // l'écran gardé les garde pour lui (styles.css : copies « [data-spa-route-state="retained"] »).
          sourceRoute.setAttribute("data-retained-view", document.body.getAttribute("data-bib-view") || "");
          sourceRoute.setAttribute("data-retained-body", document.body.className);
        }
        document.body.className = bodyClassName;
        destinationRoute.setAttribute("data-spa-route-state", "current");
        destinationRoute.removeAttribute("aria-hidden");
        destinationRoute.inert = false;
        routeLayersBeforeCommit = routeHost.querySelectorAll(".spa-route-layer").length;
        labelRouteBackLink(destinationRoute, retainSource ? retainCapture : null);
        if (retainSource) {
          // Pile d'écrans (INFRA 11/11/2026) : l'écran quitté reste peint dessous, figé à sa position.
          sourceRoute.style.transform = "translate3d(0, " + sourceTop + "px, 0)";
          sourceRoute.setAttribute("data-spa-retained-top", String(sourceTop));
          sourceRoute.setAttribute("data-spa-route-state", "retained");
          sourceRoute.setAttribute("aria-hidden", "true");
          sourceRoute.inert = true;
          routeHost.insertBefore(destinationRoute, routeHost.firstChild);
        } else {
          routeHost.replaceChildren(destinationRoute);
          clearRouteStack();
        }
        routeLayersAfterCommit = routeHost.querySelectorAll(".spa-route-layer").length;
        routeHostHasCurrent = Boolean(
          routeHost.querySelector(".spa-route-layer[data-spa-route-state='current']")
        );
        installSpaSupplementalNodes(preparedRoute.supplementalNodes);
        preserveSourceRoute();
        syncRetainedLayerOrder(routeHost);
        if (retainSource && retainCapture.kind === "page") animatePushArrival(destinationRoute, sourceRoute);
        // Reapply device/runtime classes before restoring scroll. On iPhone the
        // Home grid is one column only when `ios-device` is present; scrolling
        // against the temporary two-column geometry clamps a valid deep offset.
        runPersistentUiPrepaintSync();
        applyRequestedScroll();

        if (animateEntry) {
          window.requestAnimationFrame(function () {
            entering.classList.remove("spa-page-entering");
          });
        }
        domMutationMs = Math.max(0, Math.round(getAudioTelemetryNow() - mutationStartedAt));
      }

      function finish(mode) {
        const scrollPromise = scrollAppliedDuringSwap
          ? Promise.resolve({ x: appliedScrollX, y: appliedScrollY })
          : applySpaScrollOnNextFrame(requestedScroll);
        return scrollPromise
          .then(function (appliedScroll) {
            if (appliedScroll) {
              appliedScrollX = appliedScroll.x;
              appliedScrollY = appliedScroll.y;
            }
            const routeClasses = String(document.body.className || "").split(/\s+/);
            const base = {
              swap_mode: mode,
              swap_policy: swapPolicy,
              handoff_strategy:
                mode === "view_transition" ? "native_view_transition" : "connected_route_stack",
              handoff_stage_ms: 0,
              source_retained_until_promote: Boolean(opts.liveHomeCapture),
              source_detached_after_promote: sourceDetachedAfterPromote,
              theme_tokens_frozen: false,
              route_layers_at_promote: routeLayersAfterCommit,
              route_layers_after_detach: routeLayersAfterCommit,
              route_layers_before_commit: routeLayersBeforeCommit,
              route_layers_after_commit: routeLayersAfterCommit,
              single_route_invariant: routeLayersAfterCommit === 1 && routeHostHasCurrent,
              connected_home_retained: Boolean(
                opts.liveHomeCapture && opts.liveHomeCapture.layer && opts.liveHomeCapture.layer.isConnected
              ),
              route_host_has_current: routeHostHasCurrent,
              home_restore_mode: String(opts.homeRestoreMode || ""),
              route_kind: routeClasses.includes("album-screen")
                ? "album"
                : routeClasses.includes("home-screen")
                  ? "home"
                  : "other",
              swap_schedule_wait_ms: Math.max(0, Math.round(getAudioTelemetryNow() - scheduledAt)),
              swap_dom_mutation_ms: domMutationMs,
              scroll_restore_requested_x: requestedScroll ? requestedScroll.x : null,
              scroll_restore_requested_y: requestedScroll ? requestedScroll.y : null,
              scroll_restore_applied_x: appliedScrollX,
              scroll_restore_applied_y: appliedScrollY,
              scroll_restore_delta_y:
                requestedScroll && Number.isFinite(appliedScrollY)
                  ? appliedScrollY - requestedScroll.y
                  : null,
              scroll_restore_anchor_correction: 0
            };
            if (!instantPwaSwap) return base;
            return waitForSpaFirstPaint().then(function (paintState) {
              return Object.assign(base, paintState || {});
            });
          })
          .then(
            function (result) {
              if (instantPwaSwap) {
                setSpaSwapPaintLock(false);
              }
              return result;
            },
            function (error) {
              if (instantPwaSwap) {
                setSpaSwapPaintLock(false);
              }
              throw error;
            }
          );
      }

      const canUseNativeViewTransition = Boolean(
        instantPwaSwap &&
        !opts.avoidViewTransition &&
        swapPolicy === "view_transition" &&
        typeof document.startViewTransition === "function"
      );
      if (canUseNativeViewTransition) {
        document.documentElement.classList.add("pwa-native-swap");
        try {
          const transition = document.startViewTransition(function () {
            applySwap();
          });
          if (transition.ready && typeof transition.ready.catch === "function") {
            transition.ready.catch(function () {});
          }
          if (transition.finished && typeof transition.finished.then === "function") {
            transition.finished.then(
              function () {
                document.documentElement.classList.remove("pwa-native-swap");
              },
              function () {
                document.documentElement.classList.remove("pwa-native-swap");
              }
            );
          }
          return transition.updateCallbackDone
            .catch(function () {
              applySwap();
            })
            .then(function () {
              return finish("view_transition");
            });
        } catch (_err) {
          document.documentElement.classList.remove("pwa-native-swap");
          applySwap();
          return finish("instant_fallback");
        }
      }

      if (instantPwaSwap) {
        applySwap();
        return finish("atomic_swap");
      }

      return new Promise(function (resolve) {
        const run = function () {
          applySwap();
          finish(instantPwaSwap ? "instant_raf" : "animated_raf").then(resolve);
        };

        if (typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(run);
        } else {
          run();
        }
      });
    }

    async function restoreLiveHomeRoute(urlLike, options, telemetry) {
      const opts = options || {};
      const stack = getRouteStack();
      const routeIndex = findRetainedRouteIndex(urlLike);
      if (routeIndex < 0) return null;
      const route = stack[routeIndex];

      const startedAt = getAudioTelemetryNow();
      const requested = opts.restoreScroll
        ? getScrollFromHistoryState(opts.restoreScroll)
        : {
            x: Math.max(0, Number(route.scrollX) || 0),
            y: Math.max(0, Number(route.scrollY) || 0)
          };
      const coverResult = await prepareLiveHomeRouteCovers(route);
      if (Number.isFinite(opts.navToken) && spaState.navToken !== opts.navToken) {
        return null;
      }
      let anchorCorrection = 0;
      if (route.title) document.title = route.title;
      const retainedHome = route.layer && route.layer.isConnected ? route.layer : null;
      let swapResult;
      if (retainedHome) {
        const routeHost = retainedHome.parentNode;
        const outgoing =
          routeHost && routeHost.querySelector(".spa-route-layer[data-spa-route-state='current']");
        // Trame blanche au retour (INFRA, 09/11/2026 ; vidéo du simulateur) : l'accueil gardé
        // se repeint par morceaux pendant ~3 trames après être redevenu visible. La page quittée
        // reste donc posée par-dessus, figée à sa position, le temps que l'accueil soit peint
        // dessous, puis s'efface (« covering », styles dans styles.css).
        let coveringOutgoing = null;
        const coverScrollY = Math.max(0, Number(window.scrollY) || 0);
        setSpaSwapPaintLock(true);
        try {
          // Écrans gardés au-dessus de celui qu'on réaffiche (retour de plusieurs niveaux) : libérés.
          stack.splice(routeIndex + 1).forEach(function (above) {
            if (above && above.layer && above.layer !== outgoing && above.layer !== retainedHome) {
              above.layer.remove();
            }
          });
          // Page déjà sortie par le geste du bord gauche : elle est hors de l'écran, on la retire.
          if (outgoing && outgoing !== retainedHome && outgoing.hasAttribute("data-spa-swiped-out")) {
            outgoing.remove();
          } else if (outgoing && outgoing !== retainedHome) {
            outgoing.setAttribute("data-spa-route-state", "covering");
            outgoing.style.transform = "translate3d(0, " + -coverScrollY + "px, 0)";
            outgoing.setAttribute("aria-hidden", "true");
            outgoing.inert = true;
            coveringOutgoing = outgoing;
          }
          // Fiche qui avait reculé sous une autre (V7, point 2) : elle revient en place, la fiche quittée
          // sort par la droite au lieu de s'effacer.
          const wasReceded = retainedHome.hasAttribute("data-spa-receded");
          retainedHome.removeAttribute("data-spa-receded");
          if (
            wasReceded &&
            coveringOutgoing &&
            !spaReducedMotion() &&
            typeof retainedHome.animate === "function"
          ) {
            coveringOutgoing.setAttribute("data-spa-push-exit", "");
            retainedHome.animate(
              [{ transform: "translate3d(-28%, 0, 0)" }, { transform: "translate3d(0, 0, 0)" }],
              { duration: SPA_PUSH_MS, easing: SPA_PUSH_EASE }
            );
            spaDimVeil(retainedHome).animate([{ opacity: SPA_RECEDED_DIM }, { opacity: 0 }], {
              duration: SPA_PUSH_MS,
              easing: SPA_PUSH_EASE
            });
          }
          const restoredVeil = retainedHome.querySelector(":scope > .spa-dim");
          if (restoredVeil) restoredVeil.style.opacity = "";
          retainedHome.style.transform = "";
          retainedHome.style.filter = "";
          retainedHome.style.zIndex = "";
          if (route.kind === "page") audioState.ui = route.audioUi || null;
          retainedHome.setAttribute("data-spa-route-state", "current");
          retainedHome.removeAttribute("aria-hidden");
          retainedHome.inert = false;
          document.body.className = sanitizeSpaBodyClassName(route.bodyClassName || "home-screen");
          runPersistentUiPrepaintSync();
          resumeLiveHomeRoute();
          window.scrollTo(requested.x, requested.y);
          const anchor = route.anchorHref ? findAlbumCardByUrl(retainedHome, route.anchorHref) : null;
          if (anchor && Number.isFinite(route.anchorViewportTop)) {
            anchorCorrection = Math.round(anchor.getBoundingClientRect().top - route.anchorViewportTop);
            if (Math.abs(anchorCorrection) > 0) window.scrollBy(0, anchorCorrection);
          }
          swapResult = {
            swap_mode: "connected_home_restore",
            swap_policy: getPwaSwapPolicy(),
            handoff_strategy: "connected_route_stack",
            route_layers_after_commit: routeHost ? routeHost.querySelectorAll(".spa-route-layer").length : 1,
            route_host_has_current: true,
            connected_home_retained: true,
            source_detached_after_promote: false,
            home_restore_mode: "live_dom"
          };
          await nextSpaAnimationFrame();
        } finally {
          setSpaSwapPaintLock(false);
        }
        if (coveringOutgoing && coveringOutgoing.hasAttribute("data-spa-push-exit")) {
          const outgoing = coveringOutgoing;
          const from = outgoing.style.transform || "translate3d(0, 0, 0)";
          const to = from.replace(/^translate3d\(\s*[^,]+,/, "translate3d(100%,");
          const exit = outgoing.animate([{ transform: from }, { transform: to }], {
            duration: SPA_PUSH_MS,
            easing: SPA_PUSH_EASE,
            fill: "forwards"
          });
          let removed = false;
          const removeOutgoing = function () {
            if (removed) return;
            removed = true;
            outgoing.remove();
          };
          exit.onfinish = removeOutgoing;
          window.setTimeout(removeOutgoing, SPA_PUSH_MS + 200); // filet si l'animation ne se termine pas
        } else if (coveringOutgoing) {
          const outgoing = coveringOutgoing;
          const reduceMotion = Boolean(
            window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
          );
          nextSpaAnimationFrame()
            .then(nextSpaAnimationFrame)
            .then(function () {
              if (reduceMotion || !outgoing.isConnected) {
                outgoing.remove();
                return;
              }
              outgoing.classList.add("is-covering-fade");
              window.setTimeout(function () {
                outgoing.remove();
              }, 180);
            });
        }
      } else {
        const persistRoot = getSpaPersistRoot();
        swapResult = await swapSpaFragment(
          route.fragment,
          sanitizeSpaBodyClassName(route.bodyClassName || "home-screen"),
          persistRoot,
          {
            restoreScroll: requested,
            homeRestoreMode: "live_dom"
          }
        );
        resumeLiveHomeRoute();
        await nextSpaAnimationFrame();
        window.scrollTo(requested.x, requested.y);
        await nextSpaAnimationFrame();
        const anchor = findAlbumCardByUrl(document, route.anchorHref);
        if (anchor && Number.isFinite(route.anchorViewportTop)) {
          anchorCorrection = Math.round(anchor.getBoundingClientRect().top - route.anchorViewportTop);
          if (Math.abs(anchorCorrection) > 0) window.scrollBy(0, anchorCorrection);
        }
      }

      stack.length = Math.min(stack.length, routeIndex);
      spaState.liveHomeRoute = stack.length ? stack[stack.length - 1] : null;
      const anchor = route.anchorHref ? findAlbumCardByUrl(document, route.anchorHref) : null;
      if (anchor && Number.isFinite(route.anchorViewportTop)) {
        const finalCorrection = Math.round(anchor.getBoundingClientRect().top - route.anchorViewportTop);
        if (Math.abs(finalCorrection) > 0) {
          window.scrollBy(0, finalCorrection);
          anchorCorrection += finalCorrection;
        }
      }
      saveCurrentScrollPositionInHistory();
      const appliedX = Math.max(0, Math.round(window.scrollX || window.pageXOffset || 0));
      const appliedY = Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0));
      const result = Object.assign({}, swapResult || {}, {
        swap_mode: String((swapResult && swapResult.swap_mode) || "live_dom_restore"),
        swap_policy: String((swapResult && swapResult.swap_policy) || "standard"),
        route_kind: "home",
        swap_schedule_wait_ms: Math.max(0, Math.round(getAudioTelemetryNow() - startedAt)),
        swap_dom_mutation_ms: 0,
        home_dom_reused: true,
        scroll_restore_requested_x: requested.x,
        scroll_restore_requested_y: requested.y,
        scroll_restore_applied_x: appliedX,
        scroll_restore_applied_y: appliedY,
        scroll_restore_anchor_correction: anchorCorrection,
        scroll_restore_delta_y: appliedY - requested.y,
        restore_cover_requested_count: coverResult.requested,
        restore_cover_decoded_count: coverResult.decoded,
        restore_cover_timed_out: coverResult.timedOut,
        frozen_resource_url_count: Math.max(0, Number(route.frozenResourceCount) || 0)
      });

      trackAudioRuntimeEvent(
        "spa_scroll_restore",
        Object.assign({}, telemetry || {}, result, {
          duration_ms: Math.max(0, Math.round(getAudioTelemetryNow() - startedAt))
        })
      );
      return result;
    }

    async function renderSpaDocument(doc, sourceUrl, telemetry, options) {
      const opts = options || {};
      const persistRoot = getSpaPersistRoot();

      normalizeCoverElementsForBase(doc, sourceUrl || window.location.href);

      const bodyClassName = sanitizeSpaBodyClassName(doc.body ? doc.body.className : document.body.className);
      const isAlbumPage = doc.body && doc.body.classList && doc.body.classList.contains("album-screen");
      const isHomePage = doc.body && doc.body.classList && doc.body.classList.contains("home-screen");
      if (isHomePage) freezeLiveHomeResourceUrls(doc.body, sourceUrl || window.location.href);
      const fragment = buildSpaDocumentFragment(doc);
      if (isAlbumPage) {
        await waitForSpaAlbumCoverReady(fragment, sourceUrl, telemetry);
      } else if (isHomePage && isMobilePwaCoverNavigation()) {
        const lockedCoverCount = lockSpaHomeCoverSources(fragment, sourceUrl, 2);
        await decodeSpaCriticalImages(
          fragment,
          Object.assign({}, telemetry || {}, {
            blocking: true,
            pwa_home_mode: true,
            source_locked_count: lockedCoverCount
          }),
          {
            imageLimit: 2,
            timeoutMs: 260
          }
        );
      } else {
        decodeSpaCriticalImages(
          fragment,
          Object.assign({}, telemetry || {}, {
            blocking: false
          })
        );
      }

      // 23/11/2026 : pendant l'attente de la pochette, une autre navigation a pu partir (album A touché,
      // puis B). Une page périmée ne remplace jamais la page demandée ensuite ; l'appelant voit le jeton changé.
      if (Number.isFinite(opts.navToken) && spaState.navToken !== opts.navToken) return null;
      if (doc.title) document.title = doc.title;

      const startedAt = getAudioTelemetryNow();
      trackAudioRuntimeEvent("spa_swap_start", Object.assign({}, telemetry || {}));
      const swapResult = await swapSpaFragment(fragment, bodyClassName, persistRoot, {
        liveHomeCapture: opts.liveHomeCapture,
        restoreScroll: opts.restoreScroll,
        resetScroll: Boolean(opts.resetScroll),
        avoidViewTransition: Boolean(opts.avoidViewTransition),
        homeRestoreMode: isHomePage
          ? String(opts.homeRestoreMode || (telemetry && telemetry.cached ? "cached_html" : "network_html"))
          : ""
      });
      if (opts.restoreScroll) {
        trackAudioRuntimeEvent(
          "spa_scroll_restore",
          Object.assign({}, telemetry || {}, swapResult || {}, {
            home_dom_reused: false
          })
        );
      }
      trackAudioRuntimeEvent(
        "spa_swap_done",
        Object.assign({}, telemetry || {}, swapResult || {}, {
          duration_ms: Math.max(0, Math.round(getAudioTelemetryNow() - startedAt))
        })
      );
      if (isAlbumPage && isMobilePwaCoverNavigation()) {
        releasePwaCoverHold("album_first_paint");
      } else if (isHomePage && isMobilePwaCoverNavigation()) {
        releasePwaCoverHold("home_first_paint");
      }
    }

    function trackSpaVisualReady(telemetry, startedAt) {
      trackAudioRuntimeEvent(
        "spa_render_done",
        Object.assign({}, telemetry || {}, {
          duration_ms: Math.max(0, Math.round(getAudioTelemetryNow() - startedAt))
        })
      );
    }

    async function hydrateSpaRoute(telemetry) {
      const startedAt = getAudioTelemetryNow();
      // Fiche qui arrive par la droite (V7, point 2) : la préparer seulement une fois l'arrivée finie.
      // Sinon le téléphone, occupé, ne dessine pas l'animation (vu dans Safari iPhone, 12/11/2026).
      if (spaState.pushArrivalDone) {
        await spaState.pushArrivalDone;
        spaState.pushArrivalDone = null;
      }
      await initPage();
      trackAudioRuntimeEvent(
        "spa_hydration_done",
        Object.assign({}, telemetry || {}, {
          duration_ms: Math.max(0, Math.round(getAudioTelemetryNow() - startedAt))
        })
      );
    }

    async function spaNavigate(href, options) {
      const opts = options || {};
      if (!spaState.enabled) {
        window.location.href = href;
        return;
      }

      let url = null;
      try {
        url = new URL(href, window.location.href);
      } catch (_err) {
        window.location.href = href;
        return;
      }

      let rendered = null;
      try {
        rendered = new URL(spaState.currentUrl || window.location.href);
      } catch (_err) {
        rendered = new URL(window.location.href);
      }

      const same =
        url.pathname === rendered.pathname && url.search === rendered.search && url.hash === rendered.hash;
      if (same) {
        releasePwaCoverHold("same_url");
        return;
      }
      if (audioState.nowPlayingOpen || audioState.nowPlayingClosing) {
        // The document capture listener reaches spaNavigate before the overlay
        // album link's bubble listener. Finalize the overlay synchronously so
        // route snapshots never retain the fixed fullscreen body or a hidden
        // persistent mini-player.
        disableNowPlayingOverlayUi();
      }
      const liveHomeCapture = captureLiveHomeRoute(url, rendered) || capturePageRoute(url, rendered);

      const navNow = getAudioTelemetryNow();
      if (spaState.navigationActive && spaState.activeNavigationHref === url.href) {
        // Reuse the in-flight route. Starting a second render for the same album
        // creates competing history/snapshot work and was the source of several
        // long "aborted on close" telemetry records.
        return;
      }
      const sameRecentTarget =
        spaState.lastNavHref === url.href && spaState.lastNavTs && navNow - spaState.lastNavTs < 650;
      if (sameRecentTarget && opts.history === "push") {
        releasePwaCoverHold("duplicate_tap");
        return;
      }
      spaState.lastNavHref = url.href;
      spaState.lastNavTs = navNow;
      const navToken = spaState.navToken + 1;
      spaState.navToken = navToken;
      spaState.navigationActive = true;
      spaState.activeNavigationHref = url.href;
      trackAudioRuntimeEvent("nav:album_start", {
        track: "album_open",
        album: getAlbumNameFromUrlLike(url.href),
        from_url: rendered.href,
        to_url: url.href,
        navigation_token: navToken,
        trigger: String(opts.trigger || ""),
        surface: String(opts.surface || ""),
        card_rank: Math.max(0, Math.round(Number(opts.cardRank) || 0)),
        lower_half: Boolean(opts.lowerHalf),
        gesture_token: String(opts.gestureToken || "")
      });

      const audioSwitchContext = {
        startedAt: Date.now(),
        fromAlbum: getCurrentAlbumTitle() || document.title || "",
        fromUrl: rendered.href,
        toUrl: url.href
      };
      const albumOpenContext = createAlbumOpenTelemetryContext(
        url,
        rendered,
        Object.assign({}, opts, {
          navigationToken: navToken
        })
      );

      function finishSpaNavigation() {
        if (spaState.navToken === navToken) {
          spaState.navigationActive = false;
          spaState.activeNavigationHref = "";
        }
      }

      function fallbackToDocumentNavigation(reason, extra) {
        finishSpaNavigation();
        releasePwaCoverHold(reason || "fallback");
        finishAlbumOpenTelemetry(
          albumOpenContext,
          "album_open_fail",
          Object.assign(
            {
              reason: reason || "fallback"
            },
            extra || {}
          )
        );
        window.location.href = url.href;
      }

      function commitNavigationHistory(stage) {
        const mode = String(opts.history || "none");
        if (mode !== "push" && mode !== "replace") return true;
        const result = commitSpaHistoryState(mode, url.href, 0, 0);
        if (!result || result.ok !== false) return true;
        const errorName = String(result.errorName || "HistoryError")
          .replace(/[^a-z0-9_-]+/gi, "_")
          .slice(0, 48);
        fallbackToDocumentNavigation(`history_write_${stage}_${errorName}`, {
          error_name: errorName
        });
        return false;
      }

      if (opts.captureScroll !== false) {
        saveCurrentScrollPositionInHistory();
      }
      snapshotCurrentSpaPage(spaState.currentUrl || window.location.href);

      if (canRestoreLiveHomeRoute(url.href)) {
        if (spaState.controller) {
          try {
            spaState.controller.abort();
          } catch (_err) {
            // Ignore abort errors.
          }
          spaState.controller = null;
        }

        if (!commitNavigationHistory("live_home")) return;

        spaState.currentUrl = url.href;
        recordCacheObservation("html", "hit");
        const liveRenderStartedAt = getAudioTelemetryNow();
        const liveSpaTelemetry = {
          album: "home",
          from_album: audioSwitchContext.fromAlbum || "",
          to_album: "home",
          from_url: rendered.href,
          to_url: url.href,
          cached: true,
          live_dom: true,
          navigation_token: navToken
        };
        trackAudioRuntimeEvent("spa_render_start", liveSpaTelemetry);
        trackAudioRuntimeEvent("spa_swap_start", liveSpaTelemetry);
        let liveRestoreResult = null;
        try {
          liveRestoreResult = await restoreLiveHomeRoute(
            url.href,
            {
              restoreScroll: opts.restoreScroll,
              navToken
            },
            liveSpaTelemetry
          );
        } catch (_err) {
          clearRouteStack();
        }

        if (spaState.navToken !== navToken) {
          finishSpaNavigation();
          return;
        }
        if (liveRestoreResult) {
          trackAudioRuntimeEvent(
            "spa_swap_done",
            Object.assign({}, liveSpaTelemetry, liveRestoreResult, {
              duration_ms: Math.max(0, Math.round(getAudioTelemetryNow() - liveRenderStartedAt))
            })
          );
          trackAudioRuntimeEvent(
            "spa_render_done",
            Object.assign({}, liveSpaTelemetry, {
              duration_ms: Math.max(0, Math.round(getAudioTelemetryNow() - liveRenderStartedAt))
            })
          );
          trackAudioRuntimeEvent("nav:album_done", {
            track: "album_open",
            album: "home",
            cached: true,
            live_dom: true,
            to_url: url.href,
            navigation_token: navToken
          });
          logAudioRuntimeAlbumSwitch(audioSwitchContext, true);
          finishSpaNavigation();
          return;
        }
      }

      const cachedHtml = getSpaCachedHtml(url);
      if (cachedHtml) {
        const cachedDoc = parseSpaDocument(cachedHtml);
        if (cachedDoc) {
          recordCacheObservation("html", "hit");
          trackAudioRuntimeEvent("spa_html_response", {
            track: "album_open",
            album: getAlbumNameFromUrlLike(url.href),
            to_url: url.href,
            navigation_token: navToken,
            strategy: "client:client_memory",
            cache_hint: "hit",
            cached: true,
            response_ms: 0
          });
          if (spaState.controller) {
            try {
              spaState.controller.abort();
            } catch (_err) {
              // Ignore abort errors.
            }
            spaState.controller = null;
          }

          if (!commitNavigationHistory("client_cache")) return;

          spaState.currentUrl = url.href;
          const cachedRenderStartedAt = getAudioTelemetryNow();
          const cachedSpaTelemetry = {
            album: getAlbumNameFromUrlLike(url.href),
            from_album: audioSwitchContext.fromAlbum || "",
            to_album: getAlbumNameFromUrlLike(url.href),
            from_url: rendered.href,
            to_url: url.href,
            cached: true,
            navigation_token: navToken
          };
          trackAudioRuntimeEvent("spa_render_start", cachedSpaTelemetry);
          try {
            await renderSpaDocument(cachedDoc, url.href, cachedSpaTelemetry, {
              navToken,
              liveHomeCapture,
              restoreScroll: opts.restoreScroll,
              resetScroll: opts.scroll !== false,
              homeRestoreMode:
                cachedDoc.body && cachedDoc.body.classList.contains("home-screen") ? "cached_html" : ""
            });
          } catch (_err) {
            fallbackToDocumentNavigation("cached_render_error");
            return;
          }
          if (spaState.navToken !== navToken) {
            finishSpaNavigation();
            releasePwaCoverHold("stale_cached_render");
            finishAlbumOpenTelemetry(albumOpenContext, "album_open_fail", { reason: "stale_cached_render" });
            trackAudioRuntimeEvent("nav:album_abort", {
              track: "album_open",
              album: getAlbumNameFromUrlLike(url.href),
              reason: "stale_cached_render",
              to_url: url.href,
              navigation_token: navToken
            });
            return;
          }
          const cachedCompletionTelemetry = {
            album: getCurrentAlbumTitle() || getAlbumNameFromUrlLike(url.href),
            from_album: audioSwitchContext.fromAlbum || "",
            to_album: getCurrentAlbumTitle() || getAlbumNameFromUrlLike(url.href),
            from_url: rendered.href,
            to_url: url.href,
            cached: true,
            navigation_token: navToken
          };
          trackSpaVisualReady(cachedCompletionTelemetry, cachedRenderStartedAt);
          await hydrateSpaRoute(cachedCompletionTelemetry);
          finishAlbumOpenTelemetry(albumOpenContext, "album_open_done", {
            cached: true
          });
          trackAudioRuntimeEvent("nav:album_done", {
            track: "album_open",
            album: getCurrentAlbumTitle() || getAlbumNameFromUrlLike(url.href),
            cached: true,
            to_url: url.href,
            navigation_token: navToken
          });
          logAudioRuntimeAlbumSwitch(audioSwitchContext, true);

          finishSpaNavigation();
          return;
        }
      }

      if (spaState.controller) {
        try {
          spaState.controller.abort();
        } catch (_err) {
          // Ignore abort errors.
        }
        spaState.controller = null;
      }

      let loadedPage = null;
      try {
        loadedPage = await loadSpaPageDocument(url.href, { cacheMode: "default" });
      } catch (error) {
        if (spaState.navToken !== navToken) {
          finishSpaNavigation();
          releasePwaCoverHold("stale_load_error");
          finishAlbumOpenTelemetry(albumOpenContext, "album_open_fail", { reason: "stale_load_error" });
          trackAudioRuntimeEvent("nav:album_abort", {
            track: "album_open",
            album: getAlbumNameFromUrlLike(url.href),
            reason: "stale_load_error",
            to_url: url.href,
            navigation_token: navToken
          });
          return;
        }
        fallbackToDocumentNavigation(
          error && error.code === "SPA_PAGE_FETCH_TIMEOUT" ? "fetch_timeout" : "fetch_error"
        );
        return;
      }

      if (spaState.navToken !== navToken) {
        finishSpaNavigation();
        releasePwaCoverHold("stale_load");
        finishAlbumOpenTelemetry(albumOpenContext, "album_open_fail", { reason: "stale_load" });
        trackAudioRuntimeEvent("nav:album_abort", {
          track: "album_open",
          album: getAlbumNameFromUrlLike(url.href),
          reason: "stale_load",
          to_url: url.href,
          navigation_token: navToken
        });
        return;
      }

      const htmlStrategy = String((loadedPage && loadedPage.strategy) || "missing");
      const htmlCacheHint = String((loadedPage && loadedPage.cacheHint) || "miss");
      const reportedWorkerVersion = String((loadedPage && loadedPage.workerVersion) || "");
      recordCacheObservation("html", loadedPage && loadedPage.cached ? "hit" : "miss");
      trackAudioRuntimeEvent("spa_html_response", {
        track: "album_open",
        album: getAlbumNameFromUrlLike(url.href),
        to_url: url.href,
        navigation_token: navToken,
        strategy: `${reportedWorkerVersion || getServiceWorkerReportedVersion() || "client"}:${htmlStrategy}`,
        cache_hint: htmlCacheHint,
        cached: Boolean(loadedPage && loadedPage.cached),
        response_ms: Math.max(0, Math.round(Number(loadedPage && loadedPage.responseMs) || 0))
      });

      if (!loadedPage || !loadedPage.html) {
        fallbackToDocumentNavigation("bad_response", {
          status: loadedPage ? Number(loadedPage.status) || 0 : 0
        });
        return;
      }

      const html = loadedPage.html;
      const loadedFromCache = Boolean(loadedPage.cached);
      setSpaCachedHtml(url, html);
      const doc = parseSpaDocument(html);
      if (!doc || !doc.body) {
        fallbackToDocumentNavigation("parse_error");
        return;
      }

      // Update history before rendering so relative URLs resolve correctly.
      if (!commitNavigationHistory("loaded_document")) return;

      spaState.currentUrl = url.href;
      const renderStartedAt = getAudioTelemetryNow();
      const spaTelemetry = {
        album: getAlbumNameFromUrlLike(url.href),
        from_album: audioSwitchContext.fromAlbum || "",
        to_album: getAlbumNameFromUrlLike(url.href),
        from_url: rendered.href,
        to_url: url.href,
        cached: loadedFromCache,
        navigation_token: navToken
      };
      trackAudioRuntimeEvent("spa_render_start", spaTelemetry);
      try {
        await renderSpaDocument(doc, url.href, spaTelemetry, {
          navToken,
          liveHomeCapture,
          restoreScroll: opts.restoreScroll,
          resetScroll: opts.scroll !== false,
          homeRestoreMode: doc.body && doc.body.classList.contains("home-screen") ? "network_html" : ""
        });
      } catch (_err) {
        fallbackToDocumentNavigation("render_error");
        return;
      }
      if (spaState.navToken !== navToken) {
        finishSpaNavigation();
        releasePwaCoverHold("stale_render");
        finishAlbumOpenTelemetry(albumOpenContext, "album_open_fail", { reason: "stale_render" });
        trackAudioRuntimeEvent("nav:album_abort", {
          track: "album_open",
          album: getAlbumNameFromUrlLike(url.href),
          reason: "stale_render",
          to_url: url.href,
          navigation_token: navToken
        });
        return;
      }
      const completionTelemetry = {
        album: getCurrentAlbumTitle() || getAlbumNameFromUrlLike(url.href),
        from_album: audioSwitchContext.fromAlbum || "",
        to_album: getCurrentAlbumTitle() || getAlbumNameFromUrlLike(url.href),
        from_url: rendered.href,
        to_url: url.href,
        cached: loadedFromCache,
        navigation_token: navToken
      };
      trackSpaVisualReady(completionTelemetry, renderStartedAt);
      await hydrateSpaRoute(completionTelemetry);
      finishAlbumOpenTelemetry(albumOpenContext, "album_open_done", {
        cached: loadedFromCache
      });
      trackAudioRuntimeEvent("nav:album_done", {
        track: "album_open",
        album: getCurrentAlbumTitle() || getAlbumNameFromUrlLike(url.href),
        cached: loadedFromCache,
        to_url: url.href,
        navigation_token: navToken
      });
      logAudioRuntimeAlbumSwitch(audioSwitchContext, loadedFromCache);

      finishSpaNavigation();
    }

    return {
      buildSpaSnapshotHtml: buildSpaSnapshotHtml,
      snapshotCurrentSpaPage: snapshotCurrentSpaPage,
      sanitizeSpaBodyClassName: sanitizeSpaBodyClassName,
      getPwaSwapPolicy: getPwaSwapPolicy,
      parseSpaDocument: parseSpaDocument,
      buildSpaDocumentFragment: buildSpaDocumentFragment,
      getSpaCriticalImages: getSpaCriticalImages,
      decodeSpaImage: decodeSpaImage,
      decodeSpaCriticalImages: decodeSpaCriticalImages,
      getSpaAlbumCoverImage: getSpaAlbumCoverImage,
      getImagePreferredSrc: getImagePreferredSrc,
      waitForSpaAlbumCoverReady: waitForSpaAlbumCoverReady,
      swapSpaFragment: swapSpaFragment,
      renderSpaDocument: renderSpaDocument,
      spaNavigate: spaNavigate
    };
  }

  window.InfraSpaRenderer = Object.assign(window.InfraSpaRenderer || {}, {
    createSpaRenderer: createSpaRenderer
  });
})();
