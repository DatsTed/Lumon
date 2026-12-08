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
 H('Voix');A('vx','💬 Voix des personnages',VXL[OPT.vx|0]);A('vname','🗣 Voix utilisée',`<b style="color:#3ef0ff">${voiceLabel()}</b>`);A('voice','🎙 Lecture du Lumidex',onf(OPT.voice));
 H('Combat');A('auto','🤖 Combat automatique',onf(OPT.bauto));A('spd','⏩ Vitesse des combats',`<b style="color:#ffd84a">×${OPT.bspd||1}</b>`);A('anim','✦ Animations de combat',onf(OPT.anim));
 H('Texte');A('txt','✎ Vitesse du texte',`<b style="color:#ffd84a">${'▮'.repeat(OPT.txt)}${'▯'.repeat(3-OPT.txt)} ${OPT.txt}</b>`);
 H('Avancé');A('test','🧪 Mode test',onf(S&&S.testMode));if(S&&S.testMode)A('duo','⚔ <b>Combat 2 contre 2 aléatoire</b>','<b style="color:#ffd84a">test</b>',!player||!!B);
 const i=await pickList('Options · Lumons v'+LUMONS_VER,R.map(r=>({html:r.html,dis:r.dis})));if(i<0)break;const k=R[i].k;
 if(k==='vol'){hide('pick');await volumePanel()}if(k==='mus'){OPT.music^=1;musicOn=!!OPT.music}if(k==='sfx')OPT.sfx^=1;if(k==='anim')OPT.anim^=1;if(k==='txt')OPT.txt=OPT.txt%3+1;if(k==='voice'){OPT.voice^=1;if(!OPT.voice)hushDex()}
 if(k==='auto')OPT.bauto=OPT.bauto?0:1;if(k==='spd')OPT.bspd=(OPT.bspd||1)%3+1;
 if(k==='vx'){OPT.vx=((OPT.vx|0)+1)%3;saveOpt();hide('pick');if(OPT.vx===1)await say('Fifi le Firat',"Bonjour ! Moi c'est Fifi ! Ça fait flaisir !");if(OPT.vx===2){if(!window.speechSynthesis)await say('',"Cet appareil ne sait pas lire à voix haute. Les petits bips restent disponibles.");else await say('Luciole',"Coucou ! Maintenant, on te parle pour de vrai. Enfin… presque.")}}
 if(k==='vname'){const L=frVoices();if(L.length){const j=(L.findIndex(v=>v.name===OPT.vname)+1)%L.length;OPT.vname=L[j].name;dexVoice=L[j];hushDex();const u=new SpeechSynthesisUtterance("Bonjour ! C'est la voix qui lira le Lumidex et les personnages.");u.voice=L[j];u.lang=L[j].lang;u.rate=1.06;speechSynthesis.speak(u)}}
 if(k==='duo'){hide('pick');await testDuo();continue}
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
