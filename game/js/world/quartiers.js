/* ---- v3.5 : les villes s'agrandissent — trois quartiers, des bâtiments à étages, trois quêtes avec cinématiques ----
   • Charleroc → à l'est, le BOIS DU CAZIER : musée de la mine, descente en cage, galerie Sainte-Barbe (−30 m), mémorial.
     Quête « La lampe de Giuseppe » (Pépé Vito).
   • Anversaille → à l'ouest, le QUARTIER DU DIAMANT : la Tour du Diamant (hall, salle des marchés, coffre), toits.
     Quête « Le Cœur de l'Escaut » : enquête, indices, accusation, poursuite sur le toit.
   • Gandoux → le BEFFROI s'ouvre : quatre niveaux (gardien, archives, carillon, balcon).
     Quête « Le carillon fantôme » : retrouver la mélodie, la jouer sur les cloches, le Sonneur apparaît. */
let CAZIER=null,CAZMUS=null,CAZGAL=null,DIAM=null,TD1=null,TD2=null,TD3=null,BEF1=null,BEF2=null,BEF3=null,BEF4=null;
const qLv=(d=0)=>{const L=S.party.map(m=>m.lv).sort((a,b)=>b-a);return Math.max(8,Math.min(60,(L[0]||12)+d))};
async function qCine(fn){cineOn();try{await fn()}finally{cineOff()}}
function qShot(p,l,o){if(!CINE)cineOn();camShot(p,l,o)}
function qSlowCam(p,l,sm=.012){if(!CINE)cineOn();CINE.track=null;CINE.tp.set(...p);CINE.tl.set(...l);CINE.sm=sm}
Object.assign(ICON,{lampecaz:icoB('#2a2010','#ffd84a','🔦'),coeurescaut:icoB('#0a2a4a','#9ae6ff','◆'),partition:icoB('#3a2a1a','#f4e4b8','♪')});
Object.assign(ITEMS,{
 lampecaz:{n:'Lampe de Giuseppe',d:"Une vieille lampe de mineur en laiton, gravée « G. Rinaldi — 1956 ». Pépé Vito l'attend au Bois du Cazier.",price:0,quest:1},
 coeurescaut:{n:"Cœur de l'Escaut",d:"Un diamant bleu gros comme un œuf de Pigeolet. Il appartient à la Tour du Diamant d'Anversaille.",price:0,quest:1},
 partition:{n:'Partition du Sonneur',d:"« Pour que les morts dorment : SOL, MI, DO, MI, SOL. » Signé : Achille, sonneur du beffroi, 1888.",price:0,quest:1}});
Object.assign(ACH,{cazier:['Sainte-Barbe veille',"Rapporter la lampe de Giuseppe au mémorial du Bois du Cazier"],diamant:["Sherlock d'Anvers","Retrouver le Cœur de l'Escaut"],carillon:['Le Sonneur dort enfin','Jouer la bonne mélodie sur le carillon du beffroi de Gandoux']});

