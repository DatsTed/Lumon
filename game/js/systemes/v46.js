/* ---- v4.6 : la fiche des objets et le Carnet d'élevage ----
   Demande de Ted : « quand on clique sur un objet, on n'a pas les infos au total : qu'on puisse cliquer et avoir sa fiche détail » ;
   « je ne comprends pas du tout le carnet d'élevage, fais-moi une interface ».
   1. Dans le Sac, toucher le cadre de l'objet choisi (ou « Fiche ») ouvre sa fiche complète, sur un seul écran.
   2. Le Carnet d'élevage s'ouvre depuis sa fiche : œufs portés, couveuse du ranch, enclos (entente, prochain œuf), astuces. */
const FICHE_POCHE={quete:'Objet important',soins:'Soin',snack:'Snack',balls:'Lumisphère',eclat:'Éclat',poch:'Objet'};
function ficheUsage(k){const it=ITEMS[k]||{};
 if(k==='carnet')return "Ouvre-le pour lire ce qu'il y a dans tes œufs et ce qui se passe dans les enclos du ranch.";
 if(it.ball)return "En combat contre un Lumon sauvage : Sac → Lumisphères. Affaiblis-le d'abord, la capture est plus facile.";
 if(it.bst)return "Se donne à un Lumon depuis le Sac, hors combat : son effet dure.";
 if(it.quest)return "Objet important : il sert tout seul, au bon moment de l'histoire (on ne peut pas le vendre).";
 return "Touche « Utiliser » puis choisis le Lumon. Marche aussi en combat (Sac), à la place de ton attaque.";}
function ficheScreen(k){return new Promise(res=>{const it=ITEMS[k];if(!it)return res();let O=$('ficheOv');
 if(!O){O=document.createElement('div');O.id='ficheOv';O.className='ov';document.body.appendChild(O)}
 const p=sacPocket(k),n=S.bag[k]||0,prix=it.price?`<span>💶 ${Math.round(it.price/2)} € à la revente</span>`:'';
 O.innerHTML=`<div class="fiche"><div class="fRays"></div><div class="fT">${FICHE_POCHE[p]||'Objet'}</div><div class="fIc">${ico(k,84)}</div>
  <div class="fN">${it.n}</div><div class="fQ">Dans ton sac : ×${n}${prix}</div>
  <div class="fD">${it.d||''}</div><div class="fU"><b>Comment s'en servir</b>${ficheUsage(k)}</div>
  <div class="fB">${k==='carnet'?'<button class="btn" id="fOpen">📖 Ouvrir le carnet</button>':''}<button class="btn alt" id="fX">Fermer</button></div></div>`;
 const fin=()=>{hide('ficheOv');res()};$('fX').onclick=()=>{blip();fin()};
 if($('fOpen'))$('fOpen').onclick=async()=>{blip();hide('ficheOv');await carnetScreen();res()};
 show('ficheOv');sfx(523,.08,'triangle',.06);sfx(784,.1,'triangle',.05)})}
// dans le Sac : le cadre de l'objet choisi devient un bouton « Fiche »
{const bs=bagScreen;bagScreen=function(){const O=$('sacOv');if(O&&!O.__fiche){O.__fiche=1;
  O.addEventListener('click',e=>{const d=e.target.closest('.sacD');if(!d||e.target.closest('#sacGo')||!SAC.sel)return;e.stopPropagation();ficheScreen(SAC.sel)},true);
  new MutationObserver(()=>{const d=O.querySelector('.sacD');if(d&&SAC.sel&&!d.querySelector('.fChip')){const c=document.createElement('span');c.className='fChip';c.textContent='Fiche ›';const tx=d.querySelector('.tx');if(tx)tx.appendChild(c)}}).observe(O,{childList:true,subtree:true})}
 return bs.apply(this,arguments)}}

// ---------- le Carnet d'élevage ----------
function cnEgg(e,ou){const sp=SP[e.sp],t=sp?sp.t[0]:'Normal',c=TC[t]||'#ccc',r=e.total?Math.max(0,Math.min(1,1-e.left/e.total)):0,ok=e.left<=0;
 return `<div class="cnEgg${ok?' pret':''}"><i class="cnShell" style="--ec:${c}"></i><div class="cnI"><b>${sp?sp.n:'Œuf'}${e.shiny?' ✨':''}</b><small>${ou} · ${ok?'prêt à éclore !':Math.max(0,e.left)+' pas'}</small><div class="cnBar"><i style="width:${Math.round(r*100)}%"></i></div></div></div>`}
