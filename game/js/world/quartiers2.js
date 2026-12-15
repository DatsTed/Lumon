/* ---- v3.6 : Légendes d'Ardenval — trois quartiers de plus, trois quêtes tirées du folklore ----
   • Liègenoir → à l'est, OUTREMEUSE : passerelle sur la Meuse, marché de la Batte, statue de Tchantchès,
     Théâtre Tchantchès (salle + coulisses). Quête « Tchantchès a disparu » (marionnettiste Jules) et spectacle du 15 août.
   • Namuroc → le PARLEMENT D'ARDENVAL s'ouvre : hall des pas perdus, hémicycle, bibliothèque.
     Quête « La loi de l'Éclat » (après le chapitre 6) : réunir le quorum (trois députés), puis le vote.
   • Bastognac → à l'ouest, le BOIS DES NUTONS : hameau des Nutons, grotte gelée (glissades sur la glace), gardien Givrale.
     Quête « La lanterne des Nutons ». */
let OUTRE=null,THEA=null,COUL=null,PARL1=null,PARL2=null,PARL3=null,NUTB=null,NUTG=null;
Object.assign(ICON,{marotte:icoB('#2a3a6a','#f4e4b8','🎭'),braisenut:icoB('#3a1a0a','#ff9a3a','🔥'),cafe:icoB('#3a2a1a','#e8d8b8','☕')});
Object.assign(ITEMS,{
 marotte:{n:'Marionnette de Tchantchès',d:"Une marionnette à tringle : sarrau bleu, foulard rouge, barette à gland. Le marionnettiste Jules l'attend au théâtre d'Outremeuse.",price:0,quest:1},
 braisenut:{n:'Braise des Nutons',d:"Une braise qui ne s'éteint jamais, tiède comme une main. Elle rallume la lanterne du hameau des Nutons.",price:0,quest:1},
 cafe:{n:'Café serré',d:"Un café de la buvette du Parlement. De quoi réveiller un député. Ou deux.",price:0,quest:1}});
Object.assign(ACH,{tchantches:["Li p'tit bout d'homme","Ramener Tchantchès au théâtre d'Outremeuse"],quorum:['Quorum !',"Faire voter la loi contre la Poudre d'Éclat"],nutons:['Ami des Nutons','Rallumer la lanterne du hameau des Nutons']});
if(typeof DARK_MAPS!=='undefined')DARK_MAPS.add('outre');

// une porte dans le mur du fond d'une salle (tuile x,1)
function qPorte(m,x,lab,fn,col='#5a3a22'){const X=m.ox;box(m.group,1,2,.12,X+x,1,.56,col,{ol:.02});tp(m.group,SPH,'#f6c80f',X+x+.32,1,.64,.05,.05,.05);
 if(lab)plane(m.group,1.6,.32,X+x,2.35,.52,labelTex(lab,'#2a1a10','#f4e4b8',512,96,40));setSolid(m,x,1);m.doors[x+',1']=fn}
// une marionnette à tringle (Tchantchès, Nanesse, le Baron…)
function marotteM(g,x,y,z,c1,c2,hat,sc=1){const o=new THREE.Group();o.position.set(x,y,z);o.scale.setScalar(sc);g.add(o);
 box(o,.03,.7,.03,0,.62,0,'#2a2a2a',{ol:false});box(o,.2,.26,.12,0,.05,0,c1,{ol:.02});box(o,.22,.05,.13,0,.18,0,'#d8232a',{ol:false});
 tp(o,SPH,'#f0c8a0',0,.27,0,.09,.1,.09);tp(o,SPH,'#d86a5a',0,.26,.085,.025,.025,.025);
 box(o,.07,.2,.07,-.05,-.17,0,c2,{ol:false});box(o,.07,.2,.07,.05,-.17,0,c2,{ol:false});
 o.bras=[box(o,.05,.2,.05,-.13,.03,0,c1,{ol:false}),box(o,.05,.2,.05,.13,.03,0,c1,{ol:false})];
 if(hat)tp(o,HEMI,hat,0,.33,0,.1,.07,.1);return o}
// les Nutons : petits, capuchon pointu
function nuton(m,x,z,dir,talk,col='#b8282a'){const c=npc(m,'kid',x,z,dir,talk);c.sc=.62;
 try{const h=new THREE.Box3().setFromObject(c.g).max.y-c.g.position.y;tp(c.g,CONE,col,0,h+.1,0,.2,.38,.2);tp(c.g,SPH,'#f4f4f4',0,h+.32,0,.05,.05,.05)}catch(e){}return c}
function qShowNpc(c,v){c.hidden=!v;c.g.visible=v;if(c.sh)c.sh.visible=v}

