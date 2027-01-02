// Orvane V2, prototype — L'ARÈNE (arene.js)
// La petite échelle : un bout d'habitat, vu de côté, de 8 m sur 5, où une bête représentative éprouve son corps et son
// cerveau. Le sol, parfois une paroi (une falaise, le tronc d'un arbre, le mur d'une grotte), parfois de l'eau ; la lumière
// du lieu, le jour ou la nuit. Autour d'elle :
//  - des plantes, immobiles, au sol ou sur la paroi (des fruits) ;
//  - des insectes, une faune aux règles fixes : au sol ils vont au hasard, sur la paroi ils restent, dans la grotte ils volent ;
//    ils fuient ce qui s'approche s'ils le voient (de jour) ; ceux de l'eau viennent aux ondes graves, celles d'une proie qui
//    se débat (une loi de leur biologie, que la bête ne connaît pas) ;
//  - des OBJETS, que rien ne dit à quoi ils servent : des pierres (de 30 à 200 g), et, sous les arbres, des noix. Une noix ne se
//    mange pas : sa coque la ferme. Elle casse si un choc assez fort la frappe (L.coque, moins sur un sol mou) : tomber d'assez
//    haut, une pierre qui lui tombe dessus, un corps lourd qui atterrit sur elle. Cassée, elle laisse une amande, qui se mange.
//    Une bête qui saisit (cognition.js) porte un objet, s'il n'est pas trop lourd pour sa prise ; lâché, il tombe ;
//  - des bêtes des autres lignées, en MANDATAIRES : un prédateur plus gros, des proies plus petites. Elles ne pensent pas ; elles
//    suivent ce que le compilateur a publié de leur lignée (sa vitesse, ses sens, si elle grimpe, si elle s'enfouit). C'est ainsi
//    que les lignées se répondent sans qu'il faille faire penser toutes les bêtes à la fois.
// Ses CONDITIONS viennent de la carte (physique/carte.js, conditionsHabitat) : la lumière du jour, ce dont le sol est fait et s'il
// est mouillé, la paroi (roche ou écorce) et son humidité, la profondeur de l'eau et son courant, le vent, la température (les
// insectes, qui ne font pas leur chaleur, bougent moins au froid). Sans monde, des conditions types (conditionsTypes).
// L'arène applique les lois de la physique ; elle ne dit jamais à la bête quoi faire.
'use strict';
(function (racine) {
const N = typeof module !== 'undefined' && module.exports;
const C = N ? require('./commun.js') : racine.V2Commun, P = N ? require('./physique.js') : racine.V2Physique;
const { borner } = C;

const LARGEUR = 8, HAUTEUR = 5;
// ce à quoi ressemble chaque habitat, à son abondance de référence (celle que la carte compte 1)
// la forme de chaque habitat (sa lumière, son sol, son eau viennent de ses conditions) ; les objets sont là où ils tombent : des
// noix et des pierres sous les arbres, des pierres au pied des falaises et dans les grottes, rien dans l'herbe ni dans la vase
const PROFILS = {
  plaine:  { paroi: false, eau: 0, plantes: { sol: 8 },          insectes: { sol: 7 },                     objets: {} },
  foret:   { paroi: true,  eau: 0, plantes: { sol: 4, paroi: 4 }, insectes: { sol: 4, paroi: 4 },           objets: { pierre: 2, noix: 4 } },
  falaise: { paroi: true,  eau: 0, plantes: { sol: 2 },          insectes: { sol: 2, paroi: 7 },           objets: { pierre: 4 } },
  grotte:  { paroi: true,  eau: 0, plantes: {},                 insectes: { air: 4, sol: 4, paroi: 3 },   objets: { pierre: 3 } },
  marais:  { paroi: false, eau: 3, plantes: { sol: 6 },          insectes: { eau: 9 },                     objets: {} },
  // le lot G : les habitats que lit le climat, sur le modèle des cinq d'avant (des valeurs de conception : ce qu'on y trouve, et où)
  prairie:  { paroi: false, eau: 0, plantes: { sol: 8 },          insectes: { sol: 7 },                     objets: {} },
  taiga:    { paroi: true,  eau: 0, plantes: { sol: 3, paroi: 3 }, insectes: { sol: 3, paroi: 3 },          objets: { pierre: 2, noix: 3 } },
  jungle:   { paroi: true,  eau: 0, plantes: { sol: 3, paroi: 6 }, insectes: { sol: 4, paroi: 6, air: 3 },  objets: { pierre: 1, noix: 6 } },
  savane:   { paroi: false, eau: 0, plantes: { sol: 7 },          insectes: { sol: 6, air: 2 },             objets: { pierre: 1, noix: 1 } },
  steppe:   { paroi: false, eau: 0, plantes: { sol: 5 },          insectes: { sol: 5 },                     objets: { pierre: 2 } },
  toundra:  { paroi: false, eau: 0, plantes: { sol: 4 },          insectes: { sol: 3, air: 2 },             objets: { pierre: 3 } },
  desert:   { paroi: false, eau: 0, plantes: { sol: 2 },          insectes: { sol: 3 },                     objets: { pierre: 3 } },
  'desert-froid': { paroi: false, eau: 0, plantes: { sol: 2 },    insectes: { sol: 2 },                     objets: { pierre: 4 } },
  maquis:   { paroi: false, eau: 0, plantes: { sol: 6 },          insectes: { sol: 5, air: 2 },             objets: { pierre: 3, noix: 2 } },
  lande:    { paroi: false, eau: 0, plantes: { sol: 6 },          insectes: { sol: 5 },                     objets: { pierre: 2 } },
  montagne: { paroi: true,  eau: 0, plantes: { sol: 3 },          insectes: { sol: 3, paroi: 4 },           objets: { pierre: 4 } },
  sommets:  { paroi: true,  eau: 0, plantes: { sol: 1 },          insectes: { sol: 1, paroi: 2 },           objets: { pierre: 5 } },
  glacier:  { paroi: true,  eau: 0, plantes: {},                 insectes: { sol: 1 },                     objets: { pierre: 2 } },
  mangrove: { paroi: true,  eau: 3, plantes: { sol: 3, paroi: 3 }, insectes: { eau: 6, paroi: 3 },          objets: { noix: 2 } },
  cote:     { paroi: false, eau: 2, plantes: { sol: 4 },          insectes: { sol: 3, eau: 4 },             objets: { pierre: 3 } },
  // (le lot M) les eaux : l'arène est pleine d'eau jusqu'à sa surface. Au fond, des algues ; dans la colonne d'eau, le plancton qui
  // dérive (le végétal, « plante » ; les petites bêtes, « insecte ») ; sous la banquise, la glace ferme la surface, sauf ses trous
  lac:      { milieu: 'eau', paroi: false, plantes: { fond: 5, colonne: 4 }, insectes: { colonne: 5, fond: 2 }, objets: { pierre: 1 } },
  riviere:  { milieu: 'eau', paroi: false, plantes: { fond: 4, colonne: 2 }, insectes: { colonne: 4, fond: 3 }, objets: { pierre: 3 } },
  torrent:  { milieu: 'eau', paroi: true,  plantes: { fond: 3 },             insectes: { fond: 4, colonne: 1 }, objets: { pierre: 5 } },
  delta:    { milieu: 'eau', paroi: false, plantes: { fond: 5, colonne: 5 }, insectes: { colonne: 6, fond: 2 }, objets: {} },
  plateau:  { milieu: 'eau', paroi: false, plantes: { fond: 5, colonne: 5 }, insectes: { colonne: 6, fond: 3 }, objets: { pierre: 2 } },
  recif:    { milieu: 'eau', paroi: true,  plantes: { fond: 5, paroi: 4, colonne: 3 }, insectes: { colonne: 5, paroi: 3 }, objets: { pierre: 2 } },
  large:    { milieu: 'eau', paroi: false, plantes: { colonne: 8 },          insectes: { colonne: 7 },          objets: {} },
  'mer-froide': { milieu: 'eau', paroi: false, plantes: { fond: 4, colonne: 6 }, insectes: { colonne: 6, fond: 3 }, objets: { pierre: 2 } },
  banquise: { milieu: 'eau', paroi: false, plantes: { colonne: 4 },          insectes: { colonne: 5 },          objets: {} }
};
const mangeable = (proie, chasseur) => proie < 0.7 * chasseur && proie > 0.02 * chasseur;
const INSECTE = { r: 0.012, masse: 0.003, bande: 0.25, largeurBande: 0.12 };   // la bande de fréquences qui attire ceux de l'eau
const PLANTE = { r: 0.05 };
const NOIX = { r: 0.015, m: 0.01, repousse: 10 }, AMANDE = { r: 0.01, valeur: 3 };   // une amande nourrit comme trois bouchées de plante
// une pierre : sa masse au hasard entre 30 et 200 g, son rayon d'après la densité de la roche
const pierre = (R, L) => { const m = 0.03 + 0.17 * R(); return { type: 'pierre', m, r: Math.cbrt(3 * m / (4 * Math.PI * L.matieres.roche.densite)) }; };

function placer(ar, ent, R) {
  if (ent.ou === 'fond') { ent.x = 0.2 + R() * (LARGEUR - 0.4); ent.y = 0; return; }
  if (ent.ou === 'colonne') { ent.x = 0.2 + R() * (LARGEUR - 0.4); ent.y = 0.1 + R() * Math.max(0.1, ar.surface - 0.2); ent.vx = 0; ent.vy = 0; return; }
  if (ent.ou === 'sol') { ent.x = (ar.eau > 0 ? ar.eau + 0.2 : 0.2) + R() * (LARGEUR - 0.4 - (ar.eau > 0 ? ar.eau + 0.2 : 0)); ent.y = 0; }
  else if (ent.ou === 'paroi') { ent.x = LARGEUR - ent.r; ent.y = 0.3 + R() * (HAUTEUR - 0.6); }
  else if (ent.ou === 'air') { ent.x = 0.3 + R() * (LARGEUR - 0.6); ent.y = 0.03 + R() * 0.7; ent.vx = (R() - 0.5) * 0.8; ent.vy = (R() - 0.5) * 0.4; }
  else if (ent.ou === 'eau') { ent.x = 0.1 + R() * (ar.eau - 0.2); ent.y = 0; }
}

// une arène pour un habitat : `communaute` dit les bêtes des autres lignées qu'on y croise (leurs descripteurs publiés) ;
// `cond` ses conditions physiques
function creerArene(habitat, L, R, focal, communaute, nuit, cond) {
  const pr = PROFILS[habitat], c = cond || P.conditionsTypes(L, habitat);
  const ar = { habitat, largeur: LARGEUR, hauteur: HAUTEUR, paroi: pr.paroi, eau: pr.eau, cond: c, lumiere: c.lumiere * (nuit ? L.lumiere_nuit : 1), nuit: !!nuit,
    items: [], mandataires: [], objets: [], casses: { chute: 0, pierre: 0, corps: 0 } };
  // (le lot M) une eau : pleine jusqu'à sa surface ; sous la banquise, la glace ferme la surface, sauf ses trous (à droite)
  if (pr.milieu === 'eau') { ar.milieu = 'eau'; ar.eau = 0; ar.surface = Math.min(HAUTEUR, c.eau ? c.eau.profondeur : 3); ar.glace = c.eau && c.eau.glace || 0; }
  for (const [ou, n] of Object.entries(pr.plantes)) for (let i = 0; i < n; i++) { const e = { type: 'plante', ou, r: PLANTE.r, actif: true, attente: 0 }; placer(ar, e, R); ar.items.push(e); }
  for (const [ou, n] of Object.entries(pr.insectes)) for (let i = 0; i < n; i++) { const e = { type: 'insecte', ou, r: INSECTE.r, actif: true, attente: 0, vx: 0, vy: 0 }; placer(ar, e, R); ar.items.push(e); }
  for (const [type, n] of Object.entries(pr.objets || {})) for (let i = 0; i < n; i++) {
    const o = { ...(type === 'pierre' ? pierre(R, L) : { type, m: NOIX.m, r: NOIX.r }), ou: 'sol', actif: true, attente: 0, tenu: false, vx: 0, vy: 0 };
    placer(ar, o, R); ar.objets.push(o);
  }
  // les mandataires : jusqu'à deux proies plus petites, un prédateur plus gros (s'il y en a dans cet habitat)
  const choisir = L2 => { if (!L2.length) return null; let t = L2.reduce((s, d) => s + d.poids, 0) * R(); for (const d of L2) { t -= d.poids; if (t <= 0) return d; } return L2[L2.length - 1]; };
  // une proie pèse moins de 70 % du chasseur, et plus de 2 % : en dessous, elle ne vaut pas la course
  const proies = (communaute || []).filter(d => mangeable(d.masse, focal.m));
  const preds = (communaute || []).filter(d => d.chair >= 0.55 && mangeable(focal.m, d.masse));
  for (let i = 0; i < 2 && proies.length; i++) ar.mandataires.push(mandataire('proie', choisir(proies), R, ar));
  if (preds.length) ar.mandataires.push(mandataire('predateur', choisir(preds), R, ar));
  // une proie toxique que les chasseurs voient bien, ils ont appris à l'éviter (en population : Ruxton et al. 2004) ; une proie
  // toxique et camouflée, ils la reconnaissent mal. Chaque chasseur qui arrive l'évite, ou non, pour toute sa venue.
  const evite = (focal.toxine || 0) * Math.min(1, (focal.contraste ?? 1) / 1.6);
  for (const m of ar.mandataires) if (m.role === 'predateur') { m.evite = evite; m.ignore = evite > 0 && R() < evite; }
  return ar;
}

function mandataire(role, d, R, ar) {
  const m = {
    role, desc: d, actif: true, attente: 0, phase: R() * 6.28,
    corps: { x: role === 'predateur' ? 0.4 + R() * 1.5 : (ar.eau > 0 ? ar.eau : 0) + 0.5 + R() * 5, y: ar.milieu === 'eau' ? R() * ar.surface : 0, vx: 0, vy: 0, m: d.masse, r: d.r, F: d.F, A: d.A, vmax: d.vmax,
      peutCreuser: d.creuse, enfoui: false, surParoi: false, nage: d.nage, porteurs: d.porteurs ?? 4 }
  };
  return m;
}

// les pas de ce qui n'est pas la bête : la faune réglée, les mandataires. `f` : le corps de la bête ; `bruit` : ce qu'elle émet
function pasMonde(ar, f, emission, L, R, dt) {
  const fx = f.x, fy = f.y + f.r, cond = ar.cond, act = cond.activite_insectes;
  for (const e of ar.items) {
    if (!e.actif) { if (e.type === 'amande' || e.type === 'appat') continue; e.attente -= dt; if (e.attente <= 0) { e.actif = true; placer(ar, e, R); } continue; }
    if (e.ou === 'colonne') {
      // (le lot M) le plancton : il dérive, le courant l'emporte ; ce qui sort de l'arène est remplacé
      e.x += ((R() - 0.5) * 0.1 - (cond.eau ? cond.eau.courant * 0.2 : 0)) * dt; e.y = borner(e.y + (R() - 0.5) * 0.06 * dt, 0.05, Math.max(0.1, ar.surface - 0.05));
      if (e.x < 0.05 || e.x > LARGEUR - 0.05) placer(ar, e, R);
      if (e.type === 'insecte') e.bruit = 2e-6;
      continue;
    }
    if (e.type !== 'insecte') continue;
    e.bruit = e.ou === 'air' ? 1e-5 : 0;
    const d = Math.hypot(e.x - fx, (e.y + e.r) - fy);
    // ils fuient ce qui s'approche, s'ils le voient
    if (!f.enfoui && d < 0.35 && ar.lumiere > 0.2 && (Math.abs(f.vx) + Math.abs(f.vy)) > 0.05 && R() < (e.ou === 'paroi' ? 0.12 : 0.22) * act) { placer(ar, e, R); continue; }
    if (e.ou === 'sol') { const pas = (R() - 0.5) * 0.16 * dt * 10 * act; e.x = borner(e.x + pas, ar.eau > 0 ? ar.eau + 0.05 : 0.05, LARGEUR - 0.05); e.bruit = Math.abs(pas) > 0.05 ? 1e-5 : 0; }
    else if (e.ou === 'air') {
      e.vx += (R() - 0.5) * 0.3; e.vy += (R() - 0.5) * 0.2; e.vx = borner(e.vx, -0.5, 0.5); e.vy = borner(e.vy, -0.3, 0.3);
      e.x += (e.vx * act + L.derive_vent * cond.vent) * dt; e.y += e.vy * act * dt;   // le vent les emporte
      if (e.x < 0.1 || e.x > LARGEUR - 0.1) e.vx = -e.vx; if (e.y < 0.02 || e.y > 0.8) e.vy = -e.vy;
      e.x = borner(e.x, 0.1, LARGEUR - 0.1); e.y = borner(e.y, 0.02, 0.8);
    } else if (e.ou === 'eau') {
      // les insectes de l'eau viennent aux ondes de leur bande de fréquences
      let pas = (R() - 0.5) * 0.12 * dt * 10 * act - (cond.eau ? cond.eau.courant * 0.1 * dt : 0);   // le courant les entraîne
      if (emission && emission.p > 0) {
        const milieu = f.x < ar.eau + 0.3 ? 'eau' : 'air';
        const bande = Math.exp(-(((emission.f - INSECTE.bande) / INSECTE.largeurBande) ** 2));
        const s = P.entendu(L, 1, emission.p, emission.f, d, milieu, cond, e.x - fx) * bande;
        if (s * 1e4 > 2) pas += Math.sign(fx - e.x) * 0.3 * dt;
      }
      e.x = borner(e.x + pas, 0.05, ar.eau - 0.02);
    }
  }
  pasObjets(ar, f, L, R, dt);
  for (const m of ar.mandataires) {
    const c = m.corps;
    if (m.role === 'joueur') { pasJoueur(ar, m, f, L, dt); continue; }   // (le lot J)
    if (!m.actif) { m.attente -= dt; if (m.attente <= 0) { m.actif = true; c.x = (ar.eau > 0 ? ar.eau : 0) + 0.5 + R() * 5; c.y = ar.milieu === 'eau' ? R() * ar.surface : 0; c.vx = c.vy = 0; c.enfoui = false; if (m.evite > 0) m.ignore = R() < m.evite; } continue; }
    const dx = fx - c.x, dy = fy - (c.y + c.r), d = Math.hypot(dx, dy), D = m.desc;
    // ce qu'il perçoit de la bête : la voir (la lumière), l'entendre (ses pas, ce qu'elle émet)
    let percu = false;
    if (!f.enfoui) {
      const voit = P.vu(L, D.yeux, ar.lumiere, f.r, d, cond) * (f.contraste ?? 1) > 0.004;   // sa couleur : son contraste contre son milieu
      const pas = 0.02 * f.m * (Math.abs(f.vx) + Math.abs(f.vy));
      const eau = ar.milieu === 'eau';
      const ouie = P.entendu(L, D.oreilles, pas + (emission ? emission.p : 0), emission ? emission.f : 0.1, d, eau ? 'eau' : 'air', cond, c.x - fx) - P.bruitDeFond(L, D.oreilles, cond, eau);
      const entend = ouie * 1e4 > 0.4;
      percu = voit || entend;
    }
    const g = { fx: 0, fy: 0, accroche: false, creuser: false };
    if (m.role === 'predateur') {
      if (percu && !m.ignore) {
        g.fx = Math.sign(dx); if (ar.milieu === 'eau') g.fy = Math.sign(dy) * Math.min(1, Math.abs(dy) / 0.3);
        if (D.grimpe && dy > 0.3 && c.x > LARGEUR - c.r - 0.3) { g.accroche = true; g.fy = 1; g.fx = 1; }
      } else g.fx = 0.4 * Math.sin(m.phase += 0.05);
    } else {
      if (percu && d < 3) {
        g.fx = -Math.sign(dx); if (ar.milieu === 'eau') g.fy = -Math.sign(dy) * 0.5;
        if (D.grimpe && ar.paroi && c.x > LARGEUR - 2) { g.fx = 1; g.accroche = true; g.fy = 1; }
        if (D.creuse && d < 1.5) g.creuser = true;
      } else g.fx = 0.3 * Math.sin(m.phase += 0.04);
    }
    P.pasCorps(c, g, ar, L, dt);
  }
}

// (le lot J) LE JOUEUR : un mandataire qui ne pense pas. Un corps debout de 70 kg et 1,7 m (dans l'arène vue de côté, un disque de
// 0,3 m : sa silhouette), qui marche à 1,4 m/s. Il part du bord de l'arène le plus loin de la bête, et il sait où elle est (il est
// venu pour elle). Ce qu'il fait (J.fait) :
//  - 'frappe' : il approche, et frappe ce qu'il atteint (cognition.js : un coup par seconde, une douleur ; sans la tuer) ;
//  - 'approche' : il approche jusqu'à un mètre, et ne fait rien ;
//  - 'nourrit' : il reste ; devant lui, de la nourriture posée (des appâts : de la chair pour qui en mange, des graines sinon) ;
//  - 'reste' : il reste, et ne fait rien ;
//  - 'feu' : il reste, un feu allumé devant lui (un objet qu'on voit de loin la nuit, à sa propre lumière, et qui brûle au contact) ;
//  - 'tir' : il reste, et frappe de loin ce qu'il voit (un coup toutes les trois secondes ; la nuit, à la portée de sa lampe) ;
//  - 'tombe' : il approche jusqu'à un mètre et se laisse faire ; une bête qui le tient trois secondes au contact le fait tomber (une
//    proie, pour qui mange de la chair : cognition.js).
// L'arène est un morceau d'un paysage plus grand : une bête qui en sort par un bord ouvert, à plus de deux mètres de lui, lui échappe ;
// il s'arrête là.
// Il ne tire aucun hasard : l'arène d'une bête qui le rencontre est celle qu'elle aurait eue sans lui, jusqu'à ce qu'elle fasse
// autrement. Il ne monte pas aux parois et n'entre pas dans l'eau profonde.
const JOUEUR = { masse: 70, r: 0.3, vmax: 1.4, F: 1400, portee: 0.5, arret: 1, appats: 3, feu: { r: 0.15, devant: 1 }, tir: { periode: 3, lampe: 6 }, tombe: 3,
  facons: ['frappe', 'tir', 'feu', 'nourrit', 'tombe', 'approche'] };   // (les façons de faire que le monde lui donne : monde.js, le lot J)
function ajouterJoueur(ar, f, J, L) {
  let x = f.x < LARGEUR / 2 ? LARGEUR - 0.5 : 0.5;
  // (le lot N, J.sec) il ne se tient pas dans l'eau : il part du bord de l'eau, s'il en reste deux mètres jusqu'à la bête (et ce qu'il pose
  // est sur la terre, devant lui)
  if (J.sec && ar.eau > 0 && x < ar.eau && f.x - (ar.eau + 0.3) >= 2) x = ar.eau + 0.3;
  const m = { role: 'joueur', joueur: { ...J }, desc: { masse: JOUEUR.masse, r: JOUEUR.r }, actif: true, attente: 0, coupPret: 0,
    corps: { x, y: 0, vx: 0, vy: 0, m: JOUEUR.masse, r: JOUEUR.r, F: JOUEUR.F, A: 0, vmax: JOUEUR.vmax, peutCreuser: false, enfoui: false, surParoi: false, porteurs: 2 } };
  ar.mandataires.push(m);
  if (J.fait === 'nourrit') for (let i = 0; i < JOUEUR.appats; i++) {
    const ax = borner(x + (x > LARGEUR / 2 ? -1 : 1) * (0.5 + 0.25 * i), 0.1, LARGEUR - 0.1);
    ar.items.push({ type: 'appat', ou: 'sol', r: 0.02, x: ax, y: 0, actif: true, attente: 0 });
  }
  // le feu : un objet qu'on ne peut pas porter (sa masse : celle d'un foyer de pierres et de bois), posé devant le joueur
  if (J.fait === 'feu') ar.objets.push({ type: 'feu', ou: 'sol', r: JOUEUR.feu.r, m: 50, x: borner(x + (x > LARGEUR / 2 ? -1 : 1) * JOUEUR.feu.devant, 0.2, LARGEUR - 0.2), y: 0, actif: true, attente: 0, tenu: false, vx: 0, vy: 0, brule: 0 });
  return m;
}
function pasJoueur(ar, m, f, L, dt) {
  if (!m.actif) return;   // (un joueur tombé ne se relève pas dans l'expérience)
  const c = m.corps, J = m.joueur, dx = f.x - c.x, eau = ar.milieu === 'eau' || (ar.eau > 0 && c.x + Math.sign(dx) * 0.3 < ar.eau);
  // l'arène est un morceau d'un paysage plus grand : une bête qui en sort par un bord ouvert (sans paroi), loin de lui, il la perd
  if (!m.perdu && !f.enfoui && Math.abs(dx) > 2 && (f.x < 0.25 || (!ar.paroi && f.x > LARGEUR - 0.25))) m.perdu = true;
  if (m.perdu) { P.pasCorps(c, { fx: 0, fy: 0, accroche: false, creuser: false }, ar, L, dt); return; }
  let fx = 0;
  if ((J.fait === 'frappe' || J.fait === 'approche' || J.fait === 'tombe') && !eau) { const d = Math.abs(dx); if (d > (J.fait === 'frappe' ? 0.1 : JOUEUR.arret)) fx = Math.sign(dx); }
  P.pasCorps(c, { fx, fy: 0, accroche: false, creuser: false }, ar, L, dt);
}

// ce qu'il faut pour casser une coque, là où elle est posée (un sol mou absorbe le choc, l'eau davantage)
const seuilCoque = (ar, L, x) => L.coque * (1 + 0.5 * (ar.eau > 0 && x < ar.eau ? L.matieres.eau.mollesse : ar.cond.sol.mollesse));
function casser(ar, n, par) {
  n.actif = false; n.attente = NOIX.repousse; ar.casses[par]++;
  ar.items.push({ type: 'amande', ou: 'sol', r: AMANDE.r, x: n.x, y: 0, actif: true, attente: 0 });
}
// LES OBJETS : ce qui n'est pas tenu tombe ; un choc assez fort casse une noix. `f` : la bête (elle peut atterrir sur une noix)
function pasObjets(ar, f, L, R, dt) {
  for (const o of ar.objets) {
    if (!o.actif) { o.attente -= dt; if (o.attente <= 0) { o.actif = true; o.vx = o.vy = 0; placer(ar, o, R); } continue; }
    if (o.tenu || (o.y <= 1e-6 && o.vy <= 0)) continue;
    o.vy -= L.gravite * dt; o.vx *= 1 - 0.1 * dt;
    o.x = borner(o.x + o.vx * dt, o.r, LARGEUR - o.r); o.y += o.vy * dt;
    if (o.y > 0) continue;
    const E = 0.5 * o.m * o.vy * o.vy, seuil = seuilCoque(ar, L, o.x);
    o.y = 0; o.vx = o.vy = 0;
    if (o.type === 'noix' && E > seuil) casser(ar, o, 'chute');
    else if (o.type === 'pierre' && E > seuil) {
      for (const n of ar.objets) if (n.type === 'noix' && n.actif && !n.tenu && n.y <= 1e-6 && Math.abs(n.x - o.x) < o.r + n.r + 0.01) { casser(ar, n, 'pierre'); break; }
    }
  }
  // une bête qui atterrit sur une noix : son poids et sa vitesse
  if (f.atterrissage > 0 && !f.enfoui) {
    const E = 0.5 * f.m * f.atterrissage * f.atterrissage;
    for (const n of ar.objets) if (n.type === 'noix' && n.actif && !n.tenu && n.y <= 1e-6 && Math.abs(n.x - f.x) < f.r + n.r && E > seuilCoque(ar, L, n.x)) casser(ar, n, 'corps');
  }
}

const API = { LARGEUR, HAUTEUR, PROFILS, INSECTE, PLANTE, NOIX, AMANDE, JOUEUR, mangeable, creerArene, ajouterJoueur, pasMonde, pasObjets, placer, seuilCoque };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else racine.V2Arene = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
