/* ===== Les Voyageurs d'Ardenval (v2.8, hors ligne) =====
   Margaux, Idriss et Elsa parcourent Ardenval : une ville par jour de jeu (à partir de la Médaille Terril), et dans la ville
   ils se promènent librement (chemin calculé vers un point au hasard, pause, nouveau point). On leur parle par un menu :
   duel, échange (un seul par Voyageur, pour toujours), leur journée ; petit cadeau une fois par jour quand l'amitié est haute.
   Le mode en ligne (joueurs en direct, Salon des Dresseurs, discussion libre via Claude, sauvegarde en ligne) est mis de côté
   dans archives/en-ligne/reseau.js (non chargé). État conservé : S.reseau = {v:{id:{met,rel,notes,hist,duels,cadeau,troc,team}}, luc}. */
const VOYN={ok:false,day:-1,dayT:0,t0:0};
const netEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const netTxt=(s,n=280)=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g,' ').slice(0,n);
function netR(){S.reseau=S.reseau||{};const R=S.reseau;R.v=R.v||{};R.luc=R.luc||{hist:[],notes:[]};for(const k in VOY)R.v[k]=R.v[k]||{met:0,rel:2,notes:[],hist:[],duels:[0,0],cadeau:-1,troc:-1,team:VOY[k].team.slice()};return R}
CH.margaux={skin:'#e8c4a0',hair:'#d83a6a',hs:'spiky',shirt:'#141016',jacket:'#d83a6a',pants:'#2b2b33',boots:'#f4f4f4',eye:'#3a6a8a',studs:1};
CH.idriss={skin:'#a8724a',hair:'#141014',hs:'curly',shirt:'#f6c80f',jacket:'#2f6f5a',pants:'#3a3028',boots:'#5a3a22',eye:'#3a2a1a',glasses:1};
CH.elsa={skin:'#f2d8c0',hair:'#e8c87a',hs:'bun',shirt:'#7fd0ff',coat:1,pants:'#3a4a6a',boots:'#8a5a3a',eye:'#3a8a5a',hat:'beret',hatC:'#d8232a'};
const VOY={
 margaux:{n:'Margaux',col:'#d83a6a',adj:1,team:['echassor','cokelin','crevettor','cervolt'],
  perso:"Margaux, 19 ans, dresseuse compétitive et taquine, venue de Charleroc. Elle vise la Ligue d'Ardenval, adore les duels, chambre gentiment, déteste perdre mais reconnaît toujours une belle victoire. Elle parle vite, avec de l'argot carolo (« Dis, fieu ! »).",
  lignes:["Dis, fieu ! T'as l'air en forme. Un petit duel pour te réveiller ?","J'ai battu trois dresseurs ce matin. Avant le café. Ça te dit, un quatrième ?","Un jour, je serai Championne. Toi, tu pourras dire que tu m'as connue.","T'as vu mon Échassor ? Il tient debout sur une patte pendant une heure. Moi, deux minutes."]},
 idriss:{n:'Idriss',col:'#2f6f5a',adj:-2,team:['canardin','escargolin','moulivent','fagnelin'],
  perso:"Idriss, 24 ans, collectionneur passionné et marchand ambulant de Bruxellia. Il veut compléter son Lumidex, adore les échanges, les œufs et les bonnes affaires, négocie avec humour mais toujours honnêtement. Calme, chaleureux, il appelle tout le monde « mon ami ».",
  lignes:["Mon ami ! Tu as des Lumons en double ? J'ai peut-être ce qu'il te manque.","Un Lumidex complet, c'est comme une collection de timbres. Mais qui mord.","J'ai croisé un Agnelys à Gandoux, la nuit. Enfin, je crois. Il faisait noir.","Échange honnête, sourire honnête. C'est la devise de ma famille."]},
 elsa:{n:'Elsa',col:'#7fd0ff',adj:-1,team:['mouettor','dunelle','gravenfant','chicorin'],
  perso:"Elsa, 27 ans, photographe et conteuse qui sillonne Ardenval avec son appareil. Elle connaît les légendes de chaque ville, s'intéresse sincèrement aux gens, pose des questions, raconte des anecdotes. Douce, curieuse, un peu rêveuse, elle offre volontiers de petits cadeaux.",
  lignes:["Ne bouge pas… Voilà ! Une photo de toi et de Laïka. Elle est réussie.","Tu savais que le Perron de Liègenoir a été volé, autrefois ? Les villes ont toutes une histoire.","Je collectionne les histoires. Tu m'en racontes une ?","Le plus beau coucher de soleil d'Ardenval ? Sur la digue de la Côte du Nord. Sans hésiter."]}};
