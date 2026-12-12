// Orvane V2, prototype — LES ÉTALONS (etalons.js)
// Chaque couche a les siens, et ils accompagnent chaque changement du moteur :
//   node v2/etalons.js              les étalons de chaque couche (une à deux minutes)
//   node v2/etalons.js --integre    et l'étalon intégré : un petit univers, trois graines, avec et sans cognition
//                                         (« complet », « sans apprentissage », « cerveaux figés », « sans évolution »), même départ
//   [--cycles 400] [--graines 1,2,3]       pour l'étalon intégré
// Sortie : 0 si tout tient, 1 sinon.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./commun.js'), P = require('./physique.js'), B = require('./biologie.js'), A = require('./arene.js');
const K = require('./cognition.js'), E = require('./ecologie.js'), X = require('./compilateur.js'), W = require('./monde.js'), T = require('./traducteur.js');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 && a[i + 1] != null ? a[i + 1] : d; };
let echecs = 0, total = 0;
const ok = (cond, quoi) => { total++; if (!cond) echecs++; console.log(`  ${cond ? '✓' : '✗'} ${quoi}`); };
const titre = t => console.log(`\n${t}`);
const L = P.lois();
// une bête écrite à la main pour un essai n'apprend pas (sinon ce qu'elle apprend brouillerait ce qu'on éprouve)
const inne = G => ({ ...B.copie(G), apprentissage: 0, exploration: 0, imitation: 0 });
// les lois d'avant le lot M (ses ablations) : la chaleur qui passe entre zones sur la température elle-même, la neige qui couvre
// aussi les forêts, la toundra lue sur l'année, l'air des côtes qui n'entre que sous le vent, la mer sans état
const LOIS_AVANT_M = { chaleur: 'brute', toundra: 'annee', brassage_cotes: false, neige: 'partout', mer: 'bord', corps_eau: false };

titre('1. La physique : les lois et la mécanique (la petite échelle)');
{
  const cond = h => P.conditionsTypes(L, h), arene = (h, o = {}) => ({ largeur: 8, hauteur: 5, paroi: !!o.paroi, eau: o.eau || 0, cond: o.cond || cond(h) });
  ok(Object.isFrozen(L) && Object.isFrozen(L.matieres.roche), 'les lois d\'un monde sont gelées : rien ne peut les changer une fois le monde né');
  // une chute libre : le temps et l'énergie au sol
  const c = { x: 1, y: 2, vx: 0, vy: 0, m: 1, r: 0.1, F: 0, A: 0, vmax: 1 }, ar = arene('plaine');
  let t = 0, vimpact = 0; const dt = 0.0005;
  while (c.y > 0 && t < 5) { const vy = c.vy; P.pasCorps(c, { fx: 0, fy: 0 }, ar, L, dt); t += dt; if (c.y <= 0) vimpact = vy; }
  const tTheo = Math.sqrt(2 * 2 / L.gravite);
  ok(Math.abs(t - tTheo) / tTheo < 0.01, `une chute de 2 m dure ${t.toFixed(3)} s (la loi : ${tTheo.toFixed(3)} s)`);
  ok(Math.abs(0.5 * vimpact * vimpact - L.gravite * 2) / (L.gravite * 2) < 0.01, `l'énergie se conserve dans la chute : ½v² = ${(0.5 * vimpact * vimpact).toFixed(2)} J/kg, gh = ${(L.gravite * 2).toFixed(2)} J/kg`);
  // l'arrivée au sol : un sol dur blesse et renvoie, un sol mou amortit, l'eau accueille
  const tomber = (h, o) => { const b = { x: 1, y: 2, vx: 0, vy: 0, m: 1, r: 0.05, F: 0, A: 0, vmax: 1 }, ar2 = arene(h, o); let choc = 0, rebond = 0;
    for (let i = 0; i < 400 && !choc && !rebond; i++) { const avant = b.y; P.pasCorps(b, { fx: 0, fy: 0 }, ar2, L, 0.005); choc = Math.max(choc, b.choc); if (avant > 0 && b.y === 0 && b.vy > 0) rebond = b.vy; if (avant > 0 && b.y === 0) break; } return { choc, rebond }; };
  const roc = tomber('falaise'), vase = tomber('marais');
  ok(roc.choc > 0 && vase.choc === 0, `tomber de 2 m sur la roche blesse (${roc.choc.toFixed(1)} J), dans la vase non : un sol mou amortit`);
  ok(roc.rebond > 0, `la roche renvoie un peu (rebond à ${roc.rebond.toFixed(2)} m/s ; élasticité ${cond('falaise').sol.elasticite})`);
  // la paroi : une roche sèche tient, une roche de grotte mouillée moins ; l'accroche doit valoir le poids
  const tenir = (h, A0) => { const b = { x: 8 - 0.05, y: 2, vx: 0, vy: 0, m: 0.05, r: 0.05, F: 5, A: A0, vmax: 1 }, ar2 = arene(h, { paroi: true }); for (let i = 0; i < 50; i++) P.pasCorps(b, { fx: 0, fy: 0, accroche: true }, ar2, L, 0.1); return b.y; };
  const poids = 0.05 * L.gravite;
  ok(Math.abs(tenir('falaise', 1.3 * poids) - 2) < 0.02 && tenir('grotte', 1.3 * poids) < 0.5,
    `une accroche de 1,3 fois le poids tient sur la roche sèche d'une falaise (adhérence ${cond('falaise').paroi.adherence}), glisse sur la roche mouillée d'une grotte (${cond('grotte').paroi.adherence})`);
  const b30 = { x: 8 - 0.05, y: 2, vx: 0, vy: 0, m: 0.05, r: 0.05, F: 5, A: 1, vmax: 1 }, lourde = P.lois({ gravite: 30 }), ar30 = arene('falaise', { paroi: true });
  for (let i = 0; i < 50; i++) P.pasCorps(b30, { fx: 0, fy: 0, accroche: true }, ar30, lourde, 0.1);
  ok(tenir('falaise', 1) > 1.9 && b30.y < 0.5, 'les deux échelles ont les mêmes lois : sous une gravité de 30, la même accroche ne tient plus');
  // creuser : un sol tendre, pas la roche
  const creuser = h => { const b = { x: 2, y: 0, vx: 0, vy: 0, m: 0.05, r: 0.03, F: 5, A: 0, vmax: 1, peutCreuser: true }; P.pasCorps(b, { fx: 0, fy: 0, creuser: true }, arene(h, { cond: { ...cond(h), sol: { ...cond(h).sol, durete: h === 'falaise' ? 1 : 0.3 } } }), L, 0.1); return b.enfoui; };
  ok(creuser('plaine') && !creuser('falaise'), 'on creuse un sol tendre, pas la roche');
  // l'eau : on y nage moins vite qu'on ne marche, et le courant emporte
  const avancer = (o) => { const b = { x: 1, y: 0, vx: 0, vy: 0, m: 0.05, r: 0.03, F: 5, A: 0, vmax: 1 }, ar2 = arene('marais', o); for (let i = 0; i < 20; i++) P.pasCorps(b, { fx: 1, fy: 0 }, ar2, L, 0.1); return b.x - 1; };
  const sec = avancer({ eau: 0 }), nage = avancer({ eau: 3 });
  ok(nage < 0.5 * sec, `nager est lent : ${nage.toFixed(2)} m en 2 s, contre ${sec.toFixed(2)} m à pied`);
  const derive = o => { const b = { x: 2, y: 0, vx: 0, vy: 0, m: 0.05, r: 0.03, F: 5, A: 0, vmax: 1 }; for (let i = 0; i < 20; i++) P.pasCorps(b, { fx: 0, fy: 0 }, arene('marais', o), L, 0.1); return b.x - 2; };
  ok(derive({ eau: 3, cond: { ...cond('marais'), eau: { profondeur: 0.5, courant: 0.8, echo: 0.6 } } }) < -0.05 && Math.abs(derive({ eau: 0 })) < 1e-9, 'le courant emporte qui nage ; sur la rive, rien ne bouge');
  // le son et la lumière
  const cp = cond('plaine'), cf = cond('foret'), chaud = { ...cp, temperature: 35 }, venteux = { ...cp, vent: 8 };
  ok(P.entendu(L, 1, 1, 0.5, 1, 'air', cp) > P.entendu(L, 1, 1, 0.5, 3, 'air', cp) && P.entendu(L, 1, 1, 0.9, 3, 'air', cp) < P.entendu(L, 1, 1, 0.1, 3, 'air', cp)
    && P.entendu(L, 1, 1, 0.5, 3, 'eau', cp) > P.entendu(L, 1, 1, 0.5, 3, 'air', cp), 'le son s\'atténue avec la distance, davantage s\'il est aigu, moins à la surface de l\'eau');
  ok(P.entendu(L, 1, 1, 0.5, 4, 'air', venteux, 4) > P.entendu(L, 1, 1, 0.5, 4, 'air', venteux, -4) && P.bruitDeFond(L, 1, venteux, false) > P.bruitDeFond(L, 1, cp, false),
    'le vent porte le son sous le vent, le freine contre lui, et son bruit couvre les sons faibles');
  ok(P.vu(L, 1, 1, 0.1, 3, cf) < P.vu(L, 1, 1, 0.1, 3, { ...cf, couvert: 0 }) && P.entendu(L, 1, 1, 0.5, 3, 'air', cf) < P.entendu(L, 1, 1, 0.5, 3, 'air', { ...cf, couvert: 0 }),
    'le feuillage cache ce qui est loin et étouffe les sons');
  const dm = P.distanceMasquee(L, 15);
  ok(P.echo(L, 1, 1, 0.5, 0.1, dm * 0.9, 'air', cp) === 0 && P.echo(L, 1, 1, 0.5, 0.1, dm * 1.1, 'air', cp) > 0 && P.distanceMasquee(L, 35) > dm,
    `un écho qui revient avant la fin du cri est couvert (à moins de ${(dm * 100).toFixed(1)} cm à 15 °C ; plus loin quand il fait chaud : le son va plus vite)`);
  ok(Math.abs(P.echo(L, 1, 1, 0.5, 0.2, 1, 'air', cp) / P.echo(L, 1, 1, 0.5, 0.1, 1, 'air', cp) - 4) < 1e-9 && P.echoSurface(L, 1, 1, 0.5, 1, 0.9, cp) > P.echoSurface(L, 1, 1, 0.5, 1, 0.15, cp),
    'l\'écho croît comme la section du corps qui le renvoie ; une roche renvoie plus qu\'une vase');
  // le corps et la chaleur
  ok(P.coutThermique(L, 0.01, 0.3, 0) > P.coutThermique(L, 10, 0.3, 0) && P.coutThermique(L, 0.01, 0.9, 0) < P.coutThermique(L, 0.01, 0, 0) && P.coutThermique(L, 1, 0.5, 22) === 0,
    `le froid coûte plus aux petits (à 0 °C : ${(P.coutThermique(L, 0.01, 0.3, 0) * 100).toFixed(0)} % du métabolisme à 10 g, ${(P.coutThermique(L, 10, 0.3, 0) * 100).toFixed(0)} % à 10 kg), moins aux isolés, rien au confort`);
}

titre('1 bis. La physique : la carte (la grande échelle)');
{
  // (ces étalons éprouvent les lois de la carte sur la petite carte d'avant le lot G, 8 × 5 zones : leur géométrie y est écrite ; le
  // continent du lot G a les siens, plus bas)
  const L = P.lois({ carte: 'petite', habitats: 'cinq' });
  // un système fermé : l'énergie (chaleur latente comprise), l'eau et la matière se conservent, la chaleur diffuse
  const ferme = P.creerCarte(L, 7), s0 = P.stocks(L, ferme), varT = cc => { const m = cc.zones.reduce((s, z) => s + z.T, 0) / cc.zones.length; return cc.zones.reduce((s, z) => s + (z.T - m) ** 2, 0); };
  const v0 = varT(ferme);
  for (let i = 0; i < 120; i++) P.pasCarte(ferme, L, null, { ferme: true });
  const s1 = P.stocks(L, ferme);
  ok(Math.abs(s1.energie - s0.energie) / Math.abs(s0.energie) < 1e-9 && Math.abs(s1.eau - s0.eau) / s0.eau < 1e-9 && Math.abs(s1.matiere - s0.matiere) / s0.matiere < 1e-9,
    `une carte fermée garde son énergie (chaleur latente de la vapeur et de la neige comprise), son eau et sa matière, au milliardième, dix ans durant`);
  ok(varT(ferme) < 0.2 * v0, `la chaleur y diffuse : l'écart entre zones fond (variance ${v0.toFixed(1)} → ${varT(ferme).toFixed(2)})`);
  // un monde ouvert : chaque cycle, ce qui entre moins ce qui sort est ce qui change
  let pire = 0; const cartes = [1, 2, 3].map(g => P.creerCarte(L, g));
  for (const cc of cartes) for (let i = 0; i < 120; i++) { P.pasCarte(cc, L); pire = Math.max(pire, Math.abs(cc.bilans.ecart.energie), Math.abs(cc.bilans.ecart.eau), Math.abs(cc.bilans.ecart.matiere)); }
  ok(pire < 1e-9, `trois cartes ouvertes, dix ans : les bilans d'énergie, d'eau et de matière se referment à chaque cycle (pire écart ${pire.toExponential(1)})`);
  // un climat plausible, sans vie
  const zs = cartes.flatMap(cc => cc.zones), Tan = zs.map(z => z.annuel.T), Pan = zs.map(z => z.annuel.pluie * 12);
  ok(zs.every(z => [z.T, z.enthalpie, z.eauSol, z.surface, z.neige, z.humidite, z.cavites].every(Number.isFinite) && z.eauSol >= 0 && z.surface >= 0 && z.neige >= 0 && z.humidite >= 0)
    && Math.min(...Tan) > -10 && Math.max(...Tan) < 25 && Math.min(...Pan) > 20 && Math.max(...Pan) < 2500,
    `la physique tourne sans vie : des moyennes annuelles de ${Math.min(...Tan).toFixed(0)} à ${Math.max(...Tan).toFixed(0)} °C, de ${Math.min(...Pan).toFixed(0)} à ${Math.max(...Pan).toFixed(0)} mm de pluie par an`);
  // l'équilibre radiatif : sans transport ni saisons, chaque zone rejoint (Q(1−α) − A)/B, moins le gradient d'altitude
  const Ls = P.lois({ carte: 'petite', diffusion: 0, transport_chaleur: 0, echange_ocean: 0, transport_planete: 0, obliquite: 0, evaporation: 0, convection: 0, q_ref: 1e-6, vent_thermique: 0 });
  const iso = P.creerCarte(Ls, 4); for (let i = 0; i < 240; i++) P.pasCarte(iso, Ls);
  const ecartsEq = iso.zones.map(z => { const Te = (z.insolation * (1 - Ls.albedo_nuages - Ls.part_surface * z.albedo) - Ls.olr_a + Ls.effet_serre) / Ls.olr_b - Ls.gradient_altitude * z.altitude * Ls.altitude_m; return Math.abs(z.T - Te); });
  ok(Math.max(...ecartsEq) < 0.05, `sans transport, chaque zone rejoint l'équilibre radiatif de Budyko-Sellers, au vingtième de degré (écart max ${Math.max(...ecartsEq).toFixed(3)} °C)`);
  // les saisons
  const s = (lat, mois) => P.soleil(L, lat, mois);
  ok(s(55, 5.5).photoperiode > s(35, 5.5).photoperiode && s(55, 11.5).photoperiode < s(35, 11.5).photoperiode && s(45, 5.5).insolation > 2 * s(45, 11.5).insolation,
    `les saisons : au nord, des jours plus longs l'été (${s(55, 5.5).photoperiode.toFixed(1)} h), plus courts l'hiver (${s(55, 11.5).photoperiode.toFixed(1)} h) ; le soleil d'été vaut plus du double de celui d'hiver`);
  // le vent va du froid vers le chaud
  const v = P.creerCarte(P.lois({ carte: 'petite', vent_dominant: [0, 0] }), 5), chaude = v.zones[20];
  chaude.enthalpie += 15 * P.capaciteChaleur(L, chaude); chaude.T += 15; P.pasCarte(v, P.lois({ carte: 'petite', vent_dominant: [0, 0] }));
  const ouest = v.zones[chaude.voisins[1]], est = v.zones[chaude.voisins[0]];
  ok(ouest.vent[0] > 0 && est.vent[0] < 0, `le vent converge vers une zone plus chaude (dépression) : à l'ouest il souffle vers l'est (${ouest.vent[0].toFixed(1)} m/s), à l'est vers l'ouest (${est.vent[0].toFixed(1)})`);
  // l'ombre d'une montagne : une crête nord-sud, le vent d'ouest ; il pleut sur la crête et à l'ouest, moins à l'est
  const crete = P.creerCarte(L, 6);
  for (const z of crete.zones) { z.altitude = z.x === 3 ? 1.2 : 0.1; z.roche = z.matiere.roche = z.x === 3 ? 0.8 : 0.1; z.matiere.sol = 1 - z.matiere.roche; z.matiere.sable = 0; z.matiere.vase = 0; }
  for (let i = 0; i < 60; i++) P.pasCarte(crete, L);
  const pluie = x => crete.zones.filter(z => z.x === x).reduce((s2, z) => s2 + z.annuel.pluie, 0) * 12 / 5;
  ok(pluie(3) > pluie(5) && pluie(2) > pluie(5), `une crête sous un vent d'ouest : ${pluie(2).toFixed(0)} mm par an devant elle, ${pluie(3).toFixed(0)} dessus, ${pluie(5).toFixed(0)} derrière (l'ombre pluviométrique)`);
  // un barrage change les écoulements
  const libre = P.creerCarte(L, 2), barre = P.creerCarte(L, 2);
  for (let i = 0; i < 36; i++) { P.pasCarte(libre, L); P.pasCarte(barre, L); }
  const zb = libre.zones.reduce((m2, z) => z.debit > m2.debit ? z : m2); P.ouvrage(barre, zb.id, 1);
  let sortieL = 0, sortieB = 0;
  for (let i = 0; i < 24; i++) { P.pasCarte(libre, L); P.pasCarte(barre, L); sortieL += libre.bilans.flux.eau.rivieres; sortieB += barre.bilans.flux.eau.rivieres; }
  ok(barre.zones[zb.id].surface > 2 * libre.zones[zb.id].surface, `un barrage sur la rivière la plus forte : l'eau monte derrière lui (${Math.round(libre.zones[zb.id].surface)} → ${Math.round(barre.zones[zb.id].surface)} mm) ; ce qui quitte le continent passe de ${Math.round(sortieL)} à ${Math.round(sortieB)} mm en deux ans`);
  // la vie modifie la carte : le couvert, les galeries, la chaleur — et les bilans se referment encore
  const nue = P.creerCarte(L, 3), boisee = P.creerCarte(L, 3), Zn = nue.zones.length;
  const vivant = Array.from({ length: Zn }, () => ({ couvert: 0.9, creuse: 100, chaleur: 0.01 })), rien = Array.from({ length: Zn }, () => ({ couvert: 0.05, creuse: 0, chaleur: 0 }));
  let pireV = 0;
  for (let i = 0; i < 60; i++) { P.pasCarte(nue, L, rien); P.pasCarte(boisee, L, vivant); pireV = Math.max(pireV, Math.abs(boisee.bilans.ecart.energie), Math.abs(boisee.bilans.ecart.eau)); }
  const moy = (cc, f) => cc.zones.reduce((s2, z) => s2 + f(z), 0) / Zn;
  ok(moy(boisee, z => z.albedo) < moy(nue, z => z.albedo) && moy(boisee, z => z.cavites) > moy(nue, z => z.cavites) && boisee.bilans.flux.energie.vivant > 0 && pireV < 1e-9,
    `la vie modifie la carte : sous un couvert, l'albédo baisse (${moy(nue, z => z.albedo).toFixed(3)} → ${moy(boisee, z => z.albedo).toFixed(3)}), la température annuelle passe de ${moy(nue, z => z.annuel.T).toFixed(2)} à ${moy(boisee, z => z.annuel.T).toFixed(2)} °C ; les galeries ouvrent des cavités ; la chaleur des bêtes entre au bilan, qui se referme`);
  // les deux échelles : l'arène d'un habitat vit les conditions moyennes de ses zones
  const cc = cartes[0], h = cc.zones[0].habitat, cH = P.conditionsHabitat(cc, L, h), zh = cc.zones.filter(z => z.habitat === h);
  const Tm = zh.reduce((s2, z) => s2 + z.annuel.T, 0) / zh.length;
  const R = C.alea(1), ar = A.creerArene(h, L, R, { m: 0.04, r: 0.03 }, [], false, cH);
  ok(Math.abs(cH.temperature - Tm) < 0.01 && ar.cond === cH && Math.abs(ar.lumiere - cH.lumiere) < 1e-12,
    `l'arène de la ${h} vit les conditions de ses ${zh.length} zones : ${cH.temperature} °C en moyenne sur l'année, une lumière de ${cH.lumiere}, un sol ${cH.sol.humide > 0.5 ? 'mouillé' : 'sec'}`);
}

{
  // les saisons dans l'arène (une ablation) : en hiver, l'arène d'un habitat a plus froid que son année moyenne
  const M = W.creerMonde({ graine: 2 }); let k = 0;
  while ((M.carte.cycle - 1 + 120) % 12 !== 0 && k++ < 12) W.cycle(M);   // jusqu'à janvier
  const h = Object.keys(M.conditions)[0], an = P.conditionsHabitat(M.carte, L, h), hiver = P.conditionsHabitat(M.carte, L, h, { saison: true });
  ok(hiver.temperature < an.temperature - 3, `l'arène peut vivre la saison (une ablation) : en janvier, ${h} à ${hiver.temperature.toFixed(1)} °C contre ${an.temperature.toFixed(1)} °C en moyenne sur l'année`);
}

