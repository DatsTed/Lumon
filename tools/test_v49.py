"""v4.9 : le Perron Noir — contrôle d'âge à la porte, le club (danseuses, fêtards, bar, salon privé), la série de quêtes de Jade
(dealers, Lil Perron, soirée d'ouverture, carnet noir → Lambert, nuit des héros), rien de visible pour un joueur de moins de 18 ans.
Usage : python tools/test_v49.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright


def etape(g, code, cond, nom, max_s=240):
    g.js('()=>{window.__auto=true;window.__fin=0;runScript(async()=>{%s;window.__fin=1})}' % code)
    ok = g.attendre('window.__fin===1&&(' + cond + ')&&' + g.libre(), max_s)
    verif(nom, ok, g.js('()=>[cur&&cur.id,F().pnQ,S.age18,S.money]'))


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url)
        g.js('()=>{S.party.length=0;S.party.push(mkMon("laikador",60),mkMon("gravenspectre",60));refreshFollower();OPT.bauto=1;S.money=1000;delete S.age18}')
        porte = 'await goMap(LIE,14,7,"up");await MAPS.lie.doors["14,6"]()'
        etape(g, porte, 'cur.id==="lie"', 'Avant la chute du Baron : la porte du chapitre 5 (inchangée)')
        verif('… pas de question d\'âge', g.js('()=>S.age18===undefined'), '')
        etape(g, 'F().ch5done=1;window.__choix=[1];' + porte, 'S.age18===false', 'Après le Baron : le videur demande l\'âge ; « Non » → refusé')
        verif('… reste dehors', g.js('()=>cur.id==="lie"'), '')
        etape(g, 'window.__choix=[0];' + porte, 'cur.id==="lie"', 'Moins de 18 ans : toujours refusé')
        g.js('()=>{F().pnQ=1}')
        verif('Moins de 18 ans : rien dans le journal', g.js('()=>!journal().some(q=>q.html.includes("Perron"))'), '')
        g.js('()=>{F().pnQ=0}')
        etape(g, 'window.__choix=[1,0];' + porte, 'cur.id==="perron"', '« J\'ai 18 ans maintenant » + confirmation → on entre')
        r = g.js('()=>{const m=PERRON;return [m.danseuses.length,m.fetards.length,m.dealers.filter(d=>!d.c.hidden).length,m.dj.hidden,!m.jade.hidden,!!m.signs["22,13"],!!m.signs["4,8"]]}')
        verif('Le club : 4 danseuses, 5 fêtards, 2 dealers, pas encore de DJ, Jade, salon privé, bar', r == [4, 5, 2, True, True, True, True], str(r))
        etape(g, 'await pnJade()', 'F().pnQ===1', 'Jade : le club est à elles, deux dealers à chasser')
        etape(g, 'await pnDealer(0);await pnDealer(1)', 'F().pnD1&&F().pnD2', 'Combats contre Momo et Lulu', 400)
        verif('… les dealers sont partis', g.js('()=>PERRON.dealers.every(d=>d.c.hidden)'), '')
        etape(g, 'await pnJade()', 'F().pnQ===2', 'Jade : la caisse de la soirée (+3 000 €), succès')
        verif('… succès « Le grand ménage »', g.js('()=>!!S.ach.perron1'), '')
        etape(g, 'await pnJade()', 'F().pnQ===2', 'Avant le chapitre 6 : la suite attend')
        etape(g, 'F().ch6done=1;await pnJade()', 'F().pnQ===3', 'Après le chapitre 6 : trouver un DJ')
        etape(g, 'await goMap(BUEREN,5,4,"up");await NPC.lilperron.talk()', 'F().pnQ===4', 'Lil Perron accepte de mixer')
        etape(g, 'await goMap(PERRON,15,13,"right");window.__danseBot=true;window.__choix=[0];await pnJade()', 'F().pnQ===5', 'Soirée d\'ouverture : jeu de lumières (bot)', 400)
        g.p.clock.run_for(500)
        r = g.js('()=>[!!S.bag.cartenb,!!S.ach.perron2,!PERRON.dj.hidden,PERRON.npcs.length,PERRON.danseuses.length,!PERRON.jadeShow,camMode,player.g.visible!==false,!PERRON.jade.hidden]')
        verif('… Carte Nuit Blanche, DJ aux platines, scène rangée', r[:3] == [True, True, True] and r[4:] == [4, True, 'follow', True, True], str(r))
        g.js('()=>{window.__danseBot=false;S.party.forEach(p=>p.hp=Math.ceil(p.mhp/2))}')
        m0 = g.js('()=>S.money')
        etape(g, 'window.__choix=[0];await pnBar()', 'true', 'Bar : un Pèkèt offert (carte VIP), l\'équipe reprend des forces')
        verif('… gratuit, +20 % de PV', g.js('()=>S.money') == m0 and g.js('()=>S.party.every(p=>p.hp>Math.ceil(p.mhp/2))'), '')
        etape(g, 'window.__choix=[1];await pnSalon()', 'F().pnSalon===1', 'Salon privé (offert avec la carte), fondu propre')
        verif('… écran revenu', g.js('()=>document.getElementById("fade").style.opacity==="0"&&camMode==="follow"'), '')
        etape(g, 'await pnJade()', 'F().pnQ===5', 'Avant le chapitre 7 : la suite attend')
        etape(g, 'F().ch7done=1;await pnJade()', 'F().pnQ===6&&!!S.bag.carnetnoir', 'Après le chapitre 7 : le carnet noir du Baron')
        etape(g, 'await goMap(MAPS.gym_l,5,4,"up");await MAPS.gym_l.npcs.find(n=>n.__pn).talk()', 'F().pnQ===7', 'L\'Inspecteur Lambert reçoit le carnet')
        verif('… carnet remis, succès', g.js('()=>!S.bag.carnetnoir&&!!S.ach.perron3'), '')
        n0 = g.js('()=>PERRON.npcs.length')
        etape(g, 'await goMap(PERRON,15,13,"right");F().fin=1;await pnJade()', 'F().pnQ===8', 'Après la fin : la nuit des héros avec toute la bande', 400)
        verif('… la bande repart, succès', g.js('()=>PERRON.npcs.length') == n0 and g.js('()=>!!S.ach.perron4'), str([n0, g.js('()=>PERRON.npcs.length')]))
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Les Nuits du Perron', 'Nuits du Perron' in j, j[-160:])
        icones = g.js('()=>["carnetnoir","cartenb"].every(k=>!!ICON[k])')
        verif('Icônes des nouveaux objets', icones, '')
        g.js('()=>{OPT.bauto=0;window.__auto=false}')
        err = [e for e in g.console if 'favicon' not in e]
        verif('Aucune erreur JS pendant le test', not err, ' ; '.join(e[:140] for e in err[:3]))
        print('%d/%d vérifications OK' % (sum(OK), len(OK)))


if __name__ == '__main__':
    main(); sys.exit(0 if all(OK) else 1)
