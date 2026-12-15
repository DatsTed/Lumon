/* ---- v4.1 : la Route 4 s'ouvre vers l'ouest — MALINES ----
   La Grand-Place, la tour Saint-Rombaut et ses cadrans géants, la caserne des pompiers, l'école de carillon, l'Opsinjoorke.
   Quête « Les Éteigneurs de Lune » (la légende des Maneblussers) : le sommet de la tour rougeoie, « Au feu ! » ;
   on réveille le chef des pompiers, on remplit les seaux, on emprunte l'échelle du carillon… et la lune sort des nuages. */
let MALINES=null;
Object.assign(ACH,{maneblus:['Maneblusser',"Aider Malines à éteindre… la lune"]});
function mlTaches(){const f=F();return(f.mlA?1:0)+(f.mlB?1:0)+(f.mlC?1:0)}
function mlTache(k){const f=F();if(f.mlQ!==1||f['ml'+k])return;f['ml'+k]=1;sfx(660,.08);toast('team',`Brigade : ${mlTaches()}/3`);if(mlTaches()===3){f.mlQ=2;setObj();toast('team',"Tout est prêt ! Retourne voir le veilleur Jef sur la Grand-Place.")}}
function buildMalines(){
 const W=26,H=20,m=MALINES=makeMap('malines',W,H,9800,0,'town'),g=m.group,T=grid(W,H),X=m.ox,Z=m.oz;treesRim(T,W,H,(x,z)=>x===W-1&&z>=9&&z<=11);
 rect(T,5,5,23,14,'c');rect(T,22,9,25,11,'#');rect(T,1,6,4,13,'g');rect(T,5,15,23,18,'.');[[1,2],[24,2],[1,17],[24,17]].forEach(([x,z])=>T[z][x]='T');terrain(m,T);
 // la tour Saint-Rombaut : massive, inachevée, avec ses cadrans géants
 box(g,4,12,4,X+9.5,6,Z+2.5,'#a89880',{ol:.03});box(g,4.3,.4,4.3,X+9.5,4,Z+2.5,'#968670',{ol:.02});box(g,4.3,.4,4.3,X+9.5,8.4,Z+2.5,'#968670',{ol:.02});
 for(const[dx,dz]of[[-1.9,-1.9],[1.9,-1.9],[-1.9,1.9],[1.9,1.9]]){box(g,.5,2,.5,X+9.5+dx,13,Z+2.5+dz,'#b0a088',{ol:.02});add(g,new THREE.ConeGeometry(.3,.9,4),'#968670',X+9.5+dx,14.4,Z+2.5+dz,{ol:.02})}
 {const d=add(g,new THREE.CylinderGeometry(1.25,1.25,.08,24),'#f4ecd8',X+9.5,10,Z+4.55,{ol:.03});d.rotation.x=PI/2;box(g,.08,.9,.04,X+9.5,10.35,Z+4.62,'#1a1a1a',{ol:false});const a=box(g,.08,.7,.04,X+9.75,9.85,Z+4.62,'#1a1a1a',{ol:false});a.rotation.z=-2.3}
 for(const x of[8.6,10.4])box(g,.5,1.6,.06,X+x,6.2,Z+4.52,'#3a3a4a',{ol:false});box(g,1.2,2.2,.1,X+9.5,1.1,Z+4.55,'#4a2a1a',{ol:.02});
 box(g,5,5,3,X+5,2.5,Z+2.5,'#b4a48c',{ol:.03});const toit=add(g,new THREE.CylinderGeometry(0,2.6,1.6,4),'#5a5a62',X+5,5.8,Z+2.5,{ol:.03});toit.rotation.y=PI/4;toit.scale.set(1.2,1,.7);
 for(let x=3;x<=11;x++)for(let z=1;z<=4;z++)setSolid(m,x,z);m.doors['9,4']=m.doors['10,4']=rombautPorte;
 // le « feu » au sommet, puis la lune
 m.feu=tp(g,SPH,'#ff7a2a',X+9.5,12.6,Z+2.5,1.1,.8,1.1,{emi:'#ff5a1a'});try{const l=new THREE.PointLight('#ff6a2a',1.4,14);l.position.set(X+9.5,12.8,Z+3.5);g.add(l);m.lumFeu=l}catch(e){}
 // la lune du ciel (jour-nuit.js) est vue depuis la place dans la direction (-50, 75, -100) : nuages et lune de secours sont posés sur cette ligne, derrière la tour
 m.lune=tp(g,SPH,'#f4f0d8',X+6.9,19.4,Z-2.7,1.3,1.3,1.3,{emi:'#c8c4a8'});m.nuages=[];for(let k=0;k<4;k++)m.nuages.push(tp(g,SPH,'#e8ecf4',X+6.6+k*.9,17.5+(k%2)*.45,Z-.5,1,.55,.5));
 const luneCiel=()=>typeof ENV!=='undefined'&&ENV.moon&&ENV.moon.visible===true;
 m.anim.push(t=>{const q=F().mlQ||0,fin=q>=3;m.feu.visible=!fin&&!m.revele;m.lune.visible=(fin||!!m.revele)&&!luneCiel();if(!m.revele)m.nuages.forEach(n=>{n.visible=!fin});
  if(!fin&&!m.revele){m.feu.scale.set(1.1+Math.sin(t*7)*.08,.8+Math.sin(t*9+1)*.1,1.1);if(m.lumFeu){m.lumFeu.intensity=1.3+Math.sin(t*11)*.25;m.lumFeu.color&&m.lumFeu.color.set&&m.lumFeu.color.set('#ff6a2a')}}
  else if(m.lumFeu){m.lumFeu.intensity=.7;m.lumFeu.color&&m.lumFeu.color.set&&m.lumFeu.color.set('#cfd8ff')}});
 // la caserne, l'école de carillon, les maisons
 bigBuilding(g,m,14,1,5,4,'#c8a070','#7a2a22',16,'POMPIERS','#d8232a','#ffffff');m.doors['16,4']=mlCaserne;
 house(g,m,20,1,4,4,'#e8dcc4','#3a4a5a',21);m.doors['21,4']=mlCarillon;sg(m,23,5,"ÉCOLE DE CARILLON — Exercice du jour, à jouer de mémoire : SOL · MI · DO. (Pas DO · MI · SOL. Ça, c'est pour les débutants.)",false);
 house(g,m,6,15,4,3,'#d8c4a4','#3a3a42',7);m.doors['7,17']=async()=>say('',"Une maison de Malines. Sur la porte, un autocollant : « Ici vit un Maneblusser fier de l'être ».");
 house(g,m,13,15,4,3,'#b9563c','#33363f',14);m.doors['14,17']=async()=>say('Brasserie du Coq',"« Le Coq de Malines » : on y sert des sirops, des gaufres et des asperges de Malines (c'est la saison, toute l'année, ici).");
 // la pompe et l'Opsinjoorke
 add(g,new THREE.CylinderGeometry(.2,.24,1.2,8),'#3a5a4a',X+13,.6,Z+10,{ol:.02});box(g,.6,.08,.08,X+13.3,1.1,Z+10,'#3a5a4a',{ol:false});box(g,.7,.3,.5,X+13,.15,Z+10.5,'#8a8a8a',{ol:.02});setSolid(m,13,10);m.signs['13,10']=mlPompe;
 {const dr=box(g,1.6,.06,1.2,X+19,.9,Z+12,'#f4f4f4',{ol:.02});const p=new THREE.Group();g.add(p);tp(p,SPH,'#d8232a',0,.25,0,.16,.22,.12);tp(p,SPH,'#f3cfa8',0,.55,0,.1,.1,.1);m.poupee=p;setSolid(m,19,12);m.signs['19,12']=opsinjoorke;
  m.anim.push(t=>{const k=(t*.6)%1,h=Math.abs(Math.sin(k*PI))*2.4;p.position.set(X+19,1+h,Z+12);p.rotation.z=k*PI*4;dr.position.y=.9-(h<.2?.08:0)})}
 for(const[x,z]of[[18,11],[20,11],[18,13],[20,13]])npc(m,'boy',x,z,x<19?'right':'left',opsinjoorke);
 for(const[x,z]of[[5,6],[23,6],[5,14],[23,14]])lamp(g,m,x,z);
 sg(m,21,9,"MALINES — Grand-Place · Tour Saint-Rombaut (97 m, et il en manque la moitié) · École de carillon · Pompiers.",true);
 m.grassRate=.12;m.wildAt=()=>{const L=qLv(-6);return[['pigeolet',L,L+1,30],['moulinet',L,L+1,25],['hannetonne',L,L+2,25],['lucinelle',L+1,L+2,20]]};
 for(let z=9;z<=11;z++)m.steps[(W-1)+','+z]=()=>goMap(ROUTE4,1,11,'right');arrows(m,[[W-1,9],[W-1,10],[W-1,11]],'right');
 m.jef=npc(m,'agent',12,7,'up',mlJefTalk);npc(m,'granny',16,9,'left',async()=>say('Mamy Fien',F().mlQ===3?"Eh oui, ma petite… on a voulu éteindre la lune. Et on recommencerait ! Au moins, on aura essayé.":"Le veilleur Jef crie « au feu » toutes les nuits. Un jour, il aura raison. Ce n'est pas aujourd'hui, à mon avis."))}
