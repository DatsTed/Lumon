/* ---- v4.6 : mini-jeu de danse (QTE en rythme) ----
   Quatre couloirs de pas (Saut, Tourne, Pose, Bras) qui tombent vers la ligne de frappe, une batterie techno générée,
   et des « POSE ! » : un grand cercle à toucher avant que l'anneau se referme. Le haut de l'écran reste transparent :
   on voit la scène 3D du théâtre, où le Lumon vedette danse sur chaque temps (rappels onBeat / onHit).
   danseJeu(o) → Promise<{score,max,pct,parfaits,biens,rates,combo,note}>. Bot pour les tests : window.__danseBot=true. */
const DANSE_PAS=[['Saut','⤒','#ff4f7b'],['Tourne','⟳','#4fc3ff'],['Pose','✦','#ffd84a'],['Bras','✋','#7cff6b']];
const DANSE_GAMME=[0,3,5,7,10,12,15,17];
function danseNotes(o){const R=o.rnd||rnd,beat=60000/o.bpm,N=[];let lane=0;
 for(let b=4;b<o.temps+4;b++){const fort=b%4===0,dens=o.densite||.6;
  if(R()<dens||fort){lane=(lane+1+Math.floor(R()*3))%4;N.push({t:b*beat,l:lane})}
  if(o.croches&&R()<o.croches*dens)N.push({t:(b+.5)*beat,l:(lane+2)%4})
  if(o.accords&&fort&&R()<o.accords)N.push({t:b*beat,l:(lane+1+Math.floor(R()*3))%4})}
 const Q=[];const nq=o.qte||0;for(let i=0;i<nq;i++){const b=Math.round(4+(i+1)*o.temps/(nq+1));Q.push({t:b*beat,dur:Math.max(450,beat*1.6),x:.25+R()*.5,y:.2+R()*.18})}
 // pas de note sur un « POSE ! »
 return{N:N.filter(n=>!Q.some(q=>n.t>=q.t-beat*.6&&n.t<=q.t+q.dur)),Q,fin:(o.temps+6)*beat,beat}}
