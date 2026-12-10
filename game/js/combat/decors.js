/* ---- v2.6 : décors de combat selon l'endroit ----
   Le combat se joue dans l'arène 3D (x≈300). Avant chaque combat, on choisit un décor d'après le lieu et
   l'adversaire : scène de concert (battle de MC Sambre au concert de Snow, Charleroc), club, une ambiance par
   arène (Roche : terrils et chevalement ; Eau : piscine ; Ténèbres : perron et néons rouges ; Vol : remparts
   dans les nuages ; Plante : sapins ; Spectre : château hanté ; Électrik : digue et éoliennes ; Feu : réserve
   du Night White et braseros), Ligue, grotte, mer, ville, et la prairie d'origine ailleurs.
   Chaque décor est construit une seule fois, au premier usage, puis simplement affiché/caché. */
const DECO={cur:'herbe',base:null,keep:null,groups:{},anims:{},groundMat:null,platMat:null};
function decoBase(){if(DECO.base)return;const A=ARENA;DECO.keep=new Set([A.ground]);A.plats.forEach(p=>p.forEach(o=>DECO.keep.add(o)));
 A.group.children.forEach(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='CircleGeometry'){DECO.keep.add(o);DECO.patch=o;DECO.patchMat=o.material}});
 DECO.base=A.group.children.filter(o=>!DECO.keep.has(o));DECO.groundMat=A.ground.material;DECO.platMat=A.plats.map(p=>p.map(o=>o.material))}
function decoDome(g,cols,stars){const c=document.createElement('canvas');c.width=16;c.height=256;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);cols.forEach((col,i)=>gr.addColorStop(i/(cols.length-1),col));x.fillStyle=gr;x.fillRect(0,0,16,256);
 if(stars)for(let i=0;i<40;i++){x.fillStyle=`rgba(255,240,255,${Math.random()*.7})`;x.fillRect(Math.random()*16,Math.random()*100,1,1)}
 const d=new THREE.Mesh(new THREE.SphereGeometry(17,32,16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,fog:false,depthWrite:false}));d.position.set(300,0,0);d.renderOrder=-1;g.add(d);return d}
function decoNeon(text,col,sub,w=1024,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#07040c';x.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=16)for(let j=0;j<h;j+=16){x.fillStyle=`rgba(255,255,255,${.03+Math.random()*.05})`;x.fillRect(i+6,j+6,4,4)}
 x.textAlign='center';x.font=`bold ${sub?120:140}px Fredoka, sans-serif`;x.shadowColor=col;x.shadowBlur=30;x.fillStyle=col;x.fillText(text,w/2,sub?150:180);x.shadowBlur=12;x.fillStyle='#ffffff';x.globalAlpha=.85;x.fillText(text,w/2,sub?150:180);x.globalAlpha=1;
 if(sub){x.font='bold 46px Fredoka, sans-serif';x.shadowBlur=14;x.fillStyle=col;x.fillText(sub,w/2,222)}return new THREE.CanvasTexture(c)}
