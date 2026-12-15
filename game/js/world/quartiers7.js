/* ---- v4.0 : la Route 6 s'ouvre vers l'est — DINANT, au bord de la Meuse ----
   Le pont aux saxophones géants, la collégiale et son bulbe, la citadelle et ses 408 marches, la maison de Monsieur Sax,
   et le Rocher Bayard, fendu par le sabot du cheval de la légende.
   Quête « Les Quatre Fils Aymon » : retrouver les quatre fers de Bayard ; au Rocher, Bayardin apparaît et franchit la Meuse d'un bond. */
let DINANT=null;
Object.assign(ACH,{bayard:['Le cheval Bayard',"Retrouver les quatre fers et voir Bayardin franchir la Meuse"]});
function ayFers(){const f=F();return(f.ayF1?1:0)+(f.ayF2?1:0)+(f.ayF3?1:0)+(f.ayF4?1:0)}
function ayFer(k,txt){const f=F();if(f.ayQ!==1||f['ayF'+k])return false;f['ayF'+k]=1;sfx(1200,.08);sfx(1600,.12,'triangle',.04);toast('team',`Fer de Bayard : ${ayFers()}/4`);if(ayFers()===4){f.ayQ=2;setObj();toast('team',"Les quatre fers ! Va au Rocher Bayard, au sud de la route.")}return true}
function saxo(g,x,y,z,c,ry){const s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=ry;g.add(s);
 const b=add(s,new THREE.CylinderGeometry(.16,.22,1.6,10),c,0,.8,0,{ol:.02});b.rotation.z=.18;const u=add(s,new THREE.CylinderGeometry(.22,.22,.4,10),c,.2,.05,0,{ol:.02});u.rotation.z=PI/2;
 const p=add(s,new THREE.ConeGeometry(.42,.6,12,1,true),c,.48,.32,0,{ol:.02});p.rotation.z=-PI/1.2;const n=add(s,new THREE.CylinderGeometry(.06,.06,.6,6),c,-.2,1.75,0,{ol:false});n.rotation.z=1.1;
 for(let k=0;k<4;k++)tp(s,SPH,'#f6e6a0',.14,.4+k*.3,.12,.05,.05,.03);return s}
