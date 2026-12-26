// Orvane V2, prototype — LE COMPILATEUR DU VIVANT (compilateur.js)
// Il ne crée rien : il RÉVÈLE. Il rassemble ce que chaque couche sait d'une variante — son anatomie (la biologie), ce que
// valent ses lieux (la physique), son poids dans les populations (l'écologie), ce que fait son cerveau et ce que ça lui
// rapporte (la cognition) — et en fait une FICHE, dans un contrat que tous les jeux peuvent lire.
// Ses capacités ne sortent pas d'un catalogue. Il regarde ce que la bête fait (le temps sur la paroi, enfouie, à émettre…), puis
// il l'ÉPROUVE par des contrefactuels, sur les mêmes scénarios : la même bête rendue muette, sourde, sans accroche, incapable
// de creuser. Si elle mange moins dans le noir quand elle est muette ET quand elle est sourde, c'est qu'elle se sert de
// l'écho : il l'appelle « écholocation ». Si elle mange moins muette mais pas sourde, immobile pendant qu'elle émet, c'est un
// leurre. Le nom vient après, d'une composition de primitives mesurée.
// Il compile aussi des RÈGLES exécutables : une table (situation → gestes) tirée du cerveau, qu'un jeu peut jouer sans réseau
// de neurones ; il la rejoue dans l'arène et dit sa FIDÉLITÉ (ce qu'elle rapporte, comparé au cerveau). Une approximation est
// signalée, pas cachée.
// Il dit d'où vient ce qu'il révèle : INNÉ (la même bête, naïve, à l'instinct de ses gènes, le fait déjà), APPRIS (elle l'a
// trouvé en grandissant), TRANSMIS (elle ne l'aurait pas trouvé sans la tradition des siens) — par les mêmes épreuves, refaites
// sur la bête naïve et sur la bête grandie sans tradition.
// Il signale aussi ce qu'il voit sans pouvoir le nommer : les COMPORTEMENTS OBSERVÉS. Un geste ou un sens dont la bête vivrait
// mieux sans lui (« à contre-emploi ») ; une bête qui se tient près d'un repère, ou l'évite, bien plus que son ancêtre (la rive,
// le pied de la paroi). Ce ne sont pas des capacités : ce sont des mesures, avec leur preuve.
// Il publie enfin les COMMUNAUTÉS : ce que chaque habitat contient, en descripteurs, dont l'arène fait ses mandataires.
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const C = N ? require('./commun.js') : racine.V2Commun, B = N ? require('./biologie.js') : racine.V2Biologie;
const K = N ? require('./cognition.js') : racine.V2Cognition, E = N ? require('./ecologie.js') : racine.V2Ecologie, P = N ? require('./physique.js') : racine.V2Physique;
const FL = N ? require('./flore.js') : racine.V2Flore;
const { arrondi, empreinte } = C;

const CONTRAT = 'orvane-v2/1.5';   // 1.5 (le lot J) : la mémoire des joueurs, troupeau par troupeau (lignees[].memoire) ;   // 1.4 (le lot I) : la lignée de la v1 dont descend chaque lignée, et son plan de corps ;   // 1.3 (le lot M) : les eaux (les zones de mer, l'eau douce de chaque zone, les bêtes et les plantes des eaux) ;   // 1.2 (le lot H) : l'herbier ; 1.1 (le lot G) : les habitats que lit le climat, la mer de la carte ;   // 0.2 : le graphe anatomique, les âges, le sexe, les structures éprouvées ; 0.3 : les tissus du lot D (toxine, couleur, panse, réserve), la détoxication ; 0.4 : chaque corps contrefactuel grandit dans le milieu de la bête ; 0.5 (le lot E) : la signature, les stratégies, l'arbre, les épreuves hors échantillon, les changements depuis l'ancêtre, une phrase
const gain = x => (x.gain.jour + x.gain.nuit) / 2;
const rel = (a, b) => (a - b) / Math.max(Math.abs(b), 1e-3);

// le descripteur d'une variante : ce que les autres en voient (l'arène en fait un mandataire)
function descripteur(v, poids) {
  const D = v.D, comp = Object.values(v.evals).reduce((m, e) => {
    m.paroi = Math.max(m.paroi, e.comportement.paroi); m.enfoui = Math.max(m.enfoui, e.comportement.enfoui); return m; }, { paroi: 0, enfoui: 0 });
  return { variante: v.id, masse: D.m, r: D.r, F: D.F, A: D.A, vmax: D.vmax, yeux: D.yeux, oreilles: D.oreilles, carapace: D.carapace,
    chair: D.digestion.chair, grimpe: comp.paroi > 0.08 && D.A > D.m * 9.8, creuse: comp.enfoui > 0.02 && D.peutCreuser, poids,
    ...(D.nage ? { nage: D.nage, porteurs: D.plan.porteurs } : {}) };
}

// les communautés : pour chaque habitat, les six variantes qui y pèsent le plus (en biomasse) ; (le lot I) M.regles.communaute en
// garde plus : avec 300 lignées, les six plus lourdes d'un habitat sont souvent toutes trop petites (ou trop grosses) pour un chasseur,
// qui n'y voit plus aucune proie à sa mesure. L'arène y tire ses rencontres pesées par leur biomasse, comme avant
function communautes(M) {
  const par = {};
  for (const v of M.variantes) {
    if (v.morte) continue;
    const rep = E.repartition(M, v);
    for (const [h, n] of Object.entries(rep)) (par[h] = par[h] || []).push({ v, b: n * v.D.m });
  }
  const out = {};
  const k = (M.regles && M.regles.communaute) || 6;
  for (const [h, L] of Object.entries(par)) out[h] = L.sort((a, b) => b.b - a.b || a.v.id - b.v.id).slice(0, k).map(x => descripteur(x.v, x.b));
  return out;
}

