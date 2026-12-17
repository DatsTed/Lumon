/* ===== v5.1 « Autoroute d'Ardenval » =====
   Demande de Ted : une autoroute qui relie toutes les îles, accessible avec la Carte Ruber VIP d'Alex (un menu pour s'en servir),
   une cinématique où Alex vient nous chercher dans sa voiture, et le mode course de High & Rouillé comme mini-jeu.
   - Menu → tuile « Ruber VIP » (ou Sac → fiche de la carte → « Utiliser ») : Taxi (la carte d'Ardenval), Autoroute (une ville déjà visitée,
     en course ou tranquille), Course sur l'autoroute (retour au même endroit).
   - La course est le vrai jeu High & Rouillé v2.16 (game/course/, fabriqué par tools/course.py) dans une iframe plein écran :
     tracé « Autoroute d'Ardenval », Ostwald Executive (la berline façon A6 d'Alex), 5 rivaux. La place rapporte de l'argent dans Lumons. */
const HW = { ox: 12500, W: 15, H: 100, on: false, sign: null };
let AUTOROUTE = null;
Object.assign(ACH, {
  hw1: ["Sur l'autoroute", "Prendre l'autoroute d'Ardenval avec Alex"],
  hwcourse: ['Pied au plancher', "Faire une course sur l'autoroute"],
  hwwin: ["Roi de l'autoroute", "Gagner une course sur l'autoroute"],
  hw5: ['Ruber Racing', "Gagner 5 courses sur l'autoroute"],
});
if (ITEMS.ruber) ITEMS.ruber.d = (ITEMS.ruber.d || '') + " Menu → « Ruber VIP » : taxi, autoroute d'Ardenval et courses.";
/* ---------- le décor de l'autoroute ---------- */
function hwPanneau(l1, l2, sortie){
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = sortie ? '#1f8a4c' : '#1d4fa3'; x.fillRect(0, 0, 512, 160); x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 144);
  x.fillStyle = '#fff'; x.font = '700 44px Fredoka, system-ui, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left';
  x.fillText(l1, 28, 54); x.font = '600 34px Fredoka, system-ui, sans-serif'; x.fillText(l2 || '', 28, 112);
  x.font = '700 60px system-ui'; x.textAlign = 'right'; x.fillText(sortie ? '↗' : '↑', 488, 84);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.__c = c; return t;
}
function hwSignMaj(nom){ const t = HW.sign; if (!t) return; const n = hwPanneau('Sortie · ' + (nom || 'Garage Wagner'), 'Ruber VIP · Alex au volant', true); t.image = n.image; t.needsUpdate = true; }
function buildAutoroute(){
  const W = HW.W, H = HW.H, m = AUTOROUTE = makeMap('autoroute', W, H, HW.ox, 0, 'route'), g = m.group, T = grid(W, H);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) T[z][x] = (x === 0 || x === W - 1) ? 'T' : '#';
  terrain(m, T); for (let z = 0; z < H; z++) for (let x = 1; x < W - 1; x++) if (x !== 7) setSolid(m, x, z);   // voie du milieu libre : case d'arrivée (7,96) valide pour l'audit ; hors cinématique, le joueur est renvoyé sur la Route 3
  const X = v => m.ox + v, Z = v => m.oz + v, cz = Z(H / 2 - .5);
  box(g, 12.4, .05, H, X(7.5), .13, cz, '#3a3b44', { cast: false });
  box(g, .4, .55, H, X(7.5), .4, cz, '#c9c6bd', { ol: .02 });
  [1.75, 7.05, 7.95, 13.25].forEach(v => box(g, .1, .02, H, X(v), .165, cz, '#f2f2ea', { cast: false }));
  for (let z = 1; z < H; z += 3) [4.4, 10.55].forEach(v => box(g, .1, .02, 1.3, X(v), .165, Z(z), '#f2f2ea', { cast: false }));
  [1.2, 13.8].forEach(v => { box(g, .08, .22, H, X(v), .6, cz, '#b9bdc6', { ol: .015 }); for (let z = 1; z < H; z += 2) box(g, .1, .5, .1, X(v), .38, Z(z), '#8a8e96', { cast: false }); });
  for (let z = 6; z < H; z += 14){ box(g, .14, 3.3, .14, X(7.5), 1.8, Z(z), '#7a7e88'); box(g, 2.6, .08, .1, X(7.5), 3.42, Z(z), '#7a7e88');
    [-1.25, 1.25].forEach(d => box(g, .5, .1, .24, X(7.5 + d), 3.36, Z(z), '#fff2c0', { emi: '#fff2c0', cast: false })); }
  /* portiques et panneaux bleus (le dernier, vert, annonce la sortie choisie) */
  const portique = (z, tex, sortie) => { [0.9, 14.1].forEach(v => box(g, .22, 4.6, .22, X(v), 2.4, Z(z), '#8a8e96'));
    box(g, 13.4, .3, .3, X(7.5), 4.55, Z(z), '#8a8e96', { ol: .02 }); const p = plane(g, 5.2, 1.62, X(10.6), 3.6, Z(z) + .18, tex); if (sortie) HW.sign = tex; return p; };
  portique(78, hwPanneau('E411 · Namuroc', 'Bastognac · Grottes de Han'));
  portique(52, hwPanneau('E40 · Bruxellia', 'Liègenoir · Anversaille'));
  portique(24, hwPanneau('Sortie · Garage Wagner', 'Ruber VIP · Alex au volant', true), true);
  /* panneaux publicitaires au bord */
  const pub = (z, t1, t2, bg, fg) => { box(g, .2, 2.6, .2, X(.4), 1.3, Z(z), '#555'); plane(g, 3.4, 1.5, X(.4), 2.9, Z(z) + .12, labelTex(t1, bg, fg, 512, 200, 64)); if (t2) plane(g, 3.4, .5, X(.4), 1.95, Z(z) + .12, labelTex(t2, bg, '#ffffff', 512, 80, 34)); };
  pub(64, 'SMILE AND EAT', 'Sortie 12 · frites 24 h/24', '#2a1c08', '#ffd400');
  pub(36, 'RUBER', 'Le taxi des VIP', '#101014', '#3fe08a');
  /* la circulation : en face (voies de gauche, vers le bas) et des voitures lentes qu'on double (voie de droite) */
  const flot = [];
  const paints = ['#c23b3b', '#e8e8ee', '#2a63c9', '#141416', '#f0b43a', '#3a8a5a', '#8a8e96'];
  for (let k = 0; k < 7; k++){ const sens = k < 4 ? 1 : -1, o = carModel(k % 3 === 2 ? 'rolls' : 'a6', { paint: paints[k] }); o.rotation.y = sens > 0 ? -PI / 2 : PI / 2; g.add(o);
    flot.push({ o, x: sens > 0 ? (k % 2 ? 2.9 : 5.6) : 11.9, z0: k * 27 + 5, v: sens > 0 ? 16 + k * 2 : -(3 + k) }); }
  m.anim.push(t => { for (const c of flot){ const L = H + 14, z = (((c.z0 + c.v * t) % L) + L) % L - 7; c.o.position.set(X(c.x), .12, Z(z)); }
    /* si l'on se retrouve ici sans Alex (partie rechargée en route), on revient au garage */
    if (!HW.on && cur === m && !HW.sauve){ HW.sauve = 1; setTimeout(() => { runScript(async () => { await goMap(MAPS.route3 || TOWN, MAPS.route3 ? 10 : 18, MAPS.route3 ? 9 : 20, 'down'); }); HW.sauve = 0; }, 400); } });
  m.signs['7,50'] = "L'autoroute d'Ardenval. Alex dit qu'elle relie toutes les îles. Lui la prend surtout la nuit.";
}
RESPAWN.autoroute = ['jf', 'brux'];
{ const bw = buildWorld; buildWorld = async function(...a){ const r = await bw.apply(this, a); try { buildAutoroute(); } catch (e) { console.error('autoroute', e); } return r; }; }
/* ---------- petites aides ---------- */
const hwSl = ms => new Promise(r => setTimeout(r, ms));
function hwCap(qui, txt){ let c = $('hwCap'); if (!c){ c = document.createElement('div'); c.id = 'hwCap'; document.body.appendChild(c); }
  if (!txt){ c.classList.remove('on'); return; } c.innerHTML = (qui ? `<b>${qui}</b>` : '') + txt; c.classList.add('on'); }
