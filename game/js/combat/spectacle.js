/* ---- v2.8 : du spectacle en combat ----
   - K.O. final : quand le dernier Lumon d'un dresseur tombe, ralenti, caméra serrée, flash, tampon « K.O. ! » et onde de choc.
   - Victoire : ton Lumon saute de joie sous les confettis, la caméra tourne autour de lui (combats de dresseurs).
   - Niveau gagné en combat : anneaux dorés, « N.+1 » et petite fanfare sur ton Lumon.
   Tout suit la vitesse du combat (×1/×2/×3) et l'option « animations ». */
{const st=document.createElement('style');st.textContent=`#koOv{position:fixed;inset:0;z-index:39;pointer-events:none;display:none;align-items:center;justify-content:center}
#koOv b{font:900 clamp(64px,22vw,120px) Fredoka,sans-serif;color:#ffd84a;-webkit-text-stroke:4px #1d1626;text-shadow:0 0 18px #ff3b5c,0 8px 0 #d8232a,0 14px 24px rgba(0,0,0,.6);transform:rotate(-10deg);animation:koIn 1.3s cubic-bezier(.2,1.8,.4,1) forwards}
@keyframes koIn{0%{opacity:0;transform:scale(4) rotate(-25deg)}18%{opacity:1;transform:scale(.9) rotate(-8deg)}26%{transform:scale(1.06) rotate(-11deg)}80%{opacity:1;transform:scale(1) rotate(-10deg)}100%{opacity:0;transform:scale(1.15) rotate(-10deg)}}`;document.head.appendChild(st);
 const o=document.createElement('div');o.id='koOv';o.innerHTML='<b>K.O. !</b>';document.body.appendChild(o)}
const SPEC={vit:()=>Math.max(1,typeof VIT==='function'?VIT():1)};
async function koFinal(r){if(!r||!OPT.anim)return;const P=r.base.clone(),v=SPEC.vit();
 try{const Q=B.pm?B.pm.base:ARENA.p1,d=new V(Q.x-P.x,0,Q.z-P.z).normalize(),h=Math.max(.8,new THREE.Box3().setFromObject(r.g).getSize(new V()).y),R=2.2+h*1.5,C=new V(P.x-d.z*R+d.x*R*.4,.5+h*.7,P.z+d.x*R+d.z*R*.4);await camGo(C,P.clone().setY(h*.45),Math.round(380/v),0)}catch(e){}
 flashScr('#ffffff',300,.75);sfx(70,.7,'sine',.3);sfx(1568,.25,'triangle',.07);camShake(500,.3);
 const o=$('koOv'),b=o.querySelector('b');o.style.display='flex';b.style.animation='none';void b.offsetWidth;b.style.animation='';setTimeout(()=>{o.style.display='none'},1300/v);
 const fx=new THREE.Group();ARENA.group.add(fx);const w=tp(fx,TOR,'#ffd84a',P.x,.2,P.z,.4,.4,.4,{r:[PI/2,0,0],ol:false,m:new THREE.MeshBasicMaterial({color:'#ffd84a',transparent:true})});
 try{burstAt(P.clone().setY(.8),'star',22,2,.6,900)}catch(e){}
 await tween(Math.round(900/v),k=>{w.scale.setScalar(.4+k*5);w.material.opacity=1-k;r.g.rotation.z=-ease(k)*.5;r.g.position.y=r.base.y+Math.sin(k*PI)*.25});
 ARENA.group.remove(fx);r.g.rotation.z=0}
async function victoryPose(r){if(!r||!OPT.anim||!r.g.visible)return;const P=r.base.clone(),v=SPEC.vit();const fx=new THREE.Group();ARENA.group.add(fx);
 const cols=['#ffd84a','#ff3b5c','#3ef0ff','#7dff5a','#b58cff','#ffffff'],cf=[];
 for(let i=0;i<40;i++){const c=tp(fx,BOXG,cols[i%cols.length],P.x,3.2,P.z,.07,.07,.012,{ol:false,emi:cols[i%cols.length]});c.v=new V((Math.random()-.5)*3,Math.random()*1.5,(Math.random()-.5)*3);c.p0=new V(P.x+(Math.random()-.5)*2,3+Math.random(),P.z+(Math.random()-.5)*2);c.position.copy(c.p0);cf.push(c)}
 for(const n of[523,659,784,1046])sfx(n,.12,'triangle',.07);
 const h=Math.max(.8,new THREE.Box3().setFromObject(r.g).getSize(new V()).y),R=2+h*1.4,a0=Math.atan2((B.camP||camera.position).x-P.x,(B.camP||camera.position).z-P.z),T=Math.round(2000/v);
 await tween(T,k=>{const a=a0+(k-.5)*1.4;camera.position.set(P.x+Math.sin(a)*R,.6+h*.6+k*.4,P.z+Math.cos(a)*R);camera.lookAt(P.x,h*.45,P.z);
  const j=(k*3)%1;r.g.position.y=r.base.y+Math.sin(j*PI)*.45;r.g.rotation.y+=.03;
  cf.forEach((c,i)=>{c.position.set(c.p0.x+c.v.x*k,c.p0.y-k*3.4+Math.sin(k*12+i)*.1,c.p0.z+c.v.z*k);c.rotation.set(k*9+i,k*7,i)})});
 r.g.position.y=r.base.y;ARENA.group.remove(fx);try{await camHome(Math.round(300/v))}catch(e){}}
{const ff=faintFx;faintFx=async function(r){const x=await ff.apply(this,arguments);try{if(B&&B.koDone===1&&r===B.fm){B.koDone=2;await camHome(Math.round(350/SPEC.vit()))}}catch(e){}return x}}
// ---- branchements
{const ah=afterHit;afterHit=async function(){let fin=false,trainerWin=false;try{fin=B&&!B.duoOn&&B.tr&&foeM()&&foeM().hp<=0&&B.fi>=B.foes.length-1&&!B.koDone&&B.me&&B.me.hp>0;if(fin){B.koDone=1;await koFinal(B.fm)}}catch(e){console.error('K.O.',e)}
  const r=await ah.apply(this,arguments);
  try{if(fin&&r&&r.res==='win'&&B&&B.pm)await victoryPose(B.pm)}catch(e){console.error('victoire',e)}return r}}
{const gx=gainXP;gainXP=async function(f){const me=B&&B.me,lv0=me?me.lv:0;const r=await gx.apply(this,arguments);
  try{if(me&&B&&B.pm&&me.lv>lv0&&OPT.anim&&B.pm.g.visible){const P=B.pm.base.clone();const fx=new THREE.Group();ARENA.group.add(fx);const rs=[];for(let k=0;k<3;k++)rs.push(tp(fx,TOR,'#ffd84a',P.x,.2,P.z,.6,.6,.6,{r:[PI/2,0,0],ol:false,m:new THREE.MeshBasicMaterial({color:'#ffd84a',transparent:true})}));
   try{hitNum(B.pm,'N.'+me.lv+' !','#ffd84a')}catch(e){}for(const n of[659,784,988,1318])sfx(n,.1,'triangle',.06);
   await tween(Math.round(800/SPEC.vit()),k=>{rs.forEach((g,i)=>{const q=Math.min(1,Math.max(0,k*1.4-i*.2));g.position.y=.2+q*1.6;g.scale.setScalar(.6*(1-q*.5));g.material.opacity=1-q})});ARENA.group.remove(fx)}}catch(e){}return r}}