/* ==================== OUTREMEUSE (Liègenoir) ==================== */
function buildOutremeuse(){
 {const W=26,H=18,m=OUTRE=makeMap('outre',W,H,8100,0,'town'),g=m.group,T=grid(W,H);treesRim(T,W,H,(x,z)=>x===0&&z>=7&&z<=9);
  rect(T,2,1,4,H-2,'~');rect(T,0,7,9,9,'#');rect(T,5,2,7,15,'c');rect(T,9,4,22,13,'c');
  [[1,1],[24,1],[1,16],[24,16],[23,8],[23,12]].forEach(([x,z])=>T[z][x]='T');terrain(m,T);
  // la passerelle sur la Meuse
  {const X=m.ox+3,Z=m.oz+8;box(g,3.6,.16,3.2,X,.05,Z,'#8a8278',{ol:.02});for(const s of[-1.62,1.62]){box(g,3.6,.08,.08,X,.7,Z+s,'#3a3a42',{ol:false});for(let k=-1.6;k<=1.6;k+=.4)box(g,.05,.66,.05,X+k,.38,Z+s,'#3a3a42',{ol:false})}}
  // la statue de Tchantchès, en bronze
  {const X=m.ox+12,Z=m.oz+9;box(g,1.1,.9,1.1,X,.45,Z,'#8a8580',{ol:.03,tex:'stone'});const st=marotteM(g,X,1.55,Z,'#7a6a4a','#6a5a3a','#6a5a3a',3.2);st.children[0].visible=false;st.bras[1].rotation.z=-1.1;
   solidRect(m,12,9,1,1);m.signs['12,10']=m.signs['11,9']=m.signs['13,9']="TCHANTCHÈS, « li p'tit bout d'homme » d'Outremeuse. Né entre deux pavés, baptisé au pèkèt, il a le nez tordu, le cœur sur la main… et un bâton pour les tyrans."}
  // le théâtre de marionnettes
  {const b=bigBuilding(g,m,13,1,7,3,'#c8a070','#7a2a2a',16,'THÉÂTRE TCHANTCHÈS','#7a2a2a','#f6c80f');for(const x of[-2.4,2.4])tp(g,SPH,'#ffe08a',b.cx+x,1.9,b.fz+.15,.12,.12,.12,{emi:'#c89a3a'})}
  m.doors['16,3']=()=>goMap(THEA,6,9,'up');
  // le marché de la Batte, sur le quai
  const ETALS=[[7,3,'#d8232a',"Étal de fromages : du herve, du remoudou. Ça sent fort. Ça sent la Batte."],[7,5,'#2a7a3a',"Étal de légumes : chicons, poireaux, pommes de terre « de chez nous »."],
   [7,12,'#f6c80f',rosaTalk],[7,14,'#2a5aa0',"Étal de brocante : un vieux phonographe, des cartes postales, un casque de pompier, une marionnette sans tête."]];
  for(const[x,z,c,s]of ETALS){const X=m.ox+x,Z=m.oz+z;box(g,.9,.8,.7,X,.4,Z,'#8a6a4a',{ol:.02});for(let k=0;k<4;k++)box(g,.24,.06,.9,X-.36+k*.24,1.45,Z,k%2?'#ffffff':c,{ol:false});
   for(const a of[-.42,.42])box(g,.05,1.4,.05,X+a,.7,Z+.4,'#5a4a3a',{ol:false});setSolid(m,x,z);m.signs[x+','+z]=s}
  // le recoin sous la passerelle
  {const X=m.ox+5,Z=m.oz+6;box(g,.9,.5,.8,X,.25,Z,'#5a4a3a',{ol:.02});box(g,.8,.06,.7,X,.52,Z,'#3a2a1a');setSolid(m,5,6);m.signs['5,6']=tchPont}
  // guirlandes du 15 août
  for(const z of[4.4,12.6]){for(const x of[9,22])box(g,.08,2.8,.08,m.ox+x,1.4,m.oz+z,'#5a4a3a',{ol:false});for(let k=0;k<26;k++)box(g,.16,.16,.02,m.ox+9.3+k*.48,2.6-Math.sin(k/25*PI)*.35,m.oz+z,['#d8232a','#f6c80f','#ffffff'][k%3],{ol:false,cast:false})}
  house(g,m,19,6,3,3,'#b85a3a','#3a2a22',20);m.doors['20,8']=async()=>say('Café des Marionnettes',F().ch5done?"C'est plein à craquer. On chante, on trinque au sirop, on refait le spectacle de Tchantchès avec des cuillères.":"Les volets sont tirés. On entend chuchoter dedans. Le Baron a interdit les fêtes, alors on fait la fête… en silence.");
  house(g,m,10,13,4,3,'#9a4a3a','#33363f',11);m.doors['11,15']=async()=>say('',"Une maison d'Outremeuse, briques rouges et volets verts. Une affiche à la fenêtre : « Li Quinze d'Awousse — la fête qui ne meurt jamais ».");
  house(g,m,16,13,4,3,'#c8b08a','#3a2a22',17);m.doors['17,15']=async()=>say('',"Sur la sonnette : « Famille Dupont — marionnettistes depuis 1854 ». Personne ne répond : ils sont tous au théâtre.");
  for(const[x,z]of[[10,5],[21,5],[10,12],[21,12],[8,10]])lamp(g,m,x,z);
  sg(m,1,6,"OUTREMEUSE — « la République libre d'Outremeuse ». Marché de la Batte · Théâtre Tchantchès · Café des Marionnettes",true);
  NPC.jules=npc(m,'miner',18,4,'down',julesTalk);
  npc(m,'fisher',5,11,'left',async()=>say('Pêcheur Albert',F().tchQ>=4?"Le petit Lumon noir ? Il vient voler des gaufres et regarder les bateaux. Il fait pas de mal, va.":"Ce matin, j'ai vu une petite bête noire filer le long du quai avec un paquet sous le bras. Rapide, le gaillard. Vers la passerelle."));
  npc(m,'girl',11,6,'right',async()=>say('Lina',F().tchQ>=5?"Pépé Jules a pleuré à la fin du spectacle. Il dit que c'était la poussière. Il n'y a pas de poussière au théâtre.":"Mon pépé Jules fait les marionnettes. Moi je fais les voix de Nanesse. « Tchantchès, vaurien ! » …C'est bien imité, hein ?"));
  wand(npc(m,'kid',15,10,'left',async()=>say('Petit Lucien',"Le 15 août, on fait des « tchantchès » : on se tape sur la tête avec des bâtons en mousse ! C'est la tradition ! Enfin, la nôtre.")));
  npc(m,'granny',8,12,'left',rosaTalk);
  for(let z=7;z<=9;z++)m.steps['0,'+z]=()=>goMap(LIE,30,14,'left');arrows(m,[[0,7],[0,8],[0,9]],'left')}
 // ---- la salle du théâtre ----
 {const X=8200,m=THEA=room('thea',13,11,X,'W','#6a1a1a',()=>goMap(OUTRE,16,4,'down'));m.song='town';
  for(let x=3;x<=9;x++)for(let z=1;z<=2;z++)setSolid(m,x,z);box(m.group,7,.5,2,X+6,.25,1.5,'#4a2a1a',{ol:.02});
  // le castelet
  box(m.group,4.2,.7,.2,X+6,2.85,2.45,'#7a2a2a',{ol:.02});box(m.group,4.2,1.25,.2,X+6,.62,2.45,'#7a2a2a',{ol:.02});for(const s of[-1.95,1.95])box(m.group,.3,3.2,.2,X+6+s,1.6,2.45,'#7a2a2a',{ol:.02});
  box(m.group,3.6,1.3,.06,X+6,1.9,2.1,'#1a1a3a');plane(m.group,3.6,.5,X+6,3.5,2.4,labelTex('THÉÂTRE TCHANTCHÈS','#7a2a2a','#f6c80f',768,112,56));
  const cl=box(m.group,1.9,1.15,.06,X+5.05,1.85,2.58,'#b8102a',{ol:.01}),cr=box(m.group,1.9,1.15,.06,X+6.95,1.85,2.58,'#b8102a',{ol:.01});m.rideaux=[cl,cr];
  m.pupY=1.55;const pt=marotteM(m.group,X+5.3,m.pupY,2.25,'#2a4a9a','#5a5a5a','#3a2a5a',1.6),pn=marotteM(m.group,X+6.4,m.pupY,2.25,'#9a3a5a','#4a2a3a','#f4e4b8',1.5),pb=marotteM(m.group,X+7.2,m.pupY,2.25,'#6a3aa0','#2a1a3a','#f6c80f',1.7);
  m.pupp=[pt,pn,pb];m.pupp.forEach(p=>p.visible=false);m.show=0;
  m.anim.push(t=>{if(!m.show)return;m.pupp.forEach((p,k)=>{if(!p.visible)return;p.position.y=m.pupY+Math.abs(Math.sin(t*5+k*1.7))*.12;p.bras.forEach((b,j)=>b.rotation.z=Math.sin(t*7+k+j*2)*.6)})});
  // les bancs du public
  for(const z of[5,7])for(const[a,b]of[[2,4],[8,10]]){box(m.group,b-a+.8,.45,.5,X+(a+b)/2,.25,z,'#6a3a22',{ol:.02});box(m.group,b-a+.8,.5,.1,X+(a+b)/2,.6,z+.25,'#5a2a1a',{ol:false});for(let x=a;x<=b;x++)setSolid(m,x,z)}
  qPorte(m,11,'COULISSES',()=>goMap(COUL,5,7,'up'),'#3a2214');
  sg(m,1,3,"Ce soir : GRAND SPECTACLE DU 15 AOÛT. « Tchantchès et li Baron ». Entrée : un sourire.",false);
  npc(m,'clerk',1,8,'right',async()=>say('Ouvreuse Mathilde',F().tchQ>=5?"Complet tous les soirs ! J'ai dû ressortir les tabourets de 1950.":"Le spectacle est reporté… La vedette a disparu. Une marionnette qui fait une fugue, j'aurai tout vu."))}
 // ---- les coulisses ----
 {const X=8300,m=COUL=room('coul',11,9,X,'W','#4a2a1a',()=>goMap(THEA,11,2,'down'));m.song='town';
  for(let x=1;x<=9;x++)setSolid(m,x,1);box(m.group,9,.08,.08,X+5,2.3,.75,'#2a2a2a',{ol:false});
  const C=[['#3a6a3a','#2a2a2a','#2a2a2a'],['#c8a040','#5a3a2a','#8a2a2a'],['#9a3a5a','#4a2a3a','#f4e4b8'],null,['#5a5a8a','#3a3a3a','#c0c0c0'],['#2a2a2a','#5a5a5a','#d8232a'],['#8a5a2a','#3a2a1a','#3a6a3a']];
  C.forEach((c,k)=>{if(c)marotteM(m.group,X+1.6+k*1.15,1.5,.8,c[0],c[1],c[2],1.4);else{box(m.group,.04,.2,.04,X+1.6+k*1.15,2.1,.8,'#c8a040',{ol:false})}});
  for(let x=1;x<=9;x++)m.signs[x+',1']=x===5?"Un crochet vide, entre Nanesse et le Pére Gilles. Une étiquette : « TCHANTCHÈS — NE PAS TOUCHER (surtout toi, Lucien) ».":"Des marionnettes pendues à leur tringle : des chevaliers, Charlemagne, un dragon, des sorcières. Elles te regardent. Un peu.";
  for(const[x,z]of[[1,5],[2,5]]){box(m.group,.9,.6,.6,X+x,.3,z,'#6a4a2a',{ol:.02});setSolid(m,x,z)}m.signs['1,5']=m.signs['2,5']="Une malle de costumes : des capes, des couronnes en carton, un nez tordu de rechange.";
  box(m.group,.6,1.2,.6,X+9,.6,4,'#5a3a22',{ol:.02});setSolid(m,9,4);
  box(m.group,.06,.9,.9,X+9.95,1.7,4,'#bfe0ff',{ol:.02,emi:'#4a6a8a'});m.signs['9,4']=tchFenetre;
  sg(m,7,6,"RÈGLE DES COULISSES : on ne parle pas pendant le spectacle. On ne mange pas pendant le spectacle. On ne SE BAT PAS avec les marionnettes pendant le spectacle (Lucien !).",false)}}
