/* ================= CINÉMATIQUES v2.7 =================
   - réveil épique du Fusionneur quand on donne la Lumisphère d'Éclat à la Prof (fusionAwaken, appelée par talkProf)
   - à chaque nouvelle quête : courte scène (caméra qui tourne autour du joueur + carte « Quête accomplie / Nouvelle quête »)
   - arrivée dans un lieu (survol), fin de chapitre (grue qui s'élève), Lumon qui rejoint l'équipe / œuf (colonne de lumière),
     grands moments (Lumidex, PC, route ouverte, colis…) : saut de joie face caméra, objets clés : carte dorée,
     barrière de la mine qui se lève, retable de Gandoux qui s'illumine.
   Toutes se passent en touchant l'écran (les dialogues se lisent normalement). */
const CN={skip:false,run:false,q:[],lastObj:null,objS:null,keyS:null,keyB:null,objs:[],cardT:0};
// ---------- outils ----------
const CNT={};
function cnTex(col){if(CNT[col])return CNT[col];const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return CNT[col]=new THREE.CanvasTexture(c)}
function cnSpr(par,col,sz,op=1){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cnTex(col),transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.set(sz,sz,1);par.add(s);return s}
function cnGroup(){const g=new THREE.Group();scene.add(g);CN.objs.push(g);return g}
function cnClear(){CN.objs.forEach(o=>{if(o.parent)o.parent.remove(o)});CN.objs.length=0}
function cnMat(col,op){return new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending})}
function cnCol(par,col,r,h,op){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,28,1,true),cnMat(col,op));par.add(m);return m}
function cnRing(par,col,r0,r1,op){const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,48),cnMat(col,op));m.rotation.x=-PI/2;par.add(m);return m}
function cw(ms){return new Promise(r=>{if(CN.skip)return r();const t0=performance.now();(function f(){if(CN.skip||performance.now()-t0>=ms)return r();requestAnimationFrame(f)})()})}
function ctw(ms,fn){return new Promise(r=>{const t0=performance.now();(function f(){const k=CN.skip?1:Math.min(1,(performance.now()-t0)/ms);try{fn(k)}catch(e){console.error('cinématique',e);r();return}if(k<1)requestAnimationFrame(f);else r()})()})}
// en intérieur, la caméra reste dans la pièce (jamais derrière un mur)
function cnClamp(p){try{if(cur&&isIndoor(cur)){p=[Math.min(Math.max(p[0],cur.ox+.6),cur.ox+cur.W-1.6),Math.min(p[1],2.5),Math.min(Math.max(p[2],cur.oz+.35),cur.oz+cur.H-.8)]}
 /* v3.3 : dehors, un plan qui tombe dans un arbre, une haie ou un mur passe au-dessus (garde-fou commun à toutes les scènes) */
 else if(cur){const need=(p[1]<3.6&&cnSolidAt(p[0],p[2]))?3.6-p[1]:0;CN.lift=Math.max(need,(CN.lift||0)*.9);if(CN.lift>.01)p=[p[0],p[1]+CN.lift,p[2]]}}catch(e){}return p}
