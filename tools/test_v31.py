"""Test de la v3.1 : méga-attaques (bouton, cinématique, dégâts, PP, disparition après le combat, soin de Floraison),
ceinture à Lumisphères puis sac à dos (livraison à Charleroc, écran à compartiments, utilisation d'un objet, sans défilement).
Usage : python tools/test_v31.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

DLG = "()=>{const d=document.getElementById('dlg');if(d.style.display==='block'&&!document.querySelector('#dch button'))d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return true}"
MENU = '()=>!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null&&document.getElementById("bMenu").style.visibility!=="hidden"&&document.getElementById("dlg").style.display!=="block"'
TUILE = '()=>{const r=document.querySelectorAll("#pList > *")[%d].getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}'


def avance(g, cond, n=80, pas=400):
    for _ in range(n):
        if g.js(cond): return True
        g.p.clock.run_for(pas); g.js(DLG)
    return g.js(cond)


def finir(g):
    """Met l'adversaire à 1 PV et le termine avec une vraie attaque (le pilote auto peut boucler sur une capacité de statut)."""
    g.js('()=>{if(B&&foeM())foeM().hp=1}')
    for _ in range(40):
        if g.js('()=>!B&&!busy'): return True
        if g.js(MENU):
            g.js('()=>document.getElementById("a1").click()'); g.p.clock.run_for(200)
            g.js('()=>{const b=[...document.querySelectorAll(".mvb:not(.empty):not(.mega)")].find(e=>/Puiss/.test(e.textContent)&&!e.disabled);if(b)b.click();else{const m=document.getElementById("mb");m&&m.click()}}')
        g.p.clock.run_for(400); g.js(DLG); g.js('()=>{const b=document.querySelector("#dch button");if(b)b.click()}')
    return g.js('()=>!B&&!busy')


