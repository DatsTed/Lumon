"""Test du Flipper Lumidex (v5.4, game/flipper/ dans une iframe, js/systemes/flipper.js) :
borne du Smile and Eat, Jalal, partie offerte puis payée, « Comment jouer » au premier lancement, écrans sans défilement,
vrais tirs (flipper -> rampe), CAPTURE (rampe gauche ×3, KOT, tuiles, 3 coups -> vraie capture), ÉVOLUTION (Speculoos),
VOYAGE (région suivante), Friterie, BOSS en multibille (œuf), Laïka, bille sauvée, TILT, quota du jour, fin de partie
(euros, record, sauvegarde), rejouer, quitter, œufs gardés par Jalal, et deux parties jouées par un robot (aucune bille perdue hors table).
Usage : python tools/test_flipper.py"""
import os, sys, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright


def cadre(g):
    for f in g.p.frames:
        if '/flipper/' in f.url:
            return f
    return None


PAS = 'window.__pas=n=>{for(let i=0;i<n;i++)maj(1/60)};'


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    # rien qui rappelle une autre licence dans le code du flipper
    src = ''.join(open(os.path.join(T.RACINE, 'game', 'flipper', 'js', f), encoding='utf-8').read() for f in os.listdir(os.path.join(T.RACINE, 'game', 'flipper', 'js')))
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
        g = partie(ctx, url)
        ferr = []
        g.p.on('pageerror', lambda e: ferr.append(str(e)))
        lib = g.libre()
        verif('code du flipper original (pas de Poké…, pas de slogan d’une autre licence)', not re.search(r'pok[eé]|pikachu|attrapez-les', src, re.I))
        verif('borne : dans le Smile and Eat, case (9,1) pleine', g.js('()=>typeof SMILE.signs["9,1"]==="function"&&!!SMILE.solid[1*SMILE.W+9]'))
        g.js('()=>{S.bag.lumisphere=4;runScript(async()=>{await goMap(SMILE,9,2,"up");await flipBorne()})}')
        ok = g.attendre('!!document.getElementById("flipov")', 60)
        verif('Jalal présente le Flipper Lumidex, l’iframe s’ouvre', ok and g.js('()=>flipS().vu===1&&flipS().vu2===1&&FLIP.on'))
        f = None
        for _ in range(80):
            f = cadre(g)
            try:
                if f and f.evaluate('()=>typeof UI!=="undefined"&&UI.ecran==="titre"'): break
            except Exception:
                pass
            g.p.clock.run_for(250)
        verif('flipper chargé : écran titre, branché au jeu (pas en démo)', f is not None and f.evaluate('()=>UI.ecran==="titre"&&HOTE.demo===false'))
        f.evaluate('()=>{' + PAS + '}')
        verif('titre : 1ʳᵉ partie offerte, quota du jour 3/3', f.evaluate('()=>{const t=document.getElementById("tInfo").textContent;return t.includes("offerte")&&t.includes("3/3")}'),
              f.evaluate('()=>document.getElementById("tInfo").textContent'))
        verif('le jeu est en pause pendant le flipper', g.js('()=>FLIP.on&&FLIP.wrapped'))
        verif('images des Lumons fournies par le jeu (ou rien si pas de WebGL)', f.evaluate('()=>{const u=HOTE.icone("gaufrelin");return typeof u==="string"&&u.startsWith("data:image")}') or g.js('()=>monIcon("gaufrelin")===null'))
        # premier JOUER : « Comment jouer » d'abord, 3 onglets, rien ne dépasse
        f.evaluate('()=>document.getElementById("bJouer").click()')
        g.p.clock.run_for(100)
        deb = f.evaluate('''()=>{const r=[];for(let o=0;o<3;o++){UI.aide(o,true);const c=document.querySelector("#aide .carte");r.push(c.scrollHeight<=c.clientHeight+1)}return r}''')
        verif('premier lancement : « Comment jouer » (3 onglets), sans défilement', f.evaluate('()=>UI.ecran==="aide"&&document.querySelectorAll("#aOng button").length===3') and all(deb), deb)
        f.evaluate('()=>{UI.aide(0,true);document.getElementById("aOk").click()}')
        g.p.clock.run_for(100)
        verif('partie lancée sans payer (offerte)', f.evaluate('()=>J.etat==="jeu"&&J.billes===3') and g.js('()=>S.bag.lumisphere===4&&flipS().free===0'))
        # vrais tirs : le flipper droit envoie dans la rampe gauche, le gauche dans la rampe droite
        tirs = f.evaluate('''()=>{const res={g:0,d:0};const o=rampe;rampe=function(c,b){res[c]++;return o(c,b)};
          for(const[c,F]of[['d',TB.fD],['g',TB.fG]])for(let u=.66;u<=.86;u+=.02)for(const v0 of[0,150,300]){PB.W.billes.length=0;J.lance=null;TB.fG.up=TB.fD.up=false;TB.fG.a=TB.fG.aR;TB.fD.a=TB.fD.aR;
            const px=F.px+Math.cos(F.a)*F.L*u,py=F.py+Math.sin(F.a)*F.L*u-16,b=PB.bille(px,py,0,v0);let fl=false;
            for(let i=0;i<150;i++){if(!fl&&Math.hypot(b.x-px,b.y-py-16)<b.r+F.r0+4){F.up=true;fl=true}maj(1/120);if(b.chemin||b.y>600)break}F.up=false}
          rampe=o;PB.W.billes.length=0;J.capL=J.evoL=0;J.st.rampes=0;return res}''')
        verif('vrais tirs : flipper droit -> rampe gauche, flipper gauche -> rampe droite', tirs['g'] >= 2 and tirs['d'] >= 2, tirs)
        # CAPTURE
        n0 = g.js('()=>S.party.length+boxOf().length')
        r = f.evaluate('''()=>{J.mode=null;J.tm=[];J.gel=0;const b=PB.bille(150,300);for(let i=0;i<3;i++)rampe('g',b);const pret=J.capL===3;b.chemin=null;
          kot(b);__pas(130);const m=J.mode;J.capt.sp='bintjou';for(let i=0;i<6;i++)devoile();const la=J.capt.phase==='la'&&TB.cibleC.on;
          for(let k=0;k<3;k++){J.gel=0;PB.W.billes.length=0;const c=PB.bille(150,TB.cible.y+45,0,-700);for(let i=0;i<20&&J.capt&&J.capt.coups===k;i++)maj(1/60)}
          return{pret,m,la,coups:J.capt?J.capt.coups:-1,cap:J.st.captures.slice()}}''')
        verif('rampe gauche ×3 : CAPTURE prête, le KOT lance le mode', r['pret'] and r['m'] == 'capture', r)
        verif('6 tuiles dévoilées : le Lumon descend sur la table', r['la'])
        verif('3 coups de bille sur le Lumon : vraie capture (équipe ou PC)', r['coups'] == 3 and g.js('()=>S.party.length+boxOf().length') == n0 + 1 and g.js('()=>S.dex.caught.bintjou===1'), r)
        # ÉVOLUTION (Bintjou -> Patatras)
        r = f.evaluate('''()=>{__pas(160);PB.W.billes.length=0;J.mode=null;J.gel=0;const b=PB.bille(150,300);for(let i=0;i<3;i++)rampe('d',b);b.chemin=null;kot(b);__pas(130);
          const m=J.mode,sp=J.evo&&J.evo.sp;for(const p of J.evo.xp){PB.W.billes.length=0;PB.bille(p.x,p.y,0,0);maj(1/60)}const pris=J.evo.pris;
          PB.W.billes.length=0;const c=PB.bille(150,262);kot(c);__pas(170);return{m,sp,pris,dex:DATA.dex.patatras,evos:J.st.evos.slice()}}''')
        verif('rampe droite ×3 puis KOT : ÉVOLUTION d’un Lumon attrapé au flipper', r['m'] == 'evo' and r['sp'] == 'bintjou', r)
        verif('3 Speculoos ramassés puis KOT : il évolue (Lumidex du flipper + Lumidex du jeu)', r['pris'] == 3 and r['dex'] == 2 and g.js('()=>S.dex.seen.patatras===1'), r)
        # VOYAGE, Friterie
        r = f.evaluate('''()=>{PB.W.billes.length=0;J.mode=null;J.gel=0;const z=J.zone,b=PB.bille(30,330,0,-900);boucle(b,'g');boucle(b,'d');b.chemin=null;kot(b);__pas(170);
          const v={z0:z,z1:J.zone};PB.W.billes.length=0;J.fritT=-99;J.gel=0;const c=PB.bille(150,262);kot(c);v.slot=!!J.slot;__pas(190);v.fini=!J.slot;return v}''')
        verif('boucles ×2 puis KOT : VOYAGE vers la région suivante', r['z1'] == (r['z0'] + 1) % 8, r)
        verif('KOT sans rien d’allumé : la Friterie tourne puis donne un lot', r['slot'] and r['fini'], r)
        # BOSS
        e0 = g.js('()=>(S.eggs||[]).length+((ranchS().couv||[]).filter(Boolean).length)+(flipS().attente||[]).length')
        r = f.evaluate('''()=>{PB.W.billes.length=0;J.mode=null;J.gel=0;J.succes=0;J.bossPret=true;const b=PB.bille(150,262);kot(b);__pas(220);
          const m=J.mode,nb=PB.W.billes.length;for(let k=0;k<6&&J.boss;k++){J.gel=0;PB.W.billes.length=0;PB.bille(150,TB.cible.y+50,0,-750);for(let i=0;i<25&&J.boss&&J.boss.pv===6-k;i++)maj(1/60)}
          return{m,nb,ko:!J.boss,oeuf:J.oeufDonne}}''')
        verif('le BOSS (Grand Kétosaure) arrive en multibille', r['m'] == 'boss' and r['nb'] >= 2, r)
        verif('boss K.O. : un œuf rare (sac, couveuse ou Jalal)', r['ko'] and r['oeuf'] and g.js('()=>(S.eggs||[]).length+((ranchS().couv||[]).filter(Boolean).length)+(flipS().attente||[]).length') == e0 + 1, r)
        # Laïka, bille sauvée, TILT
        r = f.evaluate('''()=>{__pas(160);PB.W.billes.length=0;J.mode=null;J.gel=0;J.laika=100;J.laikaCote='g';const b=PB.bille(20,530,0,300);__pas(4);const l={vy:b.vy,laika:J.laika};
          PB.W.billes.length=0;const n=J.billes;J.sauveT=5;const c=PB.bille(150,640,0,200);__pas(2);l.sauve=!!J.lance&&J.billes===n;__pas(60);
          PB.W.billes.length=0;J.lance=null;J.t=100;J.tiltL=[];secouer();secouer();secouer();flip('g',true);l.tilt=J.tilte&&!TB.fG.up;J.tilte=false;return l}''')
        verif('Laïka renvoie la bille tombée dans la sortie (WOUF)', r['vy'] < -500 and r['laika'] == 0, r)
        verif('bille sauvée : relancée sans perdre de bille', r['sauve'], r)
        verif('trois secousses : TILT, flippers coupés', r['tilt'], r)
        # quota du jour
        n1 = g.js('()=>S.party.length+boxOf().length')
        g.js('()=>{flipS().qn=3}')
        r = f.evaluate('''()=>{PB.W.billes.length=0;J.mode=null;J.gel=0;debutCapture();for(let i=0;i<6;i++)devoile();for(let k=0;k<3;k++)frappeLumon();return J.st.captures.slice(-1)[0]}''')
        verif('quota : 4ᵉ capture du jour relâchée (points et Lumidex gardés)', g.js('()=>S.party.length+boxOf().length') == n1 and g.js('()=>FLIP.sess.rel>=1') and 'relâché' in r, r)
        # fin de partie
        m0 = g.js('()=>S.money')
        r = f.evaluate('''()=>{__pas(160);J.score=Math.max(J.score,250000);J.mode=null;J.capt=null;J.gel=0;J.sauveT=0;let k=0;while(J.etat==='jeu'&&k++<20){PB.W.billes.length=0;J.lance=null;PB.bille(150,640,0,300);__pas(200)}
          const c=document.querySelector("#fin .carte");return{etat:J.etat,ecran:UI.ecran,euros:J.euros,txt:document.getElementById("fEuros").textContent,ok:c.scrollHeight<=c.clientHeight+1}}''')
        verif('fin de partie : écran de fin (sans défilement), tickets rachetés en euros', r['etat'] == 'fin' and r['ecran'] == 'fin' and r['ok'] and r['euros'] > 0 and g.js('()=>S.money') == m0 + r['euros'], r)
        verif('record, Lumidex du flipper gardés dans la sauvegarde du jeu', g.js('()=>{const a=S.flipper.arc;return !!a&&a.v===2&&a.best>=250000&&a.dex.bintjou===1&&a.dex.patatras===2}'),
              g.js('()=>JSON.stringify(S.flipper.arc)'))
        f.evaluate('()=>UI.dex()')
        verif('Lumidex du flipper : grille sur un écran, sans défilement', f.evaluate('()=>{const c=document.querySelector("#dex .carte");return UI.ecran==="dex"&&document.querySelectorAll("#dGrille button").length===Object.keys(ESP).length&&c.scrollHeight<=c.clientHeight+1}'))
        f.evaluate('()=>UI.fin()')
        verif('rejouer : bouton payant (3 Lumisphères)', f.evaluate('()=>document.getElementById("fRejouer").textContent.includes("3 Lumisphères")'))
        f.evaluate('()=>document.getElementById("fRejouer").click()')
        g.p.clock.run_for(200)
        verif('rejouer : 3 Lumisphères payées', g.js('()=>S.bag.lumisphere===1&&flipS().parties===2') and f.evaluate('()=>J.etat==="jeu"'))
        # deux parties jouées par un robot : rien ne sort de la table, pas d'erreur
        r = f.evaluate('''()=>{const R={esc:0,t:0,jeux:0};for(let n=0;n<2;n++){if(J.etat!=='jeu'){DATA.aideVue=1;nouvellePartie()}let t=0,hold={g:0,d:0};
          while(J.etat==='jeu'&&t<400){t+=1/60;if(J.lance&&!J.lance.tient){J.lance.tient=true;J.lance.cible=Math.random()}if(J.lance&&J.lance.tient&&J.lance.charge>=J.lance.cible)lancer(J.lance.charge);
           for(const c of['g','d']){const F=c==='g'?TB.fG:TB.fD;if(hold[c]>0){hold[c]-=1/60;if(hold[c]<=0)F.up=false;continue}for(const b of PB.W.billes){if(b.chemin||b.tenue)continue;const dx=b.x-F.px,dy=b.y-F.py;
            if(Math.hypot(dx,dy)<F.L+6&&(c==='g'?dx>-6:dx<6)&&dy>-34&&b.vy>-60&&Math.random()<.35){F.up=true;hold[c]=.12+Math.random()*.2;break}}}
           maj(1/60);for(const b of PB.W.billes)if(!b.chemin&&!b.tenue&&(b.x<4||b.x>296||b.y<20))R.esc++}R.t+=t;R.jeux+=J.etat==='fin'?1:0}return R}''')
        verif('robot : 2 parties finies, aucune bille hors de la table', r['esc'] == 0 and r['jeux'] == 2, r)
        f.evaluate('()=>document.getElementById("fQuit").click()')
        ok = g.attendre('!document.getElementById("flipov")&&' + lib, 60)
        verif('quitter : l’iframe se ferme, Jalal fait le bilan, le jeu reprend', ok and g.js('()=>!FLIP.on&&FLIP.sess.caps.length>=1'), g.js('()=>JSON.stringify(FLIP.sess)'))
        # plus de Lumisphères : Jalal refuse
        g.js('()=>{delete S.bag.lumisphere;runScript(async()=>{await flipBorne()})}')
        ok = g.attendre(lib, 60)
        verif('sans Lumisphères : pas de partie', ok and g.js('()=>!document.getElementById("flipov")'))
        # œufs en attente chez Jalal (sac plein, couveuse pleine)
        g.js('()=>{S.eggs=[mkEgg("pigeolet"),mkEgg("pigeolet"),mkEgg("pigeolet")];ranchS().couv=[1,2,3,4].map(()=>mkEgg("pigeolet"));flipS().attente=[];window.__w=flipOeuf("ratoir",0,false)}')
        verif('sac et couveuse pleins : Jalal garde l’œuf au frigo', g.js('()=>__w==="jalal"&&flipS().attente.length===1'))
        g.js('()=>{S.eggs.pop();S.bag.lumisphere=0;runScript(async()=>{await flipBorne()})}')
        ok = g.attendre(lib, 60)
        verif('Jalal rend l’œuf quand il y a de la place', ok and g.js('()=>flipS().attente.length===0&&S.eggs.length===3'))
        print('erreurs console :', g.console or 'aucune', '| erreurs du flipper :', ferr or 'aucune')
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) and not g.console and not ferr else 1)


if __name__ == '__main__':
    main()
