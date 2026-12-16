/* ---- v4.8 : les dragons ----
   Mira la dragonnière (Ranch) confie des œufs de dragon : un premier au choix (cinq éléments), puis un de plus à chaque nouvelle médaille,
   et tous les derniers quand le Lumeçon (le père des dragons, sous la Grotte de Han) a été vaincu ou capturé.
   Un dragon adolescent ou adulte dans l'équipe : sur la Carte d'Ardenval, toucher une ville déjà visitée → « Voler sur … ».
   Animation : le dragon se pose, le joueur monte sur son dos, envol vers le ciel, traversée des nuages, atterrissage dans la ville choisie. */
const DRG_OEUF=[['🔥','un œuf brûlant, qui fume dans la paille'],['❄️','un œuf couvert de givre'],['🌑',"un œuf noir, qui avale la lumière"],['⚡','un œuf qui grésille quand on le touche'],['🌿','un œuf couvert de mousse']];
try{if(typeof LORE!=='undefined'&&LORE.hab)LORE.hab.Dragon='les crêtes au-dessus de la Meuse, là où nichaient les dragons'}catch(e){}
Object.assign(ACH,{dragon1:['Œuf de dragon',"Recevoir un œuf de Mira la dragonnière"],dragonvol:['Dans les nuages',"Voler à dos de dragon jusqu'à une ville"],dragons5:['Maître des dragons',"Recevoir les cinq œufs de dragon"]});
CH.mira={skin:'#d8a878',hair:'#c83a1a',hs:'long',shirt:'#5a3a8a',coat:0,jacket:'#3a5a2a',pants:'#3a2a1a',boots:'#5a3a1a',hat:'bandana',hatC:'#7a5af0',eye:'#3a8a5a'};
function drgMedailles(){const f=F();let n=0;for(let i=1;i<=8;i++)if(f['badge'+i])n++;return n}
function drgPeutOeuf(){const f=F(),pris=f.drgPris||[];if(pris.length>=5)return 0;if(!pris.length)return 1;
 if(typeof legCaught==='function'&&(legCaught('lumecon')||f.lumeconVu))return 1;return drgMedailles()>(f.drgMed||0)?1:0}
