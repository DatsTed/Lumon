/* ---- v2.5 : nouvelles zones d'Ardenval ----
   Grotte de Han (depuis la Route 7) : camp de fouilles du paléontologue Dollo, Kétosaures qui creusent, galerie
   plongée dans le noir (il faut la Lanterne de mineur), Salle du Dôme et l'énigme des trois braseros du Doudou,
   Docteur Ossa et l'Os de Bernissart (→ Iguanodor), puis l'Antre du Lumeçon.
   Hautes Fagnes (sortie nord de la grotte) : caillebotis, Croix des Fiancés, Signal de Botrange et son quiz → Botrangel.
   Mer du Nord (depuis la digue de la Côte du Nord, avec la planche de Margot et un Lumon Eau) : surf, îles, phare,
   épave du banc de sable et l'énigme du Lange Wapper → Wapperzee.
   Tout est protégé : une erreur dans une zone ne doit jamais empêcher le reste du monde de se construire. */
let GROTTE=null,ANTRE=null,FAGNES=null,MER=null;
const SURFB={on:false,m:null};
const LEG={lumecon:{flag:'legLumecon',lv:55},botrangel:{flag:'legBotrangel',lv:55},wapperzee:{flag:'legWapper',lv:55}};
const legCaught=k=>!!(S&&S.flags&&F()[LEG[k].flag]);
const legCount=()=>Object.keys(LEG).filter(legCaught).length;

function aGlow(g,x,y,z,col,sc=1.6){const sm=new THREE.SpriteMaterial({map:glowTex(),color:col,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}),sp=new THREE.Sprite(sm);sp.position.set(x,y,z);sp.scale.set(sc,sc,1);g.add(sp);return sp}
// ---------- décor de grotte : murs de roche autour des galeries, stalagmites, sol sombre
function caveWalls(m,T,col='#4a3f3a'){const g=m.group,W=T[0].length,H=T.length,L=[];
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){if(T[z][x]!=='w')continue;setSolid(m,x,z);let near=false;for(let dz=-1;dz<=1&&!near;dz++)for(let dx=-1;dx<=1;dx++){const t=T[z+dz]&&T[z+dz][x+dx];if(t&&t!=='w'){near=true;break}}if(near)L.push([x,z])}
 const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshToonMaterial({gradientMap:GRAD}),L.length),d=new THREE.Object3D(),c=new THREE.Color();
 L.forEach(([x,z],k)=>{const h=1.6+hsh(x,z,4)*1.2;d.position.set(m.ox+x,h/2-.1,m.oz+z);d.scale.set(1.02,h,1.02);d.updateMatrix();im.setMatrixAt(k,d.matrix);c.set(col);c.offsetHSL(0,0,(hsh(x,z,7)-.5)*.08);im.setColorAt(k,c)});
 im.instanceColor.needsUpdate=true;im.castShadow=true;im.receiveShadow=true;g.add(im);
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(W+30,H+30),new THREE.MeshBasicMaterial({color:'#120e16'}));pl.rotation.x=-PI/2;pl.position.set(m.ox+(W-1)/2,-.12,m.oz+(H-1)/2);g.add(pl)}
function stalag(m,x,z,h=.9){add(m.group,new THREE.ConeGeometry(.22,h,7),'#8a7f78',m.ox+x,h/2,m.oz+z,{ol:.02});add(m.group,new THREE.ConeGeometry(.12,h*.6,6),'#9a8f88',m.ox+x+.2,h*.3,m.oz+z+.15,{ol:.015});setSolid(m,x,z)}
// Lumon légendaire posé dans le décor (flotte doucement, halo)
function legModel(m,sp,x,z,s,col){const r=monModel(sp);r.g.position.set(m.ox+x,.15,m.oz+z);r.g.scale.setScalar(s*(MSCALE[sp]||1));m.group.add(r.g);
 const gl=aGlow(m.group,m.ox+x,.7,m.oz+z,col,2.6);m.anim.push(t=>{if(!r.g.visible)return;r.g.position.y=.15+Math.sin(t*1.5)*.08;r.g.rotation.y=Math.sin(t*.4)*.35});return{r,gl,show(v){r.g.visible=v;if(gl&&gl.visible!==undefined)gl.visible=v}}}
async function legendBattle(sp,intro){const L=LEG[sp];if(legCaught(sp))return;if(!alive().length){await say('',"Ton équipe est épuisée. Va d'abord te soigner.");return}
 for(const t of intro)await say('',t);flashScr('#ffffff',500,.6,'screen');sfx(220,.6,'sawtooth',.08);await sleep(300);
 const w=mkMon(sp,L.lv);w.iv=w.iv.map(v=>Math.max(v,20));calc(w);w.hp=w.mhp;S.dex.seen[sp]=1;
 const r=await battle({wild:w,music:'boss'});
 if(r==='caught'){F()[L.flag]=1;advRefresh();await banner(`${SP[sp].n} est à toi !`,`Légendaire ${legCount()} / 3`,2600);if(legCount()===3)await say('',"Les trois légendes d'Ardenval sont réunies dans ton équipe et ton PC. Quelque part, le paléontologue Dollo doit en tomber de sa chaise.")}
 else if(r==='win')await say('',`${SP[sp].n} s'effondre… puis se relève d'un coup et disparaît. Un légendaire ne se laisse pas battre : il faut le capturer. Il reviendra au même endroit.`);
 else if(r==='run')await say('',`${SP[sp].n} te regarde partir. Il t'attendra.`);saveGame()}

