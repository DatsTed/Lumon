function baseOf(sp){let b=sp,guard=0;for(;;){const pre=Object.keys(SP).find(k=>SP[k].evo&&SP[k].evo[1]===b);if(!pre||guard++>5)return b;b=pre}}
function eggSteps(sp){const d=SP[sp];return Math.round(Math.min(2500,Math.max(800,d.b.reduce((a,b)=>a+b,0)*4))/50)*50}
function eggHint(e){const r=e.left/e.total;return r>.66?"On dirait qu'il faudra encore marcher longtemps.":r>.33?"Il bouge de temps en temps. Ça avance !":r>.08?"On entend des petits bruits dedans !":"Il va éclore d'un moment à l'autre !"}
function mkEgg(sp,ivFrom,shiny){const total=eggSteps(sp);return{sp,left:total,total,iv:ivFrom||null,shiny:!!shiny}}
function giveEgg(e){S.eggs=S.eggs||[];if(S.eggs.length>=3)return false;S.eggs.push(e);return true}
async function eggStory(){const G='Mineur Gérard',f=F();f.egg1=1;
 await say(G,"Hé, toi ! Viens voir. J'ai trouvé un truc près du vieux puits, ce matin, tout au chaud contre une scorie encore tiède…");
 await say(G,"Un œuf ! Un œuf de Lumon, une fois ! Mais moi, je peux pas le garder : ma femme dit déjà qu'il y a trop de bêtes à la maison.");
 await say(G,"Toi, t'as l'air d'aimer les Lumons. Garde-le au chaud, sur toi. Les œufs, ça éclot quand on marche beaucoup. Beaucoup beaucoup.");
 {const e=mkEgg('scorion',null,rnd()<1/50);e.left=e.total=1000;giveEgg(e)}sfx(784,.15);sfx(1046,.25);await banner('Tu as reçu un Œuf !','Marche pour le faire éclore',2200);
 await say(G,"Et si un jour tu veux d'autres œufs, va voir la Pension de Mamie Rose, près de la friterie. Elle garde les Lumons… et parfois, il se passe des choses, si tu vois ce que je veux dire. Hé hé.");setObj()}
async function talkPension(){const N='Mamie Rose',f=F();S.pension=S.pension||{mons:[],steps:0,egg:null};const P=S.pension;
 if(!f.egg1){await say(N,"Bonjour, mon petit ! Je tiens la Pension des Lumons. Mais je ne prends que les dresseurs qui savent s'occuper d'un œuf. Va voir Gérard, le mineur, il cherche quelqu'un de confiance.");return}
 if(P.egg){if((S.eggs||[]).length>=3){await say(N,"Il y a un œuf pour toi ! Mais tu en portes déjà trois. Fais-en éclore un d'abord.");}else{await say(N,"Ah, te voilà ! Tes deux Lumons… on a trouvé un œuf ! Je ne sais pas d'où il vient, hé hé. Tiens, prends-en bien soin.");giveEgg(P.egg);P.egg=null;sfx(784,.15);sfx(1046,.25);await banner('Tu as reçu un Œuf !','Marche pour le faire éclore',1800)}}
 if(!f.roseMet){f.roseMet=1;await say(N,"Bienvenue à la Pension de Mamie Rose ! Tu me confies deux Lumons, je les chouchoute, ils gagnent un peu d'expérience pendant que tu marches.");
  await say(N,"Et si c'est un mâle et une femelle de la même espèce, ou qui partagent un type… il arrive qu'un œuf apparaisse. Les Lumons uniques et les fusions, eux, ne font jamais d'œufs.")}
 const opts=P.mons.length?['Reprendre mes Lumons','Rien']:['Confier deux Lumons','Rien'];
 if(P.mons.length){await say(N,`Je garde ${P.mons.map(m=>nm(m)+(m.gender==='m'?' ♂':m.gender==='f'?' ♀':'')+' N.'+m.lv).join(' et ')}. ${compatTxt(P.mons)}`)}
 const c=await choose(N,"Qu'est-ce que je peux faire pour toi ?",opts);if(c)return;
 if(P.mons.length){if(S.party.length+P.mons.length>6){await say(N,"Ton équipe est trop pleine pour les reprendre tous les deux !");return}S.party.push(...P.mons);P.mons=[];P.steps=0;refreshFollower();await say(N,"Les voilà ! Ils ont bien profité. Reviens quand tu veux.");return}
 if(S.party.length<3){await say(N,"Il faut garder au moins un Lumon avec toi, mon petit. Reviens avec trois Lumons ou plus.");return}
 const pick=[];for(let k=0;k<2;k++){const i=await pickList(k?'Le 2e Lumon à confier':'Le 1er Lumon à confier',S.party.map((m,j)=>({html:partyRow(m),dis:pick.includes(m)||m.sp.startsWith('laik')})));if(i<0)return;pick.push(S.party[i])}
 S.party=S.party.filter(m=>!pick.includes(m));P.mons=pick;P.steps=0;refreshFollower();await say(N,`C'est noté ! Je garde ${pick.map(m=>nm(m)).join(' et ')}. ${compatTxt(pick)}`)}
