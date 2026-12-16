/* ---- v2.6 : Cherche-objet, objets cachés, capsules temporelles, énigmes, easter eggs, Multi-XP ----
   • Jeanne, chasseuse de trésors (Bruxellia), donne le Cherche-objet après la 1re médaille. Bouton 📡 à
     l'écran (touche F au clavier) : un sonar part du joueur ; s'il y a un objet caché près de toi, ça bipe,
     une flèche montre la direction et un éclat brille sur la case quand on est tout près. On ramasse en se
     mettant sur la case (ou en face) et en touchant l'écran / en relançant le Cherche-objet.
   • Certains trésors sont sous un petit tas de terre meuble (visible), d'autres sont invisibles.
   • Quête : les 5 capsules temporelles de l'Expo 58, cachées dans 5 villes → Multi-XP + Masterlumi.
   • Panneaux-énigmes « Le jeu de la taupe » : « N pas vers l'est, puis M vers le sud… creuse ! ».
   • Multi-XP (objet tenu) : le Lumon qui le tient gagne la moitié de l'expérience sans combattre.
     Le premier arrive par colis de la Prof Verhaegen après la 3e médaille (Perron). */
Object.assign(ITEMS,{
 cherche:{n:'Cherche-objet',d:"Un détecteur bricolé par Jeanne. Bouton 📡 : il bipe quand un objet est caché près de toi.",price:0,quest:1},
 multixp:{n:'Multi-XP',d:"À faire tenir : le Lumon qui le porte gagne la moitié de l'expérience des combats, même sans combattre.",price:0,hold:1},
 capsule:{n:'Capsule temporelle',d:"Une capsule de l'Expo 58, enterrée par le Club des Explorateurs. Jeanne les collectionne.",price:0,quest:1},
 fritedor:{n:"Frite d'or",d:"La légendaire Frite d'or de Jourdanfritte. Elle ne refroidit jamais. Ne pas manger.",price:0,quest:1},
 cassette:{n:'Cassette de MC Sambre',d:"« Démo 2009 — NE PAS JETER ». Une vieille cassette du rappeur de Charleroc.",price:0,quest:1},
 photolaika:{n:'Photo de Laïka chiot',d:"Une photo cornée : Laïka, toute petite, endormie dans une gamelle.",price:0,quest:1}});
{const s=(bg,fg,t)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="${bg}" stroke="#1d1626" stroke-width="2"/><text x="16" y="22" font-size="16" text-anchor="middle" fill="${fg}" font-family="sans-serif">${t}</text></svg>`;
 Object.assign(ICON,{cherche:s('#103a3a','#3ef0ff','📡'),multixp:s('#3a2a5a','#ffd84a','✨'),capsule:s('#4a4a52','#e8e8ee','🥫'),fritedor:s('#5a3a08','#ffd84a','🍟'),cassette:s('#2a1a3a','#ff8ac2','📼'),photolaika:s('#4a3a2a','#ffe8c8','📷')})}
// heldOk est une const : on ouvre le menu « objet tenu » aux objets à tenir (Multi-XP)
{const hm=heldMenu;heldMenu=async function(m){const extra=Object.keys(S.bag).filter(k=>S.bag[k]>0&&ITEMS[k]&&ITEMS[k].hold);if(!extra.length)return hm.call(this,m);
  // on montre les objets à tenir en plus de ceux du jeu de base
  const ks=Object.keys(S.bag).filter(k=>S.bag[k]>0&&(heldOk(k)||(ITEMS[k]&&ITEMS[k].hold)));const off=m.held?1:0;
  const i=await pickList(`Objet tenu par ${nm(m)}`,[...(m.held?[{html:`${ico(m.held)}<span class="grow"><b>Reprendre : ${ITEMS[m.held].n}</b><br><small>Il retourne dans ton sac.</small></span>`}]:[]),...ks.map(k=>({html:`${ico(k)}<span class="grow"><b>${ITEMS[k].n}</b> ×${S.bag[k]}<br><small>${heldEffect(k)}</small></span>`}))]);
  if(i<0)return;if(m.held){S.bag[m.held]=(S.bag[m.held]||0)+1}
  if(off&&i===0){const n=ITEMS[m.held].n;m.held=null;sfx(660,.06);await say('',`Tu reprends ${n}.`);saveGame();return}
  const k=ks[i-off];S.bag[k]--;m.held=k;sfx(880,.08,'triangle');sfx(1175,.1,'triangle');await say('',`${nm(m)} garde ${ITEMS[k].n} sur lui. ${heldEffect(k)}`);saveGame()}}
{const he=heldEffect;heldEffect=function(k){const it=ITEMS[k];if(it&&k==='multixp')return"Il gagne la moitié de l'expérience des combats, même s'il ne combat pas.";return he(k)}}
// Multi-XP : après le partage normal, chaque porteur qui n'a pas combattu reçoit la moitié de l'expérience
{const gx=gainXP;gainXP=async function(f){let holders=[];try{holders=S.party.filter(m=>m&&m.held==='multixp'&&m.hp>0&&m.lv<100&&!(B.part&&B.part.has(m)))}catch(e){}
 const r=await gx.call(this,f);
 try{if(holders.length&&f&&SP[f.sp]){const g=Math.max(1,Math.floor(SP[f.sp].xp*f.lv/7*1.25*(B.wild?1:1.5)*(S.bag&&S.bag.mixtape?1.1:1))),share=Math.max(1,Math.floor(g/2));
  for(const m of holders){if(!S.party.includes(m)||m.hp<=0)continue;m.xp+=share;await msg(`${nm(m)} gagne ${share} points d'expérience grâce au Multi-XP !`);
   while(m.xp>=(m.lv+1)**3&&m.lv<100){m.lv++;const dh=calc(m);m.hp+=dh;sfx(784,.12);sfx(988,.12);sfx(1175,.25);await say('',`${nm(m)} monte au niveau ${m.lv} !`);
    for(const[l,id]of SP[m.sp].L)if(l===m.lv&&!m.moves.some(x=>x.id===id))await learn(m,id)}}hud()}}catch(e){console.error('multi-xp',e)}
 return r}}
