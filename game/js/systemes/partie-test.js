/* ================= RETOURS DE PARTIE (v5.3) =================
   Corrections tirées de la partie jouée par Claude (docs/RETOURS-PARTIE-CLAUDE.md), par priorité :
   1. Les animaux et passants errants ne se mettent plus devant une porte et s'écartent quand le joueur reste collé à eux.
   2. AUTO prudent : le combat auto se met en pause quand le Lumon passe sous 25 % de ses PV (une fois par Lumon et par combat) ;
      il reprend tout seul dès que le Lumon actif repasse au-dessus (soigné ou remplacé).
   3. Le Sbire Kétosaure de la Route 1 est annoncé par le Scout Jules, et son Terrilou passe du niveau 7 au 6.
   4. Revanche visible : un dresseur battu le dit (« Reviens plus tard… »), puis une icône VS l'annonce et lui parler la propose.
   5. Capture lisible : chance affichée sous le nom du Lumon sauvage, bonus si l'adversaire est endormi, empoisonné… (×1,5)
      ou si une de ses stats a baissé (×1,25 : Aboiement sert enfin à quelque chose).
   6. Astuce « objet tenu » après la première victoire, tant qu'aucun Lumon ne tient d'objet.
   Chargé après succes-ecran.js. */

/* ---------- 1. Errants ---------- */
function prDoorNear(m,x,z){const d=m.doors||{};return !!(d[x+','+(z-1)]||d[x+','+(z+1)]||d[(x-1)+','+z]||d[(x+1)+','+z])}
wanderTick=function(dt){if(busy||B||!cur||!cur.npcs)return;try{prTrainers()}catch(e){}
 const pd=(x,z)=>Math.hypot(player.px-x,player.pz-z);
 for(const n of cur.npcs){if(n.patrol&&!n.hidden){patrolStep(n,dt);continue}if(!n.wander||n.hidden||n.moving)continue;
  const near=pd(n.x,n.z)<1.1,door=prDoorNear(cur,n.x,n.z);if((near||door)&&n.wt>1)n.wt=1;n.wt-=dt;if(n.wt>0)continue;n.wt=near?.7:2.2+rnd()*4.5;
  if(!near&&!door&&rnd()<.3){n.face(['up','down','left','right'][rnd()*4|0]);continue}
  const ds=['up','down','left','right'].sort(()=>rnd()-.5),R=(n.wr||2)+(near||door?1:0);
  // passe 0 : toutes les règles ; si l'errant gêne le joueur et ne trouve rien, passes 1-2 : il peut frôler le Lumon qui suit, puis une case près d'une porte
  for(let lv=0,ok=false;lv<(near?3:1)&&!ok;lv++)for(const d of ds){const[dx,dz]=DV[d],nx=n.x+dx,nz=n.z+dz,k=nx+','+nz;
   if(Math.abs(nx-n.home[0])>R+(lv?1:0)||Math.abs(nz-n.home[1])>R+(lv?1:0))continue;if(!walkable(cur,nx,nz)||cur.doors[k]||cur.steps[k]||cur.signs[k]||cur.items[k])continue;
   if(cur.T&&cur.T[nz]&&'gL~'.includes(cur.T[nz][nx]))continue;if(lv<2&&prDoorNear(cur,nx,nz))continue;
   if(pd(nx,nz)<1.3)continue;if(near&&pd(nx,nz)<=pd(n.x,n.z))continue;
   if(lv<1&&follower&&follower.map===cur&&Math.hypot(follower.px-nx,follower.pz-nz)<1.1)continue;n.face(d);n.step(nx,nz,near?3.4:2.3);ok=true;break}}};

