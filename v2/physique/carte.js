// Orvane V2, prototype — LA PHYSIQUE : LA CARTE (physique/carte.js)
// La grande échelle : un continent d'environ 200 zones de 250 km, de 15 à 70° nord, entouré de mer, avec ses chaînes de montagnes
// et ses îles (le lot G ; la petite carte d'avant, 8 × 5 zones entre 35 et 55° nord, un océan à l'ouest, reste une ablation).
// Chaque zone est un état en couches :
//  - la MATIÈRE : son altitude, son relief, ce dont son sol est fait (roche, sol, sable, vase), ses cavités, ses galeries ;
//  - l'ÉNERGIE : son enthalpie (d'où sa température), le soleil qu'elle reçoit, la durée du jour, la lumière ;
//  - l'EAU : celle du sol, celle de surface (lacs, marais, rivières), la neige, l'humidité de l'air ;
//  - les FLUIDES : la pression, le vent, le débit et le courant de ses rivières.
// Un cycle (un mois) les fait évoluer par des lois simples et connues :
//  - un bilan d'énergie à la Budyko-Sellers : le soleil absorbé (selon la latitude, la saison, l'albédo), le rayonnement
//    infrarouge (A + B·T, la température ramenée au niveau de la mer : la montagne est plus froide), l'échange avec le reste de
//    la planète (γ·(T̄ − T), le transport de Budyko), la chaleur qui diffuse entre voisines et que porte le vent, l'air marin à l'ouest, la chaleur latente (l'eau qui s'évapore refroidit, la pluie qui
//    tombe réchauffe, la neige qui fond consomme) ;
//  - le vent : un vent dominant d'ouest, et l'air qui va du froid (haute pression) vers le chaud (basse pression) ;
//  - l'eau : l'air porte son humidité d'une zone à la suivante, sous le vent ; au-delà de la saturation (qui croît de 6,4 % par
//    degré), elle tombe, en pluie ou en neige ; l'eau s'infiltre, ruisselle vers l'aval, fait des rivières, des marais ;
//  - la matière : l'eau qui coule emporte un peu de sol et le dépose plus bas (en sable) ; la pluie creuse la roche (le karst) ;
//    un sol noyé devient vase ; les bêtes qui creusent ouvrent des cavités et des galeries.
// TROIS BILANS se referment à chaque cycle, au millionième près : l'énergie (en comptant la chaleur latente de la vapeur et de la
// neige), l'eau (le sol, la surface, la neige, l'air), la matière. Ce qui entre (le soleil, l'air marin, la chaleur des bêtes,
// l'humidité qui arrive) et ce qui sort (l'infrarouge, l'air qui part, les rivières qui quittent le continent) est compté.
// La carte tourne sans vie. Le vivant la modifie : le couvert des plantes (ombre, évaporation, albédo, il retient le sol), les
// galeries et les cavités, la chaleur des bêtes (réelle, et minuscule à cette échelle). Un barrage (une retenue) change les
// écoulements. Les lois, elles, ne changent jamais.
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const C = N ? require('../commun.js') : racine.V2Commun, Lo = N ? require('./lois.js') : racine.V2PhysiqueLois;
const { alea, graineDe, borner, arrondi, empreinte } = C;
const RAD = Math.PI / 180;
// les habitats : ceux que lit la règle du lot G (« riches »), et ceux de la règle d'avant (« cinq » : plaine, forêt, falaise,
// grotte, marais ; une ablation). Tous ont leur arène ; une zone n'en a qu'un.
const HABITATS_RICHES = ['prairie', 'foret', 'taiga', 'jungle', 'savane', 'steppe', 'toundra', 'desert', 'desert-froid', 'maquis', 'lande',
  'montagne', 'sommets', 'falaise', 'glacier', 'grotte', 'marais', 'mangrove', 'cote'];
const HABITATS_CINQ = ['plaine', 'foret', 'falaise', 'grotte', 'marais'];
const HABITATS = [...HABITATS_RICHES, 'plaine'];
const FORETS = ['foret', 'taiga', 'jungle'];
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];   // est, ouest, nord, sud (y croît vers le nord)

// ——— le soleil : l'insolation moyenne d'un jour (au sommet de l'atmosphère) et la durée du jour ———
function soleil(L, latitude, mois) {
  const phi = latitude * RAD, d = L.obliquite * RAD * Math.sin(2 * Math.PI * (mois - 2.7) / 12);   // mois 0 : janvier
  const x = -Math.tan(phi) * Math.tan(d), h0 = x >= 1 ? 0 : x <= -1 ? Math.PI : Math.acos(x);
  const Q = L.constante_solaire / Math.PI * (h0 * Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.sin(h0));
  return { insolation: Math.max(0, Q), photoperiode: 24 * h0 / Math.PI };
}
const qsat = (L, T) => L.q_ref * Math.exp(L.clausius * (T - 15));                       // mm d'eau que l'air peut porter
// la mer, en retard sur le soleil. Sur le continent (le lot G), elle suit la latitude comme les mers de la Terre (la température de
// surface moyenne : environ 26 °C par 15°, 14 °C par 45°, 2 °C par 70° ; −2 + 30 cos(φ)^1,8), et ses saisons sont plus faibles sous
// les tropiques ; elle ne descend pas sous −1,8 °C (la mer gèle). La petite carte : la même mer partout.
function oceanT(L, mois, latitude = 45) {
  if (L.ocean !== 'latitudes') return L.ocean_t + L.ocean_amplitude * Math.sin(2 * Math.PI * (mois - 4.5) / 12);
  return Math.max(-1.8, oceanBrut(L, mois, latitude));
}
// (le lot M) la même, sans plancher : ce vers quoi la mer de cette latitude tend ; sous le gel, elle fait de la glace
function oceanBrut(L, mois, latitude) {
  const moyenne = -2 + 30 * Math.cos(Math.abs(latitude) * RAD) ** 1.8, amp = L.ocean_amplitude * borner(Math.abs(latitude) / 45, 0.3, 1.3);
  return moyenne + amp * Math.sin(2 * Math.PI * (mois - 4.5) / 12);
}
// le vent dominant d'une latitude : les alizés de l'est sous 30°, le vent d'ouest de 30 à 66° (ses dépressions arrosent jusque-là),
// l'est polaire, plus faible, au-delà (la petite carte : l'ouest partout)
const sigmo = x => 1 / (1 + Math.exp(-x));
function ventDominant(L, latitude) {
  if (L.vents !== 'latitudes') return L.vent_dominant;
  const f = -0.8 + 1.8 * sigmo((latitude - 30) / 3) - 1.3 * sigmo((latitude - 66) / 3);
  return [L.vent_dominant[0] * f, L.vent_dominant[1]];
}
// l'air qui redescend des cellules de Hadley (vers 27°) : 1 au plus fort
const hadley = latitude => Math.exp(-(((Math.abs(latitude) - 27) / 8) ** 2));
// un côté de la zone donne-t-il sur la mer ? (une carte d'avant le lot G : seul le bord ouest)
const surMer = (z, k) => z.cotes ? z.cotes.includes(k) : (k === 1 && z.x === 0);
const nCotes = z => z.cotes ? z.cotes.length : (z.x === 0 ? 1 : 0);
const capaciteEau = (L, z) => 1000 * L.profondeur_sol * Lo.melange(L, z.matiere).porosite * (1 + z.galeries);   // mm
const capaciteChaleur = (L, z) => L.capacite_sol + L.capacite_eau * (z.eauSol + z.surface + z.neige);       // J/m²/K
const temperature = (L, z) => z.enthalpie / capaciteChaleur(L, z);

