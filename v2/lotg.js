// Orvane V2, prototype — LE JUGE DU LOT G (lotg.js) : la carte et les habitats
// Les critères du lot G sont écrits dans protocole.json (version 9) avant que tournent les séries qu'ils jugent. Ce script les
// applique aux trois séries du continent (et à leurs états entiers, gardés à la fin : reprise.js), puis compare les ablations
// (la petite carte, sans barrières, les cinq habitats d'avant) aux séries de référence, au même cycle.
//   node v2/lotg.js --series resultats/lot-g/graine-1.json,… --etats resultats/lot-g/graine-1.v2,… [--notes x.md]
//   node v2/lotg.js --ablations resultats/lot-g/ablations/ [--references resultats/lot-g/graine-1.json,…] [--cycle 1000] [--notes x.md]
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./ecologie.js'), Cl = require('./climat.js'), Rp = require('./reprise.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const FAMILLES = ['rampeur', 'brouteur', 'chasseur'];

// les régions que laissent les barrières : la terre, en ne gardant que les passages où passe au moins `min` des bêtes
function regions(M, min) {
  const Z = M.carte.zones, vu = new Int32Array(Z.length).fill(-1), tailles = [];
  for (const z of Z) {
    if (vu[z.id] >= 0) continue;
    const pile = [z.id]; vu[z.id] = tailles.length; let n = 0;
    while (pile.length) {
      const k = pile.pop(); n++;
      for (const w of Z[k].voisins) if (w >= 0 && vu[w] < 0 && E.passage(M.L, Z[k], Z[w]) >= min) { vu[w] = vu[z.id]; pile.push(w); }
    }
    tailles.push(n);
  }
  return tailles.sort((x, y) => y - x);
}

function juger(fichiers, etats) {
  const p = require('./protocole.js').charger(), S = fichiers.map(lire);
  const L = [`Protocole version ${p.version} (\`${p.empreinte.slice(0, 12)}\`), séries : ${fichiers.join(', ')}.`, '', '| | test | nature | ce qu\'il a donné |', '| --- | --- | --- | --- |'];
  const ligne = (v, id, txt) => L.push(`| ${v} | ${id} | ${p.tests[id].nature} | ${txt} |`);
  const g = R => R.meta.graine;
  // des habitats riches
  {
    const s = p.tests['habitats-riches'].seuils;
    const par = S.map(R => { const h = {}; for (const z of R.instantane.carte.zones) h[z.habitat] = (h[z.habitat] || 0) + 1; const assez = Object.entries(h).filter(([, n]) => n >= s.zones_min); return { g: g(R), n: assez.length, tous: Object.keys(h).length, h }; });
    const v = par.every(x => x.n >= s.habitats_min) ? '✓' : par.every(x => x.n >= s.habitats_presque) ? '≈' : '✗';
    ligne(v, 'habitats-riches', par.map(x => `graine ${x.g} : ${x.n} habitats sur au moins ${s.zones_min} zones (${x.tous} en tout : ${Object.entries(x.h).sort((q, r) => r[1] - q[1]).map(([k, n]) => `${k} ${n}`).join(', ')})`).join(' · '));
  }
  // le climat des latitudes
  {
    const s = p.tests['climat-latitudes'].seuils;
    const zs = S.flatMap(R => R.instantane.carte.zones);
    const B = Cl.REFERENCE.map(([lat, Tref, Pref]) => {
      const ici = zs.filter(z => Math.abs(z.latitude - lat) <= 2.5); if (!ici.length) return null;
      const T = ici.reduce((t, z) => t + z.temperature_annuelle, 0) / ici.length, P = ici.reduce((t, z) => t + z.pluie_annuelle_mm, 0) / ici.length;
      return { lat, T, P, Tref, Pref, okT: Math.abs(T - Tref) <= s.tol_T, okP: P <= Pref * s.tol_P && P >= Pref / s.tol_P };
    }).filter(Boolean);
    const nT = B.filter(b => b.okT).length, nP = B.filter(b => b.okP).length;
    const v = nT >= s.bandes_min && nP >= s.bandes_min ? '✓' : nT >= s.bandes_min || nP >= s.bandes_min ? '≈' : '✗';
    ligne(v, 'climat-latitudes', `${nT} bandes sur ${B.length} en température, ${nP} en pluie · ` + B.map(b => `${b.lat}° : ${b.T.toFixed(1)} °C (${b.Tref})${b.okT ? '' : ' ✗'}, ${Math.round(b.P)} mm (${b.Pref})${b.okP ? '' : ' ✗'}`).join(' ; '));
  }
  // l'isolement par les barrières (les états entiers : la carte, ses altitudes et ses rivières)
  if (etats && etats.length) {
    const s = p.tests['isolement'].seuils;
    const par = etats.map(f => { const M = Rp.reprendre(fs.readFileSync(f, 'utf8')), r = regions(M, s.passage_min); return { g: M.graine, r, n: r.filter(x => x >= s.zones_min).length }; });
    const ok = par.filter(x => x.n >= s.regions_min).length;
    ligne(ok === par.length ? '✓' : ok >= 2 ? '≈' : '✗', 'isolement', par.map(x => `graine ${x.g} : ${x.n} régions d'au moins ${s.zones_min} zones (${x.r.slice(0, 6).join(', ')}${x.r.length > 6 ? '…' : ''} zones)`).join(' · '));
  }
  // les familles des ancêtres
  {
    const par = S.map(R => ({ g: g(R), f: FAMILLES.filter(f => R.instantane.lignees.some(l => l.famille === f)) }));
    const ok = par.filter(x => x.f.length === 3).length;
    ligne(ok === par.length ? '✓' : ok >= 2 ? '≈' : '✗', 'fondateurs-vivent', par.map(x => `graine ${x.g} : ${x.f.length === 3 ? 'les trois familles' : 'il reste ' + (x.f.join(', ') || 'aucune')}`).join(' · '));
  }
  // le coût d'un cycle
  {
    const s = p.tests['cout-continent'].seuils;
    const par = S.map(R => ({ g: g(R), s: R.meta.duree_s / (R.meta.cycles - (R.meta.repris_au || 0)), z: R.meta.zones }));
    ligne(par.every(x => x.s < s.s_max) ? '✓' : '✗', 'cout-continent', par.map(x => `graine ${x.g} : ${x.s.toFixed(2)} s par cycle (${x.z} zones)`).join(' · '));
  }
  // des spéciations entre régions séparées
  {
    const s = p.tests['derive-separee'].seuils;
    const par = S.map(R => { const sp = R.journal.filter(e => e.type === 'speciation'); return { g: g(R), n: sp.length, sep: sp.filter(e => e.chevauchement < s.chevauchement_max) }; });
    const n = par.filter(x => x.sep.length).length;
    ligne(n >= s.series_min ? '✓' : n >= 1 ? '≈' : '✗', 'derive-separee', par.map(x => `graine ${x.g} : ${x.n} spéciations, dont ${x.sep.length} entre zones presque disjointes${x.sep.length ? ' (' + x.sep.slice(0, 3).map(e => `${e.nom} de ${e.nomParent}, cycle ${e.cycle}, chevauchement ${e.chevauchement}`).join(' ; ') + ')' : ''}`).join(' · '));
  }
  return L.join('\n');
}

