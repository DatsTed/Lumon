/* ---- v3.5 : le Lumidex devient un appareil (inspiré des Pokédex : coque rouge à charnière, grande lentille, voyants, écran, croix) ----
   Haut : la lentille, trois voyants, l'écran où le Lumon tourne en 3D (la scène de la galerie se voit à travers).
   Charnière, puis le bas : écran de données (pages INFO / STATS / NOM, jamais de défilement : le texte rétrécit s'il le faut),
   croix (◀ ▶ = Lumon précédent / suivant, ▲ ▼ = page), touche voix, FERMER. En paysage, l'appareil s'ouvre en deux volets.
   La liste du Lumidex (grille) prend la même coque et affiche « Vus · Capturés ». */
const LDX={tab:0,i:0,L:null,res:null};
function ldxEnsure(){let d=$('ldxDev');if(d)return d;d=document.createElement('div');d.id='ldxDev';d.className='ov';d.innerHTML=`
 <div class="ldxTop"><div class="ldxBar"><i class="ldxLens"></i><i class="ldxLed r"></i><i class="ldxLed y"></i><i class="ldxLed g"></i><span class="ldxBrand">LUMIDEX</span></div>
  <div class="ldxWin"><div class="ldxScan"></div><i class="ldxDot"></i><i class="ldxDot b"></i><div class="ldxNo" id="ldxNo"></div><div class="ldxCap" id="ldxCap"></div></div></div>
 <div class="ldxHinge"><i></i><i></i><i></i></div>
 <div class="ldxBot"><div class="ldxLcd"><div class="ldxHead"><b id="ldxName"></b><span id="ldxType"></span></div><div class="ldxTxt" id="ldxTxt"></div></div>
  <div class="ldxTabs"><button data-t="0">INFO</button><button data-t="1">STATS</button><button data-t="2">NOM</button></div>
  <div class="ldxCtl"><div class="ldxPad"><button class="u" id="ldxU" aria-label="page précédente">▲</button><button class="l" id="ldxL" aria-label="Lumon précédent">◀</button><i class="c"></i><button class="r" id="ldxR" aria-label="Lumon suivant">▶</button><button class="d" id="ldxD" aria-label="page suivante">▼</button></div>
   <div class="ldxKeys"><button id="ldxVoice" class="ldxRound y" aria-label="voix">🔊</button><button id="ldxX" class="ldxClose">FERMER</button></div></div></div>`;
 document.body.appendChild(d);return d}
function ldxFit(el){let fs=13.5;if(!el.clientHeight){requestAnimationFrame(()=>el.clientHeight&&ldxFit(el));return}el.style.fontSize=fs+'px';while(el.scrollHeight>el.clientHeight+1&&fs>9){fs-=.5;el.style.fontSize=fs+'px'}}
let LDX_HAB=null;function ldxHabitat(sp){if(!LDX_HAB){LDX_HAB={};for(const m of Object.values(MAPS)){if(!m.wildAt)continue;let L=[];for(const z of[1,Math.floor(m.H/2),m.H-2]){try{L=L.concat(m.wildAt(z)||[])}catch(e){}}
  for(const w of L){if(!w||!w[0])continue;const n=typeof placeName==='function'?placeName(m.id):m.id;(LDX_HAB[w[0]]=LDX_HAB[w[0]]||new Set()).add(n)}}}
 const H=LDX_HAB[sp];return H?[...H].slice(0,3).join(', '):''}