const VOY_VILLES=[['charl',f=>f.charl],['brux',f=>f.brux],['jf',f=>f.jfSeen||f.hired],['anv',f=>f.anv],['lie',f=>f.lie],['namu',f=>f.namu],['bast',f=>f.bast],['gand',f=>f.gand],['cote',f=>f.cote]];
const VOY_SPOT={charl:[6,9],brux:[5,13],jf:[9,5],anv:[14,23],lie:[2,14],namu:[17,2],bast:[15,2],gand:[29,13],cote:[31,13]};
const VOY_LIEU={charl:'Charleroc',brux:'Bruxellia',jf:'Jourdanfritte',anv:'Anversaille',lie:'Liègenoir',namu:'Namuroc',bast:'Bastognac',gand:'Gandoux',cote:'la Côte du Nord',salon:'le Salon des Dresseurs'};
const VOY_TROC=k=>SP[k]&&!SP[k].unique&&!SP[k].fusion&&!SP[k].pre&&!k.startsWith('laik')&&k!=='lucinelle';
const netHash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
function netRng(seed){let s=seed||1;return()=>{s=(Math.imul(s,1103515245)+12345)>>>0;return s/4294967296}}
function voyLv(k){const L=(S.party||[]).map(m=>m.lv),top=L.length?Math.max(...L):10,b1=!!(S.flags&&F().badge1);return b1?Math.max(8,Math.min(80,top+VOY[k].adj)):Math.max(3,top-1)}
function voyVille(k,d=dayNum()){const f=F(),L=VOY_VILLES.filter(([id,ok])=>MAPS[id]&&ok(f));if(!L.length)return null;return L[netHash(k+':'+d)%L.length][0]}
function voyJournal(k,d=dayNum()){const r=netRng(netHash('j'+k+d)),R=netR().v[k],sp=R.team[(r()*R.team.length)|0],w=Object.keys(VOY_LIEU)[(r()*9)|0];
 const L=[`a capturé un ${SP[sp]?SP[sp].n:'Lumon'} près de ${VOY_LIEU[w]}`,`a gagné trois duels à ${VOY_LIEU[w]}`,`a fait éclore un œuf au Ranch`,`a mangé des frites à ${VOY_LIEU[w]} (deux cornets)`,`s'est perdu·e sur la route de ${VOY_LIEU[w]}`,`a entraîné son ${SP[sp]?SP[sp].n:'Lumon'} toute la matinée`];return L[(r()*L.length)|0]}
function voyFree(m,x0,z0){for(let r=2;r<=7;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;const x=x0+dx,z=z0+dz,k=x+','+z;
  if(x<1||z<1||x>=m.W-1||z>=m.H-1||m.solid[z*m.W+x]||m.doors[k]||m.steps[k]||m.signs[k]||m.npcs.some(n=>n.x===x&&n.z===z))continue;return[x,z]}return[x0,z0]}
function voyPlace(){if(!VOYN.ok)return;const f=F(),on=!!f.badge1,d=dayNum();VOYN.day=d;
 for(const k in VOY){const v=VOY[k],c=v.c;if(!c)continue;const id=on?voyVille(k,d):null;if(!id){c.show(false);continue}
  const m=MAPS[id],[x0,z0]=VOY_SPOT[id]||[5,5];if(c.map!==m){const o=c.map;o.npcs.splice(o.npcs.indexOf(c),1);m.npcs.push(c);const[x,z]=voyStart(k,m,x0,z0);c.setMap(m,x,z);c.pz=z;c.home=[x,z];c.path=null;c.wt=1+rnd()*3;c.place();c.snap()}c.show(true)}}

// ---- promenade libre : un chemin (largeur d'abord) vers un point au hasard de la carte
function roamOK(m,x,z,n){if(x<1||z<1||x>=m.W-1||z>=m.H-1||m.solid[z*m.W+x])return false;const k=x+','+z;if(m.doors[k]||m.steps[k]||m.signs[k]||m.items[k])return false;
 if(m.T&&m.T[z]&&'gL~'.includes(m.T[z][x]))return false;return true}
