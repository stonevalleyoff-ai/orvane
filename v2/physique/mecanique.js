// Orvane V2, prototype — LA PHYSIQUE : LA MÉCANIQUE D'UN CORPS (physique/mecanique.js)
// La petite échelle. Une arène vue de côté : un sol (y = 0), parfois une paroi verticale à droite (x = largeur), parfois de l'eau
// à gauche (x < ar.eau). Ses conditions (ar.cond) viennent de la carte : de quoi le sol est fait et s'il est mouillé, la paroi
// (roche, écorce) et son humidité, la profondeur de l'eau et son courant (conditionsHabitat, physique/carte.js).
// Un corps `c` : { x, y, vx, vy, m (kg), r (m), F (N, sa force), A (N, son accroche), vmax (m/s), peutCreuser }.
// Ses gestes `g` : { fx, fy } dans [-1, 1] (la force qu'il exerce), accroche (bool), creuser (bool).
//  - au sol, il vise une vitesse ; sa prise est bornée par le frottement du sol (moins s'il est mouillé) et son accroche (selon
//    la rugosité), et par sa force. Il bondit si sa force dépasse son poids ;
//  - rien ne presse un corps contre une paroi verticale : seule l'accroche l'y tient, et elle vaut ce que vaut la paroi (une roche
//    sèche tient mieux qu'une roche mouillée, une écorce entre les deux). Tenir demande une accroche et une force au moins égales
//    au poids ; sinon, il glisse ;
//  - dans l'eau : peu profonde, il patauge ; plus profonde que sa taille, il nage, lentement, et le courant l'entraîne ;
//  - il retombe : un sol mou amortit (le seuil de blessure monte), un sol élastique le fait rebondir, l'eau l'accueille ;
//  - il creuse si le sol est assez tendre (pas dans la roche) et s'il est assez fort ;
//  - ce qu'il tient pèse avec lui (c.m compte sa charge : l'appelant l'y ajoute).
// Et le corps et la chaleur : ce que coûte le froid (la déperdition croît comme la surface, rapportée au métabolisme : les
// petits y perdent plus ; l'isolation la réduit), ce que coûte la chaleur, et la chaleur qu'un corps produit (Kleiber).
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const C = N ? require('../commun.js') : racine.V2Commun;
const { borner } = C;

function pasCorps(c, g, ar, L, dt) {
  if (ar.milieu === 'eau' && L.corps_eau && c.y < ar.surface) return pasNage(c, g, ar, L, dt);
  const cond = ar.cond, sol = cond.sol, P = c.m * L.gravite, tau = 0.15;
  c.choc = 0; c.creuse = false; c.atterrissage = 0;
  if (c.enfoui) { if (!g.creuser) c.enfoui = false; else { c.creuse = true; return; } }
  const auSol = c.y <= 1e-6, contreParoi = !!ar.paroi && c.x >= ar.largeur - c.r - 1e-4;
  const dansEau = auSol && ar.eau > 0 && c.x < ar.eau, prof = dansEau && cond.eau ? cond.eau.profondeur : 0, nage = dansEau && prof > 2 * c.r;
  if (auSol && g.creuser && c.peutCreuser && !dansEau && sol.durete < L.durete_creusable) { c.enfoui = true; c.creuse = true; c.vx = c.vy = 0; return; }
  const A = g.accroche ? c.A : 0, mouille = sol.humide;
  c.surParoi = false;
  if (contreParoi && A > 0 && !(auSol && g.fy <= 0.05) && g.fx > -0.3) {
    // sur la paroi : la prise vaut l'accroche, selon la paroi, et la force ; la bête monte, tient ou glisse
    c.surParoi = true;
    const prise = Math.min(A * (cond.paroi ? cond.paroi.adherence : 1), c.F), vyVoulu = g.fy * c.vmax * 0.6;
    const Rv = borner(P + c.m * (vyVoulu - c.vy) / tau, -prise, prise);
    c.vy += (Rv - P) / c.m * dt;
    c.vx = 0; c.x = ar.largeur - c.r;
  } else if (auSol) {
    const frein = nage ? 0.25 : dansEau ? 0.5 : 1, colle = A > 0 ? 0.4 : 1;   // l'accroche colle au sol : on y avance mal
    const vxVoulu = g.fx * c.vmax * frein * colle;
    const prise = Math.min(sol.frottement * (1 - 0.4 * mouille) * P + A * sol.rugosite * (1 - 0.5 * mouille), c.F);
    const Rh = borner(c.m * (vxVoulu - c.vx) / tau, -prise, prise);
    c.vx += Rh / c.m * dt; c.vy = 0;
    if (dansEau && cond.eau) c.vx -= cond.eau.courant * (nage ? 1 : 0.3) * dt / tau * 0.1;   // le courant porte vers le large (vers la gauche)
    if (g.fy > 0.5 && c.F > P && !nage && A === 0) c.vy = Math.sqrt(0.25 * (c.F - P) / c.m) * g.fy * (dansEau ? 0.6 : 1);   // un bond
  } else {
    c.vy -= L.gravite * dt; c.vx *= 1 - 0.1 * dt;   // en l'air : la chute
  }
  c.x += c.vx * dt; c.y += c.vy * dt;
  if (c.y < 0) {
    // l'arrivée au sol : l'eau accueille, un sol mou amortit, un sol élastique renvoie
    const v = -c.vy, dansLEau = ar.eau > 0 && c.x < ar.eau;
    const seuil = L.chute + (dansLEau ? L.matieres.eau.mollesse : sol.mollesse);
    if (v > seuil) c.choc = 0.5 * c.m * (v * v - seuil * seuil);
    c.atterrissage = v;   // la vitesse de l'arrivée : ce qu'elle écrase en tombant (une noix) en dépend
    const e = dansLEau ? 0 : sol.elasticite;
    c.y = 0; c.vy = e * v > L.rebond ? e * v : 0;
  }
  if (c.x < c.r) { c.x = c.r; c.vx = Math.max(0, c.vx); }
  if (c.x > ar.largeur - c.r) { c.x = ar.largeur - c.r; c.vx = Math.min(0, c.vx); }
  if (c.y > ar.hauteur) { c.y = ar.hauteur; c.vy = Math.min(0, c.vy); }
}

