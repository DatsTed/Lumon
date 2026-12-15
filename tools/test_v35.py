"""v3.5 : Lumidex façon appareil, tableau de l'élevage du Ranch, et le reste de la v3.5 (ajouté au fil de la nuit).
Usage : python tools/test_v35.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

PAS_SCROLL = r'''(sel)=>{const e=document.querySelector(sel);if(!e)return'absent';const r=e.getBoundingClientRect();
 const bad=[...e.querySelectorAll('*')].filter(x=>{const s=getComputedStyle(x);return /auto|scroll/.test(s.overflowY)&&x.scrollHeight>x.clientHeight+1}).map(x=>x.className||x.id);
 return {bas:Math.round(r.bottom),droite:Math.round(r.right),vh:innerHeight,vw:innerWidth,bad}}'''


def lumidex(g):
    g.js('''()=>{for(const sp of DEX.slice(0,20))S.dex.seen[sp]=1;for(const sp of DEX.slice(0,8))S.dex.caught[sp]=1;window.__auto=false;
      runScript(async()=>{await gallery(2,galList().filter(x=>S.dex.seen[x]),true);window.__ldxFin=1})}''')
    ok = g.attendre('$("ldxDev")&&$("ldxDev").classList.contains("show")', 20)
    verif('Lumidex : l’appareil s’ouvre', ok, '')
    r = g.js('()=>({nom:$("ldxName").textContent,no:$("ldxNo").textContent,cap:$("ldxCap").textContent,txt:$("ldxTxt").textContent.slice(0,60),cam:camMode})')
    verif('Lumidex : fiche (nom, numéro, capturé, description) et Lumon en 3D', r['nom'] and r['no'].startswith('N°') and 'CAPTURÉ' in r['cap'] and len(r['txt']) > 10 and r['cam'] == 'gallery', str(r))
    n0 = r['nom']
    g.js('()=>$("ldxR").click()')
    verif('Lumidex : ▶ passe au Lumon suivant', g.js('()=>$("ldxName").textContent') != n0, '')
    g.js('()=>$("ldxD").click()')
    verif('Lumidex : ▼ ouvre la page STATS (4 barres)', g.js('()=>document.querySelectorAll("#ldxTxt .ldxBarS").length===4&&document.querySelector(".ldxTabs .on").dataset.t==="1"'), '')
    g.js('()=>$("ldxD").click()')
    verif('Lumidex : page NOM (origine du nom)', g.js('()=>document.querySelector(".ldxTabs .on").dataset.t==="2"&&$("ldxTxt").textContent.length>5'), g.js('()=>$("ldxTxt").textContent.slice(0,60)'))
    fit = g.js('()=>{const t=$("ldxTxt");return [t.scrollHeight,t.clientHeight]}')
    verif('Lumidex : le texte tient dans l’écran (pas de défilement)', fit[0] <= fit[1] + 1, str(fit))
    g.js('()=>$("ldxL").click()')
    verif('Lumidex : habitat (où le trouver)', g.js('()=>ldxHabitat("bintjou")') != '' and g.js('()=>ldxHabitat("terrillon")') != '', g.js('()=>[ldxHabitat("bintjou"),ldxHabitat("terrillon")]'))
    verif('Lumidex : ◀ revient en arrière', g.js('()=>$("ldxName").textContent') == n0, '')
    g.js('()=>$("ldxX").click()')
    g.p.clock.run_for(300)
    verif('Lumidex : FERMER rend la main et la carte', g.js('()=>window.__ldxFin===1&&!$("ldxDev").classList.contains("show")&&camMode!=="gallery"'), g.js('()=>camMode'))
    # la galerie de l'écran-titre reste l'ancienne (pas le Lumidex)
    g.js('()=>{window.__auto=false;runScript(async()=>{await gallery(0)})}')
    g.attendre('$("gal").classList.contains("show")', 10)
    verif('Galerie hors Lumidex : ancien panneau inchangé', g.js('()=>$("gal").classList.contains("show")&&!$("ldxDev").classList.contains("show")'), '')
    g.js('()=>$("gClose").click()'); g.p.clock.run_for(300)
    # la liste du Lumidex : compteur
    g.js('''()=>{window.__auto=false;runScript(async()=>{await pickList("Lumidex d'Ardenval — touche un Lumon",galList().map(sp=>({dis:!S.dex.seen[sp],html:sp})))})}''')
    g.attendre('$("pick").classList.contains("show")', 10); g.p.clock.run_for(100)
    verif('Liste du Lumidex : compteur Vus · Capturés', g.js('()=>/Vus 20 · Capturés 8/.test($("pTitle").textContent)'), g.js('()=>$("pTitle").textContent'))
    g.js('()=>$("pBack").click()'); g.p.clock.run_for(300)


def ranch(g):
    g.js('''()=>{const f=F();f.ranch=1;f.egg1=1;S.party.length=0;const L=mkMon("laikador",12);S.party.push(L);
      const a=mkMon("pigeolet",10),b=mkMon("pigeolet",11),c=mkMon("chicorin",9);a.gender="m";b.gender="f";c.gender="f";S.party.push(a,b,c);
      S.eggs=[mkEgg("ratoir")];const R=ranchS();R.pens.forEach(p=>{p.mons=[];p.egg=null;p.steps=0;p.boost=0});R.couv=[];S.bag.pommes=2;
      refreshFollower();window.__auto=false;runScript(async()=>{await goMap(RANCH,7,12,"down");await ranchBoard();window.__rbFin=1})}''')
    ok = g.attendre('$("rbOv")&&$("rbOv").classList.contains("show")', 30)
    verif('Ranch : le tableau de l’élevage s’ouvre', ok, '')
    r = g.js(PAS_SCROLL, '.rbWrap')
    verif('Ranch : tout tient sur un écran 360×640', r != 'absent' and r['bas'] <= r['vh'] and not r['bad'], str(r))
    verif('Ranch : 2 enclos, 4 places de couveuse, 3 œufs portés', g.js('()=>document.querySelectorAll(".rbPen").length===2&&document.querySelectorAll(".rbBox")[0].querySelectorAll(".rbSlot").length===4&&document.querySelectorAll(".rbEggs.three .rbSlot").length===3'), '')
    g.js('()=>document.querySelector(\'[data-a="give"][data-k="0"]\').click()')
    verif('Ranch : confier → choix en tuiles, Laïka grisée', g.js('()=>{const t=[...document.querySelectorAll(".rbPm")];return t.length===4&&t[0].disabled&&!t[1].disabled}'), '')
    g.js('()=>document.querySelectorAll(".rbPm")[1].click()')
    verif('Ranch : après le 1er choix, l’entente s’affiche (♥♥ même famille)', g.js('()=>document.querySelectorAll(".rbPm")[2].querySelector("em").textContent==="♥♥"'), g.js('()=>document.querySelector(".rbPick").textContent.slice(0,120)'))
    g.js('()=>document.querySelectorAll(".rbPm")[2].click()')
    verif('Ranch : deux Pigeolet dans l’enclos A, ♥♥ affichés', g.js('()=>ranchS().pens[0].mons.length===2&&S.party.length===2&&/adorent/.test(document.querySelector(".rbPen").textContent)'), g.js('()=>document.querySelector(".rbPen").textContent.slice(0,120)'))
    g.js('()=>document.querySelector(\'[data-a="apple"][data-k="0"]\').click()')
    verif('Ranch : pommes données (stock −1, enclos boosté)', g.js('()=>S.bag.pommes===1&&ranchS().pens[0].boost===1'), '')
    g.js('()=>document.querySelector(\'[data-a="dep"]\').click()')
    verif('Ranch : œuf déposé dans la couveuse', g.js('()=>ranchS().couv.length===1&&S.eggs.length===0'), '')
    g.js('()=>{ranchS().pens[0].egg=mkEgg("pigeolet");rbRender()}')
    g.js('()=>document.querySelector(\'[data-a="egg"][data-k="0"]\').click()')
    verif('Ranch : œuf d’enclos ramassé', g.js('()=>!ranchS().pens[0].egg&&S.eggs.length===1'), '')
    g.js('()=>{ranchS().couv[0].left=0;rbRender()}')
    verif('Ranch : œuf prêt affiché « Prêt ! »', g.js('()=>/Prêt/.test(document.querySelector(".rbBox").textContent)'), '')
    n = g.js('()=>S.party.length')
    g.js('()=>document.querySelector(\'[data-a="couv"]\').click()')

    for _ in range(60):
        g.p.clock.run_for(500)
        g.js('()=>{const d=$("dlg");if(d&&d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));const n=$("nameOk")||document.querySelector("#nameOv .btn");if(n&&n.offsetParent)n.click()}')
        if g.js('()=>S.party.length') > n and not g.js('()=>$("rbOv").classList.contains("behind")'):
            break
    verif('Ranch : éclosion depuis la couveuse, retour au tableau', g.js('()=>S.party.length') == n + 1 and g.js('()=>$("rbOv").classList.contains("show")&&!$("rbOv").classList.contains("behind")'), g.js('()=>[S.party.length,$("rbOv").className]'))
    g.js('()=>document.querySelector(\'[data-a="take"][data-k="0"]\').click()')
    verif('Ranch : reprendre ses Lumons', g.js('()=>ranchS().pens[0].mons.length===0&&S.party.length>=4'), g.js('()=>S.party.length'))
    g.js('()=>$("rbX").click()'); g.p.clock.run_for(300)
    verif('Ranch : fermer rend la main', g.js('()=>window.__rbFin===1&&!$("rbOv").classList.contains("show")'), '')
    g.p.set_viewport_size({'width': 800, 'height': 400})
    g.js('()=>{window.__auto=false;runScript(async()=>{await ranchBoard()})}'); g.attendre('$("rbOv").classList.contains("show")', 10)
    r = g.js(PAS_SCROLL, '.rbWrap')
    verif('Ranch : tient aussi en paysage 800×400', r['bas'] <= r['vh'] and not r['bad'], str(r))
    g.js('()=>$("rbX").click()'); g.p.set_viewport_size({'width': 360, 'height': 640}); g.p.clock.run_for(300)


BFS = r"""([m0,sx,sz,tx,tz])=>{const m=MAPS[m0];m.anim.forEach(f=>{try{f(0,0)}catch(e){}});const W=m.W,seen=new Set([sx+','+sz]),q=[[sx,sz]];
 while(q.length){const[x,z]=q.shift();if(x===tx&&z===tz)return true;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,c=z+dz,k=a+','+c;if(a<0||c<0||a>=W||c>=m.H||seen.has(k))continue;
  if(m.solid[c*W+a]&&!(a===tx&&c===tz))continue;seen.add(k);q.push([a,c])}}return false}"""
PORTES = r"""()=>{const P=[];for(const m of Object.values(MAPS)){if(!m.doors||!m.solid)continue;for(const k of Object.keys(m.doors)){const[x,z]=k.split(',').map(Number);let ok=false;
 for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0]]){const a=x+dx,c=z+dz;if(a<0||c<0||a>=m.W||c>=m.H)continue;if(!m.solid[c*m.W+a]&&!m.doors[a+','+c])ok=true}if(!ok)P.push(m.id+' '+k)}}return P}"""


def etape(g, code, cond, nom, max_s=120):
    g.js('()=>{window.__auto=true;runScript(async()=>{%s})}' % code)
    ok = g.attendre('(' + cond + ')&&' + g.libre(), max_s)
    verif(nom, ok, g.js('()=>[cur&&cur.id,JSON.stringify({c:F().cazQ,d:F().diamQ,b:F().befQ}),!!B]'))


def quartiers(g):
    g.js('()=>{S.party.length=0;S.party.push(mkMon("laikador",55),mkMon("hautfourno",55),mkMon("krakamoule",55));S.party.forEach(m=>{m.hp=m.mhp});refreshFollower();OPT.bauto=1}')
    for nom, a in [('Charleroc → chemin du Bois du Cazier', ['charl', 14, 24, 29, 12]), ('Cazier : porte du musée', ['cazier', 1, 9, 6, 5]), ('Cazier : mémorial', ['cazier', 1, 9, 6, 13]),
                   ('Cazier : Pépé Vito', ['cazier', 1, 9, 9, 8]), ('Musée : la cage', ['cazmus', 5, 8, 8, 1]), ('Galerie : la niche du fond', ['cazgal', 7, 11, 7, 1]),
                   ('Anversaille → Quartier du Diamant', ['anv', 14, 24, 0, 14]), ('Diamant : porte de la tour', ['diam', 20, 8, 10, 5]), ('Diamant : Tom', ['diam', 20, 8, 5, 9]),
                   ('Tour : escalier du hall', ['td1', 5, 8, 9, 1]), ('Tour : comptoir du gardien', ['td1', 5, 8, 5, 3]), ('Tour : escaliers des marchés', ['td2', 9, 2, 1, 1]),
                   ('Coffre : fenêtre', ['td3', 2, 8, 9, 2]), ('Coffre : vitrine', ['td3', 2, 8, 5, 4]), ('Coffre : plume', ['td3', 2, 8, 2, 7]),
                   ('Gandoux : porte du beffroi', ['gand', 1, 13, 27, 9]), ('Beffroi : escalier', ['bef1', 4, 6, 7, 1]), ('Archives : pupitre', ['bef2', 7, 2, 2, 4]),
                   ('Carillon : cloche SOL', ['bef3', 5, 5, 9, 2]), ('Carillon : cloche DO', ['bef3', 5, 5, 1, 2]), ('Balcon', ['bef4', 4, 5, 4, 1])]:
        verif('Accès — ' + nom, g.js(BFS, a), '')
    verif('Aucune porte bouchée (avec les nouveaux lieux)', g.js(PORTES) == [], str(g.js(PORTES)))
    # --- Bois du Cazier
    etape(g, 'F().cazQ=0;window.__choix=[0];await goMap(CAZIER,9,9,"up");await vitoTalk()', 'F().cazQ===1', 'Cazier : Pépé Vito confie la quête')
    etape(g, 'await goMap(CAZMUS,8,2,"up");await cazCage()', 'cur===CAZGAL', 'Cazier : la cage descend dans la galerie')
    etape(g, 'await goMap(CAZGAL,7,2,"up");await cazNiche()', 'F().cazQ===2&&S.bag.lampecaz>0', 'Cazier : la lampe trouvée dans la niche')
    etape(g, 'await cazMonte()', 'cur===CAZMUS', 'Cazier : la cage remonte au musée')
    etape(g, 'await goMap(CAZIER,7,15,"up");await cazFin()', 'F().cazQ===3', 'Cazier : cinématique du mémorial, quête finie')
    verif('Cazier : lampe au mémorial, succès, récompense', g.js('()=>{CAZIER.anim.forEach(f=>f(0));return CAZIER.lampSpot.visible&&!!S.ach.cazier&&!S.bag.lampecaz&&S.bag.superlumi>=3}'), '')
    # --- Tour du Diamant
    etape(g, 'F().diamQ=0;await goMap(DIAM,12,9,"up");await diamMoshe()', 'F().diamQ===1', 'Diamant : Moshe lance l’enquête')
    etape(g, 'await diamSven();await diamTom();await diamPlume();await diamFenetre()', 'diamClues()===4', 'Diamant : quatre indices')
    etape(g, 'window.__choix=[0];await diamMoshe()', 'F().dqFaux===1', 'Diamant : mauvaise accusation = on recommence')
    etape(g, 'window.__choix=[3];await diamMoshe()', 'F().diamQ===3', 'Diamant : bonne accusation + cinématique du toit')
    g.js('()=>{S.party.forEach(m=>{m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MV[x.id].pp)})}')
    etape(g, 'await goMap(TD3,8,2,"right");await diamFenetre()', 'S.bag.coeurescaut>0', 'Diamant : combat sur le toit, diamant récupéré', 400)
    etape(g, 'await goMap(DIAM,12,9,"up");await diamMoshe()', 'F().diamQ===4', 'Diamant : quête finie')
    # --- Beffroi
    g.js('()=>{S.party.length=0;for(const sp of ["laikador","krakamoule","hautfourno","gravenspectre","krakamoule","endivaure"])S.party.push(mkMon(sp,62));refreshFollower()}')
    etape(g, 'F().befQ=0;await goMap(BEF1,4,4,"up");await befWard()', 'F().befQ===1', 'Beffroi : le gardien raconte')
    etape(g, 'await goMap(BEF2,2,5,"up");await befPartition()', 'F().befQ===2&&S.bag.partition>0', 'Beffroi : la partition des archives')
    etape(g, 'await goMap(BEF3,5,5,"up");await befBell(0)', 'BQ.length===0', 'Beffroi : mauvaise cloche = ça sonne faux')
    etape(g, 'for(const k of MELO)await befBell(k)', 'F().befQ===3', 'Beffroi : la mélodie juste réveille le Sonneur, combat, quête finie', 480)
    etape(g, 'await goMap(BEF4,4,2,"up");await befBalcon()', 'cur===BEF4', 'Beffroi : panorama depuis le balcon puis retour')
    j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
    verif('Journal : les trois quêtes', all(t in j for t in ['La lampe de Giuseppe', "Le Cœur de l'Escaut", 'Le carillon fantôme']), j[-300:])
    g.js('()=>{OPT.bauto=0;window.__auto=false}')


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url); g.js('()=>{F().sac=1}')
        lumidex(g)
        ranch(g)
        quartiers(g)
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