function drgMonture(){return(S.party||[]).find(p=>p.hp>0&&drgStade(p.sp)>=2)||null}
function drgVisite(k){const f=F();return!!({ix:1,ch:f.charl,bx:f.brux,r3:f.alex,jf:f.jfSeen||f.hired,an:f.anv,li:f.lie,ra:f.ranch,r5:f.r5,na:f.namu,ba:f.bast,ga:f.gand,co:f.cote})[k]}
async function talkMira(){const N='Mira la dragonnière',f=F(),pris=f.drgPris||[];
 if(!f.miraVu){f.miraVu=1;await say(N,"Doucement… Ne fais pas de bruit, ils dorment. Je suis Mira. Je viens des Hautes Fagnes, et ce que tu vois là, dans la paille, ce sont des œufs de dragon.");
  await say(N,"Les dragons d'Ardenval descendent tous du Lumeçon, le grand dragon du Doudou. Autrefois, ils portaient les voyageurs d'une ville à l'autre, au-dessus des terrils et des beffrois.");
  await say(N,"Puis plus personne ne les a élevés, et ils se sont cachés. Moi, je veux qu'ils revolent. Mais un dragon a besoin d'un dresseur qui marche beaucoup, et qui l'aime.")}
 if(!S.bag.carnet)return say(N,"Tu n'as même pas de carnet d'élevage ? Va voir Petit Arnaud, près des enclos. Reviens quand tu sauras t'occuper d'un œuf.");
 if(pris.length>=5)return say(N,`Les cinq œufs ont trouvé un dresseur. Les dragons d'Ardenval revolent, grâce à toi. ${drgMonture()?"Et quand tu veux partir, ouvre ta Carte d'Ardenval et touche une ville : ton dragon t'y emmène.":"Quand l'un d'eux sera adolescent (niveau 22), il pourra te porter sur son dos."}`);
 if(!drgPeutOeuf())return say(N,`Ton dernier œuf… il faut d'abord prouver que tu progresses. Reviens avec une nouvelle médaille, et je t'en confierai un autre. ${pris.length===1?'':'Ou alors… va voir le Lumeçon, sous la Grotte de Han. S\'il te reconnaît, je te donnerai tous les autres.'}`);
 if((S.eggs||[]).length>=3)return say(N,"Tu portes déjà trois œufs ! Fais-les éclore d'abord : un œuf de dragon, ça demande toute la place.");
 const rest=[0,1,2,3,4].filter(i=>!pris.includes(i));
 await say(N,pris.length?"Tu es revenu ! Tes progrès ont réveillé un autre œuf. Choisis.":"Je peux t'en confier un. Un seul pour commencer. Regarde-les bien : chacun cache un dragon différent.");
 const c=await choose(N,"Lequel prends-tu ?",[...rest.map(i=>DRG_OEUF[i][0]+' '+DRG_OEUF[i][1][0].toUpperCase()+DRG_OEUF[i][1].slice(1)),'Pas maintenant']);
 if(c==null||c>=rest.length)return say(N,"Prends ton temps. Ils ne vont nulle part… enfin, pas encore.");
 const i=rest[c],sp=DRG_LIGNES[i][0],e=mkEgg(sp,null,rnd()<1/60);e.left=e.total=1500;e.drg=1;if(!giveEgg(e))return;
 f.drgPris=[...pris,i];f.drgMed=drgMedailles();sfx(523,.15);sfx(784,.2);sfx(1046,.3);
 await banner("Tu as reçu un Œuf de dragon !",`${DRG_OEUF[i][0]} Marche pour le faire éclore`,2400);unlock('dragon1');if(f.drgPris.length>=5)unlock('dragons5');
 await say(N,pris.length?"Prends-en soin comme du premier.":"Garde-le au chaud, sur toi, et marche. Beaucoup. Quand il éclora, ce sera un bébé dragon. Au niveau 22, il deviendra adolescent… et il pourra te porter sur son dos.");
 if(!pris.length)await say(N,"Alors, tu ouvriras ta Carte d'Ardenval, tu toucheras une ville que tu connais… et tu verras Ardenval d'en haut. Reviens me voir à chaque nouvelle médaille : il y a d'autres œufs.");
 setObj();saveGame()}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{const m=MAPS.ranch;if(m&&!m.__drg){m.__drg=1;const X=m.ox,Z=m.oz;
  npc(m,'mira',24,10,'left',talkMira);
  // le nid : de la paille et les œufs qui restent
  const nid=new THREE.Group();nid.position.set(X+25,0,Z+10);m.group.add(nid);tp(nid,CYL,'#d8b860',0,.08,0,.55,.16,.55);tp(nid,CYL,'#b89838',0,.13,0,.42,.06,.42);
  const oe=[['#ff7a3a',-.18,-.1],['#bfe8ff',.16,-.14],['#3a2a5a',0,.18],['#ffd84a',-.24,.16],['#7ac04a',.24,.14]].map(([c,x,z])=>tp(nid,SPH,c,x,.3,z,.13,.17,.13));
  setSolid(m,25,10);m.signs['25,10']=()=>say('',(F().drgPris||[]).length>=5?"Le nid est vide. Il reste quelques coquilles, et une odeur de feu de bois.":"Des œufs de dragon, dans la paille tiède. L'un d'eux bouge un peu.");
  m.anim.push(t=>{const p=F().drgPris||[];oe.forEach((o,i)=>{o.visible=!p.includes(i);o.rotation.z=Math.sin(t*3.3+i*2)*.06})})}}catch(e){console.error('dragons',e)}return r}}
// ---------- le vol ----------
async function dragonMenu(n){if(!WMTP[n.k])return null;const dm=drgMonture();if(!dm||!(drgVisite(n.k)||S.testMode))return null;
 hide('wmap');const ru=typeof ruberOK==='function'&&ruberOK(n.k),nom=SP[dm.sp].n;
 const opts=[`🐉 Voler sur ${dm.nick||nom}`,...(ru?['🚗 Appeler Alex (Ruber)']:[]),'Voir le plan'];
 const c=await choose('',`${n.n} : comment y aller ?`,opts);
 if(c===0){await dragonVol(dm,n.k,n.n);return'done'}
 if(ru&&c===1){const[id,x,z]=WMTP[n.k];if(riding)toggleRide(false);sfx(392,.1);sfx(523,.15);toast('ruber',`Ruber · Alex au volant · direction ${n.n}`);await goMap(MAPS[id],x,z,'down');return'done'}
 show('wmap');return'plan'}