function ldxPage(){const sp=LDX.L[LDX.i],s=SP[sp],T=$('ldxTxt');ensureLore(sp);
 document.querySelectorAll('#ldxDev .ldxTabs button').forEach(b=>b.classList.toggle('on',+b.dataset.t===LDX.tab));
 if(LDX.tab===0){const ev=s.evo?(SP[s.evo[1]]?`Évolue en <b>${SP[s.evo[1]].n}</b> au niveau ${s.evo[0]}.`:`Peut évoluer au niveau ${s.evo[0]}… mais en quoi ? Mystère.`):'';
  const pre=Object.keys(SP).find(k=>SP[k].evo&&SP[k].evo[1]===sp);const hb=S.dex.caught[sp]||S.dex.seen[sp]?ldxHabitat(sp):'';T.innerHTML=`<p>${s.d||''}</p>${hb?`<p class="dim">📍 Habitat : ${hb}</p>`:''}${pre?`<p class="dim">Évolution de ${SP[pre].n}.</p>`:''}${ev?`<p>${ev}</p>`:''}${s.fusion?`<p class="dim">Fusion de ${s.fusion.map(x=>SP[x]?SP[x].n:x).join(' et ')}.</p>`:''}`}
 else if(LDX.tab===1){const N=['PV','Attaque','Défense','Vitesse'],b=s.b||[0,0,0,0],tot=b.reduce((x,y)=>x+y,0);
  T.innerHTML=`<div class="ldxSt">${b.map((v,k)=>`<span>${N[k]}</span><div class="ldxBarS"><i style="width:${Math.min(100,v/1.6)}%"></i></div><b>${v}</b>`).join('')}</div>
   <p class="dim">Total ${tot} · ${S.dex.caught[sp]?'Capturé ✔':S.dex.seen[sp]?'Vu, pas encore capturé':'Inconnu'}${typeof stageOf==='function'?' · '+(['1re forme','2e forme','forme ultime'][stageOf(sp)]||''):''}</p>`}
 else{const e=etyOf(sp);T.innerHTML=e?`<p><b>D'où vient son nom ?</b></p><p>${e}</p>`:'<p class="dim">Son nom garde son mystère.</p>'}
 ldxFit(T)}
function ldxShow(){const sp=LDX.L[LDX.i],s=SP[sp],n=DEX.indexOf(sp);viewSpecies(sp);
 $('ldxName').textContent=s.n;$('ldxType').innerHTML=typH(s.t);$('ldxNo').textContent=s.fusion?'FUSION':'N°'+String(n+1).padStart(3,'0');
 $('ldxCap').textContent=S.dex.caught[sp]?'● CAPTURÉ':'○ VU';$('ldxCap').className='ldxCap'+(S.dex.caught[sp]?' ok':'');
 const w=$('ldxDev').querySelector('.ldxWin');w.classList.remove('flash');void w.offsetWidth;w.classList.add('flash');ldxPage();if(LDX.voice)speakDex(sp)}
function lumidexDevice(i,list){return new Promise(res=>{const d=ldxEnsure();Object.assign(LDX,{i:Math.max(0,i||0),L:list,tab:0,res,voice:OPT.voice!==0});
 const mv=k=>{LDX.i=(LDX.i+k+LDX.L.length)%LDX.L.length;sfx(k>0?880:760,.04,'square',.05);ldxShow()},pg=k=>{LDX.tab=(LDX.tab+k+3)%3;sfx(1046,.03,'square',.04);ldxPage()};
 $('ldxL').onclick=()=>mv(-1);$('ldxR').onclick=()=>mv(1);$('ldxU').onclick=()=>pg(-1);$('ldxD').onclick=()=>pg(1);
 d.querySelectorAll('.ldxTabs button').forEach(b=>b.onclick=()=>{LDX.tab=+b.dataset.t;sfx(1046,.03,'square',.04);ldxPage()});
 $('ldxVoice').onclick=()=>{LDX.voice=!LDX.voice;$('ldxVoice').classList.toggle('off',!LDX.voice);if(LDX.voice)speakDex(LDX.L[LDX.i]);else hushDex()};$('ldxVoice').classList.toggle('off',!LDX.voice);
 $('ldxX').onclick=()=>{hushDex();d.classList.remove('show');closeView();sfx(520,.05,'square',.05);const r=LDX.res;LDX.res=null;r&&r()};
 // glisser du doigt sur l'appareil = Lumon suivant / précédent
 let x0=null;d.onpointerdown=e=>{x0=e.clientX};d.onpointerup=e=>{if(x0!=null&&Math.abs(e.clientX-x0)>60&&!e.target.closest('button'))mv(e.clientX<x0?1:-1);x0=null};
 sfx(1320,.05,'square',.05);sfx(1760,.08,'square',.05);d.classList.add('show');ldxShow()})}