// ——— la naissance d'une carte ———
// la carte d'un monde : un continent (le lot G), ou la petite carte d'avant (L.carte : 'petite' ; ou une taille donnée, pour les étalons)
function creerCarte(L, graine, larg, haut) {
  if (L.carte === 'petite' || larg != null) return creerPetite(L, graine, larg ?? (L.carte === 'petite' ? L.carte_larg : 8), haut ?? (L.carte === 'petite' ? L.carte_haut : 5));
  return creerContinent(L, graine);
}
function creerPetite(L, graine, larg = 8, haut = 5) {
  const R = alea(graineDe(graine, 'carte'));
  const massifs = Array.from({ length: 2 + (R() < 0.5 ? 1 : 0) }, () => ({ x: R() * larg, y: R() * haut, h: 0.45 + R() * 0.45, r: 0.9 + R() * 0.8 }));
  const zones = [];
  for (let y = 0; y < haut; y++) for (let x = 0; x < larg; x++) {
    let alt = 0.06 * R() + 0.08 * (x / larg);
    for (const m of massifs) alt += m.h * Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) / (m.r * m.r));
    zones.push({ id: zones.length, x, y, altitude: borner(alt, 0, 1.4), latitude: L.latitude_sud + (L.latitude_nord - L.latitude_sud) * y / (haut - 1) });
  }
  const carte = { larg, haut, zones, cycle: 0, bilans: null, cumul: { energie: 0, eau: 0, matiere: 0 } };
  for (const z of zones) {
    z.voisins = DIRS.map(([dx, dy]) => (z.x + dx >= 0 && z.x + dx < larg && z.y + dy >= 0 && z.y + dy < haut) ? (z.y + dy) * larg + z.x + dx : -1);   // -1 : le bord
  }
  for (const z of zones) {
    z.pente = Math.max(...z.voisins.filter(v => v >= 0).map(v => Math.abs(zones[v].altitude - z.altitude)));
    const roche = borner(z.altitude * 0.8 + z.pente * 0.8 - 0.3 + 0.15 * R()), sable = (1 - roche) * 0.25 * R() * (z.altitude < 0.3 ? 1 : 0.3);
    z.matiere = { roche, sol: 1 - roche - sable, sable, vase: 0 };
    z.roche = roche;
    z.cavites = roche > 0.45 && R() < 0.4 ? 0.4 + 0.3 * R() : 0.02 * R();   // un karst, ici et là
    z.galeries = 0; z.retenue = 0; z.couvert = 0.3;
    const T0 = 15 - 0.6 * (z.latitude - 45) - L.gradient_altitude * z.altitude * L.altitude_m;
    z.eauSol = 0.5 * capaciteEau(L, z); z.surface = 0; z.neige = 0; z.humidite = 0.6 * qsat(L, T0);
    z.enthalpie = T0 * capaciteChaleur(L, z); z.T = T0;
    z.vent = [L.vent_dominant[0], L.vent_dominant[1]]; z.pression = 0; z.pluie = 0; z.evaporation = 0; z.debit = 0; z.courant = 0;
    Object.assign(z, soleil(L, z.latitude, 0));
    z.lumiere = 1;
  }
  if (!zones.some(z => z.cavites > 0.45)) zones.reduce((a, b) => b.roche > a.roche ? b : a).cavites = 0.55;   // au moins une grotte
  for (const z of zones) {
    z.annuel = { T: z.T, humidite: z.eauSol / capaciteEau(L, z), surface: 0, pluie: 0, neige: 0, vent: [...z.vent], courant: 0, lumiere: 1 };
    z.lumiere = lumiereDe(z); z.habitat = habitat(z, L);
  }
  return carte;
}