// ---- trésors cachés
const HID=[]; // {id, m, x, z, give:{item,n}|{money}, msg, mound, sp(3D)}
function hidFound(id){const f=F();return !!(f.hid&&f.hid[id])}
function hidSpot(m,ax,az,avoid=[]){if(!m)return null;ax=Math.round(ax);az=Math.round(az);
 const ok=(x,z)=>{if(!walkable(m,x,z))return false;const k=x+','+z;if(m.doors[k]||m.steps[k]||m.signs[k]||m.items[k])return false;if(m.entry&&m.entry[0]===x&&m.entry[1]===z)return false;
  for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0]]){const kk=(x+dx)+','+(z+dz);if(m.doors[kk]||m.steps[kk])return false}
  if(m.T&&m.T[z]&&/[~w]/.test(m.T[z][x]||''))return false;if(m.npcs.some(n=>n.x===x&&n.z===z))return false;if(z+1<m.H&&m.solid[(z+1)*m.W+x])return false;if(m.T&&m.T[z+2]&&m.T[z+2][x]==='T')return false;return !avoid.some(a=>a[0]===x&&a[1]===z)&&!HID.some(h=>h.m===m&&h.x===x&&h.z===z)};
 for(let r=0;r<12;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;if(ok(ax+dx,az+dz))return[ax+dx,az+dz]}return null}
function hidMound(m,x,z){const g=new THREE.Group();g.position.set(m.ox+x,0,m.oz+z);m.group.add(g);tp(g,SPH,'#6a4a2e',0,.08,0,.36,.12,.3,{th:.02});
 for(let i=0;i<4;i++)tp(g,DOD,'#8a7a6a',Math.cos(i*1.7)*.26,.08,Math.sin(i*1.7)*.2,.05,.04,.05,{ol:false});tp(g,SPH,'#5a3a22',.05,.17,-.02,.14,.06,.12,{ol:false});return g}