titre('1 ter. Le continent (le lot G) : la mer, les chaînes, le climat des latitudes, les habitats, les barrières');
{
  const L = P.lois();
  // la carte : environ 200 zones de terre, la mer autour, au moins deux terres que rien ne relie ; les bilans se referment encore
  const cartes = [1, 2, 3].map(g => P.creerCarte(L, g));
  let pire = 0; for (const cc of cartes) for (let i = 0; i < 120; i++) { P.pasCarte(cc, L); pire = Math.max(pire, Math.abs(cc.bilans.ecart.energie), Math.abs(cc.bilans.ecart.eau), Math.abs(cc.bilans.ecart.matiere)); }
  const morceaux = cc => { const vu = new Set(); let n = 0; for (const z of cc.zones) { if (vu.has(z.id)) continue; n++; const pile = [z.id]; vu.add(z.id); while (pile.length) { const k = pile.pop(); for (const w of cc.zones[k].voisins) if (w >= 0 && !vu.has(w)) { vu.add(w); pile.push(w); } } } return n; };
  const bord = cc => { let n = 0, m = 0; for (let x = 0; x < cc.larg; x++) for (const y of [0, cc.haut - 1]) { n++; if (cc.mer.some(([a, b]) => a === x && b === y)) m++; } return m / n; };
  ok(cartes.every(cc => cc.zones.length >= 180 && cc.zones.length <= 220 && cc.mer.length > 0 && morceaux(cc) >= 2 && bord(cc) > 0.8) && pire < 1e-9,
    `trois continents : ${cartes.map(cc => cc.zones.length).join(', ')} zones de terre, la mer autour (${cartes.map(cc => Math.round(100 * bord(cc)) + ' %').join(', ')} des bords nord et sud), ${cartes.map(morceaux).join(', ')} terres que rien ne relie ; dix ans, les bilans se referment (pire écart ${pire.toExponential(1)})`);
  // (le lot H, H0) une chaîne d'une côte à l'autre : la terre se partage en régions que seuls ses cols relient (entre 5 et 20 % des
  // bêtes y passent) ; une île d'au moins quatre zones ; et l'ablation refait la carte du lot G, au bit près
  {
    const regions = (cc, min) => { const Z = cc.zones, vu = new Int32Array(Z.length).fill(-1), t = []; for (const z of Z) { if (vu[z.id] >= 0) continue; const pile = [z.id]; vu[z.id] = t.length; let n = 0; while (pile.length) { const k = pile.pop(); n++; for (const w of Z[k].voisins) if (w >= 0 && vu[w] < 0 && E.passage(L, Z[k], Z[w]) >= min) { vu[w] = vu[z.id]; pile.push(w); } } t.push(n); } return t.sort((a, b) => b - a); };
    const parG = [1, 2, 3, 4, 5].map(g => { const cc = P.creerCarte(L, g), r20 = regions(cc, 0.2), r5 = regions(cc, 0.05); return { g, grandes: r20.filter(n => n >= 20).length, ile: r20.some(n => n >= 4 && n < 20) || r5.filter(n => n >= 4).length >= 2, d5: r5.filter(n => n >= 20).length, r20 }; });
    const empreinteCarte = cc => require('crypto').createHash('sha1').update(JSON.stringify(cc.zones.map(z => [z.x, z.y, z.altitude, z.roche]))).digest('hex').slice(0, 12);
    const courtes = empreinteCarte(P.creerCarte(P.lois({ chaines: 'courtes' }), 1));
    ok(parG.filter(x => x.grandes >= 2).length >= 4 && parG.every(x => x.d5 === 1 && x.ile) && courtes === '2faa312df074',
      `une chaîne d'une côte à l'autre : dans ${parG.filter(x => x.grandes >= 2).length} graines sur 5, elle partage la terre en régions d'au moins 20 zones que seuls ses cols relient (${parG.map(x => x.r20.filter(n => n >= 4).join('/')).join(' · ')} zones, sous 20 % de passage ; toutes reliées à 5 %) ; une île d'au moins quatre zones ; les chaînes courtes refont la carte du lot G, au bit près (${courtes})`);
  }
  // les vents des latitudes, la mer qui suit la latitude
  const vd = lat => P.ventDominant(L, lat)[0], mer = lat => Array.from({ length: 12 }, (_, m) => P.oceanT(L, m, lat)).reduce((a, b) => a + b, 0) / 12;
  ok(vd(15) < 0 && vd(45) > 0 && vd(70) < 0 && P.ventDominant(P.lois({ carte: 'petite' }), 15)[0] > 0,
    `les vents des latitudes : les alizés de l'est par 15° (${vd(15).toFixed(1)} m/s), l'ouest par 45° (${vd(45).toFixed(1)}), l'est polaire par 70° (${vd(70).toFixed(1)}) ; la petite carte garde son vent d'ouest`);
  ok(mer(15) > mer(45) && mer(45) > mer(70) && Math.abs(mer(45) - 14) < 1.5 && Math.abs(P.oceanT(P.lois({ carte: 'petite' }), 3, 70) - P.oceanT(P.lois({ carte: 'petite' }), 3, 15)) < 1e-12,
    `la mer suit la latitude, comme celles de la Terre : ${mer(15).toFixed(1)} °C par 15°, ${mer(45).toFixed(1)} par 45°, ${mer(70).toFixed(1)} par 70° (sur la petite carte, la même partout)`);
  // le climat : sans bêtes, plausible ; le sud chaud, le nord froid ; les déserts sous les tropiques (la subsidence de Hadley)
  const Cl = require('./climat.js'), sim = [1, 2].map(g => Cl.simuler(L, g, 20)), Bd = Cl.bandes(sim, L).filter(b => b.n);
  const zs = sim.flatMap(cc => cc.zones), Tan = zs.map(z => z.annuel.T), Pan = zs.map(z => z.annuel.pluie * 12);
  const bT = lat => Bd.find(b => b.lat === lat), desert = bT(27.5).P < bT(17.5).P && bT(27.5).P < bT(42.5).P;
  ok(Math.min(...Tan) > -30 && Math.max(...Tan) < 35 && Math.min(...Pan) > 0 && Math.max(...Pan) < 4000 && bT(17.5).T > bT(42.5).T && bT(42.5).T > bT(62.5).T && desert,
    `le climat sans bêtes : de ${Math.min(...Tan).toFixed(0)} à ${Math.max(...Tan).toFixed(0)} °C, de ${Math.min(...Pan).toFixed(0)} à ${Math.max(...Pan).toFixed(0)} mm ; ${bT(17.5).T.toFixed(0)} °C par 17,5°, ${bT(42.5).T.toFixed(0)} par 42,5°, ${bT(62.5).T.toFixed(0)} par 62,5° ; la pluie est au plus bas vers 27,5° (${Math.round(bT(27.5).P)} mm, contre ${Math.round(bT(17.5).P)} au sud et ${Math.round(bT(42.5).P)} au nord : les déserts de Hadley)`);
  // (le lot M) les montagnes : on y perd, par kilomètre de montée, entre ce que perd l'air humide qui monte (5 °C) et l'air sec
  // (9,8 °C) ; la règle d'avant (la chaleur qui passait entre zones sur la température elle-même) n'en perdait que 1 à 2
  const gradient = cartes => { const g = []; for (const cc of cartes) for (const z of cc.zones) { const alt = z.altitude * L.altitude_m; if (alt < 2000) continue;
    const bas = cc.zones.filter(w => Math.abs(w.latitude - z.latitude) < 2.6 && w.altitude * L.altitude_m < 500); if (!bas.length) continue;
    const Tb = bas.reduce((t, w) => t + w.annuel.T, 0) / bas.length, ab = bas.reduce((t, w) => t + w.altitude * L.altitude_m, 0) / bas.length;
    g.push((Tb - z.annuel.T) / ((alt - ab) / 1000)); } g.sort((x, y) => x - y); return g.length ? g[g.length >> 1] : null; };
  const gM = gradient(sim), gAvant = gradient([Cl.simuler(P.lois(LOIS_AVANT_M), 1, 20)]);
  ok(gM >= 5 && gM <= 9.8 && gAvant < 3,
    `les montagnes : on y perd ${gM.toFixed(1)} °C par kilomètre de montée (entre l'air humide qui monte, 5, et l'air sec, 9,8) ; la règle d'avant n'en perdait que ${gAvant.toFixed(1)}`);
  // (le lot M, M1) la mer : chaque case de mer est une zone de mer, avec sa profondeur, sa température et sa glace ; ses habitats se
  // lisent sur elle ; chaque côte sait quelle mer la borde
  const mers = sim[0].mers || [], hm = {}; for (const m of mers) hm[m.habitat] = (hm[m.habitat] || 0) + 1;
  const cotesOk = sim[0].zones.every(z => z.cotes.every(k => z.mers[k] < 0 || mers[z.mers[k]].terres[k ^ 1] === z.id));
  const tropiques = mers.filter(m => m.latitude < 25), nord = mers.filter(m => m.latitude > 62);
  ok(mers.length === sim[0].mer.length && cotesOk && hm.recif > 0 && hm['mer-froide'] > 0 && hm.plateau > 0 && tropiques.every(m => m.annuel.T > 20) && nord.every(m => m.annuel.T < 8),
    `la mer : ${mers.length} zones de mer (${Object.entries(hm).map(([k, n]) => `${k} ${n}`).join(', ')}) ; chaque côte sait sa mer ; plus de 20 °C sous les tropiques, moins de 8 au nord de 62°`);
  // la banquise : la mer gèle sous −1,8 °C ; la glace isole (la chaleur de la mer ne passe plus qu'à travers elle) ; jamais au sud
  {
    const m = { glace: 0, T: L.mer_gel, profondeur: 120, latitude: 70, flux: 0 };
    for (let k = 0; k < 4; k++) { m.flux = -150 * L.cycle_s / 4; P.pasMers(L, [m], 0, L.cycle_s / 4); }
    const isole = P.echangeMer(L, { glace: 1 }), libre = P.echangeMer(L, { glace: 0 });
    ok(m.glace > 0.1 && m.T === L.mer_gel && isole < 0.35 * libre && mers.filter(z => z.latitude < 50).every(z => z.annuel.glace === 0) && nord.some(z => z.annuel.glace > 0),
      `la banquise : une mer de 70°, déjà au gel, qui perd 150 W/m² un mois d'hiver, fait ${(100 * m.glace).toFixed(0)} cm de glace ; un mètre de glace ne laisse passer que ${isole.toFixed(1)} W/m²/K (${libre.toFixed(1)} sans) ; aucune glace au sud de 50°, de la glace au nord de 62°`);
  }
  // l'Arctique : avec sa mer, ses côtes gèlent l'hiver ; sans elle (la mer d'avant, à la température de sa latitude), il reste doux
  {
    const bord = Cl.bandes([Cl.simuler(P.lois({ mer: 'bord' }), 1, 20)], L).find(b => b.lat === 67.5), avec = Cl.bandes([sim[0]], L).find(b => b.lat === 67.5);
    ok(avec.T < bord.T - 1.5 && Math.abs(avec.Tplaines - (-8)) < Math.abs(bord.Tplaines - (-8)),
      `l'Arctique : par 67,5°, ${avec.T.toFixed(1)} °C avec la mer et sa banquise (les plaines ${avec.Tplaines.toFixed(1)}), ${bord.T.toFixed(1)} avec la mer d'avant (${bord.Tplaines.toFixed(1)}) ; la Terre : −8`);
  }
  // la règle des habitats : des zones faites à la main
  const zh = (o = {}) => ({ habitat: null, cavites: 0, pente: 0, roche: 0.1, couvert: 0.1, altitude: 0.2, cotes: [], matiere: { roche: 0.1, sol: 0.9, sable: 0, vase: 0 }, ...o, annuel: { T: 10, pluie: 50, neige: 0, surface: 0, ...(o.annuel || {}) } });
  const cas = [['glacier', zh({ annuel: { T: -14, pluie: 30, neige: 400 } })], ['jungle', zh({ couvert: 0.9, annuel: { T: 26, pluie: 200 } })], ['taiga', zh({ couvert: 0.8, annuel: { T: -2, pluie: 40 } })],
    ['toundra', zh({ annuel: { T: -4, pluie: 25, ete: 7 } })], ['desert', zh({ annuel: { T: 22, pluie: 10 } })], ['desert-froid', zh({ annuel: { T: 4, pluie: 12 } })], ['sommets', zh({ altitude: 2.0 })],
    ['montagne', zh({ altitude: 1.2 })], ['marais', zh({ annuel: { T: 10, pluie: 80, surface: 150 } })], ['mangrove', zh({ cotes: [0], annuel: { T: 24, pluie: 150, surface: 150 } })],
    ['savane', zh({ annuel: { T: 24, pluie: 70 } })], ['steppe', zh({ annuel: { T: 10, pluie: 30 } })], ['maquis', zh({ annuel: { T: 16, pluie: 55 } })], ['lande', zh({ annuel: { T: 8, pluie: 110 } })],
    ['prairie', zh({ annuel: { T: 10, pluie: 60 } })], ['grotte', zh({ cavites: 0.6 })], ['falaise', zh({ pente: 0.7, roche: 0.6 })], ['cote', zh({ cotes: [1], altitude: 0.1, matiere: { roche: 0.1, sol: 0.7, sable: 0.2, vase: 0 } })]];
  const faux = cas.filter(([h, z]) => P.habitat(z, L) !== h).map(([h, z]) => `${h} → ${P.habitat(z, L)}`);
  ok(!faux.length && P.habitat(zh({ couvert: 0.8 }), P.lois({ habitats: 'cinq' })) === 'foret' && P.habitat(zh(), P.lois({ habitats: 'cinq' })) === 'plaine',
    `la règle des habitats lit le climat, le relief et l'eau : ${cas.length} zones faites à la main, chacune dans son habitat${faux.length ? ' ; FAUX : ' + faux.join(', ') : ''} ; la règle d'avant (« cinq ») est intacte`);
  const hab = {}; for (const cc of sim) for (const z of cc.zones) hab[z.habitat] = (hab[z.habitat] || 0) + 1;
  ok(Object.keys(hab).length >= 10, `sans bêtes, deux continents en vingt ans : ${Object.keys(hab).length} habitats (${Object.entries(hab).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', ')})`);
  // le couvert d'arbres que permet le climat : la même pluie fait une forêt au froid, une savane au chaud
  const froid = { p: new Array(12).fill(30), t: [-15, -12, -6, 0, 7, 13, 16, 14, 8, 1, -7, -13] }, chaud = { p: new Array(12).fill(30), t: new Array(12).fill(26) };
  ok(E.potentielArbres(froid, { habitat: 'taiga' }, L) > 0.8 && E.potentielArbres(chaud, { habitat: 'savane' }, L) < 0.5 && Math.abs(E.potentielArbres(chaud, { habitat: 'x' }, P.lois({ carte: 'petite' })) - (360 - 101) / 549 * 1) < 1e-9,
    `l'indice d'aridité : 360 mm par an font une forêt au froid (${E.potentielArbres(froid, {}, L).toFixed(2)} de couvert possible), une savane arborée sous les tropiques (${E.potentielArbres(chaud, {}, L).toFixed(2)} ; une forêt en demande 0,55) ; la petite carte garde la règle des savanes`);
  // les barrières : une haute chaîne ne se passe qu'à ses cols, un grand fleuve coûte
  const zp = (alt, courant = 0) => ({ altitude: alt / L.altitude_m, annuel: { courant } });
  ok(E.passage(L, zp(800), zp(1000)) === 1 && Math.abs(E.passage(L, zp(800), zp(2400)) - Math.exp(-1200 / 700)) < 1e-12 && E.passage(L, zp(300), zp(300, 1.5)) === 0.5,
    `les barrières : sous 1 200 m, tout passe ; une crête à 2 400 m n'en laisse passer que ${Math.round(100 * E.passage(L, zp(800), zp(2400)))} % ; un fleuve de 1,5 m/s, la moitié`);
}

{
  // la petite carte, la règle des cinq habitats, sans barrières : le monde d'avant le lot G, au bit près (son empreinte, au cycle 30,
  // calculée par le code d'avant le lot G)
  const avant = E.REGLES.barrieres, avantF = E.REGLES.flore; E.REGLES.barrieres = false; E.REGLES.flore = 'production';
  try {
    const M = W.creerMonde({ graine: 1, lois: { carte: 'petite', habitats: 'cinq' } });
    for (let i = 0; i < 30; i++) W.cycle(M);
    ok(W.empreinteMonde(M) === 'ea99648455c11b6c', `les ablations du lot G refont le monde d'avant : la petite carte, cinq habitats, sans barrières, au cycle 30, la même empreinte que le code d'avant (${W.empreinteMonde(M)})`);
  } finally { E.REGLES.barrieres = avant; E.REGLES.flore = avantF; }
}

{
  // reprendre un monde : gardé au cycle 6, repris, il finit au cycle 14 (l'année a tourné) comme celui qui n'a pas été interrompu
  const Rp = require('./reprise.js');
  const M = W.creerMonde({ graine: 4 });
  for (let i = 0; i < 6; i++) W.cycle(M);
  const garde = Rp.garder(M);
  for (let i = 0; i < 8; i++) W.cycle(M);
  const M2 = Rp.reprendre(garde);
  for (let i = 0; i < 8; i++) W.cycle(M2);
  const sansHorloge = X0 => { const Y = Rp.reprendre(Rp.garder(X0)); Y.compteur.ms = 0; for (const h of Y.historique) h.ms = 0; return Rp.garder(Y); };
  const a = sansHorloge(M), b = sansHorloge(M2);
  ok(a === b && W.empreinteMonde(M) === W.empreinteMonde(M2), `reprendre un monde : gardé au cycle 6 (${Math.round(garde.length / 1024)} Ko), repris, il est au cycle 14 le même monde, au bit près, que celui qui n'a pas été interrompu`);
}

{
  // les mortes élaguées (le lot G0) : le même monde, cycle après cycle, qu'avec des mortes qui gardent tout ; un état plus petit
  const Rp = require('./reprise.js');
  const M1 = W.creerMonde({ graine: 5, lois: { carte: 'petite' } }), M2 = W.creerMonde({ graine: 5, lois: { carte: 'petite' }, regles: { elaguer: false } });
  let pareil = true;
  for (let i = 0; i < 30; i++) { W.cycle(M1); W.cycle(M2); if (W.empreinteMonde(M1) !== W.empreinteMonde(M2)) pareil = false; }
  const sans = X => X.historique.map(h => ({ ...h, ms: 0 }));
  pareil = pareil && JSON.stringify(sans(M1)) === JSON.stringify(sans(M2)) && JSON.stringify(M1.journal) === JSON.stringify(M2.journal);
  const elaguees = M1.variantes.filter(v => v.morte && !v.genome).length, t1 = Rp.garder(M1).length, t2 = Rp.garder(M2).length;
  ok(pareil && elaguees > 0 && t1 < t2, `les mortes élaguées : ${elaguees} variantes mortes ne gardent que leur généalogie, et le monde est le même, cycle après cycle, sur 30 cycles (l'empreinte, l'historique, le journal) ; l'état gardé fait ${Math.round(t1 / 1024)} Ko au lieu de ${Math.round(t2 / 1024)}`);
}

{
  // la table de parité : un monde v1 fait à la main, et ce qu'elle en compte
  const Pa = require('./parite.js');
  const I = { cycle: { n: 9 }, biomes: [{ id: 'a', milieu: 'terrestre' }, { id: 'b', milieu: 'terrestre' }, { id: 'm', milieu: 'marin' }], parcelles: [{ id: 'a~1' }, { id: 'a~2' }, { id: 'b~1' }],
    taxons: [
      { id: 'x', plan: { famille: 'animale', regime: 'herbivore', masse_kg: 2, activite: 'diurne', locomotion: ['marche'] }, populations: [{ biome: 'a', effectif: 10, parcelles: { 'a~1': 6, 'a~2': 4 }, mefiance: 0.2 }] },
      { id: 'y', plan: { famille: 'animale', regime: 'carnivore', masse_kg: 20, activite: 'nocturne', locomotion: ['course'] }, populations: [{ biome: 'a', effectif: 3, parcelles: { 'a~1': 3 } }, { biome: 'b', effectif: 2, parcelles: { 'b~1': 2 } }] },
      { id: 'z', eteint: 4, plan: { famille: 'animale', regime: 'herbivore', masse_kg: 1 }, populations: [] },
      { id: 'r', plan: { famille: 'synthetique', regime: 'synthetique', masse_kg: 50 }, populations: [] }] };
  const F = { taxons: [{ id: 'p', plan: { forme: 'herbe' }, populations: [{ biome: 'a', effectif: 5 }] }, { id: 'q', plan: { port: 'arbre', forme: 'chene' }, populations: [{ biome: 'a', effectif: 1 }, { biome: 'b', effectif: 1 }] }] };
  const m = Pa.mesurerV1(I, F, null);
  ok(m.animaux === 2 && m.machines === 1 && m.lieux === 3 && m.parLieu.mediane === 1 && m.parLieu.max === 2 && m.plantes.monde === 2 && m.plantes.ports.arbre === 1 && m.habitatsTerrestres === 2 && m.memoire.populations === 1,
    `la table de parité compte un monde v1 fait à la main : ${m.animaux} lignées animales vivantes (et ${m.machines} machine), ${m.lieux} parcelles (de ${m.parLieu.min} à ${m.parLieu.max} lignées), ${m.plantes.monde} plantes, ${m.memoire.populations} population qui se souvient`);
}

