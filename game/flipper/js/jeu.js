/* ===== Flipper Lumidex : les règles =====
   Inspiré de la boucle des flippers « à capture » : on allume un mode avec les rampes, on le lance dans le KOT (le trou du centre).
   - CAPTURE : rampe gauche ×3, puis le KOT. Un Lumon sauvage de la région apparaît en silhouette sur le tableau ;
     chaque coup de bumper dévoile une des 6 tuiles. Dévoilé, il descend sur la table : frappe-le 3 fois. 2 minutes.
   - ÉVOLUTION : rampe droite ×3, puis le KOT. Un Lumon déjà attrapé au flipper (qui a une évolution) ; 3 Speculoos d'XP
     apparaissent sur la table : passe dessus, puis vise le KOT. 2 minutes.
   - VOYAGE : boucle gauche ×2, puis le KOT : on part dans la région suivante (d'autres Lumons sauvages, un autre décor).
   - F-R-I-T (couloirs du haut, les flippers déplacent les lettres allumées) : la sphère monte d'un cran, les points sont multipliés.
   - L-U-M (cibles à droite) : multiplicateur du bonus de fin de bille.
   - Laïka (la jauge se remplit avec la boucle et les bumpers) : elle se place dans le couloir de sortie du dernier flipper
     touché et renvoie la bille. WOUF.
   - KOT sans rien d'allumé : la Friterie (machine à sous). Après 3 captures ou évolutions : le BOSS, le Grand Kétosaure (multibille). */
'use strict';
const J={etat:'titre'};
const SPHERES=[{n:'Lumisphère',m:1,c:'#ff3b5c'},{n:'Super Lumi',m:2,c:'#3a8bff'},{n:'Méga Lumi',m:3,c:'#ffb020'},{n:'Master Lumi',m:5,c:'#a24bff'}];
const LETTRES=['F','R','I','T'];
let DATA={v:2,best:0,dex:{},zone:0,parties:0};
const ICON={};
function icone(sp){if(ICON[sp]!==undefined)return ICON[sp];ICON[sp]=null;const u=HOTE.icone(sp);if(u){const im=new Image();im.onload=()=>{ICON[sp]=im};im.src=u}return null}
function nomSp(sp){return ESP[sp]?ESP[sp][0]:sp}
const rnd=Math.random,choix=a=>a[(rnd()*a.length)|0];
/* minuteries en temps de jeu (la pause et les tests accélérés restent justes) */
function plus(s,f){J.tm.push({t:s,f})}

/* ---------- partie ---------- */
function nouvellePartie(){
 Object.assign(J,{etat:'jeu',score:0,billes:3,bille:0,sphere:0,zone:DATA.zone||0,capL:0,evoL:0,voyL:0,lanes:[0,0,0,0],lum:[0,0,0],bmult:1,
  laika:0,laikaCote:'g',sauveT:0,mode:null,modeT:0,capt:null,evo:null,boss:null,succes:0,bossPret:false,oeufDonne:false,tilt:0,tiltL:[],tilte:false,
  gel:0,slot:null,lance:null,adresse:null,st:{bump:0,rampes:0,orbites:0,captures:[],evos:[],relaches:0},fin:null,eclair:0,secousse:0,
  flash:{},parts:[],textes:[],spin:[0,0],spinA:[0,0],laikaAnim:0,kotAnim:0,attente:0,tm:[],dmdQ:[],t:0});
 DATA.parties=(DATA.parties||0)+1;
 construireTable();peindreTable();relierCapteurs();
 dmd('UNE FOIS !',ZONES[J.zone].n.toUpperCase(),2200);
 nouvelleBille();SON.musique(true)}

