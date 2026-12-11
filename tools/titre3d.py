"""Capture de l'écran titre en vrai rendu 3D (v3.0). Usage : python tools/titre3d.py <dossier>"""
import os, sys, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from vrai3d import Vrai
from playwright.sync_api import sync_playwright
out = sys.argv[1] if len(sys.argv) > 1 else '.'
srv = T.serveur(os.path.join(T.RACINE, 'game'))
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
    g = Vrai(ctx, 'http://127.0.0.1:%d/index.html' % srv.server_address[1], 'titre')
    for _ in range(300):
        if g.js('()=>typeof THREE!=="undefined"&&document.getElementById("bNew").style.display==="inline-block"'): break
        time.sleep(.2); g.p.clock.run_for(100)
    g.p.clock.run_for(1500); time.sleep(.5)
    g.js('()=>{const x=document.getElementById("dlX");if(x)x.click()}')
    for k, ms in enumerate([300, 2500, 6000]):
        g.p.clock.run_for(ms); time.sleep(1.2); g.p.screenshot(path=out + '/titre_%d.png' % k); print('capture', k)
    g.js('()=>document.getAnimations().forEach(a=>a.finish&&a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest("#title h1")&&(a.currentTime=4000))'); time.sleep(.5); g.p.screenshot(path=out + '/titre_3.png')
    print('etat:', g.js('()=>[camera.position.toArray().map(v=>+v.toFixed(1)),TOWN.group.visible,cur&&cur.id,ENV.night,renderer.info.render.calls,!!document.querySelector("#dlOv.show"),getComputedStyle(document.getElementById("fade")).opacity]'))
    g.js('()=>{document.getElementById("title").style.visibility="hidden"}'); time.sleep(.6); g.p.screenshot(path=out + '/titre_sans.png')
    print('erreurs :', g.console + g.js('()=>__errs'))
    b.close()
