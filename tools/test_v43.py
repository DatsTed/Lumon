"""v4.3 : l'Atomilum explorable (Bruxellia) — accès aux trois niveaux, quête « C'est jeudi ! » de bout en bout (mauvaise séquence comprise).
Usage : python tools/test_v43.py"""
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
        for nom, a in [('Bruxellia → porte ouest', ['brux', 21, 27, 20, 25]), ('Bruxellia → porte est', ['brux', 21, 27, 22, 25]), ('Base : guide', ['atbas', 7, 9, 5, 6]),
                       ('Base : escalator', ['atbas', 7, 9, 3, 1]), ('Base : ascenseur', ['atbas', 7, 9, 11, 1]), ('Base : vitrines', ['atbas', 7, 9, 12, 5]),
                       ('Tube : technicienne', ['attube', 3, 16, 3, 9]), ('Tube : sommet', ['attube', 3, 16, 3, 1]), ('Sommet : maquette', ['athaut', 7, 9, 7, 5]),
                       ('Sommet : nid', ['athaut', 7, 9, 11, 4]), ('Sommet : ascenseur', ['athaut', 7, 9, 11, 1]), ('Sommet : panorama', ['athaut', 7, 9, 7, 1])]:
            verif('Accès — ' + nom, g.js(BFS, a), '')
        verif('Aucune porte bouchée', g.js(PORTES) == [], str(g.js(PORTES)))
        verif('Branchements : Bruxellia ↔ base ↔ tube ↔ sommet', g.js('()=>!!BRUX.doors["20,24"]&&!!BRUX.doors["22,24"]&&!!ATBAS.doors["3,0"]&&!!ATTUBE.doors["3,0"]&&!!ATHAUT.steps["7,10"]'), '')
        etape(g, 'F().atQ=0;window.__choix=[0];await goMap(ATBAS,5,6,"up");await atGuide()', 'F().atQ===1', 'Guide : les neuf sphères éteintes')
        etape(g, 'await goMap(ATBAS,11,1,"up");await atAscenseur("haut")', 'cur===ATBAS', 'Ascenseur en panne pendant la quête')
        g.js('()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)})}')
        etape(g, 'window.__choix=[0];await goMap(ATTUBE,3,9,"right");await atTech()', 'F().atT1===1', 'Tube : la technicienne Josée battue', 400)
        etape(g, 'window.__choix=[0];await goMap(ATHAUT,7,5,"up");await atMaquette()', 'F().atQ===1&&!B', 'Maquette : mauvaise séquence, on recommence')
        g.js('()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)})}')
        etape(g, 'window.__choix=[1,0,3,2];await goMap(ATHAUT,7,5,"up");await atMaquette()', 'F().atQ===3&&cur===BRUX', 'Bonne séquence, la reine Atomax, les sphères se rallument', 500)
        r = g.js('()=>{const a=BRUX.anim[BRUX.anim.length-1];ENV.night=true;a(3,.016);const nuit=BRUX.atLum.visible;ENV.night=false;a(3,.016);return [nuit,BRUX.atLum.visible,BRUX.atRev,!!S.ach.atomilum]}')
        verif('Bruxellia : sphères allumées la nuit seulement, succès', r == [True, False, -1, True], str(r))
        etape(g, 'await goMap(ATBAS,11,1,"up");await atAscenseur("haut")', 'cur===ATHAUT', 'Ascenseur réparé : au sommet en 23 secondes')
        etape(g, 'await goMap(BRUX,22,26,"up");S.clock=22*60;await BRUX.signs["21,25"]();S.clock=15*60;await BRUX.signs["21,25"]();window.__pano=1', 'window.__pano===1', 'Panneau de l\'Atomilum lu de nuit et de jour (couche v3.4 comprise)')
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : C\'est jeudi !', 'jeudi' in j, j[-200:])
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