// ÉPROUVER une variante dans son habitat principal : elle grandit (si elle apprend), puis l'adulte est éprouvé — l'original, les
// contrefactuels (la même bête adulte, privée d'un geste ou d'un sens), la table compilée ; l'ancêtre de sa famille dans le
// même habitat et les mêmes scénarios (ce qui a changé depuis lui) ; et ce qu'elle doit à sa vie : la même bête naïve, et grandie
// sans la tradition des siens
const CONTREFACTUELS = ['muet', 'sourd', 'aveugle', 'sansAccroche', 'sansCreuser', 'sansSaut', 'sansSaisir'];
const apprendIci = M => !M.mode || M.mode === 'complet' || M.mode === 'sans_evolution';
// ce que fait le compilateur (le lot E) : chaque mécanisme a son interrupteur (M.regles.compilateur)
const OPTIONS = { signatures: true, sequences: true, arbres: true, horsEchantillon: true };
const options = M => ({ ...OPTIONS, ...((M && M.regles && M.regles.compilateur) || {}) });
// L'ANCÊTRE ÉPROUVÉ (le lot E) : il grandit, puis il est éprouvé, et privé de chacun de ses gestes et de ses sens, au même endroit et
// sur les mêmes scénarios que la bête. Plusieurs lignées d'une famille vivent souvent au même endroit : le résultat est gardé le
// temps d'une compilation (il ne dépend que de l'ancêtre, de l'habitat, des scénarios, des voisins et des conditions)
const memoAncetres = new Map();
function eprouverAncetre(ev, ancetre, h, L, comm, graines, conditions, sansApprendre, signatures, sequences) {
  const cle = signatures || sequences ? [h, graines.join(','), empreinte(JSON.stringify(comm)), JSON.stringify(conditions || null), sansApprendre ? 1 : 0, signatures ? 1 : 0, sequences ? 1 : 0, empreinte(JSON.stringify(ancetre))].join('|') : null;
  if (cle && memoAncetres.has(cle)) return memoAncetres.get(cle);
  const adulte = K.grandir(ancetre, h, L, comm, graines, { conditions, sansApprendre });
  const o = adulte ? { conditions, sansApprendre, poids: adulte.poids, acquis: adulte.acquis } : { conditions, sansApprendre };
  const base = ev(ancetre, sequences ? { ...o, actes: true } : o), cf = {};
  if (signatures) for (const k of CONTREFACTUELS) cf[k] = ev(ancetre, { ...o, [k]: true });
  const r = { base, cf: signatures ? cf : null, o };
  if (cle) { if (memoAncetres.size > 200) memoAncetres.clear(); memoAncetres.set(cle, r); }
  return r;
}
function eprouver(M, v, h, ancetre) {
  const graines = M.scenariosCompilation(h), comm = M.communautes[h] || [], L = M.L, conditions = M.conditions ? M.conditions[h] : undefined;
  const compte = { n: 0 }, ev = (G, o) => { compte.n++; return K.evaluer(G, h, L, comm, graines, o); };
  const o0 = { conditions, tradition: (M.traditions && M.traditions[v.lignee + ':' + h]) || null, sansApprendre: !apprendIci(M),
    exploreAdulte: M.regles ? M.regles.exploration_adulte ?? undefined : undefined, ...(M.regles && M.regles.peur ? { peur: true } : {}) };
  const adulte = K.grandir(v.genome, h, L, comm, graines, o0);
  const o = adulte ? { ...o0, poids: adulte.poids, acquis: adulte.acquis, ...(adulte.valeurs ? { valeursAdulte: adulte.valeurs } : {}) } : o0;
  const opt = options(M);
  const base = ev(v.genome, { ...o, noter: true, ...(opt.sequences ? { actes: true } : {}) });
  const cf = {};
  for (const k of CONTREFACTUELS) cf[k] = ev(v.genome, { ...o, [k]: true });
  const table = K.compilerTable(base.table);
  const compile = ev(v.genome, { ...o, table });
  // l'arbre (le lot E) : la table en quelques feuilles, rejouée à la place du cerveau
  const arb = opt.arbres ? arbre(base.table) : null, evArbre = arb ? ev(v.genome, { ...o, table: arb.table }) : null;
  const A = ancetre ? eprouverAncetre(ev, ancetre, h, L, comm, graines, conditions, o0.sansApprendre, opt.signatures, opt.sequences) : null, anc = A ? A.base : null;
  const opts = { naif: adulte ? { ...o0, naif: true } : null, sansTradition: null };
  const naif = opts.naif ? ev(v.genome, opts.naif) : null;
  const sansT = adulte && adulte.imite ? K.grandir(v.genome, h, L, comm, graines, { ...o0, sansTradition: true }) : null;
  if (sansT) opts.sansTradition = { ...o0, poids: sansT.poids, acquis: sansT.acquis };
  const sansTradition = sansT ? ev(v.genome, opts.sansTradition) : null;
  // L'ANATOMIE : quand le plan du corps n'est plus celui de l'ancêtre, la même bête adulte (les mêmes poids), sans chacune de ses
  // structures (les nouvelles d'abord ; quatre au plus)
  // Chaque corps contrefactuel se développe dans le milieu de la bête (celui où l'arène fait grandir l'original) : sinon, chez une
  // lignée plastique, retirer une structure changerait aussi le milieu, et l'effet du milieu passerait pour celui de la structure.
  const T = conditions ? conditions.temperature : null, env = B.milieu(T);
  const structs = B.structures(v.genome, ancetre), change = structs.some(s => s.nouvelle);
  const anat = change ? structs.sort((a, b) => (b.nouvelle ? 1 : 0) - (a.nouvelle ? 1 : 0)).slice(0, 4)
    .map(s => { const Dc = B.developper(v.genome, L, 1, { sans: new Set(s.ids), env }); return { ...s, Dcorps: Dc, ev: ev(v.genome, { ...o, Dcorps: Dc }) }; }) : [];
  // LES TISSUS DU LOT D (une glande, un pigment, une panse, une réserve : les ancêtres n'en ont aucun) : la même bête adulte sans
  // chacun, dans l'arène, et ce que vaut son bilan d'énergie (sa digestion, son entretien, son risque). Une réserve sert l'hiver,
  // dans le moteur des populations : l'arène ne le voit pas.
  const D0 = B.developper(v.genome, L, 1, { env }), dH = (M.defenseHabitat || {})[h] || 0;
  const tissus = v.genome.regulateurs ? [['glande', D0.toxine, `sa glande (une toxine de ${arrondi(D0.toxine, 2)})`], ['pigment', D0.pigment, `son pigment (${D0.pigment < 0 ? 'un camouflage' : 'une couleur vive'}, un contraste de ${arrondi(D0.contraste, 2)})`],
    ['cavite', D0.panse, `sa panse (${arrondi(D0.panse, 2)})`], ['reserve', D0.reserve, `sa réserve de graisse (${arrondi(D0.reserve, 2)})`]].filter(([, x]) => Math.abs(x || 0) > 0.05) : [];
  // LA PLASTICITÉ (le lot D) : la même bête avec le corps qu'elle ferait dans le milieu opposé (le plus froid si elle vit au chaud)
  const pl = B.plasticite(v.genome, L);
  if (pl > 0.05) {
    const envAlt = env > 0.5 ? 0 : 1, Dalt = B.developper(v.genome, L, 1, { env: envAlt });
    const eAlt = ev(v.genome, { ...o, Dcorps: Dalt });
    anat.push({ cle: 'plasticite', quoi: `le corps de son milieu (avec celui qu'elle ferait dans un milieu ${envAlt ? 'chaud, à 25 °C' : 'froid, à −5 °C'} : sa plasticité vaut ${pl})`, nouvelle: true, tissu: 'plasticite',
      ev: eAlt, Dcorps: Dalt, valeurs: [E.valeur(base, D0, L, T, dH), E.valeur(eAlt, Dalt, L, T, dH)] });
  }
  for (const [k, x, quoi] of tissus) {
    const Gs = B.copie(v.genome); for (const r of Gs.regulateurs) r.effet[k] = 0;
    const Ds = B.developper(Gs, L, 1, { env });
    if (k === 'reserve') { anat.push({ cle: 'tissu-' + k, quoi, nouvelle: true, tissu: k, moteur: true }); continue; }
    const e = ev(v.genome, { ...o, Dcorps: Ds });
    anat.push({ cle: 'tissu-' + k, quoi, nouvelle: true, tissu: k, ev: e, Dcorps: Ds, valeurs: [E.valeur(base, D0, L, T, dH), E.valeur(e, Ds, L, T, dH)] });
  }
  // les épreuves hors échantillon (le lot E) : d'autres scénarios du même habitat, jamais vus par le compilateur
  const grainesH = opt.horsEchantillon && M.scenariosHors ? M.scenariosHors(h) : null;
  const hors = grainesH ? { graines: grainesH, ev: (G, oo) => { compte.n++; return K.evaluer(G, h, L, comm, grainesH, oo); } } : null;
  return { base, cf, table, compile, arbre: arb, evArbre, ancetre: anc, cfAncetre: A ? A.cf : null, oAncetre: A ? A.o : null, genomeAncetre: ancetre || null,
    adulte, naif, sansTradition, opts, o, compte, anat, options: opt, hors, valeur: { D0, T, dH, L },
    rejouer: (oo, k) => ev(v.genome, { ...oo, [k]: true }) };
}

// un test apparié : la même bête, les mêmes scénarios, avec et sans une capacité. L'effet compte s'il dépasse deux erreurs
// types de la différence ET 20 % de ce que la bête prend : le compilateur ne nomme pas ce qu'il ne distingue pas du hasard.
function apparie(base, cf, quoi) {
  const a = base.scenarios.map(quoi), b = cf.scenarios.map(quoi), n = a.length;
  const d = a.map((x, i) => b[i] - x), m = d.reduce((s, x) => s + x, 0) / n;
  const sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, n - 1)), se = sd / Math.sqrt(n);
  const ref = a.reduce((s, x) => s + x, 0) / n;
  return { rel: rel(ref + m, ref), significatif: m < -2 * se && m < -0.2 * Math.abs(ref) && ref > 0,
    hausse: m > 2 * se && m > 0.2 * Math.abs(ref) && ref > 0, se: se / Math.max(ref, 1e-3) };
}
const morts = e => e.scenarios.reduce((t, s) => t + (s.mortJ ? 1 : 0) + (s.mortN ? 1 : 0), 0);
// meurt-elle moins sans ce geste ? Le test de McNemar, sur les expériences appariées : seules comptent celles où l'une meurt et
// pas l'autre ; l'écart doit être d'au moins trois, et franc (χ² > 3,84)
function survitSans(base, cf) {
  let b = 0, c = 0;
  base.scenarios.forEach((s, i) => { const t = cf.scenarios[i];
    for (const k of ['mortJ', 'mortN']) { if (s[k] && !t[k]) b++; else if (!s[k] && t[k]) c++; } });
  return { oui: b - c >= 3 && (b - c) ** 2 / (b + c) > 3.84, b, c };
}
const journee = s => (s.jour + s.nuit) / 2;

// LA SIGNATURE (le lot E) : ce que lui coûte chacun de ses gestes et de ses sens, le jour et la nuit, en prise et en morts. Rien
// n'y est nommé : chaque dépendance est un contrefactuel, un moment, un sens (elle sert, elle dessert, elle protège, elle expose),
// un effet mesuré et sa preuve.
const VERBES = { muet: 'émettre', sourd: 'entendre', aveugle: 'voir', sansAccroche: 's\'accrocher', sansCreuser: 'creuser', sansSaut: 'bondir', sansSaisir: 'saisir' };
const MOMENTS = { jour: 'le jour', nuit: 'la nuit' };
function signature(base, cf) {
  const dep = [];
  for (const k of CONTREFACTUELS) {
    if (!cf || !cf[k]) continue;
    for (const q of ['jour', 'nuit']) {
      const t = apparie(base, cf[k], s => s[q]);
      if (t.significatif) dep.push({ cle: `${k}@${q}`, cf: k, geste: VERBES[k], quand: q, sens: 'sert', effet: arrondi(t.rel, 2),
        preuve: `sans ${VERBES[k]}, ${MOMENTS[q]}, elle prend ${Math.round(-t.rel * 100)} % de moins` });
      else if (t.hausse) dep.push({ cle: `${k}@${q}:dessert`, cf: k, geste: VERBES[k], quand: q, sens: 'dessert', effet: arrondi(t.rel, 2),
        preuve: `sans ${VERBES[k]}, ${MOMENTS[q]}, elle prend ${Math.round(t.rel * 100)} % de plus` });
    }
    const mb = morts(base), mc = morts(cf[k]);
    if (survitSans(cf[k], base).oui) dep.push({ cle: `${k}@morts`, cf: k, geste: VERBES[k], quand: 'morts', sens: 'protège', morts: { avec: mb, sans: mc },
      preuve: `sans ${VERBES[k]}, elle meurt ${mc} fois au lieu de ${mb}` });
    else if (survitSans(base, cf[k]).oui) dep.push({ cle: `${k}@morts:expose`, cf: k, geste: VERBES[k], quand: 'morts', sens: 'expose', morts: { avec: mb, sans: mc },
      preuve: `sans ${VERBES[k]}, elle meurt ${mc} fois au lieu de ${mb}` });
  }
  return dep;
}
// ce que le catalogue nomme, dans la signature : chaque capacité du catalogue repose sur un ou deux contrefactuels
const CATALOGUE = { 'grimpe aux parois': ['sansAccroche'], 'écholocation': ['muet', 'sourd'], 'leurre': ['muet'], 'émission utile': ['muet'], 'ouïe nocturne': ['sourd'],
  'casse des noix avec une pierre': ['sansSaisir'], 'casse des noix en les lâchant de haut': ['sansSaisir'], 'casse des noix en sautant dessus': ['sansSaut'], 'terrier': ['sansCreuser'] };
// lire la signature : nouvelle (l'ancêtre, éprouvé de même au même endroit, ne l'a pas), nommée (une capacité du catalogue la couvre),
// observée (un comportement « à contre-emploi » la décrit déjà)
function lireSignature(sig, sigAncetre, caps, obs) {
  const chez = new Set((sigAncetre || []).map(d => d.cle)), noms = new Set(caps.map(c => c.nom));
  const couverts = new Set(Object.entries(CATALOGUE).filter(([n]) => noms.has(n)).flatMap(([, ks]) => ks));
  const contre = new Set(obs.filter(o => o.motif === 'à contre-emploi').map(o => o.geste));
  return sig.map(d => ({ ...d, nouvelle: sigAncetre ? !chez.has(d.cle) : null,
    nommee: (d.sens === 'sert' || d.sens === 'protège') && couverts.has(d.cf), observee: (d.sens === 'dessert' || d.sens === 'expose') && contre.has(d.geste) }));
}