async function julesTalk(){const f=F(),N='Marionnettiste Jules';
 if(f.tchQ===5)return say(N,"Salle comble tous les soirs ! Et le petit Tchantchou vient voir le spectacle au premier rang. Il applaudit avec la queue.");
 if(f.tchQ===4&&S.bag.marotte)return tchSpectacle();
 if(f.tchQ===3)return say(N,"Sous la passerelle ? Les gamins y cachaient leurs trésors, de mon temps. Va voir !");
 if(f.tchQ===2)return say(N,"Des perles de sucre ? Ça, c'est de la gaufre de Liège. Va voir Rosa, au marché de la Batte, sur le quai.");
 if(f.tchQ===1)return say(N,"Les coulisses, c'est la porte au fond de la salle, à droite. Tchantchès était pendu à son crochet, entre Nanesse et le Pére Gilles.");
 await say(N,"Ah, un dresseur ! Moi, c'est Jules. Ça fait soixante ans que je fais vivre les marionnettes de ce théâtre.");
 await say(N,F().ch5done?"Le Baron est tombé, alors ce soir on rejoue le grand spectacle du 15 août, comme avant ! Et voilà que Tchantchès a disparu. Sans lui, pas de spectacle : c'est le héros.":"Le Baron a interdit les fêtes, mais ce soir on joue quand même, en cachette : le spectacle du 15 août. Et voilà que Tchantchès a disparu ! Sans lui, pas de spectacle : c'est le héros.");
 const c=await choose(N,"Tu voudrais bien m'aider à le retrouver ?",['Je cherche Tchantchès','Pas maintenant']);
 if(c!==0)return say(N,"Bon… Je vais répéter avec Nanesse toute seule. Elle va encore râler.");
 f.tchQ=1;sfx(660,.1);await say(N,"Merci ! Commence par les coulisses : la porte au fond de la salle, à droite.");setObj()}
async function tchFenetre(){const f=F();if(f.tchQ!==1)return say('',f.tchQ>1?"La fenêtre des coulisses. Quelqu'un a essuyé le rebord.":"Une fenêtre entrouverte sur les toits d'Outremeuse.");
 await say('',"La fenêtre est ouverte. Sur le rebord : des perles de sucre, et des petites traces de pattes. Quelqu'un est entré par là… et ressorti avec Tchantchès.");
 f.tchQ=2;sfx(880,.08);await say('',"Des perles de sucre… comme sur les gaufres de Liège.");setObj()}
async function rosaTalk(){const f=F(),N='Rosa, gaufres de Liège';
 if(f.tchQ===2){await say(N,"Un voleur ? Ah, le petit chenapan ! Ce matin, un Lumon tout noir avec une barette sur la tête m'a chipé une gaufre. Il serrait une marionnette, plus grande que lui !");
  await say(N,"Il a filé le long du quai, vers la passerelle. Il y a un recoin, juste dessous, où les gamins se cachent.");f.tchQ=3;setObj();return}
 if(f.tchQ>=4)return say(N,"Le petit Tchantchou revient tous les matins. Je lui garde la gaufre ratée. Il ne voit pas la différence.");
 await say(N,"Gaufres de Liège ! Avec des perles de sucre qui croquent ! …Pas de monnaie ? Bon, sens au moins l'odeur, c'est gratuit.")}
async function tchPont(){const f=F();if(f.tchQ!==3)return say('',f.tchQ>3?"Le recoin sous la passerelle. Il reste des miettes de gaufre.":"Un recoin sombre sous la passerelle. Ça sent la gaufre.");
 await qCine(async()=>{const P=player.g.position;qShot([P.x+2.6,1.7,P.z+2.6],[P.x-.6,.4,P.z-.6]);sfx(300,.15,'triangle',.05);
  await say('',"Sous la passerelle, quelque chose bouge. Une petite silhouette noire serre une marionnette dans ses bras… et grogne.",{auto:2600})});
 if(!alive().length)return say('',"Tes Lumons sont épuisés ! Reviens quand ils iront mieux.");
 const w=mkMon('tchantchou',qLv(-4));S.dex.seen.tchantchou=1;const r=await battle({wild:w});
 if(r==='lose')return;
 await say('',r==='caught'?"Tchantchou est capturé ! Il lâche la marionnette… puis la regarde avec de grands yeux tristes. Il voulait juste un copain qui lui ressemble.":"Tchantchou lâche la marionnette et file sur le quai. Il se retourne trois fois avant de disparaître.");
 give('marotte');f.tchQ=4;setObj();await say('',"Tu récupères Tchantchès. Il lui manque un bouton, mais il sourit toujours.")}
