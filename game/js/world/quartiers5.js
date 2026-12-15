/* ---- v3.8 : Bruxellia s'agrandit sous le Palais de justice — LES MAROLLES ----
   Place du Jeu de Balle (le marché aux puces), cafés, friterie, ascenseur vers le Palais.
   Quête « Le Meyboom » : planter l'arbre de mai avant que les étudiants de Louvain ne le volent
   (tradition bruxelloise) : retrouver les trois porteurs, repousser les Louvanistes, cinématique de la plantation. */
let MAROL=null;
Object.assign(ACH,{meyboom:['Meyboom planté !',"Planter l'arbre de mai dans les Marolles, malgré les Louvanistes"]});
function buildMarolles(){
 const W=26,H=18,m=MAROL=makeMap('marol',W,H,9400,0,'town'),g=m.group,T=grid(W,H);treesRim(T,W,H,(x,z)=>x===W-1&&z>=8&&z<=9);
 rect(T,3,4,21,13,'c');rect(T,21,8,25,9,'c');rect(T,3,14,4,16,'c');[[1,1],[1,16],[24,16],[24,1]].forEach(([x,z])=>T[z][x]='T');terrain(m,T);
 // le Meyboom, couché sur ses tréteaux, prêt à être planté
 {const p=new THREE.Group();p.position.set(m.ox+9,.35,m.oz+8);g.add(p);const tr=add(p,new THREE.CylinderGeometry(.16,.24,6.6,10),'#a07a4a',3.3,0,0,{ol:.02});tr.rotation.z=PI/2;
  for(let k=0;k<5;k++)box(p,.06,.4,.06,6.4,.15+k*.07,(k-2)*.12,['#d8232a','#f6c80f','#2a7a3a','#ffffff','#3a6ad8'][k],{ol:false});add(p,new THREE.ConeGeometry(.6,1.1,8),'#3a7a3a',6.9,0,0,{ol:.02}).rotation.z=-PI/2;
  for(const x of[1.2,5.2])box(g,.5,.35,.9,m.ox+9+x,.18,m.oz+8,'#6a4a2a',{ol:false});m.mai=p;
  m.anim.push(()=>{const up=F().mbQ===3;if(!m.leve){p.rotation.z=up?PI/2:0}for(let x=10;x<=15;x++)setSolid(m,x,8,up?0:1)});setSolid(m,9,8);
  for(let x=9;x<=15;x++)m.signs[x+',8']=async()=>say('',F().mbQ===3?"Le Meyboom se dresse au milieu de la place, ses rubans flottent au vent. Louvain peut toujours rêver.":"Le Meyboom : un hêtre entier, couché sur ses tréteaux, avec des rubans au bout. Il doit être planté avant 17 h, sinon… sinon c'est la honte pour toute la ville.")}
 // le marché aux puces
 const OBJ=["Une pile de disques : « Les plus grands succès de l'accordéon, volume 14 ». On n'a jamais retrouvé les volumes 1 à 13.","Un mannequin en plastique avec un chapeau de cow-boy. Prix : « à discuter ». Le mannequin a l'air de vouloir discuter, lui aussi.",
  "Des Lumisphères d'occasion, un peu rayées. « Garanties presque pas utilisées ».","Un service à café complet, sauf le café, les tasses et la cafetière. Il reste les soucoupes.","Un vieux téléphone à cadran. Il sonne. Personne ne décroche. Le vendeur dit que c'est normal.",
  "Des cartes postales de Bruxellia, du temps où l'Atomilum était neuf. Au dos d'une : « Il pleut. Bisous. »","Une boîte de figurines de Lumons en plomb, peintes à la main. Un Pralinou a trois yeux. Défaut de fabrication. Collector.","Une malle en osier. Dedans : une autre malle en osier. Dedans : un mot. « Raté. »"];
 const C=['#d8232a','#2a6ad8','#f6c80f','#2a8a4a','#c84a9a','#e87a2a'];let k=0;
 for(const z of[5,12])for(let x=5;x<=19;x+=2){if((z===12&&x===19)||(z===5&&x===5))continue;const X=m.ox+x,Z=m.oz+z;box(g,.9,.55,.75,X,.28,Z,'#8a6a4a',{ol:.02});box(g,1,.06,.9,X,1.25,Z,C[k%6],{ol:false});
  for(let i=0;i<3;i++)box(g,.18,.18,.18,X-.25+i*.25,.65,Z,C[(k+i+2)%6],{ol:false});for(const a of[-.45,.45])box(g,.05,1.2,.05,X+a,.6,Z+.4,'#5a4a3a',{ol:false});setSolid(m,x,z);m.signs[x+','+z]=OBJ[k%OBJ.length];k++}
 // la friterie, les cafés, l'ascenseur
 house(g,m,18,13,3,3,'#f4e8d0','#d8232a',19);m.doors['19,15']=async()=>say('Friterie « Chez Fatou »',"Des frites, deux fois cuites, dans un cornet en papier. Sauce andalouse, samouraï, américaine, ou « surprise du chef » (le chef refuse de dire ce que c'est).");
 house(g,m,4,1,4,3,'#9a5a3a','#3a2a22',5);m.doors['5,3']=marolCafe;sg(m,7,3,"Café « In de Vieille Rose ». Ici, on parle le brusseleir. « Allei, zwanze pas ! »",false);
 house(g,m,10,1,4,3,'#c8a070','#33363f',11);m.doors['11,3']=async()=>say('',"Une maison des Marolles. Au balcon, une vieille dame bat un tapis en criant « Godverdomme, ces Louvanistes ! ». Elle regarde vers la rue de l'est.");
 {const X=m.ox+22.5,Z=m.oz+2;box(g,1.6,6,1.6,X,3,Z,'#a8d8f0',{ol:.02,emi:'#2a4a5a'});const cab=box(g,1.2,1.2,1.2,X,.8,Z,'#3a3a42',{ol:.02});m.anim.push(t=>cab.position.y=.8+(Math.sin(t*.4)+1)*2.2);solidRect(m,22,1,2,2);
  m.signs['22,3']=m.signs['23,3']="L'ascenseur des Marolles : il monte jusqu'au Palais de justice. Gratuit. La vue d'en haut est la plus belle de Bruxellia. (Il est en panne une fois sur deux. Aujourd'hui, c'est l'autre fois.)"}
 for(const[x,z]of[[3,4],[21,4],[3,13],[21,11]])lamp(g,m,x,z);
 sg(m,23,10,"LES MAROLLES — Place du Jeu de Balle · Marché aux puces tous les matins · Ascenseur du Palais. « Ici, on est Marolliens avant d'être Bruxellois. »",true);
 // les habitants, Jos et les trois porteurs
 NPC.jos=npc(m,'miner',8,9,'right',josTalk);
 m.porteurs=[];for(const[x,z,fl,n,t]of[[20,16,'mbA','Porteur Bert',"Une frite… une dernière… le Meyboom ? Déjà ? J'arrive !"],[6,6,'mbC','Porteuse Mieke',"Cinq euros pour ce chapeau ? Allez, quatre… Le Meyboom ! J'avais oublié ! On marchandera plus tard !"]]){
  const c=npc(m,'clerk',x,z,'up',async()=>{const f=F();if(f.mbQ!==1||f[fl])return say(n,"On se voit à la plantation !");await say(n,t);f[fl]=1;sfx(660,.08);setObj();mbCheck()});c.fl=fl;m.porteurs.push(c)}
 m.aides=[];for(const[x,z,fl]of[[10,9,'mbA'],[11,9,'mbB'],[12,9,'mbC']]){const c=npc(m,'clerk',x,z,'up',async()=>say('Porteur',"Prêts ! On attend le signal de Jos."));c.fl=fl;m.aides.push(c)}
 m.anim.push(()=>{const f=F();for(const c of m.porteurs)qShowNpc(c,!f[c.fl]);for(const c of m.aides)qShowNpc(c,!!f[c.fl]&&f.mbQ!==3)});
 npc(m,'granny',15,10,'left',async()=>say('Mamy Bomma',"Le Meyboom, c'est depuis 1308 ! Les Louvanistes ont essayé de le voler cent fois. Ils ont réussi… quelques fois. On n'en parle pas."));
 for(let z=8;z<=9;z++)m.steps[(W-1)+','+z]=()=>goMap(BRUX,1,30,'right');arrows(m,[[W-1,8],[W-1,9]],'right')}