async function mlJefTalk(){const f=F(),N='Veilleur Jef';
 if(f.mlQ===3)return say(N,"Ne me parle plus jamais de la lune. …Bon, d'accord, elle était belle, ce soir-là.");
 if(f.mlQ===2)return mlFin();
 if(f.mlQ===1)return say(N,`Vite ! La brigade : ${mlTaches()}/3. Le chef Pol dort à la caserne, les seaux se remplissent à la pompe, et la grande échelle est chez la carillonneuse !`);
 await say(N,"AU FEU ! AU FEU ! Regarde, là-haut, en haut de la tour Saint-Rombaut ! Ça rougeoie ! Ça brûle !");
 const c=await choose(N,"Il faut sauver la tour ! Tu nous aides ?",['On éteint ce feu !','Tu es sûr que c’est un feu ?']);
 if(c===1)await say(N,"Évidemment que j'en suis sûr ! Je suis veilleur depuis trente ans ! …Vingt-neuf, si on compte pas l'année où j'ai dormi.");
 f.mlQ=1;sfx(660,.1);setObj();await say(N,"Réveille le chef Pol à la caserne, remplis les seaux à la pompe, et va chercher la grande échelle chez la carillonneuse. VITE !")}
async function rombautPorte(){return say('Tour Saint-Rombaut',F().mlQ===3?"La tour, sous la lune. 514 marches jusqu'en haut. Le carillon sonne un air tranquille.":"La porte de la tour est fermée à clé. Tout en haut, la lueur orange danse. Ça sent… rien du tout. Bizarre, pour un incendie.")}
async function mlCaserne(){const f=F();if(f.mlQ!==1||f.mlA)return say('Caserne des pompiers',f.mlA?"La caserne est vide : tout le monde est prêt sur la place.":"La caserne des pompiers de Malines. Le camion brille, les casques sont alignés. Personne ne bouge.");
 await say('',"Derrière la porte : « RRRRRONNNN… pshhhh… RRRRRONNNN… » Le chef Pol dort comme une souche.");
 const c=await choose('',"Comment le réveiller ?",['Frapper très fort','Sonner la cloche d’alarme']);
 if(c===1){sfx(1200,.15,'square',.08);await sleep(150);sfx(1200,.15,'square',.08)}else{sfx(120,.1,'square',.12);await sleep(120);sfx(120,.1,'square',.12)}
 await say('Chef Pol',"Hein ?! Quoi ?! Au feu ? La tour ? J'arrive ! …Où est mon casque ? Ah, il est sur ma tête. J'arrive !");mlTache('A')}