async function tchSpectacle(){const f=F(),N='Marionnettiste Jules';
 await say(N,"TCHANTCHÈS ! Mon vieux camarade ! Tu l'as retrouvé… Vite, vite, à la salle : on joue dans cinq minutes !");
 delete S.bag.marotte;f.tchQ=5;await goMap(THEA,6,6,'up');const m=THEA,X=m.ox,[cl,cr]=m.rideaux,[pt,pn,pb]=m.pupp;
 await qCine(async()=>{qShot([X+6,3.3,9.4],[X+6,1.7,1.8]);await banner('Théâtre Tchantchès','Grand spectacle du 15 août',2000);
  sfx(392,.25);sfx(523,.35);await tween(1200,q=>{cl.position.x=X+5.05-q*1.3;cr.position.x=X+6.95+q*1.3});
  pt.visible=pn.visible=true;m.show=1;qSlowCam([X+6,2.1,6.1],[X+6,1.75,1.8],.01);
  await say('Tchantchès',"Bondjoû, mes amis ! C'est mi, Tchantchès, li p'tit bout d'homme d'Outremeuse !",{auto:2600});
  await say('Nanesse',"Tchantchès ! Où t'étais encore passé, vaurien ? J'ai cru qu'un Lumon t'avait mangé !",{auto:2600});
  pb.visible=true;sfx(110,.6,'sawtooth',.06);
  await say('Li Baron',"Ha ha ha ! Je suis le Baron ! Toute la ville est à moi : les friteries, les néons, et même le soleil !",{auto:2800});
  await say('Tchantchès',"Ah non, hein ! À Outremeuse, on n'a pas de baron. On a des copains !",{auto:2400});
  for(let k=0;k<3;k++){sfx(220,.08,'square',.07);camShake(160,.02);await tween(160,q=>{pt.rotation.z=-Math.sin(q*PI)*.5;pb.rotation.z=Math.sin(q*PI)*.7});await sleep(110)}
  await tween(650,q=>{pb.position.y=m.pupY-q*1.3});pb.visible=false;sfx(523,.2);sfx(659,.2);sfx(784,.5);
  await say('Tous',"Vive Outremeuse ! Vive li Quinze d'Awousse !",{auto:2400});
  for(let k=0;k<16;k++){sfx(1600+Math.random()*1200,.03,'square',.02);await sleep(65)}
  qSlowCam([X+6,3.3,9.6],[X+6,1.2,3],.008);await sleep(1100);
  await tween(900,q=>{cl.position.x=X+3.75+q*1.3;cr.position.x=X+8.25-q*1.3});m.show=0;pt.visible=pn.visible=false;pb.position.y=m.pupY;
  await say(N,"Tu as vu la salle ? Comble ! Comme avant. Merci, petit. Prends ça : la recette du soir. Enfin, une partie. Et un souvenir de la Cité ardente.",{auto:3200})});
 give('superlumi',3);give('eclat_feu');S.money+=3000;toast('money','+3 000 €');unlock('tchantches');setObj();saveGame();await banner('Quête terminée','Tchantchès a disparu',2400)}

/* ==================== PARLEMENT D'ARDENVAL (Namuroc) ==================== */
function buildParlement(){
 // ---- hall des pas perdus ----
 {const X=8400,m=PARL1=room('parl1',13,9,X,'c','#e8e0d0',()=>goMap(NAMU,8,6,'down'));m.song='town';
  for(let x=1;x<=11;x+=2)for(let z=1;z<=7;z+=2)box(m.group,.98,.02,.98,X+x+((z>>1)%2),.125,z,'#2a2a30',{cast:false,ol:false});
  for(const x of[2,10])for(const z of[3,6]){tp(m.group,CYL,'#f4f0e8',X+x,1.3,z,.22,1.3,.22);box(m.group,.6,.2,.6,X+x,2.6,z,'#e8e0d0',{ol:.02});setSolid(m,x,z)}
  qPorte(m,6,'HÉMICYCLE',()=>goMap(PARL2,7,9,'up'),'#6a4a2a');qPorte(m,11,'BIBLIOTHÈQUE',()=>goMap(PARL3,5,7,'up'),'#4a3a2a');
  box(m.group,1,.9,2,X+1,.45,m.oz+4.5,'#6a4a2a',{ol:.02});tp(m.group,CYL,'#3a3a42',X+1,1.1,4.2,.12,.22,.12);setSolid(m,1,4);setSolid(m,1,5);m.signs['1,4']=m.signs['1,5']=parlCafe;
  for(const[x,c]of[[3.5,'#5a6a8a'],[8.5,'#8a5a3a']]){box(m.group,1,1.2,.06,X+x,1.8,.55,'#c9a14a',{ol:.02});box(m.group,.84,1.04,.07,X+x,1.8,.56,c)}
  sg(m,8,7,"PARLEMENT D'ARDENVAL. Ici siègent les 77 députés des provinces. Devise gravée au-dessus des portes : « L'union fait la force » (et la patience, aussi).",false);
  NPC.huissier=npc(m,'agent',4,3,'down',huissierTalk)}
 // ---- l'hémicycle ----
 {const X=8500,W=15,m=PARL2=room('parl2',W,11,X,'W','#5a3a2a',()=>goMap(PARL1,6,2,'down'));m.song='town';
  for(let x=5;x<=9;x++){setSolid(m,x,2);m.signs[x+',2']=presidenteTalk}box(m.group,5,1.1,.9,X+7,.55,2,'#6a3a22',{ol:.02});box(m.group,5.2,.1,1,X+7,1.12,2,'#c9a14a',{ol:false});
  plane(m.group,4,.6,X+7,2.6,.5,labelTex("PARLEMENT D'ARDENVAL",'#2a3a5a','#f6c80f',768,112,56));
  // pupitres en éventail
  for(const[z,a,b]of[[5,1,5],[5,9,13],[7,1,5],[7,9,13]])for(let x=a;x<=b;x++){const d=box(m.group,.9,.75,.6,X+x,.38,z,'#7a4a2a',{ol:.02});d.rotation.y=(x<7?-1:1)*.12*(7-z+3)/3;box(m.group,.08,.25,.08,X+x,.9,z-.2,'#2a2a2a',{ol:false});setSolid(m,x,z)}
  // le tableau des votes
  m.lights=[];box(m.group,2.6,1.7,.1,X+12,2.3,.55,'#1a1a22',{ol:.02});plane(m.group,2.4,.3,X+12,3.3,.6,labelTex('VOTE','#1a1a22','#f4e4b8',256,64,40));
  for(let r=0;r<4;r++)for(let c=0;c<7;c++){const l=box(m.group,.22,.22,.04,X+11.1+c*.3,1.75+r*.36,.62,'#3a3a42',{ol:false,cast:false});l.material=l.material.clone();m.lights.push(l)}
  m.deps=[];for(const[x,z,k,n,t]of[[3,6,'clerk','Député Martin',"La loi contre la Poudre d'Éclat ? Je vote pour. Mais il faut le quorum : 39 députés présents. Nous sommes 36."],
   [11,6,'granny','Députée Josiane',"J'ai connu trois gouvernements, deux inondations et un président qui parlait à son Pigeolet. Mais jamais une loi aussi importante."],
   [2,8,'clerk','Député Peeters',"Je suis venu en vélo d'Anversaille. Si on ne vote pas aujourd'hui, je rentre en vélo. Ça me fera les jambes."],
   [12,8,'boy','Député junior Karim',"Mon premier jour ! Je ne sais pas encore où sont les toilettes, mais je sais déjà pour quoi je vote."]])npc(m,k,x,z,'up',async()=>say(n,t));
  for(const[x,z,k,fl,n,t]of[[4,6,'clerk','pqL','Député Lebrun',"Je suis réveillé ! Totalement réveillé. Qu'est-ce qu'on vote, déjà ?"],[10,6,'girl','pqV','Députée Van Damme',"La Sambre, évidemment. Je le savais. Je vérifiais que tu le savais."],[4,8,'clerk','pqG','Député Grignard',"Oui, bon. Je vote pour. Ne me regardez pas comme ça."]]){
   const c=npc(m,k,x,z,'up',async()=>say(n,t));c.fl=fl;m.deps.push(c)}
  m.anim.push(()=>{const f=F();for(const c of m.deps)qShowNpc(c,!!f[c.fl])});
  NPC.presidente=npc(m,'granny',7,1,'down',presidenteTalk)}
 // ---- la bibliothèque ----
 {const X=8600,m=PARL3=room('parl3',11,9,X,'W','#4a3020',()=>goMap(PARL1,11,2,'down'));m.song='town';
  const etagere=(x,z,rot)=>{const o=new THREE.Group();o.position.set(X+x,0,z);m.group.add(o);box(o,.95,2.2,.5,0,1.1,0,'#5a3a22',{ol:.02});for(let r=0;r<4;r++)for(let k=0;k<5;k++)box(o,.14,.4,.36,-.32+k*.16,.35+r*.5,.08,['#8a2a2a','#2a4a7a','#2a6a3a','#c9a14a','#5a3a6a'][(k+r+x)%5],{ol:false,cast:false});if(rot)o.rotation.y=rot;setSolid(m,x,z)};
  for(let x=1;x<=9;x++)etagere(x,1,0);for(const x of[2,8])for(let z=3;z<=5;z++)etagere(x,z,x<5?PI/2:-PI/2);
  box(m.group,1.8,.75,1,X+5,.38,4,'#6a4a2a',{ol:.02});setSolid(m,5,4);tp(m.group,CYL,'#ffd890',X+5.5,.95,3.8,.08,.18,.08,{emi:'#c89a3a'});
  m.signs['3,1']="« Histoire d'Ardenval, tome 4 : l'Éclat ». « Les Éclats tombèrent du ciel lors de la Nuit des Étoiles. Les Lumons qui les touchèrent changèrent à jamais. »";
  m.signs['6,1']="« Le droit des Lumons » (édition annotée). Quelqu'un a souligné : « Nul ne peut forcer un Lumon à se battre contre son gré. » Et écrit dans la marge : « Même pas la Fondation. »";
  m.signs['8,4']="« Les grandes lois d'Ardenval ». La dernière page est blanche. Un marque-page dit : « Réservé — loi sur la Poudre d'Éclat ».";
  for(const k of['1,1','2,1','4,1','5,1','7,1','8,1','9,1','2,3','2,4','2,5','8,3','8,5'])m.signs[k]="Des rapports de commission, des procès-verbaux, des budgets. Des kilomètres de papier. Un Lumon pourrait s'y perdre.";
  const lb=npc(m,'clerk',5,5,'up',lebrunTalk);m.lebrun=lb;m.zz=new THREE.Group();m.group.add(m.zz);for(let k=0;k<3;k++)tp(m.zz,SPH,'#ffffff',k*.12,k*.22,0,.04+k*.02,.04+k*.02,.04+k*.02);
  m.anim.push(t=>{const v=!F().pqL;qShowNpc(lb,v);m.zz.visible=v;m.zz.position.set(X+5.2,1.9+(t*.4)%.4,5)});
  sg(m,9,7,"BIBLIOTHÈQUE DU PARLEMENT — Silence. (Y compris les ronflements.)",false)}}