function roamField(m,x0,z0,max=2600){const W=m.W,prev=new Int32Array(W*m.H).fill(-2),dist=new Int16Array(W*m.H),q=[z0*W+x0];prev[q[0]]=-1;let h=0;
 while(h<q.length&&q.length<max){const i=q[h++],x=i%W,z=(i/W)|0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,j=nz*W+nx;if(nx<0||nz<0||nx>=W||nz>=m.H||prev[j]!==-2||!roamOK(m,nx,nz))continue;prev[j]=i;dist[j]=dist[i]+1;q.push(j)}}
 return{q,prev,dist,W}}
function roamPick(n,m,dmin=5,dmax=26){const F_=roamField(m,n.x,n.z),L=F_.q.filter(i=>F_.dist[i]>=dmin&&F_.dist[i]<=dmax);if(!L.length)return null;let i=L[(rnd()*L.length)|0];const p=[];
 while(i>=0&&F_.prev[i]>=0){p.push([i%F_.W,(i/F_.W)|0]);i=F_.prev[i]}return p.reverse()}
function voyStart(k,m,x0,z0){const[x,z]=voyFree(m,x0,z0);try{const F_=roamField(m,x,z),L=F_.q.filter(i=>F_.dist[i]>=3);if(L.length){const r=netRng(netHash(k+':'+dayNum()+':'+m.id)),i=L[(r()*L.length)|0];return[i%F_.W,(i/F_.W)|0]}}catch(e){}return[x,z]}
function roamStep(n,dt){if(n.moving)return;n.wt-=dt;if(n.wt>0)return;const m=n.map;
 if(!n.path||!n.path.length){n.path=null;if(rnd()<.35){n.face(['up','down','left','right'][rnd()*4|0]);n.wt=1.2+rnd()*2.5;return}n.path=roamPick(n,m);n.block=0;if(!n.path){n.wt=2;return}}
 const[nx,nz]=n.path[0];const occ=!walkable(m,nx,nz)||Math.hypot(player.px-nx,player.pz-nz)<1.2||(follower&&follower.map===m&&Math.hypot(follower.px-nx,follower.pz-nz)<1.1);
 if(occ){n.block=(n.block||0)+1;n.wt=.5;if(n.block>4)n.path=null;return}
 n.path.shift();n.face(dirTo(n,nx,nz));n.step(nx,nz,2.5);if(!n.path.length)n.wt=1.5+rnd()*3.5}
function voyTick(ts){const dt=Math.min(.1,ts-(VOYN.t0||ts));VOYN.t0=ts;if(!player||!cur||!S||!S.flags)return;
 const now=performance.now();if(now-VOYN.dayT>4000){VOYN.dayT=now;if(dayNum()!==VOYN.day&&!busy)try{voyPlace()}catch(e){}}
 if(busy||B||!cur.npcs)return;for(const n of cur.npcs)if(n.roam&&!n.hidden&&n.g.visible!==false)roamStep(n,dt)}
