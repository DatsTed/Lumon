"""Ponts et passages de toutes les cartes (v4.5, demande de Ted : « vérifie que tous les ponts soient traversables en aller et en retour »).

1. Toute case de pont (chemin avec de l'eau des deux côtés) doit être praticable.
2. Chaque pont doit se traverser d'une rive à l'autre (dans les deux sens : la grille est symétrique, on vérifie les deux extrémités).
3. Fin de partie (barrières de quêtes ouvertes) : toutes les sorties d'une carte sont reliées entre elles.
Usage : python tools/test_ponts.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie
from test_fin import CH7
from playwright.sync_api import sync_playwright
ETAT = r'''()=>{try{refreshNPCs()}catch(e){}try{advRefresh()}catch(e){}const D=[[1,0],[-1,0],[0,1],[0,-1]],out={},c0=cur,PP=player.g.position,px=PP.x,pz=PP.z,pos=(x,z)=>{PP.x=x;PP.z=z};
 for(const m of Object.values(MAPS)){if(!m||!m.T||!m.W||m.id==='arena'||m.id==='gal')continue;try{m.block&&m.block()}catch(e){}
  const sol=()=>{const a=Array.from(m.solid,v=>v?1:0);(m.npcs||[]).forEach(n=>{if(!n.hidden&&n.x>=0&&n.z>=0&&n.x<m.W&&n.z<m.H)a[n.z*m.W+n.x]=1});return a.join('')},anims=()=>(m.anim||[]).forEach(f=>{try{f(1000,.016)}catch(e){}});cur=c0;pos(-9999,-9999);anims();
  const P=[];for(const k of Object.keys(m.steps)){const[x,z]=k.split(',').map(Number);if(walkable(m,x,z))P.push([x,z])}if(P.length<2){out[m.id]={W:m.W,s:sol(),comp:'',dyn:null};continue}
  const comp=(dyn)=>{const lab={};let n=0;for(const p of P){if(lab[p.join()]!==undefined)continue;const s=new Set([p.join()]),q=[p];while(q.length){const[a,b]=q.shift();
     if(dyn){cur=m;pos(m.ox+a,m.oz+b);anims()}
     for(const[dx,dz]of D){const c=a+dx,d=b+dz,k=c+','+d;if(!s.has(k)&&walkable(m,c,d)){s.add(k);q.push([c,d])}}}
    for(const p2 of P)if(s.has(p2.join()))lab[p2.join()]=n;n++;if(dyn){cur=c0;pos(-9999,-9999);anims()}}return P.map(p=>lab[p.join()]).join('')};
  const st=comp(false),s=sol();const reach=()=>P.map(p=>{const s=new Set([p.join()]),q=[p];while(q.length){const[a,b]=q.shift();cur=m;pos(m.ox+a,m.oz+b);anims();for(const[dx,dz]of D){const c=a+dx,d=b+dz,k=c+','+d;if(!s.has(k)&&walkable(m,c,d)){s.add(k);q.push([c,d])}}}cur=c0;pos(-9999,-9999);anims();return P.map(p2=>s.has(p2.join())?1:0).join('')});
  out[m.id]={W:m.W,s,comp:st,dyn:m.anim&&m.anim.length?reach():null}}
 cur=c0;pos(px,pz);return out}'''
JS = r'''()=>{const D=[[1,0],[-1,0],[0,1],[0,-1]],out={ponts:[],traverse:[],sorties:[],facades:[]};
 for(const m of Object.values(MAPS)){if(!m||!m.T||!m.W||m.id==='arena'||m.id==='gal')continue;const T=m.T,W=m.W,H=m.H,eau=(x,z)=>{const t=(T[z]||[])[x];return t==='~'};
  const ok=(x,z)=>walkable(m,x,z),bfs=(sx,sz)=>{const s=new Set([sx+','+sz]),q=[[sx,sz]];while(q.length){const[a,b]=q.shift();for(const[dx,dz]of D){const c=a+dx,d=b+dz,k=c+','+d;if(!s.has(k)&&ok(c,d)){s.add(k);q.push([c,d])}}}return s};
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){const t=T[z][x];if(!'#c=WDNK'.includes(t))continue;/* seulement les chemins et les planchers (pas les rochers en mer) */const h=eau(x-1,z)&&eau(x+1,z),v=eau(x,z-1)&&eau(x,z+1);if(!h&&!v)continue;
   if(!ok(x,z))out.ponts.push(m.id+' '+x+','+z+(m.signs[x+','+z]?' (panneau)':''));
   else{// extrémités : avancer dans le sens du pont jusqu'à la terre ferme
    const[dx,dz]=h?[0,1]:[1,0];let a=[x,z],b=[x,z];while(a[1]-dz>=0&&a[0]-dx>=0&&(eau(a[0]-dx-1,a[1]-dz)||eau(a[0]-dx+1,a[1]-dz)||eau(a[0]-dx,a[1]-dz-1)||eau(a[0]-dx,a[1]-dz+1))&&ok(a[0]-dx,a[1]-dz))a=[a[0]-dx,a[1]-dz];
    while(b[1]+dz<H&&b[0]+dx<W&&(eau(b[0]+dx-1,b[1]+dz)||eau(b[0]+dx+1,b[1]+dz)||eau(b[0]+dx,b[1]+dz-1)||eau(b[0]+dx,b[1]+dz+1))&&ok(b[0]+dx,b[1]+dz))b=[b[0]+dx,b[1]+dz];
    const s=bfs(a[0],a[1]);if(!s.has(b.join()))out.traverse.push(m.id+' '+a+' -> '+b)}}
  const P=[];for(const k of Object.keys(m.steps)){const[x,z]=k.split(',').map(Number);if(ok(x,z))P.push([x,z])}
  for(const k of Object.keys(m.doors)){const[x,z]=k.split(',').map(Number);const n=D.map(([dx,dz])=>[x+dx,z+dz]).find(([a,b])=>ok(a,b));if(n)P.push(n)}
  // façades cachées : un bâtiment (bloc solide d'au moins 2×2) à 2 ou 3 cases devant une porte (la caméra regarde depuis le sud)
  const bat=(x,z)=>{if(x<0||z<0||x>=W||z>=H||!m.solid[z*W+x])return false;const t=(T[z]||[])[x];if(t==='T'||t==='~'||(m.bushM&&m.bushM[x+','+z])||m.signs[x+','+z]||m.doors[x+','+z])return t!=='T'&&t!=='~'&&!!m.doors[x+','+z];
   return[[1,0],[-1,0]].some(([a])=>m.solid[z*W+x+a]&&(m.solid[(z+1)*W+x]||m.solid[(z-1)*W+x]))};
  if(!m.room)for(const k of Object.keys(m.doors)){const[x,z]=k.split(',').map(Number);if(!walkable(m,x,z+1))continue;let cache=null;for(const dz of[2,3])for(const dx of[0])if(!cache&&bat(x+dx,z+dz))cache=(x+dx)+','+(z+dz);if(cache)out.facades.push(m.id+' porte '+k+' cachée par '+cache)}
  if(P.length>1){const s=bfs(P[0][0],P[0][1]);const loin=P.filter(p=>!s.has(p.join()));if(loin.length)out.sorties.push(m.id+' : '+loin.slice(0,4).map(p=>p.join(',')).join(' ; ')+(loin.length>4?' …':''))}}
 return out}'''
def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game')); url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 400, 'height': 800}, service_workers='block')
        g = partie(ctx, url)
        A = g.js(ETAT)   # début de partie : barrières fermées
        g.js('()=>{Object.assign(F(),%s,{pont4:1,brazOK:1});S.bag.lanterne=1;try{refreshNPCs()}catch(e){}try{advRefresh()}catch(e){}Object.values(MAPS).forEach(m=>{try{m.block&&m.block()}catch(e){}})}' % CH7)
        Bf = g.js(ETAT); r = g.js(JS)
        r['barrieres'] = []; r['fuites'] = []
        for mid, a in A.items():
            bb = Bf.get(mid)
            if not bb: continue
            portes = [i for i in range(len(a['s'])) if a['s'][i] == '1' and bb['s'][i] == '0']
            # barrière contournable : de part et d'autre d'une case de barrière, les deux côtés restent reliés quand elle est fermée
            W = a['W']; Hh = len(a['s']) // W; libre = lambda x, z: 0 <= x < W and 0 <= z < Hh and a['s'][z * W + x] == '0'
            def relies(p, q):
                vu = {p}; f = [p]
                while f:
                    x, z = f.pop()
                    if (x, z) == q: return True
                    for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        n = (x + dx, z + dz)
                        if n not in vu and libre(*n): vu.add(n); f.append(n)
                return False
            for i in portes:
                x, z = i % W, i // W
                if sum(libre(x + dx, z + dz) for dx, dz in ((1, 0), (-1, 0), (0, 1), (0, -1))) > 2: continue   # au milieu d'une place : pas une barrière
                if any(libre(*u) and libre(*v) and relies(u, v) for u, v in (((x, z - 1), (x, z + 1)), ((x - 1, z), (x + 1, z)))):
                    r['barrieres'].append('%s : la barrière en %d,%d se contourne' % (mid, x, z)); break
            if False: r['barrieres'].append('%s : %d case(s) de barrière, mais les sorties sont reliées de la même façon avant/après (%s)' % (mid, len(portes), ', '.join('%d,%d' % (i % a['W'], i // a['W']) for i in portes[:4])))
            # fuite = deux sorties séparées à l'arrêt, mais qu'on relie dans les deux sens en marchant (un passage à sens unique, pour revenir, est permis)
            d = a['dyn']
            if d:
                n = len(d)
                for i in range(n):
                    for j in range(i + 1, n):
                        if a['comp'][i] != a['comp'][j] and d[i][j] == '1' and d[j][i] == '1':
                            r['fuites'].append('%s : en marchant, la barrière s\'ouvre (sorties %d et %d)' % (mid, i, j)); break
        b.close()
    ok = 0
    for nom, cle in [('Cases de pont praticables', 'ponts'), ('Ponts traversables d\'une rive à l\'autre', 'traverse'), ('Sorties reliées (fin de partie)', 'sorties'), ('Façades visibles (aucun bâtiment juste devant une porte)', 'facades'), ('Barrières qu\'on ne peut pas contourner', 'barrieres'), ('Barrières qui ne s\'ouvrent pas quand on marche à côté', 'fuites')]:
        if r[cle]: print('  KO  %s : %d' % (nom, len(r[cle]))); [print('       ', l) for l in r[cle][:40]]
        else: print('  OK  %s' % nom); ok += 1
    print('%d/6 vérifications OK' % ok)
main()
