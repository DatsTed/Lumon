/* ---- v3.7 : la Route 7 s'ouvre vers l'ouest — LES GROTTES DE REMOUCHAMPS ---- (v4.0 : rebaptisées, la Grotte de Han existe déjà au nord de la Route 7)
   Galeries en labyrinthe (Lumons des cavernes), la Cathédrale et son spectacle de lumières, le Rubicon souterraine.
   Quête « Perdu sous terre » : Noah a suivi un Grottenoir dans les grottes ; on le retrouve à la Cathédrale,
   et on ressort en barque par le Rubicon (la plus longue navigation souterraine du monde), avec la cloche des bateliers et son écho. */
let HAN=null;
Object.assign(ACH,{han:['Écho du Rubicon','Ramener Noah des grottes de Remouchamps']});
// # rocher, ~ rivière, . sol (x = 1 à 17, z = 1 à 13) ; le quai est en (3,3)
const HAN_GRILLE=["~~...............","~~..#.......#....","~~#..............","~~...#.......#...","~~...............","~~####.#####.####","~~.....#...#.....",
 "~~.###.#.#.#.###.","~~.#...#.#...#...","##.#.###.#####.##","#..#.....#.......","#.####.#.#.####.#","#......#........#"];
function buildHan(){
 const X=9300,W=19,H=15,m=HAN=room('han',W,H,X,'D','#3a3430',()=>goMap(ROUTE7,1,21,'right'),T=>{for(let z=1;z<=13;z++)for(let x=1;x<=17;x++){const c=HAN_GRILLE[z-1][x-1];if(c==='#')T[z][x]='r';if(c==='~')T[z][x]='~'}});m.song='keto';
 // colonnes de la Cathédrale : une stalagmite et une stalactite qui se rejoignent
 for(const[x,z]of[[5,2],[13,2],[6,4],[14,4]]){add(m.group,new THREE.ConeGeometry(.45,2.2,8),'#b8a890',X+x,1.1,z,{ol:.02});const c=add(m.group,new THREE.ConeGeometry(.35,1.6,8),'#a89880',X+x,3,z,{ol:.02});c.rotation.x=PI}
 for(const[x,z]of[[4,8],[12,9],[16,11],[2,12],[10,7],[15,7]]){add(m.group,new THREE.ConeGeometry(.14,.7,6),'#c8b8a0',X+x+.3,.35,z+.3,{ol:false})}
 // le spectacle de lumières de la Cathédrale
 m.spots=[];for(const[x,z]of[[6,1.5],[10,3],[14,1.5]]){try{const l=new THREE.PointLight('#ff6a3a',1.1,7);l.position.set(X+x,2.6,z);m.group.add(l);m.spots.push(l)}catch(e){}}
 m.anim.push(t=>m.spots.forEach((l,k)=>{const h=(t*.08+k/3)%1;if(l.color&&l.color.setHSL)l.color.setHSL(h,.8,.55)}));
 // le quai et la barque
 box(m.group,1,.3,1,X+3,.15,3,'#6a4a2a',{ol:.02});m.signs['3,3']=hanBarque;
 {const b=new THREE.Group();b.position.set(X+1.5,0,3);m.group.add(b);box(b,.9,.35,2.2,0,.12,0,'#5a3a22',{ol:.02});box(b,.8,.06,.3,0,.32,-.5,'#7a5a3a',{ol:false});box(b,.8,.06,.3,0,.32,.4,'#7a5a3a',{ol:false});m.barque=b}
 sg(m,10,12,"GROTTES DE REMOUCHAMPS — « Suivez le guide ! » (Le guide est malade aujourd'hui. Suivez les flèches.) ↑ La Cathédrale · Embarcadère du Rubicon",false);
 sg(m,8,5,"LA CATHÉDRALE — la plus grande salle des grottes. Ici, on éteint tout et on écoute le silence. Puis on rallume tout, en couleurs.",false);
 m.grassRate=.08;m.wildTile=(x,z)=>z>=7;m.wildAt=()=>{const L=qLv(-6);return[['grottenoir',L,L+2,12],['hanflette',L,L+1,9],['stalagnon',L+1,L+2,7],['gravenfant',L+1,L+3,4]]};
 const n=npc(m,'kid',10,2,'down',noahTalk);m.noah=n;m.anim.push(()=>qShowNpc(n,!(F().hanQ>=3)))}
async function sofieTalk(){const f=F(),N='Sofie';
 if(f.hanQ===3)return say(N,"Noah ne parle plus que de ça : la barque, la cloche, l'écho. Il veut devenir guide. Ou Grottenoir. Il hésite encore.");
 if(f.hanQ)return say(N,"Les grottes sont juste là, à l'ouest. Noah est petit, il a un pull jaune. Je t'en supplie, ramène-le !");
 await say(N,"S'il vous plaît ! Mon fils Noah… il a vu un Grottenoir et il l'a suivi dans les grottes de Remouchamps ! Le guide est malade, il n'y a personne pour aller le chercher.");
 const c=await choose(N,"Vous voulez bien descendre le chercher ?",['Je le ramène','Pas maintenant']);
 if(c!==0)return say(N,"Je… je vais attendre ici. Il va revenir. Il va revenir.");
 f.hanQ=1;sfx(660,.1);await say(N,"Merci ! L'entrée est là, à l'ouest. Les galeries tournent dans tous les sens… Il adore la Cathédrale, la grande salle avec les lumières.");setObj()}
