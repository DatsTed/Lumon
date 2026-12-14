/* ---- v3.4 : PC Wagner en boîtes (inspiré de l'écran des boîtes des jeux Pokémon récents) ----
   Équipe (6 cases) + boîte de 30 cases (6 × 5) qu'on feuillette ‹ Boîte N › + fiche lisible du Lumon touché.
   Toucher un Lumon = le voir. « Déplacer » puis toucher une case = le poser (échange si la case est prise).
   S.box reste une liste simple : la boîte N affiche S.box[30·(N−1) … 30·N−1]. Rien ne défile, tout tient sur l'écran. */
const PCB={page:0,sel:null,move:false,filt:null,res:null,msgT:0};
const PCB_N=30;
function pcbBoxes(){return Math.max(2,Math.ceil((boxOf().length+1)/PCB_N))}
function pcbGet(s){if(!s)return null;return s.w==='p'?S.party[s.i]||null:boxOf()[s.i]||null}
function pcbIsLaika(m){return !!m&&String(m.sp).startsWith('laik')}
function pcbMsg(t,bad){const el=$('pcbMsg');if(!el)return;el.textContent=t;el.className=bad?'bad':'';clearTimeout(PCB.msgT);PCB.msgT=setTimeout(()=>{if(el.isConnected){el.textContent=PCB.move?'Touche la case où poser ce Lumon.':'Touche un Lumon pour voir sa fiche.';el.className=''}},2600)}
function pcbIcon(m,cls=''){return m?`<span class="pcbIc ${cls}" data-ic="${m.sp}" data-fm="${m.form||''}"></span>`:''}
function pcbFill(root){const els=[...root.querySelectorAll('.pcbIc[data-ic]')];let i=0;const step=()=>{const t0=performance.now();while(i<els.length&&performance.now()-t0<20){const el=els[i++];if(!el.isConnected||el.firstChild)continue;
  const sp=el.dataset.ic,ic=SP[sp]?monIcon(sp,el.dataset.fm||undefined):null;el.innerHTML=ic?`<img src="${ic[0]}" alt="">`:`<i style="background:${SP[sp]?TC[SP[sp].t[0]]:'#555'}"></i>`}if(i<els.length)setTimeout(step,16)};step()}
function pcbMatch(m){if(!PCB.filt||!m)return true;try{return typesOf(m).includes(PCB.filt)}catch(e){return true}}
function pcbCell(w,i,m){const on=PCB.sel&&PCB.sel.w===w&&PCB.sel.i===i,dim=m&&!pcbMatch(m);
 return `<div class="pcbC${m?'':' vide'}${on?' on':''}${dim?' dim':''}${m&&m.shiny?' shiny':''}" data-w="${w}" data-i="${i}">${on?'<b class="pcbV">✔</b>':''}${pcbIcon(m)}${m&&w==='p'?`<small>N.${m.lv}</small>`:''}</div>`}
function pcbDetail(m){if(!m)return `<div class="pcbVide">Touche un Lumon de ton équipe ou de la boîte.<br><small>« Déplacer » puis une case pour le ranger, le sortir ou l'échanger.</small></div>`;
 ensureGenes(m);calc(m);const s=SP[m.sp],nt=NAT[m.nat]||NAT[0],vals=[m.mhp,m.atk,m.def,m.spd],ivSum=m.iv.reduce((a,b)=>a+b,0),st=Math.round(ivSum/124*5),r=m.mhp?m.hp/m.mhp:0;
 const no=(DEX.indexOf(m.sp)+1)||0,max=Math.max(...vals,1);
 let h=`<div class="pcbTop">${pcbIcon(m,'big')}<div class="pcbId"><div class="pcbNm">${nm(m)}${GSYM(m)}${m.shiny?' <span title="chromatique">✦</span>':''}</div>
  <div class="pcbSub">${no?`N°${String(no).padStart(3,'0')} · `:''}N.${m.lv} ${typH(typesOf(m))}</div>
  <div class="pcbHp"><div class="bar"><i style="width:${r*100}%;background:${hpCol(r)}"></i></div><span>${m.hp}/${m.mhp} PV</span></div></div></div>
 <div class="pcbNat">Caractère <b>${nt[0]}</b> · Potentiel <span class="pcbSt">${'★'.repeat(st)}${'☆'.repeat(5-st)}</span></div><div class="pcbStats">`;
 vals.forEach((v,i)=>{const g=ivGrade(m.iv[i]),up=i===nt[1],dn=i===nt[2];
  h+=`<div class="pcbS"><span class="l${up?' up':dn?' dn':''}">${STATN[i]}${up?' ▲':dn?' ▼':''}</span><b>${v}</b><div class="bar"><i style="width:${Math.round(v/max*100)}%;background:${g[1]}"></i></div><em style="color:${g[1]}">${g[0]}</em></div>`});
 h+=`</div><div class="pcbMv">${(m.moves||[]).map(x=>MV[x.id]?`<span style="border-color:${TC[MV[x.id].t]}">${MV[x.id].n}</span>`:'').join('')}</div>`;return h}
