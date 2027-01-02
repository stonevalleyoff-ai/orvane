// Orvane V2 — LA TABLE DE PARITÉ (parite.js ; le lot G0, REMPLACER-LA-V1.md)
// La V2 remplace la v1 quand elle l'égale. Cet outil lit un monde v1 publié et des mondes V2, et calcule sur les deux les mêmes
// mesures : les lignées animales (dans le monde, par lieu), ce que chaque lieu donne à Lisière, les plantes, les habitats et les
// lieux, la diversité (Shannon), la stabilité, la mémoire, le coût d'un cycle. Il écrit la table (resultats/parite.md).
//   node v2/parite.js --v1-git . [--branche origin/publication] --v2 resultats/lot-e/graine-1.json,resultats/lot-e/graine-2.json
//   node v2/parite.js --v1 <dossier : instantane.json, flore.json, reference.json> --v2 … [--sortie resultats/parite.md] [--json x.json]
// D'où viennent les chiffres de la v1 : son monde publié (mondes/orvane/ sur la branche publication ; la copie de main est figée), et
// sa référence (etalon/reference/<date>.json : la stabilité, le coût d'un cycle). Ceux de la V2 : l'instantané de chaque série (au
// contrat, migré), son historique et sa durée.
// Les règles de « ce que Lisière demande à un lieu » sont celles de son banc (outils/banc.js : des proies le jour, des chasseurs la
// nuit) et de son traducteur V2 (scripts/orvane_v2.gd : le régime d'après la diète, la nuit pour qui a l'ouïe nocturne ou l'écho).
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const Ct = require('./contrat.js');

const TERRE = new Set(['marche', 'course', 'saut', 'fouissage', 'grimpe', 'reptation']);
const mediane = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const shannon = poids => { const T = poids.reduce((s, x) => s + x, 0); return T > 0 ? -poids.reduce((s, x) => s + (x > 0 ? (x / T) * Math.log(x / T) : 0), 0) : null; };
const resumer = a => a.length ? { min: Math.min(...a), mediane: mediane(a), max: Math.max(...a), n: a.length } : null;

// ce que Lisière fait venir dans un lieu, d'après ses bêtes ({ regime, masse, activite, locomotion, effectif }) : son banc
function lisiere(betes, masseMin) {
  const F = { proies_jour: 0, chasseurs_nuit: 0, chasseurs: [] };
  for (const b of betes) {
    if (b.regime === 'vegetal' || b.regime === 'synthetique' || b.masse < masseMin || !(b.effectif >= 1)) continue;
    if (!(b.locomotion || []).some(l => TERRE.has(l))) continue;
    const ch = b.regime === 'carnivore' || (b.regime === 'omnivore' && b.masse >= 15);
    if (ch) { F.chasseurs.push(b); if (b.activite !== 'diurne') F.chasseurs_nuit++; } else if (b.activite !== 'nocturne') F.proies_jour++;
  }
  if (!F.chasseurs_nuit) F.chasseurs_nuit = F.chasseurs.filter(b => b.masse >= 1).length;
  return { proies_jour: F.proies_jour, chasseurs_nuit: F.chasseurs_nuit, jouable: F.proies_jour >= 3 && F.chasseurs_nuit >= 1 };
}

