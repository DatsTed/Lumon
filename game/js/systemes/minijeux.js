/* ---- v2.8.1 : mini-jeux jouables au doigt ----
   Les mini-jeux (séquence ADN de la fusion, grue du port, escalier de Bueren, joute d'échasses, pêche à la crevette)
   redessinaient toute leur fenêtre à chaque toucher, à chaque seconde, voire 20 fois par seconde :
   - l'animation d'ouverture de la fenêtre se rejouait à chaque fois (la fenêtre « s'ouvre et se ferme ») ;
   - un bouton remplacé entre l'appui et le relâchement du doigt ne reçoit pas le clic : la réponse était perdue.
   Ici, leur fenêtre ne remplace plus son contenu : elle met à jour sur place ce qui a changé (textes, styles, classes),
   les boutons restent les mêmes et le panneau ne rejoue plus son animation. */
function domMorph(cur,nxt){
 if(cur.nodeType!==nxt.nodeType||cur.nodeName!==nxt.nodeName){cur.replaceWith(nxt);return}
 if(cur.nodeType===3||cur.nodeType===8){if(cur.nodeValue!==nxt.nodeValue)cur.nodeValue=nxt.nodeValue;return}
 for(const a of[...cur.attributes])if(!nxt.hasAttribute(a.name))cur.removeAttribute(a.name);
 for(const a of[...nxt.attributes])if(cur.getAttribute(a.name)!==a.value)cur.setAttribute(a.name,a.value);
 const A=[...cur.childNodes],N=[...nxt.childNodes];
 for(let k=0;k<N.length;k++){if(k<A.length)domMorph(A[k],N[k]);else cur.appendChild(N[k])}
 for(let k=N.length;k<A.length;k++)A[k].remove()}
{const D=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 const morphOv=id=>{let ov=document.getElementById(id);if(!ov){ov=document.createElement('div');ov.id=id;ov.className='ov';document.body.appendChild(ov)}
  Object.defineProperty(ov,'innerHTML',{configurable:true,get(){return D.get.call(this)},set(h){
   if(!this.firstElementChild){D.set.call(this,h);return}const t=document.createElement('template');t.innerHTML=h;
   const A=[...this.childNodes],N=[...t.content.childNodes];for(let k=0;k<N.length;k++){if(k<A.length)domMorph(A[k],N[k]);else this.appendChild(N[k])}for(let k=N.length;k<A.length;k++)A[k].remove()}});
  // à chaque nouvelle ouverture, on repart d'une fenêtre vide (l'animation d'ouverture joue une fois)
  new MutationObserver(()=>{if(!ov.classList.contains('show'))D.set.call(ov,'')}).observe(ov,{attributes:true,attributeFilter:['class']})};
 ['dna','crane','stairs','joute','crevette'].forEach(morphOv)}
// mise en page figée : le chrono qui défile ne doit pas faire bouger les boutons sous le doigt
{const st=document.createElement('style');st.textContent=`#dna .dnah,#crane .dnah,#stairs .dnah,#joute .dnah,#crevette .dnah{font-variant-numeric:tabular-nums;min-height:3.2em;display:flex;align-items:center;justify-content:center}
#crane,#stairs,#joute,#crevette{z-index:28}
#dna .dnk,#crane .crc,#stairs .stf,#joute .jtb,#crevette .crv{touch-action:manipulation;user-select:none;-webkit-user-select:none}`;document.head.appendChild(st)}