function hidAdd(id,m,ax,az,give,msg,mound){try{if(!m)return null;const p=hidSpot(m,ax,az);if(!p)return null;const h={id,m,x:p[0],z:p[1],give,msg,mound};
 if(mound&&!hidFound(id))h.sp=hidMound(m,p[0],p[1]);HID.push(h);return h}catch(e){console.error('trésor',id,e);return null}}
function hidAt(m,x,z){return HID.find(h=>h.m===m&&h.x===x&&h.z===z&&!hidFound(h.id))}
async function hidDig(h){const f=F();f.hid=f.hid||{};if(f.hid[h.id])return;f.hid[h.id]=1;if(h.sp){h.sp.visible=false}
 try{const g=new THREE.Group();g.position.set(h.m.ox+h.x,0,h.m.oz+h.z);h.m.group.add(g);const hole=new THREE.Mesh(new THREE.CircleGeometry(.22,14),new THREE.MeshBasicMaterial({color:'#2a1a10'}));hole.rotation.x=-PI/2;hole.position.y=.115;g.add(hole);
  for(let i=0;i<6;i++){const d=tp(g,SPH,'#7a5a3a',0,.15,0,.06,.06,.06,{ol:false});const a=i/6*6.28;tween(500,k=>{d.position.set(Math.cos(a)*k*.5,.15+Math.sin(k*3.14)*.5,Math.sin(a)*k*.5)}).then(()=>g.remove(d))}}catch(e){}
 sfx(330,.06,'square',.1);await sleep(140);sfx(392,.06,'square',.1);await sleep(140);
 const G=h.give||{};if(G.item){S.bag[G.item]=(S.bag[G.item]||0)+(G.n||1);sfx(988,.1);sfx(1318,.2);await say('',h.msg||`Tu déterres ${G.n||1} × ${ITEMS[G.item].n} !`)}
 else if(G.money){S.money+=G.money;sfx(988,.1);sfx(1318,.2);await say('',h.msg||`Tu déterres ${G.money} € !`)}
 if(h.after)await h.after();saveGame()}