function pcbRender(){const O=$('pcbOv');if(!O)return;const P=PCB,n=pcbBoxes();P.page=Math.max(0,Math.min(P.page,n-1));const B0=P.page*PCB_N,bx=boxOf();
 const nb=bx.slice(B0,B0+PCB_N).length,sel=pcbGet(P.sel);
 let team='';for(let i=0;i<6;i++)team+=pcbCell('p',i,S.party[i]);
 let grid='';for(let k=0;k<PCB_N;k++)grid+=pcbCell('b',B0+k,bx[B0+k]);
 const types=[...new Set([...S.party,...bx].flatMap(m=>{try{return typesOf(m)}catch(e){return[]}}))];
 O.innerHTML=`<div class="pcbWrap${P.move?' move':''}">
  <div class="pcbHead"><b>PC Wagner</b><span class="pcbNav"><button id="pcbPrev">‹</button><span>Boîte ${P.page+1} · ${nb}/${PCB_N}</span><button id="pcbNext">›</button></span><button id="pcX" class="pcbX">✕</button></div>
  <div class="pcbTeamL">Équipe ${S.party.length}/6</div><div class="pcbTeam">${team}</div>
  <div class="pcbGrid">${grid}</div>
  <div class="pcbDet">${pcbDetail(sel)}</div>
  <div id="pcbMsg">${P.move?'Touche la case où poser ce Lumon.':'Touche un Lumon pour voir sa fiche.'}</div>
  <div class="pcbAct"><button id="pcbMove"${sel?'':' disabled'}>${P.move?'Annuler':'Déplacer'}</button><button id="pcbFiche"${sel?'':' disabled'}>Fiche</button>
   <button id="pcbFilt">${P.filt?P.filt:'Type : tous'}</button><button id="pcbSort">Trier</button></div></div>`;
 O.querySelectorAll('.pcbC').forEach(c=>c.onclick=()=>pcbTap(c.dataset.w,+c.dataset.i));
 $('pcbPrev').onclick=()=>{P.page=(P.page-1+n)%n;sfx(700,.04,'square',.04);pcbRender()};$('pcbNext').onclick=()=>{P.page=(P.page+1)%n;sfx(760,.04,'square',.04);pcbRender()};
 $('pcX').onclick=()=>{if(P.res){const r=P.res;P.res=null;O.classList.remove('show');r()}};
 $('pcbMove').onclick=()=>{if(!pcbGet(P.sel))return;P.move=!P.move;sfx(P.move?880:520,.05,'triangle',.06);pcbRender()};
 $('pcbFiche').onclick=async()=>{const m=pcbGet(P.sel);if(!m)return;O.classList.add('behind');try{await statScreen(m,false)}catch(e){}O.classList.remove('behind');pcbRender()};
 $('pcbFilt').onclick=()=>{const L=[null,...types];P.filt=L[(L.indexOf(P.filt)+1)%L.length];pcbRender()};
 $('pcbSort').onclick=()=>{const di=m=>{const k=DEX.indexOf(m.sp);return k<0?9999:k};bx.sort((a,b)=>di(a)-di(b)||b.lv-a.lv);P.sel=null;P.move=false;sfx(980,.06,'triangle',.06);pcbRender();pcbMsg('Boîtes triées par numéro du Lumidex.')};
 pcbFill(O)}
