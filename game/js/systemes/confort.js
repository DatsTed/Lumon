/* ---- Confort de jeu (v2.1) ----
   1. Combat automatique et vitesse ×1 / ×2 / ×3 (boutons dans le combat, et Options > Combat).
   2. Sac de combat rangé par poches : Lumisphères, Soins, Boosts.
   3. Objets tenus : un Lumon garde un soin, un spéculoos ou un boost, et s'en sert tout seul en combat.
   4. Expérience à la capture (autant que si on l'avait battu).
   5. Menu principal en tuiles, Options rangées par sections.
   6. Labo ADN : arbre généalogique de chaque Lumon et simulateur de fusion.
   7. Voix parlées : les personnages lisent leurs répliques avec la voix de synthèse de l'appareil. */
if(OPT.bspd==null)OPT.bspd=1;if(OPT.bauto==null)OPT.bauto=0;
(function(){const st=document.createElement('style');st.textContent=`
#autoBar{position:absolute;right:10px;top:40%;display:flex;flex-direction:column;gap:6px;pointer-events:auto;z-index:3}
#autoBar button{font:700 13px 'Fredoka',sans-serif;min-width:58px;padding:7px 8px;border-radius:12px;border:2px solid #3a2f55;background:rgba(14,10,24,.88);color:#b9add6;cursor:pointer}
#autoBar button.on{border-color:#3fe08a;color:#3fe08a;box-shadow:0 0 10px rgba(63,224,138,.45)}
#autoBar button.hold{border-color:#ffd84a;color:#ffd84a}
#bMenu .autoInfo{grid-column:1/-1;text-align:center;color:#3fe08a;font-weight:600;padding:4px 0}
.prow.dis:has(.hdr){opacity:1;background:none!important;border:none!important;box-shadow:none!important;padding:10px 4px 0;margin:2px 0 0;cursor:default;animation:none}
.prow .hdr{color:#3ef0ff;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:12px}
#pList.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:4px}
#pList.tiles .prow{flex-direction:column;justify-content:center;text-align:center;gap:4px;margin:0;padding:12px 4px;min-height:92px}
#pList.tiles .prow b{font-size:15px}#pList.tiles .prow small{font-size:11px;line-height:1.2}
#pList.tiles .tico{font-size:30px;line-height:1}#pList.tiles .tico img,#pList.tiles .tico svg{width:34px;height:34px}
.btabs{display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin-bottom:4px}
.btabs span{padding:4px 10px;border-radius:999px;border:2px solid #3a2f55;font-size:13px;cursor:pointer;color:#b9add6}
.btabs span.on{border-color:#3ef0ff;color:#3ef0ff;background:rgba(62,240,255,.12)}
.heldBox{display:flex;align-items:center;gap:8px;flex-wrap:wrap;text-align:left;margin:8px 0;padding:8px;border:1px dashed #3a2f55;border-radius:10px;font-size:13px}
.heldBox .grow{flex:1;min-width:140px}
.adn{text-align:left;font-size:13px}.adn h4{margin:10px 0 4px;color:#3ef0ff;font-size:13px;letter-spacing:.06em;text-transform:uppercase}
.adn .tree{display:flex;flex-direction:column;align-items:center;gap:2px}
.adn .gen{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.adn .nd{display:flex;flex-direction:column;align-items:center;min-width:74px;padding:4px;border-radius:10px;border:1px solid #3a2f55;background:rgba(255,255,255,.03);font-size:12px}
.adn .nd.me{border-color:#ffd84a;box-shadow:0 0 8px rgba(255,216,74,.35)}.adn .nd.unk{opacity:.5}
.adn .ar{color:#8a7aaa;font-size:14px;line-height:1}
.adn .strand{display:grid;grid-template-columns:auto 1fr 1fr;gap:3px 8px;align-items:center}
.adn .al{padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.06);text-align:center}
.adn .al.a{border-left:3px solid #ff6a7a}.adn .al.b{border-left:3px solid #3ef0ff}
.adn .sw{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:middle;border:1px solid #0006}
.adn .prev{display:flex;gap:6px;justify-content:center}.adn .prev .micon{width:84px;height:84px}
`;document.head.appendChild(st)})();

/* ================= 1. Combat auto et vitesse ================= */
let AUTO_WAIT=null;
function autoBarDraw(){const a=$('abAuto'),s=$('abSpd');if(!a)return;const hold=B&&B.noAuto&&OPT.bauto;a.textContent=hold?'AUTO ⏸':'AUTO';a.className=OPT.bauto?(hold?'hold':'on'):'';s.textContent='×'+(OPT.bspd||1);s.className=OPT.bspd>1?'on':''}
function autoBar(){if(!$('autoBar')){const el=document.createElement('div');el.id='autoBar';el.innerHTML='<button id="abAuto" title="Combat automatique"></button><button id="abSpd" title="Vitesse du combat"></button>';$('bhud').appendChild(el);
  const stop=e=>e.stopPropagation();el.addEventListener('pointerdown',stop);
  $('abAuto').onclick=()=>{if(OPT.bauto&&B&&B.noAuto)B.noAuto=0;else OPT.bauto=OPT.bauto?0:1;saveOpt();autoBarDraw();blip();if(OPT.bauto&&AUTO_WAIT)AUTO_WAIT()};
  $('abSpd').onclick=()=>{OPT.bspd=(OPT.bspd||1)%3+1;saveOpt();autoBarDraw();blip()}}autoBarDraw()}
// meilleure attaque pour le combat auto : puissance × efficacité × bonus de type × précision ; un statut ou un boost au début si c'est utile
function autoMove(){const me=B.me,f=foeM();let best=-1,bs=-1;
 me.moves.forEach((x,i)=>{if(x.pp<=0)return;const v=MV[x.id];let s=1;
  if(v.p){s=v.p*effOf(v.t,typesOf(f))*(typesOf(me).includes(v.t)?1.5:1)*((v.a||100)/100)*(v.hc?1.1:1)}
  else if(v.st)s=f.status?0:28;
  else if(v.fx){const[st,amt,who]=v.fx;const tg=who==='self'?B.st.p:B.st.f;s=(B.turn||1)<=2&&Math.abs(tg[st]||0)<2?18:0}
  if(s>bs){bs=s;best=i}});return best}