// sonar du Cherche-objet
let FINDT=0;
async function finderUse(){if(!S.bag.cherche||!player||!cur||B)return;const now=performance.now();if(now-FINDT<900)return;FINDT=now;
 const[dx,dz]=DV[player.dir];const here=hidAt(cur,player.x,player.z)||hidAt(cur,player.x+dx,player.z+dz);
 // anneau qui s'étend
 try{const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),new THREE.MeshBasicMaterial({color:'#3ef0ff',transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-PI/2;ring.position.set(player.g.position.x,.16,player.g.position.z);cur.group.add(ring);
  tween(900,k=>{const s=.3+k*5.5;ring.scale.set(s,s,1);ring.material.opacity=.9*(1-k)}).then(()=>{ring.parent&&ring.parent.remove(ring)})}catch(e){}
 if(here){for(let i=0;i<4;i++)setTimeout(()=>sfx(1568,.05,'sine',.14),i*90);await say('',"Bip-bip-bip-biiiip ! Le Cherche-objet s'emballe : c'est ici !");await hidDig(here);return}
 const L=HID.filter(h=>h.m===cur&&!hidFound(h.id)).map(h=>({h,d:Math.hypot(h.x-player.x,h.z-player.z)})).sort((a,b)=>a.d-b.d);
 if(!L.length){sfx(330,.12,'sine',.08);toast('cherche',"Le Cherche-objet reste muet : plus rien de caché par ici.");return}
 const{h,d}=L[0],ang=Math.atan2(h.x-player.x,h.z-player.z);const dirs=['au sud','au sud-est',"à l'est",'au nord-est','au nord','au nord-ouest',"à l'ouest",'au sud-ouest'],dir=dirs[(Math.round(ang/(Math.PI/4))+8)%8];
 const n=d<=2.5?4:d<=5?3:d<=9?2:1;for(let i=0;i<n;i++)setTimeout(()=>sfx(1200+n*120,.05,'sine',.12),i*(380-n*60));
 // flèche au sol et éclat sur la case si tout près
 try{const ar=new THREE.Group();ar.position.set(player.g.position.x,.14,player.g.position.z);ar.rotation.y=ang;cur.group.add(ar);const c=tp(ar,CONE,'#3ef0ff',0,0,.75,.16,.4,.16,{r:[PI/2,0,0],ol:false,emi:'#3ef0ff'});
  const keep=cur;tween(2600,k=>{c.position.z=.75+Math.sin(k*18)*.08;ar.visible=k<.97}).then(()=>keep.group.remove(ar));
  if(d<=3.2){const st=new THREE.Group();st.position.set(cur.ox+h.x,.45,cur.oz+h.z);keep.group.add(st);const o=new THREE.Mesh(new THREE.OctahedronGeometry(.16),new THREE.MeshBasicMaterial({color:'#ffffff'}));st.add(o);
   for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.PlaneGeometry(.05,.55),new THREE.MeshBasicMaterial({color:'#bff8ff',transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));r.rotation.z=i*PI/4;st.add(r)}
   tween(2600,k=>{st.rotation.y=k*14;st.position.y=.45+Math.sin(k*20)*.08;const s=.7+.5*Math.abs(Math.sin(k*10));st.scale.set(s,s,s)}).then(()=>keep.group.remove(st))}}catch(e){}
 toast('cherche',d<=2.5?`Bip-bip-bip ! Tout près, ${dir}. Mets-toi sur la case brillante.`:d<=6?`Bip-bip ! Quelque chose est caché ${dir}, à ${Math.round(d)} pas.`:`Bip… faible. Un objet est caché ${dir}, assez loin (${L.length} sur cette carte).`)}
// ramasser : toucher l'écran en face de la case (ou dessus)
{const it0=interact;interact=function(){try{if(player&&cur&&!busy&&!B){const[dx,dz]=DV[player.dir],x=player.x+dx,z=player.z+dz;const npcThere=cur.npcs.some(n=>!n.hidden&&n.x===x&&n.z===z);
  const h=(!npcThere&&hidAt(cur,x,z))||hidAt(cur,player.x,player.z);if(h&&(h.mound||S.bag.cherche||h.free)){runScript(()=>hidDig(h));return}}}catch(e){console.error(e)}return it0.apply(this,arguments)}}
// bouton 📡 + touche F
{const st=document.createElement('style');st.textContent=`#findBtn{position:fixed;right:16px;bottom:calc(40px + env(safe-area-inset-bottom));z-index:19;width:58px;height:58px;border-radius:50%;border:2px solid #3ef0ff;background:radial-gradient(circle at 40% 35%,#1a3a44,#0c1018);color:#3ef0ff;font-size:26px;display:none;align-items:center;justify-content:center;box-shadow:0 0 12px rgba(62,240,255,.4);cursor:pointer;padding:0}
#findBtn.ping{animation:fping .9s ease-out}@keyframes fping{0%{box-shadow:0 0 0 0 rgba(62,240,255,.8)}100%{box-shadow:0 0 0 26px rgba(62,240,255,0)}}
#bcase .bmini svg,.bmini svg{vertical-align:middle;margin-right:2px}`;document.head.appendChild(st)}
function findBtnDraw(){let b=$('findBtn');if(!b){b=document.createElement('button');b.id='findBtn';b.title='Cherche-objet (F)';b.innerHTML='📡';
  b.onclick=e=>{e.stopPropagation();if(busy||B)return;b.classList.remove('ping');void b.offsetWidth;b.classList.add('ping');runScript(finderUse)};b.addEventListener('pointerdown',e=>e.stopPropagation());document.body.appendChild(b)}
 const ctl=$('menuBtn')&&$('menuBtn').style.display!=='none';b.style.display=S&&S.bag&&S.bag.cherche&&ctl&&player&&!B&&!busy?'flex':'none'}