function cnVide(t){return `<div class="cnEgg vide"><i class="cnShell"></i><div class="cnI"><small>${t}</small></div></div>`}
function carnetScreen(){return new Promise(res=>{let O=$('carnetOv');if(!O){O=document.createElement('div');O.id='carnetOv';O.className='ov';document.body.appendChild(O)}
 const R=ranchS(),porte=S.eggs||[],couv=R.couv||[],vu=!!(F().ranch||couv.length||R.pens.some(p=>p.mons.length));
 const oeufs=[...porte.map(e=>cnEgg(e,'sur toi')),...couv.map(e=>cnEgg(e,'couveuse'))];
 const enclos=R.pens.map((P,k)=>{const m=P.mons,c=m.length===2?compat(m[0],m[1]):0,reste=P.boost?50-(P.steps%50):100-(P.steps%100);
  return `<div class="cnPen"><b>Enclos ${k?'B':'A'}</b>${m.length?`<small>${m.map(x=>`${SP[x.sp].n} ${x.gender==='f'?'♀':x.gender==='m'?'♂':''}`).join(' + ')}</small>
   <small>${m.length<2?'Il faut deux Lumons.':c===2?'♥♥ Ils s\'adorent : 7 chances sur 10':c===1?'♥ Ils s\'entendent : 3 chances sur 10':'✕ Pas d\'œuf possible (même sexe ou trop différents)'}</small>
   ${P.egg?'<small class="ok">🥚 Un œuf t\'attend : va voir Mariette !</small>':m.length===2&&c?`<small>Prochain essai dans ${reste} pas</small>`:''}`:'<small>Vide : confie deux Lumons à Mariette.</small>'}</div>`}).join('');
 const bonus=[(laika()&&(laika().fr||0)>=200)?'Laïka (amitié ♥♥♥♥) : ×2':'',S.bag.couverture?'Couverture : +1 pas':'',cur&&cur.id==='ranch'?'Au ranch : ×2 en ce moment':'Au ranch : les pas comptent double'].filter(Boolean).join(' · ');
 O.innerHTML=`<div class="carnet"><div class="cnH">Carnet d'élevage</div>
  <div class="cnA">Il te dit <b>ce qu'il y a dans un œuf</b> et <b>combien de pas</b> il lui reste. Un œuf éclot quand tu marches avec (jusqu'à 3 sur toi, 4 dans la couveuse du ranch).</div>
  <div class="cnS">Tes œufs <small>${porte.length}/3 sur toi · ${couv.length}/4 en couveuse</small></div>
  <div class="cnG">${oeufs.slice(0,7).join('')||cnVide('Aucun œuf pour l\'instant. Les enclos du ranch en donnent.')}</div>
  <div class="cnS">Enclos du ranch ${vu?'':'<small>(Ranch du Pays de Herve, Route 5)</small>'}</div><div class="cnP">${enclos}</div>
  <div class="cnS">Pour aller plus vite</div><div class="cnA">${bonus}. Deux Lumons qui s'adorent donnent des œufs plus souvent, et le bébé hérite de leurs IV.</div>
  <button class="btn alt" id="cnX">Fermer</button></div>`;
 $('cnX').onclick=()=>{blip();hide('carnetOv');res()};show('carnetOv');sfx(440,.06,'triangle',.05)})}

