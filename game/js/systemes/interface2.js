/* Interface v2.4 : menus sans défilement (onglets, catégories de boutique, pages), panneau de quêtes, efficacité des types
   au changement de Lumon, équipe réordonnable en glissant, fiche du Lumon sur un seul écran, voix des personnages
   (homme / femme, une voix et un timbre par personnage). Chargé après interface.js, avant boucle.js. */

// ---------- panneau de quêtes (toucher la quête à l'écran, ou Menu > Quêtes)
function questScreen(){return new Promise(res=>{let ov=$('qOv');if(!ov){ov=document.createElement('div');ov.id='qOv';ov.className='ov';document.body.appendChild(ov)}
 const main=objText()||'Pas de quête pour l\'instant. Balade-toi !',side=journal().slice(1).map(q=>q.html).filter(h=>!/Plus tard…/.test(h)),done=h=>/✅/.test(h);
 side.sort((a,b)=>done(a)-done(b));const PER=4,np=Math.max(1,Math.ceil(side.length/PER));let pg=0;
 const draw=()=>{ov.innerHTML=`<div class="panel qp"><div class="qh">Quêtes</div>
  <div class="qmain"><div class="qtag">★ Quête principale</div><div class="qtxt">${main}</div><div class="qmeta"><span>📍 ${placeName(cur.id)}</span><span>🏅 ${(S.badges||[]).length} médaille${(S.badges||[]).length>1?'s':''}</span><span>${S.party.length} Lumon${S.party.length>1?'s':''}</span></div></div>
  <div class="qst">Quêtes secondaires <small>${side.filter(h=>!done(h)).length} en cours · ${side.filter(done).length} finie${side.filter(done).length>1?'s':''}</small></div>
  <div class="qside">${side.slice(pg*PER,pg*PER+PER).map(h=>`<div class="qc${done(h)?' ok':''}">${h.replace(/✅|▫️/g,'').replace(/<br>/,'')}</div>`).join('')||'<div class="qc">Aucune pour l\'instant.</div>'}</div>
  ${np>1?`<div class="pgr"><button data-p="-1">‹</button><span>${pg+1} / ${np}</span><button data-p="1">›</button></div>`:''}<button class="btn alt" id="qX">Fermer</button></div>`;
  ov.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pg=(pg+ +b.dataset.p+np)%np;sfx(700,.04,'triangle',.05);draw()});$('qX').onclick=()=>{hide('qOv');res()}};
 draw();show('qOv')})}

// ---------- efficacité au changement de Lumon (combat)
function effInfo(m){const f=B&&B.foes&&B.foes[B.fi];if(!f||!m)return null;const ft=typesOf(f),dm=m.moves.map(x=>MV[x.id]).filter(v=>v&&v.p>0);
 const off=dm.length?Math.max(...dm.map(v=>effOf(v.t,ft))):1,def=Math.max(...ft.map(t=>effOf(t,typesOf(m))));return{off,def,score:m.hp>0&&m!==B.me?(off+.01)/Math.max(.25,def):-1}}
function effBadges(m,best){const e=effInfo(m);if(!e)return'';let h='';
 if(best)h+='<span class="ef best">★ Conseillé</span>';
 if(e.off>=2)h+=`<span class="ef up">▲ Efficace ×${e.off}</span>`;else if(e.off===0)h+='<span class="ef dn">✕ Sans effet</span>';else if(e.off<1)h+='<span class="ef dn">▼ Peu efficace</span>';
 if(e.def>=2)h+='<span class="ef dn">⚠ Vulnérable</span>';else if(e.def<1)h+='<span class="ef sh">🛡 Résiste</span>';return h}

// ---------- Lumidex en grille
function dexTile(sp,i,dis){const s=SP[sp],seen=S.dex.seen[sp]||S.testMode,ok=S.dex.caught[sp];
 return `<span class="dxi"${seen?` data-ic="${sp}"`:''}>${seen?'':'?'}</span><small>N°${String(i+1).padStart(3,'0')}</small><b>${seen&&s?s.n:'???'}</b>${ok?'<i class="dxc" title="capturé">●</i>':seen?'<i class="dxc vu" title="vu">○</i>':''}`}

