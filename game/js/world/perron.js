/* ---- v4.9 : le Perron Noir, club underground (réservé aux adultes) ----
   Après la chute du Baron, Jade revient de Verviers : avec les autres filles, elles reprennent le club où il les tenait.
   C'est devenu LEUR club : techno underground, strip-tease sur les barres et sur le bar, un salon privé (règle de la maison :
   on regarde, on ne touche pas), des Kétosaures en fin de soirée qui ont un peu trop fait la fête.
   Contrôle d'âge à l'entrée (S.age18) : en dessous de 18 ans, le videur ne laisse pas entrer et rien de tout ça n'apparaît.
   Le contenu reste stylisé : tenues de scène à paillettes, pas de nudité, tout est suggéré (fondus, dialogues).
   Série de quêtes avec Jade, au fil de l'aventure :
     1. Le grand ménage (après le Baron)         : deux Kétosaures dealent encore de la Poudre au salon VIP → dehors.
     2. Le son du Perron (après le chapitre 6)    : convaincre Lil Perron de mixer, puis la soirée d'ouverture (jeu de lumières en rythme).
     3. Le carnet noir (après le chapitre 7)      : le registre du Baron (ses complices) trouvé dans le coffre → l'Inspecteur Lambert.
     4. La nuit des héros (après la fin)          : le club fait la fête en ton honneur, avec toute la bande. */
let PERRON=null;
const PN_N='Jade';
CH.danseuse1={skin:'#f0c8a8',hair:'#f4e04a',hs:'long',shirt:'#ff3bd8',coat:0,pants:'#ff3bd8',boots:'#f4f4f4',eye:'#3a8ad8'};
CH.danseuse2={skin:'#8a5a3a',hair:'#1a1214',hs:'curly',shirt:'#3ef0ff',coat:0,pants:'#3ef0ff',boots:'#141016',eye:'#5a3a2a'};
CH.danseuse3={skin:'#e8c4a0',hair:'#c8102e',hs:'bob',shirt:'#c9a14a',coat:0,pants:'#c9a14a',boots:'#c8102e',eye:'#3a8a5a'};
CH.barman={skin:'#d8a878',hair:'#2a1a10',hs:'buzz',beard:1,beardC:'#2a1a10',shirt:'#e8e4d8',coat:0,jacket:'#141016',collar:1,tie:'#a04ae8',pants:'#141016',boots:'#2a1e14',eye:'#5a3a2a'};
Object.assign(ITEMS,{
 carnetnoir:{n:'Carnet noir du Baron',d:"Le registre caché dans le coffre du Perron Noir : des dates, des sommes, et les noms de ceux qui protégeaient le Baron. Jade veut que l'Inspecteur Lambert l'ait entre les mains.",price:0,quest:1},
 cartenb:{n:'Carte Nuit Blanche',d:"La carte VIP du Perron Noir, signée par Jade et toutes les filles. Entrée, boissons et salon privé offerts. « T'es de la maison. »",price:0,quest:1}});
ICON.carnetnoir=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="7" y="4" width="19" height="24" rx="2" fill="#141016" stroke="#1d1626" stroke-width="2"/><rect x="9" y="4" width="3" height="24" fill="#3a2a40"/><path d="M15 11h8M15 15h8M15 19h5" stroke="#a04ae8" stroke-width="1.6"/><circle cx="21" cy="24" r="2" fill="#c9a14a"/></svg>`;
ICON.cartenb=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="8" width="26" height="17" rx="3" fill="#141016" stroke="#1d1626" stroke-width="2"/><path d="M6 12h12" stroke="#ff3bd8" stroke-width="2"/><path d="M6 16h8" stroke="#3ef0ff" stroke-width="2"/><circle cx="23" cy="19" r="3.5" fill="#c9a14a" stroke="#1d1626" stroke-width="1.2"/><path d="M6 21h6" stroke="#c9a14a" stroke-width="1.5"/></svg>`;
Object.assign(ACH,{perron1:['Le grand ménage',"Chasser les dealers du Perron Noir"],perron2:["Soirée d'ouverture","Réussir le jeu de lumières de la soirée d'ouverture"],perron3:['Le carnet noir',"Remettre le registre du Baron à l'Inspecteur Lambert"],perron4:['La nuit des héros',"Faire la fête au Perron Noir avec toute la bande"]});
const pnAdulte=()=>S.age18===true;
// ---------- l'entrée : le videur et le contrôle d'âge ----------
async function pnPorte(orig){const f=F(),V='Videur';if(!f.ch5done)return orig();
 if(S.age18!==true){
  if(S.age18===undefined){await say(V,"Le Perron Noir a rouvert. C'est le club des filles, maintenant. Mais attention : c'est un club pour adultes. Strip-tease, alcool, musique très forte.");
   const c=await choose(V,"T'as 18 ans ?",["Oui, j'ai 18 ans ou plus","Non, pas encore"]);S.age18=c===0;saveGame();
   if(!S.age18)return say(V,"Alors reviens dans quelques années. Le Baron est tombé grâce à toi, ça, personne ne l'oubliera. Mais ce club-là, c'est pas pour toi.")}
  else{const c=await choose(V,"Toi, t'as pas encore 18 ans. Désolé, c'est la règle.",["D'accord","J'ai 18 ans maintenant"]);if(c!==1)return;
   const c2=await choose(V,"Sûr ? Je dois te le demander : tu as 18 ans ou plus ?",["Oui","Non"]);if(c2!==0)return say(V,"Je préfère ça. À plus tard.");S.age18=true;saveGame()}}
 if(!f.pnVu){f.pnVu=1;await say(V,"Bienvenue au Perron Noir. Règles de la maison : on respecte les filles, on regarde, on ne touche pas. Et pas de Poudre ici. Jamais.")}
 await goMap(PERRON,11,15,'up')}