addEventListener('resize',()=>{const d=$('ldxDev');if(d&&d.classList.contains('show')&&LDX.L)ldxPage()});
{const g0=gallery;gallery=function(i,list,dex){return dex?lumidexDevice(i,list||galList()):g0.apply(this,arguments)}}
// la liste : même coque + compteur
{const pk=pickList;pickList=function(t,...a){const pr=pk.call(this,t,...a);if(/^Lumidex d'Ardenval/.test(t))setTimeout(()=>{try{const T=$('pTitle'),GL=galList(),v=GL.filter(x=>S.dex.seen[x]).length,c=GL.filter(x=>S.dex.caught[x]).length;
  if(T&&!T.querySelector('.ldxCnt'))T.insertAdjacentHTML('beforeend',`<span class="ldxCnt">Vus <b>${v}</b> · Capturés <b>${c}</b></span>`)}catch(e){}},0);return pr}}
{const st=document.createElement('style');st.textContent=`
html body #ldxDev{position:fixed;inset:0;z-index:27;display:none;flex-direction:column;align-items:stretch;justify-content:stretch;pointer-events:none;font-family:Fredoka,sans-serif;background:none}
html body #ldxDev.show{display:flex}
#ldxDev>*{pointer-events:auto}
.ldxTop{position:relative;flex:0 0 50%;overflow:hidden;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 6px) 10px 8px;box-sizing:border-box;
 background:transparent;border-bottom:3px solid #7a0a1a}
.ldxTop::before{content:'';position:absolute;left:0;right:0;top:0;height:60px;background:linear-gradient(180deg,#e2223a,#c8162e)}
.ldxBar{display:flex;align-items:center;gap:7px;height:46px;flex:none;position:relative;z-index:2}
.ldxLens{width:42px;height:42px;border-radius:50%;flex:none;background:radial-gradient(circle at 35% 30%,#e8fbff 0 10%,#5ac8ff 22%,#1a6ad8 62%,#0a2a6a 100%);border:4px solid #f4f0e8;box-shadow:0 0 0 2px #2a0a0e,0 0 14px #5ac8ff;animation:ldxGlow 2.4s ease-in-out infinite}
@keyframes ldxGlow{50%{box-shadow:0 0 0 2px #2a0a0e,0 0 24px #9ae6ff}}
.ldxLed{width:11px;height:11px;border-radius:50%;flex:none;border:2px solid #2a0a0e;align-self:flex-start;margin-top:4px}.ldxLed.r{background:#ff4a4a}.ldxLed.y{background:#ffd23a}.ldxLed.g{background:#4ae06a}
.ldxBrand{margin-left:auto;font-weight:900;font-size:15px;letter-spacing:3px;color:#ffe9a8;text-shadow:0 2px 0 #6a0a14}
.ldxWin{position:relative;flex:1;margin-top:0;border-radius:10px 10px 10px 34px;border:9px solid #e8e4dc;box-shadow:0 0 0 100vmax #c8162e,inset 0 0 0 2px #2a2a30,inset 0 0 26px rgba(0,0,0,.45);background:transparent}
.ldxWin.flash::after{content:'';position:absolute;inset:0;background:#e8fbff;animation:ldxFl .35s ease-out forwards;border-radius:inherit}@keyframes ldxFl{from{opacity:.7}to{opacity:0}}
.ldxScan{position:absolute;inset:0;border-radius:inherit;background:repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 2px,transparent 2px 4px);pointer-events:none}
.ldxDot{position:absolute;top:-7px;left:40%;width:6px;height:6px;border-radius:50%;background:#d8232a}.ldxDot.b{left:calc(40% + 14px)}
.ldxNo{position:absolute;left:8px;top:6px;font-weight:900;font-size:13px;color:#fff;background:rgba(20,10,10,.55);padding:1px 7px;border-radius:7px}
.ldxCap{position:absolute;right:8px;top:6px;font-weight:800;font-size:11px;color:#cfd6e0;background:rgba(20,10,10,.55);padding:2px 7px;border-radius:7px}.ldxCap.ok{color:#7fffb0}
.ldxHinge{flex:0 0 14px;display:flex;gap:22%;justify-content:center;align-items:center;background:linear-gradient(180deg,#7a0a1a,#d8203a 45%,#7a0a1a)}.ldxHinge i{width:16%;height:6px;border-radius:3px;background:rgba(0,0,0,.25)}
.ldxBot{flex:1;min-height:0;display:flex;flex-direction:column;gap:7px;padding:8px 10px calc(env(safe-area-inset-bottom,0px) + 10px);box-sizing:border-box;background:linear-gradient(180deg,#d01a32,#a80e24)}
.ldxLcd{flex:1;min-height:0;display:flex;flex-direction:column;border-radius:10px;border:5px solid #2a2a30;background:linear-gradient(180deg,#123826,#0c2a1c);color:#bff7d6;padding:6px 9px;box-shadow:inset 0 0 18px rgba(0,0,0,.6)}
.ldxHead{display:flex;align-items:center;gap:6px;flex-wrap:wrap;border-bottom:1px dashed rgba(191,247,214,.35);padding-bottom:4px;margin-bottom:4px}.ldxHead b{font-size:19px;color:#eafff2;text-shadow:0 0 6px rgba(127,255,176,.5)}
.ldxTxt{flex:1;min-height:0;overflow:hidden;font-size:13.5px;line-height:1.32}.ldxTxt p{margin:0 0 5px}.ldxTxt b{color:#ffe08a}.ldxTxt .dim{color:#8fd8b0}
.ldxSt{display:grid;grid-template-columns:62px 1fr 30px;gap:5px 7px;align-items:center;margin:4px 0 6px}.ldxSt b{text-align:right;color:#eafff2}
.ldxBarS{height:8px;border-radius:4px;background:rgba(0,0,0,.4);overflow:hidden}.ldxBarS i{display:block;height:100%;background:linear-gradient(90deg,#4ae06a,#bfff6a)}
.ldxTabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;flex:none}
.ldxTabs button{height:30px;border-radius:7px;border:2px solid #0a2a5a;background:linear-gradient(180deg,#5aa8ff,#2a6ad8);color:#fff;font:800 12px Fredoka,sans-serif;letter-spacing:1px;box-shadow:0 3px 0 #0a2a5a}
.ldxTabs button.on{background:linear-gradient(180deg,#bfe4ff,#7ab8ff);color:#0a2a5a;transform:translateY(2px);box-shadow:0 1px 0 #0a2a5a}
.ldxCtl{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;height:96px}
.ldxPad{position:relative;width:96px;height:96px;flex:none}
.ldxPad button,.ldxPad .c{position:absolute;width:32px;height:32px;border:0;background:#24242a;color:#9aa0aa;font-size:13px;box-shadow:0 3px 0 #0a0a0e}
.ldxPad .u{left:32px;top:0;border-radius:6px 6px 0 0}.ldxPad .d{left:32px;top:64px;border-radius:0 0 6px 6px}.ldxPad .l{left:0;top:32px;border-radius:6px 0 0 6px}.ldxPad .r{left:64px;top:32px;border-radius:0 6px 6px 0}.ldxPad .c{left:32px;top:32px;box-shadow:none}
.ldxPad button:active{background:#3a3a44;color:#fff}
.ldxKeys{display:flex;align-items:center;gap:10px}
.ldxRound{width:46px;height:46px;border-radius:50%;border:3px solid #6a4a00;background:radial-gradient(circle at 35% 30%,#fff3b0,#ffcf2a 60%,#c89000);font-size:18px;box-shadow:0 3px 0 #4a3000}.ldxRound.off{filter:grayscale(1) brightness(.8)}
.ldxClose{height:46px;padding:0 16px;border-radius:12px;border:3px solid #2a0a0e;background:linear-gradient(180deg,#3a3a42,#1c1c22);color:#ffe9a8;font:900 14px Fredoka,sans-serif;letter-spacing:1px;box-shadow:0 3px 0 #000}
@media (orientation:landscape){html body #ldxDev{flex-direction:row}.ldxTop{flex:0 0 50%;border-bottom:0;border-right:3px solid #7a0a1a;padding-left:calc(env(safe-area-inset-left,0px) + 10px)}
 .ldxHinge{flex:0 0 14px;flex-direction:column;background:linear-gradient(90deg,#7a0a1a,#d8203a 45%,#7a0a1a)}.ldxHinge i{width:6px;height:16%}.ldxBot{padding-right:calc(env(safe-area-inset-right,0px) + 10px)}
 .ldxCtl{height:84px}.ldxPad{transform:scale(.86);transform-origin:left center}}
@media (max-height:620px) and (orientation:portrait){.ldxBar{height:38px}.ldxLens{width:34px;height:34px}.ldxCtl{height:84px}.ldxPad{transform:scale(.88);transform-origin:left center}}
body:has(#ldxDev.show) #joyzone,body:has(#ldxDev.show) #joy,body:has(#ldxDev.show) #obj,body:has(#ldxDev.show) #menuBtn{visibility:hidden!important}
/* la liste du Lumidex dans la même coque */
html body #pick:has(#pList.dexgrid) .panel{background:linear-gradient(180deg,#e2223a,#b8122a)!important;border:3px solid #6a0a14!important;outline:none!important;box-shadow:0 10px 30px rgba(0,0,0,.6)!important}
html body #pick:has(#pList.dexgrid) #pTitle{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#ffe9a8!important;text-shadow:0 2px 0 #6a0a14;padding-left:48px;min-height:40px;position:relative}
html body #pick:has(#pList.dexgrid) #pTitle::before{content:'';position:absolute;left:0;top:50%;margin-top:-19px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e8fbff 0 10%,#5ac8ff 22%,#1a6ad8 62%,#0a2a6a);border:4px solid #f4f0e8}
.ldxCnt{font-size:12px;font-weight:700;color:#fff;background:rgba(40,0,8,.45);padding:2px 8px;border-radius:8px}.ldxCnt b{color:#ffe08a}
html body #pList.dexgrid{background:linear-gradient(180deg,#123826,#0c2a1c);border:5px solid #2a2a30;border-radius:10px;padding:6px;box-shadow:inset 0 0 18px rgba(0,0,0,.6)}
html body #pList.dexgrid .prow{background:rgba(191,247,214,.07)!important;border:1px solid rgba(191,247,214,.25)!important;color:#bff7d6!important}
html body #pList.dexgrid .prow:not(.dis):active{background:rgba(191,247,214,.2)!important}
html body #pList.dexgrid small{color:#8fd8b0}html body #pList.dexgrid b{color:#eafff2}html body #pList.dexgrid .dxc{color:#7fffb0}html body #pList.dexgrid .dxc.vu{color:#8fd8b0}
html body #pList.dexgrid .prow.dis{opacity:.45}
html body #pick:has(#pList.dexgrid) #pBack{background:linear-gradient(180deg,#3a3a42,#1c1c22)!important;color:#ffe9a8!important;border-color:#000!important}
`;document.head.appendChild(st)}