// ---------- catégories des boutiques
function itemKeyByName(n){for(const k in ITEMS)if(ITEMS[k].n===n)return k;return null}
function shopCat(k){const it=ITEMS[k]||{};if(it.ball)return'Lumisphères';if(/^eclat_/.test(k))return'Éclats';if(it.bst)return'Boosts';if(it.heal||it.rev||it.revive||it.cure||it.st||/sirop|spa|titzvel|speculoos|baklava/.test(k))return'Soins';return'Autres'}
const CAT_ORDER=['Lumisphères','Soins','Boosts','Éclats','Autres'];

// ---------- mise en page des listes : onglets + pages, jamais de défilement
const PL_TAB={};let plPage=null;
function plClean(all){(all===false?['plTabs','plPager']:['plTabs','plPager','plFoe']).forEach(id=>{const e=$(id);if(e)e.remove()})}
function plLayout(t,L){plClean(false);const panel=L.parentElement,rows=[...L.children].filter(e=>e.classList.contains('prow')),key=t.replace(/\s*·.*$/,'').replace(/\d+/g,'');
 let groups=null;
 const hdrs=rows.filter(r=>r.querySelector('.hdr'));
 if(hdrs.length>=2){groups=[];let g=null;rows.forEach(r=>{const h=r.querySelector('.hdr');if(h){g={lab:h.textContent.trim(),rows:[]};groups.push(g);r.style.display='none';r.dataset.hdr=1}else if(g)g.rows.push(r)})}
 else if(/·\s*\d+\s*€/.test(t)){const by={};rows.forEach(r=>{const b=r.querySelector('b'),k=b&&itemKeyByName(b.textContent.trim()),c=k?shopCat(k):'Autres';(by[c]=by[c]||[]).push(r)});const cs=CAT_ORDER.filter(c=>by[c]);if(cs.length>=2)groups=cs.map(c=>({lab:c,rows:by[c]}))}
 let cur_=0;
 if(groups){const tb=document.createElement('div');tb.id='plTabs';tb.className='pltabs';const i0=Math.min(PL_TAB[key]||0,groups.length-1);cur_=i0;
  tb.innerHTML=groups.map((g,i)=>`<span data-t="${i}" class="${i===i0?'on':''}">${g.lab}</span>`).join('');panel.insertBefore(tb,L);
  tb.querySelectorAll('[data-t]').forEach(s=>s.onclick=()=>{PL_TAB[key]=cur_=+s.dataset.t;tb.querySelectorAll('span').forEach(x=>x.classList.toggle('on',x===s));sfx(700,.04,'triangle',.05);showGroup()})}
 const showGroup=()=>{const vis=groups?groups[cur_].rows:rows.filter(r=>!r.dataset.hdr);rows.forEach(r=>{if(!r.dataset.hdr)r.style.display=vis.includes(r)?'':'none'});paginate(vis)};
 const paginate=vis=>{const old=$('plPager');if(old)old.remove();vis.forEach(r=>r.style.display='');L.scrollTop=0;L.classList.add('noanim');void L.offsetHeight;
    if(L.scrollHeight<=L.clientHeight+2){L.classList.remove('noanim');return}const pgr=document.createElement('div');pgr.id='plPager';pgr.className='pgr';pgr.innerHTML='<button>‹</button><span>1 / 9</span><button>›</button>';panel.insertBefore(pgr,$('pBack'));
  const cs=getComputedStyle(L);let Hh=L.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),pages=[];
  const cut=()=>{pages=[];let top=null,pgL=null;for(const r of vis){const y=r.offsetTop,b=y+r.offsetHeight;if(top===null||b-top>Hh-4){pgL=[];pages.push(pgL);top=y}pgL.push(r)}};
  cut();for(let k=0;k<4&&pages.length>1;k++){vis.forEach(r=>r.style.display='none');pages[0].forEach(r=>r.style.display='');const o=L.scrollHeight-L.clientHeight;vis.forEach(r=>r.style.display='');if(o<=1)break;Hh-=o+2;cut()}
  if(pages.length<2){pgr.remove();L.classList.remove('noanim');return}let pi=0;
  const go=d=>{pi=(pi+d+pages.length)%pages.length;vis.forEach(r=>r.style.display='none');pages[pi].forEach(r=>r.style.display='');L.scrollTop=0;pgr.querySelector('span').textContent=`${pi+1} / ${pages.length}`};
  const bs=pgr.querySelectorAll('button');bs[0].onclick=()=>{go(-1);sfx(650,.04,'triangle',.05)};bs[1].onclick=()=>{go(1);sfx(750,.04,'triangle',.05)};
  go(0);plPage=go};
 showGroup();
 // glisser du doigt à gauche / à droite pour changer de page
 let sx=null;L.onpointerdown=e=>{sx=[e.clientX,e.clientY]};L.onpointerup=e=>{if(!sx||!$('plPager'))return;const dx=e.clientX-sx[0],dy=e.clientY-sx[1];sx=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5&&plPage)plPage(dx<0?1:-1)}}