async function noahTalk(){const f=F(),N='Noah',m=HAN,X=m.ox;
 if(f.hanQ===2)return say(N,"Le guide dit qu'on sort par la rivière, en barque ! La barque est au bord de l'eau, à gauche. On y va ?");
 if(f.hanQ!==1)return say(N,"Chut ! J'écoute le silence. C'est le guide qui a dit de faire ça. Le silence fait « shhhh ».");
 let gr=null;await qCine(async()=>{qShot([X+10,2.6,6],[X+10,1,2]);await say(N,"Tu es venu me chercher ? J'ai suivi un Grottenoir, il était trop beau… Mais maintenant il veut pas me laisser partir !",{auto:2800});
  gr=monModel('grottenoir');gr.g.position.set(X+11,1.4,3);gr.g.scale.setScalar(.8*(MSCALE.grottenoir||1));m.group.add(gr.g);sfx(1800,.15,'sawtooth',.04);
  await tween(900,q=>{gr.g.position.set(X+11-Math.sin(q*PI*2)*1.2,1.4+Math.sin(q*PI*4)*.3,3+q*.6)});await say('',"Le Grottenoir pique en sifflant ! Il protège son territoire.",{auto:2000})});
 if(gr){m.group.remove(gr.g);disposeModel&&disposeModel(gr)}
 if(!alive().length)return say(N,"Tes Lumons sont trop fatigués… Va les soigner, je t'attends. Je bouge pas. Promis.");
 const r=await battle({wild:mkMon('grottenoir',qLv(-5))});S.dex.seen.grottenoir=1;if(r==='lose')return;
 f.hanQ=2;setObj();await say(N,"Il est parti ! Merci ! Le guide dit qu'on sort par la rivière, en barque. La barque est au bord de l'eau, à gauche !")}
async function hanBarque(){const f=F(),m=HAN,X=m.ox;if(f.hanQ!==2)return say('',f.hanQ===3?"Le quai. La barque fait la navette, maintenant que le guide est guéri.":"Une barque amarrée au quai. Le Rubicon coule sous la roche, vers la lumière du jour.");
 await qCine(async()=>{const b=m.barque,P=player.g.position;qShot([X+5,2.2,5.5],[X+1.5,.5,3]);await say('Noah',"En barque ! Comme les vrais explorateurs !",{auto:1600});
  const n=m.noah;qShowNpc(n,false);qShowNpc(player,false);if(follower&&follower.g)follower.g.visible=false;
  const pg=new THREE.Group();b.add(pg);box(pg,.3,.5,.25,0,.6,-.4,'#2a2a3a',{ol:.02});tp(pg,SPH,'#f0c8a0',0,1,-.4,.14,.14,.14);box(pg,.24,.36,.2,0,.5,.4,'#f6c80f',{ol:.02});tp(pg,SPH,'#f0c8a0',0,.82,.4,.11,.11,.11);
  qSlowCam([X+4,2.4,b.position.z+3],[X+1.5,.5,b.position.z+1],.02);
  await tween(4200,q=>{b.position.z=3+q*6.5;b.position.x=X+1.5+Math.sin(q*PI*3)*.15;b.rotation.y=Math.sin(q*PI*4)*.06;if(CINE){CINE.tp.set(X+4,2.4,b.position.z+2.5);CINE.tl.set(X+1.5,.5,b.position.z+1.5)}});
  await say('Noah',"La cloche des bateliers ! Je peux sonner ? Je peux ?",{auto:1400});sfx(988,1.2,'sine',.14);sfx(1482,.9,'sine',.05);camShake(300,.03);
  for(let k=1;k<=3;k++){await sleep(420);sfx(988,.9,'sine',.12/(k+1))}flashScr('#ffffff',700,.85);await banner('Le jour !','la sortie du Rubicon',1600);
  b.remove(pg);b.position.set(X+1.5,0,3);b.rotation.y=0;qShowNpc(player,true);if(follower&&follower.g)follower.g.visible=true;
  await goMap(ROUTE7,2,21,'right');const R=ROUTE7;qShot([R.ox+5,2.2,R.oz+24],[R.ox+3,1,R.oz+21]);
  await say('Sofie',"NOAH ! Oh, mon chéri… Ne refais JAMAIS ça ! …Merci. Merci mille fois. La cloche, on l'a entendue jusqu'ici.",{auto:3000});
  await say('Noah',"Maman, j'ai sonné la cloche, et la montagne a répondu DING-ding-ding ! Et la barque a fait tout le tour sous la terre ! C'était trop bien !",{auto:2600})});
 f.hanQ=3;give('megalumi');give('supersirop',2);S.money+=3000;toast('money','+3 000 €');unlock('han');setObj();saveGame();await banner('Quête terminée','Perdu sous terre',2400)}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildHan();qdLinks4()}catch(e){console.error('quartiers4',e)}return r}}
function qdLinks4(){
 try{const n=(typeof WMN!=='undefined'?WMN:[]).find(q=>q.k==='ba');if(n&&!n.maps.includes('han'))n.maps.push('han');if(typeof RESPAWN!=='undefined')RESPAWN.han=['bast']}catch(e){console.error(e)}
 if(ROUTE7){for(let z=20;z<=22;z++)ROUTE7.steps['0,'+z]=()=>goMap(HAN,9,13,'up');sg(ROUTE7,3,19,"← GROTTES DE REMOUCHAMPS · La Cathédrale · Le Rubicon en barque",false);
  const t=freeTile(ROUTE7,[[3,22],[4,22],[3,20],[4,20],[5,22]]);if(t)npc(ROUTE7,'girl',t[0],t[1],'left',sofieTalk)}}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.hanQ)Q.push({html:`<span class="grow">${f.hanQ===3?'✅':'▫️'} <b>Perdu sous terre</b><br><small>${['','Retrouve Noah dans les grottes de Remouchamps (ouest de la Route 7). Il aime la Cathédrale.','Ressors avec Noah par la rivière : la barque est amarrée près de la Cathédrale.','Noah est rentré, avec un écho plein la tête.'][f.hanQ]}</small></span>`});return Q}}
