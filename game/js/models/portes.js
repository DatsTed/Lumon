/* ---- v2.6 : vraies portes (texture, cadre, battants) qui s'ouvrent avec un bruit de porte ----
   Après la construction du monde, chaque panneau-porte plat (le carré bleu ou brun) des cartes extérieures
   est repéré près de sa case de porte, caché, et remplacé par une porte en 3D : cadre, battant(s) texturé(s),
   seuil. Quand on entre (goMap depuis la case devant la porte), le battant pivote vers l'intérieur et on
   entend la porte ; en sortant, la porte derrière soi se referme. Entrées de grotte : ouverture sombre en arche
   et souffle d'air. Tout est protégé : une erreur ici ne casse ni le monde ni le passage des portes. */
const DOORS3D=[];
const DOORTX={};
function doorTexture(kind,base){const key=kind+'|'+base;if(DOORTX[key])return DOORTX[key];
 const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');
 const shade=(hex,k)=>{const n=parseInt(hex.replace('#',''),16);let r=n>>16&255,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(r)},${f(g)},${f(b)})`};
 if(kind==='bois'){
  x.fillStyle=shade(base,0);x.fillRect(0,0,128,256);
  for(let i=0;i<6;i++){x.fillStyle=i%2?shade(base,-.08):shade(base,.05);x.fillRect(i*21.3,0,21.3,256);x.fillStyle=shade(base,-.35);x.fillRect(i*21.3,0,2,256)}
  for(let i=0;i<40;i++){x.strokeStyle=`rgba(40,20,10,${.12+Math.random()*.15})`;x.lineWidth=1;const px=Math.random()*128,py=Math.random()*256;x.beginPath();x.moveTo(px,py);x.bezierCurveTo(px+3,py+12,px-3,py+24,px+1,py+40);x.stroke()}
  const pan=(px,py,w,h)=>{x.fillStyle=shade(base,-.18);x.fillRect(px,py,w,h);x.fillStyle=shade(base,.12);x.fillRect(px+4,py+4,w-8,h-8);x.strokeStyle=shade(base,-.45);x.lineWidth=3;x.strokeRect(px+1.5,py+1.5,w-3,h-3)};
  // petite fenêtre en haut + deux panneaux moulurés
  x.fillStyle=shade(base,-.45);x.fillRect(22,18,84,52);const gr=x.createLinearGradient(26,22,102,66);gr.addColorStop(0,'#fff3c8');gr.addColorStop(1,'#ffbf5a');x.fillStyle=gr;x.fillRect(27,23,74,42);
  x.fillStyle=shade(base,-.45);x.fillRect(62,23,4,42);x.fillRect(27,42,74,4);
  pan(18,88,92,66);pan(18,166,92,70);
  x.fillStyle='#f6c80f';x.beginPath();x.arc(104,150,7,0,7);x.fill();x.strokeStyle='#7a5a10';x.lineWidth=2;x.stroke();x.fillStyle='#fff6b0';x.beginPath();x.arc(102,148,2.5,0,7);x.fill();
  x.fillStyle='#c9a227';x.fillRect(96,160,14,22);x.fillStyle='#3a2a10';x.fillRect(101,166,4,9);
 }else{ // verre : grande vitre, montants métalliques colorés, barre de poussée
  x.fillStyle=shade(base,-.25);x.fillRect(0,0,128,256);
  const gr=x.createLinearGradient(0,0,128,256);gr.addColorStop(0,'#d8f2ff');gr.addColorStop(.5,'#8fc8ee');gr.addColorStop(1,'#4a86b8');x.fillStyle=gr;x.fillRect(14,14,100,190);
  x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.moveTo(30,14);x.lineTo(58,14);x.lineTo(14,90);x.lineTo(14,42);x.fill();x.beginPath();x.moveTo(74,14);x.lineTo(84,14);x.lineTo(14,136);x.lineTo(14,118);x.fill();
  x.fillStyle='rgba(255,236,170,.35)';x.fillRect(14,150,100,54);
  x.fillStyle=shade(base,.1);x.fillRect(0,206,128,50);x.fillStyle=shade(base,-.4);x.fillRect(0,204,128,4);
  x.fillStyle='#e8eef4';x.fillRect(20,118,88,9);x.fillStyle='#9aa6b4';x.fillRect(20,125,88,3);
  x.strokeStyle='#1d1626';x.lineWidth=4;x.strokeRect(2,2,124,252);x.strokeRect(14,14,100,190)}
 const t=new THREE.CanvasTexture(c);t.anisotropy=2;return DOORTX[key]=t}
function doorMat(kind,base){return new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:GRAD,map:doorTexture(kind,base)})}
// porte 3D à la place d'un panneau plat : X,Y,Z = centre du panneau, w×h, face vers +z
function door3d(m,X,Y,Z,w,h,base,key){const g=new THREE.Group();g.position.set(X,0,Z);m.group.add(g);
 const kind=/^#?(3d6f9e|f4f6ff|bfe0ff)$/i.test(base.replace('#',''))||w>=.75?'verre':'bois';const H=h,bot=Y-h/2;
 const frame=kind==='verre'?'#2b2b36':'#4a2c18',fw=.09;
 // encadrement + linteau + seuil, légèrement en saillie
 box(g,fw,H+fw,.16,-w/2-fw/2,bot+(H+fw)/2,.02,frame,{ol:.02,cast:false});box(g,fw,H+fw,.16,w/2+fw/2,bot+(H+fw)/2,.02,frame,{ol:.02,cast:false});
 box(g,w+fw*2+.08,fw*1.4,.2,0,bot+H+fw*.7,.03,frame,{ol:.02,cast:false});box(g,w+.2,.05,.3,0,.12,.12,'#a8a29a',{ol:.015,cast:false});
 // fond sombre et chaud derrière les battants (l'intérieur qu'on aperçoit en ouvrant)
 const back=new THREE.Mesh(new THREE.PlaneGeometry(w,H),new THREE.MeshBasicMaterial({color:'#2a1a12'}));back.position.set(0,bot+H/2,-.035);g.add(back);
 {const lc=document.createElement('canvas');lc.width=16;lc.height=64;const lx=lc.getContext('2d'),gr=lx.createLinearGradient(0,64,0,0);gr.addColorStop(0,'rgba(255,200,120,.75)');gr.addColorStop(1,'rgba(255,200,120,0)');lx.fillStyle=gr;lx.fillRect(0,0,16,64);
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(w*.9,H*.9),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(lc),transparent:true,depthWrite:false}));glow.position.set(0,bot+H*.45,-.03);g.add(glow)}
 const mat=doorMat(kind,base),leaves=[];const dbl=kind==='verre'&&w>=.9;
 const mk=(lw,hingeX,sgn)=>{const piv=new THREE.Group();piv.position.set(hingeX,bot,0);g.add(piv);
  const leaf=new THREE.Mesh(new THREE.BoxGeometry(lw,H,.05),mat);leaf.position.set(sgn*lw/2,H/2,0);leaf.castShadow=false;piv.add(leaf);olMesh(leaf,.018);
  if(sgn<0)leaf.scale.x=-1; // la poignée côté ouverture
  leaves.push({piv,sgn});return piv};
 if(dbl){mk(w/2,-w/2,1);mk(w/2,w/2,-1)}else mk(w,-w/2,1);
 const D={m,key,g,leaves,kind,open:0,X,Z};DOORS3D.push(D);return D}
function doorSet(D,k){D.open=k;for(const L of D.leaves)L.piv.rotation.y=-L.sgn*k*1.45}
async function doorAnim(D,to,ms){const from=D.open;await tween(ms,k=>{const e=1-Math.pow(1-k,3);doorSet(D,from+(to-from)*e)})}
// ---- sons de porte (synthèse WebAudio, bus des bruitages)
function doorSound(kind){try{if(!AC||!OPT.sfx)return;const t=AC.currentTime,out=sfxG||master;
 const noise=(t0,dur,f,q,v,type='bandpass')=>{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf();fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(fl);fl.connect(g);g.connect(out);s.start(t0,Math.random()*1.5);s.stop(t0+dur+.05);return fl};
 if(kind==='grotte'){const f=noise(t,.9,300,.7,.5);f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(160,t+.85);
  const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(1500,t+.45);o.frequency.exponentialRampToValueAtTime(700,t+.55);g.gain.setValueAtTime(.12,t+.45);g.gain.exponentialRampToValueAtTime(.0001,t+.7);o.connect(g);g.connect(out);o.start(t+.45);o.stop(t+.75);return}
 if(kind==='ferme'){noise(t,.05,2400,1.2,.5);const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(55,t+.15);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g);g.connect(out);o.start(t);o.stop(t+.22);return}
 // ouverture : clic du loquet, grincement (dent de scie filtrée qui ondule), petit souffle
 noise(t,.045,3200,1.4,.55);
 if(kind==='verre'){noise(t+.05,.35,1200,.6,.22);const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=1318;g.gain.setValueAtTime(.06,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(out);o.start(t+.02);o.stop(t+.32);return}
 const o=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(170,t+.06);o.frequency.linearRampToValueAtTime(260,t+.4);o.frequency.linearRampToValueAtTime(210,t+.55);
 lfo.frequency.value=23;lg.gain.value=18;lfo.connect(lg);lg.connect(o.frequency);fl.type='bandpass';fl.frequency.value=900;fl.Q.value=4;
 g.gain.setValueAtTime(.0001,t+.06);g.gain.exponentialRampToValueAtTime(.16,t+.14);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(fl);fl.connect(g);g.connect(out);o.start(t+.06);o.stop(t+.62);lfo.start(t+.06);lfo.stop(t+.62);noise(t+.2,.4,500,.5,.12)}catch(e){}}
// ---- repérage des panneaux-portes et remplacement
function doorsBuild(){for(const id in MAPS){const m=MAPS[id];try{if(!m||m.room||!m.doors||!m.group)continue;const ks=Object.keys(m.doors);if(!ks.length)continue;
  const cand=[];m.group.updateMatrixWorld(true);m.group.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry||o.geometry.type!=='BoxGeometry'||!o.geometry.parameters||o.material===OUTM)return;const p=o.geometry.parameters,s=o.scale,w=p.width*s.x,h=p.height*s.y,d=p.depth*s.z;
   if(!(h>.7&&h<1.8&&d<=.1&&w>.4&&w<1.3))return;const v=new THREE.Vector3();o.getWorldPosition(v);if(v.y>1.3)return;cand.push({o,w,h,v})});
  for(const k of ks){if(DOORS3D.some(D=>D.m===m&&D.key===k))continue;const[x,z]=k.split(',').map(Number),X=m.ox+x,Z=m.oz+z;
   const c=cand.filter(e=>Math.abs(e.v.x-X)<.6&&e.v.z-Z>.2&&e.v.z-Z<.7).sort((a,b)=>Math.abs(a.v.x-X)-Math.abs(b.v.x-X))[0];
   if(!c)continue;c.o.visible=false;const col='#'+c.o.material.color.getHexString();door3d(m,c.v.x,c.v.y,c.v.z+.01,c.w,c.h,col,k)}}catch(e){console.error('portes',id,e)}}
 // Route 3 : la petite porte de l'appart' à côté du garage n'avait pas de panneau
 try{if(typeof ROUTE3!=='undefined'&&ROUTE3&&ROUTE3.doors['12,7']&&!DOORS3D.some(D=>D.m===ROUTE3&&D.key==='12,7'))door3d(ROUTE3,ROUTE3.ox+12,.58,ROUTE3.oz+7.5,.58,.95,'#6b3e26','12,7')}catch(e){console.error('porte route3',e)}}
// entrée de grotte : ouverture sombre en arche au lieu d'un rectangle noir
function caveOpening(m,x,z){try{const X=m.ox+x,Z=m.oz+z;let hid=0;m.group.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&o.material&&o.material.color&&o.material.color.getHexString()==='0a0810'&&Math.abs(o.position.x-X)<.3&&Math.abs(o.position.z-Z-.15)<.3){o.visible=false;hid++}});
 const c=document.createElement('canvas');c.width=128;c.height=160;const g=c.getContext('2d');g.beginPath();g.moveTo(4,160);g.lineTo(4,70);g.quadraticCurveTo(10,6,64,4);g.quadraticCurveTo(118,6,124,70);g.lineTo(124,160);g.closePath();
 const gr=g.createRadialGradient(64,120,6,64,100,100);gr.addColorStop(0,'#000000');gr.addColorStop(.55,'#0b0810');gr.addColorStop(1,'#2a2228');g.fillStyle=gr;g.fill();
 g.fillStyle='#2a2228';for(let i=0;i<7;i++){const px=18+i*15+Math.random()*6,len=10+Math.random()*16;g.beginPath();g.moveTo(px-5,14+Math.abs(64-px)*.55);g.lineTo(px+5,14+Math.abs(64-px)*.55);g.lineTo(px,14+Math.abs(64-px)*.55+len);g.fill()}
 g.strokeStyle='#4a4048';g.lineWidth=5;g.beginPath();g.moveTo(4,160);g.lineTo(4,70);g.quadraticCurveTo(10,6,64,4);g.quadraticCurveTo(118,6,124,70);g.lineTo(124,160);g.stroke();
 const p=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.45),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));p.position.set(X,.73,Z+.27);m.group.add(p);
 // poutres de soutènement en bois et une lanterne
 box(m.group,.1,1.5,.12,X-.6,.75,Z+.3,'#6a4424',{ol:.015,cast:false});box(m.group,.1,1.5,.12,X+.6,.75,Z+.3,'#6a4424',{ol:.015,cast:false});box(m.group,1.4,.12,.14,X,1.5,Z+.31,'#5a3a1e',{ol:.015,cast:false});
 box(m.group,.12,.16,.12,X+.6,1.25,Z+.42,'#ffd98a',{emi:'#ffb84a',ol:false,cast:false});if(typeof aGlow==='function')aGlow(m.group,X+.6,1.25,Z+.5,'#ffc870',.9);
 DOORS3D.push({m,key:x+','+z,g:p,leaves:[],kind:'grotte',open:0,X,Z})}catch(e){console.error('grotte',e)}}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{doorsBuild();if(typeof ROUTE7!=='undefined'&&ROUTE7&&ROUTE7.doors['17,1'])caveOpening(ROUTE7,17,1)}catch(e){console.error('portes',e)}return r}}
// porte devant le joueur (case de porte = case du joueur + direction, ou case voisine)
function doorNear(m){if(!m||!player)return null;let best=null,bd=9;for(const D of DOORS3D){if(D.m!==m)continue;const[x,z]=D.key.split(',').map(Number),d=Math.abs(x-player.x)+Math.abs(z-player.z);if(d<bd){bd=d;best=D}}return bd<=1?best:null}
{const gm=goMap;goMap=async function(m,...a){let D=null;try{if(cur&&m!==cur){D=doorNear(cur);if(D&&OPT.anim!==0){doorSound(D.kind);if(D.leaves.length)await doorAnim(D,1,260);else await sleep(220)}else if(cur.room&&m&&!m.room)doorSound('bois')}}catch(e){console.error('porte',e)}
 const r=await gm.call(this,m,...a);
 try{if(D)doorSet(D,0);if(m&&!m.room&&cur===m){const E=doorNear(m);if(E&&E.leaves.length){doorSet(E,1);setTimeout(()=>{doorAnim(E,0,320).then(()=>doorSound('ferme'))},120)}}}catch(e){console.error('porte',e)}
 return r}}
