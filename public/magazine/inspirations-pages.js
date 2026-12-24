"use strict";
/* Inspirations en magazine (24/12/2026) : le parcours d'INFRA, dix-sept doubles pages, gauche puis droite.
   Textes, photos, pochettes et extraits de public/sections/inspirations. Les règles sont dans inspirations.css. */
const INSPIRATIONS = (() => {
  const D = "../sections/inspirations/", FLUX = "/assets/music/streams/v20260617-aac320-itunes/";
  // clé : [titre, artiste et année, pochette]
  const S = {
    "outta": ["Outta Control (Remix)", "50 Cent et Mobb Deep, 2005", "5b8ecef6be"],
    "get-busy": ["Get Busy", "Sean Paul, 2002", "691d11b86b"],
    "hot-in-herre": ["Hot in Herre", "Nelly, 2002", "2e7b5a1512"],
    "hey-ya": ["Hey Ya!", "OutKast, The Love Below, 2003", "5ffd9ebcb7"],
    "way-move": ["The Way You Move", "OutKast, Speakerboxxx, 2003", "09ebc8c5d4"],
    "remember": ["Remember the Time", "Michael Jackson, Dangerous, 1991", "880822c9e5"],
    "tu-me-plais": ["Tu me plais", "K-Reen et Def Bond, Taxi, 1998", "1f13321e1a"],
    "son-qui-tue": ["Le son qui tue", "Rohff et Natty, 2004", "6c1c7c31ed"],
    "halls-sales": ["Halls sales", "Grödash, La Vie de rêve, 2008", "b869c7be08"],
    "civilise": ["Civilisé", "Lunatic, Mauvais Œil, 2000"],
    "teachers": ["Teachers", "Daft Punk, Homework, 1997", "de37ee5450"],
    "face": ["Face to Face", "Daft Punk, Discovery, 2001", "1f33df0b7e"],
    "emotion": ["Emotion", "Daft Punk, Human After All, 2005"],
    "riders": ["Riders on the Storm", "Snoop Dogg et The Doors, remix de Fredwreck, 2004", "e3fd8571fe"],
    "flutter": ["Flutter", "Bonobo, Dial ‘M’ for Monkey, 2003", "135d4ac431"],
    "ssx": ["All About the Music", "Z-Trip et Whipper Whip, SSX On Tour, 2005", "1fc962eaca"],
    "best-friend": ["Best Friend", "Pharrell, In My Mind, 2006"],
    "that-girl": ["That Girl", "Pharrell, Snoop Dogg et Charlie Wilson, 2006"],
    "no-no-no": ["No, No, No", "Eve, Damian et Stephen Marley, 2001", "ad428aa93f"],
    "blow-mind": ["Let Me Blow Ya Mind", "Eve et Gwen Stefani, prod. Dr. Dre, 2001", "ad428aa93f"],
    "rich-girl": ["Rich Girl", "Gwen Stefani et Eve, prod. Dr. Dre, 2004", "3751d6c5b7"],
    "fall-in-love": ["Fall in Love", "Slum Village, prod. J Dilla, 2000", "0c0d3b1508"],
    "runnin": ["Runnin’", "The Pharcyde, prod. J Dilla, 1995", "1d9deb956f"],
    "wont-do": ["Won’t Do", "J Dilla, The Shining, 2006", "78ee1204a6"],
    "dont-cry": ["Don’t Cry", "J Dilla, Donuts, 2006", "b37c61b9bd"],
    "time": ["Time: The Donut of the Heart", "J Dilla, Donuts, 2006", "b37c61b9bd"],
    "nag-champa": ["Nag Champa", "Common, prod. J Dilla, Like Water for Chocolate, 2000", "eafdce7f56"],
    "earl": ["Earl", "J Dilla, Jay Dee Vol. 2: Vintage", "d2963b8926"],
    "taku": ["Day 1", "Ta-ku, 50 Days for Dilla", "94ff0c9e8a"],
    "everyday": ["Everyday Struggle", "The Notorious B.I.G., 1994", "497d4e1b1d"],
    "me-my": ["Me & My Bitch", "The Notorious B.I.G., 1994", "497d4e1b1d"],
    "ready-die": ["Ready to Die", "The Notorious B.I.G., 1994", "497d4e1b1d"],
    "hard": ["It Ain’t Hard to Tell", "Nas, Illmatic, 1994", "6cc7628d45"],
    "temperature": ["Temperature’s Rising", "Mobb Deep, The Infamous, 1995", "9533fde58b"],
    "diet": ["The Diet", "Freddie Gibbs et Pharrell, Baby Face Killa, 2012", "9a05f5b344"],
    "wassup": ["Wassup", "A$AP Rocky, 2011", "560545b607"],
    "peso": ["Peso", "A$AP Rocky, 2011", "560545b607"],
    "palace": ["Palace", "A$AP Rocky, prod. Clams Casino, 2011", "de9157f2bb"],
    "purple-swag": ["Purple Swag: Chapter 2", "A$AP Rocky, SpaceGhostPurrp et A$AP Nast, 2011", "560545b607"],
    "purple-kisses": ["Purple Kisses", "A$AP Rocky, A$AP Mob, 2012", "384dcf1919"],
    "funky-hos": ["Funky Ho’$", "Joey Bada$$, 1999, 2012", "dd636f9ab2"],
    "thug-waffle": ["Thug Waffle", "Flatbush Zombies, D.R.U.G.S., 2012", "5ba1a75f3b"],
    "herb-shuttles": ["Herb Shuttles", "The Underachievers, Indigoism, 2013", "a21f6fa0b9"],
    "shot-you-down": ["Shot You Down", "Isaiah Rashad, Jay Rock et ScHoolboy Q, Cilvia Demo, 2014", "2b8e1c218c"],
    "mary": ["Mary", "Curren$y, New Jet City, 2013", "766f834e63"],
    "cant-get-out": ["Can’t Get Out", "Curren$y, 3 Piece Set", "5146b93c59"],
    "sunroof": ["Sunroof", "Curren$y, The Stoned Immaculate, 2012", "75051c6ed5"],
    "money-trees": ["Money Trees", "Kendrick Lamar et Jay Rock, 2012", "3840476d9e"],
    "spiteful": ["The Spiteful Chant", "Kendrick Lamar et ScHoolboy Q, 2011", "3f6ed35943"],
    "blow-high": ["Blow My High", "Kendrick Lamar, Section.80, 2011", "3f6ed35943"],
    "in-my-dreams": ["In My Dreams", "Kid Cudi, Man on the Moon, 2009", "8888da516c"],
    "marilyn": ["Marilyn Monroe", "Little Simz, Chucks et Remus, 2013", "f3e77b0fa4"],
    "perrion": ["Feel It All Around", "Perrion sur une prod de Washed Out", "63c2816678"],
    "last-song": ["The Last Song", "Perrion sur une prod de MF DOOM", "63c2816678"],
    "g-thang": ["Nuthin’ but a “G” Thang", "Dr. Dre et Snoop Dogg, 1992", "3cf7b1f763"],
    "aint-no-fun": ["Ain’t No Fun", "Snoop Dogg, Doggystyle, 1993", "d5cbf1ec8c"],
    "dogg-pound": ["Let’s Play House", "Tha Dogg Pound, 1995", "28a2269b4e"],
    "hold-on": ["Hold On, Be Strong", "2Pac, R U Still Down?, 1997", "0624b8575a"],
    "white-man": ["White Man’s World", "2Pac, version non masterisée, 1996", "1df10531c6"],
    "temptations": ["Temptations", "2Pac, Me Against the World, 1995", "798a0239f0"],
    "aint-easy": ["It Ain’t Easy", "2Pac, Me Against the World, 1995", "798a0239f0"],
    "california": ["California Love", "2Pac, Dr. Dre et Roger Troutman, 1995", "66258a4057"],
    "bitch-please": ["Bitch Please", "Snoop Dogg et Xzibit, No Limit Top Dogg, 1999", "c23be91724"],
    "drop-it": ["Drop It Like It’s Hot", "Snoop Dogg et Pharrell, R&G, 2004", "7c7321000f"],
    "blown": ["Let’s Get Blown", "Snoop Dogg, R&G, 2004", "ff32ca78dc"],
    "i-want-you": ["I Want You", "Marvin Gaye, 1976", "2fdc10d643"],
    "inside": ["Inside My Love", "Minnie Riperton, 1975", "6e8714d1b6"],
    "dreaming": ["Only When I’m Dreaming", "Minnie Riperton, Come to My Garden, 1970", "071ea2af7e"],
    "suavecito": ["Suavecito", "Malo, 1972", "44076443be"],
    "war": ["Don’t Let No One Get You Down", "War, 1975", "0655a94279"],
    "sunshine": ["Everybody Loves the Sunshine", "Roy Ayers, 1976", "6845c87022"],
    "bottle": ["The Bottle", "Gil Scott-Heron et Brian Jackson, 1974", "a303036acf"],
    "heartbeat": ["Heartbeat", "Taana Gardner, 1981", "bc40adf556"],
    "all-night": ["All Night Long", "Mary Jane Girls, 1983", "65d13e52cc"],
    "this-beat": ["This Beat Is Mine", "Vicky D, 1981", "5fe056867b"],
    "forget": ["Forget Me Nots", "Patrice Rushen, 1982", "5c84439bdc"],
    "cutie": ["Cutie Pie", "One Way, 1982", "c027630c88"],
    "strange": ["She’s Strange", "Cameo, 1984", "c027630c88"],
    "love-come": ["Love Come Down", "Evelyn King, 1982", "bc40adf556"],
    "illusion": ["Just an Illusion", "Imagination, 1982", "00afd9558f"],
    "hollywood": ["Hollywood Swinging", "Kool & the Gang, 1973", "7ef565b56c"],
    "hourglass": ["Hour Glass Figure", "Paul Johnson, 1995", "6ccd50cf4e"],
    "weekend": ["The Weekend", "Michael Gray, 2004"],
    "gypsy": ["Gypsy Woman", "Crystal Waters, 1991", "2408ea75fa"],
    "in-da-club-11": ["In Da Club Before Eleven O’Clock", "DJ Rashad, Juke Trax", "aaa689c69f"],
    "feelin": ["Feelin’", "DJ Rashad", "7453e3460c"],
    "wack": ["It’s Wack", "DJ Rashad, FlyLo FM, GTA V, 2013", "df5e9278ee"],
    "drive-i75": ["Drive (I-75)", "Aaron-Carl, Detrevolution", "6c2b5a9c72"],
    "for-the-money": ["For the Money", "Aaron-Carl, Detrevolution", "5d15aa516e"],
    "around-world": ["Around the World", "Daft Punk, Homework, 1997", "de37ee5450"],
    "revolution-909": ["Revolution 909", "Daft Punk, Homework, 1997", "de37ee5450"],
    "burnin": ["Burnin’", "Daft Punk, Homework, 1997", "de37ee5450"],
    "friends": ["We Are Your Friends", "Justice et Simian", "683d48086d"],
    "1901": ["1901", "Phoenix, 2009", "aaa1954e57"],
    "the-look": ["The Look", "Metronomy, The English Riviera, 2011", "88640ffb92"],
    "try": ["Try", "Nosaj Thing et Toro y Moi, 2013", "f75179ef21"],
    "be-your-girl": ["Be Your Girl", "Teedra Moses, remix de Kaytranada", "1a7ba0c5e7"],
    "thuggin": ["Thuggin’", "Freddie Gibbs et Madlib, 2011", "aab49f0f85"],
    "scottie-beam": ["Scottie Beam", "Freddie Gibbs, The Alchemist et Rick Ross, Alfredo, 2020", "93c3d76cf6"],
    "earthquake": ["89 Earthquake", "Larry June et The Alchemist, The Great Escape, 2023", "4f0dc7df7f"],
    "antidote": ["Antidote", "Travis Scott, Rodeo, 2015", "a390d90697"],
    "no-idea": ["No Idea", "Don Toliver, Heaven or Hell, 2020", "cf46af2c20"],
    "jlz-pegada": ["A Pegada", "JLZ, Baile 61", "73f886ff4d"],
    "jlz-gostosinho": ["Gostosinho", "JLZ, Baile 61", "73f886ff4d"],
    "jlz-envolvencia": ["Envolvencia da Llif3", "JLZ", "5615e765b8"],
    "jlz-entao": ["Então vai", "JLZ", "e2be07674d"],
    "vhoor": ["Carícias", "VHOOR, Baile & Beats", "a4946907c6"],
    "kalimba": ["Kalimba Funk", "Sango, Da Rocinha 4", "26ec63171f"],
    "noite": ["Noite após noite", "Sango et VHOOR, Da Rocinha 4", "26ec63171f"],
    "marseille-nuit": ["Marseille la nuit", "IAM, Taxi, 1998", "1f13321e1a"],
    "dernier-coup": ["Le dernier coup", "Freeman, Taxi, 1998", "1f13321e1a"],
    "taxi": ["Taxi", "Mafia Underground, Taxi, 1998", "1f13321e1a"],
    "amour-risque": ["L’amour du risque", "Fonky Family, Taxi, 1998", "1f13321e1a"],
    "sidieu": ["Sans rémission", "Fonky Family, Si Dieu veut…", "1978d185dd"],
    "infini": ["2014 à l’infini", "Joke, Delorean Music", "85206ca365"],
    "niamtougou": ["Niamtougou", "Joke, Ateyaba, 2014", "8673582326"],
    "galactik": ["Galactik Kid", "Loveni et Ichon, prod. Myth Syzer, 2012", "e872ba5a3e"],
    "french-toast": ["French Toast", "Perrion et Joke, prod. Myth Syzer, 2012", "e09e5a65c3"],
    "guizmo-intro": ["Guizmo", "Guizmo, Normal, 2011", "b1fcf3f8a2"],
    "normal": ["Normal", "Guizmo, Normal, 2011", "1bb5b7219e"],
    "chagrin": ["Le premier chagrin du jour", "Guizmo, Normal, 2011", "b1fcf3f8a2"],
    "baton-rouge": ["Bâton Rouge", "Freeze Corleone, Projet Blue Beam, 2018", "577ee740d8"],
    "still-pimpin": ["Still Pimpin’", "Tommy Wright III et Princess Loko", "54b235133c"],
    "stay-fly": ["Stay Fly", "Three 6 Mafia, 2005", "057ccd8af8"],
    "teeth": ["Your Teeth in My Neck", "Kali Uchis, Isolation, 2018", "e9a8dd119e"],
    "see-you": ["See You Again", "Tyler, the Creator et Kali Uchis, 2017", "34f906c9df"],
    "ayonha": ["Ayonha", "Hamid Al Shaeri, 1983", "bd0a2fe969"],
    "fairuz": ["Khaleek Bilbait", "Fairuz, Maarifti Feek", "4662f340db"],
    "khorshid": ["Guitar El Chark", "Omar Khorshid", "c36e7242ed"],
    "dalida": ["Love in Portofino", "Dalida", "b148e04d1a"],
    "massaru": ["Só", "Massaru, Majin, 2023", "0a3ca45cb8"],
    "dub": ["Dub From the Roots", "King Tubby", "b91edcf121"],
    "didnt-i": ["Didn’t I", "Darondo, saison 1", "4ad90bb7b0"],
    "crystal": ["Crystal Blue Persuasion", "Tommy James & the Shondells, saison 5", "8226a22e1f"],
    "bb-tamacun": ["Tamacun", "Rodrigo y Gabriela, saison 1", "5df829e049"],
    "bb-man": ["Out of Time Man", "Mick Harvey, saison 1", "51755b61a5"],
    "bb-train": ["Catch Yer Own Train", "The Silver Seas, saison 1", "6dcacf7311"],
    "bb-soul": ["Who’s Gonna Save My Soul", "Gnarls Barkley, saison 1", "7a1c5e2bfb"],
    "bb-peanut": ["Peanut Vendor", "Alvin « Red » Tyler, saison 2", "e1741a1a0a"],
    "bb-banderilla": ["Banderilla", "Calexico, saison 2", "c10012bc36"],
    "bb-people": ["Every Kinda People", "Robert Palmer, saison 2", "cfe075db23"],
    "bb-enchanted": ["Enchanted", "The Platters, saison 2", "5b02f9ab55"],
    "bb-horse": ["A Horse With No Name", "America, saison 3", "052d0acd57"],
    "bb-venido": ["He Venido", "Los Zafiros, saison 3", "8cf3b6c704"],
    "bb-windy": ["Windy", "The Association, saison 3", "873443da12"],
    "bb-shambala": ["Shambala", "Beastie Boys, saison 3", "46f215196a"],
    "bb-pelada": ["Crapa Pelada", "Quartetto Cetra, saison 3", "c9500bbd2f"],
    "bb-digital": ["Digital Animal", "Honey Claws, saison 4", "c9ca7ed748"],
    "tijoux": ["1977", "Ana Tijoux, saison 4", "6f0b960950"],
    "truth": ["Truth", "Alexander, saison 4", "b6b4b6a128"],
    "bb-crickets": ["Crickets Sing for Ana Maria", "Walter Wanderley, saison 4", "ef5ab9809a"],
    "bb-clear": ["On a Clear Day", "The Peddlers, saison 5", "ce8f0733a6"],
    "bb-goin": ["Goin’ Down", "The Monkees, saison 5", "851a4a45f5"],
    "bb-true": ["Take My True Love by the Hand", "The Limeliters, saison 5", "f5aeffd316"],
    "either-way": ["Either Way", "Dave Grusin", "c2c35b3941"],
    "human-nature": ["Human Nature", "Michael Jackson, 1982", "2aba1b228d"],
    "where-love": ["Where There Is Love", "Patrice Rushen, 1982", "5c84439bdc"],
    "haywood": ["I Want’a Do Something Freaky to You", "Leon Haywood, 1975"],
    "mccallum": ["The Edge", "David McCallum, 1967"],
    "bumpy": ["Bumpy’s Lament", "Soul Mann & the Brothers, 1971"],
    "way-star": ["Way Star", "Rubba", "b7b24932b1"],
    "lyrics": ["Lyrics to Go", "A Tribe Called Quest, 1993", "a2879beab4"],
    "hoc": ["H.O.C.", "Kendrick Lamar, Overly Dedicated, 2010", "a15d250882"],
    "petit-frere": ["Petit frère", "IAM, 1997", "d97c91c3dc"],
    "juicy": ["Juicy", "The Notorious B.I.G., 1994"],
    "big-poppa": ["Big Poppa", "The Notorious B.I.G., 1994"],
    "ny-state": ["N.Y. State of Mind", "Nas, 1994"],
    "world-yours": ["The World Is Yours", "Nas, 1994"],
    "on-my-way": ["On My Way", "DJ Rashad, 2012"],
    "let-u-no": ["Let U No", "DJ Rashad, avec DJ Spinn, 2013"],
    "lite-spots": ["Lite Spots", "Kaytranada, 2016"],
    "crime-pays": ["Crime Pays", "Freddie Gibbs et Madlib, Bandana, 2019", "90fdf181e2"],
    "accordion": ["Accordion", "Madvillain, 2004"],
    "gonna-make-it": ["We Gonna Make It", "Jadakiss et Styles P, 2001"]
  };
  const TRI = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="l" d="M6 3v18l15-9z" fill="currentColor"/><path class="s" d="M5 3h5v18H5zM14 3h5v18h-5z" fill="currentColor"/></svg>`;
  const at = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const donnees = (l, k) => `data-liste="insp-${l}" data-cle="${k}" data-src="https://infra180-api.pages.dev/audio/assets/music/streams/inspi/${k}.m4a" data-t="${at(S[k][0])}" data-a="${at(S[k][1])}"`;
  // sous le titre : l'artiste et l'année, sans l'album quand la ligne serait trop longue (data-a garde tout)
  const court = a => { if (a.startsWith("Tyler")) return "Tyler, the Creator, 2017"; const p = a.split(", "); return a.length > 27 && p.length > 2 && /^\d{4}$/.test(p[p.length - 1]) ? p[0] + ", " + p[p.length - 1] : a.length > 34 ? p[0] : a; };
  const son = (l, k) => `<button class="son" ${donnees(l, k)}>${TRI}<span><b>${at(S[k][0])}</b><small>${at(court(S[k][1]))}</small></span></button>`;
  // un morceau d'INFRA : chemin, titre, ce qu'on y entend
  const infra = (l, f, t, d) => `<button class="son" data-liste="insp-${l}" data-cle="${f.split("/").pop().replace(".m4a", "")}" data-src="${f[0] == "/" ? f : FLUX + f}" data-t="${t}" data-a="INFRA">${TRI}<span><b><bdi>${t}</bdi></b><small>${d}</small></span></button>`;
  const sons = (l, ks, plus = "") => `<div class="li">${ks.split(" ").filter(Boolean).map(k => son(l, k)).join("")}${plus}</div>`;
  const poc = (l, k) => `<button class="son poc" aria-label="${at(S[k][0] + ", " + S[k][1])}" title="${at(S[k][0] + ", " + S[k][1])}" ${donnees(l, k)}><img src="${D}pochettes/${S[k][2]}.webp" alt="" draggable="false">${TRI}</button>`;
  const pocs = (l, n, ks) => `<div class="pocs" style="--n:${n}">${ks.split(" ").map(k => poc(l, k)).join("")}</div>`;
  const src = f => f.includes("/") ? f : `${D}photos/${f}.webp`;
  const img = (f, pos = "50% 50%", alt = "") => `<img src="${src(f)}" alt="${alt}" style="object-position:${pos}" draggable="false">`;
  const cr = t => `<p class="lg">${t}</p>`;

  const texte = (t, h, bas = "") => `<div class="mg insp"><h2>${t}</h2><div class="tx">${h}</div>${bas}</div>`;
  const plein = (f, pos, c, t, h, bas = "") => `<div class="insp plein">${img(f, pos, t)}<div class="sur"><h2>${t}</h2><div class="tx">${h}</div>${bas}${cr(c)}</div></div>`;
  const bande = (f, pos, haut, c, t, h, bas = "") => `<div class="mg insp in-bande" style="--h:${haut}cqw">${img(f, pos, t)}${cr(c)}<h2>${t}</h2><div class="tx">${h}</div>${bas}</div>`;
  const col = (f, pos, cote, c, t, h, bas = "") => `<div class="insp col ${cote}">${img(f, pos, t)}<div class="mg"><h2>${t}</h2><div class="tx">${h}</div>${bas}${cr(c)}</div></div>`;
  const coin = (f, pos, cls, c, t, h, bas = "") => `<div class="mg insp in-coin ${cls}"><div class="ht"><h2>${t}</h2>${img(f, pos)}</div>${cr(c)}<div class="tx">${h}</div>${bas}</div>`;
  const rang = (haut, t, h, bas = "", c = "") => `<div class="mg insp in-rang">${haut}${c && cr(c)}<h2>${t}</h2><div class="tx">${h}</div>${bas}</div>`;
  const gens = l => `<div class="in-gens" style="--n:${l.length}">${l.map(([f, p]) => img(f, p)).join("")}</div>`;
  const grille = (l, n, ks) => `<div class="insp in-grille">${pocs(l, n, ks)}</div>`;

  // la selekta : dix-huit bacs. Tous les titres sont déjà dans la page de droite, un seul bac est montré ; chaque bac est une liste qui s'enchaîne
  const BACS = [
    ["À la maison", "outta get-busy hot-in-herre hey-ya way-move remember tu-me-plais son-qui-tue halls-sales civilise"],
    ["En primaire", "teachers face emotion riders flutter ssx best-friend that-girl no-no-no blow-mind rich-girl"],
    ["J Dilla", "fall-in-love runnin wont-do dont-cry time nag-champa earl taku"],
    ["New York", "everyday me-my ready-die hard temperature"],
    ["Mixtapes", "diet wassup peso palace purple-swag purple-kisses funky-hos thug-waffle herb-shuttles shot-you-down mary cant-get-out"],
    ["Collège et lycée", "sunroof money-trees spiteful blow-high in-my-dreams marilyn perrion last-song"],
    ["Côte Ouest", "g-thang aint-no-fun dogg-pound hold-on white-man temptations aint-easy california bitch-please drop-it blown"],
    ["Soul", "i-want-you inside dreaming suavecito war sunshine bottle"],
    ["Funk", "heartbeat all-night this-beat forget cutie strange love-come illusion hollywood"],
    ["House et footwork", "hourglass weekend gypsy in-da-club-11 feelin wack drive-i75 for-the-money around-world revolution-909 burnin"],
    ["Rock et pop", "friends 1901 the-look try"],
    ["Beatmakers", "be-your-girl thuggin scottie-beam earthquake antidote no-idea"],
    ["Baile funk", "jlz-pegada jlz-gostosinho jlz-envolvencia jlz-entao vhoor kalimba noite"],
    ["Marseille", "marseille-nuit dernier-coup taxi amour-risque sidieu"],
    ["Rap français", "infini niamtougou galactik french-toast guizmo-intro normal chagrin baton-rouge"],
    ["Memphis", "still-pimpin stay-fly"],
    ["Aujourd’hui", "teeth see-you ayonha fairuz khorshid dalida massaru dub"],
    ["Breaking Bad", "didnt-i crystal bb-tamacun bb-man bb-train bb-soul bb-peanut bb-banderilla bb-people bb-enchanted bb-horse bb-venido bb-windy bb-shambala bb-pelada bb-digital tijoux truth bb-crickets bb-clear bb-goin bb-true"]];
  let ouvert = 0;
  const montrer = (livre, n) => { ouvert = n; livre.querySelectorAll(".sk-bacs button").forEach((b, i) => { b.classList.toggle("la", i == n); b.setAttribute("aria-pressed", i == n); }); livre.querySelectorAll(".sk-bac").forEach((d, i) => d.hidden = i != n); livre.querySelectorAll(".sk-titres h2").forEach(h => h.textContent = BACS[n][0]); };
  const livreDe = el => el.closest(".obj") || el.parentNode;
  const bacs = { h: `<div class="mg insp sk-bacs"><h2>La selekta</h2><div class="tx"><p>154 titres, en entier, sortis de ma bibliothèque.</p></div><div class="sk-noms" role="group" aria-label="Les bacs à disques">${BACS.map(([n], i) => `<button class="mot-k${i ? "" : " la"}" aria-pressed="${!i}">${n}</button>`).join("")}</div></div>`,
    monter(el) { el.querySelectorAll(".mot-k").forEach((b, i) => b.onclick = v => { v.stopPropagation(); montrer(livreDe(el), i); const d = livreDe(el).querySelector(".sk-titres"); if (d) d.scrollTop = 0; }); montrer(livreDe(el), ouvert); } };
  const titres = { h: `<div class="mg insp sk-titres"><h2>${BACS[0][0]}</h2>${BACS.map(([, ks], i) => `<div class="li sk-bac"${i ? " hidden" : ""}>${ks.split(" ").map(k => son("bac" + i, k)).join("")}</div>`).join("")}</div>`,
    monter(el) { montrer(livreDe(el), ouvert); } };

  const pages = [
    // 1. Ma mère | OutKast
    texte("Ma mère", `<p class="gr">Le raï, le samedi matin, pendant qu’elle faisait la cuisine.</p><p>L’amour de la musique me vient surtout d’elle. Elle en écoutait beaucoup : du raï, Michael Jackson. Et elle aimait danser. Il y avait <em>HIStory</em>, avec sa statue sur la pochette. Petit, elle me faisait un peu peur.</p><p>Mon père aimait la musique aussi, plus discrètement. En voiture, il nous laissait mettre la nôtre. Avec mes frères, c’était presque toujours du rap.</p>`, sons("mere", "remember", infra("mere", "/assets/music/streams/v20261012T202357Z-906cb1f7e8/d-2-0141/04-candana.m4a", "CANDANA", "INFRA, avec un sample d’<i>HIStory</i>"))),
    plein("images/inspirations/outkast.webp", "42% 50%", "Big Boi et André 3000, août 2014. Sven Mandel, CC BY-SA 3.0", "OutKast", `<p>« Hey Ya! » et « The Way You Move », c’est la radio de mon enfance. Deux tubes, un seul disque.</p>`, sons("outkast", "hey-ya way-move")),

    // 2. Seize pochettes | À la maison
    grille("maison", 4, "outta get-busy hot-in-herre hey-ya way-move remember son-qui-tue halls-sales tu-me-plais teachers face no-no-no rich-girl riders flutter ssx"),
    texte("À la maison", `<p>Il y avait <em>2001</em> de Dr. Dre, 50 Cent, Eminem, et tout ce qui passait à la radio : Sean Paul, Nelly, du rap et du R&amp;B. Mon frère écoutait Grödash, des Ulis, et Rohff. « Le son qui tue », avec Natty, qu’est-ce qu’on l’a écouté.</p><p class="gr">J’ai découvert beaucoup de musique en jouant.</p><p>Les Chemical Brothers dans <em>Burnout</em>. Snoop Dogg avec les Doors dans <em>Need for Speed</em>. Et toute la bande-son de <em>SSX On Tour</em> : c’est là que je suis tombé sur Bonobo. Bien plus tard, j’ai appelé un de mes morceaux SSX.</p>`, sons("manette", "flutter", infra("manette", "ldc13/06-ssx.m4a", "SSX", "INFRA, LDC13"))),

    // 3. Daft Punk | Pharrell
    bande("daftpunk-2013-promo", "50% 0%", 46, "Daft Punk, 2013. Sony Music Entertainment, CC BY 4.0", "Daft Punk", `<p><em>Homework</em> en boucle, puis <em>Interstella 5555</em> : je ne compte plus les fois où je l’ai regardé. Dans « Teachers », ils remercient leurs maîtres. Le premier nom, c’est Paul Johnson. À côté, tout le monde écoutait Lunatic.</p>`, sons("daft", "teachers face emotion civilise")),
    col("pharrell-2010", "50% 20%", "d", "Pharrell Williams, 2010. kallerna, CC BY-SA 3.0", "Pharrell", `<p class="gr">On n’est pas timide, ici.</p><p>Les Neptunes ont fait énormément pour la musique, Britney Spears comprise.</p><p>Et <em>In My Mind</em>, son album solo, je l’ai usé.</p>`, sons("pharrell", "best-friend that-girl")),

    // 4. Eve | Biggie
    bande("eve-mika", "50% 42%", 50, "Eve. Mika-photography, CC BY-SA 3.0", "Eve", `<p>« No, No, No », pour la ligne de basse : derrière, un classique du reggae, chanté par Dawn Penn. Puis deux titres avec Gwen Stefani, produits par Dr. Dre.</p>`, sons("eve", "no-no-no blow-mind rich-girl")),
    coin("biggie-mcintyre-1994", "50% 40%", "", "Été 1994. David McIntyre", "Noto&shy;rious<br>B.I.G.", `<p class="gr">En cinquième, « Everyday Struggle » était mon réveil.</p><p>Une phrase entière de Dave Grusin qui tourne, avec une batterie bien nette dessous. C’est ce que je cherche à faire aujourd’hui.</p>`, sons("biggie", "everyday either-way me-my ready-die juicy big-poppa")),

    // 5. Queensbridge | Perrion
    texte("Queensbridge", `<p>Un peu plus tard, Nas : « It Ain’t Hard to Tell », un classique, produit par Large Professor.</p><p>De la même cité, Mobb Deep. <em>The Infamous</em>, pour son mixage. Mon morceau, c’est « Temperature’s Rising ».</p><p class="gr">Derrière, il y a un sample de Patrice Rushen. Et derrière le mixage, il y a Q-Tip. J’adore Q-Tip.</p>`, sons("queens", "hard human-nature temperature where-love ny-state world-yours")),
    bande("perrion_tru", "40% 12%", 45, "Truants, janvier 2012. Photographe non crédité", "Perrion", `<p class="gr">Celui qui a tout changé.</p><p>Il posait sur des prods qui n’étaient pas faites pour le rap. C’est exactement ce que je fais aujourd’hui avec les voix. Et c’est lui qui m’a fait découvrir MF DOOM.</p>`, sons("perrion", "perrion last-song")),

    // 6. Little Simz | A$AP Rocky
    col("simz-2025", "50% 12%", "g", "Toronto, 2025. JoshPopov, CC BY 4.0", "Little Simz", `<p>Je l’ai découverte au collège, avec « Marilyn Monroe ». Aujourd’hui, sa voix est dans huit de mes morceaux.</p><p>Au collège aussi, sur Internet, Ta-ku : cinquante beats pour J Dilla, un par jour.</p>`, sons("simz", "marilyn taku", infra("simz", "moremi-ajasoro/02-mood.m4a", "MOOD", "INFRA, avec sa voix"))),
    bande("rocky2", "50% 18%", 50, "Toronto, 10 août 2013. The Come Up Show, CC BY 2.0", "A$AP Rocky", `<p>« C’est qui, lui ? Il rappe devant une villa, en mocassins et en slim. » C’était le clip de « Wassup ». Sa première mixtape est incroyable, comme les prods de Clams Casino.</p>`, sons("rocky", "wassup peso palace purple-swag")),

    // 7. Brooklyn | Kendrick Lamar
    rang(pocs("brooklyn", 4, "funky-hos thug-waffle herb-shuttles shot-you-down"), "Brooklyn", `<p class="gr">Le lycée, c’était américain.</p><p>« Funky Ho’$ », je l’adore. Joey Bada$$ a 17 ans quand il donne <em>1999</em>, en juin 2012. Avec les Flatbush Zombies et The Underachievers, ils s’appellent Beast Coast. Au printemps 2013, ils partent en tournée ensemble.</p><p>Autour de Rocky, il y avait aussi SpaceGhostPurrp, de Miami. Et du côté de Kendrick, ScHoolboy Q et Isaiah Rashad.</p>`, sons("brooklyn", "purple-kisses stay-fly")),
    plein("kendrick1", "50% 10%", "Bonnaroo, 7 juin 2012. Jon Elbaz, CC BY 2.0", "Kendrick", `<p><em>good kid, m.A.A.d city</em>, en boucle. Et juste avant, <em>Section.80</em>. Mes frères passaient Kid Cudi sans arrêt. Moi, c’est « In My Dreams ».</p>`, sons("kendrick", "money-trees spiteful blow-high in-my-dreams")),

    // 8. Curren$y | Dr. Dre
    plein("images/inspirations/currensy.webp", "50% 8%", "Octobre 2010. thecomeupshow, CC BY 2.0", "Curren$y", `<p>Il ne faut pas le sous-estimer. « Sunroof » et « Can’t Get Out » ont le même disque derrière : Arthur Verocai, 1972. Mon goût pour la musique brésilienne vient de là.</p>`, sons("currensy", "sunroof cant-get-out mary")),
    bande("dre-idriss-redferns", "50% 30%", 39, "Dr. Dre sur scène. Sal Idriss, Redferns", "Dr. Dre", `<p class="gr">La propreté.</p><p>Pour moi, Dr. Dre était un ingénieur du son. Je ne savais pas trop ce que ça voulait dire, alors j’ai cherché. C’est lui qui m’a donné envie de mixer.</p>`, sons("dre", "g-thang haywood bumpy mccallum")),

    // 9. Tupac et Snoop, neuf pochettes | Marvin Gaye
    rang(`<div class="mosa">${img("2pac-regal-1994", "47% 30%", "Tupac")}${pocs("ouest", 3, "g-thang aint-no-fun dogg-pound hold-on white-man temptations california bitch-please drop-it")}</div>`, "Tupac, Snoop", `<p>La discographie de Tupac, je me la suis butée. Celui qui m’a le plus marqué, c’est « Hold On, Be Strong », pour les paroles et pour la prod. Snoop Dogg, c’est d’abord avec Dre, ensuite avec Pharrell : <em>R&amp;G</em>, en entier.</p>`, sons("tupac", "hold-on aint-easy white-man blown"), "Tupac, Chicago, mars 1994. Raymond Boyd, Getty Images"),
    plein("marvin", "50% 26%", "Hitsville West, Los Angeles, 1973. Jim Britt, Motown", "Marvin Gaye", `<p>Dr. Dre kiffait sur lui, dans une vidéo. Je ne comprenais pas. Alors j’ai tout écouté. Grosse claque.</p>`, sons("marvin", "i-want-you")),

    // 10. Soul et funk | House
    rang(pocs("soul", 5, "inside dreaming suavecito war sunshine bottle forget all-night this-beat hollywood"), "Soul et funk", `<p>« Inside My Love » de Minnie Riperton, puis Malo, War, Roy Ayers. « The Bottle » de Gil Scott-Heron, grâce à Guizmo. Et la funk : Earth, Wind &amp; Fire, et dix-huit volumes de <em>Funky Collector</em>.</p>`, sons("funk", "heartbeat love-come cutie strange illusion lyrics")),
    texte("House", `<p>Au lycée, la house de Chicago. Surtout « Hour Glass Figure » de Paul Johnson, qui sample Minnie Riperton. Et « Intro » d’Alan Braxe et Fred Falke.</p><p>Aaron-Carl m’a inspiré aussi. « Drive (I-75) » et « For the Money », deux classiques. Je ne sais même pas comment un humain a pu faire cette musique.</p><p>À côté, du rock et de la pop : les Rolling Stones, Phoenix, Justice. Et Metronomy, un groupe que j’adore.</p>`, sons("house", "hourglass drive-i75 for-the-money weekend gypsy friends 1901 the-look")),

    // 11. DJ Rashad | Madlib et Freddie Gibbs
    plein("djrashad-2013-moscou", "50% 0%", "Moscou, 30 mars 2013. Timothy Misir, CC BY 2.0", "DJ Rashad", `<p>Il prend un sample, et il met dessus des batteries très étranges, avec des rythmes cassés. Je suis fanatique.</p>`, sons("rashad", "in-da-club-11 feelin wack hoc on-my-way let-u-no")),
    bande("madlib-gibbs-2014", "50% 8%", 45, "Freddie Gibbs et Madlib, mars 2014. Carl Pocket, CC BY-SA 2.0", "Madlib, Gibbs", `<p>Laisser tourner le disque. Madlib, pour moi, c’est avec Freddie Gibbs. Je l’ai découvert sur « Thuggin’ ». Et Gibbs, il sortait plein de mixtapes : « The Diet », avec Pharrell, une petite pépite.</p>`, sons("madlib", "thuggin way-star diet crime-pays")),

    // 12. Les beatmakers | Seize pochettes
    rang(gens([["kaytranada-2016-sept", "50% 30%"], ["vhoor-2024-billboard", "48% 60%"], ["alchemist-2014", "62% 20%"], ["doom-2011", "40% 20%"]]), "Les beatmakers", `<p>J Dilla, celui qui m’a le plus inspiré. Kaytranada, l’époque SoundCloud. VHOOR, qui m’a donné envie de produire du baile funk. The Alchemist, un peu plus lui, maintenant. MF DOOM, le masque et la boucle. Et WondaGurl, derrière Travis Scott et Don Toliver.</p>`, sons("beat", "be-your-girl vhoor scottie-beam accordion lite-spots gonna-make-it"), "Kaytranada, The Come Up Show, CC BY 2.0. VHOOR, amorr.stu. The Alchemist, Carl Pocket, CC BY-SA 2.0. MF DOOM, Possan, CC BY-SA 3.0"),
    grille("beats", 4, "fall-in-love runnin wont-do time nag-champa earl taku jlz-entao earthquake scottie-beam antidote no-idea vhoor kalimba jlz-gostosinho jlz-envolvencia"),

    // 13. Marseille | Le rap français
    plein("iam-2018", "50% 18%", "Akhenaton, 20 juillet 2018. Thesupermat, CC BY-SA 4.0", "Marseille", `<p>Lunatic, Kool Shen, et surtout IAM, pour le son : la propreté. Et <em>Si Dieu veut…</em> de la Fonky Family tourne encore dans mes playlists.</p>`, sons("marseille", "petit-frere marseille-nuit sidieu amour-risque dernier-coup taxi")),
    rang(gens([["joke1", "52% 40%"], ["syzer1", "50% 60%"], ["dz_loveni", "50% 30%"], ["dz_jul", "60% 30%"], ["freeze1", "50% 0%"]]), "Le rap français", `<p>Joke, son premier album en entier. Loveni et Myth Syzer. <em>Normal</em> de Guizmo. Jul, ses acapellas m’ont fait changer d’avis. Freeze Corleone, j’ai posé les siennes ailleurs.</p>`, sons("francais", "infini niamtougou galactik french-toast chagrin baton-rouge", infra("francais", "naviguer/02-santoro.m4a", "SANTORO", "INFRA, avec la voix de Jul") + infra("francais", "/assets/music/streams/v20261118T225731Z-2f53a49691/alexandria/06-facile.m4a", "FACILE", "INFRA, Freeze Corleone")), "Joke, Pablo029. Myth Syzer, FranckyQueso. Freeze Corleone, Owen Da Silva-Manière, tous trois CC BY-SA 4.0. Loveni et Jul, Deezer, non crédités"),

    // 14. Les rappeuses | Aujourd’hui
    coin("kim1", "50% 30%", "in-petit", "Lil’ Kim, 4 octobre 2008. windyjonas, CC BY 4.0", "Les rappeuses", `<p>Il y a eu Lil’ Kim : sa présence, sa manière de rapper. Alors j’ai cherché, dans le monde entier. Souvent, je donne au morceau le nom d’une reine ou d’une divinité de chez elles.</p>`, `<div class="li">${[["fond-diffus/03-jolie", "JOLIE", "Lil’ Kim"], ["asase-yaa/01-linguere", "LINGUERE", "Mamy Victory, Dakar"], ["asase-yaa/02-oya", "OYÁ", "Duquesa, Bahia"], ["asase-yaa/03-oxala", "OXALA", "AJULLIACOSTA, São Paulo"], ["asase-yaa/07-mizuhanome", "MIZUHANOME", "Namichie, Japon"], ["asase-yaa/08-mahsati-ganjavi", "MAHSATI GANJAVI", "Roody, Téhéran"], ["asase-yaa/09-shajar-al-durr", "SHAJAR AL-DURR", "Lella Fadda, Le Caire"], ["kali/05-xochipilli", "XOCHIPILLI", "FLVCKKA, Mexique"], ["mami-wata/08-trap-mama", "Trap Mama", "Le Juiice"], ["/assets/music/streams/v20260621T185645Z-68a2576edc/v-23pi56/05-etna", "ETNA", "Ele A, Lugano"], ["v-23pi56/01-laverna", "LAVERNA", "Princess Loko, Memphis"]].map(([f, t, d]) => infra("rappeuses", f + ".m4a", t, d)).join("")}${son("rappeuses", "still-pimpin")}</div>`),
    rang(gens([["kali-2015", "50% 10%"], ["tyler-2025", "50% 10%"], ["hardy-1966", "50% 20%"], ["dalida-1967", "50% 15%"]]), "Aujourd’hui", `<p>Kali Uchis, que j’adore. <em>Flower Boy</em> de Tyler, the Creator. Hamid Al Shaeri, un génie. Françoise Hardy et Dalida, découvertes très tard. Et <em>Breaking Bad</em>, refait en entier pendant le Covid : vingt-deux morceaux de la série sont dans ma bibliothèque.</p>`, sons("jour", "teeth see-you ayonha fairuz khorshid dalida"), "Kali Uchis, Ralph Arvesen, CC BY 2.0. Tyler, Lygonstreet, CC BY-SA 4.0. Françoise Hardy, Vittoriano Rastelli. Dalida, Brown/Rouget/DALLE"),

    // 15. Breaking Bad en pochettes | Mes portes
    grille("bb", 5, "didnt-i crystal bb-tamacun bb-man bb-train bb-soul bb-peanut bb-banderilla bb-people bb-enchanted bb-horse bb-venido bb-windy bb-shambala bb-pelada bb-digital tijoux truth bb-crickets bb-clear bb-goin bb-true massaru dub try"),
    texte("Mes portes", `<p>Douze playlists, et ceux qui y reviennent le plus. Autour, il y a aussi Soapkills, Cheikha Rimitti et Toro y Moi.</p>`, `<ul class="portes">${[["Orient funk", "Hamid Al Shaeri, Ahmed Mounib, Raïna Raï"], ["Brazil", "Massaru, Bradockdan, Victor Henry"], ["Juke, Jersey", "DJ Rashad, DJ Spinn, Taso"], ["House", "I:Cube, Soichi Terada, Paul Johnson"], ["Dub, reggae", "King Tubby, Prince Far I, Augustus Pablo"], ["Le SUM", "Akhenaton, Fonky Family, Le Rat Luciano"], ["Film", "Piero Piccioni, Piero Umiliani, Sven Libaek"], ["Parle plus bas", "Françoise Hardy, Dalida, Saâda Bonaire"], ["Sicilia", "Mina, Lucio Battisti, Ornella Vanoni"], ["Crystal Blue Persuasion", "The Zombies, Tommy James, Love"], ["Suavecito", "Joe Bataan, El Chicano, Malo"], ["Tournesol", "Nujabes, Fat Jon, Force of Nature"]].map(([n, a]) => `<li><b>${n}</b>${a}</li>`).join("")}</ul>`),

    // 16. Dans ma musique | Le passeur
    texte("Dans ma musique", `<p class="gr">Tout ce que j’ai écouté est là, quelque part.</p>`, `<div class="li">${[["impression/08-h2", "H2", "La voix de Tupac"], ["cerises/10-wave", "Wave", "La voix de Biggie"], ["impression/09-horus", "HORUS", "La voix de Nas"], ["voyager/03-julabes", "JULABES", "Un sample de Nujabes"], ["he-4-0026/09-phi", "PHI", "Un sample de DJ Rashad"], ["peches/05-soleil-qui-se-couche", "Soleil qui se couche", "La voix de Curren$y"], ["/assets/music/streams/v20261118T225731Z-2f53a49691/alexandria/10-glass", "GLASS", "La voix de Freddie Gibbs"], ["sanguin/04-frequentation", "FREQUENTATION", "Un sample de Leon Ware"], ["nahda/06-athena", "ATHENA", "La voix de Guizmo"], ["salam/05-track-5", "زيتون", "Un sample de Cheb Hasni"], ["cerises/02-baklava", "baklava", "Un sample d’Ahmed Fakroun"], ["/assets/music/streams/v20261118T225731Z-2f53a49691/alexandria/07-que-des-mots", "QUE DES MOTS", "Un sample de Dalida"], ["mami-wata/08-trap-mama", "Trap Mama", "Un sample de Françoise Hardy"], ["h-1-008/08-mistral", "MISTRAL", "La voix de Jul"]].map(([f, t, d]) => infra("moi", f + ".m4a", t, d)).join("")}</div>`),
    texte("Le passeur", `<p>Mes premiers samples, je les ai trouvés dans les musiques de film italiennes : Piero Piccioni, Stelvio Cipriani. Puis sur la chaîne YouTube d’André Navarro. Au début, je croyais qu’il fallait tout découper. Ma manière à moi, c’est de laisser le sample respirer.</p><p class="gr">Je suis né au milieu de toute cette musique. Maintenant, j’en fais, et je suis fier de la continuer.</p><p>Je n’en suis pas le porte-étendard. Juste le passeur. Peut-être que ça s’éteindra avec moi, mais d’autres passeront la flamme. C’est ça qui est beau.</p><p class="gr">Rien ne nous appartient.</p>`),

    // 17. La selekta : les bacs à gauche, leurs titres à droite
    bacs, titres
  ];
  return { pages };
})();
