/* ---- v4.2 : la Route 8 s'ouvre vers le sud — BRUGES ----
   Les canaux et leurs ponts, la Grand-Place et sa friterie, la maison de la dentelle, le béguinage, le Lac d'Amour et ses cygnes.
   Quête-enquête « Le cygne disparu » : Lanchals, le plus vieux cygne de Bruges, a disparu. Trois indices (le pont, la dentellière,
   la friterie), trois suspects sur la Grand-Place : à toi de trouver qui l'a emmené. (Légende : depuis 1488, Bruges doit garder des cygnes.) */
let BRUGES=null;
Object.assign(ACH,{lanchals:['Long cou',"Retrouver Lanchals, le cygne de Bruges"]});
CH.peintre={skin:'#f0c8a0',hair:'#3a2a1a',hs:'mid',beard:1,beardC:'#3a2a1a',hat:'cap',hatC:'#c8232a',shirt:'#e8e0d0',apron:1,pants:'#3a3a4a',boots:'#2a1e14'};
CH.touriste={skin:'#f3cfa8',hair:'#c89a5a',hs:'long',hat:'cap',hatC:'#c8232a',shirt:'#6ac8e8',pants:'#e8d8b0',boots:'#c8a070'};
function bgIndices(){const f=F();return(f.bgC1?1:0)+(f.bgC2?1:0)+(f.bgC3?1:0)}
function bgIndice(k,txt){const f=F();if(f.bgQ!==1||f['bgC'+k])return;f['bgC'+k]=1;sfx(880,.08);toast('team',`Indice : ${bgIndices()}/3`);if(bgIndices()===3)toast('team',"Trois indices ! Sur la Grand-Place, parle aux suspects… et accuse le bon.")}
function cygne(g,x,y,z,sc=1){const s=new THREE.Group();s.position.set(x,y,z);s.scale.setScalar(sc);g.add(s);tp(s,SPH,'#f8f8f4',0,.25,0,.38,.22,.24);
 const c1=add(s,new THREE.CylinderGeometry(.06,.08,.45,8),'#f8f8f4',.26,.5,0,{ol:false});c1.rotation.z=-.35;tp(s,SPH,'#f8f8f4',.36,.76,0,.09,.08,.08);add(s,new THREE.ConeGeometry(.04,.14,6),'#f08a2a',.48,.74,0,{ol:false}).rotation.z=-PI/2;
 tp(s,SPH,'#f0f0ea',-.28,.34,0,.14,.12,.18);return s}
