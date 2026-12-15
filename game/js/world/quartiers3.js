/* ---- v3.6 (suite) : la Côte du Nord s'agrandit vers l'ouest — LES DUNES ET LE PHARE ----
   Dunes, oyats (Lumons sauvages), pêcheur de crevettes à cheval, maison de la gardienne, phare sur trois niveaux
   (salle de veille, escalier en colimaçon, chambre de la lanterne). Quête « La lumière du phare » :
   la foudre a grillé la dynamo, une tempête arrive, la Marie-Louise est en mer : il faut un Lumon Électrik pour relancer le phare. */
let DUNES=null,PHARE1=null,PHARE2=null,PHARE3=null;
Object.assign(ACH,{phare:['Gardien de la lumière','Rallumer le phare des Dunes pendant la tempête']});
const phElec=()=>S.party.find(m=>m.hp>0&&typesOf(m).includes('Électrik'));
function buildPhare(){
 {const W=24,H=16,m=DUNES=makeMap('dunes',W,H,8900,0,'town'),g=m.group,T=grid(W,H,'#');treesRim(T,W,H,(x,z)=>x===W-1&&z>=12&&z<=14);
  rect(T,0,0,W-1,4,'~');rect(T,14,9,19,11,'g');rect(T,3,12,8,14,'g');rect(T,10,12,23,14,'c');
  [[1,15],[22,15],[1,6],[22,6]].forEach(([x,z])=>T[z][x]='T');terrain(m,T);
  // dunes et oyats
  for(const[x,z,s]of[[15,6,1.2],[18,7,1],[2,9,1.1],[21,9,.9],[10,10,1],[3,6,1.1]]){const d=tp(g,HEMI,'#e8d4a0',m.ox+x,0,m.oz+z,s,.55*s,s,{ol:.02});for(let k=0;k<5;k++)add(g,new THREE.ConeGeometry(.05,.5,4),'#7a9a4a',m.ox+x-.4+k*.2,.55*s,m.oz+z+(k%2?.15:-.1),{ol:false});setSolid(m,x,z)}
  // le phare, rayé rouge et blanc
  {const X=m.ox+6,Z=m.oz+7;for(let k=0;k<6;k++)add(g,new THREE.CylinderGeometry(1.05-k*.06,1.1-k*.06,1.4,16),k%2?'#f4f0e8':'#d8232a',X,.7+k*1.4,Z,{ol:.02});
   add(g,new THREE.CylinderGeometry(1.15,1.15,.15,16),'#2a2a30',X,8.5,Z,{ol:.02});add(g,new THREE.CylinderGeometry(.6,.6,1.1,12),'#bfe0ff',X,9.1,Z,{ol:.02,emi:'#2a4a6a'});
   add(g,new THREE.ConeGeometry(.75,.8,12),'#d8232a',X,10.05,Z,{ol:.02});box(g,.8,1.3,.08,X,.65,Z+1.08,'#3a2a1a',{ol:.02});
   m.lampe=tp(g,SPH,'#fff6c0',X,9.1,Z,.35,.35,.35,{emi:'#ffd860'});m.lampe.visible=false;
   try{const fx=new THREE.Group();fx.position.set(X,9.1,Z);g.add(fx);const mat=new THREE.MeshBasicMaterial({color:'#fff6c0',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
    for(const s of[1,-1]){const c=new THREE.Mesh(new THREE.ConeGeometry(1.4,16,16,1,true),mat);c.rotation.z=s*PI/2;c.position.x=s*8;fx.add(c)}m.faisceau=fx;fx.visible=false}catch(e){}
   m.anim.push(t=>{const on=F().phQ>=2;m.lampe.visible=on;if(m.faisceau){m.faisceau.visible=on;m.faisceau.rotation.y=t*.7}});
   solidRect(m,5,6,3,3);m.doors['6,8']=()=>goMap(PHARE1,4,5,'up')}
  house(g,m,10,6,3,3,'#f4f0e8','#2a5a8a',11);m.doors['11,8']=async()=>say('',"La maison de la gardienne. Des bottes en caoutchouc devant la porte, un ciré jaune accroché, et un Mouettor empaillé. …Non, il cligne des yeux.");
  // le pêcheur de crevettes à cheval, qui va et vient dans les vagues
  {const hg=new THREE.Group();g.add(hg);box(hg,1.1,.5,.45,0,.95,0,'#8a5a3a',{ol:.02});box(hg,.35,.5,.3,.6,1.25,0,'#7a4a2a',{ol:.02});for(const[a,b]of[[-.4,-.15],[-.4,.15],[.4,-.15],[.4,.15]])box(hg,.12,.7,.12,a,.35,b,'#6a3a22',{ol:false});
   box(hg,.4,.6,.35,0,1.5,0,'#f6c80f',{ol:.02});tp(hg,SPH,'#f0c8a0',0,1.95,0,.16,.16,.16);box(hg,.9,.06,.9,-.6,.5,0,'#3a3a3a',{ol:false});
   m.anim.push(t=>{const q=Math.sin(t*.18);hg.position.set(m.ox+12+q*8,0,m.oz+4.4);hg.rotation.y=Math.cos(t*.18)>0?0:PI;hg.position.y=Math.abs(Math.sin(t*3))*.05})}
  // la Marie-Louise, au loin
  {const b=new THREE.Group();b.position.set(m.ox+16,0,m.oz-4);g.add(b);box(b,2.2,.6,.9,0,.2,0,'#2a5a8a',{ol:.02});add(b,new THREE.CylinderGeometry(.04,.04,2,6),'#3a2a1a',0,1.3,0,{ol:false});box(b,.04,1.2,1,0,1.4,.1,'#f4f0e8',{ol:false});m.bateau=b}
  m.grassRate=.12;m.wildAt=()=>{const L=qLv(-6);return[['dunelle',L,L+2,12],['eolys',L,L+2,9],['mouettor',L,L+1,8],['crevetin',L,L+1,6]]};
  sg(m,21,11,"LES DUNES — Réserve naturelle. Phare des Dunes · Pêche à cheval. Restez sur les sentiers : les oyats retiennent le sable (et cachent des Lumons).",true);
  NPC.maud=npc(m,'granny',8,9,'left',maudTalk);
  npc(m,'girl',13,8,'down',async()=>say('Petite Fien',"Mon papa pêche les crevettes à cheval ! Le cheval s'appelle Fernand. Il n'aime pas les crevettes. Il aime les carottes."));
  npc(m,'fisher',19,12,'up',async()=>say('Pêcheur Dries',F().phQ>=2?"Le phare tourne ! La Marie-Louise est rentrée au port, Tuur va bien. On lui a gardé une croquette.":"Le ciel se bouche, à l'ouest. Si le phare ne se rallume pas avant la nuit, la Marie-Louise ne retrouvera jamais l'entrée du chenal."));
  for(let z=12;z<=14;z++)m.steps[(W-1)+','+z]=()=>goMap(COTE,1,13,'right');arrows(m,[[W-1,12],[W-1,13],[W-1,14]],'right')}
 // ---- la salle de veille ----
 {const X=9000,m=PHARE1=room('phare1',9,7,X,'W','#e8e0d0',()=>goMap(DUNES,6,9,'down'));m.song='town';
  box(m.group,1.6,.75,1,X+2,.38,3,'#6a4a2a',{ol:.02});solidRect(m,1,3,2,1);plane(m.group,1.2,.7,X+2,.78,3,labelTex('CARTE MARINE','#e8dcc0','#2a3a5a',256,160,40));
  m.signs['1,3']=m.signs['2,3']="Une carte marine couverte de croix au crayon : les bancs de sable, les épaves, le chenal. Une croix rouge, entourée : « Marie-Louise — retour 21 h ».";
  box(m.group,.8,.6,.5,X+6,.6,1,'#3a3a42',{ol:.02});setSolid(m,6,1);m.signs['6,1']="La radio. Grésillements… « …ici Marie-Louise… on ne voit plus rien… le phare, il est où, le phare… »";
  qPorte(m,7,'ESCALIER',()=>goMap(PHARE2,3,5,'up'),'#4a3a2a');
  sg(m,1,5,"JOURNAL DU PHARE — « 1923 : allumé pour la première fois. 1953 : la grande tempête, le phare n'a jamais faibli. Hier : la foudre. Dynamo grillée. »",false)}
 // ---- l'escalier en colimaçon ----
 {const X=9100,m=PHARE2=room('phare2',7,7,X,'c','#e8e0d0',()=>goMap(PHARE1,7,2,'down'));m.song='town';
  tp(m.group,CYL,'#d8d0c0',X+3,1.4,3,.35,1.4,.35);setSolid(m,3,3);for(let k=0;k<10;k++){const a=k/10*PI*2,s=box(m.group,1,.08,.4,X+3+Math.cos(a)*.9,.2+k*.25,3+Math.sin(a)*.9,'#8a8278',{ol:.02});s.rotation.y=-a}
  m.signs['3,3']="L'escalier tourne, tourne, tourne… 112 marches. Sur la rampe, quelqu'un a gravé : « Courage, Maud ! » Puis, plus haut : « Merci, Maud. »";
  qPorte(m,5,'LANTERNE',()=>goMap(PHARE3,4,5,'up'),'#4a3a2a')}
 // ---- la chambre de la lanterne ----
 {const X=9200,m=PHARE3=room('phare3',9,7,X,'K','#2a3a4a',()=>goMap(PHARE2,5,2,'down'));m.song='town';
  for(let k=0;k<5;k++)add(m.group,new THREE.TorusGeometry(.5+k*.04,.05,6,18),'#bfe0ff',X+4,.7+k*.32,3,{ol:false,emi:'#2a4a6a'});add(m.group,new THREE.CylinderGeometry(.5,.6,.5,12),'#5a5a62',X+4,.25,3,{ol:.02});
  m.ampoule=tp(m.group,SPH,'#fff6c0',X+4,1.3,3,.25,.25,.25,{emi:'#ffd860'});m.anim.push(()=>{m.ampoule.visible=F().phQ>=2});setSolid(m,4,3);
  m.signs['4,3']=async()=>say('',F().phQ>=2?"La lentille tourne doucement. Sa lumière porte à quarante kilomètres. Les bateaux rentrent.":"La grande lentille du phare : des anneaux de verre qui concentrent la lumière. L'ampoule est éteinte.");
  box(m.group,1,1.2,.8,X+1,.6,3,'#4a4a52',{ol:.02});for(let k=0;k<3;k++)tp(m.group,CYL,k?'#d8232a':'#f6c80f',X+1,1.3,2.7+k*.25,.06,.06,.06);setSolid(m,1,3);m.signs['1,3']=pharePower;
  for(const x of[2,6])plane(m.group,1.4,1.2,X+x,1.7,.47,labelTex('','#3a5a7a','#3a5a7a',64,64,8));
  sg(m,7,5,"DYNAMO DU PHARE — en cas de panne : manivelle (déconseillé, 4 h de travail) ou Lumon de type Électrik (recommandé).",false)}}
async function maudTalk(){const f=F(),N='Gardienne Maud';
 if(f.phQ===3)return say(N,"Tous les soirs, je monte les 112 marches. Et tous les soirs, je pense à toi. Bon, surtout au mollet.");
 if(f.phQ===2)return phareFin();
 if(f.phQ===1)return say(N,phElec()?"Monte tout en haut, à la dynamo, à côté de la lentille. Ton Lumon Électrik saura quoi faire.":"Il faut un Lumon de type Électrik pour relancer la dynamo. Dans les oyats, on voit parfois des Eolys. Fais vite, la nuit tombe.");
 await say(N,"Tu tombes bien ! Je suis Maud, la gardienne du phare. Hier, la foudre est tombée dessus : la dynamo a grillé. Plus de lumière.");
 await say(N,"Et ce soir, une tempête arrive. La Marie-Louise est en mer, avec mon frère Tuur. Sans le phare, il ne retrouvera pas le chenal entre les bancs de sable.");
 const c=await choose(N,"Il faudrait un Lumon Électrik pour relancer la dynamo. Tu peux m'aider ?",['Je monte au phare','Pas maintenant']);
 if(c!==0)return say(N,"Alors je vais tourner la manivelle. Quatre heures. Ça va aller. …Ça va aller.");
 f.phQ=1;sfx(660,.1);await say(N,phElec()?"Tu as un Lumon Électrik ? Parfait ! Monte tout en haut, la dynamo est à côté de la lentille.":"Tu n'as pas de Lumon Électrik ? Les Eolys aiment le vent des dunes : cherche dans les oyats.");setObj()}
async function pharePower(){const f=F(),m=PHARE3,X=m.ox;if(f.phQ!==1)return say('',f.phQ>=2?"La dynamo ronronne. Ton Lumon a laissé une petite odeur d'orage.":"Une dynamo noircie par la foudre. Les fils ont fondu.");
 const e=phElec();if(!e)return say('',"La dynamo est morte. Il faudrait une bonne décharge électrique pour la relancer… un Lumon de type Électrik, en forme.");
 const nm=e.nick||SP[e.sp].n;let mo=null;
 await qCine(async()=>{qShot([X+3.4,2.2,6],[X+1.5,1,3]);mo=monModel(e.sp);mo.g.position.set(X+2.2,.15,4);mo.g.scale.setScalar(.75*(MSCALE[e.sp]||1));m.group.add(mo.g);
  await say('',`${nm} se place devant la dynamo…`,{auto:1600});for(let k=0;k<6;k++){flashScr('#fff6a0',140,.35);sfx(1400-k*120,.08,'sawtooth',.05);camShake(120,.03);await sleep(170)}
  F().phQ=2;sfx(330,.4);sfx(495,.6);qSlowCam([X+4,2.4,5.6],[X+4,1.3,3],.012);await say('',`La dynamo tousse, crépite… et repart ! L'ampoule s'allume. ${nm} a l'air très fier.`,{auto:2600});
  if(mo){m.group.remove(mo.g);disposeModel&&disposeModel(mo);mo=null}
  await goMap(DUNES,9,10,'up');const D=DUNES,dx=D.ox,dz=D.oz;qShot([dx+13,6.5,dz+17],[dx+6,8,dz+7]);await banner('Le phare des Dunes','se rallume',1800);qSlowCam([dx+15,9,dz+18],[dx+6,8.5,dz+6],.006);await sleep(1600);
  const b=D.bateau;qSlowCam([dx+18,5,dz+12],[dx+12,1,dz-2],.006);if(b)await tween(3200,q=>{b.position.set(dx+16-q*4,0,dz-4+q*3);b.rotation.z=Math.sin(q*20)*.08});
  await say('',"Au loin, dans la pluie, une petite voile blanche vire de bord… et pique droit vers le chenal. La Marie-Louise a vu le phare !",{auto:3000})});
 if(mo){m.group.remove(mo.g);disposeModel&&disposeModel(mo)}setObj()}
async function phareFin(){const f=F(),N='Gardienne Maud';
 await say(N,"La Marie-Louise est rentrée ! Tuur est trempé jusqu'aux os, mais il rit. Il dit qu'il a vu le phare s'allumer « comme un coup de foudre à l'envers ».");
 await say(N,"Merci. Vraiment. Tiens : le phare a toujours eu de quoi récompenser ceux qui l'aident. C'est une vieille tradition. Je viens de l'inventer.");
 f.phQ=3;give('megalumi',2);give('eclat_eau');S.money+=4000;toast('money','+4 000 €');unlock('phare');setObj();saveGame();await banner('Quête terminée','La lumière du phare',2400)}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildPhare();qdLinks3()}catch(e){console.error('quartiers3',e)}return r}}
function qdLinks3(){
 try{const n=(typeof WMN!=='undefined'?WMN:[]).find(q=>q.k==='co');if(n)['dunes','phare1','phare2','phare3'].forEach(x=>{if(!n.maps.includes(x))n.maps.push(x)});
  if(typeof RESPAWN!=='undefined')Object.assign(RESPAWN,{dunes:['cote'],phare1:['cote'],phare2:['cote'],phare3:['cote']})}catch(e){console.error(e)}
 if(COTE){for(let z=12;z<=14;z++)COTE.steps['0,'+z]=()=>goMap(DUNES,22,13,'left');sg(COTE,1,11,"← LES DUNES · Phare des Dunes",false)}}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.phQ)Q.push({html:`<span class="grow">${f.phQ===3?'✅':'▫️'} <b>La lumière du phare</b><br><small>${['','Relance la dynamo, tout en haut du phare des Dunes (il faut un Lumon Électrik).','Retourne voir la gardienne Maud, au pied du phare.','La Marie-Louise est rentrée au port.'][f.phQ]}</small></span>`});return Q}}
