/* Interface v2.3 : HUD rangé (quête lisible, bouton balade en bas à droite), menu Équipe et fiche redessinés,
   3 emplacements de sauvegarde en plus de la sauvegarde auto. Chargé après confort.js, avant boucle.js. */

// ---------- HUD : la quête ne passe plus sous la mini-carte ni sous le bouton Réseau
{const so=setObj;setObj=function(){so();const o=$('obj'),t=objText();if(!o)return;o.innerHTML='';if(!t)return;
  const s=document.createElement('span');s.className='ot';s.textContent=t;o.append(s);
  if(o.dataset.last!==t){o.dataset.last=t;o.classList.remove('pulse');void o.offsetWidth;o.classList.add('pulse')}}}
let objT=0;function objOpen(ms){const o=$('obj');if(!o)return;o.classList.add('open');clearTimeout(objT);objT=setTimeout(()=>o.classList.remove('open'),ms)}
{const o=$('obj');o.addEventListener('pointerdown',e=>e.stopPropagation());o.addEventListener('click',e=>{e.stopPropagation();if(player&&!busy&&!B){sfx(880,.05,'triangle',.05);runScript(questScreen)}})}

// ---------- balade auto : bouton en bas à droite, caché pendant les combats
let battleT=-1e9;{const bt=battle;battle=function(...a){battleT=performance.now();const b=$('awBtn');if(b)b.style.display='none';return bt.apply(this,a)}}
awBtnDraw=function(){let b=$('awBtn');if(!b){b=document.createElement('button');b.id='awBtn';b.onclick=e=>{e.stopPropagation();if(AW.on)awStop('Balade auto arrêtée.');else awStart()};b.addEventListener('pointerdown',e=>e.stopPropagation());document.body.appendChild(b)}
 const ctl=$('menuBtn')&&$('menuBtn').style.display!=='none',bh=$('bhud'),fight=!!B||performance.now()-battleT<2500||!!(bh&&bh.style.display&&bh.style.display!=='none');b.style.top='auto';b.style.bottom='calc(132px + env(safe-area-inset-bottom))';b.style.right='14px';b.style.left='auto';b.style.display=!fight&&(AW.on||(ctl&&awCan()))?'block':'none';b.textContent=AW.on?'⏹ Arrêter':'🌿 Balade auto';b.classList.toggle('on',AW.on)};

// ---------- menu Équipe : une carte par Lumon (portrait, niveau, types, PV, objet tenu)
partyRow=function(m){ensureGenes(m);const r=Math.max(0,m.hp/m.mhp),ty=typesOf(m),ko=m.hp<=0,it=m.held&&ITEMS[m.held]?m.held:null,lead=S.party[0]===m;
 return `<span class="tm-por" style="--tc:${TC[ty[0]]}">${iconHTML(m)}${it?`<i class="tm-hold">${ico(it,16)}</i>`:''}</span>
 <span class="tm${ko?' ko':''}"><span class="tm-top"><b class="tm-n">${nm(m)}</b>${GSYM(m)}${m.form?'<span class="tm-f">✦</span>':''}<span class="tm-lv">N.${m.lv}</span></span>
 <span class="tm-mid">${ty.map(t=>`<span class="tm-ty" style="--c:${TC[t]}">${t}</span>`).join('')}${lead?'<span class="tm-lead">En tête</span>':''}${ko?'<span class="tm-kot">K.O.</span>':''}${chips(m)}</span>
 <span class="tm-hp"><span class="tm-bar"><i style="width:${r*100}%;background:${hpCol(r)}"></i></span><span class="tm-hpn">${m.hp}<small>/${m.mhp}</small></span></span>
 ${it?`<span class="tm-it">${ico(it,14)}<span>Tient <b>${ITEMS[it].n}</b></span></span>`:''}</span>`};
{const pl=pickList;pickList=function(t,items,c){const team=/^Ton équipe/.test(t);const p=pl(team?'Ton équipe':t,items,c);const L=$('pList');L.classList.toggle('team',team);
  if(team){const n=S.party.length,ok=S.party.filter(m=>m.hp>0).length,h=document.createElement('div');h.className='tm-head';h.innerHTML=`<span>${n}/6 Lumons · ${ok} en forme</span><span>Touche un Lumon pour sa fiche</span>`;L.prepend(h)}
  p.then(()=>L.classList.remove('team'));return p}}