function compat(a,b){if(!a||!b)return 0;ensureGenes(a);ensureGenes(b);const A=SP[a.sp],Bd=SP[b.sp];if(A.unique||Bd.unique||A.fusion||Bd.fusion)return 0;if(!a.gender||!b.gender||a.gender===b.gender)return 0;if(baseOf(a.sp)===baseOf(b.sp))return 2;return A.t.some(t=>Bd.t.includes(t))?1:0}
function compatTxt(ms){const c=compat(ms[0],ms[1]);return c===2?"Ils ont l'air de beaucoup s'apprécier !":c===1?"Ils s'entendent plutôt bien.":"Ils préfèrent jouer chacun de leur côté."}
function breedTick(){const P=S.pension;if(!P||P.mons.length<2)return;P.steps++;P.mons.forEach(m=>{m.xp+=1;while(m.xp>=(m.lv+1)**3&&m.lv<100){m.lv++;calc(m);m.hp=m.mhp}});
 const c=compat(P.mons[0],P.mons[1]);if(!P.egg&&c&&P.steps%120===0&&rnd()<(c===2?.6:.3)){const mom=P.mons.find(m=>m.gender==='f')||P.mons[0],dad=P.mons.find(m=>m!==mom);const iv=[0,0,0,0].map(()=>Math.floor(rnd()*32));
  [0,1,2,3].sort(()=>rnd()-.5).slice(0,3).forEach(k=>{iv[k]=(rnd()<.5?mom:dad).iv[k]});P.egg=mkEgg(baseOf(mom.sp),iv,rnd()<1/400);P.egg.nat=(rnd()<.5?mom:dad).nat;toast('egg',"Mamie Rose t'appelle : il s'est passé quelque chose à la Pension !")}}
