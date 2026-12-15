/* ---- v4.3 : on peut enfin monter dans l'ATOMILUM (Bruxellia) ----
   Le panneau disait « On peut monter dedans… le jeudi. On n'est jamais jeudi. » Aujourd'hui, c'est jeudi.
   Trois niveaux : la sphère de base (Expo 58, ascenseur en panne), le tube et le plus long escalator d'Ardenval, la sphère du sommet (panorama).
   Quête « C'est jeudi ! » : les neuf sphères se sont éteintes. Au sommet, la maquette rejoue une séquence de lumières : il faut la refaire.
   Alors la reine Atomax, qui buvait le courant, se décroche du plafond. Après elle, l'ascenseur remarche et les sphères brillent la nuit. */
let ATBAS=null,ATTUBE=null,ATHAUT=null;
Object.assign(ACH,{atomilum:['Jeudi',"Rallumer les neuf sphères de l'Atomilum"]});
const AT_NOMS=['En haut','Au centre','En bas','À gauche'],AT_SEQ=[1,0,3,2],AT_NOTE=[988,659,392,523];
const atPause=ms=>tween(ms,()=>{});
// la géométrie de l'Atomilum, pointe en haut : centre, sommet, base, deux couronnes de trois sphères
function atPoints(a){const P=[[0,0,0],[0,a,0],[0,-a,0]],r=a*Math.sqrt(8)/3;for(let k=0;k<3;k++){const u=PI+k*2*PI/3,v=k*2*PI/3+PI/3;P.push([Math.cos(u)*r,a/3,Math.sin(u)*r]);P.push([Math.cos(v)*r,-a/3,Math.sin(v)*r])}return P}
function atMaquette3d(g,x,y,z,a,rb){const G=new THREE.Group();G.position.set(x,y,z);g.add(G);const P=atPoints(a),glow=[];
 P.forEach(([px,py,pz])=>{tp(G,SPH,'#d8dde6',px,py,pz,rb,rb,rb,{th:.02});const l=tp(G,SPH,'#ffd23a',px,py,pz,rb*1.12,rb*1.12,rb*1.12,{emi:'#ffb81c'});l.visible=false;glow.push(l)});
 P.slice(1).forEach(([px,py,pz])=>{const L=new THREE.Mesh(new THREE.CylinderGeometry(rb*.16,rb*.16,Math.hypot(px,py,pz),6),tmat('#b8c0cc'));L.position.set(px/2,py/2,pz/2);L.lookAt(0,0,0);L.rotateX(PI/2);G.add(L)});
 return{G,glow}}
