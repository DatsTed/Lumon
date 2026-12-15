"""v3.6 : Outremeuse (Liègenoir), Parlement d'Ardenval (Namuroc), Bois des Nutons (Bastognac) — accès et trois quêtes.
Usage : python tools/test_v36.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from test_v35 import BFS, PORTES
from playwright.sync_api import sync_playwright


def etape(g, code, cond, nom, max_s=120):
    g.js('()=>{window.__auto=true;runScript(async()=>{%s})}' % code)
    ok = g.attendre('(' + cond + ')&&' + g.libre(), max_s)
    verif(nom, ok, g.js('()=>[cur&&cur.id,JSON.stringify({t:F().tchQ,p:F().parlQ,n:F().nutQ,L:F().pqL,V:F().pqV,G:F().pqG}),player&&[player.x,player.z],!!B]'))


SOIN = '()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)})}'
GLISSE = ('F().nutQ=1;await goMap(NUTG,7,11,"up");for(const d of ["up","up","right","up","left","down","left","up","right"]){player.face(d);const[dx,dz]=DV[d],nx=player.x+dx,nz=player.z+dz;'
          'if(!walkable(cur,nx,nz))continue;await player.step(nx,nz,9);if(nutIce(player.x,player.z))await nutGlisse()}')


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url); g.js('()=>{F().sac=1}')
        g.js('()=>{S.party.length=0;for(const sp of ["laikador","krakamoule","hautfourno","gravenspectre","krakamoule","endivaure"])S.party.push(mkMon(sp,62));refreshFollower();OPT.bauto=1}')
        for nom, a in [('Liègenoir → Outremeuse', ['lie', 1, 14, 31, 14]), ('Outremeuse : théâtre', ['outre', 1, 8, 16, 3]), ('Outremeuse : sous la passerelle', ['outre', 1, 8, 5, 6]),
                       ('Outremeuse : étal de Rosa', ['outre', 1, 8, 7, 12]), ('Outremeuse : statue', ['outre', 1, 8, 12, 9]), ('Outremeuse : Jules', ['outre', 1, 8, 18, 4]),
                       ('Théâtre : porte des coulisses', ['thea', 6, 9, 11, 1]), ('Coulisses : fenêtre', ['coul', 5, 7, 9, 4]),
                       ('Namuroc : porte du Parlement', ['namu', 17, 1, 8, 5]), ('Hall : hémicycle', ['parl1', 6, 7, 6, 1]), ('Hall : bibliothèque', ['parl1', 6, 7, 11, 1]),
                       ('Hall : buvette', ['parl1', 6, 7, 1, 4]), ('Hémicycle : tribune', ['parl2', 7, 9, 7, 2]), ('Bibliothèque : Lebrun', ['parl3', 5, 7, 5, 5]),
                       ('Bastognac → Bois des Nutons', ['bast', 15, 1, 0, 15]), ('Nutons : grotte', ['nutb', 22, 8, 11, 1]), ('Nutons : lanterne', ['nutb', 22, 8, 5, 9]),
                       ('Nutons : Pierrot', ['nutb', 22, 8, 9, 10]), ('Côte du Nord → Dunes', ['cote', 32, 13, 0, 13]), ('Dunes : porte du phare', ['dunes', 22, 13, 6, 8]),
                       ('Dunes : Maud', ['dunes', 22, 13, 8, 9]), ('Phare : escalier', ['phare1', 4, 5, 7, 1]), ('Phare : colimaçon', ['phare2', 3, 5, 5, 1]), ('Phare : dynamo', ['phare3', 4, 5, 1, 3])]:
            verif('Accès — ' + nom, g.js(BFS, a), '')
        verif('Aucune porte bouchée', g.js(PORTES) == [], str(g.js(PORTES)))
        verif('Branchements : Liègenoir est, Bastognac ouest, porte du Parlement, députés placés',
              g.js('()=>!!LIE.steps["31,14"]&&!!BAST.steps["0,15"]&&/PARL1/.test(NAMU.doors["8,5"]+"")&&CITA.npcs.some(n=>n.talk===vanDammeTalk)&&NAMU.npcs.some(n=>n.talk===grignardTalk)&&NUTG.hook(7,9)===nutGlisse&&NUTG.hook(7,10)===null'), '')
        # --- Outremeuse
        etape(g, 'F().tchQ=0;window.__choix=[0];await goMap(OUTRE,18,5,"up");await julesTalk()', 'F().tchQ===1', 'Outremeuse : Jules confie la quête')
        etape(g, 'await goMap(COUL,8,4,"right");await tchFenetre()', 'F().tchQ===2', 'Coulisses : perles de sucre sur la fenêtre')
        etape(g, 'await goMap(OUTRE,6,12,"right");await rosaTalk()', 'F().tchQ===3', 'Batte : Rosa a vu le voleur')
        g.js(SOIN)
        etape(g, 'await goMap(OUTRE,5,7,"up");await tchPont()', 'F().tchQ===4&&S.bag.marotte>0', 'Passerelle : combat contre Tchantchou, marionnette récupérée', 400)
        etape(g, 'await goMap(OUTRE,18,5,"up");await julesTalk()', 'F().tchQ===5', 'Théâtre : le spectacle, quête finie', 200)
        verif('Outremeuse : succès, récompense, marionnettes rangées', g.js('()=>cur===THEA&&!!S.ach.tchantches&&S.bag.eclat_feu>0&&!S.bag.marotte&&THEA.pupp.every(p=>!p.visible)'), '')
        # --- Parlement
        g.js('()=>{F().ch6done=1}')
        etape(g, 'F().parlQ=0;window.__choix=[0];await goMap(PARL2,7,3,"up");await presidenteTalk()', 'F().parlQ===1', 'Parlement : la Présidente demande le quorum')
        etape(g, 'await goMap(PARL3,5,6,"up");await lebrunTalk()', '!F().pqL', 'Bibliothèque : Lebrun dort (sans café)')
        etape(g, 'await goMap(PARL1,2,4,"left");await parlCafe()', 'S.bag.cafe>0', 'Buvette : un café serré')
        etape(g, 'await goMap(PARL3,5,6,"up");await lebrunTalk()', 'F().pqL===1&&!S.bag.cafe', 'Bibliothèque : le café réveille Lebrun')
        etape(g, 'window.__choix=[1];await vanDammeTalk()', '!F().pqV', 'Citadelle : mauvaise réponse, Van Damme reste')
        etape(g, 'window.__choix=[0];await vanDammeTalk()', 'F().pqV===1', 'Citadelle : la Sambre, Van Damme descend')
        g.js(SOIN)
        etape(g, 'await grignardTalk()', 'F().pqG===1', 'Grognon : joute contre Grignard', 400)
        etape(g, 'await goMap(PARL2,7,3,"up");await presidenteTalk()', 'F().parlQ===3', 'Hémicycle : le vote, quête finie', 200)
        verif('Parlement : tableau vert, députés à leur place, succès', g.js('()=>PARL2.lights.every(l=>l.userData.on)&&(PARL2.anim.forEach(f=>f(0)),PARL2.deps.every(c=>!c.hidden))&&!!S.ach.quorum'), '')
        # --- Nutons
        etape(g, 'F().nutQ=0;await goMap(NUTB,11,2,"up");await nutEntree()', 'cur===NUTB', 'Nutons : la grotte reste fermée sans raison')
        etape(g, 'window.__choix=[0];await goMap(NUTB,10,10,"left");await pierrotTalk()', 'F().nutQ===1', 'Nutons : Pierrot confie la quête')
        etape(g, GLISSE, 'cur===NUTG&&player.x===7&&player.z===2', 'Grotte gelée : la glissade résolue (9 mouvements) mène à l’autel', 120)
        g.js(SOIN)
        etape(g, 'await nutAutel()', 'F().nutQ===2&&S.bag.braisenut>0', 'Grotte : le Givrale, la braise, la glace fond', 400)
        verif('Grotte : la glace a fondu (plus de glissade)', g.js('()=>NUTG.glace.every(b=>!b.visible)&&NUTG.hook(7,9)===null'), '')
        etape(g, 'await goMap(NUTB,6,9,"left");await nutLanterne()', 'F().nutQ===3', 'Hameau : la lanterne se rallume, quête finie', 200)
        verif('Hameau : lumière, Nutons sortis, succès', g.js('()=>{NUTB.anim.forEach(f=>f(1));return NUTB.lum.intensity>0&&NUTB.nutons.every(c=>!c.hidden)&&!!S.ach.nutons&&!S.bag.braisenut}'), '')
        # --- Phare des Dunes
        etape(g, 'F().phQ=0;window.__choix=[0];await goMap(DUNES,9,9,"left");await maudTalk()', 'F().phQ===1', 'Phare : Maud raconte la panne')
        g.js('()=>{S.party.length=0;S.party.push(mkMon("laikador",50),mkMon("krakamoule",50));refreshFollower()}')
        etape(g, 'await goMap(PHARE3,2,3,"left");await pharePower()', 'F().phQ===1', 'Phare : sans Lumon Électrik, la dynamo reste morte')
        g.js('()=>{S.party.push(mkMon("eolys",50))}')
        etape(g, 'await goMap(PHARE3,2,3,"left");await pharePower()', 'F().phQ===2&&cur===DUNES', 'Phare : Eolys relance la dynamo, le phare tourne, la Marie-Louise rentre', 200)
        verif('Phare : lampe et faisceau allumés', g.js('()=>{DUNES.anim.forEach(f=>f(1));return DUNES.lampe.visible&&(!DUNES.faisceau||DUNES.faisceau.visible)}'), '')
        etape(g, 'await goMap(DUNES,9,9,"left");await maudTalk()', 'F().phQ===3', 'Phare : Maud récompense, quête finie')
        verif('Phare : succès', g.js('()=>!!S.ach.phare'), '')
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : les quatre quêtes', all(t in j for t in ['Tchantchès a disparu', "La loi de l'Éclat", 'La lanterne des Nutons', 'La lumière du phare']), j[-300:])
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
