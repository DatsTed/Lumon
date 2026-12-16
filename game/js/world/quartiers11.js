/* ---- v4.4 : la Route 3 s'ouvre vers le sud — WATERLOO ----
   La Butte du Lion (226 marches, un lion de fonte au sommet qui regarde vers le sud), le Panorama de la bataille (une rotonde
   explorable : la toile circulaire et son « faux terrain »), le camp des reconstitueurs.
   Quête « Le bicorne de l'Empereur » : un Lionbutte a volé le chapeau de Gérard, comptable la semaine et Empereur un week-end par an.
   Il faut monter les 226 marches en moins de 30 secondes pour le rattraper au sommet. */
let WATERLOO=null,WLPANO=null,WLMARCHES=null,WLSOMMET=null;
Object.assign(ACH,{bicorne:['Grognard',"Rendre son bicorne à l'Empereur de Waterloo"]});
CH.empereur={skin:'#f0d0b0',hair:'#3a2a1a',hs:'mid',shirt:'#2a3a6a',pants:'#f0f0e8',boots:'#1a1a1a'};
CH.empereurC=Object.assign({},CH.empereur,{hat:'bicorne',hatC:'#1a1a22'});
CH.grognard={skin:'#e8c4a0',hair:'#5a3a22',hs:'mid',beard:1,beardC:'#5a3a22',hat:'bicorne',hatC:'#1a1a22',shirt:'#2a3a7a',pants:'#f0f0e8',boots:'#1a1a1a'};
const WL_LIMITE=30;
function wlLion(g,x,y,z,s){const L=new THREE.Group();L.position.set(x,y,z);L.scale.setScalar(s);g.add(L);const C='#3a3a42';
 tp(L,SPH,C,0,.45,0,.32,.3,.55);tp(L,SPH,C,0,.82,.42,.3,.3,.28);tp(L,SPH,shade(C,-.05),0,.8,.34,.38,.38,.22);tp(L,SPH,C,0,.74,.66,.12,.1,.1);
 for(const[a,b]of[[-.2,.3],[.2,.3],[-.2,-.35],[.2,-.35]])tp(L,CYL,C,a,.2,b,.08,.4,.08);const q=add(L,new THREE.CylinderGeometry(.03,.05,.6,5),C,0,.55,-.6,{ol:false});q.rotation.x=-1;
 tp(L,SPH,C,.24,.5,.62,.13,.1,.16);return L}