{const st=document.createElement('style');st.textContent=`
#ficheOv,#carnetOv{z-index:60}
#sacOv .sacD{cursor:pointer}#sacOv .sacD .fChip{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:9px;background:#ffd84a;color:#2a1a06;font-size:11px;font-weight:700;vertical-align:1px}
#ficheOv .fiche{position:relative;overflow:hidden;width:min(90vw,380px);box-sizing:border-box;padding:18px 18px 14px;border-radius:22px;text-align:center;color:#fff3d6;
 background:linear-gradient(180deg,#4a3220,#2a1a0e);border:3px solid #ffd84a;box-shadow:0 16px 40px rgba(0,0,0,.6),inset 0 0 0 2px #6a4a2a}
#ficheOv .fRays{position:absolute;left:50%;top:92px;width:520px;height:520px;margin:-260px 0 0 -260px;background:repeating-conic-gradient(rgba(255,216,74,.10) 0 10deg,transparent 10deg 20deg);animation:fRot 24s linear infinite;pointer-events:none}
@keyframes fRot{to{transform:rotate(360deg)}}
#ficheOv .fT{position:relative;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#ffd84a}
#ficheOv .fIc{position:relative;width:112px;height:112px;margin:8px auto;border-radius:50%;background:radial-gradient(circle,#5a3e24,#2c1c10);border:3px solid #ffd84a;display:flex;align-items:center;justify-content:center}
#ficheOv .fIc svg,#ficheOv .fIc img{width:84px;height:84px}
#ficheOv .fN{position:relative;font:700 22px 'Fredoka',sans-serif;color:#ffe9a8}
#ficheOv .fQ{position:relative;font-size:12px;color:#d8c4a0;margin:2px 0 10px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
#ficheOv .fD{position:relative;font-size:15px;line-height:1.45;background:rgba(0,0,0,.25);border-radius:12px;padding:10px 12px;text-align:left}
#ficheOv .fU{position:relative;font-size:13px;line-height:1.4;margin-top:8px;text-align:left;color:#e8d8b8}#ficheOv .fU b{display:block;color:#ffd84a;font-size:11px;letter-spacing:.08em;text-transform:uppercase}
#ficheOv .fB{position:relative;display:flex;gap:8px;justify-content:center;margin-top:12px}
#carnetOv .carnet{width:min(94vw,440px);max-height:94vh;box-sizing:border-box;padding:14px 14px 12px 40px;border-radius:6px 14px 14px 6px;position:relative;color:#1a2a5a;
 background:linear-gradient(90deg,transparent 30px,rgba(220,60,60,.55) 30px 32px,transparent 32px),#fbf7ea;border:2px solid #b8ab88;box-shadow:0 14px 34px rgba(0,0,0,.6)}
#carnetOv .carnet::before{content:'';position:absolute;left:6px;top:14px;bottom:14px;width:16px;background:radial-gradient(circle at 8px 8px,#2a2a2a 0 4px,#9a9a9a 4.5px 6px,transparent 6.5px) 0 0/16px 24px repeat-y}
#carnetOv .cnH{font:700 22px 'Fredoka',sans-serif;color:#b8202a;text-align:center}
#carnetOv .cnA{font-size:12.5px;line-height:1.4;margin:4px 0}
#carnetOv .cnS{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#b8202a;margin:8px 0 4px;border-bottom:1px solid rgba(70,120,200,.35)}#carnetOv .cnS small{text-transform:none;letter-spacing:0;color:#6a7aa0;margin-left:6px}
#carnetOv .cnG{display:grid;grid-template-columns:1fr 1fr;gap:5px}
#carnetOv .cnEgg{display:flex;align-items:center;gap:6px;background:rgba(255,236,150,.4);border:1.5px dashed #c8902a;border-radius:10px;padding:4px 6px;min-width:0}
#carnetOv .cnEgg.pret{background:rgba(120,220,140,.4);border-color:#2a9a4a}#carnetOv .cnEgg.vide{grid-column:1/-1;background:none}
#carnetOv .cnShell{flex:none;width:22px;height:28px;border-radius:50% 50% 46% 46%/58% 58% 42% 42%;background:radial-gradient(circle at 35% 30%,#fff,var(--ec,#ddd) 70%);border:1.5px solid #6a5a3a}
#carnetOv .cnI{min-width:0;flex:1}#carnetOv .cnI b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#carnetOv .cnI small{font-size:11px;color:#4a5a8a}
#carnetOv .cnBar{height:5px;border-radius:3px;background:rgba(0,0,0,.12);margin-top:2px;overflow:hidden}#carnetOv .cnBar i{display:block;height:100%;background:#2a9a4a}
#carnetOv .cnP{display:grid;grid-template-columns:1fr 1fr;gap:6px}#carnetOv .cnPen{border:1.5px solid #b8ab88;border-radius:10px;padding:5px 7px;background:rgba(255,255,255,.5)}
#carnetOv .cnPen b{display:block;font-size:13px;color:#0a1a4a}#carnetOv .cnPen small{display:block;font-size:11px;line-height:1.3;color:#3a4a7a}#carnetOv .cnPen small.ok{color:#1a7a3a;font-weight:700}
#carnetOv .btn{display:block;margin:10px auto 0}`;document.head.appendChild(st)}
