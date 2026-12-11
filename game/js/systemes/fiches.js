/* =========================================================
   v3.0.1 — Fiches : chaîne d'évolution bien visible
   + correctif : la carte « Objet important » invisible bloquait les touchers
   ========================================================= */
(function(){const st=document.createElement('style');st.textContent=`
#kcard:not(.on){pointer-events:none!important}
.evl{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:2px 4px;font:11.5px/1.25 system-ui;color:#b9add6;margin:-2px 0 -1px}
.evl .ev{padding:1px 6px;border-radius:9px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);white-space:nowrap}
.evl .ev.cur{color:#ffd84a;border-color:#ffd84a;background:rgba(255,216,74,.13);font-weight:700}
.evl .ar{color:#3ef0ff;font-weight:700;white-space:nowrap;font-size:11px}
.evl .mg,.fxx .mg{color:#ff9cf0;font-weight:700}
.fxx small.evs{color:#e9e2ff;white-space:nowrap}.fxx small.evs b{color:#ffd84a}.fxx small.evs .ok{color:#3fe08a;font-weight:700}
@media (max-height:700px){.fiche2 .fx{gap:5px}.fiche2 .fxp{width:70px;height:70px}.fiche2 .fxp .micon.big{width:60px;height:60px}.fiche2 .fxn{gap:2px}.fiche2 .fxi{padding:4px 8px}.fiche2 .fxi .hico{width:30px;height:30px}.fiche2 .fxst{padding:3px 8px}.fiche2 .fxmv{padding:3px 8px}}
#gEvo{margin:4px 0 0}`;document.head.appendChild(st)})();

// chaîne complète : on remonte jusqu'à la première forme, puis on descend
function ficheChaine(sp){let root=sp;for(let g=0;g<6;g++){const p=Object.keys(SP).find(k=>!k.startsWith('mega_')&&SP[k]&&SP[k].evo&&SP[k].evo[1]===root);if(!p)break;root=p}
 const ch=[root];let k=root;for(let g=0;g<6&&SP[k]&&SP[k].evo;g++){k=SP[k].evo[1];ch.push(k);if(!SP[k])break}return ch}
function ficheConnu(sp){return !player||!!S.testMode||!!(S.dex&&(S.dex.seen[sp]||S.dex.caught[sp]))}
function ficheLignee(sp,avecMega){const base=String(sp).replace(/^mega_/,''),ch=ficheChaine(base);
 const hasMega=k=>typeof MEGA!=='undefined'&&!!MEGA[k];
 return '<div class="evl">'+ch.map((k,i)=>{const s=SP[k],nmK=s&&(k===base||ficheConnu(k))?s.n:'???';
  const ar=i?`<span class="ar">→ N.${SP[ch[i-1]].evo[0]}</span>`:'';
  return ar+`<span class="ev${k===base?' cur':''}">${nmK}${avecMega&&hasMega(k)?' <span class="mg">⚡</span>':''}</span>`}).join('')+'</div>'}
function ficheStatut(m){const sp=String(m.sp).replace(/^mega_/,''),s=SP[sp];if(!s)return'';const mg=typeof MEGA!=='undefined'&&MEGA[sp];
 let t;if(s.evo){const n=s.evo[0]-m.lv;t=n<=0?'<span class="ok">Prêt à évoluer !</span>':`Évolue au <b>niv. ${s.evo[0]}</b> · encore ${n}`}
 else t=ficheEvolue(sp)?'Forme finale':'N’évolue pas';
 if(mg)t+=` · <span class="mg" style="color:#ff9cf0">⚡ Méga</span> en combat`;return `<div class="evs">${t}</div>`}
function ficheEvolue(sp){return ficheChaine(sp).length>1}

// la fiche du Lumon
{const ss=statScreen;statScreen=function(m,cl){const p=ss.apply(this,arguments);try{const L=$('pList'),x=L&&L.querySelector('.fxx');
  if(x&&!L.querySelector('.evl')){if(ficheEvolue(String(m.sp).replace(/^mega_/,'')))x.insertAdjacentHTML('afterend',ficheLignee(m.sp));
   const sm=x.querySelector('small');if(sm){sm.className='evs';sm.innerHTML=ficheStatut(m)}}}catch(e){}return p}}

// le Lumidex / la galerie : la chaîne sous les types
{const vs=viewSpecies;viewSpecies=function(sp){const r=vs.apply(this,arguments);try{const t=$('gType');if(t){let e=$('gEvo');if(!e){e=document.createElement('div');e.id='gEvo';t.after(e)}
  const s=SP[sp];e.innerHTML=s&&!s.fusion&&ficheEvolue(sp)?ficheLignee(sp,true):''}}catch(er){}return r}}
