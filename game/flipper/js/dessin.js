/* ===== Flipper Lumidex : dessin =====
   Canvas 2D. La table entière tient à l'écran (pas de défilement) : en haut, le tableau à points (DMD) qui parle au joueur,
   dessous la table. Couche fixe (V.fond, repeinte à chaque région ou redimensionnement), couche « en l'air » (V.haut : rampes,
   fils des boucles et du lanceur), puis à chaque image : lumières, écran de la table, bumpers, Lumon, flippers, billes, effets. */
'use strict';
const CV=document.getElementById('cv'),X=CV.getContext('2d');
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};
const V={W:1,H:1,dpr:1,s:1,ox:0,oy:0,by:0,hb:0,fond:null,haut:null,grille:null,t:0};
const DW=192,DH=32,DMD=document.createElement('canvas');DMD.width=DW;DMD.height=DH;const DX=DMD.getContext('2d',{willReadFrequently:true});
const DOUT=document.createElement('canvas');DOUT.width=DW;DOUT.height=DH;const DOX=DOUT.getContext('2d');
const ZST={r1:{a:'#4aa654',b:'#1b4f25',acc:'#ffd84a'},ch:{a:'#55495e',b:'#17141c',acc:'#ff7a3a'},r4:{a:'#2f84b8',b:'#0e2f4c',acc:'#7fe3ff'},r5:{a:'#5a1f78',b:'#12071f',acc:'#ff2bd6'},
 gh:{a:'#5a4030',b:'#0f0a06',acc:'#ffb020'},hf:{a:'#74896f',b:'#26322a',acc:'#e8f6ff'},r6:{a:'#5a86ae',b:'#1d3045',acc:'#ffcf6a'},mn:{a:'#3f93c8',b:'#d9c48e',acc:'#ff3b5c'}};
const zst=()=>ZST[ZONES[J.zone||0].k]||ZST.r1;
const fmt=n=>Math.round(n).toLocaleString('fr-BE');

function redim(){const dpr=Math.min(2,window.devicePixelRatio||1),W=innerWidth,H=innerHeight;CV.width=Math.round(W*dpr);CV.height=Math.round(H*dpr);
 const s=Math.min(W/TW,H/(TH+56)),m=Math.max(0,(H-(TH+56)*s)/2);Object.assign(V,{W,H,dpr,s,hb:56*s,ox:(W-TW*s)/2,by:m,oy:m+56*s});
 // grille du DMD (les trous noirs entre les points)
 const gw=Math.round(TW*s*dpr),gh=Math.round(V.hb*dpr),c=document.createElement('canvas');c.width=gw;c.height=gh;const g=c.getContext('2d'),px=gw/DW,py=gh/DH;
 g.fillStyle='rgba(8,4,2,.82)';for(let i=0;i<=DW;i++)g.fillRect(i*px-px*.18,0,px*.36,gh);for(let j=0;j<=DH;j++)g.fillRect(0,j*py-py*.18,gw,py*.36);V.grille=c;
 if(TB.ARC)peindreTable();if(typeof placeBoutons==='function')placeBoutons()}

/* ---------- outils ---------- */
function ligne(g,P){g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1])}
function decale(P,d){return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[p[0]-dy/l*d,p[1]+dx/l*d]})}
function terrain(g){g.beginPath();g.moveTo(10,TH+30);g.lineTo(10,170);g.arc(150,170,140,Math.PI,2*Math.PI);g.lineTo(290,TH+30);g.closePath()}
function chrome(g,P,w){g.lineCap=g.lineJoin='round';ligne(g,P);g.strokeStyle='#1a1c24';g.lineWidth=w+2.5;g.stroke();g.strokeStyle='#aeb7c6';g.lineWidth=w;g.stroke();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=Math.max(.8,w*.28);g.stroke()}
const GL={};
function lueur(col){if(GL[col])return GL[col];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,col);r.addColorStop(.35,col+'aa');r.addColorStop(1,col+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return GL[col]=c}
function brille(g,x,y,r,col,a=1){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.drawImage(lueur(col),x-r,y-r,r*2,r*2);g.restore()}
function texte(g,t,x,y,taille,col,o={}){g.font=(o.poids||800)+' '+taille+'px system-ui,"Segoe UI",sans-serif';g.textAlign=o.al||'center';g.textBaseline='middle';
 if(o.bord){g.lineWidth=o.bord;g.strokeStyle=o.bc||'rgba(0,0,0,.7)';g.lineJoin='round';g.strokeText(t,x,y)}g.fillStyle=col;g.fillText(t,x,y)}
function chevron(g,x,y,col,lit,dir=-1){g.beginPath();g.moveTo(x-7,y-dir*3);g.lineTo(x,y+dir*4);g.lineTo(x+7,y-dir*3);g.lineTo(x+7,y-dir*.5);g.lineTo(x,y+dir*6.5);g.lineTo(x-7,y-dir*.5);g.closePath();
 g.fillStyle=lit?col:'rgba(0,0,0,.45)';g.fill();g.lineWidth=.8;g.strokeStyle=lit?'#fff':col+'99';g.stroke();if(lit)brille(g,x,y,13,col,.55)}
/* images des Lumons (fournies par le jeu) et leurs silhouettes */
const OMB={};
function ombre(sp){if(OMB[sp])return OMB[sp];const im=icone(sp);if(!im)return null;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.drawImage(im,0,0,96,96);
 g.globalCompositeOperation='source-in';g.fillStyle='#101438';g.fillRect(0,0,96,96);return OMB[sp]=c}