// ---------- Grotte de Han
function buildGrotte(){const W=30,H=22,m=GROTTE=makeMap('grotte',W,H,4000,0,'keto'),T=grid(W,H,'w');m.room=1;
 rect(T,2,15,9,20,'D');rect(T,5,21,6,21,'D');rect(T,6,9,7,15,'D');rect(T,3,2,15,9,'D');rect(T,9,0,10,2,'D');rect(T,15,5,21,6,'D');rect(T,20,7,28,15,'D');rect(T,24,16,24,20,'D');
 const R=T.map(r=>r.map(t=>t==='w'?'K':t));terrain(m,R);caveWalls(m,T);
 [[5,4],[9,3],[12,7],[4,8],[14,3],[22,12],[26,11],[21,10]].forEach(([x,z])=>stalag(m,x,z,.7+hsh(x,z,2)*.6));
 // camp de fouilles : tente, caisses, lampe
 {const g=m.group;add(g,new THREE.ConeGeometry(1.1,1.3,4),'#c8a85a',m.ox+3,.65,m.oz+16,{ol:.03,r:[0,PI/4,0]});setSolid(m,3,16);setSolid(m,2,16);
  box(g,.7,.6,.7,m.ox+8,.3,m.oz+16,'#8a6a4a',{ol:.03});setSolid(m,8,16);box(g,.6,.5,.6,m.ox+8,.85,m.oz+16,'#9a7a5a',{ol:.02});aGlow(g,m.ox+5,1.2,m.oz+16,'#ffd27a',2.2)}
 sg(m,9,19,"Grotte de Han — camp de fouilles du Muséum de Bruxellia. Casque obligatoire. (Personne n'a de casque.)",true);
 for(const x of[5,6])m.steps[x+','+(H-1)]=()=>goMap(ROUTE7,17,2,'down');arrows(m,[[5,H-1],[6,H-1]],'down');
 for(const x of[9,10])m.steps[x+',0']=()=>goMap(FAGNES,2,17,'up');arrows(m,[[9,0],[10,0]],'up');
 m.wildTile=(x,z)=>!(z>=15&&x<=9);m.grassRate=.07;
 m.wildAt=z=>[['hanflette',36,39,14],['grottenoir',38,40,6],['stalagnon',36,39,12],['ratoir',36,38,8],['scorion',36,39,8],['gravenfant',37,39,ENV.night?10:4]];
 // la galerie noire (lanterne) et le rocher de l'énigme
 m.dark=[];for(const z of[5,6]){const v=box(m.group,1,2.6,1,m.ox+16,1.2,m.oz+z,'#050308',{ol:false,cast:false});v.material.transparent=true;v.material.opacity=.93;m.dark.push(v);m.signs['16,'+z]=async()=>say('',S.bag.lanterne?"La lanterne éclaire la galerie.":"Le noir complet. Impossible d'avancer sans lumière… Les Kétosaures de la Salle d'Armes ont sûrement une lanterne.")}
 m.boulder=tp(m.group,DOD,'#7a7570',m.ox+24,.5,m.oz+16,.62,.55,.6,{th:.03});m.signs['24,16']=async()=>say('',F().brazOK?"Le passage est libre.":"Un énorme rocher bouche le passage. Gravé dessus : « Rejoue le Lumeçon, et le dragon s'éveillera. »");
 // énigme des trois braseros du Doudou
 m.braz=[];const BZ=[['dragon',21,8,'Le Dragon'],['chinchins',27,8,'Les Chinchins'],['georges',27,14,'Saint Georges']];
 BZ.forEach(([id,x,z,n])=>{const g=m.group;add(g,new THREE.CylinderGeometry(.28,.34,.7,10),'#5a4a3a',m.ox+x,.35,m.oz+z,{ol:.02});setSolid(m,x,z);
  const fl=add(g,new THREE.ConeGeometry(.2,.45,8),'#ff8a2a',m.ox+x,.95,m.oz+z,{emi:'#ff6a1a',ol:false,cast:false});const gl=aGlow(g,m.ox+x,1,m.oz+z,'#ff8a3a',1.6);
  m.braz.push({id,fl,gl});m.signs[x+','+z]=()=>brasero(id,n)});
 sg(m,23,8,"Plaque de bronze : « Au Doudou, d'abord le Dragon tourne sur la Grand-Place. Puis les Chinchins le harcèlent. Et Saint Georges frappe en dernier. »",false);
 m.anim.push(t=>m.braz.forEach((b,i)=>{if(b.fl.visible)b.fl.scale.y=1+Math.sin(t*9+i)*.15}));
 m.steps['24,20']=()=>goMap(ANTRE,6,9,'up');
 // personnages
 NPC.dollo=npc(m,'fernand',4,17,'right',dolloTalk);
 (npc(m,'miner',8,19,'left',async()=>say('Guide Benoît',"La Grotte de Han, c'est la Lesse qui l'a creusée, goutte après goutte, pendant des centaines de milliers d'années. Le tram de Han, lui, roule depuis 1906. Moins longtemps, donc.")));
 const k1=npc(m,'keto',11,5,'left',async()=>F().ketoGh1?say('Kétosaure Jonas',"Prends-la, ta lanterne. De toute façon, le Docteur nous paie en chips."):trainerSpot(m.trainers[0],1));
 m.trainers.push({c:k1,range:3,flag:'ketoGh1',name:'Kétosaure Jonas',key:'keto',smart:.5,mons:()=>[mkMon('ratoir',37),mkMon('rouillard',38)],
  intro:"Hé ! Zone de fouille privée ! Le Docteur Ossa cherche un os qui vaut une fortune, et personne d'autre ne le touchera !",win:"Ouille… Tiens, garde ma lanterne, j'ai plus envie de creuser.",reward:['lanterne',1]});
 const k2=npc(m,'keto2',22,9,'left',async()=>F().ketoGh2?say('Kétosaure Lila',"Le Docteur dit que l'os vaut un million. Moi je dis que c'est un vieux bout de poulet."):trainerSpot(m.trainers[1],1));
 m.trainers.push({c:k2,range:3,flag:'ketoGh2',name:'Kétosaure Lila',key:'keto2',smart:.55,mons:()=>[mkMon('scorion',38),mkMon('rouillosaure',39)],
  intro:"T'as passé la galerie noire ? Pas mal. Mais le Dôme, c'est chez nous maintenant !",win:"Bon. Le Docteur va pas être content.",reward:['megalumi',1]});
 NPC.ossa=npc(m,'keto',24,10,'down',ossaTalk);
 m.hook=(x,z)=>{const f=F();if(!f.grotte){f.grotte=1;return async()=>{await banner('Grotte de Han','Les galeries de la Lesse',2400)}}return null}}