titre('1 quater. La flore (le lot H) : des lignées de plantes, le feu, la succession, les défenses');
{
  const FL = require('./flore.js'), L = P.lois();
  // une zone faite à la main : ses normales (douze mois de température et de pluie), son relief, son eau
  const lieu = (Tmin, Tmax, pluie) => ({ i: 0, t: Array.from({ length: 12 }, (_, m) => Tmin + (Tmax - Tmin) * (1 - Math.cos(2 * Math.PI * (m - 0.5) / 12)) / 2), p: new Array(12).fill(pluie / 12) });
  const zone = (o = {}) => ({ id: 0, habitat: o.habitat || 'prairie', altitude: o.altitude || 0.1, surface: o.surface || 0, annuel: { surface: o.surface || 0 }, neige: 0, T: 15 });
  const pot = (l, z) => E.potentielArbres(l, z, L);
  const meilleures = (l, z) => { const ax = FL.axes(l, z, L, 0), K = FL.places(ax, z, pot(l, z), 0); return { K, f: Object.entries(FL.FONDATRICES).map(([k, f]) => [k, K[f.port] * FL.convenance({ niche: f.niche }, ax)]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]) }; };
  const toundra = meilleures(lieu(-28, 7, 300), zone()), desert = meilleures(lieu(18, 36, 80), zone()), tempere = meilleures(lieu(0, 19, 850), zone()), marais = meilleures(lieu(4, 22, 900), zone({ surface: 220 }));
  ok(toundra.K.arbre === 0 && toundra.K.lichen > 0.3 && toundra.f.includes('coussin') && desert.K.arbre === 0 && desert.K.succulente > 0.5 && desert.f.includes('cactus') && tempere.K.arbre > 0.8 && tempere.f.some(f => FL.FONDATRICES[f].port === 'arbre') && marais.K.roseau > 0.5,
    `les ports que le climat permet : pas d'arbre dans la toundra (lichens ${toundra.K.lichen.toFixed(2)} ; ${toundra.f.join(', ')}), ni au désert (succulentes ${desert.K.succulente.toFixed(2)} ; ${desert.f.join(', ')}) ; la canopée tempérée (${tempere.K.arbre.toFixed(2)} ; ${tempere.f.join(', ')}) ; les roseaux du marais (${marais.K.roseau.toFixed(2)})`);
  // une zone à la main, et ses plantes, pendant des années (g : la saison ; feu : la chance de brûler chaque mois)
  const herbe = (id, H, r = 0.5, def = 0) => ({ id, nom: 'h' + id, forme: 'fleur', port: 'herbe', h: 0.4, r, caduc: 0.8, niche: [{ T: [0.2, 0.9], H }], rend: { feuilles: 1 }, car: [], def });
  const arbre = id => ({ id, nom: 'a' + id, forme: 'pionnier', port: 'arbre', h: 9, r: 0.45, caduc: 1, niche: [{ T: [0.2, 0.8] }], rend: { feuilles: 1 }, car: [], def: 0 });
  const buisson = id => ({ id, nom: 'b' + id, forme: 'ronce', port: 'buisson', h: 1.5, r: 0.45, caduc: 0.5, niche: [{ T: [0.2, 0.8] }], rend: { feuilles: 1 }, car: [], def: 0 });
  const vivre = (lignees, b0, mois, o = {}) => {
    const fl = { lignees, zones: [lignees.map((lg, k) => ({ l: lg.id, b: b0[k] }))] }, l = o.lieu || lieu(2, 20, 800), z = zone(), R = C.alea(7), suite = [];
    for (let m = 0; m < mois; m++) {
      const g = Math.max(0, Math.sin(Math.PI * (m % 12) / 12)) * 1.1, sec = (m % 12) >= 6 && (m % 12) <= 9;
      FL.pasZone(fl, l, z, L, { pot: o.pot ?? pot(l, z), g, broute: o.broute || 0, feu: !!(o.taux || o.feuA), sinistres: true, risqueFeu: c => (m === o.feuA ? 1 : sec ? (o.taux || 0) * c : 0), hasard: m === o.feuA ? 0 : R() });
      const par = { herbe: 0, buisson: 0, arbre: 0 }; for (const p of fl.zones[0]) { const lg = lignees.find(x => x.id === p.l); par[lg.port] = (par[lg.port] || 0) + p.b; }
      suite.push(par); o.chaque && o.chaque(fl, m);
    }
    return { fl, suite, b: id => (fl.zones[0].find(p => p.l === id) || { b: 0 }).b };
  };
  // la place se partage : deux herbes de niches différentes vivent côte à côte ; deux de même niche s'excluent (la plus lente recule)
  // (une zone où l'eau, à 0,5 sur son axe, convient aux deux)
  const mi = { lieu: lieu(2, 20, 370) };
  const diff = vivre([herbe(1, [0.3, 0.55]), herbe(2, [0.45, 0.8])], [0.1, 0.1], 600, mi), meme = vivre([herbe(1, [0.3, 0.8]), herbe(2, [0.3, 0.8], 0.4)], [0.3, 0.3], 600, mi);
  ok(diff.b(1) > 0.3 && diff.b(2) > 0.3 && meme.b(2) < 0.5 * meme.b(1),
    `la place se partage : deux herbes de niches différentes vivent côte à côte (${diff.b(1).toFixed(2)} et ${diff.b(2).toFixed(2)} de leur place, cinquante ans après) ; deux de même niche s'excluent, la plus lente recule (${meme.b(1).toFixed(2)} contre ${meme.b(2).toFixed(2)})`);
  // le feu garde la savane ouverte : la même zone, cinquante ans, avec des feux de saison sèche ou sans
  const sav = o => vivre([herbe(1, [0, 1]), buisson(2), arbre(3)], [0.4, 0.1, 0.1], 600, o).suite.slice(-120).reduce((s, x) => s + x.arbre, 0) / 120;
  const avecFeu = sav({ taux: 0.12 }), sansFeu = sav({});
  ok(avecFeu < 0.5 * sansFeu && sansFeu > 0.5,
    `le feu garde la savane ouverte : cinquante ans de feux de saison sèche laissent ${avecFeu.toFixed(2)} de canopée, contre ${sansFeu.toFixed(2)} sans feu`);
  // la succession : une forêt brûle (une fois, la vingtième année) ; l'herbe reprend la place d'abord, puis le buisson, puis l'arbre
  const suc = vivre([herbe(1, [0, 1]), buisson(2), arbre(3)], [0.4, 0.2, 0.3], 960, { feuA: 240 }).suite;
  const apres = suc.slice(241), pic = k => apres.reduce((best, x, m) => x[k] > apres[best][k] ? m : best, 0), avant = suc[239].arbre;
  const retour = apres.findIndex(x => x.arbre >= 0.9 * avant);
  ok(pic('herbe') < pic('buisson') && pic('buisson') < retour && retour > 0 && suc[241].arbre < 0.5 * avant,
    `la succession : après le feu, la canopée tombe de ${avant.toFixed(2)} à ${suc[241].arbre.toFixed(2)} ; l'herbe a son plus haut ${(pic('herbe') / 12).toFixed(1)} ans après, le buisson ${(pic('buisson') / 12).toFixed(1)} ans après, et l'arbre retrouve 90 % de sa place ${(retour / 12).toFixed(0)} ans après`);
  // la défense : deux herbes pareilles, l'une défendue ; sous le broutage, la défendue gagne la place ; sans, elle la perd (elle coûte)
  const def = br => { const v = vivre([herbe(1, [0, 1], 0.5, 0), herbe(2, [0, 1], 0.5, 0.6)], [0.3, 0.3], 600, { broute: br }); return v.b(2) / (v.b(1) + v.b(2)); };
  const broutee = def(0.6), tranquille = def(0);
  ok(broutee > 0.6 && tranquille < 0.4,
    `la défense monte là où l'on broute : deux herbes pareilles, l'une défendue (0,6) ; sous un broutage fort, la défendue tient ${Math.round(100 * broutee)} % de la place ; sans broutage, ${Math.round(100 * tranquille)} % (elle coûte)`);
  // le feu de la physique : il faut du combustible, un sol sec, de la chaleur, pas de neige
  const zf = o => ({ T: 28, eauSol: 0, neige: 0, matiere: { roche: 0.2, sol: 0.8, sable: 0, vase: 0 }, galeries: 0, ...o });
  const rf = (o, c = 1) => P.risqueFeu(L, zf(o), c);
  ok(rf({}) > 0.1 && rf({}, 0) === 0 && rf({ T: 5 }) === 0 && rf({ neige: 50 }) === 0 && rf({ eauSol: 1e4 }) === 0,
    `le feu de la physique : une zone chaude, sèche et pleine d'herbes brûle ${(100 * rf({})).toFixed(0)} % des mois ; sans combustible, au froid, sous la neige ou mouillée, jamais`);
  // les ablations du lot H refont le monde du lot G : les chaînes courtes, la végétation écrite d'avance (son empreinte au cycle 20,
  // calculée par le code du lot G) ; et, depuis le lot M, la chaleur, la toundra et l'air des côtes d'avant
  const avantF = E.REGLES.flore; E.REGLES.flore = 'production';
  try {
    const M = W.creerMonde({ graine: 1, lois: { chaines: 'courtes', ...LOIS_AVANT_M } });
    for (let i = 0; i < 20; i++) W.cycle(M);
    ok(W.empreinteMonde(M) === '0b581f5ea75ad47c' && !M.flore, `les ablations du lot H refont le monde du lot G : les chaînes courtes et la végétation de chaque habitat, au cycle 20, la même empreinte que le code du lot G (${W.empreinteMonde(M)})`);
  } finally { E.REGLES.flore = avantF; }
}

titre('1 quinquies. Les eaux (le lot M) : le corps dans l\'eau');
{
  const K = require('./cognition.js'), Rx = C.alea(3);
  const physio = { isolation: 0.1, frequence: 0.5, metabolisme: 0.5, fecondite: 0.6, vegetal: 0.7, sexe: 1, branchies: 1, ...B.APPRENDRE0, cerveau: B.cerveauInstinct(Rx, { eau: true }) };
  // un corps de poisson : quatre segments, des membranes qui battent au bout de membres courts et sur l'axe
  const poisson = B.corpsSimple({ masse: 0.3, segments: 4, longueur: 0.35, muscle: 0.6, membrane: 0.8, carapace: 0, yeux: 0.6, oreilles: 0.2 }, physio);
  const sansNageoire = B.corpsSimple({ masse: 0.3, segments: 4, longueur: 0.35, muscle: 0.6, membrane: 0, carapace: 0, yeux: 0.6, oreilles: 0.2 }, physio);
  const Dp = B.developper(poisson, L), Ds = B.developper(sansNageoire, L), terre = B.ancetres(C.alea(1)), Dr = B.developper(terre[0].genome, L), Db = B.developper(terre[1].genome, L);
  ok(Dp.nage.F > 3 * Ds.nage.F && Dp.nage.branchies === 1 && Db.nage.branchies === 0 && Db.nage.densite < 1025,
    `ce que l'eau fait d'un corps : des membranes qui battent poussent ${(Dp.nage.F / Ds.nage.F).toFixed(1)} fois plus fort ; le poisson respire l'eau (son gène), le brouteur l'air ; l'air de ses poumons rend le brouteur plus léger que l'eau de mer (${Db.nage.densite.toFixed(0)} kg/m³, contre 1 025)`);
  // la traînée : un corps qui nage atteint une vitesse de croisière (elle ne diverge pas), d'autant plus grande qu'il pousse fort
  const ar = { milieu: 'eau', surface: 3, largeur: 1e6, hauteur: 5, cond: { eau: { courant: 0, densite: 1000 }, sol: { frottement: 0.5, rugosite: 0.3 } } };
  const nager = D => { const c = { x: 1, y: 1.5, vx: 0, vy: 0, m: D.m, r: D.r, F: D.F, A: D.A, vmax: D.vmax, nage: { ...D.nage, densite: 1000 }, porteurs: 0 }; for (let t = 0; t < 100; t++) P.pasCorps(c, { fx: 1, fy: 0 }, ar, L, 0.1); return c.vx; };
  const vp = nager(Dp), vs = nager(Ds);
  ok(vp > 1 && vp < 6 && vs < vp && vs > 0, `nager : le poisson file à ${vp.toFixed(2)} m/s, sans ses membranes à ${vs.toFixed(2)} (la traînée croît comme le carré de la vitesse)`);
  // l'arène des eaux : le poisson s'y nourrit, et suffoque à terre ; le petit rampeur de terre s'y noie, le brouteur y flotte et y
  // mange mal
  const ev = (G, h) => K.evaluer(G, h, L, [], [1, 2, 3], {}), taux = e => e.taux.plante + e.taux.insecte;
  const pLac = ev(poisson, 'plateau'), pPre = ev(poisson, 'prairie'), rLac = ev(terre[0].genome, 'plateau'), bLac = ev(terre[1].genome, 'plateau'), bPre = ev(terre[1].genome, 'prairie');
  ok(taux(pLac) > 3 * taux(bLac) && pPre.risque > 0.03 && (pPre.comportement.noyes || 0) > 0.5 && (rLac.comportement.noyes || 0) > 0.4 && !(bLac.comportement.noyes > 0) && taux(bPre) > 3 * taux(bLac),
    `l'arène des eaux : au plateau, le poisson prend ${taux(pLac).toFixed(2)} bouchée par seconde, le brouteur de terre ${taux(bLac).toFixed(2)} (à la prairie, ${taux(bPre).toFixed(2)}) ; hors de l'eau, le poisson suffoque (${Math.round(100 * pPre.comportement.noyes)} % des scénarios) ; le petit rampeur se noie (${Math.round(100 * rLac.comportement.noyes)} %), le brouteur flotte`);
}

// (le lot M, M2 et M5) les lieux des eaux, et les bêtes qui y vivent
{
  const Mo = W.creerMonde({ graine: 2 }), Z = Mo.carte.zones, nz = Z.length, Li = Mo.lieux;
  const douces = Li.filter(x => x.eau === 'douce'), mers = Li.filter(x => x.eau === 'mer');
  const types = {}; for (const x of douces) types[x.habitat] = (types[x.habitat] || 0) + 1;
  const cellules = douces.every(x => Mo.voisinsLieux[x.id].includes(x.hote) && Mo.voisinsLieux[x.hote].includes(x.id));
  const estuaires = douces.filter(x => Z[x.hote].mers.some(k => k >= 0)).every(x => Mo.voisinsLieux[x.id].some(w => Li[w].eau === 'mer'));
  const bassin = (() => { for (const x of douces) for (const w of Mo.voisinsLieux[x.id]) { const y = Li[w]; if (y.eau !== 'douce') continue;
    const p = E.passageLieu(Mo, x, y); if (p < 0.1) return p; } return null; })();
  ok(Li.length === 2 * nz + Mo.carte.mers.length && douces.length === nz && mers.length === Mo.carte.mers.length && cellules && estuaires && bassin != null && bassin < 0.1 && (types.lac || 0) > 0,
    `les lieux des eaux : ${nz} eaux douces (${Object.entries(types).map(([k, n]) => `${k} ${n}`).join(', ')}), une par zone, dans sa cellule ; ${mers.length} zones de mer ; chaque eau d'une côte touche sa mer (l'estuaire) ; d'un bassin à l'autre, il ne passe que ${Math.round(100 * bassin)} % des bêtes`);
  // les ancêtres des eaux vivent dans l'eau, ceux de la terre sur la terre ; ce qui respire l'eau n'a pas de terre
  for (let i = 0; i < 6; i++) W.cycle(Mo);
  const vit = nom => { let t = 0, e = 0; for (const v of Mo.variantes) if (!v.morte && Mo.lignees[v.lignee - 1].ancetre === nom) v.N.forEach((n, i) => { if (Li[i].eau) e += n; else t += n; }); return { t, e }; };
  const be = vit('brouteur-eau'), fo = vit('fouilleur'), ra = vit('brouteur');
  const vEau = Mo.variantes.find(v => !v.morte && v._espece && Mo.lignees[v.lignee - 1].ancetre === 'brouteur-eau');
  ok(be.e > 0 && be.t === 0 && fo.e > 0 && fo.t === 0 && ra.t > 0 && vEau && vEau._espece.habitats.every(h => E.EAUX.has(h)) && !('graines' in vEau._espece.diete) && vEau._espece.diete.filtrat > 0,
    `les bêtes des eaux : après six mois, le brouteur des algues vit dans l'eau (${Math.round(be.e).toLocaleString('fr-FR')} bêtes, aucune à terre), le fouilleur aussi ; le brouteur de terre sur la terre ; un corps qui respire l'eau n'a que des eaux (${vEau ? vEau._espece.habitats.join(', ') : '—'}), et l'eau lui donne des algues et du plancton, pas de graines`);
  // (M4) les plantes d'eau : les six formes d'eau de la v1, chacune dans son milieu ; aucune plante de terre dans l'eau, aucune algue à terre
  const FLo = require('./flore.js'), Fo = Mo.flore, formeDe = id => FLo.lignee(Fo, id).forme;
  const fLac = new Set(), fMer = new Set();
  Li.forEach((x, i) => { if (!x.eau) return; for (const q of Fo.zones[i]) (x.eau === 'mer' ? fMer : fLac).add(formeDe(q.l)); });
  const melange = Li.some((x, i) => x.eau && Fo.zones[i].some(q => FLo.lignee(Fo, q.l).port !== 'algue')) || Z.some(z => Fo.zones[z.id].some(q => FLo.lignee(Fo, q.l).port === 'algue'));
  ok(fLac.has('nenuphar') && !fLac.has('varech') && fMer.has('herbier') && !fMer.has('nenuphar') && fLac.has('plancton') && fMer.has('plancton') && !melange,
    `les plantes d'eau : dans les eaux douces, ${[...fLac].join(', ')} ; en mer, ${[...fMer].join(', ')} ; aucune plante de terre dans l'eau, aucune algue sur la terre`);
  // les ablations : sans eaux, les lieux sont les zones ; sans fondateurs des eaux, les trois de la terre
  const avant = [E.REGLES.eaux, E.REGLES.fondateurs_eau];
  try {
    E.REGLES.fondateurs_eau = false; const Mf = W.creerMonde({ graine: 2 });
    E.REGLES.eaux = false; const Ms = W.creerMonde({ graine: 2 });
    ok(Mf.lignees.length === 3 && Mf.lieux && !Ms.lieux && Ms.variantes[0].N.length === Ms.carte.zones.length,
      `les ablations des eaux : sans les fondateurs des eaux, ${Mf.lignees.length} lignées au départ ; sans les eaux, ${Ms.variantes[0].N.length} lieux, les zones de terre`);
  } finally { [E.REGLES.eaux, E.REGLES.fondateurs_eau] = avant; }
}

titre('2. La biologie');
{
  const R = C.alea(5), anc = B.ancetres(R);
  const G = anc[0].genome;
  ok(B.distance(G, B.muter(G, C.alea(9), 0)) === 0, 'sans mutation, l\'enfant est le parent (l\'hérédité)');
  const d = Array.from({ length: 200 }, (_, i) => B.distance(G, B.muter(G, C.alea(100 + i))));
  const moy = d.reduce((s, x) => s + x, 0) / d.length, entre = B.distance(anc[0].genome, anc[1].genome);
  ok(moy > 0.02 && moy < 0.5 && moy < entre / 5, `une mutation écarte peu (${moy.toFixed(3)} en moyenne ; deux ancêtres : ${entre.toFixed(2)})`);
  const mut = Array.from({ length: 400 }, (_, i) => B.muter(G, C.alea(1000 + i)));
  ok(mut.some(H => H.regulateurs.length > G.regulateurs.length) && mut.some(H => H.regulateurs.length < G.regulateurs.length) && mut.some(H => Math.round(H.segments) !== G.segments),
    'les gènes régulateurs se dupliquent et se perdent, les segments aussi');
  const dupl = mut.find(H => H.regulateurs.length > G.regulateurs.length && JSON.stringify(H.cerveau) === JSON.stringify(G.cerveau) && H.taille === G.taille);
  ok(!dupl || Math.abs(B.developper(dupl, L).m - B.developper(G, L).m) / B.developper(G, L).m < 0.05, 'une duplication seule ne change presque rien au corps : les deux copies se partagent l\'effet du gène, puis elles dérivent');
  const corps = m => B.developper(B.aLaMasse(G, m), L);
  const petit = corps(0.01), gros = corps(10);
  ok(petit.F / (petit.m * L.gravite) > gros.F / (gros.m * L.gravite) && petit.A / petit.m > gros.A / gros.m,
    `les lois d'échelle : force et accroche croissent comme une surface, le poids comme un volume (accroche/poids : ${(petit.A / petit.m / L.gravite).toFixed(2)} à 10 g, ${(gros.A / gros.m / L.gravite).toFixed(2)} à 10 kg)`);
  const plus = { ...B.copie(G), segments: G.segments + 1 }, Dp = B.developper(plus, L), D0 = B.developper(G, L);
  ok(Dp.plan.membres === D0.plan.membres + 2 && Dp.entretien > D0.entretien && Dp.m > D0.m, `un segment de plus porte ce que les gènes y expriment : une paire de membres de plus (${D0.plan.membres} → ${Dp.plan.membres}), qui pèse et coûte à entretenir`);
  // le graphe anatomique : la masse vient des volumes ; les membres, leurs attaches, leurs articulations
  const gr = B.graphe(G, 1), mg = gr.noeuds.reduce((s, x) => s + x.masse, 0);
  ok(Math.abs(mg - D0.m) < 1e-12 && gr.articulations.length === gr.noeuds.length - 1 && gr.noeuds.filter(x => x.type === 'membre').every(x => gr.articulations.some(a => a.a === x.id && a.ddl > 0)),
    `le graphe anatomique : ${gr.segments} segments, ${gr.noeuds.length - gr.segments} membres, ${gr.articulations.length} articulations ; la masse (${(mg * 1000).toFixed(1)} g) est celle de ses volumes`);
  const plat = B.ancetres(C.alea(5), { plat: true });
  const ecart = anc.map((a, i) => { const x = B.developper(a.genome, L), y = B.developper(plat[i].genome, L); return Math.max(...['m', 'F', 'A', 'vmax', 'emission', 'entretien', 'tenir'].map(k => Math.abs(x[k] - y[k]) / Math.abs(y[k]))); });
  ok(Math.max(...ecart) < 0.005, `les ancêtres construits par le génome de développement sont ceux du génome plat d'avant (au pire ${(Math.max(...ecart) * 100).toFixed(2)} % d'écart) : l'ablation compare deux génomes, pas deux corps`);
  // un gène qui lit l'âge fait un jeune qui n'est pas l'adulte en petit (une larve)
  const larve = B.copie(G); larve.regulateurs[0] = { ...larve.regulateurs[0], ws: 3, liens: larve.regulateurs[0].liens.slice(), effet: { ...larve.regulateurs[0].effet } };
  const Dj = B.developper(larve, L, 0), Da = B.developper(larve, L, 1);
  ok(B.metamorphose(G) === 0 && Dj.plan.membres === 0 && Da.plan.membres === D0.plan.membres && B.metamorphose(larve) > 0.2,
    `les stades de vie : le jeune de l'ancêtre est l'adulte en petit (métamorphose ${B.metamorphose(G)}) ; si le gène du corps ne s'exprime qu'adulte, le jeune n'a pas de membres (${Dj.plan.membres}) et l'adulte les a (${Da.plan.membres}) : métamorphose ${B.metamorphose(larve)}`);
  // la recombinaison : un enfant de deux parents tient de l'un et de l'autre
  // (sur dix couples : un seul couple dépend trop du tirage ; des gènes qui interagissent font aussi des enfants hors de l'entre-deux)
  const A1 = anc[1].genome; let entreDeux = 0, nEnf = 0, viables = true;
  for (let c = 0; c < 10; c++) {
    const A2 = B.muter(B.muter(A1, C.alea(41 + 2 * c), 3), C.alea(42 + 2 * c), 3), dAB = B.distance(A1, A2);
    for (let i = 0; i < 40; i++) { const x = B.recombiner(A1, A2, C.alea(500 + i)); nEnf++; if (B.distance(x, A1) < dAB && B.distance(x, A2) < dAB) entreDeux++; if (!B.developper(x, L).viable) viables = false; }
  }
  ok(entreDeux >= 0.6 * nEnf && viables, `la recombinaison : sur dix couples de parents, ${Math.round(100 * entreDeux / nEnf)} % des enfants sont plus proches de chacun de leurs parents que les parents entre eux, tous viables (les autres sortent de l'entre-deux : des gènes qui interagissent)`);
  ok(JSON.stringify(B.developper(G, L)) === JSON.stringify(B.developper(B.copie(G), L)), 'le développement est déterministe');
  ok(B.developper({ ...G, apprentissage: 1 }, L).entretien > B.developper({ ...G, apprentissage: 0 }, L).entretien, 'apprendre coûte : un cerveau plastique s\'entretient');
  const L0 = P.lois({ cout_plasticite: 0, cout_imitation: 0 });
  ok(B.developper({ ...G, apprentissage: 1, imitation: 1 }, L0).entretien === B.developper({ ...G, apprentissage: 0, imitation: 0 }, L0).entretien, 'ce coût est une loi du monde : à zéro (une ablation), apprendre et imiter ne coûtent rien');
  const gm = Array.from({ length: 200 }, (_, i) => B.muter(G, C.alea(3000 + i)));
  ok(B.GENES_APPRENDRE.every(k => gm.some(x => x[k] !== G[k])), `la façon d'apprendre est héritée et mute comme le reste (${B.GENES_APPRENDRE.join(', ')})`);
  const D40 = B.developper(G, L);
  ok(D40.tenir > 0.03 * L.gravite && D40.tenir < 0.2 * L.gravite, `ce qu'un corps peut tenir suit sa force et son accroche : le rampeur de 40 g tient ${D40.tenir.toFixed(2)} N, une pierre de 30 g mais pas de 200 g`);
}