function pcbTap(w,i){const P=PCB,m=w==='p'?S.party[i]:boxOf()[i];
 if(!P.move){if(!m){P.sel=null;pcbRender();return}P.sel={w,i};sfx(1046,.03,'square',.04);pcbRender();return}
 const s=P.sel,a=pcbGet(s);if(!a){P.move=false;pcbRender();return}
 if(s.w===w&&s.i===i){P.move=false;pcbRender();return}
 const bx=boxOf(),pa=S.party;
 // Laïka ne va jamais au PC (ni par dépôt, ni par échange)
 if((s.w==='p'&&w==='b'&&pcbIsLaika(a))||(s.w==='b'&&w==='p'&&pcbIsLaika(m))){pcbMsg("Laïka refuse catégoriquement d'entrer dans un PC.",true);sfx(220,.12,'square',.06);return}
 if(s.w==='p'&&w==='p'){if(!m){pa.splice(s.i,1);pa.push(a);P.sel={w:'p',i:pa.length-1}}else{pa[s.i]=m;pa[i]=a;P.sel={w,i}}}
 else if(s.w==='p'&&w==='b'){if(m){pa[s.i]=m;bx[i]=a;P.sel={w,i}}else{if(pa.length<=1){pcbMsg('Il faut garder au moins un Lumon dans ton équipe.',true);return}pa.splice(s.i,1);bx.push(a);P.sel={w:'b',i:bx.length-1}}toast('team',`${nm(a)} est rangé au PC`)}
 else if(s.w==='b'&&w==='p'){if(m){pa[i]=a;bx[s.i]=m}else{bx.splice(s.i,1);pa.push(a);i=pa.length-1}P.sel={w:'p',i};toast('team',`${nm(a)} rejoint ton équipe`)}
 else{if(m){bx[s.i]=m;bx[i]=a;P.sel={w,i}}else{bx.splice(s.i,1);bx.push(a);P.sel={w:'b',i:bx.length-1}}}
 P.move=false;sfx(1320,.06,'triangle',.07);try{refreshFollower()}catch(e){}
 // la boîte suit le Lumon déplacé
 if(P.sel.w==='b')P.page=Math.floor(P.sel.i/PCB_N);pcbRender()}