function cnPose(p,l){if(!CINE)return;p=cnClamp(p);CINE.track=null;CINE.sm=1e-6;CINE.tp.set(p[0],p[1],p[2]);CINE.tl.set(l[0],l[1],l[2]);camera.position.copy(CINE.tp);CINE.cl.copy(CINE.tl);camera.lookAt(CINE.cl)}
function cnGlide(p,l,sm=.25){if(!CINE)return;p=cnClamp(p);CINE.track=null;CINE.sm=sm;CINE.tp.set(p[0],p[1],p[2]);CINE.tl.set(l[0],l[1],l[2])}
function cnNoise(d,v=.2,freq=600,type='lowpass'){if(!AC||!sfxG)return;try{const t=AC.currentTime,s=AC.createBufferSource();s.buffer=noiseBuf();const f=AC.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=AC.createGain();
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.08,d/3));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(sfxG);s.start(t);s.stop(t+d+.05)}catch(e){}}
function cnSweep(f0,f1,d,v=.12,type='sawtooth'){if(!AC||!sfxG)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(sfxG);o.start(t);o.stop(t+d+.05)}catch(e){}}
function cnChord(notes,d=1.6,v=.12){if(!AC||!musG)return;const t=AC.currentTime+.02;notes.forEach((n,i)=>{tone(mf(n),t+i*.04,d,'triangle',v,musG);tone(mf(n+12),t+i*.04,d*.8,'sine',v*.5,musG)})}
function cnHop(c,h=.35,ms=420){const m=c&&c.g&&c.g.children[0];if(!m)return Promise.resolve();const y0=m.position.y;return ctw(ms,k=>{m.position.y=y0+Math.sin(k*PI)*h}).then(()=>{m.position.y=y0})}
function cnWorld(c){return c&&c.g?c.g.position.clone():new V()}
function cnFront(c,d=2.4,h=1.25){const[dx,dz]=DV[c.dir]||[0,1],q=cnWorld(c);return[q.x+dx*d,h,q.z+dz*d]}
function cnBack(c,d=4,h=2.6){const[dx,dz]=DV[c.dir]||[0,1],q=cnWorld(c);return[q.x-dx*d,h,q.z-dz*d]}
function cnFree(){try{return player&&!busy&&!B&&!CN.run&&!CINE&&camMode==='follow'&&$('dlg').style.display!=='block'&&!$('narr').classList.contains('show')&&!document.querySelector('.ov.show,#bcase.show')}catch(e){return false}}
// bouton / zone « passer »
{const st=document.createElement('style');st.textContent=`#cnskip{position:fixed;inset:0;z-index:18;display:none}#cnskip.on{display:block}#cnskip.small{inset:auto;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:40}
#cnskip span{position:absolute;right:12px;bottom:calc(14px + 10vh);padding:6px 12px;border-radius:14px;background:rgba(10,8,20,.7);border:1px solid #6a5a9a;color:#d8ccff;font:600 12px system-ui;letter-spacing:.5px}
#cnskip.small span{position:static;display:block}
#qcard{position:fixed;left:50%;top:15vh;transform:translateX(-50%);z-index:30;width:min(86vw,380px);pointer-events:none;opacity:0;transition:opacity .35s}
#qcard.on{opacity:1}#qcard .q{background:linear-gradient(160deg,#1e1630,#120c1e);border:2px solid #f6c80f;border-radius:14px;padding:10px 14px;margin-bottom:8px;box-shadow:0 0 22px rgba(246,200,15,.35);color:#f4eeff;font:14px/1.35 system-ui}
#qcard .q b{display:block;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:3px}
#qcard .done{border-color:#5ad17a;box-shadow:0 0 18px rgba(90,209,122,.3);animation:qin .5s both}#qcard .done b{color:#7ff0a0}#qcard .done span{text-decoration:line-through;text-decoration-color:rgba(127,240,160,.8);opacity:.8}
#qcard .new{animation:qstamp .55s .9s both}#qcard .new b{color:#ffd84a}
@keyframes qin{from{transform:translateY(-20px);opacity:0}to{transform:none;opacity:1}}
@keyframes qstamp{0%{transform:scale(1.9) rotate(-6deg);opacity:0}60%{transform:scale(.94) rotate(1deg);opacity:1}100%{transform:none;opacity:1}}
#kcard{position:fixed;left:50%;top:13vh;transform:translateX(-50%) scale(.6);z-index:31;width:min(80vw,330px);opacity:0;transition:opacity .3s,transform .45s cubic-bezier(.2,1.6,.4,1);pointer-events:auto;cursor:pointer}
#kcard.on{opacity:1;transform:translateX(-50%) scale(1)}
#kcard .k{position:relative;overflow:hidden;background:radial-gradient(circle at 50% 30%,#3a2a10,#140e06 70%);border:2px solid #f6c80f;border-radius:16px;padding:16px 14px 12px;text-align:center;color:#fff6d8;font:13px/1.35 system-ui;box-shadow:0 0 30px rgba(246,200,15,.45)}
#kcard .rays{position:absolute;left:50%;top:58px;width:420px;height:420px;margin:-210px 0 0 -210px;background:repeating-conic-gradient(rgba(255,220,120,.18) 0 10deg,transparent 10deg 20deg);animation:krot 6s linear infinite;pointer-events:none}
#kcard .ic{position:relative;font-size:54px;line-height:1;margin:2px 0 6px;filter:drop-shadow(0 0 12px rgba(255,220,120,.8));animation:kbob 1.6s ease-in-out infinite}
#kcard .ic img,#kcard .ic svg{width:64px;height:64px}
#kcard .t{position:relative;font-size:11px;letter-spacing:2px;color:#ffd84a;text-transform:uppercase}#kcard .n{position:relative;font-size:18px;font-weight:700;margin:2px 0 4px}#kcard .d{position:relative;opacity:.85}
@keyframes krot{to{transform:rotate(360deg)}}@keyframes kbob{50%{transform:translateY(-5px) scale(1.06)}}`;document.head.appendChild(st)}
function cnSkipOn(full){let el=$('cnskip');if(!el){el=document.createElement('div');el.id='cnskip';el.innerHTML='<span>⏭ Passer</span>';document.body.appendChild(el);
 el.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();CN.skip=true})}CN.skip=false;el.classList.toggle('small',!full);el.classList.add('on')}
function cnSkipOff(){const el=$('cnskip');if(el)el.classList.remove('on')}
// lance une cinématique en sécurité (caméra, contrôles, nettoyage même en cas d'erreur)
async function cnRun(fn,o={}){if(CN.run||CINE||camMode!=='follow'||B||!player||!cur)return false;
 CN.run=true;const wasBusy=busy;busy=true;try{setCtrl(false)}catch(e){}player.walking=false;player.running=false;if(follower)follower.walking=false;
 const env0=HEMIL?HEMIL.intensity:null;
 try{cineOn();cnSkipOn(o.full);await fn()}catch(e){console.error('cinématique',e)}
 finally{cnSkipOff();cnClear();CN.lift=0;if(CN.restore){try{CN.restore()}catch(e){}CN.restore=null}SHK=0;if(env0!=null&&HEMIL)HEMIL.intensity=env0;try{if(CINE)cineOff()}catch(e){camMode='follow';CINE=null}CN.skip=false;busy=wasBusy;
  if(!wasBusy){try{setCtrl(true)}catch(e){}for(const k in held)held[k]=false;window.resetJoy&&resetJoy()}CN.run=false}
 return true}
