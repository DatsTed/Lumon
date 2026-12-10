/* ---- v2.6 : présentoir à médailles en velours ----
   Carte de dresseur › Médailles : un coffret en bois s'ouvre sur un velours rouge, huit alvéoles.
   Chaque médaille gagnée y est posée (dessin propre) ; on touche une médaille pour lire son histoire.
   Quand on gagne une médaille (bannière « Médaille X obtenue ! »), le coffret s'ouvre, la médaille tourne
   au centre dans un halo, puis vole se poser dans son alvéole avec un éclat et un tintement. */
const BADGES=[
 {id:'terril',n:'Terril',c:'Charleroc',ch:'Ginette',ty:'Roche',f:'badge1'},
 {id:'diamant',n:'Diamant',c:'Anversaille',ch:'Marieke',ty:'Eau',f:'badge2'},
 {id:'perron',n:'Perron',c:'Liègenoir',ch:'Inspecteur Lambert',ty:'Ténèbres',f:'badge3'},
 {id:'citadelle',n:'Citadelle',c:'Namuroc',ch:'Théo',ty:'Vol',f:'badge4'},
 {id:'sapin',n:'Sapin',c:'Bastognac',ch:'Hélène Noiset',ty:'Plante',f:'badge5'},
 {id:'gravensteen',n:'Gravensteen',c:'Gandoux',ch:'Comtesse Mathilde',ty:'Spectre',f:'badge6'},
 {id:'eolienne',n:'Éolienne',c:'Côte du Nord',ch:'Jef',ty:'Électrik',f:'badge7'},
 {id:'manneken',n:'Manneken',c:'Bruxellia',ch:'Nour',ty:'Feu',f:'badge8'}];
