// Orvane V2, prototype — LE JUGE DU LOT H (loth.js) : la flore
// Les critères du lot H sont écrits dans protocole.json (version 10) avant que tournent les séries qu'ils jugent. Ce script les
// applique aux trois séries (leur instantané du cycle 2 000, et leurs états entiers : celui de la fin, et celui du cycle 1 000, gardés
// par reprise.js), puis aux ablations (la végétation écrite d'avance, sans feu, des plantes qui n'évoluent pas, les chaînes du lot G).
//   node v2/loth.js --series resultats/lot-h/graine-1.json,… --etats <états du cycle 2 000> --etats1000 <états du cycle 1 000>
//        --ablations resultats/lot-h/ablations [--etats-ablations <dossier : abl-sans-feu-1.v2…>] [--notes x.md]
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./ecologie.js'), FL = require('./flore.js'), Rp = require('./reprise.js'), Lg = require('./lotg.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const FAMILLES = ['rampeur', 'brouteur', 'chasseur'];
const mediane = t => { if (!t.length) return null; const b = t.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
// la corrélation de rang (Spearman), les ex æquo à leur rang moyen
function spearman(x, y) {
  const rangs = v => { const o = v.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), r = new Array(v.length); for (let i = 0; i < o.length;) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2; i = j + 1; } return r; };
  const rx = rangs(x), ry = rangs(y), n = x.length, mx = rx.reduce((s, v) => s + v, 0) / n, my = ry.reduce((s, v) => s + v, 0) / n;
  let c = 0, vx = 0, vy = 0; for (let i = 0; i < n; i++) { c += (rx[i] - mx) * (ry[i] - my); vx += (rx[i] - mx) ** 2; vy += (ry[i] - my) ** 2; }
  return vx && vy ? c / Math.sqrt(vx * vy) : 0;
}
// l'indice d'aridité d'une zone (la pluie de l'année sur ce que l'air peut évaporer : flore.js, axes), d'après ses normales
const aridite = (M, i) => { const l = M.pop.lieux[i]; return FL.axes(l, M.carte.zones[i], M.L, 0).ai; };
const tAnnuelle = (M, i) => M.pop.lieux[i].t.reduce((s, x) => s + x, 0) / 12;

