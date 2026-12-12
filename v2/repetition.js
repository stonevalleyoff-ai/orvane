// Orvane V2 — LA RÉPÉTITION DU SERVICE (repetition.js ; le lot K, K5 : REMPLACER-LA-V1.md, « Le lot K, en détail »)
// Trente jours (ou N) du service en ligne, hors ligne, comme l'action les ferait : chaque jour part de ce que le jour d'avant a publié
// (le dossier du monde), le service tourne (service.js --auto, à l'heure du jour), et, s'il échoue, le dossier est rendu tel qu'il était
// (ce que fait cycle.yml). Des pannes sont provoquées, un jour chacune :
//  - TUÉ : le service est arrêté au milieu de son jour (un délai trop court) ;
//  - SUPABASE : les lots ne se lisent pas (une adresse qui ne répond pas) ; le monde doit tourner, publier, sortir en 2, et ne pas
//    avancer son curseur ;
//  - ABÎMÉ : l'état publié est tronqué ; le service doit refuser (sortir en 1, ne rien écrire), et la journée suivante part de l'état
//    restauré (la sauvegarde de la veille, comme l'artefact de cycle.yml) ;
//  - SAUTÉ : l'action ne passe pas un jour ; le lendemain rattrape les deux.
// Chaque jour, des lots de jeu (lots/, au format de la v1, valides) ; la vue publiée doit passer le schéma de la v1 ; le monde doit
// avancer de cycles_par_jour cycles par jour dû, sans trou ni doublon ; un jour rejoué depuis le même état, avec les mêmes lots, donne la
// même empreinte (le jour 2 est rejoué).
//   node v2/repetition.js --amorce monde.v2 --dossier /tmp/rep/mondes/orvane-v2 --v1 . [--jours 30] [--cycles-par-jour 1]
//        [--pannes tue:5,supabase:9,abime:14,saute:20] [--coeurs 4] [--sortie rapport.json]
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
const AMORCE = arg('--amorce'), D = path.resolve(arg('--dossier', '')), V1 = path.resolve(arg('--v1', path.join(__dirname, '..'))), JOURS = +arg('--jours', 30), CPJ = +arg('--cycles-par-jour', 1), COEURS = arg('--coeurs', '1');
const PANNES = Object.fromEntries(String(arg('--pannes', 'tue:5,supabase:9,abime:14,saute:20')).split(',').filter(Boolean).map(x => { const [k, j] = x.split(':'); return [+j, k]; }));
if (!AMORCE || !arg('--dossier')) { console.error('il faut --amorce <monde gardé> --dossier <dossier du monde>'); process.exit(2); }
const SERVICE = path.join(__dirname, 'service.js'), copie = (de, vers) => { fs.rmSync(vers, { recursive: true, force: true }); fs.cpSync(de, vers, { recursive: true }); };
const jourDe = j => new Date(Date.UTC(2026, 11, 2 + j, 3, 30)).toISOString();   // le jour j, à 03:30 UTC
const lire = (n, d) => { try { return JSON.parse(fs.readFileSync(path.join(D, n), 'utf8')); } catch (e) { return d; } };
function service(j, extra = {}) {
  const env = { ...process.env, ...(extra.env || {}) }, t0 = Date.now();
  const r = spawnSync(process.execPath, ['--max-old-space-size=6000', SERVICE, 'orvane-v2', '--dossier', D, '--v1', V1, '--auto', '--maintenant', jourDe(j), '--coeurs', COEURS, ...(extra.args || [])],
    { env, encoding: 'utf8', timeout: extra.timeout || 0, maxBuffer: 1 << 26 });
  return { code: r.status == null ? 'tué' : r.status, sortie: ((r.stdout || '') + (r.stderr || '')).trim().split('\n').slice(-2).join(' / ').slice(0, 300), s: Math.round((Date.now() - t0) / 1000) };
}
// des lots d'un jeu, pris sur la vue publiée : des rencontres et un prélèvement sur trois bêtes de la forêt (ou du premier biome)
function deposer(j) {
  const P = lire('instantane.json', null); if (!P) return 0;
  const ts = P.taxons.filter(t => t.populations.some(p => Object.keys(p.parcelles || {}).some(k => /^z\d+$/.test(k)))).slice(0, 3); if (!ts.length) return 0;
  const ev = ts.flatMap(t => { const p = t.populations.find(p => Object.keys(p.parcelles || {}).some(k => /^z\d+$/.test(k))), z = Object.keys(p.parcelles).find(k => /^z\d+$/.test(k));
    return [{ taxon: t.id, biome: p.biome, parcelle: z, action: 'rencontre', n: 5 }, { taxon: t.id, biome: p.biome, parcelle: z, action: 'prelevement', n: 1, moyen: 'distance' }]; });
  fs.mkdirSync(path.join(D, 'lots'), { recursive: true });
  fs.writeFileSync(path.join(D, 'lots', `jour-${String(j).padStart(2, '0')}.json`), JSON.stringify({ orvane: '1.0', monde: 'orvane-v2', source: { jeu: 'repetition', compte: 'u:rep' }, periode: { debut: jourDe(j - 1), fin: jourDe(j) }, evenements: ev }));
  return ev.length;
}