function buildBruges(){
 const W=28,H=20,m=BRUGES=makeMap('bruges',W,H,9900,0,'town'),g=m.group,T=grid(W,H),X=m.ox,Z=m.oz;treesRim(T,W,H,(x,z)=>z===0&&x>=12&&x<=14);
 rect(T,1,1,10,4,'g');rect(T,16,1,26,4,'g');rect(T,12,0,14,5,'#');rect(T,1,6,26,7,'~');rect(T,12,6,14,7,'c');rect(T,21,6,22,7,'c');ellipse(T,7,15.5,4.5,2.6,'~');rect(T,8,8,19,13,'c');rect(T,20,12,26,13,'c');
rect(T,12,14,13,18,'.');[[1,9],[2,18],[26,9],[25,4]].forEach(([x,z])=>{if(T[z][x]==='.')T[z][x]='T'});terrain(m,T);
 // les ponts de pierre
 for(const[x0,w]of[[13,3.2],[21.5,2.2]]){box(g,w,.25,2.4,X+x0,.2,Z+6.5,'#a89880',{ol:.02});for(const z of[5.35,7.65])box(g,w,.45,.18,X+x0,.5,Z+z,'#968670',{ol:.02})}
 // les maisons à pignons en escalier le long du canal (rive nord)
 const PIG=['#b9563c','#d8a870','#c8bca4','#8a4a3a','#e0c8a0'];for(let k=0;k<5;k++){const x=X+16.5+k*2.1,c=PIG[k];box(g,1.9,2.6,1.4,x,1.3,Z+4.9,c,{ol:.03});for(let s=0;s<3;s++)box(g,1.9-s*.6,.35,1.4,x,2.75+s*.35,Z+4.9,c,{ol:.02});box(g,.5,.7,.06,x,1.2,Z+5.62,'#3a4a5a',{ol:false});for(const z of[4,5]){setSolid(m,16+k*2,z);setSolid(m,17+k*2,z)}}
 // la barque des touristes
 {const b=new THREE.Group();g.add(b);box(b,2,.35,.9,0,.12,0,'#5a3a22',{ol:.02});box(b,1.6,.06,.7,0,.32,0,'#8a6a4a',{ol:false});m.anim.push(t=>{const q=(Math.sin(t*.15)+1)/2;b.position.set(X+3+q*16,0,Z+6.5);b.rotation.y=Math.cos(t*.15)>0?0:PI})}
 // la Grand-Place : friterie, maison de la dentelle
 box(g,1.6,1.2,1,X+10,.6,Z+9,'#f4e8d0',{ol:.03});box(g,1.8,.1,1.2,X+10,1.3,Z+9,'#d8232a',{ol:false});setSolid(m,9,9);setSolid(m,10,9);setSolid(m,11,9);for(const x of[9,10,11])m.signs[x+',9']=bgFrites;
 house(g,m,20,9,4,3,'#e8c8a0','#3a3a42',21);m.doors['21,11']=bgDentelle;
 // le béguinage (maisons blanches) et le Lac d'Amour
 for(const x of[15,19,23])house(g,m,x,15,3,3,'#f4f4f0','#7a3a2a',x+1);for(const x of[16,20,24])m.doors[x+',17']=async()=>say('Béguinage',"« Silence, s'il vous plaît. » Les béguines vivaient ici, entre elles, depuis le Moyen Âge. Le jardin est rempli de jonquilles. Même en hiver. On ne sait pas comment.");
 m.cygnes=[];for(let k=0;k<3;k++){const c=cygne(g,X+7,0,Z+15.5,.9);m.cygnes.push(c)}
 m.lanchals=cygne(g,X+7,0,Z+15,1.15);
 m.anim.push(t=>{m.cygnes.forEach((c,k)=>{const a=t*.25+k*2.1;c.position.set(X+7+Math.cos(a)*2.6,0,Z+15.5+Math.sin(a)*1.2);c.rotation.y=-a});
  const l=m.lanchals;if(!l.vol){l.visible=F().bgQ===3;const a=t*.18+1;l.position.set(X+7+Math.cos(a)*1.4,0,Z+15.5+Math.sin(a)*.7);l.rotation.y=-a}});
 // indice du pont : une plume et des traces
 tp(g,SPH,'#ffffff',X+11,.1,Z+8.1,.18,.04,.08);for(let k=0;k<4;k++)box(g,.14,.02,.24,X+11.3+k*.5,.03,Z+8.6+k*.5,'#4a5a6a',{ol:false});m.signs['11,8']=bgPont;setSolid(m,11,8);
 for(const[x,z]of[[8,8],[19,8],[8,13],[19,13]])lamp(g,m,x,z);
 sg(m,15,2,"BRUGES — « La Venise du Nord » (c'est elle qui le dit). Canaux · Grand-Place · Béguinage · Lac d'Amour.",true);
 m.grassRate=.12;m.wildAt=()=>{const L=qLv(-6);return[['pigeolet',L,L+1,30],['mouettor',L,L+1,25],['moulinet',L,L+2,25],['hannetonne',L,L+1,20]]};
 for(let x=12;x<=14;x++)m.steps[x+',0']=()=>goMap(ROUTE8,18,14,'up');arrows(m,[[12,0],[13,0],[14,0]],'up');
 NPC.jan=npc(m,'fisher',12,15,'left',janTalk);
 m.suspects={brenda:npc(m,'touriste',9,12,'right',()=>bgSuspect('brenda')),karel:npc(m,'fisher',15,10,'down',()=>bgSuspect('karel')),victor:npc(m,'peintre',18,12,'left',()=>bgSuspect('victor'))};
 {const ch=new THREE.Group();ch.position.set(X+18.7,0,Z+11.4);g.add(ch);for(const a of[-.25,.25])add(ch,new THREE.CylinderGeometry(.03,.03,1.4,5),'#6a4a2a',a,.7,0,{ol:false});box(ch,.7,.55,.04,0,1.05,.05,'#f4f0e4',{ol:.02});box(ch,.35,.22,.01,0,1.05,.08,'#e8eef8',{ol:false})}}