// ---------- équipe : maintenir puis glisser pour réordonner
function teamDrag(L){const rows=[...L.querySelectorAll('.prow')].slice(0,S.party.length);if(rows.length<2)return;const H=rows.map(r=>r.onclick);let dr=null,suppress=false;
 rows.forEach((r,i)=>{r.style.touchAction='none';r.addEventListener('pointerdown',e=>{if(dr)return;const y0=e.clientY,tm=setTimeout(()=>{dr={r,i,y0,id:e.pointerId,to:i};r.classList.add('drag');try{r.setPointerCapture(e.pointerId)}catch(_){}sfx(520,.05,'triangle',.06);if(navigator.vibrate)try{navigator.vibrate(15)}catch(_){}},260);
  const cancel=()=>{clearTimeout(tm);r.removeEventListener('pointerup',cancel);r.removeEventListener('pointercancel',cancel)};r.addEventListener('pointerup',cancel);r.addEventListener('pointercancel',cancel);
  r.addEventListener('pointermove',function mv(ev){if(!dr&&Math.abs(ev.clientY-y0)>10){clearTimeout(tm);r.removeEventListener('pointermove',mv)}})})});
 L.addEventListener('pointermove',e=>{if(!dr)return;const dy=e.clientY-dr.y0;dr.r.style.transform=`translateY(${dy}px) scale(1.03)`;const step=dr.r.offsetHeight+8;let to=Math.max(0,Math.min(rows.length-1,dr.i+Math.round(dy/step)));dr.to=to;
  rows.forEach((q,j)=>{if(q===dr.r)return;let s=0;if(dr.i<to&&j>dr.i&&j<=to)s=-step;if(dr.i>to&&j<dr.i&&j>=to)s=step;q.style.transform=s?`translateY(${s}px)`:''})});
 const end=()=>{if(!dr)return;const{i,to,r}=dr;dr=null;rows.forEach(q=>{q.style.transform='';q.classList.remove('drag')});suppress=true;setTimeout(()=>suppress=false,350);if(to===i)return;
  const [m]=S.party.splice(i,1);S.party.splice(to,0,m);const [row]=rows.splice(i,1);rows.splice(to,0,row);rows.forEach((q,j)=>{q.onclick=H[j];L.insertBefore(q,(rows[j+1]&&rows[j+1].parentNode===L)?rows[j+1]:rows[rows.length-1].nextSibling)});
  rows.forEach((q,j)=>{L.appendChild(q)});[...L.querySelectorAll('.prow')].slice(rows.length).forEach(q=>L.appendChild(q));
  rows.forEach((q,j)=>{const lead=q.querySelector('.tm-lead');if(lead&&j)lead.remove();if(!j&&!q.querySelector('.tm-lead')){const mid=q.querySelector('.tm-mid');if(mid)mid.insertAdjacentHTML('afterbegin','<span class="tm-lead">En tête</span>')}});
  refreshFollower();saveGame();sfx(880,.06,'triangle',.08);toast('team',`${nm(m)} passe en position ${to+1}.`)};
 L.addEventListener('pointerup',end);L.addEventListener('pointercancel',end);L.addEventListener('click',e=>{if(suppress){e.stopPropagation();e.preventDefault()}},true)}

