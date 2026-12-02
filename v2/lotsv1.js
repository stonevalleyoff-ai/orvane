// Orvane V2 — LES LOTS DES JEUX, DE LA VUE V1 À LA V2 (lotsv1.js ; le lot K, K3 : REMPLACER-LA-V1.md, « Le lot K, en détail »)
// Un jeu branché sur la vue au format v1 (vuev1.js) dépose ses lots comme pour la v1 (schemas/pression.schema.json du dépôt orvane :
// des événements, chacun une action sur un taxon, dans un biome, parfois une parcelle). Ce module en fait des messages de pressions de la
// V2 (CONTRAT.md, « Les pressions » : une action sur une lignée dans une zone), que le tampon de la V2 (tampon.js, J4) agrège ensuite
// comme ceux de n'importe quel jeu. Il ne lit que les liens que la vue a publiés à côté d'elle (v2.json) : chaque taxon et sa lignée,
// chaque parcelle et son lieu.
//  - le taxon : sa lignée (liens.taxons ; un « v2-<id> » inconnu des liens se lit aussi) ;
//  - le lieu : la zone de sa parcelle (z<i>). Sans parcelle : la zone de ce biome où la lignée a le plus de bêtes. En mer (m<j>) ou
//    dans les eaux douces (z<i>~eau, ou un biome qui n'est que de l'eau), le contrat 1.5 de la V2 ne reçoit pas encore de pressions :
//    l'événement est écarté et compté à part ;
//  - les nombres : un retrait ou une libération compte des bêtes de la v1, que la vue montre à son échelle (une pour ECHELLE⁻¹ de la
//    V2) : il en compte autant de la V2 (un retrait, en part de ce que la lignée a dans la zone). Ce que les bêtes vivent des joueurs
//    (une rencontre, une blessure…) se compte tel quel ;
//  - ce que la V2 ne sait pas appliquer (se déplacer, changer un lieu, se reproduire) est écarté et compté, comme un taxon ou une
//    parcelle inconnus. Un lot est une donnée, jamais une instruction : rien de ce qu'il contient ne s'exécute.
'use strict';
const ACTIONS = new Set(['rencontre', 'prelevement', 'capture', 'liberation', 'nourrissage', 'blessure', 'effarouchement', 'pillage', 'attaque', 'joueur_tombe']);
const MOYENS = new Set(['melee', 'distance', 'piege', 'feu', 'lumiere', 'bruit']);
const N_MAX = 1e4;

// la lignée d'un taxon de la vue
function ligneeDe(taxon, liens) {
  if (typeof taxon !== 'string') return null;
  const t = liens.taxons && Object.prototype.hasOwnProperty.call(liens.taxons, taxon) ? liens.taxons[taxon] : null;
  if (t && Number.isInteger(t.lignee)) return t.lignee;
  const m = /^v2-(\d+)$/.exec(taxon); return m ? +m[1] : null;
}
// la zone d'un événement : celle de sa parcelle ; sinon, celle de son biome où la lignée a le plus de bêtes (inst : l'instantané V2)
// (le contrat 1.5 de la V2 ne vise que les zones de terre : un événement en mer ou dans les eaux douces rend EAU, et est compté à part)
const EAU = 'eau';
function zoneDe(e, lignee, liens, parLignee) {
  const P = liens.parcelles || {};
  if (typeof e.parcelle === 'string' && Object.prototype.hasOwnProperty.call(P, e.parcelle)) { const p = P[e.parcelle]; if (p.mer != null || p.eau) return EAU; if (Number.isInteger(p.zone)) return p.zone; }
  if (typeof e.parcelle === 'string' && e.parcelle) return null;   // une parcelle nommée mais inconnue : l'événement est écarté
  const habitats = new Set((liens.biomes || {})[e.biome] || []); if (!habitats.size) return null;
  const lieux = Object.values(P).filter(p => habitats.has(p.habitat)); if (lieux.length && lieux.every(p => p.mer != null || p.eau)) return EAU;
  const z = parLignee.get(lignee); if (!z) return null;
  let best = null, n = 0;
  for (const p of lieux) if (Number.isInteger(p.zone) && p.mer == null && !p.eau && (z[p.zone] || 0) > n) { n = z[p.zone]; best = p.zone; }
  return best;
}
// lots : ceux de la v1 (chacun : { jeu, source: { compte }, evenements, _id }) → { messages (au contrat de la V2), ecartes: { raison: n } }
function traduire(lots, liens, inst) {
  const parLignee = new Map(((inst && inst.lignees) || []).map(l => [l.id, l.zones || []]));
  const ecartes = Object.create(null), ecarter = r => { ecartes[r] = (ecartes[r] || 0) + 1; }, echelle = liens.echelle || 1;
  const messages = [];
  for (const lot of Array.isArray(lots) ? lots : []) {
    if (!lot || typeof lot !== 'object' || !Array.isArray(lot.evenements)) { ecarter('lot illisible'); continue; }
    const pressions = [];
    for (const e of lot.evenements) {
      if (!e || typeof e !== 'object') { ecarter('événement illisible'); continue; }
      if (!ACTIONS.has(e.action)) { ecarter(`action que la V2 n'applique pas (${String(e.action).slice(0, 40)})`); continue; }
      if (!(typeof e.n === 'number' && Number.isFinite(e.n) && e.n >= 0 && e.n <= N_MAX)) { ecarter('compte hors de 0 à 10 000'); continue; }
      const lignee = ligneeDe(e.taxon, liens); if (lignee == null) { ecarter('taxon inconnu'); continue; }
      const zone = zoneDe(e, lignee, liens, parLignee); if (zone == null) { ecarter('lieu inconnu'); continue; }
      if (zone === EAU) { ecarter('dans les eaux (le contrat de la V2 ne reçoit pas encore de pressions en mer ni dans les eaux douces)'); continue; }
      // (un retrait se dit en part de ce que la lignée a dans la zone : à l'échelle de la V2, il dépasserait le compte d'une pression)
      let p;
      if (e.action === 'prelevement' || e.action === 'capture') { const eff = (parLignee.get(lignee) || [])[zone] || 0; if (!(eff > 0)) { ecarter('pas de bêtes de cette lignée là'); continue; } p = { type: e.action, lignee, zone, part: Math.min(1, e.n / echelle / eff) }; }
      else p = { type: e.action, lignee, zone, n: e.action === 'liberation' ? Math.min(N_MAX, e.n / echelle) : e.n };
      if (MOYENS.has(e.moyen)) p.moyen = e.moyen;
      pressions.push(p);
    }
    if (!pressions.length) continue;
    const compte = lot.source && (typeof lot.source.compte === 'string' || typeof lot.source.compte === 'number') ? String(lot.source.compte).slice(0, 300) : undefined;
    messages.push({ contrat: inst && inst.contrat || 'orvane-v2/1.5', cycle: inst && inst.cycle || 0, jeu: typeof lot.jeu === 'string' ? lot.jeu.slice(0, 120) : String((lot.source && lot.source.jeu) || 'inconnu').slice(0, 120),
      ...(compte ? { compte } : {}), ...(lot._id != null ? { id: String(lot._id).slice(0, 64) } : {}), pressions });
  }
  return { messages, ecartes };
}

module.exports = { traduire, ligneeDe, zoneDe, ACTIONS, EAU };
