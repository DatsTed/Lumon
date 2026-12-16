/* ---- v4.7 : la pêche ----
   Demande de Ted : plusieurs cannes et hameçons, des Lumons d'eau par biome (rivière, canal, mer, océan, étang, rivière souterraine),
   la canne arrive petit à petit avec l'histoire, et à la fin une canne légendaire ultra rare qui donne des IV proches de 100 %.
   Face à l'eau, canne en poche : la bulle d'action apparaît. Lancer → attendre la touche (sans ferrer trop tôt) → FERRER dans le temps →
   MOULINER sans casser la ligne (jauge de tension) → combat contre le Lumon pêché (on peut le capturer).
   Cannes : Vieille canne (Pêcheur Jef, Ixellette, après la 1re médaille) → Bonne canne (Pêcheur Albert, Route 6, après la 4e) →
   Super canne (Pêcheur Rik, en mer) → Canne de Lange Wapper (le gardien du phare, quand les quatre rois des eaux sont pris). */
const CANNES={canne1:{n:'Vieille canne',r:1,win:720,pull:9,soft:0,lv:[6,14]},canne2:{n:'Bonne canne',r:2,win:820,pull:11,soft:2,lv:[16,28]},
 canne3:{n:'Super canne',r:3,win:900,pull:12,soft:4,lv:[30,42],roi:.015},cannemega:{n:'Canne de Lange Wapper',r:4,win:1000,pull:14,soft:6,lv:[44,56],roi:.05,iv:1}};
const HAMECONS=['hamecon','hplombe','leurre','hdore'];
const PECHE_B={riviere:{n:'Rivière',c:[['goujonet',40],['truitelle',30],['moulinet',12]],e:[['goujarmor',8],['truitorrent',6]],roi:'brochemeuse'},
 canal:{n:'Canal et fleuve',c:[['anguillon',45],['carpillon',20],['goujonet',15]],e:[['anguilectre',8]],roi:'escaudron'},
 mer:{n:'Mer du Nord',c:[['crevetton',40],['pliette',30],['krakamoule',12]],e:[['crevetank',8],['plioceane',5]],roi:'harengroi'},
 ocean:{n:'Au large (océan)',c:[['baleinon',35],['pliette',20],['crevetton',15]],e:[['baleinord',8],['plioceane',6]],roi:'abyssor',megaRoi:1},
 lac:{n:'Étang',c:[['carpillon',50],['goujonet',20],['truitelle',10]],e:[['carpatriarche',8]],roi:'genvaline'},
 grotte:{n:'Rivière souterraine',c:[['hanprotee',35],['goujonet',25]],e:[['goujarmor',8]],roi:null}};
const PECHE_MAP={town:'riviere',route:'riviere',route2:'riviere',route6:'riviere',namu:'riviere',dinant:'riviere',outre:'riviere',
 route4:'canal',anv:'canal',route8:'canal',gand:'canal',bruges:'canal',cote:'mer',dunes:'mer',mer:'mer',ranch:'lac',han:'grotte'};
