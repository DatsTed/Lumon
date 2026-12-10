"""Test de la v2.5 : Lumisphères, volume des voix, équipe sur un écran, échange unique + animation câble Link,
chat des dresseurs IA, Grotte de Han (lanterne, braseros, Docteur Ossa, fossile), légendaires, Hautes Fagnes,
mer du Nord en surf, flippers, quiz, devlog.
Usage : python tools/test_v25.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

NOSCROLL = '()=>{const L=document.getElementById("pList");L.querySelectorAll(".prow").forEach(r=>r.style.animation="none");const ok=L.scrollHeight<=L.clientHeight+2;L.querySelectorAll(".prow").forEach(r=>r.style.animation="");return ok}'
CHAT = "(()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const c=document.getElementById('iachat');return !!(c&&c.classList.contains('show'))})()"
DLG = "(()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return true})()"


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 720}, service_workers='block')
        g = partie(ctx, url)
        g.js('()=>{window.__auto=false;S.party.length=0;for(const[sp,lv,h]of[["laikamobile",90,"speculoos"],["drachon",90,"sirop"],["frituron",90,"sirop"],["atomax",90,"chips"],["chicorin",90,"spa"],["crevettor",90,"speculoos"]]){const m=mkMon(sp,lv);m.held=h;calc(m);m.hp=m.mhp;S.party.push(m)}refreshFollower();Object.assign(F(),{badge1:1,brux:1,bast:1,cote:1,north:1});S.money=1000}')

        # --- 1. Lumisphère : bouton blanc devant, couleurs du modèle
        r = g.js('()=>{const L=[],t0=tp;tp=function(par,geo,c,x,y,z,...a){L.push([c,z]);return t0.call(this,par,geo,c,x,y,z,...a)};try{lumiBall(.17,"superlumi")}finally{tp=t0}const white=L.filter(e=>e[0]==="#ffffff");return[white.length,+(Math.max(...white.map(e=>e[1]))/.17).toFixed(2),String(L[1][0]).replace("#","")]}')
        verif('Lumisphère : bouton blanc bien devant la bande', r[0] >= 2 and r[1] >= 1, str(r))
        verif('Lumisphère : couleurs propres au modèle (Super = bleu)', r[2] == '3a8ae8', str(r))

        # --- 2. volume des voix
        g.js('()=>{runScript(optionsMenu)}'); g.p.clock.run_for(500)
        g.js('()=>{const t=[...document.querySelectorAll("#plTabs span")].find(s=>s.textContent==="Voix");t&&t.click()}')
        verif('Options › Voix : « Volume des voix »', g.js('()=>[...document.querySelectorAll("#pList .prow")].some(r=>r.style.display!=="none"&&/Volume des voix/.test(r.textContent))'))
        g.js('()=>[...document.querySelectorAll("#pList .prow")].find(r=>/Volume des voix/.test(r.textContent)).click()'); g.p.clock.run_for(400)
        verif('… un toucher le baisse à 0 % puis il remonte par paliers', g.js('()=>OPT.vv===0'), str(g.js('()=>OPT.vv')))
        g.js('()=>[...document.querySelectorAll("#pList .prow")].find(r=>/Volume des voix/.test(r.textContent)).click()'); g.p.clock.run_for(400)
        verif('… 25 %', g.js('()=>OPT.vv===25'))
        g.js('()=>{OPT.vv=100;document.getElementById("pBack").click()}'); g.attendre(g.libre(), 20)
        verif('Options : « Notes de mise à jour » (devlog)', g.js('()=>typeof devlogScreen==="function"'))

        # --- 3. équipe : 6 Lumons avec objets, un seul écran, pas de pages
        g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(500)
        g.js('()=>document.querySelector("#pList .prow").click()'); g.p.clock.run_for(600)
        verif('équipe (écran de 720 px) : 6 Lumons sur un écran, sans flèches', g.js(NOSCROLL) and g.js('()=>!document.getElementById("plPager")&&[...document.querySelectorAll("#pList .prow")].filter(r=>r.style.display!=="none").length===6'),
              str(g.js('()=>{const L=document.getElementById("pList");return[L.className,L.scrollHeight,L.clientHeight]}')))
        g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(300)
        g.js('()=>document.getElementById("pBack").click()'); g.attendre(g.libre(), 20)

        # --- 4. échange avec un dresseur IA : un seul, pour toujours, avec l'animation câble Link
        g.js('()=>{const R=netR().v.margaux;R.met=1;R.troc=-1;window.__p0=S.party.map(m=>m.sp).join();runScript(()=>voyTalk("margaux"))}'); g.attendre(CHAT, 30)
        verif('chat IA : nouvelle fenêtre (portrait, couleur du Voyageur)', g.js('()=>{const p=document.querySelector("#iachat .panel");return p.classList.contains("ic")&&!!p.querySelector(".icav")}'))
        verif('chat IA : bouton « Un échange ? » tant qu\'on n\'a pas échangé', g.js('()=>[...document.querySelectorAll("#iaChips button")].some(b=>/échange/.test(b.textContent))'))
        g.js('()=>{document.getElementById("iaIn").value="On fait un échange ?";document.getElementById("iaForm").requestSubmit()}'); g.p.clock.run_for(800)
        verif('chat IA : bouton pour accepter l\'échange', g.js('()=>!!document.querySelector("#iaAct button")'))
        g.js('()=>document.querySelector("#iaAct button").click()'); g.p.clock.run_for(600)
        g.js('()=>{const r=[...document.querySelectorAll("#pList .prow")];r[1].click()}'); g.p.clock.run_for(700)
        verif('animation câble Link affichée pendant l\'échange', g.js('()=>document.getElementById("trOv").classList.contains("show")&&document.querySelectorAll("#trOv .gb").length===2'))
        g.attendre("!document.getElementById('trOv').classList.contains('show')&&" + DLG, 30)
        g.attendre(g.libre(), 30)
        verif('… l\'échange est fait (Drachon parti, nouveau Lumon reçu)', g.js('()=>S.party.map(m=>m.sp).join()!==window.__p0&&!S.party.some(m=>m.sp==="drachon")&&netR().v.margaux.troc!=null'), g.js('()=>S.party.map(m=>m.sp).join()'))
        g.js('()=>{runScript(()=>voyTalk("margaux"))}'); g.attendre(CHAT, 30)
        verif('… plus de bouton « Un échange ? » ensuite', g.js('()=>![...document.querySelectorAll("#iaChips button")].some(b=>/échange/.test(b.textContent))'))
        g.js('()=>{document.getElementById("iaIn").value="Allez, un autre échange ?";document.getElementById("iaForm").requestSubmit()}'); g.p.clock.run_for(800)
        verif('… et Margaux refuse un 2e échange', g.js('()=>!document.querySelector("#iaAct button")&&/déjà échangé/.test(document.getElementById("iaLog").textContent)'))
        g.js('()=>document.getElementById("iaX").click()'); g.attendre(g.libre(), 20)

        # --- 5. Grotte de Han : entrée, lanterne, braseros, Docteur Ossa, fossile
        g.js('()=>{S.party.forEach(m=>{m.lv=100;calc(m);m.hp=m.mhp});window.__auto=true;runScript(async()=>{await goMap(ROUTE7,17,2,"up")})}'); g.attendre(g.libre() + '&&cur===ROUTE7', 30)
        verif('Route 7 : entrée de la grotte (porte face au joueur)', g.js('()=>typeof ROUTE7.doors["17,1"]==="function"'))
        g.js('()=>{runScript(ROUTE7.doors["17,1"])}'); g.attendre(g.libre() + '&&cur===GROTTE', 30)
        verif('Grotte de Han : on y entre', g.js('()=>cur===GROTTE'))
        verif('galerie noire bloquée sans lanterne', g.js('()=>!walkable(GROTTE,16,5)&&!S.bag.lanterne'))
        g.js('()=>{runScript(()=>trainerSpot(GROTTE.trainers[0],1))}'); g.attendre('!B&&' + g.libre(), 200)
        verif('Kétosaure battu → Lanterne de mineur → la galerie s\'ouvre', g.js('()=>!!S.bag.lanterne&&walkable(GROTTE,16,5)'), str(g.js('()=>[S.bag.lanterne,F().ketoGh1]')))
        g.js('()=>{runScript(async()=>{await brasero("georges","Saint Georges")})}'); g.attendre(g.libre(), 20)
        verif('braseros : mauvais ordre → tout s\'éteint', g.js('()=>!F().brazOK&&(GROTTE.seq||[]).length===0'))
        g.js('()=>{runScript(async()=>{await brasero("dragon","Le Dragon");await brasero("chinchins","Les Chinchins");await brasero("georges","Saint Georges")})}'); g.attendre(g.libre(), 30)
        verif('braseros : Dragon, Chinchins, Saint Georges → le rocher roule', g.js('()=>F().brazOK===1&&walkable(GROTTE,24,16)&&!GROTTE.boulder.visible'))
        g.js('()=>{runScript(ossaTalk)}'); g.attendre('!B&&' + g.libre(), 300)
        verif('Docteur Ossa battu → Os de Bernissart', g.js('()=>F().ossa===1&&S.bag.osbernissart===1'), str(g.js('()=>[F().ossa,S.bag.osbernissart]')))
        g.js('()=>{runScript(dolloTalk)}'); g.attendre(g.libre(), 60)
        verif('Dollo ranime Iguanodor (N.30)', g.js('()=>[...S.party,...(S.box||[])].some(m=>m.sp==="iguanodor"&&m.lv===30)&&!S.bag.osbernissart&&F().fossil===1'))
        verif('Dollo parle des trois légendes (journal)', g.js('()=>F().legHint===1&&journal().some(q=>/Les trois légendes/.test(q.html))'))

        # --- 6. Lumeçon : l'antre, le combat, la capture
        g.js('()=>{runScript(async()=>{await goMap(GROTTE,24,17,"down");await GROTTE.steps["24,20"]()})}'); g.attendre(g.libre() + '&&cur===ANTRE', 30)
        verif('Antre du Lumeçon accessible après l\'énigme', g.js('()=>cur===ANTRE&&ANTRE.leg.r.g.visible'))
        g.js('()=>{window.__b=battle;battle=async cfg=>{window.__cfg=cfg;return"caught"};runScript(ANTRE.signs["6,3"])}'); g.attendre(g.libre(), 60)
        verif('Lumeçon : combat légendaire N.55 → capturé, il disparaît', g.js('()=>window.__cfg.wild.sp==="lumecon"&&window.__cfg.wild.lv===55&&F().legLumecon===1&&!ANTRE.leg.r.g.visible'))

        # --- 7. Hautes Fagnes : quiz du Signal de Botrange
        g.js('()=>{runScript(async()=>{await goMap(FAGNES,2,17,"up")})}'); g.attendre(g.libre() + '&&cur===FAGNES', 30)
        verif('Hautes Fagnes : on y arrive par la grotte', g.js('()=>cur===FAGNES'))
        g.js('()=>{window.__c=choose;window.__ans=[1];choose=async()=>window.__ans.shift()??0;runScript(botrangeQuiz)}'); g.attendre(g.libre(), 30)
        verif('quiz : mauvaise réponse → rien ne se passe', g.js('()=>!F().botOK&&!F().legBotrangel'))
        g.js('()=>{window.__ans=[0,1,1];runScript(botrangeQuiz)}'); g.attendre(g.libre(), 60)
        verif('quiz : 694 m, François et Marie, l\'hiver → Botrangel', g.js('()=>F().botOK===1&&window.__cfg.wild.sp==="botrangel"&&F().legBotrangel===1'))

        # --- 8. mer du Nord : Margot, surf, rencontres en mer, Wapperzee
        g.js('()=>{runScript(async()=>{await goMap(COTE,6,10,"up")})}'); g.attendre(g.libre() + '&&cur===COTE', 30)
        g.js('()=>{window.__ans=[0];const m=COTE.npcs.find(n=>n.x===6&&n.z===9);runScript(m.talk)}'); g.attendre(g.libre() + '&&cur===MER', 60)
        verif('Margot prête sa planche et emmène en mer', g.js('()=>cur===MER&&S.bag.planche===1'))
        g.js('()=>{runScript(async()=>{await player.step(17,20,6)})}'); g.p.clock.run_for(600)
        g.js('()=>{player.x=17;player.z=19;player.px=17;player.pz=19;MER.hook(17,19)}')
        verif('sur l\'eau : surf sur un Lumon Eau (modèle sous le joueur)', g.js('()=>SURFB.on&&!!SURFB.m&&player.b.inner.position.y>0.2'))
        verif('rencontres en mer sur l\'eau seulement', g.js('()=>GROTTE.wildTile(5,5)&&MER.wildTile(17,19)&&!MER.wildTile(17,21)&&MER.wildAt(0).length>3'))
        g.js('()=>{window.__ans=[1];runScript(wapperRiddle)}'); g.attendre(g.libre(), 60)
        verif('épave : tourner le dos au Lange Wapper → Wapperzee', g.js('()=>F().wapperOK===1&&window.__cfg.wild.sp==="wapperzee"&&F().legWapper===1'))
        verif('les 3 légendaires capturés (journal 3/3)', g.js('()=>legCount()===3&&journal().some(q=>/3\\/3/.test(q.html))'))
        g.js('()=>{runScript(async()=>{await MER.steps["17,23"]()})}'); g.attendre(g.libre() + '&&cur===COTE', 30)
        verif('retour sur la digue : plus de surf, Laïka revient', g.js('()=>!SURFB.on&&player.b.inner.position.y===0'))

        # --- 9. flippers dans les Maisons des Lumons, quiz de Lola
        verif('bornes de flipper dans 5 Maisons des Lumons', g.js('()=>[CENTREL,CENTREN,CENTREBA,CENTREG,CENTREC].filter(m=>Object.values(m.signs).includes(flipBorneLoin)).length===5'))
        g.js('()=>{const q=QUIZ;window.__ans=null;choose=async(n,t,o)=>{if(o[0]==="C\\u0027est parti !")return 0;const m=/Question \\d : (.*)$/.exec(t);const e=q.find(x=>x[0]===m[1]);return o.indexOf(e[1][e[2]])};window.__m0=S.money;runScript(quizTalk)}')
        g.attendre(g.libre(), 60)
        verif('quiz de Lola : 3 bonnes réponses → 300 € et 2 Méga Lumisphères', g.js('()=>S.money===window.__m0+300&&F().quizLast===3'), str(g.js('()=>[S.money,window.__m0,F().quizLast]')))
        g.js('()=>{runScript(quizTalk)}'); g.attendre(g.libre(), 20)
        verif('quiz : une seule partie par jour', g.js('()=>S.money===window.__m0+300'))
        g.js('()=>{choose=window.__c;battle=window.__b}')

        # --- 10. carte du monde, devlog
        verif('carte du monde : Grotte de Han, Hautes Fagnes, Mer du Nord', g.js('()=>["gh","hf","mn"].every(k=>WMN.some(n=>n.k===k))&&WML.every(([a,b])=>a>=0&&b>=0)'))
        g.js('()=>{localStorage.removeItem("lumons_devlog");runScript(devlogScreen)}'); g.p.clock.run_for(500)
        verif('devlog : version actuelle en premier, sans défilement', g.js('()=>{const o=document.querySelector("#dlOv .panel");return new RegExp("Lumons v"+LUMONS_VER).test(o.textContent)&&o.scrollHeight<=o.clientHeight+2&&o.getBoundingClientRect().bottom<=innerHeight}'), str(g.js('()=>{const o=document.querySelector("#dlOv .panel"),r=o.getBoundingClientRect();return[o.scrollHeight,o.clientHeight,r.top,r.bottom,innerHeight]}')))
        g.js('()=>document.querySelector("#dlOv [data-v=\'1\']").click()')
        verif('devlog : onglets des versions précédentes', g.js('()=>/Lumons v2.4|v2.4/.test(document.getElementById("dlOv").textContent)'))
        g.js('()=>document.getElementById("dlX").click()'); g.p.clock.run_for(300)
        verif('devlog : vu une fois → ne revient plus au lancement', g.js('()=>localStorage.getItem("lumons_devlog")===LUMONS_VER'))

        err = g.js('()=>__errs')
        verif('aucune erreur JavaScript', not err and not g.console, str(err[:3] + g.console[:3]))
        b.close()
    # --- 11. devlog affiché à l'écran titre d'une nouvelle version
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
        g = T.Partie(ctx, url, 'devlog')
        g.attendre('document.getElementById("bNew").style.display==="inline-block"', 60); g.p.clock.run_for(1200)
        verif('lancement : le devlog s\'affiche tout seul sur l\'écran titre', g.js('()=>document.getElementById("dlOv").classList.contains("show")&&document.getElementById("bLog").style.display!=="none"'))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