async function huissierTalk(){const f=F(),N='Huissier Gaston';
 if(!f.ch6done)return say(N,"Séance à huis clos. La Compagnie Grognon a des amis jusque dans ces murs, alors on ne discute de rien d'important. Revenez quand Namuroc respirera.");
 if(f.parlQ===3)return say(N,"La loi est passée ! Soixante-dix-sept voix pour, zéro contre. J'ai fait ce métier quarante ans pour voir ça.");
 if(f.parlQ===1&&!f.pqL)return say(N,"Le député Lebrun ? À la bibliothèque, comme toujours. Il « lit ». Un bon café de la buvette le réveillerait, peut-être.");
 return say(N,"Séance extraordinaire aujourd'hui : la loi contre la Poudre d'Éclat. Madame la Présidente est dans l'hémicycle, tout droit.")}
async function parlCafe(){const f=F();if(f.parlQ===1&&!f.pqL&&!S.bag.cafe){sfx(220,.4,'sawtooth',.04);await say('',"La machine de la buvette gronde, crachote… et sort un café serré, noir comme la Meuse un soir d'hiver.");give('cafe');return}
 return say('',"La buvette du Parlement. Une affichette : « Café : 50 centimes. Café pour un député endormi : gratuit, sur ordre de la Présidence ».")}
async function lebrunTalk(){const f=F(),N='Député Lebrun';if(f.pqL)return;
 if(!f.parlQ)return say(N,"Zzz… L'article 4… zzz… alinéa 2…");
 if(!S.bag.cafe)return say(N,"Zzz… cinq minutes, maman… zzz…");
 delete S.bag.cafe;sfx(660,.1);await say(N,"Hmm ? Ce parfum… un serré ! …Le vote ? C'est AUJOURD'HUI ? J'y cours ! Enfin, j'y marche vite.");f.pqL=1;setObj();parlCheck()}
async function vanDammeTalk(){const f=F(),N='Députée Van Damme';
 if(f.pqV)return say(N,"Je descends voter. Mais d'abord je prends encore une photo. La dernière. Promis.");
 if(f.parlQ!==1)return say(N,"Regarde : la Sambre et la Meuse qui se rejoignent. On ne s'en lasse pas. Moi, je devrais être au Parlement… mais la vue est plus jolie.");
 await say(N,"Le vote, déjà ? Zut ! Bon… Je descends si tu réponds à ma question. Une députée de Namuroc ne vote pas avec n'importe qui.");
 const c=await choose(N,"Quelle rivière se jette dans la Meuse, ici, à Namuroc ?",['La Sambre',"L'Escaut",'La Senne']);
 if(c!==0)return say(N,"Raté ! Va relire le panneau du Grognon, en bas, au bord de l'eau. Je ne bouge pas d'ici.");
 sfx(660,.1);await say(N,"Bravo ! La Sambre. Bon, j'y vais. Téléphérique, et hop.");f.pqV=1;setObj();parlCheck()}
async function grignardTalk(){const f=F(),N='Député Grignard';
 if(f.pqG)return say(N,"Oui, oui, je vais voter. Pour. Laissez-moi finir mes escargots.");
 if(f.parlQ!==1)return say(N,"Quel beau fleuve. Quelle belle journée. Rien à voir avec la Compagnie Grognon. Rien du tout.");
 await say(N,"Le vote ? Ah, je… j'ai mal au genou. Et la Compagnie Grognon m'a… euh, m'avait offert des actions. Et un bateau. Un petit bateau.");
 await say(N,"Si tu veux que j'aille voter contre mes propres actions, il faudra me convaincre. À la manière de Namuroc : par une joute !");
 if(!alive().length)return say(N,"Tes Lumons dorment debout. Reviens quand ils seront en forme.");
 const L=qLv(-3),r=await battle({trainer:{name:'Député Grignard',key:'clerk',smart:.55,prize:0,mons:[mkMon('citadescar',L),mkMon('echassor',L+1)]}});
 if(r!=='win')return;
 await say(N,"Bon, bon… Tu as raison. On ne vend pas sa voix pour un petit bateau. Même un joli. J'y vais.");f.pqG=1;setObj();parlCheck()}
