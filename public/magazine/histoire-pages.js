"use strict";
/* Histoire en magazine : trois doubles pages par époque. Une grande photo et l'histoire ; ailleurs dans le monde ; les instruments. */
const HISTOIRE = (() => {
  const E = "../sections/outils_monde/photos/epoques/", H = "images/histoire/", O = "../sections/outils_monde/";
  // [photo, cadrage, légende]
  const PH = {
    1950: [[H + "1950-a.jpg", "50% 40%", "Concours de rock à Amsterdam, 1957. Herbert Behrens, Anefo, CC0"], [E + "planche/50d.webp", "50% 12%", "Elvis Presley dans « Jailhouse Rock », 1957. MGM"], [H + "1950-c.jpg", "50% 30%", "Duke Ellington et Sam E. Hammond, venu du Ghana, 1959. Joop van Bilsen, Anefo, CC0"]],
    1960: [[H + "1960-a.jpg", "50% 30%", "Patrice Lumumba à Bruxelles, janvier 1960. Harry Pot, Anefo, CC0"], [E + "planche/60c.webp", "50% 35%", "The Supremes, les voix de la Motown, 1965. Jack de Nijs, Anefo, CC0"], [H + "1960-b.jpg", "50% 45%", "The Four Tops, 1968. Ron Kroon, Anefo, CC0"]],
    1970: [[H + "1970-a.jpg", "50% 50%", "Les danseuses d’Isaac Hayes, Chicago, 1973. John H. White"], [H + "1970-b.jpg", "50% 20%", "James Brown à Hambourg, 1973. Heinrich Klaffs"], [E + "planche/70b.webp", "50% 30%", "Fela Kuti, l’afrobeat"]],
    1980: [[H + "1980-a.jpg", "50% 50%", "Concours de breakdance au Vondelpark, Amsterdam, 1984. Rob Bogaerts, Anefo, CC0"], [H + "1980-c.jpg", "50% 70%", "Devant l’hôtel de ville de Los Angeles, 1984. Iris Schneider, Los Angeles Times"], [E + "planche/80c.webp", "75% 50%", "Run-DMC à Long Beach, 1984. Ian Dryden, Los Angeles Times"]],
    1990: [[H + "1990-a.jpg", "62% 40%", "Nas rejoue Illmatic à Paris, vingt ans après, 2014. Rzom_, CC BY-SA"], [H + "1990-b.jpg", "42% 30%", "Khaled chante à Oran, 2011. Nazim Fethi, Magharebia, CC BY"], [E + "planche/90d.webp", "50% 25%", "De La Soul à Princeton, 1991. Joe Shlabotnik"]],
    2000: [[E + "inst-2000-1.webp", "60% 45%", "J Dilla chez lui, Los Angeles, vers 2005. Raph Rashid"], [E + "planche/00c.webp", "50% 38%", "Dizzee Rascal, le grime de Londres, 2007. alterna2"], [H + "2000-c.jpg", "50% 22%", "Madlib, l’autre moitié de Jaylib avec J Dilla. Carl Pocket, 2014, CC BY-SA"]],
    2010: [[H + "2010-a.jpg", "62% 40%", "Kid Cudi à Red Rocks, 2011. Julio Enriquez, CC BY"], [E + "planche/10a.webp", "50% 40%", "Kendrick Lamar"], [E + "style-2010.webp", "58% 30%", "A$AP Rocky, révélé par une mixtape gratuite, 2013. The Come Up Show"]],
    2020: [[H + "2020-a.jpg", "56% 40%", "Little Simz au festival Boardmasters, 2023. Raph_PH, CC BY"], [H + "2020-b.jpg", "50% 20%", "Central Cee, la drill de Londres"], [E + "planche/20d.webp", "60% 45%", "Fred again.. et Skepta, Londres, 2025. Raph_PH"]] };
  // la photo de J Dilla est passée du côté de l'histoire : son MPC5000 ouvre les instruments
  const INS = { 2000: 1 };
  const photo = ([f, p, l]) => `<img class="pl" src="${f}" alt="" style="object-position:${p}" draggable="false"><p class="cr">${l}</p>`;
  const par = l => l.map(p => `<p>${p}</p>`).join(""), an = d => d < 2000 ? "années " + (d - 1900) : "années " + d;
  // deux pages de pays, à lire comme des brèves ; le nom du pays ouvre mes cassettes de ce pays
  const ailleurs = d => { const l = PAYS_TEMPS[d]; if (!l) return []; const m = Math.ceil(l.length / 2), pg = (x, t) => `<div class="mg hi pz${x.length < 2 ? " un" : ""}"><p class="an2">${t}</p>${x.map(([p, r]) => `<div class="tx"><h3><button data-samples-pays="${p}">${p}</button></h3><p>${r}</p></div>`).join("")}</div>`; return [pg(l.slice(0, m), d), pg(l.slice(m), "ailleurs")]; };
  const pages = TEMPS_FORTS.flatMap(({ d, s, o, i, m }) => {
    const [a, b, c] = PH[d], n = s.p.length, [x, ...y] = i.slice(INS[d] || 0);
    return [
      photo(a), `<div class="mg hi"><p class="an">${d}</p><h2>${s.t}</h2><div class="tx">${par(s.p.slice(0, n - 1))}</div></div>`,
      `<div class="mg hi"><figure><img src="${c[0]}" alt="" style="object-position:${c[1]}" draggable="false"><figcaption>${c[2]}</figcaption></figure><div class="tx">${par(s.p.slice(n - 1))}</div>${d > 1950 ? `<button class="ln" data-samples-epoque="${d}">Mes samples des ${an(d)}</button>` : ""}</div>`, photo(b), ...ailleurs(d),
      photo([O + x.f, x.p, `${x.l}. ${x.a}`]), { h: `<div class="mg hi"><p class="sur">Les instruments, ${d}</p><h2>${o.t}</h2><div class="tx">${par(o.p)}</div><div class="mac"><p class="fait"></p><div class="rg">${m.map((k, j) => `<button data-j="${j}" aria-label="${k.n}, ${k.a}"><img src="${O + k.f}" alt="" draggable="false"></button>`).join("")}</div></div></div>`,
        monter(el) { const f = el.querySelector(".fait"), B = [...el.querySelectorAll(".rg button")], dit = j => { B.forEach((e, z) => e.classList.toggle("la", z == j)); f.innerHTML = `<b>${m[j].n}, ${m[j].a}.</b> ${m[j].t}`; }; B.forEach((e, j) => { e.onclick = v => { v.stopPropagation(); dit(j); }; e.onpointerenter = () => dit(j); }); if (B.length) dit(0); } } ];
  });
  return { pages };
})();
