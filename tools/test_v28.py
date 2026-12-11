"""Test de la v2.8 : mode en ligne retiré, Voyageurs qui se promènent, pas de pluie dans aucune pièce,
décors de combat par lieu, méga-évolutions (joueur, auto, Dolba), K.O. final et victoire, devlog.
Usage : python tools/test_v28.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

DLG = "(()=>{const d=document.getElementById('dlg');if(d.style.display==='block'&&!document.querySelector('#dch button'))d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return true})()"
MENU = "(()=>{const b=document.getElementById('a1');return !!b&&b.offsetParent!==null&&!B.megaBusy})()"


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 720}, service_workers='block')
        g = partie(ctx, url); g.js('()=>{F().sac=1}')  # v3.1 : sac déjà reçu (la livraison est testée par test_v31)
        g.js('()=>{window.__auto=false;window.__spy={};for(const n of["koFinal","victoryPose","megaEvolve"]){const f=window[n];window[n]=function(...a){__spy[n]=(__spy[n]||0)+1;return f.apply(this,a)}}}')
        libre = DLG + '&&' + g.libre()

        # --- 1. mode en ligne retiré
        verif('mode en ligne retiré : pas de bouton Réseau, pas de Salon, pas de NET', g.js('()=>!document.getElementById("netBtn")&&!MAPS.salon&&typeof NET==="undefined"&&typeof netAsk==="undefined"'))
        verif('… les Voyageurs et la chambre restent (hors ligne)', g.js('()=>typeof VOY==="object"&&!!VOY.margaux.c&&!!MAPS.chambre&&typeof voyTalk==="function"'))

        # --- 2. les Voyageurs se promènent librement
        g.js('()=>{Object.assign(F(),{badge1:1,charl:1});voyVille=()=>"charl";voyPlace();runScript(async()=>{await goMap(CHARL,10,12,"down")})}'); g.attendre(libre, 60)
        p0 = g.js('()=>Object.keys(VOY).map(k=>[VOY[k].c.x,VOY[k].c.z,VOY[k].c.map.id,VOY[k].c.g.visible])')
        verif('… les trois sont à Charleroc, chacun à un endroit différent', all(p[2] == 'charl' and p[3] for p in p0) and len({(p[0], p[1]) for p in p0}) == 3, str(p0))
        g.js('()=>{window.__vmax={};}')
        for _ in range(60):
            g.p.clock.run_for(1000)
            g.js('(p0)=>{Object.keys(VOY).forEach((k,i)=>{const c=VOY[k].c,d=Math.abs(c.x-p0[i][0])+Math.abs(c.z-p0[i][1]);__vmax[k]=Math.max(__vmax[k]||0,d)})}', p0)
        vm = g.js('()=>__vmax')
        verif('… et marchent loin de leur point de départ (plus de 2 cases)', sum(1 for v in vm.values() if v > 4) >= 2, str(vm))
        verif('… sans jamais se poser sur une porte ou un panneau', g.js('()=>Object.values(VOY).every(v=>{const c=v.c,k=c.x+","+c.z;return !CHARL.doors[k]&&!CHARL.signs[k]&&!CHARL.steps[k]})'))
        g.js('()=>{const c=VOY.idriss.c;runScript(()=>voyTalk("idriss"))}')
        g.attendre(DLG + "&&!!document.querySelector('#dch button')", 30)
        verif('… parler à Idriss : un menu (duel, journée, échange, au revoir)', g.js('()=>[...document.querySelectorAll("#dch button")].map(b=>b.textContent).join("|").includes("Au revoir")'), g.js('()=>document.getElementById("dch").textContent'))
        g.js('()=>{const b=[...document.querySelectorAll("#dch button")].find(b=>/journée/.test(b.textContent));b.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
        g.attendre(DLG + "&&!!document.querySelector('#dch button')", 30)
        g.js('()=>{const b=[...document.querySelectorAll("#dch button")].find(b=>/Au revoir/.test(b.textContent));b.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
        verif('… et la discussion se termine', g.attendre(libre, 30) and g.js('()=>netR().v.idriss.met===1'))

        # --- 3. jamais de pluie dans une pièce
        r = g.js('''()=>{window.__dw=dayWeather;dayWeather=()=>"drache";const bad=[];let n=0;
          for(const id in MAPS){const m=MAPS[id];if(!isIndoor(m)||m===ARENA)continue;n++;const[x,z]=m.entry||[Math.floor(m.W/2),m.H-2];gotoMap(m,x,z,'up');updateEnv();envTick(.05);
            if(ENV.rain.visible||!/abri/.test(document.getElementById('clock').textContent))bad.push(id)}
          gotoMap(CHARL,10,12,'down');updateEnv();const out=ENV.rain.visible&&/drache/.test(document.getElementById('clock').textContent);dayWeather=window.__dw;updateEnv();return[n,bad,out]}''')
        verif('pas de pluie et « À l’abri » dans les %d intérieurs' % r[0], r[0] >= 30 and not r[1], str(r))
        verif('… et la pluie revient dehors', r[2])

        # --- 4. décors de combat par lieu
        d = g.js('''()=>{const c0=cur,o={};for(const id of["route","route2","route3","route4","route5","route6","route7","route8","route9","fagnes","ranch","town","charl","brux","jf","anv","lie","namu","bast","gand","shop","gym","gala"]){cur=MAPS[id];o[id]=cur?decorFor({wild:{}}):'?'}cur=c0;return o}''')
        attendu = {'route': 'campagne', 'route2': 'chaussee', 'route4': 'canal', 'route7': 'neige', 'route9': 'dunes', 'brux': 'bruxellia', 'gand': 'gandoux', 'shop': 'salle', 'gym': 'roche', 'gala': 'gala'}
        verif('décor choisi selon le lieu (routes, villes, intérieurs, arènes inchangées)', all(d.get(k) == v for k, v in attendu.items()) and len(set(d.values())) >= 20, str(d))
        dd = g.js('()=>{const L=["campagne","chaussee","garage","canal","industrie","vallee","neige","polder","dunes","fagne","ferme","ixellette","charleroc","bruxellia","jourdanfritte","port","liegenoir","namuroc","bastognac","gandoux","salle","gala"];for(const n of L)decorApply(n);const bad=L.filter(n=>!(DECO.groups[n]&&DECO.anims[n]&&DECO.anims[n].A&&DECO.anims[n].ground));decorApply("herbe");return bad}')
        verif('… les 22 décors se construisent sans erreur (rendu vérifié en vrai 3D)', not dd, str(dd))

        # --- 5. méga-évolution du joueur
        g.js('()=>{S.party.length=0;const m=mkMon("cerbiscuit",40);S.party.push(m);S.bag.braceletEclat=1;OPT.bauto=0;saveOpt&&saveOpt();refreshFollower();window.__a0=m.atk;const f=mkMon("pigeolet",30);f.spd=1;runScript(async()=>{await battle({wild:f})})}')
        g.attendre(DLG + '&&' + MENU, 60)
        verif('combat : jauge d’Éclat sous les PV, bouton MÉGA caché au début', g.js('()=>!!document.getElementById("megaG")&&document.getElementById("megaG").style.display!=="none"&&document.getElementById("megaBtn").style.display==="none"'))
        g.js('()=>megaGain(100)')
        verif('… jauge pleine : le bouton MÉGA apparaît', g.js('()=>document.getElementById("megaBtn").style.display==="block"&&document.getElementById("megaG").classList.contains("full")'))
        g.js('()=>document.getElementById("megaBtn").click()')
        ok = g.attendre(DLG + '&&' + MENU + '&&B.me.sp==="mega_cerbiscuit"', 120)
        verif('… Méga-Cerbiscuit : cinématique puis retour au menu', ok, str(g.js(T.DIAG))[:300])
        verif('… nom, types et stats de la forme Méga', g.js('()=>nm(B.me)==="Méga-Cerbiscuit"&&typesOf(B.me).join()==="Ténèbres,Feu"&&B.me.atk>window.__a0&&B.me.hp>0'))
        verif('… une seule fois par combat', g.js('()=>{megaGain(100);return document.getElementById("megaBtn").style.display==="none"}'))
        g.js('()=>{const b=B;B=null;try{saveGame()}finally{B=b}}')
        verif('… la sauvegarde garde la forme normale', g.js('()=>{const s=localStorage.getItem("lumons_save");return /"sp":"cerbiscuit"/.test(s)&&!/mega_/.test(s)&&B.me.sp==="mega_cerbiscuit"}'))
        g.js('()=>document.getElementById("a4").click()')
        g.attendre(libre + '&&!B', 60)
        verif('… après le combat, il redevient Cerbiscuit', g.js('()=>S.party[0].sp==="cerbiscuit"&&!S.party[0]._spBase&&S.party[0].atk===window.__a0'))

        # --- 6. Dolba méga-évolue à la Ligue, combat auto, K.O. final et victoire
        g.js('()=>{S.party.length=0;const m=mkMon("cerbiscuit",80);S.party.push(m);OPT.bauto=1;OPT.bspd=3;runScript(async()=>{window.__res=await battle({trainer:{name:"Rival Dolba",key:"nils",smart:.6,prize:300,mons:[mkMon("pigeolet",45),mkMon("hautfourno",50)],win:"…",lose:"HA"}})})}')
        ok = g.attendre(DLG + '&&!B&&!!window.__res', 400)
        verif('Dolba : combat auto jusqu’au bout', ok and g.js('()=>window.__res==="win"'), str(g.js(T.DIAG))[:300])
        verif('… son Hautfourno a méga-évolué, et ton Cerbiscuit aussi (combat auto)', g.js('()=>(__spy.megaEvolve||0)>=2'), g.js('()=>JSON.stringify(__spy)'))
        verif('… K.O. final au ralenti et célébration de victoire', g.js('()=>__spy.koFinal===1&&__spy.victoryPose===1'), g.js('()=>JSON.stringify(__spy)'))
        verif('… Cerbiscuit redevient normal', g.js('()=>S.party[0].sp==="cerbiscuit"'))
        g.js('()=>{OPT.bauto=0}')
        g.attendre(libre, 60)

        # --- 7. le bracelet après le réveil du Fusionneur
        g.js('()=>{delete S.bag.braceletEclat;Object.assign(F(),{badge1:1,profBadge:0,fusionOK:0,rap1:1,megaGift:0,sphereGiven:0});S.bag.sphereEclat=1;S.party.length=0;S.party.push(mkMon("laikador",20));runScript(async()=>{await goMap(LAB,4,4,"up");await NPC.prof.talk()})}')
        ok = g.attendre(libre + '&&!!S.bag.braceletEclat', 400)
        verif('la Prof offre le Bracelet d’Éclat après le réveil du Fusionneur', ok and g.js('()=>F().megaGift===1&&F().fusionOK===1'), str(g.js(T.DIAG))[:300])

        # --- 8. devlog
        g.attendre(libre, 60)
        g.js('()=>{localStorage.removeItem("lumons_devlog");runScript(devlogScreen)}'); g.p.clock.run_for(500)
        verif('devlog : dernière version en premier, sans défilement', g.js('()=>{const o=document.querySelector("#dlOv .panel");return new RegExp("Lumons v"+LUMONS_VER.replace(/\./g,"\\."),"").test(o.textContent)&&o.scrollHeight<=o.clientHeight+2&&o.getBoundingClientRect().bottom<=innerHeight}'),
              str(g.js('()=>{const o=document.querySelector("#dlOv .panel"),r=o.getBoundingClientRect();return[o.scrollHeight,o.clientHeight,r.top,r.bottom]}')))
        g.js('()=>document.getElementById("dlX").click()'); g.p.clock.run_for(300)
        err = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not err, str(err)[:500])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