// ---------- angle de caméra dégagé (pas dans un mur, un arbre, une maison) ----------
function cnSolidAt(wx,wz){try{const m=cur,x=Math.round(wx-m.ox),z=Math.round(wz-m.oz);if(x<0||z<0||x>=m.W||z>=m.H)return isIndoor(m);return !!m.solid[z*m.W+x]}catch(e){return false}}
function cnFreeLen(c,a,r){for(let d=.7;d<=r+.01;d+=.35){if(cnSolidAt(c.x+Math.cos(a)*d,c.z+Math.sin(a)*d))return Math.max(0,d-.45)}return r}
function cnBestAng(c,a0,r){let best=a0,bl=-1;for(let i=0;i<17;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*PI/8,l=cnFreeLen(c,a,r);if(l>=r)return a;if(l>bl){bl=l;best=a}}return best}
// orbite dégagée : départ libre, sens de rotation vers le côté le plus libre
// v3.3 : tout l'arc est vérifié (7 points), dans les deux sens et pour 16 départs ; renvoie aussi le rayon sûr (3e valeur)
function cnArcFree(c,aS,sweep,r){let mn=r;for(let i=0;i<=6;i++)mn=Math.min(mn,cnFreeLen(c,aS+sweep*i/6,r));return mn}
function cnSafeOrbit(c,a0,sweep,r){let best=[a0,a0+sweep],bl=-1;
 for(let i=0;i<16;i++){const aS=a0+(i%2?1:-1)*Math.ceil(i/2)*PI/8;for(const sw of[sweep,-sweep]){const l=cnArcFree(c,aS,sw,r);if(l>bl+.05){bl=l;best=[aS,aS+sw]}if(l>=r)return[aS,aS+sw,r]}}
 return[best[0],best[1],Math.max(1.6,bl)]}
// ---------- caméra qui tourne autour d'un point ----------
function cnOrbit(c,ms,a0,a1,r0,r1,h0,h1,ly=.85){return ctw(ms,k=>{const e=ease(k),a=a0+(a1-a0)*e,r=r0+(r1-r0)*e,h=h0+(h1-h0)*e;cnPose([c.x+Math.cos(a)*r,h,c.z+Math.sin(a)*r],[c.x,ly,c.z])})}
function cnDirAng(c){const[dx,dz]=DV[c.dir]||[0,1];return Math.atan2(-dz,-dx)} // angle « derrière » le personnage
function sparkBurst(par,x,y,z,col,n=24,spd=2.2,ms=900){const L=[];for(let i=0;i<n;i++){const s=cnSpr(par,col,.18+rnd()*.18);s.position.set(x,y,z);const a=rnd()*PI*2,el=rnd()*1.2;
 s.userData.d=new V(Math.cos(a)*Math.cos(el),Math.sin(el)+.3,Math.sin(a)*Math.cos(el)).multiplyScalar(spd*(.5+rnd()*.7));L.push(s)}
 return ctw(ms,k=>L.forEach(s=>{s.position.set(x,y,z).addScaledVector(s.userData.d,k);s.position.y-=k*k*.8;s.material.opacity=1-k}))}

/* =========================================================
   1. RÉVEIL DU FUSIONNEUR (Lumisphère d'Éclat → Prof Verhaegen)
   ========================================================= */