// un bruit de valeurs, lissé : un nombre de 0 à 1 qui varie doucement d'une case à l'autre (pas : la taille de ses ondulations)
function bruit(R, larg, haut, pas) {
  const nx = Math.ceil(larg / pas) + 2, ny = Math.ceil(haut / pas) + 2, g = Array.from({ length: nx * ny }, () => R());
  const lisse = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = x / pas, fy = y / pas, ix = Math.floor(fx), iy = Math.floor(fy), tx = lisse(fx - ix), ty = lisse(fy - iy);
    const v = (i, j) => g[j * nx + i], a = v(ix, iy), b = v(ix + 1, iy), c = v(ix, iy + 1), d = v(ix + 1, iy + 1);
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
}
// la distance d'un point à un segment (en cases)
function distanceSegment(x, y, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy, t = l2 ? borner(((x - x0) * dx + (y - y0) * dy) / l2) : 0;
  return Math.hypot(x - (x0 + t * dx), y - (y0 + t * dy));
}
// LE CONTINENT (le lot G) : une grille de terre et de mer, la mer autour ; des chaînes de montagnes (avec leurs cols), des îles. Seules
// les cases de terre sont des zones ; un côté qui donne sur la mer (ou sur le bord de la grille) est une côte : l'air marin y entre,
// la mer y échange sa chaleur, les rivières s'y jettent, et les bêtes de terre ne le passent pas.
function creerContinent(L, graine) {
  const R = alea(graineDe(graine, 'carte')), larg = L.carte_larg, haut = L.carte_haut;
  // la terre : un bruit à trois échelles, moins une marge au bord de la grille (le continent est entouré d'océan) ; la part de terre est fixée
  const n1 = bruit(R, larg, haut, 6), n2 = bruit(R, larg, haut, 3), n3 = bruit(R, larg, haut, 1.5);
  const cont = [];
  for (let y = 0; y < haut; y++) for (let x = 0; x < larg; x++) {
    const d = Math.min(x, larg - 1 - x, y, haut - 1 - y);
    cont.push({ x, y, c: 0.5 * n1(x, y) + 0.3 * n2(x, y) + 0.2 * n3(x, y) - (d === 0 ? 0.4 : d === 1 ? 0.12 : 0) });
  }
  const nTerre = Math.round(L.part_terre * larg * haut), seuil = cont.map(c => c.c).sort((a, b) => b - a)[nTerre - 1];
  const terre = new Uint8Array(larg * haut);
  for (const c of cont) if (c.c >= seuil) terre[c.y * larg + c.x] = 1;
  // au moins une île : si toute la terre se tient, une case de mer loin de la côte devient une île (et parfois sa voisine)
  // (les morceaux de terre ; avec un minimum de zones, seuls ceux qui l'atteignent comptent)
  const morceaux = (min = 1) => {
    const lab = new Int32Array(larg * haut).fill(-1); let n = 0, grands = 0;
    for (let i = 0; i < larg * haut; i++) if (terre[i] && lab[i] < 0) {
      const pile = [i]; lab[i] = n; let t = 0;
      while (pile.length) { const j = pile.pop(), x = j % larg, y = (j / larg) | 0; t++; for (const [dx, dy] of DIRS) { const a = x + dx, b = y + dy, k = b * larg + a; if (a >= 0 && a < larg && b >= 0 && b < haut && terre[k] && lab[k] < 0) { lab[k] = n; pile.push(k); } } }
      n++; if (t >= min) grands++;
    }
    return grands;
  };
  // au moins une île : si toute la terre se tient, un bloc de 2 × 2 zones au bord du continent en est détaché par un détroit (les zones
  // de terre qui l'entourent deviennent de la mer) ; l'île a quatre zones, assez pour être une région
  // (le lot H : deux morceaux d'au moins quatre zones ; un îlot d'une zone, qui ne touche la terre que par un coin, ne compte pas)
  if (L.chaines === 'courtes' ? morceaux() < 2 : morceaux(4) < 2) {
    const blocs = [];
    for (let y = 1; y < haut - 2; y++) for (let x = 1; x < larg - 2; x++) {
      if (!(terre[y * larg + x] && terre[y * larg + x + 1] && terre[(y + 1) * larg + x] && terre[(y + 1) * larg + x + 1])) continue;
      if (x === 1 || y === 1 || x === larg - 3 || y === haut - 3) blocs.push([x, y]);
    }
    if (blocs.length) {
      const [bx, by] = blocs[Math.floor(R() * blocs.length)];
      for (let y = by - 1; y <= by + 2; y++) for (let x = bx - 1; x <= bx + 2; x++) {
        if (x < 0 || x >= larg || y < 0 || y >= haut) continue;
        if (x >= bx && x <= bx + 1 && y >= by && y <= by + 1) continue;
        terre[y * larg + x] = 0;
      }
    }
  }
  // les chaînes de montagnes : des crêtes le long de segments, que des cols entaillent ; et le relief de fond
  const cases = []; for (let i = 0; i < larg * haut; i++) if (terre[i]) cases.push(i);
  const courte = () => {
    const i = cases[Math.floor(R() * cases.length)], x0 = i % larg, y0 = (i / larg) | 0, a = R() * Math.PI, l = 4 + 6 * R();
    return { x0, y0, x1: x0 + Math.cos(a) * l, y1: y0 + Math.sin(a) * l, h: 1.5 + 1.1 * R(), w: 0.7 + 0.5 * R() };
  };
  const chaines = L.chaines === 'courtes' ? Array.from({ length: 2 + (R() < 0.5 ? 1 : 0) }, courte) : (() => {
    // (le lot H) une chaîne d'une côte à l'autre, d'ouest en est (à 25° près), entre le quart et les trois quarts de la hauteur : elle
    // partage le continent en un nord et un sud. Sa crête passe 2 700 m ; un ou deux cols (des creux le long de la crête) la laissent
    // passer. Puis une ou deux chaînes courtes, comme au lot G
    const yc = haut * (0.25 + 0.5 * R()), a = (R() - 0.5) * 50 * Math.PI / 180, demi = larg / 2 + 1.5;
    const xc = (larg - 1) / 2, dx = Math.cos(a) * demi, dy = Math.sin(a) * demi;
    const t = { x0: xc - dx, y0: yc - dy, x1: xc + dx, y1: yc + dy, h: 2.0 + 0.5 * R(), w: 1.0, cols: Array.from({ length: 1 + (R() < 0.5 ? 1 : 0) }, () => 0.2 + 0.6 * R()) };
    return [t, ...Array.from({ length: 1 + (R() < 0.5 ? 1 : 0) }, courte)];
  })();
  // la hauteur d'une chaîne en (x, y) : sa crête, que les cols creusent (une chaîne traversante), ou que le bruit des cols entaille
  const hauteurChaine = (c, x, y, bc) => {
    const d = distanceSegment(x, y, c.x0, c.y0, c.x1, c.y1), g = Math.exp(-((d / c.w) ** 2));
    if (!c.cols) return c.h * g * (0.55 + 0.45 * bc);
    const lx = c.x1 - c.x0, ly = c.y1 - c.y0, l = Math.hypot(lx, ly), s = borner(((x - c.x0) * lx + (y - c.y0) * ly) / (l * l)) * l;
    let f = 0.9 + 0.1 * bc;
    for (const col of c.cols) f *= 1 - 0.2 * Math.exp(-(((s - col * l) / 0.9) ** 2));
    return c.h * g * f;
  };
  const cols = bruit(R, larg, haut, 1.3), fond = bruit(R, larg, haut, 3);
  const zones = [], ids = new Int32Array(larg * haut).fill(-1);
  for (let y = 0; y < haut; y++) for (let x = 0; x < larg; x++) {
    if (!terre[y * larg + x]) continue;
    let alt = 0.04 + 0.06 * R() + 0.25 * fond(x, y);
    for (const c of chaines) alt += hauteurChaine(c, x, y, cols(x, y));
    ids[y * larg + x] = zones.length;
    zones.push({ id: zones.length, x, y, altitude: borner(alt, 0.01, 2.6), latitude: L.latitude_sud + (L.latitude_nord - L.latitude_sud) * y / (haut - 1) });
  }
  const mer = []; for (let i = 0; i < larg * haut; i++) if (!terre[i]) mer.push([i % larg, (i / larg) | 0]);
  const carte = { larg, haut, zones, mer, cycle: 0, bilans: null, cumul: { energie: 0, eau: 0, matiere: 0 } };
  for (const z of zones) {
    z.voisins = DIRS.map(([dx, dy]) => { const a = z.x + dx, b = z.y + dy; return a >= 0 && a < larg && b >= 0 && b < haut ? ids[b * larg + a] : -1; });
    z.cotes = z.voisins.map((v, k) => v < 0 ? k : -1).filter(k => k >= 0);   // les côtés qui donnent sur la mer
  }
  if (L.mer === 'zones') carte.mers = creerMers(L, larg, haut, terre, ids, zones);
  initialiserZones(L, R, zones, z => soleil(L, z.latitude, 0), z => ventDominant(L, z.latitude));
  return carte;
}
// (le lot M) LES ZONES DE MER : chaque case de mer de la grille. Sa distance à la terre fait sa profondeur (le plateau, au bord des
// côtes ; le large, plus loin) ; elle part à la température de sa latitude, sans glace. Chaque zone de terre sait quelle mer est
// de chaque côté (z.mers : -1 là où c'est la terre, ou le bord de la grille, la mer du dehors)
const HABITATS_MER = ['banquise', 'mer-froide', 'recif', 'plateau', 'large'];
function creerMers(L, larg, haut, terre, ids, zones) {
  const mid = new Int32Array(larg * haut).fill(-1), mers = [];
  for (let y = 0; y < haut; y++) for (let x = 0; x < larg; x++) if (!terre[y * larg + x]) {
    mid[y * larg + x] = mers.length;
    mers.push({ id: mers.length, x, y, latitude: L.latitude_sud + (L.latitude_nord - L.latitude_sud) * y / (haut - 1) });
  }
  const dedans = (a, b) => a >= 0 && a < larg && b >= 0 && b < haut;
  for (const m of mers) {
    m.voisins = DIRS.map(([dx, dy]) => dedans(m.x + dx, m.y + dy) ? mid[(m.y + dy) * larg + m.x + dx] : -1);
    m.terres = DIRS.map(([dx, dy]) => dedans(m.x + dx, m.y + dy) ? ids[(m.y + dy) * larg + m.x + dx] : -1);
  }
  // la distance à la terre (en cases, par les quatre côtés) : 1, la mer qui touche une côte
  const file = []; for (const m of mers) { m.distance = m.terres.some(t => t >= 0) ? 1 : Infinity; if (m.distance === 1) file.push(m); }
  while (file.length) { const m = file.shift(); for (const v of m.voisins) if (v >= 0 && mers[v].distance > m.distance + 1) { mers[v].distance = m.distance + 1; file.push(mers[v]); } }
  for (const m of mers) {
    if (!isFinite(m.distance)) m.distance = 9;
    m.profondeur = m.distance <= 1 ? 120 : m.distance === 2 ? 1500 : 3500;   // m : le plateau, la pente, le large
    m.T = oceanT(L, 0, m.latitude); m.glace = 0; m.flux = 0;
    m.annuel = { T: m.T, glace: 0 };
    m.habitat = habitatMer(m);
  }
  for (const z of zones) z.mers = DIRS.map(([dx, dy]) => dedans(z.x + dx, z.y + dy) ? mid[(z.y + dy) * larg + z.x + dx] : -1);
  return mers;
}
// l'habitat d'une zone de mer, lu sur son année (avec la même hystérésis que les terres) : la banquise, là où la glace tient une
// bonne part de l'année ; la mer froide ; le récif, sur le plateau chaud ; le plateau ; le large
function habitatMer(m) {
  const a = m.annuel, ici = h => m.habitat === h;
  if (a.glace > (ici('banquise') ? 0.25 : 0.35)) return 'banquise';
  if (a.T < (ici('mer-froide') ? 8.5 : 7.5)) return 'mer-froide';
  if (m.distance <= 1 && a.T > (ici('recif') ? 21.5 : 22.5)) return 'recif';
  return m.distance <= 1 ? 'plateau' : 'large';
}
// la part de la mer que la glace couvre, et ce qui passe encore entre la mer et l'air (W/m²/K, par côté)
const couvertGlace = (L, m) => borner(m.glace / L.glace_pleine);
const echangeMer = (L, m) => 1 / (1 / L.echange_ocean + m.glace / L.glace_conduction);

// (le lot M) un sous-pas de la mer : ce que les côtes lui ont pris ou donné (m.flux, J/m²), ce que les courants et la mer profonde
// rendent (vers la température de sa latitude) ; sous le gel, la chaleur qui manque fait de la glace ; au-dessus, la glace fond
// d'abord. La mer est hors des bilans de la carte (elle en est le dehors, comme avant) : ce qu'elle échange avec les côtes y est
// compté comme ce que la mer apporte.
function pasMers(L, Mers, mois, ds) {
  const rho = L.matieres.glace.densite * L.chaleur_fusion;   // J/m³ : fondre un mètre cube de glace
  for (const m of Mers) {
    const Cm = 1025 * 3990 * Math.min(m.profondeur, L.mer_melange);   // J/m²/K
    const rappel = L.mer_rappel * (oceanBrut(L, mois, m.latitude) - m.T) * ds;
    m.T += (rappel + m.flux) / Cm; m.flux = 0;
    if (m.T < L.mer_gel) { m.glace += (L.mer_gel - m.T) * Cm / rho; m.T = L.mer_gel; }
    else if (m.glace > 0) { const fond = Math.min(m.glace, (m.T - L.mer_gel) * Cm / rho); m.glace -= fond; m.T -= fond * rho / Cm; }
  }
}

