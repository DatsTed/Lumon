"""v4.5 : corrections demandées par Ted — pont de la Route 4 (panneau de la Taupe), Doudoune, son en arrière-plan,
bouton « Passer » du mode test, journal aligné sur les lignes, Liègenoir (rue des Vitrines), quai d'Anvers, clôtures.
(Ponts, barrières et sorties de toutes les cartes : tools/test_ponts.py.)
Usage : python tools/test_v45.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url)
        r = g.js('()=>[walkable(ROUTE4,16,23),!ROUTE4.signs["16,23"]]')
        verif('Route 4 : le milieu du pont est libre (plus de panneau de la Taupe)', r == [True, True], str(r))
        r = g.js('''()=>{const out=[];for(const m of Object.values(MAPS)){if(!m||!m.T||!m.signs)continue;for(const k of Object.keys(m.signs)){const[x,z]=k.split(',').map(Number);
          const f=m.signs[k];if(typeof f!=='function'||!/aupe/.test(String(f)))continue;if(hidPassage(m,x,z))out.push(m.id+' '+k)}}return out}''')
        verif('Aucun panneau de la Taupe au bord de l\'eau ou dans un couloir', r == [], str(r))
        r = g.js('()=>{const d=NPC.doudoune;return [d.x,d.z,walkable(TOWN,d.x,d.z+1),Math.abs(d.x-NPC.mom.x)<=2]}')
        verif('Ixellette : Doudoune à côté de Françoise, abordable par le sud', r == [6, 21, True, True], str(r))
        r = g.js('()=>[!!LIE.doors["29,19"],!!LIE.doors["25,23"],!LIE.doors["28,19"],!LIE.doors["28,23"]]')
        verif('Liègenoir : portes de la rue des Vitrines au centre des façades', r == [True, True, True, True], str(r))
        r = g.js('()=>[ANV.T[7].slice(1,12).every(t=>t==="F"),ANV.T[7].slice(16,29).every(t=>t==="F"),[1,5,11,16,28].every(x=>!walkable(ANV,x,7))]')
        verif('Anvers : garde-corps du quai, seule la barrière du milieu ouvre le passage', r == [True, True, True], str(r))
        # son coupé en arrière-plan
        r = g.js('''async()=>{audioInit();if(!AC)return 'pas de son';await AC.resume();Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));
          await new Promise(r=>setTimeout(r,300));const a=AC.state;Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,300));return [a,AC.state]}''')
        verif('Son : coupé quand le jeu passe en arrière-plan, revient au retour', r == ['suspended', 'running'], str(r))
        # bouton Passer du mode test
        g.js('()=>{S.testMode=1;window.__res=null;runScript(async()=>{window.__res=await battle({wild:mkMon("ratoir",5)})})}')
        ok = g.attendre('!!document.getElementById("v45skip")', 60)
        verif('Mode test : bouton « Passer » pendant le combat', ok, '')
        g.js('()=>document.getElementById("v45skip").click()')
        ok = g.attendre('window.__res==="win"&&!B&&' + g.libre(), 120)
        verif('Passer = combat gagné, retour sur la carte, bouton retiré', ok and g.js('()=>!document.getElementById("v45skip")'), str(g.js('()=>[window.__res,!!B]')))
        g.js('()=>{S.testMode=0;window.__res=null;runScript(async()=>{window.__res=await battle({wild:mkMon("ratoir",5)})})}')
        g.attendre('!!B&&!!document.getElementById("a4")', 60)
        verif('Hors mode test : pas de bouton « Passer »', not g.js('()=>!!document.getElementById("v45skip")'), '')
        g.js('()=>{OPT.bauto=1;window.__auto=true}'); g.attendre('!B&&' + g.libre(), 200); g.js('()=>{OPT.bauto=0;window.__auto=false}')
        # journal : interligne de 24 px
        g.js('()=>{runScript(async()=>{await questScreen()})}'); g.p.clock.run_for(1500)
        r = g.js('''()=>{const P=document.querySelector("#qOv .panel"),s=getComputedStyle(P);const els=[...P.querySelectorAll(".qh,.qmain,.qst,.qc")];
          return [s.lineHeight,els.every(e=>Math.abs(Math.round(e.offsetHeight)%24)<1),els.every(e=>e.offsetParent===P&&(e.offsetTop-24)%24===0)]}''')
        verif('Journal : chaque ligne de texte posée sur une ligne du carnet', r == ['24px', True, True], str(r))   # (offsetTop : la mise en page, sans l'animation d'ouverture)
        g.js('()=>document.getElementById("qX").click()')
        print('%d/%d vérifications OK' % (sum(OK), len(OK)))
        b.close()


if __name__ == '__main__':
    main(); sys.exit(0 if all(OK) else 1)