async function brasero(id,n){const f=F(),m=GROTTE;if(f.brazOK){await say('',`Le brasero « ${n} » brûle fièrement.`);return}
 const seq=m.seq||(m.seq=[]);if(seq.includes(id)){await say('',`Le brasero « ${n} » brûle déjà.`);return}
 seq.push(id);sfx(330+seq.length*120,.15,'triangle',.1);advRefresh();await say('',`Tu allumes le brasero « ${n} ».`);
 const ok=['dragon','chinchins','georges'];if(seq.some((s,i)=>s!==ok[i])){m.seq=[];sfx(140,.4,'sawtooth',.08);advRefresh();await say('',"Une bourrasque glacée souffle les trois flammes. Ce n'était pas le bon ordre…");return}
 if(seq.length===3){f.brazOK=1;camShake&&camShake(500,.2);sfx(90,.9,'sawtooth',.1);advRefresh();await say('',"Le sol tremble ! Le grand rocher roule sur le côté… Un souffle chaud monte du passage.");saveGame()}}
async function dolloTalk(){const f=F(),D='Paléontologue Dollo';
 if(!f.dollo){f.dollo=1;f.legHint=1;await say(D,"Ah, un dresseur ! Louis Dollo, Muséum de Bruxellia. Mon arrière-arrière-grand-oncle a étudié les iguanodons de Bernissart. Moi, je cherche le dernier os.");
  await say(D,"Mais les Kétosaures fouillent la grotte avant moi. Leur chef, un certain « Docteur Ossa », veut revendre l'os au marché noir. Au fond, dans la Salle du Dôme.");
  await say(D,"Et puis… il y a les légendes. Le Lumeçon qui dort sous la grotte, le Botrangel des Hautes Fagnes, et le Lange Wapper quelque part en mer du Nord. Trois Lumons qu'aucun dresseur n'a jamais capturés.")}
 if(S.bag.osbernissart){await say(D,"C'est… c'est l'Os de Bernissart ! Donne-le-moi, vite. Avec la machine du Muséum, je peux ranimer le Lumon qui le portait !");
  S.bag.osbernissart--;flashScr('#ffffff',600,.7,'screen');for(const fq of[262,392,523,784])sfx(fq,.18,'triangle',.1);await sleep(700);
  const w=mkMon('iguanodor',30);calc(w);w.hp=w.mhp;S.dex.seen.iguanodor=S.dex.caught.iguanodor=1;const o=receiveMon(w);f.fossil=1;refreshFollower();
  await banner('Iguanodor est ranimé !',o==='box'?'Il t\'attend dans ton PC':'Il rejoint ton équipe',2600);await say(D,"Cent millions d'années de sommeil, et il a faim. Donne-lui des chicons. Beaucoup de chicons.");saveGame();return}
 if(f.fossil){await say(D,legCount()===3?"Les trois légendes… Tu as fait ce qu'aucun dresseur n'a fait. Je vais écrire un livre. Avec toi dedans. En note de bas de page.":`Les légendes : ${legCaught('lumecon')?'Lumeçon ✓':'le Lumeçon dort sous la grotte, derrière le rocher du Dôme'} · ${legCaught('botrangel')?'Botrangel ✓':'le Botrangel veille sur le Signal de Botrange'} · ${legCaught('wapperzee')?'Wapperzee ✓':'le Lange Wapper rôde en mer du Nord'}.`);return}
 await say(D,f.ossa?"Tu as battu le Docteur Ossa ? Alors l'os… tu l'as ? Fouille ton sac !":"Le Docteur Ossa est au fond, dans la Salle du Dôme. Il te faudra passer la galerie noire : une lanterne, ce serait bien.")}
async function ossaTalk(){const f=F(),N='Docteur Ossa';if(f.ossa){await say(N,"…Je reviendrai. Les Kétosaures reviennent toujours.");return}
 await say(N,"Encore un curieux. Tu vois ce trou ? Dedans, il y a l'Os de Bernissart. Un million d'euros, au bas mot. Les Kétosaures vont enfin pouvoir s'offrir… de vrais Kétosaures.");
 await say(N,"Tu veux l'os ? Viens le chercher. Mes Lumons fossiles n'ont jamais perdu. Enfin si, une fois. Contre un pigeon.");
 const r=await battle({trainer:{name:'Docteur Ossa, Kétosaure',key:'keto',boss:1,smart:.7,prize:900,mons:[mkMon('rouillosaure',42),mkMon('gravenspectre',42),mkMon('sanglardenne',43),mkMon('krakamoule',44)],
  win:"Impossible… battu par un gamin avec un chien. Prends-le, ton os. Il me porte malheur.",lose:"L'os est à moi. Les fossiles, c'est comme l'argent : ça appartient à ceux qui creusent."}});
 if(r==='win'){f.ossa=1;give('osbernissart');NPC.ossa.show(false);await say('',"Le Docteur Ossa s'enfuit par une galerie. Dans le trou, tu trouves un os énorme, couleur de pain d'épice : l'Os de Bernissart !");await say('',"Le paléontologue Dollo, au camp de fouilles, saura quoi en faire.");saveGame()}}

