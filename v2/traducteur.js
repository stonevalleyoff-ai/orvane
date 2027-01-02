// Orvane V2, prototype — UN TRADUCTEUR DE JEU, POUR L'EXEMPLE (traducteur.js)
// Chaque jeu garde son traducteur : Orvane ne connaît pas ses mécaniques. Le traducteur lit la fiche publiée (des primitives,
// des contextes, des effets, une table de règles) et l'incarne avec ce que son moteur sait faire :
//  - une capacité dont il connaît toutes les primitives est JOUÉE, même s'il ne l'a jamais vue (une lignée nouvelle n'exige
//    pas de mise à jour du jeu) ;
//  - sinon, il prend son REPLI, s'il en a un, et le dit ;
//  - sinon, la capacité est INCOMPATIBLE avec ce jeu : signalée, pas inventée.
// Les règles (situation → gestes) se jouent sans réseau de neurones ni appel à Orvane : une table, lue à chaque pas.
'use strict';
(function (racine) {

const PROFILS = {
  cote: { nom: 'un jeu vu de côté', primitives: {
    'exercer_force': 'se déplacer, pousser', 'exercer_force(vers le haut)': 'sauter', 'adherer': 'grimper (animation d\'escalade)',
    'emettre(son)': 'un cri joué en boucle', 'recevoir(son)': 'tourne la tête vers les bruits', 'orienter(force)': 'se dirige vers ce qu\'il entend',
    'emettre(onde)': 'des ondulations à la surface', 'immobilite': 'reste à l\'affût', 'manipuler_matiere(creuser)': 'creuse et disparaît sous terre',
    'manipuler_matiere(saisir)': 'ramasse un objet, le porte, le lâche', 'transferer_energie(chute)': 'ce qui tombe de haut casse (le moteur du jeu fait tomber)',
    'transferer_energie(impact)': 'retombe de tout son poids' },
    replis: {} },
  dessus: { nom: 'un jeu vu de dessus, sans relief', primitives: {
    'exercer_force': 'se déplacer', 'emettre(son)': 'un cri', 'recevoir(son)': 'repère au bruit', 'orienter(force)': 'se dirige vers ce qu\'il entend',
    'emettre(onde)': 'des ondulations', 'immobilite': 'reste à l\'affût', 'manipuler_matiere(saisir)': 'ramasse un objet',
    'transferer_energie(impact)': 'piétine' },
    replis: { 'adherer': 'se réfugie sur les rochers (le jeu n\'a pas de parois)', 'manipuler_matiere(creuser)': 'se cache dans les fourrés',
      'transferer_energie(chute)': 'frappe la noix avec la pierre (le jeu n\'a pas de hauteur)', 'exercer_force(vers le haut)': 'piétine sur place' } }
};

function incarner(fiche, profil) {
  const joue = [], replis = [], incompatibles = [];
  for (const c of fiche.capacites || []) {
    const manque = c.primitives.filter(p => !profil.primitives[p]);
    if (!manque.length) joue.push({ capacite: c.nom, comment: c.primitives.map(p => profil.primitives[p]).join(', ') });
    else if (manque.every(p => profil.replis[p])) replis.push({ capacite: c.nom, comment: manque.map(p => profil.replis[p]).join(', '), manque });
    else incompatibles.push({ capacite: c.nom, manque: manque.filter(p => !profil.replis[p]) });
  }
  const a = fiche.anatomie;
  const corps = `${a.masse_kg < 0.1 ? 'minuscule' : a.masse_kg < 1 ? 'petite' : a.masse_kg < 20 ? 'moyenne' : 'grande'} bête (${a.masse_kg} kg), ${a.appendices.length} appendice${a.appendices.length > 1 ? 's' : ''}` +
    (a.appendices.some(x => x.accroche > 0.4) ? ', des coussinets' : '') + (a.emetteur.puissance > 0.2 ? ', une poche qui vibre' : '') + (a.carapace > 0.4 ? ', une carapace' : '') +
    (a.oreilles > 0.5 ? ', de grandes oreilles' : '') + (a.yeux > 0.7 ? ', de grands yeux' : a.yeux < 0.2 ? ', presque aveugle' : '');
  return { jeu: profil.nom, corps, joue, replis, incompatibles };
}

// jouer une situation avec la table compilée : ce qu'un jeu appelle à chaque pas
function jouer(regles, situation) {
  const t = regles.table[situation] || regles.defaut;
  return { force_x: t[0], force_y: t[1], accroche: t[2] > 0.5, emission: t[3], creuser: t[4] > 0.5, saisir: (t[5] || 0) > 0.5 };
}

const API = { PROFILS, incarner, jouer };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Traducteur = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