async function fusionAwaken(P,withSphere=true){P=P||'Prof. Verhaegen';const f=F();const L=LAB,X=L.ox,Z=L.oz,MX=X+6,MZ=Z+1,prof=NPC.prof;
 const ok=await cnRun(async()=>{
  // la machine reste éteinte jusqu'au réveil
  f.fusionOK=0;let tube=null,orb=null;L.group.traverse(o=>{if(!o.isMesh)return;const p=o.position;if(Math.abs(p.x-MX)<.02&&Math.abs(p.z-MZ)<.02){if(Math.abs(p.y-.95)<.03)tube=o;if(o.material&&o.material.emissive&&Math.abs(p.y-.95)>.03&&o.geometry&&o.geometry.type&&/Sphere/.test(o.geometry.type))orb=o}});
  // mise en place (fondu au noir)
  await fadeOut();
  if(prof){prof.x=4;prof.z=1;prof.place&&prof.place();prof.snap&&prof.snap();prof.face('down')}
  player.x=6;player.z=4;if(player.px!=null){player.px=6;player.pz=4}player.place&&player.place();player.snap();player.face('up');
  if(follower){follower.x=7;follower.z=4;if(follower.px!=null){follower.px=7;follower.pz=4}follower.place&&follower.place();follower.snap&&follower.snap();follower.face('up')}
  const G=cnGroup();const desk=(L.spheres||[]).map(s=>[s,s.visible]);desk.forEach(([s])=>s.visible=false);CN.restore=()=>desk.forEach(([s,v])=>s.visible=v);
  // la Lumisphère d'Éclat dans la main de la Prof
  const sph=new THREE.Group();G.add(sph);sph.position.set(X+4.3,1.3,Z+1.4);
  const core=new THREE.Mesh(new THREE.SphereGeometry(.11,18,14),new THREE.MeshBasicMaterial({color:'#bff8ff'}));sph.add(core);
  const shell=new THREE.Mesh(new THREE.SphereGeometry(.15,18,14),cnMat('#7a5cff',.45));sph.add(shell);const halo=cnSpr(sph,'#3ef0ff',.9,.8);
  sph.visible=withSphere;let pulse=true;(function pl(){if(!pulse)return;const t=performance.now()/1000,k=.75+Math.sin(t*6)*.25;halo.scale.set(.9*k,.9*k,1);shell.material.opacity=.3+.25*k;requestAnimationFrame(pl)})();
  // trappe du Fusionneur (côté gauche, face à la Prof)
  const hp=new THREE.Group();hp.position.set(MX-.15,.98,MZ+.45);G.add(hp);const hatch=new THREE.Mesh(new THREE.BoxGeometry(.3,.32,.03),new THREE.MeshToonMaterial({color:'#4a4a5e',gradientMap:GRAD}));hatch.position.x=.15;hp.add(hatch);
  const slot=new THREE.Mesh(new THREE.PlaneGeometry(.26,.28),new THREE.MeshBasicMaterial({color:'#0a0a14'}));slot.position.set(MX,.98,MZ+.435);G.add(slot);
  if(tube)tube.material.opacity=.06;
  cnPose([X+7.3,2.45,Z+4.9],[X+5,1,Z+1.2]);await fadeIn();setSong('memory');
  if(withSphere){await say('',"La Prof prend la Lumisphère de Gérard au creux de sa main. Dedans, l'Éclat pulse doucement, comme un cœur qui bat.");
   cnGlide([X+4.4,2.2,Z+3.7],[X+4.2,1.2,Z+1.2],.3);await say(P,"Regarde-la… Elle n'a pas changé depuis la catastrophe de 56. Gérard l'a gardée tout ce temps au fond de son puits.")}
  else await say('',"La Prof s'approche du Fusionneur, une clé à molette à la main, l'air décidée.");
  // la Prof va jusqu'à la machine
  CINE.track=prof;CINE.off.set(1.2,2,2.4);CINE.ly=1;CINE.sm=.08;await moveTo(prof,[[5,1]],2.4);prof.face('right');
  // gros plan sur la trappe qui s'ouvre
  cnPose([X+6.9,1.4,Z+2.6],[MX-.1,1,MZ+.4]);sfx(220,.08,'square',.08);await ctw(520,k=>{hp.rotation.y=ease(k)*1.9});cnNoise(.25,.12,1800,'highpass');
  await say(P,withSphere?"La trappe du cœur. Quinze ans que je garde cette place vide. Quinze ans que j'attends le bon Éclat…":"Bon. Pas de cœur d'Éclat… On va faire avec les piles de la télécommande.");
  if(withSphere){// la sphère flotte jusqu'à la machine
   const A=sph.position.clone(),D=new V(MX,.98,MZ+.2);const trail=[];for(let i=0;i<14;i++)trail.push(cnSpr(G,'#7fe8ff',.16,0));
   for(const q of[523,659,784])sfx(q,.12,'triangle',.07);cnSweep(300,900,1.3,.05,'sine');
   cnGlide([X+6.8,1.6,Z+2.8],[X+5.4,1,Z+1.3],.2);
   await ctw(1400,k=>{const e=ease(k);sph.position.lerpVectors(A,D,e);sph.position.y+=Math.sin(e*PI)*.45;sph.rotation.y=k*8;trail.forEach((s,i)=>{const kk=Math.max(0,e-i*.025);s.position.lerpVectors(A,D,kk);s.position.y+=Math.sin(kk*PI)*.45;s.material.opacity=k<1?.7*(1-i/14):0})});
   trail.forEach(s=>s.material.opacity=0);await ctw(280,k=>{sph.scale.setScalar(1-k*.9)});sph.visible=false}
  await ctw(300,k=>{hp.rotation.y=1.9*(1-ease(k))});sfx(110,.12,'square',.14);cnNoise(.18,.25,500);
  // la machine tousse et crachote
  cnPose([X+7.3,1.7,Z+3.3],[MX,1.1,MZ]);await cw(400);
  for(let i=0;i<4;i++){cnNoise(.35+rnd()*.25,.3,260+rnd()*200);cnSweep(80,40+rnd()*30,.4,.09);SHK=.05;
   const on=rnd()<.6;f.fusionOK=on?1:0;const pf=cnSpr(G,'#9a9aa8',.5,.55);pf.position.set(MX+(rnd()-.5)*.3,1.7,MZ);
   ctw(900,k=>{pf.position.y=1.7+k*.8;pf.scale.setScalar(.5+k*.9);pf.material.opacity=.55*(1-k)});
   if(i===1&&follower){follower.face('down');cnHop(follower,.25,300);sfx(880,.06,'square',.06);sfx(660,.08,'square',.05)}
   await cw(260+rnd()*260);SHK=0;f.fusionOK=0;await cw(220+rnd()*200)}
  cnPose([X+6.9,1.6,Z+3.1],[X+5.1,1.2,Z+1]);if(follower)follower.face('up');
  await say(P,withSphere?"Allez… Allez, ma belle. Tu as dormi assez longtemps.":"Allez, vieille casserole…");
  // silence… la lumière baisse
  setSong('drame');const h0=HEMIL?HEMIL.intensity:1;await ctw(900,k=>{if(HEMIL)HEMIL.intensity=h0*(1-.55*k)});await cw(500);
  // ÉVEIL ÉPIQUE : contre-plongée, arcs électriques, cuve qui se remplit
  setSong('boss');cnPose([X+7.1,.42,Z+2.6],[MX,1.35,MZ]);
  const arcs=[];for(let i=0;i<5;i++){const geo=new THREE.BufferGeometry(),A=new Float32Array(12*3);geo.setAttribute('position',new THREE.BufferAttribute(A,3));
   const ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:i%2?'#bff8ff':'#a88aff',transparent:true,opacity:.9,blending:THREE.AdditiveBlending}));G.add(ln);arcs.push(ln)}
  const zap=lv=>arcs.forEach((ln,i)=>{const A=ln.geometry.attributes.position.array,a=rnd()*PI*2,r0=.44;for(let j=0;j<12;j++){const t=j/11,rr=r0+Math.sin(t*PI)*(.15+lv*.35)*rnd();A[j*3]=MX+Math.cos(a+t*(rnd()-.5))*rr;A[j*3+1]=.38+t*1.2+(rnd()-.5)*.06;A[j*3+2]=MZ+Math.sin(a+t*(rnd()-.5))*rr}
   ln.geometry.attributes.position.needsUpdate=true;ln.material.opacity=rnd()<lv+.2?.95:0});
  const fill=cnCol(G,'#3ef0ff',.3,1,0);fill.position.set(MX,.4,MZ);fill.scale.y=.01;const fill2=cnCol(G,'#ffffff',.18,1,0);fill2.position.copy(fill.position);
  const rings=[];for(let i=0;i<3;i++){const r=cnRing(G,'#3ef0ff',.5,.62,0);r.position.set(MX,.13,MZ);rings.push(r)}
  cnSweep(40,220,2.6,.12);cnNoise(2.6,.22,180);
  await ctw(2600,k=>{zap(k);SHK=.01+k*.06;const e=ease(k);fill.scale.y=Math.max(.01,e*1.15);fill.position.y=.4+e*.575;fill.material.opacity=.15+e*.3;fill2.scale.y=fill.scale.y;fill2.position.y=fill.position.y;fill2.material.opacity=e*.25;
   rings.forEach((r,i)=>{const q=(k*2.2+i/3)%1;r.scale.setScalar(1+q*2.4);r.material.opacity=(1-q)*.7*k});if(rnd()<.18)sfx(900+rnd()*900,.03,'square',.05);
   cnPose([X+7.1-k*.5,.42+k*.25,Z+2.6-k*.3],[MX,1.35+k*.15,MZ])});
  // BOUM : colonne de lumière, onde de choc, gerbe d'étincelles
  f.fusionOK=1;arcs.forEach(a=>a.material.opacity=0);SHK=.2;flashScr('#ffffff',900,1);cnNoise(1.2,.5,900);cnSweep(1200,60,1.1,.14);
  if(HEMIL)HEMIL.intensity=h0*1.25;const col=cnCol(G,'#bff8ff',.34,9,.6);col.position.set(MX,4.6,MZ);const col2=cnCol(G,'#3ef0ff',.6,9,.35);col2.position.copy(col.position);
  const shock=cnRing(G,'#ffffff',.55,.8,.9);shock.position.set(MX,.14,MZ);
  const spir=[];for(let i=0;i<46;i++){const s=cnSpr(G,i%3?'#7fe8ff':'#c8a8ff',.14+rnd()*.16);s.userData={a:rnd()*PI*2,r:.4+rnd()*1.1,v:1.5+rnd()*2.5,y0:rnd()*.4};spir.push(s)}
  for(const[i,q]of[392,523,659,784,1046,1318].entries())setTimeout(()=>sfx(q,.5,'triangle',.12),i*90);setTimeout(()=>{try{fanfare()}catch(e){}},500);
  const c0=new V(MX,0,MZ);
  await ctw(3400,k=>{SHK=.2*(1-k);const e=ease(k);shock.scale.setScalar(1+e*9);shock.material.opacity=.9*(1-k);col.material.opacity=.6-.35*k;col2.material.opacity=.35-.2*k;col.scale.x=col.scale.z=1+Math.sin(k*40)*.06;
   spir.forEach(s=>{const u=s.userData,an=u.a+k*u.v*6,rr=u.r*(1-k*.4);s.position.set(MX+Math.cos(an)*rr,.3+u.y0+k*u.v*1.4,MZ+Math.sin(an)*rr);s.material.opacity=k<.85?1:(1-k)/.15});
   const a=-.6+e*2.6,r=2.3-e*.4;cnPose([c0.x+Math.cos(a)*r,1.2+Math.sin(k*PI)*1.1,c0.z+Math.sin(a)*r],[MX,1.25,MZ])});
  SHK=0;if(HEMIL)HEMIL.intensity=h0;
  // réactions
  cnPose([X+6.9,1.6,Z+3.1],[X+5.2,1.2,Z+1]);if(follower){cnHop(follower,.3,320).then(()=>cnHop(follower,.3,320));sfx(880,.07,'square',.07);setTimeout(()=>sfx(990,.07,'square',.07),180)}
  cnHop(prof,.25,380);setSong('hope');
  await say(P,withSphere?"IL MARCHE ! Regarde-moi ce cyan… De l'Éclat pur ! Gérard, vieux brigand, tu m'as donné le cœur qui manquait à ma machine !":"…Il marche. IL MARCHE ! Ne dis à personne que c'étaient des piles de télécommande.");
  cnGlide([X+4.8,2.3,Z+4.7],[X+6,1,Z+1.6],.3);await say('',"Le Fusionneur ronronne. Une lumière cyan danse sur les murs du labo et dans les yeux de Laïka.");
  pulse=false;await ctw(700,k=>{col.material.opacity=.25*(1-k);col2.material.opacity=.15*(1-k);fill.material.opacity=.7*(1-k);fill2.material.opacity=.5*(1-k)});
  setSong(cur.song||'town');CN.restore&&CN.restore();CN.restore=null});
 f.fusionOK=1;if(!ok)await say('',"La Prof glisse la Lumisphère dans le Fusionneur. La machine tousse, crachote… puis s'illumine en cyan.")}