// ---------- le club ----------
function buildPerron(){const W=23,H=17,X=10800,m=PERRON=room('perron',W,H,X,'K','#120a14',()=>goMap(LIE,14,7,'down'));m.song='keto';const g=m.group;
 // mur LED et cabine du DJ
 plane(g,7,1.1,X+11,2.1,-.38,labelTex('LE PERRON NOIR','#120a14','#ff3bd8',1024,160,96));plane(g,5,.45,X+11,1.3,-.38,labelTex('· UNDERGROUND ·','#120a14','#3ef0ff',768,96,58));
 box(g,3.6,.95,.8,X+11,.48,2,'#1a1424',{ol:.03});box(g,3.6,.06,.82,X+11,.98,2,'#3ef0ff',{emi:'#3ef0ff',ol:false,cast:false});for(let x=10;x<=12;x++)setSolid(m,x,2);
 for(const x of[10.2,11.8]){add(g,new THREE.CylinderGeometry(.22,.22,.04,16),'#2a2a32',X+x,1.03,2)}
 m.dj=npc(m,'lilperron',11,1,'down',pnDJ);
 // scène principale avec barre
 add(g,new THREE.CylinderGeometry(1.5,1.6,.35,24),'#1a0a28',X+11,.18,3.6,{ol:.03});add(g,new THREE.TorusGeometry(1.52,.05,6,32),'#ff3bd8',X+11,.36,3.6,{emi:'#ff3bd8',ol:false,cast:false,r:[PI/2,0,0]});
 const barre=(x,z,h=2.6)=>{add(g,new THREE.CylinderGeometry(.045,.045,h,8),'#e8e8f0',X+x,h/2+.3,z,{ol:false,emi:'#8a8aa0'})};barre(11,3.6);
 for(let x=10;x<=12;x++)for(let z=3;z<=4;z++)setSolid(m,x,z);
 // piste de danse
 m.dalles=[];for(let x=7;x<=15;x++)for(let z=6;z<=10;z++){const t=box(g,.96,.03,.96,X+x,.13,z,(x+z)%2?'#3a1450':'#0a1a30',{cast:false,emi:(x+z)%2?'#a01ae8':'#1a6ae8'});t.material=t.material.clone();m.dalles.push([t,x,z])}
 // podiums latéraux
 for(const z of[5,10]){add(g,new THREE.CylinderGeometry(.9,1,.5,20),'#1a0a28',X+19.5,.25,z,{ol:.03});add(g,new THREE.TorusGeometry(.92,.04,6,24),'#3ef0ff',X+19.5,.5,z,{emi:'#3ef0ff',ol:false,cast:false,r:[PI/2,0,0]});barre(19.5,z,2.4);setSolid(m,19,z);setSolid(m,20,z)}
 // le bar, ses tabourets, ses bouteilles
 box(g,.9,1.05,7.2,X+4,.53,7,'#2b1a3a',{ol:.03});box(g,1,.06,7.3,X+4,1.08,7,'#c9a14a',{ol:false});for(let z=4;z<=10;z++)setSolid(m,4,z);
 box(g,.4,1.6,7,X+1.2,1.4,7,'#1a1018',{ol:.02});for(let z=4;z<=10;z++)for(let k=0;k<3;k++)box(g,.12,.3,.12,X+1.25,1.0+k*.55,z-.3+((z*7+k*3)%5)*.12,['#3a8a3a','#c8102e','#f6c80f','#3ef0ff'][(z+k)%4],{ol:false,emi:'#202020'});
 for(let z=5;z<=9;z+=2){add(g,new THREE.CylinderGeometry(.2,.2,.08,12),'#c8102e',X+5,.7,z,{ol:.02});add(g,new THREE.CylinderGeometry(.04,.04,.6,6),'#c9a14a',X+5,.35,z,{ol:false})}
 m.barman=npc(m,'barman',3,8,'right',pnBar);m.signs['4,8']=pnBar;m.signs['4,7']=pnBar;
 // salon VIP (canapés) et le salon privé
 box(g,5,.55,.9,X+4,.28,14.4,'#5a0a2a',{ol:.03});box(g,5,.7,.25,X+4,.6,14.85,'#5a0a2a',{ol:.03});for(let x=2;x<=6;x++)setSolid(m,x,14);
 box(g,1.6,.35,.8,X+4,.18,12.9,'#141016',{ol:.03});setSolid(m,4,13);for(const x of[3.6,4.4])box(g,.12,.22,.12,X+x,.46,12.9,'#3ef0ff',{emi:'#3ef0ff',ol:false});
 box(g,.12,2.3,2.4,X+21.9,1.15,13.5,'#8a0a2a',{ol:.02});for(let k=0;k<6;k++)box(g,.06,2.3,.1,X+21.82,1.15,12.4+k*.44,'#5a0414',{ol:false});
 plane(g,2,.4,X+21.8,2.6,13.5,labelTex('SALON PRIVÉ','#120a14','#ff3bd8',512,96,52)).rotation.y=-PI/2;m.signs['22,13']=m.signs['22,14']=pnSalon;
 // lumières : néons, faisceaux, lasers, boule
 for(const[x,z,c]of[[1,2,'#ff3bd8'],[21,2,'#3ef0ff'],[1,15,'#a04ae8'],[21,15,'#ff3bd8'],[11,8,'#a04ae8']])aGlow(g,X+x,2.4,z,c,2.6);
 m.lasers=[];for(let k=0;k<6;k++){const l=box(g,.04,.04,9,X+11,2.6,8,['#ff3bd8','#3ef0ff','#7cff6b'][k%3],{emi:['#ff3bd8','#3ef0ff','#7cff6b'][k%3],ol:false,cast:false});l.material=l.material.clone();l.material.transparent=true;l.material.opacity=.7;m.lasers.push(l)}
 const boule=add(g,new THREE.SphereGeometry(.35,12,8),'#d8d8e8',X+11,2.9,8,{emi:'#8a8aa0',ol:false,cast:false});
 // les filles : sur la scène, sur les podiums, sur le bar
 m.danseuses=[[npc(m,'danseuse1',11,3,'down',()=>pnFille('Roxane')),'barre',11,3.6,.36],[npc(m,'danseuse2',19,5,'left',()=>pnFille('Mélo')),'barre',19.5,5,.5],
  [npc(m,'danseuse3',19,10,'left',()=>pnFille('Kim')),'barre',19.5,10,.5],[npc(m,'danseuse1',4,5,'right',()=>pnFille('Sonia')),'bar',4,5,1.1]];
 // Kétosaures : qui dansent, et ceux qui ont trop fait la fête
 m.fetards=[[npc(m,'keto',8,7,'right',()=>say('Kétosaure en sueur',["J'ADORE CE SON ! J'ADORE CE SON ! …C'est quel son ?","Ça fait trois heures que je danse. Ou trois minutes. Le temps, c'est bizarre, ici."][(rnd()*2)|0])),'danse'],
  [npc(m,'keto2',13,8,'left',()=>say('Kétosaure aux lunettes de soleil',"Les lunettes de soleil, la nuit, dans un club. Oui. C'est un choix. Assume.")),'danse'],
  [npc(m,'keto',10,10,'up',()=>say('Kétosaure qui saute',"Le Baron nous faisait bosser la nuit. Maintenant on danse la nuit. C'est mieux. Vachement mieux.")),'danse'],
  [npc(m,'keto2',2,12,'right',()=>say('Kétosaure affalé',"…Le plafond… il tourne… ou c'est moi ? Dis-lui d'arrêter. Au plafond.")),'defonce'],
  [npc(m,'keto',6,12,'left',()=>say('Kétosaure défoncé',"J'ai bu un Pèkèt. Puis un autre. Puis j'ai vu un Lumon rose qui me parlait de mes impôts. Je rentre à pied, t'inquiète.")),'defonce']];
 m.fetards.forEach(([c,k])=>{if(k==='defonce'){const e=new THREE.Group();e.position.y=1.9;c.g.add(e);for(let i=0;i<3;i++)tp(e,SPH,['#f6c80f','#3ef0ff','#ff3bd8'][i],Math.cos(i*2.1)*.3,0,Math.sin(i*2.1)*.3,.06,.06,.06,{ol:false,emi:'#ffffff'});c.etoiles=e}});
 // les dealers du grand ménage
 m.dealers=[{c:npc(m,'keto',8,13,'left',()=>pnDealer(0)),flag:'pnD1',name:'Kétosaure Momo',key:'keto',smart:.55,mons:()=>[mkMon('ratoir',30),mkMon('rouillard',31),mkMon('scorion',32)],
   intro:"Hé, hé, hé. Tu veux quoi, toi ? De la Poudre ? Non ? Alors dégage, je travaille.",win:"Ok, ok ! Je me casse. Le Baron est tombé, de toute façon, plus personne paie."},
  {c:npc(m,'keto2',9,14,'up',()=>pnDealer(1)),flag:'pnD2',name:'Kétosaure Lulu',key:'keto2',smart:.6,mons:()=>[mkMon('rouillosaure',32),mkMon('scorion',33)],
   intro:"Momo s'est fait sortir ? Pas moi. Moi j'ai des Lumons, et des clients.",win:"T'es pas un client, toi. T'es une catastrophe. Je m'en vais."}];
 m.jade=npc(m,'jade',16,13,'left',pnJade);
 m.anim.push(t=>{const f=F(),q=f.pnQ||0,show=!!m.show;
  m.dalles.forEach(([d,x,z])=>{d.material.emissiveIntensity=.25+.75*Math.max(0,Math.sin(t*4+x*.8+z*1.3+(show?Math.sin(t*2)*3:0)))});
  m.lasers.forEach((l,k)=>{l.rotation.y=t*(.6+k*.15)*(k%2?1:-1);l.rotation.x=Math.sin(t*.9+k)*.35;l.visible=Math.sin(t*6+k)>-.6});boule.rotation.y=t*.8;
  m.danseuses.forEach(([c,mode,px,pz,y],i)=>{if(c.hidden)return;const P=c.b&&c.b.P,a=t*(1.1+i*.2)+i;
   if(mode==='barre'){const r=.42;c.g.position.set(X+px+Math.cos(a)*r,y+Math.abs(Math.sin(t*2.2+i))*.05,pz+Math.sin(a)*r);c.yawOv=-a+PI;
    if(P){P.arms[0].rotation.x=-2.7+Math.sin(t*2.4)*.25;P.arms[1].rotation.x=-1.2+Math.sin(t*2.4+1)*.5;P.legs[0].rotation.x=Math.sin(t*2.4)*.35;P.legs[1].rotation.x=-Math.sin(t*2.4)*.15}}
   else{c.g.position.set(X+px,y+Math.abs(Math.sin(t*4))*.04,pz);c.yawOv=PI/2+Math.sin(t*1.3)*.6;if(P){P.arms[0].rotation.x=-2.5+Math.sin(t*4)*.4;P.arms[1].rotation.x=-2.5-Math.sin(t*4)*.4;P.body.rotation.z=Math.sin(t*2)*.12}}});
  m.fetards.forEach(([c,k],i)=>{if(c.hidden)return;const P=c.b&&c.b.P;
   if(k==='danse'){c.g.position.y=Math.abs(Math.sin(t*7.5+i))*.18;if(P){P.arms[0].rotation.x=-2.6+Math.sin(t*7.5+i)*.5;P.arms[1].rotation.x=-2.6-Math.sin(t*7.5+i)*.5}}
   else{c.g.rotation.z=Math.sin(t*.9+i)*.12;if(c.etoiles)c.etoiles.rotation.y=t*2.5;if(P){P.arms[0].rotation.x=.3;P.arms[1].rotation.x=-.2}}});
  m.dealers.forEach(d=>qShowNpc(d.c,!f[d.flag]));
  qShowNpc(m.dj,q>=4);qShowNpc(m.jade,!show);m.danseuses.forEach(([c],i)=>{if(i===0)qShowNpc(c,!show)})});
 m.hook=(x,z)=>{const f=F();if(!f.pnHook&&z<=13){f.pnHook=1;return async()=>{await banner('Le Perron Noir','Club underground · Liègenoir',2200)}}return null}}
