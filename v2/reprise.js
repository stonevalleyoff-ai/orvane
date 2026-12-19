// Orvane V2 — REPRENDRE UN MONDE (reprise.js ; le lot G0, REMPLACER-LA-V1.md)
// Un monde gardé, puis repris, continue au bit près comme s'il n'avait pas été interrompu : il en faut pour les longues genèses
// (des points de reprise) et pour un monde qui tourne chaque jour en ligne (le lot K).
//   const R = require('./reprise.js');
//   fs.writeFileSync('monde.v2', R.garder(M));          // tout l'état, en JSON
//   const M2 = R.reprendre(fs.readFileSync('monde.v2', 'utf8'));
//   node v2/reprise.js --essai [--graine 1] [--cycles 60] [--a 30]   la preuve : interrompu au cycle a, repris, le même monde
// CE QUI EST GARDÉ : tout l'état du monde (les génomes et les cerveaux, les populations, les plantes, le sol, les maladies, les
// traditions, la carte et son climat, le journal, l'historique). Le hasard n'a pas d'état : chaque tirage vient de la graine et du
// cycle (commun.js, graineDe). Le JSON ne sait pas tout dire ; il est étendu :
//  - les tableaux typés ({ $t: 'Float64Array', d: [...] }), les Map ({ $m }) et les Set ({ $s }) ;
//  - les nombres que le JSON perd : NaN, ±Infinity, −0 ({ $n }) ; undefined ({ $u }) ;
//  - un objet atteint par deux chemins n'est écrit qu'une fois ({ $id, $v } puis { $r }) : repris, il est encore le même objet.
// CE QUI EST REFAIT : ce qui n'est pas de l'état mais du code. Les scénarios du monde (monde.js, attacher), le climat que reçoit le
// moteur commun (ecologie.js, forcer), et les espèces de ce moteur, qui portent des fonctions : chacune est refaite à l'identique
// d'après ce qui l'a faite (son corps, ses évaluations, et la répartition gardée au moment où elle a été faite : v._rep).
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const req = (f, g) => N ? require(f) : racine[g];
const W = req('./monde.js', 'V2Monde'), E = req('./ecologie.js', 'V2Ecologie'), PO = req('./populations.js', 'V2Populations');

const FORMAT = 'orvane-v2/etat-1';
// ce qui n'est pas gardé : refait à la reprise
const NON_GARDE = new Set(['_espece']);
const TYPES = { Float64Array, Float32Array, Int32Array, Uint32Array, Int16Array, Uint16Array, Int8Array, Uint8Array, Uint8ClampedArray };

function nombre(x) {
  if (Number.isNaN(x)) return { $n: 'NaN' };
  if (x === Infinity) return { $n: 'Infinity' };
  if (x === -Infinity) return { $n: '-Infinity' };
  if (Object.is(x, -0)) return { $n: '-0' };
  return x;
}
const lireNombre = s => s === 'NaN' ? NaN : s === 'Infinity' ? Infinity : s === '-Infinity' ? -Infinity : -0;

// le monde en JSON étendu. Deux passes : la première compte les objets atteints par plusieurs chemins, la seconde écrit
function encoder(racine0, ignorer) {
  const vus = new Map();
  const compter = x => {
    if (x === null || typeof x !== 'object') return;
    const n = vus.get(x) || 0; vus.set(x, n + 1);
    if (n) return;
    if (ArrayBuffer.isView(x)) return;
    if (x instanceof Map) { for (const [k, v] of x) { compter(k); compter(v); } return; }
    if (x instanceof Set) { for (const v of x) compter(v); return; }
    for (const k of Object.keys(x)) if (!ignorer(x, k)) compter(x[k]);
  };
  compter(racine0);
  const ids = new Map(); let prochain = 0;
  const ecrire = x => {
    if (x === undefined) return { $u: 1 };
    if (typeof x === 'number') return nombre(x);
    if (x === null || typeof x !== 'object') return x;
    if (typeof x === 'function') return undefined;
    if (ids.has(x)) return { $r: ids.get(x) };
    let id = null;
    if (vus.get(x) > 1) { id = prochain++; ids.set(x, id); }
    let v;
    if (ArrayBuffer.isView(x)) v = { $t: x.constructor.name, d: Array.from(x, nombre) };
    else if (x instanceof Map) v = { $m: Array.from(x, ([k, w]) => [ecrire(k), ecrire(w)]) };
    else if (x instanceof Set) v = { $s: Array.from(x, ecrire) };
    else if (Array.isArray(x)) v = x.map(w => typeof w === 'function' ? null : ecrire(w));
    else {
      v = {};
      for (const k of Object.keys(x)) {
        if (ignorer(x, k) || typeof x[k] === 'function') continue;
        if (k[0] === '$') throw new Error(`reprise : une clé commence par $ (${k}) : le format ne sait pas la garder`);
        v[k] = ecrire(x[k]);
      }
    }
    return id === null ? v : { $id: id, $v: v };
  };
  return ecrire(racine0);
}