/* =========================================================
   2. QUÊTES : courte scène à chaque nouvelle quête
   ========================================================= */
function cnQKey(t){return String(t||'').replace(/\d+/g,'#').replace(/\s+/g,' ').trim()}
function qcardShow(done,next){let el=$('qcard');if(!el){el=document.createElement('div');el.id='qcard';document.body.appendChild(el)}
 el.innerHTML=(done?`<div class="q done"><b>✔ Quête accomplie</b><span>${done}</span></div>`:'')+`<div class="q new"><b>★ Nouvelle quête</b>${next}</div>`;
 el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),3600)}
async function questCine(done,next){return cnRun(async()=>{let q=cnWorld(player),a0=cnDirAng(player);
 // celui qui vient de donner la quête (PNJ tout proche) est dans le cadre, tourné vers le joueur
 let giver=null,bd=9;try{cur.npcs.forEach(n=>{if(n.hidden||!n.g||!n.g.visible)return;const d=Math.abs(n.x-player.x)+Math.abs(n.z-player.z);if(d<=2&&d<bd){bd=d;giver=n}})}catch(e){}
 if(giver){const gq=cnWorld(giver);q=new V((q.x+gq.x)/2,0,(q.z+gq.z)/2);a0=Math.atan2(gq.z-cnWorld(player).z,gq.x-cnWorld(player).x)+PI/2;try{giver.face(dirTo(giver,player.x,player.z))}catch(e){}}
 qcardShow(done,next);if(done){sfx(784,.1,'triangle',.08);sfx(1046,.18,'triangle',.08)}setTimeout(()=>{sfx(196,.1,'square',.12);cnNoise(.12,.15,400);sfx(659,.25,'triangle',.08);sfx(988,.3,'triangle',.07)},900);
 if(follower)setTimeout(()=>{follower.face(player.dir);cnHop(follower,.2,300)},1000);
 const[o1,o2,rs]=cnSafeOrbit(q,a0-.6,1.2,4.8),k=Math.min(1,rs/4.8);await cnOrbit(q,3000,o1,o2,4.6*k,3.6*k,2.6,1.9,.9)},{full:true})}
{const so=setObj;setObj=function(){const r=so.apply(this,arguments);try{if(!S||!S.flags)return r;const t=objText()||'';
  if(CN.objS!==S){CN.objS=S;CN.lastObj=t;return r}
  if(cnQKey(t)!==cnQKey(CN.lastObj)){if(CN.lastObj&&t){const pend=CN.q.find(x=>x.type==='quest');if(pend)pend.next=t;else CN.q.push({type:'quest',done:CN.lastObj,next:t})}CN.lastObj=t}}catch(e){}return r}}