function nouvelleBille(){J.bille++;J.sphere=0;J.lanes=[0,0,0,0];J.tilt=0;J.tiltL=[];J.tilte=false;J.st.bump0=J.st.bump;
 const b=PB.bille(TB.lanceur.x,TB.lanceur.y);b.tenue={lanceur:true};J.lance={b,charge:0,tient:false};
 J.adresse={lane:(rnd()*4)|0,t:0};if(J.bille>1||J.billes>2)dmd('BILLE '+J.bille,'MAINTIENS À DROITE, LÂCHE !',2400)}

function lancer(p){const L=J.lance;if(!L)return;J.lance=null;const b=L.b;b.tenue=null;p=Math.max(.15,Math.min(1,p));
 PB.chemin(b,cheminLanceur(p),900+700*p,{vmin:520,frein:.1,haut:.35,vSortie:150+120*p,nom:'lanceur'});
 J.sauveT=Math.max(J.sauveT,14);J.adresse.t=5;SON.lance(p)}

/* ---------- points ---------- */
function points(n,x,y,brut){const v=brut?n:n*SPHERES[J.sphere].m;J.score+=v;if(x!=null&&v>=500)J.textes.push({x,y,t:0,s:v.toLocaleString('fr-BE')});return v}
function eclats(x,y,col,n=10,v=160){for(let i=0;i<n;i++){const a=rnd()*6.28,s=v*(.4+rnd()*.8);J.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,d:.45+rnd()*.4,c:col})}}

/* ---------- tableau lumineux (DMD) ---------- */
function dmd(l1,l2,ms=1800,o={}){J.dmdQ=J.dmdQ||[];if(o.vite)J.dmdQ.length=0;J.dmdQ.push({l1,l2:l2||'',t:0,d:ms/1000,o})}

/* ---------- capteurs ---------- */
function relierCapteurs(){
 TB.lanes.forEach((x,i)=>PB.capteur({x1:x-16,y1:TB.lanesY,x2:x+16,y2:TB.lanesY,passe:b=>{if(b.vy<=0)return;couloir(i)}}));
 PB.capteur({x:TB.kot.x,y:TB.kot.y,r:7.5,entre:b=>{if(b.tenue||b.chemin)return;if(Math.hypot(b.vx,b.vy)>1150){b.vx*=.85;return}kot(b)}});
 const m=TB.bouche;
 PB.capteur({x1:m.rg.x1+1,y1:m.rg.y+14,x2:m.rg.x2-1,y2:m.rg.y+14,passe:b=>{if(b.vy<-360&&!b.chemin)rampe('g',b)}});
 PB.capteur({x1:m.rd.x1+1,y1:m.rd.y+14,x2:m.rd.x2-1,y2:m.rd.y+14,passe:b=>{if(b.vy<-360&&!b.chemin)rampe('d',b)}});
 for(const c of['g','d']){const o=m['o'+c];PB.capteur({x1:o.x1,y1:o.y,x2:o.x2,y2:o.y,passe:b=>{if(b.vy<-420&&!b.chemin)boucle(b,c)}})}
 PB.capteur({x:20,y:552,r:10,entre:b=>sortie('g',b)});PB.capteur({x:280,y:552,r:10,entre:b=>sortie('d',b)});
}
function couloir(i){if(J.adresse&&J.adresse.t>0&&J.adresse.lane===i){J.adresse.t=0;points(20000,TB.lanes[i],60);dmd("COUP D'ADRESSE !",'+20 000 · BIEN VISÉ, FIEU',1800,{vite:1});SON.jingle('adresse')}
 if(J.lanes[i]){points(100);return}J.lanes[i]=1;points(500,TB.lanes[i],70);SON.couloir();
 if(J.lanes.every(x=>x)){J.lanes=[0,0,0,0];if(J.sphere<3){J.sphere++;const S=SPHERES[J.sphere];dmd(S.n.toUpperCase()+' !','LES POINTS COMPTENT ×'+S.m,2200,{vite:1});SON.jingle('sphere')}
  else dmd('F-R-I-T COMPLET','+25 000 · DÉJÀ AU MAX',1600);points(5000,150,80);J.eclair=.5}}
