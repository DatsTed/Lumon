/* ===== Flipper Lumidex : écrans, commandes, boucle =====
   Écrans (un seul écran chacun, sans défilement) : titre, « Comment jouer » (3 onglets), Lumidex du flipper, pause, fin de partie.
   Commandes : toucher la moitié gauche / droite de l'écran = flipper gauche / droit ; bille au lanceur : maintenir à droite puis lâcher.
   Clavier : ← ou Z / → ou M, Espace ou ↓ pour lancer, ↑ ou T pour secouer, Échap pour la pause. Manette : gâchettes, A, Y, Start. */
'use strict';
const $=id=>document.getElementById(id);
const UI={ecran:null,pause:false,onglet:0};
function montre(id){for(const e of document.querySelectorAll('.ov'))e.classList.toggle('on',e.id===id);UI.ecran=id||null}
function etatVide(){Object.assign(J,{capL:0,evoL:0,voyL:0,lanes:[0,0,0,0],lum:[0,0,0],sphere:0,laika:0,laikaCote:'g',flash:{},parts:[],textes:[],dmdQ:[],tm:[],zone:DATA.zone||0,
 score:0,mode:null,capt:null,evo:null,boss:null,slot:null,lance:null,adresse:null,sauveT:0,secousse:0,eclair:0,laikaAnim:0,kotAnim:0,spin:[0,0],spinA:[0,0],tilte:false,t:0})}

/* ---------- écran titre ---------- */
UI.titre=function(){J.etat='titre';PB.W.billes.length=0;SON.musique(false);const q=HOTE.quota(),n=Object.keys(DATA.dex).length;
 $('tInfo').innerHTML=`Une partie : <b>${HOTE.cout()}</b> · tu as <b>${HOTE.billes()}</b> Lumisphère${HOTE.billes()>1?'s':''}<br>`+
  `Vraies captures encore possibles aujourd'hui : <b>${q.reste}/${q.max}</b><br>Meilleur score : <b>${fmt(DATA.best||0)}</b> · Lumidex : <b>${n}/${Object.keys(ESP).length}</b>`;
 $('bAideT').classList.toggle('neuf',!DATA.aideVue);montre('titre')};
UI.jouer=function(){if(!DATA.aideVue){DATA.aideVue=1;HOTE.sauver(DATA);UI.aide(0,true);return}
 if(!HOTE.payer()){$('tInfo').innerHTML+=`<br><span class="rouge">Il te faut des Lumisphères pour jouer (Boutique Lumi).</span>`;return}
 montre(null);UI.pause=false;nouvellePartie()};
/* ---------- comment jouer ---------- */
const AIDE=[
 {t:'La table',img:true,L:[['#ff3b5c','RAMPE GAUCHE ×3','puis le KOT : CAPTURE'],['#2fd36a','RAMPE DROITE ×3','puis le KOT : ÉVOLUTION'],['#3aa0ff','BOUCLES ×2','puis le KOT : VOYAGE'],['#ffd84a','LE KOT (au centre)','lance ce qui clignote, sinon la Friterie'],['#ffb020','F-R-I-T et L-U-M','sphère plus forte, bonus ×2, ×3…']]},
 {t:'Les modes',L:[['#ff3b5c','CAPTURE','Un Lumon sauvage en silhouette : chaque coup de Gaufrelin dévoile une tuile. Dévoilé, il descend : frappe-le 3 fois. Il rejoint ton équipe (3 par jour).'],
  ['#2fd36a','ÉVOLUTION','Un Lumon déjà attrapé au flipper : ramasse 3 Speculoos sur la table, puis vise le KOT.'],['#3aa0ff','VOYAGE','Change de région : d\'autres Lumons sauvages, un autre décor.'],
  ['#ffd84a','FRITERIE','Le KOT sans rien d\'allumé : machine à sous. Cornets de points, Laïka, bille sauvée… ou « rien, savoir ! »'],['#b45aff','LE BOSS','3 captures ou évolutions : le Grand Kétosaure, en multibille. Un œuf rare à la clé.'],['#9ab4ff','Bon à savoir','3 vraies captures par jour de jeu. Après, le Lumon retourne dans la machine (tu gardes les points et le Lumidex). Les évolutions remplissent le Lumidex du flipper.']]},
 {t:'Commandes',L:[['#fff','Flippers','Touche la moitié gauche ou droite de l\'écran (clavier : ← → ou Z M).'],['#fff','Lancer','Maintiens à droite puis lâche : plus tu tiens, plus ça va loin. Vise la lettre qui clignote (+20 000).'],
  ['#fff','Secouer','Bouton ⤒ en haut à droite (↑). Trois fois de suite : TILT !'],['#ffd84a','Laïka','Remplis sa jauge (boucles, bumpers) : elle renvoie la bille qui tombe du côté du dernier flipper touché.'],['#3cff9e','Bille sauvée','Au début de chaque bille, quelques secondes de sécurité.']]}];