function parlCheck(){const f=F();if(f.pqL&&f.pqV&&f.pqG)toast('team',"Quorum atteint ! Retourne voir la Présidente.")}
async function presidenteTalk(){const f=F(),N='Présidente Marthe';
 if(!f.ch6done)return say(N,"Tant que la Compagnie Grognon tient Namuroc, aucune loi sur l'Éclat ne passera. Ses amis bloquent tout. Revenez quand elle sera tombée.");
 if(f.parlQ===3)return say(N,"La loi de l'Éclat est votée. La Poudre est interdite dans tout Ardenval. Les Lumons te doivent une fière chandelle.");
 const n=(f.pqL?1:0)+(f.pqV?1:0)+(f.pqG?1:0);
 if(f.parlQ===1&&n===3)return parlVote();
 if(f.parlQ===1)return say(N,`Il manque encore ${3-n} député${3-n>1?'s':''} : ${[!f.pqL&&'Lebrun (bibliothèque)',!f.pqV&&'Van Damme (Citadelle)',!f.pqG&&'Grignard (au bord de l\'eau, près du Grognon)'].filter(Boolean).join(', ')}.`);
 await say(N,"Aujourd'hui, nous votons la loi contre la Poudre d'Éclat. Grâce à toi, la Compagnie Grognon est tombée. Mais il nous faut le quorum : 39 députés.");
 await say(N,"Nous sommes 36. Il en manque trois : Lebrun, qui « lit » à la bibliothèque ; Van Damme, partie voir la vue à la Citadelle ; et Grignard… qui se cache au bord de l'eau, près du Grognon.");
 const c=await choose(N,"Tu veux bien nous les ramener ?",['Je vais les chercher','Plus tard']);
 if(c!==0)return say(N,"La démocratie sait attendre. Pas trop longtemps, quand même.");
 f.parlQ=1;sfx(660,.1);await say(N,"Merci ! La séance est suspendue en attendant le quorum.");setObj()}
async function parlVote(){const f=F(),N='Présidente Marthe',m=PARL2,X=m.ox;
 await qCine(async()=>{qShot([X+7,3.4,9.6],[X+7,1,3]);await say(N,"Le quorum est atteint. Mesdames et messieurs les députés : loi interdisant la Poudre d'Éclat dans tout Ardenval. Le vote est ouvert !",{auto:3200});
  qSlowCam([X+9.5,2.3,4],[X+12,2.3,.6],.012);await sleep(700);
  const L=m.lights.slice().sort(()=>Math.random()-.5);for(let k=0;k<L.length;k++){const l=L[k];l.userData.on=1;l.material.color.set('#3ae86a');if(l.material.emissive)l.material.emissive.set('#1aa040');sfx(700+k*18,.04,'square',.02);await sleep(70)}
  await sleep(500);await banner('Résultat du vote','POUR : 77 · CONTRE : 0',2200);
  qSlowCam([X+3.6,2.5,4.2],[X+7,1.3,1.4],.012);await sleep(600);for(let k=0;k<3;k++){sfx(90,.12,'square',.12);camShake(140,.04);await sleep(260)}
  await say(N,"La loi est adoptée ! La Poudre d'Éclat est interdite. Les Lumons d'Ardenval ne seront plus jamais vendus en sachets mauves.",{auto:3200});
  for(let k=0;k<18;k++){sfx(1500+Math.random()*1300,.03,'square',.02);await sleep(60)}
  qSlowCam([X+7,4,10],[X+7,.8,4],.006);await sleep(900);
  await say(N,"Au nom du Parlement d'Ardenval : merci. Voici une petite récompense… votée à l'unanimité, elle aussi.",{auto:3000})});
 f.parlQ=3;give('megalumi',2);S.money+=4000;toast('money','+4 000 €');unlock('quorum');setObj();saveGame();await banner('Quête terminée',"La loi de l'Éclat",2400)}

