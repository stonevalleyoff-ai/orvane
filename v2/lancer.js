// Orvane V2, prototype — LANCER UN MONDE POUR BEAUCOUP DE CYCLES (lancer.js)
//   node v2/lancer.js [--cycles 2000] [--graine 1] [--mode complet|sans_apprentissage|cerveaux_figes|sans_evolution] [--budget 120]
//                            [--sortie resultats/monde.json] [--notes resultats/monde.md] [--etat resultats/monde.etat.json] [--tous 100]
//                            [--coeurs 4]   (l'arène sur plusieurs cœurs : le même monde, plus vite ; 1 pour un seul)
// Il fait tourner le monde, dit où il en est tous les --tous cycles, et écrit à la fin :
//  - un rapport JSON : l'historique de chaque cycle, le journal (spéciations, extinctions, nouveautés, habitats qui changent),
//    l'instantané final (le contrat : les lignées et leurs fiches), et quelques FILMS de l'arène (une bête de chaque lignée,
//    dans son habitat), que la page sait rejouer ;
//  - des notes en Markdown ;
//  - l'état (--etat) : le génome du représentant principal de chaque lignée vivante, les ancêtres, les communautés. Il reste du
//    côté d'Orvane (il contient des cerveaux) ; explorer.js s'en sert pour chercher les comportements que le compilateur ne nomme pas.
'use strict';
const fs = require('fs'), path = require('path');
const W = require('./monde.js'), X = require('./compilateur.js'), E = require('./ecologie.js'), K = require('./cognition.js'), B = require('./biologie.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const CYCLES = +arg('--cycles', 2000), GRAINE = +arg('--graine', 1), MODE = arg('--mode', 'complet'), TOUS = +arg('--tous', 100);
const SORTIE = arg('--sortie', null), NOTES = arg('--notes', null), ETAT = arg('--etat', null), BUDGET = +arg('--budget', 120);
const COEURS = +arg('--coeurs', require('os').cpus().length);
// le lot G : les lois du monde et les règles de l'écologie (les ablations : --lois '{"carte":"petite"}', --eco '{"barrieres":false}') ;
// des points de reprise (--garder x.v2 --tous-garder 250 : l'état entier, reprise.js) ; reprendre un monde gardé (--reprendre x.v2)
// (le lot P) --lot-p : le monde du lot N, né sous la règle des chasseurs (lois.digestion_chasseur : un chasseur tire peu des plantes,
// biologie.js) ; --lois s'y ajoute (une ablation de la règle : --lois '{"digestion_chasseur":{"puissance":1}}')
const LOT_P = a.includes('--lot-p');
const LOIS = arg('--lois') || LOT_P ? { ...(LOT_P ? { digestion_chasseur: {} } : {}), ...(arg('--lois') ? JSON.parse(arg('--lois')) : {}) } : undefined, ECO = arg('--eco') ? JSON.parse(arg('--eco')) : null;
const GARDER = arg('--garder', null), TOUS_GARDER = +arg('--tous-garder', 250), REPRENDRE = arg('--reprendre', null);
if (ECO) Object.assign(E.REGLES, ECO);
const Rp = require('./reprise.js');
if (!W.MODES.includes(MODE)) { console.error(`mode inconnu : ${MODE} (${W.MODES.join(', ')})`); process.exit(2); }

const t0 = Date.now();
// (le lot I) --lot-i : le monde du lot I (W.LOT_I : les fondateurs de la v1, l'ordonnanceur, les corrections d'I4 ; ses règles de
// l'écologie et de la flore sont gardées dans le monde, et remises quand on le reprend)
// (une ablation de l'écologie, --eco, s'ajoute à ce que le monde garde, et y reste quand on le reprend)
const LOT = a.includes('--lot-n') || LOT_P ? { ...W.LOT_N } : a.includes('--lot-j') ? { ...W.LOT_J } : a.includes('--lot-i') ? { ...W.LOT_I } : {};   // (le lot N) --lot-n : W.LOT_N   // (le lot J) --lot-j : W.LOT_J, et le joueur écrit
if (LOT.eco && ECO) LOT.eco = { ...LOT.eco, ...ECO };
// (le lot I) --regles '{"communaute":6}' : les règles du monde d'une ablation, par-dessus le préréglage
if (arg('--regles')) Object.assign(LOT, JSON.parse(arg('--regles')));
const M = REPRENDRE ? Rp.reprendre(fs.readFileSync(REPRENDRE, 'utf8')) : W.creerMonde({ graine: GRAINE, mode: MODE, regles: { budget: BUDGET, ...LOT }, lois: LOIS });
if (ECO) Object.assign(E.REGLES, ECO);
const DEBUT = M.cycle;
const ligne = () => {
  const h = M.historique[M.historique.length - 1];
  const vivantes = M.lignees.filter(l => !l.eteinte).map(l => {
    const vs = M.variantes.filter(v => !v.morte && v.lignee === l.id), n = vs.reduce((s, v) => s + E.total(v), 0);
    return `${l.nom}${l.epithete ? ' ' + l.epithete : ''} (${n >= 1e6 ? (n / 1e6).toFixed(1) + ' M' : n >= 1e3 ? (n / 1e3).toFixed(1) + ' k' : Math.round(n)})`;
  });
  console.error(`cycle ${h.c} · ${h.lignees} lignées, ${h.variantes} représentants · Shannon ${h.shannon} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.error('   ' + vivantes.join(' · '));
};
const raconter = e => {
  if (e.type === 'speciation') return `${e.nom} se sépare de ${e.nomParent} (distance ${e.distance}, chevauchement ${e.chevauchement}${e.sexuee ? ' ; elles ne se croisent plus' : ''})`;
  if (e.type === 'structure') return `${e.premiere ? 'PREMIÈRE ' : ''}structure nouvelle qui sert chez ${e.nom} (${e.habitat}) : ${e.preuve}`;
  if (e.type === 'extinction') return `${e.nom}${e.epithete ? ' ' + e.epithete : ''} s'éteint`;
  if (e.type === 'transformation') return `${e.nom} change de forme (distance ${e.distance})`;
  if (e.type === 'nouveauté') return `${e.premiere ? 'PREMIÈRE ' : ''}${e.capacite} chez ${e.nom} (${e.habitat}) : ${e.preuve}`;
  if (e.type === 'habitat') return `la zone ${e.zone} passe de ${e.de} à ${e.vers}`;
  if (e.type === 'comportement') return `${e.premiere ? 'premier ' : ''}comportement observé chez ${e.nom} (${e.habitat}), ${e.motif} : ${e.preuve}`;
  return JSON.stringify(e);
};
// (le lot J) le joueur écrit des séries : ses messages passent par le tampon ; la mémoire de ses troupeaux est suivie, chaque cycle (leur
// exposition, les valeurs de leur tradition) et tous les 50 cycles (les dispositions mesurées, memoire.js)
const Tp = require('./tampon.js'), JE = require('./joueurecrit.js'), Me = require('./memoire.js');
const MESURES = new Set([700, 1100, 1400]);
function suivre(M, i) {
  const S = M.suiviJoueurs || (M.suiviJoueurs = []);
  for (const k of Object.keys(M.joueurs || {}).sort()) {
    const x = M.joueurs[k], [l, z] = k.split(':').map(Number), h = E.lieuxDe(M)[z] && E.lieuxDe(M)[z].habitat, e = x.ecart, tH = M.traditions[l + ':' + h];
    // l'écart des valeurs du troupeau à celles de l'habitat (ce que les joueurs y ont changé), et les valeurs de l'habitat
    S.push({ c: i, k, p: +x.p.toFixed(4), ecart: e && e.length >= K.NP + 4 ? e.slice(K.NP).map(y => +y.toFixed(4)) : null, vH: tH && tH.length >= K.NP + 4 ? tH.slice(K.NP).map(y => +y.toFixed(4)) : null });
  }
  if ((i % 50 === 0 || MESURES.has(i)) && Object.keys(M.joueurs || {}).length) (M.suiviMemoire || (M.suiviMemoire = [])).push({ c: i, mesures: Me.mesurer(M) });
}
(async () => {
const bassin = COEURS > 1 ? require('./parallele.js').creerBassin(COEURS) : null;
for (let i = DEBUT + 1; i <= CYCLES; i++) {
  const o = { compiler: i === CYCLES };
  if (M.regles.joueur_ecrit) {
    const msgs = JE.messages(M);
    if (msgs.length) { const t = Tp.agreger(msgs, JE.vue(M), M.etatTampon || {}); M.etatTampon = t.etat; o.pressions = t.pressions; o.vecu = t.vecu; }
  }
  const r = await W.cycleParallele(M, o, bassin);
  if (M.regles.joueur) suivre(M, i);
  for (const e of r.evenements) if (e.type !== 'habitat') console.error(`  [${e.cycle}] ${raconter(e)}`);
  if (i % TOUS === 0) ligne();
  if (GARDER && i % TOUS_GARDER === 0 && i < CYCLES) fs.writeFileSync(GARDER, Rp.garder(M));
}
if (GARDER) fs.writeFileSync(GARDER, Rp.garder(M));
if (bassin) bassin.fermer();
const duree = (Date.now() - t0) / 1000;
const inst = X.instantane(M);

// les films : la bête dominante de chaque lignée vivante, adulte, dans son habitat principal (la nuit si elle voit par l'écho)
function films() {
  return M.lignees.filter(l => !l.eteinte).map(lg => {
    const caps = Object.keys(lg.capacites);
    return W.filmer(M, lg.id, caps.includes('écholocation') || caps.includes('ouïe nocturne'));
  }).filter(Boolean);
}
const rapport = {
  meta: { prototype: 'orvane-v2', contrat: X.CONTRAT, graine: M.graine, mode: M.mode, cycles: CYCLES, budget: BUDGET, duree_s: Math.round(duree), repris_au: DEBUT || undefined,
    lois: LOIS || undefined, eco: ECO || undefined, zones: M.carte.zones.length,
    // (la mémoire : le plus haut que le processus ait tenu, en Mo ; garder l'état entier en est souvent le pic)
    memoire_max_mo: Math.round(process.resourceUsage().maxRSS / 1024),
    evaluations: M.compteur.evaluations, compteur: { essais: M.compteur.essais || 0, non_viables: M.compteur.nonViables || 0, croises: M.compteur.croises || 0 }, empreinte: W.empreinteMonde(M), date: new Date().toISOString().slice(0, 10) },
  historique: M.historique,
  journal: M.journal.filter(e => e.type !== 'habitat').concat(M.journal.filter(e => e.type === 'habitat').slice(-200)),
  instantane: inst,
  films: films(),
  // (le lot J) la mémoire des joueurs : qui le joueur écrit a choisi, ce que ses troupeaux ont gardé cycle après cycle, leurs dispositions mesurées
  ...(M.regles.joueur ? { memoire: { joueur_ecrit: M.joueurEcrit || null, suivi: M.suiviJoueurs || [], mesures: M.suiviMemoire || [] } } : {})
};
// (une série reprise ne compte que les cycles d'après la reprise)
const FAITS = CYCLES - DEBUT, REPRIS = DEBUT ? `, repris au cycle ${DEBUT}` : '';
console.error(`\n${FAITS} cycles en ${duree.toFixed(0)} s (${(duree * 1000 / FAITS).toFixed(0)} ms par cycle${REPRIS}), ${M.compteur.evaluations} évaluations dans l'arène`);
console.error(`empreinte du monde : ${rapport.meta.empreinte}`);
if (SORTIE) { fs.mkdirSync(path.dirname(path.resolve(SORTIE)), { recursive: true }); fs.writeFileSync(SORTIE, JSON.stringify(rapport)); console.error(`rapport : ${SORTIE}`); }
if (ETAT) {
  const etat = { graine: GRAINE, mode: MODE, cycle: M.cycle, empreinte: rapport.meta.empreinte, lois: M.L, ancetres: M.ancetres, communautes: M.communautes, conditions: M.conditions,
    lignees: M.lignees.filter(l => !l.eteinte).map(lg => {
      const vs = M.variantes.filter(v => !v.morte && v.lignee === lg.id).sort((x, y) => E.total(y) - E.total(x) || x.id - y.id), v = vs[0];
      const h = Object.entries(E.repartition(M, v)).sort((x, y) => y[1] - x[1])[0][0];
      return { id: lg.id, nom: lg.nom, epithete: lg.epithete, famille: X.famille(M, lg), parent: lg.parent, ne: lg.ne, habitat: h,
        effectif: Math.round(vs.reduce((t, w) => t + E.total(w), 0)), variante: v.id, genome: v.genome, capacites: lg.capacites, comportements: lg.comportements || {},
        tradition: M.traditions[lg.id + ':' + h] || null };
    }) };
  fs.mkdirSync(path.dirname(path.resolve(ETAT)), { recursive: true }); fs.writeFileSync(ETAT, JSON.stringify(etat)); console.error(`état : ${ETAT}`);
}
if (NOTES) {
  const h0 = M.historique[0], h = M.historique[M.historique.length - 1];
  const L = [];
  L.push(`# Orvane V2, prototype — graine ${GRAINE}, mode ${MODE}, ${CYCLES} cycles`, '');
  L.push(`${duree.toFixed(0)} s de calcul (${(duree * 1000 / FAITS).toFixed(0)} ms par cycle, sur ${FAITS} cycles${REPRIS}), ${M.compteur.evaluations} évaluations dans l'arène. Empreinte : \`${rapport.meta.empreinte}\`.`, '');
  L.push('| | au départ | à la fin |', '| --- | --- | --- |');
  L.push(`| lignées vivantes | ${h0.lignees} | ${h.lignees} |`, `| représentants | ${h0.variantes} | ${h.variantes} |`, `| Shannon (biomasse des lignées) | ${h0.shannon} | ${h.shannon} |`);
  L.push(`| habitats | ${Object.entries(h0.habitats).map(([k, n]) => k + ' ' + n).join(', ')} | ${Object.entries(h.habitats).map(([k, n]) => k + ' ' + n).join(', ')} |`, '');
  const nb = t => M.journal.filter(e => e.type === t).length;
  L.push(`Spéciations : ${nb('speciation')} · extinctions : ${nb('extinction')} · transformations : ${nb('transformation')} · zones qui changent d'habitat : ${nb('habitat')}`, '');
  const ap = x => `apprentissage ${x.apprentissage}, exploration ${x.exploration}, imitation ${x.imitation}, ampleur de l'appris ${x.appris}`;
  L.push(`Apprendre (moyennes pesées par l'effectif) : au départ ${ap(h0.apprendre)} ; à la fin ${ap(h.apprendre)} ; ${h.traditions} traditions vivantes.`, '');
  if (h.biologie) {
    const bi = x => `sexe ${x.sexe}, métamorphose ${x.metamorphose}, ${x.segments} segments, ${x.membres} membres, ${x.fourches} fourches`;
    const cp = M.compteur, nouveaux = (cp.essais || 0) + (cp.nonViables || 0);
    L.push(`La biologie (moyennes pesées par l'effectif) : au départ ${bi(h0.biologie)} ; à la fin ${bi(h.biologie)} ; ${h.biologie.plans} plan${h.biologie.plans > 1 ? 's' : ''} de corps parmi les lignées vivantes. Génomes nouveaux : ${nouveaux}, dont ${cp.croises || 0} nés de deux parents et ${cp.nonViables || 0} qui n'ont pas abouti (${nouveaux ? (100 * (cp.nonViables || 0) / nouveaux).toFixed(1) : 0} %).`, '');
  }
  if (h.ecologie) {
    const e0 = h.ecologie, b1 = h.biologie || {};
    L.push(`L'écologie II et la biologie II (le lot D ; moyennes pesées par l'effectif) : ${(100 * (e0.malades || 0)).toFixed(2)} % des bêtes malades, ${e0.morts_maladie} mortes de leur maladie au dernier cycle ; la défense des plantes ${e0.defense} (de 0 à 1), la part de leur pousse broutée ${e0.broute}, le gène de détoxication ${e0.detox} ;` +
      `${e0.sol != null ? ` l'azote des sols ${e0.sol} kg par km², la pousse que le sol permet de ${e0.facteur[0]} à ${e0.facteur[1]} fois celle du climat, l'écart du bilan de la matière ${e0.azote ? e0.azote.ecart_relatif.toExponential(1) : '—'} ;` : ''}` +
      ` toxine ${b1.toxine}, écart de couleur ${b1.contraste}, panse ${b1.panse}, réserve ${b1.reserve} ; ${b1.neurones} neurones cachés ; une plasticité de ${b1.plasticite}.`, '');
  }
  L.push('## Les lignées vivantes', '', '| lignée | effectif | masse | plan (segments, membres, fourches) · jeune | sexe | régime | habitats | ce qu\'elle doit à sa vie | capacités révélées | structures nouvelles qui servent | tissus · cerveau | comportements observés |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const l of inst.lignees) {
    const f = l.fiches[0];
    const pl = f && f.anatomie.plan ? `${f.anatomie.plan.segments} · ${f.anatomie.appendices.filter(x => !x.fourche).length} · ${f.anatomie.appendices.filter(x => x.fourche).length}${f.stades ? ` · jeune ${f.stades.jeune.membres} membres, métamorphose ${f.stades.metamorphose}` : ''}` : '';
    const st = f ? (f.structures || []).filter(s => s.nouvelle && s.sert).map(s => `${s.quoi} (${Math.round(s.effet * 100)} %)`).join(', ') : '';
    L.push(`| ${l.nom} ${l.epithete || ''} | ${l.effectif} | ${f ? f.anatomie.masse_kg + ' kg' : ''} | ${pl} | ${f ? f.anatomie.sexe : ''} | ${f ? Object.entries(f.regime).map(([k, p]) => `${k} ${Math.round(p * 100)} %`).join(', ') : ''} | ${Object.entries(l.habitats).sort((x, y) => y[1] - x[1]).map(([k, p]) => `${k} ${Math.round(p * 100)} %`).join(', ')} | ${f && f.apprentissage ? `appris ${Math.round(f.apprentissage.part_apprise * 100)} %, transmis ${Math.round(f.apprentissage.part_transmise * 100)} %` : 'rien'} | ${f ? f.capacites.map(c => c.nom + (c.origine ? ` (${c.origine})` : '')).join(', ') : ''} | ${st} | ${f ? `toxine ${f.anatomie.toxine ?? 0}, contraste ${f.anatomie.contraste ?? 1}, panse ${f.anatomie.panse ?? 0}, réserve ${f.anatomie.reserve ?? 0} · ${f.anatomie.neurones ?? 10} neurones${f.anatomie.plasticite ? `, plasticité ${f.anatomie.plasticite}` : ''}` : ''} | ${f ? f.comportements.map(c => c.motif + (c.geste ? ' (' + c.geste + ')' : c.repere ? ' (' + c.repere + ')' : '')).join(', ') : ''} |`);
  }
  L.push('', '## Le journal', '');
  for (const e of M.journal.filter(e => e.type !== 'habitat')) L.push(`- cycle ${e.cycle} : ${raconter(e)}`);
  fs.writeFileSync(NOTES, L.join('\n') + '\n'); console.error(`notes : ${NOTES}`);
}
})();
