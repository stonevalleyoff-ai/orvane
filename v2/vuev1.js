// Orvane V2 — LA VUE AU FORMAT V1 (vuev1.js ; le lot K, K4 : REMPLACER-LA-V1.md, « Le lot K, en détail »)
// Le même monde, publié comme la v1 publie le sien : un instantané au contrat de la v1 (schemas/instantane.schema.json du dépôt
// orvane), et sa flore (flore.json). Le service en ligne (v2/service.js) en tire, avec les modules de la v1 elle-même, les morceaux
// (tampon/morceaux.js), les planches des bêtes (monde/planches.js) et l'herbier (monde/herbier.js) : un jeu branché sur la v1 lit la V2
// sans changer une ligne. C'est la part générale du traducteur de Lisière (scripts/orvane_v2.gd), remontée en Node.
// Ce que la vue ne fait pas : inventer. Ce que la V2 mesure (la masse, la vitesse, les sens, ce que la bête mange, où elle vit, combien
// elles sont, ce qu'elles ont appris des joueurs) vient de son instantané ; ce qu'elle ne dit pas (la longévité, la maturité, la portée,
// la niche, la tête, le museau, les cornes) vient de la lignée de la v1 dont la bête descend (donnees/v1-lignees.json), mis à l'échelle
// de sa masse. Le dessin, lui, suit son corps de la V2 (corpsDe, plus bas) : ses membres, ses nageoires, sa carapace, sa robe.
//   LES LIEUX : chaque habitat de la V2 devient le biome de la v1 du même nom (HABITAT_BIOME pour ceux qui n'en ont pas) ; ses axes,
//     sa capacité et son nom sont ceux de ce biome dans la v1 (donnees/v1-biomes.json). Chaque zone de la V2 est une parcelle : z<i>
//     sur la terre, m<j> en mer, z<i>~eau pour les eaux douces de la zone i.
//   LES BÊTES : une lignée, un taxon. Une fondatrice garde l'identifiant de la v1 (les joueurs retrouvent Losilmé) ; une lignée née
//     dans la V2 s'appelle v2-<id>. Les effectifs sont mis à l'échelle de la v1 (ECHELLE : la V2 compte ses bêtes une à une, des
//     dizaines de milliards ; la v1 en compte environ quatre cents fois moins, pour la même biomasse).
//   LA MÉMOIRE : les dispositions mesurées de chaque troupeau (le contrat 1.5, lignees[].memoire) deviennent celles de sa population,
//     aux noms de la v1 ; dans chaque biome, le troupeau que les joueurs voient le plus.
//   node v2/vuev1.js --copier-biomes --v1-git . [--commit 357df091336f]    écrit donnees/v1-biomes.json
//   node v2/vuev1.js --serie graine-1.json --sortie dossier/ [--v1 .]      écrit instantane.json et flore.json, et,
//     avec --v1 (le dépôt orvane), les morceaux, les planches et l'herbier, validés par outils/verifier.js
'use strict';
const fs = require('fs'), path = require('path');

const ORVANE = '1.1';                 // le contrat de la v1 que la vue publie (1.1 depuis le 27 novembre 2026 : des ajouts, rien de retiré)
const ECHELLE = 0.0025;               // une bête de la v1 vaut environ quatre cents bêtes de la V2 (la biomasse des deux mondes)
const MASSE_MIN = 0.01;               // la plus petite bête montrée (kg) : la v1 n'en a pas sous 10 g
const EFFECTIF_MIN = 1;               // une population de moins d'une bête (à l'échelle de la v1) n'est pas montrée
// les habitats de la V2 sans biome du même nom dans la v1
const HABITAT_BIOME = { plaine: 'prairie', glacier: 'neige', plateau: 'large' };
const biomeDe = h => HABITAT_BIOME[h] || h;
const DONNEES = path.join(__dirname, 'donnees');
const r = (x, n = 4) => +(+x).toFixed(n), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// --- les données de la v1 (copiées une fois, d'un commit nommé : comme v1-lignees.json) ---
function copierBiomes(o) {
  const { execFileSync } = require('child_process'), c = o.commit || '357df091336f';
  const I = JSON.parse(execFileSync('git', ['-C', o.git, 'show', `${c}:mondes/orvane/instantane.json`], { maxBuffer: 1 << 30 }).toString());
  const garder = ['id', 'nom', 'milieu', 'axes', 'capacite', 'voisins', 'saisons'];
  return { source: `stonevalleyoff-ai/orvane, ${c}, mondes/orvane/instantane.json`, cycle: I.cycle.n,
    biomes: I.biomes.map(b => Object.fromEntries(garder.filter(k => b[k] != null).map(k => [k, b[k]]))),
    memoire: I.catalogue && I.catalogue.memoire || null };
}
let _v1 = null;
function donneesV1() {
  if (_v1) return _v1;
  const L = JSON.parse(fs.readFileSync(path.join(DONNEES, 'v1-lignees.json'), 'utf8')), B = JSON.parse(fs.readFileSync(path.join(DONNEES, 'v1-biomes.json'), 'utf8'));
  return (_v1 = { lignees: new Map(L.lignees.map(l => [l.id, l])), biomes: new Map(B.biomes.map(b => [b.id, b])), memoire: B.memoire });
}

