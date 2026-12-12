// Orvane V2 — LE BANC DES JEUX (bancjeux.js ; le lot K, K5 : REMPLACER-LA-V1.md, « Le lot K, en détail »)
// Les jeux jouent-ils le monde V2, par sa vue au format v1 (vuev1.js), sans changer leur code ? Sur un monde publié par le service
// (un dossier : instantane.json, flore.json, morceaux/, profil.json, jeux.json, generation-0.json), avec le code de chaque jeu tel
// qu'il est dans son dépôt :
//  - LISIÈRE (--lisiere <dépôt>) : dans une copie du jeu, son monde gardé est refait depuis la vue (outils/secours.js, son outil),
//    pour les lieux que le jeu proposerait (ses règles, scripts/donnees.gd : sur la terre ferme ou à demi dans l'eau, une proie et un
//    chasseur d'au moins 1 kg ; les plus peuplés, neuf au plus), puis son banc le juge (outils/banc.js, « Le monde gardé dans le jeu ») :
//    chaque lieu proposé, chaque bête dessinée, chaque lieu jouable (trois proies le jour, un chasseur la nuit), chaque herbier ;
//  - STONE VALLEY (--stonevalley <dépôt>) : sa page, dans un navigateur (Playwright), lit la vue là où elle lit le monde d'Orvane
//    (ORVANE_CHEMIN : les requêtes y sont servies depuis le dossier, rien d'autre ne sort) ; son traducteur la charge
//    (OrvaneSV.charger), en tire ses espèces (orvaneEspeces) et règle l'île (orvaneAppliquer), sans erreur dans la page ; une île
//    tirée (tirerBestiaire) a des bêtes d'Orvane.
//   node v2/bancjeux.js <dossier du monde publié> [--lisiere ../lisiere] [--stonevalley ../stonevalley] [--v1 .]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync, spawnSync } = require('child_process');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const OPTS = ['--lisiere', '--stonevalley', '--v1'], D = path.resolve(a.find((x, i) => !x.startsWith('--') && !OPTS.includes(a[i - 1])) || '');
const V1 = path.resolve(arg('--v1', path.join(__dirname, '..'))), LIS = arg('--lisiere'), SV = arg('--stonevalley');
if (!fs.existsSync(path.join(D, 'instantane.json'))) { console.error('node v2/bancjeux.js <dossier du monde publié> [--lisiere ../lisiere] [--stonevalley ../stonevalley]'); process.exit(2); }
const lireJ = f => JSON.parse(fs.readFileSync(f, 'utf8'));
let ok = true; const verif = (c, m) => { ok = ok && !!c; console.log((c ? '  ✓ ' : '  ✗ ') + m); return !!c; };
const P = lireJ(path.join(D, 'instantane.json'));
console.log(`La vue v1 de ${P.monde.id}, cycle ${P.cycle.n} : ${P.taxons.length} taxons, ${P.biomes.length} biomes`);

