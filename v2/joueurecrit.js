// Orvane V2, prototype — LE JOUEUR ÉCRIT DES SÉRIES DU LOT J (joueurecrit.js ; le lot J, J5)
// Pour juger la mémoire, il faut des joueurs, et la V2 n'en a pas encore. Chaque série du lot J en a un, écrit d'avance, le même dans
// les trois graines (REMPLACER-LA-V1.md, « Le lot J, en détail »). Il agit sur des lignées de terre tirées au cycle 400 parmi les plus
// nombreuses, chacune dans la zone où elle a le plus de bêtes :
//  - du cycle 500 au cycle 700, il chasse une proie au feu : des effarouchements au feu, des blessures et des prises ;
//  - du cycle 900 au cycle 1 100, il nourrit une autre lignée ;
//  - du cycle 1 300 au cycle 1 400, il frappe un chasseur qui l'attaque ;
//  - puis plus rien.
// Ses messages sont ceux d'un jeu (le contrat 1.5 : un compte, des actions comptées) : ils passent par le tampon (tampon.js), comme ceux
// de Lisière passeront. Chaque mois, un compte.
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const E = N ? require('./ecologie.js') : racine.V2Ecologie;
const CHOIX = 400;
// (ce qu'il fait chaque mois, au plus ce que le tampon laisse compter à un compte : des blessures et des prises, des effarouchements au
// feu ; des nourrissages ; des attaques qu'il reçoit et des coups qu'il rend. Il ne compte pas de rencontres sans suite : chasser, nourrir,
// se défendre sont ses rencontres)
const PLAN = [
  { role: 'proie', de: 500, a: 700, actions: [['effarouchement', 8, 'feu'], ['blessure', 3, 'melee'], ['prelevement', 2, 'melee'], ['blessure', 2, 'feu']] },
  { role: 'nourrie', de: 900, a: 1100, actions: [['nourrissage', 12]] },
  { role: 'chasseur', de: 1300, a: 1400, actions: [['attaque', 6], ['blessure', 3, 'melee']] }
];
const TERRE = l => l && !l.eau;
// les populations de chaque lignée vivante, zone par zone (la somme de ses représentants)
function effectifs(M) {
  const lieux = E.lieuxDe(M), par = new Map();
  for (const v of M.variantes) { if (v.morte) continue; const z = par.get(v.lignee) || new Float64Array(lieux.length); v.N.forEach((n, i) => { z[i] += n; }); par.set(v.lignee, z); }
  return par;
}
// ce que le tampon lit d'un monde : ses lignées vivantes et leurs effectifs par zone, ses zones
function vue(M) {
  const par = effectifs(M), vivantes = new Set(M.lignees.filter(l => !l.eteinte).map(l => l.id));
  return { lignees: [...par.entries()].filter(([id]) => vivantes.has(id)).map(([id, z]) => ({ id, zones: Array.from(z) })), carte: { zones: E.lieuxDe(M) } };
}
// au cycle 400 : la proie (la lignée de terre, surtout végétale, la plus nombreuse), une autre lignée à nourrir (végétale au moins pour
// un tiers, dans une autre zone), le chasseur (le plus nombreux de ceux qui mangent surtout de la chair) ; chacun dans sa zone la plus peuplée
function choisir(M, opts = {}) {
  const lieux = E.lieuxDe(M), par = effectifs(M), lg = new Map(M.lignees.map(l => [l.id, l]));
  const top = M => { const T = new Map(); for (const v of M.variantes) { if (v.morte) continue; const n = v.N.reduce((s, x) => s + x, 0); const t = T.get(v.lignee); if (!t || n > t.n) T.set(v.lignee, { v, n }); } return T; };
  const reps = top(M);
  const cands = [...par.entries()].filter(([id]) => lg.get(id) && !lg.get(id).eteinte).map(([id, z]) => {
    let zm = -1, nm = 0; for (let i = 0; i < z.length; i++) if (TERRE(lieux[i]) && z[i] > nm) { nm = z[i]; zm = i; }
    const r = reps.get(id), pl = r && r.v.D ? r.v.D.plasticite : null;
    return { lignee: id, zone: zm, n: nm, veg: r ? r.v.genome.vegetal ?? 0 : 0, apprend: !!(pl && pl.eta > 0 && pl.sigma > 0) };
  }).filter(c => c.zone >= 0 && c.n >= 1000 && (!opts.apprend || c.apprend) && !(opts.exclus && opts.exclus.has(c.lignee + ':' + c.zone))).sort((a, b) => b.n - a.n || a.lignee - b.lignee);
  const proie = cands.find(c => c.veg >= 0.66) || null;
  const nourrie = cands.find(c => c.veg >= 0.33 && (!proie || (c.lignee !== proie.lignee && c.zone !== proie.zone))) || null;
  const chasseur = cands.find(c => c.veg < 0.33 && (!proie || c.zone !== proie.zone)) || null;
  return { cycle: M.cycle, proie, nourrie, chasseur };
}
// les messages du cycle qui va se jouer (le cycle c = M.cycle + 1)
// (le calendrier est dans les règles du monde, M.regles.joueur_plan : { choix, plan } ; sans elles, celui du lot J. Un essai en passe un plus court)
function messages(M) {
  const c = M.cycle + 1, Q = M.regles.joueur_plan || { choix: CHOIX, plan: PLAN }, apprend = M.regles.joueur_choix === 'apprend';
  if (c === Q.choix + 1 && !M.joueurEcrit) M.joueurEcrit = choisir(M, { apprend });
  const J = M.joueurEcrit; if (!J) return [];
  // (le lot N, joueur_choix 'apprend') au début de chaque rôle, une cible qui n'a plus de bêtes dans sa zone est remplacée par celle que le
  // joueur choisirait ce jour-là (au lot J, les trois chasseurs choisis au cycle 400 s'étaient éteints avant leur chasse)
  if (apprend) for (const P of Q.plan) {
    if (c !== P.de) continue;
    const cible = J[P.role], z = cible ? effectifs(M).get(cible.lignee) : null;
    if (!cible || !z || !(z[cible.zone] >= 1)) {
      // (une cible des autres rôles n'est pas reprise : un troupeau chassé n'est pas celui qu'on nourrit ; au lot N, graine 1, il l'était)
      const pris = new Set(Q.plan.filter(R => R.role !== P.role && J[R.role]).map(R => J[R.role].lignee + ':' + J[R.role].zone));
      const n = choisir(M, { apprend, exclus: pris })[P.role];
      if (n) { J[P.role] = n; (J.remplaces = J.remplaces || []).push({ role: P.role, cycle: c, lignee: n.lignee, zone: n.zone }); }
    }
  }
  const out = [];
  for (const P of Q.plan) {
    const cible = J[P.role]; if (!cible || c < P.de || c > P.a) continue;
    out.push({ contrat: 'orvane-v2/1.5', cycle: M.cycle, jeu: 'joueur-ecrit', compte: 'joueur-ecrit', id: `${P.role}-${c}`,
      pressions: P.actions.map(([type, n, moyen]) => ({ type, lignee: cible.lignee, zone: cible.zone, n, ...(moyen ? { moyen } : {}) })) });
  }
  return out;
}
const API = { CHOIX, PLAN, vue, choisir, messages, effectifs };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2JoueurEcrit = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
