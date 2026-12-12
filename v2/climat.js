// Orvane V2 — LE CLIMAT DU CONTINENT, CONTRE CELUI DE LA TERRE (climat.js ; le lot G)
// Le lot G lit les habitats sur le climat : il faut donc que le climat du continent ressemble à celui des terres de la Terre, latitude
// par latitude. Ce banc fait tourner la physique seule (sans bêtes), avec un couvert d'arbres qui suit ce que la pluie et l'été
// permettent (la même règle que l'écologie, ecologie.js, potentielArbres, plus vite : dix ans au lieu de quelques dizaines), et
// compare, par bandes de 5°, la température et la pluie de l'année à celles des terres de l'hémisphère nord.
//   node v2/climat.js [--graines 1,2,3] [--ans 30] [--lois '{…}'] [--carte]
// LA RÉFÉRENCE : les moyennes des terres de l'hémisphère nord par bandes de 5° (un ordre de grandeur des normales 1961-1990 de la
// Climatic Research Unit : New et al. 1999), de 15 à 70° nord. Les tolérances : 4 °C, et un facteur 1,6 sur la pluie. Ce n'est pas un
// réglage fin : les continents de la Terre sont plus grands, plus variés, et la mousson et les tempêtes n'y sont pas ce qu'en fait
// ce modèle ; il s'agit d'avoir des déserts sous les tropiques, des forêts aux latitudes moyennes, la taïga puis la toundra au nord.
'use strict';
const P = require('./physique.js');
const REFERENCE = [   // [latitude du milieu de la bande, °C, mm par an]
  [17.5, 25.5, 750], [22.5, 24, 450], [27.5, 21.5, 350], [32.5, 17, 450], [37.5, 13.5, 500], [42.5, 9.5, 550],
  [47.5, 6, 550], [52.5, 2.5, 550], [57.5, -1, 500], [62.5, -4.5, 450], [67.5, -8, 350]
];
const TOL_T = 4, TOL_P = 1.6;

// le couvert d'arbres que le climat permet : la règle de l'écologie (ecologie.js, potentielArbres)
const E = require('./ecologie.js');

function simuler(L, graine, ans) {
  const c = P.creerCarte(L, graine), Z = c.zones;
  const t = Z.map(() => new Array(12).fill(null)), p = Z.map(() => new Array(12).fill(null));
  for (let i = 0; i < ans * 12; i++) {
    const mois = i % 12;
    // la vie : le couvert tend vers ce que le climat permet, en dix ans
    const vivant = Z.map((z, k) => {
      const plein = p[k].every(x => x != null) && t[k].every(x => x != null);
      const cible = plein ? E.potentielArbres({ p: p[k], t: t[k] }, z, L) : z.couvert;
      return { couvert: z.couvert + (cible - z.couvert) / 120, creuse: 0, chaleur: 0 };
    });
    P.pasCarte(c, L, vivant);
    Z.forEach((z, k) => { t[k][mois] = t[k][mois] == null ? z.T : 0.9 * t[k][mois] + 0.1 * z.T; p[k][mois] = p[k][mois] == null ? z.pluie : 0.9 * p[k][mois] + 0.1 * z.pluie; });
  }
  return c;
}

function bandes(cartes, L) {
  return REFERENCE.map(([lat, Tref, Pref]) => {
    const zs = cartes.flatMap(c => c.zones).filter(z => Math.abs(z.latitude - lat) <= 2.5);
    if (!zs.length) return { lat, Tref, Pref, n: 0 };
    const T = zs.reduce((s, z) => s + z.annuel.T, 0) / zs.length, Pm = zs.reduce((s, z) => s + z.annuel.pluie * 12, 0) / zs.length;
    // (le lot M) les plaines seules (sous 1 000 m) : une bande que la chaîne traverse est à moitié faite de montagne, plus que celles
    // de la Terre ; sa moyenne dit alors la part de la montagne autant que le climat
    const bas = zs.filter(z => z.altitude * L.altitude_m < 1000), Tb = bas.length ? bas.reduce((s, z) => s + z.annuel.T, 0) / bas.length : null;
    return { lat, Tref, Pref, n: zs.length, T, P: Pm, Tplaines: Tb, haute: 1 - bas.length / zs.length, okT: Math.abs(T - Tref) <= TOL_T,
      okTplaines: Tb != null && Math.abs(Tb - Tref) <= TOL_T, okP: Pm <= Pref * TOL_P && Pm >= Pref / TOL_P };
  });
}

if (require.main === module) {
  const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const L = P.lois(arg('--lois') ? JSON.parse(arg('--lois')) : {}), ans = +arg('--ans', 30), graines = arg('--graines', '1,2,3').split(',').map(Number);
  const cartes = graines.map(g => simuler(L, g, ans));
  const B = bandes(cartes, L);
  console.log(`le climat du continent (${graines.length} graines, ${ans} ans, la physique seule, un couvert qui suit le climat) contre celui des terres de l'hémisphère nord :`);
  for (const b of B) if (b.n) console.log(`  ${String(b.lat).padStart(4)}°  ${b.T.toFixed(1).padStart(5)} °C (réf. ${b.Tref}) ${b.okT ? '✓' : '✗'}   ${Math.round(b.P).toString().padStart(5)} mm (réf. ${b.Pref}) ${b.okP ? '✓' : '✗'}   ${b.n} zones · les plaines ${b.Tplaines == null ? '—' : b.Tplaines.toFixed(1) + ' °C ' + (b.okTplaines ? '✓' : '✗')} (${Math.round(100 * b.haute)} % au-dessus de 1 000 m)`);
  const n = k => B.filter(b => b.n && b[k]).length;
  console.log(`  bandes justes : la température ${n('okT')} sur ${B.filter(b => b.n).length} (les plaines : ${n('okTplaines')}), la pluie ${n('okP')}`);
  const h = {}; for (const c of cartes) for (const z of c.zones) h[z.habitat] = (h[z.habitat] || 0) + 1;
  console.log('  habitats : ' + Object.entries(h).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join(', '));
  if (a.includes('--carte')) {
    const ab = { prairie: 'p', foret: 'F', taiga: 'T', jungle: 'J', savane: 's', steppe: 'e', toundra: 't', desert: 'd', 'desert-froid': 'D', maquis: 'q', lande: 'l', montagne: 'M', sommets: 'S', falaise: 'f', glacier: 'G', grotte: 'g', marais: 'm', mangrove: 'n', cote: 'c', plaine: '.' };
    for (const c of cartes) {
      const g = Array.from({ length: c.haut }, () => Array(c.larg).fill('~'));
      for (const z of c.zones) g[z.y][z.x] = ab[z.habitat] || '?';
      console.log(g.reverse().map(r => '   ' + r.join(' ')).join('\n') + '\n');
    }
  }
}
module.exports = { REFERENCE, simuler, bandes };