// ---------- Antre du Lumeçon
function buildAntre(){const W=13,H=11,m=ANTRE=makeMap('antre',W,H,4040,0,'drame'),T=grid(W,H,'w');m.room=1;rect(T,1,1,11,9,'D');rect(T,6,10,6,10,'D');
 const R=T.map(r=>r.map(t=>t==='w'?'K':t));terrain(m,R);caveWalls(m,T,'#3a2420');
 [[2,2],[10,2],[2,8],[10,8]].forEach(([x,z])=>{add(m.group,new THREE.CylinderGeometry(.35,.45,.2,10),'#ff5a1a',m.ox+x,.02,m.oz+z,{emi:'#ff3a00',ol:false,cast:false});aGlow(m.group,m.ox+x,.4,m.oz+z,'#ff6a2a',2.2);setSolid(m,x,z)});
 box(m.group,2.2,.4,1.6,m.ox+6,.2,m.oz+3,'#4a3a34',{ol:.03});solidRect(m,5,2,3,2);
 m.leg=legModel(m,'lumecon',6,2.6,1.35,'#ff6a2a');m.signs['6,3']=m.signs['5,3']=m.signs['7,3']=()=>legendBattle('lumecon',["Sur l'autel dort un dragon couvert d'écailles vertes. Sa queue frémit. On raconte qu'arracher un crin de sa queue porte bonheur…","Le Lumeçon ouvre un œil. Puis les deux. Il se dresse, et la grotte devient rouge !"]);
 m.steps['6,10']=()=>goMap(GROTTE,24,19,'up');arrows(m,[[6,10]],'down');
 m.hook=(x,z)=>{const f=F();if(!f.antre){f.antre=1;return async()=>{await banner('Antre du Lumeçon','Sous la Grotte de Han',2200)}}return null}}

// ---------- Hautes Fagnes et Signal de Botrange
function buildFagnes(){const W=34,H=20,m=FAGNES=makeMap('fagnes',W,H,4070,0,'route'),T=grid(W,H,'S');treesRim(T,W,H,(x,z)=>z===H-1&&x>=1&&x<=3);
 rect(T,6,3,12,8,'g');rect(T,18,5,24,9,'g');rect(T,13,15,21,17,'g');
 pathLine(T,[[2,18],[2,14],[28,14],[28,5]],1,'W');
 [[4,4],[15,3],[16,9],[25,16],[30,10],[9,11],[22,2],[31,16],[5,10]].forEach(([x,z])=>{if(T[z][x]==='S')T[z][x]='T'});[[11,13],[19,12],[26,8],[14,6]].forEach(([x,z])=>{if(T[z][x]==='S')T[z][x]='r'});
 terrain(m,T);const g=m.group;
 // la Croix des Fiancés
 box(g,.16,1.5,.16,m.ox+12,.75,m.oz+12,'#5a4a3a',{ol:.02});box(g,.8,.14,.14,m.ox+12,1.15,m.oz+12,'#5a4a3a',{ol:.02});setSolid(m,12,12);
 m.signs['12,12']=async()=>{F().croix=1;await say('',"La Croix des Fiancés. En janvier 1871, François et Marie partent à pied à travers la Fagne pour chercher leurs papiers de mariage. La tempête de neige les surprend. On ne les retrouvera qu'au printemps.");await say('',"Depuis, des promeneurs laissent ici une fleur ou un caillou.")};
 // le Signal de Botrange : la tour, la borne et le sanctuaire
 box(g,1.8,4.2,1.8,m.ox+30.5,2.1,m.oz+2.5,'#8a8580',{ol:.03,tex:'plaster'});box(g,2.1,.3,2.1,m.ox+30.5,4.3,m.oz+2.5,'#6a6560',{ol:.02});solidRect(m,30,2,2,2);
 plane(g,1.6,.4,m.ox+30.5,3.2,m.oz+3.42,labelTex('SIGNAL DE BOTRANGE','#2a3a4a','#ffffff',768,128,52));
 box(g,.6,.9,.4,m.ox+28,.45,m.oz+3,'#b0aaa0',{ol:.02});setSolid(m,28,3);m.signs['28,3']=botrangeQuiz;
 m.leg=legModel(m,'botrangel',28,1.6,1.25,'#bfefff');
 sg(m,4,17,"Hautes Fagnes — réserve naturelle. Restez sur les caillebotis : la fagne est une tourbière, elle avale les bottes.",true);
 for(let x=1;x<=3;x++)m.steps[x+','+(H-1)]=()=>goMap(GROTTE,10,2,'down');arrows(m,[[1,H-1],[2,H-1],[3,H-1]],'down');
 m.grassRate=.12;m.wildAt=z=>[['flocounet',40,42,14],['blizzardin',41,43,8],['fagnelin',40,43,10],['fagnouille',40,42,ENV.night?12:6],['stalagnon',40,42,6],['hanflette',40,42,ENV.night?8:0]].filter(e=>e[3]>0);
 // les gens de la Fagne
 NPC.mamieF=npc(m,'granny',14,13,'left',async()=>{F().croix=1;await say('Mamie Gertrude',"La Croix des Fiancés ? François et Marie. Janvier 1871. Ils voulaient juste se marier, les pauvres. La neige les a pris tous les deux.");
  await say('Mamie Gertrude',"Et là-haut, au Signal de Botrange, il paraît qu'un esprit tout blanc veille sur les marcheurs. Mais il ne se montre qu'à ceux qui connaissent la Fagne.")});
 const t1=npc(m,'scout',8,14,'right',async()=>F().fagG1?say('Garde forestier Joseph',"Les caillebotis, c'est pour protéger la tourbe. Elle met mille ans à pousser d'un mètre."):trainerSpot(m.trainers[0],1));
 m.trainers.push({c:t1,range:3,flag:'fagG1',name:'Garde forestier Joseph',key:'scout',smart:.55,mons:()=>[mkMon('fagnelin',41),mkMon('flocounet',42)],
  intro:"Halte ! On ne marche pas sur la tourbe. Par contre, on peut se battre sur le caillebotis.",win:"Bien joué. Reste sur les planches, hein.",reward:['supersirop',2]});
 const t2=npc(m,'girl',20,13,'down',async()=>F().fagG2?say('Randonneuse Sanne',"694 mètres ! C'est le toit de la Belgique. En Suisse, ils appellent ça une colline."):trainerSpot(m.trainers[1],1));
 m.trainers.push({c:t2,range:2,flag:'fagG2',name:'Randonneuse Sanne',key:'girl',smart:.5,mons:()=>[mkMon('blizzardin',42),mkMon('canardin',41)],
  intro:"Tu montes au Signal ? Moi aussi ! Le dernier arrivé paie le chocolat chaud. Mais d'abord, un combat !",win:"D'accord, d'accord, je paie le chocolat.",reward:['speculoos',3]});
 const t3=npc(m,'boy',27,10,'down',async()=>F().fagG3?say('Skieur Ruben',"Du ski de fond dans les Fagnes ! Quand il y a de la neige. Donc trois jours par an."):trainerSpot(m.trainers[2],1));
 m.trainers.push({c:t3,range:3,flag:'fagG3',name:'Skieur Ruben',key:'boy',smart:.55,mons:()=>[mkMon('stalagnon',42),mkMon('blizzardin',43),mkMon('fagnouille',42)],
  intro:"Attention, ça glisse ! Surtout pour tes Lumons !",win:"J'ai fait une chute. Une vraie. Dans la neige. Avec style.",reward:['megalumi',1]});
 m.hook=(x,z)=>{const f=F();if(!f.fagnes){f.fagnes=1;return async()=>{await banner('Hautes Fagnes','Le toit de la Belgique',2400)}}return null}}

