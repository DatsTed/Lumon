"""Audit des mouvements de caméra (vrai Three.js, rendu coupé) : dans chaque lieu de la carte du monde, joue les
cinématiques génériques (arrivée, quête, fin de chapitre, joie, nouveau Lumon) et suit la caméra image par image :
caméra dans un mur / un bâtiment, joueur caché par le décor à la fin du plan, caméra NaN.
Usage : python tools/audit_camera.py [lieux séparés par des virgules]"""
import os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T, vrai3d
from playwright.sync_api import sync_playwright

PREP = r"""()=>{renderer.render=()=>{};window.__cam=null;
 const rc=new THREE.Raycaster();
 window.__camSample=()=>{if(!__cam||!player)return;const c=camera.position;if(!isFinite(c.x+c.y+c.z)){__cam.nan++;return}
  const m=cur,x=Math.round(c.x-m.ox),z=Math.round(c.z-m.oz),ins=x>=0&&z>=0&&x<m.W&&z<m.H&&!!m.solid[z*m.W+x];
  if(ins&&c.y<(isIndoor(m)?9:3.2))__cam.mur++;
  const P=player.g.position.clone().setY(1),d=P.clone().sub(c),L=d.length();rc.set(c,d.normalize());rc.far=L-.6;rc.camera=camera;let hh=[];try{hh=rc.intersectObjects(m.group.children.filter(o=>!o.isSprite),true)}catch(e){}
  const hits=hh.filter(h=>{let o=h.object;while(o){if(o===player.g||(follower&&o===follower.g))return false;o=o.parent}
    return h.object.visible&&h.object.material&&!h.object.material.transparent&&!(h.object.isSprite)&&!(h.object.isPoints)});
  __cam.n++;if(hits.length)__cam.cache++;if(__cam.n>__cam.N*0.6&&hits.length)__cam.cacheFin++;
  if(hits.length&&!__cam.qui)__cam.qui=(hits[0].object.name||hits[0].object.geometry&&hits[0].object.geometry.type)+'@'+[x,z]}}"""

CINES = [('arrivée', 'arrivalCine(3000)', 3000), ('quête', 'questCine("A","B")', 4200), ('chapitre', 'chapterCine(3000)', 3000),
         ('joie', 'joyCine(2500)', 2500), ('nouveau Lumon', 'monReveal("chicorin",3000)', 3000)]


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    pb = []
    with sync_playwright() as pw:
        b, g = vrai3d.lancer(pw, url)
        g.p.set_default_timeout(180000)
        g.js(PREP)
        g.js('()=>{Object.assign(F(),{chapterDone:1,nilsBattle:1,gate1:1,charl:1,badge1:1,luciole:1,rap1:1,profBadge:1,north:1,brux:1,ch3:1,anv:1,ch4done:1,r5:1,lie:1,samira:1,ranch:1,ch5done:1,sac:1});S.clock=12*60;refreshNPCs();kcardShow=()=>{};qcardShow=()=>{};tip=()=>{}}')
        lieux = sys.argv[1].split(',') if len(sys.argv) > 1 else g.js('()=>Object.keys(WMTP)')
        for k in lieux:
            g.js('(k)=>{const [id,x,z]=WMTP[k];runScript(async()=>{await goMap(MAPS[id],x,z,"up")})}', k)
            g.attendre(g.libre(), 30)
            g.p.clock.run_for(1200)
            g.attendre(g.libre() + '&&!CN.run&&!CINE', 30)
            for nom, code, ms in CINES:
                g.js('(N)=>{__cam={n:0,N:N/100,mur:0,cache:0,cacheFin:0,nan:0,qui:null};window.__fin=false;runScript(async()=>{await %s;__fin=true})}' % code, ms)
                for _ in range(int(ms / 100) + 60):
                    g.p.clock.run_for(100); g.js('()=>__camSample()')
                    g.js("()=>{const d=$('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
                    if g.js('()=>__fin'): break
                r = g.js('()=>__cam'); g.js('()=>{__cam=null}')
                g.attendre(g.libre() + '&&!CN.run&&!CINE', 20)
                bad = []
                if r['nan']: bad.append('caméra NaN')
                if r['mur'] > 2: bad.append('caméra dans un mur %d/%d images' % (r['mur'], r['n']))
                if r['cacheFin'] > 3: bad.append('joueur caché en fin de plan %d images (%s)' % (r['cacheFin'], r['qui']))
                if bad:
                    print('  %-3s %-14s %s' % (k, nom, ' ; '.join(bad))); pb.append('%s %s : %s' % (k, nom, ' ; '.join(bad)))
            print('  lieu %s vu' % k, flush=True)
        print('erreurs :', (g.console + g.js('()=>__errs'))[:5])
        b.close()
    print('\nRÉSUMÉ : %d problème(s)' % len(pb))
    for x in pb: print(' -', x)


if __name__ == '__main__':
    main()