// l'état de départ des zones (la matière, l'eau, la chaleur), puis leur année moyenne et leur habitat
function initialiserZones(L, R, zones, sol0, vent0) {
  const voisinsTerre = z => z.voisins.filter(v => v >= 0);
  for (const z of zones) z.pente = voisinsTerre(z).length ? Math.max(...voisinsTerre(z).map(v => Math.abs(zones[v].altitude - z.altitude))) : 0;
  for (const z of zones) {
    const roche = borner(z.altitude * 0.8 + z.pente * 0.8 - 0.3 + 0.15 * R()), sable = (1 - roche) * 0.25 * R() * (z.altitude < 0.3 ? 1 : 0.3);
    z.matiere = { roche, sol: 1 - roche - sable, sable, vase: 0 };
    z.roche = roche;
    // un karst, ici et là (sur le continent, ses chaînes font beaucoup de roche : un karst sur huit zones rocheuses, contre deux sur
    // cinq sur la petite carte)
    z.cavites = roche > 0.45 && R() < 0.12 ? 0.4 + 0.3 * R() : 0.02 * R();
    z.galeries = 0; z.retenue = 0; z.couvert = 0.3;
    const T0 = 15 - 0.6 * (z.latitude - 45) - L.gradient_altitude * z.altitude * L.altitude_m;
    z.eauSol = 0.5 * capaciteEau(L, z); z.surface = 0; z.neige = 0; z.humidite = 0.6 * qsat(L, T0);
    z.enthalpie = T0 * capaciteChaleur(L, z); z.T = T0;
    z.vent = [...vent0(z)]; z.pression = 0; z.pluie = 0; z.evaporation = 0; z.debit = 0; z.courant = 0;
    Object.assign(z, sol0(z));
    z.lumiere = 1;
  }
  if (!zones.some(z => z.cavites > 0.45)) zones.reduce((a, b) => b.roche > a.roche ? b : a).cavites = 0.55;   // au moins une grotte
  for (const z of zones) {
    z.annuel = { T: z.T, humidite: z.eauSol / capaciteEau(L, z), surface: 0, pluie: 0, neige: 0, vent: [...z.vent], courant: 0, lumiere: 1 };
    z.lumiere = lumiereDe(z); z.habitat = habitat(z, L);
  }
}

// l'habitat se lit sur l'état physique (l'année moyenne), avec une hystérésis : une forêt ne redevient pas plaine à chaque hiver
function habitat(z, L) {
  if (!L || L.habitats === 'cinq') return habitatCinq(z);
  // LES HABITATS RICHES (le lot G). Dans l'ordre : ce que fait la roche ou l'eau (une grotte, un glacier, un marais), puis le relief
  // (les sommets, une falaise, la montagne), la côte, puis le couvert et le climat de l'année (la température, la pluie : les biomes
  // de Whittaker). Chaque seuil a sa marge : une zone garde son habitat tant qu'elle n'a pas franchi le seuil de plus loin.
  const a = z.annuel || {}, ici = h => z.habitat === h;
  const plus = (h, s, d) => ici(h) ? s - d : s + d;   // il faut dépasser s (de d de plus pour y entrer, de d de moins pour en sortir)
  const moins = (h, s, d) => ici(h) ? s + d : s - d;  // il faut être sous s (de même)
  const T = a.T ?? z.T, P = (a.pluie ?? z.pluie) * 12, alt = z.altitude * L.altitude_m, cote = nCotes(z) > 0;
  if (z.cavites > plus('grotte', 0.45, 0.045)) return 'grotte';
  if (T < moins('glacier', -8, 1) && (a.neige ?? z.neige) > plus('glacier', 150, 15)) return 'glacier';
  // (un marais : de l'eau en surface toute l'année ; 100 mm en moyenne, les 6 % des terres les plus noyées, la part des zones humides
  // de la Terre ; la règle d'avant en demandait 40, sur une petite carte sans fronts)
  if ((a.surface ?? z.surface) > plus(ici('mangrove') ? 'mangrove' : 'marais', 100, 10)) return cote && T > 20 ? 'mangrove' : 'marais';
  if (alt > plus('sommets', 2600, 100)) return 'sommets';
  if (alt > plus('montagne', 1500, 100)) return 'montagne';
  // (une falaise : un front de montagne, raide et rocheux, plus bas que la montagne : 900 m de dénivelé avec une voisine ; la règle
  // d'avant, sur une carte sans chaînes, se contentait de 270 m)
  if (z.pente > plus('falaise', 0.6, 0.03) && z.roche > 0.45) return 'falaise';
  if (cote && alt < 250 && z.matiere.sable > plus('cote', 0.12, 0.01) && z.couvert < 0.5) return 'cote';   // (une côte basse et sableuse)
  // le couvert d'arbres : une forêt, de la taïga à la jungle
  const enForet = FORETS.includes(z.habitat);
  if (z.couvert > (enForet ? 0.45 : 0.55)) {
    if (T < moins('taiga', 3, 0.5)) return 'taiga';
    if (T > plus('jungle', 20, 0.5) && P > plus('jungle', 1500, 50)) return 'jungle';
    return 'foret';
  }
  // à découvert
  if (L.toundra === 'ete' ? (a.ete ?? z.T) < moins('toundra', 10, 0.5) : T < moins('toundra', 0, 0.5)) return 'toundra';
  if (P < moins(T >= 12 ? 'desert' : 'desert-froid', 250, 15)) return T >= 12 ? 'desert' : 'desert-froid';
  if (T > plus('savane', 20, 0.5)) return 'savane';
  if (P < moins('steppe', 450, 20)) return 'steppe';
  if (T > plus('maquis', 13, 0.5) && P < moins('maquis', 900, 30)) return 'maquis';
  if (P > plus('lande', 1100, 40) && T < 13) return 'lande';
  return 'prairie';
}
// la règle d'avant le lot G (une ablation)
function habitatCinq(z) {
  const marge = (h, s) => z.habitat === h ? 0.9 * s : 1.1 * s, a = z.annuel || {};
  if (z.cavites > marge('grotte', 0.45)) return 'grotte';
  if ((a.surface ?? z.surface) > marge('marais', 40)) return 'marais';
  if (z.pente > 0.18 && z.roche > 0.35) return 'falaise';
  if (z.couvert > marge('foret', 0.5)) return 'foret';
  return 'plaine';
}
// la lumière d'un jour dans la zone (1 : un plein soleil d'été), sous son couvert et dans ses cavités
const lumiereDe = z => borner(z.insolation / 450) * (1 - 0.65 * z.couvert) * (1 - 0.95 * borner(z.cavites * 1.6));

// ——— les stocks, pour les bilans ———
function stocks(L, carte) {
  let energie = 0, eau = 0, matiere = 0;
  for (const z of carte.zones) {
    energie += z.enthalpie + L.chaleur_latente * z.humidite - L.chaleur_fusion * z.neige;   // J/m² (la vapeur porte sa chaleur latente ; la neige en a perdu)
    eau += z.eauSol + z.surface + z.neige + z.humidite;                                      // mm
    matiere += z.altitude;                                                                    // unités d'altitude
  }
  return { energie, eau, matiere };
}

