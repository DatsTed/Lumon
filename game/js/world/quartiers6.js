/* ---- v3.9 : la Route 2 s'ouvre vers l'est — L'ABBAYE DE VILLERÈS (ruines cisterciennes) ----
   Nef sans toit et sa rosace, cloître et son puits, réfectoire, crypte des abbés.
   Quête « Le chant de Frère Anselme » : un moine fantôme a perdu les trois pages de son chant ;
   on les retrouve (puits, cheminée, tombe de l'abbé gardée par un Gravenspectre) et il trouve enfin le repos. */
let RUINE=null,CRYPTE=null;
Object.assign(ACH,{anselme:['Requiem','Rendre son chant à Frère Anselme']});
CH.moine={skin:'#e8dccc',hair:'#d8d8d8',hs:'buzz',beard:1,beardC:'#e0e0e0',shirt:'#6a5440',pants:'#5a4632',boots:'#3a2a1e'};
function abPages(){const f=F();return(f.abP1?1:0)+(f.abP2?1:0)+(f.abP3?1:0)}
function abFantome(c){c.mats=[];try{c.g.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.55;o.material.depthWrite=false;if(o.material.color&&o.material.color.lerp)o.material.color.lerp(new THREE.Color('#bfe0ff'),.45);c.mats.push(o.material)}})}catch(e){}if(c.sh)c.sh.visible=false}
function buildAbbaye(){
 const W=26,H=20,m=RUINE=makeMap('ruine',W,H,9500,0,'route'),g=m.group,T=grid(W,H),X=m.ox,Z=m.oz;treesRim(T,W,H,(x,z)=>x===0&&z>=4&&z<=6);
 rect(T,0,4,8,6,'#');rect(T,9,3,22,7,'c');rect(T,12,8,13,8,'c');
 rect(T,9,9,17,9,'c');rect(T,9,17,17,17,'c');rect(T,9,9,9,17,'c');rect(T,17,9,17,17,'c');rect(T,18,13,22,13,'#');rect(T,21,13,23,14,'c');
 rect(T,2,12,6,17,'c');rect(T,1,8,7,10,'g');rect(T,19,9,24,11,'g');rect(T,19,15,24,18,'g');[[11,11],[15,11],[11,15],[15,15]].forEach(([x,z])=>T[z][x]='f');
 [[3,1],[6,1],[24,2],[24,7],[1,18],[24,13]].forEach(([x,z])=>T[z][x]='T');terrain(m,T);
 const PIERRE=['#a89c88','#9a8e7a','#b4a890'],mur=(x,z,h)=>{box(g,1,h,1,X+x,h/2,Z+z,PIERRE[(x*7+z*3)%3],{ol:.02});setSolid(m,x,z)};
 // la nef : murs en ruine de hauteurs inégales, façade, chevet et sa rosace
 for(let x=8;x<=23;x++){mur(x,2,1.2+((x*5)%7)*.45);if(x<12||x>13)mur(x,8,.45+((x*3)%3)*.25)}
 for(const z of[3,7]){mur(8,z,4.2);box(g,1,.5,1,X+8,4.45,Z+z,'#8a7e6a',{ol:.02})}box(g,1,.6,3.4,X+8,4.4,Z+5,'#9a8e7a',{ol:.02});
 for(let z=3;z<=7;z++)mur(23,z,z===5?2.2:4.6);
 {const r=add(g,new THREE.CylinderGeometry(1.15,1.15,.12,20),'#c84a5a',X+22.42,3.6,Z+5,{ol:.03,emi:'#3a1020'});r.rotation.z=PI/2;m.rosace=r;
  for(let k=0;k<8;k++){const a=k/8*PI*2,p=add(g,new THREE.CylinderGeometry(.24,.24,.14,10),['#3a6ad8','#f6c80f','#2a8a4a','#c84a9a'][k%4],X+22.34,3.6+Math.sin(a)*.7,Z+5+Math.cos(a)*.7,{ol:false,emi:'#202040'});p.rotation.z=PI/2}}
 for(const x of[11,14,17,20])for(const z of[3,7]){const casse=(x+z)%3===0,h=casse?1.4:3.6;add(g,new THREE.CylinderGeometry(.28,.32,h,10),'#b8ac98',X+x,h/2,Z+z,{ol:.02});if(!casse)add(g,new THREE.ConeGeometry(.42,.6,4),'#a89c88',X+x,h+.3,Z+z,{ol:.02});setSolid(m,x,z)}
 box(g,1.2,.9,.8,X+22,.45,Z+5,'#d8ccb4',{ol:.03});setSolid(m,22,5);box(g,.9,.06,.6,X+22,.93,Z+5,'#f4ecd8',{ol:false});
 m.signs['22,5']=async()=>say('',F().abQ===3?"L'autel. Quelqu'un y a déposé un bouquet de fleurs des champs. On croit entendre, très loin, une voix qui chante.":"L'autel de pierre, rongé par la mousse. Les cisterciens chantaient ici sept fois par jour, et la nuit aussi.");
 {const l=new THREE.PointLight('#ffb0c0',.6,8);l.position.set(X+21.5,3.4,Z+5);g.add(l);m.lumRos=l}
 // le cloître : arcades, jardin et puits
 for(const[x,z]of[[10,10],[10,12],[10,14],[10,16],[16,10],[16,12],[16,14],[16,16],[12,10],[14,10],[12,16],[14,16]]){add(g,new THREE.CylinderGeometry(.16,.18,1.8,8),'#c8bca8',X+x,.9,Z+z,{ol:.02});box(g,.5,.18,.5,X+x,1.85,Z+z,'#b0a490',{ol:false});setSolid(m,x,z)}
 add(g,new THREE.CylinderGeometry(.5,.55,.7,12),'#9a8e7a',X+13,.35,Z+13,{ol:.03});add(g,new THREE.CylinderGeometry(.38,.38,.05,12),'#2a4a6a',X+13,.68,Z+13,{ol:false,emi:'#0a1a2a'});
 for(const a of[-.4,.4])box(g,.08,1.2,.08,X+13+a,1,Z+13,'#5a4a3a',{ol:false});box(g,.9,.08,.08,X+13,1.6,Z+13,'#5a4a3a',{ol:false});setSolid(m,13,13);m.signs['13,13']=abPuits;
 // le réfectoire en ruine et sa cheminée
 for(const x of[2,3,6,7])mur(x,11,1+((x*3)%4)*.4);for(const z of[13,14,16])mur(7,z,1.1+((z*5)%3)*.4);for(let x=2;x<=7;x++)mur(x,18,.7+((x*7)%4)*.35);
 box(g,1,2.6,.9,X+3,1.3,Z+12,'#7a6e5a',{ol:.03});box(g,.6,.6,.3,X+3,.4,Z+12.35,'#1a1410',{ol:false});setSolid(m,3,12);m.signs['3,12']=abCheminee;
 for(const x of[4,5])box(g,1,.5,.7,X+x,.25,Z+15,'#6a4a2a',{ol:.02}),setSolid(m,x,15);
 // l'escalier de la crypte
 box(g,1.2,1,1.2,X+22,.5,Z+12,'#7a6e5a',{ol:.03});box(g,.8,.8,.1,X+22,.45,Z+12.62,'#141014',{ol:false});setSolid(m,22,12);m.doors['22,12']=()=>goMap(CRYPTE,6,7,'up');
 sg(m,3,3,"ABBAYE DE VILLERÈS — ruines cisterciennes, fondées en 1146. « Ici, le silence est d'or, et les pierres parlent. » Théâtre en plein air chaque été.",true);
 sg(m,20,14,"↓ Crypte des abbés. Attention à la tête. Et aux fantômes. (Il n'y a pas de fantômes.) (Probablement.)",false);
 m.grassRate=.12;m.wildAt=()=>{const L=qLv(-6);return[['agnelys',L,L+2,30],['lucinelle',L,L+1,25],['pigeolet',L,L+1,25],['noctiluce',L+1,L+2,20]]};
 for(let z=4;z<=6;z++)m.steps['0,'+z]=()=>goMap(ROUTE2,19,18,'left');arrows(m,[[0,4],[0,5],[0,6]],'left');
 npc(m,'girl',6,3,'down',clemenceTalk);npc(m,'granny',14,15,'left',async()=>say('Mamy Josée, peintre',F().abQ===3?"Depuis hier, la lumière de la rosace est différente. Plus douce. Je n'arrive pas à la peindre.":"Je peins ces ruines depuis quarante ans. Parfois, le soir, je vois une silhouette dans la nef. Je ne la peins pas : elle bouge tout le temps."));
 const a=npc(m,'moine',19,5,'left',anselmeTalk);m.anselme=a;abFantome(a);
 const feu=[];m.feu=feu;for(let k=0;k<3;k++)feu.push(tp(g,SPH,'#cfe8ff',X+19,1.2,Z+5,.07,.07,.07,{emi:'#6ab0ff'}));
 m.anim.push(t=>{const vis=!(F().abQ>=3)||!!a.rise;if(!a.rise){qShowNpc(a,!(F().abQ>=3));a.g.position.y=.35+Math.sin(t*1.6)*.08}if(a.sh)a.sh.visible=false;
  feu.forEach((s,k)=>{s.visible=vis;const an=t*1.2+k*2.1;s.position.set(a.g.position.x+Math.cos(an)*.55,a.g.position.y+.9+Math.sin(t*2+k)*.2,a.g.position.z+Math.sin(an)*.55)})})}