// ---------- fiche du Lumon : sections claires, objet tenu lisible, boutons rangés
{const ss=statScreen;statScreen=function(m,cl){const p=ss(m,cl),L=$('pList');
  try{L.classList.add('fiche');const sec=(t,el)=>{if(!el)return;const d=document.createElement('div');d.className='fsec';d.textContent=t;el.before(d)};
   const tb=L.querySelector('table');sec('Statistiques',tb&&tb.previousElementSibling);
   const kids=[...L.children],mv=kids.slice(1).find(d=>d.tagName==='DIV'&&d.querySelector('.typ')&&!d.querySelector('table')&&!d.classList.contains('heldBox'));sec('Attaques',mv);
   const hb=L.querySelector('.heldBox');if(hb){sec('Objet tenu',hb);const it=m.held&&ITEMS[m.held]?m.held:null,g=hb.querySelector('.grow');
    g.innerHTML=it?`<b>${ITEMS[it].n}</b><small>${heldEffect(it)}</small>`:`<b class="none">Aucun objet</b><small>Un spéculoos, un sirop ou un boost : il s'en sert tout seul en combat.</small>`;
    const ic=document.createElement('span');ic.className='hico';ic.innerHTML=it?ico(it,30):'🎒';hb.prepend(ic);const bt=$('stHeld');if(bt)bt.textContent=it?'Changer':'Donner'}
   const bts=['stMov','stLead','stRel'].map($).filter(Boolean);if(bts.length){const w=document.createElement('div');w.className='fact';bts[0].before(w);bts.forEach(b=>w.appendChild(b))}
  }catch(e){console.error('fiche',e)}
  return p.then(r=>{L.classList.remove('fiche');return r})}}

// ---------- sauvegardes : l'auto suit l'aventure, 3 emplacements gardent un moment précis
const SLOTK=i=>i?'lumons_slot'+i:'lumons_save';
function slotGet(i){try{return JSON.parse(localStorage.getItem(SLOTK(i)))}catch(e){return null}}
function placeName(id){const n=typeof WMN!=='undefined'&&WMN.find(w=>w.maps.includes(id));return n?n.n:(MAPS[id]&&MAPS[id].room?'un intérieur':'Ardenval')}
function slotMeta(i){const sv=slotGet(i);if(!sv||!sv.S)return null;const s=sv.S,p=(s.party||[])[0];let t=sv.t;if(!i)try{t=+localStorage.getItem('lumons_save_t')||0}catch(e){}
 return{name:s.name||'Dresseur',place:placeName(sv.map),badges:(s.badges||[]).length,lead:p&&p.sp,lv:p?p.lv:0,team:(s.party||[]).length,dex:Object.keys((s.dex||{}).caught||{}).length,t:t||0,obj:sv.obj||''}}
function slotWrite(i){saveGame();const sv={ver:5,S,map:cur.id,x:player.x,z:player.z,dir:player.dir,t:Date.now(),obj:objText()||''};localStorage.setItem(SLOTK(i),JSON.stringify(sv))}
function slotLoad(i){const sv=slotGet(i);if(!sv||!sv.S)return;if(i){const c=Object.assign({},sv);delete c.t;delete c.obj;localStorage.setItem('lumons_save',JSON.stringify(c))}
 localStorage.setItem('lumons_save_t',String(Date.now()));if(player){try{sessionStorage.setItem('lumons_go','1')}catch(e){}$('fade').style.opacity=1;setTimeout(()=>location.reload(),350)}else{hide('svOv');continueGame(loadGame())}}
