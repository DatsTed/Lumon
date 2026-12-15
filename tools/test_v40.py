"""v4.0 : Dinant (Route 6) — accès, quête « Les Quatre Fils Aymon » de bout en bout (capture et victoire), et les grottes de Remouchamps rebaptisées.
Usage : python tools/test_v40.py"""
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
        for nom, a in [('Route 6 → Dinant', ['route6', 10, 1, 21, 17]), ('Dinant : Grand-père Aymon', ['dinant', 1, 10, 6, 13]), ('Dinant : Monsieur Sax', ['dinant', 1, 10, 19, 12]),
                       ('Dinant : collégiale', ['dinant', 1, 10, 19, 7]), ('Dinant : 408 marches', ['dinant', 1, 10, 24, 6]), ('Dinant : Fernand', ['dinant', 1, 10, 10, 14]),
                       ('Dinant : fente du Rocher', ['dinant', 1, 10, 4, 15]), ('Dinant : maison Sax', ['dinant', 1, 10, 22, 17]), ('Dinant : pâtisserie', ['dinant', 1, 10, 17, 17])]:
            verif('Accès — ' + nom, g.js(BFS, a), '')
        verif('Aucune porte bouchée', g.js(PORTES) == [], str(g.js(PORTES)))
        verif('Branchements : sortie est de la Route 6', g.js('()=>!!ROUTE6.steps["21,17"]&&!!DINANT.steps["0,10"]'), '')
        r = g.js('()=>{const t=[];for(const k of Object.keys(DINANT.signs).concat(Object.keys(DINANT.doors)))t.push(k);return t.length}')
        verif('Dinant : panneaux et portes posés', r >= 7, str(r))
        etape(g, 'F().ayQ=0;window.__choix=[0];await goMap(DINANT,6,13,"up");await aymonTalk()', 'F().ayQ===1', 'Grand-père Aymon raconte la légende')
        etape(g, 'await goMap(DINANT,19,12,"up");await aySax()', 'F().ayF1===1', 'Fer 1 : Monsieur Sax')
        etape(g, 'await goMap(DINANT,19,7,"up");await ayCollegiale()', 'F().ayF2===1', 'Fer 2 : collégiale')
        etape(g, 'await goMap(DINANT,24,6,"up");await ayEscalier()', 'F().ayF3===1', 'Fer 3 : les 408 marches')
        etape(g, 'window.__choix=[1];await goMap(DINANT,10,14,"right");await fernandTalk()', 'F().ayF4!==1', 'Fernand : mauvaise réponse, pas de fer')
        etape(g, 'window.__choix=[0];await fernandTalk()', 'F().ayF4===1&&F().ayQ===2', 'Fer 4 : Fernand (quatre fils)')
        g.js('()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)})}')
        etape(g, 'const b0=battle;battle=async()=>"run";await goMap(DINANT,4,16,"up");await ayRocher();battle=b0', 'F().ayQ===2', 'Rocher : fuite, Bayardin attend (quête non finie)', 200)
        etape(g, 'const b0=battle;battle=async()=>"caught";await ayRocher();battle=b0', 'F().ayQ===3&&F().ayCap===1', 'Rocher : Bayardin franchit la Meuse, capturé', 200)
        verif('Dinant : succès, rien qui traîne', g.js('()=>!!S.ach.bayard&&!DINANT.hook(4,15)'), '')
        g.js('()=>{const f=F();f.ayQ=2;f.ayCap=0}')
        etape(g, 'await goMap(DINANT,4,16,"up");await ayRocher()', 'F().ayQ===3', 'Rocher : vrai combat contre Bayardin', 400)
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Les Quatre Fils Aymon', 'Quatre Fils Aymon' in j, j[-200:])
        r = g.js('()=>[ACH.han[0],HAN.signs["10,12"]?1:0,ROUTE7.signs["3,19"]?1:0]')
        verif('Remouchamps : succès rebaptisé, panneaux en place', r == ['Écho du Rubicon', 1, 1], str(r))
        txt = g.js('()=>JSON.stringify([HAN.signs["10,12"],ROUTE7.signs["3,19"]].map(s=>typeof s==="function"?String(s):s))')
        verif('Remouchamps : plus de « Han » sur les panneaux', 'HAN' not in txt.upper().replace('HANFLETTE', ''), txt[:200])
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