function juger(fichiers, etats, etats1000, ablations, etatsAbl) {
  const p = require('./protocole.js').charger(), S = fichiers.map(lire);
  const L = [`Protocole version ${p.version} (\`${p.empreinte.slice(0, 12)}\`), séries : ${fichiers.join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |'];
  const ligne = (v, id, txt) => L.push(`| ${v} | ${id} | ${p.tests[id].nature} | ${txt} |`);
  const g = R => R.meta.graine, f2 = x => x == null ? '—' : (Math.round(x * 100) / 100).toString();
  const Me = etats ? etats.map(f => Rp.reprendre(fs.readFileSync(f, 'utf8'))) : null;
  const portDe = (R, id) => (R.instantane.herbier.lignees.find(x => x.id === id) || {}).port;
  // les plantes que le climat permet
  {
    const s = p.tests['plantes-ports'].seuils;
    const par = S.map(R => {
      const Z = R.instantane.carte.zones, H = R.instantane.herbier, place = (i, port) => H.zones[i].filter(q => portDe(R, q.lignee) === port).reduce((t, q) => t + q.place, 0);
      const froid = Z.filter(z => ['glacier', 'sommets', 'toundra', 'desert'].includes(z.habitat)), deserts = Z.filter(z => z.habitat === 'desert'), eaux = Z.filter(z => ['marais', 'mangrove'].includes(z.habitat));
      const arbres = froid.length ? froid.reduce((t, z) => t + place(z.id, 'arbre'), 0) / froid.length : 0;
      const succ = deserts.length ? deserts.filter(z => place(z.id, 'succulente') > 0).length / deserts.length : 1, ros = eaux.length ? eaux.filter(z => place(z.id, 'roseau') > 0).length / eaux.length : 1;
      return { g: g(R), arbres, succ, ros, n: [froid.length, deserts.length, eaux.length], ok: arbres < s.arbres_max && succ >= s.succulentes_desert && ros >= s.roseaux_eau };
    });
    const n = par.filter(x => x.ok).length;
    ligne(n === 3 ? '✓' : n === 2 ? '≈' : '✗', 'plantes-ports', par.map(x => `graine ${x.g} : des arbres à ${f2(x.arbres)} de place dans ${x.n[0]} zones froides ou de désert, des succulentes dans ${Math.round(100 * x.succ)} % de ${x.n[1]} déserts, des roseaux dans ${Math.round(100 * x.ros)} % de ${x.n[2]} marais et mangroves`).join(' · '));
  }
  // le couvert suit la pluie
  if (Me) {
    const s = p.tests['couvert-pluie'].seuils, x = [], y = [];
    for (const M of Me) M.carte.zones.forEach((z, i) => { x.push(z.couvert); y.push(aridite(M, i)); });
    const r = spearman(x, y);
    ligne(r >= s.rho_min ? '✓' : r >= s.rho_presque ? '≈' : '✗', 'couvert-pluie', `la corrélation de rang du couvert et de l'indice d'aridité, sur les ${x.length} zones des trois séries : ${f2(r)}`);
  }
  // la défense suit le broutage
  {
    const s = p.tests['defense-broutage'].seuils, x = [], y = [];
    for (const R of S) for (const z of R.instantane.carte.zones) if (z.broutee > 0 && z.defense != null) { x.push(z.broutee); y.push(z.defense); }
    const r = x.length > 5 ? spearman(x, y) : 0, mb = mediane(x), md = mediane(y);
    ligne(r >= s.rho_min ? '✓' : r >= s.rho_presque ? '≈' : '✗', 'defense-broutage', `sur ${x.length} zones où l'on broute (médiane : ${(100 * (mb || 0)).toFixed(2)} % de la pousse broutée, une défense de ${f2(md)}), la corrélation de rang du broutage et de la défense : ${f2(r)}`);
  }
  // la succession après le feu
  if (Me) {
    const s = p.tests['succession-feu'].seuils;
    const par = Me.map(M => {
      const F = (M.flore.suivis || []).filter(x => x.avant.arbre >= s.arbres_avant_min && x.apres6 && x.apres24 && x.apres120);
      const chute = mediane(F.map(x => x.apres6.arbre / x.avant.arbre)), herbe = mediane(F.map(x => x.apres24.herbe - x.avant.herbe)), retour = mediane(F.map(x => x.apres120.arbre / x.avant.arbre));
      return { g: M.graine, n: F.length, tous: (M.flore.suivis || []).length, chute, herbe, retour, ordre: F.length > 0 && chute < s.chute_max && herbe > 0, revient: F.length > 0 && retour >= s.retour_min };
    });
    const pleins = par.filter(x => x.ordre && x.revient).length, ordres = par.filter(x => x.ordre).length;
    ligne(pleins >= s.series_min ? '✓' : ordres >= s.series_min ? '≈' : '✗', 'succession-feu', par.map(x => `graine ${x.g} : ${x.n} feux suivis d'une zone boisée (sur ${x.tous}) ; en médiane, 6 mois après, les arbres à ${Math.round(100 * (x.chute ?? 0))} % de leur place ; 24 mois après, les herbes à ${x.herbe == null ? '—' : (x.herbe >= 0 ? '+' : '') + f2(x.herbe)} ; 120 mois après, les arbres à ${Math.round(100 * (x.retour ?? 0))} %`).join(' · '));
  }
  // le feu garde les savanes ouvertes (au cycle 1 000, contre l'ablation sans feu)
  if (etats1000 && etatsAbl) {
    const s = p.tests['feu-savane'].seuils;
    const par = etats1000.map(f => {
      const M = Rp.reprendre(fs.readFileSync(f, 'utf8')), fa = path.join(etatsAbl, `abl-sans-feu-${M.graine}.v2`);
      if (!fs.existsSync(fa)) return { g: M.graine, manque: true };
      const A = Rp.reprendre(fs.readFileSync(fa, 'utf8'));
      const sav = X => X.carte.zones.map((z, i) => i).filter(i => tAnnuelle(X, i) > s.T_min && aridite(X, i) >= s.aridite[0] && aridite(X, i) <= s.aridite[1]);
      const zs = sav(M), za = sav(A), moy = (X, z) => z.length ? z.reduce((t, i) => t + X.carte.zones[i].couvert, 0) / z.length : null;
      const cM = moy(M, zs), cA = moy(A, za);
      return { g: M.graine, n: zs.length, na: za.length, cM, cA, baisse: cA > 0 ? 1 - cM / cA : 0, cycles: [M.cycle, A.cycle] };
    });
    const n = par.filter(x => !x.manque && x.baisse >= s.baisse_min).length;
    ligne(n === 3 ? '✓' : n === 2 ? '≈' : '✗', 'feu-savane', par.map(x => x.manque ? `graine ${x.g} : l'ablation manque` : `graine ${x.g} : ${x.n} zones au climat de savane, un couvert de ${f2(x.cM)} avec le feu contre ${f2(x.cA)} sans (${x.na} zones), ${Math.round(100 * x.baisse)} % de moins (cycles ${x.cycles.join(' et ')})`).join(' · '));
  }
  // la biomasse animale, contre la végétation écrite d'avance
  if (ablations) {
    const s = p.tests['biomasse-flore'].seuils;
    const moy = R => { const H = R.historique.filter(h => h.c >= 500 && h.c <= 1000); return H.reduce((t, h) => t + h.biomasse, 0) / H.length; };
    const par = S.map(R => { const f = path.join(ablations, `production-graine-${g(R)}.json`); if (!fs.existsSync(f)) return { g: g(R), manque: true }; const A = lire(f), b = moy(R), ba = moy(A); return { g: g(R), b, ba, r: b / ba }; });
    const n = par.filter(x => !x.manque && x.r <= s.facteur && x.r >= 1 / s.facteur).length;
    ligne(n === 3 ? '✓' : n === 2 ? '≈' : '✗', 'biomasse-flore', par.map(x => x.manque ? `graine ${x.g} : l'ablation manque` : `graine ${x.g} : ${Math.round(x.b / 1000).toLocaleString('fr-FR')} t avec les plantes, ${Math.round(x.ba / 1000).toLocaleString('fr-FR')} t sans (× ${f2(x.r)})`).join(' · '));
  }
  // la parité des plantes
  {
    const s = p.tests['plantes-parite'].seuils;
    const par = S.map(R => {
      const H = R.instantane.herbier, Z = R.instantane.carte.zones, parH = {};
      Z.forEach(z => { const t = parH[z.habitat] || (parH[z.habitat] = new Set()); for (const q of H.zones[z.id]) t.add(q.lignee); });
      return { g: g(R), monde: H.lignees.length, med: mediane(Object.values(parH).map(t => t.size)), parZone: mediane(H.zones.map(z => z.length)) };
    });
    const n = par.filter(x => x.monde >= s.monde_min && x.med >= s.par_habitat_min).length, un = par.filter(x => x.monde >= s.monde_min || x.med >= s.par_habitat_min).length;
    ligne(n === 3 ? '✓' : un === 3 ? '≈' : '✗', 'plantes-parite', par.map(x => `graine ${x.g} : ${x.monde} lignées de plantes vivantes ; par habitat, une médiane de ${x.med} ; par zone, ${x.parZone}`).join(' · '));
  }
  // les deux validations du lot G, rejouées
  {
    const s = p.tests['habitats-riches-h'].seuils;
    const par = S.map(R => { const h = {}; for (const z of R.instantane.carte.zones) h[z.habitat] = (h[z.habitat] || 0) + 1; return { g: g(R), n: Object.values(h).filter(n => n >= s.zones_min).length, tous: Object.keys(h).length, h }; });
    const v = par.every(x => x.n >= s.habitats_min) ? '✓' : par.every(x => x.n >= s.habitats_presque) ? '≈' : '✗';
    ligne(v, 'habitats-riches-h', par.map(x => `graine ${x.g} : ${x.n} habitats sur au moins ${s.zones_min} zones (${x.tous} en tout : ${Object.entries(x.h).sort((q, r) => r[1] - q[1]).map(([k, n]) => `${k} ${n}`).join(', ')})`).join(' · '));
  }
  if (Me) {
    const s = p.tests['isolement-h'].seuils;
    const par = Me.map(M => { const r = Lg.regions(M, s.passage_min); return { g: M.graine, r, n: r.filter(x => x >= s.zones_min).length, grandes: r.filter(x => x >= s.grandes).length }; });
    const ok = par.filter(x => x.n >= s.regions_min).length;
    ligne(ok === 3 ? '✓' : ok === 2 ? '≈' : '✗', 'isolement-h', par.map(x => `graine ${x.g} : ${x.n} régions d'au moins ${s.zones_min} zones, dont ${x.grandes} de plus de ${s.grandes} (${x.r.slice(0, 5).join(', ')}${x.r.length > 5 ? '…' : ''} zones)`).join(' · '));
  }
  // les garde-fous
  {
    const s = p.tests['cout-flore'].seuils;
    const par = S.map(R => ({ g: g(R), s: R.meta.duree_s / (R.meta.cycles - (R.meta.repris_au || 0)), mo: R.meta.memoire_max_mo }));
    ligne(par.every(x => x.s < s.s_max) ? '✓' : '✗', 'cout-flore', par.map(x => `graine ${x.g} : ${f2(x.s)} s par cycle${x.mo ? `, ${x.mo} Mo au plus haut` : ''}`).join(' · '));
    const fam = S.map(R => ({ g: g(R), f: FAMILLES.filter(f => R.instantane.lignees.some(l => l.famille === f)) }));
    const okf = fam.filter(x => x.f.length === 3).length;
    ligne(okf === 3 ? '✓' : okf === 2 ? '≈' : '✗', 'fondateurs-h', fam.map(x => `graine ${x.g} : ${x.f.length === 3 ? 'les trois familles' : 'il reste ' + (x.f.join(', ') || 'aucune')}`).join(' · '));
  }
  return L.join('\n');
}