function decaleCouloirs(sens){if(J.etat!=='jeu')return;const L=J.lanes;J.lanes=sens<0?L.slice(1).concat(L[0]):[L[3]].concat(L.slice(0,3))}

function rampe(c,b){const g=c==='g';J.st.rampes++;PB.chemin(b,[[b.x,b.y]].concat((g?TB.cheminRG:TB.cheminRD).slice(1)),Math.hypot(b.vx,b.vy)*.9,{vmin:540,frein:.22,haut:1,nom:'rampe'+c});SON.rampe();
 points(2000,g?72:228,300);
 if(J.mode==='capture'||J.mode==='evo'||J.mode==='boss'){J.modeT=Math.min(150,J.modeT+8);if(J.mode==='capture')devoile();else dmd('+8 SECONDES','',900);return}
 if(g){if(J.capL<3){J.capL++;if(J.capL===3){dmd('CAPTURE PRÊTE !','VISE LE KOT AU CENTRE',2400,{vite:1});SON.jingle('pret')}else dmd('CAPTURE '+J.capL+'/3','ENCORE LA RAMPE GAUCHE',1300)}}
 else{if(J.evoL<3){J.evoL++;if(J.evoL===3){if(evolutifs().length){dmd('ÉVOLUTION PRÊTE !','VISE LE KOT AU CENTRE',2400,{vite:1});SON.jingle('pret')}else dmd('ÉVOLUTION PRÊTE','ATTRAPE D\'ABORD UN LUMON',2400)}else dmd('ÉVOLUTION '+J.evoL+'/3','ENCORE LA RAMPE DROITE',1300)}}}
function boucle(b,c){J.st.orbites++;PB.chemin(b,[[b.x,b.y]].concat((c==='g'?TB.cheminOG:TB.cheminOD).slice(1)),Math.hypot(b.vx,b.vy),{vmin:620,frein:.12,haut:.2,vSortie:300,nom:'boucle'+c});SON.boucle();
 J.spin[c==='g'?0:1]=1;points(1500,c==='g'?30:270,300);if(J.mode==='capture')devoile();const av=J.laika;J.laika=Math.min(100,J.laika+34);if(av<100&&J.laika>=100){dmd('LAÏKA EST PRÊTE !','ELLE GARDE LES SORTIES',2000);SON.wouf()}
 if(!J.mode&&J.voyL<2){J.voyL++;if(J.voyL===2){dmd('VOYAGE PRÊT !','VISE LE KOT AU CENTRE',2200,{vite:1});SON.jingle('pret')}else dmd('VOYAGE 1/2','ENCORE LA BOUCLE GAUCHE',1200)}}
function sortie(c,b){if(b.chemin||b.tenue)return;if(J.laika>=100&&J.laikaCote===c&&!J.tilte){J.laika=0;J.laikaAnim=1;b.vx=c==='g'?40:-40;b.vy=-1180;b.y=540;SON.wouf();dmd('WOUF !','LAÏKA TE LA RENVOIE',1500,{vite:1});eclats(b.x,b.y,'#ffd84a',14)}}

/* ---------- le KOT ---------- */
function tient(b,s,fin){b.tenue={x:TB.kot.x,y:TB.kot.y};b.x=TB.kot.x;b.y=TB.kot.y;b.vx=b.vy=0;J.kotAnim=1;plus(s,()=>{if(J.etat==='fin'||!PB.W.billes.includes(b))return;fin&&fin();ejecte(b)})}
function ejecte(b){b.tenue=null;b.x=TB.kot.x;b.y=TB.kot.y+12;b.vx=(rnd()<.5?-1:1)*(110+rnd()*150);b.vy=250+rnd()*80;SON.ejecte()}
function evolutifs(){return Object.keys(DATA.dex).filter(k=>ESP[k]&&ESP[k][2]&&ESP[ESP[k][2]])}
function kot(b){if(!J.mode&&J.capL<3&&J.evoL<3&&J.voyL<2&&!J.bossPret&&J.t-(J.fritT||-99)<15){points(250);return}SON.kot();points(1000,150,262);
 if(J.mode==='evo'&&J.evo&&J.evo.pris>=3)return tient(b,2.6,evolue);
 if(J.mode)return;
 if(J.capL>=3)return tient(b,2,debutCapture);
 if(J.evoL>=3&&evolutifs().length)return tient(b,2,debutEvo);
 if(J.voyL>=2)return tient(b,2.6,voyage);
 if(J.bossPret)return tient(b,2.4,debutBoss);
 friterie(b)}
