/* =========================================================
   v3.1 — MÉGA-ATTAQUES
   Chaque Méga a son attaque signature (2 PP), ajoutée à ses capacités tant qu'il est Méga.
   Cinématique : bandes noires, monde qui s'assombrit, bandeau « MÉGA-ATTAQUE », charge d'Éclat,
   frappe propre à chaque Méga (éclipse, trois flammes, cristaux, pluie d'acier, raz-de-marée), impact.
   ========================================================= */
const MEGAMV={laikador:'eclipseCroc',cerbiscuit:'triniteArdente',endivaure:'floraisonCristal',hautfourno:'couleeAcier',krakamoule:'razNacre'};
MV.eclipseCroc={n:"Croc d'Éclipse",t:'Ténèbres',p:120,a:100,pp:2,hc:1,mega:1,d:"La lune s'éteint, deux crocs de nuit se referment sur l'adversaire. Coups critiques fréquents."};
MV.triniteArdente={n:'Trinité Ardente',t:'Feu',p:130,a:95,pp:2,mega:1,d:"Trois torrents de flammes, un par tête : passé, présent, avenir."};
MV.floraisonCristal={n:'Floraison Cristal',t:'Plante',p:120,a:100,pp:2,mega:1,soin:.25,d:"Des cristaux verts jaillissent du sol. Endivaure récupère un quart de ses PV."};
MV.couleeAcier={n:"Coulée d'Acier",t:'Feu',p:130,a:95,pp:2,mega:1,d:"Le haut-fourneau déborde : une pluie d'acier en fusion s'abat sur l'adversaire."};
MV.razNacre={n:'Raz-de-Nacre',t:'Eau',p:125,a:100,pp:2,mega:1,d:"Une vague géante, crêtée de nacre et d'Éclat, balaie le terrain."};
const MA={cur:null};

(function(){const st=document.createElement('style');st.textContent=`
#maOv{position:fixed;inset:0;z-index:26;pointer-events:none;display:none;overflow:hidden}
#maOv .dim{position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,rgba(0,0,0,.15),rgba(4,0,10,.78));opacity:0;transition:opacity .45s}
#maOv .bar{position:absolute;left:0;right:0;height:10vh;background:#000;transition:transform .35s cubic-bezier(.2,.9,.3,1)}
#maOv .bar.t{top:0;transform:translateY(-100%)}#maOv .bar.b{bottom:0;transform:translateY(100%)}
#maOv.on .bar{transform:none}#maOv.on .dim{opacity:1}
#maOv .ban{position:absolute;left:-10%;right:-10%;top:17%;transform:skewY(-7deg) translateX(-120%);padding:10px 0 12px;text-align:center;
 background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--mc) 70%,#000) 12%,var(--mc) 50%,color-mix(in srgb,var(--mc) 70%,#000) 88%,transparent);
 box-shadow:0 0 40px var(--mc);transition:transform .38s cubic-bezier(.2,1.3,.4,1)}
#maOv .ban::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.16) 0 2px,transparent 2px 26px);animation:maLines .35s linear infinite}
#maOv.ban .ban{transform:skewY(-7deg) translateX(0)}#maOv.out .ban{transform:skewY(-7deg) translateX(130%);transition:transform .3s ease-in}
#maOv .ban small{position:relative;display:block;font:800 13px/1 system-ui;letter-spacing:5px;color:#fff;opacity:.9}
#maOv .ban b{position:relative;display:block;font:900 italic 38px/1.05 system-ui;letter-spacing:1px;color:#fff;text-transform:uppercase;
 text-shadow:0 0 6px #fff,0 0 18px var(--mc),3px 3px 0 rgba(0,0,0,.55)}
#maOv .ban i{position:relative;display:block;font:700 12px/1.2 system-ui;color:#fff;opacity:.85;margin-top:3px;font-style:normal}
@keyframes maLines{to{background-position:26px 0}}
.mvb.mega{grid-column:1/2;min-height:46px;border-color:var(--mc)!important;border-left-color:var(--mc)!important;
 background:linear-gradient(100deg,#1a0b26,color-mix(in srgb,var(--mc) 45%,#1a0b26) 50%,#1a0b26)!important;box-shadow:0 0 14px var(--mc),inset 0 0 14px color-mix(in srgb,var(--mc) 60%,transparent)!important;
 animation:maPulse 1.3s ease-in-out infinite;overflow:hidden}
.mvb.mega .mgk{display:block;font:800 9.5px/1 system-ui;letter-spacing:2px;color:#fff;opacity:.95;margin-bottom:2px}
.mvb.mega::after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-50%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:maShine 2.2s ease-in-out infinite}
.mvb.mega:disabled{animation:none;filter:grayscale(.8);opacity:.6}
#bMenu.mv.hasMega #mb{grid-column:2/3}
@keyframes maPulse{50%{box-shadow:0 0 26px var(--mc),inset 0 0 20px color-mix(in srgb,var(--mc) 70%,transparent)}}
@keyframes maShine{0%,40%{left:-50%}100%{left:130%}}`;document.head.appendChild(st);
 const o=document.createElement('div');o.id='maOv';o.innerHTML='<div class="dim"></div><div class="bar t"></div><div class="bar b"></div><div class="ban"><small>⚡ MÉGA-ATTAQUE ⚡</small><b></b><i></i></div>';document.body.appendChild(o)})();