function danseJeu(o){o=Object.assign({titre:'La danse',bpm:120,temps:32,densite:.55,croches:0,accords:0,qte:2,chute:1500,sous:''},o||{});
 return new Promise(res=>{let O=$('danseOv');if(!O){O=document.createElement('div');O.id='danseOv';document.body.appendChild(O)}
  const P=danseNotes(o),N=P.N,Q=P.Q,beat=P.beat;let score=0,combo=0,best=0,par=0,bien=0,rat=0,fini=false,lastB=-1;
  const maxS=N.length*100+Q.length*300;
  O.innerHTML=`<div class="dzTop"><div class="dzT">${o.titre}</div><div class="dzSc"><b id="dzS">0</b><small id="dzC"></small></div><div class="dzSous">${o.sous}</div></div>
   <div class="dzQ" id="dzQ"></div><div class="dzMsg" id="dzM"></div>
   <div class="dzPiste"><div class="dzLanes">${DANSE_PAS.map((p,i)=>`<div class="dzL" style="--c:${p[2]}"><i class="dzHit"></i></div>`).join('')}</div><div class="dzNotes" id="dzN"></div></div>
   <div class="dzBtns">${DANSE_PAS.map((p,i)=>`<button class="dzB" data-l="${i}" style="--c:${p[2]}"><b>${p[1]}</b><small>${p[0]}</small></button>`).join('')}</div>`;
  O.classList.add('on');document.body.classList.add('danseOn');
  const NL=$('dzN'),els=N.map(n=>{const e=document.createElement('i');e.className='dzNote';e.style.left=(n.l*25+12.5)+'%';e.style.setProperty('--c',DANSE_PAS[n.l][2]);e.textContent=DANSE_PAS[n.l][1];NL.appendChild(e);n.e=e;return e});
  const t0=performance.now()+600,now=()=>performance.now()-t0;
  const msg=(t,c)=>{const m=$('dzM');m.textContent=t;m.style.color=c;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')};
  const maj=()=>{$('dzS').textContent=score;$('dzC').textContent=combo>2?`combo ×${combo}`:''};
  const ton=(l,q)=>{const f=220*Math.pow(2,DANSE_GAMME[(l*2+(q===2?1:0))%8]/12);sfx(f,.12,'square',.05);sfx(f*2,.08,'triangle',.04)};
  const frappe=(l)=>{if(fini)return;const t=now();let n=null,d=1e9;for(const x of N){if(x.done||x.l!==l)continue;const e=Math.abs(x.t-t);if(e<d){d=e;n=x}}
   const b=O.querySelector(`.dzB[data-l="${l}"]`);if(b){b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap')}
   if(!n||d>160){return}n.done=1;n.e.classList.add('ok');
   if(d<=70){par++;combo++;score+=100+Math.min(50,combo*2);msg('PARFAIT !','#ffd84a');ton(l,2)}else{bien++;combo++;score+=60;msg('Bien','#7cff6b');ton(l,1)}
   best=Math.max(best,combo);maj();o.onHit&&o.onHit(l,d<=70?2:1)};
  O.querySelectorAll('.dzB').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();frappe(+b.dataset.l)}));
  const touches={ArrowLeft:0,ArrowUp:1,ArrowDown:2,ArrowRight:3,KeyD:0,KeyF:1,KeyJ:2,KeyK:3};
  const kd=e=>{if(e.code in touches){e.preventDefault();frappe(touches[e.code])}};window.addEventListener('keydown',kd);
  // le « POSE ! »
  const QE=$('dzQ');let qa=null;
  QE.onpointerdown=e=>{e.preventDefault();if(!qa||qa.done)return;const t=now(),r=(t-qa.t)/qa.dur;qa.done=1;QE.classList.remove('on');
   if(r<=1){const pts=r<.5?300:200;score+=pts;combo++;best=Math.max(best,combo);msg(r<.5?'POSE PARFAITE !':'Belle pose !','#ff7bd5');sfx(1046,.2,'triangle',.07);sfx(1568,.3,'triangle',.05);o.onHit&&o.onHit(-1,2)}maj()};
  const boucle=()=>{if(fini)return;const t=now();
   // batterie techno
   const b=Math.floor(t/beat);if(b>lastB&&t>=0){lastB=b;sfx(55,.16,'sine',.22);sfx(110,.05,'square',.05);if(b%2)sfx(180,.05,'sawtooth',.03);
    setTimeout(()=>{if(!fini)sfx(6000+rnd()*2000,.025,'square',.018)},beat/2);if(b%4===0)sfx(b%8?82.4:123.5,.3,'sawtooth',.035);o.onBeat&&o.onBeat(b)}
   for(const n of N){if(n.done&&!n.e.classList.contains('ok'))continue;const dt=n.t-t,y=1-dt/o.chute;
    if(n.e.classList.contains('ok')){if(!n.gone){n.gone=1;setTimeout(()=>n.e.remove(),220)}continue}
    if(window.__danseBot&&dt<=0&&!n.done){frappe(n.l);continue}
    if(dt<-160&&!n.done){n.done=1;rat++;combo=0;n.e.classList.add('rate');msg('Raté','#ff6b6b');maj();setTimeout(()=>n.e.remove(),300);continue}
    n.e.style.top=(Math.max(-.1,Math.min(1.1,y))*100)+'%';n.e.style.opacity=y<-.05?0:1}
   for(const q of Q){if(q.done)continue;if(t>=q.t&&t<q.t+q.dur){if(qa!==q){qa=q;QE.style.left=(q.x*100)+'%';QE.style.top=(q.y*100)+'%';QE.innerHTML='<b>POSE !</b><i></i>';QE.classList.add('on');sfx(880,.08,'square',.05)}
      QE.querySelector('i').style.transform=`scale(${1.9-1.3*(t-q.t)/q.dur})`;if(window.__danseBot&&t>=q.t+q.dur*.3)QE.onpointerdown(new Event('pointerdown'))}
    else if(t>=q.t+q.dur){q.done=1;rat++;combo=0;QE.classList.remove('on');msg('Pose ratée…','#ff6b6b');maj()}}
   if(t>=P.fin){fin();return}requestAnimationFrame(boucle)};
  const fin=()=>{fini=true;window.removeEventListener('keydown',kd);const pct=maxS?score/maxS:0,note=pct>=.9?'S':pct>=.75?'A':pct>=.55?'B':pct>=.35?'C':'D';
   O.innerHTML=`<div class="dzFin"><div class="dzT">${o.titre}</div><div class="dzNote dzBig">${note}</div><div class="dzRes"><span>Score <b>${score}</b></span><span>Parfaits <b>${par}</b></span><span>Biens <b>${bien}</b></span><span>Ratés <b>${rat}</b></span><span>Meilleur combo <b>${best}</b></span></div><button class="btn" id="dzOk">Saluer le public</button></div>`;
   for(const[i,f]of[523,659,784,1046].entries())setTimeout(()=>sfx(f,.2,'triangle',.07),i*110);
   const ok=()=>{O.classList.remove('on');document.body.classList.remove('danseOn');O.innerHTML='';res({score,max:maxS,pct,parfaits:par,biens:bien,rates:rat,combo:best,note})};
   $('dzOk').onclick=()=>{blip();ok()};if(window.__danseBot)setTimeout(ok,300)};
  requestAnimationFrame(boucle)})}
{const st=document.createElement('style');st.textContent=`
#danseOv{position:fixed;inset:0;z-index:70;display:none;pointer-events:auto;font-family:'Fredoka',sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none}
#danseOv.on{display:block}body.danseOn #joy,body.danseOn #hud,body.danseOn #mmap{visibility:hidden}
#danseOv .dzTop{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 8px);text-align:center;text-shadow:0 2px 6px #000}
#danseOv .dzT{font-size:20px;font-weight:700;color:#ffd84a;letter-spacing:.04em}#danseOv .dzSous{font-size:12px;color:#ffe9c0;opacity:.9}
#danseOv .dzSc b{font-size:30px}#danseOv .dzSc small{display:block;font-size:13px;color:#ff7bd5;height:16px}
#danseOv .dzMsg{position:absolute;left:0;right:0;top:40%;text-align:center;font-size:26px;font-weight:700;text-shadow:0 2px 8px #000;opacity:0}
#danseOv .dzMsg.pop{animation:dzPop .5s ease-out}@keyframes dzPop{0%{opacity:1;transform:scale(1.4)}100%{opacity:0;transform:scale(1) translateY(-14px)}}
#danseOv .dzPiste{position:absolute;left:4%;right:4%;top:46%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);background:linear-gradient(180deg,rgba(10,0,30,0),rgba(10,0,30,.72) 30%);border-radius:14px 14px 0 0;overflow:hidden}
#danseOv .dzLanes{position:absolute;inset:0;display:flex}#danseOv .dzL{flex:1;position:relative;border-left:1px solid rgba(255,255,255,.08);background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--c) 12%,transparent))}
#danseOv .dzHit{position:absolute;left:12%;right:12%;bottom:6%;height:10px;border-radius:6px;background:var(--c);box-shadow:0 0 14px var(--c);opacity:.85}
#danseOv .dzNotes{position:absolute;left:0;right:0;top:0;bottom:6%}
#danseOv .dzNote{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--c) 60%);box-shadow:0 0 12px var(--c);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:22px;color:#1a0a2a;font-weight:700}
#danseOv .dzNote.ok{transform:scale(1.7);opacity:0!important;transition:.2s}#danseOv .dzNote.rate{filter:grayscale(1);opacity:.25!important;transition:.25s}
#danseOv .dzBtns{position:absolute;left:4%;right:4%;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);height:80px;display:flex;gap:6px}
#danseOv .dzB{flex:1;border:3px solid var(--c);border-radius:16px;background:rgba(20,6,40,.85);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 12px color-mix(in srgb,var(--c) 50%,transparent)}
#danseOv .dzB b{font-size:26px;color:var(--c)}#danseOv .dzB small{font-size:11px}#danseOv .dzB.tap{animation:dzTap .18s}@keyframes dzTap{50%{transform:scale(.9);background:var(--c)}}
#danseOv .dzQ{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;display:none;border-radius:50%;background:radial-gradient(circle,#ff7bd5,#a0207a);box-shadow:0 0 30px #ff7bd5;align-items:center;justify-content:center}
#danseOv .dzQ.on{display:flex}#danseOv .dzQ b{font-size:20px;text-shadow:0 2px 4px #000}#danseOv .dzQ i{position:absolute;inset:-4px;border:4px solid #fff;border-radius:50%;pointer-events:none}
#danseOv .dzFin{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,340px);text-align:center;background:linear-gradient(180deg,#3a0a4a,#14062a);border:3px solid #ffd84a;border-radius:22px;padding:18px;box-shadow:0 0 40px rgba(255,123,213,.5)}
#danseOv .dzBig{position:static;margin:8px auto;width:96px;height:96px;font-size:56px;--c:#ffd84a}
#danseOv .dzRes{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-size:14px;margin:8px 0 12px}#danseOv .dzRes b{color:#ffd84a}`;document.head.appendChild(st)}
