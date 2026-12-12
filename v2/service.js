// Orvane V2 — LE SERVICE EN LIGNE (service.js ; le lot K, K2 : REMPLACER-LA-V1.md, « Le lot K, en détail »)
// La journée d'un monde V2, comme hebergement/cycle.js fait celle d'un monde de la v1, dans la même action (.github/workflows/cycle.yml)
// et le même dossier (mondes/<id>/) :
//  1. LE PROFIL (profil.json) : { monde: { id, moteur: 'v2', nom, heure, cycle: '24h', cycles_par_jour, rattrapage, amorce,
//     nocturne, pressions: { comme: 'orvane' }, lois } }. Les lots se lisent dans le Supabase du monde nommé par « comme » (son URL, sa
//     clé publique, le nom de son secret : rien n'est recopié), pour l'identifiant de ce monde-ci. (Le lot P) monde.lois change des lois
//     du monde en cours (changerlois.js) : le premier jour où elles diffèrent de celles de l'état, elles le changent, lui et ses corps, et
//     le journal le note ; l'état les garde ensuite. Une clé à null ôte la loi (ainsi : { "digestion_chasseur": null }) ;
//  2. L'HEURE (--auto) : les jours dus depuis le dernier (hebergement/rythme.js, ancré à monde.heure), monde.rattrapage au plus ;
//     chaque jour joue monde.cycles_par_jour cycles de la V2 (un mois chacun). Pas encore l'heure : rien ne bouge, rien n'est lu ;
//  3. L'ÉTAT : etat.v2.gz (l'état entier, reprise.js, compressé) ; au premier jour, l'amorce (un monde gardé : monde.amorce, ou --amorce).
//     Le joueur écrit des séries n'y joue pas ;
//  4. LES LOTS : lus après le dernier lu (tampon.json, dernier_id), traduits de la vue v1 vers la V2 (lotsv1.js, avec v2.json), agrégés
//     par le tampon de la V2 (tampon.js). Les retraits s'appliquent au premier cycle du jour, ce que les bêtes ont vécu à chacun : les
//     joueurs ont été là toute la journée. Une lecture qui échoue n'arrête pas le monde : il tourne sans, le curseur n'avance pas, et
//     le service sort en 2 (comme la v1 : le monde est publié, l'action se marque en échec) ;
//  5. PUBLIER : l'instantané de la V2 (v2/instantane.json, au contrat 1.x), la vue au format v1 (vuev1.js : instantane.json, flore.json,
//     v2.json), validée par le schéma de la v1 (outils/verifier.js) AVANT toute écriture, ses morceaux, ses planches et son herbier (les
//     modules de la v1) ; generation-0.json au premier jour ; etat.json, ce que lisent la reprise, la veille et la sauvegarde de la v1
//     ({ cycle: { n, date }, monde: { id, ne } }) ; l'historique (historique.json : les derniers jours, allégés comme ceux de la v1) ; le
//     journal (les empreintes de l'état avant et après chaque jour, ce qui y est entré).
//     Chaque fichier s'écrit à côté puis prend sa place ; un jour qui échoue n'écrit rien (et l'action rend le dossier tel qu'il était).
//   node v2/service.js <monde> [--auto] [--jours N] [--maintenant <date ISO>] [--amorce x.v2(.gz)] [--coeurs 4] [--sans-reseau]
//        [--v1 <racine du dépôt orvane>] [--dossier <dossier du monde>]
// Sorties : 0 publié (ou rien à faire) ; 2 publié, mais les lots n'ont pas pu être lus ; 1 rien n'est écrit.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const W = require('./monde.js'), X = require('./compilateur.js'), Rp = require('./reprise.js'), Tp = require('./tampon.js'), JE = require('./joueurecrit.js');
const V = require('./vuev1.js'), Lv = require('./lotsv1.js'), Cl = require('./changerlois.js');

const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };

// LE PROFIL D'UN MONDE DE LA V2 (ce que vérifie l'action des vérifications, à la place du schéma de profil de la v1) :
//   node v2/service.js --verifier-profil mondes/<id>/profil.json
const CHAMPS = { id: 'texte', moteur: 'v2', nom: 'texte', heure: 'heure', cycle: 'texte', cycles_par_jour: 'entier', rattrapage: 'entier', amorce: 'texte',
  nocturne: 'booleen', historique: 'entier', ne: 'texte', pressions: 'objet', lois: 'objet' };
