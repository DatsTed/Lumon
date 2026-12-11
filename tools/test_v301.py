"""Test de la v3.0.1 : la carte « Objet important » ne bloque plus le menu (Sac), chaîne d'évolution sur la fiche et dans le Lumidex.
Usage : python tools/test_v301.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

TUILE = '()=>{const r=document.querySelectorAll("#pList > *")[%d].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}'


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for (w, h) in ((400, 720), (360, 640)):
            ctx = b.new_context(viewport={'width': w, 'height': h}, service_workers='block')
            g = partie(ctx, url)
            g.p.clock.run_for(3000)
            g.js('()=>{window.__auto=false;window.__choix=null;S.bag.potion=3;S.bag.braceletEclat=1;kcardShow("braceletEclat")}')
            g.p.clock.run_for(5000)
            # --- 1. le Sac au vrai toucher, après la carte dorée
            g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(600)
            libres = g.js('()=>[...document.querySelectorAll("#pList > *")].map(t=>{const r=t.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!e&&!e.closest("#kcard")})')
            verif('%dx%d : après la carte « Objet important », aucune tuile du menu n’est masquée' % (w, h), all(libres), str(libres))
            g.p.mouse.click(*g.js(TUILE % 1)); g.p.clock.run_for(800)
            # v3.1 : sans sac à dos, on ouvre la ceinture ; le Sirop est rangé dans la pochette
            g.js('()=>{const c=document.querySelector(\'#sacOv .cp[data-p="poch"]\');if(c)c.dispatchEvent(new MouseEvent("click",{bubbles:true}))}'); g.p.clock.run_for(500)
            verif('… un vrai toucher sur « Sac » ouvre le sac (ceinture → pochette)', g.js('()=>document.getElementById("sacOv").classList.contains("show")&&/Sirop de Liège/.test(document.getElementById("sacOv").textContent+[...document.querySelectorAll("#sacOv .sacS[data-k]")].map(e=>ITEMS[e.dataset.k].n).join())'))
            g.js('()=>document.getElementById("sacX").click()'); g.p.clock.run_for(600)
            # --- 2. la fiche du Lumon
            g.js('()=>{S.party.length=0;S.party.push(mkMon("laikamobile",12),mkMon("cerbiscuit",40),mkMon("endivaure",40));S.dex.seen.laikador=1;refreshFollower()}')
            g.p.mouse.click(*g.js(TUILE % 0)); g.p.clock.run_for(800)
            g.p.mouse.click(*g.js(TUILE % 1)); g.p.clock.run_for(800)  # 1re rangée = en-tête de l'équipe
            f = g.js('()=>{const L=document.getElementById("pList"),e=L.querySelector(".evl"),s=L.querySelector(".fxx small"),p=L.closest(".panel")||L.parentElement,r=p.getBoundingClientRect();return[e&&e.textContent.replace(/\\s+/g," ").trim(),s&&s.textContent.trim(),L.scrollHeight<=L.clientHeight+2,r.bottom<=innerHeight+1,L.querySelector(".fxx small").textContent]}')
            verif('fiche de Laïkamobile N.12 : chaîne Laïkamobile → N.16 Laïkador → N.36 ??? (Cerbiscuit pas encore vu)', bool(f[0]) and 'Laïkamobile' in f[0] and 'N.16' in f[0] and 'Laïkador' in f[0] and 'N.36' in f[0] and '???' in f[0], str(f))
            verif('… au bout de la barre d’XP : « Évolue au niv. 16 · encore 4 »', bool(f[1]) and 'niv. 16' in f[1] and 'encore 4' in f[1], str(f))
            verif('… tout tient sur l’écran, sans défilement', f[2] and f[3], str(f))
            g.p.screenshot(path=os.path.join(os.environ.get('TEMP', '.'), 'v301_fiche_%d.png' % w))
            g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(600)
            n = g.js('()=>{const t=[...document.querySelectorAll("#pList > *")];return t.findIndex(e=>/Cerbiscuit/.test(e.textContent))}')
            g.p.mouse.click(*g.js(TUILE % n)); g.p.clock.run_for(800)
            f = g.js('()=>{const L=document.getElementById("pList");return[L.querySelector(".evl").textContent,L.querySelector(".fxx small").textContent,L.scrollHeight<=L.clientHeight+2]}')
            verif('fiche de Cerbiscuit : forme finale + Méga', 'Forme finale' in f[1] and 'Méga' in f[1] and 'Cerbiscuit' in f[0] and f[2], str(f))
            g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
            g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
            # --- 3. le Lumidex
            g.js('()=>{S.dex.seen.laikamobile=1;S.dex.seen.chicorin=1;viewSpecies("laikamobile")}'); g.p.clock.run_for(300)
            d = g.js('()=>{const e=document.getElementById("gEvo");return e&&e.textContent.replace(/\\s+/g," ")}')
            verif('Lumidex : la chaîne d’évolution sous les types', bool(d) and 'N.16' in d and 'Laïkador' in d, str(d))
            g.js('()=>{closeView()}')
            err = g.console + g.js('()=>__errs')
            verif('aucune erreur JS', not err, str(err)[:400])
            ctx.close()
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