function buildCrypte(){
 const X=9600,m=CRYPTE=room('crypte',13,9,X,'D','#3a3430',()=>goMap(RUINE,22,13,'down'));m.song='drame';const g=m.group;
 const EPI=["« Ci-gît Frère Gérard, qui ronflait. Ses frères dorment enfin. »","« Dom Hubert, abbé. Il aimait le pain, la bière et le silence. Surtout le silence. »","« Frère Lambert, jardinier. Ses choux étaient célèbres jusqu'à Namuroc. »",
  "« Ici repose Frère Odon, copiste. Il a recopié la Bible quatre fois. Trois fautes à chaque fois. Les mêmes. »","« Frère Bauduin, cuisinier. Paix à son estomac. »","« Dom Arnulf, abbé. Il a fait construire le cloître. Il trouvait l'ancien trop bruyant. »"];
 [[2,2],[2,4],[2,6],[10,2],[10,4],[10,6]].forEach(([x,z],k)=>{box(g,1.6,.55,.9,X+x,.28,z,'#8a8070',{ol:.02});box(g,1.2,.08,.6,X+x,.58,z,'#a89c88',{ol:false});setSolid(m,x,z);m.signs[x+','+z]=EPI[k]});
 for(const[x,z]of[[4,3],[8,3],[4,6],[8,6]]){add(g,new THREE.CylinderGeometry(.22,.26,2.6,8),'#7a6e5a',X+x,1.3,z,{ol:.02});setSolid(m,x,z)}
 box(g,2,.7,1,X+6,.35,1,'#a89c88',{ol:.03});box(g,.25,.6,.06,X+6,.95,1,'#c8bca8',{ol:false});box(g,.7,.06,.06,X+6,1.05,1,'#c8bca8',{ol:false});setSolid(m,5,1);setSolid(m,6,1);setSolid(m,7,1);
 for(const x of[5,6,7])m.signs[x+',1']=abCrypte;
 m.bougies=[];for(const[x,z]of[[3,1],[9,1],[1,7],[11,7]]){box(g,.1,.3,.1,X+x,.15,z,'#f4ecd8',{ol:false});const fl=tp(g,SPH,'#ffcf6a',X+x,.36,z,.05,.07,.05,{emi:'#ff9a2a'});m.bougies.push(fl)}
 try{const l=new THREE.PointLight('#ffb060',1,9);l.position.set(X+6,2,4);g.add(l);m.anim.push(t=>{l.intensity=.9+Math.sin(t*9)*.08+Math.sin(t*23)*.05})}catch(e){}
 m.grassRate=.06;m.wildTile=(x,z)=>z<=6;m.wildAt=()=>{const L=qLv(-5);return[['gravenfant',L,L+1,40],['smogule',L,L+2,30],['agnelys',L,L+1,30]]}}
