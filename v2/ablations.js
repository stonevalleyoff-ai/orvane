// Orvane V2, prototype — LES ABLATIONS (ablations.js)
// Pourquoi l'évolution éteint-elle l'apprentissage ? On change UNE chose à la fois, à départ égal, et on regarde ce que devient
// le gène d'apprentissage. Rien n'est réglé pour obtenir un résultat : chaque condition est une question.
//   node v2/ablations.js --condition sans_cout --graine 1 --cycles 800 --sortie a.json    une condition, une graine
//   node v2/ablations.js --rapport dossier/ --notes ablations.md                          le tableau de toutes celles d'un dossier
//   node v2/ablations.js --dissection resultats/graine-1.etat.json,...                   ce qu'apprendre fait aux bêtes d'une série
// Les conditions :
//   reference            le monde complet, tel quel
//   sans_cout            apprendre et imiter ne coûtent rien
//   sans_bruit_adulte    l'adulte n'explore plus (il garde ce qu'il a appris enfant, sans bruit sur ses gestes)
//   gratuit_sans_bruit   les deux à la fois
//   saisons              l'arène vit les conditions du mois (le froid, la lumière, le vent, l'eau), pas celles de l'année moyenne
//   annuel               les scénarios de l'arène changent chaque année, pas tous les 200 cycles
// Celles du lot C (la biologie) :
//   genome_plat          le génome plat d'avant (une masse, une liste d'appendices), aux mêmes ancêtres
//   sans_stades          aucun gène ne lit l'âge : le jeune est l'adulte en petit
//   jeunes_adultes       les jeunes mangent comme les adultes (dans le moteur des populations)
//   asexues              tous les petits naissent d'un seul parent (pas de mâles, pas de croisement)
//   sexues               tous les petits naissent de deux parents (le sexe ne peut pas se perdre)
// Celles du lot D (l'écologie II et la biologie II), et le monde plus maigre que B2 a laissé à faire :
//   sans_maladies        aucune maladie
//   plantes_fixes        les défenses des plantes n'évoluent pas (elles restent nulles)
//   sans_matiere         la pousse est celle du climat seul : pas de sol, pas de nutriments
//   sans_organes         les tissus du lot D (glande, pigment, cavité, réserve) restent à zéro
//   sans_couleurs        le pigment reste à zéro (la couleur des ancêtres)
//   sans_toxines         la glande reste à zéro (pas de toxine)
//   sans_plasticite      aucun gène ne lit le milieu : un seul corps partout
//   cerveau_fixe         le nombre de neurones cachés ne mute pas (dix)
//   monde_maigre         la quête effective de chaque jour est moitié moindre (75 s au lieu de 150) : un monde où l'on mange moins
//   quete_par_mets       chaque mets végétal a toute la quête, comme jusqu'au lot D (le correctif partage la quête entre eux)
'use strict';
const fs = require('fs'), path = require('path');
const W = require('./monde.js'), X = require('./compilateur.js'), B = require('./biologie.js'), K = require('./cognition.js'), P = require('./physique.js'), C = require('./commun.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };

const CONDITIONS = {
  reference: { titre: 'le monde complet, tel quel' },
  sans_cout: { titre: 'apprendre et imiter ne coûtent rien', lois: { cout_plasticite: 0, cout_imitation: 0 } },
  sans_bruit_adulte: { titre: 'l\'adulte n\'explore plus', regles: { exploration_adulte: 0 } },
  gratuit_sans_bruit: { titre: 'les deux à la fois', lois: { cout_plasticite: 0, cout_imitation: 0 }, regles: { exploration_adulte: 0 } },
  saisons: { titre: 'l\'arène vit les saisons', regles: { saisons: true } },
  annuel: { titre: 'les scénarios changent chaque année', regles: { renouvellement: 12 } },
  genome_plat: { titre: 'le génome plat d\'avant', regles: { genome: 'plat' }, lot: 'C' },
  sans_stades: { titre: 'le jeune est l\'adulte en petit', regles: { stades: false }, lot: 'C' },
  jeunes_adultes: { titre: 'les jeunes mangent comme les adultes', ecologie: { jeunes: false }, lot: 'C' },
  asexues: { titre: 'tous naissent d\'un seul parent', regles: { sexe: 'aucun' }, lot: 'C' },
  sexues: { titre: 'tous naissent de deux parents', regles: { sexe: 'oblige' }, lot: 'C' },
  sans_maladies: { titre: 'aucune maladie', ecologie: { maladies: false }, lot: 'D' },
  plantes_fixes: { titre: 'les défenses des plantes n\'évoluent pas', ecologie: { plantes: 'fixes' }, lot: 'D' },
  sans_matiere: { titre: 'la pousse du climat seul, sans sol', ecologie: { matiere: false }, lot: 'D' },
  sans_organes: { titre: 'sans les tissus du lot D', regles: { organes: false }, lot: 'D' },
  sans_couleurs: { titre: 'sans pigment', regles: { couleurs: false }, lot: 'D' },
  sans_toxines: { titre: 'sans toxine', regles: { toxines: false }, lot: 'D' },
  sans_plasticite: { titre: 'un seul corps partout', regles: { plasticite: false }, lot: 'D' },
  cerveau_fixe: { titre: 'dix neurones, toujours', regles: { cerveau: 'fixe' }, lot: 'D' },
  monde_maigre: { titre: 'une quête moitié moindre', ecologie: { quete_jour: 75 }, lot: 'D' },
  quete_par_mets: { titre: 'la quête comptée mets par mets (avant le correctif)', ecologie: { quete_mets: 'par_mets' }, lot: 'D' }
};
const E = require('./ecologie.js');
const POINTS = [0, 100, 200, 400, 600, 800, 1000, 1500, 2000];

async function lancer(nom, graine, cycles, bassin) {
  const c = CONDITIONS[nom]; if (!c) throw new Error(`condition inconnue : ${nom} (${Object.keys(CONDITIONS).join(', ')})`);
  const avant = { ...E.REGLES }; Object.assign(E.REGLES, c.ecologie || {});
  const t0 = Date.now(), M = W.creerMonde({ graine, mode: 'complet', lois: c.lois || {}, regles: c.regles || {} });
  try { for (let i = 1; i <= cycles; i++) await W.cycleParallele(M, { compiler: i === cycles }, bassin); } finally { Object.assign(E.REGLES, avant); }
  const H = M.historique, pt = H.filter(h => POINTS.includes(h.c) || h.c === cycles).map(h => ({ c: h.c, ...h.apprendre, lignees: h.lignees, shannon: h.shannon, traditions: h.traditions, biomasse: h.biomasse, biologie: h.biologie || null, ecologie: h.ecologie || null }));
  // les lignées qui s'éteignent, nommées, avec la famille de leur ancêtre (le lot C ne les nommait pas)
  const famille = lg => { let l = lg; while (l && l.parent) l = M.lignees.find(x => x.id === l.parent); return l ? l.ancetre : null; };
  const eteintes = M.journal.filter(e => e.type === 'extinction').map(e => ({ cycle: e.cycle, nom: e.nom, famille: famille(M.lignees.find(l => l.id === e.lignee)) }));
  const nb = t => M.journal.filter(e => e.type === t).length;
  const motifs = {}; for (const e of M.journal.filter(e => e.type === 'comportement')) motifs[e.motif] = (motifs[e.motif] || 0) + 1;
  const capacites = [...new Set(M.journal.filter(e => e.type === 'nouveauté').map(e => e.capacite))];
  const fin = X.instantane(M).lignees.flatMap(l => l.fiches.slice(0, 1).map(f => f.apprentissage ? f.apprentissage.part_apprise : null)).filter(x => x != null);
  const structures = [...new Set(M.journal.filter(e => e.type === 'structure').map(e => e.quoi))];
  const sexuees = M.journal.filter(e => e.type === 'speciation' && e.sexuee).length, cp = M.compteur;

  return { condition: nom, titre: c.titre, graine, cycles, points: pt, speciations: nb('speciation'), speciations_sexuees: sexuees, extinctions: nb('extinction'), eteintes, capacites, motifs, structures,
    compteur: { essais: cp.essais || 0, non_viables: cp.nonViables || 0, croises: cp.croises || 0 },
    part_apprise_fin: fin.length ? fin.reduce((s, x) => s + x, 0) / fin.length : null, s: Math.round((Date.now() - t0) / 1000), evaluations: M.compteur.evaluations };
}

function rapport(dossier) {
  const R = fs.readdirSync(dossier).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dossier, f), 'utf8')));
  const ordre = Object.keys(CONDITIONS);
  R.sort((x, y) => ordre.indexOf(x.condition) - ordre.indexOf(y.condition) || x.graine - y.graine);
  const n = R.length ? R[0].cycles : 0, L = [];
  L.push('| condition | graine | apprentissage (0,1 au départ) : cycle 200 · 400 · ' + n + ' | imitation · exploration à la fin | ampleur de l\'appris à la fin | lignées à la fin | nouveautés (capacités révélées) | calcul |', '| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of R) {
    const p = c => { const x = r.points.find(q => q.c === c); return x ? x.apprentissage : '—'; }, f = r.points[r.points.length - 1];
    L.push(`| ${r.condition} (${r.titre}) | ${r.graine} | ${p(200)} · ${p(400)} · ${f.apprentissage} | ${f.imitation} · ${f.exploration} | ${f.appris} | ${f.lignees} | ${r.capacites.join(', ') || 'aucune'} | ${r.s} s |`);
  }
  const lotC = R.filter(r => (CONDITIONS[r.condition] || {}).lot === 'C' || r.condition === 'reference');
  if (lotC.some(r => (CONDITIONS[r.condition] || {}).lot === 'C')) {
    L.push('', '**La biologie (lot C)**', '', '| condition | graine | lignées à la fin | spéciations (dont sexuées) · extinctions | sexe à la fin | métamorphose | segments · membres · fourches | plans de corps | structures nouvelles qui servent | biomasse animale | gène d\'apprentissage | calcul |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const r of lotC) {
      const f = r.points[r.points.length - 1], b = f.biologie || {};
      L.push(`| ${r.condition} | ${r.graine} | ${f.lignees} | ${r.speciations} (${r.speciations_sexuees || 0}) · ${r.extinctions} | ${b.sexe ?? '—'} | ${b.metamorphose ?? '—'} | ${b.segments ?? '—'} · ${b.membres ?? '—'} · ${b.fourches ?? '—'} | ${b.plans ?? '—'} | ${(r.structures || []).join(', ') || 'aucune'} | ${f.biomasse != null ? Math.round(f.biomasse / 1000).toLocaleString('fr-FR') + ' t' : '—'} | ${f.apprentissage} | ${r.s} s |`);
    }
  }
  const lotD = R.filter(r => (CONDITIONS[r.condition] || {}).lot === 'D' || r.condition === 'reference');
  if (lotD.some(r => (CONDITIONS[r.condition] || {}).lot === 'D')) {
    L.push('', '**L\'écologie II et la biologie II (lot D)**', '', '| condition | graine | lignées à la fin | spéciations · extinctions (les lignées éteintes) | biomasse animale | malades | défense des plantes · broutée | toxine · contraste · panse · réserve | neurones · plasticité | tissus nouveaux qui servent | calcul |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const r of lotD) {
      const f = r.points[r.points.length - 1], b = f.biologie || {}, e = f.ecologie || {};
      const et = (r.eteintes || []).map(x => `${x.nom}${x.famille ? ', ' + x.famille : ''}, ${x.cycle}`).join(' ; ');
      L.push(`| ${r.condition} | ${r.graine} | ${f.lignees} | ${r.speciations} · ${r.extinctions}${et ? ` (${et})` : ''} | ${Math.round(f.biomasse / 1000).toLocaleString('fr-FR')} t | ${e.malades ?? '—'} | ${e.defense ?? '—'} · ${e.broute ?? '—'} | ${b.toxine ?? '—'} · ${b.contraste ?? '—'} · ${b.panse ?? '—'} · ${b.reserve ?? '—'} | ${b.neurones ?? '—'} · ${b.plasticite ?? '—'} | ${(r.structures || []).join(', ') || 'aucun'} | ${r.s} s |`);
    }
  }
  L.push('', '| condition | apprentissage à la fin (moyenne des graines) | imitation | exploration |', '| --- | --- | --- | --- |');
  for (const c of ordre) {
    const rs = R.filter(r => r.condition === c); if (!rs.length) continue;
    const m = k => (rs.reduce((s, r) => s + r.points[r.points.length - 1][k], 0) / rs.length).toFixed(3);
    L.push(`| ${c} | ${m('apprentissage')} | ${m('imitation')} | ${m('exploration')} |`);
  }
  return L.join('\n');
}