function decoder(arbre) {
  const ids = new Map();
  const lire = x => {
    if (x === null || typeof x !== 'object') return x;
    if (Array.isArray(x)) return x.map(lire);
    if ('$id' in x) {
      const v = x.$v;
      // l'objet existe avant d'être rempli : un objet qui se contient lui-même se relit
      let o;
      if (Array.isArray(v)) { o = []; ids.set(x.$id, o); for (const w of v) o.push(lire(w)); return o; }
      if (v && typeof v === 'object' && ('$t' in v || '$m' in v || '$s' in v || '$n' in v || '$u' in v)) { o = lire(v); ids.set(x.$id, o); return o; }
      o = {}; ids.set(x.$id, o);
      for (const k of Object.keys(v)) o[k] = lire(v[k]);
      return o;
    }
    if ('$r' in x) { if (!ids.has(x.$r)) throw new Error('reprise : une référence vers un objet pas encore lu'); return ids.get(x.$r); }
    if ('$n' in x) return lireNombre(x.$n);
    if ('$u' in x) return undefined;
    if ('$t' in x) { const T = TYPES[x.$t]; if (!T) throw new Error('reprise : un tableau typé inconnu : ' + x.$t); return T.from(x.d.map(lire)); }
    if ('$m' in x) return new Map(x.$m.map(([k, v]) => [lire(k), lire(v)]));
    if ('$s' in x) return new Set(x.$s.map(lire));
    const o = {};
    for (const k of Object.keys(x)) o[k] = lire(x[k]);
    return o;
  };
  return lire(arbre);
}

// ce qu'on ne garde pas : les espèces du moteur commun (des fonctions ; refaites), et, dans le moteur, la liste de ses espèces
// (remplacée par ce qu'il faut pour la refaire dans le même ordre)
function ignorerDe(M) {
  return (o, k) => NON_GARDE.has(k) || (o === M.pop && k === 'especes') || (o === M.insectesPop && k === 'e');
}

// GARDER : tout l'état, en texte
function garder(M) {
  const ordre = M.pop ? M.pop.especes.map(e => e === (M.insectesPop && M.insectesPop.e) ? 'insectes' : e.variante ? e.variante.id : null) : null;
  if (ordre && ordre.includes(null)) throw new Error('reprise : une espèce du moteur qui n\'est ni les insectes ni une variante');
  // (les variantes dont l'espèce est faite ; les mortes gardent la leur, que plus rien ne lit)
  const dansLeMoteur = new Set(ordre || []);
  const faites = M.variantes.filter(v => v._espece && (!v.morte || dansLeMoteur.has(v.id))).map(v => v.id);
  return JSON.stringify({ format: FORMAT, especes: ordre, faites, monde: encoder(M, ignorerDe(M)) });
}

