// Orvane V2, prototype — LE COMMUN (commun.js)
// Le hasard du monde, et quelques outils que partagent toutes les couches.
// Tout le hasard vient d'une graine : la même graine, les mêmes lois et les mêmes pressions rendent le même monde, au bit près.
// Node (require) ou navigateur (globalThis.V2Commun).
'use strict';
(function (racine) {

// un générateur (mulberry32) : rapide, et assez bon pour une simulation
function alea(graine) {
  let a = graine >>> 0;
  const R = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  R.normal = () => { let u = 0; while (u === 0) u = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * R()); };
  R.entier = n => Math.floor(R() * n);
  return R;
}

// une graine tirée de plusieurs choses (nombres ou textes) : chaque usage du hasard a la sienne, et l'ordre des calculs
// n'y change rien
function graineDe(...parts) {
  let h = 2166136261 >>> 0;
  for (const p of parts) {
    const s = String(p);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= 0x9e; h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

// l'empreinte d'un état (deux FNV-1a de 32 bits) : de quoi dire que deux mondes sont les mêmes
function empreinte(objet) {
  const s = typeof objet === 'string' ? objet : JSON.stringify(objet);
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a ^= c; a = Math.imul(a, 16777619) >>> 0;
    b ^= c + 31; b = Math.imul(b, 2246822519) >>> 0;
  }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}

const borner = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const arrondi = (v, n = 4) => { const k = 10 ** n; return Math.round(v * k) / k; };

// des noms inventés, pour les lignées : deux ou trois syllabes, tirées de la graine de la lignée
const SYL = ['ar', 'vel', 'ka', 'mo', 'thi', 'ro', 'zu', 'na', 'el', 'qui', 'dra', 'so', 'lu', 'ber', 'ga', 'ni', 'om', 'fa', 'tes', 'cri'];
function nom(graine) {
  const R = alea(graine), n = 2 + (R() < 0.4 ? 1 : 0);
  let s = '';
  for (let i = 0; i < n; i++) s += SYL[R.entier(SYL.length)];
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const API = { alea, graineDe, empreinte, borner, arrondi, nom };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Commun = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
