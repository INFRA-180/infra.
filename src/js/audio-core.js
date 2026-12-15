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

  function createAudioCore(context) {
    const ctx = context || {};
    const audioState = ctx.audioState || {};
    const PREFETCH_NEXT_ENABLED = Boolean(ctx.PREFETCH_NEXT_ENABLED);
    const PREVIOUS_RESTART_THRESHOLD_SECONDS = 3;
    // Délais du démarrage d'un morceau (nommés le 14/12/2026, valeurs inchangées, en millisecondes).
    // iPhone plus lent à rendre l'audio prêt : délais plus longs.
    const READY_WAIT_MIN_MS = 80; // attente de « prêt » : jamais moins
    const READY_WAIT_DEFAULT_MS = 180; // attente de « prêt » sans délai donné
    const RECOVERY_READY_WAIT_MS = { ios: 1200, other: 900 }; // reprise après erreur réseau
    const RECOVERY_PROBE_DELAY_MS = 800; // reprise : petite pause avant de re-sonder la source
    const ABORT_RETRY_READY_WAIT_MS = { ios: 900, other: 700 }; // nouvel essai après lecture interrompue
    const RESET_READY_WAIT_MS = { ios: 900, other: 650 }; // source remise à zéro
    const FAST_READY_WAIT_MS = { ios: 110, other: 220 }; // attente courte avant de lancer la lecture
    const AUTO_ADVANCE_DEBOUNCE_MS = 200; // deux fins de morceau rapprochées : une seule avance
    const START_IN_FLIGHT_GRACE_MS = 450; // démarrage en cours : on n'insiste pas avant ce délai
    const byDevice = function (pair) {
      return isIosDevice() ? pair.ios : pair.other;
    };

    const savePlaybackQueueContext = method(ctx, "savePlaybackQueueContext");
    const getCurrentLogicalAudioSrc = method(ctx, "getCurrentLogicalAudioSrc", function () {
      return "";
    });
    const srcMatches = method(ctx, "srcMatches", function () {
      return false;
    });
    const hashString = method(ctx, "hashString", function () {
      return 0;
    });
    const ensureRadioQueue = method(ctx, "ensureRadioQueue", function () {
      return false;
    });
    const normalizeAudioSourceUrl = method(ctx, "normalizeAudioSourceUrl", function (value) {
      return String(value || "");
    });
    const revokeActiveBlobUrl = method(ctx, "revokeActiveBlobUrl");
    const loadMediaElementForPlayback = method(ctx, "loadMediaElementForPlayback");
    const toAbsoluteUrlOrEmpty = method(ctx, "toAbsoluteUrlOrEmpty", function (value) {
      return String(value || "");
    });
    const getCurrentPlayableAudioSrc = method(ctx, "getCurrentPlayableAudioSrc", function () {
      return "";
    });
    const registerTrackFailure = method(ctx, "registerTrackFailure", function () {
      return 0;
    });
    const getTrackByIndex = method(ctx, "getTrackByIndex", function () {
      return null;
    });
    const setTrackStatus = method(ctx, "setTrackStatus");
    const clearFadeTimer = method(ctx, "clearFadeTimer");
    const syncAudioUi = method(ctx, "syncAudioUi");
    const clearWaitingRecovery = method(ctx, "clearWaitingRecovery");
    const clearOtherTrackStatuses = method(ctx, "clearOtherTrackStatuses");
    const clearTrackStatus = method(ctx, "clearTrackStatus");
    const getAudioTelemetryNow = method(ctx, "getAudioTelemetryNow", function () {
      return Date.now();
    });
    const getAudioAssetPath = method(ctx, "getAudioAssetPath", function () {
      return "";
    });
    const trackAudioRuntimeEvent = method(ctx, "trackAudioRuntimeEvent");
    const buildAudioMonitorPayload = method(ctx, "buildAudioMonitorPayload", function () {
      return {};
    });
    const logAudioAuditEvent = method(ctx, "logAudioAuditEvent");
    const getAudioSource = method(ctx, "getAudioSource", function () {
      return "";
    });
    const clearNextTrackPrefetch = method(ctx, "clearNextTrackPrefetch");
    const resetPreparedInitialGlobalRandomPlayback = method(ctx, "resetPreparedInitialGlobalRandomPlayback");
    const fadeInAudio = method(ctx, "fadeInAudio");
    const forceAudioFullVolume = method(ctx, "forceAudioFullVolume");
    const bindMediaSessionActions = method(ctx, "bindMediaSessionActions");
    const syncMediaSessionMetadata = method(ctx, "syncMediaSessionMetadata");
    const scheduleMediaSessionResync = method(ctx, "scheduleMediaSessionResync");
    const startAudioRaf = method(ctx, "startAudioRaf");
    const fadeOutAudio = method(ctx, "fadeOutAudio", function () {
      return Promise.resolve();
    });
    const isIosDevice = method(ctx, "isIosDevice", function () {
      return false;
    });
    const scheduleSilentCheck = method(ctx, "scheduleSilentCheck");
    const getAutoPrefetchedNextIndex = method(ctx, "getAutoPrefetchedNextIndex", function () {
      return -1;
    });
    const ensureRadioPlaylistForNavigation = method(ctx, "ensureRadioPlaylistForNavigation", function () {
      return true;
    });
    const ensurePlayablePlaylistContext = method(ctx, "ensurePlayablePlaylistContext");
    const canStartInitialGlobalRandomPlayback = method(
      ctx,
      "canStartInitialGlobalRandomPlayback",
      function () {
        return false;
      }
    );
    const startGlobalRandomPlayback = method(ctx, "startGlobalRandomPlayback");
    const ensureRadioPlaylistLoaded = method(ctx, "ensureRadioPlaylistLoaded", function () {
      return Promise.resolve([]);
    });
    const syncRadioQueueToPlaylist = method(ctx, "syncRadioQueueToPlaylist");
    const updateProgressUi = method(ctx, "updateProgressUi");
    const saveResumeState = method(ctx, "saveResumeState");
    const markAudioPauseIntent = method(ctx, "markAudioPauseIntent");
    const extendAlbumPlaylistToNextAlbum = method(ctx, "extendAlbumPlaylistToNextAlbum", function () {
      return -1;
    });
    const extendAlbumPlaylistToPreviousAlbum = method(ctx, "extendAlbumPlaylistToPreviousAlbum", function () {
      return -1;
    });
    const beginAudioRecovery = method(ctx, "beginAudioRecovery");
    const failAudioRecovery = method(ctx, "failAudioRecovery");
    const maybePrefetchNextTrack = method(ctx, "maybePrefetchNextTrack");
    const probeAudioSourceForRecovery = method(ctx, "probeAudioSourceForRecovery", function () {
      return Promise.resolve({ ok: true, result: "probe_unavailable" });
    });

    function createMediaCommandToken(action) {
      audioState.mediaCommandSequence = Number(audioState.mediaCommandSequence || 0) + 1;
      return `cmd-${String(action || "media")}-${Date.now().toString(36)}-${audioState.mediaCommandSequence}`;
    }

    function getMediaCommandOrigin(options) {
      const opts = options || {};
      if (opts.fromMediaSession) return "media_session";
      if (opts.fromTransportControl) return "transport";
      return "ui";
    }

    function getMediaCommandSurfaceHint(options) {
      const opts = options || {};
      if (!opts.fromMediaSession) return String(opts.surface || "ui");
      const visibility = typeof document !== "undefined" ? String(document.visibilityState || "") : "";
      if (visibility === "hidden") return "remote_hidden";
      if (visibility === "visible") return "remote_visible";
      return "remote_unknown";
    }

    function emitMediaCommand(action, options, details) {
      const opts = options || {};
      if (!opts.fromMediaSession && !opts.fromTransportControl) return "";
      const audio = audioState.audio;
      const commandToken = String(opts.commandToken || createMediaCommandToken(action));
      const currentIndex = Number.isInteger(audioState.currentIndex) ? audioState.currentIndex : -1;
      const currentTrack = currentIndex >= 0 ? audioState.playlist[currentIndex] : null;
      trackAudioRuntimeEvent(
        "media_command",
        Object.assign(
          buildAudioMonitorPayload(
            currentTrack,
            currentIndex,
            audioState.activeLogicalSrc || (audio && (audio.currentSrc || audio.src)) || ""
          ),
          {
            command_token: commandToken,
            command_sequence: Number.isFinite(opts.commandSequence)
              ? opts.commandSequence
              : audioState.mediaCommandSequence || 0,
            action: String(action || ""),
            origin: getMediaCommandOrigin(opts),
            surface: String(opts.surface || (opts.fromMediaSession ? "media_session" : "transport")),
            surface_hint: getMediaCommandSurfaceHint(opts),
            before_paused: Object.prototype.hasOwnProperty.call(opts, "commandBeforePaused")
              ? Boolean(opts.commandBeforePaused)
              : Boolean(audio && audio.paused),
            before_current_time: Number.isFinite(opts.commandBeforeCurrentTime)
              ? opts.commandBeforeCurrentTime
              : audio && Number.isFinite(audio.currentTime)
                ? audio.currentTime
                : 0,
            from_index: currentIndex
          },
          details || {}
        )
      );
      return commandToken;
    }

    function restartCurrentTrackFromBeginning(options, details) {
      const audio = audioState.audio;
      if (!audio) return false;
      const before = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      try {
        audio.currentTime = 0;
      } catch (_err) {
        emitMediaCommand(
          "previous",
          options,
          Object.assign(
            {
              decision: "restart",
              outcome: "rejected",
              after_current_time: before,
              after_paused: Boolean(audio.paused)
            },
            details || {}
          )
        );
        return false;
      }
      updateProgressUi();
      saveResumeState();
      syncMediaSessionMetadata({ forcePosition: true });
      emitMediaCommand(
        "previous",
        options,
        Object.assign(
          {
            decision: "restart",
            outcome: before > 0 ? "success" : "noop",
            after_current_time: 0,
            after_paused: Boolean(audio.paused)
          },
          details || {}
        )
      );
      return true;
    }

    function seekCurrentAudioToRatio(ratio) {
      const audio = audioState.audio;
      if (!audio) return;
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

      const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
      audio.currentTime = clamped * audio.duration;
      updateProgressUi();
      saveResumeState();
      syncMediaSessionMetadata({ forcePosition: true });
    }

    function computePlaylistToken(list) {
      if (!Array.isArray(list) || !list.length) return "";
      return list.map((track) => String((track && track.src) || "").trim()).join("|");
    }

    function syncPlaylistContext(list, options) {
      const opts = options || {};
      const nextToken = computePlaylistToken(list);
      if (nextToken !== audioState.playlistToken) {
        audioState.playlistToken = nextToken;
        audioState.upcomingTrackPlan = null;
        audioState.upcomingTrackPlanGeneration = Number(audioState.upcomingTrackPlanGeneration || 0) + 1;
        if (!opts.preserveRecent) audioState.recentPlayed = [];
      }
      savePlaybackQueueContext();
    }

    function rememberPlayedIndex(index, options) {
      if (!Number.isInteger(index) || index < 0) return;
      const opts = options || {};
      const list = audioState.recentPlayed;
      const existingAt = list.indexOf(index);
      if (existingAt >= 0) list.splice(existingAt, 1);
      list.push(index);

      const dynamicLimit = Math.max(
        2,
        Math.min(audioState.playlist.length - 1, audioState.recentPlayedLimit)
      );
      while (list.length > dynamicLimit) {
        list.shift();
      }

      if (audioState.homeMode === "radio" || !audioState.shuffleOn) return;
      if (!Array.isArray(audioState.shuffleHistory)) audioState.shuffleHistory = [];
      if (!Number.isInteger(audioState.shuffleHistoryCursor)) {
        audioState.shuffleHistoryCursor = audioState.shuffleHistory.length - 1;
      }
      if (Number.isInteger(opts.shuffleHistoryCursor)) {
        audioState.shuffleHistoryCursor = Math.max(
          0,
          Math.min(opts.shuffleHistoryCursor, audioState.shuffleHistory.length - 1)
        );
        return;
      }
      const src = String((audioState.playlist[index] && audioState.playlist[index].src) || "");
      if (!src) return;
      const currentHistorySrc = audioState.shuffleHistory[audioState.shuffleHistoryCursor] || "";
      if (currentHistorySrc && srcMatches(currentHistorySrc, src)) return;
      audioState.shuffleHistory = audioState.shuffleHistory.slice(0, audioState.shuffleHistoryCursor + 1);
      audioState.shuffleHistory.push(src);
      while (audioState.shuffleHistory.length > 40) audioState.shuffleHistory.shift();
      audioState.shuffleHistoryCursor = audioState.shuffleHistory.length - 1;
    }

    function ensureCurrentIndexFromAudio() {
      const audio = audioState.audio;
      if (!audio || !audioState.playlist.length) return -1;
      const src = getCurrentLogicalAudioSrc();
      if (!src) return -1;
      const matchIndex = audioState.playlist.findIndex((track) => srcMatches(track.src, src));
      if (matchIndex >= 0) {
        audioState.currentIndex = matchIndex;
        return matchIndex;
      }

      return -1;
    }

    function getCurrentPlaylistIndexSafe() {
      const list = audioState.playlist;
      if (!Array.isArray(list) || !list.length) return -1;
      if (
        Number.isInteger(audioState.currentIndex) &&
        audioState.currentIndex >= 0 &&
        audioState.currentIndex < list.length
      ) {
        return audioState.currentIndex;
      }
      const fromAudio = ensureCurrentIndexFromAudio();
      if (fromAudio >= 0) return fromAudio;
      return 0;
    }

    function getQueuePreviewIndices(limit) {
      let list = Array.isArray(audioState.playlist) ? audioState.playlist : [];
      if (!list.length) return [];
      const requested = Math.max(1, Math.floor(Number(limit) || 8));
      const planDepth = Math.max(requested, 5);
      let currentIndex = getCurrentPlaylistIndexSafe();
      if (currentIndex < 0 || currentIndex >= list.length) return [];

      if (audioState.homeMode === "radio" && Array.isArray(audioState.radioQueue)) {
        ensureRadioQueue(Math.max(audioState.radioQueueMinRemaining || 0, planDepth));
        list = audioState.playlist;
        const currentSrc = getCurrentLogicalAudioSrc();
        const bySrc = currentSrc ? list.findIndex((track) => track && srcMatches(track.src, currentSrc)) : -1;
        const cursor =
          bySrc >= 0
            ? bySrc
            : Number.isInteger(audioState.radioQueueCursor) && audioState.radioQueueCursor >= 0
              ? audioState.radioQueueCursor
              : currentIndex;
        const ordered = [];
        for (let index = cursor + 1; index < list.length && ordered.length < planDepth; index += 1) {
          ordered.push(index);
        }
        audioState.upcomingTrackPlan = {
          mode: "radio",
          baseSrc: String(list[cursor] && list[cursor].src ? list[cursor].src : currentSrc || ""),
          baseIndex: cursor,
          entries: ordered.map((index) => ({
            index,
            src: String(list[index] && list[index].src ? list[index].src : "")
          }))
        };
        return ordered.slice(0, requested);
      }

      if (!audioState.shuffleOn) {
        const ordered = [];
        let extensionGuard = 0;
        while (ordered.length < planDepth) {
          list = Array.isArray(audioState.playlist) ? audioState.playlist : [];
          const nextIndex = currentIndex + ordered.length + 1;
          if (nextIndex < list.length) {
            ordered.push(nextIndex);
            continue;
          }
          if (extensionGuard >= planDepth) break;
          extensionGuard += 1;
          const extendedIndex = extendAlbumPlaylistToNextAlbum({
            reason: "queue_preview",
            fromIndex: list.length - 1
          });
          if (!Number.isInteger(extendedIndex) || extendedIndex < 0) break;
        }
        list = Array.isArray(audioState.playlist) ? audioState.playlist : [];
        audioState.upcomingTrackPlan = {
          mode: "linear",
          baseSrc: String(list[currentIndex] && list[currentIndex].src ? list[currentIndex].src : ""),
          baseIndex: currentIndex,
          entries: ordered.map((index) => ({
            index,
            src: String(list[index] && list[index].src ? list[index].src : "")
          }))
        };
        return ordered.slice(0, requested);
      }

      const currentTrack = list[currentIndex];
      const currentSrc = String(currentTrack && currentTrack.src ? currentTrack.src : "");
      const existing =
        audioState.upcomingTrackPlan && audioState.upcomingTrackPlan.mode === "shuffle"
          ? audioState.upcomingTrackPlan
          : null;
      let retained = [];
      if (
        Array.isArray(audioState.shuffleHistory) &&
        Number.isInteger(audioState.shuffleHistoryCursor) &&
        audioState.shuffleHistoryCursor >= 0
      ) {
        retained = audioState.shuffleHistory
          .slice(audioState.shuffleHistoryCursor + 1)
          .map((src) => ({ src }));
      }
      if (existing) {
        let existingRetained = [];
        if (srcMatches(existing.baseSrc, currentSrc)) {
          existingRetained = existing.entries.slice();
        } else {
          const consumedAt = existing.entries.findIndex(
            (entry) => entry && srcMatches(entry.src, currentSrc)
          );
          if (consumedAt >= 0) existingRetained = existing.entries.slice(consumedAt + 1);
        }
        retained = retained.concat(existingRetained);
      }

      const seen = new Set([currentSrc]);
      retained = retained
        .map((entry) => {
          const index = list.findIndex((track) => track && entry && srcMatches(track.src, entry.src));
          return index >= 0 ? { index, src: String(list[index].src || "") } : null;
        })
        .filter((entry) => {
          if (!entry || !entry.src || seen.has(entry.src)) return false;
          seen.add(entry.src);
          return true;
        });

      const seed = hashString(
        `${currentSrc || currentIndex}|${audioState.playlistToken}|${audioState.shuffleSessionSeed || "shuffle-session"}|shuffle-materialized`
      );
      const recentSet = new Set(
        (audioState.recentPlayed || [])
          .map((index) => {
            const track = list[index];
            return String(track && track.src ? track.src : "");
          })
          .filter(Boolean)
      );
      const candidates = list
        .map((track, index) => ({
          index,
          src: String(track && track.src ? track.src : ""),
          weight: hashString(`${seed}:${track && track.src ? track.src : index}:${index}`)
        }))
        .filter((entry) => entry.src && !seen.has(entry.src) && !recentSet.has(entry.src))
        .sort((left, right) => left.weight - right.weight);
      const fallback = list
        .map((track, index) => ({ index, src: String(track && track.src ? track.src : "") }))
        .filter((entry) => entry.src && !seen.has(entry.src));
      candidates.concat(fallback).some((entry) => {
        if (retained.length >= planDepth) return true;
        if (!entry.src || seen.has(entry.src)) return false;
        seen.add(entry.src);
        retained.push({ index: entry.index, src: entry.src });
        return false;
      });

      const entries = retained.slice(0, planDepth);
      audioState.upcomingTrackPlan = {
        mode: "shuffle",
        baseSrc: currentSrc,
        baseIndex: currentIndex,
        entries
      };
      return entries.slice(0, requested).map((entry) => entry.index);
    }

    function resetAudioElementForSource(audio, srcLike) {
      const src = normalizeAudioSourceUrl(srcLike || "");
      if (!audio || !src) return false;
      revokeActiveBlobUrl();
      try {
        markAudioPauseIntent("source_reset", "recovery");
        audio.pause();
      } catch (_err) {
        // Ignore.
      }
      if (!srcMatches(audio.currentSrc || audio.src || "", src)) {
        try {
          audio.removeAttribute("src");
          audio.load();
        } catch (_err) {
          // Ignore reset failures.
        }
      }
      try {
        audioState.activeLogicalSrc = src;
        audioState.sourceMetadataPending = true;
        // Render the neutral clock before WebKit dispatches loadstart so a
        // retry cannot briefly retain the previous track's duration.
        syncAudioUi();
        audio.crossOrigin = "anonymous";
        audio.src = src;
        loadMediaElementForPlayback(audio);
        return true;
      } catch (_err) {
        return false;
      }
    }

    function waitForAudioReadiness(audio, requestToken, timeoutMs) {
      return new Promise(function (resolve) {
        if (!audio) {
          resolve(false);
          return;
        }
        if (audio.readyState >= 2) {
          resolve(true);
          return;
        }

        let settled = false;
        const timeout = setTimeout(
          function () {
            done(false);
          },
          Math.max(READY_WAIT_MIN_MS, Number(timeoutMs) || READY_WAIT_DEFAULT_MS)
        );

        function done(ready) {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          audio.removeEventListener("loadedmetadata", onReady);
          audio.removeEventListener("canplay", onReady);
          audio.removeEventListener("canplaythrough", onReady);
          audio.removeEventListener("error", onError);
          resolve(Boolean(ready && requestToken === audioState.startRequestToken));
        }

        function onReady() {
          done(true);
        }

        function onError() {
          done(false);
        }

        audio.addEventListener("loadedmetadata", onReady);
        audio.addEventListener("canplay", onReady);
        audio.addEventListener("canplaythrough", onReady);
        audio.addEventListener("error", onError);
      });
    }

    function recoverFromTrackFailure(index, srcLike, requestToken) {
      const activeRequestToken = Number.isInteger(requestToken) ? requestToken : audioState.startRequestToken;
      if (activeRequestToken !== audioState.startRequestToken) return;
      if (!Number.isInteger(index) || index < 0) return;
      const audio = audioState.audio;
      if (!audio) return;
      const src =
        toAbsoluteUrlOrEmpty(srcLike || "") ||
        getCurrentLogicalAudioSrc() ||
        getCurrentPlayableAudioSrc(audio);
      const recoveryKey = `${activeRequestToken}|${src}`;
      const activeRecovery = audioState.trackFailureRecovery;
      if (activeRecovery && activeRecovery.key === recoveryKey) return;
      if (activeRecovery && activeRecovery.timer) clearTimeout(activeRecovery.timer);
      const recoveryRecord = { key: recoveryKey, timer: 0 };
      audioState.trackFailureRecovery = recoveryRecord;
      const failures = registerTrackFailure(src);
      const track = getTrackByIndex(index);
      const maxRetries = 1;
      if (failures > maxRetries) {
        audioState.trackFailureRecovery = null;
        failAudioRecovery({
          request_token: activeRequestToken,
          reason: "retry_limit",
          strategy: "reset_source"
        });
        setTrackStatus(track, "Chargement du fichier audio, réessaie dans quelques secondes.", {
          retry: true
        });
        clearFadeTimer();
        syncAudioUi();
        return;
      }

      setTrackStatus(track, "Chargement du fichier audio...");
      beginAudioRecovery({
        request_token: activeRequestToken,
        reason: "playback_failure",
        strategy: "range_probe_reset"
      });

      function failRecovery(reason, details) {
        if (audioState.trackFailureRecovery === recoveryRecord) {
          audioState.trackFailureRecovery = null;
        }
        const diagnostic = details && typeof details === "object" ? details : {};
        failAudioRecovery({
          request_token: activeRequestToken,
          reason: String(reason || "recovery_failed"),
          strategy: "range_probe_reset",
          error_name: diagnostic.error_name || diagnostic.errorName || "",
          status: Number.isFinite(Number(diagnostic.status)) ? Number(diagnostic.status) : null,
          result: diagnostic.result || ""
        });
        setTrackStatus(track, "Chargement du fichier audio, réessaie dans quelques secondes.", {
          retry: true
        });
        clearFadeTimer();
        syncAudioUi();
      }

      function clearRecoveryRecord() {
        if (audioState.trackFailureRecovery === recoveryRecord) {
          audioState.trackFailureRecovery = null;
        }
      }

      recoveryRecord.timer = setTimeout(function () {
        if (audioState.trackFailureRecovery !== recoveryRecord) return;
        if (activeRequestToken !== audioState.startRequestToken) {
          clearRecoveryRecord();
          return;
        }
        if (audioState.currentIndex !== index || !audio.paused) {
          clearRecoveryRecord();
          return;
        }
        recoveryRecord.timer = 0;
        Promise.resolve(
          probeAudioSourceForRecovery(src, {
            request_token: activeRequestToken,
            reason: "playback_failure",
            monitor_payload: buildAudioMonitorPayload(audioState.playlist[index], index, src)
          })
        )
          .then(function (probe) {
            if (audioState.trackFailureRecovery !== recoveryRecord) return;
            if (activeRequestToken !== audioState.startRequestToken) return;
            if (audioState.currentIndex !== index || !audio.paused) {
              clearRecoveryRecord();
              return;
            }
            const diagnostic =
              probe && typeof probe === "object" ? probe : { ok: false, result: "probe_invalid" };
            if (!diagnostic.ok) {
              failRecovery(diagnostic.reason || diagnostic.result || "probe_failed", diagnostic);
              return;
            }
            if (!resetAudioElementForSource(audio, src)) {
              failRecovery("source_reset_failed", diagnostic);
              return;
            }
            waitForAudioReadiness(audio, activeRequestToken, byDevice(RECOVERY_READY_WAIT_MS)).then(
              function (ready) {
                if (audioState.trackFailureRecovery !== recoveryRecord) return;
                if (activeRequestToken !== audioState.startRequestToken) return;
                if (audioState.currentIndex !== index || !audio.paused) {
                  clearRecoveryRecord();
                  return;
                }
                if (!ready) {
                  failRecovery("readiness_timeout", diagnostic);
                  return;
                }
                let playResult = null;
                try {
                  playResult = audio.play();
                } catch (playErr) {
                  failRecovery("reset_play_rejected", {
                    error_name: playErr && playErr.name ? playErr.name : "Error",
                    result: "play_threw"
                  });
                  return;
                }
                Promise.resolve(playResult)
                  .then(function () {
                    if (audioState.trackFailureRecovery === recoveryRecord) {
                      audioState.trackFailureRecovery = null;
                    }
                  })
                  .catch(function (playErr) {
                    if (activeRequestToken !== audioState.startRequestToken) return;
                    failRecovery("reset_play_rejected", {
                      error_name: playErr && playErr.name ? playErr.name : "Error",
                      result: "play_rejected"
                    });
                  });
              }
            );
          })
          .catch(function (probeErr) {
            if (activeRequestToken !== audioState.startRequestToken) return;
            failRecovery("probe_rejected", {
              error_name: probeErr && probeErr.name ? probeErr.name : "Error",
              result: "network_error"
            });
          });
      }, RECOVERY_PROBE_DELAY_MS);
    }

    function startTrack(index, options) {
      const audio = audioState.audio;
      if (!audio) return;
      if (index < 0 || index >= audioState.playlist.length) return;

      const opts = options || {};
      const target = audioState.playlist[index];
      const shouldSeamless = Boolean(opts.seamless);
      const nextSrc = normalizeAudioSourceUrl(target.src);
      const currentLogicalSrc = getCurrentLogicalAudioSrc();
      const sameTrack = srcMatches(currentLogicalSrc, nextSrc || target.src);
      const forceReloadSameTrack = Boolean(opts.forceReload && sameTrack);
      const rowTrack = getTrackByIndex(index);
      const isAutoAdvance = Boolean(opts.auto);
      const isFromMediaSession = Boolean(opts.fromMediaSession);
      const isFromTransportControl = Boolean(opts.fromTransportControl);
      const isImmediateUserGesture = Boolean(opts.immediatePlay && opts.userGesture);
      const preparedNextIndex = getAutoPrefetchedNextIndex();
      const hasPreparedTransportTarget = isFromTransportControl && preparedNextIndex === index;
      const isFastSkip =
        isAutoAdvance ||
        isFromMediaSession ||
        isFromTransportControl ||
        hasPreparedTransportTarget ||
        isImmediateUserGesture;
      const isPreparedInitialRandom = Boolean(opts.initialRandom);
      const mediaCommandToken = String(opts.commandToken || "");
      const mediaCommandStartedAt = Number(opts.commandStartedAt) || Date.now();

      if (audioState.trackFailureRecovery && audioState.trackFailureRecovery.timer) {
        clearTimeout(audioState.trackFailureRecovery.timer);
      }
      audioState.trackFailureRecovery = null;
      audioState.playAbortRetryToken = 0;

      if (!isFastSkip && !isPreparedInitialRandom && PREFETCH_NEXT_ENABLED) {
        clearNextTrackPrefetch("manual_start");
        resetPreparedInitialGlobalRandomPlayback();
      }

      audioState.currentIndex = index;
      if (audioState.homeMode === "radio" && audioState.playlist === audioState.radioQueue) {
        audioState.radioQueueCursor = index;
      }
      if (
        audioState.homeMode !== "radio" &&
        audioState.playlistKind !== "global" &&
        audioState.playlistKind !== "favorites" &&
        audioState.playlistKind !== "playlist"
      ) {
        audioState.playlistKind = "album";
      }
      if (nextSrc) audioState.activeLogicalSrc = nextSrc;
      // A retry may have reset the same logical URL immediately before this
      // call. Keep its pending state until that new element load has emitted
      // metadata instead of exposing stale duration/progress.
      audioState.sourceMetadataPending = Boolean(audioState.sourceMetadataPending || !sameTrack);
      audioState.trackStartInFlight = true;
      rememberPlayedIndex(index, { shuffleHistoryCursor: opts.shuffleHistoryCursor });
      maybePrefetchNextTrack("track_change", { consumedPrepared: preparedNextIndex === index });
      audioState.pendingSeekRatio = Number.isFinite(opts.seekRatio) ? opts.seekRatio : null;
      audioState.pendingStartTime = Number.isFinite(opts.startTime) ? opts.startTime : null;
      clearWaitingRecovery();
      clearOtherTrackStatuses(rowTrack);
      clearTrackStatus(rowTrack);
      const requestToken = ++audioState.startRequestToken;
      audioState.lastTrackChangeTs = Date.now();
      audioState.audioClickPerfTs = getAudioTelemetryNow();
      audioState.playRequestTs = audioState.lastTrackChangeTs;
      audioState.playRequestToken = requestToken;
      audioState.loggedCacheHitSrc = "";
      audioState.currentTrackPath = getAudioAssetPath(nextSrc || target.src, window.location.href);
      trackAudioRuntimeEvent(
        "startTrack_enter",
        Object.assign(buildAudioMonitorPayload(target, index, nextSrc || target.src), {
          request_token: requestToken,
          trigger: opts.auto
            ? "auto"
            : isFromMediaSession
              ? "media_session"
              : isFromTransportControl
                ? "transport"
                : opts.resume
                  ? "resume"
                  : isImmediateUserGesture
                    ? "cold_radio"
                    : isPreparedInitialRandom
                      ? "initial_random"
                      : "user",
          from_media_session: isFromMediaSession,
          from_transport_control: isFromTransportControl,
          surface: opts.surface || "",
          command_token: mediaCommandToken,
          action: String(opts.mediaAction || ""),
          decision: String(opts.mediaDecision || ""),
          origin: isFromMediaSession ? "media_session" : isFromTransportControl ? "transport" : "",
          surface_hint: mediaCommandToken ? getMediaCommandSurfaceHint(opts) : "",
          initial_random: isPreparedInitialRandom,
          immediate_play: isImmediateUserGesture,
          same_track: sameTrack
        })
      );
      logAudioAuditEvent("click_track", target, index, nextSrc || target.src, {
        request_token: requestToken,
        same_track: sameTrack,
        trigger: opts.auto
          ? "auto"
          : isFromMediaSession
            ? "media_session"
            : isFromTransportControl
              ? "transport"
              : opts.resume
                ? "resume"
                : "user",
        click_perf_ms: audioState.audioClickPerfTs
      });
      logAudioAuditEvent("source_resolved", target, index, nextSrc || target.src, {
        request_token: requestToken,
        branch: getAudioSource(nextSrc) === "r2dev" ? "r2" : "other",
        click_perf_ms: audioState.audioClickPerfTs
      });
      trackAudioRuntimeEvent(
        "play_request",
        Object.assign(buildAudioMonitorPayload(target, index, nextSrc || target.src), {
          request_token: requestToken,
          same_track: sameTrack,
          click_perf_ms: audioState.audioClickPerfTs
        })
      );
      const shouldFastSourceSwitch = isFastSkip;
      const shouldFadeSwitch =
        !shouldFastSourceSwitch && !sameTrack && !audio.paused && Boolean(getCurrentPlayableAudioSrc(audio));

      if (sameTrack && !opts.resume) {
        try {
          audio.currentTime = 0;
        } catch (_err) {
          // Ignore.
        }
      }
      if (sameTrack) {
        clearFadeTimer();
        try {
          audio.volume = 1;
        } catch (_err) {
          // iOS Safari may ignore media volume changes.
        }
      }

      savePlaybackQueueContext();
      syncMediaSessionMetadata({ forcePosition: true });

      // Keep controls/snippets in sync while play() promise resolves.
      syncAudioUi();

      setTrackStatus(rowTrack, "Chargement du fichier audio...");

      function assignDirectSource() {
        if (!nextSrc) return false;
        try {
          audioState.activeLogicalSrc = nextSrc;
          audioState.mediaSessionAudioPlaying = false;
          if (forceReloadSameTrack) {
            if (!resetAudioElementForSource(audio, nextSrc)) return false;
          } else if (!sameTrack) {
            audio.crossOrigin = "anonymous";
            audio.src = nextSrc;
          }
          logAudioAuditEvent("source_assigned", target, index, nextSrc, {
            request_token: requestToken,
            same_track: sameTrack,
            force_reload: forceReloadSameTrack,
            reused_current_source: sameTrack,
            ready_state: audio.readyState,
            network_state: audio.networkState,
            click_perf_ms: audioState.audioClickPerfTs
          });
          return true;
        } catch (_err) {
          return false;
        }
      }

      function handlePlayResolved(playMeta) {
        if (requestToken !== audioState.startRequestToken) return;
        if (audioState.playAbortRetryToken === requestToken) audioState.playAbortRetryToken = 0;
        logAudioAuditEvent("play_resolved", target, index, nextSrc || target.src, {
          request_token: requestToken,
          retry: Boolean(playMeta && playMeta.retry),
          sync: Boolean(playMeta && playMeta.sync),
          from_media_session: isFromMediaSession,
          from_transport_control: isFromTransportControl,
          surface: opts.surface || "",
          ready_state: audio.readyState,
          network_state: audio.networkState,
          click_perf_ms: audioState.audioClickPerfTs
        });
        clearTrackStatus(rowTrack);
        if (!sameTrack && !(isFastSkip || shouldSeamless)) {
          fadeInAudio(audio, 100);
        } else if (sameTrack && !shouldSeamless) {
          fadeInAudio(audio, 120);
        } else {
          forceAudioFullVolume(audio);
        }
        // WebKit can replace its remote commands when the media source changes.
        // Reassert the playlist controls for every successfully started track.
        bindMediaSessionActions({ force: true, quiet: true });
        syncMediaSessionMetadata({ forcePosition: true });
        scheduleMediaSessionResync(requestToken);
        syncAudioUi();
        startAudioRaf();
        if (mediaCommandToken) {
          emitMediaCommand(
            opts.mediaAction || "play",
            Object.assign({}, opts, {
              commandToken: mediaCommandToken
            }),
            {
              decision: String(opts.mediaDecision || ""),
              outcome: "success",
              command_latency_ms: Math.max(0, Date.now() - mediaCommandStartedAt),
              to_index: index,
              after_paused: Boolean(audio.paused),
              after_current_time: Number.isFinite(audio.currentTime) ? audio.currentTime : 0
            }
          );
        }
      }

      function handlePlayRejected(playErr, playMeta) {
        if (requestToken !== audioState.startRequestToken) return;
        const isRetry = Boolean(playMeta && playMeta.retry);
        logAudioAuditEvent("play_rejected", target, index, nextSrc || target.src, {
          request_token: requestToken,
          retry: isRetry,
          sync: Boolean(playMeta && playMeta.sync),
          from_media_session: isFromMediaSession,
          from_transport_control: isFromTransportControl,
          surface: opts.surface || "",
          reason: playErr && playErr.name ? playErr.name : "unknown",
          message: playErr && playErr.message ? playErr.message : "",
          ready_state: audio.readyState,
          network_state: audio.networkState,
          click_perf_ms: audioState.audioClickPerfTs,
          immediate_play: isImmediateUserGesture,
          user_activation_active: Boolean(
            typeof navigator !== "undefined" && navigator.userActivation && navigator.userActivation.isActive
          ),
          user_activation_seen: Boolean(
            typeof navigator !== "undefined" &&
            navigator.userActivation &&
            navigator.userActivation.hasBeenActive
          )
        });
        if (mediaCommandToken) {
          emitMediaCommand(
            opts.mediaAction || "play",
            Object.assign({}, opts, {
              commandToken: mediaCommandToken
            }),
            {
              decision: String(opts.mediaDecision || ""),
              outcome: "rejected",
              reason: playErr && playErr.name ? playErr.name : "unknown",
              command_latency_ms: Math.max(0, Date.now() - mediaCommandStartedAt),
              to_index: index,
              after_paused: Boolean(audio.paused),
              after_current_time: Number.isFinite(audio.currentTime) ? audio.currentTime : 0
            }
          );
        }
        if (playErr && playErr.name === "AbortError" && !isRetry) {
          audioState.playAbortRetryToken = requestToken;
          beginAudioRecovery({
            request_token: requestToken,
            reason: "AbortError",
            strategy: "wait_retry"
          });
          waitForAudioReadiness(audio, requestToken, byDevice(ABORT_RETRY_READY_WAIT_MS)).then(function (ready) {
            if (requestToken !== audioState.startRequestToken) return;
            if (audioState.playAbortRetryToken !== requestToken) return;
            if (audioState.trackFailureRecovery) return;
            audioState.playAbortRetryToken = 0;
            if (ready) {
              attemptPlay({ retry: true, sync: isFastSkip });
              return;
            }
            audioState.trackStartInFlight = false;
            recoverFromTrackFailure(index, target.src, requestToken);
          });
          return;
        }
        if (playErr && playErr.name === "NotSupportedError" && !isRetry && nextSrc) {
          audioState.playAbortRetryToken = requestToken;
          beginAudioRecovery({
            request_token: requestToken,
            reason: "NotSupportedError",
            strategy: "single_source_reset"
          });
          const reset = resetAudioElementForSource(audio, nextSrc);
          if (reset) {
            waitForAudioReadiness(audio, requestToken, byDevice(RESET_READY_WAIT_MS)).then(function (ready) {
              if (requestToken !== audioState.startRequestToken) return;
              if (audioState.playAbortRetryToken !== requestToken) return;
              audioState.playAbortRetryToken = 0;
              if (ready) {
                attemptPlay({ retry: true, sync: isFastSkip, recovery: "not_supported_reset" });
                return;
              }
              audioState.trackStartInFlight = false;
              clearWaitingRecovery();
              recoverFromTrackFailure(index, target.src, requestToken);
            });
            return;
          }
        }
        audioState.trackStartInFlight = false;
        if (audioState.playAbortRetryToken === requestToken) audioState.playAbortRetryToken = 0;
        clearWaitingRecovery();
        clearFadeTimer();
        setTrackStatus(rowTrack, "Chargement du fichier audio...");
        syncAudioUi();
        recoverFromTrackFailure(index, target.src, requestToken);
      }

      function attemptPlay(playMeta) {
        if (requestToken !== audioState.startRequestToken) return;
        const meta = playMeta || {};
        logAudioAuditEvent("play_call", target, index, nextSrc || target.src, {
          request_token: requestToken,
          retry: Boolean(meta.retry),
          sync: Boolean(meta.sync),
          from_media_session: isFromMediaSession,
          from_transport_control: isFromTransportControl,
          surface: opts.surface || "",
          ready_state: audio.readyState,
          network_state: audio.networkState,
          click_perf_ms: audioState.audioClickPerfTs,
          immediate_play: isImmediateUserGesture,
          user_activation_active: Boolean(
            typeof navigator !== "undefined" && navigator.userActivation && navigator.userActivation.isActive
          ),
          user_activation_seen: Boolean(
            typeof navigator !== "undefined" &&
            navigator.userActivation &&
            navigator.userActivation.hasBeenActive
          )
        });
        if (isAutoAdvance) scheduleSilentCheck(target, index, nextSrc || target.src, requestToken);
        audio
          .play()
          .then(function () {
            handlePlayResolved(meta);
          })
          .catch(function (playErr) {
            handlePlayRejected(playErr, meta);
          });
      }

      function beginPlayback() {
        if (requestToken !== audioState.startRequestToken) return;
        if (isFastSkip) {
          attemptPlay({ sync: true, immediate: isImmediateUserGesture });
          return;
        }
        const readinessTimeout = byDevice(FAST_READY_WAIT_MS);
        logAudioAuditEvent("ready_wait_start", target, index, nextSrc || target.src, {
          request_token: requestToken,
          timeout_ms: readinessTimeout,
          ready_state: audio.readyState,
          network_state: audio.networkState,
          click_perf_ms: audioState.audioClickPerfTs
        });
        waitForAudioReadiness(audio, requestToken, readinessTimeout).then(function (ready) {
          if (requestToken !== audioState.startRequestToken) return;
          logAudioAuditEvent("ready_wait_end", target, index, nextSrc || target.src, {
            request_token: requestToken,
            ready: Boolean(ready),
            ready_state: audio.readyState,
            network_state: audio.networkState,
            click_perf_ms: audioState.audioClickPerfTs
          });
          attemptPlay({ sync: false });
        });
      }

      if (sameTrack) {
        beginPlayback();
        return;
      }

      function switchSourceAfterFade() {
        if (requestToken !== audioState.startRequestToken) return;

        if (!shouldFastSourceSwitch) {
          try {
            markAudioPauseIntent("source_switch", opts.surface || "track_change");
            audio.pause();
          } catch (_err) {
            // Ignore pause failures during source switches.
          }
        }

        revokeActiveBlobUrl();
        if (requestToken !== audioState.startRequestToken) return;

        const assigned = assignDirectSource();
        if (!assigned) {
          audioState.trackStartInFlight = false;
          recoverFromTrackFailure(index, target.src, requestToken);
          return;
        }
        // A fast transport tap used to leave the previous duration rendered
        // until the next media event. Publish the source reset immediately.
        syncAudioUi();
        beginPlayback();
      }

      if (shouldFadeSwitch) {
        fadeOutAudio(audio, 100, requestToken).then(function () {
          if (requestToken !== audioState.startRequestToken) return;
          switchSourceAfterFade();
        });
      } else {
        clearFadeTimer();
        try {
          audio.volume = 1;
        } catch (_err) {
          // iOS Safari may ignore media volume changes.
        }
        switchSourceAfterFade();
      }
    }

    function getRandomIndex(exceptIndex) {
      const list = audioState.playlist;
      if (!list.length) return -1;
      if (list.length === 1) return 0;
      const normalizedExcept = Number.isInteger(exceptIndex) ? exceptIndex : -1;
      let candidates = list.map((_track, index) => index).filter((index) => index !== normalizedExcept);
      if (candidates.length > 1 && audioState.recentPlayed.length) {
        const recentSet = new Set(audioState.recentPlayed.filter((index) => index !== normalizedExcept));
        const reduced = candidates.filter((index) => !recentSet.has(index));
        if (reduced.length) candidates = reduced;
      }
      return candidates[Math.floor(Math.random() * candidates.length)];
    }

    function resolveRadioQueueIndex(direction) {
      if (!ensureRadioQueue(audioState.radioQueueMinRemaining)) return -1;
      if (!audioState.radioQueue.length) return -1;

      if (!Number.isInteger(audioState.radioQueueCursor) || audioState.radioQueueCursor < 0) {
        const currentSrc = getCurrentLogicalAudioSrc();
        const bySrc = currentSrc
          ? audioState.radioQueue.findIndex((track) => track && srcMatches(track.src, currentSrc))
          : -1;
        audioState.radioQueueCursor = bySrc >= 0 ? bySrc : direction > 0 ? -1 : 0;
      }

      if (direction > 0) {
        if (
          audioState.radioQueue.length - audioState.radioQueueCursor - 1 <
          audioState.radioQueueMinRemaining
        ) {
          ensureRadioQueue(audioState.radioQueueMinRemaining);
        }
        if (audioState.radioQueueCursor < audioState.radioQueue.length - 1) {
          audioState.radioQueueCursor += 1;
        }
      } else if (direction < 0 && audioState.radioQueueCursor > 0) {
        audioState.radioQueueCursor -= 1;
      }

      syncRadioQueueToPlaylist({ preserveRecent: true });
      return audioState.radioQueueCursor;
    }

    function resolveIndex(direction, navigationOptions) {
      const list = audioState.playlist;
      if (!list.length) return -1;

      if (audioState.homeMode === "radio") {
        return resolveRadioQueueIndex(direction);
      }

      if (audioState.shuffleOn) {
        return direction > 0 ? getRandomIndex(audioState.currentIndex) : -1;
      }

      if (audioState.currentIndex < 0) return 0;

      if (direction > 0) {
        if (audioState.currentIndex < list.length - 1) return audioState.currentIndex + 1;
        const extendedIndex = extendAlbumPlaylistToNextAlbum({
          reason: "next",
          fromIndex: audioState.currentIndex,
          navigationOptions: navigationOptions || {}
        });
        return Number.isInteger(extendedIndex) && extendedIndex >= 0 ? extendedIndex : -1;
      }
      if (audioState.currentIndex > 0) return audioState.currentIndex - 1;
      const previousIndex = extendAlbumPlaylistToPreviousAlbum({
        reason: "previous",
        fromIndex: audioState.currentIndex,
        navigationOptions: navigationOptions || {}
      });
      return Number.isInteger(previousIndex) && previousIndex >= 0 ? previousIndex : -1;
    }

    function playNext(options) {
      const opts = options || {};
      const useSeamless = Object.prototype.hasOwnProperty.call(opts, "seamless")
        ? Boolean(opts.seamless)
        : true;
      console.info(
        "[INFRA] nav next",
        `homeMode=${audioState.homeMode}`,
        `playlist=${audioState.playlistKind || (audioState.homeMode === "radio" ? "radio" : "album")}`,
        `current=${audioState.currentIndex}`
      );
      if (!ensureRadioPlaylistForNavigation("next", opts)) return;
      ensurePlayablePlaylistContext();
      if (!audioState.playlist.length) return;
      if (opts.auto) {
        const now = Date.now();
        if (audioState.lastAutoAdvanceTs && now - audioState.lastAutoAdvanceTs < AUTO_ADVANCE_DEBOUNCE_MS) return;
        audioState.lastAutoAdvanceTs = now;
      }
      if (audioState.currentIndex < 0 || audioState.currentIndex >= audioState.playlist.length) {
        if (ensureCurrentIndexFromAudio() < 0) {
          audioState.currentIndex = 0;
        }
      }
      const fromMediaSession = Boolean(opts.fromMediaSession);
      const fromTransportControl = Boolean(opts.fromTransportControl);
      const plannedNextIndices = getQueuePreviewIndices(1);
      const plannedNextIndex = plannedNextIndices.length ? plannedNextIndices[0] : -1;
      const readyNextIndex = getAutoPrefetchedNextIndex();
      const prefetchedNextIndex = readyNextIndex === plannedNextIndex ? readyNextIndex : -1;
      const nextIndex = plannedNextIndex >= 0 ? plannedNextIndex : resolveIndex(1, opts);
      if (nextIndex >= 0) {
        const commandStartedAt = Date.now();
        const commandAudio = audioState.audio;
        const commandBeforePaused = Boolean(commandAudio && commandAudio.paused);
        const commandBeforeCurrentTime =
          commandAudio && Number.isFinite(commandAudio.currentTime) ? commandAudio.currentTime : 0;
        const commandToken = emitMediaCommand("next", opts, {
          decision: "next",
          outcome: "dispatched",
          to_index: nextIndex
        });
        const commandSequence = Number(audioState.mediaCommandSequence || 0);
        let shuffleHistoryCursor = null;
        if (
          audioState.homeMode !== "radio" &&
          audioState.shuffleOn &&
          Array.isArray(audioState.shuffleHistory) &&
          Number.isInteger(audioState.shuffleHistoryCursor)
        ) {
          const forwardCursor = audioState.shuffleHistoryCursor + 1;
          const forwardSrc = audioState.shuffleHistory[forwardCursor] || "";
          const nextTrack = audioState.playlist[nextIndex];
          if (forwardSrc && nextTrack && srcMatches(forwardSrc, nextTrack.src)) {
            shuffleHistoryCursor = forwardCursor;
          }
        }
        if (opts.auto) {
          const nextTrack = audioState.playlist[nextIndex];
          trackAudioRuntimeEvent(
            "auto_advance_attempt",
            Object.assign(
              buildAudioMonitorPayload(nextTrack, nextIndex, nextTrack && nextTrack.src ? nextTrack.src : ""),
              {
                from_index: audioState.currentIndex,
                to_index: nextIndex,
                prefetched: prefetchedNextIndex >= 0,
                previous_track_path:
                  audioState.currentTrackPath ||
                  getAudioAssetPath(audioState.activeLogicalSrc || "", window.location.href),
                trigger: "auto"
              }
            )
          );
        } else if (fromMediaSession) {
          const nextTrack = audioState.playlist[nextIndex];
          trackAudioRuntimeEvent(
            "media_session_nexttrack",
            Object.assign(
              buildAudioMonitorPayload(nextTrack, nextIndex, nextTrack && nextTrack.src ? nextTrack.src : ""),
              {
                from_index: audioState.currentIndex,
                to_index: nextIndex,
                prefetched: prefetchedNextIndex >= 0,
                previous_track_path:
                  audioState.currentTrackPath ||
                  getAudioAssetPath(audioState.activeLogicalSrc || "", window.location.href),
                trigger: "media_session"
              }
            )
          );
        } else if (fromTransportControl) {
          const nextTrack = audioState.playlist[nextIndex];
          trackAudioRuntimeEvent(
            "transport_nexttrack",
            Object.assign(
              buildAudioMonitorPayload(nextTrack, nextIndex, nextTrack && nextTrack.src ? nextTrack.src : ""),
              {
                from_index: audioState.currentIndex,
                to_index: nextIndex,
                prefetched: prefetchedNextIndex >= 0,
                previous_track_path:
                  audioState.currentTrackPath ||
                  getAudioAssetPath(audioState.activeLogicalSrc || "", window.location.href),
                trigger: "transport",
                from_transport_control: true,
                surface: opts.surface || ""
              }
            )
          );
        }
        startTrack(nextIndex, {
          seamless: useSeamless,
          auto: Boolean(opts.auto),
          fromMediaSession,
          fromTransportControl,
          surface: opts.surface || "",
          shuffleHistoryCursor,
          commandToken,
          commandSequence,
          commandStartedAt,
          commandBeforePaused,
          commandBeforeCurrentTime,
          mediaAction: "next",
          mediaDecision: "next"
        });
      } else {
        emitMediaCommand("next", opts, {
          decision: "next",
          outcome: "noop",
          reason: "playlist_boundary",
          to_index: audioState.currentIndex
        });
        syncAudioUi();
      }
    }

    function playPrevious(options) {
      const opts = options || {};
      const useSeamless = Object.prototype.hasOwnProperty.call(opts, "seamless")
        ? Boolean(opts.seamless)
        : true;
      console.info(
        "[INFRA] nav previous",
        `homeMode=${audioState.homeMode}`,
        `playlist=${audioState.playlistKind || (audioState.homeMode === "radio" ? "radio" : "album")}`,
        `current=${audioState.currentIndex}`
      );
      if (!ensureRadioPlaylistForNavigation("previous", opts)) return;
      ensurePlayablePlaylistContext();
      if (!audioState.playlist.length) return;
      if (audioState.currentIndex < 0 || audioState.currentIndex >= audioState.playlist.length) {
        if (ensureCurrentIndexFromAudio() < 0) {
          audioState.currentIndex = 0;
        }
      }
      const currentAudio = audioState.audio;
      const currentTime =
        currentAudio && Number.isFinite(currentAudio.currentTime) ? currentAudio.currentTime : 0;
      if (currentTime > PREVIOUS_RESTART_THRESHOLD_SECONDS) {
        restartCurrentTrackFromBeginning(opts, {
          reason: "restart_threshold",
          to_index: audioState.currentIndex
        });
        return;
      }
      if (audioState.homeMode === "radio") {
        if (!Number.isInteger(audioState.radioQueueCursor) || audioState.radioQueueCursor < 0) {
          audioState.radioQueueCursor = audioState.currentIndex >= 0 ? audioState.currentIndex : 0;
        }
        if (audioState.radioQueueCursor <= 0) {
          restartCurrentTrackFromBeginning(opts, {
            reason: "playlist_boundary",
            to_index: audioState.currentIndex
          });
          return;
        }
      }
      if (
        audioState.homeMode !== "radio" &&
        audioState.shuffleOn &&
        (!Number.isInteger(audioState.shuffleHistoryCursor) || audioState.shuffleHistoryCursor <= 0)
      ) {
        restartCurrentTrackFromBeginning(opts, {
          reason: "shuffle_history_boundary",
          to_index: audioState.currentIndex
        });
        return;
      }
      let shuffleHistoryCursor = null;
      let prevIndex = -1;
      if (
        audioState.homeMode !== "radio" &&
        audioState.shuffleOn &&
        Array.isArray(audioState.shuffleHistory) &&
        Number.isInteger(audioState.shuffleHistoryCursor) &&
        audioState.shuffleHistoryCursor > 0
      ) {
        shuffleHistoryCursor = audioState.shuffleHistoryCursor - 1;
        const previousSrc = audioState.shuffleHistory[shuffleHistoryCursor] || "";
        prevIndex = audioState.playlist.findIndex((track) => track && srcMatches(track.src, previousSrc));
      } else {
        prevIndex = resolveIndex(-1, opts);
      }
      if (prevIndex >= 0) {
        const commandStartedAt = Date.now();
        const commandAudio = audioState.audio;
        const commandBeforePaused = Boolean(commandAudio && commandAudio.paused);
        const commandBeforeCurrentTime =
          commandAudio && Number.isFinite(commandAudio.currentTime) ? commandAudio.currentTime : 0;
        const commandToken = emitMediaCommand("previous", opts, {
          decision: "previous",
          outcome: "dispatched",
          to_index: prevIndex
        });
        const commandSequence = Number(audioState.mediaCommandSequence || 0);
        if (opts.fromMediaSession) {
          const prevTrack = audioState.playlist[prevIndex];
          trackAudioRuntimeEvent(
            "media_session_previoustrack",
            Object.assign(
              buildAudioMonitorPayload(prevTrack, prevIndex, prevTrack && prevTrack.src ? prevTrack.src : ""),
              {
                from_index: audioState.currentIndex,
                to_index: prevIndex,
                prefetched: false,
                previous_track_path:
                  audioState.currentTrackPath ||
                  getAudioAssetPath(audioState.activeLogicalSrc || "", window.location.href),
                trigger: "media_session"
              }
            )
          );
        } else if (opts.fromTransportControl) {
          const prevTrack = audioState.playlist[prevIndex];
          trackAudioRuntimeEvent(
            "transport_previoustrack",
            Object.assign(
              buildAudioMonitorPayload(prevTrack, prevIndex, prevTrack && prevTrack.src ? prevTrack.src : ""),
              {
                from_index: audioState.currentIndex,
                to_index: prevIndex,
                prefetched: false,
                previous_track_path:
                  audioState.currentTrackPath ||
                  getAudioAssetPath(audioState.activeLogicalSrc || "", window.location.href),
                trigger: "transport",
                from_transport_control: true,
                surface: opts.surface || ""
              }
            )
          );
        }
        startTrack(prevIndex, {
          seamless: useSeamless,
          fromMediaSession: Boolean(opts.fromMediaSession),
          fromTransportControl: Boolean(opts.fromTransportControl),
          surface: opts.surface || "",
          shuffleHistoryCursor,
          commandToken,
          commandSequence,
          commandStartedAt,
          commandBeforePaused,
          commandBeforeCurrentTime,
          mediaAction: "previous",
          mediaDecision: "previous"
        });
      } else {
        restartCurrentTrackFromBeginning(opts, {
          reason: "playlist_boundary",
          to_index: audioState.currentIndex
        });
      }
    }

    function movePlaylistItem(fromIndex, toIndex, options) {
      const list = audioState.playlist;
      if (!Array.isArray(list) || list.length < 2) return false;
      const from = Number(fromIndex);
      const target = Number(toIndex);
      if (!Number.isInteger(from) || !Number.isInteger(target)) return false;
      if (from < 0 || from >= list.length) return false;

      const opts = options || {};
      const currentIndex = getCurrentPlaylistIndexSafe();
      if (currentIndex >= 0 && from <= currentIndex) return false;

      const currentTrack = currentIndex >= 0 && currentIndex < list.length ? list[currentIndex] : null;
      const movingTrack = list[from];
      if (!movingTrack) return false;

      let insertBefore = opts.after ? target + 1 : target;
      insertBefore = Math.max(0, Math.min(list.length, insertBefore));
      if (currentIndex >= 0 && insertBefore <= currentIndex) {
        insertBefore = currentIndex + 1;
      }

      list.splice(from, 1);
      if (from < insertBefore) insertBefore -= 1;
      insertBefore = Math.max(0, Math.min(list.length, insertBefore));
      if (currentIndex >= 0) insertBefore = Math.max(currentIndex + 1, insertBefore);
      if (from === insertBefore) {
        list.splice(from, 0, movingTrack);
        return false;
      }

      list.splice(insertBefore, 0, movingTrack);
      if (currentTrack) {
        const nextCurrentIndex = list.indexOf(currentTrack);
        if (nextCurrentIndex >= 0) audioState.currentIndex = nextCurrentIndex;
      }
      if (audioState.homeMode === "radio" && audioState.playlist === audioState.radioQueue) {
        audioState.radioQueueCursor = audioState.currentIndex;
      } else if (audioState.shuffleOn) {
        audioState.shuffleOn = false;
      }

      audioState.playlistToken = `manual-${Date.now()}-${from}-${insertBefore}`;
      savePlaybackQueueContext();
      trackAudioRuntimeEvent("queue_reorder", {
        from_index: from,
        to_index: insertBefore,
        current_index: audioState.currentIndex,
        playlist_kind: audioState.playlistKind || "",
        home_mode: audioState.homeMode || "",
        shuffle_on: Boolean(audioState.shuffleOn)
      });
      syncAudioUi();
      return true;
    }

    function startRadioPlaybackFromIdle() {
      if (
        (!Array.isArray(audioState.radioQueue) || !audioState.radioQueue.length) &&
        Array.isArray(audioState.radioPlaylist) &&
        audioState.radioPlaylist.length
      ) {
        ensureRadioQueue(audioState.radioQueueMinRemaining);
      }
      if (
        audioState.homeMode === "radio" &&
        Array.isArray(audioState.radioQueue) &&
        audioState.radioQueue.length
      ) {
        if (!Number.isInteger(audioState.radioQueueCursor) || audioState.radioQueueCursor < 0) {
          audioState.radioQueueCursor = 0;
        }
        syncRadioQueueToPlaylist({ preserveRecent: true });
        startTrack(audioState.radioQueueCursor, {
          seamless: true,
          immediatePlay: true,
          userGesture: true,
          surface: "radio_idle_sync"
        });
        return true;
      }
      const requestToken = audioState.startRequestToken;
      const transitionToken = Number(audioState.modeTransitionToken || 0);
      ensureRadioPlaylistLoaded()
        .then(function (radioList) {
          if (!Array.isArray(radioList) || !radioList.length) return;
          if (audioState.homeMode !== "radio") return;
          if (requestToken !== audioState.startRequestToken) return;
          if (transitionToken !== Number(audioState.modeTransitionToken || 0)) return;
          if (getCurrentLogicalAudioSrc() || getCurrentPlayableAudioSrc(audioState.audio)) return;
          if (!ensureRadioQueue(audioState.radioQueueMinRemaining) || !audioState.radioQueue.length) return;
          audioState.radioQueueCursor = 0;
          syncRadioQueueToPlaylist({ preserveRecent: true });
          syncAudioUi();
        })
        .catch(function () {
          // Ignore radio loading failures.
        });
      return false;
    }

    function togglePlayPause() {
      const audio = audioState.audio;
      if (!audio) return;

      if (audio.paused && audioState.trackStartInFlight) {
        const requestAt = Number(audioState.playRequestTs || 0);
        if (!requestAt || Date.now() - requestAt < START_IN_FLIGHT_GRACE_MS) return;
      }

      if (audio.paused) {
        if (!getCurrentPlayableAudioSrc(audio)) {
          if (audioState.homeMode === "radio") {
            startRadioPlaybackFromIdle();
            return;
          }

          if (canStartInitialGlobalRandomPlayback()) {
            startGlobalRandomPlayback();
            return;
          }

          if (audioState.playlist.length) {
            const startIndex = audioState.shuffleOn ? getRandomIndex(-1) : 0;
            startTrack(startIndex >= 0 ? startIndex : 0);
            return;
          }
          return;
        }
        audio.play().catch(function () {
          // Ignore.
        });
        return;
      }

      markAudioPauseIntent("ui", "toggle");
      audio.pause();
    }

    return {
      seekCurrentAudioToRatio,
      syncPlaylistContext,
      ensureCurrentIndexFromAudio,
      getCurrentPlaylistIndexSafe,
      getQueuePreviewIndices,
      resetAudioElementForSource,
      recoverFromTrackFailure,
      getRandomIndex,
      startTrack,
      playNext,
      playPrevious,
      movePlaylistItem,
      startRadioPlaybackFromIdle,
      togglePlayPause
    };
  }

  window.InfraAudioCore = {
    createAudioCore
  };
})();
