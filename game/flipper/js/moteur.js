/* ===== Flipper Lumidex : moteur physique =====
   Table en unités fixes (W × H), gravité vers le bas (la pente de la table), pas de calcul fins (SUB sous-pas par image)
   pour que la bille ne traverse jamais un mur. Murs = segments (capsules de rayon rr), poteaux et bumpers = cercles,
   flippers = capsules qui tournent autour de leur axe (leur vitesse de surface est transmise à la bille).
   Rampes, boucle et couloir de lancement : la bille quitte la physique et suit un chemin (PB.chemin), comme sur une vraie rampe surélevée. */
'use strict';
const PB=(()=>{
 const G=800, SUB=10, VMAX=2300, BR=7;
 const W={segs:[],cercles:[],flips:[],capteurs:[],billes:[]};
 let nid=1;
 function seg(x1,y1,x2,y2,o={}){const s=Object.assign({x1,y1,x2,y2,e:.45,rr:0,kick:0,on:true,tag:null},o);W.segs.push(s);return s}
 function poly(pts,o={}){const L=[];for(let i=0;i+1<pts.length;i++)L.push(seg(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],o));return L}
 function cercle(x,y,r,o={}){const c=Object.assign({x,y,r,e:.5,kick:0,on:true,tag:null},o);W.cercles.push(c);return c}
 /* flipper : axe (px,py), longueur L, angles de repos et levé (radians, y vers le bas), côté g/d */
 function flip(px,py,L,aR,aU,cote){const f={px,py,L,aR,aU,a:aR,w:0,up:false,r0:8.5,r1:5,cote,tag:'flip'};W.flips.push(f);return f}
 function capteur(o){const c=Object.assign({on:true,dedans:new Set()},o);W.capteurs.push(c);return c}
 function bille(x,y,vx=0,vy=0){const b={id:nid++,x,y,vx,vy,r:BR,rot:0,chemin:null,tenue:null,z:0,vit:0,hist:[],dormeT:0};W.billes.push(b);return b}
 function retire(b){const i=W.billes.indexOf(b);if(i>=0)W.billes.splice(i,1)}
 function vide(){W.segs.length=0;W.cercles.length=0;W.flips.length=0;W.capteurs.length=0;W.billes.length=0}

 /* chemin : la bille suit une polyligne (rampe, boucle, lancement) ; vitesse qui baisse doucement, sortie dans le sens du dernier tronçon */
 function chemin(b,pts,v,o={}){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  b.chemin={pts,L,s:0,v:Math.max(o.vmin||420,Math.min(v,o.vmax||1500)),vmin:o.vmin||420,frein:o.frein==null?.35:o.frein,haut:o.haut==null?1:o.haut,fin:o.fin||null,vSortie:o.vSortie||null,nom:o.nom||''};b.vx=b.vy=0}
 function suitChemin(b,dt){const c=b.chemin;c.v=Math.max(c.vmin,c.v-c.v*c.frein*dt);c.s+=c.v*dt;const tot=c.L[c.L.length-1];
  if(c.s>=tot){const n=c.pts.length,a=c.pts[n-2],z=c.pts[n-1],d=Math.hypot(z[0]-a[0],z[1]-a[1])||1,v=c.vSortie||c.v;b.x=z[0];b.y=z[1];b.vx=(z[0]-a[0])/d*v;b.vy=(z[1]-a[1])/d*v;b.chemin=null;b.z=0;c.fin&&c.fin(b);return}
  let i=1;while(i<c.L.length-1&&c.L[i]<c.s)i++;const t=(c.s-c.L[i-1])/((c.L[i]-c.L[i-1])||1),a=c.pts[i-1],z=c.pts[i];
  const nx=a[0]+(z[0]-a[0])*t,ny=a[1]+(z[1]-a[1])*t;b.rot+=Math.hypot(nx-b.x,ny-b.y)/b.r;b.x=nx;b.y=ny;
  b.z=c.haut*Math.sin(Math.min(1,c.s/tot)*Math.PI)}

 function proche(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy||1;let t=((px-x1)*dx+(py-y1)*dy)/l2;t=t<0?0:t>1?1:t;return[x1+dx*t,y1+dy*t,t]}
 const evts=[];   // collisions de l'image : {tag, obj, b, force}
 function choc(b,nx,ny,pen,e,vsx,vsy,obj,kick){b.x+=nx*pen;b.y+=ny*pen;const rx=b.vx-vsx,ry=b.vy-vsy,vn=rx*nx+ry*ny;if(vn>=0)return 0;
  const tx=-ny,ty=nx,vt=rx*tx+ry*ty;let nvn=-vn*e,k=false;if(kick&&-vn>(obj.seuil||60)){nvn=Math.max(nvn,kick*(.82+Math.random()*.3));k=true}
  const fr=obj.tag==='flip'?.996:k?.72:.9993;b.vx=vsx+nx*nvn+tx*vt*fr;b.vy=vsy+ny*nvn+ty*vt*fr;return -vn}
 function pas(dt){
  for(const f of W.flips){const cible=f.up?f.aU:f.aR,vit=f.up?24:16,d=cible-f.a,m=vit*dt;if(Math.abs(d)<=m){f.w=0;f.a=cible}else{f.w=Math.sign(d)*vit;f.a+=Math.sign(d)*m}}
  for(const b of W.billes){if(b.tenue)continue;if(b.chemin){suitChemin(b,dt);continue}
   b.vy+=G*dt;b.vx*=1-.04*dt;b.vy*=1-.04*dt;const v=Math.hypot(b.vx,b.vy);if(v>VMAX){b.vx*=VMAX/v;b.vy*=VMAX/v}
   const ox=b.x,oy=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;
   for(const s of W.segs){if(!s.on)continue;const[qx,qy]=proche(b.x,b.y,s.x1,s.y1,s.x2,s.y2);let dx=b.x-qx,dy=b.y-qy;const d=Math.hypot(dx,dy),lim=b.r+s.rr;if(d>=lim||d<1e-6)continue;
    dx/=d;dy/=d;if(s.un&&dx*s.un[0]+dy*s.un[1]<0)continue;const f=choc(b,dx,dy,lim-d,s.e,0,0,s,s.kick);if(f>0&&s.tag)evts.push({tag:s.tag,obj:s,b,f})}
   for(const c of W.cercles){if(!c.on)continue;let dx=b.x-c.x,dy=b.y-c.y;const d=Math.hypot(dx,dy),lim=b.r+c.r;if(d>=lim||d<1e-6)continue;dx/=d;dy/=d;
    const f=choc(b,dx,dy,lim-d,c.e,0,0,c,c.kick);if(f>0&&c.tag)evts.push({tag:c.tag,obj:c,b,f})}
   for(const f of W.flips){const tx=f.px+Math.cos(f.a)*f.L,ty=f.py+Math.sin(f.a)*f.L;const[qx,qy,t]=proche(b.x,b.y,f.px,f.py,tx,ty);const rr=f.r0+(f.r1-f.r0)*t;
    let dx=b.x-qx,dy=b.y-qy;const d=Math.hypot(dx,dy),lim=b.r+rr;if(d>=lim||d<1e-6)continue;dx/=d;dy/=d;
    const cx=qx+dx*rr,cy=qy+dy*rr,vsx=-f.w*(cy-f.py),vsy=f.w*(cx-f.px);const k=choc(b,dx,dy,lim-d,.28,vsx,vsy,f,0);if(k>0)evts.push({tag:'flip',obj:f,b,f:k})}
   b.rot+=Math.hypot(b.x-ox,b.y-oy)/b.r;
   for(const c of W.capteurs){if(!c.on)continue;let dans;
    if(c.r!=null)dans=Math.hypot(b.x-c.x,b.y-c.y)<c.r;
    else{const sx=c.x2-c.x1,sy=c.y2-c.y1,a=(ox-c.x1)*sy-(oy-c.y1)*sx,z=(b.x-c.x1)*sy-(b.y-c.y1)*sx;if(a*z<0){const[qx,qy,t]=proche(b.x,b.y,c.x1,c.y1,c.x2,c.y2);if(t>0&&t<1)c.passe&&c.passe(b,Math.sign(z))}continue}
    if(dans&&!c.dedans.has(b.id)){c.dedans.add(b.id);c.entre&&c.entre(b)}else if(!dans&&c.dedans.has(b.id)){c.dedans.delete(b.id);c.sort&&c.sort(b)}}}}
 function avance(dt){dt=Math.min(dt,1/30);const h=dt/SUB;for(let i=0;i<SUB;i++)pas(h);const L=evts.splice(0);return L}
 return{W,seg,poly,cercle,flip,capteur,bille,retire,vide,chemin,avance,BR,proche}})();