setInterval(()=>{try{findBtnDraw()}catch(e){}},300);
addEventListener('keydown',e=>{if((e.key==='f'||e.key==='F')&&!/INPUT|TEXTAREA/.test((e.target&&e.target.tagName)||'')&&S&&S.bag&&S.bag.cherche&&!busy&&!B&&player)runScript(finderUse)});
// ---- Jeanne, chasseuse de trésors (Bruxellia)
const CAPS=[['cap_town','TOWN',.15,.85,"Ixellette, du côté sud-ouest"],['cap_charl','CHARL',.5,.9,'Charleroc, au sud de la grande place'],['cap_lie','LIE',.08,.5,"Liègenoir, à l'ouest de la ville"],['cap_namu','NAMU',.9,.85,'Namuroc, au sud-est'],['cap_gand','GAND',.12,.9,'Gandoux, au sud-ouest']];
const CAPMSG={cap_town:"« Bruxelles, 17 avril 1958. Demain s'ouvre l'Expo ! On dit qu'un jour, les Lumons vivront avec nous en ville. Quelle drôle d'idée. — Marcel, 11 ans »",
 cap_charl:"« Charleroi… pardon, Charleroc, 1958. Papa descend à la mine tous les matins. Moi, plus tard, je veux faire de la musique. — Josée »",
 cap_lie:"« Liège, 1958. Si tu lis ça, va manger une gaufre chez Pollux et dis-lui que c'est de la part de Fernand. Il comprendra. »",
 cap_namu:"« Namur, 1958. Notre escargot a gagné la course de la Citadelle. Il s'appelait Turbo. Il méritait une médaille. »",
 cap_gand:"« Gand, 1958. Le comte a encore perdu la clé du château. On dit qu'un fantôme l'a cachée. Moi, j'y crois. — Lieve »"};
function capCount(){return CAPS.filter(c=>hidFound(c[0])).length}
async function jeanneTalk(){const f=F(),J='Jeanne, chasseuse de trésors';
 if(!f.badge1){await say(J,"Salut ! Jeanne, chasseuse de trésors. Je cherche des dresseurs costauds pour une petite mission… Reviens quand tu auras ta première médaille d'arène !");return}
 if(!S.bag.cherche){await say(J,"Ah, une médaille ! Parfait. Écoute bien : en 1958, pour l'Expo, le Club des Explorateurs a enterré cinq capsules temporelles dans cinq villes d'Ardenval.");
  await say(J,"Personne ne les a jamais retrouvées. Alors j'ai bricolé ça : un Cherche-objet. Il bipe quand un objet est caché près de toi.");
  give('cherche');await say('',"Tu reçois le Cherche-objet ! Le bouton 📡 apparaît en bas à droite de l'écran (touche F au clavier).");
  await say(J,"Le principe : appuie sur 📡. Ça bipe plus vite quand tu chauffes, une flèche montre la direction. Quand une case brille, mets-toi dessus et appuie encore. Et ça creuse !");
  await say(J,"Il y a aussi plein d'autres trucs cachés en Ardenval : des tas de terre meuble, des panneaux-énigmes de la Taupe… Rapporte-moi les cinq capsules, je te réserve une surprise.");f.capQ=1;return}
 const n=capCount();
 if(n>=5&&!f.capDone){await say(J,"LES CINQ ?! Tu les as toutes ! Marcel, Josée, Fernand, Turbo l'escargot et Lieve… Ça fait 68 ans qu'ils attendaient qu'on les lise.");
  await say(J,"Tiens, ta surprise : un Multi-XP, et une Masterlumi que j'ai trouvée dans une épave. Ne me demande pas laquelle.");give('multixp');give('masterlumi');f.capDone=1;S.money+=2000;await say('',"Tu reçois aussi 2000 € de récompense du Club des Explorateurs !");return}
 if(f.capDone){await say(J,"Le Club des Explorateurs veut t'inscrire comme membre d'honneur. Tu devras porter un chapeau colonial aux réunions. Désolée.");return}
 const left=CAPS.filter(c=>!hidFound(c[0])).map(c=>c[4]);
 await say(J,`${n}/5 capsules. Il en reste à : ${left.join(' ; ')}. Le Cherche-objet bipe quand tu t'approches !`)}
