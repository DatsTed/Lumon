"""v5.2 : l'écran des Succès réorganisé (Menu → Succès) — un seul écran sans défilement, progression, 5 onglets,
grille de médailles, détail du succès touché, succès du Perron cachés aux moins de 18 ans.
Usage : python tools/test_v52.py [dossier des captures]"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('TEMP', '.')


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url)
        g.js('()=>{S.age18=false;S.ach={prologue:1,badge1:1,egg:1,cazier:1,hw1:1}}')
        g.js('()=>{window.__auto=false;window.__fin=0;runScript(async()=>{await openMenu();window.__fin=1})}')
        g.attendre('document.querySelectorAll("#pList > *").length>3', 30)
        g.js('()=>{const t=[...document.querySelectorAll("#pList > *")].find(e=>e.textContent.includes("Succès"));t.click()}')
        verif('Menu → Succès : le nouvel écran', g.attendre('document.getElementById("achOv")&&getComputedStyle(document.getElementById("achOv")).display!=="none"', 30), '')
        n = g.js('()=>Object.keys(ACH).length')
        r = g.js('()=>document.querySelector("#achOv .achH span").textContent')
        verif('Moins de 18 ans : les 4 succès du Perron sont cachés', r == '5 / %d' % (n - 4), r)
        verif('5 onglets, une grille, un détail', g.js('()=>document.querySelectorAll("#achOv .achT button").length===5&&!!document.querySelector("#achOv .achG")&&!!document.querySelector("#achOv .achD")'), '')
        pages = []
        for i in range(5):
            g.js('(i)=>{document.querySelectorAll("#achOv .achT button")[i].click()}', i)
            pages.append(g.js('()=>{const o=document.querySelector("#achOv .achBox");return [o.getBoundingClientRect().bottom<=innerHeight&&o.getBoundingClientRect().top>=0&&o.scrollHeight<=o.clientHeight+1,document.querySelectorAll("#achOv .achM").length]}'))
            g.p.screenshot(path=os.path.join(OUT, 'v52_succes_%d.png' % i))
        verif('Chaque onglet tient sur un écran (360 × 640), sans défilement', all(p[0] for p in pages), str(pages))
        verif('Tous les succès visibles sont rangés (aucun oublié)', sum(p[1] for p in pages) == n - 4, str([p[1] for p in pages]))
        g.js('()=>{document.querySelectorAll("#achOv .achT button")[0].click();document.querySelector("#achOv .achM[data-k=badge1]").click()}')
        verif('Toucher une médaille obtenue : nom, « Obtenu », comment l\'obtenir', g.js('()=>{const d=document.querySelector("#achOv .achD").textContent;return d.includes("Médaille Terril")&&d.includes("Obtenu")&&d.includes("Ginette")}'), '')
        g.js('()=>{document.querySelector("#achOv .achM[data-k=champion]").click()}')
        verif('… une médaille à débloquer : cadenas et « À débloquer »', g.js('()=>document.querySelector("#achOv .achM[data-k=champion] span").textContent==="🔒"&&document.querySelector("#achOv .achD").textContent.includes("À débloquer")'), '')
        g.p.screenshot(path=os.path.join(OUT, 'v52_succes_detail.png'))
        g.js('()=>{document.getElementById("achX").click()}')
        verif('Fermer : retour au Menu', g.attendre('getComputedStyle(document.getElementById("achOv")).display==="none"&&document.querySelectorAll("#pList > *").length>3', 20), '')
        g.js('()=>{document.getElementById("pBack").click()}')
        g.attendre('window.__fin===1', 20)
        g.js('()=>{S.age18=true}')
        g.js('()=>{achScreen()}')
        r = g.js('()=>document.querySelector("#achOv .achH span").textContent')
        verif('18 ans et plus : les succès du Perron apparaissent', r == '5 / %d' % n, r)
        g.js('()=>{document.querySelectorAll("#achOv .achT button")[2].click()}')
        verif('… dans « Amis et nuits », et l\'onglet tient toujours sur un écran', g.js('()=>{const o=document.querySelector("#achOv .achBox");return !!document.querySelector("#achOv .achM[data-k=perron1]")&&o.getBoundingClientRect().bottom<=innerHeight}'), '')
        g.p.screenshot(path=os.path.join(OUT, 'v52_succes_adulte.png'))
        g.js('()=>{document.getElementById("achX").click()}')
        err = [e for e in g.console if 'favicon' not in e]
        verif('Aucune erreur JS pendant le test', not err, ' ; '.join(e[:160] for e in err[:3]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))


if __name__ == '__main__':
    main(); sys.exit(0 if all(OK) else 1)