function maBase(m){return m&&(m._spBase||String(m.sp).replace(/^mega_/,''))}
function maMoveOf(m){const id=MEGAMV[maBase(m)];return id&&MV[id]?id:null}

// ---------- la méga-attaque apparaît / disparaît avec la Méga ----------
{const me=megaEvolve;megaEvolve=async function(side){const r=await me.apply(this,arguments);try{
  const m=side==='p'?B.me:foeM(),id=maMoveOf(m);
  if(r&&m&&m._spBase&&id&&!m.moves.some(x=>x.id===id)){m.moves.push({id,pp:MV[id].pp});
   if(side==='p'){sfx(1318,.12,'triangle',.08);await msg(`${nm(m)} peut lancer sa méga-attaque : ${MV[id].n} !`);
    tip('megaAtk',`Nouvelle capacité : <b>⚡ ${MV[id].n}</b>. Elle est en bas du menu <b>Attaque</b>, 2 utilisations par combat.`)}}}catch(e){console.error('méga-attaque',e)}return r}}
function maStrip(m){if(m&&Array.isArray(m.moves))m.moves=m.moves.filter(x=>!(MV[x.id]&&MV[x.id].mega))}
{const rv=megaRevertMon;megaRevertMon=function(m){maStrip(m);return rv.apply(this,arguments)}}
// une capacité apprise en plein combat ne doit pas tenir compte de la méga-attaque (5e case)
{const ln=learn;learn=async function(m,id){const keep=(m.moves||[]).filter(x=>MV[x.id]&&MV[x.id].mega);if(keep.length)maStrip(m);try{return await ln.apply(this,arguments)}finally{if(keep.length&&m._spBase)m.moves.push(...keep)}}}
// sauvegardes anciennes ou abîmées : jamais de méga-attaque hors combat
{const sg=saveGame;saveGame=function(){try{if(!B)for(const m of S.party||[])if(!m._spBase)maStrip(m)}catch(e){}return sg.apply(this,arguments)}}

// ---------- le bouton dans le menu des attaques ----------
{const bm=bMenu;bMenu=function(h){const r=bm.apply(this,arguments);try{const el=$('bMenu');el.classList.remove('hasMega');
  if(h&&B&&B.me)el.querySelectorAll('.mvb[data-i]').forEach(b=>{const x=B.me.moves[+b.dataset.i];if(!(x&&MV[x.id]&&MV[x.id].mega))return;
   const M=MEGA[maBase(B.me)];b.classList.add('mega');b.style.setProperty('--mc',M?M.col:'#ff9cf0');b.insertAdjacentHTML('afterbegin','<span class="mgk">⚡ MÉGA-ATTAQUE</span>');el.classList.add('hasMega')})}catch(e){}return r}}