// ---------- Jade et les quêtes ----------
async function pnJade(){const f=F(),q=f.pnQ||0,N=PN_N;
 if(q===0){await qCine(async()=>{await say(N,"Hé ! Le héros d'Ixellette ! Tu me reconnais ? Jade. La fille de la rue, devant le club.");
   await say(N,f.jade?"Grâce à toi, j'ai récupéré mes papiers. Je suis rentrée chez ma mère, à Verviers… et je suis revenue. Parce que ce club, on l'a fait tourner pendant des années. Sans nous, il n'y avait rien.":"Le Baron est tombé, et on a récupéré nos papiers, toutes. Certaines sont parties. Moi, je suis restée.");
   await say(N,"Alors on l'a repris. Toutes ensemble. Maintenant c'est NOTRE club : on danse pour nous, on est payées, et celui qui manque de respect, il sort.");
   await say(N,"Seul problème : deux Kétosaures du Baron squattent encore le salon VIP. Ils vendent de la Poudre à nos clients. Ici ! Chez nous !");
   await say(N,"Les videurs n'osent pas, ils ont des Lumons. Toi, tu as fait tomber leur patron. Tu veux bien t'occuper d'eux ?")});
  f.pnQ=1;setObj();saveGame();return}
 if(q===1){const n=['pnD1','pnD2'].filter(k=>f[k]).length;if(n<2)return say(N,`Momo et Lulu sont au salon VIP, en bas à gauche, près des canapés. ${n?"Plus qu'un !":"Sors-les-moi d'ici."}`);
  await say(N,"Ils sont partis ! Tu as vu leurs têtes ? Les filles ont applaudi depuis les barres. Tiens, c'est la caisse de ce soir : tu l'as méritée.");
  S.money+=3000;toast('money','+3 000 €');unlock('perron1');f.pnQ=2;setObj();saveGame();return say(N,"Reviens nous voir quand tu veux. Le premier verre est pour la maison. Les suivants aussi, en fait.")}
 if(q===2){if(!f.ch6done)return say(N,"Ça tourne bien, depuis que la Poudre est partie. Les clients reviennent. Mais il nous manque un vrai DJ… On en reparlera, je réfléchis.");
  await say(N,"Écoute. Le club tourne, mais la musique, c'est une playlist sur un vieux téléphone. Il nous faut un vrai DJ pour une vraie soirée d'ouverture.");
  await say(N,"Lil Perron. Le rappeur de la Montagne de Bueren. Il a mixé ici, à l'époque du Baron, et il ne veut plus remettre les pieds au Perron. Tu peux lui parler ?");
  f.pnQ=3;setObj();saveGame();return}
 if(q===3)return say(N,"Lil Perron traîne en haut de la Montagne de Bueren, avec son enceinte. Dis-lui que c'est nous qui tenons le club, maintenant. Pas le Baron.");
 if(q===4){const c=await choose(N,"Lil Perron est aux platines ! Ce soir, c'est la soirée d'ouverture. Je danse sur la grande scène, et toi, tu fais les lumières. Prêt ?",["On y va !","Pas encore"]);if(c!==0)return;return pnOuverture()}
 if(q===5){if(!f.ch7done)return say(N,"La soirée d'ouverture, on en parle encore. Les filles ont décidé que tu avais l'entrée gratuite à vie. Bon, ça, c'est la Carte Nuit Blanche.");
  await qCine(async()=>{await say(N,"Viens. Pas ici, il y a trop de monde. …Hier, on a enfin réussi à ouvrir le coffre du Baron. Derrière le bar.");
   await say(N,"Il n'y avait plus d'argent. Mais il y avait ça : son carnet noir. Des dates, des sommes. Et des noms. Ceux qui le protégeaient, ceux qui fermaient les yeux.");
   await say(N,"Des policiers, un échevin, des gens « bien ». Ceux qui nous croisaient dans la rue sans jamais rien demander. Je veux qu'ils paient. Pas avec de l'argent.");
   give('carnetnoir');await banner('Tu as reçu le Carnet noir du Baron','À remettre à l\'Inspecteur Lambert',2200);
   await say(N,"L'Inspecteur Lambert est le seul flic de Liègenoir que le Baron n'a jamais pu acheter. Son arène est au sud de la ville. Apporte-lui ça. S'il te plaît.")});
  f.pnQ=6;setObj();saveGame();return}
 if(q===6)return say(N,"Le carnet noir… Tu l'as apporté à Lambert ? Son arène est au sud de Liègenoir. Je ne dormirai pas tant qu'il ne l'aura pas.");
 if(q===7){if(!f.fin)return say(N,"Lambert a arrêté onze personnes. ONZE. Les filles ont pleuré, ri, et dansé jusqu'à huit heures du matin. Reviens quand tout sera fini, là-bas, de ton côté. On te prépare quelque chose.");
  return pnHeros()}
 return say(N,["Tu es chez toi, ici. Toujours.","Roxane veut t'apprendre la barre. Elle dit que tu as « un potentiel ». Je n'ai pas osé lui demander de quoi.","Le Perron Noir n'a jamais été aussi vivant. Et plus personne n'a de dette envers personne."][(rnd()*3)|0])}