function decoGround(kind,color,rep=14){const t=groundTex(kind).clone();t.needsUpdate=true;t.repeat.set(rep,rep);return new THREE.MeshToonMaterial({color,map:t,gradientMap:GRAD})}
function addT(g,geo,c,x,y,z,sx,sy,sz,o={}){return tp(g,geo,c,x,y,z,sx,sy,sz,o)}
const DECOB={
 scene(g,club){const A=[];decoDome(g,club?['#05020a','#1a0610','#3a0a1a','#0a0306']:['#05030a','#160a2a','#2a0f45','#06030a'],true);
  const col=club?'#ff3b5c':'#c06bff';const wall=new THREE.Mesh(new THREE.PlaneGeometry(11,3.6),new THREE.MeshBasicMaterial({map:club?decoNeon('LE PERRON NOIR',col,'· CLUB · LIÈGENOIR ·'):decoNeon('SNOW',col,'LIVE À CHARLEROC · BATTLE DE MC SAMBRE'),fog:false}));wall.position.set(300,2.45,-7.2);g.add(wall);
  box(g,11.4,.3,.3,300,.65,-7.1,'#1b1b22',{ol:.02});for(let i=0;i<22;i++){const l=box(g,.36,.08,.06,294.75+i*.5,.82,-6.94,'#ffffff',{emi:i%2?col:'#3ef0ff',ol:false,cast:false});A.push(t=>{l.visible=((t*6+i)|0)%3!==0})}
  // structure (truss) et colonnes
  for(const sx of[293.6,306.4]){box(g,.35,5.6,.35,sx,2.8,-6.6,'#8a8a96',{ol:.02});for(let k=0;k<7;k++)box(g,.42,.06,.42,sx,.6+k*.8,-6.6,'#b8b8c4',{ol:false,cast:false})}
  box(g,13.2,.35,.35,300,5.6,-6.6,'#8a8a96',{ol:.02});box(g,13.2,.35,.35,300,5.6,-3.2,'#8a8a96',{ol:.02});for(const sx of[293.6,306.4])box(g,.35,.35,3.8,sx,5.6,-4.9,'#8a8a96',{ol:.02});
  // enceintes
  for(const sx of[292.4,307.6])for(let k=0;k<3;k++){box(g,1.3,1,1,sx,.5+k*1.02,-5.4,'#121216',{ol:.025});addT(g,CYL,'#2a2a32',sx,.5+k*1.02,-4.88,.32,.04,.32,{r:[PI/2,0,0],ol:false});addT(g,CYL,'#5a5a66',sx,.5+k*1.02,-4.86,.12,.04,.12,{r:[PI/2,0,0],ol:false})}
  // projecteurs qui balaient
  const beams=[];for(let i=0;i<6;i++){const piv=new THREE.Group();piv.position.set(294.6+i*2.15,5.4,-4.9);g.add(piv);const cc=['#ff4ad8','#3ef0ff','#ffd84a','#ff4ad8','#3ef0ff','#7a5aff'][i];
   const cone=new THREE.Mesh(new THREE.CylinderGeometry(.06,1.3,6,18,1,true),new THREE.MeshBasicMaterial({color:club&&i%2?'#ff3b5c':cc,transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));cone.position.y=-3;piv.add(cone);
   addT(g,CYL,'#2a2a30',piv.position.x,5.25,-4.9,.16,.25,.16,{ol:false});beams.push(piv);A.push(t=>{piv.rotation.z=Math.sin(t*.9+i*1.3)*.55;piv.rotation.x=Math.cos(t*.7+i)*.35})}
  // fumigènes
  for(let i=0;i<7;i++){const s=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:club?'#ffb0c0':'#d8c8ff',transparent:true,opacity:.12,depthWrite:false,fog:false}));s.scale.set(1.6,.6,1.2);s.position.set(294+i*2,.4,-5.6+(i%2)*.5);g.add(s);A.push(t=>{s.position.x=294+i*2+Math.sin(t*.3+i)*.6;s.material.opacity=.1+.06*Math.sin(t*.8+i)})}
  // public sur les côtés, qui saute en rythme
  for(let i=0;i<26;i++){const side=i%2?1:-1,x=300+side*(8.2+((i>>1)%3)*.8),z=-3+((i>>1)/3|0)*1.4+(i%3)*.2,p=new THREE.Group();p.position.set(x,0,z);g.add(p);const c=['#2a1a3a','#1a2a3a','#3a1a2a','#22222a'][i%4];
   addT(p,CYL,c,0,.6,0,.22,1.1,.22,{ol:false});addT(p,SPH,'#3a2a3a',0,1.32,0,.17,.19,.17,{ol:false});if(i%3===0){addT(p,CYL,c,.18,1.35,0,.05,.5,.05,{r:[0,0,-.4],ol:false});addT(p,SPH,'#ffffff',.3,1.6,0,.05,.05,.05,{emi:'#fff6b0',ol:false})}
   A.push(t=>{p.position.y=Math.max(0,Math.sin(t*7.5+i*1.7))*.14})}
  if(club){const ball=new THREE.Group();ball.position.set(300,4.6,-3);g.add(ball);addT(ball,SPH,'#d8d8e8',0,0,0,.45,.45,.45,{emi:'#8888aa',th:.02});for(let i=0;i<24;i++){const a=i/24*6.283,b=(i%4)/4*2.4-1.2;addT(ball,BOXG,'#ffffff',Math.cos(a)*.42*Math.cos(b),Math.sin(b)*.42,Math.sin(a)*.42*Math.cos(b),.08,.08,.02,{emi:'#ffffff',ol:false})}A.push(t=>ball.rotation.y=t*.8)}
  A.push(t=>{wall.material.color.setHSL(((club?0:.78)+Math.sin(t*.5)*.06+1)%1,.5,.75+.2*Math.sin(t*3))});
  return{A,ground:decoGround('wood',club?'#3a2a32':'#2e2a3e',10),plat:'#3a3a48'}},
 club(g){return DECOB.scene(g,true)},
 roche(g){const A=[];decoDome(g,['#6a5a6a','#c88a6a','#f0c090','#e8d0b0']);
  for(let k=0;k<5;k++){const x=290+k*5+(k%2)*1.3,h=5+(k%3)*1.6;addT(g,CONE,'#2a2626',x,h/2,-11-(k%2)*1.5,3.2,h,3.2,{th:.04});addT(g,CONE,'#3a3434',x+.6,h*.35,-10-(k%2),2,h*.7,2,{th:.04})}
  // chevalement de mine
  {const X=307,Z=-8;for(const s of[-1,1])box(g,.25,5,.25,X+s*1.1,2.5,Z,'#5a4a4a',{ol:.02});box(g,2.6,.25,.25,X,5,Z,'#5a4a4a',{ol:.02});const w=addT(g,TOR,'#3a3a40',X,5.4,Z+.1,.7,.7,.7,{th:.02});A.push(t=>w.rotation.z=t*.8);for(let k=0;k<4;k++)box(g,.08,1.7,.08,X+(k-1.5)*.5,4.3,Z,'#4a3a3a',{r:[0,0,(k-1.5)*.3],ol:false})}
  for(let k=0;k<12;k++){const a=PI*(1.02+k/11*.96),r=8+(k%3);addT(g,DOD,k%2?'#6a6460':'#7a746c',300+Math.cos(a)*r,.4,Math.sin(a)*r*.7-2,.6+(k%3)*.25,.5+(k%2)*.3,.6,{th:.03,r:[k,k*2,0]})}
  for(let k=0;k<3;k++){const c=box(g,.7,.45,.5,295+k*1,.35,-5.5,'#5a4a3a',{ol:.02});addT(g,SPH,'#1b1b1f',295+k,.6,-5.5,.3,.12,.22,{ol:false})}box(g,4,.05,.08,296,.12,-5.3,'#8a8a8a',{ol:false,cast:false});box(g,4,.05,.08,296,.12,-5.7,'#8a8a8a',{ol:false,cast:false});
  return{A,ground:decoGround('gravel','#7a7068',12),plat:'#8a7a6a',patch:'#9a8a78'}},
 eau(g){const A=[];decoDome(g,['#6ab4e8','#a8daf8','#e8f6ff','#ffffff']);
  const wm=new THREE.MeshBasicMaterial({color:'#3aa8e8',transparent:true,opacity:.85});for(const sx of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(4.6,14),wm);p.rotation.x=-PI/2;p.position.set(300+sx*7.2,.13,-1);g.add(p);
   for(let k=0;k<3;k++)for(let i=0;i<14;i++)addT(g,SPH,i%2?'#ffffff':'#d8232a',300+sx*(5.6+k*1.6),.16,-7.5+i,.08,.08,.08,{ol:false})}
  const wv=wm;A.push(t=>{wv.color.setHSL(.56,.75,.55+.05*Math.sin(t*2))});
  box(g,15,3.4,.4,300,1.7,-8.2,'#e8f4fa',{ol:.03,tex:'plaster',rx:12,ry:3});box(g,15,.25,.5,300,3.5,-8.2,'#3a8adf',{ol:.02});
  {const b=new THREE.Mesh(new THREE.PlaneGeometry(6,.9),new THREE.MeshBasicMaterial({map:labelTex("ARÈNE D'ANVERSAILLE",'#3a8adf','#ffffff',768,128,50)}));b.position.set(300,2.6,-7.98);g.add(b)}
  box(g,.3,1.2,.3,306,.6,-6,'#c8c8d0',{ol:.02});box(g,2.4,.12,.5,306,1.25,-4.9,'#f6c80f',{ol:.02});
  for(let k=0;k<4;k++)addT(g,CYL,'#f4f4f4',294+k*.5,1,-7.8,.06,2,.06,{ol:false});
  return{A,ground:decoGround('tile','#d8eef8',10),plat:'#f4f8ff'}},
 tenebres(g){const A=[];decoDome(g,['#000000','#1a0408','#3a0a14','#0a0204'],true);
  {const X=300,Z=-8.5;addT(g,CYL,'#2a2030',X,.4,Z,1.1,.8,1.1,{th:.03});addT(g,CYL,'#3a3040',X,2.6,Z,.35,3.6,.35,{th:.03});addT(g,SPH,'#ff3b5c',X,4.7,Z,.45,.55,.45,{emi:'#ff3b5c',th:.03});addT(g,CONE,'#2a2030',X,5.4,Z,.3,.6,.3,{th:.03});aGlow(g,X,4.7,Z+.3,'#ff3b5c',3)}
  for(let k=0;k<9;k++){const l=box(g,.08,.02,12,293+k*1.75,.12,-1,'#ff2a4a',{emi:'#ff2a4a',ol:false,cast:false});A.push(t=>{l.material.emissiveIntensity=.4+.4*Math.abs(Math.sin(t*2+k))})}
  for(const sx of[-1,1])for(let k=0;k<10;k++){box(g,.06,1.4,.06,300+sx*8+k*.0,.7,-7+k*1.1,'#1b1b22',{ol:false});if(k<9)box(g,.04,.06,1.1,300+sx*8,1.3,-6.45+k*1.1,'#1b1b22',{ol:false})}
  for(let k=0;k<6;k++){const x=291+k*3.6,h=3+(k%3);box(g,2.4,h,1,x,h/2,-11,'#16121c',{ol:.03});for(let j=0;j<3;j++)box(g,.3,.4,.05,x-.6+j*.6,h-.8,-10.48,'#ffcc66',{emi:'#ff9a3a',ol:false,cast:false})}
  return{A,ground:decoGround('cobble','#3a3040',12),plat:'#2a2430'}},
 vol(g){const A=[];decoDome(g,['#3a8ae8','#7ac0f8','#cfe8ff','#ffffff']);
  for(let k=0;k<8;k++){const x=290+k*2.8,h=2.6;box(g,2.6,h,1.2,x,h/2-.2,-9,'#d8ccb4',{ol:.03,tex:'stone',rx:2,ry:2});box(g,.8,.6,1.2,x-.7,h+.1,-9,'#d8ccb4',{ol:.02});box(g,.8,.6,1.2,x+.7,h+.1,-9,'#d8ccb4',{ol:.02})}
  {const X=306,Z=-10;addT(g,CYL,'#d0c4aa',X,2.5,Z,1.2,5,1.2,{th:.03});addT(g,CONE,'#3a6ab8',X,5.6,Z,1.5,1.4,1.5,{th:.03})}
  const clouds=[];for(let k=0;k<12;k++){const c=new THREE.Group();const a=PI*(.95+k/11*1.1),r=10+(k%3)*1.5;c.position.set(300+Math.cos(a)*r,-.3+(k%2)*.6,Math.sin(a)*r*.8-2);g.add(c);for(let j=0;j<4;j++)addT(c,SPH,'#ffffff',(j-1.5)*.7,(j%2)*.3,0,.8,.55,.7,{ol:false});clouds.push(c);A.push(t=>{c.position.x+=Math.sin(t*.2+k)*.002})}
  for(let k=0;k<5;k++){const f=new THREE.Group();f.position.set(292+k*4,0,-7.6);g.add(f);addT(f,CYL,'#5a4a3a',0,1.6,0,.05,3.2,.05,{ol:false});const fl=addT(f,BOXG,k%2?'#f6c80f':'#d8232a',.4,2.9,0,.8,.5,.03,{ol:false});A.push(t=>{fl.rotation.y=Math.sin(t*3+k)*.35})}
  return{A,ground:decoGround('cobble','#e4dccb',12),plat:'#c8bca4'}},
 plante(g){const A=[];
  for(let k=0;k<26;k++){const a=Math.PI*(1+k/25),r=9+(k%3)*1.4,x=300+Math.cos(a)*r*1.15,z=Math.sin(a)*r*.75-2.5,h=3+(k%4)*.7;addT(g,CONE,k%2?'#1f5a32':'#2a6a3a',x,h/2+.3,z,1,h,1,{th:.04});addT(g,CYL,'#5a3a22',x,.25,z,.18,.5,.18,{ol:false})}
  for(let k=0;k<10;k++){const x=292+k*1.8,z=-5.5-(k%2)*.8;for(let j=0;j<5;j++)addT(g,CONE,'#3f8f35',x+(j-2)*.14,.3,z,.07,.55,.07,{r:[0,0,(j-2)*.3],ol:false})}
  addT(g,CYL,'#6a4426',296,.3,-6.2,.3,2.4,.3,{r:[0,0,PI/2],th:.03});addT(g,CYL,'#6a4426',304.5,.3,-5.8,.28,2,.28,{r:[0,.4,PI/2],th:.03});
  for(let k=0;k<6;k++){addT(g,CYL,'#f3ead8',293+k*2.7,.18,-4.6-(k%2),.05,.18,.05,{ol:false});addT(g,HEMI,k%2?'#d8232a':'#e8a040',293+k*2.7,.27,-4.6-(k%2),.15,.1,.15,{th:.02})}
  const fl=[];for(let k=0;k<8;k++){const s=addT(g,SPH,'#fff6a0',294+k*1.6,1.2,-4.5,.04,.04,.04,{emi:'#fff6a0',ol:false});A.push(t=>{s.position.y=1+Math.sin(t*1.5+k)*.4;s.position.x=294+k*1.6+Math.sin(t*.7+k*2)*.5})}
  return{A,ground:decoGround('grass','#5a9a44',14),plat:'#8a7a5a',patch:'#a8905e'}},
 spectre(g){const A=[];decoDome(g,['#05030a','#1a0f2a','#2a1a40','#0a0612'],true);
  for(let k=0;k<7;k++){const x=290.5+k*3.2;box(g,3.2,4.2,1,x,2.1,-9,'#5a5668',{ol:.03,tex:'stone',rx:2,ry:3});const ar=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.8),new THREE.MeshBasicMaterial({color:'#0a0612'}));ar.position.set(x,1.2,-8.48);g.add(ar);addT(g,CYL,'#0a0612',x,2.1,-8.47,.55,.02,.55,{r:[PI/2,0,0],ol:false})}
  for(const X of[290,310]){addT(g,CYL,'#5a5668',X,3,-8,1.3,6,1.3,{th:.03});addT(g,CONE,'#3a2a5a',X,6.6,-8,1.6,1.6,1.6,{th:.03})}
  for(let k=0;k<8;k++){const x=292+k*2.3,z=-7.6;addT(g,CYL,'#e8e0d0',x,.5,z,.07,.6,.07,{ol:false});const f=addT(g,SPH,'#ffd27a',x,.88,z,.05,.1,.05,{emi:'#ffb84a',ol:false});A.push(t=>{f.scale.y=.08+.04*Math.abs(Math.sin(t*9+k*3))})}
  for(let i=0;i<6;i++){const s=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:'#b08aff',transparent:true,opacity:.1,depthWrite:false,fog:false}));s.scale.set(2,.5,1.4);g.add(s);A.push(t=>{s.position.set(294+i*2.4+Math.sin(t*.4+i)*.8,.35,-5.5+Math.cos(t*.3+i)*.6);s.material.opacity=.08+.05*Math.sin(t+i)})}
  {const gh=new THREE.Group();g.add(gh);addT(gh,SPH,'#f0e8ff',0,0,0,.35,.45,.35,{emi:'#8a6aff',th:.02});addT(gh,SPH,'#1a1024',-.11,.08,.3,.05,.07,.03,{ol:false});addT(gh,SPH,'#1a1024',.11,.08,.3,.05,.07,.03,{ol:false});A.push(t=>{gh.position.set(300+Math.sin(t*.5)*5,3+Math.sin(t*1.3)*.4,-7);gh.rotation.y=Math.sin(t*.5)>0?.4:-.4})}
  return{A,ground:decoGround('cobble','#5a5668',12),plat:'#4a4658'}},
 electrik(g){const A=[];
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(60,16),new THREE.MeshBasicMaterial({color:'#3a7ab8'}));sea.rotation.x=-PI/2;sea.position.set(300,.06,-17);g.add(sea);A.push(t=>sea.material.color.setHSL(.58,.5,.45+.03*Math.sin(t)));
  for(let k=0;k<5;k++){const X=289+k*5.5,Z=-13-(k%2)*2,T=new THREE.Group();T.position.set(X,0,Z);g.add(T);addT(T,CYL,'#f4f8ff',0,3,0,.12,6,.12,{th:.02});addT(T,BOXG,'#e8eef8',0,6,.1,.3,.3,.5,{th:.02});
   const R=new THREE.Group();R.position.set(0,6,.4);T.add(R);for(let b=0;b<3;b++){const bl=addT(R,BOXG,'#ffffff',0,1.1,0,.14,2.2,.04,{th:.02});const P=new THREE.Group();P.rotation.z=b*2.094;P.add(bl);R.add(P)}A.push(t=>R.rotation.z=t*(1.2+k*.15))}
  box(g,26,.6,1.2,300,.3,-8.5,'#9a9a92',{ol:.03,tex:'stone',rx:12,ry:1});
  for(let k=0;k<4;k++){const b=addT(g,BOXG,'#ffd84a',292+k*5,2.4,-8,.08,.8,.03,{r:[0,0,.4],emi:'#ffd84a',ol:false});A.push(t=>{b.visible=Math.sin(t*5+k*2)>-.3})}
  for(let k=0;k<12;k++)for(let j=0;j<4;j++)addT(g,CONE,'#b8b070',291+k*1.6+(j-2)*.12,.3,-6.5-(k%2)*.6,.05,.55,.05,{r:[0,0,(j-1.5)*.25],ol:false});
  return{A,ground:decoGround('dirt','#e8d8a8',12),plat:'#cfc08a',patch:'#f0e2b4'}},
 feu(g){const A=[];decoDome(g,['#0a0604','#2a120a','#5a2a10','#1a0a06']);
  for(let k=0;k<6;k++){const x=292+k*3.2;box(g,1.4,2.6,.9,x,1.3,-8.4,'#e8e8ee',{ol:.03});box(g,1.2,2.2,.05,x,1.35,-7.93,'#bfe6ff',{emi:'#8ac8ff',ol:false,cast:false});for(let j=0;j<3;j++)box(g,.9,.05,.4,x,.7+j*.6,-8,'#ffffff',{ol:false,cast:false})}
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(6,1.3),new THREE.MeshBasicMaterial({map:decoNeon('NIGHT WHITE','#ff7a1a','LA RÉSERVE DE NOUR',1024,256),fog:false}));s.position.set(300,4,-8.6);g.add(s)}
  for(const[x,z]of[[292.5,-5],[307.5,-5],[294,-6.5],[306,-6.5]]){for(let j=0;j<(z<-6?3:2);j++)box(g,.9,.8,.9,x+(j%2)*.15,.4+j*.82,z,j%2?'#a07a4a':'#8a6a3a',{ol:.025})}
  for(const X of[295.5,304.5]){addT(g,CYL,'#3a3030',X,.5,-4.8,.35,1,.35,{th:.03});const fl=[];for(let j=0;j<3;j++)fl.push(addT(g,CONE,j?'#ffb030':'#ff5a1a',X,1.3,-4.8,.3-j*.08,.8-j*.2,.3-j*.08,{emi:j?'#ffd24a':'#ff7a1a',ol:false}));aGlow(g,X,1.4,-4.6,'#ff9a3a',2.4);A.push(t=>fl.forEach((f,j)=>{f.scale.y=(.8-j*.2)*(1+.25*Math.sin(t*12+j*2+X))}))}
  return{A,ground:decoGround('wood','#6a4a3a',10),plat:'#4a3a32'}},
 grotte(g){const A=[];decoDome(g,['#050404','#120e0c','#221a16','#0a0808']);
  for(let k=0;k<30;k++){const a=Math.PI*(.95+k/29*1.1),r=8.5+(k%3)*1.5,x=300+Math.cos(a)*r*1.2,z=Math.sin(a)*r*.8-1.5,s=1.4+(k%4)*.5;addT(g,DOD,k%2?'#4a4440':'#5a524c',x,s*.6,z,s,s*1.3,s,{th:.04,r:[k,k*1.7,0]})}
  for(let k=0;k<10;k++){const x=292+k*1.8,z=-5.5-(k%3)*.7,h=.6+(k%3)*.5;addT(g,CONE,'#7a7068',x,h/2,z,.25,h,.25,{th:.03})}
  for(let k=0;k<8;k++){const x=291+k*2.5,h=.8+(k%2)*.6;addT(g,CONE,'#5a524c',x,6-h/2,-6.5-(k%2),.3,h,.3,{r:[PI,0,0],th:.03})}
  for(let k=0;k<5;k++){const x=292.5+k*3.6,z=-6.2+(k%2)*.4;const c=addT(g,CONE,k%2?'#3ef0ff':'#b88aff',x,.45,z,.14,.8,.14,{emi:k%2?'#3ef0ff':'#b88aff',ol:false});addT(g,CONE,k%2?'#3ef0ff':'#b88aff',x+.2,.3,z,.1,.5,.1,{emi:k%2?'#3ef0ff':'#b88aff',ol:false,r:[0,0,-.4]});aGlow(g,x,.6,z+.2,k%2?'#3ef0ff':'#b88aff',1.4)}
  return{A,ground:decoGround('gravel','#5a524c',12),plat:'#6a625a',patch:'#7a6a5a'}},
 mer(g){const A=[];
  const wm=decoGround('tile','#3a8ad0',1);wm.map=null;wm.needsUpdate=true;
  for(let k=0;k<8;k++){const a=Math.PI*(1+k/7),r=9+(k%2)*2;addT(g,DOD,'#6a6a72',300+Math.cos(a)*r*1.2,.2,Math.sin(a)*r*.8-2,.8+(k%3)*.3,.6,.8,{th:.03,r:[k,k,0]})}
  {const X=306,Z=-10;addT(g,CYL,'#f4f4f4',X,2.6,Z,.7,5.2,.7,{th:.03});for(let j=0;j<3;j++)addT(g,CYL,'#d8232a',X,1+j*1.5,Z,.72,.5,.72,{ol:false});addT(g,CYL,'#ffe9a0',X,5.5,Z,.55,.6,.55,{emi:'#ffd24a',th:.02});addT(g,CONE,'#d8232a',X,6.2,Z,.7,.7,.7,{th:.02});const sp=aGlow(g,X,5.5,Z+.4,'#fff2b0',3);A.push(t=>{sp.material.opacity=.5+.4*Math.max(0,Math.sin(t*2))})}
  for(let k=0;k<4;k++){const b=new THREE.Group();b.position.set(292+k*5,0,-6-(k%2)*2);g.add(b);addT(b,CYL,k%2?'#d8232a':'#f6c80f',0,.25,0,.25,.5,.25,{th:.02});addT(b,CONE,'#ffffff',0,.65,0,.12,.3,.12,{ol:false});A.push(t=>{b.position.y=Math.sin(t*1.6+k)*.08;b.rotation.z=Math.sin(t*1.2+k)*.12})}
  for(let k=0;k<5;k++){const gu=new THREE.Group();g.add(gu);addT(gu,BOXG,'#ffffff',0,0,0,.5,.04,.1,{ol:false});A.push(t=>{gu.position.set(300+Math.sin(t*.4+k*1.3)*7,4+k*.3+Math.sin(t*2+k)*.2,-8+Math.cos(t*.4+k)*2);gu.rotation.z=Math.sin(t*6+k)*.3})}
  A.push(t=>wm.color.setHSL(.57,.6,.5+.04*Math.sin(t*1.5)));
  return{A,ground:wm,plat:'#e8d8a8',patch:'#f0dfae'}},
 ville(g){const A=[];const cols=['#c86a4a','#e8c87a','#8aa8c8','#d8a8a8','#a8c89a','#e8e0d0','#b87a5a'];
  for(let k=0;k<8;k++){const x=290.4+k*2.75,h=3+(k%3)*.7,c=cols[k%cols.length];box(g,2.6,h,1.4,x,h/2,-9,c,{ol:.03,tex:'brick',rx:2,ry:h});
   for(let j=0;j<3;j++)box(g,2.6-j*.7,.45,1.4,x,h+.22+j*.45,-9,c,{ol:.02});for(let r=0;r<2;r++)for(let j=0;j<2;j++){box(g,.5,.6,.05,x-.55+j*1.1,1.2+r*1.2,-8.28,'#ffffff',{ol:false,cast:false});box(g,.4,.5,.06,x-.55+j*1.1,1.2+r*1.2,-8.27,'#bfe6ff',{emi:'#fff2b0',ol:false,cast:false})}}
  for(const x of[293.5,306.5]){addT(g,CYL,'#2b2b2b',x,1,-6.5,.06,2,.06,{ol:false});addT(g,BOXG,'#fff4c0',x,2.1,-6.5,.22,.28,.22,{emi:'#ffd24a',th:.02})}
  for(let k=0;k<3;k++)box(g,.24,.5,.03,299.76+k*.24,4.6,-8.2,['#1b1b1f','#f6c80f','#d8232a'][k],{ol:false,cast:false});
  box(g,1.8,.1,.5,296,.45,-6.8,'#7a5230',{ol:.02});box(g,.1,.4,.1,295.3,.22,-6.8,'#2b2b2b',{ol:false});box(g,.1,.4,.1,296.7,.22,-6.8,'#2b2b2b',{ol:false});
  for(let k=0;k<4;k++){const p=new THREE.Group();g.add(p);addT(p,SPH,'#8a8a92',0,.15,0,.12,.1,.16,{th:.02});addT(p,SPH,'#6a6a72',0,.25,.12,.07,.07,.07,{ol:false});A.push(t=>{p.position.set(294+k*3+Math.sin(t*.3+k)*1.2,0,-6+Math.cos(t*.25+k)*.8);p.rotation.y=t*.3+k})}
  return{A,ground:decoGround('cobble','#b8aca0',12),plat:'#a89a8a'}},
 ligue(g){const A=[];decoDome(g,['#1a1428','#3a2a5a','#6a4a8a','#2a1a3a'],true);
  for(let k=0;k<6;k++){const x=290+k*4;addT(g,CYL,'#f4efe4',x,2.6,-8.5,.45,5.2,.45,{th:.03});addT(g,CYL,'#f6c80f',x,5.3,-8.5,.6,.25,.6,{th:.02});addT(g,CYL,'#f6c80f',x,.12,-8.5,.6,.25,.6,{th:.02})}
  box(g,22,.5,1,300,5.6,-8.5,'#f4efe4',{ol:.03});
  for(let k=0;k<5;k++){const b=new THREE.Mesh(new THREE.PlaneGeometry(1.4,2.4),new THREE.MeshBasicMaterial({color:['#d8232a','#1b1b1f','#f6c80f','#3a5ad8','#d8232a'][k],side:THREE.DoubleSide}));b.position.set(292+k*4,3.6,-8.2);g.add(b);A.push(t=>{b.rotation.y=Math.sin(t*1.2+k)*.12})}
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(7,1),new THREE.MeshBasicMaterial({map:labelTex("LIGUE D'ARDENVAL",'#2b2b2b','#f6c80f',768,128,54)}));s.position.set(300,4.8,-7.95);g.add(s)}
  const carpet=new THREE.Mesh(new THREE.PlaneGeometry(2.2,14),new THREE.MeshToonMaterial({color:'#b81a2a',gradientMap:GRAD}));carpet.rotation.x=-PI/2;carpet.position.set(300,.115,-1);g.add(carpet);
  for(const x of[294,306]){addT(g,CYL,'#f6c80f',x,.6,-6.5,.25,1.2,.25,{th:.02});addT(g,HEMI,'#f6c80f',x,1.25,-6.5,.45,.45,.45,{th:.02,r:[PI,0,0]});aGlow(g,x,1.5,-6.3,'#ffd24a',1.6)}
  return{A,ground:decoGround('tile','#ece6da',10),plat:'#d8cfbe'}}};