/* ==================== BOIS DU CAZIER (Charleroc) ==================== */
function buildCazier(){
 {const W=24,H=18,m=CAZIER=makeMap('cazier',W,H,7000,0,'charl'),g=m.group,T=grid(W,H);treesRim(T,W,H,(x,z)=>x===0&&z>=8&&z<=10);
  rect(T,0,8,15,10,'#');rect(T,2,6,10,7,'c');rect(T,12,2,20,7,'D');rect(T,4,11,9,15,'c');rect(T,15,8,22,10,'c');rect(T,16,11,21,15,'D');
  [[2,2],[21,2],[2,15],[11,15],[22,15],[13,13]].forEach(([x,z])=>T[z][x]='T');terrain(m,T);
  // le musée, en brique rouge
  const mu=bigBuilding(g,m,3,1,7,5,'#9a4a32','#3a3a42',6,'MUSÉE DE LA MINE','#2a2a30','#f6c80f');m.doors['6,5']=()=>goMap(CAZMUS,5,8,'up');
  for(let k=0;k<3;k++)box(g,.5,.9,.06,m.ox+4+k*2.5,1.5,m.oz+5.43,'#ffe9a8',{emi:'#c89a3a',ol:.02});
  // le chevalement : quatre pieds d'acier, deux molettes qui tournent
  {const cx=m.ox+16,cz=m.oz+4,cg=new THREE.Group();cg.position.set(cx,0,cz);g.add(cg);
   for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const leg=box(cg,.22,6.4,.22,a*1.1,3.1,b*1.1,'#3a3a42',{ol:.02});leg.rotation.z=-a*.07;leg.rotation.x=b*.07}
   for(let y=1;y<6;y+=1.2){box(cg,2.4-y*.12,.12,.12,0,y,1.05-y*.05,'#4a4a52',{ol:false});box(cg,2.4-y*.12,.12,.12,0,y,-1.05+y*.05,'#4a4a52',{ol:false})}
   box(cg,1.6,.3,1.2,0,6.3,0,'#2a2a30',{ol:.02});const wh=[];for(const dz of[-.4,.4]){const w=add(cg,new THREE.TorusGeometry(.75,.08,6,18),'#8a2a1a',0,6.9,dz,{ol:.02});wh.push(w);
    for(let s=0;s<4;s++){const sp=box(cg,.06,1.4,.06,0,6.9,dz,'#8a2a1a',{ol:false});sp.rotation.z=s*PI/4;w.add?0:0;wh.push(sp)}}
   m.anim.push(t=>wh.forEach(w=>w.rotation.z=t*.9));const cab=box(cg,.04,5.6,.04,.6,3.9,0,'#1a1a1a',{ol:false});solidRect(m,15,3,3,3)}
  sg(m,18,7,"LE CHEVALEMENT. Ses molettes remontaient la cage des mineurs. Il ne tourne plus que pour les visiteurs… et pour les Pigeolet qui nichent tout là-haut.");
  // le mémorial
  {const X=m.ox+6.5,Z=m.oz+13;box(g,2.6,.3,1.4,X,.15,Z,'#8a8580',{ol:.02});const st=box(g,1.8,2,.5,X,1.3,Z-.2,'#5a5650',{ol:.03,tex:'plaster'});
   plane(g,1.5,.9,X,1.55,Z+.06,labelTex('8 AOÛT 1956 · 262','#2a2826','#f4e4b8',512,256,64));const bell=new THREE.Group();bell.position.set(X+1.6,0,Z-.2);g.add(bell);
   box(bell,.1,2.2,.1,-.4,1.1,0,'#2a2a30');box(bell,.1,2.2,.1,.4,1.1,0,'#2a2a30');box(bell,1,.1,.1,0,2.2,0,'#2a2a30');m.bell=tp(bell,CONE,'#b8862a',0,1.85,0,.28,.4,.28,{th:.02});
   m.lampSpot=tp(g,CYL,'#d8a020',X,.42,Z+.45,.08,.14,.08,{emi:'#ffb030'});m.anim.push(()=>{m.lampSpot.visible=F().cazQ===3});
   solidRect(m,5,13,3,1);setSolid(m,8,13);m.signs['5,13']=m.signs['6,13']=m.signs['7,13']=m.signs['8,13']=cazMemorial}
  // la maison du mineur, le terril, des lampes
  house(g,m,17,11,4,3,'#8a4a32','#33363f',18);m.doors['18,13']=async()=>say('',"Une maison de mineur, toute en briques. Sur la porte : « Ici vivait la famille Rinaldi. 1952 — 1989 ». C'est fermé.");
  terril(g,m,20,4,2.2,3.6);solidRect(m,19,3,3,3);
  for(const[x,z]of[[3,10],[10,10],[14,7],[14,11]])lamp(g,m,x,z);
  sg(m,1,7,"BOIS DU CAZIER — Site minier classé au patrimoine mondial. Musée, mémorial, galerie des visiteurs. Entrée libre pour les dresseurs.",true);
  NPC.vito=npc(m,'miner',9,8,'down',vitoTalk);
  npc(m,'kid',12,11,'left',async()=>say('Petit Enzo',"Mon arrière-grand-père, il descendait là-dessous ! Il disait que les Terrillon venaient lui tenir chaud pendant la pause. Moi je le crois."));
  npc(m,'granny',4,12,'right',async()=>say('Mamie Giulia',"Chaque 8 août, on sonne la cloche du mémorial. Une fois pour chacun. Ça prend du temps, 262 fois… mais on a le temps, nous."));
  m.steps['0,8']=m.steps['0,9']=m.steps['0,10']=()=>goMap(CHARL,28,12,'left')}
 // ---- le musée ----
 {const X=7100,m=CAZMUS=room('cazmus',11,10,X,'W','#6a3a2a',()=>goMap(CAZIER,6,6,'down'));m.song='charl';
  for(let k=0;k<6;k++){tp(m.group,CYL,'#d8a020',X+1.5+k*.5,1.6,.55,.06,.12,.06,{emi:'#8a6010'})}
  box(m.group,3.4,.1,.2,X+2.75,1.45,.5,'#4a3020');sg(m,2,1,"Les lampes des mineurs. Chacun avait un jeton avec un numéro : on le décrochait en descendant, on le raccrochait en remontant. Le 8 août 1956, 262 jetons sont restés au tableau.",false);
  box(m.group,1.4,.7,.9,X+2,.55,m.oz+5,'#5a4a3a',{ol:.03});box(m.group,1.2,.4,.7,X+2,1.05,m.oz+5,'#1a1a1a');setSolid(m,2,5);
  m.signs['2,5']="Une berline de charbon. Pleine, elle pèse une tonne. Les chevaux qui la tiraient vivaient au fond et ne voyaient le jour qu'aux vacances.";
  plane(m.group,2.4,1.4,X+5,1.5,.47,labelTex('MARCINELLE · 1956','#2a2826','#f4e4b8',512,300,56));sg(m,5,1,"Des photos en noir et blanc : des mineurs italiens, polonais, belges, grecs, marocains, turcs… Douze nationalités au fond, une seule couleur en remontant : noire de charbon.",false);
  // la cage
  {const cg=new THREE.Group();cg.position.set(X+8,0,1.1);m.group.add(cg);m.cage=cg;box(cg,1.6,.12,1.4,0,.06,0,'#2a2a30');box(cg,1.6,.12,1.4,0,2.3,0,'#2a2a30');
   for(const a of[-.75,.75])for(const b of[-.65,.65])box(cg,.08,2.3,.08,a,1.15,b,'#3a3a42',{ol:false});for(let k=-3;k<=3;k++)box(cg,.03,2.2,.03,k*.22,1.15,.66,'#5a5a62',{ol:false});
   box(m.group,2,3,.3,X+8,1.5,.2,'#1a1a1e');plane(m.group,1.6,.35,X+8,2.7,1.9,labelTex('CAGE N°2','#1a1a1e','#ffd84a',256,64,40));setSolid(m,8,1);setSolid(m,7,1);setSolid(m,9,1);m.doors['8,1']=cazCage}
  const gd=npc(m,'clerk',4,3,'down',async()=>{const f=F();if(f.cazQ===1)return say('Guide Nadia',"Tu cherches la lampe de Giuseppe ? La galerie des visiteurs, c'est par la cage, au fond. Fais attention : les Lumons du fond ne sont pas des visiteurs, eux.");
   return say('Guide Nadia',"Bienvenue au Bois du Cazier ! La visite de la galerie est fermée depuis qu'un éboulement a bouché le vieux passage. Il paraît que des Lumons y ont fait leur nid.")})}
 // ---- la galerie Sainte-Barbe (−30 m) ----
 {const X=7200,W=15,H=13,m=CAZGAL=room('cazgal',W,H,X,'D','#2a2420',()=>cazMonte(),T=>{
   for(let z=1;z<H-1;z++){T[z][1]='r';T[z][W-2]='r'}rect(T,3,3,5,9,'r');rect(T,9,3,11,9,'r');rect(T,6,6,8,6,'r');T[6][7]='D';T[2][3]='r';T[2][11]='r'});m.song='keto';
  for(let z=1;z<H-1;z+=2){for(const x of[1.5,W-2.5])box(m.group,.18,2.4,.18,X+x,1.2,z,'#6a4a2a',{ol:.02});box(m.group,W-3,.2,.2,X+(W-1)/2,2.4,z,'#6a4a2a',{ol:false})}
  for(let z=1;z<H-1;z++)for(const dx of[-.3,.3])box(m.group,.06,.04,1,X+7+dx,.04,z,'#5a5a62',{cast:false,ol:false});
  for(const[x,z]of[[2,11],[12,11],[7,4],[2,2],[12,2]]){tp(m.group,CYL,'#d8a020',X+x,1.9,z,.07,.12,.07,{emi:'#ffb030'});glowAt(m.group,X+x,1.85,z,'#ffb060',1.6)}
  m.grassRate=.09;m.wildTile=(x,z)=>z<=9;m.wildAt=()=>{const L=qLv(-4);return[['terrillon',L,L+2,14],['cokelin',L,L+2,10],['ratoir',L,L+1,8],['scorion',L+1,L+3,6],['terrilou',L+2,L+3,3]]};
  // la niche de la lampe, tout au fond
  {const nx=X+7,nz=1;box(m.group,1,1.2,.5,nx,.6,nz-.2,'#1a1612');m.lamp=tp(m.group,CYL,'#d8a020',nx,.5,nz,.08,.14,.08,{emi:'#ffb030'});glowAt(m.group,nx,.9,nz,'#ffc860',1.2);m.anim.push(()=>{m.lamp.visible=!(F().cazQ>=2)});
   setSolid(m,7,1);m.signs['7,1']=cazNiche}
  sg(m,13,10,"GALERIE SAINTE-BARBE — VISITE INTERDITE APRÈS L'ÉBOULEMENT. Sainte Barbe, patronne des mineurs, priez pour nous.",false);
  const k=npc(m,'keto',12,6,'down',async()=>F().cazKeto?say('Kétosaure Dario',"Le cuivre des vieux câbles, ça se revend bien… Ouais, ouais, je sais. C'est un mémorial. J'remonte."):trainerSpot(m.trainers[0],1));
  m.trainers.push({c:k,range:3,flag:'cazKeto',name:'Kétosaure Dario, pilleur de cuivre',key:'keto',smart:.5,mons:()=>[mkMon('cokelin',qLv(-3)),mkMon('sambrax',qLv(-2))],
   intro:"Hé ! Personne descend ici ! Le cuivre, c'est pour Snow… euh, pour moi. En garde !",win:"Pfff. Prends ta lampe et laisse-moi mes câbles.",reward:['supersirop',2]})}}