// REPRENDRE : le monde, tel qu'il était
function reprendre(texte) {
  const d = typeof texte === 'string' ? JSON.parse(texte) : texte;
  if (d.format !== FORMAT) throw new Error(`reprise : un état au format ${d.format}, ce code lit ${FORMAT}`);
  const M = decoder(d.monde);
  // (le lot J) un monde gardé avant qu'une règle existe reprend celle du code, éteinte par défaut : il reste ce qu'il était
  for (const [k, v] of Object.entries(W.REGLES)) if (!(k in M.regles)) M.regles[k] = v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v;
  W.reglesModules(M);   // (le lot I) les règles de l'écologie et de la flore que le monde garde
  W.attacher(M);
  if (M.pop) {
    const Wp = M.pop;
    E.forcer(M, Wp);
    // les insectes, puis chaque variante dont l'espèce était faite, refaite avec ce qui l'avait faite ; leur saison favorable se relit
    // sur les profils des lieux, qui n'ont pas changé depuis (quand ils changent, toutes les espèces sont refaites : ecologie.js)
    if (M.insectesPop) { M.insectesPop.e = PO.preparerEspece(E.INSECTES); }
    const parId = new Map(M.variantes.map(v => [v.id, v]));
    for (const id of d.faites || []) {
      const v = parId.get(id);
      v._espece = E.especeDe(M, v, Wp, v._rep);
    }
    Wp.especes = (d.especes || []).map(x => x === 'insectes' ? M.insectesPop.e : parId.get(x)._espece);
    for (const e of Wp.especes) if (!e.saison) PO.saisonsEspece(Wp, e);
  }
  return M;
}

const API = { FORMAT, garder, reprendre, encoder, decoder };
if (N) module.exports = API; else racine.V2Reprise = API;

// --- la preuve, en ligne de commande : un monde interrompu, repris dans un autre processus, finit comme celui qui ne l'a pas été ---
if (N && require.main === module) {
  const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
  if (a.includes('--suite')) {
    // (le second processus : il reprend l'état et va jusqu'au bout)
    const M = reprendre(fs.readFileSync(arg('--etat'), 'utf8'));
    const fin = +arg('--cycles');
    while (M.cycle < fin) W.cycle(M);
    fs.writeFileSync(arg('--sortie'), garder(M));
    process.exit(0);
  }
  if (a.includes('--essai')) {
    const graine = +arg('--graine', 1), cycles = +arg('--cycles', 60), coupe = +arg('--a', 30);
    const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'reprise-'));
    const t0 = Date.now();
    const M = W.creerMonde({ graine });
    while (M.cycle < coupe) W.cycle(M);
    const f1 = path.join(dossier, 'coupe.json'); fs.writeFileSync(f1, garder(M));
    while (M.cycle < cycles) W.cycle(M);
    const ref = garder(M), empreinteRef = W.empreinteMonde(M);
    const f2 = path.join(dossier, 'suite.json');
    execFileSync(process.execPath, [__filename, '--suite', '--etat', f1, '--cycles', String(cycles), '--sortie', f2], { stdio: 'inherit' });
    // (la durée de chaque cycle, en millisecondes d'horloge, n'est pas l'état du monde : elle change d'une machine et d'une fois à l'autre)
    const sansHorloge = t => { const X = reprendre(t); X.compteur.ms = 0; for (const h of X.historique) h.ms = 0; return garder(X); };
    const M2 = reprendre(fs.readFileSync(f2, 'utf8')), suite = sansHorloge(fs.readFileSync(f2, 'utf8')), refS = sansHorloge(ref);
    const pareil = suite === refS, pareilE = W.empreinteMonde(M2) === empreinteRef;
    console.log(`graine ${graine} : interrompu au cycle ${coupe}, repris dans un autre processus jusqu'au cycle ${cycles} : ` +
      (pareil ? 'le même monde, au bit près' : 'UN AUTRE MONDE') + ` (l'état : ${Math.round(ref.length / 1024)} Ko ; l'empreinte ${pareilE ? 'est la même' : 'diffère'}) en ${Math.round((Date.now() - t0) / 1000)} s`);
    if (!pareil) {
      // où ils divergent : le premier écart dans le texte
      let i = 0; while (i < refS.length && refS[i] === suite[i]) i++;
      console.log('premier écart vers : …' + refS.slice(Math.max(0, i - 200), i + 80) + '\n contre …' + suite.slice(Math.max(0, i - 200), i + 80));
    }
    fs.rmSync(dossier, { recursive: true, force: true });
    process.exit(pareil ? 0 : 1);
  }
}
})(typeof globalThis !== 'undefined' ? globalThis : this);