function pcBoxScreen(){return new Promise(res=>{let O=$('pcbOv');if(!O){O=document.createElement('div');O.id='pcbOv';O.className='ov';document.body.appendChild(O)}
 Object.assign(PCB,{sel:S.party.length?{w:'p',i:0}:null,move:false,filt:null,res:()=>{try{refreshFollower()}catch(e){}res()}});
 const last=boxOf().length?Math.floor((boxOf().length-1)/PCB_N):0;PCB.page=Math.min(PCB.page,last+1);pcbRender();O.classList.add('show')})}
{const st=document.createElement('style');st.textContent=`
#pcbOv{position:fixed;inset:0;z-index:35;display:none;align-items:center;justify-content:center;background:rgba(10,6,4,.78)}
#pcbOv.show{display:flex}#pcbOv.behind{visibility:hidden}
.pcbWrap{box-sizing:border-box;width:min(98vw,430px);max-height:98vh;display:grid;grid-template-columns:1fr;gap:5px;padding:9px 9px 10px;color:#f6ead2;
 background:var(--tissu,none),linear-gradient(180deg,#5a3c22,#3a2614);border:3px solid #24160b;border-radius:16px;outline:2px dashed rgba(255,220,160,.35);outline-offset:-8px;box-shadow:0 10px 30px rgba(0,0,0,.6);font-size:13px}
.pcbHead{display:flex;align-items:center;gap:6px}.pcbHead>b{font-size:16px;color:#ffd84a;text-shadow:0 1px 0 #000}
.pcbNav{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(180deg,#f4e4c4,#d9c29a);color:#3a2614;border-radius:20px;padding:2px 4px;font-weight:800}
.pcbNav button,.pcbX{border:0;background:#3a2614;color:#ffd84a;border-radius:50%;width:30px;height:30px;font-size:18px;font-weight:900;line-height:1}
.pcbX{background:#6a2a1a;color:#fff}
.pcbTeamL{font-size:11px;color:#e0c79a;letter-spacing:.5px;text-transform:uppercase}
.pcbTeam{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
.pcbGrid{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;padding:5px;border-radius:10px;background:linear-gradient(180deg,#f3e6cc,#e2cfa6);box-shadow:inset 0 2px 6px rgba(0,0,0,.35)}
.pcbC{position:relative;aspect-ratio:1;border-radius:8px;background:rgba(255,255,255,.55);border:2px solid rgba(90,60,30,.25);display:flex;align-items:center;justify-content:center;overflow:hidden}
.pcbTeam .pcbC{background:linear-gradient(180deg,#fbf3e2,#e8d6b2);border-color:#8a5a2a}
.pcbC.vide{background:rgba(255,255,255,.22)}.pcbTeam .pcbC.vide{background:rgba(0,0,0,.18);border-style:dashed}
.pcbC.on{border-color:#ffb020;box-shadow:0 0 0 2px #ffd84a,0 0 10px #ffd84a}.pcbC.dim{opacity:.28}.pcbC.shiny::after{content:'✦';position:absolute;right:2px;top:0;color:#e0a020;font-size:11px}
.move .pcbC.vide,.move .pcbC:not(.on){animation:pcbP 1s ease-in-out infinite alternate}@keyframes pcbP{to{border-color:#ffd84a}}
.pcbC small{position:absolute;bottom:0;left:0;right:0;font-size:9px;font-weight:800;color:#3a2614;text-align:center;background:rgba(255,255,255,.6)}
.pcbV{position:absolute;top:-1px;left:2px;color:#e0402a;font-size:12px;z-index:2}
.pcbIc{width:100%;height:100%;display:flex;align-items:center;justify-content:center}.pcbIc img{width:100%;height:100%;object-fit:contain}.pcbIc i{width:46%;height:46%;border-radius:50%}
.pcbIc.big{width:64px;height:64px;flex:none;background:radial-gradient(circle,#fff6e0,#d9c29a);border-radius:50%;border:2px solid #8a5a2a}
.pcbDet{background:linear-gradient(180deg,#2c1c10,#1e130a);border:2px solid #8a5a2a;border-radius:12px;padding:7px 9px;min-height:150px}
.pcbVide{color:#cdb48a;text-align:center;padding:24px 6px;line-height:1.5}
.pcbTop{display:flex;gap:9px;align-items:center}.pcbId{flex:1;min-width:0}.pcbNm{font-size:16px;font-weight:800;color:#fff3d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pcbSub{font-size:12px;color:#e0c79a}.pcbHp{display:flex;align-items:center;gap:6px;font-size:11px;color:#cdb48a}.pcbHp .bar{flex:1;margin:0}
.pcbNat{font-size:12px;color:#cdb48a;margin:5px 0 3px}.pcbNat b{color:#ffd84a}.pcbSt{color:#ffd84a;letter-spacing:1px}
.pcbStats{display:grid;gap:2px}.pcbS{display:grid;grid-template-columns:70px 32px 1fr 74px;align-items:center;gap:5px;font-size:12px}
.pcbS .l{color:#f6ead2}.pcbS .l.up{color:#3fe08a}.pcbS .l.dn{color:#ff8a8a}.pcbS b{text-align:right}.pcbS .bar{margin:0;height:7px}.pcbS em{font-style:normal;font-weight:700;font-size:11px;text-align:right}
.pcbMv{display:flex;flex-wrap:wrap;gap:3px;margin-top:5px}.pcbMv span{font-size:10.5px;padding:1px 6px;border-radius:9px;border:1.5px solid;background:rgba(255,255,255,.06)}
#pcbMsg{font-size:12px;text-align:center;color:#e0c79a;min-height:16px}#pcbMsg.bad{color:#ff9a7a;font-weight:700}
.pcbAct{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.pcbAct button{min-height:38px;border-radius:10px;border:2px solid #24160b;font-weight:800;font-size:13px;color:#2a1406;background:linear-gradient(180deg,#ffe066,#e0a020);box-shadow:0 3px 0 #6a3e06}
.pcbAct button:nth-child(n+3){background:linear-gradient(180deg,#6a4628,#3e2818);color:#ffd9a0}.pcbAct button:disabled{opacity:.4}
.move #pcbMove{background:linear-gradient(180deg,#ff9a7a,#d0502a);color:#fff}
@media (orientation:landscape){.pcbWrap{width:min(98vw,900px);grid-template-columns:150px 1fr 280px;grid-template-areas:"h h h" "tl g d" "t g d" "t g m" "t a a";align-items:start}
 .pcbHead{grid-area:h}.pcbTeamL{grid-area:tl}.pcbTeam{grid-area:t;grid-template-columns:1fr 1fr}.pcbGrid{grid-area:g}.pcbDet{grid-area:d}#pcbMsg{grid-area:m}.pcbAct{grid-area:a}}
@media (max-height:660px) and (orientation:portrait){.pcbWrap{gap:3px;padding:7px}.pcbDet{min-height:0;padding:5px 7px}.pcbIc.big{width:52px;height:52px}.pcbAct button{min-height:34px}}
`;document.head.appendChild(st)}