async function vitoTalk(){const f=F(),V='Pépé Vito';
 if(f.cazQ===3)return say(V,"La lampe de Giuseppe brille au mémorial. Chaque fois que je passe, je lui dis bonjour. Grazie, ragazzo.");
 if(f.cazQ===2&&S.bag.lampecaz)return cazFin();
 if(f.cazQ===1)return say(V,"La lampe de mon frère est au fond de la galerie Sainte-Barbe, dans la niche de la Sainte. Prends la cage, au musée. Et fais attention à toi.");
 await say(V,"Tu vois ce chevalement ? Je suis arrivé des Abruzzes en 1953, avec mon grand frère Giuseppe. On avait dix-neuf et vingt-deux ans. On descendait ensemble.");
 await say(V,"Le 8 août 1956, il y a eu le feu au fond. Giuseppe n'est pas remonté. 262 hommes ne sont pas remontés. Moi, j'étais de l'équipe de l'après-midi.");
 await say(V,"Sa lampe est restée là-dessous, dans la niche de sainte Barbe, au fond de la vieille galerie. Depuis l'éboulement, plus personne n'y descend. J'ai quatre-vingt-dix ans, mes jambes ne veulent plus.");
 const c=await choose(V,"Tu voudrais bien me la ramener ? Je voudrais la poser au mémorial, avant de partir moi aussi.",['Je descends la chercher','Pas maintenant']);
 if(c!==0)return say(V,"Je comprends. Le charbon, ça fait peur. Reviens quand tu veux, je bouge pas d'ici.");
 f.cazQ=1;sfx(660,.1);await say(V,"Grazie. Va au musée, demande la cage à Nadia. Et si tu croises un Terrillon au fond… dis-lui bonjour de la part des Rinaldi.");setObj()}
async function cazCage(){const f=F();if(f.cazQ!==1&&f.cazQ!==2)return say('Guide Nadia',"La cage est fermée au public depuis l'éboulement, désolée ! Sauf demande spéciale d'un ancien…");
 if(!alive().length)return say('Guide Nadia',"Tes Lumons sont épuisés. Va les soigner avant de descendre !");
 const m=CAZMUS,cg=m.cage;await qCine(async()=>{const P=cg.position;qShot([P.x-3.2,2.2,P.z+3.6],[P.x,1.1,P.z]);
  await say('Guide Nadia',"Monte, je t'ouvre. Accroche-toi à la barre : ça secoue. On descend à trente mètres, la galerie des visiteurs.",{auto:2400});
  const p0=player.g.position.clone();await tween(500,k=>{player.g.position.x=p0.x+(P.x-p0.x)*k;player.g.position.z=p0.z+(P.z-p0.z)*k});
  sfx(1200,.08,'square',.05);sfx(800,.1,'square',.05);sfx(70,2.2,'sawtooth',.14);camShake(1800,.06);
  await tween(1900,k=>{const y=-k*k*3.4;cg.position.y=y;player.g.position.y=y});await fadeOut();cg.position.y=0;player.g.position.y=0});
 await goMap(CAZGAL,7,11,'up');
 await qCine(async()=>{const X=CAZGAL.ox;qShot([X+7,2.6,9.6],[X+7,.8,4],{silent:true});qSlowCam([X+7,1.6,8.4],[X+7,.9,2]);
  sfx(1600,.05,'square',.04);await banner('Galerie Sainte-Barbe','−30 mètres · le fond de la mine',2400)})}
async function cazMonte(){await qCine(async()=>{const P=player.g.position;qShot([P.x+2.4,1.8,P.z-3],[P.x,1,P.z]);sfx(70,1.6,'sawtooth',.12);camShake(1200,.05);await tween(1400,k=>{player.g.position.y=k*k*2.6});await fadeOut();player.g.position.y=0});
 await goMap(CAZMUS,8,2,'down')}
async function cazNiche(){const f=F();if(f.cazQ>=2||S.bag.lampecaz)return say('',"La niche de sainte Barbe. Une petite statue de plâtre, et la trace d'une lampe dans la poussière.");
 if(f.cazQ!==1)return say('',"Une niche creusée dans la roche, avec une petite statue de sainte Barbe. Une vieille lampe de mineur est posée à ses pieds.");
 await qCine(async()=>{const X=CAZGAL.ox;qShot([X+8.6,1.3,3],[X+7,.6,1],{silent:true});qSlowCam([X+7.6,.9,2.1],[X+7,.55,1],.008);
  await say('',"Sous la poussière, une lampe en laiton. Gravé sur le côté : « G. Rinaldi — 1956 ».");sfx(523,.3,'triangle',.08);sfx(784,.5,'triangle',.08);
  flashScr('#ffd890',400,.35);await sleep(400)});
 f.cazQ=2;give('lampecaz');setObj();await say('',"La lampe de Giuseppe. Elle est froide, mais on dirait qu'elle veut rallumer. Ramène-la à Pépé Vito, au mémorial.")}
async function cazMemorial(){const f=F();if(f.cazQ===2&&S.bag.lampecaz)return cazFin();
 if(f.cazQ===3)return say('',"« 8 août 1956 · 262 ». À côté de la cloche, la lampe de Giuseppe Rinaldi brille doucement. Quelqu'un a déposé des fleurs.");
 await say('',"Une stèle de pierre : « Le 8 août 1956, 262 mineurs ne sont pas remontés du Bois du Cazier. Ils venaient de douze pays. » À côté, une cloche.");
 sfx(392,1.2,'triangle',.07)}
