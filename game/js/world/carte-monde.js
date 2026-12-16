/* ================= CARTES ================= */
const MMC={'N':'#e8e8ee','T':'#1f5a2a','~':'#2a6aa8','=':'#a8743f','#':'#c9b78a','c':'#b8ad98','g':'#2f8a2a','D':'#6a5a4a','L':'#7aa040','r':'#8a8580','.':'#3f7a3a','f':'#4f8a3a','W':'#8a6a4a','K':'#3d3756','F':'#cccccc'};
function drawMinimap(){const c=$('minimap');if(!player||!cur||!cur.T||B||camMode!=='follow'||busy&&!cur){c.style.display='none';return}c.style.display='block';
 const W=cur.W,H=cur.H,k=4;if(c.width!==W*k||c.height!==H*k){c.width=W*k;c.height=H*k}const x=c.getContext('2d');
 for(let z=0;z<H;z++)for(let xx=0;xx<W;xx++){const t=cur.T[z][xx];let col=MMC[t]||'#3f7a3a';if(cur.solid[z*W+xx]&&!'T~LrF'.includes(t))col='#7a4ac8';x.fillStyle=col;x.fillRect(xx*k,z*k,k,k)}
 x.fillStyle='#ffd84a';for(const key in cur.steps){const[a,b]=key.split(',').map(Number);if(a===0||b===0||a===W-1||b===H-1)x.fillRect(a*k,b*k,k,k)}
 x.fillStyle='#ff3b5c';cur.npcs.forEach(n=>{if(!n.hidden)x.fillRect(n.x*k,n.z*k,k,k)});
 x.fillStyle='#ffffff';x.shadowColor='#3ef0ff';x.shadowBlur=6;x.beginPath();x.arc(player.x*k+k/2,player.z*k+k/2,k*.9,0,7);x.fill();x.shadowBlur=0}
setInterval(drawMinimap,250);
$('minimap').onclick=()=>{if(!busy&&player)runScript(worldMap)};
const WMN=[{k:'ix',n:'Ixellette',x:197,y:214,maps:['town','lab','nw_town'],town:1,a:'end'},{k:'r1',n:'Route 1',x:193,y:186,maps:['route'],a:'end'},{k:'ch',n:'Charleroc',x:188,y:160,maps:['charl','centre','shop','gym'],town:1,a:'end'},
 {k:'r2',n:'Route 2',x:188,y:146,maps:['route2'],a:'start',dx:4},{k:'bx',n:'Bruxellia',x:188,y:132,maps:['brux','centre_b','nw_brux','ligue','palais','allee'],town:1,a:'middle',dy:-16},{k:'r3',n:'Garage',x:201,y:134,maps:['route3'],a:'middle',dy:-9},{k:'jf',n:'Jourdanfritte',x:214,y:136,maps:['jf','centre_j','nw_jf'],town:1,dy:-10},{k:'r4',n:'Route 4',x:190,y:110,maps:['route4'],a:'end',dx:-4},{k:'an',n:'Anversaille',x:193,y:87,maps:['anv','centre_a','gym_a'],town:1},{k:'r8',n:'Route 8',x:160,y:122,maps:['route8'],a:'middle',dy:-10},{k:'ga',n:'Gandoux',x:131,y:111,maps:['gand','centre_g','gym_g','gala'],town:1,dy:22,a:'end',dx:10},{k:'r9',n:'Route 9',x:95,y:100,maps:['route9'],a:'middle',dy:-10},{k:'co',n:'Côte du Nord',x:58,y:89,maps:['cote','centre_c','gym_c','navire'],town:1,dy:-14,a:'start',dx:-30},
 {k:'r5',n:'Route 5',x:257,y:153,maps:['route5'],a:'middle',dy:-12},{k:'li',n:'Liègenoir',x:300,y:171,maps:['lie','centre_l','gym_l','cokerie','club','bueren'],town:1,a:'middle',dy:-15},{k:'ra',n:'Ranch',x:262,y:170,maps:['ranch','ferme'],a:'middle',dy:14},{k:'r6',n:'Route 6',x:270,y:186,maps:['route6'],a:'middle',dy:-10},{k:'na',n:'Namuroc',x:238,y:196,maps:['namu','centre_n','gym_n','cita','sout'],town:1,dy:16},{k:'r7',n:'Route 7',x:276,y:230,maps:['route7'],a:'middle',dy:-10},{k:'ba',n:'Bastognac',x:314,y:262,maps:['bast','centre_ba','gym_ba','fond'],town:1,a:'end'}];