async function clemenceTalk(){const f=F(),N='Clémence, guide';
 if(f.abQ===3)return say(N,"Les visiteurs disent que l'abbaye est plus calme, maintenant. Plus… en paix. Moi, je dis que c'est grâce à toi. Mais ne le répète pas, on me prendrait pour une folle.");
 if(f.abQ)return say(N,`Des pages de chant ? Les moines chantaient au cloître, mangeaient au réfectoire, et les abbés sont enterrés dans la crypte. Tu en as ${abPages()} sur 3.`);
 return say(N,"Bienvenue à l'abbaye de Villerès ! Les moines cisterciens y ont vécu six cents ans. Aujourd'hui, il reste les pierres… et, dit-on, Frère Anselme, qui chante encore dans la nef. Moi, je ne l'ai jamais vu. Enfin… presque jamais.")}
async function anselmeTalk(){const f=F(),N='Frère Anselme',m=RUINE,X=m.ox;
 if(f.abQ===2)return abRequiem();
 if(f.abQ===1){const n=abPages();return say(N,`Tu as ${n} page${n>1?'s':''} sur 3. Cherche au puits du cloître, dans la cheminée du réfectoire, et sur la tombe de l'abbé, dans la crypte. Ma voix t'attend.`)}
 await qCine(async()=>{qShot([X+15.5,2.2,7.2],[X+19,1.2,5]);sfx(220,.8,'sine',.04);sfx(330,.8,'sine',.03);
  await say(N,"Ne crains rien, voyageur. Je suis Frère Anselme, chantre de cette abbaye… il y a fort longtemps. Très, très longtemps.",{auto:3000});
  await say(N,"La nuit où les pillards sont venus, le vent a dispersé les pages de mon chant. Sans lui, je ne peux pas rejoindre mes frères. Je reste ici, à fredonner un air que j'ai oublié.",{auto:3600})});
 const c=await choose(N,"Voudrais-tu retrouver mes trois pages ?",['Je les cherche','Pas maintenant']);
 if(c!==0)return say(N,"J'ai attendu huit siècles. Je peux attendre encore un peu. Mais pas trop, s'il te plaît.");
 f.abQ=1;sfx(660,.1);setObj();await say(N,"Merci, mon enfant. Une page est tombée dans le puits du cloître, une autre s'est envolée vers le réfectoire, et la dernière… repose avec Dom Arnulf, dans la crypte.")}
