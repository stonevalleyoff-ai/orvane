// Orvane V2, prototype — LA PAGE (app.js)
// Elle ne simule rien : elle lit ce que publie le monde (le travailleur, ou une série déjà calculée dans resultats/) et le
// montre : la carte, les courbes, la généalogie des lignées, le journal, et la fiche d'une lignée, avec ce qu'en ferait un jeu
// et un film de l'arène.
'use strict';
(function () {
const $ = s => document.querySelector(s);
const T = window.V2Traducteur;
const NOM_HAB = { plaine: 'plaine', foret: 'forêt', falaise: 'falaise', grotte: 'grotte', marais: 'marais',
  // le lot G : les habitats que lit le climat
  prairie: 'prairie', taiga: 'taïga', jungle: 'jungle', savane: 'savane', steppe: 'steppe', toundra: 'toundra', desert: 'désert', 'desert-froid': 'désert froid',
  maquis: 'maquis', lande: 'lande', montagne: 'montagne', sommets: 'sommets', glacier: 'glacier', mangrove: 'mangrove', cote: 'côte' };
const COUL_HAB = { plaine: '#5b5a36', foret: '#2f5a38', falaise: '#5d5650', grotte: '#2e2a3d', marais: '#2c5459',
  prairie: '#5b5a36', taiga: '#25463a', jungle: '#1f5a2a', savane: '#7a6a35', steppe: '#6b6646', toundra: '#55606a', desert: '#8a7444', 'desert-froid': '#6f6a5a',
  maquis: '#556b3a', lande: '#5a4f5e', montagne: '#6b625a', sommets: '#8f8c88', glacier: '#b9c6cf', mangrove: '#2c5a4a', cote: '#9a8a62' };
const MER = '#1d2e3f';
const FAMILLES = { rampeur: { nom: 'du rampeur', c: '#338ced' }, brouteur: { nom: 'du brouteur', c: '#e76624' }, chasseur: { nom: 'du chasseur', c: '#00a888' } };
const REGIMES = [['plantes', 'plantes', '#338ced'], ['insectes', 'insectes', '#e76624'], ['proies', 'proies', '#00a888']];
const fmt = n => n >= 1e6 ? (n / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' M' : n >= 1e4 ? Math.round(n / 1e3).toLocaleString('fr-FR') + ' k' : Math.round(n).toLocaleString('fr-FR');
const pc = x => Math.round(x * 100) + ' %';
const el = (tag, attrs = {}, ...enfants) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
  for (const c of enfants.flat()) if (c != null) e.append(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  return e;
};
const SVG = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}) => { const e = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

let D = null, worker = null, choisie = null, film = null, lecture = null;

// ——— la bulle ———
const bulle = $('#bulle');
function montrer(ev, titre, lignes) {
  bulle.replaceChildren(el('div', { class: 't' }, titre), ...lignes.map(l => {
    const d = el('div', { class: 'l' });
    if (l.c) { const i = el('i'); i.style.background = l.c; d.append(i); }
    if (l.v != null) d.append(el('b', {}, l.v));
    d.append(document.createTextNode(' ' + l.t));
    return d;
  }));
  bulle.style.display = 'block';
  const x = Math.min(ev.clientX + 14, window.innerWidth - bulle.offsetWidth - 8), y = Math.min(ev.clientY + 14, window.innerHeight - bulle.offsetHeight - 8);
  bulle.style.left = x + 'px'; bulle.style.top = y + 'px';
}
const cacher = () => { bulle.style.display = 'none'; };

// ——— les lignées ———
function toutes() { if (!D || !D.instantane) return []; return D.instantane.lignees.concat(D.instantane.eteintes || []); }
function famille(l) {
  if (l.famille) return l.famille;
  const T0 = toutes(); let x = l; while (x && x.parent) x = T0.find(y => y.id === x.parent);
  return x ? ['rampeur', 'brouteur', 'chasseur'][x.id - 1] : null;
}
const couleur = l => (FAMILLES[famille(l)] || { c: '#93a0b0' }).c;
const masse = l => l.fiches && l.fiches[0] ? l.fiches[0].anatomie.masse_kg : 1;
const titreL = l => `${l.nom}${l.epithete ? ' ' + l.epithete : ''}`;

// ——— l'état ———
function renderEtat(texte) {
  const e = $('#etat'); e.replaceChildren();
  if (texte) { e.append(texte); return; }
  if (!D || !D.instantane) return;
  const h = D.historique[D.historique.length - 1] || {}, m = D.meta;
  e.append('Graine ', el('b', {}, m.graine), ' · mode ', el('b', {}, m.mode.replace(/_/g, ' ')), ' · cycle ', el('b', {}, D.instantane.cycle), ` sur ${m.cycles} (${Math.round(D.instantane.cycle / 12)} ans) · `,
    el('b', {}, h.lignees ?? '–'), ' lignées vivantes · ', el('b', {}, toutes().length), ' nées en tout · ', el('b', {}, fmt(m.evaluations || 0)), ' évaluations dans l\'arène',
    m.duree_s ? ` · ${m.duree_s} s de calcul` : '');
  $('#barre').style.width = Math.min(100, 100 * D.instantane.cycle / m.cycles) + '%';
}

// ——— la carte ———
function preparer(cv, hauteur) {
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = hauteur(W);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, W, H };
}
// les couches de la carte : l'habitat (et les lignées), ou une grandeur physique, sur une rampe d'une seule teinte (sombre : peu)
const COUCHES = {
  habitat: { nom: 'habitats et lignées' },
  temperature: { nom: 'température du mois', v: z => z.temperature, u: ' °C', rampe: ['#4a1f05', '#f8c39a'] },
  temperature_annuelle: { nom: 'température de l\'année', v: z => z.temperature_annuelle, u: ' °C', rampe: ['#4a1f05', '#f8c39a'] },
  pluie: { nom: 'pluie de l\'année', v: z => z.pluie_annuelle_mm, u: ' mm', rampe: ['#0e2d5e', '#9dc8f7'] },
  eau_sol: { nom: 'eau du sol', v: z => Math.round(z.eau_sol * 100), u: ' %', rampe: ['#0e2d5e', '#9dc8f7'] },
  neige: { nom: 'neige', v: z => z.neige_mm, u: ' mm', rampe: ['#0e2d5e', '#9dc8f7'] },
  altitude: { nom: 'altitude', v: z => z.altitude_m, u: ' m', rampe: ['#2a2a2a', '#d8d2c4'] }
};
const melangeCouleur = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A0 = h(a), B0 = h(b); return `rgb(${A0.map((v, i) => Math.round(v + (B0[i] - v) * t)).join(',')})`; };
function renderCarte() {
  const inst = D && D.instantane; if (!inst) return;
  const cv = $('#carte'), { larg, haut, zones } = inst.carte, couche = COUCHES[$('#couche').value] || COUCHES.habitat;
  // ce que montre la carte : le continent du lot G (sa mer, ses latitudes), ou la petite carte d'avant (un océan à l'ouest)
  { const lats = zones.map(z => z.latitude), sud = Math.round(Math.min(...lats)), nord = Math.round(Math.max(...lats)), q = $('#carte-quoi');
    if (q) q.textContent = zones.length < larg * haut
      ? `Un continent de ${zones.length} zones de 250 km, entre ${sud} et ${nord}° nord, la mer autour (en bleu), ses chaînes et ses îles.`
      : `Un continent de ${zones.length} zones de 250 km, entre ${sud} et ${nord}° nord, l'océan à l'ouest.`; }
  const { ctx, W } = preparer(cv, w => w * haut / larg), c = W / larg, ligne = z => haut - 1 - z.y;   // le nord en haut
  ctx.clearRect(0, 0, W, c * haut);
  // (le continent du lot G : la mer autour et entre les terres ; une case sans zone est de la mer)
  if (zones.length < larg * haut) { ctx.fillStyle = MER; ctx.fillRect(0, 0, W, c * haut); }
  const ecrire = c >= 40;   // (sur une grande carte, les cases sont trop petites pour leur nom : le survol le dit)
  ctx.font = '10px system-ui, sans-serif';
  const vals = couche.v ? zones.map(couche.v) : null, lo = vals ? Math.min(...vals) : 0, hi = vals ? Math.max(...vals) : 1;
  for (const z of zones) {
    const X = z.x * c, Y = ligne(z) * c;
    if (couche.v) {
      const v = couche.v(z); ctx.fillStyle = melangeCouleur(couche.rampe[0], couche.rampe[1], hi > lo ? (v - lo) / (hi - lo) : 0.5); ctx.fillRect(X + 1, Y + 1, c - 2, c - 2);
      if (ecrire) { ctx.fillStyle = 'rgba(232,237,242,.85)'; ctx.fillText(Math.round(v) + couche.u, X + 5, Y + 14); }
      if (ecrire) { ctx.fillStyle = 'rgba(232,237,242,.45)'; ctx.fillText(NOM_HAB[z.habitat] || z.habitat, X + 5, Y + c - 6); }
    } else {
      ctx.fillStyle = COUL_HAB[z.habitat] || '#555'; ctx.fillRect(X + 1, Y + 1, c - 2, c - 2);
      if (ecrire) { ctx.fillStyle = 'rgba(232,237,242,.45)'; ctx.fillText(NOM_HAB[z.habitat] || z.habitat, X + 5, Y + c - 6); }
      const ici = inst.lignees.map(l => ({ l, b: (l.zones[z.id] || 0) * masse(l) })).filter(x => x.b > 0).sort((a, b) => b.b - a.b).slice(0, 4);
      ici.forEach((x, k) => {
        const r = Math.max(2.5, Math.min(c / 5, 1.4 * Math.log10(1 + x.b)));
        ctx.beginPath(); ctx.arc(X + c * (0.2 + 0.2 * k), Y + c * 0.38, r, 0, 7);
        ctx.fillStyle = couleur(x.l); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#171d25'; ctx.stroke();
      });
    }
    // le vent du mois : une flèche (vers l'est : à droite ; vers le nord : en haut)
    if (z.vent && $('#vent').checked) {
      const [u, v] = z.vent, n = Math.hypot(u, v) || 1, l = Math.min(c * 0.35, 4 * n), cx = X + c * 0.78, cy = Y + c * 0.72, dx = u / n * l, dy = -v / n * l;
      ctx.strokeStyle = 'rgba(232,237,242,.7)'; ctx.fillStyle = 'rgba(232,237,242,.7)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx - dx / 2, cy - dy / 2); ctx.lineTo(cx + dx / 2, cy + dy / 2); ctx.stroke();
      const a = Math.atan2(dy, dx); ctx.beginPath(); ctx.moveTo(cx + dx / 2, cy + dy / 2);
      ctx.lineTo(cx + dx / 2 - 5 * Math.cos(a - 0.5), cy + dy / 2 - 5 * Math.sin(a - 0.5)); ctx.lineTo(cx + dx / 2 - 5 * Math.cos(a + 0.5), cy + dy / 2 - 5 * Math.sin(a + 0.5)); ctx.fill();
    }
  }
  const zoneSous = ev => { const r = cv.getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) / c), y = haut - 1 - Math.floor((ev.clientY - r.top) / c); return zones.find(q => q.x === x && q.y === y); };
  cv.onpointermove = ev => {
    const z = zoneSous(ev); if (!z) return cacher();
    const ici = inst.lignees.filter(l => l.zones[z.id] > 0).sort((a, b) => b.zones[z.id] * masse(b) - a.zones[z.id] * masse(a)).slice(0, 5);
    const m = z.matiere || {};
    montrer(ev, `zone ${z.id} · ${NOM_HAB[z.habitat]} · ${z.latitude}° N, ${z.altitude_m} m`, [
      { v: `${z.temperature} °C`, t: `ce mois (${z.temperature_annuelle} °C sur l'année)` },
      { v: `${z.pluie_mm} mm`, t: `de pluie ce mois (${z.pluie_annuelle_mm} mm par an)${z.neige_mm ? `, ${z.neige_mm} mm de neige` : ''}` },
      { v: `${Math.round(z.eau_sol * 100)} %`, t: `d'eau dans le sol, ${z.eau_surface_mm} mm en surface${z.courant > 0.05 ? `, courant ${z.courant} m/s` : ''}` },
      { v: `${Math.hypot(...z.vent).toFixed(1)} m/s`, t: `de vent ; ${z.photoperiode} h de jour, lumière ${z.lumiere}` },
      { t: `sol : roche ${Math.round((m.roche || 0) * 100)} %, sol ${Math.round((m.sol || 0) * 100)} %, sable ${Math.round((m.sable || 0) * 100)} %, vase ${Math.round((m.vase || 0) * 100)} % ; couvert ${z.couvert}, cavités ${z.cavites}` },
      { v: z.plantes_t, t: `t de fibres, ${z.pousses_t ?? '–'} t de pousses, ${z.insectes_t} t d'insectes` },
      // le lot D : la défense des plantes, ce qui en est brouté ; l'azote du sol et ce qu'il fait à la pousse
      ...(z.defense != null ? [{ v: z.defense, t: `de défense des plantes (de 0 à 1) ; ${(100 * z.broutee).toFixed(2)} % de leur pousse broutée` }] : []),
      ...(z.azote_kg_km2 != null ? [{ v: `${Math.round(z.azote_kg_km2)} kg/km²`, t: `d'azote dans le sol : la pousse y est ${z.pousse_sol} fois celle du climat seul` }] : []),
      ...ici.map(l => ({ c: couleur(l), v: fmt(l.zones[z.id]), t: titreL(l) }))]);
  };
  cv.onpointerleave = cacher;
  cv.onclick = ev => {
    const z = zoneSous(ev); if (!z) return;
    const l = inst.lignees.filter(l => l.zones[z.id] > 0).sort((a, b) => b.zones[z.id] * masse(b) - a.zones[z.id] * masse(a))[0];
    if (l) choisir(l.id);
  };
  const leg = $('#legende-carte'); leg.replaceChildren();
  if (couche.v) {
    const i = el('i'); i.style.width = '90px'; i.style.background = `linear-gradient(90deg, ${couche.rampe[0]}, ${couche.rampe[1]})`;
    leg.append(el('span', {}, `${Math.round(lo)}${couche.u} `, i, ` ${Math.round(hi)}${couche.u}`), el('span', {}, `${couche.nom}, mois ${(inst.carte.mois ?? 0) + 1} ; le nord en haut`));
  } else {
    for (const h of Object.keys(NOM_HAB).filter(h => zones.some(z => z.habitat === h))) { const i = el('i'); i.style.background = COUL_HAB[h]; leg.append(el('span', {}, i, NOM_HAB[h])); }
    for (const [k, f] of Object.entries(FAMILLES)) { const i = el('i', { class: 'rond' }); i.style.background = f.c; leg.append(el('span', {}, i, 'lignées ' + f.nom)); }
  }
}