const WML=[['ix','r1'],['r1','ch'],['ch','r2'],['r2','bx'],['bx','r3'],['r3','jf'],['bx','r4'],['r4','an'],['bx','r8'],['r8','ga'],['ga','r9'],['r9','co'],['jf','r5'],['r5','li'],['r5','ra'],['li','r6'],['r6','na'],['na','r7'],['r7','ba']].map(([a,b])=>[WMN.findIndex(n=>n.k===a),WMN.findIndex(n=>n.k===b)]);
// Mode test : points d'arrivée de la téléportation (carte, x, z)
const WMTP={ix:['town',18,21],r1:['route',11,45],ch:['charl',6,9],r2:['route2',11,37],bx:['brux',5,13],r3:['route3',2,9],jf:['jf',9,5],r4:['route4',11,37],an:['anv',14,23],r5:['route5',2,8],li:['lie',2,14],ra:['ranch',14,2],r6:['route6',10,2],na:['namu',17,2],r7:['route7',10,2],ba:['bast',15,2],r8:['route8',34,8],ga:['gand',29,13],r9:['route9',34,8],co:['cote',31,13]};
// Carte Ruber VIP d'Alex : taxi gratuit vers les lieux déjà visités
function ruberOK(k){const f=F();if(!S.bag||!S.bag.ruber||!WMTP[k])return false;return!!({ix:1,ch:f.charl,bx:f.brux,r3:f.alex,jf:f.jfSeen||f.hired,an:f.anv,li:f.lie,ra:f.ranch,r5:f.r5,na:f.namu,ba:f.bast,ga:f.gand,co:f.cote})[k]}
// v3.2 : carte d'Ardenval redessinée (parchemin, tracé schématique aéré, seules les vraies liaisons du jeu)
// [x, y, position du nom : t=dessus b=dessous l=gauche r=droite e=à gauche du point (ancré à droite)]
const WMPOS={ix:[180,346,'b'],r1:[184,300],ch:[190,254,'l'],r2:[200,204],bx:[212,156,'t'],r4:[212,108],an:[212,64,'t'],r8:[160,140],ga:[108,124,'b'],r9:[80,98],co:[66,72,'r'],mn:[30,34,'r'],
 r3:[256,150,'b'],jf:[300,150,'t'],r5:[336,178],ra:[368,140,'t'],li:[352,218,'t'],r6:[318,246],na:[282,268,'l'],r7:[282,312],ba:[250,356,'b'],gh:[330,334,'b'],hf:[372,290,'e']};
