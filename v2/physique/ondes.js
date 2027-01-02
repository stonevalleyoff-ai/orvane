// Orvane V2, prototype — LA PHYSIQUE : LA LUMIÈRE ET LE SON (physique/ondes.js)
// Ce qu'un œil et une oreille reçoivent, dans l'arène, sous les conditions de son habitat :
//  - la lumière d'un corps : la sensibilité de l'œil × la lumière du lieu × sa taille / la distance², et le feuillage, qui
//    cache ce qui est loin ;
//  - le son : sa puissance, atténuée par la distance (il s'étale), par l'air (d'autant plus qu'il est aigu ; moins à la surface
//    de l'eau), par le feuillage ; le vent le porte (sous le vent, il va plus loin ; contre, moins) ; il va à la vitesse du son,
//    qui croît avec la température ;
//  - l'écho : ce qui revient d'un corps (selon sa section) et d'une surface (la paroi, le sol, l'eau, selon ce qu'elles
//    renvoient) ; un écho qui revient avant la fin du cri est couvert par lui : à moins de c·durée/2, on ne l'entend pas ;
//  - le bruit de fond : le vent, un courant ; il couvre les sons trop faibles.
'use strict';
(function (racine) {

const vitesseSon = (L, T) => L.vitesse_son + L.son_par_degre * T;
const distanceMasquee = (L, T) => vitesseSon(L, T) * L.duree_cri / 2;
const vu = (L, oeil, lum, t, d, cond) => oeil * lum * t / (0.05 + d * d) * Math.exp(-L.feuillage * (cond ? cond.couvert : 0) * d);
const attenuation = (L, f, milieu, cond) => (milieu === 'eau' ? L.son_eau : L.son_air) * (0.3 + f) + (milieu === 'eau' || !cond ? 0 : L.feuillage * cond.couvert);
// le vent : sous le vent (dans le sens de la source vers l'oreille), le son porte plus loin. vent > 0 : il souffle vers +x
const parLeVent = (cond, dx, d) => cond && cond.vent ? Math.min(1.8, Math.max(0.4, 1 - 0.08 * cond.vent * (dx / (d || 1)))) : 1;
function entendu(L, oreille, p, f, d, milieu, cond, dx = 0) {
  return oreille * p * Math.exp(-attenuation(L, f, milieu, cond) * parLeVent(cond, dx, d) * d) / (0.1 + d * d);
}
// l'écho d'un corps de rayon t à la distance d (aller et retour : le son s'étale deux fois)
function echo(L, oreille, p, f, t, d, milieu, cond) {
  if (d < distanceMasquee(L, cond ? cond.temperature : 15)) return 0;
  return oreille * p * L.reflexion * t * t * Math.exp(-2 * attenuation(L, f, milieu, cond) * d) / ((0.1 + d * d) * (0.1 + d * d));
}
// l'écho d'une surface plane à la distance d : la source image, à 2d derrière elle
function echoSurface(L, oreille, p, f, d, renvoi, cond) {
  if (d < distanceMasquee(L, cond ? cond.temperature : 15)) return 0;
  return oreille * p * renvoi * Math.exp(-2 * attenuation(L, f, 'air', cond) * d) / (0.1 + 4 * d * d);
}
// le bruit de fond qu'une oreille reçoit (le vent, un courant)
const bruitDeFond = (L, oreille, cond, dansEau) => oreille * (L.bruit_vent * (cond ? cond.vent : 0) ** 2 + (dansEau && cond && cond.eau ? L.bruit_eau * cond.eau.courant ** 2 : 0));
// d'où vient un signal : quatre directions (droite, haut, gauche, bas), chacune pondérée par le cosinus de l'écart
function quadrants(dx, dy, v, sortie, k = 0) {
  const d = Math.hypot(dx, dy) || 1e-9, cx = dx / d, cy = dy / d;
  if (cx > 0) sortie[k] += v * cx; else sortie[k + 2] -= v * cx;
  if (cy > 0) sortie[k + 1] += v * cy; else sortie[k + 3] -= v * cy;
}

const API = { vitesseSon, distanceMasquee, vu, attenuation, entendu, echo, echoSurface, bruitDeFond, quadrants };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2PhysiqueOndes = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
