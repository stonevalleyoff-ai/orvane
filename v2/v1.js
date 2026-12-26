// Orvane V2, prototype — LES LIGNÉES DE LA V1, INCARNÉES (v1.js ; le lot I, I1)
// La décision du 27 novembre 2026 (REMPLACER-LA-V1.md, le lot I) : les fondateurs de la V2 sont les lignées de la v1. Ce module :
//  1. COPIE les lignées animales vivantes d'un monde publié de la v1 (son instantané : le plan de chaque lignée, ses populations par
//     biome), d'un commit nommé, dans donnees/v1-lignees.json. Rien d'autre n'est copié (ni le profil du monde, ni ses accès) ;
//  2. INCARNE chaque plan en un génome de développement, comme les six ancêtres d'aujourd'hui (biologie.js, corpsSimple) : sa masse,
//     ses segments et ses membres d'après sa forme, ses tissus d'après sa locomotion, ses sens, sa physiologie d'après sa niche et sa
//     diète. Ce que la V2 n'a pas ne s'invente pas : ni ailes, ni cornes, ni crête, ni antennes ;
//  3. dit OÙ chaque lignée commence : les habitats de la V2 qui répondent à ses biomes de la v1 (une table, plus bas).
//   node v2/v1.js --copier --v1-git . [--branche origin/publication] [--sortie donnees/v1-lignees.json]
//   node v2/v1.js --voir [donnees/v1-lignees.json]        ce que donne chaque incarnation (masse, membres, nage, branchies)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const B = require('./biologie.js');

const DONNEES = path.join(__dirname, 'donnees', 'v1-lignees.json');

// --- 1. LA COPIE ---
function copier(o) {
  const br = o.branche || 'origin/publication';
  const montrer = f => execFileSync('git', ['-C', o.git, 'show', `${br}:mondes/orvane/${f}`], { maxBuffer: 1 << 30 }).toString();
  const commit = execFileSync('git', ['-C', o.git, 'rev-parse', '--short=12', br]).toString().trim();
  const I = JSON.parse(montrer('instantane.json'));
  const vivant = t => t.eteint == null && t.statut !== 'eteint';
  const animal = t => { const p = t.plan || {}; return p.famille !== 'vegetale' && p.regime !== 'synthetique' && p.famille !== 'synthetique'; };
  const garder = ['regime', 'masse_kg', 'taille_m', 'locomotion', 'longevite', 'maturite', 'portee', 'activite', 'vitesse_rel', 'perception', 'niche', 'tolerance', 'reproduction', 'diete'];
  const corps = ['forme', 'pattes', 'long', 'haut', 'cou', 'tete', 'museau', 'oreilles', 'queue', 'cornes', 'crete', 'ailes', 'carapace', 'antennes', 'motif'];
  const lignees = I.taxons.filter(t => vivant(t) && animal(t)).map(t => ({
    id: t.id, nom: t.nom, parent: t.parent ?? null, apparu: t.apparu ?? null,
    plan: { ...Object.fromEntries(garder.filter(k => t.plan[k] != null).map(k => [k, t.plan[k]])), corps: Object.fromEntries(corps.filter(k => (t.plan.corps || {})[k] != null).map(k => [k, t.plan.corps[k]])) },
    populations: (t.populations || []).filter(p => (p.effectif || 0) > 0).map(p => ({ biome: p.biome, effectif: p.effectif }))
  }));
  const biomes = I.biomes.map(b => ({ id: b.id, milieu: b.milieu || 'terrestre' }));
  return { source: `stonevalleyoff-ai/orvane, ${br} (${commit}), mondes/orvane/instantane.json`, cycle: I.cycle && I.cycle.n, biomes, lignees };
}

