"""v5.1 : l'autoroute d'Ardenval — la Carte Ruber VIP (tuile du Menu, bouton « Utiliser » de sa fiche), le menu de la carte
(taxi, autoroute, course), le voyage avec Alex (cinématique, autoroute, arrivée), la course High & Rouillé simulée
(window.__courseBot), les gains, le record, les succès et le journal. La vraie course est vérifiée par tools/vrai3d.py v51.
Usage : python tools/test_v51.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright


def etape(g, code, cond, nom, max_s=240):
    g.js('()=>{window.__auto=true;window.__fin=0;runScript(async()=>{%s;window.__fin=1})}' % code)
    ok = g.attendre('window.__fin===1&&(' + cond + ')&&' + g.libre(), max_s)
    verif(nom, ok, g.js('()=>[cur&&cur.id,player.x,player.z,S.money,F().hwC||0,F().hwW||0]'))


def clic(g, sel, max_s=20):
    return g.attendre('(()=>{const b=document.querySelector(%r);if(b&&b.offsetParent!==null){b.click();return true}return false})()' % sel, max_s)


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url)
        g.js('()=>{S.party.length=0;S.party.push(mkMon("laikador",30));refreshFollower();S.money=1000;S.badges=["b1","b2","b3"];Object.assign(F(),{brux:1,charl:1,anv:1});delete S.bag.ruber}')
        verif("L'autoroute existe (carte, portiques, circulation)", g.js('()=>!!AUTOROUTE&&MAPS.autoroute===AUTOROUTE&&AUTOROUTE.anim.length>0&&!!HW.sign'), '')
        verif('Sans la carte : pas de tuile Ruber VIP ni de ligne au journal', g.js('()=>!journal().some(q=>q.html.includes("autoroute"))'), '')
        g.js('()=>{S.bag.ruber=1}')
        # le Menu : la tuile « Ruber VIP » ouvre la carte
        g.js('()=>{window.__auto=false;window.__fin=0;runScript(async()=>{await openMenu();window.__fin=1})}')
        ok = g.attendre('[...document.querySelectorAll("#pList *")].some(e=>e.textContent.trim().startsWith("Ruber VIP"))', 30)
        verif('Menu : une tuile « Ruber VIP »', ok, '')
        g.js('()=>{const t=[...document.querySelectorAll("#pList > *")].find(e=>e.textContent.includes("Ruber VIP"));t&&t.click()}')
        verif('… elle ouvre la Carte Ruber VIP (Taxi, Autoroute, Course)', clic(g, '#hwOv #hwAuto'), '')
        verif('… villes déjà visitées seulement', g.js('()=>{const t=[...document.querySelectorAll("#hwOv .vipV3 .btn")].map(b=>b.textContent);return t.includes("Ixellette")&&t.includes("Bruxellia")&&!t.includes("Bruges")}'),
              g.js('()=>[...document.querySelectorAll("#hwOv .vipV3 .btn")].map(b=>b.textContent).join(",")'))
        verif('… pas de défilement dans la carte', g.js('()=>{const o=document.querySelector("#hwOv .vipBox");return o.scrollHeight<=innerHeight}'), '')
        g.js('()=>{const b=[...document.querySelectorAll("#hwOv .vipV3 .btn")].find(b=>b.textContent==="Bruxellia");b.click()}')
        g.js('()=>{window.__auto=true;window.__courseBot={lumonsCourse:1,fin:1,rank:1,n:6,t:83.42}}')
        verif('… « La course ! »', clic(g, '#hwOv #hwC1'), '')
        ok = g.attendre('window.__fin===1&&' + g.libre(), 300)
        verif('Voyage avec Alex, course gagnée, arrivée à Bruxellia', ok and g.js('()=>cur.id===WMTP.bx[0]&&player.g.visible!==false'), g.js('()=>[cur.id,WMTP.bx,S.money,F().hwC,F().hwW]'))
        verif('… gains : 1er sur 6 (+6 500 € avec 3 médailles), record', g.js('()=>S.money===7500&&F().hwW===1&&F().hwBest===1&&F().hwT===83.42'), g.js('()=>[S.money,F().hwT]'))
        verif('… succès « Sur l\'autoroute », « Pied au plancher », « Roi de l\'autoroute »', g.js('()=>!!(S.ach.hw1&&S.ach.hwcourse&&S.ach.hwwin)'), '')
        verif('… HW.on remis à zéro, pas de voiture qui traîne', g.js('()=>HW.on===false&&!document.getElementById("courseOv")'), '')
        # course perdue, depuis la fiche de l'objet, retour au même endroit
        g.js('()=>{window.__courseBot={lumonsCourse:1,fin:1,rank:4,n:6,t:95}}')
        etape(g, 'await goMap(TOWN,18,20,"down");S.money=0', 'cur===TOWN', 'Retour à Ixellette')
        g.js('()=>{window.__fin=0;runScript(async()=>{await openMenu();window.__fin=1})}')
        g.attendre('document.querySelectorAll("#pList > *").length>3', 30)
        g.js('()=>{document.querySelectorAll("#pList > *")[1].click()}')
        verif('Menu → Sac', g.attendre('document.getElementById("sacOv")&&getComputedStyle(document.getElementById("sacOv")).display!=="none"', 30), '')
        g.js('()=>{ficheScreen("ruber")}')
        verif('… fiche de la carte : bouton « Utiliser »', clic(g, '#ficheOv .fB .btn'), '')
        verif('… Course (et retour ici)', clic(g, '#hwOv #hwRace'), '')
        ok = g.attendre('window.__fin===1&&' + g.libre(), 300)
        verif('Course perdue (4e) : 900 € × 1,3, retour à Ixellette au même endroit', ok and g.js('()=>cur===TOWN&&player.x===18&&player.z===20&&S.money===1150&&F().hwW===1&&F().hwC===2'),
              g.js('()=>[cur.id,player.x,player.z,S.money,F().hwC]'))
        # abandon : rien
        g.js('()=>{window.__courseBot={lumonsCourse:1,fin:1,forfeit:true}}')
        etape(g, 'await hwVoyage("ch",true)', 'cur.id===WMTP.ch[0]', 'Abandon : on arrive quand même, sans gain')
        verif('… pas de gain, pas de course comptée', g.js('()=>S.money===1150&&F().hwC===2'), '')
        # balade tranquille
        g.js('()=>{delete window.__courseBot}')
        etape(g, 'await hwVoyage("an",false)', 'cur.id===WMTP.an[0]', 'Balade tranquille vers Anversaille')
        verif('Journal : L\'autoroute d\'Ardenval', g.js('()=>journal().some(q=>q.html.includes("autoroute d\'Ardenval")||q.html.includes("L\'autoroute"))'), '')
        g.js('()=>{F().hwW=5;window.__courseBot={lumonsCourse:1,fin:1,rank:1,n:6,t:90}}')
        etape(g, 'await hwVoyage(null,true)', 'true', 'Cinquième victoire et plus')
        verif('… succès « Ruber Racing »', g.js('()=>!!S.ach.hw5'), '')
        # sécurité : si une partie se recharge sur l'autoroute, on revient au garage
        g.js('()=>{delete window.__courseBot;runScript(async()=>{gotoMap(AUTOROUTE,7,50,"up")})}')
        verif('Coincé sur l\'autoroute (partie rechargée) → retour au Garage Wagner', g.attendre('cur.id==="route3"&&' + g.libre(), 60), g.js('()=>cur.id'))
        verif('Icône de la carte', g.js('()=>!!ICON.ruber'), '')
        err = [e for e in g.console if 'favicon' not in e]
        verif('Aucune erreur JS pendant le test', not err, ' ; '.join(e[:160] for e in err[:3]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))


if __name__ == '__main__':
    main(); sys.exit(0 if all(OK) else 1)