async function mlPompe(){const f=F();if(f.mlQ!==1||f.mlB)return say('',f.mlB?"La pompe a donné tout ce qu'elle pouvait. Elle grince, épuisée.":"Une vieille pompe à eau en fonte. Elle grince quand on l'actionne. Elle grince aussi quand on ne l'actionne pas.");
 await say('',"Tu pompes, tu pompes… Couic, couic, couic… Six seaux pleins à ras bord !");for(let k=0;k<3;k++){sfx(300+k*60,.1,'triangle',.05);await sleep(120)}mlTache('B')}
async function mlCarillon(){const f=F(),N='Carillonneuse Lies';if(f.mlQ!==1||f.mlC)return say(N,f.mlC?"Rapporte-moi l'échelle quand vous aurez fini ! Elle sert à accorder les cloches.":"Le carillon de Saint-Rombaut a 49 cloches. Je les connais toutes par leur prénom. La plus grosse s'appelle Salvator. Elle a mauvais caractère.");
 await say(N,"La grande échelle ? Je te la prête si tu me joues l'exercice du jour. De mémoire, hein ! Trois notes.");
 const NOTES=['DO','MI','SOL'],ok=[2,1,0];for(let k=0;k<3;k++){const c=await choose(N,`Note ${k+1} :`,NOTES);sfx([262,330,392][c],.4,'sine',.07);if(c!==ok[k])return say(N,"Aïe, aïe, aïe. Ce n'est pas ça du tout. Va relire le panneau, à côté de la porte, et reviens.")}
 await say(N,"Sol, mi, do ! Parfait ! Tiens, l'échelle. Elle fait dix mètres. Ne la plie pas, elle ne se plie pas.");mlTache('C')}