{const pl0=pickList;pickList=function(t,items,c){
  if(t==='Journal de quêtes')return questScreen().then(()=>-1);
  const sw=!!B&&/^(Changer de Lumon|Choisis ton prochain Lumon)/.test(t)&&items.length===S.party.length&&B.foes;
  if(sw){let bi=-1,bs=1;S.party.forEach((m,i)=>{const e=effInfo(m);if(e&&e.score>bs){bs=e.score;bi=i}});items=items.map((it,i)=>Object.assign({},it,{html:it.html.replace('<span class="tm-mid">','<span class="tm-mid">'+effBadges(S.party[i],i===bi))}))}
  const dexL=/^Lumidex d'Ardenval/.test(t);if(dexL){const GL=galList();items=items.map((it,i)=>Object.assign({},it,{html:dexTile(GL[i],i,it.dis)}))}
  const p=pl0(dexL?"Lumidex d'Ardenval":t,items,c),L=$('pList');L.classList.toggle('dexgrid',dexL);
  L.classList.toggle('swl',!!sw);
  try{if(dexL)labFillIcons(L);if(L.classList.contains('team'))teamDrag(L);
   if(sw){const f=B.foes[B.fi],d=document.createElement('div');d.id='plFoe';d.className='plfoe';d.innerHTML=`Contre <b>${nm(f)}</b> ${typesOf(f).map(x=>`<span class="tm-ty" style="--c:${TC[x]}">${x}</span>`).join('')}`;L.parentElement.insertBefore(d,L)}
   plLayout(t,L)}catch(e){console.error('liste',e)}
  p.then(()=>{L.classList.remove('dexgrid','swl','noanim');plClean();L.onpointerdown=L.onpointerup=null});return p}}
// en-tête de l'équipe : rappelle qu'on peut glisser
{const pl1=pickList;pickList=function(t,items,c){const p=pl1(t,items,c);const h=document.querySelector('#pList .tm-head span:last-child');if(h)h.textContent='Maintiens et glisse pour réordonner';return p}}