function abCheck(){const f=F();toast('team',`Page de chant : ${abPages()}/3`);if(abPages()===3){f.abQ=2;setObj();toast('team',"Les trois pages ! Retourne voir Frère Anselme dans la nef.")}}
async function abPuits(){const f=F();if(f.abQ!==1||f.abP1)return say('',"Un vieux puits. Tout au fond, l'eau reflète le ciel. On dit qu'il ne faut pas y jeter de pièce : les moines les ramassaient pour payer le toit, qui n'a jamais été réparé.");
 await say('',"Accrochée à une pierre, juste sous la margelle, une page de parchemin couverte de notes carrées… Tu tends le bras… encore un peu…");sfx(880,.08);await sleep(300);
 f.abP1=1;await say('',"Tu l'as ! Une page de chant grégorien, à peine humide. Les notes semblent briller un instant.");abCheck()}
async function abCheminee(){const f=F();if(f.abQ!==1||f.abP2)return say('',"La grande cheminée du réfectoire. On pouvait y rôtir un bœuf entier. Les moines n'en mangeaient pas : ils regardaient seulement.");
 await say('',"Dans l'âtre, roulé en boule sur un vieux parchemin, un petit Agnelys dort à poings fermés.");
 const c=await choose('',"Que fais-tu ?",['Le réveiller doucement','Lui chanter une berceuse']);
 if(c===1){sfx(392,.2,'sine',.05);await sleep(220);sfx(330,.3,'sine',.05);await say('',"L'Agnelys ouvre un œil, bâille, et se décale juste assez pour te laisser la page. Puis il se rendort. Bonne nuit !")}
 else await say('',"L'Agnelys sursaute, bêle, et file entre les pierres en laissant le parchemin derrière lui.");
 f.abP2=1;S.dex.seen.agnelys=1;await say('',"Une deuxième page de chant ! Un peu noircie par la suie, mais lisible.");abCheck()}
async function abCrypte(){const f=F(),m=CRYPTE,X=m.ox;if(f.abQ!==1||f.abP3)return say('',"« Dom Arnulf, abbé de Villerès. Il a fait bâtir le cloître et le silence. » Sur la dalle, une croix gravée et un bouquet de fleurs séchées.");
 if(!f.abGarde){let gr=null;
  await qCine(async()=>{qShot([X+6,2.6,5.5],[X+6,.8,1.2]);await say('',"Sur la tombe de l'abbé, une page de parchemin… Mais la dalle se met à trembler !",{auto:2200});camShake(500,.06);sfx(70,.6,'sawtooth',.06);
   gr=monModel('gravenspectre');gr.g.position.set(X+6,.2,1.6);gr.g.scale.setScalar(.85*(MSCALE.gravenspectre||1));m.group.add(gr.g);
   await tween(900,q=>{gr.g.position.y=.2+q*.8});await say('',"Un Gravenspectre, gardien des tombes, surgit de la pierre !",{auto:1800})});
  if(gr){m.group.remove(gr.g);disposeModel&&disposeModel(gr)}
  if(!alive().length)return say('',"Tes Lumons sont trop fatigués pour affronter le gardien. Reviens après les avoir soignés.");
  const r=await battle({wild:mkMon('gravenspectre',qLv(-5))});S.dex.seen.gravenspectre=1;if(r==='lose')return;f.abGarde=1}
 f.abP3=1;sfx(880,.08);await say('',"Le gardien s'est apaisé. Sur la dalle, la troisième page de chant t'attend. Les notes sont dorées, comme neuves.");abCheck()}
