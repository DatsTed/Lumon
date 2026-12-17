"""v5.3 : retours de la partie jouée par Claude (docs/RETOURS-PARTIE-CLAUDE.md).
Animaux errants qui s'écartent et ne bloquent plus les portes, AUTO prudent sous 25 % de PV, chance de capture affichée
et bonus de statut, revanche visible (phrase, icône VS, proposition en parlant), astuce « objet tenu », Sbire Kétosaure
annoncé, message « Manette connectée » au premier vrai appui, mode pilote (?pilote).
Usage : python tools/test_v53.py [dossier des captures]"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('TEMP', '.')


def attendre_menu(g):
    """Passe les dialogues jusqu'au menu du combat avec le bouton « Passer » (le joueur automatique est coupé)."""
    for _ in range(150):
        g.p.clock.run_for(400)
        g.js("()=>{const d=document.getElementById('dlg');if(d.style.display==='block'&&!document.querySelectorAll('#dch > *').length)d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
        if g.js('()=>!!document.getElementById("v45skip")&&!!document.getElementById("a1")'): return True
    return False


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url)
        g.js('()=>{window.__said=[];const s0=say;say=function(n,t){__said.push(String(n)+" : "+String(t));return s0.apply(this,arguments)}}')

        # --- 1. le chat blanc d'Ixellette ne bloque plus le passage
        g.js('()=>{runScript(async()=>{await goMap(TOWN,10,24,"down")})}')
        g.attendre('cur===TOWN&&' + g.libre(), 60)
        r = g.js('''()=>{const cats=TOWN.npcs.filter(n=>n.wander&&n.home&&n.home[0]===7&&n.home[1]===21);if(!cats.length)return 'chat introuvable';const c=cats[0];
          const free=(x,z)=>walkable(TOWN,x,z);let pos=null;for(const[cx,cz]of[[7,22],[8,22],[7,23],[8,21]]){if(!free(cx,cz))continue;for(const[px,pz]of[[cx-1,cz],[cx+1,cz],[cx,cz+1],[cx,cz-1]])if(free(px,pz)&&!(px===cx&&pz===cz)){pos=[cx,cz,px,pz];break}if(pos)break}
          if(!pos)return 'aucune case';c.x=pos[0];c.z=pos[1];c.snap();gotoMap(TOWN,pos[2],pos[3],'down');c.wt=5;window.__cat=c;return pos}''')
        for _ in range(16):   # jusqu'à 8 s (une scène peut occuper le jeu ; dans ce cas rien ne bouge)
            g.p.clock.run_for(500)
            d = g.js('()=>Math.hypot(player.x-__cat.x,player.z-__cat.z)')
            if d > 1.1: break
        verif('Ixellette : le chat collé au joueur s\'écarte (dès que le joueur a la main)', isinstance(r, list) and d > 1.1, '%s → distance %.2f' % (r, d))
        g.js('()=>{gotoMap(TOWN,10,24,"down")}')
        g.p.clock.run_for(90000)
        r = g.js('()=>TOWN.npcs.filter(n=>n.wander&&!n.hidden&&prDoorNear(TOWN,n.x,n.z)).map(n=>n.x+","+n.z)')
        verif('Ixellette : après 90 s, aucun errant devant une porte', r == [], str(r))

        # --- 2. AUTO prudent
        g.js('()=>{S.dex.caught.ratoir=1;const m=S.party[0];m.hp=Math.max(1,Math.floor(m.mhp*.2));OPT.bauto=1;window.__auto=false;window.__res=null;runScript(async()=>{window.__res=await battle({wild:mkMon("ratoir",3)})})}')
        ok = g.attendre('!!B&&B.noAuto===2&&!!document.getElementById("a1")', 60)
        txt = g.js('()=>(document.querySelector("#bMenu .autoInfo")||{}).textContent||""')
        verif('AUTO : pause quand le Lumon passe sous 25 % de PV, avec un message', ok and 'PV bas' in txt, txt)
        verif('… la barre affiche « AUTO ⏸ »', g.js('()=>document.getElementById("abAuto").textContent') == 'AUTO ⏸', '')
        g.p.screenshot(path=os.path.join(OUT, 'v53_auto_pause.png'))
        g.js('()=>document.getElementById("abAuto").click()')
        g.p.clock.run_for(3000)
        verif('… toucher AUTO relance, sans nouvelle pause pour ce Lumon', g.js('()=>!B||B.noAuto===0'), str(g.js('()=>B&&B.noAuto')))
        g.js('()=>{window.__auto=true}')
        g.attendre('window.__res!=null&&!B&&' + g.libre(), 200)
        # pause, puis le joueur envoie son autre Lumon (en forme) : l'AUTO doit reprendre seul (le joueur automatique est coupé :
        # sans reprise, le combat resterait sur le menu)
        g.js('()=>{healAll();const m=S.party[0];m.hp=Math.max(1,Math.floor(m.mhp*.2));OPT.bauto=1;window.__auto=false;window.__res=null;runScript(async()=>{window.__res=await battle({wild:mkMon("ratoir",3)})})}')
        g.attendre('!!B&&B.noAuto===2&&!!document.getElementById("a3")', 60)
        g.js('()=>document.getElementById("a3").click()')
        g.attendre('document.querySelectorAll("#pList .prow:not(.dis)").length>0', 30)
        g.js('()=>document.querySelector("#pList .prow:not(.dis)").click()')
        for _ in range(150):
            g.p.clock.run_for(400)
            g.js("()=>{if(B&&document.querySelector('#bMenu .mvb'))return;const d=document.getElementById('dlg');if(d.style.display==='block'){const c=document.querySelector('#dch > *');if(c)c.click();else d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}}")
            if g.js('()=>!B'): break   # combat terminé (la suite, évolution comprise, est laissée au joueur automatique)
        verif('… et reprend tout seul quand on envoie un Lumon en forme (combat fini sans toucher AUTO)', g.js('()=>!B'), str(g.js('()=>[!!B,B&&B.noAuto,B&&B.me&&B.me.sp]')))
        g.js('()=>{window.__auto=true}'); g.attendre(g.libre(), 60)
        g.js('()=>{OPT.bauto=0;healAll()}')

        # --- 5. capture
        g.js('()=>{window.__auto=false;window.__res=null;runScript(async()=>{window.__res=await battle({wild:mkMon("ratoir",3)})})}')
        g.attendre('!!B&&!!document.getElementById("a1")', 60)
        t1 = g.js('()=>(document.querySelector("#fBalls .capI")||{}).textContent||""')
        verif('Capture : la chance est affichée sous le nom du Lumon sauvage', 'Capture' in t1, t1)
        g.p.screenshot(path=os.path.join(OUT, 'v53_capture.png'))
        r = g.js('()=>{const f=foeM(),st0=f.status,o=Object.assign({},B.st.f);const a=ballMult("lumisphere",f);B.st.f.atk=-1;const c=ballMult("lumisphere",f);f.status="slp";const s=ballMult("lumisphere",f);f.status=st0;B.st.f=o;return [+(c/a).toFixed(2),+(s/a).toFixed(2)]}')
        verif('… bonus ×1,25 si une stat a baissé, ×1,5 s\'il est endormi', r == [1.25, 1.5], str(r))
        g.js('()=>{OPT.bauto=1;window.__auto=true}')
        g.attendre('window.__res!=null&&!B&&' + g.libre(), 200)
        g.js('()=>{OPT.bauto=0}')

        # --- 6. astuce objet tenu (après une victoire, aucun Lumon ne tient d'objet)
        said = g.js('()=>__said.filter(t=>t.includes("Astuce : un Lumon peut tenir"))')
        verif('Astuce « objet tenu » après la première victoire', len(said) == 1 and g.js('()=>F().tips.heldT===1'), str(said)[:200])

        # --- 4. revanche visible (Gamine Lola, Route 1)
        g.js('()=>{runScript(async()=>{await goMap(ROUTE,14,40,"up")})}')
        g.attendre('cur===ROUTE&&' + g.libre(), 60)
        g.js('()=>{F().lola=1;const tr=ROUTE.trainers.find(t=>t.flag==="lola");tr.rematchReady=false;window.__tr=tr;__said.length=0;runScript(async()=>{await tr.c.talk()})}')
        g.attendre(g.libre(), 60)
        verif('Revanche : le dresseur battu dit « Reviens plus tard pour une revanche ! »', g.js('()=>__said.some(t=>t.includes("Reviens plus tard pour une revanche"))'), str(g.js('()=>__said'))[:200])
        g.js('()=>{__tr.rematchReady=true}')
        g.p.clock.run_for(500)
        verif('… puis une icône VS au-dessus de lui quand la revanche est prête', g.js('()=>!!(__tr.__vs&&__tr.__vs.visible)'), '')
        g.js('()=>{window.__auto=false;runScript(async()=>{await __tr.c.talk()})}')
        g.attendre('document.getElementById("dlg").style.display==="block"&&document.querySelectorAll("#dch > *").length===2', 30)
        r = g.js('()=>[document.getElementById("dlg").textContent.includes("revanche"),[...document.querySelectorAll("#dch > *")].map(e=>e.textContent)]')
        verif('… lui parler propose la revanche (Revanche ! / Plus tard)', r[0] and r[1] == ['Revanche !', 'Plus tard'], str(r))
        g.js('()=>{__choix.push(0);OPT.bauto=1;window.__auto=true;window.__res=null}')
        ok = g.attendre('!!B', 60)
        verif('… « Revanche ! » lance le combat', ok, '')
        g.attendre('!B&&' + g.libre(), 300); g.js('()=>{OPT.bauto=0}')
        verif('… après le combat, l\'icône VS disparaît', g.js('()=>!__tr.rematchReady&&!__tr.__vs.visible'), '')

        # --- 3. Sbire Kétosaure annoncé, Terrilou N.6
        verif('Route 1 : le Scout Jules prévient du type en veste noire', g.js('()=>ROUTE.trainers.find(t=>t.flag==="jules").win.includes("veste noire")'), '')
        verif('… et le Sbire Kétosaure aligne Pigeolet N.6 et Terrilou N.6', g.js('''()=>ketoFirst.toString().includes("mkMon('terrilou',6)")'''), '')

        # --- pont-levis de la Route 4 : la barrière suit l'état du pont même après un rechargement
        r = g.js('''()=>{F().pont4=1;setSolid(ROUTE4,15,24,1);setSolid(ROUTE4,16,24,1);setSolid(ROUTE4,17,24,1);gotoMap(ROUTE4,16,21,"down");camMode="follow";
          const ok=(x,z)=>!ROUTE4.solid[z*ROUTE4.W+x];const seen=new Set(["16,21"]),Q=[[16,21]];let sud=false;while(Q.length){const[a,b]=Q.shift();if(b>=30){sud=true;break}
          for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=a+dx,d=b+dz,k=c+","+d;if(c<0||d<0||c>=ROUTE4.W||d>=ROUTE4.H||seen.has(k)||!ok(c,d))continue;seen.add(k);Q.push([c,d])}}
          return [ok(15,24)&&ok(16,24)&&ok(17,24),sud]}''')
        verif('Route 4 : pont baissé = on traverse dans les deux sens, même après un rechargement', r == [True, True], str(r))
        r = g.js('()=>{F().pont4=0;gotoMap(ROUTE4,16,28,"up");const s=!walkable(ROUTE4,16,24);F().pont4=1;gotoMap(ROUTE4,16,28,"up");return [s,walkable(ROUTE4,16,24)]}')
        verif('… pont levé = barrière ; baissé = libre', r == [True, True], str(r))
        g.js('()=>{runScript(async()=>{await goMap(TOWN,10,24,"down")})}'); g.attendre('cur===TOWN&&' + g.libre(), 60)

        # --- mode test : « Passer » au vrai toucher (souris Playwright, pas un clic JS), aussi en 2 contre 2
        g.js('()=>{S.testMode=1;window.__auto=false;window.__res=null;runScript(async()=>{window.__res=await battle({wild:mkMon("ratoir",5)})})}')
        attendre_menu(g)
        bb = g.js('()=>{const r=document.getElementById("v45skip").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        top = g.js('(p)=>document.elementFromPoint(p[0],p[1]).id', bb)
        g.p.mouse.click(bb[0], bb[1])
        ok = g.attendre('window.__res==="win"&&!B', 120)
        verif('Mode test : « Passer » réagit à un vrai toucher', top == 'v45skip' and ok, str([top, ok]))
        g.js('()=>{window.__auto=true}'); g.attendre(g.libre(), 60)
        g.js('()=>{window.__auto=false;window.__res=null;runScript(async()=>{window.__res=await battle({duo:2,music:"keto",trainer:{name:"Sbires",key:"keto",smart:.4,prize:10,mons:[mkMon("scorion",14),mkMon("pigeolet",14),mkMon("terrilou",15)]}})})}')
        attendre_menu(g)
        bb = g.js('()=>{const b=document.getElementById("v45skip");if(!b)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
        verif('Mode test, 2 contre 2 : le bouton « Passer » est là', bb is not None, '')
        if bb: g.p.mouse.click(bb[0], bb[1])
        g.js('()=>{window.__auto=true}')
        ok = g.attendre('window.__res==="win"&&!B&&' + g.libre(), 200)
        verif('… et il termine le duel (gagné), retour sur la carte', ok, str(g.js('()=>[window.__res,!!B]')))
        g.js('()=>{S.testMode=0}')

        # --- écran toujours allumé (API Wake Lock simulée)
        r = g.js('''async()=>{const calls=[];Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async t=>{calls.push(t);const l=new EventTarget();l.release=async()=>{l.dispatchEvent(new Event('release'))};window.__wl=l;return l}}});
          PR_WL=null;dispatchEvent(new PointerEvent('pointerdown'));await new Promise(r=>setTimeout(r,50));const a=calls.slice();dispatchEvent(new PointerEvent('pointerdown'));await new Promise(r=>setTimeout(r,50));
          await __wl.release();Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,50));return [a,calls.length]}''')
        verif('Écran : le jeu demande à garder l\'écran allumé, une seule fois, et le redemande au retour', r == [['screen'], 2], str(r))

        # --- manette : pas de message sans vrai appui
        g.js('()=>{document.getElementById("toast").textContent="";dispatchEvent(new Event("gamepadconnected"))}')
        g.p.clock.run_for(500)
        verif('Manette : plus de « Manette connectée » sans appui sur un bouton', 'Manette' not in g.js('()=>document.getElementById("toast").textContent'), '')
        err = [e for e in g.console if 'favicon' not in e]
        verif('Aucune erreur JS pendant le test', not err and not g.js('()=>__errs.length'), ' ; '.join(e[:160] for e in err[:3]) + str(g.js('()=>__errs.slice(0,2)')))

        # --- mode pilote (?pilote) : un appui court = un pas de ~0,27 s
        p2 = T.Partie(ctx, url + '?pilote', 'pilote')
        p2.attendre('document.getElementById("bNew").style.display==="inline-block"', 60)
        r = p2.js('()=>{dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowUp"}));dispatchEvent(new KeyboardEvent("keyup",{key:"ArrowUp"}));return held.up}')
        p2.p.clock.run_for(400)
        r2 = p2.js('()=>held.up')
        verif('Mode pilote : un appui court fait marcher ~0,27 s, puis s\'arrête', r is True and r2 is False, str([r, r2]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))


if __name__ == '__main__':
    main(); sys.exit(0 if all(OK) else 1)