// ---------- branchement sur l'attaque ----------
{const um=useMove;useMove=async function(side,mi){const a=side==='p'?B.me:foeM(),x=mi>=0&&a&&a.moves[mi],mid=x&&MV[x.id]&&MV[x.id].mega?x.id:null;
  const d=side==='p'?foeM():B.me,h0=d?d.hp:0;MA.cur=mid;
  try{return await um.apply(this,arguments)}finally{MA.cur=null;
   try{if(mid&&MV[mid].soin&&B&&a.hp>0&&d&&d.hp<h0&&a.hp<a.mhp){const g=Math.max(1,Math.round(a.mhp*MV[mid].soin));a.hp=Math.min(a.mhp,a.hp+g);hud();
     const r=side==='p'?B.pm:B.fm;if(r&&OPT.anim)burstAt(r.base.clone().setY(1),'leaf',12,1.1,.35,600);sfx(880,.15,'triangle',.08);sfx(1318,.25,'triangle',.07);
     await msg(`Les cristaux rendent ${g} PV à ${nm(a)} !`)}}catch(e){}}}}
{const ca=cineAttack;cineAttack=async function(side,ar,dr,fn){if(!MA.cur||!OPT.anim)return ca.apply(this,arguments);const mid=MA.cur;MA.cur=null;
  try{await megaCine(side,ar,dr,mid)}catch(e){console.error('méga-attaque',e);try{await camHome(300)}catch(e2){}}}}

// ---------- la cinématique ----------
function maGlow(par,geo,col,op){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op==null?1:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));par.add(m);return m}
function maWide(A,D,hk){const M=A.clone().add(D).multiplyScalar(.5),dx=D.x-A.x,dz=D.z-A.z,L0=Math.hypot(dx,dz)||1,L=Math.max(2,L0),f={x:dx/L0,z:dz/L0},sd=new THREE.Vector3(-f.z,0,f.x),R=L*.9+1.6;
 const c1=new THREE.Vector3(M.x+sd.x*R,2.3*(hk||1),M.z+sd.z*R),c2=new THREE.Vector3(M.x-sd.x*R,2.3*(hk||1),M.z-sd.z*R),cp=camera.position,C=Math.hypot(c1.x-cp.x,c1.z-cp.z)<=Math.hypot(c2.x-cp.x,c2.z-cp.z)?c1:c2;return[C,new THREE.Vector3(M.x,.9,M.z)]}
function maBanner(on,v,col){const o=$('maOv');if(on==='in'){o.style.setProperty('--mc',col);o.querySelector('b').textContent=v.n;o.querySelector('i').textContent=v.t;o.className='';o.style.display='block';void o.offsetWidth;o.classList.add('on');setTimeout(()=>o.classList.add('ban'),180)}
 else if(on==='out'){o.classList.add('out');o.classList.remove('on')}else{o.className='';o.style.display='none'}}