async function cazFin(){const f=F(),V='Pépé Vito',m=CAZIER;if(cur!==m)return;
 await qCine(async()=>{const X=m.ox+6.5,Z=m.oz+13;const v=NPC.vito;qShot([X+3.4,1.6,Z+4.4],[X,1.2,Z]);
  if(v){await moveTo(v,[[9,12]]).catch(()=>{});v.face('left')}
  await say(V,"Tu l'as trouvée… La lampe de Giuseppe. Elle a gardé son odeur. Le charbon, la sueur, le café du matin.");
  qSlowCam([X+.6,1.1,Z+2.4],[X,.8,Z+.4],.01);await sleep(900);
  F().cazQ=3;delete S.bag.lampecaz;flashScr('#ffd890',500,.3);
  for(let k=0;k<3;k++){sfx(392,1.4,'triangle',.09);sfx(196,1.6,'sine',.06);const b=m.bell;if(b){await tween(380,q=>b.rotation.z=Math.sin(q*PI*2)*.35)}await sleep(500)}
  qSlowCam([X+.4,3.4,Z+6],[X,1.2,Z],.006);
  await say(V,"Ciao, Giuseppe. Tu es remonté, finalement. Il t'a fallu soixante-dix ans, testone.");await sleep(600);
  await say(V,"Merci, ragazzo. Je n'ai pas grand-chose… Prends ça. Et l'argent de mon dernier mois de paie : je l'avais gardé pour une grande occasion.")});
 f.cazQ=3;give('superlumi',3);give('eclat_roche');S.money+=3000;toast('money','+3 000 €');unlock('cazier');setObj();saveGame();
 await banner('Quête terminée','La lampe de Giuseppe',2400)}

/* ==================== QUARTIER DU DIAMANT (Anversaille) ==================== */
const DQ={suspects:['Sven, le gardien','Ingrid, la courtière','Tom, le laveur de vitres','Bling, le Pigeolet de Tom']};
function buildDiamant(){
 {const W=22,H=16,m=DIAM=makeMap('diam',W,H,7300,0,'town'),g=m.group,T=grid(W,H);treesRim(T,W,H,(x,z)=>x===W-1&&z>=7&&z<=9);
  rect(T,1,7,20,9,'c');rect(T,4,6,16,6,'c');rect(T,13,10,18,13,'c');rect(T,2,10,6,13,'#');[[2,2],[19,2],[1,14],[20,14],[9,14]].forEach(([x,z])=>T[z][x]='T');terrain(m,T);
  // la tour : un hall et un fût de verre qui monte, monte
  const tw=bigBuilding(g,m,6,1,9,5,'#1a2a44','#9ac8e8',10,'TOUR DU DIAMANT','#0a1a2a','#bfefff');m.doors['10,5']=()=>goMap(TD1,5,8,'up');
  {const cx=m.ox+10,cz=m.oz+3;for(let k=0;k<5;k++){const w=4.2-k*.5,y=3+k*1.7;box(g,w,1.7,2.6-k*.2,cx,y,cz-.3,k%2?'#2a4a6a':'#1e3a5a',{ol:.03});
    for(let j=0;j<3;j++)box(g,w*.8,.16,.04,cx,y-.5+j*.5,cz-.3+(2.6-k*.2)/2+.02,'#bfefff',{emi:'#4aa8d8',ol:false,cast:false})}
   const top=tp(g,DOD,'#bfefff',cx,12.3,cz-.3,.7,.9,.7,{emi:'#3aa0d8'});m.anim.push(t=>{top.rotation.y=t*.8});m.roof=[cx,11.6,cz-.3]}
  for(const[x0,lab,c]of[[1,'ROSY DIAMONDS','#d84a8a'],[16,'GEMS & CO','#3a8ae8']]){house(g,m,x0,11,4,3,'#e8e0d0',c,x0+1);plane(g,2.6,.5,m.ox+x0+1.5,1.9,m.oz+13.5,labelTex(lab,'#1a1a1e','#ffffff',512,96,48))}
  m.doors['2,13']=async()=>say('Bijoutière Rosy',"Des diamants roses, ma chérie ! Non, pas pour les dresseurs. Les Lumons les avalent. Ne demande pas comment je le sais.");
  m.doors['17,13']=async()=>say('',"« FERMÉ POUR INVENTAIRE — DEPUIS LE VOL DU CŒUR DE L'ESCAUT ». Il y a un policier qui dort sur une chaise, derrière la vitre.");
  // la sculpture du diamant
  {const X=m.ox+15.5,Z=m.oz+8;box(g,1.2,.8,1.2,X,.4,Z-2.6,'#e8e4dc',{ol:.03});const d=tp(g,DOD,'#9ae6ff',X,1.5,Z-2.6,.5,.65,.5,{emi:'#2a88c8'});m.anim.push(t=>{d.rotation.y=t;d.position.y=1.5+Math.sin(t*2)*.08});setSolid(m,15,5);
   m.signs['15,5']="« À la gloire du diamant anversois. Quatre diamants bruts sur cinq dans le monde passent par Anversaille. » Le cinquième, on sait pas où il va."}
  for(const[x,z]of[[3,6],[17,6],[8,10],[12,10]])lamp(g,m,x,z);
  sg(m,19,10,"QUARTIER DU DIAMANT — La Tour, la Bourse, les tailleurs. Merci de ne pas lâcher vos Lumons Vol près des vitrines.",true);
  NPC.moshe=npc(m,'nils',12,8,'down',diamMoshe);
  NPC.tom=npc(m,'boy',5,9,'right',diamTom);
  npc(m,'girl',17,9,'left',async()=>say('Touriste Aiko',"J'ai fait 9 000 kilomètres pour voir le Cœur de l'Escaut. Volé hier soir. C'est ma chance, ça."));
  m.steps['21,7']=m.steps['21,8']=m.steps['21,9']=()=>goMap(ANV,1,14,'right')}
 // ---- Tour : le hall ----
 {const X=7400,m=TD1=room('td1',11,10,X,'S','#2a3a5a',()=>goMap(DIAM,10,6,'down'));
  box(m.group,4,.9,.8,X+5,.45,m.oz+3,'#0a1a2a',{ol:.03});box(m.group,4.1,.06,.9,X+5,.93,m.oz+3,'#bfefff',{emi:'#3a88b8'});solidRect(m,3,3,5,1);
  plane(m.group,3,.6,X+5,2.2,.47,labelTex('TOUR DU DIAMANT · ACCUEIL','#0a1a2a','#bfefff',768,128,48));
  stairsUp(m,9,1,()=>goMap(TD2,9,2,'down'),'↑ 1er : Salle des marchés');
  NPC.sven=npc(m,'agent',5,2,'down',diamSven);for(let x=3;x<=7;x++)m.signs[x+',3']=diamSven;
  sg(m,1,6,"Plan de la tour : rez-de-chaussée accueil · 1er étage salle des marchés · 2e étage coffre (ACCÈS RESTREINT) · toit : nids de Pigeolet, ne pas nourrir.",false)}
 // ---- Tour : la salle des marchés ----
 {const X=7500,m=TD2=room('td2',11,10,X,'W','#1e2e44',()=>goMap(TD1,9,2,'down'));
  m.steps[(5)+','+(9)]=()=>goMap(TD1,9,2,'down');
  for(const[x,z]of[[2,3],[5,3],[8,3],[2,6],[8,6]]){box(m.group,1.4,.75,.8,X+x,.38,z,'#3a2a1a',{ol:.03});box(m.group,.8,.5,.06,X+x,1.05,z-.2,'#0a0a10',{ol:false});
   box(m.group,.7,.4,.02,X+x,1.05,z-.16,'#1aff8a',{emi:'#0a8a4a',ol:false,cast:false});setSolid(m,x,z)}
  plane(m.group,4,.6,X+5,2.2,.47,labelTex('DIAM ▲ 3.2 %  ÉCLAT ▼ 1.4 %  FRITE ▲ 0.8 %','#0a0a10','#1aff8a',1024,128,48));
  stairsUp(m,9,1,()=>goMap(TD3,2,8,'right'),'↑ 2e : Coffre');stairsUp(m,1,1,()=>goMap(TD1,9,2,'down'),'↓ Accueil');
  NPC.ingrid=npc(m,'ingrid',5,5,'down',diamIngrid);
  npc(m,'clerk',8,8,'left',async()=>say('Trader Joost',"Achète ! Vends ! …Pardon, réflexe. Depuis le vol, le cours de l'Éclat s'effondre. Les clients ont peur."))}
 // ---- Tour : le coffre ----
 {const X=7600,m=TD3=room('td3',11,10,X,'K','#101a2a',()=>goMap(TD2,9,2,'down'));
  {const cx=X+5,cz=3;box(m.group,1.4,1,1.4,cx,.5,cz,'#1a1a22',{ol:.03});const glass=box(m.group,1.2,1,1.2,cx,1.5,cz,'#bfefff',{ol:.02});glass.material.transparent=true;glass.material.opacity=.25;
   box(m.group,.9,.08,.9,cx,1.04,cz,'#6a0a1a');solidRect(m,4,2,3,3);m.signs['5,4']=diamVitrine;m.signs['4,3']=m.signs['6,3']=diamVitrine}
  {const wx=X+9.4;box(m.group,.1,1.4,1.4,wx,1.5,2,'#bfefff',{emi:'#4a88b8'});m.win=box(m.group,.06,1.4,.7,wx-.3,1.5,1.6,'#9ac8e8',{ol:.02});m.win.rotation.y=.9;setSolid(m,9,2);m.signs['9,2']=diamFenetre}
  sg(m,1,1,"COFFRE — CŒUR DE L'ESCAUT. 184 carats. Découvert en 1902 dans la vase de l'Escaut par un pêcheur de moules. Assuré, évidemment… mais pas contre les Lumons.",false);
  stairsUp(m,1,8,()=>goMap(TD2,9,2,'down'),'↓ 1er étage');setSolid(m,2,7);m.signs['2,7']=diamPlume;tp(m.group,CONE,'#9a9aa8',X+2,.08,7,.06,.3,.06,{r:[PI/2,0,.6]})}}
