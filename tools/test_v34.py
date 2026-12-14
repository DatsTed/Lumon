"""v3.4 « Grandeur » : PC en boîtes, Jourdanfritte (barrière + porte), portes dégagées, Méga plus large,
Bruxellia agrandie + allée de la Ligue, combat plus vif.
Usage : python tools/test_v34.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

BFS = r'''([m0,sx,sz,tx,tz])=>{const m=MAPS[m0];m.anim.forEach(f=>{try{f(0,0)}catch(e){}});const W=m.W,seen=new Set([sx+','+sz]),q=[[sx,sz]];
 while(q.length){const[x,z]=q.shift();if(x===tx&&z===tz)return true;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,c=z+dz,k=a+','+c;if(a<0||c<0||a>=W||c>=m.H||seen.has(k))continue;
  if(m.solid[c*W+a]&&!(a===tx&&c===tz))continue;seen.add(k);q.push([a,c])}}return false}'''

PORTES = r'''()=>{const P=[];for(const m of Object.values(MAPS)){if(!m.doors||!m.solid)continue;for(const k of Object.keys(m.doors)){const[x,z]=k.split(',').map(Number);let ok=false;
 for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0]]){const a=x+dx,c=z+dz;if(a<0||c<0||a>=m.W||c>=m.H)continue;if(!m.solid[c*m.W+a]&&!m.doors[a+','+c])ok=true}if(!ok)P.push(m.id+' '+k)}}return P}'''


def pc(g):
    g.js('''()=>{F().pcWagner=1;S.party.length=0;S.box=[];const L=mkMon("laikador",12);S.party.push(L,mkMon("chicorin",9),mkMon("pigeolet",7));
      for(let i=0;i<33;i++)S.box.push(mkMon(i%2?"pigeolet":"chicorin",3+i));refreshFollower();window.__auto=false;runScript(async()=>{await pcMenu()})}''')
    g.p.clock.run_for(1500)
    g.js('()=>{const d=$("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
    g.p.clock.run_for(1500)
    ok = g.attendre('$("pcbOv")&&$("pcbOv").classList.contains("show")', 30)
    verif('PC : l’écran des boîtes s’ouvre', ok, '')
    r = g.js('''()=>{const O=$("pcbOv"),w=O.querySelector(".pcbWrap").getBoundingClientRect();return{team:O.querySelectorAll(".pcbTeam .pcbC").length,grid:O.querySelectorAll(".pcbGrid .pcbC").length,
      pleins:O.querySelectorAll(".pcbGrid .pcbC:not(.vide)").length,h:Math.round(w.height),bas:Math.round(w.bottom),vh:innerHeight,scroll:O.querySelector(".pcbWrap").scrollHeight>O.querySelector(".pcbWrap").clientHeight+1,
      fiche:O.querySelector(".pcbDet").textContent.slice(0,80),nav:O.querySelector(".pcbNav span").textContent}}''')
    verif('PC : 6 cases d’équipe + 30 cases de boîte', r['team'] == 6 and r['grid'] == 30 and r['pleins'] == 30, str(r))
    verif('PC : tout tient sans défiler', not r['scroll'] and r['bas'] <= r['vh'], str(r))
    verif('PC : fiche lisible (stats, PV, caractère)', 'Laïkador' in r['fiche'] or 'PV' in r['fiche'], r['fiche'])
    g.js('()=>$("pcbNext").click()')
    n2 = g.js('()=>[$("pcbOv").querySelector(".pcbNav span").textContent,$("pcbOv").querySelectorAll(".pcbGrid .pcbC:not(.vide)").length]')
    verif('PC : boîte 2 = les 3 suivants', n2[1] == 3 and 'Boîte 2' in n2[0], str(n2))
    # Laïka ne va pas au PC
    g.js('''()=>{const c=s=>$("pcbOv").querySelector(s).click();c('.pcbTeam .pcbC[data-i="0"]');c("#pcbMove");c('.pcbGrid .pcbC.vide')}''')
    r = g.js('()=>[S.party[0].sp,S.box.length,$("pcbMsg").textContent]')
    verif('PC : Laïka refuse d’entrer dans le PC', r[0] == 'laikador' and r[1] == 33 and 'Laïka' in r[2], str(r))
    # déposer le 2e Lumon dans une case vide
    g.js('''()=>{const c=s=>$("pcbOv").querySelector(s).click();c("#pcbMove");c('.pcbTeam .pcbC[data-i="1"]');c("#pcbMove");c('.pcbGrid .pcbC.vide')}''')
    r = g.js('()=>[S.party.length,S.box.length,S.box[S.box.length-1].sp]')
    verif('PC : déposer un Lumon dans une case vide', r == [2, 34, 'chicorin'], str(r))
    # échanger : Lumon de la boîte (case 0 de la boîte 1) contre le 2e de l'équipe
    g.js('''()=>{$("pcbPrev").click();const c=s=>$("pcbOv").querySelector(s).click();c('.pcbGrid .pcbC[data-i="0"]');c("#pcbMove");c('.pcbTeam .pcbC[data-i="1"]')}''')
    r = g.js('()=>[S.party.length,S.box.length,S.party[1].lv,S.box[0].sp]')
    verif('PC : échanger boîte ↔ équipe', r[0] == 2 and r[1] == 34 and r[2] == 3 and r[3] == 'pigeolet', str(r))
    g.js('()=>$("pcbFilt").click()')
    r = g.js('()=>[$("pcbFilt").textContent,$("pcbOv").querySelectorAll(".pcbGrid .pcbC.dim").length]')
    verif('PC : filtre par type', r[0] != 'Type : tous' and r[1] > 0, str(r))
    g.js('()=>{$("pcbSort").click();$("pcX").click()}')
    ok = g.attendre(g.libre() + '&&!$("pcbOv").classList.contains("show")', 60)
    verif('PC : on referme et on rend la main', ok, '')
    g.js('()=>{window.__auto=true}')


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url); g.js('()=>{F().sac=1}')
        g.js('()=>{runScript(async()=>{await goMap(JF,9,6,"down")})}'); g.p.clock.run_for(3000)
        g.js('()=>{F().ch4done=0}')
        verif('Jourdanfritte : barrière fermée = route 5 inaccessible', not g.js(BFS, ['jf', 9, 6, 25, 13]), '')
        g.js('()=>{F().ch4done=1}')
        verif('Jourdanfritte : barrière ouverte = route 5 accessible', g.js(BFS, ['jf', 9, 6, 25, 13]), '')
        verif('Jourdanfritte : porte du bas à droite accessible', g.js(BFS, ['jf', 9, 6, 20, 18]), '')
        verif('Aucune porte bouchée dans tout le jeu', g.js(PORTES) == [], str(g.js(PORTES)))
        # Bruxellia agrandie : tout est atteignable depuis l'entrée sud
        for nom, cible in [('Maison des Lumons', [5, 12]), ('Night White', [23, 11]), ('Palais de justice', [6, 29]), ('sortie Allée des Champions', [29, 29]), ('Route 3', [29, 12]), ('Route 4', [8, 0])]:
            verif('Bruxellia : ' + nom + ' atteignable', g.js(BFS, ['brux', 14, 36] + cible), '')
        verif('Allée des Champions : la Ligue au bout de l’allée', g.js(BFS, ['allee', 7, 38, 7, 5]), '')
        verif('Palais de justice : le juge au fond de la salle', g.js(BFS, ['palais', 6, 10, 6, 1]), '')
        g.js('()=>{F().allee=0;runScript(async()=>{await goMap(BRUX,28,29,"right");await BRUX.steps["29,29"]()})}'); g.attendre('cur===ALLEE&&' + g.libre(), 60)
        verif('Bruxellia → Allée des Champions', g.js('()=>cur===ALLEE&&player.x===7&&player.z===37'), g.js('()=>[cur.id,player.x,player.z]'))
        g.js('()=>{runScript(async()=>{await ALLEE.steps["7,39"]()})}'); g.attendre('cur===BRUX&&' + g.libre(), 60)
        verif('Allée des Champions → Bruxellia', g.js('()=>cur===BRUX'), '')
        g.js('()=>{runScript(async()=>{await goMap(BRUX,6,30,"up");await BRUX.doors["6,29"]()})}'); g.attendre('cur===PALAIS&&' + g.libre(), 60)
        verif('on entre dans le Palais de justice', g.js('()=>cur===PALAIS'), '')
        g.js('()=>{runScript(async()=>{await goMap(ROUTE2,11,1,"up");await ROUTE2.steps["11,0"]()})}'); g.attendre('cur===BRUX&&' + g.libre(), 60)
        verif('Route 2 → Bruxellia (entrée sud déplacée)', g.js('()=>cur===BRUX&&player.z===36&&!BRUX.solid[36*30+14]'), g.js('()=>[cur.id,player.x,player.z]'))
        pc(g)
        # fusions : chaque parent reconnaissable (≥ 2 parties chacun quand c'est possible) + marque d'Éclat
        r = g.js(r"""()=>{const K=['plan','top','side','back','feet','ears','eyes'],val=(X,k)=>k==='plan'?planOf(X):X[k]||'none';let bad=0,n=0,marq=0;
          const P=[['chicorin','charbonnet'],['moulinet','pigeolet'],['moulinet','charbonnet'],['charbonnet','moulinet'],['pigeolet','chicorin']];
          for(let i=0;i<20;i++){const[a,b]=P[i%P.length],A=mkMon(a,20),Bm=mkMon(b,20),f=fuse(A,Bm),G=SP[f.sp].G,GA=geneOf(a),GB=geneOf(b);
           const pa=K.filter(k=>val(GA,k)!==val(GB,k)&&G[k]===val(GA,k)).length,pb=K.filter(k=>val(GA,k)!==val(GB,k)&&G[k]===val(GB,k)).length,diff=K.filter(k=>val(GA,k)!==val(GB,k)).length;
           n++;if(diff>=5&&(pa<2||pb<2))bad++;if(G.fus===1&&G.fa&&G.fb)marq++}return{n,bad,marq}}""")
        verif('Fusions : les deux parents se reconnaissent', r['bad'] == 0, str(r))
        verif('Fusions : marque d’Éclat sur chaque fusion', r['marq'] == r['n'], str(r))
        # coup parfait
        g.js("""()=>{window.__q=[];const q0=qteRun;qteRun=async function(){const r=await q0();__q.push([r,B.combo||0,OPT.bauto&&!B.noAuto?1:0]);return r};
          S.party.length=0;const m=mkMon("chicorin",30);m.moves.sort((a,b)=>(MV[b.id].p||0)-(MV[a.id].p||0));S.party.push(m);refreshFollower();window.__auto=false;OPT.bauto=0;OPT.bspd=1;
          const f=mkMon("pigeolet",40);f.hp=f.mhp=999;f.spd=1;f.moves=[{id:f.moves[0].id,pp:99}];runScript(async()=>{await battle({wild:f})})}""")
        ok = False
        for _ in range(120):
            g.p.clock.run_for(250)
            g.js('()=>{const d=$("dlg");if(d.style.display==="block")d.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))}')
            if g.js('()=>!!$("a1")&&$("a1").offsetParent!==null'):
                ok = True; break
        g.js('()=>$("a1").click()'); g.p.clock.run_for(300)
        g.js('()=>{const b=[...document.querySelectorAll("#bMenu button")].find(x=>!x.disabled);b&&b.click()}')
        vu = False
        for _ in range(200):
            g.p.clock.run_for(50)
            if g.js('()=>!!$("qteOv")&&$("qteOv").classList.contains("on")'):
                vu = True; break
        verif('Coup parfait : l’anneau apparaît quand on attaque', ok and vu, '')
        g.p.clock.run_for(900)
        g.js('()=>$("qteOv").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}))')
        g.p.clock.run_for(100)
        verif('Coup parfait : taper au bon moment = PARFAIT', g.js('()=>__q[0]&&__q[0][0]===2'), g.js('()=>JSON.stringify(__q)+" "+$("qteOv").textContent'))
        g.js('()=>{OPT.bauto=1;window.__auto=true}')
        g.attendre('!B&&' + g.libre(), 240)
        verif('Combat auto : jamais d’anneau quand l’auto joue', g.js('()=>__q.every(x=>!x[2])'), g.js('()=>JSON.stringify(__q)'))
        g.js('()=>{OPT.bauto=0}')
        errs = g.console + g.js('()=>__errs')
        verif('aucune erreur JS', not errs, str(errs)[:300])
        b.close()
    print('%d/%d vérifications OK' % (sum(OK), len(OK)))
    sys.exit(0 if all(OK) else 1)


if __name__ == '__main__':
    main()