function buildDinant(){
 const W=28,H=20,m=DINANT=makeMap('dinant',W,H,9700,0,'town'),g=m.group,T=grid(W,H),X=m.ox,Z=m.oz;treesRim(T,W,H,(x,z)=>x===0&&z>=9&&z<=11);
 rect(T,12,1,15,18,'~');rect(T,12,9,15,11,'c');rect(T,0,9,11,11,'#');rect(T,3,12,5,13,'#');rect(T,4,12,4,18,'#');
 rect(T,1,2,9,7,'g');rect(T,7,13,10,17,'g');rect(T,16,7,26,12,'c');rect(T,23,6,25,6,'c');rect(T,16,1,26,1,'r');rect(T,16,2,16,6,'r');rect(T,26,2,26,6,'r');
 [[2,13],[1,17],[10,2],[26,14]].forEach(([x,z])=>T[z][x]='T');terrain(m,T);
 // le pont et ses saxophones géants
 box(g,4.2,.2,3.2,X+13.5,.12,Z+10,'#b8b0a0',{ol:.02});for(const z of[8.55,11.45])box(g,4.2,.5,.15,X+13.5,.45,Z+z,'#8a8478',{ol:.02});
 [['#d8232a',12.4,8.4,0],['#f6c80f',13.6,8.4,0],['#2a6ad8',14.8,8.4,0],['#2a8a4a',12.4,11.6,PI],['#c84a9a',13.6,11.6,PI],['#e87a2a',14.8,11.6,PI]].forEach(([c,x,z,r])=>saxo(g,X+x,.3,Z+z,c,r));
 // le Rocher Bayard : deux aiguilles, et la route passe dans la fente
 for(const x of[3,5]){const a=add(g,new THREE.CylinderGeometry(.35,.75,6,5),'#8a8a80',X+x,3,Z+15,{ol:.03});a.rotation.y=x*.7;add(g,new THREE.ConeGeometry(.36,.9,5),'#9a9a90',X+x,6.4,Z+15,{ol:.03});setSolid(m,x,15)}
 for(const x of[3,5])for(const z of[14,16]){add(g,new THREE.DodecahedronGeometry(.42),'#7a7a72',X+x,.35,Z+z,{ol:.02});setSolid(m,x,z)}
 sg(m,6,14,"LE ROCHER BAYARD — Fendu d'un coup de sabot par Bayard, le cheval des Quatre Fils Aymon, quand il fuyait Charlemagne. La route passe dans la fente.",false);
 // la falaise, la citadelle et les 408 marches
 box(g,11,6,1.4,X+21,3,Z+.6,'#8a867a',{ol:.03});box(g,5,1.4,1.2,X+21,6.7,Z+.6,'#a49c8c',{ol:.03});for(let k=0;k<6;k++)box(g,.4,.4,1.2,X+18.8+k*.9,7.6,Z+.6,'#a49c8c',{ol:false});
 box(g,.06,1.2,.06,X+23,8.2,Z+.6,'#3a3a3a',{ol:false});box(g,.7,.45,.04,X+23.36,8.55,Z+.6,'#d8232a',{ol:false});
 for(let k=0;k<4;k++){box(g,1,.35+k*.8,1,X+24,(.35+k*.8)/2,Z+5-k,'#a49c8c',{ol:.02});setSolid(m,24,5-k)}m.doors['24,5']=ayEscalier;
 // la collégiale et son bulbe
 box(g,5,3.4,3,X+19,1.7,Z+4,'#c8bca4',{ol:.03});const toit=add(g,new THREE.CylinderGeometry(0,2.2,1.4,4),'#4a4a52',X+19,4.1,Z+4,{ol:.03});toit.rotation.y=PI/4;toit.scale.set(1.15,1,.7);
 box(g,1.5,5,1.5,X+19,2.5,Z+5.6,'#d0c4ac',{ol:.03});const bulbe=tp(g,SPH,'#2a3a3a',X+19,5.75,Z+5.6,.85,1.05,.85);add(g,new THREE.ConeGeometry(.22,1.1,8),'#2a3a3a',X+19,7.1,Z+5.6,{ol:.02});
 box(g,.06,.5,.06,X+19,7.8,Z+5.6,'#c9a14a',{ol:false});box(g,.7,1.3,.1,X+19,.65,Z+6.38,'#4a2a1a',{ol:.02});
 for(let x=17;x<=21;x++)for(let z=3;z<=5;z++)setSolid(m,x,z);setSolid(m,19,6);setSolid(m,18,6);setSolid(m,20,6);m.doors['19,6']=ayCollegiale;
 // Monsieur Sax, sa maison, la pâtisserie
 box(g,.95,.45,.5,X+19,.3,Z+13,'#5a5a5a',{ol:.02});const sax=new THREE.Group();sax.position.set(X+19.2,0,Z+13);g.add(sax);tp(sax,SPH,'#7a6a3a',0,.95,0,.22,.3,.2);tp(sax,SPH,'#8a7a4a',0,1.35,0,.15,.15,.15);saxo(sax,.25,.45,.15,'#a08a3a',0).scale.setScalar(.45);
 setSolid(m,19,13);m.signs['19,13']=aySax;
 house(g,m,21,14,4,3,'#e8dcc4','#3a4a5a',22);m.doors['22,16']=async()=>say('Maison de Monsieur Sax',"Ici est né Adolphe Sax, en 1814, l'inventeur du saxophone. Petit, il est tombé d'un escalier, a avalé de l'eau-forte, et s'est brûlé avec de la poudre. On l'appelait « le petit Sax, le revenant ». Il a survécu à tout, et il a inventé le saxophone.");
 house(g,m,16,14,4,3,'#d8a870','#6a2a22',17);m.doors['17,16']=async()=>say('Pâtisserie « La Couque d’Or »',"Des couques de Dinant : du miel, de la farine, moulées en forme de châteaux ou de chevaux. Dures comme la pierre. On ne les croque pas : on les suce, on les trempe, ou on les garde comme souvenir. Certains en ont depuis 1985.");
 for(const[x,z]of[[16,8],[26,8],[16,12],[10,8],[8,12]])lamp(g,m,x,z);
 sg(m,7,8,"DINANT — Cité de Monsieur Sax. → Pont Charles-de-Gaulle, collégiale, citadelle. ↓ Rocher Bayard.",true);
 m.grassRate=.12;m.wildAt=()=>{const L=qLv(-6);return[['saxolin',L,L+1,30],['castorin',L,L+1,30],['stalagnon',L,L+2,25],['pigeolet',L,L+1,15]]};
 m.hook=(x,z)=>x===4&&z===15&&F().ayQ===2?ayRocher:null;
 for(let z=9;z<=11;z++)m.steps['0,'+z]=()=>goMap(ROUTE6,19,17,'left');arrows(m,[[0,9],[0,10],[0,11]],'left');
 npc(m,'danny',6,12,'up',aymonTalk);NPC.fernand=npc(m,'fisher',11,14,'right',fernandTalk);
 npc(m,'kid',14,9,'down',async()=>say('Lou',"Il y a un saxophone pour chaque pays d'Europe sur ce pont ! J'ai compté. Enfin, j'ai compté jusqu'à six, après j'ai eu faim."))}