// --- les lieux ---
// chaque lieu de la V2 : { id de parcelle, biome, habitat, zone (l'indice dans lignees[].zones, ou null), mer, douce }
function lieux(I) {
  const C = I.carte || {}, L = [];
  (C.zones || []).forEach((z, i) => L.push({ id: 'z' + (z.id ?? i), i, x: z.x, y: z.y, habitat: z.habitat, biome: biomeDe(z.habitat), terre: true, z }));
  (C.mers || []).forEach((m, j) => L.push({ id: 'm' + (m.id ?? j), j, x: m.x, y: m.y, habitat: m.habitat, biome: biomeDe(m.habitat), mer: true, z: m }));
  (C.eaux || []).forEach((e, k) => { if (e && e.habitat) L.push({ id: 'z' + e.zone + '~eau', k, zone: e.zone, habitat: e.habitat, biome: biomeDe(e.habitat), douce: true, z: e }); });
  return L;
}
// l'effectif d'une lignée dans un lieu
function effectifDans(l, p) {
  if (p.terre) return (l.zones || [])[p.i] || 0;
  if (p.mer) return ((l.eaux || {}).mers || [])[p.j] || 0;
  if (p.douce) return ((l.eaux || {}).douces || [])[p.k] || 0;
  return 0;
}
// les parcelles : chacune avec son biome et ses voisines (la grille de la carte, sans les diagonales ; les eaux douces touchent leur zone)
function parcelles(I, L, biomesVus) {
  const parCase = new Map(L.filter(p => !p.douce).map(p => [p.x + ',' + p.y, p])), out = [];
  for (const p of L) {
    if (!biomesVus.has(p.biome)) continue;
    const v = [];
    if (p.douce) v.push('z' + p.zone);
    else {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = parCase.get((p.x + dx) + ',' + (p.y + dy)); if (q && biomesVus.has(q.biome)) v.push(q.id); }
      if (p.terre) { const d = L.find(q => q.douce && q.zone === (p.z.id ?? p.i)); if (d && biomesVus.has(d.biome)) v.push(d.id); }
    }
    out.push({ id: p.id, type: p.biome, nom: `${(donneesV1().biomes.get(p.biome) || {}).nom || p.biome} ${p.id}`, voisins: v });
  }
  return out;
}
// un biome de la v1 : ses axes, sa capacité, son nom (ce que la V2 en dit, ses habitats et ses lieux, va dans les liens)
function biome(id) {
  const B = donneesV1().biomes.get(id) || { id, nom: id, milieu: 'terrestre', axes: { temperature: 0.5, humidite: 0.5, altitude: 0.3, lumiere: 0.7, couvert: 0.3 }, capacite: 10000 };
  return { ...B, voisins: (B.voisins || []).slice() };
}