function portrait(g,sp,x,y,r,mode){const im=mode==='ombre'?ombre(sp):icone(sp);
 if(im){g.drawImage(im,x-r,y-r,r*2,r*2);return}
 const t=ESP[sp]?ESP[sp][1]:'Normal';g.beginPath();g.arc(x,y,r*.8,0,7);g.fillStyle=mode==='ombre'?'#101438':(TCOL[t]||'#aaa');g.fill();
 if(mode!=='ombre')texte(g,nomSp(sp).charAt(0),x,y+r*.05,r,'#fff',{bord:2})}

/* ---------- couche fixe ---------- */
function motif(g,k){g.save();g.globalAlpha=.12;g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=1;
 if(k==='r1'){for(let y=14;y<TH;y+=26)for(let x=12;x<290;x+=26){g.strokeRect(x,y,20,20);g.beginPath();g.moveTo(x+10,y);g.lineTo(x+10,y+20);g.moveTo(x,y+10);g.lineTo(x+20,y+10);g.stroke()}}
 else if(k==='ch'){for(let i=0;i<9;i++){const x=(i*61)%300,y=110+(i*97)%440,w=60+(i*17)%50;g.beginPath();g.moveTo(x-w/2,y+w*.42);g.lineTo(x,y);g.lineTo(x+w/2,y+w*.42);g.closePath();g.fill()}
  g.globalAlpha=.25;for(let i=0;i<60;i++){g.fillRect((i*47)%290+10,(i*89)%TH,2,2)}}
 else if(k==='r4'||k==='mn'){g.lineWidth=2;for(let y=30;y<(k==='mn'?330:TH);y+=20){g.beginPath();for(let x=0;x<=300;x+=8)g.lineTo(x,y+Math.sin((x+y)*.09)*3.5);g.stroke()}}
 else if(k==='r5'){g.globalAlpha=.2;g.strokeStyle='#ff2bd6';for(let x=10;x<300;x+=18){g.beginPath();g.moveTo(x,0);g.lineTo(x,TH);g.stroke()}g.strokeStyle='#00e5ff';for(let y=0;y<TH;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(300,y);g.stroke()}}
 else if(k==='gh'){for(let i=0;i<24;i++){const x=12+i*12,h=18+(i*37)%46,y=(i%3)*180+30;g.beginPath();g.moveTo(x-6,y);g.lineTo(x,y+h);g.lineTo(x+6,y);g.fill()}}
 else if(k==='hf'){for(let i=0;i<16;i++){g.beginPath();g.arc((i*71)%300,(i*131)%TH,26+(i*13)%30,0,7);g.fill()}g.lineWidth=3;g.globalAlpha=.16;for(let y=430;y<560;y+=9){g.beginPath();g.moveTo(108,y);g.lineTo(192,y);g.stroke()}}
 else if(k==='r6'){g.globalAlpha=.16;g.font='bold 20px serif';for(let i=0;i<18;i++)g.fillText(i%2?'♪':'♫',(i*67)%270+14,(i*113)%540+40)}
 g.restore()}
