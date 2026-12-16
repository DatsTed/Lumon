/* lumons-tete.js : chargé en premier dans game/course/index.html (copie de High & Rouillé).
   La course tourne sur le même domaine que Lumons et que le vrai High & Rouillé : on range sa sauvegarde à part
   (préfixe « lumons-course: ») pour ne jamais toucher ni à la partie de Lumons, ni à celle de High & Rouillé. */
(function(){
  window.LUMONS_COURSE = 1;
  const P = 'lumons-course:', L = window.localStorage, SP = Storage.prototype;
  const g = SP.getItem, s = SP.setItem, r = SP.removeItem, k = SP.key, c = SP.clear;
  SP.getItem = function(x){ return g.call(this, this === L ? P + x : x); };
  SP.setItem = function(x, v){ return s.call(this, this === L ? P + x : x, v); };
  SP.removeItem = function(x){ return r.call(this, this === L ? P + x : x); };
  SP.clear = function(){ if (this !== L) return c.call(this); const a = []; for (let i = 0; i < L.length; i++){ const n = k.call(L, i); if (n && n.indexOf(P) === 0) a.push(n); } a.forEach(n => r.call(L, n)); };
})();