UI.aide=function(o=0,avantPartie=false){UI.onglet=o;UI.avant=avantPartie;const A=AIDE[o];
 $('aOng').innerHTML=AIDE.map((a,i)=>`<button class="${i===o?'on':''}" data-o="${i}">${a.t}</button>`).join('');
 $('aCorps').innerHTML=(A.img?'<canvas id="aImg"></canvas>':'')+'<div class="liste">'+A.L.map(([c,t,d])=>`<div class="li"><b style="color:${c}">${t}</b><span>${d}</span></div>`).join('')+'</div>';
 $('aCorps').className=A.img?'avecImg':'';$('aOk').textContent=avantPartie?'▶ JOUER !':'Compris';montre('aide');if(A.img)requestAnimationFrame(aideImage)};
function aideImage(){const c=$('aImg');if(!c||!V.fond)return;const r=c.getBoundingClientRect(),dpr=V.dpr,k=Math.min(r.width/TW,r.height/TH);c.width=r.width*dpr;c.height=r.height*dpr;const g=c.getContext('2d');
 const w=TW*k*dpr,h=TH*k*dpr,x=(c.width-w)/2;g.drawImage(V.fond,x,0,w,h);g.setTransform(k*dpr,0,0,k*dpr,x,0);lumieres(g);bumpers(g);flippers(g);g.setTransform(1,0,0,1,0,0);g.drawImage(V.haut,x,0,w,h);g.setTransform(k*dpr,0,0,k*dpr,x,0);
 const fl=(x1,y1,x2,y2,col,t)=>{g.strokeStyle=col;g.fillStyle=col;g.lineWidth=3.5;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();const a=Math.atan2(y2-y1,x2-x1);g.beginPath();g.moveTo(x2,y2);g.lineTo(x2-Math.cos(a-.5)*12,y2-Math.sin(a-.5)*12);g.lineTo(x2-Math.cos(a+.5)*12,y2-Math.sin(a+.5)*12);g.fill();
  texte(g,t,x1,y1+12,13,col,{bord:4,bc:'#000',poids:900})};
 fl(196,500,78,326,'#ff3b5c','1');fl(104,500,222,326,'#2fd36a','2');fl(190,520,34,346,'#3aa0ff','3');fl(110,520,266,346,'#3aa0ff','3');fl(150,470,150,288,'#ffd84a','4')}
/* ---------- Lumidex du flipper ---------- */
UI.dex=function(){const K=Object.keys(ESP);$('dTitre').textContent=`Lumidex du flipper · ${Object.keys(DATA.dex).length}/${K.length}`;
 $('dGrille').innerHTML=K.map(k=>{const v=DATA.dex[k],u=v?HOTE.icone(k):null;return`<button data-sp="${k}" class="${v?'vu':''}">${u?`<img src="${u}" alt="">`:`<i>${v?ESP[k][0].charAt(0):'?'}</i>`}</button>`}).join('');
 $('dNom').textContent='Touche un Lumon pour voir son nom.';montre('dex')};
/* ---------- pause / fin ---------- */
UI.enPause=function(){if(J.etat!=='jeu'||UI.ecran)return;UI.pause=true;TB.fG.up=TB.fD.up=false;montre('pause')};
UI.reprend=function(){UI.pause=false;montre(null)};
UI.fin=function(){const s=J.st,L=s.captures.map(n=>`<li>🎯 ${n}</li>`).concat(s.evos.map(n=>`<li>✨ ${n}</li>`));
 $('fScore').textContent=fmt(J.score);$('fBest').textContent=J.score>=DATA.best&&J.score>0?'NOUVEAU RECORD !':'Record : '+fmt(DATA.best);
 $('fListe').innerHTML=L.length?L.slice(0,6).join('')+(L.length>6?`<li>… et ${L.length-6} de plus</li>`:''):'<li class="gris">Pas de capture cette fois. Allume la rampe gauche trois fois !</li>';
 $('fEuros').textContent=J.euros?`Jalal te rachète tes tickets : ${J.euros} €`:'Pas assez de tickets pour Jalal.';$('fRejouer').textContent='Rejouer · '+HOTE.cout();montre('fin')};

