/* ---- v2.8 : un décor de combat par route, par ville et par type d'intérieur ----
   Prolonge decors.js (même système : construit au premier usage, puis affiché/caché).
   Routes : campagne (R1), chaussée aux peupliers (R2), garage d'Alex (R3), canal et pont-levis (R4), cheminées (R5),
   vallée de la Meuse (R6), neige (R7), polders et moulin (R8), dunes (R9), Hautes Fagnes, ferme du Ranch.
   Villes : Ixellette (étangs), Charleroc (briques et terrils), Bruxellia (Grand-Place dorée), Jourdanfritte (friterie),
   Anversaille (port), Liègenoir (Perron et smog), Namuroc (citadelle et téléphérique), Bastognac (place enneigée),
   Gandoux (trois tours et canal). Intérieurs : salle (maisons, centres, boutiques), gala.
   En plus : la nuit assombrit le ciel des décors extérieurs, et il pleut (ou neige) pendant le combat quand il drache dehors. */
function d2Clouds(g,A,n=8,y=6.5){for(let k=0;k<n;k++){const c=new THREE.Group(),a=PI*(1.05+k/(n-1)*.9),r=14;c.position.set(300+Math.cos(a)*r,y+(k%3)*.8,Math.sin(a)*r*.75-1);g.add(c);
  for(let j=0;j<4;j++)addT(c,SPH,'#ffffff',(j-1.5)*.8,(j%2)*.35,0,.9,.6,.7,{ol:false});const x0=c.position.x;A.push(t=>{c.position.x=x0+Math.sin(t*.05+k)*.8})}}
function d2Tree(g,x,z,s=1,col='#4f9a3e'){addT(g,CYL,'#6a4426',x,.6*s,z,.16*s,1.2*s,.16*s,{ol:false});addT(g,SPH,col,x,1.55*s,z,.85*s,.75*s,.85*s,{th:.03});addT(g,SPH,col,x+.35*s,1.95*s,z+.1,.5*s,.45*s,.5*s,{th:.03})}
function d2Fir(g,x,z,s=1,col='#2a6a3a',snow){addT(g,CYL,'#5a3a22',x,.25*s,z,.15*s,.5*s,.15*s,{ol:false});for(let j=0;j<3;j++){addT(g,CONE,col,x,(1+j*.75)*s,z,(1-j*.25)*s,1.2*s,(1-j*.25)*s,{th:.04});
  if(snow)addT(g,CONE,'#f4f8ff',x,(1.28+j*.75)*s,z,(.62-j*.16)*s,.62*s,(.62-j*.16)*s,{ol:false})}}
function d2Poplar(g,x,z,s=1){addT(g,CYL,'#6a5a3a',x,.5*s,z,.12*s,1*s,.12*s,{ol:false});addT(g,SPH,'#3f7f3a',x,2.6*s,z,.55*s,2.1*s,.55*s,{th:.03})}
// arc de cercle derrière l'arène (k = 0..n-1)
function d2Ring(n,r0,r1,f,a0=1.02,a1=.96){for(let k=0;k<n;k++){const a=PI*(a0+k/Math.max(1,n-1)*a1),r=r0+((k*7)%3)/2*(r1-r0);f(300+Math.cos(a)*r*1.15,Math.sin(a)*r*.8-2,k)}}
// façade de maison : pignon pointu, à gradins (Flandre) ou plat ; fenêtres allumées la nuit
function d2House(g,x,z,w,h,c,o={}){const D=o.d||1.4;box(g,w,h,D,x,h/2,z,c,{ol:.03,tex:o.tex||'brick',rx:w,ry:h});const W=[];
 if(o.step){for(let j=0;j<4;j++)box(g,w-j*w/4.4,.42,D,x,h+.21+j*.42,z,c,{ol:.02})}
 else if(o.flat){box(g,w+.15,.2,D+.1,x,h+.1,z,o.roof||'#5a4a40',{ol:.02})}
 else{const R=new THREE.Mesh(D2.prism||(D2.prism=new THREE.CylinderGeometry(1,1,1,3,1)),tmat(o.roof||'#8a3a2a',{})),sy=w*.45/1.5;R.rotation.x=-PI/2;R.scale.set(w/1.732*1.06,D+.1,sy);R.position.set(x,h+.5*sy,z);R.castShadow=true;g.add(R);olMesh(R,.03)}
 if(o.gold){box(g,w+.08,.12,.1,x,h-.05,z+D/2+.02,'#f6c80f',{emi:'#c89a1a',ol:false});box(g,.12,h*.9,.1,x-w/2+.08,h*.45,z+D/2+.02,'#f6c80f',{emi:'#c89a1a',ol:false});box(g,.12,h*.9,.1,x+w/2-.08,h*.45,z+D/2+.02,'#f6c80f',{emi:'#c89a1a',ol:false})}
 const nr=Math.max(1,Math.floor((h-.6)/1.05)),nc=Math.max(1,Math.floor(w/.95));
 for(let r=0;r<nr;r++)for(let j=0;j<nc;j++){const wx=x-w/2+(j+.5)*w/nc,wy=1+r*1.05;if(r===0&&j===(nc>>1)&&!o.noDoor){box(g,.5,.9,.05,wx,.45,z+D/2+.01,o.door||'#5a3a22',{ol:false,cast:false});continue}
  box(g,.42,.55,.04,wx,wy,z+D/2+.01,'#ffffff',{ol:false,cast:false});W.push(box(g,.34,.47,.05,wx,wy,z+D/2+.02,'#9ac8e8',{ol:false,cast:false,m:d2WinMat()}))}
 return W}
function d2WinMat(){return D2.winMat||(D2.winMat=new THREE.MeshToonMaterial({color:'#9ac8e8',gradientMap:GRAD,emissive:'#000000'}))}
function d2Water(g,x,z,w,d,col,A,y=.08){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.92}));m.rotation.x=-PI/2;m.position.set(x,y,z);g.add(m);
 const c0=new THREE.Color(col),hsl={};c0.getHSL(hsl);A.push(t=>m.material.color.setHSL(hsl.h,hsl.s,hsl.l+.035*Math.sin(t*1.6+x)));return m}
function d2Smoke(g,A,x,y,z,col='#8a8a8a',n=5,sp=1){for(let i=0;i<n;i++){const s=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,depthWrite:false}));g.add(s);
  A.push(t=>{const q=((t*.18*sp+i/n)%1);s.position.set(x+q*1.6+Math.sin(t+i)*.2,y+q*4,z);s.scale.setScalar(.35+q*1.1);s.material.opacity=.38*(1-q)})}}