function friterie(b){J.fritT=J.t;const L=[['PETIT CORNET','+5 000',30],['GRAND CORNET','+25 000',14],['LAÏKA CHARGÉE','WOUF',12],['BILLE SAUVÉE','30 SECONDES',12],['SAUCE SAMOURAÏ','BONUS ×+1',10],
  ['CAPTURE !','UN LUMON SAUVAGE',8],['VOYAGE !','EN ROUTE',6],['BILLE EN PLUS','C\'EST CADEAU',3],['RIEN, SAVOIR !','+1 POINT',5]];
 let tot=L.reduce((s,x)=>s+x[2],0),x=rnd()*tot,k=0;for(;k<L.length;k++){x-=L[k][2];if(x<0)break}k=Math.min(k,L.length-1);
 J.slot={L,k,t:0,d:2.2};SON.slot();
 tient(b,2.9,()=>{const it=L[k];J.slot=null;dmd(it[0],it[1],1800,{vite:1});SON.jingle('slot');
  switch(k){case 0:points(5000,150,262);break;case 1:points(25000,150,262);break;case 2:J.laika=100;SON.wouf();break;case 3:J.sauveT=Math.max(J.sauveT,30);break;
   case 4:J.bmult=Math.min(5,J.bmult+1);break;case 5:debutCapture();break;case 6:voyage();break;case 7:J.billes++;break;case 8:points(1,null,null,true);break}})}

/* ---------- CAPTURE ---------- */
function tirage(){const Z=ZONES[J.zone];if(rnd()<.04)return choix(RARES);const L=Z.sp.filter(k=>ESP[k]);return choix(L)}
function debutCapture(){J.capL=0;const sp=tirage();icone(sp);J.mode='capture';J.modeT=120;J.sauveT=Math.max(J.sauveT,10);J.capt={sp,ordre:[0,1,2,3,4,5].sort(()=>rnd()-.5),rev:0,coups:0,phase:'ombre',t:0};
 dmd('UN LUMON SAUVAGE !','TAPE LES GAUFRELINS',2400,{vite:1});SON.jingle('capture')}
function devoile(){const c=J.capt;if(!c||c.phase!=='ombre')return;c.rev++;SON.tuile();
 if(c.rev>=6){c.phase='la';TB.cibleC.r=16;TB.cibleC.on=true;dmd("C'EST "+nomSp(c.sp).toUpperCase()+' !','FRAPPE-LE 3 FOIS',2200,{vite:1});SON.jingle('devoile')}}
function frappeLumon(b){const c=J.capt;if(!c||c.phase!=='la')return;c.coups++;c.t=0;eclats(TB.cible.x,TB.cible.y,'#ffffff',10);points(3000,TB.cible.x,TB.cible.y-20);SON.frappe();
 if(c.coups>=3){c.phase='attrape';TB.cibleC.on=false;J.gel=2.2;SON.jingle('attrape');
  const q=HOTE.quota();const r=HOTE.capture({sp:c.sp,egg:false,shiny:false,iv:0})||{};DATA.dex[c.sp]=Math.max(DATA.dex[c.sp]||0,1);
  points(50000,TB.cible.x,TB.cible.y);J.st.captures.push(r.name||nomSp(c.sp));if(q&&q.reste<=0)J.st.relaches++;
  dmd('ATTRAPÉ !',(r.name||nomSp(c.sp)).toUpperCase(),2600,{vite:1});
  if(q&&q.reste<=0)dmd('QUOTA DU JOUR ATTEINT','IL RETOURNE DANS LA MACHINE',2200);
  finMode(true)}}