// --- les bêtes ---
const FONDATRICE = l => l.v1 && l.v1.id && l.parent == null;
const idDe = l => FONDATRICE(l) ? l.v1.id : 'v2-' + l.id;
function regimeDe(f) {
  const g = f.regime || {}, proies = g.proies || 0, plantes = g.plantes || 0;
  return proies >= 0.5 ? 'carnivore' : plantes >= 0.6 ? 'herbivore' : 'omnivore';
}
// la diète au format de la v1 : la part des plantes partagée comme la diète de la lignée de la v1 (ses feuilles, ses graines…)
const VEGETAUX = ['feuilles', 'graines', 'fruits', 'nectar', 'racines', 'algues', 'plancton', 'detritus'];
function dieteDe(f, modele) {
  const g = f.regime || {}, d = {}, m = (modele && modele.diete) || {}, tv = VEGETAUX.reduce((s, k) => s + (m[k] || 0), 0);
  if ((g.plantes || 0) > 0) { if (tv > 0) { for (const k of VEGETAUX) if (m[k]) d[k] = r(g.plantes * m[k] / tv, 3); } else { d.feuilles = r(g.plantes * 0.6, 3); d.graines = r(g.plantes * 0.2, 3); d.fruits = r(g.plantes * 0.2, 3); } }
  if ((g.insectes || 0) > 0) d.insectes = r(g.insectes, 3);
  if ((g.proies || 0) > 0) d.viande = r(g.proies, 3);
  return d;
}
function locomotionDe(f, l) {
  const a = f.anatomie || {}, c = f.comportement || {}, caps = (f.capacites || []).map(x => String(x.nom || '')), L = ['marche'];
  if ((a.vitesse_max || 0) > 0.5) L.push('course');
  if ((c.sauts || 0) > 0.1 || caps.some(x => x.includes('sautant'))) L.push('saut');
  if ((a.accroche_N || 0) >= (a.poids_N || 1)) L.push('grimpe');
  if ((c.enfoui || 0) > 0.02) L.push('fouissage');
  const ap = a.appendices || []; if (!ap.length) { L.length = 0; L.push('reptation'); }
  if (nageoiresDe(f)) return ['nage'];   // (le 10 décembre 2026) des membres palmés, dans l'eau : des nageoires ; elle nage, et se dessine en poisson
  if (l.eaux && ((l.eaux.douces || []).some(x => x > 0) || (l.eaux.mers || []).some(x => x > 0))) L.push('nage');
  return L;
}
// LE CORPS DESSINÉ (le 10 décembre 2026) : celui que la V2 a fait évoluer, lu sur son graphe anatomique ; de la lignée de la v1 dont
// elle descend, il ne garde que ce que la V2 ne dit pas (la tête, le museau, le cou, la queue, les cornes, la crête, les antennes, le motif), pour
// qu'une bête reste reconnaissable. Jusque-là, le dessin était celui de la fondatrice de la v1, tel quel : une lignée qui avait gagné
// des nageoires, perdu ses pattes ou pris une carapace était dessinée comme son ancêtre (102 lignées sur 241 n'avaient pas le nombre
// de membres de leur dessin). Le même calcul que celui de Lisière (scripts/orvane_v2.gd, corps).
//   - LES MEMBRES font la forme : aucun, un serpent ; deux, un bipède ; quatre, un quadrupède ; six ou plus, un hexapode (jusqu'à huit
//     pattes, ce que le dessin sait faire). Dans l'eau, des membres palmés (une membrane d'au moins 0,5) sont des nageoires : la bête
//     nage (sa locomotion), et se dessine en poisson, ses nageoires sur les flancs (et sur le dos, avec six membres ou plus). Sur
//     terre, des membres palmés qui servent en l'air (au moins 10 % du temps en l'air) portent des ailes de peau ;
//   - LES LONGUEURS font les proportions : la longueur du corps rapportée à sa masse (un corps allongé, ou trapu), la longueur des
//     membres rapportée au corps (la hauteur des pattes) ; la queue reste celle de la v1 (sans v1 : d'après les segments) ;
//   - LES TISSUS : une carapace (au moins 0,2) se voit sur le dos, segmentée sur un corps de quatre segments ou plus ; sinon, des
//     plaques dures (au moins 0,3) en rangée le long du dos. Les oreilles sont celles de la V2 ;
//   - LA COULEUR : celle de son régime (un brouteur, un chasseur, un mangeur d'insectes), tirée par son pigment (un contraste sous 1 :
//     un camouflage, plus terne et plus vert ; au-dessus, une couleur vive, plus chaude) ; une toxine (au moins 0,05) ou une couleur
//     vive se voient en bandes, un camouflage en taches ; sinon, le motif de la v1.
const EAUX_V2 = new Set(['lac', 'riviere', 'torrent', 'delta', 'banquise', 'mer-froide', 'recif', 'plateau', 'large']);
const membraneDe = f => Math.max(0, ...((((f.anatomie || {}).graphe || {}).adulte || {}).noeuds || []).filter(x => x.type === 'membre').map(x => (x.tissus || {}).membrane || 0));
const nageoiresDe = f => EAUX_V2.has(f.habitat) && membraneDe(f) >= 0.5;
const ROBES = { brouteur: [158, 128, 92], chasseur: [96, 86, 78], rampeur: [128, 114, 94] };
const COSMETIQUE = { cou: 0.3, tete: 0.4, museau: 0.4, queue: null, cornes: 0, crete: 0, antennes: 0, motif: 'uni' };
function corpsDe(l, f) {
  const a = f.anatomie || {}, g = ((a.graphe || {}).adulte) || {}, noeuds = g.noeuds || [];
  const M = noeuds.filter(x => x.type === 'membre'), S = noeuds.filter(x => x.type === 'segment'), n = M.length;
  const v1 = (l.v1 && l.v1.corps) || null, base = { ...COSMETIQUE, ...(v1 ? Object.fromEntries(Object.keys(COSMETIQUE).filter(k => v1[k] != null).map(k => [k, v1[k]])) : {}) };
  const regime = regimeDe(f); if (!v1) base.museau = regime === 'carnivore' ? 0.55 : 0.4;
  const membrane = membraneDe(f), dansEau = EAUX_V2.has(f.habitat);
  const air = (f.comportement || {}).air || 0, nageoires = nageoiresDe(f), ailes = !dansEau && membrane >= 0.5 && air >= 0.1;
  // la forme, et les pattes (des nageoires ne sont pas des pattes ; des ailes de peau, tendues entre les membres, n'en retirent pas)
  const pattesDe = k => k <= 1 ? 0 : k <= 3 ? 2 : k <= 5 ? 4 : Math.min(8, Math.round(k / 2) * 2);
  const pattes = nageoires ? 0 : pattesDe(n), forme = pattes === 0 ? 'serpent' : pattes === 2 ? 'bipede' : pattes === 4 ? 'quadrupede' : 'hexapode';
  // les proportions
  const L = Math.max(g.longueur_m || 0.1, 0.001), masse = Math.max(a.masse_kg || 1, 0.001), lm = n ? M.reduce((s, x) => s + (x.longueur_m || 0), 0) / n : 0;
  const long = clamp((L / Math.cbrt(masse / 1000) - 1) / 2, 0.25, 0.95), haut = pattes === 0 ? 0 : clamp(lm / L * 1.1, 0.2, 0.9);
  const segments = g.segments || S.length || 2, queue = base.queue ?? clamp(0.3 + 0.1 * (segments - 2), 0.1, 0.7);
  // les organes : ceux de la V2 (nageoires, ailes, carapace, plaques), et les ornements de la v1 (cornes, crête, antennes)
  const organes = [], carapace = a.carapace || 0, plaque = Math.max(0, ...noeuds.map(x => (x.tissus || {}).plaque || 0));
  if (nageoires) { organes.push({ type: 'nageoires', place: 'flancs', nombre: 2, taille: r(clamp(0.3 + 0.5 * membrane * Math.min(1, lm / (L / Math.max(1, segments)) || 1), 0.2, 1), 2), forme: membrane >= 0.8 ? 'voiles' : 'courtes' });
    if (n >= 6) organes.push({ type: 'nageoires', place: 'dos', nombre: 1, taille: r(clamp(0.2 + 0.4 * membrane, 0.2, 1), 2), forme: 'courtes' }); }
  if (ailes) organes.push({ type: 'ailes', place: 'flancs', nombre: 2, taille: r(clamp(0.3 + air, 0.3, 1), 2), forme: 'membranes' });
  if (carapace >= 0.2) organes.push({ type: 'carapace', place: 'dos', nombre: 1, taille: r(carapace, 2), forme: segments >= 4 ? 'segmentee' : 'bombee' });
  else if (plaque >= 0.3) organes.push({ type: 'plaques', place: 'dos', nombre: clamp(segments * 2, 3, 9), taille: r(plaque, 2), forme: 'triangles' });
  for (const o of ['cornes', 'crete', 'antennes']) if ((base[o] || 0) >= 0.2) organes.push({ type: o, taille: r(base[o], 2) });
  // la couleur, et le motif
  const famille = regime === 'carnivore' ? 'chasseur' : (f.regime || {}).insectes >= 0.5 ? 'rampeur' : 'brouteur', contraste = a.contraste ?? 1;
  const vers = contraste < 1 ? [104, 114, 82] : [196, 118, 58], t = clamp(Math.abs(contraste - 1) * 2.5, 0, 0.8);
  const robe = ROBES[famille].map((v, i) => Math.round(v + (vers[i] - v) * t));
  const motif = (a.toxine || 0) >= 0.05 || contraste > 1.05 ? 'bandes' : contraste < 0.95 ? 'taches' : base.motif;
  return { forme, pattes, long: r(long, 2), haut: r(haut, 2), cou: base.cou, tete: base.tete, museau: base.museau,
    oreilles: r(clamp(a.oreilles ?? 0.3, 0.05, 1), 2), queue: r(queue, 2), cornes: base.cornes, crete: base.crete, ailes: ailes ? r(clamp(0.3 + air, 0.3, 1), 2) : 0,
    carapace: r(carapace >= 0.2 ? carapace : 0, 2), antennes: base.antennes, motif, organes,
    couleurs: { robe, sombre: robe.map(v => Math.round(v * 0.62)), ventre: robe.map((v, i) => Math.min(255, Math.round(v * [1.32, 1.3, 1.28][i]))), oeil: [36, 30, 26] } };
}
function taxon(l, L, o) {
  const f = (l.fiches || [])[0]; if (!f) return null;
  const a = f.anatomie || {}, m = Math.max(MASSE_MIN, a.masse_kg || 1);
  if ((a.masse_kg || 0) < MASSE_MIN) return null;
  const modele = l.v1 && donneesV1().lignees.get(l.v1.id), mp = (modele && modele.plan) || {}, k = mp.masse_kg ? m / mp.masse_kg : 1;
  const regime = regimeDe(f), caps = (f.capacites || []).filter(c => c.replique !== false).map(c => String(c.nom || ''));
  const activite = caps.includes('ouïe nocturne') || caps.includes('écholocation') ? 'nocturne' : mp.activite || 'diurne';
  const gr = ((a.graphe || {}).adulte) || {};
  const plan = {
    regime, famille: 'animale', masse_kg: r(m, 4), taille_m: r(gr.longueur_m || (mp.taille_m ? mp.taille_m * Math.cbrt(k) : 2 * Math.cbrt(m / 1000)), 3),
    locomotion: locomotionDe(f, l),
    longevite: r(mp.longevite ? mp.longevite * Math.pow(k, 0.25) : 4 * Math.pow(m, 0.25), 2), maturite: r(mp.maturite ? mp.maturite * Math.pow(k, 0.25) : 0.5 * Math.pow(m, 0.25), 2),
    portee: mp.portee || 2, sociabilite: 0.3, temperament: regime === 'carnivore' ? 0.5 : 0.25, activite,
    vitesse_rel: r(clamp(2 + 2.2 * (a.vitesse_max || 1), 1.5, 8), 2), perception: r(clamp(((a.yeux || 0.5) + (a.oreilles || 0.3)) / 1.2, 0.1, 1), 2),
    corps: corpsDe(l, f), niche: mp.niche || { temperature: 0.5, humidite: 0.5, altitude: 0.3, lumiere: 0.7, couvert: 0.3 }, tolerance: Math.max(0.05, mp.tolerance || 0.5),
    reproduction: mp.reproduction || 'vivipare', diete: dieteDe(f, mp)
  };
  // ses populations : par biome, la somme de ses lieux, à l'échelle de la v1 ; parcelle par parcelle
  const parB = new Map();
  for (const p of L) { const e = effectifDans(l, p) * ECHELLE; if (!(e > 0)) continue; const x = parB.get(p.biome) || { e: 0, parcelles: {} }; x.e += e; x.parcelles[p.id] = r(e, 2); parB.set(p.biome, x); }
  // la mémoire : dans chaque biome, le troupeau que les joueurs voient le plus
  const mem = new Map(), zoneBiome = new Map(L.filter(p => p.terre).map(p => [p.z.id ?? p.i, p.biome]));
  for (const x of l.memoire || []) { const b = zoneBiome.get(x.zone); if (b && (!mem.has(b) || (x.exposition || 0) > (mem.get(b).exposition || 0))) mem.set(b, x); }
  const avant = o.avant && o.avant.get(idDe(l)), pops = [];
  for (const [b, x] of [...parB.entries()].sort((p, q) => p[0] < q[0] ? -1 : 1)) {
    if (x.e < EFFECTIF_MIN) continue;
    const e0 = avant && (avant.populations || []).find(p => p.biome === b), pop = { biome: b, effectif: Math.round(x.e), tendance: e0 && e0.effectif > 0 ? r(x.e / e0.effectif - 1, 4) : 0, parcelles: x.parcelles };
    const mm = mem.get(b);
    if (mm) { pop.mefiance = r(mm.mefiance || 0, 3); pop.habituation = r(mm.habituation || 0, 3); pop.memoire = { attrait: r(mm.attrait || 0, 3), traque: r(mm.traque || 0, 3), neophobie: r(mm.neophobie ?? 0.5, 3), agressivite: r(mm.agressivite || 0, 3) }; if (typeof mm.attitude === 'string') pop.attitude = mm.attitude; }
    pops.push(pop);
  }
  if (!pops.length) return null;
  const tot = pops.reduce((s, p) => s + p.effectif, 0), tend = avant ? tot / Math.max(1, (avant.populations || []).reduce((s, p) => s + p.effectif, 0)) - 1 : 0;
  const statut = tot < 50 ? 'menace' : tend > 0.05 ? 'croissance' : tend < -0.05 ? 'declin' : 'stable';
  const ep = String(l.epithete || f.epithete || '').trim(), parent = l.parent != null ? o.ids.get(l.parent) || 'v2-' + l.parent : null;
  return { id: idDe(l), nom: `${l.nom || '?'}${ep ? ' ' + ep : ''}`, parent, apparu: FONDATRICE(l) && modele && modele.apparu != null ? modele.apparu : (l.ne ?? 0), eteint: null, statut,
    plan, populations: pops, phenotypes: [{ id: 'base', frequence: 1, traits: [], frequence_par_biome: Object.fromEntries(pops.map(p => [p.biome, 1])) }] };
}

