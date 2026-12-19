// Orvane V2, prototype — CHERCHER CE QUE LE COMPILATEUR NE NOMME PAS (explorer.js)
//   node v2/explorer.js --etat resultats/graine-1.etat.json [--scenarios 12] [--sortie x.json] [--notes x.md]
//   node v2/explorer.js --graine 4 --cycles 1000 [--notes x.md]      (fait d'abord tourner le monde)
// Le compilateur nomme ce qu'il sait reconnaître (la paroi, l'écho, le leurre, le terrier, l'ouïe) et signale quelques comportements
// sans nom (à contre-emploi, près d'un repère). L'explorateur va plus loin, sur chaque lignée vivante, contre son ancêtre, dans le
// même habitat et sur les mêmes scénarios (neufs, appariés) :
//  - la batterie du compilateur : muette, sourde, aveugle, sans accroche, sans creuser, sans bondir ;
//  - la MÉMOIRE : coupée (ses trois entrées à zéro), puis FIGÉE à sa moyenne. Si la couper nuit mais la figer non, la bête dépend
//    de l'état de son réseau, pas d'un souvenir ; si la figer nuit aussi, elle se sert vraiment de ce qu'elle vient de vivre ;
//  - ses TRAJECTOIRES : demi-tours, rive, pied de la paroi, bonds, émission continue ou par salves ;
//  - QUAND elle émet (le jour, la nuit, devant un danger, quand quelque chose est perçu) ;
//  - les situations où ses gestes diffèrent le plus de ceux de l'ancêtre (ses règles, comparées aux siennes) ;
//  - ce qu'elle vaut (l'énergie qu'elle tire sur ce dont elle a besoin), comparé à l'ancêtre : un comportement nouveau n'est pas
//    forcément une adaptation.
// Il n'en tire que des motifs mesurés, chacun avec sa preuve ; le reste est dans le JSON. Rien ici ne change le monde.
'use strict';
const fs = require('fs');
const C = require('./commun.js'), P = require('./physique.js'), B = require('./biologie.js'), K = require('./cognition.js');
const E = require('./ecologie.js'), X = require('./compilateur.js'), W = require('./monde.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const NS = +arg('--scenarios', 12);
const pc = x => `${x >= 0 ? '+' : ''}${Math.round(x * 100)} %`, r2 = x => +(+x).toFixed(2);

// l'état à explorer : un fichier --etat de lancer.js, ou un monde qu'on fait tourner ici
function charger() {
  if (arg('--etat', null)) return JSON.parse(fs.readFileSync(arg('--etat'), 'utf8'));
  const graine = +arg('--graine', 1), cycles = +arg('--cycles', 1000);
  const M = W.creerMonde({ graine });
  for (let i = 1; i <= cycles; i++) { W.cycle(M, { compiler: i === cycles }); if (i % 100 === 0) console.error(`cycle ${i}`); }
  return { graine, cycle: M.cycle, empreinte: W.empreinteMonde(M), lois: M.L, ancetres: M.ancetres, communautes: M.communautes, conditions: M.conditions,
    lignees: M.lignees.filter(l => !l.eteinte).map(lg => {
      const vs = M.variantes.filter(v => !v.morte && v.lignee === lg.id).sort((x, y) => E.total(y) - E.total(x) || x.id - y.id), v = vs[0];
      const h = Object.entries(E.repartition(M, v)).sort((x, y) => y[1] - x[1])[0][0];
      return { id: lg.id, nom: lg.nom, epithete: lg.epithete, famille: X.famille(M, lg), habitat: h, ne: lg.ne, effectif: Math.round(vs.reduce((t, w) => t + E.total(w), 0)),
        genome: v.genome, capacites: lg.capacites, comportements: lg.comportements || {}, tradition: M.traditions[lg.id + ':' + h] || null };
    }), mode: M.mode };
}

// le même test apparié que le compilateur, dans les deux sens
function apparie(base, cf, f) {
  const x = base.scenarios.map(f), y = cf.scenarios.map(f), n = x.length, d = x.map((v, i) => y[i] - v), m = d.reduce((s, v) => s + v, 0) / n;
  const se = Math.sqrt(d.reduce((s, v) => s + (v - m) ** 2, 0) / Math.max(1, n - 1)) / Math.sqrt(n), ref = x.reduce((s, v) => s + v, 0) / n;
  return { rel: ref > 0 ? m / ref : 0, baisse: ref > 0 && m < -2 * se && m < -0.2 * ref, hausse: ref > 0 && m > 2 * se && m > 0.2 * ref };
}
const journee = s => (s.jour + s.nuit) / 2;

function explorer(S) {
  const L = P.lois(S.lois || {});
  const Mx = { L, mode: S.mode, communautes: S.communautes, conditions: S.conditions, traditions: {}, scenariosCompilation: h => Array.from({ length: NS }, (_, k) => C.graineDe('explorer', h, k)) };
  for (const lg of S.lignees) if (lg.tradition) Mx.traditions[lg.id + ':' + lg.habitat] = lg.tradition;
  const sortie = [];
  for (const lg of S.lignees) {
    const h = lg.habitat, anc = S.ancetres[lg.famille], comm = S.communautes[h] || [], sc = Mx.scenariosCompilation(h), conditions = S.conditions ? S.conditions[h] : undefined;
    const env = B.milieu(conditions ? conditions.temperature : null);   // le corps grandit dans le milieu de la bête (le lot D)
    const x = X.eprouver(Mx, { genome: lg.genome, lignee: lg.id }, h, anc), D = B.developper(lg.genome, L, 1, { env }), Da = B.developper(anc, L, 1, { env });
    const caps = X.reveler(h, x, D), obs = X.observer(h, x);
    const base = x.base, c = base.comportement, ca = x.ancetre.comportement;
    // la mémoire, coupée puis figée à sa moyenne
    const adulte = x.adulte ? { poids: x.adulte.poids } : {};
    const coupee = K.evaluer(lg.genome, h, L, comm, sc, { ...adulte, memoire: [0, 0, 0], conditions }), figee = K.evaluer(lg.genome, h, L, comm, sc, { ...adulte, memoire: base.memoire, conditions });
    const mc = { j: apparie(base, coupee, s => s.jour), n: apparie(base, coupee, s => s.nuit) }, mf = { j: apparie(base, figee, s => s.jour), n: apparie(base, figee, s => s.nuit) };
    // quand elle émet : par la lumière, le danger et ce qu'elle perçoit (d'après ses règles)
    const ctx = {}, T = base.table, NG1 = K.GESTES.length + 1, ig = K.GESTES.map((_, i) => i + 1);
    for (let k = 0; k < K.NSITU; k++) {
      const n = T[k * NG1]; if (!n) continue;
      const s = K.decrireSituation(k), cles = [s.sombre ? 'la nuit' : 'le jour', s.danger ? 'quand un danger est en vue' : null, s.attrait === 'aucune' ? 'quand rien n\'est en vue' : 'quand quelque chose est en vue'].filter(Boolean);
      for (const cle of cles) { ctx[cle] = ctx[cle] || [0, 0]; ctx[cle][0] += n; ctx[cle][1] += T[k * NG1 + 4]; }
    }
    const emission = Object.fromEntries(Object.entries(ctx).filter(([, [n]]) => n >= 100).map(([k, [n, e]]) => [k, r2(e / n)]));
    // ses règles contre celles de l'ancêtre, situation par situation
    const ta = K.evaluer(anc, h, L, comm, sc, { noter: true, conditions }).table, ecarts = [];
    for (let k = 0; k < K.NSITU; k++) {
      const na = ta[k * NG1], nb = T[k * NG1]; if (na < 30 || nb < 30) continue;
      const ga = ig.map(i => ta[k * NG1 + i] / na), gb = ig.map(i => T[k * NG1 + i] / nb);
      ecarts.push({ situation: K.decrireSituation(k), ecart: r2(ga.reduce((t, v, i) => t + Math.abs(v - gb[i]), 0)), ancetre: ga.map(r2), elle: gb.map(r2), n: nb, k });
    }
    ecarts.sort((p, q) => q.ecart - p.ecart);
    const Tc = conditions ? conditions.temperature : null;
    const valeur = { elle: r2(E.valeur(base, D, L, Tc)), ancetre: r2(E.valeur(x.ancetre, Da, L, Tc)) };
    // LES MOTIFS de l'explorateur (au-delà de ceux du compilateur)
    const motifs = [];
    if (c.demiTours >= 15 && c.demiTours >= 2 * ca.demiTours) motifs.push({ motif: 'va-et-vient', preuve: `${Math.round(c.demiTours)} demi-tours par minute, contre ${Math.round(ca.demiTours)} pour l'ancêtre` });
    const vals = Object.values(emission);
    if (vals.length && Math.max(...vals) >= 0.08) {
      const [kmax, vmax] = Object.entries(emission).sort((p, q) => q[1] - p[1])[0], [kmin, vmin] = Object.entries(emission).sort((p, q) => p[1] - q[1])[0];
      if (vmax >= 3 * Math.max(vmin, 0.01)) motifs.push({ motif: 'émission selon le contexte', preuve: `elle émet surtout ${kmax} (${vmax}), ${vmin < 0.05 ? 'presque pas' : 'beaucoup moins'} ${kmin} (${vmin})` });
    }
    if (c.emission >= 0.03 && c.emission <= 0.6 && c.salves >= 4) motifs.push({ motif: 'émission par salves', preuve: `${Math.round(c.salves)} salves par minute, ${Math.round(c.emission * 100)} % du temps` });
    const kn = ((0 * 2 + 1) * 2 + 0) * 5 + 0, en = ecarts.find(e => e.k === kn);   // au sol, la nuit, sans danger, rien en vue
    if (en && Math.abs(en.elle[0]) >= 0.4 && Math.abs(en.ancetre[0]) < 0.2) motifs.push({ motif: 'prospecte dans le noir', preuve: `au sol, la nuit, rien en vue : l'ancêtre reste (force ${en.ancetre[0]}), elle avance (${en.elle[0]})` });
    if (en && Math.abs(en.elle[0]) < 0.15 && Math.abs(en.ancetre[0]) >= 0.4) motifs.push({ motif: 'attend dans le noir', preuve: `au sol, la nuit, rien en vue : l'ancêtre avance (force ${en.ancetre[0]}), elle reste (${en.elle[0]})` });
    if ((mc.j.baisse || mc.n.baisse) && (mf.j.baisse || mf.n.baisse)) motifs.push({ motif: 'se sert de sa mémoire', preuve: `sa mémoire coupée : ${pc(mc.j.rel)} le jour, ${pc(mc.n.rel)} la nuit ; figée à sa moyenne : ${pc(mf.j.rel)}, ${pc(mf.n.rel)} : ce qu'elle vient de vivre compte` });
    else if (mc.j.baisse || mc.n.baisse) motifs.push({ motif: 'dépend de l\'état de son réseau', preuve: `sa mémoire coupée : ${pc(mc.j.rel)} le jour, ${pc(mc.n.rel)} la nuit ; figée à sa moyenne, rien de mesurable : c'est un réglage, pas un souvenir` });
    if ((mc.j.hausse || mc.n.hausse) && (mf.j.hausse || mf.n.hausse)) motifs.push({ motif: 'sa mémoire la dessert', preuve: `figée à sa moyenne, elle prend ${pc(mf.j.hausse ? mf.j.rel : mf.n.rel)}` });
    if (c.sauts >= 0.1 && ca.sauts < 0.03) {
      const t = apparie(base, x.cf.sansSaut, journee);
      motifs.push({ motif: 'bondit', preuve: `${r2(c.sauts)} bonds par seconde (l'ancêtre ${r2(ca.sauts)})${t.baisse ? `, et sans bondir elle prend ${pc(t.rel)}` : t.hausse ? `, et sans bondir elle prend ${pc(t.rel)} : ses bonds la desservent` : ', sans effet mesurable sur ce qu\'elle prend'}` });
    }
    if (valeur.elle < 0.85 * valeur.ancetre) motifs.push({ motif: 'vaut moins que son ancêtre ici', preuve: `${valeur.elle} contre ${valeur.ancetre} (énergie tirée sur besoin, à l'abondance de référence) : ce qu'elle fait n'est pas forcément une adaptation` });
    sortie.push({ id: lg.id, nom: lg.nom, epithete: lg.epithete, famille: lg.famille, habitat: h, effectif: lg.effectif, masse_kg: +D.m.toPrecision(3),
      capacites: caps.map(k => ({ nom: k.nom, preuve: k.preuve })), comportements: obs.map(o => ({ motif: o.motif, cle: o.cle, preuve: o.preuve })), motifs,
      mesures: { valeur, trajectoire: { elle: { demiTours: r2(c.demiTours), rive: r2(c.bordEau), piedParoi: r2(c.piedParoi), sauts: r2(c.sauts), emission: r2(c.emission), salves: r2(c.salves), vitesse: r2(c.vitesse) },
        ancetre: { demiTours: r2(ca.demiTours), rive: r2(ca.bordEau), piedParoi: r2(ca.piedParoi), sauts: r2(ca.sauts), emission: r2(ca.emission), salves: r2(ca.salves), vitesse: r2(ca.vitesse) } },
        memoire: { coupee: { jour: r2(mc.j.rel), nuit: r2(mc.n.rel) }, figee: { jour: r2(mf.j.rel), nuit: r2(mf.n.rel) } }, emission,
        contrefactuels: Object.fromEntries(Object.entries(x.cf).map(([k, e]) => [k, { jour: r2(apparie(base, e, s => s.jour).rel), nuit: r2(apparie(base, e, s => s.nuit).rel), risque: r2(e.risque - base.risque) }])) },
      ecarts: ecarts.slice(0, 4).map(({ k, ...e }) => e) });
  }
  return sortie;
}

const S = charger(), R = explorer(S);
if (arg('--sortie', null)) fs.writeFileSync(arg('--sortie'), JSON.stringify({ graine: S.graine, cycle: S.cycle, empreinte: S.empreinte, scenarios: NS, lignees: R }, null, 1));
const L2 = [`## Graine ${S.graine}, cycle ${S.cycle} (empreinte \`${S.empreinte}\`)`, '', `Chaque lignée vivante contre son ancêtre, dans son habitat principal, sur ${NS} scénarios neufs et appariés.`, ''];
for (const l of R) {
  const tout = [...l.capacites.map(k => ['capacité', k.nom, k.preuve]), ...l.comportements.map(o => ['compilateur', o.motif, o.preuve]), ...l.motifs.map(m => ['explorateur', m.motif, m.preuve])];
  L2.push(`**${l.nom}** ${l.epithete || ''} — lignée du ${l.famille}, ${l.masse_kg} kg, ${l.habitat}, ${l.effectif.toLocaleString('fr-FR')} bêtes`);
  if (!tout.length) L2.push('- rien qui se distingue de l\'ancêtre et du hasard');
  for (const [qui, m, p] of tout) L2.push(`- *${m}* (${qui}) : ${p}`);
  L2.push('');
}
const notes = L2.join('\n') + '\n';
if (arg('--notes', null)) fs.writeFileSync(arg('--notes'), notes); else console.log(notes);
