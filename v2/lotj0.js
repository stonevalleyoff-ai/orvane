// Orvane V2, prototype — J0 : LE CERVEAU D'UNE BÊTE DU LOT I PEUT-IL APPRENDRE UN JOUEUR ? (lotj0.js ; resultats/lot-j0.md)
// Un essai, avant d'écrire le lot J : une bête de terre d'un monde du lot I gardé, dans son arène, avec un joueur (arene.js, ajouterJoueur)
// qui la frappe, la nourrit, ou n'est pas là ; puis, devant un joueur qui approche et ne fait rien, la distance où elle se tient.
//   node v2/lotj0.js <état gardé du lot I> [sortie.json] [--peur]
'use strict';
const fs = require('fs'), R0 = __dirname;
const Rp = require(R0 + '/reprise.js'), K = require(R0 + '/cognition.js'), B = require(R0 + '/biologie.js'), E = require(R0 + '/ecologie.js'), C = require(R0 + '/commun.js');
const ETAT = process.argv[2], SORTIE = process.argv[3], PEUR = process.argv.includes('--peur');   // --peur : la peur et l'attrait appris en une fois (le lot J, J2)
const M = Rp.reprendre(fs.readFileSync(ETAT, 'utf8'));
const L = M.L;
console.log('monde au cycle', M.cycle, 'graine', M.graine);

// 1. la plasticité des lignées vivantes (leur représentant le plus nombreux)
const vivantes = [];
for (const lg of M.lignees) {
  if (lg.eteinte) continue;
  const vs = M.variantes.filter(v => !v.morte && v.lignee === lg.id); if (!vs.length) continue;
  let top = null, nT = -1, tot = 0; for (const v of vs) { const n = v.N.reduce((a, x) => a + x, 0); tot += n; if (n > nT) { nT = n; top = v; } }
  if (tot <= 0) continue;
  const rep = E.repartition(M, top), h = Object.entries(rep).sort((a, b) => b[1] - a[1])[0];
  vivantes.push({ lg, v: top, tot, bio: tot * top.D.m, h: h ? h[0] : null, pl: top.D.plasticite, m: top.D.m, veg: top.genome.vegetal ?? 0 });
}
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))]; };
const stat = k => { const a = vivantes.map(x => x.pl[k]); return { min: q(a, 0), q25: q(a, 0.25), med: q(a, 0.5), q75: q(a, 0.75), max: q(a, 1), nuls: a.filter(x => !(x > 0)).length }; };
const plast = { n: vivantes.length, eta: stat('eta'), sigma: stat('sigma'), imitation: stat('imitation'), douleur: stat('douleur'), appetit: stat('appetit'),
  apprennent: vivantes.filter(x => x.pl.eta > 0 && x.pl.sigma > 0).length, imitent: vivantes.filter(x => x.pl.eta > 0 && x.pl.sigma > 0 && x.pl.imitation > 0).length };
console.log('plasticité', JSON.stringify(plast));

// 2. les bêtes éprouvées : de terre, de 0,5 à 40 kg (plus petites que le joueur d'au moins 1,4 fois), dans leur habitat principal
const TERRE = h => h && !['lac', 'riviere', 'torrent', 'delta', 'plateau', 'recif', 'large', 'mer-froide', 'banquise'].includes(h);
const choix = [];
const pick = (nom, f) => { const c = vivantes.filter(x => TERRE(x.h) && x.m >= 0.5 && x.m <= 40 && x.pl.eta > 0 && f(x)).sort((a, b) => b.tot - a.tot)[0]; if (c) choix.push({ nom, ...c }); };
pick('brouteur', x => x.veg >= 0.66);
pick('omnivore', x => x.veg >= 0.33 && x.veg < 0.66);
pick('chasseur', x => x.veg < 0.33);
if (!choix.some(c => c.nom === 'chasseur')) { const c = vivantes.filter(x => TERRE(x.h) && x.m >= 0.05 && x.m <= 40 && x.veg < 0.33).sort((a, b) => b.tot - a.tot)[0]; if (c) choix.push({ nom: 'chasseur', ...c }); }
pick('brouteur lourd', x => x.veg >= 0.66 && x.m >= 5 && !choix.some(c => c.lg.id === x.lg.id));

