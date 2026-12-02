// Orvane V2, prototype — L'EUROPE DE LA V1, POUR LA V2 (europe/construire.js)
// L'étalon Europe de la v1 (stonevalleyoff-ai/orvane : mondes/europe/lieux.json, especes.json, sources.json, et
// etalon/experiences/isle-royale.json) fait vivre de vraies espèces sous un vrai climat. Ce script en tire ce dont la V2 a besoin,
// dans un seul fichier compact (europe/europe.json), pour que l'étalon tourne sans le dépôt de la v1 :
//   - les lieux des terres et des eaux douces (les mers et la banquise restent de côté : la V2 n'a pas encore de mer) : leur type,
//     leur cellule, leur surface, leur altitude, leur couvert d'arbres, leurs normales mensuelles de température et de pluie
//     (CRU TS, 1991–2020), leurs voisins ;
//   - les espèces animales qui vivent dans ces lieux (les espèces de mer, les cétacés, les phoques, les oiseaux et poissons de mer
//     restent de côté) : leurs traits (la masse, le régime, la diète, la longévité, la maturité, la portée, la sociabilité,
//     l'activité, la locomotion), leurs habitats, leur densité (le calage de la v1 : leur état de départ), leurs cellules de présence ;
//   - la végétation de chaque type de lieu, d'après les plantes de la v1 (leur part dans le type, ce qu'elles donnent : des
//     feuilles, des graines, des fruits, du nectar ; caduques ou persistantes) ;
//   - l'expérience d'Isle Royale (l'île, ses normales, ses comptages).
//   node v2/europe/construire.js [--v1 /chemin/vers/orvane]
// Les données gardent leurs sources et leurs licences (europe.json, « sources »).
'use strict';
const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const V1 = arg('--v1', path.join(__dirname, '..', '..', '..', 'orvane'));
const lire = f => JSON.parse(fs.readFileSync(path.join(V1, f), 'utf8'));

const MARIN = new Set(['large', 'mer-froide', 'abysses', 'banquise']);
const GARDES = new Set(['prairie', 'foret', 'taiga', 'montagne', 'maquis', 'toundra', 'steppe', 'sommets', 'cote', 'marais', 'lac', 'riviere']);
const r = (x, n = 3) => x == null ? null : +(+x).toFixed(n);

const L = lire('mondes/europe/lieux.json'), E = lire('mondes/europe/especes.json'), S = lire('mondes/europe/sources.json');
const IR = lire('etalon/experiences/isle-royale.json');

// LES LIEUX
const lieux = L.lieux.filter(l => GARDES.has(l.type));
const index = new Map(lieux.map((l, i) => [l.id, i]));
const sortieLieux = lieux.map(l => ({
  id: l.id, nom: l.nom, type: l.type, milieu: l.milieu, cellule: l.id.split('~')[1], lat: r(l.lieu.lat, 3), lon: r(l.lieu.lon, 3), pays: l.lieu.pays,
  surface_km2: r(l.lieu.surface_km2, 1), altitude_m: l.lieu.altitude_m, couvert: r(l.lieu.couvert_arbre || 0, 3),
  t: l.climat.t.map(x => r(x, 1)), p: l.climat.p.map(x => r(x, 1)),
  voisins: l.voisins.filter(v => index.has(v)).map(v => index.get(v))
}));

// LA VÉGÉTATION de chaque type : la somme, sur ses plantes, de leur part × ce qu'elles donnent ; et la part persistante
const plantes = E.especes.filter(e => e.plan.regime === 'vegetal' && !e.champignon);
const vegetation = {};
for (const t of GARDES) {
  const v = { feuilles: 0, graines: 0, fruits: 0, nectar: 0, part: 0, persistant: 0, cultures: 0 };
  for (const p of plantes) {
    const part = (p.part || {})[t]; if (!part) continue;
    v.part += part;
    for (const k of ['feuilles', 'graines', 'fruits', 'nectar']) v[k] += part * ((p.plan.rendement || {})[k] || 0);
    if (p.plan.feuillage === 'persistant') v.persistant += part;
    if (p.culture) v.cultures += part;
  }
  vegetation[t] = { feuilles: r(v.feuilles), graines: r(v.graines), fruits: r(v.fruits), nectar: r(v.nectar), persistant: r(v.part ? v.persistant / v.part : 0), plantes: r(v.part) };
}

// LES ESPÈCES animales des terres et des eaux douces
const animaux = E.especes.filter(e => e.plan.regime !== 'vegetal' && !e.champignon && e.densite_km2 != null
  && !e.habitats.some(h => MARIN.has(h)) && e.habitats.some(h => GARDES.has(h)));
const sortieEspeces = animaux.map(e => {
  const p = e.plan, re = e.reel || {};
  return { id: e.id, nom: e.nom, latin: re.nom_scientifique || null, classe: e.guilde ? 'guilde' : re.classe, groupe: e.guilde ? (re.groupe || null) : null,
    regime: p.regime, masse_kg: p.masse_kg, longevite_j: p.longevite, maturite_j: p.maturite, portee: p.portee ?? null, natalite: p.natalite ?? null, sociabilite: p.sociabilite,
    activite: p.activite, locomotion: p.locomotion, diete: p.diete || null, charogne: !!p.charogne, reproduction: p.reproduction || null,
    habitats: e.habitats.filter(h => GARDES.has(h)), densite_km2: e.densite_km2, cellules: Object.keys((e.presence || {}).cellules || {}).sort() };
});

const sortie = {
  quoi: "Les terres et les eaux douces de l'Europe de la v1, et Isle Royale, pour l'étalon de la V2",
  source: 'stonevalleyoff-ai/orvane : mondes/europe/lieux.json (' + (L.normales || '') + '), mondes/europe/especes.json (généré le ' + E.genere + '), mondes/europe/sources.json, etalon/experiences/isle-royale.json',
  sources: S,
  unites: { surface_km2: 'km²', t: '°C, normale mensuelle', p: 'mm par mois, normale mensuelle', longevite_j: 'jours (la moitié de la longévité record)', maturite_j: 'jours (la première reproduction)',
    portee: 'petits ou œufs par femelle et par an', natalite: 'les petits qui passent leur première année, par tête et par an (les poissons, les amphibiens, les invertébrés : la v1)', densite_km2: 'bêtes par km² de ses habitats dans ses cellules de présence (le calage de la v1)', masse_kg: 'kg' },
  vegetation, lieux: sortieLieux, especes: sortieEspeces, isle_royale: IR
};
const f = path.join(__dirname, 'europe.json');
fs.writeFileSync(f, JSON.stringify(sortie));
console.log(`${sortieLieux.length} lieux, ${sortieEspeces.length} espèces (${Object.entries(sortieEspeces.reduce((m, e) => (m[e.classe] = (m[e.classe] || 0) + 1, m), {})).map(([k, n]) => k + ' ' + n).join(', ')}), ${(fs.statSync(f).size / 1e6).toFixed(2)} Mo`);
