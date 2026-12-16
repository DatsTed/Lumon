/* ---- v4.6 : le Grand Concours de la Scène, au Théâtre Tchantchès (Outremeuse) ----
   Demande de Ted : un concours théâtral avec les Lumons et la bande (Nour, Fifi, Amin, Younes) + un nouveau, Adnan,
   une pièce montée avec des chorégraphies, et un mini-jeu de danse en QTE, dynamique, techno. Le théâtre a une vraie porte.
   Quête thQ : 1 la troupe est réunie → 2 répétition faite → 3 concours gagné (pièce en trois tableaux). Ensuite : soirées libres (record). */
Object.assign(ACH,{scene:['Bête de scène',"Gagner le Grand Concours de la Scène au Théâtre Tchantchès"]});
Object.assign(ITEMS,{masque:{n:"Masque d'or",d:"Trophée du Grand Concours de la Scène, remis par Adnan au Théâtre Tchantchès. Il brille même dans le noir des coulisses.",price:0,quest:1}});
ICON.masque=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5 7q11-5 22 0v8q0 10-11 14Q5 25 5 15z" fill="#f6c80f" stroke="#1d1626" stroke-width="2"/><path d="M9 13q2-2 5 0q-2 3-5 0zM18 13q3-2 5 0q-3 3-5 0z" fill="#1d1626"/><path d="M11 20q5 4 10 0" fill="none" stroke="#1d1626" stroke-width="2" stroke-linecap="round"/><path d="M8 9q8-3 16 0" fill="none" stroke="#fff6c0" stroke-width="1.5"/></svg>`;
CH.adnan={skin:'#b07850',hair:'#1a1214',hs:'mid',beard:1,shirt:'#6a1a3a',pants:'#1a1a22',boots:'#f4f4f4',hat:'beret',hatC:'#1a1a1a'};
CH.fifi={skin:'#c99068',hair:'#2a1a12',hs:'spiky',shirt:'#f6c80f',pants:'#2a3a6a',boots:'#d8232a'};
const TH_N='Adnan, metteur en scène',TH_RIV=[["Nour et Fifi","« Le rock du Kétosaure »",70],["Amin et Younes","« Ballet techno des lasers »",76]];
function thStar(){const f=F();return S.party[f.thStar|0]&&S.party[f.thStar|0].hp>0?S.party[f.thStar|0]:alive()[0]||S.party[0]}
function buildTheatre(){const m=THEA;if(!m||m.adnan)return;const X=m.ox,Z=m.oz,g=m.group;
 m.adnan=npc(m,'adnan',6,3,'down',thAdnan);
 m.troupe=[['nour',4,3,"Nour","Adnan, je le connais depuis l'école. Il faisait jouer « Roméo et Juliette » à des Lumons en carton. Ça a toujours été un génie. Un peu fou, mais un génie."],
  ['fifi',8,3,"Fifi","J'ai fait les affiches ! « GRAND CONCOURS DE LA SÈNE ». …Quoi, « scène » ça prend un C ? Depuis quand ?"],
  ['amine',3,4,"Amin","Moi je fais le son et les lumières. 128 BPM, des lasers, une boule à facettes. Le Théâtre Tchantchès n'a jamais vu ça. Jules non plus, il est un peu inquiet."],
  ['younes',9,4,"Younes","Les décors, c'est moi. J'ai repeint le castelet en fluo. Jules a dit « oh non ». Je crois que ça veut dire « magnifique » en liégeois."]]
  .map(([k,x,z,N,t])=>{const c=npc(m,k,x,z,'down',async()=>say(N,F().thQ>=3?"Quelle soirée ! On remet ça quand tu veux. Fifi a déjà refait les affiches. Avec une faute.":t));c.thN=N;return c});
 // lumières de concert (invisibles hors spectacle) : cônes qui balayent et boule à facettes
 m.spots=[];for(const[x,c]of[[3,'#ff4fd8'],[6,'#4fc3ff'],[9,'#7cff6b']]){const p=new THREE.Group();p.position.set(X+x,3.2,Z+3.6);g.add(p);
  add(p,new THREE.ConeGeometry(.55,3.1,14,1,true),c,0,-1.55,0,{op:.2,emi:c,ol:false,cast:false});p.visible=false;m.spots.push(p)}
 m.boule=tp(g,SPH,'#d8e0ff',X+6,3.3,Z+4.2,.28,.28,.28,{emi:'#8090c0'});m.boule.visible=false;
 m.anim.push(t=>{const f=F(),on=(f.tchQ||0)>=5;qShowNpc(m.adnan,on);m.troupe.forEach(c=>qShowNpc(c,!!(on&&((f.thQ||0)>=1&&(f.thQ||0)<3||m.dz))));
  if(m.dz){m.spots.forEach((p,i)=>{p.visible=true;p.rotation.z=Math.sin(t*1.7+i*2)*.5;p.rotation.x=Math.cos(t*1.3+i)*.35});m.boule.visible=true;m.boule.rotation.y=t*2;
   const s=m.star;if(s){const d=(performance.now()-m.dz.t)/1000,l=m.dz.l,b=(performance.now()-m.dz.bt)/1000;
    s.g.position.y=.1+Math.max(0,.18-b*.9)+(l===0?Math.max(0,Math.sin(Math.min(1,d*2.2)*PI))*.7:0);
    s.g.rotation.y=PI*0+(l===1?Math.min(1,d*2)*PI*2:0)+Math.sin(t*4)*.15;s.g.rotation.z=l===3?Math.sin(d*18)*.25*Math.max(0,1-d*1.5):0;
    s.g.scale.setScalar(s.sc*(l===2?1+.25*Math.max(0,1-d*2.5):1)*(l===-1?1+.35*Math.max(0,1-d*1.5):1))}}
  else{m.spots.forEach(p=>p.visible=false);m.boule.visible=false}});
 // la vraie porte du théâtre, côté rue (avant : la porte vitrée bleue des boutiques)
 {const o=OUTRE,og=o.group,dx=o.ox+16,fz=o.oz+2+1.425+.06;box(og,1.12,1.5,.06,dx,.85,fz,'#6b3a1e',{ol:.02});box(og,.03,1.42,.07,dx,.85,fz+.01,'#3a1e0e',{ol:false,cast:false});
  for(const s of[-1,1]){box(og,.42,.5,.07,dx+s*.25,1.18,fz+.01,'#7e4826',{ol:.01,cast:false});box(og,.42,.6,.07,dx+s*.25,.5,fz+.01,'#7e4826',{ol:.01,cast:false});tp(og,SPH,'#f6c80f',dx+s*.08,.85,fz+.05,.04,.04,.04,{ol:false})}
  box(og,1.3,.12,.1,dx,1.66,fz,'#3a1e0e',{ol:.02});for(let k=0;k<7;k++)tp(og,SPH,'#fff0a0',dx-.6+k*.2,1.76,fz+.04,.045,.045,.045,{emi:'#ffd84a',ol:false})}}
