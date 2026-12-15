function buildBruxellia(){
 /* ---- Bruxellia (v3.4 « Grandeur ») ----
   La capitale grandit vers le sud (26 → 38 rangées). Le nord ne bouge pas (Hôtel de ville, Maison des Lumons, Night White).
   Le Palais de justice recule au sud-ouest (il cachait l'entrée et le chemin de la Maison des Lumons) et se visite.
   La Ligue quitte la ville : on y va par le boulevard de l'est puis l'Allée des Champions (carte « allee »). */
 {const W=30,H=38,m=BRUX=makeMap('brux',W,H,760,0,'town'),g=m.group,T=grid(W,H);
  treesRim(T,W,H,(x,z)=>(z===H-1&&x>=13&&x<=15)||(x===W-1&&z===12)||(z===0&&(x===8||x===9))||(x===0&&z>=13&&z<=14)||(x===W-1&&z>=28&&z<=30)||(x===0&&z>=30&&z<=31));
  rect(T,8,0,9,6,'#');rect(T,13,14,15,H-1,'#');rect(T,9,7,21,13,'c');rect(T,5,13,8,13,'c');rect(T,21,12,29,12,'#');rect(T,6,20,24,20,'#');rect(T,9,6,21,6,'c');rect(T,0,13,4,14,'#');
  rect(T,5,14,6,19,'c');                            // allée dégagée vers la Maison des Lumons
  rect(T,16,28,29,30,'#');rect(T,16,29,29,29,'c');  // boulevard de l'Allée des Champions
  rect(T,0,30,12,31,'c');                           // parvis du Palais de justice (et la descente vers les Marolles)
  rect(T,17,21,25,26,'c');                          // place de l'Atomilum
  [[2,7],[27,7],[2,23],[27,23],[10,22],[1,14],[28,16],[2,34],[6,35],[10,34],[27,33],[11,25],[1,27]].forEach(([x,z])=>T[z][x]='T');
  [[11,15],[17,15],[10,17],[18,17],[3,14],[26,14],[2,17],[3,18],[8,16],[9,18],[7,34],[8,33],[3,33],[17,35],[25,35]].forEach(([x,z])=>{if(T[z][x]==='.')T[z][x]='f'});
  terrain(m,T);
  bigBuilding(g,m,11,2,9,4,'#e8d8b0','#5a4a3a',15,"HÔTEL DE VILLE",'#5a4a3a','#f6c80f');m.doors['15,5']=async()=>say('',"L'Hôtel de ville de Bruxellia. Les portes dorées sont fermées. Un garde dort debout.");
  bigBuilding(g,m,3,9,5,4,'#fdf6f0','#d8232a',5,'MAISON DES LUMONS','#d8232a','#ffffff');m.doors['5,12']=()=>goMap(CENTREB,4,5,'up');
  nightWhiteExt(g,m,22,9,4,3,23);m.doors['23,11']=()=>goMap(NWB,5,6,'up');
  // Palais de justice : reculé au sud-ouest, plus large, échafaudé (clin d'œil : le vrai en porte depuis 1984), visitable
  {const b=bigBuilding(g,m,2,25,9,5,'#c9c4b8','#6a6a72',6,'PALAIS DE JUSTICE','#3a3a42','#ffffff');m.doors['6,29']=()=>goMap(PALAIS,6,10,'up');
   for(const dx of[-3,-2,2,3]){tp(g,CYL,'#e8e2d4',b.cx+dx,1.25,m.oz+30,.2,2.3,.2,{th:.02});setSolid(m,Math.round(b.cx-m.ox+dx),30)}box(g,7.4,.35,.7,b.cx,2.55,m.oz+30,'#d8d2c4',{ol:.03});
   tp(g,CYL,'#c9c4b8',b.cx,2.75,b.cz,1,.5,1,{th:.03});tp(g,HEMI,'#8a9a8a',b.cx,3,b.cz,.95,.75,.95,{th:.03});box(g,.3,.4,.3,b.cx,3.9,b.cz,'#8a9a8a',{ol:.03});tp(g,SPH,'#d8b45a',b.cx,4.2,b.cz,.18,.18,.18,{emi:'#6a4a10'});
   for(const x of[b.cx+2.4,b.cx+4.2])box(g,.06,3.1,.06,x,1.55,b.fz+.45,'#8a8a90',{ol:false});for(const y of[.95,1.9,2.85])box(g,2,.06,.45,b.cx+3.3,y,b.fz+.5,'#a88a5a',{ol:false});
   sg(m,12,31,"Palais de justice de Bruxellia. Le plus grand bâtiment d'Ardenval. Échafaudages posés « provisoirement » il y a quarante ans.")}
  // l'ancienne place de la Ligue devient la Galerie Saint-Lumon (3 échoppes)
  {const st=[['GAUFRES','#f6c80f','#5a3a10'],['PRALINES','#6a3a1a','#ffe0b0'],['BD & CIE','#2a6ab8','#ffffff']];
   st.forEach(([t,c,f],k)=>{const x=m.ox+21.5+k*2,z=m.oz+17;box(g,1.8,.9,.9,x,.5,z,'#e8dcc4',{ol:.03});box(g,1.9,.08,1.2,x,1.85,z+.1,c,{ol:.02});for(const s of[-.85,.85])box(g,.08,1.4,.08,x+s,1.15,z+.5,'#5a4a3a',{ol:false});
    plane(g,1.6,.36,x,1.55,z+.47,labelTex(t,c,f,512,110,46));setSolid(m,21+k*2,17);setSolid(m,22+k*2,17)});
   m.signs['21,18']=m.signs['22,18']=async()=>say('Marchande de gaufres',"Gaufre de Bruxelles ou gaufre de Liège ? … Si tu dis « les deux », tu es quelqu'un de bien.");
   m.signs['23,18']=m.signs['24,18']=async()=>say('Praliné Pierre',"Le Chocolatier Pierre ? C'est mon cousin. Lui, il est « de retour dans dix minutes » depuis des années.");
   m.signs['25,18']=m.signs['26,18']=async()=>say('Libraire',"Ici, on vend des BD. Le reporter à la houppe et son petit chien blanc ? … Je vois pas de qui tu parles. *clin d'œil*")}
  // l'Atomilum : neuf boules d'acier, la fierté de la capitale
  {const cx=m.ox+21,cz=m.oz+23.5,P=[[0,0,0],[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]],A=new THREE.Group();A.position.set(cx,2.5,cz);A.rotation.set(.62,.3,.62);g.add(A);
   P.forEach(([a,b,d])=>tp(A,SPH,'#d8dde6',a*.9,b*.9,d*.9,.36,.36,.36,{th:.02}));P.slice(1).forEach(([a,b,d])=>{const L=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.56,6),tmat('#b8c0cc'));L.position.set(a*.45,b*.45,d*.45);L.lookAt(0,0,0);L.rotateX(PI/2);A.add(L)});
   tp(g,CYL,'#9aa2ae',cx,.75,cz,.12,1.5,.12,{th:.02});for(let z=23;z<=24;z++)for(let x=20;x<=22;x++)setSolid(m,x,z);
   m.anim.push(t=>{A.rotation.y=.3+t*.15});m.signs['21,25']="L'Atomilum : un cristal de Lumisphère agrandi 165 milliards de fois. On peut monter dedans… le jeudi. On n'est jamais jeudi.";sg(m,23,25,"Place de l'Atomilum",false)}
  // boulevard → Allée des Champions : grand portique
  {const X=m.ox+28,Z=m.oz+29;for(const dz of[-1.55,1.55]){box(g,.5,3.2,.5,X,1.6,Z+dz,'#1c1c22',{ol:.03});tp(g,SPH,'#f6c80f',X,3.35,Z+dz,.28,.28,.28,{emi:'#7a5a10'})}
   box(g,.6,.5,3.6,X,3.05,Z,'#1c1c22',{ol:.03});const lb=plane(g,3.2,.42,X-.32,3.05,Z,labelTex('ALLÉE DES CHAMPIONS','#1c1c22','#f6c80f',1024,140,58));lb.rotation.y=-PI/2;
   sg(m,26,27,"→ Allée des Champions · Ligue d'Ardenval. (Seuls les dresseurs aux huit médailles passent les grilles.)")}
  house(g,m,17,32,4,3,'#c96a4a','#3a2a2a',18);house(g,m,22,32,4,3,'#e8d8b0','#2f4f6a',23);
  m.doors['18,34']=async()=>say('',"Un appartement. Sur la sonnette : « Famille Peeters-Dupont — pas de démarcheurs, pas de Lumons qui mordent. »");
  m.doors['23,34']=async()=>say('',"Derrière la porte, on se dispute : « C'est un pain au chocolat ! » « Non, une couque au chocolat ! » Tu ne t'en mêles pas.");
  fountain(g,m,15,10);m.signs['15,10']="La fontaine du Manneken-Lumon. Un petit Moulinet en bronze qui fait… ce qu'il fait depuis quatre cents ans. C'est ça, Bruxellia.";
  [[9,8],[21,8],[9,13],[12,21],[18,21],[12,27],[16,27],[12,33],[16,33],[19,27],[25,27]].forEach(([x,z])=>lamp(g,m,x,z));house(g,m,2,2,4,3,'#d9a05b','#5a3a3a',3);house(g,m,24,2,4,3,'#efe4c4','#33363f',25);
  m.doors['3,4']=async()=>say('',"Fermé. Une plaque : « Chocolatier Pierre — de retour dans dix minutes. » La plaque est poussiéreuse.");m.doors['25,4']=async()=>say('',"Une odeur de gaufre de Bruxelles. Personne ne répond.");
  sg(m,16,35,"Bruxellia, capitale d'Ardenval. « Ici, même les pigeons ont un accent. »",true);sg(m,26,13,"→ Route 3 : vers Jourdanfritte et le Garage Wagner.");sg(m,7,17,"Jardin du Mont des Lumons. « Prière de ne pas nourrir les Pigeolets, ils sont déjà assez culottés. »",false);
  for(let x=13;x<=15;x++)m.steps[x+','+(H-1)]=()=>goMap(ROUTE2,11,1,'down');arrows(m,[[13,H-1],[14,H-1],[15,H-1]],'down');m.steps['29,12']=()=>goMap(ROUTE3,1,9,'right');for(const z of[13,14])m.steps['0,'+z]=bruxOuest;arrows(m,[[0,13],[0,14]],'left');for(const x of[8,9])m.steps[x+',0']=()=>F().ch4?goMap(ROUTE4,11,38,'up'):say('',"Une barrière : « Route 4 — fermée par la police de Bruxellia (opération en cours). »");arrows(m,[[8,0],[9,0]],'up');
  for(let z=28;z<=30;z++)m.steps['29,'+z]=()=>goMap(ALLEE,7,37,'up');arrows(m,[[29,28],[29,29],[29,30]],'right');
  wand(npc(m,'granny',12,10,'down',async()=>say('Bonne-maman Ghislaine',"De mon temps, Bruxellia sentait la gaufre et le chocolat. Maintenant, la nuit, ça sent la fumée des concerts de Snow…")));
  wand(npc(m,'kid',18,12,'left',async()=>say('Petit Mehdi',"T'as vu l'Allée des Champions, à l'est ? Un jour, j'y marcherai avec huit médailles ! Bon, d'abord faut que j'aie un Lumon…")));
  wand(npc(m,'miner',9,32,'up',async()=>say('Ouvrier Jef',"Ces échafaudages ? Je les ai montés avec mon père. Mon fils les démontera. Peut-être.")));
  NPC.alias=npc(m,'alias',8,20,'right',aliasTalk);NPC.cop=npc(m,'agent',10,21,'up',talkCop);
  m.hook=(x,z)=>{const f=F();if(!f.brux){f.brux=1;setObj()}return!f.alias&&z<=22&&z>=19&&x>=12&&x<=16?aliasScene:null}}
 // ---- intérieur du Palais de justice : la salle des pas perdus
 {const X=6000,W=13,H=12,m=PALAIS=room('palais',W,H,X,'K','#c9c4b8',()=>goMap(BRUX,6,30,'down')),g=m.group;m.song='hope';
  for(const x of[2,4,8,10])for(const z of[3,6]){tp(g,CYL,'#e8e2d4',X+x,1.3,z,.28,2.6,.28,{th:.02});box(g,.7,.2,.7,X+x,2.6,z,'#d8d2c4',{ol:.02});setSolid(m,x,z)}
  box(g,7,1,1,X+6,.6,1.2,'#5a3a22',{ol:.03,tex:'wood'});box(g,7.2,.1,1.2,X+6,1.12,1.2,'#7a5232',{ol:.02});for(let x=3;x<=9;x++)setSolid(m,x,1);
  tp(g,CYL,'#8a5a32',X+6.6,1.2,1.0,.06,.25,.06,{r:[0,0,PI/2]});box(g,.14,.12,.24,X+6.6,1.25,1.0,'#5a3a22',{ol:.02});
  plane(g,3.6,.6,X+6,2.25,.46,labelTex('SALLE DES PAS PERDUS','#3a3a42','#f6e8c0',1024,160,60));
  tp(g,CYL,'#d8d2c4',X+6,.4,6,.5,.8,.5,{th:.02});tp(g,SPH,'#d8b45a',X+6,1.25,6,.35,.55,.3,{emi:'#4a3008'});box(g,.9,.06,.06,X+6,1.6,6,'#d8b45a',{ol:false});setSolid(m,6,6);
  m.signs['6,7']="Thémis, déesse de la justice. Les yeux bandés, la balance à la main. Quelqu'un a glissé une frite sur un plateau de la balance. Elle penche.";
  m.signs['6,2']=async()=>{await say('Juge Vandersmissen',F().champion?"Champion·ne ! La cour vous déclare… coupable d'être trop fort·e. Peine : une gaufre. Affaire classée.":"Silence dans la salle ! … Ah, c'est un enfant. Bon. La cour déclare que tu as l'air sympathique. Affaire classée.")};
  wand(npc(m,'agent',2,8,'right',async()=>say('Huissière Mireille',"Bienvenue au Palais. Ici, on perd ses pas, son temps, et parfois son procès. La sortie, c'est tout droit vers le bas.")));
  wand(npc(m,'granny',10,9,'left',async()=>say('Touriste égarée',"Ça fait trois jours que je cherche la sortie. On m'a dit « salle des pas perdus »… je croyais que c'était une blague.")));
  wand(npc(m,'kid',4,9,'up',async()=>{const f=F();if(!f.v34pas){f.v34pas=1;S.bag.sirop=(S.bag.sirop||0)+1;await say('Petit greffier',"Tiens, quelqu'un a oublié ça dans la salle. Un Sirop. Je te le confie, c'est plus simple que de remplir le formulaire.");toast('item','+1 Sirop')}else await say('Petit greffier',"Formulaire B-27, en trois exemplaires. C'est pour savoir si on a le droit de remplir le formulaire B-26.")}))}
 // ---- l'Allée des Champions : longue allée royale jusqu'à la Ligue d'Ardenval
 {const W=15,H=40,m=ALLEE=makeMap('allee',W,H,6100,0,'hope'),g=m.group,T=grid(W,H);treesRim(T,W,H,(x,z)=>z===H-1&&x>=6&&x<=8);
  rect(T,6,6,8,H-1,'c');rect(T,2,6,12,7,'c');for(let z=10;z<=35;z+=5){T[z][3]='T';T[z][11]='T'}for(let z=8;z<=36;z+=2){if(T[z][4]==='.')T[z][4]='f';if(T[z][10]==='.')T[z][10]='f'}
  terrain(m,T);
  {const b=bigBuilding(g,m,3,1,9,5,'#1c1c22','#f6c80f',7,"LIGUE D'ARDENVAL",'#f6c80f','#1c1c22');m.doors['7,5']=ligueEntree;
   for(const dx of[-4,-2,2,4]){tp(g,CYL,'#f4efe6',b.cx+dx,1.3,m.oz+6,.2,2.4,.2,{th:.02});setSolid(m,7+dx,6)}box(g,8.4,.3,.8,b.cx,2.65,m.oz+6,'#f6c80f',{emi:'#6a4a08',ol:.03});
   tp(g,CYL,'#1c1c22',b.cx,2.8,b.cz,1.15,.45,1.15,{th:.03});tp(g,HEMI,'#d8a520',b.cx,3.02,b.cz,1.05,.8,1.05,{emi:'#3a2600',th:.03});tp(g,CONE,'#1c1c22',b.cx,4.15,b.cz,.08,.7,.08,{th:.02});tp(g,SPH,'#f6c80f',b.cx,4.55,b.cz,.12,.12,.12,{emi:'#7a5a10',ol:false});
   for(const dx of[-2.5,2.5]){const x=b.cx+dx,z=m.oz+7.5;tp(g,CYL,'#3a3a42',x,.5,z,.3,1,.3,{th:.02});const fl=tp(g,SPH,'#ff9a2a',x,1.2,z,.26,.4,.26,{emi:'#ff6a00',ol:false});m.anim.push(t=>{fl.scale.y=.4+Math.sin(t*9+dx)*.06})}
   setSolid(m,4,7);setSolid(m,10,7);setSolid(m,4,8);setSolid(m,10,8)}
  // huit bannières, une par médaille
  ['#7a5a3a','#3a9a4a','#d8232a','#2a6ab8','#f6c80f','#6a3aa8','#e8e8f0','#1c1c22'].forEach((c,k)=>{const x=k%2?10.6:3.4,z=34-Math.floor(k/2)*6.5,X=m.ox+x;box(g,.08,3,.08,X,1.5,z,'#2a2a2a',{ol:false});tp(g,SPH,'#f6c80f',X,3.05,z,.1,.1,.1,{ol:false});
   const p=plane(g,.7,1.1,X+(k%2?-.38:.38),2.3,z,labelTex(String(k+1),c,k===6?'#1c1c22':'#ffffff',128,200,90));p.rotation.y=PI/2;m.anim.push(t=>{p.rotation.z=Math.sin(t*1.6+k)*.06});
   m.signs[Math.round(x+(k%2?-1:1))+','+Math.round(z)]=async()=>say('',`Bannière de la ${k+1}${k?'e':'re'} médaille. ${nbMedailles()>k?'Tu en as déjà gagné au moins autant. Fierté.':'Pas encore à ta veste…'}`)});
  // statue de Laïka en bronze, au milieu de l'allée
  try{const r=monModel('laikador');ANIMS.delete(r);r.g.traverse(o=>{if(o.isMesh&&o.material&&o.material!==OUTM)o.material=tmat('#b08d57')});r.g.scale.setScalar(1.7);r.g.position.set(m.ox+7,.95,m.oz+20);g.add(r.g)}catch(e){}
  tp(g,CYL,'#c9c4b8',m.ox+7,.45,m.oz+20,.75,.9,.75,{th:.02});setSolid(m,7,20);
  m.signs['7,21']="« À Laïka, première Lumon de l'Histoire. » … Gravé en plus petit : « (selon Laïka) ».";
  // portique d'entrée
  {const Z=m.oz+36.5;for(const dx of[-2.3,2.3]){box(g,.6,3.4,.6,m.ox+7+dx,1.7,Z,'#1c1c22',{ol:.03});tp(g,SPH,'#f6c80f',m.ox+7+dx,3.6,Z,.3,.3,.3,{emi:'#7a5a10'})}box(g,5.2,.5,.6,m.ox+7,3.2,Z,'#1c1c22',{ol:.03});
   plane(g,4.4,.42,m.ox+7,3.2,Z+.31,labelTex('ALLÉE DES CHAMPIONS','#1c1c22','#f6c80f',1024,110,54))}
  for(const z of[9,15,21,27,33])for(const x of[5,9])lamp(g,m,x,z);
  for(let x=6;x<=8;x++)m.steps[x+','+(H-1)]=()=>goMap(BRUX,28,29,'left');arrows(m,[[6,H-1],[7,H-1],[8,H-1]],'down');
  wand(npc(m,'miner',5,24,'right',async()=>say('Jardinier Gaston',"Je taille ces haies au millimètre. Le jour où un champion passe, il faut que tout soit parfait. Le dernier, il a marché dans mes fleurs.")));
  wand(npc(m,'kid',9,13,'left',async()=>say('Fan de la Ligue',nbMedailles()>=8?"Huit médailles ?! Je peux… je peux te serrer la main ? Je ne la laverai plus jamais.":`Tu as ${nbMedailles()} médaille${nbMedailles()>1?'s':''}. Il en faut huit pour passer les grilles. Moi j'en ai zéro, mais j'ai une pancarte !`)));
  m.hook=(x,z)=>{const f=F();if(!f.allee){f.allee=1;return async()=>{await banner("Allée des Champions","La route de la Ligue d'Ardenval",2400)}}return null}}
}
let PALAIS,ALLEE;