function wlBicorne(g,x,y,z,s=1){const b=new THREE.Group();b.position.set(x,y,z);b.scale.setScalar(s);g.add(b);tp(b,SPH,'#1a1a22',0,0,0,.5,.19,.13);tp(b,SPH,'#c8232a',0,0,.12,.06,.06,.02,{ol:false});return b}
function buildWaterloo(){
 // ---- la plaine, la Butte, le Panorama, le camp
 {const W=30,H=26,m=WATERLOO=makeMap('waterloo',W,H,10400,0,'route'),g=m.group,T=grid(W,H),X=m.ox,Z=m.oz;
  treesRim(T,W,H,(x,z)=>z===0&&x>=14&&x<=16);
  rect(T,14,0,16,1,'#');rect(T,3,2,26,3,'#');rect(T,3,2,4,18,'#');rect(T,25,2,26,18,'#');rect(T,3,17,26,18,'#');rect(T,11,15,13,16,'#');rect(T,20,13,22,16,'#');
  rect(T,1,5,2,15,'g');rect(T,27,5,28,15,'g');rect(T,5,22,24,23,'g');terrain(m,T);
  // la Butte du Lion : un cône d'herbe, l'escalier, le lion
  for(let z=3;z<=15;z++)for(let x=6;x<=18;x++)if(Math.hypot(x-12,z-9)<=5.2)setSolid(m,x,z);
  add(g,new THREE.CylinderGeometry(1.1,5.5,7.2,28),'#6fae4a',X+12,3.6,Z+9,{th:.02});
  {const s=box(g,.95,.14,8.3,X+12,3.65,Z+12.15,'#b8a890',{ol:.02});s.rotation.x=1.04;for(const d of[-.55,.55]){const r=box(g,.06,.1,8.3,X+12+d,3.9,Z+12.15,'#2a2a2a',{ol:false});r.rotation.x=1.04}}
  box(g,1.1,.8,1.1,X+12,7.6,Z+9,'#8a8478',{ol:.02});wlLion(g,X+12,8,Z+9,1.15);
  m.doors['12,14']=wlEscalier;m.signs['11,14']=m.signs['13,14']="La Butte du Lion : une colline faite à la main, avec la terre du champ de bataille. 226 marches jusqu'au lion. Il n'y a pas d'ascenseur. Il n'y en aura jamais.";
  // le Panorama : une rotonde
  for(let z=8;z<=12;z++)for(let x=19;x<=23;x++)if(Math.hypot(x-21,z-10)<=2.3)setSolid(m,x,z);
  add(g,new THREE.CylinderGeometry(2.4,2.4,2.4,24),'#efe6d4',X+21,1.2,Z+10,{th:.03});add(g,new THREE.ConeGeometry(2.7,1,24),'#8a7a6a',X+21,2.9,Z+10,{th:.02});
  box(g,.9,1.4,.2,X+21,.7,Z+12.35,'#5a3a22',{ol:.02});box(g,1.8,.3,.25,X+21,1.6,Z+12.4,'#c8232a',{ol:.02});m.doors['21,12']=()=>goMap(WLPANO,6,11,'up');
  // le camp des reconstitueurs
  for(const[x,z]of[[6,19],[9,19]]){add(g,new THREE.ConeGeometry(.9,1.6,4),'#f0ece0',X+x+.5,.8,Z+z+.5,{th:.02}).rotation.y=PI/4;setSolid(m,x,z);setSolid(m,x+1,z);setSolid(m,x,z+1);setSolid(m,x+1,z+1)}
  {const c=new THREE.Group();c.position.set(X+19,0,Z+19.5);g.add(c);for(const s of[-.35,.35])add(c,new THREE.CylinderGeometry(.32,.32,.08,12),'#5a3a22',s,.32,0,{ol:.02}).rotation.z=PI/2;const t=add(c,new THREE.CylinderGeometry(.12,.16,1.2,10),'#2a2a2e',0,.5,-.3,{ol:.02});t.rotation.x=-1.2;setSolid(m,19,19)}
  m.signs['19,19']="Un canon de la reconstitution. Il ne tire que de la fumée. Et des confettis, le dimanche.";
  m.fumees=[];for(let k=0;k<6;k++){const f=tp(g,SPH,'#f4f4f4',X+19,.8,Z+19,.3,.3,.3);f.visible=false;m.fumees.push(f)}
  m.gerard=npc(m,'empereur',15,19,'up',wlGerard);m.gerardC=npc(m,'empereurC',15,19,'up',wlGerard);
  npc(m,'grognard',13,19,'right',async()=>say('Grognard Luc',F().wlQ>=3?"Vive l'Empereur ! …Enfin, vive Gérard. Il a retrouvé son chapeau, il est de meilleure humeur.":"Sans son bicorne, l'Empereur refuse de commencer la reconstitution. Et nous, on attend. En uniforme de laine. En plein soleil."));
  npc(m,'grognard',17,19,'left',async()=>say('Grognarde Hélène',"Je suis infirmière, à la vraie vie. Ici, je joue un tambour. Je ne sais pas jouer du tambour. Personne n'a remarqué."));
  npc(m,'scout',24,4,'down',async()=>say('Guide du champ de bataille',"Tout ce que tu vois là, c'était un champ de bataille, il y a plus de deux cents ans. Aujourd'hui, c'est un champ de betteraves. Les betteraves ont gagné."));
  sg(m,17,1,"WATERLOO — La Butte du Lion (226 marches) · Le Panorama de la bataille · Le camp de la reconstitution",true);
  m.grassRate=.12;m.wildAt=()=>{const L=qLv(-6);return[['lionbutte',L,L+2,30],['houblin',L,L+1,25],['betterabe',L,L+1,25],['gilloche',L,L+1,20]]};
  for(let x=14;x<=16;x++)m.steps[x+',0']=()=>goMap(ROUTE3,21,16,'up');arrows(m,[[14,0],[15,0],[16,0]],'up');
  m.anim.push(()=>{const fin=(F().wlQ||0)>=3;qShowNpc(m.gerard,!fin);qShowNpc(m.gerardC,fin)})}
 // ---- le Panorama, dedans : la toile circulaire et le faux terrain
 {const m=WLPANO=room('wlpano',13,13,10500,'W','#efe6d4',()=>goMap(WATERLOO,21,13,'down')),g=m.group,X=m.ox,Z=m.oz;
  const toile=(x,z,w,ry)=>{const p=new THREE.Group();p.position.set(x,0,z);p.rotation.y=ry;g.add(p);box(p,w,1.3,.06,0,2.25,0,'#a8b4c0',{ol:false});box(p,w,.7,.07,0,1.25,0,'#c8c0b0',{ol:false});box(p,w,.6,.07,0,.55,0,'#8a7a5a',{ol:false});
   for(let k=0;k<Math.floor(w*2.2);k++){const u=-w/2+.3+k*.45,h=.25+((k*7)%3)*.08;box(p,.16,h,.03,u,.95+h/2+((k*3)%2)*.15,.06,k%3?'#2a3a6a':'#c8232a',{ol:false});if(k%4===0)tp(p,SPH,'#e8e8e8',u+.2,1.7,.06,.3,.18,.02,{ol:false})}};
  toile(X+6,Z+.55,11,0);toile(X+.55,Z+6,11,PI/2);toile(X+11.45,Z+6,11,-PI/2);
  for(let z=1;z<12;z++)for(let x=1;x<12;x++){const d=Math.hypot(x-6,z-6);if(d>2.3&&!(x===6&&z>=8)){setSolid(m,x,z);if((x+z*3)%5===0)box(g,.6,.25+((x*z)%3)*.12,.6,X+x,.15,Z+z,(x+z)%2?'#7a6a4a':'#5a4a32',{ol:.02})}}
  add(g,new THREE.TorusGeometry(2.3,.05,6,32),'#5a3a22',X+6,.75,Z+6,{ol:false}).rotation.x=PI/2;tp(g,CYL,'#5a3a22',X+6,1.4,Z+6,.08,2.8,.08);add(g,new THREE.ConeGeometry(1.6,.5,16),'#c8232a',X+6,2.9,Z+6,{th:.02});
  const S0={'4,4':"Des cavaliers en cuirasse chargent sous la fumée. Leurs chevaux sont si bien peints qu'on croit les entendre.",'8,4':"Une ferme au toit percé, et des soldats derrière un mur. La toile fait cent dix mètres de long et douze de haut. Peinte en 1912.",
   '3,6':"Au premier plan, le « faux terrain » : de la vraie terre, une roue cassée, un tambour. On ne voit pas où il s'arrête et où la peinture commence.",'9,6':"Des carrés de soldats en rouge, serrés comme des sardines. Le peintre a mis trois ans à tous les dessiner.",
   '4,8':"Un tambour crevé dans le faux terrain. Le panneau dit : « Ne pas toucher. » Tu ne touches pas.",'8,8':null};
  for(const[k,t]of Object.entries(S0))m.signs[k]=t||wlPeint;
  npc(m,'granny',5,7,'right',async()=>{const f=F();if(f.wlPeint)return say('Guide Adèle',"Tu l'as trouvé, le petit lion du peintre ! Peu de visiteurs le voient. Ils regardent tous les chevaux.");
   return say('Guide Adèle',"Bienvenue au Panorama ! Tu es au milieu de la bataille, comme en 1815. Le peintre a caché un petit lion quelque part dans la toile. Une signature. Tu le trouveras ?")})}
 // ---- les 226 marches
 {const W=7,H=34,m=WLMARCHES=makeMap('wlmarches',W,H,10600,0,'route'),g=m.group,T=grid(W,H),X=m.ox,Z=m.oz;
  for(let z=0;z<H;z++)for(let x=0;x<W;x++)T[z][x]=x>=2&&x<=4?'c':'g';m.room=1;terrain(m,T);delete m.room;   // pas de sol ni d'arbres autour : on est sur la pente
  for(let z=0;z<H;z++)for(const x of[0,1,5,6])setSolid(m,x,z);for(const x of[2,4])setSolid(m,x,0);setSolid(m,3,0);
  for(let k=0;k<64;k++)box(g,2.8,.05,.08,X+3,.06,Z+.6+k*.5,'#8a7a62',{ol:false});for(const x of[1.55,4.45])box(g,.06,.06,H-1,X+x,.85,Z+H/2,'#2a2a2a',{ol:false});
  for(let z=2;z<H;z+=4)for(const x of[1.55,4.45])box(g,.08,.85,.08,X+x,.42,Z+z,'#2a2a2a',{ol:false});
  box(g,140,.2,140,X+3,-9,Z+17,'#7cb85a',{ol:false});for(let k=0;k<26;k++)box(g,8+(k%3)*4,.1,6+(k%4)*3,X+3-60+(k*37)%120,-8.85,Z+17-60+(k*53)%120,['#c8b45a','#9ac85a','#6a9a3a','#b89a6a'][k%4],{ol:false});
  box(g,1.2,1,.3,X+3,.5,Z+.4,'#8a8478',{ol:.02});m.doors['3,0']=wlSommetArrivee;
  for(let x=2;x<=4;x++)m.steps[x+','+(H-1)]=()=>goMap(WATERLOO,12,15,'down');
  m.hook=(x,z)=>{const n=Math.max(0,Math.min(226,Math.round((H-2-z)/(H-3)*226)));if(z%6===2&&z<H-2){const f=F(),t=m.t0?Math.max(0,WL_LIMITE-Math.floor((performance.now()-m.t0)/1000)):null;toast('team',`Marche ${n} / 226`+(t!==null?` · ${t} s`:''))}return null};
  m.anim.push(()=>{const f=F(),on=f.wlQ===1&&!f.wlSom&&!!m.t0;if(on&&!m.course){m.course=monModel('lionbutte');m.course.g.scale.setScalar(MSCALE.lionbutte||1);m.course.g.rotation.y=PI;g.add(m.course.g);wlBicorne(m.course.g,0,1.15,0,.7)}
   if(!m.course)return;m.course.g.visible=on;if(on){const k=Math.min(1,(performance.now()-m.t0)/1000/WL_LIMITE);m.course.g.position.z=Z+28-k*27}})}
 // ---- le sommet : le lion, le panorama, et le voleur
 {const W=9,H=9,m=WLSOMMET=makeMap('wlsommet',W,H,10700,0,'route'),g=m.group,T=grid(W,H,'c'),X=m.ox,Z=m.oz;m.room=1;terrain(m,T);delete m.room;   // pas de sol ni d'arbres autour : on est au sommet
  for(let k=0;k<W;k++){setSolid(m,k,0);setSolid(m,0,k);setSolid(m,W-1,k);if(k!==4)setSolid(m,k,H-1)}
  for(let k=0;k<=8;k+=.5){for(const[a,b]of[[k,0],[k,8],[0,k],[8,k]])box(g,.06,.7,.06,X+a,.35,Z+b,'#2a2a2a',{ol:false})}for(const[a,b,w,d]of[[4,0,8,.06],[4,8,8,.06],[0,4,.06,8],[8,4,.06,8]])box(g,w,.06,d,X+a,.72,Z+b,'#2a2a2a',{ol:false});
  add(g,new THREE.CylinderGeometry(5.6,42,41,32),'#6fae4a',X+4,-20.6,Z+4,{ol:false});box(g,420,.2,420,X+4,-41.2,Z+4,'#7cb85a',{ol:false});
  for(let k=0;k<40;k++)box(g,14+(k%3)*8,.1,10+(k%4)*6,X+4-170+(k*67)%340,-41,Z+4-170+(k*89)%340,['#c8b45a','#9ac85a','#6a9a3a','#b89a6a'][k%4],{ol:false});
  box(g,1.3,1.5,1.3,X+4,.75,Z+3,'#8a8478',{ol:.02});wlLion(g,X+4,1.5,Z+3,1.6);setSolid(m,4,3);
  m.signs['4,3']="Le lion de fonte regarde vers le sud, d'où venait l'armée de l'Empereur. Il pèse vingt-huit tonnes. Il a l'air de s'ennuyer un peu.";
  for(const[k,t]of[['0,4',"À l'ouest : une vieille ferme fortifiée, au bout d'une allée d'arbres. On dit que ses murs se souviennent de tout."],['8,4',"À l'est : des champs, des champs, et une autoroute. Les champs étaient là avant."],['4,0',"Au nord : Bruxellia, au loin. Par beau temps, on devine l'Atomilum."]])m.signs[k]=t;
  m.steps['4,8']=()=>goMap(WLMARCHES,3,1,'down');
  setSolid(m,6,3);m.signs['6,3']=wlVoleur;
  m.anim.push(t=>{const q=F().wlQ||0,v=q===1;if(v&&!m.voleur){m.voleur=monModel('waterlion');m.voleur.g.position.set(X+6,.1,Z+3);m.voleur.g.scale.setScalar(1.1*(MSCALE.waterlion||1));m.voleur.g.rotation.y=-PI/2;g.add(m.voleur.g);wlBicorne(m.voleur.g,0,1.5,0,.8)}if(!m.voleur)return;m.voleur.g.visible=v;m.voleur.g.position.y=.1+(v?Math.abs(Math.sin(t*3))*.12:0)})}}