/* ==================== BOIS DES NUTONS (Bastognac) ==================== */
// la grotte gelée : # rocher, . glace, _ sol (z = 1 à 11, x = 1 à 13) ; l'autel est en (7,1)
const NUT_GRILLE=["#############","#..#.._#....#","#...#......##","#...#####..##","#...........#","#.....#.....#","#....#.....##","##.#........#","#.......#.#.#","#___________#","_____________"];
function nutIce(x,z){const r=NUT_GRILLE[z-1];return!!r&&r[x-1]==='.'&&!(F().nutQ>=2)}
function buildNutons(){
 {const W=24,H=16,m=NUTB=makeMap('nutb',W,H,8700,0,'route'),g=m.group,T=grid(W,H,'S');treesRim(T,W,H,(x,z)=>x===W-1&&z>=7&&z<=9);
  rect(T,9,7,23,9,'c');rect(T,10,2,12,7,'c');
  for(const[x,z]of[[9,0],[10,0],[11,0],[12,0],[13,0],[9,1],[10,1],[12,1],[13,1]])T[z][x]='r';
  [[15,3],[18,4],[20,12],[16,13],[14,11],[2,3],[6,2],[21,2]].forEach(([x,z])=>T[z][x]='T');terrain(m,T);
  for(const[x,z,h]of[[17,2,3.2],[19,13,3.6],[13,13,3],[3,14,3.4],[7,14,3.1],[22,4,3.3],[15,5,2.8],[20,6,3]]){sapin(g,m.ox+x,m.oz+z,h);setSolid(m,x,z)}
  // l'entrée de la grotte
  {const X=m.ox+11,Z=m.oz+.8;for(const[dx,s,y,dz]of[[-1.35,1,.75,-.2],[1.35,.95,.7,-.2],[0,.9,2.1,-.55],[-2.4,.8,.5,-.3],[2.4,.75,.5,-.3]])add(g,new THREE.DodecahedronGeometry(s,0),'#7a8088',X+dx,y,Z+dz,{ol:.03});
   box(g,1.2,1.7,.12,X,.85,Z+.3,'#0a0e14');for(let k=0;k<5;k++){const ic=add(g,new THREE.ConeGeometry(.07,.35,5),'#d8f0ff',X-.4+k*.2,1.45,Z+.45,{ol:false});ic.rotation.x=PI}setSolid(m,11,1);m.doors['11,1']=nutEntree}
  sg(m,13,3,"GROTTE DES NUTONS. « Entrée interdite aux grands. » (Écrit tout petit, à hauteur de genou.)",false);
  // le hameau : cinq maisonnettes et la grande lanterne
  m.fumees=[];for(const[x,z,c]of[[3,7,'#9a9088'],[6,6,'#8a8078'],[3,11,'#a09890'],[7,12,'#948a80'],[5,9,null]]){if(!c)continue;const X=m.ox+x,Z=m.oz+z;
   box(g,.8,.55,.8,X,.28,Z,c,{ol:.02});add(g,new THREE.ConeGeometry(.66,.6,4),'#6a4a2a',X,.85,Z,{ol:.02});box(g,.22,.32,.04,X,.16,Z+.41,'#3a2414',{ol:false});box(g,.12,.3,.12,X+.22,1,Z-.12,'#7a7a7a',{ol:false});
   const p=tp(g,SPH,'#e8e8f0',X+.22,1.3,Z-.12,.08,.08,.08);m.fumees.push([p,X+.22,Z-.12,Math.random()*3]);setSolid(m,x,z);
   m.signs[x+','+z]=async()=>say('',F().nutQ===3?"La petite cheminée fume. Dedans, on entend chanter, et un marteau qui tape tout doucement.":"Une maisonnette de Nuton, haute comme ton genou. La porte est fermée. La cheminée est froide.")}
  {const X=m.ox+5,Z=m.oz+9;box(g,.1,1.8,.1,X,.9,Z,'#3a3a42',{ol:false});box(g,.5,.1,.1,X+.2,1.8,Z,'#3a3a42',{ol:false});m.lan=box(g,.3,.4,.3,X+.4,1.55,Z,'#c89a3a',{ol:.02,emi:'#ff9a30'});m.lan.material=m.lan.material.clone();
   m.lum=new THREE.PointLight('#ffb050',0,7);m.lum.position.set(X+.4,1.6,Z);g.add(m.lum);setSolid(m,5,9);m.signs['5,9']=nutLanterne}
  m.anim.push(t=>{const on=F().nutQ===3;m.lan.material.emissiveIntensity=on?1.4+Math.sin(t*6)*.2:0;m.lum.intensity=on?1.3+Math.sin(t*7)*.15:0;
   for(const[p,x,z,o]of m.fumees){p.visible=on;if(on){const q=(t*.5+o)%1;p.position.set(x+Math.sin(t+o)*.1,1.25+q*1.1,z);p.scale.setScalar(.06+q*.12)}}
   for(const c of m.nutons)qShowNpc(c,on)});
  sg(m,22,6,"BOIS DES NUTONS — « Laisse un bol de soupe sur ton seuil, et les Nutons répareront ce qui est cassé. » (Dicton d'Ardenne)",true);
  NPC.pierrot=nuton(m,9,10,'right',pierrotTalk);
  m.nutons=[nuton(m,4,8,'down',async()=>say('Nuton Grégoire',"La lanterne brille ! On va pouvoir faire la veillée. Et réparer la luge du petit Arthur. Il l'a cassée en trois.")),
   nuton(m,7,10,'left',async()=>say('Nutonne Agathe',"Merci, grand ! Tu veux qu'on te répare quelque chose ? Une chaussette ? Un cœur brisé ? On fait tout."),'#2a6a3a'),
   nuton(m,4,12,'up',async()=>say('Pépé Nuton',"J'ai trois cent douze ans, et c'est la première fois qu'un grand nous aide. D'habitude, c'est l'inverse."),'#3a4a8a')];
  npc(m,'scout',16,8,'left',async()=>say('Garde forestier Bastien',F().nutQ===3?"Le soir, on voit une petite lumière orange entre les sapins. Hélène dit que ce sont les Nutons. Je commence à la croire.":"Les Nutons ? Une légende. Mais depuis des semaines, la grotte crache un froid pas normal. Même les Flocounet l'évitent."));
  for(let z=7;z<=9;z++)m.steps[(W-1)+','+z]=()=>goMap(BAST,1,15,'right');arrows(m,[[W-1,7],[W-1,8],[W-1,9]],'right')}
 // ---- la grotte gelée ----
 {const X=8800,W=15,H=13,m=NUTG=room('nutg',W,H,X,'D','#2a3038',()=>goMap(NUTB,11,2,'down'),T=>{for(let z=1;z<=11;z++)for(let x=1;x<=13;x++)if(NUT_GRILLE[z-1][x-1]==='#')T[z][x]='r'});m.song='keto';
  m.glace=[];for(let z=1;z<=11;z++)for(let x=1;x<=13;x++)if(NUT_GRILLE[z-1][x-1]==='.'){const b=box(m.group,.96,.06,.96,X+x,.19,z,(x+z)%2?'#8ccaf4':'#a4d8fa',{cast:false,ol:false,emi:'#1a4a7a'});m.glace.push(b)}
  m.anim.push(()=>{const v=!(F().nutQ>=2);if(m.glace[0].visible!==v&&!m.fonte)m.glace.forEach(b=>b.visible=v)});
  for(const[x,z]of[[1,3],[13,6],[2,9],[12,2],[8,4]]){add(m.group,new THREE.ConeGeometry(.16,.9,6),'#d8f0ff',X+x,.45,z,{ol:.02,emi:'#4a8ab0'});add(m.group,new THREE.ConeGeometry(.1,.6,6),'#bfe6fb',X+x+.2,.3,z+.15,{ol:false})}
  glowAt(m.group,X+4,2.4,6,'#9ad8ff',1.6);glowAt(m.group,X+10,2.4,4,'#9ad8ff',1.6);
  // l'autel et la braise
  box(m.group,1.1,.8,.7,X+7,.4,1,'#5a5a62',{ol:.02,tex:'stone'});m.braise=tp(m.group,SPH,'#ff7a2a',X+7,.95,1,.13,.11,.13,{emi:'#ff5a10'});m.anim.push(t=>{m.braise.visible=!(F().nutQ>=2);m.braise.scale.setScalar(.13+Math.sin(t*5)*.015)});
  m.signs['7,1']=nutAutel;
  m.hook=(x,z)=>nutIce(x,z)?nutGlisse:null;
  m.grassRate=.07;m.wildTile=(x,z)=>z>=10;m.wildAt=()=>{const L=qLv(-5);return[['flocounet',L,L+2,12],['stalagnon',L,L+2,8],['fagnelin',L+1,L+2,5]]};
  sg(m,12,10,"Le sol est gelé : sur la glace, on glisse jusqu'à heurter un rocher. Réfléchis avant de t'élancer ! (Reviens sur le sol pour recommencer.)",false)}}
async function nutGlisse(){const m=NUTG,[dx,dz]=DV[player.dir];player.walking=false;sfx(1200,.06,'sine',.03);let n=0;
 while(nutIce(player.x,player.z)&&walkable(m,player.x+dx,player.z+dz)&&n<20){await player.step(player.x+dx,player.z+dz,7.5);n++}
 if(typeof TRAIL!=='undefined')TRAIL.length=0}
async function nutEntree(){const f=F();if(!f.nutQ)return say('',"Un souffle glacé sort de la grotte. Des stalactites de glace pendent à l'entrée. Sans raison d'y aller, tu préfères ne pas t'aventurer là-dedans.");
 await goMap(NUTG,7,11,'up')}
async function pierrotTalk(){const f=F(),N='Nuton Pierrot';
 if(f.nutQ===3)return say(N,"Tu reviens nous voir ? Laisse un bol de soupe devant ta porte, un soir. Tu verras.");
 if(f.nutQ===2&&S.bag.braisenut)return nutFin();
 if(f.nutQ===1)return say(N,"La braise est tout au fond de la grotte, sur la pierre du foyer. Attention à la glace : on glisse jusqu'à toucher un rocher. Et au gros Givrale…");
 await say(N,"Hé ! Ici ! Plus bas ! …Voilà. Je suis Pierrot, un Nuton. Oui, les Nutons existent. On répare les choses la nuit, en échange d'un bol de soupe.");
 await say(N,"Mais depuis que la Fondation a posé ses pièges dans la forêt, un Givrale affolé s'est réfugié dans notre grotte. Il a tout gelé. La braise du foyer est restée tout au fond.");
 await say(N,"Sans la braise, la grande lanterne du hameau est éteinte. Sans lanterne, pas de veillée, pas d'outils chauds, pas de réparations. Tout le monde reste cloîtré.");
 const c=await choose(N,"Tu veux bien aller chercher la braise ? Toi, tu es grand. Tu ne glisses pas dans les fissures.",['J\'y vais','Pas maintenant']);
 if(c!==0)return say(N,"D'accord… On va continuer à souffler sur nos doigts.");
 f.nutQ=1;sfx(660,.1);await say(N,"Merci, grand ! La grotte est juste au nord, au bout du chemin.");setObj()}