// ——— UN CYCLE DE LA CARTE ———
// vivant (facultatif) : par zone, { couvert (0..1), creuse (kg^(2/3) de bêtes enfouies par km²), chaleur (W/m²) }.
// ferme : sans soleil, sans infrarouge, sans océan, sans échange avec l'extérieur — un système fermé, pour les étalons.
function pasCarte(carte, L, vivant = null, opt = {}) {
  const ferme = !!opt.ferme, n = ++carte.cycle, mois = (n - 1) % L.annee, Z = carte.zones, dt = L.cycle_s;
  const avant = stocks(L, carte);
  const B = { energie: { soleil: 0, infrarouge: 0, ocean: 0, planete: 0, vivant: 0, vapeur_entree: 0, vapeur_sortie: 0 },
    eau: { vapeur_entree: 0, vapeur_sortie: 0, rivieres: 0 }, matiere: { sortie: 0 } };
  // ce que fait la vie (avant les flux : le couvert, la chaleur)
  for (const z of Z) {
    const v = vivant && vivant[z.id];
    if (v) { z.couvert = borner(v.couvert ?? z.couvert); z.chaleurVivant = v.chaleur || 0; z.creuse = v.creuse || 0; } else { z.chaleurVivant = 0; z.creuse = 0; }
  }
  // 1. le soleil
  for (const z of Z) Object.assign(z, soleil(L, z.latitude, mois));
  // 2. la pression et le vent : un vent dominant, et l'air qui va du froid vers le chaud
  // (le lot M : ce que lit la pression, c'est la température potentielle ; une montagne froide parce qu'elle est haute n'est pas
  // un anticyclone, et son air ne descend pas sur la plaine d'à côté. 'brute' : la température elle-même, la règle d'avant)
  const thv = L.chaleur === 'brute' ? Z.map(z => z.T) : Z.map(z => z.T + L.gradient_altitude * z.altitude * L.altitude_m);
  const Tm = thv.reduce((s, t) => s + t, 0) / Z.length;
  for (const z of Z) {
    z.pression = -0.5 * (thv[z.id] - Tm);   // hPa : une zone plus chaude que la moyenne est une dépression
    const vd = ventDominant(L, z.latitude);
    let u = vd[0], v = vd[1];
    DIRS.forEach(([dx, dy], k) => { const w = z.voisins[k]; if (w >= 0) { const d = (thv[w] - thv[z.id]) * L.vent_thermique / 2; u += d * dx; v += d * dy; } });
    z.vent = ferme ? [0, 0] : [u, v];
  }
  // la part de l'air d'une zone qui part vers chaque direction (selon le vent)
  const parts = z => { const [u, v] = z.vent, w = [Math.max(0, u), Math.max(0, -u), Math.max(0, v), Math.max(0, -v)], s = w[0] + w[1] + w[2] + w[3]; return s > 0 ? w.map(x => x / s) : [0, 0, 0, 0]; };
  // 3. l'évaporation (avant le transport de l'air)
  const latente = Z.map(() => 0);   // la chaleur latente reçue (+) ou prise (−) par chaque zone ce cycle, J/m²
  for (const z of Z) {
    const T = z.T, possible = T > -3 ? L.evaporation * (T + 3) : 0, cap = capaciteEau(L, z);
    const eS = Math.min(z.surface, possible);
    const beta = borner(z.eauSol / (0.75 * cap)) * (1 - z.couvert) + z.couvert * borner(z.eauSol / (0.4 * cap));   // les racines vont chercher l'eau
    const eW = Math.min(z.eauSol, (possible - eS) * borner(beta));
    z.surface -= eS; z.eauSol -= eW; z.humidite_evaporee = eS + eW; z.evaporation = eS + eW;   // elle entre dans l'air au fil des sous-pas
    latente[z.id] -= L.chaleur_latente * (eS + eW);
  }
  // 4. l'air porte son humidité d'une zone à la suivante, sous le vent, en sous-pas (en un mois, l'air traverse le continent
  //    plusieurs fois) ; à l'ouest, l'air marin arrive ; ailleurs, l'air du dehors ressemble à celui de la zone. La vapeur
  //    évaporée entre peu à peu ; au-delà de la saturation, elle tombe, et en averses quand il fait chaud.
  const K = L.sous_pas_air, m = ferme ? 0 : L.renouvellement_air, Mers = carte.mers;
  // l'air marin : celui de la mer qui borde la zone (le lot M : sa température, et moins de vapeur au-dessus de la glace) ; sans zones
  // de mer, celui de la latitude
  const qMer = Z.map(z => {
    if (!Mers) return L.ocean_humidite * qsat(L, oceanT(L, mois, z.latitude));
    let s = 0, n = 0;
    for (const k of z.cotes) { const w = z.mers[k]; s += w >= 0 ? L.ocean_humidite * qsat(L, Mers[w].T) * (1 - 0.9 * couvertGlace(L, Mers[w])) : L.ocean_humidite * qsat(L, oceanT(L, mois, z.latitude)); n++; }
    return n ? s / n : L.ocean_humidite * qsat(L, oceanT(L, mois, z.latitude));
  });
  const evapore = Z.map(z => z.humidite_evaporee || 0), neigeux = Z.map(z => z.T < 0);
  for (const z of Z) z.pluie = 0;
  for (let s = 0; s < K; s++) {
    const nq = Z.map(z => z.humidite + evapore[z.id] / K);
    for (const z of Z) {
      const p = parts(z), sortant = m * (z.humidite + evapore[z.id] / K);
      nq[z.id] -= sortant;
      p.forEach((w, k) => {
        if (w <= 0) return;
        const vers = z.voisins[k];
        if (vers >= 0) nq[vers] += sortant * w; else { B.eau.vapeur_sortie += sortant * w; B.energie.vapeur_sortie += L.chaleur_latente * sortant * w; }
        const oppose = k ^ 1;   // ce qui arrive du côté opposé, s'il donne sur le dehors
        if (z.voisins[oppose] < 0) {
          const entrant = m * (surMer(z, oppose) ? qMer[z.id] : z.humidite) * w;
          nq[z.id] += entrant; B.eau.vapeur_entree += entrant; B.energie.vapeur_entree += L.chaleur_latente * entrant;
        }
      });
    }
    // le brassage des tempêtes : entre deux zones de terre voisines, la vapeur va de la plus humide à la plus sèche (ce que l'une
    // perd, l'autre le gagne : le bilan de l'eau n'en sait rien)
    if (L.brassage_vapeur && !ferme) {
      const d = Z.map(() => 0);
      for (const z of Z) z.voisins.forEach(w => { if (w > z.id) { const f = L.brassage_vapeur * (nq[z.id] - nq[w]) / 2; d[z.id] -= f; d[w] += f; } });
      for (const z of Z) nq[z.id] += d[z.id];
      // (le lot M) et avec la mer, par chaque côte : la mer y gagne ou y perd ce qu'il faut (ce qui entre et sort est compté)
      if (L.brassage_cotes) for (const z of Z) {
        const nc = nCotes(z); if (!nc) continue;
        const f = L.brassage_vapeur * nc * (qMer[z.id] - nq[z.id]) / 2;
        nq[z.id] += f;
        if (f > 0) { B.eau.vapeur_entree += f; B.energie.vapeur_entree += L.chaleur_latente * f; } else { B.eau.vapeur_sortie -= f; B.energie.vapeur_sortie -= L.chaleur_latente * f; }
      }
    }
    for (const z of Z) {
      z.humidite = nq[z.id];
      // (l'air qui redescend des cellules de Hadley garde sa pluie : il en faut plus pour qu'elle tombe, et moins d'averses)
      const subs = L.subsidence ? L.subsidence * hadley(z.latitude) : 0;
      const exces = Math.max(0, z.humidite - (L.saturation_pluie + subs) * qsat(L, z.T));
      const fr = L.fronts ? L.fronts * Math.exp(-(((Math.abs(z.latitude) - 50) / 15) ** 2)) * z.humidite : 0;   // (la pluie des fronts)
      const P = Math.min(z.humidite, L.pluie_vitesse * exces + L.convection * (subs ? 1 - Math.min(1, 2.5 * subs) : 1) * z.humidite * borner((z.T + 5) / 25, 0, 1.2) + fr);
      z.humidite -= P; z.pluie += P;
      if (neigeux[z.id]) { z.neige += P; latente[z.id] += (L.chaleur_latente + L.chaleur_fusion) * P; }
      else { z.surface += P; latente[z.id] += L.chaleur_latente * P; }
    }
  }
  // 5. le karst : la pluie creuse la roche
  for (const z of Z) z.cavites = borner(z.cavites + L.karst * z.pluie * z.roche * (1 - z.cavites));
  // 6. la fonte
  for (const z of Z) if (z.T > 0 && z.neige > 0) {
    const f = Math.min(z.neige, L.fonte * z.T); z.neige -= f; z.surface += f; latente[z.id] -= L.chaleur_fusion * f;
  }
  // 7. le sol et les rivières
  for (const z of Z) {
    const cap = capaciteEau(L, z), inf = Math.min(z.surface * borner(L.infiltration * (1 + 2e3 * z.galeries)), Math.max(0, cap - z.eauSol));
    z.surface -= inf; z.eauSol += inf;
    if (z.eauSol > cap) { z.surface += z.eauSol - cap; z.eauSol = cap; }
    const d = L.drainage * z.eauSol; z.eauSol -= d; z.surface += d;
  }
  const niveau = z => z.altitude * L.altitude_m + z.surface / 1000;   // m : le niveau de l'eau
  const recu = Z.map(() => 0), alt = Z.map(z => z.altitude);
  for (const z of Z) {
    const h = niveau(z), aval = [];
    z.voisins.forEach(w => {
      const hw = w >= 0 ? niveau(Z[w]) : ferme ? Infinity : z.altitude * L.altitude_m - 30;   // au bord, l'eau quitte le continent, un peu plus bas
      if (h > hw) aval.push({ w, d: h - hw });
    });
    z.debit = 0; z.courant = 0; z.aval = []; z.sortieEau = 0;   // (où va l'eau qui part, et combien : ce qu'elle emporte de nutriments, le lot D)
    if (!aval.length || z.surface <= 0) continue;
    const dMax = Math.max(...aval.map(a => a.d)), dTot = aval.reduce((s, a) => s + a.d, 0);
    const part = L.ruissellement * (1 - borner(z.retenue)) * borner(dMax / 50);
    const sortie = z.surface * part;
    z.surface -= sortie; z.debit = sortie; z.sortieEau = sortie; z.aval = aval.map(a => [a.w, a.d / dTot]);
    z.courant = borner(0.6 * Math.sqrt(sortie / 100) * Math.sqrt(borner(dMax / 200, 0.05, 4)), 0, 2.5);   // m/s
    const pente = dMax / (L.zone_km * 1000), protege = 1 - 0.8 * z.couvert;
    const emporte = Math.min(alt[z.id], L.erosion * sortie * pente * 1000 * Lo.melange(L, z.matiere).erodabilite * protege);
    alt[z.id] -= emporte;
    for (const a of aval) {
      const q = sortie * a.d / dTot, s = emporte * a.d / dTot;
      if (a.w >= 0) { recu[a.w] += q; alt[a.w] += s; if (s > 0) Z[a.w].depot = (Z[a.w].depot || 0) + s; }
      else { B.eau.rivieres += q; B.matiere.sortie += s; }
    }
  }
  for (const z of Z) {
    z.surface += recu[z.id]; z.debit += recu[z.id]; z.altitude = alt[z.id];
    // le sable déposé, la vase des sols noyés
    const M = z.matiere;
    if (z.depot) { const s = borner(z.depot * 200, 0, 0.05); M.sable += s * (M.sol + M.vase); M.sol *= 1 - s; M.vase *= 1 - s; z.depot = 0; }
    const meuble = M.sol + M.vase, cible = meuble * borner(z.surface / 300);
    const dv = L.envasement * (cible - M.vase); M.vase += dv; M.sol -= dv;
    const t = M.roche + M.sol + M.sable + M.vase; for (const k of Lo.SOLS) M[k] = Math.max(0, M[k] / t);
    z.roche = M.roche;
    // les cavités : les bêtes qui creusent les ouvrent, l'effondrement les referme ; les galeries s'effacent lentement
    z.cavites = borner(z.cavites + L.creusement * z.creuse * (1 - 0.7 * z.roche));
    z.galeries = borner(z.galeries * 0.99 + L.galeries * z.creuse, 0, 1e-3);
    if (!ferme) z.cavites *= 1 - L.effondrement;
  }
  for (const z of Z) { const vt = z.voisins.filter(v => v >= 0); z.pente = vt.length ? Math.max(...vt.map(v => Math.abs(Z[v].altitude - z.altitude))) : 0; }
  // 8. l'énergie : le bilan, en sous-pas
  const sp = L.sous_pas, ds = dt / sp, oc = Z.map(z => oceanT(L, mois, z.latitude));
  for (const z of Z) z.enthalpie += latente[z.id];
  for (let k = 0; k < sp; k++) {
    const T = Z.map(z => temperature(L, z)), dH = Z.map(() => 0);
    // (le lot M) ce que comparent les flux de chaleur entre zones (et avec la mer, et avec le reste de la planète) : la température
    // potentielle, ramenée au niveau de la mer ; 'brute', la température elle-même (la règle d'avant)
    const th = L.chaleur === 'brute' ? T : Z.map((z, i) => T[i] + L.gradient_altitude * z.altitude * L.altitude_m);
    for (const z of Z) {
      const i = z.id, sol = borner(z.neige / 50), eau = borner(z.surface / 200);
      // (le lot M, `neige: 'sous_les_arbres'` : les arbres dépassent de la neige ; elle ne blanchit que ce qu'ils ne couvrent pas. La
      // règle d'avant, 'partout' : elle couvrait aussi les forêts, et une taïga enneigée renvoyait le soleil comme un glacier)
      const nu = eau * L.matieres.eau.albedo + (1 - eau) * Lo.melange(L, z.matiere).albedo;
      const albedoSol = L.neige === 'partout' ? sol * L.matieres.neige.albedo + (1 - sol) * (z.couvert * L.matieres.feuillage.albedo + (1 - z.couvert) * nu)
        : z.couvert * L.matieres.feuillage.albedo + (1 - z.couvert) * (sol * L.matieres.neige.albedo + (1 - sol) * nu);
      z.albedo = albedoSol;
      if (!ferme) {
        const absorbe = z.insolation * (1 - L.albedo_nuages - L.part_surface * albedoSol);
        const infrarouge = L.olr_a - L.effet_serre + L.olr_b * (T[i] + L.gradient_altitude * z.altitude * L.altitude_m);
        dH[i] += (absorbe - infrarouge) * ds; B.energie.soleil += absorbe * ds; B.energie.infrarouge += infrarouge * ds;
        const nc = nCotes(z);   // chaque côté qui donne sur la mer y échange sa chaleur (la petite carte : le bord ouest)
        if (nc && !Mers) { const f = L.echange_ocean * nc * (oc[i] - th[i]) * ds; dH[i] += f; B.energie.ocean += f; }
        else if (nc) for (const k of z.cotes) {
          // (le lot M) chaque côte échange avec sa mer, à travers sa glace ; le bord de la grille, avec la mer du dehors
          const w = z.mers[k], f = w >= 0 ? echangeMer(L, Mers[w]) * (Mers[w].T - th[i]) * ds : L.echange_ocean * (oc[i] - th[i]) * ds;
          dH[i] += f; B.energie.ocean += f; if (w >= 0) Mers[w].flux -= f;
        }
        const planete = L.transport_planete * (L.temperature_planete - th[i]) * ds;   // le transport de Budyko
        dH[i] += planete; B.energie.planete += planete;
        dH[i] += z.chaleurVivant * ds; B.energie.vivant += z.chaleurVivant * ds;
      }
      // la diffusion entre voisines, et la chaleur que le vent porte vers l'aval (ce que l'une gagne, l'autre le perd)
      const p = parts(z);
      z.voisins.forEach((w, kk) => {
        if (w < 0) return;
        if (w > i) { const q = L.diffusion * (th[w] - th[i]) * ds; dH[i] += q; dH[w] -= q; }
        if (!ferme && p[kk] > 0) { const q = L.transport_chaleur * p[kk] * (th[i] - th[w]) * ds; dH[w] += q; dH[i] -= q; }
      });
    }
    Z.forEach((z, i) => { z.enthalpie += dH[i]; });
    if (Mers && !ferme) pasMers(L, Mers, mois, ds);
  }
  for (const z of Z) z.T = temperature(L, z);
  // 9. la lumière, l'année moyenne, l'habitat
  const a = 1 / L.annee;
  for (const z of Z) {
    z.lumiere = lumiereDe(z);
    const A = z.annuel, cap = capaciteEau(L, z);
    A.T += a * (z.T - A.T); A.humidite += a * (z.eauSol / cap - A.humidite); A.surface += a * (z.surface - A.surface);
    A.pluie += a * (z.pluie - A.pluie); A.neige += a * (z.neige - A.neige); A.courant += a * (z.courant - A.courant); A.lumiere += a * (z.lumiere - A.lumiere);
    A.vent[0] += a * (z.vent[0] - A.vent[0]); A.vent[1] += a * (z.vent[1] - A.vent[1]);
    // (le lot M) l'été : les douze derniers mois, et le plus chaud (ce que lit la toundra)
    if (L.toundra === 'ete') { if (!z.mois12) z.mois12 = new Array(12).fill(z.T); z.mois12[mois] = z.T; A.ete = Math.max(...z.mois12); }
    z.habitat = habitat(z, L);
  }
  if (Mers) for (const mz of Mers) { mz.annuel.T += a * (mz.T - mz.annuel.T); mz.annuel.glace += a * (couvertGlace(L, mz) - mz.annuel.glace); mz.habitat = habitatMer(mz); }
  // 10. les bilans : ce qui est là, moins ce qui était là, moins ce qui est entré, plus ce qui est sorti : zéro
  const apres = stocks(L, carte), E = B.energie, W = B.eau;
  const ecartE = apres.energie - avant.energie - (E.soleil + E.ocean + E.planete + E.vivant + E.vapeur_entree - E.infrarouge - E.vapeur_sortie);
  const ecartW = apres.eau - avant.eau - (W.vapeur_entree - W.vapeur_sortie - W.rivieres);
  const ecartM = apres.matiere - avant.matiere + B.matiere.sortie;
  carte.bilans = { cycle: n, avant, apres, flux: B, ecart: { energie: ecartE / Math.max(1, Math.abs(apres.energie)), eau: ecartW / Math.max(1, apres.eau), matiere: ecartM / Math.max(1e-9, apres.matiere) } };
  carte.cumul.energie = Math.max(carte.cumul.energie, Math.abs(carte.bilans.ecart.energie));
  carte.cumul.eau = Math.max(carte.cumul.eau, Math.abs(carte.bilans.ecart.eau));
  carte.cumul.matiere = Math.max(carte.cumul.matiere, Math.abs(carte.bilans.ecart.matiere));
  return carte;
}