// (le lot M, M3) DANS L'EAU : une arène pleine d'eau jusqu'à sa surface (ar.surface). Le corps y pousse de sa force de nage, dans
// la direction de ses gestes ; l'eau le porte (selon sa densité contre la sienne) et le freine (une traînée qui croît comme le
// carré de sa vitesse) ; le courant l'entraîne. Au fond, un corps qui a des pattes et que l'eau ne porte pas y marche. À la
// surface, il est à l'air (il respire : cognition.js) ; il peut en jaillir, et retombe.
function pasNage(c, g, ar, L, dt) {
  const cond = ar.cond, rho = cond.eau && cond.eau.densite || L.matieres.eau.densite, n = c.nage || { F: 0.15 * c.F, densite: 1000 };
  c.choc = 0; c.creuse = false; c.atterrissage = 0; c.surParoi = false; c.enfoui = false;
  const k = 0.5 * rho * L.trainee * Math.PI * c.r * c.r / c.m;            // la traînée, par kilo (1/m)
  const flotte = L.gravite * (rho / Math.max(n.densite, 1) - 1);           // ce que l'eau porte, moins ce qui pèse (m/s²)
  const fx = borner(g.fx, -1, 1), fy = borner(g.fy, -1, 1), nf = Math.hypot(fx, fy) > 1 ? Math.hypot(fx, fy) : 1;
  const courant = cond.eau ? cond.eau.courant : 0;
  // (la traînée est résolue implicitement : un pas de 0,1 s est long pour elle, et l'explicite oscillerait. L'eau va vers l'aval, la
  // gauche, à la vitesse du courant : la traînée se compte contre elle)
  const ax = n.F * fx / nf / c.m, ay = n.F * fy / nf / c.m + flotte;
  const ux = c.vx + courant, vr = Math.hypot(ux, c.vy), amortir = 1 / (1 + k * vr * dt);
  c.vx = (ux + ax * dt) * amortir - courant; c.vy = (c.vy + ay * dt) * amortir;
  if (c.y <= 1e-6 && c.vy <= 0 && c.porteurs > 0) {
    // au fond : ses pattes l'y font aussi marcher, d'autant mieux que l'eau le porte peu (sa prise vient de son poids dans l'eau) ;
    // elles l'aident à aller où il veut, et le retiennent contre le courant
    const poidsEau = Math.max(0, -flotte) * c.m, prise = Math.min(cond.sol.frottement * poidsEau + c.A * cond.sol.rugosite * 0.5, c.F);
    const voulu = fx * c.vmax * 0.5, Rh = borner(c.m * (voulu - c.vx) / 0.15, -prise, prise);
    if (Math.abs(c.vx) < Math.abs(voulu) || Math.sign(c.vx) !== Math.sign(voulu)) c.vx += Rh / c.m * dt;
  }
  c.x += c.vx * dt; c.y += c.vy * dt;
  if (c.y < 0) { c.y = 0; c.vy = Math.max(0, c.vy); }
  if (c.y > ar.surface) {
    // il jaillit : assez vite, il sort de l'eau (et retombe : pasCorps) ; sinon, il reste à fleur d'eau
    if (c.vy < 1.5) { c.y = ar.surface; c.vy = 0; }
  }
  if (c.x < c.r) { c.x = c.r; c.vx = Math.max(0, c.vx); }
  if (c.x > ar.largeur - c.r) { c.x = ar.largeur - c.r; c.vx = Math.min(0, c.vx); }
}

// ce que coûtent le froid et la chaud, en part du métabolisme de base (T : la température de l'air, °C)
function coutThermique(L, m, isolation, T) {
  const froid = Math.max(0, L.confort - T) * L.deperdition * m ** -0.25 * (1 - 0.7 * isolation);
  const chaud = Math.max(0, T - L.chaleur_max) * L.coup_de_chaleur * (1 + isolation);
  return froid + chaud;
}
// la chaleur qu'un corps produit (W) : la loi de Kleiber, majorée de ce que lui coûte le froid
const puissanceMetabolique = (m, cout = 0) => 3.4 * m ** 0.75 * (1 + cout);

const API = { pasCorps, pasNage, coutThermique, puissanceMetabolique };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2PhysiqueMecanique = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