// ---------- fiche du Lumon : tout sur un écran
statScreen=function(m,canLead){return new Promise(res=>{ensureGenes(m);calc(m);const s=SP[m.sp],ty=typesOf(m),nt=NAT[m.nat],vals=[m.mhp,m.atk,m.def,m.spd],ivSum=m.iv.reduce((a,b)=>a+b,0),stars=Math.round(ivSum/124*5),a=m.lv**3,b=(m.lv+1)**3,it=m.held&&ITEMS[m.held]?m.held:null;
 const evoOk=s.evo&&m.lv>=s.evo[0]&&m.hp>0,xpk=Math.min(100,(m.xp-a)/(b-a)*100),ko=m.hp<=0;let want=null;
 const nat=nt[1]===nt[2]?'neutre':`+${STATN[nt[1]]} −${STATN[nt[2]]}`;
 const h=`<div class="fx">
 <div class="fxh"><span class="fxp" style="--tc:${TC[ty[0]]}">${iconHTML(m).replace('micon','micon big')}</span><div class="fxn"><div class="fxt">${nm(m)}${GSYM(m)}${m.form?'<span class="tm-f">✦</span>':''}</div>
  <div class="fxl"><span class="tm-lv">N.${m.lv}</span>${ty.map(x=>`<span class="tm-ty" style="--c:${TC[x]}">${x}</span>`).join('')}${ko?'<span class="tm-kot">K.O.</span>':''}</div>
  <div class="fxc">${nt[0]} <small>${nat}</small> · <span class="fxs">${'★'.repeat(stars)}${'☆'.repeat(5-stars)}</span></div>
  <div class="fxhp"><span class="tm-bar"><i style="width:${m.hp/m.mhp*100}%;background:${hpCol(m.hp/m.mhp)}"></i></span><span class="tm-hpn">${m.hp}<small>/${m.mhp}</small></span></div></div></div>
 <div class="fxx"><span>XP</span><span class="fxxb"><i style="width:${xpk}%"></i></span><small>${s.evo?(m.lv>=s.evo[0]?'Peut évoluer':'Évolue N.'+s.evo[0]):(m.xp-a)+' / '+(b-a)}</small></div>
 <div class="fxg">${vals.map((v,i)=>{const g=ivGrade(m.iv[i]),up=i===nt[1]&&nt[1]!==nt[2],dn=i===nt[2]&&nt[1]!==nt[2];return `<div class="fxst"><span class="fxsl" style="color:${up?'#3fe08a':dn?'#ff6a7a':'#b9add6'}">${['PV','ATQ','DÉF','VIT'][i]}${up?'▲':dn?'▼':''}</span><b>${v}</b><span class="fxsb"><i style="width:${Math.min(100,s.b[i]/1.5)}%;background:${g[1]}"></i></span><small style="color:${g[1]}" title="IV ${m.iv[i]}">${g[0]}</small></div>`}).join('')}</div>
 <div class="fxm">${m.moves.map(x=>{const v=MV[x.id];return `<div class="fxmv" style="--c:${TC[v.t]}"><b>${v.n}</b><small>${v.t} · ${v.p?v.p:'statut'} · PP ${x.pp}/${v.pp}</small></div>`}).join('')}</div>
 <div class="fxi"><span class="hico">${it?ico(it,28):'🎒'}</span><span class="grow">${it?`<b>${ITEMS[it].n}</b><small>${heldEffect(it)}</small>`:'<b class="none">Aucun objet tenu</b><small>Il s\'en sert tout seul en combat.</small>'}</span><button class="fxb" id="fxHeld">${it?'Changer':'Donner'}</button></div>
 ${evoOk?`<button class="fxevo" id="stEvoH"><i id="stEvoF"></i><span>✦ Maintiens pour évoluer en ${S.dex.seen[s.evo[1]]&&SP[s.evo[1]]?SP[s.evo[1]].n:'???'}</span></button>`:''}
 <div class="fxa">${m.moves.length>1?'<button class="fxb" id="stMov">⇅ Attaques</button>':''}${canLead?'<button class="fxb" id="stLead">★ En tête</button>':''}${S.party.length>1&&!s.unique?'<button class="fxb red" id="stRel">Relâcher</button>':''}</div>
 ${S.testMode?`<div class="fxa test"><button class="fxb" id="stL1">+1 N.</button><button class="fxb" id="stL5">+5 N.</button>${s.evo?'<button class="fxb" id="stEvo">Évoluer</button>':''}</div>`:''}</div>`;
 $('pTitle').textContent='Fiche du Lumon';const L=$('pList');L.innerHTML=h;L.classList.add('fiche2');plClean();$('pBack').style.display='inline-block';
 const fin=r=>{hide('pick');L.classList.remove('fiche2');res(r)};
 [['stLead','lead'],['stRel','release'],['stMov','moves'],['stL1','lv1'],['stL5','lv5'],['stEvo','evo']].forEach(([id,r])=>{const e=$(id);if(e)e.onclick=()=>fin(r)});
 $('fxHeld').onclick=async()=>{hide('pick');L.classList.remove('fiche2');await heldMenu(m);res('held')};
 if($('stEvoH')){const bt=$('stEvoH'),fi=$('stEvoF');let t0=0,raf=0,done=false;const stop=()=>{cancelAnimationFrame(raf);t0=0;if(!done){fi.style.transition='width .25s';fi.style.width='0'}};
  const tick=()=>{const k=Math.min(1,(performance.now()-t0)/1100);fi.style.width=(k*100)+'%';if(k>=1){done=true;sfx(1318,.2,'triangle',.15);fin('evo');return}if(Math.random()<.25)sfx(500+k*900,.04,'triangle',.05);raf=requestAnimationFrame(tick)};
  bt.onpointerdown=e=>{e.preventDefault();if(t0)return;fi.style.transition='none';t0=performance.now();raf=requestAnimationFrame(tick)};bt.onpointerup=bt.onpointerleave=bt.onpointercancel=stop}
 $('pBack').onclick=()=>fin(null);show('pick')})};