// --- LA V1 ---
function lireV1(o) {
  let lire;
  if (o.git) {
    const br = o.branche || 'origin/publication';
    lire = f => { try { return JSON.parse(execFileSync('git', ['-C', o.git, 'show', `${br}:mondes/orvane/${f}`], { maxBuffer: 1 << 30 }).toString()); } catch (e) { return null; } };
  } else lire = f => { const p = path.join(o.dossier, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
  const I = lire('instantane.json'); if (!I) throw new Error('v1 : pas d\'instantane.json');
  const F = lire('flore.json');
  // la référence : la plus récente du dépôt (sa stabilité, le coût d'un cycle), ou celle du dossier
  let ref = null;
  if (o.git) { const d = path.join(o.git, 'etalon', 'reference'); if (fs.existsSync(d)) { const f = fs.readdirSync(d).filter(x => x.endsWith('.json')).sort().pop(); if (f) ref = { fichier: f, ...JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) }; } }
  else if (o.dossier && fs.existsSync(path.join(o.dossier, 'reference.json'))) ref = JSON.parse(fs.readFileSync(path.join(o.dossier, 'reference.json'), 'utf8'));
  return mesurerV1(I, F, ref);
}

function mesurerV1(I, F, ref) {
  const vivant = t => t.eteint == null && t.statut !== 'eteint';
  const animaux = I.taxons.filter(t => vivant(t) && (t.plan || {}).famille !== 'vegetale' && (t.plan || {}).regime !== 'synthetique' && (t.plan || {}).famille !== 'synthetique');
  const machines = I.taxons.filter(t => vivant(t) && ((t.plan || {}).regime === 'synthetique' || (t.plan || {}).famille === 'synthetique')).length;
  const parcelles = (I.parcelles || []).map(p => p.id), parP = Object.fromEntries(parcelles.map(p => [p, 0]));
  for (const t of animaux) { const vu = new Set(); for (const p of t.populations || []) for (const [k, n] of Object.entries(p.parcelles || {})) if (n > 0 && !vu.has(k)) { vu.add(k); parP[k] = (parP[k] || 0) + 1; } }
  const biomes = I.biomes.map(b => b.id), terrestres = I.biomes.filter(b => (b.milieu || 'terrestre') === 'terrestre').map(b => b.id);
  const parB = {}, lis = {};
  for (const b of biomes) {
    const ici = animaux.map(t => ({ t, n: (t.populations || []).filter(p => p.biome === b).reduce((s, p) => s + (p.effectif || 0), 0) })).filter(x => x.n >= 1);
    parB[b] = ici.length;
    if (terrestres.includes(b)) lis[b] = lisiere(ici.map(({ t, n }) => ({ regime: t.plan.regime, masse: t.plan.masse_kg, activite: t.plan.activite || 'diurne', locomotion: t.plan.locomotion, effectif: n })), 0.2);
  }
  const bio = animaux.map(t => (t.populations || []).reduce((s, p) => s + (p.effectif || 0), 0) * ((t.plan || {}).masse_kg || 0));
  // (le lot M) les eaux : les biomes aquatiques et marins (les amphibies, marais, côtes, restent à terre), les lignées qui y vivent
  const aq = new Set(I.biomes.filter(b => b.milieu === 'aquatique' || b.milieu === 'marin').map(b => b.id));
  let dansEau = 0, surtoutEau = 0;
  for (const t of animaux) { let e = 0, T = 0; for (const p of t.populations || []) { T += p.effectif || 0; if (aq.has(p.biome)) e += p.effectif || 0; } if (e >= 1) dansEau++; if (T > 0 && e / T > 0.5) surtoutEau++; }
  const eaux = { lieux: aq.size, unite: 'biomes', animaux: dansEau, surtout: surtoutEau };
  // les plantes
  let plantes = null;
  if (F && F.taxons) {
    const pv = F.taxons.filter(vivant), parBP = {}, ports = {};
    for (const t of pv) { const port = t.plan.port || t.plan.forme; ports[port] = (ports[port] || 0) + 1; const vu = new Set(); for (const p of t.populations || []) if (!vu.has(p.biome) && (p.effectif || 0) > 0) { vu.add(p.biome); parBP[p.biome] = (parBP[p.biome] || 0) + 1; } }
    plantes = { monde: pv.length, parLieu: resumer(Object.values(parBP)), parHabitat: resumer(Object.values(parBP)), lieux: Object.keys(parBP).length, ports, unite: 'biome' };
  }
  // la mémoire : les populations qui portent une disposition
  let memoire = 0; for (const t of animaux) for (const p of t.populations || []) if (p.mefiance != null || p.habituation != null || p.memoire != null) memoire++;
  const o = ref && ref.mondes && ref.mondes.orvane;
  return {
    nom: `v1, cycle ${I.cycle && I.cycle.n}`, cycle: I.cycle && I.cycle.n,
    animaux: animaux.length, machines,
    parLieu: resumer(Object.values(parP)), unite: 'parcelle', lieux: parcelles.length,
    parHabitat: resumer(Object.values(parB)),
    habitats: biomes.length, habitatsTerrestres: terrestres.length,
    lisiere: { lieux: Object.keys(lis).length, jouables: Object.values(lis).filter(x => x.jouable).length, proies_jour: resumer(Object.values(lis).map(x => x.proies_jour)), chasseurs_nuit: resumer(Object.values(lis).map(x => x.chasseurs_nuit)) },
    plantes, eaux, shannon: shannon(bio),
    stabilite: o && o.stabilite ? { part: o.stabilite.part_a_moins_de_x2, de: o.stabilite.de, a: o.stabilite.a, lignees: o.stabilite.lignees } : null,
    memoire: { populations: memoire },
    cout: o && o.cycle_suivant ? { s: o.cycle_suivant.duree_s, source: `la référence du ${ref.date ? String(ref.date).slice(0, 10) : '?'}` } : null,
    memoire_mo: o && o.cycle_suivant ? o.cycle_suivant.memoire_mo : null
  };
}

// --- LA V2 ---
function lireV2(fichier) {
  const R = JSON.parse(fs.readFileSync(fichier, 'utf8'));
  const I = Ct.migrer(R.instantane || R);
  return mesurerV2(I, R, path.basename(fichier, '.json'));
}

function mesurerV2(I, R, nom) {
  const Z = I.carte.zones, lg = I.lignees;
  const bete = (l, effectif) => {
    const f = (l.fiches || [])[0] || {}, a = f.anatomie || {}, reg = f.regime || {};
    const regime = (reg.proies || 0) >= 0.5 ? 'carnivore' : (reg.plantes || 0) >= 0.6 ? 'herbivore' : 'omnivore';
    const caps = (f.capacites || []).filter(c => c.replique !== false).map(c => c.nom);
    return { regime, masse: a.masse_kg || 1, activite: caps.includes('ouïe nocturne') || caps.includes('écholocation') ? 'nocturne' : 'diurne', locomotion: ['marche'], effectif };
  };
  const parZ = Z.map(z => lg.filter(l => (l.zones || [])[z.id] >= 1).length);
  const habitats = [...new Set(Z.map(z => z.habitat))];
  const parH = {}, lis = {};
  for (const h of habitats) {
    const ici = lg.map(l => ({ l, n: Z.filter(z => z.habitat === h).reduce((s, z) => s + ((l.zones || [])[z.id] || 0), 0) })).filter(x => x.n >= 1);
    parH[h] = ici.length;
    lis[h] = lisiere(ici.map(({ l, n }) => bete(l, n)), 0.03);
  }
  // (le lot M, la 1.3) les eaux : l'eau douce de chaque zone et les zones de mer ; les lignées qui y vivent, et celles qui y vivent surtout
  const somme = t => (t || []).reduce((s, n) => s + n, 0);
  const dansEau = l => l.eaux ? somme(l.eaux.douces) + somme(l.eaux.mers) : 0;
  const eaux = I.carte.eaux || I.carte.mers ? { lieux: (I.carte.eaux || []).length + (I.carte.mers || []).length, unite: `lieux (${(I.carte.eaux || []).length} eaux douces, ${(I.carte.mers || []).length} zones de mer)`,
    animaux: lg.filter(l => dansEau(l) >= 1).length, surtout: lg.filter(l => { const e = dansEau(l), T = e + somme(l.zones); return T > 0 && e / T > 0.5; }).length } : null;
  const bio = lg.map(l => (somme(l.zones) + dansEau(l)) * (((l.fiches || [])[0] || {}).anatomie || {}).masse_kg || 0);
  // la stabilité, la mesure de la v1 : la part des lignées vivantes aux deux bouts d'une fenêtre de 19 cycles dont l'effectif reste dans
  // un facteur 2 (l'historique ne la porte que depuis le lot G : parLignee)
  let stabilite = null;
  const h = (R && R.historique) || [];
  const fin = h[h.length - 1], debut = h[h.length - 20];
  if (fin && debut && fin.parLignee && debut.parLignee) {
    const ids = Object.keys(fin.parLignee).filter(k => debut.parLignee[k] > 0 && fin.parLignee[k] > 0);
    const dans = ids.filter(k => { const r = fin.parLignee[k] / debut.parLignee[k]; return r <= 2 && r >= 0.5; }).length;
    stabilite = { part: ids.length ? dans / ids.length : null, de: debut.c, a: fin.c, lignees: ids.length };
  }
  const meta = (R && R.meta) || {};
  return {
    nom: `V2, ${nom}, cycle ${I.cycle}`, cycle: I.cycle,
    animaux: lg.length, machines: 0,
    parLieu: resumer(parZ), unite: 'zone', lieux: Z.length,
    parHabitat: resumer(Object.values(parH)),
    habitats: habitats.length, habitatsTerrestres: habitats.length,
    lisiere: { lieux: Object.keys(lis).length, jouables: Object.values(lis).filter(x => x.jouable).length, proies_jour: resumer(Object.values(lis).map(x => x.proies_jour)), chasseurs_nuit: resumer(Object.values(lis).map(x => x.chasseurs_nuit)) },
    // (le lot H, la 1.2) les plantes de l'herbier : ses lignées vivantes, ce que chaque zone et chaque habitat en porte, leurs ports
    plantes: I.herbier ? (() => {
      const H = I.herbier, parH = {}, ports = {};
      for (const lg of H.lignees) ports[lg.port] = (ports[lg.port] || 0) + 1;
      Z.forEach(z => { const t = parH[z.habitat] || (parH[z.habitat] = new Set()); for (const q of H.zones[z.id] || []) t.add(q.lignee); });
      return { monde: H.lignees.length, parLieu: resumer(H.zones.map(x => x.length)), parHabitat: resumer(Object.values(parH).map(t => t.size)), lieux: Z.length, ports, unite: 'zone' };
    })() : null,
    eaux, shannon: shannon(bio), stabilite,
    // (le lot J, la 1.5) la mémoire des joueurs : les troupeaux que l'instantané publie (lignees[].memoire), et ceux dont une disposition
    // n'est pas neutre (une méfiance, une habituation, un attrait, une agressivité ou une traque au-dessus de 0)
    memoire: (() => { const M = lg.flatMap(l => l.memoire || []);
      return { populations: M.length, marquees: M.filter(m => ['mefiance', 'habituation', 'attrait', 'agressivite', 'traque'].some(k => (m[k] || 0) > 0)).length }; })(),
    // (une série reprise n'a compté que les cycles d'après la reprise)
    cout: meta.duree_s && meta.cycles ? { s: meta.duree_s / (meta.cycles - (meta.repris_au || 0)), source: `${meta.cycles - (meta.repris_au || 0)} cycles en ${Math.round(meta.duree_s)} s${meta.repris_au ? `, repris au cycle ${meta.repris_au}` : ''}` } : null,
    memoire_mo: meta.memoire_max_mo || null
  };
}

// --- LA TABLE ---
const f1 = (x, d = 1) => x == null ? '—' : (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('fr-FR');
const plage = r => r ? `${f1(r.mediane)} (de ${f1(r.min)} à ${f1(r.max)})` : '—';
function table(mondes) {
  const L = ['| mesure | ' + mondes.map(m => m.nom).join(' | ') + ' |', '| --- |' + mondes.map(() => ' --- |').join('')];
  const ligne = (nom, f) => L.push(`| ${nom} | ` + mondes.map(m => { try { return f(m); } catch (e) { return '—'; } }).join(' | ') + ' |');
  ligne('lignées animales vivantes', m => f1(m.animaux, 0) + (m.machines ? ` (et ${m.machines} machines)` : ''));
  ligne('lignées animales par lieu : médiane (de … à …)', m => `${plage(m.parLieu)} par ${m.unite}`);
  ligne('lignées animales par biome ou habitat', m => plage(m.parHabitat));
  ligne('lieux', m => `${f1(m.lieux, 0)} ${m.unite}s`);
  ligne('biomes ou habitats (de terre)', m => `${f1(m.habitats, 0)} (${f1(m.habitatsTerrestres, 0)})`);
  ligne('ce que Lisière demande : lieux jouables (3 proies le jour, 1 chasseur la nuit)', m => `${m.lisiere.jouables} sur ${m.lisiere.lieux}`);
  ligne('… des proies le jour, par lieu', m => plage(m.lisiere.proies_jour));
  ligne('… des chasseurs la nuit, par lieu', m => plage(m.lisiere.chasseurs_nuit));
  ligne('les eaux : lieux', m => m.eaux ? `${f1(m.eaux.lieux, 0)} ${m.eaux.unite}` : 'aucun');
  ligne('… lignées animales qui y vivent (dont surtout là)', m => m.eaux ? `${f1(m.eaux.animaux, 0)} (${f1(m.eaux.surtout, 0)})` : '—');
  ligne('lignées de plantes', m => m.plantes ? f1(m.plantes.monde, 0) : 'aucune (une production par zone)');
  ligne('plantes par lieu : médiane (de … à …)', m => m.plantes ? plage(m.plantes.parLieu) + ' par ' + (m.plantes.unite || 'biome') : '—');
  ligne('plantes par habitat : médiane (de … à …)', m => m.plantes && m.plantes.parHabitat ? plage(m.plantes.parHabitat) : '—');
  ligne('ports des plantes', m => m.plantes ? Object.entries(m.plantes.ports).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ') : '—');
  ligne('diversité (Shannon, sur la biomasse)', m => f1(m.shannon, 2));
  ligne('stabilité : lignées dans un facteur 2 sur 19 cycles', m => m.stabilite && m.stabilite.part != null ? `${f1(100 * m.stabilite.part, 0)} % (${m.stabilite.lignees} lignées, cycles ${m.stabilite.de} à ${m.stabilite.a})` : 'pas mesurée');
  ligne('populations qui portent une mémoire des joueurs', m => f1(m.memoire.populations, 0) + (m.memoire.marquees != null && m.memoire.populations ? ` (${f1(m.memoire.marquees, 0)} avec une disposition non nulle)` : ''));
  ligne('coût d\'un cycle', m => m.cout ? `${f1(m.cout.s, 1)} s (${m.cout.source})` : '—');
  ligne('mémoire du processus', m => m.memoire_mo ? `${f1(m.memoire_mo, 0)} Mo` : '— (pas mesurée)');
  return L.join('\n');
}

if (require.main === module) {
  const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const mondes = [];
  if (arg('--v1-git')) mondes.push(lireV1({ git: path.resolve(arg('--v1-git')), branche: arg('--branche') }));
  else if (arg('--v1')) mondes.push(lireV1({ dossier: path.resolve(arg('--v1')) }));
  for (const f of (arg('--v2', '') || '').split(',').filter(Boolean)) mondes.push(lireV2(path.resolve(f)));
  if (!mondes.length) { console.error('rien à lire : --v1-git <dépôt orvane> et/ou --v2 <séries>'); process.exit(1); }
  const md = ['# La table de parité', '', `${new Date().toISOString().slice(0, 10)}. La v1 et la V2, mesurées de la même façon (\`parite.js\`). Le seuil de bascule est dans \`REMPLACER-LA-V1.md\`.`, '', table(mondes), ''].join('\n');
  const sortie = arg('--sortie');
  if (sortie) { fs.mkdirSync(path.dirname(path.resolve(sortie)), { recursive: true }); fs.writeFileSync(sortie, md); console.error(`table : ${sortie}`); } else console.log(md);
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(mondes, null, 1));
}
module.exports = { mesurerV1, mesurerV2, lireV1, lireV2, lisiere, table };