async function wlGerard(){const f=F(),N=f.wlQ>=3?'L’Empereur':'Gérard, « l’Empereur »';
 if(f.wlQ>=3)return say(N,"Chaque année, je perds la bataille. Mais cette année, je l'ai perdue avec mon chapeau. C'est ce qui compte.");
 if(f.wlQ===2)return wlFin();
 if(f.wlQ===1)return say(N,"Le Lionbutte est en haut de la Butte, avec mon bicorne. 226 marches. Il faut être rapide : quand il te voit arriver de loin, il redescend par l'autre côté.");
 await say(N,"Halte ! …Pardon. Je m'appelle Gérard, je suis comptable. Mais un week-end par an, je suis l'Empereur.");
 await say(N,"Catastrophe : un Lionbutte m'a volé mon bicorne ! Il est monté tout en haut de la Butte. Sans bicorne, pas d'Empereur. Et sans Empereur, pas de reconstitution.");
 const c=await choose(N,"Tu me le rapportes ?",['Oui, mon Empereur !','Pas maintenant']);
 if(c!==0)return say(N,"Bon. Je vais m'asseoir. Les Empereurs ont le droit de s'asseoir.");
 f.wlQ=1;sfx(660,.1);setObj();await say(N,"En avant ! L'escalier est au pied de la Butte. Monte vite : moins de trente secondes, sinon il file. Les Lionbutte sont très sportifs.")}