function stairsUp(m,x,z,fn,lab){const X=m.ox,g=m.group;for(let k=0;k<4;k++)box(g,.9,.12+k*.18,.25,X+x,.06+k*.09,z+.35-k*.22,'#5a5a62',{ol:.02});setSolid(m,x,z);m.doors[x+','+z]=async()=>{sfx(600,.05,'square',.04);sfx(700,.05,'square',.04);await fn()};
 if(lab)plane(g,1.4,.3,X+x,2.1,Math.max(.47,z-.4),labelTex(lab,'#1a1a1e','#ffe9a8',512,96,40))}
function diamClues(){const f=F();return(f.dqPlume?1:0)+(f.dqFen?1:0)+(f.dqSven?1:0)+(f.dqTom?1:0)}
async function diamMoshe(){const f=F(),N='Diamantaire Moshe';
 if(f.diamQ===4)return say(N,"Le Cœur de l'Escaut est revenu dans son coffre. Et Bling a maintenant sa propre vitrine… de capsules de bière. Tout le monde est content.");
 if(f.diamQ===3&&S.bag.coeurescaut)return diamFin();
 if(f.diamQ===3)return say(N,"Bling a filé sur le toit de la tour avec mon diamant ! Monte au coffre, la fenêtre donne sur le toit.");
 if(!f.diamQ){await say(N,"Tu es le dresseur qui a mis Snow en fuite au port ? Alors écoute. Cette nuit, on a volé le Cœur de l'Escaut. 184 carats. Dans un coffre fermé. Au deuxième étage.");
  await say(N,"La police dit « pas de traces d'effraction » et retourne manger des frites. Toi, tu as l'air malin. Interroge le monde, regarde le coffre, et reviens me dire qui a fait le coup.");
  f.diamQ=1;setObj();return}
 const n=diamClues();if(n<2)return say(N,`Tu as ${n} indice${n>1?'s':''}. C'est maigre. Parle au gardien, à la courtière, au laveur de vitres… et regarde bien le coffre.`);
 const c=await choose(N,`${n} indices. Alors, d'après toi, qui a volé le Cœur de l'Escaut ?`,DQ.suspects.concat(['Je cherche encore']));if(c===4||c<0)return;
 if(c!==3){f.dqFaux=(f.dqFaux||0)+1;return say(N,["Sven ? Il dormait, c'est vrai… mais il dort tous les soirs. Ça prouve rien. Cherche encore.","Ingrid ? Elle a des dettes, mais elle était à un dîner, quarante témoins. Cherche encore.","Tom ? Il était chez lui, sa femme confirme. Mais… son Pigeolet, lui, où était-il ?"][c])}
 f.diamQ=3;setObj();await diamReveal()}
async function diamReveal(){const N='Diamantaire Moshe',m=DIAM;await qCine(async()=>{const[rx,ry,rz]=m.roof;qShot([rx+6,2,rz+9],[rx,4,rz]);
  await say(N,"Un Pigeolet ? Un PIGEOLET ? Une plume grise dans le coffre, une fenêtre entrouverte, des battements d'ailes…",{auto:2600});
  qSlowCam([rx+3.2,ry+1.6,rz+4.4],[rx,ry+.4,rz],.012);await sleep(1600);
  const nest=new THREE.Group();nest.position.set(rx,ry,rz+.6);m.group.add(nest);tp(nest,TOR,'#8a6a3a',0,0,0,.45,.45,.25,{r:[PI/2,0,0]});const gem=tp(nest,DOD,'#9ae6ff',0,.2,0,.16,.2,.16,{emi:'#3aa0d8'});
  for(let k=0;k<5;k++)tp(nest,CYL,['#d8232a','#f6c80f','#c0c0c8','#3a8ae8','#2fbf5a'][k],Math.cos(k)*.3,.12,Math.sin(k)*.3,.07,.02,.07);m.nest=nest;
  const p=monModel('pigeolet');p.g.position.set(rx+.5,ry+.1,rz+.6);p.g.scale.setScalar(.7);m.group.add(p.g);m.bling=p;
  for(let k=0;k<3;k++){sfx(2400,.04,'square',.03);gem.rotation.y+=.6;await sleep(260)}flashScr('#bfefff',300,.3);
  await say('Tom',"BLING ?! C'est toi qui… Oh non. Il ramène tout ce qui brille. Les capsules, les cuillères, les clés de ma femme… et maintenant un diamant de 184 carats.",{auto:3200});
  qShot([rx+1.2,ry+.9,rz+2.2],[rx+.4,ry+.3,rz+.6],{silent:true});await say('Bling',"Rrrrou ? ROUUU !",{auto:1600})});
 await say(N,"Monte au coffre, la fenêtre donne sur le toit. Et récupère mon diamant, même si ce Pigeolet doit y laisser des plumes !")}