/* ---------- ÉVOLUTION ---------- */
function debutEvo(){J.evoL=0;const L=evolutifs();const sp=choix(L.slice(-4));icone(sp);icone(ESP[sp][2]);
 const pos=TB.xp.slice().sort(()=>rnd()-.5).slice(0,3);J.mode='evo';J.modeT=120;J.sauveT=Math.max(J.sauveT,10);J.evo={sp,vers:ESP[sp][2],xp:pos.map(p=>({x:p[0],y:p[1],pris:false})),pris:0};
 dmd(nomSp(sp).toUpperCase()+' VEUT ÉVOLUER','RAMASSE 3 SPECULOOS',2600,{vite:1});SON.jingle('capture')}
function evolue(){const e=J.evo;if(!e)return;J.gel=2.6;SON.jingle('evolue');DATA.dex[e.vers]=Math.max(DATA.dex[e.vers]||0,2);HOTE.vu(e.vers);points(100000,150,262);J.st.evos.push(nomSp(e.sp)+' → '+nomSp(e.vers));
 dmd('IL ÉVOLUE !',nomSp(e.sp).toUpperCase()+' → '+nomSp(e.vers).toUpperCase(),2800,{vite:1});dmd("MAIS QU'EST-CE QU'IL A MANGÉ ?",'',1600);J.evo.fait=1;finMode(true)}
/* ---------- VOYAGE ---------- */
function voyage(){J.voyL=0;J.zone=(J.zone+1)%ZONES.length;DATA.zone=J.zone;J.gel=2.2;peindreTable();points(25000,150,262);SON.jingle('voyage');
 const Z=ZONES[J.zone];dmd('EN ROUTE : '+Z.n.toUpperCase(),Z.d.toUpperCase(),3000,{vite:1})}
/* ---------- BOSS ---------- */
function debutBoss(){J.bossPret=false;J.succes=0;J.mode='boss';J.modeT=90;J.sauveT=Math.max(J.sauveT,15);J.boss={pv:6,max:6,t:0};icone('rouillosaure');TB.cibleC.r=17;TB.cibleC.on=true;
 dmd('LE GRAND KÉTOSAURE !','IL BLOQUE LA FRITERIE',2600,{vite:1});SON.jingle('boss');
 plus(1.2,()=>{if(J.mode!=='boss')return;const b=PB.bille(TB.kot.x,TB.kot.y);ejecte(b);dmd('MULTIBILLE !','DEUX BILLES, UNE FOIS',1600)})}
function frappeBoss(){const B=J.boss;if(!B||B.pv<=0)return;B.pv--;B.t=0;J.secousse=.25;eclats(TB.cible.x,TB.cible.y,'#ff3b5c',14);points(15000,TB.cible.x,TB.cible.y-24);SON.frappe();
 if(B.pv<=0){TB.cibleC.on=false;J.gel=2.4;points(300000,150,160);SON.jingle('attrape');dmd('K.O. !','IL REPART BOUDER À LA COKERIE',2600,{vite:1});
  if(!J.oeufDonne){J.oeufDonne=true;const r=HOTE.oeuf(2)||{};J.st.captures.push(r.name||'Œuf rare');dmd('UN ŒUF RARE !',(r.name||'').toUpperCase(),2200)}finMode(true)}}
function finMode(ok){const m=J.mode;J.mode=null;J.modeT=0;TB.cibleC.on=false;if(m==='capture'||m==='evo'){if(ok){J.succes++;if(J.succes>=3&&!J.bossPret){J.bossPret=true;dmd('BOSS PRÊT !','VISE LE KOT : LE KÉTOSAURE',2400)}}}
 J.capt=m==='capture'&&ok?J.capt:null;if(m!=='capture')J.capt=null;if(m==='evo'&&!ok)J.evo=null;if(m==='boss'){J.boss=null;TB.cibleC.r=14}}