// --- Lisière ---
// les lieux que Lisière proposerait (les règles de scripts/donnees.gd, comme les reprend son banc) : sur la terre ferme ou à demi dans
// l'eau, une bête de 200 g au moins qui n'est pas un chasseur, et un chasseur d'au moins 1 kg
function lieuxLisiere(I) {
  const chasse = t => t.regime === 'carnivore' || (t.regime === 'omnivore' && t.masse_kg >= 15);
  return I.biomes.filter(b => ['terrestre', 'amphibie'].includes(b.milieu || 'terrestre')).map(b => {
    const ici = I.taxons.filter(t => (t.famille || 'animale') === 'animale' && t.statut !== 'eteint' && (t.biomes || []).includes(b.id) && t.masse_kg >= 0.2 && !['vegetal', 'synthetique'].includes(t.regime));
    return { id: b.id, n: ici.length, proie: ici.some(t => !chasse(t)), chasseur: ici.some(t => chasse(t) && t.masse_kg >= 1) }; });
}
if (LIS) {
  console.log('Lisière (son monde gardé refait depuis la vue, jugé par son banc)');
  const src = path.resolve(LIS), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orvane-lisiere-'));
  try {
    execFileSync('bash', ['-c', `git -C "${src}" archive HEAD | tar -x -C "${tmp}"`]);
    const I = lireJ(path.join(D, 'morceaux', 'index.json')), L = lieuxLisiere(I), proposes = L.filter(x => x.proie && x.chasseur).sort((x, y) => y.n - x.n || (x.id < y.id ? -1 : 1));
    console.log(`    ${proposes.length} lieux proposés sur ${L.length} de la terre ferme ou à demi dans l'eau : ${proposes.map(x => x.id).join(', ') || 'aucun'}` +
      (L.length > proposes.length ? ` ; sans chasseur d'au moins 1 kg : ${L.filter(x => x.proie && !x.chasseur).map(x => x.id).join(', ') || 'aucun'}` : ''));
    verif(proposes.length >= 3, `Lisière propose au moins trois lieux (${proposes.length})`);
    const gardes = proposes.slice(0, 9).map(x => x.id);
    if (gardes.length) {
      for (const d of ['biomes', 'silhouettes', 'herbier']) fs.rmSync(path.join(tmp, 'donnees', d), { recursive: true, force: true });
      const s = spawnSync(process.execPath, [path.join(tmp, 'outils', 'secours.js'), '--depuis', D, '--lieux', gardes.join(','), '--orvane', V1], { cwd: tmp, encoding: 'utf8', maxBuffer: 1 << 26 });
      verif(s.status === 0, `son outil refait le monde gardé depuis la vue : ${((s.stdout || '') + (s.stderr || '')).trim().split('\n').pop()}`);
      const b = spawnSync(process.execPath, [path.join(tmp, 'outils', 'banc.js'), '--orvane', V1], { cwd: tmp, encoding: 'utf8', maxBuffer: 1 << 26 });
      const lignes = (b.stdout || '').split('\n'), i3 = lignes.findIndex(l => l.startsWith('3.')), i4 = lignes.findIndex(l => l.startsWith('4.'));
      // (le poids de la copie gardée, 4 Mo, est le budget de ce que le jeu emporte pour jouer hors ligne, que son auteur refait quand il
      // le choisit : il ne dit pas si le jeu joue le monde en ligne ; il est signalé, sans faire échouer le banc)
      for (const l of lignes.slice(i3 + 1, i4 < 0 ? undefined : i4)) { if (!l.trim()) continue; const bon = l.includes('✓'), texte = l.replace(/^\s*[✓✗⚠]\s*/, '').slice(0, 900);
        if (!bon && /^le tout pèse/.test(texte)) console.log(`  ⚠ son banc : ${texte} — la copie que le jeu emporte pour jouer hors ligne, pas le jeu en ligne`); else verif(bon, 'son banc : ' + texte); }
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// --- Stone Valley ---
async function stoneValley() {
  console.log('Stone Valley (sa page, dans un navigateur, sur la vue)');
  const { chromium } = require('playwright'), src = path.resolve(SV), ORIGINE = 'https://stone-valley.essai/';
  const CHEMIN = 'https://stonevalleyoff-ai.github.io/orvane/mondes/orvane/', TYPES = { '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
  const navigateur = await chromium.launch(), page = await navigateur.newPage(), erreurs = [], servis = new Set();
  page.on('pageerror', e => erreurs.push(String(e.message || e).slice(0, 300)));
  try {
    await page.route('**/*', async route => {
      const u = new URL(route.request().url());
      if (u.href.startsWith(ORIGINE)) { const f = path.join(src, decodeURIComponent(u.pathname)); if (f.startsWith(src) && fs.existsSync(f) && fs.statSync(f).isFile()) return route.fulfill({ status: 200, body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' }); return route.fulfill({ status: 404, body: '' }); }
      if (u.href.startsWith(CHEMIN)) { const r = decodeURIComponent(u.href.slice(CHEMIN.length).split('?')[0]), f = path.join(D, r); servis.add(r);
        if (f.startsWith(D) && fs.existsSync(f) && fs.statSync(f).isFile()) return route.fulfill({ status: 200, body: fs.readFileSync(f), contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } });
        return route.fulfill({ status: 404, body: '', headers: { 'access-control-allow-origin': '*' } }); }
      return route.abort();   // (rien d'autre ne sort : ni Supabase, ni polices)
    });
    await page.goto(ORIGINE + 'index.html', { waitUntil: 'load', timeout: 120000 });
    const R = await page.evaluate(async () => {
      const O = globalThis.OrvaneSV; if (!O) return { erreur: 'pas de traducteur (OrvaneSV)' };
      await O.charger(); orvaneEspeces(); orvaneAppliquer();
      const S = O.S, I = S.courant; let ile = null;
      try { if (typeof tirerBestiaire === 'function') ile = tirerBestiaire(); } catch (e) { ile = { erreur: String(e.message || e) }; }
      const nIle = Array.isArray(ile) ? ile.length : null, orvIle = Array.isArray(ile) ? ile.filter(x => { const sp = typeof x === 'string' ? specById[x] : (x && (x.sp || specById[x.id])); return sp && sp.orvane; }).length : null;
      return { monde: I && I.monde && I.monde.id, cycle: I && I.cycle && I.cycle.n, taxons: I ? I.taxons.length : 0, especes: SPEC.filter(s => s.orvane).length, lignees: Object.keys(S.lignees || {}).length,
        bestiaire: S.profil && S.profil.exposition && S.profil.exposition.bestiaire, ile: nIle, ileOrvane: orvIle, ileErreur: ile && ile.erreur };
    });
    if (R.erreur) return verif(false, R.erreur);
    verif(R.monde === P.monde.id && R.cycle === P.cycle.n, `sa page lit la vue là où elle lit le monde d'Orvane : ${R.monde}, cycle ${R.cycle}, ${R.taxons} taxons (servis : ${[...servis].sort().join(', ')})`);
    verif(R.especes > 0 || R.lignees > 0, `son traducteur en tire ${R.especes} espèces du jeu nées d'Orvane (${R.lignees} lignées inscrites ; bestiaire : ${R.bestiaire || '–'})`);
    if (R.ile != null || R.ileErreur) verif(!R.ileErreur && R.ile > 0, `une île tirée : ${R.ileErreur ? 'erreur : ' + R.ileErreur : `${R.ile} espèces, dont ${R.ileOrvane} d'Orvane`}`);
    verif(!erreurs.length, `aucune erreur dans la page${erreurs.length ? ' : ' + erreurs.slice(0, 3).join(' · ') : ''}`);
  } finally { await navigateur.close(); }
}

(async () => {
  if (SV) await stoneValley();
  if (!LIS && !SV) console.log('(rien à essayer : --lisiere et/ou --stonevalley)');
  console.log(`\n${ok ? 'tout passe' : 'ÉCHEC'}`);
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