// ——— les courbes ———
function courbe(titre, series, opt = {}) {
  const H = D.historique, n = H.length; if (n < 2) return el('div');
  const pas = Math.max(1, Math.floor(n / 500)), idx = []; for (let i = 0; i < n; i += pas) idx.push(i); if (idx[idx.length - 1] !== n - 1) idx.push(n - 1);
  const W = 620, Hh = 128, g = 46, d = opt.etiquettes ? 72 : 12, h0 = 8, b = 20;
  const xs = i => g + (W - g - d) * (H[i].c - H[0].c) / Math.max(1, H[n - 1].c - H[0].c);
  const tout = series.flatMap(s => idx.map(i => s.y(H[i]))).filter(v => Number.isFinite(v) && (!opt.log || v > 0));
  let lo = opt.log ? Math.max(1, Math.min(...tout)) : Math.min(0, ...tout), hi = Math.max(...tout, opt.log ? 10 : 1e-9);
  if (opt.log) { lo = 10 ** Math.floor(Math.log10(lo)); hi = 10 ** Math.ceil(Math.log10(hi)); }
  const ys = v => opt.log ? Hh - b - (Hh - b - h0) * (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) : Hh - b - (Hh - b - h0) * (v - lo) / (hi - lo || 1);
  const s = sv('svg', { viewBox: `0 0 ${W} ${Hh}`, role: 'img', 'aria-label': titre });
  const grille = sv('g', { class: 'axe' });
  const ticks = opt.log ? Array.from({ length: Math.round(Math.log10(hi / lo)) + 1 }, (_, k) => lo * 10 ** k) : [lo, (lo + hi) / 2, hi];
  for (const t of ticks) {
    grille.append(sv('line', { x1: g, x2: W - d, y1: ys(t), y2: ys(t), class: 'grille-l' }));
    const tx = sv('text', { x: g - 6, y: ys(t) + 4, 'text-anchor': 'end' }); tx.textContent = opt.log ? fmt(t) : (+t.toFixed(Math.abs(t) < 10 ? 2 : 0)).toLocaleString('fr-FR'); grille.append(tx);
  }
  for (const c of [H[0].c, Math.round((H[0].c + H[n - 1].c) / 2), H[n - 1].c]) { const tx = sv('text', { x: xs(H.findIndex(e => e.c >= c)), y: Hh - 4, 'text-anchor': 'middle' }); tx.textContent = 'cycle ' + c; grille.append(tx); }
  s.append(grille);
  const etiq = [];
  for (const se of series) {
    let p = ''; for (const i of idx) { const v = se.y(H[i]); if (!Number.isFinite(v) || (opt.log && v <= 0)) continue; p += (p ? 'L' : 'M') + xs(i).toFixed(1) + ',' + ys(v).toFixed(1); }
    s.append(sv('path', { d: p, class: 'ligne', stroke: se.c }));
    if (opt.etiquettes) { const v = se.y(H[n - 1]); etiq.push({ nom: se.nom, y: ys(opt.log ? Math.max(v, lo) : v) + 4 }); }
  }
  // les étiquettes au bout des lignes, écartées pour ne pas se chevaucher
  etiq.sort((a, b) => a.y - b.y);
  for (let k = 1; k < etiq.length; k++) if (etiq[k].y - etiq[k - 1].y < 12) etiq[k].y = etiq[k - 1].y + 12;
  for (const e of etiq) { const tx = sv('text', { x: W - d + 6, y: e.y, class: 'etiq' }); tx.textContent = e.nom; s.append(tx); }
  const viseur = sv('line', { y1: h0, y2: Hh - b, class: 'viseur', visibility: 'hidden' }); s.append(viseur);
  const zone = sv('rect', { x: g, y: 0, width: W - g - d, height: Hh, fill: 'transparent' }); s.append(zone);
  zone.addEventListener('pointermove', ev => {
    const r = s.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width;
    const c0 = H[0].c + (x - g) / (W - g - d) * (H[n - 1].c - H[0].c);
    let i = H.findIndex(e => e.c >= c0); if (i < 0) i = n - 1;
    viseur.setAttribute('x1', xs(i)); viseur.setAttribute('x2', xs(i)); viseur.setAttribute('visibility', 'visible');
    montrer(ev, `cycle ${H[i].c}`, series.map(se => ({ c: se.c, v: opt.format ? opt.format(se.y(H[i])) : se.y(H[i]), t: se.nom })));
  });
  zone.addEventListener('pointerleave', () => { viseur.setAttribute('visibility', 'hidden'); cacher(); });
  const boite = el('div', { class: 'courbe' }, el('h3', {}, titre));
  if (series.length > 1) {
    const lg = el('div', { class: 'legende' });
    for (const se of series) { const i = el('i', { class: 'trait' }); i.style.background = se.c; lg.append(el('span', {}, i, se.nom)); }
    boite.append(lg);
  }
  boite.append(s);
  return boite;
}
// le climat : mois par mois sur dix ans au plus ; au-delà, la moyenne glissante sur douze mois (les saisons feraient une bande)
function climat() {
  const H = D.historique, long = H.length > 120, moy = new Map();
  if (long) { let sT = 0, sP = 0; const f = [];
    H.forEach((e, i) => { const c = e.climat || { T: 0, pluie: 0 }; f.push(c); sT += c.T; sP += c.pluie; if (f.length > 12) { const o = f.shift(); sT -= o.T; sP -= o.pluie; } moy.set(e, { T: sT / f.length, pluie: sP / f.length }); }); }
  const v = (e, k) => !e.climat ? NaN : long ? moy.get(e)[k] : e.climat[k], suffixe = long ? ', moyenne sur douze mois' : '';
  return [courbe(`Climat : température moyenne des zones (°C${suffixe})`, [{ nom: 'température', c: '#e76624', y: e => v(e, 'T') }], { format: x => x.toFixed(1) + ' °C' }),
    courbe(`Climat : pluie moyenne (mm par mois${suffixe})`, [{ nom: 'pluie', c: '#338ced', y: e => v(e, 'pluie') }], { format: x => x.toFixed(0) + ' mm' })];
}
function renderCourbes() {
  if (!D || D.historique.length < 2) return;
  $('#courbes').replaceChildren(
    courbe('Lignées vivantes', [{ nom: 'lignées', c: '#338ced', y: e => e.lignees }]),
    courbe('Diversité : indice de Shannon sur la biomasse des lignées', [{ nom: 'Shannon', c: '#338ced', y: e => e.shannon }], { format: v => v.toFixed(2) }),
    ...(D.historique.some(e => e.climat) ? climat() : []),
    courbe('Biomasse animale selon ce qu\'elle digère (kg, échelle logarithmique)', REGIMES.map(([k, nom, c]) => ({ nom, c, y: e => e.regimes ? e.regimes[k] : NaN })), { log: true, etiquettes: true, format: fmt }),
    ...(D.historique.some(e => e.apprendre) ? [courbe('Apprendre : les gènes, en moyenne pesée par l\'effectif', [
      { nom: 'apprentissage', c: '#338ced', y: e => e.apprendre ? e.apprendre.apprentissage : NaN },
      { nom: 'exploration', c: '#d28e05', y: e => e.apprendre ? e.apprendre.exploration : NaN },
      { nom: 'imitation', c: '#2a9d8f', y: e => e.apprendre ? e.apprendre.imitation : NaN }], { etiquettes: true, format: v => v.toFixed(3) }),
      courbe('Ce que les bêtes apprennent (l\'écart moyen de leurs poids d\'adulte à leurs gènes)', [{ nom: 'appris', c: '#338ced', y: e => e.apprendre ? e.apprendre.appris : NaN }], { format: v => v.toFixed(3) })] : []));
}