async function aymonTalk(){const f=F(),N='Grand-père Aymon';
 if(f.ayQ===3)return say(N,f.ayCap?"Bayardin est avec toi ?! Prends-en soin : c'est un cheval qui a sauté par-dessus un empereur !":"Bayardin est reparti vers les Ardennes. Il reviendra. Les légendes reviennent toujours.");
 if(f.ayQ===2)return say(N,"Les quatre fers ! Va au Rocher, et passe dans la fente. Bayard reconnaîtra ses fers.");
 if(f.ayQ===1)return say(N,`Tu as ${ayFers()} fer${ayFers()>1?'s':''} sur 4. Monsieur Sax en gardait un, la collégiale aussi, un autre est tout en haut des 408 marches… et Fernand le pêcheur a toujours quelque chose dans son filet.`);
 await say(N,"Tu connais la légende ? Les Quatre Fils Aymon fuyaient Charlemagne, tous les quatre sur le dos de Bayard, leur cheval magique. Arrivé ici, Bayard a sauté par-dessus la Meuse, et d'un coup de sabot, il a fendu le rocher.");
 await say(N,"On dit que Bayard revient quand quelqu'un rassemble ses quatre fers. Ils sont éparpillés dans Dinant depuis des siècles.");
 const c=await choose(N,"Tu veux les chercher ?",['Je cherche les fers','Pas maintenant']);
 if(c!==0)return say(N,"Les légendes ont le temps. Moi un peu moins, mais bon.");
 f.ayQ=1;sfx(660,.1);setObj();await say(N,"Bonne chasse ! Regarde du côté de Monsieur Sax, de la collégiale, de la citadelle, et demande à Fernand, le pêcheur.")}
async function aySax(){if(ayFer(1))return say('',"Dans le pavillon du saxophone de bronze de Monsieur Sax, quelque chose brille… Un fer à cheval, énorme et ancien ! Un fer de Bayard.");
 return say('',"Monsieur Sax, en bronze, assis sur son banc avec son saxophone. On peut s'asseoir à côté de lui pour la photo. Il ne dit rien, mais il a l'air content.")}
async function ayCollegiale(){if(ayFer(2))return say('',"Au-dessus de la grande porte de la collégiale, cloué là depuis toujours, un fer à cheval porte-bonheur… Le sacristain te fait signe : « Prends-le, il est à Bayard. »");
 return say('Collégiale Notre-Dame',"La collégiale et son clocher en forme de bulbe. Il paraît que le bulbe a été posé à l'envers, et que personne n'a osé le dire. (C'est faux.) (Probablement.)")}
async function ayEscalier(){const f=F();if(f.ayQ===1&&!f.ayF3){await say('',"Les 408 marches de la citadelle. Allez… 1, 2, 3… 150… 300… 408 !");flashScr('#ffffff',300,.3);await sleep(300);
  ayFer(3);return say('',"Tout en haut, essoufflé, tu trouves un fer à cheval coincé entre deux pavés. La vue sur la Meuse est magnifique. Tu redescends en titubant.")}
 return say('',"Les 408 marches de la citadelle. Il y a un téléphérique, mais où serait le défi ?")}
async function fernandTalk(){const f=F(),N='Fernand, pêcheur';
 if(f.ayQ!==1||f.ayF4)return say(N,f.ayF4?"Ce fer m'a porté chance : j'ai pêché un Castorin ce matin. Enfin, c'est lui qui m'a pêché, plutôt.":"Les poissons mordent pas aujourd'hui. Ils doivent être à Namuroc, pour le festival.");
 await say(N,"Un fer à cheval ? J'en ai remonté un dans mon filet ce matin ! Énorme, rouillé, avec quatre trous.");
 const c=await choose(N,"Je te le donne si tu me dis : combien de fils avait le duc Aymon ?",['Quatre','Trois','Sept']);
 if(c!==0)return say(N,"Non non non ! C'est dans le nom de la légende, enfin ! Réfléchis et reviens me voir.");
 ayFer(4);await say(N,"Quatre ! Renaud, Allard, Guichard et Richard. Tiens, le fer est à toi.")}