act=function(){if(B&&B.camP&&camera.position.distanceTo(B.camP)>.05){camHome(350)}$('bhud').classList.remove('cine');autoBar();
 if(B.wild&&!S.dex.caught[foeM().sp]&&OPT.bauto&&B.noAuto==null){B.noAuto=1;autoBarDraw()}else if(B.noAuto==null)B.noAuto=0;
 return new Promise(res=>{let done=false,tm=null;const fin=v=>{if(done)return;done=true;AUTO_WAIT=null;clearTimeout(tm);res(v)};
  const main=()=>{if(done)return;AUTO_WAIT=null;
   if(OPT.bauto&&!B.noAuto){bMenu(`<div class="autoInfo">⚙ Combat auto ×${OPT.bspd||1}…</div><button class="btn alt" id="aStop" style="grid-column:1/-1">Reprendre la main</button>`);
    $('aStop').onclick=()=>{clearTimeout(tm);OPT.bauto=0;saveOpt();autoBarDraw();main()};
    tm=setTimeout(()=>{if(!done&&OPT.bauto&&!B.noAuto){bMenu();fin({k:'move',i:autoMove()})}},650/VIT());return}
   bMenu(`${B.noAuto&&OPT.bauto?'<div class="autoInfo" style="color:#ffd84a">Nouveau Lumon : le combat auto attend tes ordres (touche AUTO pour le relancer).</div>':''}<button class="btn" id="a1">Attaque</button><button class="btn alt" id="a2">Sac</button><button class="btn alt" id="a3">Lumons</button><button class="btn alt" id="a4">Fuite</button>`);
   AUTO_WAIT=()=>{if(!done&&OPT.bauto&&!B.noAuto)main()};
   $('a1').onclick=moves;$('a2').onclick=bag;$('a3').onclick=async()=>{bMenu();AUTO_WAIT=null;const i=await pickList('Changer de Lumon',S.party.map(m=>({html:partyRow(m),dis:m.hp<=0||m===B.me})));if(i<0)main();else fin({k:'switch',i})};$('a4').onclick=()=>{bMenu();fin({k:'run'})}};
  const moves=()=>{AUTO_WAIT=null;const ms=B.me.moves;bMenu(ms.map((x,i)=>{const v=MV[x.id],e=v.p?effOf(v.t,typesOf(foeM())):1;return `<button class="btn mvb" data-i="${i}" style="--tc:${TC[v.t]}" ${x.pp<=0?'disabled':''}>${v.n}<small><span class="typ" style="background:${TC[v.t]}">${v.t}</span>PP ${x.pp}/${v.pp}${v.p?' · Puiss. '+v.p:' · Statut'}${v.hc?' · critique+':''}</small>${v.p?(e===0?'<span class="eff nul">Sans effet</span>':e>1?'<span class="eff sup">Super efficace</span>':e<1?'<span class="eff low">Peu efficace</span>':''):''}</button>`}).join('')+Array.from({length:4-ms.length},()=>'<button class="btn mvb empty" style="--tc:#3a2f55">—<small>&nbsp;</small></button>').join('')+`<button class="btn alt" id="mb">Retour</button>`);$('bMenu').classList.add('mv');
   document.querySelectorAll('.mvb:not(.empty)').forEach(b=>b.onclick=()=>{bMenu();fin({k:'move',i:+b.dataset.i})});$('mb').onclick=main;
   if(ms.every(x=>x.pp<=0)){bMenu();fin({k:'move',i:-1})}};
  const bag=async()=>{bMenu();AUTO_WAIT=null;if(B&&!B.bTab){B.bTab=1;bTabK=B.wild?'balls':'soins'}for(;;){if(!B||done)return;const P=BPOCK.filter(p=>p[0]!=='balls'||B.wild),ks=Object.keys(S.bag).filter(k=>S.bag[k]>0&&bPocket(k)&&(!ITEMS[k].ball||B.wild));
    if(!ks.length){await msg("Rien d'utile dans ton sac !");main();return}
    let ti=P.findIndex(p=>p[0]===bTabK);if(ti<0||!ks.some(k=>bPocket(k)===P[ti][0]))ti=Math.max(0,P.findIndex(p=>ks.some(k=>bPocket(k)===p[0])));bTabK=P[ti][0];
    const L=ks.filter(k=>bPocket(k)===bTabK);let tabReq=null;
    const pr=pickList('Sac',L.map(k=>({html:`${ico(k)}<span class="grow"><b>${ITEMS[k].n}</b> ×${S.bag[k]}<br><small>${ITEMS[k].d}</small></span>`})));
    $('pTitle').innerHTML=`<div class="btabs">${P.map(p=>{const n=ks.filter(k=>bPocket(k)===p[0]).length;return `<span data-t="${p[0]}" class="${p[0]===bTabK?'on':''}">${p[1]} ${n?'· '+n:''}</span>`}).join('')}</div>`;
    $('pTitle').querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{tabReq=e.dataset.t;blip();$('pBack').click()});
    const i=await pr;if(tabReq!=null){bTabK=tabReq;continue}if(i<0){main();return}const k=L[i];
    if(ITEMS[k].ball){fin({k:'ball',id:k});return}
    if(ITEMS[k].bst){fin({k:'item',id:k,t:S.party.indexOf(B.me)});return}
    const j=await pickList('Sur quel Lumon ?',S.party.map(m=>({html:partyRow(m),dis:!canUse(k,m)})));if(j<0)continue;fin({k:'item',id:k,t:j});return}};
  main()})};
const BPOCK=[['balls','⚪ Lumisphères'],['soins','💊 Soins'],['boost','🔥 Boosts']];let bTabK='soins';
function bPocket(k){const it=ITEMS[k];if(!it||it.quest||it.form)return null;if(it.ball)return'balls';if(it.bst)return'boost';if(it.heal||it.cure||it.revive)return'soins';return null}
// pendant le combat auto, les choix forcés (prochain Lumon, cible en duo) se font tout seuls
{const pl=pickList;pickList=function(title,items,cancel=true){const L=$('pList');L.classList.remove('tiles');
  if(B&&OPT.bauto&&!B.noAuto&&/prochain Lumon|remplace|vise/.test(title)){const i=items.findIndex(x=>!x.dis);if(i>=0)return Promise.resolve(i)}
  if(title==='Menu'&&!B)return menuTiles(pl,items,cancel);
  return pl(title,items,cancel)}}

/* ================= 3. Objets tenus ================= */
const heldOk=k=>{const it=ITEMS[k];return !!it&&!it.quest&&!it.ball&&!it.form&&!!(it.heal||it.cure||it.revive||it.bst)};
function heldEffect(k){const it=ITEMS[k];if(!it)return'';if(it.revive)return"S'il tombe K.O., il le croque et se relève (une fois).";if(it.bst)return"Il le prend dès son entrée en combat.";if(it.cure&&it.heal)return"Il s'en sert dès qu'il passe sous la moitié de ses PV ou qu'il est malade.";if(it.cure)return"Il s'en sert dès qu'il a une brûlure, du poison ou qu'il s'endort.";return"Il s'en sert dès qu'il passe sous la moitié de ses PV."}
async function heldMenu(m){const ks=Object.keys(S.bag).filter(k=>S.bag[k]>0&&heldOk(k));const off=m.held?1:0;
 if(!ks.length&&!m.held){await say('',"Tu n'as rien qu'un Lumon puisse garder sur lui. Les soins, les snacks, les spéculoos et les boosts marchent.");return}
 const i=await pickList(`Objet tenu par ${nm(m)}`,[...(m.held?[{html:`${ico(m.held)}<span class="grow"><b>Reprendre : ${ITEMS[m.held].n}</b><br><small>Il retourne dans ton sac.</small></span>`}]:[]),...ks.map(k=>({html:`${ico(k)}<span class="grow"><b>${ITEMS[k].n}</b> ×${S.bag[k]}<br><small>${heldEffect(k)}</small></span>`}))]);
 if(i<0)return;if(m.held){S.bag[m.held]=(S.bag[m.held]||0)+1}
 if(off&&i===0){const n=ITEMS[m.held].n;m.held=null;sfx(660,.06);await say('',`Tu reprends ${n}.`);saveGame();return}
 const k=ks[i-off];S.bag[k]--;m.held=k;sfx(880,.08,'triangle');sfx(1175,.1,'triangle');await say('',`${nm(m)} garde ${ITEMS[k].n} sur lui. ${heldEffect(k)}`);saveGame()}
{const ss=statScreen;statScreen=function(m,cl){let want=false;const p=ss(m,cl);
  try{const L=$('pList'),d=document.createElement('div');d.className='heldBox';d.innerHTML=`<span class="grow">🎒 Objet tenu : <b>${m.held&&ITEMS[m.held]?ITEMS[m.held].n:'aucun'}</b>${m.held?`<br><small>${heldEffect(m.held)}</small>`:''}</span><button class="btn alt" id="stHeld">${m.held?'Changer':'Donner un objet'}</button>`;
   L.insertBefore(d,L.querySelector('#stMov,#stLead,#stRel')||null);$('stHeld').onclick=()=>{want=true;$('pBack').click()}}catch(e){console.error('objet tenu',e)}
  return p.then(async r=>{if(want){await heldMenu(m);return'held'}return r})}}
{const pr=partyRow;partyRow=function(m){const h=pr(m);return m.held&&ITEMS[m.held]?h.replace('</b>',`</b> <small title="Objet tenu">🎒${ITEMS[m.held].n}</small>`):h}}
async function heldCheck(m){if(!B||!m||!m.held)return false;const k=m.held,it=ITEMS[k];if(!it){m.held=null;return false}
 if(m.hp<=0){if(!it.revive)return false;m.held=null;m.hp=Math.max(1,Math.floor(m.mhp/2));m.status=null;hud();sfx(784,.12,'triangle');sfx(1175,.2,'triangle');await msg(`${nm(m)} croque ${it.n} qu'il gardait sur lui… et se relève !`);return true}
 if(it.bst||it.revive)return false;const low=it.heal&&m.hp<=m.mhp/2,sick=it.cure&&m.status;if(!low&&!sick)return false;
 m.held=null;if(it.cure)m.status=null;let h=0;if(it.heal){h=Math.min(it.heal,m.mhp-m.hp);m.hp+=h}hud();sfx(880,.1,'triangle');await msg(`${nm(m)} utilise ${it.n} qu'il gardait sur lui !${h?` +${h} PV`:''}`);return true}
{const ah=afterHit;afterHit=async function(){if(B&&!B.duoOn&&B.me&&B.me.hp<=0&&foeM().hp>0)await heldCheck(B.me);const r=await ah();if(B&&!B.duoOn&&B.me&&B.me.hp>0&&!(r&&r.res))await heldCheck(B.me);return r}}
{const so=sendOut;sendOut=async function(m,first){await so(m,first);if(!B||B.duoOn||!m.held)return;const it=ITEMS[m.held];
  if(it&&it.bst){const k=m.held;m.held=null;S.bag[k]=(S.bag[k]||0)+1;const t=applyItem(k,m);hud();await msg(`${nm(m)} sort ${it.n} de sa poche ! ${t}`)}else await heldCheck(m)}}