const AT_IDX=[1,0,2,3];   // AT_NOMS -> indice dans atPoints (haut, centre, bas, couronne haute côté gauche)
function buildAtomilum(){
 // ---- la sphère de base
 {const m=ATBAS=room('atbas',15,11,10000,'N','#c8ccd4',()=>goMap(BRUX,22,25,'down')),g=m.group,X=m.ox,Z=m.oz;
  add(g,new THREE.TorusGeometry(4,.08,6,40),'#8a96a8',X+7,.06,Z+5,{ol:false}).rotation.x=PI/2;
  m.lum=[];for(let k=0;k<5;k++){const x=X+2+k*2.5;tp(g,SPH,'#5a6270',x,2.25,Z+.5,.28,.28,.1);const l=tp(g,SPH,'#ffd23a',x,2.25,Z+.52,.3,.3,.1,{emi:'#ffb81c'});m.lum.push(l)}
  // l'ascenseur (porte d'acier) et l'escalator (bouche du tube)
  box(g,1.5,2.2,.12,X+11,1.1,Z+.48,'#aab2bc',{ol:.02});box(g,.04,2.1,.13,X+11,1.1,Z+.5,'#6a7280',{ol:false});m.voyant=tp(g,SPH,'#d84040',X+11,2.4,Z+.55,.1,.1,.05,{emi:'#c03030'});
  box(g,1.6,2.3,.12,X+3,1.15,Z+.48,'#2a2e36',{ol:.02});for(let k=0;k<5;k++)box(g,1.2,.1,.3,X+3,.12+k*.28,Z+1.3-k*.18,'#6a7280',{ol:false});for(const s of[-.75,.75])box(g,.08,.08,1.6,X+3+s,.95,Z+.9,'#2a2a2a',{ol:false});
  m.doors['3,0']=()=>goMap(ATTUBE,3,16,'up');m.doors['11,0']=()=>atAscenseur('haut');
  // les vitrines de l'Expo 58
  for(const[x,z,t]of[[2,4,"EXPO 58 — Exposition universelle. Six mois de fête, quarante et un millions de visiteurs. L'Atomilum devait être démonté après. Il est toujours là."],
   [12,4,"Pourquoi neuf sphères ? Ce sont les neuf atomes d'un cristal de Lumisphère, agrandi 165 milliards de fois. Les Lumons Atomini adorent y nicher."],
   [12,7,"Maquette du « Pavillon des Lumons » de l'Expo 58. On y montrait le tout premier Lumidex : une armoire de trois mètres de haut."]]){
   box(g,.9,.9,.9,X+x,.45,Z+z,'#e8ecf0',{ol:.03});box(g,.7,.4,.7,X+x,1.1,Z+z,'#cfe8f4',{ol:.02,op:.6});setSolid(m,x,z);m.signs[x+','+z]=t}
  NPC.atGuide=npc(m,'clerk',5,5,'down',atGuide);
  npc(m,'kid',9,7,'left',async()=>say('Petit Arno',F().atQ>=3?"J'ai pris l'ascenseur ! Vingt-trois secondes jusqu'en haut ! Mes oreilles ont fait « pop » !":"D'habitude, on n'est jamais jeudi. Aujourd'hui, si. Et maintenant, c'est en panne. C'est bien ma chance."));
  m.anim.push(()=>{const on=(F().atQ||0)>=3;m.lum.forEach(l=>{l.visible=on});m.voyant.visible=!on})}
 // ---- le tube et son escalator
 {const m=ATTUBE=room('attube',7,18,10100,'N','#9aa2ae',()=>goMap(ATBAS,3,1,'down')),g=m.group,X=m.ox,Z=m.oz;
  for(let z=1;z<17;z++){setSolid(m,1,z);setSolid(m,5,z)}for(const x of[1.55,4.45])box(g,.14,.9,16,X+x,.45,Z+8.6,'#3a3e46',{ol:.02});
  m.marches=[];for(let k=0;k<32;k++)m.marches.push(box(g,2.5,.06,.4,X+3,.08,Z+1+k*.5,k%2?'#8a929c':'#a8b0ba',{ol:false}));m.ph=0;
  m.anneaux=[];for(let z=2;z<17;z+=3){add(g,new THREE.TorusGeometry(2.3,.07,6,24),'#c8ccd4',X+3,1,Z+z,{ol:false});const l=add(g,new THREE.TorusGeometry(2.3,.05,6,24),'#ffd23a',X+3,1,Z+z+.08,{ol:false,emi:'#ffb81c'});m.anneaux.push(l)}
  box(g,1.6,2.3,.12,X+3,1.15,Z+.48,'#2a2e36',{ol:.02});m.doors['3,0']=()=>goMap(ATHAUT,7,9,'up');
  m.signs['1,8']=m.signs['5,8']="« Escalator de l'Atomilum : 35 mètres. Le plus long d'Ardenval en 1958. » Aujourd'hui, il ne roule plus. Il faut grimper.";
  npc(m,'miner',4,9,'left',atTech);
  npc(m,'touriste',2,13,'right',async()=>say('Touriste essoufflée',F().atQ>=3?"Il roule ! L'escalator roule ! Je l'ai pris trois fois. Pour le plaisir.":"Trente-cinq mètres… à pied… J'ai payé mon billet pour un escalator, moi !"));
  m.anim.push((t,dt)=>{const on=(F().atQ||0)>=3;if(on)m.ph=(m.ph+(dt||.016)*.8)%.5;m.marches.forEach((s,k)=>{s.position.z=Z+1+((k*.5-m.ph+16)%16)});m.anneaux.forEach(l=>{l.visible=on})})}
 // ---- la sphère du sommet : panorama, maquette, nid de la reine
 {const m=ATHAUT=room('athaut',15,11,10200,'N','#d8dde6',()=>goMap(ATTUBE,3,1,'down')),g=m.group,X=m.ox,Z=m.oz;m.song='drame';
  box(g,12.6,1.5,.06,X+7,1.55,Z+.46,'#9cc8ec',{ol:false});for(let k=0;k<14;k++){const h=.3+((k*7)%5)*.18;box(g,.55,h,.05,X+1.4+k*.88,.8+h/2,Z+.5,'#5a6a82',{ol:false})}
  tp(g,SPH,'#f4f8ff',X+10.4,2.05,Z+.52,.22,.22,.04,{emi:'#e0e8f4'});
  for(const x of[5,6,7,8,9])m.signs[x+',0']=atPano;
  box(g,1.5,2.2,.12,X+11,1.1,Z+.48,'#aab2bc',{ol:.02});box(g,.04,2.1,.13,X+11,1.1,Z+.5,'#6a7280',{ol:false});m.doors['11,0']=()=>atAscenseur('bas');
  tp(g,CYL,'#8a96a8',X+7,.4,Z+4,.35,.8,.35,{th:.02});const M=atMaquette3d(g,X+7,1.55,Z+4,.62,.13);m.maq=M;setSolid(m,7,4);m.signs['7,4']=atMaquette;
  for(let k=0;k<6;k++){const a=k*PI/3;add(g,new THREE.TorusGeometry(.35+k*.04,.05,5,12),'#2a2a2a',X+11+Math.cos(a)*.15,.15+k*.07,Z+3+Math.sin(a)*.15,{ol:false}).rotation.x=PI/2+k*.3}
  setSolid(m,11,3);m.signs['11,3']=atReine;
  for(const[x,z]of[[2,7],[12,7]]){tp(g,CYL,'#f4f4f0',X+x,.42,Z+z,.42,.84,.42,{th:.02});for(const s of[-.6,.6])box(g,.35,.5,.35,X+x+s,.25,Z+z,'#c8232a',{ol:.02});setSolid(m,x,z);m.signs[x+','+z]="Restaurant panoramique « Le Cristal ». Fermé : sans courant, pas de friteuse. Et sans friteuse, pas de restaurant."}
  npc(m,'girl',4,2,'up',async()=>say('Amoureuse',F().atQ>=3?"Le soleil se couche sur Bruxellia… et derrière nous, les sphères se rallument. C'est le plus bel endroit d'Ardenval.":"On était venus pour la vue. Mais avec les vitres plongées dans le noir, on se voit surtout nous-mêmes. Remarque, ce n'est pas si mal."));
  m.anim.push(()=>{const q=F().atQ||0;if(!m.jeu)M.glow.forEach(l=>{l.visible=q>=3});const v=q===2||!!m.reineCine;if(v&&!m.reine){const r=monModel('atomax');r.g.position.set(X+11,.9,Z+3);r.g.scale.setScalar(1.3*(MSCALE.atomax||1));g.add(r.g);m.reine=r}
   if(m.reine){m.reine.g.visible=!!v;if(v)m.reine.g.position.y=.9+Math.sin(performance.now()*.004)*.08}})}
 // ---- Bruxellia : l'entrée au pied de l'Atomilum, et les sphères qui brillent la nuit
 {const m=BRUX,g=m.group,X=m.ox,Z=m.oz;box(g,2.9,1.1,.32,X+21,.55,Z+24.38,'#e8ecf0',{ol:.03});for(const x of[20,22])box(g,.7,.9,.05,X+x,.45,Z+24.56,'#2a3a4a',{ol:.02});box(g,3.1,.12,.5,X+21,1.16,Z+24.4,'#c8232a',{ol:.02});
  m.doors['20,24']=m.doors['22,24']=()=>goMap(ATBAS,7,9,'up');
  m.signs['21,25']=async()=>say('',F().atQ>=3?"L'Atomilum : un cristal de Lumisphère agrandi 165 milliards de fois. La nuit, ses neuf sphères brillent sur Bruxellia. On peut monter dedans. Même le jeudi.":"L'Atomilum : un cristal de Lumisphère agrandi 165 milliards de fois. On peut monter dedans le jeudi… et aujourd'hui, miracle, c'est jeudi ! Entrée au pied de la structure.");
  const L=new THREE.Group();L.position.set(X+21,2.5,Z+23.5);g.add(L);[[0,0,0],[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]].forEach(([a,b,d])=>tp(L,SPH,'#ffd23a',a*.9,b*.9,d*.9,.39,.39,.39,{emi:'#ffb81c'}));m.atLum=L;m.atRev=-1;
  m.anim.push(t=>{L.rotation.set(.62,.3+t*.15,.62);const force=m.atRev>=0;L.visible=force||((F().atQ||0)>=3&&!!(typeof ENV!=='undefined'&&ENV.night));if(L.visible)L.children.forEach((c,k)=>{c.visible=!force||k<m.atRev})})}}