// --- 2. L'INCARNATION ---
const borner = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const AQUATIQUES = new Set(['aquatique', 'marin']);
// la part de ses bêtes qui vivent dans l'eau (les biomes aquatiques et marins ; le marais, la côte, la mangrove restent à terre)
function milieuDe(l, biomes) {
  const m = new Map(biomes.map(b => [b.id, b.milieu])), eau = l.populations.filter(p => AQUATIQUES.has(m.get(p.biome))).reduce((s, p) => s + p.effectif, 0);
  const tout = l.populations.reduce((s, p) => s + p.effectif, 0);
  return tout > 0 ? eau / tout : 0;
}
// la part végétale de la diète : les feuilles, les graines, les fruits, le nectar, les algues ; un filtreur vit du plancton (la moitié)
function vegetalDe(plan) {
  const d = plan.diete || {}, t = Object.values(d).reduce((s, x) => s + x, 0);
  if (t > 0) return borner(((d.feuilles || 0) + (d.graines || 0) + (d.fruits || 0) + (d.nectar || 0) + (d.algues || 0) + 0.5 * (d.filtrat || 0) + 0.5 * (d.plancton || 0)) / t);
  return { herbivore: 0.9, omnivore: 0.5, filtreur: 0.5, detritivore: 0.5, carnivore: 0.1 }[plan.regime] ?? 0.5;
}
// le plan du corps : combien de paires de membres, et sur combien de segments
function formeDe(plan, nageuse) {
  const c = plan.corps || {}, pattes = c.pattes ?? 4, f = c.forme || 'quadrupede';
  if (pattes === 0 || f === 'serpent') {
    // sans pattes : un serpent (trois segments, aucun membre) ; un poisson (sans pattes, qui nage) a des nageoires, des membres courts
    // à membrane, comme les ancêtres des eaux du lot M : la V2 ne pousse un corps dans l'eau qu'avec des membranes sur ses membres
    return nageuse ? { segments: 4, membres: 1, longueur: 0.25 } : { segments: 3, membres: 0, longueur: 0.1 };
  }
  return { segments: borner(Math.round(pattes / 2), 1, 4), membres: 1, longueur: borner(0.2 + 0.7 * (c.haut ?? 0.5), 0.15, 1) };
}
function incarner(l, biomes, R, opt = {}) {
  const p = l.plan, loc = new Set(p.locomotion || []), eau = milieuDe(l, biomes);
  const nage = loc.has('nage'), marche = ['marche', 'course', 'saut', 'reptation', 'fouissage', 'grimpe'].some(k => loc.has(k));
  const nageuse = nage && (!marche || eau > 0.5), forme = formeDe(p, nageuse);
  const spec = {
    masse: borner(p.masse_kg ?? 1, 0.004, 140), segments: forme.segments, membres: forme.membres === 0 ? 0 : undefined, longueur: forme.longueur,
    epaisseur: 0.5,
    muscle: borner(0.4 + 0.04 * (p.vitesse_rel ?? 3) + (loc.has('course') ? 0.1 : 0) + (loc.has('saut') ? 0.05 : 0), 0.3, 0.85),
    accroche: loc.has('grimpe') ? 0.25 : loc.has('fouissage') ? 0.12 : 0.02,
    membrane: !nage ? 0.02 : nageuse ? 0.8 : 0.3,
    carapace: borner((p.corps || {}).carapace ?? 0.05, 0, 0.8),
    yeux: borner(0.3 + 0.5 * (p.perception ?? 0.5) + (p.activite === 'nocturne' ? 0.1 : 0)),
    oreilles: borner(0.1 + 0.5 * ((p.corps || {}).oreilles ?? 0.3))
  };
  const tN = (p.niche || {}).temperature ?? 0.5;   // 0 : le froid ; 1 : le chaud
  const physio = {
    isolation: borner(0.75 - 0.6 * tN, 0.05, 0.9) * (eau > 0.5 ? 0.3 : 1),
    frequence: borner(0.6 - 0.15 * Math.log10(Math.max(0.005, p.masse_kg ?? 1))),   // un petit corps chante plus aigu
    metabolisme: 0.5,
    fecondite: borner(0.3 + 0.08 * (p.portee ?? 2) - 0.03 * (p.maturite ?? 2), 0.2, 0.8),
    vegetal: vegetalDe(p),
    sexe: opt.sexe ?? 1,
    branchies: nage && !marche ? 1 : 0,   // qui ne fait que nager respire l'eau (un poisson) ; un amphibie, l'air
    ...B.APPRENDRE0,
    cerveau: B.cerveauInstinct(R, { eau: eau > 0.5 })
  };
  return { nom: l.nom, v1: l.id, genome: B.corpsSimple(spec, physio), eau };
}