const PECHE_ROIS=['brochemeuse','escaudron','harengroi','genvaline'];
const pechEau=(m,x,z)=>{const t=(m.T&&m.T[z]||[])[x];return t==='~'||t==='='};
Object.assign(ITEMS,{
 canne1:{n:'Vieille canne',d:"Une canne en bambou, offerte par le Pêcheur Jef d'Ixellette. Face à l'eau, touche l'écran pour pêcher. Elle attrape les petits Lumons des rivières, des canaux, de la mer et des étangs.",price:0,quest:1},
 canne2:{n:'Bonne canne',d:"La canne en fibre du Pêcheur Albert, de la Route 6. Les Lumons pêchés sont plus forts, et parfois déjà évolués.",price:0,quest:1},
 canne3:{n:'Super canne',d:"La canne de haute mer du Pêcheur Rik. Elle tient le choc : avec elle, les rois des eaux peuvent mordre (très rarement).",price:0,quest:1},
 cannemega:{n:'Canne de Lange Wapper',d:"La canne du géant d'Anversaille, gardée au phare depuis des siècles. Ultra rare. Les Lumons pêchés avec elle ont des IV presque parfaits, les rois mordent plus souvent, et le roi de l'océan aussi.",price:0,quest:1},
 hamecon:{n:'Hameçon simple',d:"L'hameçon de base. Rien de spécial, mais il fait le travail.",price:0,quest:1,hook:1},
 hplombe:{n:'Hameçon plombé',d:"Il descend au fond : les Lumons pêchés ont 4 niveaux de plus et les évolués mordent deux fois plus souvent.",price:0,quest:1,hook:1},
 leurre:{n:'Leurre lumineux',d:"Il brille dans l'eau. La nuit, les rois des eaux mordent deux fois plus souvent, et ça mord plus vite.",price:0,quest:1,hook:1},
 hdore:{n:'Hameçon doré',d:"Un hameçon en or fin. Les Lumons chromatiques (shiny) mordent quatre fois plus souvent.",price:0,quest:1,hook:1}});
{const rod=(c)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5 28L25 4" stroke="#1d1626" stroke-width="4" stroke-linecap="round"/><path d="M5 28L25 4" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M25 4q4 10 1 17" stroke="#fff" stroke-width="1" fill="none"/><circle cx="9" cy="23" r="3.2" fill="#c8c8d0" stroke="#1d1626" stroke-width="1.5"/><circle cx="26" cy="23" r="2.4" fill="#e8402a" stroke="#1d1626" stroke-width="1.2"/></svg>`;
 const hk=(c)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3v16a6 6 0 1 1-10-4" fill="none" stroke="#1d1626" stroke-width="5" stroke-linecap="round"/><path d="M16 3v16a6 6 0 1 1-10-4" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><path d="M6 15l-1 5 4-2z" fill="${c}" stroke="#1d1626"/></svg>`;
 Object.assign(ICON,{canne1:rod('#c8a060'),canne2:rod('#3a8ae8'),canne3:rod('#e8402a'),cannemega:rod('#f6c80f'),hamecon:hk('#c8c8d0'),hplombe:hk('#6a6a7a'),leurre:hk('#7cfff0'),hdore:hk('#f6c80f')})}
Object.assign(ACH,{pecheur:['Ça mord !',"Pêcher son premier Lumon"],roisdeseaux:['Le roi des eaux',"Capturer les quatre rois des eaux"],abysse:['Vingt mille lieues',"Capturer Abyssor, le roi de l'océan"]});
function pechS(){S.peche=S.peche||{hook:'hamecon',prises:{},rois:{},n:0};return S.peche}
function pechCanne(){return['cannemega','canne3','canne2','canne1'].find(k=>S.bag[k])}
function pechBiome(m,x,z){let b=PECHE_MAP[m.id];if(!b||!pechEau(m,x,z))return null;
 if(b==='mer'){let ok=1;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)if(!pechEau(m,x+dx,z+dz))ok=0;if(ok)b='ocean'}return b}
function pechCible(){if(!player||!cur)return null;const[dx,dz]=DV[player.dir],x=player.x+dx,z=player.z+dz,k=x+','+z;
 if(cur.npcs.some(n=>!n.hidden&&n.x===x&&n.z===z)||cur.signs[k]||cur.doors[k]||(cur.items[k]&&!F()[cur.items[k].flag]))return null;
 return pechCanne()&&pechBiome(cur,x,z)?[x,z]:null}
function pechTirage(b,ck,hook){const C=CANNES[ck],B=PECHE_B[b],P=pechS(),R=rnd,nuit=!!(typeof ENV!=='undefined'&&ENV.night);
 let roi=0;if(B.roi&&C.roi&&(!B.megaRoi||ck==='cannemega')&&!(P.rois[B.roi]&&rnd()<.5)){let p=C.roi*(hook==='hplombe'?1.5:1)*(hook==='leurre'&&nuit?2:1);if(R()<p)roi=1}
 if(roi)return{sp:B.roi,lv:ck==='cannemega'?60:50,roi:1};
 const L=B.c.filter(([s])=>SP[s]).map(([s,w])=>[s,w]);if(C.r>=2)B.e.filter(([s])=>SP[s]).forEach(([s,w])=>L.push([s,w*(hook==='hplombe'?2:1)]));
 let t=R()*L.reduce((a,[,w])=>a+w,0),sp=L[0][0];for(const[s,w]of L){t-=w;if(t<=0){sp=s;break}}
 const lv=C.lv[0]+Math.floor(R()*(C.lv[1]-C.lv[0]+1))+(hook==='hplombe'?4:0);return{sp,lv:Math.min(100,lv),roi:0}}