/* =========================================================
   3. OBJETS CLÉS : carte dorée
   ========================================================= */
function kcardShow(k){const it=ITEMS[k];if(!it)return;let el=$('kcard');if(!el){el=document.createElement('div');el.id='kcard';document.body.appendChild(el);el.onclick=()=>el.classList.remove('on')}
 let ic='🗝';try{ic=ico(k,64)}catch(e){}
 el.innerHTML=`<div class="k"><div class="rays"></div><div class="t">Objet important</div><div class="ic">${ic}</div><div class="n">${it.n}</div><div class="d">${it.d||''}</div></div>`;
 requestAnimationFrame(()=>el.classList.add('on'));for(const[i,q]of[659,880,1046,1318].entries())setTimeout(()=>sfx(q,.2,'triangle',.08),i*80);
 clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),3400)}
function cnKeyScan(){try{if(!S||!S.bag)return;const now=new Set(Object.keys(S.bag).filter(k=>S.bag[k]>0&&ITEMS[k]&&ITEMS[k].quest));
  if(CN.keyB!==S){CN.keyB=S;CN.keyS=now;return}
  for(const k of now)if(!CN.keyS.has(k))CN.q.push({type:'item',k});CN.keyS=now}catch(e){}}

/* =========================================================
   4. GRANDS MOMENTS déclenchés par les bannières
   ========================================================= */
const CN_PLACES=/^(Ixellette|Route \d+|Charleroc|Anversaille|Liègenoir|Namuroc|La Citadelle|Bastognac|Gandoux|Côte du Nord|Grotte de Han|Antre du Lumeçon|Hautes Fagnes|Mer du Nord|Ranch du Pays de Herve|Le soleil se lève sur Liègenoir)$/;
const CN_JOY=/^(Lumidex obtenu|PC de stockage débloqué|Route 2 ouverte|Test réussi|Tu as reçu le Colis de Nour|Coloc avec Alex|Luciole et toi|Champion)/;
// arrivée dans un lieu : survol
async function arrivalCine(ms){return cnRun(async()=>{const q=cnWorld(player);
 if(isIndoor(cur)){const a0=cnBestAng(q,cnDirAng(player),3.4);await ctw(ms,k=>{const e=ease(k),a=a0-1.1+e*1.4;cnPose([q.x+Math.cos(a)*3.6,2.3-e*.4,q.z+Math.sin(a)*3.6],[q.x,.9,q.z])});return}
 // v3.3 : le plan final (4,8 m du joueur) est choisi dégagé : plus de caméra dans une façade à l'arrivée
 const aE=cnBestAng(q,cnDirAng(player)+.9-1.25,5.4),a0=aE+1.25;sfx(392,.3,'sine',.05);
 await ctw(ms,k=>{const e=ease(k),a=a0-e*1.25,r=17-e*12.2,h=15-e*11.8;cnPose([q.x+Math.cos(a)*r,h,q.z+Math.sin(a)*r],[q.x,.8+(1-e)*1.5,q.z])})},{full:true})}