// LES TISSUS DU LOT D : une glande, un pigment, une cavité, une réserve, exprimés par le gène du corps (qui s'exprime partout)
{
  const A0 = B.ancetres(C.alea(5)), br = A0.find(a => a.nom === 'brouteur').genome, D0 = B.developper(br, L);
  const avec = (k, x) => { const G = B.copie(br); G.regulateurs[0].effet[k] = x; return B.developper(G, L); };
  ok(A0.every(a => { const D = B.developper(a.genome, L); return D.toxine === 0 && D.contraste === 1 && D.panse === 0 && D.reserve === 0; }), 'les ancêtres n\'expriment aucun des tissus du lot D : ni toxine, ni couleur, ni panse, ni réserve');
  const gl = avec('glande', 1), vif = avec('pigment', 1), cam = avec('pigment', -1), pa = avec('cavite', 1), re = avec('reserve', 1);
  ok(gl.toxine > 0.95 && gl.entretien > D0.entretien + 0.25 && Math.abs(gl.m - D0.m) < 1e-9, `une glande fait une toxine (${gl.toxine.toFixed(2)}), qui coûte à fabriquer (l'entretien passe de ${D0.entretien.toFixed(2)} à ${gl.entretien.toFixed(2)})`);
  ok(cam.contraste < 0.45 && vif.contraste > 1.55, `un pigment change la couleur : un contraste de ${cam.contraste.toFixed(2)} (un camouflage) à ${vif.contraste.toFixed(2)} (une couleur vive), contre 1 sans pigment`);
  ok(pa.digestion.plantes > D0.digestion.plantes * 1.3 && pa.m > D0.m * 1.2, `une panse digère mieux les plantes (${D0.digestion.plantes.toFixed(2)} → ${pa.digestion.plantes.toFixed(2)}) et pèse (${D0.m.toFixed(1)} → ${pa.m.toFixed(1)} kg)`);
  ok(re.reserve > 0.95 && re.m > D0.m * 1.1, `une réserve de graisse pèse (${D0.m.toFixed(1)} → ${re.m.toFixed(1)} kg) ; le moteur des populations lui donne trois fois plus de réserve`);
  // UN CERVEAU QUI GRANDIT (le lot D) : un neurone de plus naît muet (il ne change rien), mais coûte ; la taille du cerveau mute
  const plus = B.copie(br); B.ajouterNeurone(plus.cerveau, 10, C.alea(3)); plus.neurones = 11;
  const g4 = Array.from({ length: 4 }, (_, k) => C.graineDe('neurone', 'plaine', k)), e10 = K.evaluer(inne(br), 'plaine', L, [], g4, { naif: true }), e11 = K.evaluer(inne(plus), 'plaine', L, [], g4, { naif: true });
  const Dp = B.developper(plus, L);
  ok(JSON.stringify(e10.taux) === JSON.stringify(e11.taux) && Dp.entretien >= D0.entretien + 0.006 - 1e-9, `un neurone de plus naît muet : la même bête prend la même chose, au bit près, mais son entretien passe de ${D0.entretien.toFixed(3)} à ${Dp.entretien.toFixed(3)} (un cerveau est un tissu cher)`);
  let Gm = B.copie(br); const tailles = new Set(); for (let k = 0; k < 400; k++) { Gm = B.muter(Gm, C.alea(900 + k)); tailles.add(B.neurones(Gm)); }
  ok(tailles.size >= 3 && [...tailles].every(n => n >= B.CERVEAU.min && n <= B.CERVEAU.caches), `la taille du cerveau mute : en 400 mutations, ${[...tailles].sort((a, b) => a - b).join(', ')} neurones (de ${B.CERVEAU.min} à ${B.CERVEAU.caches} au plus)`);
  // LA PLASTICITÉ (le lot D) : un gène du volume qui lit le milieu fait un corps plus gros au froid
  ok(A0.every(a => B.plasticite(a.genome, L) === 0), 'les ancêtres ne sont pas plastiques : leur corps est le même dans tous les milieux');
  const pl = B.copie(br); for (const r of pl.regulateurs) r.liens.push(0);
  pl.regulateurs.push({ w0: 0, wx: 0, ws: 0, we: -1, liens: new Array(pl.regulateurs.length + 1).fill(0), effet: { volume: 0.6 } });   // un gène de plus, qui s'exprime au froid
  const froid = B.developper(pl, L, 1, { env: B.milieu(-5) }), chaud = B.developper(pl, L, 1, { env: B.milieu(25) });
  ok(froid.m > 1.2 * chaud.m && B.plasticite(pl, L) > 0.1, `un gène qui lit le milieu fait deux corps : ${froid.m.toFixed(1)} kg au froid, ${chaud.m.toFixed(1)} kg au chaud (une plasticité de ${B.plasticite(pl, L)})`);
}

titre('2 bis. Les fondateurs de la v1, incarnés (le lot I, I1)');
{
  // chaque lignée vivante de la v1 (donnees/v1-lignees.json) devient un génome de développement : un corps viable, à sa masse, avec
  // ses membres ; qui nageait nage (des membranes), qui ne faisait que nager respire l'eau ; sa part végétale est celle de sa diète
  const V1 = require('./v1.js'), X = V1.charger(), L = P.lois({}), R = C.alea(1);
  const F = X.lignees.map(l => ({ l, f: V1.incarner(l, X.biomes, R) })).map(x => ({ ...x, D: B.developper(x.f.genome, L) }));
  const aMasse = F.filter(x => x.D.viable && Math.abs(x.D.m - x.l.plan.masse_kg) / x.l.plan.masse_kg < 0.05).length;
  ok(aMasse === X.lignees.length && X.lignees.length >= 250, `les ${X.lignees.length} lignées de la v1 s'incarnent en corps viables, chacun à sa masse de la v1 (à 5 % près) : de ${Math.min(...F.map(x => x.D.m)).toFixed(3)} à ${Math.max(...F.map(x => x.D.m)).toFixed(0)} kg`);
  const pattes = x => ((x.l.plan.corps || {}).pattes ?? 4), nage = x => (x.l.plan.locomotion || []).includes('nage');
  const marcheurs = F.filter(x => pattes(x) > 0 && (x.l.plan.corps || {}).forme !== 'serpent');
  const bonsMembres = marcheurs.filter(x => x.D.plan.membres === 2 * Math.max(1, Math.min(4, Math.round(pattes(x) / 2)))).length;
  const serpents = F.filter(x => ((x.l.plan.corps || {}).forme === 'serpent' || pattes(x) === 0) && !nage(x));
  ok(bonsMembres === marcheurs.length && serpents.every(x => x.D.plan.membres === 0), `leurs membres : ${bonsMembres} corps à pattes sur ${marcheurs.length} ont autant de membres que de pattes ; ${serpents.length} serpents n'en ont aucun`);
  const nageurs = F.filter(nage), autres = F.filter(x => !nage(x));
  const mN = nageurs.reduce((t, x) => t + x.f.genome.regulateurs[0].effet.membrane, 0) / nageurs.length, mA = autres.reduce((t, x) => t + x.f.genome.regulateurs[0].effet.membrane, 0) / autres.length;
  const poissons = F.filter(x => nage(x) && !(x.l.plan.locomotion || []).some(k => k !== 'nage'));
  ok(mN > 5 * mA && poissons.every(x => x.f.genome.branchies === 1) && F.filter(x => !poissons.includes(x)).every(x => x.f.genome.branchies === 0),
    `la nage : les ${nageurs.length} nageuses ont des membranes (${(mN / mA).toFixed(0)} fois plus que les autres) ; les ${poissons.length} qui ne font que nager respirent l'eau, les autres l'air`);
  const veg = r => { const t = F.filter(x => x.l.plan.regime === r); return t.reduce((s, x) => s + x.f.genome.vegetal, 0) / t.length; };
  ok(veg('herbivore') > 0.85 && veg('carnivore') < 0.15 && veg('omnivore') > veg('carnivore') && veg('omnivore') < veg('herbivore'),
    `la diète : la part végétale vaut ${veg('herbivore').toFixed(2)} chez les herbivores, ${veg('omnivore').toFixed(2)} chez les omnivores, ${veg('carnivore').toFixed(2)} chez les carnivores`);
  ok(X.lignees.every(l => Object.keys(V1.habitatsDe(l)).length > 0), `chaque lignée a des habitats de la V2 qui répondent à ses biomes de la v1 (${Object.keys(V1.BIOME_HABITAT).length} biomes dans la table)`);
}

titre('3. La cognition');
{
  const R = C.alea(5), anc = B.ancetres(R), G = anc[0].genome, D = B.developper(G, L);
  const x1 = K.experience(G, D, 'plaine', L, [], 42, false), x2 = K.experience(G, D, 'plaine', L, [], 42, false);
  ok(JSON.stringify(x1.st) === JSON.stringify(x2.st), 'une expérience est déterministe ; la mémoire du réseau naît et meurt avec elle');
  const vide = { ...G, cerveau: G.cerveau.map(() => 0) };
  const graines = [1, 2, 3, 4, 5, 6];
  const gi = K.evaluer(G, 'plaine', L, [], graines, { naif: true }), gv = K.evaluer(vide, 'plaine', L, [], graines, { naif: true });
  ok(gi.gain.jour > 1.5 * gv.gain.jour, `l'instinct de l'ancêtre (approcher ce qui est petit) nourrit mieux qu'un cerveau éteint (${gi.gain.jour.toFixed(3)} contre ${gv.gain.jour.toFixed(3)})`);
  // le moteur ne nomme aucune capacité : seul le compilateur en a les noms
  const noms = /écholocation|leurre|terrier|grimpe aux parois|ouïe nocturne|casse des noix|outil/;
  const code = f => fs.readFileSync(path.join(__dirname, f), 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  ok(['physique.js', 'biologie.js', 'arene.js', 'cognition.js', 'ecologie.js', 'monde.js'].every(f => !noms.test(code(f))),
    'aucune capacité n\'est nommée dans le code de la physique, de la biologie, de l\'arène, de la cognition, de l\'écologie ni du cycle');
}

// LES COULEURS ET LES TOXINES dans l'arène (le lot D) : un brouteur de 6 kg, en plaine, devant le chasseur ancestral de 9 kg
{
  const A0 = B.ancetres(C.alea(5)), ch = A0.find(a => a.nom === 'chasseur').genome, br = A0.find(a => a.nom === 'brouteur').genome, Dc = B.developper(ch, L);
  const pred = { variante: 0, masse: Dc.m, r: Dc.r, F: Dc.F, A: Dc.A, vmax: Dc.vmax, yeux: Dc.yeux, oreilles: Dc.oreilles, carapace: Dc.carapace, chair: 0.9, grimpe: false, creuse: false, poids: 1 };
  const g12 = Array.from({ length: 12 }, (_, k) => C.graineDe('couleur', 'plaine', k));
  const risque = (pig, tox) => { const G = inne(br); G.regulateurs[0].effet.pigment = pig; G.regulateurs[0].effet.glande = tox; return K.evaluer(G, 'plaine', L, [pred], g12, { naif: true }).risque; };
  const r0 = risque(0, 0), rv = risque(1, 1), rc = risque(-1, 1);
  ok(rv < 0.1 * r0, `voyante et toxique, les chasseurs l'évitent : un risque de ${rv.toFixed(4)}, contre ${r0.toFixed(3)} sans toxine ni couleur (12 scénarios)`);
  ok(rc > 2 * rv && rc < r0, `toxique mais camouflée, ils la reconnaissent mal : un risque de ${rc.toFixed(3)}`);
}

titre('3 bis. Le paysage : l\'arène récompense-t-elle une stratégie, si une bête l\'a ?');
{
  // Des cerveaux écrits à la main, POUR L'ESSAI SEULEMENT (aucun n'entre jamais dans un monde) : ils disent si ce que
  // l'évolution pourrait trouver paierait. Sinon, ne pas le voir émerger ne voudrait rien dire.
  // leur base : l'instinct des ancêtres, sans le bruit de fond de leurs poids (tiré au hasard), pour que la stratégie éprouvée soit
  // exactement celle qu'on a écrite
  const R = C.alea(5), anc = B.ancetres(R), G0 = { ...inne(anc[0].genome), cerveau: B.cerveauInstinct({ normal: () => 0 }) }, g8 = Array.from({ length: 8 }, (_, i) => C.graineDe('paysage', i));
  const grimpeur = acc => { const g = B.reglerMembres(G0, { accroche: acc }); const w = g.cerveau.map(() => 0);
    w[B.i1(2, B.ENTREES.paroi)] = 4; w[B.i1(2, B.CERVEAU.entrees)] = -2; w[B.i2(0, B.CERVEAU.caches)] = 3; w[B.i2(2, 2)] = 6; w[B.i2(2, B.CERVEAU.caches)] = -3; w[B.i2(1, 2)] = 4; w[B.i2(1, B.CERVEAU.caches)] = -2; g.cerveau = w; return g; };
  const sans = K.evaluer(grimpeur(0.08), 'falaise', L, [], g8), avec = K.evaluer(grimpeur(0.6), 'falaise', L, [], g8);
  ok(avec.gain.nuit > 2 * sans.gain.nuit && avec.comportement.prisesParoi > 10,
    `grimper paie : le même cerveau (toucher la paroi → s'accrocher, monter), avec une accroche qui tient le poids, prend ${(avec.gain.nuit / sans.gain.nuit).toFixed(1)} fois plus la nuit en falaise`);
  const eco = B.reglerSens(B.reglerMembres(G0, { membrane: 0.6 }), { oreilles: 0.8 });
  eco.cerveau[B.i1(0, 8)] = 3; eco.cerveau[B.i1(0, 10)] = -3; eco.cerveau[B.i2(3, B.CERVEAU.caches)] = 3;   // émettre, et aller vers ce qui renvoie l'écho
  const nuit = (G, h, o = {}) => K.evaluer(G, h, L, [], g8, o).gain.nuit;
  const e = nuit(eco, 'plaine'), m = nuit(eco, 'plaine', { muet: true }), so = nuit(eco, 'plaine', { sourd: true }), a0 = nuit(G0, 'plaine');
  ok(e > 1.2 * a0 && m < 0.85 * e && so < 0.85 * e,
    `l'écho paie la nuit en plaine (${a0.toFixed(3)} → ${e.toFixed(3)}), et il faut émettre ET entendre (muette ${m.toFixed(3)}, sourde ${so.toFixed(3)})`);
  const ef = nuit(eco, 'foret'), mf = nuit(eco, 'foret', { muet: true });
  ok(ef < mf, `en forêt, les pierres et les noix renvoient l'écho comme des proies et égarent l'écholocateur naïf : il prend ${ef.toFixed(3)} la nuit, muet ${mf.toFixed(3)} (sans Doppler, rien ne distingue un caillou d'un insecte)`);
  const eg = nuit(eco, 'grotte'), mg = nuit(eco, 'grotte', { muet: true });
  ok(eg <= mg, `dans la grotte, l'écho de la paroi rocheuse (25 fois celui d'un insecte à 50 cm) égare un écholocateur naïf : il prend ${eg.toFixed(3)}, muet ${mg.toFixed(3)} — sans délai d'écho, il ne distingue pas le mur des proies`);
  const leurre = f => { const g = B.reglerMembres(G0, { membrane: 0.5 }); g.frequence = f; g.cerveau[B.i2(3, B.CERVEAU.caches)] = 3; return K.evaluer(g, 'marais', L, [], g8); };
  const l25 = leurre(0.25), l60 = leurre(0.6), l0 = K.evaluer(G0, 'marais', L, [], g8);
  ok(l25.gain.jour > 1.3 * l0.gain.jour && l25.gain.jour > 1.2 * l60.gain.jour,
    `le leurre paie dans le marais, à la bonne fréquence (${l0.gain.jour.toFixed(3)} sans émettre, ${l25.gain.jour.toFixed(3)} à 0,25, ${l60.gain.jour.toFixed(3)} à 0,6)`);
}

titre('3 ter. Les contrefactuels de la cognition');
{
  const R = C.alea(5), anc = B.ancetres(R), G0 = inne(anc[0].genome), D0 = B.developper(G0, L), g4 = [11, 12, 13, 14];
  const meme = (o1, o2, G = G0) => JSON.stringify(K.evaluer(G, 'plaine', L, [], g4, o1).scenarios) === JSON.stringify(K.evaluer(G, 'plaine', L, [], g4, o2).scenarios);
  ok(meme({}, { aveugle: true }, B.reglerSens(G0, { yeux: 0 })), 'rendre aveugle une bête sans yeux ne change rien');
  const sansFil = B.copie(G0); for (let h = 0; h < 10; h++) for (let e = B.ENTREES.memoire; e < B.ENTREES.memoire + 3; e++) sansFil.cerveau[B.i1(h, e)] = 0;
  ok(meme({}, { memoire: [0, 0, 0] }, sansFil) && meme({}, { memoire: [0.3, -0.2, 0.5] }, sansFil), 'couper ou figer la mémoire d\'un réseau qui ne la lit pas ne change rien');
  const e0 = K.evaluer(G0, 'plaine', L, [], g4);
  ok(e0.comportement.sauts === 0 && meme({}, { sansSaut: true }), 'interdire les bonds à une bête qui ne bondit pas ne change rien');
  ok(e0.memoire.length === 3 && e0.memoire.every(Number.isFinite), `la mémoire moyenne d'une expérience se mesure (${e0.memoire.map(v => v.toFixed(2)).join(', ')})`);
  ok(e0.comportement.tient === 0 && meme({}, { sansSaisir: true }), 'interdire de saisir à une bête qui ne saisit pas ne change rien');
}

titre('3 quater. Porter, apprendre, transmettre');
{
  // LES OBJETS : une noix casse sous un choc assez fort ; un sol mou en absorbe une part
  const R = C.alea(7), anc = B.ancetres(R), A0 = anc[0].genome, D0 = B.developper(A0, L);
  const tomber = (h, objets) => {
    const ar = A.creerArene(h, L, C.alea(1), D0, [], false, P.conditionsTypes(L, h)); ar.objets = objets.map(o => ({ actif: true, tenu: false, vx: 0, vy: 0, attente: 0, ...o })); ar.items = [];
    const f = { x: 0.3, y: 0, m: D0.m, r: D0.r, atterrissage: 0, enfoui: false };
    for (let t = 0; t < 30; t++) A.pasObjets(ar, f, L, C.alea(2), 0.05);
    return ar;
  };
  const noix = (y, x = 4) => ({ type: 'noix', m: A.NOIX.m, r: A.NOIX.r, x, y });
  const haut = tomber('foret', [noix(2)]), bas = tomber('foret', [noix(0.5)]);
  ok(haut.casses.chute === 1 && haut.items.some(i => i.type === 'amande') && bas.casses.chute === 0,
    `une noix tombée de 2 m casse sur le sol de la forêt (seuil ${A.seuilCoque(haut, L, 4).toFixed(2)} J, elle arrive avec ${(A.NOIX.m * L.gravite * 2).toFixed(2)} J), pas de 50 cm ; cassée, elle laisse une amande`);
  const pierre = (m, y) => ({ type: 'pierre', m, r: 0.022, x: 4, y });
  const surSol = tomber('foret', [noix(0), pierre(0.1, 0.18)]), surVase = tomber('marais', [noix(0, 5), { ...pierre(0.1, 0.18), x: 5 }]);
  ok(surSol.casses.pierre === 1 && surVase.casses.pierre === 0,
    `une pierre de 100 g lâchée de 18 cm casse la noix sur laquelle elle tombe ; sur la vase du marais (seuil ${A.seuilCoque(surVase, L, 5).toFixed(2)} J), le même choc ne suffit pas : un sol mou absorbe`);
  const lourd = B.aLaMasse(A0, 6), Dl = B.developper(lourd, L);
  const arL = tomber('foret', [noix(0)]); const fL = { x: 4, y: 0, m: Dl.m, r: Dl.r, atterrissage: 1.5, enfoui: false }; A.pasObjets(arL, fL, L, C.alea(3), 0.05);
  ok(arL.casses.corps === 1, `un corps de 6 kg qui retombe à 1,5 m/s sur une noix la casse (${(0.5 * Dl.m * 1.5 * 1.5).toFixed(1)} J)`);
  // LE PAYSAGE : se servir d'une pierre paierait-il ? Un pilote écrit à la main (pour l'essai seulement) : prendre la plus lourde
  // pierre qu'il peut tenir, aller au-dessus d'une noix, lâcher.
  const kilo = inne({ ...B.aLaMasse(A0, 1), vegetal: 0.8 }), Dk = B.developper(kilo, L), g8 = Array.from({ length: 8 }, (_, i) => C.graineDe('pierre', i));
  let pause = 0;   // après avoir lâché, il attend que la pierre tombe
  const pilote = (e, f, ar, t) => {
    if (t === 0) pause = 0;
    const g = { gx: 0, gy: 0, acc: false, emet: 0, creuse: false, saisit: !!f.tenu };
    if (pause > 0) { pause--; g.saisit = false; return g; }
    const cible = f.tenu ? ar.objets.filter(o => o.actif && o.type === 'noix' && !o.tenu).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0]
      : ar.objets.filter(o => o.actif && o.type === 'pierre' && o.m * L.gravite <= Dk.tenir).sort((a, b) => b.m - a.m)[0];
    const amande = ar.items.find(i => i.actif && i.type === 'amande');
    const but = amande && !f.tenu ? amande : cible;
    if (!but) return g;
    const dx = but.x - f.x;
    g.gx = Math.sign(dx) * Math.min(1, Math.abs(dx) * 3);
    if (!f.tenu && but === cible && Math.abs(dx) < f.r) g.saisit = true;
    if (f.tenu && Math.abs(dx) < 0.01 && Math.abs(f.vx) < 0.05) { g.saisit = false; pause = 5; }
    return g;
  };
  const avec = K.evaluer(kilo, 'foret', L, [], g8, { pilote }), sans = K.evaluer(kilo, 'foret', L, [], g8, { pilote, sansSaisir: true });
  ok(avec.comportement.amandes >= 8 && avec.comportement.casses.pierre >= 8 && sans.comportement.amandes === 0 && avec.gain.jour > 1.2 * sans.gain.jour,
    `se servir d'une pierre paie : un pilote d'un kilo qui porte une pierre au-dessus d'une noix et la lâche casse ${avec.comportement.casses.pierre} noix et mange ${avec.comportement.amandes} amandes en 16 expériences ; sans saisir, aucune (${sans.gain.jour.toFixed(3)} → ${avec.gain.jour.toFixed(3)} le jour)`);

  // APPRENDRE : une bête qui apprend, éprouvée adulte, contre la même bête naïve
  const gain = e => (e.gain.jour + e.gain.nuit) / 2, enf = [0, 1, 2].map(k => C.graineDe('enfance-etalon', k)), g8b = Array.from({ length: 8 }, (_, i) => C.graineDe('t', i));
  // (la règle d'apprentissage seule : l'enfance vécue dans le corps de l'adulte ; puis, pour mesure, dans le corps du jeune)
  const rapports = [], rapportsJ = [];
  for (const a of anc) for (const h of ['plaine', 'foret', 'marais']) {
    const G = { ...B.copie(a.genome), apprentissage: 0.1, exploration: 1 }, naif = gain(K.evaluer(G, h, L, [], g8b, { naif: true }));
    rapports.push(gain(K.evaluer(G, h, L, [], g8b, { enfance: enf, DJ: B.developper(G, L) })) / naif);
    rapportsJ.push(gain(K.evaluer(G, h, L, [], g8b, { enfance: enf })) / naif);
  }
  const geom = r => Math.exp(r.reduce((s, x) => s + Math.log(x), 0) / r.length), geo = geom(rapports), geoJ = geom(rapportsJ);
  ok(geo > 1.1, `apprendre nourrit : les trois ancêtres, dans trois habitats, adultes après une enfance dans leur corps d'adulte, prennent en moyenne ${Math.round((geo - 1) * 100)} % de plus que naïfs (de ${Math.round((Math.min(...rapports) - 1) * 100)} à +${Math.round((Math.max(...rapports) - 1) * 100)} %) ; après une enfance dans leur corps de jeune (huit fois plus léger), ${Math.round((geoJ - 1) * 100)} % : ce qu'on apprend petit passe moins bien à l'adulte`);
  const G1 = { ...B.copie(A0), apprentissage: 0.1, exploration: 1 }, avant = JSON.stringify(G1.cerveau);
  const ad = K.grandir(G1, 'plaine', L, [], g8b, {});
  ok(ad && K.ampleur(ad.acquis) > 0 && JSON.stringify(G1.cerveau) === avant, `ce qu'elle apprend change ses poids (${K.ampleur(ad.acquis).toFixed(3)} en moyenne), pas ses gènes : ses petits repartent de son génome`);
  const fixe = { ...B.copie(A0), apprentissage: 0 };
  ok(K.grandir(fixe, 'plaine', L, [], g8b, {}) === null && JSON.stringify(K.evaluer(fixe, 'plaine', L, [], g8b).scenarios) === JSON.stringify(K.evaluer(fixe, 'plaine', L, [], g8b, { naif: true }).scenarios),
    'sans plasticité, l\'adulte est l\'enfant : il fait exactement ce que font ses gènes');
  const sansValeurs = { ...G1, appetit: 0, douleur: 0, paresse: 0 };
  ok(K.ampleur(K.grandir(sansValeurs, 'plaine', L, [], g8b, {}).acquis) === 0, 'sans valeurs innées, rien ne récompense : explorer ne lui apprend rien, ses poids ne bougent pas');
  // TRANSMETTRE : six générations ; chacune grandit dans la tradition laissée par la précédente (ce que ses adultes ont appris)
  const generations = imitation => {
    const par = [0, 0, 0, 0, 0, 0];
    for (const a of anc) for (const h of ['plaine', 'foret', 'marais']) {
      const G = { ...B.copie(a.genome), apprentissage: 0.1, exploration: 1, imitation }, n0 = gain(K.evaluer(G, h, L, [], g8b, { naif: true }));
      let T = null;
      for (let k = 0; k < 6; k++) {
        const x = K.grandir(G, h, L, [], g8b, { tradition: T, enfance: [C.graineDe('generation', k)] });
        par[k] += Math.log(gain(K.evaluer(G, h, L, [], g8b, { poids: x.poids })) / n0) / 9;
        T = T ? T.map((t, i) => 0.5 * t + 0.5 * x.acquis[i]) : x.acquis.slice();
      }
    }
    return par.map(Math.exp);
  };
  const imite = generations(1), seule = generations(0), pc = x => Math.round((x - 1) * 100);
  ok(imite[5] > seule[5] && imite[5] > imite[0], `une tradition s'accumule : six générations qui imitent, de +${pc(imite[0])} % à +${pc(imite[5])} % sur une bête naïve ; sans imiter, de +${pc(seule[0])} % à +${pc(seule[5])} %`);
  // LE COMPILATEUR DIT D'OÙ VIENT une capacité : un leurre câblé dans les gènes est inné ; le même, porté par une tradition
  // écrite à la main (une bête qui n'émet pas d'instinct, mais dont les aînés émettaient), est transmis
  const Mx = { L, communautes: {}, traditions: {}, scenariosCompilation: h => Array.from({ length: 8 }, (_, k) => C.graineDe('origine', h, k)) };
  const crapaud = biais => { const g = { ...B.reglerMembres(A0, { membrane: 0.5 }), imitation: 1 }; g.frequence = 0.25; g.cerveau[B.i2(B.SORTIES.emettre, B.CERVEAU.caches)] = biais; return g; };
  const capsDe = (G, lignee) => { const x = X.eprouver(Mx, { genome: G, lignee }, 'marais', null); return X.ficher(Mx, { genome: G, D: B.developper(G, L), lignee, id: lignee }, x, 'marais').capacites; };
  const leurreInne = capsDe(crapaud(3), 1).find(c => c.nom === 'leurre');
  const T = new Array(K.NP).fill(0); T[B.SORTIES.emettre * (B.CERVEAU.caches + 1) + B.CERVEAU.caches] = 4.5; Mx.traditions['2:marais'] = T;
  const leurreTransmis = capsDe(crapaud(-1.5), 2).find(c => c.nom === 'leurre');
  ok(leurreInne && leurreInne.origine === 'innée' && leurreTransmis && leurreTransmis.origine === 'transmise',
    `l'origine d'une capacité : le leurre câblé est « ${leurreInne ? leurreInne.origine : 'non révélé'} », le leurre de la tradition « ${leurreTransmis ? leurreTransmis.origine : 'non révélé'} »`);
}