async function botrangeQuiz(){const f=F();if(legCaught('botrangel')){await say('',"Borne du Signal de Botrange : 694 m. Le vent siffle doucement.");return}
 if(f.botOK){await legendBattle('botrangel',["Le brouillard se lève d'un coup. Une silhouette blanche descend de la tour en planant…","Le Botrangel se pose devant toi. Ses yeux sont calmes, mais l'air devient glacé !"]);return}
 await say('',"Une borne de pierre. Gravé dessus : « À qui connaît la Fagne, l'esprit se montrera. Réponds, marcheur. »");
 const Q=[["Quelle est l'altitude du Signal de Botrange ?",['694 mètres','1 000 mètres','412 mètres'],0],
  ["Qui sont les fiancés de la Croix ?",['Tchantchès et Nanesse','François et Marie','Jef et Ginette'],1],
  ["En quelle saison se sont-ils perdus dans la Fagne ?",["En été, sous l'orage","En hiver, dans la neige","Au printemps, sous la pluie"],1]];
 for(const[q,o,ok]of Q){const i=await choose('',q,o);if(i!==ok){sfx(140,.3,'sawtooth',.08);await say('',f.croix?"La borne reste muette. Ce n'était pas ça.":"La borne reste muette. Peut-être faut-il d'abord écouter les gens de la Fagne, et voir la Croix des Fiancés.");return}sfx(880,.1,'triangle',.1)}
 f.botOK=1;advRefresh();saveGame();await legendBattle('botrangel',["Les trois réponses résonnent dans la brume. Une silhouette blanche descend de la tour en planant…","Le Botrangel se pose devant toi. Ses yeux sont calmes, mais l'air devient glacé !"])}

// ---------- Mer du Nord (surf)
function surfMon(){return S.party.find(m=>m.hp>0&&typesOf(m).includes('Eau'))}
function surfOn(){if(SURFB.on||!player)return;const w=surfMon();if(!w)return;if(typeof riding!=='undefined'&&riding)toggleRide(false);
 try{SURFB.m=monModel(w.sp,w.form);if(w.shiny&&typeof shinyfy==='function')shinyfy(SURFB.m);SURFB.m.g.scale.setScalar(1.15*(MSCALE[w.sp]||1));SURFB.m.g.position.set(0,-.25,-.05);player.g.add(SURFB.m.g)}catch(e){SURFB.m=null}
 player.b.inner.position.y=.42;SURFB.on=true}
function surfOff(){if(!SURFB.on)return;if(SURFB.m){try{player.g.remove(SURFB.m.g);disposeModel(SURFB.m)}catch(e){}SURFB.m=null}if(player)player.b.inner.position.y=0;SURFB.on=false;
 if(follower){follower.g.visible=true;follower.sh.visible=true}}
