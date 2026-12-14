/* ===== v2.8 : Méga-Éclat (méga-évolutions) =====
   Seuls les Lumons principaux en ont une : la lignée de Laïka (Laïkador, Cerbiscuit) et l'évolution finale des trois starters
   (Endivaure, Hautfourno, Krakamoule). Il faut le Bracelet d'Éclat, offert par la Prof juste après le réveil du Fusionneur.
   En combat, la jauge d'Éclat (sous les PV de ton Lumon) se remplit quand tu frappes et quand tu encaisses. Pleine : le bouton
   MÉGA apparaît (une fois par combat, pas en 2 contre 2). Cinématique : caméra serrée, cocon de lumière, éclats, rugissement.
   La forme Méga est une espèce cachée (mega_<espèce>) : même PV, attaque/défense/vitesse en hausse, parfois un nouveau type,
   et un modèle paré (aura, cristaux, couronne). Elle redevient normale à la fin du combat (et jamais sauvegardée en Méga).
   Le rival Dolba, à la Ligue, et les boss qui ont un Lumon compatible méga-évoluent aussi. */
const MEGA={
 laikador:{n:'Méga-Laïkador',t:['Normal','Ténèbres'],d:[0,22,16,22],col:'#b58cff',cri:'WAOOOOUH !',lore:"Le lien avec son dresseur est si fort que l'Éclat l'enveloppe d'une armure de nuit violette."},
 cerbiscuit:{n:'Méga-Cerbiscuit',t:['Ténèbres','Feu'],d:[0,30,20,24],col:'#ff5a2a',cri:'GRRRAAAOOOOU !',lore:"Ses trois têtes crachent des flammes d'Éclat. Une pour le passé, une pour le présent, une pour l'avenir."},
 endivaure:{n:'Méga-Endivaure',t:['Plante','Sol'],d:[0,26,24,18],col:'#7dff5a',cri:'CHICOOOOOR !',lore:"L'arbre de son dos fleurit d'un coup et se couvre de cristaux verts qui chantent dans le vent."},
 hautfourno:{n:'Méga-Hautfourno',t:['Feu','Roche'],d:[0,28,18,24],col:'#ff9a1a',cri:'FOUUUURNOOOO !',lore:"Son haut-fourneau s'emballe : la coulée d'acier devient une couronne de feu. Toute la Sambre tremble."},
 krakamoule:{n:'Méga-Krakamoule',t:['Eau','Roche'],d:[0,24,28,16],col:'#3ef0ff',cri:'KRRRAAAAK !',lore:"Ses coquilles se referment en armure de nacre et d'Éclat. Les vagues lui obéissent."}};
for(const k in MEGA){const b=SP[k];if(!b)continue;const M=MEGA[k],id='mega_'+k;SP[id]=Object.assign({},b,{n:M.n,t:M.t.slice(),b:b.b.map((v,i)=>v+M.d[i]),mega:k,d:M.lore});delete SP[id].evo;delete SP[id].epic;
 try{MSCALE[id]=(MSCALE[k]||1)*1.16}catch(e){}try{if(CRY)CRY[id]=M.cri}catch(e){}}
