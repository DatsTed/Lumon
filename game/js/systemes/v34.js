/* ---- v3.4 « Grandeur » : correctifs et ajouts transverses ----
   1. Portes dégagées : un buisson de décor (terrain.js, tiré au hasard) ne peut plus boucher une porte. */
function v34FreeDoors(){const out=[];for(const m of Object.values(MAPS)){if(!m||!m.doors||!m.solid||!m.W)continue;
  for(const k of Object.keys(m.doors)){const[x,z]=k.split(',').map(Number);
   for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0]]){const a=x+dx,c=z+dz,kk=a+','+c,L=m.bushM&&m.bushM[kk];if(!L)continue;
    L.forEach(o=>{if(o.parent)o.parent.remove(o)});delete m.bushM[kk];setSolid(m,a,c,0);out.push(m.id+' '+kk)}}}
 return out}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{window.__v34doors=v34FreeDoors()}catch(e){console.error('v34 portes',e)}return r}}

/* 2. Combat plus vif : le « coup parfait » (tape quand l'anneau touche le cercle, façon RPG Mario) + enchaînements.
   Parfait = +15 % de dégâts (+20 % dès 3 parfaits d'affilée), Bien = +6 %, Raté = normal. Jamais en combat auto, ni à ×3, ni sans animations. */
{const st=document.createElement('style');st.textContent=`
#qteOv{position:fixed;left:50%;top:44%;width:130px;height:130px;margin:-65px 0 0 -65px;z-index:38;display:none;touch-action:none}
#qteOv.on{display:block}#qteOv::before{content:'';position:fixed;inset:0;margin:0}
#qteOv .qZ{position:absolute;inset:29px;border-radius:50%;border:4px solid #ffd84a;box-shadow:0 0 12px #ffd84a,inset 0 0 10px rgba(255,216,74,.5)}
#qteOv .qR{position:absolute;inset:0;border-radius:50%;border:5px solid #fff;box-shadow:0 0 10px #fff}
#qteOv .qC{position:absolute;inset:44px;border-radius:50%;background:radial-gradient(circle,#fff6d0,#e0a020);display:flex;align-items:center;justify-content:center;font:900 13px Fredoka,sans-serif;color:#3a2006}
#qteOv .qT{position:absolute;left:50%;top:-28px;transform:translateX(-50%);white-space:nowrap;font:900 22px Fredoka,sans-serif;-webkit-text-stroke:1.5px #1d1626}
#qteOv .qT.q2{color:#ffd84a}#qteOv .qT.q1{color:#7fe08a}#qteOv .qT.q0{color:#cfc6e0}
@keyframes qteS{from{transform:scale(2.3)}to{transform:scale(.2)}}
#cmbB{position:fixed;right:10px;top:calc(env(safe-area-inset-top,0px) + 120px);z-index:31;display:none;font:900 17px Fredoka,sans-serif;color:#ffd84a;-webkit-text-stroke:1.2px #1d1626;text-shadow:0 2px 0 #d8232a;transform:rotate(-6deg)}
#cmbB.on{display:block;animation:cmbP .35s cubic-bezier(.2,1.8,.4,1)}@keyframes cmbP{from{transform:scale(1.8) rotate(-6deg)}to{transform:scale(1) rotate(-6deg)}}`;document.head.appendChild(st)}
function qteRun(){return new Promise(res=>{let o=$('qteOv');if(!o){o=document.createElement('div');o.id='qteOv';o.innerHTML='<div class="qZ"></div><div class="qR"></div><div class="qC">TAPE !</div><b class="qT"></b>';document.body.appendChild(o)}
 const v=Math.max(1,VIT()),T=1150/v,t0=performance.now(),ring=o.querySelector('.qR'),lab=o.querySelector('.qT');lab.textContent='';lab.className='qT';
 ring.style.animation='none';void ring.offsetWidth;ring.style.animation=`qteS ${T}ms linear forwards`;o.className='on';
 let done=false,to=0;const fin=q=>{if(done)return;done=true;clearTimeout(to);o.onpointerdown=null;lab.textContent=q===2?'PARFAIT !':q===1?'Bien !':'Raté…';lab.className='qT q'+q;
  if(q===2){sfx(1568,.12,'triangle',.08);sfx(2093,.16,'triangle',.06)}else if(q===1)sfx(1046,.08,'triangle',.06);setTimeout(()=>{o.className=''},450/v);res(q)};
 // l'anneau passe de 2,3 à 0,2 : il touche le cercle doré (0,55) à 83 % du temps
 o.onpointerdown=e=>{e.preventDefault();e.stopPropagation();const k=(performance.now()-t0)/T,d=Math.abs(k-.83);fin(d<.075?2:d<.17?1:0)};
 to=setTimeout(()=>fin(0),T+80)})}
function v34Combo(n){let b=$('cmbB');if(!b){b=document.createElement('div');b.id='cmbB';document.body.appendChild(b)}if(n>=2){b.textContent=`Enchaînement ×${n}`;b.className='';void b.offsetWidth;b.className='on'}else b.className=''}
{const um=useMove;useMove=async function(side,mi){let q=-1;
  try{const a=side==='p'&&B?B.me:null,mv=a&&mi>=0&&a.moves[mi]?MV[a.moves[mi].id]:null;
   if(mv&&mv.p&&OPT.anim&&(!OPT.bauto||B.noAuto)&&(OPT.bspd||1)<3&&a.status!=='slp'&&OPT.qte!==0)q=await qteRun()}catch(e){q=-1}
  if(B){if(q===2)B.combo=(B.combo||0)+1;else if(q>=0)B.combo=0;B.qmul=q===2?((B.combo||0)>=3?1.2:1.15):q===1?1.06:1;if(q>=0)v34Combo(B.combo||0)}
  try{return await um.apply(this,arguments)}finally{if(B)B.qmul=1}}}
{const bt=battle;battle=async function(){v34Combo(0);try{return await bt.apply(this,arguments)}finally{v34Combo(0)}}}