// la bulle d'action et le geste
{const a0=actTarget;actTarget=function(){const r=a0.apply(this,arguments);if(r)return r;const c=pechCible();return c?new V(cur.ox+c[0],.9,cur.oz+c[1]):null}}
{const i0=interact;interact=function(){const c=pechCible();if(c&&!busy){runScript(()=>pecheLancer(c[0],c[1]));return}return i0.apply(this,arguments)}}
async function pecheLancer(x,z){const P=pechS(),ck=pechCanne(),C=CANNES[ck],b=pechBiome(cur,x,z),hook=S.bag[P.hook]?P.hook:'hamecon',m=cur;if(!b||!C)return;
 const nuit=!!(typeof ENV!=='undefined'&&ENV.night);
 // la canne dans les mains, le bouchon sur l'eau
 const g=new THREE.Group();scene.add(g);const bx=m.ox+x,bz=m.oz+z;
 const bou=new THREE.Group();bou.position.set(bx,.05,bz);g.add(bou);tp(bou,SPH,'#ffffff',0,.05,0,.09,.06,.09);tp(bou,SPH,'#e8402a',0,.11,0,.09,.06,.09);
 const rond=tp(g,TOR,'#bfe6ff',bx,.04,bz,.2,.2,.2,{r:[PI/2,0,0],op:.6,ol:false});rond.visible=false;
 const canne=tp(player.g,CYL,ck==='cannemega'?'#f6c80f':ck==='canne3'?'#e8402a':ck==='canne2'?'#3a8ae8':'#c8a060',.22,.95,.35,.025,1.5,.025,{r:[1.05,0,0]});
 let O=$('pecheOv');if(!O){O=document.createElement('div');O.id='pecheOv';document.body.appendChild(O)}
 O.innerHTML=`<div class="pqBox"><div class="pqT">🎣 ${PECHE_B[b].n} · ${C.n}${hook!=='hamecon'?' · '+ITEMS[hook].n:''}</div><div class="pqM" id="pqM">Tu lances ta ligne…</div>
  <div class="pqBars" id="pqBars"><div><small>Moulinet</small><i><b id="pqP"></b></i></div><div><small>Tension</small><i class="t"><b id="pqT"></b></i></div></div>
  <button class="pqB" id="pqB">Attendre…</button><button class="pqX" id="pqX">Ranger la canne</button></div>`;O.classList.add('on');
 let tap=0,stop=0;const B=$('pqB');B.onpointerdown=e=>{e.preventDefault();tap++};$('pqX').onclick=()=>{stop=1};
 const msg=t=>{$('pqM').innerHTML=t};const att=ms=>new Promise(r=>setTimeout(r,ms));const bot=()=>window.__pecheBot;
 let res=null;sfx(300,.12,'triangle',.05);setTimeout(()=>sfx(180,.15,'sine',.06),250);
 try{
  // 1. l'attente : ne pas ferrer trop tôt
  B.textContent='FERRER !';B.classList.add('wait');msg('Le bouchon flotte… <small>attends qu\'il plonge !</small>');
  const tw=(1400+rnd()*3200)*(hook==='leurre'&&nuit?.6:1),t0=performance.now();tap=0;
  while(performance.now()-t0<tw){if(stop){res='stop';break}if(tap){res='tot';break}bou.position.y=.05+Math.sin(performance.now()/300)*.02;await att(40)}
  if(res==='tot'){msg('Trop tôt ! Le poisson s\'est méfié…');sfx(200,.2,'sawtooth',.04);await att(1200)}
  if(!res){// 2. la touche
   const f=pechTirage(b,ck,hook),win=Math.max(380,C.win-(f.roi?280:0));B.classList.remove('wait');B.classList.add('go');msg('<b class="pqEx">!</b> Ça mord !');rond.visible=true;
   sfx(880,.08,'square',.06);sfx(1320,.1,'square',.05);if(navigator.vibrate)try{navigator.vibrate(120)}catch(e){}
   const t1=performance.now();tap=0;let ok=0;while(performance.now()-t1<win){if(stop)break;if(tap||(bot()&&performance.now()-t1>120)){ok=1;break}bou.position.y=-.08+Math.sin(performance.now()/60)*.03;rond.scale.setScalar(1+(performance.now()-t1)/win*1.5);await att(20)}
   rond.visible=false;
   if(!ok){if(!stop){msg('Trop tard… Il s\'est décroché.');sfx(220,.25,'sine',.05);await att(1200)}res='rate'}
   else{// 3. le moulinet
    B.classList.remove('go');B.classList.add('reel');B.textContent='MOULINER !';$('pqBars').classList.add('on');msg(f.roi?'<b>Énorme !</b> Ça tire très fort…':'Mouline, mais pas trop vite : la ligne peut casser !');
    let p=10,te=20,last=performance.now();const force=(f.roi?17:6+f.lv*.12)*(ck==='cannemega'?.8:1),lim=performance.now()+12000;tap=0;
    while(true){const now=performance.now(),dt=(now-last)/1000;last=now;if(stop){res='stop';break}
     if(bot()&&te<55&&rnd()<.5)tap++;
     while(tap>0){tap--;p+=C.pull*(f.roi?.65:1);te+=(f.roi?18:13)-C.soft;sfx(500+p*4,.03,'square',.025)}
     te=Math.max(0,te-34*dt);p=Math.max(0,p-force*dt);
     $('pqP').style.width=Math.min(100,p)+'%';$('pqT').style.width=Math.min(100,te)+'%';$('pqT').style.background=te>75?'#ff3b3b':te>50?'#ffb020':'#5ad15a';
     bou.position.y=-.1+Math.sin(now/45)*.04;bou.position.x=bx+Math.sin(now/170)*.15;
     if(te>=100){msg('<b>CRAC !</b> La ligne a cassé…');sfx(120,.3,'sawtooth',.06);res='casse';await att(1300);break}
     if(p>=100){res=f;break}if(now>lim){msg('Il a filé au fond… Trop lent !');res='fuite';await att(1200);break}await att(30)}}}
 }finally{O.classList.remove('on');O.innerHTML='';scene.remove(g);if(canne&&canne.parent)canne.parent.remove(canne)}
 if(!res||typeof res==='string')return;
 // 4. le Lumon pêché
 const f=res,mon=mkMon(f.sp,f.lv);let sh=(hook==='hdore'?4:1)/400;if(rnd()<sh)mon.shiny=true;
 if(CANNES[ck].iv){mon.iv=[0,0,0,0].map(()=>26+Math.floor(rnd()*6));try{calc(mon);mon.hp=mon.mhp}catch(e){}}
 P.n=(P.n||0)+1;sfx(400,.1,'sine',.08);setTimeout(()=>sfx(260,.2,'sine',.06),120);
 await banner(f.roi?'UN ROI DES EAUX !':'Ça mord !',`${SP[f.sp].n} sort de l'eau !`,f.roi?2200:1300);
 const r=await battle({wild:mon,music:f.roi?'boss':undefined,peche:1,decor:{riviere:'vallee',canal:'canal',mer:'mer',ocean:'mer',lac:'campagne',grotte:'grotte'}[b]||'vallee'});
 if(r==='caught'){P.prises[f.sp]=(P.prises[f.sp]||0)+1;unlock('pecheur');if(PECHE_ROIS.includes(f.sp)||f.sp==='abyssor'){P.rois[f.sp]=1;toast('star',`${SP[f.sp].n} rejoint ta collection des rois !`)}
  if(PECHE_ROIS.every(s=>P.rois[s]))unlock('roisdeseaux');if(P.rois.abyssor)unlock('abysse')}
 setObj();saveGame()}