/* ---------- 2. AUTO prudent ---------- */
{const a0=act;act=function(){try{const m=B&&B.me;if(m&&B.noAuto===2&&m.hp>m.mhp*.25){B.noAuto=0;autoBarDraw()}   // soigné ou remplacé : l'AUTO reprend tout seul
  else if(m&&OPT.bauto&&!B.noAuto&&m.hp>0&&m.hp<=m.mhp*.25&&B.lowW!==m){B.lowW=m;B.noAuto=2;autoBarDraw();sfx(330,.12,'square');sfx(262,.16,'square')}}catch(e){}return a0.apply(this,arguments)}}
{const bm=bMenu;bMenu=function(h){if(h&&B&&B.noAuto===2)h=String(h).replace(/Nouveau Lumon : le combat auto attend tes ordres \(touche AUTO pour le relancer\)\./,'⚠ PV bas : combat auto en pause. Soigne ou change de Lumon (l\'AUTO reprend tout seul), ou touche AUTO.');return bm.apply(this,[h,...[].slice.call(arguments,1)])}}

/* ---------- 3. Sbire Kétosaure de la Route 1 ---------- */
ketoFirst=async function(){const f=F();f.keto1=1;f.ketoCd=60;const c=await ketoApproach('keto');if(!c)return;c.keyName='keto';const N='Sbire Kétosaure';
 await say(N,"Ohé, le rockeur ! Ouais, toi, avec ta chienne. Tu sais à qui t'as affaire ? On est les Kétosaures, fieu. Le crew de Snow.");
 await say(N,"Snow, c'est le roi de la nuit d'Ardenval. Ses concerts, sa musique… et le reste, si tu vois ce que je veux dire.");
 await say(N,"Et si un jour tu croises Luciole, sa protégée… baisse les yeux. Personne ne la regarde en face.");
 await say('',"Tu vois très bien. Les sachets dans sa sacoche, tu les connais. Tu as passé des années à t'en sortir.");
 const r=await ketoBattle(c,"Bon, assez parlé. On va voir si t'as les crocs !",[mkMon('pigeolet',6),mkMon('terrilou',6)],N);
 if(r==='win'){await say(N,"Ok, ok… T'es pas un touriste, toi. Mais on est partout, tu sais. Partout.");f.ketoN=1}
 await tween(300,q=>{c.k=1-q;c.place()});killTemp(c);setObj()};
const PR_JULES=" Par contre, fais gaffe : plus haut, un type en veste noire cherche la bagarre. Soigne tes Lumons avant de monter !";

/* ---------- 4. Revanche visible ---------- */
let PR_VS=null;function prVsTex(){if(PR_VS)return PR_VS;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 x.translate(64,60);x.fillStyle='rgba(29,22,38,.82)';x.strokeStyle='#ffd84a';x.lineWidth=6;x.shadowColor='#ffb000';x.shadowBlur=12;x.beginPath();x.arc(0,0,40,0,7);x.fill();x.stroke();
 x.beginPath();x.moveTo(-10,37);x.lineTo(0,56);x.lineTo(10,37);x.fillStyle='#ffd84a';x.fill();x.shadowBlur=0;x.fillStyle='#fff';x.font='900 34px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('VS',0,2);
 return PR_VS=new THREE.CanvasTexture(c)}
function prTrainers(){if(!cur||!cur.trainers)return;const f=F(),t=performance.now()/1000;
 for(const tr of cur.trainers){const c=tr.c;if(!c||!c.g)continue;
  if(tr.flag==='jules'&&tr.win&&!tr.win.includes('veste noire'))tr.win+=PR_JULES;
  if(!tr.__pr&&c.talk){tr.__pr=1;const t0=c.talk;c.talk=async function(){
    if(F()[tr.flag]&&tr.rematchReady){const ch=await choose(tr.name,"Tu reviens pour une revanche ? Mes Lumons se sont entraînés depuis !",["Revanche !","Plus tard"]);if(ch===0){await trainerSpot(tr,1);return}}
    const r=await t0.apply(this,arguments);if(F()[tr.flag]&&!tr.rematchReady&&!B)await say(tr.name,"Reviens plus tard pour une revanche ! Le temps que mes Lumons se reposent.");return r}}
  const want=!!(f[tr.flag]&&tr.rematchReady&&!c.hidden);
  if(want&&!tr.__vs){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:prVsTex(),transparent:true,depthWrite:false}));s.scale.set(.5,.5,1);s.name='prVS';(c.g.parent||cur.group).add(s);tr.__vs=s}
  if(tr.__vs){tr.__vs.visible=want;if(want)tr.__vs.position.set(c.g.position.x,c.g.position.y+2.45+Math.sin(t*3)*.06,c.g.position.z)}}}