// --- 3. OÙ ELLE COMMENCE : de chaque biome de la v1, les habitats de la V2 qui y répondent. Les biomes sans pendant (le cristal, les
// braises, l'ossuaire…) prennent l'habitat du même climat ; ceux de la mer et des eaux douces, l'eau qui leur ressemble.
const BIOME_HABITAT = {
  banquise: ['banquise', 'glacier'], neige: ['glacier', 'toundra'], toundra: ['toundra'], taiga: ['taiga'], steppe: ['steppe'], prairie: ['prairie', 'plaine'],
  savane: ['savane'], desert: ['desert'], 'desert-froid': ['desert-froid'], maquis: ['maquis'], montagne: ['montagne'], sommets: ['sommets'],
  volcan: ['montagne', 'falaise'], caldeira: ['montagne'], braises: ['desert', 'maquis'], foret: ['foret'], bois: ['foret'], sylve: ['foret', 'jungle'],
  cerisaie: ['foret', 'prairie'], jungle: ['jungle'], lande: ['lande'], falaise: ['falaise'], pierre: ['falaise', 'montagne'], canyon: ['falaise', 'desert'],
  cristal: ['grotte', 'montagne'], ossuaire: ['steppe', 'desert-froid'], 'terres-creuses': ['grotte'], grotte: ['grotte'], 'ile-1': ['cote', 'foret'],
  marais: ['marais'], tourbiere: ['marais', 'toundra'], roseliere: ['marais'], mangrove: ['mangrove'], cote: ['cote'], rivage: ['cote'],
  delta: ['delta', 'riviere', 'marais'], lac: ['lac'], 'lac-profond': ['lac'], etang: ['lac'], 'source-chaude': ['lac'], 'grotte-inondee': ['lac', 'grotte'],
  riviere: ['riviere'], torrent: ['torrent'], recif: ['recif'], large: ['large'], 'mer-froide': ['mer-froide'], abysses: ['large']
};
// ce que chaque lieu de la V2 reçoit d'une lignée : sa part de chaque biome de la v1, répartie sur les lieux des habitats qui y
// répondent, au prorata de leur aptitude ; une lignée dont aucun habitat n'existe dans ce monde prend ceux de son climat
function habitatsDe(l) {
  const h = {};
  for (const p of l.populations) for (const x of BIOME_HABITAT[p.biome] || []) h[x] = (h[x] || 0) + p.effectif / (BIOME_HABITAT[p.biome] || []).length;
  return h;
}

function charger(f = DONNEES) { return JSON.parse(fs.readFileSync(f, 'utf8')); }

if (require.main === module) {
  const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
  if (a.includes('--copier')) {
    const X = copier({ git: path.resolve(arg('--v1-git', path.join(__dirname, '..'))), branche: arg('--branche') });
    const f = path.resolve(arg('--sortie', DONNEES)); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(X) + '\n');
    console.log(`${path.relative(process.cwd(), f)} : ${X.lignees.length} lignées de la v1 (${X.source}, cycle ${X.cycle}), ${Math.round(fs.statSync(f).size / 1024)} Ko`);
  } else if (a.includes('--voir')) {
    const X = charger(arg('--voir', DONNEES) === '--voir' ? DONNEES : arg('--voir', DONNEES)), { alea } = require('./commun.js'), L = require('./physique.js').lois({});
    const R = alea(1);
    let n = 0, mal = [];
    for (const l of X.lignees) {
      const f = incarner(l, X.biomes, R), D = B.developper(f.genome, L);
      const ecart = Math.abs(D.m - l.plan.masse_kg) / l.plan.masse_kg;
      if (!D.viable || ecart > 0.05) mal.push(`${l.nom} (${l.plan.masse_kg} kg → ${D.m.toFixed(3)})`); else n++;
    }
    console.log(`${n} incarnations sur ${X.lignees.length} viables et à leur masse (5 %)${mal.length ? ' ; les autres : ' + mal.slice(0, 10).join(', ') : ''}`);
  }
}
module.exports = { copier, incarner, habitatsDe, milieuDe, vegetalDe, formeDe, charger, BIOME_HABITAT, DONNEES };