// ---- panneaux-énigmes de la Taupe : la solution est calculée à partir du panneau
// v4.5 : un panneau (solide) ne doit jamais couper un passage : pas au bord de l'eau (ponts), pas dans un couloir
function hidPassage(m,x,z){const D=[[1,0],[-1,0],[0,1],[0,-1]];
 if(m.T)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const t=(m.T[z+dz]||[])[x+dx];if(t==='~'||t==='=')return true}   /* jamais à moins de 2 cases de l'eau : ni sur un pont, ni sur la berge */
 const nb=D.map(([dx,dz])=>[x+dx,z+dz]).filter(([a,b])=>walkable(m,a,b));if(nb.length<2)return false;
 const seen=new Set([nb[0].join()]),q=[nb[0]];while(q.length){const[a,b]=q.shift();for(const[dx,dz]of D){const c=a+dx,d=b+dz,k=c+','+d;if(seen.has(k)||(c===x&&d===z)||Math.abs(c-x)>8||Math.abs(d-z)>8||!walkable(m,c,d))continue;seen.add(k);q.push([c,d])}}
 return !nb.every(n=>seen.has(n.join()))}
function hidSpotLibre(m,ax,az,avoid=[]){const av=avoid.slice();for(let i=0;i<40;i++){const p=hidSpot(m,ax,az,av);if(!p)return null;if(!hidPassage(m,p[0],p[1]))return p;av.push(p)}return null}
function taupeSign(id,m,ax,az,give){try{if(!m)return;const p=hidSpotLibre(m,ax,az);if(!p)return;const[sx,sz]=p;
  const tries=[[3,2],[2,3],[-3,2],[3,-2],[-2,3],[4,1],[-4,1],[1,4],[2,-3],[-3,-2]];let hit=null;
  for(const[dx,dz]of tries){const x=sx+dx,z=sz+dz;const q=hidSpot(m,x,z,[[sx,sz]]);if(q&&q[0]===x&&q[1]===z){hit=[dx,dz];break}}if(!hit)return;
  signPost(m.group,m,sx,sz);const h={id,m,x:sx+hit[0],z:sz+hit[1],give,free:1,msg:null};HID.push(h);
  const ew=hit[0]>0?`${hit[0]} pas vers l'est`:`${-hit[0]} pas vers l'ouest`,ns=hit[1]>0?`${hit[1]} pas vers le sud`:`${-hit[1]} pas vers le nord`;
  m.signs[sx+','+sz]=async()=>{if(hidFound(id)){await say('',"« Le jeu de la Taupe ». Quelqu'un a déjà creusé ici. La Taupe est fière de toi.");return}
   await say('',`« Le jeu de la Taupe ». Pars de ce panneau : ${ew}, puis ${ns}. Arrête-toi, et fouille le sol. (Le Cherche-objet aide, mais un bon dresseur compte ses pas !)`)}}catch(e){console.error('taupe',id,e)}}
