/* ===== v5.2 : l'écran des Succès réorganisé (js/systemes/succes-ecran.js ; la liste des succès est dans js/data/succes.js) =====
   Demande de Ted : une interface des succès plus propre, sans « livre de 6 pages ».
   Menu → Succès ouvre un écran sans défilement : progression totale, 5 onglets, une grille de médailles,
   et le détail du succès touché en bas. Les succès du Perron Noir restent cachés aux moins de 18 ans.
   Un succès ajouté plus tard sans catégorie tombe dans « Voyages et jeux ». */
const ACH_CAT = [
  ['📖', 'Histoire', ['prologue', 'badge1', 'code', 'luciole', 'snow', 'alias', 'captain', 'honest', 'quorum', 'champion']],
  ['🏰', 'Villes et légendes', ['crown', 'cazier', 'diamant', 'carillon', 'tchantches', 'nutons', 'phare', 'han', 'meyboom', 'anselme', 'bayard', 'maneblus', 'lanchals', 'atomilum', 'bicorne']],
  ['💛', 'Amis et nuits', ['nw', 'worker', 'friend', 'prank', 'pigeon', 'rudy', 'danny', 'scene', 'perron1', 'perron2', 'perron3', 'perron4']],
  ['🐾', 'Collection', ['egg', 'shiny', 'perfect', 'dex', 'pecheur', 'roisdeseaux', 'abysse', 'dragon1', 'dragons5']],
  ['🚗', 'Voyages et jeux', ['dragonvol', 'hw1', 'hwcourse', 'hwwin', 'hw5']],
];
const ACH_EMO = { prologue: '👣', badge1: '⛏️', code: '🔦', luciole: '✨', snow: '❄️', alias: '⚖️', captain: '🏴‍☠️', honest: '🧼', quorum: '🗳️', champion: '👑',
  crown: '🤴', cazier: '🪔', diamant: '💎', carillon: '🔔', tchantches: '🎭', nutons: '🏮', phare: '🗼', han: '🦇', meyboom: '🌳', anselme: '🎼', bayard: '🐎', maneblus: '🌙', lanchals: '🦢', atomilum: '⚛️', bicorne: '🎩',
  nw: '🌈', worker: '🧹', friend: '🐶', prank: '🤡', pigeon: '🕊️', rudy: '🤝', danny: '❤️', scene: '🎤', perron1: '🧹', perron2: '💡', perron3: '📓', perron4: '🎉',
  egg: '🥚', shiny: '🌟', perfect: '🧬', dex: '📕', pecheur: '🎣', roisdeseaux: '🐟', abysse: '🌊', dragon1: '🐉', dragons5: '🐲',
  dragonvol: '☁️', hw1: '🛣️', hwcourse: '🏁', hwwin: '🏆', hw5: '🏎️' };