// fin de chapitre : grue qui s'élève
async function chapterCine(ms){return cnRun(async()=>{const q=cnWorld(player),a0=cnDirAng(player);cnChord([60,64,67,72],2.4,.09);
 if(follower)follower.face(player.dir);const aC=cnBestAng(q,a0+.35,3.5);await ctw(ms,k=>{const e=ease(k),a=aC+e*.5,r=3+e*(isIndoor(cur)?1.5:7),h=1.5+e*(isIndoor(cur)?.9:9);cnPose([q.x+Math.cos(a)*r,h,q.z+Math.sin(a)*r],[q.x,.9,q.z])})},{full:true})}
// saut de joie face caméra
async function joyCine(ms){return cnRun(async()=>{const q=cnWorld(player),G=cnGroup();
 CN.dir0=player.dir;{const D={right:[1,0],left:[-1,0],down:[0,1],up:[0,-1]};let bd=player.dir,bl=-1;for(const d of[player.dir,'down','right','left','up']){const[dx,dz]=D[d],l=cnFreeLen(q,Math.atan2(dz,dx),3.3);if(l>bl+.3){bl=l;bd=d}}player.dir=bd}
 const f=cnFront(player,3,1.5);
 cnPose([f[0]*1+.0,f[1],f[2]],[q.x,.85,q.z]);const p0=[f[0],f[1],f[2]];cnGlide([q.x+(f[0]-q.x)*.75,1.2,q.z+(f[2]-q.z)*.75],[q.x,.95,q.z],.3);
 const prev=player.dir;player.face(prev);if(follower)follower.face(player.dir);
 sparkBurst(G,q.x,1.1,q.z,'#ffe27a',26,2,1100);cnHop(player,.4,420).then(()=>cnHop(player,.3,360));if(follower)setTimeout(()=>cnHop(follower,.28,330),150);
 await cw(Math.max(1200,ms));player.face(CN.dir0||prev);if(follower)follower.face(CN.dir0||prev)},{full:true})}
// un Lumon rejoint l'équipe / un œuf : colonne de lumière
function cnSpecies(t){const nm=t.replace(/ (rejoint ton équipe|est ranimé).*$/,'').trim();return Object.keys(SP).find(k=>SP[k].n===nm)}
async function monReveal(sp,ms,egg){return cnRun(async()=>{const q=cnWorld(player),[dx,dz]=DV[player.dir]||[0,1];let px=q.x+dx*1.25,pz=q.z+dz*1.25;
 const tx=Math.round(px-cur.ox),tz=Math.round(pz-cur.oz);if(!walkable(cur,tx,tz)){px=q.x-dx*1.25;pz=q.z-dz*1.25}
 const G=cnGroup(),col=cnCol(G,egg?'#fff2b0':'#bff8ff',.42,7,0);col.position.set(px,3.5,pz);const ring=cnRing(G,egg?'#ffd84a':'#3ef0ff',.4,.55,0);ring.position.set(px,.13,pz);
 let mon=null,body=null;if(egg){body=new THREE.Group();G.add(body);const e=new THREE.Mesh(new THREE.SphereGeometry(.24,20,16),new THREE.MeshToonMaterial({color:'#fff8e8',gradientMap:GRAD}));e.scale.y=1.28;body.add(e);
  for(let i=0;i<6;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshToonMaterial({color:['#ff8a5c','#5ab8ff','#7fd06a'][i%3],gradientMap:GRAD}));const a=i/6*PI*2;d.position.set(Math.cos(a)*.22,(i%2?.1:-.08),Math.sin(a)*.22);body.add(d)}}
 else if(sp){try{mon=monModel(sp);body=mon.g;G.add(body)}catch(e){body=null}}
 const sc=egg?1:1.05*(sp?mscale(sp):1);if(body){body.position.set(px,egg?.45:.1,pz);body.scale.setScalar(.01);body.rotation.y=Math.atan2(q.x-px,q.z-pz)}
 const mid={x:(q.x+px)/2,z:(q.z+pz)/2},[a,ks]=(()=>{const a0=Math.atan2(pz-q.z,px-q.x)+PI/2,P={x:px,z:pz};let b=a0,bl=-1;for(let i=0;i<16;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*PI/8,l=Math.min(cnFreeLen(mid,a,3.3)/3.3,cnFreeLen(P,a,2.3)/2.3);if(l>=1)return[a,1];if(l>bl){bl=l;b=a}}return[b,Math.max(.5,bl)]})();cnPose([(q.x+px)/2+Math.cos(a)*3.2*ks,1.6+(1-ks)*5,(q.z+pz)/2+Math.sin(a)*3.2*ks],[(q.x+px)/2,.8,(q.z+pz)/2]);
 cnSweep(200,1200,1.1,.06,'sine');
 await ctw(900,k=>{col.material.opacity=k*.38;col.scale.x=col.scale.z=.3+k*.7;ring.material.opacity=k*.8;ring.scale.setScalar(1+k*2)});
 flashScr('#ffffff',400,.45);for(const n of[523,659,784,1046])sfx(n,.25,'triangle',.08);
 cnGlide([px+Math.cos(a)*2.1*ks,1.15+(1-ks)*4.4,pz+Math.sin(a)*2.1*ks],[px,.65,pz],.3);
 await Promise.all([sparkBurst(G,px,.8,pz,egg?'#ffe27a':'#7fe8ff',30,2.2,1100),ctw(1000,k=>{if(body){const e=k<.7?k/.7*1.15:1.15-(k-.7)/.3*.15;body.scale.setScalar(sc*e);body.rotation.y+=.05}col.material.opacity=.38*(1-k*.55)})]);
 if(!egg&&sp){for(const n of[880,1175,988])setTimeout(()=>sfx(n,.08,'square',.06),n/3)}if(follower){follower.face(player.dir);cnHop(follower,.25,320)}
 await cw(Math.max(900,ms-1900));await ctw(500,k=>{col.material.opacity=.17*(1-k);ring.material.opacity=.8*(1-k);if(body)body.scale.setScalar(sc*(1-k*.98))});
 if(mon)try{disposeModel(mon)}catch(e){}},{full:true})}