function drgCiel(nom,dm){let O=$('volOv');if(!O){O=document.createElement('div');O.id='volOv';document.body.appendChild(O)}
 const G=SP[dm.sp].G||{},c1=G.c1||TC.Dragon,c2=G.c2||'#ffd84a';
 O.innerHTML=`<div class="vNu n1"></div><div class="vNu n2"></div><div class="vNu n3"></div><div class="vDr"><svg viewBox="0 0 200 120" width="200" height="120">
  <g class="vAile"><path d="M95 52 L40 8 L70 50 L20 30 L72 62 Z" fill="${c2}" stroke="#1d1626" stroke-width="3" stroke-linejoin="round"/></g>
  <path d="M30 70 Q10 66 4 80 Q16 74 30 80" fill="${c1}" stroke="#1d1626" stroke-width="3"/>
  <ellipse cx="90" cy="72" rx="58" ry="20" fill="${c1}" stroke="#1d1626" stroke-width="3"/><ellipse cx="96" cy="78" rx="38" ry="10" fill="${c2}" opacity=".7"/>
  <path d="M140 64 Q162 44 176 48 Q190 52 184 62 Q176 70 156 72 Z" fill="${c1}" stroke="#1d1626" stroke-width="3"/><circle cx="174" cy="55" r="3" fill="#1d1626"/>
  <path d="M168 46 L174 34 L176 47 M160 48 L162 36 L168 47" fill="none" stroke="#1d1626" stroke-width="3" stroke-linecap="round"/>
  <g transform="translate(92 34)"><rect x="-8" y="0" width="16" height="22" rx="5" fill="#3a6ad8" stroke="#1d1626" stroke-width="2.5"/><circle cx="0" cy="-6" r="9" fill="#c88a5a" stroke="#1d1626" stroke-width="2.5"/><path d="M-9 -8 Q0 -18 9 -8" fill="#2a1a10"/><path d="M8 6 L24 -6" stroke="#1d1626" stroke-width="4" stroke-linecap="round"/></g>
  <g class="vAile b"><path d="M100 54 L130 6 L118 48 L160 26 L114 64 Z" fill="${c2}" stroke="#1d1626" stroke-width="3" stroke-linejoin="round"/></g></svg></div>
  <div class="vTx"><small>${dm.nick||SP[dm.sp].n} t'emmène</small><b>Cap sur ${nom} !</b></div>`;
 O.classList.add('on');return O}
