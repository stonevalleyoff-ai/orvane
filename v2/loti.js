// Orvane V2, prototype — LE JUGE DU LOT I (loti.js) : la diversité
// Les critères du lot I sont écrits dans protocole.json (version 12) avant que tournent les séries qu'ils jugent. Ce script les
// applique aux trois séries du monde du lot I (W.LOT_I : leur rapport, et leur état entier au cycle 2 000, gardé par reprise.js),
// et, s'il les a, aux mesures du coût (couti.js) et aux ablations.
//   node v2/loti.js --series resultats/lot-i/graine-1.json,… --etats <états du cycle 2 000> [--couts c1.json,…]
//        [--ablations resultats/lot-i/ablations] [--notes x.md]
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./ecologie.js'), Rp = require('./reprise.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const f2 = x => x == null ? '—' : (Math.round(x * 100) / 100).toString();
const V1 = require('./donnees/v1-lignees.json'), REGIME_V1 = new Map(V1.lignees.map(l => [l.nom, l.plan.regime]));

// une lignée : sa fondatrice (en remontant les mères), ses bêtes (zone par zone, dans tous les lieux), sa part végétale (celle de son
// représentant le plus nombreux), sa biomasse
function lignees(M) {
  const par = new Map(M.lignees.map(l => [l.id, l])), fond = lg => { let l = lg; while (l && l.parent) l = par.get(l.parent); return l; };
  const out = [];
  for (const lg of M.lignees) {
    if (lg.eteinte) continue;
    const vs = M.variantes.filter(v => !v.morte && v.lignee === lg.id); if (!vs.length) continue;
    const N = new Float64Array(vs[0].N.length); let bio = 0, top = null, nTop = -1;
    for (const v of vs) { let n = 0; v.N.forEach((x, i) => { N[i] += x; n += x; }); bio += n * v.D.m; if (n > nTop) { nTop = n; top = v; } }
    const tot = N.reduce((t, x) => t + x, 0); if (tot <= 0) continue;
    const veg = top.genome.vegetal ?? 0, f = fond(lg);
    out.push({ id: lg.id, nom: lg.nom, ne: lg.ne || 0, fondatrice: f ? f.nom : null, v1: f ? f.v1 : null, N, tot, bio, veg, regime: veg >= 0.66 ? 'herbivore' : veg < 0.33 ? 'chasseur' : 'omnivore' });
  }
  return out;
}

