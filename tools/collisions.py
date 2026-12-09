"""Calcule, en VRAI rendu 3D, les cases où un meuble ou un décor (étagère, buisson, rocher, comptoir…) est posé
alors que la case est marchable, et écrit game/js/data/collisions.js (cases à rendre solides au chargement).
Garde-fous : jamais une porte, une case d'événement, un panneau, un PNJ, une arrivée de carte, une case d'herbes hautes,
un buisson d'embuscade ni un bord de carte ; jamais une case dont le blocage couperait un passage (test de coupure local).
Usage : python tools/collisions.py"""
import os, re, sys, json, glob; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T, vrai3d as V
from playwright.sync_api import sync_playwright

RACINE = T.RACINE
SRC = os.path.join(RACINE, 'game', 'js')

# arrivées : goMap(CARTE,x,z) / gotoMap(CARTE,x,z) dans tout le code
arr = {}
for f in glob.glob(os.path.join(SRC, '**', '*.js'), recursive=True):
    for v, x, z in re.findall(r'go(?:to)?Map\((\w+),\s*(\d+),\s*(\d+)', open(f, encoding='utf-8').read()):
        arr.setdefault(v, []).append([int(x), int(z)])

JS = r'''(arr)=>{const chars=new Set(),addC=c=>{if(c&&c.g)c.g.traverse(o=>chars.add(o))};
for(const id in MAPS)(MAPS[id].npcs||[]).forEach(addC);addC(player);addC(follower);
const out={},rep={};
for(const id in MAPS){const m=MAPS[id];if(!m.group||!m.solid||id==='arena'||id==='gal')continue;const W=m.W,H=m.H;m.group.updateMatrixWorld(true);
 const keep=new Set();for(const v in arr){let mm=null;try{mm=eval(v)}catch(e){}if(mm===m)arr[v].forEach(([x,z])=>keep.add(x+','+z))}
 if(m.entry)keep.add(m.entry[0]+','+m.entry[1]);(AMBUSH[id]||[]).forEach(a=>keep.add(a.x+','+a.z));
 (m.npcs||[]).forEach(n=>{keep.add(n.x+','+n.z);if(n.home)keep.add(n.home[0]+','+n.home[1])});
 const cand={};
 m.group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||chars.has(o))return;let p=o,vis=true;while(p&&p!==m.group){if(!p.visible)vis=false;p=p.parent}if(!vis)return;
  const mt=Array.isArray(o.material)?o.material[0]:o.material;if(mt&&mt.transparent&&mt.opacity<.6)return;
  const b=new THREE.Box3().setFromObject(o);if(b.max.y<.3||b.min.y>.6)return;const sx=b.max.x-b.min.x,sz=b.max.z-b.min.z;if(Math.max(sx,sz)<.35||Math.min(sx,sz)<.05)return;if(sx>8||sz>8)return;
  const X0=Math.floor(b.min.x-m.ox+.5),X1=Math.floor(b.max.x-m.ox+.5),Z0=Math.floor(b.min.z-m.oz+.5),Z1=Math.floor(b.max.z-m.oz+.5);
  for(let z=Z0;z<=Z1;z++)for(let x=X0;x<=X1;x++){if(x<=0||z<=0||x>=W-1||z>=H-1)continue;const k=x+','+z;if(m.solid[z*W+x]||keep.has(k))continue;
   const t=m.T&&m.T[z]?m.T[z][x]:'.';if(t==='g'||m.doors[k]||m.steps[k]||m.signs[k])continue;
   const cx=m.ox+x,cz=m.oz+z,ox=Math.max(0,Math.min(b.max.x,cx+.5)-Math.max(b.min.x,cx-.5)),oz=Math.max(0,Math.min(b.max.z,cz+.5)-Math.max(b.min.z,cz-.5));
   const gt=(o.geometry&&o.geometry.type)||'',rnd=/Cone|Sphere|Cylinder|Dodeca|Icosa|Octa|Capsule|Torus/.test(gt);let hit;if(rnd){const r=Math.min(sx,sz)/2,mx=(b.min.x+b.max.x)/2,mz=(b.min.z+b.max.z)/2;hit=Math.hypot(cx-mx,cz-mz)<r-.12}else hit=(cx>b.min.x+.1&&cx<b.max.x-.1&&cz>b.min.z+.1&&cz<b.max.z-.1)||ox*oz>=.5;if(!hit)continue;
   (cand[k]=cand[k]||[]).push((o.geometry&&o.geometry.type||'').replace('Geometry','')+'/'+(mt&&mt.color?mt.color.getHexString():'')+'/'+b.max.y.toFixed(1))}});
 // test de coupure : bloquer la case ne doit séparer aucune de ses voisines marchables
 const pass=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&!m.solid[z*W+x];const added=[];
 for(const k of Object.keys(cand)){const[x,z]=k.split(',').map(Number);const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,c])=>[x+a,z+c]).filter(([a,c])=>pass(a,c));
  m.solid[z*W+x]=1;let ok=true;if(nb.length>1){const seen=new Set([nb[0].join()]),Q=[nb[0]];let lim=4000;while(Q.length&&lim--){const[a,c]=Q.pop();for(const[da,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const na=a+da,nc=c+dc,kk=na+','+nc;if(seen.has(kk)||!pass(na,nc))continue;seen.add(kk);Q.push([na,nc])}}
   ok=nb.every(p=>seen.has(p.join()))}
  if(ok)added.push([x,z]);else m.solid[z*W+x]=0}
 if(added.length){out[id]=added;rep[id]=added.slice(0,4).map(([x,z])=>x+','+z+' '+cand[x+','+z][0])}}
return{out,rep}}'''

if __name__ == '__main__':
    srv = T.serveur(os.path.join(RACINE, 'game'))
    with sync_playwright() as pw:
        b, g = V.lancer(pw, 'http://127.0.0.1:%d/index.html' % srv.server_address[1])
        g.js('()=>{for(const id in COLL_EXTRA||{})for(const[x,z]of COLL_EXTRA[id])MAPS[id]&&setSolid(MAPS[id],x,z,0)}') if g.js('()=>typeof COLL_EXTRA!=="undefined"') else None
        r = g.js(JS, arr)
        b.close()
    out = r['out']
    n = sum(len(v) for v in out.values())
    for k, v in r['rep'].items(): print('%-10s %3d  %s' % (k, len(out[k]), ' | '.join(v)))
    body = ',\n'.join(' %s:%s' % (k, json.dumps(v, separators=(',', ':'))) for k, v in sorted(out.items()))
    js = ("/* Généré par tools/collisions.py (ne pas modifier à la main) : cases marchables occupées par un meuble ou un décor\n"
          "   (étagères, comptoirs, buissons, rochers…). Rendues solides au chargement pour qu'on ne traverse plus les meubles. */\n"
          "const COLL_EXTRA={\n" + body + "\n};\n"
          "{const bw=buildWorld;buildWorld=async function(...a){const r=await bw.apply(this,a);for(const id in COLL_EXTRA){const m=MAPS[id];if(m&&m.solid)for(const[x,z]of COLL_EXTRA[id])setSolid(m,x,z)}return r}}\n")
    open(os.path.join(RACINE, 'game', 'js', 'data', 'collisions.js'), 'w', encoding='utf-8', newline='\n').write(js)
    print('%d case(s) sur %d carte(s) -> game/js/data/collisions.js' % (n, len(out)))