async function janTalk(){const f=F(),N='Jan, gardien des cygnes';
 if(f.bgQ===3)return say(N,"Lanchals est rentré. Il a l'air vexé, mais il est là. Victor vient le peindre tous les matins, maintenant. Avec sa permission.");
 if(f.bgQ===1)return say(N,`Tu as ${bgIndices()} indice${bgIndices()>1?'s':''} sur 3. Regarde du côté du pont, demande à la dentellière, et à la friterie de la Grand-Place. Les gens de Bruges voient tout.`);
 await say(N,"Catastrophe ! Lanchals a disparu ! Le plus vieux cygne de Bruges, celui au plus long cou !");
 await say(N,"Tu sais, depuis 1488, Bruges doit garder des cygnes sur ses canaux. C'est une punition de l'empereur Maximilien. Si on perd nos cygnes… je ne sais pas ce qui arrive, mais personne ne veut savoir.");
 const c=await choose(N,"Tu veux bien mener l'enquête ?",['J’enquête !','Pas maintenant']);
 if(c!==0)return say(N,"Je vais compter les cygnes. Encore. Un, deux, trois… toujours pas quatre.");
 f.bgQ=1;sfx(660,.1);setObj();await say(N,"Merci ! Commence par le pont : c'est là que je l'ai vu pour la dernière fois.")}
async function bgPont(){if(F().bgQ===1&&!F().bgC1){await say('',"Sur le quai, une grande plume blanche… et des traces de bottes mouillées qui partent vers la Grand-Place.");bgIndice(1);return}
 return say('',"Le pont de pierre, au-dessus du canal. Les touristes s'y arrêtent pour la photo. Les cygnes, eux, passent dessous sans s'arrêter.")}
async function bgDentelle(){const f=F(),N='Agnès, dentellière';if(f.bgQ===1&&!f.bgC2){await say(N,"Un cygne ? Ce matin, quelqu'un est passé devant ma fenêtre avec un béret rouge et un grand sac… un sac qui bougeait tout seul. Et qui faisait « kwak ».");bgIndice(2);return}
 return say(N,"La dentelle aux fuseaux : cent fuseaux, mille épingles, et beaucoup de patience. Ce napperon-ci m'a pris trois mois. Ne pose pas ton sirop dessus.")}
async function bgFrites(){const f=F(),N='Friterie « Den Frietkot »';if(f.bgQ===1&&!f.bgC3){await say(N,"Un client bizarre, ce matin : trois cornets, sans sauce, « pour un ami qui ne mange pas de mayonnaise ». Il avait de la peinture plein les mains.");bgIndice(3);return}
 return say(N,"Frites, sauce andalouse, et un « bicky » si tu as très faim. Ici, on cuit deux fois. Comme partout en Belgique. Mais ici, on le fait mieux.")}
const BG_SUSP={brenda:['Brenda, touriste',"Ce béret ? Souvenir de Paris ! Bruges est encore plus belle que sur les photos.","Moi ?! Regarde mes pieds : des sandales. Et je ne sais pas peindre, même pas un mur. Ce n'est pas moi !"],
 karel:['Karel, pêcheur',"Des bottes, une épuisette, un grand sac. L'équipement du pêcheur. Ici, on pêche surtout des vélos tombés dans le canal.","Un béret ? Jamais de la vie ! J'ai une casquette, moi, et elle est bleue. Et pas une tache de peinture. Ce n'est pas moi !"],
 victor:['Victor, peintre',"Je peins les canaux. Les canaux, les ponts, les… canaux. Rien d'autre. Surtout pas des cygnes.",null]};