async function abRequiem(){const f=F(),m=RUINE,X=m.ox,a=m.anselme;
 await qCine(async()=>{qShot([X+14.5,2,6.6],[X+19.5,1.6,5]);await say('Frère Anselme',"Mes pages… toutes les trois. Merci, mon enfant. Écoute.",{auto:2200});
  qSlowCam([X+15,2.4,Z0(m)+6.6],[X+21,2.6,5],.004);
  const beams=[];try{for(const dz of[-.8,0,.8]){const mt=new THREE.MeshBasicMaterial({color:'#ffd8e0',transparent:true,opacity:0,depthWrite:false});const c=new THREE.Mesh(new THREE.ConeGeometry(.7,7,12,1,true),mt);c.position.set(X+19.6,2.2,5+dz);c.rotation.z=PI/2.4;m.group.add(c);beams.push(c)}}catch(e){}
  const NOTES=[294,349,392,440,392,349,330,294,262,294,349,392,349,294];
  for(let k=0;k<NOTES.length;k++){sfx(NOTES[k],.55,'sine',.07);sfx(NOTES[k]/2,.55,'triangle',.03);beams.forEach(b=>b.material.opacity=Math.min(.28,k*.03));if(m.lumRos)m.lumRos.intensity=.6+k*.12;await sleep(380)}
  await say('Frère Anselme',"Je me souviens de tout, maintenant. Mes frères m'attendent. Que la paix soit sur toi, et sur cette maison.",{auto:3200});
  a.rise=1;const y0=a.g.position.y;flashScr('#fff4f0',500,.25);
  for(const n of[523,659,784])sfx(n,1.2,'sine',.04);
  await tween(3200,q=>{a.g.position.y=y0+q*3.2;(a.mats||[]).forEach(mt=>mt.opacity=.55*(1-q));beams.forEach(b=>b.material.opacity=.28*(1-q*.6))});
  f.abQ=3;a.rise=0;qShowNpc(a,false);beams.forEach(b=>{m.group.remove(b);b.geometry.dispose&&b.geometry.dispose()});(a.mats||[]).forEach(mt=>mt.opacity=.55);
  await say('',"Il ne reste qu'un léger parfum d'encens, et l'écho d'un chant qui s'éteint doucement sous les voûtes absentes.",{auto:3000})});
 f.abQ=3;give('megalumi');give('supersirop',2);S.money+=3000;toast('money','+3 000 €');unlock('anselme');setObj();saveGame();await banner('Quête terminée','Le chant de Frère Anselme',2400)}
function Z0(m){return m.oz||0}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildAbbaye();buildCrypte();qdLinks6()}catch(e){console.error('quartiers6',e)}return r}}
function qdLinks6(){
 try{const n=(typeof WMN!=='undefined'?WMN:[]).find(q=>q.k==='r2');if(n)for(const k of['ruine','crypte'])if(!n.maps.includes(k))n.maps.push(k);if(typeof RESPAWN!=='undefined')RESPAWN.ruine=RESPAWN.crypte=RESPAWN.route2||['charl']}catch(e){console.error(e)}
 if(ROUTE2){for(let z=17;z<=19;z++)ROUTE2.steps['21,'+z]=()=>goMap(RUINE,1,5,'right');sg(ROUTE2,19,16,"→ ABBAYE DE VILLERÈS · ruines cisterciennes · cloître et crypte",false)}}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.abQ)Q.push({html:`<span class="grow">${f.abQ===3?'✅':'▫️'} <b>Le chant de Frère Anselme</b><br><small>${f.abQ===3?'Frère Anselme a retrouvé son chant et le repos.':f.abQ===2?'Rapporte les trois pages à Frère Anselme, dans la nef.':`Pages retrouvées : ${abPages()}/3 (puits du cloître, cheminée du réfectoire, tombe de l'abbé dans la crypte).`}</small></span>`});return Q}}