const hwKlax = () => { sfx(392, .12, 'square', .05); setTimeout(() => sfx(330, .2, 'square', .05), 140); };
const hwVroum = () => { sfx(70, .9, 'sawtooth', .05); sfx(110, .6, 'square', .02); };
function hwCar(){ const c = carModel('a6', { ruber: 1 }); scene.add(c); return c; }
const hwNiv = () => Math.max(3, Math.min(50, 4 + 5 * (S.badges || []).length + (F().fin ? 8 : 0)));
function hwDest(){ return WMN.filter(n => WMTP[n.k] && typeof ruberOK === 'function' && ruberOK(n.k)); }
/* ---------- la course High & Rouillé (iframe) ---------- */
function hwCourse(nom){ return new Promise(res => {
  if (window.__courseBot){ const d = window.__courseBot; setTimeout(() => res(d), 60); return; }
  const mus = musicOn; musicOn = false;
  const o = document.createElement('div'); o.id = 'courseOv';
  const son = (OPT.music || OPT.sfx) ? 1 : 0, m = (typeof ENV !== 'undefined' && ENV.w === 'drache') ? 'pluie' : 'sec';
  o.innerHTML = `<iframe title="Course High & Rouillé" allow="autoplay" src="course/index.html#lvl=${hwNiv()}&m=${m}&son=${son}&dest=${encodeURIComponent(nom || 'Ardenval')}"></iframe><button id="courseX" aria-label="Quitter la course">✕</button>`;
  document.body.appendChild(o);
  let fini = false;
  const fin = d => { if (fini) return; fini = true; removeEventListener('message', on); setTimeout(() => { o.remove(); musicOn = mus; res(d); }, d && d.fin && !d.forfeit ? 700 : 0); };
  const on = e => { const d = e.data; if (!d || !d.lumonsCourse) return; if (d.depart){ const x = $('courseX'); if (x) x.style.display = 'none'; } if (d.fin || d.erreur) fin(d); };
  addEventListener('message', on);
  $('courseX').onclick = () => { blip(); fin({ fin: 1, forfeit: true }); };
  const fr = o.querySelector('iframe'); fr.addEventListener('load', () => { try { fr.contentWindow.focus(); } catch (e) {} });
}); }
/* gains de la course (dans Lumons) */
function hwGain(d){
  const f = F(); if (!d) return null;
  if (d.erreur){ toast('ruber', 'La course n’a pas pu se charger (connexion ?)'); return null; }
  if (!d.fin || d.forfeit || !d.rank){ toast('ruber', 'Course abandonnée'); return null; }
  f.hwC = (f.hwC || 0) + 1; unlock('hwcourse');
  const r = d.rank, n = d.n || 6, base = [5000, 2500, 1500, 900, 600, 400][r - 1] || 300, gain = Math.round(base * (1 + .1 * (S.badges || []).length) / 50) * 50;
  S.money += gain; toast('money', `${r === 1 ? '1er' : r + 'e'} sur ${n} · +${gain.toLocaleString('fr-BE')} €`);
  if (!f.hwBest || r < f.hwBest) f.hwBest = r;
  if (typeof d.t === 'number' && r === 1 && (!f.hwT || d.t < f.hwT)) f.hwT = +d.t.toFixed(2);
  if (r === 1){ f.hwW = (f.hwW || 0) + 1; unlock('hwwin'); if (f.hwW >= 5) unlock('hw5'); }
  return { r, n, gain };
}
function hwMot(g, nom){
  const ici = nom ? `Bienvenue à ${nom}.` : 'Retour à la case départ.';
  if (!g) return `Et voilà. ${ici} Cinq étoiles pour le chauffeur, hein ?`;
  if (g.r === 1) return `PREMIER ! Tu conduis comme moi le samedi soir. ${ici}`;
  if (g.r <= 3) return `Sur le podium ! La Ruber a 312 000 km, faut pas lui en demander trop. ${ici}`;
  return `Bon… on dira que c'était un tour de reconnaissance. ${ici}`;
}
/* ---------- le voyage avec Alex ---------- */
async function hwVoyage(k, course){
  const f = F(), dest = k && WMTP[k] ? WMTP[k] : null, nom = k ? ((WMN.find(n => n.k === k) || {}).n || 'Ardenval') : null;
  const back = { m: cur, x: player.x, z: player.z };
  if (typeof riding !== 'undefined' && riding) toggleRide(false);
  const fol = typeof follower !== 'undefined' && follower && follower.g;
  let car = null, g = null; HW.on = true;
  const ote = () => { if (car){ scene.remove(car); car = null; } };
  await qCine(async () => { try {
    if (fol) fol.visible = false;
    /* 1. Alex arrive dans sa Ruber */
    if (!cur.room){
      car = hwCar(); const P0 = player.g.position.clone(), z = P0.z + 1.6; car.position.set(P0.x - 10, .1, z); car.rotation.y = 0;
      qShot([P0.x + .6, 3.2, P0.z + 7.2], [P0.x - 1, .8, z]); hwKlax(); hwVroum();
      await tween(1600, q => { const e = 1 - Math.pow(1 - q, 3); car.position.x = P0.x - 10 + e * 9.4; });
      hwCap('Alex', k ? `Carte VIP ? Monte ! Direction ${nom}, par l'autoroute.` : "Carte VIP ? Monte, on va se faire l'autoroute !"); await hwSl(1700);
      const a = P0.clone(); player.yawOv = -PI / 2;
      await tween(450, q => { player.g.position.set(a.x + (car.position.x + .2 - a.x) * q, a.y + Math.sin(q * PI) * .4, a.z + (z - a.z) * q); });
      player.g.visible = false; sfx(220, .08, 'square', .04); await hwSl(350); hwCap(); hwVroum();
      await tween(1500, q => { const e = q * q; car.position.x = P0.x - .6 + e * 16; if (CINE){ CINE.tl.set(car.position.x, .8, z); CINE.sm = .08; } });
      await fadeOut('#000'); ote();
    } else { hwCap('Alex', "Je t'attends devant la porte. Allez, monte !"); await hwSl(1200); await fadeOut('#000'); }
    /* 2. l'autoroute */
    hwSignMaj(nom); player.yawOv = null; gotoMap(AUTOROUTE, 7, 96, 'up'); player.g.visible = false; if (fol) fol.visible = false;
    car = hwCar(); const A = AUTOROUTE, X0 = A.ox + 9.2; car.rotation.y = PI / 2; car.position.set(X0, .12, A.oz + 98);
    qShot([X0 + 1.4, 2.6, A.oz + 104], [X0, 1, A.oz + 92]); $('fade').style.opacity = 0;
    hwCap('', k ? `Autoroute d'Ardenval · direction ${nom}` : "Autoroute d'Ardenval"); hwVroum();
    await tween(6500, q => { const zz = A.oz + 98 - q * 84, xx = X0 + Math.sin(q * PI * 3) * .25; car.position.set(xx, .12, zz); car.rotation.z = Math.sin(q * 40) * .006;
      if (CINE) camShot([xx + .45, 2.4 + Math.sin(q * PI) * .9, zz + 6.4], [xx + .15, .8, zz - 9], { silent: 1 }); });
    hwCap();
    /* 3. la course */
    if (course){ hwCap('Alex', "Cinq voitures nous collent au train… On leur montre ce que vaut la Ruber ?"); await hwSl(1500); hwCap();
      const d = await hwCourse(nom || 'Ardenval'); g = hwGain(d); }
    await fadeOut('#000'); ote();
    /* 4. l'arrivée */
    if (dest && MAPS[dest[0]]) gotoMap(MAPS[dest[0]], dest[1], dest[2], 'down'); else gotoMap(back.m, back.x, back.z, 'down');
    player.g.visible = false; if (fol) fol.visible = false;
    const P1 = player.g.position.clone();
    if (!cur.room){
      car = hwCar(); const z = P1.z + 1.6; car.position.set(P1.x - 12, .1, z); car.rotation.y = 0;
      qShot([P1.x + .6, 3.2, P1.z + 7.2], [P1.x, .8, z]); $('fade').style.opacity = 0; hwVroum();
      await tween(1500, q => { const e = 1 - Math.pow(1 - q, 3); car.position.x = P1.x - 12 + e * 11.6; });
      player.g.visible = true; const a = new V(car.position.x + .2, P1.y, z);
      await tween(420, q => { player.g.position.set(a.x + (P1.x - a.x) * q, P1.y + Math.sin(q * PI) * .4, a.z + (P1.z - a.z) * q); });
      player.place(); hwCap('Alex', hwMot(g, nom)); await hwSl(2000); hwCap(); hwKlax();
      await tween(1400, q => { const e = q * q; car.position.x = P1.x - .4 + e * 18; });
    } else { $('fade').style.opacity = 0; player.g.visible = true; hwCap('Alex', hwMot(g, nom)); await hwSl(1800); hwCap(); }
  } finally { ote(); hwCap(); HW.on = false; player.yawOv = null; player.g.visible = true; try { player.place(); } catch (e) {} if (fol) fol.visible = true; try { refreshFollower(); } catch (e) {} $('fade').style.opacity = 0; } });
  f.hwN = (f.hwN || 0) + 1; unlock('hw1'); setObj(); saveGame();
}
/* ---------- le menu de la carte ---------- */
function hwMenu(){ return new Promise(res => {
  let O = $('hwOv'); if (!O){ O = document.createElement('div'); O.id = 'hwOv'; O.className = 'ov'; document.body.appendChild(O); }
  const f = F(), D = hwDest(), stat = `${f.hwC || 0} course${(f.hwC || 0) > 1 ? 's' : ''} · ${f.hwW || 0} victoire${(f.hwW || 0) > 1 ? 's' : ''}${f.hwT ? ' · record ' + f.hwT.toFixed(1).replace('.', ',') + ' s' : ''}`;
  const carte = `<div class="vipC"><div class="vipL">RUBER</div><div class="vipV">VIP</div><div class="vipP"></div><div class="vipN">${(S.name || 'Dresseur').replace(/</g, '')}</div><div class="vipA">Alex Wagner · chauffeur</div></div>`;
  const fin = v => { hide('hwOv'); res(v); };
  const page = (h, bind) => { O.innerHTML = `<div class="vipBox">${carte}${h}</div>`; bind(); show('hwOv'); };
  const accueil = () => page(`<div class="vipS">${stat}</div><div class="vipG">
     <button class="btn" id="hwTaxi">🚕 Taxi<small>Une ville sur la carte</small></button>
     <button class="btn" id="hwAuto">🛣️ Autoroute<small>Course ou balade</small></button>
     <button class="btn" id="hwRace">🏁 Course<small>Et retour ici</small></button>
     <button class="btn alt" id="hwX">Fermer</button></div>`, () => {
    $('hwX').onclick = () => { blip(); fin(null); };
    $('hwTaxi').onclick = () => { blip(); fin(async () => { await worldMap(); }); };
    $('hwRace').onclick = () => { blip(); fin(() => hwVoyage(null, true)); };
    $('hwAuto').onclick = () => { blip(); villes(); };
  });
  const villes = () => page(`<div class="vipS">Où va-t-on ? (les villes où tu es déjà allé)</div><div class="vipV3">${D.map((n, i) => `<button class="btn" data-i="${i}">${n.n}</button>`).join('') || '<i>Aucune ville pour l’instant</i>'}</div>
     <div class="vipG1"><button class="btn alt" id="hwB">Retour</button></div>`, () => {
    $('hwB').onclick = () => { blip(); accueil(); };
    O.querySelectorAll('.vipV3 [data-i]').forEach(b => b.onclick = () => { blip(); mode(D[+b.dataset.i]); });
  });
  const mode = n => page(`<div class="vipS">Direction <b>${n.n}</b>. Alex a une petite lueur dans les yeux…</div><div class="vipG">
     <button class="btn" id="hwC1">🏁 La course !<small>Mode course de High & Rouillé</small></button>
     <button class="btn" id="hwC0">😎 Tranquille<small>On admire le paysage</small></button>
     <button class="btn alt" id="hwB">Retour</button></div>`, () => {
    $('hwB').onclick = () => { blip(); villes(); };
    $('hwC1').onclick = () => { blip(); fin(() => hwVoyage(n.k, true)); };
    $('hwC0').onclick = () => { blip(); fin(() => hwVoyage(n.k, false)); };
  });
  accueil(); sfx(523, .08, 'triangle', .06); sfx(784, .1, 'triangle', .05);
}); }
/* une tuile « Ruber VIP » dans le Menu dès qu'on a la carte ; le voyage part une fois le menu fermé */
{ const mt = menuTiles; menuTiles = async function(pl, items, cancel){
  if (window.__hwGo) return -1;
  if (!S.bag || !S.bag.ruber) return mt.call(this, pl, items, cancel);
  let pris = false;
  const pl2 = (t, its, c) => { const n = its.length; const p = pl(t, its.concat([{ html: `<span class="tico">${ico('ruber', 34)}</span><b>Ruber VIP</b><small>Taxi, autoroute</small>` }]), c);
    return Promise.resolve(p).then(i => { if (i === n){ pris = true; return -2; } return i; }); };
  for (;;){ const i = await mt.call(this, pl2, items, cancel); if (!pris) return i; pris = false;
    const plan = await hwMenu(); if (plan){ window.__hwGo = plan; return -1; } } }; }
{ const om = openMenu; openMenu = async function(){ const r = await om.apply(this, arguments); if (window.__hwGo){ const go = window.__hwGo; window.__hwGo = null; try { await go(); } catch (e) { console.error('autoroute', e); } } return r; }; }
/* la fiche de la carte : bouton « Utiliser » */
{ const f0 = ficheScreen; ficheScreen = function(k){ const p = f0.apply(this, arguments); try { if (k === 'ruber'){ const fb = document.querySelector('#ficheOv .fB');
  const b = document.createElement('button'); b.className = 'btn'; b.textContent = '🚕 Utiliser';
  b.onclick = async () => { blip(); hide('ficheOv'); const plan = await hwMenu(); if (plan){ window.__hwGo = plan; try { $('fX').click(); } catch (e) {} try { if ($('sacX')) $('sacX').click(); } catch (e) {} } else show('ficheOv'); };
  fb.insertBefore(b, fb.firstChild); } } catch (e) {} return p; }; }
{ const fu = ficheUsage; ficheUsage = function(k){ if (k === 'ruber') return "Touche « Utiliser » (ou Menu → Ruber VIP) : Alex t'emmène en taxi dans une ville déjà visitée, ou sur l'autoroute d'Ardenval pour une balade ou une course (le mode course de High & Rouillé). La course rapporte de l'argent selon ta place."; return fu.apply(this, arguments); }; }
/* journal */
{ const j0 = journal; journal = function(){ const Q = j0(), f = F(); if (S.bag && S.bag.ruber){
  Q.push({ html: `<span class="grow">${f.hwW ? '✅' : '▫️'} <b>L'autoroute d'Ardenval</b><br><small>${f.hwW ? `Déjà ${f.hwW} victoire${f.hwW > 1 ? 's' : ''} sur ${f.hwC} course${f.hwC > 1 ? 's' : ''}. Alex en parle à tout le monde.` : "Menu → Ruber VIP → Autoroute : Alex t'emmène où tu veux. Gagne une course sur l'autoroute."}</small></span>` }); } return Q; }; }