// LA DISSECTION : sur les bêtes vivantes à la fin d'une série, et sur leur ancêtre au même endroit (mêmes conditions, mêmes
// voisins), le gène d'apprentissage remis à 0,1 : ce que vaut l'adulte qui a grandi en apprenant, comparé à la même bête naïve ;
// le même adulte sans exploration (sans bruit sur ses gestes) ; et le bruit de l'adulte seul (une bête qui n'apprend presque rien)
function dissection(fichiers) {
  const gain = e => (e.gain.jour + e.gain.nuit) / 2, geo = v => Math.exp(v.reduce((s, x) => s + Math.log(Math.max(x, 1e-6)), 0) / v.length);
  const out = { evoluees: { apprendre: [], sans_bruit: [], bruit_seul: [] }, ancetres: { apprendre: [], sans_bruit: [], bruit_seul: [] } }, lignes = [];
  for (const f of fichiers) {
    const S = JSON.parse(fs.readFileSync(f, 'utf8')), L = P.lois(S.lois || {});
    for (const lg of S.lignees) {
      const h = lg.habitat, comm = S.communautes[h] || [], conditions = S.conditions[h], sc = Array.from({ length: 12 }, (_, k) => C.graineDe('dissection', h, k));
      for (const [qui, G0, tradition] of [['evoluees', lg.genome, lg.tradition], ['ancetres', S.ancetres[lg.famille], null]]) {
        const G = { ...B.copie(G0), apprentissage: 0.1 }, Gb = { ...B.copie(G0), apprentissage: 1e-6 };
        const n = gain(K.evaluer(G, h, L, comm, sc, { naif: true, conditions }));
        if (!(n > 0)) continue;
        const r = { apprendre: gain(K.evaluer(G, h, L, comm, sc, { conditions, tradition })) / n,
          sans_bruit: gain(K.evaluer(G, h, L, comm, sc, { conditions, tradition, exploreAdulte: 0 })) / n,
          bruit_seul: gain(K.evaluer(Gb, h, L, comm, sc, { conditions, tradition })) / n };
        for (const k in r) out[qui][k].push(r[k]);
        lignes.push(`| graine ${S.graine} · ${lg.nom} | ${qui === 'evoluees' ? 'elle' : 'son ancêtre'} | ${h} | ${r.apprendre.toFixed(2)} | ${r.sans_bruit.toFixed(2)} | ${r.bruit_seul.toFixed(2)} |`);
      }
    }
  }
  const T = ['| lignée | qui | habitat | apprendre / naïve | apprendre, adulte sans bruit / naïve | le bruit de l\'adulte seul / naïve |', '| --- | --- | --- | --- | --- | --- |', ...lignes, '',
    '| | n | apprendre | apprendre, adulte sans bruit | le bruit de l\'adulte seul |', '| --- | --- | --- | --- | --- |'];
  for (const q of ['evoluees', 'ancetres']) T.push(`| ${q === 'evoluees' ? 'les bêtes évoluées' : 'leurs ancêtres, au même endroit'} (moyenne géométrique) | ${out[q].apprendre.length} | ${geo(out[q].apprendre).toFixed(3)} | ${geo(out[q].sans_bruit).toFixed(3)} | ${geo(out[q].bruit_seul).toFixed(3)} |`);
  return T.join('\n');
}

if (a.includes('--dissection')) {
  const t = dissection(arg('--dissection').split(','));
  if (arg('--notes', null)) fs.writeFileSync(arg('--notes'), t + '\n'); console.log(t);
} else if (a.includes('--rapport')) {
  const t = rapport(arg('--rapport'));
  if (arg('--notes', null)) fs.writeFileSync(arg('--notes'), t + '\n'); console.log(t);
} else (async () => {
  const n = +arg('--coeurs', 1), bassin = n > 1 ? require('./parallele.js').creerBassin(n) : null;   // plusieurs conditions tournent souvent ensemble : un cœur chacune par défaut
  const r = await lancer(arg('--condition', 'reference'), +arg('--graine', 1), +arg('--cycles', 800), bassin);
  if (bassin) bassin.fermer();
  const s = JSON.stringify(r);
  if (arg('--sortie', null)) fs.writeFileSync(arg('--sortie'), s); else console.log(s);
  const f = r.points[r.points.length - 1];
  console.error(`${r.condition}, graine ${r.graine}, ${r.cycles} cycles : apprentissage ${f.apprentissage}, imitation ${f.imitation}, exploration ${f.exploration}, ${f.lignees} lignées · ${r.s} s`);
})();