titre('4. L\'écologie');
{
  const M1 = W.creerMonde({ graine: 3 }), M2 = W.creerMonde({ graine: 3 }), M3 = W.creerMonde({ graine: 4 });
  for (let i = 0; i < 20; i++) { W.cycle(M1); W.cycle(M2); W.cycle(M3); }
  ok(W.empreinteMonde(M1) === W.empreinteMonde(M2), `le même monde, au bit près : deux fois la graine 3, vingt cycles (${W.empreinteMonde(M1)})`);
  ok(W.empreinteMonde(M1) !== W.empreinteMonde(M3), 'une autre graine, un autre monde');
  // la prédation ne crée ni ne perd rien
  let bilan = null;
  for (let i = 0; i < 10; i++) bilan = W.cycle(M1).bilan;
  const perdus = M1.variantes.filter(v => !v.morte && v.bilan).reduce((s, v) => s + v.bilan.pris * v.D.m, 0) +
    M1.variantes.filter(v => v.morte && v.mort === M1.cycle && v.bilan).reduce((s, v) => s + v.bilan.pris * v.D.m, 0);
  ok(bilan.prises.proies > 0 && Math.abs(perdus - bilan.prises.proies) / bilan.prises.proies < 1e-9,
    `ce que les chasseurs prennent, les proies le perdent : ${bilan.prises.proies.toFixed(1)} kg pris, ${perdus.toFixed(1)} kg perdus`);
  // le tampon
  const lg = M1.lignees[0].id, zone = M1.variantes.find(v => !v.morte && v.lignee === lg).N.findIndex(n => n > 100);
  const r = W.cycle(M1, { pressions: [{ lignee: lg, zone, part: 0.5 }] });
  ok(Math.abs(r.bilan.tampon - 0.48) < 1e-9, `le tampon : un jeu qui veut prendre la moitié d'une population n'en prend que ${E.REGLES.tampon * 100} %`);
  // sans évolution, rien ne naît
  const S = W.creerMonde({ graine: 3, mode: 'sans_evolution' }), n0 = S.lignees.length;   // (les ancêtres : trois de la terre, et trois des eaux depuis le lot M)
  for (let i = 0; i < 30; i++) W.cycle(S);
  ok(S.variantes.length === n0 && S.lignees.length === n0 && n0 === (E.REGLES.fondateurs_eau && S.lieux ? 6 : 3), `sans évolution, aucune variante ni lignée nouvelle (${n0} ancêtres)`);
  // le monde V2 vit sur le moteur commun : ses variantes y sont des espèces, et ce que l'arène a mesuré fait leur capacité de prise
  {
    const Mx = W.creerMonde({ graine: 5 }); W.cycle(Mx);
    // (les espèces du moteur sont celles du dernier passage des populations : une variante morte après lui y est encore)
    const vivantes = Mx.variantes.filter(v => !v.morte);
    ok(Mx.pop && Mx.pop.especes[0] === Mx.insectesPop.e && Mx.pop.especes.slice(1).every(e => e.variante) && vivantes.every(v => Mx.pop.especes.includes(v._espece)),
      `le monde V2 vit sur le moteur des populations commun : ${Mx.pop.especes.length - 1} variantes et une guilde d'insectes y sont des espèces`);
    // deux jumelles, au même endroit, au même corps : l'une prend dans l'arène trois fois moins que l'autre. Dans un monde maigre (une
    // quête de 45 s par jour au lieu de 150) : quand la quête limite, prendre mieux fait vivre ; rassasiées, les deux se valent
    const queteAvant = E.REGLES.quete_jour; E.REGLES.quete_jour = 45;
    const v0 = Mx.variantes.find(v => !v.morte && v.lignee === 2), z = v0.N.indexOf(Math.max(...v0.N));
    const jumelle = (f, id) => {
      const evals = Object.fromEntries(Object.entries(v0.evals).map(([h, e]) => [h, { ...e, taux: { ...e.taux, jour: Object.fromEntries(Object.entries(e.taux.jour).map(([k, x]) => [k, x * f])), nuit: Object.fromEntries(Object.entries(e.taux.nuit).map(([k, x]) => [k, x * f])) } }]));
      const v = { ...v0, id, ne: Mx.cycle, evals, N: v0.N.map((n, i) => i === z ? 1000 : 0), pop: null, _espece: null, _sig: null };
      Mx.variantes.push(v); return v;
    };
    const bonne = jumelle(1, 90001), mauvaise = jumelle(0.3, 90002);
    // la carte et l'écologie seules, mois par mois (le cycle complet les réévaluerait dans l'arène, avec leur vrai génome)
    for (let k = 0; k < 12; k++) { P.pasCarte(Mx.carte, Mx.L, Mx.vivant); Mx.vivant = E.dynamique(Mx, []).vivant; }
    E.REGLES.quete_jour = queteAvant;
    ok(E.total(bonne) > 1.2 * E.total(mauvaise), `quand la quête limite, à corps égal et au même endroit, la variante qui prend trois fois plus dans l'arène finit l'année plus nombreuse (${Math.round(E.total(bonne))} contre ${Math.round(E.total(mauvaise))})`);
  }
  // LA QUÊTE PARTAGÉE (le correctif d'après le lot D) : l'arène ne mesure qu'un taux pour les plantes, si bien que la quête d'une semaine
  // est un temps que les mets végétaux se partagent. Une bête qui a toute une quête de 100 par mets, et une diète de feuilles (la
  // moitié), de graines et de fruits (un quart chacun)
  {
    const PO = require('./populations.js'), Wp = { quete: 'partagee' }, Wm = { quete: 'par_mets' };
    const d = { a: 1, jn: 0, e: { kJ: 0.3, diete: { feuilles: 0.5, graines: 0.25, fruits: 0.25, insectes: 0.2 }, capacite: () => 100 }, brut: {} };
    const p1 = PO.plafond(Wp, d, 'feuilles', null, 1000, 0);
    d.brut.feuilles = 60;
    const p2 = PO.plafond(Wp, d, 'graines', null, 1000, 1), m2 = PO.plafond(Wm, d, 'graines', null, 1000, 1), i2 = PO.plafond(Wp, d, 'insectes', null, 1000, 1);
    ok(Math.abs(p1 - 50) < 1e-9 && Math.abs(p2 - 40) < 1e-9 && m2 === 100,
      `la quête est un temps que les mets végétaux se partagent : d'abord chacun sa part selon la diète (${p1} de feuilles sur 100), puis, après 60 de feuilles, il reste ${p2} pour les graines (chaque mets avait toute la quête avant le correctif : ${m2})`);
    ok(i2 === 100, `les insectes, dont l'arène mesure le taux à part, gardent leur propre capacité (${i2}), quoi qu'on ait mangé de plantes`);
    // le correctif a son interrupteur : la quête par mets redonne le monde du lot D au kilogramme près (graine 1, cycle 3 : 77 374 kg)
    // (le monde du lot D : la petite carte, les cinq habitats, sans barrières ; le lot G ne l'a pas changé)
    // (et le lot H ne l'a pas changé non plus : la végétation de chaque habitat, sans lignées de plantes)
    const avant = E.REGLES.quete_mets, barr = E.REGLES.barrieres, flo = E.REGLES.flore; E.REGLES.quete_mets = 'par_mets'; E.REGLES.barrieres = false; E.REGLES.flore = 'production';
    let Mq; try { Mq = W.creerMonde({ graine: 1, mode: 'complet', lois: { carte: 'petite', habitats: 'cinq' } }); for (let i = 0; i < 3; i++) W.cycle(Mq); } finally { E.REGLES.quete_mets = avant; E.REGLES.barrieres = barr; E.REGLES.flore = flo; }
    const bq = Mq.historique[Mq.historique.length - 1].biomasse;
    ok(bq === 77374, `la quête par mets (l'ablation) redonne le monde du lot D au kilogramme près : ${bq} kg au cycle 3 de la graine 1`);
  }
  // LE COÛT DU SEXE : deux jumelles, au même corps, au même endroit, l'une sexuée (une bête sur deux est un mâle), l'autre non
  {
    // (sur la petite carte d'avant le lot G : ces étalons y ont été écrits, et le rampeur du continent mange déjà surtout des insectes)
    const Ms = W.creerMonde({ graine: 6, lois: { carte: 'petite', habitats: 'cinq' } }); W.cycle(Ms);
    const v0 = Ms.variantes.find(v => !v.morte && v.lignee === 2), z = v0.N.indexOf(Math.max(...v0.N));
    const jumelle = (sexe, id) => { const g = { ...B.copie(v0.genome), sexe }; const v = { ...v0, id, ne: Ms.cycle, genome: g, D: B.developper(g, Ms.L), N: v0.N.map((n, i) => i === z ? 1000 : 0), pop: null, _espece: null, _sig: null }; Ms.variantes.push(v); return v; };
    const sx = jumelle(1, 90011), asx = jumelle(0, 90012);
    for (let k = 0; k < 12; k++) { P.pasCarte(Ms.carte, Ms.L, Ms.vivant); Ms.vivant = E.dynamique(Ms, []).vivant; }
    ok(asx._espece.femelles === 1 && sx._espece.femelles === 0.5 && E.total(asx) > 1.2 * E.total(sx),
      `le coût du sexe : à corps égal et au même endroit, la jumelle qui se passe de mâles finit l'année plus nombreuse (${Math.round(E.total(asx))} contre ${Math.round(E.total(sx))})`);
    // les jeunes mangent selon leur corps de jeune : le jeune rampeur (5 g) prend plus d'insectes que l'adulte (40 g)
    const r = Ms.variantes.find(v => !v.morte && v.lignee === 1)._espece;
    ok(r.jeune && (r.jeune.diete.insectes || 0) > (r.diete.insectes || 0) + 0.1,
      `les jeunes ne mangent pas comme les adultes : le jeune rampeur (${(r.mJ * 1000).toFixed(0)} g dans le moteur, ${(B.developper(Ms.variantes.find(v => v.lignee === 1).genome, Ms.L, 0).m * 1000).toFixed(0)} g dans l'arène) tire ${Math.round((r.jeune.diete.insectes || 0) * 100)} % de sa diète des insectes, l'adulte ${Math.round((r.diete.insectes || 0) * 100)} %`);
  }
  // LA SPÉCIATION D'UNE LIGNÉE SEXUÉE : deux groupes de variantes qui ne se croisent plus se séparent, même au même endroit ; une
  // lignée sans sexe, dans le même cas, ne se sépare pas (ses deux parts vivent ensemble)
  {
    const fendre = sexe => {
      const Mf = W.creerMonde({ graine: 7 }); for (let k = 0; k < 2; k++) W.cycle(Mf);
      Mf.cycle = 60;
      const v0 = Mf.variantes.find(v => !v.morte && v.lignee === 2);
      let g = { ...B.copie(v0.genome), sexe }; for (let k = 0; k < 6; k++) g = B.muter(g, C.alea(700 + k), 4); g.sexe = sexe; v0.genome.sexe = sexe;
      const loin = { ...v0, id: 90021, ne: 0, genome: g, D: B.developper(g, Mf.L), N: v0.N.slice(), pop: null, _espece: null, _sig: null, evals: { ...v0.evals } };
      Mf.variantes.push(loin);
      return { ev: W.speciation(Mf), d: B.distance(v0.genome, g) };
    };
    const s = fendre(1), a = fendre(0);
    ok(s.d > W.REGLES.compatibilite && s.ev.some(e => e.type === 'speciation' && e.sexuee) && !a.ev.some(e => e.type === 'speciation'),
      `une lignée sexuée dont deux groupes ne se croisent plus (distance ${s.d.toFixed(2)}, au-delà de ${W.REGLES.compatibilite}) se sépare, au même endroit ; sans sexe, ses deux parts vivent ensemble et elle ne se sépare pas`);
  }
  // une extinction se voit
  const Z = W.creerMonde({ graine: 3 });
  for (const v of Z.variantes) if (v.lignee === 3) v.N = v.N.map(() => 0.1);
  const ev = W.cycle(Z).evenements;
  ok(ev.some(e => e.type === 'extinction' && e.lignee === 3), 'une lignée sans bêtes s\'éteint, et le journal le dit');
}