async function diamFenetre(){const f=F();if(!f.diamQ)return say('',"Une fenêtre. Au loin, le port et la grue.");
 if(f.diamQ<3){if(!f.dqFen){f.dqFen=1;sfx(880,.1);await say('',"La fenêtre ferme mal. Sur le rebord : des traces de pattes à trois doigts… et rien de plus gros qu'un pigeon ne passerait par là. INDICE !")}else await say('',"Des traces de pattes à trois doigts sur le rebord.");return}
 if(f.diamQ===3&&!S.bag.coeurescaut){if(!alive().length)return say('',"Tes Lumons sont épuisés. Va les soigner avant de grimper sur le toit !");
  await say('',"Tu enjambes la fenêtre. Le vent du port te gifle. Là-haut, sur la corniche, Bling te regarde, le diamant dans le bec.");
  await say('Laveur de vitres Tom',"Je suis monté aussi ! Bling n'écoute plus rien quand il a un truc brillant. Il faut le battre, sinon il lâchera jamais. Désolé !");
  const L=qLv(-3),w=mkMon('pigeolet',L);const r=await battle({trainer:{name:'Tom et Bling, le Pigeolet voleur',key:'boy',smart:.6,prize:0,mons:[w,mkMon('colomboss',L+1)]},music:'boss'});
  if(r==='win'){give('coeurescaut');if(DIAM.nest)DIAM.nest.visible=false;if(DIAM.bling)DIAM.bling.g.visible=false;await say('',"Bling lâche le diamant et file rejoindre son nid vide en boudant. Le Cœur de l'Escaut est à toi… enfin, à Moshe.")}
  else await say('',"Bling t'a eu. Il roucoule de fierté. Va te soigner et réessaie.");return}
 return say('',"La fenêtre donne sur le toit. Bling n'y est plus.")}
async function diamVitrine(){const f=F();if(!f.diamQ)return say('',"Une vitrine vide, posée sur un coussin de velours rouge. Une petite plaque : « Cœur de l'Escaut ».");
 return say('',"La vitrine n'est pas forcée. Le couvercle est soulevé, juste un peu. Pas assez pour une main… assez pour un bec ?")}
async function diamPlume(){const f=F();if(!f.diamQ)return say('',"Une plume grise par terre.");if(f.dqPlume)return say('',"Une plume grise. Pas une plume d'oreiller.");
 f.dqPlume=1;sfx(880,.1);await say('',"Une plume grise et bleue, coincée sous la vitrine. Ce n'est pas une plume de coussin : c'est une plume de Lumon Vol. INDICE !")}
async function diamSven(){const f=F(),N='Gardien Sven';if(!f.diamQ)return say(N,"Accueil de la Tour du Diamant. Rendez-vous ? Non ? Alors circulez.");
 if(!f.dqSven){f.dqSven=1;sfx(880,.1);await say(N,"Oui, je dormais. Un peu. Mais j'ai entendu un bruit vers minuit, là-haut. Comme… des battements d'ailes. J'ai cru que je rêvais de ma colombe.");return say('',"INDICE : des battements d'ailes vers minuit.")}
 return say(N,"Des battements d'ailes, je te dis. Et j'avais pas bu. Presque pas.")}
async function diamIngrid(){const f=F(),N='Courtière Ingrid';if(!f.diamQ)return say(N,"Je n'ai pas le temps, le cours de l'Éclat bouge.");
 return say(N,"Moi, voler le Cœur ? J'étais au dîner du Port, quarante témoins et un homard. Demande plutôt au laveur de vitres : il passe sa vie collé aux fenêtres.")}
async function diamTom(){const f=F(),N='Laveur de vitres Tom';if(f.diamQ===4)return say(N,"Bling a sa vitrine de capsules, maintenant. Il roucoule devant toute la journée. Merci de ne pas avoir porté plainte !");
 if(!f.diamQ)return say(N,"Laver les vitres de la Tour du Diamant, c'est quarante étages de vertige. Heureusement, mon Pigeolet Bling me tient compagnie… quand il ne s'envole pas.");
 if(!f.dqTom){f.dqTom=1;sfx(880,.1);await say(N,"Hier soir ? J'ai laissé la fenêtre du deuxième entrouverte pour aérer, c'est vrai. Et Bling a passé la nuit dehors. Il rentre toujours avec un cadeau : une capsule, une clé…");return say('',"INDICE : Bling, le Pigeolet de Tom, adore ce qui brille.")}
 return say(N,"Bling ? Il est encore dehors. Il revient toujours, avec un truc brillant dans le bec.")}
async function diamFin(){const f=F(),N='Diamantaire Moshe';delete S.bag.coeurescaut;
 await qCine(async()=>{const v=NPC.moshe;if(v){const P=v.g.position;qShot([P.x+2.2,1.5,P.z+2.6],[P.x,1.1,P.z])}
  await say(N,"Le Cœur de l'Escaut ! 184 carats, pas une rayure. Tu sais quoi ? Tu as un œil de diamantaire. Ça ne s'apprend pas.");flashScr('#bfefff',400,.3);
  await say(N,"Voilà ta récompense. Et pour Tom… je vais offrir une vitrine à son Pigeolet. Remplie de capsules. Comme ça, il ne volera plus que des capsules.")});
 f.diamQ=4;give('megalumi',2);give('eclat_eau');S.money+=5000;toast('money','+5 000 €');unlock('diamant');setObj();saveGame();await banner('Quête terminée',"Le Cœur de l'Escaut",2400)}

