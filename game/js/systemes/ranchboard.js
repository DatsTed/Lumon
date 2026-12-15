/* ---- v3.5 : Tableau de l'élevage (Ranch du Pays de Herve) ----
   Un seul écran, sans défilement : les deux enclos (Lumons, ♂/♀, entente en cœurs, progression vers le prochain œuf, œuf à ramasser,
   pommes), la couveuse (4 places, pas restants, éclosion), les œufs portés (3 places), les objets d'élevage.
   « Confier » ouvre un choix en tuiles dans le même écran (Laïka grisée, aperçu de l'entente avec le 1er choisi).
   Ouvert par Mariette (1er choix) et par le panneau du Ranch. Les anciens menus (enclos, couveuse) restent pour les Maisons des Lumons. */
const RB={res:null,pick:null,k:0,sel:[]};
function rbEgg(e,big){const sp=SP[e.sp],t=sp?sp.t[0]:'Normal',c=TC[t]||'#ccc',r=e.total?Math.max(0,Math.min(1,1-e.left/e.total)):0,ok=e.left<=0,know=S.bag&&S.bag.carnet&&sp;
 return `<div class="rbEgg${ok?' pret':''}${big?' big':''}"><i class="rbShell" style="--ec:${c}"></i><div class="rbProg"><i style="width:${Math.round(r*100)}%"></i></div><small>${ok?'Prêt !':know?`${sp.n} · ${e.left} pas`:`${Math.round(r*100)} %`}</small></div>`}