/* ================= 4. Expérience à la capture ================= */
{const tb=throwBall;throwBall=async function(k){const f=foeM(),ok=await tb(k);if(ok&&B){try{await msg("La capture rapporte de l'expérience à ton équipe !");await gainXP(f)}catch(e){console.error('xp capture',e)}}return ok}}

/* ================= 5. Menu en tuiles, Options par sections ================= */
async function menuTiles(pl,items,cancel){const T=[['team','Lumons','Ton équipe'],['bag','Sac','Tes objets'],['dex','Lumidex',`${Object.keys(S.dex.caught).length}/${Object.keys(S.dex.seen).length} capturés`],['card','Dresseur','Ta carte'],['gallery','Galerie','En 3D'],['map','Carte','Ardenval'],['gear','Options','Son, voix, combat'],['card','Quêtes','Journal'],['badge','Succès',`${Object.keys(S.ach||{}).length}/${Object.keys(ACH).length}`],['liens','Liens','Tes proches']];
 const tile=(ic,l,s,emo)=>`<span class="tico">${emo||ico(ic,34)}</span><b>${l}</b>${s?`<small>${s}</small>`:''}`;
 for(;;){const its=items.map((it,i)=>i<T.length?{html:tile(...T[i]),dis:it.dis}:{html:tile('team',riding?'À pied':nm(laika()),riding?'Descendre':'Monter dessus'),dis:it.dis});its.push({html:tile('','Labo ADN','Arbres, fusions','🧬')});
  const p=pl('Menu',its,cancel);$('pList').classList.add('tiles');const i=await p;$('pList').classList.remove('tiles');
  if(i===items.length){await adnScreen();continue}return i}}
const VXL=['<b style="color:#ff6a7a">Désactivées</b>','<b style="color:#3fe08a">Petits bips</b>','<b style="color:#3ef0ff">Parlées</b>'];
optionsMenu=async function(){for(;;){const onf=v=>v?'<b style="color:#3fe08a">Activé</b>':'<b style="color:#ff6a7a">Désactivé</b>';const R=[];
 const H=t=>R.push({dis:true,html:`<span class="hdr">${t}</span>`}),A=(k,l,v,dis)=>R.push({k,dis,html:`<span class="grow">${l}</span>${v}`});
 H('Son');A('vol','🎚 Volumes',`<b style="color:#3ef0ff">🔈 ${OPT.gv??100} % · ♪ ${OPT.mv??80} % · 🔊 ${OPT.sv??80} %</b>`);A('mus','♪ Musique',onf(OPT.music));A('sfx','🔊 Bruitages',onf(OPT.sfx));
 H('Voix');A('vx','💬 Voix des personnages',VXL[OPT.vx|0]);A('vv','🔉 Volume des voix',`<b style="color:#3ef0ff">${OPT.vv??100} %</b>`);A('vname','🗣 Voix utilisée',`<b style="color:#3ef0ff">${voiceLabel()}</b>`);A('voice','🎙 Lecture du Lumidex',onf(OPT.voice));
 H('Combat');A('auto','🤖 Combat automatique',onf(OPT.bauto));A('spd','⏩ Vitesse des combats',`<b style="color:#ffd84a">×${OPT.bspd||1}</b>`);A('anim','✦ Animations de combat',onf(OPT.anim));
 H('Texte');A('txt','✎ Vitesse du texte',`<b style="color:#ffd84a">${'▮'.repeat(OPT.txt)}${'▯'.repeat(3-OPT.txt)} ${OPT.txt}</b>`);
 H('Avancé');A('devlog','📜 Notes de mise à jour',`<b style="color:#ffd84a">v${LUMONS_VER}</b>`);A('test','🧪 Mode test',onf(S&&S.testMode));if(S&&S.testMode)A('duo','⚔ <b>Combat 2 contre 2 aléatoire</b>','<b style="color:#ffd84a">test</b>',!player||!!B);
 const i=await pickList('Options · Lumons v'+LUMONS_VER,R.map(r=>({html:r.html,dis:r.dis})));if(i<0)break;const k=R[i].k;
 if(k==='vol'){hide('pick');await volumePanel()}if(k==='mus'){OPT.music^=1;musicOn=!!OPT.music}if(k==='sfx')OPT.sfx^=1;if(k==='anim')OPT.anim^=1;if(k==='txt')OPT.txt=OPT.txt%3+1;if(k==='voice'){OPT.voice^=1;if(!OPT.voice)hushDex()}
 if(k==='vv'){OPT.vv=((OPT.vv??100)+25)%125;if((OPT.vx|0)===2&&OPT.vv)speakLine('Luciole',`Volume des voix : ${OPT.vv} pour cent.`)}if(k==='auto')OPT.bauto=OPT.bauto?0:1;if(k==='spd')OPT.bspd=(OPT.bspd||1)%3+1;
 if(k==='vx'){OPT.vx=((OPT.vx|0)+1)%3;saveOpt();hide('pick');if(OPT.vx===1)await say('Fifi le Firat',"Bonjour ! Moi c'est Fifi ! Ça fait flaisir !");if(OPT.vx===2){if(!window.speechSynthesis)await say('',"Cet appareil ne sait pas lire à voix haute. Les petits bips restent disponibles.");else await say('Luciole',"Coucou ! Maintenant, on te parle pour de vrai. Enfin… presque.")}}
 if(k==='vname'){const L=frVoices();if(L.length){const j=(L.findIndex(v=>v.name===OPT.vname)+1)%L.length;OPT.vname=L[j].name;dexVoice=L[j];hushDex();const u=new SpeechSynthesisUtterance("Bonjour ! C'est la voix qui lira le Lumidex et les personnages.");u.voice=L[j];u.lang=L[j].lang;u.rate=1.06;speechSynthesis.speak(u)}}
 if(k==='duo'){hide('pick');await testDuo();continue}if(k==='devlog'){hide('pick');await devlogScreen();continue}
 if(k==='test'){hide('pick');if(S&&S.testMode){const c=await choose('',"Mode test activé.",["Essayer un combat (duo, Snow)","Désactiver le mode test","Retour"]);if(c===0&&player&&!B){await testCombats();continue}if(c===1){S.testMode=0;saveGame();toast('gear','Mode test désactivé')}}else await testMode()}
 saveOpt();audioInit()}};

/* ================= 6. Labo ADN : arbre généalogique et simulateur de fusion ================= */
const GLAB={plan:{quadrupede:'quadrupède',bipede:'bipède',serpent:'serpent',volant:'volant',flottant:'flottant',boule:'boule'},body:{round:'rond',tall:'élancé',blob:'mou',box:'carré',cone:'conique',rock:'rocheux'},
 top:{leaves:'feuilles',helmet:'casque',shell:'coquille',fries:'frites',grass:'herbe',spikes:'piquants',crown:'couronne',sugar:'sucre',antennae:'antennes',none:'—'},side:{arms:'bras',shells:'carapaces',wings:'ailes',claws:'griffes',none:'—'},
 back:{tail:'queue',ember:'braise',tree:'arbre',chimney:'cheminée',coal:'charbon',shellback:'carapace',none:'—'},feet:{four:'4 pattes',two:'2 pattes',tentacles:'tentacules',none:'—'},eyes:{round:'ronds',sleepy:'endormis',fierce:'féroces'},
 ears:{none:'—',pointy:'pointues',round:'rondes',long:'longues',horns:'cornes',fins:'nageoires'},pattern:{none:'uni',spots:'taches',stripes:'rayures',belly:'ventre clair',glow:'lumineux'}};