function d2Lamp(g,x,z,col='#ffd24a'){addT(g,CYL,'#2b2b2b',x,1.1,z,.06,2.2,.06,{ol:false});addT(g,BOXG,'#fff4c0',x,2.3,z,.24,.3,.24,{emi:col,th:.02});D2.glow.push(aGlow(g,x,2.3,z+.15,col,1.5))}
function d2Sign(g,x,y,z,txt,bg,fg,w=3,h=.6){const s=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:labelTex(txt,bg,fg,768,Math.round(768*h/w),52)}));s.position.set(x,y,z);g.add(s);return s}
function d2Flowers(g,n,x0,x1,z0,z1,cols){for(let k=0;k<n;k++){const x=x0+(k*37%100)/100*(x1-x0),z=z0+(k*61%100)/100*(z1-z0);addT(g,CYL,'#3f8f35',x,.16,z,.02,.3,.02,{ol:false});addT(g,SPH,cols[k%cols.length],x,.32,z,.07,.06,.07,{ol:false})}}
const D2={glow:[],night:false,prec:null,winMat:null};
const SKY_DAY=['#4a90e0','#8ec4f2','#d8eefc','#ffffff'];
Object.assign(DECOB,{
 // ---------- routes ----------
 campagne(g){const A=[];decoDome(g,SKY_DAY);d2Clouds(g,A);
  d2Ring(9,10,12,(x,z,k)=>{if(k%3===1)d2Tree(g,x,z,1.3,k%2?'#4f9a3e':'#5aa846');else{const b=box(g,2.6,.9,.8,x,.45,z,'#3f7f35',{ol:.03});b.rotation.y=(x-300)*.08}});
  addT(g,CONE,'#2a2626',292,2.6,-15,4,5.2,4,{th:.04});addT(g,CONE,'#3a3434',296,1.6,-14.5,2.6,3.2,2.6,{th:.04}); // terril au loin
  {const X=307,Z=-12;box(g,1.6,2.4,1.6,X,1.2,Z,'#d8ccb4',{ol:.03,tex:'stone',rx:1,ry:2});addT(g,CONE,'#5a5a66',X,3.4,Z,.9,2,.9,{th:.03});addT(g,CYL,'#5a5a66',X,4.5,Z,.03,.5,.03,{ol:false})}
  for(let k=0;k<9;k++){box(g,.12,.7,.12,292+k*1.1,.35,-6.6,'#8a6a42',{ol:false});if(k<8){box(g,1.1,.08,.06,292.55+k*1.1,.55,-6.6,'#a07a4a',{ol:false});box(g,1.1,.08,.06,292.55+k*1.1,.3,-6.6,'#a07a4a',{ol:false})}}
  d2Flowers(g,30,291,309,-7.5,-5,['#d8232a','#e8402a','#ffffff']);
  // une vache qui broute
  {const c=new THREE.Group();c.position.set(304.5,0,-8.2);g.add(c);addT(c,BOXG,'#f4f4f0',0,.7,0,1.2,.6,.55,{th:.02});addT(c,BOXG,'#2b2b2b',.2,.82,.28,.4,.3,.02,{ol:false});
   for(const[dx,dz]of[[-.45,-.2],[-.45,.2],[.45,-.2],[.45,.2]])addT(c,CYL,'#f4f4f0',dx,.25,dz,.07,.5,.07,{ol:false});const h=addT(c,BOXG,'#f4f4f0',-.75,.6,0,.35,.32,.32,{th:.02});addT(c,BOXG,'#f0b8b0',-.93,.52,0,.06,.16,.24,{ol:false});
   A.push(t=>{h.position.y=.55+Math.max(0,Math.sin(t*.8))*.12})}
  return{A,ground:decoGround('grass','#6ab04a',14),plat:'#a08a62',patch:'#b8a070',out:1}},
 chaussee(g){const A=[];decoDome(g,['#5a98d8','#a0ccf0','#e4f2fc','#ffffff']);d2Clouds(g,A,6);
  for(let k=0;k<11;k++){d2Poplar(g,289.5+k*2.1,-8.6,1.15)}
  const road=new THREE.Mesh(new THREE.PlaneGeometry(30,1.6),decoGround('cobble','#9a948a',3));road.rotation.x=-PI/2;road.position.set(300,.11,-7.2);g.add(road);
  {const p=new THREE.Group();p.position.set(306.5,0,-6.2);g.add(p);addT(p,CYL,'#e8e8e8',0,.9,0,.05,1.8,.05,{ol:false});const s=box(p,1.6,.4,.05,0,1.7,0,'#ffffff',{ol:.02});d2Sign(p,0,1.7,.03,'BRUXELLIA 12','#ffffff','#2a4aa8',1.5,.36)}
  box(g,.4,.6,.25,293,.3,-6.3,'#e8e0d0',{ol:.02});box(g,.42,.1,.27,293,.62,-6.3,'#d8232a',{ol:false});
  // une 2CV qui passe
  {const c=new THREE.Group();g.add(c);addT(c,BOXG,'#7a9ac8',0,.45,0,1.5,.4,.7,{th:.02});addT(c,SPH,'#7a9ac8',.05,.72,0,.55,.32,.34,{th:.02});addT(c,BOXG,'#bfe6ff',.05,.78,0,.6,.18,.66,{ol:false});
   for(const[dx,dz]of[[-.5,-.36],[-.5,.36],[.5,-.36],[.5,.36]])addT(c,CYL,'#1b1b1f',dx,.2,dz,.2,.08,.2,{r:[PI/2,0,0],ol:false});A.push(t=>{const q=(t*.06)%1;c.position.set(286+q*28,0,-7.2);c.visible=q<.98})}
  return{A,ground:decoGround('grass','#7ab452',14),plat:'#a89a7a',patch:'#b8aa86',out:1}},
 garage(g){const A=[];decoDome(g,['#6a8ab8','#a8c0dc','#e0e8f0','#ffffff']);
  box(g,10,4,2,301,2,-9.5,'#c8c0b4',{ol:.03,tex:'plaster',rx:6,ry:3});box(g,10.4,.3,2.3,301,4.15,-9.5,'#3a3a40',{ol:.02});
  for(const dx of[-2.4,2.4]){const d=box(g,3.4,2.6,.08,301+dx,1.3,-8.46,'#8a8a92',{ol:.02});for(let j=0;j<8;j++)box(g,3.4,.03,.1,301+dx,.2+j*.32,-8.4,'#6a6a72',{ol:false,cast:false})}
  {const s=new THREE.Mesh(new THREE.PlaneGeometry(5,1),new THREE.MeshBasicMaterial({map:decoNeon('WAGNER','#f6c80f','GARAGE · CARROSSERIE',1024,256),fog:false}));s.position.set(301,3.35,-8.45);g.add(s);A.push(t=>{s.material.color.setScalar(.85+.15*Math.sin(t*7)*Math.sin(t*1.3))})}
  for(const[x,z,n]of[[293,-6.5,4],[294.1,-6.9,3],[308,-6.4,3]])for(let j=0;j<n;j++)addT(g,TOR,'#1b1b1f',x,.2+j*.36,z,.42,.42,.6,{r:[PI/2,0,0],th:.02});
  for(const[x,c]of[[306.4,'#2a5aa8'],[307.1,'#d8232a']]){addT(g,CYL,c,x,.5,-7.3,.32,1,.32,{th:.02});addT(g,CYL,'#1b1b1f',x,.75,-7.3,.33,.05,.33,{ol:false})}
  try{const car=carModel('rolls');car.position.set(296.5,0,-6.8);car.rotation.y=.5;car.scale.setScalar(.85);g.add(car)}catch(e){}
  return{A,ground:decoGround('tile','#8a8a86',10),plat:'#6a6a70',patch:'#9a968e',out:1}},
 canal(g){const A=[];decoDome(g,SKY_DAY);d2Clouds(g,A,7);
  d2Water(g,300,-9.5,40,4,'#3a7ab0',A);box(g,40,.3,.5,300,.15,-7.4,'#9a948a',{ol:.02,tex:'stone',rx:20,ry:1});box(g,40,.3,.5,300,.15,-11.6,'#9a948a',{ol:.02,tex:'stone',rx:20,ry:1});
  // pont-levis qui se lève et retombe
  {const X=305;for(const s of[-1,1]){box(g,.3,3.2,.3,X+s*1.4,1.6,-7.6,'#2a2a30',{ol:.02});box(g,.3,3.2,.3,X+s*1.4,1.6,-11.4,'#2a2a30',{ol:.02})}box(g,3.1,.25,.3,X,3.2,-7.6,'#2a2a30',{ol:.02});box(g,3.1,.25,.3,X,3.2,-11.4,'#2a2a30',{ol:.02});
   const piv=new THREE.Group();piv.position.set(X,.35,-7.6);g.add(piv);box(piv,2.6,.16,4,0,0,-2,'#d8232a',{ol:.03});for(let j=0;j<5;j++)box(piv,2.6,.04,.08,0,.1,-.4-j*.8,'#f4f4f4',{ol:false,cast:false});
   A.push(t=>{const q=(t*.08)%1;piv.rotation.x=q<.25?0:q<.4?(q-.25)/.15*1.1:q<.7?1.1:q<.85?(1-(q-.7)/.15)*1.1:0})}
  // péniche
  {const b=new THREE.Group();g.add(b);addT(b,BOXG,'#3a3a40',0,.35,0,4,.5,1.2,{th:.02});addT(b,BOXG,'#f4f4f0',1.4,.8,0,.9,.5,.9,{th:.02});addT(b,BOXG,'#d8232a',-.6,.65,0,2.2,.2,1,{ol:false});A.push(t=>{const q=(t*.03)%1;b.position.set(280+q*40,0,-9.5);b.rotation.z=Math.sin(t*1.3)*.02})}
  d2Ring(6,12,13,(x,z,k)=>d2Tree(g,x,z-2,1.4,'#5a9a48'));
  for(let k=0;k<6;k++){const x=291+k*1.5;addT(g,CYL,'#6a4a2a',x,.4,-6.9,.05,.8,.05,{ol:false})}
  return{A,ground:decoGround('grass','#6aa84a',14),plat:'#a89a7a',patch:'#b8aa86',out:1}},
 industrie(g){const A=[];decoDome(g,['#5a4a52','#a87a5a','#e0a870','#f0d0a0']);
  for(let k=0;k<5;k++){const x=289+k*5.4,h=7+(k%2)*2.5,z=-11-(k%2)*1.5;addT(g,CYL,'#7a4a3a',x,h/2,z,.55,h,.55,{th:.03});for(let j=0;j<3;j++)addT(g,CYL,'#f4f4f4',x,h-.6-j*.55,z,.57,.18,.57,{ol:false});d2Smoke(g,A,x,h+.2,z,k%2?'#6a6260':'#8a8280',5,.9+k*.1)}
  for(let k=0;k<4;k++){const x=292+k*5.2;box(g,4.2,2.6+(k%2),3,x,(2.6+(k%2))/2,-14,'#5a4a42',{ol:.03,tex:'brick',rx:4,ry:3});for(let j=0;j<3;j++)box(g,1.4,.6,3,x-1.4+j*1.4,2.9+(k%2)+j*0,-14,'#4a3a34',{ol:.02}).rotation.z=.5}
  for(let k=0;k<2;k++){box(g,30,.06,.1,300,.14,-6.2-k*.6,'#6a6a70',{ol:false,cast:false})}for(let k=0;k<20;k++)box(g,.12,.05,.9,287+k*1.4,.11,-6.5,'#5a3a22',{ol:false,cast:false});
  {const w=new THREE.Group();g.add(w);addT(w,BOXG,'#8a3a2a',0,.6,0,2.2,.9,1,{th:.02});addT(w,BOXG,'#2a2a2a',0,1.15,0,2,.2,.9,{ol:false});for(const dx of[-.7,.7])addT(w,CYL,'#1b1b1f',dx,.18,0,.18,1.1,.18,{r:[PI/2,0,0],ol:false});A.push(t=>{const q=(t*.04)%1;w.position.set(284+q*32,0,-6.5)})}
  return{A,ground:decoGround('gravel','#6a625e',12),plat:'#5a524c',patch:'#7a6e64',out:1}},
 vallee(g){const A=[];decoDome(g,['#5a94d0','#9cc8ee','#dcecf8','#ffffff']);d2Clouds(g,A,6,7.5);
  for(let k=0;k<7;k++){const x=288+k*4,h=6+(k%3)*1.8;box(g,3.6,h,2.5,x,h/2,-14-(k%2),'#c8c4b8',{ol:.04,tex:'stone',rx:2,ry:4});addT(g,SPH,'#4f8a3e',x,h+.2,-14-(k%2),1.9,.5,1.3,{th:.03})}
  d2Water(g,300,-10.5,44,3.2,'#4a8ab8',A);
  // viaduc
  for(let k=0;k<6;k++){const x=290+k*4;box(g,.7,4.6,.9,x,2.3,-9,'#a89a88',{ol:.03,tex:'stone',rx:1,ry:3})}box(g,24,.6,1.1,300,4.8,-9,'#a89a88',{ol:.03,tex:'stone',rx:12,ry:1});
  {const tr=new THREE.Group();g.add(tr);for(let j=0;j<3;j++){addT(tr,BOXG,j?'#d8232a':'#f6c80f',j*-2.1,5.45,0,2,.7,.7,{th:.02});addT(tr,BOXG,'#bfe6ff',j*-2.1,5.55,0,1.7,.25,.72,{ol:false})}A.push(t=>{const q=(t*.05)%1;tr.position.set(282+q*40,0,-9)})}
  d2Ring(5,9,10,(x,z,k)=>addT(g,DOD,'#8a847a',x,.4,z,.8,.6,.8,{th:.03,r:[k,k,0]}));
  return{A,ground:decoGround('grass','#64a04a',14),plat:'#a89a7a',patch:'#b8aa86',out:1}},
 neige(g){const A=[];decoDome(g,['#8aa0c0','#c0d0e4','#eef2f8','#ffffff']);
  d2Ring(16,9,12,(x,z,k)=>d2Fir(g,x,z,1.1+(k%3)*.25,'#2a5a3a',true));
  {const X=306,Z=-9;box(g,3,1.8,2.2,X,.9,Z,'#7a4a2a',{ol:.03,tex:'wood',rx:2,ry:2});const R=box(g,2.4,2.4,2.4,X,1.9,Z,'#f4f8ff',{ol:.03});R.rotation.z=PI/4;R.scale.y=.6;box(g,.5,.5,.05,X-.6,1,Z+1.12,'#ffd27a',{emi:'#ffb84a',ol:false});D2.glow.push(aGlow(g,X-.6,1,Z+1.3,'#ffb84a',1.2));d2Smoke(g,A,X+.8,3,Z,'#d8d8e0',4,.6);addT(g,CYL,'#5a4a4a',X+.8,2.4,Z,.18,1,.18,{ol:false})}
  {const s=new THREE.Group();s.position.set(294,0,-6.5);g.add(s);addT(s,SPH,'#ffffff',0,.4,0,.45,.42,.45,{th:.02});addT(s,SPH,'#ffffff',0,.95,0,.3,.3,.3,{th:.02});addT(s,CONE,'#ff8a2c',0,.95,.3,.05,.22,.05,{r:[PI/2,0,0],ol:false});addT(s,CYL,'#1b1b1f',0,1.3,0,.2,.25,.2,{ol:false})}
  return{A,ground:decoGround('snow','#f0f4fa',12),plat:'#d8e0ec',patch:'#e4eaf2',out:1,snow:1}},
 polder(g){const A=[];decoDome(g,['#7aa0d0','#b4d0ec','#e8f2fa','#ffffff']);d2Clouds(g,A,9,5.5);
  {const X=304.5,Z=-10;addT(g,CYL,'#8a6a4a',X,2.3,Z,1,4.6,1,{th:.03});addT(g,CONE,'#5a3a2a',X,5.1,Z,1.3,1.4,1.3,{th:.03});const R=new THREE.Group();R.position.set(X,4.3,Z+1.1);g.add(R);
   for(let b=0;b<4;b++){const P=new THREE.Group();P.rotation.z=b*PI/2;R.add(P);addT(P,BOXG,'#5a3a2a',0,1.6,0,.12,3.2,.06,{ol:false});addT(P,BOXG,'#f4efe4',.32,1.9,0,.5,2.4,.03,{th:.02})}A.push(t=>R.rotation.z=t*.6)}
  for(let r=0;r<4;r++)for(let k=0;k<16;k++){const x=290+k*.7,z=-6.4-r*.5;addT(g,CYL,'#3f8f35',x,.18,z,.02,.36,.02,{ol:false});addT(g,SPH,['#d8232a','#f6c80f','#e86aa8','#ffffff'][r],x,.38,z,.09,.12,.09,{ol:false})}
  for(let k=0;k<3;k++)d2Water(g,300,-12.5-k*2.2,40,.5,'#5a90c0',A);
  for(let k=0;k<8;k++){d2Tree(g,288+k*3.5,-16,1,'#6aa04a')}
  return{A,ground:decoGround('grass','#78b450',14),plat:'#a89a7a',patch:'#b8aa86',out:1}},
 dunes(g){const A=[];decoDome(g,['#5aa0e0','#9ccff2','#e4f4fc','#fffaf0']);
  const sea=d2Water(g,300,-16,60,8,'#3a8ac8',A,.05);
  d2Ring(10,9,11,(x,z,k)=>{addT(g,SPH,'#e8d8a8',x,0,z,2.4,1.1+(k%3)*.3,1.8,{th:.03});for(let j=0;j<4;j++)addT(g,CONE,'#a8a060',x+(j-1.5)*.3,1+(k%3)*.3,z,.04,.6,.04,{r:[0,0,(j-1.5)*.25],ol:false})});
  for(let k=0;k<5;k++){const x=291+k*1.4,c=['#d8232a','#3a6ad8','#f6c80f','#3aa84a','#e86aa8'][k];box(g,1,1.2,1,x,.6,-8.5,'#ffffff',{ol:.02});for(let j=0;j<3;j++)box(g,.18,1.2,1.02,x-.3+j*.3,.6,-8.5,c,{ol:false});const R=box(g,.9,.9,1.1,x,1.3,-8.5,c,{ol:.02});R.rotation.z=PI/4;R.scale.y=.5}
  {const k=new THREE.Group();g.add(k);addT(k,BOXG,'#d8232a',0,0,0,.6,.8,.02,{r:[0,0,PI/4],ol:false});const s=addT(k,CYL,'#ffffff',0,-1.2,0,.01,1.8,.01,{ol:false});A.push(t=>{k.position.set(305+Math.sin(t*.7)*.8,6+Math.sin(t*1.3)*.5,-7);k.rotation.z=Math.sin(t*2)*.3})}
  for(let k=0;k<4;k++){const gu=new THREE.Group();g.add(gu);addT(gu,BOXG,'#ffffff',0,0,0,.5,.04,.1,{ol:false});A.push(t=>{gu.position.set(300+Math.sin(t*.35+k*1.6)*8,4.5+k*.4,-9+Math.cos(t*.35+k)*2);gu.rotation.z=Math.sin(t*6+k)*.3})}
  return{A,ground:decoGround('dirt','#ecdcae',12),plat:'#d8c48e',patch:'#f2e2b8',out:1}},
 fagne(g){const A=[];decoDome(g,['#8a98a8','#b8c4cc','#dce2e4','#eef0f0']);
  for(let k=0;k<12;k++)box(g,1.4,.08,.3,291+k*1.5,.14,-6.4,'#8a6a42',{ol:.02});for(let k=0;k<12;k++)box(g,.08,.3,.08,291+k*1.5,.05,-6.2,'#6a4a2a',{ol:false});
  for(let k=0;k<5;k++)d2Water(g,292+k*4,-8.5-(k%2),2.4,1.4,'#3a4a5a',A,.07);
  for(let k=0;k<26;k++){const x=290+(k*37%100)/5,z=-7.5-(k*13%10)/2;addT(g,SPH,k%3?'#8a5a9a':'#6a4a7a',x,.15,z,.35,.2,.3,{ol:false})}
  d2Ring(9,10,12,(x,z,k)=>{addT(g,CYL,'#f0ece4',x,1.6,z,.1,3.2,.1,{ol:false});for(let j=0;j<4;j++)addT(g,CYL,'#2b2b2b',x,.6+j*.7,z+.1,.11,.06,.02,{ol:false});addT(g,SPH,'#8aa060',x,3.2,z,.6,.5,.6,{th:.02})});
  for(let i=0;i<6;i++){const s=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.18,depthWrite:false}));s.scale.set(3,.5,1.5);g.add(s);A.push(t=>{s.position.set(292+i*3+Math.sin(t*.2+i)*1.4,.5,-8+Math.cos(t*.25+i)*.8);s.material.opacity=.12+.08*Math.sin(t*.5+i)})}
  return{A,ground:decoGround('grass','#8a9a5a',14),plat:'#8a7a5a',patch:'#9a8a62',out:1}},
 ferme(g){const A=[];decoDome(g,SKY_DAY);d2Clouds(g,A,7);
  {const X=304,Z=-10;box(g,5,3.4,3,X,1.7,Z,'#b8322a',{ol:.03,tex:'wood',rx:3,ry:2});const R=box(g,3.9,3.9,3.2,X,3.4,Z,'#5a3a32',{ol:.03});R.rotation.z=PI/4;R.scale.y=.6;
   box(g,1.8,2.2,.05,X,1.1,Z+1.52,'#f4efe4',{ol:.02});box(g,.12,2.6,.06,X,1.1,Z+1.55,'#f4efe4',{ol:false,r:[0,0,.7]}).rotation.z=.7}
  for(const[x,z]of[[294,-7.5],[295.4,-7.8],[294.7,-8.8]])addT(g,CYL,'#e8c860',x,.5,z,.55,.9,.55,{r:[PI/2,0,0],th:.03});
  for(let k=0;k<10;k++){box(g,.12,.8,.12,291+k*1.3,.4,-6.4,'#f4efe4',{ol:false});if(k<9)box(g,1.3,.1,.08,291.65+k*1.3,.6,-6.4,'#f4efe4',{ol:false})}
  for(let k=0;k<4;k++){const c=new THREE.Group();g.add(c);addT(c,SPH,k%2?'#ffffff':'#c87a3a',0,.22,0,.18,.16,.22,{th:.02});addT(c,SPH,k%2?'#ffffff':'#c87a3a',0,.38,.14,.1,.1,.1,{ol:false});addT(c,CONE,'#d8232a',0,.5,.14,.03,.06,.05,{ol:false});
   A.push(t=>{c.position.set(297+k*1.6+Math.sin(t*.4+k)*.6,0,-7.4+Math.cos(t*.3+k)*.3);c.rotation.x=Math.max(0,Math.sin(t*4+k*2))*.5})}
  d2Ring(6,12,13,(x,z,k)=>d2Tree(g,x,z-1,1.3));
  return{A,ground:decoGround('grass','#6aa84a',14),plat:'#a08a62',patch:'#b8a070',out:1}},
 // ---------- villes ----------
 ixellette(g){const A=[];decoDome(g,SKY_DAY);d2Clouds(g,A,6);
  const cols=['#e8d8c0','#d8b8a0','#c8d8e0','#f0e0c8','#d8c8e0'];for(let k=0;k<5;k++)d2House(g,290.5+k*4.6,-11.5,3.6,3+(k%2)*.8,cols[k],{roof:k%2?'#8a3a2a':'#5a4a5a'});
  d2Water(g,300,-8,14,2.6,'#5aa0c8',A);box(g,14.4,.2,.3,300,.1,-6.6,'#b8aca0',{ol:.02});
  for(let k=0;k<3;k++){const d=new THREE.Group();g.add(d);addT(d,SPH,'#ffffff',0,.18,0,.2,.15,.28,{th:.02});addT(d,SPH,k?'#ffffff':'#2a7a3a',0,.34,.2,.11,.11,.11,{ol:false});addT(d,CONE,'#ff9a2a',0,.33,.33,.04,.1,.04,{r:[PI/2,0,0],ol:false});
   A.push(t=>{d.position.set(296+k*3.5+Math.sin(t*.25+k*2)*1.6,.08+Math.sin(t*2+k)*.02,-8+Math.cos(t*.2+k)*.6);d.rotation.y=t*.25+k})}
  for(const x of[292.5,307.5])d2Tree(g,x,-7.6,1.2);d2Lamp(g,294.8,-6.4);d2Lamp(g,305.2,-6.4);
  return{A,ground:decoGround('cobble','#c0b4a6',12),plat:'#a89a8a',out:1}},
 charleroc(g){const A=[];decoDome(g,['#7a8ab0','#b0bcd4','#e4e8f0','#ffffff']);
  for(let k=0;k<3;k++)addT(g,CONE,'#2a2626',290+k*9,3.4,-16-(k%2),5,6.8+(k%2)*1.5,5,{th:.04});
  for(let k=0;k<6;k++)d2House(g,290.2+k*3.15,-10.5,3,2.8+(k%3)*.6,['#8a4a3a','#9a5a42','#7a3e32'][k%3],{roof:'#3a3a40'});
  {const X=309,Z=-11;box(g,1.6,6,1.6,X,3,Z,'#9a5a42',{ol:.03,tex:'brick',rx:1,ry:5});addT(g,CONE,'#3a5a4a',X,7,Z,1.2,2,1.2,{th:.03});addT(g,CYL,'#ffffff',X,5,Z+.82,.45,.05,.45,{r:[PI/2,0,0],ol:.02});
   const h=addT(g,BOXG,'#1b1b1f',X,5.1,Z+.86,.04,.32,.02,{ol:false});A.push(t=>h.rotation.z=-t*.2)}
  {const X=292,Z=-8;for(const s of[-1,1])box(g,.2,3.8,.2,X+s*.8,1.9,Z,'#4a3a3a',{ol:.02});box(g,2,.2,.2,X,3.8,Z,'#4a3a3a',{ol:.02});const w=addT(g,TOR,'#3a3a40',X,4.1,Z+.1,.5,.5,.5,{th:.02});A.push(t=>w.rotation.z=t*.8)}
  d2Lamp(g,296,-7);d2Lamp(g,304,-7);
  return{A,ground:decoGround('cobble','#8a7e76',12),plat:'#7a6e66',out:1}},
 bruxellia(g){const A=[];decoDome(g,['#4a88d8','#8cc0f0','#dcecfc','#ffffff']);
  for(let k=0;k<6;k++)d2House(g,289.6+k*3.2,-10,3,4+(k%3)*.7,['#3a3430','#5a4a3a','#4a3e36'][k%3],{step:1,gold:1,tex:'stone'});
  {const X=300.5,Z=-13.5;box(g,4,5,2,X,2.5,Z,'#8a7a66',{ol:.03,tex:'stone',rx:3,ry:4});box(g,1.2,4,1.2,X,7,Z,'#8a7a66',{ol:.03,tex:'stone',rx:1,ry:3});addT(g,CONE,'#5a5a4a',X,10,Z,.7,2.4,.7,{th:.03});addT(g,SPH,'#f6c80f',X,11.3,Z,.15,.15,.15,{emi:'#c89a1a',ol:false})}
  // l'Atomium, au loin
  {const at=new THREE.Group();at.position.set(310,0,-15);g.add(at);const P=[[0,1.2,0],[0,5,0],[0,8.8,0],[-1.9,3.1,1.3],[1.9,3.1,-1.3],[-1.9,6.9,-1.3],[1.9,6.9,1.3],[1.9,3.1,1.3],[-1.9,6.9,1.3]];
   P.forEach(p=>addT(at,SPH,'#d8dce4',p[0],p[1],p[2],.7,.7,.7,{emi:'#4a4a5a',th:.02}));for(const[a,b]of[[0,1],[1,2],[1,3],[1,4],[1,5],[1,6],[1,7],[1,8]]){const A_=new V(...P[a]),B_=new V(...P[b]),m=A_.clone().add(B_).multiplyScalar(.5),L=A_.distanceTo(B_);
    const c=addT(at,CYL,'#b8bcc4',m.x,m.y,m.z,.12,L,.12,{ol:false});c.quaternion.setFromUnitVectors(new V(0,1,0),B_.clone().sub(A_).normalize())}at.scale.setScalar(.75)}
  for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.PlaneGeometry(.6,1.2),new THREE.MeshBasicMaterial({color:['#1b1b1f','#f6c80f','#d8232a','#3a5ad8'][k],side:THREE.DoubleSide}));b.position.set(292+k*5.3,3.2,-9.2);g.add(b);A.push(t=>{b.rotation.y=Math.sin(t*1.4+k)*.2})}
  d2Lamp(g,295,-7);d2Lamp(g,305,-7);
  return{A,ground:decoGround('cobble','#b4a894',12),plat:'#a89a86',out:1}},
 jourdanfritte(g){const A=[];decoDome(g,SKY_DAY);d2Clouds(g,A,5);
  for(let k=0;k<5;k++)d2House(g,289.8+k*4.2,-11.5,4,3.2+(k%2)*.6,['#e8dcc8','#d0c0a8','#c8b8a0','#e0d0b8','#d8c8b0'][k],{flat:1,tex:'plaster'});
  {const X=300,Z=-7.8;box(g,3.6,2,2,X,1,Z,'#f6c80f',{ol:.03});box(g,4,.25,2.6,X,2.15,Z+.2,'#d8232a',{ol:.02});box(g,3.2,.8,.05,X,1.3,Z+1.01,'#2a2a30',{ol:false,cast:false});
   d2Sign(g,X,2.8,Z+.2,'FRITKOT JOURDAN','#d8232a','#ffffff',3.6,.6);const c=new THREE.Group();c.position.set(X+2.1,2.9,Z);g.add(c);addT(c,CONE,'#ffffff',0,0,0,.35,.8,.35,{r:[PI,0,0],th:.02});
   for(let j=0;j<6;j++)addT(c,BOXG,'#f6d050',(j%3-1)*.12,.45+(j>>1)*.05,(j%2-.5)*.1,.06,.4,.06,{ol:false});A.push(t=>{c.rotation.y=t*1.2})}
  for(const x of[294,306]){box(g,1.6,.1,.45,x,.45,-6.2,'#7a5230',{ol:.02});box(g,.1,.4,.1,x-.7,.22,-6.2,'#2b2b2b',{ol:false});box(g,.1,.4,.1,x+.7,.22,-6.2,'#2b2b2b',{ol:false})}
  for(let k=0;k<5;k++){const p=new THREE.Group();g.add(p);addT(p,SPH,'#8a8a92',0,.15,0,.12,.1,.16,{th:.02});addT(p,SPH,'#6a6a72',0,.25,.12,.07,.07,.07,{ol:false});A.push(t=>{p.position.set(296+k*2+Math.sin(t*.3+k)*1.2,0,-6+Math.cos(t*.25+k)*.6);p.rotation.y=t*.3+k;p.rotation.x=Math.max(0,Math.sin(t*5+k))*.4})}
  return{A,ground:decoGround('cobble','#b8aca0',12),plat:'#a89a8a',out:1}},
 port(g){const A=[];decoDome(g,['#6a90c0','#a8c4e0','#e0ecf6','#ffffff']);
  d2Water(g,300,-15,60,6,'#3a6a98',A,.05);
  const cc=['#d8232a','#2a6ad8','#f6c80f','#2a9a5a','#e86a2a','#6a3aa8'];for(let k=0;k<8;k++)for(let j=0;j<1+(k%3);j++){const c=box(g,2.6,1,1.1,290+k*2.7,.5+j*1.02,-10.5-(k%2)*1.2,cc[(k+j*3)%cc.length],{ol:.03});for(let r=0;r<6;r++)box(g,.04,.9,1.12,290+k*2.7-1.1+r*.44,.5+j*1.02,-10.5-(k%2)*1.2,'#1b1b1f',{ol:false,cast:false})}
  {const X=306,Z=-12.5;for(const s of[-1,1])box(g,.3,6,.3,X+s*1.6,3,Z,'#d8a020',{ol:.02});box(g,.3,.3,9,X,6.2,Z+2,'#d8a020',{ol:.02});const tr=new THREE.Group();g.add(tr);addT(tr,BOXG,'#3a3a40',0,0,0,.6,.4,.6,{th:.02});addT(tr,CYL,'#1b1b1f',0,-1.2,0,.02,2.2,.02,{ol:false});addT(tr,BOXG,'#2a6ad8',0,-2.6,0,1.6,.6,.7,{th:.02});
   A.push(t=>{tr.position.set(X,6,Z+2+Math.sin(t*.4)*3.5)})}
  {const X=292,Z=-16;addT(g,CYL,'#8a8478',X,4,Z,.8,8,.8,{th:.03});addT(g,CONE,'#5a5a52',X,9,Z,.8,2.2,.8,{th:.03})}
  for(let k=0;k<6;k++)addT(g,CYL,'#2a2a30',291+k*3.5,.3,-7.6,.18,.6,.18,{th:.02});
  return{A,ground:decoGround('cobble','#8a8a86',12),plat:'#7a7a76',out:1}},
 liegenoir(g){const A=[];decoDome(g,['#2a2026','#6a4a3a','#b07a4a','#d8a870']);
  {const X=300,Z=-9.5;for(let j=0;j<3;j++)addT(g,CYL,'#5a5054',X,.2+j*.3,Z,1.4-j*.35,.3,1.4-j*.35,{th:.03});addT(g,CYL,'#6a6064',X,2.5,Z,.25,3.6,.25,{th:.03});
   for(let j=0;j<4;j++)addT(g,SPH,'#8a8084',X,4.5+j*.0,Z,.5,.2,.5,{th:.02});addT(g,CONE,'#d8a020',X,5.1,Z,.3,.6,.3,{emi:'#8a5a10',th:.02});addT(g,SPH,'#d8a020',X,5.5,Z,.14,.14,.14,{emi:'#8a5a10',ol:false})}
  // escalier de Bueren qui monte dans le smog
  for(let k=0;k<14;k++)box(g,2.2,.35,.7,308,.17+k*.35,-6.5-k*.6,'#8a7a6a',{ol:.02,tex:'stone',rx:1,ry:1});
  for(let k=0;k<5;k++)d2House(g,289.5+k*3.1,-12.5,3,3.2+(k%2),['#5a3a32','#6a4238','#4a322c'][k%3],{roof:'#2a2a2e'});
  for(let i=0;i<8;i++){const s=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:'#c8a080',transparent:true,opacity:.14,depthWrite:false}));s.scale.set(3.5,.8,2);g.add(s);A.push(t=>{s.position.set(290+i*2.8+Math.sin(t*.15+i)*1.5,1.5+(i%3),-9+Math.cos(t*.2+i));s.material.opacity=.1+.06*Math.sin(t*.4+i)})}
  d2Lamp(g,294,-7,'#ff9a3a');d2Lamp(g,304,-7,'#ff9a3a');
  return{A,ground:decoGround('cobble','#6a5e58',12),plat:'#5a4e48',out:1}},
 namuroc(g){const A=[];decoDome(g,['#5a94d0','#9cc8ee','#dcecf8','#ffffff']);d2Clouds(g,A,6,8);
  {const Z=-15;addT(g,DOD,'#7a8a62',300,1.4,Z-1,6,2.6,2.4,{th:.04});box(g,10,2.4,2,300,5.6,Z+.5,'#b8ac98',{ol:.03,tex:'stone',rx:5,ry:2});for(let k=0;k<6;k++)box(g,.8,.6,2,295.8+k*1.7,7.1,Z+.5,'#b8ac98',{ol:.02});
   addT(g,CYL,'#b8ac98',306,6.4,Z+.5,.9,3.6,.9,{th:.03});addT(g,CONE,'#3a5a8a',306,8.8,Z+.5,1.1,1.4,1.1,{th:.03})}
  d2Water(g,300,-10,44,3,'#4a8ab8',A);
  // téléphérique
  {const cab=new THREE.Group();g.add(cab);const L=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,26,4),new THREE.MeshBasicMaterial({color:'#2b2b2b'}));L.rotation.z=1.32;L.position.set(300,7,-9);g.add(L);
   addT(cab,BOXG,'#d8232a',0,-.9,0,.9,.8,.8,{th:.02});addT(cab,BOXG,'#bfe6ff',0,-.8,0,.92,.35,.82,{ol:false});addT(cab,CYL,'#2b2b2b',0,-.3,0,.02,.6,.02,{ol:false});
   A.push(t=>{const q=(Math.sin(t*.2)+1)/2;cab.position.set(288+q*24,3.8+q*6.3,-9)})}
  // échasseurs qui joutent
  for(let k=0;k<2;k++){const p=new THREE.Group();p.position.set(293+k*1.6,0,-7.3);g.add(p);for(const dx of[-.12,.12])addT(p,CYL,'#8a6a42',dx,.9,0,.04,1.8,.04,{ol:false});addT(p,CYL,k?'#d8232a':'#f6c80f',0,2.1,0,.18,.6,.18,{th:.02});addT(p,SPH,'#e8c4a0',0,2.55,0,.15,.15,.15,{ol:false});
   A.push(t=>{p.rotation.z=Math.sin(t*1.5+k*PI)*.12;p.position.x=293+k*1.6+Math.sin(t*1.5+k*PI)*.2})}
  return{A,ground:decoGround('cobble','#b0a494',12),plat:'#a09482',out:1}},
 bastognac(g){const A=[];decoDome(g,['#7a90b0','#b0c0d8','#e8eef6','#ffffff']);
  for(let k=0;k<5;k++)d2House(g,289.8+k*4.1,-11,3.8,3+(k%2)*.7,['#e8e0d0','#d8c8b0','#c8b8a0'][k%3],{roof:'#f4f8ff',tex:'stone'});
  {const X=300,Z=-8.2;for(let j=0;j<5;j++){const a=j/5*PI*2;const b=box(g,.5,2.2,.5,X+Math.cos(a)*.55,1.1,Z+Math.sin(a)*.4,'#e8e4dc',{ol:.02,tex:'stone',rx:1,ry:2});b.rotation.y=-a}addT(g,CYL,'#e8e4dc',X,2.3,Z,1,.2,.8,{th:.02});addT(g,SPH,'#f6c80f',X,2.6,Z,.2,.2,.2,{emi:'#c89a1a',ol:false})}
  d2Ring(8,11,13,(x,z,k)=>d2Fir(g,x,z-1,1.2,'#2a5a3a',true));
  for(const[x,z]of[[293,-6.2],[307,-6.4]]){addT(g,SPH,'#ffffff',x,.2,z,.9,.35,.6,{ol:false})}
  d2Lamp(g,295.5,-7,'#ffcc66');d2Lamp(g,304.5,-7,'#ffcc66');
  return{A,ground:decoGround('snow','#eef2f8',12),plat:'#d0d8e4',out:1,snow:1}},
 gandoux(g){const A=[];decoDome(g,['#6a8ac0','#a8bcd8','#e0e8f2','#ffffff']);
  for(const[X,h,w]of[[294,9,1.6],[300,11,2],[306,8.5,1.6]]){const Z=-15;box(g,w,h,w,X,h/2,Z,'#8a8478',{ol:.03,tex:'stone',rx:1,ry:6});addT(g,CONE,'#5a6a6a',X,h+1.2,Z,w*.8,2.4,w*.8,{th:.03});for(const s of[-1,1])addT(g,CONE,'#8a8478',X+s*w/2,h+.4,Z+w/2,.15,.8,.15,{ol:false})}
  d2Water(g,300,-9.5,44,2.6,'#4a7aa8',A);box(g,44,.3,.4,300,.15,-8.1,'#9a948a',{ol:.02,tex:'stone',rx:20,ry:1});
  for(let k=0;k<7;k++)d2House(g,289+k*3.4,-12,3.1,3.6+(k%3)*.7,['#a8644a','#c8a070','#8a5a4a','#d8b890'][k%4],{step:1});
  {const b=new THREE.Group();g.add(b);addT(b,BOXG,'#5a3a22',0,.3,0,2.4,.4,.9,{th:.02});addT(b,BOXG,'#f4efe4',.5,.6,0,.6,.3,.6,{ol:false});A.push(t=>{const q=(t*.04)%1;b.position.set(282+q*36,0,-9.5)})}
  d2Lamp(g,295,-7);d2Lamp(g,305,-7);
  return{A,ground:decoGround('cobble','#a89c8c',12),plat:'#988c7c',out:1}},
 // ---------- intérieurs ----------
 salle(g){const A=[];decoDome(g,['#2a2420','#3a3028','#4a3e32','#2a2420']);
  box(g,24,5,.5,300,2.5,-9,'#e8dcc8',{ol:.03,tex:'plaster',rx:12,ry:3});box(g,24,.6,.55,300,.3,-8.95,'#7a5a3a',{ol:.02});
  for(let k=0;k<4;k++){const x=292+k*5.3;box(g,1.6,2.4,.08,x,2.4,-8.7,'#ffffff',{ol:.02});box(g,1.4,2.2,.09,x,2.4,-8.68,'#9ac8e8',{emi:'#5a8ab0',ol:false,cast:false});box(g,.08,2.2,.1,x,2.4,-8.66,'#ffffff',{ol:false})}
  for(let k=0;k<3;k++){const x=294.6+k*5.3;box(g,1.2,.9,.06,x,2.6,-8.7,'#c89a5a',{ol:.02});box(g,1,.7,.07,x,2.6,-8.68,['#3a6a4a','#8a3a3a','#3a4a8a'][k],{ol:false})}
  for(const x of[291.5,308.5]){addT(g,CYL,'#a04a2a',x,.35,-7.5,.35,.7,.35,{th:.02});addT(g,SPH,'#3f8f35',x,1.2,-7.5,.6,.8,.6,{th:.03})}
  for(const x of[295,305]){addT(g,CYL,'#2b2b2b',x,4.6,-4,.02,1.6,.02,{ol:false});addT(g,HEMI,'#f6c80f',x,3.8,-4,.4,.3,.4,{r:[PI,0,0],th:.02,emi:'#8a6a10'});D2.glow.push(aGlow(g,x,3.6,-4,'#ffd27a',2))}
  return{A,ground:decoGround('wood','#b88a5a',10),plat:'#8a6a4a'}},
 gala(g){const A=[];decoDome(g,['#1a0a10','#2a1018','#3a1420','#1a0a10']);
  for(let k=0;k<6;k++){const x=290+k*4;const c=box(g,3.4,5.6,.3,x,2.8,-9,'#8a1a2a',{ol:.03});for(let j=0;j<4;j++)box(g,.12,5.6,.32,x-1.2+j*.8,2.8,-8.98,'#6a1020',{ol:false,cast:false})}
  box(g,26,.4,.5,300,5.7,-8.8,'#c9a14a',{emi:'#6a5010',ol:.02});
  for(const x of[295,305]){const ch=new THREE.Group();ch.position.set(x,4.4,-4.5);g.add(ch);addT(ch,CYL,'#c9a14a',0,.6,0,.02,1.2,.02,{ol:false});addT(ch,TOR,'#c9a14a',0,0,0,.6,.6,.6,{r:[PI/2,0,0],th:.02,emi:'#6a5010'});
   for(let j=0;j<8;j++){const a=j/8*PI*2;addT(ch,SPH,'#fff6d8',Math.cos(a)*.6,.12,Math.sin(a)*.6,.07,.1,.07,{emi:'#ffd27a',ol:false})}D2.glow.push(aGlow(g,x,4.4,-4.3,'#ffd27a',3));A.push(t=>{ch.rotation.y=Math.sin(t*.4)*.05})}
  d2Sign(g,300,4.6,-8.6,'GALA DE LA LIGUE','#1a1a1e','#c9a14a',5,.7);
  for(let i=0;i<20;i++){const c=addT(g,BOXG,['#f6c80f','#ffffff','#d8232a'][i%3],0,0,0,.08,.08,.01,{ol:false});A.push(t=>{const q=((t*.12+i/20)%1);c.position.set(291+((i*37)%18),5.5-q*5.5,-6+((i*13)%8)*.5);c.rotation.set(t*3+i,t*2,0)})}
  return{A,ground:decoGround('tile','#e8e0d0',10),plat:'#c9a14a'}}});