function buildTresors(){const W=(m,k)=>m?(m[k]||0):0,M=n=>{try{return eval(n)}catch(e){return null}};
 // capsules (invisibles : il faut le Cherche-objet)
 for(const[id,mv,fx,fz]of CAPS){const m=M(mv);if(!m)continue;const h=hidAdd(id,m,W(m,'W')*fx,W(m,'H')*fz,{item:'capsule',n:1},null,false);if(h){h.after=async()=>{await say('',`Une capsule temporelle de l'Expo 58 ! Il y a un message dedans : ${CAPMSG[id]}`);await say('',`Capsules : ${capCount()}/5. Jeanne, à Bruxellia, sera ravie.`)};h.msg="Tu déterres une vieille boîte en fer cabossée…"}}
 // easter eggs
 {const m=M('JF');if(m){const h=hidAdd('egg_frite',m,W(m,'W')*.5,W(m,'H')*.1,{item:'fritedor',n:1},"Un éclat doré sous la terre… LA FRITE D'OR ! La légende de Jourdanfritte était vraie. Elle est encore chaude.",true);if(h)h.after=async()=>{S.money+=1500;await say('',"Un vieux friturier passait par là : « Garde-la, gamin. Et prends ça, pour la route. » Tu reçois 1500 € !")}}}
 {const m=M('CHARL');if(m){const h=hidAdd('egg_cassette',m,24,17,{item:'cassette',n:1},"Une cassette ! « MC Sambre — Démo 2009 — NE PAS JETER ».",false);if(h)h.after=async()=>{try{if(AC&&musG){const t0=AC.currentTime+.05;for(let i=0;i<16;i++){tone(mf([45,45,48,50][i%4]),t0+i*.18,.16,'square',.25,musG);if(i%2===0)drum('k',t0+i*.18);else drum('s',t0+i*.18)}}}catch(e){}await say('',"Tu glisses la cassette dans ton baladeur… Boum-tchak ! « Charleroc, ma ville, mes terrils, mon style… » C'est… pas mal, en fait.")}}}
 {const m=M('ROUTE');if(m){const h=hidAdd('egg_photo',m,W(m,'W')*.8,W(m,'H')*.2,{item:'photolaika',n:1},"Une vieille photo cornée… Laïka chiot, endormie dans une gamelle !",true);if(h)h.after=async()=>{try{addFr(25)}catch(e){}await say('',"Tu montres la photo à Laïka. Elle remue la queue comme une folle. Votre amitié grandit !")}}}
 {const m=M('MER');if(m){const h=hidAdd('egg_bouteille',m,W(m,'W')*.55,W(m,'H')*.6,{money:3000},"Une bouteille à la mer, coincée dans le sable d'un îlot. Dedans : « À celui qui me trouve, mon trésor de pirate. — Le Lange Wapper (c'est une blague) ». Et 3000 € en vieux billets !",true)}}
 {const m=M('GROTTE');if(m)hidAdd('egg_dent',m,6,14,{item:'megalumi',n:2},"Coincées entre deux stalagmites : 2 Mégalumis oubliées par un spéléologue !",false)}
 // tas de terre meuble (visibles) et cachettes invisibles, un peu partout
 const T=[['TOWN',.8,.3,{item:'sirop',n:2},1],['ROUTE',.3,.6,{money:300},1],['ROUTE2',.5,.5,{item:'superlumi',n:2},0],['CHARL',.2,.6,{item:'chips',n:3},1],['BRUX',.85,.15,{money:800},0],
  ['ROUTE3',.25,.75,{item:'supersirop',n:2},1],['ROUTE4',.6,.3,{item:'speculoos',n:1},0],['ROUTE5',.4,.8,{item:'choco',n:2},1],['LIE',.7,.85,{money:1200},0],['ROUTE6',.3,.3,{item:'megalumi',n:2},1],
  ['NAMU',.15,.2,{item:'supersirop',n:3},0],['ROUTE7',.7,.6,{item:'speculoos',n:2},1],['BAST',.85,.2,{money:1500},0],['ROUTE8',.5,.7,{item:'choco',n:3},1],['GAND',.85,.6,{item:'megalumi',n:3},0],
  ['ROUTE9',.3,.4,{money:2000},1],['COTE',.6,.85,{item:'aqualumi',n:3},1],['FAGNES',.7,.75,{item:'speculoos',n:2},1],['RANCH',.2,.8,{item:'choco',n:2},1],['ANV',.5,.9,{money:1800},0]];
 T.forEach(([mv,fx,fz,give,mound],i)=>{const m=M(mv);if(m&&(!give.item||ITEMS[give.item]))hidAdd('t'+i+'_'+mv.toLowerCase(),m,W(m,'W')*fx,W(m,'H')*fz,give,null,!!mound)});
 // énigmes de la Taupe
 taupeSign('taupe1',M('ROUTE2'),M('ROUTE2')?M('ROUTE2').W*.3:0,M('ROUTE2')?M('ROUTE2').H*.3:0,{item:'superlumi',n:3});
 taupeSign('taupe2',M('ROUTE4'),M('ROUTE4')?M('ROUTE4').W*.75:0,M('ROUTE4')?M('ROUTE4').H*.6:0,{money:2500});
 taupeSign('taupe3',M('ROUTE8'),M('ROUTE8')?M('ROUTE8').W*.2:0,M('ROUTE8')?M('ROUTE8').H*.4:0,{item:'masterlumi',n:1});
 // Jeanne à Bruxellia
 {const m=M('BRUX');if(m){const p=hidSpot(m,m.W*.62,m.H*.62);if(p){JEANNE=npc(m,'jeanne',p[0],p[1],'down',jeanneTalk)}}}}