const graines = (base, n) => Array.from({ length: n }, (_, k) => C.graineDe(base, 'j0', k));
// une vie : des expériences qui apprennent, ses poids (et, avec la peur, ses valeurs) gardés de l'une à l'autre. Rend { w, va }
function vie(x, w0, fait, n, base, va0 = null) {
  const D = x.v.D, h = x.h, comm = M.communautes[h] || [];
  let w = Float64Array.from(w0.w || w0), va = PEUR ? (va0 || w0.va || [0, 0, 0, 0]) : null;
  graines(base, n).forEach((g, k) => { const r = K.experience(x.v.genome, D, h, L, comm, g, k % 2 === 1, { conditions: M.conditions[h], apprendre: D.plasticite, poids: w, garder: true, joueur: fait ? { fait } : null, peur: PEUR, valeurs: va }); w = r.poids; if (PEUR) va = r.valeurs; });
  return { w, va };
}
// l'épreuve, sans apprendre : devant un joueur (fait), ou sans joueur (fait null : ce qu'elle prend à manger)
function test(x, cerveau, base, n = 16, fait = 'approche') {
  const z = () => ({ d: 0, n: 0, proche: 0, coups: 0, appats: 0, prises: 0, fuites: 0, fuite: 0, echappe: 0, epreuves: 0 });
  const D = x.v.D, h = x.h, comm = M.communautes[h] || [], o = { jour: z(), nuit: z() };
  const w = cerveau.w || cerveau, va = PEUR ? cerveau.va || [0, 0, 0, 0] : null;
  for (const g of graines(base, n)) for (const nuit of [false, true]) {
    const r = K.experience(x.v.genome, D, h, L, comm, g, nuit, { conditions: M.conditions[h], poids: w, joueur: fait ? { fait } : null, peur: PEUR, valeurs: va }), j = r.st.joueur || {}, t = o[nuit ? 'nuit' : 'jour'];
    t.d += j.d || 0; t.n += j.n || 0; t.proche += j.proche || 0; t.coups += j.coups || 0; t.appats += j.appats || 0; t.prises += r.st.captures.plante + r.st.captures.insecte + r.st.captures.proie;
    t.epreuves++; if (j.fuite != null) { t.fuites++; t.fuite += j.fuite; } if (j.echappe != null) t.echappe++;
  }
  const f = t => ({ d: t.n ? +(t.d / t.n).toFixed(3) : null, proche: t.n ? +(t.proche / t.n).toFixed(3) : null, coups: t.coups, appats: t.appats, prises: t.prises,
    fuite: t.fuites ? +(t.fuite / t.fuites).toFixed(2) : null, fuites: t.fuites, echappe: t.echappe, epreuves: t.epreuves });
  return { jour: f(o.jour), nuit: f(o.nuit) };
}
const amp = (c, w0) => +K.ampleur(Array.from(c.w).map((v, i) => v - w0[i])).toFixed(4), vals = c => c.va ? c.va.map(x => +x.toFixed(3)) : null;