async function pnDealer(i){const f=F(),d=PERRON.dealers[i];
 if((f.pnQ||0)<1)return say(d.name,["Circule. On parle affaires.","Qu'est-ce que tu regardes ? Va danser."][i]);
 if(f[d.flag])return;await trainerSpot(d,1);if(f[d.flag]){await say(d.name,"…Bon. Je sors. Je sors !",{auto:1400});qShowNpc(d.c,false);setObj();saveGame()}}
async function pnDJ(){const f=F();return say('DJ Lil Perron',(f.pnQ||0)>=8?"Ce soir, c'était la plus belle soirée de l'histoire du Perron. Et j'ai mixé pour le héros d'Ardenval. Je vais l'écrire dans un morceau.":["128 BPM, basse acide, kick qui tape. Le Perron, c'est enfin MA scène. Enfin… LEUR scène. Mais ma musique.","Tu as vu la foule ? Plus de Poudre, plus de Baron. Juste du son. C'est plus propre, et ça tape plus fort."][(rnd()*2)|0])}
async function pnFille(n){const f=F(),L={Roxane:["Bienvenue au Perron, chéri. Tu regardes, tu ne touches pas, tu laisses un pourboire. Les trois règles du bonheur.","Avant, on dansait pour le Baron. Maintenant on danse pour nous. Ça n'a rien à voir, crois-moi."],
  'Mélo':["Tu veux un salon privé ? C'est derrière le rideau rouge. Et c'est pas donné, mon cœur.","Trois ans que je fais de la barre. Je peux monter jusqu'au plafond. Le plafond, je l'ai jamais touché, il est trop sale."],
  Kim:["Fais attention aux Kétosaures sur les canapés. Ils ont fini la soirée il y a deux heures, mais personne ne leur a dit.","Jade, c'est notre patronne. La meilleure. Elle a tenu tête au Baron pendant des années."],
  Sonia:["Je danse sur le bar parce que la vue est meilleure. Et parce que le barman ne dit jamais non.","Un Pèkèt pour toi ? Demande à Fred, derrière moi. Il fait les meilleurs."]};
 return say(n,L[n][f.pnFil=((f.pnFil||0)+1)%2])}