// ——— la généalogie ———
function ordre() {
  const L = toutes(), enfants = new Map();
  for (const l of L) { const p = l.parent || 0; if (!enfants.has(p)) enfants.set(p, []); enfants.get(p).push(l); }
  const out = [], visiter = (l, prof) => { out.push({ l, prof }); for (const e of (enfants.get(l.id) || []).sort((a, b) => a.ne - b.ne || a.id - b.id)) visiter(e, prof + 1); };
  for (const r of (enfants.get(0) || []).sort((a, b) => a.id - b.id)) visiter(r, 0);
  return out;
}
function renderGenealogie() {
  if (!D || !D.instantane) return;
  const rangs = ordre(), maintenant = D.instantane.cycle || 1, W = 900, gauche = 270, droite = 40, hr = 22, H = rangs.length * hr + 24;
  const x = c => gauche + (W - gauche - droite) * c / maintenant;
  const s = sv('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'La généalogie des lignées' });
  for (const t of [0, Math.round(maintenant / 2), maintenant]) { const tx = sv('text', { x: x(t), y: H - 6, 'text-anchor': 'middle', class: 'axe' }); tx.textContent = 'cycle ' + t; s.append(tx); }
  const y = new Map(); rangs.forEach((r, k) => y.set(r.l.id, 4 + k * hr + hr / 2));
  rangs.forEach(({ l, prof }) => {
    const g = sv('g', { class: 'rang' + (choisie === l.id ? ' choisi' : '') }), yy = y.get(l.id), fin = l.eteinte || maintenant, vivante = !l.eteinte;
    g.append(sv('rect', { x: 0, y: yy - hr / 2, width: W, height: hr, fill: 'transparent', class: 'fond' }));
    if (l.parent && y.has(l.parent)) g.append(sv('line', { x1: x(l.ne), x2: x(l.ne), y1: y.get(l.parent), y2: yy, stroke: '#6b7787', 'stroke-width': 1 }));
    g.append(sv('line', { x1: x(l.ne), x2: Math.max(x(fin), x(l.ne) + 2), y1: yy, y2: yy, stroke: couleur(l), 'stroke-width': vivante ? 4 : 2, 'stroke-linecap': 'round', opacity: vivante ? 1 : 0.55 }));
    // une capacité héritée de la lignée mère se lit sur la mère
    for (const [cap, c] of Object.entries(l.capacites || {})) { if (c < l.ne) continue; const cx = x(c); g.append(sv('path', { d: `M${cx},${yy - 5}L${cx + 4},${yy}L${cx},${yy + 5}L${cx - 4},${yy}Z`, fill: '#ffb547', stroke: '#171d25', 'stroke-width': 1.5 })); }
    // les comportements observés : de petits ronds creux, au cycle où le compilateur les a vus la première fois
    for (const [, c] of Object.entries(l.comportements || {})) { if (c < l.ne) continue; g.append(sv('circle', { cx: x(c), cy: yy, r: 3.5, fill: '#171d25', stroke: '#c9b8a0', 'stroke-width': 1.5 })); }
    const nm = sv('text', { x: 8 + prof * 10, y: yy + 4, class: 'nom' }); nm.textContent = (vivante ? '' : '† ') + l.nom; g.append(nm);
    const ep = sv('text', { x: 8 + prof * 10 + l.nom.length * 7.4 + (vivante ? 6 : 18), y: yy + 4, class: 'epi' }); ep.textContent = l.epithete || ''; g.append(ep);
    g.addEventListener('click', () => choisir(l.id));
    g.addEventListener('pointermove', ev => montrer(ev, titreL(l), [
      { t: `née au cycle ${l.ne}${l.eteinte ? `, éteinte au cycle ${l.eteinte}` : ''}` },
      ...(vivante ? [{ v: fmt(l.effectif), t: 'bêtes' }] : []),
      ...Object.entries(l.capacites || {}).map(([k, c]) => ({ c: '#ffb547', t: `${k} (cycle ${c})` })),
      ...Object.entries(l.comportements || {}).filter(([, c]) => c >= l.ne).map(([k, c]) => ({ c: '#c9b8a0', t: `observé : ${k.replace(':', ' (')}) (cycle ${c})` }))]));
    g.addEventListener('pointerleave', cacher);
    s.append(g);
  });
  $('#genealogie').replaceChildren(s);
}

// ——— le journal ———
const RECIT = {
  speciation: e => [el('b', {}, e.nom), ` se sépare de ${e.nomParent} (distance ${e.distance}, chevauchement ${e.chevauchement}${e.sexuee ? ' ; elles ne se croisent plus' : ''})`],
  structure: e => [el('span', { class: 'marque' }, e.premiere ? 'Première : ' : ''), el('b', {}, 'une structure nouvelle qui sert'), ` chez ${e.nom} (${NOM_HAB[e.habitat] || e.habitat}). ${e.preuve}`],
  extinction: e => [el('b', {}, e.nom), ` ${e.epithete || ''} s'éteint`],
  transformation: e => [el('b', {}, e.nom), ` change de forme (distance ${e.distance})`],
  'nouveauté': e => [el('span', { class: 'marque' }, e.premiere ? 'Première : ' : ''), el('b', {}, e.capacite), ` chez ${e.nom} (${NOM_HAB[e.habitat] || e.habitat}). ${e.preuve}`],
  comportement: e => [el('span', { class: 'marque obs' }, e.premiere ? 'Observé pour la première fois : ' : 'Observé : '), el('b', {}, e.motif), ` chez ${e.nom} (${NOM_HAB[e.habitat] || e.habitat}). ${e.preuve}`],
  habitat: e => [`la zone ${e.zone} passe de ${NOM_HAB[e.de]} à ${NOM_HAB[e.vers]}`],
  // le lot E : ce que le compilateur voit sans catalogue, et qui se réplique hors échantillon
  'dépendance': e => [el('span', { class: 'marque obs' }, e.premiere ? 'Première dépendance : ' : 'Dépendance : '), el('b', {}, e.quoi), ` chez ${e.nom} (${NOM_HAB[e.habitat] || e.habitat}). ${e.preuve}`],
  convergence: e => [el('span', { class: 'marque' }, 'Convergence : '), el('b', {}, e.quoi), ` chez ${e.nom} (${NOM_HAB[e.habitat] || e.habitat}). ${e.preuve}`],
  'stratégie': e => [el('span', { class: 'marque obs' }, e.premiere ? 'Première stratégie : ' : 'Stratégie : '), el('b', {}, `« ${e.quoi} »`), ` chez ${e.nom} (${NOM_HAB[e.habitat] || e.habitat}). ${e.preuve}`]
};
function renderJournal() {
  if (!D) return;
  const voir = new Set([...document.querySelectorAll('.filtres input:checked')].map(i => i.value));
  const L = D.journal.filter(e => voir.has(e.type)).slice(-400).reverse();
  $('#journal').replaceChildren(...L.map(e => el('li', { class: e.type === 'nouveauté' || e.type === 'structure' || e.type === 'convergence' ? 'nouveaute' : e.type === 'comportement' || e.type === 'dépendance' || e.type === 'stratégie' ? 'comportement' : '' }, el('span', { class: 'c' }, e.cycle), ...(RECIT[e.type] ? RECIT[e.type](e) : [JSON.stringify(e)]))));
  if (!L.length) $('#journal').append(el('li', {}, 'Rien encore.'));
}

// ——— le portrait : un dessin procédural, d'après l'anatomie publiée ———
function portrait(cv, a, coul) {
  const { ctx, W, H } = preparer(cv, () => cv.clientHeight || 140);
  ctx.clearRect(0, 0, W, H);
  const taille = 18 + 14 * Math.max(0, Math.min(4, Math.log10(a.masse_kg) + 2.3)), cx = W / 2, sol = H - 18, cy = sol - taille * 0.9;
  ctx.strokeStyle = '#3a475b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, sol); ctx.lineTo(W - 10, sol); ctx.stroke();
  const n = a.appendices.length;
  a.appendices.forEach((p, k) => {
    const px = cx - taille * 0.8 + (n > 1 ? k * (1.6 * taille) / (n - 1) : taille * 0.8), lg = Math.min(sol - cy, 10 + p.longueur * taille);
    ctx.strokeStyle = coul; ctx.lineWidth = 1.5 + 3 * p.muscle; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, cy + taille * 0.3); ctx.lineTo(px + (k % 2 ? 4 : -4), cy + taille * 0.3 + lg); ctx.stroke();
    if (p.accroche > 0.3) { ctx.fillStyle = '#ffb547'; ctx.beginPath(); ctx.arc(px + (k % 2 ? 4 : -4), cy + taille * 0.3 + lg, 2 + 3 * p.accroche, 0, 7); ctx.fill(); }
  });
  ctx.fillStyle = coul; ctx.beginPath(); ctx.ellipse(cx, cy, taille, taille * 0.55, 0, 0, 7); ctx.fill();
  if (a.carapace > 0.2) { ctx.strokeStyle = '#c9b8a0'; ctx.lineWidth = 2 + 6 * a.carapace; ctx.beginPath(); ctx.ellipse(cx, cy, taille, taille * 0.55, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
  const mem = Math.max(0, ...a.appendices.map(p => p.membrane));
  if (mem > 0.15) { ctx.fillStyle = `rgba(255,181,71,${0.25 + 0.5 * mem})`; ctx.beginPath(); ctx.arc(cx + taille * 0.85, cy + taille * 0.35, 4 + taille * 0.35 * mem, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#0b0f14'; ctx.beginPath(); ctx.arc(cx + taille * 0.6, cy - taille * 0.15, 2 + 5 * a.yeux, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8edf2'; ctx.beginPath(); ctx.arc(cx + taille * 0.6 + 1, cy - taille * 0.15 - 1, 1 + 1.5 * a.yeux, 0, 7); ctx.fill();
  if (a.oreilles > 0.2) { ctx.fillStyle = coul; ctx.beginPath(); ctx.moveTo(cx + taille * 0.25, cy - taille * 0.45); ctx.lineTo(cx + taille * 0.35, cy - taille * (0.6 + a.oreilles)); ctx.lineTo(cx + taille * 0.5, cy - taille * 0.45); ctx.fill(); }
}

// ——— la fiche ———
function ligneT(k, v) { return el('tr', {}, el('td', {}, k), el('td', {}, v)); }
function choisir(id) { choisie = id; renderGenealogie(); renderFiche(); arreterFilm(); $('#fiche').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function renderFiche() {
  const boite = $('#fiche');
  if (!D || choisie == null) return;
  const l = toutes().find(x => x.id === choisie); if (!l) return;
  const T0 = toutes(), parent = T0.find(x => x.id === l.parent);
  const tete = el('div', { class: 'fiche-tete' });
  const cv = el('canvas', { class: 'portrait', width: 200, height: 140 });
  const infos = el('div', {}, el('h3', {}, titreL(l)),
    el('div', { class: 'sous' }, `lignée ${FAMILLES[famille(l)] ? FAMILLES[famille(l)].nom : ''} · née au cycle ${l.ne}${parent ? ` de ${parent.nom}` : ''}${l.eteinte ? ` · éteinte au cycle ${l.eteinte}` : ''}`));
  if (!l.eteinte) infos.append(el('div', {}, `${fmt(l.effectif)} bêtes · ${fmt(l.biomasse_kg)} kg · vit en ${Object.entries(l.habitats).sort((a, b) => b[1] - a[1]).map(([h, p]) => `${NOM_HAB[h]} ${pc(p)}`).join(', ')}`));
  tete.append(cv, infos);
  const f = l.fiches && l.fiches[0];
  const contenu = [tete];
  if (!l.eteinte && f && f.phrase) contenu.push(el('p', { class: 'phrase' }, f.phrase));
  if (l.eteinte) contenu.push(el('p', { class: 'vide' }, 'Une lignée éteinte ne publie plus de fiche.'));
  else if (!f) contenu.push(el('p', { class: 'vide' }, 'Le compilateur n\'a pas encore passé sur cette lignée (il passe tous les 25 cycles).'));
  else {
    const a = f.anatomie, c = f.comportement;
    const anat = el('div', { class: 'bloc' }, el('h4', {}, 'anatomie (la biologie)'), el('table', {},
      ligneT('masse', `${a.masse_kg} kg`), ligneT('appendices', a.appendices.map(p => `L${p.longueur} m${p.muscle} a${p.accroche} b${p.membrane}`).join(' · ') || 'aucun'),
      ligneT('force / poids', `${a.force_N} N / ${a.poids_N} N`), ligneT('accroche', `${a.accroche_N} N (${a.accroche_N >= a.poids_N ? 'tient sur une paroi' : 'ne tient pas son poids'})`),
      ligneT('vitesse', `${a.vitesse_max} m/s`), ligneT('yeux, oreilles', `${a.yeux}, ${a.oreilles}`), ligneT('émetteur', `${a.emetteur.puissance} W à la fréquence ${a.emetteur.frequence}`),
      ligneT('carapace', a.carapace), ligneT('digestion', `plantes ${a.digestion.plantes}, chair ${a.digestion.chair}`),
      ...(a.tenir_N != null ? [ligneT('prise', `${a.tenir_N} N (une pierre de ${Math.round(a.tenir_N / 9.8 * 1000)} g au plus)`)] : []),
      ...(a.plan ? [ligneT('plan du corps', `${a.plan.segments} segment${a.plan.segments > 1 ? 's' : ''}, ${a.appendices.filter(x => !x.fourche).length} membres, ${a.appendices.filter(x => x.fourche).length} fourches ; ${a.plan.regulateurs} gènes régulateurs`)] : []),
      ...(f.stades ? [ligneT('le jeune', `${f.stades.jeune.masse_kg} kg, ${f.stades.jeune.membres} membres ; métamorphose ${f.stades.metamorphose}${f.stades.diete_jeune ? ` ; il mange ${Object.entries(f.stades.diete_jeune).sort((x, y) => y[1] - x[1]).map(([k, p]) => `${k} ${pc(p)}`).join(', ')}` : ''}`)] : []),
      ...(a.sexe != null ? [ligneT('sexe', `${pc(a.sexe)} des petits naissent de deux parents`)] : []),
      // le lot D : les tissus nouveaux, la détoxication, le cerveau, la plasticité
      ...(a.toxine != null ? [ligneT('tissus', `toxine ${a.toxine}, couleur ${a.contraste < 0.95 ? 'camouflée' : a.contraste > 1.05 ? 'vive' : 'celle des ancêtres'} (contraste ${a.contraste}), panse ${a.panse}, réserve ${a.reserve} ; détoxication ${a.detox ?? 0}`)] : []),
      ...(a.neurones != null ? [ligneT('cerveau', `${a.neurones} neurones cachés (les ancêtres : 10)${a.plasticite ? ` ; un corps plastique (${a.plasticite}) : il change avec le milieu où il se développe` : ''}`)] : []),
      ...(a.apprendre ? [ligneT('apprendre', `apprentissage ${a.apprendre.apprentissage}, exploration ${a.apprendre.exploration}, imitation ${a.apprendre.imitation}`),
        ligneT('ce qui la récompense', `manger ${a.apprendre.appetit}, éviter la douleur ${a.apprendre.douleur}, l'effort ${a.apprendre.paresse}`)] : [])),
      el('p', { class: 'aide' }, 'Appendices : L longueur, m muscle, a accroche, b membrane. Aucun n\'est nommé : leur fonction vient de ce que la bête en fait.'));
    const comp = el('div', { class: 'bloc' }, el('h4', {}, `ce qu'elle fait (la cognition, en ${NOM_HAB[f.habitat]})`), el('table', {},
      ligneT('digère', REGIMES.map(([k, n]) => `${n} ${pc(f.regime[k])}`).join(', ')),
      ligneT('au sol, sur la paroi, en l\'air', `${pc(c.sol)}, ${pc(c.paroi)}, ${pc(c.air)}`), ligneT('enfouie', pc(c.enfoui)),
      ligneT('émet', `${pc(c.emission)} du temps${c.emission > 0.05 ? `, immobile ${pc(c.emissionImmobile)}` : ''}`),
      ligneT('vitesse moyenne', `${c.vitesse} m/s`), ligneT('danger en vue', pc(c.danger)),
      ...(c.tient != null ? [ligneT('porte un objet', `${pc(c.tient)} du temps${c.amandes ? ` · ${c.amandes} amandes mangées (16 expériences)` : ''}`)] : [])));
    // ce qu'elle doit à sa vie : adulte, naïve, grandie sans tradition
    const ap = f.apprentissage, vie = el('div', { class: 'bloc' }, el('h4', {}, 'ce qu\'elle doit à sa vie (l\'apprentissage)'));
    if (!ap) vie.append(el('p', { class: 'vide' }, 'Elle n\'apprend pas : dans ce mode, ou sans plasticité, l\'adulte fait ce que font ses gènes.'));
    else vie.append(el('table', {},
      ligneT('adulte (elle a grandi)', ap.gain.adulte), ligneT('la même, naïve', `${ap.gain.naive} (${ap.part_apprise >= 0 ? '+' : ''}${pc(ap.part_apprise)} dus à ce qu'elle a appris)`),
      ...(ap.gain.sans_tradition != null ? [ligneT('grandie sans tradition', `${ap.gain.sans_tradition} (${ap.part_transmise >= 0 ? '+' : ''}${pc(ap.part_transmise)} dus aux siens)`)] : [ligneT('tradition', ap.imite ? 'elle imite, mais les siens n\'ont rien laissé ici' : 'aucune')]),
      ligneT('ampleur de l\'appris', ap.appris)),
      el('p', { class: 'aide' }, 'Ce que prend la bête par seconde (gain digéré). Ce qu\'elle apprend ne passe pas dans ses gènes ; il passe aux jeunes par la tradition, s\'ils imitent.'));
    const caps = el('div', { class: 'bloc' }, el('h4', {}, 'capacités révélées (le compilateur)'));
    for (const s of (f.structures || []).filter(s => s.nouvelle)) caps.append(el('div', { class: 'cap' }, el('b', {}, `structure nouvelle${s.sert ? ' qui sert' : ''} : ${s.quoi}`), el('div', { class: 'preuve' }, s.preuve)));
    if (!f.capacites.length && !(f.structures || []).some(s => s.nouvelle)) caps.append(el('p', { class: 'vide' }, 'Rien que les contrefactuels distinguent du hasard.'));
    const horsE = x => x.replique === false ? ' — ne se réplique pas hors échantillon' : x.replique === true ? ' — répliquée hors échantillon' : '';
    if (f.replication && f.replication.pretentions) caps.append(el('p', { class: 'aide' }, `Hors échantillon (${f.replication.scenarios} scénarios neufs) : ${f.replication.repliquees} prétentions sur ${f.replication.pretentions} se répliquent.`));
    for (const k of f.capacites) caps.append(el('div', { class: 'cap' }, el('b', {}, k.nom + (k.origine ? ` (${k.origine})` : '') + horsE(k)), el('div', { class: 'prim' }, k.primitives.join(' + ') + (k.contexte ? ' · ' + Object.entries(k.contexte).map(([a, b]) => `${a} : ${b}`).join(', ') : '')), el('div', { class: 'preuve' }, k.preuve)));
    const fid = f.fidelite;
    const regles = el('div', { class: 'bloc' }, el('h4', {}, 'règles compilées (ce qu\'un jeu exécute)'), el('table', {},
      ligneT('situations tabulées', Object.keys(f.regles.table).length + ` sur ${f.regles.gestes.includes('saisir') ? 160 : 80}`), ligneT('ce que prend le cerveau', fid.gain_cerveau), ligneT('ce que prennent les règles', `${fid.gain_regles} (${pc(fid.ratio)})`),
      ligneT('risque', `${fid.risque_cerveau} → ${fid.risque_regles} par seconde`)));
    for (const ap of f.approximations) regles.append(el('p', { class: 'aide' }, '⚠ ' + ap));
    const jeux = el('div', { class: 'bloc' }, el('h4', {}, 'dans un jeu (le traducteur)'));
    for (const p of Object.values(T.PROFILS)) {
      const inc = T.incarner(f, p), d = el('div', { class: 'jeu' }, el('b', {}, inc.jeu), el('div', {}, inc.corps));
      for (const j of inc.joue) d.append(el('div', { class: 'ok' }, `✓ ${j.capacite} : ${j.comment}`));
      for (const r of inc.replis) d.append(el('div', { class: 'repli' }, `↺ ${r.capacite} : ${r.comment}`));
      for (const n of inc.incompatibles) d.append(el('div', { class: 'non' }, `✗ ${n.capacite} : il ne sait pas faire ${n.manque.join(', ')}`));
      if (!inc.joue.length && !inc.replis.length && !inc.incompatibles.length) d.append(el('div', { class: 'vide' }, 'les règles compilées suffisent'));
      jeux.append(d);
    }
    // ce que le compilateur mesure sans le nommer
    const vus = el('div', { class: 'bloc' }, el('h4', {}, 'comportements observés, sans nom'));
    const obs = f.comportements || [];
    if (!obs.length) vus.append(el('p', { class: 'vide' }, 'Rien qui la distingue de son ancêtre et du hasard (à contre-emploi, près d\'un repère).'));
    for (const o of obs) vus.append(el('div', { class: 'cap obs' }, el('b', {}, o.motif + (o.geste ? ' : ' + o.geste : o.repere ? ' : ' + o.repere : '')), el('div', { class: 'preuve' }, o.preuve)));
    vus.append(el('p', { class: 'aide' }, 'D\'autres motifs (la mémoire, les salves, les demi-tours, quand elle émet) se cherchent avec explorer.js : voir resultats/explorations.md.'));
    // le lot E : la signature (sans catalogue), les stratégies, l'arbre de décision
    const sigB = el('div', { class: 'bloc' }, el('h4', {}, 'sa signature (sans catalogue)'));
    const sig = (f.signature || []);
    if (!f.signature) sigB.append(el('p', { class: 'vide' }, 'Cette série n\'a pas de signatures (un compilateur d\'avant le lot E).'));
    else if (!sig.length) sigB.append(el('p', { class: 'vide' }, 'Aucun geste, aucun sens dont la privation change ce qu\'elle prend ou ses morts, au-delà du hasard.'));
    for (const d of sig) sigB.append(el('div', { class: 'cap' + (d.sens === 'sert' || d.sens === 'protège' ? '' : ' obs') }, el('b', {}, `${d.geste}, ${d.quand === 'morts' ? 'pour survivre' : d.quand === 'nuit' ? 'la nuit' : 'le jour'} : ${d.sens}${d.nouvelle ? ' · nouvelle' : ''}${d.nommee ? ' · le catalogue la nomme' : ''}${horsE(d)}`), el('div', { class: 'preuve' }, d.preuve)));
    sigB.append(el('p', { class: 'aide' }, 'Ce que lui coûte chacun de ses gestes et de ses sens, le jour et la nuit. « Nouvelle » : son ancêtre, éprouvé de même au même endroit, ne l\'a pas.'));
    const strB = el('div', { class: 'bloc' }, el('h4', {}, 'ses stratégies (des enchaînements d\'actes)'));
    if (!(f.strategies || []).length) strB.append(el('p', { class: 'vide' }, f.strategies ? 'Aucun enchaînement qui précède ses prises bien plus souvent que le hasard.' : 'Cette série n\'a pas de stratégies.'));
    for (const q of f.strategies || []) strB.append(el('div', { class: 'cap' }, el('b', {}, `« ${q.actes} »${q.nouvelle ? ' · nouvelle' : ''}${horsE(q)}`), el('div', { class: 'preuve' }, q.preuve)));
    const arbB = el('div', { class: 'bloc' }, el('h4', {}, 'son arbre de décision'));
    if (!f.arbre) arbB.append(el('p', { class: 'vide' }, 'Cette série n\'a pas d\'arbres.'));
    else {
      for (const x of f.arbre.feuilles) arbB.append(el('div', { class: 'cap' }, el('b', {}, `${x.fait} (${pc(x.part)} du temps)`), el('div', { class: 'preuve' }, `si : ${x.si}`)));
      arbB.append(el('p', { class: 'aide' }, `Rejoué à la place du cerveau, l'arbre prend ${pc(f.arbre.fidelite.ratio)} de ce que prend le cerveau (la table entière : ${pc(f.arbre.fidelite.ratio_table)}) ; il explique ${pc(f.arbre.explique)} de la variation de ses gestes.`));
    }
    const chB = el('div', { class: 'bloc' }, el('h4', {}, 'ce qui a changé depuis l\'ancêtre'));
    if (!f.changements) chB.append(el('p', { class: 'vide' }, 'Cette série ne le dit pas.'));
    else if (!f.changements.length) chB.append(el('p', { class: 'vide' }, 'Presque rien : elle ressemble à l\'ancêtre de sa famille.'));
    else chB.append(el('ul', {}, ...f.changements.map(c => el('li', {}, c.texte))));
    contenu.push(el('div', { class: 'cols' }, anat, comp, vie, caps, sigB, strB, arbB, chB, vus, regles, jeux));
    // le film de l'arène
    const filmBoite = el('div', { class: 'film' });
    const btns = el('div', { class: 'rangee' });
    const pre = (D.films || []).find(x => x.lignee === l.id);
    if (worker && D.meta.direct) { btns.append(el('button', { onclick: () => demanderFilm(l.id, false) }, 'L\'arène, de jour'), el('button', { onclick: () => demanderFilm(l.id, true) }, 'L\'arène, de nuit')); }
    else if (pre) btns.append(el('button', { onclick: () => jouerFilm(pre) }, `L'arène, ${pre.nuit ? 'de nuit' : 'de jour'}`));
    else btns.append(el('span', { class: 'vide' }, 'Pas de film pour cette lignée dans cette série.'));
    btns.append(el('span', { id: 'film-info' }));
    const toile = el('canvas', { id: 'film' }); toile.hidden = true; filmBoite.append(btns, toile);
    contenu.push(filmBoite);
  }
  boite.replaceChildren(...contenu);
  portrait(cv, f ? f.anatomie : { masse_kg: 1, appendices: [], carapace: 0, yeux: 0.5, oreilles: 0.2 }, couleur(l));
}

// ——— le film ———
function demanderFilm(id, nuit) { $('#film-info').textContent = ' le monde rejoue l\'expérience…'; worker.postMessage({ type: 'film', lignee: id, nuit }); }
function arreterFilm() { if (lecture) cancelAnimationFrame(lecture); lecture = null; }
function jouerFilm(fm) {
  arreterFilm(); if (!fm) { $('#film-info').textContent = ' aucune bête de cette lignée.'; return; }
  const coul = couleur(toutes().find(x => x.id === fm.lignee) || {});
  let k = 0, t0 = 0;
  const dessiner = ts => {
    const cv = $('#film'); if (!cv) return;   // la fiche peut être redessinée pendant le film : on retrouve son canevas
    cv.hidden = false;
    if (!t0) t0 = ts;
    k = Math.min(fm.images.length - 1, Math.floor((ts - t0) / 100));
    const { ctx, W, H } = preparer(cv, w => w * 5 / 8), s = W / 8, Y = y => H - 14 - y * s * 0.95;
    const l = Math.sqrt(Math.max(0, Math.min(1, fm.lumiere)));
    ctx.fillStyle = `rgb(${7 + 45 * l},${10 + 55 * l},${16 + 66 * l})`; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#4a3f33'; ctx.fillRect(0, Y(0), W, H - Y(0));
    if (fm.eau > 0) { ctx.fillStyle = '#1f4f6b'; ctx.fillRect(0, Y(0) - 3, fm.eau * s, H - Y(0) + 3); }
    if (fm.paroi) { ctx.fillStyle = '#5d5650'; ctx.fillRect(W - 6, 0, 6, Y(0)); }
    const [fx, fy, enf, em, items, mand, objets] = fm.images[k];
    for (const [x, y, t] of items) { ctx.fillStyle = t === 0 ? '#5fae6b' : t === 2 ? '#f3d9a4' : '#e8edf2'; ctx.beginPath(); ctx.arc(x * s, Y(y) - (t === 0 ? 4 : 2.5), t === 0 ? 5 : t === 2 ? 3 : 2, 0, 7); ctx.fill(); }
    // les objets : les pierres en gris, les noix en brun ; celui qu'elle tient, cerclé
    for (const [x, y, t, r0, tenu] of objets || []) { const rr = Math.max(t === 0 ? 4 : 3.5, r0 * s * 1.6); ctx.fillStyle = t === 0 ? '#8d939b' : '#8a5a2b'; ctx.beginPath(); ctx.arc(x * s, Y(y) - rr, rr, 0, 7); ctx.fill();
      if (tenu) { ctx.strokeStyle = '#ffb547'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x * s, Y(y) - rr, rr + 2, 0, 7); ctx.stroke(); } }
    for (const [x, y, pred, r, enfoui] of mand) { ctx.globalAlpha = enfoui ? 0.35 : 1; ctx.fillStyle = pred ? '#eb6263' : '#d28e05'; ctx.beginPath(); ctx.arc(x * s, Y(y) - Math.max(4, r * s), Math.max(4, r * s), 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    const r = Math.max(4, fm.r * s * 1.6);
    if (em > 0.05) { ctx.strokeStyle = 'rgba(255,181,71,.7)'; ctx.lineWidth = 1.5; for (let j = 1; j <= 3; j++) { ctx.beginPath(); ctx.arc(fx * s, Y(fy) - r, r + ((k * 4 + j * 12) % 36), 0, 7); ctx.stroke(); } }
    ctx.fillStyle = coul; ctx.strokeStyle = coul; ctx.lineWidth = 2;
    if (enf) { ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(fx * s, Y(0) + r, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    else { ctx.beginPath(); ctx.arc(fx * s, Y(fy) - r, r, 0, 7); ctx.fill(); }
    const tps = (k * 0.2).toFixed(1);
    $('#film-info').textContent = ` ${NOM_HAB[fm.habitat]}, ${fm.nuit ? 'la nuit' : 'le jour'} · t = ${tps} s${k === fm.images.length - 1 ? ` · fin : ${fm.captures.plante - 3 * (fm.amandes || 0)} plantes, ${fm.amandes ? fm.amandes + ' amandes, ' : ''}${fm.captures.insecte} insectes, ${fm.captures.proie} proies${fm.mort ? ', prise par un chasseur' : ''}` : ''}${fm.appris ? ` · adulte, elle a appris (${fm.appris})` : ''}`;
    if (k < fm.images.length - 1) lecture = requestAnimationFrame(dessiner);
  };
  lecture = requestAnimationFrame(dessiner);
}

// ——— tout rendre ———
function renderTout() { renderEtat(); renderCarte(); renderCourbes(); renderGenealogie(); renderJournal(); if (choisie != null) renderFiche(); }
let attente = null;
const plusTard = () => { if (!attente) attente = setTimeout(() => { attente = null; renderTout(); }, 150); };

// ——— une série calculée d'avance ———
async function chargerSeries() {
  try {
    const r = await fetch('resultats/series.json'); if (!r.ok) throw new Error(r.status);
    const L = await r.json(), sel = $('#serie');
    sel.replaceChildren(...L.map(s => el('option', { value: s.fichier }, s.titre)));
  } catch (e) { $('#serie').replaceChildren(el('option', { value: '' }, 'aucune série')); }
}
async function voirSerie() {
  const f = $('#serie').value; if (!f) return;
  arreter(); renderEtat('Chargement de la série…');
  try {
    const r = await fetch('resultats/' + f); const x = await r.json();
    D = { meta: { ...x.meta }, historique: x.historique, journal: x.journal, instantane: x.instantane, films: x.films || [] };
    choisie = D.instantane.lignees[0] ? D.instantane.lignees[0].id : null;
    renderTout();
  } catch (e) { renderEtat('Impossible de lire la série (la page doit être servie par un serveur web, pas ouverte comme un fichier).'); }
}

// ——— un monde, en direct ———
function lancer() {
  arreter();
  const lois = { gravite: +$('#gravite').value, son_air: +$('#son').value, lumiere_nuit: +$('#nuit').value };
  const m = { graine: Math.max(1, Math.floor(+$('#graine').value || 1)), cycles: Math.max(10, Math.floor(+$('#cycles').value || 600)), mode: $('#mode').value };
  D = { meta: { ...m, direct: true, evaluations: 0 }, historique: [], journal: [], instantane: null, films: [] };
  choisie = null; $('#fiche').replaceChildren(el('p', { class: 'vide' }, 'Choisis une lignée sur la carte ou dans la généalogie.'));
  try { worker = new Worker('travailleur.js'); } catch (e) { renderEtat('Ce navigateur ne peut pas lancer le monde ici (la page doit être servie par un serveur web).'); return; }
  worker.onmessage = e => {
    const x = e.data;
    if (x.type === 'progres') {
      D.historique.push(...x.historique); D.journal.push(...x.journal); D.instantane = x.instantane; D.meta.evaluations = x.compteur.evaluations;
      if (choisie == null && x.instantane.lignees[0]) choisie = x.instantane.lignees[0].id;
      plusTard();
      if (x.fini) { $('#b-arreter').disabled = true; $('#b-lancer').disabled = false; }
    } else if (x.type === 'film') jouerFilm(x.film);
  };
  worker.postMessage({ type: 'lancer', ...m, lois });
  $('#b-arreter').disabled = false; $('#b-lancer').disabled = true;
  renderEtat('Le monde naît : deux ans de climat sans vie, puis trois ancêtres…');
}
function arreter() {
  if (worker && D && D.meta.direct) { worker.postMessage({ type: 'arreter' }); }
  $('#b-arreter').disabled = true; $('#b-lancer').disabled = false;
}

for (const [id, out] of [['gravite', 'o-gravite'], ['son', 'o-son'], ['nuit', 'o-nuit']]) { const i = $('#' + id); i.addEventListener('input', () => { $('#' + out).textContent = i.value; }); }
$('#b-lancer').addEventListener('click', lancer);
$('#b-arreter').addEventListener('click', arreter);
$('#b-serie').addEventListener('click', voirSerie);
document.querySelectorAll('.filtres input').forEach(i => i.addEventListener('change', renderJournal));
window.addEventListener('resize', () => { if (D) { renderCarte(); if (choisie != null) renderFiche(); } });
$('#couche').replaceChildren(...Object.entries(COUCHES).map(([k, c]) => el('option', { value: k }, c.nom)));
$('#couche').addEventListener('change', renderCarte); $('#vent').addEventListener('change', renderCarte);
chargerSeries().then(() => { if ($('#serie').value) voirSerie(); });
})();