async function opsinjoorke(){return say('Les lanceurs',"Un, deux, trois… OPSINJOORKE ! On lance la poupée dans le drap depuis des siècles. Elle s'appelle Op-Sinjoorke. Elle adore ça. Enfin, on suppose.")}
async function mlFin(){const f=F(),m=MALINES,X=m.ox,Z=m.oz,tmp=[];
 await qCine(async()=>{qShot([X+17,5,Z+17],[X+10,6,Z+3]);await say('Veilleur Jef',"Tout le monde est là ? Seaux, échelle, chef ? EN AVANT !",{auto:2000});
  for(const[k,x]of[['miner',9],['agent',10],['agent',11]]){const c=await tempChar(k,x,9,'up');tmp.push(c)}await Promise.all(tmp.map((c,i)=>moveTo(c,[[9+i,5]])));
  const ech=box(m.group,.5,1,.12,X+11.6,.5,Z+4.7,'#8a6a3a',{ol:.02});await tween(1200,q=>{ech.scale.y=1+q*10;ech.position.y=(1+q*10)/2});
  qShot([X+15,6,Z+11],[X+9.5,11,Z+3]);await say('Chef Pol',"Seaux ! Un, deux, trois… À L'EAU !",{auto:1600});
  for(let v=0;v<3;v++){const gs=[];for(let k=0;k<5;k++)gs.push(tp(m.group,SPH,'#6ab0ff',X+11.6,1,Z+4.8,.12,.12,.12,{emi:'#2a6aaa'}));sfx(600,.2,'sawtooth',.03);
   await tween(700,q=>gs.forEach((s,k)=>{s.position.set(X+11.6-q*(1.5+k*.3),1+q*11+Math.sin(q*PI)*1.5,Z+4.8-q*(1+k*.2))}));gs.forEach(s=>m.group.remove(s))}
  await say('Chef Pol',"Ça… ça ne s'éteint pas ! C'est un feu magique ?!",{auto:1800});
  m.revele=1;const n0=m.nuages.map(n=>n.position.x);qShot([X+15.4,6.6,Z+14.4],[X+9.5,13.5,Z+2.5]);
  await tween(1800,q=>{m.nuages.forEach((n,k)=>{n.visible=true;n.position.x=n0[k]+q*(k<2?-6:6)});m.lune.position.y=17.9+q*1.5});m.nuages.forEach(n=>n.visible=false);
  sfx(523,.6,'sine',.05);await say('',"Un nuage s'écarte… et la lune apparaît, ronde et blanche, juste derrière la tour. La « flamme », c'était son reflet dans les vitraux.",{auto:3000});
  await say('Chef Pol',"…C'est la lune.",{auto:1400});await say('Veilleur Jef',"…On a voulu éteindre la lune.",{auto:1600});
  for(const n of[392,330,392,523])sfx(n,.18,'triangle',.05),await sleep(150);
  await say('Veilleur Jef',"Bon. Ne le dites à personne. Surtout pas à ceux d'Anversaille.",{auto:2400});
  tmp.forEach(c=>killTemp(c));tmp.length=0;m.group.remove(ech);
  await say('',"Le lendemain, toute la Belgique était au courant. Depuis, on appelle les gens de Malines les « Maneblussers » : les éteigneurs de lune. Et ils en sont fiers.",{auto:3600})});
 tmp.forEach(c=>killTemp(c));m.revele=0;f.mlQ=3;give('megalumi');give('supersirop',2);S.money+=3000;toast('money','+3 000 €');unlock('maneblus');setObj();saveGame();await banner('Quête terminée','Les Éteigneurs de Lune',2400)}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildMalines();qdLinks8()}catch(e){console.error('quartiers8',e)}return r}}
function qdLinks8(){
 try{const n=(typeof WMN!=='undefined'?WMN:[]).find(q=>q.maps&&q.maps.includes('route4'));if(n&&!n.maps.includes('malines'))n.maps.push('malines');if(typeof RESPAWN!=='undefined')RESPAWN.malines=RESPAWN.route4||['brux']}catch(e){console.error(e)}
 if(ROUTE4){for(let z=10;z<=12;z++)ROUTE4.steps['0,'+z]=()=>goMap(MALINES,24,10,'left');const t=freeTile(ROUTE4,[[3,9],[4,9],[2,9],[3,13],[4,13]]);if(t)sg(ROUTE4,t[0],t[1],"← MALINES · Grand-Place · Tour Saint-Rombaut",false)}}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.mlQ)Q.push({html:`<span class="grow">${f.mlQ===3?'✅':'▫️'} <b>Les Éteigneurs de Lune</b><br><small>${f.mlQ===3?'Malines a voulu éteindre la lune. Tu étais là.':f.mlQ===2?'Retourne voir le veilleur Jef sur la Grand-Place de Malines.':`Brigade : ${mlTaches()}/3 (chef Pol à la caserne, seaux à la pompe, échelle chez la carillonneuse).`}</small></span>`});return Q}}