function buildMer(){const W=36,H=24,m=MER=makeMap('mer',W,H,4120,0,'route'),T=grid(W,H,'~');
 rect(T,16,20,18,23,'W');ellipse(T,6,5,3.2,2.4,'#');ellipse(T,28,5,4.2,2.4,'#');ellipse(T,18,11,2.4,1.8,'#');ellipse(T,6,17,2.6,2,'#');ellipse(T,30,17,2.2,1.6,'#');
 [[12,4],[22,16],[33,10],[11,14],[25,21],[2,11]].forEach(([x,z])=>T[z][x]='r');
 m.room=1;terrain(m,T);delete m.room;const g=m.group;
 for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(T[z][x]==='~')setSolid(m,x,z,0);
 {const sea=new THREE.Mesh(new THREE.PlaneGeometry(W+90,H+90),new THREE.MeshToonMaterial({color:'#3a8ad0',gradientMap:GRAD,emissive:'#1a4a80',emissiveIntensity:.25}));sea.rotation.x=-PI/2;sea.position.set(m.ox+(W-1)/2,-.08,m.oz+(H-1)/2);g.add(sea)}
 // ponton, phare, épave
 for(let z=20;z<=23;z++)for(const s of[-1,1])box(g,.12,.8,.12,m.ox+17+s*1.4,-.15,m.oz+z,'#5a4a3a',{ol:false});
 {const X=m.ox+5,Z=m.oz+4;add(g,new THREE.CylinderGeometry(.45,.6,3.6,12),'#f4f0e8',X,1.8,Z,{ol:.03});for(const y of[.8,2])add(g,new THREE.CylinderGeometry(.5,.55,.35,12),'#d8232a',X,y,Z,{ol:false});
  box(g,.7,.5,.7,X,3.85,Z,'#ffd84a',{emi:'#ffd84a',ol:.02});add(g,new THREE.ConeGeometry(.55,.5,12),'#d8232a',X,4.35,Z,{ol:.02});aGlow(g,X,3.9,Z,'#fff4c0',3);setSolid(m,5,4)}
 {const sh=new THREE.Group();sh.position.set(m.ox+28,0,m.oz+4.3);sh.rotation.set(.12,.5,.18);g.add(sh);box(sh,1.6,.8,4.2,0,.1,0,'#4a3a2a',{ol:.03});box(sh,.12,2.6,.12,0,1.4,-.4,'#3a2a1a',{ol:false});box(sh,.05,1.2,1.2,0,1.8,-.2,'#cfc6b4',{ol:false});
  solidRect(m,27,3,3,3);m.signs['28,5']=m.signs['27,5']=m.signs['29,5']=wapperRiddle}
 m.leg=legModel(m,'wapperzee',28,6.9,1.3,'#9ad8ff');m.leg.r.g.position.z=m.oz+2.6;
 item(m,18,11,'aqualumi',3,'merI1');item(m,7,17,'supersirop',3,'merI2');item(m,30,17,'masterlumi',1,'merI3');
 m.steps['16,23']=m.steps['17,23']=m.steps['18,23']=()=>goMap(COTE,6,8,'down');arrows(m,[[16,23],[17,23],[18,23]],'down');
 m.wildTile=(x,z)=>T[z]&&T[z][x]==='~';m.grassRate=.06;
 m.wildAt=z=>[['crevetin',44,46,14],['mouettor',44,47,10],['canardin',44,46,10],['anguimeuse',45,47,6],['krakamoule',45,47,6],['dracheon',46,48,4],['fagnouille',44,46,ENV.night?8:0]].filter(e=>e[3]>0);
 NPC.gardien=npc(m,'fisher',7,6,'down',async()=>{await say('Gardien du phare Staf',"Le Lange Wapper ? Le géant d'Anversaille ! Plus on le regarde, plus il grandit. Les marins qui l'ont fixé dans les yeux, il les a dépassés, puis noyés de rire.");
  await say('Gardien du phare Staf',"Si tu le cherches, va à l'épave du banc de sable. Et souviens-toi : on ne gagne pas contre un géant en le regardant. Mais sans le regarder du tout… là, il est perdu.")});
 const t1=npc(m,'girl',19,12,'down',async()=>F().merT1?say('Nageuse Lotte',"Je nage d'Ostende à ici tous les matins. Enfin, avec un Lumon. Bon, sur un Lumon."):trainerSpot(m.trainers[0],1));
 m.trainers.push({c:t1,range:2,flag:'merT1',name:'Nageuse Lotte',key:'girl',smart:.55,mons:()=>[mkMon('canardin',45),mkMon('dracheon',46)],
  intro:"Tu surfes sur un Lumon ? Moi aussi ! Course… non, combat !",win:"Je bois la tasse. Au sens propre.",reward:['aqualumi',2]});
 const t2=npc(m,'fisher',6,16,'right',async()=>F().merT2?say('Pêcheur Rik',"Ici, ça mord. Surtout les Krakamoules."):trainerSpot(m.trainers[1],1));
 m.trainers.push({c:t2,range:3,flag:'merT2',name:'Pêcheur Rik',key:'fisher',smart:.5,mons:()=>[mkMon('krakamoule',46),mkMon('crevettor',46)],
  intro:"Psst. Tu fais fuir les poissons. Pour la peine : un combat !",win:"Pas un poisson ce matin, et maintenant ça.",reward:['supersirop',2]});
 m.anim.push(t=>{if(cur!==m)return;if(SURFB.on&&SURFB.m)SURFB.m.g.position.y=-.25+Math.sin(t*3)*.05;if(SURFB.on&&follower){follower.g.visible=false;follower.sh.visible=false}});
 m.hook=(x,z)=>{const w=T[z]&&T[z][x]==='~';w?surfOn():surfOff();const f=F();if(!f.mer){f.mer=1;return async()=>{await banner('Mer du Nord','Surf sur ton Lumon',2400)}}return null}}
async function wapperRiddle(){if(legCaught('wapperzee')){await say('',"L'épave grince doucement. Le géant n'est plus là.");return}
 await say('',"Une épave couchée sur le banc de sable. Une ombre immense se dessine sur la coque… et grandit à mesure que tu la regardes.");
 const i=await choose('',"Que fais-tu ?",['Je la fixe droit dans les yeux','Je lui tourne le dos','Je lui lance un spéculoos']);
 if(i===0){sfx(120,.6,'sawtooth',.08);await say('',"L'ombre grandit, grandit… jusqu'au ciel ! Elle éclate de rire et disparaît dans la brume. Il faudra s'y prendre autrement.");return}
 if(i===2){await say('',"Le spéculoos tombe dans l'eau. L'ombre semble vexée. Elle disparaît.");return}
 F().wapperOK=1;advRefresh();await legendBattle('wapperzee',["Tu tournes le dos à l'ombre. Derrière toi, quelque chose rétrécit… rétrécit… jusqu'à ta taille. Vexé, le géant te tape sur l'épaule.","Le Wapperzee jaillit de l'épave dans une gerbe d'eau !"])}
async function margotSurf(){const f=F(),M='Surfeuse Margot';
 if(!S.bag.planche){await say(M,f.badge7?"T'as battu Jef ? Il va bouder trois jours.":"Jef, à l'arène, il a monté une éolienne sur son toit pour recharger ses Lumons.");
  await say(M,"Dis… Tu voudrais aller en mer ? Avec un Lumon de type Eau, tu peux surfer sur son dos. Je te prête ma planche, je la connais par cœur, cette mer.");give('planche');await say('',"Parle à Margot sur la digue quand tu veux partir en mer du Nord.");}
 if(!surfMon()){await say(M,"Il te faut un Lumon de type Eau en forme dans ton équipe pour surfer. Un Crevetin, un Canardin, un Drachon… Reviens avec !");return}
 const c=await choose(M,`Ton ${nm(surfMon())} est prêt. On part en mer du Nord ?`,['À l\'eau !','Pas maintenant']);if(c!==0)return;await goMap(MER,17,21,'up')}

