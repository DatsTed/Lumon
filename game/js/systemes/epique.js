/* ===== v3.0 : L'Éclat ultime — le jeu en grand =====
   1. Écran titre : le monde en 3D derrière (survol d'Ixellette à la caméra de cinéma), logo animé qui brille, éclats qui montent.
   2. Écran « VS » avant les grands duels (arènes, rival, boss, Conseil des Quatre, Champion) : ton dresseur et l'adversaire en 3D,
      face à face, éclair, « VS » qui claque. Un toucher pour passer.
   3. Gros coups : « SUPER EFFICACE ! » et « COUP CRITIQUE ! » en grand, zoom de caméra et secousse.
   4. Tension : quand ton Lumon passe sous 25 % de PV, bord de l'écran rouge qui pulse et battements de cœur.
   Tout suit l'option « animations » et la vitesse des combats. */
const EPIC={vsSeen:{},hb:null};
// ---------- styles ----------
{const st=document.createElement('style');st.textContent=`
#title.ep{background:linear-gradient(180deg,rgba(8,5,18,.5) 0%,rgba(8,5,18,0) 28%,rgba(8,5,18,0) 50%,rgba(8,5,18,.8) 100%)!important;justify-content:flex-end;overflow:hidden}
#title.ep .box{background:rgba(16,12,28,.62)!important;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1.5px solid rgba(255,216,74,.35);box-shadow:0 0 30px rgba(62,240,255,.15);margin:0 16px calc(28px + env(safe-area-inset-bottom));position:relative;z-index:2}
#title.ep h1{font-size:clamp(54px,17vw,84px);letter-spacing:.02em;color:#ffd24a!important;text-shadow:none!important;filter:drop-shadow(0 5px 0 #6a1a10) drop-shadow(0 0 16px rgba(255,180,48,.5))}
#title.ep h1 span{display:inline-block;background:linear-gradient(100deg,#ffb030 0%,#ffe9a0 30%,#fff 40%,#ffe9a0 50%,#ffb030 72%,#ff7a2a 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none!important;
 animation:epDrop .9s cubic-bezier(.2,1.6,.4,1) both,epShine 4.5s ease-in-out infinite}
#title.ep h2{letter-spacing:.12em;text-transform:uppercase;font-size:14px;font-weight:600;color:#ffe9a0;margin:12px 0 6px}
#title.ep .flag{height:4px;width:120px;margin:0 auto 18px;border-radius:2px;background:linear-gradient(90deg,#1b1b1f 33%,#f6c80f 33% 66%,#d8232a 66%)}
#title.ep .btn{transition:transform .15s}#title.ep #bNew{box-shadow:0 0 18px rgba(255,216,74,.55);animation:epBtn 1.8s ease-in-out infinite}
@keyframes epShine{0%,100%{background-position:100% 0}50%{background-position:0 0}}
@keyframes epDrop{0%{opacity:0;transform:translateY(-60px) scale(1.6) rotate(-12deg)}100%{opacity:1;transform:none}}
@keyframes epBtn{50%{transform:scale(1.05)}}
.epShard{position:absolute;bottom:-30px;width:10px;height:16px;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:linear-gradient(#fff,var(--c));opacity:.85;filter:drop-shadow(0 0 6px var(--c));animation:epRise linear infinite;z-index:1;pointer-events:none}
@keyframes epRise{0%{transform:translateY(0) rotate(0);opacity:0}10%{opacity:.9}100%{transform:translateY(-110vh) rotate(540deg);opacity:0}}
#vsOv{position:fixed;inset:0;z-index:45;display:none;overflow:hidden;background:#0a0612;cursor:pointer}
#vsOv .vh{position:absolute;left:0;right:0;height:52%;display:flex;align-items:center;gap:10px;padding:0 6vw}
#vsOv .vT{top:0;background:linear-gradient(115deg,#d8232a,#7a0c22 70%);clip-path:polygon(0 0,100% 0,100% 78%,0 100%);justify-content:flex-end;animation:vsInR .5s cubic-bezier(.2,1.2,.4,1) both}
#vsOv .vB{bottom:0;background:linear-gradient(115deg,#0d4a6a,#3ef0ff 140%);clip-path:polygon(0 22%,100% 0,100% 100%,0 100%);animation:vsInL .5s cubic-bezier(.2,1.2,.4,1) both}
#vsOv img{height:40vh;max-height:300px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6))}
#vsOv .vT img{order:2}#vsOv .nm{font:900 clamp(20px,6.5vw,34px) Fredoka,sans-serif;color:#fff;text-shadow:0 3px 0 #1d1626,0 0 12px rgba(0,0,0,.5);line-height:1.05;max-width:52vw}
#vsOv .nm small{display:block;font-size:.45em;letter-spacing:.14em;text-transform:uppercase;color:#ffe9a0;font-weight:700;margin-top:4px}
#vsOv .vT .nm{text-align:right}
#vsOv .vx{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:900 clamp(70px,24vw,130px) Fredoka,sans-serif;color:#ffd84a;-webkit-text-stroke:5px #1d1626;text-shadow:0 0 30px #ffb030,0 8px 0 #8a2a1a;animation:vsX .9s .35s cubic-bezier(.2,1.8,.4,1) both;z-index:3;font-style:italic}
#vsOv .bolt{position:absolute;left:-10%;right:-10%;top:50%;height:10px;transform:translateY(-50%) rotate(-11deg);background:linear-gradient(90deg,transparent,#fff,#ffd84a,#fff,transparent);box-shadow:0 0 30px #ffd84a,0 0 60px #fff;animation:vsBolt .5s .3s ease-out both;z-index:2}
#vsOv .fl{position:absolute;inset:0;background:#fff;animation:vsFl .5s .38s ease-out both;z-index:4;pointer-events:none}
#vsOv .sk{position:absolute;bottom:14px;right:14px;font:600 12px Fredoka,sans-serif;color:#fff;opacity:.6;z-index:5}
@keyframes vsInR{from{transform:translateX(110%)}}@keyframes vsInL{from{transform:translateX(-110%)}}
@keyframes vsX{0%{opacity:0;transform:translate(-50%,-50%) scale(4) rotate(-20deg)}100%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-6deg)}}
@keyframes vsBolt{0%{transform:translateY(-50%) rotate(-11deg) scaleX(0)}100%{transform:translateY(-50%) rotate(-11deg) scaleX(1)}}
@keyframes vsFl{0%{opacity:0}20%{opacity:.9}100%{opacity:0}}
#epHit{position:fixed;left:0;right:0;top:30%;z-index:24;pointer-events:none;text-align:center;display:none}
#epHit b{display:inline-block;font:900 clamp(30px,10vw,52px) Fredoka,sans-serif;color:var(--c);-webkit-text-stroke:3px #1d1626;text-shadow:0 0 18px var(--c),0 5px 0 #1d1626;font-style:italic;animation:epHitIn .9s cubic-bezier(.2,1.6,.4,1) both}
@keyframes epHitIn{0%{opacity:0;transform:scale(2.6) skewX(-12deg)}18%{opacity:1;transform:scale(.95) skewX(-8deg)}30%{transform:scale(1.04) skewX(-8deg)}80%{opacity:1;transform:scale(1) skewX(-8deg)}100%{opacity:0;transform:scale(1.1) translateY(-14px) skewX(-8deg)}}
#lowOv{position:fixed;inset:0;z-index:21;pointer-events:none;opacity:0;transition:opacity .4s;box-shadow:inset 0 0 90px 30px rgba(216,35,42,.75)}
#lowOv.on{opacity:1;animation:lowP .9s ease-in-out infinite}@keyframes lowP{50%{box-shadow:inset 0 0 60px 14px rgba(216,35,42,.45)}}
`;document.head.appendChild(st)}
{const v=document.createElement('div');v.id='vsOv';v.innerHTML='<div class="vh vT"></div><div class="vh vB"></div><div class="bolt"></div><div class="vx">VS</div><div class="fl"></div><div class="sk">Toucher pour passer ›</div>';document.body.appendChild(v);
 const h=document.createElement('div');h.id='epHit';h.innerHTML='<b></b>';document.body.appendChild(h);
 const l=document.createElement('div');l.id='lowOv';document.body.appendChild(l)}