// --- la flore : l'herbier de la V2 (le contrat 1.2) en lignées végétales de la v1 ---
const POIDS_PORT = { arbre: 1, buisson: 0.6, herbe: 0.5, roseau: 0.6, lichen: 0.1, succulente: 0.25, champignon: 0.1, algue: 0.3 };
const PLANTES = 1e5;   // l'effectif d'une plante qui tiendrait tout un lieu (la v1 : de 10³ à 10⁵ par biome)
function flore(I, L, tete) {
  const H = I.herbier; if (!H || !Array.isArray(H.lignees)) return null;
  const parId = new Map(H.lignees.map(x => [x.id, x])), par = new Map();
  // les plantes de chaque lieu : celles des zones de terre (herbier.zones), des eaux douces et des mers (herbier.eaux, le lot M)
  const semer = (liste, p) => { if (!p) return;
    for (const q of liste || []) { const lg = parId.get(q.lignee); if (!lg) continue; const k = q.lignee + '|' + p.biome, e = par.get(k) || { lg, biome: p.biome, w: 0, max: -1, stade: 'feuilles', parcelles: {} };
      const w = (POIDS_PORT[lg.port] ?? 0.5) * (q.place || 0) * PLANTES; e.w += w; e.parcelles[p.id] = r(w, 1); if ((q.place || 0) > e.max) { e.max = q.place; e.stade = q.stade || 'feuilles'; } par.set(k, e); } };
  const terre = L.filter(p => p.terre), douces = new Map(L.filter(p => p.douce).map(p => [p.k, p])), mers = L.filter(p => p.mer);
  (H.zones || []).forEach((zs, i) => semer(zs, terre[i]));
  ((H.eaux || {}).douces || []).forEach((zs, k) => semer(zs, douces.get(k)));
  ((H.eaux || {}).mers || []).forEach((zs, j) => semer(zs, mers[j]));
  const parL = new Map(); for (const e of par.values()) { if (!(e.w >= 1)) continue; const a = parL.get(e.lg.id) || []; a.push(e); parL.set(e.lg.id, a); }
  const taxons = [];
  for (const [id, es] of [...parL.entries()].sort((p, q) => p[0] - q[0])) {
    const lg = es[0].lg;
    taxons.push({ id: 'v2-plante-' + id, nom: lg.nom || '?', parent: lg.parent != null ? 'v2-plante-' + lg.parent : null, apparu: lg.ne || 0, eteint: null, statut: 'stable',
      plan: { regime: 'vegetal', famille: 'vegetale', forme: lg.forme || lg.port || 'herbe', port: lg.port || 'herbe', hauteur_m: lg.hauteur_m || 1, masse_kg: 1, taille_m: lg.hauteur_m || 1, locomotion: [],
        longevite: lg.port === 'arbre' ? 100 : 5, maturite: 1, sociabilite: 0, temperament: 0, activite: 'continue', niche: { temperature: 0.5, humidite: 0.5, altitude: 0.3, lumiere: 0.7, couvert: 0.3 }, tolerance: 0.5,
        ...(lg.caracteres && lg.caracteres.length ? { caracteres: lg.caracteres } : {}) },
      populations: es.sort((p, q) => p.biome < q.biome ? -1 : 1).map(e => ({ biome: e.biome, effectif: r(e.w, 2), tendance: 0, stade: e.stade, feuillage: e.stade === 'dormance' ? r(1 - (lg.caduc || 0), 2) : 1, parcelles: e.parcelles })),
      phenotypes: [{ id: 'base', frequence: 1, traits: [] }] });
  }
  return { orvane: tete.orvane, monde: { id: tete.monde.id, graine: tete.monde.graine, ne: tete.monde.ne, flore: { depuis: 0, lignees: taxons.length } }, cycle: tete.cycle, catalogue: { flore: {} }, taxons };
}