async function marolCafe(){const f=F();if(f.mbQ===1&&!f.mbB){await say('',"Dans le café, un porteur en tablier rouge finit sa partie de cartes. « Le Meyboom ? Nom d'une pipe ! J'arrive, j'arrive ! »");f.mbB=1;sfx(660,.08);setObj();mbCheck();return}
 return say('Café « In de Vieille Rose »',"On joue aux cartes, on refait le monde, on boit du sirop de grenadine (c'est pour les dresseurs). Le patron te fait un clin d'œil.")}
function mbCheck(){const f=F();if(f.mbA&&f.mbB&&f.mbC){f.mbQ=2;toast('team',"Les trois porteurs sont là ! Retourne voir Jos.")}}
async function josTalk(){const f=F(),N='Jos, chef des porteurs';
 if(f.mbQ===3)return say(N,"Planté à 16 h 59 ! Le plus beau Meyboom depuis des années. Et pas un Louvaniste à l'horizon. Enfin, si : ils pleurent au bout de la rue.");
 if(f.mbQ===2)return mbLouvain();
 if(f.mbQ===1){const n=(f.mbA?1:0)+(f.mbB?1:0)+(f.mbC?1:0);return say(N,`Il me manque encore ${3-n} porteur${3-n>1?'s':''} ! Bert ne quitte jamais la friterie, Mieke marchande au marché, et Fons joue aux cartes au café.`)}
 await say(N,"Ah, un costaud ! Écoute : aujourd'hui, on plante le Meyboom, l'arbre de mai. C'est la tradition depuis 1308. Il faut qu'il soit debout avant 17 h.");
 await say(N,"Mais mes trois porteurs ont disparu, et les étudiants de Louvain rôdent : chaque année, ils essaient de nous le voler !");
 const c=await choose(N,"Tu m'aides à retrouver mes porteurs ?",['Je les cherche','Pas maintenant']);
 if(c!==0)return say(N,"Allei… Je vais le garder tout seul, alors. Avec mon regard qui fait peur.");
 f.mbQ=1;sfx(660,.1);await say(N,"Merci ! Bert est sûrement à la friterie, Mieke au marché, et Fons au café « In de Vieille Rose ».");setObj()}