/* habillage */
{ const st = document.createElement('style'); st.textContent = `
#hwOv .vipBox{width:min(92vw,380px);display:flex;flex-direction:column;gap:10px;align-items:stretch}
#hwOv .vipC{position:relative;height:150px;border-radius:16px;background:linear-gradient(135deg,#1a1c22,#0b0c10 55%,#1d2a22);border:2px solid #3fe08a;box-shadow:0 10px 30px #0008,inset 0 0 40px #3fe08a22;overflow:hidden;color:#fff;font-family:Fredoka,system-ui,sans-serif}
#hwOv .vipC:after{content:'';position:absolute;inset:-40% -10%;background:linear-gradient(115deg,transparent 40%,#ffffff1a 50%,transparent 60%);animation:vipBr 3.2s infinite}
@keyframes vipBr{from{transform:translateX(-60%)}to{transform:translateX(60%)}}
#hwOv .vipL{position:absolute;left:18px;top:14px;font:700 30px Fredoka,system-ui;color:#3fe08a;letter-spacing:.12em}
#hwOv .vipV{position:absolute;right:18px;top:16px;font:700 18px system-ui;color:#ffd84a;border:2px solid #ffd84a;border-radius:8px;padding:1px 8px}
#hwOv .vipP{position:absolute;left:20px;top:62px;width:40px;height:30px;border-radius:6px;background:linear-gradient(135deg,#e8c56a,#a8823a)}
#hwOv .vipN{position:absolute;left:20px;bottom:30px;font:600 17px system-ui;letter-spacing:.06em;text-transform:uppercase}
#hwOv .vipA{position:absolute;left:20px;bottom:10px;font:500 12px system-ui;opacity:.75}
#hwOv .vipS{text-align:center;font-size:13px;color:#dcd6ff}
#hwOv .vipG{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#hwOv .vipG .btn{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px}
#hwOv .vipG small{font-size:11px;opacity:.8;font-weight:500}
#hwOv .vipV3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}
#hwOv .vipV3 .btn{padding:8px 4px;font-size:12px}
#hwOv .vipG1{display:flex;justify-content:center}
#hwCap{position:fixed;left:50%;bottom:7%;transform:translateX(-50%) translateY(10px);max-width:86vw;background:#0d0b16e8;color:#fff;border:2px solid #3fe08a;border-radius:12px;padding:9px 14px;font:500 15px system-ui,sans-serif;z-index:60;opacity:0;transition:.25s;pointer-events:none;text-align:center}
#hwCap.on{opacity:1;transform:translateX(-50%)}
#hwCap b{color:#3fe08a;margin-right:6px}
#courseOv{position:fixed;inset:0;z-index:9500;background:#07080d}
#courseOv iframe{border:0;width:100%;height:100%;display:block}
#courseX{position:absolute;top:6px;left:6px;width:30px;height:30px;border-radius:50%;border:1px solid #fff4;background:#0008;color:#fff;font-size:15px;z-index:2}
`; document.head.appendChild(st); }