/* ---------- commandes ---------- */
const doigts=new Map();
function flip(c,on){if(J.etat!=='jeu'||UI.pause||J.tilte)on=false;const f=c==='g'?TB.fG:TB.fD;if(!f)return;if(on&&!f.up){J.laikaCote=c;decaleCouloirs(c==='g'?-1:1)}f.up=on}
function presse(c){if(c==='d'&&J.lance&&J.etat==='jeu'&&!UI.pause)J.lance.tient=true;flip(c,true)}
function lache(c){if(c==='d'&&J.lance&&J.lance.tient){lancer(J.lance.charge)}flip(c,false)}
CV.addEventListener('pointerdown',e=>{e.preventDefault();SON.init();if(UI.ecran||J.etat!=='jeu')return;const c=e.clientX<V.W/2?'g':'d';doigts.set(e.pointerId,c);presse(c)});
for(const ev of['pointerup','pointercancel','pointerleave'])CV.addEventListener(ev,e=>{const c=doigts.get(e.pointerId);if(!c)return;doigts.delete(e.pointerId);if(![...doigts.values()].includes(c))lache(c)});
const TOUCHES={ArrowLeft:'g',KeyZ:'g',ShiftLeft:'g',ArrowRight:'d',KeyM:'d',ShiftRight:'d',Slash:'d'};
addEventListener('keydown',e=>{if(e.repeat)return;const c=TOUCHES[e.code];
 if(e.code==='Escape'||e.code==='KeyP'){if(UI.ecran==='pause')UI.reprend();else UI.enPause();return}
 if(J.etat!=='jeu'||UI.pause)return;if(c){e.preventDefault();presse(c)}
 else if(e.code==='Space'||e.code==='ArrowDown'||e.code==='Enter'){e.preventDefault();if(J.lance)J.lance.tient=true}
 else if(e.code==='ArrowUp'||e.code==='KeyT'){e.preventDefault();secouer()}});
addEventListener('keyup',e=>{const c=TOUCHES[e.code];if(c)lache(c);else if((e.code==='Space'||e.code==='ArrowDown'||e.code==='Enter')&&J.lance&&J.lance.tient)lancer(J.lance.charge)});
const PAD={g:false,d:false,a:false,y:false,st:false};
function manette(){const P=navigator.getGamepads?navigator.getGamepads():[];const p=[...P].find(x=>x&&x.connected);if(!p)return;const b=i=>!!(p.buttons[i]&&p.buttons[i].pressed);
 const g=b(4)||b(6),d=b(5)||b(7),a=b(0),y=b(3),st=b(9);
 if(g!==PAD.g)g?presse('g'):lache('g');if(d!==PAD.d)d?presse('d'):lache('d');
 if(a&&!PAD.a){if(UI.ecran==='titre')UI.jouer();else if(J.lance)J.lance.tient=true}if(!a&&PAD.a&&J.lance&&J.lance.tient)lancer(J.lance.charge);
 if(y&&!PAD.y)secouer();if(st&&!PAD.st){UI.ecran==='pause'?UI.reprend():UI.enPause()}Object.assign(PAD,{g,d,a,y,st})}
function placeBoutons(){const k=V.s,set=(id,x,y)=>{const e=$(id);e.style.left=(V.ox+x*k)+'px';e.style.top=(V.oy+y*k)+'px';e.style.width=e.style.height=Math.max(36,30*k)+'px'};set('bPause',4,4);set('bSecoue',TW-4-Math.max(36,30*k)/k,4)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SON.init();const id=b.id;
 if(b.dataset.o!=null)return UI.aide(+b.dataset.o,UI.avant);
 if(b.dataset.sp){const v=DATA.dex[b.dataset.sp];$('dNom').textContent=v?ESP[b.dataset.sp][0]+' · '+ESP[b.dataset.sp][1]+(v===2?' (vu en évoluant)':''):'Pas encore attrapé au flipper.';return}
 ({bJouer:UI.jouer,bAideT:()=>UI.aide(0),bDex:UI.dex,bQuit:()=>{SON.musique(false);HOTE.sauver(DATA);HOTE.quitter()},
  aOk:()=>{if(UI.avant){UI.avant=false;UI.jouer()}else if(J.etat==='jeu')montre('pause');else UI.titre()},dRet:UI.titre,
  bPause:UI.enPause,bSecoue:secouer,pRep:UI.reprend,pAide:()=>UI.aide(0),pAband:()=>{UI.pause=false;montre(null);J.billes=1;PB.W.billes.length=0;J.lance=null;finPartie()},
  fRejouer:UI.jouer,fQuit:()=>{HOTE.quitter()}}[id]||(()=>{}))()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)UI.enPause()});
addEventListener('resize',()=>{redim();if(UI.ecran==='aide')aideImage()});

/* ---------- boucle ---------- */
let dernier=0;
function tourne(t){const dt=Math.min(.05,(t-(dernier||t))/1000);dernier=t;manette();
 if(J.etat==='jeu'&&!UI.pause)maj(dt);
 else if(J.etat==='titre'||J.etat==='fin'){const k=Math.floor(V.t*2.5);J.capL=k%4;J.evoL=(k+2)%4;J.voyL=k%3;J.lanes=[0,1,2,3].map(i=>k%4===i?1:0);J.sphere=Math.floor(V.t)%4;J.laika=(V.t*30)%110}
 dessine(dt);requestAnimationFrame(tourne)}
function demarre(){DATA=Object.assign({v:2,best:0,dex:{},zone:0,parties:0},HOTE.charger()||{});etatVide();construireTable();redim();
 for(const k of['laikamobile','rouillosaure'].concat(ZONES[J.zone].sp))icone(k);UI.titre();requestAnimationFrame(tourne);HOTE.pret(window)}