let achTab = 0;
function achVisible(k){ return !/^perron/.test(k) || (typeof S !== 'undefined' && S.age18 === true); }
function achGroupes(){
  const vus = new Set(), G = ACH_CAT.map(([e, n, ks]) => { const l = ks.filter(k => ACH[k] && achVisible(k)); l.forEach(k => vus.add(k)); return { e, n, l }; });
  Object.keys(ACH).forEach(k => { if (!vus.has(k) && achVisible(k)) G[G.length - 1].l.push(k); });
  return G;
}
function achScreen(){ return new Promise(res => {
  let O = $('achOv'); if (!O){ O = document.createElement('div'); O.id = 'achOv'; O.className = 'ov'; document.body.appendChild(O); }
  const G = achGroupes(), has = k => !!(S.ach && S.ach[k]);
  const tot = G.reduce((t, g) => t + g.l.length, 0), ok = G.reduce((t, g) => t + g.l.filter(has).length, 0);
  if (achTab >= G.length) achTab = 0;
  let sel = null;
  const draw = () => {
    const g = G[achTab], n = g.l.length, cols = n > 12 ? 4 : 3;
    const det = sel && ACH[sel] ? `<div class="achE">${ACH_EMO[sel] || '🏅'}</div><div><b>${ACH[sel][0]}</b>${has(sel) ? '<i class="achV">Obtenu ✓</i>' : '<i class="achL">À débloquer</i>'}<small>${ACH[sel][1]}</small></div>`
      : `<div class="achE">👆</div><div><b>${g.n}</b><small>Touche une médaille pour voir comment l'obtenir.</small></div>`;
    O.innerHTML = `<div class="achBox">
      <div class="achH"><b>Succès</b><span>${ok} / ${tot}</span></div>
      <div class="achBar"><i style="width:${tot ? Math.round(ok / tot * 100) : 0}%"></i></div>
      <div class="achT">${G.map((x, i) => `<button class="${i === achTab ? 'on' : ''}" data-t="${i}"><span>${x.e}</span><small>${x.l.filter(has).length}/${x.l.length}</small></button>`).join('')}</div>
      <div class="achN">${g.e} ${g.n}</div>
      <div class="achG" style="grid-template-columns:repeat(${cols},1fr)">${g.l.map(k => `<button class="achM${has(k) ? ' ok' : ''}${k === sel ? ' sel' : ''}" data-k="${k}"><span>${has(k) ? (ACH_EMO[k] || '🏅') : '🔒'}</span><small>${ACH[k][0]}</small></button>`).join('')}</div>
      <div class="achD">${det}</div>
      <button class="btn alt achX" id="achX">Fermer</button></div>`;
    O.querySelectorAll('.achT [data-t]').forEach(b => b.onclick = () => { blip(); achTab = +b.dataset.t; sel = null; draw(); });
    O.querySelectorAll('.achG [data-k]').forEach(b => b.onclick = () => { blip(); sel = b.dataset.k; draw(); });
    $('achX').onclick = () => { blip(); hide('achOv'); document.body.classList.remove('achOn'); res(-1); };
  };
  draw(); show('achOv'); document.body.classList.add('achOn');
}); }
{ const pl = pickList; pickList = function(title){ if (title === 'Succès') return achScreen(); return pl.apply(this, arguments); }; }
{ const st = document.createElement('style'); st.textContent = `
#achOv{z-index:900}
body.achOn #obj,body.achOn #hint,body.achOn #kcard{visibility:hidden!important}
#achOv .achBox{width:min(94vw,400px);max-height:94vh;display:flex;flex-direction:column;gap:7px;background:linear-gradient(180deg,#221a3a,#140f24);border:2px solid #ffd84a;border-radius:16px;padding:12px;box-shadow:0 12px 40px #000a;color:#fff;font-family:Fredoka,system-ui,sans-serif}
#achOv .achH{display:flex;justify-content:space-between;align-items:baseline}
#achOv .achH b{font-size:22px;color:#ffd84a}#achOv .achH span{font-size:15px;color:#dcd6ff}
#achOv .achBar{height:8px;border-radius:5px;background:#ffffff18;overflow:hidden}#achOv .achBar i{display:block;height:100%;background:linear-gradient(90deg,#ffb02e,#ffd84a)}
#achOv .achT{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
#achOv .achT button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 0;border-radius:10px;border:1px solid #ffffff22;background:#ffffff0d;color:#cfc8ee}
#achOv .achT button span{font-size:20px;line-height:1}#achOv .achT button small{font-size:10px}
#achOv .achT button.on{background:#ffd84a;color:#2a1c08;border-color:#ffd84a}
#achOv .achN{font-size:13px;color:#ffd84a;text-align:center;font-weight:600}
#achOv .achG{display:grid;gap:6px}
#achOv .achM{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;padding:6px 2px;min-height:64px;border-radius:12px;border:1px solid #ffffff1c;background:#ffffff08;color:#8a80aa}
#achOv .achM span{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;background:#ffffff10;filter:grayscale(1);opacity:.7}
#achOv .achM small{font-size:10px;line-height:1.15;text-align:center;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#achOv .achM.ok{color:#fff;border-color:#ffd84a66;background:#ffd84a12}
#achOv .achM.ok span{filter:none;opacity:1;background:radial-gradient(circle at 35% 30%,#fff3b0,#ffb02e);box-shadow:0 0 10px #ffd84a66}
#achOv .achM.sel{outline:2px solid #3ef0ff}
#achOv .achD{display:flex;gap:10px;align-items:center;min-height:62px;padding:8px 10px;border-radius:12px;background:#0006;border:1px solid #ffffff1a}
#achOv .achD .achE{font-size:28px}
#achOv .achD b{display:block;font-size:15px}#achOv .achD small{display:block;font-size:12px;color:#dcd6ff;margin-top:2px}
#achOv .achD i{font-style:normal;font-size:11px;margin-left:6px}#achOv .achV{color:#3fe08a}#achOv .achL{color:#ff9aa8}
#achOv .achX{align-self:center;padding:8px 26px}
`; document.head.appendChild(st); }
