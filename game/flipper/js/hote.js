/* ===== Flipper Lumidex : le lien avec le jeu =====
   Le flipper tourne dans une iframe ouverte par game/js/systemes/flipper.js ; HOTE parle à l'objet LUMPIN du jeu (même origine) :
   Lumisphères (prix de la partie), vraies captures (quota du jour), œufs, euros des tickets, images des Lumons, sauvegarde.
   Ouvert seul (sans le jeu), le flipper tourne en démo (rien n'est donné, parties gratuites). */
'use strict';
const HOTE=(()=>{let L=null;try{L=(window.parent!==window&&window.parent.LUMPIN)||null}catch(e){}
 if(L)return{demo:false,
  charger(){const a=L.load();return a&&a.v===2?a:null},sauver(d){L.save(d)},
  billes(){return L.balls()},cout(){return L.costTxt()},payer(){return L.pay()},
  quota(){try{return L.quota()}catch(e){return{reste:1,max:3}}},
  capture(p){return L.capture(p)},oeuf(r){return L.palier(r)},argent(n){L.money(n)},
  icone(sp){try{return L.icon?L.icon(sp):null}catch(e){return null}},vu(sp){try{L.seen&&L.seen(sp)}catch(e){}},
  audio(){try{return L.audio()}catch(e){return{music:true,sfx:true}}},fin(r){L.end(r)},pret(w){try{L.ready&&L.ready(w)}catch(e){}},quitter(){L.close()}};
 const K='lumons_flipper2_demo';
 return{demo:true,
  charger(){try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}},sauver(d){try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}},
  billes(){return 99},cout(){return'gratuit (démo)'},payer(){return true},quota(){return{reste:3,max:3}},
  capture(p){return{name:(ESP[p.sp]?ESP[p.sp][0]:p.sp)+' (démo)'}},oeuf(){return{name:'Œuf (démo)'}},argent(){},icone(){return null},vu(){},
  audio(){return{music:true,sfx:true}},fin(){},pret(){},quitter(){location.reload()}}})();
