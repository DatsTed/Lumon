"""Audit des animations (vrai Three.js, rendu coupé) : joue chaque technique, chaque méga-attaque, les poses de combat
et les cinématiques génériques, puis vérifie que tout revient en place : caméra revenue, modèles à leur place
et visibles, aucun objet 3D oublié dans la scène, aucune erreur, interface libérée.
Usage : python tools/audit_anim.py"""
import os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
import vrai3d
from playwright.sync_api import sync_playwright

PREP = r"""()=>{window.__fx={};window.__fxRun=(key,fn)=>{__fx[key]={done:false,err:null};Promise.resolve().then(fn).then(()=>__fx[key].done=true,e=>{__fx[key].done=true;__fx[key].err=String(e&&e.stack||e)})};
window.__etat=()=>{const n=o=>{let c=0;o.traverse(()=>c++);return c};const fin=v=>isFinite(v.x)&&isFinite(v.y)&&isFinite(v.z);
 return {scene:n(scene),arena:typeof ARENA!=='undefined'&&ARENA.group?n(ARENA.group):0,cam:fin(camera.position),
  pm:B&&B.pm?{v:B.pm.g.visible,d:B.pm.g.position.distanceTo(B.pm.base),s:B.pm.g.scale.x,r:B.pm.inner?B.pm.inner.rotation.x:0}:null,
  fm:B&&B.fm?{v:B.fm.g.visible,d:B.fm.g.position.distanceTo(B.fm.base),s:B.fm.g.scale.x}:null,
  camHome:B&&B.camP?camera.position.distanceTo(B.camP):0,flash:($('fxflash')&&getComputedStyle($('fxflash')).opacity)||'0',
  ov:['maOv','megaOv','epHit','vsOv'].filter(i=>$(i)&&getComputedStyle($(i)).display!=='none'&&+getComputedStyle($(i)).opacity>0.05&&getComputedStyle($(i)).visibility!=='hidden')}}}"""

def attendre_fx(g, key, max_ms=30000):
    t = 0
    while t < max_ms:
        r = g.js('()=>__fx[%s]' % json.dumps(key))
        if r and r['done']:
            return r
        g.p.clock.run_for(100); t += 100
    return {'done': False, 'err': 'bloqué (> %d ms)' % max_ms}