/* ==================== BEFFROI DE GANDOUX ==================== */
const BELLS=[['DO',523],['RÉ',587],['MI',659],['FA',698],['SOL',784]],MELO=[4,2,0,2,4];
function buildBeffroi(){
 const ring=(m,x,z,fn,lab)=>stairsUp(m,x,z,fn,lab);
 {const X=7700,m=BEF1=room('bef1',9,8,X,'W','#7a4a32',()=>goMap(GAND,27,10,'down'));
  ring(m,7,1,()=>goMap(BEF2,7,2,'down'),'↑ Archives');
  NPC.ward=npc(m,'fisher',4,3,'down',befWard);
  sg(m,1,1,"LE BEFFROI DE GANDOUX. 91 mètres. 366 marches. 54 cloches. Un dragon doré au sommet, qui garde la ville depuis 1380.",false)}
 {const X=7800,m=BEF2=room('bef2',9,8,X,'W','#5a3a2a',()=>goMap(BEF1,7,2,'down'));
  for(const x of[1,3,5])box(m.group,1.4,2,.4,X+x+.2,1,.5,'#4a3020',{ol:.03});for(const x of[1,3,5])for(let k=0;k<3;k++)box(m.group,1.2,.3,.3,X+x+.2,.5+k*.6,.6,['#8a2a1a','#2a4a8a','#3a6a2a'][k],{ol:false});
  ring(m,7,1,()=>goMap(BEF3,5,5,'up'),'↑ Carillon');m.steps['4,7']=()=>goMap(BEF1,7,2,'down');
  box(m.group,1,.8,.7,X+2,.4,4,'#5a3a20',{ol:.03});setSolid(m,2,4);m.signs['2,4']=befPartition;
  sg(m,5,4,"Registre des sonneurs : « Achille Van Damme, sonneur de 1861 à 1888. Il jouait chaque soir le Chant des Dormeurs, pour que les morts de la peste dorment en paix. »",false)}
 {const X=7900,m=BEF3=room('bef3',11,8,X,'W','#4a3a2a',()=>goMap(BEF2,7,2,'down'));m.bells=[];
  box(m.group,9,.2,.2,X+5,2.6,2,'#3a2a1a');
  BELLS.forEach(([n,f],k)=>{const x=1+k*2,bg=new THREE.Group();bg.position.set(X+x,0,2);m.group.add(bg);const b=new THREE.Group();b.position.y=2.35;bg.add(b);const r0=.32+k*.03;tp(b,CYL,'#c8962a',0,-.32,0,r0*.75,.5,r0*.75,{th:.02});tp(b,HEMI,'#d8a63a',0,-.1,0,r0*.75,.3,r0*.75,{th:.02});add(b,new THREE.TorusGeometry(r0*.82,.05,6,16),'#a8761a',0,-.58,0,{ol:false}).rotation.x=PI/2;tp(b,SPH,'#6a4a1a',0,-.66,0,.07,.07,.07);
   tp(bg,SPH,'#8a5a1a',0,1.55,0,.08,.08,.08);plane(m.group,.6,.3,X+x,.9,2.4,labelTex(n,'#2a1a0a','#ffe9a8',128,64,40));m.bells.push(b);setSolid(m,x,2);m.signs[x+',2']=()=>befBell(k)});
  m.steps['5,7']=()=>goMap(BEF2,7,2,'down');ring(m,9,5,()=>goMap(BEF4,4,5,'up'),'↑ Balcon');
  sg(m,1,5,"Le carillon. Cinq cloches de la Grande Sonnerie : DO, RÉ, MI, FA, SOL. Touche une cloche pour la sonner.",false)}
 {const X=8000,m=BEF4=room('bef4',9,7,X,'c','#6a5a4a',()=>goMap(BEF3,9,4,'down'));
  for(let x=1;x<8;x++)box(m.group,.1,.9,.1,X+x,.45,.6,'#2a2a30');box(m.group,7,.08,.08,X+4,.9,.6,'#2a2a30');
  m.dragon=new THREE.Group();m.dragon.position.set(X+4,2.2,.4);m.group.add(m.dragon);tp(m.dragon,CONE,'#f6c80f',0,0,0,.25,.9,.25,{r:[0,0,PI/2],emi:'#8a6a0a'});tp(m.dragon,SPH,'#f6c80f',.5,.15,0,.2,.2,.2,{emi:'#8a6a0a'});
  m.anim.push(t=>{m.dragon.rotation.y=Math.sin(t*.4)*.3});
  for(const x of[3,4,5]){setSolid(m,x,1);m.signs[x+',1']=befBalcon}
  sg(m,1,3,"Le balcon du beffroi. Au-dessus de toi, le dragon doré. En-dessous, tout Gandoux.",false)}}
async function befWard(){const f=F(),N='Gardien Ward';
 if(f.befQ===3)return say(N,"Depuis que tu as joué le Chant des Dormeurs, le carillon se tait la nuit. Toute la ville dort. Moi aussi, d'ailleurs. Au travail. Chut.");
 if(f.befQ)return say(N,"Les archives sont au premier, le carillon au deuxième, le balcon tout en haut. Si tu trouves pourquoi les cloches jouent faux la nuit, je te paie une gaufre.");
 await say(N,"Depuis trois semaines, à minuit pile, le carillon se met à jouer tout seul. Une mélodie fausse, lugubre. Les Gandois ne dorment plus. Les Lumons de la ville non plus.");
 await say(N,"Les anciens disent que c'est Achille, le vieux sonneur, qui revient. Moi je crois pas aux fantômes. …Mais je monte plus après dix heures du soir.");
 f.befQ=1;setObj();await say(N,"Tu veux jeter un œil ? Les archives sont au premier. Fais comme chez toi, mais ne touche pas au dragon.")}
async function befPartition(){const f=F();if(S.bag.partition||f.befQ>=2)return say('',"Le pupitre du sonneur. Vide, maintenant.");
 if(!f.befQ)return say('',"Un vieux pupitre en chêne. Des feuilles de musique jaunies, illisibles.");
 await say('',"Sous les feuilles jaunies, une partition à l'encre brune : « Le Chant des Dormeurs. Pour que les morts dorment : SOL, MI, DO, MI, SOL. — Achille, 1888 ».");
 give('partition');f.befQ=2;setObj();await say('',"Le fantôme joue peut-être faux parce que plus personne ne joue la bonne mélodie. Monte au carillon !")}
let BQ=[];async function befBell(k){const f=F(),m=BEF3,[n,fr]=BELLS[k],b=m.bells[k];sfx(fr,1.1,'triangle',.11);sfx(fr*2,.6,'sine',.04);
 tween(420,q=>b.rotation.z=Math.sin(q*PI*2)*.4);if(f.befQ!==2){if(!f.befQ)return;return}
 BQ.push(k);const ok=MELO.slice(0,BQ.length).every((v,i)=>v===BQ[i]);if(!ok){BQ=[];await sleep(300);sfx(311,.5,'sawtooth',.06);sfx(330,.5,'sawtooth',.06);toast('partition',"Ça sonne faux… Recommence depuis le début.");return}
 if(BQ.length<MELO.length)return;BQ=[];await sleep(700);await befSonneur()}
