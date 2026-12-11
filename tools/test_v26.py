"""Test de la v2.6 : portes (logique), présentoir à médailles, Cherche-objet, trésors cachés, capsules,
énigmes de la Taupe, Multi-XP, décors de combat, devlog.
Usage : python tools/test_v26.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

DLG = "(()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return true})()"


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 720}, service_workers='block')
        g = partie(ctx, url); g.js('()=>{F().sac=1}')  # v3.1 : sac déjà reçu (la livraison est testée par test_v31)
        g.js('()=>{window.__auto=false}')

        # --- 1. médailles : présentoir depuis la carte de dresseur
        verif('8 médailles décrites, chacune avec son dessin', g.js('()=>BADGES.length===8&&BADGES.every(b=>/<svg/.test(badgeSVG(b.id))&&badgeSVG(b.id).length>500)'))
        g.js('()=>{Object.assign(F(),{badge1:1,badge2:1});S.badges=["terril","diamant"];runScript(openMenu)}'); g.p.clock.run_for(500)
        g.js('()=>{const r=[...document.querySelectorAll("#pList .prow")].find(r=>/Dresseur/.test(r.textContent));r&&r.click()}'); g.p.clock.run_for(500)
        verif('carte : ligne « Médailles 2/8 » avec les mini-médailles', g.js('()=>{const r=[...document.querySelectorAll("#pList .prow")].find(r=>/Médailles/.test(r.textContent));return !!r&&/2\\/8/.test(r.textContent)&&r.querySelectorAll("svg").length>=2}'))
        g.js('()=>{const r=[...document.querySelectorAll("#pList .prow")].find(r=>/Médailles/.test(r.textContent));r.click()}'); g.p.clock.run_for(900)
        verif('présentoir : 8 alvéoles, 2 médailles posées, 6 fantômes', g.js('()=>{const e=document.getElementById("bcase");return e.classList.contains("show")&&e.querySelectorAll(".slot").length===8&&e.querySelectorAll(".med").length===2&&e.querySelectorAll(".ghost").length===6}'))
        verif('présentoir : tout tient à l\'écran (720 px), sans défilement', g.js('()=>{const b=document.querySelector("#bcase .box").getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight}'), str(g.js('()=>{const b=document.querySelector("#bcase .box").getBoundingClientRect();return[b.top,b.bottom]}')))
        g.js('()=>document.querySelector("#bcase .slot").click()'); g.p.clock.run_for(100)
        verif('présentoir : toucher une médaille → son histoire', g.js('()=>/Ginette/.test(document.querySelector("#bcase .info").textContent)'))
        g.js('()=>document.querySelector("#bcase .ok").click()'); g.p.clock.run_for(500)
        verif('… Fermer revient à la carte de dresseur', g.js('()=>!document.getElementById("bcase").classList.contains("show")&&/Carte de dresseur/.test(document.getElementById("pTitle").textContent)'))
        g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(300); g.js('()=>document.getElementById("pBack").click()'); g.attendre(g.libre(), 20)
        # animation de déblocage (la bannière « Médaille X obtenue ! » ouvre le présentoir)
        g.js('()=>{window.__bn=0;runScript(async()=>{F().badge3=1;S.badges.push("perron");await banner("Médaille Perron obtenue !","Arène de Liègenoir · test",2600);window.__bn=1})}')
        g.p.clock.run_for(800)
        verif('déblocage : le présentoir s\'ouvre, la médaille tourne au centre', g.js('()=>document.getElementById("bcase").classList.contains("show")&&!!document.querySelector("#bcase .fly")&&/Médaille Perron obtenue/.test(document.querySelector("#bcase .ttl").textContent)'))
        g.p.clock.run_for(3200)
        verif('… puis se pose dans son alvéole (3e), avec l\'éclat', g.js('()=>{const s=document.querySelectorAll("#bcase .slot")[2];return !document.querySelector("#bcase .fly")&&!!s.querySelector(".med")&&!!s.querySelector(".shine")&&s.querySelector(".plate").textContent==="Perron"}'))
        g.js('()=>document.querySelector("#bcase .ok").click()'); g.p.clock.run_for(600)
        verif('… « Super ! » ferme et le script continue', g.js('()=>window.__bn===1'))
        g.attendre(g.libre(), 20)

        # --- 2. Multi-XP : colis de la Prof après la 3e médaille
        ok = g.attendre(DLG + '&&F().mxp1&&S.bag.multixp>0&&' + g.libre(), 120)
        verif('Multi-XP : colis de la Prof Verhaegen dès qu\'on a la main, dehors', ok, str(g.js('()=>[F().mxp1,S.bag.multixp]')))
        g.js('()=>{S.party.length=0;const a=mkMon("chicorin",30),b=mkMon("moulinet",10);calc(a);calc(b);a.hp=a.mhp;b.hp=b.mhp;b.held="multixp";S.bag.multixp=0;S.party.push(a,b);window.__xp0=b.xp;window.__xa=a.xp;window.__auto=true;runScript(async()=>{await battle({wild:mkMon("pigeolet",12)})})}')
        ok = g.attendre('!B&&' + g.libre(), 240); g.js('()=>{window.__auto=false}')
        r = g.js('()=>[S.party[1].xp-window.__xp0,S.party[0].xp-window.__xa]')
        verif('Multi-XP : le porteur (resté au fond) gagne la moitié de l\'XP', ok and r[0] > 0 and abs(r[0] - r[1] // 2) <= 1, str(r))
        verif('Multi-XP : proposé dans « objet tenu » et décrit', g.js('()=>/moitié/.test(heldEffect("multixp"))&&!!ITEMS.multixp.hold'))

        # --- 3. Jeanne et le Cherche-objet
        g.js('()=>{S.bag.cherche=0;runScript(async()=>{await goMap(BRUX,JEANNE.x,JEANNE.z+1,"up")})}'); g.attendre(g.libre(), 30)
        verif('Jeanne est à Bruxellia (personnage propre)', g.js('()=>!!JEANNE&&JEANNE.map===BRUX&&BRUX.npcs.includes(JEANNE)'))
        g.js('()=>{runScript(jeanneTalk)}'); ok = g.attendre(DLG + '&&S.bag.cherche>0&&' + g.libre(), 60)
        verif('Jeanne donne le Cherche-objet (après la 1re médaille)', ok)
        g.p.clock.run_for(700)
        verif('bouton 📡 affiché quand on a la main', g.js('()=>getComputedStyle(document.getElementById("findBtn")).display!=="none"'))
        n = g.js('()=>[HID.length,HID.filter(h=>h.id.startsWith("cap_")).length,HID.filter(h=>h.mound).length,HID.filter(h=>h.id.startsWith("taupe")).length]')
        verif('trésors : 30+ cachettes, 5 capsules, des tas de terre, 3 énigmes de la Taupe', n[0] >= 30 and n[1] == 5 and n[2] >= 8 and n[3] == 3, str(n))
        verif('trésors : toutes sur des cases accessibles (pas de mur, pas d\'eau, pas de porte)', g.js('()=>HID.every(h=>walkable(h.m,h.x,h.z)&&!h.m.doors[h.x+","+h.z])'),
              str(g.js('()=>HID.filter(h=>!walkable(h.m,h.x,h.z)).map(h=>[h.id,h.x,h.z,h.m.solid[h.z*h.m.W+h.x],h.m.npcs.filter(n=>n.x===h.x&&n.z===h.z).map(n=>n.hidden+":"+String(n.talk).slice(0,60))])')))
        # sonar loin / près / dessus
        g.js('()=>{const h=HID.find(h=>h.id==="cap_town");window.__h=h;runScript(async()=>{await goMap(TOWN,h.x,h.z,"down")})}'); g.attendre(g.libre(), 30)
        g.js('()=>{FINDT=0;document.getElementById("findBtn").click()}'); ok = g.attendre(DLG + '&&F().hid&&F().hid.cap_town&&' + g.libre(), 60)
        verif('Cherche-objet sur la case : ça creuse → capsule + message de 1958', ok and g.js('()=>S.bag.capsule===1&&capCount()===1'), str([ok]+g.js('()=>[S.bag.capsule,capCount(),player.x,player.z,window.__h.x,window.__h.z,cur.id]')))
        g.js('()=>{const h=HID.find(h=>h.m===TOWN&&!hidFound(h.id));window.__h2=h;FINDT=0;player.x=Math.max(1,h.x-3);player.z=h.z;finderUse()}'); g.p.clock.run_for(300)
        verif('Cherche-objet à 3 pas : bip + direction', g.js('()=>/Bip/.test(document.getElementById("toast").textContent)&&/est|ouest|nord|sud/.test(document.getElementById("toast").textContent)'), g.js('()=>document.getElementById("toast").textContent'))
        # ramasser en touchant l'écran en face d'un tas de terre
        g.js('()=>{const h=HID.find(h=>h.mound&&!hidFound(h.id)&&h.m===TOWN)||HID.find(h=>h.mound&&!hidFound(h.id));window.__hm=h;runScript(async()=>{await goMap(h.m,h.x,h.z+1,"up");player.face("up")})}'); g.attendre(g.libre(), 30)
        g.js('()=>{const h=window.__hm;if(!walkable(h.m,h.x,h.z+1)){player.x=h.x;player.z=h.z}interact()}')
        ok = g.attendre(DLG + '&&hidFound(window.__hm.id)&&' + g.libre(), 60)
        verif('tas de terre : toucher l\'écran en face → on déterre', ok, g.js('()=>window.__hm.id'))
        # énigme de la Taupe : le panneau donne le bon chemin
        r = g.js('()=>{const h=HID.find(h=>h.id==="taupe1");const m=h.m;const k=Object.keys(m.signs).find(k=>{const[x,z]=k.split(",").map(Number);const dx=h.x-x,dz=h.z-z;return Math.abs(dx)+Math.abs(dz)<=6&&String(m.signs[k]).includes("Taupe")});return k?[k,h.x,h.z]:null}')
        verif('énigme de la Taupe : panneau posé près du trésor', r is not None, str(r))
        g.js('()=>{const h=HID.find(h=>h.id==="taupe1");const k=Object.keys(h.m.signs).find(k=>String(h.m.signs[k]).includes("Taupe"));runScript(h.m.signs[k])}')
        g.p.clock.run_for(400); g.js('()=>'+DLG); g.p.clock.run_for(200)
        t = g.js('()=>document.getElementById("dtx").textContent')
        r2 = g.js('()=>{const h=HID.find(h=>h.id==="taupe1");const k=Object.keys(h.m.signs).find(k=>String(h.m.signs[k]).includes("Taupe"));const[x,z]=k.split(",").map(Number);return[h.x-x,h.z-z]}')
        import re
        nums = re.findall(r'(\d+) pas vers (l\'est|l\'ouest|le sud|le nord)', t)
        dx = sum(int(n) * (1 if d == "l'est" else -1) for n, d in nums if d in ("l'est", "l'ouest")); dz = sum(int(n) * (1 if d == 'le sud' else -1) for n, d in nums if d in ('le sud', 'le nord'))
        verif('… les pas annoncés mènent exactement au trésor', [dx, dz] == r2, '%s %s' % (t[:90], r2))
        g.attendre(DLG + '&&' + g.libre(), 30)
        # capsules → Jeanne
        g.js('()=>{const f=F();f.hid=f.hid||{};for(const c of CAPS)f.hid[c[0]]=1;S.bag.multixp=0;S.bag.masterlumi=0;runScript(jeanneTalk)}')
        ok = g.attendre(DLG + '&&F().capDone&&' + g.libre(), 60)
        verif('5 capsules rapportées → Multi-XP + Master Lumisphère', ok and g.js('()=>S.bag.multixp===1&&S.bag.masterlumi===1'))
        verif('journal : chasse au trésor et capsules suivies', g.js('()=>journal().some(q=>/capsules de l.Expo/.test(q.html))&&journal().some(q=>/Trésors cachés/.test(q.html))'))

        # --- 4. décors de combat
        r = g.js('''()=>{const out={};const saved=cur;const T=[["scene",{trainer:{key:"mcsambre"}},CHARL],["roche",{trainer:{key:"ginette"}},GYM],["eau",{},GYMA],["tenebres",{},GYML],["vol",{},GYMN],["plante",{},GYMBA],["spectre",{},GYMG],["electrik",{},GYMC],
          ["feu",{trainer:{key:"nour"}},MAPS.nw_brux],["club",{},CLUB],["ligue",{},LIGUE],["grotte",{},GROTTE],["mer",{},MER],["bruxellia",{},BRUX],["campagne",{},ROUTE]];
          for(const[exp,cfg,m]of T){cur=m;out[exp]=decorFor(cfg)}cur=saved;return out}''')
        verif('décors : choisis d\'après le lieu et l\'adversaire (15 ambiances, v2.8 : un décor par ville et par route)', all(k == v for k, v in r.items()), str({k: v for k, v in r.items() if k != v}))
        r = g.js('()=>{const bad=[];for(const n of Object.keys(DECOB)){try{decorApply(n);if(n!=="herbe"&&(!DECO.groups[n]||!DECO.groups[n].visible))bad.push(n)}catch(e){bad.push(n+":"+e.message)}}decorApply("herbe");return bad}')
        verif('décors : chacun se construit et s\'affiche sans erreur', r == [], str(r))
        verif('décors : retour à la prairie d\'origine', g.js('()=>DECO.cur==="herbe"&&DECO.base.every(o=>o.visible)&&ARENA.ground.material===DECO.groundMat'))

        # --- 5. portes (logique ; le rendu est vérifié en vrai 3D par vrai3d.py v26)
        verif('portes : goMap passe toujours (sans porte 3D sous le faux THREE)', g.js('()=>typeof doorNear==="function"&&typeof doorSound==="function"'))
        g.js('()=>{runScript(async()=>{await goMap(CHARL,14,6,"up");await goMap(GYM,5,13,"up");await goMap(CHARL,14,6,"down")})}')
        verif('… entrer / sortir de l\'arène de Charleroc fonctionne', g.attendre('cur===CHARL&&' + g.libre(), 30))

        # --- 6. devlog 2.6
        g.js('()=>{localStorage.removeItem("lumons_devlog");runScript(devlogScreen)}'); g.p.clock.run_for(500)
        verif('devlog : version actuelle en premier, sans défilement', g.js('()=>{const o=document.querySelector("#dlOv .panel");return new RegExp("Lumons v"+LUMONS_VER).test(o.textContent)&&o.scrollHeight<=o.clientHeight+2&&o.getBoundingClientRect().bottom<=innerHeight}'),
              str(g.js('()=>{const o=document.querySelector("#dlOv .panel"),r=o.getBoundingClientRect();return[o.scrollHeight,o.clientHeight,r.top,r.bottom]}')))
        g.js('()=>document.getElementById("dlX").click()'); g.p.clock.run_for(300)

        err = g.js('()=>__errs')
        verif('aucune erreur JavaScript', not err and not g.console, str(err[:3] + g.console[:3]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