// ---------- entrée de la grotte sur la Route 7, flippers, Maisons des Lumons, quiz
function caveMouth(m,x,z){const g=m.group,X=m.ox+x,Z=m.oz+z;tp(g,DOD,'#6a6560',X-.9,.9,Z-.2,1,1.1,.9,{th:.03});tp(g,DOD,'#7a7570',X+.9,.85,Z-.2,.95,1.05,.9,{th:.03});tp(g,DOD,'#6a6560',X,1.7,Z-.3,1.5,.7,1,{th:.03});
 box(g,1,1.3,.2,X,.65,Z+.15,'#0a0810',{ol:false});setSolid(m,x,z);setSolid(m,x-1,z);setSolid(m,x+1,z)}
function flipBorneLoin(){return(async()=>{const f=flipS();if(!f.vuLoin){f.vuLoin=1;await say('',"Une borne de flipper « Smile and Eat · Jalal & Co » ! Jalal en a installé dans les Maisons des Lumons d'Ardenval.")}
 if(!f.vu){f.vu=1;await say('',`Les billes sont des Lumisphères : ${FLIP_COST} par partie (la première est offerte). Tape les Lumons sauvages de la table pour les capturer, ${FLIP_JOUR} par jour.`)}
 if(!f.free&&(S.bag.lumisphere||0)<FLIP_COST){await say('',`Il faut ${FLIP_COST} Lumisphères pour une partie.`);return}
 const ss=await flipperOpen();if(ss&&ss.caps&&ss.caps.length)await say('',`Capture${ss.caps.length>1?'s':''} : ${ss.caps.join(', ')} !${ss.money?` Et ${ss.money} € de tickets.`:''}`);else if(ss&&ss.money)await say('',`Pas de capture, mais ${ss.money} € de tickets.`)})()}
const QUIZ=[["Quel est le plat national belge le plus célèbre ?",['Les moules-frites','La pizza','Le couscous'],0],
 ["Qui a inventé le saxophone ?",['Adolphe Sax','Jacques Brel','Eddy Merckx'],0],["Dans quelle ville est né Adolphe Sax ?",['Dinant','Ostende','Arlon'],0],
 ["Combien y a-t-il de langues officielles en Belgique ?",['Trois','Deux','Une'],0],["Le Manneken-Pis se trouve à…",['Bruxelles','Liège','Gand'],0],
 ["Le carnaval de Binche est célèbre pour ses…",['Gilles','Clowns','Pirates'],0],["Quel est le point le plus haut de Belgique ?",['Le Signal de Botrange','Le mont Kemmel','Le Mont-des-Arts'],0],
 ["L'Atomium représente…",['Un cristal de fer agrandi','Une molécule d\'eau','Une boule de Noël'],0],["Le Doudou, c'est la fête de…",['Mons','Namur','Bruges'],0],
 ["Le Lange Wapper est un géant de…",['Anvers','Charleroi','Tournai'],0],["Quel type est super efficace contre Eau ?",['Plante','Feu','Roche'],0],
 ["Quel type ne touche jamais un Lumon Spectre ?",['Normal','Feu','Glace'],0],["Quel type est super efficace contre Vol ?",['Électrik','Plante','Sol'],0],
 ["Un Lumon Sol est immunisé contre…",['Électrik','Eau','Plante'],0],["Laïka est mi-rottweiler, mi-…",['bouvier','caniche','husky'],0],
 ["La Lumisphère Nocturne capture mieux…",['La nuit','Sous la pluie','Au premier tour'],0],["Les iguanodons de Bernissart ont été trouvés dans…",['Une mine de charbon','Une plage','Un grenier'],0],
 ["Le chicon s'appelle aussi…",['L\'endive','La betterave','Le navet'],0],["Le spéculoos est un biscuit à la…",['Cannelle','Fraise','Moutarde'],0],
 ["La drache, en Belgique, c'est…",['Une grosse averse','Un dragon','Une danse'],0],["Les « Chinchins » font partie du…",['Lumeçon du Doudou','Carnaval de Binche','Tour de France'],0],
 ["Qui veille sur Ixellette avec un labo plein de Lumons ?",['Prof. Verhaegen','Docteur Ossa','Jef'],0],["Le cuberdon a la forme…",['D\'un petit cône','D\'un cube','D\'une étoile'],0],
 ["La « fieu », à Charleroi, c'est…",['Un ami','Une frite','Un Lumon'],0]];
async function quizTalk(){const f=F(),N='Animatrice Lola',d=dayNum();
 if(!f.quizVu){f.quizVu=1;await say(N,"Bienvenue à « Questions pour un Lumon » ! Trois questions par jour, sur la Belgique et sur les Lumons. Trois bonnes réponses, et c'est le gros lot !")}
 if(f.quizDay===d){await say(N,`Tu as déjà joué aujourd'hui (${f.quizLast||0}/3). Reviens demain pour de nouvelles questions !`);return}
 const c=await choose(N,"On y va ?",['C\'est parti !','Pas maintenant']);if(c!==0)return;f.quizDay=d;const r=netRng?netRng(d*7919+((S.name||'').length)):Math.random;const pool=QUIZ.slice();let ok=0;
 for(let k=0;k<3;k++){const j=Math.floor(r()*pool.length),[q,o,a]=pool.splice(j,1)[0];const ix=[0,1,2].sort(()=>r()-.5);const pick=await choose(N,`Question ${k+1} : ${q}`,ix.map(i=>o[i]));
  if(ix[pick]===a){ok++;sfx(880,.1,'triangle',.1);sfx(1175,.15,'triangle',.1);await say(N,'Bonne réponse !')}else{sfx(160,.3,'sawtooth',.08);await say(N,`Raté ! C'était : ${o[a]}.`)}}
 f.quizLast=ok;f.quizTot=(f.quizTot||0)+ok;
 if(ok===3){S.money=(S.money||0)+300;give('megalumi',2);await say(N,"Trois sur trois ! Bravo ! 300 € et deux Méga Lumisphères !")}else if(ok===2){S.money=(S.money||0)+100;give('superlumi',2);await say(N,"Deux sur trois, pas mal ! 100 € et deux Super Lumisphères.")}
 else await say(N,ok?"Une sur trois. On fera mieux demain !":"Zéro… Mais tu as appris des choses ! Reviens demain.");saveGame()}