async function bgSuspect(k){const f=F(),[N,txt,non]=BG_SUSP[k];
 if(f.bgQ===3)return say(N,k==='victor'?"Lanchals pose pour moi tous les matins, maintenant. Il a un très bon profil. Le gauche.":"Quelle histoire, ce cygne ! On en parlera encore dans cent ans.");
 if(f.bgQ!==1||bgIndices()<3)return say(N,txt);
 const c=await choose(N,txt,['L’accuser !','Lui parler']);if(c!==0)return;
 if(non)return say(N,non);
 await say(N,"Moi ?! …Bon. D'accord. Mais je ne le rendrai pas sans me battre ! C'est le plus beau modèle de toute la Flandre !");
 if(!alive().length)return say(N,"Tes Lumons sont épuisés. Reviens quand tu voudras… je ne bouge pas, j'ai un tableau à finir.");
 const L=qLv(-5),r=await battle({trainer:{name:'Peintre Victor',key:'peintre',smart:.5,prize:0,mons:[mkMon('pigeolet',L),mkMon('mouettor',L+1)]}});if(r!=='win')return;
 f.bgQ=2;await bgFin()}
async function bgFin(){const f=F(),m=BRUGES,X=m.ox,Z=m.oz,l=m.lanchals;
 await qCine(async()=>{qShot([X+14,2.8,Z+13.6],[X+17.5,1,Z+11.5]);await say('Victor, peintre',"Je voulais juste le peindre. Rien qu'un portrait. Il a un si beau cou…",{auto:2600});
  l.vol=1;l.visible=true;l.position.set(X+18,.6,Z+12);sfx(700,.2,'triangle',.05);await say('',"Du sac sort un cygne immense, vexé, qui déploie ses ailes : Lanchals !",{auto:2000});
  qSlowCam([X+13,4.5,Z+18.2],[X+11,1,Z+14],.02);
  await tween(2600,q=>{l.position.set(X+18-q*10,.6+Math.sin(q*PI)*3,Z+12+q*3.5);l.rotation.y=PI*.85;l.scale.setScalar(1.15+Math.sin(q*PI*8)*.05)});sfx(300,.4,'sine',.04);
  qShot([X+13,2.4,Z+18.5],[X+8,.4,Z+15.5]);
  await say('Jan, gardien des cygnes',"Lanchals ! Te revoilà ! …En 1488, Bruges a fait couper la tête d'un certain Pieter Lanchals. Dans son blason, il y avait un cygne. « Lange hals », long cou.",{auto:3800});
  await say('Jan, gardien des cygnes',"Alors l'empereur a ordonné : Bruges gardera des cygnes, pour toujours. Et on les garde. Même quand ils se laissent enlever par des peintres.",{auto:3600});
  l.vol=0});
 f.bgQ=3;give('megalumi');give('supersirop',2);S.money+=3000;toast('money','+3 000 €');unlock('lanchals');setObj();saveGame();await banner('Quête terminée','Le cygne disparu',2400)}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildBruges();qdLinks9()}catch(e){console.error('quartiers9',e)}return r}}
function qdLinks9(){
 try{const n=(typeof WMN!=='undefined'?WMN:[]).find(q=>q.maps&&q.maps.includes('route8'));if(n&&!n.maps.includes('bruges'))n.maps.push('bruges');if(typeof RESPAWN!=='undefined')RESPAWN.bruges=RESPAWN.route8||['gand']}catch(e){console.error(e)}
 if(ROUTE8){for(let x=17;x<=19;x++)ROUTE8.steps[x+',15']=()=>goMap(BRUGES,13,1,'down');const t=freeTile(ROUTE8,[[16,13],[20,13],[16,12],[20,12]]);if(t)sg(ROUTE8,t[0],t[1],"↓ BRUGES · Canaux · Grand-Place · Lac d'Amour",false)}}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.bgQ)Q.push({html:`<span class="grow">${f.bgQ===3?'✅':'▫️'} <b>Le cygne disparu</b><br><small>${f.bgQ===3?'Lanchals nage de nouveau sur le Lac d’Amour.':bgIndices()<3?`Indices : ${bgIndices()}/3 (le pont, la dentellière, la friterie de la Grand-Place).`:'Trois indices : béret rouge, bottes, peinture. Sur la Grand-Place, accuse le bon suspect.'}</small></span>`});return Q}}