def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    pb = []
    with sync_playwright() as pw:
        b, g = vrai3d.lancer(pw, url)  # vrai Three.js (géométrie réelle), rendu coupé pour aller vite
        g.js('()=>{renderer.render=()=>{};const m=S.party[0];m.lv=40;calc(m);m.hp=m.mhp}')
        g.js(PREP)
        # ---------- cinématiques du monde ----------
        CINES = [('questCine', 'questCine("Aller au labo","Voir le prof")'), ('arrivalCine', 'arrivalCine(2500)'),
                 ('chapterCine', 'chapterCine(3000)'), ('joyCine', 'joyCine(2500)'), ('monReveal', 'monReveal("laika",3000)'),
                 ('kcard', 'kcardShow("potion")')]
        for nom, code in CINES:
            g.attendre(g.libre(), 30)
            avant = g.js('()=>__etat().scene')
            g.js('()=>__fxRun(%s,async()=>{await %s})' % (json.dumps(nom), code))
            r = attendre_fx(g, nom)
            for _ in range(80):
                g.js("()=>{const d=$('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
                g.p.clock.run_for(150)
            e = g.js('''()=>({e:__etat(),cm:camMode,cine:!!CINE,run:!!(typeof CN!=='undefined'&&CN.run),lb:!!($('lbox')&&$('lbox').classList.contains('on')),
              sk:!!($('cnskip')&&$('cnskip').classList.contains('on')),busy:busy,objs:typeof CN!=='undefined'?CN.objs.length:0,errs:__errs.slice()})''')
            bad = []
            if r.get('err'): bad.append(r['err'][:200])
            if e['cm'] != 'follow' or e['cine'] or e['run']: bad.append('caméra non rendue (%s)' % e['cm'])
            if e['lb']: bad.append('bandes noires restées')
            if e['sk']: bad.append('bouton Passer resté')
            if e['objs']: bad.append('%d objets de cinématique oubliés' % e['objs'])
            if e['e']['scene'] > avant + 2: bad.append('scène : %d -> %d objets' % (avant, e['e']['scene']))
            if not e['e']['cam']: bad.append('caméra NaN')
            print('  cinématique %-12s %s' % (nom, 'OK' if not bad else 'PROBLÈME : ' + ' ; '.join(bad)))
            pb += ['cinématique %s : %s' % (nom, x) for x in bad]
        # ---------- combat : toutes les techniques ----------
        g.js('()=>{window.__auto=false;runScript(async()=>{await battle({wild:mkMon("pigeolet",30)})})}')
        for _ in range(150):
            g.p.clock.run_for(400)
            if g.js('()=>!!B&&!!B.pm&&!!B.fm&&!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null'): break
            g.js("()=>{const d=$('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
        g.js("()=>{const f=foeM();f.hp=f.mhp=99999;B.me.hp=B.me.mhp=99999}")
        base = g.js('()=>__etat()')
        print('  combat prêt, arène=%d objets' % base['arena'])
        ids = g.js('()=>Object.keys(MV)')
        lents = []
        for i, mid in enumerate(ids):
            g.js('''(mid)=>{__fxRun(mid,async()=>{const v=MV[mid];if(!v.p&&MOVEFX[mid])await MOVEFX[mid](B.pm,B.fm,1,'p');
              else await cineAttack('p',B.pm,B.fm,()=>vfxAttack(v.t,B.pm,B.fm,1,mid));await camHome(10)})}''', mid)
            t0 = g.js('()=>Date.now()')
            r = attendre_fx(g, mid, 20000)
            g.p.clock.run_for(600)
            dur = g.js('()=>Date.now()') - t0
            e = g.js('()=>({e:__etat(),errs:__errs.splice(0)})')
            bad = []
            if r.get('err'): bad.append(r['err'][:160])
            for x in e['errs']: bad.append('erreur ' + x[:160])
            et = e['e']
            if et['arena'] > base['arena'] + 1: bad.append('objets oubliés dans l’arène : %d' % (et['arena'] - base['arena']))
            if et['scene'] > base['scene'] + 1: bad.append('objets oubliés dans la scène : %d' % (et['scene'] - base['scene']))
            if not et['cam']: bad.append('caméra NaN')
            if et['pm'] and (not et['pm']['v'] or et['pm']['d'] > .05 or abs(et['pm']['s'] - base['pm']['s']) > .02): bad.append('attaquant pas revenu %s' % et['pm'])
            if et['fm'] and (not et['fm']['v'] or et['fm']['d'] > .05 or abs(et['fm']['s'] - base['fm']['s']) > .02): bad.append('cible pas revenue %s' % et['fm'])
            if (et['camHome'] or 0) > .05: bad.append('caméra pas revenue (%.2f)' % et['camHome'])
            if float(et['flash']) > .05: bad.append('flash resté')
            if et['ov']: bad.append('surimpression restée ' + ','.join(et['ov']))
            if dur > 6000: lents.append('%s %.1fs' % (mid, dur / 1000))
            if bad:
                print('  technique %-14s PROBLÈME : %s' % (mid, ' ; '.join(bad)))
                pb += ['technique %s : %s' % (mid, x) for x in bad]
                base = g.js('()=>__etat()')  # repartir de l'état courant pour ne pas compter deux fois
        print('  %d techniques jouées ; lentes (>6 s) : %s' % (len(ids), ', '.join(lents) or 'aucune'))
        # ---------- méga-attaques ----------
        megas = g.js('()=>typeof MEGAMV!=="undefined"?Object.values(MEGAMV):[]')
        for mid in megas:
            g.js('''(mid)=>{__fxRun('M'+mid,async()=>{await megaCine('p',B.pm,B.fm,mid);await camHome(10)})}''', mid)
            r = attendre_fx(g, 'M' + mid, 30000); g.p.clock.run_for(800)
            e = g.js('()=>({e:__etat(),errs:__errs.splice(0)})'); et = e['e']; bad = []
            if r.get('err'): bad.append(r['err'][:200])
            for x in e['errs']: bad.append('erreur ' + x[:160])
            if et['arena'] > base['arena'] + 1: bad.append('objets oubliés : %d' % (et['arena'] - base['arena']))
            if et['ov']: bad.append('surimpression restée ' + ','.join(et['ov']))
            if et['pm'] and (not et['pm']['v'] or et['pm']['d'] > .05): bad.append('attaquant pas revenu')
            if et['fm'] and (not et['fm']['v'] or et['fm']['d'] > .05): bad.append('cible pas revenue')
            if (et['camHome'] or 0) > .05: bad.append('caméra pas revenue')
            print('  méga %-14s %s' % (mid, 'OK' if not bad else 'PROBLÈME : ' + ' ; '.join(bad)))
            pb += ['méga %s : %s' % (mid, x) for x in bad]
            if bad: base = g.js('()=>__etat()')
        # ---------- poses ----------
        for nom, code in (('victoryPose', 'victoryPose(B.pm)'), ('statusFx', 'statusFx(B.fm,"brn")'), ('hitNum', 'hitNum(B.fm,"-12","#fff")')):
            g.js('()=>__fxRun(%s,async()=>{await %s})' % (json.dumps(nom), code))
            r = attendre_fx(g, nom); g.p.clock.run_for(1500)
            e = g.js('()=>({e:__etat(),errs:__errs.splice(0)})'); et = e['e']; bad = []
            if r.get('err'): bad.append(r['err'][:200])
            bad += ['erreur ' + x[:160] for x in e['errs']]
            if et['arena'] > base['arena'] + 1: bad.append('objets oubliés : %d' % (et['arena'] - base['arena']))
            if et['pm'] and et['pm']['d'] > .05: bad.append('attaquant décalé')
            print('  pose %-12s %s' % (nom, 'OK' if not bad else 'PROBLÈME : ' + ' ; '.join(bad)))
            pb += ['pose %s : %s' % (nom, x) for x in bad]
        print('  erreurs console :', g.console[:5])
        b.close()
    print('\nRÉSUMÉ : %d problème(s)' % len(pb))
    for x in pb: print(' -', x)
    open(os.path.join(os.environ.get('TEMP', '.'), 'audit_anim.json'), 'w', encoding='utf-8').write(json.dumps(pb, ensure_ascii=False, indent=1))

if __name__ == '__main__':
    main()