function freeTile(m,list){for(const[x,z]of list)if(walkable(m,x,z)&&!m.doors[x+','+z]&&!m.steps[x+','+z]&&!m.signs[x+','+z]&&!(m.entry&&m.entry[0]===x&&m.entry[1]===z))return[x,z];return null}

function advRefresh(){try{const f=F();
 if(GROTTE){const lit=!!S.bag.lanterne;GROTTE.dark.forEach(v=>v.visible=!lit);for(const z of[5,6])setSolid(GROTTE,16,z,lit?0:1);
  GROTTE.boulder.visible=!f.brazOK;setSolid(GROTTE,24,16,f.brazOK?0:1);const seq=GROTTE.seq||[];GROTTE.braz.forEach(b=>{const on=!!f.brazOK||seq.includes(b.id);b.fl.visible=on;if(b.gl)b.gl.visible=on});
  if(NPC.ossa)NPC.ossa.show(!f.ossa)}
 if(ANTRE&&ANTRE.leg)ANTRE.leg.show(!legCaught('lumecon'));
 if(FAGNES&&FAGNES.leg)FAGNES.leg.show(!!f.botOK&&!legCaught('botrangel'));
 if(MER&&MER.leg)MER.leg.show(!!f.wapperOK&&!legCaught('wapperzee'))}catch(e){console.error('advRefresh',e)}}

function buildAventure(){const steps=[['grotte',buildGrotte],['antre',buildAntre],['fagnes',buildFagnes],['mer',buildMer]];
 for(const[n,fn]of steps){try{fn()}catch(e){console.error('zone '+n,e)}}
 try{caveMouth(ROUTE7,17,1);ROUTE7.doors['17,1']=()=>goMap(GROTTE,6,19,'up');sg(ROUTE7,19,1,"↑ Grotte de Han — galeries de la Lesse. Camp de fouilles du Muséum. (Ça glisse.)",false)}catch(e){console.error('route7',e)}
 try{const mg=COTE.npcs.find(n=>n.x===6&&n.z===9);if(mg)mg.talk=margotSurf}catch(e){console.error('margot',e)}
 try{for(const m of[CENTREL,CENTREN,CENTREBA,CENTREG,CENTREC]){if(!m)continue;const p=freeTile(m,[[7,5],[1,5],[7,3]]);if(!p)continue;flipBorne3d(m.group,m.ox+p[0],p[1]);setSolid(m,p[0],p[1]);m.signs[p[0]+','+p[1]]=flipBorneLoin}}catch(e){console.error('flippers',e)}
 try{const p=freeTile(BRUX,[[16,14],[17,14],[18,13]]);if(p)NPC.quiz=npc(BRUX,'lola',p[0],p[1],'down',quizTalk)}catch(e){console.error('quiz',e)}
 try{Object.assign(RESPAWN,{grotte:['bast'],antre:['bast'],fagnes:['bast'],mer:['cote']})}catch(e){}
 try{const add=(o,a)=>{WMN.push(o);WML.push([WMN.findIndex(n=>n.k===a),WMN.length-1])};add({k:'gh',n:'Grotte de Han',x:300,y:212,maps:['grotte','antre'],a:'start',dy:-2},'r7');
  add({k:'hf',n:'Hautes Fagnes',x:345,y:190,maps:['fagnes'],a:'end',dy:-12},'gh');add({k:'mn',n:'Mer du Nord',x:40,y:64,maps:['mer'],a:'start',dy:-10},'co')}catch(e){console.error('carte du monde',e)}
 advRefresh()}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildAventure()}catch(e){console.error('aventure',e)}return r}}
{const g0=give;give=function(k,...a){const r=g0.call(this,k,...a);if(k==='lanterne')advRefresh();return r}}
{const b0=battle;battle=async function(...a){const r=await b0.apply(this,a);advRefresh();return r}}
{const gm=gotoMap;gotoMap=function(m,...a){const r=gm.call(this,m,...a);try{if(m!==MER)surfOff();else{const t=m.T&&m.T[player.z]&&m.T[player.z][player.x];t==='~'?surfOn():surfOff()}advRefresh()}catch(e){console.error(e)}return r}}

// journal des quêtes
{const j0=journal;journal=function(){const Q=j0(),f=F(),st=(done,txt,sub)=>({html:`<span class="grow">${done?'✅':'▫️'} <b>${txt}</b><br><small>${sub}</small></span>`}),add=[];
 if(f.bast||f.grotte)add.push(st(!!f.fossil,"L'Os de Bernissart",f.fossil?'Iguanodor a été ranimé par le paléontologue Dollo.':S.bag.osbernissart?'Apporte l\'os au paléontologue Dollo, au camp de la Grotte de Han.':f.dollo?'Bats le Docteur Ossa au fond de la Grotte de Han (Salle du Dôme).':'Une grotte s\'ouvre au nord de la Route 7 : la Grotte de Han.'));
 if(f.legHint)add.push(st(legCount()===3,'Les trois légendes',`${legCount()}/3 — ${legCaught('lumecon')?'Lumeçon ✓':'Lumeçon : derrière le rocher du Dôme, Grotte de Han'} · ${legCaught('botrangel')?'Botrangel ✓':'Botrangel : Signal de Botrange, Hautes Fagnes'} · ${legCaught('wapperzee')?'Wapperzee ✓':'Lange Wapper : mer du Nord'}`));
 if(f.cote)add.push(st(!!f.mer,'La planche de Margot',f.mer?'Tu as surfé en mer du Nord.':'Parle à Margot sur la digue de la Côte du Nord, avec un Lumon Eau dans ton équipe.'));
 if(f.brux)add.push(st(false,'Questions pour un Lumon',`Le quiz de Lola, à Bruxellia : 3 questions par jour.${f.quizTot?` Bonnes réponses : ${f.quizTot}.`:''}`));
 Q.splice(Math.max(1,Q.length-1),0,...add);return Q}}
