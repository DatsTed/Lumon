/* ---- v4.5 : corrections demandées par Ted (16 décembre) ----
   1. Portes et sorties enfermées par un buisson de décor : on retire les buissons qui forment la poche (v3.4 ne regardait que la case devant la porte).
   2. Le son se coupe quand le jeu passe en arrière-plan (autre appli, écran verrouillé) et revient au retour.
   3. Mode test : un bouton « ⏩ Passer » pendant les combats, qui les compte comme gagnés. */
function v45Poches(){const out=[],D=[[1,0],[-1,0],[0,1],[0,-1]];
 for(const m of Object.values(MAPS)){if(!m||!m.bushM||!m.W||!m.solid)continue;const ok=(x,z)=>walkable(m,x,z),buisson=(x,z)=>!!m.bushM[x+','+z];
  const P=[];for(const k of Object.keys(m.steps)){const[x,z]=k.split(',').map(Number);if(ok(x,z))P.push([x,z])}
  for(const k of Object.keys(m.doors)){const[x,z]=k.split(',').map(Number);for(const[dx,dz]of D)if(ok(x+dx,z+dz))P.push([x+dx,z+dz])}
  if(P.length<2)continue;
  const comp=(sx,sz)=>{const s=new Set([sx+','+sz]),q=[[sx,sz]];while(q.length){const[a,b]=q.shift();for(const[dx,dz]of D){const c=a+dx,d=b+dz,k=c+','+d;if(!s.has(k)&&ok(c,d)){s.add(k);q.push([c,d])}}}return s};
  let best=null,nb=-1;for(const p of P){const s=comp(p[0],p[1]),n=P.filter(q=>s.has(q.join())).length;if(n>nb){nb=n;best=s}}
  for(const p of P){if(best.has(p.join()))continue;
   // plus court chemin qui ne traverse que des cases libres ou des buissons
   const prev=new Map([[p.join(),null]]),q=[p];let fin=null;
   while(q.length&&!fin){const[a,b]=q.shift();for(const[dx,dz]of D){const c=a+dx,d=b+dz,k=c+','+d;if(prev.has(k)||c<0||d<0||c>=m.W||d>=m.H)continue;if(!(ok(c,d)||buisson(c,d)))continue;prev.set(k,a+','+b);if(best.has(k)){fin=k;break}q.push([c,d])}}
   if(!fin)continue;let k=fin;while(k){if(m.bushM[k]){m.bushM[k].forEach(o=>{if(o.parent)o.parent.remove(o)});delete m.bushM[k];const[x,z]=k.split(',').map(Number);setSolid(m,x,z,0);out.push(m.id+' '+k)}k=prev.get(k)}
   for(const s of comp(p[0],p[1]))best.add(s)}}
 return out}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{window.__v45poches=v45Poches()}catch(e){console.error('v45 poches',e)}return r}}
// ---- le son en arrière-plan
function v45Son(){try{if(typeof AC==='undefined'||!AC)return;if(document.hidden){if(AC.state==='running')AC.suspend()}else if(AC.state==='suspended')AC.resume()}catch(e){}}
document.addEventListener('visibilitychange',v45Son);window.addEventListener('pagehide',()=>{try{AC&&AC.suspend()}catch(e){}});window.addEventListener('pageshow',v45Son);
window.addEventListener('blur',()=>{if(document.hidden)v45Son()});window.addEventListener('focus',v45Son);
// ---- mode test : passer un combat
{const a0=act;act=function(){const p=a0.apply(this,arguments);if(!(S&&S.testMode)||!B)return p;   // v5.3 : aussi en 2 contre 2 (on ne pouvait pas quitter un duel de test)
  return Promise.race([p,new Promise(res=>{const hud=document.getElementById('bhud');if(!hud)return;let b=document.getElementById('v45skip');
   if(!b){b=document.createElement('button');b.id='v45skip';b.className='btn alt';b.textContent='⏩ Passer (test)';b.style.cssText='position:absolute;top:calc(env(safe-area-inset-top,0px) + 64px);right:10px;z-index:30;padding:6px 12px;font-size:13px;min-height:0;pointer-events:auto';hud.appendChild(b)}   // v5.3 : #bhud laisse passer les touchers, le bouton doit les prendre
   b.onclick=()=>{b.onclick=null;sfx(880,.08);res({k:'skip'})}})])}}
{const b0=battle;battle=async function(){window.__v45duo=!!(arguments[0]&&arguments[0].duo);try{return await b0.apply(this,arguments)}finally{const b=document.getElementById('v45skip');if(b)b.remove()}}}
// ---- journal de quêtes : chaque ligne de texte posée sur une ligne du carnet (grille de 24 px)
{const st=document.createElement('style');st.textContent=`
html body #qOv#qOv .panel.qp{gap:0!important;padding:24px 18px 18px 44px!important;line-height:24px!important;
 background:linear-gradient(90deg,transparent 30px,rgba(220,60,60,.55) 30px 32px,transparent 32px),repeating-linear-gradient(180deg,transparent 0 23px,rgba(70,120,200,.32) 23px 24px),#fbf7ea!important;
 background-position:0 0,0 -4px!important;background-attachment:local!important}
html body #qOv#qOv .panel.qp>*{margin:0!important}
html body #qOv#qOv .qh{font-size:23px!important;line-height:48px!important;height:48px}
html body #qOv#qOv .qmain{padding:10px 12px!important;margin:0 0 24px!important;border-width:2px!important;border-radius:10px!important}
html body #qOv#qOv .qmain .qtag,html body #qOv#qOv .qmain .qtxt,html body #qOv#qOv .qmeta,html body #qOv#qOv .qmeta span,html body #qOv#qOv .qst,html body #qOv#qOv .qst small{line-height:24px!important;margin:0!important}
html body #qOv#qOv .qmain .qtxt{font-size:17px!important}
html body #qOv#qOv .qmeta{gap:0 12px!important}
html body #qOv#qOv .qc{padding:0 0 0 4px!important;margin:0!important;border:0!important;line-height:24px!important;font-size:13px!important}
html body #qOv#qOv .qc b{line-height:24px!important;margin:0!important}html body #qOv#qOv .qc small{line-height:24px!important;display:block}
html body #qOv#qOv .qc+.qc{margin-top:0!important}html body #qOv#qOv .qc,html body #qOv#qOv .qmain{outline:none!important;box-shadow:none!important}html body #qOv#qOv .qc .grow{display:block!important;line-height:24px!important}html body #qOv#qOv .qc *{line-height:24px!important}
html body #qOv#qOv .qp .btn{margin-top:24px!important}`;document.head.appendChild(st)}
