/* =========================================================
   v3.1 — La ceinture à Lumisphères, puis le SAC À DOS
   Au début : une simple ceinture (Lumisphères clipsées + une petite pochette).
   En arrivant à Charleroc, maman envoie son vieux sac à dos par la Lumi-Poste (un Pigeolet le livre).
   Le sac a cinq compartiments dessinés : rabat (objets importants), grande poche (soins),
   poche avant (snacks), filet (Lumisphères), étui (éclats). On le voit sur le dos du héros.
   ========================================================= */
function hasSac(){return !!(S&&S.flags&&S.flags.sac)}
const SAC_P={quete:['Rabat','Objets importants','🗝'],soins:['Grande poche','Soins','💊'],snack:['Poche avant','Snacks','🍟'],balls:['Filet','Lumisphères','⚪'],eclat:['Étui','Éclats','💎'],poch:['Pochette','Tes objets','👝']};
const SAC={tab:'soins',sel:null,page:0};

(function(){const st=document.createElement('style');st.textContent=`
body.sacOn #obj,body.sacOn #hint,body.sacOn #kcard{visibility:hidden!important}
#sacOv{z-index:29;background:radial-gradient(circle at 50% 30%,rgba(40,24,14,.88),rgba(8,5,3,.94))}
#sacOv .sacP{width:min(94vw,410px);max-height:100%;display:flex;flex-direction:column;gap:6px;padding:8px 10px 10px;box-sizing:border-box;color:#fff3dc;font:14px/1.25 system-ui}
.sacH{display:flex;align-items:baseline;justify-content:space-between;padding:0 4px}
.sacH b{font:800 20px/1.1 system-ui;letter-spacing:.5px;color:#ffd9a0;text-shadow:0 2px 0 #3a1a0a}
.sacH span{font:700 13px system-ui;color:#ffd84a;background:#2a1a10;border:1px solid #6a4020;border-radius:10px;padding:2px 9px}
.sacV{position:relative;height:min(36vh,250px);display:flex;justify-content:center}
.sacV svg{height:100%;width:auto;max-width:100%;overflow:visible}
.sacV .cp{cursor:pointer;transition:transform .25s cubic-bezier(.2,1.6,.4,1);transform-box:fill-box;transform-origin:50% 50%}
.sacV .cp:active{transform:scale(.96)}
.sacV .cp.on{transform:scale(1.05)}
.sacV .cp .hl{display:none}.sacV .cp.on .hl{display:block;animation:sacHl 1.2s ease-in-out infinite}
.sacV .cp.vide{opacity:.6}
.sacV text{font-family:system-ui;font-weight:800;paint-order:stroke;stroke:#2a1208;stroke-width:3px;stroke-linejoin:round;fill:#fff3d8;pointer-events:none}
.sacV .bd{font-size:10px;fill:#2a1a08;stroke:none}
@keyframes sacHl{50%{opacity:.45}}
.sacIn{border:2px dashed #b88a5a;border-radius:16px;padding:8px;background:
 repeating-linear-gradient(45deg,rgba(255,255,255,.025) 0 2px,transparent 2px 6px),repeating-linear-gradient(-45deg,rgba(0,0,0,.12) 0 2px,transparent 2px 6px),linear-gradient(#3a2618,#24170e);
 box-shadow:inset 0 6px 14px rgba(0,0,0,.6)}
.sacT{display:flex;justify-content:space-between;align-items:center;font:800 13px system-ui;color:#ffd9a0;margin:0 2px 6px}
.sacT small{font-weight:600;color:#c9a27a}
.sacG{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.sacS{position:relative;aspect-ratio:1;max-height:64px;border-radius:12px;background:radial-gradient(circle at 50% 40%,#5a3e26,#2c1c10);border:2px solid #6a4a2a;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,255,255,.08),0 2px 0 #120a04}
.sacS svg,.sacS img{width:60%;height:60%}
.sacS b{position:absolute;right:4px;bottom:2px;font:800 11px system-ui;color:#fff3d8;text-shadow:0 1px 2px #000}
.sacS.on{border-color:#ffd84a;box-shadow:0 0 12px #ffd84a,inset 0 0 10px rgba(255,216,74,.35)}
.sacS.vide{cursor:default;border-style:dashed;opacity:.35;background:none;box-shadow:none}
.sacNav{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:6px;font:700 12px system-ui;color:#c9a27a;min-height:24px}
.sacNav button{background:#2a1a10;color:#ffd84a;border:2px solid #8a5a2a;border-radius:10px;padding:1px 12px;font:800 15px system-ui}
.sacNav button:disabled{opacity:.3}
.sacD{min-height:68px;display:flex;align-items:center;gap:10px;background:#1c120a;border:2px solid #6a4a2a;border-radius:14px;padding:6px 8px;box-sizing:border-box}
.sacD .ic{flex:none;width:46px;height:46px;border-radius:50%;border:2px solid #ffd84a;background:#2c1c10;display:flex;align-items:center;justify-content:center}
.sacD .ic svg,.sacD .ic img{width:32px;height:32px}
.sacD .tx{flex:1;min-width:0}.sacD .tx b{color:#ffd84a;font-size:14px}.sacD .tx small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:11.5px;color:#e6d3bb}
.sacD .go{flex:none;background:linear-gradient(#ffd84a,#e0a020);color:#2a1406;border:none;border-radius:12px;padding:9px 12px;font:900 13px system-ui;box-shadow:0 3px 0 #7a4a08;cursor:pointer}
.sacD .hint{flex:1;text-align:center;color:#c9a27a;font-size:12.5px}
#sacX{align-self:center;min-width:46%}
#sacCard{position:fixed;left:50%;top:12vh;transform:translateX(-50%) scale(.6);z-index:31;width:min(84vw,340px);opacity:0;transition:opacity .3s,transform .5s cubic-bezier(.2,1.6,.4,1);pointer-events:none}
#sacCard.on{opacity:1;transform:translateX(-50%) scale(1)}
#sacCard .k{position:relative;overflow:hidden;background:radial-gradient(circle at 50% 30%,#4a2a14,#160c06 70%);border:2px solid #f6c80f;border-radius:18px;padding:14px 14px 12px;text-align:center;color:#fff3dc;font:13px/1.35 system-ui;box-shadow:0 0 34px rgba(246,200,15,.5)}
#sacCard .rays{position:absolute;left:50%;top:80px;width:460px;height:460px;margin:-230px 0 0 -230px;background:repeating-conic-gradient(rgba(255,220,120,.16) 0 10deg,transparent 10deg 20deg);animation:krot 7s linear infinite}
#sacCard .t{position:relative;font-size:11px;letter-spacing:2px;color:#ffd84a;text-transform:uppercase}
#sacCard svg{position:relative;height:150px;width:auto;margin:4px 0;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6))}
#sacCard .n{position:relative;font-size:19px;font-weight:800}
#sacCard .d{position:relative;opacity:.88}
.tico.sacTi svg{width:34px;height:34px}`;document.head.appendChild(st);
 const o=document.createElement('div');o.id='sacOv';o.className='ov';o.innerHTML='<div class="sacP"><div class="sacH"><b></b><span></span></div><div class="sacV"></div><div class="sacIn"><div class="sacT"></div><div class="sacG"></div><div class="sacNav"></div></div><div class="sacD"></div><button class="btn alt" id="sacX">Fermer</button></div>';document.body.appendChild(o)})();

