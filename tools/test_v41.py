"""v4.1 : Malines (Route 4) — accès, quête « Les Éteigneurs de Lune » de bout en bout.
Usage : python tools/test_v41.py"""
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
        for nom, a in [('Route 4 (côté nord du canal) → Malines', ['route4', 11, 1, 0, 11]), ('Malines : veilleur Jef', ['malines', 24, 10, 12, 8]), ('Malines : caserne', ['malines', 24, 10, 16, 5]),
                       ('Malines : carillon', ['malines', 24, 10, 21, 5]), ('Malines : pompe', ['malines', 24, 10, 13, 11]), ('Malines : tour', ['malines', 24, 10, 9, 5]),
                       ('Malines : maisons', ['malines', 24, 10, 7, 18]), ('Malines : brasserie', ['malines', 24, 10, 14, 18])]:
            verif('Accès — ' + nom, g.js(BFS, a), '')
        verif('Aucune porte bouchée', g.js(PORTES) == [], str(g.js(PORTES)))
        verif('Branchements : sortie ouest de la Route 4', g.js('()=>!!ROUTE4.steps["0,11"]&&!!MALINES.steps["25,10"]'), '')
        r = g.js('()=>{MALINES.anim.forEach(f=>f(1));return [MALINES.feu.visible,MALINES.lune.visible,MALINES.nuages.map(n=>n.visible)]}')
        verif('Malines : le « feu » brille, la lune est cachée (booléens)', r == [True, False, [True, True, True, True]], str(r))
        etape(g, 'F().mlQ=0;window.__choix=[1];await goMap(MALINES,12,8,"up");await mlJefTalk()', 'F().mlQ===1', 'Veilleur Jef : « Au feu ! »')
        etape(g, 'window.__choix=[1];await goMap(MALINES,16,5,"up");await mlCaserne()', 'F().mlA===1', 'Caserne : on réveille le chef Pol')
        etape(g, 'await goMap(MALINES,13,11,"up");await mlPompe()', 'F().mlB===1', 'Pompe : six seaux')
        etape(g, 'window.__choix=[0];await goMap(MALINES,21,5,"up");await mlCarillon()', 'F().mlC!==1', 'Carillon : mauvaise note, pas d\'échelle')
        etape(g, 'window.__choix=[2,1,0];await mlCarillon()', 'F().mlC===1&&F().mlQ===2', 'Carillon : sol, mi, do, l\'échelle')
        etape(g, 'await goMap(MALINES,12,8,"up");await mlJefTalk()', 'F().mlQ===3', 'Grand-Place : les seaux, l\'échelle… et la lune', 200)
        r = g.js('()=>{MALINES.anim.forEach(f=>f(2));return [MALINES.feu.visible,MALINES.lune.visible,MALINES.nuages.map(n=>n.visible),!!S.ach.maneblus,TEMPS.size,MALINES.revele]}')
        verif('Malines : feu éteint, lune visible, figurants partis, succès', r == [False, True, [False, False, False, False], True, 0, 0], str(r))
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Les Éteigneurs de Lune', 'Éteigneurs de Lune' in j, j[-200:])
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