titre('4 ter. Le moteur des populations (populations.js)');
{
  const PO = require('./populations.js');
  // ses entrées : la loi de Nagy, le modèle de Miami, la durée du jour
  ok(Math.abs(PO.metabolisme('mammifere', 21.667) / 1000 - 7.35) < 0.1, `le métabolisme de terrain d'un chevreuil de 22 kg : ${(PO.metabolisme('mammifere', 21.667) / 1000).toFixed(2)} MJ par jour (Nagy 2005)`);
  const ir = require('./europe/europe.json').isle_royale.ile.normales, Tm = ir.t.reduce((x, y) => x + y) / 12, Pa = ir.p.reduce((x, y) => x + y);
  ok(Math.abs(PO.miami(Tm, Pa) - 893) / 893 < 0.05, `la production d'Isle Royale par le modèle de Miami : ${PO.miami(Tm, Pa).toFixed(0)} g/m²/an (la v1 : 893)`);
  ok(Math.abs(PO.jour(50, 172) - 16.1) < 0.2 && Math.abs(PO.jour(50, 355) - 7.9) < 0.2, `à 50° N, ${PO.jour(50, 172).toFixed(1)} h de jour le 21 juin, ${PO.jour(50, 355).toFixed(1)} h le 21 décembre (le disque du soleil à l'horizon, sans la réfraction)`);
  // un petit monde : un lieu, des proies et un chasseur
  const donnees = require('./europe/europe.json'), lieu = { ...donnees.lieux.find(l => l.type === 'foret'), voisins: [] };
  const sp = ['chevreuil', 'lievre-europe', 'loup', 'renard-roux'].map(id => ({ ...donnees.especes.find(e => e.id === id), cellules: null, habitats: [lieu.type] }));
  const W1 = PO.creer({ lieux: [lieu], especes: sp, vegetation: donnees.vegetation }, { graine: 4 }), W2 = PO.creer({ lieux: [lieu], especes: sp, vegetation: donnees.vegetation }, { graine: 4 });
  for (let k = 0; k < 30; k++) { PO.pas(W1); PO.pas(W2); }
  ok(JSON.stringify(PO.effectifs(W1)) === JSON.stringify(PO.effectifs(W2)), 'le moteur des populations est déterministe');
  ok(W1.mesures.tues[0] > 0 && W1.mesures.produit[2] > 0, 'les loups tuent des chevreuils, et font naître de la chair');
  const sansLoups = PO.creer({ lieux: [lieu], especes: sp.filter(e => e.id !== 'loup'), vegetation: donnees.vegetation }, { graine: 4 });
  for (let k = 0; k < 30; k++) PO.pas(sansLoups);
  ok(PO.effectifs(sansLoups)[0] > PO.effectifs(W1)[0], `sans loups, plus de chevreuils (${Math.round(PO.effectifs(sansLoups)[0])} contre ${Math.round(PO.effectifs(W1)[0])} au bout de 30 semaines)`);
  // LES MALADIES (le lot D) : un campagnol seul dans un lieu de forêt, à une densité donnée, un an
  {
    const camp = donnees.especes.find(e => e.id === 'campagnol-roussatre'), dD = PO.damuth(camp.masse_kg);
    const monde = (x, maladies, semaines) => { const W = PO.creer({ lieux: [lieu], especes: [{ ...camp, cellules: null, habitats: [lieu.type], densite_km2: x * dD }], vegetation: donnees.vegetation }, { graine: 5, maladies }); for (let k = 0; k < semaines; k++) PO.pas(W); return W; };
    const prev = W => W.I[0][0] / Math.max(1e-9, W.A[0][0] + W.J[0][0]);
    const dense = monde(4, true, 16), rare = monde(0.25, true, 16), an = monde(4, true, 52), sain = monde(4, false, 52);
    ok(prev(dense) > 0.01, `au-dessus du seuil, la maladie s'installe : à 4 fois la densité de Damuth, ${(100 * prev(dense)).toFixed(1)} % des campagnols sont malades au bout de 16 semaines`);
    ok(prev(rare) < 1e-4, `sous le seuil, elle ne s'installe pas : au quart de la densité de Damuth, ${(prev(rare) * 1e6).toFixed(1)} campagnols malades sur un million au bout de 16 semaines (le plancher : 1 ; la population, en grandissant, la fera venir)`);
    const nD = PO.effectifs(an)[0], nS = PO.effectifs(sain)[0];
    ok(nD < nS && an.mesures.morts.maladie[0] > 0, `elle tue : ${Math.round(nD)} campagnols au bout d'un an, contre ${Math.round(nS)} sans maladie, à départ égal (${Math.round(an.mesures.morts.maladie[0])} morts de la maladie)`);
    const m1 = PO.maladieDe(PO.preparerEspece({ ...camp })), m2 = PO.maladieDe(PO.preparerEspece({ ...donnees.especes.find(e => e.id === 'cerf-elaphe') }));
    ok(1 / m2.gamma > 4 * (1 / m1.gamma), `ses temps suivent ceux de l'hôte : un campagnol est malade ${(1 / m1.gamma).toFixed(0)} jours, un cerf ${(1 / m2.gamma).toFixed(0)}`);
  }
  // LES PLANTES QUI ÉVOLUENT (le lot D) : la sélection d'une végétation, sous un broutage imposé, cent ans
  {
    const prairie = { ...donnees.lieux.find(l => l.type === 'prairie'), voisins: [] };
    const sous = H => { const W = PO.creer({ lieux: [prairie], especes: [], vegetation: donnees.vegetation }, { graine: 6, plantes: 'evoluent' }), l = W.lieux[0];
      for (let k = 0; k < 5200; k++) { l.def.prodF = 1; l.def.mangeF = H; PO.evoluerPlantes(W); } return l.def.d; };
    const d0 = sous(0), d1 = sous(0.1), d6 = sous(0.6);
    ok(d6 > 0.5 && d0 < 0.05, `là où l'on broute beaucoup, les défenses montent : cent ans à 60 % de la pousse broutée, une défense moyenne de ${d6.toFixed(2)} ; sans broutage, ${d0.toFixed(3)}`);
    ok(d1 < 0.05, `se défendre coûte : à 10 % de la pousse broutée, la défense ne paie pas (${d1.toFixed(3)} au bout de cent ans ; le seuil : un tiers environ)`);
    // détoxifier : un lièvre qui détoxifie tire plus des feuilles défendues
    const lievre = donnees.especes.find(e => e.id === 'lievre-europe');
    const tire = detox => { const W = PO.creer({ lieux: [prairie], especes: [{ ...lievre, cellules: null, habitats: ['prairie'], detox }], vegetation: donnees.vegetation }, { graine: 6, plantes: 'evoluent', maladies: false });
      const l = W.lieux[0]; l.def.p.fill(0); l.def.p[l.def.p.length - 1] = 1; PO.defense(l);
      const mange = { e: 0, kg: 0 }; for (let k = 0; k < 4; k++) { PO.pas(W); l.def.p.fill(0); l.def.p[l.def.p.length - 1] = 1; PO.defense(l); }
      return W.mesures.parMets[0].feuilles / Math.max(1e-9, W.mesures.mange[0]); };
    const t0 = tire(0), t1 = tire(1);
    ok(t1 > 1.5 * t0, `détoxifier sert : devant des feuilles toutes défendues, un lièvre qui détoxifie en tire ${(t1 / t0).toFixed(2)} fois plus d'énergie par kilo mangé`);
  }
  // LES TOXINES dans le moteur (le lot D) : deux lièvres jumeaux, l'un toxique et voyant, et des renards ; un an
  {
    const prairie = { ...donnees.lieux.find(l => l.type === 'prairie'), voisins: [] }, lievre = donnees.especes.find(e => e.id === 'lievre-europe'), renard = donnees.especes.find(e => e.id === 'renard-roux');
    const W = PO.creer({ lieux: [prairie], especes: [{ ...lievre, id: 'lievre-toxique', cellules: null, habitats: ['prairie'], toxine: 1, contraste: 1.6 }, { ...lievre, cellules: null, habitats: ['prairie'] }, { ...renard, cellules: null, habitats: ['prairie'] }], vegetation: donnees.vegetation }, { graine: 8, maladies: false });
    for (let k = 0; k < 52; k++) PO.pas(W);
    const tT = W.mesures.tues[0], tN = W.mesures.tues[1];
    ok(tT < 0.1 * tN, `les chasseurs évitent une proie toxique qu'ils voient bien : en un an, les renards tuent ${Math.round(tT)} lièvres toxiques, contre ${Math.round(tN)} de leurs jumeaux`);
    const g = PO.preparerEspece({ ...lievre, graisse: 1 }), g0 = PO.preparerEspece({ ...lievre });
    ok(Math.abs(g.capRes / g0.capRes - 3) < 1e-9, 'une réserve de graisse entière triple ce que la bête peut mettre de côté');
  }
  // LA MATIÈRE (le lot D) : deux prairies, la seconde en aval de la première ; des lièvres dans la première ; un an
  {
    const prairie = donnees.lieux.find(l => l.type === 'prairie'), lievre = donnees.especes.find(e => e.id === 'lievre-europe');
    const deux = (apport0, betes) => {
      const W = PO.creer({ lieux: [{ ...prairie, id: 'a', voisins: [] }, { ...prairie, id: 'b', voisins: [] }], especes: betes ? [{ ...lievre, cellules: null, habitats: ['prairie'] }] : [], vegetation: donnees.vegetation }, { graine: 7, matiere: true, maladies: false });
      if (betes) { W.A[0][1] = 0; W.J[0][1] = 0; }
      const km2 = prairie.surface_km2;
      // chaque sol part de son équilibre sans bêtes (ce qui entre, sur la part que l'eau emporte)
      W.lieux[0].sol = { N: apport0 * km2 / 52 / 0.01, apport: apport0 * km2 / 52, lessivage: 0.01, aval: [[1, 1]], facteur: 1 };
      W.lieux[1].sol = { N: 1000 * km2 / 52 / 0.01, apport: 1000 * km2 / 52, lessivage: 0.01, aval: [[-1, 1]], facteur: 1 };
      W.solRef = { Ks: 2000 * km2, gRef: 0.5 };
      const n0 = PO.azoteTotal(W); let f0 = 0;
      for (let k = 0; k < 52; k++) { PO.pas(W); f0 += W.lieux[0].sol.facteur / 52; }
      return { W, n0, n1: PO.azoteTotal(W), f0 };
    };
    const x = deux(1000, true), B = x.W.bilanN, err = Math.abs((x.n1 - x.n0) - (B.entree - B.sortie + B.ecart)) / x.n1;
    ok(err < 1e-9, `la matière se conserve : en un an, l'azote des sols, des plantes, de la litière, de la charogne et des lièvres est ce qu'il était, plus ce que l'air et la roche ont apporté, moins ce que l'eau a emporté (à ${err.toExponential(1)} près ; ${(100 * B.ecart / x.n1).toFixed(4)} % pris au sol par des bêtes qui font de la chair avec leur graisse)`);
    const y = deux(1000, false);
    ok(y.W.lieux[1].sol.N > y.W.lieux[0].sol.N, `l'eau porte les nutriments vers l'aval : au bout d'un an, le sol de la prairie d'aval porte ${(y.W.lieux[1].sol.N / y.W.lieux[0].sol.N).toFixed(2)} fois l'azote de celle d'amont`);
    const pauvre = deux(100, false);
    ok(pauvre.f0 < 0.9 * y.f0, `un sol pauvre limite la pousse : à un apport dix fois moindre, la prairie d'amont pousse en moyenne à ${pauvre.f0.toFixed(2)} de ce que permet le climat, contre ${y.f0.toFixed(2)}`);
  }
  // le protocole : un étalon qui juge refuse de tourner si les cibles ont changé sans nouvelle version
  const PR = require('./protocole.js'), proto = JSON.parse(fs.readFileSync(PR.FICHIER, 'utf8'));
  ok(PR.empreinte(proto) === proto.empreinte, `le protocole est intact (version ${proto.version}, ${proto.empreinte.slice(0, 12)})`);
  proto.tests.stabilite.seuils.part = 0.5;
  ok(PR.empreinte(proto) !== proto.empreinte, 'déplacer une cible change l\'empreinte : l\'étalon le verrait');
}

titre('4 quater. Ce qui faisait exclure, corrigé (le lot I, I4)');
{
  // LES TERRITOIRES : un lièvre qui mangerait 40 % d'insectes, seul dans une prairie sans insectes ; un loup seul, sans proies ; un an.
  // Avec la limite sur toute la diète (comme jusqu'au lot M), le lièvre ne naît plus ; sur la chair mangée, il vit de feuilles et naît
  const PO = require('./populations.js'), donnees = require('./europe/europe.json'), prairie = { ...donnees.lieux.find(l => l.type === 'prairie'), voisins: [] };
  const lievre = { ...donnees.especes.find(e => e.id === 'lievre-europe'), id: 'lievre-insectivore', diete: { feuilles: 0.6, insectes: 0.4 } }, loup = donnees.especes.find(e => e.id === 'loup');
  const an = (e, territoires) => { const W = PO.creer({ lieux: [prairie], especes: [{ ...e, cellules: null, habitats: ['prairie'] }], vegetation: donnees.vegetation }, { graine: 9, maladies: false });
    W.territoires = territoires; for (let k = 0; k < 52; k++) PO.pas(W); return W.mesures.naissancesTot[0]; };
  const lD = an(lievre, 'diete'), lC = an(lievre, 'chair'), oD = an(loup, 'diete'), oC = an(loup, 'chair');
  ok(lD === 0 && lC > 0, `un omnivore qui vit de plantes se reproduit sans proies : sur la chair mangée, ${Math.round(lC)} lièvres naissent en un an ; sur toute la diète (jusqu'au lot M), ${Math.round(lD)}`);
  ok(oD === 0 && oC === 0, `un chasseur pur, sans proies, ne se reproduit pas, sous les deux règles (${Math.round(oC)} et ${Math.round(oD)} louveteaux)`);
  // LA DIÈTE : le chasseur ancestral, dont l'arène dit qu'il vit de chair ; on lui fait croire qu'il n'a mangé que des feuilles dans le
  // monde. Avec la diète de l'arène (comme jusqu'au lot M), rien ne change ; avec la diète mangée, il devient un brouteur, qui cherche
  // encore un peu de chair (le dixième de sa part de l'arène)
  {
    const Md = W.creerMonde({ graine: 5 }); W.cycle(Md);
    const v = Md.variantes.find(x => !x.morte && x.lignee === 3), chair = e => (e.diete.viande || 0) + (e.diete.insectes || 0) + (e.diete.charogne || 0);
    const av = E.REGLES.diete, cA = chair(E.especeDe(Md, v, Md.pop)); v.mange = { feuilles: 1 };
    const cA2 = chair(E.especeDe(Md, v, Md.pop)); E.REGLES.diete = 'mangee'; const cM = chair(E.especeDe(Md, v, Md.pop)); E.REGLES.diete = av; delete v.mange;
    ok(cA > 0.6 && cA2 === cA && cM < 0.15 * cA && cM > 0, `la diète suit ce qu'on mange : un chasseur que l'arène dit à ${(100 * cA).toFixed(0)} % de chair, qui n'a mangé que des feuilles dans le monde, n'en garde que ${(100 * cM).toFixed(0)} % (comme jusqu'au lot M : ${(100 * cA2).toFixed(0)} %)`);
  }
  // LA GUILDE DES INSECTES : un monde dont on vide les insectes, puis trois ans de carte et d'écologie, mois par mois. Avec la guilde
  // (son refuge sur sa biomasse de départ, et ceux de la région), ils reviennent, et croissent encore ; comme jusqu'au lot M, jamais
  const avant = E.REGLES.insectes, vider = mode => {
    E.REGLES.insectes = mode;
    const Mi = W.creerMonde({ graine: 6 }); W.cycle(Mi);
    const tot = () => Mi.insectesPop.A.reduce((a, b) => a + b, 0) + Mi.insectesPop.J.reduce((a, b) => a + b, 0), n0 = tot();
    Mi.insectesPop.A.fill(0); Mi.insectesPop.J.fill(0);
    const x = []; for (let k = 0; k < 36; k++) { P.pasCarte(Mi.carte, Mi.L, Mi.vivant); Mi.vivant = E.dynamique(Mi, []).vivant; if (k === 23 || k === 35) x.push(tot() / n0); }
    return x;
  };
  const g = vider('guilde'), p0 = vider('population'); E.REGLES.insectes = avant;
  ok(g[1] > 0.05 && g[1] > 1.5 * g[0] && p0[1] === 0, `une guilde d'insectes vidée revient : deux ans après, ${(100 * g[0]).toFixed(1)} % de ses insectes de départ, trois ans après, ${(100 * g[1]).toFixed(1)} % ; comme jusqu'au lot M, ${(100 * p0[1]).toFixed(0)} %`);
}

titre('5. Le compilateur');
{
  // les contrefactuels anatomiques : un corps à trois segments porteurs (l'ancêtre en a deux) ; sans aucun de ses membres, il ne
  // se déplace presque plus et prend moins ; le compilateur dit quelle structure est nouvelle
  {
    const A0 = inne(B.ancetres(C.alea(5))[1].genome), G3 = { ...B.copie(A0), segments: 3 }, st = B.structures(G3, A0);
    const g8 = Array.from({ length: 8 }, (_, i) => C.graineDe('anat', i)), gainDe = e => (e.gain.jour + e.gain.nuit) / 2;
    const tout = gainDe(K.evaluer(G3, 'plaine', L, [], g8)), sans = gainDe(K.evaluer(G3, 'plaine', L, [], g8, { Dcorps: B.developper(G3, L, 1, { sans: new Set(st.flatMap(s => s.ids)) }) }));
    ok(st.length === 3 && st.filter(s => s.nouvelle).length === 1 && st.find(s => s.nouvelle).cle === 'membres-3-3' && sans < 0.8 * tout,
      `les contrefactuels anatomiques : un brouteur à trois segments porteurs a trois structures, dont une nouvelle (${st.find(s => s.nouvelle).quoi}) ; sans aucun membre, il prend ${Math.round((1 - sans / tout) * 100)} % de moins`);
  }
}
{
  const M = W.creerMonde({ graine: 3 });
  for (let i = 0; i < 25; i++) W.cycle(M);
  const inst = X.instantane(M), texte = JSON.stringify(inst);
  ok(!/"cerveau"\s*:/.test(texte), 'l\'instantané ne contient aucun réseau de neurones : les cerveaux restent dans Orvane');
  ok(inst.lignees.every(l => l.fiches.length && l.fiches.every(f => f.regles && f.fidelite && f.anatomie)), 'chaque lignée publie des fiches : anatomie, régime, règles exécutables, fidélité');
  // une bête sans membrane : muette ou non, elle fait la même chose ; le compilateur ne lui prête aucune émission
  const v = M.variantes.find(x => !x.morte);
  const G = B.reglerMembres(v.genome, { membrane: 0 });
  const h = Object.keys(v.evals)[0], comm = M.communautes[h] || [], g8 = M.scenariosCompilation(h);
  const base = K.evaluer(G, h, L, comm, g8), muet = K.evaluer(G, h, L, comm, g8, { muet: true });
  ok(JSON.stringify(base.scenarios) === JSON.stringify(muet.scenarios), 'un contrefactuel sans effet rend exactement la même expérience (les scénarios sont appariés)');
  const fids = inst.lignees.flatMap(l => l.fiches.map(f => f.fidelite.ratio));
  ok(fids.every(Number.isFinite), `la fidélité des règles compilées est mesurée pour chaque fiche (${fids.map(x => x.toFixed(2)).join(', ')})`);
  // le traducteur : jouer, se replier, signaler
  const fiche = { anatomie: B.anatomie(v.genome, L), capacites: [
    { nom: 'grimpe aux parois', primitives: ['exercer_force', 'adherer'] },
    { nom: 'écholocation', primitives: ['emettre(son)', 'recevoir(son)', 'orienter(force)'] },
    { nom: 'quelque chose d\'inédit', primitives: ['exercer_force', 'teleporter'] }] };
  const cote = T.incarner(fiche, T.PROFILS.cote), dessus = T.incarner(fiche, T.PROFILS.dessus);
  ok(cote.joue.length === 2 && cote.incompatibles.length === 1, 'un jeu vu de côté joue la paroi et l\'écho, et signale ce qu\'il ne sait pas faire');
  ok(dessus.replis.some(r => r.capacite === 'grimpe aux parois') && dessus.joue.some(j => j.capacite === 'écholocation'), 'un jeu sans relief prend son repli pour la paroi');
  // les comportements observés, sur des bêtes écrites à la main pour l'essai
  const Mx = { L, communautes: {}, scenariosCompilation: h => Array.from({ length: 8 }, (_, k) => C.graineDe('observer', h, k)) };
  const A0 = inne(B.ancetres(C.alea(5))[0].genome);
  const fuitEcho = B.reglerSens(B.reglerMembres(A0, { membrane: 0.6 }), { oreilles: 0.8 });
  fuitEcho.cerveau[B.i1(0, 8)] = -4; fuitEcho.cerveau[B.i1(0, 10)] = 4; fuitEcho.cerveau[B.i2(3, B.CERVEAU.caches)] = 3;   // elle émet, et l'écho la repousse
  const o1 = X.observer('plaine', X.eprouver(Mx, { genome: fuitEcho }, 'plaine', A0));
  ok(o1.some(o => o.cle === 'contre-emploi:émettre'), `une bête que son propre écho éloigne de sa nourriture : « à contre-emploi » (émettre) — ${(o1.find(o => o.cle === 'contre-emploi:émettre') || {}).preuve || 'non vu'}`);
  const pousse = B.copie(A0); pousse.cerveau = pousse.cerveau.map(() => 0); pousse.cerveau[B.i2(0, B.CERVEAU.caches)] = 3;   // toujours vers la droite, là où est la paroi
  const o2 = X.observer('foret', X.eprouver(Mx, { genome: pousse }, 'foret', A0));
  ok(o2.some(o => o.cle === 'pres:paroi'), `une bête qui va toujours vers la paroi : « se tient près d'un repère » — ${(o2.find(o => o.cle === 'pres:paroi') || {}).preuve || 'non vu'}`);
  const o3 = X.observer('foret', X.eprouver(Mx, { genome: A0 }, 'foret', A0));
  ok(!o3.length, 'l\'ancêtre comparé à lui-même : rien d\'observé');
  // un corps contrefactuel grandit dans le milieu de la bête (un défaut trouvé au lot D : il grandissait dans un milieu neutre, et
  // chez une bête plastique, l'effet du milieu passait pour celui du tissu). Au froid et sans chasseur, retirer le pigment d'une
  // bête plastique ne change rien à ce qu'elle vit, au bit près
  const plas = B.copie(A0); for (const r of plas.regulateurs) r.liens.push(0);
  plas.regulateurs.push({ w0: 0, wx: 0, ws: 0, we: -1, liens: new Array(plas.regulateurs.length + 1).fill(0), effet: { volume: 0.6, pigment: 0.8 } });
  const Mf = { ...Mx, conditions: { plaine: { ...M.conditions.plaine, temperature: -5 } } };
  const xp = X.eprouver(Mf, { genome: plas, lignee: 0 }, 'plaine', A0), sp = xp.anat.find(s => s.cle === 'tissu-pigment');
  ok(B.plasticite(plas, L) > 0.5 && sp && JSON.stringify(sp.ev.scenarios) === JSON.stringify(xp.base.scenarios),
    `une bête plastique (${B.plasticite(plas, L)}) au froid, sans chasseur : sans son pigment, elle vit exactement la même chose (le corps contrefactuel grandit dans son milieu)`);
}

