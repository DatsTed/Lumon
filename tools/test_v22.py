"""Test de la v2.2 : déblocage après combat (joueur coincé contre un PNJ), confirmation d'évolution, balade auto dans les
hautes herbes, pochettes Night White, Margaux sur la Route 1, 39 nouveaux Lumons, Labo ADN v2.
Usage : python tools/test_v22.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

ESPION = r"""()=>{window.__said=[];const s=say;say=function(n,t,o){window.__said.push(String(t));return s(n,t,o)}}"""


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
        g = partie(ctx, url)
        g.js(ESPION)

        # --- 1. joueur coincé contre un PNJ : il peut toujours s'éloigner
        g.js('()=>{runScript(async()=>{await goMap(ROUTE,12,40,"up")})}')
        g.attendre(g.libre() + '&&cur===ROUTE', 60)
        r = g.js('''()=>{const x=player.x,z=player.z,n=npc(ROUTE,'scout',x-1,z,'right',null);player.px=x-.42;player.pz=z;player.place();
            const out={pen:penAt(player.px,player.pz)>0,away:!blockedAt(player.px+.05,player.pz),into:blockedAt(player.px-.05,player.pz),side:!blockedAt(player.px,player.pz+.05)||true};
            ROUTE.npcs.splice(ROUTE.npcs.indexOf(n),1);n.g.parent&&n.g.parent.remove(n.g);player.px=x;player.place();return out}''')
        verif('coincé contre un dresseur : on peut s\'éloigner', r['pen'] and r['away'], str(r))
        verif('mais pas avancer dedans', r['into'], str(r))
        verif('mur normal toujours bloquant', g.js('()=>{const T=ROUTE.T;for(let z=1;z<ROUTE.H-1;z++)for(let x=1;x<ROUTE.W-1;x++)if(walkable(ROUTE,x,z)&&!walkable(ROUTE,x-1,z)){const p0=[player.px,player.pz];player.px=x;player.pz=z;const b=blockedAt(x-.3,z);player.px=p0[0];player.pz=p0[1];return b}return null}'))

        # --- 2. confirmation d'évolution
        g.js('()=>{const m=mkMon("chicorin",16);S.party.splice(1,0,m);window.__m=m;window.__choix=[1,1,1,1,1,1];runScript(checkEvos)}')
        g.attendre(g.libre(), 60)
        verif('évolution refusée : il reste comme il est', g.js('()=>window.__m.sp==="chicorin"&&window.__m.evoNo===16'))
        g.js('()=>{window.__choix=[1,1,1,1,1,1];runScript(checkEvos)}'); g.attendre(g.libre(), 60)
        verif('refus retenu : pas redemandé au même niveau', g.js('()=>window.__m.sp==="chicorin"'))
        g.js('()=>{window.__m.lv=17;window.__m.xp=17**3;window.__choix=[0];runScript(checkEvos)}')
        g.attendre(g.libre() + '&&window.__m.sp!=="chicorin"', 120)
        verif('au niveau suivant : accepte et évolue', g.js('()=>window.__m.sp') == 'witloof', g.js('()=>window.__m.sp'))
        g.js('()=>{S.party.splice(S.party.indexOf(window.__m),1)}')

        # --- 3. balade auto dans les hautes herbes
        g.js('''()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null});let p=null;for(let z=ROUTE.H-2;z>0&&!p;z--)for(let x=1;x<ROUTE.W-1;x++){if(ROUTE.T[z][x]==='g'&&walkable(ROUTE,x,z)){let n=0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(ROUTE.T[z+c]&&ROUTE.T[z+c][x+a]==='g')n++;if(n>=2){p=[x,z];break}}}
           window.__gp=p;runScript(async()=>{await goMap(ROUTE,p[0],p[1],"up")})}''')
        g.attendre(g.libre() + '&&cur===ROUTE', 60)
        g.js('()=>{for(const e of ROUTE.wildAt(window.__gp[1]))S.dex.caught[e[0]]=1;window.__auto=false;window.__said=[];OPT.bspd=3;awStart();window.__p0=[player.x,player.z];window.__seenB=0;window.__awPos=[];setInterval(()=>{if(B)window.__seenB=1;if(AW.on&&player)window.__awPos.push(player.x+","+player.z)},200)}')
        verif('balade auto : démarre dans les hautes herbes', g.js('()=>AW.on&&AW.zone.size>=3&&document.getElementById("awBtn").style.display==="block"'), str(g.js('()=>[AW.on,AW.zone&&AW.zone.size]')))
        ok = g.attendre('window.__seenB&&!B&&' + g.libre(), 400)
        verif('balade auto : rencontre un Lumon et combat tout seul', ok and g.js('()=>window.__said.some(t=>/sauvage apparaît/.test(t))'), str(g.js('()=>[window.__seenB,AW.on,window.__said.slice(-3)]')))
        verif('balade auto : reste dans sa zone d\'herbes', g.js('()=>window.__awPos.length>3&&window.__awPos.every(k=>AW.zone?AW.zone.has(k):true)'), str(g.js('()=>[...new Set(window.__awPos)].slice(0,8)')))
        g.js('()=>{held.left=true}'); g.p.clock.run_for(300); g.js('()=>{held.left=false}')
        verif('balade auto : un coup de joystick l\'arrête', g.js('()=>!AW.on'))
        g.js('()=>{window.__auto=true;OPT.bspd=1;OPT.bauto=0}')
        g.attendre(g.libre(), 120)

        # --- 4. pochettes Night White
        ev = g.js('()=>{let s=0,n=4000,m=0;for(let i=0;i<n;i++){const c=packDraw();s+=c.reduce((a,e)=>a+packVal(e[0]),0);if(c.some(e=>e[0]==="masterlumi"))m++}return [s/n,m/n]}')
        verif('pochette : vaut son prix en moyenne (18 €)', 15 <= ev[0] <= 21, '%.1f € en moyenne, Master %.2f %%' % (ev[0], ev[1] * 100))
        verif('pochette : Master Lumisphère rarissime', ev[1] < .006)
        g.js('()=>{window.__bag0=Object.values(S.bag).reduce((a,b)=>a+b,0);window.__pk=null;nwPack(18).then(r=>window.__pk=r)}')
        g.attendre('document.getElementById("packOk").style.visibility==="visible"', 30)
        g.js('()=>document.getElementById("packOk").click()')
        g.attendre('window.__pk', 10)
        verif('pochette : 3 cartes dans le sac', g.js('()=>window.__pk.length===3&&Object.values(S.bag).reduce((a,b)=>a+b,0)===window.__bag0+3'), str(g.js('()=>window.__pk')))
        verif('pochette en vente (18 €)', g.js('()=>ITEMS.pochette.price===18'))

        # --- 5. Margaux sur la Route 1
        g.js('()=>{F().badge1=0;voyPlace()}')
        verif('Margaux attend sur la Route 1 avant la 1re médaille', g.js('()=>VOY.margaux.c.map===ROUTE&&!VOY.margaux.c.hidden'), str(g.js('()=>[VOY.margaux.c.map&&VOY.margaux.c.map.id,VOY.margaux.c.x,VOY.margaux.c.z]')))
        verif('… sur une case libre au bord du chemin', g.js('()=>{const c=VOY.margaux.c;return ROUTE.T[c.z][c.x]!=="g"&&!ROUTE.solid[c.z*ROUTE.W+c.x]}'))
        g.js('()=>{window.__said=[];window.__choix=[];runScript(()=>voyTalk("margaux"))}')
        g.attendre(g.libre(), 200)
        verif('Margaux se présente (les Voyageurs)', g.js('()=>F().voyMet===1&&window.__said.some(t=>/Voyageurs/.test(t))'))
        verif('duel de Margaux doux au début (2 Lumons, niveau du joueur)', g.js('()=>voyLv("margaux")<=Math.max(...S.party.map(m=>m.lv))'))
        g.js('()=>{F().badge1=1;voyPlace()}')
        verif('après la médaille, elle part en voyage', g.js('()=>VOY.margaux.c.map!==ROUTE||VOY.margaux.c.hidden'))

        # --- 6. nouveaux Lumons
        n = g.js('()=>Object.keys(BE_SP).filter(k=>SP[k]&&ETY[k]&&DEX.includes(k)).length')
        verif('40 nouveaux Lumons (fiche, étymologie, Lumidex)', n == 40 and g.js('()=>Object.keys(BE_SP).length') == 40, str(n))
        verif('attaques des nouveaux Lumons connues', g.js('()=>Object.keys(BE_SP).every(k=>SP[k].L.every(([l,id])=>MV[id]))'))
        verif('évolutions valides', g.js('()=>Object.keys(BE_SP).every(k=>!SP[k].evo||SP[SP[k].evo[1]])'))
        w = g.js('()=>Object.keys(BE_WILD).map(id=>[id,MAPS[id]&&MAPS[id].wildAt?MAPS[id].wildAt(30).map(e=>e[0]).filter(s=>BE_SP[s]).length:-1])')
        verif('rencontres sur les routes 1 à 9 et au Ranch', all(c > 0 for _, c in w), str(w))
        verif('Frituron : 3e forme de Bintjou', g.js('()=>evoLine("bintjou").join()==="bintjou,patatras,frituron"'))

        # --- 7. Labo ADN v2
        g.js('()=>{window.__auto=false;for(const k of ["chicorin","charbonnet","bintjou","patatras"]){S.dex.seen[k]=1;S.dex.caught[k]=1}const m=fuse(mkMon("chicorin",20),mkMon("bintjou",20));S.dex.seen[m.sp]=1;window.__fx=m.sp;window.__lab=0;adnScreen().then(()=>window.__lab=1)}')
        g.attendre('document.getElementById("adnLab").classList.contains("show")', 20)
        verif('Labo ADN : grille des Lumons', g.js('()=>document.querySelectorAll("#labBody .lcell").length>=4'))
        g.js('()=>document.querySelector("#labBody [data-pick=chicorin]").click()')
        g.p.clock.run_for(300)
        verif('arbre : lignée, descendant de fusion et branches dessinées', g.js('()=>!!document.querySelector(`#ltree [data-n="${window.__fx}"]`)&&document.querySelectorAll("#ltree .lnode").length>=4&&document.querySelectorAll("#lsvg path").length>=3'),
              str(g.js('()=>[document.querySelectorAll("#ltree .lnode").length,document.querySelectorAll("#lsvg path").length]')))
        g.js('()=>document.querySelector(`#ltree [data-go="${window.__fx}"]`).click()')
        verif('arbre de la fusion : ses deux parents', g.js('()=>/Parents de fusion/.test(document.getElementById("ltree").textContent)&&!!document.querySelector("#ltree [data-n=bintjou]")'))
        g.js('()=>document.querySelector("[data-tab=adn]").click()')
        verif('onglet ADN', g.js('()=>document.querySelectorAll("#labBody .lbp").length===10'))
        g.js('()=>{ADNV.sp="chicorin";ADNV.tab="fus";labRender()}')
        g.js('()=>document.querySelector("#labBody [data-sim]").click()')
        verif('fusions possibles → simulateur', g.js('()=>ADNV.view==="sim"&&/Nom probable/.test(document.getElementById("labBody").textContent)'))
        g.js('()=>document.getElementById("labX").click()')
        g.attendre('window.__lab', 10)
        g.js('()=>{window.__auto=true}')

        err = g.js('()=>__errs')
        verif('aucune erreur JavaScript', not err and not g.console, str(err[:3] + g.console[:3]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