// LES ABLATIONS : chaque condition contre les séries de référence, au même cycle (l'historique de chaque cycle)
function ablations(dossier, refs, cycle) {
  const R0 = (refs || []).map(lire), parGraine = Object.fromEntries(R0.map(R => [R.meta.graine, R]));
  const fichiers = fs.readdirSync(dossier).filter(f => f.endsWith('.json')).sort();
  const L = ['| condition | graine | lignées | spéciations · extinctions | habitats (sur 3 zones au moins) | biomasse animale | Shannon |', '| --- | --- | --- | --- | --- | --- | --- |'];
  const mesure = (R, c) => {
    const h = R.historique.find(x => x.c === c) || R.historique[R.historique.length - 1];
    const sp = R.journal.filter(e => e.type === 'speciation' && e.cycle <= h.c).length, ex = R.journal.filter(e => e.type === 'extinction' && e.cycle <= h.c).length;
    const hab = h.habitats || {};
    return { c: h.c, lignees: h.lignees, sp, ex, hab: Object.keys(hab).length, hab3: Object.values(hab).filter(n => n >= 3).length, bio: h.biomasse, H: h.shannon };
  };
  const ecrire = (nom, R, m) => L.push(`| ${nom} | ${R.meta.graine} | ${m.lignees} | ${m.sp} · ${m.ex} | ${m.hab} (${m.hab3}) | ${Math.round(m.bio / 1000).toLocaleString('fr-FR')} t | ${m.H} |`);
  for (const R of R0) ecrire(`référence (le continent), cycle ${cycle}`, R, mesure(R, cycle));
  for (const f of fichiers) {
    const R = lire(path.join(dossier, f)), nom = f.replace(/-graine-\d+\.json$/, '');
    ecrire(nom, R, mesure(R, cycle));
  }
  return L.join('\n');
}

if (require.main === module) {
  const out = [];
  if (arg('--series')) out.push(juger(arg('--series').split(','), arg('--etats') ? arg('--etats').split(',') : null));
  if (arg('--ablations')) out.push(ablations(arg('--ablations'), arg('--references') ? arg('--references').split(',') : null, +arg('--cycle', 1000)));
  const md = out.join('\n\n');
  if (arg('--notes')) fs.writeFileSync(arg('--notes'), md + '\n'); else console.log(md);
}
module.exports = { juger, ablations, regions };
