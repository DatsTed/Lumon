"""Audit des menus (faux Three.js) sur petit téléphone (360×640) et grand (412×915) : ouvre chaque tuile du menu
et chacun de ses onglets, puis relève les barres de défilement, les éléments qui sortent de l'écran, les textes coupés,
les boutons trop petits pour un pouce et les erreurs. Usage : python tools/audit_menus.py [dossier_captures]"""
import os, sys, time, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie
from captures_menus import PREP, TUILE
from playwright.sync_api import sync_playwright

OUT = sys.argv[1] if len(sys.argv) > 1 else None
CHECK = r"""()=>{const vw=innerWidth,vh=innerHeight,P=[];const vis=e=>{const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.05)return false;const r=e.getBoundingClientRect();return r.width>2&&r.height>2};
 const nom=e=>(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'')||e.tagName.toLowerCase();
 const all=[...document.querySelectorAll('body *')].filter(e=>!['SCRIPT','STYLE','CANVAS','svg','path','g'].includes(e.tagName)&&!e.closest('svg')&&vis(e));
 for(const e of all){const s=getComputedStyle(e),r=e.getBoundingClientRect();
  if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+4)P.push('défile : '+nom(e)+' ('+e.scrollHeight+'>'+e.clientHeight+')');
  if(s.position!=='fixed'||true){if(r.right>vw+2||r.bottom>vh+2||r.left<-2||r.top<-2){if(!e.closest('#lbox')&&!['joy','knob'].includes(e.id))P.push('hors écran : '+nom(e)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round).join(','))}}
  if(e.children.length===0&&e.textContent.trim()&&/(hidden|clip)/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+3&&s.textOverflow!=='ellipsis')P.push('texte coupé : '+nom(e)+' «'+e.textContent.trim().slice(0,30)+'»');
  if((e.tagName==='BUTTON'||e.onclick||s.cursor==='pointer')&&(r.height<26||r.width<26)&&e.textContent.trim().length<30)P.push('petite cible : '+nom(e)+' '+Math.round(r.width)+'×'+Math.round(r.height)+' «'+e.textContent.trim().slice(0,15)+'»')}
 if(document.documentElement.scrollHeight>vh+2||document.body.scrollHeight>vh+2)P.push('la page entière défile');
 return [...new Set(P)].slice(0,14)}"""


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    res = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        for W, H in ((360, 640), (412, 915)):
            ctx = b.new_context(viewport={'width': W, 'height': H}, service_workers='block'); ctx.set_default_timeout(180000)
            g = partie(ctx, url); g.p.clock.run_for(2500); g.js(PREP); g.p.clock.run_for(2500)
            res['%dx%d jeu' % (W, H)] = g.js(CHECK)
            g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(800)
            tuiles = g.js('()=>[...document.querySelectorAll("#pList > *")].map(e=>e.textContent.trim().slice(0,24))')
            res['%dx%d menu' % (W, H)] = g.js(CHECK)
            if OUT: g.p.screenshot(path=os.path.join(OUT, 'm_%d_menu.png' % W))
            ctx.close()
            for i, t in enumerate(tuiles):
                ctx = b.new_context(viewport={'width': W, 'height': H}, service_workers='block'); ctx.set_default_timeout(180000)
                g = partie(ctx, url); g.p.clock.run_for(2500); g.js(PREP); g.p.clock.run_for(2500)
                g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(800)
                try:
                    g.p.mouse.click(*g.js(TUILE % i)); g.p.clock.run_for(1500)
                except Exception as e:
                    res['%dx%d %s' % (W, H, t)] = ['clic impossible ' + str(e)[:80]]; ctx.close(); continue
                time.sleep(.3); g.js('()=>document.getAnimations().forEach(a=>{try{if(a.effect&&a.effect.getComputedTiming().iterations!==Infinity)a.finish()}catch(e){}})')
                k = '%dx%d %s' % (W, H, t)
                res[k] = g.js(CHECK) + ['ERREUR ' + x for x in (g.console + g.js('()=>__errs'))[:3]]
                if OUT: g.p.screenshot(path=os.path.join(OUT, 'm_%d_%02d.png' % (W, i)))
                # onglets éventuels
                tabs = g.js('()=>[...document.querySelectorAll(".pltabs span, .sacNav button, .tabs button, [data-tab]")].filter(e=>e.offsetParent).length')
                for j in range(min(tabs, 8)):
                    g.js('(j)=>{const L=[...document.querySelectorAll(".pltabs span, .sacNav button, .tabs button, [data-tab]")].filter(e=>e.offsetParent);if(L[j])L[j].click()}', j)
                    g.p.clock.run_for(600)
                    r = g.js(CHECK)
                    if r: res['%s / onglet %d' % (k, j)] = r
                ctx.close()
        # écrans hors menu
        ECR = [('boutique', 'runScript(shopMenu)'), ('pc', 'runScript(pcMenu)'), ('médailles', 'badgeCase()'),
               ('vs', 'vsSplash({name:"Dolba",key:"nils",boss:1})'), ('sac', 'bagScreen()'), ('fiche', 'statScreen(S.party[0],true)'),
               ('téléphone', 'phoneOn(["Françoise","Dolba"])'), ('starter', 'starterCard(0)'), ('volume', 'volumePanel()')]
        for W, H in ((360, 640),):
            for nom, code in ECR:
                ctx = b.new_context(viewport={'width': W, 'height': H}, service_workers='block'); ctx.set_default_timeout(180000)
                g = partie(ctx, url); g.p.clock.run_for(2500); g.js(PREP); g.p.clock.run_for(2500)
                g.js('()=>{try{%s}catch(e){__errs.push("écran %s "+e)}}' % (code, nom)); g.p.clock.run_for(900)
                for _ in range(4):
                    if g.js("()=>{const d=$('dlg');if(d.style.display==='block'){d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return 1}return 0}"): g.p.clock.run_for(700)
                time.sleep(.3); g.js('()=>document.getAnimations().forEach(a=>{try{if(a.effect&&a.effect.getComputedTiming().iterations!==Infinity)a.finish()}catch(e){}})')
                res['%dx%d écran %s' % (W, H, nom)] = g.js(CHECK) + ['ERREUR ' + x for x in (g.console + g.js('()=>__errs'))[:3]]
                if OUT: g.p.screenshot(path=os.path.join(OUT, 'e_%s.png' % nom))
                ctx.close()
        b.close()
    n = 0
    for k, v in res.items():
        if v:
            n += 1; print('■', k); [print('    ', x) for x in v]
    print('\n%d écran(s) avec remarques sur %d' % (n, len(res)))
    open(os.path.join(os.environ.get('TEMP', '.'), 'audit_menus.json'), 'w', encoding='utf-8').write(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