// ---- ta chambre (Ixellette) et la création des Voyageurs
let CHAMBRE=null;
function buildReseau(){
 for(const k in VOY){const v=VOY[k];v.c=npc(CHARL,k,1,1,'down',()=>voyTalk(k));v.c.roam=1;v.c.show(false)}VOYN.ok=true;
 {const X=3030,m=CHAMBRE=room('chambre',9,7,X,'W','#e8d8c8',()=>goMap(TOWN,5,21,'down'));m.song='hope';
  box(m.group,1.6,.45,2.2,X+1.5,.25,2.5,'#3a4a8a',{ol:.03});box(m.group,1.6,.2,.5,X+1.5,.55,1.6,'#f0f0f0',{ol:.02});solidRect(m,1,2,2,2);
  add(m.group,new THREE.CylinderGeometry(.5,.45,.25,14),'#a04a2a',X+6.9,.18,4,{ol:.02});setSolid(m,7,4);m.signs['7,4']=async()=>say('',"Le panier de Laïka. Il y a dedans une chaussette, deux os et une de tes baguettes de batterie. Mystère.");
  box(m.group,1.4,.9,.06,X+4,1.6,.5,'#141016',{ol:.02});plane(m.group,1.2,.7,X+4,1.6,.54,labelTex('PHUB ? NON. PUNK.','#141016','#ff3b5c',512,256,48));
  glowAt(m.group,X+6.5,1.8,1,'#ffb84a',1.4);NPC.lucCh=npc(m,'luciole',6,2,'down',lucioleChambre);NPC.lucCh.show(false)}
 {const old=TOWN.doors['5,20'];TOWN.doors['5,20']=async()=>{if(!S.party.length)return old();await goMap(CHAMBRE,4,5,'up')};for(const k of['1,2','2,2','1,3','2,3'])CHAMBRE.signs[k]=old}
 BRUX.doors['25,4']=async()=>say('',"Une odeur de gaufre de Bruxelles. Derrière la porte, quelqu'un répète du saxophone. Personne ne répond.");
 ANIMS.add({fx:voyTick})}
{const rn=refreshNPCs;refreshNPCs=function(){rn();try{voyPlace();if(NPC.lucCh)NPC.lucCh.show(!!F().lucCouple)}catch(e){}}}
// ---- parler à un Voyageur (menu)
const VOY_CADEAUX=['sirop','supersirop','lumisphere','superlumi','speculoos'];
async function voyTalk(k){const v=VOY[k],R=netR().v[k],d=dayNum();
 if(!R.met){R.met=1;await say(v.n,k==='margaux'?"Hé, toi ! Le rockeur avec le chien ! On m'a parlé de toi. Margaux, dresseuse. Je vais à la Ligue. Toi aussi ? Alors on est rivaux. Officiellement.":k==='idriss'?"Bonjour, mon ami ! Idriss, collectionneur et marchand ambulant. Je parcours Ardenval pour compléter mon Lumidex. Si tu veux échanger, je suis ton homme.":"Oh, pardon, je te prenais en photo. Elsa. Je voyage, je photographie, je collectionne les histoires d'Ardenval. On se croisera souvent, je crois.");
  await say('',`${v.n} fait partie des Voyageurs : ils parcourent Ardenval comme toi, changent de ville chaque jour, et se souviennent de vos rencontres.`)}
 const lv=voyLv(k);
 if(R.rel>=4&&R.cadeau!==d&&ITEMS){const o=VOY_CADEAUX[netHash(k+d)%VOY_CADEAUX.length];if(ITEMS[o]){R.cadeau=d;await say(v.n,k==='elsa'?"Tiens, j'ai trouvé ça en chemin. Ça te servira plus qu'à moi.":k==='idriss'?"Un petit cadeau, mon ami. Gratuit ! Ne le dis à personne, ça ruinerait ma réputation.":"Tiens, cadeau. Non, je ne suis pas devenue gentille. C'est juste que j'en avais trop.");give(o)}}
 for(;;){const opts=['⚔ Un duel','📖 Ta journée ?'].concat(R.troc>=0?[]:['⇄ Un échange']).concat(['Au revoir']);
  const c=await choose(`${v.n} · ${'♥'.repeat(Math.max(1,Math.round(R.rel/2)))}`,v.lignes[netHash(k+d+R.hist.length)%v.lignes.length],opts),lab=opts[c];
  if(lab==='Au revoir'){await say(v.n,k==='margaux'?"Allez, file. Et entraîne-toi, hein !":k==='idriss'?"Bonne route, mon ami !":"À bientôt ! Je t'enverrai les photos.");break}
  if(lab==='📖 Ta journée ?'){R.hist.push(['a','journée '+d]);if(R.hist.length>24)R.hist.shift();await say(v.n,`Aujourd'hui ? J'${voyJournal(k).replace(/^a /,'ai ').replace(/^s'est perdu·e/,'me suis perdu'+(k==='idriss'?'':'e'))}.`);R.rel=Math.min(10,R.rel+(R.hist.length%4===0?1:0));continue}
  if(lab==='⚔ Un duel'){const r=await battle({trainer:{name:v.n+(k==='idriss'?', Voyageur':', Voyageuse'),key:k,smart:.62,prize:lv*10,mons:R.team.filter(s=>SP[s]).slice(0,F().badge1?4:2).map(s=>mkMon(s,lv)),
    win:k==='margaux'?"…Bien joué, fieu. La prochaine, elle est pour moi.":k==='idriss'?"Une défaite honnête, mon ami. Je la range dans ma collection.":"Quel combat ! J'ai tout photographié. Enfin, presque tout.",lose:"À charge de revanche !"}});
   if(r==='win'){R.duels[0]++;R.rel=Math.min(10,R.rel+1);R.notes.push(`Le joueur m'a battu en duel le jour ${d}.`)}else if(r==='lose'){R.duels[1]++;R.notes.push(`J'ai battu le joueur en duel le jour ${d}.`)}if(R.notes.length>10)R.notes.splice(0,R.notes.length-10);saveGame();break}
  if(lab==='⇄ Un échange'){const sp=R.team.find(VOY_TROC);const L=S.party.filter(m=>VOY_TROC(m.sp));if(!sp||S.party.length<2||!L.length){await say(v.n,"Garde ton équipe, va. Reviens quand tu auras un Lumon à échanger.");continue}
   await say(v.n,`Un échange ? Un seul entre nous, alors choisis bien. Je te propose mon ${SP[sp].n}.`);
   const i=await pickList(`Quel Lumon donner à ${v.n} contre ${SP[sp].n} ?`,S.party.map(m=>({html:partyRow(m),dis:!VOY_TROC(m.sp)})));if(i<0)continue;const mine=S.party[i];
   const neu=mkMon(sp,Math.max(5,mine.lv));calc(neu);neu.hp=neu.mhp;S.party.splice(i,1);const w=receiveMon(neu);S.dex.seen[sp]=S.dex.caught[sp]=1;
   R.team[R.team.indexOf(sp)]=mine.sp;R.troc=d||0;R.notes.push(`Le joueur m'a échangé son ${nm(mine)} contre mon ${SP[sp].n}.`);refreshFollower();saveGame();
   await tradeAnimSafe(mine,neu,v.n);await banner(`${SP[sp].n} rejoint ${w==='box'?'ton PC':'ton équipe'} !`,`Échange avec ${v.n}`,2200);saveGame();break}}
 saveGame()}