async function megaCine(side,ar,dr,mid){const v=MV[mid],a=side==='p'?B.me:foeM(),M=MEGA[maBase(a)]||{col:'#ff9cf0'},col=M.col;
 const A=ar.base.clone(),D=dr.base.clone(),h=.5*(ar.sc||1.4)+.2,fx=new THREE.Group(),G=[];ARENA.group.add(fx);
 const geo=g=>{G.push(g);return g};
 $('bhud').classList.add('cine');maBanner('in',v,col);
 try{
  // 1. gros plan en contre-plongée, l'Éclat converge
  try{$('hint').classList.remove('on')}catch(e){}
  const H=Math.max(.8,new THREE.Box3().setFromObject(ar.g).getSize(new THREE.Vector3()).y);
  {const[C,L]=megaShot(A,dr,ar,1.05);camGo(C,L,500,0)}
  const pil=maGlow(fx,geo(new THREE.CylinderGeometry(.6,.9,10,28,1,true)),col,0);pil.position.set(A.x,5,A.z);pil.scale.set(H*.7,1,H*.7);
  const aura=maGlow(fx,geo(new THREE.RingGeometry(.9,1,48)),col,0);aura.rotation.x=-PI/2;aura.position.set(A.x,.08,A.z);
  const motes=[];for(let k=0;k<34;k++){const s=maGlow(fx,SPH,k%3?col:'#ffffff',1);s.scale.setScalar(.05+Math.random()*.04);s.a=Math.random()*7;s.r0=H*.9+.8+Math.random()*1.6;s.y0=Math.random()*H*1.8;motes.push(s)}
  for(let k=0;k<8;k++)megaTone(160*(1+k*.22),.3,'sawtooth',.045,k*.13);
  const y0=ar.g.position.y;
  await tween(1300,k=>{pil.material.opacity=.35*k;aura.material.opacity=.9*k;aura.scale.setScalar(H*(.6+k*.5)+Math.sin(k*40)*.05);
   motes.forEach(s=>{const q=Math.min(1,k*1.15),rr=s.r0*(1-q);s.position.set(A.x+Math.cos(s.a+k*7)*rr,H*.55+(s.y0-H*.55)*(1-q),A.z+Math.sin(s.a+k*7)*rr);s.visible=q<.97});
   ar.g.position.y=y0+Math.sin(k*PI*.5)*.25;SHK=k*.05});
  motes.forEach(s=>s.visible=false);sfx(70,.5,'sine',.25);
  // 2. la frappe, plan large
  { const[C,L]=maWide(A,D,1);camGo(C,L,420,0)}
  await (MA_STRIKE[mid]||MA_STRIKE.razNacre)(fx,A,D,col,geo,ar,dr);
  ar.g.position.y=y0;
  // 3. impact : flash, onde de choc, arrêt sur image
  flashScr('#ffffff',480,.9);camShake(750,.42);sfx(55,.6,'sawtooth',.25);sfx(90,.5,'square',.15);
  shock(D,col,3.4,650);shock(D,'#ffffff',2.2,420,.22);burstAt(D.clone().setY(1),'star',22,2.2,.5,700);
  pil.material.opacity=0;aura.material.opacity=0;
  { const[C,L]=maWide(A,D,.8);const f=new THREE.Vector3(D.x+(C.x-D.x)*.55,1.5,D.z+(C.z-D.z)*.55);camGo(f,D.clone().setY(.8),260,0)}
  await sleep(520);
 }finally{maBanner('out');setTimeout(()=>maBanner('off'),400);SHK=0;ARENA.group.remove(fx);
  fx.traverse(o=>{if(o.material&&o.material.dispose)o.material.dispose()});G.forEach(g=>g.dispose());
  await camHome(450);$('bhud').classList.remove('cine')}}

