"""Captures en VRAI rendu 3D (Three.js depuis le CDN, WebGL logiciel SwiftShader).
Usage : python tools/vrai3d.py <scenario> [dossier_sortie]
Scénarios : duo (combat 2 contre 2), interieur (maison la nuit), fusions (galerie de fusions), attaques (une capture par technique), liege (Liègenoir), ranch (Ranch du Pays de Herve), flipper (flipper du Smile and Eat), tour (toutes les villes et routes), ch67 (chapitres 6 et 7), couveuses, fin (chapitres 8 à 10)."""
import time, os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from playwright.sync_api import sync_playwright

class Vrai(T.Partie):
    def _route(self, r):
        u = r.request.url
        if u.startswith('http://127.0.0.1') or 'cdnjs.cloudflare.com' in u:
            return r.continue_()
        return r.abort()

def lancer(pw, url):
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
    g = Vrai(ctx, url, 'vrai3d')
    import time
    for _ in range(300):  # le CDN charge en temps réel
        if g.js('()=>typeof THREE!=="undefined"&&document.getElementById("bNew").style.display==="inline-block"'): break
        time.sleep(.2); g.p.clock.run_for(100)
    g.js('()=>{__seed(777);document.getElementById("bNew").click()}')
    g.attendre(g.libre() + '&&F().introDone', 300)
    g.js('()=>{F().starter=0;S.party.length||S.party.push(mkMon("laikador",20))}')
    return b, g

def snap(g, path, ms=0):
    if ms: g.p.clock.run_for(ms)
    g.p.screenshot(path=path); print('capture', path)

