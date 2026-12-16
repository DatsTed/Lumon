/* ===== 10_ardenval.js : les plateaux du flipper aux couleurs d'Ardenval (v5.0) =====
   Demande de Ted : des fonds et des dessins dans la direction artistique de Lumons (traits épais foncés, couleurs franches, Belgique),
   et des idées venues des flippers à monstres de poche : flèches lumineuses CAPTURE / ÉVOLUTION, anneau du Lumidex autour du trou,
   un Lumon mascotte par table, un bandeau d'Ardenval en bas.
   05_flipper3d.js appelle lumFieldArt(x, i, T, S3) dans paintField(), juste après le dessin du sol (une ligne, repérée « v5.0 »). */
const ART_TRAIT = '#1d1626', PI = Math.PI;
function artPath(x, pts, close){ x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (close) x.closePath(); }
function artFill(x, col, trait){ x.fillStyle = col; x.fill(); if (trait !== false){ x.strokeStyle = ART_TRAIT; x.lineWidth = trait || 3; x.lineJoin = 'round'; x.stroke(); } }
function artCirc(x, cx, cy, r, col, trait){ x.beginPath(); x.arc(cx, cy, r, 0, 7); artFill(x, col, trait); }
/* une tête de Lumon (chibi) : corps rond, oreilles, gros yeux brillants, joues */
function artLumon(x, cx, cy, r, o){
  o = Object.assign({ c1: '#e8a040', c2: '#fff0c8', ears: 'pointe', yeux: '#1d1626', joues: '#ff7a8a' }, o);
  x.save(); x.lineJoin = 'round';
  if (o.ears === 'pointe') [-1, 1].forEach(s => { artPath(x, [[cx + s * r * .35, cy - r * .7], [cx + s * r * .95, cy - r * 1.35], [cx + s * r * .95, cy - r * .3]], true); artFill(x, o.c1); });
  else if (o.ears === 'rond') [-1, 1].forEach(s => artCirc(x, cx + s * r * .72, cy - r * .72, r * .36, o.c1));
  else if (o.ears === 'long') [-1, 1].forEach(s => { x.beginPath(); x.ellipse(cx + s * r * .78, cy - r * .2, r * .24, r * .62, s * .5, 0, 7); artFill(x, o.c1); });
  else if (o.ears === 'feuille') { x.beginPath(); x.ellipse(cx, cy - r * 1.12, r * .22, r * .5, .3, 0, 7); artFill(x, '#5fae3a'); }
  artCirc(x, cx, cy, r, o.c1);
  x.beginPath(); x.ellipse(cx, cy + r * .32, r * .62, r * .48, 0, 0, 7); artFill(x, o.c2, false);
  [-1, 1].forEach(s => { x.beginPath(); x.ellipse(cx + s * r * .36, cy - r * .1, r * .17, r * .23, 0, 0, 7); artFill(x, o.yeux, false); artCirc(x, cx + s * r * .32, cy - r * .18, r * .07, '#ffffff', false); });
  x.fillStyle = o.joues; x.globalAlpha *= .7; [-1, 1].forEach(s => { x.beginPath(); x.ellipse(cx + s * r * .62, cy + r * .18, r * .14, r * .08, 0, 0, 7); x.fill(); }); x.globalAlpha /= .7;
  x.strokeStyle = ART_TRAIT; x.lineWidth = 2.4; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy + r * .2, r * .2, .25, PI - .25); x.stroke();
  if (o.lunettes){ x.fillStyle = '#1d1626'; [-1, 1].forEach(s => { x.beginPath(); x.ellipse(cx + s * r * .36, cy - r * .12, r * .26, r * .17, 0, 0, 7); x.fill(); }); x.fillRect(cx - r * .12, cy - r * .16, r * .24, r * .06); }
  if (o.casque){ x.beginPath(); x.arc(cx, cy - r * .05, r * 1.18, 0, 7); x.strokeStyle = 'rgba(200,240,255,.9)'; x.lineWidth = 3; x.stroke(); }
  x.restore();
}
/* flèche « insert » de flipper, avec son mot (allumée = plus opaque) */
function artFleche(x, cx, cy, ang, mot, col){
  x.save(); x.translate(cx, cy); x.rotate(ang);
  artPath(x, [[0, -26], [13, -6], [6, -6], [6, 18], [-6, 18], [-6, -6], [-13, -6]], true);
  const g = x.createLinearGradient(0, -26, 0, 18); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, col); g.addColorStop(1, col);
  x.globalAlpha = .85; artFill(x, g, 2.2); x.globalAlpha = 1; x.restore();
  x.save(); x.translate(cx < 180 ? cx - 14 : cx + 14, cy + 32); x.font = '900 8px system-ui,sans-serif'; x.textAlign = cx < 180 ? 'left' : 'right';
  x.lineWidth = 3; x.strokeStyle = ART_TRAIT; x.strokeText(mot, 0, 0); x.fillStyle = '#fff6c0'; x.fillText(mot, 0, 0); x.restore();
}
/* les décors, table par table (repère du plateau : 360 × 600, y vers le bas) */
const ART_TABLES = [
  /* 0 Smile and Eat : la friterie */
  (x) => {
    x.save(); x.globalAlpha = .22; [['#141016', 0], ['#ffd400', 1], ['#e8232a', 2]].forEach(([c, k]) => { x.fillStyle = c; artPath(x, [[-20 + k * 46, 600], [40 + k * 46, 600], [400, 230 + k * 46], [400, 170 + k * 46]], true); x.fill(); }); x.restore();
    x.save(); x.globalAlpha = .62; x.translate(180, 420);
    for (let k = 0; k < 9; k++){ const a = -.5 + k * .125; x.save(); x.rotate(a * .7); artPath(x, [[-6, -10], [6, -10], [6, -92 - (k % 3) * 10], [-6, -92 - (k % 3) * 10]], true); artFill(x, '#ffc83a', 2.4); x.restore(); }
    artPath(x, [[-62, -24], [62, -24], [12, 92], [-12, 92]], true); artFill(x, '#e8232a', 3);
    artPath(x, [[-50, -4], [50, -4], [36, 30], [-36, 30]], true); artFill(x, '#fff6e0', 2);
    x.font = '900 18px system-ui'; x.textAlign = 'center'; x.fillStyle = '#e8232a'; x.fillText('S&E', 0, 20);
    x.beginPath(); x.ellipse(32, -34, 22, 14, 0, 0, 7); artFill(x, '#fffbe8', 2.4); x.restore();
    x.save(); x.globalAlpha = .7; artLumon(x, 286, 470, 26, { c1: '#e8b060', c2: '#fff0c8', ears: 'rond' }); x.restore(); },
  /* 1 Night White : la ville la nuit, le vinyle, Laïka à lunettes */
  (x) => {
    x.save(); x.globalAlpha = .55; let px = 0; const H = [60, 96, 70, 120, 84, 104, 64, 90];
    H.forEach((h, k) => { const w = 45; artPath(x, [[px, 520], [px, 520 - h], [px + w, 520 - h], [px + w, 520]], true); artFill(x, '#2a1040', 2.4);
      for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 22); b++) if ((a + b + k) % 3) { x.fillStyle = ['#ff2bd6', '#3ef0ff', '#ffd84a'][(a + k) % 3]; x.fillRect(px + 8 + a * 12, 520 - h + 10 + b * 20, 6, 9); }
      px += w; });
    artCirc(x, 290, 370, 30, '#fff0fa', 3); artCirc(x, 302, 362, 26, '#2a1040', false);
    x.translate(110, 400); artCirc(x, 0, 0, 44, '#141016', 3); [36, 28, 20].forEach(r => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 1.2; x.stroke(); }); artCirc(x, 0, 0, 12, '#ff2bd6', 2); x.restore();
    x.save(); x.globalAlpha = .75; artLumon(x, 230, 430, 30, { c1: '#2a2028', c2: '#c88a4a', ears: 'pointe', lunettes: true }); x.restore(); },
  /* 2 Sources de Spa : fontaine, bulles, feuilles */
  (x) => {
    x.save(); x.globalAlpha = .55; x.translate(180, 440);
    x.beginPath(); x.ellipse(0, 50, 92, 22, 0, 0, 7); artFill(x, '#3a8ae8', 3); x.beginPath(); x.ellipse(0, 46, 76, 14, 0, 0, 7); artFill(x, '#9ad8ff', false);
    artPath(x, [[-14, 46], [-10, -40], [10, -40], [14, 46]], true); artFill(x, '#e8e4d8', 2.6);
    for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 3; k++){ x.beginPath(); x.moveTo(0, -44); x.quadraticCurveTo(s * (40 + k * 20), -110 + k * 12, s * (60 + k * 22), 40); x.strokeStyle = 'rgba(160,230,255,.9)'; x.lineWidth = 3; x.stroke(); }
    x.restore();
    x.save(); x.globalAlpha = .45; for (let k = 0; k < 18; k++){ const bx = 30 + (k * 97) % 300, by = 360 + (k * 53) % 160, r = 4 + (k % 4) * 3; x.beginPath(); x.arc(bx, by, r, 0, 7); x.strokeStyle = '#e8fff4'; x.lineWidth = 1.6; x.stroke(); } x.restore();
    x.save(); x.globalAlpha = .7; artLumon(x, 70, 470, 24, { c1: '#3a8ad8', c2: '#c8f0ff', ears: 'long' }); x.restore(); },
  /* 3 Terrils : les terrils, le chevalement, le soleil couchant */
  (x) => {
    x.save(); x.globalAlpha = .55; artCirc(x, 250, 380, 40, '#ffb020', 3);
    artPath(x, [[-10, 520], [110, 360], [230, 520]], true); artFill(x, '#3a2a20', 3); artPath(x, [[150, 520], [270, 400], [390, 520]], true); artFill(x, '#2a1e18', 3);
    for (let k = 0; k < 5; k++){ x.beginPath(); x.moveTo(70 + k * 16, 470 - k * 22); x.lineTo(90 + k * 18, 478 - k * 22); x.strokeStyle = 'rgba(255,170,60,.6)'; x.lineWidth = 2; x.stroke(); }
    x.translate(300, 330); artPath(x, [[-26, 120], [-6, 0], [6, 0], [26, 120]], false); x.strokeStyle = ART_TRAIT; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#8a8a96'; x.lineWidth = 2.5; x.stroke();
    x.beginPath(); x.arc(0, -4, 18, 0, 7); x.strokeStyle = ART_TRAIT; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#c9a14a'; x.lineWidth = 2.6; x.stroke(); for (let k = 0; k < 6; k++){ x.beginPath(); x.moveTo(0, -4); x.lineTo(Math.cos(k) * 18, -4 + Math.sin(k) * 18); x.stroke(); }
    x.restore();
    x.save(); x.globalAlpha = .75; artLumon(x, 120, 300 + 160, 26, { c1: '#3a3430', c2: '#ff9a3a', ears: 'pointe' }); x.restore(); },
  /* 4 Métro Bruxellia : l'Atomium et le plan du métro */
  (x) => {
    x.save(); x.globalAlpha = .5; const L = [['#e8232a', [[20, 380], [120, 380], [180, 440], [340, 440]]], ['#ffd400', [[40, 520], [140, 460], [240, 460], [340, 380]]], ['#3a8ae8', [[60, 330], [60, 420], [160, 500], [320, 500]]]];
    L.forEach(([c, p]) => { artPath(x, p); x.strokeStyle = ART_TRAIT; x.lineWidth = 9; x.lineCap = 'round'; x.stroke(); x.strokeStyle = c; x.lineWidth = 5; x.stroke(); p.forEach(q => artCirc(x, q[0], q[1], 5, '#ffffff', 2)); });
    x.restore();
    x.save(); x.globalAlpha = .62; x.translate(240, 370); const S = [[0, -70], [-40, -35], [40, -35], [0, 0], [-40, 35], [40, 35], [0, 70], [-22, -2], [22, 2]];
    [[0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3], [0, 1], [0, 2], [1, 4], [2, 5], [4, 6], [5, 6]].forEach(([a, b]) => { x.beginPath(); x.moveTo(S[a][0], S[a][1]); x.lineTo(S[b][0], S[b][1]); x.strokeStyle = ART_TRAIT; x.lineWidth = 7; x.stroke(); x.strokeStyle = '#c8d0dc'; x.lineWidth = 3.5; x.stroke(); });
    S.slice(0, 7).forEach(p => { artCirc(x, p[0], p[1], 13, '#dfe6ee', 2.6); artCirc(x, p[0] - 4, p[1] - 4, 4, '#ffffff', false); }); x.restore();
    x.save(); x.globalAlpha = .9; x.fillStyle = '#e8232a'; x.fillRect(66, 452, 34, 34); x.strokeStyle = ART_TRAIT; x.lineWidth = 2.5; x.strokeRect(66, 452, 34, 34); x.font = '900 26px system-ui'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('M', 83, 479); x.restore(); },
  /* 5 Cosmos : planète à anneau, lune, comète, Lumon astronaute */
  (x) => {
    x.save(); x.globalAlpha = .6; artCirc(x, 110, 400, 50, '#8f6bff', 3); x.beginPath(); x.ellipse(110, 400, 82, 18, -.35, 0, 7); x.strokeStyle = ART_TRAIT; x.lineWidth = 6; x.stroke(); x.strokeStyle = '#ffd84a'; x.lineWidth = 3; x.stroke();
    artCirc(x, 290, 350, 22, '#e8e4f0', 2.6); [[284, 344, 5], [296, 358, 4]].forEach(c => artCirc(x, c[0], c[1], c[2], '#c8c0d8', 1.2));
    x.beginPath(); x.moveTo(330, 470); x.lineTo(250, 520); x.strokeStyle = 'rgba(255,240,180,.8)'; x.lineWidth = 6; x.lineCap = 'round'; x.stroke(); artCirc(x, 330, 470, 8, '#fff6c0', 2.4); x.restore();
    x.save(); x.globalAlpha = .75; artLumon(x, 230, 460, 26, { c1: '#f4f4f8', c2: '#c8d8ff', ears: 'rond', casque: true }); x.restore(); },
  /* 6 Route 5 : la route qui file, les peupliers, le panneau */
  (x) => {
    x.save(); x.globalAlpha = .5; artPath(x, [[130, 330], [230, 330], [330, 560], [30, 560]], true); artFill(x, '#3a3a44', 3);
    for (let k = 0; k < 6; k++){ const t = k / 6, y = 340 + t * t * 220, w = 3 + t * 6, h = 8 + t * 20; x.fillStyle = '#fff6c0'; x.fillRect(180 - w / 2, y, w, h); }
    [[60, 380], [40, 440], [300, 380], [320, 440]].forEach(([px, py]) => { x.beginPath(); x.ellipse(px, py, 11, 34, 0, 0, 7); artFill(x, '#4a8a2a', 2.4); x.fillStyle = '#5a3a1a'; x.fillRect(px - 2, py + 32, 4, 12); }); x.restore();
    x.save(); x.globalAlpha = .85; x.translate(270, 340); x.fillStyle = '#2a6ad8'; x.strokeStyle = ART_TRAIT; x.lineWidth = 2.5; x.fillRect(-44, -14, 88, 26); x.strokeRect(-44, -14, 88, 26); x.font = '800 11px system-ui'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('ARDENVAL ↑', 0, 4); x.restore(); },
  /* 7 Anneau Néon : anneaux, éclairs, et un petit dragon électrique */
  (x) => {
    x.save(); x.globalAlpha = .55; [40, 70, 100].forEach((r, k) => { x.beginPath(); x.arc(180, 430, r, 0, 7); x.strokeStyle = ART_TRAIT; x.lineWidth = 7; x.stroke(); x.strokeStyle = ['#4aa8ff', '#ff2bd6', '#3ef0ff'][k]; x.lineWidth = 3.5; x.stroke(); });
    [[70, 360], [290, 380]].forEach(([px, py]) => { artPath(x, [[px, py], [px - 12, py + 26], [px, py + 26], [px - 10, py + 54], [px + 16, py + 18], [px + 4, py + 18], [px + 14, py]], true); artFill(x, '#ffd84a', 2.4); }); x.restore();
    x.save(); x.globalAlpha = .8; artLumon(x, 180, 430, 24, { c1: '#f6c80f', c2: '#fff6c0', ears: 'pointe', joues: '#ff4f4f' }); x.restore(); },
  null, // 8 : la Tour du Légendaire a son propre décor (losanges dorés, cadre)
];
ART_TABLES[8] = (x) => {
  x.save(); x.globalAlpha = .6; x.translate(180, 420);
  artPath(x, [[-40, 100], [-28, -50], [28, -50], [40, 100]], true); artFill(x, '#5a3a5a', 3);
  for (let k = 0; k < 4; k++){ x.fillStyle = '#ffd84a'; x.fillRect(-8, -30 + k * 30, 16, 12); }
  x.beginPath(); x.ellipse(0, -84, 26, 34, 0, 0, 7); artFill(x, '#e3b94d', 3); [-10, 4].forEach((dy, k) => { x.beginPath(); x.moveTo(-22, -84 + dy); x.lineTo(22, -84 + dy + (k ? 6 : -6)); x.strokeStyle = '#fff6c0'; x.lineWidth = 2; x.stroke(); });
  artPath(x, [[-24, -122], [-24, -140], [-12, -130], [0, -146], [12, -130], [24, -140], [24, -122]], true); artFill(x, '#ffd84a', 2.4);
  [-1, 1].forEach(s => { for (let k = 0; k < 5; k++){ x.beginPath(); x.ellipse(s * (54 + k * 4), 40 - k * 26, 7, 14, s * (.6 + k * .1), 0, 7); artFill(x, '#7ac04a', 1.6); } });
  x.restore(); };
