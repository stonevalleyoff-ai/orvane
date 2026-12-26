// Orvane — LA V2 DANS L'OBSERVATOIRE (monde/v2.js)
// Un monde qui tourne sur le moteur V2 (son profil le dit : monde.moteur = 'v2') publie deux choses. D'abord la vue au format de la v1
// (instantane.json), que lisent les jeux et tout le reste de l'Observatoire : des espèces, des biomes. Ensuite l'instantané de la V2
// elle-même (v2/instantane.json, contrat orvane-v2/1.x), avec la table qui relie l'un à l'autre (v2.json : chaque espèce de la vue, et
// la lignée de la V2 qu'elle montre ; chaque plante, et sa lignée de l'herbier).
// Ce module lit ces deux fichiers à la demande (l'instantané pèse environ 5 Mo) et dessine : l'onglet « La V2 » (la carte, les lignées,
// les capacités prouvées, les chasseurs, la mémoire des joueurs) ; dans la fiche d'une espèce, ce que la V2 sait de sa lignée ; et, dans
// « Simuler », pourquoi le laboratoire de la page (le moteur de la v1) ne fait pas avancer un monde de la V2.
// Chargé par monde/index.html avant son script : il se sert, au moment de dessiner, de ce que celui-ci définit ($, $$, ESC, E, json, nb…).
'use strict';
const V2 = { monde: null, I: null, T: null, erreur: null, attente: null, couche: 'habitat', zone: null, toutes: false };
const V2_HAB = { plaine: 'plaine', foret: 'forêt', falaise: 'falaise', grotte: 'grotte', marais: 'marais', prairie: 'prairie', taiga: 'taïga', jungle: 'jungle',
  savane: 'savane', steppe: 'steppe', toundra: 'toundra', desert: 'désert', 'desert-froid': 'désert froid', maquis: 'maquis', lande: 'lande', montagne: 'montagne',
  sommets: 'sommets', glacier: 'glacier', mangrove: 'mangrove', cote: 'côte',
  lac: 'lac', riviere: 'rivière', torrent: 'torrent', delta: 'delta', banquise: 'banquise', 'mer-froide': 'mer froide', recif: 'récif', plateau: 'plateau continental', large: 'le large' };
const V2_EAUX = new Set(['lac', 'riviere', 'torrent', 'delta', 'banquise', 'mer-froide', 'recif', 'plateau', 'large']);
const V2_COUL = { plaine: '#cdd2a0', prairie: '#c9d39a', steppe: '#d6cfa0', savane: '#d8c58a', desert: '#e6d3a3', 'desert-froid': '#d9d2bd', maquis: '#a7b27c', lande: '#b7a8b0',
  foret: '#7fa36b', jungle: '#4f8a4f', taiga: '#6f8f74', toundra: '#b9c2b0', marais: '#8fb0a0', mangrove: '#6a9a86', cote: '#e8dcb8', falaise: '#b5a593', grotte: '#8a8178',
  montagne: '#a89c8a', sommets: '#d0cbc3', glacier: '#eef2f3', large: '#5d8794', plateau: '#82a9b0', recif: '#7fb9b3', 'mer-froide': '#6f8fa0', banquise: '#e3ecef' };
const V2_MER_PALE = '#c9d8dc';
const V2_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const V2_COUCHES = {
  habitat: { nom: 'Habitats' },
  temperature: { nom: 'Température', rampe: ['#3f6f9a', '#8fb7c9', '#efe6c4', '#e0a24f', '#b5452f'], min: -25, max: 35, unite: ' °C', mer: true },
  pluie: { nom: 'Pluie', rampe: ['#efe3c2', '#b9cf9b', '#6fa7a8', '#2f6f8f'], unite: ' mm par an' },
  plantes: { nom: 'Végétation', rampe: ['#f1ead6', '#b9cf8f', '#5f8f4a', '#2c5a2c'], log: true, unite: ' t' },
  betes: { nom: 'Bêtes', rampe: ['#f1ead6', '#e4bb78', '#b5763a', '#6b2f1f'], log: true, unite: ' bêtes', mer: true },
  altitude: { nom: 'Altitude', rampe: ['#c9d39a', '#c8b48a', '#a08c76', '#f4f4f4'], min: 0, max: 4000, unite: ' m' }
};
const habV2 = h => V2_HAB[h] || h;

