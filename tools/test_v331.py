"""v3.3.1 : évolution après un combat — plus d'écran noir.
La question « … est prêt à évoluer » était posée sous le voile noir de fin de combat (#fade au-dessus de #dlg).
Usage : python tools/test_v331.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

HOOK = r"""()=>{window.__vu=[];const c0=choose;choose=async function(n,t,o){const f=$('fade');__vu.push({q:t,fade:+(f.style.opacity||0),dlg:$('dlg').style.display});return c0.apply(this,arguments)};
 const s0=say;say=async function(n,t){const f=$('fade');if(/évolu|reste comme/.test(t))__vu.push({q:t,fade:+(f.style.opacity||0),dlg:$('dlg').style.display});return s0.apply(this,arguments)}}"""


def combat_evo(g, choix):
    g.js('''(c)=>{S.party.length=0;const m=mkMon("chicorin",15);m.xp=16**3-1;m.moves.sort((a,b)=>(MV[b.id].p||0)-(MV[a.id].p||0));S.party.push(m);window.__m=m;refreshFollower();
      window.__auto=true;window.__choix=c;OPT.bauto=0;const f=mkMon("pigeolet",14);f.hp=1;runScript(async()=>{await battle({wild:f})})}''', choix)
    g.attendre('!!B', 30)
    g.attendre('!B&&' + g.libre() + '&&getComputedStyle($("fade")).opacity<.05', 240)


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
        g = partie(ctx, url); g.js('()=>{F().sac=1}')  # v3.1 : sac déjà reçu (pas de scène de livraison pendant le test)
        g.js(HOOK)
        # 1. on accepte l'évolution
        combat_evo(g, [0, 0, 0, 0])
        vu = g.js('()=>__vu')
        q = [v for v in vu if 'prêt à évoluer' in v['q']]
        verif('question d’évolution posée après le combat', len(q) == 1, str(vu)[:200])
        verif('… et visible (pas sous le voile noir)', q and q[0]['fade'] < .05, str(q)[:200])
        verif('le Lumon a évolué', g.js('()=>__m.sp') == 'witloof', g.js('()=>__m.sp'))
        e = g.js('()=>({fade:+getComputedStyle($("fade")).opacity,gal:GAL.group.visible,cam:camMode,dlg:$("dlg").style.display,busy:busy})')
        verif('après l’évolution : écran rallumé, retour au monde', e['fade'] < .05 and not e['gal'] and e['cam'] == 'follow' and not e['busy'], str(e))
        # 2. on refuse
        g.js('()=>{__vu.length=0}')
        combat_evo(g, [1, 1, 1, 1])
        vu = g.js('()=>__vu')
        r = [v for v in vu if 'reste comme il est' in v['q']]
        verif('refus : la réponse est visible aussi', r and r[0]['fade'] < .05, str(vu)[:200])
        verif('refus : il reste Chicorin', g.js('()=>__m.sp') == 'chicorin')
        verif('aucune erreur JS', not (g.console + g.js('()=>__errs')), str(g.console[:3]))
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))


if __name__ == '__main__':
    main()
