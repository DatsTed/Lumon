/* ===== Flipper Lumidex : sons =====
   Tout est synthétisé (WebAudio) : bruitages, jingles, et deux airs originaux en boucle, une fanfare de ducasse pour la table,
   un air en ré mineur plus pressé pendant les modes (le boss : le même, plus haut et plus vite). Réglages : ceux du jeu (Options). */
'use strict';
const SON=(()=>{
 let ctx=null,mg=null,sg=null,mus=false,pas=0,tNext=0,timer=null,opt={music:true,sfx:true};
 try{opt=HOTE.audio()||opt}catch(e){}
 function init(){if(ctx){if(ctx.state==='suspended')ctx.resume();return}
  try{ctx=new(window.AudioContext||window.webkitAudioContext)();mg=ctx.createGain();mg.gain.value=opt.music?.16:0;mg.connect(ctx.destination);
   sg=ctx.createGain();sg.gain.value=opt.sfx?.5:0;sg.connect(ctx.destination)}catch(e){ctx=null}}
 addEventListener('pointerdown',init,true);addEventListener('keydown',init,true);
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():ctx.resume()});
 const hz=n=>440*Math.pow(2,(n-69)/12);
 const NOTE={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
 const midi=s=>{const m=/^([A-G]#?)(\d)$/.exec(s);return m?12*(+m[2]+1)+NOTE[m[1]]:null};
 function ton(f,d,o={}){if(!ctx)return;const t=(o.t||ctx.currentTime),g=ctx.createGain(),os=ctx.createOscillator();os.type=o.type||'square';os.frequency.setValueAtTime(f,t);
  if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+d);if(o.vib){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=o.vib;lg.gain.value=f*.03;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+d)}
  const v=o.v==null?.3:o.v;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+d);os.connect(g);g.connect(o.dest||sg);os.start(t);os.stop(t+d+.02)}
 let bruitB=null;
 function bruit(d,o={}){if(!ctx)return;if(!bruitB){bruitB=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);const a=bruitB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const t=o.t||ctx.currentTime,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=bruitB;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1800,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+d);
  g.gain.setValueAtTime(o.v==null?.3:o.v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(o.dest||sg);s.start(t);s.stop(t+d+.02)}
 function suite(L,pas=.09,o={}){if(!ctx)return;const t0=ctx.currentTime;L.forEach((n,i)=>{if(n==null)return;const m=typeof n==='string'?midi(n):n;ton(hz(m),o.d||pas*1.6,{t:t0+i*pas,type:o.type||'square',v:o.v||.22})})}
 /* ---- musique ---- */
 const AIRS={
  table:{bpm:150,mel:'F5 - A5 C6 A5 - F5 - G5 - A5 A#5 A5 G5 F5 - E5 - G5 C6 A#5 A5 G5 - F5 A5 G5 E5 F5 - - -',bas:'F3 - C4 - F3 - C4 - C3 - G3 - C3 - A#3 - C3 - G3 - C3 - G3 - F3 - C4 - F3 C3 F3 -'},
  mode:{bpm:172,mel:'D5 F5 A5 F5 D5 F5 A5 D6 C6 A5 G5 A5 F5 - E5 - D5 F5 A5 F5 D5 F5 A5 C6 A#5 A5 G5 E5 D5 - - -',bas:'D3 D3 A3 D3 D3 D3 A3 D3 C3 C3 G3 C3 A2 A2 E3 A2 A#2 A#2 F3 A#2 A#2 A#2 F3 A#2 A2 A2 E3 A2 D3 - D3 -'}};
 for(const k in AIRS){const A=AIRS[k];A.m=A.mel.split(' ').map(midi);A.b=A.bas.split(' ').map(midi)}
 function airCourant(){const m=typeof J!=='undefined'&&J.mode;return m==='boss'?{A:AIRS.mode,tr:2,bpm:186}:m?{A:AIRS.mode,tr:0,bpm:172}:{A:AIRS.table,tr:0,bpm:150}}
 let air=null;
 function planif(){if(!ctx||!mus)return;while(tNext<ctx.currentTime+.12){if(pas%32===0||!air)air=airCourant();const{A,tr,bpm}=air,dt=60/bpm/2,i=pas%32;
   const m=A.m[i],b=A.b[i];if(m!=null)ton(hz(m+tr),dt*1.5,{t:tNext,type:'square',v:.16,dest:mg});if(b!=null)ton(hz(b+tr),dt*.9,{t:tNext,type:'triangle',v:.34,dest:mg});
   bruit(.03,{t:tNext,f:7000,v:i%2?.05:.09,dest:mg,type:'highpass'});if(i%4===0)ton(110,.12,{t:tNext,type:'sine',f2:40,v:.5,dest:mg});if(i%4===2)bruit(.09,{t:tNext,f:1500,v:.18,dest:mg});
   tNext+=dt;pas++}}
 function musique(on){init();mus=!!on&&opt.music;if(!ctx)return;if(mus){pas=0;air=null;tNext=ctx.currentTime+.05;if(!timer)timer=setInterval(planif,30)}else if(timer){clearInterval(timer);timer=null}}
 return{init,musique,
  bump:i=>{ton([660,784,880][i]||700,.09,{type:'square',v:.22,f2:([660,784,880][i]||700)*1.5});bruit(.04,{f:3000,v:.15})},
  sling:()=>{bruit(.07,{f:900,v:.3});ton(220,.06,{type:'square',v:.12})},
  toc:()=>bruit(.025,{f:600,v:.2}),
  couloir:()=>ton(988,.08,{type:'square',v:.2,f2:1480}),
  cible:()=>{ton(740,.07,{type:'square',v:.2});ton(1110,.07,{type:'square',v:.12,t:ctx&&ctx.currentTime+.05})},
  rampe:()=>{ton(300,.4,{type:'sawtooth',v:.15,f2:1100});bruit(.4,{f:600,f2:3000,v:.12})},
  boucle:()=>{bruit(.5,{f:400,f2:2500,v:.2});for(let i=0;i<6;i++)ctx&&bruit(.02,{t:ctx.currentTime+i*.05,f:5000,v:.12})},
  kot:()=>{ton(180,.25,{type:'sine',v:.4,f2:70});bruit(.08,{f:500,v:.25})},
  ejecte:()=>{ton(120,.12,{type:'sine',v:.4,f2:400});bruit(.06,{f:1200,v:.2})},
  slot:()=>{if(!ctx)return;for(let i=0;i<22;i++){const t=ctx.currentTime+Math.pow(i/22,1.6)*2.1;ton(1200+((i*7)%5)*120,.04,{t,type:'square',v:.12})}},
  tuile:()=>ton(1320,.12,{type:'triangle',v:.25,f2:1760}),
  frappe:()=>{bruit(.1,{f:800,v:.35});ton(1568,.18,{type:'square',v:.18})},
  xp:()=>{bruit(.08,{f:2500,v:.25});ton(1046,.15,{type:'triangle',v:.25,f2:2093})},
  wouf:()=>{if(!ctx)return;const t=ctx.currentTime;for(const d of[0,.16]){ton(320,.12,{t:t+d,type:'sawtooth',v:.3,f2:140});bruit(.1,{t:t+d,f:700,v:.25})}},
  lance:p=>{bruit(.25,{f:500,f2:2500,v:.3});ton(150,.3,{type:'sawtooth',v:.12,f2:300+600*p})},
  rate:()=>suite(['G4','F#4','F4','E4'],.22,{type:'sawtooth',d:.32,v:.16}),
  perdue:()=>suite(['C5','G4','E4','C4'],.12,{type:'triangle',v:.3}),
  sauve:()=>suite(['C5','E5','G5','C6'],.07,{type:'square'}),
  jingle:k=>{const J2={pret:['C6','E6','G6'],sphere:['G5','C6','E6','G6','C7'],capture:['A4','A4','C5','E5','A5'],devoile:['G5','B5','D6','G6'],attrape:['C5','C5','C5','G5',null,'E5','G5','C6'],
   evolue:['C5','D5','E5','F5','G5','A5','B5','C6','E6','G6','C7'],voyage:['F5','A5','C6','F6',null,'C6','F6'],boss:['C4','C#4','C4','F#3',null,'C4','C#4','G3'],slot:['C6','E6'],adresse:['E6','G6','C7','G6','C7'],
   fin:['G5','E5','C5','G4',null,'C5','E5','G5','C6']}[k];if(J2)suite(J2,k==='attrape'||k==='fin'?.13:.08,{type:k==='boss'?'sawtooth':'square'})}}})();