async function mbLouvain(){const f=F(),N='Jos, chef des porteurs',m=MAROL,X=m.ox,Z=m.oz;let a=null,b=null;
 await qCine(async()=>{qShot([X+15,3,Z+13],[X+19,1,Z+8]);await say(N,"Tout le monde est là ! On va pouvoir… Attends. Qui c'est, ceux-là ?",{auto:2000});
  a=await tempChar('boy',25,8,'left');b=await tempChar('boy',25,9,'left');await Promise.all([moveTo(a,[[20,8]]),moveTo(b,[[20,9]])]);
  await say('Étudiants de Louvain',"Bonjour, les Bruxellois ! On est venus… admirer votre bel arbre. De très près. Pour l'emporter à Louvain, par exemple.",{auto:3000})});
 if(!alive().length){if(a)killTemp(a);if(b)killTemp(b);return say(N,"Tes Lumons sont à plat ! Va les soigner, on les retient comme on peut.")}
 const L=qLv(-5),r=await battle({trainer:{name:'Étudiants de Louvain',key:'boy',smart:.5,prize:0,mons:[mkMon('speculoss',L),mkMon('houblor',L+1)]}});
 if(r!=='win'){if(a)killTemp(a);if(b)killTemp(b);return}
 await qCine(async()=>{qShot([X+15,3,Z+13],[X+19,1,Z+8]);await say('Étudiants de Louvain',"On reviendra ! L'année prochaine ! Ou celle d'après !",{auto:2000});
  if(a&&b)await Promise.all([moveTo(a,[[25,8]]),moveTo(b,[[25,9]])]);if(a)killTemp(a);if(b)killTemp(b);a=b=null;
  qShot([X+12,3.4,Z+15],[X+11.5,2,Z+7]);await say(N,"À trois ! Een… twee… DRIE !",{auto:1600});m.leve=1;sfx(196,.3);sfx(262,.3);
  await tween(2600,q=>{m.mai.rotation.z=q*q*PI/2});m.leve=0;F().mbQ=3;camShake(400,.05);flashScr('#fff4c0',400,.3);
  for(const n of[523,659,784,1046]){sfx(n,.25,'triangle',.06);await sleep(160)}qSlowCam([X+12,6,Z+16],[X+9,3,Z+7],.007);
  await say(N,"Il est debout ! Planté avant 17 h ! Vive les Marolles ! Allez, tout le monde à la friterie, c'est Bert qui paie !",{auto:3000})});
 f.mbQ=3;give('megalumi');give('supersirop',2);S.money+=3000;toast('money','+3 000 €');unlock('meyboom');setObj();saveGame();await banner('Quête terminée','Le Meyboom',2400)}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildMarolles();qdLinks5()}catch(e){console.error('quartiers5',e)}return r}}
function qdLinks5(){
 try{const n=(typeof WMN!=='undefined'?WMN:[]).find(q=>q.k==='bx');if(n&&!n.maps.includes('marol'))n.maps.push('marol');if(typeof RESPAWN!=='undefined')RESPAWN.marol=['brux']}catch(e){console.error(e)}
 if(BRUX){for(let z=30;z<=31;z++)BRUX.steps['0,'+z]=()=>goMap(MAROL,24,8,'left');sg(BRUX,1,29,"← LES MAROLLES · Place du Jeu de Balle",false)}}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.mbQ){const n=(f.mbA?1:0)+(f.mbB?1:0)+(f.mbC?1:0);Q.push({html:`<span class="grow">${f.mbQ===3?'✅':'▫️'} <b>Le Meyboom</b><br><small>${f.mbQ===3?"L'arbre de mai est planté dans les Marolles.":f.mbQ===2?'Retourne voir Jos : les trois porteurs sont là.':`Porteurs retrouvés : ${n}/3 (friterie, marché, café « In de Vieille Rose »).`}</small></span>`})}return Q}}