def mega_combat(g, sp, lv=45):
    g.js('(a)=>{OPT.anim=1;S.party.length=0;S.party.push(mkMon(a[0],a[1]));S.bag.braceletEclat=1;window.__auto=false;OPT.bauto=0;const f=mkMon("pigeolet",30);f.spd=1;f.hp=f.mhp=900;runScript(async()=>{await battle({wild:f})})}', [sp, lv])
    avance(g, MENU)
    g.js('()=>{megaGain(100);document.getElementById("megaBtn").click()}')
    return avance(g, '()=>!!B&&!!B.pMega&&B.me.moves.length===5&&(' + MENU[4:] + ')', 120)


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        ctx = b.new_context(viewport={'width': 400, 'height': 720}, service_workers='block')
        g = partie(ctx, url); g.p.clock.run_for(2000)

        # ---------------- 1. méga-attaques
        verif('Méga-Laïkador : sa méga-attaque s’ajoute (5e capacité, 2 PP)', mega_combat(g, 'laikador') and g.js('()=>{const x=B.me.moves[4];return x.id==="eclipseCroc"&&x.pp===2}'), str(g.js('()=>B&&B.me.moves')))
        g.js('()=>document.getElementById("a1").click()'); g.p.clock.run_for(300)
        mb = g.js('()=>{const b=document.querySelector(".mvb.mega"),r=document.getElementById("mb");if(!b)return null;const a=b.getBoundingClientRect(),c=r.getBoundingClientRect();return[b.textContent,Math.abs(a.top-c.top)<4,a.bottom<=innerHeight]}')
        verif('… bouton « ⚡ MÉGA-ATTAQUE Croc d’Éclipse » à côté de Retour', bool(mb) and 'MÉGA-ATTAQUE' in mb[0] and "Croc d'Éclipse" in mb[0] and mb[1] and mb[2], str(mb))
        g.js('()=>{window.__h0=foeM().hp;window.__cine=0;const c=megaCine;megaCine=async function(){window.__cine++;window.__ov=document.getElementById("maOv").style.display;const r=await c.apply(this,arguments);window.__ov2=document.getElementById("maOv").textContent;return r};document.querySelector(".mvb.mega").click()}')
        avance(g, '()=>window.__cine>0&&(' + MENU[4:] + ')', 60, 300)
        verif('… la cinématique se joue (bandeau MÉGA-ATTAQUE) et frappe fort', g.js('()=>window.__cine===1&&/MÉGA-ATTAQUE/.test(window.__ov2)&&foeM().hp<window.__h0'), str(g.js('()=>[window.__cine,window.__ov2,window.__h0,foeM().hp]')))
        verif('… 1 PP restant', g.js('()=>B.me.moves[4].pp===1'))
        finir(g)
        verif('après le combat : la méga-attaque disparaît (4 capacités, forme normale)', g.js('()=>S.party[0].moves.length===4&&!S.party[0].moves.some(x=>MV[x.id].mega)&&S.party[0].sp==="laikador"'), str(g.js('()=>S.party[0].moves.map(x=>x.id)')))
        g.js('()=>saveGame()')
        verif('… et la sauvegarde ne la contient pas', g.js('()=>!JSON.stringify(S.party).includes("eclipseCroc")'))

        verif('Méga-Endivaure : Floraison Cristal', mega_combat(g, 'endivaure') and g.js('()=>B.me.moves[4].id==="floraisonCristal"'))
        g.js('()=>{const m=B.me;window.__sv=m.moves.slice();m.moves=m.moves.filter((x,i)=>i!==0);window.__lm=m}')
        g.js('()=>{window.__ld=0;runScript(async()=>{await learn(window.__lm,"fidelite");window.__ld=1})}'); avance(g, '()=>window.__ld===1', 30, 300)
        verif('… une capacité apprise en Méga ne remplace pas la méga-attaque', g.js('()=>{const m=window.__lm;return m.moves.some(x=>x.id==="fidelite")&&m.moves.some(x=>x.id==="floraisonCristal")&&m.moves.filter(x=>!MV[x.id].mega).length<=4}'), str(g.js('()=>window.__lm.moves.map(x=>x.id)')))
        g.js('()=>{B.me.moves=window.__sv}')
        g.js('()=>{B.me.hp=Math.round(B.me.mhp*.3);hud();window.__hp=B.me.hp;window.__fh=foeM().hp;document.getElementById("a1").click()}'); g.p.clock.run_for(300)
        g.js('()=>document.querySelector(".mvb.mega").click()')
        avance(g, '()=>foeM().hp<window.__fh&&(' + MENU[4:] + ')', 60, 300)
        verif('… les cristaux rendent des PV à Endivaure', g.js('()=>B.me.hp>window.__hp'), str(g.js('()=>[window.__hp,B.me.hp,B.me.mhp]')))
        finir(g)

        # ---------------- 2. la ceinture puis le sac
        g.js('()=>{window.__auto=false;window.__choix=null;OPT.anim=0;S.party.length=0;S.party.push(mkMon("laikador",20));S.party[0].hp=5;delete F().sac;delete F().badge1;S.badges=[];if(F().cnSeen)delete F().cnSeen.Charleroc;for(const k of ["lumisphere","sirop","speculoos","eclat_feu","braceletEclat"])S.bag[k]=3;rebuildHero()}')
        g.p.clock.run_for(3000)
        verif('début de partie : pas de sac, seulement la ceinture', g.js('()=>!hasSac()'))
        g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(600)
        verif('… la tuile du menu s’appelle « Ceinture »', g.js('()=>/Ceinture/.test(document.querySelectorAll("#pList > *")[1].textContent)'))
        g.p.mouse.click(*g.js(TUILE % 1)); g.p.clock.run_for(600)
        verif('… écran « Ceinture à Lumisphères » : la ceinture et sa pochette', g.js('()=>/Ceinture à Lumisphères/.test(document.querySelector("#sacOv .sacH").textContent)&&document.querySelectorAll("#sacOv .sacV .cp").length===2'))
        g.js('()=>document.getElementById("sacX").click()'); g.p.clock.run_for(300)
        g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
        g.js('()=>{OPT.bauto=0;runScript(async()=>{await battle({wild:mkMon("pigeolet",2)})})}')
        avance(g, MENU)
        verif('… en combat, le bouton dit « Ceinture »', g.js('()=>document.getElementById("a2").textContent==="Ceinture"'))
        finir(g)
        n0 = g.js('()=>{let n=0;player.g.traverse(()=>n++);return n}')
        g.js('()=>{window.__auto=false;F().cnSeen=F().cnSeen||{};F().cnSeen.Charleroc=1}')
        ok = avance(g, '()=>hasSac()&&!busy', 60, 500)
        n1 = g.js('()=>{let n=0;player.g.traverse(()=>n++);return n}')
        verif('arrivée à Charleroc : maman envoie son sac à dos par la Lumi-Poste', ok, str(g.js('()=>[hasSac(),busy]')))
        verif('… le sac apparaît sur le dos du héros (modèle refait avec le sac)', g.js('()=>heroLook().lumPack===true&&heroLook().lumBelt===1'))
        g.p.clock.run_for(3000)
        g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(600)
        verif('… la tuile du menu s’appelle « Sac à dos »', g.js('()=>/Sac à dos/.test(document.querySelectorAll("#pList > *")[1].textContent)'))
        g.p.mouse.click(*g.js(TUILE % 1)); g.p.clock.run_for(600)
        cp = g.js('()=>[...document.querySelectorAll("#sacOv .sacV .cp")].map(e=>e.dataset.p).sort().join()')
        verif('… cinq compartiments (rabat, grande poche, poche avant, filet, étui)', cp == 'balls,eclat,quete,snack,soins', cp)
        g.js('()=>document.querySelector("#sacOv .cp[data-p=quete]").dispatchEvent(new MouseEvent("click",{bubbles:true}))'); g.p.clock.run_for(300)
        g.js('()=>document.querySelector("#sacOv .sacS[data-k]").click()'); g.p.clock.run_for(300)
        verif('… un objet important se regarde mais ne s’utilise pas', g.js('()=>!document.getElementById("sacGo")&&/Objet important/.test(document.querySelector("#sacOv .sacD").textContent)'))
        g.js('()=>document.querySelector("#sacOv .cp[data-p=soins]").dispatchEvent(new MouseEvent("click",{bubbles:true}))'); g.p.clock.run_for(300)
        g.js('()=>{const e=[...document.querySelectorAll("#sacOv .sacS[data-k]")].find(e=>e.dataset.k==="sirop");e.click()}'); g.p.clock.run_for(300)
        g.js('()=>document.getElementById("sacGo").click()'); g.p.clock.run_for(500)
        g.js('()=>document.querySelector("#pList > *").click()')
        avance(g, '()=>S.party[0].hp>5', 20, 300)
        verif('… « Utiliser » un Sirop de Liège soigne Laïka', g.js('()=>S.party[0].hp>5&&S.bag.sirop===2'), str(g.js('()=>[S.party[0].hp,S.bag.sirop]')))
        g.js('()=>{window.__choix=null}')
        for _ in range(8):
            g.js(DLG); g.js('()=>{const b=document.getElementById("pBack");if(b&&b.offsetParent)b.click()}'); g.p.clock.run_for(300)
        err = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not err, str(err)[:400])
        ctx.close()

        # ---------------- 3. tout tient à l'écran, sans défilement
        for (w, h) in ((360, 640), (400, 720)):
            ctx = b.new_context(viewport={'width': w, 'height': h}, service_workers='block')
            g = partie(ctx, url); g.p.clock.run_for(2000)
            g.js('()=>{window.__auto=false;F().sac=1;for(const k in ITEMS)if(pocketOf(k)==="soins")S.bag[k]=2;runScript(bagScreen)}'); g.p.clock.run_for(600)
            d = g.js('()=>{const p=document.querySelector("#sacOv .sacP"),r=p.getBoundingClientRect();return[Math.round(r.top),Math.round(r.bottom),innerHeight,p.scrollHeight<=p.clientHeight+2,document.querySelectorAll("#sacOv .sacS").length]}')
            verif('%dx%d : le sac tient sur l’écran, 8 cases par page, pas de défilement' % (w, h), d[0] >= 0 and d[1] <= d[2] and d[3] and d[4] == 8, str(d))
            ctx.close()
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
