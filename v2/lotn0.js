// Orvane V2, prototype — N0 : POURQUOI LES CHASSEURS MEURENT (lotn0.js ; le lot N, REMPLACER-LA-V1.md)
// Une mesure, qui ne change pas le monde. Sur un monde gardé (un état .v2), pour chaque lignée qui chasse (son génome : moins d'un tiers
// végétal, comme loti.js) :
//  - ce qu'elle prend dans l'arène de son habitat principal (les taux de ses évaluations : plantes, insectes, proies par seconde) ;
//  - ce que cela lui donne dans le monde (sa capacité de viande par semaine, sa diète, ce qu'elle a mangé : la chair, les plantes) ;
//  - ses naissances et ses morts du dernier cycle (la faim, l'âge) ;
//  - ce que l'arène lui fait rencontrer : dans sa communauté (les M.regles.communaute plus lourdes de l'habitat), combien de lignées
//    sont des proies à sa mesure (de 0,02 à 0,7 fois sa masse), et combien il y en aurait parmi toutes celles de l'habitat.
// Et, avec --essais, la même bête éprouvée de nouveau dans son habitat avec trois communautés : les 6 plus lourdes, les 40 plus lourdes,
// toutes (l'arène y tire déjà proies et chasseurs à la mesure de la bête, pesés par leur biomasse) ; et les fondatrices carnivores de la
// v1, vivantes ou non.
//   node v2/lotn0.js --etat monde.v2 [--essais 20] [--sortie n0.json]
'use strict';
const fs = require('fs');
const Rp = require('./reprise.js'), Li = require('./loti.js'), E = require('./ecologie.js'), K = require('./cognition.js'), X = require('./compilateur.js'), W = require('./monde.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const ETAT = arg('--etat'), ESSAIS = +arg('--essais', 0), SORTIE = arg('--sortie'), CYCLES = +arg('--cycles', 1);
const GENESE = a.includes('--genese') ? +arg('--genese', 1) : null;   // --genese 1 : le monde du lot J de cette graine, à sa naissance
if (!ETAT && GENESE == null) { console.error('il faut --etat <monde gardé> ou --genese <graine>'); process.exit(2); }
const M = GENESE != null ? W.creerMonde({ graine: GENESE, mode: 'complet', regles: { budget: 120, ...W.LOT_J } }) : Rp.reprendre(fs.readFileSync(ETAT, 'utf8'));
// (un cycle d'abord, pour que le moteur des populations mesure ce que chacun a demandé et reçu : populations.js, mesures.demande)
// (sur CYCLES cycles, les mesures de chaque cycle s'ajoutent, variante par variante : une année en compte douze, et toutes ses saisons)
const ACC = new Map(), champs = { demande: ['viande', 'recue', 'insectes', 'recueI', 'besoin', 'recu'], naiss: ['adultes', 'favorable', 'energie', 'place', 'territoire'] };
for (let i = 0; i < CYCLES; i++) {
  W.cycle(M);
  const me = M.pop.mesures;
  (M.pop.especes || []).forEach((e, s) => {
    if (!e || !e.variante) return;
    const x = ACC.get(e.variante.id) || { demande: {}, naiss: {}, faim: 0, age: 0, nes: 0 };
    for (const [g, ks] of Object.entries(champs)) if (me[g]) for (const k of ks) x[g][k] = (x[g][k] || 0) + me[g][k][s];
    x.faim += me.morts.faim[s]; x.age += me.morts.age[s]; x.nes += me.naissancesTot[s];
    ACC.set(e.variante.id, x);
  });
}
const r2 = x => x == null ? null : +(+x).toFixed(2), r3 = x => x == null ? null : +(+x).toFixed(3);
const mangeable = (p, c) => p < 0.7 * c && p > 0.02 * c;

// les fondatrices carnivores de la v1 (leur génome de départ : moins d'un tiers végétal), et ce qu'il en reste
const par = new Map(M.lignees.map(l => [l.id, l])), fond = lg => { let l = lg; while (l && l.parent) l = par.get(l.parent); return l; };
const vivantes = Li.lignees(M);
const fondatrices = M.lignees.filter(l => !l.parent && l.v1 != null);
const carnF = fondatrices.filter(l => M.ancetres && M.ancetres[l.nom] && (M.ancetres[l.nom].vegetal ?? 1) < 0.33);
const viventDe = new Map(); for (const x of vivantes) { const f = fond(par.get(x.id)); if (f) viventDe.set(f.id, (viventDe.get(f.id) || 0) + 1); }
const fondatricesCarn = { total: carnF.length, avecDescendance: carnF.filter(l => viventDe.get(l.id)).length };

// les lignées qui chassent, vivantes
const lieux = E.lieuxDe(M);
const sMesure = new Map((M.pop && M.pop.especes || []).map((e, s) => [e && e.variante && e.variante.id, s]));
const mes = (M.pop && M.pop.mesures) || {};
const commTous = (() => { const k0 = M.regles.communaute; M.regles.communaute = 1e9; const c = X.communautes(M); M.regles.communaute = k0; return c; })();
const commDe = k => { const k0 = M.regles.communaute; M.regles.communaute = k; const c = X.communautes(M); M.regles.communaute = k0; return c; };
const parts = o => { const t = Object.values(o || {}).reduce((s, x) => s + x, 0); return t > 0 ? Object.fromEntries(Object.entries(o).map(([k, x]) => [k, r2(x / t)])) : {}; };
const chasseurs = [];
for (const x of vivantes.filter(x => x.regime === 'chasseur')) {
  const vs = M.variantes.filter(v => !v.morte && v.lignee === x.id), v = vs.sort((p, q) => q.N.reduce((s, n) => s + n, 0) - p.N.reduce((s, n) => s + n, 0))[0];
  const rep = E.repartition(M, v), h = Object.entries(rep).sort((p, q) => q[1] - p[1])[0][0];
  const ev = v.evals[h], t = ev ? ev.taux : {};
  const z = v.N.map((n, i) => [n, i]).sort((p, q) => q[0] - p[0])[0][1];
  const s = sMesure.get(v.id), A = ACC.get(v.id);
  const C = M.communautes[h] || [], T = commTous[h] || [];
  const proiesC = C.filter(d => mangeable(d.masse, v.D.m)), proiesT = T.filter(d => mangeable(d.masse, v.D.m));
  const poids = L => L.reduce((s, d) => s + d.poids, 0);
  chasseurs.push({
    id: x.id, nom: x.nom.split(' ')[0], fondatrice: x.fondatrice, v1: x.v1, tot: Math.round(x.tot), masse_kg: r3(v.D.m), vmax: r2(v.D.vmax), veg: r2(x.veg), habitat: h,
    arene: ev ? { proie: r3(t.proie), insecte: r3(t.insecte), plante: r3(t.plante), risque: r3(ev.risque) } : null,
    monde: {  diete: parts(v._espece && v._espece.diete), mange: parts(v.mange), regime: parts(v.regime) },
    repas: A ? { part_chair: r2(A.demande.recue / Math.max(1e-9, A.demande.viande)), part_insectes: r2(A.demande.recueI / Math.max(1e-9, A.demande.insectes)), rassasie: r2(A.demande.recu / Math.max(1e-9, A.demande.besoin)) } : null,
    naissances: A && A.naiss.adultes > 0 ? { saison: r2(A.naiss.favorable / A.naiss.adultes), energie: r2(A.naiss.energie / Math.max(1e-9, A.naiss.favorable)), place: r2(A.naiss.place / Math.max(1e-9, A.naiss.favorable)), territoire: r2(A.naiss.territoire / Math.max(1e-9, A.naiss.favorable)), nes: r2(A.nes), faim: r2(A.faim), age: r2(A.age) } : null,
    bilan: v.bilan ? { nes: r2(v.bilan.nes), morts: r2(v.bilan.morts), faim: s != null && mes.morts && mes.morts.faim ? r2(mes.morts.faim[s]) : null, age: s != null && mes.morts && mes.morts.age ? r2(mes.morts.age[s]) : null } : null,
    rencontres: { communaute: C.length, proies: proiesC.length, part_proies: r2(poids(proiesC) / Math.max(1e-9, poids(C))), toutes: T.length, proies_toutes: proiesT.length, part_proies_toutes: r2(poids(proiesT) / Math.max(1e-9, poids(T))) }
  });
}
chasseurs.sort((p, q) => q.tot - p.tot);

// les essais : la même bête, dans son habitat principal, avec trois communautés
let essais = null;
if (ESSAIS > 0) {
  const C6 = commDe(6), C40 = commDe(40);
  essais = chasseurs.slice(0, ESSAIS).map(c => {
    const v = M.variantes.filter(v => !v.morte && v.lignee === c.id).sort((p, q) => q.N.reduce((s, n) => s + n, 0) - p.N.reduce((s, n) => s + n, 0))[0], h = c.habitat;
    const opt = { ...W.optionsEpreuve(M, v.lignee, h), mesurerJeune: true }, gr = M.scenarios(h);
    const un = comm => { const ev = K.evaluer(v.genome, h, M.L, comm || [], gr, opt); return { proie: r3(ev.taux.proie), insecte: r3(ev.taux.insecte), plante: r3(ev.taux.plante), risque: r3(ev.risque) }; };
    return { id: c.id, nom: c.nom, habitat: h, masse_kg: c.masse_kg, six: un(C6[h]), quarante: un(C40[h]), toutes: un(commTous[h]) };
  });
}

const res = { etat: ETAT, cycle: M.cycle, graine: M.graine, lignees: vivantes.length, chasseurs: chasseurs.length, fondatricesCarn, liste: chasseurs, essais };
console.log(JSON.stringify({ cycle: res.cycle, lignees: res.lignees, chasseurs: res.chasseurs, fondatricesCarn }));
for (const c of chasseurs) console.log(`${c.nom} (${c.id}) ${c.masse_kg} kg, ${c.tot} bêtes, ${c.habitat} : arène proie ${c.arene && c.arene.proie} insecte ${c.arene && c.arene.insecte} plante ${c.arene && c.arene.plante} · diète ${JSON.stringify(c.monde.diete)} · mangé ${JSON.stringify(c.monde.mange)} · chair reçue/demandée ${c.repas && c.repas.part_chair} · insectes ${c.repas && c.repas.part_insectes} · rassasiée ${c.repas && c.repas.rassasie} · naissances ${JSON.stringify(c.naissances)} · nés ${c.bilan && c.bilan.nes} morts ${c.bilan && c.bilan.morts} (faim ${c.bilan && c.bilan.faim}) · proies à sa mesure ${c.rencontres.proies}/${c.rencontres.communaute} (${c.rencontres.part_proies}) ; parmi toutes ${c.rencontres.proies_toutes}/${c.rencontres.toutes} (${c.rencontres.part_proies_toutes})`);
if (essais) for (const e of essais) console.log(`essai ${e.nom} ${e.masse_kg} kg ${e.habitat} : proie 6 → ${e.six.proie}, 40 → ${e.quarante.proie}, toutes → ${e.toutes.proie} ; risque ${e.six.risque} · ${e.quarante.risque} · ${e.toutes.risque}`);
if (SORTIE) fs.writeFileSync(SORTIE, JSON.stringify(res, null, 1) + '\n');