titre('5 bis. Le compilateur du lot E : signatures, séquences, arbres, épreuves hors échantillon');
{
  // LA SIGNATURE, sur des expériences écrites à la main : sourde, la bête prend moitié moins la nuit ; son ancêtre, rien
  const sc = (j, n) => Array.from({ length: 8 }, (_, i) => ({ jour: j * (1 + 0.01 * i), nuit: n * (1 + 0.01 * ((i * 3) % 8)), mortJ: false, mortN: false }));
  const base = { scenarios: sc(1, 1) }, cf = Object.fromEntries(X.CONTREFACTUELS.map(k => [k, { scenarios: sc(1, 1) }])); cf.sourd = { scenarios: sc(1, 0.5) };
  const sig = X.signature(base, cf), lu = X.lireSignature(sig, X.signature(base, Object.fromEntries(X.CONTREFACTUELS.map(k => [k, { scenarios: sc(1, 1) }]))), [], []);
  const lu2 = X.lireSignature(sig, [], [{ nom: 'ouïe nocturne' }], []);
  ok(sig.length === 1 && sig[0].cle === 'sourd@nuit' && sig[0].effet === -0.5 && lu[0].nouvelle && !lu[0].nommee && lu2[0].nommee,
    `la signature : sourde, elle prend ${-sig[0].effet * 100} % de moins la nuit ; l'ancêtre ne le fait pas (une dépendance nouvelle), et sans le catalogue rien ne la nomme ; si le catalogue y voit une ouïe nocturne, elle est nommée`);
  // LES SÉQUENCES, sur des films écrits à la main : elle court, bondit, saisit (et prend), attend ; l'ancêtre court, attend (et prend)
  const film = (motif, prise) => { const actes = [], prises = []; for (let r = 0; r < 20; r++) for (const [a, n] of motif) { for (let i = 0; i < n; i++) { if (a === prise && i === 0) prises.push(actes.length); actes.push(a); } } return { actes, prises }; };
  const en = K.enchainements([film([[1, 5], [0, 1], [5, 2], [6, 3]], 5)]), enA = K.enchainements([film([[1, 5], [6, 3]], 6)]);
  const st = X.strategies(en, enA), bs = st.find(q => q.actes === 'bondir → saisir');
  ok(bs && bs.nouvelle && bs.rapport >= 2 && bs.avant_prise === 20, `les séquences : « bondir → saisir » finit ${bs ? bs.avant_prise : 0} fois sur ${bs ? bs.fois : 0} là où elle prend (${bs ? bs.rapport : 0} fois le hasard) ; l'ancêtre ne l'enchaîne pas`);
  // noter les actes ne change rien à ce que la bête vit
  const A0 = inne(B.ancetres(C.alea(5))[0].genome), g8 = Array.from({ length: 8 }, (_, k) => C.graineDe('lot-e', k));
  const e1 = K.evaluer(A0, 'plaine', L, [], g8), e2 = K.evaluer(A0, 'plaine', L, [], g8, { actes: true });
  ok(JSON.stringify(e1.scenarios) === JSON.stringify(e2.scenarios) && e2.enchainements.runs > 0, `noter les actes ne change rien à l'expérience (${e2.enchainements.runs} actes, ${e2.enchainements.prises} prises)`);
  // L'ARBRE : un pilote qui émet dans le noir et va à droite à la lumière ; l'arbre le dit en deux feuilles, et le rejoue au bit près
  const pilote = (e, f, ar) => ar.lumiere < 0.15 ? { gx: 0, gy: 0, acc: false, emet: 1, creuse: false, saisit: false } : { gx: 1, gy: 0, acc: false, emet: 0, creuse: false, saisit: false };
  const ep = K.evaluer(A0, 'plaine', L, [], g8, { pilote, noter: true }), ab = X.arbre(ep.table), er = K.evaluer(A0, 'plaine', L, [], g8, { table: ab.table });
  const gp = (ep.gain.jour + ep.gain.nuit) / 2, gr = (er.gain.jour + er.gain.nuit) / 2;
  ok(ab.feuilles.length === 2 && ab.feuilles.some(f => f.si === 'dans le noir' && f.fait === 'émet') && ab.feuilles.some(f => f.si === 'à la lumière' && f.fait === 'va à droite') && gr === gp,
    `l'arbre d'un pilote écrit à la main : ${ab.feuilles.map(f => `${f.si} → ${f.fait}`).join(' ; ')} ; rejoué, il prend exactement ce que prend le pilote`);
}
{
  // LES ÉPREUVES HORS ÉCHANTILLON : d'autres scénarios que ceux de la compilation ; une prétention fabriquée ne se réplique pas, une vraie
  // se réplique
  const M = W.creerMonde({ graine: 3 }), h = 'plaine';
  const a = new Set(M.scenariosCompilation(h)), b = M.scenariosHors(h);
  ok(b.length === 8 && b.every(g => !a.has(g)), 'les épreuves hors échantillon ont huit scénarios à elles, qu\'aucune compilation ne voit');
  const Mx = { L, communautes: {}, scenariosCompilation: hh => Array.from({ length: 8 }, (_, k) => C.graineDe('observer', hh, k)), scenariosHors: hh => Array.from({ length: 8 }, (_, k) => C.graineDe('hors', hh, k)) };
  const A0 = inne(B.ancetres(C.alea(5))[0].genome);
  const fuitEcho = B.reglerSens(B.reglerMembres(A0, { membrane: 0.6 }), { oreilles: 0.8 });
  fuitEcho.cerveau[B.i1(0, 8)] = -4; fuitEcho.cerveau[B.i1(0, 10)] = 4; fuitEcho.cerveau[B.i2(3, B.CERVEAU.caches)] = 3;
  const v = { genome: fuitEcho, D: B.developper(fuitEcho, L) }, x = X.eprouver(Mx, v, 'plaine', A0), obs = X.observer('plaine', x).filter(o => o.cle === 'contre-emploi:émettre');
  const faux = [{ nom: 'leurre' }];
  const r = X.repliquer(v, x, 'plaine', v.D, { caps: faux, sig: [], structures: [], obs, strats: [] });
  ok(faux[0].replique === false && obs.length && obs[0].replique === true && r.pretentions === 2 && r.repliquees === 1,
    `hors échantillon, un leurre prêté à une bête qui ne leurre pas ne se réplique pas ; l'écho qui la dessert se réplique (${obs[0] ? obs[0].preuve : '—'})`);
}
{
  // LE COMPILATEUR NE CHANGE PAS LE MONDE : le même monde, avec tous les mécanismes du lot E ou sans aucun, au kilogramme près
  const Mon = W.creerMonde({ graine: 3 }), Moff = W.creerMonde({ graine: 3, regles: { compilateur: { signatures: false, sequences: false, arbres: false, horsEchantillon: false } } });
  for (let i = 0; i < 26; i++) { W.cycle(Mon); W.cycle(Moff); }
  const bOn = Mon.historique.map(x => x.biomasse).join(','), bOff = Moff.historique.map(x => x.biomasse).join(',');
  const f = X.instantane(Mon).lignees.flatMap(l => l.fiches), fOff = X.instantane(Moff).lignees.flatMap(l => l.fiches);
  ok(bOn === bOff, `le compilateur du lot E ne change rien au monde : avec ou sans ses mécanismes, la même biomasse à chaque cycle (${Math.round(Mon.historique[25].biomasse / 1000)} t au cycle 26)`);
  ok(X.CONTRAT === 'orvane-v2/1.5' && f.length && f.every(x => x.signature && x.arbre && x.replication && x.phrase && Array.isArray(x.strategies)) && fOff.every(x => !x.signature && !x.arbre && !x.replication),
    `les fiches (le lot E, le contrat 1.0) portent la signature, l'arbre, les stratégies, les réplications et une phrase ; sans les mécanismes, rien de cela (« ${f[0] ? f[0].phrase : ''} »)`);
}
{
  // sur une bête évoluée (l'état de fin d'une série du lot D, un monde de mise au point) : la signature retrouve ce que le catalogue
  // nomme, et l'épreuve hors échantillon le confirme
  const S = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'resultats', 'graine-1.etat.json'), 'utf8')), lg = S.lignees.find(l => l.nom === 'Sofamo');
  const Ls = P.lois(S.lois || {}), Ms = { L: Ls, mode: S.mode, communautes: S.communautes, conditions: S.conditions, traditions: {},
    scenariosCompilation: hh => Array.from({ length: 8 }, (_, k) => C.graineDe(S.graine, 'compilation', hh, k)), scenariosHors: hh => Array.from({ length: 8 }, (_, k) => C.graineDe(S.graine, 'hors-echantillon', hh, k)) };
  const v = { id: lg.variante, lignee: lg.id, genome: lg.genome, D: B.developper(lg.genome, Ls, 1, { env: B.milieu(S.conditions[lg.habitat].temperature) }) };
  const fi = X.ficher(Ms, v, X.eprouver(Ms, v, lg.habitat, S.ancetres[lg.famille]), lg.habitat), d = (fi.signature || []).find(q => q.cle === 'sansSaut@jour');
  ok(d && d.nommee && fi.capacites.some(c => c.nom === 'casse des noix en sautant dessus' && c.replique), `Sofamo (lot D) : la signature a « sans bondir, le jour » (${d ? d.effet : '—'}), que le catalogue nomme « casse des noix en sautant dessus », et qui se réplique hors échantillon`);
}