def duo(g, out):
    g.js('()=>{S.party.length=0;for(const sp of["chicorin","charbonnet","moulinet","gaufrelin"]){const m=mkMon(sp,20);S.party.push(m)}refreshFollower();window.__auto=false;runScript(async()=>{await testDuo()})}')
    for i in range(40):
        g.p.clock.run_for(400)
        g.js("()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
        if g.js('()=>!!document.querySelector("#bMenu button:not([disabled])")'): break
    snap(g, out + '/duo_1_menu.png')
    g.js('()=>{window.__auto=true}')
    for k in range(2, 6): snap(g, out + '/duo_%d.png' % k, 2500)

def interieur(g, out):
    for nom, carte, x, z in (('centre', 'CENTREB', 4, 4), ('labo', 'LAB', 4, 4), ('nightwhite', 'MAPS.nw_brux', 5, 5), ('route_nuit', 'ROUTE4', 11, 14)):
        g.js('()=>{S.clock=23*60;runScript(async()=>{await goMap(%s,%d,%d,"up")})}' % (carte, x, z))
        g.p.clock.run_for(1500); g.js('()=>updateEnv()'); snap(g, out + '/int_%s.png' % nom, 800)

GAL = r"""(seed)=>{const plans=GOPT.plan,grp=new THREE.Group();ARENA.group.add(grp);if(B.pm)B.pm.g.visible=false;if(B.fm)B.fm.g.visible=false;document.getElementById('bhud').style.display='none';document.getElementById('bMenu').style.display='none';
  const ks=Object.keys(GENES);for(let row=0;row<3;row++)for(let col=0;col<4;col++){const i=row*4+col,A=GENES[ks[(i*5+seed)%ks.length]],Bg=GENES[ks[(i*7+3+seed)%ks.length]];
   const G=Object.assign({},A);for(const k of['top','side','back','eyes','body'])G[k]=(i+k.length+seed)%2?A[k]:Bg[k];G.ears=GOPT.ears[(i+seed)%6];G.pattern=GOPT.pattern[(i+seed)%5];G.plan=plans[i%6];G.c1=hexMix(A.c1,Bg.c1,.5);G.size=1;
   const r={g:new THREE.Group(),inner:new THREE.Group()};r.g.add(r.inner);const ex=genModel(r.inner,sanitizeSpecies({G}).G);if(ex.fx){r.fx=ex.fx;ANIMS.add(r)}
   r.g.position.set(297.6+col*1.6,.12,-1+row*1.9);r.g.scale.setScalar(1.25);r.g.rotation.y=.45;grp.add(r.g)}
  B.camP=new V(300,3.6,7.4);B.camLk=new V(300,.6,.6);camera.clearViewOffset();camera.position.copy(B.camP);camL.copy(B.camLk);camera.lookAt(camL)}"""

def fusions(g, out):
    """Galerie : 12 fusions (2 par silhouette), dans l'arène de combat, en plein jour."""
    g.js('()=>{S.clock=12*60;updateEnv();window.__auto=false;runScript(async()=>{await battle({wild:mkMon("pigeolet",3)})})}')
    for i in range(60):
        g.p.clock.run_for(400)
        g.js("()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
        if g.js('()=>!!document.querySelector("#bMenu button:not([disabled])")'): break
    g.p.set_viewport_size({'width': 1000, 'height': 700}); g.p.clock.run_for(500)
    for seed in (0, 5):
        g.p.evaluate('(s)=>{(%s)(s)}' % GAL, seed); snap(g, out + '/fusions_%d.png' % seed, 900)
        g.js('()=>{ARENA.group.remove(ARENA.group.children.slice(-1)[0])}')

def attaques(g, out):
    """Une capture par technique (au milieu de l'animation), assemblées en planche."""
    g.js('()=>{S.clock=12*60;updateEnv();window.__auto=false;runScript(async()=>{await battle({wild:mkMon("chicorin",3)})})}')
    for i in range(60):
        g.p.clock.run_for(400)
        g.js("()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
        if g.js('()=>!!document.querySelector("#bMenu button:not([disabled])")'): break
    g.js("()=>{document.getElementById('bhud').style.display='none';document.getElementById('bMenu').style.display='none';document.querySelectorAll('.tip,#tip').forEach(e=>e.remove())}")
    ids = g.js('()=>Object.keys(MV)')
    a, b = map(int, os.environ.get('FX_RANGE', '0,99').split(','))
    manque = [i for i in ids if not g.js('(i)=>!!MOVEFX[i]'.replace('(i)', '()').replace('MOVEFX[i]', 'MOVEFX["%s"]' % i))]
    print('techniques sans effet propre :', manque)
    from PIL import Image
    tiles = []
    for i in ids[a:b]:
        if os.path.exists(out + '/fx_%s.png' % i): continue
        # plusieurs images pendant l'animation : on garde celle qui diffère le plus de l'image de départ
        from PIL import ImageChops
        base = out + '/fx__base.png'; g.p.screenshot(path=base); im0 = Image.open(base).convert('RGB')
        g.p.evaluate('(i)=>{window.__fx=MOVEFX[i](B.pm,B.fm,1)}', i)
        best, bestv = None, -1
        for k in range(7):
            g.p.clock.run_for(160); tmp = out + '/fx__%d.png' % k; g.p.screenshot(path=tmp)
            v = sum(1 for px in ImageChops.difference(im0, Image.open(tmp).convert('RGB')).crop((0, 0, 400, 500)).resize((100, 125)).getdata() if max(px) > 40)
            if v > bestv: best, bestv = tmp, v
        p = out + '/fx_%s.png' % i; os.replace(best, p)
        g.p.clock.run_for(2500); continue
        im = Image.open(p).convert('RGB'); w, h = im.size
        im = im.crop((0, int(h*.2), w, int(h*.75))).resize((200, int(h*.55/2)))
        from PIL import ImageDraw
        ImageDraw.Draw(im).text((6, 4), g.p.evaluate('(i)=>MV[i].n', i).encode('latin-1', 'replace').decode('latin-1'), fill=(255, 255, 0))
        tiles.append(im)

def planche(g, out):
    from PIL import Image, ImageDraw
    tiles = []
    for i in g.js('()=>Object.keys(MV)'):
        im = Image.open(out + '/fx_%s.png' % i).convert('RGB'); w, h = im.size
        im = im.crop((0, int(h*.2), w, int(h*.75))).resize((200, int(h*.55/2)))
        ImageDraw.Draw(im).text((6, 4), g.p.evaluate('(i)=>MV[i].n', i).encode('latin-1', 'replace').decode('latin-1'), fill=(255, 255, 0))
        tiles.append(im)
    cols = 7; W, H = tiles[0].size; rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * W, rows * H))
    for k, t in enumerate(tiles): sheet.paste(t, ((k % cols) * W, (k // cols) * H))
    sheet.save(out + '/fx_planche.png'); print('planche', out + '/fx_planche.png')

def liege(g, out):
    """Liègenoir (smog), Route 5, Cokerie, club, Bueren."""
    g.js('()=>{Object.assign(F(),{brux:1,ch3:1,ch4done:1,r5:1,poudre:1,lie:1,samira:1,badge3:1});S.clock=12*60;refreshNPCs()}')
    for nom, carte, x, z, d in (('route5', 'ROUTE5', 20, 6, 'right'), ('place', 'LIE', 16, 19, 'up'), ('vitrines', 'LIE', 23, 19, 'right'), ('cokerie_ext', 'LIE', 4, 10, 'up'),
                                ('cokerie', 'COKERIE', 6, 6, 'up'), ('club', 'CLUB', 6, 8, 'up'), ('bueren', 'BUEREN', 5, 6, 'up'), ('arene', 'GYML', 5, 8, 'up')):
        g.js('()=>{runScript(async()=>{await goMap(%s,%d,%d,"%s")})}' % (carte, x, z, d)); g.p.clock.run_for(1500); g.js('()=>updateEnv()'); snap(g, out + '/lie_%s.png' % nom, 600)
    g.js('()=>{F().ch5done=1;runScript(async()=>{await goMap(LIE,16,19,"up")})}'); g.p.clock.run_for(1500); g.js('()=>updateEnv()'); snap(g, out + '/lie_place_apres.png', 600)

def ranch(g, out):
    """Ranch du Pays de Herve (enclos peuplés, Luciole), ferme, coloc d'Alex."""
    g.js('()=>{Object.assign(F(),{brux:1,ch3:1,ch4done:1,r5:1,ranch:1,lie:1,alex:1});S.clock=11*60;const R=ranchS();R.pens[0].mons=[mkMon("ratoir",20),mkMon("tchantchou",20)];R.pens[1].mons=[mkMon("moulinet",20),mkMon("chicorin",20)];R.couv=[mkEgg("pigeolet"),mkEgg("cokelin")];refreshNPCs()}')
    for nom, carte, x, z, d in (('entree', 'RANCH', 14, 3, 'down'), ('enclos', 'RANCH', 14, 11, 'down'), ('grange', 'RANCH', 21, 8, 'up'), ('mare', 'RANCH', 12, 20, 'up'),
                                ('ferme', 'FERME', 5, 6, 'up'), ('coloc', 'COLOC', 4, 4, 'up'), ('route5_sud', 'ROUTE5', 24, 12, 'down')):
        g.js('()=>{runScript(async()=>{await goMap(%s,%d,%d,"%s")})}' % (carte, x, z, d)); g.p.clock.run_for(1800); g.js('()=>updateEnv()'); snap(g, out + '/ranch_%s.png' % nom, 900)
    g.js('()=>{S.clock=22*60;runScript(async()=>{await goMap(RANCH,14,11,"down")})}'); g.p.clock.run_for(1500); g.js('()=>updateEnv()'); snap(g, out + '/ranch_nuit.png', 800)

def v51(g, out):
    """v5.1 : la Carte Ruber VIP (menu), Alex qui arrive, l'autoroute d'Ardenval, puis la vraie course High & Rouillé dans l'iframe."""
    g.js('()=>{S.bag.ruber=1;S.badges=["b1","b2"];Object.assign(F(),{brux:1,charl:1});S.clock=15*60;gotoMap(TOWN,18,20,"down");camMode="follow"}')
    for _ in range(30):
        g.p.clock.run_for(300)
        g.js("()=>{const d=document.getElementById('dlg');if(d&&d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
    g.js('()=>{document.querySelectorAll(".ov").forEach(o=>{if(o.id!=="hwOv")hide(o.id)});hwMenu()}'); snap(g, out + '/v51_carte.png', 600)
    g.js('()=>{document.getElementById("hwAuto").click()}'); snap(g, out + '/v51_villes.png', 400)
    g.js('()=>{hide("hwOv");window.__fin=0;runScript(async()=>{await hwVoyage("bx",true);window.__fin=1})}')
    for k, ms in enumerate([900, 1300, 1400, 1500, 1600, 2400, 2600, 2000]): snap(g, out + '/v51_voyage_%d.png' % k, ms)
    fr = None
    for _ in range(300):
        g.p.clock.run_for(200)
        fr = next((f for f in g.p.frames if '/course/' in f.url), None)
        if fr and fr.evaluate('()=>typeof RC!=="undefined"&&!!RC&&RC.kind==="spa"'): break
    print('course lancée :', bool(fr))
    import time
    if fr:
        fr.evaluate('()=>{document.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowUp",code:"ArrowUp",bubbles:true}))}')
        for k in range(3):
            time.sleep(4); g.p.clock.run_for(100); snap(g, out + '/v51_course_%d.png' % k)
        print(fr.evaluate('()=>({clock:RC.clock,pos:RC.pos,v:RC.P.v,s:RC.P.s,len:RC.len})'))
        fr.evaluate('()=>{finalize(false)}')
    for k, ms in enumerate([1200, 1500, 1800]): snap(g, out + '/v51_arrivee_%d.png' % k, ms)
    print('fin :', g.js('()=>[window.__fin,cur.id,F().hwC,S.money]'))

def v53(g, out):
    """v5.3 : retours de la partie test : le chat s'écarte, AUTO en pause sous 25 % de PV, chance de capture, icône VS de revanche."""
    g.js('()=>{const c=TOWN.npcs.find(n=>n.wander&&n.home&&n.home[0]===7&&n.home[1]===21);c.x=7;c.z=22;c.snap();c.wt=5;window.__cat=c;gotoMap(TOWN,6,22,"right");camMode="follow"}')
    g.p.clock.run_for(300); snap(g, out + '/v53_chat_avant.png')
    snap(g, out + '/v53_chat_apres.png', 3500)
    g.js('()=>{S.party.length=0;S.party.push(mkMon("laikador",12));refreshFollower();S.dex.caught.ratoir=1;const m=S.party[0];m.hp=Math.floor(m.mhp*.2);OPT.bauto=1;window.__auto=false;runScript(async()=>{await battle({wild:mkMon("ratoir",4)})})}')
    for i in range(60):
        g.p.clock.run_for(400)
        g.js("()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
        if g.js('()=>!!B&&B.noAuto===2&&!!document.getElementById("a1")'): break
    g.p.clock.run_for(600); snap(g, out + '/v53_auto_pause.png')
    g.js('()=>{healAll();OPT.bauto=1;B.noAuto=0;window.__auto=true}')
    g.attendre('!B&&' + g.libre(), 200)
    g.js('()=>{OPT.bauto=0;F().lola=1;F().nilsBattle=1;gotoMap(ROUTE,14,41,"up");const tr=ROUTE.trainers.find(t=>t.flag==="lola");tr.rematchReady=true;camMode="follow"}')
    g.p.clock.run_for(1500); snap(g, out + '/v53_revanche.png')

def v49(g, out):
    """v4.9 : le Perron Noir (club pour adultes) : vue d'ensemble, bar, podiums, salon VIP, soirée d'ouverture."""
    g.js('()=>{Object.assign(F(),{ch5done:1,pnQ:4,pnVu:1,pnHook:1});S.age18=true;S.clock=23*60;gotoMap(PERRON,11,15,"up");camMode="follow"}')
    g.p.clock.run_for(2500); snap(g, out + '/v49_entree.png', 600)
    for nom, (x, z, d) in [('bar', (6, 7, 'left')), ('podiums', (16, 8, 'right')), ('vip', (6, 11, 'down')), ('scene', (11, 7, 'up'))]:
        g.js('(p)=>{gotoMap(PERRON,p[0],p[1],p[2]);camMode="follow"}', [x, z, d]); g.p.clock.run_for(1800); snap(g, out + '/v49_%s.png' % nom, 400)
    g.js('()=>{window.__danseBot=true;window.__auto=true;window.__choix=[0];runScript(pnJade)}')
    for k in range(3): g.p.clock.run_for(3500); snap(g, out + '/v49_show_%d.png' % k)

def flip50(g, out):
    """v5.0 : les 9 plateaux du flipper aux couleurs d'Ardenval (décors, flèches CAPTURE / ÉVOLUTION, anneau du Lumidex, bandeau)."""
    g.js('()=>{Object.assign(F(),{brux:1,ch3:1,jalal:1});S.clock=13*60;S.bag.lumisphere=9;runScript(async()=>{await goMap(SMILE,8,3,"up");await flipBorne()})}')
    fr = None
    for _ in range(400):
        g.p.clock.run_for(150)
        g.js("()=>{const d=document.getElementById('dlg');if(d&&d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
        fr = next((f for f in g.p.frames if '/flipper/' in f.url), None)
        if fr and fr.evaluate('()=>typeof PINBALL!=="undefined"&&typeof THREE!=="undefined"&&!!document.querySelector("#arcov [data-a=arcstart]")'): break
    fr.evaluate('()=>{PINBALL.setLevel(18);document.querySelector("#arcov [data-a=arcstart]").click()}')
    g.p.clock.run_for(2500)
    for i in range(9):
        fr.evaluate('(i)=>{const P=window.__pin;P.part.on=false;P.loadTable(i);P.balls.forEach(b=>{b.st="dead"})}', i)
        snap(g, out + '/flip50_%d.png' % i, 1400)
    print('erreurs iframe :', fr.evaluate('()=>(window.__errs||[]).slice(0,3)'))

def flipper(g, out):
    """Flipper du Smile and Eat : la borne dans le snack, puis le flipper (iframe) : accueil, partie, Lumon, œuf, tour, Légendaire."""
    g.js('()=>{Object.assign(F(),{brux:1,ch3:1,jalal:1});S.clock=13*60;S.bag.lumisphere=9;S.party.length=0;S.party.push(mkMon("charbonnet",24));refreshFollower();runScript(async()=>{await goMap(SMILE,8,3,"up")})}')
    g.p.clock.run_for(1800); g.js('()=>updateEnv()'); snap(g, out + '/flip_borne.png', 900)
    g.js('()=>{runScript(async()=>{await flipBorne()})}')
    fr = None
    for _ in range(400):
        g.p.clock.run_for(150)
        g.js("()=>{const d=document.getElementById('dlg');if(d&&d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
        fr = next((f for f in g.p.frames if '/flipper/' in f.url), None)
        if fr and fr.evaluate('()=>typeof PINBALL!=="undefined"&&typeof THREE!=="undefined"&&!!document.querySelector("#arcov [data-a=arcstart]")'): break
    snap(g, out + '/flip_accueil.png', 600)
    fr.evaluate('()=>{PINBALL.setLevel(18);document.querySelector("#arcov [data-a=arcstart]").click()}')
    snap(g, out + '/flip_partie.png', 2500)
    fr.evaluate('()=>{const P=window.__pin;let k=0;do{P.startChasse();k++}while(P.part.lum.egg&&k<60)}')
    snap(g, out + '/flip_lumon.png', 1500)
    fr.evaluate('()=>{const P=window.__pin;let k=0;do{P.startChasse();k++}while(!P.part.lum.egg&&k<80)}')
    snap(g, out + '/flip_oeuf.png', 1500)
    fr.evaluate('()=>{const P=window.__pin;P.part.on=false;P.loadTable(8)}')
    snap(g, out + '/flip_tour.png', 1500)
    fr.evaluate('()=>{const P=window.__pin;P.towerEnter();P.towerEnter();P.towerEnter()}')
    snap(g, out + '/flip_legendaire.png', 1800)
    fr.evaluate('()=>{const P=window.__pin,b=P.balls[0];b.st="play";b.x=180;b.y=330;b.vx=60;b.vy=-40}')
    snap(g, out + '/flip_bille.png', 120)
    print('erreurs du flipper :', fr.evaluate('()=>window.__ferr||[]'))

def tour(g, out):
    """Tour de toutes les cartes de la carte du monde (WMTP) en vrai 3D, de jour : une capture par lieu, erreurs relevées."""
    g.js('()=>{Object.assign(F(),{chapterDone:1,nilsBattle:1,gate1:1,charl:1,badge1:1,luciole:1,rap1:1,profBadge:1,north:1,brux:1,ch3:1,anv:1,ch4done:1,r5:1,lie:1,samira:1,ranch:1,ch5done:1});S.clock=12*60;refreshNPCs()}')
    for k in g.js('()=>Object.keys(WMTP)'):
        g.js('(k)=>{const [id,x,z]=WMTP[k];runScript(async()=>{await goMap(MAPS[id],x,z,"up")})}', k); g.p.clock.run_for(1600); g.js('()=>updateEnv()')
        snap(g, out + '/tour_%s.png' % k, 700)
    print('cartes vues :', g.js('()=>Object.keys(WMTP).length'))


def ch67(g, out):
    """Chapitres 6 et 7 : Route 6, Namuroc, Citadelle, souterrains, Route 7, Bastognac, arènes, Fondation."""
    g.js('()=>{Object.assign(F(),{chapterDone:1,brux:1,ch3:1,ch4done:1,r5:1,lie:1,ch5done:1,r6:1,givrale:1,namu:1,badge4:1,cita:1,herseOK:1,r7:1,piege:1,bast:1,badge5:1});S.clock=12*60;refreshNPCs()}')
    for nom, carte, x, z, d in (('route6', 'ROUTE6', 7, 18, 'up'), ('viaduc', 'ROUTE6', 7, 16, 'up'), ('namu_place', 'NAMU', 16, 15, 'up'), ('namu_halle', 'NAMU', 26, 10, 'up'),
                                ('namu_station', 'NAMU', 8, 20, 'up'), ('namu_meuse', 'NAMU', 22, 22, 'down'), ('citadelle', 'CITA', 8, 9, 'up'), ('souterrains', 'SOUT', 6, 12, 'up'),
                                ('gym_n', 'GYMN', 5, 9, 'up'), ('route7', 'ROUTE7', 10, 10, 'down'), ('bast_place', 'BAST', 15, 17, 'up'), ('bast_nord', 'BAST', 15, 6, 'down'),
                                ('bast_fond', 'BAST', 24, 6, 'right'), ('gym_ba', 'GYMBA', 5, 9, 'up'), ('fondation', 'FOND', 7, 12, 'up'), ('fond_labo', 'FOND', 7, 7, 'up')):
        g.js('()=>{runScript(async()=>{await goMap(%s,%d,%d,"%s")})}' % (carte, x, z, d)); g.p.clock.run_for(1600); g.js('()=>updateEnv()'); snap(g, out + '/c67_%s.png' % nom, 700)
    g.js('()=>{S.clock=22*60;runScript(async()=>{await goMap(BAST,15,17,"up")})}'); g.p.clock.run_for(1600); g.js('()=>updateEnv()'); snap(g, out + '/c67_bast_nuit.png', 700)


def couveuses(g, out):
    """Couveuses reliées : Maison des Lumons (Charleroc, Bastognac), labo de la Prof, ferme du Ranch, avec 3 œufs dedans."""
    g.js('()=>{Object.assign(F(),{charl:1,ranch:1,bast:1});ranchS().couv=[mkEgg("ratoir"),mkEgg("pigeolet"),mkEgg("cokelin")];ranchRefresh();S.clock=12*60}')
    for nom, carte, x, z, d in (('charleroc', 'CENTRE', 6, 4, 'right'), ('bastognac', 'CENTREBA', 6, 4, 'right'), ('labo', 'LAB', 4, 5, 'up'), ('ferme', 'FERME', 7, 5, 'right')):
        g.js('()=>{runScript(async()=>{await goMap(%s,%d,%d,"%s")})}' % (carte, x, z, d)); g.p.clock.run_for(1600); g.js('()=>updateEnv()'); snap(g, out + '/couv_%s.png' % nom, 700)


def fin(g, out):
    """Chapitres 8 à 10 : Route 8, Gandoux, Gala, Route 9, Côte du Nord, cargo, Ligue, générique."""
    g.js('()=>{Object.assign(F(),{chapterDone:1,brux:1,ch3:1,ch4done:1,ch5done:1,ch6done:1,ch7done:1,r8:1,gand:1,badge6:1,galaVu:1,r9:1,cote:1,badge7:1,capCote:1,ligue:1,conseil:4});S.clock=12*60;refreshNPCs()}')
    for nom, carte, x, z, d in (('route8', 'ROUTE8', 20, 9, 'left'), ('gand_chateau', 'GAND', 7, 10, 'up'), ('gand_canal', 'GAND', 17, 13, 'left'), ('gand_cathedrale', 'GAND', 21, 9, 'up'),
                                ('gand_sud', 'GAND', 10, 24, 'up'), ('gym_g', 'GYMG', 5, 9, 'up'), ('gala', 'GALA', 6, 8, 'up'), ('route9', 'ROUTE9', 20, 6, 'left'),
                                ('cote_digue', 'COTE', 16, 12, 'up'), ('cote_estacade', 'COTE', 26, 9, 'up'), ('gym_c', 'GYMC', 5, 9, 'up'), ('navire', 'NAVIRE', 6, 12, 'up'),
                                ('ligue', 'LIGUE', 5, 24, 'up'), ('champion', 'LIGUE', 5, 5, 'up'), ('brux_ouest', 'BRUX', 3, 13, 'left')):
        g.js('()=>{runScript(async()=>{await goMap(%s,%d,%d,"%s")})}' % (carte, x, z, d)); g.p.clock.run_for(1600); g.js('()=>updateEnv()'); snap(g, out + '/fin_%s.png' % nom, 700)
    g.js('()=>{credits()}'); g.p.clock.run_for(3000); snap(g, out + '/fin_generique.png', 500)


def v21(g, out):
    """v2.1 : Night White (lampes, sol, tapis), autres intérieurs, combat auto, sac par poches, menu en tuiles, options, Labo ADN."""
    for nom, carte, x, z in (('nw_brux', 'MAPS.nw_brux', 5, 6), ('nw_town', 'MAPS.nw_town', 5, 6), ('nw_rayons', 'MAPS.nw_brux', 5, 3), ('centre', 'CENTREB', 4, 4), ('boutique', 'MAPS.shop', 4, 5), ('chambre', 'MAPS.chambre', 4, 5)):
        g.js('()=>{S.clock=22*60;const m=%s;if(m)runScript(async()=>{await goMap(m,%d,%d,"up")})}' % (carte, x, z))
        g.p.clock.run_for(1500); g.js('()=>updateEnv()'); snap(g, out + '/v21_%s.png' % nom, 800)
    g.js('()=>{runScript(async()=>{await goMap(TOWN,10,12,"up")})}'); g.p.clock.run_for(1500)
    g.js('()=>{window.__auto=false;runScript(openMenu)}'); g.p.clock.run_for(900); snap(g, out + '/v21_menu.png', 300)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(500)
    g.js('()=>{runScript(optionsMenu)}'); g.p.clock.run_for(900); snap(g, out + '/v21_options.png', 300)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(500)
    g.js('()=>{for(const k of ["chicorin","charbonnet","witloof","terrillon"]){S.dex.seen[k]=1;S.dex.caught[k]=1}const m=fuse(mkMon("chicorin",20),mkMon("charbonnet",20));S.dex.seen[m.sp]=1;window.__fx=m.sp}')
    g.js('()=>{adnPanel("Arbre de Chicorin",adnTreeHTML("chicorin"))}'); g.p.clock.run_for(900); snap(g, out + '/v21_arbre.png', 300)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
    g.js('()=>{adnPanel("Simulateur de fusion",adnFusionHTML("witloof","terrillon"))}'); g.p.clock.run_for(900); snap(g, out + '/v21_simulateur.png', 300)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
    g.js('()=>{S.bag.lumisphere=3;S.bag.sirop=2;S.bag.biere=1;OPT.bauto=0;S.party[0].lv=30;calc(S.party[0]);S.party[0].hp=S.party[0].mhp;delete S.dex.caught.pigeolet;runScript(async()=>{await battle({wild:mkMon("pigeolet",4)})})}')
    for _ in range(40):
        g.p.clock.run_for(500)
        if g.js('()=>!!document.getElementById("a2")'): break
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    snap(g, out + '/v21_combat.png', 300)
    g.js('()=>document.getElementById("a2").click()'); g.p.clock.run_for(800); snap(g, out + '/v21_sac.png', 300)
    g.js('()=>{document.getElementById("pBack").click();OPT.bauto=1;OPT.bspd=2}'); g.p.clock.run_for(600)
    g.js('()=>{const b=document.getElementById("abAuto");b.click()}'); g.p.clock.run_for(300); snap(g, out + '/v21_auto.png', 200)



def v28deco(g, out):
    """v2.8 : tous les décors de combat (un par route, ville, intérieur)."""
    g.js('()=>{S.clock=12*60;window.__dw=dayWeather;dayWeather=()=>"clair";updateEnv();S.party[0].lv=30;calc(S.party[0]);S.party[0].hp=S.party[0].mhp;window.__auto=false;OPT.bauto=0;runScript(async()=>{await battle({wild:mkMon("pigeolet",4)})})}')
    for _ in range(40):
        g.p.clock.run_for(500)
        if g.js('()=>!!document.getElementById("a2")'): break
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    noms = g.js('()=>["campagne","chaussee","garage","canal","industrie","vallee","neige","polder","dunes","fagne","ferme","ixellette","charleroc","bruxellia","jourdanfritte","port","liegenoir","namuroc","bastognac","gandoux","salle","gala"]')
    for n in noms:
        g.js('(n)=>{decorApply(n);B.camP=new V(300,3.6,9.5);B.camLk=new V(300,1.6,-4);document.getElementById("bMenu").style.display="none"}', n); snap(g, out + '/v28d_%s.png' % n, 900)
    g.js('()=>{S.clock=23*60;dayWeather=()=>"drache";updateEnv();decorApply("campagne")}'); snap(g, out + '/v28d_nuit_pluie.png', 900)


def v28mega(g, out):
    """v2.8 : méga-évolution (cinématique image par image), K.O. final, victoire."""
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();S.party.length=0;const m=mkMon("cerbiscuit",40);S.party.push(m);S.bag.braceletEclat=1;window.__auto=false;OPT.bauto=0;const f=mkMon("pigeolet",30);f.spd=1;runScript(async()=>{await goMap(ROUTE,12,30,"up");await battle({wild:f})})}')
    for _ in range(40):
        g.p.clock.run_for(500)
        if g.js('()=>!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null'): break
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    g.js('()=>megaGain(100)'); snap(g, out + '/v28m_00_bouton.png', 300)
    g.js('()=>document.getElementById("megaBtn").click()')
    for i in range(1, 22):
        g.p.clock.run_for(350)
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block"&&window.__k++%3===2)d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}') if False else None
        snap(g, out + '/v28m_%02d.png' % i)
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    g.js('()=>document.getElementById("a4").click()')
    for _ in range(30):
        g.p.clock.run_for(400); g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
        if g.js('()=>!B&&!busy'): break
    g.js('()=>{window.__ko=0;const kf=koFinal;koFinal=async function(r){window.__ko=1;return kf(r)};const vp=victoryPose;victoryPose=async function(r){window.__ko=2;return vp(r)};S.party[0].lv=80;calc(S.party[0]);S.party[0].hp=S.party[0].mhp;OPT.bauto=1;OPT.bspd=1;runScript(async()=>{await battle({trainer:{name:"Rival Dolba",key:"nils",smart:.6,prize:300,mons:[mkMon("hautfourno",50)],win:"…",lose:"HA"}})})}')
    n = 0; vu_m = 0
    for _ in range(40):
        g.p.clock.run_for(250)
        if g.js('()=>!!B'): break
    for _ in range(400):
        g.p.clock.run_for(250)
        st = g.js('()=>[window.__ko,!!B,B&&B.fMega?1:0,document.getElementById("megaOv").style.display]')
        if st[3] == 'flex' and vu_m < 3: snap(g, out + '/v28m_dolba_%d.png' % vu_m); vu_m += 1
        if st[0] >= 1 and n < 8: snap(g, out + '/v28m_ko_%d.png' % n); n += 1
        if not st[1]: break
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')


def v30(g, out):
    """v3.0 : écran VS avant Ginette, « SUPER EFFICACE ! », tension à PV bas."""
    D = "()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();S.name="Ted";S.party.length=0;const m=mkMon("chicorin",14);S.party.push(m);window.__auto=false;OPT.bauto=0;runScript(async()=>{await goMap(GYM,5,9,"up");await battle({trainer:{name:"Ginette",key:"ginette",smart:.5,prize:100,mons:[mkMon("scorion",9)],win:"…",lose:"…"}})})}')
    import time
    for k, ms in enumerate([150, 300, 500, 900]):
        g.p.clock.run_for(ms); time.sleep(.4); snap(g, out + '/v30_vs_%d.png' % k)
    for _ in range(60):
        g.p.clock.run_for(400); g.js(D)
        if g.js('()=>!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null'): break
    g.js('()=>{hitNum(B.fm,"-24","#ffd84a")}')
    for k in range(3):
        g.p.clock.run_for(100); g.js('()=>document.getAnimations().forEach(a=>{if(a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest("#epHit"))a.currentTime=350})'); time.sleep(.25); snap(g, out + '/v30_hit_%d.png' % k)
    g.js('()=>{B.me.hp=Math.max(1,Math.round(B.me.mhp*.15));hud()}')
    snap(g, out + '/v30_low.png', 600)
    g.js('()=>{lienLaika(B.me)}')
    for k in range(3):
        g.p.clock.run_for(250); time.sleep(.25); snap(g, out + '/v30_lien_%d.png' % k)


GAL22 = r"""(sel)=>{if(B.pm)B.pm.g.visible=false;if(B.fm)B.fm.g.visible=false;document.getElementById('bhud').style.display='none';const grp=new THREE.Group();ARENA.group.add(grp);window.__grp=grp;
  sel.forEach((sp,i)=>{const r=monModel(sp);const row=Math.floor(i/4),col=i%4;r.g.position.set(297.4+col*1.75,.12,-1.6+row*1.75);r.g.rotation.y=.4;grp.add(r.g);
   const lb=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex(SP[sp].n,'#0e0e12','#ffffff',512,128,64),depthTest:false}));lb.scale.set(1.3,.32,1);lb.position.set(r.g.position.x,1.9,r.g.position.z);grp.add(lb)});
  B.camP=new V(300,4.4,8.2);B.camLk=new V(300,.6,.4);camera.clearViewOffset();camera.position.copy(B.camP);camL.copy(B.camLk);camera.lookAt(camL)}"""

def v22(g, out):
    """v2.2 : 40 nouveaux Lumons en 3D, Margaux sur la Route 1, balade auto, pochette Night White, Labo ADN v2."""
    ks = g.js('()=>Object.keys(BE_SP)')
    for part in range(3):
        sel = ks[part * 14:(part + 1) * 14]
        g.js('()=>{window.__auto=false;runScript(async()=>{await battle({wild:mkMon("pigeolet",3)})})}')
        for _ in range(30):
            g.p.clock.run_for(500)
            if g.js('()=>!!document.getElementById("a1")'): break
            g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
        g.js(GAL22, sel)
        snap(g, out + '/v22_lumons_%d.png' % (part + 1), 600)
        g.js('()=>{ARENA.group.remove(window.__grp);document.getElementById("bhud").style.display="";B.foes[0].hp=1;window.__auto=true}')
        for _ in range(80):
            g.p.clock.run_for(500)
            if g.js('()=>!B&&!busy'): break
        g.js('()=>{window.__auto=false}')
    g.js('()=>{F().badge1=0;S.clock=11*60;voyPlace();const c=VOY.margaux.c;runScript(async()=>{await goMap(ROUTE,c.x,c.z+2,"up")})}')
    g.p.clock.run_for(1800); g.js('()=>updateEnv()'); snap(g, out + '/v22_margaux.png', 600)
    g.js('()=>{let p=null;for(let z=ROUTE.H-2;z>0&&!p;z--)for(let x=1;x<ROUTE.W-1;x++)if(ROUTE.T[z][x]==="g"&&walkable(ROUTE,x,z)){p=[x,z];break}runScript(async()=>{await goMap(ROUTE,p[0],p[1],"up")})}')
    g.p.clock.run_for(1500); g.js('()=>{ROUTE.grassRate=0;awStart()}'); g.p.clock.run_for(2500); snap(g, out + '/v22_balade.png', 300)
    g.js('()=>{awStop()}')
    g.js('()=>{nwPack(18)}'); g.p.clock.run_for(4500); snap(g, out + '/v22_pochette.png', 300); g.js('()=>document.getElementById("packOk").click()')
    g.js('()=>{for(const k of ["chicorin","witloof","bintjou","patatras","frituron","charbonnet","pralinou","atomini"]){S.dex.seen[k]=1;S.dex.caught[k]=1}const m=fuse(mkMon("chicorin",20),mkMon("bintjou",20));S.dex.seen[m.sp]=1;const m2=fuse(mkMon("witloof",30),mkMon("atomini",30));S.dex.seen[m2.sp]=1;adnScreen()}')
    g.p.clock.run_for(1500); snap(g, out + '/v22_labo.png', 300)
    g.js('()=>document.querySelector("#labBody [data-pick=chicorin]").click()'); g.p.clock.run_for(1500); snap(g, out + '/v22_arbre.png', 300)
    g.js('()=>document.querySelector("[data-tab=adn]").click()'); g.p.clock.run_for(800); snap(g, out + '/v22_adn.png', 300)
    g.js('()=>document.querySelector("[data-tab=fus]").click()'); g.p.clock.run_for(1500); snap(g, out + '/v22_fusions.png', 300)


def equipe(g, out):
    """v2.3 : quête longue (repliée/dépliée), menu Équipe, fiche, sauvegardes, bouton balade en bas à droite et caché en combat."""
    g.js('()=>{window.__auto=false;S.party.length=0;for(const[sp,lv,h]of[["laikamobile",24,"speculoos"],["chicorin",22,null],["frituron",30,"sirop"],["pralinou",18,null],["atomax",33,null],["drachon",15,null]]){const m=mkMon(sp,lv);m.held=h;S.party.push(m)}S.party[3].hp=Math.round(S.party[3].mhp*.3);S.party[5].status="psn";S.party[2].hp=0;refreshFollower();F().badge1=1;NET.dayT=0}')
    g.js('()=>{S.clock=11*60;objText=()=>"Retrouve Luciole au sommet du terril de Charleroc avant la tombée de la nuit, puis parle à Dolba sur la Grand-Place";setObj()}')
    snap(g, out + '/eq_0_quete_ouverte.png', 1500)
    snap(g, out + '/eq_0_quete.png', 4000)
    g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(600)
    snap(g, out + '/eq_menu.png', 300)
    g.js('()=>document.querySelector("#pList .prow").click()'); g.p.clock.run_for(600)
    snap(g, out + '/eq_1_liste.png', 300)
    g.js('()=>{const r=[...document.querySelectorAll("#pList .prow")];r[0].click()}'); g.p.clock.run_for(800)
    snap(g, out + '/eq_2_fiche.png', 300)
    g.js('()=>{const p=document.getElementById("pList");p.scrollTop=9999}'); snap(g, out + '/eq_3_fiche_bas.png', 200)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(500)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(500)
    g.js('()=>{localStorage.setItem("lumons_slot2",localStorage.getItem("lumons_save")||"null");const s=JSON.parse(localStorage.getItem("lumons_slot2"));if(s){s.t=Date.now()-86400000;s.obj="Bats Marieke a Anversaille";localStorage.setItem("lumons_slot2",JSON.stringify(s))}saveScreen("jeu")}')
    g.p.clock.run_for(800); snap(g, out + '/eq_5_sauvegardes.png', 300)
    g.js('()=>document.getElementById("svX").click()'); g.p.clock.run_for(300)
    g.js('()=>{const p=document.getElementById("pBack");if(document.getElementById("pick").classList.contains("show"))p.click()}'); g.p.clock.run_for(800)
    g.js('()=>{let p=null;for(let z=ROUTE.H-2;z>0&&!p;z--)for(let x=1;x<ROUTE.W-1;x++)if(ROUTE.T[z][x]==="g"&&walkable(ROUTE,x,z)){p=[x,z];break}S.party.forEach(m=>{m.hp=m.mhp;m.status=null});runScript(async()=>{await goMap(ROUTE,p[0],p[1],"up")})}')
    g.p.clock.run_for(2500); snap(g, out + '/eq_6_balade_btn.png', 300)
    g.js('()=>{for(const e of ROUTE.wildAt(30))S.dex.caught[e[0]]=1;awStart()}'); g.p.clock.run_for(400)
    for _ in range(80):
        g.p.clock.run_for(500)
        if g.js('()=>!!B&&!!B.fm'): break
    g.p.clock.run_for(1500); snap(g, out + '/eq_7_combat.png', 200)
    print('awBtn en combat :', g.js('()=>document.getElementById("awBtn").style.display'))

def v24(g, out):
    """v2.4 : barre de quête + panneau de quêtes, fiche sur un écran, équipe, changement de Lumon avec efficacité,
    options en onglets, boutique par catégories, Lumidex en grille paginée."""
    g.js('()=>{window.__auto=false;S.party.length=0;for(const[sp,lv,h]of[["laikamobile",24,"speculoos"],["chicorin",22,null],["frituron",30,"sirop"],["pralinou",18,null],["atomax",33,null],["drachon",15,null]]){const m=mkMon(sp,lv);m.held=h;S.party.push(m)}S.party[3].hp=Math.round(S.party[3].mhp*.3);refreshFollower();F().badge1=1;F().r2scene=1;F().egg1=1;F().younesMet=1;S.clock=11*60}')
    g.js('()=>{objText=()=>"Défie l’arène de Charleroc (type Roche) : Dolba t’attend au fond de la salle, derrière les rochers";setObj()}')
    snap(g, out + '/v24_0_hud.png', 1500)
    g.js('()=>document.getElementById("obj").click()'); snap(g, out + '/v24_1_quetes.png', 900)
    g.js('()=>document.getElementById("qX").click()'); g.p.clock.run_for(500)
    g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(600)
    g.js('()=>document.querySelector("#pList .prow").click()'); snap(g, out + '/v24_2_equipe.png', 700)
    g.js('()=>{document.querySelectorAll("#pList .prow")[2].click()}'); snap(g, out + '/v24_3_fiche.png', 900)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
    g.js('()=>{const r=[...document.querySelectorAll("#pList .prow")];r[6].click()}'); snap(g, out + '/v24_4_options.png', 700)
    g.js('()=>{const t=document.querySelectorAll("#plTabs span");t[2]&&t[2].click()}'); snap(g, out + '/v24_4b_options_combat.png', 300)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
    g.js('()=>{for(const sp of DEX.slice(0,60))S.dex.seen[sp]=1;for(const sp of DEX.slice(0,30))S.dex.caught[sp]=1;const r=[...document.querySelectorAll("#pList .prow")];r[2].click()}'); snap(g, out + '/v24_5_lumidex.png', 1200)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(400)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(600)
    g.js('()=>{S.money=5000;window.__auto=false;runScript(shopMenu)}'); g.p.clock.run_for(300)
    for _ in range(10):
        g.js("()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"); g.p.clock.run_for(400)
        if g.js('()=>document.getElementById("pick").classList.contains("show")'): break
    snap(g, out + '/v24_6_boutique.png', 500)
    g.js('()=>{const t=document.querySelectorAll("#plTabs span");t[1]&&t[1].click()}'); snap(g, out + '/v24_6b_boutique_soins.png', 300)
    g.js('()=>document.getElementById("pBack").click()'); g.p.clock.run_for(300)
    for _ in range(10):
        g.js("()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"); g.p.clock.run_for(400)
        if g.js('()=>!busy'): break
    g.js('()=>{runScript(async()=>{await battle({wild:mkMon("terrilou",6)})})}')
    for _ in range(30):
        g.p.clock.run_for(500)
        if g.js('()=>!!document.getElementById("a3")&&document.getElementById("bMenu")&&document.getElementById("bMenu").offsetParent!==null'): break
        g.js("()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}")
    g.js('()=>document.getElementById("a3").click()'); snap(g, out + '/v24_7_changer.png', 800)
    print('awBtn en combat :', g.js('()=>{const b=document.getElementById("awBtn");return b?b.style.display:"-"}'))


def surf(g, out):
    """Surf en mer du Nord seul (taille du Lumon sous le joueur)."""
    g.js('()=>{window.__auto=false;const m=mkMon("crevettor",45);calc(m);m.hp=m.mhp;S.party.unshift(m);refreshFollower()}')
    g.js('()=>{runScript(async()=>{await goMap(MER,17,18,"up")})}')
    for _ in range(30):
        g.p.clock.run_for(400)
        if g.js('()=>cur===MER&&!busy'): break
    snap(g, out + '/surf.png', 900)


def v25(g, out):
    """v2.5 : Lumisphère (bouton blanc), Grotte de Han, Antre du Lumeçon, Hautes Fagnes, mer du Nord en surf,
    borne de flipper, animation d'échange, devlog, chat IA, équipe sur un écran."""
    DLG = "()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"
    def aller(js, cond, n=40):
        g.js('()=>{runScript(async()=>{' + js + '})}')
        for _ in range(n):
            g.p.clock.run_for(400); g.js(DLG)
            if g.js('()=>' + cond + '&&!busy'): break
    g.js('()=>{window.__auto=false;S.party.length=0;for(const[sp,lv,h]of[["laikamobile",50,"speculoos"],["crevettor",45,"sirop"],["frituron",45,null],["atomax",45,"chips"],["chicorin",44,null],["iguanodor",30,null]]){const m=mkMon(sp,lv);m.held=h;calc(m);m.hp=m.mhp;S.party.push(m)}refreshFollower();S.bag.lanterne=1;Object.assign(F(),{brazOK:1,botOK:1,wapperOK:1,grotte:1,antre:1,fagnes:1,mer:1});advRefresh()}')
    aller('await goMap(ROUTE7,17,3,"up")', 'cur===ROUTE7'); snap(g, out + '/v25_0_route7_grotte.png', 800)
    g.js('()=>{const b=lumiBall(.45,"lumisphere");b.position.set(player.g.position.x,1.1,player.g.position.z+1.2);cur.group.add(b);const c=lumiBall(.45,"superlumi");c.position.set(player.g.position.x-1.1,1.1,player.g.position.z+1.2);cur.group.add(c);const d=lumiBall(.45,"masterlumi");d.position.set(player.g.position.x+1.1,1.1,player.g.position.z+1.2);cur.group.add(d)}')
    snap(g, out + '/v25_1_lumispheres.png', 500)
    aller('await goMap(GROTTE,6,17,"up")', 'cur===GROTTE'); snap(g, out + '/v25_2_grotte_camp.png', 900)
    aller('await goMap(GROTTE,24,12,"up")', 'cur===GROTTE'); snap(g, out + '/v25_3_grotte_dome.png', 900)
    aller('await goMap(ANTRE,6,7,"up")', 'cur===ANTRE'); snap(g, out + '/v25_4_antre_lumecon.png', 900)
    aller('await goMap(FAGNES,27,6,"up")', 'cur===FAGNES'); snap(g, out + '/v25_5_fagnes_botrange.png', 900)
    aller('await goMap(FAGNES,12,14,"up")', 'cur===FAGNES'); snap(g, out + '/v25_6_fagnes_croix.png', 900)
    aller('await goMap(MER,17,19,"up")', 'cur===MER'); snap(g, out + '/v25_7_mer_surf.png', 900)
    g.js('()=>{player.x=28;player.z=8;player.px=28;player.pz=8;player.g.position.set(MER.ox+28,0,MER.oz+8);MER.hook(28,8)}'); snap(g, out + '/v25_8_mer_epave.png', 900)
    aller('await goMap(CENTREL,6,5,"right")', 'cur===CENTREL'); snap(g, out + '/v25_9_flipper_centre.png', 900)
    g.js('()=>{runScript(()=>tradeAnimSafe(S.party[1],mkMon("drachon",30),"Margaux"))}'); snap(g, out + '/v25_10_echange_a.png', 700)
    snap(g, out + '/v25_11_echange_b.png', 1500)
    for _ in range(20):
        g.p.clock.run_for(400)
        if g.js('()=>!busy'): break
    g.js('()=>{localStorage.removeItem("lumons_devlog");runScript(devlogScreen)}'); snap(g, out + '/v25_12_devlog.png', 600)
    g.js('()=>document.getElementById("dlX").click()'); g.p.clock.run_for(500)
    g.js('()=>{const R=netR().v.elsa;R.met=1;runScript(()=>voyTalk("elsa"))}')
    for _ in range(20):
        g.p.clock.run_for(400); g.js(DLG)
        if g.js('()=>{const c=document.getElementById("iachat");return !!(c&&c.classList.contains("show"))}'): break
    g.js('()=>{document.getElementById("iaIn").value="Salut Elsa ! Tu as photographié quoi aujourd’hui ?";document.getElementById("iaForm").requestSubmit()}')
    snap(g, out + '/v25_13_chat.png', 1500)
    g.js('()=>document.getElementById("iaX").click()'); g.p.clock.run_for(600)
    for _ in range(10):
        g.p.clock.run_for(400); g.js(DLG)
        if g.js('()=>!busy'): break
    g.js('()=>{runScript(openMenu)}'); g.p.clock.run_for(600)
    g.js('()=>document.querySelector("#pList .prow").click()'); snap(g, out + '/v25_14_equipe.png', 900)


def v26(g, out):
    """v2.6 : portes 3D (fermée / qui s'ouvre), enseigne de l'arène de Charleroc, entrée de grotte, présentoir à médailles,
    Cherche-objet (sonar, tas de terre), décors de combat (scène du concert de Snow + 14 ambiances)."""
    DLG = "()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"
    def aller(js, cond, n=40):
        g.js('()=>{runScript(async()=>{' + js + '})}')
        for _ in range(n):
            g.p.clock.run_for(400); g.js(DLG)
            if g.js('()=>' + cond + '&&!busy'): break
    g.js('()=>{window.__auto=false;S.clock=11*60;updateEnv();S.party.length=0;for(const[sp,lv]of[["laikamobile",50],["crevettor",45],["frituron",45]]){const m=mkMon(sp,lv);calc(m);m.hp=m.mhp;S.party.push(m)}refreshFollower();Object.assign(F(),{badge1:1,badge2:1,badge3:1,badge4:1,mxp1:1});S.badges=["terril","diamant","perron","citadelle"]}')
    print('portes 3D :', g.js('()=>[DOORS3D.length,DOORS3D.filter(D=>D.leaves.length===2).length,DOORS3D.filter(D=>D.kind==="grotte").length]'))
    aller('await goMap(CHARL,14,8,"up")', 'cur===CHARL'); snap(g, out + '/v26_0_arene_charleroc.png', 900)
    g.js('()=>{const D=DOORS3D.find(D=>D.m===CHARL&&D.key==="14,5");doorSet(D,.75)}'); snap(g, out + '/v26_1_porte_ouverte.png', 200)
    g.js('()=>{const D=DOORS3D.find(D=>D.m===CHARL&&D.key==="14,5");doorSet(D,0)}')
    aller('await goMap(CHARL,7,21,"left")', 'cur===CHARL'); snap(g, out + '/v26_2_maison_porte_bois.png', 900)
    g.js('()=>{const D=DOORS3D.find(D=>D.m===CHARL&&D.key==="5,19");if(D)doorSet(D,.8)}'); snap(g, out + '/v26_3_maison_porte_ouverte.png', 200)
    aller('await goMap(ROUTE7,19,3,"left")', 'cur===ROUTE7'); snap(g, out + '/v26_4_grotte_entree.png', 900)
    aller('await goMap(BRUX,JEANNE.x,JEANNE.z+2,"up")', 'cur===BRUX'); snap(g, out + '/v26_5_jeanne.png', 900)
    # tas de terre + sonar
    g.js('()=>{S.bag.cherche=1}')
    aller('const h=HID.find(h=>h.mound&&h.m===TOWN);window.__h=h;await goMap(TOWN,h.x+2,h.z+1,"left")', 'cur===TOWN'); snap(g, out + '/v26_6_tas_de_terre.png', 900)
    g.js('()=>{FINDT=0;runScript(finderUse)}'); snap(g, out + '/v26_7_sonar.png', 450)
    g.p.clock.run_for(2500)
    # présentoir : déblocage
    g.js('()=>{runScript(async()=>{F().badge5=1;S.badges.push("sapin");await banner("Médaille Sapin obtenue !","Arène de Bastognac · la réserve forestière est ouverte",2600)})}')
    snap(g, out + '/v26_8_medaille_centre.png', 1300)
    snap(g, out + '/v26_9_medaille_posee.png', 2600)
    g.js('()=>document.querySelector("#bcase .ok").click()'); g.p.clock.run_for(600)
    for _ in range(10):
        g.p.clock.run_for(300); g.js(DLG)
        if g.js('()=>!busy'): break
    # décors de combat : battle de MC Sambre sur la scène du concert de Snow, puis les autres ambiances
    aller('await goMap(CHARL,25,16,"up")', 'cur===CHARL')
    g.js('()=>{runScript(async()=>{await battle({music:"rap",trainer:{name:"MC Sambre",key:"mcsambre",smart:.5,prize:0,mons:[mkMon("scorion",11)],win:"…",lose:"…"}})})}')
    for _ in range(60):
        g.p.clock.run_for(400); g.js(DLG)
        if g.js('()=>!!document.querySelector("#bMenu button:not([disabled])")'): break
    snap(g, out + '/v26_10_decor_scene_snow.png', 300)
    g.js("()=>{document.getElementById('bhud').style.display='none';document.getElementById('bMenu').style.display='none'}")
    for k, n in enumerate(['roche', 'eau', 'tenebres', 'vol', 'plante', 'spectre', 'electrik', 'feu', 'club', 'ligue', 'grotte', 'mer', 'ville', 'herbe']):
        g.js('()=>{decorApply("%s");layoutArena()}' % n); snap(g, out + '/v26_d%02d_%s.png' % (k, n), 500)
    print('erreurs :', g.js('()=>__errs'), g.console[:5])


def v27(g, out):
    """v2.7 : pas de pluie en intérieur, réveil du Fusionneur, scène de quête, objet clé, arrivée, Lumon / œuf, joie, barrière, retable."""
    DLG = "()=>{const d=document.getElementById('dlg');if(d.style.display==='block')d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"
    def libre():
        for _ in range(80):
            g.p.clock.run_for(300); g.js(DLG)
            if g.js('()=>!busy&&!CN.run&&camMode==="follow"'): break
    g.js('()=>{window.__auto=false;S.clock=11*60;dayWeather=()=>"drache";Object.assign(F(),{labIntro:1,chapterDone:1,talkedNils:1,nilsBattle:1,gate1:1,charl:1});updateEnv();refreshNPCs()}')
    libre(); g.js('()=>{const e=document.getElementById("endOk");if(e&&e.offsetParent)e.click()}')
    g.js('()=>{gotoMap(CHARL,12,12,"down");refreshNPCs();updateEnv()}'); snap(g, out + '/v27_m1_dehors_pluie.png', 1500)
    g.js('()=>{gotoMap(CENTRE,4,4,"up");refreshNPCs()}'); snap(g, out + '/v27_m2_dedans_sec.png', 1500)
    # Fusionneur : une capture par réplique et pendant les passages muets
    g.js('()=>{Object.assign(F(),{badge1:1,profBadge:0,fusionOK:0,rap1:1});S.bag.sphereEclat=1;gotoMap(LAB,4,4,"up");refreshNPCs();CN.q.length=0;runScript(NPC.prof.talk)}')
    n, vus, t = 0, set(), 0
    for _ in range(400):
        g.p.clock.run_for(250); t += 250
        etat = g.js('()=>[camMode,document.getElementById("dlg").style.display==="block"?document.getElementById("dtx").textContent.slice(0,40):""]')
        if etat[0] == 'cine' and (etat[1] and etat[1] not in vus or (not etat[1] and t % 750 == 0)):
            if etat[1]: vus.add(etat[1])
            g.p.clock.run_for(300); snap(g, out + '/v27_f%02d.png' % n); n += 1
        g.js(DLG)
        if g.js('()=>!busy&&F().fusionOK===1&&camMode==="follow"') or n >= 40: break
    libre()
    # scène de quête
    g.js('()=>{gotoMap(CHARL,12,12,"down");refreshNPCs();CN.q.length=0;CN.lastObj=objText();F().brux=1;setObj()}')
    snap(g, out + '/v27_q1.png', 1500); snap(g, out + '/v27_q2.png', 1200); libre()
    g.js('()=>{S.bag.invitation=1}'); snap(g, out + '/v27_k1_objet.png', 1200); g.p.clock.run_for(3500)
    def moment(nom, code, temps):
        g.js('()=>{F().cnSeen={};CN.q.length=0;runScript(async()=>{%s})}' % code)
        for i, ms in enumerate(temps): snap(g, out + '/v27_%s%d.png' % (nom, i), ms)
        libre()
    g.js('()=>{gotoMap(NAMU,10,10,"down");refreshNPCs()}'); g.p.clock.run_for(800)
    moment('a', 'await banner("Namuroc","Capitale d\'Ardenval",2600)', [500, 1200, 1400])
    moment('l', 'await banner("Escargolin rejoint ton équipe !","test",2600)', [1300, 1000])
    moment('o', 'await banner("Tu as reçu un Œuf !","test",2600)', [1500])
    moment('j', 'await banner("Lumidex obtenu !","test",2000)', [900])
    moment('c', 'await banner("Chapitre 6 terminé","test",2400)', [600, 2200])
    g.js('()=>{gotoMap(ROUTE,11,3,"up");refreshNPCs()}'); g.p.clock.run_for(800)
    moment('g', 'await banner("Barrière ouverte !","test",2000)', [700, 1300])
    g.js('()=>{gotoMap(GAND,21,7,"up");refreshNPCs()}'); g.p.clock.run_for(800)
    moment('r', 'await banner("Le retable est complet !","test",2600)', [1500, 1600])



def v31ma(g, out, especes=None):
    """v3.1 : méga-attaques, image par image (une cinématique par Méga)."""
    DLG = '()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}'
    MENU = '()=>!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null'
    for sp in (especes or ['laikador', 'cerbiscuit', 'endivaure', 'hautfourno', 'krakamoule']):
        g.js('(sp)=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();S.party.length=0;const m=mkMon(sp,45);S.party.push(m);S.bag.braceletEclat=1;window.__auto=false;OPT.bauto=0;const f=mkMon("pigeolet",40);f.spd=1;f.hp=f.mhp=999;runScript(async()=>{await goMap(ROUTE,12,30,"up");await battle({wild:f})})}', sp)
        for _ in range(60):
            g.p.clock.run_for(400)
            if g.js(MENU): break
            g.js(DLG)
        g.js('()=>megaGain(100)'); g.p.clock.run_for(300)
        g.js('()=>document.getElementById("megaBtn").click()')
        for _ in range(80):
            g.p.clock.run_for(400)
            if g.js('()=>!!B.pMega&&B.me.moves.length===5&&document.getElementById("bMenu").style.visibility!=="hidden"&&document.getElementById("dlg").style.display!=="block"') and g.js(MENU): break
            g.js(DLG)
        g.js('()=>document.getElementById("a1").click()'); g.p.clock.run_for(300); time.sleep(.6)
        snap(g, out + '/v31_%s_menu.png' % sp)
        g.js('()=>document.querySelector(".mvb.mega").click()')
        for _ in range(10):
            g.p.clock.run_for(300)
            if g.js('()=>document.getElementById("maOv").style.display==="block"'): break
            g.js(DLG)
        for i in range(18):
            g.p.clock.run_for(200); time.sleep(.2); snap(g, out + '/v31_%s_%02d.png' % (sp, i))
        g.js('()=>{window.__auto=true}')
        g.js('()=>{const f=foeM();if(f)f.hp=1}')
        for _ in range(60):
            g.p.clock.run_for(400); g.js(DLG)
            if g.js('()=>!B&&!busy'): break


def pluie(g, out):
    """v3.3 : la pluie visible partout (avant : coupée par la sphère englobante hors de l'origine) + caméra d'arrivée à Charleroc."""
    g.js('()=>{dayWeather=()=>"drache";S.clock=12*60;updateEnv()}')
    for k in ('r4', 'li', 'ch'):
        g.js('(k)=>{const [id,x,z]=WMTP[k];runScript(async()=>{await goMap(MAPS[id],x,z,"up")})}', k); g.p.clock.run_for(1600); g.js('()=>updateEnv()')
        snap(g, out + '/pluie_%s.png' % k, 700)
    g.js('()=>{F().cnSeen={};runScript(async()=>{await arrivalCine(3000)})}')
    for i in range(6):
        g.p.clock.run_for(600); snap(g, out + '/arrivee_ch_%d.png' % i)


def evo(g, out):
    """v3.3.1 : évolution après un combat (avant : question posée sous l'écran noir)."""
    DLG = '()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}'
    g.js('()=>{F().sac=1;S.clock=12*60;dayWeather=()=>"clair";updateEnv();S.party.length=0;const m=mkMon("chicorin",15);m.xp=16**3-1;m.moves.sort((a,b)=>(MV[b.id].p||0)-(MV[a.id].p||0));S.party.push(m);window.__m=m;refreshFollower();window.__auto=true;window.__choix=[0,0,0];OPT.bauto=0;const f=mkMon("pigeolet",14);f.hp=1;runScript(async()=>{await goMap(ROUTE,12,30,"up");await battle({wild:f})})}')
    n = 0
    for i in range(160):
        g.p.clock.run_for(400)
        st = g.js('()=>[!!B,(document.getElementById("dtx").textContent||"").slice(0,40),+(document.getElementById("fade").style.opacity||0),camMode,__m.sp]')
        if not st[0] and (('évolu' in st[1]) or st[3] == 'gallery' or st[4] != 'chicorin') and n < 14:
            snap(g, out + '/evo_%02d.png' % n); n += 1
        if st[4] != 'chicorin' and not st[0] and g.js('()=>' + g.libre().replace('&&document', '&&document')): break
    snap(g, out + '/evo_fin.png', 800)


def v34(g, out):
    """v3.4 : Bruxellia agrandie, Palais de justice, Allée des Champions, Jourdanfritte, PC en boîtes, Méga plus large."""
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();F().brux=1;F().alias=1;F().allee=1;F().pcWagner=1}')
    for nom, js in [('brux_maison', 'goMap(BRUX,6,15,"up")'), ('brux_sud', 'goMap(BRUX,14,33,"up")'), ('brux_palais', 'goMap(BRUX,7,31,"up")'), ('brux_atomilum', 'goMap(BRUX,19,27,"up")'),
                    ('brux_boulevard', 'goMap(BRUX,25,29,"right")'), ('allee_entree', 'goMap(ALLEE,7,37,"up")'), ('allee_statue', 'goMap(ALLEE,7,23,"up")'), ('allee_ligue', 'goMap(ALLEE,7,9,"up")'),
                    ('palais_int', 'goMap(PALAIS,6,9,"up")'), ('jf_barriere', 'goMap(JF,21,13,"right")'), ('jf_porte', 'goMap(JF,20,20,"up")')]:
        g.js('()=>{runScript(async()=>{await %s})}' % js); g.p.clock.run_for(1800); snap(g, out + '/v34_%s.png' % nom, 600)
    g.js('()=>{S.party.length=0;S.box=[];for(const s of["laikador","chicorin","witloof","pigeolet","cerbiscuit"])S.party.push(mkMon(s,12+S.party.length*3));for(let i=0;i<22;i++)S.box.push(mkMon(DEX[(i*3)%40],5+i));refreshFollower();window.__auto=false;runScript(async()=>{await pcMenu()})}')
    for _ in range(10):
        g.p.clock.run_for(500); g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    snap(g, out + '/v34_pc.png', 1500)
    g.js('()=>{const c=s=>document.querySelector("#pcbOv "+s).click();c(".pcbGrid .pcbC[data-i=\'4\']")}'); snap(g, out + '/v34_pc_fiche.png', 1200)
    g.p.set_viewport_size({'width': 800, 'height': 400}); snap(g, out + '/v34_pc_paysage.png', 1200); g.p.set_viewport_size({'width': 400, 'height': 800})
    g.js('()=>{document.getElementById("pcX").click();window.__auto=true}'); g.p.clock.run_for(2000)
    # Méga : plan large
    g.js('()=>{S.party.length=0;const m=mkMon("cerbiscuit",40);S.party.push(m);S.bag.braceletEclat=1;window.__auto=false;OPT.bauto=0;const f=mkMon("pigeolet",30);f.spd=1;runScript(async()=>{await goMap(ROUTE,12,30,"up");await battle({wild:f})})}')
    for _ in range(40):
        g.p.clock.run_for(500)
        if g.js('()=>!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null'): break
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    g.js('()=>megaGain(100)'); g.js('()=>document.getElementById("megaBtn").click()')
    for i in range(16):
        g.p.clock.run_for(400); snap(g, out + '/v34_mega_%02d.png' % i)
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')


def v34b(g, out):
    """v3.4 (2e passe) : dômes du Palais et de la Ligue, plan Méga resserré, fusions avec marque d'Éclat."""
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();F().brux=1;F().alias=1;F().allee=1}')
    for nom, js in [('palais', 'goMap(BRUX,6,32,"up")'), ('ligue', 'goMap(ALLEE,7,10,"up")')]:
        g.js('()=>{runScript(async()=>{await %s})}' % js); g.p.clock.run_for(1800); snap(g, out + '/v34b_%s.png' % nom, 600)
    g.js('()=>{S.party.length=0;const m=mkMon("cerbiscuit",40);S.party.push(m);S.bag.braceletEclat=1;window.__auto=false;OPT.bauto=0;const f=mkMon("pigeolet",30);f.spd=1;runScript(async()=>{await goMap(ROUTE,12,30,"up");await battle({wild:f})})}')
    for _ in range(40):
        g.p.clock.run_for(500)
        if g.js('()=>!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null'): break
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    g.js('()=>megaGain(100)'); g.js('()=>document.getElementById("megaBtn").click()')
    for i in range(12):
        g.p.clock.run_for(400); snap(g, out + '/v34b_mega_%02d.png' % i)
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    g.js('()=>{OPT.bauto=1;window.__auto=true}')
    for _ in range(200):
        g.p.clock.run_for(300)
        if g.js('()=>!B&&!busy'): break
    fusions(g, out)


def v34c(g, out):
    """v3.4 : plan « grandeur » de la Méga (mesure + captures)."""
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();S.party.length=0;const m=mkMon("cerbiscuit",40);S.party.push(m);S.bag.braceletEclat=1;window.__auto=false;OPT.bauto=0;const f=mkMon("pigeolet",30);f.spd=1;runScript(async()=>{await goMap(ROUTE,12,30,"up");await battle({wild:f})})}')
    for _ in range(40):
        g.p.clock.run_for(500)
        if g.js('()=>!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null'): break
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    g.js('()=>megaGain(100)'); g.js('()=>document.getElementById("megaBtn").click()')
    for i in range(10):
        g.p.clock.run_for(450); snap(g, out + '/v34c_mega_%02d.png' % i)
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    print('caméra méga :', g.js('()=>window.__megaCam'))

def v34d(g, out):
    """v3.4 : fusions (parents reconnaissables, dos bicolore, marque d'Éclat) vues de face et de dos."""
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();window.__auto=false;OPT.bauto=0;const P=[["chicorin","charbonnet"],["moulinet","pigeolet"],["charbonnet","moulinet"]];window.__fz=P.map(([a,b])=>fuse(mkMon(a,20),mkMon(b,20)));runScript(async()=>{await goMap(ROUTE,12,30,"up");await battle({wild:__fz[0]})})}')
    for _ in range(40):
        g.p.clock.run_for(500)
        if g.js('()=>!!document.getElementById("a1")&&document.getElementById("a1").offsetParent!==null'): break
        g.js('()=>{const d=document.getElementById("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    for k in range(3):
        g.js("""(k)=>{const r=B.fm;const m=__fz[k];const nr=monModel(m.sp);nr.g.position.copy(r.g.position);nr.g.rotation.y=r.g.rotation.y;r.g.parent.add(nr.g);r.g.visible=false;if(window.__last)__last.visible=false;window.__last=nr.g;
          const P=nr.g.position;camMode='free';camera.position.set(P.x+2.2,1.3,P.z+2.6);camera.lookAt(P.x,.6,P.z)}""", k)
        snap(g, out + '/v34d_fusion_%d_face.png' % k, 600)
        g.js('()=>{const P=__last.position;camera.position.set(P.x-2.2,1.4,P.z-2.6);camera.lookAt(P.x,.6,P.z)}'); snap(g, out + '/v34d_fusion_%d_dos.png' % k, 400)
    print('fusions :', g.js('()=>__fz.map(m=>SP[m.sp].n+" "+JSON.stringify([SP[m.sp].G.body,SP[m.sp].G.fa,SP[m.sp].G.fb]))'))

def v35ldx(g, out):
    """v3.5 : Lumidex façon appareil (liste, fiche portrait, pages, paysage)."""
    g.js('()=>{S.clock=12*60;updateEnv();for(const sp of DEX.slice(0,24)){S.dex.seen[sp]=1}for(const sp of DEX.slice(0,12))S.dex.caught[sp]=1;window.__auto=false;runScript(async()=>{await pickList("Lumidex d\'Ardenval — touche un Lumon",galList().map((sp,i)=>({dis:!S.dex.seen[sp],html:sp})))})}')
    snap(g, out + '/v35_ldx_liste.png', 2500)
    g.js('()=>{document.getElementById("pBack").click();runScript(async()=>{await gallery(3,galList().filter(x=>S.dex.seen[x]),true)})}')
    snap(g, out + '/v35_ldx_info.png', 2500)
    g.js('()=>document.getElementById("ldxD").click()'); snap(g, out + '/v35_ldx_stats.png', 800)
    g.js('()=>document.getElementById("ldxD").click()'); snap(g, out + '/v35_ldx_nom.png', 800)
    g.js('()=>{document.getElementById("ldxR").click();document.getElementById("ldxR").click()}'); snap(g, out + '/v35_ldx_suivant.png', 1200)
    g.p.set_viewport_size({'width': 800, 'height': 400}); snap(g, out + '/v35_ldx_paysage.png', 1500)
    g.p.set_viewport_size({'width': 360, 'height': 640}); snap(g, out + '/v35_ldx_360.png', 1500)
    print('défilement :', g.js('()=>{const t=document.getElementById("ldxTxt");return [t.scrollHeight,t.clientHeight,t.style.fontSize]}'))

def v35q(g, out):
    """v3.5 : les nouveaux quartiers (Bois du Cazier, Quartier du Diamant, Beffroi de Gandoux)."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v35q_' + nom + '.png')
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(CAZIER,8,10,"up")', 'cazier_rue', 3000)
    g.js('()=>{camMode="free";const X=CAZIER.ox;camera.position.set(X+3,9,17);camera.lookAt(X+13,1,6)}'); snap(g, out + '/v35q_cazier_haut.png', 800)
    g.js('()=>{camMode="follow"}')
    vue('await goMap(CAZMUS,5,6,"up")', 'musee')
    vue('await goMap(CAZGAL,7,10,"up")', 'galerie')
    vue('await goMap(DIAM,15,9,"up")', 'diamant_rue', 2500)
    g.js('()=>{camMode="free";const X=DIAM.ox;camera.position.set(X+16,5,16);camera.lookAt(X+10,5,2)}'); snap(g, out + '/v35q_diamant_tour.png', 800)
    g.js('()=>{camMode="follow"}')
    vue('await goMap(TD2,5,7,"up")', 'marches')
    vue('await goMap(TD3,5,6,"up")', 'coffre')
    vue('await goMap(GAND,27,11,"up")', 'gandoux_beffroi', 2500)
    vue('await goMap(BEF3,5,5,"up")', 'carillon')
    vue('await goMap(BEF4,4,3,"up")', 'balcon')
    g.js('()=>{F().cazQ=2;S.bag.lampecaz=1;window.__auto=true;runScript(async()=>{await goMap(CAZIER,7,15,"up");await cazFin()})}')
    for k in range(6):
        g.p.clock.run_for(1400); time.sleep(.2); snap(g, out + '/v35q_memorial_%d.png' % k)

def v35h(g, out):
    """v3.5 : éclosion (fissures, coquille qui éclate, bébé qui rebondit)."""
    import time
    g.js('()=>{S.clock=12*60;updateEnv();if(S.party.length>=6)S.party.length=5;const e=mkEgg("charbonnet");e.left=0;S.eggs=[e];window.__auto=true;runScript(async()=>{await hatch(e)})}')
    for k in range(30):
        g.p.clock.run_for(160); snap(g, out + '/v35h_%02d.png' % k)

def v36c(g, out):
    """v3.6 : les Dunes et le phare (et la cinématique de la dynamo)."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v36c_' + nom + '.png')
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(COTE,3,13,"left")', 'cote_ouest', 2500)
    vue('await goMap(DUNES,9,10,"up")', 'dunes', 2500)
    g.js('()=>{camMode="free";const X=DUNES.ox;camera.position.set(X+14,8,19);camera.lookAt(X+8,2,6)}'); snap(g, out + '/v36c_dunes_haut.png', 800)
    g.js('()=>{camMode="follow"}')
    vue('await goMap(PHARE1,4,5,"up")', 'veille')
    vue('await goMap(PHARE2,3,5,"up")', 'colimacon')
    vue('await goMap(PHARE3,4,5,"up")', 'lanterne')
    g.js('()=>{S.clock=20*60;updateEnv();F().phQ=1;S.party.push(mkMon("eolys",50));window.__auto=true;runScript(async()=>{await goMap(PHARE3,2,3,"left");await pharePower()})}')
    for k in range(10):
        g.p.clock.run_for(900); time.sleep(.2); snap(g, out + '/v36c_dynamo_%d.png' % k)

def v41(g, out):
    """v4.1 : Malines (Grand-Place, tour Saint-Rombaut, Opsinjoorke) et la légende des éteigneurs de lune."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v41_' + nom + '.png')
    g.js('()=>{S.clock=21*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(ROUTE4,3,11,"left")', 'route4_ouest', 2500)
    vue('await goMap(MALINES,21,10,"left")', 'place', 2500)
    vue('await goMap(MALINES,10,7,"up")', 'tour', 2200)
    vue('await goMap(MALINES,19,14,"up")', 'opsinjoorke', 2000)
    g.js('()=>{camMode="free";const X=MALINES.ox;camera.position.set(X+14,9,20);camera.lookAt(X+10,7,3)}'); vue('await goMap(MALINES,14,12,"up");camMode="free";camera.position.set(MALINES.ox+14,9,20);camera.lookAt(MALINES.ox+10,7,3)', 'tour_feu', 1200)
    g.js('()=>{camMode="follow";const f=F();f.mlQ=2;f.mlA=f.mlB=f.mlC=1;window.__auto=false;runScript(async()=>{await goMap(MALINES,12,8,"up");await mlJefTalk()})}')
    for k in range(40):
        g.p.clock.run_for(450); time.sleep(.15); snap(g, out + '/v41_fin_%02d.png' % k)

def v42(g, out):
    """v4.2 : Bruges (canaux, pignons, Grand-Place, béguinage, Lac d'Amour) et l'envol de Lanchals."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v42_' + nom + '.png')
    g.js('()=>{S.clock=15*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(ROUTE8,18,13,"down")', 'route8_sud', 2500)
    vue('await goMap(BRUGES,13,3,"down")', 'canal', 2500)
    vue('await goMap(BRUGES,14,10,"left")', 'place', 2200)
    vue('await goMap(BRUGES,13,16,"left")', 'lac', 2200)
    g.js('()=>{camMode="free";const X=BRUGES.ox;camera.position.set(X+14,15,24);camera.lookAt(X+13,0,9)}'); vue('await goMap(BRUGES,13,12,"up");camMode="free";camera.position.set(BRUGES.ox+14,15,24);camera.lookAt(BRUGES.ox+13,0,9)', 'haut', 1200)
    g.js('()=>{camMode="follow";battle=async()=>"win";const f=F();f.bgQ=1;f.bgC1=f.bgC2=f.bgC3=1;window.__choix=[0];window.__auto=false;runScript(async()=>{await goMap(BRUGES,17,12,"right");window.__auto=true;await bgSuspect("victor")})}')
    for k in range(30):
        g.p.clock.run_for(350); time.sleep(.15); snap(g, out + '/v42_fin_%02d.png' % k)

def v43(g, out):
    """v4.3 : l'Atomilum (entrée, base, tube, sommet, reine, maquette), Bruxellia la nuit, et les sphères qui se rallument."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v43_' + nom + '.png')
    g.js('()=>{S.clock=15*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(BRUX,21,27,"up")', 'entree', 2500)
    vue('await goMap(ATBAS,7,8,"up")', 'base', 2500)
    vue('await goMap(ATTUBE,3,15,"up")', 'tube', 2200)
    vue('F().atQ=3;await goMap(ATTUBE,3,12,"up")', 'tube_on', 2200)
    vue('F().atQ=1;await goMap(ATHAUT,7,7,"up")', 'sommet', 2200)
    vue('F().atQ=2;await goMap(ATHAUT,9,5,"right")', 'reine', 2200)
    vue('F().atQ=3;await goMap(ATHAUT,7,6,"up")', 'maquette_on', 2000)
    g.js('()=>{S.clock=22*60;updateEnv();F().atQ=3}')
    vue('await goMap(BRUX,21,28,"up")', 'nuit', 2500)
    g.js('()=>{S.clock=15*60;updateEnv();F().atQ=2;window.__auto=false;runScript(async()=>{await goMap(ATHAUT,7,9,"up");F().atQ=3;await atFin()})}')
    for k in range(30):
        g.p.clock.run_for(400); time.sleep(.15); snap(g, out + '/v43_fin_%02d.png' % k)

def v44(g, out):
    """v4.4 : Waterloo (Butte du Lion, Panorama, camp), la montée des 226 marches, le sommet, la reconstitution."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v44_' + nom + '.png')
    g.js('()=>{S.clock=15*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(ROUTE3,21,14,"down")', 'route3', 2500)
    vue('await goMap(WATERLOO,15,4,"down")', 'plaine', 2500)
    vue('await goMap(WATERLOO,12,16,"up")', 'butte', 2200)
    vue('await goMap(WATERLOO,21,15,"up")', 'panorama', 2200)
    vue('await goMap(WATERLOO,15,17,"down")', 'camp', 2200)
    vue('await goMap(WLPANO,6,9,"up")', 'toile', 2200)
    vue('F().wlQ=1;F().wlSom=0;await goMap(WLMARCHES,3,30,"up");WLMARCHES.t0=performance.now()-6000', 'marches', 2500)
    vue('F().wlQ=1;F().wlSom=1;await goMap(WLSOMMET,4,6,"up")', 'sommet', 2500)
    vue('await goMap(WLSOMMET,6,5,"up")', 'voleur', 2000)
    g.js('()=>{F().wlQ=2;window.__auto=false;runScript(async()=>{await goMap(WATERLOO,15,18,"down");await wlFin()})}')
    for k in range(30):
        g.p.clock.run_for(400); time.sleep(.15); snap(g, out + '/v44_fin_%02d.png' % k)

def v44b(g, out):
    """v4.4 : la reconstitution finale seule."""
    import time
    g.js('()=>{S.clock=15*60;dayWeather=()=>"clair";updateEnv();F().wlQ=2;window.__auto=false;runScript(async()=>{await goMap(WATERLOO,15,18,"down");await wlFin()})}')
    for k in range(30):
        g.p.clock.run_for(300); time.sleep(.15); snap(g, out + '/v44b_%02d.png' % k)

def v43b(g, out):
    """v4.3 : la maquette allumée et le rallumage des sphères, en plein jour."""
    import time
    g.js('()=>{S.clock=15*60;dayWeather=()=>"clair";updateEnv();F().atQ=3;window.__auto=false;runScript(async()=>{await goMap(ATHAUT,7,6,"up")})}')
    g.p.clock.run_for(2000); time.sleep(.3); snap(g, out + '/v43b_maquette.png')
    g.js('()=>{F().atQ=2;window.__auto=false;runScript(async()=>{F().atQ=3;await atFin()})}')
    for k in range(24):
        g.p.clock.run_for(300); time.sleep(.15); snap(g, out + '/v43b_fin_%02d.png' % k)

def v42b(g, out):
    """v4.2 : l'envol de Lanchals seul."""
    import time
    g.js('()=>{S.clock=15*60;dayWeather=()=>"clair";updateEnv();battle=async()=>"win";const f=F();f.bgQ=1;f.bgC1=f.bgC2=f.bgC3=1;f.bgQ=2;window.__auto=false;runScript(async()=>{await goMap(BRUGES,17,12,"right");await bgFin()})}')
    for k in range(40):
        g.p.clock.run_for(400); time.sleep(.15); snap(g, out + '/v42b_%02d.png' % k)

def v41b(g, out):
    """v4.1 : la cinématique des éteigneurs de lune seule."""
    import time
    g.js('()=>{S.clock=21*60;dayWeather=()=>"clair";updateEnv();const f=F();f.mlQ=2;f.mlA=f.mlB=f.mlC=1;window.__auto=false;runScript(async()=>{await goMap(MALINES,12,8,"up");await mlJefTalk()})}')
    for k in range(36):
        g.p.clock.run_for(450); time.sleep(.15); snap(g, out + '/v41b_%02d.png' % k)

def v41c(g, out):
    """v4.1 : le ciel de Malines après la quête (lune seule ?)."""
    import time
    g.js('()=>{S.clock=21*60;dayWeather=()=>"clair";updateEnv();F().mlQ=3;window.__auto=false;runScript(async()=>{await goMap(MALINES,14,12,"up")})}')
    g.p.clock.run_for(2500); time.sleep(.3)
    g.js('()=>{camMode="free";const X=MALINES.ox;camera.position.set(X+15.4,6.6,14.4);camera.lookAt(X+9.5,13.5,2.5)}'); snap(g, out + '/v41c_ciel.png', 800)
    print('lune ciel (écran) :', g.js('()=>{const v=ENV.moon.position.clone().project(camera);return [ENV.moon.visible,+v.x.toFixed(2),+v.y.toFixed(2),[ENV.moon.position.x-camera.position.x,ENV.moon.position.z-camera.position.z].map(n=>+n.toFixed(0))]}'))
    g.js('()=>{S.clock=13*60;updateEnv()}'); g.p.clock.run_for(600); g.js('()=>{const X=MALINES.ox;camera.position.set(X+15.4,6.6,14.4);camera.lookAt(X+9.5,13.5,2.5)}'); snap(g, out + '/v41c_jour.png', 800)
    print(g.js('()=>[F().mlQ,MALINES.revele,MALINES.nuages.map(n=>n.visible),MALINES.group.visible,MAPS.malines===MALINES,Object.values(MAPS).filter(m=>m.id==="malines").length]'))
    print(g.js('()=>{let e=null;try{MALINES.anim.forEach((f,i)=>{try{f(1,.016)}catch(x){e=[i,String(x)]}})}catch(x){};return [e,MALINES.nuages.map(n=>n.visible)]}'))

def v40b(g, out):
    """v4.0 : le bond de Bayardin seul (images rapprochées)."""
    import time
    g.js('()=>{S.clock=11*60;dayWeather=()=>"clair";updateEnv();battle=async()=>"caught";F().ayQ=2;window.__auto=false;runScript(async()=>{await goMap(DINANT,4,16,"up");await ayRocher()})}')
    g.p.clock.run_for(500)
    for k in range(30):
        g.p.clock.run_for(330); time.sleep(.15); snap(g, out + '/v40b_%02d.png' % k)

def v40(g, out):
    """v4.0 : Dinant (pont aux saxophones, collégiale, citadelle, Rocher Bayard) et le bond de Bayardin ; Remouchamps rebaptisé."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v40_' + nom + '.png')
    g.js('()=>{S.clock=11*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(ROUTE6,17,17,"right")', 'route6_est', 2500)
    vue('await goMap(DINANT,9,10,"right")', 'pont', 2500)
    vue('await goMap(DINANT,19,9,"up")', 'collegiale', 2200)
    vue('await goMap(DINANT,20,14,"up")', 'sax')
    vue('await goMap(DINANT,4,18,"up")', 'rocher', 2200)
    g.js('()=>{camMode="free";const X=DINANT.ox;camera.position.set(X+13,16,24);camera.lookAt(X+13,0,9)}'); vue('await goMap(DINANT,9,10,"right");camMode="free";camera.position.set(DINANT.ox+13,16,24);camera.lookAt(DINANT.ox+13,0,9)', 'haut', 1200)
    vue('camMode="follow";await goMap(HAN,9,12,"up")', 'remouchamps')
    g.js('()=>{camMode="follow";battle=async()=>"caught";F().ayQ=2;window.__auto=true;runScript(async()=>{await goMap(DINANT,4,16,"up");await ayRocher()})}')
    g.p.clock.run_for(500)
    for k in range(30):
        g.p.clock.run_for(70); time.sleep(.12); snap(g, out + '/v40_bayard_%02d.png' % k)

def v39(g, out):
    """v3.9 : l'abbaye de Villerès (nef, rosace, cloître, réfectoire, crypte) et le requiem de Frère Anselme."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v39_' + nom + '.png')
    g.js('()=>{S.clock=17*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(ROUTE2,17,18,"right")', 'route2_est', 2500)
    vue('await goMap(RUINE,4,5,"right")', 'facade', 2500)
    vue('await goMap(RUINE,16,5,"right")', 'nef_anselme', 2200)
    print('fantôme :', g.js('()=>{const a=RUINE.anselme;return [a.mats.length,a.mats.length&&a.mats[0].opacity,a.mats.length&&a.mats[0].transparent]}'))
    vue('await goMap(RUINE,13,11,"down")', 'cloitre')
    vue('await goMap(RUINE,4,14,"up")', 'refectoire')
    vue('await goMap(CRYPTE,6,5,"up")', 'crypte', 2200)
    g.js('()=>{camMode="free";const X=RUINE.ox;camera.position.set(X+13,15,22);camera.lookAt(X+13,0,9)}'); vue('await goMap(RUINE,13,11,"down");camMode="free";camera.position.set(RUINE.ox+13,15,22);camera.lookAt(RUINE.ox+13,0,9)', 'haut', 1200)
    g.js('()=>{camMode="follow";battle=async()=>"win";const f=F();f.abQ=2;f.abP1=f.abP2=f.abP3=1;window.__auto=true;runScript(async()=>{await goMap(RUINE,18,5,"right");await anselmeTalk()})}')
    for k in range(24):
        g.p.clock.run_for(380); time.sleep(.2); snap(g, out + '/v39_requiem_%02d.png' % k)

def v38(g, out):
    """v3.8 : les Marolles (Jeu de Balle, ascenseur) et la plantation du Meyboom."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v38_' + nom + '.png')
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(BRUX,3,30,"left")', 'brux_ouest', 2500)
    vue('await goMap(MAROL,12,10,"up")', 'place', 2500)
    g.js('()=>{camMode="free";const X=MAROL.ox;camera.position.set(X+13,10,20);camera.lookAt(X+12,0,7)}'); snap(g, out + '/v38_haut.png', 800)
    g.js('()=>{camMode="follow";S.party.length=0;for(const sp of ["laikador","krakamoule","hautfourno","gravenspectre"])S.party.push(mkMon(sp,62));OPT.bauto=1;const f=F();f.mbQ=2;f.mbA=f.mbB=f.mbC=1;window.__auto=true;runScript(async()=>{await goMap(MAROL,8,10,"up");await josTalk()})}')
    for k in range(10):
        g.p.clock.run_for(900); time.sleep(.2); snap(g, out + '/v38_louvain_%02d.png' % k)
    g.js('()=>{const t=Date.now();return 1}')
    for k in range(40):
        if g.js('()=>!B'): break
        g.p.clock.run_for(3000)
    for k in range(10):
        g.p.clock.run_for(800); time.sleep(.2); snap(g, out + '/v38_meyboom_%02d.png' % k)

def v38b(g, out):
    """v3.8 : la plantation du Meyboom (combat sauté pour la capture)."""
    import time
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();battle=async()=>"win";const f=F();f.mbQ=2;f.mbA=f.mbB=f.mbC=1;window.__auto=true;runScript(async()=>{await goMap(MAROL,8,10,"up");await josTalk()})}')
    for k in range(16):
        g.p.clock.run_for(700); time.sleep(.2); snap(g, out + '/v38b_%02d.png' % k)

def v37(g, out):
    """v3.7 : les grottes de Remouchamps (galeries, Cathédrale, barque sur le Rubicon)."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v37_' + nom + '.png')
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();window.__auto=false}')
    vue('await goMap(ROUTE7,5,21,"left")', 'route7_ouest', 2500)
    vue('await goMap(HAN,9,12,"up")', 'galeries')
    vue('await goMap(HAN,9,5,"up")', 'dome', 2200)
    g.js('()=>{camMode="free";const X=HAN.ox;camera.position.set(X+9,12,15);camera.lookAt(X+9,0,6)}'); snap(g, out + '/v37_haut.png', 800)
    g.js('()=>{camMode="follow";F().hanQ=2;window.__auto=true;runScript(async()=>{await goMap(HAN,4,3,"left");await hanBarque()})}')
    for k in range(12):
        g.p.clock.run_for(800); time.sleep(.2); snap(g, out + '/v37_barque_%02d.png' % k)

def v36d(g, out):
    """v3.6 : la cinématique de la dynamo du phare (faisceau, bateau)."""
    import time
    g.js('()=>{S.clock=20*60;updateEnv();F().phQ=1;S.party.push(mkMon("eolys",50));window.__auto=true;runScript(async()=>{await goMap(PHARE3,2,3,"left");await pharePower()})}')
    for k in range(16):
        g.p.clock.run_for(700); time.sleep(.2); snap(g, out + '/v36d_%02d.png' % k)

def v36b(g, out):
    """v3.6 : retouches (glace visible, entrée de la grotte, plans du spectacle et du vote)."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v36b_' + nom + '.png')
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();window.__auto=false;F().ch5done=1;F().ch6done=1}')
    vue('await goMap(NUTB,11,4,"up")', 'grotte_entree', 2500)
    vue('await goMap(NUTG,7,10,"up")', 'grotte_glace')
    g.js('()=>{camMode="free";const X=NUTG.ox;camera.position.set(X+7,11,13);camera.lookAt(X+7,0,5)}'); snap(g, out + '/v36b_grotte_haut.png', 800)
    g.js('()=>{camMode="follow";F().tchQ=4;S.bag.marotte=1;window.__auto=true;runScript(async()=>{await goMap(OUTRE,18,5,"up");await tchSpectacle()})}')
    for k in range(10):
        g.p.clock.run_for(600); time.sleep(.2); snap(g, out + '/v36b_spectacle_%d.png' % k)
    g.p.clock.run_for(9000)
    g.js('()=>{const f=F();f.parlQ=1;f.pqL=f.pqV=f.pqG=1;window.__auto=true;runScript(async()=>{await goMap(PARL2,7,3,"up");await parlVote()})}')
    for k in range(10):
        g.p.clock.run_for(700); time.sleep(.2); snap(g, out + '/v36b_vote_%d.png' % k)

def v36(g, out):
    """v3.6 : Outremeuse, Parlement d'Ardenval, Bois des Nutons (et cinématiques du spectacle, du vote, de la lanterne)."""
    import time
    def vue(code, nom, ms=1800):
        g.js('()=>{window.__auto=false;runScript(async()=>{%s})}' % code); g.p.clock.run_for(ms); time.sleep(.3); snap(g, out + '/v36_' + nom + '.png')
    g.js('()=>{S.clock=12*60;dayWeather=()=>"clair";updateEnv();window.__auto=false;F().ch5done=1;F().ch6done=1}')
    vue('await goMap(OUTRE,9,8,"right")', 'outre_pont', 3000)
    g.js('()=>{camMode="free";const X=OUTRE.ox;camera.position.set(X+6,9,19);camera.lookAt(X+13,0,7)}'); snap(g, out + '/v36_outre_haut.png', 800)
    g.js('()=>{camMode="follow"}')
    vue('await goMap(OUTRE,15,5,"up")', 'outre_theatre', 2200)
    vue('await goMap(THEA,6,8,"up")', 'theatre_salle')
    vue('await goMap(COUL,5,5,"up")', 'coulisses')
    vue('await goMap(PARL1,6,6,"up")', 'parl_hall')
    vue('await goMap(PARL2,7,8,"up")', 'parl_hemicycle')
    vue('await goMap(PARL3,5,6,"up")', 'parl_biblio')
    vue('await goMap(NUTB,9,8,"left")', 'nutons_hameau', 2500)
    vue('await goMap(NUTB,11,4,"up")', 'nutons_grotte', 2200)
    vue('await goMap(NUTG,7,10,"up")', 'grotte_glace')
    g.js('()=>{F().tchQ=4;S.bag.marotte=1;window.__auto=true;runScript(async()=>{await goMap(OUTRE,18,5,"up");await julesTalk()})}')
    for k in range(8):
        g.p.clock.run_for(1500); time.sleep(.2); snap(g, out + '/v36_spectacle_%d.png' % k)
    g.p.clock.run_for(9000)
    g.js('()=>{const f=F();f.parlQ=1;f.pqL=f.pqV=f.pqG=1;window.__auto=true;runScript(async()=>{await goMap(PARL2,7,3,"up");await parlVote()})}')
    for k in range(6):
        g.p.clock.run_for(1500); time.sleep(.2); snap(g, out + '/v36_vote_%d.png' % k)
    g.p.clock.run_for(9000)
    g.js('()=>{F().nutQ=2;S.bag.braisenut=1;window.__auto=true;runScript(async()=>{await goMap(NUTB,9,10,"left");await nutFin()})}')
    for k in range(5):
        g.p.clock.run_for(1500); time.sleep(.2); snap(g, out + '/v36_lanterne_%d.png' % k)

def v45b(g, out):
    """v4.5 : façades signalées par test_ponts (Charleroc, Gand), vues sans cinématique."""
    g.js('()=>{Object.assign(F(),{gate1:1,charl:1,badge1:1,brux:1,ch3:1,north:1});S.clock=12*60;refreshNPCs()}')
    for nom, carte, x, z in (('charl', 'CHARL', 5, 20), ('charl2', 'CHARL', 7, 23), ('gand', 'GAND', 10, 19)):
        g.js('()=>{gotoMap(%s,%d,%d,"up");camMode="follow"}' % (carte, x, z)); g.p.clock.run_for(2500); g.js('()=>updateEnv()'); snap(g, out + '/v45b_%s.png' % nom, 600)

def v48(g, out):
    """v4.8 : le vol à dos de dragon (pose, montée, envol, ciel, atterrissage) et Mira au Ranch."""
    g.js('()=>{Object.assign(F(),{ranch:1,namu:1,charl:1});S.bag.carnet=1;S.clock=11*60;S.party.unshift(mkMon("volcadragon",44));refreshFollower();gotoMap(TOWN,18,20,"down");camMode="follow"}')
    g.p.clock.run_for(2000); g.js('()=>updateEnv()')
    g.js('()=>{window.__auto=true;window.__choix=[0];runScript(async()=>{await dragonMenu({k:"na",n:"Namuroc",maps:["namu"]})})}')
    for k, ms in enumerate([1300, 800, 1100, 1200, 2600, 1500, 1600]):
        g.p.clock.run_for(ms); snap(g, out + '/v48_vol_%d.png' % k)
    g.js('()=>{gotoMap(MAPS.ranch,23,11,"up");camMode="follow"}'); g.p.clock.run_for(2500); snap(g, out + '/v48_mira.png', 300)

def v47(g, out):
    """v4.7 : la pêche (canne en main, bouchon, touche, moulinet)."""
    g.js('''()=>{Object.assign(S.bag,{canne1:1,hamecon:1});pechS();S.clock=14*60;const m=TOWN;let p=null;
      for(let z=1;z<m.H-1&&!p;z++)for(let x=1;x<m.W-1&&!p;x++){if(!walkable(m,x,z))continue;if(pechEau(m,x,z-1))p=[x,z,"up",x,z-1]}
      window.__pp=p;gotoMap(m,p[0],p[1],p[2]);camMode="follow"}''')
    g.p.clock.run_for(2000); g.js('()=>updateEnv()')
    g.js('()=>{window.__pecheBot=true;runScript(()=>pecheLancer(window.__pp[3],window.__pp[4]))}')
    for k, ms in enumerate([900, 2600, 1400, 2400]):
        g.p.clock.run_for(ms); snap(g, out + '/v47_peche_%d.png' % k)
        print(g.js('()=>{const M=document.getElementById("pqM");return [S.peche.n,!!B,busy,M?M.textContent:null,document.getElementById("pecheOv").className]}'))

def v46(g, out):
    """v4.6 : porte du théâtre, Adnan et la troupe, la danse sur scène (bot), fiche et carnet."""
    g.js('()=>{Object.assign(F(),{tchQ:5,thQ:2,thStar:0,lie:1});S.clock=21*60;refreshNPCs()}')
    g.js('()=>{gotoMap(OUTRE,16,5,"up");camMode="follow"}'); g.p.clock.run_for(2500); g.js('()=>updateEnv()'); snap(g, out + '/v46_porte.png', 600)
    g.js('()=>{gotoMap(THEA,6,6,"up");camMode="follow"}'); g.p.clock.run_for(2500); snap(g, out + '/v46_troupe.png', 600)
    g.js('()=>{window.__danseBot=true;window.__auto=true;runScript(thRepet)}')
    for k in range(3): g.p.clock.run_for(4000); snap(g, out + '/v46_danse_%d.png' % k)

def v45(g, out):
    """v4.5 : rue des Vitrines, façades de Charleroc et Gand, clôtures du ranch, quai d'Anvers, pont-levis, barrière de Jourdanfritte, Doudoune."""
    g.js('()=>{Object.assign(F(),{brux:1,ch3:1,ch4done:0,r5:1,lie:1,samira:1,ranch:1,pont4:1});S.clock=12*60;refreshNPCs()}')
    g.p.clock.run_for(6000); g.p.mouse.click(200, 400); g.p.clock.run_for(1500); g.p.mouse.click(200, 400); g.p.clock.run_for(1500)
    for nom, carte, x, z, d in (('vitrines', 'LIE', 26, 20, 'up'), ('charl', 'CHARL', 5, 21, 'up'), ('gand', 'GAND', 10, 20, 'up'), ('ranch', 'RANCH', 6, 11, 'up'),
                                ('anvers', 'ANV', 14, 9, 'up'), ('pont4', 'ROUTE4', 16, 25, 'up'), ('jf', 'JF', 23, 17, 'up'), ('doudoune', 'TOWN', 5, 22, 'up')):
        g.js('()=>{runScript(async()=>{await goMap(%s,%d,%d,"%s")})}' % (carte, x, z, d)); g.p.clock.run_for(1500); g.p.clock.run_for(3000); g.p.mouse.click(200, 300); g.p.clock.run_for(1200); g.js('()=>updateEnv()'); snap(g, out + '/v45_%s.png' % nom, 600)

if __name__ == '__main__':
    sc = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else os.environ.get('TEMP', '.')
    os.makedirs(out, exist_ok=True)
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    with sync_playwright() as pw:
        b, g = lancer(pw, 'http://127.0.0.1:%d/index.html' % srv.server_address[1])
        globals()[sc](g, out)
        print('erreurs :', (g.console + g.js('()=>__errs'))[:5]); b.close()