const WMICO={r3:'🔧',ra:'🐄',gh:'🕳️',hf:'🌲',mn:'🌊'};
function wmDessin(here){
 WMN.forEach(n=>{const p=WMPOS[n.k];if(p){n.x=p[0];n.y=p[1];n.lp=p[2]}});
 const T=(x,y,t,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-family="Fredoka,sans-serif" font-size="${o.fs||12}" font-weight="${o.fw||700}" fill="${o.c||'#3a2410'}" ${o.it?'font-style="italic"':''} ${o.st===0?'':'stroke="#f1e2c2" stroke-width="3.5" style="paint-order:stroke"'} ${o.i!=null?`data-i="${o.i}"`:''}>${t}</text>`;
 let h=`<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" style="touch-action:none;display:block"><defs>
 <radialGradient id="wmPap" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#f1e2c2"/><stop offset=".7" stop-color="#e3cb9c"/><stop offset="1" stop-color="#c9a670"/></radialGradient>
 <pattern id="wmGrain" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".6" fill="#8a6a3a" opacity=".18"/><circle cx="5.5" cy="6" r=".5" fill="#8a6a3a" opacity=".14"/></pattern>
 <linearGradient id="wmMer" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6f9fb8"/><stop offset="1" stop-color="#9cc0cc"/></linearGradient></defs>
 <rect width="400" height="400" fill="url(#wmPap)"/><rect width="400" height="400" fill="url(#wmGrain)"/><g id="wmG">
 <path d="M0,0 H178 C150,22 128,40 100,50 C78,58 56,58 40,74 C26,88 14,104 0,118 Z" fill="url(#wmMer)"/>
 <path d="M0,0 H178 C150,22 128,40 100,50 C78,58 56,58 40,74 C26,88 14,104 0,118" fill="none" stroke="#5a7a86" stroke-width="1.5" opacity=".7"/>
 <path d="M92,20 q6,-4 12,0 t12,0 M120,34 q6,-4 12,0 t12,0 M60,48 q6,-4 12,0 t12,0 M14,72 q6,-4 12,0 t12,0" fill="none" stroke="#e8f2f4" stroke-width="1.4" opacity=".75"/>
 <path d="M262,400 C268,345 296,302 300,276 C306,244 334,232 352,228 C372,212 380,172 384,122 C388,82 392,44 400,24" fill="none" stroke="#7aa6bc" stroke-width="3" opacity=".75"/>
 <path d="M150,288 C196,294 250,286 298,274" fill="none" stroke="#7aa6bc" stroke-width="2.2" opacity=".65"/>
 ${T(392,96,'Meuse',{a:'end',fs:10,fw:500,c:'#4f7f96',it:1,st:0})}${T(214,300,'Sambre',{fs:10,fw:500,c:'#4f7f96',it:1,st:0})}
 <g fill="#5f7a3a" stroke="#3d5224" stroke-width="1">${[[304,392],[322,380],[346,388],[364,372],[384,384],[378,352],[392,330],[360,398]].map(([x,y])=>`<path d="M${x},${y-11} l6,11 h-12 z"/>`).join('')}</g>
 ${T(352,370,'Ardennes',{fs:10,fw:600,c:'#4a5f2c',it:1})}
 <rect x="6" y="6" width="388" height="388" rx="10" fill="none" stroke="#7a5428" stroke-width="2" stroke-dasharray="6 4" opacity=".55"/>
 <g transform="translate(372 40)" opacity=".8"><circle r="15" fill="#f1e2c2" stroke="#7a5428" stroke-width="1.5"/><path d="M0,-13 L4,0 L0,13 L-4,0 Z" fill="#7a5428"/><path d="M0,-13 L4,0 L-4,0 Z" fill="#b8402a"/>${T(0,-18,'N',{fs:10,c:'#7a5428',st:0})}</g>`;
 // routes
 WML.forEach(([a,b])=>{const A=WMN[a],Bn=WMN[b];if(!A||!Bn)return;const w=A.wip||Bn.wip;
  h+=w?`<line x1="${A.x}" y1="${A.y}" x2="${Bn.x}" y2="${Bn.y}" stroke="#8a6a4a" stroke-width="2.5" stroke-dasharray="4 4" opacity=".6"/>`
   :`<line x1="${A.x}" y1="${A.y}" x2="${Bn.x}" y2="${Bn.y}" stroke="#5a3a1c" stroke-width="8" stroke-linecap="round"/><line x1="${A.x}" y1="${A.y}" x2="${Bn.x}" y2="${Bn.y}" stroke="#d8b47a" stroke-width="4.5" stroke-linecap="round"/><line x1="${A.x}" y1="${A.y}" x2="${Bn.x}" y2="${Bn.y}" stroke="#fff3dc" stroke-width="1" stroke-dasharray="3 4" opacity=".8"/>`});
 // lieux
 WMN.forEach((n,i)=>{const lp=n.lp||'b',ico=WMICO[n.k],num=/^Route (\d+)$/.exec(n.n);
  if(n.town){h+=`<circle cx="${n.x}" cy="${n.y+1.5}" r="11" fill="#2a1406" opacity=".35"/><circle cx="${n.x}" cy="${n.y}" r="10" fill="${n.wip?'#9a8a7a':'#b8402a'}" stroke="#4a1a0a" stroke-width="2.5"/><circle cx="${n.x}" cy="${n.y}" r="4" fill="#ffd84a" stroke="#7a4a08" stroke-width="1"/>`}
  else if(num){h+=`<circle cx="${n.x}" cy="${n.y}" r="8.5" fill="#f6e8c8" stroke="#5a3a1c" stroke-width="2"/>`+T(n.x,n.y+3.6,num[1],{fs:10,fw:800,c:'#5a3a1c',st:0})}
  else{h+=`<circle cx="${n.x}" cy="${n.y}" r="10" fill="#f6e8c8" stroke="#5a3a1c" stroke-width="2"/>`+T(n.x,n.y+4,ico||'•',{fs:11,st:0})}
  if(!num){const d=n.town?16:15,P={t:[n.x,n.y-d+2,'middle'],b:[n.x,n.y+d+9,'middle'],l:[n.x-d,n.y+4,'end'],r:[n.x+d,n.y+4,'start'],e:[n.x+9,n.y-d+2,'end']}[lp]||[n.x,n.y+d+9,'middle'];
   h+=T(P[0],P[1],n.n+(n.wip?' 🚧':''),{a:P[2],fs:n.town?13:11,fw:n.town?800:600,c:n.town?'#3a2410':'#5a3a1c',i})}
  if(i===here)h+=`<circle cx="${n.x}" cy="${n.y}" r="14" fill="none" stroke="#d02a20" stroke-width="3"><animate attributeName="r" values="13;20;13" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.25;1" dur="1.4s" repeatCount="indefinite"/></circle>`;
  h+=`<circle cx="${n.x}" cy="${n.y}" r="17" fill="#000" fill-opacity="0" data-i="${i}" style="cursor:pointer"/>`});
 return h+`</g></svg><div class="wmLeg"><span><i class="v"></i>ville</span><span><i class="r">2</i>route</span><span><i class="t"></i>tu es ici</span><span>touche un lieu</span></div>`}