// un monde de la V2 : son profil le dit (ou mondes/liste.json, avant que le profil soit lu)
function estV2() {
  const id = E.source?.id; if (!id || !E.source.publie) return false;
  return (E.profil?.monde?.id === id && E.profil.monde.moteur === 'v2') || E.mondes?.find(m => m.id === id)?.moteur === 'v2';
}
// l'instantané de la V2 et sa table : lus une fois par monde ; quand ils arrivent, on redessine ce qui les attendait
function chargerV2() {
  const id = E.source?.id; if (!estV2()) return null;
  if (V2.monde !== id) Object.assign(V2, { monde: id, I: null, T: null, erreur: null, attente: null, zone: null, toutes: false });
  if (V2.I || V2.erreur) return V2.I;
  if (!V2.attente) V2.attente = Promise.all([json(`../mondes/${encodeURIComponent(id)}/v2/instantane.json`), json(`../mondes/${encodeURIComponent(id)}/v2.json`).catch(() => null)])
    .then(([I, T]) => { if (V2.monde !== id) return; V2.I = I; V2.T = T; indexerV2(); })
    .catch(e => { if (V2.monde === id) V2.erreur = e.message; })
    .then(() => { if (V2.monde !== id || E.source?.id !== id) return;
      if (E.vue === 'v2') vueV2();
      else if (E.vue === 'especes' && E.ouverte) { const el = $('#ficheV2'), t = inst().taxons.find(z => z.id === E.espece); if (el && t) el.outerHTML = ficheV2(t); } });
  return null;
}
function indexerV2() {
  const I = V2.I, T = V2.T;
  V2.parId = new Map(I.lignees.map(l => [l.id, l])); V2.eteintes = new Map((I.eteintes || []).map(l => [l.id, l]));
  V2.plantes = new Map((I.herbier?.lignees || []).map(p => [p.id, p]));
  V2.versV1 = new Map(Object.entries(T?.taxons || {}).map(([v1, x]) => [x.lignee, v1]));
  // les bêtes de chaque case : la terre (et son eau douce), la mer
  const nt = I.carte.zones.length, nm = (I.carte.mers || []).length;
  V2.betesTerre = new Array(nt).fill(0); V2.betesMer = new Array(nm).fill(0);
  for (const l of I.lignees) {
    (l.zones || []).forEach((n, i) => { if (i < nt) V2.betesTerre[i] += n || 0; });
    (l.eaux?.douces || []).forEach((n, i) => { if (i < nt) V2.betesTerre[i] += n || 0; });
    (l.eaux?.mers || []).forEach((n, j) => { if (j < nm) V2.betesMer[j] += n || 0; });
  }
}
// une lignée, et le lien vers sa fiche quand la vue de la v1 la montre
function lienV2(l) {
  if (!l) return '—';
  const v1 = V2.versV1?.get(l.id);
  return v1 && V2.idsV1?.has(v1) ? `<button class="lien v2-lien" data-esp="${ESC(v1)}">${ESC(l.nom)}</button>` : ESC(l.nom);
}
const v2Pct = x => x == null ? '—' : pct(x);
// un très grand nombre, en mots (pour les chiffres du haut)
const grandV2 = n => n >= 1e9 ? `${fx(n / 1e9, 1)} milliards` : n >= 1e6 ? `${fx(n / 1e6, 1)} millions` : nb(n);
// un génome de chasseur : il digère la chair à 0,7 au moins (un brouteur, à 0,2 ; un filtreur des eaux, vers 0,55)
const CHASSEUR_V2 = .7, estChasseurV2 = f => (f.anatomie?.digestion?.chair ?? 0) >= CHASSEUR_V2;