async function ayRocher(){const f=F(),m=DINANT,X=m.ox;let bm=null;
 await qCine(async()=>{qShot([X+8.5,3.2,Z1(m)+20.5],[X+6,3.2,15]);await say('',"Les quatre fers se mettent à vibrer dans ton sac. Le vent se lève sur la Meuse…",{auto:2200});
  flashScr('#ffffff',300,.5);sfx(80,.9,'sawtooth',.08);camShake(500,.06);
  bm=monModel('bayardin');const sc=(MSCALE.bayardin||1);bm.g.scale.setScalar(sc);bm.g.position.set(X+4,6.6,15);m.group.add(bm.g);sfx(520,.3,'triangle',.08);sfx(390,.4,'triangle',.06);
  await say('',"Au sommet du Rocher, un cheval immense hennit dans le vent : Bayardin !",{auto:2000});
  qSlowCam([X+9,5,Z1(m)+22],[X+11,4,14],.02);
  const arc=async(a,b,h,ms)=>tween(ms,q=>{bm.g.position.set(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q+Math.sin(q*PI)*h,a[2]+(b[2]-a[2])*q);bm.g.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2])});
  await arc([X+4,6.6,15],[X+18,.2,15],4,1500);sfx(90,.4,'square',.1);camShake(300,.05);await sleep(400);
  await arc([X+18,.2,15],[X+6,.2,13.2],3.4,1500);sfx(90,.4,'square',.1);camShake(300,.05);qShot([X+6,2.2,Z1(m)+17],[X+5.5,1,13.5]);
  await say('',"Bayardin a franchi la Meuse deux fois, d'un seul bond ! Il te fixe, gratte le sol de son sabot… Il veut voir ce que tu vaux.",{auto:2600})});
 if(bm){m.group.remove(bm.g);disposeModel&&disposeModel(bm)}
 if(!alive().length)return say('',"Tes Lumons sont trop fatigués… Bayardin s'éloigne au trot. Reviens au Rocher quand ils seront soignés.");
 const r=await battle({wild:mkMon('bayardin',qLv(-2))});S.dex.seen.bayardin=1;
 if(r==='lose'||r==='run')return say('',"Bayardin remonte au sommet du Rocher d'un bond. Il t'attend. Repasse dans la fente quand tu seras prêt.");
 f.ayQ=3;f.ayCap=r==='caught'?1:0;
 await say('',r==='caught'?"Bayardin a rejoint ton équipe ! Le cheval de la légende… Les Quatre Fils Aymon seraient jaloux.":"Bayardin hennit, satisfait, puis s'élance vers les Ardennes. Les fers ont disparu de ton sac : il les a repris.");
 give('megalumi');give('supersirop',2);S.money+=3000;toast('money','+3 000 €');unlock('bayard');setObj();saveGame();await banner('Quête terminée','Les Quatre Fils Aymon',2400)}
function Z1(m){return m.oz||0}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildDinant();qdLinks7()}catch(e){console.error('quartiers7',e)}return r}}
function qdLinks7(){
 try{const n=(typeof WMN!=='undefined'?WMN:[]).find(q=>q.maps&&q.maps.includes('route6'));if(n&&!n.maps.includes('dinant'))n.maps.push('dinant');if(typeof RESPAWN!=='undefined')RESPAWN.dinant=RESPAWN.route6||['namu']}catch(e){console.error(e)}
 if(ROUTE6){for(let z=16;z<=18;z++)ROUTE6.steps['21,'+z]=()=>goMap(DINANT,1,10,'right');const t=freeTile(ROUTE6,[[16,15],[16,19],[15,15],[15,19],[14,16]]);if(t)sg(ROUTE6,t[0],t[1],"→ DINANT · Pont des saxophones · Collégiale · Rocher Bayard",false)}}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.ayQ)Q.push({html:`<span class="grow">${f.ayQ===3?'✅':'▫️'} <b>Les Quatre Fils Aymon</b><br><small>${f.ayQ===3?(f.ayCap?'Bayardin a rejoint ton équipe.':'Bayardin a franchi la Meuse sous tes yeux.'):f.ayQ===2?'Passe dans la fente du Rocher Bayard, au sud de Dinant.':`Fers de Bayard : ${ayFers()}/4 (Monsieur Sax, collégiale, citadelle, Fernand le pêcheur).`}</small></span>`});return Q}}
