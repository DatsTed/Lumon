"""v4.7 : la pêche — cannes données par l'histoire (Jef, Albert, Rik, Staf), hameçons, biomes, tirages par canne,
la partie de pêche jouée par un bot (lancer, ferrer, mouliner, combat), ferrer trop tôt, canne légendaire (IV presque parfaits).
Usage : python tools/test_v47.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.stdout.reconfigure(encoding='utf-8')
import test as T
from test_histoire import partie, verif, OK
from playwright.sync_api import sync_playwright

BORD = '''(id)=>{const m=MAPS[id];for(let z=1;z<m.H-1;z++)for(let x=1;x<m.W-1;x++){if(!walkable(m,x,z))continue;for(const[d,[dx,dz]]of Object.entries(DV)){
  const a=x+dx,b=z+dz;if(pechEau(m,a,b)&&!m.signs[a+','+b]&&!m.doors[a+','+b]&&!m.npcs.some(n=>n.x===a&&n.z===b))return[x,z,d,a,b]}}return null}'''


def etape(g, code, cond, nom, max_s=200):
    g.js('()=>{window.__auto=true;window.__fin=0;runScript(async()=>{%s;window.__fin=1})}' % code)
    ok = g.attendre('window.__fin===1&&(' + cond + ')&&' + g.libre(), max_s)
    verif(nom, ok, g.js('()=>[cur&&cur.id,S.peche&&S.peche.n,Object.keys(S.bag).filter(k=>/canne|hame|leurre|hplo|hdor/.test(k)).join(",")]'))


def main():
    srv = T.serveur(os.path.join(T.RACINE, 'game'))
    url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
    with sync_playwright() as pw:
        b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 360, 'height': 640}, service_workers='block')
        g = partie(ctx, url)
        r = g.js('()=>["goujonet","goujarmor","truitelle","truitorrent","brochemeuse","anguillon","anguilectre","escaudron","crevetton","crevetank","pliette","plioceane","harengroi","baleinon","baleinord","abyssor","carpillon","carpatriarche","genvaline","hanprotee"].filter(s=>!SP[s]||!DEX.includes(s)||!SP[s].t.includes("Eau"))')
        verif('20 Lumons d\'eau dans le Lumidex', r == [], str(r))
        g.js('()=>{F().sac=1;S.party.length=0;S.party.push(mkMon("laikador",60),mkMon("gravenspectre",60));refreshFollower();OPT.bauto=1}')
        p = g.js(BORD, 'town')
        g.js('(p)=>{gotoMap(TOWN,p[0],p[1],p[2])}', p); g.p.clock.run_for(300)
        verif('Sans canne : pas de pêche face à l\'eau', g.js('()=>pechCible()===null'), str(p))
        etape(g, 'await goMap(TOWN,26,12,"right");await NPC.fisher.talk()', 'true', 'Jef, avant la 1re médaille : pas de canne')
        verif('… toujours pas de canne', g.js('()=>!S.bag.canne1'), '')
        etape(g, 'F().badge1=1;await NPC.fisher.talk()', '!!S.bag.canne1&&!!S.bag.hamecon', 'Jef donne la Vieille canne après la 1re médaille')
        g.js('(p)=>{gotoMap(TOWN,p[0],p[1],p[2])}', p); g.p.clock.run_for(300)
        r = g.js('()=>[!!pechCible(),!!actTarget(),pechBiome(TOWN,...pechCible())]')
        verif('Face à l\'eau avec la canne : bulle d\'action, biome rivière', r == [True, True, 'riviere'], str(r))
        # ferrer trop tôt
        g.js('()=>{F().tips=F().tips||{};F().tips.talk=1;window.__pecheBot=false;window.__auto=false;interact()}'); g.p.clock.run_for(400)
        g.js('()=>document.getElementById("pqB").dispatchEvent(new Event("pointerdown"))'); g.p.clock.run_for(2500)
        ok = g.attendre(g.libre() + '&&!B&&(S.peche.n||0)===0', 30)
        verif('Ferrer trop tôt : le poisson s\'enfuit, pas de combat', ok, g.js('()=>[busy,!!B,S.peche&&S.peche.n,document.getElementById("pecheOv")&&document.getElementById("pecheOv").className,typeof dlgResolve,document.getElementById("dtx").textContent.slice(0,120)]'))
        # une vraie prise (bot)
        etape(g, 'window.__pecheBot=true;await pecheLancer(%d,%d)' % (p[3], p[4]), 'S.peche.n===1&&!B', 'Lancer, ferrer, mouliner, combat contre le Lumon pêché', 300)
        # tirages
        r = g.js('''()=>{const R=(b,c,h,n=3000)=>{const s={};for(let i=0;i<n;i++){const f=pechTirage(b,c,h);s[f.sp]=(s[f.sp]||0)+1}return s};
          const a=R('riviere','canne1','hamecon'),c=R('riviere','canne3','hplombe'),o3=R('ocean','canne3','hamecon'),om=R('ocean','cannemega','hamecon');
          return [!a.goujarmor&&!a.brochemeuse&&!!a.goujonet,!!c.goujarmor&&!!c.brochemeuse,!o3.abyssor,(om.abyssor||0)>40]}''')
        verif('Tirages : Vieille canne = petits ; Super canne = évolués et rois ; Abyssor seulement à la canne légendaire', r == [True, True, True, True], str(r))
        r = g.js('()=>{let i=0,o=null;for(let z=0;z<MAPS.mer.H&&!o;z++)for(let x=0;x<MAPS.mer.W&&!o;x++)if(pechBiome(MAPS.mer,x,z)==="ocean")o=1;let m=null;for(let z=0;z<MAPS.mer.H&&!m;z++)for(let x=0;x<MAPS.mer.W&&!m;x++)if(pechBiome(MAPS.mer,x,z)==="mer")m=1;return [o,m,pechBiome(MAPS.ranch,...(()=>{for(let z=0;z<MAPS.ranch.H;z++)for(let x=0;x<MAPS.ranch.W;x++)if(pechEau(MAPS.ranch,x,z))return[x,z]})())]}')
        verif('Biomes : mer près du bord, océan au large, étang au ranch', r == [1, 1, 'lac'], str(r))
        # Albert, Rik, hameçons
        etape(g, 'await goMap(MAPS.route6,8,22,"down");F().badge4=1;F().albert=1;window.__choix=[1];const n=pechNpc(MAPS.route6,"Pêcheur Albert");await n.talk()', '!!S.bag.canne2&&!!S.bag.hplombe', 'Albert (4e médaille) : Bonne canne + Hameçon plombé')
        etape(g, 'S.money=5000;window.__choix=[0];await pechNpc(MAPS.route6,"Pêcheur Albert").talk()', '!!S.bag.leurre&&S.money===3000', 'Albert vend le Leurre lumineux')
        g.js('()=>{runScript(async()=>{await ficheScreen("hplombe")})}'); g.p.clock.run_for(500)
        g.js('()=>{[...document.querySelectorAll("#ficheOv .fB .btn")].find(b=>b.textContent==="Équiper").click()}'); g.p.clock.run_for(200)
        verif('Équiper un hameçon depuis sa fiche', g.js('()=>S.peche.hook==="hplombe"'), '')
        g.js('()=>document.getElementById("fX").click()'); g.attendre(g.libre(), 20)
        etape(g, 'F().merT2=1;await pechNpc(MAPS.mer,"Pêcheur Rik").talk()', '!!S.bag.canne3&&!!S.bag.hdore', 'Rik : Super canne + Hameçon doré')
        etape(g, 'await pechNpc(MAPS.mer,"Gardien du phare Staf").talk()', '!S.bag.cannemega', 'Staf : pas encore (0/4 rois)')
        etape(g, 'Object.assign(S.peche.rois,{brochemeuse:1,escaudron:1,harengroi:1,genvaline:1});await pechNpc(MAPS.mer,"Gardien du phare Staf").talk()', '!!S.bag.cannemega', 'Les quatre rois : Staf donne la Canne de Lange Wapper')
        # IV presque parfaits avec la canne légendaire
        g.js('()=>{window.__wild=null;const b0=battle;battle=async c=>{window.__wild=c.wild;return "run"};window.__b0=b0}')
        g.js('(p)=>{gotoMap(TOWN,p[0],p[1],p[2])}', p); g.p.clock.run_for(300)
        etape(g, 'window.__pecheBot=true;S.peche.hook="hamecon";await pecheLancer(%d,%d)' % (p[3], p[4]), '!!window.__wild', 'Pêche à la canne légendaire', 300)
        r = g.js('()=>{const w=window.__wild;battle=window.__b0;return [w.iv.every(v=>v>=26&&v<=31),w.lv>=44]}')
        verif('Canne légendaire : IV presque parfaits (26–31 sur 31), niveau 44+', r == [True, True], str(r))
        j = g.js('()=>journal().map(q=>q.html.replace(/<[^>]+>/g,"")).join(" | ")')
        verif('Journal : La pêche', 'La pêche' in j and 'Lange Wapper' in j, j[-200:])
        g.js('()=>{OPT.bauto=0;window.__auto=false;window.__pecheBot=false}')
        err = [e for e in g.console if 'favicon' not in e]
        verif('Aucune erreur JS pendant le test', not err, ' ; '.join(e[:140] for e in err[:3]))
        print('%d/%d vérifications OK' % (sum(OK), len(OK)))


if __name__ == '__main__':
    main(); sys.exit(0 if all(OK) else 1)