// ---------- 1. écran titre ----------
function epicTitle(){const t=$('title');if(!t||t.classList.contains('ep'))return;t.classList.add('ep');
 try{if(!player&&S&&S.clock==null){S.clock=17*60+40;S.day=0;setTimeout(()=>{try{updateEnv()}catch(e){}},0)}}catch(e){} // écran titre : fin d'après-midi dorée (la vraie heure revient en jeu)
 const h1=t.querySelector('h1');if(h1)h1.innerHTML=[...h1.textContent.trim()].map((c,i)=>`<span style="animation-delay:${.15+i*.09}s,${i*.12}s">${c}</span>`).join('');
 const h2=t.querySelector('h2');if(h2&&!t.querySelector('.flag'))h2.insertAdjacentHTML('afterend','<div class="flag"></div>');
 const cols=['#3ef0ff','#ffd84a','#b58cff','#ff5a2a','#7dff5a'];for(let i=0;i<16;i++){const s=document.createElement('i');s.className='epShard';
  s.style.cssText=`left:${(i*6.3+rnd()*5)%100}%;--c:${cols[i%5]};animation-duration:${7+rnd()*7}s;animation-delay:${-rnd()*12}s;transform:scale(${.6+rnd()*.9})`;t.appendChild(s)}}
// caméra de cinéma pendant l'écran titre : survol d'Ixellette (appelée par main.js)
function titleCam(a){const k=a*.55,R=13+Math.sin(k*.7)*4,cx=12,cz=10;camera.position.set(cx+Math.cos(k)*R,5.2+Math.sin(k*1.3)*2.2,cz+Math.sin(k)*R);camera.lookAt(cx+Math.cos(k+1.2)*4,1.2,cz+Math.sin(k+1.2)*4)}
// ---------- 2. écran VS ----------
const VS_TITRES={ginette:"Maîtresse d'arène · Roche",marieke:"Maîtresse d'arène · Eau",lambert:"Maître d'arène · Ténèbres",theo:"Maître d'arène · Vol",helene:"Maîtresse d'arène · Plante",comtesse:"Maîtresse d'arène · Spectre",jef:"Maître d'arène · Électrik",nour:"Maître d'arène · Feu",
 nils:'Ton rival',president:"Champion d'Ardenval",godelieve:'Conseil des Quatre',ronny:'Conseil des Quatre',ingrid:'Conseil des Quatre',masque:'Conseil des Quatre',snow:'Le roi de la Poudre',mcsambre:'Battle de rap',baron:'Le Baron de Liègenoir',
 grognon:'Compagnie Grognon',directrice:'Fondation Ardenne',visser:'Northern Star',captain:'Les Pirates',luciole:'Duel entre amis',brutus:'Gravenholding',keto:'Les Kétosaures'};