async function wlEscalier(){const f=F(),m=WLMARCHES;m.t0=0;
 if(f.wlQ===1&&!f.wlSom){await say('',"Là-haut, une petite silhouette avec un bicorne sur la tête… Le Lionbutte ! Il grimpe déjà. Vite !");await goMap(WLMARCHES,3,32,'up');m.t0=performance.now();toast('team',`226 marches · ${WL_LIMITE} secondes !`);return}
 return goMap(WLMARCHES,3,32,'up')}
async function wlSommetArrivee(){const f=F(),m=WLMARCHES;
 if(f.wlQ===1&&!f.wlSom&&m.t0){const s=(performance.now()-m.t0)/1000;m.t0=0;
  if(s>WL_LIMITE){await say('',`Trop tard (${Math.round(s)} secondes) ! Le Lionbutte t'a vu arriver : il a dévalé l'autre versant avec le bicorne. Il remontera… Redescends et réessaie.`);return goMap(WATERLOO,12,15,'down')}
  f.wlSom=1;await goMap(WLSOMMET,4,7,'up');await say('',`${Math.round(s)} secondes : record de la journée ! Au sommet, le Lionbutte a évolué en Waterlion pour défendre son trésor. Il ne lâchera pas le bicorne sans se battre !`);return wlVoleur()}
 return goMap(WLSOMMET,4,7,'up')}
