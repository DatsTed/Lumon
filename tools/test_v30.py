"""Test de la v3.0 : écran titre épique, écran VS, gros coups, tension à PV bas, Lien de Laïka, devlog.
Usage : python tools/test_v30.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import verif, OK
from playwright.sync_api import sync_playwright

DLG = "(()=>{const d=document.getElementById('dlg');if(d.style.display==='block'&&!document.querySelector('#dch button'))d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return true})()"
MENU = "(()=>{const b=document.getElementById('a1');return !!b&&b.offsetParent!==null})()"


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 720}, service_workers='block')
        g = T.Partie(ctx, url, 'v30')
        g.attendre('document.getElementById("bNew").style.display==="inline-block"', 60)

        # --- 1. écran titre
        t = g.js('''()=>{const t=document.getElementById("title"),cs=getComputedStyle(t);return[t.classList.contains("ep"),cs.backgroundImage.slice(0,60),document.querySelectorAll("#title h1 span").length,document.querySelectorAll("#title .epShard").length,dayWeather(),ENV.night<.5,document.getElementById("ver").textContent]}''')
        verif('écran titre : style épique, fond transparent (le monde 3D se voit)', t[0] and 'rgba(8, 5, 18, 0.5)' in t[1] and t[2] == 6 and t[3] >= 12, str(t))
        verif('… beau temps et lumière de fin d’après-midi', t[4] == 'clair' and t[5], str(t))
        verif('… version 3.0 affichée', t[6].startswith('v3.0'), t[6])
        g.js('()=>{const x=document.getElementById("dlX");if(x)x.click()}')
        g.js('()=>{__seed(777);document.getElementById("bNew").click()}')
        g.attendre(g.libre() + '&&F().introDone', 300)
        g.js('()=>{window.__auto=false;OPT.bauto=0;S.name="Ted";S.party.length=0;S.party.push(mkMon("laikador",20));refreshFollower()}')
        verif('en jeu : la vraie météo revient', g.js('()=>typeof dayWeather()==="string"&&!!player'))

        # --- 2. écran VS pour une arène, pas pour un dresseur ordinaire
        g.js('()=>{window.__vs=0;const v=vsSplash;vsSplash=function(tr){window.__vs++;window.__vsTr=tr.key;return v(tr)};runScript(async()=>{window.__r=await battle({trainer:{name:"Ginette",key:"ginette",smart:.5,prize:100,mons:[mkMon("scorion",5)],win:"…",lose:"…"}})})}')
        g.p.clock.run_for(600)
        vs = g.js('()=>{const o=document.getElementById("vsOv");return[o.style.display,o.textContent.replace(/\\s+/g," ").slice(0,120)]}')
        verif('Ginette : écran VS (nom, titre d’arène, ton nom)', vs[0] == 'block' and 'Ginette' in vs[1] and 'Roche' in vs[1] and 'Ted' in vs[1], str(vs))
        g.js('()=>document.getElementById("vsOv").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))')
        verif('… un toucher le passe', g.js('()=>document.getElementById("vsOv").style.display==="none"'))
        g.attendre(DLG + '&&' + MENU, 60)

        # --- 3. gros coups et tension
        g.js('()=>hitNum(B.fm,"-12","#ffd84a")'); g.p.clock.run_for(100)
        verif('« SUPER EFFICACE ! » en grand + zoom', g.js('()=>{const h=document.getElementById("epHit");return h.style.display==="block"&&/SUPER EFFICACE/.test(h.textContent)&&camera.fov<45}'))
        g.p.clock.run_for(1200)
        g.js('()=>hitNum(B.fm,"-30","#ff3b5c")')
        verif('« COUP CRITIQUE ! »', g.js('()=>/COUP CRITIQUE/.test(document.getElementById("epHit").textContent)'))
        g.js('()=>hitNum(B.fm,"N.21 !","#ffd84a")')
        verif('… pas de bannière pour un texte qui n’est pas des dégâts', g.js('()=>/COUP CRITIQUE/.test(document.getElementById("epHit").textContent)'))
        g.js('()=>{B.me.hp=Math.round(B.me.mhp*.2);hud()}')
        verif('PV sous 25 % : bord rouge qui pulse + battements', g.js('()=>document.getElementById("lowOv").classList.contains("on")&&!!EPIC.hb'))
        g.js('()=>{B.me.hp=B.me.mhp;hud()}')
        verif('… PV remontés : plus rien', g.js('()=>!document.getElementById("lowOv").classList.contains("on")&&!EPIC.hb'))

        # fin du combat de Ginette
        g.js('()=>{if(B){foeM().hp=1}window.__auto=true}')
        g.attendre(DLG + '&&!B', 200)
        verif('fin du combat : bannières et bord rouge effacés, caméra normale', g.js('()=>!B&&!document.getElementById("lowOv").classList.contains("on")&&camera.fov===45&&!EPIC.hb'), str(g.js(T.DIAG))[:300])

        # --- 4. le Lien de Laïka (combat sauvage contre un Hautfourno niveau 70 qui frappe fort)
        g.attendre(g.libre(), 60)
        g.js('()=>{window.__auto=false;const m=S.party[0];m.hp=3;window.__lc=lienChance;lienChance=()=>1;window.__lien=0;const l=lienLaika;lienLaika=async function(x){window.__lien++;return l(x)};runScript(async()=>{await battle({wild:mkMon("hautfourno",70)})})}')
        g.attendre(DLG + '&&' + MENU, 60)
        g.js('()=>{window.__auto=true}')
        g.attendre(DLG + '&&window.__lien>0', 150); g.p.clock.run_for(300)
        verif('Lien de Laïka : un coup fatal → elle tient bon à 1 PV', g.js('()=>window.__lien===1&&!!B&&B.lien===1&&B.me.hp<=1'), str(g.js('()=>[window.__lien,B&&B.me.hp,B&&B.lien]')))
        g.js('()=>{lienChance=window.__lc}')
        g.js('()=>{window.__auto=true}')
        g.attendre(DLG + '&&!B&&' + g.libre(), 200)
        verif('… combat terminé sans blocage', g.js('()=>!B'))

        # --- 5. pas d'écran VS pour un dresseur ordinaire
        g.attendre(g.libre(), 60)
        g.js('()=>{window.__vs=0;runScript(async()=>{await battle({trainer:{name:"Gamin",key:"kid",smart:.2,prize:10,mons:[mkMon("pigeolet",2)],win:"…",lose:"…"}})})}')
        g.p.clock.run_for(600)
        verif('dresseur ordinaire : pas d’écran VS', g.js('()=>window.__vs===0&&document.getElementById("vsOv").style.display!=="block"'))
        g.js('()=>{window.__auto=true}')
        g.attendre(DLG + '&&!B&&' + g.libre(), 200)

        # --- 6. devlog
        g.js('()=>{localStorage.removeItem("lumons_devlog");runScript(devlogScreen)}'); g.p.clock.run_for(500)
        verif('devlog : v3.0 en premier, sans défilement', g.js('()=>{const o=document.querySelector("#dlOv .panel");return LUMONS_VER==="3.0"&&/Lumons v3.0/.test(o.textContent)&&/Écran VS/.test(o.textContent)&&o.scrollHeight<=o.clientHeight+2&&o.getBoundingClientRect().bottom<=innerHeight}'),
              str(g.js('()=>{const o=document.querySelector("#dlOv .panel"),r=o.getBoundingClientRect();return[o.scrollHeight,o.clientHeight,r.top,r.bottom]}')))
        g.js('()=>document.getElementById("dlX").click()'); g.p.clock.run_for(300)
        err = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not err, str(err)[:500])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