function rbIcon(m){return m?`<span class="pcbIc" data-ic="${m.sp}" data-fm="${m.form||''}"></span>`:''}
function rbHearts(c){return c===2?'<b class="rbH">♥♥</b> Ils s\'adorent':c===1?'<b class="rbH">♥</b> Ils s\'entendent bien':'<b class="rbH no">✕</b> Pas d\'œuf possible'}
function rbPen(P,k){const N='Enclos '+(k?'B':'A'),c=P.mons.length===2?compat(P.mons[0],P.mons[1]):0,per=P.boost?50:100,pr=c?(P.steps%per)/per:0;
 const slot=m=>m?`<div class="rbMon">${rbIcon(m)}<b>${nm(m)}</b><small>${m.gender==='m'?'<i class="m">♂</i>':m.gender==='f'?'<i class="f">♀</i>':''} N.${m.lv}</small></div>`:'<div class="rbMon vide"><span>vide</span></div>';
 return `<div class="rbPen"><div class="rbT"><b>${N}</b>${P.boost?'<span class="rbTag">🍎 pommes</span>':''}</div><div class="rbDuo">${slot(P.mons[0])}${slot(P.mons[1])}</div>
  <div class="rbC">${P.mons.length===2?rbHearts(c):'Confie un ♂ et une ♀'}</div>
  ${P.egg?`<button class="rbBtn or" data-a="egg" data-k="${k}">🥚 Ramasser l'œuf</button>`:`<div class="rbNext"><span>Prochain œuf</span><div class="rbProg"><i style="width:${Math.round(pr*100)}%"></i></div></div>`}
  <div class="rbRow">${P.mons.length?`<button class="rbBtn" data-a="take" data-k="${k}">Reprendre</button><button class="rbBtn" data-a="apple" data-k="${k}"${!S.bag.pommes||P.boost?' disabled':''}>🍎 ${S.bag.pommes||0}</button>`:`<button class="rbBtn or" data-a="give" data-k="${k}">Confier deux Lumons</button>`}</div></div>`}
function rbRender(){const O=$('rbOv');if(!O)return;const R=ranchS(),eggs=S.eggs||[];
 if(RB.pick!=null){const k=RB.pick,first=RB.sel[0];
  O.innerHTML=`<div class="rbWrap"><div class="rbHead"><b>Enclos ${k?'B':'A'} · choisis ${RB.sel.length?'le 2e':'le 1er'} Lumon</b><button class="rbX" id="rbBack">‹</button></div>
   <div class="rbPick">${S.party.map((m,i)=>{const dis=m.sp.startsWith('laik')||RB.sel.includes(m),c=first&&!dis?compat(first,m):-1;
    return `<button class="rbPm${dis?' dis':''}${RB.sel.includes(m)?' on':''}" data-i="${i}"${dis?' disabled':''}>${rbIcon(m)}<b>${nm(m)}</b><small>${m.gender==='m'?'♂':m.gender==='f'?'♀':'—'} N.${m.lv}</small>${c>=0?`<em class="c${c}">${c===2?'♥♥':c===1?'♥':'✕'}</em>`:''}${m.sp.startsWith('laik')?'<em>reste avec toi</em>':''}</button>`}).join('')}</div>
   <div class="rbTip">${first?`Avec ${nm(first)} : ♥♥ même famille, ♥ un type en commun, ✕ pas d'œuf.`:'Un mâle et une femelle. Laïka ne quitte jamais ton équipe.'}</div></div>`;
  O.querySelector('#rbBack').onclick=()=>{RB.pick=null;RB.sel=[];rbRender()};
  O.querySelectorAll('.rbPm:not(.dis)').forEach(b=>b.onclick=()=>rbChoose(+b.dataset.i));pcbFill(O);return}
 O.innerHTML=`<div class="rbWrap"><div class="rbHead"><b>🐄 Élevage · Ranch du Pays de Herve</b><button class="rbX" id="rbX">✕</button></div>
  <div class="rbPens">${rbPen(R.pens[0],0)}${rbPen(R.pens[1],1)}</div>
  <div class="rbBox"><div class="rbT"><b>Couveuse</b><small>${R.couv.length}/4 · avance à chaque pas, où que tu sois</small></div>
   <div class="rbEggs">${[0,1,2,3].map(i=>R.couv[i]?`<button class="rbSlot" data-a="couv" data-i="${i}">${rbEgg(R.couv[i])}</button>`:'<div class="rbSlot vide"></div>').join('')}</div>
   <div class="rbRow"><button class="rbBtn" data-a="dep"${!eggs.length||R.couv.length>=4?' disabled':''}>⬇ Déposer un œuf</button><button class="rbBtn" data-a="rep"${!R.couv.length||eggs.length>=3?' disabled':''}>⬆ Reprendre</button></div></div>
  <div class="rbBox"><div class="rbT"><b>Sur toi</b><small>${eggs.length}/3 · ils éclosent en marchant</small></div>
   <div class="rbEggs three">${[0,1,2].map(i=>eggs[i]?`<div class="rbSlot">${rbEgg(eggs[i])}</div>`:'<div class="rbSlot vide"></div>').join('')}</div></div>
  <div class="rbItems">${[['pommes','🍎','œuf 2× plus vite'],['fromage','🧀','4 IV hérités'],['couverture','🧶','éclosion plus rapide'],['carnet','📒','espèce et pas']].map(([k,e,t])=>`<span class="${S.bag[k]?'on':''}">${e} <small>${t}</small></span>`).join('')}</div>
  <div class="rbMsg" id="rbMsg"></div></div>`;
 O.querySelector('#rbX').onclick=()=>{O.classList.remove('show');const r=RB.res;RB.res=null;try{refreshFollower();ranchRefresh()}catch(e){}r&&r()};
 O.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>rbAct(b.dataset.a,+(b.dataset.k||0),+(b.dataset.i||0)));pcbFill(O)}
function rbMsg(t,bad){const el=$('rbMsg');if(el){el.textContent=t;el.className='rbMsg'+(bad?' bad':'')}}
async function rbBehind(fn){const O=$('rbOv');O.classList.add('behind');try{await fn()}finally{O.classList.remove('behind');rbRender()}}
function rbChoose(i){const m=S.party[i];if(!m)return;RB.sel.push(m);sfx(1046,.03,'square',.04);
 if(RB.sel.length<2){rbRender();return}
 const k=RB.pick,P=ranchS().pens[k],pick=RB.sel.slice();RB.pick=null;RB.sel=[];
 if(S.party.length-2<1){rbRender();rbMsg('Il faut garder au moins un Lumon avec toi.',true);return}
 S.party=S.party.filter(x=>!pick.includes(x));P.mons=pick;P.steps=0;sfx(523,.1);rbRender();rbMsg(`${pick.map(nm).join(' et ')} entrent dans l'enclos. ${compatTxt(pick)}`)}
async function rbAct(a,k,i){const R=ranchS(),P=R.pens[k];sfx(880,.04,'square',.04);
 if(a==='give'){if(S.party.length<3){rbMsg("Garde au moins un Lumon : il t'en faut trois ou plus pour en confier deux.",true);return}RB.pick=k;RB.sel=[];rbRender();return}
 if(a==='take'){const where=P.mons.map(m=>receiveMon(m));const n=P.mons.map(nm).join(' et ');P.mons=[];P.steps=0;P.boost=0;rbRender();rbMsg(where.includes('box')?`${n} : équipe pleine, envoyé(s) au PC.`:`${n} reviennent dans ton équipe.`);return}
 if(a==='apple'){if(!S.bag.pommes||P.boost)return;S.bag.pommes--;P.boost=1;rbRender();rbMsg('Des pommes de Herve dans l\'enclos : le prochain œuf viendra deux fois plus vite.');return}
 if(a==='egg'){const r=ranchGiveEgg(P.egg);if(!r){rbMsg('Tu portes déjà 3 œufs et la couveuse est pleine.',true);return}P.egg=null;sfx(784,.15);sfx(1046,.25);rbRender();rbMsg(r==='sac'?'Œuf ramassé : marche pour le faire éclore !':'Œuf déposé dans la couveuse.');return}
 if(a==='dep'){const e=(S.eggs||[]).shift();if(e&&R.couv.length<4){R.couv.push(e);rbRender();rbMsg('Œuf déposé sous la lampe de la couveuse.')}return}
 if(a==='rep'){if(R.couv.length&&(S.eggs||[]).length<3){const j=R.couv.findIndex(e=>e.left>0);S.eggs.push(R.couv.splice(j<0?0:j,1)[0]);rbRender();rbMsg('Œuf repris : il éclora en marchant.')}return}
 if(a==='couv'){const e=R.couv[i];if(!e)return;if(e.left>0){rbMsg(eggHint(e).replace(/<[^>]+>/g,''));return}
  if(S.party.length>=6){rbMsg("L'œuf est prêt, mais ton équipe est pleine : range un Lumon au PC.",true);return}
  R.couv.splice(i,1);await rbBehind(()=>hatch(e));return}}
function ranchBoard(){return new Promise(res=>{let O=$('rbOv');if(!O){O=document.createElement('div');O.id='rbOv';O.className='ov';document.body.appendChild(O)}
 Object.assign(RB,{res,pick:null,sel:[]});rbRender();O.classList.add('show');sfx(660,.05,'triangle',.05)})}
// Mariette : « Le tableau de l'élevage » en premier ; un panneau au Ranch l'ouvre aussi
{const mt=marietteTalk;marietteTalk=async function(){if(!F().ranch)return mt.apply(this,arguments);const M='Fermière Mariette',R=ranchS();
  if(R.attente.length){const e=R.attente[0];const r=ranchGiveEgg(e);if(r){R.attente.shift();await say(M,"Tiens, je t'avais gardé un œuf ! "+(r==='sac'?"Le voilà.":"Je l'ai mis dans la couveuse de la ferme."))}}
  const n=R.pens.filter(p=>p.egg).length;const c=await choose(M,n?`Il y a ${n>1?'des œufs':'un œuf'} pour toi ! On regarde le tableau de l'élevage ?`:"Qu'est-ce que je peux faire pour toi, mon petit ?",["Le tableau de l'élevage",'Comment ça marche ?','Rien']);
  if(c===0)return ranchBoard();if(c!==1)return say(M,"Allez, va. Et ne laisse pas ta chienne courir après les Moulinet.");
  await say(M,"Un mâle et une femelle de la même famille : ils s'adorent, l'œuf vient vite. Juste un type en commun : ça marche aussi, mais c'est plus lent. Les Lumons uniques et les fusions ne font jamais d'œufs.");
  await say(M,"Le petit hérite de 3 IV de ses parents (4 avec le Fromage de Herve), et souvent de leur nature. Des pommes dans l'enclos, et le prochain œuf arrive deux fois plus vite.")}}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{if(typeof RANCH!=='undefined'&&RANCH){const p=freeTile(RANCH,[[12,11],[14,11],[12,12],[14,12],[11,11]]);
  if(p){signPost(RANCH.group,RANCH,p[0],p[1],true);setSolid(RANCH,p[0],p[1]);RANCH.signs[p[0]+','+p[1]]=async()=>{if(!F().ranch)return say('',"« Tableau de l'élevage — demandez à Mariette. »");return ranchBoard()}}}}catch(e){console.error('tableau ranch',e)}return r}}
{const st=document.createElement('style');st.textContent=`
#rbOv{position:fixed;inset:0;z-index:35;display:none;align-items:center;justify-content:center;background:rgba(10,6,4,.78)}#rbOv.show{display:flex}#rbOv.behind{visibility:hidden}
.rbWrap{box-sizing:border-box;width:min(98vw,440px);max-height:98vh;display:flex;flex-direction:column;gap:6px;padding:9px;color:#3a2614;font-size:12.5px;
 background:linear-gradient(180deg,#f4e4c4,#e2cc9e);border:3px solid #6a4a22;border-radius:16px;outline:2px dashed rgba(120,80,30,.4);outline-offset:-8px;box-shadow:0 10px 30px rgba(0,0,0,.6)}
.rbHead{display:flex;align-items:center;gap:6px}.rbHead>b{flex:1;font-size:15px;color:#5a2a0a}
.rbX{border:0;background:#6a2a1a;color:#fff;border-radius:50%;width:32px;height:32px;font-size:16px;font-weight:900;flex:none}
.rbPens{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.rbPen,.rbBox{background:rgba(255,255,255,.55);border:2px solid #b08a50;border-radius:12px;padding:6px;display:flex;flex-direction:column;gap:4px}
.rbPen{background:linear-gradient(180deg,rgba(150,200,110,.35),rgba(255,255,255,.5))}
.rbT{display:flex;align-items:baseline;gap:6px}.rbT b{font-size:13.5px;color:#4a2a0a}.rbT small{color:#7a5a30;font-size:11px}
.rbTag{font-size:10.5px;background:#c8402a;color:#fff;border-radius:8px;padding:0 5px}
.rbDuo{display:grid;grid-template-columns:1fr 1fr;gap:4px}
.rbMon{display:flex;flex-direction:column;align-items:center;background:#fffaf0;border:1.5px solid #c8a870;border-radius:9px;padding:2px;min-height:68px;text-align:center}
.rbMon .pcbIc{width:40px;height:40px;flex:none}.rbMon b{font-size:11px;line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rbMon small{font-size:10px;color:#7a5a30}
.rbMon i{font-style:normal;font-weight:900}.rbMon i.m{color:#2a7ad8}.rbMon i.f{color:#d83a7a}.rbMon.vide{justify-content:center;border-style:dashed;color:#a88a5a}
.rbC{font-size:11px;text-align:center;min-height:15px}.rbH{color:#e0405a;font-size:13px}.rbH.no{color:#8a7a6a}
.rbNext{display:flex;align-items:center;gap:5px;font-size:10.5px;color:#7a5a30}.rbNext .rbProg{flex:1}
.rbProg{height:7px;border-radius:4px;background:rgba(90,60,30,.25);overflow:hidden}.rbProg i{display:block;height:100%;background:linear-gradient(90deg,#f6c80f,#7fd04a)}
.rbRow{display:flex;gap:4px}.rbRow .rbBtn{flex:1}
.rbBtn{min-height:34px;border-radius:9px;border:2px solid #6a4a22;background:linear-gradient(180deg,#8a6038,#5a3a1c);color:#ffe9c0;font:800 11.5px Fredoka,sans-serif;box-shadow:0 2px 0 #3a2410;padding:0 4px}
.rbBtn.or{background:linear-gradient(180deg,#ffe066,#e0a020);color:#3a1a06;border-color:#7a4a06}.rbBtn:disabled{opacity:.4}
.rbEggs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}.rbEggs.three{grid-template-columns:repeat(3,1fr)}
.rbSlot{min-height:70px;border-radius:10px;border:2px solid #c8a870;background:#fffaf0;padding:3px;display:flex;align-items:center;justify-content:center}.rbSlot.vide{border-style:dashed;background:rgba(255,255,255,.3)}
button.rbSlot{font:inherit;color:inherit}
.rbEgg{display:flex;flex-direction:column;align-items:center;gap:2px;width:100%}.rbEgg small{font-size:9.5px;color:#7a5a30;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.rbShell{width:28px;height:36px;border-radius:50% 50% 46% 46%/58% 58% 42% 42%;background:radial-gradient(circle at 30% 28%,#fff 0 12%,transparent 13%),radial-gradient(circle at 66% 62%,var(--ec) 0 14%,transparent 15%),radial-gradient(circle at 34% 72%,var(--ec) 0 10%,transparent 11%),linear-gradient(180deg,#fffdf4,#efe4c8);border:2px solid #8a6a3a}
.rbEgg.pret .rbShell{animation:rbWob .5s ease-in-out infinite alternate;box-shadow:0 0 10px #ffd84a}.rbEgg.pret small{color:#c86a00;font-weight:900}
@keyframes rbWob{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
.rbEgg .rbProg{width:86%}
.rbItems{display:grid;grid-template-columns:1fr 1fr;gap:3px 6px;font-size:11px}.rbItems span{opacity:.38}.rbItems span.on{opacity:1}.rbItems small{color:#7a5a30}
.rbMsg{min-height:16px;text-align:center;font-size:11.5px;color:#5a3a10;font-weight:700}.rbMsg.bad{color:#b8301a}
.rbPick{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.rbPm{position:relative;display:flex;flex-direction:column;align-items:center;min-height:96px;border-radius:12px;border:2px solid #c8a870;background:#fffaf0;font:inherit;color:inherit;padding:4px}
.rbPm .pcbIc{width:48px;height:48px}.rbPm b{font-size:12px}.rbPm small{font-size:11px;color:#7a5a30}.rbPm.on{border-color:#e0a020;box-shadow:0 0 0 2px #ffd84a}.rbPm.dis{opacity:.45}
.rbPm em{position:absolute;top:3px;right:5px;font-style:normal;font-weight:900;font-size:12px}.rbPm em.c2,.rbPm em.c1{color:#e0405a}.rbPm em.c0{color:#8a7a6a}
.rbTip{font-size:11.5px;text-align:center;color:#5a3a10}
@media (max-height:640px){.rbWrap{gap:4px;padding:7px}.rbMon{min-height:60px}.rbMon .pcbIc{width:34px;height:34px}.rbSlot{min-height:60px}}
@media (orientation:landscape){.rbWrap{width:min(98vw,860px);display:grid;grid-template-columns:1.25fr 1fr;grid-template-areas:"h h" "p c" "p s" "i m"}.rbHead{grid-area:h}.rbPens{grid-area:p}
 .rbBox:nth-of-type(1){grid-area:c}.rbItems{grid-area:i}.rbMsg{grid-area:m}}
`;document.head.appendChild(st)}