{const g0=gotoMap;gotoMap=function(m){try{if(m&&m.block)m.block()}catch(e){}const r=g0.apply(this,arguments);try{prTrainers()}catch(e){}return r}}
/* Pont-levis de la Route 4 (signalé par Ted) : ROUTE4.block() n'était appelé qu'à la construction du monde, avant le chargement de la sauvegarde :
   après un rechargement, la barrière (z 24) restait solide alors que le pont était baissé. Les cases sont recalculées à chaque arrivée sur la carte. */

/* ---------- Écran toujours allumé (demande de Ted : le téléphone se mettait en veille en plein combat auto) ----------
   API Wake Lock : demandée dès que le jeu est visible (et à chaque toucher si le navigateur l'a relâchée), rendue en arrière-plan. */
let PR_WL=null,PR_WLp=false;async function prWake(){if(PR_WL||PR_WLp||document.hidden||!navigator.wakeLock)return;PR_WLp=true;try{PR_WL=await navigator.wakeLock.request('screen');PR_WL.addEventListener('release',()=>{PR_WL=null})}catch(e){PR_WL=null}finally{PR_WLp=false}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)prWake()});['pointerdown','keydown'].forEach(ev=>addEventListener(ev,prWake,{passive:true}));prWake();

/* ---------- 5. Capture lisible ---------- */
{const m0=ballMult;ballMult=function(k,f){let r=m0.apply(this,arguments);if(k==='masterlumi')return r;
  try{if(f&&f.status)r*=1.5;else if(B&&B.st&&B.st.f&&Object.values(B.st.f).some(v=>typeof v==='number'&&v<0))r*=1.25}catch(e){}return r}}
function prCapChance(){const f=foeM(),k=['lumisphere','superlumi','megalumi'].find(k=>S.bag[k]>0)||'lumisphere';
 const p=Math.min(1,((3*f.mhp-2*f.hp)*SP[f.sp].cr/(3*f.mhp))/255*1.25);return Math.min(1,p*ballMult(k,f))}
{const h0=hud;hud=function(){const r=h0.apply(this,arguments);try{if(B&&B.wild&&!B.tr){const c=prCapChance(),[cl,t]=c>=.6?['k1','facile']:c>=.3?['k2','possible']:['k3','difficile'];
  $('fBalls').innerHTML=`<span class="capI ${cl}" title="${Math.round(c*100)} % avec une sphère">◎ Capture ${t}</span>`}}catch(e){}return r}}

/* ---------- 6. Astuce objet tenu ---------- */
{const b0=battle;battle=async function(cfg){const r=await b0.apply(this,arguments);
  try{const f=F();f.tips=f.tips||{};if(r==='win'&&!f.tips.heldT&&S.party.length&&!S.party.some(m=>m.held)&&Object.keys(S.bag).some(k=>S.bag[k]>0&&heldOk(k)&&ITEMS[k].heal)){f.tips.heldT=1;
   await say('',"💡 Astuce : un Lumon peut tenir un objet. Menu → Lumons, touche un Lumon, puis « Donner un objet ». Avec un Sirop de Liège, il se soigne tout seul en combat dès qu'il passe sous la moitié de ses PV.")}}catch(e){}return r}}

{const st=document.createElement('style');st.textContent=`#fBalls .capI{font:800 10px/1.25 system-ui,sans-serif;padding:1px 7px;border-radius:9px;background:rgba(18,14,30,.55);letter-spacing:.2px}
#fBalls .capI.k1{color:#7dffa0}#fBalls .capI.k2{color:#ffd84a}#fBalls .capI.k3{color:#ff8a98}`;document.head.appendChild(st)}