// barrière de la mine qui se lève (Route 1)
async function gateCine(){return cnRun(async()=>{const m=ROUTE;if(!m||!m.gate)return;const X=m.ox+11,Z=m.oz+1;const L=m.gate.map(o=>({o,y:o.position.y}));L.forEach(e=>e.o.visible=true);
 cnPose([X+2.2,2.2,Z+5.2],[X,1,Z]);await cw(500);cnNoise(1.6,.25,220);cnSweep(60,140,1.6,.08);const G=cnGroup();
 const dust=[];for(let i=0;i<16;i++){const s=cnSpr(G,'#c8b48a',.6,0);s.position.set(X-1.6+rnd()*3.2,.2,Z+rnd()*.6);dust.push(s)}
 await ctw(1700,k=>{const e=ease(k);L.forEach(({o,y})=>{o.position.y=y+e*2.8});SHK=.03*(1-k);dust.forEach(s=>{s.material.opacity=Math.sin(k*PI)*.5;s.position.y=.2+k*.6;s.scale.setScalar(.6+k*.9)})});
 cnChord([67,71,74],1.2,.08);cnGlide([X+1.2,1.6,Z+3.6],[X,1.1,Z-2],.3);await cw(1100);L.forEach(({o,y})=>{o.visible=false;o.position.y=y})},{full:true})}
// le retable de Gandoux s'illumine
async function retableCine(){return cnRun(async()=>{const m=GAND;if(!m)return;const X=m.ox+21,Z=m.oz+5;const G=cnGroup();
 cnPose([X+2.7,1.4,Z+3.9],[X,2.2,Z]);cnChord([62,66,69,74],3,.08);setTimeout(()=>cnChord([64,67,71,76],3,.07),1400);
 const rays=[];for(let i=0;i<9;i++){const r=new THREE.Mesh(new THREE.PlaneGeometry(.18,5),cnMat('#ffe08a',0));r.position.set(X,1.3,Z+.6);r.rotation.z=(i-4)*.2;G.add(r);rays.push(r)}
 const doves=[];for(let i=0;i<10;i++){const s=cnSpr(G,'#ffffff',.22,0);s.userData={x:(rnd()-.5)*1.2,v:.8+rnd(),w:rnd()*6};doves.push(s)}
 await ctw(4200,k=>{rays.forEach((r,i)=>{r.material.opacity=Math.min(1,k*2)*(.35+.25*Math.sin(k*9+i));r.position.y=1.3+2.5*Math.min(1,k*1.4)});
  doves.forEach(s=>{const u=s.userData,t=Math.max(0,k*1.6-.3);s.position.set(X+u.x+Math.sin(t*4+u.w)*.4,1.4+t*u.v*3,Z+.8+t*.8);s.material.opacity=t>0&&t<1?.9:0});
  cnPose([X+2.7-k*1.1,1.4+k*1,Z+3.9-k*.8],[X,2.2+k*.6,Z])})},{full:true})}
{const bn=banner;banner=async function(t,s,ms=2600){try{const T=String(t||'');
  if(T==='Barrière ouverte !'){await gateCine();return bn.call(this,t,s,ms)}
  if(T==='Le retable est complet !'){const p=retableCine();await bn.call(this,t,s,ms);await p;return}
  if(CN_PLACES.test(T)){const f=F();f.cnSeen=f.cnSeen||{};if(!f.cnSeen[T]){f.cnSeen[T]=1;const p=arrivalCine(ms+700);await bn.call(this,t,s,ms);await p;return}}
  if(/^Chapitre \d+ terminé/.test(T)){const p=chapterCine(ms+900);await bn.call(this,t,s,ms);await p;return}
  if(/rejoint ton équipe|est ranimé/.test(T)){const p=monReveal(cnSpecies(T),ms,false);await bn.call(this,t,s,ms);await p;return}
  if(/Œuf/.test(T)){const p=monReveal(null,ms,true);await bn.call(this,t,s,ms);await p;return}
  if(CN_JOY.test(T)){const p=joyCine(ms);await bn.call(this,t,s,ms);await p;return}
 }catch(e){console.error('cinématique',e)}return bn.call(this,t,s,ms)}}

/* ---------- file d'attente : quêtes et objets clés, joués quand le joueur a la main ---------- */
setInterval(()=>{cnKeyScan();if(!CN.q.length)return;
 const it=CN.q.find(x=>x.type==='item');if(it&&!B&&Date.now()-CN.cardT>3600){CN.q.splice(CN.q.indexOf(it),1);CN.cardT=Date.now();kcardShow(it.k);return}
 const qq=CN.q.find(x=>x.type==='quest');if(qq&&cnFree()&&Date.now()-CN.cardT>1200){CN.q.splice(CN.q.indexOf(qq),1);if(cnQKey(qq.done)!==cnQKey(qq.next))runScript(()=>questCine(qq.done,qq.next))}},300);
// le changement de carte remet tout de suite la météo d'intérieur/d'extérieur à jour
{const g0=gotoMap;gotoMap=function(){const r=g0.apply(this,arguments);try{updateEnv()}catch(e){}return r}}