function badgeOwned(b){const f=F();return !!(f[b.f]||(S.badges||[]).includes(b.id))}
// dessins (SVG 64×64) : anneau doré + motif propre à chaque arène
function badgeSVG(id,s=64){const ring=`<defs><linearGradient id="bg_${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#f0b82a"/><stop offset="1" stop-color="#8a5a10"/></linearGradient><radialGradient id="bc_${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>`;
 const P={
  terril:`<circle cx="32" cy="32" r="22" fill="#2a2630"/><path d="M12 44 L32 14 L52 44Z" fill="#1b1b1f" stroke="#ff8a2c" stroke-width="2.5"/><path d="M26 23 L32 14 L38 23Z" fill="#ff8a2c"/><circle cx="32" cy="34" r="3" fill="#ffd24a"/>`,
  diamant:`<circle cx="32" cy="32" r="22" fill="#0d3a66"/><path d="M18 26 L26 16 L38 16 L46 26 L32 50Z" fill="#7fe0ff" stroke="#e8fbff" stroke-width="2"/><path d="M18 26 L46 26 M26 16 L32 26 L38 16 M32 26 L32 50" stroke="#2a9ad8" stroke-width="1.8" fill="none"/><path d="M22 25 L27 18 L30 25Z" fill="#ffffff" opacity=".8"/>`,
  perron:`<circle cx="32" cy="32" r="22" fill="#1a1420"/><rect x="28" y="20" width="8" height="22" fill="#ff3b5c"/><path d="M24 46 h16 l-2 -4 h-12z" fill="#c22a44"/><circle cx="32" cy="16" r="5" fill="#ff3b5c"/><path d="M27 12 q5 -6 10 0" stroke="#ffd0d8" stroke-width="2" fill="none"/><rect x="21" y="46" width="22" height="3" fill="#8a1a2a"/>`,
  citadelle:`<circle cx="32" cy="32" r="22" fill="#5ab4f0"/><path d="M16 44 V30 h4 v-4 h4 v4 h4 v-6 h8 v6 h4 v-4 h4 v4 h4 V44Z" fill="#f4ead8" stroke="#6a5a40" stroke-width="1.6"/><path d="M30 44 v-6 a2 2 0 0 1 4 0 v6" fill="#6a5a40"/><path d="M20 20 q6 -6 12 0 q6 -6 12 0" stroke="#ffffff" stroke-width="3" fill="none"/>`,
  sapin:`<circle cx="32" cy="32" r="22" fill="#1e4a2a"/><path d="M32 12 L44 28 H38 L46 38 H38 L44 46 H20 L26 38 H18 L26 28 H20Z" fill="#3fbf5a" stroke="#cfffd8" stroke-width="1.6"/><rect x="29" y="46" width="6" height="5" fill="#7a5230"/><circle cx="32" cy="11" r="2.5" fill="#ffd24a"/>`,
  gravensteen:`<circle cx="32" cy="32" r="22" fill="#2a1a3a"/><path d="M22 46 V22 h3 v-4 h3 v4 h3 v-4 h2 v4 h3 v-4 h3 v4 h3 V46Z" fill="#6a6478" stroke="#c8b0ff" stroke-width="1.5"/><path d="M28 46 v-7 a4 4 0 0 1 8 0 v7" fill="#1a1024"/><path d="M38 30 q4 -10 9 -2 q1 6 -2 8 l-1 -2 -2 2 -1 -2 -2 2z" fill="#e8e0ff" opacity=".9"/><circle cx="42" cy="28" r="1" fill="#2a1a3a"/>`,
  eolienne:`<circle cx="32" cy="32" r="22" fill="#2a4a6a"/><rect x="30.5" y="30" width="3" height="20" fill="#f4f8ff"/><g transform="translate(32 28)"><path d="M0 0 L-2 -16 L2 -16Z" fill="#ffffff"/><path d="M0 0 L-2 -16 L2 -16Z" fill="#ffffff" transform="rotate(120)"/><path d="M0 0 L-2 -16 L2 -16Z" fill="#ffffff" transform="rotate(240)"/><circle r="2.5" fill="#ffd24a"/></g><path d="M44 36 l-4 7 h4 l-3 7 7 -9 h-4 l3 -5z" fill="#ffd24a" stroke="#7a5a10" stroke-width=".8"/>`,
  manneken:`<circle cx="32" cy="32" r="22" fill="#3a1010"/><path d="M32 12 C40 22 46 28 42 38 C40 46 24 46 22 38 C19 30 26 26 27 20 C29 26 31 26 32 12Z" fill="#ff7a1a" stroke="#ffe08a" stroke-width="1.6"/><path d="M32 26 C36 32 38 36 36 40 C34 44 29 43 28 39 C27 35 31 33 32 26Z" fill="#ffd24a"/><path d="M24 48 h16" stroke="#f6c80f" stroke-width="2.5"/>`};
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${s}" height="${s}">${ring}<circle cx="32" cy="32" r="30" fill="url(#bg_${id})" stroke="#5a3a08" stroke-width="2"/><circle cx="32" cy="32" r="24.5" fill="#5a3a08"/>${P[id]||''}<circle cx="32" cy="32" r="30" fill="url(#bc_${id})"/></svg>`}
{const st=document.createElement('style');st.textContent=`
#bcase{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(8,5,14,.78);font-family:'Fredoka',sans-serif;perspective:900px}
#bcase.show{display:flex}
#bcase .box{position:relative;width:min(92vw,400px);transform-style:preserve-3d}
#bcase .lid{height:64px;border-radius:16px 16px 4px 4px;background:linear-gradient(180deg,#8a5a32,#5a3518);border:3px solid #2a170a;box-shadow:inset 0 3px 0 rgba(255,220,170,.35);transform-origin:50% 100%;transform:rotateX(-112deg);transition:transform .7s cubic-bezier(.3,1.25,.5,1);display:flex;align-items:center;justify-content:center;color:#f6d58a;font-weight:700;letter-spacing:.06em;font-size:15px;text-shadow:0 1px 0 #2a170a}
#bcase.closed .lid{transform:rotateX(0deg)}
#bcase:not(.closed) .lid{color:transparent;text-shadow:none;background:radial-gradient(circle at 50% 30%,#8a1028,#4a0614 80%);box-shadow:inset 0 0 0 6px #5a3518,inset 0 3px 12px rgba(0,0,0,.6)}
#bcase .lid{transition:transform .7s cubic-bezier(.3,1.25,.5,1),color .2s .3s,background .2s .3s}
#bcase .tray{position:relative}
#bcase .ptitle{display:block;margin:-2px auto 8px;width:max-content;font-size:12px;font-weight:700;letter-spacing:.08em;color:#3a2608;background:linear-gradient(180deg,#ffe9a0,#c99a2a);border-radius:5px;padding:2px 12px;box-shadow:0 1px 0 #6a4a10}
#bcase .tray{margin-top:4px;border-radius:6px 6px 16px 16px;border:3px solid #2a170a;background:linear-gradient(180deg,#7a4a26,#4a2a12);padding:10px}
#bcase .velvet{border-radius:10px;padding:14px 10px 10px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px 6px;box-shadow:inset 0 4px 14px rgba(0,0,0,.6);
 background:radial-gradient(circle at 30% 20%,rgba(255,120,150,.18),transparent 55%),repeating-linear-gradient(45deg,rgba(0,0,0,.07) 0 2px,transparent 2px 4px),radial-gradient(circle at 50% 40%,#9a1530,#5a0818 75%)}
#bcase .slot{display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer}
#bcase .hole{width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 50% 60%,#4a0614,#6a0c20);box-shadow:inset 0 4px 8px rgba(0,0,0,.7),0 1px 0 rgba(255,160,180,.25);position:relative;display:flex;align-items:center;justify-content:center}
#bcase .hole .ghost{opacity:.13;filter:grayscale(1) brightness(.4)}
#bcase .hole .med{filter:drop-shadow(0 3px 2px rgba(0,0,0,.55));transition:transform .2s}
#bcase .slot:active .med{transform:scale(1.12) rotate(-6deg)}
#bcase .hole .med::after{content:''}
#bcase .plate{font-size:10.5px;font-weight:700;color:#3a2608;background:linear-gradient(180deg,#ffe9a0,#c99a2a);border-radius:4px;padding:1px 6px;box-shadow:0 1px 0 #6a4a10;white-space:nowrap;max-width:88px;overflow:hidden;text-overflow:ellipsis}
#bcase .plate.no{background:linear-gradient(180deg,#6a4a3a,#4a3022);color:#c8a890;box-shadow:none}
#bcase .info{margin-top:10px;min-height:44px;color:#f6e8c8;font-size:14px;text-align:center;line-height:1.3}
#bcase .info b{color:#ffd84a}
#bcase .ok{display:block;margin:10px auto 0;font:700 16px 'Fredoka',sans-serif;padding:9px 26px;border-radius:14px;border:2px solid #3ef0ff;background:#120e1c;color:#3ef0ff;box-shadow:0 0 10px rgba(62,240,255,.35);cursor:pointer}
#bcase .fly{position:fixed;z-index:61;left:50%;top:42%;width:150px;height:150px;margin:-75px 0 0 -75px;pointer-events:none;transition:transform .75s cubic-bezier(.5,0,.3,1),left .75s cubic-bezier(.5,0,.3,1),top .75s cubic-bezier(.5,0,.3,1),width .75s,height .75s,margin .75s}
#bcase .fly svg{width:100%;height:100%;animation:bspin 1.1s linear infinite;filter:drop-shadow(0 0 18px rgba(255,216,74,.9))}
#bcase .fly.land svg{animation:none}
@keyframes bspin{0%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}
#bcase .rays{position:fixed;left:50%;top:42%;width:520px;height:520px;margin:-260px 0 0 -260px;pointer-events:none;z-index:60;border-radius:50%;
 background:repeating-conic-gradient(rgba(255,216,74,.32) 0 10deg,transparent 10deg 22deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 68%);mask:radial-gradient(circle,#000 20%,transparent 68%);animation:brot 6s linear infinite;transition:opacity .5s}
@keyframes brot{to{transform:rotate(360deg)}}
#bcase .new .hole{animation:bpop .5s ease-out}
@keyframes bpop{0%{transform:scale(1)}40%{transform:scale(1.25)}100%{transform:scale(1)}}
#bcase .shine{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:none}
#bcase .shine::before{content:'';position:absolute;top:-20%;left:-60%;width:40%;height:140%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.85),transparent);transform:rotate(20deg);animation:bshine 1.2s ease-out .1s 2}
@keyframes bshine{to{left:130%}}
#bcase .spark{position:fixed;width:8px;height:8px;border-radius:50%;background:#fff6b0;box-shadow:0 0 8px #ffd84a;pointer-events:none;z-index:62;transition:transform .8s ease-out,opacity .8s}
#bcase .ttl{position:fixed;left:0;right:0;top:12%;text-align:center;color:#ffd84a;font-weight:700;font-size:24px;text-shadow:0 2px 0 #3a2608,0 0 16px rgba(255,216,74,.6);pointer-events:none;z-index:62;transition:opacity .4s}
#bcase .ttl small{display:block;color:#f6e8c8;font-size:14px;font-weight:500;text-shadow:none}
`;document.head.appendChild(st)}
function bcaseEl(){let el=$('bcase');if(el)return el;el=document.createElement('div');el.id='bcase';
 el.addEventListener('pointerdown',e=>e.stopPropagation());document.body.appendChild(el);return el}
function bcaseRender(el,newId){const n=BADGES.filter(badgeOwned).length;
 el.innerHTML=`<div class="box"><div class="lid">LUMONS · ARDENVAL</div><div class="tray"><span class="ptitle">PRÉSENTOIR À MÉDAILLES · ${n}/8</span><div class="velvet">${BADGES.map(b=>{const own=badgeOwned(b)&&b.id!==newId;
  return`<div class="slot" data-id="${b.id}"><div class="hole">${own?`<span class="med">${badgeSVG(b.id,58)}</span>`:`<span class="ghost">${badgeSVG(b.id,52)}</span>`}</div><span class="plate${own?'':' no'}">${own?b.n:'?'}</span></div>`}).join('')}</div>
  <div class="info">${n?'Touche une médaille pour lire son histoire.':"Pas encore de médaille. La première arène t'attend à Charleroc !"}</div><button class="ok">Fermer</button></div></div>`;
 el.querySelectorAll('.slot').forEach(s=>s.onclick=e=>{e.stopPropagation();const b=BADGES.find(x=>x.id===s.dataset.id);const own=badgeOwned(b);
  el.querySelector('.info').innerHTML=own?`<b>Médaille ${b.n}</b><br>Arène de ${b.c} · ${b.ch} (type ${b.ty})`:`Une alvéole vide… <b>${BADGES.indexOf(b)+1}ᵉ arène</b>. Continue l'aventure !`;if(own){sfx(1318,.05,'triangle',.08);sfx(1760,.08,'triangle',.06)}})}
// ouvrir le présentoir (consultation)
function badgeCase(){return new Promise(res=>{const el=bcaseEl();bcaseRender(el);el.classList.add('show','closed');requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove('closed')));sfx(330,.08,'triangle',.08);
 el.querySelector('.ok').onclick=e=>{e.stopPropagation();el.classList.add('closed');setTimeout(()=>{el.classList.remove('show');el.innerHTML='';res()},260)}})}