async function pnBar(){const f=F(),N='Fred, le barman',vip=!!S.bag.cartenb;
 const c=await choose(N,vip?"Pour toi, c'est la maison qui régale. Qu'est-ce que je te sers ?":"Qu'est-ce que je te sers ?",[vip?'Un Pèkèt (offert)':'Un Pèkèt (50 €)',vip?'Une Spa (offerte)':'Une Spa (20 €)','Rien, merci']);if(c===2||c==null)return;
 const p=vip?0:c===0?50:20;if(S.money<p)return say(N,"T'as pas de quoi. Reviens plus tard.");S.money-=p;if(p)toast('money',`-${p} €`);
 S.party.forEach(x=>{if(x.hp>0)x.hp=Math.min(x.mhp,x.hp+Math.ceil(x.mhp*.2))});
 if(c===0){sfx(220,.3,'triangle',.06);document.body.classList.add('pnIvre');setTimeout(()=>document.body.classList.remove('pnIvre'),3200);await say(N,"Pèkèt au genièvre, cul sec ! …Ça va ? Tu louches un peu. Ton équipe, elle, a l'air requinquée.")}
 else await say(N,"Une Spa bien fraîche. Sage décision. Ton équipe reprend des forces.")}
async function pnSalon(){const f=F(),vip=!!S.bag.cartenb;
 const c=await choose('Mélo',vip?"Salon privé ? Pour toi, c'est offert. Avec qui ?":"Salon privé : 500 € la chanson. Avec qui ?",['Roxane','Mélo','Kim','Non merci']);if(c===3||c==null)return;
 if(!vip){if(S.money<500)return say('Mélo',"500 €, mon cœur. Reviens quand t'es riche.");S.money-=500;toast('money','-500 €')}
 const n=['Roxane','Mélo','Kim'][c];
 await qCine(async()=>{await fadeOut('#2a0018');try{sfx(110,.4,'sine',.06);
   await say('',`Le rideau de velours se referme. Une banquette, une lumière rouge, une seule chanson. ${n} sourit et monte le son.`);
   await say(n,"Règle de la maison : tu restes assis, tu gardes les mains sur la banquette. Moi, je danse. Tout le reste, c'est ton imagination.");
   for(let k=0;k<6;k++){sfx(55,.18,'sine',.16);sfx(330+((k*3)%5)*55,.12,'square',.03);await sleep(380)}
   await say('',"La chanson se termine trop vite. Comme toujours.");await say(n,["Merci, chéri. Reviens quand tu veux.","T'étais sage. C'est rare. Merci.","À la prochaine. Et laisse un pourboire à Fred !"][c])}finally{await fadeIn()}});
 f.pnSalon=(f.pnSalon||0)+1;saveGame()}