async function thAdnan(){const f=F(),q=f.thQ||0;
 if(q===0){await qCine(async()=>{const m=THEA,X=m.ox,Z=m.oz;qShot([X+6,2.4,Z+7.5],[X+6,1.1,Z+3]);
   await say(TH_N,"Ah ! Le fameux dresseur ! Nour m'a tout raconté. Moi c'est Adnan. Je monte des pièces… avec des Lumons. Si si.");
   await say(TH_N,"Tchantchès est revenu, le théâtre revit, et Jules m'a confié la grande scène pour un soir : le Grand Concours de la Scène !");
   await say(TH_N,"Il me faut une troupe. J'ai appelé tes potes. Ils arrivent… normalement. Fifi a dit « j'arrive », mais Fifi dit toujours ça.");
   f.thQ=1;for(const c of m.troupe){qShowNpc(c,true);sfx(660,.06,'triangle',.05)}
   await say('Fifi',"J'AI FAIT LES AFFICHES !",{auto:1600});await say('Amin',"Et moi le son. Accroche-toi, ça va taper.",{auto:2000});
   await say(TH_N,"Parfait. Chaque équipe présente un numéro, le jury note. Toi, tu fais danser un de tes Lumons. Choisis ta vedette !")});
  await thChoix();await say(TH_N,"On répète tout de suite : suis les pas qui tombent, tape au bon moment. Et quand je crie « POSE ! », touche le cercle avant qu'il se ferme.");setObj();saveGame();return thRepet()}
 if(q===1)return thRepet();
 if(q===2){const c=await choose(TH_N,"La salle est pleine, le jury est assis. On y va ? (Ta vedette : "+SP[thStar().sp].n+")",["C'est parti !","Changer de vedette","Pas encore"]);if(c===1){await thChoix();return}if(c!==0)return;return thConcours()}
 const c=await choose(TH_N,`Soirée libre ! Ton record : ${f.thBest||0} points. On remonte sur scène ?`,["Danser (difficile)","Changer de vedette","Plus tard"]);if(c===1){await thChoix();return}if(c===0)return thLibre()}
