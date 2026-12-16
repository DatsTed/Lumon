/* lumons-course.js : chargé en dernier dans game/course/index.html.
   Lance tout de suite une course de High & Rouillé sur l'« Autoroute d'Ardenval » au volant de l'Ostwald Executive
   (la berline la plus proche de l'Audi A6 d'Alex), puis renvoie la place à Lumons (window.parent, message lumonsCourse).
   Paramètres (après #) : m=sec|pluie, lvl=1..50 (force des rivaux), son=0|1, dest=nom de la ville. */
(function(){
  const Q = new URLSearchParams(location.hash.slice(1));
  const lvl = Math.max(1, Math.min(50, +Q.get('lvl') || 5)), meteo = Q.get('m') === 'pluie' ? 'pluie' : 'sec', dest = Q.get('dest') || 'Ardenval';
  const dire = o => { try { window.parent.postMessage(Object.assign({ lumonsCourse: 1 }, o), '*'); } catch (e) {} };
  /* le tracé : une grande autoroute en boucle, longues courbes et deux échangeurs */
  NTRK.hw = { nom: "Autoroute d'Ardenval", k: 'c', pl: 9, lim: 16, p: [[0, 0], [420, -30], [820, -10], [1120, 50], [1290, 190], [1250, 340], [1060, 400], [820, 360], [600, 420], [330, 430], [60, 380], [-160, 280], [-210, 140], [-130, 40]] };
  if (!SPA_STAGES.some(s => s.id === 'hw')) SPA_STAGES.push({ id: 'hw', nom: NTRK.hw.nom, a: 0, b: 2000 });
  /* une partie propre à Lumons : pas d'écran d'âge, pas d'intro, pas de tutoriel, pas de notes de version */
  try {
    S.age18 = false; S.charte = 0; S.intro = true; S.seenVer = GAME_VER; S.niveau10CinematicSeen = 1;
    S.tx = S.tx || {}; if (typeof TUTX !== 'undefined') for (const k in TUTX) S.tx[k] = 1;
    if (Q.get('son') === '0' && S.audio && typeof S.audio === 'object') S.audio.on = false;
  } catch (e) { console.error(e); }
  /* écran d'attente par-dessus le garage */
  const ov = document.createElement('div'); ov.id = 'lumOv';
  ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:radial-gradient(circle at 50% 40%,#22304a,#07080d);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 18px system-ui,sans-serif;text-align:center;gap:10px';
  ov.innerHTML = '<div style="font-size:46px">🛣️</div><div style="color:#3fe08a;letter-spacing:.1em">RUBER · VIP</div><div>Alex prend l’autoroute</div><div style="font-weight:500;font-size:13px;opacity:.75">direction ' + dest.replace(/</g, '') + '…</div>';
  const pose = () => { if (document.body && !ov.parentNode) document.body.appendChild(ov); };
  pose();
  let parti = false;
  function lance(){
    if (parti) return; parti = true;
    try { if (typeof closeSheet === 'function') closeSheet(); } catch (e) {}
    let c = S.cars.find(x => x.mid === 'audi' && x.lumons);
    if (!c){ c = { uid: S.nuid++, mid: 'audi', etat: 100, xp: 0, lvl: 1, up: {}, inv: 0, mods: {}, lumons: 1 }; S.cars.push(c); }
    const up = Math.min(4, Math.floor(lvl / 10)); c.etat = 100; c.lvl = lvl; PARTS.forEach(p => c.up[p.id] = up);
    S.lvl = Math.max(1, Math.round(lvl / 2));
    const ev = { id: 'lumons_hw', nom: "Autoroute d'Ardenval", lvl: 1, gain: 0, xp: 0, opp: { t: lvl < 20 ? [2, 3] : lvl < 40 ? [3, 4] : [4, 5], up: Math.min(4, Math.floor(lvl / 12)), etat: [70, 95] }, manches: [{ d: 'circuit', m: meteo, sp: 'hw' }] };
    R = { ev, opps: makeOpps(ev), pick: [c.uid], rows: [], auto: false, result: null };
    startManche(0);
    setTimeout(() => { ov.remove(); dire({ depart: 1, ok: typeof view !== 'undefined' && view === 'race' }); }, 400);
  }
  /* fin de course : on rend la main à Lumons (H&R ne paie rien : ce sont les gains de Lumons qui comptent) */
  finalize = function(forfeit){
    try { leaveRace(); } catch (e) {}
    const row = R && R.rows && R.rows[R.rows.length - 1];
    dire({ fin: 1, forfeit: !!forfeit, rank: row ? row.rank : null, n: row ? row.n : null, t: row && typeof row.a === 'number' ? row.a : null });
    ov.innerHTML = '<div style="font-size:40px">🏁</div><div>Retour à Ardenval…</div>'; pose();
  };
  const t0 = Date.now(), att = setInterval(() => {
    pose();
    let pret = false; try { pret = !!(window.THREE && TRK && TRK.ready && typeof startManche === 'function'); } catch (e) {}
    if (pret){ clearInterval(att); try { lance(); } catch (e) { console.error(e); dire({ erreur: String(e && e.message || e) }); } }
    else if (Date.now() - t0 > 45000){ clearInterval(att); dire({ erreur: 'chargement' }); }
  }, 250);
  window.__lumCourse = { lance, Q };
})();
