"use strict";
/* Le monde en magazine : d'où viennent les disques samplés. Compté dans public/data/samples-monde.json (287 samples, 33 pays, 25 sans pays sûr).
   Cartes : Natural Earth 1:50m (domaine public), projection Equal Earth pour le monde, Lambert équivalente pour l'Europe ; dessinées une fois, dans images/monde/.
   Textes : tools/textes (branche maquette-textes) et bios de samples-monde.json. */
const MONDE = (() => {
  const I = "images/monde/", A = "../assets/samples/", C = "../assets/samples-monde/covers/";
  // [pays, samples, x, y sur 2000 × 1000, côté du nom, Europe : x, y, côté]
  const PTS = [["Japon",83,1821.8,302.1,"g*",0],["États-Unis",63,638.3,282.3,"d*",0],["Royaume-Uni",30,1101.9,191.4,"d",[241.9,377.4,"h"]],["Italie",18,1181.7,259.8,"d",[422.2,677.8,"d"]],["France",12,1129.5,235,"d",[267.9,564.2,"g"]],["Brésil",5,851.1,636.6,"g*",0],["Liban",5,1310,316.2,"d+",[865.1,836.6,"g"]],["Australie",4,1843.5,746,"b*",0],["Allemagne",4,1159.1,208.3,"d",[397.1,483.4,"d"]],["Belgique",3,1135,210.7,"d",[316.8,475.3,"g"]],["Algérie",3,1144.7,356.9,"g",[165.9,800.9,"b"]],["Canada",2,676.8,175.3,"d*",0],["Finlande",2,1204.9,140.9,"d",[592.7,171.8,"d"]],["Suède",2,1164.1,150.2,"d",[477.9,213.9,"d"]],["Danemark",2,1152.2,180.6,"d",[408.4,359.9,"d"]],["Pays-Bas",2,1137.2,201.5,"d",[335.8,431.4,"d"]],["Afrique du Sud",2,1255.8,774.1,"d*",0],["Norvège",2,1140.9,155,"d",[403,242.5,"g"]],["Haïti",2,743,421.2,"d+",0],["Grèce",2,1232.9,282.3,"d",[591.3,758.8,"b"]],["Libye",2,1221.1,363.9,"d",[562.2,920.7,"b"]],["Tchéquie",1,1185.9,215.3,"d",[477.3,509.1,"b"]],["Uruguay",1,841.2,801.7,"g+",0],["Venezuela",1,773,509.7,"g+",0],["République du Congo",1,1222.2,569.5,"b+",0],["Turquie",1,1297.3,282.3,"d",[825.7,723.8,"b"]],["Tunisie",1,1175.8,315.5,"d",[353.2,871,"d"]],["Rwanda",1,1305.5,577,"h+",0],["Irlande",1,1075.8,195.9,"d",[157.2,370.8,"b"]],["Kazakhstan",1,1428.3,225.9,"d*",0],["Jamaïque",1,716.3,427.7,"g",0],["Suisse",1,1156,233.2,"d",[359.3,571.4,"b"]],["Géorgie",1,1332.5,261.7,"d",[950.1,608.1,"g"]]];
  const pl = n => n + (n > 1 ? " samples" : " sample"), taille = (n, k) => Math.max(1.5, k * Math.sqrt(n)).toFixed(2);
  const point = (p, n, x, y, c, k) => `<button class="po ${c.replace("+", " fixe").replace("*", " fixe tjs")}" data-samples-pays="${p}" aria-label="${p}, ${pl(n)}" style="left:${(x / 10).toFixed(2)}%;top:${(y / 10).toFixed(2)}%;--d:${taille(n, k)}cqw;z-index:${n > 20 ? 2 : n > 9 ? 3 : 4}"><i></i><span><b>${p}</b> ${n}</span></button>`;
  const carte = h => `<img class="carte" src="${I}carte-${h ? "d" : "g"}.svg" alt="" draggable="false"><div class="pts">${PTS.filter(p => (p[2] >= 1000) == !!h).map(([p, n, x, y, c]) => point(p, n, x - (h ? 1000 : 0), y, c, .72)).join("")}</div>`;
  const europe = () => `<img class="carte" src="${I}europe.svg" alt="" draggable="false"><div class="pts eu">${PTS.filter(p => p[5]).map(([p, n, , , , [x, y, c]]) => point(p, n, x, y, c + "*", .62)).join("")}</div>`;
  const disque = (pays, src, a, t) => `<button data-samples-pays="${pays}" aria-label="${a}, ${t}. Les samples : ${pays}"><img src="${src}" alt="" draggable="false"><b>${a}</b><small>${t}</small></button>`;
  const bac = (...d) => `<div class="bac n${d.length}">${d.join("")}</div>`;
  const texte = (t, h, pied = "") => `<div class="mon mg"><h2>${t}</h2><div class="tx">${h}</div>${pied}</div>`;
  const plus = (pays, t) => `<button class="ln" data-samples-pays="${pays}">${t}</button>`;
  const JP = "Japon", US = "États-Unis", GB = "Royaume-Uni", IT = "Italie", LB = "Liban", DZ = "Algérie", LY = "Libye";
  const pages = [
    // 1 · l'ouverture, une photo sur les deux pages
    `<img class="pl dg" src="${I}italie.webp" alt="L’Italie la nuit, vue de la Station spatiale" draggable="false"><div class="mon ouv"><h2>Le monde</h2><p>Un disque pressé à Tokyo, un autre à Beyrouth, et tous deux finissent à Marseille.</p></div>`,
    `<img class="pl dd" src="${I}italie.webp" alt="" draggable="false"><p class="cr">L’Italie, la nuit, vue de la Station spatiale, 13 mai 2021. Thomas Pesquet, NASA</p>`,
    // 2 · la carte, sur les deux pages
    `<div class="mon plan">${carte(0)}<div class="leg"><h2>33 pays</h2><p>Plus le point est gros, plus il y a de samples. Touche un pays pour les écouter.</p></div></div>`,
    `<div class="mon plan">${carte(1)}<p class="src">Carte : Natural Earth. 25 samples n’ont pas encore de pays sûr.</p></div>`,
    // 3 · Japon
    `<img class="pl" src="${I}japon.webp" alt="Le Japon la nuit, vu de la Station spatiale" draggable="false"><p class="cr">D’Hiroshima à Tokyo, 15 septembre 2025, 1 h 56 du matin. NASA</p>`,
    texte("Japon", `<p class="gr">Le premier pays, avec 83 samples.</p><p>Ses musiciens écoutent la soul et le jazz américains et en font une pop de grande ville, douce et brillante. On l’appellera la city pop.</p><p>Yuji Ohno, le compositeur de Lupin III, revient souvent sur mes albums.</p>`,
      bac(disque(JP, A + "lYAZvSt22gw.webp", "Yuji Ohno", "1979"), disque(JP, A + "gsA3BlsL0GA.webp", "Hiroshi Yoshimura", "1986"), disque(JP, A + "XmzPpjtLrBU.webp", "Masahiko Sato", "1975"))),
    // 4 · États-Unis
    texte("États-Unis", `<p class="gr">63 samples, et une ville qui revient : Detroit.</p><p>Motown y fabrique ses tubes dans une maison. The Undisputed Truth, The Dramatics, Earl Klugh et Leon Ware viennent de cette ville.</p><p>Dorothy Ashby aussi. Elle a montré que la harpe pouvait jouer le bebop. Son disque de 1961 est le plus ancien que j’ai samplé.</p>`, `<p class="act">${plus(US, "Écouter les 63")}</p>`),
    `<div class="mon mur9">${[["bq9zaOaYBo0", "Dorothy Ashby", 1961], ["1hWu8FEvsNo", "Bobby Lyle", 1977], ["bGRB-g_ElGA", "The Undisputed Truth", 1976], ["-mVKtBd8ndY", "Ronnie Laws", 1976], ["7mgqui9e2m0", "Alphonse Mouzon", 1975], ["tQRp0HpRcL0", "Earl Klugh", 1976], ["JEpxF9Aw5a4", "Jeremy Steig", 1970], ["o-MSeohFtnM", "Oliver Sain", 1971], ["9TPyEiIQ8Eo", "The Dramatics", 1975]].map(([f, a, n]) => disque(US, A + f + ".webp", a, n)).join("")}</div>`,
    // 5 · Royaume-Uni et Italie
    texte("Royaume-Uni", `<p class="gr">30 samples, et un batteur qui revient.</p><p>Brian Bennett joue avec les Shadows depuis 1961. À côté, il compose pour des disques vendus aux télévisions, souvent avec Alan Hawkshaw. J’en ai repris chez l’un et chez l’autre.</p>`,
      bac(disque(GB, A + "Lxu2eWiYy7E.webp", "Collage", "de Brian Bennett"), disque(GB, A + "disque-crypt.webp", "Alan Hawkshaw", "1977"), disque(GB, A + "C9k6aa4QvJ4.webp", "Cream", "1967"))),
    `<div class="mon mg"><figure><img src="../sections/outils_monde/photos/epoques/1980-italie.webp" alt="" draggable="false"><figcaption>L’orchestre de la RAI dirigé par Piero Umiliani, Rimini, 1981. Domaine public</figcaption></figure><h2 class="ap">Italie</h2><div class="tx"><p>Il faut de la musique pour tout : les films, la télévision, les publicités. Des compositeurs en enregistrent à la chaîne, sur des disques que le public n’achète pas.</p><p>Ces disques oubliés sont aujourd’hui des trésors.</p></div><p class="act">${plus(IT, "Écouter les 18")}</p></div>`,
    // 6 · l'autre rive
    `<img class="pl" src="${I}beyrouth.webp" alt="Beyrouth la nuit, vue de la Station spatiale" draggable="false"><p class="cr">Beyrouth, 3 décembre 2019, vue de la Station spatiale. NASA</p>`,
    texte("Beyrouth, Oran, Benghazi", `<p>Ziad Rahbani a mis du jazz et du funk dans la musique libanaise. Sa mère est la chanteuse Fairouz.</p><p>Le raï est né à Oran, dans les mariages et les cabarets. Ma mère en mettait le samedi matin.</p><p>Ahmed Fakroun chante « Nisyan » : l’oubli, en arabe.</p>`,
      bac(disque(LB, A + "n15oQcAAZBM.webp", "Ziad Rahbani", "Liban, 1985"), disque(DZ, C + "cheb-hasni-nahlef-jamais-de-la-vie.webp", "Cheb Hasni", "Algérie, 1992"), disque(LY, A + "VOKM7-QQ75A.webp", "Ahmed Fakroun", "Libye, 1977"))).replace('class="mon mg"', 'class="mon mg long"'),
    // 7 · l'Europe de près, et le reste du monde en liste : tous les pays se touchent
    `<div class="mon plan">${europe()}</div>`,
    texte("Et plus loin", `<p>Un disque haïtien, un orchestre de Sydney, des berceuses du Rwanda. Certains pays n’ont qu’un sample pour l’instant.</p>`,
      `<div class="loin">${[["Brésil", "Jards Macalé, 1972"], ["Haïti", "Mushi & Lakansyel"], ["Australie", "Sven Libaek, 1974"], ["Afrique du Sud", "Letta Mbulu, 1973"], ["Canada", "Isabelle Pierre, 1971"], ["Jamaïque", "Barrington Levy, 1985"], ["Uruguay", "Urbano Moraes, 1991"], ["Venezuela", "Juan Carlos Núñez"], ["Kazakhstan", "Sunkar, 1988"], ["République du Congo", "François P, 2006"], ["Rwanda", "Berceuses"], ["Géorgie", "TVR Ensemble, 1984"]].map(([p, a]) => `<button data-samples-pays="${p}"><b>${p.replace("République du ", "")}</b><small>${a}</small></button>`).join("")}</div>`)
  ];
  return { pages };
})();