// --- la vue entière ---
// I : un instantané de la V2 (contrat 1.x) ; o : { id (le monde), ne (sa naissance), date, avant (la vue v1 du cycle d'avant), pressions }
function vue(I, o = {}) {
  const L = lieux(I), avant = o.avant ? new Map((o.avant.taxons || []).map(t => [t.id, t])) : null;
  const ids = new Map((I.lignees || []).map(l => [l.id, idDe(l)]));
  const mois = I.carte && I.carte.mois != null ? +I.carte.mois : 6;
  const saison = [11, 0, 1].includes(mois) ? 'hiver' : [2, 3, 4].includes(mois) ? 'printemps' : [5, 6, 7].includes(mois) ? 'été' : 'automne';
  const monde = { id: o.id || 'orvane-v2', graine: I.graine || 1, nom: o.nom || 'Orvane V2', annee: Math.floor((I.cycle || 0) / 12), ne: o.ne || null,
    ...(((I.lignees || []).some(l => Array.isArray(l.memoire))) ? { memoire: { depuis: o.memoireDepuis ?? 0 } } : {}) };
  const cycle = { n: I.cycle || 0, date: o.date || new Date(0).toISOString(), pressions_recues: o.pressions || 0, saison: { nom: saison, phase: r(((mois + 0.5) % 12) / 12, 4) } };
  const taxons = (I.lignees || []).map(l => taxon(l, L, { avant, ids })).filter(Boolean).sort((a, b) => a.id < b.id ? -1 : 1);
  const vus = new Set(taxons.flatMap(t => t.populations.map(p => p.biome)));
  const tete = { orvane: ORVANE, monde, cycle };
  const F = flore(I, L, tete); if (F) for (const t of F.taxons) for (const p of t.populations) vus.add(p.biome);
  const biomes = [...vus].sort().map(b => biome(b)).map(b => ({ ...b, voisins: b.voisins.filter(v => vus.has(v)) }));
  const memoireV1 = donneesV1().memoire;
  const P = { orvane: ORVANE, monde, cycle, biomes, parcelles: parcelles(I, L, vus), catalogue: { version: '0.1', traits: {}, ...(memoireV1 && monde.memoire ? { memoire: memoireV1 } : {}) }, evenements: [], taxons };
  // les liens (v2.json, à côté de la vue) : ce que le schéma de la v1 n'a pas de place pour dire, et ce qu'il faut pour relire un lot
  // d'un jeu (K3) : chaque taxon et sa lignée de la V2, chaque parcelle et son lieu, chaque biome et ses habitats
  const liens = { contrat: I.contrat, graine: I.graine, cycle: I.cycle, echelle: ECHELLE,
    taxons: Object.fromEntries((I.lignees || []).filter(l => taxons.some(t => t.id === idDe(l))).map(l => [idDe(l), { lignee: l.id, famille: l.famille, ...(l.v1 ? { v1: l.v1.id } : {}) }])),
    plantes: F ? Object.fromEntries(F.taxons.map(t => [t.id, { lignee: +t.id.slice('v2-plante-'.length) }])) : {},
    parcelles: Object.fromEntries(L.filter(p => vus.has(p.biome)).map(p => [p.id, p.terre ? { zone: p.z.id ?? p.i, habitat: p.habitat } : p.mer ? { mer: p.z.id ?? p.j, habitat: p.habitat } : { zone: p.zone, eau: true, habitat: p.habitat }])),
    biomes: Object.fromEntries(biomes.map(b => [b.id, [...new Set(L.filter(p => p.biome === b.id).map(p => p.habitat))].sort()])) };
  return { instantane: P, flore: F, liens };
}