const MA_STRIKE={
 // Méga-Laïkador : la lune s'éteint, deux crocs de nuit se referment
 async eclipseCroc(fx,A,D,col,geo){const moon=maGlow(fx,geo(new THREE.CircleGeometry(1,40)),'#000000',0);moon.material.blending=THREE.NormalBlending;
  const cor=maGlow(fx,geo(new THREE.RingGeometry(1,1.35,48)),col,0),mp=D.clone().setY(3.6);moon.position.copy(mp);cor.position.copy(mp);moon.lookAt(camera.position);cor.lookAt(camera.position);
  megaTone(98,.8,'sine',.12,0);
  await tween(450,k=>{moon.material.opacity=.95*k;cor.material.opacity=k;cor.scale.setScalar(.6+k*.5);moon.scale.setScalar(.6+k*.5)});
  const fg=geo(new THREE.TorusGeometry(1.15,.17,10,28,PI)),up=maGlow(fx,fg,col,1),dn=maGlow(fx,fg,col,1);
  const wh=maGlow(fx,fg,'#ffffff',.9),wh2=maGlow(fx,fg,'#ffffff',.9);wh.scale.setScalar(.82);wh2.scale.setScalar(.82);
  const look=camera.position.clone();[up,dn,wh,wh2].forEach(o=>{o.position.copy(D).setY(1);o.lookAt(look)});
  up.rotateZ(PI);wh.rotateZ(PI);
  await tween(380,k=>{const e=k*k;up.position.y=1+2.4*(1-e)+.15;dn.position.y=1-2.4*(1-e)-.15+.0;wh.position.y=up.position.y;wh2.position.y=dn.position.y;
   [up,dn,wh,wh2].forEach(o=>o.material.opacity=Math.min(1,k*2))});
  sfx(140,.25,'sawtooth',.2);megaTone(1567,.2,'square',.05,0);
  const sl=[];for(let k=0;k<3;k++){const b=maGlow(fx,BOXG,'#ffffff',1);b.position.copy(D).setY(1);b.lookAt(look);b.rotateZ(-.6+k*.6);b.scale.set(.04,.01,.04);sl.push(b)}
  await tween(260,k=>{sl.forEach(b=>b.scale.set(.05,2.8*k,.05));cor.scale.setScalar(1.1+k*.8);cor.material.opacity=1-k;[up,dn,wh,wh2].forEach(o=>o.material.opacity=1-k)});
  await tween(220,k=>{sl.forEach(b=>b.material.opacity=1-k);moon.material.opacity=.95*(1-k)})},
 // Méga-Cerbiscuit : trois torrents de flammes
 async triniteArdente(fx,A,D,col,geo,ar){const L0=Math.hypot(D.x-A.x,D.z-A.z)||1,f=new THREE.Vector3((D.x-A.x)/L0,0,(D.z-A.z)/L0),sd=new THREE.Vector3(-f.z,0,f.x),h=.5*(ar.sc||1.4)+.4;
  const heads=[-.45,0,.45].map((o,i)=>A.clone().addScaledVector(sd,o).addScaledVector(f,.4).setY(h+(i===1?.25:0)));
  const cols=['#fff1a0','#ffb02a','#ff5a2a',col],P=[];
  for(let s=0;s<3;s++)for(let k=0;k<26;k++){const p=maGlow(fx,SPH,cols[(k+s)%4],1);p.visible=false;p.s=s;p.t0=k/26*.55+s*.04;p.w=(Math.random()-.5)*.5;p.sz=.09+Math.random()*.1;P.push(p)}
  for(let k=0;k<5;k++)sfx(180-k*20,.35,'sawtooth',.08);
  const T=D.clone().setY(.9);
  await tween(1000,k=>{P.forEach(p=>{const u=(k-p.t0)/.42;if(u<0||u>1){p.visible=false;return}p.visible=true;const H=heads[p.s],arc=[.5,1.1,.5][p.s];
   p.position.lerpVectors(H,T,u);p.position.y+=Math.sin(u*PI)*arc;p.position.addScaledVector(sd,(p.s-1)*Math.sin(u*PI)*.8+p.w*u);p.scale.setScalar(p.sz*(1+u*1.6));p.material.opacity=1-u*.4})});
  const fire=maGlow(fx,geo(new THREE.CylinderGeometry(.5,1,4,24,1,true)),'#ff7a1a',.0);fire.position.copy(D).setY(2);
  await tween(380,k=>{fire.material.opacity=.7*Math.sin(k*PI);fire.scale.set(1+k*.6,.3+k,1+k*.6)})},
 // Méga-Endivaure : la terre se couvre de cristaux
 async floraisonCristal(fx,A,D,col,geo){const cg=geo(new THREE.ConeGeometry(.2,1.4,6)),C=[];
  for(let k=0;k<13;k++){const a=k/12*PI*2,r=k===12?0:.75+Math.random()*.5,c=maGlow(fx,cg,k%3?col:'#e8fff0',.95);c.position.set(D.x+Math.cos(a)*r,-.9,D.z+Math.sin(a)*r);c.rotation.set(Math.sin(a)*.35*(r>0),0,-Math.cos(a)*.35*(r>0));c.t0=Math.random()*.35;c.sc=k===12?1.8:.8+Math.random()*.6;C.push(c)}
  const pet=[];for(let k=0;k<30;k++){const p=maGlow(fx,SPH,k%2?'#ff9ad5':'#fff4fb',1);p.scale.setScalar(.06);p.a=Math.random()*7;p.r=.4+Math.random()*1.2;p.y0=Math.random()*.6;pet.push(p)}
  for(let k=0;k<6;k++)megaTone(880*(1+k*.12),.25,'triangle',.05,k*.08);
  await tween(900,k=>{C.forEach(c=>{const u=Math.max(0,Math.min(1,(k-c.t0)/.4)),e=1-(1-u)*(1-u);c.position.y=-.9+e*1.45;c.scale.setScalar(c.sc*(.5+e*.5))});
   pet.forEach(p=>p.position.set(D.x+Math.cos(p.a+k*6)*p.r,p.y0+k*2.4,D.z+Math.sin(p.a+k*6)*p.r));if(Math.random()<.2)sfx(1200+Math.random()*900,.05,'triangle',.04)});
  sfx(2093,.2,'triangle',.06);
  await tween(300,k=>{C.forEach(c=>{c.scale.setScalar(c.sc*(1+k*.8));c.material.opacity=.95*(1-k)});pet.forEach(p=>p.material.opacity=1-k)})},
 // Méga-Hautfourno : pluie d'acier en fusion
 async couleeAcier(fx,A,D,col,geo){const R=[],tg=geo(new THREE.CylinderGeometry(.02,.16,1.6,8,1,true));
  for(let k=0;k<11;k++){const g=new THREE.Group();fx.add(g);const b=maGlow(g,SPH,k%3?'#ffb02a':'#fff1a0',1);b.scale.setScalar(.22+Math.random()*.1);const t=maGlow(g,tg,'#ff6a1a',.7);t.position.y=.85;
   g.t0=k/11*.6;g.p=new THREE.Vector3(D.x+(Math.random()-.5)*2.4,0,D.z+(Math.random()-.5)*2.4);g.visible=false;g.hit=false;R.push(g)}
  const lava=maGlow(fx,geo(new THREE.CircleGeometry(1,40)),'#ff5a10',0);lava.rotation.x=-PI/2;lava.position.copy(D).setY(.04);
  megaTone(110,.9,'sawtooth',.08,0);
  await tween(1150,k=>{R.forEach(g=>{const u=(k-g.t0)/.3;if(u<0){g.visible=false;return}if(u>=1){g.visible=false;if(!g.hit){g.hit=true;shock(g.p,'#ff8a2a',1.2,350);sfx(70+Math.random()*40,.2,'square',.12);SHK=.25}return}
    g.visible=true;g.position.set(g.p.x,7*(1-u),g.p.z)});lava.material.opacity=Math.min(.75,k*1.2);lava.scale.setScalar(.3+k*2.2)});
  await tween(250,k=>{lava.material.opacity=.75*(1-k)})},
 // Méga-Krakamoule : la vague de nacre
 async razNacre(fx,A,D,col,geo){const L=Math.hypot(D.x-A.x,D.z-A.z)||1,f=new THREE.Vector3((D.x-A.x)/L,0,(D.z-A.z)/L);const yaw=Math.atan2(f.x,f.z);
  const w=new THREE.Group();fx.add(w);w.rotation.y=yaw;
  const body=maGlow(w,geo(new THREE.TorusGeometry(1.5,.55,12,30,PI)),col,.75);body.rotation.y=PI/2;
  const crest=maGlow(w,geo(new THREE.TorusGeometry(1.5,.16,8,30,PI)),'#ffffff',.9);crest.rotation.y=PI/2;crest.position.y=.35;
  const spray=[];for(let k=0;k<28;k++){const s=maGlow(fx,SPH,k%2?'#ffffff':'#bff8ff',1);s.scale.setScalar(.06+Math.random()*.06);s.v=new THREE.Vector3((Math.random()-.5)*2,2+Math.random()*2,(Math.random()-.5)*2);s.visible=false;spray.push(s)}
  for(let k=0;k<4;k++)sfx(300-k*50,.4,'sine',.1);
  await tween(950,k=>{const e=k*k*(3-2*k);w.position.copy(A).addScaledVector(f,L*e);w.scale.setScalar(.5+e*1.1);w.position.y=-.3+Math.sin(k*PI)*.4;body.material.opacity=.75*(k<.85?1:(1-k)/.15);crest.material.opacity=body.material.opacity});
  const sh=[];for(let k=0;k<16;k++){const s=maGlow(fx,geo(new THREE.OctahedronGeometry(.13)),k%2?'#ffe8f4':'#ffffff',1);s.position.copy(D).setY(1);s.v=new THREE.Vector3(Math.cos(k*.39*PI)*3,1.5+Math.random()*3,Math.sin(k*.39*PI)*3);sh.push(s)}
  spray.forEach(s=>{s.visible=true;s.position.copy(D).setY(.5)});
  await tween(420,k=>{[...sh,...spray].forEach(s=>{s.position.addScaledVector(s.v,.02);s.v.y-=.12;s.rotation.x+=.2;s.material.opacity=1-k})})}};
// les méga-attaques ont leur propre cinématique (megaCine) : l'effet « simple » ne fait qu'un éclair doré
if(typeof MOVEFX!=='undefined')for(const id of Object.values(MEGAMV))if(!MOVEFX[id])MOVEFX[id]=async function(ar,dr){try{if(typeof flashScr==='function')flashScr('#ffd84a')}catch(e){}};