function verifierProfil(p, fichier) {
  const E = [], m = p && p.monde, dossier = path.dirname(path.resolve(fichier)), racine = path.resolve(dossier, '..', '..');
  if (!m || typeof m !== 'object') return ['il manque « monde »'];
  for (const k of Object.keys(p)) if (!['orvane', 'monde'].includes(k)) E.push(`champ inconnu « ${k} »`);
  for (const [k, v] of Object.entries(m)) { const t = CHAMPS[k];
    if (!t) E.push(`monde : champ inconnu « ${k} »`);
    else if (t === 'v2' ? v !== 'v2' : t === 'texte' ? typeof v !== 'string' || !v : t === 'entier' ? !Number.isInteger(v) : t === 'booleen' ? typeof v !== 'boolean' : t === 'heure' ? !/^([01]\d|2[0-3]):[0-5]\d$/.test(String(v)) : (!v || typeof v !== 'object'))
      E.push(`monde.${k} : ${JSON.stringify(v)} n'est pas ${{ v2: '« v2 »', texte: 'un texte', entier: 'un entier', booleen: 'vrai ou faux', heure: 'une heure (HH:MM)', objet: 'un objet' }[t]}`); }
  if (m.id !== path.basename(dossier)) E.push(`monde.id (${m.id}) n'est pas le nom du dossier (${path.basename(dossier)})`);
  if (m.cycle != null && m.cycle !== '24h') E.push(`monde.cycle : un monde de la V2 tourne au jour (« 24h »), pas « ${m.cycle} »`);
  if (m.cycles_par_jour != null && !(m.cycles_par_jour >= 1 && m.cycles_par_jour <= 48)) E.push('monde.cycles_par_jour : de 1 à 48');
  if (m.cycles_par_jour % 12 === 0) E.push(`monde.cycles_par_jour : ${m.cycles_par_jour} est un multiple de 12 (chaque jour publierait la même saison)`);
  if (m.rattrapage != null && !(m.rattrapage >= 0 && m.rattrapage <= 10)) E.push('monde.rattrapage : de 0 à 10');
  if (m.amorce && !fs.existsSync(path.join(racine, m.amorce))) E.push(`monde.amorce : ${m.amorce} n'existe pas`);
  if (m.lois != null) E.push(...Cl.verifier(m.lois));
  const Pp = m.pressions;
  if (Pp) { const autres = Object.keys(Pp).filter(k => !['comme', 'url', 'cle', 'fonction', 'secret'].includes(k)); if (autres.length) E.push(`monde.pressions : champ inconnu « ${autres[0]} »`);
    if (Pp.comme != null) { if (Pp.url || Pp.cle) E.push('monde.pressions : « comme » ou bien « url » et « cle », pas les deux (rien n\'est recopié)');
      const f2 = path.join(racine, 'mondes', String(Pp.comme).replace(/[^a-z0-9-]/gi, ''), 'profil.json');
      try { const q = JSON.parse(fs.readFileSync(f2, 'utf8')).monde.pressions; if (!q || !q.url || !q.cle) E.push(`monde.pressions.comme : le monde « ${Pp.comme} » n'a pas de Supabase (pressions.url, pressions.cle)`); }
      catch (e) { E.push(`monde.pressions.comme : pas de profil lisible pour « ${Pp.comme} »`); } }
    else if (!Pp.url || !Pp.cle) E.push('monde.pressions : il faut « comme », ou « url » et « cle »'); }
  return E;
}
if (a.includes('--verifier-profil')) {
  const fp = arg('--verifier-profil'); let E;
  try { E = verifierProfil(JSON.parse(fs.readFileSync(fp, 'utf8')), fp); } catch (e) { E = [`illisible : ${e.message}`]; }
  console.log(E.length ? `✗ ${fp} (profil d'un monde de la V2) : ${E.length} problème${E.length > 1 ? 's' : ''}\n${E.map(x => '  ' + x).join('\n')}` : `✓ ${fp} (profil d'un monde de la V2)`);
  process.exit(E.length ? 1 : 0);
}
const MONDE =a.find((x, i) => !x.startsWith('--') && !(i > 0 && a[i - 1].startsWith('--') && !['--auto', '--sans-reseau', '--forcer'].includes(a[i - 1])));
if (!MONDE) { console.error('node v2/service.js <monde> [--auto] …'); process.exit(1); }
const V1 = path.resolve(arg('--v1', path.join(__dirname, '..'))), D = path.resolve(arg('--dossier', path.join(V1, 'mondes', MONDE)));
const AUTO = a.includes('--auto'), SANS_RESEAU = a.includes('--sans-reseau'), MAINTENANT = a.includes('--maintenant') ? Date.parse(arg('--maintenant')) : Date.now();
const COEURS = +arg('--coeurs', 1);
const f = n => path.join(D, n), existe = n => fs.existsSync(f(n));
const lire = (n, d) => existe(n) ? JSON.parse(fs.readFileSync(f(n), 'utf8')) : d;
const empreinte = t => crypto.createHash('sha256').update(t).digest('hex').slice(0, 16);
// l'empreinte d'un monde, sans son horloge (ce que chaque cycle a duré : comme l'étalon de la reprise, etalons.js) : un jour rejoué
// depuis le même état, avec les mêmes lots, donne la même
function empreinteMonde(M) {
  const ms = M.compteur.ms, hs = M.historique.map(h => h.ms);
  M.compteur.ms = 0; for (const h of M.historique) h.ms = 0;
  try { return empreinte(Rp.garder(M)); } finally { M.compteur.ms = ms; M.historique.forEach((h, i) => { h.ms = hs[i]; }); }
}