function tempsEcoule(){const m=J.mode;SON.rate();
 if(m==='capture')dmd("IL S'EST BARRÉ…",'LA PROCHAINE FOIS, FIEU',2200,{vite:1});
 else if(m==='evo')dmd('RATÉ…','IL A MANGÉ TOUS LES SPECULOOS',2200,{vite:1});
 else if(m==='boss')dmd('LE KÉTOSAURE FILE','AVEC TES FRITES',2200,{vite:1});
 J.capt=null;J.evo=null;finMode(false)}

/* ---------- fin de bille / partie ---------- */
function perdue(b){PB.retire(b);if(PB.W.billes.length)return;
 if(J.sauveT>0&&!J.tilte){dmd('BILLE SAUVÉE !','SAVOIR !',1600,{vite:1});SON.sauve();const nb=PB.bille(TB.lanceur.x,TB.lanceur.y);nb.tenue={lanceur:true};J.lance={b:nb,charge:0,tient:false};plus(.7,()=>{if(J.lance&&J.lance.b===nb)lancer(.55)});return}
 J.gel=0;SON.perdue();
 const s=J.st,bonus=J.tilte?0:((s.bump-(s.bump0||0))*20+J.st.rampes*800+J.st.orbites*800)*J.bmult;J.st.rampes=0;J.st.orbites=0;
 J.fin={t:0,bonus,mult:J.bmult};if(bonus)points(bonus,null,null,true);
 dmd(J.tilte?'TILT !':'PERDUE, FIEU !',J.tilte?'PAS DE BONUS':'BONUS '+bonus.toLocaleString('fr-BE')+(J.bmult>1?' (×'+J.bmult+')':''),2400,{vite:1});
 J.bmult=1;J.lum=[0,0,0];
 plus(2.6,()=>{J.fin=null;J.billes--;if(J.billes>0)nouvelleBille();else finPartie()})}
function finPartie(){J.etat='fin';SON.musique(false);SON.jingle('fin');DATA.best=Math.max(DATA.best||0,J.score);const euros=Math.min(40,Math.floor(J.score/20000));
 HOTE.argent(euros);HOTE.sauver(DATA);HOTE.fin({score:J.score});J.euros=euros;UI.fin()}

/* ---------- tilt ---------- */
function secouer(){if(J.etat!=='jeu'||J.tilte)return;const t=J.t;J.tiltL=J.tiltL.filter(x=>t-x<5);J.tiltL.push(t);J.secousse=.18;
 for(const b of PB.W.billes)if(!b.tenue&&!b.chemin){b.vx+=(rnd()-.5)*160;b.vy-=140}
 if(J.tiltL.length===2)dmd('ATTENTION !','PAS TOUCHE À LA MACHINE',1200,{vite:1});
 if(J.tiltL.length>=3){J.tilte=true;TB.fG.up=TB.fD.up=false;dmd('TILT !','JALAL TE REGARDE DE TRAVERS',2200,{vite:1});SON.rate()}}