// ---------- voix : chaque personnage a sa voix (homme / femme), son timbre et son débit
const VOIX_F2=/Margaux|Elsa|Samira|Jade|Mamie|Maman|Marie|Léa|Sarah|Emma|Chloé|Julie|Sophie|Nathalie|Brigitte|Monique|Yasmina|Fatima|Aïcha|Comtesse|Reine|Princesse|Dame|Fille|Sœur|Tante|Caissière|Vendeuse/;
const isFem=name=>!!name&&((S&&name===S.name)?!!S.gender:(VOIX_F.test(name)||VOIX_F2.test(name)));
const V_M=/thomas|henri|paul|claude|nicolas|daniel|jacques|antoine|jean|thierry|remy|rémy|gerard|gérard|fabrice|guillaume|mathieu|bernard|alain|louis|pierre|male|homme|masculin|frb|frd|-x-frb|-x-frd/i;
const V_W=/amélie|amelie|aurélie|aurelie|audrey|marie|hortense|julie|caroline|denise|eloise|éloïse|vivienne|charline|ariane|sylvie|virginie|céline|celine|léa|chantal|female|femme|féminin|fra|frc|vlf|-x-fra|-x-frc/i;
function voicePools(){const vs=((window.speechSynthesis&&speechSynthesis.getVoices())||[]).filter(v=>/^fr/i.test(v.lang));const M=vs.filter(v=>V_M.test(v.name)&&!V_W.test(v.name.replace(/fra?nçais|france/ig,''))),W=vs.filter(v=>V_W.test(v.name.replace(/fra?nçais|france/ig,''))&&!M.includes(v));return{all:vs,M,W}}
const hashN=s=>{let h=7;for(const c of String(s))h=(h*131+c.charCodeAt(0))%100003;return h};
function castVoice(name){const P=voicePools(),fem=isFem(name),v=voixDe(name)||{p:250,s:1},h=hashN(name);
 const pool=fem?(P.W.length?P.W:P.all):(P.M.length?P.M:P.all),vo=pool.length?pool[h%pool.length]:null,trueGender=fem?P.W.includes(vo):P.M.includes(vo);
 // hauteur : un homme sans vraie voix d'homme sur l'appareil = voix plus grave ; chaque personnage garde son timbre (VOIX.p)
 let pitch=fem?.95+Math.max(-.15,Math.min(.45,(v.p-330)/400)):(trueGender?.72:.52)+Math.max(-.12,Math.min(.38,(v.p-140)/420));
 pitch+=((h>>3)%7-3)*.025;const rate=Math.max(.82,Math.min(1.35,(v.s||1)*1.03+((h>>5)%5-2)*.02));
 return{vo,pitch:Math.max(.1,Math.min(2,pitch)),rate,fem}}