// l'instantané allégé de l'historique, au format de la v1 (hebergement/cycle.js : les effectifs, les fréquences, les événements)
const quantMoyen = t => { const P = (t.populations || []).filter(p => p.quant), W = P.reduce((a, p) => a + p.effectif, 0); if (!P.length || !W) return null;
  return Object.fromEntries(Object.keys(P[0].quant).map(k => [k, +(P.reduce((a, p) => a + p.effectif * ((p.quant[k] && p.quant[k].m) || 0), 0) / W).toFixed(3)])); };
const alleger = I => ({ cycle: I.cycle, taxons: I.taxons.map(t => ({ id: t.id, nom: t.nom, parent: t.parent, apparu: t.apparu, eteint: t.eteint, statut: t.statut,
  populations: t.populations.map(p => ({ biome: p.biome, effectif: p.effectif })), phenotypes: (t.phenotypes || []).map(p => ({ id: p.id, frequence: p.frequence, traits: p.traits })),
  ...(quantMoyen(t) ? { quant: quantMoyen(t) } : {}) })),
  biomes: I.biomes.map(b => ({ id: b.id, capacite: Math.round(b.capacite || 0) })), evenements: I.evenements || [] });

// le Supabase du monde : celui du profil, ou celui du monde qu'il nomme (« comme ») ; le secret, dans l'environnement
function pressionsDe(profil) {
  let Pp = profil.monde && profil.monde.pressions;
  if (Pp && Pp.comme) { const p2 = JSON.parse(fs.readFileSync(path.join(V1, 'mondes', String(Pp.comme).replace(/[^a-z0-9-]/gi, ''), 'profil.json'), 'utf8')); Pp = p2.monde && p2.monde.pressions; }
  return Pp || null;
}
const secretDe = Pp => Pp && (process.env[Pp.secret || 'ORVANE_LECTURE_SECRET'] || '').trim().replace(/^["']+|["']+$/g, '');
async function lotsEnLigne(tampon, profil, id) {
  const Pp = pressionsDe(profil), secret = secretDe(Pp);
  if (SANS_RESEAU || !Pp || !Pp.url || !Pp.cle || !secret) return { lots: [], lu: false };
  const out = []; let apres = tampon.dernier_id || 0;
  for (let page = 0; page < 50; page++) {
    const r = await fetch(`${Pp.url.replace(/\/$/, '')}/rest/v1/rpc/${Pp.fonction || 'orvane_lire_lots'}`, { method: 'POST', headers: { apikey: Pp.cle, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_secret: secret, p_monde: id, p_apres: apres, p_limite: 1000 }) });
    if (!r.ok) throw new Error(`Supabase ${r.status} : ${(await r.text()).slice(0, 300)}`);
    const rows = await r.json();
    for (const x of rows) { const lot = x.lot || {}; if (x.jeu) lot.jeu = x.jeu; lot.source = { ...(lot.source || {}), compte: x.compte }; lot._id = x.id; lot._recu = x.recu; out.push(lot); }
    if (rows.length < 1000) break; apres = rows[rows.length - 1].id;
  }
  return { lots: out, lu: true };
}

// les jeux branchés sur le monde, et ce que chacun en montre (leur exposition) : lus comme la v1 les lit (hebergement/cycle.js,
// profil.monde.pressions.jeux), dans le Supabase du monde ; publiés dans jeux.json, où chaque traducteur lit la sienne
async function jeuxEnLigne(profil) {
  const Pp = pressionsDe(profil), secret = secretDe(Pp);
  if (SANS_RESEAU || !Pp || !Pp.jeux || !Pp.url || !Pp.cle || !secret) return null;
  const r = await fetch(`${Pp.url.replace(/\/$/, '')}/rest/v1/rpc/${Pp.jeux}`, { method: 'POST', headers: { apikey: Pp.cle, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_secret: secret }) });
  if (!r.ok) throw new Error(`Supabase ${r.status} : ${(await r.text()).slice(0, 300)}`);
  return (await r.json()).filter(j => j && j.actif !== false).map(j => ({ id: j.id, nom: j.nom, actif: j.actif, exposition: j.exposition || {} }));
}