// ---------- quel décor pour quel endroit ----------
const DECO_MAP={route:'campagne',route2:'chaussee',route3:'garage',route4:'canal',route5:'industrie',route6:'vallee',route7:'neige',route8:'polder',route9:'dunes',fagnes:'fagne',ranch:'ferme',ferme:'ferme',
 town:'ixellette',charl:'charleroc',brux:'bruxellia',jf:'jourdanfritte',anv:'port',lie:'liegenoir',bueren:'liegenoir',namu:'namuroc',bast:'bastognac',gand:'gandoux',gala:'gala',salon:'gala'};
{const df=decorFor;decorFor=function(cfg){const d=df(cfg);try{const id=(cur&&cur.id)||'';if(cfg&&cfg.decor)return d;if(d!=='ville'&&d!=='herbe')return d;
  if(DECO_MAP[id])return DECO_MAP[id];if(cur&&cur.room)return'salle'}catch(e){}return d}}
// ---------- nuit, pluie et neige pendant le combat ----------
function decoDomeOf(g){return g&&g.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==='SphereGeometry'&&o.material&&o.material.side===THREE.BackSide)}
function decoPrec(){if(D2.prec)return D2.prec;const N=420,geo=new THREE.BufferGeometry(),P=new Float32Array(N*6);geo.setAttribute('position',new THREE.BufferAttribute(P,3));
 const L=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:'#bcd6ff',transparent:true,opacity:.55}));L.frustumCulled=false;L.visible=false;ARENA.group.add(L);
 D2.prec={L,P,pts:Array.from({length:N},()=>[Math.random()*30-15,Math.random()*12,Math.random()*22-14]),snow:false};return D2.prec}
{const da=decorApply;decorApply=function(name){da(name);try{const real=DECO.cur,g=DECO.groups[real],r=DECO.anims[real]||{},IN=(typeof inDoorsNow==='function'&&inDoorsNow()),outdoor=!IN&&(real==='herbe'||r.out||['plante','mer','electrik','vol','ville'].includes(real));
  const night=outdoor&&ENV&&ENV.night>.55,dome=decoDomeOf(g);if(dome){dome.material.color.set(night?'#34406a':'#ffffff')}
  if(D2.winMat){D2.winMat.emissive.set(night?'#ffcf70':'#000000');D2.winMat.color.set(night?'#ffe0a0':'#9ac8e8')}
  const p=decoPrec(),rain=outdoor&&ENV&&ENV.w==='drache',snow=outdoor&&!!r.snow;p.snow=snow&&!rain;p.L.visible=rain||snow;p.L.material.color.set(p.snow?'#ffffff':'#bcd6ff');p.L.material.opacity=p.snow?.85:.55;D2.night=night}catch(e){console.error('décor nuit/pluie',e)}}}
(function precLoop(){requestAnimationFrame(precLoop);const p=D2.prec;if(!p||!p.L.visible||!ARENA||!ARENA.group.visible)return;const t=performance.now()/1000,dt=Math.min(.05,t-(p.t||t));p.t=t;
 const sn=p.snow,P=p.P;p.pts.forEach((q,i)=>{q[1]-=dt*(sn?1.6:20);if(sn)q[0]+=Math.sin(t+i)*dt*.3;if(q[1]<0){q[1]=12;q[0]=Math.random()*30-15;q[2]=Math.random()*22-14}const x=300+q[0],z=q[2];
  P[i*6]=x;P[i*6+1]=q[1];P[i*6+2]=z;P[i*6+3]=x+(sn?.06:.04);P[i*6+4]=q[1]+(sn?.06:.5);P[i*6+5]=z+(sn?.04:0)});p.L.geometry.attributes.position.needsUpdate=true})();
