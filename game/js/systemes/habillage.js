/* ---- v3.5 : chaque menu habillé selon sa catégorie ----
   Le sac reste en cuir (c'est le sac à dos), la carte reste un parchemin, le Lumidex est un appareil rouge (lumidex2.js),
   l'élevage est un tableau de ferme (ranchboard.js). Ici :
   • Équipe   → « Ceinture Lumi » : bleu nuit rayé, capsules claires, le Lumon de tête encadré d'or.
   • Options  → « Réglages » : boîtier graphite, voyants cyan, onglets en commutateur.
   • Succès   → vitrine à trophées : feutre vert, plaques dorées, les verrouillés en gris.
   • Boutiques→ comptoir à auvent rayé, une couleur par enseigne (Lumi, pharmacie, friterie, nuit, ranch).
   • Labo ADN, Fusionneur → paillasse de labo : blanc, turquoise, motif hexagonal.
   • Couveuse → crème et bois, comme le tableau de l'élevage.
   • Journal de quêtes → carnet à spirale : papier ligné, marge rouge, encre bleue. */
function skinOf(t){t=String(t||'');
 if(/^Ton équipe|^Changer de Lumon|^Choisis ton prochain|^Qui remplace|^Sur quel Lumon/.test(t))return['equipe'];
 if(/^Options/.test(t))return['options'];
 if(/^Succès/.test(t))return['succes'];
 if(/^Pharmacie/.test(t))return['boutique','pharma'];
 if(/^Friterie|^Smile and Eat/.test(t))return['boutique','frit'];
 if(/^Night White|^Marché gris/.test(t))return['boutique','nuit'];
 if(/^Boutique du Ranch/.test(t))return['boutique','ranch'];
 if(/^Boutique|€\s*$|· \d+ €/.test(t))return['boutique','lumi'];
 if(/Labo ADN|^Fusionneur|^Premier parent|^Arbre de quel|\+ …$/.test(t))return['labo'];
 if(/^Couveuse|œuf (reprendre|déposer)/.test(t))return['ferme'];
 return[''];}
