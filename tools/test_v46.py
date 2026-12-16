"""v4.6 : fiche détaillée des objets du Sac, écran du Carnet d'élevage, Grand Concours de la Scène (Théâtre Tchantchès,
Adnan et la bande, mini-jeu de danse en QTE, pièce en trois tableaux, soirée libre), vraie porte du théâtre.
Usage : python tools/test_v46.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright


def etape(g, code, cond, nom, max_s=200):
    g.js('()=>{window.__auto=true;window.__danseBot=true;runScript(async()=>{%s})}' % code)
    ok = g.attendre('(' + cond + ')&&' + g.libre(), max_s)
    verif(nom, ok, g.js('()=>[cur&&cur.id,F().thQ,F().thBest,!!document.querySelector("#danseOv.on")]'))


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url)
        g.js('()=>{F().sac=1;S.bag.carnet=1;S.bag.sirop=2;S.eggs=[mkEgg("pigeolet")];const R=ranchS();R.pens[0].mons=[mkMon("ratoir",20),mkMon("ratoir",21)];R.pens[0].mons[0].gender="m";R.pens[0].mons[1].gender="f"}')
        # fiche d'un objet depuis le Sac
        g.js('()=>{SAC.tab="soins";SAC.sel=null;runScript(async()=>{await bagScreen()})}'); g.p.clock.run_for(600)
        g.js('()=>document.querySelector("#sacOv .sacS[data-k=sirop]").click()'); g.p.clock.run_for(300)
        verif('Sac : l\'objet choisi propose sa « Fiche »', g.js('()=>!!document.querySelector("#sacOv .sacD .fChip")'), '')
        g.js('()=>document.querySelector("#sacOv .sacD .tx").click()'); g.p.clock.run_for(500)
        r = g.js('()=>{const o=document.getElementById("ficheOv");return [!!o&&getComputedStyle(o).display!=="none",o&&o.querySelector(".fN").textContent,o&&o.querySelector(".fD").textContent===ITEMS.sirop.d]}')
        verif('Fiche complète : nom, description entière, usage', r[0] and r[2], str(r))
        g.js('()=>document.getElementById("fX").click()'); g.p.clock.run_for(300); g.js('()=>document.getElementById("sacX").click()'); g.attendre(g.libre(), 30)
        # le carnet depuis sa fiche
        g.js('()=>{runScript(async()=>{await ficheScreen("carnet")})}'); g.p.clock.run_for(500); g.js('()=>document.getElementById("fOpen").click()'); g.p.clock.run_for(500)
        r = g.js('()=>{const o=document.getElementById("carnetOv");return [!!o&&getComputedStyle(o).display!=="none",o.querySelectorAll(".cnEgg:not(.vide)").length,o.querySelectorAll(".cnPen").length,/adorent|entendent|Pas d/.test(o.textContent),o.scrollHeight<=o.clientHeight+2]}')
        verif('Carnet d\'élevage : œufs, enclos, entente, sans défilement', r == [True, 1, 2, True, True], str(r))
        g.js('()=>document.getElementById("cnX").click()'); g.attendre(g.libre(), 30)
        # théâtre
        r = g.js('()=>{THEA.anim.forEach(f=>f(1,.016));return [!!THEA.adnan,!!THEA.adnan.hidden,THEA.troupe.length]}')
        verif('Théâtre : Adnan caché tant que Tchantchès n\'est pas revenu', r == [True, True, 4], str(r))
        g.js('()=>{F().tchQ=5;S.party.length=0;S.party.push(mkMon("laikador",30),mkMon("ratoir",25));refreshFollower()}')
        r = g.js('()=>{THEA.anim.forEach(f=>f(1,.016));return [!THEA.adnan.hidden,THEA.troupe.every(c=>c.hidden)]}')
        verif('Après le spectacle de Tchantchès : Adnan est là, la troupe pas encore', r == [True, True], str(r))
        etape(g, 'window.__choix=[1];await goMap(THEA,6,5,"up");await thAdnan()', 'F().thQ===2', 'Adnan réunit la troupe, choix de la vedette, répétition', 300)
        r = g.js('()=>{THEA.anim.forEach(f=>f(1,.016));return [F().thStar,THEA.troupe.every(c=>!c.hidden),!THEA.star,!THEA.dz]}')
        verif('Vedette choisie, la troupe est sur place, scène rangée', r == [1, True, True, True], str(r))
        etape(g, 'window.__choix=[0];await thAdnan()', 'F().thQ===3', 'Concours : trois tableaux dansés, victoire', 500)
        r = g.js('()=>[!!S.bag.masque,!!S.ach.scene,F().thNote>76,THEA.troupe.every(c=>{THEA.anim.forEach(f=>f(1,.016));return c.hidden})]')
        verif('Masque d\'or, succès « Bête de scène », record, la troupe repart', r == [True, True, True, True], str(r))
        b0 = g.js('()=>S.money')
        etape(g, 'window.__choix=[0];await thAdnan()', 'true', 'Soirée libre (148 BPM)', 300)
        verif('Soirée libre : le chapeau du public, record', g.js('()=>S.money') > b0 and g.js('()=>F().thBest>0'), str(g.js('()=>S.money')) + ' / ' + str(b0))
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : Le Grand Concours de la Scène', 'Concours de la Scène' in j, j[-160:])
        r = g.js('()=>{const n=document.querySelectorAll("#danseOv .dzNote").length;return [n,!document.querySelector("#danseOv.on"),!!window.danseJeu]}')
        verif('Mini-jeu rangé après la danse', r[1], str(r))
        g.js('()=>{window.__auto=false;window.__danseBot=false}')
        # le mini-jeu sans bot : sans rien toucher, tout est raté (le jeu ne gagne pas tout seul)
        g.js('()=>{window.__dz=null;danseJeu({titre:"t",bpm:160,temps:8,qte:1}).then(r=>window.__dz=r)}'); g.p.clock.run_for(9000)
        g.js('()=>{const b=document.getElementById("dzOk");b&&b.click()}'); g.p.clock.run_for(300)
        r = g.js('()=>window.__dz&&[window.__dz.score,window.__dz.rates>0,window.__dz.note]')
        verif('Sans toucher l\'écran : score 0, note D', r == [0, True, 'D'], str(r))
        err = [e for e in g.console if 'favicon' not in e]
        verif('Aucune erreur JS pendant le test', not err, ' ; '.join(e[:140] for e in err[:3]))
        print('%d/%d vérifications OK' % (sum(OK), len(OK)))


if __name__ == '__main__':
    main(); sys.exit(0 if all(OK) else 1)