// ---------- dessins ----------
const sacBall=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/12})"><circle r="12" fill="#ff3b5c" stroke="#1d1626" stroke-width="2"/><path d="M-12 0a12 12 0 0 1 24 0z" fill="#2a1450"/><path d="M-11 2Q0 8 11 2" fill="none" stroke="#f6c80f" stroke-width="3"/><circle cy="-1" r="5" fill="#d8232a" stroke="#1d1626" stroke-width="1.5"/><circle cx="-2" cy="-3" r="1.6" fill="#fff"/></g>`;
function sacBadge(x,y,n){return n?`<g><circle cx="${x}" cy="${y}" r="10" fill="#ffd84a" stroke="#2a1208" stroke-width="2"/><text class="bd" x="${x}" y="${y+3.5}" text-anchor="middle">${n>99?'99':n}</text></g>`:''}
let SACID=0;
function sacSVG(cnt,sel,mini){return sacUid(sacSVG0(cnt,sel,mini))}
function sacBeltSVG(cnt,sel,nb){return sacUid(sacBeltSVG0(cnt,sel,nb))}
function sacUid(h){const u='_'+(++SACID);return h.replace(/\b(sg[A-Z])\b/g,'$1'+u)}
function sacSVG0(cnt,sel,mini){const on=p=>sel===p?' on':'',vd=p=>cnt&&!cnt[p]?' vide':'',c=p=>cnt?cnt[p]||0:0;
 return `<svg viewBox="0 0 300 250" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="sgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b65a2e"/><stop offset="1" stop-color="#6e2f17"/></linearGradient>
 <linearGradient id="sgP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a86a"/><stop offset="1" stop-color="#a8693a"/></linearGradient>
 <linearGradient id="sgF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93401f"/><stop offset="1" stop-color="#5a2410"/></linearGradient>
 <pattern id="sgM" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#3a261a"/><path d="M0 0H7M0 0V7" stroke="#9a7a52" stroke-width="1.6"/></pattern></defs>
 <path d="M98 36C72 46 64 120 72 236" stroke="#3a1a0e" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M202 36C228 46 236 120 228 236" stroke="#3a1a0e" stroke-width="15" fill="none" stroke-linecap="round"/>
 <path d="M124 38C124 12 176 12 176 38" stroke="#4a2414" stroke-width="9" fill="none" stroke-linecap="round"/>
 <g class="cp${on('balls')}${vd('balls')}" data-p="balls">${sacBall(28,106,11)}${sacBall(48,100,11)}${sacBall(66,108,10)}
  <rect x="10" y="108" width="68" height="122" rx="20" fill="url(#sgM)" stroke="#2a1a12" stroke-width="3"/><rect x="10" y="108" width="68" height="11" rx="5" fill="#6a4630" stroke="#2a1a12" stroke-width="2"/>
  <rect class="hl" x="7" y="105" width="74" height="128" rx="22" fill="none" stroke="#ffd84a" stroke-width="4"/>
  ${mini?'':`<text x="44" y="178" text-anchor="middle" font-size="9.5">Lumi-</text><text x="44" y="190" text-anchor="middle" font-size="9.5">sphères</text>`}${mini?'':sacBadge(72,116,c('balls'))}</g>
 <g class="cp${on('eclat')}${vd('eclat')}" data-p="eclat"><path d="M240 108l6-22 7 22z" fill="#3ef0ff" stroke="#0a3a4a" stroke-width="2"/><path d="M256 110l5-16 6 16z" fill="#ff9cf0" stroke="#4a0a3a" stroke-width="2"/><path d="M268 110l4-12 5 12z" fill="#ffd84a" stroke="#4a3a0a" stroke-width="2"/>
  <rect x="222" y="108" width="68" height="122" rx="20" fill="url(#sgP)" stroke="#5a2a12" stroke-width="3"/><path d="M222 140h68" stroke="#7a4420" stroke-width="2" stroke-dasharray="5 4"/>
  <rect class="hl" x="219" y="105" width="74" height="128" rx="22" fill="none" stroke="#ffd84a" stroke-width="4"/>
  ${mini?'':`<text x="256" y="184" text-anchor="middle" font-size="10">💎 Éclats</text>`}${mini?'':sacBadge(284,116,c('eclat'))}</g>
 <rect x="66" y="36" width="168" height="204" rx="40" fill="url(#sgB)" stroke="#2a1208" stroke-width="3"/>
 <rect x="74" y="44" width="152" height="188" rx="34" fill="none" stroke="#f0b070" stroke-width="1.6" stroke-dasharray="5 4" opacity=".5"/>
 <g class="cp${on('soins')}${vd('soins')}" data-p="soins"><rect x="86" y="114" width="128" height="68" rx="14" fill="url(#sgP)" stroke="#5a2a12" stroke-width="3"/>
  <path d="M94 124h112" stroke="#c9ccd4" stroke-width="3" stroke-dasharray="3 2"/><rect x="198" y="119" width="9" height="12" rx="2" fill="#c9ccd4" stroke="#333" stroke-width="1"/>
  <rect class="hl" x="83" y="111" width="134" height="74" rx="16" fill="none" stroke="#ffd84a" stroke-width="4"/>
  ${mini?'':`<text x="150" y="160" text-anchor="middle" font-size="15">💊 Soins</text>`}${mini?'':sacBadge(210,118,c('soins'))}</g>
 <g class="cp${on('snack')}${vd('snack')}" data-p="snack"><rect x="102" y="188" width="96" height="44" rx="12" fill="url(#sgP)" stroke="#5a2a12" stroke-width="3"/><path d="M110 196h80" stroke="#7a4420" stroke-width="2" stroke-dasharray="5 4"/>
  <rect class="hl" x="99" y="185" width="102" height="50" rx="14" fill="none" stroke="#ffd84a" stroke-width="4"/>
  ${mini?'':`<text x="150" y="218" text-anchor="middle" font-size="12.5">🍟 Snacks</text>`}${mini?'':sacBadge(196,192,c('snack'))}</g>
 <g class="cp${on('quete')}${vd('quete')}" data-p="quete"><path d="M68 76C68 48 96 36 150 36S232 48 232 76V98C232 106 226 110 218 110H82C74 110 68 106 68 98Z" fill="url(#sgF)" stroke="#2a1208" stroke-width="3"/>
  <path d="M76 100h148" stroke="#f0b070" stroke-width="1.5" stroke-dasharray="5 4" opacity=".5"/><rect x="140" y="84" width="20" height="40" rx="3" fill="#3a1a0e"/><rect x="135" y="98" width="30" height="20" rx="4" fill="none" stroke="#f6c80f" stroke-width="4"/><path d="M150 100v16" stroke="#f6c80f" stroke-width="3"/>
  <path class="hl" d="M65 76C65 45 95 33 150 33S235 45 235 76V98C235 108 228 113 218 113H82C72 113 65 108 65 98Z" fill="none" stroke="#ffd84a" stroke-width="4"/>
  ${mini?'':`<text x="150" y="72" text-anchor="middle" font-size="12">🗝 Objets importants</text>`}${mini?'':sacBadge(222,50,c('quete'))}</g></svg>`}