(async () => {
  const t0 = Date.now();
  const profil = lire('profil.json'); if (!profil || !profil.monde) throw new Error(`pas de profil : ${f('profil.json')}`);
  const P0 = profil.monde, id = P0.id || MONDE, C = Math.max(1, P0.cycles_par_jour || 13);
  if (P0.moteur !== 'v2') throw new Error(`${id} n'est pas un monde V2 (profil.monde.moteur = ${P0.moteur})`);
  if (P0.nocturne === false && !a.includes('--forcer')) { console.log(`${id} : pas de cycle (profil.monde.nocturne = false)`); return 0; }
  const tete = lire('etat.json', null);
  // l'heure
  let jours = +arg('--jours', 1);
  if (AUTO && tete) { const { dus } = require(path.join(V1, 'hebergement', 'rythme.js')), dernier = Date.parse((tete.cycle && tete.cycle.date) || 0), { du } = dus(profil, dernier, MAINTENANT);
    if (du < 1) { console.log(`${id} : pas encore l'heure (le dernier jour il y a ${Math.round((MAINTENANT - dernier) / 6e4)} min)`); return 0; }
    jours = Math.min(du, P0.rattrapage ?? 3); if (du > jours) console.log(`${id} : ${du} jours dus, ${jours} rattrapés`); }
  // l'état : celui d'hier, ou l'amorce
  const premier = !existe('etat.v2.gz');
  const lireEtat = p => { const b = fs.readFileSync(p); return (p.endsWith('.gz') ? zlib.gunzipSync(b) : b).toString('utf8'); };
  const texte0 = premier ? (() => { const am = arg('--amorce') || (P0.amorce && path.join(V1, P0.amorce)); if (!am || !fs.existsSync(am)) throw new Error('pas d\'état (etat.v2.gz) ni d\'amorce'); console.log(`amorce : ${am}`); return lireEtat(am); })() : lireEtat(f('etat.v2.gz'));
  let M = Rp.reprendre(texte0);
  const avant = empreinteMonde(M);
  // (le lot P) les lois du profil : si elles diffèrent de celles de l'état, elles changent le monde et ses corps, une fois (changerlois.js)
  let lois = null;
  if (P0.lois) { const r = Cl.changer(M, P0.lois); if (r.change) { M = r.M; lois = r.change;
    console.log(`${id} : lois changées : ${JSON.stringify(lois.avant)} → ${JSON.stringify(lois.apres)} (${lois.corps} corps refaits, dont ${lois.moins} qui tirent moins des plantes)`); } }
  M.regles.joueur_ecrit = false;   // (le joueur écrit des séries ne joue pas en ligne : ce sont les jeux)
  M.regles.joueur = true; M.regles.peur = true;
  const ne = (tete && tete.monde && tete.monde.ne) || P0.ne || new Date(MAINTENANT).toISOString();
  // les lots
  const tampon = lire('tampon.json', { dernier_id: 0 }), liens = lire('v2.json', null);
  let lus = { lots: [], lu: false }, echec = null;
  try { lus = await lotsEnLigne(tampon, profil, id); } catch (e) { echec = e.message || String(e); console.log(`::warning title=${id} · lots::${echec}. Le monde tourne sans ; les lots attendront.`); }
  let jeux = null;
  try { jeux = await jeuxEnLigne(profil); } catch (e) { echec = echec || e.message || String(e); console.log(`::warning title=${id} · jeux::${e.message || e}. Les jeux publiés restent ceux d'hier.`); }
  // les lots du dossier (lots/*.json : un lot, ou une liste ; comme la v1), rangés dans lots/traites/ une fois le jour publié
  const locaux = existe('lots') ? fs.readdirSync(f('lots')).filter(n => n.endsWith('.json')).sort() : [];
  for (const n of locaux) { try { const x = JSON.parse(fs.readFileSync(f('lots/' + n), 'utf8')); for (const [i, lot] of (Array.isArray(x) ? x : [x]).entries()) if (lot && typeof lot === 'object') lus.lots.push({ ...lot, _local: n, _id: lot._id ?? `${n}#${i}` }); } catch (e) { console.log(`lot illisible : ${n}`); } }
  const enLigne = lus.lots.filter(l => !l._local);
  const vueM = { ...JE.vue(M), contrat: 'orvane-v2/1.5', cycle: M.cycle };
  const tr = liens ? Lv.traduire(lus.lots, liens, vueM) : { messages: [], ecartes: lus.lots.length ? { 'pas encore de vue publiée': lus.lots.length } : {} };
  const ag = Tp.agreger(tr.messages, vueM, M.etatTampon || {}, {});
  M.etatTampon = ag.etat;
  // les jours
  const bassin = COEURS > 1 ? require('./parallele.js').creerBassin(COEURS) : null, n0 = M.cycle, parCycle = [];
  try {
    for (let j = 0; j < jours; j++) for (let k = 0; k < C; k++) {
      const dernier = j === jours - 1 && k === C - 1, tc = Date.now();
      await W.cycleParallele(M, { compiler: dernier, ...(j === 0 && k === 0 && ag.pressions.length ? { pressions: ag.pressions } : {}), ...(Object.keys(ag.vecu).length ? { vecu: ag.vecu } : {}) }, bassin);
      parCycle.push(Date.now() - tc);   // (le dernier compile)
    }
  } finally { if (bassin) bassin.fermer(); }
  const tCycles = Date.now() - t0;
  // publier : d'abord tout calculer et valider, puis écrire
  const I = X.instantane(M), avantV1 = lire('instantane.json', null), date = new Date(MAINTENANT).toISOString();
  const { instantane: P, flore: F, liens: L2 } = V.vue(I, { id, nom: P0.nom, ne, date, avant: avantV1, pressions: lus.lots.length });
  if (avantV1 && avantV1.cycle) P.precedent = { cycle: avantV1.cycle.n, taxons: (avantV1.taxons || []).map(t => ({ id: t.id, populations: t.populations, phenotypes: (t.phenotypes || []).map(p => ({ id: p.id, frequence: p.frequence })) })) };
  const erreurs = require(path.join(V1, 'outils', 'verifier.js')).verifier(P, 'instantane');
  if (erreurs.length) throw new Error(`la vue v1 ne passe pas le schéma de la v1 (${erreurs.length}) : ${erreurs.slice(0, 5).join(' · ')}`);
  const Mo = require(path.join(V1, 'tampon', 'morceaux.js')), Dm = Mo.decouper(P);
  let planches = {}, herbier = {};
  try { planches = require(path.join(V1, 'monde', 'planches.js')).planches(Dm); } catch (e) { console.log(`planches non dessinées : ${e.message}`); }
  try { if (F) herbier = require(path.join(V1, 'monde', 'herbier.js')).planches(F, P.biomes, { orvane: P.orvane, monde: P.monde, cycle: P.cycle }); } catch (e) { console.log(`herbier non dessiné : ${e.message}`); }
  const texte1 = Rp.garder(M), apres = empreinteMonde(M);
  // écrire : chaque fichier à côté, puis à sa place
  fs.mkdirSync(D, { recursive: true });
  const ecrireB = (n, b) => { const c = f(n); fs.mkdirSync(path.dirname(c), { recursive: true }); fs.writeFileSync(c + '.tmp', b); fs.renameSync(c + '.tmp', c); return b.length; };
  const ecrire = (n, o, joli) => ecrireB(n, Buffer.from(joli ? JSON.stringify(o, null, 1) : JSON.stringify(o)));
  let octets = ecrireB('etat.v2.gz', zlib.gzipSync(Buffer.from(texte1), { level: 6 }));
  octets += ecrire('v2/instantane.json', I) + ecrire('instantane.json', P) + (F ? ecrire('flore.json', F) : 0) + ecrire('v2.json', L2);
  fs.rmSync(f('morceaux'), { recursive: true, force: true });
  for (const [c, o] of Object.entries({ ...Dm, ...planches, ...herbier })) octets += ecrire('morceaux/' + c, o);
  if (premier || !existe('generation-0.json')) octets += ecrire('generation-0.json', P);
  if (jeux) ecrire('jeux.json', jeux, true); else if (!existe('jeux.json')) ecrire('jeux.json', []);
  const ecartes = Object.entries(tr.ecartes).reduce((s, [, n]) => s + n, 0);
  for (const n of locaux) { fs.mkdirSync(f('lots/traites'), { recursive: true }); fs.renameSync(f('lots/' + n), f('lots/traites/' + n)); }
  ecrire('tampon.json', { ...tampon, ...(enLigne.length ? { dernier_id: enLigne[enLigne.length - 1]._id, derniere_lecture: enLigne[enLigne.length - 1]._recu } : {}), dernier_jour: { lots: lus.lots.length, messages: tr.messages.length, ecartes: tr.ecartes, rejetes: ag.rejetes, doublons: ag.doublons } }, true);
  // l'historique : les derniers jours publiés, allégés comme ceux de la v1 (hebergement/cycle.js, « alleger ») ; un jeu y trace ses
  // courbes, et la veille (hebergement/veille.js) y lit le dernier cycle. Un jour par entrée (la vue ne se calcule qu'au dernier cycle).
  const historique = [...lire('historique.json', []).filter(h => h && h.cycle && h.cycle.n < P.cycle.n), alleger(P)].slice(-(P0.historique || 365));
  octets += ecrire('historique.json', historique);
  const journal = lire('journal.json', []);
  journal.push({ date, de: n0, a: M.cycle, jours, cycles: M.cycle - n0, avant, apres, ...(lois ? { lois: { avant: lois.avant, apres: lois.apres, corps: lois.corps, moins: lois.moins, plus: lois.plus } } : {}), lots: lus.lots.length, messages: tr.messages.length, ecartes, pressions: ag.pressions, vecu: ag.vecu, duree_ms: Date.now() - t0, duree_cycles_ms: tCycles, cycles_ms: parCycle, coeurs: COEURS, memoire_mo: Math.round(process.resourceUsage().maxRSS / 1024) });
  ecrire('journal.json', journal.slice(-400), true);
  ecrire('etat.json', { orvane: P.orvane, moteur: 'v2', monde: { id, ne }, cycle: { n: M.cycle, date } }, true);   // en dernier : la reprise de la v1 le lit
  const vivants = P.taxons.length, bio = Math.round((Date.now() - t0) / 1000);
  console.log(`${id} · cycles ${n0 + 1} à ${M.cycle} (${jours} jour${jours > 1 ? 's' : ''} de ${C}) · ${lus.lots.length} lot(s), ${tr.messages.length} message(s), ${ecartes} événement(s) écarté(s) · ${vivants} taxons, ${F ? F.taxons.length : 0} plantes · ${(octets / 1e6).toFixed(1)} Mo publiés · ${bio} s, ${Math.round(process.resourceUsage().maxRSS / 1024)} Mo de mémoire au plus`);
  return echec ? 2 : 0;
})().then(c => { process.exitCode = c || 0; }, e => { console.error(`::error title=${MONDE}::${e.stack || e}`); process.exitCode = 1; });
