"""Mini-jeux au doigt (v2.8.1) : séquence ADN de la fusion, grue, escalier, joute, pêche à la crevette.
Imite un vrai toucher : on appuie, le chrono du mini-jeu tourne pendant l'appui, puis on relâche.
Avant la v2.8.1, la fenêtre était reconstruite entre les deux : le toucher était perdu et l'animation d'ouverture rejouait.
Usage : python tools/test_minijeux.py [--sans-correctif]"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

SANS = '--sans-correctif' in sys.argv


def tap(g, sel, appui_ms=1100):
    """Toucher lent : appui, le temps passe (le chrono redessine), relâchement."""
    # l'animation d'ouverture (0,3 s, une seule fois) tourne en temps réel alors que l'horloge du test est simulée : on la termine
    box = g.js('(s)=>{document.getAnimations().forEach(a=>{if(a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest(".ov"))a.finish()});const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}', sel)
    g.p.mouse.move(box[0], box[1]); g.p.mouse.down(); g.p.clock.run_for(appui_ms); g.p.mouse.up(); g.p.clock.run_for(30)


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 720}, service_workers='block')
        g = partie(ctx, url)
        if SANS:  # on retire le correctif dans la page : retour au comportement d'avant
            g.js('()=>{for(const id of["dna","crane","stairs","joute","crevette"])delete document.getElementById(id).innerHTML}')
        g.js('()=>{window.__auto=false}')

        # --- 1. séquence ADN de la fusion
        g.js('()=>{window.__q=null;dnaGame().then(q=>window.__q=q)}'); g.p.clock.run_for(400)
        g.js('()=>{window.__panel=document.querySelector("#dna .panel")}')
        C = {'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G'}
        seq = g.js('()=>[...document.querySelectorAll("#dna .dnab b")].map(e=>e.textContent)')
        for k, base in enumerate(seq):
            tap(g, '#dna .dnk[data-b="%s"]' % C[base], 600 if k % 2 else 1100)
        prog = g.js('()=>document.querySelectorAll("#dna .dnab.ok").length')
        verif('ADN : 8 touchers lents (le chrono tourne pendant l’appui) → les 8 bases comptées', prog == 8 or g.js('()=>/PARFAITE/.test(document.getElementById("dna").textContent)'), 'bases validées : %s' % prog)
        verif('… la fenêtre n’est pas reconstruite (pas d’animation qui rejoue)', g.js('()=>document.querySelector("#dna .panel")===window.__panel'))
        g.p.clock.run_for(2000)
        verif('… séquence PARFAITE', g.js('()=>window.__q===2'), str(g.js('()=>window.__q')))
        # une 2e fusion : la fenêtre se rouvre proprement
        g.js('()=>{window.__q=null;dnaGame().then(q=>window.__q=q)}'); g.p.clock.run_for(400)
        verif('… 2e fusion : nouvelle séquence, rien de l’ancienne', g.js('()=>document.querySelectorAll("#dna .dnab").length===8&&!document.querySelector("#dna .dnab.ok")&&/Séquençage/.test(document.getElementById("dna").textContent)'))
        seq = g.js('()=>[...document.querySelectorAll("#dna .dnab b")].map(e=>e.textContent)')
        tap(g, '#dna .dnk[data-b="%s"]' % seq[0], 300)  # mauvaise base exprès (la même, pas la complémentaire, sauf si identique)
        verif('… une erreur est signalée (bouton rouge, erreurs : 1)', seq[0] in 'AGTC' and (g.js('()=>/erreurs : 1/.test(document.getElementById("dna").textContent)')), g.js('()=>document.querySelector("#dna .dnah").textContent'))
        g.p.clock.run_for(15000)

        # --- 2. grue du port
        g.js('()=>{window.__r=null;craneGame().then(r=>window.__r=r)}'); g.p.clock.run_for(400)
        for n in range(1, 10):
            tap(g, '#crane .crc[data-n="%d"]' % n, 900)
        g.p.clock.run_for(300)
        verif('grue : 9 touchers lents → les 9 containers dans l’ordre', g.js('()=>window.__r===true'), str(g.js('()=>[window.__r,document.getElementById("crane").textContent.slice(0,80)]')))

        # --- 3. escalier de Bueren : on compte les marches avec des touchers lents
        g.js('()=>{window.__r=null;escalierJeu().then(r=>window.__r=r)}'); g.p.clock.run_for(400)
        for k in range(6):
            tap(g, '#stairs .stf[data-p="%s"]' % ('g' if k % 2 == 0 else 'd'), 1050)
        verif('escalier : 6 pas lents → 42 marches', g.js('()=>/42 \\/ 374/.test(document.getElementById("stairs").textContent)'), g.js('()=>document.querySelector("#stairs .stbar b").textContent'))
        g.p.clock.run_for(40000)

        # --- 4. joute d'échasses (redessinée 20 fois par seconde)
        g.js('()=>{window.__r=null;jouteJeu().then(r=>window.__r=r)}'); g.p.clock.run_for(300)
        g.js('()=>{window.__panel=document.querySelector("#joute .panel")}')
        x0 = g.js('()=>document.querySelector("#joute i").style.left')
        tap(g, '#joute .jtb[data-p="d"]', 250)
        g.p.clock.run_for(200)
        verif('joute : un toucher de 250 ms penche bien le joueur', g.js('(x0)=>document.querySelector("#joute i").style.left!==x0', x0) and g.js('()=>document.querySelector("#joute .panel")===window.__panel'))
        g.p.clock.run_for(20000)

        # --- 5. pêche à la crevette (redessinée 20 fois par seconde) : on lance quand le cheval est sur le banc
        g.js('()=>{window.__r=null;crevetteJeu().then(r=>window.__r=r)}'); g.p.clock.run_for(200)
        g.js('()=>{const b=document.querySelector("#crevette .crv");window.__clic=0;window.__b0=b;b.addEventListener("click",()=>window.__clic++)}')
        for _ in range(3):
            tap(g, '#crevette .crv', 200); g.p.clock.run_for(300)
        verif('pêche : 3 touchers de 200 ms → 3 lancers de filet reçus', g.js('()=>window.__clic===3'), str(g.js('()=>window.__clic')))
        g.p.clock.run_for(25000)

        err = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not err, str(err)[:400])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