const GKEYS=[['plan','Silhouette'],['body','Corps'],['top','Tête'],['ears','Oreilles'],['eyes','Yeux'],['side','Côtés'],['back','Dos'],['feet','Pieds'],['pattern','Motif']];
const gVal=(G,k)=>{const v=k==='plan'?planOf(G):(G&&G[k])||(k==='eyes'?'round':'none');return(GLAB[k]&&GLAB[k][v])||v};
function evoLine(sp){let base=sp;for(let g=0;g<5;g++){const p=SP[base]&&SP[base].pre||Object.keys(SP).find(k=>SP[k].evo&&SP[k].evo[1]===base);if(!p||!SP[p])break;base=p}
 const L=[base];for(let g=0;g<5;g++){const s=SP[L[L.length-1]];if(!s||!s.evo||!SP[s.evo[1]])break;L.push(s.evo[1])}return L}
function adnNode(sp,me){const s=SP[sp];if(!s)return'';const seen=S.dex.seen[sp]||S.testMode;return `<div class="nd${me?' me':''}${seen?'':' unk'}">${seen?iconHTML({sp}):'<span class="tico">❔</span>'}<b>${seen?s.n:'???'}</b>${seen?typH(s.t):''}</div>`}
function adnTreeHTML(sp){const s=SP[sp];let h='<div class="adn">';
 const anc=(id,d)=>{const x=SP[id];if(!x||!x.fusion||d>2)return'';const[a,b]=x.fusion;return `<div class="gen">${[a,b].map(p=>`<div class="tree">${anc(p,d+1)}${adnNode(p)}</div>`).join('')}</div><div class="ar">↓ fusion ↓</div>`};
 const line=evoLine(sp),root=line[0];
 h+=`<h4>🌳 Famille</h4><div class="tree">${anc(root,0)}<div class="gen">${line.map((x,i)=>(i?'<span class="ar" style="align-self:center">→</span>':'')+adnNode(x,x===sp)).join('')}</div>`;
 const kids=Object.keys(SP).filter(k=>SP[k].fusion&&SP[k].fusion.some(p=>line.includes(p)));
 h+=kids.length?`<div class="ar">↓ a donné naissance à ↓</div><div class="gen">${kids.map(k=>adnNode(k)).join('')}</div>`:`<div style="color:#8a7aaa;font-size:12px;margin-top:4px">Aucune fusion connue avec cette famille. Essaie le simulateur !</div>`;
 h+='</div>';const G=geneOf(sp)||{};
 h+=`<h4>🧬 ADN de ${s.n}</h4><div class="strand">${GKEYS.map(([k,l])=>`<span>${l}</span><span class="al a" style="grid-column:span 2">${gVal(G,k)}</span>`).join('')}<span>Couleurs</span><span class="al" style="grid-column:span 2">${['c1','c2','c3'].map(c=>G[c]?`<i class="sw" style="background:${G[c]}"></i>`:'').join(' ')}</span></div>`;
 return h+'</div>'}
function predictFusion(a,b){const A=SP[a],Bs=SP[b],GA=geneOf(a)||{},GB=geneOf(b)||{};
 let t=[...new Set([A.t[0],Bs.t[0]])],surprise=false;if(t.length===1){const ex=[...A.t,...Bs.t].find(x=>x!==t[0]);if(ex)t.push(ex);else surprise=true}
 const st=['PV','Attaque','Défense','Vitesse'].map((n,i)=>{const m=(A.b[i]+Bs.b[i])/2;return[n,Math.round(m*.92+3),Math.round(m*1.14+3)]});
 const names=[fuseName(A.n,Bs.n),fuseName(Bs.n,A.n)].filter((x,i,r)=>r.indexOf(x)===i);
 const stage=Math.min(2,stageOf(a),stageOf(b));
 // trois bébés possibles, tirés avec un hasard fixe (le même à chaque visite) : un aperçu, pas une promesse
 const prev=[0,1,2].map(n=>{const r=seedRng(a+'|'+b+'|'+n),G={};for(const k of['plan','body','top','side','back','feet','eyes','ears','pattern']){const pa=k==='plan'?planOf(GA):GA[k]||'none',pb=k==='plan'?planOf(GB):GB[k]||'none';G[k]=r()<.5?pa:pb;if(r()<.22)G[k]=GOPT[k][(r()*GOPT[k].length)|0]}
  G.size=+(((GA.size||1)+(GB.size||1))/2).toFixed(2);G.sq=1;G.c1=hexMix(GA.c1||'#888888',GB.c1||'#888888',.2+r()*.6);G.c2=r()<.5?GA.c2:GB.c2;G.c3=r()<.5?GA.c3:GB.c3;return G});
 return{t,surprise,st,names,stage,prev,GA,GB}}
function fusionPreviewIcons(a,b,prev){const out=[];prev.forEach((G,n)=>{const id='zzprev_'+n;try{registerSpecies(id,{n:'Aperçu',t:['Normal'],b:[50,50,50,50],xp:50,cr:45,G,L:[],fusion:[a,b],d:''});delete ICONC[id+'|'];const ic=monIcon(id);out.push(ic?`<span class="micon"><img src="${ic[0]}" alt=""><img src="${ic[1]}" alt=""></span>`:'')}catch(e){out.push('')}finally{delete SP[id];delete MODELS[id];delete MSCALE[id];delete CRY[id];delete ICONC[id+'|']}});return out.join('')}
function adnFusionHTML(a,b){const P=predictFusion(a,b),A=SP[a],Bs=SP[b];let h='<div class="adn">';
 h+=`<div class="gen">${adnNode(a)}<span class="ar" style="align-self:center">＋</span>${adnNode(b)}</div><div class="ar" style="text-align:center">↓</div>`;
 const pv=fusionPreviewIcons(a,b,P.prev);if(pv)h+=`<div class="prev">${pv}</div><div style="text-align:center;font-size:11px;color:#8a7aaa">Trois bébés possibles parmi beaucoup d'autres</div>`;
 h+=`<h4>Ce qui est sûr</h4><div>Nom probable : <b>${P.names.join('</b> ou <b>')}</b></div><div>Types : ${typH(P.t)}${P.surprise?' <small>(+30 % de chance d\'un 2e type surprise)</small>':''}</div><div>Stade de naissance : <b>${STAGE_N[P.stage]}</b> (le plus bas des deux parents)</div>`;
 h+=`<div>Attaques : un mélange des leurs, les plus fortes d'abord</div><h4>Statistiques de base (fourchette)</h4><div class="strand">${P.st.map(([n,lo,hi])=>`<span>${n}</span><span class="al" style="grid-column:span 2">${lo} – ${hi}</span>`).join('')}</div>`;
 h+=`<h4>🧬 ADN : chaque gène vient d'un parent (50/50)</h4><div class="strand"><span></span><b style="color:#ff6a7a">${A.n}</b><b style="color:#3ef0ff">${Bs.n}</b>${GKEYS.map(([k,l])=>{const x=gVal(P.GA,k),y=gVal(P.GB,k);return `<span>${l}</span><span class="al a">${x}</span><span class="al b">${y===x?'= même gène':y}</span>`}).join('')}</div>`;
 h+=`<div style="font-size:12px;color:#b9add6;margin-top:6px">Mutations : environ 1 gène sur 4 peut changer. Réussir le séquençage ADN du Fusionneur limite les mutations ; un séquençage parfait renforce aussi les IV.</div>`;
 return h+'</div>'}
function adnPanel(title,html){return new Promise(res=>{$('pTitle').textContent=title;$('pList').innerHTML=html;$('pBack').style.display='inline-block';$('pBack').onclick=()=>{hide('pick');res()};show('pick')})}
async function adnScreen(){for(;;){const c=await pickList('🧬 Labo ADN',[{html:'<span class="tico" style="font-size:28px">🌳</span><span class="grow"><b>Arbre généalogique</b><br><small>Évolutions, parents de fusion, descendants et ADN d\'un Lumon.</small></span>'},{html:'<span class="tico" style="font-size:28px">🧪</span><span class="grow"><b>Simulateur de fusion</b><br><small>Choisis deux Lumons capturés : vois ce qui pourrait naître au Fusionneur.</small></span>'}]);
 if(c<0)return;const TM=!!S.testMode,all=galList();
 if(c===0){const L=all.filter(sp=>SP[sp]&&(S.dex.seen[sp]||TM));if(!L.length){await say('',"Ton Lumidex est encore vide.");continue}
  for(;;){const j=await pickList('Arbre de quel Lumon ?',L.map(sp=>({html:`${iconHTML({sp})}<span class="grow"><b>${SP[sp].n}</b> ${typH(SP[sp].t)}${SP[sp].fusion?' <small>· fusion</small>':''}</span>`})));if(j<0)break;await adnPanel(`Arbre de ${SP[L[j]].n}`,adnTreeHTML(L[j]))}}
 if(c===1){const L=all.filter(sp=>SP[sp]&&(S.dex.caught[sp]||TM)&&!(SP[sp].unique||DEX_UNIQ.includes(sp)));if(L.length<2){await say('',"Il te faut au moins deux espèces capturées pour simuler une fusion.");continue}
  const row=sp=>({html:`${iconHTML({sp})}<span class="grow"><b>${SP[sp].n}</b> ${typH(SP[sp].t)}</span>`});
  for(;;){const i=await pickList('Premier parent',L.map(row));if(i<0)break;const L2=L.filter(x=>x!==L[i]);const j=await pickList(`${SP[L[i]].n} + …`,L2.map(row));if(j<0)continue;
   await adnPanel('Simulateur de fusion',adnFusionHTML(L[i],L2[j]))}}}}