// ---------- les pêcheurs : la canne arrive avec l'histoire ----------
function pechNpc(m,txt){return m&&m.npcs.find(n=>n.__pechK===txt||(n.talk&&String(n.talk).includes(txt)))}
async function pechJef(t0){const f=F(),N='Pêcheur Jef';
 if(!S.bag.canne1&&f.badge1){await say(N,"T'as eu ta médaille au terril ? Alors t'es un vrai, fieu. Tiens : ma vieille canne. Elle a pêché dans la Meuse avant que ton père soit né.");
  give('canne1');give('hamecon');pechS();await banner('Tu as reçu la Vieille canne !','Face à l\'eau : touche l\'écran',2000);
  await say(N,"Tu te mets face à l'eau, tu lances. Le bouchon plonge : tu ferres ! Et après tu moulines, doucement, sinon crac. Chaque eau a ses Lumons : rivière, canal, mer, étang…");
  await say(N,"Et si un jour tu passes sur la Route 6, au bord de la Meuse, va voir Albert. Il a une meilleure canne que la mienne. Il le dit à tout le monde, d'ailleurs.");setObj();saveGame();return}
 if(S.bag.canne1&&!S.bag.canne2)return say(N,`Alors, ça mord ? ${pechS().n||0} prise${(pechS().n||0)>1?'s':''}… Pas mal ! Pour une meilleure canne, va voir Albert sur la Route 6, quand tu auras ta 4e médaille.`);
 return t0()}