fs.mkdirSync(D, { recursive: true });
fs.writeFileSync(path.join(D, 'profil.json'), JSON.stringify({ monde: { id: 'orvane-v2', moteur: 'v2', nom: 'Orvane V2 (répétition)', heure: '03:00', cycle: '24h', cycles_par_jour: CPJ, rattrapage: 3, pressions: { comme: 'orvane' } } }, null, 1));
const AVANT = D + '.avant', SAUVE = D + '.sauve', jours = [];
let ok = true, dernierPublie = 0; const verif = (c, m) => { ok = ok && !!c; console.log((c ? '  ✓ ' : '  ✗ ') + m); return !!c; };
// le jour 0 : l'amorce
{ const r = service(0, { args: ['--amorce', path.resolve(AMORCE)] }); jours.push({ j: 0, ...r, cycle: (lire('etat.json', {}).cycle || {}).n }); console.log(`jour 0 : ${r.code} (${r.s} s) ${r.sortie}`); copie(D, SAUVE); }
for (let j = 1; j <= JOURS; j++) {
  const panne = PANNES[j] || null, e0 = lire('etat.json', {}), c0 = (e0.cycle || {}).n, tampon0 = lire('tampon.json', {}), du = j - dernierPublie;
  if (panne === 'saute') { jours.push({ j, panne, code: 'pas passé', cycle: c0 }); console.log(`jour ${j} : sauté`); continue; }
  const lots = deposer(j);
  copie(D, AVANT);
  if (panne === 'abime') { const g = path.join(D, 'etat.v2.gz'), b = fs.readFileSync(g); fs.writeFileSync(g, b.subarray(0, b.length >> 1)); }
  let r;
  if (panne === 'tue') r = service(j, { timeout: 15000 });
  else if (panne === 'supabase') {
    // (une adresse qui ne répond pas, et un secret factice : le service essaie de lire, échoue, tourne sans)
    const p = lire('profil.json'); p.monde.pressions = { url: 'http://127.0.0.1:9', cle: 'cle-publique-factice', secret: 'REPETITION_SECRET' }; fs.writeFileSync(path.join(D, 'profil.json'), JSON.stringify(p));
    r = service(j, { env: { REPETITION_SECRET: 'factice' } });
    p.monde.pressions = { comme: 'orvane' }; fs.writeFileSync(path.join(D, 'profil.json'), JSON.stringify(p));
  } else r = service(j);
  // ce que fait cycle.yml : un code autre que 0 et 2 rend le dossier tel qu'il était
  if (r.code !== 0 && r.code !== 2) copie(AVANT, D);
  // un état abîmé : la journée suivante part de la sauvegarde (l'artefact de la veille)
  if (panne === 'abime') copie(SAUVE, D);
  const e1 = lire('etat.json', {}), c1 = (e1.cycle || {}).n, tampon1 = lire('tampon.json', {});
  const x = { j, panne, ...r, lots, cycle: c1 };
  if (r.code === 0 || r.code === 2) { copie(D, SAUVE); x.journal = (lire('journal.json', []).at(-1) || {}); }
  jours.push(x);
  console.log(`jour ${j}${panne ? ` (${panne})` : ''} : ${r.code} (${r.s} s), cycle ${c0} → ${c1} · ${r.sortie}`);
  // les vérifications du jour
  if (panne === 'tue') verif(r.code === 'tué' && c1 === c0, `jour ${j} : tué en route, le dossier est resté tel qu'il était (cycle ${c1})`);
  else if (panne === 'supabase') verif(r.code === 2 && c1 === c0 + Math.min(3, du) * CPJ && (tampon1.dernier_id || 0) === (tampon0.dernier_id || 0), `jour ${j} : sans Supabase, le monde a tourné (${c0} → ${c1}), sorti en 2, le curseur n'a pas bougé`);
  else if (panne === 'abime') verif(r.code === 1 && c1 === c0, `jour ${j} : l'état abîmé est refusé (sorti en ${r.code}), rien n'est écrit`);
  else verif(r.code === 0 && c1 === c0 + Math.min(3, du) * CPJ, `jour ${j} : publié, ${du} jour${du > 1 ? 's' : ''} dû${du > 1 ? 's' : ''}, cycle ${c0} → ${c1} (attendu ${c0 + Math.min(3, du) * CPJ})`);
  if (r.code === 0 || r.code === 2) dernierPublie = j;
  if (r.code === 0 || r.code === 2) { const E = require(path.join(V1, 'outils', 'verifier.js')).verifier(lire('instantane.json'), 'instantane'); verif(!E.length, `jour ${j} : la vue passe le schéma de la v1${E.length ? ' (' + E.slice(0, 3).join(' · ') + ')' : ''}`); }
  // le rejeu : le jour 2, rejoué depuis le même état avec les mêmes lots, donne la même empreinte
  if (j === 2 && r.code === 0) {
    const ici = D + '.rejeu'; copie(AVANT, ici);
    const rr = spawnSync(process.execPath, ['--max-old-space-size=6000', SERVICE, 'orvane-v2', '--dossier', ici, '--v1', V1, '--auto', '--maintenant', jourDe(j), '--coeurs', COEURS], { encoding: 'utf8' });
    const a1 = (x.journal || {}).apres, a2 = ((JSON.parse(fs.readFileSync(path.join(ici, 'journal.json'), 'utf8')).at(-1)) || {}).apres;
    verif(rr.status === 0 && a1 && a1 === a2, `jour 2 rejoué : la même empreinte (${a1} · ${a2})`); fs.rmSync(ici, { recursive: true, force: true });
  }
}
// la suite des cycles : chaque jour publié avance de cycles_par_jour par jour dû, sans trou ni doublon
const J = lire('journal.json', []); let suite = true; for (let i = 1; i < J.length; i++) if (J[i].de !== J[i - 1].a) suite = false;
verif(suite, `le journal se suit, sans trou ni doublon (${J.length} jours publiés, cycles ${J[0] && J[0].de} à ${J.length && J[J.length - 1].a})`);
const s = jours.filter(x => typeof x.s === 'number').map(x => x.s);
console.log(`${ok ? 'tout tient' : 'quelque chose ne tient pas'} · ${jours.length - 1} jours, de ${Math.min(...s)} à ${Math.max(...s)} s par jour`);
if (arg('--sortie')) fs.writeFileSync(arg('--sortie'), JSON.stringify({ ok, jours, journal: J.map(x => ({ de: x.de, a: x.a, avant: x.avant, apres: x.apres, lots: x.lots, duree_ms: x.duree_ms })) }, null, 1) + '\n');
fs.rmSync(AVANT, { recursive: true, force: true });
process.exit(ok ? 0 : 1);
