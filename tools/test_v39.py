"""v3.9 : l'abbaye de Villerès (Route 2) — accès, quête « Le chant de Frère Anselme » de bout en bout.
Usage : python tools/test_v39.py"""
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
        for nom, a in [('Route 2 → abbaye', ['route2', 11, 38, 21, 18]), ('Abbaye : Frère Anselme', ['ruine', 1, 5, 18, 5]), ('Abbaye : puits du cloître', ['ruine', 1, 5, 13, 14]),
                       ('Abbaye : cheminée du réfectoire', ['ruine', 1, 5, 3, 13]), ('Abbaye : escalier de la crypte', ['ruine', 1, 5, 22, 13]), ('Crypte : tombe de l\'abbé', ['crypte', 6, 7, 6, 2])]:
            verif('Accès — ' + nom, g.js(BFS, a), '')
        verif('Aucune porte bouchée', g.js(PORTES) == [], str(g.js(PORTES)))
        verif('Branchements : sortie est de la Route 2, crypte', g.js('()=>!!ROUTE2.steps["21,18"]&&!!RUINE.doors["22,12"]&&!!RUINE.steps["0,5"]'), '')
        r = g.js('()=>{const a=RUINE.anselme;RUINE.anim.forEach(f=>f(1));return [Array.isArray(a.mats),a.sh.visible,a.hidden]}')
        verif('Frère Anselme : fantôme sans ombre, visible avant la quête (translucidité : vrai 3D)', r == [True, False, False], str(r))
        etape(g, 'F().abQ=0;window.__choix=[0];await goMap(RUINE,18,5,"right");await anselmeTalk()', 'F().abQ===1', 'Nef : Frère Anselme demande ses pages')
        etape(g, 'await goMap(RUINE,13,14,"up");await abPuits()', 'F().abP1===1', 'Cloître : page du puits')
        etape(g, 'window.__choix=[1];await goMap(RUINE,3,13,"up");await abCheminee()', 'F().abP2===1', 'Réfectoire : page de la cheminée (berceuse)')
        g.js('()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)})}')
        etape(g, 'await goMap(CRYPTE,6,2,"up");await abCrypte()', 'F().abP3===1&&F().abQ===2', 'Crypte : le Gravenspectre gardien, troisième page', 400)
        etape(g, 'await goMap(RUINE,18,5,"right");await anselmeTalk()', 'F().abQ===3', 'Nef : le requiem, Frère Anselme s\'élève', 200)
        r = g.js('()=>{RUINE.anim.forEach(f=>f(2));return [RUINE.anselme.hidden,!!S.ach.anselme,!!RUINE.anselme.rise,RUINE.feu.map(s=>s.visible)]}')
        verif('Abbaye : fantôme parti, lueurs éteintes (visible === false), succès', r == [True, True, False, [False, False, False]], str(r))
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Le chant de Frère Anselme', 'Frère Anselme' in j, j[-200:])
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
