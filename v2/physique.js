// Orvane V2, prototype — LA PHYSIQUE (physique.js)
// Le socle : les lois du monde, fixées à sa naissance, puis stables, et ce qu'elles font, à deux échelles. Quatre modules :
//  - physique/lois.js : les lois (en unités réelles) et les matières (roche, sol, sable, vase, écorce, eau, neige) ;
//  - physique/carte.js : la grande échelle, un continent de zones en couches (matière, énergie, eau, vent), un bilan d'énergie à
//    la Budyko-Sellers, le cycle de l'eau, l'érosion et le karst ; trois bilans (énergie, eau, matière) qui se referment ; et les
//    conditions qu'en reçoit l'arène de chaque habitat ;
//  - physique/mecanique.js : la petite échelle, un corps qui pousse, s'accroche, glisse, nage, bondit, retombe, creuse ; ce que
//    coûtent le froid et le chaud à un corps ;
//  - physique/ondes.js : la lumière et le son (le vent, le feuillage, le bruit de fond, l'écho des corps et des surfaces, couvert
//    par le cri quand il revient trop tôt).
// Ce que la physique ne fait pas : elle ne connaît aucune espèce, aucun organe nommé, aucune « compétence ». Elle dit ce qu'une
// force, une accroche, une onde, un rayon de soleil ou une averse produisent ; c'est tout.
// Ce module réunit les quatre sous un seul nom (V2Physique). Node (require) ou navigateur (les quatre balises avant celle-ci).
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const parts = N ? [require('./physique/lois.js'), require('./physique/carte.js'), require('./physique/mecanique.js'), require('./physique/ondes.js')]
  : [racine.V2PhysiqueLois, racine.V2PhysiqueCarte, racine.V2PhysiqueMecanique, racine.V2PhysiqueOndes];
const API = Object.assign({}, ...parts);
if (N) module.exports = API; else racine.V2Physique = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