async function nutAutel(){const f=F(),m=NUTG,X=m.ox;if(f.nutQ!==1)return say('',f.nutQ>1?"La pierre du foyer. Elle est encore tiède.":"Une pierre plate. Une braise rougeoie dessus, sans bois ni charbon.");
 await qCine(async()=>{qShot([X+7,2.6,5.5],[X+7,.8,1]);await say('',"Sur la pierre du foyer, une braise rougeoie. Tu tends la main…",{auto:2000});
  sfx(180,1.2,'sine',.08);camShake(700,.05);flashScr('#cfeeff',500,.4);const gv=monModel('givrale');gv.g.position.set(X+7,.2,4);gv.g.scale.setScalar(.01);m.group.add(gv.g);m.givre=gv;
  await tween(900,q=>gv.g.scale.setScalar(.9*q*(MSCALE.givrale||1)));qSlowCam([X+8.5,1.6,6.6],[X+7,.9,3.6],.012);
  await say('',"Un Givrale surgit de la glace, le poil hérissé ! Il protège la braise… ou il a peur qu'on la lui prenne.",{auto:2800})});
 if(!alive().length){if(m.givre){m.group.remove(m.givre.g);disposeModel&&disposeModel(m.givre);m.givre=null}return say('',"Tes Lumons sont épuisés ! Le Givrale grogne. Reviens quand ils iront mieux.")}
 const w=mkMon('givrale',qLv(-4));S.dex.seen.givrale=1;const r=await battle({wild:w,music:'boss'});if(m.givre){m.group.remove(m.givre.g);disposeModel&&disposeModel(m.givre);m.givre=null}
 if(r==='lose')return;
 await say('',r==='caught'?"Le Givrale est capturé. Dans la Lumisphère, il se calme : il n'avait plus de forêt où aller.":"Le Givrale se calme, renifle la braise… et s'en va d'un pas tranquille vers la sortie. Il a compris que tu ne lui voulais pas de mal.");
 give('braisenut');f.nutQ=2;setObj();
 await qCine(async()=>{qShot([X+7,5.5,9],[X+7,0,5]);m.fonte=1;sfx(520,.6,'sine',.05);await tween(1600,q=>m.glace.forEach((b,i)=>{const k=Math.max(0,Math.min(1,q*1.6-(i%9)/14));b.scale.set(1-k*.6,1-k,1-k*.6)}));m.glace.forEach(b=>b.visible=false);m.fonte=0;
  await say('',"La braise réchauffe tout autour d'elle. La glace fond sous tes pieds : le chemin du retour est libre.",{auto:2600})})}
async function nutLanterne(){const f=F();if(f.nutQ===2&&S.bag.braisenut)return nutFin();return say('',f.nutQ===3?"La grande lanterne du hameau. Elle brille, chaude et orange. Les flocons fondent avant de la toucher.":"La grande lanterne du hameau des Nutons. Éteinte, couverte de givre.")}
async function nutFin(){const f=F(),N='Nuton Pierrot',m=NUTB,X=m.ox,Z=m.oz;if(cur!==m)return;
 await qCine(async()=>{qShot([X+8,2.4,Z+12.5],[X+5,1,Z+9]);const p=NPC.pierrot;if(p){await moveTo(p,[[6,9]]).catch(()=>{});p.face('left')}
  await say(N,"Tu l'as ! La braise ! Vite, dans la lanterne !",{auto:1800});delete S.bag.braisenut;f.nutQ=3;
  sfx(330,.3);sfx(440,.4);flashScr('#ffd890',600,.35);qSlowCam([X+6.5,1.8,Z+11],[X+5.3,1.4,Z+9],.012);await sleep(1400);
  for(let k=0;k<5;k++){sfx(880+k*110,.08,'triangle',.05);await sleep(160)}
  qSlowCam([X+5,4.2,Z+15],[X+5,.6,Z+9],.007);await sleep(1600);
  await say(N,"Regarde ! Les cheminées fument ! Tout le monde sort ! La veillée va pouvoir commencer !",{auto:2600});
  await say('Pépé Nuton',"Grand, tu as rendu sa lumière au hameau. Les Nutons n'oublient jamais. Tiens : c'est la forêt qui te le donne, pas nous.",{auto:3200})});
 give('eclat_plante');give('supersirop',3);S.money+=3000;toast('money','+3 000 €');unlock('nutons');setObj();saveGame();await banner('Quête terminée','La lanterne des Nutons',2400)}

/* ==================== branchements ==================== */
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildOutremeuse();buildParlement();buildNutons();qdLinks2()}catch(e){console.error('quartiers2',e)}return r}}
function qdLinks2(){
 try{const W_=typeof WMN!=='undefined'?WMN:[];const add=(k,L)=>{const n=W_.find(q=>q.k===k);if(n)L.forEach(x=>{if(!n.maps.includes(x))n.maps.push(x)})};
  add('li',['outre','thea','coul']);add('na',['parl1','parl2','parl3']);add('ba',['nutb','nutg']);
  if(typeof RESPAWN!=='undefined')Object.assign(RESPAWN,{outre:['lie'],thea:['lie'],coul:['lie'],parl1:['namu'],parl2:['namu'],parl3:['namu'],nutb:['bast'],nutg:['bast']})}catch(e){console.error(e)}
 // Liègenoir : la rue de l'est passe la Meuse vers Outremeuse
 if(LIE){for(let z=13;z<=15;z++)LIE.steps['31,'+z]=()=>goMap(OUTRE,1,8,'right');sg(LIE,29,12,"→ OUTREMEUSE · Marché de la Batte · Théâtre Tchantchès",false)}
 // Namuroc : la porte du Parlement s'ouvre
 if(NAMU){NAMU.doors['8,5']=()=>goMap(PARL1,6,7,'up');const t=freeTile(NAMU,[[6,20],[5,20],[7,20],[6,21],[5,21]]);if(t)npc(NAMU,'clerk',t[0],t[1],'left',grignardTalk)}
 if(CITA){const t=freeTile(CITA,[[3,5],[12,5],[4,8],[11,8],[3,3],[12,3]]);if(t)npc(CITA,'girl',t[0],t[1],'down',vanDammeTalk)}
 // Bastognac : le sentier de l'ouest entre dans le Bois des Nutons
 if(BAST){for(let z=14;z<=16;z++)BAST.steps['0,'+z]=()=>goMap(NUTB,22,8,'left');sg(BAST,1,13,"← BOIS DES NUTONS · Grotte",false)}}
{const j0=journal;journal=function(){const Q=j0(),f=F(),st=(done,txt,sub)=>({html:`<span class="grow">${done?'✅':'▫️'} <b>${txt}</b><br><small>${sub}</small></span>`}),add=[];
 if(f.tchQ)add.push(st(f.tchQ===5,'Tchantchès a disparu',['','Fouille les coulisses du Théâtre Tchantchès (Outremeuse).',"Des perles de sucre… Va voir Rosa, la marchande de gaufres du marché de la Batte.","Regarde sous la passerelle, au bord de la Meuse.","Rapporte Tchantchès à Jules, devant le théâtre.","Le spectacle a fait salle comble."][f.tchQ]));
 if(f.parlQ)add.push(st(f.parlQ===3,"La loi de l'Éclat",f.parlQ===3?'La loi est votée : la Poudre est interdite.':`Quorum : ${(f.pqL?1:0)+(f.pqV?1:0)+(f.pqG?1:0)}/3 députés (Lebrun à la bibliothèque, Van Damme à la Citadelle, Grignard près du Grognon). Puis la Présidente.`));
 if(f.nutQ)add.push(st(f.nutQ===3,'La lanterne des Nutons',f.nutQ===3?'La lanterne du hameau brille de nouveau.':f.nutQ===2?'Rapporte la braise à la lanterne du hameau (ou à Pierrot).':'Traverse la grotte gelée (nord du Bois des Nutons) et prends la braise du foyer.'));
 return Q.concat(add)}}
