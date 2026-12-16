"""v4.4 : Waterloo (Route 3) — accès, montée chronométrée des 226 marches (échec puis réussite), quête « Le bicorne de l'Empereur » de bout en bout.
Usage : python tools/test_v44.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from test_v35 import BFS, PORTES
from playwright.sync_api import sync_playwright


def etape(g, code, cond, nom, max_s=120):
    g.js('()=>{window.__auto=true;runScript(async()=>{%s})}' % code)
    ok = g.attendre('(' + cond + ')&&' + g.libre(), max_s)
    verif(nom, ok, g.js('()=>[cur&&cur.id,F().mbQ,player&&[player.x,player.z],!!B]'))


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url); g.js('()=>{F().sac=1}')
        g.js('()=>{S.party.length=0;for(const sp of ["laikador","krakamoule","hautfourno","gravenspectre"])S.party.push(mkMon(sp,62));refreshFollower();OPT.bauto=1}')
        for nom, a in [('Route 3 → Waterloo', ['route3', 1, 9, 21, 16]), ('Waterloo : escalier de la Butte', ['waterloo', 15, 1, 12, 15]), ('Waterloo : Panorama', ['waterloo', 15, 1, 21, 13]),
                       ('Waterloo : Gérard', ['waterloo', 15, 1, 15, 18]), ('Waterloo : canon', ['waterloo', 15, 1, 19, 18]), ('Waterloo : guide', ['waterloo', 15, 1, 25, 4]),
                       ('Panorama : plateforme', ['wlpano', 6, 11, 6, 6]), ('Panorama : toile nord-ouest', ['wlpano', 6, 11, 5, 4]), ('Panorama : toile sud-est', ['wlpano', 6, 11, 7, 8]),
                       ('Marches : jusqu\'en haut', ['wlmarches', 3, 32, 3, 1]), ('Sommet : le voleur', ['wlsommet', 4, 7, 6, 4]), ('Sommet : le lion', ['wlsommet', 4, 7, 4, 4])]:
            verif('Accès — ' + nom, g.js(BFS, a), '')
        verif('Aucune porte bouchée', g.js(PORTES) == [], str(g.js(PORTES)))
        verif('Branchements : Route 3 ↔ Waterloo ↔ Panorama, Butte, sommet', g.js('()=>!!ROUTE3.steps["21,17"]&&!!WATERLOO.steps["15,0"]&&!!WATERLOO.doors["12,14"]&&!!WATERLOO.doors["21,12"]&&!!WLMARCHES.doors["3,0"]&&!!WLSOMMET.steps["4,8"]'), '')
        etape(g, 'F().wlQ=0;window.__choix=[0];await goMap(WATERLOO,15,18,"down");await wlGerard()', 'F().wlQ===1', 'Gérard : le bicorne volé')
        etape(g, 'await goMap(WATERLOO,12,15,"up");await wlEscalier();WLMARCHES.hook(3,20);WLMARCHES.t0=performance.now()-40000;await goMap(WLMARCHES,3,1,"up");await wlSommetArrivee()', 'cur===WATERLOO&&!F().wlSom&&F().wlQ===1', 'Trop lent (40 s) : le Lionbutte file, on redescend')
        g.js('()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)})}')
        etape(g, 'await goMap(WATERLOO,12,15,"up");await wlEscalier();await goMap(WLMARCHES,3,1,"up");await wlSommetArrivee()', 'F().wlQ===2&&F().wlSom===1', 'Moins de 30 s : sommet, combat contre le Waterlion', 400)
        etape(g, 'await goMap(WLPANO,7,8,"up");await wlPeint()', 'F().wlPeint===1', 'Panorama : le petit lion caché dans la toile')
        etape(g, 'await goMap(WATERLOO,15,18,"down");await wlGerard()', 'F().wlQ===3', 'Le bicorne rendu : la reconstitution', 200)
        r = g.js('()=>{WATERLOO.anim.forEach(f=>f(1,.016));return [!!WATERLOO.gerard.hidden,!!WATERLOO.gerardC.hidden,!!S.ach.bicorne,WATERLOO.fumees.every(p=>p.visible===false)]}')
        verif('Gérard a son bicorne, succès, fumée rangée', r == [True, False, True, True], str(r))
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Le bicorne de l\'Empereur', 'bicorne' in j, j[-200:])
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