const svDate=t=>{if(!t)return'';const d=new Date(t);return d.toLocaleDateString('fr-BE',{day:'numeric',month:'short'})+' à '+d.toLocaleTimeString('fr-BE',{hour:'2-digit',minute:'2-digit'})};
function slotCard(i,mode){const M=slotMeta(i),inGame=mode==='jeu',lbl=i?`Emplacement ${i}`:'Sauvegarde auto';
 const por=M&&M.lead&&SP[M.lead]?`<span class="svpor" data-ic="${M.lead}"></span>`:`<span class="svpor">${M?'🎮':'＋'}</span>`;
 const bts=(inGame&&i?`<button class="svbt" data-s="${i}">${M?'Écraser':'Sauvegarder ici'}</button>`:'')+(M&&(i||!inGame)?`<button class="svbt go" data-l="${i}">${i?'Charger':'Continuer'}</button>`:'');
 return `<div class="svc${M?'':' empty'}${i?'':' auto'}"><div class="svtag">${i?'💾':'⟳'} ${lbl}${!i?'<small>suit ton aventure</small>':''}</div>
  <div class="svbody">${por}<div class="grow">${M?`<b>${M.name}</b> <span class="svpl">· ${M.place}</span><div class="svst"><span>🏅 ${M.badges}</span><span>${M.team} Lumon${M.team>1?'s':''}</span><span>Lumidex ${M.dex}</span></div><div class="svt">${svDate(M.t)}</div>${M.obj?`<div class="svo">★ ${M.obj}</div>`:''}`:`<b class="none">Vide</b><div class="svt">${inGame&&i?'Garde ici ce moment de ton aventure.':''}</div>`}</div></div>${bts?`<div class="svb">${bts}</div>`:''}</div>`}
function saveScreen(mode){return new Promise(res=>{let ov=$('svOv');if(!ov){ov=document.createElement('div');ov.id='svOv';ov.className='ov';document.body.appendChild(ov)}
 const draw=()=>{ov.innerHTML=`<div class="panel svp"><div class="svh">Sauvegardes</div><div class="svs">${mode==='jeu'?"La sauvegarde auto suit ton aventure. Les 3 emplacements gardent un moment précis : sauvegarde avant un choix ou une énigme, puis reviens-y pour tenter autre chose.":"Choisis la partie à reprendre."}</div>
  <div class="svl">${[0,1,2,3].map(i=>slotCard(i,mode)).join('')}</div><button class="btn alt" id="svX">Retour</button></div>`;
  ov.querySelectorAll('.svpor[data-ic]').forEach(e=>{const ic=monIcon(e.dataset.ic);if(ic)e.innerHTML=`<img src="${ic[0]}" alt="">`});
  $('svX').onclick=()=>{hide('svOv');res()};
  let armed=null;const arm=(b,txt,fn)=>{if(armed===b){fn();return}if(armed)armed.click&&draw();armed=b;b.dataset.t0=b.textContent;b.textContent=txt;b.classList.add('warn');sfx(520,.06,'triangle',.06);setTimeout(()=>{if(armed===b){armed=null;b.textContent=b.dataset.t0;b.classList.remove('warn')}},3500)};
  ov.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const i=+b.dataset.s,go=()=>{slotWrite(i);sfx(784,.1,'triangle',.1);sfx(1175,.18,'triangle',.1);toast('card',`Sauvegardé dans l'emplacement ${i}.`);draw()};if(slotGet(i))arm(b,'Sûr ? Touche encore',go);else go()});
  ov.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const i=+b.dataset.l;if(mode==='jeu')arm(b,'Charger ? Touche encore',()=>slotLoad(i));else slotLoad(i)})};
 draw();show('svOv')})}
// menu : tuile Sauvegardes à côté du Labo ADN
menuTiles=async function(pl,items,cancel){const T=[['team','Lumons','Ton équipe'],['bag','Sac','Tes objets'],['dex','Lumidex',`${Object.keys(S.dex.caught).length}/${Object.keys(S.dex.seen).length} capturés`],['card','Dresseur','Ta carte'],['gallery','Galerie','En 3D'],['map','Carte','Ardenval'],['gear','Options','Son, voix, combat'],['card','Quêtes','Journal'],['badge','Succès',`${Object.keys(S.ach||{}).length}/${Object.keys(ACH).length}`],['liens','Liens','Tes proches']];
 const tile=(ic,l,s,emo)=>`<span class="tico">${emo||ico(ic,34)}</span><b>${l}</b>${s?`<small>${s}</small>`:''}`,used=[1,2,3].filter(i=>slotGet(i)).length;
 for(;;){const its=items.map((it,i)=>i<T.length?{html:tile(...T[i]),dis:it.dis}:{html:tile('team',riding?'À pied':nm(laika()),riding?'Descendre':'Monter dessus'),dis:it.dis});
  its.push({html:tile('','Labo ADN','Arbres, fusions','🧬')},{html:tile('','Sauvegardes',`Auto + ${used}/3`,'💾')});
  const p=pl('Menu',its,cancel);$('pList').classList.add('tiles');const i=await p;$('pList').classList.remove('tiles');
  if(i===items.length){await adnScreen();continue}if(i===items.length+1){await saveScreen('jeu');continue}return i}};