function decorFor(cfg){cfg=cfg||{};if(cfg.decor)return cfg.decor;const k=cfg.trainer&&cfg.trainer.key,id=(cur&&cur.id)||'';
 if(k==='mcsambre'||cfg.music==='rap')return'scene';if(k==='nour')return'feu';
 const M={gym:'roche',gym_a:'eau',gym_l:'tenebres',gym_n:'vol',gym_ba:'plante',gym_g:'spectre',gym_c:'electrik',club:'club',ligue:'ligue',grotte:'grotte',antre:'grotte',sout:'grotte',fond:'grotte',cokerie:'roche',mer:'mer',cote:'mer',navire:'mer',cita:'vol',
  town:'ville',charl:'ville',brux:'ville',jf:'ville',anv:'ville',lie:'ville',namu:'ville',gand:'ville',bast:'ville'};
 if(M[id])return M[id];if(cur&&cur.room)return'ville';return'herbe'}
function decorApply(name){if(!ARENA||!ARENA.group)return;decoBase();if(!DECOB[name])name='herbe';
 for(const n in DECO.groups)DECO.groups[n].visible=(n===name);DECO.base.forEach(o=>o.visible=(name==='herbe'));
 if(DECO.patch){DECO.patch.visible=true;DECO.patch.material=DECO.patchMat}
 if(name==='herbe'){ARENA.ground.material=DECO.groundMat;ARENA.plats.forEach((p,i)=>p.forEach((o,j)=>o.material=DECO.platMat[i][j]));DECO.cur=name;return}
 if(!DECO.groups[name]){const g=new THREE.Group();ARENA.group.add(g);let r={};try{r=DECOB[name](g)||{}}catch(e){console.error('décor',name,e)}DECO.groups[name]=g;DECO.anims[name]=r}
 const r=DECO.anims[name];ARENA.ground.material=r.ground||DECO.groundMat;
 if(DECO.patch){if(!r.patch)DECO.patch.visible=false;else{if(!r.patchM){r.patchM=DECO.patchMat.clone();r.patchM.color.set(r.patch)}DECO.patch.material=r.patchM}}
 if(r.plat){const pm=r.pm||(r.pm=[tmat(r.plat,{}),tmat(r.plat,{})]);ARENA.plats.forEach(p=>{p[0].material=pm[0];p[1].material=tmat(r.plat,{emi:false})})}
 DECO.cur=name}
(function decoLoop(){requestAnimationFrame(decoLoop);try{if(!ARENA||!ARENA.group||!ARENA.group.visible||DECO.cur==='herbe')return;const r=DECO.anims[DECO.cur];if(!r||!r.A)return;const t=performance.now()/1000;for(const f of r.A)f(t)}catch(e){}})();
{const b0=battle;battle=async function(cfg){try{decorApply(decorFor(cfg))}catch(e){console.error('décor',e)}return b0.apply(this,arguments)}}