module.exports = { vue, lieux, copierBiomes, ECHELLE, HABITAT_BIOME, idDe };

if (require.main === module) {
  const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
  if (a.includes('--copier-biomes')) {
    const out = path.join(DONNEES, 'v1-biomes.json'), x = copierBiomes({ git: arg('--v1-git', path.join(__dirname, '..')), commit: arg('--commit') });
    fs.writeFileSync(out, JSON.stringify(x, null, 1) + '\n'); console.log(`${out} : ${x.biomes.length} biomes (${x.source})`); process.exit(0);
  }
  const S = arg('--serie'), O = arg('--sortie'), V1 = arg('--v1');
  if (!S || !O) { console.error('il faut --serie <série ou instantané V2> --sortie <dossier>'); process.exit(2); }
  const X = JSON.parse(fs.readFileSync(S, 'utf8')), I = X.instantane || X;
  const t0 = Date.now(), { instantane: P, flore: F, liens } = vue(I, { id: arg('--id', 'orvane-v2'), ne: arg('--ne', 'essai'), date: arg('--date', new Date().toISOString()) });
  fs.mkdirSync(O, { recursive: true });
  const ecrire = (f, o) => { const p = path.join(O, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); return Buffer.byteLength(JSON.stringify(o)); };
  let taille = ecrire('instantane.json', P) + (F ? ecrire('flore.json', F) : 0) + ecrire('v2.json', liens), n = 3;
  console.log(`vue : ${P.taxons.length} taxons, ${P.biomes.length} biomes, ${P.parcelles.length} parcelles, ${F ? F.taxons.length : 0} plantes (${Date.now() - t0} ms)`);
  if (V1) {
    const R = path.resolve(V1), Mo = require(path.join(R, 'tampon/morceaux.js')), Pl = require(path.join(R, 'monde/planches.js')), He = require(path.join(R, 'monde/herbier.js'));
    const erreurs = require(path.join(R, 'outils/verifier.js')).verifier(P, 'instantane');
    console.log(`schéma de la v1 : ${erreurs.length ? erreurs.length + ' erreur(s) : ' + erreurs.slice(0, 8).join(' · ') : 'valide'}`);
    const D = Mo.decouper(P); for (const [c, x] of Object.entries(D)) { taille += ecrire('morceaux/' + c, x); n++; }
    let pl = {}; try { pl = Pl.planches(D); } catch (e) { console.log('planches :', e.message); } for (const [c, x] of Object.entries(pl)) { taille += ecrire('morceaux/' + c, x); n++; }
    let he = {}; try { if (F) he = He.planches(F, P.biomes, { orvane: P.orvane, monde: P.monde, cycle: P.cycle }); } catch (e) { console.log('herbier :', e.message); } for (const [c, x] of Object.entries(he)) { taille += ecrire('morceaux/' + c, x); n++; }
    const sil = Object.values(pl).reduce((s, x) => s + Object.keys(x.silhouettes || {}).length, 0), her = Object.values(he).reduce((s, x) => s + Object.keys(x.plantes || {}).length, 0);
    console.log(`morceaux : ${Object.keys(D).length} ; planches : ${Object.keys(pl).length} biomes, ${sil} bêtes dessinées ; herbier : ${Object.keys(he).length} biomes, ${her} plantes dessinées`);
  }
  console.log(`${n} fichiers, ${(taille / 1e6).toFixed(1)} Mo → ${O}`);
}