function juger(fichiers, etats, couts) {
  const p = require('./protocole.js').charger(), S = fichiers.map(lire), Me = etats.map(f => Rp.reprendre(fs.readFileSync(f, 'utf8')));
  const Lg = Me.map(lignees);
  const L = [`Protocole version ${p.version} (\`${p.empreinte.slice(0, 12)}\`), séries : ${fichiers.join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |'];
  const ligne = (v, id, txt) => L.push(`| ${v} | ${id} | ${p.tests[id].nature} | ${txt} |`);
  const trois = (n, total = 3) => n === total ? '✓' : n === total - 1 ? '≈' : '✗';
  // la diversité
  {
    const s = p.tests['diversite-i'].seuils, par = S.map((R, k) => { const h = R.historique[R.historique.length - 1]; return { g: R.meta.graine, n: Lg[k].length, H: h.shannon }; });
    const v = par.every(x => x.n >= s.lignees_min && x.H >= s.shannon_min) ? '✓' : par.every(x => x.n >= s.lignees_presque && x.H >= s.shannon_presque) ? '≈' : '✗';
    ligne(v, 'diversite-i', par.map(x => `graine ${x.g} : ${x.n} lignées animales, un indice de Shannon de ${f2(x.H)}`).join(' · '));
  }
  // les fondateurs de la v1
  {
    const s = p.tests['fondateurs-i'].seuils, par = Lg.map((G, k) => ({ g: Me[k].graine, n: new Set(G.filter(x => x.v1 != null).map(x => x.v1)).size }));
    ligne(trois(par.filter(x => x.n >= s.fondateurs_min).length), 'fondateurs-i', par.map(x => `graine ${x.g} : ${x.n} lignées de la v1 sur 300 ont une descendance vivante`).join(' · '));
  }
  // les chasseurs
  {
    const s = p.tests['chasseurs-i'].seuils;
    const par = Lg.map((G, k) => { const C = G.filter(x => x.regime === 'chasseur'), bC = C.reduce((t, x) => t + x.bio, 0), bA = G.filter(x => x.regime !== 'chasseur').reduce((t, x) => t + x.bio, 0);
      return { g: Me[k].graine, n: C.length, part: bA > 0 ? bC / bA : null, tC: bC / 1e3 }; });
    ligne(trois(par.filter(x => x.n >= s.lignees_min && x.part >= s.part_min && x.part <= s.part_max).length), 'chasseurs-i',
      par.map(x => `graine ${x.g} : ${x.n} lignées de chasseurs, ${Math.round(x.tC).toLocaleString('fr-FR')} t, ${f2(100 * x.part)} % de la biomasse des autres`).join(' · '));
  }
  // les séparations où les barrières séparent
  {
    const s = p.tests['separations-i'].seuils, par = S.map(R => { const sp = R.journal.filter(e => e.type === 'speciation'); return { g: R.meta.graine, n: sp.filter(e => e.chevauchement < s.chevauchement_max).length, tous: sp.length }; });
    ligne(trois(par.filter(x => x.n >= s.separations_min).length), 'separations-i', par.map(x => `graine ${x.g} : ${x.n} séparations entre des lieux presque disjoints (sur ${x.tous})`).join(' · '));
  }
  // la cohabitation : combien de lignées anciennes vivent ensemble dans une zone de terre (la médiane des zones)
  {
    const s = p.tests['cohabitation-i'].seuils;
    const par = Lg.map((G, k) => {
      const Z = Me[k].carte.zones, anciennes = G.filter(x => x.ne <= s.nee_avant);
      const parZone = Z.map(z => anciennes.filter(x => x.N[z.id] >= s.betes_min).length).sort((x, y) => x - y);
      const m = parZone.length ? (parZone.length % 2 ? parZone[parZone.length >> 1] : (parZone[parZone.length / 2 - 1] + parZone[parZone.length / 2]) / 2) : 0;
      return { g: Me[k].graine, m, max: parZone[parZone.length - 1] || 0, anciennes: anciennes.length };
    });
    const v = par.every(x => x.m >= s.mediane_min) ? '✓' : par.every(x => x.m >= s.mediane_presque) ? '≈' : '✗';
    ligne(v, 'cohabitation-i', par.map(x => `graine ${x.g} : ${f2(x.m)} lignées nées avant le cycle ${s.nee_avant} par zone de terre (la médiane ; au plus ${x.max})`).join(' · '));
  }
  // la stabilité de la v1
  {
    const s = p.tests['stabilite-i'].seuils;
    const par = S.map(R => {
      const H = R.historique.slice(-s.fenetre), fin = H[H.length - 1].parLignee || {};
      const ids = Object.keys(fin).filter(id => fin[id] >= s.betes_min && H.every(h => (h.parLignee || {})[id] > 0));
      const stables = ids.filter(id => { const n = H.map(h => h.parLignee[id]); return Math.max(...n) / Math.min(...n) <= s.facteur; });
      return { g: R.meta.graine, part: ids.length ? stables.length / ids.length : null, n: ids.length };
    });
    ligne(trois(par.filter(x => x.part != null && x.part >= s.part_min).length), 'stabilite-i', par.map(x => `graine ${x.g} : ${Math.round(100 * (x.part ?? 0))} % de ${x.n} lignées dans un facteur ${s.facteur} sur ${s.fenetre} cycles`).join(' · '));
  }
  // ce que Lisière peut jouer
  {
    const s = p.tests['lisiere-i'].seuils;
    const par = Me.map((M, k) => {
      const Z = M.carte.zones, parH = {};
      for (const z of Z) (parH[z.habitat] = parH[z.habitat] || []).push(z.id);
      const habs = Object.entries(parH).filter(([, zs]) => zs.length >= s.zones_min), bons = [];
      for (const [h, zs] of habs) {
        const n = x => zs.reduce((t, z) => t + x.N[z], 0);
        const proies = Lg[k].filter(x => x.veg >= 0.33 && n(x) >= s.proie_betes).length, chasseurs = Lg[k].filter(x => x.regime === 'chasseur' && n(x) >= s.chasseur_betes).length;
        if (proies >= s.proies_min && chasseurs >= 1) bons.push(h);
      }
      return { g: M.graine, part: habs.length ? bons.length / habs.length : 0, n: habs.length, manque: habs.map(([h]) => h).filter(h => !bons.includes(h)) };
    });
    ligne(trois(par.filter(x => x.part >= s.part_min).length), 'lisiere-i', par.map(x => `graine ${x.g} : ${Math.round(100 * x.part)} % de ${x.n} habitats de terre ont trois proies et un chasseur${x.manque.length ? ` (manquent : ${x.manque.join(', ')})` : ''}`).join(' · '));
  }
  // le coût, mesuré seul
  {
    const s = p.tests['cout-i'].seuils;
    if (couts && couts.length) {
      const par = couts.map(lire).map(c => ({ g: c.graine, s: c.s_par_cycle, mo: c.memoire_max_mo }));
      ligne(par.every(x => x.s < s.s_max && x.mo < s.memoire_max_mo) ? '✓' : '✗', 'cout-i', par.map(x => `graine ${x.g} : ${f2(x.s)} s par cycle, ${x.mo} Mo au plus haut`).join(' · '));
    } else ligne('—', 'cout-i', 'pas encore mesuré (couti.js)');
  }
  return L.join('\n');
}

// LES ABLATIONS : chaque condition, au cycle 1 000, contre les séries au même cycle
function ablations(dossier, refs) {
  const R0 = (refs || []).map(lire), fichiers = fs.existsSync(dossier) ? fs.readdirSync(dossier).filter(f => f.endsWith('.json')).sort() : [];
  const L = ['| condition | graine | lignées au cycle 1 000 | séparations · extinctions | biomasse (moyenne des cycles 500 à 1 000) | Shannon au cycle 1 000 |', '| --- | --- | --- | --- | --- | --- |'];
  const ecrire = (nom, R) => {
    const H = R.historique.filter(h => h.c >= 500 && h.c <= 1000), h = R.historique.find(x => x.c === 1000) || R.historique[R.historique.length - 1];
    const sp = R.journal.filter(e => e.type === 'speciation' && e.cycle <= 1000).length, ex = R.journal.filter(e => e.type === 'extinction' && e.cycle <= 1000).length;
    L.push(`| ${nom} | ${R.meta.graine} | ${h.lignees} | ${sp} · ${ex} | ${(H.reduce((t, x) => t + x.biomasse, 0) / Math.max(1, H.length) / 1e9).toFixed(2)} Mt | ${f2(h.shannon)} |`);
  };
  for (const R of R0) ecrire('le lot I (la référence)', R);
  for (const f of fichiers) ecrire(f.replace(/-graine-\d+\.json$/, ''), lire(path.join(dossier, f)));
  return L.join('\n');
}

if (require.main === module) {
  const out = [], liste = k => arg(k) ? arg(k).split(',') : null;
  if (arg('--series')) out.push(juger(liste('--series'), liste('--etats'), liste('--couts')));
  if (arg('--ablations')) out.push(ablations(arg('--ablations'), liste('--series')));
  const txt = out.join('\n\n');
  console.log(txt);
  if (arg('--notes')) fs.writeFileSync(arg('--notes'), `# Le lot I, jugé\n\n${txt}\n`);
}
module.exports = { juger, ablations, lignees };