// LES ABLATIONS : chaque condition contre les séries, au cycle 1 000 (et en moyenne sur les cycles 500 à 1 000)
function ablations(dossier, refs) {
  const R0 = (refs || []).map(lire), fichiers = fs.readdirSync(dossier).filter(f => f.endsWith('.json')).sort();
  const L = ['| condition | graine | lignées animales (moyenne des cycles 500 à 1 000) | spéciations · extinctions | habitats au cycle 1 000 (sur 3 zones au moins) | forêt · taïga · paysages ouverts | biomasse animale (moyenne) | plantes vivantes · feux |', '| --- | --- | --- | --- | --- | --- | --- | --- |'];
  const mesure = R => {
    const H = R.historique.filter(h => h.c >= 500 && h.c <= 1000), h = R.historique.find(x => x.c === 1000) || R.historique[R.historique.length - 1];
    const m = k => H.reduce((t, x) => t + x[k], 0) / H.length, hab = h.habitats || {}, fl = (h.ecologie || {}).flore;
    const sp = R.journal.filter(e => e.type === 'speciation' && e.cycle <= 1000).length, ex = R.journal.filter(e => e.type === 'extinction' && e.cycle <= 1000).length;
    return { lignees: m('lignees'), sp, ex, hab: Object.keys(hab).length, hab3: Object.values(hab).filter(n => n >= 3).length, foret: hab.foret || 0, taiga: hab.taiga || 0,
      ouverts: ['steppe', 'prairie', 'maquis', 'savane', 'lande'].reduce((t, k) => t + (hab[k] || 0), 0), bio: m('biomasse'), plantes: fl ? fl.lignees : null, feux: fl ? fl.feux : null };
  };
  const ecrire = (nom, R) => { const x = mesure(R); L.push(`| ${nom} | ${R.meta.graine} | ${x.lignees.toFixed(1)} | ${x.sp} · ${x.ex} | ${x.hab} (${x.hab3}) | ${x.foret} · ${x.taiga} · ${x.ouverts} | ${(x.bio / 1e9).toFixed(2)} Mt | ${x.plantes ?? '—'} · ${x.feux ?? '—'} |`); };
  for (const R of R0) ecrire('les plantes (la référence)', R);
  for (const f of fichiers) ecrire(f.replace(/-graine-\d+\.json$/, ''), lire(path.join(dossier, f)));
  return L.join('\n');
}

if (require.main === module) {
  const out = [], liste = k => arg(k) ? arg(k).split(',') : null;
  if (arg('--series')) out.push(juger(liste('--series'), liste('--etats'), liste('--etats1000'), arg('--ablations'), arg('--etats-ablations')));
  if (arg('--ablations')) out.push(ablations(arg('--ablations'), liste('--series')));
  const md = out.join('\n\n');
  if (arg('--notes')) fs.writeFileSync(arg('--notes'), md + '\n'); else console.log(md);
}
module.exports = { juger, ablations, spearman };