// --- l'onglet « La V2 » ---
function vueV2() {
  const Z = $('#contenu');
  if (!estV2()) { E.vue = 'vue'; rendre(); return; }
  const I = chargerV2();
  if (!I) { Z.innerHTML = `<p class="atlas-kicker">LA V2</p><h2>Le monde, vu par la V2</h2>${V2.erreur
    ? `<p class="vide">L'instantané de la V2 ne s'ouvre pas (${ESC(V2.erreur)}). Il est publié chaque nuit dans <code>mondes/${ESC(E.source.id)}/v2/instantane.json</code>.</p>`
    : '<p class="vide">Chargement de l\'instantané de la V2 (environ 5 Mo)…</p>'}`; return; }
  V2.idsV1 = new Set(inst().taxons.map(t => t.id));
  const L = I.lignees, tot = L.reduce((a, l) => a + (l.effectif || 0), 0), H = I.herbier, C = I.carte;
  const nees = L.filter(l => l.parent != null).length, revel = Object.entries(I.revelees || {});
  const phrase = `Ce monde tourne sur le moteur V2, qui remplace la v1 couche par couche. Les autres onglets le lisent au format de la v1, comme les jeux : des espèces, des biomes. `
    + `Ici, ce que seule la V2 publie : sa carte de ${C.zones.length} zones de terre${C.mers?.length ? ` et ${C.mers.length} de mer` : ''}, ${L.length} lignées vivantes dont les corps, les cerveaux et les capacités sont mesurés (${nees} sont nées dans ce monde), `
    + `et ce qu'elles ont appris des joueurs.${H ? ` L'herbier compte ${nb(H.lignees.length)} lignées de plantes${H.compte ? ` ; depuis le début, ${nb(H.compte.separations || 0)} se sont séparées, ${nb(H.compte.extinctions || 0)} se sont éteintes, et il y a eu ${nb(H.compte.feux || 0)} feux` : ''}.` : ''}`;
  let h = `<div class="overview-heading"><div><p class="atlas-kicker">LA V2 / CE QUE PUBLIE LE NOUVEAU MOTEUR</p><h2>Le monde, vu par la V2.</h2></div><span class="reading-state">Contrat ${ESC(String(I.contrat || '').split('/')[1] || '?')} · graine ${ESC(I.graine)}${I.mode && I.mode !== 'complet' ? ' · ' + ESC(I.mode.replace(/_/g, ' ')) : ''}</span></div>
    <p class="phrase">${ESC(phrase)}</p>
    <dl class="chiffres"><div><dt>Cycle</dt><dd>${I.cycle}</dd></div><div><dt>Lignées vivantes</dt><dd>${L.length}</dd></div><div><dt>Bêtes</dt><dd>${grandV2(tot)}</dd></div><div><dt>Capacités révélées</dt><dd>${revel.length}</dd></div></dl>`;
  // la carte
  h += `<section class="atlas-panel v2-carte"><div class="panel-heading"><div><p class="atlas-kicker">LA CARTE</p><h2>${C.larg} × ${C.haut} cases, du sud au nord</h2></div><span class="atlas-chart-label">mois de ${V2_MOIS[C.mois] || C.mois}</span></div>
    <div class="genres" role="group" aria-label="Ce que montre la carte">${Object.entries(V2_COUCHES).map(([k, c]) => `<button class="puce" data-couche="${k}" aria-pressed="${k === V2.couche}">${c.nom}</button>`).join('')}</div>
    <div class="v2-carte-corps"><div><div id="v2Carte"></div><div id="v2Legende" class="v2-legende"></div></div><div id="v2Zone" class="v2-zone" aria-live="polite"></div></div>
    <p class="note">Chaque case est une zone de ${nb(I.lois?.zone_km || 250)} km de côté ; le nord est en haut. Touchez une case pour lire sa zone : son climat ce mois, ses plantes et les lignées qui y vivent. La température et la pluie sont celles du climat de la V2, calculé chaque mois du soleil, du vent et de l'eau.</p></section>`;
  // les lignées
  const tri = L.slice().sort((a, b) => b.effectif - a.effectif), montre = V2.toutes ? tri : tri.slice(0, 25);
  const capsDe = l => { const n = new Map(); for (const f of l.fiches || []) for (const c of f.capacites || []) if (!n.has(c.nom)) n.set(c.nom, c.origine); return [...n].map(([k, o]) => `${ESC(k)}${o ? ` <span class="sourd">(${ESC(o)})</span>` : ''}`).join(', '); };
  const principal = l => { const e = Object.entries(l.habitats || {}).sort((a, b) => b[1] - a[1])[0]; return e ? `${ESC(habV2(e[0]))} <span class="sourd">${pct(e[1])}</span>` : '—'; };
  h += `<section class="atlas-panel"><div class="panel-heading"><div><p class="atlas-kicker">LES LIGNÉES</p><h2>${L.length} lignées vivantes, ${(I.eteintes || []).length} éteintes</h2></div></div>
    <div class="defile"><table><tr><th>lignée</th><th class="n">bêtes</th><th class="n">biomasse</th><th>vit surtout</th><th class="n">née</th><th>capacités prouvées</th></tr>
    ${montre.map(l => `<tr><td>${lienV2(l)}${l.epithete ? `<br><span class="sourd">${ESC(l.epithete)}</span>` : ''}</td><td class="n">${nb(l.effectif)}</td><td class="n">${nb((l.biomasse_kg || 0) / 1000)} t</td><td>${principal(l)}</td>
      <td class="n">${l.parent == null ? (l.ne ? `cycle ${l.ne}` : '<span class="sourd">fondatrice</span>') : `cycle ${l.ne}`}</td><td>${capsDe(l) || '<span class="sourd">—</span>'}</td></tr>`).join('')}</table></div>
    ${!V2.toutes && tri.length > montre.length ? `<button class="lien" id="v2Toutes">Voir les ${tri.length} lignées</button>` : ''}
    ${(I.eteintes || []).length ? `<p class="note">Les dernières éteintes : ${I.eteintes.slice().sort((a, b) => b.eteinte - a.eteinte).slice(0, 6).map(e => `${ESC(e.nom)} (cycle ${e.eteinte})`).join(', ')}.</p>` : ''}
    <p class="note">Une fondatrice vient de la v1 (le monde est parti de ses lignées) ; les autres se sont séparées d'une lignée de ce monde. La biomasse est en tonnes. Le nom d'une lignée ouvre sa fiche, où la V2 dit ce qu'elle sait de son corps et de sa conduite. La V2 compte ses bêtes une à une ; la vue au format de la v1 en compte une pour ${V2.T?.echelle ? nb(Math.round(1 / V2.T.echelle)) : 'quelques centaines'} (les deux mondes ont à peu près la même biomasse), et ne montre ni les lignées de moins de 10 g, ni celles qui y compteraient moins d'une bête : celles-là n'ont pas de fiche, et leur nom n'est pas un lien.</p></section>`;
  // les capacités
  const porteurs = {}; for (const l of L) for (const f of l.fiches || []) for (const c of f.capacites || []) { const P = (porteurs[c.nom] ??= { lignees: new Map(), origines: {} }); if (!P.lignees.has(l.id)) { P.lignees.set(l.id, { l, c }); P.origines[c.origine || '?'] = (P.origines[c.origine || '?'] || 0) + 1; } }
  const auJournal = {}; for (const l of L) for (const k of Object.keys(l.capacites || {})) auJournal[k] = (auJournal[k] || 0) + 1;
  const nouv = k => L.filter(l => (l.fiches || []).some(f => (f[k] || []).some(s => s.nouvelle))).length;
  h += `<section class="atlas-panel"><div class="panel-heading"><div><p class="atlas-kicker">LES CAPACITÉS</p><h2>Ce que l'évolution a produit, prouvé</h2></div></div>
    ${revel.length ? revel.sort((a, b) => a[1] - b[1]).map(([nom, c]) => { const P = porteurs[nom], ex = P && [...P.lignees.values()].sort((a, b) => b.l.effectif - a.l.effectif)[0];
      return `<div class="v2-cap"><b>${ESC(nom)}</b> <span class="sourd">· vue la première fois au cycle ${c}</span>
        <p>${P ? `Aujourd'hui, ${P.lignees.size} lignée${P.lignees.size > 1 ? 's la prouvent' : ' la prouve'} (${Object.entries(P.origines).map(([o, n]) => `${o} chez ${n}`).join(', ')}).` : `Aucune lignée vivante ne la prouve aujourd'hui${auJournal[nom] ? ` ; ${auJournal[nom]} l'ont montrée un jour` : ''}.`}</p>
        ${ex ? `<p class="v2-preuve">${lienV2(ex.l)} : ${ESC(ex.c.preuve || '')}</p>` : ''}</div>`; }).join('') : '<p class="vide">Le compilateur n\'a encore révélé aucune capacité.</p>'}
    <p class="note">Rien n'est nommé d'avance dans la V2 : une capacité n'existe que si le compilateur la prouve, en retirant à la bête le sens ou le geste qui la porte et en mesurant ce qu'elle y perd. Innée : la bête naïve la montre déjà ; apprise : la bête grandie seule la trouve ; transmise : seule la bête grandie avec les siens la montre. Le compilateur révèle aussi des organes neufs (${nouv('structures')} lignées en portent un) et des suites de gestes qui paient (${nouv('strategies')} lignées en ont une nouvelle).</p></section>`;
  // les chasseurs
  const chasse = []; for (const l of L) { const f = (l.fiches || []).filter(estChasseurV2).sort((a, b) => (b.part || 0) - (a.part || 0))[0]; if (f) chasse.push([l, f]); }
  const terre = chasse.filter(([, f]) => !V2_EAUX.has(f.habitat)).sort((a, b) => b[0].effectif - a[0].effectif), eau = chasse.filter(([, f]) => V2_EAUX.has(f.habitat)).sort((a, b) => b[0].effectif - a[0].effectif);
  const ligneC = ([l, f]) => { const r = f.regime || {}, d = f.anatomie?.digestion || {};
    return `<tr><td>${lienV2(l)}</td><td>${ESC(habV2(f.habitat))}</td><td class="n">${fx(f.anatomie?.masse_kg, 3)} kg</td><td class="n">${fx(d.chair, 2)} / ${fx(d.plantes, 2)}</td><td class="n ${(r.proies || 0) >= .5 ? 'vif' : 'declin'}">${v2Pct(r.proies)}</td><td class="n">${v2Pct(r.plantes)}</td><td class="n">${nb(l.effectif)}</td></tr>`; };
  const tableC = (T, titre) => T.length ? `<h3>${titre}</h3><div class="defile"><table><tr><th>lignée</th><th>habitat</th><th class="n">masse</th><th class="n">digère chair / plantes</th><th class="n">proies prises</th><th class="n">plantes</th><th class="n">bêtes</th></tr>${T.map(ligneC).join('')}</table></div>` : '';
  const vraisT = terre.filter(([, f]) => (f.regime?.proies || 0) >= .5).length;
  h += `<section class="atlas-panel"><div class="panel-heading"><div><p class="atlas-kicker">LES CHASSEURS</p><h2>Ce que dit le génome, ce que mesure l'arène</h2></div></div>
    <p>${terre.length ? `Sur terre, ${terre.length} lignée${terre.length > 1 ? 's ont' : ' a'} un génome de chasseur ; ${vraisT ? `${vraisT} vi${vraisT > 1 ? 'vent' : 't'} surtout de chair` : 'aucune ne vit surtout de chair'}.` : 'Aucune lignée de terre n\'a un génome de chasseur.'}${eau.length ? ` Dans les eaux, ${eau.length}.` : ''}</p>
    ${tableC(terre, 'Sur terre')}${tableC(eau, 'Dans les eaux')}
    <p class="note">Le génome dit ce que la bête digère le mieux : ici, la chair, à ${fx(CHASSEUR_V2, 1)} au moins (un brouteur la digère à 0,2, les plantes à 0,9). Ce qu'elle mange vraiment se mesure dans l'arène : la part de ses prises qui sont des proies, des insectes, des plantes. Un chasseur dont la part de proies reste basse vit de plantes : c'est un des points ouverts de la V2 (le rapport du lot N, <code>v2/resultats/lot-n.md</code>).</p></section>`;
  // la mémoire des joueurs
  const M = L.flatMap(l => (l.memoire || []).map(m => [l, m])).sort((a, b) => (b[1].exposition || 0) - (a[1].exposition || 0));
  h += `<section class="atlas-panel"><div class="panel-heading"><div><p class="atlas-kicker">LA MÉMOIRE DES JOUEURS</p><h2>Ce que les troupeaux ont appris des joueurs</h2></div></div>
    ${M.length ? `<div class="defile"><table><tr><th>lignée</th><th>zone</th><th class="n">mesuré au cycle</th><th class="n">exposition</th><th class="n">méfiance</th><th class="n">habituation</th><th class="n">attrait</th><th class="n">traque</th><th class="n">néophobie</th><th class="n">agressivité</th><th>attitude</th></tr>
      ${M.map(([l, m]) => `<tr><td>${lienV2(l)}</td><td>${m.zone} <span class="sourd">${ESC(habV2(m.habitat))}</span></td><td class="n">${m.cycle ?? '—'}</td><td class="n">${v2Pct(m.exposition)}</td><td class="n ${m.mefiance >= .3 ? 'declin' : ''}">${v2Pct(m.mefiance)}</td><td class="n">${v2Pct(m.habituation)}</td><td class="n">${v2Pct(m.attrait)}</td><td class="n">${v2Pct(m.traque)}</td><td class="n">${v2Pct(m.neophobie)}</td><td class="n">${v2Pct(m.agressivite)}</td><td>${m.attitude ? ESC(m.attitude) : '<span class="sourd">—</span>'}</td></tr>`).join('')}</table></div>`
      : '<p class="vide">Aucun troupeau n\'a encore rencontré de joueurs.</p>'}
    <p class="note">Dans la V2, la mémoire ne s'écrit pas : elle se mesure. Les jeunes d'un troupeau que des joueurs rencontrent grandissent avec ce que le troupeau a vécu ; on les met ensuite à l'épreuve (${M[0]?.[1]?.epreuves ? nb(M[0][1].epreuves) + ' épreuves' : 'des épreuves'}, le jour et la nuit) face à un joueur, à un appât, à un feu, et on compare à la même lignée sans joueurs. La méfiance : elle échappe plus souvent ; l'attrait : elle prend plus d'appâts ; la néophobie : 50 % si elle se tient d'un feu comme la lignée sans joueurs. Le mot de l'attitude est celui de la v1.</p></section>`;
  Z.innerHTML = h;
  $$('[data-couche]').forEach(b => b.onclick = () => { V2.couche = b.dataset.couche; $$('[data-couche]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); dessinerCarteV2(); });
  $('#v2Carte').onclick = e => { const r = e.target.closest('[data-z]'); if (!r) return; V2.zone = r.dataset.z; dessinerCarteV2(); };
  if ($('#v2Toutes')) $('#v2Toutes').onclick = () => { V2.toutes = true; vueV2(); };
  dessinerCarteV2();
}

// les valeurs d'une couche : une par case de terre, une par case de mer (null : la couche ne dit rien de la mer)
function valeursV2(I, k) {
  const Z = I.carte.zones, Mr = I.carte.mers || [];
  switch (k) {
    case 'temperature': return [Z.map(z => z.temperature), Mr.map(m => m.temperature)];
    case 'pluie': return [Z.map(z => z.pluie_annuelle_mm), null];
    case 'plantes': return [Z.map(z => z.plantes_t), null];
    case 'betes': return [V2.betesTerre, V2.betesMer];
    case 'altitude': return [Z.map(z => z.altitude_m), null];
    default: return [null, null];
  }
}
function rampeV2(stops, t) {
  t = Math.max(0, Math.min(1, Number.isFinite(t) ? t : 0)); const s = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(s)), u = s - i;
  const a = parseInt(stops[i].slice(1), 16), b = parseInt(stops[i + 1].slice(1), 16), m = sh => Math.round(((a >> sh) & 255) * (1 - u) + ((b >> sh) & 255) * u);
  return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1);
}
function fmtV2(v, unite) { return v == null || !Number.isFinite(v) ? '—' : (Math.abs(v) < 100 ? fx(v, 1) : nb(v)) + unite; }
function dessinerCarteV2() {
  const I = V2.I; if (!I || !$('#v2Carte')) return;
  const C = I.carte, k = 18, W = C.larg * k, Hh = C.haut * k, Y = y => (C.haut - 1 - y) * k, K = V2_COUCHES[V2.couche] || V2_COUCHES.habitat;
  const [vt, vm] = valeursV2(I, V2.couche), f = K.log ? v => Math.log10(1 + Math.max(0, v || 0)) : v => v;
  let lo = K.min, hi = K.max;
  if (K.rampe && (lo == null || hi == null)) { const tous = [...(vt || []), ...(K.mer && vm ? vm : [])].map(f).filter(Number.isFinite); lo ??= Math.min(0, ...tous); hi ??= Math.max(...tous); if (!(hi > lo)) hi = lo + 1; }
  const coul = v => rampeV2(K.rampe, (f(v) - lo) / (hi - lo));
  if (V2.zone == null) { let b = 0; V2.betesTerre.forEach((n, i) => { if (n > V2.betesTerre[b]) b = i; }); V2.zone = 't' + b; }   // d'abord, la zone la plus peuplée
  let s = '';
  C.zones.forEach((z, i) => { const v = vt?.[i], fill = K.rampe ? coul(v) : V2_COUL[z.habitat] || '#ccc';
    s += `<rect x="${z.x * k}" y="${Y(z.y)}" width="${k}" height="${k}" fill="${fill}" data-z="t${i}"><title>Zone ${i} · ${ESC(habV2(z.habitat))}${K.rampe ? ' · ' + fmtV2(v, K.unite) : ''}</title></rect>`; });
  (C.mers || []).forEach((m, j) => { const v = vm?.[j], fill = K.rampe ? (K.mer && vm ? coul(v) : V2_MER_PALE) : V2_COUL[m.habitat] || V2_COUL.large;
    s += `<rect x="${m.x * k}" y="${Y(m.y)}" width="${k}" height="${k}" fill="${fill}" data-z="m${j}"><title>Mer ${j} · ${ESC(habV2(m.habitat))}${K.rampe && K.mer ? ' · ' + fmtV2(v, K.unite) : ''}</title></rect>`; });
  const sel = V2.zone && (V2.zone[0] === 't' ? C.zones[+V2.zone.slice(1)] : (C.mers || [])[+V2.zone.slice(1)]);
  if (sel) s += `<rect class="v2-choisie" x="${sel.x * k + 1}" y="${Y(sel.y) + 1}" width="${k - 2}" height="${k - 2}"/>`;
  $('#v2Carte').innerHTML = `<svg class="v2-svg" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="La carte du monde de la V2 : ${ESC(K.nom.toLowerCase())}, case par case">${s}</svg>`;
  // la légende
  if (K.rampe) { const lab = x => fmtV2(K.log ? 10 ** x - 1 : x, K.unite);
    $('#v2Legende').innerHTML = `<div class="v2-degrade" style="background:linear-gradient(90deg,${K.rampe.join(',')})"></div><div class="v2-bornes"><span>${lab(lo)}</span><span>${K.log ? 'échelle logarithmique' : ''}</span><span>${lab(hi)}</span></div>${K.mer ? '' : '<span><i style="background:' + V2_MER_PALE + '"></i>mer</span>'}`; }
  else { const n = {}; for (const z of C.zones) n[z.habitat] = (n[z.habitat] || 0) + 1; for (const m of C.mers || []) n[m.habitat] = (n[m.habitat] || 0) + 1;
    $('#v2Legende').innerHTML = Object.entries(n).sort((a, b) => b[1] - a[1]).map(([hb, c]) => `<span><i style="background:${V2_COUL[hb] || '#ccc'}"></i>${ESC(habV2(hb))} <small>${c}</small></span>`).join(''); }
  $('#v2Zone').innerHTML = zoneV2(I);
}
// ce que dit une case : son climat, ses plantes, ses bêtes
function zoneV2(I) {
  const cle = V2.zone; if (!cle) return '<p class="vide">Touchez une case de la carte.</p>';
  const terre = cle[0] === 't', i = +cle.slice(1), L = I.lignees;
  const liste = (T, unite = 'bêtes') => T.length ? `<ol>${T.map(([l, n]) => `<li>${lienV2(l)} <span class="sourd">${nb(n)} ${unite}</span></li>`).join('')}</ol>` : '<p class="sourd">personne</p>';
  const top = (get, n) => L.map(l => [l, get(l) || 0]).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]).slice(0, n);
  if (!terre) { const m = I.carte.mers?.[i]; if (!m) return '';
    return `<h3>Mer ${i} · ${ESC(habV2(m.habitat))}</h3><dl><dt>Température</dt><dd>${fx(m.temperature, 1)} °C ce mois${m.temperature_annuelle != null ? ` (${fx(m.temperature_annuelle, 1)} °C sur l'année)` : ''}</dd>
      <dt>Profondeur</dt><dd>${m.profondeur_m != null ? nb(m.profondeur_m) + ' m' : '—'}</dd><dt>Glace</dt><dd>${m.glace ? pct(m.glace) : 'aucune'}</dd></dl>
      <h4>Les bêtes</h4>${liste(top(l => l.eaux?.mers?.[i], 8))}${plantesV2(I.herbier?.eaux?.mers?.[i])}`; }
  const z = I.carte.zones[i]; if (!z) return '';
  const eau = (I.carte.eaux || []).find(e => e.zone === i), feu = I.herbier?.brulees?.[i];
  const douces = top(l => l.eaux?.douces?.[i], 4);
  return `<h3>Zone ${i} · ${ESC(habV2(z.habitat))}</h3>
    <dl><dt>Latitude</dt><dd>${fx(z.latitude, 1)}°</dd><dt>Altitude</dt><dd>${nb(z.altitude_m)} m</dd>
      <dt>Température</dt><dd>${fx(z.temperature, 1)} °C ce mois (${fx(z.temperature_annuelle, 1)} °C sur l'année)</dd>
      <dt>Pluie</dt><dd>${nb(z.pluie_mm)} mm ce mois (${nb(z.pluie_annuelle_mm)} mm par an)</dd>
      ${z.neige_mm > 0 ? `<dt>Neige</dt><dd>${nb(z.neige_mm)} mm d'eau</dd>` : ''}<dt>Couvert</dt><dd>${pct(z.couvert || 0)}</dd>
      <dt>Plantes</dt><dd>${nb(z.plantes_t || 0)} t${z.broutee ? `, broutées à ${pct(z.broutee)}` : ''}</dd><dt>Insectes</dt><dd>${nb(z.insectes_t || 0)} t</dd>
      ${eau ? `<dt>Eau douce</dt><dd>${ESC(habV2(eau.habitat))}, ${nb(eau.surface_km2)} km²</dd>` : ''}${feu != null ? `<dt>Dernier feu</dt><dd>cycle ${feu}</dd>` : ''}</dl>
    <h4>Les bêtes</h4>${liste(top(l => l.zones?.[i], 8))}${douces.length ? `<h4>Dans son eau douce</h4>${liste(douces)}` : ''}${plantesV2(I.herbier?.zones?.[i])}`;
}
function plantesV2(Z) {
  if (!Z?.length) return '';
  const ST = { dormance: 'en dormance', feuilles: 'en feuilles', fleurs: 'en fleurs', fruits: 'en fruits', graines: 'en graines' };
  return `<h4>Les plantes</h4><ol>${Z.slice().sort((a, b) => b.place - a.place).slice(0, 6).map(p => { const P = V2.plantes.get(p.lignee);
    return `<li>${ESC(P?.nom || 'plante ' + p.lignee)} <span class="sourd">${pct(p.place)} de la place${p.stade ? ', ' + (ST[p.stade] || p.stade) : ''}</span></li>`; }).join('')}</ol>`;
}

// --- dans la fiche d'une espèce : ce que la V2 sait de sa lignée ---
function ficheV2(t) {
  if (!estV2()) return '';
  const I = chargerV2();
  if (!I) return `<div id="ficheV2">${V2.erreur ? '' : '<p class="vide">Chargement de ce que la V2 sait de cette espèce…</p>'}</div>`;
  V2.idsV1 = new Set(inst().taxons.map(z => z.id));
  const xp = V2.T?.plantes?.[t.id];
  if (xp) { const P = V2.plantes.get(xp.lignee); if (!P) return '<div id="ficheV2"></div>';
    const R = Object.entries(P.rendement || {}).map(([k, v]) => `${ESC(k)} ${fx(v, 2)}`).join(', ');
    return `<div id="ficheV2"><h2>Ce que la V2 en sait</h2><dl class="faits vie">${[['Lignée de l\'herbier', `${ESC(P.nom)} <span class="sourd">n° ${P.id}</span>`], ['Port', `${ESC(P.port)}, ${fx(P.hauteur_m, 2)} m`],
      ['Ce qu\'elle donne', R || '—'], ['Caractères', (P.caracteres || []).map(ESC).join(', ') || '—'], ['Défense contre les brouteurs', pct(P.defense || 0)], ['Feuillage qui tombe l\'hiver', pct(P.caduc || 0)],
      ['Née', P.parent == null ? (P.ne ? `au cycle ${P.ne}` : 'fondatrice') : `au cycle ${P.ne}, de la lignée ${P.parent}`]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`; }
  const x = V2.T?.taxons?.[t.id], l = x && V2.parId.get(x.lignee);
  if (!l) { const e = x && V2.eteintes.get(x.lignee); return `<div id="ficheV2">${e ? `<h2>Ce que la V2 en sait</h2><p>La lignée ${ESC(e.nom)} s'est éteinte au cycle ${e.eteinte}.</p>` : ''}</div>`; }
  const par = l.parent != null ? (V2.parId.get(l.parent) || V2.eteintes.get(l.parent)) : null;
  let h = `<div id="ficheV2"><h2>Ce que la V2 en sait</h2>
    <p>Dans la V2, c'est la lignée <b>${ESC(l.nom)}</b> (n° ${l.id}) : ${l.parent == null ? `une fondatrice${l.v1?.nom ? `, venue de la lignée « ${ESC(l.v1.nom)} » de la v1` : ''}` : `séparée au cycle ${l.ne} de ${par ? lienV2(par) : 'la lignée ' + l.parent}${V2.eteintes.has(l.parent) ? ' (éteinte depuis)' : ''}`}. ${nb(l.effectif)} bêtes, ${nb((l.biomasse_kg || 0) / 1000)} t.
    ${(l.fiches || []).length > 1 ? ` Le compilateur la décrit par ${l.fiches.length} représentants, un par façon de vivre.` : ''}</p>`;
  for (const f of (l.fiches || []).slice().sort((a, b) => (b.part || 0) - (a.part || 0))) {
    const A = f.anatomie || {}, d = A.digestion || {}, r = f.regime || {}, ap = f.apprentissage;
    const vie = [
      ['Son corps', `${fx(A.masse_kg, 3)} kg, ${(n => n ? `${n} membre${n > 1 ? 's' : ''}` : 'sans membres')((A.appendices || []).length)}${A.vitesse_max != null ? `, ${fx(A.vitesse_max, 2)} m/s au plus` : ''}${A.force_N != null ? `, ${fx(A.force_N, 2)} N de force` : ''}`],
      ['Ce qu\'elle digère', `la chair à ${fx(d.chair, 2)}, les plantes à ${fx(d.plantes, 2)}${estChasseurV2(f) ? ' <span class="sourd">(un génome de chasseur)</span>' : ''}`],
      ['Ce qu\'elle prend (mesuré)', `${v2Pct(r.plantes)} de plantes, ${v2Pct(r.insectes)} d'insectes, ${v2Pct(r.proies)} de proies`],
      ...(ap ? [['Ce qu\'elle doit à sa vie', `${pct(ap.part_apprise || 0)} de ce qu'elle prend vient de ce qu'elle apprend en grandissant${ap.part_transmise ? `, ${pct(ap.part_transmise)} de la tradition des siens` : ''}`]] : []),
      ...((f.changements || []).length ? [['Depuis son ancêtre', f.changements.map(c => ESC(c.texte)).join(' ; ')]] : []),
      ...(f.fidelite?.ratio != null ? [['Ce que lit un jeu', `ses règles compilées prennent ${pct(f.fidelite.ratio)} de ce que prend son cerveau${(f.approximations || []).filter(a => !/^les règles compilées prennent/.test(a)).length ? ` <span class="sourd">(${f.approximations.filter(a => !/^les règles compilées prennent/.test(a)).map(ESC).join(' ; ')})</span>` : ''}`]] : [])
    ];
    const preuves = [
      ...(f.capacites || []).map(c => [`${ESC(c.nom)}${c.origine ? ` <span class="sourd">(${ESC(c.origine)})</span>` : ''}`, c.preuve]),
      ...(f.comportements || []).map(c => [ESC(c.motif || c.cle), c.preuve]),
      ...(f.structures || []).filter(s => s.nouvelle).map(s => [(s.quoi || '').length > 40 ? 'un organe neuf' : `organe neuf : ${ESC(s.quoi)}`, s.preuve]),
      ...(f.signature || []).filter(s => s.sens === 'sert').sort((a, b) => Math.abs(b.effet) - Math.abs(a.effet)).slice(0, 3).map(s => [`${ESC(s.geste)}${s.quand ? ', ' + ESC(s.quand) : ''}`, s.preuve]),
      ...(f.strategies || []).slice().sort((a, b) => (b.nouvelle - a.nouvelle) || (b.rapport - a.rapport)).slice(0, 2).map(s => [`la suite « ${ESC(s.actes)} »${s.nouvelle ? ' (nouvelle)' : ''}`, s.preuve])
    ];
    h += `<div class="v2-rep"><h3>${ESC(f.epithete || 'son représentant')}, ${ESC(habV2(f.habitat))} <span class="sourd">· ${pct(f.part || 0)} des bêtes</span></h3>${f.phrase ? `<p>${ESC(f.phrase)}</p>` : ''}
      <dl class="faits vie">${vie.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${preuves.length ? `<h4>Ce que le compilateur prouve</h4><ul class="v2-preuves">${preuves.map(([k, p]) => `<li><b>${k}</b>${p ? ` : <span class="v2-preuve">${ESC(p)}</span>` : ''}</li>`).join('')}</ul>` : ''}</div>`;
  }
  if ((l.memoire || []).length) h += `<h3>Sa mémoire des joueurs</h3><div class="defile"><table><tr><th>zone</th><th class="n">exposition</th><th class="n">méfiance</th><th class="n">habituation</th><th class="n">attrait</th><th class="n">néophobie</th><th>attitude</th></tr>
    ${l.memoire.map(m => `<tr><td>${m.zone} <span class="sourd">${ESC(habV2(m.habitat))}</span></td><td class="n">${v2Pct(m.exposition)}</td><td class="n">${v2Pct(m.mefiance)}</td><td class="n">${v2Pct(m.habituation)}</td><td class="n">${v2Pct(m.attrait)}</td><td class="n">${v2Pct(m.neophobie)}</td><td>${m.attitude ? ESC(m.attitude) : '<span class="sourd">—</span>'}</td></tr>`).join('')}</table></div>`;
  return h + `<p class="note">Les preuves sont des contrefactuels : on rejoue la bête sans le sens, le geste ou l'organe, sur les mêmes scénarios, et on mesure ce qu'elle y perd. <button class="lien" data-aller="v2">Tout ce que publie la V2</button></p></div>`;
}

// --- « Simuler » : le laboratoire de la page fait tourner la v1 ---
function simulerV2() {
  const P = E.profil?.monde || {};
  return `<section class="simulation-panel"><p class="atlas-kicker">LABORATOIRE / EXPÉRIENCE LOCALE</p><h2>Simuler la suite</h2>
    <p class="note">Ce monde tourne sur le moteur V2. Le laboratoire de cette page fait tourner le moteur de la v1 : sur ce monde, il inventerait une suite que la V2 ne produirait pas. Il est donc fermé ici.</p>
    <p class="note">La V2 avance chaque nuit${P.heure ? ` à ${ESC(P.heure)} UTC` : ''}, ${P.cycles_par_jour ? `${P.cycles_par_jour} cycles d'un coup` : 'plusieurs cycles d\'un coup'}, sur le serveur du monde. Pour la faire tourner chez vous, il faut Node.js et le dépôt d'Orvane : <code>v2/LISEZ-MOI.md</code> dit comment.</p>
    <button class="lien" data-aller="v2">Voir ce que publie la V2</button></section>`;
}