function dessinFond(g){const Z=zst(),k=ZONES[J.zone||0].k;
 // le meuble
 const m=g.createLinearGradient(0,0,TW,0);m.addColorStop(0,'#141020');m.addColorStop(.5,'#1d1730');m.addColorStop(1,'#141020');g.fillStyle=m;g.fillRect(0,0,TW,TH);
 // la table
 g.save();terrain(g);g.clip();const f=g.createLinearGradient(0,0,0,TH);f.addColorStop(0,Z.a);f.addColorStop(1,Z.b);g.fillStyle=f;g.fillRect(0,0,300,TH);
 if(k==='mn'){const s=g.createLinearGradient(0,0,0,TH);s.addColorStop(0,'#2f7fb5');s.addColorStop(.52,'#5fb0d8');s.addColorStop(.56,'#e9d6a0');s.addColorStop(1,'#cdb57a');g.fillStyle=s;g.fillRect(0,0,300,TH)}
 motif(g,k);
 // médaillon derrière les bumpers, couloirs des tirs
 g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.arc(150,166,70,0,7);g.fill();g.strokeStyle=Z.acc+'88';g.lineWidth=2.5;g.stroke();
 g.fillStyle='rgba(0,0,0,.18)';for(const x of[72,228]){g.beginPath();g.moveTo(x-22,410);g.lineTo(x-22,322);g.lineTo(x+22,322);g.lineTo(x+22,410);g.fill()}
 for(const x of[28,272]){g.beginPath();g.moveTo(x-15,420);g.lineTo(x-15,322);g.lineTo(x+15,322);g.lineTo(x+15,420);g.fill()}
 // ombre intérieure des murs
 terrain(g);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=14;g.stroke();
 // tablier (en bas)
 const a=g.createLinearGradient(0,572,0,TH);a.addColorStop(0,'#2a2c38');a.addColorStop(1,'#11121a');g.fillStyle=a;g.fillRect(0,572,300,TH-572);
 g.fillStyle=Z.acc;g.fillRect(10,572,280,1.5);texte(g,ZONES[J.zone||0].n.toUpperCase(),150,590,10,Z.acc,{bord:2});texte(g,'FLIPPER LUMIDEX · SMILE AND EAT',150,604,5.5,'#9aa3b8',{poids:700});
 g.restore();
 // couloir du lanceur
 g.fillStyle='#0c0c14';g.fillRect(293,120,20,TH-120);chrome(g,[[292,TH],[292,175]],2.4);chrome(g,[[314,TH],[314,150]],2.4);
 // murs
 g.lineCap='round';terrain(g);g.strokeStyle='#1a1c24';g.lineWidth=7;g.stroke();g.strokeStyle='#b8c2d2';g.lineWidth=4;g.stroke();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.2;g.stroke();
 // guides, poteaux, slingshots
 for(const G of[TB.guideG,TB.guideD])chrome(g,G,4);
 for(const G of[TB.guideG,TB.guideD]){g.beginPath();g.arc(G[0][0],G[0][1],4,0,7);g.fillStyle='#d9dee8';g.fill()}
 for(const S of[TB.slingG,TB.slingD]){const[A,B,C]=S;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.lineTo(C[0],C[1]);g.closePath();
  const sg=g.createLinearGradient(A[0],A[1],C[0],C[1]);sg.addColorStop(0,Z.acc);sg.addColorStop(1,'#ffffff');g.fillStyle=sg;g.globalAlpha=.85;g.fill();g.globalAlpha=1;
  g.lineWidth=2;g.strokeStyle='#1a1c24';g.stroke();texte(g,'★',(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3,9,'#1a1c24')}
 for(const x of TB.postsX)chrome(g,[[x,58],[x,92]],4.5);
 for(const kk of['rg','rd']){const b=TB.bouche[kk];const rg=g.createLinearGradient(0,b.y,0,b.y+30);rg.addColorStop(0,'rgba(0,0,0,.75)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(b.x1,b.y,b.x2-b.x1,30);
  chrome(g,[[b.x1,b.y+2],[b.x1,b.y+30]],4.5);chrome(g,[[b.x2,b.y+2],[b.x2,b.y+30]],4.5);chrome(g,[[b.x1,b.y],[b.x2,b.y]],2.5)}
 // étiquettes des tirs
 texte(g,'CAPTURE',72,385,7.6,'#ff6b7f',{bord:2});texte(g,'RAMPE',72,316,6,'#fff',{bord:1.8});texte(g,'RAMPE',228,316,6,'#fff',{bord:1.8});
 texte(g,'ÉVOLUTION',228,385,6.5,'#62f08a',{bord:2});texte(g,'VOYAGE',28,373,5.8,'#6fc3ff',{bord:2});texte(g,'VOYAGE',272,373,5.8,'#6fc3ff',{bord:2});
 texte(g,'BOUCLE',28,330,5.4,'#fff',{bord:1.8});texte(g,'BOUCLE',272,330,5.4,'#fff',{bord:1.8});
 texte(g,'LAÏKA',20,470,5.4,'#ffd84a',{bord:1.8});texte(g,'LAÏKA',280,470,5.4,'#ffd84a',{bord:1.8});
 // le KOT
 g.fillStyle='#14121c';g.beginPath();g.moveTo(136,246);g.lineTo(150,236);g.lineTo(164,246);g.closePath();g.fill();texte(g,'KOT',150,243.5,5,'#fff');
 // écran
 const e=TB.ecran;g.fillStyle='#05060c';g.beginPath();g.roundRect(e.x-3,e.y-3,e.w+6,e.h+6,5);g.fill();g.strokeStyle='#b8c2d2';g.lineWidth=2;g.stroke();
 // sphères (×1 ×2 ×3 ×5) et bille sauvée
 SPHERES.forEach((S,i)=>texte(g,'×'+S.m,126+i*16,421,4.4,'#e8ecf4',{bord:1.4}));
 texte(g,'BILLE SAUVÉE',150,511,5.4,'#fff',{bord:1.6})}
function dessinHaut(g){
 // fils (boucles, descentes, lanceur) puis rampes en plastique (la montée)
 const fil=P=>{for(const d of[-4,4]){const Q=decale(P,d);g.lineCap=g.lineJoin='round';ligne(g,Q);g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=2.4;g.save();g.translate(2,3);g.stroke();g.restore();g.strokeStyle='#d4dbe6';g.lineWidth=1.5;g.stroke()}};
 const jambe=[[22,170],[22,250],[23,330],[28,392],[38,424],[42.5,446]],entree=[[33,318],[26,282],[22.5,250]];
 fil(arcPts(150,170,128,Math.PI,2*Math.PI,30));fil(jambe);fil(miroir(jambe));fil(entree);fil(miroir(entree));
 fil([[303,262],[303,200],[299,160],[288,136],[273,125]].concat(arcPts(150,170,131,-.35,-1.1,8)));
 for(const[P,col]of[[TB.cheminRG.slice(0,8),'#ff3b5c'],[TB.cheminRD.slice(0,8),'#2fd36a']]){g.lineCap='butt';g.lineJoin='round';
  ligne(g,P);g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=20;g.save();g.translate(3,4);g.stroke();g.restore();
  g.strokeStyle=col+'70';g.lineWidth=18;g.stroke();for(const d of[-9,9]){ligne(g,decale(P,d));g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.5;g.stroke()}
  for(let i=1;i<5;i++){const a=P[i],b=P[i+1],an=Math.atan2(b[1]-a[1],b[0]-a[0]);g.save();g.translate((a[0]+b[0])/2,(a[1]+b[1])/2);g.rotate(an+Math.PI/2);
   g.beginPath();g.moveTo(-5,3);g.lineTo(0,-2);g.lineTo(5,3);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.4;g.stroke();g.restore()}}}
function couche(f){const c=document.createElement('canvas');c.width=Math.ceil(TW*V.s*V.dpr);c.height=Math.ceil(TH*V.s*V.dpr);const g=c.getContext('2d');g.setTransform(V.s*V.dpr,0,0,V.s*V.dpr,0,0);f(g);return c}
function peindreTable(){if(!V.s||!TB.ARC)return;V.fond=couche(dessinFond);V.haut=couche(dessinHaut)}

/* ---------- à chaque image ---------- */
const clign=(f=4)=>(V.t*f)%1<.5;
function lumieres(g){const Z=zst();
 for(let i=0;i<3;i++){chevron(g,72,365-i*13,'#ff3b5c',J.capL>i&&(J.capL<3||clign()));chevron(g,228,365-i*13,'#2fd36a',J.evoL>i&&(J.evoL<3||clign()))}
 for(const x of[28,272])for(let i=0;i<2;i++)chevron(g,x,356-i*13,'#3aa0ff',J.voyL>i&&(J.voyL<2||clign()));
 // F-R-I-T
 TB.lanes.forEach((x,i)=>{const lit=J.lanes&&J.lanes[i],ad=J.adresse&&J.adresse.t>0&&J.adresse.lane===i;g.beginPath();g.arc(x,75,8,0,7);g.fillStyle=lit?Z.acc:'rgba(0,0,0,.5)';g.fill();
  g.lineWidth=ad&&clign(6)?2.2:.9;g.strokeStyle=ad?'#fff':Z.acc;g.stroke();texte(g,LETTRES[i],x,75.5,8,lit?'#1a1020':Z.acc);if(lit)brille(g,x,75,16,Z.acc,.5)});
 // L-U-M
 TB.lum.forEach((c,i)=>{const lit=J.lum&&J.lum[i],f=J.flash['l'+i]||0;g.fillStyle=lit?'#ffb020':'#5a4a2a';g.fillRect(c.x-2,c.y1,5,c.y2-c.y1);if(f)brille(g,c.x,(c.y1+c.y2)/2,14,'#ffffff',f);
  texte(g,'LUM'[i],c.x-8,(c.y1+c.y2)/2,7,lit?'#ffb020':'rgba(255,255,255,.45)',{bord:1.6});if(lit)brille(g,c.x,(c.y1+c.y2)/2,12,'#ffb020',.4)});
 // sphères
 SPHERES.forEach((S,i)=>{g.beginPath();g.arc(126+i*16,413,5,0,7);g.fillStyle=J.sphere>=i?S.c:'rgba(0,0,0,.5)';g.fill();g.lineWidth=.8;g.strokeStyle=S.c;g.stroke();if(J.sphere===i)brille(g,126+i*16,413,11,S.c,.6)});
 // bille sauvée
 {const on=J.sauveT>0&&(J.sauveT>4||clign(5));g.beginPath();g.moveTo(150,490);g.lineTo(160,494);g.lineTo(158,503);g.lineTo(150,507);g.lineTo(142,503);g.lineTo(140,494);g.closePath();g.fillStyle=on?'#3cff9e':'rgba(0,0,0,.5)';g.fill();g.strokeStyle='#3cff9e';g.lineWidth=.8;g.stroke();if(on)brille(g,150,498,16,'#3cff9e',.5)}
 // le KOT : couleur = ce qu'il va lancer
 const k=TB.kot,r=kotEtat();g.beginPath();g.arc(k.x,k.y,12,0,7);const hg=g.createRadialGradient(k.x,k.y,2,k.x,k.y,12);hg.addColorStop(0,'#000');hg.addColorStop(1,'#2a2a36');g.fillStyle=hg;g.fill();
 for(let i=0;i<10;i++){const a=i/10*6.283+V.t*(r.pret?3:1),on=r.pret?(i+((V.t*10)|0))%3===0:i%2===0;g.beginPath();g.arc(k.x+Math.cos(a)*15,k.y+Math.sin(a)*15,1.6,0,7);g.fillStyle=on?r.c:'rgba(255,255,255,.15)';g.fill()}
 if(r.pret)brille(g,k.x,k.y,26,r.c,.35+.25*Math.sin(V.t*8));if(J.kotAnim)brille(g,k.x,k.y,30,'#ffffff',J.kotAnim);
 texte(g,r.t,k.x,k.y+22,r.pret?6.2:5,r.c,{bord:2})}
function kotEtat(){if(J.etat!=='jeu')return{t:'FRITERIE',c:'#ffd84a',pret:false};
 if(J.mode==='evo'&&J.evo&&J.evo.pris>=3)return{t:'ÉVOLUTION !',c:'#2fd36a',pret:true};
 if(J.mode)return{t:'',c:'#888',pret:false};
 if(J.capL>=3)return{t:'CAPTURE !',c:'#ff3b5c',pret:true};
 if(J.evoL>=3&&evolutifs().length)return{t:'ÉVOLUTION !',c:'#2fd36a',pret:true};
 if(J.voyL>=2)return{t:'VOYAGE !',c:'#3aa0ff',pret:true};
 if(J.bossPret)return{t:'LE BOSS !',c:'#b45aff',pret:true};
 return{t:'FRITERIE',c:J.t-(J.fritT||-99)<15?'#7a6a3a':'#ffd84a',pret:false}}
function bumpers(g){TB.bumpers.forEach((p,i)=>{const f=J.flash['b'+i]||0,r=TB.BR*(1+.12*f);
 g.beginPath();g.arc(p.x+1.5,p.y+2.5,r+2,0,7);g.fillStyle='rgba(0,0,0,.35)';g.fill();
 g.beginPath();g.arc(p.x,p.y,r+2,0,7);g.fillStyle='#7a4a14';g.fill();
 g.save();g.beginPath();g.arc(p.x,p.y,r,0,7);g.clip();const bg=g.createRadialGradient(p.x-5,p.y-6,2,p.x,p.y,r);bg.addColorStop(0,'#ffe39a');bg.addColorStop(1,'#d8962e');g.fillStyle=bg;g.fillRect(p.x-r,p.y-r,r*2,r*2);
 g.strokeStyle='rgba(140,80,20,.75)';g.lineWidth=1.6;for(let d=-r;d<=r;d+=6.5){g.beginPath();g.moveTo(p.x+d,p.y-r);g.lineTo(p.x+d,p.y+r);g.moveTo(p.x-r,p.y+d);g.lineTo(p.x+r,p.y+d);g.stroke()}g.restore();
 // la tête du Gaufrelin
 const bl=f>.3;g.fillStyle='#2a1406';for(const dx of[-5,5]){g.beginPath();if(bl)g.fillRect(p.x+dx-2.5,p.y-3,5,1.4);else{g.ellipse(p.x+dx,p.y-3,2.1,2.8,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(p.x+dx+.7,p.y-4,.8,0,7);g.fill();g.fillStyle='#2a1406'}}
 g.beginPath();g.arc(p.x,p.y+2,bl?4:3,.15,Math.PI-.15);g.lineWidth=1.3;g.strokeStyle='#2a1406';g.stroke();
 g.beginPath();g.arc(p.x,p.y,r+1,0,7);g.lineWidth=2;g.strokeStyle='#ffe8b0';g.stroke();
 if(f){g.fillStyle='rgba(255,255,255,'+(f*.45)+')';g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill();brille(g,p.x,p.y,34,'#ffd84a',f)}})}
function cibleLumon(g){const c=J.capt,B=J.boss,ci=TB.cible;
 if(c&&c.phase==='la'){const y=ci.y+Math.sin(c.t*4)*2;brille(g,ci.x,y,30,'#ffffff',.35+.15*Math.sin(V.t*6));g.beginPath();g.arc(ci.x,y,16,0,7);g.fillStyle='rgba(255,255,255,.9)';g.fill();
  g.lineWidth=2;g.strokeStyle=TCOL[ESP[c.sp]?ESP[c.sp][1]:'Normal']||'#fff';g.stroke();portrait(g,c.sp,ci.x,y,16);
  for(let i=0;i<3;i++){g.beginPath();g.arc(ci.x+21,y-8+i*8,2.6,0,7);g.fillStyle=i<c.coups?'#ff3b5c':'rgba(0,0,0,.55)';g.fill();g.strokeStyle='#fff';g.lineWidth=.7;g.stroke()}}
 if(B&&B.pv>0){const y=ci.y+Math.sin(B.t*3)*2.5,sh=B.t<.25?(Math.random()-.5)*4:0;brille(g,ci.x,y,40,'#b45aff',.5);g.beginPath();g.arc(ci.x+sh,y,18,0,7);g.fillStyle='#2a1640';g.fill();
  g.lineWidth=2.5;g.strokeStyle='#b45aff';g.stroke();portrait(g,'rouillosaure',ci.x+sh,y,18);
  g.fillStyle='#ffd84a';g.beginPath();g.moveTo(ci.x-8,y-17);g.lineTo(ci.x-8,y-24);g.lineTo(ci.x-4,y-20);g.lineTo(ci.x,y-26);g.lineTo(ci.x+4,y-20);g.lineTo(ci.x+8,y-24);g.lineTo(ci.x+8,y-17);g.fill();
  g.fillStyle='rgba(0,0,0,.6)';g.fillRect(ci.x+22,y-14,4,28);g.fillStyle='#ff3b5c';g.fillRect(ci.x+22,y+14-28*B.pv/B.max,4,28*B.pv/B.max)}}
function speculoos(g){if(J.mode!=='evo'||!J.evo)return;for(const p of J.evo.xp){if(p.pris)continue;const y=p.y+Math.sin(V.t*3+p.x)*1.5;brille(g,p.x,y,16,'#ffb060',.45);
 g.save();g.translate(p.x,y);g.rotate(Math.sin(V.t*2+p.y)*.2);g.fillStyle='#b86a2a';g.beginPath();g.roundRect(-7,-5,14,10,2);g.fill();g.strokeStyle='#7a3e10';g.lineWidth=1;g.stroke();
 g.strokeStyle='rgba(255,220,170,.7)';g.lineWidth=.8;g.beginPath();g.moveTo(-3,-3);g.lineTo(3,3);g.moveTo(3,-3);g.lineTo(-3,3);g.stroke();g.restore()}}
function laika(g){const pret=J.laika>=100,x=J.laikaCote==='g'?20:280,y=520+(J.laikaAnim?-8*J.laikaAnim:0);
 if(pret||J.laikaAnim){brille(g,x,y,22,'#ffd84a',.45+.2*Math.sin(V.t*5));g.beginPath();g.arc(x,y,8.5,0,7);g.fillStyle='#fff7d8';g.fill();g.lineWidth=1.4;g.strokeStyle='#ffb020';g.stroke();portrait(g,'laikamobile',x,y,9)}
 // jauge dans le tablier
 g.fillStyle='rgba(0,0,0,.6)';g.fillRect(18,595,46,5);g.fillStyle=pret?'#ffd84a':'#b08a2a';g.fillRect(18,595,46*Math.min(1,J.laika/100),5);texte(g,'LAÏKA',41,589,5,'#ffd84a',{poids:800})}
function flippers(g){for(const f of[TB.fG,TB.fD]){const tx=f.px+Math.cos(f.a)*f.L,ty=f.py+Math.sin(f.a)*f.L,a=f.a,n=a+Math.PI/2;
 const P=(x,y,r,s)=>[x+Math.cos(n)*r*s,y+Math.sin(n)*r*s];
 g.save();g.translate(1.5,3);g.beginPath();g.moveTo(...P(f.px,f.py,f.r0,1));g.lineTo(...P(tx,ty,f.r1,1));g.arc(tx,ty,f.r1,n,n+Math.PI);g.lineTo(...P(f.px,f.py,f.r0,-1));g.arc(f.px,f.py,f.r0,n+Math.PI,n+2*Math.PI);g.fillStyle='rgba(0,0,0,.4)';g.fill();g.restore();
 g.beginPath();g.moveTo(...P(f.px,f.py,f.r0,1));g.lineTo(...P(tx,ty,f.r1,1));g.arc(tx,ty,f.r1,n,n+Math.PI);g.lineTo(...P(f.px,f.py,f.r0,-1));g.arc(f.px,f.py,f.r0,n+Math.PI,n+2*Math.PI);
 const fg=g.createLinearGradient(f.px,f.py-8,f.px,f.py+8);fg.addColorStop(0,'#ffffff');fg.addColorStop(1,'#cfd6e2');g.fillStyle=fg;g.fill();g.lineWidth=2.2;g.strokeStyle=J.tilte?'#555':'#ff3b5c';g.stroke();
 g.beginPath();g.arc(f.px,f.py,3,0,7);g.fillStyle='#ffd84a';g.fill()}}
function etoile(g,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}g.closePath()}
function bille(g,b,haut){const k=1+(haut?.28*b.z:0),r=b.r*k,col=SPHERES[J.sphere||0].c;
 g.beginPath();g.ellipse(b.x+2+(haut?b.z*6:0),b.y+3+(haut?b.z*8:0),r,r*.9,0,0,7);g.fillStyle='rgba(0,0,0,.35)';g.fill();
 const gr=g.createRadialGradient(b.x-r*.35,b.y-r*.4,r*.08,b.x,b.y,r);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,col);gr.addColorStop(1,'#140c26');
 g.beginPath();g.arc(b.x,b.y,r,0,7);g.fillStyle=gr;g.fill();g.lineWidth=.6;g.strokeStyle='rgba(255,255,255,.5)';g.stroke();
 g.save();g.translate(b.x,b.y);g.rotate(b.rot*.35);etoile(g,r*.5);g.fillStyle='rgba(255,255,255,.8)';g.fill();g.restore();
 g.beginPath();g.ellipse(b.x-r*.38,b.y-r*.42,r*.28,r*.18,-.6,0,7);g.fillStyle='rgba(255,255,255,.85)';g.fill();if(J.sphere===3)brille(g,b.x,b.y,r*2.6,'#a24bff',.35)}
function ecran(g){const e=TB.ecran,cx=e.x+e.w/2,cy=e.y+e.h/2;g.save();g.beginPath();g.rect(e.x,e.y,e.w,e.h);g.clip();g.fillStyle='#0b0d1c';g.fillRect(e.x,e.y,e.w,e.h);
 const Z=zst(),c=J.capt,ev=J.evo,B=J.boss,S=J.slot;
 if(S){const p=Math.min(1,S.t/S.d),n=S.L.length,tot=3*n+S.k,pos=(1-Math.pow(1-p,3))*tot,i=Math.floor(pos)%n,fr=pos%1;
  texte(g,'FRITERIE',cx,e.y+9,7,'#ffd84a',{poids:900});g.fillStyle='#1c1020';g.fillRect(e.x+8,e.y+17,e.w-16,40);
  for(let d=-1;d<=1;d++){const it=S.L[(i+d+n)%n],y=cy+5+(d-fr)*15;texte(g,it[0],cx,y,d===0?8:6,d===0?'#fff':'rgba(255,255,255,.35)',{poids:900})}
  g.strokeStyle='#ffd84a';g.lineWidth=1;g.strokeRect(e.x+8,cy-2,e.w-16,15)}
 else if(B){portrait(g,'rouillosaure',e.x+24,cy,21);texte(g,'LE GRAND',e.x+74,e.y+14,5.5,'#b45aff');texte(g,'KÉTOSAURE',e.x+74,e.y+24,7,'#fff',{poids:900});
  for(let i=0;i<B.max;i++){g.fillStyle=i<B.pv?'#ff3b5c':'#332';g.fillRect(e.x+48+i*9,e.y+34,7,7)}texte(g,'FRAPPE-LE !',e.x+74,e.y+52,6,'#ffd84a')}
 else if(c){const r=25,x0=e.x+4,y0=cy-r,tx=e.x+(2*r+4+e.w)/2;
  if(c.phase==='ombre'){portrait(g,c.sp,x0+r,cy,r,'ombre');const tw=2*r/3,th=r;for(let k=0;k<c.rev;k++){const q=c.ordre[k],tx=x0+(q%3)*tw,ty=y0+((q/3)|0)*th;g.save();g.beginPath();g.rect(tx,ty,tw,th);g.clip();portrait(g,c.sp,x0+r,cy,r);g.restore()}
   g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=.6;for(let k=1;k<3;k++){g.beginPath();g.moveTo(x0+k*tw,y0);g.lineTo(x0+k*tw,y0+2*r);g.stroke()}g.beginPath();g.moveTo(x0,cy);g.lineTo(x0+2*r,cy);g.stroke();
   texte(g,'QUI EST-CE ?',tx,e.y+14,5.2,'#ff6b7f',{poids:900});texte(g,c.rev+' / 6',tx,e.y+30,11,'#fff',{poids:900});texte(g,'TAPE LES',tx,e.y+44,5.5,'#ffd84a');texte(g,'GAUFRELINS',tx,e.y+51,5.5,'#ffd84a')}
  else{portrait(g,c.sp,x0+r,cy,r);texte(g,nomSp(c.sp).toUpperCase(),tx,e.y+14,nomSp(c.sp).length>9?4.6:5.6,'#fff',{poids:900});
   if(c.phase==='la'){texte(g,'FRAPPE-LE',tx,e.y+28,6,'#ff6b7f');for(let i=0;i<3;i++){g.beginPath();g.arc(tx-10+i*10,e.y+40,3.5,0,7);g.fillStyle=i<c.coups?'#ff3b5c':'#333';g.fill()}}
   else{texte(g,'ATTRAPÉ !',tx,e.y+34,7.5,'#ffd84a',{poids:900});brille(g,x0+r,cy,40,'#ffd84a',.4)}}}
 else if(ev){portrait(g,ev.sp,e.x+22,cy-4,18);texte(g,'➜',cx,cy-4,11,'#62f08a');portrait(g,ev.vers,e.x+e.w-22,cy-4,18,ev.fait?'':'ombre');
  for(let i=0;i<3;i++){g.fillStyle=i<ev.pris?'#d08a40':'#2a2030';g.beginPath();g.roundRect(cx-22+i*16,e.y+e.h-17,12,8,2);g.fill()}
  if(ev.fait)texte(g,'IL ÉVOLUE !',cx,e.y+9,7,'#62f08a',{poids:900})}
 else{const L=ZONES[J.zone||0].sp,i=Math.floor(V.t/1.6)%L.length;texte(g,ZONES[J.zone||0].n.toUpperCase(),cx,e.y+10,ZONES[J.zone||0].n.length>11?6:7.5,Z.acc,{poids:900});
  for(let d=0;d<3;d++){const sp=L[(i+d)%L.length];portrait(g,sp,e.x+18+d*34,cy+6,13,DATA.dex[sp]?'':'ombre')}
  const n=Object.keys(DATA.dex).length;texte(g,'LUMIDEX '+n+'/'+Object.keys(ESP).length,cx,e.y+e.h-6,5,'rgba(255,255,255,.6)')}
 if(J.mode&&!S){const mx=J.mode==='boss'?90:120,p=Math.max(0,J.modeT/mx);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(e.x,e.y+e.h-3,e.w,3);g.fillStyle=J.modeT<20&&clign(4)?'#ff3b5c':'#ffd84a';g.fillRect(e.x,e.y+e.h-3,e.w*p,3)}
 g.fillStyle='rgba(0,0,0,.18)';for(let y=e.y;y<e.y+e.h;y+=2)g.fillRect(e.x,y,e.w,.7);g.restore()}
function lanceur(g){const L=J.lance,c=L?L.charge:0,y0=TB.lanceur.y+8+c*14;g.fillStyle='#8a90a0';for(let y=y0;y<y0+18;y+=3)g.fillRect(297,y,12,1.6);g.fillStyle='#ff3b5c';g.fillRect(296,y0+18,14,8);
 if(L){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(316,450,5,110);g.fillStyle=c>.85?'#ff3b5c':'#ffd84a';g.fillRect(316,560-110*c,5,110*c)}}
function effets(g){for(const p of J.parts){g.globalAlpha=Math.max(0,1-p.t/p.d);g.fillStyle=p.c;g.fillRect(p.x-1.2,p.y-1.2,2.4,2.4)}g.globalAlpha=1;
 for(const t of J.textes)texte(g,t.s,t.x,t.y-t.t*22,7,'#fff',{bord:2.2,bc:'rgba(0,0,0,.8)'});g.globalAlpha=1}
/* ---------- tableau à points (DMD) ---------- */
function dmdTexte(t,y,taille,o={}){const F=q=>(o.poids||700)+' '+q+'px system-ui,Arial,sans-serif';DX.font=F(taille);let w=DX.measureText(t).width,tt=taille;while(w>DW-4&&tt>7){tt--;DX.font=F(tt);w=DX.measureText(t).width}
 DX.textAlign=o.al||'center';DX.textBaseline='middle';DX.fillStyle=o.c||'#fff';DX.fillText(t,o.x!=null?o.x:DW/2,y)}
function astuce(){if(J.lance)return J.bille===1&&J.billes>=3?"MAINTIENS À DROITE, LÂCHE ! VISE LA LETTRE QUI CLIGNOTE":'MAINTIENS À DROITE, PUIS LÂCHE';
 if(J.mode==='capture'&&J.capt)return J.capt.phase==='ombre'?'TAPE LES GAUFRELINS : '+J.capt.rev+'/6':J.capt.phase==='la'?'FRAPPE LE LUMON ! '+J.capt.coups+'/3':'';
 if(J.mode==='evo'&&J.evo)return J.evo.pris>=3?'VISE LE KOT : IL VA ÉVOLUER':'RAMASSE LES SPECULOOS : '+J.evo.pris+'/3';
 if(J.mode==='boss'&&J.boss)return'FRAPPE LE KÉTOSAURE ! PV '+J.boss.pv;
 const k=kotEtat();if(k.pret)return k.t.replace(' !','')+' PRÊTE : VISE LE KOT';
 const L=['RAMPE GAUCHE ×3 = CAPTURE ('+J.capL+'/3)','RAMPE DROITE ×3 = ÉVOLUTION ('+J.evoL+'/3)','BOUCLES ×2 = VOYAGE ('+J.voyL+'/2)','F-R-I-T = '+SPHERES[Math.min(3,J.sphere+1)].n.toUpperCase(),
  J.laika>=100?'LAÏKA GARDE LA SORTIE':'LAÏKA '+Math.round(J.laika)+' % (BOUCLES, BUMPERS)','LE KOT SANS RIEN D\'ALLUMÉ : LA FRITERIE'];return L[Math.floor(V.t/3.2)%L.length]}
function bandeau(){DX.fillStyle='#000';DX.fillRect(0,0,DW,DH);const Q=J.dmdQ&&J.dmdQ[0];
 if(Q){const inv=Q.t<.25&&Q.o.vite;if(inv){DX.fillStyle='#fff';DX.fillRect(0,0,DW,DH)}const c=inv?'#000':'#fff';dmdTexte(Q.l1,Q.l2?10:16,13,{poids:900,c});if(Q.l2)dmdTexte(Q.l2,25,9,{c})}
 else if(J.etat==='jeu'){dmdTexte(fmt(J.score),11,14,{poids:900});dmdTexte(astuce(),26,8,{poids:700});DX.font='700 7px system-ui,Arial,sans-serif';DX.textAlign='left';DX.fillStyle='#fff';DX.fillText('B'+J.bille,2,5);DX.textAlign='right';DX.fillText('×'+SPHERES[J.sphere].m,DW-2,5)}
 else if(J.etat==='fin'){dmdTexte('PARTIE TERMINÉE',10,12,{poids:900});dmdTexte(fmt(J.score)+' POINTS',25,10)}
 else{const L=['FLIPPER LUMIDEX','MEILLEUR SCORE '+fmt(DATA.best||0),'LUMIDEX '+Object.keys(DATA.dex).length+'/'+Object.keys(ESP).length];dmdTexte(L[Math.floor(V.t/2.5)%3],10,13,{poids:900});dmdTexte('UNE FOIS !',25,9)}
 // seuil : chaque point est allumé, à moitié ou éteint
 const im=DX.getImageData(0,0,DW,DH),d=im.data;for(let i=0;i<d.length;i+=4){const v=d[i];if(v>150){d[i]=255;d[i+1]=150;d[i+2]=40}else if(v>70){d[i]=170;d[i+1]=88;d[i+2]=20}else{d[i]=40;d[i+1]=16;d[i+2]=6}d[i+3]=255}
 DOX.putImageData(im,0,0);const g=X;g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;const x=Math.round(V.ox*V.dpr),y=Math.round(V.by*V.dpr),w=Math.round(TW*V.s*V.dpr),h=Math.round(V.hb*V.dpr);
 g.drawImage(DOUT,x,y,w,h);g.imageSmoothingEnabled=true;if(V.grille)g.drawImage(V.grille,x,y);g.strokeStyle='#3a3048';g.lineWidth=2*V.dpr;g.strokeRect(x,y,w,h)}
/* ---------- l'image ---------- */
function dessine(dt){V.t+=dt;const g=X,s=V.s,d=V.dpr;g.setTransform(1,0,0,1,0,0);g.fillStyle='#07060d';g.fillRect(0,0,CV.width,CV.height);
 let sx=0,sy=0;if(J.secousse>0){const k=J.secousse/.25*4;sx=(Math.random()-.5)*k;sy=(Math.random()-.5)*k}
 const ox=(V.ox+sx*s)*d,oy=(V.oy+sy*s)*d,T=()=>g.setTransform(s*d,0,0,s*d,ox,oy);
 if(V.fond)g.drawImage(V.fond,Math.round(ox),Math.round(oy));T();
 if(!J.flash)J.flash={};
 lumieres(g);ecran(g);bumpers(g);cibleLumon(g);speculoos(g);laika(g);flippers(g);
 const B=PB.W.billes;for(const b of B)if(!b.chemin||b.chemin.haut===0)bille(g,b,false);
 g.setTransform(1,0,0,1,0,0);if(V.haut)g.drawImage(V.haut,Math.round(ox),Math.round(oy));T();
 for(const b of B)if(b.chemin&&b.chemin.haut>0)bille(g,b,true);
 lanceur(g);effets(g);
 if(J.eclair>0){g.fillStyle='rgba(255,255,255,'+(J.eclair*.5)+')';g.fillRect(0,0,TW,TH)}
 if(J.tilte){texte(g,'TILT',150,300,40,'rgba(255,59,92,.85)',{poids:900,bord:4})}
 bandeau()}
