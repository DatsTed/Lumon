"""v3.7 : les grottes de Remouchamps (Route 7 ; identifiants internes « han ») — accès, labyrinthe, quête « Perdu sous terre » de bout en bout.
Usage : python tools/test_v37.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from test_v35 import BFS, PORTES
from playwright.sync_api import sync_playwright


def etape(g, code, cond, nom, max_s=120):
    g.js('()=>{window.__auto=true;runScript(async()=>{%s})}' % code)
    ok = g.attendre('(' + cond + ')&&' + g.libre(), max_s)
    verif(nom, ok, g.js('()=>[cur&&cur.id,F().hanQ,player&&[player.x,player.z],!!B]'))


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url); g.js('()=>{F().sac=1}')
        g.js('()=>{S.party.length=0;for(const sp of ["laikador","krakamoule","hautfourno","gravenspectre"])S.party.push(mkMon(sp,62));refreshFollower();OPT.bauto=1}')
        for nom, a in [('Route 7 → grottes de Remouchamps', ['route7', 10, 1, 0, 21]), ('Remouchamps : la Cathédrale, Noah', ['han', 9, 13, 10, 2]), ('Remouchamps : l\'embarcadère', ['han', 9, 13, 3, 3])]:
            verif('Accès — ' + nom, g.js(BFS, a), '')
        verif('Aucune porte bouchée', g.js(PORTES) == [], str(g.js(PORTES)))
        verif('Branchements : sortie ouest de la Route 7, Sofie placée', g.js('()=>!!ROUTE7.steps["0,21"]&&ROUTE7.npcs.some(n=>n.talk===sofieTalk)'), '')
        etape(g, 'F().hanQ=0;window.__choix=[0];await goMap(ROUTE7,2,21,"left");await sofieTalk()', 'F().hanQ===1', 'Route 7 : Sofie cherche Noah')
        etape(g, 'await goMap(HAN,10,3,"up");await noahTalk()', 'F().hanQ===2', 'Cathédrale : le Grottenoir, combat, Noah rassuré', 400)
        etape(g, 'await goMap(HAN,4,3,"left");await hanBarque()', 'F().hanQ===3&&cur===ROUTE7', 'Barque : le Rubicon, la cloche, retour chez Sofie', 200)
        verif('Remouchamps : succès, Noah parti, joueur visible', g.js('()=>{HAN.anim.forEach(f=>f(0));return !!S.ach.han&&HAN.noah.hidden&&!player.hidden&&player.g.visible}'), '')
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Perdu sous terre', 'Perdu sous terre' in j, j[-200:])
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
