/* ===== Flipper Lumidex : la table =====
   Unités de table : TW × TH, symétrique autour de x = 150 (le couloir de lancement, à droite, x 293-313, est un chemin hors table).
   TB range tout ce que les règles et le dessin doivent connaître (positions, objets du moteur).
   De bas en haut :
   - flippers, couloirs de retour (inlanes) et de sortie (outlanes, où Laïka peut renvoyer la bille), slingshots ;
   - l'écran de la table (images : Lumon à attraper, machine à sous, région) ;
   - BOUCLE gauche et droite (VOYAGE, Laïka), RAMPE gauche (CAPTURE), RAMPE droite (ÉVOLUTION), et le KOT au centre ;
   - les trois bumpers Gaufrelins (et la place du Lumon sauvage), tout en haut les couloirs F-R-I-T ;
   - à droite, les cibles L-U-M. */
'use strict';
const TW=324,TH=612;
const TB={};
function arcPts(cx,cy,r,a0,a1,n){const L=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;L.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return L}
const miroir=L=>L.map(([x,y])=>[300-x,y]);
function construireTable(){
 PB.vide();
 const ARC={cx:150,cy:170,r:140};
 Object.assign(TB,{ARC,
  flipG:{x:83,y:531},flipD:{x:217,y:531},LF:56,
  bumpers:[{x:108,y:150},{x:192,y:150},{x:150,y:196}],BR:16,
  lanes:[90,130,170,210],lanesY:76,postsX:[70,110,150,190,230],
  kot:{x:150,y:262},
  ecran:{x:98,y:328,w:104,h:70},
  cible:{x:150,y:229},
  lum:[{x:287,y1:332,y2:350},{x:287,y1:356,y2:374},{x:287,y1:380,y2:398}],
  slingG:[[54,408],[54,458],[80,481]],guideG:[[31,436],[31,486],[80,526],[83,531]],
  bouche:{rg:{x1:48,x2:96,y:290},rd:{x1:204,x2:252,y:290},og:{x1:11,x2:45,y:318},od:{x1:255,x2:289,y:318}},
  lanceur:{x:303,y:566},
  xp:[[150,100],[36,250],[264,250],[72,352],[228,352],[150,300],[43,470],[257,470],[150,440],[110,232],[190,232],[150,160]]});
 TB.slingD=miroir(TB.slingG);TB.guideD=miroir(TB.guideG);
 // murs : gauche, arc du haut, droite
 PB.seg(10,ARC.cy,10,TH+30,{});
 PB.poly(arcPts(ARC.cx,ARC.cy,ARC.r,Math.PI,2*Math.PI,32),{e:.4});
 PB.seg(290,ARC.cy,290,TH+30,{});
 // couloirs du bas
 for(const G of[TB.guideG,TB.guideD]){PB.poly(G,{rr:2.5,e:.35});PB.cercle(G[0][0],G[0][1],3.5,{e:.4})}
 for(const[S,tag]of[[TB.slingG,'slingG'],[TB.slingD,'slingD']]){const[A,B,C]=S;PB.seg(A[0],A[1],B[0],B[1],{rr:2.5,e:.4});PB.seg(B[0],B[1],C[0],C[1],{rr:2.5,e:.4});
  PB.seg(A[0],A[1],C[0],C[1],{rr:3,kick:420,e:.6,tag,seuil:110})}
 // couloirs F-R-I-T
 for(const x of TB.postsX)PB.seg(x,58,x,92,{rr:3,e:.5});
 // bouches des rampes : deux poteaux et une lèvre (une bille trop lente rebondit et redescend)
 for(const k of['rg','rd']){const m=TB.bouche[k];PB.seg(m.x1,m.y+2,m.x1,m.y+30,{rr:3,e:.45});PB.seg(m.x2,m.y+2,m.x2,m.y+30,{rr:3,e:.45});PB.seg(m.x1,m.y,m.x2,m.y,{rr:2,e:.25})}
 // bumpers Gaufrelins
 TB.bump=TB.bumpers.map((p,i)=>PB.cercle(p.x,p.y,TB.BR,{kick:540,e:.6,tag:'bump',i}));
 // cibles L-U-M (mur droit)
 TB.lumS=TB.lum.map((c,i)=>PB.seg(c.x,c.y1,c.x,c.y2,{rr:2.5,e:.3,tag:'lum',i,seuil:40}));
 // Lumon sauvage / boss : cible ronde, active seulement pendant la capture ou le boss
 TB.cibleC=PB.cercle(TB.cible.x,TB.cible.y,14,{kick:360,e:.6,tag:'lumon',on:false,seuil:30});
 // flippers
 TB.fG=PB.flip(TB.flipG.x,TB.flipG.y,TB.LF,.52,-.44,'g');
 TB.fD=PB.flip(TB.flipD.x,TB.flipD.y,TB.LF,Math.PI-.52,Math.PI+.44,'d');
 // chemins (rampes, boucles) : la rampe gauche redescend dans le couloir de retour gauche, la boucle gauche fait le tour et revient à droite
 TB.cheminRG=[[72,304],[71,250],[68,190],[62,140],[52,110],[40,114],[35,150],[37,230],[40,330],[42,400],[42.5,444]];
 TB.cheminRD=miroir(TB.cheminRG);
 TB.cheminOG=[[33,318],[24,260],[22,200]].concat(arcPts(150,170,128,Math.PI,2*Math.PI,26),[[278,250],[277,330],[272,392],[262,424],[257.5,446]]);
 TB.cheminOD=miroir(TB.cheminOG);
}
/* chemin du lanceur : couloir puis arc vers la gauche ; p (0-1) = puissance, décide au-dessus de quel couloir F-R-I-T la bille retombe */
function cheminLanceur(p){const a1=-1.10-.95*p;return[[TB.lanceur.x,TB.lanceur.y],[303,200],[299,160],[288,136],[273,125]].concat(arcPts(150,170,131,-.35,a1,18))}