async function eggTick(){if(!S.eggs||!S.eggs.length)return;for(const e of S.eggs)e.left=Math.max(0,e.left-(laika()&&(laika().fr||0)>=200?2:1));const e=S.eggs.find(x=>x.left<=0);if(e&&!busy)await runScript(()=>hatch(e))}
async function hatch(e){if(S.party.length>=6){if(!e.warned){e.warned=1;await say('',"Ton œuf bouge… mais ton équipe est pleine ! Libère une place pour qu'il puisse éclore.")}e.left=1;return}
 S.eggs=S.eggs.filter(x=>x!==e);await say('',"Oh ? Ton œuf bouge !");await fadeOut();viewSpecies(e.sp);galModel.g.visible=false;const G=GAL.group,egg=new THREE.Group();egg.position.set(500,.1,0);G.add(egg);
 /* v3.5 : l'œuf aux couleurs du type, fissures, poussée de caméra, coquille qui éclate, confettis, bébé qui rebondit */
 const ty=(SP[e.sp]||{t:['Normal']}).t,c1=TC[ty[0]]||'#a04ae8',c2=TC[ty[1]||ty[0]]||'#3ef0ff';
 const top=new THREE.Group(),bot=new THREE.Group();egg.add(top,bot);tp(bot,HEMI,'#fbf6ea',0,.75,0,.55,.7,.55,{r:[PI,0,0]});tp(top,HEMI,'#fbf6ea',0,.75,0,.55,.7,.55);
 [[-.22,.95,.44,c1,top],[.26,.62,.47,c2,bot],[0,1.22,.3,c1,top],[-.3,.5,.4,c2,bot],[.36,1.0,.3,'#ffd84a',top]].forEach(([x,y,z,c,p])=>tp(p,SPH,c,x,y,z,.12,.12,.05,{ol:false}));
 const halo=tp(egg,SPH,'#fff4c0',0,.75,0,.62,.78,.62,{ol:false});halo.material.transparent=true;halo.material.opacity=0;halo.material.depthWrite=false;
 const cracks=[];for(let k=0;k<7;k++){const cr=box(egg,.03,.16+(k%3)*.05,.02,-.25+k*.08,.72+((k*37)%5-2)*.05,.54-Math.abs(-.25+k*.08)*.25,'#3a2a1a',{ol:false,cast:false});cr.rotation.z=(k%2?.6:-.6);cr.visible=false;cracks.push(cr)}
 $('fade').style.opacity=0;await sleep(300);const gz0=GZ;
 for(let k=0;k<4;k++){sfx(300+k*80,.1,'triangle',.12);const a=.12+k*.08;await tween(480-k*40,q=>{egg.rotation.z=Math.sin(q*PI*4)*a;GZ=gz0+(k+q)/4*.55});
  sfx(1700+k*200,.04,'square',.05);for(const cr of cracks.slice(0,2+k*2))cr.visible=true;halo.material.opacity=.12+k*.12;if(k>1)camShake(160,.04);await sleep(260-k*40)}
 sfx(880,.35,'sine',.08);await tween(380,q=>{halo.material.opacity=.5+q*.5;halo.scale.setScalar(1+q*.25)});
 flashScr('#ffffff',600,1);sfx(1046,.15);sfx(1318,.3);sfx(1568,.4,'triangle',.08);halo.visible=false;cracks.forEach(c=>c.visible=false);
 const conf=[];for(let k=0;k<16;k++){const b=box(G,.07,.07,.02,500,.9,0,['#ff5a6a','#ffd84a','#3ef0ff','#7fffb0',c1,c2][k%6],{ol:false,cast:false});b.userData.v=[Math.cos(k*.39)*1.6,2.2+(k%4)*.5,Math.sin(k*.39)*.6];conf.push(b)}
 galModel.g.visible=true;const s0=galModel.g.scale.x;galModel.g.scale.setScalar(.01);
 await tween(700,q=>{top.position.y=q*1.4;top.position.x=q*.5;top.rotation.z=-q*1.6;bot.position.y=-q*.25;bot.scale.setScalar(1-q*.4);
  conf.forEach(b=>{const v=b.userData.v;b.position.set(500+v[0]*q,.9+v[1]*q-4.9*q*q,v[2]*q);b.rotation.set(q*9,q*7,0)});
  const o=q<.7?q/.7*1.18:1.18-(q-.7)/.3*.18;galModel.g.scale.setScalar(s0*o);galModel.g.position.y=.1+Math.sin(q*PI)*.35;GZ=gz0+.55*(1-q)});
 G.remove(egg);conf.forEach(b=>G.remove(b));galModel.g.position.y=.1;galModel.g.scale.setScalar(s0);GZ=gz0;
 const m=mkMon(e.sp,1);m.lv=1;m.xp=1;if(e.iv)m.iv=e.iv;if(e.nat!=null)m.nat=e.nat;if(e.shiny){m.shiny=1;shinyfy(galModel)}calc(m);m.hp=m.mhp;m.fromEgg=1;S.party.push(m);S.dex.seen[m.sp]=S.dex.caught[m.sp]=1;
 await banner('L\'œuf a éclos !',`${SP[m.sp].n}${m.shiny?' ✦ shiny':''} rejoint ton équipe !`,2200);await say(SP[m.sp].n,CRY[m.sp]||'…');unlock('egg');await fadeOut();closeView();refreshFollower();await fadeIn()}