// écran titre : bouton « Sauvegardes » ; après un chargement en jeu, la partie reprend toute seule
(function(){let go=null;try{go=sessionStorage.getItem('lumons_go');sessionStorage.removeItem('lumons_go')}catch(e){}
 const iv=setInterval(()=>{const bn=$('bNew'),bc=$('bCont');if(!bn||bn.style.display!=='inline-block')return;clearInterval(iv);
  if(go){const sv=loadGame();if(sv&&sv.S){continueGame(sv);return}}
  if([1,2,3].some(i=>slotGet(i))&&!$('bSlots')){const b=document.createElement('button');b.id='bSlots';b.className='btn alt';b.textContent='Sauvegardes';b.onclick=()=>saveScreen('titre');bc.after(b)}},120);
 document.addEventListener('pointerdown',()=>{try{if(typeof AC!=='undefined'&&AC)audioInit()}catch(e){}},{capture:true})})();

(function(){const st=document.createElement('style');st.textContent=`
#obj{box-sizing:border-box;top:calc(104px + env(safe-area-inset-top))!important;left:10px!important;right:10px!important;width:auto!important;max-width:none!important;white-space:normal!important;text-overflow:clip!important;padding:6px 12px 6px 10px!important;border-radius:14px!important;font-size:13px!important;line-height:1.3;color:#ffe9a8!important;z-index:26!important;cursor:pointer}
#obj .ot::before{content:'★ ';color:#ffd84a}#obj .ot{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#obj::after{content:'›';position:absolute;right:10px;top:50%;transform:translateY(-50%);color:#ffd84a;font-weight:700}#obj{padding-right:24px!important}
#obj.pulse{animation:objp 1.2s 2}@keyframes objp{50%{box-shadow:0 0 18px rgba(255,216,74,.9)}}
#netBtn{top:auto!important;bottom:calc(184px + env(safe-area-inset-bottom))!important;left:auto!important;right:14px!important;font-size:13px!important;padding:5px 9px!important}
#hint{top:calc(206px + env(safe-area-inset-top))!important}#toast{top:calc(160px + env(safe-area-inset-top))!important}
#awBtn{top:auto!important;bottom:calc(132px + env(safe-area-inset-bottom));right:14px!important;font-size:13px!important;padding:8px 12px!important}
#pList.team .prow{gap:12px;padding:8px 12px 8px 8px;border-radius:16px;align-items:center}
.tm-head{display:flex;justify-content:space-between;font-size:12px;color:#8a7aaa;padding:0 4px 2px}
.tm-por{position:relative;flex:none;width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,color-mix(in srgb,var(--tc) 32%,transparent),transparent 72%);border:2px solid color-mix(in srgb,var(--tc) 55%,#2a2240)}
.tm-por .micon{width:48px;height:48px}.tm-hold{position:absolute;right:-5px;bottom:-4px;width:24px;height:24px;border-radius:50%;background:#16121f;border:2px solid #ffd84a;display:flex;align-items:center;justify-content:center;box-shadow:0 0 6px rgba(255,216,74,.6)}
.tm{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.tm-top{display:flex;align-items:baseline;gap:2px}.tm-n{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tm-f{color:#ffd84a;margin-left:3px}.tm-lv{margin-left:auto;font-weight:700;font-size:13px;color:#3ef0ff;padding-left:8px}
.tm-mid{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.tm-ty{font-size:11px;font-weight:600;padding:1px 8px;border-radius:999px;color:#fff;background:color-mix(in srgb,var(--c) 70%,#000);border:1px solid var(--c)}
.tm-lead{font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid #ffd84a;color:#ffd84a}.tm-kot{font-size:11px;font-weight:700;padding:1px 8px;border-radius:999px;background:#5a1a22;color:#ffb0bc}
.tm-mid .chip{font-size:11px;padding:1px 6px}
.tm-hp{display:flex;align-items:center;gap:8px}.tm-bar{flex:1;height:7px;border-radius:4px;background:#2a2240;overflow:hidden}.tm-bar i{display:block;height:100%;border-radius:4px}
.tm-hpn{font-size:13px;font-weight:600;min-width:52px;text-align:right}.tm-hpn small{color:#8a7aaa;font-weight:400}
.tm-it{display:flex;align-items:center;gap:5px;font-size:12px;color:#d9cfee}.tm-it b{color:#ffd84a;font-weight:600}
.tm.ko .tm-n{color:#b9add6}.prow:has(.tm.ko) .tm-por{filter:grayscale(1);opacity:.6}
#pList.fiche .fsec{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#8a7aaa;text-align:left;margin:12px 0 4px;padding-bottom:3px;border-bottom:1px solid #2a2240}
#pList.fiche .heldBox{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid #3a2f55;border-radius:14px;background:#17122a;margin:2px 0 6px;text-align:left}
#pList.fiche .heldBox .hico{width:40px;height:40px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid #ffd84a;background:#100c1a;font-size:20px}
#pList.fiche .heldBox .grow{display:flex;flex-direction:column;gap:2px}#pList.fiche .heldBox .grow b{color:#ffd84a}#pList.fiche .heldBox .grow b.none{color:#b9add6}#pList.fiche .heldBox small{color:#b9add6;font-size:12px;line-height:1.3}
#pList.fiche .heldBox .btn{padding:7px 12px;font-size:14px;flex:none}
#pList.fiche .fact{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-top:12px}#pList.fiche .fact .btn{flex:1 1 auto;padding:8px 10px;font-size:14px;margin:0}
#svOv{z-index:32}.svp{width:min(94vw,460px);max-height:88vh;display:flex;flex-direction:column}.svh{font-weight:700;font-size:20px;text-align:center}
.svs{font-size:12px;color:#b9add6;text-align:center;margin:4px 6px 10px;line-height:1.35}.svl{flex:1;overflow:auto;display:flex;flex-direction:column;gap:8px;min-height:0;padding:2px}
.svc{border:1px solid #3a2f55;border-radius:16px;background:#17122a;padding:8px 10px;text-align:left}.svc.auto{border-color:#3ef0ff55;background:linear-gradient(180deg,rgba(62,240,255,.07),#17122a)}.svc.empty{border-style:dashed;background:transparent}
.svtag{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8a7aaa;margin-bottom:6px}.svtag small{text-transform:none;letter-spacing:0;margin-left:6px;color:#3ef0ff}
.svbody{display:flex;gap:10px;align-items:center}.svpor{width:48px;height:48px;flex:none;border-radius:50%;border:2px solid #3a2f55;background:#100c1a;display:flex;align-items:center;justify-content:center;font-size:20px;color:#8a7aaa}.svpor img{width:42px;height:42px;object-fit:contain}
.svbody b{font-size:15px}.svbody b.none{color:#8a7aaa;font-weight:500}.svpl{color:#d9cfee;font-size:13px}.svst{display:flex;gap:8px;font-size:12px;color:#b9add6;margin-top:2px}
.svt{font-size:11px;color:#8a7aaa;margin-top:2px}.svo{font-size:12px;color:#ffe9a8;margin-top:3px;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.svb{display:flex;gap:6px;justify-content:flex-end;margin-top:8px}.svbt{font:600 13px 'Fredoka',sans-serif;padding:7px 12px;border-radius:12px;border:2px solid #3a2f55;background:#1d1730;color:#efe8ff;cursor:pointer}
.svbt.go{border-color:#3ef0ff;color:#3ef0ff}.svbt.warn{border-color:#ffd84a;color:#ffd84a;background:rgba(255,216,74,.1)}
#svOv #svX{align-self:center;margin-top:10px}
#bSlots{margin-left:6px}`;document.head.appendChild(st)})();