async function thChoix(){const L=S.party.map((m,i)=>[m,i]).filter(([m])=>m.hp>0).slice(0,4);if(!L.length)return;
 const c=await choose(TH_N,"Qui sera ta vedette ?",L.map(([m])=>`${m.nick||SP[m.sp].n} (niv. ${m.lv})`));F().thStar=L[Math.max(0,c)][1]}
async function thScene(fn){const m=THEA,X=m.ox,Z=m.oz,st=thStar();let r;
 const cach=[player&&player.g,follower&&follower.g].filter(Boolean);
 await qCine(async()=>{try{cach.forEach(o=>o.visible=false);const md=monModel(st.sp,st.form);md.sc=(MSCALE[st.sp]||1)*1.05;md.g.scale.setScalar(md.sc);md.g.position.set(X+6,.1,Z+3.4);md.g.rotation.y=0;m.group.add(md.g);m.star=md;
   m.dz={t:0,l:-2,bt:0};qShot([X+6,1.55,Z+8.6],[X+6,.15,Z+3.6]);if(m.rideaux)m.rideaux.forEach(c=>c.scale.x=.15);
   r=await fn({onBeat:()=>{m.dz.bt=performance.now()},onHit:(l)=>{m.dz.t=performance.now();m.dz.l=l}})}
  finally{cach.forEach(o=>o.visible=true);m.dz=null;if(m.star){m.group.remove(m.star.g);try{disposeModel(m.star)}catch(e){}m.star=null}if(m.rideaux)m.rideaux.forEach(c=>c.scale.x=1)}});return r}
async function thRepet(){const f=F(),st=thStar();
 const r=await thScene(o=>danseJeu(Object.assign(o,{titre:'Répétition',sous:`${SP[st.sp].n} · 100 BPM`,bpm:100,temps:24,densite:.45,qte:1})));
 await say(TH_N,r.pct>=.5?"Pas mal du tout ! Ton Lumon a le rythme dans la peau. Dans les écailles. Dans ce qu'il a.":"Hmm. On va dire que c'était une répétition « libre ». Ça ira mieux devant le public, c'est toujours comme ça.");
 if((f.thQ||0)<2){f.thQ=2;await say(TH_N,"Le concours, c'est quand tu veux : parle-moi quand tu es prêt. Trois tableaux, trois danses, une pièce montée !");setObj();saveGame()}}