function sacBeltSVG0(cnt,sel,nBalls){const on=p=>sel===p?' on':'';let b='';const xs=[24,52,80,108,192];for(let i=0;i<xs.length;i++){if(i<nBalls)b+=`<rect x="${xs[i]-7}" y="58" width="14" height="10" rx="2" fill="#2a1a10"/>`+sacBall(xs[i],80,12)}
 return `<svg viewBox="0 0 300 160" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sgC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a4a22"/><stop offset="1" stop-color="#4a220e"/></linearGradient><linearGradient id="sgQ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a4b"/><stop offset="1" stop-color="#8a5228"/></linearGradient></defs>
 <g class="cp${on('balls')}" data-p="balls"><rect x="0" y="50" width="300" height="40" rx="8" fill="url(#sgC)" stroke="#2a1208" stroke-width="3"/><path d="M4 56H296M4 84H296" stroke="#e0a070" stroke-width="1.5" stroke-dasharray="5 4" opacity=".55"/>
  ${b}${nBalls>5?`<text x="150" y="132" text-anchor="middle" font-size="12">+${nBalls-5} Lumisphères</text>`:''}<rect class="hl" x="-3" y="47" width="306" height="46" rx="10" fill="none" stroke="#ffd84a" stroke-width="4"/>
  <rect x="128" y="42" width="44" height="56" rx="7" fill="none" stroke="#f6c80f" stroke-width="6"/><path d="M150 46v48" stroke="#f6c80f" stroke-width="4"/>${sacBadge(140,40,cnt.balls||0)}</g>
 <g class="cp${on('poch')}" data-p="poch"><path d="M218 62h70v62c0 14-10 24-24 24h-22c-14 0-24-10-24-24z" fill="url(#sgQ)" stroke="#5a2a12" stroke-width="3"/><path d="M214 62h78v22c0 6-5 10-11 10h-56c-6 0-11-4-11-10z" fill="#6e3418" stroke="#2a1208" stroke-width="3"/><circle cx="253" cy="88" r="4" fill="#f6c80f"/>
  <text x="253" y="126" text-anchor="middle" font-size="11">Pochette</text><rect class="hl" x="211" y="59" width="84" height="93" rx="14" fill="none" stroke="#ffd84a" stroke-width="4"/>${sacBadge(290,64,cnt.poch||0)}</g></svg>`}