/* bandeau d'Ardenval, flèches CAPTURE / ÉVOLUTION, anneau du Lumidex */
function lumFieldArt(x, i, T, S3){
  x.save();
  try { const f = ART_TABLES[i]; if (f) f(x); } catch (e) { console.error('lumFieldArt', e); }
  x.restore();
  x.save();
  /* anneau du Lumidex autour du trou central (inspiré des trous de capture des flippers à monstres) */
  try { const h = S3.hole; if (h){ x.globalAlpha = .75; x.beginPath(); x.arc(h.x, h.y, h.r + 16, 0, 7); x.strokeStyle = ART_TRAIT; x.lineWidth = 8; x.stroke();
    x.beginPath(); x.arc(h.x, h.y, h.r + 16, PI, 0); x.strokeStyle = '#e8232a'; x.lineWidth = 4.5; x.stroke(); x.beginPath(); x.arc(h.x, h.y, h.r + 16, 0, PI); x.strokeStyle = '#8a4ae8'; x.stroke();
    x.font = '900 8px system-ui'; x.textAlign = 'center'; x.lineWidth = 3; x.strokeStyle = ART_TRAIT; x.strokeText('LUMIDEX', h.x, h.y + h.r + 32); x.fillStyle = '#fff6c0'; x.fillText('LUMIDEX', h.x, h.y + h.r + 32); } } catch (e) {}
  /* flèches des couloirs de retour : CAPTURE à gauche, ÉVOLUTION à droite */
  artFleche(x, 34, 400, 0, 'CAPTURE', '#e8232a'); artFleche(x, 326, 400, 0, 'ÉVOLUTION', '#8a4ae8');
  /* bandeau en bas : Ardenval */
  x.globalAlpha = .85; x.translate(180, 566); artPath(x, [[-70, -9], [70, -9], [62, 0], [70, 9], [-70, 9], [-62, 0]], true); artFill(x, '#5a3a8a', 2.2);
  x.font = '900 9px system-ui'; x.textAlign = 'center'; x.fillStyle = '#ffd84a'; x.fillText('★ ARDENVAL ★', 0, 3.5);
  x.restore();
}
