// Orvane V2, prototype — UNE PARTIE DE LISIÈRE QUI CHASSE AU FEU (lisierej.js ; le lot J, le critère lisiere-j)
// Dix nuits, un joueur de Lisière chasse au feu la même lignée, dans la même zone. Chaque nuit, ses messages sont ceux qu'écrit le
// traducteur de Lisière (scripts/orvane_v2.gd, pressions : le contrat 1.5, un compte, des actions comptées et leur moyen) ; le monde les
// lit par son tampon (contrat.js, lirePressions) et joue un cycle. Puis la mémoire du troupeau est mesurée (memoire.js) et l'instantané
// publié, que Lisière lit (Orvane.dispositions) : la lignée est-elle plus méfiante ?
//   node v2/lisierej.js --etat graine-1.v2 [--nuits 10] [--sortie instantane.json] [--resultat r.json]
'use strict';
const fs = require('fs');
const W = require('./monde.js'), Rp = require('./reprise.js'), X = require('./compilateur.js'), Ct = require('./contrat.js'), Me = require('./memoire.js'), JE = require('./joueurecrit.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const ETAT = arg('--etat'), NUITS = +arg('--nuits', 10), SORTIE = arg('--sortie'), RESULTAT = arg('--resultat');
if (!ETAT) { console.error('il faut --etat <monde gardé du lot J>'); process.exit(2); }
const M = Rp.reprendre(fs.readFileSync(ETAT, 'utf8'));
M.regles.peur = true; M.regles.joueur = true; M.regles.joueur_ecrit = false;   // (seul le joueur de Lisière, ici)
// la lignée : la proie la plus nombreuse d'une zone de terre (ce que Lisière fait venir de nuit autour du feu), dans cette zone
const c = JE.choisir(M, { apprend: M.regles.joueur_choix === 'apprend' }).proie;   // (le lot N : une lignée qui apprend)
if (!c) { console.error('pas de proie à chasser dans ce monde'); process.exit(1); }
const vue = () => { const v = JE.vue(M); return { lignees: v.lignees, carte: v.carte }; };
let etat = {};
for (let n = 1; n <= NUITS; n++) {
  // une nuit de chasse au feu : le feu tient les bêtes à distance (des effarouchements), le joueur en blesse et en prend
  const eff = (vue().lignees.find(l => l.id === c.lignee) || { zones: [] }).zones[c.zone] || 0;
  const message = { contrat: Ct.VERSION, cycle: M.cycle, jeu: 'lisiere', compte: 'joueur-essai', id: `nuit-${n}`,
    pressions: [{ type: 'effarouchement', lignee: c.lignee, zone: c.zone, n: 6, moyen: 'feu' }, { type: 'blessure', lignee: c.lignee, zone: c.zone, n: 2, moyen: 'melee' },
      { type: 'prelevement', lignee: c.lignee, zone: c.zone, part: eff > 0 ? Math.min(1, 1 / eff) : 0, moyen: 'melee', raison: 'chasse' }] };
  const r = Ct.lirePressions(message, vue(), etat); etat = r.etat;
  W.cycle(M, { pressions: r.pressions, vecu: r.vecu });
}
M.memoire = { cycle: M.cycle, troupeaux: Me.mesurer(M) };
const t = M.memoire.troupeaux.find(x => x.lignee === c.lignee && x.zone === c.zone) || null;
const inst = X.instantane(M), l = inst.lignees.find(x => x.id === c.lignee), pub = l && l.memoire ? l.memoire.find(m => m.zone === c.zone) : null;
// (le lot N, mefiance_mesure 'decouvert') le temps passé près du joueur, à découvert ; sinon, les échappées (le lot J)
const d = t && t.replication.decouvert, e = t && t.replication.echappe, r = M.regles.mefiance_mesure === 'decouvert' ? d : e, ok = !!(r && r.ecart > 2 * r.erreur && pub);
const res = { graine: M.graine, cycle: M.cycle, nuits: NUITS, lignee: c.lignee, zone: c.zone, exposition: t ? t.exposition : null, mefiance: t ? t.mefiance : null,
  echappe: e || null, decouvert: d || null, attitude: t ? t.attitude : null, publie: !!pub, valide: Ct.valider(inst).ok, ok };
console.log(JSON.stringify(res));
if (SORTIE) fs.writeFileSync(SORTIE, JSON.stringify(inst));
if (RESULTAT) fs.writeFileSync(RESULTAT, JSON.stringify(res, null, 1) + '\n');