// ---------- l'écran ----------
function sacPocket(k){const p=pocketOf(k);return hasSac()?p:(p==='balls'?'balls':'poch')}
function sacItems(p){return Object.keys(S.bag).filter(k=>S.bag[k]>0&&ITEMS[k]&&sacPocket(k)===p)}
function sacUsable(k){const it=ITEMS[k];return !(it.quest||it.ball||it.bst)}
function bagScreen(){return new Promise(res=>{const O=$('sacOv'),sac=hasSac(),P=sac?['quete','soins','snack','balls','eclat']:['balls','poch'];
 const cnt={};P.forEach(p=>cnt[p]=sacItems(p).reduce((a,k)=>a+(p==='balls'?S.bag[k]:1),0));
 if(!P.includes(SAC.tab)||(!cnt[SAC.tab]&&P.some(p=>cnt[p])))SAC.tab=P.find(p=>cnt[p]&&p==='soins')||P.find(p=>cnt[p])||P[0];
 const nb=sacItems('balls').reduce((a,k)=>a+S.bag[k],0);
 O.querySelector('.sacH b').textContent=sac?`Sac à dos de ${S.name||'toi'}`:'Ceinture à Lumisphères';O.querySelector('.sacH span').textContent=`${S.money} €`;
 const fin=k=>{hide('sacOv');document.body.classList.remove('sacOn');res(k)};
 const draw=()=>{const L=sacItems(SAC.tab),pg=Math.max(1,Math.ceil(L.length/8));SAC.page=Math.min(SAC.page,pg-1);if(SAC.sel&&!L.includes(SAC.sel))SAC.sel=null;
  O.querySelector('.sacV').innerHTML=sac?sacSVG(cnt,SAC.tab):sacBeltSVG(cnt,SAC.tab,nb);
  O.querySelectorAll('.sacV .cp').forEach(g=>g.onclick=()=>{if(SAC.tab!==g.dataset.p){SAC.tab=g.dataset.p;SAC.sel=null;SAC.page=0;sfx(330,.05,'triangle',.06);sfx(220,.08,'sine',.08);draw()}});
  const pi=SAC.tab==='balls'&&!sac?['Ceinture','Lumisphères','⚪']:SAC_P[SAC.tab];O.querySelector('.sacT').innerHTML=`<span>${pi[2]} ${pi[0]}</span><small>${pi[1]}${!sac&&SAC.tab==='poch'?' · pas encore de sac':''}</small>`;
  const sl=L.slice(SAC.page*8,SAC.page*8+8);let h='';for(let i=0;i<8;i++){const k=sl[i];h+=k?`<div class="sacS${SAC.sel===k?' on':''}" data-k="${k}">${ico(k,36)}<b>×${S.bag[k]}</b></div>`:'<div class="sacS vide"></div>'}
  O.querySelector('.sacG').innerHTML=h;O.querySelectorAll('.sacS[data-k]').forEach(e=>e.onclick=()=>{SAC.sel=e.dataset.k;blip();draw()});
  O.querySelector('.sacNav').innerHTML=pg>1?`<button id="sacPv" ${SAC.page?'':'disabled'}>‹</button><span>${SAC.page+1} / ${pg}</span><button id="sacNx" ${SAC.page<pg-1?'':'disabled'}>›</button>`:(L.length?'':'<span>Cette poche est vide.</span>');
  if($('sacPv'))$('sacPv').onclick=()=>{SAC.page--;draw()};if($('sacNx'))$('sacNx').onclick=()=>{SAC.page++;draw()};
  const D=O.querySelector('.sacD'),k=SAC.sel;
  if(!k)D.innerHTML=`<div class="hint">${L.length?'Touche un objet pour le regarder.':sac?'Touche une poche du sac pour l’ouvrir.':'Touche la ceinture ou la pochette.'}</div>`;
  else{const it=ITEMS[k];D.innerHTML=`<span class="ic">${ico(k,32)}</span><span class="tx"><b>${it.n}</b> ×${S.bag[k]}<small>${it.d||''}</small></span>${sacUsable(k)?'<button class="go" id="sacGo">Utiliser</button>':`<span class="hint" style="flex:none;max-width:30%;font-size:11px">${it.quest?'Objet important':it.ball?'En combat':'En combat'}</span>`}`;
   if($('sacGo'))$('sacGo').onclick=()=>{sfx(880,.06);fin(k)}}};
 $('sacX').onclick=()=>{blip();fin(null)};draw();show('sacOv');document.body.classList.add('sacOn');sfx(196,.08,'sine',.08);sfx(262,.1,'triangle',.06)})}