(async () => {
titre('5 ter. Le contrat (orvane-v2/1.5)');
{
  const Ct = require('./contrat.js'), fs = require('fs'), path = require('path');
  // ce que publie un monde suit le schéma ; les séries du lot E (0.5) se migrent et le suivent aussi
  const M = W.creerMonde({ graine: 3 }); for (let i = 0; i < 26; i++) W.cycle(M);
  const I = X.instantane(M), v = Ct.valider(I), vj = Ct.valider(JSON.parse(JSON.stringify(I)));
  ok(X.CONTRAT === Ct.VERSION && v.ok && vj.ok, `l'instantané d'un monde suit le schéma du contrat ${Ct.VERSION}, avant et après son passage en JSON${v.ok ? '' : ' — ' + v.erreurs.slice(0, 3).join(' ; ')}`);
  // (l'instantané de chaque série du lot E : la série entière est restée dans Fourretout, resultats/laisses.json ; son instantané, ici)
  const series = [1, 2, 3].map(g => { const f = path.join(__dirname, 'resultats', 'lot-e', `graine-${g}`);
    return fs.existsSync(f + '.json') ? JSON.parse(fs.readFileSync(f + '.json', 'utf8')).instantane : JSON.parse(fs.readFileSync(f + '.instantane.json', 'utf8')); });
  ok(series.every(x => x.contrat === 'orvane-v2/0.5' && Ct.valider(Ct.migrer(x)).ok), 'les instantanés 0.5 des séries du lot E se migrent en 1.0 et suivent le schéma');
  let ancien = null; try { Ct.migrer({ contrat: 'orvane-v2/0.4' }); } catch (e) { ancien = e.message; }
  ok(ancien && Ct.compatible('orvane-v2/1.3') && !Ct.compatible('orvane-v2/2.0') && !Ct.compatible('autre/1.0'), `les versions : un traducteur écrit pour 1.0 lit 1.3, pas 2.0 ; un instantané 0.4 ne se migre pas (« ${ancien} »)`);
  // un instantané abîmé ne passe pas, et l'erreur dit où
  const abime = JSON.parse(JSON.stringify(I)); delete abime.lignees[0].fiches[0].regles; abime.lignees[0].fiches[0].arbre.feuilles[0].part = 2;
  const va = Ct.valider(abime);
  ok(!va.ok && va.erreurs.some(e => e.includes('/lignees/0/fiches/0/regles')) && va.erreurs.some(e => e.includes('/arbre/feuilles/0/part')), `un instantané abîmé ne passe pas, et l'erreur dit où : ${va.erreurs.slice(0, 2).join(' ; ')}`);
  // les schémas écrits dans contrat/ sont ceux du code
  const lu = f => JSON.parse(fs.readFileSync(path.join(__dirname, 'contrat', f), 'utf8'));
  const vC = Ct.VERSION.split('/')[1];
  ok(JSON.stringify(lu(`instantane-${vC}.schema.json`)) === JSON.stringify(Ct.INSTANTANE) && JSON.stringify(lu(`pressions-${vC}.schema.json`)) === JSON.stringify(Ct.PRESSIONS) && Ct.valider(lu('exemple-instantane.json')).ok,
    'les schémas de contrat/ sont ceux du code (node v2/contrat.js --ecrire), et l\'instantané d\'exemple les suit');
  // LES PRESSIONS : ce qui passe, ce qui est refusé, et pourquoi
  const lg = I.lignees[0].id, nz = I.carte.zones.length;
  const msg = ps => ({ contrat: Ct.VERSION, cycle: I.cycle, jeu: 'essai', pressions: ps });
  const r = Ct.lirePressions(msg([{ type: 'prelevement', lignee: lg, zone: 3, part: 0.015 }, { type: 'prelevement', lignee: lg, zone: 3, part: 0.015 },
    { type: 'prelevement', lignee: 9999, zone: 3, part: 0.01 }, { type: 'prelevement', lignee: lg, zone: nz, part: 0.01 }]), I);
  const r2 = Ct.lirePressions(msg([{ type: 'prelevement', lignee: lg, zone: 3, part: 1.5 }]), I), r3 = Ct.lirePressions({ ...msg([]), contrat: 'orvane-v2/2.0' }, I);
  ok(r.pressions.length === 1 && Math.abs(r.pressions[0].part - 0.03) < 1e-12 && r.refusees.length === 2 && r2.pressions.length === 0 && r2.refusees.length === 1 && r3.refusees.length === 1,
    `les pressions : deux prélèvements sur la même lignée et la même zone se réunissent ; une lignée morte, une zone qui n'existe pas, une part au-delà de 1, un autre contrat sont refusés (${r.refusees.map(x => x.raison).join(' ; ')})`);
  // le tampon : pour une lignée et une zone, au plus 2 % par cycle, toutes les pressions ensemble
  const Mp = W.creerMonde({ graine: 3 }); for (let i = 0; i < 3; i++) W.cycle(Mp);
  const lp = Mp.lignees[0].id, zp = Mp.variantes.find(x => !x.morte && x.lignee === lp).N.findIndex(n => n > 100);
  const rb = W.cycle(Mp, { pressions: [{ lignee: lp, zone: zp, part: 0.015 }, { lignee: lp, zone: zp, part: 0.015 }] });
  ok(Math.abs(rb.bilan.tampon - 0.01) < 1e-9, `le tampon vaut pour toutes les pressions ensemble : deux jeux qui veulent 1,5 % chacun d'une même population en prennent 2 % en tout (${(rb.bilan.tampon * 100).toFixed(1)} % refusés)`);
  // (la 1.5) les dix actions, comptées, par le tampon : ce que la population a vécu ; un message renvoyé ne compte qu'une fois
  const m5 = { contrat: Ct.VERSION, cycle: I.cycle, jeu: 'essai', compte: 'c1', id: 'essai-1', pressions: [{ type: 'blessure', lignee: lg, zone: 3, n: 2, moyen: 'feu' }, { type: 'rencontre', lignee: lg, zone: 3, n: 10 }, { type: 'nourrissage', lignee: lg, zone: 3, n: 4 }] };
  const r5 = Ct.lirePressions(m5, I), r5b = Ct.lirePressions(m5, I, r5.etat), v5 = r5.vecu[lg + ':3'];
  ok(v5 && v5.blessures === 2 && v5.dispositif === 2 && v5.rencontres === 10 && v5.nourrissages === 4 && !r5.refusees.length && r5b.refusees.some(x => /déjà lu/.test(x.raison)) && !Object.keys(r5b.vecu).length,
    `la 1.5 : des blessures au feu, des rencontres, des nourrissages, comptés, deviennent ce que la population a vécu (${v5 ? `${v5.blessures} blessures, ${v5.dispositif} par le feu, ${v5.rencontres} rencontres, ${v5.nourrissages} nourrissages` : '—'}) ; le même message renvoyé ne compte qu'une fois`);
  const Im = JSON.parse(JSON.stringify(I)); Im.lignees[0].memoire = [{ zone: 3, habitat: 'plaine', cycle: I.cycle, exposition: 0.4, mefiance: 0.3, habituation: 0, attrait: 0, traque: 0, neophobie: 0.6, agressivite: 0, attitude: null, epreuves: 96, jeune: { mefiance: 0.1 } }];
  const Ib = JSON.parse(JSON.stringify(Im)); Ib.lignees[0].memoire[0].mefiance = 1.5;
  ok(Ct.valider(Im).ok && !Ct.valider(Ib).ok, 'la 1.5 : la mémoire d\'un troupeau suit le schéma ; une méfiance au-delà de 1 ne passe pas');
}

titre('5 quater. Le joueur dans l\'arène et le tampon des jeux (le lot J : J0, J4)');
{
  // LE JOUEUR (arene.js, ajouterJoueur) : un mandataire de 70 kg, qui ne tire aucun hasard. Des bêtes pilotées à la main (pour l'essai
  // seulement) : l'une reste où elle est, l'autre fuit le joueur, la dernière va vers lui
  const Tp = require('./tampon.js');
  const anc = B.ancetres(C.alea(5)), Gj = inne({ ...B.aLaMasse(anc[0].genome, 1), vegetal: 0.8 }), Dj = B.developper(Gj, L), g6 = Array.from({ length: 6 }, (_, i) => C.graineDe('joueur', i));
  const joueurDe = ar => ar.mandataires.find(m => m.role === 'joueur');
  const pilote = sens => (e, f, ar) => { const j = joueurDe(ar); return { gx: sens * Math.sign(f.x - j.corps.x), gy: 0, acc: false, emet: 0, creuse: false, saisit: false }; };
  const somme = (fait, pil) => g6.reduce((s, g) => { const j = K.experience(Gj, Dj, 'plaine', L, [], g, false, { pilote: pil, joueur: { fait } }).st.joueur; for (const k in j) s[k] = (s[k] || 0) + j[k]; return s; }, {});
  const reste = somme('frappe', pilote(0)), fuit = somme('frappe', pilote(1)), vient = somme('nourrit', pilote(-1)), loin = somme('nourrit', pilote(1));
  ok(reste.coups >= 6 * 10 && fuit.coups < reste.coups, `un joueur qui frappe : une bête qui reste où elle est reçoit ${reste.coups} coups en 6 expériences (un par seconde au contact), une bête qui le fuit, acculée au bord de l'arène, ${fuit.coups}`);
  ok(vient.appats > 0 && loin.appats < vient.appats, `un joueur qui nourrit : une bête qui vient à lui prend ${vient.appats} appâts en 6 expériences, une bête qui le fuit ${loin.appats}`);
  // (le lot K) de loin : un coup toutes les trois secondes à une bête qu'il voit (un lot de Lisière, moyen « distance », arrêtait l'arène)
  const tir = somme('tir', pilote(0));
  ok(tir.coups > 0 && tir.coups < reste.coups, `un joueur qui tire de loin : une bête qui reste où elle est reçoit ${tir.coups} coups en 6 expériences (un toutes les trois secondes)`);
  const ap = somme('approche', pilote(0)), rien = somme('reste', pilote(0));
  ok(ap.d / ap.n < rien.d / rien.n && ap.coups === 0, `un joueur qui approche et ne fait rien : il vient à ${(ap.d / ap.n).toFixed(2)} m en moyenne d'une bête qui reste là (${(rien.d / rien.n).toFixed(2)} m s'il ne bouge pas), sans un coup`);
  const immobile = () => ({ gx: 0, gy: 0, acc: false, emet: 0, creuse: false, saisit: false });
  const x0 = K.experience(Gj, Dj, 'plaine', L, [], 7, false, { pilote: immobile }), x1 = K.experience(Gj, Dj, 'plaine', L, [], 7, false, { pilote: immobile, joueur: null });
  ok(JSON.stringify(x0.st) === JSON.stringify(x1.st) && x0.st.joueur === null, 'sans joueur, l\'expérience est la même au bit près (le monde par défaut garde son empreinte)');
  // LE TAMPON (tampon.js : les règles de la v1, reprises)
  const I = { lignees: [{ id: 4, zones: [0, 1000, 50000] }, { id: 7, zones: [200, 0, 0] }], carte: { zones: [{}, {}, {}] } };
  const m1 = { contrat: 'orvane-v2/1.5', cycle: 10, jeu: 'lisiere', id: 'a1', compte: 'c1', pressions: [{ type: 'blessure', lignee: 4, zone: 1, n: 50, moyen: 'feu' }, { type: 'prelevement', lignee: 4, zone: 1, n: 100 },
    { type: 'vol', lignee: 4, zone: 1, n: 1 }, { type: 'rencontre', lignee: 9, zone: 1, n: 1 }, { type: 'rencontre', lignee: 4, zone: 9, n: 1 }, { type: 'rencontre', lignee: 4, zone: 1, n: 20000 }, { type: 'rencontre', lignee: 4, zone: 1, n: -1 }] };
  const m2 = { contrat: 'orvane-v2/1.5', cycle: 10, jeu: 'lisiere', id: 'a2', compte: 'c2', pressions: [{ type: 'rencontre', lignee: 4, zone: 1, n: 600 }] };
  const r = Tp.agreger([m1, m2, m1, null, { pressions: 3 }], I), v = r.vecu['4:1'];
  ok(v.blessures === 3 && v.prises === 4 && Math.abs(v.dispositif - 50 * 7 / 150) < 0.01 && r.pressions.length === 1 && Math.abs(r.pressions[0].part - 0.03) < 1e-12,
    `un compte ne fait compter que ce que la v1 lui laisse : 50 blessures au feu → ${v.blessures}, 100 bêtes prises → ${v.prises} pour la mémoire et 30 retirées (${r.pressions[0].part * 100} % de 1 000)`);
  ok(v.rencontres === 60 && v.comptes === 2, `l'activité d'un compte ramenée à l'activité normale : 600 rencontres comptent pour ${v.rencontres}`);
  ok(r.doublons === 1 && r.rejetes.pressions === 5 && r.rejetes.messages === 2 && Tp.agreger([m1], I, r.etat).doublons === 1,
    `un message renvoyé ne compte qu'une fois, même au cycle suivant ; une action inconnue, une lignée morte, une zone hors de la carte, un compte de 20 000 ou de −1, un message qui n'en est pas un sont écartés et comptés (${Object.keys(r.rejetes.raisons).join(' ; ')})`);
  const M2 = []; for (let i = 0; i < 10; i++) M2.push({ jeu: 'A', compte: 'a' + i, pressions: [{ type: 'rencontre', lignee: 4, zone: 1, n: 60 }] });
  for (let i = 0; i < 100; i++) M2.push({ jeu: 'B', compte: 'b' + i, pressions: [{ type: 'rencontre', lignee: 4, zone: 1, n: 60 }] });
  const vB = Tp.agreger(M2, I).vecu['4:1'];
  ok(vB.rencontres === 3600 && vB.jeux === 2, `un jeu ne fait pas seul la mémoire d'une population que d'autres montrent : 100 comptes d'un jeu et 10 d'un autre, ${vB.rencontres} rencontres au lieu de 6 600 (le plus gros ramené à son plancher, 3 000)`);
  const ancien = Tp.agreger([{ contrat: 'orvane-v2/1.4', cycle: 10, jeu: 'vieux', pressions: [{ type: 'prelevement', lignee: 4, zone: 2, part: 0.01 }, { type: 'prelevement', lignee: 4, zone: 2, part: 0.005 }] }], I);
  ok(ancien.pressions.length === 1 && Math.abs(ancien.pressions[0].part - 0.015) < 1e-12, 'un message des contrats 1.0 à 1.4 (des parts, sans compte) garde les règles d\'avant : ses parts réunies (1,5 %), puis les 2 % du monde');
  const lib = Tp.agreger([{ jeu: 'L', compte: 'x', pressions: [{ type: 'liberation', lignee: 4, zone: 1, n: 100 }] }], I).liberations;
  ok(lib.length === 1 && lib[0].n === 20, `des bêtes rendues : au plus 30 par compte, et 2 % de la population (${lib[0].n} sur 1 000)`);
}

titre('5 quinquies. La peur et l\'attrait appris en une fois, les troupeaux des joueurs, la mémoire mesurée (le lot J : J2, J3)');
{
  const Me = require('./memoire.js');
  const anc = B.ancetres(C.alea(5)), Gp = { ...B.aLaMasse(anc[0].genome, 1), vegetal: 0.8 }, Dp = B.developper(Gp, L), pl = Dp.plasticite;
  const g8 = Array.from({ length: 8 }, (_, i) => C.graineDe('peur', i));
  const vie = (fait, va0, graines = g8.slice(0, 1)) => { let w = Float64Array.from(Gp.cerveau), va = va0 || [0, 0, 0, 0];
    for (const g of graines) for (const nuit of [false, true]) { const r = K.experience(Gp, Dp, 'plaine', L, [], g, nuit, { apprendre: pl, poids: w, garder: true, peur: true, valeurs: va, joueur: fait ? { fait } : null }); w = r.poids; va = r.valeurs; }
    return { w, va }; };
  const frappee = vie('frappe'), nourrie = vie('nourrit', null, g8.slice(0, 4)), sans = vie(null);
  ok(frappee.va[1] < -0.2 && Math.abs(sans.va[1]) < 1e-9, `frappée par un joueur pendant une enfance (deux expériences), elle craint ce qui est grand (sa valeur ${frappee.va[1].toFixed(2)}) ; sans joueur, rien de grand ne lui arrive (${sans.va[1].toFixed(2)})`);
  ok(nourrie.va[0] > 0.05, `nourrie, elle recherche ce qui est petit (les appâts, et ce qu'elle mange) : sa valeur ${nourrie.va[0].toFixed(2)}`);
  const eteinte = vie('approche', [0, -0.8, 0, 0], g8.slice(0, 4));
  ok(eteinte.va[1] > -0.8 && eteinte.va[1] < 0, `l'extinction : ce qu'elle voit sans qu'il arrive rien perd sa valeur, lentement (un grand corps qui ne fait rien, huit expériences : de −0,80 à ${eteinte.va[1].toFixed(2)})`);
  // (un cerveau éteint, qui ne fait rien de lui-même : seule la réponse innée la fait bouger)
  const Gv = { ...Gp, cerveau: Gp.cerveau.map(() => 0) };
  const echappees = va => g8.reduce((n, g) => n + [false, true].filter(nuit => K.experience(Gv, Dp, 'plaine', L, [], g, nuit, { peur: true, valeurs: va, joueur: { fait: 'approche' } }).st.joueur.echappe != null).length, 0);
  const e0 = echappees([0, 0, 0, 0]), e1 = echappees([0, -0.8, 0, 0]);
  ok(e1 > e0, `la réponse est innée : une bête au cerveau éteint, qui craint ce qui est grand, échappe ${e1} fois sur 16 à un joueur qui approche et ne fait rien ; sans cette peur, ${e0}`);
  const x0 = K.experience(Gp, Dp, 'plaine', L, [], 3, false, {}), x1 = K.experience(Gp, Dp, 'plaine', L, [], 3, false, { peur: false, valeurs: [0, -1, 0, 0] });
  ok(JSON.stringify(x0.st) === JSON.stringify(x1.st), 'sans la peur (l\'interrupteur éteint), ses valeurs ne jouent pas : la même expérience au bit près');
  const tr = new Array(K.NP + 4).fill(0); tr[K.NP + 1] = -0.5;
  const jt = K.grandir(Gp, 'plaine', L, [], g8, { peur: true, tradition: tr }), jn = K.grandir(Gp, 'plaine', L, [], g8, { peur: true });
  ok(Math.abs(jt.valeurs[1] + 0.5) < 1e-9 && Math.abs(jn.valeurs[1]) < 1e-9 && jt.acquis.length === K.NP + 4,
    `la tradition transmet les valeurs : un jeune dont les aînés craignent ce qui est grand (−0,50) le craint comme eux (${jt.valeurs[1].toFixed(2)}), sans l'avoir vécu ; sans tradition, rien`);
  // les troupeaux des joueurs, dans un monde : sans joueurs, rien ne change ; avec eux, un troupeau et sa tradition
  const M1 = W.creerMonde({ graine: 3 }), M2 = W.creerMonde({ graine: 3, regles: { joueur: true } }); for (let i = 0; i < 3; i++) { W.cycle(M1); W.cycle(M2); }
  ok(W.empreinteMonde(M1) === W.empreinteMonde(M2) && !Object.keys(M2.joueurs || {}).length, 'les joueurs allumés, sans un joueur : le même monde au bit près, et aucun troupeau');
  const lj = M2.lignees.find(l => !l.eteinte).id, zj = M2.variantes.find(v => !v.morte && v.lignee === lj).N.findIndex(n => n > 100);
  const vecu = { [lj + ':' + zj]: { rencontres: 40, prises: 2, blessures: 3 } };
  W.cycle(M2, { vecu }); W.cycle(M2, { vecu });
  const J = M2.joueurs[lj + ':' + zj], hj = E.lieuxDe(M2)[zj].habitat;
  ok(J && J.p > 0.2 && J.parts.frappe > 0.05 && J.parts.approche > 0.5 && J.ecart && J.ecart.length === K.NP,
    `des joueurs chassent une lignée dans une zone : son troupeau a son exposition (${J ? J.p.toFixed(2) : '—'}), ce qu'ils y font (frapper ${J ? J.parts.frappe.toFixed(2) : '—'}, passer ${J ? J.parts.approche.toFixed(2) : '—'}), et l'écart de sa tradition à celle de l'habitat`);
  // la mémoire mesurée : l'attitude (la règle de la v1) ; les dispositions d'un troupeau, de 0 à 1
  ok(Me.attitude({ mefiance: 0.6 }) === 'fuyante' && Me.attitude({ attrait: 0.5 }) === 'quemandeuse' && Me.attitude({ traque: 0.5, mefiance: 0.1 }) === 'traqueuse' && Me.attitude({ agressivite: 0.5, mefiance: 0.6 }) === 'defensive' && Me.attitude({ habituation: 0.6 }) === 'familiere' && Me.attitude({}) === null,
    'l\'attitude se tire des dispositions par la règle de la v1 (fuyante, quémandeuse, traqueuse, défensive, familière…)');
  const mes = Me.mesurer(M2), dj = mes[0];
  const nE = Me.REGLES.jeunes * Me.REGLES.scenarios * 2;
  ok(mes.length === 1 && ['mefiance', 'habituation', 'attrait', 'agressivite', 'neophobie', 'traque'].every(k => dj[k] >= 0 && dj[k] <= 1) && dj.epreuves === nE && dj.replication && dj.jeune,
    `la mémoire d'un troupeau se mesure contre la même lignée sans joueurs, sur ${nE} épreuves (${Me.REGLES.jeunes} jeunes, la même enfance dans chaque condition) : méfiance ${dj ? dj.mefiance : '—'}, habituation ${dj ? dj.habituation : '—'}, attrait ${dj ? dj.attrait : '—'}, néophobie ${dj ? dj.neophobie : '—'}`);
}

titre('5 sexies. Les chasseurs et la mémoire, repris (le lot N : N1, N2)');
{
  const Me = require('./memoire.js'), JE = require('./joueurecrit.js');
  const anc = B.ancetres(C.alea(5)), g8 = Array.from({ length: 8 }, (_, i) => C.graineDe('lotn', i));
  // N1 : une bête n'attrape qu'à la mesure de ce qu'elle a de chasseur (sa chair digérée)
  const Gh = { ...B.aLaMasse(anc[0].genome, 0.5), vegetal: 1 }, Dh = B.developper(Gh, L), Gc = { ...Gh, vegetal: 0 }, Dc = B.developper(Gc, L);
  const insectes = (G, D, o) => g8.reduce((t, g) => t + [false, true].reduce((u, nuit) => u + K.experience(G, D, 'plaine', L, [], g, nuit, o).st.captures.insecte, 0), 0);
  const hSans = insectes(Gh, Dh, {}), hAvec = insectes(Gh, Dh, { chasseRegime: true });
  const cSans = K.experience(Gc, Dc, 'plaine', L, [], g8[0], false, {}), cAvec = K.experience(Gc, Dc, 'plaine', L, [], g8[0], false, { chasseRegime: true });
  ok(hSans > 0 && hAvec === 0 && JSON.stringify(cSans.st) === JSON.stringify(cAvec.st),
    `un brouteur pur n'attrape plus d'insectes (${hSans} sans la règle, ${hAvec} avec) ; un chasseur pur, la même expérience au bit près`);
  // N1 : la diète du lieu (une bête qui prend des proies dans un habitat, et aucune dans l'autre)
  const R0 = E.REGLES.diete_lieu, Mn = W.creerMonde({ graine: 3 }); W.cycle(Mn);
  E.REGLES.diete_lieu = true;
  const v0 = Mn.variantes.find(v => !v.morte), ev = t => ({ habitat: 'x', taux: { ...t, jour: t, nuit: t }, risque: 0.02, effort: 0.3, comportement: {} });
  const vx = { ...v0, evals: { plaine: ev({ plante: 1, insecte: 0, proie: 0.3 }), foret: ev({ plante: 1, insecte: 0, proie: 0 }) }, mange: null };
  const ex = E.especeDe(Mn, vx, Mn.pop, { plaine: 100, foret: 100 });
  E.REGLES.diete_lieu = R0;
  const dP = ex.dieteLieu ? ex.dieteLieu({ type: 'plaine' }) : null, dF = ex.dieteLieu ? ex.dieteLieu({ type: 'foret' }) : null;
  ok(dP && dF && dP.viande > 0 && !(dF.viande > 0) && ex.diete.viande > 0 && ex.diete.viande < dP.viande,
    `la diète du lieu : de la chair là où elle en prend (${dP ? dP.viande.toFixed(2) : '—'}), aucune là où elle n'en prend pas ; sa diète de partout est entre les deux (${ex.diete.viande.toFixed(2)})`);
  // N2 : la peur a les gestes des petites proies (une bête qui creuse s'enfouit devant ce qu'elle craint)
  const Gk = anc[0].genome, Dk = B.developper(Gk, L), Gz = { ...Gk, cerveau: Gk.cerveau.map(() => 0) };
  const pres = (va, o) => g8.reduce((t, g) => { const j = K.experience(Gz, Dk, 'plaine', L, [], g, false, { peur: true, valeurs: va, joueur: { fait: 'approche' }, ...o }).st.joueur; return [t[0] + j.decouvert, t[1] + j.n]; }, [0, 0]);
  const p0 = pres([0, 0, 0, 0], { peurGestes: true }), p1 = pres([0, -0.8, 0, 0], { peurGestes: true }), p2 = pres([0, -0.8, 0, 0], {});
  ok(Dk.peutCreuser && p1[0] / p1[1] < p2[0] / p2[1] && p0[0] / p0[1] >= p2[0] / p2[1] - 1e-9,
    `les gestes de la peur : une bête qui creuse, et craint ce qui est grand, passe ${(100 * p1[0] / p1[1]).toFixed(0)} % du temps près du joueur à découvert, contre ${(100 * p2[0] / p2[1]).toFixed(0)} % sans les gestes (sans la peur : ${(100 * p0[0] / p0[1]).toFixed(0)} %)`);
  // N2 : la peur propre à un troupeau ne passe qu'à moitié quand les joueurs ne viennent plus (sans démonstration) ; entière tant qu'ils viennent
  const Mf = { regles: { valeurs_fidelite: 0.5, joueur_oubli: 0.01 }, traditions: {} }, ec = new Array(K.NP + 4).fill(0); ec[K.NP + 1] = -0.4; ec[0] = 0.2;
  const tV = W.traditionTroupeau(Mf, 1, 'plaine', { p: 0.2, ecart: ec }), tS = W.traditionTroupeau(Mf, 1, 'plaine', { p: 0, ecart: ec }), t0 = W.traditionTroupeau({ ...Mf, regles: { joueur_oubli: 0.01 } }, 1, 'plaine', { p: 0, ecart: ec });
  ok(tV[K.NP + 1] === -0.4 && tS[K.NP + 1] === -0.2 && tS[0] === 0.2 && t0[K.NP + 1] === -0.4,
    `la fidélité de la peur héritée : la peur propre au troupeau (−0,40) passe entière tant que les joueurs viennent (${tV[K.NP + 1]}), à moitié quand ils ne viennent plus (${tS[K.NP + 1]}) ; ses gestes, entiers ; sans la règle, entière`);
  // N2 : le joueur sur la terre ferme
  const RA = C.alea(7), arM = A.creerArene('marais', L, RA, B.developper(anc[0].genome, L), [], false);
  const fz = { x: 7.5, y: 0, r: 0.05 }, jS = A.ajouterJoueur(arM, fz, { fait: 'nourrit', sec: true }, L), arM2 = A.creerArene('marais', L, C.alea(7), B.developper(anc[0].genome, L), [], false), jN = A.ajouterJoueur(arM2, fz, { fait: 'nourrit' }, L);
  ok(arM.eau > 0 && jN.corps.x < arM.eau && jS.corps.x >= arM.eau && arM.items.filter(i => i.type === 'appat').every(i => i.x >= arM.eau),
    `le joueur sur la terre ferme : au marais, il part du bord de l'eau (${jS.corps.x.toFixed(2)} m, l'eau finit à ${arM.eau.toFixed(2)}), et ses appâts sont sur la terre ; sans la règle, dans l'eau (${jN.corps.x.toFixed(2)} m)`);
  // N2 : la méfiance par le temps passé près du joueur, à découvert ; le joueur écrit choisit des lignées qui apprennent
  const M3 = W.creerMonde({ graine: 3, regles: { joueur: true, peur: true, mefiance_mesure: 'decouvert' } }); for (let i = 0; i < 3; i++) W.cycle(M3);
  const l3 = M3.lignees.find(l => !l.eteinte).id, z3 = M3.variantes.find(v => !v.morte && v.lignee === l3).N.findIndex(n => n > 100);
  const vecu3 = { [l3 + ':' + z3]: { rencontres: 40, prises: 2, blessures: 3 } }; W.cycle(M3, { vecu: vecu3 }); W.cycle(M3, { vecu: vecu3 });
  const t3 = Me.mesurer(M3)[0];
  ok(t3 && t3.replication.decouvert && t3.replication.decouvert.temoin >= 0 && t3.replication.decouvert.temoin <= 1 && t3.mefiance >= 0 && t3.mefiance <= 1 && t3.jeune.decouvert != null,
    `la méfiance se lit sur le temps passé près du joueur, à découvert : le troupeau ${t3 ? t3.replication.decouvert.troupeau : '—'}, le témoin ${t3 ? t3.replication.decouvert.temoin : '—'} (méfiance ${t3 ? t3.mefiance : '—'})`);
  // (le premier rôle que ce petit monde peut remplir ; la lignée choisie, rendue incapable d'apprendre, ne l'est plus avec la règle, et l'est encore sans)
  const top = JE.choisir(M3, { apprend: true }), role = ['proie', 'nourrie', 'chasseur'].find(r => top[r]), cible = role ? top[role].lignee : null;
  for (const v of M3.variantes.filter(v => !v.morte && v.lignee === cible)) v.D = { ...v.D, plasticite: { ...v.D.plasticite, eta: 0 } };
  const avec = role ? JE.choisir(M3, { apprend: true })[role] : null, sans = role ? JE.choisir(M3)[role] : null;
  ok(role && (!avec || avec.lignee !== cible) && sans && sans.lignee === cible,
    `le joueur écrit ne choisit que des lignées qui apprennent : son ${role || '—'} (la lignée ${cible}) ne l'est plus quand elle n'apprend plus (${avec ? 'la lignée ' + avec.lignee : 'aucun'}) ; sans la règle, il l'est encore`);
}

titre('5 septies. Un chasseur tire peu des plantes (le lot P : P1)');
{
  // la règle, sur quatre génomes de la même bête : un brouteur pur, un omnivore de la v1 (70 % végétal), un chasseur à 30 %, un chasseur pur
  const LP = P.lois({ digestion_chasseur: {} }), anc = B.ancetres(C.alea(5)), G0 = B.aLaMasse(anc[0].genome, 2), f2 = x => x.toFixed(2).replace('.', ',');
  const dig = (v, Lx) => B.developper({ ...G0, vegetal: v }, Lx).digestion;
  const sans = [1, 0.7, 0.3, 0].map(v => dig(v, L)), avec = [1, 0.7, 0.3, 0].map(v => dig(v, LP));
  ok(avec[0].plantes === sans[0].plantes && avec[1].plantes === sans[1].plantes && Math.abs(avec[2].plantes - 0.25 * sans[2].plantes) < 1e-12 && avec[3].plantes === 0
    && avec.every((d, i) => d.chair === sans[i].chair),
    `ce qu'une bête tire des plantes, avec la règle : un brouteur pur ${f2(avec[0].plantes)} et un omnivore de la v1 ${f2(avec[1].plantes)}, comme sans elle ; un chasseur à 30 % végétal ${f2(avec[2].plantes)} (le quart de ${f2(sans[2].plantes)}) ; un chasseur pur 0 (${f2(sans[3].plantes)} sans la règle) ; la chair, la même`);
  // sans la clé, la digestion est celle d'avant, la même, au bit près
  ok(B.digestionChasseur(sans[3], L) === sans[3] && B.facteurChasseur(0, null) === 1,
    'sans la clé, la règle ne touche à rien (la même digestion, le même objet)');
  // un monde né avec la règle : ses chasseurs purs ne tirent rien des plantes, ses brouteurs tirent ce qu'ils tiraient
  const Mp = W.creerMonde({ graine: 3, lois: { digestion_chasseur: {} } }); W.cycle(Mp); W.cycle(Mp);
  const vs = Mp.variantes.filter(v => !v.morte && v.D && v.D.digestion), purs = vs.filter(v => B.vegetalDe(v.D.digestion) <= 0.1), autres = vs.filter(v => B.vegetalDe(v.D.digestion) >= 0.5);
  ok(purs.length > 0 && purs.every(v => v.D.digestion.plantes === 0) && autres.length > 0 && autres.every(v => v.D.digestion.plantes > 0),
    `un monde né avec la règle : ses ${purs.length} représentants à moins de 10 % végétaux ne tirent rien des plantes ; ses ${autres.length} représentants à plus de moitié végétaux en tirent`);
  // la règle mise à un monde en cours (changerlois.js, ce que fait le service quand le profil porte monde.lois), puis ôtée
  const Cl = require('./changerlois.js'), Rp = require('./reprise.js'), Mo = W.creerMonde({ graine: 3 }); W.cycle(Mo); W.cycle(Mo);
  const To = Rp.garder(Mo), Ma = Rp.reprendre(To), Mb = Rp.reprendre(To);
  const corpsDe = M => new Map(M.variantes.filter(v => !v.morte && v.D && v.D.digestion).map(v => [v.id, v.D]));
  const c0 = corpsDe(Ma), d0 = new Map([...c0].map(([k, D]) => [k, D.digestion])), db = new Map([...corpsDe(Mb)].map(([k, D]) => [k, D.digestion]));
  const r1 = Cl.appliquer(Mb, { digestion_chasseur: {} }), c1 = corpsDe(Mb), r2 = Cl.appliquer(Mb, { digestion_chasseur: {} });
  const ids = [...c0.keys()], vg = k => B.vegetalDe(d0.get(k)), chasse = ids.filter(k => vg(k) <= 0.1), broute = ids.filter(k => vg(k) >= 0.5);
  ok(r1 && Mb.L.digestion_chasseur && chasse.length > 0 && chasse.every(k => c1.get(k).digestion.plantes === 0) && broute.length > 0
    && broute.every(k => c1.get(k).digestion === db.get(k) && c1.get(k).digestion.plantes === d0.get(k).plantes) && r2 === null,
    `la règle mise à un monde en cours : ses ${chasse.length} représentants à moins de 10 % végétaux ne tirent plus rien des plantes, ses ${broute.length} à plus de moitié végétaux gardent leur digestion (le même objet) ; les mêmes lois une seconde fois ne changent rien`);
  const r3 = Cl.appliquer(Mb, { digestion_chasseur: null }), c3 = corpsDe(Mb);
  const ecart = Math.max(...ids.map(k => Math.abs(c3.get(k).digestion.plantes - d0.get(k).plantes)));
  const { M: Mc, change } = Cl.changer(Rp.reprendre(To), { digestion_chasseur: {} }); W.cycle(Mc);
  ok(r3 && Mb.L.digestion_chasseur === undefined && ecart < 1e-12 && change && Mc.cycle === Mo.cycle + 1 && Mc.L.digestion_chasseur && Cl.verifier({ digestion_chasseur: { seuil: 0.5 } }).length === 0 && Cl.verifier({ autre: {} }).length === 1,
    `ôtée (null), chaque représentant retrouve ce qu'il tirait des plantes (au plus ${ecart.toExponential(1)} d'écart) ; mise par changer(), le monde repris joue son cycle ; le profil ne connaît que les lois qu'il sait changer`);
}

titre('4 bis. Plusieurs cœurs');
{
  // l'arène sur plusieurs cœurs (parallele.js) rend le même monde, au bit près, qu'un seul cœur
  const { creerBassin } = require('./parallele.js'), bassin = creerBassin(2);
  const M1 = W.creerMonde({ graine: 3 }), M2 = W.creerMonde({ graine: 3 });
  for (let i = 0; i < 26; i++) { W.cycle(M1); await W.cycleParallele(M2, {}, bassin); }   // jusqu'au passage du compilateur (cycle 25) et après
  bassin.fermer();
  ok(W.empreinteMonde(M1) === W.empreinteMonde(M2) && JSON.stringify(X.instantane(M1).lignees) === JSON.stringify(X.instantane(M2).lignees),
    `sur un cœur ou sur deux, le même monde et les mêmes fiches, au bit près (${W.empreinteMonde(M1)})`);
}

if (a.includes('--integre')) {
  const bassin = require('./parallele.js').creerBassin(+arg('--coeurs', require('os').cpus().length));
  titre('6. L\'étalon intégré : avec et sans cognition, à départ égal');
  const cycles = +arg('--cycles', 400), graines = arg('--graines', '1,2,3').split(',').map(Number);
  const lignes = [];
  for (const g of graines) for (const mode of W.MODES) {
    const t0 = Date.now(), M = W.creerMonde({ graine: g, mode });
    for (let i = 1; i <= cycles; i++) await W.cycleParallele(M, { compiler: i === cycles }, bassin);
    const h = M.historique[M.historique.length - 1];
    const nb = t => M.journal.filter(e => e.type === t).length;
    const caps = new Set(M.lignees.filter(l => !l.eteinte).flatMap(l => (l.fiches || []).flatMap(f => f.capacites.map(c => c.nom))));
    const moyH = M.historique.slice(-100).reduce((s, x) => s + x.shannon, 0) / Math.min(100, M.historique.length);
    const obs = new Set(M.lignees.filter(l => !l.eteinte).flatMap(l => (l.fiches || []).flatMap(f => f.comportements.map(o => o.motif))));
    lignes.push({ g, mode, lignees: h.lignees, shannon: moyH, biomasse: h.biomasse, speciations: nb('speciation'), extinctions: nb('extinction'), capacites: [...caps], observes: [...obs],
      apprentissage: h.apprendre.apprentissage, appris: h.apprendre.appris, traditions: h.traditions, s: (Date.now() - t0) / 1000 });
    const x = lignes[lignes.length - 1];
    console.log(`  graine ${g} · ${mode.padEnd(18)} ${x.lignees} lignées vivantes, Shannon ${x.shannon.toFixed(2)} (100 derniers cycles), ${x.biomasse} kg, ${x.speciations} spéciations, ${x.extinctions} extinctions, capacités : ${x.capacites.join(', ') || 'aucune'} ; observés : ${x.observes.join(', ') || 'rien'} ; apprentissage ${x.apprentissage}, appris ${x.appris}, ${x.traditions} traditions · ${x.s.toFixed(0)} s`);
  }
  // un garde-fou contre un moteur cassé : le monde complet garde de la vie. Qu'un monde sans évolution s'éteigne est une mesure, pas
  // un échec (les ancêtres, sans s'adapter, peuvent ne pas tenir sous un climat) : on le dit, on ne le règle pas
  ok(lignes.filter(x => x.mode === 'complet').every(x => x.lignees > 0), 'dans chaque graine, le monde complet garde de la vie');
  for (const x of lignes.filter(x => x.lignees === 0)) console.log(`  (graine ${x.g}, ${x.mode.replace('_', ' ')} : toutes les lignées s'éteignent)`);
  ok(lignes.filter(x => x.mode === 'sans_evolution').every(x => x.speciations === 0), 'sans évolution, aucune spéciation');
  ok(lignes.filter(x => x.mode !== 'complet' && x.mode !== 'sans_evolution').every(x => x.apprentissage === 0), 'sans apprentissage et cerveaux figés : aucune bête n\'apprend');
  console.log('  (les différences entre modes sont des mesures, pas des critères : elles se lisent, elles ne se règlent pas)');
  bassin.fermer();
}

console.log(`\n${total - echecs} sur ${total} étalons tiennent.`);
process.exit(echecs ? 1 : 0);
})();
