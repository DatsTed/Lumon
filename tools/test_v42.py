"""v4.2 : Bruges (Route 8) — accès, quête-enquête « Le cygne disparu » de bout en bout (fausses accusations comprises).
Usage : python tools/test_v42.py"""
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
        for nom, a in [('Route 8 → Bruges', ['route8', 34, 8, 18, 15]), ('Bruges : Jan', ['bruges', 13, 1, 13, 15]), ('Bruges : indice du pont', ['bruges', 13, 1, 12, 8]),
                       ('Bruges : friterie', ['bruges', 13, 1, 10, 10]), ('Bruges : dentellière', ['bruges', 13, 1, 21, 12]), ('Bruges : Brenda', ['bruges', 13, 1, 10, 12]),
                       ('Bruges : Karel', ['bruges', 13, 1, 15, 11]), ('Bruges : Victor', ['bruges', 13, 1, 17, 12]), ('Bruges : béguinage', ['bruges', 13, 1, 20, 18])]:
            verif('Accès — ' + nom, g.js(BFS, a), '')
        verif('Aucune porte bouchée', g.js(PORTES) == [], str(g.js(PORTES)))
        verif('Branchements : sortie sud de la Route 8', g.js('()=>!!ROUTE8.steps["18,15"]&&!!BRUGES.steps["13,0"]'), '')
        etape(g, 'F().bgQ=0;window.__choix=[0];await goMap(BRUGES,13,15,"left");await janTalk()', 'F().bgQ===1', 'Jan : Lanchals a disparu')
        etape(g, 'window.__choix=[0];await goMap(BRUGES,17,12,"right");await bgSuspect("victor")', 'F().bgQ===1&&!B', 'Victor avant les indices : pas d\'accusation possible')
        etape(g, 'await goMap(BRUGES,12,8,"left");await bgPont()', 'F().bgC1===1', 'Indice 1 : plume et bottes')
        etape(g, 'await goMap(BRUGES,21,12,"up");await bgDentelle()', 'F().bgC2===1', 'Indice 2 : béret rouge et sac qui bouge')
        etape(g, 'await goMap(BRUGES,10,10,"up");await bgFrites()', 'F().bgC3===1', 'Indice 3 : peinture plein les mains')
        etape(g, 'window.__choix=[0];await goMap(BRUGES,10,12,"left");await bgSuspect("brenda")', 'F().bgQ===1', 'Fausse accusation : Brenda (sandales)')
        etape(g, 'window.__choix=[0];await goMap(BRUGES,15,11,"up");await bgSuspect("karel")', 'F().bgQ===1', 'Fausse accusation : Karel (casquette bleue)')
        g.js('()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)})}')
        etape(g, 'window.__choix=[0];await goMap(BRUGES,17,12,"right");await bgSuspect("victor")', 'F().bgQ===3', 'Victor démasqué : combat, Lanchals s\'envole vers le lac', 400)
        r = g.js('()=>{BRUGES.anim.forEach(f=>f(2));return [BRUGES.lanchals.visible,!!BRUGES.lanchals.vol,!!S.ach.lanchals]}')
        verif('Bruges : Lanchals nage sur le lac, succès', r == [True, False, True], str(r))
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Le cygne disparu', 'cygne disparu' in j, j[-200:])
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