async function pnOuverture(){const f=F(),m=PERRON,X=m.ox,j=m.danseuses[0][0];let r=null;
 const cach=[player&&player.g,follower&&follower.g].filter(Boolean);
 await qCine(async()=>{try{cach.forEach(o=>o.visible=false);m.show=1;const jd=npc(m,'jade',11,3,'down',null);m.jadeShow=jd;m.danseuses.push([jd,'barre',11,3.6,.36]);
   qShot([X+11,1.9,9.4],[X+11,1.1,3.4]);await banner("Soirée d'ouverture","Le Perron Noir · DJ Lil Perron",2000);
   await say('DJ Lil Perron',"Mesdames, messieurs, Kétosaures repentis… LE PERRON NOIR EST À NOUS ! Sur la grande scène : JADE !",{auto:2400});
   r=await danseJeu({titre:'Jeux de lumière',sous:'Jade · 128 BPM',bpm:128,temps:32,densite:.5,croches:.2,qte:2,
    onBeat:()=>{m.lasers.forEach(l=>l.visible=true)},onHit:l=>{const c=['#ff3bd8','#3ef0ff','#f6c80f','#7cff6b'][l]||'#fff';m.lasers.forEach(z=>z.material.color.set(c))}})}
  finally{cach.forEach(o=>o.visible=true);m.show=0;if(m.jadeShow){const jd=m.jadeShow;m.danseuses=m.danseuses.filter(d=>d[0]!==jd);m.group.remove(jd.g);if(jd.sh&&jd.sh.parent)jd.sh.parent.remove(jd.sh);m.npcs=m.npcs.filter(n=>n!==jd);m.jadeShow=null}}});
 if(!r||r.pct<.45)return say(PN_N,"Hmm. Les lumières étaient un peu… à côté. Le public n'a rien vu, ils étaient trop occupés à danser. On réessaie quand tu veux ?");
 await say(PN_N,`${r.note==='S'||r.note==='A'?'MAGNIFIQUE !':'Bravo !'} Tu as vu la salle ? Tout le monde dansait. Tu as un vrai talent pour les lumières.`);
 give('cartenb');await banner('Carte Nuit Blanche','La carte VIP du Perron Noir',2200);S.money+=5000;toast('money','+5 000 €');unlock('perron2');
 await say(PN_N,"Ta carte VIP. Entrée, boissons, salon privé : offerts. Pour toujours. C'est signé par toutes les filles.");f.pnQ=5;setObj();saveGame()}