async function pechAlbert(t0){const f=F(),N='Pêcheur Albert';if(!f.albert)return t0();
 if(S.bag.canne1&&!S.bag.canne2&&f.badge4){await say(N,"Jef t'envoie ? Ce vieux Jef ! Il pêche encore avec du bambou… Toi, t'as déjà quatre médailles : tu mérites mieux.");
  give('canne2');give('hplombe');await banner('Tu as reçu la Bonne canne !','et un Hameçon plombé',2000);
  await say(N,"L'hameçon plombé va au fond : les Lumons sont plus costauds, et les évolués mordent plus. Pour le changer : Sac → Objets importants → touche l'hameçon → « Équiper ».");setObj();saveGame();return}
 if(S.bag.canne2&&!S.bag.leurre){const c=await choose(N,"J'ai aussi un Leurre lumineux. La nuit, ça attire les gros… très gros. 2 000 €, pour toi.",["Acheter (2 000 €)","Non merci"]);
  if(c===0){if(S.money<2000)return say(N,"Reviens avec des sous, fieu.");S.money-=2000;give('leurre');toast('money','-2 000 €');await say(N,"Il brille dans le noir. Les rois des eaux, eux, sortent la nuit. Je dis ça, je dis rien.");saveGame()}return}
 if(S.bag.canne2)return say(N,"La Meuse et la Sambre se rejoignent ici. Deux rivières, deux fois plus de poissons. C'est mathématique.");
 return t0()}
async function pechRik(t0){const f=F(),N='Pêcheur Rik';
 if(!f.merT2)return t0();
 if(S.bag.canne2&&!S.bag.canne3){await say(N,"Tu m'as battu à la loyale. Alors je vais te confier un secret : ma Super canne. Avec elle, même les rois des eaux peuvent mordre.");
  give('canne3');give('hdore');await banner('Tu as reçu la Super canne !','et un Hameçon doré',2000);
  await say(N,"Les quatre rois : le Brochemeuse dans la Meuse, l'Escaudron dans l'Escaut et les canaux, le Harengroi ici, en mer, et la Genvaline dans les étangs. Une chance sur cent, et encore.");
  await say(N,"On raconte que celui qui les attrape tous les quatre… va voir Staf, le gardien du phare. Il a quelque chose qui appartenait à un géant.");setObj();saveGame();return}
 if(S.bag.canne3)return say(N,`Rois des eaux attrapés : ${PECHE_ROIS.filter(s=>pechS().rois[s]).length}/4. Au large, là où il n'y a que de l'eau autour du bouchon, c'est l'océan. Il y vit un cinquième roi… mais il ne mord qu'à une canne de géant.`);
 return say(N,"Ici, ça mord. Mais avec ta canne de rivière, tu n'attraperas que des crevettes. Reviens avec une vraie canne, celle d'Albert, et on parlera.")}
async function pechStaf(t0){const P=pechS(),N='Gardien du phare Staf';
 if(S.bag.canne3&&!S.bag.cannemega){const n=PECHE_ROIS.filter(s=>P.rois[s]).length;
  if(n<4)return say(N,`Les rois des eaux… ${n}/4. Quand tu les auras tous attrapés, reviens me voir. J'ai là-haut, dans le phare, une canne que personne n'a jamais pu soulever.`);
  await qCine(async()=>{await say(N,"Les quatre rois ! Alors c'est toi… Monte avec moi.");await say(N,"Voilà la canne du Lange Wapper, le géant d'Anversaille. Il pêchait des baleines avec, et les rendait à la mer en riant.");
   give('cannemega');await banner('Canne de Lange Wapper !','Ultra rare · IV presque parfaits',2600);
   await say(N,"Tout ce que tu pêcheras avec elle sera exceptionnel. Et au large, le roi de l'océan, Abyssor, mordra peut-être… S'il te voit.")});setObj();saveGame();return}
 return t0()}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{
  const w=(n,fn,k)=>{if(n&&!n.__peche){n.__peche=1;n.__pechK=k;const t0=n.talk;n.talk=()=>fn(t0)}};
  w(NPC.fisher||pechNpc(TOWN,'Pêcheur Jef'),pechJef,'Pêcheur Jef');w(pechNpc(MAPS.route6,'Pêcheur Albert'),pechAlbert,'Pêcheur Albert');w(pechNpc(MAPS.mer,'Pêcheur Rik'),pechRik,'Pêcheur Rik');w(NPC.gardien||pechNpc(MAPS.mer,'Gardien du phare Staf'),pechStaf,'Gardien du phare Staf')
 }catch(e){console.error('peche',e)}return r}}
