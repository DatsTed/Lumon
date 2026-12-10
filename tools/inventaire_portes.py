"""Inventaire des portes (vrai Three.js) : pour chaque porte des cartes extérieures, le panneau-porte trouvé (ou rien)."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T, vrai3d as V
from playwright.sync_api import sync_playwright
JS = r"""()=>{const out=[];for(const id in MAPS){const m=MAPS[id];if(!m.doors)continue;const ks=Object.keys(m.doors);if(!ks.length)continue;
 const meshes=[];m.group.updateMatrixWorld(true);m.group.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'){const p=o.geometry.parameters,s=o.scale,w=p.width*s.x,h=p.height*s.y,d=p.depth*s.z;const v=new THREE.Vector3();o.getWorldPosition(v);meshes.push({o,w,h,d,v})}});
 for(const k of ks){const[x,z]=k.split(',').map(Number),X=m.ox+x,Z=m.oz+z;const c=meshes.filter(e=>Math.abs(e.v.x-X)<.8&&Math.abs(e.v.z-Z)<1.3&&e.h>.7&&e.h<1.8&&e.v.y<1.3&&(Math.min(e.w,e.d)<=.13)&&Math.max(e.w,e.d)>.4);
  out.push([id,!!m.room,k,c.length,c.map(e=>[e.w.toFixed(2),e.h.toFixed(2),e.d.toFixed(2),(e.v.x-X).toFixed(2),e.v.y.toFixed(2),(e.v.z-Z).toFixed(2),e.o.material.color&&e.o.material.color.getHexString()].join(' ')).join(' | ')])}}return out}"""
with sync_playwright() as pw:
    srv = T.serveur(os.path.join(T.RACINE, 'game')); url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    b, g = V.lancer(pw, url)
    for r in g.js(JS): print(r)
    b.close()