async function atGuide(){const f=F(),N='Guide Marie-Jo';
 if(f.atQ>=3)return say(N,"Les neuf sphères brillent, l'ascenseur remarche : vingt-trois secondes jusqu'au sommet. Le plus rapide du monde, en 1958. Merci, vraiment.");
 if(f.atQ===1||f.atQ===2)return say(N,"Monte par l'escalator, tout au fond à gauche. C'est au sommet que tout a commencé à s'éteindre. Les techniciens parlent d'une maquette qui clignote toute seule.");
 await say(N,"Bienvenue dans l'Atomilum ! Oui, on est jeudi. Enfin ! Cinquante ans que j'attendais un jeudi.");
 await say(N,"Seulement… cette nuit, les neuf sphères se sont éteintes d'un coup. L'ascenseur est en panne, l'escalator aussi. Les techniciens disent qu'une « reine » boit le courant, là-haut.");
 const c=await choose(N,"Tu veux bien monter voir ?",['J’y vais !','Pas maintenant']);
 if(c!==0)return say(N,"Reviens vite : un jeudi, ça ne dure qu'un jour.");
 f.atQ=1;sfx(660,.1);setObj();await say(N,"Merci ! L'escalator est au fond à gauche. Trente-cinq mètres de marches… à pied. Courage.")}