// un ouvrage : une retenue (0 : rien, 1 : l'eau ne part plus) — un barrage, que la vie ou un étalon peut poser
function ouvrage(carte, zone, retenue) { carte.zones[zone].retenue = borner(retenue); }

// ——— CE QUE VIT L'ARÈNE D'UN HABITAT : les conditions moyennes (sur l'année) des zones de cet habitat ———
// L'arène ne voit pas une zone : elle est l'expérience type d'un habitat. Ses conditions sont celles de ses zones, en moyenne sur
// l'année ; la saison, elle, passe par l'écologie (le froid, la durée du jour, la pousse des plantes).
// (les conditions types d'un habitat qu'aucune zone n'a ; ce qui compte, quand des zones l'ont, c'est leur état : conditionsHabitat)
const TYPES = {
  plaine:  { temperature: 12, vent: 4,   lumiere: 0.8,  humide: 0.3,  couvert: 0.2, sol: { sol: 1 },               paroi: null,     eau: null },
  foret:   { temperature: 11, vent: 1.5, lumiere: 0.3,  humide: 0.45, couvert: 0.7, sol: { sol: 1 },               paroi: 'ecorce', eau: null },
  falaise: { temperature: 7,  vent: 6,   lumiere: 0.75, humide: 0.2,  couvert: 0.1, sol: { roche: 0.6, sol: 0.4 }, paroi: 'roche',  eau: null },
  grotte:  { temperature: 9,  vent: 0,   lumiere: 0.02, humide: 0.8,  couvert: 0.1, sol: { roche: 0.7, sol: 0.3 }, paroi: 'roche',  eau: null },
  marais:  { temperature: 13, vent: 3,   lumiere: 0.75, humide: 0.9,  couvert: 0.3, sol: { vase: 0.7, sol: 0.3 },  paroi: null,     eau: { profondeur: 0.3, courant: 0.1 } },
  // le lot G
  prairie: { temperature: 12, vent: 4,   lumiere: 0.8,  humide: 0.3,  couvert: 0.2,  sol: { sol: 1 },                         paroi: null,     eau: null },
  taiga:   { temperature: 0,  vent: 2,   lumiere: 0.35, humide: 0.5,  couvert: 0.65, sol: { sol: 0.9, vase: 0.1 },            paroi: 'ecorce', eau: null },
  jungle:  { temperature: 26, vent: 1,   lumiere: 0.15, humide: 0.85, couvert: 0.9,  sol: { sol: 1 },                         paroi: 'ecorce', eau: null },
  savane:  { temperature: 25, vent: 4,   lumiere: 0.85, humide: 0.25, couvert: 0.25, sol: { sol: 0.8, sable: 0.2 },           paroi: null,     eau: null },
  steppe:  { temperature: 8,  vent: 6,   lumiere: 0.85, humide: 0.2,  couvert: 0.05, sol: { sol: 0.7, sable: 0.3 },           paroi: null,     eau: null },
  toundra: { temperature: -6, vent: 7,   lumiere: 0.7,  humide: 0.5,  couvert: 0.02, sol: { sol: 0.6, roche: 0.2, vase: 0.2 }, paroi: null,    eau: null },
  desert:  { temperature: 24, vent: 5,   lumiere: 0.95, humide: 0.05, couvert: 0.02, sol: { sable: 0.8, roche: 0.2 },         paroi: null,     eau: null },
  'desert-froid': { temperature: 6, vent: 6, lumiere: 0.9, humide: 0.08, couvert: 0.02, sol: { sable: 0.5, roche: 0.5 },     paroi: null,     eau: null },
  maquis:  { temperature: 16, vent: 4,   lumiere: 0.7,  humide: 0.2,  couvert: 0.35, sol: { sol: 0.6, roche: 0.4 },           paroi: null,     eau: null },
  lande:   { temperature: 8,  vent: 7,   lumiere: 0.75, humide: 0.6,  couvert: 0.15, sol: { sol: 0.8, vase: 0.2 },            paroi: null,     eau: null },
  montagne: { temperature: 4, vent: 7,   lumiere: 0.75, humide: 0.35, couvert: 0.3,  sol: { roche: 0.5, sol: 0.5 },           paroi: 'roche',  eau: null },
  sommets: { temperature: -5, vent: 10,  lumiere: 0.85, humide: 0.4,  couvert: 0.02, sol: { roche: 0.8, sol: 0.2 },           paroi: 'roche',  eau: null },
  glacier: { temperature: -15, vent: 9,  lumiere: 0.9,  humide: 0.3,  couvert: 0,    sol: { roche: 0.3, sol: 0.1, glace: 0.6 }, paroi: 'glace', eau: null },
  mangrove: { temperature: 26, vent: 2,  lumiere: 0.5,  humide: 0.95, couvert: 0.6,  sol: { vase: 0.8, sol: 0.2 },            paroi: 'ecorce', eau: { profondeur: 0.5, courant: 0.1 } },
  cote:    { temperature: 14, vent: 7,   lumiere: 0.85, humide: 0.5,  couvert: 0.05, sol: { sable: 0.7, sol: 0.3 },           paroi: null,     eau: { profondeur: 0.3, courant: 0.3 } },
  // (le lot M) les eaux : une arène pleine d'eau jusqu'à sa surface (sa profondeur, au plus la hauteur de l'arène) ; sa lumière est
  // celle qui reste sous l'eau ; la densité de l'eau (douce ou de mer)
  lac:      { temperature: 12, vent: 3, lumiere: 0.5,  humide: 1, couvert: 0, sol: { vase: 0.7, sol: 0.3 },              paroi: null,    eau: { profondeur: 3, courant: 0.05, densite: 1000 } },
  riviere:  { temperature: 11, vent: 3, lumiere: 0.6,  humide: 1, couvert: 0, sol: { sable: 0.5, roche: 0.3, sol: 0.2 }, paroi: null,    eau: { profondeur: 1.5, courant: 0.8, densite: 1000 } },
  torrent:  { temperature: 5,  vent: 5, lumiere: 0.7,  humide: 1, couvert: 0, sol: { roche: 0.8, sable: 0.2 },           paroi: 'roche', eau: { profondeur: 0.8, courant: 2.0, densite: 1000 } },
  delta:    { temperature: 18, vent: 4, lumiere: 0.45, humide: 1, couvert: 0, sol: { vase: 0.8, sable: 0.2 },            paroi: null,    eau: { profondeur: 1.5, courant: 0.3, densite: 1010 } },
  plateau:  { temperature: 14, vent: 7, lumiere: 0.55, humide: 1, couvert: 0, sol: { sable: 0.7, roche: 0.3 },           paroi: null,    eau: { profondeur: 4, courant: 0.3, densite: 1025 } },
  recif:    { temperature: 25, vent: 5, lumiere: 0.7,  humide: 1, couvert: 0, sol: { roche: 0.6, sable: 0.4 },           paroi: 'roche', eau: { profondeur: 3, courant: 0.2, densite: 1025 } },
  large:    { temperature: 14, vent: 8, lumiere: 0.6,  humide: 1, couvert: 0, sol: { sable: 0.5, vase: 0.5 },            paroi: null,    eau: { profondeur: 5, courant: 0.2, densite: 1025 } },
  'mer-froide': { temperature: 4, vent: 9, lumiere: 0.45, humide: 1, couvert: 0, sol: { roche: 0.4, sable: 0.6 },        paroi: null,    eau: { profondeur: 4, courant: 0.3, densite: 1026 } },
  banquise: { temperature: -1.8, vent: 9, lumiere: 0.2, humide: 1, couvert: 0, sol: { roche: 0.3, sable: 0.7 },          paroi: null,    eau: { profondeur: 4, courant: 0.1, densite: 1026, glace: 0.8 } }
};
const HABITATS_DOUCES = ['lac', 'riviere', 'torrent', 'delta'], HABITATS_EAU = [...HABITATS_DOUCES, ...HABITATS_MER];
const AQUATIQUES = new Set(['marais', 'mangrove']);   // l'eau de l'arène y suit l'eau de surface de leurs zones
function conditionsArene(L, h, base) {
  const b = base, solM = Lo.melange(L, b.sol), paroi = b.paroi ? { matiere: b.paroi, ...L.matieres[b.paroi] } : null;
  const humideParoi = h === 'grotte' ? Math.max(0.6, b.humide) : b.paroi === 'glace' ? 0 : b.humide * 0.5;
  const abri = h === 'grotte' ? 0 : 1 - 0.7 * b.couvert;
  return {
    habitat: h, temperature: arrondi(b.temperature, 2), lumiere: arrondi(b.lumiere, 3), couvert: arrondi(b.couvert, 3),
    vent: arrondi(b.vent * abri, 2), vitesse_son: arrondi(L.vitesse_son + L.son_par_degre * b.temperature, 1),
    sol: { ...Object.fromEntries(Object.entries(solM).map(([k, v]) => [k, arrondi(v, 3)])), humide: arrondi(b.humide, 3),
      frottement_effectif: arrondi(solM.frottement * (1 - 0.4 * b.humide), 3) },
    paroi: paroi ? { matiere: paroi.matiere, rugosite: paroi.rugosite, echo: paroi.echo, humide: arrondi(humideParoi, 3),
      adherence: arrondi(paroi.rugosite * (1 - 0.5 * humideParoi), 3) } : null,
    eau: b.eau ? { profondeur: arrondi(b.eau.profondeur, 3), courant: arrondi(b.eau.courant, 3), echo: L.matieres.eau.echo,
      ...(b.eau.densite ? { densite: b.eau.densite } : {}), ...(b.eau.glace != null ? { glace: b.eau.glace } : {}) } : null,
    activite_insectes: arrondi(borner((b.temperature + 5) / 20, 0.2, 1.2), 3)
  };
}
const conditionsTypes = (L, h) => conditionsArene(L, h, TYPES[h]);
// opt.saison : les conditions du mois plutôt que celles de l'année moyenne (une ablation : l'arène change avec les saisons)
function conditionsHabitat(carte, L, h, opt = {}) {
  // (le lot M) une eau de mer : les zones de mer de cet habitat (leur température, leur glace) ; une eau douce : ses types (M2)
  if (HABITATS_MER.includes(h) && carte.mers) {
    const ms = carte.mers.filter(m => m.habitat === h), T0 = TYPES[h];
    if (!ms.length) return conditionsTypes(L, h);
    const moyM = f => ms.reduce((s, m) => s + f(m), 0) / ms.length;
    return conditionsArene(L, h, { ...T0, temperature: moyM(m => opt.saison ? m.T : m.annuel.T),
      eau: { ...T0.eau, glace: arrondi(moyM(m => opt.saison ? couvertGlace(L, m) : m.annuel.glace), 3) } });
  }
  const zs = carte.zones.filter(z => z.habitat === h);
  if (!zs.length) return conditionsTypes(L, h);
  const moy = f => zs.reduce((s, z) => s + f(z), 0) / zs.length;
  const sol = {}; for (const k of Lo.SOLS) sol[k] = moy(z => z.matiere[k]);
  const a = opt.saison ? z => ({ T: z.T, vent: z.vent, lumiere: z.lumiere, humidite: z.humidite, surface: z.surface, courant: z.courant, neige: z.neige }) : z => z.annuel;
  // (le lot G : la neige qui reste au sol en fait une part, et la glace celle d'un glacier ; la petite carte n'en avait pas)
  if (L.carte !== 'petite' && L.habitats !== 'cinq') {
    const neige = borner(moy(z => a(z).neige || 0) / 300), glace = h === 'glacier' ? 0.6 : 0, reste = 1 - neige - glace;
    for (const k of Lo.SOLS) sol[k] *= Math.max(0, reste);
    if (neige > 0) sol.neige = neige;
    if (glace > 0) sol.glace = glace;
  }
  const T0 = TYPES[h] || TYPES.prairie, eauTypes = T0.eau;
  const base = {
    temperature: moy(z => a(z).T), vent: moy(z => Math.hypot(a(z).vent[0], a(z).vent[1])), lumiere: moy(z => a(z).lumiere),
    humide: borner(moy(z => a(z).humidite) + (AQUATIQUES.has(h) ? 0.3 : 0)), couvert: moy(z => z.couvert), sol, paroi: T0.paroi,
    eau: AQUATIQUES.has(h) ? { profondeur: borner(moy(z => a(z).surface) / 1000, 0.05, 1.5), courant: moy(z => a(z).courant) }
      : eauTypes ? { profondeur: eauTypes.profondeur, courant: Math.max(eauTypes.courant, moy(z => a(z).courant)) } : null
  };
  return conditionsArene(L, h, base);
}
// l'empreinte grossière de conditions : quand elle change, les expériences faites dans cet habitat sont à refaire
const empreinteConditions = c => empreinte([Math.round(c.temperature / 2), Math.round(c.vent), Math.round(c.lumiere * 10), Math.round(c.sol.humide * 10),
  Math.round(c.sol.durete * 10), c.eau ? [Math.round(c.eau.profondeur * 10), Math.round(c.eau.courant * 10)] : 0, Math.round(c.couvert * 10)]);

