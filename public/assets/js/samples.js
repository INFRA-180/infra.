// Section Samples (maquette Samples v2 validée le 18/11/2026, puis maquette « Samples et Mix » V1 validée le
// 19/11/2026 : DOCS/maquettes/MAQUETTE_SAMPLES_MIX_V1_20261119.html).
// Onglet « Samples » de la bibliothèque, deux sections :
// - Samples : les morceaux d'origine (vidéos YouTube) en simple playlist, sans les voix ;
// - Acapella (19/11, INFRA : « fais une playlist acapella pour départager les deux ») : les voix seules ;
// - Mix : le passage samplé par INFRA (lu dans le projet Ableton), puis son morceau là où le sample entre :
//   entrée pile à l'endroit du sample (fondu de 0,35 s), 1 minute de morceau, puis fondu croisé avec le
//   sample suivant ; entre deux samples d'un même morceau, fondu croisé d'1 s. Depuis le 27/11 (M3), ton
//   morceau est joué par le même moteur Web Audio que les samples (lecteur du site en pause pendant le Mix).
// Lecteur simple : titre de ce qu'on entend en haut, une vraie barre (sample | morceau), précédent ·
// lecture/pause · suivant, pictos sans rond ni carré (INFRA, 19/11). Ordre au choix partout : par BPM,
// aléatoire ou dans l'ordre des morceaux (picto à côté de « Tout » et à droite du titre), retenu par écran.
// Le lecteur YouTube est piloté par messages de l'iframe (sans script externe) ; la musique INFRA se met en
// pause pendant un sample, et inversement.
// Données : data/samples.json, fabriqué par INVENTAIRE_SAMPLES/_outils/publie.py (rien de privé).
(function () {
  "use strict";
  if (typeof document === "undefined" || typeof window === "undefined") return;
  if (window.InfraSamples) return;
  var scriptUrl = document.currentScript && document.currentScript.src;
  var ORIGIN = "https://www.youtube-nocookie.com";

  var data = null,
    loading = null,
    lastPanel = null,
    albumView = null; // page d'un album (T38-T50) : index dans data.albums, ou null = la grille
  var st = {
    list: [],
    shuf: [],
    pos: -1,
    title: "",
    scope: "all",
    album: null,
    mix: false,
    voix: false,
    sort: "shuffle",
    ready: false,
    drag: null,
  };
  var yt = { state: -1, time: 0, dur: 0 };
  var duo = {
    phase: "",
    timers: [],
    out: 0,
    item: null,
    end: 0,
    from: 0, // seconde de ton morceau où il entre (début de sa minute)
    tv: null, // voix de ton morceau préparée (flux lancé muet) pendant le sample
    prepped: false, // ton morceau est en préparation (extrait téléchargé ou flux lancé)
    fixed: false, // flux préparé recalé (une fois, 2 s avant l'entrée)
    inArmed: false, // entrée de ton morceau programmée
    inWait: null, // entrée de ton morceau en attente de son (réseau) : { plan, t0 }
    outArmed: false, // sortie de ton morceau (sample suivant) programmée
  };
  var TRACK = 60,
    OVERLAP = 2, // sortie de ton morceau vers le sample suivant (fondu croisé)
    XF = 0.35, // entrée : sample → ton morceau, quasi coupe (évite le clic), à plein volume
    SEGXF = 1, // 19/11 (INFRA : « fais la transition entre les deux samples ») : fondu croisé entre deux parties
    SEGPRE = 4, // la partie suivante se prépare, muette, dans un 2e lecteur caché, SEGPRE s avant
    SORTS = ["bpm", "bpmdown", "shuffle", "album"],
    ticker = 0;
  var pref = { sec: "samples", voix: false, sort: {}, mixo: null };
  try {
    var saved = JSON.parse(localStorage.getItem("infra-samples") || "null");
    if (saved && typeof saved === "object") {
      // « Que des samples » (INFRA, 27/11, U9) : A cappella n'existe plus ; un ancien choix « voix »
      // retombe sur Samples.
      if (saved.sec === "mix" || saved.sec === "samples") pref.sec = saved.sec;
      pref.voix = saved.voix === true;
      if (saved.sort && typeof saved.sort === "object") pref.sort = saved.sort;
      // options du Mix (durée, effet), 20/11 : validées à la lecture par mixOpts()
      if (saved.mixo && typeof saved.mixo === "object") pref.mixo = saved.mixo;
    } else pref.voix = localStorage.getItem("infra-samples-voix") === "1";
  } catch (_e) {}
  function save() {
    try {
      localStorage.setItem("infra-samples", JSON.stringify(pref));
    } catch (_e) {}
  }
  // Section en cours : samples (sans voix), voix (acapella seules) ou mix.
  function secVoix() {
    return pref.sec === "voix" ? "only" : false;
  }
  function sortKey(mix) {
    return mix ? "mix-" : pref.sec === "voix" ? "voix-" : "smp-";
  }
  function sortFor(mix, scope) {
    var v = pref.sort[sortKey(mix) + scope];
    if (SORTS.indexOf(v) >= 0) return v;
    return scope === "all" ? "shuffle" : "album"; // Tout le Mix : au hasard par défaut (13/12)
  }
  function setSort(mix, scope, v) {
    pref.sort[sortKey(mix) + scope] = v;
    save();
  }
  // BPM : 1er toucher du plus lent au plus rapide, 2e du plus rapide au plus lent, 3e ordre des morceaux.
  // Aléatoire : toucher l'actif le relâche (ordre des morceaux).
  function pickSort(current, v) {
    if (v === "bpm")
      return current === "bpm"
        ? "bpmdown"
        : current === "bpmdown"
          ? "album"
          : "bpm";
    return current === v ? "album" : v;
  }

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function dataUrl(name) {
    var u = scriptUrl
      ? new URL("../../data/" + name, scriptUrl)
      : new URL("data/" + name, document.baseURI);
    if (window.INFRA_BUILD_TAG) u.searchParams.set("v", window.INFRA_BUILD_TAG);
    return u;
  }
  function assetUrl(rel) {
    try {
      return scriptUrl ? new URL("../../" + rel, scriptUrl).href : rel;
    } catch (_e) {
      return rel;
    }
  }
  function getJson(name) {
    return fetch(dataUrl(name), { credentials: "same-origin" }).then(
      function (r) {
        if (!r.ok) throw new Error(name + " " + r.status);
        return r.json();
      },
    );
  }
  function load() {
    if (data) return Promise.resolve(data);
    if (loading) return loading;
    loading = Promise.all([
      getJson("samples.json"),
      getJson("tracks.json").catch(function () {
        return null;
      }),
    ])
      .then(function (res) {
        var covers = {},
          srcs = {},
          slugs = {},
          nums = {};
        ((res[1] && res[1].albums) || []).forEach(function (a) {
          covers[a.title] = a.cover;
          srcs[a.title] = {};
          slugs[a.title] = a.slug || "";
          nums[a.title] = {};
          (a.tracks || []).forEach(function (t, ti) {
            srcs[a.title][t.title] = t.src;
            nums[a.title][t.title] = Number(t.index) || ti + 1; // crédits : numéro de piste (1, 2…)
          });
        });
        var albums = ((res[0] && res[0].albums) || []).map(function (a) {
          var items = [];
          (a.tracks || []).forEach(function (t) {
            (t.items || []).forEach(function (it) {
              if (!it || !/^[\w-]{11}$/.test(String(it.y || ""))) return;
              items.push({
                t: String(it.t || ""),
                a: String(it.a || ""),
                an: String(it.an || ""),
                y: it.y,
                v: it.v === 1,
                track: String(t.title || ""),
                n: Number(t.n) || 0,
                album: a.title,
                cover: covers[a.title] || "",
                src: (srcs[a.title] || {})[t.title] || "",
                slug: slugs[a.title] || "",
                tn: (nums[a.title] || {})[t.title] || 0,
                s0: Number(it.s0),
                s1: Number(it.s1),
                at: Number(it.at),
                go: it.go == null ? NaN : Number(it.go),
                p: Array.isArray(it.p) ? it.p : null,
                // V3 (29/11) : fenêtres jouées (présentation ≥ 30 s), une par extrait x ; p reste le passage samplé
                w: Array.isArray(it.w) ? it.w : null,
                dt: Number(it.dt) || 0,
                bpm: Array.isArray(it.bpm) ? it.bpm : null,
                tb: Number(it.tb) || 0,
                x: xList(it.x),
                tx: txOf(it.tx),
                c: it.c === 1,
              });
            });
          });
          return { title: a.title, cover: covers[a.title] || "", items: items };
        });
        data = { albums: albums };
        return data;
      })
      .catch(function (err) {
        loading = null;
        throw err;
      });
    return loading;
  }
  // Extraits audio (samples.json v2) : [nomFichier, x0 (temps YouTube du début), xd (durée)].
  function xList(x) {
    if (!Array.isArray(x) || !x.length) return null;
    var ok = x.every(function (e) {
      return (
        Array.isArray(e) &&
        /^[\w.-]+$/.test(String(e[0] || "")) &&
        isFinite(e[1]) &&
        Number(e[2]) > 0
      );
    });
    return ok
      ? x.map(function (e) {
          return [String(e[0]), Number(e[1]), Number(e[2])];
        })
      : null;
  }
  // Extrait de ton morceau (M3, 27/11/2026) : [nomFichier, t0 (seconde du morceau où il commence), durée],
  // la minute jouée par le Mix (entrée − 4 s → entrée + 64 s), sous streams/samples/t/ sur R2.
  function txOf(t) {
    var x = xList(Array.isArray(t) && Array.isArray(t[0]) ? t : [t]);
    return x ? x[0] : null;
  }
  function duoOk(i) {
    return (
      !i.v &&
      i.src &&
      isFinite(i.s0) &&
      isFinite(i.s1) &&
      i.s1 > i.s0 &&
      isFinite(i.at)
    );
  }
  // Mix (INFRA, 19/11) : les samples d'un même morceau sont joués à la suite, dans l'ordre où ils y
  // entrent, chacun en une ou plusieurs parties (vraie durée lue dans le projet Ableton), puis ton morceau
  // entre pile à l'entrée du premier. Un enchaînement = le 1er sample + { chain, segs, S }.
  // single (INFRA, 21/11, « ton morceau suit ») : en Samples, chaque sample est suivi de ton morceau.
  function chainOf(list, single) {
    var groups = [],
      byKey = {};
    list.filter(duoOk).forEach(function (i) {
      var k = i.album + "|" + i.track + (single ? "|" + i.y + "|" + i.s0 : "");
      if (!byKey[k]) {
        byKey[k] = [];
        groups.push(byKey[k]);
      }
      byKey[k].push(i);
    });
    return groups.map(function (chain) {
      chain = chain.slice().sort(function (a, b) {
        return a.at - b.at;
      });
      var segs = [],
        S = 0;
      chain.forEach(function (c, ci) {
        (c.w || c.p || [[c.s0, c.s1]]).forEach(function (q, qi) {
          if (!(q[1] > q[0])) return;
          segs.push({
            y: c.y,
            s0: q[0],
            s1: q[1],
            ci: ci,
            from: S,
            x: c.x ? c.x[qi] || null : null,
          });
          S += q[1] - q[0];
        });
      });
      return Object.assign({}, chain[0], {
        chain: chain,
        segs: segs,
        S: Math.max(1, S),
        t: chain
          .map(function (c) {
            return c.t;
          })
          .join(" + "),
      });
    });
  }
  // position t (s depuis le début du sample) → partie k et décalage dans la partie
  function locate(item, t) {
    var segs = item.segs || [{ s0: item.s0, s1: item.s1, from: 0 }];
    for (var k = 0; k < segs.length; k++) {
      var len = segs[k].s1 - segs[k].s0;
      if (t < segs[k].from + len || k === segs.length - 1)
        return { k: k, local: clamp(t - segs[k].from, 0, len) };
    }
    return { k: 0, local: 0 };
  }
  // fin de chargement YouTube : la partie, ou la dernière partie suivante de la même vidéo (sauts par seekTo)
  function endFor(item, k) {
    var segs = item.segs,
      e = segs[k].s1;
    for (
      var j = k + 1;
      j < segs.length &&
      segs[j].y === segs[k].y &&
      segs[j].s0 >= segs[j - 1].s1;
      j++
    )
      e = segs[j].s1;
    return e;
  }
  function curSample() {
    var c = st.list[st.pos];
    if (!c || !st.mix || !c.chain) return c;
    var sg = c.segs[duo.k || 0];
    return c.chain[sg ? sg.ci : 0];
  }
  function isLastSeg() {
    var c = duo.item;
    return !c || !c.segs || duo.k >= c.segs.length - 1;
  }
  // partie suivante : même vidéo → saut ; autre sample → chargement
  function nextSeg() {
    var item = duo.item;
    if (!item || !item.segs || duo.phase !== "sample") return;
    var k = duo.k + 1,
      sg = item.segs[k],
      before = item.segs[duo.k];
    if (!sg) return;
    if (eng.on) {
      // extraits (M5) : durée et effet du Mix, centrés sur la fin de la partie (plafonnés par les marges)
      var v = eng.cur && eng.cur.item === item && !eng.cur.track ? eng.cur : null,
        plan = planOf("seg", item, item, { dur: SEGXF, k: k, voice: v, cause: "auto" });
      var lead = segLead(before, v, plan.dur);
      if (v) plan.when = plan.want = Math.max(eng.ctx.currentTime + 0.02, ctxAt(v, before.s1 - lead));
      if (v) holdView(snapView(), plan.when + plan.dur / 2); // F2 : partie affichée quand on l'entend
      duo.k = k;
      duo.end = sg.s1;
      duo.armed = false;
      duo.segAt = Date.now();
      engStart(item, k, Math.max(sg.x[1], sg.s0 - lead), plan);
      paintNow();
      track("samples_part", { k: k, n: item.segs.length });
      return;
    }
    var swap = canSwapNext(); // avant de passer à la partie suivante (nx.k === duo.k + 1)
    duo.k = k;
    duo.end = sg.s1;
    duo.armed = false;
    duo.segAt = Date.now();
    yt.time = sg.s0;
    if (swap) swapToNext(sg);
    else {
      if (nx.item) dropNext(); // préparé mais pas prêt : on l'arrête (sinon il joue muet pour rien)
      if (sg.y === before.y && sg.s0 >= before.s1)
        send("seekTo", [sg.s0, true]);
      else
        send("loadVideoById", [
          { videoId: sg.y, startSeconds: sg.s0, endSeconds: endFor(item, k) },
        ]);
    }
    paintNow();
    track("samples_part", { k: k, n: item.segs.length });
  }
  function keep(mix, voix) {
    return function (i) {
      if (mix) return duoOk(i);
      return voix === "only" ? i.v : voix || !i.v;
    };
  }
  // Tri sur le vrai tempo du morceau (affiché partout, INFRA 19/11) ; tempo inconnu en dernier.
  function bpmOf(i) {
    return i && i.tb ? Math.round(i.tb) : 0;
  }
  // Tempo du sample original : bpm = [sample, morceau] quand ils diffèrent de plus de 2 ; sinon celui du morceau.
  function smpBpm(i) {
    return i && i.bpm && Number(i.bpm[0]) ? Math.round(i.bpm[0]) : bpmOf(i);
  }
  function byTempo(list, desc) {
    return list
      .map(function (i, k) {
        return { i: i, k: k };
      })
      .sort(function (a, b) {
        var x = bpmOf(a.i),
          y = bpmOf(b.i);
        if (!x !== !y) return x ? -1 : 1;
        return (desc ? y - x : x - y) || a.k - b.k;
      })
      .map(function (x) {
        return x.i;
      });
  }
  function all() {
    var out = [];
    data.albums.forEach(function (a) {
      out = out.concat(a.items);
    });
    return out;
  }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)),
        x = a[i];
      a[i] = a[j];
      a[j] = x;
    }
    return a;
  }
  // F3 (28/11) : le mode (mix / samples / voix) accompagne chaque événement ; sans lui, la télémétrie
  // y mettait le mode du lecteur du site (« album » partout).
  function track(name, extra) {
    try {
      var x = extra || {};
      if (x.mode == null && /^samples_/.test(name))
        x.mode = pref.sec === "mix" ? "mix" : pref.sec === "voix" ? "voix" : "samples";
      if (typeof window.InfraTrackEvent === "function") window.InfraTrackEvent(name, x);
    } catch (_e) {}
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function mmss(s) {
    s = Math.max(0, Math.round(s || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function transfo(i) {
    var out = [];
    if (i.dt)
      out.push(
        (i.dt > 0 ? "+" : "−") +
          Math.abs(i.dt) +
          " demi-ton" +
          (Math.abs(i.dt) > 1 ? "s" : ""),
      );
    if (i.bpm) out.push(i.bpm[0] + " → " + i.bpm[1] + " BPM");
    return out.join(" · ");
  }
  function who(i) {
    return [i.a, i.an].filter(Boolean).join(" · ");
  }

  // ---------- « Comment c'est fait » (INFRA, 29/11, V1-V10) ----------
  // Les données du sample dites en mots simples : ce qui a été pris dans l'original, comment c'est
  // changé, où ça entre dans ton morceau. Plein écran (bloc), mur et page d'album (une ligne courte).
  function passesOf(i) {
    return (i.p && i.p.length ? i.p : [[i.s0, i.s1]]).filter(function (q) {
      return isFinite(q[0]) && isFinite(q[1]) && q[1] > q[0];
    });
  }
  function pitchWords(i) {
    if (!i.dt) return null;
    var n = Math.abs(i.dt),
      dt = n + " demi-ton" + (n > 1 ? "s" : "");
    return i.dt > 0
      ? { short: "plus aigu", long: "Monté de <b>" + dt + "</b>", sub: "Plus aigu que l’original" }
      : { short: "plus grave", long: "Descendu de <b>" + dt + "</b>", sub: "Plus grave que l’original" };
  }
  function tempoWords(i) {
    var b = i.bpm;
    if (!b || !b[0] || !b[1] || Math.abs(b[0] - b[1]) <= 2) return null;
    var slow = b[1] < b[0];
    return {
      short: slow ? "ralenti" : "accéléré",
      long: (slow ? "Ralenti" : "Accéléré") + ' : <b class="sx-num">' + b[0] + ARROW + b[1] + " BPM</b>",
    };
  }
  function howShort(i) {
    var n = passesOf(i).length,
      pw = pitchWords(i),
      tw = tempoWords(i);
    return [n > 1 ? n + " passages" : "", pw && pw.short, tw && tw.short].filter(Boolean).join(" · ");
  }
  var HOW_IC = {
    cut: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.6 7.6 20 16M8.6 16.4 20 8"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4M6 10l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M6 14l6 6 6-6"/></svg>',
    tempo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 20h8L13.5 4h-3zM12 15l5-7"/></svg>',
    in: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3v8a5 5 0 0 0 5 5h9M15 12l4 4-4 4"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
  };
  // k : passage entendu en ce moment (-1 : aucun, on est dans ton morceau)
  function howRows(i, k) {
    var ps = passesOf(i),
      rows = "";
    if (ps.length) {
      var a = ps[0][0],
        z = ps[ps.length - 1][1],
        span = Math.max(1, z - a),
        zones = ps
          .map(function (q, qi) {
            return (
              '<i class="' + (qi === k ? "on" : "") + '" style="left:' +
              (((q[0] - a) / span) * 100).toFixed(2) + "%;width:" +
              Math.max(1.5, ((q[1] - q[0]) / span) * 100).toFixed(2) + '%"></i>'
            );
          })
          .join("");
      rows +=
        '<div class="sx-hr">' + HOW_IC.cut + "<div>Pris : <b>" +
        (ps.length > 1 ? ps.length + " passages" : "1 passage") +
        "</b> de l’original" +
        '<div class="sx-band" aria-hidden="true">' + zones + "</div>" +
        '<div class="sx-bt sx-num"><span>' + mmss(a) + "</span><span>" + mmss(z) + "</span></div></div></div>";
    }
    var pw = pitchWords(i);
    if (pw)
      rows += '<div class="sx-hr">' + (i.dt > 0 ? HOW_IC.up : HOW_IC.down) + "<div>" + pw.long + "<small>" + pw.sub + "</small></div></div>";
    var tw = tempoWords(i);
    if (tw) rows += '<div class="sx-hr">' + HOW_IC.tempo + "<div>" + tw.long + "</div></div>";
    if (i.track)
      rows +=
        '<div class="sx-hr">' + HOW_IC.in + "<div>Entre dans <b dir=\"auto\">" + esc(i.track) + "</b> " +
        '<span class="sx-num">' + entre(i.at) + "</span>" +
        (isFinite(i.go) && i.go - (i.at || 0) >= 4 ? ', fort à <b class="sx-num">' + mmss(i.go) + "</b>" : "") +
        "</div></div>";
    return rows;
  }
  var howOpen = false;
  try {
    howOpen = localStorage.getItem("infra.samples.how") === "1";
  } catch (_e) {}

  // ---------- Pictos (sans rond ni carré derrière) ----------
  function svg(body, extra) {
    return (
      '<svg viewBox="0 0 24 24" aria-hidden="true"' +
      (extra || "") +
      ">" +
      body +
      "</svg>"
    );
  }
  var LINE =
    ' fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"';
  var PLAY = svg('<path d="M8 5v14l11-7z" fill="currentColor"/>');
  // Flèche dessinée (13/12) : la police du site n'a pas « → » ; même trait partout, lue « à » par VoiceOver.
  var ARROW =
    '<svg class="sx-arr" viewBox="0 0 16 10" aria-hidden="true"><path d="M1 5h13M10 1.5 13.5 5 10 8.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="sx-sr"> à </span>';
  var PAUSE = svg(
    '<path fill="currentColor" d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>',
  );
  var PREV = svg('<path fill="currentColor" d="M6 5h2v14H6zM20 5v14L9 12z"/>');
  var NEXT = svg('<path fill="currentColor" d="M16 5h2v14h-2zM4 5v14l11-7z"/>');
  // Ordre (INFRA, 19/11) : « BPM » et « aléatoire » côte à côte, l'actif en foncé ; toucher l'actif
  // le relâche → ordre des morceaux. Le mot « BPM » plutôt qu'un métronome ; aléatoire = deux flèches
  // qui se croisent (forme de la lecture aléatoire d'Apple Musique).
  var SORT_ICON = {
    shuffle: svg(
      '<path d="M3 17.5h2.6c1.6 0 2.6-.6 3.5-1.9l5.8-8.2c.9-1.3 1.9-1.9 3.5-1.9H21"/><path d="M18 2.5 21 5.5 18 8.5"/><path d="M3 6.5h2.6c1.6 0 2.6.6 3.5 1.9l.6.9M21 17.5h-2.6c-1.6 0-2.6-.6-3.5-1.9l-.6-.9"/><path d="M18 14.5 21 17.5 18 20.5"/>',
      LINE,
    ),
  };
  var SORT_LABEL = { bpm: "Par BPM", shuffle: "Aléatoire" };
  function sortBtns(sort, scope, only) {
    return (only ? [only] : ["bpm", "shuffle"])
      .map(function (v) {
        var on = sort === v || (v === "bpm" && sort === "bpmdown");
        var label =
          v === "bpm" && on
            ? sort === "bpm"
              ? "Du plus lent au plus rapide (toucher : l'inverse)"
              : "Du plus rapide au plus lent (toucher : ordre des morceaux)"
            : SORT_LABEL[v] + (on ? " (toucher : ordre des morceaux)" : "");
        var icon =
          v === "bpm"
            ? '<span class="sx-word" aria-hidden="true">BPM' +
              (on
                ? '<i class="sx-arrow">' + (sort === "bpm" ? "↑" : "↓") + "</i>"
                : "") +
              "</span>"
            : SORT_ICON[v];
        return (
          '<button type="button" class="sx-ic' +
          (on ? " on" : "") +
          '" data-smp-sortv="' +
          v +
          '" data-smp-sortscope="' +
          scope +
          '" aria-pressed="' +
          on +
          '" title="' +
          label +
          '" aria-label="' +
          label +
          '">' +
          icon +
          "</button>"
        );
      })
      .join("");
  }

  // ---------- Styles (dans ce fichier : styles.css est figé par empreinte) ----------
  function injectCss() {
    if (document.getElementById("sx-style")) return;
    var s = document.createElement("style");
    s.id = "sx-style";
    s.textContent = [
      ".sx-allrow{display:flex;align-items:center;gap:4px;margin-bottom:16px}",
      ".sx-all{display:flex;align-items:center;gap:12px;min-height:58px;padding:6px 8px 6px 0;border:0;background:none;font:inherit;color:var(--ink,#111);text-align:left;cursor:pointer}",
      ".sx-allic{display:grid;place-items:center;width:28px;height:28px;color:var(--ink,#111);transition:transform .2s}",
      ".sx-allic svg{width:28px;height:28px}",
      ".sx-all:hover .sx-allic,.sx-all:focus-visible .sx-allic{transform:scale(1.12)}",
      ".sx-all b{display:block;font-size:17px;font-weight:800;letter-spacing:-.01em}",
      ".sx-all small{display:block;font-size:12px;color:rgba(17,17,17,.45)}",
      ".sx-ic{width:40px;height:40px;border:0;background:none;padding:0;display:grid;place-items:center;color:rgba(17,17,17,.3);cursor:pointer;flex:none;transition:color .15s}",
      ".sx-ic svg{width:22px;height:22px}",
      ".sx-word{font-size:12px;font-weight:800;letter-spacing:.04em;line-height:1}",
      ".sx-ic:hover,.sx-ic:focus-visible{color:rgba(17,17,17,.6)}",
      ".sx-ic.on{color:#111}",
      ".sx-ic+.sx-ic{margin-left:-6px}",
      ".smp-al .smp-play{background:none;color:#fff;width:auto;height:auto;filter:drop-shadow(0 1px 4px rgba(0,0,0,.7))}",
      ".smp-al .smp-play svg{width:24px;height:24px;margin:0}",
      ".sx-word{display:inline-flex;align-items:baseline;gap:1px}",
      ".sx-arrow{font-style:normal;font-size:12px;font-weight:800}",
      // Lecteur plein écran (INFRA, 19/11 : « réutiliser la lecture en plein écran ») : mêmes valeurs que
      // le grand lecteur du site (fond flou de la pochette, titre Antique Olive, blanc sur sombre).
      // Fond = exactement celui du grand lecteur des albums (INFRA, 19/11) : voile sombre + page floutée
      // (styles.css .now-playing-overlay), pochette de l'album floutée (élément .now-playing-backdrop du
      // site, réutilisé tel quel), dégradé ::before (mêmes valeurs, version ordinateur dès 860 px).
      ".smp-sheet.sx-fs{display:block;background:rgba(6,7,10,.62);-webkit-backdrop-filter:blur(18px) saturate(1.18);backdrop-filter:blur(18px) saturate(1.18);color:#fff;opacity:0;overflow:hidden;transition:opacity .25s ease}",
      ".smp-sheet.sx-fs.on{opacity:1;background:rgba(6,7,10,.62)}",
      ".smp-sheet.sx-fs:not(.on){pointer-events:none}",
      "@supports not ((backdrop-filter:blur(2px)) or (-webkit-backdrop-filter:blur(2px))){.smp-sheet.sx-fs,.smp-sheet.sx-fs.on{background:rgba(10,10,15,.95)}}",
      ".sx-fs{--w:min(540px,calc(100vw - 32px))}",
      "@media (min-width:860px){.sx-fs::before{background:radial-gradient(90% 78% at 32% 0%,rgba(255,255,255,.13),rgba(255,255,255,0) 60%),linear-gradient(180deg,rgba(5,6,9,.2),rgba(5,6,9,.76))}}",
      ".sx-fs::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(90% 80% at 50% 0%,rgba(255,255,255,.15),rgba(255,255,255,0) 58%),linear-gradient(180deg,rgba(5,6,9,.18),rgba(5,6,9,.78))}",
      ".sx-panel{position:relative;z-index:2;height:100%;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:calc(8px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom));outline:none}",
      ".sx-top{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:var(--w);margin:0 auto 8px}",
      ".sx-kick{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".sx-tools{display:flex;align-items:center;flex:none}",
      ".sx-fs .smp-ytic{color:rgba(255,255,255,.5)}",
      ".sx-fs .smp-ytic:hover{color:#fff}",
      ".sx-fs .smp-ytic [fill='#fff']{fill:#16181d}",
      ".sx-fs .smp-ytic [stroke='#fff']{stroke:#16181d}",
      ".sx-x{width:40px;height:40px;border:0;background:none;padding:0;color:#fff;display:grid;place-items:center;cursor:pointer;margin-right:-10px}",
      ".sx-x svg{width:22px;height:22px}",
      ".sx-main{max-width:var(--w);margin:0 auto}",
      // L'image se réduit avec la hauteur de l'écran : titre, barre et commandes toujours visibles (INFRA, 19/11).
      ".sx-art{position:relative;width:min(100%,max(160px,calc(100vh - 350px)));width:min(100%,max(160px,calc(100dvh - 350px)));margin:0 auto;aspect-ratio:1;border-radius:24px;overflow:hidden;background:#000}",
      ".sx-vid{position:absolute;inset:0;overflow:hidden}",
      ".sx-vid iframe{position:absolute;top:0;left:50%;height:100%;width:177.78%;transform:translateX(-50%);border:0;display:block;transition:opacity 1s ease}",
      ".sx-vid iframe[data-smp-alt]{opacity:0;pointer-events:none}",
      ".sx-cov{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;pointer-events:none;transition:opacity 1.4s ease}",
      ".sx-cov.on{opacity:1;pointer-events:auto}",
      ".sx-meta{display:flex;align-items:flex-end;gap:16px;margin-top:20px}",
      ".sx-mt{flex:1;min-width:0}",
      ".sx-title{display:block;font-family:inherit;font-weight:400;font-size:clamp(1.7rem,6.2vw,2.35rem);line-height:1.04;overflow-wrap:anywhere;color:#fff}",
      ".sx-mt small{display:block;margin-top:8px;color:rgba(255,255,255,.55);font-size:clamp(.95rem,3.4vw,1.1rem);line-height:1.15;letter-spacing:.02em}",
      ".sx-bpm{flex:none;text-align:right;line-height:1}",
      ".sx-bpm[hidden]{display:none}",
      ".sx-bpm b{display:block;font-family:inherit;font-weight:400;font-size:clamp(2.2rem,9vw,3.1rem);letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:#fff}",
      ".sx-bpm small{display:block;margin-top:5px;font-size:11px;font-weight:700;letter-spacing:.2em;color:rgba(255,255,255,.55)}",
      ".sx-bar{position:relative;height:28px;margin-top:18px;cursor:pointer;touch-action:none}",
      ".sx-trk{position:absolute;left:0;right:0;top:12px;height:4px;display:flex;gap:3px}",
      ".sx-seg{position:relative;height:100%;background:rgba(255,255,255,.22);overflow:hidden}",
      ".sx-seg i{position:absolute;left:0;top:0;bottom:0;width:0;background:#fff}",
      // Rouge (T bis 8, 20/11) : seulement la partie sample de la barre, ton plus doux. Valeur réglée dans
      // samples-mix.css (--sx-red) ; le repli ici sert avant le chargement de ce fichier.
      ".sx-seg.s i{background:var(--sx-red,#e5605f)}",
      ".sx-knob{position:absolute;top:6px;left:0;width:3px;height:16px;margin-left:-1.5px;background:#fff;pointer-events:none}",
      ".sx-times{display:flex;justify-content:space-between;font-size:12px;color:rgba(255,255,255,.55);font-variant-numeric:tabular-nums}",
      ".sx-leg{display:flex;gap:3px;margin-top:6px;font-size:13px}",
      ".sx-leg button{min-width:0;border:0;background:none;padding:6px 0;margin:-6px 0;font:inherit;text-align:left;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:rgba(255,255,255,.4)}",
      ".sx-leg button:hover{color:rgba(255,255,255,.75)}",
      ".sx-leg button.on{color:#fff;font-weight:700}",
      ".sx-leg button.s.on{color:#fff}",
      // INFRA, 19/11 : pas de barre de défilement dans le lecteur (on fait défiler, c'est tout)
      ".smp-sheet .sx-panel,.smp-sheet .sx-queue{scrollbar-width:none;-ms-overflow-style:none}",
      ".smp-sheet .sx-panel::-webkit-scrollbar,.smp-sheet .sx-queue::-webkit-scrollbar{display:none;width:0;height:0}",
      ".sx-info{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 14px;width:100%;font-size:13px;color:rgba(255,255,255,.6)}",
      ".sx-info .sx-pas{font-variant-numeric:tabular-nums}",
      ".sx-leg .sx-go{flex:none;max-width:100%;margin:-6px 0;padding:6px 0;color:#fff;font-weight:400}",
      ".sx-leg .sx-go b{font-weight:700}",
      ".sx-leg .sx-go:hover{color:#fff;text-decoration:underline}",
      ".sx-ctr{display:grid;grid-template-columns:minmax(44px,1fr) auto auto auto minmax(44px,1fr);align-items:center;justify-items:center;column-gap:clamp(8px,4vw,28px);margin:12px 0 4px}",
      ".sx-ctr>button{width:56px;height:56px;border:0;background:none;padding:0;color:#fff;cursor:pointer;display:grid;place-items:center;transition:transform .12s}",
      ".sx-ctr>button svg{width:30px;height:30px}",
      ".sx-ctr>.sx-pp{width:72px;height:72px}",
      ".sx-ctr>.sx-pp svg{width:50px;height:50px}",
      ".sx-ctr>button:active{transform:scale(.9)}",
      ".sx-fs .sx-ic{color:rgba(255,255,255,.4)}",
      ".sx-fs .sx-ic:hover,.sx-fs .sx-ic:focus-visible{color:rgba(255,255,255,.75)}",
      ".sx-fs .sx-ic.on{color:#fff}",
      ".sx-queue{max-width:var(--w);margin:28px auto 0}",
      ".sx-h{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.5);margin:0 0 4px}",
      ".sx-fs .smp-row{color:#fff;border-bottom-color:rgba(255,255,255,.1)}",
      ".sx-fs .smp-row img{width:44px;height:44px;border-radius:6px;background:rgba(255,255,255,.08)}",
      ".sx-fs .smp-row small{color:rgba(255,255,255,.5)}",
      ".sx-fs .smp-row.on b{color:#fff;font-weight:800}",
      ".sx-fs .smp-end{list-style:none;padding:14px 0;font-size:13px;color:rgba(255,255,255,.45)}",
      ".sx-fs .smp-grp{color:rgba(255,255,255,.5)}",
      ".sx-rb{flex:none;min-width:34px;text-align:right;font-family:inherit;font-size:15px;color:rgba(255,255,255,.85);font-variant-numeric:tabular-nums}",
      ".sx-fs .smp-row em{font-style:normal;font-size:12px;color:rgba(255,255,255,.45);font-variant-numeric:tabular-nums;flex:none;min-width:30px;text-align:right}",
      // Ordinateur : image et commandes au centre, « À suivre » à droite (comme la file du grand lecteur).
      "@media (min-width:980px){.sx-fs{--w:min(440px,54vh,calc(50vw - 120px))}.sx-panel{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,380px);grid-template-rows:auto minmax(0,1fr);column-gap:clamp(32px,5vw,80px);overflow:hidden;padding:20px clamp(28px,4vw,72px) 24px}.sx-top{grid-column:1/-1;max-width:none;margin:0}.sx-main{align-self:center;justify-self:center;width:var(--w)}.sx-queue{max-width:none;margin:0;overflow:auto;overscroll-behavior:contain;min-height:0;align-self:stretch;padding-right:4px}.sx-title{font-size:clamp(1.4rem,1.2vw + .8rem,2rem)}}",
      "@media (prefers-reduced-motion:reduce){.sx-cov,.sx-allic,.sx-ctr>button,.smp-sheet.sx-fs{transition:none}}",
    ].join("\n");
    document.head.appendChild(s);
    // Barre de pictos, page Mix, menu ⋯ du Mix, transitions et repère de voix (T bis, 20/11) : leur style
    // et leur comportement vivent à part (samples-mix.css, samples-mix-ui.js), chargés ici, après ce style.
    var tag = window.INFRA_BUILD_TAG
      ? "?v=" + encodeURIComponent(window.INFRA_BUILD_TAG)
      : "";
    var link = document.createElement("link");
    link.id = "sx-mix-css";
    link.rel = "stylesheet";
    link.href = assetUrl("assets/css/samples-mix.css") + tag;
    document.head.appendChild(link);
    // Règles du Mix (durée, hasard qui écoute, courbes) : samples-mix-core.js ; le moteur a un repli identique.
    if (!window.InfraSamplesMixCore) {
      var mc = document.createElement("script");
      mc.src = assetUrl("assets/js/samples-mix-core.js") + tag;
      mc.async = true;
      document.head.appendChild(mc);
    }
    if (!window.InfraSamplesUI) {
      var ui = document.createElement("script");
      ui.src = assetUrl("assets/js/samples-mix-ui.js") + tag;
      ui.async = true;
      document.head.appendChild(ui);
    }
  }

  // ---------- Page (onglet Samples) ----------
  // Barre de pictos collée en haut (T bis 5 et 7, 20/11) : vinyle · deux ondes croisées · micro. Le choisi
  // est plein, son nom dessous ; les autres en trait gris, sans nom ; aucun fond ni rond derrière.
  // Style : samples-mix.css ; touches 1/2/3 et glisser entre sections : samples-mix-ui.js.
  // Pictos des onglets (INFRA, 21/11, T52-T55) : ciseaux · infini · micro, au trait seulement comme
  // tout le site (le choisi passe du gris au noir, rien n'est rempli), même encombrement, trait 1,8.
  var TAB_LINE =
    ' width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  var TABS = [
    {
      k: "samples",
      name: "Samples",
      hint: "Les morceaux d’origine, en playlist",
      line: svg(
        '<circle cx="6.7" cy="7.5" r="2.4"/><circle cx="6.7" cy="16.5" r="2.4"/><path d="M8.74 8.76 19.7 15.5M8.74 15.24 19.7 8.5"/>',
        TAB_LINE,
      ),
    },
    {
      k: "mix",
      name: "Mix",
      hint: "Les samples enchaînés",
      line: svg(
        '<path d="M12 12c-2.2-2.9-3.1-4.5-4.5-4.5a4.5 4.5 0 0 0 0 9c1.4 0 2.3-1.6 4.5-4.5s3.1-4.5 4.5-4.5a4.5 4.5 0 0 1 0 9c-1.4 0-2.3-1.6-4.5-4.5z"/>',
        TAB_LINE,
      ),
    },
  ];
  var DOTS = svg(
    '<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>',
    ' width="24" height="24" fill="currentColor"',
  );
  function moreBtn() {
    return (
      '<button type="button" class="sx-more" data-sx-mixmore aria-haspopup="menu" aria-label="Options du Mix" title="Options du Mix">' +
      DOTS +
      "</button>"
    );
  }
  function tabsHtml(sec) {
    return (
      '<div class="sx-tabs" role="tablist" aria-label="Samples ou Mix" data-sx-tabs>' +
      TABS.map(function (t, i) {
        var on = sec === t.k;
        return (
          '<button type="button" role="tab" class="sx-tab' +
          (on ? " on" : "") +
          '" data-smp-sec="' +
          t.k +
          '" aria-selected="' +
          on +
          '" tabindex="' +
          (on ? 0 : -1) +
          '" aria-label="' +
          t.name +
          '" title="' +
          t.name +
          " (" +
          (i + 1) +
          ") · " +
          t.hint +
          '"><span class="sx-tab-ic">' +
          t.line +
          "</span>" +
          (on
            ? '<span class="sx-tab-name" aria-hidden="true">' +
              t.name +
              "</span>"
            : "") +
          "</button>"
        );
      }).join("") +
      "</div>"
    );
  }
  // Page Mix (T bis 6) : pile des 3 prochaines pochettes (toucher = lancer « Tout le Mix »), le nombre
  // d'enchaînements et l'écart de tempo, BPM / aléatoire (V1), ligne des réglages « ≈ Auto · Fondu › ».
  // Pile du Mix (INFRA, 28/11) : l'ordre tiré au hasard est gardé jusqu'au lancement (plus de pochettes qui
  // changent à chaque affichage), et la pochette du dessus est le premier son joué.
  // Les 6 mix préparés (INFRA, 13/12/2026, maquette DOCS/maquettes/samples-v2 validée) : une pile chacun, sur
  // une ligne ; « 4 mesures · Auto » reste à droite. Tout calculé ici depuis samples.json (tempo tb, année an).
  //   Tout le Mix : l'ordre des boutons BPM / aléatoire (comme avant) · Montée : du plus lent au plus rapide ·
  //   Voyage dans le temps : du plus ancien au plus récent · Nuit : tempos < 100, du plus rapide au plus lent
  //   (on s'enfonce dans la nuit) · Énergie : tempos ≥ 120, du plus lent au plus rapide.
  // Chaque pile garde son ordre jusqu'au lancement, et sa pochette du dessus est le premier son joué.
  var NIGHT_MAX = 100,
    ENERGY_MIN = 120;
  var MIXES = [
    { k: "all", t: "Tout le Mix" },
    // 2e (INFRA, 13/12) : les morceaux d'origine EN ENTIER (vidéo YouTube du début à la fin), à la suite,
    // sans tes morceaux : une playlist des samples entiers
    { k: "orig", t: "Les originaux", sort: "shuffle", solo: true, full: true },
    { k: "up", t: "Montée", sort: "bpm" },
    { k: "time", t: "Voyage dans le temps", sort: "year", keep: function (i) { return +i.an > 0; } },
    { k: "night", t: "Nuit", sort: "bpmdown", keep: function (i) { var b = bpmOf(i); return b > 0 && b < NIGHT_MAX; } },
    { k: "energy", t: "Énergie", sort: "bpm", keep: function (i) { return bpmOf(i) >= ENERGY_MIN; } },
    // 7e et 8e (INFRA, 13/12 : « deux mix pour remplir le trou ») : la décennie la plus samplée, et le tempo
    // entre Nuit (< 100) et Énergie (≥ 120), qu'aucun mix ne couvrait.
    { k: "seventies", t: "Années 70", sort: "bpm", keep: function (i) { var y = +i.an; return y >= 1970 && y < 1980; } },
    { k: "groove", t: "Groove", sort: "bpm", keep: function (i) { var b = bpmOf(i); return b >= NIGHT_MAX && b < ENERGY_MIN; } },
  ];
  var mixPiles = {};
  function mixDef(k) {
    return MIXES.filter(function (m) { return m.k === k; })[0] || MIXES[0];
  }
  function mixItems(m) {
    return m.keep ? all().filter(m.keep) : all();
  }
  // Tout le Mix : au hasard par défaut (maquette) ; les boutons BPM / aléatoire du haut le changent.
  function mixSort(m) {
    return m.sort || sortFor(true, "all");
  }
  function byYear(list) {
    return list
      .map(function (i, k) { return { i: i, k: k, y: +((i.chain ? i.chain[0] : i).an) || 9999 }; })
      .sort(function (a, b) { return a.y - b.y || a.k - b.k; })
      .map(function (x) { return x.i; });
  }
  function orderFor(pool, sort) {
    return sort === "bpm" || sort === "bpmdown"
      ? byTempo(pool, sort === "bpmdown")
      : sort === "year"
        ? byYear(pool)
        : sort === "shuffle"
          ? shuffle(pool)
          : pool;
  }
  function mixPileOf(m) {
    var pool = m.solo ? all().filter(keep(false, false)) : chainOf(mixItems(m)),
      sort = mixSort(m),
      key = sort + "|" + pool.length,
      p = mixPiles[m.k];
    if (!p || p.key !== key) p = mixPiles[m.k] = { key: key, order: orderFor(pool, sort) };
    return p;
  }
  function mixSub(m, order) {
    var bs = order.map(bpmOf).filter(Boolean),
      ys = order
        .map(function (c) { return +((c.chain ? c.chain[0] : c).an) || 0; })
        .filter(Boolean),
      lo = function (a) { return Math.min.apply(null, a); },
      hi = function (a) { return Math.max.apply(null, a); },
      sort = mixSort(m);
    if (m.k === "orig") return "les morceaux en entier";
    if (m.k === "time" || m.k === "seventies") return ys.length ? lo(ys) + ARROW + hi(ys) : "";
    if (m.k !== "all") return bs.length ? lo(bs) + ARROW + hi(bs) + " BPM" : "";
    return sort === "shuffle" ? "au hasard" : sort === "bpm" ? "du plus lent au plus rapide" : sort === "bpmdown" ? "du plus rapide au plus lent" : "dans l’ordre des albums";
  }
  function mixHead() {
    return (
      '<div class="sx-mixhead sx-mixes">' + mixOptsBtn("sx-opts-in") + '<ul class="sx-mxs">' +
      MIXES.map(function (m) {
        var order = mixPileOf(m).order,
          covers = [];
        order.forEach(function (c) {
          var s0 = c.chain ? c.chain[0] : c,
            u = s0.c ? "assets/samples/" + s0.y + ".webp" : c.cover;
          if (covers.length < 7 && u && covers.indexOf(u) < 0) covers.push(u);
        });
        if (!order.length) return "";
        return (
          '<li><button type="button" class="sx-pl sx-mx" data-smp-mix="' + m.k + '" aria-label="Lancer le mix ' + esc(m.t) +
          '" title="' + esc(m.t) + " · " + order.length + (order.length > 1 ? " enchaînements" : " enchaînement") + '">' +
          '<span class="sx-pile">' + rosace(covers.slice(1)) +
          (covers[0] ? '<img class="sx-pet-f" src="' + esc(assetUrl(covers[0])) + '" alt="" decoding="async">' : "") +
          '<span class="sx-stack-play">' + PLAY + "</span></span><b>" + esc(m.t) + "</b><small>" + mixSub(m, order) +
          "</small></button></li>"
        );
      }).join("") +
      // ligne de partage mix | albums (INFRA, 13/12) : posée dans l'espace libre, rien ne bouge
      '</ul><div class="sx-sep" aria-hidden="true"><span>Albums</span></div></div>'
    );
  }
  // Lancer un mix (page Mix, ou carte de l'onglet Playlists : INFRA, 13/12 « dans playlist, rajouter ça »).
  function startMix(md, top, from) {
    forceSort = mixSort(md);
    track("samples_mix5", { choice: md.k, surface: from || "samples" }); // champs gardés par le journal
    if (md.solo) {
      // samples seuls : le lecteur des Samples sans « ton morceau suit » (comme avant le 21/11)
      var sec0 = pref.sec;
      pref.sec = "solo";
      forceFull = !!md.full;
      open(all().filter(keep(false, false)), md.t, "all", null, false, null, top || null);
      pref.sec = sec0;
      return;
    }
    return open(mixItems(md), md.t, "all", null, null, null, top || null);
  }
  // Fin d'un original joué pour une playlist : on ferme le lecteur caché, puis la playlist passe à la suite.
  function bgEnd(why) {
    var cb = st.bg && st.bg.onEnd;
    track("samples_playlist_end", { reason: why });
    st.bg = null;
    close();
    if (cb) setTimeout(function () { cb(why); }, 0);
  }
  // Pas de ligne de mix à moitié vide : si les mix débordent d'une ligne, on n'en montre qu'un nombre de lignes
  // pleines (8 sur un écran à 8 colonnes, 6 à 6 colonnes, 6 sur iPhone à 3 colonnes). Recalculé au redimensionnement.
  function fitMixes() {
    var ul = document.querySelector(".sx-mxs");
    if (!ul) return;
    var li = [].slice.call(ul.children),
      cols = getComputedStyle(ul).gridTemplateColumns.split(" ").filter(Boolean).length || 1,
      n = li.length > cols ? li.length - (li.length % cols) : li.length;
    li.forEach(function (x, k) { x.hidden = k >= n; });
  }
  var fitT = 0;
  window.addEventListener("resize", function () {
    clearTimeout(fitT);
    fitT = setTimeout(fitMixes, 120);
  });
  // « 4 mesures · Auto » (INFRA, 13/12) : Mac en haut, à côté de ✂ et ∞ ; iPhone au-dessus des mix.
  function mixOptsBtn(cls) {
    var ui = window.InfraSamplesUI;
    return (
      '<button type="button" class="sx-opts ' + cls + '" data-sx-mixopts aria-haspopup="menu" aria-label="Options du Mix" title="Options du Mix">' +
      (ui && ui.optsLine ? ui.optsLine() : "") +
      "</button>"
    );
  }
  // Mix : une pile par album (INFRA, 29/11 : « plus de playlists en mode album empilé, au survol les
  // pochettes se mettent en rosace », puis « plus en rosace serrée »). Devant : la pochette de l'album ;
  // derrière : celles de ses samples, qui sortent en pétales serrés autour d'elle au survol (Mac). Toucher
  // ouvre la page de l'album comme avant ; appui long = menu ⋯ (inchangé).
  function rosace(urls) {
    var n = urls.length;
    return urls
      .map(function (u, i) {
        var k = i < 2 ? 2 - i : 2;
        return (
          '<img class="sx-pet' +
          (i < 2 ? "" : " sx-pet-x") +
          '" style="--k:' +
          k +
          ";--i:" +
          i +
          ";--a:" +
          Math.round((360 / n) * i) +
          'deg" src="' +
          esc(assetUrl(u)) +
          '" alt="" loading="lazy" decoding="async">'
        );
      })
      .reverse()
      .join("");
  }
  function sampleCovers(items, max) {
    var out = [];
    items.forEach(function (i) {
      var u = i.c ? "assets/samples/" + i.y + ".webp" : "";
      if (u && out.length < max && out.indexOf(u) < 0) out.push(u);
    });
    return out;
  }
  function mixGrid() {
    return (
      '<ul class="sx-piles">' +
      data.albums
        .map(function (a, i) {
          var n = chainOf(a.items).length;
          if (!n) return "";
          return (
            '<li><button type="button" class="sx-pl" data-smp-album="' +
            i +
            '" aria-label="Mix de ' +
            esc(a.title) +
            '"><span class="sx-pile">' +
            rosace(sampleCovers(a.items, 6)) +
            '<img class="sx-pet-f" src="' +
            esc(assetUrl(a.cover)) +
            '" alt="" loading="lazy" decoding="async"><span class="sx-stack-play">' +
            PLAY +
            '</span></span><b dir="auto">' +
            esc(a.title) +
            "</b><small>" +
            n +
            (n > 1 ? " enchaînements" : " enchaînement") +
            "</small></button></li>"
          );
        })
        .join("") +
      "</ul>"
    );
  }
  // Accueil Samples (INFRA, 27/11, U2 : « pas clair » → QCM : le mur des samples). Les pochettes des
  // disques d'origine, rangées par album ; la ligne de l'album mène à sa page (forme A validée) ;
  // toucher un sample = plein écran sur lui, puis la suite de l'album.
  // Mur B (INFRA, 29/11, V14-V16) : en tête de chaque album, sa pochette, le nombre de samples et de
  // morceaux, les années, « Tout voir › » ; puis les samples rangés par TON morceau, soulignés d'un trait
  // et du nom du morceau (↳ MORCEAU), pour lire d'un coup d'œil « ces originaux → ce morceau ».
  function wallHtml() {
    return (
      '<div class="sx-wall">' +
      data.albums
        .map(function (a, ai) {
          var items = albumItems(a);
          if (!items.length) return "";
          var groups = [],
            byTrack = {},
            ys = [];
          items.forEach(function (it) {
            if (!byTrack[it.track]) {
              byTrack[it.track] = { t: it.track, n: it.n, items: [] };
              groups.push(byTrack[it.track]);
            }
            byTrack[it.track].items.push(it);
            if (+it.an) ys.push(+it.an);
          });
          groups.sort(function (x, y) {
            return x.n - y.n;
          });
          var y0 = ys.length ? Math.min.apply(null, ys) : 0,
            y1 = ys.length ? Math.max.apply(null, ys) : 0,
            meta =
              items.length +
              (pref.sec === "voix" ? " voix" : items.length > 1 ? " samples" : " sample") +
              " · " +
              groups.length +
              (groups.length > 1 ? " morceaux" : " morceau") +
              (y0 ? " · " + (y0 === y1 ? y0 : y0 + " → " + y1) : "");
          return (
            '<section class="sx-wg" data-smp-wg="' +
            ai +
            '"><button type="button" class="sx-wh" data-smp-album="' +
            ai +
            '" aria-label="Ouvrir la page de ' +
            esc(a.title) +
            '"><img src="' +
            esc(assetUrl(a.cover)) +
            '" alt="" loading="lazy" decoding="async"><span class="sx-whx"><b dir="auto">' +
            esc(a.title) +
            "</b><small>" +
            esc(meta) +
            '</small></span><em>Tout voir ›</em></button><ul class="sx-wl">' +
            groups
              .map(function (g) {
                var n = Math.min(g.items.length, 8);
                return (
                  '<li class="sx-wtg sx-n' +
                  n +
                  '"><ul class="sx-wtl">' +
                  g.items
                    .map(function (it) {
                      return (
                        '<li><button type="button" class="sx-wt" data-smp-wall="' +
                        ai +
                        ":" +
                        a.items.indexOf(it) +
                        '" aria-label="' +
                        esc(it.t + (it.a ? ", " + it.a : "") + ", dans " + it.track) +
                        '"><img src="' +
                        itemCover(it) +
                        '" alt="" loading="lazy" decoding="async"><b dir="auto">' +
                        esc(it.t) +
                        '</b><small dir="auto">' +
                        esc([it.a, it.an].filter(Boolean).join(" · ")) +
                        "</small>" +
                        (howShort(it) ? '<small class="sx-wh2">' + esc(howShort(it)) + "</small>" : "") +
                        "</button></li>"
                      );
                    })
                    .join("") +
                  '</ul><div class="sx-wbr" dir="auto">' +
                  HOOK +
                  "<b>" +
                  esc(g.t) +
                  "</b></div></li>"
                );
              })
              .join("") +
            "</ul></section>"
          );
        })
        .join("") +
      "</div>"
    );
  }
  function render(panel) {
    if (!panel) return;
    lastPanel = panel;
    injectCss();
    if (!data) {
      panel.innerHTML = '<p class="bib-empty">Chargement…</p>';
      load()
        .then(function () {
          if (document.body.getAttribute("data-bib-view") === "samples")
            render(panel);
        })
        .catch(function () {
          panel.innerHTML =
            '<p class="bib-empty">Les samples n\'ont pas pu être chargés.</p>';
        });
      return;
    }
    restoreOnce();
    if (albumView != null && data.albums[albumView]) {
      panel.innerHTML =
        '<div class="sx-page sx-albpage" data-sx-page>' +
        albumPage(data.albums[albumView]) +
        "</div>";
      if (window.InfraSamplesUI && window.InfraSamplesUI.afterRender)
        window.InfraSamplesUI.afterRender(panel);
      return;
    }
    var mix = pref.sec === "mix";
    var pool = mix ? chainOf(all()) : all().filter(keep(false, false));
    // Ligne du haut (INFRA, 21/11, T46-T53) : à gauche ▶ (puis BPM et aléatoire), à droite les pictos,
    // tout centré sur la même ligne ; plus de texte (« Tout écouter · N samples » en info-bulle).
    var allLabel = mix
      ? "Tout le Mix · " + pool.length + " enchaînements"
      : "Tout écouter · " + pool.length + " samples";
    var html =
      '<div class="sx-head" data-sx-head><div class="sx-allrow"><button type="button" class="sx-all" data-smp-all title="' +
      allLabel +
      '" aria-label="' +
      allLabel +
      '"><span class="sx-allic">' +
      PLAY +
      "</span></button>" +
      sortBtns(sortFor(mix, "all"), "all") +
      "</div>" +
      (mix ? mixOptsBtn("sx-opts-top") : "") +
      tabsHtml(pref.sec) +
      "</div>" +
      (mix ? mixHead() + mixGrid() : wallHtml());
    panel.innerHTML = '<div class="sx-page" data-sx-page>' + html + "</div>";
    if (mix) fitMixes();
    if (window.InfraSamplesUI && window.InfraSamplesUI.afterRender)
      window.InfraSamplesUI.afterRender(panel);
  }
  // ---------- Page d'un album (INFRA, 21/11, proposition A validée, T38-T50) ----------
  // Forme de la vraie page album du site : « ‹ Samples », pochette, titre, ligne d'infos, pictos en haut
  // à droite (▶ · Mix · aléatoire · années). Liste dans l'ordre du son : d'abord les samples (les
  // originaux), puis « ↳ TON MORCEAU » qui les reprend. Toucher une ligne ouvre le plein écran.
  var HOOK = svg('<path d="M5 3v8a5 5 0 0 0 5 5h9M15 12l4 4-4 4"/>', LINE);
  var INF_IC = svg(
    '<path d="M12 12c-2.2-2.9-3.1-4.5-4.5-4.5a4.5 4.5 0 0 0 0 9c1.4 0 2.3-1.6 4.5-4.5s3.1-4.5 4.5-4.5a4.5 4.5 0 0 1 0 9c-1.4 0-2.3-1.6-4.5-4.5z"/>',
    LINE,
  );
  var YEARS_IC = svg(
    '<path d="M3 16h18M5 16v-2.5M8.5 16v-2.5M15.5 16v-2.5M19 16v-2.5M12 16V9.5M9.5 4.5 12 7l2.5-2.5"/>',
    LINE,
  );
  var BACK_IC = svg('<path d="M15 5l-7 7 7 7"/>', LINE);
  function entre(at) {
    return isFinite(at) && at >= 0.5 ? "à " + mmss(at) : "dès le début";
  }
  function itemCover(i) {
    return i.c
      ? esc(assetUrl("assets/samples/" + i.y + ".webp"))
      : "https://i.ytimg.com/vi/" + esc(i.y) + "/mqdefault.jpg";
  }
  function albumItems(a) {
    return a.items.filter(keep(false, secVoix()));
  }
  function albumPage(a) {
    var items = albumItems(a),
      ys = items
        .map(function (i) {
          return +i.an;
        })
        .filter(Boolean),
      y0 = ys.length ? Math.min.apply(null, ys) : 0,
      y1 = ys.length ? Math.max.apply(null, ys) : 0,
      groups = [],
      byTrack = {};
    items.forEach(function (i) {
      if (!byTrack[i.track]) {
        byTrack[i.track] = { t: i.track, n: i.n, tb: i.tb, items: [] };
        groups.push(byTrack[i.track]);
      }
      byTrack[i.track].items.push(i);
    });
    groups.sort(function (x, y) {
      return x.n - y.n;
    });
    var word = pref.sec === "voix" ? " voix" : items.length > 1 ? " samples" : " sample";
    var html =
      // Fil d'Ariane (V16) : « ‹ Samples › Album » — on sait où l'on est, « Samples » ramène au mur.
      '<nav class="sx-crumb" aria-label="Où je suis"><button type="button" class="sx-back" data-smp-back>' +
      BACK_IC +
      'Samples</button><span class="sx-csep" aria-hidden="true">›</span><b dir="auto" aria-current="page">' +
      esc(a.title) +
      "</b></nav>" +
      '<div class="sx-ahead"><img class="sx-acov" src="' +
      esc(assetUrl(a.cover)) +
      '" alt="" decoding="async"><div class="sx-atx"><h2 class="sx-atitle" dir="auto">' +
      esc(a.title) +
      "</h2><p>" +
      items.length +
      word +
      " · " +
      groups.length +
      (groups.length > 1 ? " morceaux" : " morceau") +
      (y0
        ? ' · <span class="sx-yr" role="button" tabindex="0" data-smp-year="' +
          y0 +
          '" title="Les années des samples">' +
          (y0 === y1 ? y0 : y0 + ARROW + y1) +
          "</span>"
        : "") +
      '</p></div><div class="sx-aacts">' +
      '<button type="button" class="sx-aplay" data-smp-aplay title="Écouter les samples de l’album" aria-label="Écouter les samples de l’album">' +
      PLAY +
      '</button><button type="button" data-smp-amix title="Mix de l’album" aria-label="Mix de l’album">' +
      INF_IC +
      '</button><button type="button" data-smp-ashuf title="Aléatoire" aria-label="Aléatoire">' +
      SORT_ICON.shuffle +
      "</button>" +
      (y0
        ? '<button type="button" data-smp-years title="Les années des samples" aria-label="Les années des samples">' +
          YEARS_IC +
          "</button>"
        : "") +
      "</div></div>" +
      pairsHtml(a);
    return html;
  }
  // Face à face (maquette « album en mode sample » validée par INFRA le 29/11/2026,
  // DOCS/maquettes/album-mode-sample/) : une ligne par sample, le sample à gauche, ton morceau à droite,
  // un petit point rouge entre les deux (avec l'effet). Même dessin dans l'onglet Samples et sur la page
  // de l'album (bouton Titres | Samples). Toucher le sample ou le point = le sample, puis ton morceau ;
  // toucher ton morceau ou « apparaît à » = ton morceau, là où le sample entre.
  // names : tous les titres de l'album (page de l'album) pour montrer aussi les morceaux sans sample.
  function pairsHtml(a, names) {
    var items = albumItems(a),
      cov = esc(assetUrl(a.cover)),
      rows = [],
      seen = {};
    items.forEach(function (i) {
      seen[String(i.track).toUpperCase()] = 1;
    });
    function trackSide(n, title, tb, chip) {
      return (
        '<span class="sx-pa"><img src="' +
        cov +
        '" alt="" loading="lazy" decoding="async"><i class="sx-pplay" aria-hidden="true">' +
        PLAY +
        '</i></span><span class="sx-ptx"><small class="sx-pn">' +
        (n ? String(n).padStart(2, "0") : "") +
        (tb ? " · " + Math.round(tb) + " BPM" : "") +
        '</small><b class="sx-ptt" dir="auto">' +
        esc(title) +
        "</b><small>INFRA.</small>" +
        (chip || "") +
        "</span>"
      );
    }
    // Lecture sur place (INFRA, 13/12/2026, maquette samples-v2 § 2 et § 4 validée) : chaque pochette est un
    // bouton (le sample au passage pris ; ton morceau là où le sample entre), l'autre bascule ; ▶ durée = le
    // sample puis ton morceau ; le texte ouvre le plein écran ; sous la ligne, une barre en deux (le sample |
    // ton morceau) qu'on touche ou glisse pour avancer, reculer. iPhone : les deux pochettes se chevauchent.
    items.forEach(function (i) {
      var k = a.items.indexOf(i),
        sd = Math.max(1, sampleLen(i)),
        at = mmss(isFinite(i.at) ? Math.max(0, i.at) : 0);
      rows.push({
        n: i.n,
        html:
          '<div class="sx-pair sx-pr" data-smp-item="' + k + '">' +
          '<button type="button" class="sx-pa sx-pcs" data-smp-pv="s" aria-label="' + esc("Écouter le sample " + i.t) + '"><img src="' +
          itemCover(i) + '" alt="" loading="lazy" decoding="async"><i class="sx-pplay" aria-hidden="true">' + PLAY + "</i></button>" +
          '<button type="button" class="sx-ptx sx-pstx" data-smp-fs="s" aria-label="' + esc("Plein écran : " + i.t + ", puis " + i.track) + '">' +
          '<b class="sx-pst" dir="auto">' + esc(i.t) + '</b><small dir="auto">' + esc(i.a || "Artiste à compléter") + (i.an ? " · " + esc(i.an) : "") + "</small>" +
          '<small class="sx-pto">' + ARROW + '<b dir="auto">' + esc(i.track) + "</b> à " + at + "</small>" +
          (isFinite(i.s0) ? '<small class="sx-pmeta">pris à <em>' + mmss(i.s0) + "</em></small>" : "") + "</button>" +
          '<button type="button" class="sx-pgo" data-smp-pgo aria-label="' + esc("Écouter " + i.t + ", puis " + i.track) + '"><span class="sx-pgi">' + PLAY + '</span><span class="sx-pgt">' + mmss(sd) + "</span></button>" +
          '<span class="sx-pmid" aria-hidden="true"><i class="sx-pdot"></i><small>' + esc(howShort(i)).replace(/ · /g, "<br>") + "</small></span>" +
          '<button type="button" class="sx-pa sx-pct" data-smp-pv="t" aria-label="' + esc("Écouter " + i.track + " à " + at) + '"><img src="' + cov +
          '" alt="" loading="lazy" decoding="async"><i class="sx-pplay" aria-hidden="true">' + PLAY + "</i></button>" +
          '<button type="button" class="sx-ptx sx-pttx" data-smp-fs="t" aria-label="' + esc("Plein écran : " + i.track) + '"><small class="sx-pn">' +
          (i.n ? String(i.n).padStart(2, "0") : "") + (i.tb ? " · " + Math.round(i.tb) + " BPM" : "") + '</small><b class="sx-ptt" dir="auto">' + esc(i.track) +
          '</b><small>INFRA.</small><small class="sx-pmeta">apparaît à <em>' + at + "</em></small></button>" +
          '<div class="sx-psbar" data-smp-pbar role="slider" tabindex="-1" aria-label="' + esc("Avancer ou reculer : " + i.t + ", puis " + i.track) + '">' +
          '<span class="sx-psg" data-seg="s" style="flex:' + sd.toFixed(1) + ' 1 0"><i></i></span><b class="sx-psdot"></b>' +
          '<span class="sx-psg" data-seg="t" style="flex:' + TRACK + ' 1 0"><i></i></span><em class="sx-pstm"></em></div>' +
          "</div>",
      });
    });
    (names || []).forEach(function (nm, k) {
      if (seen[String(nm).toUpperCase()]) return;
      rows.push({
        n: k + 1,
        html:
          '<div class="sx-pair sx-pnone"><span class="sx-pside sx-psmp sx-pempty">sans sample</span>' +
          '<span class="sx-pmid" aria-hidden="true"><i class="sx-pdot"></i></span><span class="sx-pside sx-ptrk">' +
          trackSide(k + 1, nm, 0, "") +
          "</span></div>",
      });
    });
    rows.sort(function (x, y) {
      return x.n - y.n;
    });
    return (
      '<div class="sx-pairs" data-sx-alb="' + data.albums.indexOf(a) + '"><div class="sx-phead" aria-hidden="true"><span>Le sample</span><span></span><span>Ton morceau</span></div>' +
      rows
        .map(function (r) {
          return r.html;
        })
        .join("") +
      "</div>"
    );
  }
  // Toucher une ligne face à face : true si le geste est pris (pochette = jouer sur place, ▶ = sample puis
  // ton morceau, texte = plein écran ; le point du milieu = le sample, comme avant).
  function pairClick(t, a) {
    var row = t.closest(".sx-pair[data-smp-item]");
    if (!row) return false;
    var i = a.items[+row.getAttribute("data-smp-item")];
    if (!i) return false;
    if (t.closest("[data-smp-pbar]")) return true; // la barre a son propre geste
    var pv = t.closest("[data-smp-pv]"),
      fs = t.closest("[data-smp-fs]");
    if (fs) {
      track("samples_pair", { to: "full" });
      if (inlineHas(i)) return promote(), true;
      openPair(a, i, fs.getAttribute("data-smp-fs") === "t");
      return true;
    }
    if (t.closest("[data-smp-pgo]")) {
      track("samples_pair", { to: "go" });
      if (inlineHas(i)) toggle();
      else inlinePlay(a, i, "s", 0);
      return true;
    }
    var side = pv ? pv.getAttribute("data-smp-pv") : "s";
    track("samples_pair", { to: side === "t" ? "track" : "sample" });
    if (inlineHas(i) && isPlaying() && (trackPhase() ? "t" : "s") === side) toggle();
    else inlinePlay(a, i, side, 0);
    return true;
  }
  // ---------- Lecture sur place (13/12) : le lecteur tourne caché, la ligne montre où on en est ----------
  var inlineNext = false;
  // Lecture « simple » pour les playlists (INFRA, 13/12 : « en mode playlist, pas d'affichage dédié, lecture
  // simple ») : l'original entier, son seul, lecteur caché ; bibliotheque.js montre le titre dans le lecteur du site.
  var bgNext = null;
  function sampleLen(i) {
    return (i.w || i.p || [[i.s0, i.s1]]).reduce(function (a, q) {
      return a + (q[1] > q[0] ? q[1] - q[0] : 0);
    }, 0);
  }
  function inlineCur() {
    if (!sheet || sheet.hidden || !st.inline) return null;
    return st.list[st.pos] || null;
  }
  function inlineHas(i) {
    var c = inlineCur();
    return !!(c && (c === i || (c.chain && c.chain.indexOf(i) >= 0)));
  }
  // side : "s" ou "t" ; f : 0-1 dans cette moitié de la barre
  function inlinePlay(a, i, side, f) {
    if (inlineHas(i)) return inlineSeek(side, f);
    if (sheet && !sheet.hidden && !st.inline) close();
    inlineNext = true;
    openPair(a, i, side === "t" && !f);
    if (!f) return;
    var tries = 0;
    (function go() {
      if (!inlineHas(i)) {
        if (++tries < 40) setTimeout(go, 100);
        return;
      }
      inlineSeek(side, f);
    })();
  }
  function inlineSeek(side, f) {
    var c = inlineCur();
    if (!c) return;
    var S = c.S || Math.max(1, c.s1 - c.s0);
    setCause("seek");
    if (side === "t" && !f) {
      var mt = musicalTrackPos(c);
      if (mt != null) {
        dropNext();
        jumpToTrack(c, mt);
        return paintInline();
      }
    }
    seekTo(side === "t" ? S + f * (TRACK - 1) : f * S);
    if (!isPlaying()) toggle();
    paintInline();
  }
  // Le texte touché pendant la lecture sur place : le lecteur caché passe en plein écran, sans couper le son.
  function promote() {
    if (!sheet || !st.inline) return;
    st.inline = false;
    sheet.classList.remove("sx-inline");
    sheet.removeAttribute("aria-hidden");
    document.documentElement.classList.add("smp-open");
    var panel = $(".sx-panel", sheet);
    if (panel) panel.focus({ preventScroll: true });
    paintBar();
    paintInline();
  }
  function paintInline() {
    if (st.bg) return; // lecture de playlist : rien à peindre, et elle ne s'arrête pas en changeant de page
    var rows = document.querySelectorAll(".sx-pr[data-smp-item]");
    if (!rows.length) {
      if (inlineCur()) close(); // page de l'album quittée : la lecture sur place s'arrête avec elle
      return;
    }
    var c = inlineCur(),
      b = c ? barState() : null,
      on = !!c && isPlaying(),
      S = c ? c.S || Math.max(1, c.s1 - c.s0) : 1,
      t = b ? (st.drag != null ? st.drag : b.t) : 0,
      inTrack = t >= S;
    rows.forEach(function (r) {
      var it = r._item || (r._item = itemOfRow(r));
      var mine = !!c && !!it && (c === it || (c.chain && c.chain.indexOf(it) >= 0));
      r.classList.toggle("sx-on", mine);
      r.classList.toggle("sx-play", mine && on);
      r.classList.toggle("sx-ont", mine && inTrack);
      var gi = r.querySelector(".sx-pgi"),
        gt = r.querySelector(".sx-pgt"),
        fs = r.querySelector('[data-seg="s"] i'),
        ft = r.querySelector('[data-seg="t"] i'),
        tm = r.querySelector(".sx-pstm");
      if (!mine) {
        if (r._was) {
          r._was = false;
          gi.innerHTML = PLAY;
          gi.removeAttribute("data-k");
          gt.textContent = mmss(Math.max(1, sampleLen(it)));
          fs.style.width = ft.style.width = "0";
          tm.textContent = "";
        }
        return;
      }
      r._was = true;
      var want = on ? "p" : "l";
      if (gi.getAttribute("data-k") !== want) {
        gi.setAttribute("data-k", want);
        gi.innerHTML = on ? PAUSE : PLAY;
      }
      gt.textContent = inTrack ? mmss(t - S) : mmss(t);
      fs.style.width = (clamp(t / S, 0, 1) * 100).toFixed(2) + "%";
      ft.style.width = (clamp((t - S) / TRACK, 0, 1) * 100).toFixed(2) + "%";
      tm.textContent = inTrack ? "ton morceau " + mmss(t - S) : "sample " + mmss(t);
    });
  }
  function itemOfRow(r) {
    var k = +r.getAttribute("data-smp-item"),
      pg = r.closest("[data-sx-alb]");
    var a = data && pg ? data.albums[+pg.getAttribute("data-sx-alb")] : null;
    return a ? a.items[k] : null;
  }
  // Barre en deux : toucher ou glisser (Mac et iPhone). Un seul écouteur pour toutes les pages.
  (function bindPairBars() {
    var drag = null;
    function at(bar, e) {
      var segs = bar.querySelectorAll(".sx-psg"),
        x = e.clientX;
      for (var k = 0; k < segs.length; k++) {
        var rc = segs[k].getBoundingClientRect(),
          last = k === segs.length - 1;
        if (x <= rc.right + 6 || last)
          return { side: segs[k].getAttribute("data-seg"), f: clamp((x - rc.left) / Math.max(1, rc.width), 0, 1) };
      }
      return null;
    }
    function rowAlbum(row) {
      var it = itemOfRow(row);
      if (!it) return null;
      return data.albums.filter(function (x) {
        return x.items.indexOf(it) >= 0;
      })[0];
    }
    document.addEventListener("pointerdown", function (e) {
      var bar = e.target && e.target.closest ? e.target.closest("[data-smp-pbar]") : null;
      if (!bar || !data) return;
      var row = bar.closest(".sx-pr"),
        a = row && rowAlbum(row),
        i = a && a.items[+row.getAttribute("data-smp-item")];
      if (!i) return;
      e.preventDefault();
      ensureCtx(true); // dans le geste : indispensable sur iPhone
      drag = { bar: bar, a: a, i: i, p: at(bar, e) };
      bar.classList.add("sx-drag");
      try {
        bar.setPointerCapture(e.pointerId);
      } catch (_e) {}
      if (!inlineHas(i)) {
        drag.started = true;
        inlinePlay(a, i, drag.p.side, drag.p.f);
      } else if (drag.p) {
        var c = inlineCur(),
          S = c.S || Math.max(1, c.s1 - c.s0);
        st.drag = drag.p.side === "t" ? S + drag.p.f * (TRACK - 1) : drag.p.f * S;
        paintInline();
      }
    });
    document.addEventListener("pointermove", function (e) {
      if (!drag || drag.started || !inlineHas(drag.i)) return;
      var p = at(drag.bar, e);
      if (!p) return;
      drag.p = p;
      var c = inlineCur(),
        S = c.S || Math.max(1, c.s1 - c.s0);
      st.drag = p.side === "t" ? S + p.f * (TRACK - 1) : p.f * S;
      paintInline();
    });
    function end() {
      if (!drag) return;
      var d = drag;
      drag = null;
      d.bar.classList.remove("sx-drag");
      if (d.started || !inlineHas(d.i) || !d.p) return;
      st.drag = null;
      inlineSeek(d.p.side, d.p.f);
      if (Date.now() - (st.seekLogAt || 0) > 2000) {
        st.seekLogAt = Date.now();
        track("samples_seek", { mode: "inline" });
      }
    }
    document.addEventListener("pointerup", end);
    document.addEventListener("pointercancel", function () {
      if (drag) drag.bar.classList.remove("sx-drag");
      drag = null;
      st.drag = null;
    });
  })();
  // Le sample, puis ton morceau (mode Samples, quel que soit l'onglet ouvert avant) ; toTrack : on part
  // directement de ton morceau, là où le sample entre.
  function openPair(a, i, toTrack) {
    var sec = pref.sec;
    pref.sec = "samples";
    openAlbumAt(a, i);
    pref.sec = sec;
    if (!toTrack) return;
    var tries = 0;
    (function go() {
      var cj = st.list[st.pos];
      if (!cj || !(cj === i || (cj.chain && cj.chain.indexOf(i) >= 0))) {
        if (++tries < 40) setTimeout(go, 100);
        return;
      }
      setCause("jump");
      var mt = musicalTrackPos(cj);
      if (mt != null) {
        dropNext();
        jumpToTrack(cj, mt);
      } else seekTo(cj.S || Math.max(1, cj.s1 - cj.s0));
      paintBar();
    })();
  }

  // Sélecteur des années, façon horlogerie (T44-T48) : une voie de petits traits (année, sample,
  // décennie), l'année choisie dans une fenêtre, un tambour qui tourne ; molette, glisser, flèches.
  // Appuyer sur l'année ouvre son sample en plein écran.
  var yp = null;
  function yearData(a) {
    var by = {};
    albumItems(a).forEach(function (i) {
      var y = +i.an;
      if (y) (by[y] = by[y] || []).push(i);
    });
    return {
      by: by,
      ys: Object.keys(by)
        .map(Number)
        .sort(function (x, y) {
          return x - y;
        }),
    };
  }
  function closeYears() {
    if (!yp) return;
    yp.el.remove();
    document.removeEventListener("pointerdown", yp.out, true);
    // A7 (audit 27/11) : la ligne surlignée par le sélecteur ne reste pas rose
    Array.prototype.forEach.call(document.querySelectorAll(".sel[data-smp-item]"), function (l) {
      l.classList.remove("sel");
    });
    var back = yp.anchor;
    yp = null;
    if (back && back.focus) back.focus({ preventScroll: true });
  }
  function openYears(a, year, anchor) {
    closeYears();
    var W = yearData(a);
    if (!W.ys.length) return;
    var sel = 0,
      best = 1e9;
    W.ys.forEach(function (y, k) {
      var d = Math.abs(y - (+year || W.ys[0]));
      if (d < best) {
        best = d;
        sel = k;
      }
    });
    var y0 = W.ys[0],
      y1 = W.ys[W.ys.length - 1],
      P = 4,
      rt = "";
    for (var y = y0; y <= y1; y++) {
      var dec = y % 10 === 0,
        s = !!W.by[y];
      rt +=
        '<span class="sx-tk' +
        (dec ? " d" : "") +
        (s ? " s" : "") +
        '" style="top:' +
        (y - y0) * P +
        "px;width:" +
        (dec ? 14 : s ? 10 : 6) +
        'px"></span>' +
        (dec
          ? '<span class="sx-lb" style="top:' +
            (y - y0) * P +
            'px">’' +
            String(y).slice(2) +
            "</span>"
          : "");
    }
    var el = document.createElement("div");
    el.className = "sx-yp";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Les années des samples");
    el.innerHTML =
      '<div class="sx-wheel" tabindex="0" role="spinbutton" aria-label="Année du sample" aria-valuemin="' +
      y0 +
      '" aria-valuemax="' +
      y1 +
      '"><div class="sx-ruler"><div class="sx-rt"><span class="sx-rail" style="left:30px"></span><span class="sx-rail" style="left:36px"></span>' +
      rt +
      '</div><span class="sx-idx"></span></div><div class="sx-drum"><span class="sx-win"></span>' +
      W.ys
        .map(function (yy, k) {
          return '<button type="button" tabindex="-1" data-wy="' + k + '">' + yy + "</button>";
        })
        .join("") +
      '</div></div><button type="button" class="sx-wcap"></button>';
    document.body.appendChild(el);
    yp = { el: el, a: a, W: W, sel: sel, anchor: anchor };
    function paint(flash) {
      var y = W.ys[yp.sel];
      el.querySelectorAll(".sx-drum button").forEach(function (b) {
        var d = +b.getAttribute("data-wy") - yp.sel,
          ad = Math.abs(d);
        b.classList.toggle("c", d === 0);
        b.style.transform = "translateY(" + d * 24 + "px) rotateX(" + -d * 20 + "deg)";
        b.style.opacity = ad > 2 ? 0 : [1, 0.4, 0.15][ad];
      });
      el.querySelector(".sx-rt").style.transform =
        "translateY(" + (58 - (y - y0) * P) + "px)";
      if (flash) {
        var ix = el.querySelector(".sx-idx");
        ix.classList.add("blink");
        setTimeout(function () {
          ix.classList.remove("blink");
        }, 60);
      }
      var ks = W.by[y],
        x = ks[0],
        wh = el.querySelector(".sx-wheel");
      wh.setAttribute("aria-valuenow", y);
      wh.setAttribute("aria-valuetext", y + ", " + ks.length + " sample" + (ks.length > 1 ? "s" : ""));
      el.querySelector(".sx-wcap").innerHTML =
        "<b>" +
        esc(x.t) +
        "</b><small>" +
        esc(x.a || "Artiste à compléter") +
        "</small><small>→ " +
        esc(x.track) +
        (ks.length > 1 ? " · +" + (ks.length - 1) + " autre" + (ks.length > 2 ? "s" : "") : "") +
        '</small><span class="sx-wgo">' +
        PLAY +
        "Écouter</span>";
      document.querySelectorAll(".sx-li[data-smp-item], .sx-pair[data-smp-item]").forEach(function (l) {
        var it = a.items[+l.getAttribute("data-smp-item")];
        l.classList.toggle("sel", ks.indexOf(it) >= 0);
      });
    }
    function step(n) {
      var v = clamp(yp.sel + n, 0, W.ys.length - 1);
      if (v !== yp.sel) {
        yp.sel = v;
        paint(true);
        track("samples_year", { n: W.ys[v] });
      }
    }
    function go() {
      var x = W.by[W.ys[yp.sel]][0];
      closeYears();
      openAlbumAt(a, x);
    }
    var wh = el.querySelector(".sx-wheel"),
      acc = 0,
      py = null,
      moved = false;
    wh.addEventListener(
      "wheel",
      function (e) {
        e.preventDefault();
        acc += e.deltaY;
        if (Math.abs(acc) >= 40) {
          step(acc > 0 ? 1 : -1);
          acc = 0;
        }
      },
      { passive: false },
    );
    wh.addEventListener("pointerdown", function (e) {
      py = e.clientY;
      moved = false;
      try {
        wh.setPointerCapture(e.pointerId);
      } catch (_e) {}
    });
    wh.addEventListener("pointermove", function (e) {
      if (py == null) return;
      var dy = e.clientY - py;
      if (Math.abs(dy) >= 22) {
        step(dy < 0 ? 1 : -1);
        py = e.clientY;
        moved = true;
      }
    });
    wh.addEventListener("pointerup", function (e) {
      py = null;
      if (moved) return;
      var b = document.elementFromPoint(e.clientX, e.clientY);
      b = b && b.closest && b.closest("[data-wy]");
      if (!b) return;
      var k = +b.getAttribute("data-wy");
      if (k === yp.sel) go();
      else {
        yp.sel = k;
        paint(true);
      }
    });
    wh.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowDown") step(1);
      else if (k === "ArrowUp") step(-1);
      else if (k === "PageDown" || k === "PageUp") {
        var t = W.ys[yp.sel] + (k === "PageDown" ? 10 : -10),
          bi = 0,
          bd = 1e9;
        W.ys.forEach(function (yy, i) {
          if (Math.abs(yy - t) < bd) {
            bd = Math.abs(yy - t);
            bi = i;
          }
        });
        step(bi - yp.sel);
      } else if (k === "Home") step(-yp.sel);
      else if (k === "End") step(W.ys.length - 1 - yp.sel);
      else if (k === "Enter") go();
      else if (k === "Escape") closeYears();
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    el.querySelector(".sx-wcap").addEventListener("click", go);
    yp.out = function (e) {
      if (yp && !yp.el.contains(e.target)) closeYears();
    };
    document.addEventListener("pointerdown", yp.out, true);
    // rempli AVANT d'être mesuré (audit 27/11, A3 : il sortait de l'écran à droite)
    paint(false);
    // place : sous l'année touchée, toujours dans l'écran ; sur iPhone, en feuille du bas
    if (window.innerWidth >= 640 && anchor && anchor.getBoundingClientRect) {
      var r = anchor.getBoundingClientRect(),
        w = el.offsetWidth,
        hh = el.offsetHeight;
      el.style.left = clamp(r.left, 12, window.innerWidth - w - 12) + "px";
      el.style.top = clamp(r.bottom + 6, 12, window.innerHeight - hh - 12) + "px";
    } else el.classList.add("sheet");
    wh.focus({ preventScroll: true });
    track("samples_years", { n: W.ys.length });
  }
  function openAlbumAt(a, start, mixMode) {
    var sec = pref.sec;
    if (mixMode) pref.sec = "mix";
    open(albumItems(a).slice(), a.title, "album", a, null, false, start);
    pref.sec = sec;
  }

  function rerender() {
    if (lastPanel && lastPanel.isConnected) render(lastPanel);
  }

  // ---------- Lecteur ----------
  var sheet = null;
  function shown() {
    return st.list.filter(keep(st.mix, st.voix));
  }
  function shownList() {
    var l = shown();
    if (st.sort === "year") return byYear(l);
    if (st.sort === "bpm" || st.sort === "bpmdown")
      return byTempo(l, st.sort === "bpmdown");
    if (st.sort === "shuffle")
      return st.shuf.filter(function (i) {
        return l.indexOf(i) >= 0;
      });
    return l;
  }
  // Nouvel ordre aléatoire, le son en cours en tête (« À suivre » reste juste).
  function reshuffle(first) {
    st.shuf = shuffle(st.list);
    if (first)
      st.shuf = [first].concat(
        st.shuf.filter(function (i) {
          return i !== first;
        }),
      );
  }
  function buildSheet() {
    if (sheet) return sheet;
    injectCss();
    sheet = document.createElement("div");
    sheet.className = "smp-sheet sx-fs";
    sheet.hidden = true;
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", "Lecteur de samples");
    sheet.innerHTML =
      '<div class="now-playing-backdrop" data-smp-bg aria-hidden="true"></div>' +
      '<div class="sx-panel" tabindex="-1">' +
      '<div class="sx-top"><button type="button" class="sx-back-fs" data-smp-close aria-label="Retour" title="Retour (Échap)">' +
      svg('<path d="M20 12H5M11 6l-6 6 6 6"/>', LINE) +
      '</button><span class="sx-kick" data-smp-kicker hidden></span>' +
      '<span class="sx-tools">' +
      '<a class="smp-ytic" data-smp-sp target="_blank" rel="noopener" aria-label="Chercher dans Spotify" title="Chercher ce sample dans Spotify">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="currentColor"/><path d="M7 9.6c3.4-1 7.2-.7 10.2 1M7.6 12.6c2.8-.8 5.8-.5 8.3.9M8.3 15.4c2.2-.6 4.4-.3 6.4.7" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg></a>' +
      '<a class="smp-ytic" data-smp-am target="_blank" rel="noopener" aria-label="Chercher dans Apple Music" title="Chercher ce sample dans Apple Music">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="currentColor"/><path d="M10 16.3V8.2l6-1.4v7.9" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><circle cx="8.6" cy="16.4" r="1.6" fill="#fff"/><circle cx="14.6" cy="14.8" r="1.6" fill="#fff"/></svg></a>' +
      '<a class="smp-ytic" data-smp-yt target="_blank" rel="noopener" aria-label="Ouvrir dans YouTube" title="Ouvrir dans YouTube">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="currentColor"/><path d="M10 9.2v5.6l4.8-2.8z" fill="#fff"/></svg></a>' +
      // ⋯ du Mix (T bis) : affiché seulement en lecture Mix, par samples-mix-ui.js
      moreBtn().replace("<button ", "<button hidden ") +
      "</span></div>" +
      '<div class="sx-main">' +
      '<div class="sx-art"><div class="sx-vid"><iframe data-smp-alt title="Sample suivant" tabindex="-1" aria-hidden="true" allow="autoplay; encrypted-media"></iframe><iframe data-smp-frame title="Sample" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>' +
      '<img class="sx-cov" data-smp-cov alt="">' +
      // transition du Mix : la pochette suivante glisse sur l'actuelle, picto de l'effet sur le bord
      '<div class="sx-xf" data-sx-xf aria-hidden="true"><img alt=""><span class="sx-xf-edge"><i class="sx-xf-fx"></i></span></div></div>' +
      '<button type="button" class="sx-next" data-smp-jump="1" hidden title="Aller à ton morceau"><span class="sx-hook">' +
      HOOK +
      '</span><img alt="" data-smp-nextcov><small class="sx-ncap" data-smp-ncap></small></button>' +
      // Face à face (29/11) : le point entre les deux pochettes (passer de l'un à l'autre) et une légende
      // sous chacune ; « pris à » / « apparaît à » font repartir de là.
      '<button type="button" class="sx-link" data-smp-jump="1" aria-label="Passer à ton morceau"><i aria-hidden="true"></i><small data-smp-linkfx></small></button>' +
      '<div class="sx-cap sx-caps" data-smp-caps><span class="sx-clbl"></span><b dir="auto"></b><small dir="auto"></small><button type="button" class="sx-cchip" data-smp-jump="s0">pris à <b></b></button></div>' +
      '<div class="sx-cap sx-capt" data-smp-capt><span class="sx-clbl"></span><b dir="auto"></b><small dir="auto"></small><button type="button" class="sx-cchip" data-smp-jump="1">apparaît à <b></b></button></div>' +
      '<div class="sx-meta"><div class="sx-mt"><span class="sx-tag" data-smp-tag></span><b class="sx-title" data-smp-t dir="auto"></b>' +
      '<small data-smp-a dir="auto"></small></div>' +
      '<div class="sx-bpm" data-smp-bpm title="Tempo du morceau"><b></b><small>BPM</small></div></div>' +
      // « Comment c'est fait » (29/11) : rempli dans paintNowRaw ; replié sur téléphone, un toucher l'ouvre
      '<div class="sx-how" data-smp-how hidden><button type="button" class="sx-howf" data-smp-howf aria-expanded="false">' +
      '<span>Comment c’est fait</span><small data-smp-howsum></small>' + HOW_IC.more + '</button>' +
      '<div class="sx-howb" data-smp-howb></div></div>' +
      '<div class="sx-bar" data-smp-bar role="slider" aria-label="Position" tabindex="0"><div class="sx-trk" data-smp-trk></div><i class="sx-knob" data-smp-knob></i></div>' +
      '<div class="sx-times"><span data-smp-t0>0:00</span><span data-smp-t1></span></div>' +
      '<div class="sx-leg" data-smp-leg></div>' +
      // A cappella : mini-ligne de ton morceau, micro à l'entrée de la voix (rempli par samples-mix-ui.js)
      '<div class="sx-vmark" data-sx-vmark hidden></div>' +
      '<div class="sx-ctr"><span data-smp-sortl></span><button type="button" data-smp-prev aria-label="Précédent">' +
      PREV +
      '</button><button type="button" class="sx-pp" data-smp-pp aria-label="Lecture">' +
      PLAY +
      '</button><button type="button" data-smp-next aria-label="Suivant">' +
      NEXT +
      "</button><span data-smp-sortr></span></div>" +
      "</div>" +
      '<section class="sx-queue" aria-label="À suivre"><h4 class="sx-h">À suivre</h4>' +
      '<ol class="smp-list" data-smp-list></ol></section>' +
      "</div>";
    document.body.appendChild(sheet);
    sheet.addEventListener("click", onSheetClick);
    bindBar($("[data-smp-bar]", sheet));
    bindSwipeClose();
    return sheet;
  }
  function frame() {
    return sheet && $("[data-smp-frame]", sheet);
  }
  function send(func, args) {
    var f = frame();
    if (!f || !f.contentWindow || !st.ready) return;
    try {
      f.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: func, args: args || [] }),
        ORIGIN,
      );
    } catch (_e) {}
  }
  // Fondu croisé entre deux parties (deux samples, ou deux passages d'un même sample) : la partie suivante
  // est chargée MUETTE dans le 2e lecteur, puis les deux lecteurs échangent leur rôle et le son passe de l'un
  // à l'autre en SEGXF s (puissance égale). iPhone (volume bloqué) ou lecteur pas prêt : saut comme avant.
  var nx = { k: -1, item: null, ready: false, loaded: false };
  function nextFrame() {
    return sheet && $("iframe[data-smp-alt]", sheet);
  }
  function sendTo(f, func, args) {
    if (!f || !f.contentWindow) return;
    try {
      f.contentWindow.postMessage(
        JSON.stringify({ event: "command", func: func, args: args || [] }),
        ORIGIN,
      );
    } catch (_e) {}
  }
  function listenTo(f) {
    if (!f || !f.contentWindow) return;
    try {
      f.contentWindow.postMessage(
        JSON.stringify({
          event: "listening",
          id: "infra-samples-next",
          channel: "widget",
        }),
        ORIGIN,
      );
    } catch (_e) {}
  }
  function dropNext() {
    nx.k = -1;
    nx.item = null;
    nx.ready = false;
    var f = nextFrame();
    if (f && f.getAttribute("src")) {
      sendTo(f, "stopVideo");
      f.removeAttribute("src");
    }
  }
  function prepNext() {
    var item = duo.item,
      k = duo.k + 1,
      sg = item && item.segs && item.segs[k],
      f = nextFrame();
    if (!sg || !f || (nx.item === item && nx.k === k)) return;
    nx.k = k;
    nx.item = item;
    nx.ready = false;
    nx.loaded = false; // les messages de l'ancienne vidéo ne comptent pas : on attend le chargement de la nouvelle
    f.src = embed(sg.y, sg.s0, endFor(item, k)) + "&mute=1";
  }
  function canSwapNext() {
    return nx.ready && nx.item === duo.item && nx.k === duo.k + 1 && canFade();
  }
  function swapToNext(sg) {
    var old = frame(),
      nf = nextFrame();
    sendTo(nf, "seekTo", [sg.s0, true]);
    sendTo(nf, "setVolume", [0]);
    sendTo(nf, "unMute");
    sendTo(nf, "playVideo");
    old.removeAttribute("data-smp-frame");
    old.setAttribute("data-smp-alt", "");
    old.setAttribute("tabindex", "-1");
    old.setAttribute("aria-hidden", "true");
    old.setAttribute("title", "Sample suivant");
    nf.removeAttribute("data-smp-alt");
    nf.removeAttribute("tabindex");
    nf.removeAttribute("aria-hidden");
    nf.setAttribute("title", "Sample");
    nf.setAttribute("data-smp-frame", "");
    nx.k = -1;
    nx.item = null;
    nx.ready = false;
    st.ready = true;
    listen();
    var plan = transition(
      {
        set: function (v) {
          sendTo(old, "setVolume", [Math.round(v * 100)]);
        },
      },
      {
        yt: true,
        set: function (v) {
          sendTo(nf, "setVolume", [Math.round(v * 100)]);
        },
      },
      planOf("seg", duo.item, duo.item, { dur: SEGXF, k: duo.k }),
    );
    clockAt(plan.when + SEGXF + 0.3, function () {
      if (old !== frame() && !nx.item) {
        sendTo(old, "stopVideo");
        old.removeAttribute("src");
      }
    });
  }
  function embed(id, start, end) {
    var p = new URLSearchParams({
      autoplay: "1",
      playsinline: "1",
      rel: "0",
      modestbranding: "1",
      enablejsapi: "1",
      origin: window.location.origin,
    });
    if (end != null) {
      p.set("start", String(Math.floor(start)));
      p.set("end", String(Math.ceil(end)));
    } else if (start) p.set("start", String(Math.floor(start)));
    return ORIGIN + "/embed/" + encodeURIComponent(id) + "?" + p.toString();
  }
  var forceFull = false; // « Les originaux » : morceaux entiers sur YouTube, pas les extraits, le temps d'un lancement
  var forceSort = null; // tri imposé par l'un des 5 mix (Montée, Voyage…), le temps d'un lancement
  function open(list, title, scope, album, voix, cue, start) {
    buildSheet();
    st.list = list;
    st.title = title;
    st.scope = scope;
    st.album = album || null;
    // Samples (INFRA, 21/11 : « ton morceau suit ») : le sample, puis ton morceau, dans le même lecteur,
    // avec le même moteur que le Mix (un enchaînement par sample). A cappella reste sample seul.
    st.sec = pref.sec;
    st.mix = pref.sec === "mix" || pref.sec === "samples";
    if (st.mix) st.list = list = chainOf(list, pref.sec === "samples");
    st.voix = voix == null ? secVoix() : voix;
    st.sort = forceSort || sortFor(pref.sec === "mix", scope);
    forceSort = null;
    st.full = forceFull;
    forceFull = false;
    // le son demandé (pochette du dessus de la pile, tuile du mur…) passe en tête de l'aléatoire
    reshuffle(
      start
        ? list.filter(function (c) {
            return c === start || (c.chain && c.chain.indexOf(start) >= 0);
          })[0] || null
        : null,
    );
    var sl = shownList(),
      first = start
        ? sl.filter(function (c) {
            return c === start || (c.chain && c.chain.indexOf(start) >= 0);
          })[0] || sl[0]
        : sl[0];
    if (!first && !st.voix && !st.mix) {
      st.voix = true; // album sans sample instrumental : on montre ses voix
      first = shownList()[0];
    }
    if (!first) return;
    if (st.mix) loadMixData(); // F1 : volume égal (fichier absent : rien ne change)
    ensureCtx(true); // dans le geste : indispensable sur iPhone
    // F3 : eng.lastEnd restait celui de la fermeture d'avant : le silence se compte depuis l'ouverture
    if (eng.ctx) eng.lastEnd = eng.ctx.currentTime;
    // M3 : ton morceau passe par le moteur (lecteur du lot) ; le lecteur du site n'est plus débloqué ni
    // joué pendant le Mix (B7 disparaît avec lui).
    sheet.hidden = false;
    // Lecture sur place (13/12) : le lecteur tourne, caché ; la ligne de la page montre la lecture.
    st.inline = inlineNext;
    inlineNext = false;
    st.bg = bgNext;
    bgNext = null;
    sheet.classList.toggle("sx-inline", st.inline);
    if (st.inline) sheet.setAttribute("aria-hidden", "true");
    else {
      sheet.removeAttribute("aria-hidden");
      document.documentElement.classList.add("smp-open");
    }
    requestAnimationFrame(function () {
      sheet.classList.add("on");
    });
    if (cue && !st.mix) {
      // rien ne joue : le premier son est prêt, la liste montre les morceaux de l'album
      st.cued = true;
      st.pos = st.list.indexOf(first);
      paint(true);
      paintNow();
    } else {
      setCause("open");
      play(first, true);
    }
    clearInterval(ticker);
    ticker = setInterval(function () {
      paintBar();
      paintInline();
    }, 250);
    clearInterval(eng.tick);
    eng.tick = setInterval(engTick, 100);
    track("samples_open", {
      mode: st.sec === "mix" ? "mix" : "samples",
      scope: scope,
      sort: st.sort,
      n: shown().length,
    });
    var panel = $(".sx-panel", sheet);
    if (panel && !st.inline) panel.focus({ preventScroll: true });
  }
  function close() {
    if (!sheet || sheet.hidden) return;
    var f = frame();
    if (f) f.removeAttribute("src");
    dropNext();
    stopDuo();
    muteFx(); // F1 (bug 9) : aucune queue d'écho ou de reverb gelée par la suspension
    engStop(0.25);
    evFlush(); // l'interface sait que la transition en cours s'arrête
    clockClear();
    clearInterval(ticker);
    clearInterval(eng.tick);
    setTimeout(function () {
      // lecteur fermé : l'horloge audio s'arrête (rouverte dans le prochain geste)
      if (eng.ctx && sheet && sheet.hidden && eng.ctx.state === "running")
        try {
          var sp = eng.ctx.suspend();
          if (sp && sp.catch) sp.catch(noop);
        } catch (_e) {}
    }, 600);
    msOff(); // F1 : écran verrouillé et casque repassent au lecteur du site
    st.ready = false;
    st.cued = false;
    st.pos = -1;
    sheet.classList.remove("on");
    // Audit 19/11 : il se fermait d'un coup ; on laisse le fondu de sortie se jouer (comme à l'ouverture).
    var closing = sheet;
    setTimeout(function () {
      if (!closing.classList.contains("on")) closing.hidden = true;
    }, 260);
    document.documentElement.classList.remove("smp-open");
    st.inline = false;
    setTimeout(paintInline, 0);
  }
  function trackPhase() {
    return st.mix && duo.phase === "track";
  }
  // plan : transition préparée par planOf() (instant sur l'horloge audio, durée, effet), pour un
  // enchaînement automatique ; sinon passage manuel (fondu SMPXF), saut ou premier son.
  function play(item, fresh, fadeIn, offset, plan) {
    var f = frame();
    if (!f || !item) return;
    st.cued = false;
    var useE = useEng(item),
      hadVoice = !!(eng.on && eng.cur && !eng.paused),
      prevItem = st.list[st.pos],
      snap = plan && MIXED[plan.kind] ? snapView() : null; // F2 : ce qu'on entend encore
    dropNext();
    stopDuo();
    if (fadeIn) {
      // ton morceau → sample suivant : passage programmé (durée et effet du Mix) ; ton morceau sort par
      // son gain dans le moteur, avec l'effet, iPhone compris (M3)
      plan = plan || planOf("out", prevItem, item);
      if (!useE) {
        // sample suivant sur YouTube : il monte par son volume pendant que le moteur s'éteint
        transition(
          { all: true },
          {
            yt: true,
            set: function (v) {
              setVideoVolume(v * 100);
            },
          },
          plan,
        );
        eng.on = false;
        eng.paused = false;
        eng.hold = null;
      }
    }
    st.pos = st.list.indexOf(item);
    if (snap) holdView(snap, plan.mid || plan.when + plan.dur / 2);
    var start = offset || 0,
      vid = item.y,
      endS = null;
    if (st.mix) {
      var loc = locate(item, offset || 0),
        sg = item.segs[loc.k];
      duo.phase = "sample";
      duo.item = item;
      duo.k = loc.k;
      duo.end = sg.s1;
      duo.armed = false;
      duo.segAt = Date.now();
      start = sg.s0 + loc.local;
      vid = sg.y;
      endS = endFor(item, loc.k);
    }
    yt.time = start;
    yt.dur = 0;
    yt.state = -1;
    if (useE) {
      // extrait audio : aucun lecteur YouTube chargé
      if (f.getAttribute("src")) f.removeAttribute("src");
      st.ready = false;
      var segs = segsOf(item),
        loc0 = locate({ segs: segs }, offset || 0),
        sg0 = segs[loc0.k],
        xf = plan ? plan.dur : !hadVoice ? 0 : offset ? 0.06 : SMPXF,
        from = sg0.s0 + loc0.local;
      if (plan && plan.sched && !offset) from = plan.sched.inFrom; // F5 : départ calé (vraie marge)
      else if (!offset && xf && !(plan && plan.exact)) from = Math.max(sg0.x[1], sg0.s0 - xf / 2); // marge de l'extrait
      yt.time = from;
      engStart(
        item,
        loc0.k,
        from,
        plan ||
          planOf(offset ? "seek" : hadVoice ? "skip" : "first", prevItem, item, {
            dur: xf,
            k: loc0.k,
          }),
      );
      paint(fresh);
      return;
    }
    if (!fadeIn) engStop(0.3);
    if (fresh || !st.ready) {
      st.ready = false;
      f.src = embed(vid, start, endS);
    } else if (st.mix) {
      setVideoVolume(fadeIn ? 0 : 100);
      send("loadVideoById", [
        { videoId: vid, startSeconds: start, endSeconds: endS },
      ]);
    } else if (offset)
      send("loadVideoById", [{ videoId: item.y, startSeconds: start }]);
    else send("loadVideoById", [item.y]);
    paint(fresh);
  }
  function step(d) {
    setCause(d > 0 ? "skip" : "prev");
    var list = shownList();
    var cur = list.indexOf(st.list[st.pos]);
    var next = list[cur + d];
    if (!next && d > 0) return; // fin de la playlist
    if (next) play(next);
  }
  // Précédent : revient au début du son en cours s'il a joué plus de 3 s, sinon son précédent.
  function prev() {
    setCause("prev");
    var b = barState();
    if (b && b.t > 3) return seekTo(0);
    step(-1);
  }

  // ---------- Écran calé sur l'oreille (F2, 28/11/2026) ----------
  // Un passage automatique est armé look() s à l'avance (1,2 s ; 4,5 s page cachée) : le moteur passe
  // tout de suite au son suivant, mais l'écran (page, titre, pochettes, barre, Media Session) garde ce
  // qu'on entend jusqu'au milieu du passage (instant où le nouveau son domine). view : l'état montré
  // pendant ce délai ; inView(fn) fait le rendu sur cet état, puis remet l'état du moteur.
  var view = null;
  function snapView() {
    if (st.pos < 0 || !eng.cur || eng.paused || !st.list[st.pos]) return null;
    return { pos: st.pos, item: st.list[st.pos], phase: duo.phase, k: duo.k, from: duo.from, v: eng.cur };
  }
  function holdView(snap, until) {
    dropView(true);
    if (!snap || !eng.ctx || !(until > eng.ctx.currentTime + 0.15) || !sheet || sheet.hidden) return;
    snap.until = until;
    view = snap;
    clockAt(
      until,
      function () {
        if (view === snap) dropView();
      },
      "view",
    );
  }
  // quiet : sans repeindre (le rendu suit) ; sinon l'écran rejoint l'oreille tout de suite
  function dropView(quiet) {
    var had = !!view;
    view = null;
    clockClear("view");
    if (had && !quiet && sheet && !sheet.hidden && st.list[st.pos]) {
      paint(false);
      msSync(true);
    }
  }
  function viewOn() {
    if (!view) return false;
    var c = eng.ctx;
    if (!c || c.currentTime >= view.until || !sheet || sheet.hidden || st.list[view.pos] !== view.item) {
      // l'heure est passée avant la tâche d'horloge : sans ce rendu, l'écran gardait l'ancien son
      // jusqu'au passage suivant (02/12)
      var late = c && c.currentTime >= view.until && sheet && !sheet.hidden;
      view = null;
      clockClear("view");
      if (late)
        setTimeout(function () {
          if (!view && sheet && !sheet.hidden && st.list[st.pos]) {
            paint(false);
            msSync(true);
          }
        }, 0);
      return false;
    }
    return true;
  }
  function inView(fn) {
    if (!viewOn()) return fn();
    var w = view,
      sv = [st.pos, duo.phase, duo.k, duo.from, eng.cur, yt.time, st.ended];
    st.pos = w.pos;
    duo.phase = w.phase;
    duo.k = w.k;
    duo.from = w.from;
    eng.cur = w.v;
    st.ended = false;
    if (w.v && !w.v.track) yt.time = ytNow(w.v);
    try {
      return fn();
    } finally {
      st.pos = sv[0];
      duo.phase = sv[1];
      duo.k = sv[2];
      duo.from = sv[3];
      eng.cur = sv[4];
      yt.time = sv[5];
      st.ended = sv[6];
    }
  }
  function paint(top) {
    return inView(function () {
      return paintRaw(top);
    });
  }
  function paintRaw(top) {
    if (!sheet) return;
    var cur = st.list[st.pos];
    if (!cur) return;
    $("[data-smp-kicker]", sheet).textContent =
      (st.sec === "mix" ? "Mix · " : "Samples · ") + st.title;
    $("[data-smp-sortl]", sheet).innerHTML = sortBtns(st.sort, "here", "bpm");
    $("[data-smp-sortr]", sheet).innerHTML = sortBtns(
      st.sort,
      "here",
      "shuffle",
    );
    // barre : un segment (Samples) ou deux (Mix : sample | morceau)
    // barre : Samples = un morceau ; Mix = chaque partie du (des) sample(s), puis ton morceau
    var segsM = cur.segs || [{ s0: cur.s0, s1: cur.s1, ci: 0, from: 0 }],
      chain = cur.chain || [cur];
    $("[data-smp-trk]", sheet).innerHTML = st.mix
      ? segsM
          .map(function (sg) {
            return (
              '<div class="sx-seg s" style="flex:' +
              (sg.s1 - sg.s0) +
              '"><i></i></div>'
            );
          })
          .join("") +
        '<div class="sx-seg" style="flex:' +
        TRACK +
        '"><i></i></div>'
      : '<div class="sx-seg s" style="flex:1"><i></i></div>';
    // légende : un bouton par sample (début de ce sample), puis ton morceau
    $("[data-smp-leg]", sheet).innerHTML = st.mix
      ? chain
          .map(function (c, ci) {
            var mine = segsM.filter(function (sg) {
                return sg.ci === ci;
              }),
              len = mine.reduce(function (a, sg) {
                return a + sg.s1 - sg.s0;
              }, 0);
            return (
              '<button type="button" class="s" data-smp-jump="s' +
              ci +
              '" title="Revenir au début de ce sample" style="flex:' +
              len +
              '" dir="auto">' +
              // titre du sample, pas le mot « Sample » (INFRA, 28/11) : « For Penny | ANDREÏ MARKOV »
              esc(c.t || "Sample") +
              "</button>"
            );
          })
          .join("") +
        '<button type="button" data-smp-jump="1" title="Aller à ton morceau" style="flex:' +
        TRACK +
        '" dir="auto">' +
        (st.sec === "samples"
          ? "Puis <b>" + esc(cur.track) + "</b>, qui le reprend " + entre(cur.at)
          : esc(cur.track)) +
        "</button>"
      : infoHtml(cur);
    var list = shownList(),
      html = "",
      group = null,
      grouped = st.scope === "album" && st.sort === "album" && !st.mix;
    // Mix (INFRA, 02/12) : « À suivre » est une vraie file — elle commence au son d'après, jamais aux
    // premiers de la liste ni aux déjà joués. (Samples simple : la liste entière reste, on y navigue.)
    var queue = st.mix ? list.slice(list.indexOf(cur) + 1) : list;
    if (st.mix && !queue.length)
      html = '<li class="smp-end" aria-hidden="true">Fin de la liste</li>';
    queue.forEach(function (i) {
      var idx = st.list.indexOf(i);
      if (grouped && i.track !== group) {
        group = i.track;
        html +=
          '<li class="smp-grp" aria-hidden="true">' +
          (i.n ? i.n + ". " : "") +
          esc(i.track) +
          "</li>";
      }
      // Samples (29/11) : la vraie pochette du sample, l'artiste et l'année, puis « dans TON MORCEAU »
      var rq = st.mix && st.sec !== "mix";
      var sub = rq
        ? [who(i), "dans " + i.track]
        : st.mix
        ? [st.scope === "album" ? "" : i.album, transfo(i)]
        : [
            st.scope === "album" ? who(i) : i.a,
            st.scope === "album" ? "" : "samplé dans " + i.track,
          ];
      html +=
        '<li><button type="button" class="smp-row' +
        (idx === st.pos ? " on" : "") +
        (rq ? " rq" : "") +
        '" data-smp-i="' +
        idx +
        '"' +
        (idx === st.pos ? ' aria-current="true"' : "") +
        '><img src="' +
        (st.mix && !rq
          ? esc(assetUrl(i.cover))
          : i.c
            ? esc(assetUrl("assets/samples/" + i.y + ".webp"))
            : "https://i.ytimg.com/vi/" + esc(i.y) + "/mqdefault.jpg") +
        '" alt="" loading="lazy" decoding="async"><span><b dir="auto">' +
        esc(i.t) +
        (st.mix && !rq ? ARROW + esc(i.track) : "") +
        // A6 (audit 27/11) : chaque morceau de texte isolé, un album arabe n'inverse plus la ligne
        "</b><small>" +
        sub
          .filter(Boolean)
          .map(function (x) {
            return "<bdi>" + esc(x) + "</bdi>";
          })
          .join(" · ") +
        "</small></span>" +
        '<span class="sx-rb" title="BPM">' +
        (bpmOf(i) || "") +
        (rq && bpmOf(i) ? "<small>BPM</small>" : "") +
        "</span>" +
        (st.mix ? "<em>" + mmss((i.S || i.s1 - i.s0) + TRACK) + "</em>" : "") +
        "</button></li>";
    });
    $("[data-smp-list]", sheet).innerHTML = html;
    var from = Math.max(0, list.indexOf(cur));
    $("[data-smp-yt]", sheet).href = st.mix
      ? "https://www.youtube.com/watch?v=" +
        encodeURIComponent(segsM[0].y || cur.y) +
        "&t=" +
        Math.floor(segsM[0].s0) +
        "s"
      : "https://www.youtube.com/watch_videos?video_ids=" +
        list
          .slice(from, from + 50)
          .map(function (i) {
            return i.y;
          })
          .join(",");
    paintNow();
    var scroller = $(".sx-panel", sheet),
      on = $(".smp-row.on", sheet),
      qbox = $(".sx-queue", sheet),
      moved = paintRaw.last !== cur;
    paintRaw.last = cur;
    if (top) {
      scroller.scrollTop = 0;
      if (qbox) qbox.scrollTop = 0;
    } else if (st.mix) {
      // la file repart du haut à chaque nouveau son ; la page, elle, ne bouge pas (le lecteur reste en place)
      if (moved && qbox) qbox.scrollTop = 0;
    } else if (on && typeof on.scrollIntoView === "function")
      on.scrollIntoView({ block: "nearest" });
  }
  // En haut : ce qu'on entend (le sample, puis ton morceau).
  // Samples / Acapella (INFRA, 19/11) : quel passage de l'original a été samplé, où il entre dans ton morceau,
  // et un bouton pour y aller.
  function infoHtml(cur) {
    if (!cur) return "";
    var parts = (cur.p && cur.p.length ? cur.p : [[cur.s0, cur.s1]]).filter(
      function (q) {
        return isFinite(q[0]) && isFinite(q[1]) && q[1] > q[0];
      },
    );
    var pas = parts.length
      ? (parts.length > 1 ? "Passages " : "Passage ") +
        parts
          .map(function (q) {
            return mmss(q[0]) + " → " + mmss(q[1]);
          })
          .join(" · ") +
        " de l’original"
      : "";
    var go = cur.src
      ? '<button type="button" class="sx-go" data-smp-goto title="Écouter ton morceau à cet endroit" dir="auto">' +
        (isFinite(cur.at) ? "Entre à " + mmss(cur.at) + " dans " : "Aller à ") +
        "<b>" +
        esc(cur.track) +
        "</b> ›</button>"
      : "";
    return (
      '<div class="sx-info">' +
      (pas ? '<span class="sx-pas">' + pas + "</span>" : "") +
      go +
      "</div>"
    );
  }
  // « Aller au morceau » : ferme le lecteur de samples et lance ton morceau à l'entrée du sample.
  function goToTrack(cur) {
    var lib = window.InfraLibraryPlayback;
    if (!cur || !cur.src || !lib || typeof lib.playPaths !== "function") return;
    var at = isFinite(cur.at) ? Math.max(0, cur.at) : 0;
    track("samples_goto", { at: Math.round(at) });
    close();
    var seek = function () {
      var el = audioEl();
      if (el && at && Math.abs(el.currentTime - at) > 0.4)
        try {
          el.currentTime = at;
        } catch (_e) {}
    };
    if (at) onNextPlaying(audioEl(), seek);
    if (!lib.playPaths([cur.src], 0)) dropPlaying();
  }
  // Rapport terrain 20/11 (§ 3a, bugs 1-2) : un seul écouteur « playing » en attente à la fois. Le précédent
  // est retiré, et il expire s'il ne vient jamais (sinon il recalait plus tard un autre morceau).
  var waitPlaying = null;
  function onNextPlaying(a, fn) {
    dropPlaying();
    if (!a) return;
    var h = function () {
      dropPlaying();
      fn();
    };
    waitPlaying = { a: a, h: h, t: setTimeout(dropPlaying, 20000) };
    a.addEventListener("playing", h);
  }
  function dropPlaying() {
    var w = waitPlaying;
    if (!w) return;
    waitPlaying = null;
    clearTimeout(w.t);
    w.a.removeEventListener("playing", w.h);
  }
  function paintNow() {
    return inView(paintNowRaw);
  }
  function paintNowRaw() {
    var cur = st.list[st.pos];
    if (!sheet || !cur) return;
    var inTrack = trackPhase(),
      smp = curSample() || cur;
    $("[data-smp-t]", sheet).textContent = inTrack ? cur.track : smp.t;
    var tag = $("[data-smp-tag]", sheet),
      rech = st.sec !== "mix"; // mode recherche (Samples) : on explique ; le Mix validé ne change pas
    // F2 : fin de la liste dite à l'écran ; la toucher rejoue depuis le début
    tag.innerHTML = st.ended
      ? '<button type="button" class="sx-yr sx-end" data-smp-replay>' +
        (st.mix && st.sec === "mix" ? "Fin du Mix" : "Fin de la liste") +
        " · rejouer</button>"
      : inTrack
      ? rech
        ? "Ton morceau"
        : ""
      : (rech ? "L’original" + (smp.an ? " ·" : "") : "Sample") +
        (smp.an
          ? ' <span class="sx-yr" role="button" tabindex="0" data-smp-year="' +
            esc(smp.an) +
            '">' +
            esc(smp.an) +
            "</span>"
          : "");
    // Deux pochettes, toujours (INFRA, 27/11, U3) : en grand ce qu'on entend, en petit l'autre. Au passage
    // sample → morceau, elles échangent leur place (le sample devient la petite, flèche retournée ; la
    // toucher fait réécouter le sample), puis l'inverse au sample suivant. Même hauteur : plus de saut (A4).
    var nx = $(".sx-next", sheet),
      main = $(".sx-main", sheet),
      wasBack = nx.classList.contains("back");
    nx.hidden = !st.mix;
    main.classList.toggle("has-next", !nx.hidden);
    if (!nx.hidden) {
      var nc = $("[data-smp-nextcov]", sheet),
        ns = inTrack ? smpCover(smp, cur) : assetUrl(cur.cover);
      if (nc.getAttribute("src") !== ns) nc.setAttribute("src", ns);
      nx.classList.toggle("back", inTrack);
      nx.setAttribute("data-smp-jump", inTrack ? "s" + (cur.segs && cur.segs[duo.k || 0] ? cur.segs[duo.k || 0].ci : 0) : "1");
      var nl = inTrack ? "Réécouter le sample · " + smp.t : "Puis " + cur.track;
      nx.setAttribute("aria-label", nl);
      nx.title = nl;
      main.classList.toggle("sx-tp", inTrack);
      var lk = $(".sx-link", sheet);
      lk.setAttribute("data-smp-jump", nx.getAttribute("data-smp-jump"));
      lk.setAttribute("aria-label", inTrack ? "Revenir au sample" : "Passer à ton morceau");
      lk.title = lk.getAttribute("aria-label");
      var hs = howShort(smp.track ? smp : Object.assign({}, smp, { track: cur.track }));
      $("[data-smp-linkfx]", sheet).innerHTML = esc(hs).replace(/ · /g, "<br>");
      var cs = $("[data-smp-caps]", sheet),
        ct = $("[data-smp-capt]", sheet),
        sgc = cur.segs && cur.segs[duo.k || 0] ? cur.segs[duo.k || 0].ci : 0;
      cs.children[0].textContent = inTrack ? "Le sample · avant" : "Le sample";
      cs.children[1].textContent = smp.t || "";
      cs.children[2].textContent = who(smp);
      cs.children[3].setAttribute("data-smp-jump", "s" + sgc);
      cs.children[3].hidden = !isFinite(smp.s0);
      cs.children[3].lastChild.textContent = isFinite(smp.s0) ? mmss(smp.s0) : "";
      ct.children[0].textContent = inTrack ? "Maintenant" : "Ensuite"; // INFRA 14/12 : pas « ton morceau », une phrase courte
      ct.children[1].textContent = cur.track || "";
      ct.children[2].textContent = ["INFRA.", cur.album].filter(Boolean).join(" · ");
      ct.children[3].lastChild.textContent = mmss(isFinite(smp.at) ? Math.max(0, smp.at) : isFinite(cur.at) ? Math.max(0, cur.at) : 0);
      if (wasBack !== inTrack && sheet.classList.contains("on")) {
        main.classList.remove("sx-swap");
        void main.offsetWidth; // relance l'animation d'échange
        main.classList.add("sx-swap");
      }
    }
    // BPM de ce qu'on entend (INFRA, 28/11) : le sample original (ex. The Ballad 87), puis ton morceau
    // (ARROSE 97) au passage, et retour au sample. Tempo du sample inconnu ou égal à 2 près : celui du morceau.
    var bpmBox = $("[data-smp-bpm]", sheet),
      bv = inTrack ? bpmOf(cur) : smpBpm(smp) || bpmOf(cur);
    bpmBox.hidden = !bv;
    bpmBox.firstChild.textContent = bv || "";
    bpmBox.title = inTrack ? "Tempo de " + cur.track : "Tempo du sample";
    // Spotify et Apple Music : recherche du sample entendu
    var q = encodeURIComponent([smp.a, smp.t].filter(Boolean).join(" "));
    $("[data-smp-sp]", sheet).href = "https://open.spotify.com/search/" + q;
    $("[data-smp-am]", sheet).href = "https://music.apple.com/search?term=" + q;
    $("[data-smp-a]", sheet).textContent = inTrack
      ? ["INFRA", cur.album, rech ? "" : transfo(smp)].filter(Boolean).join(" · ")
      : [
          who(smp) + (smp.v ? (who(smp) ? " · " : "") + "voix" : ""),
          // en Samples, « Puis TON MORCEAU, qui le reprend à 0:10 » le dit déjà sous la barre
          st.sec === "samples" && st.mix ? "" : "samplé dans " + cur.track,
        ]
          .filter(Boolean)
          .join(" · ");
    // Extrait audio : pas de vidéo, la pochette du sample à sa place (celle de l'album pour ton morceau).
    var cov = $("[data-smp-cov]", sheet),
      covSrc = inTrack || !(eng.on || st.cued) ? assetUrl(cur.cover) : smpCover(smp, cur);
    if (cov.getAttribute("src") !== covSrc) cov.setAttribute("src", covSrc);
    cov.classList.toggle("on", inTrack || eng.on || st.cued);
    $(".sx-vid", sheet).hidden = eng.on || st.cued;
    // même asset que le grand lecteur : la pochette de l'album (sample comme morceau)
    $("[data-smp-bg]", sheet).style.backgroundImage =
      'url("' + assetUrl(cur.cover) + '")';
    var leg = $("[data-smp-leg]", sheet).children,
      sgNow = cur.segs ? cur.segs[duo.k || 0] : null,
      ciNow = sgNow ? sgNow.ci : 0;
    for (var li = 0; li < leg.length; li++)
      leg[li].classList.toggle(
        "on",
        li === leg.length - 1 ? inTrack : !inTrack && li === ciNow,
      );
    var ncap = $("[data-smp-ncap]", sheet);
    ncap.textContent = rech && st.mix ? (inTrack ? "L’original" : "Ton morceau") : "";
    ncap.hidden = !ncap.textContent;
    paintHow(cur, smp, inTrack, sgNow);
    paintBar();
  }
  // « Comment c'est fait » du sample entendu (ou du dernier entendu, pendant ton morceau)
  function paintHow(cur, smp, inTrack, sgNow) {
    var box = $("[data-smp-how]", sheet);
    box.hidden = st.sec === "mix" || st.ended;
    if (box.hidden) return;
    var k = -1;
    if (!inTrack) {
      if (cur.segs && sgNow) {
        var mine = cur.segs.filter(function (sg) {
          return sg.ci === sgNow.ci;
        });
        k = Math.max(0, mine.indexOf(sgNow));
      } else if (eng.cur && eng.cur.item === cur && isFinite(eng.cur.k)) k = eng.cur.k;
      else k = 0;
    }
    var key = smp.y + ":" + k + ":" + (smp.track || cur.track);
    if (box._k === key) return;
    box._k = key;
    var it = smp.track ? smp : Object.assign({}, smp, { track: cur.track, at: cur.at, go: cur.go });
    $("[data-smp-howb]", sheet).innerHTML = howRows(it, k);
    $("[data-smp-howsum]", sheet).textContent = howShort(it);
    box.classList.toggle("open", howOpen);
    $("[data-smp-howf]", sheet).setAttribute("aria-expanded", howOpen ? "true" : "false");
  }
  function audioEl() {
    return (
      document.getElementById("infraGlobalAudio") ||
      document.querySelector("audio")
    );
  }
  // Position dans la barre : t (secondes depuis le début du sample) sur T (durée totale).
  function barState() {
    return inView(barStateRaw);
  }
  function barStateRaw() {
    var cur = st.list[st.pos];
    if (!cur) return null;
    if (!st.mix && eng.on) {
      var xs = segsOf(cur),
        XT = segsLen(xs),
        v = eng.cur,
        h = eng.hold,
        xk = -1,
        xt = 0;
      if (st.ended) return { S: 0, T: XT, t: XT }; // M7 : fin de la liste, barre pleine
      if (v && v.item === cur) {
        xk = v.k;
        xt = ytNow(v);
      } else if (h && h.item === cur) {
        xk = h.k;
        xt = h.t;
      }
      if (xk < 0) return { S: 0, T: XT, t: 0 };
      var xg = xs[xk];
      return {
        S: 0,
        T: XT,
        t: clamp(xg.from + clamp(xt - xg.s0, 0, xg.s1 - xg.s0), 0, XT),
      };
    }
    if (!st.mix)
      return {
        S: 0,
        T: yt.dur || 0,
        t: yt.dur ? clamp(yt.time, 0, yt.dur) : 0,
      };
    var S = cur.S || Math.max(1, cur.s1 - cur.s0),
      t;
    if (duo.phase === "end") t = S + TRACK;
    else if (trackPhase()) {
      // ton morceau (M3) : position de sa voix dans le moteur (ou de la pause)
      var tv = eng.cur || (duo.ending ? duo.endV : null),
        pos =
          tv && tv.track
            ? ytNow(tv)
            : eng.hold && eng.hold.k < 0
              ? eng.hold.t
              : duo.from;
      t = S + clamp(pos - duo.from, 0, TRACK);
    } else {
      var sg = cur.segs
        ? cur.segs[duo.k || 0]
        : { s0: cur.s0, s1: cur.s1, from: 0 };
      t = clamp(sg.from + clamp(yt.time - sg.s0, 0, sg.s1 - sg.s0), 0, S);
    }
    return { S: S, T: S + TRACK, t: t };
  }
  function isPlaying() {
    if (st.ended) return false;
    if (eng.on || trackPhase())
      return !eng.paused && (!!eng.cur || !!eng.loading || !!duo.inWait || !!duo.ending);
    return yt.state === 1 || yt.state === 3;
  }
  function paintBar() {
    return inView(paintBarRaw);
  }
  function paintBarRaw() {
    if (!sheet || sheet.hidden) return;
    var b = barState();
    if (!b) return;
    var t = st.drag != null ? st.drag : b.t;
    var segs = sheet.querySelectorAll(".sx-seg i"),
      trk = $("[data-smp-trk]", sheet),
      w = trk.clientWidth,
      x = 0;
    var L = st.mix ? barLens() : null;
    if (L && segs.length === L.length) {
      var acc = 0;
      L.forEach(function (len, k) {
        segs[k].style.width =
          (clamp((t - acc) / len, 0, 1) * 100).toFixed(2) + "%";
        acc += len;
      });
      x = tToX(L, t, w);
    } else if (segs.length) {
      segs[0].style.width = b.T ? ((t / b.T) * 100).toFixed(2) + "%" : "0";
      x = b.T ? (w * t) / b.T : 0;
    }
    $("[data-smp-knob]", sheet).style.transform =
      "translateX(" + x.toFixed(1) + "px)";
    $("[data-smp-t0]", sheet).textContent = mmss(t);
    $("[data-smp-t1]", sheet).textContent = b.T ? "−" + mmss(b.T - t) : "";
    var bar = $("[data-smp-bar]", sheet);
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(Math.round(b.T)));
    bar.setAttribute("aria-valuenow", String(Math.round(t)));
    var pp = $("[data-smp-pp]", sheet),
      on = isPlaying();
    if (pp.getAttribute("data-on") !== String(on)) {
      pp.setAttribute("data-on", String(on));
      pp.innerHTML = on ? PAUSE : PLAY;
      pp.setAttribute("aria-label", on ? "Pause" : "Lecture");
    }
    msSync(false);
  }
  // Mix : longueurs des morceaux de barre (parties du sample, puis ton morceau), 3 px entre eux.
  function barLens() {
    var cur = st.list[st.pos];
    if (!cur) return [TRACK];
    var L = (cur.segs || [{ s0: cur.s0, s1: cur.s1 }]).map(function (sg) {
      return Math.max(0.1, sg.s1 - sg.s0);
    });
    L.push(TRACK);
    return L;
  }
  function tToX(L, t, w) {
    var T = L.reduce(function (a, b) {
        return a + b;
      }, 0),
      avail = w - 3 * (L.length - 1),
      x = 0,
      acc = 0;
    for (var k = 0; k < L.length; k++) {
      var wk = (avail * L[k]) / T;
      if (t <= acc + L[k] || k === L.length - 1)
        return x + wk * clamp((t - acc) / L[k], 0, 1);
      x += wk + 3;
      acc += L[k];
    }
    return x;
  }
  function xToT(L, x, w) {
    var T = L.reduce(function (a, b) {
        return a + b;
      }, 0),
      avail = w - 3 * (L.length - 1),
      pos = 0,
      acc = 0;
    for (var k = 0; k < L.length; k++) {
      var wk = (avail * L[k]) / T;
      if (x <= pos + wk || k === L.length - 1)
        return acc + L[k] * clamp((x - pos) / wk, 0, 1);
      pos += wk + 3;
      acc += L[k];
      if (x < pos) return acc; // dans l'espace entre deux morceaux : début du suivant
    }
    return acc;
  }
  // Barre : toucher ou glisser n'importe où.
  function bindBar(bar) {
    function at(e) {
      var b = barState();
      if (!b || !b.T) return null;
      var r = $("[data-smp-trk]", sheet).getBoundingClientRect(),
        x = clamp(e.clientX - r.left, 0, r.width);
      if (!st.mix) return (x / r.width) * b.T;
      return xToT(barLens(), x, r.width);
    }
    bar.addEventListener("pointerdown", function (e) {
      if (view) dropView();
      var t = at(e);
      if (t == null) return;
      st.drag = t;
      try {
        bar.setPointerCapture(e.pointerId);
      } catch (_e) {}
      paintBar();
    });
    bar.addEventListener("pointermove", function (e) {
      if (st.drag == null) return;
      var t = at(e);
      if (t != null) st.drag = t;
      paintBar();
    });
    function end() {
      if (st.drag == null) return;
      var t = st.drag;
      st.drag = null;
      setCause("seek");
      seekTo(t);
      // F3 : rafales de glissers (3-4 en 6 s) : un seul événement par 2 s (le passage « seek » reste noté)
      if (Date.now() - (st.seekLogAt || 0) > 2000) {
        st.seekLogAt = Date.now();
        track("samples_seek", { mode: st.mix ? "mix" : "samples" });
      }
    }
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", function () {
      st.drag = null;
      paintBar();
    });
    bar.addEventListener("keydown", function (e) {
      if (view) dropView();
      var b = barState();
      if (!b || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      e.preventDefault();
      e.stopPropagation();
      setCause("seek");
      seekTo(clamp(b.t + (e.key === "ArrowRight" ? 5 : -5), 0, b.T));
    });
  }
  function seekTo(t) {
    var cur = st.list[st.pos];
    if (!cur) return;
    if (!st.mix && eng.on) {
      engSeek(cur, t);
      return paintBar();
    }
    if (!st.mix) {
      if (yt.dur) {
        send("seekTo", [t, true]);
        yt.time = t;
      }
      return paintBar();
    }
    dropNext();
    var S = cur.S || Math.max(1, cur.s1 - cur.s0);
    if (t < S) {
      var loc = locate(cur, t);
      if (duo.phase === "sample" && loc.k === (duo.k || 0) && eng.on && !duo.inArmed) {
        engSeek(cur, t);
        duo.armed = false;
      } else if (duo.phase === "sample" && loc.k === (duo.k || 0) && !eng.on) {
        var sg = cur.segs ? cur.segs[loc.k] : { s0: cur.s0 };
        send("seekTo", [sg.s0 + loc.local, true]);
        yt.time = sg.s0 + loc.local;
        duo.armed = false;
      } else if (trackPhase()) jumpToSample(cur, t); // F5 : retour au sample en 0,3 s, comme l'aller
      else play(cur, false, false, t); // retour dans le sample : ton morceau sort, le sample reprend
    } else {
      var off = clamp(t - S, 0, TRACK - 1);
      if (trackPhase()) seekTrack(cur, duo.from + off);
      else jumpToTrack(cur, entryOf(cur) + off); // saut direct dans ton morceau
    }
    paintBar();
  }
  function toggle() {
    setCause("resume");
    if (st.cued) return play(st.list[st.pos], true);
    if (st.ended) {
      // M7 : fin de la liste : lecture repart du début
      st.ended = false;
      duo.phase = "";
      var first = shownList()[0];
      if (first) play(first);
    } else if (duo.ending) {
      // bug 17 : pause pendant le fondu de fin : le Mix finit là (avant : le dernier son repartait du début)
      evFlush();
      muteFx();
      engHush(0.08);
      clockClear("duo");
      duo.ending = false;
      duo.endV = null;
      duo.phase = "end";
      st.ended = true;
      eng.paused = true;
      eng.hold = null;
      paintNow();
    } else if (eng.on || trackPhase()) {
      if (isPlaying()) engPause();
      else engResume();
    } else if (isPlaying()) {
      send("pauseVideo");
    } else send("playVideo");
    track("samples_toggle", { mode: st.mix ? "mix" : "samples" });
    setTimeout(paintBar, 120);
  }
  function setSortHere(v) {
    var cur = st.list[st.pos];
    st.sort = v;
    setSort(st.sec === "mix", st.scope, v);
    if (v === "shuffle") reshuffle(cur);
    paint(false);
    track("samples_sort", {
      sort: v,
      scope: st.scope,
      mode: st.mix ? "mix" : "samples",
    });
  }

  // Messages du lecteur YouTube : prêt, position, fin d'un sample, sample indisponible.
  window.addEventListener("message", function (e) {
    if (!sheet || sheet.hidden || e.origin !== ORIGIN) return;
    var nf = nextFrame();
    if (nf && nf.getAttribute("src") && e.source === nf.contentWindow) {
      if (nx.loaded) nx.ready = true; // le lecteur caché (nouvelle vidéo) répond : prêt pour le fondu
      return;
    }
    var f = frame();
    if (!f || e.source !== f.contentWindow) return;
    var m;
    try {
      m = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
    } catch (_e) {
      return;
    }
    if (!m || !m.event) return;
    if (m.event === "onReady" || m.event === "initialDelivery") st.ready = true;
    var state;
    if (m.info && typeof m.info === "object") {
      // YouTube n'envoie pas toujours « en lecture » (vu en ligne le 14/12 : seulement le temps qui avance) ;
      // un temps qui avance alors qu'on ne l'a ni mis en pause ni vu finir = en lecture
      if (
        isFinite(m.info.currentTime) &&
        m.info.playerState == null &&
        Number(m.info.currentTime) > (yt.time || 0) + 0.05 &&
        yt.state !== 0 &&
        yt.state !== 2 &&
        yt.state !== 1
      )
        state = 1;
      if (isFinite(m.info.currentTime)) yt.time = Number(m.info.currentTime);
      if (isFinite(m.info.duration) && m.info.duration > 0)
        yt.dur = Number(m.info.duration);
      if (m.info.playerState != null) state = m.info.playerState;
    } else if (m.event === "onStateChange") state = m.info;
    if (state != null && isFinite(state)) yt.state = Number(state);
    var inTrack = trackPhase();
    if (state === 1 && !inTrack) pauseMusic();
    var settling = Date.now() - (duo.segAt || 0) < 1200;
    if (st.mix && duo.phase === "sample" && !isLastSeg()) {
      // fin d'une partie : partie suivante (minuterie précise, ou fin de vidéo)
      var tp = yt.time,
        kk = duo.k;
      if (!settling && isFinite(tp) && canFade() && duo.end - tp < SEGPRE)
        prepNext();
      if (!settling && isFinite(tp) && !duo.armed && duo.end - tp < 1.5) {
        duo.armed = true;
        // fondu : il commence SEGXF s avant la fin de la partie, pour finir pile à sa fin
        clockAt(
          now() + Math.max(0, duo.end - tp - (canSwapNext() ? SEGXF : 0)),
          function () {
            if (duo.k === kk) nextSeg();
          },
        );
      }
      if (!settling && (state === 0 || state === 2) && tp >= duo.end - 0.6)
        nextSeg();
    } else if (st.mix && duo.phase === "sample" && !settling) {
      // dernière partie d'un sample YouTube : ton morceau se prépare, puis entre à la fin
      var tm = yt.time;
      if (isFinite(tm) && tm < duo.end - XF && duo.end - XF - tm < PRELEAD)
        prepTrack(now() + (duo.end - XF - tm));
      if (isFinite(tm) && tm >= duo.end - XF) mixIn(now());
      else if (state === 0 || (state === 2 && tm >= duo.end - 0.6)) mixIn(now());
    } else if (!st.mix && state === 0) (st.bg ? bgEnd("end") : step(1));
    if (m.event === "onError") {
      track("samples_unavailable", {});
      if (st.bg) bgEnd("error");
      else if (!inTrack) step(1);
    }
  });
  function listen() {
    var f = frame();
    if (!f || !f.contentWindow) return;
    try {
      f.contentWindow.postMessage(
        JSON.stringify({
          event: "listening",
          id: "infra-samples",
          channel: "widget",
        }),
        ORIGIN,
      );
    } catch (_e) {}
  }
  document.addEventListener(
    "load",
    function (e) {
      if (
        e.target &&
        e.target === nextFrame() &&
        e.target.getAttribute("src")
      ) {
        var nf = e.target;
        nx.loaded = true;
        [0, 400, 1500].forEach(function (ms) {
          setTimeout(function () {
            listenTo(nf);
          }, ms);
        });
      }
      if (e.target && e.target === frame()) {
        listen();
        setTimeout(listen, 400);
        setTimeout(listen, 1500);
      }
    },
    true,
  );
  // M2 (B4, B7) : instant de notre dernier geste sur le lecteur du site ; ses « play » / « pause » qui
  // suivent sont les nôtres, les autres viennent de l'extérieur (casque, écran verrouillé, centre de contrôle).
  var siteOwn = 0;
  function ownSite() {
    siteOwn = Date.now();
  }
  function siteOwned() {
    return Date.now() - siteOwn < 1500;
  }
  function pauseMusic() {
    // le bouton du lecteur est une bascule : ne l'appuyer que si la musique joue vraiment (sinon il la relance)
    var el = audioEl();
    if (el && el.paused) return;
    ownSite();
    var toggleBtn = $(".global-transport.is-playing [data-transport-toggle]");
    if (toggleBtn && typeof toggleBtn.click === "function") toggleBtn.click();
  }

  // La musique du site repart pendant les Samples ou le Mix (son bouton, l'écran verrouillé, le casque) :
  // le sample ou ton morceau se met en pause, un seul son à la fois. Nos propres gestes ne comptent pas.
  document.addEventListener(
    "play",
    function (e) {
      if (
        !e.target ||
        e.target.tagName !== "AUDIO" ||
        !sheet ||
        sheet.hidden ||
        siteOwned()
      )
        return;
      if (eng.on || trackPhase()) {
        if (eng.cur || eng.loading || duo.inWait) {
          engPause();
          track("samples_lock", { cause: "site_play", ctx: ctxState() });
        }
      } else send("pauseVideo");
    },
    true,
  );

  // ---------- Mix : sample → ton morceau → sample suivant (M3, 27/11/2026) ----------
  // Ton morceau n'est plus joué par le lecteur du site (volume bloqué sur iPhone, lancé 3 s avant depuis
  // le début du fichier : trou ou coupe, « des fois ça bug ») mais par le moteur des samples, comme une
  // voix de plus :
  // - sa minute (entrée − 4 s → entrée + 64 s) est un extrait préparé sur R2 (champ tx de samples.json),
  //   téléchargé et décodé pendant le sample : départ à l'échantillon près ;
  // - sans extrait (ou s'il échoue) : le fichier R2 du morceau, lu en flux par un lecteur du lot (branché
  //   dans Web Audio), lancé muet PRELEAD s avant son entrée et recalé 2 s avant ;
  // - mêmes fondus et effets que les samples, iPhone compris ; une seule horloge, une seule transition().
  // Le lecteur du site reste en pause pendant tout le Mix (sa file, son volume et son préchargement ne sont
  // plus touchés).
  var PRELEAD = 10, // ton morceau se prépare au plus tôt 10 s avant son entrée
    TRACK_WAIT = 8, // s : attente maximale de ton morceau à l'entrée (réseau), puis repli ou suivant
    TBASE = "https://infra180-api.pages.dev/audio/";
  function ctxState() {
    return eng.ctx ? eng.ctx.state : "none";
  }
  // Où ton morceau entre : la seconde où le sample y apparaît (ou, si l'entrée est en fondu, le moment
  // où le son devient fort : champ « go » mesuré sur ton fichier audio).
  // F5 (28/11) : calée sur le 1er temps de mesure le plus proche (grille tgd sûre, au plus 0,35 mesure),
  // jamais avant le début de l'extrait tx + 0,5 s.
  function entryOf(i) {
    var e = Math.max(0, isFinite(i.go) ? i.go : i.at),
      C = core(),
      g = (mixInfo(i) || {}).tgd;
    if (g && typeof C.snapNear === "function") {
      var d = C.snapNear(g, e, 0.35);
      if (d >= 0 && (!i.tx || d >= i.tx[1] + 0.5)) e = d;
    }
    return e;
  }
  // Qualité (INFRA, 13/12/2026, choix A) : ton morceau est lu dans son vrai fichier publié (AAC 320, lu par
  // morceaux à partir de l'entrée du sample), plus dans la minute recopiée et recompressée en AAC 256 (tx).
  // La minute tx ne sert plus que de secours, 2 minutes, si le flux du morceau échoue.
  function useTx(i) {
    return !!(i && i.tx && i.txUntil && Date.now() < i.txUntil);
  }
  function trackUrl(src) {
    return TBASE + String(src).split("/").map(encodeURIComponent).join("/");
  }
  // La « partie » ton morceau, comme une partie de sample : x = [fichier, début, durée] en secondes du
  // morceau ; s0 = entrée, s1 = fin de la minute.
  function trackSeg(i) {
    var e = entryOf(i),
      tx = useTx(i) ? i.tx : null;
    if (i._ts && i._ts.tx === tx && i._ts.s0 === e) return i._ts;
    i._ts = tx
      ? {
          track: true,
          tx: tx,
          x: tx,
          key: "t/" + tx[0],
          url: XBASE + "t/" + encodeURIComponent(tx[0]) + ".m4a",
          s0: e,
          s1: e + TRACK,
          from: 0,
          ci: 0,
        }
      : {
          track: true,
          tx: null,
          stream: true,
          x: ["morceau", 0, 36000],
          key: "",
          url: trackUrl(i.src),
          s0: e,
          s1: e + TRACK,
          from: 0,
          ci: 0,
        };
    return i._ts;
  }
  function segOf(item, k) {
    return k < 0 ? trackSeg(item) : segsOf(item)[k];
  }
  // Marge de ton morceau après sa minute (extrait : 4 s ; flux : tout le reste du morceau).
  function trackMarginAfter(i) {
    var sg = trackSeg(i);
    return sg.stream ? 60 : Math.max(0, sg.x[1] + sg.x[2] - sg.s1);
  }
  function stopDuo() {
    dropView(true);
    duo.outV = null;
    duo.endV = null;
    duo.timers.forEach(clearTimeout);
    duo.timers = [];
    clockClear("duo");
    duo.phase = "";
    duo.inArmed = false;
    duo.outArmed = false;
    duo.inWait = null;
    duo.prepped = false;
    duo.fixed = false;
    duo.ending = false;
    dropTv();
    st.ended = false;
    var c = sheet && $("[data-smp-cov]", sheet);
    if (c) {
      c.classList.remove("on");
      c.style.transitionDuration = "";
    }
  }
  // Ton morceau préparé mais pas joué : il s'arrête (sans jamais s'être fait entendre).
  function dropTv() {
    var tv = duo.tv;
    duo.tv = null;
    if (tv && tv.prep && !tv.done && eng.ctx) {
      tv.prep = false;
      fadeOutVoice(tv, eng.ctx.currentTime, 0.02, true);
    }
  }
  function setVideoVolume(v) {
    send("setVolume", [Math.round(v)]);
  }
  // YouTube : le volume des lecteurs ne se règle pas sur iPhone (fondu entre deux lecteurs YouTube
  // seulement si possible ; on le teste sur le lecteur du site, réglé puis remis aussitôt).
  var fadeOk = null;
  function canFade() {
    if (fadeOk !== null) return fadeOk;
    var a = audioEl();
    if (!a) return true;
    var v = a.volume;
    try {
      a.volume = v > 0.5 ? 0.3 : 0.7;
    } catch (_e) {}
    fadeOk = Math.abs(a.volume - v) > 0.1;
    try {
      a.volume = v;
    } catch (_e) {}
    return fadeOk;
  }
  // Pendant la dernière partie du sample : ton morceau se prépare pour entrer à l'instant T (horloge
  // audio) : extrait téléchargé et décodé, sinon flux lancé muet, calé pour être à son entrée en T.
  function prepTrack(T, P) {
    var i = duo.item;
    if (!i || duo.prepped || duo.phase !== "sample" || !eng.ctx || !i.src) return;
    if (Date.now() - (duo.prepFail || 0) < 2000) return;
    var sg = trackSeg(i);
    if (!sg.stream) {
      duo.prepped = true;
      getBuf(sg.key, sg.url).catch(function () {
        // extrait absent (pas encore publié, réseau) : le flux prend le relais
        if (trackSeg(i) === sg) txFailed(i);
        if (duo.item === i) duo.prepped = false;
      });
      return;
    }
    if (eng.ctx.state !== "running") return;
    var c = eng.ctx,
      lead = Math.max(0, T - c.currentTime),
      tv = startStreamVoice(
        i,
        -1,
        Math.max(0, (P != null ? P : sg.s0) - lead),
        c.currentTime,
        function () {
          if (duo.tv === tv) duo.tv = null;
          trackFailed(i, tv);
        },
        sg,
      );
    if (!tv) return;
    duo.prepped = true;
    duo.fixed = false;
    tv.prep = true;
    duo.tv = tv;
  }
  // Flux préparé : 2 s avant l'entrée, on le recale s'il a dérivé (démarrage lent) ; il est muet.
  function fixTv(T, P) {
    var tv = duo.tv;
    if (!tv || !tv.live || duo.fixed || !tv.el) return;
    duo.fixed = true;
    var want = (P != null ? P : tv.sg.s0) - (T - eng.ctx.currentTime),
      d = want - ytNow(tv);
    if (Math.abs(d) > 0.25 && want >= tv.x0)
      try {
        tv.el.currentTime = want - tv.x0;
      } catch (_e) {}
  }
  // Entrée de ton morceau à l'instant T : « pile et fort » (XF s, sans effet), quel que soit le réglage.
  // F5 : plan calé (sched) donné par engTick ; sinon (fin d'extrait, YouTube) l'entrée nette d'avant.
  function mixIn(T, cause, sp) {
    if (duo.phase !== "sample" || duo.inArmed) return;
    var i = duo.item;
    if (!i) return;
    duo.inArmed = true;
    if (!eng.ctx || !i.src) return trackFailed(i);
    T = Math.max(eng.ctx.currentTime + 0.02, T || 0);
    var plan = sp || planOf("in", i, i, { dur: XF, when: T, cause: cause || "auto" });
    plan.pre = trackReady(i);
    duo.inWait = { plan: plan, t0: Date.now() };
    track("samples_mix_in", { bpm: bpmOf(i), pre: plan.pre, fade: true });
    inTry();
  }
  function trackReady(i) {
    var sg = trackSeg(i);
    if (!sg.stream) {
      var b = eng.bufs[sg.key];
      return !!(b && b.buf);
    }
    return !!(duo.tv && duo.tv.item === i && duo.tv.live && !duo.tv.done);
  }
  // Ton morceau entre dès qu'il a du son, au plus tôt à l'instant prévu. Sinon (B2) le sample continue
  // (marge de son extrait) et on réessaie à chaque tour du moteur ; extrait lent (2,5 s) : le flux prend le
  // relais ; TRACK_WAIT s au plus, puis le morceau suivant.
  function inTry() {
    var w = duo.inWait;
    if (!w || duo.phase !== "sample" || !eng.ctx || eng.paused) return;
    var i = duo.item,
      c = eng.ctx,
      plan = w.plan,
      sg = trackSeg(i),
      T = Math.max(c.currentTime + 0.02, plan.when),
      waited = (Date.now() - w.t0) / 1000;
    if (c.state !== "running") return; // contexte arrêté : on attend qu'il reparte
    var b = !sg.stream && eng.bufs[sg.key];
    if (b && b.buf) {
      dropTv();
      return trackIn(startVoice(b.buf, i, -1, inFromOf(plan, sg), T, sg), plan, T);
    }
    var tv = duo.tv && duo.tv.item === i && !duo.tv.done ? duo.tv : null;
    if (tv && tv.live) {
      // flux préparé : là où il doit être en T (sinon recalé, il est encore muet)
      var want = inFromOf(plan, tv.sg) - (T - c.currentTime),
        drift = Math.abs(ytNow(tv) - want);
      // bug 13 : recalé seulement s'il reste du temps avant l'entrée (sinon le lecteur recharge pendant que
      // le gain s'ouvre : trou) ; à l'entrée même, un petit écart passe, un grand se recale
      if (drift > 0.3 && want >= tv.x0 && (T - c.currentTime > 1 || drift > 1.5))
        try {
          tv.el.currentTime = want - tv.x0;
        } catch (_e) {}
      return trackIn(tv, plan, T);
    }
    if (!sg.stream && !b) {
      duo.prepped = false;
      prepTrack(T);
    } else if (!tv && (sg.stream || waited > 2.5)) {
      // pas de flux préparé (saut, sample court) ou extrait trop lent : flux lancé maintenant, à l'entrée
      var ss = sg.stream ? sg : streamSeg(sg);
      tv = startStreamVoice(
        i,
        -1,
        inFromOf(plan, sg),
        c.currentTime,
        function () {
          if (duo.tv === tv) duo.tv = null;
          trackFailed(i, tv);
        },
        ss,
      );
      if (tv) {
        tv.prep = true;
        duo.tv = tv;
      }
    }
    if (waited > TRACK_WAIT) trackFailed(i);
  }
  // Position de ton morceau au départ de son entrée (F5 : un peu avant l'entrée pour un fondu calé).
  function inFromOf(plan, sg) {
    return plan && plan.sched ? plan.sched.inFrom : sg.s0;
  }
  // Même extrait, lu en flux (repli quand son téléchargement traîne).
  function streamSeg(sg) {
    return Object.assign({}, sg, { stream: true, key: "" });
  }
  function trackIn(tv, plan, T) {
    var i = duo.item,
      yts = !eng.on; // sample joué par YouTube
    eng.gen++; // bug 10 : les rappels de la partie de sample en cours (flux lent) ne coupent plus ton morceau
    duo.inWait = null;
    tv.prep = false;
    if (duo.tv === tv) duo.tv = null;
    transition(
      yts
        ? {
            yt: true,
            set: function (v) {
              setVideoVolume(v * 100);
            },
          }
        : { all: true, except: tv, main: eng.cur !== tv ? eng.cur : null },
      { v: tv },
      plan,
      T,
    );
    eng.on = true;
    eng.paused = false;
    eng.hold = null;
    eng.armed = false;
    // F2 (bug 6) : jusqu'à l'instant T, la barre suit le sample qui joue encore (avant : figée)
    duo.outV = eng.cur && eng.cur !== tv && !eng.cur.track ? eng.cur : null;
    eng.cur = tv;
    var c = sheet && $("[data-smp-cov]", sheet);
    if (c) c.style.transitionDuration = "0.5s";
    clockAt(
      T,
      function () {
        if (duo.item !== i) return;
        duo.outV = null;
        duo.phase = "track";
        duo.from = tv.sg.s0;
        duo.outArmed = false;
        paintNow();
        engPreload(i, -1);
      },
      "duo",
    );
    if (yts)
      clockAt(
        T + XF + 0.1,
        function () {
          send("pauseVideo");
          setVideoVolume(100);
        },
        "duo",
      );
  }
  // Saut direct dans ton morceau (barre, « Aller à ton morceau ») depuis le sample.
  function jumpToTrack(i, from) {
    duo.inWait = null;
    duo.inArmed = true;
    var plan = planOf("seek", i, i, { dur: 0.3 }),
      tv = duo.tv && duo.tv.item === i && duo.tv.live && !duo.tv.done ? duo.tv : null;
    if (!eng.on) send("pauseVideo");
    duo.phase = "track";
    duo.from = entryOf(i);
    duo.outArmed = false;
    if (tv) {
      try {
        tv.el.currentTime = Math.max(0, from - tv.x0);
      } catch (_e) {}
      tv.prep = false;
      duo.tv = null;
      eng.gen++; // bug 10
      transition({ all: true, except: tv, main: eng.cur }, { v: tv }, plan);
      eng.on = true;
      eng.paused = false;
      eng.cur = tv;
    } else {
      dropTv();
      engStart(i, -1, from, plan);
    }
    paintNow();
  }
  // F5 (28/11, télémétrie : comparaisons en rafale) : aller et retour sample ↔ morceau identiques (0,3 s,
  // sans effet) et au même endroit musical : sample à s0 + Δ ↔ morceau à at + Δ × (bpm[0] / tb).
  function musicalTrackPos(cur) {
    var C = core();
    if (!st.mix || duo.phase !== "sample" || !cur || !cur.segs || typeof C.sampleToTrack !== "function") return null;
    var sg = cur.segs[duo.k || 0],
      c = cur.chain ? cur.chain[sg ? sg.ci : 0] || cur : cur,
      v = eng.cur && !eng.cur.track && eng.cur.item === cur ? eng.cur : null,
      src = v ? ytNow(v) : yt.time,
      t = C.sampleToTrack(c, src),
      ts = trackSeg(cur),
      lo = ts.stream ? 0 : ts.x[1],
      hi = entryOf(cur) + TRACK - 1;
    return isFinite(t) && t >= lo && t <= hi ? t : null;
  }
  function musicalSamplePos(cur, ci) {
    var C = core();
    if (!cur || !cur.segs || typeof C.trackToSample !== "function") return null;
    var v = eng.cur && eng.cur.track ? eng.cur : null,
      tp = v ? ytNow(v) : eng.hold && eng.hold.k < 0 ? eng.hold.t : NaN,
      c = cur.chain ? cur.chain[ci] || cur : cur,
      src = C.trackToSample(c, tp);
    if (!isFinite(src)) return null;
    // Trop près de la fin du sample : on recule de mesures entières pour l'entendre au moins 8 s, sinon il
    // repartait aussitôt vers ton morceau (vu au navigateur, 28/11).
    var bpm = c.bpm && Number(c.bpm[0]) ? Number(c.bpm[0]) : Number(c.tb) || 0,
      bar = bpm > 0 ? 240 / bpm : 4,
      last = cur.segs
        .filter(function (sg) {
          return sg.ci === ci;
        })
        .pop();
    if (last) while (src > last.s1 - 8 && src - bar >= last.s0) src -= bar;
    for (var k = 0; k < cur.segs.length; k++) {
      var sg = cur.segs[k];
      if (sg.ci === ci && src >= sg.s0 && src < sg.s1 - 0.5) return sg.from + (src - sg.s0);
    }
    return null;
  }
  function jumpToSample(cur, t) {
    var plan = planOf("seek", null, null, { dur: 0.3 });
    plan.exact = true; // pas de marge avant : on reprend pile là
    play(cur, false, false, Math.max(0.001, t), plan);
  }
  // Glisser dans ton morceau pendant qu'il joue.
  function seekTrack(i, t) {
    duo.outArmed = false;
    var v = eng.cur;
    if (eng.paused) {
      eng.hold = { item: i, k: -1, t: t, name: trackSeg(i).key };
      return;
    }
    if (v && v.track && v.el && v.live && t >= v.x0 && eng.ctx) {
      // F1 (bug 12) : en flux, on baisse en 40 ms, on cherche, puis on remonte quand le lecteur est prêt
      // (« seeked ») : plus de déclic ni de trou brutal
      var el = v.el,
        n = eng.ctx.currentTime,
        upDone = false,
        up = function () {
          if (upDone) return;
          upDone = true;
          el.removeEventListener("seeked", up);
          if (eng.cur !== v || v.done || eng.paused || !eng.ctx) return;
          setCurve(v, 0, 1, eng.ctx.currentTime + 0.02, 0.06);
        };
      setCurve(v, gainAt(v, n), 0, n, 0.04);
      setTimeout(function () {
        if (eng.cur !== v || v.done) return;
        try {
          el.addEventListener("seeked", up);
          el.currentTime = t - v.x0;
        } catch (_e) {
          return up();
        }
        setTimeout(up, 1500); // « seeked » jamais reçu : on remonte quand même
      }, 50);
      return;
    }
    engStart(i, -1, t, planOf("seek", null, null, { dur: 0.06 }));
  }
  // Ton morceau ne joue pas (extrait et flux en échec, réseau coupé) : on passe au son suivant.
  function txFailed(i) {
    i.txUntil = 0; // la minute de secours a échoué aussi : retour au flux du morceau
    i._ts = null;
  }
  function trackFailed(i, v) {
    if (duo.item !== i || !sheet || sheet.hidden) return;
    track("samples_audio_fail", { mode: "mix" });
    if (v && v.sg && v.sg.stream && i.tx && !useTx(i)) {
      // le flux du morceau a échoué : la minute de secours (tx) prend le relais 2 minutes
      i.txUntil = Date.now() + 120000;
      i._ts = null;
      if (duo.phase === "sample" && duo.inWait) {
        duo.prepped = false;
        return;
      }
    } else if (v && v.sg && v.sg.tx && !v.sg.stream && trackSeg(i).tx) {
      // l'extrait a échoué : le flux du morceau (même minute) prend le relais
      txFailed(i);
      if (duo.phase === "sample" && duo.inWait) {
        duo.prepped = false;
        return;
      }
    }
    if (duo.phase === "sample" && !duo.inArmed) {
      // échec pendant la préparation : on repréparera dans 2 s (l'entrée attendra au plus TRACK_WAIT s)
      duo.prepped = false;
      duo.prepFail = Date.now();
      return;
    }
    if (duo.phase === "sample" && duo.inWait && (Date.now() - duo.inWait.t0) / 1000 <= TRACK_WAIT)
      return; // inTry réessaie (flux) jusqu'à TRACK_WAIT
    duo.inWait = null;
    dropTv();
    var cur = st.list[st.pos],
      next = nextOf(cur);
    setCause("fail");
    if (next) play(next);
    else endOfList(eng.cur, eng.ctx ? eng.ctx.currentTime : 0);
  }
  // Ton morceau pendant sa minute : la sortie vers le sample suivant (durée et effet du Mix, centrée sur la
  // fin de la minute) est programmée look() s avant sur l'horloge audio.
  function trackTick(v) {
    if (duo.phase !== "track" || duo.outArmed || eng.paused || eng.cur !== v) return;
    var cur = st.list[st.pos],
      next = nextOf(cur),
      tp = ytNow(v),
      end = duo.from + TRACK,
      plan = next ? planOf("out", cur, next, { voice: v, cause: "auto" }) : null,
      start = next ? end - plan.dur / 2 : end;
    if (plan && plan.sched) {
      // F5 : passage calé (la sortie de ton morceau porte la durée, arrivée du sample sur un 1er temps)
      placeSched(plan, v);
      if (plan.first - eng.ctx.currentTime > look()) return;
      duo.outArmed = true;
      return play(next, false, true, 0, plan);
    }
    if (start - tp > look()) return;
    duo.outArmed = true;
    if (!next) return endOfList(v, ctxAt(v, end));
    plan.when = plan.want = Math.max(eng.ctx.currentTime + 0.02, ctxAt(v, start));
    play(next, false, true, 0, plan);
  }
  // M7 : fin de la liste : le dernier son (ton morceau dans le Mix) s'éteint en 3 s par son gain (iPhone
  // compris), puis le lecteur s'arrête proprement : barre pleine, bouton « lecture » ; lecture repart du
  // début de la liste. Rien ne repart tout seul.
  function endOfList(v, T) {
    var c = eng.ctx,
      t = Math.max(c ? c.currentTime : 0, T || 0),
      plan = planOf("end", st.list[st.pos], null, { dur: 3, when: t, cause: "auto" });
    transition(v ? { v: v } : { all: true }, null, plan, t);
    duo.ending = true; // le bouton reste sur « pause » pendant le fondu de fin
    duo.endV = v || null; // F2 (bug 7) : la barre suit le son qui s'éteint (avant : recul au début)
    clockAt(
      t + 3.05,
      function () {
        duo.ending = false;
        duo.endV = null;
        duo.phase = "end";
        st.ended = true;
        eng.cur = null;
        eng.paused = true;
        eng.hold = null;
        paintNow();
      },
      "duo",
    );
  }
  // ---------- Horloge audio (20/11) : tout ce qui s'entend est calé sur ctx.currentTime ----------
  // Samples et ton morceau (M3) sont des voix Web Audio ; seul YouTube (sample sans extrait) a un volume
  // réglé par petits pas lus sur la même horloge (20 ms). Si le contexte audio est arrêté (onglet caché,
  // iPhone « interrupted »), chaque tâche retombe sur l'heure murale pour ne jamais rester bloquée.
  var clk = { jobs: [], iv: 0 };
  function ctxNow() {
    var c = eng.ctx;
    return c && c.state === "running" ? c.currentTime : null;
  }
  // F3 (28/11, silence au 1er glisser) : un passage préparé pendant que le contexte repart (réouverture
  // après close() → suspend()) prenait l'heure murale (performance.now) comme instant de départ : le
  // premier son partait sur la mauvaise horloge, des secondes trop tard. Tout instant d'un passage est
  // maintenant compté sur l'horloge audio dès qu'elle existe, même arrêtée.
  function now() {
    if (eng.ctx) return eng.ctx.currentTime;
    return performance.now() / 1000;
  }
  function clockJob(j, t, grp) {
    j.t = t;
    j.ctx = ctxNow() != null;
    j.w = Date.now() + (t - now()) * 1000;
    j.grp = grp || "duo";
    clk.jobs.push(j);
    if (!clk.iv) clk.iv = setInterval(clockTick, 20);
    return j;
  }
  // fn à l'instant t de l'horloge audio. Groupes : « duo » (effacé par stopDuo), « out » (fin de la
  // minute de ton morceau), « eng » (moteur), « ev » (événements pour l'interface).
  function clockAt(t, fn, grp) {
    return clockJob({ fn: fn }, t, grp);
  }
  // Volume 0..1 d'un lecteur hors Web Audio : fondu à puissance égale (ou linéaire) de t à t + d.
  function clockRamp(set, from, to, t, d, grp, lin) {
    return clockJob(
      { set: set, from: from, to: to, d: Math.max(0.02, d), lin: !!lin },
      t,
      grp,
    );
  }
  // B5 : au retour d'arrière-plan (minuteurs gelés), les tâches en retard partaient toutes d'un coup, dans
  // l'ordre où elles avaient été posées. Elles partent maintenant dans l'ordre de leur instant ; les
  // événements d'interface en retard de plus d'1 s sont jetés (la transition affichée est passée) ; un
  // « samples_resync » note le retard et le nombre de tâches jetées.
  var LATE_S = 1;
  function clockTick() {
    var jobs = clk.jobs,
      keep = [],
      c = ctxNow(),
      late = 0,
      dropped = 0;
    clk.jobs = [];
    jobs.sort(function (a, b) {
      return a.t - b.t;
    });
    jobs.forEach(function (j) {
      if (j.dead) return;
      var e = j.ctx && c != null ? c - j.t : (Date.now() - j.w) / 1000;
      if (!j.set && e > LATE_S) {
        late = Math.max(late, e);
        if (j.drop) {
          j.dead = true;
          dropped++;
          return;
        }
      }
      try {
        if (j.set) {
          if (e < 0) return keep.push(j);
          var p = Math.min(1, e / j.d);
          j.set(j.lin ? j.from + (j.to - j.from) * p : shape(j.from, j.to, p));
          if (p < 1) keep.push(j);
        } else if (e >= 0) {
          j.dead = true;
          j.fn();
        } else keep.push(j);
      } catch (err) {
        setTimeout(function () {
          throw err;
        });
      }
    });
    clk.jobs = keep.concat(clk.jobs).filter(function (j) {
      return !j.dead;
    });
    if (late > LATE_S)
      track("samples_resync", { late_ms: Math.round(late * 1000), dropped: dropped });
    if (!clk.jobs.length) {
      clearInterval(clk.iv);
      clk.iv = 0;
    }
  }
  function clockClear(grp) {
    clk.jobs.forEach(function (j) {
      if (!grp || j.grp === grp) j.dead = true;
    });
    clk.jobs = clk.jobs.filter(function (j) {
      return !j.dead;
    });
  }

  // ---------- Options du Mix (T bis, validé par INFRA le 20/11 ; T12 le 27/11) ----------
  // Durée en mesures : Aucune · 2 · 4 (défaut 4) ; effet (F5, 28/11) : Auto (défaut) · Fondu · Reverb ·
  // Écho · Filtre. Sample → sample, ton morceau → sample suivant ET sample → ton morceau : passages calés
  // (planOf → schedFor, transitions F5 plus bas) ; parties d'un même sample : fondu d'avant (M5) ; repli
  // (YouTube, fin d'extrait) : entrée nette XF s. Les règles viennent de samples-mix-core.js s'il est
  // chargé, sinon du repli (sans calage).
  var CORE0 = {
    DURATIONS: ["none", "2", "4"],
    EFFECTS: ["auto", "fade", "reverb", "echo", "filter"],
    DEFAULTS: { dur: "4", fx: "auto" },
    NONE_S: 0.03,
    transitionSeconds: function (c, bpm, m) {
      if (c === "none") return 0.03;
      var w = ((c === "2" ? 2 : 4) * 240) / (bpm > 0 ? bpm : 120);
      return Math.max(0.03, Math.min(w, 2 * (m >= 0 ? m : 4)));
    },
    // repli sans samples-mix-core.js : pas de calage (schedule absent), Auto = Fondu
    resolveEffect: function (fx) {
      return fx === "auto" ? "fade" : fx;
    },
  };
  function core() {
    var c = window.InfraSamplesMixCore;
    return c && typeof c.transitionSeconds === "function" ? c : CORE0;
  }
  var ALIAS = {
    aucune: "none",
    0: "none",
    // T12 (27/11) : durées en mesures ; anciens réglages retenus sur l'appareil
    5: "2",
    "5s": "2",
    auto: "4",
    "2mesures": "2",
    "4mesures": "4",
    fondu: "fade",
    // F5 (28/11) : « Basses » devient Filtre ; « Hasard » rejoint Auto (anciens réglages retenus)
    bass: "filter",
    basses: "bass",
    filtre: "filter",
    listen: "auto",
    hasard: "auto",
    random: "auto",
    "aléatoire": "auto",
    "écho": "echo",
  };
  function normOpt(v, list) {
    var s = String(v == null ? "" : v)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
    if (list.indexOf(s) >= 0) return s; // « auto » est un effet (F5) et un ancien nom de durée
    s = ALIAS[s] || s;
    s = ALIAS[s] || s;
    return list.indexOf(s) >= 0 ? s : null;
  }
  function mixOpts() {
    var C = core(),
      o = pref.mixo || {};
    return {
      dur: normOpt(o.dur, C.DURATIONS) || C.DEFAULTS.dur,
      fx: normOpt(o.fx, C.EFFECTS) || C.DEFAULTS.fx,
    };
  }
  // Tempo entendu : le sample joue à son tempo d'origine (bpm[0] s'il a été changé), ton morceau à tb.
  function smpTempo(s) {
    return s ? Number(s.bpm && s.bpm[0]) || Number(s.tb) || 0 : 0;
  }
  // Marges réelles des extraits (champ x : [id, début, durée]) : beaucoup n'ont pas 4 s des deux côtés.
  function marginBefore(sg) {
    return sg && sg.x ? Math.max(0, sg.s0 - sg.x[1]) : 60;
  }
  // Passage entre deux parties : avance (s) du départ du fondu sur la fin de la partie qui sort. Centré
  // sur la jointure quand l'extrait a de la marge après ; sinon le fondu finit avec l'extrait (avant, 02/12 :
  // toujours centré, donc coupé à mi-course quand l'extrait s'arrêtait à la jointure).
  function segLead(sg, v, dur) {
    return dur - Math.min(dur / 2, marginAfter(sg, v));
  }
  function marginAfter(sg, v) {
    if (!sg || !sg.x) return 60;
    var m = sg.x[1] + sg.x[2] - sg.s1;
    if (v && v.len) m = Math.min(m, v.x0 + v.len - sg.s1);
    return Math.max(0, m);
  }
  // M5 (27/11) : durée et effet du Mix à chaque passage qui s'y prête : sample → sample (smp), ton morceau
  // → sample suivant (out), parties d'un même sample ou samples d'un même morceau (seg). Sample → ton
  // morceau (in) reste net (0,35 s, T bis 3) ; saut, glisser, reprise : fondus courts sans effet.
  var MIXED = { smp: 1, out: 1, seg: 1 },
    FXOUT = { smp: 1, out: 1, seg: 1 }, // effet aussi sur le son qui sort (M3 : ton morceau compris)
    EMIT = { smp: 1, out: 1, in: 1, seg: 1, skip: 1 },
    planSeq = 0;
  // Durée et effet réellement joués pour un passage. kind : « smp » (sample → sample), « out » (ton
  // morceau → sample), « in » (sample → morceau), « seg » (partie → partie), « skip » (passage à la main),
  // « seek », « first », « resume ». o : { dur, when, k, voice (voix qui sort, pour sa vraie marge) }.
  function planOf(kind, from, to, o) {
    o = o || {};
    var C = core(),
      opt = mixOpts(),
      dur = o.dur > 0 ? o.dur : 0.05,
      fx = "fade",
      tOut = 0,
      tIn = 0;
    // F5 : sample → sample, ton morceau → sample et sample → ton morceau (voix du sample donnée) : calés
    if (kind === "smp" || kind === "out" || (kind === "in" && o.voice && !(o.dur > 0))) {
      var sp = schedFor(kind, from, to, o, opt, C);
      if (sp) return sp;
    }
    if (MIXED[kind]) {
      var eIn = !!to && useEng(to),
        eOut = false,
        seamless = false,
        m = 60;
      if (kind === "seg") {
        // parties d'un même sample (ou deux samples d'un même morceau) : marges des deux extraits
        var ss = segsOf(from),
          kk = o.k != null ? o.k : (duo.k || 0) + 1,
          a = ss[kk - 1],
          b = ss[kk];
        tOut = smpTempo(from.chain ? from.chain[a ? a.ci : 0] : from);
        tIn = smpTempo(from.chain ? from.chain[b ? b.ci : 0] : from);
        eOut = eIn = useEng(from);
        m = eIn ? Math.min(marginAfter(a, o.voice), marginBefore(b)) : SEGXF / 2;
        // deux parties qui se suivent dans le même son : même musique, pas de passage à faire entendre
        if (a && b && a.y === b.y && Math.abs(b.s0 - a.s1) < 0.3) seamless = true;
      } else {
        tOut = kind === "out" ? Number(from && from.tb) || 0 : smpTempo(from);
        tIn = smpTempo(to);
        if (kind === "smp" && from && useEng(from)) {
          var ls = segsOf(from);
          m = marginAfter(ls[ls.length - 1], o.voice);
          eOut = true;
        }
        // ton morceau → sample (M3) : ton morceau est dans le moteur, sa marge est celle de son extrait
        if (kind === "out" && from) {
          m = Math.min(m, trackMarginAfter(from));
          eOut = true;
        }
        if (eIn) m = Math.min(m, marginBefore(segsOf(to)[0]));
        else if (to) m = Math.min(m, OVERLAP / 2); // YouTube : fondu court, comme avant
      }
      dur = C.transitionSeconds(opt.dur, tOut, m);
      // Extrait sans marge suffisante (la moitié des passages, 20/11) : jamais moins que le fondu validé
      // d'avant (SMPXF, OVERLAP, SEGXF), sauf « Aucune ».
      var base = kind === "smp" ? SMPXF : kind === "seg" ? SEGXF : OVERLAP;
      if (opt.dur !== "none" && dur < base) dur = base;
      // passage d'avant (parties, YouTube, repli) : Auto = Fondu, Filtre = l'ancien filtre de basses
      fx = opt.fx === "auto" ? "fade" : opt.fx === "filter" ? "bass" : C.resolveEffect(opt.fx, tOut, tIn);
      if (dur < 0.1) {
        dur = C.NONE_S || 0.03;
        fx = "cut";
      } else if (fx !== "fade" && !(kind === "smp" ? eOut : eIn || eOut)) fx = "fade";
      if (seamless) {
        dur = 0.12; // jointure sans couture : la musique continue, rien à faire entendre
        fx = "fade";
      }
    }
    var when = o.when != null ? o.when : now();
    return {
      id: ++planSeq,
      kind: kind,
      when: when,
      want: when, // instant prévu (télémétrie : retard réel du nouveau son)
      cause: o.cause || null, // auto, skip, prev, seek… (posée par le geste, sinon « auto »)
      pre: !!o.pre,
      dur: dur,
      fx: fx,
      picked: MIXED[kind] ? opt.fx : "fade",
      opt: { dur: opt.dur, fx: opt.fx }, // le choix de l'utilisateur (dur / fx : ce qui est vraiment joué)
      fromBpm: bpmOf(from),
      toBpm: bpmOf(to),
      fromTempo: tOut,
      toTempo: tIn,
      toCover: !to ? "" : kind === "in" ? assetUrl(to.cover) : coverOf(to, o.k),
      ev: {},
    };
  }
  // ---------- F5 (28/11/2026) : passages calés sur le temps ----------
  // Entrées du calage (samples-mix-core.js schedule) : tempo et grille de chaque voix (samples-mix.json),
  // jointure voulue, bornes des extraits. Auto choisit la transition (autoPick) ; sinon l'effet choisi
  // s'applique dans les deux sens (INFRA, 28/11 : « faut qu'il y ait une transition reverb, si t'as
  // choisi »). null : passage d'avant (YouTube, cœur absent).
  function gridOf(e, k) {
    var g = e && e[k];
    return Array.isArray(g) && g.length >= 3 && Number(g[0]) > 0 ? g : null;
  }
  function confOf(g) {
    return g ? Number(g[2]) || 0 : 0;
  }
  function tempoOf(g, base) {
    return g && Number(g[2]) >= 0.5 ? Number(g[0]) : base;
  }
  function schedFor(kind, from, to, o, opt, C) {
    if (typeof C.schedule !== "function" || !from || !to) return null;
    var v = o.voice || null,
      out = {},
      inn = {};
    if (kind === "out") {
      if (!from.src || !useEng(to)) return null;
      var ts = trackSeg(from),
        ti = mixInfo(from) || {},
        g = gridOf(ti, "tgd"),
        end = (duo.item === from && duo.phase === "track" ? duo.from : ts.s0) + TRACK;
      out.tempo = tempoOf(g, Number(from.tb) || 0);
      out.grid = g;
      // début de phrase conseillé (F4), s'il tombe dans les 4 dernières mesures de la minute
      if (isFinite(ti.out) && g && ti.out <= end && ti.out >= end - (4 * 240) / g[0]) end = Number(ti.out);
      out.end = end;
      out.max = ts.stream ? end + 60 : ts.x[1] + ts.x[2];
      out.min = ts.s0 + TRACK / 2;
      out.buf = !ts.stream;
    } else {
      if (!useEng(from) || (kind === "smp" && !useEng(to)) || (kind === "in" && !to.src)) return null;
      var ls = segsOf(from),
        a = ls[ls.length - 1],
        os = from.chain ? from.chain[a.ci] || from : from,
        og = gridOf(mixInfo(os), "sg");
      out.tempo = tempoOf(og, smpTempo(os));
      out.grid = og;
      out.end = a.s1;
      out.max = a.x[1] + a.x[2];
      out.min = a.s0 + (a.s1 - a.s0) / 2;
      out.buf = true;
    }
    if (v && v.len && !v.el) out.max = Math.min(out.max, v.x0 + v.len);
    if (v && v.el) out.buf = false; // flux : ni boucle ni freinage (pas de tampon)
    if (kind === "in") {
      var tsg = trackSeg(to),
        tg = gridOf(mixInfo(to), "tgd");
      inn.tempo = tempoOf(tg, Number(to.tb) || 0);
      inn.grid = tg;
      inn.at = tsg.s0;
      inn.min = tsg.stream ? 0 : tsg.x[1];
      inn.goBars = isFinite(to.go) && isFinite(to.at) ? ((to.go - to.at) * (inn.tempo || 120)) / 240 : 0;
    } else {
      var f = segsOf(to)[0],
        is = to.chain ? to.chain[f.ci] || to : to,
        ig = gridOf(mixInfo(is), "sg");
      inn.tempo = tempoOf(ig, smpTempo(is));
      inn.grid = ig;
      inn.at = f.s0;
      inn.min = f.x[1];
      inn.goBars = 0;
    }
    var bars = opt.dur === "none" ? 0 : opt.dur === "2" ? 2 : 4,
      m = C.tempoMatch(out.tempo, inn.tempo),
      aligned = !!(m && m.ok && C.gridOk(out.grid) && C.gridOk(inn.grid)),
      fx =
        opt.fx === "auto"
          ? C.autoPick({
              kind: kind,
              outTempo: out.tempo,
              inTempo: inn.tempo,
              outConf: confOf(out.grid),
              inConf: confOf(inn.grid),
              goBars: inn.goBars,
              outBuf: out.buf,
              last: o.last != null ? o.last : eng.lastAuto,
            }).fx
          : opt.fx,
      S = C.schedule({
        fx: fx,
        bars: bars,
        outTempo: out.tempo,
        outGrid: out.grid,
        outEnd: out.end,
        outMax: out.max,
        outMin: out.min,
        inTempo: inn.tempo,
        inGrid: inn.grid,
        inAt: inn.at,
        inMin: inn.min,
        rate: aligned ? m.rate : 1,
      }),
      when = o.when != null ? o.when : now();
    return {
      id: ++planSeq,
      kind: kind,
      when: when,
      want: when,
      cause: o.cause || null,
      pre: !!o.pre,
      dur: S.span,
      fx: S.fx,
      picked: opt.fx,
      opt: { dur: opt.dur, fx: opt.fx },
      fromBpm: bpmOf(from),
      toBpm: bpmOf(to),
      fromTempo: out.tempo,
      toTempo: inn.tempo,
      toCover: kind === "in" ? assetUrl(to.cover) : coverOf(to, 0),
      ev: {},
      sched: S,
    };
  }
  // Place un passage calé sur l'horloge audio d'après la voix qui sort (v) : R = instant où elle est à sa
  // position de référence ; when = départ du son qui entre ; first = premier geste (pour l'armer à temps).
  function placeSched(plan, v) {
    var S = plan.sched,
      c = eng.ctx;
    if (!S || !c) return plan;
    var R = v ? ctxAt(v, S.R) : c.currentTime + S.lead + 0.02;
    plan.R = R;
    plan.first = R - S.lead;
    plan.when = plan.want = Math.max(c.currentTime + 0.02, R + S.inStart);
    plan.mid = R + Math.max(0, S.gap); // le nouveau son domine (écran, F2)
    return plan;
  }
  function coverOf(item, k) {
    if (!useEng(item)) return assetUrl(item.cover);
    var sg = item.segs && item.segs[k || 0],
      s = item.chain ? item.chain[sg ? sg.ci : 0] : item;
    return smpCover(s, item);
  }

  // UNE fonction pour tous les passages : fondu à puissance égale sur l'horloge audio, effet sur la sortie
  // du sample, événements pour l'interface. from / to : { v: voix Web Audio }, { all: true } (toutes les
  // voix du moteur), { set: fn(0..1) } (volume de ton morceau ou de YouTube), ou null. Peut être appelée
  // en deux fois pour un même plan (ton morceau d'abord, l'extrait quand il est prêt) : un seul événement.
  function transition(from, to, plan, at) {
    var T = Math.max(now(), at || plan.when || 0),
      D = plan.dur;
    if (plan.sched && to && to.v && from && !from.yt && !from.set && eng.ctx)
      return schedTransition(from, to, plan, T);
    if (from && from.all) {
      if (from.except) fadeOthers(from.except, from.main, plan, T, D);
      else engHush(D, T);
    } else if (from && from.v) {
      if (FXOUT[plan.kind]) applyFx(from.v, plan, "out", T);
      fadeOutVoice(from.v, T, D);
    } else if (from && from.set) clockRamp(from.set, 1, 0, T, D);
    if (to && to.v) {
      setCurve(to.v, 0, 1, T, D);
      if (plan.kind === "smp" || plan.kind === "seg") applyFx(to.v, plan, "swap", T);
      else if (plan.kind === "out") applyFx(to.v, plan, "in", T);
    } else if (to && to.set) clockRamp(to.set, 0, 1, T, D);
    emit(plan, T);
    passLog(plan, T, to);
    return plan;
  }
  // ---------- F5 : transitions calées (28/11/2026) ----------
  // Un passage calé (plan.sched, samples-mix-core.js schedule) : R = instant de référence (le son qui sort
  // est à sa position S.R), T = départ du son qui entre. Fin douce partout (INFRA, 28/11 : « faut pas que
  // ce soit aussi brut ») : les voix qui sortent finissent en courbe à puissance égale jusqu'à −12 dB puis
  // en rampe exponentielle (≤ 40 dB/s) jusqu'à −60 dB ; les queues d'écho et de nappe s'éteignent en rampe
  // exponentielle sur 2 mesures ; les filtres reviennent au neutre en rampe ; rien n'est débranché avant
  // −60 dB.
  function schedTransition(from, to, plan, T) {
    var S = plan.sched,
      c = eng.ctx,
      n = c.currentTime,
      nv = to.v,
      R = T - S.inStart,
      main = from.v || from.main || null;
    if (main && (main === nv || main.prep || main.done)) main = null;
    eng.voices.slice().forEach(function (o) {
      if (o === nv || o === main || o.prep) return;
      if (!from.all && o !== from.v) return;
      softOut(o, Math.max(n, R + Math.min(0, S.outStart)), clamp(S.outDur, 0.5, 4), true);
    });
    if (main) exitFx(main, plan, R);
    enterFx(nv, plan, T, R);
    if (plan.picked === "auto") eng.lastAuto = S.fx;
    emit(plan, T);
    passLog(plan, T, to);
    return plan;
  }
  var SOFT_P = 0.839, // cos(SOFT_P · π/2) = 0,25 : −12 dB
    SOFT_DBS = 40; // pente de la fin (dB/s) : < 1 dB par 20 ms
  // Sortie douce d'une voix : puissance égale jusqu'à −12 dB (à when + 0,84 × dur), puis −60 dB en rampe
  // exponentielle (au moins 1,2 s), puis silence ; la voix s'arrête après.
  function softOut(v, when, dur, force) {
    if (!v || !eng.ctx || (v.done && !force)) return;
    var c = eng.ctx,
      n = c.currentTime;
    when = Math.max(n, when);
    dur = Math.max(0.05, dur);
    if (v.done) {
      var r = v.gv;
      if (r && r.to === 0 && (r.end || r.when + r.dur) <= when + dur) return; // déjà plus court
    }
    v.done = true;
    var gp = v.g.gain,
      g0 = gainAt(v, when),
      g1 = g0 * 0.25,
      t1 = when + SOFT_P * dur;
    holdParam(gp, n, gainAt(v, n));
    if (when > n + 0.001) gp.linearRampToValueAtTime(g0, when);
    else gp.setValueAtTime(g0, when);
    var end;
    if (g0 <= 0.004) {
      end = when + 0.05;
      gp.linearRampToValueAtTime(0, end);
      v.gv = { from: g0, to: 0, when: when, dur: 0.05, end: end };
    } else {
      var k,
        steps = Math.max(12, Math.ceil(dur * SOFT_P * 8));
      for (k = 1; k <= steps; k++)
        gp.linearRampToValueAtTime(g0 * Math.cos(((k / steps) * SOFT_P * Math.PI) / 2), when + (SOFT_P * dur * k) / steps);
      var tail = Math.max(dur * (1 - SOFT_P), (20 * Math.log10(g1 / 0.001)) / SOFT_DBS, 1.2);
      end = t1 + tail;
      gp.exponentialRampToValueAtTime(0.001, end);
      gp.setValueAtTime(0, end + 0.01); // sous −60 dB : silence
      v.gv = { from: g0, to: 0, when: when, dur: dur, soft: { t1: t1, v1: g1, t2: end }, end: end + 0.01 };
    }
    if (g0 > 0.05) eng.lastEnd = Math.max(eng.lastEnd || 0, when + dur);
    try {
      v.s.stop(end + 0.06);
    } catch (_e) {}
    if (eng.cur === v) eng.cur = null;
  }
  // Le son qui entre : montée à puissance égale (sinus : aucune marche finale), basses retenues jusqu'au
  // 1er temps (échange des basses), filtre qui s'ouvre, vitesse calée puis retour progressif à 1 (F6).
  function enterFx(nv, plan, T, R) {
    var S = plan.sched;
    setCurve(nv, 0, 1, T, S.inDur);
    try {
      var at = Math.max(T, R),
        f = nv.hp && nv.hp.frequency;
      if (S.fx === "blend" && f) {
        holdParam(f, T, f.value);
        f.setValueAtTime(220, T);
        f.setValueAtTime(220, at);
        f.exponentialRampToValueAtTime(10, at + Math.max(S.beat, 0.3)); // les basses arrivent en 1 temps
      } else if (S.fx === "filter" && f) {
        holdParam(f, T, f.value);
        f.setValueAtTime(1200, T);
        f.exponentialRampToValueAtTime(10, Math.max(T + 0.3, R + 0.5 * S.outDur));
      } else if (S.fx === "reverb" && plan.kind !== "smp") applyFx(nv, plan, "in", T);
      if (S.rate !== 1 && nv.s && nv.s.playbackRate) {
        var pr = nv.s.playbackRate,
          t1 = Math.max(T, R + S.rateHold),
          t2 = t1 + S.rateBack;
        holdParam(pr, T, 1);
        pr.setValueAtTime(S.rate, T);
        pr.setValueAtTime(S.rate, t1);
        pr.linearRampToValueAtTime(1, t2);
        nv.rt = { r: S.rate, t0: T, t1: t1, t2: t2 };
      }
    } catch (_e) {}
  }
  // Le son qui sort, selon la transition jouée.
  function exitFx(v, plan, R) {
    var S = plan.sched,
      c = eng.ctx,
      n = c.currentTime,
      t = Math.max(n, R),
      oT = Math.max(n, R + S.outStart),
      fx = S.fx,
      buf = !!(v.s && v.s.buffer);
    if ((fx === "brake" || fx === "roll") && !buf) fx = "echo"; // flux : ni tampon à boucler ni vitesse
    try {
      if (fx === "fade") softOut(v, oT, S.outDur);
      else if (fx === "reverb") {
        applyFx(v, { fx: "reverb", dur: S.outDur, fromTempo: plan.fromTempo, toTempo: plan.toTempo }, "out", oT);
        softOut(v, oT, S.outDur);
      } else if (fx === "blend") {
        var hf = v.hp.frequency;
        holdParam(hf, t, hf.value);
        hf.exponentialRampToValueAtTime(260, t + Math.max(S.beat, 0.3)); // il rend ses basses au 1er temps
        softOut(v, oT, S.outDur); // même fenêtre que l'entrée : puissance égale (02/12)
      } else if (fx === "filter") {
        var lf = v.lp.frequency;
        holdParam(lf, oT, lf.value);
        lf.setValueAtTime(20000, oT);
        lf.exponentialRampToValueAtTime(280, oT + S.outDur);
        softOut(v, oT, S.outDur); // même fenêtre que l'entrée : puissance égale (02/12)
      } else if (fx === "echo") {
        echoOut(v, plan, t);
        fadeOutVoice(v, t, S.outDur); // coupe sur le temps : l'écho continue seul
      } else if (fx === "wash") {
        washOut(v, plan, t);
        softOut(v, oT, S.outDur);
      } else if (fx === "brake") brakeOut(v, plan, t);
      else if (fx === "roll") {
        rollOut(v, plan, t);
        fadeOutVoice(v, t, 0.03); // la boucle reprend exactement ce son
      } else fadeOutVoice(v, t, S.outDur);
    } catch (_e) {
      fadeOutVoice(v, t, 0.3, true);
    }
  }
  // Nœuds d'un effet débranchés quand sa queue est sous −60 dB (horloge audio ; minuteur de secours).
  function unplugAt(nodes, t) {
    var c = eng.ctx;
    setTimeout(
      function () {
        nodes.forEach(function (x) {
          try {
            if (x.stop) x.stop();
          } catch (_e) {}
          try {
            x.disconnect();
          } catch (_e) {}
        });
      },
      Math.max(0, t - c.currentTime) * 1000 + 300,
    );
  }
  // Écho de sortie calé au tempo du son qui sort : un temps, retour 0,6 assombri (passe-haut 400 Hz, passe-
  // bas 5 kHz) ; l'envoi monte sur le dernier temps, le son est coupé sur le 1er temps, ses répétitions
  // restent seules (2 ou 4 temps) puis s'éteignent en 2 mesures sous le son qui entre.
  function echoOut(v, plan, R) {
    var b = bus();
    if (!b) return;
    var S = plan.sched,
      c = b.c,
      inp = c.createGain(),
      dl = c.createDelay(2),
      hp = c.createBiquadFilter(),
      lp = c.createBiquadFilter(),
      fb = c.createGain(),
      out = c.createGain(),
      t0 = Math.max(c.currentTime, R - S.beat),
      Td = R + S.gap,
      tail = Math.max(1.2, 2 * S.bar);
    dl.delayTime.value = clamp(S.beat, 0.2, 1.5);
    hp.type = "highpass";
    hp.frequency.value = 400;
    lp.type = "lowpass";
    lp.frequency.value = 5000;
    fb.gain.value = 0.6;
    out.gain.value = 0.85;
    inp.connect(dl);
    dl.connect(hp);
    hp.connect(lp);
    lp.connect(fb);
    fb.connect(dl);
    lp.connect(out);
    out.connect(b.fx);
    var g = sendFrom(v, inp);
    g.setValueAtTime(0, t0);
    g.linearRampToValueAtTime(1, Math.max(t0 + 0.02, R));
    g.exponentialRampToValueAtTime(0.001, Math.max(t0 + 0.04, R) + 0.15);
    g.setValueAtTime(0, Math.max(t0 + 0.04, R) + 0.16);
    out.gain.setValueAtTime(0.85, Td);
    out.gain.exponentialRampToValueAtTime(0.00085, Td + tail);
    out.gain.setValueAtTime(0, Td + tail + 0.01);
    unplugAt([inp, dl, hp, lp, fb, out], Td + tail);
  }
  // Reverb en nappe : réponse longue (4,5 s, −60 dB à la fin), passe-haut 250 Hz avant (les basses ne se
  // noient pas) ; le son se noie sur une mesure, la nappe reste seule 1 ou 2 temps, puis le son qui entre
  // tombe sur son 1er temps et la nappe s'éteint en 2 mesures.
  function washOut(v, plan, R) {
    var b = bus();
    if (!b) return;
    var S = plan.sched,
      c = b.c;
    if (!b.washIr) {
      var len = Math.round(c.sampleRate * 4.5),
        ir = c.createBuffer(2, len, c.sampleRate),
        rnd = seeded(0x5eed42);
      for (var ch = 0; ch < 2; ch++) {
        var d = ir.getChannelData(ch);
        for (var i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.exp((-6.9 * i) / len);
      }
      b.washIr = ir;
    }
    var hp = c.createBiquadFilter(),
      cv = c.createConvolver(),
      wo = c.createGain(),
      t0 = Math.max(c.currentTime, R - S.bar),
      Td = R + S.gap,
      tail = Math.max(1.2, 2 * S.bar);
    hp.type = "highpass";
    hp.frequency.value = 250;
    cv.buffer = b.washIr;
    wo.gain.value = 0.9;
    hp.connect(cv);
    cv.connect(wo);
    wo.connect(b.fx);
    var g = sendFrom(v, hp);
    g.setValueAtTime(0, t0);
    g.linearRampToValueAtTime(1, Math.max(t0 + 0.02, R));
    g.exponentialRampToValueAtTime(0.001, Math.max(t0 + 0.04, R) + 0.3);
    g.setValueAtTime(0, Math.max(t0 + 0.04, R) + 0.31);
    wo.gain.setValueAtTime(0.9, Td);
    wo.gain.exponentialRampToValueAtTime(0.0009, Td + tail);
    wo.gain.setValueAtTime(0, Td + tail + 0.01);
    unplugAt([hp, cv, wo], Math.max(Td + tail, R + 0.3 + 4.6));
  }
  // Freinage (arrêt de bande) : la vitesse du tampon tombe à presque 0 sur 1 ou 2 temps, un passe-bas
  // descend avec, puis la voix s'éteint en douceur.
  function brakeOut(v, plan, R) {
    var S = plan.sched,
      len = S.outDur,
      pr = v.s.playbackRate,
      lf = v.lp && v.lp.frequency;
    holdParam(pr, R, pr.value);
    pr.exponentialRampToValueAtTime(0.06, R + len);
    if (lf) {
      holdParam(lf, R, lf.value);
      lf.exponentialRampToValueAtTime(300, R + len);
    }
    v.rt = null;
    softOut(v, R + 0.45 * len, 0.55 * len);
  }
  // Boucle qui roule + montée de bruit : le dernier temps avant R est bouclé (1 → ½ → ¼ → ⅛ de temps), un
  // passe-haut monte, un bruit filtré monte de 200 Hz à 9 kHz ; un demi-temps de silence, puis le son qui
  // entre tombe sur son 1er temps (go de ton morceau).
  var noiseBuf = null;
  function rollOut(v, plan, R) {
    var S = plan.sched,
      c = eng.ctx,
      b = bus(),
      buf = v.s.buffer,
      beat = S.beat,
      len = S.roll || S.bar,
      t = Math.max(c.currentTime + 0.01, R),
      pos = v.off + played(v, t),
      ls = Math.max(0, pos - beat),
      level = v.lv ? v.lv.gain.value : 1,
      rg = c.createGain(),
      rhp = c.createBiquadFilter(),
      Td = t + S.gap,
      nodes = [rg, rhp];
    rhp.type = "highpass";
    rhp.frequency.value = 30;
    rg.gain.value = 0;
    rg.connect(rhp);
    rhp.connect(b.fx); // par le bus des effets : coupé à la pause comme les queues
    rg.gain.setValueAtTime(level, t);
    rg.gain.setValueAtTime(level, t + len);
    rg.gain.exponentialRampToValueAtTime(level * 0.03, Td);
    rg.gain.exponentialRampToValueAtTime(level * 0.001, Td + 1.2);
    rg.gain.setValueAtTime(0, Td + 1.21);
    rhp.frequency.setValueAtTime(30, t);
    rhp.frequency.exponentialRampToValueAtTime(2500, t + len);
    var stages = [
        [1, 0.5],
        [0.5, 0.25],
        [0.25, 0.125],
        [0.125, 0.125],
      ],
      tt = t;
    // Chaque tour de boucle est une tranche à part, avec 3 ms de fondu à ses deux bords : la boucle du
    // navigateur recollait la fin sur le début sans fondu, d'où un claquement à chaque tour (02/12).
    var EDGE = 0.003,
      stop = Td + 1.3;
    stages.forEach(function (q, i) {
      var sl = Math.min(beat * q[0], Math.max(0.02, buf.duration - ls)),
        until = i === stages.length - 1 ? stop : tt + len * q[1];
      for (var a = tt; a < until - 1e-4 && nodes.length < 260; a += sl) {
        var d = Math.min(sl, until - a),
          e = Math.min(EDGE, d / 3),
          src = c.createBufferSource(),
          sg = c.createGain();
        src.buffer = buf;
        sg.gain.setValueAtTime(0, a);
        sg.gain.linearRampToValueAtTime(1, a + e);
        sg.gain.setValueAtTime(1, a + d - e);
        sg.gain.linearRampToValueAtTime(0, a + d);
        src.connect(sg);
        sg.connect(rg);
        src.start(a, ls, d + 0.01);
        src.stop(a + d + 0.01);
        nodes.push(src, sg);
      }
      tt += len * q[1];
    });
    if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
      var nl = c.sampleRate,
        rnd = seeded(0x0f5eed);
      noiseBuf = c.createBuffer(1, nl, c.sampleRate);
      var nd = noiseBuf.getChannelData(0);
      for (var i = 0; i < nl; i++) nd[i] = rnd() * 2 - 1;
    }
    var ns = c.createBufferSource(),
      bp = c.createBiquadFilter(),
      ng = c.createGain();
    ns.buffer = noiseBuf;
    ns.loop = true;
    bp.type = "bandpass";
    bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(200, t);
    bp.frequency.exponentialRampToValueAtTime(9000, t + len);
    ng.gain.setValueAtTime(0.03 * level, t);
    ng.gain.exponentialRampToValueAtTime(0.25 * level, t + len);
    ng.gain.exponentialRampToValueAtTime(0.00025 * level, Td);
    ng.gain.setValueAtTime(0, Td + 0.01);
    ns.connect(bp);
    bp.connect(ng);
    ng.connect(b.fx);
    ns.start(t);
    ns.stop(Td + 0.05);
    nodes.push(ns, bp, ng);
    unplugAt(nodes, Td + 1.3);
    // gardés pour être coupés d'un coup si on change de son avant la fin (Suivant, glisser, pause)
    eng.fxLive = (eng.fxLive || []).filter(function (x) {
      return x.until > c.currentTime;
    });
    eng.fxLive.push({ nodes: nodes, gains: [rg, ng], until: Td + 1.4 });
  }
  // Coupe les effets à tampon encore en route (boucle qui roule, montée de bruit) : 30 ms de fondu puis
  // arrêt. Avant (02/12) : après Suivant, un glisser ou une pause, ils continuaient jusqu'à 8 s sur le
  // nouveau son.
  function fxKill(when) {
    var c = eng.ctx,
      live = eng.fxLive;
    if (!c || !live || !live.length) return;
    eng.fxLive = [];
    var t = Math.max(c.currentTime, when || 0);
    live.forEach(function (x) {
      if (x.until <= c.currentTime) return;
      x.gains.forEach(function (g) {
        try {
          holdParam(g.gain, t, g.gain.value);
          g.gain.linearRampToValueAtTime(0, t + 0.03);
        } catch (_e) {}
      });
      unplugAt(x.nodes, t + 0.05);
    });
  }

  // Toutes les voix entendues sortent, sauf l'entrante et ton morceau préparé (muet) ; l'effet du passage
  // est posé sur le son principal qui sort (main).
  function fadeOthers(nv, main, plan, T, D) {
    if (!eng.ctx) return;
    eng.voices.slice().forEach(function (o) {
      if (o === nv || o.prep) return;
      if (o === main && !o.done && FXOUT[plan.kind]) applyFx(o, plan, "out", T);
      fadeOutVoice(o, T, D, true);
    });
  }
  // ---------- Télémétrie des passages (M1, 27/11/2026) ----------
  // Un « samples_pass » par passage, envoyé quand le nouveau son part vraiment (lecture en flux : à son
  // « playing ») : type, cause (geste ou auto), effet et durée joués, retard sur l'instant prévu, silence
  // entendu, son préparé ou non, source (tampon, flux, YouTube, lecteur du site), état du contexte audio,
  // page visible. Aucun titre, aucune adresse. Au plus PASS_MAX par page, pour ne pas chasser les autres
  // événements du journal (48 par session).
  var userCause = { c: "", at: 0 },
    passN = 0,
    PASS_MAX = 30;
  function setCause(c) {
    userCause.c = c;
    userCause.at = Date.now();
  }
  function takeCause() {
    var c = Date.now() - userCause.at < 4000 ? userCause.c : "";
    userCause.c = "";
    return c;
  }
  function round1(x) {
    return Math.round((Number(x) || 0) * 10) / 10;
  }
  // Une autre voix s'entend-elle encore à l'instant t (horloge audio) ?
  function othersAudible(v, t) {
    return eng.voices.some(function (o) {
      return o !== v && !o.prep && gainAt(o, t) > 0.05;
    });
  }
  function passLog(plan, T, to) {
    if (plan.logged) return;
    plan.logged = true;
    if (!plan.cause) plan.cause = takeCause() || "auto";
    if (passN >= PASS_MAX) return;
    var v = to && to.v,
      buf = v ? (v.el ? "stream" : "buf") : to && to.yt ? "yt" : to && (to.set || to.site) ? "site" : "none";
    var send = function (start) {
      passN++;
      var c = eng.ctx,
        gap = 0;
      // silence entendu entre deux sons (une reprise après pause ou le premier son n'en ont pas)
      if (c && eng.lastEnd > 0 && plan.kind !== "resume" && plan.kind !== "first" && !othersAudible(v, start))
        gap = Math.max(0, start - eng.lastEnd);
      track("samples_pass", {
        kind: plan.kind,
        cause: plan.cause,
        fx: plan.fx,
        dur_s: round1(plan.dur),
        late_ms: Math.round(Math.max(0, start - plan.want) * 1000),
        gap_ms: Math.round(gap * 1000),
        pre: !!plan.pre,
        buf: buf,
        ctx: c ? c.state : "none",
        vis: document.visibilityState !== "hidden",
        // F3 (J4) : numéro du passage, effet choisi par l'utilisateur, écart de tempo
        n: passN,
        choice: plan.picked || "",
        bpm_gap:
          plan.fromTempo && plan.toTempo ? Math.round(Math.abs(plan.fromTempo - plan.toTempo)) : -1,
      });
    };
    if (v && v.el && !v.live)
      onLive(v, function () {
        send(Math.max(T, v.liveT || 0));
      });
    else send(T);
  }
  // Voix en flux : fn quand le son arrive vraiment (« playing »), une seule fois.
  function onLive(v, fn) {
    if (v.live) return fn();
    (v.liveCbs = v.liveCbs || []).push(fn);
  }
  // Événements DOM « samples:transition » (detail : phase start | end, fx joué, dur, BPM, pochette).
  var evEnd = null;
  function emit(plan, T) {
    if (!EMIT[plan.kind] || plan.ev.done) return;
    plan.ev.done = true;
    evFlush();
    var fire = function (phase) {
      try {
        document.dispatchEvent(
          new CustomEvent("samples:transition", {
            detail: {
              phase: phase,
              kind: plan.kind,
              fx: plan.fx,
              picked: plan.picked,
              dur: plan.dur,
              fromBpm: plan.fromBpm,
              toBpm: plan.toBpm,
              toCover: plan.toCover,
              opt: plan.opt,
            },
          }),
        );
      } catch (_e) {}
    };
    var startJob = clockAt(
      T,
      function () {
        plan.ev.started = true;
        fire("start");
        if (MIXED[plan.kind] || plan.sched)
          track("samples_mix_fx", {
            fx: plan.fx,
            dur_s: Math.round(plan.dur * 10) / 10,
            bpm_gap:
              plan.fromTempo && plan.toTempo
                ? Math.round(Math.abs(plan.fromTempo - plan.toTempo))
                : -1,
          });
      },
      "ev",
    );
    startJob.drop = true; // en retard de plus d'1 s (retour d'arrière-plan) : passage déjà fini, rien à montrer
    evEnd = clockAt(
      T + plan.dur,
      function () {
        evEnd = null;
        if (plan.ev.started) fire("end");
      },
      "ev",
    );
  }
  // La transition affichée se termine tout de suite (on passe à autre chose, ou le lecteur se ferme).
  function evFlush() {
    var e = evEnd;
    evEnd = null;
    clockClear("ev");
    if (e) e.fn();
  }

  // ---------- Bus de sortie et effets ----------
  // voix : source → niveau (volume égal, F1) → passe-haut (10 Hz, transparent ; « Basses » le fait monter)
  // → gain → bus.in → bus.out → limiteur → sortie. Les effets reçoivent un envoi pris avant le gain de la
  // voix et reviennent par bus.fx (coupé à la pause et à la fermeture) dans bus.out.
  // F1 (28/11) : limiteur en fin de chaîne (deux voix + reverb pouvaient dépasser le maximum : craquement).
  function bus() {
    var c = eng.ctx;
    if (!c) return null;
    if (eng.bus && eng.bus.c === c) return eng.bus;
    var b = { c: c, in: c.createGain(), out: c.createGain(), fx: c.createGain(), rev: null, lim: null };
    b.in.connect(b.out);
    b.fx.connect(b.out);
    try {
      var l = c.createDynamicsCompressor();
      l.threshold.value = -1; // dB : ne travaille que sur les crêtes
      l.knee.value = 0;
      l.ratio.value = 20;
      l.attack.value = 0.003;
      l.release.value = 0.1;
      // Ce nœud ajoute tout seul un gain de rattrapage (norme Web Audio : (1 / gain à pleine échelle)^0,6,
      // ici +0,57 dB) : il poussait chaque son au-dessus du plafond qu'il devait garder. On le retire
      // juste après (02/12). Les volumes de samples-mix.json gardent déjà 1 dB sous la pointe de chaque
      // son : le limiteur ne travaille plus que pendant un croisement.
      var full = l.threshold.value + (0 - l.threshold.value) / l.ratio.value, // sortie (dB) pour 0 dB
        trim = c.createGain();
      trim.gain.value = Math.pow(10, (0.6 * full) / 20);
      b.out.connect(l);
      l.connect(trim);
      trim.connect(c.destination);
      b.lim = l;
      b.trim = trim;
    } catch (_e) {
      b.out.connect(c.destination);
    }
    eng.bus = b;
    return b;
  }
  // Retours d'effets (écho, reverb) : coupés en 50 ms (pause, fermeture : plus de queue qui traîne),
  // rouverts au prochain son.
  function fxGate(on, t) {
    var b = eng.bus;
    if (!b || b.c !== eng.ctx || !b.fxOff === !!on) return;
    b.fxOff = !on;
    var gp = b.fx.gain,
      n = b.c.currentTime;
    t = Math.max(n, t || 0);
    holdParam(gp, n, gp.value);
    gp.setValueAtTime(gp.value, t);
    gp.linearRampToValueAtTime(on ? 1 : 0, t + (on ? 0.02 : 0.05));
  }
  // Fige un paramètre à sa valeur réelle à l'instant t (F1 : cancelAndHoldAtTime, Safari 14.1+) ; sinon
  // (Firefox, anciens Safari) : la valeur calculée v.
  function holdParam(p, t, v) {
    if (typeof p.cancelAndHoldAtTime === "function")
      try {
        p.cancelAndHoldAtTime(t);
        return true;
      } catch (_e) {}
    p.cancelScheduledValues(t);
    if (v != null) p.setValueAtTime(v, t);
    return false;
  }
  // Graine fixe (F1) : la reverb sonne pareil à chaque écoute (avant : tirée au hasard à chaque session).
  function seeded(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Reverb : réponse générée (bruit stéréo qui décroît, 2,4 s), créée une seule fois ; branchée sur le
  // bus pendant les passages Reverb seulement (F1, bug 23 : plus de calcul permanent sur iPhone).
  function reverbIn(until) {
    var b = bus();
    if (!b) return null;
    var c = b.c;
    if (!b.rev) {
      var n = Math.round(c.sampleRate * 2.4),
        ir = c.createBuffer(2, n, c.sampleRate),
        rnd = seeded(0x1a2b3c);
      for (var ch = 0; ch < 2; ch++) {
        var d = ir.getChannelData(ch);
        for (var i = 0; i < n; i++)
          d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / n, 3);
      }
      var cv = c.createConvolver();
      cv.buffer = ir;
      b.rev = cv;
      b.revOut = c.createGain();
      b.revOut.gain.value = 0.8;
      b.revOn = false;
    }
    if (!b.revOn) {
      b.rev.connect(b.revOut);
      b.revOut.connect(b.fx);
      b.revOn = true;
    }
    // débranchée quand la queue (2,4 s) est éteinte après le dernier passage Reverb
    b.revUntil = Math.max(b.revUntil || 0, (until || c.currentTime) + 3);
    var off = function () {
      if (!b.revOn || eng.bus !== b) return;
      // contexte arrêté (horloge gelée) : on revérifie plus tard
      if (c.currentTime < b.revUntil - 0.05) return (b.revT = setTimeout(off, 1000));
      try {
        b.revOut.disconnect();
        b.rev.disconnect();
      } catch (_e) {}
      b.revOn = false;
    };
    clearTimeout(b.revT);
    b.revT = setTimeout(off, Math.max(0, b.revUntil - c.currentTime) * 1000 + 200);
    return b.rev;
  }
  // Écho : retard calé sur le tempo (3/4 de temps), retour 0,45 (< 1) assombri par un passe-bas.
  // Un par transition ; débranché quand la queue est éteinte.
  function echoIn(bpm, until) {
    var b = bus();
    if (!b) return null;
    var c = b.c,
      dt = clamp((60 / (bpm > 0 ? bpm : 120)) * 0.75, 0.12, 1.2),
      inp = c.createGain(),
      dl = c.createDelay(2),
      lp = c.createBiquadFilter(),
      fb = c.createGain(),
      out = c.createGain();
    dl.delayTime.value = dt;
    lp.type = "lowpass";
    lp.frequency.value = 2400;
    fb.gain.value = 0.45;
    out.gain.value = 0.7;
    inp.connect(dl);
    dl.connect(lp);
    lp.connect(fb);
    fb.connect(dl);
    lp.connect(out);
    out.connect(b.fx);
    setTimeout(
      function () {
        [inp, dl, lp, fb, out].forEach(function (n) {
          try {
            n.disconnect();
          } catch (_e) {}
        });
      },
      Math.max(0, until - c.currentTime + dt * 14 + 1) * 1000,
    );
    return inp;
  }
  function sendFrom(v, dest) {
    var s = eng.ctx.createGain();
    s.gain.value = 0;
    v.hp.connect(s);
    s.connect(dest);
    (v.sends = v.sends || []).push(s);
    return s.gain;
  }
  // role : « out » (sample qui sort), « in » (sample qui entre après ton morceau : effet à l'envers),
  // « swap » (sample qui entre après un sample : seules ses basses attendent le milieu).
  function applyFx(v, plan, role, T) {
    var D = plan.dur,
      fx = plan.fx;
    if (!eng.ctx || !v.hp || fx === "fade" || fx === "cut") return;
    try {
      if (fx === "bass") {
        var f = v.hp.frequency;
        holdParam(f, T); // F1 : un balayage en cours est figé, pas coupé net
        if (role === "out") {
          f.setValueAtTime(20, T);
          f.exponentialRampToValueAtTime(900, T + D);
        } else if (role === "in") {
          f.setValueAtTime(900, T);
          f.exponentialRampToValueAtTime(10, T + D);
        } else {
          f.setValueAtTime(320, T);
          f.setValueAtTime(320, T + D / 2);
          f.exponentialRampToValueAtTime(10, T + D / 2 + 0.12);
        }
        return;
      }
      if (role === "swap") return;
      var dest =
        fx === "reverb"
          ? reverbIn(T + D)
          : fx === "echo"
            ? echoIn(role === "out" ? plan.fromTempo : plan.toTempo, T + D)
            : null;
      if (!dest) return;
      var g = sendFrom(v, dest),
        top = fx === "reverb" ? 0.9 : 0.8;
      if (role === "out") {
        // l'envoi monte pendant que le sample sort, puis se coupe : la queue reste seule
        g.setValueAtTime(0, T);
        g.linearRampToValueAtTime(top, T + D * 0.5);
        // F5 (« fin moins brute ») : l'envoi se referme en rampe exponentielle (0,3 s), plus en 30 ms
        g.setValueAtTime(top, Math.max(T + D * 0.5, T + D - 0.3));
        g.exponentialRampToValueAtTime(0.001, T + D);
        g.setValueAtTime(0, T + D + 0.01);
      } else {
        // le sample sort de l'effet à mesure qu'il entre
        g.setValueAtTime(top, T);
        g.linearRampToValueAtTime(0, T + D * (fx === "echo" ? 0.6 : 1));
      }
    } catch (_e) {}
  }
  function unplug(v) {
    [v.lv, v.g, v.hp, v.lp].concat(v.sends || []).forEach(function (n) {
      try {
        if (n) n.disconnect();
      } catch (_e) {}
    });
  }
  // lin : niveau de la voix (volume égal, F1) ; les envois d'effets le suivent (pris après lui).
  // F5 : un passe-bas (20 kHz, transparent) après le passe-haut, pour le balayage de filtre et le freinage.
  var LP_OPEN = 22050;
  function voiceNodes(c, lin) {
    var lv = c.createGain(),
      hp = c.createBiquadFilter(),
      lp = c.createBiquadFilter(),
      g = c.createGain();
    lv.gain.value = lin > 0 ? lin : 1;
    hp.type = "highpass";
    hp.frequency.value = 10;
    hp.Q.value = 0.7071;
    lp.type = "lowpass";
    // au repos : grand ouvert (à 20 kHz il rabotait un peu l'extrême aigu en permanence, 02/12)
    lp.frequency.value = LP_OPEN;
    lp.Q.value = 0.7071;
    g.gain.value = 0;
    lv.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    g.connect(bus().in);
    return { lv: lv, hp: hp, lp: lp, g: g };
  }

  // ---------- Volume égal et grilles (F1, 28/11/2026) : public/data/samples-mix.json ----------
  // { version: 1, target_lufs: -14, items: { "<album>|<titre>|<y>": { g, tg, sg, tgd, out } } } :
  // g = gain (dB) des extraits du sample, tg = gain (dB) de la minute de ton morceau, bornés [−12, +6] ;
  // sg / tgd / out : grilles et sortie conseillée (lues par les transitions, lot F4/F5). Chargé seulement
  // quand le moteur du Mix sert ; fichier absent ou faux : aucun réglage (comportement d'avant).
  var mixData = { p: null, items: null };
  function setMixData(j) {
    var out = {};
    if (j && j.version === 1 && j.items && typeof j.items === "object")
      Object.keys(j.items).forEach(function (k) {
        var e = j.items[k];
        if (e && typeof e === "object") out[k] = e;
      });
    mixData.items = out;
    return out;
  }
  function loadMixData() {
    if (mixData.p) return mixData.p;
    mixData.p = getJson("samples-mix.json").then(setMixData, function () {
      return setMixData(null);
    });
    return mixData.p;
  }
  // Fiche d'un sample (son album, son morceau, son identifiant YouTube) ; null si inconnue.
  function mixInfo(s) {
    var m = mixData.items;
    return (m && s && m[s.album + "|" + s.track + "|" + s.y]) || null;
  }
  function dbGain(db) {
    db = Number(db);
    return isFinite(db) ? Math.pow(10, clamp(db, -12, 6) / 20) : 1;
  }
  // Niveau d'une voix : partie de sample (g du sample entendu) ou minute de ton morceau (tg du premier
  // sample de l'enchaînement, celui dont l'extrait tx est joué).
  // Volume (INFRA, 13/12/2026, choix A) : on baisse les samples plutôt que tes morceaux. Ton morceau joue à
  // son vrai niveau (avant : tg le baissait d'environ 5 dB, il paraissait terne). Un sample garde son niveau g
  // (déjà 1 dB sous sa pointe, jamais plus fort) ; si ton morceau est plus bas que la cible (tg > 0), le
  // sample descend d'autant, pour ne pas le couvrir.
  function levelOf(item, sg) {
    if (!item || !mixData.items) return 1;
    if (sg && sg.track) return 1;
    var s = item.chain && sg ? item.chain[sg.ci || 0] || item : item,
      e = mixInfo(s),
      t = mixInfo(item.chain ? item.chain[0] : item);
    if (!e) return 1;
    var lift = t && Number(t.tg) > 0 ? Number(t.tg) : 0;
    return dbGain(Number(e.g) - lift);
  }

  // ---------- Extraits audio (Cloudflare R2) : moteur Web Audio ----------
  // 19/11 : les samples sont joués depuis de courts extraits (AAC, ~s0 − 4 s → s1 + 4 s) au lieu des
  // iframes YouTube : vrais fondus partout (iPhone compris, le gain d'un AudioContext n'est pas bloqué
  // comme <audio>.volume), démarrage au toucher, aucune vidéo affichée. YouTube reste le secours (item
  // sans extrait, ou extrait introuvable). Temps YouTube t → temps dans l'extrait : t − x0.
  var XBASE =
      "https://infra180-api.pages.dev/audio/assets/music/streams/samples/",
    SMPXF = 2, // fondu croisé entre deux samples
    MAXBUF = 4, // extraits décodés gardés en mémoire (dont la minute de ton morceau, M3)
    POOL = 4, // lecteurs <audio> pour la lecture en flux (dont ton morceau, M3), tous débloqués dans le geste
    LOOK = 1.2, // avance (s) avec laquelle une transition est programmée sur l'horloge audio
    LOOK_HIDDEN = 4.5; // page cachée (écran verrouillé, autre app) : minuteurs ralentis, on programme plus tôt
  var eng = {
    ctx: null,
    bufs: {},
    lru: [],
    voices: [],
    cur: null,
    hold: null,
    on: false,
    paused: false,
    armed: false,
    gen: 0,
    tick: 0,
    lastEnd: 0, // instant (horloge audio) où le dernier son entendu s'est tu
  };
  function noop() {}
  function audioCtor() {
    return window.AudioContext || window.webkitAudioContext || null;
  }
  // F1 : latencyHint « playback » (tampons plus grands, moins de calcul ; tout est programmé à l'avance),
  // repli sans option si le navigateur la refuse.
  function newCtx(AC) {
    try {
      return new AC({ latencyHint: "playback" });
    } catch (_e) {}
    try {
      return new AC();
    } catch (_e) {
      return null;
    }
  }
  // F1 : resume() peut ne jamais répondre sur iPhone (WebKit 281566, 291892). Garde de 1,5 s : eng.ownSuspend
  // n'est jamais bloqué ; si le contexte ne repart pas, le Mix se met en pause (une touche relance) et le
  // contexte est recréé au geste suivant (dernier recours). cycle : suspend() puis resume() (« interrupted »).
  var RESUME_GUARD = 1500;
  function resumeCtx(cycle) {
    var c = eng.ctx;
    if (!c || c.state === "running" || c.state === "closed") return;
    var tok = (eng.resTok = (eng.resTok || 0) + 1);
    eng.ownSuspend = true; // la reprise est la nôtre : pas de faux « samples_lock »
    eng.resuming = true;
    var end = function () {
      if (tok !== eng.resTok) return;
      eng.ownSuspend = false;
      eng.resuming = false;
    };
    var done = function () {
      if (tok !== eng.resTok) return;
      setTimeout(end, 50); // après le « statechange » qui suit la promesse
      if (c.state === "running") {
        eng.stuck = false;
        clockTick();
        engTick();
        paintBar();
      }
    };
    try {
      var p =
        cycle && c.state === "interrupted" && typeof c.suspend === "function"
          ? c.suspend().then(function () {
              return c.resume();
            })
          : c.resume();
      if (p && p.then) p.then(done, done);
      else setTimeout(done, 0);
    } catch (_e) {
      setTimeout(done, 0);
    }
    setTimeout(function () {
      if (tok !== eng.resTok || eng.ctx !== c) return;
      end();
      // page cachée (appel, écran verrouillé) : l'iPhone peut garder le contexte arrêté ; on attend le retour
      if (c.state === "running" || document.visibilityState === "hidden") return;
      eng.stuck = true;
      track("samples_lock", { cause: "resume_stuck", ctx: c.state });
      // B15 : bouton sur « pause » mais silence : le Mix se met en pause, une seule touche relance
      if (sheet && !sheet.hidden && (eng.on || trackPhase()) && isPlaying()) {
        engPause();
        paintBar();
      }
    }, RESUME_GUARD);
  }
  // Dernier recours (dans un geste) : contexte jamais reparti → nouveau contexte. Les lecteurs du lot sont
  // liés à l'ancien (createMediaElementSource) : refaits ; les extraits décodés sont gardés.
  function renewCtx() {
    var old = eng.ctx;
    if (!old) return;
    eng.stuck = false;
    eng.gen++;
    clockClear();
    evFlush();
    duo.inWait = null;
    duo.inArmed = false;
    duo.prepped = false;
    duo.tv = null;
    eng.voices.slice().forEach(function (v) {
      try {
        if (v.el) {
          v.el.onended = v.el.onerror = v.el.onplaying = null;
          v.el.pause();
        } else v.s.stop();
      } catch (_e) {}
      unplug(v);
    });
    eng.voices = [];
    eng.cur = null;
    eng.loading = false;
    (eng.pool || []).forEach(function (e) {
      try {
        e.own = true;
        e.el.pause();
        e.el.removeAttribute("src");
      } catch (_e) {}
    });
    eng.pool = [];
    eng.bus = null;
    eng.ctx = null;
    eng.lastEnd = 0;
    try {
      old.onstatechange = null;
      old.close();
    } catch (_e) {}
    track("samples_lock", { cause: "ctx_new", ctx: old.state });
  }
  // À appeler DANS le geste (clic, touche) : sur iPhone, l'AudioContext ne démarre qu'ainsi.
  // gesture : vrai geste de l'utilisateur (le seul moment où un contexte bloqué peut être recréé).
  function ensureCtx(gesture) {
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback"; // ignore le bouton silencieux
    } catch (_e) {}
    var AC = audioCtor();
    if (!AC) return null;
    if (eng.ctx && gesture && (eng.stuck || eng.ctx.state === "closed")) renewCtx();
    if (!eng.ctx) {
      eng.ctx = newCtx(AC);
      if (!eng.ctx) return null;
      // M6 : coupure du contexte venue de l'extérieur (appel, Siri, verrouillage) notée ; au retour, les
      // passages en retard et la position sont relus tout de suite.
      var c0 = eng.ctx,
        last = c0.state;
      c0.onstatechange = function () {
        var s = c0.state;
        if (s === last || !sheet || sheet.hidden) return (last = s);
        last = s;
        if (!eng.ownSuspend) track("samples_lock", { cause: "ctx", ctx: s });
        if (s === "running")
          setTimeout(function () {
            clockTick();
            engTick();
          }, 0);
      };
    }
    if (eng.ctx.state !== "running") {
      resumeCtx(false);
      try {
        // un son vide joué pendant le geste déverrouille la sortie (anciens iOS)
        var s = eng.ctx.createBufferSource();
        s.buffer = eng.ctx.createBuffer(1, 1, 22050);
        s.connect(eng.ctx.destination);
        s.start(0);
      } catch (_e) {}
    }
    unlockPool();
    return eng.ctx;
  }
  // Parties jouées d'un item : ses passages (Samples, Acapella) ou les parties de l'enchaînement (Mix).
  function segsOf(i) {
    if (i.segs) return i.segs;
    if (!i._segs) {
      var S = 0,
        out = [];
      (i.w || i.p || [[i.s0, i.s1]]).forEach(function (q, qi) {
        var x = i.x ? i.x[qi] || null : null,
          a = Number(q && q[0]),
          b = Number(q && q[1]);
        if (!(b > a) && x) {
          a = x[1];
          b = x[1] + x[2];
        }
        if (!(b > a)) return;
        out.push({ y: i.y, s0: a, s1: b, ci: 0, from: S, x: x });
        S += b - a;
      });
      i._segs = out;
    }
    return i._segs;
  }
  function useEng(i) {
    // noX : instant jusqu'auquel l'extrait est mis de côté (échec réseau), plus « toute la session »
    if (!i || st.full || (i.noX && Date.now() < i.noX) || !audioCtor()) return false;
    var segs = segsOf(i);
    return (
      segs.length > 0 &&
      segs.every(function (sg) {
        return !!sg.x;
      })
    );
  }
  function segsLen(segs) {
    return segs.reduce(function (a, sg) {
      return a + sg.s1 - sg.s0;
    }, 0);
  }
  function xUrl(name) {
    return XBASE + encodeURIComponent(name) + ".m4a";
  }
  function decode(ab) {
    var c = eng.ctx || ensureCtx();
    return new Promise(function (res, rej) {
      if (!c) return rej(new Error("no audio"));
      var p = c.decodeAudioData(ab, res, rej); // forme à rappels : anciens Safari
      if (p && p.then) p.then(res, rej);
    });
  }
  // fetch → arrayBuffer → decodeAudioData ; au plus MAXBUF extraits gardés (le plus ancien sort, sauf
  // celui qu'on entend ou qu'on reprendra après une pause). Pas de Range : le service worker laisse passer.
  function getBuf(name, url) {
    var e = eng.bufs[name];
    if (!e) {
      // 23/11/2026 : délai maximum (réseau bloqué = l'extrait ne reste plus « en chargement » sans fin ;
      // l'échec vide l'entrée et la lecture repasse par le secours existant).
      var ac = typeof AbortController === "function" ? new AbortController() : null;
      var limit = ac ? setTimeout(function () { ac.abort(); }, 20000) : 0;
      e = eng.bufs[name] = {
        p: fetch(url || xUrl(name), { mode: "cors", credentials: "omit", signal: ac ? ac.signal : undefined })
          .then(function (r) {
            if (!r.ok) throw new Error("extrait " + r.status);
            return r.arrayBuffer();
          })
          .then(
            function (ab) {
              clearTimeout(limit);
              return ab;
            },
            function (err) {
              clearTimeout(limit);
              throw err;
            }
          )
          .then(decode)
          .then(function (b) {
            e.buf = b;
            return b;
          }),
      };
      e.p.catch(function () {
        if (eng.bufs[name] === e) delete eng.bufs[name];
        var j = eng.lru.indexOf(name);
        if (j >= 0) eng.lru.splice(j, 1);
      });
    }
    var j = eng.lru.indexOf(name);
    if (j >= 0) eng.lru.splice(j, 1);
    eng.lru.push(name);
    var keepNames = eng.voices
      .map(function (v) {
        return v.name;
      })
      .concat(eng.hold ? [eng.hold.name, name] : [name]);
    for (var k = 0; eng.lru.length > MAXBUF && k < eng.lru.length;) {
      var old = eng.lru[k];
      if (keepNames.indexOf(old) >= 0) k++;
      else {
        eng.lru.splice(k, 1);
        delete eng.bufs[old];
      }
    }
    return e.p;
  }
  // Fondu à puissance égale (entrée en sinus, sortie en cosinus), en paliers linéaires sur l'horloge audio.
  function shape(a, b, p) {
    return b > a
      ? a + (b - a) * Math.sin((p * Math.PI) / 2)
      : b + (a - b) * Math.cos((p * Math.PI) / 2);
  }
  function gainAt(v, t) {
    var r = v.gv;
    if (!r) return 1;
    if (r.soft) {
      var q = r.soft;
      if (t <= r.when) return r.from;
      if (t < q.t1) return r.from * Math.cos((((t - r.when) / r.dur) * Math.PI) / 2);
      if (t < q.t2) return q.v1 * Math.pow(0.001 / q.v1, (t - q.t1) / (q.t2 - q.t1));
      return 0;
    }
    if (t <= r.when) return r.from;
    if (t >= r.when + r.dur) return r.to;
    return shape(r.from, r.to, (t - r.when) / r.dur);
  }
  function setCurve(v, from, to, when, dur) {
    var gp = v.g.gain,
      now = eng.ctx.currentTime;
    dur = Math.max(0.02, dur);
    var n = Math.max(16, Math.ceil(dur * 8)); // fondus longs (Mix) : paliers de 1/8 s au plus
    when = Math.max(now, when);
    var nowV = gainAt(v, now);
    // F1 : la valeur réelle du gain à cet instant est figée par le navigateur (cancelAndHoldAtTime) ; le
    // repli recalcule la valeur en JS (petit saut possible si le fil principal est en retard).
    holdParam(gp, now, nowV);
    gp.setValueAtTime(from, Math.max(now, when));
    for (var k = 1; k <= n; k++)
      gp.linearRampToValueAtTime(shape(from, to, k / n), when + (dur * k) / n);
    v.gv = { from: from, to: to, when: when, dur: dur };
  }
  // Temps YouTube entendu par une voix, et instant (horloge audio) où elle atteindra le temps YouTube t.
  function ytNow(v) {
    if (!v) return 0;
    if (v.el) return v.x0 + (v.el.readyState > 0 ? v.el.currentTime : v.off);
    return v.x0 + v.off + played(v, eng.ctx.currentTime);
  }
  function ctxAt(v, t) {
    if (v.el) return eng.ctx.currentTime + (t - ytNow(v));
    return v.rt ? unplayed(v, t - v.x0 - v.off) : v.at + (t - v.x0 - v.off);
  }
  // F6 (28/11) : vitesse calée d'un tampon pendant un passage (rt : r jusqu'à t1, retour linéaire à 1 en t2,
  // posée à partir de t0) : secondes de source jouées entre son départ et t, et l'inverse.
  function rateAt(rt, x) {
    if (x < rt.t0) return 1;
    if (x < rt.t1) return rt.r;
    if (x < rt.t2) return rt.r + ((1 - rt.r) * (x - rt.t1)) / Math.max(1e-6, rt.t2 - rt.t1);
    return 1;
  }
  function played(v, t) {
    var a = v.at,
      rt = v.rt;
    if (t <= a) return 0;
    if (!rt) return t - a;
    var cuts = [a, rt.t0, rt.t1, rt.t2, t]
        .filter(function (x) {
          return x >= a && x <= t;
        })
        .sort(function (x, y) {
          return x - y;
        }),
      sum = 0;
    for (var i = 1; i < cuts.length; i++)
      sum += ((rateAt(rt, cuts[i - 1] + 1e-9) + rateAt(rt, cuts[i] - 1e-9)) / 2) * (cuts[i] - cuts[i - 1]);
    return sum;
  }
  function unplayed(v, d) {
    if (d <= 0) return v.at + d;
    var lo = v.at,
      hi = v.at + d * 1.2 + 1;
    for (var i = 0; i < 48; i++) {
      var mid = (lo + hi) / 2;
      if (played(v, mid) < d) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }
  // 19/11 (INFRA : « ça met énormément de temps à play ») : comme la bibliothèque, le premier son est lu
  // pendant qu'il arrive (élément <audio> branché dans Web Audio pour garder les fondus), au lieu
  // d'attendre le téléchargement complet. Les extraits suivants, préchargés, passent par les tampons.
  var SILENT =
    "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQgAAAAAAAAAAAAAAA==";
  function poolEl(fresh) {
    eng.pool = eng.pool || [];
    if (!fresh)
      for (var i = 0; i < eng.pool.length; i++) if (!eng.pool[i].busy) return eng.pool[i];
    if (eng.pool.length >= POOL || !eng.ctx) return null;
    var el = new Audio();
    el.crossOrigin = "anonymous";
    el.preload = "auto";
    el.setAttribute("playsinline", "");
    var e = { el: el, busy: false, node: null, v: null, own: false };
    try {
      e.node = eng.ctx.createMediaElementSource(el);
    } catch (_e) {
      return null;
    }
    // B4 : lecteur mis en pause de l'extérieur (casque, écran verrouillé, autre app) : le Mix se met en
    // pause et ne repart plus tout seul. Nos propres pauses (fin d'une voix) sont marquées « own ».
    el.addEventListener("pause", function () {
      if (e.own) {
        e.own = false;
        return;
      }
      var v = e.v;
      if (!e.busy || !v || v.done || v !== eng.cur || el.ended || eng.paused || !sheet || sheet.hidden)
        return;
      engPause();
      track("samples_lock", { cause: "el_pause", ctx: ctxState() });
      setTimeout(paintBar, 30);
    });
    eng.pool.push(e);
    return e;
  }
  // Pendant le geste : chaque lecteur du lot joue un son vide, pour que l'iPhone le laisse jouer ensuite seul.
  // Rapport terrain 20/11 (§ 3a, bug 4) : les POOL lecteurs sont tous créés ici, dans le geste (avant, le
  // 3e naissait plus tard, hors geste, et l'iPhone pouvait le refuser).
  function unlockPool() {
    if (!eng.ctx) return;
    while ((eng.pool || []).length < POOL) if (!poolEl(true)) break;
    (eng.pool || []).forEach(function (e) {
      if (e.busy || e.ok) return;
      try {
        e.el.src = SILENT;
        var p = e.el.play();
        e.ok = true;
        if (p && p.then)
          p.then(
            function () {
              if (!e.busy) e.el.pause();
            },
            function () {
              e.ok = false;
            },
          );
      } catch (_e) {}
    });
  }
  // Voix muette (gain 0) : c'est transition() qui l'ouvre, avec la durée et l'effet du passage.
  function startStreamVoice(item, k, ytFrom, when, onFail, sgIn) {
    var c = eng.ctx,
      sg = sgIn || segOf(item, k),
      e = poolEl();
    if (!e) return null;
    e.busy = true;
    var el = e.el,
      nd = voiceNodes(c, levelOf(item, sg)),
      off = Math.max(0, ytFrom - sg.x[1]),
      stopT = null;
    try {
      e.node.disconnect();
    } catch (_e) {}
    e.node.connect(nd.lv);
    var release = function () {
      clearTimeout(stopT);
      e.v = null;
      if (!el.paused) e.own = true;
      try {
        el.pause();
      } catch (_e) {}
      unplug(v);
      try {
        e.node.disconnect();
      } catch (_e) {}
      el.onended = el.onerror = el.onplaying = null;
      e.busy = false;
    };
    var v = {
      el: el,
      lv: nd.lv,
      g: nd.g,
      hp: nd.hp,
      lp: nd.lp,
      item: item,
      k: k,
      sg: sg,
      track: !!sg.track,
      name: sg.key || sg.x[0],
      x0: sg.x[1],
      len: sg.x[2],
      off: off,
      at: when,
      gv: { from: 0, to: 0, when: 0, dur: 0.02 },
      s: {
        stop: function (t) {
          clearTimeout(stopT);
          stopT = setTimeout(function () {
            var j = eng.voices.indexOf(v);
            if (j >= 0) eng.voices.splice(j, 1);
            release();
          }, Math.max(0, (t - c.currentTime) * 1000));
        },
      },
    };
    el.onended = function () {
      var j = eng.voices.indexOf(v);
      if (j >= 0) eng.voices.splice(j, 1);
      release();
      if (eng.cur === v && !v.done) engEnded(v);
    };
    el.onerror = function () {
      if (v.done) return;
      var j = eng.voices.indexOf(v);
      if (j >= 0) eng.voices.splice(j, 1);
      release();
      // B3 : le son qui devait sortir joue encore : il redevient le son en cours (il sortira au prochain essai)
      if (eng.cur === v) eng.cur = v.prev && !v.prev.done ? v.prev : null;
      onFail(v);
    };
    var tStart = Date.now();
    el.onplaying = function () {
      el.onplaying = null;
      v.live = true;
      v.liveT = c.currentTime;
      (v.liveCbs || []).splice(0).forEach(function (fn) {
        try {
          fn();
        } catch (_e) {}
      });
      var ms = Date.now() - tStart;
      if (ms > 1500)
        track("samples_audio_slow", { delta_ms: ms, mode: st.mix ? "mix" : "samples" });
    };
    e.v = v;
    el.src = (sg.url || xUrl(sg.x[0])) + (off > 0.05 ? "#t=" + off.toFixed(2) : "");
    try {
      if (off > 0.05) el.currentTime = off;
    } catch (_e) {}
    var p = el.play();
    if (p && p.catch)
      p.catch(function (err) {
        if (err && err.name === "AbortError") return;
        if (el.onerror) el.onerror();
      });
    eng.voices.push(v);
    return v;
  }
  function startVoice(buf, item, k, ytFrom, when, sgIn) {
    var c = eng.ctx,
      sg = sgIn || segOf(item, k),
      nd = voiceNodes(c, levelOf(item, sg)),
      s = c.createBufferSource();
    s.buffer = buf;
    s.connect(nd.lv);
    var v = {
      s: s,
      lv: nd.lv,
      g: nd.g,
      hp: nd.hp,
      lp: nd.lp,
      item: item,
      k: k,
      sg: sg,
      track: !!sg.track,
      name: sg.key || sg.x[0],
      x0: sg.x[1],
      len: buf.duration,
      off: clamp(ytFrom - sg.x[1], 0, Math.max(0, buf.duration - 0.05)),
      at: when,
      live: true, // tampon décodé : le son part à l'instant prévu
      gv: { from: 0, to: 0, when: 0, dur: 0.02 }, // muette jusqu'à son départ
    };
    s.onended = function () {
      var j = eng.voices.indexOf(v);
      if (j >= 0) eng.voices.splice(j, 1);
      unplug(v);
      if (eng.cur === v && !v.done) engEnded(v);
    };
    s.start(when, v.off);
    eng.voices.push(v);
    return v;
  }
  // force : voix déjà en train de sortir (fondu long du Mix) raccourcie quand tout s'arrête (fermer, pause).
  function fadeOutVoice(v, when, dur, force) {
    if (!v || (v.done && !force)) return;
    if (v.done) {
      var r = v.gv;
      if (r && r.to === 0 && (r.end || r.when + r.dur) <= when + dur) return; // déjà plus court
    }
    v.done = true;
    if (gainAt(v, when) > 0.05) eng.lastEnd = Math.max(eng.lastEnd || 0, when + Math.max(0.02, dur));
    setCurve(v, gainAt(v, when), 0, when, dur);
    try {
      v.s.stop(when + Math.max(0.02, dur) + 0.05);
    } catch (_e) {}
    if (eng.cur === v) eng.cur = null;
  }
  // Coupe tout ce que joue le moteur (fondu de d s, maintenant ou à l'instant « when ») ; les chargements
  // en cours sont oubliés.
  function engHush(d, when) {
    eng.gen++;
    eng.armed = false;
    eng.loading = false;
    if (!eng.ctx) return;
    var t = Math.max(eng.ctx.currentTime, when || 0);
    fxKill(t);
    eng.voices.slice().forEach(function (v) {
      fadeOutVoice(v, t, d, true);
    });
    eng.cur = null;
  }
  function engStop(d) {
    eng.on = false;
    eng.paused = false;
    eng.hold = null;
    engHush(d == null ? 0.15 : d);
  }
  // Joue la partie k de l'item à partir du temps YouTube ytFrom ; le passage avec ce qui joue suit le
  // plan (instant sur l'horloge audio, durée, effet) : voir transition().
  // noStream : lecture en flux refusée (autoplay iPhone, réseau) → on repasse par le tampon décodé.
  function engStart(item, k, ytFrom, plan, noStream) {
    var gen = ++eng.gen,
      sg = segOf(item, k),
      key = sg.key || sg.x[0];
    eng.on = true;
    eng.paused = false;
    eng.hold = null;
    st.ended = false;
    ensureCtx();
    fxGate(true, plan.when); // effets rouverts (coupés à la pause ou à la fermeture)
    pauseMusic(); // le lecteur du site reste en pause pendant les Samples et le Mix
    var ready = !sg.stream && eng.bufs[key] && eng.bufs[key].buf;
    if (ready) plan.pre = true; // extrait déjà en mémoire : départ à l'instant prévu
    // le flux part aussi pendant que le contexte repart (réouverture : resume() en cours) ; avant, le
    // premier son attendait le téléchargement complet de l'extrait (F3, silence au 1er glisser)
    if (
      !ready &&
      (sg.stream || !noStream) &&
      eng.ctx &&
      (eng.ctx.state === "running" || (eng.resuming && eng.ctx.state === "suspended"))
    ) {
      var at0 = Math.max(eng.ctx.currentTime + 0.02, plan.when || 0),
        lead = at0 - eng.ctx.currentTime; // passage programmé à l'avance : le flux part d'autant plus tôt
      if (lead > 0.05) ytFrom = Math.max(sg.x[1], ytFrom - lead);
      // Rapport terrain 20/11 (§ 3a, bug 3) : un refus passager ne bascule plus l'extrait sur YouTube
      // pour toute la session ; on réessaie aussitôt par le tampon (fetch + décodage, sans <audio>).
      var sv = startStreamVoice(
        item,
        k,
        ytFrom,
        at0,
        function (v) {
          if (gen !== eng.gen) return;
          if (k < 0 && sg.stream) return trackFailed(item, v);
          track("samples_audio_retry", { mode: st.mix ? "mix" : "samples" });
          engStart(item, k, Math.max(ytFrom, ytNow(v)), plan, true);
        },
        sg,
      );
      if (sv) {
        // B3 : le son en cours continue jusqu'au premier son de celui-ci (« playing »), puis le passage se
        // joue (avant : fondu joué tout de suite, dans le vide, puis entrée brutale) ; 8 s au plus.
        var prevCur = eng.cur && !eng.cur.done ? eng.cur : null,
          fired = false,
          fire = function () {
            if (fired || gen !== eng.gen) return;
            fired = true;
            sv.prev = null;
            transition(
              { all: true, except: sv, main: prevCur },
              { v: sv },
              plan,
              Math.max(eng.ctx.currentTime + 0.02, plan.when || 0),
            );
          };
        sv.prev = prevCur; // s'il échoue avant son premier son, celui-ci redevient le son en cours
        eng.cur = sv;
        eng.armed = false;
        onLive(sv, fire);
        // bug 11 : toujours aucun son à 8 s (réseau) : plus de fondu dans le vide ; le tampon décodé prend le
        // relais (le son d'avant continue jusqu'à lui)
        setTimeout(function () {
          if (fired || gen !== eng.gen) return;
          if (sv.live || sg.stream) return fire(); // ton morceau sans extrait : pas de tampon possible
          fired = true;
          track("samples_audio_retry", { mode: st.mix ? "mix" : "samples" });
          engStart(item, k, ytFrom, plan, true);
        }, 8000);
        // le flux d'abord : le préchargement du suivant attend que ce son soit bien parti (réseau lent)
        var g0 = gen;
        setTimeout(function () {
          if (g0 === eng.gen) engPreload(item, k);
        }, 4000);
        setTimeout(paintBar, 30);
        return;
      }
    }
    if (sg.stream) {
      // ton morceau sans extrait et aucun lecteur disponible (contexte arrêté) : on réessaie au tour suivant
      eng.loading = false;
      if (k < 0) trackFailed(item);
      return;
    }
    eng.loading = true;
    var t0 = Date.now();
    getBuf(key, sg.url).then(
      function (buf) {
        if (gen !== eng.gen || !sheet || sheet.hidden) return;
        eng.loading = false;
        var at = Math.max(eng.ctx.currentTime + 0.02, plan.when || 0),
          main = eng.cur,
          nv = startVoice(buf, item, k, ytFrom, at, sg);
        transition({ all: true, except: nv, main: main }, { v: nv }, plan, at);
        eng.cur = nv;
        eng.armed = false;
        if (Date.now() - t0 > 1500)
          track("samples_audio_slow", { delta_ms: Date.now() - t0, mode: st.mix ? "mix" : "samples" });
        engPreload(item, k);
        setTimeout(paintBar, 30);
      },
      function () {
        if (gen !== eng.gen) return;
        eng.loading = false;
        if (k < 0) {
          txFailed(item);
          return engStart(item, k, ytFrom, plan);
        }
        engFail(item, k);
      },
    );
  }
  // Précharge ce qui vient après : la partie suivante, sinon le premier extrait du son suivant.
  function engPreload(item, k) {
    var segs = segsOf(item),
      nxt = k >= 0 ? segs[k + 1] : null;
    if (k >= 0 && !nxt && st.mix && item.src) {
      // dernière partie du sample : la minute de ton morceau d'abord (M3, B1), puis le sample suivant
      var ts = trackSeg(item);
      if (!ts.stream)
        getBuf(ts.key, ts.url).catch(function () {
          if (trackSeg(item) === ts) txFailed(item);
        });
    }
    if (!nxt) {
      var list = shownList(),
        n = list[list.indexOf(item) + 1];
      if (n && useEng(n)) nxt = segsOf(n)[0];
    }
    if (nxt && nxt.x) getBuf(nxt.x[0]).catch(noop);
  }
  // Extrait introuvable (404, réseau) : cet item repasse par YouTube, comme avant — 2 minutes au premier
  // échec (le réseau revient), puis pour la session au deuxième.
  function engFail(item, k) {
    if (k < 0) return trackFailed(item);
    track("samples_audio_fail", { mode: st.mix ? "mix" : "samples" });
    item.xFails = (item.xFails || 0) + 1;
    item.noX = item.xFails >= 2 ? Infinity : Date.now() + 120000;
    engStop(0.1);
    if (!sheet || sheet.hidden || st.list[st.pos] !== item) return;
    setCause("fail");
    play(item, true, false, st.mix ? segsOf(item)[k].from : 0);
  }
  // Envois vers les effets coupés et retours fermés (pause, fermeture) : aucune queue après l'arrêt.
  function muteFx() {
    if (!eng.ctx) return;
    var n = eng.ctx.currentTime;
    eng.voices.forEach(function (v) {
      (v.sends || []).forEach(function (s) {
        try {
          holdParam(s.gain, n, s.gain.value);
          s.gain.linearRampToValueAtTime(0, n + 0.04);
        } catch (_e) {}
      });
    });
    fxGate(false);
  }
  function engPause() {
    var v = eng.cur;
    if (v) eng.hold = { item: v.item, k: v.k, t: ytNow(v), name: v.name };
    if (duo.phase === "sample" && duo.inArmed && (!v || !v.track)) {
      // pause pendant l'attente de ton morceau : il sera repréparé à la reprise
      duo.inArmed = false;
      duo.inWait = null;
    }
    if (duo.phase === "sample") {
      duo.prepped = false;
      dropTv();
    }
    muteFx(); // F1 (bug 8) : l'écho et la reverb se taisent avec la musique
    evFlush(); // bug 18 : plus de calque « transition » affiché pendant la pause
    dropView(); // F2 : l'écran montre ce qui est en pause
    engHush(0.08);
    eng.paused = true;
    yt.state = 2;
  }
  function engResume() {
    ensureCtx();
    var h = eng.hold,
      cur = st.list[st.pos];
    if (h && h.item === cur) {
      if (h.k < 0) {
        // ton morceau reprend là où il était
        duo.phase = "track";
        duo.outArmed = false;
      } else if (st.mix) {
        duo.phase = "sample";
        duo.k = h.k;
        duo.end = segsOf(cur)[h.k].s1;
        duo.inArmed = false;
      }
      engStart(h.item, h.k, h.t, planOf("resume", null, null, { dur: 0.08 }));
    } else if (cur) play(cur, false, false, 0);
  }
  function engSeek(item, t) {
    var segs = segsOf(item),
      loc = locate({ segs: segs }, t),
      y = segs[loc.k].s0 + loc.local;
    yt.time = y;
    if (st.mix) {
      duo.k = loc.k;
      duo.end = segs[loc.k].s1;
    }
    if (eng.paused) {
      eng.hold = { item: item, k: loc.k, t: y, name: segs[loc.k].x[0] };
      return;
    }
    engStart(item, loc.k, y, planOf("seek", null, null, { dur: 0.06 }));
  }
  // Fin naturelle de l'extrait sans transition programmée (onglet en arrière-plan…).
  function engEnded(v) {
    eng.cur = null;
    if (st.mix) {
      if (v.track) {
        // ton morceau finit avant sa minute (PHI, MIEL…), ou sortie pas programmée à temps (arrière-plan)
        if (duo.phase === "track" && !duo.outArmed) {
          duo.outArmed = true;
          var cur = st.list[st.pos],
            next = nextOf(cur);
          if (next) play(next, false, true, 0, planOf("out", cur, next, { cause: "ended" }));
          else endOfList(null, eng.ctx.currentTime);
        }
        return;
      }
      if (duo.phase === "sample" && !isLastSeg()) {
        if (!eng.armed) {
          eng.armed = true;
          nextSeg();
        }
      } else if (duo.phase === "sample") mixIn(eng.ctx.currentTime, "ended");
      return;
    }
    if (!eng.armed) engAuto(v);
  }
  // Fin d'un sample (Samples, A cappella) : le suivant entre selon les options du Mix (durée, effet),
  // centré sur la jointure et plafonné par la vraie marge des deux extraits.
  function nextOf(item) {
    var list = shownList();
    return list[list.indexOf(item) + 1];
  }
  function engAuto(v) {
    eng.armed = true;
    var next = nextOf(v.item),
      t = eng.ctx.currentTime;
    if (!next) {
      // M7 : fin de la liste (A cappella) : même fin propre que le Mix, lecture repart du début
      if (eng.cur === v) endOfList(v, Math.max(t, ctxAt(v, v.sg.s1 - 0.5)));
      return;
    }
    if (!useEng(next)) {
      // son suivant sans extrait : YouTube prend le relais à la fin de celui-ci
      clockAt(
        Math.max(t, ctxAt(v, v.sg.s1)),
        function () {
          if (eng.on && st.list[st.pos] === v.item && !eng.paused) play(next);
        },
        "eng",
      );
      return;
    }
    var plan = planOf("smp", v.item, next, { voice: v, k: 0 });
    if (plan.sched) placeSched(plan, v);
    else plan.when = ctxAt(v, v.sg.s1 - plan.dur / 2);
    play(next, false, false, 0, plan);
  }
  // Durée du prochain passage sample → sample (pour l'armer à temps).
  // F5 : avance (s avant la fin de la partie) du premier geste du passage calé, sinon la moitié du fondu.
  function autoDur(v) {
    var next = nextOf(v.item);
    if (!next || !useEng(next)) return SMPXF;
    var p = planOf("smp", v.item, next, { voice: v });
    return p.sched ? 2 * Math.max(0, v.sg.s1 - p.sched.R + p.sched.lead) : p.dur;
  }
  // Toutes les 100 ms : position, puis transitions programmées à l'avance sur l'horloge audio.
  function engTick() {
    if (!eng.ctx || !sheet || sheet.hidden) return;
    if (duo.inWait) inTry();
    if (!eng.on) return;
    var v = eng.cur;
    if (eng.paused || !v || v.item !== st.list[st.pos]) return;
    if (v.track) {
      if (duo.phase === "sample" && duo.outV) yt.time = ytNow(duo.outV); // F2 : barre jamais figée
      return trackTick(v);
    }
    var tp = ytNow(v),
      sg = v.sg,
      last = v.k >= segsOf(v.item).length - 1;
    yt.time = tp;
    yt.state = 1;
    if (st.mix) {
      if (duo.phase !== "sample") return;
      if (!last) {
        if (!eng.armed && sg.s1 - tp < segDur(v) / 2 + look()) {
          eng.armed = true;
          nextSeg();
        }
        return;
      }
      if (duo.inArmed) return;
      // dernière partie : ton morceau se prépare, se recale, puis entre (F5 : transition du Mix calée sur
      // le 1er temps ; avant : pile à la fin du sample, 0,35 s)
      var ip = planOf("in", duo.item, duo.item, { voice: v, cause: "auto" });
      if (ip.sched) placeSched(ip, v);
      var T = ip.sched ? ip.when : ctxAt(v, duo.end - XF),
        P = ip.sched ? ip.sched.inFrom : null,
        left = T - eng.ctx.currentTime;
      if (left < PRELEAD) prepTrack(T, P);
      if (left < 2.5) fixTv(T, P);
      if ((ip.sched ? ip.first : T) - eng.ctx.currentTime < look()) mixIn(T, null, ip.sched ? ip : null);
      return;
    }
    if (eng.armed) return;
    if (!last) {
      var sd = segDur(v);
      if (sg.s1 - tp < sd + look()) {
        eng.armed = true;
        var nk = v.k + 1,
          ns = segsOf(v.item)[nk],
          pl = planOf("seg", v.item, v.item, { dur: SEGXF, k: nk, voice: v, cause: "auto" });
        var ld = segLead(sg, v, pl.dur);
        pl.when = pl.want = Math.max(eng.ctx.currentTime + 0.02, ctxAt(v, sg.s1 - ld));
        engStart(v.item, nk, Math.max(ns.x[1], ns.s0 - ld), pl);
        track("samples_part", { k: nk, n: segsOf(v.item).length });
      }
      return;
    }
    // dernier passage : la transition est armée LOOK s avant son début (au plus 6 s avant la jointure)
    if (sg.s1 - tp < autoDur(v) / 2 + look()) engAuto(v);
  }
  // M6 : avance de programmation des passages. Page cachée (iPhone verrouillé, autre app, onglet en
  // arrière-plan) : les minuteurs ne passent plus que toutes les secondes (ou moins) ; les passages sont
  // alors posés plus tôt sur l'horloge audio, qui, elle, continue de tourner.
  function look() {
    return document.visibilityState === "hidden" ? LOOK_HIDDEN : LOOK;
  }
  // Durée du prochain passage entre deux parties (pour l'armer à temps).
  function segDur(v) {
    return planOf("seg", v.item, v.item, { dur: SEGXF, k: v.k + 1, voice: v }).dur;
  }
  // Retour sur la page (iPhone : contexte « interrupted » après verrouillage ou arrière-plan) : on relance.
  // B5 / M6 : « interrupted » reste parfois bloqué (WebKit 281955, 283419) : suspend() puis resume() ;
  // puis les tâches en retard et la position sont relues tout de suite, sans attendre le prochain tour.
  var hiddenAt = 0;
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      hiddenAt = Date.now();
      // M6 : avant que les minuteurs ralentissent, le prochain passage proche est posé sur l'horloge audio
      if (sheet && !sheet.hidden) engTick();
      return;
    }
    if (document.visibilityState !== "visible" || !eng.ctx || !sheet || sheet.hidden)
      return;
    var c = eng.ctx,
      away = hiddenAt ? Date.now() - hiddenAt : 0;
    hiddenAt = 0;
    var again = function () {
      clockTick();
      engTick();
      paintBar();
    };
    if (c.state !== "running") resumeCtx(true); // F1 : avec garde (resume() peut ne jamais répondre)
    again();
    if (away > 1000) track("samples_resync", { late_ms: away, dropped: 0 });
    msSync(true); // F1 : la Media Session du Mix reprend la main (le site la repose au retour)
  });
  // F1 : PWA rouverte depuis le cache (pageshow) ; toucher n'importe où pendant que le contexte est
  // arrêté : relance dans le geste (contexte recréé s'il ne répondait plus).
  window.addEventListener("pageshow", function (e) {
    if (e && e.persisted && eng.ctx && sheet && !sheet.hidden && eng.ctx.state !== "running")
      resumeCtx(true);
  });
  // ---------- Media Session du lecteur Samples / Mix (F1, 28/11/2026) ----------
  // Écran verrouillé, casque, centre de contrôle : titre du son entendu (sample ou ton morceau), pochette,
  // lecture/pause, suivant/précédent et position pilotent le Mix tant que son lecteur est ouvert. À la
  // fermeture : les infos du lecteur du site reviennent, ses boutons repassent à son lecteur (il repose
  // ses propres commandes au morceau suivant). Rien dans app.js.
  var ms = { on: false, saved: null, savedState: "", at: 0, hAt: 0, key: "", state: "" };
  function msApi() {
    try {
      return navigator.mediaSession || null;
    } catch (_e) {
      return null;
    }
  }
  function msSet(m, action, fn) {
    try {
      m.setActionHandler(action, fn);
    } catch (_e) {}
  }
  function msHandlers(mix) {
    var m = msApi();
    if (!m || typeof m.setActionHandler !== "function") return;
    if (mix) {
      msSet(m, "play", function () {
        if (!isPlaying()) toggle();
      });
      msSet(m, "pause", function () {
        if (isPlaying()) toggle();
      });
      msSet(m, "nexttrack", function () {
        step(1);
      });
      msSet(m, "previoustrack", function () {
        prev();
      });
      msSet(m, "seekto", function (d) {
        var b = barState();
        if (!b || !d || !isFinite(d.seekTime)) return;
        setCause("seek");
        seekTo(clamp(d.seekTime, 0, b.T));
      });
      return;
    }
    var site = function (sel, want) {
      return function () {
        var a = audioEl();
        if (want != null && a && a.paused !== want) return; // play : seulement s'il est en pause, etc.
        var b = document.querySelector(sel);
        if (b && typeof b.click === "function") b.click();
      };
    };
    msSet(m, "play", site("[data-transport-toggle]", true));
    msSet(m, "pause", site("[data-transport-toggle]", false));
    msSet(m, "nexttrack", site("[data-transport-next]"));
    msSet(m, "previoustrack", site("[data-transport-prev]"));
    msSet(m, "seekto", null);
  }
  function msSync(force) {
    var m = msApi();
    if (!m || !sheet || sheet.hidden) return;
    var c = current();
    if (!c) return;
    if (!ms.on) {
      ms.on = true;
      try {
        ms.saved = m.metadata || null;
        ms.savedState = m.playbackState || "";
      } catch (_e) {}
      ms.key = "";
      force = true;
    }
    var state = c.playing ? "playing" : "paused",
      key = [c.title, c.artist, c.cover].join("|"),
      t = Date.now();
    if (!force && key === ms.key && state === ms.state && t - ms.at < 1000) return;
    ms.at = t;
    // le site repose ses commandes à son retour (visibilité, son lecteur) : on les reprend, sans excès
    if (force || t - ms.hAt > 5000) {
      ms.hAt = t;
      msHandlers(true);
    }
    if (key !== ms.key && typeof window.MediaMetadata === "function") {
      ms.key = key;
      try {
        m.metadata = new window.MediaMetadata({
          title: c.title || "",
          artist: c.artist || "",
          album: (c.mode === "mix" ? "Mix · " : "Samples · ") + (c.track || ""),
          artwork: c.cover ? [{ src: c.cover, sizes: "512x512" }] : [],
        });
      } catch (_e) {}
    }
    if (state !== ms.state || force) {
      ms.state = state;
      try {
        m.playbackState = state;
      } catch (_e) {}
    }
    var b = barState();
    if (b && b.T > 0 && typeof m.setPositionState === "function")
      try {
        m.setPositionState({ duration: b.T, position: clamp(b.t, 0, b.T), playbackRate: 1 });
      } catch (_e) {}
  }
  function msOff() {
    var m = msApi();
    if (!m || !ms.on) return;
    ms.on = false;
    ms.key = ms.state = "";
    try {
      m.metadata = ms.saved;
      m.playbackState = ms.savedState || "paused";
    } catch (_e) {}
    ms.saved = null;
    msHandlers(false);
  }
  ["touchend", "click"].forEach(function (type) {
    document.addEventListener(
      type,
      function () {
        if (sheet && !sheet.hidden && eng.ctx && eng.ctx.state !== "running") ensureCtx(true);
      },
      true,
    );
  });

  // ---------- API pour l'interface (page Mix, menu ⋯ du lecteur) ----------
  function getOptions() {
    var C = core(),
      o = mixOpts();
    return {
      dur: o.dur,
      fx: o.fx,
      defaults: { dur: C.DEFAULTS.dur, fx: C.DEFAULTS.fx },
      durations: C.DURATIONS.slice(),
      effects: C.EFFECTS.slice(),
      // M3 : ton morceau passe par le moteur : fondus et effets partout, iPhone compris
      trackFades: true,
    };
  }
  function setOptions(o) {
    var C = core(),
      cur = mixOpts(),
      next = { dur: cur.dur, fx: cur.fx };
    if (o && o.dur != null) next.dur = normOpt(o.dur, C.DURATIONS) || cur.dur;
    if (o && o.fx != null) next.fx = normOpt(o.fx, C.EFFECTS) || cur.fx;
    pref.mixo = next;
    save();
    if (next.dur !== cur.dur) track("samples_mix_opt", { opt: "dur", choice: next.dur });
    if (next.fx !== cur.fx) track("samples_mix_opt", { opt: "fx", choice: next.fx });
    var out = getOptions();
    try {
      document.dispatchEvent(new CustomEvent("samples:options", { detail: out }));
    } catch (_e) {}
    return out;
  }
  // false = option à griser. iPhone (volume de ton morceau bloqué) : dans le Mix, ton morceau est coupé
  // net et le sample entre en OVERLAP s au plus, donc seules « Aucune » et les effets restent vrais.
  function supports(kind, value) {
    var C = core();
    if (kind === "fx") return !!normOpt(value, C.EFFECTS);
    if (kind !== "dur") return false;
    return !!normOpt(value, C.DURATIONS); // M5 : plus rien de grisé sur iPhone
  }
  // Ce qu'on entend maintenant (aucune donnée privée), pour l'interface ; null si le lecteur est fermé.
  function current() {
    return inView(currentRaw);
  }
  function currentRaw() {
    var cur = st.list[st.pos];
    if (!sheet || sheet.hidden || !cur) return null;
    var inTrack = trackPhase(),
      smp = curSample() || cur;
    return {
      mode: st.mix ? "mix" : pref.sec === "voix" ? "voix" : "samples",
      phase: inTrack ? "track" : "sample",
      title: inTrack ? cur.track : smp.t,
      artist: inTrack ? "INFRA" : smp.a,
      track: cur.track,
      album: cur.album,
      bpm: bpmOf(cur),
      tempo: inTrack ? Number(cur.tb) || 0 : smpTempo(smp),
      cover:
        inTrack || !(eng.on || st.cued) ? assetUrl(cur.cover) : smpCover(smp, cur),
      playing: isPlaying(),
    };
  }
  function resetOptions() {
    var C = core();
    return setOptions({ dur: C.DEFAULTS.dur, fx: C.DEFAULTS.fx });
  }
  // Le prochain passage tel qu'il sera joué (durée, effet réel), sans rien lancer ; null si aucun.
  function nextTransition() {
    var cur = st.list[st.pos];
    if (!sheet || sheet.hidden || !cur) return null;
    var next = nextOf(cur);
    if (!next) return null;
    var p = st.mix
      ? planOf("out", cur, next, { voice: eng.cur && eng.cur.track ? eng.cur : null })
      : planOf("smp", cur, next, {
          voice: eng.cur && eng.cur.item === cur ? eng.cur : null,
        });
    return {
      kind: p.kind,
      dur: p.dur,
      fx: p.fx,
      picked: p.picked,
      fromBpm: p.fromBpm,
      toBpm: p.toBpm,
      toCover: p.toCover,
    };
  }
  // « Écouter la transition » : saute 6 s avant la prochaine transition (Mix : fin de la minute de ton
  // morceau ; Samples : jointure avec le sample suivant, moins la moitié du fondu).
  function previewTransition() {
    var cur = st.list[st.pos];
    if (!sheet || sheet.hidden || !cur) return null;
    ensureCtx(true);
    if (st.cued) {
      toggle();
      return null;
    }
    var nt = nextTransition(),
      b = barState(),
      was = isPlaying();
    if (!b || !b.T) return null;
    var t = st.mix
      ? b.T - Math.max(6, (nt ? nt.dur / 2 : 0) + 3) // un peu avant le début du passage
      : b.T - (nt ? nt.dur / 2 : 0) - 6;
    setCause("try");
    seekTo(Math.max(0, t));
    // Mix : le saut dans ton morceau le lance déjà ; Samples en pause : on reprend à la nouvelle place
    if (!st.mix && !was) toggle();
    track("samples_mix_try", {
      fx: nt ? nt.fx : "",
      dur_s: nt ? Math.round(nt.dur * 10) / 10 : 0,
    });
    return nt;
  }
  // Pochette affichée à la place de la vidéo : celle du sample (assets/samples/<y>.webp) si elle existe.
  function smpCover(smp, cur) {
    return smp && smp.c
      ? assetUrl("assets/samples/" + smp.y + ".webp")
      : assetUrl(cur.cover);
  }

  // Glisser vers le bas pour fermer, comme le grand lecteur (INFRA, 19/11). Seulement quand le panneau est
  // tout en haut, jamais depuis la barre de lecture ni les tris ; suit le doigt, ferme au-delà de 110 px
  // ou sur un geste rapide.
  function bindSwipeClose() {
    var panel = $(".sx-panel", sheet),
      y0 = null,
      x0 = 0,
      t0 = 0,
      dy = 0,
      live = false;
    var reset = function (anim) {
      panel.style.transition = anim ? "transform .22s ease" : "";
      panel.style.transform = "";
      y0 = null;
      dy = 0;
      live = false;
    };
    panel.addEventListener(
      "touchstart",
      function (e) {
        if (e.touches.length !== 1 || panel.scrollTop > 2) return (y0 = null);
        var t = e.target;
        if (t.closest && t.closest("[data-smp-bar],.sx-ctr,input,a")) return (y0 = null);
        y0 = e.touches[0].clientY;
        x0 = e.touches[0].clientX;
        t0 = Date.now();
        dy = 0;
        live = false;
      },
      { passive: true },
    );
    panel.addEventListener(
      "touchmove",
      function (e) {
        if (y0 == null) return;
        if (e.touches.length !== 1) return reset(true);
        var d = e.touches[0].clientY - y0,
          dx = Math.abs(e.touches[0].clientX - x0);
        if (!live) {
          if (d < 8 || dx > d) {
            if (d < -4 || dx > 12) y0 = null;
            return;
          }
          live = true;
        }
        dy = Math.max(0, d);
        if (e.cancelable) e.preventDefault();
        panel.style.transition = "";
        panel.style.transform = "translateY(" + dy.toFixed(1) + "px)";
      },
      { passive: false },
    );
    var end = function () {
      if (y0 == null) return;
      var fast = live && dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.6;
      if (live && (dy > 110 || fast)) {
        track("samples_swipe_close", {});
        reset(false);
        close();
      } else reset(true);
    };
    panel.addEventListener("touchend", end);
    panel.addEventListener("touchcancel", function () {
      reset(true);
    });
  }
  function onSheetClick(e) {
    ensureCtx(true);
    dropView(true); // F2 : un geste agit sur ce que fait le moteur, l'écran le rejoint
    var t = e.target;
    if (t === sheet || (t.closest && t.closest("[data-smp-close]")))
      return close();
    if (!t.closest) return;
    var row = t.closest("[data-smp-i]");
    if (row) {
      setCause("pick");
      return play(st.list[Number(row.getAttribute("data-smp-i"))]);
    }
    if (t.closest("[data-smp-prev]")) return prev();
    if (t.closest("[data-smp-next]")) return step(1);
    if (t.closest("[data-smp-pp]") || t.closest("[data-smp-replay]")) return toggle();
    if (t.closest("[data-smp-goto]")) return goToTrack(st.list[st.pos]);
    if (t.closest("[data-smp-howf]")) {
      howOpen = !howOpen;
      try {
        localStorage.setItem("infra.samples.how", howOpen ? "1" : "0");
      } catch (_e) {}
      var hb = $("[data-smp-how]", sheet);
      hb.classList.toggle("open", howOpen);
      t.closest("[data-smp-howf]").setAttribute("aria-expanded", howOpen ? "true" : "false");
      track("samples_how", { to: howOpen ? "open" : "closed" });
      return;
    }
    var yr = t.closest("[data-smp-year]");
    if (yr && st.album) return openYears(st.album, yr.getAttribute("data-smp-year"), yr);
    // « Sample » : le sample reprend au début ; nom du morceau : saut à ton morceau (INFRA, 19/11).
    var jump = t.closest("[data-smp-jump]");
    if (jump) {
      var cj = st.list[st.pos];
      if (!cj) return;
      var to = jump.getAttribute("data-smp-jump");
      track("samples_jump", { to: to === "1" ? "track" : "sample" });
      setCause("jump");
      if (to === "1") {
        // F5 (geste n° 1 d'INFRA) : ton morceau au même endroit musical que le sample entendu
        var mt = musicalTrackPos(cj);
        if (mt != null) {
          dropNext();
          jumpToTrack(cj, mt);
          return paintBar();
        }
        return seekTo(cj.S || Math.max(1, cj.s1 - cj.s0));
      }
      var ci = Number(to.slice(1)) || 0,
        first = (cj.segs || []).filter(function (sg) {
          return sg.ci === ci;
        })[0];
      if (trackPhase()) {
        var ms0 = musicalSamplePos(cj, ci);
        return jumpToSample(cj, ms0 != null ? ms0 : first ? first.from : 0);
      }
      return seekTo(first ? first.from : 0);
    }
    var sb = t.closest("[data-smp-sortv]");
    if (sb)
      return setSortHere(pickSort(st.sort, sb.getAttribute("data-smp-sortv")));
  }

  // Clics dans l'onglet Samples
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest || !data) return;
    var sec = t.closest("[data-smp-sec]");
    if (sec) {
      var want = sec.getAttribute("data-smp-sec");
      pref.sec = want === "mix" ? "mix" : "samples";
      save();
      track("samples_section", { sec: pref.sec });
      return rerender();
    }
    var sb = t.closest("[data-smp-sortv]");
    if (sb && sb.getAttribute("data-smp-sortscope") === "all") {
      var mixNow = pref.sec === "mix";
      var v = pickSort(
        sortFor(mixNow, "all"),
        sb.getAttribute("data-smp-sortv"),
      );
      setSort(mixNow, "all", v);
      track("samples_sort", { sort: v, scope: "all", mode: pref.sec });
      return rerender();
    }
    var mxb = t.closest("[data-smp-mix]");
    if (mxb || (t.closest("[data-smp-all]") && pref.sec === "mix")) {
      var md = mixDef(mxb ? mxb.getAttribute("data-smp-mix") : "all"),
        pile = mixPiles[md.k],
        top = pile && pile.order[0];
      if (top && top.chain) top = top.chain[0];
      delete mixPiles[md.k]; // prochain retour sur la page : nouvelle pile
      return startMix(md, top, "samples");
    }
    if (t.closest("[data-smp-all]")) {
      return open(
        all().filter(keep(false, secVoix())),
        pref.sec === "voix" ? "Les chansons d’origine" : "Tous les samples",
        "all",
      );
    }
    var cur =
      albumView != null && !(sheet && sheet.contains(t))
        ? data.albums[albumView]
        : null;
    if (cur) {
      if (t.closest("[data-smp-back]")) return backToGrid("button");
      var yr = t.closest("[data-smp-year]");
      if (yr) {
        e.preventDefault();
        e.stopPropagation();
        return openYears(cur, yr.getAttribute("data-smp-year"), yr);
      }
      var ys = t.closest("[data-smp-years]");
      if (ys) return openYears(cur, null, ys);
      if (pairClick(t, cur)) return;
      var it = t.closest("[data-smp-item]");
      if (it) return openAlbumAt(cur, cur.items[+it.getAttribute("data-smp-item")]);
      var tr = t.closest("[data-smp-track]");
      if (tr) {
        var first = cur.items.filter(function (i) {
          return i.track === tr.getAttribute("data-smp-track");
        })[0];
        return goToTrack(first);
      }
      if (t.closest("[data-smp-aplay]")) return openAlbumAt(cur, null);
      if (t.closest("[data-smp-amix]")) return openAlbumAt(cur, null, true);
      if (t.closest("[data-smp-ashuf]")) {
        setSort(false, "album", "shuffle");
        return openAlbumAt(cur, null);
      }
    }
    var wt = t.closest("[data-smp-wall]");
    if (wt && data) {
      var wk = wt.getAttribute("data-smp-wall").split(":"),
        wa = data.albums[+wk[0]];
      if (wa) {
        track("samples_album", { sec: "wall" });
        return openAlbumAt(wa, wa.items[+wk[1]]);
      }
    }
    var al = t.closest("[data-smp-album]");
    if (al) {
      // Toucher un album ouvre sa page (navigation) ; toucher une ligne ouvre le plein écran (T40).
      track("samples_album", { sec: pref.sec });
      openAlbumPage(Number(al.getAttribute("data-smp-album")), al);
    }
  });
  // ---------- Navigation mur ↔ page d'album (INFRA, 29/11, V13-V16) ----------
  // Ouvrir un album crée une étape d'historique (même adresse) : le retour du navigateur, le bord gauche
  // de l'iPhone, « ‹ Samples », Échap et le glisser vers la droite ramènent tous au mur, à la même place,
  // l'album quitté éclairé un instant. L'album ouvert survit à un rechargement (mise à jour, iPhone).
  var wallBack = null, // { ai, off } : l'album touché et sa hauteur à l'écran, pour revenir au même endroit
    navVia = "",
    LIVE_KEY = "infra.samples.live",
    LIVE_MS = 30 * 60 * 1000,
    restored = false;
  function saveLive() {
    try {
      localStorage.setItem(
        LIVE_KEY,
        JSON.stringify({ album: albumView != null && data && data.albums[albumView] ? data.albums[albumView].title : null, at: Date.now() }),
      );
    } catch (_e) {}
  }
  function albumIndex(title) {
    if (!data || !title) return -1;
    for (var k = 0; k < data.albums.length; k++) if (same(data.albums[k].title, title)) return k;
    return -1;
  }
  function histAlbum() {
    var h = history.state;
    return h && typeof h === "object" && h.smpAlbum != null ? h.smpAlbum : null;
  }
  function pushAlbum(ai) {
    try {
      history.pushState(Object.assign({}, history.state || {}, { smpAlbum: ai }), "", location.href);
    } catch (_e) {}
  }
  function restoreOnce() {
    if (restored || !data) return;
    restored = true;
    var ai = -1,
      via = "";
    var m = /^#samples\/(.+)$/.exec(location.hash || "");
    try {
      var nav = performance.getEntriesByType("navigation")[0],
        type = nav ? nav.type : "navigate",
        reload = type === "reload",
        live = JSON.parse(localStorage.getItem(LIVE_KEY) || "null");
      if (m && !reload) {
        ai = albumIndex(decodeURIComponent(m[1]));
        via = "link";
      } else if (live && (reload || (type === "navigate" && Date.now() - live.at < LIVE_MS))) {
        ai = albumIndex(live.album);
        via = "restore";
      }
    } catch (_e) {}
    if (ai < 0 && m) {
      try {
        ai = albumIndex(decodeURIComponent(m[1]));
        via = "link";
      } catch (_e) {}
    }
    // Une étape d'album gardée d'avant le rechargement appartient à l'ancienne page : y revenir rechargerait
    // tout. On l'efface et on en crée une neuve, pour que « retour » reste instantané.
    if (histAlbum() != null) {
      try {
        var hs = Object.assign({}, history.state);
        delete hs.smpAlbum;
        history.replaceState(hs, "", location.href);
      } catch (_e) {}
    }
    if (ai < 0 || albumView != null) return;
    albumView = ai;
    pushAlbum(ai);
    track("samples_nav", { to: "album", trigger: via });
  }
  function openAlbumPage(ai, from) {
    if (!data || !data.albums[ai]) return;
    closeYears();
    var r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
    wallBack = { ai: ai, off: r ? r.top : 80 };
    albumView = ai;
    saveLive();
    if (histAlbum() == null) pushAlbum(ai);
    track("samples_nav", { to: "album", trigger: "tap" });
    rerender();
    if (lastPanel && lastPanel.scrollIntoView) lastPanel.scrollIntoView({ block: "start" });
  }
  // via : button, escape, swipe (les gestes passent par l'historique) ; history = déjà revenu dans l'historique.
  function backToGrid(via) {
    if (via !== "history" && histAlbum() != null) {
      navVia = via || "button";
      try {
        history.back();
        return;
      } catch (_e) {}
    }
    closeYears();
    var prev = albumView;
    albumView = null;
    saveLive();
    track("samples_nav", { to: "wall", trigger: via === "history" ? navVia || "history" : via || "button" });
    navVia = "";
    if (!lastPanel || !lastPanel.isConnected || document.body.getAttribute("data-bib-view") !== "samples") return;
    rerender();
    var g = prev != null && lastPanel.querySelector('[data-smp-wg="' + prev + '"]');
    if (!g) return;
    var off = wallBack && wallBack.ai === prev ? wallBack.off : 80;
    window.scrollTo(0, Math.max(0, g.getBoundingClientRect().top + window.scrollY - off));
    g.classList.add("sx-hl");
    window.setTimeout(function () {
      g.classList.remove("sx-hl");
    }, 1400);
  }
  window.addEventListener("popstate", function () {
    var h = histAlbum();
    if (h == null && albumView != null) backToGrid("history");
    else if (h != null && albumView == null && data && data.albums[h] && document.body.getAttribute("data-bib-view") === "samples") {
      // « Avancer » du navigateur : la page de l'album revient.
      albumView = h;
      saveLive();
      track("samples_nav", { to: "album", trigger: "history" });
      rerender();
    }
  });
  // Échap remonte d'un niveau : la carte des années, puis la page de l'album vers la grille.
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || (sheet && !sheet.hidden)) return;
    if (yp) {
      closeYears();
      e.preventDefault();
    } else if (albumView != null && lastPanel && lastPanel.isConnected) {
      backToGrid("escape");
      e.preventDefault();
    }
  });

  function same(x, y) {
    var n = function (v) {
      return String(v || "")
        .normalize("NFC")
        .trim()
        .toLocaleUpperCase("fr");
    };
    return n(x) === n(y);
  }
  // Afficher les samples d'un morceau (avec les voix), pour le futur clic droit › Afficher les samples.
  // startIndex (Crédits, 27/11) : le sample touché passe en premier ; sinon l'ordre d'entrée dans le morceau.
  function openTrack(albumTitle, trackTitle, startIndex) {
    ensureCtx(true); // encore dans le geste (clic droit › Afficher les samples)
    return load().then(function () {
      // Le grand lecteur écrit titres et albums en majuscules (« HE 4.0026 », « V-23Π56 ») : comparaison sans casse.
      var a = data.albums.filter(function (x) {
        return same(x.title, albumTitle);
      })[0];
      if (!a) return false;
      var items = a.items.filter(function (i) {
        return same(i.track, trackTitle);
      });
      if (!items.length) return false;
      var sec = pref.sec,
        start = items[startIndex] || null;
      // une voix ne s'enchaîne pas avec le morceau (mode Samples) : elle s'écoute seule, comme dans Acapella
      pref.sec = start && start.v ? "voix" : "samples";
      open(items, trackTitle, "track", a, true, false, start);
      pref.sec = sec;
      return true;
    });
  }

  // 23/11/2026 : clic droit › « Samples de l'album » depuis tout le site (carte, page, ligne d'album).
  function openAlbum(albumTitle) {
    ensureCtx(true);
    return load().then(function () {
      var a = data.albums.filter(function (x) {
        return same(x.title, albumTitle);
      })[0];
      if (!a || !albumItems(a).length) return false;
      openAlbumAt(a, 0, false);
      return true;
    });
  }

  // ---------- Clic droit (Mac) et appui long (iPhone) sur tout ce qui se touche (INFRA, 21/11, T55) ----------
  // Même menu que le reste du site (.ta-menu de track-actions.js) : sur ordinateur à côté du pointeur,
  // sur iPhone en feuille du bas. Chaque élément a ses actions ; partout ailleurs, rien (menu du navigateur).
  var cmenu = null;
  var IC = {
    play: PLAY,
    hook: HOOK,
    mix: INF_IC,
    years: YEARS_IC,
    shuf: SORT_ICON.shuffle,
    open: svg('<path d="M9 5l7 7-7 7"/>', LINE),
    tab: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', LINE),
    dl: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', LINE),
    link: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', LINE),
    yt: svg('<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z"/>', LINE),
    // crédits : une fiche avec trois lignes
    credits: svg('<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>', LINE),
  };
  function sayMsg(m) {
    var t = document.getElementById("infraTrackToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "infraTrackToast";
      t.className = "ta-toast";
      t.setAttribute("role", "status");
      t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }
    t.textContent = m;
    t.classList.add("is-on");
    clearTimeout(t.__sx);
    t.__sx = setTimeout(function () {
      t.classList.remove("is-on");
    }, 2200);
  }
  function copyLink(hash) {
    var url = location.origin + location.pathname + (hash || "#samples");
    var done = function (ok) {
      sayMsg(ok ? "Lien copié" : "Copie impossible");
    };
    try {
      navigator.clipboard.writeText(url).then(
        function () {
          done(true);
        },
        function () {
          done(false);
        },
      );
    } catch (_e) {
      done(false);
    }
  }
  function openTab(url) {
    var a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function dlFile(url, name) {
    var a = document.createElement("a");
    a.href = url;
    a.download = name || "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function ytUrl(i) {
    return "https://www.youtube.com/watch?v=" + encodeURIComponent(i.y) + (isFinite(i.s0) ? "&t=" + Math.floor(i.s0) + "s" : "");
  }
  function ctxFor(t) {
    var el, a, i;
    if ((el = t.closest("[data-smp-album]")) && data) {
      a = data.albums[+el.getAttribute("data-smp-album")];
      if (!a) return null;
      return {
        head: [a.title, albumItems(a).length + " samples"],
        kind: "album",
        items: [
          ["Ouvrir", IC.open, function () { el.click(); }],
          ["Lire", IC.play, function () { openAlbumAt(a, null); }],
          ["Aléatoire", IC.shuf, function () { setSort(false, "album", "shuffle"); openAlbumAt(a, null); }],
          ["Mix de l’album", IC.mix, function () { openAlbumAt(a, null, true); }],
          ["Les années des samples", IC.years, function () { openYears(a, null, el); }],
          ["Télécharger la pochette", IC.dl, function () { dlFile(assetUrl(a.cover), a.title + ".webp"); }],
          ["Copier le lien", IC.link, function () { copyLink("#samples/" + encodeURIComponent(a.title)); }],
        ],
      };
    }
    var cur = albumView != null && data ? data.albums[albumView] : st.album;
    if ((el = t.closest("[data-smp-item]")) && cur) {
      i = cur.items[+el.getAttribute("data-smp-item")];
      if (!i) return null;
      return {
        head: [i.t, who(i)],
        kind: "sample",
        items: [
          ["Lire", IC.play, function () { openAlbumAt(cur, i); }],
          ["Écouter " + i.track + ", qui le reprend", IC.hook, function () { goToTrack(i); }],
          i.an ? ["Les samples de " + i.an, IC.years, function () { openYears(cur, i.an, el); }] : null,
          ["Ouvrir sur YouTube", IC.yt, function () { openTab(ytUrl(i)); }],
          ["Copier le lien", IC.link, function () { copyLink(); }],
        ],
      };
    }
    if ((el = t.closest("[data-smp-track]")) && cur) {
      var tt = el.getAttribute("data-smp-track"),
        its = cur.items.filter(function (x) {
          return x.track === tt;
        });
      return {
        head: [tt, cur.title],
        kind: "track",
        items: [
          ["Lire " + tt, IC.play, function () { goToTrack(its[0]); }],
          ["Écouter ses samples", IC.hook, function () { openAlbumAt(cur, its[0]); }],
          ["Mix du morceau", IC.mix, function () { openAlbumAt(cur, its[0], true); }],
          ["Copier le lien", IC.link, function () { copyLink(); }],
        ],
      };
    }
    if ((el = t.closest(".sx-acov")) && cur) {
      return {
        head: [cur.title, ""],
        kind: "cover",
        items: [
          ["Lire", IC.play, function () { openAlbumAt(cur, null); }],
          ["Mix de l’album", IC.mix, function () { openAlbumAt(cur, null, true); }],
          ["Les années des samples", IC.years, function () { openYears(cur, null, el); }],
          ["Télécharger la pochette", IC.dl, function () { dlFile(assetUrl(cur.cover), cur.title + ".webp"); }],
          ["Ouvrir la pochette dans un nouvel onglet", IC.tab, function () { openTab(assetUrl(cur.cover)); }],
          ["Copier le lien", IC.link, function () { copyLink(); }],
        ],
      };
    }
    // F5 (28/11, V20 validé par INFRA) : légende de la barre du Mix. Nom de ton morceau → ses crédits ;
    // nom du sample → écouter l'original (Spotify, Apple Music, YouTube).
    if ((el = t.closest("[data-smp-leg] [data-smp-jump]")) && st.list[st.pos]) {
      var lc = st.list[st.pos],
        lj = el.getAttribute("data-smp-jump");
      if (lj === "1")
        return {
          head: [lc.track, lc.album],
          kind: "player",
          items: [
            lc.slug && lc.tn ? ["Crédits", IC.credits, function () { openTrackCredits(lc); }] : null,
            ["Aller à " + lc.track, IC.hook, function () { el.click(); }],
            ["Copier le lien", IC.link, function () { copyLink(); }],
          ],
        };
      var ls = lc.chain ? lc.chain[Number(lj.slice(1)) || 0] || lc : lc,
        lq = encodeURIComponent((ls.t || "") + " " + (ls.a || ""));
      return {
        head: [ls.t, who(ls)],
        kind: "player",
        items: [
          ["Écouter l’original dans Spotify", IC.tab, function () { openTab("https://open.spotify.com/search/" + lq); }],
          ["Écouter l’original dans Apple Music", IC.tab, function () { openTab("https://music.apple.com/search?term=" + lq); }],
          ["Ouvrir sur YouTube", IC.yt, function () { openTab(ytUrl(ls)); }],
        ],
      };
    }
    if ((el = t.closest(".sx-art, .sx-next")) && st.list[st.pos]) {
      var c = st.list[st.pos],
        smp = curSample() || c,
        // la petite pochette montre ton morceau pendant le sample, le sample pendant ton morceau (U3)
        trackSide = el.classList.contains("sx-next") ? !trackPhase() : trackPhase(),
        img = trackSide ? assetUrl(c.cover) : smpCover(smp, c);
      return {
        head: trackSide ? [c.track, c.album] : [smp.t, who(smp)],
        kind: "player",
        items: [
          ["Télécharger la pochette", IC.dl, function () { dlFile(img, ""); }],
          ["Ouvrir la pochette dans un nouvel onglet", IC.tab, function () { openTab(img); }],
          trackSide ? null : ["Ouvrir sur YouTube", IC.yt, function () { openTab(ytUrl(smp)); }],
          trackSide ? null : ["Aller à " + c.track, IC.hook, function () { goToTrack(smp); }],
          trackSide && c.slug && c.tn ? ["Crédits", IC.credits, function () { openTrackCredits(c); }] : null,
          ["Copier le lien", IC.link, function () { copyLink(); }],
        ],
      };
    }
    if ((el = t.closest("[data-smp-i]"))) {
      var q = st.list[+el.getAttribute("data-smp-i")];
      if (!q) return null;
      return {
        head: [q.t, q.track || ""],
        kind: "queue",
        items: [
          ["Lire maintenant", IC.play, function () { play(q); }],
          ["Ouvrir sur YouTube", IC.yt, function () { openTab(ytUrl(q.chain ? q.chain[0] : q)); }],
        ],
      };
    }
    if ((el = t.closest("[data-smp-year]")) && cur) {
      var yy = el.getAttribute("data-smp-year");
      return { head: [yy, "Les samples de cette année"], kind: "year", items: [["Les années des samples", IC.years, function () { openYears(cur, yy, el); }]] };
    }
    return null;
  }
  // Crédits d'un morceau (credits.js, livré par la session credits-complets) : chargé à la demande comme
  // dans track-actions.js ; absent ou en échec : un message, rien ne casse.
  var creditsJs = null;
  function creditsApi() {
    if (window.InfraCredits) return Promise.resolve(window.InfraCredits);
    if (creditsJs) return creditsJs;
    creditsJs = new Promise(function (resolve, reject) {
      var sc = document.createElement("script");
      sc.src = assetUrl("assets/js/credits.js") + (window.INFRA_BUILD_TAG ? "?v=" + encodeURIComponent(window.INFRA_BUILD_TAG) : "");
      sc.async = true;
      sc.onload = function () {
        if (window.InfraCredits) resolve(window.InfraCredits);
        else reject(new Error("credits"));
      };
      sc.onerror = function () {
        creditsJs = null;
        reject(new Error("credits"));
      };
      document.head.appendChild(sc);
    });
    return creditsJs;
  }
  function openTrackCredits(c) {
    creditsApi()
      .then(function (api) {
        return typeof api.openTrack === "function" ? api.openTrack(c.slug, c.tn) : false;
      })
      .then(function (ok) {
        if (!ok) sayMsg("Crédits indisponibles pour le moment");
      })
      .catch(function () {
        sayMsg(navigator.onLine === false ? "Crédits indisponibles hors ligne" : "Crédits indisponibles pour le moment");
      });
  }
  function closeCtx() {
    if (!cmenu) return;
    cmenu.scrim.remove();
    cmenu.box.remove();
    cmenu = null;
  }
  function showCtx(target, x, y, viaKey) {
    var m = ctxFor(target);
    if (!m) return false;
    closeCtx();
    var sheetMode = !viaKey && window.matchMedia && window.matchMedia("(max-width: 639px)").matches;
    var scrim = document.createElement("div"),
      box = document.createElement("div");
    scrim.className = "ta-scrim" + (sheetMode ? " is-sheet" : "");
    box.className = "ta-menu sx-ctx" + (sheetMode ? " is-sheet" : "");
    box.setAttribute("role", "menu");
    var items = m.items.filter(Boolean);
    box.innerHTML =
      '<div class="ta-head"><b>' + esc(m.head[0]) + "</b>" + (m.head[1] ? "<span>" + esc(m.head[1]) + "</span>" : "") + "</div>" +
      items
        .map(function (it, k) {
          return '<button type="button" role="menuitem" data-ci="' + k + '">' + it[1] + "<span>" + esc(it[0]) + "</span></button>";
        })
        .join("");
    document.body.appendChild(scrim);
    document.body.appendChild(box);
    cmenu = { scrim: scrim, box: box };
    if (!sheetMode) {
      var w = box.offsetWidth,
        hh = box.offsetHeight;
      box.style.left = clamp(x, 8, window.innerWidth - w - 8) + "px";
      box.style.top = clamp(y, 8, window.innerHeight - hh - 8) + "px";
    }
    scrim.addEventListener("click", closeCtx);
    scrim.addEventListener("contextmenu", function (e) {
      e.preventDefault();
      closeCtx();
    });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ci]");
      if (!b) return;
      var it = items[+b.getAttribute("data-ci")];
      closeCtx();
      it[2]();
    });
    box.addEventListener("keydown", function (e) {
      var bs = [].slice.call(box.querySelectorAll("button")),
        k = bs.indexOf(document.activeElement);
      if (e.key === "ArrowDown") bs[(k + 1) % bs.length].focus();
      else if (e.key === "ArrowUp") bs[(k - 1 + bs.length) % bs.length].focus();
      else if (e.key === "Escape") closeCtx();
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    var first = box.querySelector("button");
    if (first) first.focus({ preventScroll: true });
    track("samples_menu", { to: m.kind });
    return true;
  }
  function inSamples(t) {
    return t && t.closest && (t.closest("[data-sx-page]") || (sheet && sheet.contains(t)));
  }
  document.addEventListener("contextmenu", function (e) {
    if (!inSamples(e.target)) return;
    if (showCtx(e.target, e.clientX, e.clientY)) e.preventDefault();
  });
  // appui long au doigt : 500 ms, annulé si le doigt bouge ; le clic qui suit est avalé
  (function () {
    var tm = null,
      x0 = 0,
      y0 = 0,
      fired = false;
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "touch" || !inSamples(e.target) || e.target.closest(".sx-wheel, .sx-bar")) return;
      x0 = e.clientX;
      y0 = e.clientY;
      fired = false;
      var tg = e.target;
      clearTimeout(tm);
      tm = setTimeout(function () {
        tm = null;
        if (showCtx(tg, x0, y0)) {
          fired = true;
          if (navigator.vibrate) navigator.vibrate(8);
        }
      }, 500);
    });
    document.addEventListener("pointermove", function (e) {
      if (tm && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 10) {
        clearTimeout(tm);
        tm = null;
      }
    });
    ["pointerup", "pointercancel"].forEach(function (n) {
      document.addEventListener(n, function () {
        clearTimeout(tm);
        tm = null;
      });
    });
    document.addEventListener(
      "click",
      function (e) {
        if (fired) {
          fired = false;
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
  })();
  // clavier : Maj+F10 ou touche Menu sur l'élément qui a le focus
  document.addEventListener("keydown", function (e) {
    if (!(e.key === "ContextMenu" || (e.shiftKey && e.key === "F10"))) return;
    var el = document.activeElement;
    if (!inSamples(el)) return;
    var r = el.getBoundingClientRect();
    if (showCtx(el, r.left + 12, r.bottom, true)) e.preventDefault();
  });

  window.InfraSamples = {
    render: render,
    load: load,
    // Navigation (V16) : page d'un album ouverte ? et retour au mur (glisser, bibliotheque.js).
    albumOpen: function () {
      return albumView != null && !!lastPanel && lastPanel.isConnected;
    },
    back: function (via) {
      backToGrid(via || "swipe");
    },
    openTrack: openTrack,
    openAlbum: openAlbum,
    // Onglet Playlists (13/12) : pochettes et lancement d'un mix (« orig » = Les originaux, en entier).
    // Les données doivent être chargées (load()) : le lancement reste dans le geste (iPhone).
    mixInfo: function (k) {
      if (!data) return null;
      var m = mixDef(k),
        order = mixPileOf(m).order,
        covers = [];
      order.forEach(function (c) {
        var s0 = c.chain ? c.chain[0] : c,
          u = s0.c ? assetUrl("assets/samples/" + s0.y + ".webp") : "";
        if (covers.length < 4 && u && covers.indexOf(u) < 0) covers.push(u);
      });
      return { t: m.t, n: order.length, covers: covers };
    },
    // Playlists (13/12) : les originaux (samples hors voix), avec ce qu'il faut pour les enchaîner à tes morceaux.
    originals: function () {
      if (!data) return null;
      return all().filter(keep(false, false)).map(function (i) {
        return { y: i.y, t: i.t, a: i.a, an: +i.an || 0, album: i.album, track: i.track, src: i.src, c: i.c,
          cover: i.c ? assetUrl("assets/samples/" + i.y + ".webp") : "", tb: i.tb };
      });
    },
    // Joue un original en entier, son seul (lecteur caché). onEnd(why) à la fin, ou si la vidéo est indisponible.
    playOriginal: function (y, onEnd) {
      if (!data) return false;
      var it = all().filter(function (i) { return i.y === y; })[0];
      if (!it) return false;
      ensureCtx(true);
      if (sheet && !sheet.hidden) {
        st.bg = null;
        close();
      }
      var sec0 = pref.sec;
      pref.sec = "solo";
      inlineNext = true;
      forceFull = true;
      bgNext = { onEnd: onEnd, y: y };
      open([it], it.t, "all", null, false);
      pref.sec = sec0;
      track("samples_playlist_play", { surface: "playlists" });
      return true;
    },
    bgState: function () {
      var on = !!(sheet && !sheet.hidden && st.bg);
      return on ? { playing: isPlaying(), time: yt.time || 0, dur: yt.dur || 0 } : null;
    },
    bgToggle: function () {
      if (st.bg) toggle();
    },
    bgStop: function () {
      if (!st.bg) return;
      st.bg = null;
      close();
    },
    playMix: function (k) {
      if (!data) return false;
      ensureCtx(true);
      startMix(mixDef(k), null, "playlists");
      return true;
    },
    // Page de l'album, bouton « Samples » (29/11) : la liste face à face dans host ; false si l'album n'a pas de sample.
    albumPairs: function (albumTitle, host, names) {
      return load().then(function () {
        var a = data.albums.filter(function (x) {
          return same(x.title, albumTitle);
        })[0];
        if (!a || !albumItems(a).length || !host) return false;
        injectCss();
        host.innerHTML = pairsHtml(a, names);
        if (!host._sxPairs) {
          host._sxPairs = 1;
          host.addEventListener("click", function (e) {
            ensureCtx(true); // dans le geste : indispensable sur iPhone
            var aa = data.albums.filter(function (x) {
              return same(x.title, albumTitle);
            })[0];
            if (aa && e.target.closest && pairClick(e.target, aa)) e.preventDefault();
          });
        }
        return true;
      });
    },
    hasAlbum: function (albumTitle) {
      return load().then(function () {
        return data.albums.some(function (x) {
          return same(x.title, albumTitle) && albumItems(x).length > 0;
        });
      });
    },
    same: same,
    close: close,
    // Options du Mix (20/11) : voir DOCS/LOTS/AGENTS_MIX_20261120/CODE_A_MOTEUR.md
    mix: {
      getOptions: getOptions,
      setOptions: setOptions,
      resetOptions: resetOptions,
      nextTransition: nextTransition,
      previewTransition: previewTransition,
      supports: supports,
    },
    current: current,
    // état du moteur audio, pour les vérifications (aucune donnée privée)
    audioState: function () {
      return {
        ctx: eng.ctx ? eng.ctx.state : "",
        time: eng.ctx ? eng.ctx.currentTime : 0,
        on: eng.on,
        paused: eng.paused,
        loading: !!eng.loading,
        bufs: Object.keys(eng.bufs),
        pool: (eng.pool || []).map(function (e) {
          return {
            busy: e.busy,
            rs: e.el.readyState,
            t: e.el.currentTime,
            paused: e.el.paused,
            err: e.el.error ? e.el.error.code : 0,
          };
        }),
        yt: yt.time,
        phase: duo.phase,
        k: duo.k,
        // ton morceau (M3) : préparé, en attente, source
        track: {
          prepared: !!duo.tv,
          waiting: !!duo.inWait,
          tx: !!(duo.item && useTx(duo.item)),
          from: duo.from,
          ended: !!st.ended,
        },
        voices: eng.voices.map(function (v) {
          return {
            name: v.name,
            k: v.k,
            gain: v.g.gain.value,
            yt: ytNow(v),
            cur: v === eng.cur,
          };
        }),
      };
    },
  };
  // Vérifications hors navigateur (tools/test-samples.js, M2 27/11/2026) : seulement si le test le demande.
  if (window.__INFRA_SAMPLES_TEST__)
    window.InfraSamples._t = {
      clk: clk,
      clockAt: clockAt,
      clockTick: clockTick,
      now: now,
      planOf: planOf,
      placeSched: placeSched,
      transition: transition,
      softOut: softOut,
      segLead: segLead,
      startVoice: startVoice,
      voiceNodes: voiceNodes,
      ytNow: ytNow,
      ctxAt: ctxAt,
      entryOf: entryOf,
      musicalTrackPos: musicalTrackPos,
      musicalSamplePos: musicalSamplePos,
      seekTo: seekTo,
      trackSeg: trackSeg,
      setMixData: setMixData,
      levelOf: levelOf,
      ensureCtx: ensureCtx,
      resumeCtx: resumeCtx,
      bus: bus,
      setCurve: setCurve,
      msHandlers: msHandlers,
      mixInfo: mixInfo,
      supports: supports,
      getOptions: getOptions,
      setOptions: setOptions,
      eng: eng,
      duo: duo,
      st: st,
      pref: pref,
    };
})();