// les écrans qui dessinent directement dans le panneau : la fiche garde le cuir, les panneaux ADN prennent le labo
{const ss=statScreen;statScreen=function(...a){const P=$('pick');if(P){P.dataset.skin='';P.dataset.shop=''}return ss.apply(this,a)}}
if(typeof adnPanel==='function'){const ap=adnPanel;adnPanel=function(...a){const P=$('pick');if(P){P.dataset.skin='labo';P.dataset.shop=''}return ap.apply(this,a)}}
{const pk=pickList;pickList=function(t,...a){const P=$('pick');if(P){const[s,v]=skinOf(t);P.dataset.skin=s;P.dataset.shop=v||''}return pk.call(this,t,...a)}}
{const st=document.createElement('style');st.id='habillage';st.textContent=`
html body #pick[data-skin] .panel{position:relative}
/* ===== ÉQUIPE : ceinture Lumi ===== */
html body #pick[data-skin="equipe"] .panel{background:repeating-linear-gradient(135deg,rgba(255,255,255,.045) 0 10px,transparent 10px 20px),linear-gradient(180deg,#1f3f8a,#0e1f4a)!important;
 border:3px solid #0a1430!important;outline:2px solid rgba(120,180,255,.35)!important;outline-offset:-8px!important;box-shadow:0 14px 34px rgba(0,0,0,.65),inset 0 2px 0 rgba(170,210,255,.25)!important}
html body #pick[data-skin="equipe"] #pTitle{color:#eaf3ff!important;text-shadow:0 2px 0 #0a1430!important}
html body #pick[data-skin="equipe"] #pTitle::after{content:'● ● ● ● ● ●';display:block;font-size:9px;letter-spacing:3px;color:#ff5a6a;text-shadow:none;margin-top:2px}
html body #pick[data-skin="equipe"] .prow{background:linear-gradient(180deg,#f4f8ff,#d6e4fb)!important;border:2px solid #6a8ad0!important;color:#14244a!important;border-radius:999px 16px 16px 999px!important;box-shadow:0 3px 0 #0a1430!important}
html body #pick[data-skin="equipe"] .prow:first-child{border-color:#ffc83a!important;box-shadow:0 0 0 2px #ffc83a,0 3px 0 #0a1430!important}
html body #pick[data-skin="equipe"] .prow.dis{opacity:.5}
html body #pick[data-skin="equipe"] .prow small,html body #pick[data-skin="equipe"] .prow .tm-lv,html body #pick[data-skin="equipe"] .prow .tm-hpn{color:#3a4a7a!important}
html body #pick[data-skin="equipe"] .prow b{color:#0a1a3a!important}
html body #pick[data-skin="equipe"] .tm-head,html body #pick[data-skin="equipe"] .tm-head span{color:#bcd4ff!important}
html body #pick[data-skin="equipe"] #pBack,html body #pick[data-skin="equipe"] #plPager button{background:linear-gradient(180deg,#ff5a6a,#c8243a)!important;color:#fff!important;border:2px solid #6a0a1a!important;box-shadow:0 3px 0 #3a0610!important}
/* ===== OPTIONS : réglages ===== */
html body #pick[data-skin="options"] .panel{background:linear-gradient(180deg,#3a4250,#1c222c)!important;border:3px solid #0c1016!important;outline:1px solid rgba(90,230,255,.25)!important;outline-offset:-7px!important;border-radius:20px!important}
html body #pick[data-skin="options"] #pTitle{color:#bff4ff!important;text-shadow:0 0 10px rgba(90,230,255,.45)!important;letter-spacing:.5px}
html body #pick[data-skin="options"] #pTitle::before{content:'⚙';display:inline-block;margin-right:6px;color:#5ae6ff;animation:skSpin 8s linear infinite}
@keyframes skSpin{to{transform:rotate(360deg)}}
html body #pick[data-skin="options"] .pltabs{background:#12161e;border-radius:12px;padding:3px;gap:3px;border:1px solid #2a3442}
html body #pick[data-skin="options"] .pltabs span{background:transparent!important;border:0!important;color:#8aa0b8!important;box-shadow:none!important;border-radius:9px!important}
html body #pick[data-skin="options"] .pltabs span.on{background:linear-gradient(180deg,#5ae6ff,#1aa0d8)!important;color:#06202c!important;font-weight:800}
html body #pick[data-skin="options"] .prow{background:linear-gradient(180deg,#2c3440,#222832)!important;border:1px solid #3a4656!important;color:#e6eef8!important;border-radius:12px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)!important}
html body #pick[data-skin="options"] .prow small{color:#8aa0b8!important}
html body #pick[data-skin="options"] #pBack,html body #pick[data-skin="options"] #plPager button{background:linear-gradient(180deg,#4a5464,#2a323e)!important;color:#bff4ff!important;border:1px solid #5ae6ff!important;box-shadow:0 2px 0 #06090e!important}
/* ===== SUCCÈS : vitrine ===== */
html body #pick[data-skin="succes"] .panel{background:radial-gradient(ellipse at 50% 0%,rgba(255,230,150,.18),transparent 60%),repeating-linear-gradient(0deg,rgba(0,0,0,.06) 0 2px,transparent 2px 4px),linear-gradient(180deg,#1f4a32,#0f2a1c)!important;
 border:5px solid #8a5a22!important;outline:2px solid #e0b050!important;outline-offset:-10px!important;border-radius:14px!important}
html body #pick[data-skin="succes"] #pTitle{color:#ffe08a!important;text-shadow:0 2px 0 #3a2406!important}
html body #pick[data-skin="succes"] #pTitle::before{content:'🏆 '}
html body #pick[data-skin="succes"] .prow{background:linear-gradient(180deg,#3a3a3a,#262626)!important;border:2px solid #5a5a5a!important;color:#b8b8b8!important;border-radius:8px!important;box-shadow:inset 0 0 0 2px #1a1a1a!important}
html body #pick[data-skin="succes"] .prow:has(b[style*="ffd84a"]){background:linear-gradient(180deg,#f6d878,#c8962a)!important;border-color:#7a4a06!important;color:#3a2406!important;box-shadow:inset 0 0 0 2px #fff0b8,0 0 12px rgba(255,210,90,.4)!important}
html body #pick[data-skin="succes"] .prow:has(b[style*="ffd84a"]) b{color:#3a1a00!important}
html body #pick[data-skin="succes"] .prow:has(b[style*="ffd84a"]) small{color:#5a3a10!important}
html body #pick[data-skin="succes"] #pBack,html body #pick[data-skin="succes"] #plPager button{background:linear-gradient(180deg,#ffe066,#c8902a)!important;color:#3a1a00!important;border:2px solid #6a4006!important}
/* ===== BOUTIQUES : comptoir à auvent ===== */
html body #pick[data-skin="boutique"] .panel{--a1:#d8232a;--a2:#fff4e8;--fond:#fff8ec;--enc:#3a1a10;padding-top:40px!important;background:linear-gradient(180deg,var(--fond),#f0e2c8)!important;border:3px solid var(--enc)!important;outline:none!important;border-radius:16px!important;color:var(--enc)!important}
html body #pick[data-skin="boutique"] .panel::before{content:'';position:absolute;left:-3px;right:-3px;top:-3px;height:34px;border-radius:16px 16px 0 0;
 background:repeating-linear-gradient(90deg,var(--a1) 0 22px,var(--a2) 22px 44px);border:3px solid var(--enc);border-bottom:0;
 -webkit-mask:radial-gradient(circle at 11px 100%,transparent 9px,#000 9.5px) 0 0/22px 100% repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - 9px) no-repeat;mask:radial-gradient(circle at 11px 100%,transparent 9px,#000 9.5px) 0 0/22px 100% repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - 9px) no-repeat}
html body #pick[data-skin="boutique"] #pTitle{color:var(--enc)!important;text-shadow:none!important}
html body #pick[data-skin="boutique"] .prow{background:#fffdf8!important;border:2px solid #d8c4a0!important;color:var(--enc)!important;border-radius:12px!important;box-shadow:0 2px 0 rgba(90,60,30,.25)!important}
html body #pick[data-skin="boutique"] .prow small{color:#7a5a3a!important}html body #pick[data-skin="boutique"] .prow b{color:var(--enc)!important}
html body #pick[data-skin="boutique"] .pltabs span{background:#fff!important;color:var(--enc)!important;border:2px solid #d8c4a0!important;box-shadow:none!important}
html body #pick[data-skin="boutique"] .pltabs span.on{background:var(--a1)!important;color:#fff!important;border-color:var(--enc)!important}
html body #pick[data-skin="boutique"] #pBack,html body #pick[data-skin="boutique"] #plPager button{background:var(--a1)!important;color:#fff!important;border:2px solid var(--enc)!important;box-shadow:0 3px 0 var(--enc)!important}
html body #pick[data-shop="pharma"] .panel{--a1:#1f9a5a;--a2:#f2fff6;--fond:#f6fffa;--enc:#0c3a22}
html body #pick[data-shop="frit"] .panel{--a1:#e8b020;--a2:#c8302a;--fond:#fffaf0;--enc:#3a1a06}
html body #pick[data-shop="nuit"] .panel{--a1:#6a3ab8;--a2:#1a1424;--fond:#2a2238;--enc:#0a0612;color:#efe8ff!important;background:linear-gradient(180deg,#2e2640,#18121f)!important}
html body #pick[data-shop="nuit"] #pTitle{color:#e8d8ff!important}html body #pick[data-shop="nuit"] .prow{background:#3a2f55!important;border-color:#6a5a9a!important;color:#efe8ff!important}
html body #pick[data-shop="nuit"] .prow b{color:#fff!important}html body #pick[data-shop="nuit"] .prow small{color:#c8b8e8!important}
html body #pick[data-shop="ranch"] .panel{--a1:#3a8a3a;--a2:#f4e4c4;--fond:#f4e8cc;--enc:#3a2614}
/* ===== LABO ===== */
html body #pick[data-skin="labo"] .panel{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='48'%3E%3Cpath d='M14 0l14 8v16l-14 8-14-8V8z' fill='none' stroke='%2300a8a8' stroke-opacity='.12'/%3E%3C/svg%3E"),linear-gradient(180deg,#f4fbfb,#d8eef0)!important;
 border:3px solid #0a4a52!important;outline:2px solid rgba(0,168,168,.35)!important;outline-offset:-8px!important;color:#0a2a30!important;border-radius:18px!important}
html body #pick[data-skin="labo"] #pTitle{color:#0a5a62!important;text-shadow:none!important}
html body #pick[data-skin="labo"] .prow{background:#ffffff!important;border:2px solid #7ac8cc!important;color:#0a2a30!important;border-radius:12px!important;box-shadow:0 2px 0 rgba(10,74,82,.3)!important}
html body #pick[data-skin="labo"] .prow small{color:#3a6a70!important}html body #pick[data-skin="labo"] .prow b{color:#06343a!important}
html body #pick[data-skin="labo"] #pBack,html body #pick[data-skin="labo"] #plPager button{background:linear-gradient(180deg,#1ac8c8,#0a8a92)!important;color:#fff!important;border:2px solid #0a4a52!important;box-shadow:0 3px 0 #06343a!important}
/* ===== FERME (couveuse) ===== */
html body #pick[data-skin="ferme"] .panel{background:linear-gradient(180deg,#f4e4c4,#e2cc9e)!important;border:3px solid #6a4a22!important;outline:2px dashed rgba(120,80,30,.4)!important;outline-offset:-8px!important;color:#3a2614!important}
html body #pick[data-skin="ferme"] #pTitle{color:#5a2a0a!important;text-shadow:none!important}
html body #pick[data-skin="ferme"] .prow{background:#fffaf0!important;border:2px solid #c8a870!important;color:#3a2614!important}
html body #pick[data-skin="ferme"] .prow small{color:#7a5a30!important}html body #pick[data-skin="ferme"] .prow b{color:#3a1a06!important}
html body #pick[data-skin="ferme"] #pBack{background:linear-gradient(180deg,#8a6038,#5a3a1c)!important;color:#ffe9c0!important;border:2px solid #3a2410!important}
/* ===== JOURNAL : carnet à spirale ===== */
html body #qOv .panel.qp{background:linear-gradient(90deg,transparent 30px,rgba(220,60,60,.55) 30px 32px,transparent 32px),repeating-linear-gradient(180deg,transparent 0 23px,rgba(70,120,200,.28) 23px 24px),#fbf7ea!important;
 color:#1a2a5a!important;border:2px solid #b8ab88!important;outline:none!important;border-radius:6px 14px 14px 6px!important;padding-left:40px!important;box-shadow:0 14px 34px rgba(0,0,0,.6),inset 6px 0 10px rgba(0,0,0,.08)!important}
html body #qOv .panel.qp::before{content:'';position:absolute;left:6px;top:14px;bottom:14px;width:16px;background:radial-gradient(circle at 8px 8px,#2a2a2a 0 4px,#9a9a9a 4.5px 6px,transparent 6.5px) 0 0/16px 24px repeat-y}
html body #qOv .panel.qp{position:relative}
html body #qOv .qh{color:#b8202a!important;text-shadow:none!important;font-family:'Fredoka',cursive}
html body #qOv .qmain{background:rgba(255,236,150,.55)!important;border:2px dashed #c8902a!important;color:#1a2a5a!important;box-shadow:none!important}
html body #qOv .qmain .qtag{color:#b8202a!important}html body #qOv .qmain .qtxt{color:#0a1a4a!important}html body #qOv .qmeta span{color:#3a4a7a!important}
html body #qOv .qst{color:#3a4a7a!important}html body #qOv .qst small{color:#6a7aa0!important}
html body #qOv .qc{background:transparent!important;border:0!important;border-bottom:1px solid rgba(70,120,200,.3)!important;border-radius:0!important;color:#1a2a5a!important;box-shadow:none!important}
html body #qOv .qc b{color:#0a1a4a!important}html body #qOv .qc small{color:#4a5a8a!important}
html body #qOv .qc.ok{text-decoration:line-through;text-decoration-color:rgba(184,32,42,.6);opacity:.7}
html body #qOv .btn{background:linear-gradient(180deg,#3a5ab8,#1a3a8a)!important;color:#fff!important;border:2px solid #0a1a4a!important;box-shadow:0 3px 0 #0a1430!important}
`;document.head.appendChild(st)}