async function atTech(){const f=F(),N='Technicienne Josée';
 if(f.atT1)return say(N,f.atQ>=3?"Tout roule ! J'ai changé quarante fusibles, mais c'est toi qui as fait le plus dur.":"Le courant part vers le sommet et disparaît. Comme bu. Moi, je reste ici avec mes fusibles.");
 await say(N,"Halte ! Zone technique. Personne ne monte sans prouver qu'il sait tenir tête à un Lumon Électrik !");
 if(!alive().length)return say(N,"Tes Lumons sont épuisés. Repose-les d'abord.");
 const L=qLv(-6),r=await battle({trainer:{name:'Technicienne Josée',key:'miner',smart:.5,prize:800,mons:[mkMon('tramouille',L),mkMon('atomini',L+1)]}});if(r!=='win')return;
 f.atT1=1;saveGame();await say(N,"D'accord, d'accord ! Tu peux monter. Fais attention à la maquette, là-haut : elle clignote comme si elle voulait dire quelque chose.")}
async function atPano(){const q=F().atQ||0;return say('',q>=3?"Le panorama : Bruxellia, le palais, les toits rouges des Marolles… et, par beau temps, jusqu'à Anversaille. Aujourd'hui, il fait beau.":"Les vitres sont sombres : sans courant, la sphère est plongée dans la pénombre. On devine Bruxellia, tout en bas, comme une maquette.")}
async function atMaquette(){const f=F(),m=ATHAUT,X=m.ox,Z=m.oz,N='Maquette de l’Atomilum';
 if(f.atQ>=3)return say(N,"Les neuf petites sphères brillent, comme les grandes. Sur le socle : « Un cristal, neuf atomes, un seul courant. »");
 if(f.atQ===2)return say(N,"La maquette grésille. Le courant file vers le nid de câbles, à droite.");
 if(f.atQ!==1)return say(N,"Une maquette de l'Atomilum, éteinte. En bas, la guide saura peut-être ce qui se passe.");
 await say(N,"Quand tu t'approches, les petites sphères s'allument une à une, chacune avec sa note. Comme si la maquette te montrait un chemin…");
 m.jeu=1;m.maq.glow.forEach(l=>{l.visible=false});
 try{await qCine(async()=>{qShot([X+7,2.5,Z+6.8],[X+7,1.5,Z+4]);await atPause(500);
   for(const i of AT_SEQ){const l=m.maq.glow[AT_IDX[i]];l.visible=true;sfx(AT_NOTE[i],.25,'triangle',.06);await atPause(650);l.visible=false;await atPause(260)}});
  for(let k=0;k<AT_SEQ.length;k++){const c=await choose(N,`À toi ! Quelle sphère ${k===0?'s’allume en premier':k===AT_SEQ.length-1?'s’allume en dernier':'vient ensuite'} ?`,AT_NOMS);
   const l=m.maq.glow[AT_IDX[c]];if(l){l.visible=true;sfx(AT_NOTE[c],.2,'triangle',.06);await atPause(350);l.visible=false}
   if(c!==AT_SEQ[k]){sfx(180,.3,'sawtooth',.05);return say(N,"La maquette s'éteint d'un coup, vexée. Ce n'était pas ça. Approche-toi encore pour la revoir.")}}
 }finally{m.jeu=0}
 f.atQ=2;sfx(784,.15);sfx(1046,.3);saveGame();await atReveil()}