// ---- Luciole, dans ta chambre (si vous êtes en couple)
async function lucioleChambre(){const R=netR().luc,L='Luciole',f=F();
 const LIG=["T'as encore laissé tes baguettes sur mon côté du lit. …Je rigole. C'est notre côté.","Laïka a mangé une de mes chaussettes. Je crois qu'elle m'a adoptée.","Tu sais ce que j'aime ici ? Personne ne crie. Enfin, sauf ta tante quand il n'y a plus de soupe.","Raconte-moi un truc. N'importe quoi. J'aime bien ta voix quand tu racontes des bêtises."];
 const SOUV=["Notre première rencontre ? Tu m'as regardée comme si j'allais te mordre. J'y ai pensé, hein.","Liègenoir. Le Baron. Toi qui fonces sans réfléchir. J'ai jamais eu aussi peur. Ni été aussi fière.",f.ch9done?"La Côte du Nord. Mon père. Sans toi, je ne lui aurais jamais reparlé.":"Le jour où j'ai quitté les Kétosaures. Tu étais là. C'est tout ce qui compte."];
 const NOUS=["Nous ? Un appart, un chien, un Noctiluce, une batterie. Les voisins vont adorer.","Je pense qu'on fait une bonne équipe. Ne le répète pas, j'ai une réputation.",f.champion?"Toi, Champion. Moi, la copine du Champion. …Non. Moi, Luciole. Et toi, mon Champion.":"D'abord la Ligue. Après, on verra. Mais on verra ensemble."];
 await say(L,R.hist.length?LIG[netHash('l'+dayNum()+R.hist.length)%LIG.length]:"Hé. Ferme la porte, ta tante écoute aux portes. …Alors, ta journée ?");
 for(;;){const c=await choose(L,"Tu veux parler de quoi ?",['🎸 Un souvenir','🌙 Et nous ?','À plus tard']);if(c===2){await say(L,"File. Et embrasse Laïka pour moi. Enfin, caresse-la. Tu m'as comprise.");break}
  const A=c?NOUS:SOUV,t=A[netHash(c+':'+R.hist.length)%A.length];R.hist.push(['a',t]);while(R.hist.length>24)R.hist.shift();await say(L,t)}
 saveGame()}
// la date de la dernière sauvegarde (affichée dans les emplacements de sauvegarde)
{const sg=saveGame;saveGame=function(){sg();try{localStorage.setItem('lumons_save_t',String(Date.now()))}catch(e){}}}
