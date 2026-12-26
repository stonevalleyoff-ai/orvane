// Orvane V2, prototype — LE JUGE DU LOT M (lotm.js) : les eaux
// Les critères du lot M sont écrits dans protocole.json (version 11) avant que tournent les séries qu'ils jugent. Ce script les
// applique aux trois séries (leur rapport, et leur état entier au cycle 2 000, gardé par reprise.js), puis aux ablations.
//   node v2/lotm.js --series resultats/lot-m/graine-1.json,… --etats <états du cycle 2 000>
//        --ablations resultats/lot-m/ablations [--etats-ablations <dossier des états des ablations>] [--notes x.md]
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./ecologie.js'), FL = require('./flore.js'), Rp = require('./reprise.js'), Cl = require('./climat.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const TERRE = ['rampeur', 'brouteur', 'chasseur'], EAU = ['brouteur-eau', 'chasseur-eau', 'fouilleur'];
const mediane = t => { if (!t.length) return null; const b = t.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const f2 = x => x == null ? '—' : (Math.round(x * 100) / 100).toString();
const famille = (M, lg) => { let l = lg; while (l && l.parent) l = M.lignees.find(x => x.id === l.parent); return l ? l.ancetre : null; };

// ce qu'on perd par kilomètre de montée (la médiane des zones au-dessus de 2 000 m)
function gradient(M) {
  const Z = M.carte.zones, am = M.L.altitude_m, g = [];
  for (const z of Z) {
    const alt = z.altitude * am; if (alt < 2000) continue;
    const bas = Z.filter(w => Math.abs(w.latitude - z.latitude) < 2.6 && w.altitude * am < 500); if (!bas.length) continue;
    const Tb = bas.reduce((t, w) => t + w.annuel.T, 0) / bas.length, ab = bas.reduce((t, w) => t + w.altitude * am, 0) / bas.length;
    g.push((Tb - z.annuel.T) / ((alt - ab) / 1000));
  }
  return { g: mediane(g), n: g.length };
}
// les bêtes de chaque habitat (les lieux de la terre et des eaux)
function betesParHabitat(M) {
  const h = {}, Li = E.lieuxDe(M);
  for (const v of M.variantes) if (!v.morte) v.N.forEach((n, i) => { if (n > 0) h[Li[i].habitat] = (h[Li[i].habitat] || 0) + n; });
  return h;
}

function juger(fichiers, etats, ablations) {
  const p = require('./protocole.js').charger(), S = fichiers.map(lire), Me = etats.map(f => Rp.reprendre(fs.readFileSync(f, 'utf8')));
  const L = [`Protocole version ${p.version} (\`${p.empreinte.slice(0, 12)}\`), séries : ${fichiers.join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |'];
  const ligne = (v, id, txt) => L.push(`| ${v} | ${id} | ${p.tests[id].nature} | ${txt} |`);
  const trois = (n, total = 3) => n === total ? '✓' : n === total - 1 ? '≈' : '✗';
  // les montagnes
  {
    const s = p.tests['montagnes-m'].seuils, par = Me.map(M => { const x = gradient(M); return { graine: M.graine, g: x.g, n: x.n }; });
    const ok = par.filter(x => x.g != null && x.g >= s.gradient_min && x.g <= s.gradient_max).length;
    ligne(trois(ok), 'montagnes-m', par.map(x => `graine ${x.graine} : ${f2(x.g)} °C par km (${x.n} zones au-dessus de 2 000 m)`).join(' · '));
  }
  // le climat des plaines, et l'Arctique
  {
    const s = p.tests['climat-plaines-m'].seuils;
    const par = Me.map(M => {
      const B = Cl.bandes([M.carte], M.L).filter(b => b.n), justes = B.filter(b => b.Tplaines != null && Math.abs(b.Tplaines - b.Tref) <= s.tolerance).length, arc = B.find(b => b.lat === 67.5);
      return { g: M.graine, justes, n: B.length, arctique: arc ? arc.Tplaines : null };
    });
    const v = par.every(x => x.justes >= s.bandes_min && x.arctique != null && x.arctique < s.arctique_max) ? '✓' : par.every(x => x.justes >= s.bandes_presque) ? '≈' : '✗';
    ligne(v, 'climat-plaines-m', par.map(x => `graine ${x.g} : les plaines dans ${x.justes} bandes sur ${x.n}, ${f2(x.arctique)} °C par 67,5°`).join(' · '));
  }
  // la banquise
  {
    const s = p.tests['banquise-m'].seuils;
    const par = Me.map(M => { const ms = M.carte.mers || []; return { g: M.graine, nord: ms.filter(m => m.latitude > s.nord && m.annuel.glace > s.glace_min).length, sud: ms.filter(m => m.latitude < s.sud && m.annuel.glace > 0).length, max: Math.max(0, ...ms.map(m => m.annuel.glace)) }; });
    ligne(trois(par.filter(x => x.nord > 0 && x.sud === 0).length), 'banquise-m', par.map(x => `graine ${x.g} : ${x.nord} zones de mer gelées une part de l'année au nord de 62° (la plus gelée : ${f2(x.max)}), ${x.sud} au sud de 50°`).join(' · '));
  }
  // les habitats de terre
  {
    const s = p.tests['habitats-riches-m'].seuils;
    const par = Me.map(M => { const h = {}; for (const z of M.carte.zones) h[z.habitat] = (h[z.habitat] || 0) + 1; return { g: M.graine, n: Object.values(h).filter(n => n >= s.zones_min).length, h }; });
    const v = par.every(x => x.n >= s.habitats_min) ? '✓' : par.every(x => x.n >= s.habitats_presque) ? '≈' : '✗';
    ligne(v, 'habitats-riches-m', par.map(x => `graine ${x.g} : ${x.n} habitats sur au moins ${s.zones_min} zones (${Object.entries(x.h).sort((q, r) => r[1] - q[1]).map(([k, n]) => `${k} ${n}`).join(', ')})`).join(' · '));
  }
  // les habitats d'eau habités
  {
    const s = p.tests['habitats-eau-m'].seuils;
    const par = Me.map(M => { const h = betesParHabitat(M), eaux = Object.entries(h).filter(([k, n]) => E.EAUX.has(k) && n >= s.betes_min); return { g: M.graine, n: eaux.length, eaux }; });
    const v = par.every(x => x.n >= s.habitats_min) ? '✓' : par.every(x => x.n >= s.habitats_presque) ? '≈' : '✗';
    ligne(v, 'habitats-eau-m', par.map(x => `graine ${x.g} : ${x.n} habitats d'eau habités (${x.eaux.sort((q, r) => r[1] - q[1]).map(([k, n]) => `${k} ${Math.round(n).toLocaleString('fr-FR')}`).join(', ')})`).join(' · '));
  }
  // la vie des eaux
  {
    const s = p.tests['vie-des-eaux-m'].seuils;
    const par = Me.map(M => {
      const Li = E.lieuxDe(M), vivantes = M.lignees.filter(l => !l.eteinte), fam = new Set();
      let bioEau = 0, bioTerre = 0, surtoutEau = 0;
      for (const lg of vivantes) {
        let e = 0, t = 0;
        for (const v of M.variantes) if (!v.morte && v.lignee === lg.id) v.N.forEach((n, i) => { if (Li[i].eau) { e += n; bioEau += n * v.D.m; } else { t += n; bioTerre += n * v.D.m; } });
        if (e + t > 0) { if (EAU.includes(famille(M, lg))) fam.add(famille(M, lg)); if (e > t) surtoutEau++; }
      }
      return { g: M.graine, fam: [...fam], bioEau, bioTerre, surtoutEau, n: vivantes.length };
    });
    ligne(trois(par.filter(x => x.fam.length >= s.familles_min).length), 'vie-des-eaux-m', par.map(x => `graine ${x.g} : ${x.fam.length ? x.fam.join(', ') : 'aucune famille d\'eau'} ; ${(x.bioEau / 1e9).toFixed(2)} Mt dans l'eau contre ${(x.bioTerre / 1e9).toFixed(2)} à terre ; ${x.surtoutEau} lignées sur ${x.n} vivent surtout dans l'eau`).join(' · '));
  }
  // les bassins
  {
    const s = p.tests['bassins-m'].seuils;
    const par = S.map((R, k) => {
      const M = Me[k], sp = R.journal.filter(e => e.type === 'speciation'), eau = sp.filter(e => { const lg = M.lignees.find(x => x.id === e.lignee); return lg && EAU.includes(famille(M, lg)); });
      return { g: R.meta.graine, n: eau.filter(e => e.chevauchement < s.chevauchement_max).length, tous: eau.length };
    });
    const ok = par.filter(x => x.n > 0).length;
    ligne(ok >= s.series_min ? '✓' : ok === 1 ? '≈' : '✗', 'bassins-m', par.map(x => `graine ${x.g} : ${x.n} séparations entre eaux presque disjointes (sur ${x.tous} dans les familles d'eau)`).join(' · '));
  }
  // les ports (le critère du lot H, rejoué)
  {
    const s = p.tests['plantes-ports-m'].seuils;
    const par = S.map(R => {
      const Z = R.instantane.carte.zones, H = R.instantane.herbier, portDe = id => (H.lignees.find(x => x.id === id) || {}).port, place = (i, port) => H.zones[i].filter(q => portDe(q.lignee) === port).reduce((t, q) => t + q.place, 0);
      const froid = Z.filter(z => ['glacier', 'sommets', 'toundra', 'desert'].includes(z.habitat)), deserts = Z.filter(z => z.habitat === 'desert'), eaux = Z.filter(z => ['marais', 'mangrove'].includes(z.habitat));
      const arbres = froid.length ? froid.reduce((t, z) => t + place(z.id, 'arbre'), 0) / froid.length : 0;
      const succ = deserts.length ? deserts.filter(z => place(z.id, 'succulente') > 0).length / deserts.length : 1, ros = eaux.length ? eaux.filter(z => place(z.id, 'roseau') > 0).length / eaux.length : 1;
      return { g: R.meta.graine, arbres, succ, ros, n: [froid.length, deserts.length, eaux.length], ok: arbres < s.arbres_max && succ >= s.succulentes_desert && ros >= s.roseaux_eau };
    });
    ligne(trois(par.filter(x => x.ok).length), 'plantes-ports-m', par.map(x => `graine ${x.g} : des arbres à ${f2(x.arbres)} de place dans ${x.n[0]} zones froides ou de désert, des succulentes dans ${Math.round(100 * x.succ)} % de ${x.n[1]} déserts, des roseaux dans ${Math.round(100 * x.ros)} % de ${x.n[2]} marais et mangroves`).join(' · '));
  }
  // la succession (le critère du lot H, rejoué sur des feux d'après le cycle 500, sans les zones que le feu reprend)
  {
    const s = p.tests['succession-feu-m'].seuils;
    const par = Me.map(M => {
      const T = (M.flore.suivis || []).filter(x => x.cycle >= s.depuis), refeu = x => T.some(y => y !== x && y.zone === x.zone && y.cycle > x.cycle && y.cycle <= x.cycle + 120);
      const boises = T.filter(x => x.avant.arbre >= s.arbres_avant_min && x.apres6 && x.apres24 && x.apres120), F = boises.filter(x => !refeu(x));
      const chute = mediane(F.map(x => x.apres6.arbre / x.avant.arbre)), herbe = mediane(F.map(x => x.apres24.herbe - x.avant.herbe)), retour = mediane(F.map(x => x.apres120.arbre / x.avant.arbre));
      return { g: M.graine, n: F.length, boises: boises.length, tous: T.length, chute, herbe, retour, ordre: F.length > 0 && chute < s.chute_max && herbe > 0, revient: F.length > 0 && retour >= s.retour_min };
    });
    const pleins = par.filter(x => x.ordre && x.revient).length, ordres = par.filter(x => x.ordre).length;
    ligne(pleins >= s.series_min ? '✓' : ordres >= s.series_min ? '≈' : '✗', 'succession-feu-m', par.map(x => `graine ${x.g} : ${x.tous} feux suivis après le cycle ${s.depuis}, ${x.boises} d'une zone boisée, dont ${x.n} que le feu ne reprend pas dans les dix ans ; en médiane, les arbres à ${Math.round(100 * (x.chute ?? 0))} % de leur place 6 mois après, les herbes à ${x.herbe == null ? '—' : (x.herbe >= 0 ? '+' : '') + f2(x.herbe)} 24 mois après, les arbres à ${Math.round(100 * (x.retour ?? 0))} % 120 mois après`).join(' · '));
  }
  // les plantes d'eau
  {
    const s = p.tests['plantes-eau-m'].seuils;
    const par = Me.map(M => {
      const Li = E.lieuxDe(M), viv = new Set(), douce = new Set(), mer = new Set();
      Li.forEach((x, i) => { if (!x.eau) return; for (const q of M.flore.zones[i] || []) { viv.add(q.l); (x.eau === 'mer' ? mer : douce).add(FL.lignee(M.flore, q.l).forme); } });
      return { g: M.graine, n: viv.size, douce: [...douce], mer: [...mer] };
    });
    ligne(trois(par.filter(x => x.n >= s.lignees_min && x.douce.length && x.mer.length).length), 'plantes-eau-m', par.map(x => `graine ${x.g} : ${x.n} lignées de plantes d'eau (douce : ${x.douce.join(', ') || '—'} ; mer : ${x.mer.join(', ') || '—'})`).join(' · '));
  }
  // les garde-fous
  {
    const s = p.tests['cout-m'].seuils, par = S.map(R => ({ g: R.meta.graine, s: R.meta.duree_s / (R.meta.cycles - (R.meta.repris_au || 0)), mo: R.meta.memoire_max_mo }));
    ligne(par.every(x => x.s < s.s_max && (x.mo == null || x.mo < s.memoire_max_mo)) ? '✓' : '✗', 'cout-m', par.map(x => `graine ${x.g} : ${f2(x.s)} s par cycle${x.mo ? `, ${x.mo} Mo au plus haut` : ''}`).join(' · '));
    const fam = S.map(R => ({ g: R.meta.graine, f: TERRE.filter(f => R.instantane.lignees.some(l => l.famille === f)) }));
    ligne(trois(fam.filter(x => x.f.length === 3).length), 'fondateurs-m', fam.map(x => `graine ${x.g} : ${x.f.length === 3 ? 'les trois familles de la terre' : 'il reste ' + (x.f.join(', ') || 'aucune')}`).join(' · '));
  }
  return L.join('\n');
}

// LES ABLATIONS : chaque condition, au cycle 1 000 (et en moyenne sur les cycles 500 à 1 000), contre les séries sur les mêmes cycles
function ablations(dossier, refs) {
  const R0 = (refs || []).map(lire), fichiers = fs.existsSync(dossier) ? fs.readdirSync(dossier).filter(f => f.endsWith('.json')).sort() : [];
  const L = ['| condition | graine | lignées (moyenne des cycles 500 à 1 000) | dont des familles d\'eau, au cycle 1 000 | spéciations · extinctions | habitats de terre au cycle 1 000 (sur 3 zones au moins) | biomasse (moyenne) | température du monde (moyenne) |', '| --- | --- | --- | --- | --- | --- | --- | --- |'];
  const mesure = R => {
    const H = R.historique.filter(h => h.c >= 500 && h.c <= 1000), h = R.historique.find(x => x.c === 1000) || R.historique[R.historique.length - 1];
    const m = f => H.reduce((t, x) => t + f(x), 0) / H.length, hab = h.habitats || {};
    const sp = R.journal.filter(e => e.type === 'speciation' && e.cycle <= 1000).length, ex = R.journal.filter(e => e.type === 'extinction' && e.cycle <= 1000).length;
    // les lignées des familles d'eau au cycle 1 000 : de l'instantané s'il est de ce cycle ; sinon (les séries, au cycle 2 000), de
    // l'historique, chaque lignée rattachée à sa fondatrice par le journal, et la famille de la fondatrice lue dans l'instantané
    let eau = null;
    if (R.instantane && R.instantane.cycle === 1000) eau = R.instantane.lignees.filter(l => EAU.includes(l.famille)).length;
    else if (R.instantane) {
      const par = {}; for (const e of R.journal) if (e.type === 'speciation') par[e.lignee] = e.parent;
      const racine = i => { i = +i; while (par[i] != null) i = par[i]; return i; }, fam = {};
      for (const l of R.instantane.lignees) fam[racine(l.id)] = l.famille;
      eau = Object.entries(h.parLignee || {}).filter(([k, n]) => n > 0 && EAU.includes(fam[racine(k)])).length;
    }
    return { lignees: m(x => x.lignees), eau, sp, ex, hab3: Object.values(hab).filter(n => n >= 3).length, bio: m(x => x.biomasse), T: m(x => (x.climat || {}).T || 0) };
  };
  const ecrire = (nom, R) => { const x = mesure(R); L.push(`| ${nom} | ${R.meta.graine} | ${x.lignees.toFixed(1)} | ${x.eau ?? '—'} | ${x.sp} · ${x.ex} | ${x.hab3} | ${(x.bio / 1e9).toFixed(2)} Mt | ${x.T.toFixed(1)} °C |`); };
  for (const R of R0) ecrire('le lot M (la référence)', R);
  for (const f of fichiers) ecrire(f.replace(/-graine-\d+\.json$/, ''), lire(path.join(dossier, f)));
  return L.join('\n');
}

// LES ABLATIONS, SUR LEUR ÉTAT ENTIER (au cycle 1 000 ; les séries, au cycle 2 000) : la physique et la vie des eaux. La physique se met
// en place en quelques années, les places des plantes en quelques dizaines : les deux cycles se comparent.
//   --etats <états des séries> --etats-ablations <dossier : abl-<condition>-<graine>.v2>
function ablationsEtats(etats, dossier) {
  const L = ['| condition | graine | perdu par km de montée | les plaines de 67,5° | zones de mer gelées au nord de 62° | arbres dans les zones froides ou de désert | lignées des familles d\'eau · leurs bêtes · noyées ou sèches |', '| --- | --- | --- | --- | --- | --- | --- |'];
  const FROIDS = new Set(['glacier', 'sommets', 'toundra', 'desert']);
  const ecrire = (nom, M) => {
    const gr = gradient(M), arc = Cl.bandes([M.carte], M.L).find(b => b.lat === 67.5), ms = M.carte.mers || [];
    const glace = M.carte.mers ? ms.filter(m => m.latitude > 62 && m.annuel.glace > 0.05).length : '— (la mer d\'avant)';
    const zf = M.carte.zones.filter(z => FROIDS.has(z.habitat)), arbres = zf.length ? zf.reduce((t, z) => t + (M.flore ? (M.flore.zones[z.id] || []).filter(q => FL.lignee(M.flore, q.l).port === 'arbre').reduce((u, q) => u + q.b, 0) : 0), 0) / zf.length : null;
    const Li = E.lieuxDe(M); let lgE = 0, nE = 0;
    for (const lg of M.lignees.filter(l => !l.eteinte)) if (EAU.includes(famille(M, lg))) { let n = 0; for (const v of M.variantes) if (!v.morte && v.lignee === lg.id) n += v.N.reduce((t, x) => t + x, 0); if (n > 0) { lgE++; nE += n; } }
    const ev = M.variantes.filter(v => !v.morte && v.evals).flatMap(v => Object.values(v.evals)).map(e => e && e.comportement || {});
    const noy = ev.length ? ev.reduce((t, c) => t + (c.noyes || 0) + (c.seche || 0), 0) / ev.length : null;
    L.push(`| ${nom} | ${M.graine} | ${f2(gr.g)} °C (${gr.n} zones) | ${arc && arc.Tplaines != null ? f2(arc.Tplaines) + ' °C' : '—'} | ${glace} | ${f2(arbres)} | ${lgE} · ${(nE / 1e6).toFixed(0)} millions · ${noy == null ? '—' : f2(noy)} |`);
  };
  for (const f of etats || []) ecrire('le lot M (cycle 2 000)', Rp.reprendre(fs.readFileSync(f, 'utf8')));
  if (dossier && fs.existsSync(dossier)) for (const f of fs.readdirSync(dossier).filter(x => /^abl-.*-\d+\.v2$/.test(x)).sort())
    ecrire(f.replace(/^abl-/, '').replace(/-\d+\.v2$/, ''), Rp.reprendre(fs.readFileSync(path.join(dossier, f), 'utf8')));
  return L.join('\n');
}

if (require.main === module) {
  const out = [], liste = k => arg(k) ? arg(k).split(',') : null;
  if (arg('--series')) out.push(juger(liste('--series'), liste('--etats'), arg('--ablations')));
  if (arg('--ablations')) out.push(ablations(arg('--ablations'), liste('--series')));
  if (arg('--etats-ablations')) out.push(ablationsEtats(liste('--etats'), arg('--etats-ablations')));
  const md = out.join('\n\n');
  if (arg('--notes')) fs.writeFileSync(arg('--notes'), md + '\n'); else console.log(md);
}
module.exports = { juger, ablations, ablationsEtats, gradient };