ITEMS.braceletEclat={n:"Bracelet d'Éclat",d:"Un bracelet serti d'un éclat de la Lumisphère de Gérard. En combat, quand la jauge d'Éclat est pleine, il permet la Méga-évolution des Lumons principaux (Laïkador, Cerbiscuit, Endivaure, Hautfourno, Krakamoule).",price:0,quest:1};
ICON.braceletEclat=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="17" r="11" fill="none" stroke="#c9a14a" stroke-width="4"/><circle cx="16" cy="17" r="11" fill="none" stroke="#ffe9a0" stroke-width="1.2"/><path d="M16 3l4 6-4 5-4-5z" fill="#3ef0ff" stroke="#1d1626" stroke-width="1.2"/><circle cx="16" cy="8.5" r="1.6" fill="#fff"/></svg>`;
const MEGAB={duo:false};
function megaTone(f,d,type,v,dl){try{if(AC)tone(f,AC.currentTime+(dl||0),d,type,v)}catch(e){}}
const megaOf=m=>m&&MEGA[m.sp]?m.sp:null;
// ---------- modèle paré ----------
{const mm=monModel;monModel=function(sp,form){const D=SP[sp];if(D&&D.mega){const r=mm(D.mega,form);try{megaDress(r,MEGA[D.mega])}catch(e){console.error('méga modèle',e)}r.sp=sp;return r}return mm(sp,form)}}
function megaDress(r,M){const col=M.col,bb=new THREE.Box3().setFromObject(r.inner),top=bb.max.y,depth=bb.min.z;
 r.inner.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive&&o.material!==OUTM){o.material=o.material.clone();o.material.emissive=new THREE.Color(col);o.material.emissiveIntensity=.09}});
 const sm=new THREE.SpriteMaterial({map:glowTex(),color:col,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}),au=new THREE.Sprite(sm);au.position.set(0,top*.5,0);au.scale.set(top*2.4,top*2.4,1);r.g.add(au);
 const halo=tp(r.g,TOR,col,0,top+.14,0,.28,.28,.28,{r:[PI/2,0,0],ol:false,emi:col});
 const cr=[];for(let k=0;k<5;k++){const a=(k-2)*.42;cr.push(tp(r.g,CONE,col,Math.sin(a)*.22,top*.72+Math.cos(a)*.05,depth*.45,.07,.34-Math.abs(k-2)*.06,.07,{r:[-.5,0,-a],ol:false,emi:col,op:.9}))}
 const sh=[];for(let k=0;k<3;k++)sh.push(tp(r.g,new THREE.OctahedronGeometry(1),'#ffffff',0,0,0,.06,.09,.06,{ol:false,emi:col}));
 const prev=r.fx;r.fx=t=>{prev&&prev(t);halo.rotation.z=t*1.5;halo.position.y=top+.14+Math.sin(t*2.4)*.04;sm.opacity=.42+.16*Math.sin(t*4);
  sh.forEach((o,k)=>{const a=t*1.8+k*2.094;o.position.set(Math.cos(a)*.62,top*.55+Math.sin(t*3+k)*.18,Math.sin(a)*.62);o.rotation.y=t*3});cr.forEach((c,k)=>c.scale.y=(.34-Math.abs(k-2)*.06)*(1+.12*Math.sin(t*6+k)))};ANIMS.add(r)}
// ---------- jauge d'Éclat ----------
{const st=document.createElement('style');st.textContent=`#megaG{margin-top:5px;height:9px;border-radius:6px;background:#1a1426;border:1.5px solid #3a2f55;position:relative;overflow:hidden}
#megaG i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#3ef0ff,#b58cff,#ffd84a);transition:width .45s}
#megaG b{position:absolute;right:4px;top:-2px;font:700 8px Fredoka,sans-serif;color:#fff;letter-spacing:.06em;text-shadow:0 0 3px #000}
#megaG.full{border-color:#ffd84a;box-shadow:0 0 10px #ffd84a;animation:mgPulse .8s infinite alternate}@keyframes mgPulse{to{box-shadow:0 0 18px #3ef0ff}}
#megaBtn{position:fixed;left:14px;bottom:calc(262px + env(safe-area-inset-bottom));z-index:23;width:82px;height:82px;border-radius:50%;border:3px solid #ffd84a;display:none;pointer-events:auto;
 background:radial-gradient(circle at 50% 40%,#fff6c0,#ffb030 35%,#b5338a 75%,#3a1050);color:#fff;font:800 15px Fredoka,sans-serif;text-shadow:0 2px 4px #000,0 0 8px #ff4ad8;letter-spacing:.04em;
 box-shadow:0 0 18px #ffd84a,0 0 36px #ff4ad8;animation:mgBtn 1s infinite alternate;line-height:1.05}#megaBtn small{display:block;font-size:9px;font-weight:600;opacity:.9}
@keyframes mgBtn{from{transform:scale(1) rotate(-3deg)}to{transform:scale(1.08) rotate(3deg)}}
#megaOv{position:fixed;inset:0;z-index:40;pointer-events:none;display:none;align-items:center;justify-content:center;overflow:hidden}
#megaOv .rays{position:absolute;width:260vmax;height:260vmax;background:repeating-conic-gradient(var(--mc) 0 6deg,transparent 6deg 16deg);opacity:.0;animation:mgRays 1.9s ease-out forwards;mix-blend-mode:screen}
#megaOv .tx{position:relative;font:900 clamp(38px,12vw,72px) Fredoka,sans-serif;color:#fff;letter-spacing:.04em;text-shadow:0 0 12px var(--mc),0 0 32px var(--mc),0 5px 0 #1d1626;animation:mgTx 1.9s cubic-bezier(.2,1.6,.4,1) forwards;text-align:center}
#megaOv .tx small{display:block;font-size:.34em;letter-spacing:.2em;color:var(--mc);text-shadow:0 0 8px #000}
@keyframes mgRays{0%{opacity:0;transform:rotate(0) scale(.3)}25%{opacity:.55}100%{opacity:0;transform:rotate(50deg) scale(1)}}
@keyframes mgTx{0%{opacity:0;transform:scale(3) rotate(-8deg)}22%{opacity:1;transform:scale(.92) rotate(2deg)}32%{transform:scale(1.05)}80%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.4)}}`;document.head.appendChild(st)}
{const b=document.createElement('button');b.id='megaBtn';b.innerHTML='⚡MÉGA<small>ÉCLAT</small>';document.body.appendChild(b);
 const o=document.createElement('div');o.id='megaOv';o.innerHTML='<div class="rays"></div><div class="tx"></div>';document.body.appendChild(o)}
function megaCan(side){if(!B||MEGAB.duo)return false;const m=side==='p'?B.me:foeM();if(!m||m.hp<=0||!MEGA[m.sp])return false;
 if(side==='p')return !!(S.bag&&S.bag.braceletEclat)&&!B.pMega&&(B.mg||0)>=100;
 if(B.fMega||!B.tr)return false;return (B.tr.key==='nils'&&m.lv>=40)||!!B.tr.boss}
function megaGauge(){const bm=$('bMe');if(!bm||!B)return;let g=$('megaG');const on=!!(S.bag&&S.bag.braceletEclat)&&!MEGAB.duo&&B.me&&!B.pMega;
 if(!on){if(g)g.style.display='none';return}if(!g){g=document.createElement('div');g.id='megaG';g.innerHTML='<i></i><b>ÉCLAT</b>';bm.appendChild(g)}g.style.display='block';
 const v=Math.min(100,B.mg||0);g.querySelector('i').style.width=v+'%';g.classList.toggle('full',v>=100&&!!MEGA[B.me.sp]);g.title=MEGA[B.me.sp]?'':'Ce Lumon ne peut pas méga-évoluer'}
function megaGain(n){if(!B||B.pMega)return;const was=(B.mg||0)>=100;B.mg=Math.min(100,(B.mg||0)+n);megaGauge();
 if(MEGAB.show)MEGAB.show();if(!was&&B.mg>=100&&S.bag&&S.bag.braceletEclat){sfx(1318,.12,'triangle',.08);sfx(1760,.2,'triangle',.07);if(MEGA[B.me&&B.me.sp])tip('mega',"La jauge d'Éclat est pleine ! Touche le bouton <b>⚡ MÉGA</b> pour faire méga-évoluer ton Lumon.")}}
{const h0=hud;hud=function(){h0.apply(this,arguments);try{megaGauge()}catch(e){}}}
{const um=useMove;useMove=async function(side,mi){const me=B&&B.me,f=B&&foeM(),h0=me?me.hp:0,f0=f?f.hp:0;const r=await um.apply(this,arguments);
  try{if(B&&!MEGAB.duo){if(side==='p'&&f&&f.hp<f0)megaGain(16+Math.round(28*(f0-f.hp)/Math.max(1,f.mhp)));else if(side==='p')megaGain(8);if(side==='f'&&me&&me.hp<h0)megaGain(12+Math.round(34*(h0-me.hp)/Math.max(1,me.mhp)))}}catch(e){}return r}}
// ---------- la transformation ----------
function megaOverlay(txt,sub,col){const o=$('megaOv');o.style.setProperty('--mc',col);o.querySelector('.tx').innerHTML=`${txt}<small>${sub}</small>`;o.style.display='flex';
 const rs=o.querySelector('.rays'),tx=o.querySelector('.tx');[rs,tx].forEach(e=>{e.style.animation='none';void e.offsetWidth;e.style.animation=''});setTimeout(()=>{o.style.display='none'},1900/Math.max(1,VIT()))}
// plan de côté (perpendiculaire à l'axe des deux Lumons) : l'adversaire ne bouche jamais la vue
function megaShot(P,oth,r,k){const Q=oth?oth.base:new V(P.x,0,P.z+4),d=new V(Q.x-P.x,0,Q.z-P.z).normalize(),h=Math.max(.8,new THREE.Box3().setFromObject(r.g).getSize(new V()).y),R=(2+h*1.4)*k;
 return[new V(P.x-d.z*R-d.x*R*.25,.5+h*.75,P.z+d.x*R-d.z*R*.25),P.clone().setY(h*.5)]}
// v3.4 : plan « grandeur » du rugissement : un peu plus large que le plan de transformation, caméra basse qui regarde vers le haut.
// La hauteur est mesurée sur le modèle seul (r.inner) : les effets (colonne de lumière, éclats) faussaient le cadrage.
function megaShotGrand(P,oth,r){const Q=oth?oth.base:new V(P.x,0,P.z+4),d=new V(Q.x-P.x,0,Q.z-P.z).normalize(),h=Math.min(4,Math.max(.8,new THREE.Box3().setFromObject(r.inner||r.g).getSize(new V()).y)),R=2.2+h*1.9;
 return[new V(P.x-d.z*R-d.x*R*.3,.35,P.z+d.x*R-d.z*R*.3),P.clone().setY(h*.62)]}
async function megaEvolve(side){const m=side==='p'?B.me:foeM(),r0=side==='p'?B.pm:B.fm,M=MEGA[m.sp],oth=side==='p'?B.fm:B.pm;if(!M||!r0)return false;
 const menu=$('bMenu');if(menu)menu.style.visibility='hidden';$('megaBtn').style.display='none';const old=nm(m),P=r0.base.clone(),col=M.col;
 if(side==='p')B.pMega=1;else B.fMega=1;try{$('hint').classList.remove('on')}catch(e){}
 await msg(side==='p'?`Ton Bracelet d'Éclat réagit à ${old} !`:`${B.tr.name} touche son Bracelet d'Éclat !`);
 const fx=new THREE.Group();ARENA.group.add(fx);
 try{
  if(OPT.anim){const[C,L]=megaShot(P,oth,r0,1);await camGo(C,L,550,0)}
  // 1. l'énergie converge
  const pil=new THREE.Mesh(new THREE.CylinderGeometry(.55,.75,9,24,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));pil.position.set(P.x,4.5,P.z);fx.add(pil);
  const rings=[];for(let k=0;k<3;k++){const rg=tp(fx,TOR,col,P.x,.2,P.z,.9,.9,.9,{r:[PI/2,0,0],ol:false,emi:col});rings.push(rg)}
  const motes=[];for(let k=0;k<26;k++){const s=tp(fx,SPH,k%3?col:'#ffffff',0,0,0,.05,.05,.05,{ol:false,emi:col});s.a=k*2.4;s.r0=1.6+Math.random()*1.4;s.h=Math.random()*2.4;motes.push(s)}
  for(let k=0;k<6;k++)megaTone(220*(1+k*.25),.25,'sawtooth',.05,k*.12);
  await tween(1500,k=>{pil.material.opacity=k*.45;r0.g.rotation.y+=.02+k*.35;rings.forEach((rg,i)=>{rg.position.y=.2+((k*1.6+i/3)%1)*2;rg.scale.setScalar(.9*(1-.4*((k*1.6+i/3)%1)))});
   motes.forEach(s=>{const q=Math.min(1,k*1.2),rr=s.r0*(1-q);s.position.set(P.x+Math.cos(s.a+k*6)*rr,.6+s.h*(1-q),P.z+Math.sin(s.a+k*6)*rr);s.visible=q<.98});SHK=k*.06});
  rings.forEach(rg=>rg.visible=false);megaOverlay('MÉGA-ÉCLAT',old.toUpperCase(),col);
  // 2. cocon de lumière
  const coc=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.0,depthWrite:false}));coc.position.set(P.x,.8,P.z);fx.add(coc);
  await tween(600,k=>{coc.material.opacity=k*.95;coc.scale.setScalar(.3+k*1.1);r0.g.scale.setScalar(r0.sc*(1-k*.4))});
  sfx(90,.5,'sine',.25);megaTone(1046,.3,'triangle',.08,0);
  // 3. changement d'espèce
  m._spBase=m.sp;const ratio=m.hp/m.mhp;m.sp='mega_'+m.sp;calc(m);m.hp=Math.max(1,Math.round(m.mhp*ratio));
  const r=placeMon(side,m);r.g.scale.setScalar(.01);
  await sleep(250);flashScr('#ffffff',500,.85);camShake(600,.35);SHK=.5;
  // 4. éclatement
  const shards=[];for(let k=0;k<18;k++){const s=tp(fx,new THREE.OctahedronGeometry(1),k%2?'#ffffff':col,P.x,.8,P.z,.12,.2,.12,{ol:false,emi:col});s.v=new V(Math.cos(k*.35*PI)*(2+Math.random()*2),2+Math.random()*3,Math.sin(k*.35*PI)*(2+Math.random()*2));shards.push(s)}
  const wave=tp(fx,TOR,col,P.x,.15,P.z,.5,.5,.5,{r:[PI/2,0,0],ol:false,m:new THREE.MeshBasicMaterial({color:col,transparent:true})});
  // v3.4 : plan large en contre-plongée pour sentir la taille de la forme Méga (Ted : « dézoome, sensation de grandeur »)
  if(OPT.anim){const[C,L]=megaShot(P,oth,r,1.5);camGo(C,L,800,0)}
  try{fanfare()}catch(e){}sfx(160,.6,'sawtooth',.18);for(const n of[523,659,784,1046,1318])megaTone(n,.4,'triangle',.07,(n-523)/2600);
  await tween(900,k=>{coc.material.opacity=.95*(1-k);coc.scale.setScalar(1.4+k*1.6);r.g.scale.setScalar(r.sc*Math.min(1,ease(k)*1.12));pil.material.opacity=.45*(1-k);
   wave.scale.setScalar(.5+k*6);wave.material.opacity=1-k;shards.forEach(s=>{s.position.addScaledVector(s.v,.016);s.v.y-=.09;s.rotation.x+=.2;s.rotation.y+=.15})});
  r.g.scale.setScalar(r.sc);
  // 5. rugissement
  try{cryPlay&&cryPlay(m.sp)}catch(e){}sfx(110,.5,'square',.12);
  if(OPT.anim){const[C,L]=megaShotGrand(P,oth,r);window.__megaCam=[+C.distanceTo(P).toFixed(2),+C.y.toFixed(2),+L.y.toFixed(2)];camGo(C,L,1500,0);camShake(450,.18)}
  await tween(500,k=>{r.g.position.y=r.base.y+Math.sin(k*PI)*.35});await sleep(OPT.anim?700:0);
  hud();if(side==='p')megaGauge();
  await msg(`${old} méga-évolue en ${M.n} !`);
  if(M.t.join()!==SP[m._spBase].t.join())await msg(`${M.n} est maintenant de type ${M.t.join(' et ')} !`);
  await msg(side==='p'?"Attaque, Défense et Vitesse en hausse !":`Attention : ${M.n} est bien plus fort !`);
 }catch(e){console.error('méga',e)}
 ARENA.group.remove(fx);SHK=0;if(menu)menu.style.visibility='';if(OPT.anim)await camHome(500);return true}
function megaRevertMon(m){if(!m||!m._spBase)return;const ratio=m.mhp?m.hp/m.mhp:1;m.sp=m._spBase;delete m._spBase;calc(m);m.hp=Math.max(m.hp>0?1:0,Math.min(m.mhp,Math.round(m.mhp*ratio)))}
function megaRevertAll(){try{for(const m of S.party||[])megaRevertMon(m);const bx=S.box;if(Array.isArray(bx))for(const m of bx.flat())megaRevertMon(m)}catch(e){}}
// ---------- branchements : menu de combat, combat, sauvegarde ----------
{const a0=act;act=async function(){try{
   if(megaCan('f')){const f=foeM();if(f.hp<f.mhp*.75||(B.turn||0)>=2)await megaEvolve('f')}
   if(megaCan('p')&&OPT.bauto&&!B.noAuto)await megaEvolve('p')}catch(e){console.error('méga',e)}
  const btn=$('megaBtn');let pend=true;const show=()=>{btn.style.display=pend&&B&&megaCan('p')&&!B.pMega?'block':'none'};MEGAB.show=show;show();
  btn.onclick=async()=>{if(!megaCan('p')||B.megaBusy)return;B.megaBusy=1;btn.style.display='none';try{await megaEvolve('p')}finally{B.megaBusy=0;show()}};
  try{return await a0.apply(this,arguments)}finally{pend=false;MEGAB.show=null;btn.style.display='none'}}}
{const b0=battle;battle=async function(cfg){MEGAB.duo=!!(cfg&&cfg.duo);megaRevertAll();try{return await b0.apply(this,arguments)}finally{megaRevertAll();$('megaBtn').style.display='none';const g=$('megaG');if(g)g.style.display='none'}}}
{const ce=checkEvos;checkEvos=async function(){megaRevertAll();return ce.apply(this,arguments)}}
{const sg=saveGame;saveGame=function(){const L=[];try{for(const m of S.party||[])if(m&&m._spBase){L.push([m,m.sp]);m.sp=m._spBase}}catch(e){}
  try{return sg.apply(this,arguments)}finally{for(const[m,sp]of L)m.sp=sp}}}
// ---------- le Bracelet d'Éclat : offert par la Prof après le réveil du Fusionneur ----------
async function megaGiftScene(){const P='Prof. Verhaegen';if(S.bag.braceletEclat)return;
 await say(P,"Attends, attends ! Ne pars pas tout de suite. Il est resté un petit éclat de la Lumisphère au fond de la trappe…");
 await say(P,"Je le sertis dans un vieux bracelet de ma mère… Voilà. Tiens. Mets-le.");
 try{flashScr('#3ef0ff',500,.5);sfx(1318,.15,'triangle',.08);sfx(1760,.3,'triangle',.07)}catch(e){}
 give('braceletEclat');
 await say(P,"Le Bracelet d'Éclat. En combat, quand ton Lumon et toi êtes vraiment en phase, l'Éclat se charge. Et certains Lumons… changent. Pour un combat.");
 await say(P,"Pas tous ! Seulement les grands : la lignée de Laïka, et les starters arrivés au bout de leur évolution. On appelle ça la Méga-évolution. Moi, je l'ai vue une seule fois. Il y a quinze ans.");
 F().megaGift=1}
{const fa=fusionAwaken;fusionAwaken=async function(P,w){const r=await fa.apply(this,arguments);try{if(w!==false&&F().sphereGiven)await megaGiftScene()}catch(e){console.error(e)}return r}}
// anciennes sauvegardes : la Prof envoie le bracelet par colis
setInterval(()=>{try{if(!player||!S||!S.flags||busy||B||!F().sphereGiven||S.bag.braceletEclat||F().megaGift)return;if(typeof cnFree==='function'&&!cnFree())return;F().megaGift=1;
 runScript(async()=>{await say('Prof. Verhaegen (téléphone)',"Allô ? C'est la Prof ! J'ai trouvé un éclat de ta Lumisphère au fond du Fusionneur. Je t'en ai fait un bracelet, il arrive par colis… Voilà, tu l'as !");give('braceletEclat');
  await say('Prof. Verhaegen (téléphone)',"En combat, quand la jauge d'Éclat est pleine, ton Lumon peut méga-évoluer. Seulement les grands : la lignée de Laïka et les starters arrivés au bout de leur évolution. Bonne chance !")})}catch(e){}},2500);