async function atReveil(){const m=ATHAUT,X=m.ox,Z=m.oz;
 await qCine(async()=>{m.reineCine=1;qShot([X+8.5,2.8,Z+7.5],[X+10.6,1.1,Z+3]);m.maq.glow.forEach(l=>{l.visible=true});await say('',"Les neuf sphères de la maquette s'allument ensemble… et tout le courant de la sphère se met à crépiter vers le nid de câbles !",{auto:2600});
  sfx(220,.4,'sawtooth',.05);await say('',"Dans le nid, une Atomax énorme ouvre les yeux. C'est elle, la reine : elle buvait le courant de l'Atomilum !",{auto:2600})});
 m.reineCine=0;return atReine()}
async function atReine(){const f=F();
 if(f.atQ!==2)return say('',f.atQ>=3?"Le nid de câbles est vide. Les techniciens l'ont laissé : « pour le souvenir ».":"Un nid de câbles arrachés, encore tiède. Quelque chose de gros dort ici, d'habitude.");
 if(!alive().length)return say('',"Tes Lumons sont épuisés. La reine Atomax grésille dans son nid. Reviens quand ils seront soignés.");
 const r=await battle({wild:mkMon('atomax',qLv(-3))});S.dex.seen.atomax=1;
 if(r==='lose'||r==='run')return say('',"La reine Atomax regagne son nid en crépitant. Les sphères restent éteintes. Elle t'attend.");
 f.atQ=3;f.atCap=r==='caught'?1:0;
 await say('',r==='caught'?"La reine Atomax a rejoint ton équipe ! Le courant qu'elle avait bu repart dans les câbles.":"La reine Atomax s'envole par une bouche d'aération, rassasiée. Le courant revient dans les câbles.");
 await atFin()}
async function atFin(){const B=BRUX,X=B.ox,Z=B.oz;
 await goMap(BRUX,21,27,'up');
 await qCine(async()=>{try{B.atRev=0;qShot([X+21,4.5,Z+31],[X+21,2.8,Z+23.5]);await say('Guide Marie-Jo',"Regarde ! Les sphères !",{auto:1800});
   qSlowCam([X+25,7,Z+31.5],[X+21,3,Z+23.5],.01);await tween(2700,q=>{const n=Math.floor(q*9.99);if(n!==B.atRev){B.atRev=n;sfx(500+n*60,.12,'triangle',.05)}});B.atRev=9;
   await say('Guide Marie-Jo',"Une par une… les neuf sphères ! Et l'ascenseur qui remonte tout seul. Cinquante ans que j'attendais un jeudi comme celui-là.",{auto:3600});
   await say('Guide Marie-Jo',"Maintenant, la nuit, Bruxellia aura de nouveau ses neuf lumières. Reviens quand tu veux : l'ascenseur, c'est pour toi.",{auto:3400})}finally{B.atRev=-1}});
 give('megalumi');give('supersirop',2);S.money+=3000;toast('money','+3 000 €');unlock('atomilum');setObj();saveGame();await banner('Quête terminée',"C'est jeudi !",2400)}
async function atAscenseur(sens){if((F().atQ||0)<3)return say('',"Une affichette sur la porte : « Ascenseur en panne. Merci d'utiliser l'escalator. » Le voyant rouge clignote.");
 sfx(523,.1);await say('',sens==='haut'?"Les portes se ferment. L'ascenseur file vers le sommet à cinq mètres par seconde… vingt-trois secondes plus tard, tes oreilles font « pop ».":"L'ascenseur plonge vers la base. Ton estomac reste en haut une seconde de plus que toi.",{auto:2200});
 return sens==='haut'?goMap(ATHAUT,11,1,'down'):goMap(ATBAS,11,1,'down')}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildAtomilum();qdLinks10()}catch(e){console.error('quartiers10',e)}return r}}
function qdLinks10(){try{const n=(typeof WMN!=='undefined'?WMN:[]).find(q=>q.maps&&q.maps.includes('brux'));if(n)for(const id of['atbas','attube','athaut'])if(!n.maps.includes(id))n.maps.push(id);
 if(typeof RESPAWN!=='undefined')for(const id of['atbas','attube','athaut'])RESPAWN[id]=RESPAWN.brux||['brux']}catch(e){console.error(e)}}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.atQ)Q.push({html:`<span class="grow">${f.atQ===3?'✅':'▫️'} <b>C'est jeudi !</b><br><small>${f.atQ===3?'Les neuf sphères de l’Atomilum brillent de nouveau sur Bruxellia.':f.atQ===2?'La reine Atomax boit le courant : affronte-la dans son nid, au sommet.':'Monte au sommet de l’Atomilum par l’escalator et trouve pourquoi les sphères se sont éteintes.'}</small></span>`});return Q}}