// ---------- la tuile du menu ----------
{const mt=menuTiles;menuTiles=async function(pl,items,cancel){return mt.call(this,function(t,its,c){const p=pl(t,its,c);try{const tl=$('pList').children[1];if(tl){const sac=hasSac();
   tl.innerHTML=`<span class="tico sacTi">${sac?sacSVG(null,null,1):sacBeltSVG({},null,3)}</span><b>${sac?'Sac à dos':'Ceinture'}</b><small>${sac?'Tes objets':'Lumisphères'}</small>`}}catch(e){}return p},items,cancel)}}

// ---------- en combat : avant le sac, seulement la ceinture (Lumisphères + pochette de soins) ----------
{const bp=bPocket;bPocket=function(k){const r=bp.apply(this,arguments);if(r==='boost'&&!hasSac())return null;return r}}
{const bm=bMenu;bMenu=function(h){const r=bm.apply(this,arguments);try{if(!hasSac()){const a=$('a2');if(a&&a.textContent==='Sac')a.textContent='Ceinture'}}catch(e){}return r}}

// ---------- le héros : ceinture à Lumisphères, puis sac à dos sur le dos ----------
{const hl=heroLook;heroLook=function(){const L=hl.apply(this,arguments);try{L.lumBelt=1;L.lumPack=hasSac()}catch(e){}return L}}
{const hu=human;human=function(o){const r=hu.apply(this,arguments);try{const b=r.P&&r.P.body;if(b&&o&&o.lumBelt){
   tp(b,TOR,'#5a3418',0,.03,0,.215,.175,.2,{r:[PI/2,0,0]});tp(b,BOXG,'#f6c80f',0,.03,.17,.06,.045,.02,{ol:false});
   for(const[x,z]of[[-.15,.11],[.15,.11],[.19,-.02]]){tp(b,SPH,'#ff3b5c',x,.0,z,.045,.045,.045);tp(b,HEMI,'#2a1450',x,.0,z,.046,.046,.046);tp(b,TOR,'#f6c80f',x,-.005,z,.04,.04,.04,{ol:false,r:[PI/2,0,0]})}}
  if(b&&o&&o.lumPack){
   tp(b,BOXG,'#8a3b22',0,.25,-.28,.3,.36,.16);                       // corps
   tp(b,BOXG,'#5e2610',0,.39,-.3,.32,.12,.17);                       // rabat
   tp(b,BOXG,'#f6c80f',0,.33,-.385,.06,.05,.02,{ol:false});           // boucle
   tp(b,BOXG,'#c98a4b',0,.16,-.375,.22,.14,.05);                      // poche avant
   for(const s of[-1,1])tp(b,BOXG,s<0?'#4a3424':'#c98a4b',s*.175,.17,-.27,.05,.18,.12); // filet / étui
   tp(b,CYL,'#2f5a7a',0,.49,-.28,.075,.34,.075,{r:[0,0,PI/2]});      // tapis de sol roulé
   for(const s of[-1,1]){tp(b,BOXG,'#3a1a0e',s*.11,.3,.185,.045,.32,.02,{ol:false,r:[.12,0,0]});tp(b,BOXG,'#3a1a0e',s*.11,.46,0,.045,.02,.38,{ol:false})}}}catch(e){}return r}}