async function dragonVol(dm,k,nom){const[id,tx,tz]=WMTP[k],M=MAPS[id];if(!M)return;if(riding)toggleRide(false);
 const sleep2=ms=>new Promise(r=>setTimeout(r,ms)),rug=()=>{sfx(110,.7,'sawtooth',.07);sfx(80,.9,'square',.04)};
 const sc=Math.max(1.3,1.9/Math.max(.5,(SP[dm.sp].G||{}).size||1)),haut=()=>.55*sc*((SP[dm.sp].G||{}).size||1)+.35;
 const legs=on=>{const P=player.b&&player.b.P;if(P&&P.legs){P.legs[0].rotation.x=P.legs[1].rotation.x=on?-1.25:0}};
 const mk=()=>{const md=monModel(dm.sp,dm.form);md.g.scale.setScalar(sc);scene.add(md.g);return md};
 let md=null,O=null;const fol=typeof follower!=='undefined'&&follower&&follower.g;
 await qCine(async()=>{try{
  if(fol)fol.visible=false;
  const P0=player.g.position.clone();
  if(!cur.room){// 1. le dragon descend du ciel et se pose à côté
   md=mk();const gx=P0.x+1.5,gz=P0.z+.3;md.g.position.set(gx,9,gz);md.g.rotation.y=-PI/2;
   qShot([P0.x+.8,3.4,P0.z+6.6],[P0.x+.8,1,P0.z]);rug();
   await tween(1100,q=>{const e=1-Math.pow(1-q,3);md.g.position.y=9*(1-e);md.g.rotation.z=Math.sin(q*PI*4)*.08});
   sfx(70,.3,'sine',.1);await sleep2(250);
   // 2. le joueur monte sur son dos
   const a=P0.clone(),b=new V(gx,haut(),gz);player.yawOv=-PI/2;
   await tween(520,q=>{player.g.position.set(a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q+Math.sin(q*PI)*.9,a.z+(b.z-a.z)*q)});legs(1);sfx(660,.08,'triangle',.05);
   await sleep2(300);rug();
   // 3. l'envol
   await tween(1900,q=>{const e=q*q;md.g.position.y=e*18;md.g.position.x=gx+e*3;md.g.rotation.z=-.25*Math.min(1,q*2);
    player.g.position.set(md.g.position.x,md.g.position.y+haut(),gz);if(CINE){CINE.tp.set(P0.x+.8+e*2,3.4+e*11,P0.z+6.6+e*5);CINE.tl.set(md.g.position.x,md.g.position.y+.5,gz);CINE.sm=.12}})}
  else{await fadeOut('#9ad4ff')}
  // 4. au-dessus des nuages
  O=drgCiel(nom,dm);sfx(330,1.2,'sine',.03);
  if(md){scene.remove(md.g);try{disposeModel(md)}catch(e){}md=null}
  legs(0);player.yawOv=null;gotoMap(M,tx,tz,'down');if(fol)fol.visible=false;$('fade').style.opacity=0;
  await sleep2(2600);
  // 5. l'atterrissage
  const P1=player.g.position.clone();md=mk();md.g.rotation.y=0;md.g.position.set(P1.x,14,P1.z-.2);legs(1);
  qShot([P1.x,4.6,P1.z+7.2],[P1.x,6,P1.z]);
  O.classList.add('fin');await sleep2(450);O.classList.remove('on','fin');O.innerHTML='';
  await tween(1700,q=>{const e=1-Math.pow(1-q,3);md.g.position.y=14*(1-e);md.g.rotation.x=.25*(1-q);player.g.position.set(P1.x,md.g.position.y+haut(),P1.z-.2);
   if(CINE){CINE.tl.set(P1.x,md.g.position.y*.6+.6,P1.z);CINE.sm=.1}});
  sfx(60,.35,'sine',.12);rug();await sleep2(350);
  // 6. le joueur descend, le dragon retourne dans sa sphère
  const a=player.g.position.clone();legs(0);await tween(480,q=>{player.g.position.set(a.x+(P1.x+0-a.x)*q,a.y*(1-q)+Math.sin(q*PI)*.6,a.z+(P1.z+.9-a.z)*q)});
  player.place();await sleep2(250);sfx(880,.1,'triangle',.05);
  await tween(420,q=>{md.g.scale.setScalar(sc*(1-q));md.g.position.y=q*.8});
 }finally{if(md){scene.remove(md.g);try{disposeModel(md)}catch(e){}}O=$('volOv');if(O){O.classList.remove('on','fin');O.innerHTML=''}legs(0);player.yawOv=null;try{player.place()}catch(e){}if(fol)fol.visible=true;try{refreshFollower()}catch(e){}$('fade').style.opacity=0}});
 unlock('dragonvol');F().drgVols=(F().drgVols||0)+1;toast('star',`${nom} · à dos de ${dm.nick||SP[dm.sp].n}`);setObj();saveGame()}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.miraVu){const n=(f.drgPris||[]).length,dm=drgMonture();
  Q.push({html:`<span class="grow">${n>=5&&f.drgVols?'✅':'▫️'} <b>Les dragons d'Ardenval</b><br><small>Œufs reçus : ${n}/5${!S.bag.carnet?" · d'abord le carnet de Petit Arnaud":n<5?(drgPeutOeuf()?' · Mira a un œuf pour toi (Ranch)':' · un œuf de plus à chaque médaille'):''} · ${dm?`${dm.nick||SP[dm.sp].n} peut te porter : Carte d'Ardenval → touche une ville`:'au niveau 22, ton dragon pourra te porter'}</small></span>`})}return Q}}
{const st=document.createElement('style');st.textContent=`
#volOv{position:fixed;inset:0;z-index:80;display:none;overflow:hidden;background:linear-gradient(180deg,#3a7ad8 0%,#7ab8f0 55%,#d8ecff 100%);opacity:0;transition:opacity .45s}
#volOv.on{display:block;opacity:1;animation:vIn .45s}#volOv.fin{opacity:0}@keyframes vIn{from{opacity:0}to{opacity:1}}
#volOv .vNu{position:absolute;border-radius:50%;background:radial-gradient(closest-side,#fff,rgba(255,255,255,.75) 60%,rgba(255,255,255,0));filter:blur(1px);animation:vNu 2.6s linear infinite}
#volOv .n1{width:260px;height:90px;top:18%;left:110%}#volOv .n2{width:340px;height:120px;top:62%;left:130%;animation-duration:2s}#volOv .n3{width:180px;height:60px;top:40%;left:160%;animation-duration:3.2s}
@keyframes vNu{to{transform:translateX(-260vw)}}
#volOv .vDr{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);animation:vDr 1.2s ease-in-out infinite alternate}
@keyframes vDr{from{transform:translate(-60%,-55%) rotate(-3deg)}to{transform:translate(-40%,-45%) rotate(3deg)}}
#volOv .vAile{transform-origin:95px 56px;animation:vAile .35s ease-in-out infinite alternate}#volOv .vAile.b{transform-origin:105px 58px}
@keyframes vAile{from{transform:scaleY(1)}to{transform:scaleY(-.4)}}
#volOv .vTx{position:absolute;left:0;right:0;bottom:16%;text-align:center;color:#fff;font-family:'Fredoka',sans-serif;text-shadow:0 2px 0 #1d1626,0 0 12px rgba(0,0,0,.35)}
#volOv .vTx small{display:block;font-size:14px;opacity:.9}#volOv .vTx b{font-size:30px}`;document.head.appendChild(st)}