/* 3. Fusions plus lisibles : chaque parent donne au moins 2 parties visibles ; le dos prend la couleur du 2e parent ;
   une « marque d'Éclat » (cristal qui flotte au-dessus de la tête) signe toutes les fusions, anciennes comprises. */
function v34Balance(G,GA,GB){const K=['plan','top','side','back','feet','ears','eyes'],val=(X,k)=>k==='plan'?planOf(X):X[k]||'none',D=K.filter(k=>val(GA,k)!==val(GB,k));if(D.length<4)return;
 const cnt=P=>D.filter(k=>G[k]===val(P,k)).length;
 for(const[P,Q]of[[GA,GB],[GB,GA]]){for(const k of D){if(cnt(P)>=2)break;if(G[k]!==val(P,k)&&G[k]!==val(Q,k))G[k]=val(P,k)}   // d'abord une partie mutée
  for(const k of D){if(cnt(P)>=2)break;if(G[k]===val(Q,k)&&cnt(Q)>2)G[k]=val(P,k)}}}                                        // puis une de l'autre parent, s'il en garde 2
function v34IsFus(G){if(G.fus!==undefined)return G.fus;const s=Object.values(SP).find(x=>x.G===G);G.fus=s&&s.fusion?1:0;if(G.fus&&!G.fa){try{G.fa=geneOf(s.fusion[0]).c1;G.fb=geneOf(s.fusion[1]).c1}catch(e){}}return G.fus}
{const gm=genModel;genModel=function(g,G){const out=gm.apply(this,arguments)||{};try{if(G&&v34IsFus(G)){const R=.34*(G.size||1),b=BODY[G.body]||BODY.round,fx=[];
   const sh={round:[0,R,0,R,R*.93,R*.96],tall:[0,R*1.25,0,R*.95,R*1.25,R*.9],blob:[0,R*.7,0,R*1.05,R*.72,R*.95]}[G.body];
   if(sh&&G.fb){const h=new THREE.Mesh(HEMI,tmat(G.fb));h.position.set(sh[0],sh[1],sh[2]-R*.02);h.rotation.x=-PI/2;h.scale.set(sh[3]*1.03,sh[5]*1.03,sh[4]*1.03);g.add(h)}
   const c=new THREE.Color(hexMix(G.fa||G.c1,G.fb||G.c3,.5));{const hl=c.getHSL({});c.setHSL(hl.h,.8,.62)}const col='#'+c.getHexString();
   const y0=R*(b.top+.6),cr=tp(g,DOD,col,0,y0,0,R*.17,R*.24,R*.17,{emi:col,th:.03});fx.push(t=>{cr.rotation.y=t*1.5;cr.position.y=y0+Math.sin(t*2.2)*R*.08;const s=1+Math.sin(t*3)*.1;cr.scale.set(R*.17*s,R*.24*s,R*.17*s)});
   const f0=out.fx;out.fx=t=>{if(f0)f0(t);fx.forEach(f=>f(t))}}}catch(e){console.error('v34 fusion',e)}return out}}

/* 4. Clins d'œil */
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{
  // le Manneken-Lumon : à force de le regarder, il finit par te remercier
  const f0=BRUX.signs['15,10'];let n=0;BRUX.signs['15,10']=async()=>{n++;if(n===7&&!F().v34mann){F().v34mann=1;S.bag.superlumi=(S.bag.superlumi||0)+1;
    await say('',"Sept fois que tu fixes le petit Moulinet en bronze… Il te fait un clin d'œil. Une Super Lumisphère tombe de la fontaine. (Ne demande pas d'où.)");toast('item','+1 Super Lumisphère');return}
   return typeof f0==='function'?f0():say('',f0)};
  // l'Atomilum la nuit
  const a0=BRUX.signs['21,25'];BRUX.signs['21,25']=async()=>{const h=Math.floor((S.clock||720)/60);if((h>=21||h<5)&&(F().atQ||0)>=3)return say('',"La nuit, l'Atomilum s'illumine boule par boule. Un Pigeolet dort dans la boule du haut. Il a la meilleure vue de Bruxellia.");return typeof a0==='function'?a0():say('',a0)};   // v4.3 : le panneau est devenu une fonction (quartiers10.js), et la nuit il ne brille qu'après la quête
 }catch(e){console.error('v34 clins',e)}return r}}
// code Konami (clavier) : ↑ ↑ ↓ ↓ ← → ← → B A
{const K=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let i=0;
 addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;i=k===K[i]?i+1:(k===K[0]?1:0);if(i<K.length)return;i=0;
  try{sfx(1046,.1,'square',.06);sfx(1318,.1,'square',.06);sfx(1568,.2,'square',.06);toast('team',"Code secret ! Tes Lumons se sentent 30 % plus stylés. (Effet purement cosmétique. Et imaginaire.)");
   if(follower&&follower.g){const g0=follower.g,t0=performance.now();const sp=()=>{const k2=(performance.now()-t0)/900;g0.rotation.y+=.35;if(k2<1)requestAnimationFrame(sp)};sp()}}catch(err){}})}