/* ================= 7. Voix parlées ================= */
function speakLine(name,text){if((OPT.vx|0)!==2||!name||B||!window.speechSynthesis)return;try{speechSynthesis.cancel();const v=voixDe(name)||{p:250,s:1};
 const u=new SpeechSynthesisUtterance(String(text).replace(/[«»*_~"]/g,'').replace(/…/g,', ').replace(/\s+/g,' ').trim());const vo=pickVoice();if(vo){u.voice=vo;u.lang=vo.lang}else u.lang='fr-FR';
 u.pitch=Math.max(.5,Math.min(1.7,.6+(v.p-110)/430));u.rate=Math.max(.8,Math.min(1.35,(v.s||1)*1.05));u.volume=Math.max(0,Math.min(1,((OPT.gv??100)/100)*((OPT.sv??80)/100)*1.2));speechSynthesis.speak(u)}catch(e){}}
function hushLine(){try{if((OPT.vx|0)===2&&window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
{const s0=say;say=function(name,text,o){const p=s0(name,text,o);if(name&&!(o&&o.auto))speakLine(name,fmt(text));return p.then(r=>{if(name)hushLine();return r})}}
{const c0=choose;choose=function(name,text,opts){const p=c0(name,text,opts);if(name)speakLine(name,fmt(text));return p.then(r=>{if(name)hushLine();return r})}}

/* ================= v2.2 ================= */
// --- filet de sécurité : après une scène (combat, dialogue), le joueur ne reste jamais « dans » un PNJ
{const rs=runScript;runScript=async function(fn){await rs(fn);try{if(player&&cur&&!player.moving&&penAt(player.px,player.pz)>.01&&walkable(cur,player.x,player.z)){player.px=player.x;player.pz=player.z;player.place()}}catch(e){}}}

// --- confirmation avant chaque évolution (refusée : redemandée au niveau suivant)
checkEvos=async function(){for(const m of S.party){const e=SP[m.sp].evo;if(!(e&&m.lv>=e[0]&&m.hp>0)||m.evoNo===m.lv)continue;
  const to=SP[e[1]]&&S.dex.seen[e[1]]?SP[e[1]].n:'une nouvelle forme';
  // v3.3.1 : après un combat, l'écran est encore au noir (#fade passe au-dessus du dialogue) : on le rallume avant de demander
  if(+($('fade').style.opacity||0)>0)await fadeIn();
  const c=await choose('',`Hein ? ${nm(m)} est prêt à évoluer en ${to} ! Tu le laisses évoluer ?`,['Oui, évolue !','Non, pas maintenant']);
  if(c===1){m.evoNo=m.lv;sfx(392,.15,'triangle',.1);await say('',`${nm(m)} reste comme il est. Il te redemandera au prochain niveau.`);continue}
  await evolve(m,e[1])}};

// --- balade automatique dans les hautes herbes : le jeu « pousse le joystick » à ta place, dans la zone d'herbes autour de toi
const AW={on:false,zone:null,tgt:null,map:null,mk:[],b0:0,last:null,stuckT:0,prev:null};
function awZone(){const T=cur.T,seen=new Set(),q=[[player.x,player.z]],x0=player.x,z0=player.z,out=[];
 while(q.length&&out.length<90){const[x,z]=q.shift(),k=x+','+z;if(seen.has(k))continue;seen.add(k);if(!T[z]||T[z][x]!=='g'||!walkable(cur,x,z)||Math.abs(x-x0)+Math.abs(z-z0)>10)continue;out.push([x,z]);q.push([x+1,z],[x-1,z],[x,z+1],[x,z-1])}
 return new Set(out.map(p=>p[0]+','+p[1]))}
function awMarks(on){AW.mk.forEach(o=>o.parent&&o.parent.remove(o));AW.mk=[];if(!on||!AW.zone)return;const geo=new THREE.PlaneGeometry(.94,.94),mat=new THREE.MeshBasicMaterial({color:'#3fe08a',transparent:true,opacity:.2,depthWrite:false});
 for(const k of AW.zone){const[x,z]=k.split(',').map(Number),p=new THREE.Mesh(geo,mat);p.rotation.x=-PI/2;p.position.set(cur.ox+x,.13,cur.oz+z);cur.group.add(p);AW.mk.push(p)}}
function awCan(){return !!(player&&cur&&!busy&&!B&&cur.wildAt&&cur.T&&cur.T[player.z]&&cur.T[player.z][player.x]==='g'&&alive().length)}
function awStart(){if(!awCan())return;AW.zone=awZone();if(AW.zone.size<3){toast('team',"Cette touffe d'herbe est trop petite pour une balade.");AW.zone=null;return}
 AW.on=true;AW.map=cur;AW.b0=OPT.bauto;OPT.bauto=1;AW.tgt=null;awMarks(true);awBtnDraw();sfx(660,.08,'triangle');sfx(990,.12,'triangle');toast('team',`Balade auto : ${AW.zone.size} cases d'herbes, combats en auto ×${OPT.bspd||1}.`)}
function awStop(why){if(!AW.on)return;AW.on=false;OPT.bauto=AW.b0;awMarks(false);AW.zone=null;AW.tgt=null;awBtnDraw();if(why)toast('team',why)}
function awBtnDraw(){let b=$('awBtn');if(!b){b=document.createElement('button');b.id='awBtn';b.onclick=e=>{e.stopPropagation();if(AW.on)awStop('Balade auto arrêtée.');else awStart()};b.addEventListener('pointerdown',e=>e.stopPropagation());document.body.appendChild(b)}
 const ctl=$('menuBtn')&&$('menuBtn').style.display!=='none';b.style.display=AW.on||(ctl&&awCan())?'block':'none';b.textContent=AW.on?'⏹ Arrêter la balade':'🌿 Balade auto';b.classList.toggle('on',AW.on)}
setInterval(()=>{try{awBtnDraw()}catch(e){}},300);
{const iv=inputVec;inputVec=function(){const v=iv();if(v){if(AW.on)awStop('Tu reprends la main.');return v}if(!AW.on)return null;
  if(B||busy||!player)return null;if(cur!==AW.map){awStop('Balade auto arrêtée : tu as changé de lieu.');return null}
  if(!alive().length||S.party.every(m=>m.hp<=m.mhp*.25)){awStop('Tes Lumons sont épuisés : balade auto arrêtée. Va les soigner !');return null}
  const now=performance.now();
  if(AW.tgt){const d=Math.hypot(AW.tgt[0]-player.px,AW.tgt[1]-player.pz);if(d<.1){AW.last=[player.x,player.z];AW.tgt=null}
   else{if(AW.prev&&Math.hypot(AW.prev[0]-player.px,AW.prev[1]-player.pz)<.002){if(!AW.stuckT)AW.stuckT=now;else if(now-AW.stuckT>900){AW.tgt=null;AW.stuckT=0}}else AW.stuckT=0}}
  AW.prev=[player.px,player.pz];
  if(!AW.tgt){const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dz])=>[player.x+dx,player.z+dz]).filter(([x,z])=>AW.zone.has(x+','+z)&&walkable(cur,x,z));
   if(!opts.length){awStop('Balade auto arrêtée.');return null}const fresh=opts.filter(p=>!AW.last||p[0]!==AW.last[0]||p[1]!==AW.last[1]);const L=fresh.length?fresh:opts;AW.tgt=L[(rnd()*L.length)|0]}
  const dx=AW.tgt[0]-player.px,dz=AW.tgt[1]-player.pz,d=Math.hypot(dx,dz)||1;return[dx/d,dz/d,.8]}}
{const om=openMenu;openMenu=async function(){if(AW.on)awStop();return om()}}

// --- Pochettes de cartes-objets du Night White : 3 cartes au hasard ; en moyenne elles valent leur prix, mais une pochette peut être une affaire… ou pas
ICON.pochette=ICON.pochette||ICON.card;ITEMS.pochette={n:'Pochette Night White',d:"3 cartes-objets au hasard. Parfois une affaire, parfois non. La Master Lumisphère est dedans, paraît-il. Une sur mille.",price:18};
const PACK_R=[['Commune','#b9add6'],['Peu commune','#3fe08a'],['Rare','#3ef0ff'],['Très rare','#ffd84a'],['Légendaire','#ff6af0']];
const PACK_POOL=[['chips',10,0],['choco',10,0],['titzvel',10,0],['zisoa',8,0],['frites',8,0],['fricadelle',7,0],['baklava',6,0],
 ['speculoos',8,1],['sirop',7,1],['spa',6,1],['lumisphere',8,1],['durum',5,1],
 ['supersirop',4,2],['superlumi',4,2],['mitraillette',3,2],['aqualumi',1.2,2],['ombrelumi',1.2,2],['nuitlumi',1.2,2],['eclairlumi',1.2,2],
 ['megalumi',1.6,3],['eclat_feu',.4,3],['eclat_eau',.4,3],['eclat_plante',.4,3],['eclat_roche',.4,3],['masterlumi',.12,4]];
const packVal=k=>k==='masterlumi'?100:(ITEMS[k]&&ITEMS[k].price)||0;
function packDraw(){const P=PACK_POOL.filter(e=>ITEMS[e[0]]),tot=P.reduce((s,e)=>s+e[1],0);return Array.from({length:3},()=>{let r=rnd()*tot;for(const e of P){if((r-=e[1])<0)return e}return P[0]})}
function nwPack(price){return new Promise(res=>{const cards=packDraw();let ov=$('packOv');if(!ov){ov=document.createElement('div');ov.id='packOv';ov.className='ov';document.body.appendChild(ov)}
 ov.innerHTML=`<div class="panel packp"><div style="font-weight:600;font-size:18px">🃏 Pochette Night White</div><div class="packs">${cards.map((c,i)=>`<div class="pcard" id="pc${i}" style="--rc:${PACK_R[c[2]][1]}"><div class="pback">NIGHT<br>WHITE</div><div class="pfront">${ico(c[0],46)}<b>${ITEMS[c[0]].n}</b><small>${PACK_R[c[2]][0]}</small></div></div>`).join('')}</div><div id="packSum" style="min-height:42px;margin-top:8px"></div><button class="btn" id="packOk" style="visibility:hidden">Ramasser</button></div>`;
 show('packOv');let i=0;const flip=()=>{if(i>=3){const v=cards.reduce((s,c)=>s+packVal(c[0]),0),dlt=v-price;$('packSum').innerHTML=`Valeur des cartes : <b>${v} €</b> pour ${price} € · ${dlt>=price?'<b style="color:#ffd84a">Jackpot !</b>':dlt>0?'<b style="color:#3fe08a">Bonne affaire !</b>':dlt>-5?'<b style="color:#b9add6">À peu près rentable.</b>':'<b style="color:#ff6a7a">Pas de chance…</b>'}`;$('packOk').style.visibility='visible';return}
  const c=cards[i];$('pc'+i).classList.add('up');sfx(c[2]>=3?1318:c[2]>=2?988:660,.12,'triangle',.12);if(c[2]>=3){sfx(1568,.25,'triangle',.12);try{flashScr(PACK_R[c[2]][1],300,.35)}catch(e){}}give(c[0]);i++;setTimeout(flip,c[2]>=3?1100:650)};
 setTimeout(flip,500);$('packOk').onclick=()=>{hide('packOv');res(cards.map(c=>c[0]))}})}
(function(){const st=document.createElement('style');st.textContent=`
#awBtn{position:fixed;right:12px;top:calc(150px + env(safe-area-inset-top));z-index:19;font:700 14px 'Fredoka',sans-serif;padding:9px 12px;border-radius:14px;border:2px solid #3fe08a;background:rgba(14,10,24,.88);color:#3fe08a;box-shadow:0 0 10px rgba(63,224,138,.35);cursor:pointer}
#awBtn.on{border-color:#ffd84a;color:#ffd84a;animation:awp 1.6s infinite}@keyframes awp{50%{box-shadow:0 0 18px rgba(255,216,74,.6)}}
#packOv{z-index:31}.packp{text-align:center}.packs{display:flex;gap:8px;justify-content:center;margin-top:12px;perspective:600px}
.pcard{position:relative;width:96px;height:140px;transform-style:preserve-3d;transition:transform .5s}.pcard.up{transform:rotateY(180deg)}
.pcard>div{position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px}
.pback{background:repeating-linear-gradient(45deg,#111116 0 8px,#1e1e24 8px 16px);border:2px solid #f2f2f6;color:#f2f2f6;font-weight:700;letter-spacing:.1em;font-size:13px}
.pfront{transform:rotateY(180deg);background:#16121f;border:2px solid var(--rc);box-shadow:0 0 14px var(--rc);font-size:12px}.pfront b{font-size:12px;line-height:1.1}.pfront small{color:var(--rc);font-weight:700}`;document.head.appendChild(st)})();

// --- Margaux, la première Voyageuse : elle t'attend sur la Route 1 jusqu'à ta première médaille
function margauxSpot(){const m=ROUTE,T=m.T;for(let z=38;z>=8;z--)for(let x=1;x<m.W-1;x++){if(T[z][x]!=='.'||!walkable(m,x,z)||m.doors[x+','+z]||m.signs[x+','+z])continue;if([[1,0],[-1,0]].some(([dx])=>T[z][x+dx]==='#'))return[x,z]}return[12,40]}
{const vp=voyPlace;voyPlace=function(){vp();const f=F(),v=VOY.margaux,c=v&&v.c;if(!c||f.badge1||!S.party.length||typeof ROUTE==='undefined'||!ROUTE)return;
  if(c.map!==ROUTE){const o=c.map;o.npcs.splice(o.npcs.indexOf(c),1);ROUTE.npcs.push(c);const[x,z]=margauxSpot();c.setMap(ROUTE,x,z);c.pz=z;c.home=[x,z];c.place();c.snap()}c.show(true)}}
{const gm=gotoMap;gotoMap=function(m,...a){const r=gm(m,...a);try{if(m===ROUTE&&!F().badge1)voyPlace()}catch(e){}return r}}
{const vt=voyTalk;voyTalk=async function(k){const f=F();if(k==='margaux'&&!f.voyMet){f.voyMet=1;
  await say('Margaux',"Hé, toi ! Oui, toi, avec ton Lumon tout neuf. Moi c'est Margaux, de Charleroc. Je fais la route jusqu'à la Ligue d'Ardenval.");
  await say('Margaux',"On est trois à voyager comme ça : moi, Idriss le collectionneur et Elsa la photographe. On s'appelle les Voyageurs. On change de ville tous les jours.");
  await say('Margaux',"Tu nous recroiseras. On parle, on se bat, on échange des Lumons… Quand t'auras ta première médaille, tu nous verras dans toutes les villes. En attendant : un petit duel pour voir ce que tu vaux ?")}
  return vt(k)}}

// --- Labo ADN v2 : écran complet, grille des Lumons, arbre à branches dessinées, ADN, fusions possibles, simulateur
const ADNV={view:'grid',sp:null,tab:'fam',filt:'vus',simA:null,mode:'arbre'};
function labIcon(sp,cls=''){return `<span class="lic ${cls}" data-ic="${sp}"></span>`}
function labFillIcons(root){const els=[...root.querySelectorAll('[data-ic]')];let i=0;const step=()=>{const t0=performance.now();while(i<els.length&&performance.now()-t0<24){const el=els[i++],sp=el.dataset.ic;if(!el.isConnected||el.firstChild)continue;const ic=SP[sp]?monIcon(sp):null;
  el.innerHTML=ic?`<img src="${ic[0]}" alt="">`:`<i class="ldot" style="background:${SP[sp]?TC[SP[sp].t[0]]:'#555'}"></i>`}if(i<els.length)setTimeout(step,16)};step()}
const labSeen=sp=>!!(S.dex.seen[sp]||S.testMode),labCaught=sp=>!!(S.dex.caught[sp]||S.testMode);
function labNode(sp,me){const s=SP[sp];if(!s)return'';const v=labSeen(sp);return `<button class="lnode${me?' me':''}${v?'':' unk'}" data-go="${v?sp:''}" data-n="${sp}">${v?labIcon(sp):'<span class="lic"><i class="ldot q">?</i></span>'}<b>${v?s.n:'???'}</b><span class="lty">${v?s.t.map(t=>`<i style="background:${TC[t]}"></i>`).join(''):''}</span></button>`}
function labFamily(sp){const line=evoLine(sp),rows=[],edges=[],root=line[0];
 const par=id=>SP[id]&&SP[id].fusion?SP[id].fusion.filter(p=>SP[p]):[];
 const l1=par(root),l2=l1.flatMap(p=>par(p).map(g=>[g,p]));
 if(l2.length){rows.push({lab:'Grands-parents',ids:[...new Set(l2.map(e=>e[0]))]});l2.forEach(([g,p])=>edges.push([g,p,'fus']))}
 if(l1.length){rows.push({lab:'Parents de fusion',ids:l1});l1.forEach(p=>edges.push([p,root,'fus']))}
 rows.push({lab:'Lignée',ids:line,line:true});for(let i=1;i<line.length;i++)edges.push([line[i-1],line[i],'evo']);
 const kids=Object.keys(SP).filter(k=>SP[k].fusion&&SP[k].fusion.some(p=>line.includes(p))&&!line.includes(k));
 if(kids.length){rows.push({lab:'Descendants (fusions)',ids:kids});kids.forEach(k=>SP[k].fusion.filter(p=>line.includes(p)).forEach(p=>edges.push([p,k,'fus'])))}
 const gk=kids.map(k=>SP[k].evo&&SP[SP[k].evo[1]]?[k,SP[k].evo[1]]:null).filter(Boolean);
 if(gk.length){rows.push({lab:'Leurs évolutions',ids:gk.map(e=>e[1])});gk.forEach(([a,b])=>edges.push([a,b,'evo']))}
 return{rows,edges}}
function labTreeHTML(sp){const F_=labFamily(sp);return `<div class="ltree" id="ltree"><svg class="lsvg" id="lsvg"></svg>${F_.rows.map(r=>`<div class="lrow"><div class="lrl">${r.lab}</div><div class="lrn">${r.ids.map((x,i)=>(r.line&&i?'<span class="lgap"></span>':'')+labNode(x,x===sp)).join('')}</div></div>`).join('')}</div>
 <div class="lleg"><span><i class="le evo"></i>évolution</span><span><i class="le fus"></i>fusion</span></div>`}
function labDrawEdges(sp){const svg=$('lsvg'),tr=$('ltree');if(!svg||!tr)return;const F_=labFamily(sp),R=tr.getBoundingClientRect();svg.setAttribute('width',tr.scrollWidth);svg.setAttribute('height',tr.scrollHeight);
 const pos=id=>{const el=tr.querySelector(`[data-n="${id}"]`);if(!el)return null;const b=el.getBoundingClientRect();return{x:b.left-R.left+b.width/2+tr.scrollLeft,t:b.top-R.top+tr.scrollTop,b:b.bottom-R.top+tr.scrollTop,l:b.left-R.left+tr.scrollLeft,r:b.right-R.left+tr.scrollLeft,m:b.top-R.top+tr.scrollTop+b.height/2}};
 svg.innerHTML=F_.edges.map(([a,b,k])=>{const A=pos(a),Bp=pos(b);if(!A||!Bp)return'';const col=k==='evo'?'#3ef0ff':'#ff6af0';
  if(Math.abs(A.m-Bp.m)<8){const x1=A.x<Bp.x?A.r:A.l,x2=A.x<Bp.x?Bp.l:Bp.r;return `<path d="M${x1} ${A.m} L${x2} ${Bp.m}" stroke="${col}" stroke-width="2.5" fill="none" marker-end="url(#ar_${k})"/>`}
  const y1=A.b,y2=Bp.t,my=(y1+y2)/2;return `<path d="M${A.x} ${y1} C${A.x} ${my} ${Bp.x} ${my} ${Bp.x} ${y2}" stroke="${col}" stroke-width="2.5" fill="none" ${k==='fus'?'stroke-dasharray="5 4"':''} marker-end="url(#ar_${k})"/>`}).join('')+
  `<defs>${['evo','fus'].map(k=>`<marker id="ar_${k}" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="${k==='evo'?'#3ef0ff':'#ff6af0'}"/></marker>`).join('')}</defs>`}
function labDnaHTML(sp){const G=geneOf(sp)||{},col=['#ff6a7a','#3fe08a','#ffd84a','#3ef0ff'];return `<div class="ldna">${GKEYS.map(([k,l],i)=>`<div class="lbp" style="--c:${col[i%4]};--d:${i*.08}s"><span class="lbl">${l}</span><span class="lbar"></span><span class="lval">${gVal(G,k)}</span></div>`).join('')}
 <div class="lbp" style="--c:#b9add6"><span class="lbl">Couleurs</span><span class="lbar"></span><span class="lval">${['c1','c2','c3'].map(c=>G[c]?`<i class="sw" style="background:${G[c]}"></i>`:'').join(' ')}</span></div>
 <div class="lnote">Taille ×${(G.size||1).toFixed(2)} · ${SP[sp].fusion?'Lumon né au Fusionneur':'Espèce naturelle d\'Ardenval'}</div></div>`}
function labPartners(sp){const L=galList().filter(x=>x!==sp&&SP[x]&&labCaught(x)&&!(SP[x].unique||DEX_UNIQ.includes(x)));return L.map(x=>{const P=predictFusion(sp,x);return{x,P}}).slice(0,40)}
function labFusHTML(sp){if(!labCaught(sp))return '<div class="lnote">Capture ce Lumon pour voir avec qui il peut fusionner.</div>';const L=labPartners(sp);if(!L.length)return '<div class="lnote">Capture d\'autres espèces pour ouvrir des branches de fusion.</div>';
 return `<div class="lnote">Chaque partenaire ouvre une nouvelle branche. Touche-en un pour le simulateur.</div><div class="lfus">${L.map(({x,P})=>`<button class="lfrow" data-sim="${x}">${labIcon(x)}<span class="grow"><b>+ ${SP[x].n}</b><br><small>→ <b>${P.names[0]}</b> · ${P.t.join(' / ')} · ${STAGE_N[P.stage]}</small></span></button>`).join('')}</div>`}
function labRender(){const ov=$('adnLab'),body=$('labBody');let h='';
 if(ADNV.view==='grid'){const all=galList().filter(sp=>SP[sp]),L=all.filter(sp=>ADNV.filt==='tous'?true:ADNV.filt==='fus'?SP[sp].fusion&&labSeen(sp):ADNV.filt==='cap'?labCaught(sp):labSeen(sp));
  $('labT').textContent=ADNV.mode==='sim'?(ADNV.simA?`${SP[ADNV.simA].n} + … ?`:'Simulateur : 1er parent ?'):'🧬 Labo ADN';
  h=`<div class="lmodes"><button data-mode="arbre" class="${ADNV.mode==='arbre'?'on':''}">🌳 Arbres</button><button data-mode="sim" class="${ADNV.mode==='sim'?'on':''}">🧪 Simulateur</button></div>
  <div class="lfil">${[['vus','Vus'],['cap','Capturés'],['fus','Fusions'],['tous','Tous']].map(([k,l])=>`<span data-f="${k}" class="${ADNV.filt===k?'on':''}">${l}</span>`).join('')}</div>
  <div class="lgrid">${L.length?L.map(sp=>{const v=labSeen(sp),ok=ADNV.mode!=='sim'||(labCaught(sp)&&sp!==ADNV.simA&&!(SP[sp].unique||DEX_UNIQ.includes(sp)));return `<button class="lcell${v?'':' unk'}${ok&&v?'':' off'}" data-pick="${v&&ok?sp:''}">${v?labIcon(sp):'<span class="lic"><i class="ldot q">?</i></span>'}<small>${v?SP[sp].n:'???'}</small></button>`}).join(''):'<div class="lnote">Rien ici pour l\'instant.</div>'}</div>`}
 else if(ADNV.view==='sp'){const sp=ADNV.sp,s=SP[sp],n=DEX.indexOf(sp);$('labT').textContent=s.n;
  h=`<div class="lhero">${labIcon(sp,'big')}<div><div class="lhn">${s.n} ${n>=0?`<small>n°${String(n+1).padStart(3,'0')}</small>`:'<small>fusion</small>'}</div>${typH(s.t)}<div class="lnote" style="margin:4px 0 0">${STAGE_N[stageOf(sp)]}${labCaught(sp)?' · capturé':' · vu'}</div></div></div>
  <div class="ltabs">${[['fam','🌳 Famille'],['adn','🧬 ADN'],['fus','🧪 Fusions']].map(([k,l])=>`<span data-tab="${k}" class="${ADNV.tab===k?'on':''}">${l}</span>`).join('')}</div>
  <div class="lpane">${ADNV.tab==='fam'?labTreeHTML(sp):ADNV.tab==='adn'?labDnaHTML(sp):labFusHTML(sp)}</div>`}
 else if(ADNV.view==='sim'){$('labT').textContent='Simulateur de fusion';h=`<div class="lpane">${adnFusionHTML(ADNV.simA,ADNV.simB)}</div>`}
 body.innerHTML=h;body.scrollTop=0;$('labBack').style.visibility=ADNV.view==='grid'&&!ADNV.simA?'hidden':'visible';labFillIcons(body);
 if(ADNV.view==='sp'&&ADNV.tab==='fam')requestAnimationFrame(()=>labDrawEdges(ADNV.sp));
 body.querySelectorAll('[data-mode]').forEach(e=>e.onclick=()=>{ADNV.mode=e.dataset.mode;ADNV.simA=null;blip();labRender()});
 body.querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>{ADNV.filt=e.dataset.f;blip();labRender()});
 body.querySelectorAll('[data-tab]').forEach(e=>e.onclick=()=>{ADNV.tab=e.dataset.tab;blip();labRender()});
 body.querySelectorAll('[data-pick]').forEach(e=>e.onclick=()=>{const sp=e.dataset.pick;if(!sp)return;blip();if(ADNV.mode==='sim'){if(!ADNV.simA){ADNV.simA=sp;labRender()}else{ADNV.simB=sp;ADNV.view='sim';labRender()}}else{ADNV.sp=sp;ADNV.tab='fam';ADNV.view='sp';labRender()}});
 body.querySelectorAll('[data-go]').forEach(e=>e.onclick=()=>{const sp=e.dataset.go;if(!sp||sp===ADNV.sp)return;blip();ADNV.sp=sp;labRender()});
 body.querySelectorAll('[data-sim]').forEach(e=>e.onclick=()=>{blip();ADNV.simA=ADNV.sp;ADNV.simB=e.dataset.sim;ADNV.view='sim';labRender()})}
adnScreen=function(){return new Promise(res=>{let ov=$('adnLab');if(!ov){ov=document.createElement('div');ov.id='adnLab';ov.className='ov';
  ov.innerHTML='<div class="panel adnL"><div class="lhead"><button class="lbtn" id="labBack">‹</button><div id="labT"></div><button class="lbtn" id="labX">✕</button></div><div id="labBody"></div></div>';document.body.appendChild(ov)}
 Object.assign(ADNV,{view:'grid',sp:null,simA:null,simB:null,mode:'arbre'});
 $('labX').onclick=()=>{hide('adnLab');res()};
 $('labBack').onclick=()=>{blip();if(ADNV.view==='sim'){ADNV.view=ADNV.sp&&ADNV.mode!=='sim'?'sp':'grid';if(ADNV.mode==='sim')ADNV.simA=null}else if(ADNV.view==='sp')ADNV.view='grid';else if(ADNV.simA)ADNV.simA=null;labRender()};
 show('adnLab');labRender()})};
(function(){const st=document.createElement('style');st.textContent=`
#adnLab{z-index:27}#adnLab .adnL{width:min(96vw,560px);max-height:90vh;display:flex;flex-direction:column;padding:10px 10px 12px;background:linear-gradient(180deg,#151022,#0d0a16)}
.lhead{display:flex;align-items:center;gap:8px;margin-bottom:6px}.lhead #labT{flex:1;font-weight:700;font-size:18px;text-align:center}
.lbtn{width:38px;height:38px;border-radius:12px;border:2px solid #3a2f55;background:#1d1730;color:#efe8ff;font:700 20px 'Fredoka',sans-serif;cursor:pointer}
#labBody{flex:1;overflow:auto;min-height:0;padding:2px}
.lmodes{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}.lmodes button{padding:9px;border-radius:12px;border:2px solid #3a2f55;background:#1d1730;color:#b9add6;font:600 15px 'Fredoka',sans-serif;cursor:pointer}.lmodes button.on{border-color:#3ef0ff;color:#3ef0ff;background:rgba(62,240,255,.1)}
.lfil,.ltabs{display:flex;gap:6px;justify-content:center;margin-bottom:8px;flex-wrap:wrap}.lfil span,.ltabs span{padding:5px 12px;border-radius:999px;border:2px solid #3a2f55;font-size:13px;color:#b9add6;cursor:pointer}.lfil span.on,.ltabs span.on{border-color:#ffd84a;color:#ffd84a;background:rgba(255,216,74,.1)}
.lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:6px}
.lcell{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:12px;border:1px solid #2a2240;background:#17122a;color:#efe8ff;cursor:pointer;font:400 11px 'Fredoka',sans-serif}.lcell small{font-size:11px;line-height:1.1;text-align:center}
.lcell.unk{opacity:.4}.lcell.off{opacity:.35;cursor:default}
.lic{width:48px;height:48px;display:flex;align-items:center;justify-content:center}.lic img{width:100%;height:100%;object-fit:contain}.lic.big{width:92px;height:92px;flex:none}
.ldot{width:26px;height:26px;border-radius:50%;display:block;border:2px solid #0006}.ldot.q{background:#2a2240;color:#8a7aaa;font:700 16px/22px 'Fredoka';text-align:center;font-style:normal}
.lhero{display:flex;gap:12px;align-items:center;padding:6px 8px 10px;border-bottom:1px solid #2a2240;margin-bottom:8px}.lhn{font-size:20px;font-weight:700}.lhn small{font-size:12px;color:#8a7aaa;font-weight:400;margin-left:4px}
.ltree{position:relative;padding:4px 0 6px;overflow-x:auto}.lsvg{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}
.lrow{position:relative;margin:4px 0 18px}.lrl{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8a7aaa;text-align:center;margin-bottom:4px}
.lrn{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:nowrap;min-width:max-content;margin:0 auto}.lgap{width:14px}
.lnode{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:2px;width:86px;padding:6px 4px;border-radius:14px;border:2px solid #2a2240;background:#1a1430;color:#efe8ff;cursor:pointer;font:600 12px 'Fredoka',sans-serif}
.lnode.me{border-color:#ffd84a;box-shadow:0 0 12px rgba(255,216,74,.45)}.lnode.unk{opacity:.5;cursor:default}
.lty{display:flex;gap:3px}.lty i{width:16px;height:5px;border-radius:3px;display:block}
.lleg{display:flex;gap:14px;justify-content:center;font-size:12px;color:#8a7aaa}.lleg .le{display:inline-block;width:22px;height:0;border-top:3px solid #3ef0ff;vertical-align:middle;margin-right:5px}.lleg .le.fus{border-top:3px dashed #ff6af0}
.ldna{display:flex;flex-direction:column;gap:6px}.lbp{display:grid;grid-template-columns:86px 1fr auto;align-items:center;gap:8px;animation:rowIn .3s var(--d,0s) both}
.lbl{font-size:12px;color:#b9add6;text-align:right}.lbar{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--c),transparent)}.lval{font-weight:600;font-size:13px;padding:3px 10px;border-radius:999px;border:1px solid var(--c);color:#efe8ff}
.lnote{font-size:12px;color:#8a7aaa;text-align:center;margin:6px 0}.lfus{display:flex;flex-direction:column;gap:6px}
.lfrow{display:flex;align-items:center;gap:8px;text-align:left;padding:6px 8px;border-radius:12px;border:1px solid #2a2240;background:#17122a;color:#efe8ff;cursor:pointer;font:400 13px 'Fredoka',sans-serif}.lfrow .lic{width:40px;height:40px}`;document.head.appendChild(st)})();
