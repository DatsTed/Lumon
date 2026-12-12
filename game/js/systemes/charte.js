/* =========================================================
   v3.2 — CHARTE GRAPHIQUE « Cuir & Toile »
   Inspirée du sac à dos : cuir brun, toile tissée, coutures en pointillé, rivets et boucles dorés.
   Tous les panneaux, listes, boutons, la boîte de dialogue, le combat et les options suivent la même charte.
   Le bandeau de quête devient une petite étiquette « 📜 Quête » ; il ne s'ouvre en grand que quand l'objectif change.
   ========================================================= */
(function(){const st=document.createElement('style');st.id='charte';st.textContent=`
:root{--ny:#ffd84a;--nc:#f0c890;--bg:#2e1d10;--bg2:#3e2818;
 --cuir:#3e2818;--cuir2:#24170e;--toile1:#4a3220;--toile2:#2f1f11;--bord:#6a4426;--bord2:#8a5a2a;--couture:rgba(240,176,112,.42);
 --or:#ffd84a;--or2:#e0a020;--creme:#fff3dc;--sable:#e6d3bb;--brun:#c9a27a;
 --tissu:repeating-linear-gradient(45deg,rgba(255,255,255,.025) 0 2px,transparent 2px 6px),repeating-linear-gradient(-45deg,rgba(0,0,0,.13) 0 2px,transparent 2px 6px)}

/* ---- panneaux : un rabat de cuir cousu ---- */
.panel,#iachat .panel.ic,.panel.dl{background:var(--tissu),linear-gradient(180deg,#43301e,#24170e)!important;color:var(--creme)!important;
 border:3px solid var(--bord)!important;border-radius:22px!important;outline:2px dashed var(--couture);outline-offset:-9px;
 box-shadow:0 14px 34px rgba(0,0,0,.65),inset 0 0 0 2px #1e1208,inset 0 2px 0 rgba(255,220,170,.14)!important}
#pTitle,.panel h2,.panel h3,.qh,.svh,#gName,.panel .ttl{color:#ffd9a0!important;text-shadow:0 2px 0 #2a1406!important;font-weight:800!important;letter-spacing:.3px}
.panel small,#pList small{color:#dcc6a6}

/* ---- lignes, tuiles, cartes : des poches de toile ---- */
.prow,.qmain,.qc,.svc,.fxst,.fxmv,.fxi{background:linear-gradient(180deg,#4a3220,#2f1f11)!important;color:var(--creme)!important;
 border:2px solid var(--bord)!important;outline:1px dashed var(--couture);outline-offset:-5px;
 box-shadow:inset 0 1px 0 rgba(255,220,170,.13),0 3px 0 #140b04!important;text-shadow:none!important}
.prow:hover,.prow:focus-visible{border-color:var(--or)!important;box-shadow:0 0 10px rgba(255,216,74,.35),0 3px 0 #140b04!important}
.prow.dis{opacity:.55}
.prow.dis:has(.hdr){background:none!important;border:none!important;outline:none;box-shadow:none!important}
.prow b,.qtxt,.svt{color:var(--creme)}
#pList.tiles .prow{background:radial-gradient(circle at 50% 30%,#5a3e26,#2f1f11 75%)!important}
#pList.tiles .prow b{color:#ffe3b0!important}
.qmain{border-color:var(--or2)!important}
.svc.auto{border-color:#c98a4b!important}
.svc.empty{background:rgba(0,0,0,.18)!important;border-style:dashed!important;outline:none;box-shadow:none!important}
.fxsb,.tm-bar,.fxxb{background:#1a0f07!important}

/* ---- boutons : or pour l'action principale, cuir pour le reste ---- */
#bcase button.ok,.btn{background:linear-gradient(180deg,#ffe066,#e0a020)!important;color:#2a1406!important;border:2px solid #7a4a08!important;
 box-shadow:0 4px 0 #6a3e06,0 6px 12px rgba(0,0,0,.4)!important;text-shadow:0 1px 0 rgba(255,255,255,.35)!important;font-weight:800!important}
#bcase button.ok{border-radius:12px!important}
.btn.alt{background:linear-gradient(180deg,#6a4628,#3e2818)!important;color:#ffd9a0!important;border:2px solid var(--bord2)!important;
 box-shadow:0 4px 0 #1a0e06,inset 0 1px 0 rgba(255,220,170,.18)!important;text-shadow:0 1px 0 #1a0e06!important}
.btn:active{transform:translateY(3px)}.btn:disabled{filter:grayscale(.7);opacity:.55}
.fxb,.sacNav button,.pgr button,#plPager button,.svbt,#autoBar button{background:linear-gradient(180deg,#5a3a22,#33200f)!important;color:#ffd84a!important;border:2px solid var(--bord2)!important;box-shadow:0 2px 0 #1a0e06!important;text-shadow:none!important}
.fxb.red{color:#ff8a7a!important;border-color:#8a3a2a!important}
.fxevo{background:linear-gradient(180deg,#5a3a22,#33200f)!important;border-color:var(--or)!important}

#autoBar button.on{color:#7dff9a!important;border-color:#3f9a5a!important}#autoBar button.hold{color:#ffd84a!important}
.svbt.go{background:linear-gradient(180deg,#ffe066,#e0a020)!important;color:#2a1406!important;border-color:#7a4a08!important}
.svbt.warn{color:#ffb080!important;border-color:#a0582a!important}
.tm-head{color:#dcc6a6!important}
#joy{background:radial-gradient(circle,rgba(110,72,40,.35),rgba(36,23,14,.6))!important;border:3px solid rgba(138,90,42,.75)!important;outline:2px dashed var(--couture);outline-offset:-10px;box-shadow:0 4px 14px rgba(0,0,0,.45)!important}
#joy.on{box-shadow:0 0 18px rgba(255,216,74,.45),0 4px 14px rgba(0,0,0,.45)!important}
#knob{background:radial-gradient(circle at 35% 30%,#ffe9a0,#e0a020 55%,#8a5a10)!important;border:2px solid #6a3e06!important;box-shadow:0 3px 0 #4a2a04,0 4px 10px rgba(0,0,0,.5)!important}

/* ---- carte d'Ardenval : un parchemin dans un cadre de cuir ---- */
#wmTitle{color:#ffd9a0!important;text-shadow:0 2px 0 #2a1406!important;font-weight:800!important}
#wmSvg svg{border-radius:12px;border:3px solid #5a3a1c;box-shadow:0 4px 0 #1a0e06,inset 0 0 0 1px rgba(0,0,0,.3);background:#e9d6ae}
#wmSvg canvas{border:3px solid #5a3a1c!important;box-shadow:0 4px 0 #1a0e06}
.wmLeg{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;font-size:11.5px;color:#e6d3bb;margin-top:7px}
.wmLeg i{display:inline-block;vertical-align:-2px;margin-right:4px;box-sizing:border-box}
.wmLeg i.v{width:12px;height:12px;border-radius:50%;background:#b8402a;border:2px solid #4a1a0a}
.wmLeg i.r{font:800 9px Fredoka,sans-serif;font-style:normal;width:15px;height:15px;line-height:12px;text-align:center;border-radius:50%;background:#f6e8c8;color:#5a3a1c;border:1.5px solid #5a3a1c;vertical-align:-3px}
.wmLeg i.t{width:12px;height:12px;border-radius:50%;border:2.5px solid #d02a20}
.wmz{top:auto!important;right:auto!important;left:12px!important;bottom:40px!important;flex-direction:column}
.wmz .btn{min-width:36px;padding:4px 10px!important;margin:3px!important;font-size:16px!important}

/* ---- onglets et pastilles ---- */
.pltabs span,.btabs span,.chip{background:linear-gradient(180deg,#5a3a22,#33200f)!important;color:#ffd9a0!important;border:2px solid var(--bord2)!important;box-shadow:0 2px 0 #1a0e06!important;text-shadow:none!important}
.pltabs span.on,.btabs span.on,.chip.on{background:linear-gradient(180deg,#ffe066,#e0a020)!important;color:#2a1406!important;border-color:#7a4a08!important}

/* ---- dialogue : une étiquette de cuir cousue, nom sur une plaque dorée ---- */
#dlg{background:var(--tissu),linear-gradient(180deg,#43301e,#24170e)!important;color:var(--creme)!important;border:3px solid var(--bord)!important;border-radius:18px!important;
 outline:2px dashed var(--couture);outline-offset:-8px;box-shadow:0 10px 26px rgba(0,0,0,.6),inset 0 0 0 2px #1e1208!important}
#dlg::before{display:none!important}
#dn,#dlg .nm,#dlg .who{background:linear-gradient(180deg,#ffe066,#e0a020)!important;color:#2a1406!important;border:2px solid #7a4a08!important;box-shadow:0 3px 0 #6a3e06!important;text-shadow:none!important}
#dch button{background:linear-gradient(180deg,#6a4628,#3e2818)!important;color:#ffd9a0!important;border:2px solid var(--bord2)!important;box-shadow:0 3px 0 #1a0e06!important;text-shadow:none!important}
#dch button:first-child{background:linear-gradient(180deg,#ffe066,#e0a020)!important;color:#2a1406!important;border-color:#7a4a08!important}

/* ---- combat ---- */
.hpb{background:var(--tissu),linear-gradient(180deg,#43301e,#24170e)!important;border:2px solid var(--bord2)!important;outline:1px dashed var(--couture);outline-offset:-5px;box-shadow:0 6px 16px rgba(0,0,0,.5)!important;color:var(--creme)!important}
#bMenu{background:var(--tissu),linear-gradient(180deg,#3e2818,#1e1208)!important;border:3px solid var(--bord)!important;outline:2px dashed var(--couture);outline-offset:-8px;box-shadow:0 -6px 20px rgba(0,0,0,.45)!important}
.mvb{background:linear-gradient(180deg,#4a3220,#2a1a0e)!important;color:var(--creme)!important;box-shadow:0 3px 0 #140b04,inset 0 0 0 1px rgba(0,0,0,.4)!important;border-color:var(--tc)!important;border-left-color:var(--tc)!important}
.mvb small{color:#e6d3bb!important}
.mvb.mega{background:linear-gradient(100deg,#1a0b26,color-mix(in srgb,var(--mc) 45%,#1a0b26) 50%,#1a0b26)!important}
#megaBtn{outline:2px dashed rgba(255,255,255,.35);outline-offset:-6px}

/* ---- boutons du monde, bulles, toasts ---- */
#menuBtn,#mute{background:linear-gradient(180deg,#6a4628,#3e2818)!important;color:#ffd84a!important;border:2px solid var(--bord2)!important;box-shadow:0 3px 0 #1a0e06,0 4px 10px rgba(0,0,0,.4)!important;text-shadow:0 1px 0 #1a0e06!important;outline:1px dashed var(--couture);outline-offset:-5px}
html body #toast,html body #hint{background:var(--tissu),linear-gradient(180deg,#43301e,#24170e)!important;color:var(--creme)!important;border:2px solid var(--or2)!important;box-shadow:0 8px 20px rgba(0,0,0,.55)!important}
/* v3.3 : toast, astuce et carte de quête ne s'empilent plus au même endroit */
html body #toast,html body #hint{transition:opacity .3s,transform .3s,top .3s!important}
html body:has(#toast.on) #hint{top:calc(228px + env(safe-area-inset-top))!important}
html body:has(#qcard.on) #toast{top:calc(15vh + 205px + env(safe-area-inset-top))!important}
html body:has(#qcard.on) #hint{top:calc(15vh + 205px + env(safe-area-inset-top))!important}
html body:has(#qcard.on):has(#toast.on) #hint{top:calc(15vh + 272px + env(safe-area-inset-top))!important}
/* v3.3 : la bordure en cuir ne fait plus déborder les panneaux sur petit téléphone (journal des quêtes, Labo ADN…) */
html body .panel.qp,html body .panel.adnL{box-sizing:border-box;max-width:calc(100vw - 8px)}
/* v3.3 : pendant une cinématique (bandes noires), le décor de jeu s'efface : menu, quête, son, joystick */
html body #menuBtn,html body #obj,html body #mute,html body #joy,html body #btnA{transition:opacity .35s}
html body:has(#lbox.on) :is(#menuBtn,#obj,#mute,#joy,#btnA){opacity:0!important;pointer-events:none!important}
/* v3.3 : l'étiquette « Quête » ne flotte plus au-dessus d'un menu ouvert (boutique, PC, fiches…) quand le joueur n'a pas la main */
html body:has(#ctrl.off) #obj:not(.grand){opacity:0!important;pointer-events:none!important}
html body:has(#phone) #obj{opacity:0!important;pointer-events:none!important}
/* v3.3 : réglage des volumes aux couleurs de la charte (curseurs dorés, valeurs crème) */
#volOv input[type=range]{accent-color:#e0b44a!important}
#volOv [style*="color:#3a6ab8"]{color:#ffd84a!important}
#volOv [style*="color:#7a6a8a"]{color:#cdb48a!important}

/* ---- la quête en cours : une petite étiquette, grande seulement quand elle change ---- */
#obj{transition:max-width .35s ease,padding .3s ease,opacity .3s;background:linear-gradient(180deg,#6a4628,#3e2818)!important;border:2px solid var(--bord2)!important;color:#ffd9a0!important;
 box-shadow:0 3px 0 #1a0e06,0 4px 10px rgba(0,0,0,.35)!important;outline:1px dashed var(--couture);outline-offset:-5px;border-radius:14px!important}
#obj:not(.grand){top:calc(56px + env(safe-area-inset-top))!important;right:auto!important;width:auto!important;max-width:120px!important;padding:5px 22px 5px 10px!important;opacity:.92;font-size:12.5px!important}
#obj:not(.grand) .ot{display:none!important}
#obj:not(.grand)::before{content:'📜 Quête';font-weight:800;color:#ffd9a0;white-space:nowrap}
#obj.grand{background:var(--tissu),linear-gradient(180deg,#43301e,#24170e)!important;border-color:var(--or2)!important}
#obj .ot::before{color:#ffd84a!important}
#obj.neuf:not(.grand)::after{content:'●'!important;color:#ffd84a;animation:chNeuf 1.2s ease-in-out infinite}
@keyframes chNeuf{50%{opacity:.25}}`;document.head.appendChild(st)})();

// la quête : grande quelques secondes quand l'objectif change, puis petite étiquette
const CHOBJ={t:0};
function chObjGrand(ms){const o=$('obj');if(!o)return;o.classList.add('grand');clearTimeout(CHOBJ.t);CHOBJ.t=setTimeout(()=>{o.classList.remove('grand')},ms||6000)}
{const so=setObj;setObj=function(){const o=$('obj'),avant=o&&o.dataset.last;const r=so.apply(this,arguments);
  try{if(o&&o.dataset.last&&o.dataset.last!==avant){o.classList.add('neuf');chObjGrand(6500)}}catch(e){}return r}}
{const o=$('obj');if(o)o.addEventListener('click',()=>{o.classList.remove('neuf')},true)}
// au chargement d'une partie : on montre l'objectif une fois
{const tick=setInterval(()=>{try{if(player&&$('obj')&&$('obj').style.display==='block'){clearInterval(tick);chObjGrand(5000)}}catch(e){}},1000)}