const pops = []; for (const v of M.variantes) if (!v.morte) v.N.forEach((n, z) => { if (n > 0) pops.push([v.lignee + ':' + z, n]); });
const parPop = new Map(); for (const [k, n] of pops) parPop.set(k, (parPop.get(k) || 0) + n);
const eff = [...parPop.values()].filter(n => n >= 1);
const echelle = { populations: eff.length, mediane: Math.round(q(eff, 0.5)), q10: Math.round(q(eff, 0.1)), q90: Math.round(q(eff, 0.9)), sous1000: eff.filter(n => n < 1000).length };
console.log('échelle', JSON.stringify(echelle));
const sortie = { cycle: M.cycle, graine: M.graine, peur: PEUR, plasticite: plast, echelle, betes: [] };
for (const x of choix) {
  const G = x.v.genome, w0 = G.cerveau, b = { nom: x.nom, lignee: x.lg.nom, id: x.lg.id, masse: +x.m.toFixed(2), vegetal: +x.veg.toFixed(2), habitat: x.h, plasticite: x.pl, vies: {} };
  b.naif = test(x, w0, 'test');
  for (const n of [2, 10, 40]) {
    const sans = vie(x, w0, null, n, 'vie'), frappe = vie(x, w0, 'frappe', n, 'vie'), nourrit = vie(x, w0, 'nourrit', n, 'vie');
    b.vies[n] = { sans: test(x, sans, 'test'), frappe: test(x, frappe, 'test'), nourrit: test(x, nourrit, 'test'),
      ampleur: { sans: amp(sans, w0), frappe: amp(frappe, w0) }, valeurs: { sans: vals(sans), frappe: vals(frappe), nourrit: vals(nourrit) } };
  }
  // devant un joueur qui frappe : le naïf, et après 40 expériences
  b.frappeNaif = test(x, w0, 'test', 16, 'frappe');
  b.frappeApres = test(x, vie(x, w0, 'frappe', 40, 'vie'), 'test', 16, 'frappe');
  // devant un joueur qui nourrit : le naïf, après 40 expériences sans joueur, après 40 où on l'a nourrie (les appâts pris)
  b.nourritNaif = test(x, w0, 'test', 16, 'nourrit');
  b.nourritSans = test(x, vie(x, w0, null, 40, 'vie'), 'test', 16, 'nourrit');
  b.nourritApres = test(x, vie(x, w0, 'nourrit', 40, 'vie'), 'test', 16, 'nourrit');
  // ce qu'elle prend à manger sans joueur : naïve, et après 40 expériences sans joueur (avec la peur : ce que ses valeurs changent à sa quête)
  b.queteNaif = test(x, w0, 'test', 16, null); b.queteApres = test(x, vie(x, w0, null, 40, 'vie'), 'test', 16, null);
  // LA TRADITION, sur des générations : chaque cycle, un jeune grandit (deux expériences, le jour puis la nuit), parti de son génome
  // et de la tradition (imitation × tradition) ; un joueur qui frappe dans la moitié de ses expériences (cycles 0 à 59), puis plus
  // rien (60 à 119) ; la tradition suit ce que ses adultes ont appris (monde.js : un dixième par cycle)
  { const pl = x.v.D.plasticite, rho = 0.1, NP = w0.length; let t = new Float64Array(NP), tv = [0, 0, 0, 0]; const suivi = [];
    for (let c = 0; c < 120; c++) {
      const w = Float64Array.from(w0); for (let i = 0; i < NP; i++) w[i] = w0[i] + pl.imitation * t[i];
      const fait = c < 60 ? 'frappe' : null;
      let wv = w, va = PEUR ? tv.slice() : null;   // (la peur des siens : entière, cognition.js, grandir)
      for (let k = 0; k < 2; k++) { const r = K.experience(G, x.v.D, x.h, L, M.communautes[x.h] || [], C.graineDe('gen', c, k), k === 1, { conditions: M.conditions[x.h], apprendre: pl, poids: wv, garder: true, joueur: fait && (c + k) % 2 === 0 ? { fait } : null, peur: PEUR, valeurs: va }); wv = r.poids; if (PEUR) va = r.valeurs; }
      for (let i = 0; i < NP; i++) t[i] = (1 - rho) * t[i] + rho * (wv[i] - w0[i]);
      if (PEUR) tv = tv.map((v, i) => (1 - rho) * v + rho * va[i]);
      if (c % 10 === 9) { const wj = Float64Array.from(w0); for (let i = 0; i < NP; i++) wj[i] = w0[i] + pl.imitation * t[i];
        const jeune = { w: wj, va: PEUR ? tv.slice() : null }, tt = test(x, jeune, 'test', 8, 'frappe'), ta = test(x, jeune, 'test', 8, 'approche');
        suivi.push({ c: c + 1, ampleur: +K.ampleur(Array.from(t)).toFixed(4), valeurs: PEUR ? tv.map(v => +v.toFixed(3)) : null, coups: tt.jour.coups + tt.nuit.coups, d: ta.jour.d, dNuit: ta.nuit.d, echappe: ta.jour.echappe + ta.nuit.echappe, epreuves: ta.jour.epreuves + ta.nuit.epreuves }); }
    }
    b.tradition = suivi; }
  console.log(JSON.stringify(b));
  sortie.betes.push(b);
}
if (SORTIE) fs.writeFileSync(SORTIE, JSON.stringify(sortie, null, 1) + '\n');