// ---------- la livraison du sac (arrivée à Charleroc, ou tout de suite pour une partie déjà avancée) ----------
function sacCard(){let el=$('sacCard');if(!el){el=document.createElement('div');el.id='sacCard';document.body.appendChild(el)}
 el.innerHTML=`<div class="k"><div class="rays"></div><div class="t">Objet important</div>${sacSVG(null,null,1)}<div class="n">Sac à dos</div><div class="d">Cinq compartiments : soins, snacks, Lumisphères, éclats et objets importants.</div></div>`;
 requestAnimationFrame(()=>el.classList.add('on'));for(const[i,q]of[523,659,784,1046,1318].entries())setTimeout(()=>sfx(q,.22,'triangle',.08),i*90);
 return new Promise(r=>setTimeout(()=>{el.classList.remove('on');r()},3200))}
async function sacGiftScene(){const f=F(),M='Françoise (téléphone)';if(f.sac)return;
 for(let i=0;i<3;i++){sfx(1318,.08,'square',.06);sfx(1568,.08,'square',.06);await sleep(260)}
 await say(M,"Allô, {P} ? C'est maman ! Dis-moi… T'es parti à l'aventure avec juste ta ceinture à Lumisphères ?! Mais où tu ranges tes affaires, mon grand ?");
 await say(M,"J'ai ressorti mon vieux sac à dos de randonnée, celui des Hautes Fagnes. Je te l'envoie par la Lumi-Poste… Regarde en l'air !");
 let bird=null,box=null;const par=player.g.parent,P0=player.g.position.clone(),[dx,dz]=DV[player.dir]||[0,1];
 try{bird=monModel('pigeolet');bird.g.scale.setScalar(.55);box=new THREE.Group();tp(box,BOXG,'#c98a4b',0,0,0,.34,.26,.26);tp(box,BOXG,'#7a4a20',0,0,0,.35,.03,.27,{ol:false});tp(box,BOXG,'#7a4a20',0,0,0,.03,.27,.27,{ol:false});
  box.position.y=-.25;bird.g.add(box);par.add(bird.g);const T=P0.clone().add(new THREE.Vector3(dx*1.1,0,dz*1.1)),S0=T.clone().add(new THREE.Vector3(-3,6,-2));
  await cnRun(async()=>{const q=cnWorld(player),a0=cnDirAng(player)+PI;cnPose([q.x+Math.cos(a0)*3.4,2.2,q.z+Math.sin(a0)*3.4],[T.x,1.6,T.z]);
   sfx(700,.1,'triangle',.06);
   await ctw(1500,k=>{const e=1-(1-k)*(1-k);bird.g.position.lerpVectors(S0,T.clone().setY(.9),e);bird.g.rotation.y=Math.atan2(T.x-S0.x,T.z-S0.z);bird.g.position.y+=Math.sin(k*30)*.05});
   bird.g.remove(box);par.add(box);box.position.copy(T).setY(.9);sfx(900,.08,'triangle',.07);
   await ctw(380,k=>{box.position.y=.9-.77*k*k});sfx(160,.15,'square',.1);
   const S1=T.clone().add(new THREE.Vector3(3,7,3));ctw(1400,k=>{bird.g.position.lerpVectors(T.clone().setY(.9),S1,k*k)});
   await ctw(500,k=>{box.scale.setScalar(1+Math.sin(k*PI)*.25)});box.visible=false;
   f.sac=1;rebuildHero();sacCard();
   const q2=cnWorld(player),[o1,o2]=cnSafeOrbit(q2,cnDirAng(player)-.5,1.3,3);await cnOrbit(q2,2800,o1,o2,3,2.4,1.9,1.5,.85)},{full:true})}
 catch(e){console.error('sac',e)}
 try{if(bird){bird.g.parent&&bird.g.parent.remove(bird.g)}if(box&&box.parent)box.parent.remove(box)}catch(e){}
 if(!f.sac){f.sac=1;rebuildHero();await sacCard()}
 await say(M,"Il m'a suivie dans toutes mes randos, ce sac. Il y a une poche pour chaque chose : prends-en soin, hein ! Gros bisous, et mange bien !");
 tip('sac',"Ton <b>Sac à dos</b> est dans le <b>☰ Menu</b> : touche une poche du sac pour l'ouvrir.");saveGame()}
function sacDoit(){try{const f=F();return !f.sac&&!!((f.cnSeen&&f.cnSeen.Charleroc)||f.badge1||(S.badges||[]).length)}catch(e){return false}}
setInterval(()=>{try{if(!player||!S||!S.flags||busy||B||!sacDoit())return;if(typeof cnFree==='function'&&!cnFree())return;runScript(sacGiftScene)}catch(e){}},1500);