// LES CAPACITÉS RÉVÉLÉES : des compositions de primitives, avec leur contexte, leur usage, leur effet mesuré, leur preuve
function reveler(h, x, D) {
  const { base, cf } = x, c = base.comportement, caps = [];
  const sombre = h === 'grotte' ? journee : s => s.nuit;
  // la paroi
  if (c.paroi > 0.05 && c.haut > 0.03) {
    const t = apparie(base, cf.sansAccroche, journee), dr = cf.sansAccroche.risque - base.risque;
    if (t.significatif || dr > 0.05) caps.push({ nom: 'grimpe aux parois', primitives: ['exercer_force', 'adherer'], contexte: { surface: 'paroi verticale' },
      usage: arrondi(c.paroi, 3), effet: { gain: arrondi(-t.rel, 2), risque_evite: arrondi(dr, 3) },
      preuve: `sans accroche, elle prend ${Math.round(-t.rel * 100)} % de moins${dr > 0.05 ? ' et risque davantage' : ''} (sur ${base.scenarios.length} scénarios appariés)` });
  }
  // émettre, recevoir
  const tm = apparie(base, cf.muet, sombre), ts = apparie(base, cf.sourd, sombre), tmj = apparie(base, cf.muet, journee), tsj = apparie(base, cf.sourd, journee);
  let echo = false;
  if (c.emission > 0.05 && tm.significatif && ts.significatif) {
    echo = true;
    caps.push({ nom: 'écholocation', primitives: ['emettre(son)', 'recevoir(son)', 'orienter(force)'], contexte: { lumiere: 'obscurité' },
      usage: arrondi(c.emission, 3), signal: { frequence: arrondi(D.frequence, 2), puissance: arrondi(D.emission * c.puissance, 4) },
      effet: { gain_sombre: arrondi(-tm.rel, 2) }, preuve: `dans le noir, muette elle prend ${Math.round(-tm.rel * 100)} % de moins, sourde ${Math.round(-ts.rel * 100)} %` });
  }
  if (!echo && c.emission > 0.05 && (tmj.significatif || tm.significatif)) {
    // muette, elle prend moins ; sourde, non : son signal agit sur les autres, pas sur sa perception. C'est un leurre.
    const tsAny = tsj.significatif || ts.significatif, immobile = c.emissionImmobile > 0.5, t = tmj.significatif ? tmj : tm;
    caps.push({ nom: tsAny ? 'émission utile' : 'leurre', primitives: tsAny ? ['emettre(onde)'] : (immobile ? ['emettre(onde)', 'immobilite'] : ['emettre(onde)']),
      contexte: { habitat: h }, usage: arrondi(c.emission, 3), signal: { frequence: arrondi(D.frequence, 2), puissance: arrondi(D.emission * c.puissance, 4) },
      effet: { gain: arrondi(-t.rel, 2) }, preuve: `muette, elle prend ${Math.round(-t.rel * 100)} % de moins${tsAny ? '' : ', sourde rien de mesurable : son signal fait venir ses proies'}${!tsAny && immobile ? ', et elle émet sans bouger' : ''}` });
  }
  if (!echo && ts.significatif && !tm.significatif) caps.push({ nom: 'ouïe nocturne', primitives: ['recevoir(son)', 'orienter(force)'], contexte: { lumiere: 'obscurité' },
    effet: { gain_sombre: arrondi(-ts.rel, 2) }, preuve: `sourde, elle prend ${Math.round(-ts.rel * 100)} % de moins dans le noir` });
  // les noix : elle en mange les amandes, et ce qu'elle fait pour les ouvrir se prouve en le lui retirant
  if (c.amandes >= 3) {
    const cs = c.casses, ts = apparie(base, cf.sansSaisir, journee), tb = apparie(base, cf.sansSaut, journee);
    const nb = n => `${n} noix cassée${n > 1 ? 's' : ''}`;
    if (ts.significatif && cs.pierre > 0 && cs.pierre >= cs.chute) caps.push({ nom: 'casse des noix avec une pierre', primitives: ['manipuler_matiere(saisir)', 'transferer_energie(chute)'],
      contexte: { objets: 'une pierre, une noix' }, usage: arrondi(c.tientPierre, 3), effet: { gain: arrondi(-ts.rel, 2) },
      preuve: `sans saisir, elle prend ${Math.round(-ts.rel * 100)} % de moins ; ${nb(cs.pierre)} par une pierre qu'elle portait et a lâchée` });
    else if (ts.significatif && cs.chute > 0) caps.push({ nom: 'casse des noix en les lâchant de haut', primitives: ['manipuler_matiere(saisir)', ...(c.paroi > 0.02 ? ['adherer'] : []), 'transferer_energie(chute)'],
      contexte: { objets: 'une noix', hauteur: true }, usage: arrondi(c.tient, 3), effet: { gain: arrondi(-ts.rel, 2) },
      preuve: `sans saisir, elle prend ${Math.round(-ts.rel * 100)} % de moins ; ${nb(cs.chute)} en tombant de sa prise` });
    if (tb.significatif && cs.corps > cs.pierre + cs.chute) caps.push({ nom: 'casse des noix en sautant dessus', primitives: ['exercer_force(vers le haut)', 'transferer_energie(impact)'],
      contexte: { objets: 'une noix' }, usage: arrondi(c.sauts, 3), effet: { gain: arrondi(-tb.rel, 2) },
      preuve: `sans bondir, elle prend ${Math.round(-tb.rel * 100)} % de moins ; ${nb(cs.corps)} sous son poids en retombant` });
  }
  // creuser
  if (c.enfoui > 0.02) {
    const dr = cf.sansCreuser.risque - base.risque;
    const morts = s => (s.mortJ ? 1 : 0) + (s.mortN ? 1 : 0);
    const mb = base.scenarios.reduce((t, s) => t + morts(s), 0), mc = cf.sansCreuser.scenarios.reduce((t, s) => t + morts(s), 0);
    if (mc >= mb + 2 && cf.sansCreuser.risque > 1.25 * base.risque) caps.push({ nom: 'terrier', primitives: ['manipuler_matiere(creuser)'], contexte: { danger: true },
      usage: arrondi(c.enfoui, 3), effet: { risque_evite: arrondi(dr, 3) }, preuve: `sans creuser, elle meurt ${mc} fois sur ${2 * base.scenarios.length} expériences, contre ${mb}` });
  }
  return caps;
}