async function befSonneur(){const f=F(),m=BEF3,X=m.ox;
 await qCine(async()=>{qShot([X+5,2.2,6.4],[X+5,1.6,2]);for(const[n,fr]of MELO.map(i=>BELLS[i])){sfx(fr,.9,'triangle',.08);await sleep(380)}
  flashScr('#c8d8ff',700,.45);sfx(220,1.4,'sine',.08);const gh=monModel('gravenspectre');gh.g.position.set(X+5,.2,4);gh.g.scale.setScalar(.01);m.group.add(gh.g);m.ghost=gh;
  await tween(900,q=>{gh.g.scale.setScalar(.95*q*(MSCALE.gravenspectre||1));gh.g.position.y=.2+q*.3});qSlowCam([X+5,1.5,7],[X+5,1,4],.01);
  await say('???',"…Le Chant… des Dormeurs… Cent trente ans que personne ne l'avait joué juste…",{auto:2800});
  await say('Le Sonneur',"Achille, mon maître, est parti il y a longtemps. Moi, je suis resté. Je jouais la mélodie… mais j'avais oublié la fin. Ça me rendait fou.",{auto:3400});
  await say('Le Sonneur',"Tu me l'as rendue. Maintenant, je peux dormir. Mais avant… montre-moi que tu es digne de garder le beffroi.",{auto:3000})});
 if(!alive().length){await say('',"Tes Lumons sont épuisés ! Le Sonneur attendra : reviens sonner les cloches quand ils iront mieux.");return}
 const w=mkMon('gravenspectre',qLv(-6));w.iv=w.iv.map(v=>Math.max(v,15));calc(w);w.hp=w.mhp;if(!w.moves.some(x=>x.id==='carillon')&&MV.carillon){if(w.moves.length>=4)w.moves.pop();w.moves.unshift({id:'carillon',pp:MV.carillon.pp})}
 S.dex.seen.gravenspectre=1;const r=await battle({wild:w,music:'boss'});if(m.ghost){m.group.remove(m.ghost.g);disposeModel&&disposeModel(m.ghost);m.ghost=null}
 if(r==='lose')return;
 if(r==='caught')await say('',"Le Sonneur se laisse entrer dans la Lumisphère. Il connaît le Carillon du beffroi : il le jouera pour toi, juste, cette fois.");
 else await say('',"Le Sonneur s'incline, puis se dissipe dans un tintement doux. Il a laissé quelque chose sur la cloche du SOL.");
 f.befQ=3;delete S.bag.partition;give('nuitlumi',3);S.money+=4000;toast('money','+4 000 €');unlock('carillon');setObj();saveGame();await banner('Quête terminée','Le carillon fantôme',2400)}
async function befBalcon(){await say('',"Tu sors sur le balcon. Le vent siffle entre les créneaux.");
 await goMap(GAND,27,10,'down');await qCine(async()=>{const X=GAND.ox,Z=GAND.oz;qShot([X+27.5,9,Z+9],[X+15,0,Z+13]);await banner('Gandoux','vue du beffroi',2000);
  qSlowCam([X+24,8,Z+18],[X+14.5,0,Z+12],.006);await sleep(2600);qSlowCam([X+20,7,Z+22],[X+8,1,Z+6],.006);await sleep(2600);
  await say('',F().befQ===3?"Le canal, la cathédrale, le château des Comtes… Et plus aucune cloche qui pleure la nuit. Gandoux dort tranquille.":"Le canal, la cathédrale, le château des Comtes. D'ici, on voit jusqu'à la mer du Nord. Presque.")});
 await goMap(BEF4,4,2,'down')}

/* ==================== branchements ==================== */
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildCazier();buildDiamant();buildBeffroi();qdLinks()}catch(e){console.error('quartiers',e)}return r}}
function qdLinks(){
 try{const W_=typeof WMN!=='undefined'?WMN:[];const add=(k,L)=>{const n=W_.find(q=>q.k===k);if(n)L.forEach(x=>{if(!n.maps.includes(x))n.maps.push(x)})};
  add('ch',['cazier','cazmus','cazgal']);add('an',['diam','td1','td2','td3']);add('ga',['bef1','bef2','bef3','bef4']);
  if(typeof RESPAWN!=='undefined')Object.assign(RESPAWN,{cazier:['charl'],cazmus:['charl'],cazgal:['charl'],diam:['anv'],td1:['anv'],td2:['anv'],td3:['anv'],bef1:['gand'],bef2:['gand'],bef3:['gand'],bef4:['gand']})}catch(e){console.error(e)}
 // Charleroc : le chemin de l'est mène au Bois du Cazier
 if(CHARL){CHARL.steps['29,12']=()=>goMap(CAZIER,1,9,'right');sg(CHARL,28,11,"→ BOIS DU CAZIER · Musée de la mine · Mémorial",false)}
 // Anversaille : la rue de l'ouest mène au Quartier du Diamant
 if(ANV){ANV.steps['0,14']=()=>goMap(DIAM,20,8,'left');sg(ANV,1,13,"← QUARTIER DU DIAMANT · Tour du Diamant",false)}
 // Gandoux : le beffroi s'ouvre
 if(GAND){solidRect(GAND,27,8,2,2);{const X=GAND.ox+27.5,Z=GAND.oz+9.42;box(GAND.group,.8,1.2,.08,X,.6,Z,'#4a2a1a',{ol:.02});tp(GAND.group,HEMI,'#4a2a1a',X,1.2,Z,.4,.3,.04);tp(GAND.group,SPH,'#f6c80f',X+.25,.6,Z+.05,.04,.04,.04)}GAND.doors['27,9']=GAND.doors['28,9']=async()=>{sfx(392,.6,'triangle',.06);await goMap(BEF1,4,6,'up')};
  if(!GAND.signs['26,10'])sg(GAND,26,10,"LE BEFFROI — Montée libre. 366 marches. Le carillon joue à chaque heure… et, paraît-il, à minuit.",false)}}
{const j0=journal;journal=function(){const Q=j0(),f=F(),st=(done,txt,sub)=>({html:`<span class="grow">${done?'✅':'▫️'} <b>${txt}</b><br><small>${sub}</small></span>`}),add=[];
 if(f.cazQ)add.push(st(f.cazQ===3,'La lampe de Giuseppe',f.cazQ===3?'La lampe brille au mémorial du Bois du Cazier.':f.cazQ===2?'Rapporte la lampe à Pépé Vito, au mémorial du Bois du Cazier.':'Descends dans la galerie Sainte-Barbe (cage du musée) et trouve la niche de sainte Barbe.'));
 if(f.diamQ)add.push(st(f.diamQ===4,"Le Cœur de l'Escaut",f.diamQ===4?'Le diamant est revenu dans son coffre.':f.diamQ===3?(S.bag.coeurescaut?'Rapporte le diamant à Moshe.':'Monte au coffre (2e étage) et sors par la fenêtre : Bling est sur le toit.'):`Enquête : ${diamClues()}/4 indices. Puis dis à Moshe qui a fait le coup.`));
 if(f.befQ)add.push(st(f.befQ===3,'Le carillon fantôme',f.befQ===3?'Le Sonneur dort enfin.':f.befQ===2?'Joue la partition sur le carillon (2e étage du beffroi).':'Cherche dans les archives du beffroi (1er étage).'));
 return Q.concat(add)}}