async function thConcours(){const f=F(),m=THEA,X=m.ox,Z=m.oz;
 await qCine(async()=>{qShot([X+6,2.6,Z+8.4],[X+6,1.2,Z+2.6]);await banner('Grand Concours de la Scène','Théâtre Tchantchès · ce soir',2000);
  for(const[n,t,s]of TH_RIV){await say(TH_N,`Premier passage… ${n}, avec ${t} !`,{auto:1800});m.spots&&m.spots.forEach(p=>p.visible=true);for(let k=0;k<4;k++){sfx(55,.15,'sine',.2);sfx(330+k*110,.1,'square',.04);await tween(300,()=>{})}
   await say('Le jury',`${n} : ${s} points !`,{auto:1600})}
  await say(TH_N,"Et maintenant… notre pièce montée : « Li Lumon d'Outremeuse », en trois tableaux !",{auto:2200})});
 const T=[['Tableau I — La rencontre',112,20,.45,0,1],['Tableau II — La tempête',126,24,.55,.25,1],['Tableau III — Le grand final',140,28,.6,.35,2]];let tot=0,max=0;
 for(const[ti,bpm,tps,de,cr,qt]of T){const r=await thScene(o=>danseJeu(Object.assign(o,{titre:ti,sous:`${SP[thStar().sp].n} · ${bpm} BPM`,bpm,temps:tps,densite:de,croches:cr,qte:qt})));tot+=r.score;max+=r.max}
 const note=Math.round(100*tot/Math.max(1,max)),best=Math.max(...TH_RIV.map(x=>x[2]));
 await qCine(async()=>{qShot([X+6,2.6,Z+8.4],[X+6,1.2,Z+2.6]);await say('Le jury',`Le jury a délibéré… « Li Lumon d'Outremeuse » : ${note} points !`,{auto:2200})});
 f.thNote=Math.max(f.thNote||0,note);if(note>best){f.thQ=3;
  await qCine(async()=>{m.spots.forEach(p=>p.visible=true);for(const[i,q]of[523,659,784,1046,1318].entries())setTimeout(()=>sfx(q,.25,'triangle',.07),i*120);
   await say(TH_N,"ON A GAGNÉ ! Enfin, TU as gagné. Enfin, ton Lumon. Enfin, on a tous gagné ! Tiens, le Masque d'or.");
   await say('Nour',"Je pleure pas, c'est la boule à facettes qui me pique les yeux.");await say('Fifi',"BRAVO ! B-R-A-V-O. …Il y a un O à la fin ?")});
  const st=thStar();if(st&&st.fr!==undefined)st.fr=Math.min(255,(st.fr||0)+40);give('masque');S.money+=4000;toast('money','+4 000 €');unlock('scene');setObj();saveGame();await banner('Quête terminée','Le Grand Concours de la Scène',2400)}
 else{await say(TH_N,`Il fallait battre ${best} points… C'est pas grave ! On répare les costumes et on recommence quand tu veux.`);saveGame()}}
async function thLibre(){const f=F();const r=await thScene(o=>danseJeu(Object.assign(o,{titre:'Soirée libre',sous:`${SP[thStar().sp].n} · 148 BPM`,bpm:148,temps:40,densite:.65,croches:.4,accords:.25,qte:3})));
 const rec=r.score>(f.thBest||0);if(rec)f.thBest=r.score;const j=Math.floor(Date.now()/864e5),gain=f.thJour===j?0:Math.round(r.score/10);if(gain){f.thJour=j;S.money+=gain;toast('money',`+${gain} €`)}
 await say(TH_N,rec?`Nouveau record : ${r.score} points ! Amin a filmé, ça va tourner partout.`:`${r.score} points. Ton record reste ${f.thBest}.`+(gain?` Le public a laissé ${gain} € dans le chapeau.`:''));saveGame()}
{const j0=journal;journal=function(){const Q=j0(),f=F();if(f.thQ)Q.push({html:`<span class="grow">${f.thQ>=3?'✅':'▫️'} <b>Le Grand Concours de la Scène</b><br><small>${f.thQ>=3?`Masque d'or gagné (le jury : ${f.thNote||0} points).`+(f.thBest?` Record en soirée libre : ${f.thBest} points.`:' Soirées libres avec Adnan.'):f.thQ===2?"Théâtre Tchantchès (Outremeuse) : parle à Adnan pour lancer le concours.":"Théâtre Tchantchès : répète la danse avec Adnan."}</small></span>`});return Q}}
{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);try{buildTheatre()}catch(e){console.error('quartiers12',e)}return r}}