// animation de déblocage
function badgeUnlock(id,sub){return new Promise(res=>{let done=false;const end=()=>{if(done)return;done=true;el.classList.add('closed');setTimeout(()=>{el.classList.remove('show');el.innerHTML='';res()},300)};
 const el=bcaseEl(),b=BADGES.find(x=>x.id===id);if(!b){res();return}
 try{bcaseRender(el,id);el.classList.add('show','closed');const ok=el.querySelector('.ok');ok.style.visibility='hidden';
  const ttl=document.createElement('div');ttl.className='ttl';ttl.innerHTML=`Médaille ${b.n} obtenue !<small>${sub||''}</small>`;el.appendChild(ttl);
  const rays=document.createElement('div');rays.className='rays';el.appendChild(rays);const fly=document.createElement('div');fly.className='fly';fly.innerHTML=badgeSVG(id,150);el.appendChild(fly);
  try{if(AC&&musG){const t0=AC.currentTime+.05;[[72,0],[76,.12],[79,.24],[84,.36]].forEach(([n,dt])=>tone(mf(n),t0+dt,.3,'square',.22,musG))}}catch(e){}
  setTimeout(()=>{el.classList.remove('closed');sfx(392,.1,'triangle',.08)},700);
  setTimeout(()=>{const slot=el.querySelector(`.slot[data-id="${id}"] .hole`);if(!slot){end();return}const r=slot.getBoundingClientRect();rays.style.opacity=0;
   fly.style.left=(r.left+r.width/2)+'px';fly.style.top=(r.top+r.height/2)+'px';fly.style.width=fly.style.height='58px';fly.style.margin='-29px 0 0 -29px';fly.classList.add('land');
   setTimeout(()=>{fly.remove();slot.innerHTML=`<span class="med">${badgeSVG(id,58)}</span><span class="shine"></span>`;const sl=slot.parentNode;sl.classList.add('new');const pl=sl.querySelector('.plate');pl.textContent=b.n;pl.classList.remove('no');
    sfx(1568,.06,'triangle',.12);setTimeout(()=>sfx(2093,.12,'triangle',.1),70);
    for(let i=0;i<14;i++){const s=document.createElement('div');s.className='spark';s.style.left=(r.left+r.width/2)+'px';s.style.top=(r.top+r.height/2)+'px';el.appendChild(s);const a=i/14*6.283,d=40+Math.random()*40;requestAnimationFrame(()=>{s.style.transform=`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.3)`;s.style.opacity=0});setTimeout(()=>s.remove(),900)}
    el.querySelector('.info').innerHTML=`<b>Médaille ${b.n}</b><br>Arène de ${b.c} · ${b.ch} (type ${b.ty})`;ok.style.visibility='visible';ok.textContent='Super !';ok.onclick=e=>{e.stopPropagation();end()};
    setTimeout(()=>{ttl.style.opacity=0},2200);setTimeout(end,9000)},780)},2300)}catch(e){console.error('médaille',e);end()}})}
// la bannière « Médaille X obtenue ! » ouvre le présentoir à la place
{const bn=banner;banner=async function(t,s,ms){const mm=/^Médaille (.+) obtenue/.exec(t||'');if(mm){const b=BADGES.find(x=>x.n===mm[1]);if(b){try{await badgeUnlock(b.id,s);return}catch(e){console.error(e)}}}return bn.call(this,t,s,ms)}}
// carte de dresseur : ligne des médailles avec les mini-médailles, et un toucher ouvre le présentoir
{const pl=pickList;pickList=async function(t,items,c){if(t!=='Carte de dresseur'||!Array.isArray(items)||items.length<4)return pl.call(this,t,items,c);
 for(;;){const own=BADGES.filter(badgeOwned);items[3]={html:`${ico('badge')}<span class="grow">Médailles : <b>${own.length}/8</b><br><span class="bmini">${own.map(b=>badgeSVG(b.id,22)).join('')||'<small>aucune pour l\'instant</small>'}</span><br><small>Touche pour ouvrir le présentoir</small></span>`};
  const r=await pl.call(this,t,items,c);if(r!==3)return r;await badgeCase()}}}