speakLine=function(name,text){if((OPT.vx|0)!==2||!name||B||!window.speechSynthesis)return;try{speechSynthesis.cancel();const c=castVoice(name);
 const u=new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g,'').replace(/[«»*_~"]/g,'').replace(/…/g,', ').replace(/\s+/g,' ').trim());if(c.vo){u.voice=c.vo;u.lang=c.vo.lang}else u.lang='fr-FR';
 u.pitch=c.pitch;u.rate=c.rate;u.volume=Math.max(0,Math.min(1,((OPT.gv??100)/100)*((OPT.sv??80)/100)*1.2));speechSynthesis.speak(u)}catch(e){}};

(function(){const st=document.createElement('style');st.textContent=`
.pltabs{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:0 0 8px}.pltabs span{padding:5px 12px;border-radius:999px;border:2px solid #3a2f55;font-size:13px;color:#b9add6;cursor:pointer;background:#16121f}.pltabs span.on{border-color:#ffd84a;color:#ffd84a;background:rgba(255,216,74,.1)}
.pgr{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:8px}.pgr button{width:40px;height:34px;border-radius:12px;border:2px solid #3ef0ff;background:#16121f;color:#3ef0ff;font:700 18px 'Fredoka',sans-serif;cursor:pointer}.pgr span{font-size:13px;color:#b9add6;min-width:46px;text-align:center}
body:has(#pick.show) #hint,body:has(#qOv.show) #hint{display:none!important}#pick #pList{overflow:hidden!important}#pList.noanim .prow{animation:none!important}
#pList.swl .tm-it,#pList.swl .tm-lead{display:none}#pList.swl .prow{display:flex;gap:10px;align-items:center;border-radius:14px;padding:5px 10px 5px 6px;margin:4px 0}#pList.swl .tm-mid{gap:3px}#pList.swl .tm-ty,#pList.swl .ef{font-size:10px;padding:0 6px}#pList.swl .tm-hp{gap:6px}#pList.swl .tm-hpn{font-size:12px;min-width:44px}#pList.swl .tm-por{width:44px;height:44px}#pList.swl .tm-por .micon{width:38px;height:38px}#pList.swl .tm{gap:3px}#pList.swl .tm-n{font-size:15px}#pList.swl .tm-hold{width:20px;height:20px}
.plfoe{display:flex;gap:6px;align-items:center;justify-content:center;font-size:13px;color:#b9add6;margin:-2px 0 8px}.plfoe b{color:#efe8ff}
.ef{font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px;border:1px solid}.ef.up{color:#3fe08a;border-color:#3fe08a;background:rgba(63,224,138,.12)}.ef.dn{color:#ff8a9a;border-color:#ff6a7a;background:rgba(255,106,122,.1)}.ef.sh{color:#3ef0ff;border-color:#3ef0ff;background:rgba(62,240,255,.08)}.ef.best{color:#16121f;background:#ffd84a;border-color:#ffd84a}
#pList.team .prow.drag{z-index:3;position:relative;box-shadow:0 8px 22px rgba(0,0,0,.6),0 0 14px rgba(62,240,255,.5);border-color:#3ef0ff!important;transition:none}#pList.team .prow{transition:transform .15s}
#pList.dexgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;align-content:start}#pList.dexgrid .prow{flex-direction:column;justify-content:center;gap:1px;margin:0;padding:6px 2px;min-height:96px;position:relative;text-align:center;border-radius:12px}
#pList.dexgrid .dxi{width:46px;height:46px;display:flex;align-items:center;justify-content:center;font:700 18px 'Fredoka';color:#5a4a7a}#pList.dexgrid .dxi img{width:100%;height:100%;object-fit:contain}
#pList.dexgrid small{font-size:10px;color:#8a7aaa}#pList.dexgrid b{font-size:11px;line-height:1.1}#pList.dexgrid .dxc{position:absolute;top:4px;right:6px;font-style:normal;font-size:10px;color:#3fe08a}#pList.dexgrid .dxc.vu{color:#8a7aaa}
#qOv{z-index:31}.qp{width:min(94vw,460px);max-height:88vh;display:flex;flex-direction:column;gap:8px}.qh{font-weight:700;font-size:20px;text-align:center}
.qmain{border:2px solid #ffd84a;border-radius:16px;padding:10px 12px;background:linear-gradient(180deg,rgba(255,216,74,.1),#17122a);box-shadow:0 0 14px rgba(255,216,74,.25);text-align:left}
.qtag{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#ffd84a}.qtxt{font-size:17px;font-weight:600;line-height:1.3;margin:4px 0 6px;color:#fff6d8}.qmeta{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:#b9add6}
.qst{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8a7aaa;text-align:left;margin-top:4px}.qst small{text-transform:none;letter-spacing:0;margin-left:6px;color:#3ef0ff}
.qside{display:flex;flex-direction:column;gap:6px}.qc{border:1px solid #3a2f55;border-radius:14px;background:#17122a;padding:8px 10px;text-align:left;font-size:13px}.qc b{display:block;color:#efe8ff;margin-bottom:2px}.qc small{color:#b9add6;line-height:1.35}.qc.ok{opacity:.55}.qc.ok b::after{content:' ✓';color:#3fe08a}
#qX{align-self:center}
#pList.fiche2{overflow:hidden!important}.fx{display:flex;flex-direction:column;gap:8px;text-align:left}
.fxh{display:flex;gap:12px;align-items:center}.fxp{flex:none;width:92px;height:92px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,color-mix(in srgb,var(--tc) 30%,transparent),transparent 72%);border:2px solid color-mix(in srgb,var(--tc) 60%,#2a2240);box-shadow:0 0 14px color-mix(in srgb,var(--tc) 35%,transparent)}
.fxp .micon.big{width:80px;height:80px;background:none}.fxn{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.fxt{font-size:21px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fxl{display:flex;gap:5px;align-items:center;flex-wrap:wrap}.fxl .tm-lv{margin:0 2px 0 0}.fxc{font-size:12px;color:#ffd84a}.fxc small{color:#b9add6}.fxs{letter-spacing:1px}.fxhp{display:flex;align-items:center;gap:8px}
.fxx{display:flex;align-items:center;gap:8px;font-size:11px;color:#8a7aaa}.fxxb{flex:1;height:5px;border-radius:3px;background:#2a2240;overflow:hidden}.fxxb i{display:block;height:100%;background:linear-gradient(90deg,#3ef0ff,#8f75e0)}.fxx small{color:#3ef0ff}
.fxg{display:grid;grid-template-columns:1fr 1fr;gap:6px}.fxst{display:grid;grid-template-columns:auto auto 1fr;grid-template-rows:auto auto;column-gap:6px;align-items:center;border:1px solid #2a2240;border-radius:12px;padding:5px 8px;background:#16121f}
.fxsl{font-size:11px;font-weight:700;letter-spacing:.05em}.fxst b{font-size:15px}.fxsb{height:5px;border-radius:3px;background:#2a2240;overflow:hidden}.fxsb i{display:block;height:100%}.fxst small{grid-column:1/4;font-size:10px}
.fxm{display:grid;grid-template-columns:1fr 1fr;gap:6px}.fxmv{border:1px solid #2a2240;border-left:4px solid var(--c);border-radius:10px;padding:5px 8px;background:#16121f;display:flex;flex-direction:column;min-width:0}.fxmv b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fxmv small{font-size:10px;color:#b9add6}
.fxi{display:flex;align-items:center;gap:10px;border:1px solid #3a2f55;border-radius:14px;padding:6px 8px;background:#17122a}.fxi .hico{width:38px;height:38px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid #ffd84a;background:#100c1a;font-size:18px}
.fxi .grow{display:flex;flex-direction:column;min-width:0}.fxi .grow b{color:#ffd84a;font-size:13px}.fxi .grow b.none{color:#b9add6}.fxi small{font-size:11px;color:#b9add6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fxa{display:flex;gap:6px}.fxa .fxb{flex:1}.fxb{font:600 13px 'Fredoka',sans-serif;padding:8px 10px;border-radius:12px;border:2px solid #3ef0ff;background:#16121f;color:#3ef0ff;cursor:pointer;white-space:nowrap}.fxb.red{border-color:#ff6a7a;color:#ff8a9a}.fxa.test .fxb{border-color:#ffd84a;color:#ffd84a}
.fxevo{position:relative;overflow:hidden;touch-action:none;font:700 14px 'Fredoka',sans-serif;padding:10px;border-radius:14px;border:2px solid #ffd84a;background:#16121f;color:#ffd84a;cursor:pointer}.fxevo i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#3ef0ff,#ffd84a);opacity:.55}.fxevo span{position:relative}`;document.head.appendChild(st)})();