let JEANNE=null;
CH.jeanne={skin:'#e8b890',hair:'#a0522d',eye:'#3a7a4a',hs:'bob',hat:'fisher',shirt:'#e8dcb8',jacket:'#8a6a3a',pants:'#5a4a30',boots:'#4a3020'};
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildTresors()}catch(e){console.error('trésors',e)}return r}}
// cadeau de la Prof Verhaegen : Multi-XP après la 3e médaille (quand le joueur a la main, dehors)
async function profMultiXP(){const f=F();if(f.mxp1)return;f.mxp1=1;const P='Prof Verhaegen (message)';
 sfx(880,.08,'sine',.08);sfx(1175,.1,'sine',.08);await say('',"Bzzz ! Ton téléphone vibre. Un message de la Prof Verhaegen… et un livreur Lumi te tend un petit colis.");
 await say(P,"Trois médailles ! Je suis fière de toi. Dans le colis, un prototype du labo : le Multi-XP.");
 await say(P,"Fais-le tenir à un Lumon (Équipe › fiche › Donner un objet). Il gagnera la moitié de l'expérience de chaque combat, même s'il reste au fond de ton équipe. Idéal pour entraîner les petits nouveaux !");
 give('multixp');await say('',"Tu reçois le Multi-XP !");saveGame()}
setInterval(()=>{try{if(!S||!S.flags||!player||busy||B||!cur||cur.room)return;if($('dlg').style.display==='block'||$('narr').classList.contains('show'))return;const f=F();
 if(f.badge3&&!f.mxp1)runScript(profMultiXP)}catch(e){}},900);
// journal
{const j0=journal;journal=function(){const Q=j0(),f=F(),st=(done,txt,sub)=>({html:`<span class="grow">${done?'✅':'▫️'} <b>${txt}</b><br><small>${sub}</small></span>`}),add=[];
 try{if(f.badge1&&!S.bag.cherche)add.push(st(false,'La chasseuse de trésors',"Jeanne t'attend à Bruxellia, sur la grande place. Elle a un drôle d'appareil pour toi."));
  if(S.bag.cherche)add.push(st(!!f.capDone,"Les capsules de l'Expo 58",f.capDone?'Les cinq capsules sont rapportées à Jeanne.':`${capCount()}/5 capsules · utilise le Cherche-objet 📡 dans les villes, puis va voir Jeanne à Bruxellia.`));
  if(S.bag.cherche){const tot=HID.length,got=HID.filter(h=>hidFound(h.id)).length;add.push(st(got===tot,'Trésors cachés',`${got}/${tot} trouvés en Ardenval (tas de terre, cachettes, énigmes de la Taupe).`))}}catch(e){}
 Q.splice(Math.max(1,Q.length-1),0,...add);return Q}}
