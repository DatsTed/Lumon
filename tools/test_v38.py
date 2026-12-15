"""v3.8 : les Marolles (Bruxellia) — accès, quête « Le Meyboom » de bout en bout.
Usage : python tools/test_v38.py"""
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
        for nom, a in [('Bruxellia → Marolles', ['brux', 14, 36, 0, 30]), ('Marolles : Jos', ['marol', 24, 8, 8, 9]), ('Marolles : café', ['marol', 24, 8, 5, 3]),
                       ('Marolles : Bert', ['marol', 24, 8, 20, 16]), ('Marolles : Mieke', ['marol', 24, 8, 6, 6]), ('Marolles : friterie', ['marol', 24, 8, 19, 15])]:
            verif('Accès — ' + nom, g.js(BFS, a), '')
        verif('Aucune porte bouchée', g.js(PORTES) == [], str(g.js(PORTES)))
        verif('Branchements : sortie ouest de Bruxellia', g.js('()=>!!BRUX.steps["0,30"]&&!!BRUX.steps["0,31"]'), '')
        etape(g, 'F().mbQ=0;window.__choix=[0];await goMap(MAROL,8,10,"up");await josTalk()', 'F().mbQ===1', 'Marolles : Jos cherche ses porteurs')
        etape(g, 'await MAROL.porteurs[0].talk();await MAROL.porteurs[1].talk();await marolCafe()', 'F().mbQ===2', 'Marolles : les trois porteurs (friterie, marché, café)')
        g.js('()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)})}')
        etape(g, 'await goMap(MAROL,8,10,"up");await josTalk()', 'F().mbQ===3', 'Marolles : les Louvanistes repoussés, le Meyboom planté', 400)
        verif('Marolles : arbre debout, passage libre, succès', g.js('()=>{MAROL.anim.forEach(f=>f(0));return Math.abs(MAROL.mai.rotation.z-Math.PI/2)<.01&&!MAROL.solid[8*MAROL.W+12]&&!!S.ach.meyboom&&TEMPS.size===0}'), '')
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Le Meyboom', 'Le Meyboom' in j, j[-200:])
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