// équiper un hameçon depuis sa fiche
{const f0=ficheScreen;ficheScreen=function(k){const p=f0.apply(this,arguments);try{if(ITEMS[k]&&ITEMS[k].hook){const fb=document.querySelector('#ficheOv .fB'),P=pechS(),on=P.hook===k;
  const b=document.createElement('button');b.className='btn';b.textContent=on?'Équipé ✓':'Équiper';b.disabled=on;b.onclick=()=>{P.hook=k;b.textContent='Équipé ✓';b.disabled=true;sfx(880,.08,'triangle',.06);saveGame()};fb.insertBefore(b,fb.firstChild)}}catch(e){}return p}}
{const fu=ficheUsage;ficheUsage=function(k){if(CANNES[k])return "Face à l'eau, touche l'écran (la bulle d'action apparaît). Attends que le bouchon plonge, ferre, puis mouline sans casser la ligne. La meilleure canne de ton sac sert toujours.";
  if(ITEMS[k]&&ITEMS[k].hook)return `${pechS().hook===k?'Équipé en ce moment.':"Touche « Équiper » pour le mettre au bout de ta ligne."} Un seul hameçon à la fois.`;return fu.apply(this,arguments)}}
{const j0=journal;journal=function(){const Q=j0(),P=S.peche;if(S.bag&&S.bag.canne1&&P){const n=PECHE_ROIS.filter(s=>P.rois[s]).length,ck=pechCanne();
  Q.push({html:`<span class="grow">${S.bag.cannemega?'✅':'▫️'} <b>La pêche</b><br><small>${CANNES[ck].n} · ${P.n||0} prise${(P.n||0)>1?'s':''} · rois des eaux ${n}/4${S.bag.cannemega?(P.rois.abyssor?' · Abyssor ✓':' · Abyssor, au large…'):!S.bag.canne2?' · Bonne canne : Albert, Route 6 (4e médaille)':!S.bag.canne3?' · Super canne : Rik, en mer':n<4?' · puis le gardien du phare':' · va voir Staf au phare !'}</small></span>`})}return Q}}
{const st=document.createElement('style');st.textContent=`
#pecheOv{position:fixed;left:0;right:0;bottom:0;z-index:65;display:none;padding:0 4% calc(env(safe-area-inset-bottom,0px) + 10px);pointer-events:none}#pecheOv.on{display:block}
#pecheOv .pqBox{pointer-events:auto;background:linear-gradient(180deg,rgba(14,34,58,.92),rgba(6,16,30,.96));border:3px solid #7cc8ff;border-radius:20px;padding:10px 12px;color:#e8f4ff;text-align:center;box-shadow:0 0 24px rgba(60,160,255,.35);font-family:'Fredoka',sans-serif}
#pecheOv .pqT{font-size:12px;color:#9ad4ff}#pecheOv .pqM{font-size:17px;margin:4px 0 8px;min-height:24px}#pecheOv .pqM small{font-size:12px;color:#9ad4ff}
#pecheOv .pqEx{display:inline-block;color:#ffd84a;font-size:30px;animation:pqEx .3s infinite alternate}@keyframes pqEx{to{transform:scale(1.3)}}
#pecheOv .pqBars{display:none;gap:8px;margin-bottom:8px}#pecheOv .pqBars.on{display:flex}#pecheOv .pqBars>div{flex:1;text-align:left}#pecheOv .pqBars small{font-size:11px;color:#9ad4ff}
#pecheOv .pqBars i{display:block;height:12px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}#pecheOv .pqBars b{display:block;height:100%;width:0;background:#3a8ae8}
#pecheOv .pqB{width:100%;height:72px;border-radius:18px;border:3px solid #ffd84a;background:#2a3a5a;color:#fff;font:700 24px 'Fredoka',sans-serif;touch-action:none}
#pecheOv .pqB.wait{opacity:.75}#pecheOv .pqB.go{background:#e8402a;animation:pqEx .2s infinite alternate}#pecheOv .pqB.reel{background:#1a7a4a}
#pecheOv .pqX{margin-top:6px;background:none;border:0;color:#9ad4ff;font-size:12px;text-decoration:underline}`;document.head.appendChild(st)}