async function pnHeros(){const f=F(),m=PERRON,X=m.ox;const amis=[];
 await qCine(async()=>{try{
   for(const[k,x,z]of[['nour',8,8],['fifi',10,9],['amine',12,8],['younes',14,9]]){const c=npc(m,k,x,z,'down',null);amis.push(c);m.fetards.push([c,'danse'])}
   qShot([X+11,3.2,13.5],[X+11,.8,7]);await banner('La nuit des héros','Le Perron Noir · en ton honneur',2400);
   await say('DJ Lil Perron',"Ce soir, le Perron Noir fait la fête pour celui qui a fait tomber le Baron, sauvé Ardenval… et fait les lumières de la soirée d'ouverture !",{auto:2600});
   await say('Fifi',"C'EST MOI QUI AI FAIT LES AFFICHES !",{auto:1600});await say('Nour',"Fifi, ici il n'y avait pas d'affiches.",{auto:1600});await say('Fifi',"…Il y en a maintenant.",{auto:1600});
   await say('Amin',"128 BPM, basse acide. Lil Perron, t'es un génie.",{auto:1800});await say('Younes',"Je danse pas. …Bon, d'accord, je danse.",{auto:1800});
   await say(PN_N,"Merci. Pour nous toutes. Tu sais, quand tu es passé devant moi la première fois, dans la rue, je t'ai dit de circuler. Je suis contente que tu ne m'aies pas écouté.");
   for(let k=0;k<8;k++){sfx(55,.15,'sine',.2);sfx(440+((k*5)%7)*40,.08,'square',.04);await sleep(300)}}
  finally{for(const c of amis){m.fetards=m.fetards.filter(d=>d[0]!==c);m.group.remove(c.g);if(c.sh&&c.sh.parent)c.sh.parent.remove(c.sh);m.npcs=m.npcs.filter(n=>n!==c)}}});
 unlock('perron4');S.money+=10000;toast('money','+10 000 €');f.pnQ=8;setObj();saveGame()}
