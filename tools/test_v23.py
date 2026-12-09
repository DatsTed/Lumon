"""Test de la v2.3 : HUD (quête lisible, bouton Réseau, bouton balade en bas à droite et caché en combat),
menu Équipe et fiche redessinés, 3 emplacements de sauvegarde + sauvegarde auto.
Usage : python tools/test_v23.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

RECT = '(id)=>{const e=document.getElementById(id);const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom,getComputedStyle(e).display]}'


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
        g = partie(ctx, url)

        # --- 1. la quête : jamais sous la mini-carte ni sous le bouton Réseau, dépliable au toucher
        g.js('()=>{F().badge1=1;NET.dayT=0;objText=()=>"Retrouve Luciole au sommet du terril de Charleroc avant la tombée de la nuit, puis parle à Dolba sur la Grand-Place";setObj();document.getElementById("minimap").style.display="block"}')
        g.p.clock.run_for(6000)
        o, mm, nb = g.js(RECT, 'obj'), g.js(RECT, 'minimap'), g.js(RECT, 'netBtn')
        verif('quête repliée : à gauche de la mini-carte', o[2] <= 400 - 8 - 84 - 4, '%s' % o)
        verif('bouton Réseau ne cache plus la quête', nb[4] == 'none' or nb[0] >= o[2] or nb[1] >= o[3], '%s / %s' % (nb, o))
        verif('texte de la quête sur 2 lignes (pas coupé à 1)', o[3] - o[1] > 34, str(o))
        g.js('()=>document.getElementById("obj").click()')
        o2 = g.js(RECT, 'obj')
        verif('toucher la quête la déplie en entier', g.js('()=>document.getElementById("obj").classList.contains("open")') and o2[2] > o[2], str(o2))
        verif('quête dépliée au-dessus de la mini-carte', g.js('()=>+getComputedStyle(document.getElementById("obj")).zIndex>+getComputedStyle(document.getElementById("minimap")).zIndex'))
        g.p.clock.run_for(7500)
        verif('elle se replie toute seule', g.js('()=>!document.getElementById("obj").classList.contains("open")'))
        verif('toucher la quête ne fait pas bouger le joueur', g.js('()=>{const e=document.getElementById("obj"),r=e.getBoundingClientRect();return document.elementFromPoint(r.left+20,r.top+10).closest("#obj")===e}'))

        # --- 2. bouton balade : en bas à droite, caché en combat
        g.js('''()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null});let p=null;for(let z=ROUTE.H-2;z>0&&!p;z--)for(let x=1;x<ROUTE.W-1;x++)if(ROUTE.T[z][x]==="g"&&walkable(ROUTE,x,z)){p=[x,z];break}runScript(async()=>{await goMap(ROUTE,p[0],p[1],"up")})}''')
        g.attendre(g.libre() + '&&cur===ROUTE', 60); g.p.clock.run_for(800)
        a = g.js(RECT, 'awBtn')
        verif('bouton balade en bas à droite', a[4] == 'block' and a[2] > 330 and a[1] > 560, str(a))
        g.js('()=>{for(const e of ROUTE.wildAt(30))S.dex.caught[e[0]]=1;window.__auto=false;awStart();window.__awb=[];setInterval(()=>{if(B)window.__awb.push(document.getElementById("awBtn").style.display)},150)}')
        g.attendre('window.__awb.length>4', 400)
        verif('bouton balade caché pendant le combat', g.js('()=>window.__awb.every(d=>d==="none")'), str(g.js('()=>window.__awb.slice(0,5)')))
        g.attendre('!B&&' + g.libre(), 200); g.p.clock.run_for(400)
        verif('… et revient après le combat', g.js('()=>AW.on&&document.getElementById("awBtn").style.display==="block"'), str(g.js('()=>[AW.on,document.getElementById("awBtn").style.display]')))
        g.js('()=>{awStop();window.__auto=true}')

        # --- 3. menu Équipe et fiche
        g.js('()=>{S.party.length=0;for(const[sp,lv,h]of[["chicorin",22,"speculoos"],["frituron",30,null],["drachon",15,null]]){const m=mkMon(sp,lv);m.held=h;S.party.push(m)}S.party[1].hp=0;refreshFollower();window.__auto=false;runScript(openMenu)}')
        g.p.clock.run_for(600)
        verif('menu : tuile Sauvegardes', g.js('()=>[...document.querySelectorAll("#pList .prow")].some(r=>/Sauvegardes/.test(r.textContent))'))
        g.js('()=>document.querySelector("#pList .prow").click()'); g.p.clock.run_for(500)
        t = g.js('()=>[document.getElementById("pTitle").textContent,document.querySelectorAll("#pList .tm").length,document.querySelector(".tm-head").textContent,document.querySelector("#pList .prow").textContent.replace(/\\s+/g," ")]')
        verif('équipe : une carte par Lumon et un en-tête', t[0] == 'Ton équipe' and t[1] == 3 and '3/6' in t[2], str(t))
        verif('équipe : objet tenu écrit en clair + pastille', 'Tient Spéculoos' in t[3] and g.js('()=>!!document.querySelector("#pList .prow .tm-hold img")'), t[3])
        verif('équipe : K.O. et « En tête » visibles', g.js('()=>/K\\.O\\./.test(document.querySelectorAll("#pList .prow")[1].textContent)&&/En tête/.test(document.querySelectorAll("#pList .prow")[0].textContent)'))
        g.js('()=>document.querySelectorAll("#pList .prow")[0].click()'); g.p.clock.run_for(600)
        f = g.js('()=>[...document.querySelectorAll("#pList .fsec")].map(e=>e.textContent)')
        verif('fiche : sections Statistiques, Attaques, Objet tenu', f == ['Statistiques', 'Attaques', 'Objet tenu'], str(f))
        verif('fiche : objet tenu avec icône et effet', g.js('()=>{const h=document.querySelector(".heldBox");return !!h.querySelector(".hico img")&&/Spéculoos/.test(h.textContent)&&document.getElementById("stHeld").textContent==="Changer"}'))
        g.js('()=>document.getElementById("stHeld").click()'); g.p.clock.run_for(600)
        verif('fiche : « Changer » ouvre bien le choix de l\'objet', g.js('()=>/Objet tenu par/.test(document.getElementById("pTitle").textContent)'))
        g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
        g.js('()=>{window.__auto=true}')
        g.attendre(g.libre(), 60)

        # --- 4. sauvegardes : 3 emplacements + auto
        g.js('()=>{S.money=1234;window.__w=[cur.id,player.x,player.z];window.__auto=false;runScript(()=>saveScreen("jeu"))}')
        g.p.clock.run_for(500)
        verif('écran Sauvegardes : auto + 3 emplacements', g.js('()=>document.querySelectorAll("#svOv .svc").length===4&&document.querySelectorAll("#svOv .svc.empty").length===3'))
        g.js('()=>document.querySelector("#svOv [data-s=\'1\']").click()'); g.p.clock.run_for(300)
        verif('sauvegarder dans l\'emplacement 1', g.js('()=>!!slotGet(1)&&slotGet(1).S.money===1234&&document.querySelectorAll("#svOv .svc.empty").length===2'))
        g.js('()=>{S.money=1;document.querySelector("#svOv [data-s=\'1\']").click()}'); g.p.clock.run_for(200)
        verif('écraser demande une confirmation', g.js('()=>slotGet(1).S.money===1234&&/Sûr/.test(document.querySelector("#svOv [data-s=\'1\']").textContent)'))
        g.p.clock.run_for(4000)
        verif('… qui s\'annule toute seule', g.js('()=>/Écraser/.test(document.querySelector("#svOv [data-s=\'1\']").textContent)'))
        g.js('()=>{S.money=99;saveGame();document.querySelector("#svOv [data-l=\'1\']").click()}'); g.p.clock.run_for(200)
        verif('charger demande une confirmation', g.js('()=>/Charger \\?/.test(document.querySelector("#svOv [data-l=\'1\']").textContent)'))
        with g.p.expect_navigation(timeout=60000):
            g.js('()=>document.querySelector("#svOv [data-l=\'1\']").click()'); g.p.clock.run_for(600)
        g.attendre('typeof S!=="undefined"&&S&&S.flags&&player&&!busy', 120)
        r = g.js('()=>[S.money,cur.id,player.x,player.z,loadGame().S.money]')
        w = g.js('()=>JSON.parse(localStorage.getItem("lumons_slot1"))')
        verif('charger : la partie reprend toute seule à ce moment-là', r[0] == 1234 and [r[1], r[2], r[3]] == [w['map'], w['x'], w['z']], str(r))
        verif('la sauvegarde auto suit la partie chargée', r[4] == 1234)
        g.p.reload(); g.attendre('document.getElementById("bNew").style.display==="inline-block"', 120); g.p.clock.run_for(500)
        verif('écran titre : bouton Sauvegardes', g.js('()=>document.getElementById("bSlots")&&document.getElementById("bSlots").style.display!=="none"'))
        g.js('()=>document.getElementById("bSlots").click()'); g.p.clock.run_for(300)
        verif('écran titre : pas de « Sauvegarder ici »', g.js('()=>!document.querySelector("#svOv [data-s]")&&document.querySelectorAll("#svOv [data-l]").length===2'))
        g.js('()=>document.querySelector("#svOv [data-l=\'1\']").click()')
        g.attendre('typeof player!=="undefined"&&player&&!busy&&S.money===1234', 120)
        verif('écran titre : charger un emplacement', g.js('()=>S.money===1234'))

        err = g.js('()=>__errs')
        verif('aucune erreur JavaScript', not err and not g.console, str(err[:3] + g.console[:3]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
