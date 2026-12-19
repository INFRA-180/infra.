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

  function createNowPlaying(context) {
    const ctx = context || {};
    const audioState = ctx.audioState || {};
    const NOW_PLAYING_OVERLAY_ENABLED = ctx.NOW_PLAYING_OVERLAY_ENABLED !== false;
    const isIosDevice = method(ctx, "isIosDevice", function () {
      return false;
    });
    const getThemePreset = method(ctx, "getThemePreset", function () {
      return {};
    });
    const getPwaStatusColor = method(ctx, "getPwaStatusColor", function () {
      return "#111111";
    });
    const isDarkColor = method(ctx, "isDarkColor", function () {
      return true;
    });
    const toAbsoluteUrlOrEmpty = method(ctx, "toAbsoluteUrlOrEmpty", function (value) {
      return String(value || "");
    });
    const getCurrentThemeColor = method(ctx, "getCurrentThemeColor", function () {
      return "#111111";
    });
    const setThemeColor = method(ctx, "setThemeColor");
    const syncPwaStatusColor = method(ctx, "syncPwaStatusColor");
    const syncTransportUi = method(ctx, "syncTransportUi");
    const getCurrentPlayableAudioSrc = method(ctx, "getCurrentPlayableAudioSrc", function () {
      return "";
    });
    const getCurrentPlaylistTrack = method(ctx, "getCurrentPlaylistTrack", function () {
      return null;
    });
    const normalizeTrackTitle = method(ctx, "normalizeTrackTitle", function (value) {
      return String(value || "").trim();
    });
    const normalizeAlbumTitle = method(ctx, "normalizeAlbumTitle", function (value) {
      return String(value || "").trim();
    });
    const getCurrentAlbumTitle = method(ctx, "getCurrentAlbumTitle", function () {
      return "";
    });
    const getCurrentTrackAlbumPage = method(ctx, "getCurrentTrackAlbumPage", function () {
      return "";
    });
    const resolveCoverUrl = method(ctx, "resolveCoverUrl", function () {
      return "";
    });
    const setCoverWhenReady = method(ctx, "setCoverWhenReady");
    const getMediaSessionFallbackArtwork = method(ctx, "getMediaSessionFallbackArtwork", function () {
      return "";
    });
    const setCoverBackgroundStable = method(ctx, "setCoverBackgroundStable");
    const syncCurrentFavoriteButtons = method(ctx, "syncCurrentFavoriteButtons");
    const getCurrentPlaylistIndexSafe = method(ctx, "getCurrentPlaylistIndexSafe", function () {
      return -1;
    });
    const getQueuePreviewIndices = method(ctx, "getQueuePreviewIndices", function () {
      return [];
    });
    const mergeTrackMetadata = method(ctx, "mergeTrackMetadata", function (track) {
      return track || null;
    });
    const getTrackMetaByAssetPath = method(ctx, "getTrackMetaByAssetPath", function () {
      return null;
    });
    const getCachedTrackDuration = method(ctx, "getCachedTrackDuration", function () {
      return "";
    });
    const getCurrentTrackArtwork = method(ctx, "getCurrentTrackArtwork", function () {
      return "";
    });
    const normalizeArtworkUrl = method(ctx, "normalizeArtworkUrl", function (value) {
      return String(value || "");
    });
    const formatTrackDuration = method(ctx, "formatTrackDuration", function () {
      return "0:00";
    });
    const trackAudioRuntimeEvent = method(ctx, "trackAudioRuntimeEvent");
    let nowPlayingQueueRenderKey = "";
    let fullscreenViewportProbeSent = false;
    // Jeton de la feuille « À suivre » (14/12/2026) : voir setNowPlayingQueueOpen.
    let nowPlayingQueueSheetGen = 0;

    function roundedViewportMetric(value) {
      const number = Number(value);
      return Number.isFinite(number) ? Math.round(number * 100) / 100 : 0;
    }

    function isStandaloneDisplayMode() {
      return Boolean(
        (typeof window.matchMedia === "function" &&
          window.matchMedia("(display-mode: standalone)").matches) ||
        navigator.standalone === true
      );
    }

    function readViewportCssEnvironment() {
      const root = document.documentElement;
      const values = {
        safe_area_top: 0,
        safe_area_right: 0,
        safe_area_bottom: 0,
        safe_area_left: 0,
        css_vh_height: 0,
        css_dvh_height: 0
      };
      const probe = document.createElement("div");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = [
        "position:absolute",
        "top:0",
        "left:0",
        "width:1px",
        "visibility:hidden",
        "pointer-events:none",
        "box-sizing:border-box",
        "padding-top:env(safe-area-inset-top, 0px)",
        "padding-right:env(safe-area-inset-right, 0px)",
        "padding-bottom:env(safe-area-inset-bottom, 0px)",
        "padding-left:env(safe-area-inset-left, 0px)"
      ].join(";");
      try {
        root.appendChild(probe);
        const computed = window.getComputedStyle(probe);
        values.safe_area_top = roundedViewportMetric(parseFloat(computed.paddingTop));
        values.safe_area_right = roundedViewportMetric(parseFloat(computed.paddingRight));
        values.safe_area_bottom = roundedViewportMetric(parseFloat(computed.paddingBottom));
        values.safe_area_left = roundedViewportMetric(parseFloat(computed.paddingLeft));
        probe.style.height = "100vh";
        values.css_vh_height = roundedViewportMetric(probe.getBoundingClientRect().height);
        probe.style.height = "100dvh";
        values.css_dvh_height = roundedViewportMetric(probe.getBoundingClientRect().height);
      } finally {
        probe.remove();
      }
      return values;
    }

    function readFullscreenViewportMetrics() {
      const transport = audioState.transport || {};
      const overlayRect =
        transport.overlay && typeof transport.overlay.getBoundingClientRect === "function"
          ? transport.overlay.getBoundingClientRect()
          : null;
      const panelRect =
        transport.overlayPanel && typeof transport.overlayPanel.getBoundingClientRect === "function"
          ? transport.overlayPanel.getBoundingClientRect()
          : null;
      const visualViewport = window.visualViewport || null;
      const visualTop = visualViewport ? Number(visualViewport.offsetTop) || 0 : 0;
      const visualLeft = visualViewport ? Number(visualViewport.offsetLeft) || 0 : 0;
      const visualHeight = visualViewport
        ? Number(visualViewport.height) || 0
        : Number(window.innerHeight) || 0;
      const visualWidth = visualViewport ? Number(visualViewport.width) || 0 : Number(window.innerWidth) || 0;
      const screenValue = window.screen || {};
      const root = document.documentElement;
      const standalone = isStandaloneDisplayMode();
      const cssEnvironment = readViewportCssEnvironment();
      const metrics = {
        trigger: "now_playing_open",
        surface: "fullscreen",
        display_mode: standalone ? "standalone" : "browser",
        orientation:
          screenValue.orientation && screenValue.orientation.type
            ? String(screenValue.orientation.type)
            : visualWidth > visualHeight
              ? "landscape"
              : "portrait",
        is_ios: true,
        is_standalone: standalone,
        screen_width: roundedViewportMetric(screenValue.width),
        screen_height: roundedViewportMetric(screenValue.height),
        inner_width: roundedViewportMetric(window.innerWidth),
        inner_height: roundedViewportMetric(window.innerHeight),
        root_client_width: roundedViewportMetric(root && root.clientWidth),
        root_client_height: roundedViewportMetric(root && root.clientHeight),
        visual_viewport_width: roundedViewportMetric(visualWidth),
        visual_viewport_height: roundedViewportMetric(visualHeight),
        visual_viewport_offset_top: roundedViewportMetric(visualTop),
        visual_viewport_offset_left: roundedViewportMetric(visualLeft),
        visual_viewport_scale: roundedViewportMetric(visualViewport ? visualViewport.scale : 1),
        device_pixel_ratio: roundedViewportMetric(window.devicePixelRatio || 1)
      };

      if (overlayRect) {
        metrics.overlay_top = roundedViewportMetric(overlayRect.top);
        metrics.overlay_bottom = roundedViewportMetric(overlayRect.bottom);
        metrics.overlay_width = roundedViewportMetric(overlayRect.width);
        metrics.overlay_height = roundedViewportMetric(overlayRect.height);
        metrics.overlay_visual_top_gap = roundedViewportMetric(overlayRect.top - visualTop);
        metrics.overlay_visual_bottom_gap = roundedViewportMetric(
          visualTop + visualHeight - overlayRect.bottom
        );
      }
      if (panelRect) {
        metrics.panel_top = roundedViewportMetric(panelRect.top);
        metrics.panel_bottom = roundedViewportMetric(panelRect.bottom);
        metrics.panel_height = roundedViewportMetric(panelRect.height);
      }

      return Object.assign(metrics, cssEnvironment);
    }

    function scheduleFullscreenViewportProbe() {
      if (fullscreenViewportProbeSent || !isIosDevice()) return;
      fullscreenViewportProbeSent = true;
      requestAnimationFrame(function () {
        if (!audioState.nowPlayingOpen) return;
        trackAudioRuntimeEvent("fullscreen_viewport", readFullscreenViewportMetrics());
      });
    }

    function readNowPlayingVolumeVisible() {
      if (isIosDevice()) return false;
      try {
        return localStorage.getItem(audioState.nowPlayingVolumeStorageKey) !== "0";
      } catch (_err) {
        return true;
      }
    }

    function persistNowPlayingVolumeVisible(value) {
      try {
        localStorage.setItem(audioState.nowPlayingVolumeStorageKey, value ? "1" : "0");
      } catch (_err) {
        // Safari private browsing can block storage; keep the player working.
      }
    }

    function setNowPlayingVolumeVisible(value, options) {
      audioState.nowPlayingVolumeVisible = !isIosDevice() && Boolean(value);
      if (!options || !options.skipPersist) {
        persistNowPlayingVolumeVisible(audioState.nowPlayingVolumeVisible);
      }
      syncNowPlayingOverlay();
    }

    function toggleNowPlayingVolumeVisible() {
      setNowPlayingVolumeVisible(!audioState.nowPlayingVolumeVisible);
    }

    function getFallbackNowPlayingThemeColor() {
      const preset = getThemePreset();
      const base = getPwaStatusColor(preset);
      return isDarkColor(base) ? base : "#14141c";
    }

    function setNowPlayingSafeAreaColor(color) {
      const rawColor = String(color || "").trim();
      const safeColor = /^#[0-9a-f]{6}$/i.test(rawColor) && isDarkColor(rawColor) ? rawColor : "#14141c";
      const transport = audioState.transport;
      const overlay = transport && transport.overlay;
      if (overlay && overlay.style) {
        overlay.style.setProperty("--now-playing-safe-area-bg", safeColor);
      }
      setThemeColor(safeColor);
    }

    function clearNowPlayingSafeAreaColor() {
      const transport = audioState.transport;
      const overlay = transport && transport.overlay;
      if (overlay && overlay.style) {
        overlay.style.removeProperty("--now-playing-safe-area-bg");
      }
    }

    // Fluidité (19/12/2026, profil ralenti ×4) : la couleur de la pochette se lisait pendant l'animation
    // d'ouverture, en réduisant l'image 1200 px à 1 pixel (71 ms). Maintenant : vignette 400 px quand elle
    // existe (repli sur l'image donnée), lecture après l'animation (360 ms) dans un temps mort, couleur gardée
    // par pochette (une même pochette ne se relit plus).
    const themeColorByArtwork = new Map();
    const THEME_COLOR_DELAY_MS = 420;

    function themeColorSources(url) {
      const match = url.match(/\/assets\/music\/responsive\/([a-z0-9-]+)-cover-1200\.webp(?:[?#].*)?$/);
      if (!match) return [url];
      const small = url.slice(0, match.index) + `/assets/thumbnails/music/${match[1]}-400.webp`;
      return [small, url];
    }

    function readImageThemeColor(image) {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext("2d");
      if (!ctx) return "";
      ctx.drawImage(image, 0, 0, 1, 1);
      const data = ctx.getImageData(0, 0, 1, 1).data;
      const red = Math.max(0, Math.min(255, data[0] || 0));
      const green = Math.max(0, Math.min(255, data[1] || 0));
      const blue = Math.max(0, Math.min(255, data[2] || 0));
      const color = `#${[red, green, blue].map((part) => part.toString(16).padStart(2, "0")).join("")}`;
      return isDarkColor(color) ? color : "#14141c";
    }

    function extractImageThemeColor(src, token) {
      const url = toAbsoluteUrlOrEmpty(src || "");
      if (!url || typeof Image !== "function") return;
      const isCurrent = () => token === audioState.nowPlayingThemeToken && audioState.nowPlayingOpen;
      if (themeColorByArtwork.has(url)) {
        setNowPlayingSafeAreaColor(themeColorByArtwork.get(url));
        return;
      }
      const sources = themeColorSources(url);
      const idle = (fn) =>
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(fn, { timeout: 400 })
          : window.setTimeout(fn, 0);
      const tryLoad = (index) => {
        if (!isCurrent()) return;
        const image = new Image();
        image.decoding = "async";
        image.onload = function () {
          idle(function () {
            if (!isCurrent()) return;
            try {
              const color = readImageThemeColor(image);
              if (!color) return;
              themeColorByArtwork.set(url, color);
              setNowPlayingSafeAreaColor(color);
            } catch (_err) {
              setNowPlayingSafeAreaColor(getFallbackNowPlayingThemeColor());
            }
          });
        };
        image.onerror = function () {
          if (index + 1 < sources.length) {
            tryLoad(index + 1);
            return;
          }
          if (isCurrent()) setNowPlayingSafeAreaColor(getFallbackNowPlayingThemeColor());
        };
        image.src = sources[index];
      };
      window.setTimeout(() => tryLoad(0), THEME_COLOR_DELAY_MS);
    }

    function applyNowPlayingThemeColor(artwork) {
      const artworkUrl = toAbsoluteUrlOrEmpty(artwork || "");
      if (audioState.nowPlayingThemeArtwork === artworkUrl && audioState.nowPlayingPreviousThemeColor) return;
      audioState.nowPlayingThemeArtwork = artworkUrl;
      if (!audioState.nowPlayingPreviousThemeColor) {
        audioState.nowPlayingPreviousThemeColor = getCurrentThemeColor();
      }
      const token = ++audioState.nowPlayingThemeToken;
      setNowPlayingSafeAreaColor(getFallbackNowPlayingThemeColor());
      extractImageThemeColor(artworkUrl, token);
    }

    function restoreNowPlayingThemeColor() {
      audioState.nowPlayingThemeToken += 1;
      audioState.nowPlayingThemeArtwork = "";
      clearNowPlayingSafeAreaColor();
      if (audioState.nowPlayingPreviousThemeColor) {
        setThemeColor(audioState.nowPlayingPreviousThemeColor);
        audioState.nowPlayingPreviousThemeColor = "";
      } else {
        syncPwaStatusColor();
      }
    }

    function prefersReducedMotion() {
      return (
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    }

    function getNowPlayingMiniRect() {
      const transport = audioState.transport;
      const source = transport && (transport.nowWrap || transport.root);
      if (!source || typeof source.getBoundingClientRect !== "function") return null;
      const rect = source.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      };
    }

    function cancelNowPlayingPanelAnimations(panel) {
      if (!panel || typeof panel.getAnimations !== "function") return;
      try {
        panel.getAnimations().forEach((animation) => animation.cancel());
      } catch (_err) {
        // Ignore animation cleanup failures.
      }
    }

    function animateNowPlayingPanel(direction, done) {
      const transport = audioState.transport;
      const panel = transport && transport.overlayPanel;
      if (!panel || typeof panel.animate !== "function") {
        if (typeof done === "function") done();
        return;
      }

      // Jeton (14/12/2026) : une fin d'animation périmée (annulée par une autre) ne touche plus au panneau.
      const gen = (audioState.npAnimGen = (audioState.npAnimGen || 0) + 1);
      cancelNowPlayingPanelAnimations(panel);
      const panelRect = panel.getBoundingClientRect();
      const miniRect = getNowPlayingMiniRect() || audioState.nowPlayingMiniRect;
      const reduce = prefersReducedMotion();
      const fromFrame = { opacity: 0 };
      const toFrame = { opacity: 1 };

      if (!reduce && panelRect.width && panelRect.height && miniRect) {
        const panelCx = panelRect.left + panelRect.width / 2;
        const panelCy = panelRect.top + panelRect.height / 2;
        const miniCx = miniRect.left + miniRect.width / 2;
        const miniCy = miniRect.top + miniRect.height / 2;
        // Échelle uniforme (15/12/2026) : avant, largeur et hauteur à part (barre large et fine) écrasaient
        // la pochette au départ. Même taille de départ que la fermeture : l'ouverture en est l'exact inverse.
        const scale = Math.max(0.12, Math.min(0.4, (miniRect.height * 2.5) / panelRect.height));
        fromFrame.transform = `translate3d(${miniCx - panelCx}px, ${miniCy - panelCy}px, 0) scale(${scale})`;
        toFrame.transform = "translate3d(0, 0, 0) scale(1)";
        panel.style.transformOrigin = "center center";
      } else {
        fromFrame.transform = "translate3d(0, 10px, 0) scale(0.98)";
        toFrame.transform = "translate3d(0, 0, 0) scale(1)";
      }

      const keyframes = direction === "close" ? [toFrame, fromFrame] : [fromFrame, toFrame];
      const duration = reduce ? 160 : 360;
      const animation = panel.animate(keyframes, {
        duration,
        easing: reduce ? "ease-out" : "cubic-bezier(0.32, 0.72, 0, 1)",
        fill: "both"
      });
      let finalized = false;
      let fallbackTimer = 0;
      const finalize = function () {
        if (finalized) return;
        finalized = true;
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        if (audioState.npAnimGen === gen) {
          panel.style.transform = "";
          panel.style.opacity = "";
          panel.style.transformOrigin = "";
        }
        if (typeof done === "function") done();
      };
      fallbackTimer = window.setTimeout(finalize, duration + 80);
      animation.onfinish = finalize;
      animation.oncancel = finalize;
    }

    function getNowPlayingBarRect() {
      const transport = audioState.transport;
      const source = transport && transport.root;
      if (!source || typeof source.getBoundingClientRect !== "function") return null;
      const rect = source.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
    }

    // Fermeture (INFRA, 09/11/2026) : le grand lecteur se réduit dans la barre du lecteur
    // pendant que le fond sombre s'efface, au bouton comme au glisser. Le glisser part de
    // la position laissée par le doigt. « Réduire les animations » : simple fondu.
    function animateNowPlayingClose(done) {
      const transport = audioState.transport;
      const panel = transport && transport.overlayPanel;
      const overlay = transport && transport.overlay;
      if (!panel || typeof panel.animate !== "function") {
        if (typeof done === "function") done();
        return;
      }

      const startTransform = panel.style.transform || "translate3d(0, 0, 0) scale(1)";
      const startOpacity = panel.style.opacity || "1";
      // Le voile repart de là où son fondu d'ouverture en était (fermeture pendant l'ouverture, 14/12/2026).
      const overlayStartOpacity =
        overlay && typeof window.getComputedStyle === "function"
          ? window.getComputedStyle(overlay).opacity || "1"
          : "1";
      // Jeton (14/12/2026) : rouvrir pendant ces 340 ms incrémente le jeton ; la fin de cette
      // fermeture (annulation asynchrone ou filet de sécurité) ne doit plus refermer le lecteur.
      const gen = (audioState.npAnimGen = (audioState.npAnimGen || 0) + 1);
      cancelNowPlayingPanelAnimations(panel);
      cancelNowPlayingPanelAnimations(overlay);
      panel.style.transition = "";
      panel.style.transform = "";
      const panelRect = panel.getBoundingClientRect();
      const barRect = getNowPlayingBarRect() || audioState.nowPlayingMiniRect;
      const reduce = prefersReducedMotion();
      const duration = reduce ? 160 : 340;
      const easing = reduce ? "ease-out" : "cubic-bezier(0.32, 0.72, 0, 1)";

      let endTransform = "translate3d(0, 24px, 0) scale(0.96)";
      if (!reduce && panelRect.width && panelRect.height && barRect) {
        const dx = barRect.left + barRect.width / 2 - (panelRect.left + panelRect.width / 2);
        const dy = barRect.top + barRect.height / 2 - (panelRect.top + panelRect.height / 2);
        const scale = Math.max(0.12, Math.min(0.4, (barRect.height * 2.5) / panelRect.height));
        endTransform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
      }
      panel.style.transformOrigin = "center center";

      // Mouvement et fondu séparés : le lecteur reste visible pendant qu'il se réduit et ne
      // s'efface qu'en arrivant sur la barre.
      const animation = reduce
        ? // Le panneau reste où le geste l'a laissé (14/12/2026) : sans ça, il sautait au centre avant le fondu.
          panel.animate(
            [
              { opacity: startOpacity, transform: startTransform },
              { opacity: 0, transform: startTransform }
            ],
            { duration, easing, fill: "both" }
          )
        : panel.animate([{ transform: startTransform }, { transform: endTransform }], {
            duration,
            easing,
            fill: "both"
          });
      if (!reduce) {
        panel.animate([{ opacity: startOpacity }, { opacity: 0 }], {
          duration,
          easing: "cubic-bezier(0.7, 0, 0.84, 0)",
          fill: "both"
        });
      }
      if (overlay && typeof overlay.animate === "function") {
        overlay.animate([{ opacity: overlayStartOpacity }, { opacity: 0 }], {
          duration,
          easing: "ease-out",
          fill: "both"
        });
      }

      let finalized = false;
      let fallbackTimer = 0;
      const finalize = function () {
        if (finalized) return;
        finalized = true;
        if (fallbackTimer) window.clearTimeout(fallbackTimer);
        if (audioState.npAnimGen !== gen) return;
        if (typeof done === "function") done();
        panel.style.transform = "";
        panel.style.opacity = "";
        panel.style.transformOrigin = "";
        panel.style.willChange = "";
      };
      fallbackTimer = window.setTimeout(finalize, duration + 80);
      animation.onfinish = finalize;
      animation.oncancel = finalize;
    }

    function disableNowPlayingOverlayUi() {
      const wasOpen = Boolean(audioState.nowPlayingOpen);
      audioState.nowPlayingOpen = false;
      audioState.nowPlayingQueueOpen = false;
      audioState.nowPlayingClosing = false;
      audioState.nowPlayingMiniRect = null;
      restoreNowPlayingThemeColor();

      const transport = audioState.transport;
      if (transport && transport.overlay) {
        if (transport.overlayPanel) {
          cancelNowPlayingPanelAnimations(transport.overlayPanel);
          transport.overlayPanel.style.transform = "";
          transport.overlayPanel.style.opacity = "";
          transport.overlayPanel.style.transition = "";
          transport.overlayPanel.style.transformOrigin = "";
        }
        if (transport.overlayQueueSheet) {
          // Cachée d'un coup avec le lecteur : sans is-visible, la prochaine ouverture rejoue son entrée.
          nowPlayingQueueSheetGen += 1;
          transport.overlayQueueSheet.classList.remove("is-visible");
          transport.overlayQueueSheet.hidden = true;
          transport.overlayQueueSheet.setAttribute("aria-hidden", "true");
        }
        if (transport.overlayQueue) {
          transport.overlayQueue.classList.remove("is-open");
        }
        if (transport.overlayQueueToggle) {
          transport.overlayQueueToggle.setAttribute("aria-expanded", "false");
        }
        transport.overlay.hidden = true;
        // Le fondu de fermeture garde opacity 0 (fill both) : on l'annule une fois caché.
        cancelNowPlayingPanelAnimations(transport.overlay);
      }

      const overlayEl = document.getElementById("infraNowPlayingOverlay");
      if (overlayEl) {
        overlayEl.hidden = true;
        overlayEl.setAttribute("aria-hidden", "true");
        overlayEl.style.display = "none";
        overlayEl.style.pointerEvents = "none";
      }

      placeNowPlayingQueueSheet(false);
      document.body.classList.remove("now-playing-open");
      document.documentElement.classList.remove("now-playing-open");
      document.body.style.removeProperty("position");
      document.body.style.removeProperty("top");
      document.body.style.removeProperty("left");
      document.body.style.removeProperty("right");
      document.body.style.removeProperty("width");
      // Audit 19/11 : le mini-lecteur (et sa place en bas de page) revient AVANT de rendre la position,
      // sinon la page est plus courte et, tout en bas, elle remontait de ~76 px sur téléphone.
      syncTransportUi();
      if (wasOpen && Number.isFinite(audioState.nowPlayingScrollY)) {
        window.scrollTo(0, audioState.nowPlayingScrollY);
      }
    }

    function openNowPlayingOverlay() {
      if (!NOW_PLAYING_OVERLAY_ENABLED) {
        disableNowPlayingOverlayUi();
        return;
      }
      const transport = audioState.transport;
      if (!transport || !transport.overlay) return;
      // A41 (13/12/2026) : un original d'une playlist (bibliotheque.js, data-bib-ext) s'ouvre aussi en plein
      // écran quand aucun de tes morceaux n'a encore été chargé dans la visite.
      const canOpen = Boolean(
        getCurrentPlayableAudioSrc(audioState.audio) ||
          (audioState.playlist && audioState.playlist.length) ||
          transport.overlay.hasAttribute("data-bib-ext")
      );
      if (!canOpen) return;
      audioState.nowPlayingMiniRect = getNowPlayingMiniRect();
      audioState.nowPlayingScrollY = window.scrollY || window.pageYOffset || 0;
      audioState.nowPlayingOpen = true;
      audioState.nowPlayingClosing = false;
      transport.overlay.hidden = false;
      transport.overlay.removeAttribute("aria-hidden");
      transport.overlay.style.removeProperty("display");
      transport.overlay.style.removeProperty("pointer-events");
      // Jeton incrémenté AVANT l'annulation : la fermeture en cours (oncancel asynchrone) voit qu'elle est périmée.
      const gen = (audioState.npAnimGen = (audioState.npAnimGen || 0) + 1);
      cancelNowPlayingPanelAnimations(transport.overlay);
      if (transport.overlayPanel) {
        cancelNowPlayingPanelAnimations(transport.overlayPanel);
        transport.overlayPanel.scrollTop = 0;
        transport.overlayPanel.style.transform = "";
        transport.overlayPanel.style.opacity = "";
        transport.overlayPanel.style.transition = "";
        transport.overlayPanel.style.transformOrigin = "";
      }
      document.body.classList.add("now-playing-open");
      document.documentElement.classList.add("now-playing-open");
      document.body.style.position = "fixed";
      document.body.style.top = `-${audioState.nowPlayingScrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
      placeNowPlayingQueueSheet(isNowPlayingQueueInline());
      syncNowPlayingOverlay();
      if (isNowPlayingQueueInline()) setNowPlayingQueueOpen(true);
      // The cold desktop open must publish nowPlayingOpen immediately. Waiting
      // for a later audio/UI event leaves the analyser ready but its canvas at
      // opacity 0 for the whole first fullscreen visit.
      syncTransportUi();
      // Le voile (flou) apparaît en fondu, comme il s'efface à la fermeture (14/12/2026). Lancé tout de
      // suite et non au rAF : sinon une image pouvait montrer le voile plein avant le fondu.
      if (typeof transport.overlay.animate === "function") {
        transport.overlay.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: prefersReducedMotion() ? 120 : 240,
          easing: "ease-out"
        });
      }
      requestAnimationFrame(function () {
        // Fermé entre-temps : ne pas relancer l'ouverture par-dessus la fermeture.
        if (audioState.npAnimGen !== gen) return;
        animateNowPlayingPanel("open");
      });
      scheduleFullscreenViewportProbe();
    }

    function closeNowPlayingOverlay() {
      if (!audioState.nowPlayingOpen || audioState.nowPlayingClosing) return;
      if (audioState.nowPlayingQueueOpen) {
        setNowPlayingQueueOpen(false);
      }
      audioState.nowPlayingClosing = true;
      animateNowPlayingClose(function () {
        disableNowPlayingOverlayUi();
      });
    }

    // Maquette V19 (INFRA, 12/11/2026) : sur ordinateur, « À suivre » est dans la même page, sous la pochette
    // et le bloc de lecture (la file est rangée dans le panneau qui défile) ; ailleurs, fenêtre « À suivre ».
    function isNowPlayingQueueInline() {
      return Boolean(window.matchMedia && window.matchMedia("(min-width: 981px)").matches);
    }

    function placeNowPlayingQueueSheet(inline) {
      const transport = audioState.transport;
      if (!transport || !transport.overlay || !transport.overlayQueueSheet || !transport.overlayPanel) return;
      const home = inline ? transport.overlayPanel : transport.overlay;
      if (transport.overlayQueueSheet.parentNode !== home) home.appendChild(transport.overlayQueueSheet);
      transport.overlay.classList.toggle("is-queue-inline", Boolean(inline));
      if (!inline) transport.overlay.classList.remove("is-at-queue", "is-scrolled");
    }

    function setNowPlayingQueueOpen(open) {
      const transport = audioState.transport;
      const shouldOpen = Boolean(
        open && transport && transport.overlayQueue && !transport.overlayQueue.hidden
      );
      audioState.nowPlayingQueueOpen = shouldOpen;
      if (!transport || !transport.overlayQueueSheet) return;
      if (transport.overlay) {
        transport.overlay.classList.toggle("is-queue-open", shouldOpen);
      }
      transport.overlayQueue.classList.toggle("is-open", shouldOpen);
      const sheet = transport.overlayQueueSheet;
      // Jeton (14/12/2026) : une réouverture pendant la sortie annule le « hidden » en attente.
      const gen = ++nowPlayingQueueSheetGen;
      sheet.setAttribute("aria-hidden", shouldOpen ? "false" : "true");
      if (transport.overlayQueueToggle) {
        transport.overlayQueueToggle.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
      }
      if (shouldOpen) {
        sheet.hidden = false;
        syncNowPlayingQueue({ force: true });
        // Reflow forcé (14/12/2026) : l'état de départ est posé avant is-visible, la transition d'entrée joue
        // toujours (un seul rAF pouvait la sauter).
        void sheet.offsetWidth;
        sheet.classList.add("is-visible");
        if (transport.overlayQueueList) transport.overlayQueueList.scrollTop = 0;
        return;
      }
      sheet.classList.remove("is-visible");
      // Sortie (14/12/2026) : cacher tout de suite coupait les transitions CSS (panneau 280 ms, voile 240 ms).
      // On cache à la fin de la transition du panneau ; sans animation, ou file en page (ordinateur), tout de suite.
      const panel = transport.overlayQueuePanel;
      if (sheet.hidden || !panel || prefersReducedMotion() || isNowPlayingQueueInline()) {
        sheet.hidden = true;
        return;
      }
      let fallbackTimer = 0;
      const finish = function (event) {
        if (event && (event.target !== panel || event.propertyName !== "transform")) return;
        panel.removeEventListener("transitionend", finish);
        window.clearTimeout(fallbackTimer);
        if (gen === nowPlayingQueueSheetGen) sheet.hidden = true;
      };
      panel.addEventListener("transitionend", finish);
      fallbackTimer = window.setTimeout(finish, 320);
    }

    function syncNowPlayingOverlay() {
      if (!NOW_PLAYING_OVERLAY_ENABLED) {
        disableNowPlayingOverlayUi();
        return;
      }
      const transport = audioState.transport;
      if (!transport || !transport.overlay) return;

      const audio = audioState.audio;
      const track = getCurrentPlaylistTrack();
      const hasTrack = Boolean(audio && getCurrentPlayableAudioSrc(audio));
      const title =
        normalizeTrackTitle(track && track.name ? track.name : "") ||
        (hasTrack ? "INFRA." : "Aucune lecture");
      const album =
        normalizeAlbumTitle(track && track.album ? track.album : getCurrentAlbumTitle()) || "INFRA.";
      const albumHref = hasTrack ? getCurrentTrackAlbumPage(track) : "";
      const artwork = resolveCoverUrl(track, { width: 1200 });
      const isRadioMode = audioState.homeMode === "radio";
      const canSkip = Boolean(audioState.playlist && audioState.playlist.length > 1);
      const shuffleActive = Boolean(audioState.shuffleOn && !isRadioMode);

      if (transport.overlayTitle) {
        transport.overlayTitle.textContent = title;
      }
      if (transport.overlayAlbum) {
        transport.overlayAlbum.textContent = album;
        transport.overlayAlbum.href = albumHref || "#";
        transport.overlayAlbum.classList.toggle("is-link", Boolean(albumHref));
        transport.overlayAlbum.setAttribute(
          "aria-label",
          albumHref ? "Ouvrir l'album du titre en lecture" : "Album en lecture"
        );
      }
      if (transport.overlayCover) {
        const coverToken = ++audioState.coverUpdateToken;
        setCoverWhenReady(transport.overlayCover, artwork, getMediaSessionFallbackArtwork(), coverToken);
        transport.overlayCover.alt = `Pochette ${album}`;
        if (transport.overlayBackdrop) {
          setCoverBackgroundStable(
            transport.overlayBackdrop,
            artwork,
            getMediaSessionFallbackArtwork(),
            coverToken
          );
        }
      }
      if (audioState.nowPlayingOpen && !audioState.nowPlayingClosing) {
        applyNowPlayingThemeColor(artwork);
      }
      syncCurrentFavoriteButtons();

      if (transport.overlayShuffle) {
        transport.overlayShuffle.disabled = !canSkip;
        transport.overlayShuffle.classList.toggle("is-on", shuffleActive);
        transport.overlayShuffle.classList.remove("is-muted-active");
        transport.overlayShuffle.setAttribute("aria-pressed", shuffleActive ? "true" : "false");
        transport.overlayShuffle.setAttribute(
          "aria-label",
          isRadioMode
            ? "Activer le shuffle album et desactiver la radio"
            : shuffleActive
              ? "Desactiver le shuffle album"
              : "Activer le shuffle album"
        );
      }
      if (transport.overlayPrev) transport.overlayPrev.disabled = !canSkip;
      if (transport.overlayNext) transport.overlayNext.disabled = !canSkip;
      if (transport.overlayToggle) {
        const isPlaying = Boolean(audio && !audio.paused);
        transport.overlayToggle.classList.toggle("is-on", isPlaying);
        transport.overlayToggle.disabled = !(hasTrack || (audioState.playlist && audioState.playlist.length));
        transport.overlayToggle.setAttribute("aria-label", isPlaying ? "Pause" : "Lecture");
      }
      if (transport.overlayRadio) {
        transport.overlayRadio.disabled = false;
        transport.overlayRadio.classList.toggle("is-on", isRadioMode);
        transport.overlayRadio.setAttribute("aria-pressed", isRadioMode ? "true" : "false");
        transport.overlayRadio.setAttribute(
          "aria-label",
          isRadioMode ? "Desactiver la radio aleatoire" : "Activer la radio aleatoire"
        );
      }
      if (transport.overlayVolumeWrap) {
        transport.overlayVolumeWrap.hidden = isIosDevice() || !audioState.nowPlayingVolumeVisible;
      }
      if (transport.overlayVolumeToggle) {
        const volumeVisible = Boolean(!isIosDevice() && audioState.nowPlayingVolumeVisible);
        transport.overlayVolumeToggle.hidden = isIosDevice();
        transport.overlayVolumeToggle.classList.toggle("is-on", volumeVisible);
        transport.overlayVolumeToggle.setAttribute("aria-pressed", volumeVisible ? "true" : "false");
        transport.overlayVolumeToggle.setAttribute(
          "aria-label",
          volumeVisible ? "Masquer le volume" : "Afficher le volume"
        );
      }
      if (transport.overlayVolume && audio && !isIosDevice()) {
        const volume = Number.isFinite(audio.volume) ? audio.volume : 1;
        transport.overlayVolume.value = String(Math.max(0, Math.min(1, volume)));
      }

      syncNowPlayingQueue();
      syncNowPlayingOverlayProgress();
    }

    function syncNowPlayingQueue(options) {
      const opts = options || {};
      const transport = audioState.transport;
      if (!transport || !transport.overlayQueue || !transport.overlayQueueList) return;
      let list = Array.isArray(audioState.playlist) ? audioState.playlist : [];
      const currentIndex = getCurrentPlaylistIndexSafe();
      const nextIndices = getQueuePreviewIndices(48);
      // Radio can extend and replace its materialized queue while calculating the
      // preview, so always render/count against the resulting playlist instance.
      list = Array.isArray(audioState.playlist) ? audioState.playlist : list;
      const indices =
        currentIndex >= 0 && currentIndex < list.length
          ? [currentIndex].concat(
              nextIndices.filter(function (index) {
                return index !== currentIndex;
              })
            )
          : nextIndices;
      const hasQueue = indices.length > 1;

      transport.overlayQueue.hidden = !hasQueue;
      if (transport.overlayQueueToggle) {
        transport.overlayQueueToggle.disabled = !hasQueue;
        transport.overlayQueueToggle.setAttribute(
          "aria-expanded",
          audioState.nowPlayingQueueOpen && hasQueue ? "true" : "false"
        );
      }
      if (transport.overlayQueueCount) {
        const count = Math.max(0, indices.length - 1);
        transport.overlayQueueCount.textContent = count > 0 ? String(count) : "";
        transport.overlayQueueCount.hidden = count <= 0;
      }

      if (!hasQueue || !list.length) {
        if (nowPlayingQueueRenderKey || transport.overlayQueueList.childNodes.length) {
          transport.overlayQueueList.replaceChildren();
          nowPlayingQueueRenderKey = "";
        }
        if (audioState.nowPlayingQueueOpen) setNowPlayingQueueOpen(false);
        return;
      }

      // Keep the closed queue lightweight: only its availability and count need
      // to stay current. The rows (and their covers) are rendered on demand.
      if (!audioState.nowPlayingOpen || !audioState.nowPlayingQueueOpen) return;

      const renderKey = [
        String(audioState.playlistKind || ""),
        String(audioState.homeMode || ""),
        audioState.shuffleOn ? "1" : "0",
        String(currentIndex),
        indices
          .map(function (index) {
            const sourceTrack = list[index] || {};
            const meta = getTrackMetaByAssetPath(sourceTrack.src || "") || {};
            return [
              index,
              sourceTrack.src || "",
              sourceTrack.name || meta.name || "",
              sourceTrack.album || meta.album || "",
              sourceTrack.artwork || meta.artwork || "",
              sourceTrack.duration || getCachedTrackDuration(sourceTrack.src || "") || meta.duration || ""
            ].join("\u001e");
          })
          .join("\u001d")
      ].join("\u001f");
      if (!opts.force && renderKey === nowPlayingQueueRenderKey) return;
      transport.overlayQueueList.replaceChildren();

      const fragment = document.createDocumentFragment();
      const queueKeyOccurrences = new Map();
      indices.forEach(function (index, position) {
        const sourceTrack = list[index];
        if (!sourceTrack) return;
        const track = mergeTrackMetadata(sourceTrack);
        const title = normalizeTrackTitle(track && track.name ? track.name : "") || `Titre ${index + 1}`;
        const album = normalizeAlbumTitle(track && track.album ? track.album : "");
        const meta = getTrackMetaByAssetPath(track && track.src ? track.src : "");
        const duration =
          String(
            (track && track.duration) ||
              getCachedTrackDuration(track && track.src ? track.src : "") ||
              (meta && meta.duration) ||
              ""
          ).trim() || "--:--";
        const artwork =
          resolveCoverUrl(track, { width: 1200 }) ||
          normalizeArtworkUrl(
            (track && track.artwork) ||
              (meta && meta.artwork) ||
              getCurrentTrackArtwork(track) ||
              getMediaSessionFallbackArtwork()
          );
        const isCurrent = index === currentIndex;
        const item = document.createElement("button");
        item.type = "button";
        item.className = "now-playing-up-next-item";
        item.classList.toggle("is-current", isCurrent);
        item.setAttribute("data-now-playing-queue-index", String(index));
        const queueTrackIdentity = [String((track && track.src) || ""), title, album].join("\u001f");
        const queueTrackOccurrence = (queueKeyOccurrences.get(queueTrackIdentity) || 0) + 1;
        queueKeyOccurrences.set(queueTrackIdentity, queueTrackOccurrence);
        item.setAttribute(
          "data-now-playing-queue-key",
          `${encodeURIComponent(queueTrackIdentity)}:${queueTrackOccurrence}`
        );
        item.setAttribute("aria-label", isCurrent ? `En lecture ${title}` : `Lire ${title}`);
        if (isCurrent) item.setAttribute("aria-current", "true");
        if (!isCurrent) {
          item.draggable = true;
          item.setAttribute("data-now-playing-queue-draggable", "true");
          item.setAttribute("title", "Glisser ou maintenir appuyé pour réordonner À suivre");
        }

        const numberEl = document.createElement("span");
        numberEl.className = "now-playing-up-next-number";
        if (isCurrent) {
          numberEl.classList.add("now-playing-up-next-eq-wrap");
          numberEl.setAttribute("aria-hidden", "true");
          const eqEl = document.createElement("span");
          eqEl.className = "now-playing-up-next-eq";
          eqEl.setAttribute("aria-hidden", "true");
          for (let barIndex = 0; barIndex < 4; barIndex += 1) {
            eqEl.appendChild(document.createElement("span"));
          }
          numberEl.appendChild(eqEl);
        } else {
          numberEl.textContent = String(position).padStart(2, "0");
        }
        item.appendChild(numberEl);

        const thumbWrap = document.createElement("span");
        thumbWrap.className = "now-playing-up-next-thumb-wrap";

        const thumbEl = document.createElement("img");
        thumbEl.className = "now-playing-up-next-thumb";
        thumbEl.alt = "";
        thumbEl.decoding = "async";
        thumbEl.loading = position < 6 ? "eager" : "lazy";
        thumbEl.setAttribute("fetchpriority", position < 3 ? "high" : "low");
        thumbEl.src = artwork;
        thumbWrap.appendChild(thumbEl);
        item.appendChild(thumbWrap);

        const metaEl = document.createElement("span");
        metaEl.className = "now-playing-up-next-meta";

        const titleEl = document.createElement("span");
        titleEl.className = "now-playing-up-next-title";
        titleEl.textContent = title;
        metaEl.appendChild(titleEl);

        if (album) {
          const albumEl = document.createElement("span");
          albumEl.className = "now-playing-up-next-album";
          albumEl.textContent = album;
          metaEl.appendChild(albumEl);
        }
        item.appendChild(metaEl);

        const durationEl = document.createElement("span");
        durationEl.className = "now-playing-up-next-duration";
        durationEl.textContent = duration;
        item.appendChild(durationEl);

        fragment.appendChild(item);
      });

      transport.overlayQueueList.appendChild(fragment);
      nowPlayingQueueRenderKey = renderKey;
    }

    function syncNowPlayingOverlayProgress() {
      if (!NOW_PLAYING_OVERLAY_ENABLED) return;
      const transport = audioState.transport;
      if (!transport || !transport.overlay) return;

      const audio = audioState.audio;
      const hasSource = Boolean(audio && getCurrentPlayableAudioSrc(audio));
      const hasDuration = Boolean(
        !audioState.sourceMetadataPending && audio && Number.isFinite(audio.duration) && audio.duration > 0
      );
      const formatPlaybackTime = function (seconds) {
        return Number.isFinite(seconds) && seconds > 0 ? formatTrackDuration(seconds) : "0:00";
      };
      const currentValue = hasDuration ? formatPlaybackTime(audio.currentTime) : "0:00";
      const remainingValue = hasDuration
        ? `-${formatPlaybackTime(Math.max(0, audio.duration - audio.currentTime))}`
        : "-0:00";
      const percent = hasDuration
        ? Math.max(0, Math.min(100, (audio.currentTime / audio.duration) * 100))
        : 0;

      if (!audioState.nowPlayingSeeking) {
        // 23/11/2026 : seulement ce qui change (même raison que le mini-lecteur).
        if (transport.overlayCurrent && transport.overlayCurrent.textContent !== currentValue) transport.overlayCurrent.textContent = currentValue;
        if (transport.overlayDuration && transport.overlayDuration.textContent !== remainingValue) transport.overlayDuration.textContent = remainingValue;
        const width = `${percent}%`;
        if (transport.overlayFill && transport.overlayFill.style.width !== width) transport.overlayFill.style.width = width;
      }
      if (transport.overlayProgress) transport.overlayProgress.disabled = !(hasSource && hasDuration);
    }

    return {
      readNowPlayingVolumeVisible: readNowPlayingVolumeVisible,
      persistNowPlayingVolumeVisible: persistNowPlayingVolumeVisible,
      setNowPlayingVolumeVisible: setNowPlayingVolumeVisible,
      toggleNowPlayingVolumeVisible: toggleNowPlayingVolumeVisible,
      getFallbackNowPlayingThemeColor: getFallbackNowPlayingThemeColor,
      extractImageThemeColor: extractImageThemeColor,
      applyNowPlayingThemeColor: applyNowPlayingThemeColor,
      restoreNowPlayingThemeColor: restoreNowPlayingThemeColor,
      prefersReducedMotion: prefersReducedMotion,
      getNowPlayingMiniRect: getNowPlayingMiniRect,
      cancelNowPlayingPanelAnimations: cancelNowPlayingPanelAnimations,
      animateNowPlayingPanel: animateNowPlayingPanel,
      disableNowPlayingOverlayUi: disableNowPlayingOverlayUi,
      openNowPlayingOverlay: openNowPlayingOverlay,
      closeNowPlayingOverlay: closeNowPlayingOverlay,
      setNowPlayingQueueOpen: setNowPlayingQueueOpen,
      syncNowPlayingOverlay: syncNowPlayingOverlay,
      syncNowPlayingQueue: syncNowPlayingQueue,
      syncNowPlayingOverlayProgress: syncNowPlayingOverlayProgress
    };
  }

  window.InfraNowPlaying = Object.assign(window.InfraNowPlaying || {}, {
    createNowPlaying: createNowPlaying
  });
})();