// ---------- branchements : porte, Lil Perron, Lambert, journal ----------
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{if(!PERRON)buildPerron();RESPAWN.perron=RESPAWN.lie||['lie'];
  const L=MAPS.lie;if(L&&!L.__pn){L.__pn=1;const o=L.doors['14,6'];L.doors['14,6']=()=>pnPorte(o)}
  const lp=NPC.lilperron;if(lp&&!lp.__pn){lp.__pn=1;const t0=lp.talk;lp.talk=async()=>{const f=F();if(f.pnQ===3&&pnAdulte()){
    await say('Lil Perron',"Le Perron ? Non. Non, non. J'y ai mixé pour le Baron. Je mixais, et pendant ce temps-là, les filles… Non. J'y retourne pas.");
    await say('Lil Perron',"…C'est Jade qui t'envoie ? Elles l'ont repris, pour de vrai ? Plus de Baron, plus de Poudre ?");
    await say('Lil Perron',"Alors dis-lui que j'arrive. Et que je mixe gratuitement le premier soir. Je leur dois bien ça.");f.pnQ=4;setObj();saveGame();return}return t0()}}
  const gl=MAPS.gym_l,lb=gl&&gl.npcs.find(n=>String(n.talk).includes('Inspecteur Lambert'));if(lb&&!lb.__pn){lb.__pn=1;const t0=lb.talk;lb.talk=async()=>{const f=F();if(f.pnQ===6&&S.bag.carnetnoir){
    await say('Inspecteur Lambert',"C'est quoi, ça ? …Le registre du Baron. Les dates. Les sommes. Les noms.");
    await say('Inspecteur Lambert',"Mon commissaire. Deux de mes collègues. L'échevin des travaux. Je m'en doutais. Je n'avais jamais de preuve.");
    await say('Inspecteur Lambert',"Gamin, tu viens de me donner de quoi nettoyer Liègenoir pour de bon. Dis à Jade et aux filles qu'elles témoigneront si elles le veulent, et que personne ne les touchera.");
    delete S.bag.carnetnoir;S.money+=8000;toast('money','+8 000 €');give('lumisphere',10);unlock('perron3');f.pnQ=7;setObj();saveGame();return}return t0()}}
 }catch(e){console.error('perron',e)}return r}}
{const j0=journal;journal=function(){const Q=j0(),f=F(),q=f.pnQ||0;if(pnAdulte()&&f.ch5done&&q>=1){
  const t=q===1?"Chasse les deux dealers (Momo et Lulu) du salon VIP du Perron Noir.":q===2?(f.ch6done?"Jade a une nouvelle idée : parle-lui.":"Le club tourne. Jade aura besoin de toi plus tard (après le chapitre 6)."):q===3?"Convaincs Lil Perron (Montagne de Bueren) de mixer au Perron Noir.":q===4?"Soirée d'ouverture : parle à Jade, et fais les lumières en rythme.":q===5?(f.ch7done?"Jade veut te parler, loin de la foule.":"Ta Carte Nuit Blanche t'ouvre tout le club. Jade te reparlera plus tard (après le chapitre 7)."):q===6?"Apporte le Carnet noir du Baron à l'Inspecteur Lambert (arène de Liègenoir).":q===7?(f.fin?"Le Perron Noir prépare une fête pour toi : va voir Jade.":"Lambert a arrêté onze complices du Baron. Jade te réserve une surprise, à la toute fin."):"La nuit des héros : le Perron Noir a fait la fête en ton honneur.";
  Q.push({html:`<span class="grow">${q>=8?'✅':'▫️'} <b>Les Nuits du Perron</b><br><small>${t}</small></span>`})}return Q}}
{const st=document.createElement('style');st.textContent=`body.pnIvre #game,body.pnIvre canvas{animation:pnIvre 3.2s ease-in-out}@keyframes pnIvre{0%,100%{filter:none;transform:none}30%{filter:blur(1.5px) hue-rotate(40deg);transform:rotate(1.2deg) scale(1.02)}60%{filter:blur(1px) hue-rotate(-30deg);transform:rotate(-1deg) scale(1.01)}}`;document.head.appendChild(st)}