/* ---------- boucle ---------- */
function maj(dt){
 if(J.etat!=='jeu')return;
 J.t+=dt;
 for(const q of[J.textes,J.parts])for(const p of q){p.t+=dt;if(p.vx!=null){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt}}
 J.textes=J.textes.filter(p=>p.t<1.1);J.parts=J.parts.filter(p=>p.t<p.d);
 J.eclair=Math.max(0,J.eclair-dt);J.secousse=Math.max(0,J.secousse-dt);J.laikaAnim=Math.max(0,J.laikaAnim-dt*1.5);J.kotAnim=Math.max(0,J.kotAnim-dt*1.5);
 for(const k in J.flash)J.flash[k]=Math.max(0,J.flash[k]-dt*4);
 for(let i=0;i<2;i++){J.spinA[i]+=J.spin[i]*40*dt;J.spin[i]=Math.max(0,J.spin[i]-dt*.7)}
 for(const m of J.tm.slice()){m.t-=dt;if(m.t<=0){J.tm.splice(J.tm.indexOf(m),1);try{m.f()}catch(e){console.error(e)}}}
 const Q=J.dmdQ||[];if(Q.length){Q[0].t+=dt;if(Q[0].t>=Q[0].d)Q.shift()}
 if(J.slot)J.slot.t+=dt;
 if(J.lance&&J.lance.tient)J.lance.charge=Math.min(1,J.lance.charge+dt*1.1);
 if(J.adresse&&J.adresse.t>0)J.adresse.t-=dt;
 if(J.capt&&J.capt.phase==='la')J.capt.t+=dt;if(J.boss)J.boss.t+=dt;
 if(J.gel>0){J.gel-=dt;return}
 if(J.sauveT>0&&!J.lance)J.sauveT-=dt;
 if(J.mode&&!J.lance&&!J.fin){J.modeT-=dt;if(J.modeT<=0)tempsEcoule()}
 const ev=PB.avance(dt);
 for(const e of ev){
  if(e.tag==='bump'){J.st.bump++;J.flash['b'+e.obj.i]=1;points(100);J.laika=Math.min(100,J.laika+2);SON.bump(e.obj.i);eclats(e.obj.x,e.obj.y,'#ffd84a',5,120);
   if(J.mode==='capture')devoile()}
  else if(e.tag==='slingG'||e.tag==='slingD'){J.flash[e.tag]=1;points(30);SON.sling();e.b.ping=(e.b.ping||0)+1;if(e.b.ping>=6){e.b.ping=0;e.b.vy=Math.abs(e.b.vy)+260;e.b.vx*=.4}}
  else if(e.tag==='lum'){const i=e.obj.i;J.flash['l'+i]=1;if(!J.lum[i]){J.lum[i]=1;points(750,280,e.obj.y1);SON.cible();if(J.lum.every(x=>x)){J.lum=[0,0,0];J.bmult=Math.min(5,J.bmult+1);points(10000,270,360);dmd('L-U-M !','BONUS ×'+J.bmult,1600,{vite:1});SON.jingle('sphere')}}else{points(100);SON.cible()}}
  else if(e.tag==='lumon'){if(J.mode==='boss')frappeBoss(e.b);else frappeLumon(e.b)}
  else if(e.tag==='flip'&&e.f>500)SON.toc();
  if(e.tag!=='slingG'&&e.tag!=='slingD')e.b.ping=0}
 // Speculoos d'XP
 if(J.mode==='evo'&&J.evo)for(const b of PB.W.billes)for(const p of J.evo.xp)if(!p.pris&&!b.chemin&&Math.hypot(b.x-p.x,b.y-p.y)<15){p.pris=true;J.evo.pris++;points(5000,p.x,p.y);eclats(p.x,p.y,'#e0a050',12);SON.xp();
  dmd('SPECULOOS '+J.evo.pris+'/3',J.evo.pris>=3?'VISE LE KOT : IL VA ÉVOLUER':'MIAM',1400,{vite:1})}
 // billes perdues, coincées
 for(const b of PB.W.billes.slice()){if(b.y>TH+14&&!b.chemin){perdue(b);continue}
  if(!b.tenue&&!b.chemin){const v=Math.hypot(b.vx,b.vy),surFlip=(TB.fG.up||TB.fD.up)&&b.y>480;if(v<14&&!surFlip){b.dormeT+=dt;if(b.dormeT>2.5){b.dormeT=0;b.vy=-320;b.vx=(rnd()-.5)*200}}else b.dormeT=0}}
 if(J.lance&&!PB.W.billes.includes(J.lance.b))J.lance=null}