// LES COMPORTEMENTS OBSERVÉS : ce qui se mesure sans se nommer
// les gestes, et les sens
const GESTES = { muet: 'émettre', sourd: 'entendre', aveugle: 'voir', sansAccroche: 's\'accrocher', sansCreuser: 'creuser', sansSaut: 'bondir', sansSaisir: 'saisir' };
function observer(h, x) {
  const { base, cf, ancetre } = x, c = base.comportement, obs = [];
  const sert = { muet: c.emission > 0.05, sourd: true, aveugle: true, sansAccroche: c.paroi > 0.01, sansCreuser: c.enfoui > 0.005, sansSaut: c.sauts > 0.05, sansSaisir: c.tient > 0.01 };
  // à contre-emploi : sans ce geste ou ce sens, elle prend davantage, ou meurt moins
  for (const k of CONTREFACTUELS) {
    if (!sert[k] || !cf[k]) continue;
    const t = apparie(base, cf[k], journee), tn = apparie(base, cf[k], s => s.nuit), mb = morts(base), mc = morts(cf[k]);
    const gagne = t.hausse || tn.hausse, survit = survitSans(base, cf[k]).oui;
    if (!gagne && !survit) continue;
    const u = t.hausse ? t : tn, quand = t.hausse ? '' : ' la nuit';
    obs.push({ motif: 'à contre-emploi', cle: 'contre-emploi:' + GESTES[k], geste: GESTES[k],
      effet: { gain: gagne ? arrondi(u.rel, 2) : 0, morts_evitees: survit ? mb - mc : 0 },
      preuve: `sans ${GESTES[k]}, elle ${gagne ? `prend ${Math.round(u.rel * 100)} % de plus${quand}` : ''}${gagne && survit ? ' et ' : ''}${survit ? `meurt ${mc} fois au lieu de ${mb}` : ''} (${base.scenarios.length} scénarios appariés) : ici, cela la dessert` });
  }
  // un repère : la rive (dans le marais), le pied de la paroi (là où il y en a une), comparés à l'ancêtre au même endroit
  if (ancetre) {
    const a = ancetre.comportement;
    const repere = (cle, nom, ici, la) => {
      if (ici >= 0.15 && ici >= 1.35 * la) obs.push({ motif: 'se tient près d\'un repère', cle: 'pres:' + cle, repere: nom, mesure: { part: arrondi(ici, 3), ancetre: arrondi(la, 3) },
        preuve: `${Math.round(ici * 100)} % du temps ${nom}, contre ${Math.round(la * 100)} % pour l'ancêtre${c.vitesse < 0.75 * a.vitesse ? ` ; elle s'y déplace peu (${arrondi(c.vitesse, 2)} m/s contre ${arrondi(a.vitesse, 2)})` : ''}` });
      else if (la >= 0.12 && ici <= 0.5 * la) obs.push({ motif: 'évite un repère', cle: 'loin:' + cle, repere: nom, mesure: { part: arrondi(ici, 3), ancetre: arrondi(la, 3) },
        preuve: `${Math.round(ici * 100)} % du temps ${nom}, contre ${Math.round(la * 100)} % pour l'ancêtre` });
    };
    // (les repères de l'habitat : la rive là où son arène a de l'eau, la paroi là où elle en a une ; le lot G en a plus de cinq)
    const T = (P.TYPES || {})[h] || {};
    if (T.eau) repere('rive', 'à moins de 50 cm de la rive', c.bordEau, a.bordEau);
    if (T.paroi && c.paroi < 0.05) repere('paroi', 'au pied de la paroi', c.piedParoi, a.piedParoi);
    // porter : un objet dans sa prise, bien plus que l'ancêtre
    if (c.tient >= 0.1 && c.tient >= 2 * a.tient) obs.push({ motif: 'porte des objets', cle: 'porte', mesure: { part: arrondi(c.tient, 3), pierre: arrondi(c.tientPierre, 3), ancetre: arrondi(a.tient, 3) },
      preuve: `${Math.round(c.tient * 100)} % du temps un objet dans sa prise (${c.tientPierre >= c.tient / 2 ? 'surtout une pierre' : 'surtout une noix'}), contre ${Math.round(a.tient * 100)} % pour l'ancêtre${c.amandes ? ` ; ${c.amandes} amandes mangées` : ''}` });
  }
  // ce qu'elle doit à sa vie : naïve (l'instinct de ses gènes), et grandie sans la tradition des siens
  const vie = (cf, motif, cle, qui, sert, dessert) => {
    if (!cf) return;
    const t = apparie(base, cf, journee);
    if (t.significatif) obs.push({ motif, cle, effet: { gain: arrondi(-t.rel, 2) }, preuve: `${qui}, elle prend ${Math.round(-t.rel * 100)} % de moins : ${sert}` });
    else if (t.hausse) obs.push({ motif: motif + ' à contre-emploi', cle: 'contre-emploi:' + cle, geste: cle, effet: { gain: arrondi(t.rel, 2) }, preuve: `${qui}, elle prend ${Math.round(t.rel * 100)} % de plus : ${dessert}` });
  };
  vie(x.naif, 'apprend', 'apprendre', 'naïve (sans rien apprendre de sa vie)', 'ce qu\'elle apprend en grandissant la nourrit', 'ce qu\'elle apprend la dessert');
  vie(x.sansTradition, 'tradition', 'tradition', 'grandie sans la tradition des siens', 'ce que ses aînés ont appris lui sert', 'la tradition des siens la dessert ici');
  return obs;
}

// une épithète, d'après ce que la lignée fait et où elle vit
function epithete(caps, regime, habitat) {
  const n = new Set(caps.map(c => c.nom));
  const noix = [...n].some(x => x.startsWith('casse des noix'));
  const qui = n.has('écholocation') ? 'écholocateur' : n.has('leurre') ? 'leurreur' : noix ? 'casseur de noix' : n.has('émission utile') ? 'chanteur' : n.has('grimpe aux parois') ? 'grimpeur' : n.has('terrier') ? 'fouisseur' :
    n.has('ouïe nocturne') ? 'écouteur' : regime === 'proies' ? 'chasseur' : regime === 'insectes' ? 'insectivore' : regime === 'plantes' ? 'brouteur' : 'glaneur';
  const ou = { plaine: 'des plaines', foret: 'des forêts', falaise: 'des falaises', grotte: 'des grottes', marais: 'des marais' }[habitat] || '';
  return `${qui} ${ou}`.trim();
}

// D'OÙ VIENT une capacité : les mêmes épreuves, refaites sur la bête naïve (si elle la montre, elle est innée), puis sur la bête
// grandie sans tradition (si elle la montre, elle l'a apprise seule ; sinon, elle lui a été transmise)
function origine(h, x, D, caps) {
  if (!caps.length) return;
  if (!x.naif) { for (const c of caps) c.origine = 'innée'; return; }
  const refaire = (base, opt) => { const cf = {}; for (const k of CONTREFACTUELS) cf[k] = x.rejouer(opt, k); return { base, cf }; };
  const noms = xx => new Set(reveler(h, xx, D).map(c => c.nom));
  const inne = noms(refaire(x.naif, x.opts.naif));
  const seule = x.sansTradition ? noms(refaire(x.sansTradition, x.opts.sansTradition)) : null;
  for (const c of caps) c.origine = inne.has(c.nom) ? 'innée' : !seule || seule.has(c.nom) ? 'apprise' : 'transmise';
}

// L'ARBRE DE DÉCISION (le lot E) : la table (situation → gestes, pesée par le temps passé dans chaque situation) en huit feuilles
// au plus. Chaque coupure sépare une valeur d'un trait (le contact, l'obscurité, le danger, ce qui attire, tenir) du reste ; on
// coupe d'abord là où les gestes diffèrent le plus, et on s'arrête quand une coupure n'explique plus 1 % de leur variation.
const TRAITS = [['contact', ['sol', 'paroi', 'air', 'enfoui']], ['sombre', [true, false]], ['danger', [true, false]], ['attrait', ['aucune', 'droite', 'haut', 'gauche', 'bas']], ['tient', [true, false]]];
const NGK = K.GESTES.length;
const ARBRE = { standardiser: true, seuil: 0.01 };   // chaque geste compte autant ; mis au point sur les états du lot D, pas sur les séries jugées (resultats/lot-e.md)
function arbre(tab, feuillesMax = 8, reglage = ARBRE) {
  const S = [];
  for (let k = 0; k < K.NSITU; k++) { const o = k * (NGK + 1), c = tab[o]; if (c < 3) continue; S.push({ k, w: c, y: Array.from({ length: NGK }, (_, i) => tab[o + 1 + i] / c), d: K.decrireSituation(k) }); }
  // chaque geste compte autant, quelle que soit son ampleur (un geste rare mais décisif, bondir sur une noix, n'est pas noyé)
  const poidsG = new Array(NGK).fill(1);
  if (reglage.standardiser && S.length) { const W = S.reduce((t, x) => t + x.w, 0); for (let g = 0; g < NGK; g++) { const m = S.reduce((t, x) => t + x.w * x.y[g], 0) / W, v = S.reduce((t, x) => t + x.w * (x.y[g] - m) ** 2, 0) / W; poidsG[g] = v > 1e-9 ? 1 / v : 0; } }
  const stats = ids => { let w = 0; const m = new Array(NGK).fill(0); for (const i of ids) { w += S[i].w; for (let g = 0; g < NGK; g++) m[g] += S[i].w * S[i].y[g]; } for (let g = 0; g < NGK; g++) m[g] /= w || 1;
    let e = 0; for (const i of ids) for (let g = 0; g < NGK; g++) e += poidsG[g] * S[i].w * (S[i].y[g] - m[g]) ** 2; return { w, m, e }; };
  const racine = { ids: S.map((_, i) => i), conds: [] }; racine.st = stats(racine.ids);
  const total = racine.st.e, feuilles = [racine];
  const coupure = f => { let mieux = null;
    for (const [t, vals] of TRAITS) for (const v of vals) {
      if (f.conds.some(c => c.trait === t && (c.egal !== undefined || c.sauf === v))) continue;
      const a = f.ids.filter(i => S[i].d[t] === v), b = f.ids.filter(i => S[i].d[t] !== v);
      if (!a.length || !b.length) continue;
      const sa = stats(a), sb = stats(b), g = f.st.e - sa.e - sb.e;
      if (!mieux || g > mieux.g) mieux = { g, t, v, a, b, sa, sb };
    } return mieux; };
  while (feuilles.length < feuillesMax && total > 0) {
    let best = null, fi = -1;
    feuilles.forEach((f, i) => { const c = coupure(f); if (c && (!best || c.g > best.g)) { best = c; fi = i; } });
    if (!best || best.g < reglage.seuil * total) break;
    const f = feuilles[fi];
    feuilles.splice(fi, 1, { ids: best.a, conds: [...f.conds, { trait: best.t, egal: best.v }], st: best.sa }, { ids: best.b, conds: [...f.conds, { trait: best.t, sauf: best.v }], st: best.sb });
  }
  // l'arbre vaut pour toutes les situations, même celles que la bête n'a pas vécues : chacune tombe dans la feuille dont elle remplit
  // les conditions (les feuilles partagent l'espace des situations)
  const T = {}, dans = (d, f) => f.conds.every(c => c.egal !== undefined ? d[c.trait] === c.egal : d[c.trait] !== c.sauf);
  for (let k = 0; k < K.NSITU; k++) { const d = K.decrireSituation(k), f = feuilles.find(ff => dans(d, ff)); if (f) T[k] = f.st.m.slice(); }
  T.defaut = racine.st.m.slice();
  const restant = feuilles.reduce((e, f) => e + f.st.e, 0), wt = racine.st.w || 1;
  return { table: T, explique: total > 0 ? 1 - restant / total : 1,
    feuilles: feuilles.map(f => ({ si: decrireConditions(f.conds), part: f.st.w / wt, gestes: f.st.m, fait: decrireGestes(f.st.m) })).sort((a, b) => b.part - a.part) };
}
// les conditions d'une feuille, regroupées par trait : « ailleurs qu'à droite, ailleurs qu'à gauche » se dit « nulle part, en haut ou en bas »
const LIBELLES = { contact: { sol: 'au sol', paroi: 'sur la paroi', air: 'en l\'air', enfoui: 'enfouie' }, attrait: { aucune: 'nulle part', droite: 'à droite', haut: 'en haut', gauche: 'à gauche', bas: 'en bas' } };
function decrireConditions(conds) {
  const out = [];
  for (const [t, vals] of TRAITS) {
    const cs = conds.filter(c => c.trait === t); if (!cs.length) continue;
    const eg = cs.find(c => c.egal !== undefined), permis = eg ? [eg.egal] : vals.filter(v => !cs.some(c => c.sauf === v));
    if (permis.length === vals.length) continue;
    if (permis.length === 1) { out.push(decrireCondition({ trait: t, egal: permis[0] })); continue; }
    const l = permis.map(v => LIBELLES[t][v]), liste = l.length > 1 ? l.slice(0, -1).join(', ') + ' ou ' + l[l.length - 1] : l[0];
    out.push(t === 'attrait' ? `ce qui l'attire : ${liste}` : liste);
  }
  return out.join(', ') || 'toujours';
}
function decrireCondition(c) {
  const v = c.egal !== undefined ? c.egal : c.sauf, oui = c.egal !== undefined;
  if (c.trait === 'contact') return oui ? { sol: 'au sol', paroi: 'sur la paroi', air: 'en l\'air', enfoui: 'enfouie' }[v] : { sol: 'hors du sol', paroi: 'hors de la paroi', air: 'pas en l\'air', enfoui: 'pas enfouie' }[v];
  if (c.trait === 'sombre') return (v === oui) ? 'dans le noir' : 'à la lumière';
  if (c.trait === 'danger') return (v === oui) ? 'un danger en vue' : 'sans danger en vue';
  if (c.trait === 'tient') return (v === oui) ? 'un objet en prise' : 'sans rien tenir';
  if (c.trait === 'attrait') return oui ? (v === 'aucune' ? 'rien qui l\'attire en vue' : `ce qui l'attire ${{ droite: 'à droite', haut: 'en haut', gauche: 'à gauche', bas: 'en bas' }[v]}`) : (v === 'aucune' ? 'quelque chose qui l\'attire en vue' : `ce qui l'attire ailleurs qu'${{ droite: 'à droite', haut: 'en haut', gauche: 'à gauche', bas: 'en bas' }[v]}`);
  return '';
}
function decrireGestes(m) {
  const [gx, gy, acc, em, cr, sa] = m, f = [];
  if (gx > 0.25) f.push('va à droite'); else if (gx < -0.25) f.push('va à gauche');
  if (gy > 0.25) f.push('pousse vers le haut'); else if (gy < -0.25) f.push('pousse vers le bas');
  if (acc > 0.5) f.push('s\'accroche'); if (em > 0.3) f.push('émet'); if (cr > 0.5) f.push('creuse'); if (sa > 0.5) f.push('saisit');
  return f.length ? f.join(', ') : 'reste sur place';
}

// LES STRATÉGIES (le lot E) : les enchaînements de deux ou trois actes qui finissent là où la bête prend quelque chose bien plus
// souvent que le hasard (au moins deux fois, et cinq prises), comparés à l'ancêtre éprouvé de même
function rapportEnch(en, n, g) {
  const t = en && en['n' + n]; if (!t || !t[g]) return null;
  let A = 0, Cc = 0; for (const [a, c] of Object.values(t)) { A += a; Cc += c; }
  const [a, c] = t[g]; return { a, c, rapport: Cc && A ? (c / Cc) / (a / A) : 0 };
}
function strategies(en, enAnc) {
  if (!en) return [];
  const out = [];
  for (const n of [2, 3]) for (const g of Object.keys(en['n' + n])) {
    const r = rapportEnch(en, n, g); if (!r || r.c < 5 || r.rapport < 2) continue;
    const ra = enAnc ? rapportEnch(enAnc, n, g) : null;
    const nouvelle = enAnc ? !(ra && ra.c >= 3 && ra.rapport >= 1.5) : null;
    out.push({ cle: 'seq:' + g, actes: g, longueur: n, fois: r.a, avant_prise: r.c, rapport: arrondi(r.rapport, 2), ancetre: ra ? arrondi(ra.rapport, 2) : null, nouvelle,
      preuve: `« ${g} » finit ${r.c} fois sur ${r.a} là où elle prend quelque chose : ${arrondi(r.rapport, 1)} fois plus souvent que le hasard ; ${ra ? `chez l'ancêtre, ${arrondi(ra.rapport, 1)} fois` : 'l\'ancêtre ne l\'enchaîne pas'}` });
  }
  return out.sort((a, b) => b.rapport - a.rapport).slice(0, 6);
}

// LES ÉPREUVES HORS ÉCHANTILLON (le lot E) : chaque prétention de la fiche, éprouvée de nouveau sur d'autres scénarios du même
// habitat, avec le même critère. Les contrefactuels ne sont évalués que s'il le faut.
function repliquer(v, x, h, D, p) {
  const H = x.hors; if (!H) return null;
  const nb = p.caps.length + p.sig.filter(d => d.nouvelle).length + p.structures.filter(s => s.sert && s.nouvelle).length + p.obs.length + p.strats.filter(q => q.nouvelle).length;
  if (!nb) return { pretentions: 0, repliquees: 0, scenarios: H.graines.length };
  const base = H.ev(v.genome, { ...x.o, ...(x.options.sequences ? { actes: true } : {}) });
  const memo = {}, cf = new Proxy(memo, { get: (t, k) => typeof k === 'string' && CONTREFACTUELS.includes(k) ? (t[k] || (t[k] = H.ev(v.genome, { ...x.o, [k]: true }))) : t[k] });
  let n = 0, r = 0; const marque = (c, ok) => { c.replique = !!ok; n++; if (ok) r++; };
  // les capacités : le catalogue relu sur les scénarios neufs
  if (p.caps.length) { const noms = new Set(reveler(h, { base, cf }, D).map(c => c.nom)); for (const c of p.caps) marque(c, noms.has(c.nom)); }
  // les dépendances nouvelles
  for (const d of p.sig) if (d.nouvelle) marque(d, signature(base, { [d.cf]: cf[d.cf] }).some(e => e.cle === d.cle));
  // les structures et les tissus qui servent : le même corps contrefactuel
  const V = x.valeur;
  for (const s of p.structures) {
    if (!(s.sert && s.nouvelle)) continue;
    const a = x.anat.find(q => q.cle === s.cle); if (!a || !a.Dcorps) { s.replique = null; continue; }
    const e = H.ev(v.genome, { ...x.o, Dcorps: a.Dcorps }), t = apparie(base, e, journee), mort = survitSans(e, base);
    const gv = a.valeurs ? E.valeur(base, V.D0, V.L, V.T, V.dH) / Math.max(E.valeur(e, a.Dcorps, V.L, V.T, V.dH), 1e-9) - 1 : 0;
    marque(s, t.significatif || mort.oui || gv > 0.2);
  }
  // les comportements observés
  let naifH, sansTH, ancH;
  for (const o of p.obs) {
    let ok = false;
    if (o.motif === 'à contre-emploi') {
      const k = Object.keys(GESTES).find(q => GESTES[q] === o.geste), t = apparie(base, cf[k], journee), tn = apparie(base, cf[k], s => s.nuit);
      ok = t.hausse || tn.hausse || survitSans(base, cf[k]).oui;
    } else if (/^apprend/.test(o.motif) || /^tradition/.test(o.motif)) {
      const appr = /^apprend/.test(o.motif), opt = appr ? x.opts.naif : x.opts.sansTradition;
      if (opt) { const e = appr ? (naifH = naifH || H.ev(v.genome, opt)) : (sansTH = sansTH || H.ev(v.genome, opt)), t = apparie(base, e, journee); ok = /contre-emploi/.test(o.motif) ? t.hausse : t.significatif; }
    } else if (x.genomeAncetre && x.oAncetre) {   // un repère, porter : mesuré contre l'ancêtre, aux mêmes scénarios neufs
      ancH = ancH || H.ev(x.genomeAncetre, x.oAncetre);
      const c = base.comportement, a = ancH.comportement, part = o.cle === 'porte' ? [c.tient, a.tient] : o.cle.endsWith('rive') ? [c.bordEau, a.bordEau] : [c.piedParoi, a.piedParoi];
      ok = o.motif === 'évite un repère' ? part[1] >= 0.12 && part[0] <= 0.5 * part[1] : o.cle === 'porte' ? part[0] >= 0.1 && part[0] >= 2 * part[1] : part[0] >= 0.15 && part[0] >= 1.35 * part[1];
    }
    marque(o, ok);
  }
  // les stratégies nouvelles : le même enchaînement, avec le même critère
  for (const q of p.strats) if (q.nouvelle) { const rr = rapportEnch(base.enchainements, q.longueur, q.actes); marque(q, rr && rr.c >= 5 && rr.rapport >= 2); }
  return { pretentions: n, repliquees: r, scenarios: H.graines.length };
}

// CE QUI A CHANGÉ DEPUIS L'ANCÊTRE (le lot E) : le corps, les sens, la diète, la façon d'apprendre
function changements(G, Ga, L) {
  if (!Ga) return null;
  const a = B.anatomie(G, L), b = B.anatomie(Ga, L), out = [];
  const pousse = (trait, x, y, txt) => out.push({ trait, ancetre: arrondi(y, 3), elle: arrondi(x, 3), texte: txt });
  const kg = m => m < 1 ? `${Math.round(m * 1000)} g` : `${arrondi(m, 1)} kg`;
  if (Math.abs(Math.log(a.masse_kg / b.masse_kg)) > 0.2) pousse('masse', a.masse_kg, b.masse_kg, `sa masse : ${kg(b.masse_kg)} chez l'ancêtre, ${kg(a.masse_kg)} chez elle`);
  const ma = (a.appendices || []).length, mb = (b.appendices || []).length;
  const pl = (n, mot) => n === 0 ? `aucun ${mot}` : `${n} ${mot}${n > 1 ? 's' : ''}`;
  if (ma !== mb) pousse('membres', ma, mb, `${pl(ma, 'membre')} (l'ancêtre : ${mb})`);
  if ((a.plan || {}).segments !== (b.plan || {}).segments) pousse('segments', a.plan.segments, b.plan.segments, `${pl(a.plan.segments, 'segment')} (l'ancêtre : ${b.plan.segments})`);
  for (const [k, nom] of [['yeux', 'ses yeux'], ['oreilles', 'ses oreilles'], ['carapace', 'sa carapace'], ['isolation', 'son isolation']])
    if (Math.abs(a[k] - b[k]) >= 0.1) pousse(k, a[k], b[k], `${nom} : ${arrondi(b[k], 2)} → ${arrondi(a[k], 2)}`);
  const ra = a.force_N / a.poids_N, rb = b.force_N / b.poids_N;
  if (Math.abs(Math.log(ra / rb)) > 0.25) pousse('force', ra, rb, `sa force, rapportée à son poids : ${arrondi(rb, 1)} → ${arrondi(ra, 1)}`);
  if (Math.abs(a.emetteur.puissance - b.emetteur.puissance) >= 0.1) pousse('emission', a.emetteur.puissance, b.emetteur.puissance, `son émission : ${arrondi(b.emetteur.puissance, 2)} → ${arrondi(a.emetteur.puissance, 2)}`);
  for (const k of ['plantes', 'chair']) if (Math.abs(a.digestion[k] - b.digestion[k]) >= 0.1) pousse('digestion_' + k, a.digestion[k], b.digestion[k], `elle digère ${k === 'plantes' ? 'les plantes' : 'la chair'} à ${arrondi(a.digestion[k], 2)} (l'ancêtre : ${arrondi(b.digestion[k], 2)})`);
  for (const [k, nom] of [['apprentissage', 'son gène d\'apprentissage'], ['imitation', 'son imitation'], ['exploration', 'son exploration']])
    if (Math.abs(a.apprendre[k] - b.apprendre[k]) >= Math.max(0.05, 0.5 * b.apprendre[k])) pousse(k, a.apprendre[k], b.apprendre[k], `${nom} : ${arrondi(b.apprendre[k], 3)} → ${arrondi(a.apprendre[k], 3)}`);
  if (Math.abs((a.sexe ?? 0) - (b.sexe ?? 0)) >= 0.05) pousse('sexe', a.sexe, b.sexe, `le sexe : ${arrondi(b.sexe, 2)} → ${arrondi(a.sexe, 2)}`);
  if (a.neurones !== b.neurones) pousse('neurones', a.neurones, b.neurones, `${a.neurones} neurones (l'ancêtre : ${b.neurones})`);
  for (const [k, nom] of [['panse', 'une panse'], ['toxine', 'une toxine'], ['reserve', 'une réserve'], ['plasticite', 'un corps plastique']])
    if ((a[k] || 0) - (b[k] || 0) >= 0.05) pousse(k, a[k], b[k], `${nom} (${arrondi(a[k], 2)})`);
  return out;
}

// UNE PHRASE qui dit la bête (le lot E), d'après ce qui tient hors échantillon
function phrase(f, D) {
  const kg = m => m < 1 ? `${Math.round(m * 1000)} g` : `${arrondi(m, 1)} kg`, ok = c => c.replique !== false;
  const morceaux = [];
  // les capacités du catalogue, dites comme ce qu'elle fait
  const FAIT = { 'écholocation': 'se guide par l\'écho de ses cris', 'leurre': 'attire ses proies en émettant', 'émission utile': 'se sert de ce qu\'elle émet',
    'ouïe nocturne': 'se guide à l\'oreille dans le noir', 'terrier': 'se réfugie dans son terrier' };
  const caps = f.capacites.filter(ok).map(c => FAIT[c.nom] || c.nom); if (caps.length) morceaux.push(caps.join(', '));
  for (const d of (f.signature || []).filter(d => d.nouvelle && !d.nommee && ok(d) && (d.sens === 'sert' || d.sens === 'protège')).slice(0, 2)) morceaux.push(`dépend de ${d.geste}${d.quand === 'morts' ? ' pour survivre' : ' ' + MOMENTS[d.quand]}, ce que son ancêtre ne faisait pas`);
  for (const s of (f.structures || []).filter(s => s.sert && s.nouvelle && ok(s)).slice(0, 2)) morceaux.push(`se sert de ${s.quoi.replace(/^(sa|son|ses|la|le|les) /, m => ({ 'sa ': 'sa ', 'son ': 'son ', 'ses ': 'ses ', 'la ': 'sa ', 'le ': 'son ', 'les ': 'ses ' })[m])}`);
  for (const q of (f.strategies || []).filter(q => q.nouvelle && ok(q)).slice(0, 1)) morceaux.push(`enchaîne « ${q.actes} » avant de prendre`);
  const ap = f.apprentissage;
  if (ap && ap.part_apprise >= 0.2) morceaux.push(ap.part_transmise >= 0.2 ? 'apprend en grandissant, et tient de la tradition des siens' : 'apprend en grandissant');
  const nm = f.anatomie ? (f.anatomie.appendices || []).length : 0, sg = f.anatomie && f.anatomie.plan ? f.anatomie.plan.segments : 0;
  const plan = f.anatomie && f.anatomie.plan ? `, ${nm ? `${nm} membre${nm > 1 ? 's' : ''}` : 'sans membres'} sur ${sg} segment${sg > 1 ? 's' : ''}` : '';
  const tete = `${f.epithete.charAt(0).toUpperCase() + f.epithete.slice(1)} de ${kg(D.m)}${plan}`;
  return morceaux.length ? `${tete}. Elle ${morceaux.join(' ; elle ')}.` : `${tete}. Rien de ce qu'elle fait ne la distingue de son ancêtre qui tienne hors échantillon.`;
}

// LA FICHE d'une variante, et la compilation du monde
function ficher(M, v, x, h) {
  const D = v.D, caps = reveler(h, x, D), g0 = gain(x.base), gc = gain(x.compile), opt = x.options || OPTIONS;
  origine(h, x, D, caps);
  const obs = observer(h, x);
  const reg = v.regime || { plantes: 0, insectes: 0, proies: 0 }, tot = reg.plantes + reg.insectes + reg.proies || 1;
  const regime = { plantes: arrondi(reg.plantes / tot, 3), insectes: arrondi(reg.insectes / tot, 3), proies: arrondi(reg.proies / tot, 3) };
  const principal = Object.entries(regime).sort((a, b) => b[1] - a[1])[0][0];
  const regles = {};
  for (const [k, t] of Object.entries(x.table)) if (k !== 'defaut') regles[k] = t.map(w => arrondi(w, 2));
  const fid = { gain_cerveau: arrondi(g0, 4), gain_regles: arrondi(gc, 4), ratio: arrondi(g0 > 0 ? gc / g0 : 0, 2),
    risque_cerveau: arrondi(x.base.risque, 3), risque_regles: arrondi(x.compile.risque, 3) };
  const approximations = [];
  if (g0 > 0 && gc / g0 < 0.8) approximations.push(`les règles compilées prennent ${Math.round((1 - gc / g0) * 100)} % de moins que le cerveau (la mémoire et les nuances du réseau sont perdues)`);
  if (x.compile.risque > x.base.risque * 1.3 + 0.01) approximations.push('les règles compilées s\'exposent davantage aux prédateurs');
  // ce que chaque structure lui rapporte : la même bête sans elle (les structures absentes du plan de l'ancêtre d'abord)
  const structures = (x.anat || []).map(s => {
    if (s.moteur) return { cle: s.cle, quoi: s.quoi, nouvelle: true, tissu: s.tissu, sert: null, effet: 0, preuve: `${s.quoi} : elle sert l'hiver et dans les disettes, dans le moteur des populations ; l'arène ne l'éprouve pas` };
    const t = apparie(x.base, s.ev, journee), mort = survitSans(s.ev, x.base);
    // un tissu sert aussi s'il améliore son bilan d'énergie (sa digestion, son risque) de plus de 20 %
    const gainV = s.valeurs && s.valeurs[1] > 0 ? s.valeurs[0] / s.valeurs[1] - 1 : 0;
    return { cle: s.cle, quoi: s.quoi, nouvelle: s.nouvelle, ...(s.tissu ? { tissu: s.tissu } : {}), sert: t.significatif || mort.oui || gainV > 0.2, effet: arrondi(-t.rel, 2),
      preuve: `sans ${s.quoi}, elle prend ${t.rel < 0 ? Math.round(-t.rel * 100) + ' % de moins' : Math.round(t.rel * 100) + ' % de plus'}${mort.oui ? ', et meurt plus souvent' : ''}${s.valeurs ? `, et son bilan d'énergie vaut ${arrondi(s.valeurs[1], 3)} contre ${arrondi(s.valeurs[0], 3)}` : ''} (${x.base.scenarios.length} scénarios appariés)` }; });
  // le lot E : la signature, les stratégies, l'arbre
  const sig = opt.signatures ? lireSignature(signature(x.base, x.cf), x.cfAncetre ? signature(x.ancetre, x.cfAncetre) : null, caps, obs) : null;
  const strats = opt.sequences ? strategies(x.base.enchainements, x.ancetre ? x.ancetre.enchainements : null) : null;
  const ga = x.evArbre ? gain(x.evArbre) : null;
  const arb = x.arbre ? { feuilles: x.arbre.feuilles.map(f => ({ si: f.si, part: arrondi(f.part, 3), fait: f.fait, gestes: f.gestes.map(w => arrondi(w, 2)) })),
    explique: arrondi(x.arbre.explique, 3), fidelite: { gain_arbre: arrondi(ga, 4), ratio: arrondi(g0 > 0 ? ga / g0 : 0, 2), ratio_table: fid.ratio, risque_arbre: arrondi(x.evArbre.risque, 3) } } : null;
  // le lot E : chaque prétention, éprouvée de nouveau hors échantillon
  const replication = repliquer(v, x, h, D, { caps, sig: sig || [], structures, obs, strats: strats || [] });
  const tient = c => c.replique !== false;
  const fiche = {
    variante: v.id, lignee: v.lignee, habitat: h, anatomie: B.anatomie(v.genome, M.L), regime, regime_principal: principal,
    // (les noix cassées sont un compte par façon : la chute, la pierre, le corps ; un défaut trouvé par le contrat 1.0 les publiait NaN)
    comportement: Object.fromEntries(Object.entries(x.base.comportement).map(([k, w]) => [k, w && typeof w === 'object' ? Object.fromEntries(Object.entries(w).map(([a, b]) => [a, arrondi(b, 3)])) : arrondi(w, 3)])),
    capacites: caps, comportements: obs, epithete: epithete(caps.filter(tient), principal, h),
    ...(sig ? { signature: sig } : {}), ...(strats ? { strategies: strats } : {}), ...(arb ? { arbre: arb } : {}), ...(replication ? { replication } : {}),
    structures,
    // les âges : combien le jeune diffère de l'adulte, et ce qu'il mange (si ce n'est pas ce que mange l'adulte)
    stades: v.genome.appendices ? null : { metamorphose: B.metamorphose(v.genome), jeune: { masse_kg: arrondi(B.developper(v.genome, M.L, 0).m, 4), membres: B.developper(v.genome, M.L, 0).plan.membres },
      diete_jeune: v.dieteJeune ? Object.fromEntries(Object.entries(v.dieteJeune).map(([k, w]) => [k, arrondi(w, 3)])) : null },
    regles: { situations: 'contact(sol,paroi,air,enfoui) × sombre × danger × attrait(aucune,droite,haut,gauche,bas) × tient', gestes: K.GESTES.slice(), table: regles, defaut: x.table.defaut.map(w => arrondi(w, 2)) },
    fidelite: fid, approximations,
    // ce qu'elle doit à sa vie : ce que vaut l'adulte, la même bête naïve, et grandie sans tradition (les gains par seconde)
    apprentissage: x.naif ? { appris: arrondi(K.ampleur(x.adulte.acquis), 3), imite: !!x.adulte.imite,
      gain: { adulte: arrondi(g0, 4), naive: arrondi(gain(x.naif), 4), sans_tradition: x.sansTradition ? arrondi(gain(x.sansTradition), 4) : null },
      part_apprise: arrondi(g0 > 0 ? (g0 - gain(x.naif)) / g0 : 0, 2),
      part_transmise: x.sansTradition && g0 > 0 ? arrondi((g0 - gain(x.sansTradition)) / g0, 2) : 0 } : null,
    // le lot E : ce qui a changé depuis l'ancêtre
    changements: changements(v.genome, x.genomeAncetre, M.L)
  };
  fiche.phrase = phrase(fiche, D);
  return fiche;
}

// compiler le monde, en trois temps : les TRAVAUX (les fiches à faire : les variantes qui comptent, et tout ce qu'il faut pour les
// éprouver, sans le monde), FAIRE chaque fiche (une fonction pure : elle peut partir sur un autre cœur, parallele.js), puis
// APPLIQUER les fiches au monde (les capacités et les comportements nouveaux, les épithètes, les communautés)
function travaux(M) {
  const jobs = [];
  for (const lg of M.lignees) {
    if (lg.eteinte) continue;
    const vs = M.variantes.filter(v => !v.morte && v.lignee === lg.id), tot = vs.reduce((s, v) => s + E.total(v), 0);
    const top = vs.map(v => ({ v, n: E.total(v) })).sort((a, b) => b.n - a.n || a.v.id - b.v.id).filter((x, i) => i === 0 || x.n > 0.2 * tot).slice(0, 2);
    for (const { v, n } of top) {
      const rep = E.repartition(M, v), h = Object.entries(rep).sort((a, b) => b[1] - a[1])[0]?.[0];
      if (!h) continue;
      jobs.push({ lignee: lg.id, h, part: arrondi(n / tot, 3), effectif: Math.round(n), ancetre: M.ancetres ? M.ancetres[famille(M, lg)] : null,
        variante: { id: v.id, lignee: v.lignee, genome: v.genome, D: v.D, regime: v.regime, dieteJeune: v._espece && v._espece.jeune ? v._espece.jeune.diete : null },
        ctx: { mode: M.mode, exploration_adulte: M.regles ? M.regles.exploration_adulte ?? null : null, ...(M.regles && M.regles.peur ? { peur: true } : {}), compilateur: options(M), comm: M.communautes[h] || [],
          conditions: M.conditions ? M.conditions[h] : undefined, tradition: (M.traditions && M.traditions[lg.id + ':' + h]) || null, graines: M.scenariosCompilation(h),
          grainesHors: M.scenariosHors ? M.scenariosHors(h) : null } });
    }
  }
  return jobs;
}
function faireFiche(L, job) {
  const c = job.ctx, h = job.h;
  const Mx = { L, mode: c.mode, regles: { exploration_adulte: c.exploration_adulte, compilateur: c.compilateur, ...(c.peur ? { peur: true } : {}) }, communautes: { [h]: c.comm }, scenariosHors: c.grainesHors ? () => c.grainesHors : undefined, conditions: c.conditions ? { [h]: c.conditions } : undefined,
    traditions: c.tradition ? { [job.variante.lignee + ':' + h]: c.tradition } : {}, scenariosCompilation: () => c.graines };
  const x = eprouver(Mx, job.variante, h, job.ancetre), fiche = ficher(Mx, job.variante, x, h);
  fiche.part = job.part; fiche.effectif = job.effectif;
  return { fiche, cout: x.compte.n };
}
function appliquer(M, jobs, faites) {
  let cout = 0;
  const nouveautes = [], parLignee = new Map();
  jobs.forEach((j, k) => { if (!parLignee.has(j.lignee)) parLignee.set(j.lignee, []); parLignee.get(j.lignee).push(faites[k]); });
  for (const lg of M.lignees) {
    if (lg.eteinte) continue;
    lg.fiches = [];
    for (const { fiche, cout: c } of parLignee.get(lg.id) || []) {
      cout += c;
      const h = fiche.habitat;
      lg.fiches.push(fiche);
      for (const cap of fiche.capacites) {
        if (cap.replique === false) continue;   // le lot E : ce qui ne se réplique pas hors échantillon n'entre pas au journal
        if (!M.revelees[cap.nom]) { M.revelees[cap.nom] = M.cycle; nouveautes.push({ cycle: M.cycle, type: 'nouveauté', capacite: cap.nom, lignee: lg.id, nom: lg.nom, habitat: h, preuve: cap.preuve, premiere: true }); }
        if (!lg.capacites[cap.nom]) { lg.capacites[cap.nom] = M.cycle; if (!nouveautes.some(e => e.lignee === lg.id && e.capacite === cap.nom)) nouveautes.push({ cycle: M.cycle, type: 'nouveauté', capacite: cap.nom, lignee: lg.id, nom: lg.nom, habitat: h, preuve: cap.preuve, premiere: false }); }
      }
      // une structure nouvelle qui sert : elle entre au journal la première fois qu'une lignée la montre
      lg.structures = lg.structures || {}; M.structuresVues = M.structuresVues || {};
      for (const s of fiche.structures || []) {
        if (!s.nouvelle || !s.sert || s.replique === false || lg.structures[s.cle]) continue;
        lg.structures[s.cle] = M.cycle;
        const premiere = !M.structuresVues[s.cle]; if (premiere) M.structuresVues[s.cle] = M.cycle;
        nouveautes.push({ cycle: M.cycle, type: 'structure', cle: s.cle, quoi: s.quoi, lignee: lg.id, nom: lg.nom, habitat: h, preuve: s.preuve, premiere });
      }
      // les dépendances nouvelles que le catalogue ne nomme pas (le lot E) : au journal la première fois qu'une lignée les montre ;
      // la même dépendance nouvelle dans deux familles : une convergence
      lg.dependances = lg.dependances || {}; M.dependancesVues = M.dependancesVues || {};
      const fam = famille(M, lg);
      for (const d of fiche.signature || []) {
        if (!d.nouvelle || d.nommee || d.replique === false || !(d.sens === 'sert' || d.sens === 'protège') || lg.dependances[d.cle]) continue;
        lg.dependances[d.cle] = M.cycle;
        const vues = M.dependancesVues[d.cle] || (M.dependancesVues[d.cle] = []);
        nouveautes.push({ cycle: M.cycle, type: 'dépendance', cle: d.cle, quoi: `dépend de ${d.geste}${d.quand === 'morts' ? ' pour survivre' : ' ' + MOMENTS[d.quand]}`, lignee: lg.id, nom: lg.nom, habitat: h, preuve: d.preuve, premiere: !vues.length });
        if (fam && !vues.includes(fam)) {
          vues.push(fam);
          if (vues.length === 2) nouveautes.push({ cycle: M.cycle, type: 'convergence', cle: d.cle, quoi: `dépend de ${d.geste}${d.quand === 'morts' ? ' pour survivre' : ' ' + MOMENTS[d.quand]}`, familles: vues.slice(), lignee: lg.id, nom: lg.nom, habitat: h,
            preuve: `deux familles (${vues.join(' et ')}) en sont venues à la même dépendance, que leurs ancêtres n'avaient pas ; ici : ${d.preuve}` });
        }
      }
      // les stratégies nouvelles qui se répliquent (le lot E)
      lg.strategies = lg.strategies || {}; M.strategiesVues = M.strategiesVues || {};
      for (const q of fiche.strategies || []) {
        if (!q.nouvelle || q.replique === false || lg.strategies[q.cle]) continue;
        lg.strategies[q.cle] = M.cycle;
        const premiere = !M.strategiesVues[q.cle]; if (premiere) M.strategiesVues[q.cle] = M.cycle;
        nouveautes.push({ cycle: M.cycle, type: 'stratégie', cle: q.cle, quoi: q.actes, lignee: lg.id, nom: lg.nom, habitat: h, preuve: q.preuve, premiere });
      }
      // les comportements observés : chacun entre au journal la première fois qu'une lignée le montre
      lg.comportements = lg.comportements || {}; M.observes = M.observes || {};
      for (const o of fiche.comportements) {
        if (o.replique === false || lg.comportements[o.cle]) continue;
        lg.comportements[o.cle] = M.cycle;
        const premiere = !M.observes[o.cle]; if (premiere) M.observes[o.cle] = M.cycle;
        nouveautes.push({ cycle: M.cycle, type: 'comportement', motif: o.motif, cle: o.cle, lignee: lg.id, nom: lg.nom, habitat: h, preuve: o.preuve, premiere });
      }
    }
    if (lg.fiches.length) lg.epithete = lg.fiches[0].epithete;
  }
  M.communautes = communautes(M);
  for (const h of Object.keys(M.communautes)) {
    // l'époque d'un habitat change quand ce qu'on y croise change vraiment (des tailles, des chasseurs, des bêtes qui grimpent ou
    // s'enfouissent), pas à chaque nouveau représentant
    const e = empreinte(M.communautes[h].map(d => [Math.round(Math.log10(d.masse) * 4), d.chair >= 0.55, d.grimpe, d.creuse]).sort());
    if (M.empreintesCommunautes[h] !== e) { M.empreintesCommunautes[h] = e; M.epoques[h] = (M.epoques[h] || 0) + 1; }
  }
  return { cout, nouveautes };
}
function compiler(M) { const jobs = travaux(M); return appliquer(M, jobs, jobs.map(j => faireFiche(M.L, j))); }

// la famille d'une lignée : l'ancêtre dont elle descend (en remontant ses parents)
function famille(M, lg) { let l = lg; while (l && l.parent) l = M.lignees.find(x => x.id === l.parent); return l ? l.ancetre : null; }
// (la 1.4, le lot I) la lignée de la v1 dont elle descend (sa fondatrice) : son identifiant, son nom, et son plan de corps dans la v1, pour
// que Lisière la dessine comme avant (les données de la v1, donnees/v1-lignees.json, en ligne de commande ; sinon le numéro et le nom)
let DONNEES_V1 = null;
function v1De(M, lg) {
  let l = lg; while (l && l.parent) l = M.lignees.find(x => x.id === l.parent);
  if (!l || l.v1 == null) return null;
  if (DONNEES_V1 === null) { try { DONNEES_V1 = N ? new Map(require('./v1.js').charger().lignees.map(x => [x.id, x])) : new Map(); } catch (e) { DONNEES_V1 = new Map(); } }
  const x = DONNEES_V1.get(l.v1);
  return { id: l.v1, nom: l.nom, ...(x && x.plan && x.plan.corps ? { corps: x.plan.corps } : {}) };
}

// L'INSTANTANÉ : le contrat que publient les cycles. Pas de réseau de neurones dedans : des fiches et des règles.
// (la 1.5, le lot J) la mémoire des joueurs d'une lignée : ses troupeaux, tels que les a mesurés la dernière compilation (monde.js,
// memoire.js) ; null là où personne n'est venu
function memoireDe(M, lg) {
  if (!M.memoire || !M.memoire.troupeaux) return null;
  const T = M.memoire.troupeaux.filter(t => t.lignee === lg.id);
  return T.length ? T.map(t => ({ zone: t.zone, habitat: t.habitat, cycle: M.memoire.cycle, exposition: t.exposition, mefiance: t.mefiance, habituation: t.habituation, attrait: t.attrait,
    traque: t.traque, neophobie: t.neophobie, agressivite: t.agressivite, attitude: t.attitude, epreuves: t.epreuves, jeune: t.jeune ? { mefiance: t.jeune.mefiance } : null })) : null;
}
function instantane(M) {
  const Z = M.carte.zones;
  const lignees = M.lignees.filter(l => !l.eteinte).map(lg => {
    const vs = M.variantes.filter(v => !v.morte && v.lignee === lg.id), tot = vs.reduce((s, v) => s + E.total(v), 0);
    const hab = {}; let bio = 0;
    for (const v of vs) { bio += E.total(v) * v.D.m; for (const [h, n] of Object.entries(E.repartition(M, v))) hab[h] = (hab[h] || 0) + n / tot; }
    return { id: lg.id, nom: lg.nom, epithete: lg.epithete, famille: famille(M, lg), v1: v1De(M, lg), parent: lg.parent, ne: lg.ne, effectif: Math.round(tot), biomasse_kg: Math.round(bio),
      habitats: Object.fromEntries(Object.entries(hab).map(([h, p]) => [h, arrondi(p, 3)])),
      zones: Z.map(z => Math.round(vs.reduce((s, v) => s + v.N[z.id], 0))),
      // (la 1.3) ses bêtes dans les eaux : l'eau douce de chaque zone, chaque zone de mer
      ...(M.lieux ? { eaux: { douces: Z.map(z => Math.round(vs.reduce((s, v) => s + v.N[Z.length + z.id], 0))), mers: (M.carte.mers || []).map(m => Math.round(vs.reduce((s, v) => s + v.N[2 * Z.length + m.id], 0))) } } : {}),
      variantes: vs.map(v => ({ id: v.id, part: arrondi(E.total(v) / tot, 3) })), capacites: { ...lg.capacites }, comportements: { ...(lg.comportements || {}) }, structures: { ...(lg.structures || {}) }, dependances: { ...(lg.dependances || {}) }, strategies: { ...(lg.strategies || {}) }, fiches: lg.fiches || [],
      memoire: memoireDe(M, lg) };
  });
  return {
    contrat: CONTRAT, cycle: M.cycle, graine: M.graine, mode: M.mode, lois: M.L,
    carte: { larg: M.carte.larg, haut: M.carte.haut, mois: (M.carte.cycle - 1 + 120) % 12, mer: M.carte.mer || [],
      zones: Z.map(z => { const l = M.pop ? M.pop.lieux[z.id] : null;
        return { ...P.decrire(M.L, z), plantes_t: arrondi(M.plantes[z.id], 1), pousses_t: arrondi(M.pousses[z.id], 1), insectes_t: arrondi(M.insectes[z.id], 2),
          // le lot D : la défense des plantes et la part de leur pousse broutée ; l'azote du sol (kg par km²) et ce qu'il fait à la pousse
          ...(l && l.def ? { defense: arrondi(l.def.d, 3), broutee: arrondi(l.def.broute, 4) } : {}),
          ...(l && l.sol ? { azote_kg_km2: arrondi(l.sol.N / M.L.zone_km ** 2, 1), pousse_sol: arrondi(l.sol.facteur ?? 1, 3) } : {}) }; }),
      bilans: M.carte.bilans ? { ecart: M.carte.bilans.ecart, pire_ecart: M.carte.cumul } : null,
      // (la 1.3) les zones de mer, et l'eau douce de chaque zone
      ...(M.carte.mers ? { mers: M.carte.mers.map(m => ({ id: m.id, x: m.x, y: m.y, habitat: m.habitat, temperature: arrondi(m.T, 1), temperature_annuelle: arrondi(m.annuel.T, 1),
        glace: arrondi(P.couvertGlace(M.L, m), 3), profondeur_m: m.profondeur })) } : {}),
      ...(M.lieux ? { eaux: M.lieux.filter(x => x.eau === 'douce').map(x => ({ zone: x.hote, habitat: x.habitat, surface_km2: Math.round(x.surface_km2) })) } : {}) },
    conditions: M.conditions,
    lignees, eteintes: M.lignees.filter(l => l.eteinte).map(l => ({ id: l.id, nom: l.nom, epithete: l.epithete, famille: famille(M, l), ne: l.ne, eteinte: l.eteinte, parent: l.parent, capacites: { ...l.capacites } })),
    revelees: { ...M.revelees },
    ...(M.flore ? { herbier: herbier(M) } : {})
  };
}

// L'HERBIER (la 1.2, le lot H) : les plantes du monde. Leurs lignées vivantes (la forme de la v1 dont elles descendent, pour qu'un jeu
// les dessine ; leur port, leur hauteur, leur feuillage, ce qu'elles donnent, leurs caractères, leur défense) ; dans chaque zone, ses
// plantes, leur place et leur stade de ce mois ; dans chaque habitat, celles qui y pèsent le plus ; ce que l'évolution et le feu ont fait
function herbier(M) {
  const Fl = M.flore, Z = M.carte.zones, mois = (M.carte.cycle - 1 + 120) % 12;
  // le stade d'une plante ce mois-ci (l'hémisphère nord) : elle dort sous la neige et au froid (si son feuillage tombe) ; au printemps
  // elle fleurit, l'été elle fait ses feuilles, l'automne ses fruits ou ses graines
  const stade = (lg, z) => {
    if (z.neige > 20 || (z.T < 3 && lg.caduc >= 0.5)) return 'dormance';
    if (mois >= 2 && mois <= 4) return (lg.rend.nectar || 0) > 0 ? 'fleurs' : 'feuilles';
    if (mois >= 8 && mois <= 10) return (lg.rend.fruits || 0) > 0 ? 'fruits' : (lg.rend.graines || 0) > 0 ? 'graines' : 'feuilles';
    if (mois >= 5 && mois <= 7) return 'feuilles';
    return lg.caduc >= 0.5 ? 'dormance' : 'feuilles';
  };
  const vivantes = FL.vivantes(Fl);
  const parH = {};
  const zones = Z.map(z => (Fl.zones[z.id] || []).slice().sort((a, b) => b.b - a.b || a.l - b.l).map(p => {
    const lg = FL.lignee(Fl, p.l), x = parH[z.habitat] || (parH[z.habitat] = { n: 0, p: {} });
    x.p[p.l] = (x.p[p.l] || 0) + p.b;
    return { lignee: p.l, place: arrondi(p.b, 3), stade: stade(lg, z) };
  }));
  for (const z of Z) (parH[z.habitat] || (parH[z.habitat] = { n: 0, p: {} })).n++;
  if (Fl.eaux && M.lieux) for (const x of M.lieux) if (x.eau) {
    const h = parH[x.habitat] || (parH[x.habitat] = { n: 0, p: {} }); h.n++;
    for (const q of Fl.zones[x.id] || []) h.p[q.l] = (h.p[q.l] || 0) + q.b;
  }
  return {
    lignees: vivantes.map(lg => ({ id: lg.id, nom: lg.nom, forme: lg.forme, port: lg.port, hauteur_m: arrondi(lg.h, 3), caduc: arrondi(lg.caduc, 2),
      rendement: Object.fromEntries(Object.entries(lg.rend).filter(([, v]) => v > 0).map(([k, v]) => [k, arrondi(v, 3)])), caracteres: lg.car.slice(), defense: arrondi(lg.def || 0, 3),
      parent: lg.parent, ne: lg.ne })),
    zones,
    habitats: Object.fromEntries(Object.entries(parH).map(([h, x]) => [h, Object.entries(x.p).map(([l, b]) => ({ lignee: +l, place: arrondi(b / x.n, 3) })).sort((a, b) => b.place - a.place || a.lignee - b.lignee).slice(0, 16)])),
    eteintes: Fl.lignees.filter(lg => lg.eteinte).length,
    compte: { separations: (Fl.compte || {}).separation || 0, extinctions: (Fl.compte || {}).extinction || 0, feux: Fl.feux || 0 },
    brulees: Z.map(z => Fl.brule ? Fl.brule[z.id] : null),
    // (la 1.3) les plantes des eaux : l'eau douce de chaque zone, chaque zone de mer
    ...(Fl.eaux && M.lieux ? { eaux: {
      douces: Z.map(z => (Fl.zones[Z.length + z.id] || []).slice().sort((a, b) => b.b - a.b || a.l - b.l).map(p => ({ lignee: p.l, place: arrondi(p.b, 3) }))),
      mers: (M.carte.mers || []).map(m => (Fl.zones[2 * Z.length + m.id] || []).slice().sort((a, b) => b.b - a.b || a.l - b.l).map(p => ({ lignee: p.l, place: arrondi(p.b, 3) }))) } } : {})
  };
}

const API = { CONTRAT, CONTREFACTUELS, ARBRE, oublier: () => memoAncetres.clear(), phrase, arbre, signature, lireSignature, strategies, repliquer, famille, descripteur, communautes, eprouver, reveler, observer, ficher, travaux, faireFiche, appliquer, compiler, instantane, herbier };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Compilateur = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