async function wlVoleur(){const f=F();if(f.wlQ!==1)return;
 if(!f.wlSom)return say('',"Le Waterlion te regarde de haut. Il garde le bicorne entre ses pattes.");
 if(!alive().length)return say('',"Tes Lumons sont épuisés. Le Waterlion garde le bicorne entre ses pattes. Reviens quand ils seront soignés.");
 const r=await battle({wild:mkMon('waterlion',qLv(-3))});S.dex.seen.waterlion=1;
 if(r==='lose'||r==='run')return say('',"Le Waterlion rugit, le bicorne entre les dents. Il t'attend au sommet.");
 f.wlQ=2;f.wlCap=r==='caught'?1:0;setObj();saveGame();
 await say('',(r==='caught'?"Le Waterlion a rejoint ton équipe ! ":"Le Waterlion s'enfuit en bondissant de marche en marche. ")+"Le bicorne est resté par terre, à côté du lion de fonte. Rapporte-le à l'Empereur !")}
async function wlPeint(){const f=F();if(f.wlPeint)return say('',"Le petit lion peint, caché entre deux cavaliers. Une signature du peintre.");
 f.wlPeint=1;give('superlumi');saveGame();await say('',"Là ! Entre deux cavaliers, tout petit : un lionceau peint, qui regarde vers le sud. La signature secrète du peintre ! Tu ramasses une Super Lumisphère oubliée sur la rambarde.")}