function vsBig(tr){return !!tr&&(!!tr.boss||!!VS_TITRES[tr.key]&&tr.key!=='keto'||/arène|Conseil|Champion|Rival/i.test(tr.name||''))}
function vsImg(o){try{return o?lookPreview(o):''}catch(e){return''}}
function vsSplash(tr){return new Promise(res=>{const ov=$('vsOv');const me=S.name||'Toi',foe=String(tr.name||'?').replace(/,.*$/,'');
 const fi=CH[tr.key]?vsImg(CH[tr.key]):'',hi=vsImg(heroLook());
 ov.querySelector('.vT').innerHTML=`${fi?`<img src="${fi}" alt="">`:''}<div class="nm">${foe}<small>${VS_TITRES[tr.key]||(tr.boss?'Grand combat':'Duel')}</small></div>`;
 ov.querySelector('.vB').innerHTML=`${hi?`<img src="${hi}" alt="">`:''}<div class="nm">${me}<small>${(S.badges||[]).length} médaille${(S.badges||[]).length>1?'s':''} · ${S.party.length} Lumon${S.party.length>1?'s':''}</small></div>`;
 ov.querySelectorAll('.vT,.vB,.vx,.bolt,.fl').forEach(e=>{e.style.animation='none';void e.offsetWidth;e.style.animation=''});ov.style.display='block';
 try{sfx(180,.3,'sawtooth',.08);setTimeout(()=>{sfx(90,.5,'square',.14);sfx(1318,.2,'triangle',.06)},380)}catch(e){}
 let fin=false;const end=()=>{if(fin)return;fin=true;ov.style.display='none';ov.onpointerdown=null;res()};ov.onpointerdown=e=>{e.stopPropagation();end()};setTimeout(end,2600)})}
// ---------- 3. gros coups ----------
function epicHit(txt,col){const h=$('epHit'),b=h.querySelector('b');b.textContent=txt;h.style.setProperty('--c',col);h.style.display='block';b.style.animation='none';void b.offsetWidth;b.style.animation='';
 clearTimeout(EPIC.ht);EPIC.ht=setTimeout(()=>h.style.display='none',900/VIT());
 try{camShake(260,col==='#ff3b5c'?.16:.1)}catch(e){}
 const f0=45,T=420/VIT(),t0=performance.now();EPIC.fovT=t0;(function step(){if(EPIC.fovT!==t0)return;const k=Math.min(1,(performance.now()-t0)/T);camera.fov=f0-Math.sin(k*PI)*7;camera.updateProjectionMatrix();if(k<1)requestAnimationFrame(step);else{camera.fov=f0;camera.updateProjectionMatrix()}})()}