// ce que la carte publie d'une zone
function decrire(L, z) {
  return { id: z.id, x: z.x, y: z.y, habitat: z.habitat, latitude: arrondi(z.latitude, 1), altitude_m: Math.round(z.altitude * L.altitude_m),
    temperature: arrondi(z.T, 1), temperature_annuelle: arrondi(z.annuel.T, 1), pluie_mm: arrondi(z.pluie, 1), pluie_annuelle_mm: Math.round(z.annuel.pluie * 12),
    eau_sol: arrondi(z.eauSol / capaciteEau(L, z), 2), eau_surface_mm: Math.round(z.surface), neige_mm: Math.round(z.neige), humidite_air_mm: arrondi(z.humidite, 1),
    vent: z.vent.map(v => arrondi(v, 1)), pression: arrondi(z.pression, 1), debit_mm: Math.round(z.debit), courant: arrondi(z.courant, 2),
    insolation: Math.round(z.insolation), photoperiode: arrondi(z.photoperiode, 1), lumiere: arrondi(z.lumiere, 3), albedo: arrondi(z.albedo ?? 0, 3),
    couvert: arrondi(z.couvert, 3), cavites: arrondi(z.cavites, 3), retenue: z.retenue,
    matiere: Object.fromEntries(Object.entries(z.matiere).map(([k, v]) => [k, arrondi(v, 3)])) };
}

// LE FEU (le lot H, H3) : la chance qu'une zone brûle ce mois-ci. Il faut de quoi brûler (combustible, de 0 à 1 : la place de ses
// herbes et de ses buissons, que dit la flore), un sol sec (rapporté à la moitié de ce qu'il peut tenir), de la chaleur, pas de neige
function risqueFeu(L, z, combustible) {
  if (!L.feu_base || z.neige > 5) return 0;
  const sec = 1 - borner(z.eauSol / (0.5 * capaciteEau(L, z))), chaud = borner((z.T - L.feu_chaleur) / 15);
  return L.feu_base * borner(combustible) * sec * sec * chaud;
}
const API = { HABITATS, HABITATS_RICHES, HABITATS_CINQ, HABITATS_MER, HABITATS_DOUCES, HABITATS_EAU, habitatMer, couvertGlace, pasMers, echangeMer, risqueFeu, soleil, qsat, oceanT, oceanBrut, ventDominant, hadley, capaciteEau, capaciteChaleur, creerCarte, pasCarte, habitat, stocks, ouvrage,
  conditionsTypes, conditionsHabitat, empreinteConditions, decrire, TYPES };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2PhysiqueCarte = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