async function wlFin(){const f=F(),m=WATERLOO,X=m.ox,Z=m.oz;
 await qCine(async()=>{try{qShot([X+12.4,2.7,Z+16.3],[X+15.4,1,Z+19.2]);await say('Gérard, « l’Empereur »',"Mon bicorne ! Tu l'as retrouvé ! …Ah, il est un peu mâchouillé. C'est la guerre.",{auto:2600});
   f.wlQ=3;await say('L’Empereur',"Grognards ! À vos places ! Que la reconstitution commence !",{auto:2200});
   qSlowCam([X+12,3.6,Z+14.6],[X+18,1,Z+19],.012);
   for(let k=0;k<3;k++){sfx(70,.5,'sawtooth',.08);m.fumees.forEach((p,i)=>{p.visible=true;p.position.set(X+19+i*.35,.8+i*.18,Z+18.8-i*.25);p.scale.setScalar(.3)});
    await tween(700,q=>m.fumees.forEach((p,i)=>{p.scale.setScalar(.3+q*(.6+i*.12));p.position.y=.8+i*.18+q*.8}));m.fumees.forEach(p=>{p.visible=false})}
   await say('L’Empereur',"…Et comme chaque année, je perds. Mais avec mon chapeau ! Merci, jeune dresseur. Tiens, ta solde.",{auto:3000})}finally{m.fumees.forEach(p=>{p.visible=false})}});
 give('megalumi');give('supersirop',2);S.money+=3000;toast('money','+3 000 €');unlock('bicorne');setObj();saveGame();await banner('Quête terminée',"Le bicorne de l'Empereur",2400)}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildWaterloo();qdLinks11()}catch(e){console.error('quartiers11',e)}return r}}
function qdLinks11(){const ids=['waterloo','wlpano','wlmarches','wlsommet'];
 try{const n=(typeof WMN!=='undefined'?WMN:[]).find(q=>q.maps&&q.maps.includes('route3'));if(n)for(const id of ids)if(!n.maps.includes(id))n.maps.push(id);if(typeof RESPAWN!=='undefined')for(const id of ids)RESPAWN[id]=RESPAWN.route3||['brux']}catch(e){console.error(e)}
 if(ROUTE3){for(let x=20;x<=22;x++)ROUTE3.steps[x+',17']=()=>goMap(WATERLOO,15,1,'down');const t=freeTile(ROUTE3,[[19,15],[23,15],[19,14],[23,14]]);if(t)sg(ROUTE3,t[0],t[1],"↓ WATERLOO · La Butte du Lion · Le Panorama",false)}}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.wlQ)Q.push({html:`<span class="grow">${f.wlQ===3?'✅':'▫️'} <b>Le bicorne de l'Empereur</b><br><small>${f.wlQ===3?'Gérard a retrouvé son bicorne. La reconstitution a eu lieu (il a perdu, comme d’habitude).':f.wlQ===2?'Rapporte le bicorne à Gérard, au camp de la reconstitution.':f.wlSom?'Au sommet de la Butte, le Waterlion garde le bicorne.':'Monte les 226 marches de la Butte du Lion en moins de 30 secondes.'}</small></span>`});return Q}}
