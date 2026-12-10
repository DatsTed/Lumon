"""Test de la v2.7 : pas de météo en intérieur, cinématique du Fusionneur, scènes de quête, objets clés,
arrivées, fins de chapitre, nouveaux Lumons / œufs, barrière, retable, saut de joie, devlog.
Usage : python tools/test_v27.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

DLG = "(()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return true})()"
SPY = r"""()=>{window.__cn={};const w=n=>{const f=window[n];window[n]=function(...a){__cn[n]=(__cn[n]||0)+1;return f.apply(this,a)}};
 ['questCine','arrivalCine','chapterCine','monReveal','joyCine','gateCine','retableCine','kcardShow','qcardShow','fusionAwaken'].forEach(w)}"""
PROPRE = '()=>camMode==="follow"&&!CINE&&!CN.run&&!busy&&!document.getElementById("cnskip").classList.contains("on")'


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 720}, service_workers='block')
        g = partie(ctx, url)
        g.js('()=>{window.__auto=false}')
        g.js(SPY)
        libre = DLG + '&&' + g.libre()

        # --- 1. météo : rien en intérieur
        g.js('()=>{window.__dw=dayWeather;dayWeather=()=>"drache";runScript(async()=>{await goMap(CHARL,10,10,"down")})}'); g.attendre(libre, 60); g.p.clock.run_for(500)
        verif('dehors sous la drache : pluie visible', g.js('()=>ENV.rain.visible===true'))
        g.js('()=>{runScript(async()=>{await goMap(CENTRE,4,5,"up")})}'); g.attendre(libre, 60); g.p.clock.run_for(100)
        verif('dans la Maison des Lumons : plus de pluie dès l\'entrée', g.js('()=>ENV.rain.visible===false'))
        g.p.clock.run_for(4500)
        verif('… ni après la mise à jour de la météo, ni brume', g.js('()=>ENV.rain.visible===false&&scene.fog.near===28'))
        verif('… et le bruit de pluie est coupé (calcul de l’ambiance)', g.js('()=>!(cur&&!inDoorsNow())'))
        g.js('()=>{dayWeather=()=>"brume";runScript(async()=>{await goMap(LAB,4,4,"up")})}'); g.attendre(libre, 60); g.p.clock.run_for(4500)
        verif('labo de la Prof par temps de brume : pas de brouillard', g.js('()=>scene.fog.near===28&&ENV.rain.visible===false'))
        g.js('()=>{dayWeather=window.__dw}')

        # --- 2. réveil du Fusionneur
        g.js('()=>{Object.assign(F(),{badge1:1,profBadge:0,fusionOK:0,rap1:1});S.bag.sphereEclat=1;runScript(NPC.prof.talk)}')
        vu = g.attendre(DLG + '&&camMode==="cine"&&!!CINE&&window.__cn.fusionAwaken===1', 120)
        verif('Fusionneur : la cinématique démarre (bandes noires, caméra de cinéma)', vu)
        ok = g.attendre(libre, 400)
        verif('… et rend la main au joueur', ok and g.js(PROPRE), str(g.js(T.DIAG))[:300])
        verif('… Fusionneur allumé, Lumisphère d’Éclat donnée', g.js('()=>F().fusionOK===1&&F().sphereGiven===1&&!S.bag.sphereEclat'))
        verif('… et la suite de l’histoire a continué (Route 2 ouverte)', g.js('()=>F().north===1'))
        g.attendre(libre, 60)

        # --- 3. scène de quête quand l'objectif change
        g.p.clock.run_for(2000); n0 = g.js('()=>window.__cn.questCine||0')
        g.js('()=>{CN.q.length=0;CN.lastObj=objText();F().brux=1;setObj()}')
        g.attendre(DLG + '&&(window.__cn.questCine||0)>%d' % n0, 10); g.p.clock.run_for(400)
        verif('nouvelle quête : scène (caméra autour du joueur) + carte', g.js('()=>(window.__cn.questCine||0)>%d&&document.getElementById("qcard").classList.contains("on")' % n0),
              g.js('()=>[objText(),CN.q.length,JSON.stringify(window.__cn)]'))
        verif('… carte : quête accomplie barrée puis nouvelle quête', g.js('()=>/Quête accomplie/.test(qcard.textContent)&&/Nouvelle quête/.test(qcard.textContent)&&/Nour/.test(qcard.textContent)'))
        g.attendre(libre, 60)
        verif('… puis rend la main', g.js(PROPRE))
        n1 = g.js('()=>window.__cn.questCine||0')
        g.js('()=>{F().hired=1;F().trial=1;setObj();F().trial=2;setObj()}'); g.p.clock.run_for(1500)
        nq = g.js('()=>window.__cn.questCine||0')
        g.attendre(libre, 60)
        g.js('()=>{F().trial=3;setObj()}'); g.p.clock.run_for(1500)
        verif('un simple compteur (service 2 → 3) ne relance pas de scène', g.js('()=>(window.__cn.questCine||0)')== nq and nq <= n1 + 1, '%d %d %d' % (n1, nq, g.js('()=>window.__cn.questCine||0')))
        g.attendre(libre, 60)

        # --- 4. objet clé : carte dorée
        g.js('()=>{S.bag.invitation=1}'); g.p.clock.run_for(700)
        verif('objet clé reçu : carte « Objet important »', g.js('()=>document.getElementById("kcard").classList.contains("on")&&/Invitation au Gala/.test(kcard.textContent)'))
        g.p.clock.run_for(4000)

        # --- 5. grands moments (bannières)
        def moment(nom, code, cle, attente=30, aller=None):
            g.attendre(libre, 60)
            if aller:
                g.js('()=>{runScript(async()=>{%s})}' % aller); g.attendre(libre, 60); g.p.clock.run_for(300); g.attendre(libre, 60)
            g.js('()=>{CN.q.length=0}'); g.attendre(libre, 30)
            g.js('()=>{F().cnSeen={};window.__fin=0;runScript(async()=>{%s;window.__fin=1})}' % code)
            g.p.clock.run_for(900)
            vu = g.js('()=>camMode==="cine"&&(window.__cn["%s"]||0)>0' % cle)
            ok = g.attendre('window.__fin===1&&' + libre, attente)
            verif(nom, vu and ok and g.js(PROPRE), str(g.js('()=>[camMode,JSON.stringify(window.__cn)]')))
        moment('arrivée à Namuroc : survol de la ville', 'await banner("Namuroc","Capitale",2600)', 'arrivalCine', aller='gotoMap(NAMU,10,10,"down")')
        g.js('()=>{window.__cn.arrivalCine=0;F().cnSeen={Namuroc:1}}')
        g.js('()=>{runScript(async()=>{await banner("Namuroc","x",800)})}'); g.attendre(libre, 20)
        verif('… une seule fois par lieu', g.js('()=>(window.__cn.arrivalCine||0)===0'))
        moment('fin de chapitre : la caméra s’élève', 'await banner("Chapitre 6 terminé","test",2400)', 'chapterCine')
        moment('un Lumon rejoint l’équipe : colonne de lumière', 'await banner("Escargolin rejoint ton équipe !","test",2600)', 'monReveal')
        verif('… le bon Lumon est reconnu', g.js('()=>cnSpecies("Escargolin rejoint ton équipe !")==="escargolin"&&cnSpecies("Iguanodor est ranimé !")==="iguanodor"'))
        moment('un œuf : colonne dorée', 'await banner("Tu as reçu un Œuf !","test",2400)', 'monReveal')
        moment('grand moment : saut de joie face caméra', 'await banner("Lumidex obtenu !","test",2000)', 'joyCine')
        moment('barrière de la mine qui se lève', 'await banner("Barrière ouverte !","test",2000)', 'gateCine', aller='gotoMap(ROUTE,11,3,"up")')
        verif('… la barrière reste cachée après', g.js('()=>ROUTE.gate.every(o=>!o.visible)'))
        moment('retable de Gandoux qui s’illumine', 'await banner("Le retable est complet !","test",2600)', 'retableCine', aller='gotoMap(GAND,21,6,"up")')

        # --- 6. passer une cinématique d'un toucher
        g.attendre(libre, 60)
        g.js('()=>{window.__fin=0;runScript(async()=>{await banner("Chapitre 7 terminé","test",2400);window.__fin=1})}'); g.p.clock.run_for(600)
        g.js('()=>document.getElementById("cnskip").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))'); g.p.clock.run_for(300)
        verif('toucher l’écran passe la scène tout de suite', g.js('()=>camMode==="follow"'))
        g.attendre(libre, 30)

        # --- 7. devlog
        g.js('()=>{localStorage.removeItem("lumons_devlog");runScript(devlogScreen)}'); g.p.clock.run_for(500)
        verif('devlog : v2.7 en premier, sans défilement', g.js('()=>{const o=document.querySelector("#dlOv .panel");return LUMONS_VER==="2.7"&&/Lumons v2.7/.test(o.textContent)&&/Fusionneur/.test(o.textContent)&&o.scrollHeight<=o.clientHeight+2&&o.getBoundingClientRect().bottom<=innerHeight}'),
              str(g.js('()=>{const o=document.querySelector("#dlOv .panel"),r=o.getBoundingClientRect();return[o.scrollHeight,o.clientHeight,r.top,r.bottom,o.textContent.slice(0,200)]}')))
        g.js('()=>document.getElementById("dlX").click()'); g.p.clock.run_for(300)
        err = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not err, str(err)[:400])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