function worldMap(){return new Promise(r=>{const here=WMN.findIndex(n=>n.maps&&n.maps.includes(cur&&cur.id));
 let h=wmDessin(here);
 const world=()=>{$('wmTitle').textContent="Carte d'Ardenval";$('wmSvg').innerHTML=h+`<div class="wmz"><button class="btn alt" id="wmIn">＋</button><button class="btn alt" id="wmOut">－</button></div>`;const svg=$('wmSvg').querySelector('svg'),G=$('wmG');let sc=1,tx=0,ty=0,drag=null,moved=0;
  const ap=()=>{sc=Math.max(1,Math.min(3.2,sc));const lim=400*(sc-1);tx=Math.min(0,Math.max(-lim,tx));ty=Math.min(0,Math.max(-lim,ty));G.setAttribute('transform',`translate(${tx} ${ty}) scale(${sc})`)};
  const zoom=(f,cx=200,cy=200)=>{const ns=Math.max(1,Math.min(3.2,sc*f));tx=cx-(cx-tx)*ns/sc;ty=cy-(cy-ty)*ns/sc;sc=ns;ap()};
  $('wmIn').onclick=()=>zoom(1.4);$('wmOut').onclick=()=>zoom(1/1.4);svg.onwheel=e=>{e.preventDefault();const b=svg.getBoundingClientRect();zoom(e.deltaY<0?1.2:1/1.2,(e.clientX-b.left)*400/b.width,(e.clientY-b.top)*400/b.height)};
  const pts=new Map();let pinch=0;
  svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];moved=0;if(pts.size===2){const[a,b]=[...pts.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}};
  svg.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);const k=400/svg.getBoundingClientRect().width;
   if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){zoom(d/pinch);moved=99}pinch=d;return}
   if(!drag)return;const dx=(e.clientX-drag[0])*k,dy=(e.clientY-drag[1])*k;moved+=Math.abs(dx)+Math.abs(dy);tx+=dx;ty+=dy;drag=[e.clientX,e.clientY];ap()};
  svg.onpointerup=async e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=0;if(pts.size)return;drag=null;if(moved>6)return;const t=document.elementFromPoint(e.clientX,e.clientY);const i=t&&t.dataset&&t.dataset.i;if(i==null)return;const n=WMN[+i];
   if(n.wip){toast('map',`${n.n} : en construction 🚧`);return}const mid=n.maps[0];
   if(typeof dragonMenu==='function'){const dz=await dragonMenu(n);if(dz==='done'){r();return}if(dz==='plan'){cityView(MAPS[mid],n.n);return}}
   if((S.testMode||ruberOK(n.k))&&WMTP[n.k]){hide('wmap');const tm=S.testMode&&!ruberOK(n.k);const c=await choose(tm?'':'Alex (Ruber)',tm?`Mode test : te téléporter à ${n.n} ?`:`Un Ruber pour ${n.n} ? C'est gratuit, mon ami : t'as la carte VIP.`,[tm?'Se téléporter':'Appeler Alex','Voir le plan']);if(c===0){const[id,x,z]=WMTP[n.k];if(riding)toggleRide(false);if(!tm){sfx(392,.1);sfx(523,.15);toast('ruber',`Ruber · Alex au volant · direction ${n.n}`)}await goMap(MAPS[id],x,z,'down');r();return}show('wmap')}
   cityView(MAPS[mid],n.n)};
  $('wmClose').textContent='Fermer';$('wmClose').onclick=()=>{hide('wmap');r()}};
 const POI={town:[[7,5,'Labo de la Prof'],[4,19,'Chez maman et tante Doudoune'],[18,19,'Night White'],[18,4,'Maison de Dolba'],[10,15,'Friterie Fernand'],[20,9,'Beffroi'],[14,13,'Fontaine'],[14,1,'↑ Route 1']],
  charl:[[6,6,'Maison des Lumons'],[22,7,'Boutique Lumi'],[14,3,'Arène'],[2,10,'Friterie Josette'],[25,13,'Scène Kéto'],[19,1,'↑ Route 2'],[14,24,'↓ Route 1'],[5,2,'Vieux terril'],[27,12,'→ Bois du Cazier']],
  route2:[[11,38,'↓ Charleroc'],[11,1,'↑ Bruxellia'],[16,34,'Étang']],brux:[[15,3,'Hôtel de ville'],[5,10,'Maison des Lumons'],[23,9,'Night White (Nour)'],[6,27,'Palais de justice'],[21,23,'Atomilum'],[27,29,'→ Ligue'],[15,10,'Manneken-Lumon'],[14,36,'↓ Route 2'],[28,12,'→ Route 3']],
  route3:[[12,6,'Garage Wagner'],[1,9,'← Bruxellia'],[30,9,'Jourdanfritte →']],jf:[[9,2,'Night White (Amin)'],[16,3,'Smile and Eat'],[12,17,'Friterie'],[21,9,'Maison des Lumons'],[1,11,'← Route 3']],
  route:[[11,1,'Barrière de la mine'],[19,24,'Étang du Moulin'],[11,0,'↑ Charleroc'],[11,46,'↓ Ixellette']]};
 const cityView=(m,name)=>{$('wmTitle').textContent=name;const T=m.T,W=m.W,H=m.H,k=Math.floor(Math.min(380/W,420/H));const c=document.createElement('canvas');c.width=W*k;c.height=H*k;c.style.cssText='width:100%;height:auto;border-radius:10px;display:block;image-rendering:pixelated';
  const x=c.getContext('2d');for(let z=0;z<H;z++)for(let xx=0;xx<W;xx++){const ch=T[z][xx],sol=m.solid[z*W+xx]&&ch!=='T'&&ch!=='~';x.fillStyle=sol?'#5a4a6a':(MMC[ch]||'#3f7a3a');x.fillRect(xx*k,z*k,k,k);if(sol){x.fillStyle='rgba(255,255,255,.08)';x.fillRect(xx*k,z*k,k,2)}}
  m.npcs.forEach(n=>{if(n.hidden)return;x.fillStyle='#ff6a9a';x.beginPath();x.arc((n.x+.5)*k,(n.z+.5)*k,k*.28,0,7);x.fill()});
  x.font=`600 ${Math.max(10,k*.9)}px Fredoka,sans-serif`;x.textAlign='center';x.lineWidth=4;x.strokeStyle='#2a1406';(POI[m.id]||[]).forEach(([px,pz,t])=>{const tw=x.measureText(t).width,X=Math.min(c.width-tw/2-3,Math.max(tw/2+3,(px+.5)*k));x.strokeText(t,X,(pz+.5)*k);x.fillStyle='#fff3dc';x.fillText(t,X,(pz+.5)*k)});
  if(cur===m&&player){x.fillStyle='#ffd84a';x.shadowColor='#ffd84a';x.shadowBlur=12;x.beginPath();x.arc((player.px+.5)*k,(player.pz+.5)*k,k*.45,0,7);x.fill();x.shadowBlur=0}
  $('wmSvg').innerHTML='';$('wmSvg').appendChild(c);$('wmSvg').insertAdjacentHTML('beforeend','<div class="wmLeg"><span><i class="t" style="background:#ffd84a;border-color:#7a4a08"></i>toi</span><span><i class="t" style="background:#ff6a9a;border-color:#7a2040"></i>habitants</span></div>');$('wmClose').textContent="◀ Carte d'Ardenval";$('wmClose').onclick=world};
 world();show('wmap')})}