// ---------- 4. tension à PV bas ----------
function epicLow(){const on=!!(B&&B.me&&B.me.hp>0&&B.me.mhp&&B.me.hp/B.me.mhp<=.25&&!B.duoOn);$('lowOv').classList.toggle('on',on);
 if(on&&!EPIC.hb)EPIC.hb=setInterval(()=>{if(!B||!$('lowOv').classList.contains('on')){clearInterval(EPIC.hb);EPIC.hb=null;return}if(document.hidden)return;try{sfx(58,.11,'sine',.22);setTimeout(()=>sfx(50,.13,'sine',.18),170)}catch(e){}},950);
 if(!on&&EPIC.hb){clearInterval(EPIC.hb);EPIC.hb=null}}
// ---------- branchements ----------
{const b0=battle;battle=async function(cfg){try{if(cfg&&cfg.trainer&&OPT.anim&&vsBig(cfg.trainer)&&!cfg.noVS)await vsSplash(cfg.trainer)}catch(e){console.error('VS',e)}
  try{return await b0.apply(this,arguments)}finally{$('lowOv').classList.remove('on');if(EPIC.hb){clearInterval(EPIC.hb);EPIC.hb=null}camera.fov=45;camera.updateProjectionMatrix()}}}
{const h0=hitNum;hitNum=function(r,txt,col){const x=h0.apply(this,arguments);try{if(OPT.anim&&B&&/^-\d/.test(String(txt))&&(col==='#ffd84a'||col==='#ff3b5c'))epicHit(col==='#ffd84a'?'SUPER EFFICACE !':'COUP CRITIQUE !',col)}catch(e){}return x}}
{const h0=hud;hud=function(){h0.apply(this,arguments);try{epicLow()}catch(e){}}}
epicTitle();
// ---------- écran titre : toujours beau temps ----------
{const dw=dayWeather;dayWeather=function(){if(!player)return'clair';return dw.apply(this,arguments)}}
// ---------- 5. le Lien de Laïka ----------
// Une fois par combat, quand Laïka (Laïkamobile, Laïkador, Cerbiscuit, ou leur forme Méga) devrait tomber K.O.,
// elle peut tenir bon à 1 PV pour son maître : cinématique courte (ralenti, cœur, aboiement).
// Plus elle est haut niveau dans l'équipe depuis longtemps, plus c'est probable (de 30 % à 60 %). Jamais en 2 contre 2.
const LIEN_SP=['laikamobile','laikador','cerbiscuit'];
function lienHeart(){if(EPIC.heart)return EPIC.heart;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='bold 110px sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff3b8a';x.shadowBlur=18;x.fillStyle='#ff4d94';x.fillText('♥',64,70);return EPIC.heart=new THREE.CanvasTexture(c)}
function lienChance(m){return Math.min(.6,.3+(m.lv||1)/200)}
async function lienLaika(m){B.lien=1;m.hp=1;hud();
 try{if(OPT.anim&&B.pm){const P=B.pm.base.clone();flashScr('#ff3b8a',400,.45);sfx(220,.2,'triangle',.12);setTimeout(()=>{sfx(330,.12,'square',.1);sfx(440,.15,'square',.08)},260);
  const fx=new THREE.Group();ARENA.group.add(fx);const c=new THREE.Sprite(new THREE.SpriteMaterial({map:lienHeart(),transparent:true,depthWrite:false}));c.position.set(P.x,1.4,P.z);c.scale.set(.6,.6,1);fx.add(c);
  await tween(900,k=>{c.position.y=1.2+k*.8;c.material.opacity=1-k*k;c.scale.setScalar(.5+k*.5);B.pm.g.position.y=B.pm.base.y+Math.sin(k*PI*3)*.06});ARENA.group.remove(fx)}}catch(e){console.error('lien',e)}
 await msg(`${nm(m)} tient bon pour toi ! Elle refuse de tomber.`)}
{const um=useMove;useMove=async function(side,mi){const me=B&&B.me,h0=me?me.hp:0;const r=await um.apply(this,arguments);
  try{if(side==='f'&&me&&B&&!B.duoOn&&!B.lien&&h0>1&&me.hp<=0&&B.me===me&&LIEN_SP.includes(me._spBase||me.sp)&&rnd()<lienChance(me)){await lienLaika(me);tip('lien',"<b>Le Lien</b> : une fois par combat, Laïka peut tenir bon à 1 PV au lieu de tomber K.O.")}}catch(e){console.error('lien',e)}return r}}
