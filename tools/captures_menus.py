"""Captures de tous les menus (pour la charte graphique). Usage : python tools/captures_menus.py <dossier> [suffixe]"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import time
import test as T
from test_histoire import partie
from playwright.sync_api import sync_playwright

OUT = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('TEMP', '.')
SUF = sys.argv[2] if len(sys.argv) > 2 else ''
TUILE = '()=>{const r=document.querySelectorAll("#pList > *")[%d].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}'
PREP = '()=>{window.__auto=false;window.__choix=null;kcardShow=()=>{};if(typeof qcardShow==="function")qcardShow=()=>{};F().sac=1;S.name="Ted";S.money=1234;S.party.length=0;for(const[s,l]of[["laikador",22],["chicorin",18],["scorion",15]])S.party.push(mkMon(s,l));S.party[1].hp=8;for(const k of ["lumisphere","sirop","supersirop","speculoos","eclat_feu","braceletEclat"])S.bag[k]=3;S.dex.seen.laikador=S.dex.caught.laikador=1;S.dex.seen.chicorin=S.dex.caught.chicorin=1;rebuildHero();refreshFollower()}'


def snap(g, nom):
    time.sleep(.9); g.js('()=>document.getAnimations().forEach(a=>{try{if(a.effect&&a.effect.getComputedTiming().iterations!==Infinity)a.finish()}catch(e){}})')
    g.p.screenshot(path=os.path.join(OUT, nom + SUF + '.png'))


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def neuf():
            ctx = b.new_context(viewport={'width': 400, 'height': 720}, service_workers='block')
            g = partie(ctx, url); g.p.clock.run_for(2500); g.js(PREP); g.p.clock.run_for(2500); return ctx, g
        ctx, g = neuf()
        snap(g, '00_jeu')
        g.js('()=>{runScript(async()=>{await say("Prof. Verhaegen","Bonjour {P} ! Voici une réplique assez longue pour voir comment la boîte de dialogue se comporte sur deux lignes.")})}'); g.p.clock.run_for(1500); snap(g, '01_dialogue')
        g.js("()=>{const d=document.getElementById('dlg');d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"); g.p.clock.run_for(600)
        g.js('()=>{runScript(async()=>{await choose("Dolba","On fait un combat ?",["Oui !","Plus tard"])})}'); g.p.clock.run_for(1500); snap(g, '02_choix')
        ctx.close()
        for i, nom in [(None, '03_menu'), (0, '04_equipe'), (2, '05_lumidex'), (3, '06_dresseur'), (6, '07_options'), (7, '08_quetes'), (8, '09_succes'), (9, '10_liens'), (12, '11_sauvegardes'), (5, '12_carte')]:
            ctx, g = neuf()
            g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(800)
            if i is not None:
                g.p.mouse.click(*g.js(TUILE % i)); g.p.clock.run_for(1200)
            snap(g, nom)
            if i == 0:
                g.p.mouse.click(*g.js(TUILE % 1)); g.p.clock.run_for(1000); snap(g, '04b_fiche')
            ctx.close()
        ctx, g = neuf()
        g.js('()=>{OPT.bauto=0;runScript(async()=>{await battle({wild:mkMon("pigeolet",5)})})}')
        for _ in range(40):
            g.p.clock.run_for(400); g.js("()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
            if g.js('()=>!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null'): break
        snap(g, '13_combat')
        g.js('()=>document.getElementById("a1").click()'); g.p.clock.run_for(500); snap(g, '14_attaques')
        g.js('()=>document.getElementById("mb").click()'); g.p.clock.run_for(300)
        g.js('()=>document.getElementById("a2").click()'); g.p.clock.run_for(800); snap(g, '15_sac_combat')
        ctx.close()
        b.close()


if __name__ == '__main__':
    main()
